"""Late chunking — embed full doc first, then split embeddings (context-aware)."""
# TODO (Team 2): implement — Spec: .claude/specs/agents/ingestion.md § chunking
# Best for: multi-hop queries, cross-section references

from __future__ import annotations


async def late_chunk(text: str, chunk_size: int) -> list[dict]:
    """Embed full document then produce context-aware chunk embeddings."""
    # Steps: 1. Embed full text with Gemini Embedding 2
    #        2. Split embedding space into chunk_size windows
    #        3. Return chunks with pre-computed embeddings (skip re-embed in builder)
    raise NotImplementedError
