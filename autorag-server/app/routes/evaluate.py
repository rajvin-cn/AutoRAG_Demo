"""POST /api/v1/evaluate — Start 3-layer evaluation loop and return job_id."""

from __future__ import annotations

import uuid

import structlog
from fastapi import APIRouter, BackgroundTasks, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.schemas import AuthenticatedUser
from app.core.database import get_db
from app.core.dependencies import get_organization_id, get_trace_id
from app.core.state import initial_state
from app.repositories.evaluation_repository import EvaluationRepository
from app.schemas.evaluation import EvaluationRequest

logger = structlog.get_logger(__name__)

router = APIRouter()


async def _run_eval_workflow(state: dict, app_state: object) -> None:
    """Background task: invoke LangGraph workflow from ingestion through evaluator."""
    try:
        workflow = getattr(app_state, "workflow", None)
        if workflow is None:
            logger.error("workflow_not_available", extra={"x_trace_id": state.get("x_trace_id", "")})
            return
        config = {
            "configurable": {
                "thread_id": state["pipeline_id"],
                "x_trace_id": state["x_trace_id"],
            }
        }
        await workflow.ainvoke(state, config=config)
    except Exception as exc:
        logger.error(
            "eval_workflow_failed",
            extra={"error": str(exc), "x_trace_id": state.get("x_trace_id", "")},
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
    """
    from app.main import app  # avoid circular import at module load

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
        raw_query="",
    )
    background_tasks.add_task(_run_eval_workflow, state, app.state)

    logger.info(
        "evaluation.dispatched",
        extra={"run_id": str(run_id), "pipeline_id": body.pipeline_id, "x_trace_id": trace_id},
    )
    return {
        "status": "ok",
        "data": {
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
