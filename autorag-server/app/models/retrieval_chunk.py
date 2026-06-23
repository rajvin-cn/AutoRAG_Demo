"""ORM model — retrieval_chunks table (metadata only; vectors live in pgvector table).

Each row maps to one chunk in autorag_{pipeline_id}_{version}.
Mandatory metadata columns per Rule 50: source_uri, chunk_strategy, page_number.
"""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, uuid7


class RetrievalChunk(Base):
    __tablename__ = "retrieval_chunks"
    __table_args__ = (
        Index("ix_retrieval_chunks_pipeline_version_id", "pipeline_version_id"),
        Index("ix_retrieval_chunks_organization_id", "organization_id"),
        Index("ix_retrieval_chunks_source_doc_id", "source_doc_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid7)
    pipeline_version_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("pipeline_versions.id", ondelete="CASCADE"), nullable=False
    )
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False
    )

    # Mandatory metadata (Rule 50)
    source_doc_id: Mapped[str] = mapped_column(String(500), nullable=False)
    source_uri: Mapped[str] = mapped_column(String(1000), nullable=False)
    # e.g. supabase://storage/{org_id}/{pipeline_id}/doc.pdf
    chunk_strategy: Mapped[str] = mapped_column(String(100), nullable=False)
    # values: semantic | hierarchical | late
    page_number: Mapped[int | None] = mapped_column(Integer, nullable=True)
    chunk_index: Mapped[int] = mapped_column(Integer, nullable=False)

    # Content snapshot (optional — vectors are in pgvector)
    text_preview: Mapped[str | None] = mapped_column(Text, nullable=True)
    token_count: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Parent chunk ref (for hierarchical strategy)
    parent_chunk_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("retrieval_chunks.id"), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        nullable=False, server_default=func.now()
    )

    def __repr__(self) -> str:
        return f"<RetrievalChunk id={self.id} doc={self.source_doc_id} page={self.page_number}>"
