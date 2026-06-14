"""Unit tests for chunking adapters — semantic, hierarchical, late."""

from __future__ import annotations

import pytest

from app.schemas.document import ParsedPage
from app.services.chunking import (
    HierarchicalChunker,
    LateChunker,
    SemanticChunker,
)


class MockEmbedder:
    """Deterministic mock embedder — returns unique 768-dim vectors per text."""

    def embed(self, texts: list[str]) -> list[list[float]]:
        vectors = []
        for i, text in enumerate(texts):
            seed = abs(hash(text)) % 1000
            base = (seed + i) / 1000.0 + 0.01
            vectors.append([base] * 768)
        return vectors


def _make_page(content: str, page_number: int = 1, source_uri: str = "s3://test-bucket/test-doc.pdf") -> ParsedPage:
    return ParsedPage(
        page_number=page_number,
        content=content,
        source_uri=source_uri,
    )


# ──────────────────────────────────────────────────────────────
# Semantic Chunker
# ──────────────────────────────────────────────────────────────


class TestSemanticChunker:
    def test_basic_chunking(self, sample_page: ParsedPage) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder, chunk_size=512)
        results = chunker.chunk([sample_page])
        assert len(results) >= 1
        assert all(r.chunk_strategy == "semantic" for r in results)

    def test_single_sentence(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless.")
        results = chunker.chunk([page])
        assert len(results) == 1
        assert results[0].chunk_text == "ECS Fargate is serverless."

    def test_empty_page(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page("")
        results = chunker.chunk([page])
        assert len(results) == 0

    def test_metadata_completeness(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling. "
            "The Unified Score gate is 0.85. Faithfulness blocks at 0.5."
        )
        results = chunker.chunk([page])
        for r in results:
            assert r.chunk_strategy == "semantic"
            assert r.parent_chunk_id is None
            assert r.chunk_embedding is None
            assert r.full_page_embedding is None
            assert r.page_number == 1
            assert r.source_uri == "s3://test-bucket/test-doc.pdf"
            assert r.token_count > 0

    def test_chunk_index_sequential(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page(
            "Sentence one here. Sentence two here. "
            "Sentence three here. Sentence four here. "
            "Sentence five here. Sentence six here."
        )
        results = chunker.chunk([page])
        for i, r in enumerate(results):
            assert r.chunk_index == i

    def test_token_count_matches(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = chunker.chunk([page])
        for r in results:
            assert r.token_count == chunker.count_tokens(r.chunk_text)


# ──────────────────────────────────────────────────────────────
# Hierarchical Chunker
# ──────────────────────────────────────────────────────────────


class TestHierarchicalChunker:
    def test_basic_chunking(self, sample_page: ParsedPage) -> None:
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        results = chunker.chunk([sample_page])
        assert len(results) >= 1

    def test_parent_ids(self, sample_page: ParsedPage) -> None:
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        results = chunker.chunk([sample_page])
        parents = [r for r in results if r.parent_chunk_id is None]
        children = [r for r in results if r.parent_chunk_id is not None]
        assert len(parents) >= 1
        for c in children:
            assert c.parent_chunk_id is not None
            assert c.parent_chunk_id.startswith("parent_")

    def test_chunk_index_sequential(self) -> None:
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        page = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling and load balancing. "
            "Task definitions specify container images, CPU allocation, and memory limits. "
            "Each task runs in isolation with its own ENI. "
            "Service auto-scaling uses CPU metrics. "
            "Scale-out triggers when CPU exceeds 70 percent. "
            "Scale-in occurs after 5 minutes of cool-down. "
            "Target tracking maintains desired metrics. "
            "Step scaling applies predefined adjustments. "
            "Scheduled scaling follows time-based rules."
        )
        results = chunker.chunk([page])
        for i, r in enumerate(results):
            assert r.chunk_index == i

    def test_metadata_completeness(self) -> None:
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        page = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling and load balancing. "
            "Task definitions specify container images, CPU allocation, and memory limits. "
            "Each task runs in isolation with its own ENI."
        )
        results = chunker.chunk([page])
        for r in results:
            assert r.chunk_strategy == "hierarchical"
            assert r.page_number == 1
            assert r.source_uri == "s3://test-bucket/test-doc.pdf"
            assert r.token_count > 0
            assert r.chunk_embedding is None
            assert r.full_page_embedding is None

    def test_small_parent_no_children(self) -> None:
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        page = _make_page("ECS Fargate is serverless.")
        results = chunker.chunk([page])
        assert len(results) == 1
        assert results[0].parent_chunk_id is None

    def test_empty_page(self) -> None:
        chunker = HierarchicalChunker()
        page = _make_page("")
        results = chunker.chunk([page])
        assert len(results) == 0


# ──────────────────────────────────────────────────────────────
# Late Chunker
# ──────────────────────────────────────────────────────────────


class TestLateChunker:
    def test_basic_chunking(self, sample_page: ParsedPage) -> None:
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder, chunk_size=512)
        results = chunker.chunk([sample_page])
        assert len(results) >= 1
        assert all(r.chunk_strategy == "late" for r in results)

    def test_full_page_embedding_same(self) -> None:
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        page = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling. "
            "The Unified Score gate is 0.85. Faithfulness blocks at 0.5."
        )
        results = chunker.chunk([page])
        if len(results) > 1:
            first_vec = results[0].full_page_embedding
            for r in results[1:]:
                assert r.full_page_embedding == first_vec

    def test_chunk_embedding_populated(self) -> None:
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = chunker.chunk([page])
        for r in results:
            assert r.chunk_embedding is not None
            assert r.full_page_embedding is not None
            assert len(r.chunk_embedding) == 768
            assert len(r.full_page_embedding) == 768

    def test_metadata_completeness(self) -> None:
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = chunker.chunk([page])
        for r in results:
            assert r.chunk_strategy == "late"
            assert r.parent_chunk_id is None
            assert r.page_number == 1
            assert r.source_uri == "s3://test-bucket/test-doc.pdf"
            assert r.token_count > 0

    def test_empty_page(self) -> None:
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        page = _make_page("")
        results = chunker.chunk([page])
        assert len(results) == 0

    def test_token_count_matches(self) -> None:
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = chunker.chunk([page])
        for r in results:
            assert r.token_count == chunker.count_tokens(r.chunk_text)


# ──────────────────────────────────────────────────────────────
# Shared tests
# ──────────────────────────────────────────────────────────────


class TestChunkIndexSequential:
    def test_semantic_sequential(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page(
            "Sentence one. Sentence two. Sentence three. "
            "Sentence four. Sentence five. Sentence six. "
            "Sentence seven. Sentence eight. Sentence nine."
        )
        results = chunker.chunk([page])
        for i, r in enumerate(results):
            assert r.chunk_index == i

    def test_hierarchical_sequential(self) -> None:
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        page = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling and load balancing. "
            "Task definitions specify container images, CPU allocation, and memory limits. "
            "Each task runs in isolation with its own ENI. "
            "Service auto-scaling uses CPU metrics. "
            "Scale-out triggers when CPU exceeds 70 percent. "
            "Scale-in occurs after 5 minutes of cool-down. "
            "Target tracking maintains desired metrics. "
            "Step scaling applies predefined adjustments. "
            "Scheduled scaling follows time-based rules."
        )
        results = chunker.chunk([page])
        for i, r in enumerate(results):
            assert r.chunk_index == i

    def test_late_sequential(self) -> None:
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        page = _make_page(
            "Sentence one. Sentence two. Sentence three. "
            "Sentence four. Sentence five. Sentence six. "
            "Sentence seven. Sentence eight. Sentence nine."
        )
        results = chunker.chunk([page])
        for i, r in enumerate(results):
            assert r.chunk_index == i


class TestPageNumberPreserved:
    def test_multi_page(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        pages = [
            _make_page("Page one sentence one. Page one sentence two.", page_number=1),
            _make_page("Page two sentence one. Page two sentence two.", page_number=2),
            _make_page("Page three sentence one. Page three sentence two.", page_number=3),
        ]
        results = chunker.chunk(pages)
        page_nums = [r.page_number for r in results]
        assert 1 in page_nums
        assert 2 in page_nums
        assert 3 in page_nums


class TestSourceURIPreserved:
    def test_source_uri(self) -> None:
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder)
        uri = "supabase://storage/org1/pipeline1/doc.pdf"
        page = _make_page("ECS Fargate is serverless.", source_uri=uri)
        results = chunker.chunk([page])
        assert all(r.source_uri == uri for r in results)


# ──────────────────────────────────────────────────────────────
# Semantic — token budget
# ──────────────────────────────────────────────────────────────


class TestSemanticTokenBudget:
    def test_token_budget_flush(self, sample_page: ParsedPage) -> None:
        """Even without topic shifts, chunks are split at chunk_size."""
        embedder = MockEmbedder()
        chunker = SemanticChunker(embedder=embedder, chunk_size=256)
        results = chunker.chunk([sample_page])
        assert len(results) >= 3
        for r in results:
            assert r.token_count <= 256 or len(r.chunk_text.split(". ")) <= 1


# ──────────────────────────────────────────────────────────────
# Hierarchical — parent/child relationship integrity
# ──────────────────────────────────────────────────────────────


class TestHierarchicalRelationship:
    def test_children_contained_in_parent(self, sample_page: ParsedPage) -> None:
        """Each child's text is a substring of its parent's text."""
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        results = chunker.chunk([sample_page])

        parents: dict[int, str] = {}
        for r in results:
            if r.parent_chunk_id is None and r.chunk_index is not None:
                parents[r.chunk_index] = r.chunk_text

        children = [r for r in results if r.parent_chunk_id is not None]
        for child in children:
            assert child.parent_chunk_id is not None
            parent_idx = int(child.parent_chunk_id.split("_")[1])
            assert parent_idx in parents
            parent_text = parents[parent_idx]
            assert child.chunk_text in parent_text, (
                f"Child '{child.chunk_text[:80]}...' not in parent {parent_idx}"
            )

    def test_parent_id_references_valid_parent(self, sample_page: ParsedPage) -> None:
        """Each child's parent_chunk_id maps to an existing parent."""
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        results = chunker.chunk([sample_page])

        parent_indices = {
            r.chunk_index for r in results if r.parent_chunk_id is None
        }
        children = [r for r in results if r.parent_chunk_id is not None]
        for child in children:
            assert child.parent_chunk_id is not None
            ref_idx = int(child.parent_chunk_id.split("_")[1])
            assert ref_idx in parent_indices, (
                f"Child references parent_{ref_idx} which does not exist"
            )

    def test_children_have_overlap(self, sample_page: ParsedPage) -> None:
        """Consecutive children from the same parent share common text."""
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        results = chunker.chunk([sample_page])

        children_by_parent: dict[str, list] = {}
        for r in results:
            if r.parent_chunk_id is not None:
                children_by_parent.setdefault(r.parent_chunk_id, []).append(r)

        for parent_id, children_list in children_by_parent.items():
            children_list.sort(key=lambda c: c.chunk_index)
            for i in range(1, len(children_list)):
                prev_text = children_list[i - 1].chunk_text
                cur_text = children_list[i].chunk_text
                prev_sentences = set(prev_text.split(". "))
                cur_sentences = set(cur_text.split(". "))
                common = prev_sentences & cur_sentences
                if not common:
                    prev_last = prev_text.rsplit(". ", 1)[-1].strip(".")
                    assert prev_last in cur_text, (
                        f"No overlap between children "
                        f"{children_list[i-1].chunk_index} and "
                        f"{children_list[i].chunk_index} of {parent_id}"
                    )

    def test_child_token_range(self, sample_page: ParsedPage) -> None:
        """Children are at most ~148 tokens (except last child per parent)."""
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        results = chunker.chunk([sample_page])

        children_by_parent: dict[str, list] = {}
        for r in results:
            if r.parent_chunk_id is not None:
                children_by_parent.setdefault(r.parent_chunk_id, []).append(r)

        for parent_id, children_list in children_by_parent.items():
            children_list.sort(key=lambda c: c.chunk_index)
            for i, child in enumerate(children_list):
                is_last = (i == len(children_list) - 1)
                if not is_last:
                    assert child.token_count <= 148, (
                        f"Child {child.chunk_index} token_count={child.token_count} "
                        f"exceeds 148 for {parent_id}"
                    )


# ──────────────────────────────────────────────────────────────
# Hierarchical — multi-page parent ID uniqueness
# ──────────────────────────────────────────────────────────────


class TestMultiPageParentIds:
    def test_multi_page_parent_ids_unique(self) -> None:
        """Across two pages, parent IDs are unique and children reference correctly."""
        chunker = HierarchicalChunker(chunk_size=1024, child_chunk_size=128)
        page1 = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling and load balancing. "
            "Task definitions specify container images, CPU allocation, and memory limits. "
            "Each task runs in isolation with its own ENI. "
            "Service auto-scaling uses CPU metrics. "
            "Scale-out triggers when CPU exceeds 70 percent. "
            "Scale-in occurs after 5 minutes of cool-down. "
            "Target tracking maintains desired metrics. "
            "Step scaling applies predefined adjustments. "
            "Scheduled scaling follows time-based rules.",
            page_number=1,
        )
        page2 = _make_page(
            "The Unified Score combines five weighted components. "
            "Retrieval quality contributes 0.25 to the score. "
            "Answer quality adds 0.35 weight to the total. "
            "Faithfulness is weighted at 0.25. "
            "Latency penalty subtracts 0.10 from the final value. "
            "Cost penalty subtracts 0.05 from the composite score. "
            "The hard block at 0.5 faithfulness is non-bypassable.",
            page_number=2,
        )
        results = chunker.chunk([page1, page2])

        parent_ids = {r.parent_chunk_id for r in results if r.parent_chunk_id is None}
        child_parent_refs = {r.parent_chunk_id for r in results if r.parent_chunk_id is not None}

        assert None in parent_ids or any(r.parent_chunk_id is None for r in results)
        for ref in child_parent_refs:
            assert ref is not None
            ref_idx = int(ref.split("_")[1])
            matching_parent = [
                r for r in results
                if r.parent_chunk_id is None and r.chunk_index == ref_idx
            ]
            assert len(matching_parent) == 1, (
                f"Child references parent at index {ref_idx} which was not found"
            )


# ──────────────────────────────────────────────────────────────
# Late — embedding integrity
# ──────────────────────────────────────────────────────────────


class TestLateEmbeddingIntegrity:
    def test_chunk_embeddings_are_unique(self, sample_page: ParsedPage) -> None:
        """Each chunk has a distinct chunk_embedding."""
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        results = chunker.chunk([sample_page])
        if len(results) > 1:
            chunk_vecs = [tuple(r.chunk_embedding) for r in results]  # type: ignore[arg-type]
            assert len(set(chunk_vecs)) == len(chunk_vecs), (
                "Chunk embeddings are not unique"
            )

    def test_full_page_embedding_differs_across_pages(self) -> None:
        """Different pages produce different full_page_embedding."""
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        page1 = _make_page("ECS Fargate is serverless. It handles auto-scaling.", page_number=1)
        page2 = _make_page("The Unified Score gate is 0.85. Faithfulness blocks at 0.5.", page_number=2)
        results = chunker.chunk([page1, page2])

        page1_vecs = [r.full_page_embedding for r in results if r.page_number == 1]
        page2_vecs = [r.full_page_embedding for r in results if r.page_number == 2]

        assert page1_vecs
        assert page2_vecs
        assert page1_vecs[0] != page2_vecs[0], (
            "full_page_embedding should differ between pages"
        )

    def test_chunk_text_is_subset_of_page(self, sample_page: ParsedPage) -> None:
        """Each chunk's sentences all appear in the original page content."""
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        results = chunker.chunk([sample_page])
        for r in results:
            chunk_sentences = r.chunk_text.split(". ")
            for sent in chunk_sentences:
                clean = sent.strip()
                if clean:
                    assert clean in sample_page.content, (
                        f"Chunk sentence not found in page: {clean[:80]}..."
                    )

    def test_late_sub_page_fallback(self, sample_page: ParsedPage) -> None:
        """Embedding fallback for long pages produces valid 768-dim vectors."""
        embedder = MockEmbedder()
        chunker = LateChunker(embedder=embedder)
        results = chunker.chunk([sample_page])
        for r in results:
            assert r.full_page_embedding is not None
            assert r.chunk_embedding is not None
            assert len(r.full_page_embedding) == 768
            assert len(r.chunk_embedding) == 768


# ──────────────────────────────────────────────────────────────
# Missing embedder error handling
# ──────────────────────────────────────────────────────────────


class TestMissingEmbedder:
    def test_semantic_raises_without_embedder(self) -> None:
        """SemanticChunker raises ValueError when embedder is None."""
        with pytest.raises(ValueError, match="embedder"):
            chunker = SemanticChunker(embedder=None)  # type: ignore[arg-type]
            chunker.chunk([_make_page("Test content.")])

    def test_late_raises_without_embedder(self) -> None:
        """LateChunker raises ValueError when embedder is None."""
        with pytest.raises(ValueError, match="embedder"):
            chunker = LateChunker(embedder=None)  # type: ignore[arg-type]
            chunker.chunk([_make_page("Test content.")])
