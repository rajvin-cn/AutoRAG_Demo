"""Late chunker — embed full document first, then chunk with context-aware vectors."""

from __future__ import annotations

from app.schemas.document import ChunkResult, ParsedPage

from .base_chunker import BaseChunker, Embedder


class LateChunker(BaseChunker):
    """
    Embeds the full page first, then splits into sentence-boundary chunks.
    Each chunk carries both its own embedding and the full-page embedding
    for context-aware retrieval fusion.
    """

    def __init__(
        self,
        embedder: Embedder,
        chunk_size: int = 512,
        encoding_name: str = "cl100k_base",
    ) -> None:
        super().__init__(encoding_name=encoding_name, embedder=embedder)
        self.chunk_size = chunk_size

    def _embed_full_page(self, text: str) -> list[float]:
        """
        Embed the full page text. If it exceeds ~2048 tokens, split into
        sub-pages, embed each, and average the vectors.
        """
        if self._embedder is None:
            raise ValueError("LateChunker requires an embedder")

        if self.count_tokens(text) <= 2048:
            return self._embedder.embed([text])[0]

        sentences = self._split_sentences(text)
        sub_pages: list[str] = []
        buffer: list[str] = []
        buffer_tokens = 0

        for sent in sentences:
            sent_tokens = self.count_tokens(sent)
            if buffer_tokens + sent_tokens > 2048 and buffer:
                sub_pages.append(" ".join(buffer))
                buffer = [sent]
                buffer_tokens = sent_tokens
            else:
                buffer.append(sent)
                buffer_tokens += sent_tokens

        if buffer:
            sub_pages.append(" ".join(buffer))

        vecs = self._embedder.embed(sub_pages)
        dim = len(vecs[0])
        return [sum(v[i] for v in vecs) / len(vecs) for i in range(dim)]

    def chunk(self, pages: list[ParsedPage]) -> list[ChunkResult]:
        """
        Segment pages into context-aware chunks.

        1. Embed full page once (carries full-document context).
        2. Split into sentence-boundary chunks capped at chunk_size tokens.
        3. Embed each chunk separately.
        4. Return both vectors on each ChunkResult.
        """
        if self._embedder is None:
            raise ValueError("LateChunker requires an embedder")

        results: list[ChunkResult] = []
        chunk_index = 0

        for page in pages:
            sentences = self._split_sentences(page.content)
            if not sentences:
                continue

            full_page_vec = self._embed_full_page(page.content)

            if len(sentences) == 1:
                chunk_text = sentences[0]
                chunk_token_count = self.count_tokens(chunk_text)
                chunk_vec = self._embedder.embed([chunk_text])[0]
                results.append(
                    ChunkResult(
                        chunk_text=chunk_text,
                        token_count=chunk_token_count,
                        chunk_index=chunk_index,
                        page_number=page.page_number,
                        source_uri=page.source_uri,
                        chunk_strategy="late",
                        parent_chunk_id=None,
                        chunk_embedding=chunk_vec,
                        full_page_embedding=full_page_vec,
                    )
                )
                chunk_index += 1
                continue

            buffer: list[str] = []
            buffer_tokens = 0

            for sent in sentences:
                sent_tokens = self.count_tokens(sent)

                if buffer and buffer_tokens + sent_tokens > self.chunk_size:
                    chunk_text = " ".join(buffer)
                    chunk_token_count = self.count_tokens(chunk_text)
                    chunk_vec = self._embedder.embed([chunk_text])[0]
                    results.append(
                        ChunkResult(
                            chunk_text=chunk_text,
                            token_count=chunk_token_count,
                            chunk_index=chunk_index,
                            page_number=page.page_number,
                            source_uri=page.source_uri,
                            chunk_strategy="late",
                            parent_chunk_id=None,
                            chunk_embedding=chunk_vec,
                            full_page_embedding=full_page_vec,
                        )
                    )
                    chunk_index += 1

                    buffer = [sent]
                    buffer_tokens = sent_tokens
                else:
                    buffer.append(sent)
                    buffer_tokens += sent_tokens

            if buffer:
                chunk_text = " ".join(buffer)
                chunk_token_count = self.count_tokens(chunk_text)
                chunk_vec = self._embedder.embed([chunk_text])[0]
                results.append(
                    ChunkResult(
                        chunk_text=chunk_text,
                        token_count=chunk_token_count,
                        chunk_index=chunk_index,
                        page_number=page.page_number,
                        source_uri=page.source_uri,
                        chunk_strategy="late",
                        parent_chunk_id=None,
                        chunk_embedding=chunk_vec,
                        full_page_embedding=full_page_vec,
                    )
                )
                chunk_index += 1

        return results
