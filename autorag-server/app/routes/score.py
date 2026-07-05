"""GET /api/v1/score/{run_id} — Fetch evaluation results for a completed run."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.schemas import AuthenticatedUser
from app.core.database import get_db
from app.core.dependencies import get_organization_id, get_trace_id
from app.repositories.evaluation_repository import EvaluationRepository

router = APIRouter()


@router.get("/{run_id}")
async def get_score(
    run_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Returns Unified Score, RAGAS metrics, adversarial pass rate, and failure taxonomy
    for a completed evaluation run.
    Status 'pending' or 'running' means the run is still in progress — poll again.
    """
    repo = EvaluationRepository(db)
    run = await repo.get_by_run_id(
        run_id=uuid.UUID(run_id),
        organization_id=uuid.UUID(organization_id),
    )
    if run is None:
        return {
            "status": "error",
            "data": None,
            "error": {"code": "RUN_NOT_FOUND", "message": f"Evaluation run {run_id} not found."},
            "request_id": trace_id,
        }

    data: dict = {
        "run_id": str(run.run_id),
        "pipeline_id": str(run.pipeline_id),
        "status": run.status,
        "dataset_version": run.dataset_version,
        "unified_score": float(run.unified_score) if run.unified_score is not None else None,
        "recall": float(run.recall) if run.recall is not None else None,
        "quality": float(run.quality) if run.quality is not None else None,
        "faithfulness": float(run.faithfulness) if run.faithfulness is not None else None,
        "latency_p95_ms": run.latency_p95_ms,
        "cost_usd": float(run.cost_usd) if run.cost_usd is not None else None,
        "adversarial_passed": run.adversarial_passed,
        "ragas_metrics": run.ragas_metrics or {},
        "failure_taxonomy": run.failure_taxonomy or {},
        "created_at": run.created_at.isoformat() if run.created_at else None,
        "updated_at": run.updated_at.isoformat() if run.updated_at else None,
    }

    # Surface deployment eligibility alongside score data
    faithfulness = run.faithfulness or 0.0
    unified_score = run.unified_score or 0.0
    adversarial_passed = run.adversarial_passed or False
    if faithfulness < 0.5 or not adversarial_passed:
        data["deployment_gate"] = "blocked"
        data["deployment_gate_reason"] = (
            "faithfulness_below_threshold" if faithfulness < 0.5 else "adversarial_failed"
        )
    elif unified_score >= 0.85:
        data["deployment_gate"] = "eligible"
    elif unified_score >= 0.70:
        data["deployment_gate"] = "hitl_required"
    else:
        data["deployment_gate"] = "blocked"
        data["deployment_gate_reason"] = "score_below_threshold"

    return {"status": "ok", "data": data, "error": None, "request_id": trace_id}
