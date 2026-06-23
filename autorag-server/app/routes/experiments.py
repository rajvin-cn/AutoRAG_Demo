"""GET /api/v1/experiments — List evaluation runs with score deltas."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_organization_id, get_trace_id

router = APIRouter(prefix="/api/v1/experiments", tags=["Experiments"])


@router.get("")
async def list_experiments(
    pipeline_id: str | None = None,
    limit: int = 20,
    offset: int = 0,
    trace_id: str = Depends(get_trace_id),
    organization_id: str = Depends(get_organization_id),
) -> dict:
    """
    Returns a paginated list of evaluation runs with Unified Score, RAGAS metrics,
    and delta vs. previous run. Used by the Experiments dashboard.
    Owner: Team 5 (Evaluator) + Team 1 (Dashboard)
    Spec: .claude/specs/api-design.md § GET /api/v1/experiments
    """
    # TODO: query evaluation_runs table, compute score delta, return paginated list
    raise NotImplementedError
