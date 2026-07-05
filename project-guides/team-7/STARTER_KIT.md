# 🚀 Starter Kit — Team 7

**Team:** Team 7 | **Lead:** Santosh Kumar Biswal | **Members:** Santosh Kumar Biswal, Abhinit Binod
**Phase:** D + E + F | **Sprint:** All assigned tasks DONE — D-5 ✅, D-6 ✅ (PR #29 merged)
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
| Santosh Kumar Biswal | Lead | Document Parser + ingestion pipeline |
| Santosh Kumar Biswal | Engineer | Multi-format parser (PDF, DOCX, TXT) |
| Abhinit Binod | Engineer | PII Detection + Masking functions |

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ✅ Complete (Team 7 tasks)
  D-5   ✅ DONE — Document Parser (PDF/DOCX/TXT) — PR #29 merged, 29-Jun-2026
        Branch: feature/D-5-ingest-document-parser
  D-6   ✅ DONE — PII Masking Functions — PR #29 merged, 29-Jun-2026
        Branch: feature/D-6-pii-masking
        Teams 5, 6, 8 unblocked and consuming mask_pii()
Phase E  IN PROGRESS (14/17 -- E-12..E-14 PENDING)
Phase F  IN PROGRESS 67% (14/21 tasks done; F-10 BACKLOG, F-12 ✅ DONE, F-14..F-21 PENDING)
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Current Status

```
All Team 7 tasks are DONE (PR #29 merged 29-Jun-2026):

D-5   ✅ DONE — DocumentParser: PDF/DOCX/TXT → ParsedPage list
D-6   ✅ DONE — mask_pii() live; all 9 agent teams consuming it

mask_pii() is now used by Teams 5, 6, 8 and all LangGraph nodes.
ParsedPage interface is stable — Teams 5 and 6 building on top of it.

No further sprint work assigned to Team 7.
```

### Read These Files First

```
.claude/rules/70-security.md
.claude/rules/ai-guardrails.md
.claude/rules/50-rag-system.md
.claude/docs/GRAPH_STATE.md
```

### Your Important Folders

```
autorag-server/
├── app/
│   ├── rag/
│   │   └── ingestion/
│   │       ├── parser.py      ⭐ (D-5 — document parser)
│   │       └── models.py      ⭐ (D-5 — ParsedPage TypedDict)
│   └── services/
│       └── pii_service.py     ⭐ (D-6 — PII masking)
└── tests/
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
Document Parser (multi-format: PDF, DOCX, TXT)
ParsedPage data model
PII Detection + Masking Functions
mask_pii() function (called by ALL teams)
```

## You DO NOT OWN

```
❌ Supabase Storage upload (Team 5 D-5)
❌ Chunking strategies (Teams 6, 8)
❌ Embeddings (Team 5 D-12 ✅)
❌ Vector search (Team 6 D-10 ✅)
❌ LangGraph graph wiring (Team 4)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## D-5 — Document Parser (shared with Team 5)

### Branch

```
feature/D-5-ingest-document-parser
```

### Objective

Parse uploaded PDF, DOCX, and TXT files into structured `ParsedPage` objects. Team 5 takes those pages and uploads them to Supabase Storage.

### ParsedPage interface

```python
# autorag-server/app/rag/ingestion/models.py
from typing import TypedDict

class ParsedPage(TypedDict):
    text: str             # raw text content of the page
    page_number: int      # 1-indexed
    source_uri: str       # Supabase Storage URL (filled by Team 5)
    filename: str         # original filename
    file_type: str        # "pdf" | "docx" | "txt"
    char_count: int
```

### Parser

```python
# autorag-server/app/rag/ingestion/parser.py

class DocumentParser:
    def parse(self, file_bytes: bytes, filename: str) -> list[ParsedPage]:
        """Parse any supported format. Returns list of pages."""
        ext = filename.rsplit(".", 1)[-1].lower()
        if ext == "pdf":
            return self._parse_pdf(file_bytes, filename)
        elif ext == "docx":
            return self._parse_docx(file_bytes, filename)
        elif ext == "txt":
            return self._parse_txt(file_bytes, filename)
        else:
            raise ValueError(f"Unsupported format: {ext}")
```

### Coordinate with Team 5

```
Team 7 delivers: ParsedPage objects
Team 5 delivers: StorageService.upload_document()
Both use: feature/D-5-ingest-document-parser branch
Agree on ParsedPage interface BEFORE coding
```

### Acceptance Criteria

```
✓ DocumentParser in app/rag/ingestion/parser.py
✓ ParsedPage TypedDict in app/rag/ingestion/models.py
✓ Parses PDF (pypdf or pdfplumber)
✓ Parses DOCX (python-docx)
✓ Parses TXT (utf-8 decode)
✓ page_number populated on all pages
✓ Unsupported formats raise clear ValueError
✓ Unit tests: PDF + DOCX + TXT → ParsedPage list
✓ make lint + make test pass
```

---

## D-6 — PII Detection + Masking Functions

### Branch

```
feature/pii-masking
```

### Objective

Build the `mask_pii()` function used by ALL 9 agents Before any LLM call, any vector write, and any GraphState write. This is a security-critical function.

### PII to Mask

```
emails          → [EMAIL]
phone numbers   → [PHONE]
access tokens   → [TOKEN]
passwords       → [PASSWORD]
AWS keys        → [AWS_KEY]
Supabase keys   → [SUPABASE_KEY]
internal IDs    → [INTERNAL_ID]  (configurable)
```

### mask_pii() Contract

```python
# autorag-server/app/services/pii_service.py

def mask_pii(text: str) -> str:
    """
    Detect and mask all PII from text.
    Returns masked string. NEVER modifies input.
    Called before: LLM calls, vector writes, GraphState writes.
    """
    ...
```

### Acceptance Criteria

```
✓ mask_pii() in app/services/pii_service.py
✓ Masks emails, phones, tokens, passwords, AWS keys, Supabase keys
✓ Returns masked string (never raises on any input)
✓ Idempotent: mask_pii(mask_pii(text)) == mask_pii(text)
✓ Does not log original text (PII violation)
✓ Unit tests: 6+ PII types confirmed masked
✓ Unit test: clean text passes through unchanged
✓ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE |
| D-2 DB Schema | Team 1 | Sprint 1 | ✅ DONE |

### Teams Unblocked by Team 7

```
Team 5   D-12 ✅ Embeddings  — calls mask_pii() before embed (DONE)
Team 6   D-13 ✅ Search      — calls mask_pii() before query (DONE)
Team 8   D-11 ✅ Chunking    — calls mask_pii() before upsert (DONE)
ALL      Every agent node   — mask_pii() is a platform contract (LIVE)
```

D-6 delivered as a **platform-wide unlocker** — all teams are now consuming it.

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
Ingestion Boundary:

Upload API (FastAPI)
      ↓
DocumentParser.parse()         ← Team 7 D-5 ⭐
      ↓
ParsedPage list
      ↓
mask_pii(page.text)            ← Team 7 D-6 ⭐
      ↓
StorageService.upload()        ← Team 5 D-5
      ↓
ChunkingStrategy.chunk()       ← Teams 6, 8
      ↓
EmbeddingService.embed_batch() ← Team 5 D-12 ✅
      ↓
VectorService.upsert_chunks()  ← Team 6 D-10 ✅
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 70  mask_pii() MANDATORY Before every LLM call
Rule 70  mask_pii() MANDATORY Before every vector write
Rule 70  mask_pii() MANDATORY Before any GraphState write
Rule 70  Never log original (unmasked) text
```

### Hard Security Rules

```
PII in logs              → FORBIDDEN
PII in GraphState        → FORBIDDEN (Rule 60 + graph-state-governance Rule 6)
PII in vector rows       → FORBIDDEN
PII in LLM prompts       → FORBIDDEN
mask_pii() must be sync  → it is called from sync and async contexts
```

### Never

```
❌ Log the original text Before masking
❌ Raise exceptions on PII input (mask and return)
❌ Skip masking for "short" or "safe-looking" inputs
❌ Make mask_pii() async (must be sync — called everywhere)
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 8. Environment Setup

```bash
cd autorag-server
uv sync --all-groups

# D-5: install parsing libraries
uv add pypdf python-docx

# D-6: PII detection uses custom regex/pattern functions — no external library needed
# See: autorag-server/app/services/pii_masking.py (Custom PII Detection & Masking Functions)

docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwooekviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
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
✅ feature/D-5-ingest-document-parser → development
✅ feature/pii-masking            → development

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
✓ DocumentParser handles PDF + DOCX + TXT
✓ ParsedPage TypedDict complete
✓ mask_pii() masks all 6 PII types
✓ mask_pii() is idempotent
✓ mask_pii() is synchronous
✓ Ruee lint passes
✓ Pytest passes
✓ Mypy passes
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
✓ Notify Teams 5, 6, 8 — PII masking ready to use
```

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Making mask_pii() async (breaks sync callers)
❌ Logging input text Before masking
❌ Raising exceptions inside mask_pii() (return masked, never raise)
❌ Forgetting page_number in ParsedPage
❌ D-5 PR without coordinating with Team 5 on ParsedPage interface
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Santosh Kumar Biswal |
| D-5 Coordination | Vishal Prasad (Team 5 lead) |
| PII Policy | Mahesh Kumar |
| Architecture | Mahesh Kumar |
| Security Review | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## D-5 — Document Parser

### Step 1 — Create branch (coordinate with Team 5 first)

```bash
# Message Vishal Prasad (Team 5) BEFORE creating the branch
# Agree on ParsedPage interface BEFORE writing code

git checkout development
git pull origin development
git checkout -b feature/D-5-ingest-document-parser
```

### Step 2 — Work and commit incrementally

```bash
git add autorag-server/app/rag/ingestion/parser.py \
        autorag-server/app/rag/ingestion/models.py \
        autorag-server/tests/

git commit -m "feat(ingestion): D-5 Document parser (PDF/DOCX/TXT)

- DocumentParser in app/rag/ingestion/parser.py
- ParsedPage TypedDict in app/rag/ingestion/models.py
- PDF via pypdf, DOCX via python-docx, TXT via utf-8
- page_number populated on all pages
- ValueError on unsupported format
- Unit tests: PDF + DOCX + TXT → ParsedPage list

Co-authored-by: Vishal Prasad (Team 5)"
```

### Step 3 — Push and open PR

```bash
git push origin feature/D-5-ingest-document-parser
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/D-5-ingest-document-parser`

### Step 4 — PR title and body

**Title**: `feat(ingestion): D-5 Document parser (PDF/DOCX/TXT)`

**Body**:
```
## Summary
- DocumentParser handles PDF, DOCX, TXT
- ParsedPage TypedDict as shared interface with Team 5
- page_number, filename, file_type populated on all pages
- ValueError on unsupported file format

## Task
Closes D-5 (Team 7 side) — feature/D-5-ingest-document-parser
Related: Team 5 StorageService on same branch

## Testing
- [ ] Unit test: PDF → list of ParsedPage
- [ ] Unit test: DOCX → list of ParsedPage
- [ ] Unit test: TXT → list of ParsedPage
- [ ] Unit test: unsupported format → ValueError
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] No .env or secrets in diff
- [ ] Coordinated with Team 5 on ParsedPage interface
- [ ] TASK_TRACKER.md D-5 → DONE
```

### Step 5 — Request review

- Assign **Santosh Kumar Biswal** as reviewer
- Add **Vishal Prasad** as co-reviewer (shared branch)
- Post in team channel: "D-5 PR raised — coordinated with Team 5"

### Step 6 — after merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-5 to `DONE`.
Notify Teams 6 and 8: parser contract is now stable.

---

## D-6 — PII Masking Functions

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/pii-masking
```

### Step 2 — Commit

```bash
git add autorag-server/app/services/pii_service.py \
        autorag-server/tests/

git commit -m "feat(security): D-6 PII detection and masking functions

- mask_pii() in app/services/pii_service.py
- Masks: emails, phones, tokens, passwords, AWS keys, Supabase keys
- Returns masked string — never raises, never modifies input
- Idempotent: mask_pii(mask_pii(x)) == mask_pii(x)
- Synchronous — safe for all callers
- 6+ PII type unit tests + clean text passthrough test"
```

### Step 3 — Push and open PR

```bash
git push origin feature/pii-masking
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development`
- **Compare**: `feature/pii-masking`

### Step 4 — PR title and body

**Title**: `feat(security): D-6 PII detection and masking functions`

**Body**:
```
## Summary
- mask_pii() is the platform-wide PII masking contract
- Masks 6 PII types: email, phone, token, password, AWS key, Supabase key
- Synchronous, idempotent, never raises
- All agent nodes will import this Before LLM calls

## Task
Closes D-6 — feature/pii-masking

## Testing
- [ ] Unit test: each of 6 PII types masked correctly
- [ ] Unit test: clean text passes through unchanged
- [ ] Unit test: idempotent (double-mask = single-mask)
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] mask_pii() is sync (not async)
- [ ] TASK_TRACKER.md D-6 → DONE
```

### Step 5 — Reviewers

- Assign **Santosh Kumar Biswal**, co-review **Bhavesh Patel** (security)
- Mark as **high priority** — all teams blocked until merged

### Step 6 — after merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-6 to `DONE`.
**Notify Teams 5, 6, 8**: `from app.services.pii_service import mask_pii` is now available.

[↑ Back to top](#-table-of-contents)

---

# 14. ⚠️ MANDATORY — Before You Raise a PR

> CI will automatically block your merge if any of these fail.
> Run every step locally BEFORE raising a PR. No exceptions.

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
| Branch: `feature/pii-masking` | PR → `staging` |
| mask_pii() is sync | Make mask_pii() async |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

after each task merges into `development`:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Find the row for `D-5` or `D-6`
3. Change status from `PENDING` → `DONE`
4. Commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): update D-6 status to DONE"
git push origin development
```

5. Post in team channel: "D-6 DONE ✅ — mask_pii() available to all teams"

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| PII masking rules | [`.claude/rules/70-security.md`](../../.claude/rules/70-security.md) |
| AI guardrails (PII policy) | [`.claude/rules/ai-guardrails.md`](../../.claude/rules/ai-guardrails.md) |
| RAG ingestion spec | [`.claude/rules/50-rag-system.md`](../../.claude/rules/50-rag-system.md) |
| GraphState PII rules | [`.claude/rules/graph-state-governance.md`](../../.claude/rules/graph-state-governance.md) (Rule 6) |
| Graph state contract | [`.claude/docs/GRAPH_STATE.md`](../../.claude/docs/GRAPH_STATE.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Team blocker | Santosh Kumar Biswal (lead) |
| D-5 coordination | Vishal Prasad (Team 5 lead) |
| PII policy | Mahesh Kumar |
| Security review | Bhavesh Patel |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick Before clicking "Create PR".

### D-5 — Document Parser

```
- [ ] DocumentParser in app/rag/ingestion/parser.py
- [ ] ParsedPage TypedDict in app/rag/ingestion/models.py
- [ ] Parses PDF (pypdf or pdfplumber)
- [ ] Parses DOCX (python-docx)
- [ ] Parses TXT (utf-8 decode)
- [ ] page_number populated on all pages
- [ ] Unsupported format raises clear ValueError
- [ ] Unit test: PDF → ParsedPage list
- [ ] Unit test: DOCX → ParsedPage list
- [ ] Unit test: TXT → ParsedPage list
- [ ] ParsedPage interface agreed with Team 5 BEFORE coding
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No .env files or secrets in diff
- [ ] TASK_TRACKER.md D-5 → DONE
```

### D-6 — PII Masking Functions

```
- [ ] mask_pii() in app/services/pii_service.py
- [ ] Masks emails → [EMAIL]
- [ ] Masks phone numbers → [PHONE]
- [ ] Masks access tokens → [TOKEN]
- [ ] Masks passwords → [PASSWORD]
- [ ] Masks AWS keys → [AWS_KEY]
- [ ] Masks Supabase keys → [SUPABASE_KEY]
- [ ] Returns masked string — never raises
- [ ] Idempotent: double mask == single mask
- [ ] Function is synchronous (not async)
- [ ] Does not log original unmasked text
- [ ] Unit tests: 6+ PII types confirmed masked
- [ ] Unit test: clean text passes unchanged
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-6 → DONE
- [ ] Teams 5, 6, 8 notified: mask_pii() available
```

[↑ Back to top](#-table-of-contents)
