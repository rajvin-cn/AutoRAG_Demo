"""Business logic for pipeline lifecycle — create, version, retrieve."""

from __future__ import annotations


class PipelineService:
    """Orchestrates pipeline creation and versioning. Called by routes/pipelines.py."""

    async def create(self, config: dict, organization_id: str, trace_id: str) -> dict:
        # TODO: validate config, call PipelineRepository.create, log audit event
        raise NotImplementedError

    async def get_by_id(self, pipeline_id: str, organization_id: str) -> dict:
        # TODO: fetch from PipelineRepository with org scoping
        raise NotImplementedError

    async def create_version(
        self, pipeline_id: str, config: dict, trace_id: str
    ) -> dict:
        # TODO: increment version, create new Supabase Vector table autorag_{id}_{version}
        raise NotImplementedError
