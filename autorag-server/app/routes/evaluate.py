"""POST /api/v1/evaluate — Start 3-layer evaluation loop and return job_id."""

from __future__ import annotations

import uuid

import structlog
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.schemas import AuthenticatedUser
from app.core.database import AsyncSessionLocal, get_db
from app.core.dependencies import get_organization_id, get_trace_id
from app.core.state import GraphState, initial_state
from app.repositories.evaluation_repository import EvaluationRepository
from app.schemas.evaluation import EvaluationRequest
from app.services.ground_truth_service import (
    default_golden_path_question,
    is_golden_path_document,
)
from app.services.vector_service import VectorService

logger = structlog.get_logger(__name__)

router = APIRouter()


def _build_failure_taxonomy(final_state: GraphState, *, blocked: bool) -> dict | None:
    """Build the value persisted to evaluation_runs.failure_taxonomy.

    Two mutually-exclusive shapes (guardrail_blocked short-circuits before
    Diagnoser ever runs -- app/core/workflow.py's _route_after_evaluator):
      - Guardrail hard block (blocked=True): {"error_type": ...} -- pre-existing.
      - Diagnoser actually ran (blocked=False, retry loop reached it at least
        once): the real classification -- GET /diagnose/{run_id} (app/routes/
        diagnose.py) reads exactly this shape. Previously never persisted here,
        so that route always returned null diagnosis data for every real run
        (Part E, 12-Jul-2026 fix).
      - Neither (a well-scoring run that never entered the retry loop): None.
    """
    if blocked:
        return {"error_type": final_state.get("guardrail_block_reason") or "guardrail_blocked"}
    if final_state.get("failure_type") is not None:
        return {
            "failure_type": final_state.get("failure_type"),
            "confidence": final_state.get("confidence"),
            "remediation_hint": final_state.get("remediation_hint"),
            "root_cause_analysis": final_state.get("root_cause_analysis"),
        }
    return None


async def _run_eval_workflow(state: GraphState, app_state: object) -> None:
    """Background task: invoke LangGraph workflow from ingestion through evaluator."""
    try:
        workflow = getattr(app_state, "workflow", None)
        if workflow is None:
            logger.error("workflow_not_available", extra={"x_trace_id": state.get("x_trace_id", "")})
            return
        config = {
            "configurable": {
                # run_id, not pipeline_id -- pipeline_id is reused across every
                # evaluation of the same pipeline, so it collided on the shared
                # app.state.workflow MemorySaver's checkpoint thread when a
                # second evaluation started before the first's checkpoint
                # history was cleared, hanging in "pending" indefinitely
                # (live-confirmed 17-Jul-2026). approve.py (HITL) never calls
                # workflow.ainvoke()/resumes a checkpoint by thread_id -- it's
                # a pure DB status write -- so nothing relies on reusing
                # pipeline_id as the thread across separate evaluation calls;
                # run_id is unique per call and carries no such risk.
                "thread_id": state["run_id"],
                "x_trace_id": state["x_trace_id"],
            }
        }
        final_state = await workflow.ainvoke(state, config=config)

        # Persist the graph's result — no other node writes evaluation_runs on
        # success, so without this the run stays "pending" forever even when
        # the workflow completed cleanly (see testing/results audit follow-up).
        blocked = bool(final_state.get("guardrail_blocked"))
        adversarial_pass_rate = final_state.get("adversarial_pass_rate")

        # P0.5 fix (12-Jul-2026): a HITL-band score (0.70 <= unified_score < 0.85)
        # routes to the `hitl` node, which calls LangGraph's interrupt() and
        # pauses the graph -- ainvoke() returns normally at that point (it does
        # not raise), so final_state reflects a run that is NOT actually
        # finished, just paused awaiting POST /approve/{run_id}. Without this
        # check every HITL-pending run was persisted as status="completed",
        # which is false: no node after `evaluator` (deployer included) has
        # run yet. `approval_status` is only set once /approve resumes the
        # graph (workflow.py's resume nodes), so its absence here means the
        # interrupt is still pending.
        awaiting_approval = bool(final_state.get("approval_required")) and not final_state.get(
            "approval_status"
        )
        if awaiting_approval:
            run_status = "pending_approval"
        elif blocked:
            run_status = "blocked"
        else:
            run_status = "completed"

        # Node-level status/timing, Observer signals, Improver's full
        # candidate set, and adversarial per-question failures were all
        # computed by the graph but previously discarded here — see
        # testing/results/METRICS_WIRING_MATRIX.md. Only include a key when
        # the corresponding node actually ran and produced it (e.g. a run
        # blocked before Improver has no improver_candidates).
        agent_execution_metadata: dict = {
            "node_trace": final_state.get("execution_trace") or [],
        }
        # P0.6-3 (13-Jul-2026): recall/quality inputs and the full score
        # provenance trail (formula version, weights, penalty factors) --
        # threaded through ragas_metrics by evaluator.py (Step 6) since
        # neither is a top-level GraphState field. Reads back out here so
        # evaluation_runs.recall/quality (real Numeric columns that existed
        # since migration 0002 but were never written) and the provenance
        # blob both get persisted, closing the "unified_score can't be
        # explained without transient GraphState" gap.
        ragas_metrics_out = final_state.get("ragas_metrics") or {}
        score_provenance = ragas_metrics_out.get("score_provenance")
        if score_provenance is not None:
            agent_execution_metadata["score_provenance"] = score_provenance
        if final_state.get("error_rate") is not None:
            agent_execution_metadata["observer_signals"] = {
                "error_rate": final_state.get("error_rate"),
                "quality_trend": final_state.get("quality_trend"),
                "alert_triggered": final_state.get("alert_triggered"),
                "observation_flags": final_state.get("observation_flags"),
            }
        if final_state.get("improver_candidates") is not None:
            agent_execution_metadata["improver_candidates"] = final_state.get(
                "improver_candidates"
            )
            agent_execution_metadata["improvement_attempt"] = final_state.get(
                "improvement_attempt"
            )
        if final_state.get("adversarial_failures") is not None:
            agent_execution_metadata["adversarial_failures"] = final_state.get(
                "adversarial_failures"
            )

        try:
            async with AsyncSessionLocal() as session:
                await EvaluationRepository(session).update_score(
                    run_id=uuid.UUID(state["run_id"]),
                    organization_id=uuid.UUID(state["organization_id"]),
                    unified_score=final_state.get("unified_score"),
                    # P0.6-3: recall/quality are real Numeric columns
                    # (migration 0002) that stayed NULL because nothing ever
                    # passed them here — the frontend's ScoreResult.recall/
                    # quality are typed non-null, so score.py returning null
                    # crashed EvidenceViewer/RootCausePanel's .toFixed(2)
                    # calls on any real Diagnoser page view.
                    recall=ragas_metrics_out.get("recall"),
                    quality=ragas_metrics_out.get("quality"),
                    faithfulness=final_state.get("faithfulness"),
                    latency_p95_ms=final_state.get("latency_p95_ms"),
                    cost_usd=(score_provenance or {}).get("cost_usd_input"),
                    ragas_metrics=final_state.get("ragas_metrics"),
                    adversarial_passed=(
                        adversarial_pass_rate == 1.0 if adversarial_pass_rate is not None else None
                    ),
                    status=run_status,
                    failure_taxonomy=_build_failure_taxonomy(final_state, blocked=blocked),
                    agent_execution_metadata=agent_execution_metadata,
                )
                await session.commit()
        except Exception as persist_exc:
            logger.error(
                "eval_workflow_success_persist_failed",
                extra={"error": str(persist_exc), "x_trace_id": state.get("x_trace_id", "")},
            )
    except Exception as exc:
        logger.error(
            "eval_workflow_failed",
            extra={"error": str(exc), "x_trace_id": state.get("x_trace_id", "")},
        )
        # The request-scoped session is already closed by the time this
        # background task runs — open a fresh one to persist the failure
        # so GET /jobs/{id} stops reporting "pending" forever (Rule 85:
        # don't swallow exceptions silently).
        try:
            async with AsyncSessionLocal() as session:
                await EvaluationRepository(session).update_score(
                    run_id=uuid.UUID(state["run_id"]),
                    organization_id=uuid.UUID(state["organization_id"]),
                    unified_score=None,
                    status="failed",
                    failure_taxonomy={"error_type": "workflow_exception"},
                )
                await session.commit()
        except Exception as persist_exc:
            logger.error(
                "eval_workflow_failure_persist_failed",
                extra={"error": str(persist_exc), "x_trace_id": state.get("x_trace_id", "")},
            )


@router.post("")
async def start_evaluation(
    body: EvaluationRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Dispatches a full 3-layer evaluation run (Unified Score + RAGAS + Adversarial).
    Creates an evaluation_run DB row, dispatches LangGraph as a background task.
    Returns job_id for polling via GET /api/v1/jobs/{job_id}.

    query resolution (P0.5-1, 12-Jul-2026): `body.query` is used verbatim if
    provided. Otherwise, this pipeline's ingested chunks are checked against
    the golden-path demo document fixture (`ground_truth_service.py`) — if it
    matches, a real curated question is used (dataset-driven mode). If
    neither applies, the request is rejected with 422 rather than silently
    dispatching an empty query that would hard-block Evaluator on
    faithfulness=0.0 without ever reaching Observer/Diagnoser/Improver.
    """
    from app.main import app  # avoid circular import at module load

    resolved_query = (body.query or "").strip()
    if not resolved_query:
        is_golden_path = await is_golden_path_document(
            vector_service=VectorService(db=db),
            pipeline_id=body.pipeline_id,
            pipeline_version="v1.0",
            organization_id=organization_id,
        )
        if is_golden_path:
            resolved_query = default_golden_path_question().query
        else:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail={
                    "error": "missing_query",
                    "message": (
                        "A non-empty 'query' is required to evaluate this pipeline. "
                        "Dataset-driven evaluation (no query needed) is only "
                        "available for the golden-path demo document."
                    ),
                    "request_id": trace_id,
                },
            )

    run_id = uuid.uuid4()
    eval_repo = EvaluationRepository(db)

    # Create pending evaluation_run row so /jobs/{id} can report status
    await eval_repo.create(
        pipeline_id=uuid.UUID(body.pipeline_id),
        organization_id=uuid.UUID(organization_id),
        run_id=run_id,
        dataset_version=body.dataset_version,
        status="pending",
    )
    await db.commit()

    state = initial_state(
        run_id=str(run_id),
        pipeline_id=body.pipeline_id,
        organization_id=organization_id,
        x_trace_id=trace_id,
        user_id=current_user.user_id,
        session_id=str(uuid.uuid4()),
        raw_query=resolved_query,
    )
    background_tasks.add_task(_run_eval_workflow, state, app.state)

    logger.info(
        "evaluation.dispatched",
        extra={"run_id": str(run_id), "pipeline_id": body.pipeline_id, "x_trace_id": trace_id},
    )
    return {
        "status": "ok",
        "data": {
            "run_id": str(run_id),
            "job_id": str(run_id),
            "pipeline_id": body.pipeline_id,
            "dataset_version": body.dataset_version,
            "message": "Evaluation dispatched; poll /api/v1/jobs/{job_id} for status.",
        },
        "error": None,
        "request_id": trace_id,
    }


@router.get("/history")
async def list_evaluation_history(
    pipeline_id: str = Query(...),
    limit: int = Query(default=20, le=100),
    offset: int = Query(default=0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """List past evaluation runs for a pipeline, newest first."""
    repo = EvaluationRepository(db)
    runs = await repo.list_by_pipeline(
        pipeline_id=uuid.UUID(pipeline_id),
        organization_id=uuid.UUID(organization_id),
        limit=limit,
        offset=offset,
    )
    items = [
        {
            "run_id": str(r.run_id),
            "status": r.status,
            "unified_score": float(r.unified_score) if r.unified_score is not None else None,
            "faithfulness": float(r.faithfulness) if r.faithfulness is not None else None,
            "adversarial_passed": r.adversarial_passed,
            "dataset_version": r.dataset_version,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in runs
    ]
    return {
        "status": "ok",
        "data": {"items": items, "limit": limit, "offset": offset},
        "error": None,
        "request_id": trace_id,
    }
