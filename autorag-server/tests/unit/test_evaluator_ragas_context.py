"""Regression tests for build_ragas_context_texts() (P0 fix, 06-Aug-2026).

Real bug this covers: the RAGAS judge (Faithfulness, Context Recall, Context
Precision) used to see far less context than Generation did -- context_texts
was rebuilt independently from state["retrieved_chunks"], then further
truncated by ragas_service.compute_ragas() to the top 2 chunks x 400 chars
(batch_eval_max_context_chunks/chars), while Generation's prompt used
compressed_context (compressor.py's real token-budget selection -- typically
much larger). This violated the evaluator's core invariant (the judge must
see the same evidence the generator actually used) and systematically biased
Faithfulness/Context Recall toward 0 on any answer whose supporting detail
lived past chunk #2 or character #400 -- confirmed live: a real 5-source
financial-metrics answer scored Faithfulness=0.0 purely from this
truncation, not a real hallucination.

Fix: build_ragas_context_texts() now sources context_texts from
compressed_context (split back into chunk-sized pieces on the same "\n\n"
delimiter compressor.py used to join them) -- the exact text Generation's
prompt contained -- falling back to the old retrieved_chunks reconstruction
only when compressed_context is genuinely empty.
"""

from __future__ import annotations

from app.graph.nodes.evaluator import build_ragas_context_texts


def test_uses_compressed_context_not_truncated_retrieved_chunks() -> None:
    """The scenario that reproduced the real bug: 5 retrieved chunks, but the
    critical supporting fact lives in chunk 5 -- past where the old 2-chunk
    truncation would have cut it off. compressed_context (what Generation
    actually saw) contains all 5, since compressor.py's token budget in this
    scenario comfortably fits them. The fix must surface chunk 5's content;
    the pre-fix behavior (rebuilding from retrieved_chunks then truncating to
    2 chunks) would have silently dropped it."""
    state = {
        "compressed_context": (
            "Revenue grew 13% year-over-year in FY2025.\n\n"
            "Gross margin was 38.6% for the period.\n\n"
            "EBITDA margin came in at 22.9%.\n\n"
            "Operating margin was 18.8% for FY2025.\n\n"
            "CRITICAL_FACT: Earnings per share (EPS) was $5.14 in FY2025."
        ),
        "retrieved_chunks": [
            {"chunk_text": "Revenue grew 13% year-over-year in FY2025."},
            {"chunk_text": "Gross margin was 38.6% for the period."},
            {"chunk_text": "EBITDA margin came in at 22.9%."},
            {"chunk_text": "Operating margin was 18.8% for FY2025."},
            {"chunk_text": "CRITICAL_FACT: Earnings per share (EPS) was $5.14 in FY2025."},
        ],
    }

    result = build_ragas_context_texts(state)  # type: ignore[arg-type]

    assert len(result) == 5
    assert any("CRITICAL_FACT" in chunk for chunk in result), (
        "The critical fact (chunk 5) must survive -- this is exactly what the "
        "pre-fix 2-chunk truncation would have dropped, causing a false "
        "Faithfulness=0.0 for an answer that genuinely cited it."
    )


def test_matches_what_generation_actually_saw() -> None:
    """The core invariant: context_texts, joined back together, must equal
    compressed_context exactly -- the judge sees precisely what the
    generator's prompt contained, nothing more, nothing less."""
    compressed_context = "First chunk of real content.\n\nSecond chunk of real content."
    state = {
        "compressed_context": compressed_context,
        "retrieved_chunks": [
            {"chunk_text": "First chunk of real content."},
            {"chunk_text": "Second chunk of real content."},
        ],
    }

    result = build_ragas_context_texts(state)  # type: ignore[arg-type]

    assert "\n\n".join(result) == compressed_context


def test_falls_back_to_retrieved_chunks_when_compressed_context_empty() -> None:
    """compressor.py's "no chunks retrieved" path (compressor.py:117-122)
    writes compressed_context="" -- genuinely no context was available, not
    a bug. build_ragas_context_texts() must not silently evaluate against
    nothing when real retrieved_chunks exist (e.g. a run that reached this
    node with retrieved_chunks populated but compressed_context somehow
    unset -- defensive fallback, not the primary path)."""
    state = {
        "compressed_context": "",
        "retrieved_chunks": [
            {"chunk_text": "Fallback chunk one."},
            {"chunk_text": "Fallback chunk two."},
        ],
    }

    result = build_ragas_context_texts(state)  # type: ignore[arg-type]

    assert result == ["Fallback chunk one.", "Fallback chunk two."]


def test_empty_state_returns_empty_list() -> None:
    """No compressed_context, no retrieved_chunks -- a genuinely empty
    result, never fabricated."""
    state: dict = {}

    result = build_ragas_context_texts(state)  # type: ignore[arg-type]

    assert result == []


def test_strips_blank_segments_from_compressed_context_split() -> None:
    """A stray extra blank line in compressed_context (e.g. from an empty
    chunk that survived compressor.py's join) must not produce an empty
    string entry in context_texts, which would waste judge prompt space and
    read oddly in the RAGAS prompt template."""
    state = {
        "compressed_context": "Real content one.\n\n\n\nReal content two.",
        "retrieved_chunks": [],
    }

    result = build_ragas_context_texts(state)  # type: ignore[arg-type]

    assert result == ["Real content one.", "Real content two."]
