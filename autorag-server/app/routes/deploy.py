"""POST /api/v1/deploy/{run_id} -- Blue/Green ECS Fargate deployment."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_organization_id, get_trace_id
from app.core.exceptions import DeploymentBlockedError, PipelineNotFoundError
from app.db.session import get_db
from app.services.deployment_service import DeploymentService

router = APIRouter(prefix="/api/v1/deploy", tags=["Deployment"])


class DeployRequest(BaseModel):
    """POST /api/v1/deploy/{run_id} -- request body."""

    task_arn: str
    approval_token: str | None = None


class DeployResponse(BaseModel):
    """Deployment initiation response."""

    status: str
    data: dict
    request_id: str


@router.post("/{run_id}", response_model=DeployResponse)
async def deploy_pipeline(
    run_id: str,
    body: DeployRequest,
    x_trace_id: str = Depends(get_trace_id),
    organization_id: str = Depends(get_organization_id),
    db: AsyncSession = Depends(get_db),
) -> DeployResponse:
    """Trigger a Blue/Green ECS Fargate deployment for a completed evaluation run.

    Gate check order (non-bypassable per CLAUDE.md section 9):
      1. faithfulness >= 0.5  (hard block -- overrides everything including HITL)
      2. adversarial_passed == True  (hard block)
      3. unified_score >= 0.85  (autonomous)  OR  score in [0.70, 0.85) + approval_token  (HITL)
      4. score < 0.70  (hard block -- Improver loop required)

    Returns 200 with deploy_status="blue_green" on success.
    Returns 422 with DeploymentBlockedError details on any gate failure.

    Owner: Team 2 / Team 10
    Spec: .claude/specs/agents/09-deployer.md
    """
    svc = DeploymentService(db)

    try:
        result = await svc.deploy(
            run_id=run_id,
            organization_id=organization_id,
            task_arn=body.task_arn,
            approval_token=body.approval_token,
            x_trace_id=x_trace_id,
        )
    except DeploymentBlockedError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "error": "deployment_blocked",
                "message": exc.reason,
                "unified_score": exc.score,
                "request_id": x_trace_id,
            },
        ) from exc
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

    return DeployResponse(status="ok", data=result, request_id=x_trace_id)
