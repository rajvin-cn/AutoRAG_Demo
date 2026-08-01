"""Regression tests for SEC-001 -- Deployment authorization bypass due to
Unified Score precision mismatch (fixed 02-Aug-2026, migration 0022).

Full root-cause chain, empirical boundary matrix, and fix acceptance criteria:
.claude/specs/unified-score.md section 13.21.1 (gitignored, personal reference).

Before the fix: evaluation_runs.unified_score was Numeric(4,3) while
evaluation_service.py computes round(...,4) -- Postgres silently rounded a
computed 0.8495 to 0.850 on persistence. DeploymentService.deploy() (called
from the real POST /api/v1/deploy/{run_id} route) re-reads that truncated
value and checks it via verify_deployment_gates(), where 0.850 >= 0.85
returns "autonomous" WITHOUT ever checking approval_token -- so a run the
graph correctly routed to HITL could bypass human approval entirely on
reload, purely from column-precision rounding.

The fix (migration 0022): widened unified_score/recall/quality/faithfulness
to Numeric(5,4) and cost_usd to Numeric(12,8), matching the real Python-side
rounding precision exactly, so no value is ever truncated between
computation and persistence.

Rule 80: real Supabase/Postgres, no DB mocking -- this bug is specifically a
persistence-layer rounding behavior that a mocked DB cannot reproduce.
"""
from __future__ import annotations

import uuid

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.deployment_service import DeploymentService
from app.services.evaluation_service import EvaluationService
from app.services.pipeline_service import PipelineService


async def _seed_organization(db_session: AsyncSession) -> uuid.UUID:
    org_id = uuid.uuid4()
    await db_session.execute(
        text("INSERT INTO organizations (id, name, slug) VALUES (:id, :name, :slug)"),
        {"id": str(org_id), "name": f"Test Org {org_id}", "slug": f"test-org-{org_id}"},
    )
    return org_id


async def _seed_evaluation_run(
    db_session: AsyncSession,
    *,
    pipeline_id: uuid.UUID,
    organization_id: uuid.UUID,
    unified_score: float,
) -> uuid.UUID:
    """Insert a real evaluation_runs row with a given unified_score, exactly
    as evaluation_dispatch.py would after a real evaluator dispatch."""
    run_id = uuid.uuid4()
    await db_session.execute(
        text(
            "INSERT INTO evaluation_runs "
            "(id, pipeline_id, organization_id, run_id, unified_score, "
            "faithfulness, adversarial_passed, status, dataset_version) "
            "VALUES (:pk, :pipeline_id, :org_id, :run_id, :score, "
            ":faithfulness, TRUE, 'completed', 'latest')"
        ),
        {
            "pk": str(uuid.uuid4()),
            "pipeline_id": str(pipeline_id),
            "org_id": str(organization_id),
            "run_id": str(run_id),
            "score": unified_score,
            "faithfulness": 0.90,  # always well above the hard floor for these tests
        },
    )
    await db_session.commit()
    return run_id


# The 6 boundary values from the empirical audit (unified-score.md section
# 13.21.1a) -- 4 of these diverged before the fix (marked below).
_BOUNDARY_VALUES = [
    pytest.param(0.6994, id="0.6994-no-divergence-pre-fix"),
    pytest.param(0.6995, id="0.6995-DIVERGED-pre-fix"),
    pytest.param(0.6996, id="0.6996-DIVERGED-pre-fix"),
    pytest.param(0.8494, id="0.8494-no-divergence-pre-fix"),
    pytest.param(0.8495, id="0.8495-DIVERGED-pre-fix-most-severe"),
    pytest.param(0.8496, id="0.8496-DIVERGED-pre-fix"),
]


@pytest.mark.asyncio
class TestSec001PrecisionFix:
    """Acceptance criterion 2 & 3 (unified-score.md 13.21.5): the Boundary
    Precision Test Matrix must pass with identical routing before and after
    persistence, and the evaluation-time gate must match the reload-time
    (/deploy API) gate for every tested value."""

    @pytest.mark.parametrize("computed_score", _BOUNDARY_VALUES)
    async def test_reload_preserves_exact_precision(
        self, db_session: AsyncSession, computed_score: float
    ) -> None:
        """Acceptance criterion 1: one canonical precision end-to-end --
        the persisted value must equal the computed value exactly, not a
        rounded approximation."""
        org_id = await _seed_organization(db_session)
        pipeline = await PipelineService(db_session).create(
            name=f"pipe-{uuid.uuid4()}",
            config_yaml=None,
            organization_id=str(org_id),
            x_trace_id="test-trace",
            chunk_strategy="semantic",
        )

        run_id = await _seed_evaluation_run(
            db_session,
            pipeline_id=uuid.UUID(pipeline["id"]),
            organization_id=org_id,
            unified_score=computed_score,
        )

        from app.repositories.evaluation_repository import EvaluationRepository

        reloaded = await EvaluationRepository(db_session).get_by_run_id(
            run_id=run_id, organization_id=org_id
        )
        assert reloaded is not None
        persisted_score = float(reloaded.unified_score)

        # Before the fix (Numeric(4,3)), 0.6995/0.6996/0.8495/0.8496 would
        # have failed this exact-equality assertion (rounded to 0.700/0.850).
        assert persisted_score == pytest.approx(computed_score, abs=1e-9), (
            f"Precision loss on reload: computed {computed_score} but "
            f"persisted value reloaded as {persisted_score}"
        )

    @pytest.mark.parametrize("computed_score", _BOUNDARY_VALUES)
    async def test_evaluation_gate_matches_reload_gate(
        self, db_session: AsyncSession, computed_score: float
    ) -> None:
        """Acceptance criterion 3: POST /deploy's gate decision (reload path)
        must match the graph's own gate decision (fresh-value path) for the
        same evaluation -- this is the exact authorization-bypass check."""
        org_id = await _seed_organization(db_session)
        pipeline = await PipelineService(db_session).create(
            name=f"pipe-{uuid.uuid4()}",
            config_yaml=None,
            organization_id=str(org_id),
            x_trace_id="test-trace",
            chunk_strategy="semantic",
        )

        run_id = await _seed_evaluation_run(
            db_session,
            pipeline_id=uuid.UUID(pipeline["id"]),
            organization_id=org_id,
            unified_score=computed_score,
        )

        # --- Evaluation-time gate: the fresh, in-memory value (exactly what
        # _route_after_evaluator / get_deployment_gate compute during the
        # graph run, before anything touches the database). ---
        eval_gate, _ = EvaluationService().get_deployment_gate(
            unified_score=computed_score,
            faithfulness=0.90,
            adversarial_pass_rate=1.0,
        )

        # --- Reload-time gate: DeploymentService.deploy()'s real path --
        # reload the row fresh from Postgres, exactly as the live
        # POST /api/v1/deploy/{run_id} route does. ---
        from app.repositories.evaluation_repository import EvaluationRepository

        reloaded = await EvaluationRepository(db_session).get_by_run_id(
            run_id=run_id, organization_id=org_id
        )
        assert reloaded is not None
        reloaded_score = float(reloaded.unified_score)

        deploy_svc = DeploymentService(db=db_session)
        try:
            reload_mode = deploy_svc.verify_deployment_gates(
                unified_score=reloaded_score,
                faithfulness=float(reloaded.faithfulness),
                adversarial_passed=reloaded.adversarial_passed,
                approval_token=None,  # deliberately omitted -- this is the exact bypass check
            )
        except Exception as exc:  # DeploymentBlockedError
            reload_mode = f"blocked:{exc}"

        # The critical assertion: does the reload-time gate require the same
        # human approval the evaluation-time gate required? "hard_block"/
        # "retry" and "blocked:*" are equivalent (both refuse deployment);
        # "hitl" must NEVER silently become "autonomous" on reload.
        if eval_gate == "hitl":
            assert reload_mode != "autonomous", (
                f"SEC-001 REGRESSION: computed score {computed_score} correctly "
                f"routed to HITL at evaluation time, but reloaded as "
                f"{reloaded_score} and the /deploy API classified it as "
                f"'autonomous' -- approval_token was never checked. "
                f"This is exactly the authorization bypass fixed by migration 0022."
            )
        elif eval_gate == "deploy":
            assert reload_mode == "autonomous", (
                f"Evaluation gate said deploy-eligible ({computed_score}) but "
                f"reload gate said {reload_mode} for persisted {reloaded_score}"
            )
        elif eval_gate == "retry":
            assert reload_mode.startswith("blocked"), (
                f"Evaluation gate said retry/blocked ({computed_score}) but "
                f"reload gate said {reload_mode} for persisted {reloaded_score} "
                f"-- an under-qualified run must not become HITL-eligible or "
                f"deployable on reload."
            )
