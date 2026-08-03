"""Repository — retrieval_chunks table (chunk metadata; vectors live in
pipeline_chunks, see app/services/vector_service.py).

All DB access for retrieval_chunks. No business logic — pure persistence.
Pattern mirrors pipeline_repository.py: every query is organization_id-scoped
(Rule 30 multi-tenancy).
"""

from __future__ import annotations

import uuid
from collections.abc import Sequence
from typing import Any, cast

from sqlalchemy import CursorResult, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.retrieval_chunk import RetrievalChunk


class RetrievalChunkRepository:
    """Data-access layer for retrieval_chunks table."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def delete_by_pipeline_version_ids(
        self,
        *,
        pipeline_version_ids: Sequence[uuid.UUID],
        organization_id: uuid.UUID,
    ) -> int:
        """Delete all chunk-metadata rows for the given pipeline versions.

        I-4 (03-Aug-2026): powers PipelineChunkCleanupService. A no-op
        (rowcount 0) when pipeline_version_ids is empty -- never issues an
        unbounded DELETE. Returns the number of rows deleted.
        """
        if not pipeline_version_ids:
            return 0
        stmt = delete(RetrievalChunk).where(
            RetrievalChunk.pipeline_version_id.in_(pipeline_version_ids),
            RetrievalChunk.organization_id == organization_id,
        )
        result = cast("CursorResult[Any]", await self._session.execute(stmt))
        return result.rowcount or 0
