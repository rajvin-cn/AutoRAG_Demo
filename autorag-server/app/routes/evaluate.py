"""POST /api/v1/evaluate — Start 3-layer evaluation loop (Unified + RAGAS + Adversarial)."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/evaluate", tags=["Evaluation"])


@router.post("")
async def start_evaluation(
    pipeline_id: str,
    # TODO: payload: EvaluationRequest
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Dispatches an evaluation run to the LangGraph worker via Redis task queue.
    Returns job_id for polling via GET /api/v1/jobs/{job_id}.
    Owner: Team 5 (Evaluator Agent)
    Spec: .claude/specs/agents/05-evaluator.md
    """
    # TODO: enqueue LangGraph evaluation job, insert evaluation_run row, return job_id
    raise NotImplementedError
