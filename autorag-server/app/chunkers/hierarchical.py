"""Hierarchical (parent/child) chunker — for docs over 50 pages."""
# TODO (Team 2): implement — Spec: .claude/specs/agents/ingestion.md § chunking
# Parent chunks for context, child chunks for retrieval precision

from __future__ import annotations


async def hierarchical_chunk(
    text: str, parent_size: int, child_size: int
) -> list[dict]:
    """Split text into parent + child chunk pairs."""
    # Returns: [{ "text": str, "chunk_strategy": "hierarchical",
    #             "parent_id": str, "page_number": int }]
    raise NotImplementedError
