"""Unit tests for chunking adapters — semantic, hierarchical, late (D-11)."""

from __future__ import annotations

import pytest

from app.rag.chunking import (
    Embedder,
    HierarchicalChunker,
    LateChunker,
    SemanticChunker,
)
from app.schemas.document import ParsedPage

ORG_ID = "org-test-123"
TRACE_ID = "test-trace-id"


def _make_page(
    content: str,
    page_number: int = 1,
    source_uri: str = "s3://test-bucket/test-doc.pdf",
) -> ParsedPage:
    return ParsedPage(page_number=page_number, content=content, source_uri=source_uri)


def _meta(page: ParsedPage, org_id: str = ORG_ID) -> dict:
    """Build metadata dict from a ParsedPage for chunker.chunk() calls."""
    return {
        "source_uri": page.source_uri,
        "page_number": page.page_number,
        "organization_id": org_id,
    }


# ──────────────────────────────────────────────────────────────
# Semantic Chunker
# ──────────────────────────────────────────────────────────────


class TestSemanticChunker:
    @pytest.mark.asyncio
    async def test_basic_chunking(self, sample_page: ParsedPage, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder, chunk_size=512)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)
        assert len(results) >= 1
        assert all(r.chunk_strategy == "semantic" for r in results)

    @pytest.mark.asyncio
    async def test_single_sentence(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless.")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        assert len(results) == 1
        assert results[0].chunk_text == "ECS Fargate is serverless."

    @pytest.mark.asyncio
    async def test_empty_page(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page("")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        assert len(results) == 0

    @pytest.mark.asyncio
    async def test_metadata_completeness(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling. "
            "The Unified Score gate is 0.85. Faithfulness blocks at 0.5."
        )
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for r in results:
            assert r.chunk_strategy == "semantic"
            assert r.parent_chunk_id is None
            assert r.chunk_embedding is None
            assert r.full_page_embedding is None
            assert r.page_number == 1
            assert r.source_uri == "s3://test-bucket/test-doc.pdf"
            assert r.organization_id == ORG_ID
            assert r.token_count > 0
            assert r.chunk_id is not None and len(r.chunk_id) > 0

    @pytest.mark.asyncio
    async def test_chunk_index_sequential(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page(
            "Sentence one here. Sentence two here. "
            "Sentence three here. Sentence four here. "
            "Sentence five here. Sentence six here."
        )
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for i, r in enumerate(results):
            assert r.chunk_index == i

    @pytest.mark.asyncio
    async def test_token_count_matches(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for r in results:
            assert r.token_count == chunker.count_tokens(r.chunk_text)


# ──────────────────────────────────────────────────────────────
# Hierarchical Chunker
# ──────────────────────────────────────────────────────────────


class TestHierarchicalChunker:
    @pytest.mark.asyncio
    async def test_basic_chunking(self, sample_page: ParsedPage) -> None:
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)
        assert len(results) >= 1

    @pytest.mark.asyncio
    async def test_parent_ids(self, sample_page: ParsedPage) -> None:
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)
        parents = [r for r in results if r.parent_chunk_id is None]
        children = [r for r in results if r.parent_chunk_id is not None]
        assert len(parents) >= 1
        parent_ids = {p.chunk_id for p in parents}
        for child in children:
            assert child.parent_chunk_id in parent_ids

    @pytest.mark.asyncio
    async def test_chunk_index_sequential(self) -> None:
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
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
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for i, r in enumerate(results):
            assert r.chunk_index == i

    @pytest.mark.asyncio
    async def test_metadata_completeness(self) -> None:
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        page = _make_page(
            "ECS Fargate is serverless. It handles auto-scaling and load balancing. "
            "Task definitions specify container images, CPU allocation, and memory limits. "
            "Each task runs in isolation with its own ENI."
        )
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for r in results:
            assert r.chunk_strategy == "hierarchical"
            assert r.page_number == 1
            assert r.source_uri == "s3://test-bucket/test-doc.pdf"
            assert r.organization_id == ORG_ID
            assert r.token_count > 0
            assert r.chunk_embedding is None
            assert r.full_page_embedding is None
            assert r.chunk_id is not None and len(r.chunk_id) > 0

    @pytest.mark.asyncio
    async def test_small_parent_gets_child(self) -> None:
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        page = _make_page("ECS Fargate is serverless.")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        assert len(results) == 2
        parent = results[0]
        child = results[1]
        assert parent.parent_chunk_id is None
        assert child.parent_chunk_id == parent.chunk_id
        assert child.chunk_text == parent.chunk_text

    @pytest.mark.asyncio
    async def test_empty_page(self) -> None:
        chunker = HierarchicalChunker()
        page = _make_page("")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        assert len(results) == 0


# ──────────────────────────────────────────────────────────────
# Late Chunker
# ──────────────────────────────────────────────────────────────


class TestLateChunker:
    @pytest.mark.asyncio
    async def test_basic_chunking(self, sample_page: ParsedPage, embedder: Embedder) -> None:
        chunker = LateChunker(embedder=embedder, chunk_size=512)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)
        assert len(results) >= 1
        assert all(r.chunk_strategy == "late" for r in results)

    @pytest.mark.asyncio
    async def test_embeddings_are_none(self, embedder: Embedder) -> None:
        """Builder (D-12) populates embeddings — chunker leaves them as None."""
        chunker = LateChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for r in results:
            assert r.chunk_embedding is None
            assert r.full_page_embedding is None

    @pytest.mark.asyncio
    async def test_metadata_completeness(self, embedder: Embedder) -> None:
        chunker = LateChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for r in results:
            assert r.chunk_strategy == "late"
            assert r.parent_chunk_id is None
            assert r.page_number == 1
            assert r.source_uri == "s3://test-bucket/test-doc.pdf"
            assert r.organization_id == ORG_ID
            assert r.token_count > 0
            assert r.chunk_id is not None and len(r.chunk_id) > 0

    @pytest.mark.asyncio
    async def test_empty_page(self, embedder: Embedder) -> None:
        chunker = LateChunker(embedder=embedder)
        page = _make_page("")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        assert len(results) == 0

    @pytest.mark.asyncio
    async def test_token_count_matches(self, embedder: Embedder) -> None:
        chunker = LateChunker(embedder=embedder)
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for r in results:
            assert r.token_count == chunker.count_tokens(r.chunk_text)

    @pytest.mark.asyncio
    async def test_chunk_index_sequential(self, embedder: Embedder) -> None:
        chunker = LateChunker(embedder=embedder)
        page = _make_page(
            "Sentence one. Sentence two. Sentence three. "
            "Sentence four. Sentence five. Sentence six. "
            "Sentence seven. Sentence eight. Sentence nine."
        )
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for i, r in enumerate(results):
            assert r.chunk_index == i


# ──────────────────────────────────────────────────────────────
# Shared — chunk_index sequential
# ──────────────────────────────────────────────────────────────


class TestChunkIndexSequential:
    @pytest.mark.asyncio
    async def test_semantic_sequential(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        page = _make_page(
            "Sentence one. Sentence two. Sentence three. "
            "Sentence four. Sentence five. Sentence six. "
            "Sentence seven. Sentence eight. Sentence nine."
        )
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for i, r in enumerate(results):
            assert r.chunk_index == i

    @pytest.mark.asyncio
    async def test_hierarchical_sequential(self) -> None:
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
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
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        for i, r in enumerate(results):
            assert r.chunk_index == i


# ──────────────────────────────────────────────────────────────
# Shared — page_number and source_uri preserved
# ──────────────────────────────────────────────────────────────


class TestPageNumberPreserved:
    @pytest.mark.asyncio
    async def test_multi_page(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        pages = [
            _make_page("Page one sentence one. Page one sentence two.", page_number=1),
            _make_page("Page two sentence one. Page two sentence two.", page_number=2),
            _make_page("Page three sentence one. Page three sentence two.", page_number=3),
        ]
        results = []
        for page in pages:
            results.extend(await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID))
        page_nums = [r.page_number for r in results]
        assert 1 in page_nums
        assert 2 in page_nums
        assert 3 in page_nums


class TestSourceURIPreserved:
    @pytest.mark.asyncio
    async def test_source_uri(self, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        uri = "supabase://storage/org1/pipeline1/doc.pdf"
        page = _make_page("ECS Fargate is serverless.", source_uri=uri)
        results = await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
        assert all(r.source_uri == uri for r in results)


class TestOrganizationIdPreserved:
    @pytest.mark.asyncio
    async def test_organization_id_all_strategies(self, embedder: Embedder) -> None:
        page = _make_page("ECS Fargate is serverless. It handles auto-scaling.")
        org = "org-prod-abc123"
        meta = _meta(page, org_id=org)

        for chunker in [
            SemanticChunker(embedder=embedder),
            HierarchicalChunker(),
            LateChunker(embedder=embedder),
        ]:
            results = await chunker.chunk(page.content, meta, x_trace_id=TRACE_ID)
            assert all(r.organization_id == org for r in results), (
                f"{chunker.__class__.__name__} did not preserve organization_id"
            )


# ──────────────────────────────────────────────────────────────
# Semantic — token budget
# ──────────────────────────────────────────────────────────────


class TestSemanticTokenBudget:
    @pytest.mark.asyncio
    async def test_token_budget_flush(self, sample_page: ParsedPage, embedder: Embedder) -> None:
        """Even without topic shifts, chunks are split at chunk_size."""
        chunker = SemanticChunker(embedder=embedder, chunk_size=256)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)
        assert len(results) >= 3
        for r in results:
            assert r.token_count <= 256 or len(r.chunk_text.split(". ")) <= 1


# ──────────────────────────────────────────────────────────────
# Hierarchical — parent/child relationship integrity
# ──────────────────────────────────────────────────────────────


class TestHierarchicalRelationship:
    @pytest.mark.asyncio
    async def test_children_contained_in_parent(self, sample_page: ParsedPage) -> None:
        """Each child's text is a substring of its parent's text."""
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)

        parents: dict[str, str] = {r.chunk_id: r.chunk_text for r in results if r.parent_chunk_id is None}
        children = [r for r in results if r.parent_chunk_id is not None]

        for child in children:
            assert child.parent_chunk_id in parents
            assert child.chunk_text in parents[child.parent_chunk_id], (
                f"Child '{child.chunk_text[:80]}' not found in parent"
            )

    @pytest.mark.asyncio
    async def test_parent_id_references_valid_parent(self, sample_page: ParsedPage) -> None:
        """Each child's parent_chunk_id maps to an existing parent's chunk_id."""
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)

        parent_ids = {r.chunk_id for r in results if r.parent_chunk_id is None}
        children = [r for r in results if r.parent_chunk_id is not None]
        for child in children:
            assert child.parent_chunk_id in parent_ids, (
                f"Child references unknown parent_chunk_id: {child.parent_chunk_id}"
            )

    @pytest.mark.asyncio
    async def test_children_have_overlap(self, sample_page: ParsedPage) -> None:
        """Consecutive children from the same parent share common text."""
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)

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

    @pytest.mark.asyncio
    async def test_child_token_range(self, sample_page: ParsedPage) -> None:
        """Non-last children are at most ~148 tokens."""
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)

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
# Hierarchical — chunk_id uniqueness
# ──────────────────────────────────────────────────────────────


class TestChunkIdUniqueness:
    @pytest.mark.asyncio
    async def test_all_chunk_ids_unique(self, sample_page: ParsedPage) -> None:
        """Every ChunkResult across parents and children has a unique chunk_id."""
        chunker = HierarchicalChunker(chunk_size=512, child_chunk_size=128)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)
        ids = [r.chunk_id for r in results]
        assert len(ids) == len(set(ids)), "Duplicate chunk_ids detected"

    @pytest.mark.asyncio
    async def test_semantic_chunk_ids_unique(self, sample_page: ParsedPage, embedder: Embedder) -> None:
        chunker = SemanticChunker(embedder=embedder)
        results = await chunker.chunk(sample_page.content, _meta(sample_page), x_trace_id=TRACE_ID)
        ids = [r.chunk_id for r in results]
        assert len(ids) == len(set(ids)), "Duplicate chunk_ids detected"


# ──────────────────────────────────────────────────────────────
# Missing embedder error handling
# ──────────────────────────────────────────────────────────────


class TestMissingEmbedder:
    @pytest.mark.asyncio
    async def test_semantic_raises_without_embedder(self) -> None:
        """SemanticChunker raises ValueError when embedder is None."""
        chunker = SemanticChunker(embedder=None)  # type: ignore[arg-type]
        page = _make_page("Test content.")
        with pytest.raises(ValueError, match="embedder"):
            await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)

    @pytest.mark.asyncio
    async def test_late_raises_without_embedder(self) -> None:
        """LateChunker raises ValueError when embedder is None."""
        chunker = LateChunker(embedder=None)  # type: ignore[arg-type]
        page = _make_page("Test content.")
        with pytest.raises(ValueError, match="embedder"):
            await chunker.chunk(page.content, _meta(page), x_trace_id=TRACE_ID)
