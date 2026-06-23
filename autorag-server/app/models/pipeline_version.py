"""ORM model — pipeline_versions table.

Immutable after creation — one row per pipeline version.
Links to the Supabase Vector table: autorag_{pipeline_id}_{version}
"""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, uuid7


class PipelineVersion(Base):
    __tablename__ = "pipeline_versions"
    __table_args__ = (
        Index("ix_pipeline_versions_pipeline_id", "pipeline_id"),
        Index("ix_pipeline_versions_organization_id", "organization_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid7)
    pipeline_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False
    )
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False
    )

    version_number: Mapped[int] = mapped_column(Integer, nullable=False)
    # Frozen vector table name — autorag_{pipeline_id}_{version_number}
    vector_table_name: Mapped[str] = mapped_column(
        String(500), nullable=False, unique=True
    )
    chunk_strategy: Mapped[str] = mapped_column(String(100), nullable=False)
    embedding_model: Mapped[str] = mapped_column(String(255), nullable=False)
    config_snapshot: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )  # YAML snapshot at creation

    # Timestamps — immutable after insert (no updated_at)
    created_at: Mapped[datetime] = mapped_column(
        nullable=False, server_default=func.now()
    )

    # Relationships
    pipeline: Mapped[Pipeline] = relationship(back_populates="versions")  # type: ignore[name-defined]  # noqa: F821

    def __repr__(self) -> str:
        return f"<PipelineVersion pipeline={self.pipeline_id} v={self.version_number} table={self.vector_table_name}>"
