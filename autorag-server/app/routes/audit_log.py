"""GET /api/v1/audit-log — Fetch immutable audit events."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_organization_id, get_trace_id

router = APIRouter(prefix="/api/v1/audit-log", tags=["Audit"])


@router.get("")
async def get_audit_log(
    pipeline_id: str | None = None,
    event_type: str | None = None,
    limit: int = 50,
    offset: int = 0,
    trace_id: str = Depends(get_trace_id),
    organization_id: str = Depends(get_organization_id),
) -> dict:
    """
    Returns paginated audit log entries. INSERT-ONLY table — no mutations ever.
    Approved event_types: pipeline.created, pipeline.ingested, pipeline.evaluated,
    pipeline.diagnosed, pipeline.improved, pipeline.approved, pipeline.deployed,
    pipeline.rolled_back, query.executed, pii.masked, guardrail.blocked.
    Owner: Team 1 (Audit)
    Spec: .claude/specs/database.md § audit_log
    """
    # TODO: query audit_log with organization_id scope, return paginated events
    raise NotImplementedError
