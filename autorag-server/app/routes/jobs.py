"""GET /api/v1/jobs/{job_id} — Poll LangGraph job status."""
from fastapi import APIRouter, Depends
from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/jobs", tags=["Jobs"])


@router.get("/{job_id}")
async def get_job_status(
    job_id: str,
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Polls the status of a long-running LangGraph job (evaluation, ingestion, deployment).
    Status values: "pending" | "running" | "completed" | "failed"
    Owner: Team 4 (State Machine)
    Spec: .claude/specs/api-design.md § GET /api/v1/jobs/{job_id}
    """
    # TODO: fetch job from Redis or jobs table, return status + result if completed
    raise NotImplementedError
