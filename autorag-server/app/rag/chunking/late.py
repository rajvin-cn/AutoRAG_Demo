"""Late chunker — embedding-aware boundary detection for cross-reference documents."""

from __future__ import annotations

import uuid

import numpy as np
from numpy.linalg import norm

from app.schemas.document import ChunkResult

from .base import BaseChunker, Embedder


class LateChunker(BaseChunker):
    """Embedding-aware chunker that splits at embedding boundary shifts.

    Splits text at points where cosine similarity between adjacent sentence
    embeddings drops below the threshold — same boundary detection as
    SemanticChunker, but labelled as "late" strategy and best suited for
    technical documents where meaning spans paragraphs (legal, financial,
    API references, code documentation).

    chunk_embedding and full_page_embedding are NOT populated here.
    Those are the Builder agent's responsibility (D-12) via Gemini Embedding 2.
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
        a_arr = np.array(a, dtype=np.float64)
        b_arr = np.array(b, dtype=np.float64)
        dot = float(np.dot(a_arr, b_arr))
        norm_a = float(norm(a_arr))
        norm_b = float(norm(b_arr))
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return dot / (norm_a * norm_b)

    def _compute_centroid(self, vectors: list[list[float]]) -> list[float]:
        arr = np.array(vectors, dtype=np.float64)
        return list(np.mean(arr, axis=0))

    async def chunk(
        self,
        text: str,
        metadata: dict,
        x_trace_id: str,
    ) -> list[ChunkResult]:
        """Segment a single page using embedding boundary shift detection.

        Uses sentence embeddings to detect topic shifts (same as SemanticChunker).
        chunk_embedding and full_page_embedding are left as None — Builder populates them.
        """
        if self._embedder is None:
            raise ValueError("LateChunker requires an embedder")

        source_uri: str = metadata["source_uri"]
        page_number: int = metadata["page_number"]
        organization_id: str = metadata["organization_id"]

        start = self._start_timer()
        sentences = self._split_sentences(text)
        results: list[ChunkResult] = []
        chunk_index = 0

        if not sentences:
            return results

        if len(sentences) == 1:
            results.append(
                ChunkResult(
                    chunk_id=str(uuid.uuid4()),
                    chunk_text=sentences[0],
                    token_count=self.count_tokens(sentences[0]),
                    chunk_index=chunk_index,
                    page_number=page_number,
                    source_uri=source_uri,
                    organization_id=organization_id,
                    chunk_strategy="late",
                    parent_chunk_id=None,
                    chunk_embedding=None,
                    full_page_embedding=None,
                )
            )
            self._log_timing("late", 1, results[0].token_count, self._elapsed_ms(start), x_trace_id)
            return results

        vecs = [await self._embedder.embed(s, x_trace_id) for s in sentences]

        buffer: list[str] = [sentences[0]]
        buffer_vectors: list[list[float]] = [vecs[0]]
        centroid = list(vecs[0])
        buffer_tokens = self.count_tokens(sentences[0])

        for i in range(1, len(sentences)):
            sent = sentences[i]
            sent_tokens = self.count_tokens(sent)
            budget_exceeded = buffer_tokens + sent_tokens > self.chunk_size
            topic_shift = self._cosine_similarity(vecs[i], centroid) < self.similarity_threshold

            if budget_exceeded or topic_shift:
                chunk_text = " ".join(buffer)
                results.append(
                    ChunkResult(
                        chunk_id=str(uuid.uuid4()),
                        chunk_text=chunk_text,
                        token_count=self.count_tokens(chunk_text),
                        chunk_index=chunk_index,
                        page_number=page_number,
                        source_uri=source_uri,
                        organization_id=organization_id,
                        chunk_strategy="late",
                        parent_chunk_id=None,
                        chunk_embedding=None,
                        full_page_embedding=None,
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
            results.append(
                ChunkResult(
                    chunk_id=str(uuid.uuid4()),
                    chunk_text=chunk_text,
                    token_count=self.count_tokens(chunk_text),
                    chunk_index=chunk_index,
                    page_number=page_number,
                    source_uri=source_uri,
                    organization_id=organization_id,
                    chunk_strategy="late",
                    parent_chunk_id=None,
                    chunk_embedding=None,
                    full_page_embedding=None,
                )
            )

        total_tokens = sum(r.token_count for r in results)
        self._log_timing("late", len(results), total_tokens, self._elapsed_ms(start), x_trace_id)
        return results
