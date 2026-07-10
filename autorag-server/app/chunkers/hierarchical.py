"""Hierarchical (parent/child) chunker -- for docs over 50 pages.

Standalone function that delegates to the full HierarchicalChunker class at
app/rag/chunking/hierarchical.py. Kept here as a thin adapter so callers that
import from app.chunkers.hierarchical continue to work unchanged.
"""

from __future__ import annotations

import uuid


async def hierarchical_chunk(
    text: str, parent_size: int, child_size: int
) -> list[dict]:
    """Split text into parent + child chunk pairs.

    Returns a list of dicts with keys: text, chunk_strategy, parent_id, page_number.
    Delegates to HierarchicalChunker which handles sentence-boundary splitting and
    sliding-window child chunking with overlap.
    """
    from app.rag.chunking.hierarchical import HierarchicalChunker

    chunker = HierarchicalChunker(
        chunk_size=parent_size,
        child_chunk_size=child_size,
        child_overlap=max(1, child_size // 4),
    )
    # Synthetic metadata for standalone callers that don't have a document context
    metadata = {
        "source_uri": "standalone_call",
        "page_number": 1,
        "organization_id": "unknown",
    }
    results = await chunker.chunk(
        text, metadata=metadata, x_trace_id=str(uuid.uuid4())
    )
    return [
        {
            "text": r.chunk_text,
            "chunk_strategy": r.chunk_strategy,
            "parent_id": r.parent_chunk_id,
            "page_number": r.page_number,
        }
        for r in results
    ]
