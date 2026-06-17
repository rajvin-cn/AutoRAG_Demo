# 🚀 Starter Kit — Team 7

**Team:** Team 7
**Lead:** Santosh V
**Members:** Santosh Kumar Biswal, Abhinit Binod

**Phase:** D
**Sprint:** Sprint 1 (D-5, D-6)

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
| Santosh V | Lead | Document Parser + ingestion pipeline |
| Santosh Kumar Biswal | Engineer | Multi-format parser (PDF, DOCX, TXT) |
| Abhinit Binod | Engineer | PII Detection + Masking functions |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Sprint 1 — Team 7 Critical Work
  D-5   ⏳ Document Parser (shared with Team 5)
  D-6   ⏳ PII Masking Functions
Phase E  ⏳ Future
Phase F  ⏳ Future
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
Both D-5 and D-6 can start immediately — no blockers.

D-5: Coordinate with Team 5 before writing code.
     Team 5 owns Storage upload; Team 7 owns Parser.
     Agree on ParsedPage interface first.

D-6: PII masking is called by EVERY agent team.
     Complete this early — it unblocks Teams 5, 6, 8.
```

---

### Read These Files First

```
.claude/rules/70-security.md
.claude/rules/ai-guardrails.md
.claude/rules/50-rag-system.md
.claude/docs/GRAPH_STATE.md
```

---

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

---

# 3. 🎯 Team Ownership

## You OWN

```
Document Parser (multi-format: PDF, DOCX, TXT)
ParsedPage data model
PII Detection + Masking Functions
mask_pii() function (called by ALL teams)
```

---

## You DO NOT OWN

```
❌ Supabase Storage upload (Team 5 D-5)
❌ Chunking strategies (Teams 6, 8)
❌ Embeddings (Team 5 D-12)
❌ Vector search (Team 6 D-10)
❌ LangGraph graph wiring (Team 4)
```

---

# 4. Sprint Tasks

---

## D-5 — Document Parser (shared with Team 5)

### Branch

```
feature/ingest-document-parser
```

### Objective

Parse uploaded PDF, DOCX, and TXT files into structured `ParsedPage` objects. Team 5 takes those pages and uploads them to Supabase Storage.

### ParsedPage Interface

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
Both use: feature/ingest-document-parser branch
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

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/ingest-document-parser
   (coordinate with Team 5 — shared branch)
3. Implement DocumentParser + ParsedPage
4. Run pre-PR gate (Section 9)
5. git push origin feature/ingest-document-parser
6. GitHub → New PR → base: development
7. Title: feat(ingestion): D-5 Document parser (PDF/DOCX/TXT)
8. Co-authored: Team 7 (Santosh V) + Team 5 (Vikash Kumar)
9. Reviewers: Santosh V, Mahesh Kumar
10. Labels: sprint-1, phase-d
```

---

## D-6 — PII Detection + Masking Functions

### Branch

```
feature/pii-masking
```

### Objective

Build the `mask_pii()` function used by ALL 9 agents before any LLM call, any vector write, and any GraphState write. This is a security-critical function.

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
✓ Masks emails, phones, tokens, passwords, AWS keys
✓ Returns masked string (never raises on any input)
✓ Idempotent: mask_pii(mask_pii(text)) == mask_pii(text)
✓ Does not log original text (PII violation)
✓ Unit tests: 6+ PII types confirmed masked
✓ Unit test: clean text passes through unchanged
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/pii-masking
2. uv add presidio-analyzer presidio-anonymizer
   OR implement with regex patterns (simpler, same contract)
3. Implement mask_pii()
4. Run pre-PR gate
5. git push origin feature/pii-masking
6. Title: feat(security): D-6 PII detection and masking functions
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE |
| D-2 DB Schema | Team 1 | Sprint 1 | ✅ DONE |

### Teams Waiting on You

```
Team 5   D-12 Embeddings  ← calls mask_pii() before embed
Team 6   D-13 Search      ← calls mask_pii() before query
Team 8   D-11 Chunking    ← calls mask_pii() before upsert
ALL      Every agent node ← mask_pii() is a platform contract
```

D-6 is a **platform-wide unlocker** — complete it as early as possible.

---

# 6. Architecture Overview

```
Ingestion Boundary:

Upload API (FastAPI)
      ↓
DocumentParser.parse()         ← Team 7 D-5
      ↓
ParsedPage list
      ↓
mask_pii(page.text)            ← Team 7 D-6
      ↓
StorageService.upload()        ← Team 5 D-5
      ↓
ChunkingStrategy.chunk()       ← Teams 6, 8
      ↓
EmbeddingService.embed_batch() ← Team 5 D-12
      ↓
VectorService.upsert_chunks()  ← Team 6 D-10
```

---

# 7. Rules & Governance

```
Rule 70  mask_pii() MANDATORY before every LLM call
Rule 70  mask_pii() MANDATORY before every vector write
Rule 70  mask_pii() MANDATORY before any GraphState write
Rule 70  Never log original (unmasked) text
```

### Hard Security Rules

```
PII in logs     → FORBIDDEN
PII in GraphState unmasked → FORBIDDEN
PII in vector rows → FORBIDDEN
PII in LLM prompts → FORBIDDEN
```

### Never

```
❌ Log the original text before masking
❌ Raise exceptions on PII input (mask and return)
❌ Skip masking for "short" or "safe-looking" inputs
❌ Make mask_pii() async (it must be sync — called everywhere)
```

---

# 8. Environment Setup

```bash
cd autorag-server
uv sync --all-groups

# D-5: install parsing libraries
uv add pypdf python-docx

# D-6: optional PII library (or use regex)
uv add presidio-analyzer presidio-anonymizer

docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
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
✅ feature/ingest-document-parser → development
✅ feature/pii-masking            → development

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
✓ DocumentParser handles PDF + DOCX + TXT
✓ ParsedPage TypedDict complete
✓ mask_pii() masks all 6 PII types
✓ mask_pii() is idempotent
✓ mask_pii() is synchronous
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
✓ Notify Teams 5, 6, 8 — PII masking ready to use
```

---

# 11. Common Mistakes

```
❌ Making mask_pii() async (breaks sync callers)
❌ Logging input text before masking
❌ Raising exceptions inside mask_pii() (return masked, never raise)
❌ Forgetting page_number in ParsedPage
❌ D-5 PR without coordinating with Team 5 on ParsedPage interface
❌ PR to main branch
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Santosh V |
| D-5 Coordination | Vikash Kumar (Team 5 lead) |
| PII Policy | Mahesh Kumar |
| Architecture | Mahesh Kumar |
| Security Review | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |
