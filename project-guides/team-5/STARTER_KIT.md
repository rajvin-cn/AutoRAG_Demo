# 🚀 Starter Kit — Team 5

**Team:** Team 5
**Lead:** Vikash Kumar
**Members:** Vishal Prasad, Ramgopal Gupta

**Phase:** D
**Sprint:** Sprint 1 (D-3, D-5) → Sprint 2 (D-12)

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
| Vikash Kumar | Lead | SQLAlchemy models + Gemini Embeddings |
| Vishal Prasad | Engineer | Document parsing + Supabase Storage |
| Ramgopal Gupta | Engineer | PII integration + embedding pipeline |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Sprint 1 + Sprint 2
  D-3   ⏳ SQLAlchemy Models (Sprint 1)
  D-5   ⏳ Document Parser / Storage (Sprint 1, shared with Team 7)
  D-12  🔜 Gemini Embedding 2 (Sprint 2)
Phase E  ⏳ Future
Phase F  ⏳ Future
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
Start D-3 immediately — no blockers.
Branch: feature/backend-core-schema

Coordinate with Team 7 on D-5 interface
before writing document parser code.
```

---

### Read These Files First

```
.claude/docs/DB_SCHEMA.md
.claude/rules/30-database-postgres.md
.claude/rules/50-rag-system.md
.claude/rules/70-security.md
autorag-server/app/core/state.py   (read GraphState after D-7 merges)
```

---

### Your Important Folders

```
autorag-server/
├── app/
│   ├── models/
│   │   ├── pipeline.py        ⭐ (D-3)
│   │   ├── evaluation_run.py  ⭐ (D-3)
│   │   └── ...                ⭐ (D-3 — all 9 tables)
│   ├── services/
│   │   ├── storage_service.py ⭐ (D-5 — Supabase Storage)
│   │   └── embedding_service.py ⭐ (D-12)
│   └── graph/nodes/
│       └── builder.py         ⭐ (D-12 integration)
├── migrations/
└── tests/
```

---

# 3. 🎯 Team Ownership

## You OWN

```
SQLAlchemy async models (D-3)
Supabase Storage upload integration (D-5)
Gemini Embedding 2 batch service (D-12)
Builder node (embedding → vector upsert)
```

---

## You DO NOT OWN

```
❌ Document parsing PDF/text extraction (Team 7 owns parser)
❌ PII masking (Team 7 D-6)
❌ Vector table creation (Team 6 D-10)
❌ Chunking strategies (Teams 6, 8)
❌ Hybrid search (Team 6 D-13)
```

---

# 4. Sprint Tasks

---

## D-3 — SQLAlchemy Async Models

### Branch

```
feature/backend-core-schema
```

### Objective

Create SQLAlchemy async ORM models for all 9 Supabase tables. These are the data layer used by every service.

### Tables to Model

```
organizations
users
pipelines
pipeline_versions
evaluation_runs
retrieval_chunks
experiment_runs
deployments
audit_log
```

### Key Rules (Rule 30)

```
✓ UUID v7 primary keys (time-sortable)
✓ organization_id on every table
✓ Async models (AsyncSession)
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

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/backend-core-schema
3. Implement all models in app/models/
4. Run pre-PR gate (Section 9)
5. git push origin feature/backend-core-schema
6. GitHub → New PR → base: development
7. Title: feat(db): D-3 SQLAlchemy async models for all 9 tables
8. Reviewers: Vikash Kumar, Mahesh Kumar
9. Labels: sprint-1, phase-d
```

---

## D-5 — Document Parser + Supabase Storage (shared with Team 7)

### Branch

```
feature/ingest-document-parser
```

### Objective

Upload parsed documents to Supabase Storage. Team 7 owns the PDF/text parser; Team 5 owns the Storage upload integration.

### Team 5 Responsibility (Storage side)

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
        ...

    async def get_document_url(
        self, pipeline_id: str, filename: str
    ) -> str:
        """Generate signed URL for document retrieval."""
        ...
```

### Coordinate with Team 7

```
Team 7 defines: ParsedPage interface
Team 5 defines: StorageService upload API
Both use: feature/ingest-document-parser branch
Agree on interface BEFORE coding
```

### Acceptance Criteria

```
✓ StorageService in app/services/storage_service.py
✓ upload_document() returns Supabase Storage URL
✓ Bucket naming: autorag-{organization_id}
✓ SUPABASE_SERVICE_ROLE_KEY from env (never hardcoded)
✓ Integration test: upload → retrieve URL → verify accessible
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/ingest-document-parser
   (coordinate with Team 7 — shared branch)
2. Implement StorageService
3. Run pre-PR gate
4. git push origin feature/ingest-document-parser
5. Title: feat(ingestion): D-5 Document parser + Supabase Storage
   Co-authored: Team 5 (Vikash) + Team 7 (Santosh V)
```

---

## D-12 — Gemini Embedding 2 Batch Service

### Branch

```
feature/gemini-embeddings
```

### Objective

Create a batch embedding service using Gemini Embedding 2 (`text-embedding-004`). Produces 768-dim vectors that feed into the Supabase Vector store.

### Key Constraints

```
Model:     text-embedding-004
Dimension: 768  ← FROZEN CONTRACT
Batch:     100 chunks per API call (configurable)
task_type: "retrieval_document" for chunks
           "retrieval_query" for queries
PII:       mask_pii() BEFORE every API call
```

### Input → Output

```
Chunk texts (PII-masked)
       ↓
EmbeddingService.embed_batch()
       ↓
List[List[float]]  (768-dim each)
       ↓
VectorService.upsert_chunks()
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

### How to Raise a PR

```
1. git checkout -b feature/gemini-embeddings
2. Implement EmbeddingService
3. Update builder node to call EmbeddingService
4. Run pre-PR gate
5. git push origin feature/gemini-embeddings
6. Title: feat(embeddings): D-12 Gemini Embedding 2 batch service (768-dim)
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-2 DB Schema | Team 1 | Sprint 1 | ✅ DONE — tables exist |
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE |
| D-6 PII Masking | Team 7 | Sprint 1 | D-12 calls mask_pii() |
| D-10 Vector Client | Team 6 | Sprint 2 | D-12 calls upsert_chunks() |

---

# 6. Architecture Overview

```
Ingestion Pipeline (Teams 5 + 7):

Document Upload
     ↓
Team 7: PDF Parser → ParsedPage
     ↓
Team 7: PII Masking
     ↓
Team 5: StorageService.upload_document()
     ↓
Chunking (Teams 6, 8)
     ↓
Team 5: EmbeddingService.embed_batch()   ← D-12
     ↓
Team 6: VectorService.upsert_chunks()
```

---

# 7. Rules & Governance

```
Rule 50  768-dim embedding dimension — frozen, never change
Rule 70  SUPABASE_SERVICE_ROLE_KEY from env (never hardcoded)
Rule 70  mask_pii() before every embed call
Rule 30  organization_id scoping on all storage paths
```

### Never

```
❌ Hardcode 768 as a magic number
   (use EMBEDDING_DIM = 768 constant)
❌ Embed raw user text without PII masking
❌ Commit SUPABASE_SERVICE_ROLE_KEY to git
❌ Embed with wrong task_type
   (document vs. query task_type degrades Recall@5)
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
GEMINI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
EMBEDDING_BATCH_SIZE=100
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
✅ feature/backend-core-schema     → development
✅ feature/ingest-document-parser  → development
✅ feature/gemini-embeddings       → development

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

---

# 11. Common Mistakes

```
❌ Hardcoding 768 inline (use EMBEDDING_DIM constant)
❌ Using wrong task_type for embeddings
❌ Skipping mask_pii() before embed call
❌ Using SUPABASE_SERVICE_ROLE_KEY in frontend code
❌ PR to main branch
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Vikash Kumar |
| D-5 Coordination | Santosh V (Team 7 lead) |
| Architecture | Mahesh Kumar |
| Supabase Storage | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |
