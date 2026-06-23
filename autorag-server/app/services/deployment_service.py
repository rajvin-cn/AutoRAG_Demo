"""Business logic for Blue/Green ECS Fargate deployment and rollback."""

from __future__ import annotations


class DeploymentService:
    """Orchestrates deployments via Deployer Agent. Called by routes/deploy.py."""

    async def deploy(self, run_id: str, approval_token: str, trace_id: str) -> dict:
        # TODO: verify gates, call DeployerAgent via LangGraph, monitor canary
        raise NotImplementedError

    async def rollback(self, pipeline_id: str, trace_id: str) -> dict:
        # TODO: fetch blue_task_arn from last deployment, call ALBService.swap_weights(100, 0)
        raise NotImplementedError

    def verify_deployment_gates(
        self, unified_score: float, faithfulness: float, pass_rate: float
    ) -> None:
        # TODO: raise DeploymentBlockedError if any gate fails (non-bypassable)
        raise NotImplementedError
