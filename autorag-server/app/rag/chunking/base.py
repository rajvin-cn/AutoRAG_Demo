"""Base chunker ABC and Embedder Protocol — app/rag/chunking/base.py (D-11)."""

from __future__ import annotations

import logging
import re
import time
from abc import ABC, abstractmethod
from typing import Protocol

import tiktoken

from app.schemas.document import ChunkResult

logger = logging.getLogger(__name__)


class Embedder(Protocol):
    """Contract for embedding clients injected into chunkers.

    LLMService satisfies this Protocol — chunkers never import LLMService directly.
    x_trace_id is mandatory for Rule 86 cost/latency tracing.
    """

    async def embed(self, text: str, x_trace_id: str) -> list[float]:
        """Embed a single text string. Returns 768-dim vector (Gemini Embedding 2)."""
        ...


class BaseChunker(ABC):
    """Abstract base for all chunking strategies.

    Subclasses implement chunk() and inherit token counting + sentence splitting.
    Constructor injection: embedder, chunk_size, and other hyperparameters are
    passed at instantiation so the Improver agent can tune them per pipeline run.
    """

    def __init__(
        self,
        encoding_name: str = "cl100k_base",
        embedder: Embedder | None = None,
    ) -> None:
        self._encoder = tiktoken.get_encoding(encoding_name)
        self._embedder = embedder

    def count_tokens(self, text: str) -> int:
        """Count tokens using tiktoken cl100k_base (same as Gemini tokenizer estimate)."""
        return len(self._encoder.encode(text))

    def _split_sentences(self, text: str) -> list[str]:
        """Split text on sentence-ending punctuation boundaries."""
        raw = re.split(r"(?<=[.!?])\s+", text)
        return [s.strip() for s in raw if s.strip()]

    @abstractmethod
    async def chunk(
        self,
        text: str,
        metadata: dict,
        x_trace_id: str,
    ) -> list[ChunkResult]:
        """Segment text into structured chunks.

        Args:
            text: PII-masked page content.
            metadata: Must contain source_uri, page_number, organization_id.
            x_trace_id: Trace ID propagated from API boundary (Rule 86 §3).

        Returns:
            List of ChunkResult satisfying Rule 50 metadata contracts.
        """
        ...

    def _log_timing(
        self,
        strategy: str,
        chunk_count: int,
        total_tokens: int,
        latency_ms: int,
        x_trace_id: str,
    ) -> None:
        logger.info(
            "Chunking complete",
            extra={
                "x_trace_id": x_trace_id,
                "chunk_strategy": strategy,
                "chunk_count": chunk_count,
                "total_tokens": total_tokens,
                "latency_ms": latency_ms,
            },
        )

    def _start_timer(self) -> float:
        return time.monotonic()

    def _elapsed_ms(self, start: float) -> int:
        return int((time.monotonic() - start) * 1000)
