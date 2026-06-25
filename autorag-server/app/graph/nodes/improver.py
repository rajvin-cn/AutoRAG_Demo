"""Agent 8 — Improver node: generate better hyperparameter variants.

Task E-2: Kaushlendra Kumar Gupta (Team 3, Lead: Vansh)
Task E-3: MLflow experiment logging wired in here.
Spec: .claude/specs/agents/08-improver.md
"""

from __future__ import annotations

import logging
import time
import uuid
from datetime import UTC, datetime
from typing import Any

import mlflow

from app.core.state import GraphState
from app.services.cost_guardrail import CostBudgetType, CostGuardrail
from app.services.token_guardrail import TokenBudgetType, TokenGuardrail

_cost_guardrail = CostGuardrail()
_token_guardrail = TokenGuardrail()

logger = logging.getLogger(__name__)

# Baseline config used when state carries no existing variant_config
_DEFAULT_CONFIG: dict[str, Any] = {
    "chunk_strategy": "semantic",
    "chunk_size": 512,
    "child_chunk_size": 128,
    "overlap": 64,
    "k_value": 10,
    "rerank_top_k": 5,
    "embedding_model": "gemini-embedding-2",
    "prompt_template_version": "v1",
}

# Per-failure-type config deltas — generates exactly 3 variants each.
# Numeric values are ADDED to the base; strings REPLACE the base value.
_VARIANT_PLAYBOOK: dict[str, list[dict[str, Any]]] = {
    "F-01": [
        {"k_value": 5, "chunk_size": -50},
        {"chunk_strategy": "hierarchical", "chunk_size": -100},
        {"k_value": 10, "overlap": 32},
    ],
    "F-02": [
        {"k_value": -3, "rerank_top_k": 2},
        {"k_value": -5, "chunk_size": -100},
        {"k_value": -2, "rerank_top_k": 3, "chunk_size": -50},
    ],
    "F-03": [
        {"prompt_template_version": "v2", "chunk_size": -50},
        {"chunk_size": -100, "overlap": 16},
        {"prompt_template_version": "v2", "chunk_size": -150, "overlap": 16},
    ],
    "F-04": [
        {"chunk_size": 200, "overlap": 50},
        {"k_value": 3, "chunk_size": 100},
        {"chunk_size": 300, "overlap": 100, "k_value": 2},
    ],
    "F-05": [
        {"rerank_top_k": -2, "k_value": -3},
        {"k_value": -5},
        {"rerank_top_k": -3, "k_value": -2},
    ],
}

# Deterministic score-delta estimates per failure type (one per variant).
_SCORE_DELTA_ESTIMATES: dict[str, list[float]] = {
    "F-01": [0.06, 0.08, 0.05],
    "F-02": [0.07, 0.05, 0.09],
    "F-03": [0.10, 0.06, 0.12],
    "F-04": [0.07, 0.05, 0.09],
    "F-05": [0.08, 0.06, 0.07],
}


def _apply_delta(base: dict[str, Any], delta: dict[str, Any]) -> dict[str, Any]:
    """Return a new config with delta applied. Numerics are summed (min 1); strings replace."""
    result = dict(base)
    for key, val in delta.items():
        if (
            isinstance(val, (int, float))
            and key in result
            and isinstance(result[key], (int, float))
        ):
            result[key] = max(1, result[key] + val)
        else:
            result[key] = val
    return result


def _log_to_mlflow(
    variant_id: str,
    config: dict[str, Any],
    unified_score: float,
    score_delta: float,
    failure_type: str,
    pipeline_id: str,
    x_trace_id: str,
) -> str:
    """Log one variant run to MLflow. Returns mlflow run_id or '' on failure."""
    params = {
        "chunk_strategy": str(config.get("chunk_strategy", "semantic")),
        "chunk_size": config.get("chunk_size", 512),
        "child_chunk_size": config.get("child_chunk_size", 128),
        "overlap": config.get("overlap", 64),
        "k_value": config.get("k_value", 10),
        "rerank_top_k": config.get("rerank_top_k", 5),
        "embedding_model": str(config.get("embedding_model", "gemini-embedding-2")),
        "prompt_template_version": str(config.get("prompt_template_version", "v1")),
    }
    metrics = {"unified_score": unified_score, "score_delta": score_delta}
    tags = {
        "variant_id": variant_id,
        "pipeline_id": pipeline_id,
        "failure_type": failure_type,
        "x_trace_id": x_trace_id,
    }

    for attempt in range(2):
        try:
            mlflow.set_experiment(f"autorag-pipeline-{pipeline_id}")
            suffix = "" if attempt == 0 else "-retry"
            with mlflow.start_run(run_name=f"variant-{variant_id[:8]}{suffix}") as run:
                mlflow.log_params(params)
                mlflow.log_metrics(metrics)
                mlflow.set_tags(tags)
                return run.info.run_id
        except Exception as exc:  # noqa: BLE001
            logger.warning(
                "mlflow_log_attempt_failed",
                extra={
                    "attempt": attempt + 1,
                    "variant_id": variant_id,
                    "error": str(exc),
                    "x_trace_id": x_trace_id,
                },
            )

    logger.error(
        "mlflow_log_failed_all_attempts",
        extra={"variant_id": variant_id, "x_trace_id": x_trace_id},
    )
    return ""


async def improver_node(state: GraphState) -> GraphState:
    """Generate pipeline hyperparameter variants and persist the best to state."""
    start_ms = int(time.monotonic() * 1000)

    x_trace_id: str = state.get("x_trace_id", "")
    pipeline_id: str = state.get("pipeline_id", "")
    failure_type: str = state.get("failure_type", "F-01")
    current_score: float = state.get("unified_score", 0.0)

    base_config: dict[str, Any] = dict(state.get("variant_config") or _DEFAULT_CONFIG)

    # ── E-17: TokenGuardrail — check before expanding chunk_size / context ───
    proposed_prompt_tokens: int = base_config.get("chunk_size", 512) * base_config.get("k_value", 10)
    token_check = _token_guardrail.check(
        requested_tokens=proposed_prompt_tokens,
        budget_type=TokenBudgetType.PROMPT,
        x_trace_id=x_trace_id,
    )
    if not token_check.allowed:
        logger.warning(
            "improver_token_budget_exceeded",
            extra={"reason": token_check.reason, "x_trace_id": x_trace_id},
        )
        base_config["chunk_size"] = min(base_config.get("chunk_size", 512), 256)

    # ── E-16: CostGuardrail — check before generating variants ───────────────
    estimated_build_cost: float = 0.003 * 3  # conservative heuristic
    cost_check = _cost_guardrail.check(
        estimated_cost_usd=estimated_build_cost,
        budget_type=CostBudgetType.PIPELINE_BUILD,
        x_trace_id=x_trace_id,
    )
    if not cost_check.allowed:
        logger.error(
            "improver_cost_budget_exceeded",
            extra={"reason": cost_check.reason, "x_trace_id": x_trace_id},
        )
        execution_trace = list(state.get("execution_trace") or [])
        execution_trace.append({
            "node": "improver",
            "timestamp": datetime.now(UTC).isoformat(),
            "x_trace_id": x_trace_id,
            "graph_state_version": state.get("graph_state_version", "v1.0"),
            "latency_ms": int(time.monotonic() * 1000) - start_ms,
            "status": "blocked_cost_limit",
            "retry_count": 0,
            "cost_usd": 0.0,
            "provider": "none",
            "prompt_tokens": 0,
            "completion_tokens": 0,
        })
        return {
            **state,
            "guardrail_blocked": True,
            "guardrail_block_reason": "policy_violation",
            "execution_trace": execution_trace,
        }

    playbook = _VARIANT_PLAYBOOK.get(failure_type, _VARIANT_PLAYBOOK["F-01"])
    score_deltas = _SCORE_DELTA_ESTIMATES.get(failure_type, _SCORE_DELTA_ESTIMATES["F-01"])

    variants: list[dict[str, Any]] = []
    for i, delta in enumerate(playbook):
        variant_id = str(uuid.uuid4())
        config = _apply_delta(base_config, delta)
        score_delta = score_deltas[i]
        estimated_score = min(1.0, current_score + score_delta)

        mlflow_run_id = _log_to_mlflow(
            variant_id=variant_id,
            config=config,
            unified_score=estimated_score,
            score_delta=score_delta,
            failure_type=failure_type,
            pipeline_id=pipeline_id,
            x_trace_id=x_trace_id,
        )

        variants.append(
            {
                "variant_id": variant_id,
                "config": config,
                "unified_score": estimated_score,
                "score_delta": score_delta,
                "mlflow_run_id": mlflow_run_id,
            }
        )

        logger.info(
            "improver_variant_scored",
            extra={
                "variant_id": variant_id,
                "unified_score": estimated_score,
                "score_delta": score_delta,
                "x_trace_id": x_trace_id,
            },
        )

    best = max(variants, key=lambda item: item["unified_score"])
    latency_ms = int(time.monotonic() * 1000) - start_ms

    logger.info(
        "improver_complete",
        extra={
            "variants_generated": len(variants),
            "best_variant_id": best["variant_id"],
            "best_unified_score": best["unified_score"],
            "failure_type": failure_type,
            "x_trace_id": x_trace_id,
        },
    )

    execution_trace = list(state.get("execution_trace") or [])
    execution_trace.append(
        {
            "node": "improver",
            "timestamp": datetime.now(UTC).isoformat(),
            "x_trace_id": x_trace_id,
            "graph_state_version": state.get("graph_state_version", "v1.0"),
            "latency_ms": latency_ms,
            "status": "success",
            "retry_count": 0,
            "cost_usd": 0.0,
            "provider": "none",
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "variant_id": best["variant_id"],
            "mlflow_run_id": best["mlflow_run_id"],
        }
    )

    return {
        **state,
        "variant_config": best["config"],
        "variant_id": best["variant_id"],
        "execution_trace": execution_trace,
    }
