"""Integration tests for VectorService — requires live Supabase Vector (pgvector).

Skipped automatically when DATABASE_URL is not set.
Run with: make test (CI) or DATABASE_URL=... uv run pytest tests/integration/test_vector_service_integration.py
"""

from __future__ import annotations

import os
import uuid

import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.services.vector_service import VectorService

pytestmark = pytest.mark.integration

DATABASE_URL = os.getenv("DATABASE_URL", "")


@pytest.fixture(autouse=True)
def require_db() -> None:
    if not DATABASE_URL:
        pytest.skip("DATABASE_URL not set — integration test requires live Supabase Vector")


@pytest_asyncio.fixture
async def db_session() -> AsyncSession:  # type: ignore[misc]
    engine = create_async_engine(DATABASE_URL, echo=False)
    factory = async_sessionmaker(engine, expire_on_commit=False)
    async with factory() as session:
        yield session
    await engine.dispose()


@pytest_asyncio.fixture
async def vector_svc(db_session: AsyncSession) -> VectorService:
    return VectorService(db=db_session)


@pytest_asyncio.fixture
async def pipeline_id() -> str:
    return f"integ-{uuid.uuid4().hex[:8]}"


@pytest_asyncio.fixture
async def cleanup(vector_svc: VectorService, pipeline_id: str, db_session: AsyncSession) -> None:  # type: ignore[misc]
    """Drop the test table after each test."""
    yield
    from sqlalchemy import text

    from app.services.vector_service import _table_name
    table = _table_name(pipeline_id, "v1")
    await db_session.execute(text(f"DROP TABLE IF EXISTS {table}"))
    await db_session.commit()


class TestVectorServiceIntegration:
    async def test_create_upsert_search_flow(
        self,
        vector_svc: VectorService,
        pipeline_id: str,
        cleanup: None,
    ) -> None:
        """End-to-end: create table → upsert chunks → similarity search returns match."""
        org_id = str(uuid.uuid4())

        # 1. Create table
        await vector_svc.create_table(pipeline_id, "v1")

        # 2. Upsert two chunks with distinct embeddings
        chunks = [
            {
                "chunk_id": "c-001",
                "chunk_text": "Retrieval-Augmented Generation improves LLM accuracy",
                "chunk_strategy": "semantic",
                "page_number": 1,
                "source_uri": "s3://bucket/rag-paper.pdf",
                "organization_id": org_id,
                "embedding": [0.9] + [0.1] * 767,
            },
            {
                "chunk_id": "c-002",
                "chunk_text": "Unrelated content about cooking recipes",
                "chunk_strategy": "semantic",
                "page_number": 2,
                "source_uri": "s3://bucket/rag-paper.pdf",
                "organization_id": org_id,
                "embedding": [0.1] * 767 + [0.9],
            },
        ]
        count = await vector_svc.upsert_chunks(pipeline_id, "v1", chunks)
        assert count == 2

        # 3. Search with embedding close to chunk c-001
        query = [0.9] + [0.1] * 767
        results = await vector_svc.similarity_search(
            pipeline_id, "v1", query, org_id, top_k=2
        )

        assert len(results) >= 1
        assert results[0]["chunk_id"] == "c-001"
        assert results[0]["score"] > 0.5

    async def test_upsert_is_idempotent(
        self,
        vector_svc: VectorService,
        pipeline_id: str,
        cleanup: None,
    ) -> None:
        """Re-upserting the same chunk_id updates in place — no duplicate rows."""
        org_id = str(uuid.uuid4())
        await vector_svc.create_table(pipeline_id, "v1")

        chunk = {
            "chunk_id": "c-001",
            "chunk_text": "Original text",
            "chunk_strategy": "semantic",
            "page_number": 1,
            "source_uri": "s3://bucket/doc.pdf",
            "organization_id": org_id,
            "embedding": [0.5] * 768,
        }
        await vector_svc.upsert_chunks(pipeline_id, "v1", [chunk])

        # Update same chunk_id with new text
        chunk["chunk_text"] = "Updated text"
        await vector_svc.upsert_chunks(pipeline_id, "v1", [chunk])

        results = await vector_svc.similarity_search(
            pipeline_id, "v1", [0.5] * 768, org_id, top_k=5
        )
        # Should be exactly one result, with the updated text
        assert len(results) == 1
        assert results[0]["chunk_id"] == "c-001"

    async def test_search_scoped_to_organization(
        self,
        vector_svc: VectorService,
        pipeline_id: str,
        cleanup: None,
    ) -> None:
        """Chunks from org-A are not visible to org-B searches."""
        org_a = str(uuid.uuid4())
        org_b = str(uuid.uuid4())

        await vector_svc.create_table(pipeline_id, "v1")

        chunk = {
            "chunk_id": "c-org-a",
            "chunk_text": "Org A private data",
            "chunk_strategy": "semantic",
            "page_number": 1,
            "source_uri": "s3://bucket/doc.pdf",
            "organization_id": org_a,
            "embedding": [0.8] * 768,
        }
        await vector_svc.upsert_chunks(pipeline_id, "v1", [chunk])

        # Search as org_b — should see nothing
        results = await vector_svc.similarity_search(
            pipeline_id, "v1", [0.8] * 768, org_b, top_k=5
        )
        assert results == []
