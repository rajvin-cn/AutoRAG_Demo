"""Stage 2 — Hybrid retrieval: merge dense + BM25 keyword scores."""
# TODO (Team 2): implement — Spec: .claude/specs/agents/builder.md § retrieval
# Use RRF (Reciprocal Rank Fusion) to merge ranked lists

from __future__ import annotations


async def hybrid_merge(
    dense_results: list[dict], query_text: str, pipeline_id: str, version: str
) -> list[dict]:
    """Merge dense vector results with BM25 keyword results via RRF."""
    # Returns merged, deduplicated list sorted by fused score
    raise NotImplementedError
