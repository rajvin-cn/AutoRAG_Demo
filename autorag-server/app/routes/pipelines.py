"""Pipeline management routes — Rule 10: thin routes, all logic in PipelineService."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.schemas import AuthenticatedUser
from app.core.database import get_db
from app.core.dependencies import get_organization_id, get_trace_id
from app.core.exceptions import PipelineNotFoundError
from app.repositories.evaluation_repository import EvaluationRepository
from app.schemas.pipeline import PipelineCreateRequest, PipelineFinalizeRequest
from app.services.pipeline_service import PipelineService

router = APIRouter()


@router.post("", status_code=201)
async def create_pipeline(
    body: PipelineCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """Create a new RAG pipeline. Returns the created pipeline record.

    organization_id comes from the X-Organization-ID header (not the body) —
    matches every other route's tenancy pattern (API_SPEC.md v1.1).
    """
    svc = PipelineService(db)
    pipeline = await svc.create(
        name=body.name,
        config_yaml=body.config_yaml,
        organization_id=organization_id,
        x_trace_id=trace_id,
        chunk_strategy=body.chunk_strategy,
        status=body.status,
    )
    return {"status": "ok", "data": pipeline, "error": None, "request_id": trace_id}


@router.get("")
async def list_pipelines(
    status: str | None = Query(default=None),
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """List all active pipelines for the authenticated organization."""
    svc = PipelineService(db)
    items = await svc.list_by_org(
        organization_id=organization_id,
        status=status,
        limit=limit,
        offset=offset,
    )
    return {
        "status": "ok",
        "data": {
            "pipelines": items,
            "total": len(items),
            "limit": limit,
            "offset": offset,
        },
        "error": None,
        "request_id": trace_id,
    }


@router.get("/{pipeline_id}")
async def get_pipeline(
    pipeline_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """Fetch a single pipeline by ID, scoped to the caller's organization.

    Response is wrapped as {pipeline, latest_run, version_count} per
    API_SPEC.md v1.1 — not the flat pipeline dict.
    """
    svc = PipelineService(db)
    try:
        pipeline = await svc.get_by_id(
            pipeline_id=pipeline_id,
            organization_id=organization_id,
        )
    except PipelineNotFoundError as exc:
        return {
            "status": "error",
            "data": None,
            "error": {"code": "PIPELINE_NOT_FOUND", "message": str(exc)},
            "request_id": trace_id,
        }

    eval_repo = EvaluationRepository(db)
    runs = await eval_repo.list_by_pipeline(
        pipeline_id=uuid.UUID(pipeline_id),
        organization_id=uuid.UUID(organization_id),
        limit=1,
    )
    latest_run = None
    if runs:
        run = runs[0]
        latest_run = {
            "id": str(run.run_id),
            "unified_score": float(run.unified_score) if run.unified_score is not None else None,
            "faithfulness_score": float(run.faithfulness) if run.faithfulness is not None else None,
            "status": run.status,
            "finished_at": run.updated_at.isoformat() if run.status in ("completed", "blocked") else None,
        }

    return {
        "status": "ok",
        "data": {
            "pipeline": pipeline,
            "latest_run": latest_run,
            "version_count": pipeline.get("current_version", 1),
        },
        "error": None,
        "request_id": trace_id,
    }


@router.patch("/{pipeline_id}")
async def finalize_pipeline(
    pipeline_id: str,
    body: PipelineFinalizeRequest,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """Transition a pipeline out of 'draft' -- fired by the Configurator
    wizard's step 6 ("Launch Pipeline"). body.status is schema-restricted
    to the single literal 'pending'; no other transition is exposed here.
    """
    svc = PipelineService(db)
    try:
        pipeline = await svc.finalize_draft(
            pipeline_id=pipeline_id,
            organization_id=organization_id,
            x_trace_id=trace_id,
        )
    except PipelineNotFoundError as exc:
        return {
            "status": "error",
            "data": None,
            "error": {"code": "PIPELINE_NOT_FOUND", "message": str(exc)},
            "request_id": trace_id,
        }
    return {"status": "ok", "data": pipeline, "error": None, "request_id": trace_id}


@router.post("/{pipeline_id}/versions")
async def create_pipeline_version(
    pipeline_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """Increment pipeline version; returns vector_table_name for the new version."""
    svc = PipelineService(db)
    try:
        version_meta = await svc.create_version(
            pipeline_id=pipeline_id,
            organization_id=organization_id,
            config={},
            x_trace_id=trace_id,
        )
    except PipelineNotFoundError as exc:
        return {
            "status": "error",
            "data": None,
            "error": {"code": "PIPELINE_NOT_FOUND", "message": str(exc)},
            "request_id": trace_id,
        }
    return {"status": "ok", "data": version_meta, "error": None, "request_id": trace_id}


@router.delete("/{pipeline_id}", status_code=200)
async def delete_pipeline(
    pipeline_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
    organization_id: str = Depends(get_organization_id),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """Soft-delete a pipeline (sets deleted_at; never hard-deletes)."""
    from app.repositories.pipeline_repository import PipelineRepository

    repo = PipelineRepository(db)
    try:
        await repo.soft_delete(
            pipeline_id=uuid.UUID(pipeline_id),
            organization_id=uuid.UUID(organization_id),
        )
        await db.commit()
    except ValueError as exc:
        return {
            "status": "error",
            "data": None,
            "error": {"code": "PIPELINE_NOT_FOUND", "message": str(exc)},
            "request_id": trace_id,
        }
    return {
        "status": "ok",
        "data": {"pipeline_id": pipeline_id, "deleted": True},
        "error": None,
        "request_id": trace_id,
    }
