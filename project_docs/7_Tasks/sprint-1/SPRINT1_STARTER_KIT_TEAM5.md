# Sprint 1 Starter Kit — Team 5 (Lead: Vikash Kumar)

**Phase**: D — Sprint 1 | **Start**: Immediately (D-2 ✅ DONE) | **Audit fix (17-Jun-2026)**: D-19 🔴 AT RISK
**Updated**: 17-Jun-2026 | **Prepared by**: Mahesh Kumar (Coord)
**Live Dashboard**: [autorag-task-tracker.html](../autorag-task-tracker.html) | **Execution Board**: [.claude/TASK_TRACKER.md](../../../.claude/TASK_TRACKER.md) | **Hub**: [7_Tasks/README.md](../README.md)

---

## 📋 Table of Contents

1. [Team Members](#1-team-members)
2. [What to Do Right Now](#2-what-to-do-right-now)
3. [Your Sprint 1 Tasks](#3-your-sprint-1-tasks)
4. [Environment Setup](#4-environment-setup)
5. [Dependencies](#5-dependencies)
6. [Day-1 Checklist](#6-day-1-checklist)
7. [Key Files to Read First](#7-key-files-to-read-first)
8. [Architecture Notes](#8-architecture-notes)
9. [🚨 MANDATORY — Before You Raise a PR](#9--mandatory--before-you-raise-a-pr)
10. [How to Update the Task Tracker](#10-how-to-update-the-task-tracker)
11. [Questions?](#11-questions)

---

## 1. Team Members

| Name | Role | GitHub Handle |
|------|------|---------------|
| Vikash Kumar | Lead — Backend Core & Ingestion | @vikash |
| Vishal Prasad | Document Parser / Supabase Storage | @vishal |
| Ramgopal Gupta | Gemini Embedding pipeline | @ramgopal |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Start D-3 immediately** — no blockers; create branch `feature/backend-core-schema` today
3. **Set up dev environment** — `cd autorag-server && uv sync --all-groups` + `docker compose up -d`
4. **Read DB schema** — `.claude/docs/DB_SCHEMA.md` — understand `pipelines`, `pipeline_runs`, `retrieval_chunks` tables before writing any models
5. **Coordinate with Team 7** — D-5 (document parser + Supabase Storage) is shared; align on interfaces early

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 5 builds the **data backbone**: SQLAlchemy models, document ingestion, and embedding generation. These are foundational — downstream teams (Team 6, Team 2) depend on your work.

### D-3 — Core SQLAlchemy Models + Alembic Wiring

**Branch**: `feature/backend-core-schema`
**Owner**: Vikash Kumar (lead)
**Priority**: Start first — blocks D-5 and D-12

**What to build:**
- SQLAlchemy async models for all 9 tables (mapped to the Supabase schema bootstrapped by D-2)
- Alembic migration files (even though schema is already in Supabase, Alembic must be wired for future migrations)
- Repository layer: `OrganizationRepository`, `PipelineRepository`, `EvaluationRunRepository`

**Acceptance criteria:**
- [ ] Models in `autorag-server/app/models/` (one file per domain: `organization.py`, `pipeline.py`, etc.)
- [ ] All PKs use UUID v7 (`import uuid_utils; uuid_utils.uuid7()`)
- [ ] All tables include `organization_id` field + index
- [ ] Soft-delete pattern: `deleted_at TIMESTAMPTZ` (never hard-delete)
- [ ] `autorag-server/alembic/versions/` wired with `env.py` pointing to `DATABASE_URL`
- [ ] `alembic upgrade head` runs cleanly against dev Supabase (tables already exist — use `--autogenerate` carefully)
- [ ] Repository classes in `autorag-server/app/repositories/`
- [ ] pytest integration tests using real Supabase PostgreSQL (no mocking)
- [ ] `make lint` and `make test` pass

**Key constraint**: Every DB query must scope by `organization_id` — multi-tenant isolation is mandatory.

---

### D-5 — Document Parser + Supabase Storage Upload

**Branch**: `feature/ingest-document-parser`
**Owner**: Vishal Prasad
**Depends on**: D-3 (models must exist)

**What to build:**
- Document parser supporting PDF, DOCX, TXT, MD
- PII masking before any storage write (mandatory — use `app/services/pii_masker.py`)
- Upload parsed text to Supabase Storage bucket (`documents/`)
- Metadata written to `retrieval_chunks` table: `source_uri`, `chunk_strategy`, `page_number`

**Acceptance criteria:**
- [ ] Parser in `autorag-server/app/services/ingestion/document_parser.py`
- [ ] Supports: `.pdf` (pypdf2 or pdfplumber), `.docx` (python-docx), `.txt`, `.md`
- [ ] PII masking applied before any LLM call or Supabase write
- [ ] Files uploaded to Supabase Storage via `storage3` client
- [ ] `source_uri` stored as `supabase-storage://<bucket>/<path>`
- [ ] `chunk_strategy` and `page_number` written to `retrieval_chunks`
- [ ] Integration test: upload a real PDF, verify chunks in DB
- [ ] `make lint` and `make test` pass

**Security rule**: Raw PII must never enter `GraphState`, logs, or Supabase Storage. Mask first, write second.

---

### D-12 — Gemini Embedding 2 Batch Pipeline

**Branch**: `feature/gemini-embeddings`
**Owner**: Ramgopal Gupta
**Depends on**: D-3 (models), D-5 (parsed chunks to embed)

**What to build:**
- Batch embedding pipeline using Gemini Embedding 2 (768-dimension vectors — locked, do not change)
- Write embeddings to Supabase Vector (pgvector) table: `autorag_{pipeline_id}_{version}`
- Metadata required in each vector row: `source_uri`, `chunk_strategy`, `page_number`

**Acceptance criteria:**
- [ ] Embedder in `autorag-server/app/services/ingestion/embedder.py`
- [ ] Uses Gemini Embedding 2 via EURI API (`LLM_BASE_URL` + `GEMINI_API_KEY`)
- [ ] Embedding dimension = 768 (frozen contract — non-negotiable)
- [ ] Vector table naming: `autorag_{pipeline_id}_{version}` (per-pipeline isolation)
- [ ] Batch size configurable via env var `EMBEDDING_BATCH_SIZE` (default 50)
- [ ] Metadata fields `source_uri`, `chunk_strategy`, `page_number` stored with each vector
- [ ] Integration test: embed 10 chunks, verify in Supabase Vector via pgvector query
- [ ] LLM failover: Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 (set `state.llm_provider_used`)
- [ ] `make lint` and `make test` pass

[↑ Back to top](#-table-of-contents)

---

## 4. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh — all in `autorag-server/.env.dev`):

```bash
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Backend only — never in frontend/logs
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?ssl=require
GEMINI_API_KEY=euri-56bc35e96b5d5efe81c3e435549dcdc2fe2b4ec2405489c10230332854b84a35
KIMI_API_KEY=euri-56bc35e96b5d5efe81c3e435549dcdc2fe2b4ec2405489c10230332854b84a35
LLM_BASE_URL=https://api.euron.one/api/v1/euri
```

**Services to start:**
```bash
docker compose up -d               # Redis + local PostgreSQL mirror
cd autorag-server && uv sync --all-groups
cd autorag-server && uv run uvicorn app.main:app --reload
```

**Supabase Storage setup** (if bucket doesn't exist):
- Supabase Dashboard → Storage → New Bucket → name: `documents` → Public: No

[↑ Back to top](#-table-of-contents)

---

## 5. Dependencies

| Prerequisite | Owner | Status |
|---|---|---|
| D-2 DB schema bootstrap | Team 1 | ✅ DONE |

**Team 5 can start D-3 immediately.** D-5 and D-12 must wait for D-3.

Teams depending on Team 5:
- Team 6 D-10 depends on vector tables existing (D-12)
- Team 2 D-15/D-16 depends on ingestion complete (D-5)

[↑ Back to top](#-table-of-contents)

---

## 6. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Clone repo: `git checkout development`
- [ ] `cd autorag-server && uv sync --all-groups`
- [ ] `docker compose up -d` (verify Redis + PostgreSQL start)
- [ ] Open Supabase dashboard — verify 9 tables exist (D-2 done)
- [ ] Read `.claude/docs/DB_SCHEMA.md` — schema is a frozen contract
- [ ] Read `.claude/rules/30-database-postgres.md` — UUID v7, org_id, audit rules
- [ ] Read `.claude/rules/50-rag-system.md` — chunking + metadata requirements
- [ ] Create branch: `git checkout -b feature/backend-core-schema`
- [ ] Start D-3 implementation

[↑ Back to top](#-table-of-contents)

---

## 7. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/docs/DB_SCHEMA.md` | All 9 table schemas — frozen contract |
| `.claude/rules/30-database-postgres.md` | UUID v7, soft-delete, org_id, migrations |
| `.claude/rules/50-rag-system.md` | Chunking strategies, retrieval metadata, embedding spec |
| `.claude/rules/70-security.md` | PII masking before any write |
| `.claude/specs/database.md` | Deep technical data layer spec |
| `autorag-server/migrations/autorag_schema_supabase.sql` | Exact schema already in Supabase |

[↑ Back to top](#-table-of-contents)

---

## 8. Architecture Notes

- Agent 1 (Ingestion) in the 9-agent LangGraph loop
- Node: `async def ingestion_node(state: GraphState) -> GraphState`
- Writes to: `GraphState.chunks`, `GraphState.source_uri`
- Must mask PII before any write to GraphState or Supabase
- Vector table per pipeline: `autorag_{pipeline_id}_{version}` — never shared across orgs
- Embedding dimension 768 is a **frozen contract** — changing it breaks all existing vector tables

[↑ Back to top](#-table-of-contents)

---

## 9. 🚨 MANDATORY — Before You Raise a PR

> ⚠️ **CI will automatically block your merge if any of these fail.**
> Run every step locally BEFORE raising a PR. No exceptions.

---

### ✅ Step 1 — Lint Check
```bash
cd autorag-server
uv run ruff check app
```
🟢 **Expected:** `All checks passed!`
🔴 **If it fails:** Fix every ruff error before continuing. Do not suppress errors without understanding them.

---

### ✅ Step 2 — Run All Tests
```bash
uv run pytest tests/ -q
```
🟢 **Expected:** `X passed, 0 failed`
🔴 **If any test fails:** Fix your code. Do NOT raise a PR with failing tests.

---

### ✅ Step 3 — Type Check
```bash
uv run mypy app
```
🟢 **Expected:** `Success: no issues found`
🔴 **If it fails:** Add proper type annotations. Mypy errors = CI errors.

---

### ✅ Step 4 — Branch Rule *(non-negotiable)*

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` branch | PR → `main` |
| Branch name: `feature/your-task` | PR → `testing` |
| One task per branch | Mix multiple tasks in one branch |

---

### 🏁 One-Line Final Check
```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```
> 💡 **If CI turns 🔴 red after your PR** — do NOT ask leads to merge. Fix the issue, push to the same branch, CI re-runs automatically.

[↑ Back to top](#-table-of-contents)

---

## 10. How to Update the Task Tracker

File: `.claude/TASK_TRACKER.md`

Update D-3, D-5, D-12 status as you complete each. Branch to `development` only.
Open PRs against `development` — never against `main` or `testing`.

[↑ Back to top](#-table-of-contents)

---

## 11. Questions?

Slack / WhatsApp → **Vikash Kumar** (team lead) or **Mahesh Kumar** (coord)
DB questions → `.claude/docs/DB_SCHEMA.md` + `.claude/rules/30-database-postgres.md`
Embedding spec → `.claude/rules/50-rag-system.md`

[↑ Back to top](#-table-of-contents)

---

## 12. 🔴 Audit Fix Task — Added 17-Jun-2026

### D-19 — Fix audit_log CheckConstraint (cost_limit_exceeded missing) 🔴 AT RISK

**Branch**: `fix/audit-log-check-constraint`
**File**: `autorag-server/app/models/audit_log.py` (lines 50–57)
**Depends on**: D-4 (audit_log table must exist — already done via D-2)

**Issue**: `APPROVED_EVENT_TYPES` frozenset (line 39) includes `'cost_limit_exceeded'` as required by Rule 86, but the SQLAlchemy `CheckConstraint` on lines 50–57 does NOT include it. Any INSERT for a cost-limit audit event will raise a PostgreSQL constraint violation at runtime.

**Fix**: Add `'cost_limit_exceeded'` to the `IN (...)` clause inside the `CheckConstraint` so the Python set and the DB constraint stay in sync.

**Acceptance criteria**:
- `APPROVED_EVENT_TYPES` frozenset and `CheckConstraint` list are identical (both include `cost_limit_exceeded`)
- pytest integration test: insert an `audit_log` row with `event_type='cost_limit_exceeded'` — must succeed
- `make lint` passes (ruff + mypy)

---

## 13. ✅ Team 5 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### D-3 — Core SQLAlchemy Models + Alembic Wiring
- [ ] Models in `autorag-server/app/models/` (one file per domain)
- [ ] All PKs use UUID v7 (`uuid_utils.uuid7()`)
- [ ] All tables include `organization_id` field + index
- [ ] Soft-delete: `deleted_at TIMESTAMPTZ` on all domain tables
- [ ] `alembic/versions/` wired with `env.py` pointing to `DATABASE_URL`
- [ ] `alembic upgrade head` runs cleanly against dev Supabase
- [ ] Repository classes in `autorag-server/app/repositories/`
- [ ] pytest integration tests using real Supabase PostgreSQL (no mocking)
- [ ] `make lint` + `make test` pass
- [ ] Task D-3 marked DONE in `.claude/TASK_TRACKER.md`

### D-5 — Document Parser + Supabase Storage Upload
- [ ] PDF / DOCX / TXT parser implemented
- [ ] PII masking applied before upload (Custom PII — no Presidio)
- [ ] Files uploaded to Supabase Storage (correct bucket path)
- [ ] `source_uri` stored in `retrieval_chunks` table
- [ ] `make lint` + `make test` pass
- [ ] Coordinated with Team 7 (shared D-5 interface)
- [ ] Task D-5 marked DONE in `.claude/TASK_TRACKER.md`

### D-12 — Gemini Embedding Generation
- [ ] Embedding via `gemini-embedding-2` (768-dim — do not change)
- [ ] Embeddings stored in Supabase Vector table (`autorag_{pipeline_id}_{version}`)
- [ ] `chunk_strategy`, `source_uri`, `page_number` in metadata
- [ ] BGE-Reranker fallback wired if Cohere unavailable
- [ ] `make lint` + `make test` pass
- [ ] Task D-12 marked DONE in `.claude/TASK_TRACKER.md`

### D-19 — Audit Fix: CheckConstraint
- [ ] `APPROVED_EVENT_TYPES` frozenset and `CheckConstraint` IN clause are identical
- [ ] `'cost_limit_exceeded'` present in both
- [ ] pytest integration test: INSERT with `event_type='cost_limit_exceeded'` succeeds
- [ ] pytest integration test: INSERT with unknown event type raises constraint error
- [ ] `make lint` + `make test` pass
- [ ] Task D-19 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate (all tasks)
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No `.env` files or secrets in the diff

[↑ Back to top](#-table-of-contents)