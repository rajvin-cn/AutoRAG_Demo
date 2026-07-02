# 🚀 Starter Kit — Team 6

**Team:** Team 6 | **Lead:** Sohail Sheikh | **Members:** Raj K, Mayuesh
**Phase:** D + E + F | **Sprint:** All sprints complete — D-10 ✅, D-11 ✅, D-13 ✅, E-8 ✅ all merged
**Updated:** 02-Jul-2026 | **Prepared By:** Mahesh Kumar
**Dashboard:** `project-guides/autorag-task-tracker.html` | **Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. [Team Overview](#1--team-overview)
2. [Quick Start](#2--quick-start)
3. [Team Ownership](#3--team-ownership)
4. [Sprint Tasks](#4-sprint-tasks)
5. [Dependencies](#5-dependencies)
6. [Architecture Overview](#6-architecture-overview)
7. [Rules & Governance](#7-rules--governance)
8. [Environment Setup](#8-environment-setup)
9. [Testing & PR Checklist](#9-testing--pr-checklist)
10. [Definition of Done](#10-definition-of-done)
11. [Common Mistakes](#11-common-mistakes)
12. [Escalation Matrix](#12-escalation-matrix)
13. [How to Raise a Pull Request](#13--how-to-raise-a-pull-request)
14. [MANDATORY — Before You Raise a PR](#14--mandatory--before-you-raise-a-pr)
15. [How to Update the Task Tracker](#15-how-to-update-the-task-tracker)
16. [Questions & Resources](#16-questions--resources)
17. [Master Checklist](#17--master-checklist)

---

# 1. 👨‍💻 Team Overview

## Team Members

| Name | Role | Responsibility |
|------|------|---------------|
| Sohail Sheikh | Lead | VectorService + BaseChunker |
| Raj K | Engineer | SemanticChunker + HierarchicalChunker |
| Mayuesh | Engineer | Hybrid Search + RRF |

## Current Phase

```
D-10  ✅ DONE — VectorService pgvector client — merged PR #17, 26-Jun-2026
D-11  ✅ DONE — Chunking Adapters (Semantic + Hierarchical + Late) — Team 6 merged Semantic/Hierarchical PR #16 (26-Jun-2026); Team 8 (Adithya Boyapati) merged LateChunker via feature/D-11-chunking-adapters (02-Jul-2026). All 3 strategies live in development.
D-13  ✅ DONE — Hybrid Search + RRF (dense+BM25, k=60) — merged PR #18, 26-Jun-2026
E-8   ✅ DONE — Context Compressor agent (token-budget) — merged af2f6a3, 26-Jun-2026

Phase D = 100% complete (29/29 tasks done)
Phase E = 13/17 (76%) -- E-11, E-12, E-13, E-14 PENDING
Phase F = 85% complete (11/13 tasks done)

Team 6 has completed all assigned tasks. No further sprint work assigned.
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Current Status

```
All Team 6 tasks are DONE:

D-10  ✅ DONE — VectorService pgvector client
D-11  ✅ DONE — Chunking Adapters (Semantic + Hierarchical + Late — full stack complete)
D-13  ✅ DONE — Hybrid Search + RRF (dense+BM25, k=60)
E-8   ✅ DONE — Context Compressor agent (token-budget)

No further sprint work assigned to Team 6.
The chunking stack (D-11 ✅) + retrieval foundation (D-10 ✅, D-13 ✅) + compressor (E-8 ✅) are all live in development.
Downstream teams (Team 8 Reranker D-14, Team 2 Evaluator) are unblocked.
```

### Read These Files First

```
.claude/rules/50-rag-system.md
.claude/rules/30-database-postgres.md
.claude/docs/DB_SCHEMA.md
.claude/docs/GRAPH_STATE.md
autorag-server/app/core/state.py   (after D-7 merges)
```

### Your Important Folders

```
autorag-server/
├── app/
│   ├── services/
│   │   ├── vector_service.py      ⭐ (D-10 ✅)
│   │   └── search_service.py      ⭐ (D-13 ✅)
│   ├── rag/
│   │   └── chunking/
│   │       ├── base.py            ⭐ (D-11 ABC)
│   │       ├── semantic.py        ⭐ (D-11)
│   │       ├── hierarchical.py    ⭐ (D-11)
│   │       └── late.py            ⭐ (D-11 — Team 8 / Adithya Boyapati, merged 02-Jul-2026)
│   └── graph/nodes/
│       └── builder.py             ⭐ (wires chunking + vector)
└── tests/
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
VectorService — Supabase pgvector client (D-10 ✅)
BaseChunker ABC (D-11 ✅)
SemanticChunker (D-11 ✅)
HierarchicalChunker (D-11 ✅)
Hybrid Search — Dense + BM25 + RRF (D-13 ✅)
Builder node integration
```

## You DO NOT OWN

```
✅ LateChunker DONE — Team 8 / Adithya Boyapati merged feature/D-11-chunking-adapters (02-Jul-2026)
❌ Cohere Reranker (Team 8 D-14)
❌ Gemini Embeddings (Team 5 D-12 ✅)
❌ Supabase Storage upload (Team 5 D-5)
❌ PII Masking (Team 7 D-6)
❌ Evaluation / Unified Score (Team 2)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## D-10 ✅ — Vector Client (VectorService)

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
class VectorService:
    async def create_table(self, pipeline_id: str, version: str) -> None:
        """Create pgvector table for pipeline version."""

    async def upsert_chunks(
        self, pipeline_id: str, version: str, chunks: list[dict]
    ) -> None:
        """Each chunk must have: text, embedding, source_uri,
        chunk_strategy, page_number, organization_id."""

    async def similarity_search(
        self, pipeline_id: str, version: str,
        query_embedding: list[float], top_k: int = 5,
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
✓ similarity_search() returns top_k by cosine
✓ organization_id in every query (multi-tenant)
✓ Never mutate production tables — new version only
✓ Integration test: create → upsert → search flow
✓ make lint + make test pass
```

---

## D-11 ✅ — Chunking Adapters (Semantic + Hierarchical + Late) — COMPLETE

### Branch

```
feature/D-11-chunking-adapters  (merged, branch deleted)
```

> **DONE** — Team 6 built BaseChunker ABC + SemanticChunker + HierarchicalChunker (PR #16, 26-Jun-2026).
> Team 8 (Adithya Boyapati) built LateChunker using cosine-similarity boundary detection and merged it via the same branch (02-Jul-2026).
> All 3 chunking strategies are live in `development`. D-11 is fully closed.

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
# app/rag/chunking/semantic.py
# Split on semantic boundaries (sentence/paragraph)
# chunk_strategy = "semantic"
# Preferred for: general docs, articles, policies
```

### HierarchicalChunker

```python
# app/rag/chunking/hierarchical.py
# Parent chunk (512 tokens) wraps child chunks (128 tokens)
# chunk_strategy = "hierarchical"
# Preferred for: long docs, legal, technical manuals (50+ pages)
```

### Acceptance Criteria

```
✓ BaseChunker ABC in app/rag/chunking/base.py
✓ SemanticChunker implements BaseChunker
✓ HierarchicalChunker implements BaseChunker
✓ LateChunker implements BaseChunker (Team 8 / Adithya Boyapati — cosine-similarity boundary detection, 147 lines)
✓ All strategies set chunk_strategy in output metadata
✓ All strategies set source_uri, page_number in output metadata
✓ HierarchicalChunker: parent_id links child to parent
✓ LateChunker: chunk_strategy="late", numpy cosine similarity for boundary detection
✓ Unit tests for all three strategies
✓ make lint + make test pass
```

---

## D-13 ✅ — Hybrid Search + RRF

### Branch

```
feature/D-13-hybrid-search
```

### Objective

Combine dense vector search + BM25 keyword search using Reciprocal Rank Fusion (RRF). Steps 1–3 of the 4-stage retrieval stack.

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

k = 60 (standard constant — never change)
```

### Acceptance Criteria

```
✓ SearchService in app/services/search_service.py
✓ dense_search() returns top_k by cosine similarity
✓ bm25_search() returns top_k by BM25 score
✓ rrf_fusion() merges with k=60 constant
✓ organization_id scoped on all queries
✓ retrieved_chunks written to GraphState
✓ Integration test: 3-doc collection → hybrid returns best match
✓ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-7 GraphState | Team 4 | Sprint 1 | retrieved_chunks field |
| D-12 ✅ Gemini Embeddings | Team 5 | Sprint 2 | embed_query() for dense search |
| D-6 PII Masking | Team 7 | Sprint 1 | mask Before search |

### Teams Unblocked by Team 6

```
Team 8   D-14 Cohere Rerank 🔴 PENDING (stub, verified 30-Jun-2026) — retrieved_chunks from D-13 ✅ delivered, but unranked until D-14 is built
Team 2   D-15 Evaluator     ✅ DONE — retrieval quality from D-10/D-13 evaluated
```

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
4-Stage Retrieval Stack (your scope = steps 1–3):

User Query (rewritten)
      ↓
mask_pii()
      ↓
EmbeddingService.embed_query()    ← Team 5
      ↓
┌──────────────────────────────────────┐
│  SearchService.hybrid_search()  ⭐   │
│                                      │
│  Step 1: Dense (pgvector)  → top 20  │
│  Step 2: BM25 keyword      → top 20  │
│  Step 3: RRF fusion (k=60) → top 10  │
└──────────────────────────────────────┘
      ↓
CohereReranker.rerank()          ← Team 8
      ↓
retrieved_chunks → GraphState
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 50  768-dim vectors only (frozen — use EMBEDDING_DIM constant)
Rule 50  source_uri + chunk_strategy + page_number mandatory in every chunk
Rule 30  organization_id on every DB/vector query
Rule 70  mask_pii() Before every search call
```

### Never

```
❌ Mutate an existing pipeline version table
   (create new version: autorag_{id}_v2)
❌ Search without organization_id scope
❌ Hardcode pipeline table names
❌ Skip chunk metadata (source_uri, page_number)
❌ RRF with wrong k value (must be 60)
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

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
SUPABASE_URL=https://uibqmwooekviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
DATABASE_URL=postgresql+asyncpg://...
GEMINI_API_KEY=euri-<key>
```

[↑ Back to top](#-table-of-contents)

---

# 9. Testing & PR Checklist

### Lint

```bash
cd autorag-server && uv run ruff check app
```

🟢 Expected: `All checks passed!`

### Tests

```bash
uv run pytest tests/ -q
```

🟢 Expected: `X passed, 0 failed`

### Type Check

```bash
uv run mypy app
```

🟢 Expected: `Success: no issues found`

### Branch Rules

```
✅ feature/vector-client     → development
✅ feature/D-11-chunking-adapters → development
✅ feature/D-13-hybrid-search     → development

❌ Never PR to main
❌ Never PR to staging
```

### 🏁 One-Line Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 10. Definition of Done

```
✓ VectorService creates tables + upserts + searches
✓ BaseChunker + SemanticChunker + HierarchicalChunker done
✓ Hybrid Search with RRF (k=60) implemented
✓ organization_id on all queries
✓ source_uri + chunk_strategy + page_number in all chunks
✓ Ruee lint passes
✓ Pytest passes
✓ Mypy passes
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
```

[↑ Back to top](#-table-of-contents)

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
❌ Merging D-11 without Team 8 LateChunker commits
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Sohail Sheikh |
| D-11 Team 8 Coordination | Team 8 lead |
| Architecture | Mahesh Kumar |
| Supabase Vector | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## D-10 ✅ — VectorService

### Step 1 — Create branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/vector-client
```

### Step 2 — Commit

```bash
git add autorag-server/app/services/vector_service.py \
        autorag-server/tests/

git commit -m "feat(vector): D-10 ✅ VectorService pgvector client

- create_table(): autorag_{pipeline_id}_{version} naming
- upsert_chunks(): source_uri, chunk_strategy, page_number mandatory
- similarity_search(): cosine, top_k, organization_id scoped
- Never mutates existing table — new version only
- Integration test: create → upsert → search flow"
```

### Step 3 — Run gate then push

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
git push origin feature/vector-client
```

### Step 4 — Open PR

**Base**: `development` | **Compare**: `feature/vector-client`

**Title**: `feat(vector): D-10 ✅ VectorService pgvector client`

**Body**:
```
## Summary
- VectorService with create_table, upsert_chunks, similarity_search
- Table naming: autorag_{pipeline_id}_{version}
- organization_id scoping on all queries
- Never mutates existing tables

## Task
Closes D-10 ✅ — feature/vector-client

## Testing
- [ ] Integration test: create → upsert → search
- [ ] Unit test: organization_id required on queries
- [ ] make lint + make test pass

## Checklist
- [ ] Table names: autorag_{pipeline_id}_{version}
- [ ] source_uri + chunk_strategy + page_number in upsert
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-10 ✅ → DONE
- [ ] Team 5 notified: upsert_chunks() ready
```

### Step 5 — Reviewers

Assign **Sohail Sheikh**, tag **Mahesh Kumar**.

### Step 6 — after merge

```bash
git checkout development && git pull origin development
```

Update TASK_TRACKER.md D-10 ✅ → DONE. Notify Team 5 (D-12 ✅ can now call upsert_chunks).

---

## D-11 — Chunking Adapters (Semantic + Hierarchical + LateChunker from Team 8)

> **BEFORE RAISING PR**: Confirm Team 8 has pushed LateChunker commits to this branch.
> Team 6 creates and owns the PR. Team 8 pushes their `LateChunker` commits to the same branch.

### Step 1 — Branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-11-chunking-adapters
```

### Step 2 — Implement and commit Team 6 work

```bash
git add autorag-server/app/rag/chunking/ \
        autorag-server/tests/

git commit -m "feat(chunking): D-11 BaseChunker + Semantic + Hierarchical adapters

- BaseChunker ABC in app/rag/chunking/base.py
- SemanticChunker: chunk_strategy='semantic'
- HierarchicalChunker: chunk_strategy='hierarchical'
  (parent 512 tokens, child 128 tokens)
- Both set source_uri + page_number in output metadata
- Unit tests for both strategies"
```

### Step 3 — Wait for Team 8 LateChunker commits

```bash
# Check Team 8 has pushed their LateChunker
git log --oneline origin/feature/D-11-chunking-adapters
# Should show Team 8's LateChunker commit
git pull origin feature/D-11-chunking-adapters
```

### Step 4 — Push and PR (after Team 8 commits confirmed)

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
git push origin feature/D-11-chunking-adapters
```

**Title**: `feat(chunking): D-11 BaseChunker + Semantic + Hierarchical + Late`

**Body**:
```
## Summary
- Team 6: BaseChunker ABC + SemanticChunker + HierarchicalChunker
- Team 8: LateChunker (late chunking strategy)
- All extend BaseChunker, all set chunk_strategy metadata

## Task
Closes D-11 — Teams 6 + 8 joint PR

## Testing
- [ ] SemanticChunker unit test
- [ ] HierarchicalChunker unit test: parent_id on child chunks
- [ ] LateChunker unit test (Team 8)
- [ ] make lint + make test pass

## Checklist
- [ ] Team 8 LateChunker commits included
- [ ] All 3 strategies set chunk_strategy in metadata
- [ ] source_uri + page_number in all chunk outputs
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-11 → DONE
```

---

## D-13 ✅ — Hybrid Search + RRF

### Step 1 — Branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-13-hybrid-search
```

### Step 2 — Commit

```bash
git add autorag-server/app/services/search_service.py \
        autorag-server/tests/

git commit -m "feat(retrieval): D-13 ✅ Hybrid search (Dense + BM25 + RRF k=60)

- SearchService: dense_search() + bm25_search() + rrf_fusion()
- RRF k=60 constant (Rule 50)
- organization_id scoped on all queries
- mask_pii() Before search
- retrieved_chunks written to GraphState
- Integration test: 3-doc collection → hybrid returns best match"
```

### Step 3 — Push and PR

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
git push origin feature/D-13-hybrid-search
```

**Title**: `feat(retrieval): D-13 ✅ Hybrid search (Dense + BM25 + RRF k=60)`

**Body**:
```
## Summary
- SearchService with dense_search + bm25_search + rrf_fusion
- RRF with k=60 (frozen constant — Rule 50)
- organization_id scoped on all queries
- retrieved_chunks written to GraphState

## Task
Closes D-13 ✅ — feature/D-13-hybrid-search

## Testing
- [ ] Integration: 3-doc collection → hybrid returns best match
- [ ] Unit test: RRF k=60 used (not 10 or 100)
- [ ] Unit test: organization_id required
- [ ] make lint + make test pass

## Checklist
- [ ] RRF k=60 (exact — not configurable)
- [ ] organization_id in all queries
- [ ] retrieved_chunks written to GraphState
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-13 ✅ → DONE
- [ ] Team 8 notified: retrieved_chunks ready for Cohere reranker
- [ ] Team 2 notified: retrieval stack ready for evaluation
```

[↑ Back to top](#-table-of-contents)

---

# 14. ⚠️ MANDATORY — Before You Raise a PR

> CI will block your merge if any of these fail. Run locally first. No exceptions.

### ✅ Step 1 — Lint

```bash
cd autorag-server
uv run ruff check app
```

🟢 Expected: `All checks passed!`

### ✅ Step 2 — Tests

```bash
uv run pytest tests/ -q
```

🟢 Expected: `X passed, 0 failed`

### ✅ Step 3 — Type Check

```bash
uv run mypy app
```

🟢 Expected: `Success: no issues found`

### ✅ Step 4 — Branch Rule

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` | PR → `main` |
| Branch: `feature/<task-slug>` | PR → `staging` |
| Table: `autorag_{id}_{version}` | Mutate existing version table |
| RRF k=60 | Change k value without Architecture Review |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

after each task merges into `development`:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Find the row for `D-10`, `D-11`, or `D-13`
3. Change status from `PENDING` → `DONE`
4. Commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): update D-10 ✅ status to DONE"
git push origin development
```

5. Post in team channel: "D-10 DONE ✅ — VectorService live, Team 5 can call upsert_chunks"

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| RAG system rules (chunking, retrieval) | [`.claude/rules/50-rag-system.md`](../../.claude/rules/50-rag-system.md) |
| Database rules (UUID v7, org scoping) | [`.claude/rules/30-database-postgres.md`](../../.claude/rules/30-database-postgres.md) |
| Security rules (PII, env vars) | [`.claude/rules/70-security.md`](../../.claude/rules/70-security.md) |
| Database schema | [`.claude/docs/DB_SCHEMA.md`](../../.claude/docs/DB_SCHEMA.md) |
| GraphState field ownership | [`.claude/docs/GRAPH_STATE.md`](../../.claude/docs/GRAPH_STATE.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Team blocker | Sohail Sheikh (lead) |
| D-11 Team 8 coordination | Team 8 lead |
| Supabase Vector | Bhavesh Patel |
| Architecture / RRF | Mahesh Kumar |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick Before clicking "Create PR".

### D-10 ✅ — VectorService

```
- [ ] VectorService in app/services/vector_service.py
- [ ] create_table(): table name = autorag_{pipeline_id}_{version}
- [ ] create_table(): pgvector column 768 dim
- [ ] upsert_chunks(): source_uri mandatory
- [ ] upsert_chunks(): chunk_strategy mandatory
- [ ] upsert_chunks(): page_number mandatory
- [ ] upsert_chunks(): organization_id mandatory
- [ ] similarity_search(): cosine similarity, organization_id scoped
- [ ] Never mutates existing pipeline table (new version only)
- [ ] Integration test: create → upsert → search flow
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-10 ✅ → DONE
- [ ] Team 5 notified: upsert_chunks() available
```

### D-11 — Chunking Adapters

```
- [ ] BaseChunker ABC in app/rag/chunking/base.py
- [ ] SemanticChunker implements BaseChunker
- [ ] HierarchicalChunker implements BaseChunker
- [ ] SemanticChunker: chunk_strategy="semantic" in output
- [ ] HierarchicalChunker: chunk_strategy="hierarchical" in output
- [ ] HierarchicalChunker: parent_id on child chunks
- [ ] Both set source_uri + page_number in output metadata
- [ ] Team 8 LateChunker commits included in branch
- [ ] Unit tests for SemanticChunker + HierarchicalChunker
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-11 → DONE
```

### D-13 ✅ — Hybrid Search + RRF

```
- [ ] SearchService in app/services/search_service.py
- [ ] dense_search(): pgvector cosine, returns top 20
- [ ] bm25_search(): keyword search, returns top 20
- [ ] rrf_fusion(): merges results with k=60 (exact, frozen)
- [ ] organization_id scoped on all search calls
- [ ] mask_pii() called Before search
- [ ] retrieved_chunks written to GraphState
- [ ] Integration test: 3-doc collection → hybrid returns best match
- [ ] Unit test: RRF k=60 used
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-13 ✅ → DONE
- [ ] Team 8 notified: retrieved_chunks ready for Cohere reranker
- [ ] Team 2 notified: retrieval stack ready for evaluation
```

[↑ Back to top](#-table-of-contents)
