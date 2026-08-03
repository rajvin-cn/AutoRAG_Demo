"""Integration tests for PipelineCleanupService (I-4, 03-Aug-2026) -- real
Supabase PostgreSQL + pgvector, no DB mocking (Rule 80).

Covers the gap PipelineRepository.soft_delete()'s own docstring flags:
soft-deleting a pipeline never purges its rows in the shared pipeline_chunks
vector table or the retrieval_chunks metadata table. This was previously
documented as a "separate, already-documented future job" in
test_pipeline_delete_cascade.py's own module docstring -- that job now
exists (PipelineCleanupService), so this file is that follow-up coverage.
"""

from __future__ import annotations

import uuid

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.pipeline_repository import PipelineRepository
from app.repositories.pipeline_version_repository import PipelineVersionRepository
from app.services.pipeline_cleanup_service import PipelineCleanupService

_EMBEDDING_768 = "[" + ",".join("0" for _ in range(768)) + "]"


async def _seed_organization(db_session: AsyncSession) -> uuid.UUID:
    org_id = uuid.uuid4()
    await db_session.execute(
        text("INSERT INTO organizations (id, name, slug) VALUES (:id, :name, :slug)"),
        {"id": str(org_id), "name": f"Test Org {org_id}", "slug": f"test-org-{org_id}"},
    )
    return org_id


async def _seed_pipeline(
    db_session: AsyncSession, *, organization_id: uuid.UUID, name: str
) -> uuid.UUID:
    pipeline_id = uuid.uuid4()
    await db_session.execute(
        text(
            "INSERT INTO pipelines (id, organization_id, name, status, embedding_model, current_version) "
            "VALUES (:id, :org_id, :name, 'ready', 'gemini-embedding-2', 1)"
        ),
        {"id": str(pipeline_id), "org_id": str(organization_id), "name": name},
    )
    return pipeline_id


async def _seed_pipeline_chunk_row(
    db_session: AsyncSession,
    *,
    organization_id: uuid.UUID,
    pipeline_id: uuid.UUID,
    pipeline_version: str,
    chunk_id: str,
) -> None:
    await db_session.execute(
        text(
            """
            INSERT INTO pipeline_chunks (
                organization_id, pipeline_id, pipeline_version, chunk_id,
                chunk_text, chunk_strategy, page_number, source_uri,
                token_count, chunk_index, embedding
            ) VALUES (
                :organization_id, :pipeline_id, :pipeline_version, :chunk_id,
                'test chunk text', 'semantic', 1, 'test.pdf',
                10, 0, CAST(:embedding AS vector(768))
            )
            """
        ),
        {
            "organization_id": str(organization_id),
            "pipeline_id": str(pipeline_id),
            "pipeline_version": pipeline_version,
            "chunk_id": chunk_id,
            "embedding": _EMBEDDING_768,
        },
    )


async def _seed_retrieval_chunk_row(
    db_session: AsyncSession,
    *,
    organization_id: uuid.UUID,
    pipeline_version_id: uuid.UUID,
) -> None:
    await db_session.execute(
        text(
            "INSERT INTO retrieval_chunks "
            "(id, pipeline_version_id, organization_id, source_uri, chunk_strategy, page_number, chunk_index) "
            "VALUES (:id, :pipeline_version_id, :org_id, 'test.pdf', 'semantic', 1, 0)"
        ),
        {
            "id": str(uuid.uuid4()),
            "pipeline_version_id": str(pipeline_version_id),
            "org_id": str(organization_id),
        },
    )


async def _count(db_session: AsyncSession, table: str, *, pipeline_id: uuid.UUID | None = None) -> int:
    if pipeline_id is not None:
        result = await db_session.execute(
            text(f"SELECT count(*) FROM {table} WHERE pipeline_id = :pipeline_id"),  # noqa: S608
            {"pipeline_id": str(pipeline_id)},
        )
    else:
        result = await db_session.execute(text(f"SELECT count(*) FROM {table}"))  # noqa: S608
    return int(result.scalar_one())


@pytest.mark.asyncio
class TestPipelineChunkCleanupService:
    async def test_purge_deletes_vector_and_metadata_rows_for_a_deleted_pipeline(
        self, db_session: AsyncSession
    ) -> None:
        org_id = await _seed_organization(db_session)
        pipeline_id = await _seed_pipeline(db_session, organization_id=org_id, name="To Delete")

        version_repo = PipelineVersionRepository(db_session)
        version = await version_repo.create(
            pipeline_id=pipeline_id,
            organization_id=org_id,
            version_number=1,
            vector_table_name=f"pipeline_chunks:{pipeline_id}:v1",
            chunk_strategy="semantic",
            embedding_model="gemini-embedding-2",
        )
        await _seed_pipeline_chunk_row(
            db_session,
            organization_id=org_id,
            pipeline_id=pipeline_id,
            pipeline_version=f"pipeline_chunks:{pipeline_id}:v1",
            chunk_id="chunk-1",
        )
        await _seed_retrieval_chunk_row(db_session, organization_id=org_id, pipeline_version_id=version.id)
        await db_session.commit()

        pipeline_repo = PipelineRepository(db_session)
        await pipeline_repo.soft_delete(pipeline_id=pipeline_id, organization_id=org_id)
        await db_session.commit()

        assert await _count(db_session, "pipeline_chunks", pipeline_id=pipeline_id) == 1

        summary = await PipelineCleanupService(db_session).purge_deleted_pipelines(organization_id=org_id)

        assert summary.pipelines_processed == 1
        assert summary.total_vector_rows_deleted == 1
        assert summary.total_metadata_rows_deleted == 1
        assert await _count(db_session, "pipeline_chunks", pipeline_id=pipeline_id) == 0

    async def test_purge_never_touches_an_active_pipelines_chunks(self, db_session: AsyncSession) -> None:
        org_id = await _seed_organization(db_session)
        deleted_pipeline = await _seed_pipeline(db_session, organization_id=org_id, name="Deleted")
        kept_pipeline = await _seed_pipeline(db_session, organization_id=org_id, name="Kept")

        await _seed_pipeline_chunk_row(
            db_session,
            organization_id=org_id,
            pipeline_id=deleted_pipeline,
            pipeline_version=f"pipeline_chunks:{deleted_pipeline}:v1",
            chunk_id="chunk-a",
        )
        await _seed_pipeline_chunk_row(
            db_session,
            organization_id=org_id,
            pipeline_id=kept_pipeline,
            pipeline_version=f"pipeline_chunks:{kept_pipeline}:v1",
            chunk_id="chunk-b",
        )
        await db_session.commit()

        await PipelineRepository(db_session).soft_delete(pipeline_id=deleted_pipeline, organization_id=org_id)
        await db_session.commit()

        await PipelineCleanupService(db_session).purge_deleted_pipelines(organization_id=org_id)

        assert await _count(db_session, "pipeline_chunks", pipeline_id=deleted_pipeline) == 0
        assert await _count(db_session, "pipeline_chunks", pipeline_id=kept_pipeline) == 1

    async def test_dry_run_deletes_nothing(self, db_session: AsyncSession) -> None:
        org_id = await _seed_organization(db_session)
        pipeline_id = await _seed_pipeline(db_session, organization_id=org_id, name="Dry Run Target")
        await _seed_pipeline_chunk_row(
            db_session,
            organization_id=org_id,
            pipeline_id=pipeline_id,
            pipeline_version=f"pipeline_chunks:{pipeline_id}:v1",
            chunk_id="chunk-1",
        )
        await db_session.commit()

        await PipelineRepository(db_session).soft_delete(pipeline_id=pipeline_id, organization_id=org_id)
        await db_session.commit()

        summary = await PipelineCleanupService(db_session).purge_deleted_pipelines(
            organization_id=org_id, dry_run=True
        )

        assert summary.pipelines_processed == 1
        assert summary.total_vector_rows_deleted == 0
        assert await _count(db_session, "pipeline_chunks", pipeline_id=pipeline_id) == 1

    async def test_purge_is_idempotent(self, db_session: AsyncSession) -> None:
        org_id = await _seed_organization(db_session)
        pipeline_id = await _seed_pipeline(db_session, organization_id=org_id, name="Run Twice")
        await _seed_pipeline_chunk_row(
            db_session,
            organization_id=org_id,
            pipeline_id=pipeline_id,
            pipeline_version=f"pipeline_chunks:{pipeline_id}:v1",
            chunk_id="chunk-1",
        )
        await db_session.commit()
        await PipelineRepository(db_session).soft_delete(pipeline_id=pipeline_id, organization_id=org_id)
        await db_session.commit()

        service = PipelineCleanupService(db_session)
        first = await service.purge_deleted_pipelines(organization_id=org_id)
        second = await service.purge_deleted_pipelines(organization_id=org_id)

        assert first.total_vector_rows_deleted == 1
        assert second.total_vector_rows_deleted == 0
        assert second.pipelines_processed == 1  # the pipeline itself is still soft-deleted, just already empty
