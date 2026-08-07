"""Background maintenance job — purges pipeline_chunks + retrieval_chunks
rows for pipelines that have already been soft-deleted.

I-4 (03-Aug-2026): PipelineRepository.soft_delete()'s own docstring flags
this as deferred, separate work -- soft-deleting a pipeline only sets
deleted_at; its rows in the shared pipeline_chunks vector table and the
retrieval_chunks metadata table are untouched, and stay untouched
indefinitely with no cleanup path. This service is that path.

Not a LangGraph node (Rule 60) -- there is no orchestration state involved,
just a straightforward maintenance sweep, invoked via
`scripts/project_reset.py purge-chunks` (merged 07-Aug-2026 from the former
standalone scripts/cleanup_deleted_pipeline_chunks.py; manually today; a
natural target for a future scheduled job once one exists -- this project
has no Redis-backed task queue, see CLAUDE.md's Cache/Queue row).

Every pipeline processed is soft-deleted already (Pipeline.deleted_at IS NOT
NULL) -- this job never touches an active pipeline's data. Idempotent: a
pipeline whose chunks were already purged in a prior run simply deletes 0
rows on a re-run (Rule 40's "prefer idempotent worker/job behavior").
"""

from __future__ import annotations

import logging
import uuid
from dataclasses import dataclass, field

from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.pipeline_repository import PipelineRepository
from app.repositories.pipeline_version_repository import PipelineVersionRepository
from app.repositories.retrieval_chunk_repository import RetrievalChunkRepository
from app.services.vector_service import VectorService

logger = logging.getLogger(__name__)


@dataclass
class PipelinePurgeResult:
    pipeline_id: str
    pipeline_name: str
    vector_rows_deleted: int
    metadata_rows_deleted: int


@dataclass
class CleanupSummary:
    pipelines_processed: int = 0
    total_vector_rows_deleted: int = 0
    total_metadata_rows_deleted: int = 0
    results: list[PipelinePurgeResult] = field(default_factory=list)


class PipelineCleanupService:
    """Purges vector + metadata chunk rows for soft-deleted pipelines."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self._pipeline_repo = PipelineRepository(db)
        self._version_repo = PipelineVersionRepository(db)
        self._chunk_repo = RetrievalChunkRepository(db)
        self._vector_svc = VectorService(db)

    async def purge_deleted_pipelines(
        self,
        *,
        organization_id: uuid.UUID | None = None,
        dry_run: bool = False,
    ) -> CleanupSummary:
        """Purge pipeline_chunks + retrieval_chunks for every soft-deleted
        pipeline (optionally scoped to one organization).

        dry_run=True reports what would be deleted without executing any
        DELETE -- useful for a first run against a shared environment.
        """
        summary = CleanupSummary()
        deleted_pipelines = await self._pipeline_repo.list_soft_deleted(
            organization_id=organization_id,
        )

        for pipeline in deleted_pipelines:
            summary.pipelines_processed += 1
            versions = await self._version_repo.list_by_pipeline(
                pipeline_id=pipeline.id,
                organization_id=pipeline.organization_id,
            )
            version_ids = [v.id for v in versions]

            if dry_run:
                vector_rows = 0
                metadata_rows = 0
                logger.info(
                    "pipeline_chunk_cleanup_dry_run",
                    extra={
                        "pipeline_id": str(pipeline.id),
                        "pipeline_name": pipeline.name,
                        "version_count": len(version_ids),
                    },
                )
            else:
                vector_rows = await self._vector_svc.delete_pipeline_chunks(
                    pipeline_id=str(pipeline.id),
                    organization_id=str(pipeline.organization_id),
                )
                metadata_rows = await self._chunk_repo.delete_by_pipeline_version_ids(
                    pipeline_version_ids=version_ids,
                    organization_id=pipeline.organization_id,
                )
                await self.db.commit()
                logger.info(
                    "pipeline_chunk_cleanup_purged",
                    extra={
                        "pipeline_id": str(pipeline.id),
                        "pipeline_name": pipeline.name,
                        "vector_rows_deleted": vector_rows,
                        "metadata_rows_deleted": metadata_rows,
                    },
                )

            summary.total_vector_rows_deleted += vector_rows
            summary.total_metadata_rows_deleted += metadata_rows
            summary.results.append(
                PipelinePurgeResult(
                    pipeline_id=str(pipeline.id),
                    pipeline_name=pipeline.name,
                    vector_rows_deleted=vector_rows,
                    metadata_rows_deleted=metadata_rows,
                )
            )

        return summary
