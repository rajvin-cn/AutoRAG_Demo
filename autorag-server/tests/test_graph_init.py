"""Integration tests for D-7 — GraphState schema + graph wiring.

Acceptance criteria: all 7 tests (AC-7) must pass before PR is raised.
No mocks — tests verify the real compiled graph and routing functions.

AC-7.1  build_autorag_graph() compiles without ImportError or TypeError
AC-7.2  initial_state() produces state with all 5 identity fields
AC-7.3  graph_state_version == "v1.0" on fresh state
AC-7.4  retry_count == 0 and max_retries == 3 on fresh state
AC-7.5  _route_after_evaluator returns END when faithfulness = 0.3 (hard block)
AC-7.6  _route_after_evaluator returns END when guardrail_blocked = True
AC-7.7  _route_after_observer returns END when retry_count >= max_retries
"""
from __future__ import annotations

from langgraph.graph import END

from app.core.state import initial_state
from app.core.workflow import (
    _route_after_evaluator,
    _route_after_observer,
    build_autorag_graph,
)

# Sample UUIDs v7 — used across all tests
SAMPLE_IDS = {
    "run_id": "01900000-0000-7000-8000-000000000001",
    "pipeline_id": "01900000-0000-7000-8000-000000000002",
    "organization_id": "01900000-0000-7000-8000-000000000003",
    "x_trace_id": "01900000-0000-7000-8000-000000000004",
    "user_id": "01900000-0000-7000-8000-000000000005",
    "session_id": "01900000-0000-7000-8000-000000000006",
}


def test_graph_compiles_without_error() -> None:
    """[AC-7.1] build_autorag_graph() must compile with no ImportError or TypeError."""
    graph = build_autorag_graph()
    assert graph is not None


def test_initial_state_has_all_identity_fields() -> None:
    """[AC-7.2] initial_state() must set user_id, session_id, created_at, updated_at, deployment_id."""
    state = initial_state(**SAMPLE_IDS)
    assert state["user_id"] == SAMPLE_IDS["user_id"]
    assert state["session_id"] == SAMPLE_IDS["session_id"]
    assert state["created_at"].endswith("Z")
    assert state["updated_at"].endswith("Z")
    assert state.get("deployment_id") is None


def test_initial_state_graph_state_version() -> None:
    """[AC-7.3] graph_state_version must be 'v1.0' on fresh state."""
    state = initial_state(**SAMPLE_IDS)
    assert state["graph_state_version"] == "v1.0"


def test_initial_state_retry_defaults() -> None:
    """[AC-7.4] retry_count=0 and max_retries=3 on fresh state."""
    state = initial_state(**SAMPLE_IDS)
    assert state["retry_count"] == 0
    assert state["max_retries"] == 3


def test_route_after_evaluator_faithfulness_hard_block() -> None:
    """[AC-7.5] faithfulness < 0.5 must return END regardless of unified_score."""
    state = initial_state(**SAMPLE_IDS)
    state["faithfulness"] = 0.3
    state["unified_score"] = 0.90      # would normally deploy — faithfulness overrides
    state["adversarial_pass_rate"] = 1.0
    state["guardrail_blocked"] = False
    assert _route_after_evaluator(state) == END


def test_route_after_evaluator_guardrail_blocked() -> None:
    """[AC-7.6] guardrail_blocked=True must return END — highest priority check."""
    state = initial_state(**SAMPLE_IDS)
    state["guardrail_blocked"] = True
    state["unified_score"] = 0.95      # high score — guardrail still overrides
    state["faithfulness"] = 0.9
    assert _route_after_evaluator(state) == END


def test_route_after_observer_ends_at_max_retries() -> None:
    """[AC-7.7] retry_count >= max_retries must return END (loop termination)."""
    state = initial_state(**SAMPLE_IDS)
    state["retry_count"] = 3
    state["max_retries"] = 3
    assert _route_after_observer(state) == END
