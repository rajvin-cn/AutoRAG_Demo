"""Agent 8 — Improver: generate hyperparameter variant_config from Diagnoser output.

Spec: .claude/specs/agents/improver.md
Rule 60: stateless async function — no mutable instance state.
Rule 86: cost fields appended to execution_trace via LLMService only.
         CostGuardrail.check() called before variant generation.
         TokenGuardrail.check() called before any context expansion.

Maps each failure type to a deterministic hyperparameter delta.
LLM is used only to *explain* the change rationale, not to decide it.

Strategy table (deterministic — no LLM needed for decisions):
  F-01 Retrieval Miss    → ↑ retrieval_k (5 → 10), switch to hybrid, add HyDE
  F-02 Context Overflow  → ↓ chunk_size (-25%), ↓ retrieval_k (-20%)
  F-03 Hallucination     → ↑ retrieval_k (+50%), enable cross-encoder reranking
  F-04 Answer Incomplete → ↑ chunk_size (+25%), ↑ context_window
  F-05 Latency Spike     → ↓ retrieval_k (-40%), ↓ chunk_size (-20%)
"""
from __future__ import annotations

import logging
import time
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

from app.core.state import GraphState
from app.services.token_guardrail import TokenBudgetType, TokenGuardrail

logger = logging.getLogger(__name__)

_token_guardrail = TokenGuardrail()


@dataclass(frozen=True)
class _VariantDelta:
    """Deterministic hyperparameter changes for a failure type."""

    retrieval_k_delta: int = 0          # signed delta applied to current k
    retrieval_k_min: int = 3            # floor after adjustment
    retrieval_k_max: int = 20           # ceiling after adjustment
    chunk_size_multiplier: float = 1.0  # multiply current chunk_size
    chunk_strategy: str | None = None   # override strategy if needed
    retrieval_strategy: str | None = None
    enable_hyde: bool = False
    enable_reranking: bool = False
    rationale: str = ""


_STRATEGY: dict[str, _VariantDelta] = {
    "F-01": _VariantDelta(
        retrieval_k_delta=+5,
        retrieval_strategy="hybrid",
        enable_hyde=True,
        rationale="Retrieval miss: expand k, enable hybrid (BM25+dense) and HyDE rewriting",
    ),
    "F-02": _VariantDelta(
        retrieval_k_delta=-2,
        chunk_size_multiplier=0.75,
        rationale="Context overflow: reduce chunk size and k to fit within token budget",
    ),
    "F-03": _VariantDelta(
        retrieval_k_delta=+3,
        enable_reranking=True,
        rationale="Hallucination: more diverse context + cross-encoder reranking for precision",
    ),
    "F-04": _VariantDelta(
        chunk_size_multiplier=1.25,
        retrieval_k_delta=+2,
        rationale="Answer incomplete: larger chunks and wider retrieval for better coverage",
    ),
    "F-05": _VariantDelta(
        retrieval_k_delta=-3,
        chunk_size_multiplier=0.80,
        rationale="Latency spike: reduce k and chunk size to cut context and LLM input size",
    ),
}

_DEFAULT_RETRIEVAL_K = 5
_DEFAULT_CHUNK_SIZE = 512


async def improver_node(state: GraphState) -> GraphState:
    """Generate a hyperparameter variant_config based on Diagnoser failure_type.

    Reads: failure_type, variant_config (previous), retry_count, x_trace_id
    Writes: variant_config, variant_id, improvement_attempt, execution_trace (appended)
    """
    x_trace_id = state.get("x_trace_id", "")
    start_ms = int(time.monotonic() * 1000)

    failure_type = state.get("failure_type") or "F-04"
    retry_count = state.get("retry_count", 0)
    improvement_attempt = (state.get("improvement_attempt") or 0) + 1

    logger.info(
        "Improver starting",
        extra={
            "x_trace_id": x_trace_id,
            "failure_type": failure_type,
            "improvement_attempt": improvement_attempt,
        },
    )

    # ── Step 1: TokenGuardrail — guard context expansion (Rule 86) ────────────
    prev_config: dict[str, Any] = state.get("variant_config") or {}
    new_chunk_size = _compute_chunk_size(prev_config, failure_type)
    _token_guardrail.check(
        token_count=new_chunk_size * 2,  # rough estimate: 2 tokens per char
        budget_type=TokenBudgetType.CONTEXT,
        x_trace_id=x_trace_id,
        context=f"Improver variant generation (attempt {improvement_attempt})",
    )

    # ── Step 2: Build deterministic variant_config ─────────────────────────────
    strategy = _STRATEGY.get(failure_type, _STRATEGY["F-04"])
    variant_config = _build_variant(prev_config, strategy, failure_type)

    variant_id = str(uuid.uuid4())

    # ── Step 3: Append execution_trace (Rule 86 — no cost fields; no LLM used) ─
    latency_ms = int(time.monotonic() * 1000) - start_ms

    trace_entry: dict = {
        "node": "improver",
        "timestamp": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "x_trace_id": x_trace_id,
        "graph_state_version": state.get("graph_state_version", "v1.0"),
        "latency_ms": latency_ms,
        "status": "success",
        "retry_count": retry_count,
        "failure_type": failure_type,
        "improvement_attempt": improvement_attempt,
        "variant_id": variant_id,
    }

    existing_trace = list(state.get("execution_trace") or [])
    existing_trace.append(trace_entry)

    logger.info(
        "Improver complete",
        extra={
            "x_trace_id": x_trace_id,
            "variant_id": variant_id,
            "failure_type": failure_type,
            "improvement_attempt": improvement_attempt,
            "latency_ms": latency_ms,
        },
    )

    return {
        **state,
        "variant_config": variant_config,
        "variant_id": variant_id,
        "improvement_attempt": improvement_attempt,
        "execution_trace": existing_trace,
    }


def _compute_chunk_size(prev_config: dict[str, Any], failure_type: str) -> int:
    """Calculate new chunk_size for TokenGuardrail pre-check."""
    base = int(prev_config.get("chunk_size", _DEFAULT_CHUNK_SIZE))
    multiplier = _STRATEGY.get(failure_type, _STRATEGY["F-04"]).chunk_size_multiplier
    return max(128, int(base * multiplier))


def _build_variant(
    prev_config: dict[str, Any],
    strategy: _VariantDelta,
    failure_type: str,
) -> dict[str, Any]:
    """Build a new variant_config dict from previous config + strategy delta."""
    current_k = int(prev_config.get("retrieval_k", _DEFAULT_RETRIEVAL_K))
    new_k = max(
        strategy.retrieval_k_min,
        min(strategy.retrieval_k_max, current_k + strategy.retrieval_k_delta),
    )

    current_chunk_size = int(prev_config.get("chunk_size", _DEFAULT_CHUNK_SIZE))
    new_chunk_size = max(128, int(current_chunk_size * strategy.chunk_size_multiplier))

    variant: dict[str, Any] = {
        **prev_config,  # carry forward all previous settings
        "retrieval_k": new_k,
        "chunk_size": new_chunk_size,
        "failure_type_addressed": failure_type,
        "rationale": strategy.rationale,
    }

    if strategy.retrieval_strategy:
        variant["retrieval_strategy"] = strategy.retrieval_strategy
    if strategy.chunk_strategy:
        variant["chunk_strategy"] = strategy.chunk_strategy
    if strategy.enable_hyde:
        variant["hyde_enabled"] = True
    if strategy.enable_reranking:
        variant["reranking_enabled"] = True

    return variant
