"""Hierarchical (parent/child) chunker — for documents over 50 pages."""

from __future__ import annotations

from app.schemas.document import ChunkResult, ParsedPage

from .base_chunker import BaseChunker


class HierarchicalChunker(BaseChunker):
    """
    Two-level chunker: large parent chunks for context,
    small child chunks for precise retrieval.
    """

    def __init__(
        self,
        chunk_size: int = 1024,
        child_chunk_size: int = 128,
        child_overlap: int = 32,
        encoding_name: str = "cl100k_base",
    ) -> None:
        super().__init__(encoding_name=encoding_name)
        self.chunk_size = chunk_size
        self.child_chunk_size = child_chunk_size
        self.child_overlap = child_overlap

    def _create_children(
        self,
        parent_text: str,
        parent_id: str,
        page_number: int,
        source_uri: str,
        start_index: int,
    ) -> tuple[list[ChunkResult], int]:
        """
        Create child chunks from a parent text using sentence-aware sliding windows.

        Returns (children, next_chunk_index).
        """
        sentences = self._split_sentences(parent_text)
        children: list[ChunkResult] = []
        chunk_index = start_index

        if not sentences:
            return children, chunk_index

        if len(sentences) == 1:
            token_count = self.count_tokens(sentences[0])
            if token_count <= self.child_chunk_size:
                children.append(
                    ChunkResult(
                        chunk_text=sentences[0],
                        token_count=token_count,
                        chunk_index=chunk_index,
                        page_number=page_number,
                        source_uri=source_uri,
                        chunk_strategy="hierarchical",
                        parent_chunk_id=parent_id,
                    )
                )
                chunk_index += 1
                return children, chunk_index

        i = 0
        while i < len(sentences):
            child_sentences: list[str] = []
            child_tokens = 0

            while i < len(sentences) and child_tokens < self.child_chunk_size:
                sent = sentences[i]
                sent_tokens = self.count_tokens(sent)
                if child_tokens + sent_tokens > self.child_chunk_size and child_sentences:
                    break
                child_sentences.append(sent)
                child_tokens += sent_tokens
                i += 1

            if child_sentences:
                child_text = " ".join(child_sentences)
                child_token_count = self.count_tokens(child_text)
                children.append(
                    ChunkResult(
                        chunk_text=child_text,
                        token_count=child_token_count,
                        chunk_index=chunk_index,
                        page_number=page_number,
                        source_uri=source_uri,
                        chunk_strategy="hierarchical",
                        parent_chunk_id=parent_id,
                    )
                )
                chunk_index += 1

                overlap_sentences: list[str] = []
                overlap_tokens = 0
                for s in reversed(child_sentences):
                    t = self.count_tokens(s)
                    if overlap_tokens + t <= self.child_overlap:
                        overlap_sentences.insert(0, s)
                        overlap_tokens += t
                    else:
                        break
                if len(overlap_sentences) < len(child_sentences):
                    i -= len(overlap_sentences)

        return children, chunk_index

    def chunk(self, pages: list[ParsedPage]) -> list[ChunkResult]:
        """
        Segment pages into hierarchical parent/child chunks.

        Pass 1: accumulate sentences into parent chunks (~1024 tokens).
        Pass 2: for each parent, create child chunks (~128 tokens, ~32 overlap).
        """
        results: list[ChunkResult] = []
        chunk_index = 0

        for page in pages:
            sentences = self._split_sentences(page.content)
            if not sentences:
                continue

            buffer: list[str] = []
            buffer_tokens = 0

            for sent in sentences:
                sent_tokens = self.count_tokens(sent)

                if buffer and buffer_tokens + sent_tokens > self.chunk_size:
                    parent_text = " ".join(buffer)
                    parent_token_count = self.count_tokens(parent_text)
                    parent_id = f"parent_{chunk_index}"

                    results.append(
                        ChunkResult(
                            chunk_text=parent_text,
                            token_count=parent_token_count,
                            chunk_index=chunk_index,
                            page_number=page.page_number,
                            source_uri=page.source_uri,
                            chunk_strategy="hierarchical",
                            parent_chunk_id=None,
                        )
                    )
                    chunk_index += 1

                    children, chunk_index = self._create_children(
                        parent_text=parent_text,
                        parent_id=parent_id,
                        page_number=page.page_number,
                        source_uri=page.source_uri,
                        start_index=chunk_index,
                    )
                    results.extend(children)

                    buffer = [sent]
                    buffer_tokens = sent_tokens
                else:
                    buffer.append(sent)
                    buffer_tokens += sent_tokens

            if buffer:
                parent_text = " ".join(buffer)
                parent_token_count = self.count_tokens(parent_text)
                parent_id = f"parent_{chunk_index}"

                results.append(
                    ChunkResult(
                        chunk_text=parent_text,
                        token_count=parent_token_count,
                        chunk_index=chunk_index,
                        page_number=page.page_number,
                        source_uri=page.source_uri,
                        chunk_strategy="hierarchical",
                        parent_chunk_id=None,
                    )
                )
                chunk_index += 1

                children, chunk_index = self._create_children(
                    parent_text=parent_text,
                    parent_id=parent_id,
                    page_number=page.page_number,
                    source_uri=page.source_uri,
                    start_index=chunk_index,
                )
                results.extend(children)

        return results
