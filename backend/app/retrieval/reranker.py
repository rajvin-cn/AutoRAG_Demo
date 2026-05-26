"""Stage 3 — Cross-encoder reranking via Cohere Rerank v3."""
# TODO (Team 2): implement — Spec: .claude/specs/agents/builder.md § retrieval
# Fallback: BGE-Reranker if Cohere fails

from __future__ import annotations


async def rerank(query: str, chunks: list[dict], top_n: int) -> list[dict]:
    """Rerank chunks using Cohere Rerank v3 cross-encoder."""
    # Primary: POST cohere.rerank(model="rerank-english-v3.0", ...)
    # Fallback: BGE-Reranker local inference
    # Returns top_n chunks sorted by rerank score
    raise NotImplementedError
