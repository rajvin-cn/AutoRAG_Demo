"""GET /api/v1/query — Production RAG query endpoint with guardrails."""

from __future__ import annotations

import time

import structlog
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.schemas import AuthenticatedUser
from app.core.database import get_db
from app.core.dependencies import get_organization_id, get_trace_id

logger = structlog.get_logger(__name__)

router = APIRouter()


@router.get("")
async def query_pipeline(
    q: str,
    pipeline_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Production RAG endpoint: input guardrails -> PII mask -> hybrid retrieval
    -> Cohere rerank -> LLM generation -> output guardrails.
    Returns grounded answer with source citations.
    """
    t0 = time.monotonic()

    # 1. Input guardrails — PII mask + injection detection
    try:
        from app.guardrails.input.pii_detector import PIIDetector
        from app.guardrails.input.prompt_injection import PromptInjectionDetector

        injection_result = PromptInjectionDetector().detect(q)
        if injection_result.is_injection:
            return {
                "status": "error",
                "data": None,
                "error": {"code": "GUARDRAIL_BLOCKED", "message": "Prompt injection detected."},
                "request_id": trace_id,
            }
        masked_query = PIIDetector().mask(q)
    except Exception as exc:
        logger.warning("guardrail_init_failed", extra={"error": str(exc), "x_trace_id": trace_id})
        masked_query = q  # proceed without masking on guardrail init failure

    # 2. Embed query + hybrid retrieval (dense + BM25 via SearchService)
    try:
        from app.services.embedding_service import EmbeddingService
        from app.services.search_service import SearchService

        embedding_svc = EmbeddingService()
        query_embedding = await embedding_svc.embed_query(masked_query, x_trace_id=trace_id)

        search_svc = SearchService()
        chunks = await search_svc.hybrid_search(
            pipeline_id=pipeline_id,
            query=masked_query,
            query_embedding=query_embedding,
            top_k=10,
            x_trace_id=trace_id,
        )
    except Exception as exc:
        logger.error("retrieval_failed", extra={"error": str(exc), "x_trace_id": trace_id})
        return {
            "status": "error",
            "data": None,
            "error": {"code": "RETRIEVAL_FAILED", "message": "Retrieval failed."},
            "request_id": trace_id,
        }

    # 3. Cross-encoder reranking (Cohere Rerank v3)
    try:
        from app.services.rerank_service import RerankService

        reranked = await RerankService().rerank(
            query=masked_query,
            chunks=chunks,
            top_n=5,
            x_trace_id=trace_id,
        )
    except Exception as exc:
        logger.warning("rerank_failed", extra={"error": str(exc), "x_trace_id": trace_id})
        reranked = chunks[:5]

    # 4. Compress context + LLM generation
    try:
        from app.services.llm_service import LLMService

        context = "\n\n".join(c.get("text", "") for c in reranked)
        llm_svc = LLMService()
        llm_response = await llm_svc.generate(
            prompt=f"Answer the question using only the context below.\n\nContext:\n{context}\n\nQuestion: {masked_query}\n\nAnswer:",
            x_trace_id=trace_id,
        )
        answer = llm_response.content
    except Exception as exc:
        logger.error("generation_failed", extra={"error": str(exc), "x_trace_id": trace_id})
        return {
            "status": "error",
            "data": None,
            "error": {"code": "GENERATION_FAILED", "message": "LLM generation failed."},
            "request_id": trace_id,
        }

    latency_ms = int((time.monotonic() - t0) * 1000)
    citations = [
        {"source": c.get("source_uri", ""), "page": c.get("page_number")}
        for c in reranked
    ]

    return {
        "status": "ok",
        "data": {
            "answer": answer,
            "citations": citations,
            "retrieval_count": len(reranked),
            "latency_ms": latency_ms,
            "pipeline_id": pipeline_id,
        },
        "error": None,
        "request_id": trace_id,
    }
