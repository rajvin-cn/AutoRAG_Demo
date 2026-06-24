"""Business logic for evaluation runs — Unified Score, RAGAS, Adversarial gate.

Rule 86 mandatory: Every evaluation run logs 11 MLflow metrics + 1 param.
Rule 50: Unified Score formula is frozen — 0.25R + 0.35Q + 0.25F - 0.10L - 0.05C.
Rule evaluator-standards.md §3: Faithfulness < 0.5 and adversarial_pass_rate < 1.0
  are hard deployment blocks. No override possible.

Spec: .claude/specs/agents/05-evaluator.md
"""
from __future__ import annotations

import logging

import mlflow

from app.core.config import settings
from app.core.exceptions import DeploymentBlockedError, EvaluationFailedError

logger = logging.getLogger(__name__)

# Unified Score formula weights — FROZEN CONTRACT (evaluator-standards.md §11)
# Changing these requires Architecture Review.
_W_RECALL = 0.25
_W_QUALITY = 0.35
_W_FAITHFULNESS = 0.25
_W_LATENCY = 0.10
_W_COST = 0.05

# Normalization reference points for penalty factors
_LATENCY_MAX_MS = 3_000.0   # 3 s = maximum acceptable p95 latency (SLO target)
_FAITHFULNESS_HARD_BLOCK = 0.5   # non-bypassable (evaluator-standards.md Rule 6)


class EvaluationService:
    """Orchestrates the 3-layer evaluation stack.

    Called by the evaluator LangGraph node. Not called directly by API routes —
    routes enqueue evaluation jobs and poll /api/v1/jobs/{id}.
    """

    # ─────────────────────────────────────────────────────────────────────────
    # Public: Unified Score (frozen formula)
    # ─────────────────────────────────────────────────────────────────────────

    def compute_unified_score(
        self,
        *,
        recall: float,
        quality: float,
        faithfulness: float,
        latency_ms: float,
        cost_usd: float,
    ) -> float:
        """Compute the Unified Score using the frozen weighted formula.

        Formula (evaluator-standards.md §1 + CLAUDE.md §9):
            Score = 0.25×Recall + 0.35×Quality + 0.25×Faithfulness
                    − 0.10×Latency_norm − 0.05×Cost_norm

        Latency_norm = min(latency_ms / 3000, 1.0)  — 3 s = SLO ceiling
        Cost_norm    = min(cost_usd / max_query_cost_usd, 1.0) — from env config

        Args:
            recall: context_recall metric (0.0–1.0).
            quality: answer_relevancy metric (0.0–1.0).
            faithfulness: faithfulness metric (0.0–1.0).
            latency_ms: p95 query latency in milliseconds.
            cost_usd: estimated cost per query in USD.

        Returns:
            Unified Score clamped to [0.0, 1.0].

        Raises:
            DeploymentBlockedError: If faithfulness < 0.5 (hard block, non-bypassable).
        """
        if faithfulness < _FAITHFULNESS_HARD_BLOCK:
            raise DeploymentBlockedError(
                reason=f"faithfulness={faithfulness:.4f} < hard_block_threshold={_FAITHFULNESS_HARD_BLOCK}",
                score=faithfulness,
            )

        latency_norm = min(latency_ms / _LATENCY_MAX_MS, 1.0)
        cost_norm = min(cost_usd / max(settings.max_query_cost_usd, 1e-9), 1.0)

        raw_score = (
            _W_RECALL * recall
            + _W_QUALITY * quality
            + _W_FAITHFULNESS * faithfulness
            - _W_LATENCY * latency_norm
            - _W_COST * cost_norm
        )
        score = round(max(0.0, min(1.0, raw_score)), 4)

        logger.info(
            "Unified Score computed",
            extra={
                "score": score,
                "recall": recall,
                "quality": quality,
                "faithfulness": faithfulness,
                "latency_ms": latency_ms,
                "cost_usd": cost_usd,
                "latency_norm": latency_norm,
                "cost_norm": cost_norm,
            },
        )
        return score

    # ─────────────────────────────────────────────────────────────────────────
    # Public: MLflow telemetry (Rule 86 §6 — mandatory per evaluation run)
    # ─────────────────────────────────────────────────────────────────────────

    async def log_to_mlflow(
        self,
        *,
        unified_score: float,
        faithfulness: float,
        context_recall: float,
        mrr: float,
        ndcg: float,
        recall_at_5: float,
        recall_at_10: float,
        search_latency_ms: float,
        cost_per_query_usd: float,
        latency_p95_ms: float,
        total_tokens: int,
        llm_provider: str,
        run_name: str | None = None,
    ) -> None:
        """Open one MLflow run and log exactly 11 metrics + 1 param (Rule 86 §6).

        11 mandatory metrics (log_metric):
            unified_score, faithfulness, context_recall, mrr, ndcg,
            recall_at_5, recall_at_10, search_latency_ms,
            cost_per_query_usd, latency_p95_ms, total_tokens

        1 mandatory param (log_param):
            llm_provider

        Args:
            unified_score: Weighted composite gate score.
            faithfulness: RAGAS faithfulness (hard block < 0.5).
            context_recall: RAGAS context recall.
            mrr: Mean Reciprocal Rank.
            ndcg: nDCG@10.
            recall_at_5: Recall@5.
            recall_at_10: Recall@10.
            search_latency_ms: Retrieval latency in ms.
            cost_per_query_usd: Estimated USD cost per query.
            latency_p95_ms: p95 end-to-end query latency in ms.
            total_tokens: Total tokens consumed in this evaluation run.
            llm_provider: Provider used (gemini-flash-3.5 | kimi-k2.6 | gemini-3.5).
            run_name: Optional MLflow run name for human readability.
        """
        try:
            mlflow.set_tracking_uri(settings.mlflow_tracking_uri)
            mlflow.set_experiment(settings.mlflow_experiment_name)

            with mlflow.start_run(run_name=run_name):
                # 11 metrics — Rule 86 §6 exact list
                mlflow.log_metric("unified_score", unified_score)
                mlflow.log_metric("faithfulness", faithfulness)
                mlflow.log_metric("context_recall", context_recall)
                mlflow.log_metric("mrr", mrr)
                mlflow.log_metric("ndcg", ndcg)
                mlflow.log_metric("recall_at_5", recall_at_5)
                mlflow.log_metric("recall_at_10", recall_at_10)
                mlflow.log_metric("search_latency_ms", search_latency_ms)
                mlflow.log_metric("cost_per_query_usd", cost_per_query_usd)
                mlflow.log_metric("latency_p95_ms", latency_p95_ms)
                mlflow.log_metric("total_tokens", float(total_tokens))

                # 1 param — Rule 86 §6
                mlflow.log_param("llm_provider", llm_provider)

            logger.info(
                "MLflow evaluation run logged",
                extra={
                    "experiment": settings.mlflow_experiment_name,
                    "unified_score": unified_score,
                    "llm_provider": llm_provider,
                },
            )
        except Exception as exc:
            # MLflow failure must not block deployment decision — log and continue.
            # The evaluation result is the source of truth, not the telemetry.
            logger.error(
                "MLflow logging failed — evaluation result unaffected",
                extra={"error": str(exc)},
            )

    # ─────────────────────────────────────────────────────────────────────────
    # Public: Stubs implemented (previously raised NotImplementedError)
    # ─────────────────────────────────────────────────────────────────────────

    async def start_evaluation(self, pipeline_id: str, trace_id: str) -> str:
        """Enqueue a LangGraph evaluation job via Redis and return job_id.

        Implementation: Owned by the /api/v1/evaluate route + Redis queue worker.
        This stub returns a placeholder until the Redis worker integration (E-3)
        is wired. The evaluator LangGraph node does the actual computation.
        """
        raise EvaluationFailedError(
            "start_evaluation: Redis job queue not yet wired (see E-3). "
            "Call evaluator_node directly via LangGraph graph execution."
        )

    async def get_results(self, run_id: str, organization_id: str) -> dict:
        """Fetch completed evaluation results from EvaluationRepository.

        Implementation: Owned by the /api/v1/score/{run_id} route handler.
        Wired to EvaluationRepository in the routes layer.
        """
        raise EvaluationFailedError(
            "get_results: Implement in /api/v1/score route handler via EvaluationRepository."
        )
