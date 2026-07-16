"""Business logic for pipeline lifecycle -- create, retrieve, version.

Architecture: routes -> PipelineService -> PipelineRepository (no skip-layer).
All business rules live here; repositories handle only persistence.

Rule 10: thin routes -- all orchestration lives in this service.
Rule 30: UUID v7 PKs, org-scoped queries, soft-delete pattern.
"""

from __future__ import annotations

import uuid

import structlog
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import PipelineNotFoundError
from app.models.pipeline import Pipeline
from app.repositories.audit_log_repository import AuditLogRepository
from app.repositories.pipeline_repository import PipelineRepository
from app.services.base import BaseService

logger = structlog.get_logger(__name__)


class PipelineService(BaseService):
    """Orchestrates pipeline creation and versioning. Called by routes/pipelines.py."""

    def __init__(self, db: AsyncSession) -> None:
        super().__init__(db)
        self._repo = PipelineRepository(db)
        self._audit = AuditLogRepository(db)

    async def create(
        self,
        *,
        name: str,
        config_yaml: str | None,
        organization_id: str,
        x_trace_id: str,
        chunk_strategy: str | None = None,
        embedding_model: str = "gemini-embedding-2",
        status: str | None = None,
    ) -> dict:
        """Create a new pipeline row and log a pipeline_created audit event.

        Args:
            name: Human-readable pipeline name (unique per org).
            config_yaml: YAML from /configurator step 6 -- optional on creation.
            organization_id: Tenant UUID string -- mandatory.
            x_trace_id: Request correlation ID (propagated from API header).
            chunk_strategy: semantic | hierarchical | late -- optional.
            embedding_model: Must be gemini-embedding-2 (768-dim frozen contract).
            status: Only 'draft' is ever passed here (schema-enforced) -- the
                Configurator wizard creates the pipeline in 'draft' right after
                step 1. Omitted, the column's own server_default ('pending')
                applies, preserving prior behavior for any other caller.

        Returns:
            Dict representation of the created Pipeline.

        Raises:
            ValueError: If org_id is not a valid UUID or name already exists.
        """
        org_uuid = uuid.UUID(organization_id)

        extra_kwargs = {"status": status} if status is not None else {}
        pipeline = await self._repo.create(
            organization_id=org_uuid,
            name=name,
            config_yaml=config_yaml,
            chunk_strategy=chunk_strategy,
            embedding_model=embedding_model,
            **extra_kwargs,
        )

        await self._audit.insert(
            event_type="pipeline_created",
            organization_id=org_uuid,
            run_id=None,
            payload={
                "pipeline_id": str(pipeline.id),
                "name": name,
                "chunk_strategy": chunk_strategy,
                "embedding_model": embedding_model,
            },
            trace_id=x_trace_id,
        )

        await self.db.commit()

        logger.bind(
            pipeline_id=str(pipeline.id),
            org_id=organization_id,
            x_trace_id=x_trace_id,
        ).info("pipeline.created")

        return _pipeline_to_dict(pipeline)

    async def get_by_id(
        self,
        *,
        pipeline_id: str,
        organization_id: str,
    ) -> dict:
        """Fetch a pipeline by PK with org-scoping.

        Args:
            pipeline_id: UUID string of the pipeline.
            organization_id: Must match the pipeline's org (access control).

        Returns:
            Dict representation of the pipeline.

        Raises:
            PipelineNotFoundError: If pipeline is not found or deleted.
        """
        pipeline = await self._repo.get_by_id(
            pipeline_id=uuid.UUID(pipeline_id),
            organization_id=uuid.UUID(organization_id),
        )
        if pipeline is None:
            raise PipelineNotFoundError(
                f"Pipeline {pipeline_id} not found in org {organization_id}."
            )
        return _pipeline_to_dict(pipeline)

    async def finalize_draft(
        self,
        *,
        pipeline_id: str,
        organization_id: str,
        x_trace_id: str,
    ) -> dict:
        """Transition a pipeline out of 'draft' once the Configurator wizard
        completes (step 6, "Launch Pipeline"). The only status this ever
        writes is 'pending' -- enforced by PipelineFinalizeRequest's Literal
        type at the route layer, not re-checked here.

        Args:
            pipeline_id: Target pipeline UUID string.
            organization_id: Tenant UUID string -- access control.
            x_trace_id: Request correlation ID.

        Returns:
            Dict representation of the updated pipeline.

        Raises:
            PipelineNotFoundError: If pipeline does not exist or is deleted.
        """
        org_uuid = uuid.UUID(organization_id)
        pip_uuid = uuid.UUID(pipeline_id)

        pipeline = await self._repo.get_by_id(pipeline_id=pip_uuid, organization_id=org_uuid)
        if pipeline is None:
            raise PipelineNotFoundError(
                f"Pipeline {pipeline_id} not found in org {organization_id}."
            )

        await self._repo.update_status(
            pipeline_id=pip_uuid, organization_id=org_uuid, status="pending"
        )

        await self._audit.insert(
            event_type="pipeline_updated",
            organization_id=org_uuid,
            run_id=None,
            payload={"pipeline_id": pipeline_id, "status": "pending", "from_status": "draft"},
            trace_id=x_trace_id,
        )
        await self.db.commit()

        return await self.get_by_id(pipeline_id=pipeline_id, organization_id=organization_id)

    async def list_by_org(
        self,
        *,
        organization_id: str,
        status: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict]:
        """List active pipelines for an org.

        Args:
            organization_id: Tenant filter -- mandatory.
            status: Optional status filter.
            limit: Page size (capped at 200 by this service).
            offset: Pagination offset.

        Returns:
            List of pipeline dicts ordered by created_at DESC.
        """
        limit = min(limit, 200)
        pipelines = await self._repo.list_by_org(
            organization_id=uuid.UUID(organization_id),
            status=status,
            limit=limit,
            offset=offset,
        )
        return [_pipeline_to_dict(p) for p in pipelines]

    async def create_version(
        self,
        *,
        pipeline_id: str,
        organization_id: str,
        config: dict,
        x_trace_id: str,
    ) -> dict:
        """Increment pipeline version and return version metadata.

        The new Supabase Vector table name follows the convention:
            autorag_{pipeline_id_no_hyphens}_{version_number}
        Table creation itself is deferred to the Builder Agent (D-12).

        Args:
            pipeline_id: Target pipeline UUID string.
            organization_id: Tenant UUID string.
            config: Hyperparameter dict for this version.
            x_trace_id: Request correlation ID.

        Returns:
            Dict with pipeline_id, version_number, and vector_table_name.

        Raises:
            PipelineNotFoundError: If pipeline does not exist or is deleted.
        """
        org_uuid = uuid.UUID(organization_id)
        pip_uuid = uuid.UUID(pipeline_id)

        pipeline = await self._repo.get_by_id(
            pipeline_id=pip_uuid,
            organization_id=org_uuid,
        )
        if pipeline is None:
            raise PipelineNotFoundError(
                f"Pipeline {pipeline_id} not found in org {organization_id}."
            )

        new_version = pipeline.current_version + 1
        vector_table_name = f"autorag_{pipeline_id.replace('-', '')}_{new_version}"

        await self._repo.update_status(
            pipeline_id=pip_uuid,
            organization_id=org_uuid,
            status="running",
        )

        await self._audit.insert(
            event_type="pipeline_updated",
            organization_id=org_uuid,
            run_id=None,
            payload={
                "pipeline_id": pipeline_id,
                "new_version": new_version,
                "vector_table_name": vector_table_name,
                "config": config,
            },
            trace_id=x_trace_id,
        )

        await self.db.commit()

        logger.bind(
            pipeline_id=pipeline_id,
            version=new_version,
            x_trace_id=x_trace_id,
        ).info("pipeline.version_created")

        return {
            "pipeline_id": pipeline_id,
            "version_number": new_version,
            "vector_table_name": vector_table_name,
        }


def _pipeline_to_dict(pipeline: Pipeline) -> dict:
    """Serialize a Pipeline ORM instance to a plain dict for API responses."""
    return {
        "id": str(pipeline.id),
        "organization_id": str(pipeline.organization_id),
        "name": pipeline.name,
        "status": pipeline.status,
        "chunk_strategy": pipeline.chunk_strategy,
        "embedding_model": pipeline.embedding_model,
        "unified_score": float(pipeline.unified_score) if pipeline.unified_score else None,
        "current_version": pipeline.current_version,
        "created_at": pipeline.created_at.isoformat() if pipeline.created_at else None,
        "updated_at": pipeline.updated_at.isoformat() if pipeline.updated_at else None,
    }
