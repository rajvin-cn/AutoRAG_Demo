"""Unit tests for LangGraph conditional edge routing functions.

Task E-2: Kaushlendra Kumar Gupta (Team 3, Lead: Vansh)
Spec: .claude/rules/80-testing-quality.md — 90% coverage of all conditional edges required.
"""

from langgraph.graph import END

from app.core.state import GraphState
from app.graph.workflow import (
    route_after_deployment,
    route_after_diagnosis,
    route_after_evaluation,
)


class TestRouteAfterEvaluation:
    def test_high_score_routes_to_approve(self) -> None:
        """Score >= 0.85 with full adversarial pass → approve path."""
        state: GraphState = {
            "unified_score": 0.90,
            "faithfulness": 0.85,
            "adversarial_pass_rate": 1.0,
        }
        assert route_after_evaluation(state) == "approve"

    def test_hitl_range_routes_to_hitl_approval(self) -> None:
        """Score 0.70–0.84 with good faithfulness → HITL approval path."""
        state: GraphState = {
            "unified_score": 0.75,
            "faithfulness": 0.80,
            "adversarial_pass_rate": 1.0,
        }
        assert route_after_evaluation(state) == "hitl_approval"

    def test_hitl_lower_boundary_routes_to_hitl_approval(self) -> None:
        state: GraphState = {
            "unified_score": 0.70,
            "faithfulness": 0.80,
            "adversarial_pass_rate": 1.0,
        }
        assert route_after_evaluation(state) == "hitl_approval"

    def test_score_below_07_routes_to_diagnose(self) -> None:
        state: GraphState = {
            "unified_score": 0.60,
            "faithfulness": 0.80,
            "adversarial_pass_rate": 1.0,
        }
        assert route_after_evaluation(state) == "diagnose"

    def test_faithfulness_hard_block_routes_to_diagnose(self) -> None:
        """Faithfulness < 0.5 is a hard block regardless of unified_score."""
        state: GraphState = {
            "unified_score": 0.95,
            "faithfulness": 0.40,
            "adversarial_pass_rate": 1.0,
        }
        assert route_after_evaluation(state) == "diagnose"

    def test_adversarial_fail_routes_to_diagnose(self) -> None:
        """adversarial_pass_rate < 1.0 blocks deployment regardless of score."""
        state: GraphState = {
            "unified_score": 0.90,
            "faithfulness": 0.85,
            "adversarial_pass_rate": 0.9,
        }
        assert route_after_evaluation(state) == "diagnose"

    def test_missing_state_fields_default_to_diagnose(self) -> None:
        """Empty state — defaults cause faithfulness/pass_rate check to fail → diagnose."""
        state: GraphState = {}
        assert route_after_evaluation(state) == "diagnose"


class TestRouteAfterDiagnosis:
    def test_f01_retrieval_miss_routes_to_improve(self) -> None:
        state: GraphState = {"failure_type": "F-01", "confidence": 0.85}
        assert route_after_diagnosis(state) == "improve"

    def test_f02_context_overflow_routes_to_improve(self) -> None:
        state: GraphState = {"failure_type": "F-02", "confidence": 0.90}
        assert route_after_diagnosis(state) == "improve"

    def test_f03_hallucination_always_routes_to_hitl_review(self) -> None:
        """Hallucination always requires human review — no auto-improve."""
        state: GraphState = {"failure_type": "F-03", "confidence": 0.99}
        assert route_after_diagnosis(state) == "hitl_review"

    def test_f04_answer_incompleteness_routes_to_improve(self) -> None:
        state: GraphState = {"failure_type": "F-04", "confidence": 0.80}
        assert route_after_diagnosis(state) == "improve"

    def test_f05_latency_spike_routes_to_improve(self) -> None:
        state: GraphState = {"failure_type": "F-05", "confidence": 0.75}
        assert route_after_diagnosis(state) == "improve"

    def test_low_confidence_routes_to_re_diagnose(self) -> None:
        """Confidence < 0.7 → explicit re-diagnose edge (not inline retry)."""
        state: GraphState = {"failure_type": "F-01", "confidence": 0.60}
        assert route_after_diagnosis(state) == "re_diagnose"

    def test_confidence_boundary_069_routes_to_re_diagnose(self) -> None:
        state: GraphState = {"failure_type": "F-02", "confidence": 0.69}
        assert route_after_diagnosis(state) == "re_diagnose"

    def test_confidence_boundary_07_routes_to_improve(self) -> None:
        state: GraphState = {"failure_type": "F-02", "confidence": 0.70}
        assert route_after_diagnosis(state) == "improve"


class TestRouteAfterDeployment:
    def test_success_routes_to_end(self) -> None:
        state: GraphState = {"deploy_status": "success"}
        assert route_after_deployment(state) == END

    def test_rollback_routes_to_notify_rollback(self) -> None:
        """Auto-rollback triggers notification flow."""
        state: GraphState = {"deploy_status": "rolled_back", "rollback_reason": "error_rate > 1%"}
        assert route_after_deployment(state) == "notify_rollback"

    def test_failed_routes_to_notify_rollback(self) -> None:
        state: GraphState = {"deploy_status": "failed"}
        assert route_after_deployment(state) == "notify_rollback"

    def test_missing_deploy_status_routes_to_notify_rollback(self) -> None:
        """Missing status defaults to failed → notify_rollback."""
        state: GraphState = {}
        assert route_after_deployment(state) == "notify_rollback"
