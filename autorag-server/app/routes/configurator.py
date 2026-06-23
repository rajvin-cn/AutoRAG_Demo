"""POST /api/v1/configurator — 6-step wizard → pipeline YAML config."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/configurator", tags=["Configurator"])


@router.post("")
async def create_pipeline_config(
    # TODO: payload: ConfiguratorRequest
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Accepts 6-step wizard form data and returns a validated pipeline YAML config.
    Steps: name → doc_type → chunk_strategy → retrieval_config → llm_config → deploy_target
    Owner: Team 1 (Configurator UI) + Team 3 (Pipeline Builder)
    Spec: .claude/specs/api-design.md § POST /api/v1/configurator
    """
    # TODO: validate payload, build YAML config, insert pipeline row
    raise NotImplementedError
