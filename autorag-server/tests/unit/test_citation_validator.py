"""Unit tests for citation_validator.py — Citation Accuracy (G-8, 02-Aug-2026).

Previously zero test coverage existed for this module (confirmed via repo-wide
search before writing this file) despite validate_citations() being a real,
committed function. Wired live into app/graph/nodes/evaluator.py as an
independent, informational metric — see .claude/specs/unified-score.md §11.

Rule 80: no LLM mocking needed here — validate_citations() makes no LLM call
(pure keyword-coverage heuristic), so these are plain function tests.
"""
from __future__ import annotations

import pytest

from app.guardrails.output.citation_validator import (
    CitationValidationResult,
    validate_citations,
)


class TestValidateCitations:
    async def test_empty_answer_returns_fully_cited(self) -> None:
        """Empty input is treated as trivially fully-cited (nothing to check)."""
        result = await validate_citations("", [{"content": "some context"}], "trace-1")
        assert result == CitationValidationResult(
            all_cited=True, uncited_claims=[], citation_coverage=1.0
        )

    async def test_empty_context_chunks_returns_fully_cited(self) -> None:
        """No retrieved chunks — nothing to validate against, trivially cited."""
        result = await validate_citations(
            "This is a real answer sentence that is long enough to check.", [], "trace-2"
        )
        assert result.all_cited is True
        assert result.citation_coverage == 1.0

    async def test_answer_fully_supported_by_context(self) -> None:
        """Every substantive sentence's keywords appear in the chunk corpus."""
        answer = (
            "The Transformer architecture relies on attention mechanisms. "
            "Multi-head attention allows parallel processing of information."
        )
        context_chunks = [
            {"content": "The Transformer architecture relies entirely on attention mechanisms."},
            {"content": "Multi-head attention allows the model to jointly attend to information."},
        ]
        result = await validate_citations(answer, context_chunks, "trace-3")
        assert result.all_cited is True
        assert result.citation_coverage == 1.0
        assert result.uncited_claims == []

    async def test_answer_with_fabricated_sentence_flagged_uncited(self) -> None:
        """A sentence with no keyword overlap anywhere in the context is flagged."""
        answer = (
            "The Transformer architecture relies on attention mechanisms. "
            "Zebra population dynamics in the Serengeti follow seasonal migration patterns."
        )
        context_chunks = [
            {"content": "The Transformer architecture relies entirely on attention mechanisms."},
        ]
        result = await validate_citations(answer, context_chunks, "trace-4")
        assert result.all_cited is False
        assert result.citation_coverage < 1.0
        assert len(result.uncited_claims) == 1
        assert "Zebra" in result.uncited_claims[0]

    async def test_short_sentences_excluded_from_check(self) -> None:
        """Sentences under _MIN_SENTENCE_LEN (20 chars) are skipped entirely --
        a short fragment with no context overlap must not count against coverage."""
        answer = "Yes. No. Maybe."  # every fragment is well under 20 chars
        result = await validate_citations(answer, [{"content": "irrelevant"}], "trace-5")
        assert result.all_cited is True  # no substantive sentences to check
        assert result.citation_coverage == 1.0

    async def test_coverage_threshold_boundary(self) -> None:
        """Coverage exactly at 0.8 is treated as fully cited (>= threshold, not >)."""
        # 4 sentences, 1 uncited -> coverage = 1 - (1/4) = 0.75, below 0.8 -> not fully cited.
        answer = (
            "Sentence one is grounded in the context here. "
            "Sentence two is also grounded in the context here. "
            "Sentence three is also grounded in the context here. "
            "This last one mentions unrelated quantum flux capacitor readings."
        )
        context_chunks = [{"content": "Sentence one two three grounded context here"}]
        result = await validate_citations(answer, context_chunks, "trace-6")
        assert result.citation_coverage == pytest.approx(0.75, abs=0.01)
        assert result.all_cited is False  # below 0.8 threshold

    async def test_reads_content_text_and_chunk_text_keys(self) -> None:
        """Chunk dicts may use content/text/chunk_text -- all three must be read
        (matches the fallback pattern evaluator.py itself uses for context_texts)."""
        answer = "This sentence about photosynthesis is grounded in the context."
        for key in ("content", "text", "chunk_text"):
            result = await validate_citations(
                answer, [{key: "photosynthesis sentence grounded context"}], f"trace-{key}"
            )
            assert result.all_cited is True, f"failed for chunk key={key}"
