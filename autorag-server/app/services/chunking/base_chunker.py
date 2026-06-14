"""Base chunker class and Pydantic schemas enforcing Rule 50 contracts."""

from __future__ import annotations

import re
from abc import ABC, abstractmethod
from typing import Protocol

import tiktoken

from app.schemas.document import ChunkResult, ParsedPage


class Embedder(Protocol):
    """Contract for embedding clients used by chunkers."""

    def embed(self, texts: list[str]) -> list[list[float]]:
        """Batch-embed texts. Returns one vector per input text, same order."""
        ...


class BaseChunker(ABC):
    """
    Authoritative Base Chunker Class.
    All chunking adapters must inherit this class and implement the chunk method.
    """

    def __init__(
        self,
        encoding_name: str = "cl100k_base",
        embedder: Embedder | None = None,
    ) -> None:
        """Initialize tiktoken encoder and optional embedder."""
        self._encoder = tiktoken.get_encoding(encoding_name)
        self._embedder = embedder

    def count_tokens(self, text: str) -> int:
        """Count the number of tokens in a text string using tiktoken."""
        return len(self._encoder.encode(text))

    def _split_sentences(self, text: str) -> list[str]:
        """Split text into sentences on sentence-ending punctuation."""
        raw = re.split(r"(?<=[.!?])\s+", text)
        return [s.strip() for s in raw if s.strip()]

    @abstractmethod
    def chunk(self, pages: list[ParsedPage]) -> list[ChunkResult]:
        """
        Segment a list of parsed pages into structured chunks.

        Args:
            pages: List of ParsedPage objects containing text and metadata.

        Returns:
            A list of ChunkResult objects satisfying Rule 50 metadata contracts.
        """
        ...
