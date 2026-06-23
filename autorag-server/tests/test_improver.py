"""E-2 unit + integration tests — Improver agent variant generation.

Tests the deterministic strategy table without any LLM call.
Each failure type maps to predictable hyperparameter adjustments.

E-2 AC:
  - F-01 → ↑ retrieval_k, hybrid strategy, hyde_enabled
  - F-02 → ↓ retrieval_k, ↓ chunk_size
  - F-03 → ↑ retrieval_k, reranking_enabled
  - F-04 → ↑ chunk_size, ↑ retrieval_k
  - F-05 → ↓ retrieval_k, ↓ chunk_size
  - variant_id is a UUID string
  - improvement_attempt increments on each call
  - execution_trace is appended with node=improver
"""
from __future__ import annotations

import pytest

from app.core.state import initial_state
from app.graph.nodes.improver import _STRATEGY, _build_variant

SAMPLE_IDS = {
    "run_id": "01900000-0000-7000-8000-000000000001",
    "pipeline_id": "01900000-0000-7000-8000-000000000002",
    "organization_id": "01900000-0000-7000-8000-000000000003",
    "x_trace_id": "01900000-0000-7000-8000-000000000004",
    "user_id": "01900000-0000-7000-8000-000000000005",
    "session_id": "01900000-0000-7000-8000-000000000006",
}

_BASE_CONFIG = {"retrieval_k": 5, "chunk_size": 512}


# ─── Strategy table tests (deterministic, no async) ───────────────────────────

def test_f01_increases_k_and_enables_hybrid_hyde() -> None:
    variant = _build_variant(_BASE_CONFIG, _STRATEGY["F-01"], "F-01")
    assert variant["retrieval_k"] > _BASE_CONFIG["retrieval_k"]
    assert variant["retrieval_strategy"] == "hybrid"
    assert variant["hyde_enabled"] is True


def test_f02_decreases_k_and_chunk_size() -> None:
    variant = _build_variant(_BASE_CONFIG, _STRATEGY["F-02"], "F-02")
    assert variant["retrieval_k"] < _BASE_CONFIG["retrieval_k"]
    assert variant["chunk_size"] < _BASE_CONFIG["chunk_size"]


def test_f03_increases_k_and_enables_reranking() -> None:
    variant = _build_variant(_BASE_CONFIG, _STRATEGY["F-03"], "F-03")
    assert variant["retrieval_k"] > _BASE_CONFIG["retrieval_k"]
    assert variant["reranking_enabled"] is True


def test_f04_increases_chunk_size() -> None:
    variant = _build_variant(_BASE_CONFIG, _STRATEGY["F-04"], "F-04")
    assert variant["chunk_size"] > _BASE_CONFIG["chunk_size"]


def test_f05_decreases_k_and_chunk_size() -> None:
    variant = _build_variant(_BASE_CONFIG, _STRATEGY["F-05"], "F-05")
    assert variant["retrieval_k"] < _BASE_CONFIG["retrieval_k"]
    assert variant["chunk_size"] < _BASE_CONFIG["chunk_size"]


def test_k_never_exceeds_ceiling() -> None:
    """retrieval_k must not exceed retrieval_k_max even from a high baseline."""
    high_k_config = {**_BASE_CONFIG, "retrieval_k": 19}
    variant = _build_variant(high_k_config, _STRATEGY["F-01"], "F-01")
    assert variant["retrieval_k"] <= _STRATEGY["F-01"].retrieval_k_max


def test_k_never_goes_below_floor() -> None:
    """retrieval_k must not drop below retrieval_k_min even from a low baseline."""
    low_k_config = {**_BASE_CONFIG, "retrieval_k": 3}
    variant = _build_variant(low_k_config, _STRATEGY["F-02"], "F-02")
    assert variant["retrieval_k"] >= _STRATEGY["F-02"].retrieval_k_min


def test_chunk_size_never_below_128() -> None:
    """chunk_size must floor at 128 even after aggressive reduction."""
    tiny_config = {**_BASE_CONFIG, "chunk_size": 150}
    variant = _build_variant(tiny_config, _STRATEGY["F-05"], "F-05")
    assert variant["chunk_size"] >= 128


def test_variant_carries_forward_previous_config() -> None:
    """Previous config keys not touched by the strategy are preserved."""
    prev = {**_BASE_CONFIG, "custom_key": "custom_value"}
    variant = _build_variant(prev, _STRATEGY["F-03"], "F-03")
    assert variant["custom_key"] == "custom_value"


def test_variant_records_failure_type_addressed() -> None:
    """variant_config must record which failure type was addressed."""
    variant = _build_variant(_BASE_CONFIG, _STRATEGY["F-01"], "F-01")
    assert variant["failure_type_addressed"] == "F-01"


# ─── Full async node integration tests ────────────────────────────────────────

@pytest.mark.asyncio
async def test_improver_node_returns_variant_config() -> None:
    """improver_node sets variant_config with retrieval_k."""
    from app.graph.nodes.improver import improver_node

    state = initial_state(**SAMPLE_IDS)
    state["failure_type"] = "F-01"
    state["execution_trace"] = []

    result = await improver_node(state)

    assert result["variant_config"] is not None
    assert "retrieval_k" in result["variant_config"]
    assert result["variant_id"] is not None
    assert result["improvement_attempt"] == 1


@pytest.mark.asyncio
async def test_improver_node_increments_improvement_attempt() -> None:
    """improvement_attempt starts at 1 and increments on each call."""
    from app.graph.nodes.improver import improver_node

    state = initial_state(**SAMPLE_IDS)
    state["failure_type"] = "F-03"
    state["improvement_attempt"] = 2   # simulate 2nd retry
    state["execution_trace"] = []

    result = await improver_node(state)
    assert result["improvement_attempt"] == 3


@pytest.mark.asyncio
async def test_improver_node_appends_execution_trace() -> None:
    """execution_trace gets one entry from improver with correct node name."""
    from app.graph.nodes.improver import improver_node

    state = initial_state(**SAMPLE_IDS)
    state["failure_type"] = "F-02"
    state["execution_trace"] = [{"node": "diagnoser", "status": "success"}]

    result = await improver_node(state)

    assert len(result["execution_trace"]) == 2
    latest = result["execution_trace"][-1]
    assert latest["node"] == "improver"
    assert latest["x_trace_id"] == SAMPLE_IDS["x_trace_id"]
    assert latest["status"] == "success"
    assert "cost_usd" not in latest   # no LLM call, Rule 86 compliant
