"""Business logic for evaluation runs — Unified Score, RAGAS, Adversarial gate."""

from __future__ import annotations


class EvaluationService:
    """Orchestrates the 3-layer evaluation stack. Called by routes/evaluate.py."""

    async def start_evaluation(self, pipeline_id: str, trace_id: str) -> str:
        # TODO: enqueue LangGraph eval job via Redis, return job_id
        raise NotImplementedError

    async def get_results(self, run_id: str, organization_id: str) -> dict:
        # TODO: fetch from EvaluationRepository, compute score breakdown
        raise NotImplementedError

    def compute_unified_score(
        self,
        recall: float,
        quality: float,
        faithfulness: float,
        latency: float,
        cost: float,
    ) -> float:
        """Score = (0.25×Recall) + (0.35×Quality) + (0.25×Faithfulness) - (0.10×Latency) - (0.05×Cost)"""
        # TODO: implement formula, enforce faithfulness hard block (< 0.5 → block)
        raise NotImplementedError

    async def run_adversarial_gate(self, pipeline_id: str, trace_id: str) -> float:
        # TODO: run 10-question benchmark from security/guardrails/test-datasets/adversarial-qa.json
        # return pass_rate — must be 1.0 to proceed
        raise NotImplementedError
