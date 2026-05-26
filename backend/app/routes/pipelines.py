"""POST /api/v1/pipelines — Create or version a RAG pipeline."""
from fastapi import APIRouter, Depends
from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/pipelines", tags=["Pipelines"])


@router.post("")
async def create_pipeline(
    # TODO: payload: PipelineCreateRequest
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Creates a new pipeline record or a new version of an existing one.
    Inserts into pipelines table with UUID v7 PK.
    Owner: Team 3 (Pipeline Builder)
    Spec: .claude/specs/database.md § pipelines table
    """
    # TODO: validate config, insert pipeline row, return pipeline_id + version
    raise NotImplementedError
