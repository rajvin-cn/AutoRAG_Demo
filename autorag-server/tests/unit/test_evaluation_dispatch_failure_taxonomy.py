"""Regression tests for build_failure_taxonomy() (03-Aug-2026 fix).

Real bug this covers: a hallucination/faithfulness hard block routes through
observer -> diagnoser -> improver (app/core/workflow.py's
_route_after_evaluator, 02-Aug-2026 fix) before this function runs, so
Diagnoser's real classification is genuinely present in GraphState even when
blocked=True. The pre-fix version discarded it, returning only
{"error_type": ...} and silently throwing away a real, already-computed
diagnosis -- confirmed live via a real evaluation run (F-03, confidence 0.97,
present in GraphState, absent from the persisted evaluation_runs row).
"""

from __future__ import annotations

from app.services.evaluation_dispatch import build_failure_taxonomy


def test_hallucination_block_with_diagnosis_merges_both() -> None:
    """The real case this bug affected: hallucination hard block, and
    Diagnoser genuinely ran and classified it. Both error_type (why
    deployment was blocked) and the real classification (root cause) must
    survive -- they answer different questions."""
    state = {
        "guardrail_block_reason": "hallucination",
        "failure_type": "F-03",
        "confidence": 0.97,
        "remediation_hint": "Increase retrieval k-value and apply cross-encoder reranking.",
        "root_cause_analysis": "The LLM generated facts not grounded in retrieved context.",
    }

    result = build_failure_taxonomy(state, blocked=True)  # type: ignore[arg-type]

    assert result == {
        "error_type": "hallucination",
        "failure_type": "F-03",
        "confidence": 0.97,
        "remediation_hint": "Increase retrieval k-value and apply cross-encoder reranking.",
        "root_cause_analysis": "The LLM generated facts not grounded in retrieved context.",
    }


def test_genuine_safety_block_without_diagnosis_unchanged() -> None:
    """A real safety-guardrail block (prompt injection, unsafe content, PII)
    still short-circuits before Diagnoser ever runs (ai-guardrails.md Rule
    7/10) -- failure_type is genuinely absent, and this must keep the
    pre-existing error_type-only behavior, not silently invent a
    classification that was never computed."""
    state = {
        "guardrail_block_reason": "prompt_injection",
        "failure_type": None,
        "confidence": None,
        "remediation_hint": None,
        "root_cause_analysis": None,
    }

    result = build_failure_taxonomy(state, blocked=True)  # type: ignore[arg-type]

    assert result == {"error_type": "prompt_injection"}


def test_not_blocked_with_diagnosis_returns_classification_only() -> None:
    """Pre-existing behavior (Part E, 12-Jul-2026 fix), unchanged: a
    non-blocked run that reached Diagnoser via the retry loop persists the
    real classification with no error_type wrapper."""
    state = {
        "guardrail_block_reason": None,
        "failure_type": "F-01",
        "confidence": 0.9,
        "remediation_hint": "Switch to hybrid retrieval.",
        "root_cause_analysis": "Retrieval returned no relevant chunks.",
    }

    result = build_failure_taxonomy(state, blocked=False)  # type: ignore[arg-type]

    assert result == {
        "failure_type": "F-01",
        "confidence": 0.9,
        "remediation_hint": "Switch to hybrid retrieval.",
        "root_cause_analysis": "Retrieval returned no relevant chunks.",
    }


def test_not_blocked_no_diagnosis_returns_none() -> None:
    """A well-scoring run that never entered the retry loop: no taxonomy at
    all, never a fabricated classification."""
    state = {
        "guardrail_block_reason": None,
        "failure_type": None,
    }

    result = build_failure_taxonomy(state, blocked=False)  # type: ignore[arg-type]

    assert result is None


def test_guardrail_block_reason_defaults_when_missing() -> None:
    """A blocked run with no guardrail_block_reason set at all still gets a
    non-empty error_type, per the pre-existing `or "guardrail_blocked"`
    fallback -- this must survive the merge unchanged."""
    state = {
        "guardrail_block_reason": None,
        "failure_type": None,
    }

    result = build_failure_taxonomy(state, blocked=True)  # type: ignore[arg-type]

    assert result == {"error_type": "guardrail_blocked"}
