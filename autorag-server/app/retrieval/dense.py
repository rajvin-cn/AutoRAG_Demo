"""Stage 1 — Dense retrieval via Supabase Vector HNSW index."""
# TODO (Team 2): implement — Spec: .claude/specs/agents/builder.md § retrieval
# HNSW: m=16, ef_construct=200, ef_search=128, metric=Cosine

from __future__ import annotations


async def dense_retrieve(
    query_embedding: list[float], pipeline_id: str, version: str, k: int
) -> list[dict]:
    """Query autorag_{pipeline_id}_{version} via pgvector cosine similarity."""
    # Returns: [{ "chunk_id": str, "text": str, "score": float, "metadata": dict }]
    raise NotImplementedError
