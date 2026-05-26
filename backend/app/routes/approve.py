"""POST /api/v1/approve — Submit human-in-the-loop approval decision."""
from fastapi import APIRouter, Depends
from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/approve", tags=["HITL"])


@router.post("")
async def submit_approval(
    run_id: str,
    # TODO: payload: ApprovalRequest (decision: "approve" | "reject", reviewer: str)
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Records human approval or rejection for a pipeline in the 0.70–0.84 score range.
    Approval token is signed and stored; Deployer Agent validates it before deploy.
    Owner: Team 1 (HITL Gate)
    Spec: .claude/specs/api-design.md § POST /api/v1/approve
    """
    # TODO: validate reviewer identity, sign approval token, update evaluation_run
    raise NotImplementedError
