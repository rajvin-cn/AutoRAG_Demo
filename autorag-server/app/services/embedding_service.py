"""Gemini Embedding 2 batch service — D-12 (Team 5).

Produces 768-dim vectors via Gemini Embedding 2 (``text-embedding-004``) for both
document chunks (indexing) and live user queries (retrieval).

Boundaries:
- **PII masking is mandatory** — ``guardrails.input.pii_detector.mask_pii`` runs on
  every input *before* it reaches the embedding API (Rule 70 + ai-safety.md). No raw
  user or document text is ever dispatched.
- **768 is a frozen contract** (docs/DB_SCHEMA.md). A vector of any other length is
  rejected, never silently stored. The dimension lives in ``EMBEDDING_DIM`` — never an
  inline magic number.
- **No cost calculation here.** Rule 86 §2: ``cost_usd`` is computed *only* in
  ``app/services/llm_service.py``. This service deals in vectors, not spend.

``task_type``:
- ``retrieval_document`` — embedding chunks for indexing (``embed_batch``)
- ``retrieval_query``    — embedding a live user query   (``embed_query``)
"""

from __future__ import annotations

import logging
import time
from typing import Any

import httpx

from app.core.config import settings
from app.core.exceptions import LLMProviderError
from app.guardrails.input.pii_detector import mask_pii

logger = logging.getLogger(__name__)

# Frozen 768-dim contract (docs/DB_SCHEMA.md). Use the constant — never hardcode 768.
EMBEDDING_DIM: int = settings.embedding_dim

_TASK_DOCUMENT = "retrieval_document"
_TASK_QUERY = "retrieval_query"


class EmbeddingService:
    """Batch + single-query embedding over Gemini Embedding 2.

    Every input is PII-masked before dispatch; every returned vector is validated
    against the frozen ``EMBEDDING_DIM`` (768) contract.
    """

    def __init__(self, batch_size: int | None = None) -> None:
        self._batch_size = (
            settings.embedding_batch_size if batch_size is None else batch_size
        )
        if self._batch_size < 1:
            raise ValueError(f"embedding batch_size must be >= 1, got {self._batch_size}")

    async def embed_batch(
        self, texts: list[str], x_trace_id: str = ""
    ) -> list[list[float]]:
        """Embed document chunks — one 768-dim vector per input text.

        Inputs are PII-masked, then dispatched in batches of ``EMBEDDING_BATCH_SIZE``
        with ``task_type="retrieval_document"``.
        """
        if not texts:
            return []

        masked = [await mask_pii(text, trace_id=x_trace_id) for text in texts]

        vectors: list[list[float]] = []
        for start in range(0, len(masked), self._batch_size):
            batch = masked[start : start + self._batch_size]
            vectors.extend(
                await self._embed(batch, task_type=_TASK_DOCUMENT, x_trace_id=x_trace_id)
            )

        logger.info(
            "Embedding batch complete",
            extra={
                "x_trace_id": x_trace_id,
                "count": len(vectors),
                "dim": EMBEDDING_DIM,
                "batch_size": self._batch_size,
            },
        )
        return vectors

    async def embed_query(self, text: str, x_trace_id: str = "") -> list[float]:
        """Embed a single user query — one 768-dim vector.

        Input is PII-masked, then dispatched with ``task_type="retrieval_query"``.
        """
        masked = await mask_pii(text, trace_id=x_trace_id)
        vectors = await self._embed([masked], task_type=_TASK_QUERY, x_trace_id=x_trace_id)
        return vectors[0]

    # ── internal ────────────────────────────────────────────────────────────────

    async def _embed(
        self, contents: list[str], task_type: str, x_trace_id: str
    ) -> list[list[float]]:
        """One EURI OpenAI-compatible ``/embeddings`` call for already-masked texts.

        Routes through the same gateway as ``llm_service.py``'s chat completions
        (``settings.llm_base_url`` + ``settings.gemini_api_key``) rather than the
        deprecated ``google.generativeai`` SDK, which calls Google's real API
        directly and rejects EURI-formatted keys with "API key not valid."
        """
        url = f"{settings.llm_base_url}/embeddings"
        payload: dict[str, Any] = {
            "model": settings.embedding_model,
            "input": contents,
            "dimensions": EMBEDDING_DIM,  # frozen 768-dim contract (docs/DB_SCHEMA.md)
        }
        headers = {
            "Authorization": f"Bearer {settings.gemini_api_key}",
            "Content-Type": "application/json",
            "X-Trace-ID": x_trace_id,
        }

        try:
            start = time.monotonic()
            async with httpx.AsyncClient(timeout=settings.llm_timeout_seconds) as client:
                resp = await client.post(url, json=payload, headers=headers)
                resp.raise_for_status()
            latency_ms = int((time.monotonic() - start) * 1000)
            body: dict[str, Any] = resp.json()
        except Exception as exc:
            logger.error(
                "Embedding call failed",
                extra={"x_trace_id": x_trace_id, "error": str(exc)},
            )
            raise LLMProviderError(
                f"{settings.embedding_model} embedding failed: {exc}", x_trace_id=x_trace_id
            ) from exc

        # OpenAI-compatible shape: {"data": [{"embedding": [...], "index": 0}, ...]}
        # index order is not guaranteed to match input order -- sort defensively.
        items = sorted(body["data"], key=lambda d: d.get("index", 0))
        vectors: list[list[float]] = [item["embedding"] for item in items]

        for vector in vectors:
            if len(vector) != EMBEDDING_DIM:
                raise LLMProviderError(
                    f"Embedding dim mismatch: got {len(vector)}, "
                    f"expected {EMBEDDING_DIM} (frozen contract — docs/DB_SCHEMA.md)",
                    x_trace_id=x_trace_id,
                )

        logger.debug(
            "Embedding call ok",
            extra={
                "x_trace_id": x_trace_id,
                "task_type": task_type,
                "count": len(vectors),
                "latency_ms": latency_ms,
            },
        )
        return vectors
