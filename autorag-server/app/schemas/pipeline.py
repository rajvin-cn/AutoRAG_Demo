"""Request/response schemas for pipeline endpoints."""

from __future__ import annotations

from pydantic import BaseModel


class PipelineCreateRequest(BaseModel):
    """POST /api/v1/pipelines — body.

    organization_id is NOT a body field — it comes from the X-Organization-ID
    header (app.core.dependencies.get_organization_id), matching every other
    route's tenancy pattern. See API_SPEC.md v1.1.
    """

    name: str
    config_yaml: str | None = None  # validated YAML from /configurator step 6
    chunk_strategy: str | None = None  # semantic | hierarchical | late


class PipelineResponse(BaseModel):
    """Single pipeline row returned to client."""

    id: str
    name: str
    status: str  # pending | running | ready | failed
    unified_score: float | None
    version: int
    created_at: str


class PipelineListResponse(BaseModel):
    """GET /api/v1/pipelines — paginated list."""

    items: list[PipelineResponse]
    total: int
    limit: int
    offset: int
