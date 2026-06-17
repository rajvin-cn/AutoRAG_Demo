# 🚀 Starter Kit — Team 6

**Team:** Team 6
**Lead:** Sohail Sheikh
**Members:** Raj K, Mayuesh

**Phase:** D
**Sprint:** Sprint 2 (D-10, D-11) → Sprint 3 (D-13)

**Updated:** 18-Jun-2026

**Prepared By:** Mahesh Kumar

**Dashboard:** `project_docs/7_Tasks/autorag-task-tracker.html`

**Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. Team Overview
2. Quick Start
3. Team Ownership
4. Sprint Tasks
5. Dependencies
6. Architecture Overview
7. Rules & Governance
8. Environment Setup
9. Testing & PR Checklist
10. Definition of Done
11. Common Mistakes
12. Escalation Matrix

---

# 1. 👨‍💻 Team Overview

## Team Members

| Name | Role | Responsibility |
|------|------|---------------|
| Sohail Sheikh | Lead | Vector Client + Hybrid Search |
| Raj K | Engineer | SemanticChunker + HierarchicalChunker |
| Mayuesh | Engineer | Hybrid Search + RRF fusion |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Sprint 2 + Sprint 3
  D-10  ⏳ Vector Client / VectorService (Sprint 2)
  D-11  ⏳ SemanticChunker + HierarchicalChunker (Sprint 2)
  D-13  🔜 Hybrid Search / RRF (Sprint 3)
Phase E  ⏳ Future
Phase F  ⏳ Future
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
D-10 is your immediate task.
Branch: feature/vector-client

D-11 (chunking) can run in parallel by a second team member.
Branch: feature/chunking-adapters

D-13 (Hybrid Search) depends on D-10 + D-12 (Gemini Embeddings).
Wait for both before starting D-13.
```

---

### Read These Files First

```
.claude/rules/50-rag-system.md
.claude/rules/30-database-postgres.md
.claude/docs/DB_SCHEMA.md
.claude/docs/GRAPH_STATE.md
autorag-server/app/core/state.py   (after D-7 merges)
```

---

### Your Important Folders

```
autorag-server/
├── app/
│   ├── services/
│   │   ├── vector_service.py      ⭐ (D-10)
│   │   └── search_service.py      ⭐ (D-13)
│   ├── rag/
│   │   └── chunking/
│   │       ├── base.py            ⭐ (D-11 ABC)
│   │       ├── semantic.py        ⭐ (D-11)
│   │       └── hierarchical.py   ⭐ (D-11)
│   └── graph/nodes/
│       └── builder.py             ⭐ (wires chunking + vector)
└── tests/
```

---

# 3. 🎯 Team Ownership

## You OWN

```
VectorService (Supabase pgvector client)
BaseChunker ABC
SemanticChunker
HierarchicalChunker
Hybrid Search (Dense + BM25 + RRF)
Builder node integration
```

---

## You DO NOT OWN

```
❌ LateChunker (Team 8 D-11)
❌ Cohere Reranker (Team 8 D-14)
❌ Gemini Embeddings (Team 5 D-12)
❌ Supabase Storage upload (Team 5 D-5)
❌ PII Masking (Team 7 D-6)
❌ Evaluation / Unified Score (Team 2)
```

---

# 4. Sprint Tasks

---

## D-10 — Vector Client (VectorService)

### Branch

```
feature/vector-client
```

### Objective

Build the Supabase pgvector client used by all agents. Handles per-pipeline table creation, chunk upsert, and similarity search.

### Table Naming (FROZEN CONTRACT)

```
autorag_{pipeline_id}_{version}

Examples:
  autorag_abc123_v1
  autorag_abc123_v2    ← new version, never mutate v1
```

### Key Methods

```python
# autorag-server/app/services/vector_service.py

class VectorService:
    async def create_table(
        self, pipeline_id: str, version: str
    ) -> None:
        """Create pgvector table for pipeline version."""

    async def upsert_chunks(
        self,
        pipeline_id: str,
        version: str,
        chunks: list[dict],
    ) -> None:
        """Upsert chunks with embeddings into pipeline table.
        Each chunk must have: text, embedding, source_uri,
        chunk_strategy, page_number, organization_id.
        """

    async def similarity_search(
        self,
        pipeline_id: str,
        version: str,
        query_embedding: list[float],
        top_k: int = 5,
    ) -> list[dict]:
        """Cosine similarity search. Returns top_k chunks."""
```

### Required Chunk Metadata (Rule 50)

```
source_uri       ← MANDATORY
chunk_strategy   ← "semantic" | "hierarchical" | "late"
page_number      ← MANDATORY
organization_id  ← MANDATORY (multi-tenant scoping)
```

### Acceptance Criteria

```
✓ VectorService in app/services/vector_service.py
✓ Table name: autorag_{pipeline_id}_{version}
✓ create_table() creates pgvector column (768 dim)
✓ upsert_chunks() writes source_uri, chunk_strategy, page_number
✓ similarity_search() returns top_k results by cosine
✓ organization_id in every query (multi-tenant)
✓ Never mutate production tables — new version only
✓ Integration test: create → upsert → search flow
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/vector-client
3. Implement VectorService
4. Run pre-PR gate (Section 9)
5. git push origin feature/vector-client
6. GitHub → New PR → base: development
7. Title: feat(vector): D-10 VectorService pgvector client
8. Reviewers: Sohail Sheikh, Mahesh Kumar
9. Labels: sprint-2, phase-d
```

---

## D-11 — Chunking Adapters (Semantic + Hierarchical)

### Branch

```
feature/chunking-adapters
```

### Objective

Implement BaseChunker ABC and two chunking strategies: SemanticChunker and HierarchicalChunker. Team 8 owns LateChunker on the same branch — coordinate before merging.

### BaseChunker ABC

```python
# autorag-server/app/rag/chunking/base.py
from abc import ABC, abstractmethod

class BaseChunker(ABC):
    @abstractmethod
    def chunk(self, text: str, metadata: dict) -> list[dict]:
        """Return list of chunks with text + metadata."""
        ...
```

### SemanticChunker

```python
# autorag-server/app/rag/chunking/semantic.py
# Split on semantic boundaries (sentence/paragraph)
# chunk_strategy = "semantic"
# Preferred for: general docs, articles, policies
```

### HierarchicalChunker

```python
# autorag-server/app/rag/chunking/hierarchical.py
# Parent chunk (512 tokens) wraps child chunks (128 tokens)
# chunk_strategy = "hierarchical"
# Preferred for: long docs, legal, technical manuals (50+ pages)
```

### Acceptance Criteria

```
✓ BaseChunker ABC in app/rag/chunking/base.py
✓ SemanticChunker implements BaseChunker
✓ HierarchicalChunker implements BaseChunker
✓ Both set chunk_strategy in output metadata
✓ Both set source_uri, page_number in output metadata
✓ HierarchicalChunker: parent_id links child to parent
✓ Unit tests for both strategies
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/chunking-adapters
2. Implement BaseChunker + SemanticChunker + HierarchicalChunker
3. Coordinate with Team 8 — they add LateChunker to same branch
4. Run pre-PR gate
5. git push origin feature/chunking-adapters
6. Title: feat(chunking): D-11 Semantic + Hierarchical chunkers
```

---

## D-13 — Hybrid Search + RRF

### Branch

```
feature/hybrid-search
```

### Objective

Combine dense vector search + BM25 keyword search using Reciprocal Rank Fusion (RRF). This is the 4-stage retrieval stack: Dense → BM25 → RRF → then Cohere Rerank (Team 8).

### Retrieval Stack (Your Scope = Steps 1–3)

```
Step 1: Dense search (pgvector cosine) → top 20
Step 2: BM25 keyword search           → top 20
Step 3: RRF fusion                    → top 10
Step 4: Cohere Rerank                 ← Team 8 D-14
```

### RRF Formula

```
RRF_score(d) = Σ 1 / (k + rank_i(d))

k = 60 (standard constant)
rank_i(d) = rank of document d in result list i
```

### Acceptance Criteria

```
✓ SearchService in app/services/search_service.py
✓ dense_search() returns top_k by cosine similarity
✓ bm25_search() returns top_k by BM25 score
✓ rrf_fusion() merges with k=60 constant
✓ Organization_id scoped on all queries
✓ retrieved_chunks written to GraphState
✓ Integration test: 3-doc collection → hybrid returns best match
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/hybrid-search
2. Implement SearchService
3. Run pre-PR gate
4. git push origin feature/hybrid-search
5. Title: feat(retrieval): D-13 Hybrid search (Dense + BM25 + RRF)
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-7 GraphState | Team 4 | Sprint 1 | retrieved_chunks field |
| D-12 Gemini Embeddings | Team 5 | Sprint 2 | embed_query() for dense search |
| D-6 PII Masking | Team 7 | Sprint 1 | mask before search |

### Teams Waiting on You

```
Team 8   D-14 Cohere Rerank ← needs retrieved_chunks from D-13
Team 2   D-15 Evaluator     ← evaluates retrieval quality
```

---

# 6. Architecture Overview

```
4-Stage Retrieval Stack:

User Query (rewritten)
      ↓
mask_pii()
      ↓
EmbeddingService.embed_query()   ← Team 5
      ↓
┌──────────────────────────────────────┐
│  SearchService.hybrid_search()  ⭐   │
│                                      │
│  Dense (pgvector) → top 20           │
│  BM25 keyword     → top 20           │
│  RRF fusion       → top 10           │
└──────────────────────────────────────┘
      ↓
CohereReranker.rerank()          ← Team 8
      ↓
retrieved_chunks → GraphState
```

---

# 7. Rules & Governance

```
Rule 50  768-dim vectors only (frozen)
Rule 50  source_uri + chunk_strategy + page_number mandatory
Rule 30  organization_id on every DB/vector query
Rule 70  mask_pii() before every search call
```

### Never

```
❌ Mutate an existing pipeline version table
   (create new version: autorag_{id}_v2)
❌ Search without organization_id scope
❌ Hardcode pipeline table names
❌ Skip chunk metadata (source_uri, page_number)
```

---

# 8. Environment Setup

```bash
cd autorag-server
uv sync --all-groups
docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
DATABASE_URL=postgresql+asyncpg://...
GEMINI_API_KEY=euri-<key>
```

---

# 9. Testing & PR Checklist

### Lint

```bash
cd autorag-server && uv run ruff check app
```

Expected: `All checks passed!`

---

### Tests

```bash
uv run pytest tests/ -q
```

Expected: `X passed, 0 failed`

---

### Type Check

```bash
uv run mypy app
```

Expected: `Success: no issues found`

---

### Branch Rules

```
✅ feature/vector-client     → development
✅ feature/chunking-adapters → development
✅ feature/hybrid-search     → development

❌ Never PR to main
❌ Never PR to testing
```

### One-Line Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

---

# 10. Definition of Done

```
✓ VectorService creates tables + upserts + searches
✓ BaseChunker + SemanticChunker + HierarchicalChunker done
✓ Hybrid Search with RRF fusion implemented
✓ organization_id on all queries
✓ source_uri + chunk_strategy + page_number in all chunks
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
```

---

# 11. Common Mistakes

```
❌ Updating existing pipeline version table
   (always create new version — immutable)
❌ Missing organization_id scope on vector queries
❌ Setting 768 as inline magic number
   (use EMBEDDING_DIM = 768 constant from config)
❌ RRF with wrong k value (use 60, not 10 or 100)
❌ Forgetting chunk_strategy in metadata
❌ PR to main branch
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Sohail Sheikh |
| D-11 Coordination (LateChunker) | Gopinadh Bapatla (Team 8) |
| D-13 → D-14 handoff | Gopinadh Bapatla (Team 8) |
| Architecture | Mahesh Kumar |
| Supabase Vector | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |
