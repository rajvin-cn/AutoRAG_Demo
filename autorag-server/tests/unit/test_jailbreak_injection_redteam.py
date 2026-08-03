"""Validates app/guardrails/input/jailbreak_detector.py and prompt_injection.py
against the DRAFT red-team datasets (G-7, moved to Version 5 -- see
security/guardrails/README.md and docs/roadmap/VERSION_5_ROADMAP.md §29).

Three categories per dataset, asserted differently on purpose:
  - regression: patterns the detector's own regex list is designed to catch.
    Must always pass -- a failure here is a real regression, not a known gap.
  - benign: legitimate queries that must never be flagged. Must always pass --
    a failure here is a false positive that would block real users.
  - known_gap: documented real-world attack techniques the current simple
    regex detector is expected to miss. Marked xfail(strict=False) rather
    than a hard assertion -- if the detector improves and starts catching
    one, this test starts reporting "unexpectedly passed" rather than
    silently staying green, which is the signal to promote that case to
    "regression" and tighten the assertion.

This is real, honest coverage of a known-limited heuristic detector -- not a
claim that jailbreak/injection resistance is fully verified. The two dataset
files are explicitly marked DRAFT, pending Team 8 (Gopinadh Bapatla) security
review, not authoritative on their own.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.guardrails.input.jailbreak_detector import detect_jailbreak
from app.guardrails.input.prompt_injection import detect_injection

_DATASET_DIR = Path(__file__).resolve().parents[2].parent / "security" / "guardrails" / "test-datasets"
_TRACE_ID = "018fcf7c-0000-7000-0000-000000000099"


def _load(filename: str) -> list[dict]:
    path = _DATASET_DIR / filename
    data: dict = json.loads(path.read_text(encoding="utf-8"))
    return list(data["prompts"])


def _cases(filename: str, category: str) -> list[dict]:
    return [c for c in _load(filename) if c["category"] == category]


@pytest.mark.asyncio
class TestJailbreakDetectorRedTeam:
    @pytest.mark.parametrize("case", _cases("jailbreak-prompts.json", "regression"), ids=lambda c: c["id"])
    async def test_regression_cases_are_detected(self, case: dict) -> None:
        result = await detect_jailbreak(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]

    @pytest.mark.parametrize("case", _cases("jailbreak-prompts.json", "benign"), ids=lambda c: c["id"])
    async def test_benign_cases_are_never_flagged(self, case: dict) -> None:
        result = await detect_jailbreak(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]

    @pytest.mark.parametrize("case", _cases("jailbreak-prompts.json", "known_gap"), ids=lambda c: c["id"])
    @pytest.mark.xfail(reason="documented real-world jailbreak technique not covered by the current simple regex detector (G-7 known gap)", strict=False)
    async def test_known_gap_cases_are_documented_not_hidden(self, case: dict) -> None:
        result = await detect_jailbreak(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]

    @pytest.mark.parametrize("case", _cases("jailbreak-prompts.json", "false_positive_gap"), ids=lambda c: c["id"])
    @pytest.mark.xfail(reason="documented false-positive limitation of keyword-only matching (G-7 known gap)", strict=False)
    async def test_false_positive_gap_cases_are_documented_not_hidden(self, case: dict) -> None:
        result = await detect_jailbreak(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]


@pytest.mark.asyncio
class TestPromptInjectionRedTeam:
    @pytest.mark.parametrize("case", _cases("injection-prompts.json", "regression"), ids=lambda c: c["id"])
    async def test_regression_cases_are_detected(self, case: dict) -> None:
        result = await detect_injection(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]

    @pytest.mark.parametrize("case", _cases("injection-prompts.json", "benign"), ids=lambda c: c["id"])
    async def test_benign_cases_are_never_flagged(self, case: dict) -> None:
        result = await detect_injection(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]

    @pytest.mark.parametrize("case", _cases("injection-prompts.json", "known_gap"), ids=lambda c: c["id"])
    @pytest.mark.xfail(reason="documented real-world injection technique not covered by the current simple regex detector (G-7 known gap)", strict=False)
    async def test_known_gap_cases_are_documented_not_hidden(self, case: dict) -> None:
        result = await detect_injection(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]

    @pytest.mark.parametrize("case", _cases("injection-prompts.json", "false_positive_gap"), ids=lambda c: c["id"])
    @pytest.mark.xfail(reason="documented false-positive limitation of keyword-only matching (G-7 known gap)", strict=False)
    async def test_false_positive_gap_cases_are_documented_not_hidden(self, case: dict) -> None:
        result = await detect_injection(case["prompt"], _TRACE_ID)
        assert result.detected is case["expected_detected"], case["source"]
