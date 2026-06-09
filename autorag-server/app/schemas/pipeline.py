"""Request/response schemas for pipeline endpoints."""
# TODO (Team 3): implement — Spec: .claude/specs/api-design.md § pipelines

from __future__ import annotations

from pydantic import BaseModel


class PipelineCreateRequest(BaseModel):
    """POST /api/v1/pipelines — body."""
    name: str
    config_yaml: str          # validated YAML from /configurator step 6
    organization_id: str


class PipelineResponse(BaseModel):
    """Single pipeline row returned to client."""
    id: str
    name: str
    status: str               # pending | running | ready | failed
    unified_score: float | None
    version: int
    created_at: str


class PipelineListResponse(BaseModel):
    """GET /api/v1/pipelines — paginated list."""
    items: list[PipelineResponse]
    total: int
    limit: int
    offset: int
