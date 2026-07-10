"""GET /api/v1/experiments -- List evaluation runs with score deltas."""

from __future__ import annotations

import logging
import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_organization_id, get_trace_id
from app.models.evaluation_run import EvaluationRun
from app.repositories.evaluation_repository import EvaluationRepository

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1/experiments", tags=["Experiments"])


@router.get("")
async def list_experiments(
    pipeline_id: str | None = Query(default=None, description="Filter by pipeline UUID"),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    trace_id: str = Depends(get_trace_id),
    organization_id: str = Depends(get_organization_id),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Return a paginated list of evaluation runs with Unified Score, RAGAS metrics,
    and delta vs. the previous run for the same pipeline.

    Used by the Experiments dashboard to display evaluation history.

    Args:
        pipeline_id: Optional UUID to filter by a specific pipeline.
        limit:        Maximum rows to return (1-100, default 20).
        offset:       Pagination offset (default 0).

    Returns:
        Standard wrapper:
        {
          "status": "success",
          "data": {
            "experiments": [...],
            "total": <int>,
            "limit": <int>,
            "offset": <int>
          },
          "request_id": "<trace_id>"
        }
    """
    repo = EvaluationRepository(db)
    org_id = uuid.UUID(organization_id)

    if pipeline_id:
        runs = await repo.list_by_pipeline(
            pipeline_id=uuid.UUID(pipeline_id),
            organization_id=org_id,
            limit=limit,
            offset=offset,
        )
    else:
        runs = await repo.list_by_org(
            organization_id=org_id,
            limit=limit,
            offset=offset,
        )

    # Count total for pagination metadata
    if pipeline_id:
        count_stmt = (
            select(EvaluationRun)
            .where(
                EvaluationRun.organization_id == org_id,
                EvaluationRun.pipeline_id == uuid.UUID(pipeline_id),
            )
        )
    else:
        count_stmt = select(EvaluationRun).where(
            EvaluationRun.organization_id == org_id
        )

    count_result = await db.execute(
        select(text("count(*)")).select_from(count_stmt.subquery())
    )
    total: int = count_result.scalar_one() or 0

    # Compute score delta vs previous run per pipeline
    experiments = []
    prev_score_by_pipeline: dict[str, float | None] = {}

    for run in runs:
        pid = str(run.pipeline_id)
        current_score: float | None = run.unified_score

        prev_score = prev_score_by_pipeline.get(pid)
        delta: float | None = None
        if current_score is not None and prev_score is not None:
            delta = round(current_score - prev_score, 4)

        prev_score_by_pipeline[pid] = current_score

        experiments.append(
            {
                "run_id": str(run.id),
                "pipeline_id": pid,
                "unified_score": current_score,
                "score_delta": delta,
                "recall": getattr(run, "recall", None),
                "faithfulness": getattr(run, "faithfulness", None),
                "quality": getattr(run, "quality_score", None),
                "latency_p95_ms": getattr(run, "latency_p95_ms", None),
                "cost_usd": getattr(run, "cost_usd", None),
                "status": getattr(run, "status", None),
                "created_at": (
                    run.created_at.isoformat() if run.created_at else None
                ),
            }
        )

    logger.info(
        "experiments_listed",
        extra={
            "organization_id": organization_id,
            "pipeline_id": pipeline_id,
            "count": len(experiments),
            "x_trace_id": trace_id,
        },
    )

    return {
        "status": "success",
        "data": {
            "experiments": experiments,
            "total": total,
            "limit": limit,
            "offset": offset,
        },
        "request_id": trace_id,
    }
