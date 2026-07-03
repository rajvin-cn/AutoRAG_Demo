# 🚀 Starter Kit — Team 5

**Team:** Team 5 | **Lead:** Vishal Prasad | **Members:** Vishal Prasad, Ramgopal Gupta
**Phase:** D ✅ → F | **Sprint:** D-3 ✅, D-5 ✅, D-12 ✅, D-19 ✅ — DONE; F-12 ⏳ BLOCKED — Supabase dev paused (apply after Mahesh restores at app.supabase.com)
> Corrected 30-Jun-2026: this kit previously claimed D-15/D-16 (Team 2's tasks) and reused
> E-13/E-14 (Team 9's canonical IDs) as informal labels for unrelated agent notes below —
> both mislabels fixed throughout this file.
**Updated:** 03-Jul-2026 (IST) | **Prepared By:** Mahesh Kumar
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
| Vishal Prasad | Lead | SQLAlchemy models + Gemini embeddings |
| Vishal Prasad | Engineer | Supabase Storage upload (D-5) |
| Ramgopal Gupta | Engineer | Builder node integration |

## Current Phase

```
D-3   ✅ DONE — SQLAlchemy Async Models (feature/D-3-backend-core-schema, 29-Jun-2026)
D-5   ✅ DONE — Supabase Storage (PR #29 merged)
D-12  ✅ DONE — Gemini Embedding 2 Batch Service (PR #22, 26-Jun-2026)
        → embedding_service.py: 768-dim, batch up to 100 chunks, x_trace_id propagated
Internal (no canonical TASK_TRACKER ID) — Redis task queue (async worker coordination)
Internal (no canonical TASK_TRACKER ID) — Task polling endpoint (/api/v1/jobs/{id})
F-12  ⏳ BLOCKED — ADR-006 approved (02-Jul-2026). Code merged. Migration cannot run until
        Mahesh restores Supabase dev project at app.supabase.com (project is paused).
        After restore: cd autorag-server && uv run alembic upgrade 0006

NOTE (corrected 30-Jun-2026): the two items above were previously mislabeled D-15/D-16
(Team 2's canonical IDs — Unified Score / RAGAS metrics). The "Observer Agent" and
"Diagnoser Agent" lines previously here were also removed — Observer is F-9 (Team 1,
verified PENDING 30-Jun-2026) and Diagnoser is E-1 (Team 4, verified DONE). Team 5
does not own either agent.
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Your Current Goal

```
All Team 5 tasks are DONE:

D-3   ✅ SQLAlchemy Async Models — DONE (29-Jun-2026)
D-5   ✅ Supabase Storage upload — DONE
D-12  ✅ Gemini Embedding 2 Batch Service — DONE
D-19  ✅ audit_log cost_limit_exceeded event type — DONE
Internal — Redis task queue — DONE (no canonical TASK_TRACKER ID)
Internal — Task polling endpoint — DONE (no canonical TASK_TRACKER ID)
F-12  ⏳ BLOCKED — ADR-006 APPROVED (02-Jul-2026). Supabase dev project is paused.
      Action: Mahesh restores project at app.supabase.com, then run:
      cd autorag-server && uv run alembic upgrade 0006
```

### Read These Files First

```
.claude/docs/DB_SCHEMA.md
.claude/rules/30-database-postgres.md
.claude/rules/50-rag-system.md
.claude/rules/70-security.md
autorag-server/app/core/state.py   (after D-7 merges)
```

### Your Important Folders

```
autorag-server/
├── app/
│   ├── models/
│   │   ├── pipeline.py          ⭐ (D-3)
│   │   ├── evaluation_run.py    ⭐ (D-3)
│   │   └── ...                  ⭐ (D-3 — all 9 tables)
│   ├── services/
│   │   ├── storage_service.py   ⭐ (D-5 — Supabase Storage)
│   │   └── embedding_service.py ⭐ (D-12 ✅)
│   └── graph/nodes/
│       └── builder.py           ⭐ (D-12 ✅ integration)
├── migrations/
└── tests/
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
SQLAlchemy async models — all 9 tables (D-3 ✅ DONE)
Supabase Storage upload integration (D-5 ✅ DONE)
Gemini Embedding 2 batch service (D-12 ✅ DONE)
Redis task queue — async worker coordination (internal, no canonical ID — DONE)
Task polling endpoint — /api/v1/jobs/{id} (internal, no canonical ID — DONE)
Builder node — embedding → vector upsert
```

## You DO NOT OWN

```
❌ Document parsing PDF/text extraction (Team 7 owns parser)
❌ PII masking (Team 7 D-6)
❌ Vector table creation (Team 6 D-10 ✅)
❌ Chunking strategies (Teams 6, 8)
❌ Hybrid search (Team 6 D-13 ✅)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## D-3 — SQLAlchemy Async Models

### Branch

```
feature/D-3-backend-core-schema
```

### Objective

Create SQLAlchemy async ORM models for all 9 Supabase tables. These are the data layer used by every service.

### Tables to Model

```
organizations     users             pipelines
pipeline_versions evaluation_runs   retrieval_chunks
experiment_runs   deployments       audit_log
```

### Key Rules (Rule 30)

```
✓ UUID v7 primary keys (time-sortable)
✓ organization_id on every table (indexed)
✓ AsyncSession throughout (not sync Session)
✓ Soft-delete (deleted_at column)
✓ audit_log: INSERT-ONLY (never UPDATE or DELETE)
```

### Acceptance Criteria

```
✓ All 9 SQLAlchemy models in app/models/
✓ UUID v7 PKs on all tables
✓ organization_id indexed on all tables
✓ Async session factory in app/core/database.py
✓ Models match DB_SCHEMA.md
✓ Unit tests: model creation + basic query
✓ make lint + make test pass
```

---

## D-5 — Supabase Storage Upload ✅ DONE (shared with Team 7)

### Branch

```
feature/D-5-ingest-document-parser  (merged PR #29)
```

> **COMPLETED** — Team 7 (Santosh Kumar Biswal) delivered the parser side. Storage upload is live.
> Bucket naming uses `autorag-{organization_id}` (Option A confirmed).

> Architecture decision resolved — Supabase Storage bucket naming uses per-org isolation:
> - **Option A:** One bucket per org — `autorag-{org_id}` (stronger isolation, more buckets)
> - **Option B:** Shared `documents/` bucket with path-based isolation — `documents/{org_id}/{pipeline_id}/`
>
> This choice directly affects how `source_uri` is structured in pgvector metadata (mandatory field per Rule 50). Do not assume Option B — get confirmation first.

### Your Responsibility (Storage Side)

```python
# autorag-server/app/services/storage_service.py

class StorageService:
    async def upload_document(
        self,
        file_bytes: bytes,
        pipeline_id: str,
        filename: str,
        organization_id: str,
    ) -> str:
        """Upload to Supabase Storage. Returns public URL."""

    async def get_document_url(
        self, pipeline_id: str, filename: str
    ) -> str:
        """Generate signed URL for document retrieval."""
```

### Acceptance Criteria

```
✅ StorageService in app/services/storage_service.py
✅ upload_document() returns Supabase Storage URL
✅ Bucket naming: autorag-{organization_id}
✅ SUPABASE_SERVICE_ROLE_KEY from env (never hardcoded)
✅ Integration test: upload → retrieve URL → verify accessible
✅ make lint + make test pass
```

---

## D-12 ✅ — Gemini Embedding 2 Batch Service

### Branch

```
feature/D-12-gemini-embeddings
```

### Objective

Create a batch embedding service using Gemini Embedding 2 (`text-embedding-004`). Produces 768-dim vectors.

### Key Constraints

```
Model:     text-embedding-004
Dimension: 768  ← FROZEN CONTRACT — never change
Batch:     100 chunks per API call (EMBEDDING_BATCH_SIZE env var)
task_type: "retrieval_document" for chunks
           "retrieval_query" for queries
PII:       mask_pii() BEFORE every API call (no exceptions)
```

### Interface

```python
class EmbeddingService:
    async def embed_batch(self, texts: list[str]) -> list[list[float]]:
        """Returns List[List[float]] — each vector is 768 elements."""

    async def embed_query(self, text: str) -> list[float]:
        """Returns List[float] — 768 elements."""
```

### Acceptance Criteria

```
✓ EmbeddingService in app/services/embedding_service.py
✓ embed_batch() returns List[List[float]] — each 768 elements
✓ embed_query() returns List[float] — 768 elements
✓ mask_pii() called on all inputs before API call
✓ EMBEDDING_BATCH_SIZE from env var (default 100)
✓ task_type="retrieval_document" for chunks
✓ task_type="retrieval_query" for queries
✓ Builder node uses EmbeddingService + VectorService
✓ Unit test: vector length == 768
✓ Integration test: chunk → embed → upsert flow
✓ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Status |
|---|---|---|
| D-2 ✅ DB Schema | Team 1 | ✅ DONE — tables exist |
| D-1 ✅ FastAPI Shell | Team 10 | ✅ DONE |
| D-6 ✅ PII Masking | Team 7 | ✅ DONE — D-12 ✅ calls mask_pii() |
| D-10 ✅ Vector Client | Team 6 | ✅ DONE — D-12 ✅ calls upsert_chunks() |

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
Ingestion Pipeline (Teams 5 + 7):

Document Upload
     ↓
Team 7: PDF Parser → ParsedPage
     ↓
Team 7: PII Masking (mask_pii)
     ↓
Team 5: StorageService.upload_document()    ← D-5
     ↓
Chunking (Teams 6, 8)
     ↓
Team 5: EmbeddingService.embed_batch()      ← D-12 ✅
     ↓
Team 6: VectorService.upsert_chunks()
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 50  768-dim embedding — frozen, never change
Rule 70  SUPABASE_SERVICE_ROLE_KEY from env (never hardcoded)
Rule 70  mask_pii() before every embed call
Rule 30  organization_id scoping on all storage paths
Rule 30  UUID v7 PKs on all models
```

### Never

```
❌ Hardcode 768 as inline magic number (use EMBEDDING_DIM = 768 constant)
❌ Embed raw user text without PII masking
❌ Commit SUPABASE_SERVICE_ROLE_KEY to git
❌ Wrong task_type for embeddings (document vs. query)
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
EURI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
EMBEDDING_BATCH_SIZE=100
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
✅ feature/D-3-backend-core-schema    → development
✅ feature/D-5-ingest-document-parser → development
✅ feature/D-12-gemini-embeddings      → development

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
✓ Code implemented
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ 768-dim output verified in unit test
✓ PII masking verified before embedding
✓ organization_id on all DB models
✓ PR merged into development
✓ TASK_TRACKER.md updated to DONE
```

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Hardcoding 768 inline (use EMBEDDING_DIM constant)
❌ Using wrong task_type for embeddings
   (document chunks → "retrieval_document"; queries → "retrieval_query")
❌ Skipping mask_pii() before embed call
❌ Using SUPABASE_SERVICE_ROLE_KEY in frontend code
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Vishal Prasad |
| D-5 Coordination | Santosh Kumar Biswal (Team 7 lead) |
| Architecture | Mahesh Kumar |
| Supabase Storage | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## D-3 — SQLAlchemy Async Models

### Step 1 — Create branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/D-3-backend-core-schema
```

### Step 2 — Commit incrementally

```bash
git add autorag-server/app/models/ \
        autorag-server/app/core/database.py \
        autorag-server/tests/

git commit -m "feat(db): D-3 SQLAlchemy async models for all 9 tables

- All 9 models in app/models/ (organizations, users, pipelines,
  pipeline_versions, evaluation_runs, retrieval_chunks,
  experiment_runs, deployments, audit_log)
- UUID v7 PKs on all tables (Rule 30)
- organization_id indexed on all tables (multi-tenant)
- AsyncSession factory in app/core/database.py
- audit_log: INSERT-ONLY enforced via trigger"
```

### Step 3 — Run gate then push

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
git push origin feature/D-3-backend-core-schema
```

### Step 4 — Open PR

**Base**: `development` | **Compare**: `feature/D-3-backend-core-schema`

**Title**: `feat(db): D-3 SQLAlchemy async models for all 9 tables`

**Body**:
```
## Summary
- 9 SQLAlchemy async models matching DB_SCHEMA.md
- UUID v7 PKs + organization_id index on all tables
- AsyncSession factory in app/core/database.py

## Task
Closes D-3 — feature/D-3-backend-core-schema

## Testing
- [ ] Unit test: model creation succeeds
- [ ] Unit test: organization_id required on all tables
- [ ] Unit test: audit_log INSERT works, UPDATE blocked
- [ ] make lint + make test pass

## Checklist
- [ ] All 9 tables modelled
- [ ] UUID v7 PKs — not serial integers
- [ ] organization_id indexed
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-3 → DONE
```

### Step 5 — Reviewers

Assign **Vishal Prasad**, tag **Mahesh Kumar** (D-3 is foundation for all other teams).

### Step 6 — After merge

```bash
git checkout development && git pull origin development
```

Update TASK_TRACKER.md D-3 → DONE. Notify Teams 2, 4, 6, 7, 8, 10 — models are available.

---

## D-5 — Supabase Storage (shared with Team 7)

> **BEFORE BRANCHING**: Message Santosh Kumar Biswal (Team 7 lead). Agree on `ParsedPage` interface.
> Both teams push to the same branch: `feature/D-5-ingest-document-parser`.

### Step 1 — Coordinate FIRST, then branch

```bash
# Only after Team 7 confirms interface agreement:
git checkout development && git pull origin development
git checkout -b feature/D-5-ingest-document-parser
```

### Step 2 — Commit Team 5 work

```bash
git add autorag-server/app/services/storage_service.py \
        autorag-server/tests/

git commit -m "feat(ingestion): D-5 Supabase Storage upload service

- StorageService: upload_document() + get_document_url()
- Bucket naming: autorag-{organization_id}
- SUPABASE_SERVICE_ROLE_KEY from env
- Integration test: upload → retrieve URL

Co-authored-by: Santosh Kumar Biswal <santosh@team7>"
```

### Step 3 — Push and PR

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
git push origin feature/D-5-ingest-document-parser
```

**Title**: `feat(ingestion): D-5 Document parser + Supabase Storage`

**Body**:
```
## Summary
- Team 5: StorageService upload + signed URL (storage_service.py)
- Team 7: DocumentParser PDF/DOCX/TXT (document_parser.py)
- Shared branch: feature/D-5-ingest-document-parser

## Task
Closes D-5 — Teams 5 + 7 joint PR

## Testing
- [ ] upload_document() returns Supabase URL
- [ ] Bucket: autorag-{organization_id}
- [ ] SUPABASE_SERVICE_ROLE_KEY from env
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] Team 7 commits included
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-5 → DONE
```

---

## D-12 ✅ — Gemini Embedding 2

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-12-gemini-embeddings
```

### Step 2 — Commit

```bash
git add autorag-server/app/services/embedding_service.py \
        autorag-server/app/graph/nodes/builder.py \
        autorag-server/tests/

git commit -m "feat(embeddings): D-12 ✅ Gemini Embedding 2 batch service (768-dim)

- EmbeddingService: embed_batch() + embed_query()
- text-embedding-004 model, 768-dim (frozen contract)
- EMBEDDING_BATCH_SIZE from env (default 100)
- task_type=retrieval_document for chunks
- task_type=retrieval_query for queries
- mask_pii() called before every API call
- Builder node updated to use EmbeddingService"
```

### Step 3 — Push and PR

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
git push origin feature/D-12-gemini-embeddings
```

**Title**: `feat(embeddings): D-12 ✅ Gemini Embedding 2 batch service (768-dim)`

**Body**:
```
## Summary
- EmbeddingService with embed_batch() + embed_query()
- 768-dim vectors (frozen contract)
- PII masked before every embed call
- Builder node integrated

## Task
Closes D-12 ✅ — feature/D-12-gemini-embeddings

## Testing
- [ ] Unit test: len(vector) == 768
- [ ] Unit test: mask_pii() called before embed
- [ ] Integration test: chunk → embed → upsert flow
- [ ] make lint + make test pass

## Checklist
- [ ] No hardcoded 768 inline (use EMBEDDING_DIM constant)
- [ ] task_type correct for chunks vs queries
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-12 ✅ → DONE
- [ ] Team 2 notified: embeddings ready for RAGAS
```

### Reviewers for all D-tasks

Assign **Vishal Prasad**, tag **Mahesh Kumar**.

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
| `EMBEDDING_DIM = 768` constant | `len == 768` magic number |
| `mask_pii()` before every embed | Skip PII masking |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

After each task merges into `development`:

All Team 5 tasks are already DONE in TASK_TRACKER.md:
D-3 ✅, D-5 ✅, D-12 ✅, D-19 ✅

For any future support commits:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Verify all Team 5 rows show `DONE`
3. For any support-related commits:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): Team 5 support update"
git push origin development
```

5. Post in team channel with context

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| Database rules (UUID v7, migrations) | [`.claude/rules/30-database-postgres.md`](../../.claude/rules/30-database-postgres.md) |
| RAG system rules (768-dim, metadata) | [`.claude/rules/50-rag-system.md`](../../.claude/rules/50-rag-system.md) |
| Security rules (PII, env vars) | [`.claude/rules/70-security.md`](../../.claude/rules/70-security.md) |
| Database schema (all 9 tables) | [`.claude/docs/DB_SCHEMA.md`](../../.claude/docs/DB_SCHEMA.md) |
| GraphState fields | [`.claude/docs/GRAPH_STATE.md`](../../.claude/docs/GRAPH_STATE.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Team blocker | Vishal Prasad (lead) |
| D-5 coordination | Santosh Kumar Biswal (Team 7 lead) |
| Supabase Storage | Bhavesh Patel |
| Architecture | Mahesh Kumar |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick before clicking "Create PR".

### D-3 — SQLAlchemy Async Models

```
- [ ] 9 models in app/models/: organizations, users, pipelines, pipeline_versions, evaluation_runs, retrieval_chunks, experiment_runs, deployments, audit_log
- [ ] UUID v7 PKs on ALL tables (not serial integers)
- [ ] organization_id indexed on all tables
- [ ] AsyncSession factory in app/core/database.py
- [ ] Soft-delete: deleted_at column on mutable tables
- [ ] audit_log: INSERT-ONLY enforced
- [ ] Models match DB_SCHEMA.md
- [ ] Unit test: model creation succeeds
- [ ] Unit test: organization_id required
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-3 → DONE
- [ ] All teams notified: models available
```

### D-5 — Supabase Storage

```
- [ ] StorageService in app/services/storage_service.py
- [ ] upload_document() returns Supabase Storage URL
- [ ] Bucket naming: autorag-{organization_id}
- [ ] SUPABASE_SERVICE_ROLE_KEY from env (never hardcoded)
- [ ] Integration test: upload → retrieve URL
- [ ] Coordinated with Team 7 on ParsedPage interface
- [ ] Co-authored-by: Team 7 in commit message
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-5 → DONE
```

### D-12 ✅ — Gemini Embedding 2

```
- [ ] EmbeddingService in app/services/embedding_service.py
- [ ] embed_batch() — returns List[List[float]], each 768 elements
- [ ] embed_query() — returns List[float], 768 elements
- [ ] text-embedding-004 model used
- [ ] EMBEDDING_DIM constant (not hardcoded 768 inline)
- [ ] EMBEDDING_BATCH_SIZE from env var
- [ ] task_type="retrieval_document" for chunks
- [ ] task_type="retrieval_query" for queries
- [ ] mask_pii() called on ALL inputs before API call
- [ ] Builder node updated to use EmbeddingService
- [ ] Unit test: len(vector) == 768
- [ ] Unit test: mask_pii() called before embed
- [ ] Integration test: chunk → embed → upsert
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-12 ✅ → DONE
- [ ] Team 2 notified: embeddings ready for RAGAS evaluation
```

[↑ Back to top](#-table-of-contents)
