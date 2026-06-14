"""Semantic chunker — splits at sentence boundary transitions using embedding similarity."""

from __future__ import annotations

import numpy as np
from numpy.linalg import norm

from app.schemas.document import ChunkResult, ParsedPage

from .base_chunker import BaseChunker, Embedder


class SemanticChunker(BaseChunker):
    """
    Sentence-boundary aware chunker that detects topic shifts via
    embedding similarity drops (buffer-centroid approach).
    """

    def __init__(
        self,
        embedder: Embedder,
        chunk_size: int = 512,
        similarity_threshold: float = 0.5,
        encoding_name: str = "cl100k_base",
    ) -> None:
        super().__init__(encoding_name=encoding_name, embedder=embedder)
        self.chunk_size = chunk_size
        self.similarity_threshold = similarity_threshold

    def _cosine_similarity(self, a: list[float], b: list[float]) -> float:
        """Compute cosine similarity between two vectors."""
        a_arr = np.array(a, dtype=np.float64)
        b_arr = np.array(b, dtype=np.float64)
        dot = float(np.dot(a_arr, b_arr))
        norm_a = float(norm(a_arr))
        norm_b = float(norm(b_arr))
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return dot / (norm_a * norm_b)

    def _compute_centroid(self, vectors: list[list[float]]) -> list[float]:
        """Compute the mean vector of a list of embedding vectors."""
        arr = np.array(vectors, dtype=np.float64)
        return list(np.mean(arr, axis=0))

    def chunk(self, pages: list[ParsedPage]) -> list[ChunkResult]:
        """
        Segment pages into semantically coherent chunks.

        Uses buffer-centroid approach: each new sentence is compared against
        the running centroid of the current buffer. A topic shift (cosine
        similarity below threshold) or token budget overflow triggers a flush.
        """
        if self._embedder is None:
            raise ValueError("SemanticChunker requires an embedder")

        results: list[ChunkResult] = []
        chunk_index = 0

        for page in pages:
            sentences = self._split_sentences(page.content)
            if not sentences:
                continue

            if len(sentences) == 1:
                text = sentences[0]
                token_count = self.count_tokens(text)
                results.append(
                    ChunkResult(
                        chunk_text=text,
                        token_count=token_count,
                        chunk_index=chunk_index,
                        page_number=page.page_number,
                        source_uri=page.source_uri,
                        chunk_strategy="semantic",
                        parent_chunk_id=None,
                    )
                )
                chunk_index += 1
                continue

            vecs = self._embedder.embed(sentences)

            buffer: list[str] = [sentences[0]]
            buffer_vectors: list[list[float]] = [vecs[0]]
            centroid = list(vecs[0])
            buffer_tokens = self.count_tokens(sentences[0])

            for i in range(1, len(sentences)):
                sent = sentences[i]
                sent_tokens = self.count_tokens(sent)

                if (buffer_tokens + sent_tokens > self.chunk_size
                        or self._cosine_similarity(vecs[i], centroid) < self.similarity_threshold):
                    chunk_text = " ".join(buffer)
                    chunk_token_count = self.count_tokens(chunk_text)
                    results.append(
                        ChunkResult(
                            chunk_text=chunk_text,
                            token_count=chunk_token_count,
                            chunk_index=chunk_index,
                            page_number=page.page_number,
                            source_uri=page.source_uri,
                            chunk_strategy="semantic",
                            parent_chunk_id=None,
                        )
                    )
                    chunk_index += 1

                    buffer = [sent]
                    buffer_vectors = [vecs[i]]
                    centroid = list(vecs[i])
                    buffer_tokens = sent_tokens
                else:
                    buffer.append(sent)
                    buffer_vectors.append(vecs[i])
                    centroid = self._compute_centroid(buffer_vectors)
                    buffer_tokens += sent_tokens

            if buffer:
                chunk_text = " ".join(buffer)
                chunk_token_count = self.count_tokens(chunk_text)
                results.append(
                    ChunkResult(
                        chunk_text=chunk_text,
                        token_count=chunk_token_count,
                        chunk_index=chunk_index,
                        page_number=page.page_number,
                        source_uri=page.source_uri,
                        chunk_strategy="semantic",
                        parent_chunk_id=None,
                    )
                )
                chunk_index += 1

        return results
