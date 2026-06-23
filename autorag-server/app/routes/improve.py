"""POST /api/v1/improve — Generate better hyperparameter variants via Improver Agent."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/improve", tags=["Improvement"])


@router.post("")
async def generate_improvement(
    run_id: str,
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Triggers the Improver Agent to generate variant configs (chunk_size, overlap, k, prompt).
    Returns variant_id for tracking in MLflow.
    Owner: Team 8 (Improver Agent)
    Spec: .claude/specs/agents/08-improver.md
    """
    # TODO: dispatch improver_node, log variant to MLflow, return variant_id
    raise NotImplementedError
