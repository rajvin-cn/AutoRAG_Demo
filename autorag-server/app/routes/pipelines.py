"""Pipeline management routes."""

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.auth.schemas import AuthenticatedUser
from app.core.dependencies import get_trace_id

router = APIRouter()


@router.post("")
async def create_pipeline(
    current_user: AuthenticatedUser = Depends(get_current_user),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Create a new RAG pipeline.

    Future implementation:
    - validate pipeline config
    - persist pipeline
    - create version
    - emit audit log
    """

    return {
        "status": "ok",
        "message": "Pipeline creation endpoint protected successfully.",
        "user": current_user.model_dump(),
        "trace_id": trace_id,
    }
