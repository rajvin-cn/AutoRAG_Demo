"""POST /api/v1/rollback -- Revert to prior ECS task ARN."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_organization_id, get_trace_id
from app.core.exceptions import PipelineNotFoundError
from app.db.session import get_db
from app.services.deployment_service import DeploymentService

router = APIRouter(prefix="/api/v1/rollback", tags=["Deployment"])


class RollbackRequest(BaseModel):
    """POST /api/v1/rollback -- request body."""

    pipeline_id: str
    reason: str = "Manual emergency rollback"


class RollbackResponse(BaseModel):
    """Rollback initiation response."""

    status: str
    data: dict
    request_id: str


@router.post("", response_model=RollbackResponse)
async def rollback_deployment(
    body: RollbackRequest,
    x_trace_id: str = Depends(get_trace_id),
    organization_id: str = Depends(get_organization_id),
    db: AsyncSession = Depends(get_db),
) -> RollbackResponse:
    """Manually trigger ALB weight swap back to the Blue (previous) task ARN.

    Auto-rollback (error_rate > 1%, p95 > 3s, score drop > 0.10) is handled
    by the Observer Agent canary monitor within the 10-minute canary window.
    This endpoint is for manual emergency rollback by Lead DevOps.

    Owner: Team 1 (DevOps) / Team 2 (Deployer Agent)
    Spec: .claude/specs/agents/09-deployer.md section Rollback
    """
    svc = DeploymentService(db)

    try:
        result = await svc.rollback(
            pipeline_id=body.pipeline_id,
            organization_id=organization_id,
            rollback_reason=body.reason,
            x_trace_id=x_trace_id,
        )
    except PipelineNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "pipeline_not_found", "message": str(exc), "request_id": x_trace_id},
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": "invalid_request", "message": str(exc), "request_id": x_trace_id},
        ) from exc

    return RollbackResponse(status="ok", data=result, request_id=x_trace_id)
