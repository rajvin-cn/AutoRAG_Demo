"""Unit tests for the D-12 Gemini Embedding 2 batch service.

DB-free and network-free: ``genai.embed_content`` is monkeypatched, so no real
embedding API call is made. These assert the D-12 contract — 768-dim output,
PII masked *before* dispatch, correct ``task_type`` per method, batch chunking,
and rejection of any vector that violates the frozen 768 dimension.
"""

from __future__ import annotations

import pytest

from app.core.exceptions import LLMProviderError
from app.services import embedding_service as es
from app.services.embedding_service import EMBEDDING_DIM, EmbeddingService


class _Recorder:
    """Stand-in for ``genai.embed_content`` — records calls, returns N-dim vectors."""

    def __init__(self, dim: int = EMBEDDING_DIM) -> None:
        self.contents: list[list[str] | str] = []
        self.task_types: list[str] = []
        self.models: list[str] = []
        self._dim = dim

    def __call__(
        self, *, model: str, content: list[str] | str, task_type: str
    ) -> dict[str, list[list[float]] | list[float]]:
        self.models.append(model)
        self.contents.append(content)
        self.task_types.append(task_type)
        if isinstance(content, list):
            return {"embedding": [[0.1] * self._dim for _ in content]}
        return {"embedding": [0.1] * self._dim}


@pytest.fixture
def recorder(monkeypatch: pytest.MonkeyPatch) -> _Recorder:
    rec = _Recorder()
    monkeypatch.setattr(es.genai, "embed_content", rec)
    return rec


def test_embedding_dim_is_frozen_768() -> None:
    assert EMBEDDING_DIM == 768


def test_invalid_batch_size_rejected() -> None:
    with pytest.raises(ValueError, match="batch_size"):
        EmbeddingService(batch_size=0)


async def test_embed_query_returns_768_vector(recorder: _Recorder) -> None:
    svc = EmbeddingService()
    vector = await svc.embed_query("what is the refund policy?", x_trace_id="t-1")
    assert len(vector) == EMBEDDING_DIM


async def test_embed_batch_returns_one_vector_per_input(recorder: _Recorder) -> None:
    svc = EmbeddingService()
    vectors = await svc.embed_batch(["alpha", "beta", "gamma"], x_trace_id="t-2")
    assert len(vectors) == 3
    assert all(len(v) == EMBEDDING_DIM for v in vectors)


async def test_embed_batch_empty_makes_no_api_call(recorder: _Recorder) -> None:
    svc = EmbeddingService()
    assert await svc.embed_batch([], x_trace_id="t-3") == []
    assert recorder.task_types == []


async def test_batch_uses_document_task_type(recorder: _Recorder) -> None:
    svc = EmbeddingService()
    await svc.embed_batch(["chunk"], x_trace_id="t-4")
    assert recorder.task_types == ["retrieval_document"]
    assert recorder.models == ["models/text-embedding-004"]


async def test_query_uses_query_task_type(recorder: _Recorder) -> None:
    svc = EmbeddingService()
    await svc.embed_query("a live question", x_trace_id="t-5")
    assert recorder.task_types == ["retrieval_query"]


async def test_pii_masked_before_embedding(recorder: _Recorder) -> None:
    svc = EmbeddingService()
    await svc.embed_batch(["email me at jane.doe@example.com"], x_trace_id="t-6")
    sent = str(recorder.contents[0])
    assert "jane.doe@example.com" not in sent  # raw PII never dispatched
    assert "[EMAIL]" in sent  # mask_pii ran first


async def test_query_pii_masked_before_embedding(recorder: _Recorder) -> None:
    svc = EmbeddingService()
    await svc.embed_query("call me on 555-123-4567", x_trace_id="t-7")
    sent = str(recorder.contents[0])
    assert "555-123-4567" not in sent
    assert "[PHONE]" in sent


async def test_batch_chunking_respects_batch_size(recorder: _Recorder) -> None:
    svc = EmbeddingService(batch_size=2)
    await svc.embed_batch(["1", "2", "3", "4", "5"], x_trace_id="t-8")
    # 5 inputs, batch_size 2 → 3 API calls of sizes 2, 2, 1
    assert len(recorder.task_types) == 3
    assert [len(c) for c in recorder.contents] == [2, 2, 1]


async def test_dimension_mismatch_is_rejected(monkeypatch: pytest.MonkeyPatch) -> None:
    bad = _Recorder(dim=512)  # wrong dimension — must never be stored
    monkeypatch.setattr(es.genai, "embed_content", bad)
    svc = EmbeddingService()
    with pytest.raises(LLMProviderError, match="dim mismatch"):
        await svc.embed_query("x", x_trace_id="t-9")


async def test_api_failure_wrapped_as_llm_provider_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def boom(*, model: str, content: list[str] | str, task_type: str) -> dict[str, object]:
        raise RuntimeError("gateway exploded")

    monkeypatch.setattr(es.genai, "embed_content", boom)
    svc = EmbeddingService()
    with pytest.raises(LLMProviderError, match="Gemini Embedding 2 failed"):
        await svc.embed_batch(["x"], x_trace_id="t-10")
