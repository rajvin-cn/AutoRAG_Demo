"""GET /api/v1/query — Production RAG query endpoint."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_organization_id, get_trace_id

router = APIRouter(prefix="/api/v1/query", tags=["Query"])


@router.get("")
async def query_pipeline(
    q: str,
    pipeline_id: str,
    trace_id: str = Depends(get_trace_id),
    organization_id: str = Depends(get_organization_id),
) -> dict:
    """
    Production RAG endpoint — runs input guardrails → LangGraph query loop → output guardrails.
    PII masking is mandatory before LangGraph dispatch.
    Returns grounded answer with source citations.
    Owner: Team 3 (Builder) + Team 4 (Compressor) + Team 8 (Guardrails)
    Spec: .claude/specs/api-design.md § GET /api/v1/query
    """
    # TODO: GuardrailPipeline.run_input_guards → dispatch query loop → run_output_guards
    raise NotImplementedError
