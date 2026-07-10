"""Stage 1 -- Dense retrieval via Supabase Vector HNSW index."""

from __future__ import annotations

import logging
import re

from sqlalchemy import text

from app.core.database import AsyncSessionLocal

logger = logging.getLogger(__name__)

_SAFE_IDENT = re.compile(r"[^a-zA-Z0-9]")


def _table_name(pipeline_id: str, version: str) -> str:
    """Build a safe table name: autorag_{pipeline_id}_{version}.

    Replaces any non-alphanumeric character with underscore so that UUIDs
    (hyphens) and version strings (dots) become valid SQL identifiers.
    """
    safe_pid = _SAFE_IDENT.sub("_", pipeline_id)
    safe_ver = _SAFE_IDENT.sub("_", version)
    return f"autorag_{safe_pid}_{safe_ver}"


async def dense_retrieve(
    query_embedding: list[float], pipeline_id: str, version: str, k: int
) -> list[dict]:
    """Query autorag_{pipeline_id}_{version} via pgvector cosine similarity.

    Returns up to k results sorted by descending cosine similarity score.
    Falls back to an empty list when the table does not exist or on any error
    (the hybrid stage can still run with zero dense results).

    Result schema: [{ "chunk_id": str, "text": str, "score": float, "metadata": dict }]
    """
    table = _table_name(pipeline_id, version)

    # Format embedding as pgvector literal: '[x1,x2,...,xn]'
    embedding_literal = "[" + ",".join(str(float(x)) for x in query_embedding) + "]"

    # cosine distance operator: <=>
    # cosine similarity = 1 - cosine_distance
    query = text(
        f"""
        SELECT
            chunk_id,
            chunk_text              AS text,
            1 - (embedding <=> :emb::vector) AS score,
            metadata
        FROM {table}
        ORDER BY embedding <=> :emb::vector
        LIMIT :k
        """  # noqa: S608
    )

    async with AsyncSessionLocal() as session:
        try:
            result = await session.execute(
                query, {"emb": embedding_literal, "k": k}
            )
            rows = result.mappings().all()
            return [
                {
                    "chunk_id": str(row["chunk_id"]),
                    "text": row["text"] or "",
                    "score": float(row["score"]),
                    "metadata": dict(row["metadata"]) if row["metadata"] else {},
                }
                for row in rows
            ]
        except Exception as exc:  # noqa: BLE001
            logger.warning(
                "dense_retrieve_failed",
                extra={
                    "pipeline_id": pipeline_id,
                    "version": version,
                    "table": table,
                    "error": str(exc),
                },
            )
            return []
