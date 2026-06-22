"""POST /api/v1/rollback — Revert to prior ECS task ARN."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/rollback", tags=["Deployment"])


@router.post("")
async def rollback_deployment(
    pipeline_id: str,
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Manually triggers ALB weight swap back to the Blue (previous) task ARN.
    Auto-rollback is handled by the Deployer Agent canary monitor.
    This endpoint is for manual emergency rollback by Lead DevOps.
    Owner: Team 9 (Deployer Agent)
    Spec: .claude/specs/agents/09-deployer.md § Rollback
    """
    # TODO: fetch blue_task_arn, swap ALB weights 100/0, log to audit_log
    raise NotImplementedError
