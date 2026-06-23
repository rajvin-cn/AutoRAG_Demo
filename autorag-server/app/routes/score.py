"""GET /api/v1/score/{run_id} — Fetch evaluation results + failure taxonomy."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/score", tags=["Evaluation"])


@router.get("/{run_id}")
async def get_score(
    run_id: str,
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Returns Unified Score, RAGAS metrics, adversarial pass rate, and failure taxonomy
    for a completed evaluation run.
    Owner: Team 5 (Evaluator Agent)
    Spec: .claude/specs/api-design.md § GET /api/v1/score/{run_id}
    """
    # TODO: fetch evaluation_run by run_id, return score breakdown
    raise NotImplementedError
