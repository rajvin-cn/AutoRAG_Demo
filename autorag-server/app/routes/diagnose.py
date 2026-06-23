"""POST /api/v1/diagnose — Classify failure root cause into 5 failure types."""

from fastapi import APIRouter, Depends

from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/diagnose", tags=["Diagnosis"])


@router.post("")
async def diagnose_failure(
    run_id: str,
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Triggers the Diagnoser Agent for a failed evaluation run.
    Returns failure_type (F-01..F-05), confidence, and remediation_hint.
    Owner: Team 7 (Diagnoser Agent)
    Spec: .claude/specs/agents/07-diagnoser.md
    """
    # TODO: dispatch diagnoser_node via LangGraph, return classification result
    raise NotImplementedError
