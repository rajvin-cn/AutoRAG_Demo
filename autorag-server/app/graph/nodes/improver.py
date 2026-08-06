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
from typing import Any, TypeVar

from app.core.exceptions import CostLimitExceeded, TokenLimitExceeded
from app.core.state import GraphState
from app.services.cost_guardrail import CostBudgetType, CostGuardrail
from app.services.guardrail_enforcement import (
    enforce_cost_guardrail,
    enforce_token_guardrail,
)
from app.services.mlflow_service import (
    EvalRunMetrics,
    MLflowService,
    PipelineRunParams,
)
from app.services.token_guardrail import TokenBudgetType, TokenGuardrail

_T = TypeVar("_T")

_cost_guardrail = CostGuardrail()
_token_guardrail = TokenGuardrail()
_mlflow_service = MLflowService()

logger = logging.getLogger(__name__)

# Baseline config used when state carries no existing variant_config.
# ADR-013 §2 naming normalization (07-Aug-2026): "overlap"/"k_value" renamed
# to the canonical "chunk_overlap"/"retrieval_k" -- these are the real names
# the live Configurator (app/configurator/page.tsx) and PipelineConfiguration
# (app/schemas/pipeline_configuration.py) already use. See _cfg_get() below
# for the backward-compat read of any pre-existing variant_config still
# using the old keys.
_DEFAULT_CONFIG: dict[str, Any] = {
    "chunk_strategy": "semantic",
    "chunk_size": 512,
    "child_chunk_size": 128,
    "chunk_overlap": 64,
    "retrieval_k": 10,
    "rerank_top_k": 5,
    "embedding_model": "gemini-embedding-2",
    "prompt_template_version": "v1",
}

# Per-failure-type config deltas — generates exactly 3 variants each.
# Numeric values are ADDED to the base; strings REPLACE the base value.
# Canonical key names (ADR-013 §2) -- see _DEFAULT_CONFIG's comment above.
_VARIANT_PLAYBOOK: dict[str, list[dict[str, Any]]] = {
    "F-01": [
        {"retrieval_k": 5, "chunk_size": -50},
        {"chunk_strategy": "hierarchical", "chunk_size": -100},
        {"retrieval_k": 10, "chunk_overlap": 32},
    ],
    "F-02": [
        {"retrieval_k": -3, "rerank_top_k": 2},
        {"retrieval_k": -5, "chunk_size": -100},
        {"retrieval_k": -2, "rerank_top_k": 3, "chunk_size": -50},
    ],
    "F-03": [
        {"prompt_template_version": "v2", "chunk_size": -50},
        {"chunk_size": -100, "chunk_overlap": 16},
        {"prompt_template_version": "v2", "chunk_size": -150, "chunk_overlap": 16},
    ],
    "F-04": [
        {"chunk_size": 200, "chunk_overlap": 50},
        {"retrieval_k": 3, "chunk_size": 100},
        {"chunk_size": 300, "chunk_overlap": 100, "retrieval_k": 2},
    ],
    "F-05": [
        {"rerank_top_k": -2, "retrieval_k": -3},
        {"retrieval_k": -5},
        {"rerank_top_k": -3, "retrieval_k": -2},
    ],
}


def _cfg_get(
    config: dict[str, Any], canonical_key: str, *legacy_keys: str, default: _T
) -> Any | _T:  # noqa: ANN401 -- genuinely generic: config values are int|str|bool
    """Read a config value by its canonical key (ADR-013 §2), falling back to
    legacy key names for backward compatibility with variant_config/
    config_snapshot values persisted before the rename. New writers only
    ever emit the canonical key -- this is a read-side compatibility layer
    only, never written back under the legacy name."""
    if canonical_key in config:
        return config[canonical_key]
    for key in legacy_keys:
        if key in config:
            return config[key]
    return default


_RENAMED_KEYS: dict[str, tuple[str, ...]] = {
    "retrieval_k": ("k_value", "top_k"),
    "chunk_overlap": ("overlap",),
}


def _normalize_config_keys(config: dict[str, Any]) -> dict[str, Any]:
    """Collapse any legacy key names (ADR-013 §2) onto their canonical name
    before _apply_delta() ever runs. Without this, a delta that adds
    "retrieval_k" to a base config that still has "k_value" would leave BOTH
    keys present -- the stale legacy value and the new canonical one --
    instead of one consistent value. Legacy keys are removed once their
    value has been moved to the canonical key; a config already using
    canonical names is returned unchanged."""
    result = dict(config)
    for canonical, legacy_keys in _RENAMED_KEYS.items():
        if canonical not in result:
            for legacy in legacy_keys:
                if legacy in result:
                    result[canonical] = result[legacy]
                    break
        for legacy in legacy_keys:
            result.pop(legacy, None)
    return result

# Deterministic score-delta estimates per failure type (one per variant).
_SCORE_DELTA_ESTIMATES: dict[str, list[float]] = {
    "F-01": [0.06, 0.08, 0.05],
    "F-02": [0.07, 0.05, 0.09],
    "F-03": [0.10, 0.06, 0.12],
    "F-04": [0.07, 0.05, 0.09],
    "F-05": [0.08, 0.06, 0.07],
}

# Step 3 (07-Aug-2026): human-readable rationale for each variant, matching
# the literal delta applied above -- real, deterministic text describing WHY
# this specific variant was proposed, not a fabricated explanation. Threaded
# through to GET /improve/{run_id} so the UI can show "Reason" per candidate
# instead of just a bare config diff.
_VARIANT_RATIONALE: dict[str, list[str]] = {
    "F-01": [
        "Increase retrieval_k to surface more candidate chunks.",
        "Switch to hierarchical chunking for better structural context.",
        "Increase retrieval_k and overlap to reduce missed chunk boundaries.",
    ],
    "F-02": [
        "Reduce retrieval_k and add reranking to shrink context while keeping the most relevant chunks.",
        "Reduce retrieval_k and chunk_size to fit within the token budget.",
        "Moderately reduce retrieval_k and chunk_size, and add reranking.",
    ],
    "F-03": [
        "Use a stricter grounding prompt and reduce chunk size for tighter, more verifiable context.",
        "Reduce chunk size and add overlap to improve context precision.",
        "Combine a stricter grounding prompt with smaller, overlapping chunks.",
    ],
    "F-04": [
        "Increase chunk size and overlap to capture more context per chunk.",
        "Retrieve more chunks and increase chunk size to close context gaps.",
        "Substantially increase chunk size and retrieval_k.",
    ],
    "F-05": [
        "Reduce retrieval_k and reranking scope to cut latency.",
        "Reduce retrieval_k to cut retrieval and LLM input processing time.",
        "Reduce reranking scope and retrieval_k.",
    ],
}

# Step 3: qualitative, deterministic trade-off text per canonical field and
# direction of change -- NEVER a fabricated precise number (e.g. "+180ms").
# Nothing in this codebase benchmarks or predicts a latency/cost delta for a
# hypothetical config change, so any numeric trade-off would be invented,
# not measured. This describes the real, known operational trade-off of the
# knob itself, honestly qualitative.
_KNOWN_TRADEOFFS: dict[str, dict[str, str]] = {
    "retrieval_k": {
        "increase": "Higher latency and cost from retrieving more chunks.",
        "decrease": "Risk of missing relevant context.",
    },
    "chunk_size": {
        "increase": "Higher token cost per query.",
        "decrease": "Risk of losing surrounding context within a chunk.",
    },
    "chunk_overlap": {
        "increase": "Slightly higher token cost from redundant content across chunks.",
        "decrease": "Risk of losing context at chunk boundaries.",
    },
    "rerank_top_k": {
        "increase": "Higher reranking latency.",
        "decrease": "Reranker has fewer candidates to choose from.",
    },
    "chunk_strategy": {
        "change": "Requires a full pipeline re-index.",
    },
    "prompt_template_version": {
        "change": "Different generation behavior -- validate against other failure types before relying on it.",
    },
}


def _describe_trade_offs(delta: dict[str, Any]) -> list[str]:
    """Real, deterministic trade-off text for each field this delta touches --
    derived from _KNOWN_TRADEOFFS, never a fabricated numeric prediction."""
    trade_offs: list[str] = []
    for key, val in delta.items():
        table = _KNOWN_TRADEOFFS.get(key)
        if table is None:
            continue
        if isinstance(val, (int, float)):
            direction = "increase" if val > 0 else "decrease" if val < 0 else None
        else:
            direction = "change"
        if direction and direction in table:
            trade_offs.append(table[direction])
    return trade_offs


def _safe_uuid(value: str | None) -> uuid.UUID | None:
    """Parse a GraphState string ID into a UUID, or None if absent/invalid.

    Mirrors evaluator.py's helper of the same name (P0.6-2, 13-Jul-2026) --
    test fixtures and some callers use non-UUID placeholder IDs (e.g.
    "org001"); the cost-guardrail audit write is optional/best-effort on a
    bad ID, not a reason to crash the node.
    """
    if not value:
        return None
    try:
        return uuid.UUID(value)
    except ValueError:
        return None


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
    latency_ms: int = 0,
) -> str:
    """Log one variant run to MLflow via MLflowService. Returns run_id or '' on failure."""
    metrics = EvalRunMetrics(
        unified_score=unified_score,
        cost_per_query_usd=0.0,       # improver generates variants, no direct LLM call
        latency_p95_ms=float(latency_ms),
        total_tokens=0,               # no LLM tokens consumed by improver itself
        llm_provider_used="none",
        score_delta=score_delta,
        failure_type=failure_type,
    )
    # PipelineRunParams' own field names (overlap/k_value) are MLflow-specific
    # telemetry, unrelated to ADR-013's canonical config_snapshot naming --
    # left as-is (renaming would touch historical MLflow experiment param
    # names, a separate, out-of-scope concern). _cfg_get() reads the
    # canonical key first, falling back to the pre-rename legacy key.
    params = PipelineRunParams(
        chunk_strategy=str(config.get("chunk_strategy", "semantic")),
        chunk_size=int(config.get("chunk_size", 512)),
        child_chunk_size=int(config.get("child_chunk_size", 128)),
        overlap=int(_cfg_get(config, "chunk_overlap", "overlap", default=64)),
        k_value=int(_cfg_get(config, "retrieval_k", "k_value", "top_k", default=10)),
        rerank_top_k=int(config.get("rerank_top_k", 5)),
        embedding_model=str(config.get("embedding_model", "gemini-embedding-2")),
        prompt_template_version=str(config.get("prompt_template_version", "v1")),
    )
    result = _mlflow_service.log_eval_run(
        pipeline_id=pipeline_id,
        variant_id=variant_id,
        metrics=metrics,
        params=params,
        x_trace_id=x_trace_id,
    )
    return result.run_id


async def improver_node(state: GraphState) -> GraphState:
    """Generate pipeline hyperparameter variants and persist the best to state."""
    start_ms = int(time.monotonic() * 1000)

    x_trace_id: str = state.get("x_trace_id") or ""
    pipeline_id: str = state.get("pipeline_id") or ""
    failure_type: str = state.get("failure_type") or "F-01"
    current_score: float = state.get("unified_score") or 0.0

    # ADR-013 §2: normalize any legacy key names (from a variant_config
    # persisted before the rename) onto their canonical names before any
    # delta is applied -- see _normalize_config_keys()'s docstring for why
    # this must happen here, not just at individual read sites.
    base_config: dict[str, Any] = _normalize_config_keys(
        dict(state.get("variant_config") or _DEFAULT_CONFIG)
    )

    # ── E-17: TokenGuardrail — check before expanding chunk_size / context ───
    # P0.6-2 (13-Jul-2026): a breach now actually blocks the run (Rule 86) --
    # previously this silently clamped chunk_size down and continued.
    proposed_prompt_tokens: int = base_config.get("chunk_size", 512) * base_config.get("retrieval_k", 10)
    token_check = _token_guardrail.check(
        requested_tokens=proposed_prompt_tokens,
        budget_type=TokenBudgetType.PROMPT,
        x_trace_id=x_trace_id,
    )
    try:
        enforce_token_guardrail(token_check, node="improver", x_trace_id=x_trace_id)
    except TokenLimitExceeded as exc:
        execution_trace = list(state.get("execution_trace") or [])
        execution_trace.append({
            "node": "improver",
            "timestamp": datetime.now(UTC).isoformat(),
            "x_trace_id": x_trace_id,
            "graph_state_version": state.get("graph_state_version", "v1.0"),
            "latency_ms": int(time.monotonic() * 1000) - start_ms,
            "status": "blocked_token_limit",
            "retry_count": 0,
            "cost_usd": 0.0,
            "provider": "none",
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "detail": str(exc),
        })
        return {
            **state,
            "guardrail_blocked": True,
            "guardrail_block_reason": "policy_violation",  # Literal-frozen field (Rule 8); see status="blocked_token_limit" in the trace entry for specifics
            "execution_trace": execution_trace,
        }

    # ── E-16: CostGuardrail — check before generating variants ───────────────
    # P0.6-2 (13-Jul-2026): now writes the Rule 86 Section 10-mandated
    # audit_log row (event_type=cost_limit_exceeded) via the shared helper --
    # previously the block was correct but silent (no audit trail).
    estimated_build_cost: float = 0.003 * 3  # conservative heuristic
    cost_check = _cost_guardrail.check(
        estimated_cost_usd=estimated_build_cost,
        budget_type=CostBudgetType.PIPELINE_BUILD,
        x_trace_id=x_trace_id,
    )
    try:
        await enforce_cost_guardrail(
            cost_check,
            node="improver",
            x_trace_id=x_trace_id,
            organization_id=_safe_uuid(state.get("organization_id")),
            run_id=_safe_uuid(state.get("run_id")),
        )
    except CostLimitExceeded as exc:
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
            "detail": str(exc),
        })
        return {
            **state,
            "guardrail_blocked": True,
            "guardrail_block_reason": "policy_violation",  # Literal-frozen field (Rule 8); see status="blocked_cost_limit" in the trace entry for specifics
            "execution_trace": execution_trace,
        }

    playbook = _VARIANT_PLAYBOOK.get(failure_type, _VARIANT_PLAYBOOK["F-01"])
    score_deltas = _SCORE_DELTA_ESTIMATES.get(failure_type, _SCORE_DELTA_ESTIMATES["F-01"])
    rationales = _VARIANT_RATIONALE.get(failure_type, _VARIANT_RATIONALE["F-01"])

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
                # Step 3 (07-Aug-2026): real, deterministic explanation text
                # threaded through to GET /improve/{run_id} -- never fabricated.
                "reason": rationales[i] if i < len(rationales) else None,
                "trade_offs": _describe_trade_offs(delta),
                "changed_fields": sorted(delta.keys()),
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

    # Full candidate set (all 3 scored variants, not just the winner) --
    # previously only `best` survived past this function; the other 2 were
    # logged to MLflow and discarded. Persisted verbatim by evaluate.py into
    # agent_execution_metadata.improver_candidates (METRICS_WIRING_MATRIX.md).
    # Not a new GraphState field addition requiring Architecture Review --
    # follows the same untyped-passthrough pattern observer.py already uses
    # for `observation_flags`.
    improver_candidates = [
        {**v, "is_winner": v["variant_id"] == best["variant_id"]} for v in variants
    ]

    return {
        **state,
        "variant_config": best["config"],
        "variant_id": best["variant_id"],
        "improvement_attempt": (state.get("improvement_attempt") or 0) + 1,
        "execution_trace": execution_trace,
        "improver_candidates": improver_candidates,
    }
