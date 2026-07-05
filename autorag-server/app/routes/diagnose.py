"""GET /api/v1/diagnose/{run_id} — Return failure taxonomy from a completed evaluation run."""

from __future__ import annotations

import uuid

import structlog
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.schemas import AuthenticatedUser
from app.core.database import get_db
from app.core.dependencies import get_organization_id, get_trace_id
from app.repositories.evaluation_repository import EvaluationRepository

logger = structlog.get_logger(__name__)

router = APIRouter()


# Failure type taxonomy — mirrors workflow-contracts.md Rule 8
_FAILURE_DESCRIPTIONS: dict[str, str] = {
    "F-01": "Retrieval failure — retrieved chunks do not contain relevant information.",
    "F-02": "Hallucination — generated answer contains fabricated facts.",
    "F-03": "Latency regression — p95 response time exceeds 3 s SLO.",
    "F-04": "Cost explosion — per-query cost exceeds budget threshold.",
    "F-05": "Prompt injection — malicious instruction detected in input or retrieved context.",
}


@router.get("/{run_id}")
async def get_diagnosis(
    run_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Returns failure root-cause classification (F-01..F-05), confidence, and
    remediation hints for a completed evaluation run.
    If the run has not yet reached the Diagnoser node, failure_type will be null.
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

    failure_taxonomy: dict = run.failure_taxonomy or {}
    failure_type = failure_taxonomy.get("failure_type")
    confidence = failure_taxonomy.get("confidence")
    remediation_hint = failure_taxonomy.get("remediation_hint")
    root_cause_analysis = failure_taxonomy.get("root_cause_analysis")

    return {
        "status": "ok",
        "data": {
            "run_id": run_id,
            "pipeline_id": str(run.pipeline_id),
            "status": run.status,
            "unified_score": float(run.unified_score) if run.unified_score is not None else None,
            "failure_type": failure_type,
            "failure_description": _FAILURE_DESCRIPTIONS.get(failure_type, "") if failure_type else None,
            "confidence": confidence,
            "remediation_hint": remediation_hint,
            "root_cause_analysis": root_cause_analysis,
            "ragas_metrics": run.ragas_metrics or {},
        },
        "error": None,
        "request_id": trace_id,
    }
