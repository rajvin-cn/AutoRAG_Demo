# Sprint 1 Starter Kit — Team 7 (Lead: Santosh V)

**Phase**: D — Sprint 1 | **Start**: After D-3 (SQLAlchemy models) — coordinate with Team 5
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
| Santosh V | Lead — PII Masking + Document Parsing | @santoshv |
| Santosh Kumar Biswal | Document parser integration | @santoshkb |
| Abhinit Binod | PII detection + masking | @abhinit |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Set up dev environment** — `cd autorag-server && uv sync --all-groups` + `docker compose up -d`
3. **Read PII rules** — `.claude/rules/ai-guardrails.md` Rule 6 + `.claude/rules/70-security.md` (mandatory before writing any masking code)
4. **Coordinate with Team 5** — D-5 (document parser + Storage) is shared; align on `ParsedPage` interface before coding
5. **Wait for D-3 (Team 5) then start D-5/D-6** — your parser feeds into the PII masker; both land in the same Sprint 1 window

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 7 builds the **document ingestion security layer** — PII masking and document parsing that every document must pass through before entering the pipeline. This is a mandatory compliance boundary.

### D-5 — Document Parser + Supabase Storage (shared with Team 5)

**Branch**: `feature/ingest-document-parser`
**Owner**: Santosh V (Team 7 owns parser integration; Team 5 owns Supabase Storage upload)
**Depends on**: D-3 (SQLAlchemy models)

**What to build (Team 7 portion):**
- PDF and document parsing via **Unstructured.io** or **Docling**
- Extract raw text, page numbers, and document metadata
- Hand off parsed content to Team 5's Supabase Storage uploader

**Acceptance criteria (Team 7 portion):**
- [ ] Parser in `autorag-server/app/services/ingestion/document_parser.py`
- [ ] `async def parse_document(file_path: str) -> List[ParsedPage]` — returns pages with text + page_number
- [ ] Supports: PDF, DOCX, TXT (minimum); fallback error for unsupported types
- [ ] `ParsedPage` model: `{ page_number: int, content: str, source_uri: str }`
- [ ] Parser output feeds directly into PII masking (D-6) before any downstream use
- [ ] Unit tests: parse a sample PDF, verify page count and content extraction
- [ ] `make lint` and `make test` pass

---

### D-6 — Custom PII Detection & Masking (Team 7 — sole owner)

**Branch**: `feature/ingest-pii-masking`
**Owner**: Santosh V (Team 7)
**Depends on**: D-5 (parsed document text available)

**What to build:**
Custom PII Detection & Masking functions — mandatory before any text reaches Supabase Vector, LangGraph state, or LLM calls.

**PII types to detect and mask:**
| PII Type | Example | Masked As |
|----------|---------|-----------|
| Email addresses | user@company.com | `[EMAIL]` |
| Phone numbers | +91-9876543210 | `[PHONE]` |
| SSN / Aadhaar | 123-45-6789 | `[SSN]` |
| Credit card numbers | 4111 1111 1111 1111 | `[CARD]` |
| API keys / tokens | sk-abc123... | `[API_KEY]` |
| AWS credentials | AKIA... | `[AWS_KEY]` |
| Passwords (in text) | password: abc123 | `[PASSWORD]` |

**Acceptance criteria:**
- [ ] PII masker in `autorag-server/app/services/ingestion/pii_masker.py`
- [ ] `async def mask_pii(text: str) -> tuple[str, list[PIIMatch]]` — returns masked text + audit log of what was found
- [ ] `PIIMatch` model: `{ pii_type: str, start: int, end: int, replacement: str }`
- [ ] Regex-based detection for all 7 PII types above (no external API dependency)
- [ ] `PII_MASKING_ENABLED` env flag (must be `True` in dev/staging/production)
- [ ] Masking applied before any write to: `GraphState`, Supabase Vector, Supabase Storage metadata
- [ ] Auto-pause ingestion if unmasked PII detected post-scan (raise `PIILeakageError`)
- [ ] PII findings logged to `audit_log` with `event_type = "pii_detected"` — text content never logged
- [ ] Unit tests: verify each PII type is detected and masked correctly
- [ ] Integration test: full document → parse → mask → confirm no PII in output
- [ ] `make lint` and `make test` pass

**Critical rule (non-bypassable):**
```python
# Every LLM call and every Supabase write MUST go through this first
masked_text, pii_matches = await mask_pii(raw_text)
# Never pass raw_text directly to LLM or vector store
```

[↑ Back to top](#-table-of-contents)

---

## 4. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh — all in `autorag-server/.env.dev`):

```bash
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Backend only — never frontend
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?ssl=require
PII_MASKING_ENABLED=true           # Must be true in dev and above
```

**Install document parsing dependencies:**
```bash
cd autorag-server && uv add unstructured[pdf] docling
uv sync --all-groups
```

**Services to start:**
```bash
docker compose up -d
cd autorag-server && uv run uvicorn app.main:app --reload
```

[↑ Back to top](#-table-of-contents)

---

## 5. Dependencies

| Prerequisite | Owner | Status |
|---|---|---|
| D-2 DB schema bootstrap | Team 1 | Sprint 1 |
| D-3 SQLAlchemy models | Team 5 | Sprint 1 — blocks D-5 |

**Teams depending on Team 7:**
- Team 5 (D-5 shared) — ingestion pipeline needs parsed + masked text
- All downstream agents — PII masking is mandatory before any LLM call or vector write

[↑ Back to top](#-table-of-contents)

---

## 6. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Clone repo: `git checkout development`
- [ ] `cd autorag-server && uv sync --all-groups`
- [ ] `docker compose up -d`
- [ ] Read `.claude/rules/70-security.md` — PII masking requirements
- [ ] Read `.claude/rules/ai-guardrails.md` — Rule 6 (PII leakage is forbidden)
- [ ] Read `.claude/docs/DB_SCHEMA.md` — `audit_log` table structure for PII events
- [ ] Monitor D-3 completion before starting D-5/D-6 implementation

[↑ Back to top](#-table-of-contents)

---

## 7. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/rules/70-security.md` | PII masking is mandatory — Rule 70 |
| `.claude/rules/ai-guardrails.md` | Rule 6: PII leakage forbidden in logs, state, checkpoints |
| `.claude/rules/ai-safety.md` | PII must be masked before any LLM call |
| `.claude/docs/DB_SCHEMA.md` | `audit_log` table — where PII detection events are recorded |
| `.claude/rules/60-agents.md` | Ingestion node pattern (Agent 1 in 9-agent loop) |

[↑ Back to top](#-table-of-contents)

---

## 8. Architecture Notes

- Team 7 implements the **Ingestion Agent (Agent 1)** security boundary
- Ingestion node: `async def ingestion_node(state: GraphState) -> GraphState`
  - Reads: `GraphState.documents`, writes: `GraphState.chunks` (after PII masking)
- **PII masking is non-bypassable** — no human approval can override a PII leak
- Every PII detection event must be written to `audit_log` (INSERT ONLY — never UPDATE/DELETE)
- PII masker must be called before any write to GraphState, Supabase Vector, or LLM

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

Update D-5 and D-6 status as you complete each. Branch: `development` only.
PR must be against `development` — never `main` or `testing`.

[↑ Back to top](#-table-of-contents)

---

## 11. Questions?

Slack / WhatsApp → **Santosh V** (team lead) or **Mahesh Kumar** (coord)
PII policy → `.claude/rules/ai-guardrails.md` Rule 6
Security rules → `.claude/rules/70-security.md`

[↑ Back to top](#-table-of-contents)

---

## 12. ✅ Team 7 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### D-5 — Document Parser + Supabase Storage (Shared with Team 5)
- [ ] Align interface with Team 5 lead (Vikash Kumar) before starting
- [ ] Supported formats: PDF, DOCX, TXT
- [ ] PII detection + masking applied before any upload (Custom PII — no Presidio)
- [ ] Masked file uploaded to Supabase Storage with correct bucket path
- [ ] `source_uri` returned and stored for downstream chunking
- [ ] `make lint` + `make test` pass
- [ ] Task D-5 marked DONE in `.claude/TASK_TRACKER.md`

### D-6 — Semantic + Hierarchical Chunking Adapters
- [ ] Semantic chunking: sentence-boundary aware, 512-token target
- [ ] Hierarchical chunking: parent/child chunks (parent ≤ 2048 tokens, child ≤ 256)
- [ ] Late chunking: token-level embedding with full-doc context (for long docs)
- [ ] `chunk_strategy` enum stored in `retrieval_chunks.metadata`
- [ ] `page_number` and `source_uri` in every chunk metadata record
- [ ] No flat fixed-size chunking for documents > 50 pages (Rule 50)
- [ ] pytest tests for each strategy with sample documents
- [ ] `make lint` + `make test` pass
- [ ] Task D-6 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No unmasked PII flows past the ingestion boundary

[↑ Back to top](#-table-of-contents)