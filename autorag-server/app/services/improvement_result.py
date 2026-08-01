"""Phase E1 (31-Jul-2026) -- typed v1-vs-v2 comparison, backend-side.

Real refinement over "call GET /score/{run_id} twice and diff client-side":
the backend already has both real, measured evaluation_runs rows once the
autonomous retry loop (app/graph/nodes/improver.py) has created a new
version and re-evaluated it -- this gives "compare v1 vs v2" a first-class
shape in code instead of an implicit two-fetch pattern each caller has to
assemble. No new table; both `metric_diff` values come from two real,
already-persisted rows -- never estimated (see improver.py's own
_SCORE_DELTA_ESTIMATES, which is the thing this comparison should NEVER be
confused with).
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config_loader import slo_config
from app.models.evaluation_run import EvaluationRun
from app.repositories.evaluation_repository import EvaluationRepository

_COMPARED_METRICS = (
    "unified_score",
    "faithfulness",
    "recall",
    "quality",
    "latency_p95_ms",
    "cost_usd",
)


@dataclass
class ImprovementResult:
    old_version: int
    new_version: int
    old_run_id: str
    new_run_id: str
    metric_diff: dict[str, float]
    recommendation: str  # "deploy" | "hitl_required" | "reject" | "no_improvement"


def _recommend(*, old_score: float | None, new_run: EvaluationRun) -> str:
    """Reuses EvaluationRun.is_deploy_eligible (app/models/evaluation_run.py)
    directly for the hard-block checks (faithfulness floor, adversarial_passed
    bool, unified_score >= deploy threshold) -- does NOT re-derive that logic
    here, avoiding the exact class of bug a from-scratch reimplementation
    risks (adversarial_passed is a plain bool, not a rate -- confirmed via
    the model before writing this, not assumed)."""
    if new_run.is_deploy_eligible:
        return "deploy"
    new_score = float(new_run.unified_score) if new_run.unified_score is not None else None
    if new_score is None:
        return "reject"
    # G-10 (02-Aug-2026): read from slo_config instead of a hardcoded 0.70
    # literal -- see .claude/specs/unified-score.md §9.
    if new_score >= slo_config["deployment_gate"]["unified_score_hitl"]:
        return "hitl_required"
    if old_score is not None and new_score <= old_score:
        return "no_improvement"
    return "reject"


async def build_improvement_result(
    db: AsyncSession,
    *,
    organization_id: str,
    old_run_id: str,
    new_run_id: str,
    old_version: int,
    new_version: int,
) -> ImprovementResult | None:
    """Real comparison from two already-persisted evaluation_runs rows.
    Returns None if either run is missing -- never fabricates a diff for a
    run that doesn't exist."""
    repo = EvaluationRepository(db)
    org_uuid = uuid.UUID(organization_id)

    old_run = await repo.get_by_run_id(run_id=uuid.UUID(old_run_id), organization_id=org_uuid)
    new_run = await repo.get_by_run_id(run_id=uuid.UUID(new_run_id), organization_id=org_uuid)
    if old_run is None or new_run is None:
        return None

    metric_diff: dict[str, float] = {}
    for field in _COMPARED_METRICS:
        old_val = getattr(old_run, field, None)
        new_val = getattr(new_run, field, None)
        if old_val is not None and new_val is not None:
            metric_diff[field] = round(float(new_val) - float(old_val), 4)

    old_score = float(old_run.unified_score) if old_run.unified_score is not None else None
    recommendation = _recommend(old_score=old_score, new_run=new_run)

    return ImprovementResult(
        old_version=old_version,
        new_version=new_version,
        old_run_id=old_run_id,
        new_run_id=new_run_id,
        metric_diff=metric_diff,
        recommendation=recommendation,
    )
