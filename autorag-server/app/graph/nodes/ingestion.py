"""Agent 1 -- Ingestion node: parse docs, PII mask, chunk, index Supabase Storage + Vector.

Spec: .claude/specs/agents/01-ingestion.md
Rules: 60-agents.md, 70-security.md, 86-cost-latency-monitoring.md

Pipeline:
  1. List source docs from Supabase Storage: documents/pipelines/{pipeline_id}/
  2. Download each file -> parse via DocumentParser -> PII mask every page
  3. Chunk: semantic | hierarchical | late (from variant_config or state.chunk_strategy)
  4. TokenGuardrail.check() on total chunk token count
  5. VectorService.create_table() -- idempotent; creates pgvector table for this version
  6. Upload chunk JSON manifest to Storage: documents/chunks/{pipeline_id}/{version}/
  7. Append execution_trace (node=ingestion)

Retry policy: errors propagate as LangGraph node exceptions -> explicit graph edge retries.
Never use inline try/except retry loops (graph-state-governance.md Rule 4).
"""

from __future__ import annotations

import asyncio
import json
import logging
import time
from datetime import UTC, datetime
from typing import Any

from supabase import create_client

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.core.state import GraphState
from app.rag.chunking.hierarchical import HierarchicalChunker
from app.rag.chunking.late import LateChunker
from app.rag.chunking.semantic import SemanticChunker
from app.rag.ingestion.parser import DocumentParser
from app.schemas.document import ChunkResult
from app.services.embedding_service import EmbeddingService
from app.services.pii_service import mask_pii
from app.services.token_guardrail import TokenBudgetType, TokenGuardrail
from app.services.vector_service import VectorService

logger = logging.getLogger(__name__)

_STORAGE_BUCKET = "documents"
_SOURCE_PREFIX_TPL = "pipelines/{pipeline_id}/"
_CHUNKS_PATH_TPL = "chunks/{pipeline_id}/{version}/chunks.json"

_parser = DocumentParser()
_token_guardrail = TokenGuardrail()


# -- Embedder adapter for LateChunker boundary detection -------------------------

class _LateChunkEmbedder:
    """Wraps EmbeddingService.embed_query() to satisfy LateChunker.Embedder protocol."""

    def __init__(self) -> None:
        self._svc = EmbeddingService()

    async def embed(self, text: str, x_trace_id: str) -> list[float]:
        return await self._svc.embed_query(text, x_trace_id=x_trace_id)


def _build_chunker(
    strategy: str,
    variant_config: dict[str, Any] | None,
) -> SemanticChunker | HierarchicalChunker | LateChunker:
    """Return the chunker for the requested strategy with variant overrides applied."""
    vc = variant_config or {}
    chunk_size = int(vc.get("chunk_size", 1024))
    if strategy == "hierarchical":
        return HierarchicalChunker(
            chunk_size=chunk_size,
            child_chunk_size=int(vc.get("child_chunk_size", 128)),
        )
    if strategy == "late":
        return LateChunker(
            embedder=_LateChunkEmbedder(),
            chunk_size=chunk_size,
            similarity_threshold=float(vc.get("late_similarity_threshold", 0.5)),
        )
    return SemanticChunker(chunk_size=chunk_size)


def _get_supabase_client():  # type: ignore[return]
    """Lazy Supabase client -- service role key required for Storage R/W."""
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


# -- Node entrypoint -------------------------------------------------------------


async def ingestion_node(state: GraphState) -> GraphState:
    """Parse raw docs, PII mask, chunk, and prepare vector table for Builder."""
    if state.get("guardrail_blocked"):
        logger.warning(
            "ingestion_skipped_guardrail_blocked",
            extra={"x_trace_id": state.get("x_trace_id", "")},
        )
        return state

    node_start = time.monotonic()
    x_trace_id: str = state.get("x_trace_id") or ""
    pipeline_id: str = state.get("pipeline_id") or ""
    organization_id: str = state.get("organization_id") or ""
    pipeline_version: str = state.get("pipeline_version") or "v1_0"
    existing_trace: list[dict[str, Any]] = list(state.get("execution_trace") or [])

    variant_config: dict[str, Any] | None = state.get("variant_config")
    chunk_strategy: str = (
        (variant_config or {}).get("chunk_strategy")
        or state.get("chunk_strategy")
        or "semantic"
    )

    logger.info(
        "ingestion_node_started",
        extra={
            "x_trace_id": x_trace_id,
            "pipeline_id": pipeline_id,
            "chunk_strategy": chunk_strategy,
            "pipeline_version": pipeline_version,
        },
    )

    sb = _get_supabase_client()
    source_prefix = _SOURCE_PREFIX_TPL.format(pipeline_id=pipeline_id)
    chunks_path = _CHUNKS_PATH_TPL.format(pipeline_id=pipeline_id, version=pipeline_version)

    # 1. List source documents from Supabase Storage
    listed: list[dict[str, Any]] = await asyncio.to_thread(
        sb.storage.from_(_STORAGE_BUCKET).list,
        source_prefix,
    )

    if not listed:
        logger.warning(
            "ingestion_no_source_documents",
            extra={"x_trace_id": x_trace_id, "prefix": source_prefix},
        )
        latency_ms = int((time.monotonic() - node_start) * 1000)
        return {
            **state,
            "chunk_strategy": chunk_strategy,
            "execution_trace": existing_trace + [_trace_entry(
                x_trace_id=x_trace_id,
                graph_state_version=state.get("graph_state_version", "v1.0"),
                latency_ms=latency_ms,
                status="skipped",
                retry_count=state.get("retry_count") or 0,
                detail="no_source_documents",
            )],
        }

    # 2. Parse + PII mask + chunk every source file
    chunker = _build_chunker(chunk_strategy, variant_config)
    all_chunks: list[dict[str, Any]] = []
    pii_masked_count = 0

    for file_meta in listed:
        filename: str = file_meta.get("name") or ""
        if not filename or filename.endswith("/"):
            continue

        storage_path = f"{source_prefix}{filename}"
        source_uri = (
            f"{settings.supabase_url}/storage/v1/object/public"
            f"/{_STORAGE_BUCKET}/{storage_path}"
        )

        # Download raw bytes (blocking SDK call -> thread)
        raw_bytes: bytes = await asyncio.to_thread(
            sb.storage.from_(_STORAGE_BUCKET).download,
            storage_path,
        )

        pages = _parser.parse(raw_bytes, filename)

        for page in pages:
            raw_text: str = page["text"]
            masked_text = mask_pii(raw_text)
            if masked_text != raw_text:
                pii_masked_count += 1

            metadata = {
                "source_uri": source_uri,
                "page_number": page["page_number"],
                "organization_id": organization_id,
            }
            page_chunks: list[ChunkResult] = await chunker.chunk(
                masked_text, metadata, x_trace_id
            )
            all_chunks.extend(c.model_dump() for c in page_chunks)

    total_tokens = sum(c.get("token_count", 0) for c in all_chunks)

    # 3. Token guardrail -- guard against context overflow before Builder embeds
    token_check = _token_guardrail.check(
        token_count=total_tokens,
        budget_type=TokenBudgetType.CONTEXT,
        x_trace_id=x_trace_id,
    )
    if not token_check.allowed:
        logger.warning(
            "ingestion_token_budget_exceeded",
            extra={
                "x_trace_id": x_trace_id,
                "total_tokens": total_tokens,
                "limit": token_check.budget_limit,
            },
        )

    # 4. Create pgvector table for this pipeline version (idempotent)
    async with AsyncSessionLocal() as db:
        vector_svc = VectorService(db=db)
        await vector_svc.create_table(pipeline_id=pipeline_id, version=pipeline_version)

    # 5. Upload chunk manifest to Storage so Builder can read it
    payload = json.dumps(all_chunks, default=str).encode("utf-8")
    await asyncio.to_thread(
        sb.storage.from_(_STORAGE_BUCKET).upload,
        chunks_path,
        payload,
        {"content-type": "application/json", "upsert": "true"},
    )

    latency_ms = int((time.monotonic() - node_start) * 1000)

    logger.info(
        "ingestion_node_complete",
        extra={
            "x_trace_id": x_trace_id,
            "chunks_indexed": len(all_chunks),
            "pii_masked_count": pii_masked_count,
            "total_tokens": total_tokens,
            "latency_ms": latency_ms,
        },
    )

    return {
        **state,
        "chunk_strategy": chunk_strategy,
        "execution_trace": existing_trace + [_trace_entry(
            x_trace_id=x_trace_id,
            graph_state_version=state.get("graph_state_version", "v1.0"),
            latency_ms=latency_ms,
            status="success",
            retry_count=state.get("retry_count") or 0,
            chunks_indexed=len(all_chunks),
            pii_masked_count=pii_masked_count,
            total_tokens=total_tokens,
        )],
    }


def _trace_entry(
    *,
    x_trace_id: str,
    graph_state_version: str,
    latency_ms: int,
    status: str,
    retry_count: int,
    **extra: Any,
) -> dict[str, Any]:
    return {
        "node": "ingestion",
        "timestamp": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "x_trace_id": x_trace_id,
        "graph_state_version": graph_state_version,
        "latency_ms": latency_ms,
        "status": status,
        "retry_count": retry_count,
        **extra,
    }
