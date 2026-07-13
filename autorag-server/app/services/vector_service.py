"""Supabase Vector (pgvector) client — per-pipeline table management.

Table naming convention (frozen): autorag_{pipeline_id}_{version}
Embedding dimension: 768 (Gemini Embedding 2 — frozen contract, docs/DB_SCHEMA.md)
HNSW index: m=16, ef_construction=200, ef_search=128
"""

from __future__ import annotations

import logging
import re
from typing import Any

from sqlalchemy import text

from app.services.base import BaseService

logger = logging.getLogger(__name__)

# Frozen constants — changing these requires Architecture Review (docs/DB_SCHEMA.md)
_EMBEDDING_DIM = 768
_HNSW_M = 16
_HNSW_EF_CONSTRUCTION = 200
_HNSW_EF_SEARCH = 128

# Allowlist for pipeline_id / version — prevents SQL injection in dynamic table names (Rule 70)
_SAFE_ID_RE = re.compile(r"^[a-zA-Z0-9_\-\.]+$")


def _validate_id(value: str, label: str) -> None:
    """Reject IDs that contain characters outside the safe allowlist."""
    if not value or not _SAFE_ID_RE.match(value):
        raise ValueError(
            f"Invalid {label} '{value}' — only [a-zA-Z0-9_-] allowed"
        )


def _table_name(pipeline_id: str, version: str) -> str:
    """Return the pgvector table name for a pipeline version.

    Convention: autorag_{pipeline_id}_{version} (frozen — never change without arch review)
    Hyphens and dots are replaced with underscores for a valid PostgreSQL identifier.
    """
    _validate_id(pipeline_id, "pipeline_id")
    _validate_id(version, "version")
    safe_id = pipeline_id.lower().replace("-", "_")
    safe_ver = version.lower().replace("-", "_").replace(".", "_")
    return f"autorag_{safe_id}_{safe_ver}"


def _embedding_str(embedding: list[float]) -> str:
    """Convert a float list to the pgvector string format '[f1,f2,...]'."""
    return "[" + ",".join(map(str, embedding)) + "]"


class VectorService(BaseService):
    """Supabase pgvector client — per-pipeline table isolation.

    Every pipeline version gets its own dedicated pgvector table.
    This enables clean rollbacks: decommission = DROP TABLE, no cross-version mutation.

    Rule 30: all queries include organization_id scoping.
    Rule 70: pipeline_id / version validated against allowlist before use in SQL.
    """

    async def create_table(self, pipeline_id: str, version: str) -> None:
        """Create pgvector table and HNSW index for a pipeline version.

        Idempotent — safe to call on an existing table (uses IF NOT EXISTS).
        Never mutates an existing table's schema or embedding dimension.
        """
        table = _table_name(pipeline_id, version)

        await self.db.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))

        await self.db.execute(
            text(f"""
                CREATE TABLE IF NOT EXISTS {table} (
                    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
                    chunk_id        TEXT        NOT NULL UNIQUE,
                    chunk_text      TEXT        NOT NULL,
                    chunk_strategy  TEXT        NOT NULL,
                    page_number     INTEGER     NOT NULL,
                    source_uri      TEXT        NOT NULL,
                    organization_id UUID        NOT NULL,
                    parent_chunk_id TEXT,
                    token_count     INTEGER     NOT NULL DEFAULT 0,
                    chunk_index     INTEGER     NOT NULL DEFAULT 0,
                    embedding       vector({_EMBEDDING_DIM}) NOT NULL,
                    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
                )
            """)
        )

        await self.db.execute(
            text(f"""
                CREATE INDEX IF NOT EXISTS {table}_embedding_idx
                ON {table}
                USING hnsw (embedding vector_cosine_ops)
                WITH (m = {_HNSW_M}, ef_construction = {_HNSW_EF_CONSTRUCTION})
            """)
        )

        # Explicit org_id index — all queries are scoped by organization_id (Rule 30)
        await self.db.execute(
            text(f"""
                CREATE INDEX IF NOT EXISTS {table}_org_idx
                ON {table} (organization_id)
            """)
        )

        await self.db.commit()
        logger.info(
            "pgvector table ready",
            extra={"table": table, "pipeline_id": pipeline_id, "version": version},
        )

    async def upsert_chunks(
        self,
        pipeline_id: str,
        version: str,
        chunks: list[dict[str, Any]],
    ) -> int:
        """Upsert embedded chunks into the pipeline's pgvector table.

        Each chunk dict must contain:
            chunk_id        — unique identifier
            chunk_text      — raw text content
            chunk_strategy  — "semantic" | "hierarchical" | "late"
            page_number     — source page (Rule 50)
            source_uri      — source document URI (Rule 50)
            organization_id — tenant scoping (Rule 30)
            embedding       — list[float], 768-dim Gemini Embedding 2 vector

        Optional: parent_chunk_id, token_count, chunk_index

        Idempotent — ON CONFLICT (chunk_id) DO UPDATE makes re-runs safe.
        Returns the number of chunks written.
        """
        if not chunks:
            return 0

        table = _table_name(pipeline_id, version)

        sql = text(f"""
            INSERT INTO {table} (
                chunk_id, chunk_text, chunk_strategy, page_number,
                source_uri, organization_id, parent_chunk_id,
                token_count, chunk_index, embedding
            ) VALUES (
                :chunk_id, :chunk_text, :chunk_strategy, :page_number,
                :source_uri, :organization_id, :parent_chunk_id,
                :token_count, :chunk_index,
                CAST(:embedding AS vector({_EMBEDDING_DIM}))
            )
            ON CONFLICT (chunk_id) DO UPDATE SET
                chunk_text      = EXCLUDED.chunk_text,
                chunk_strategy  = EXCLUDED.chunk_strategy,
                page_number     = EXCLUDED.page_number,
                source_uri      = EXCLUDED.source_uri,
                organization_id = EXCLUDED.organization_id,
                parent_chunk_id = EXCLUDED.parent_chunk_id,
                token_count     = EXCLUDED.token_count,
                chunk_index     = EXCLUDED.chunk_index,
                embedding       = EXCLUDED.embedding
        """)

        params = [
            {
                "chunk_id": c["chunk_id"],
                "chunk_text": c["chunk_text"],
                "chunk_strategy": c["chunk_strategy"],
                "page_number": c["page_number"],
                "source_uri": c["source_uri"],
                "organization_id": str(c["organization_id"]),
                "parent_chunk_id": c.get("parent_chunk_id"),
                "token_count": c.get("token_count", 0),
                "chunk_index": c.get("chunk_index", 0),
                "embedding": _embedding_str(c["embedding"]),
            }
            for c in chunks
        ]

        await self.db.execute(sql, params)
        await self.db.commit()

        logger.info(
            "chunks upserted",
            extra={"table": table, "count": len(chunks), "pipeline_id": pipeline_id},
        )
        return len(chunks)

    async def similarity_search(
        self,
        pipeline_id: str,
        version: str,
        query_embedding: list[float],
        organization_id: str,
        top_k: int = 5,
    ) -> list[dict[str, Any]]:
        """Cosine similarity search scoped by organization_id.

        Uses pgvector <=> operator (cosine distance).
        Sets hnsw.ef_search = 128 per query for consistent recall/latency tradeoff.

        Returns top_k results sorted by score descending:
            [{ chunk_id, chunk_text, chunk_strategy, page_number,
               source_uri, parent_chunk_id, score }]
        """
        table = _table_name(pipeline_id, version)
        embedding_str = _embedding_str(query_embedding)

        # Set ef_search for this transaction — controls HNSW recall vs latency
        await self.db.execute(text(f"SET LOCAL hnsw.ef_search = {_HNSW_EF_SEARCH}"))

        result = await self.db.execute(
            text(f"""
                SELECT
                    chunk_id,
                    chunk_text,
                    chunk_strategy,
                    page_number,
                    source_uri,
                    parent_chunk_id,
                    1 - (embedding <=> CAST(:query_embedding AS vector({_EMBEDDING_DIM}))) AS score
                FROM {table}
                WHERE organization_id = :organization_id
                ORDER BY embedding <=> CAST(:query_embedding AS vector({_EMBEDDING_DIM}))
                LIMIT :top_k
            """),
            {
                "query_embedding": embedding_str,
                "organization_id": organization_id,
                "top_k": top_k,
            },
        )

        rows = result.fetchall()
        return [
            {
                "chunk_id": row.chunk_id,
                "chunk_text": row.chunk_text,
                "chunk_strategy": row.chunk_strategy,
                "page_number": row.page_number,
                "source_uri": row.source_uri,
                "parent_chunk_id": row.parent_chunk_id,
                "score": float(row.score),
            }
            for row in rows
        ]

    async def list_all_chunks(
        self,
        pipeline_id: str,
        version: str,
        organization_id: str,
    ) -> list[dict[str, Any]]:
        """Return every chunk in a pipeline's table (no similarity ranking).

        Used by the real-ground-truth Recall@5 path (Part A.1) to find the true
        set of relevant chunks by content match, since chunk_id is regenerated
        on every ingestion and cannot be hardcoded in a ground-truth fixture.
        """
        table = _table_name(pipeline_id, version)
        result = await self.db.execute(
            text(f"""
                SELECT chunk_id, chunk_text, page_number, source_uri
                FROM {table}
                WHERE organization_id = :organization_id
            """),
            {"organization_id": organization_id},
        )
        return [
            {
                "chunk_id": row.chunk_id,
                "chunk_text": row.chunk_text,
                "page_number": row.page_number,
                "source_uri": row.source_uri,
            }
            for row in result.fetchall()
        ]
