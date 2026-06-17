# 🚀 Starter Kit — Team 8

**Team:** Team 8
**Lead:** Gopinadh Bapatla
**Members:** Adithya Boyapati

**Phase:** D
**Sprint:** Sprint 2 (D-11 LateChunker) → Sprint 3 (D-14 Cohere Rerank)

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
| Gopinadh Bapatla | Lead | LateChunker + Cohere Rerank |
| Adithya Boyapati | Engineer | Reranker + BGE fallback |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Sprint 2 + Sprint 3
  D-11  ⏳ LateChunker (Sprint 2)
  D-14  🔜 Cohere Rerank v3 + BGE fallback (Sprint 3)
Phase E  ⏳ Future
Phase F  ⏳ Future
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
D-11 LateChunker runs in parallel with Team 6's chunkers.
Branch: feature/chunking-adapters (shared with Team 6)
Coordinate with Sohail Sheikh before starting.

D-14 Cohere Rerank depends on D-13 (Team 6 Hybrid Search).
Wait for D-13 to merge before starting D-14.
```

---

### Read These Files First

```
.claude/rules/50-rag-system.md
.claude/rules/70-security.md
.claude/docs/GRAPH_STATE.md
autorag-server/app/rag/chunking/base.py  (after Team 6 merges D-11 base)
```

---

### Your Important Folders

```
autorag-server/
├── app/
│   ├── rag/
│   │   ├── chunking/
│   │   │   └── late.py          ⭐ (D-11)
│   │   └── retrieval/
│   │       └── reranker.py      ⭐ (D-14)
│   └── services/
│       └── rerank_service.py    ⭐ (D-14)
└── tests/
```

---

# 3. 🎯 Team Ownership

## You OWN

```
LateChunker (D-11)
Cohere Rerank v3 service (D-14)
BGE-Reranker fallback (D-14)
Compressor node integration
```

---

## You DO NOT OWN

```
❌ SemanticChunker (Team 6 D-11)
❌ HierarchicalChunker (Team 6 D-11)
❌ BaseChunker ABC (Team 6 D-11)
❌ Dense / BM25 / RRF search (Team 6 D-13)
❌ Gemini Embeddings (Team 5 D-12)
❌ PII masking (Team 7 D-6)
```

---

# 4. Sprint Tasks

---

## D-11 — LateChunker

### Branch

```
feature/chunking-adapters
```

**(shared with Team 6 — coordinate before merging)**

### Objective

Implement LateChunker using the BaseChunker ABC defined by Team 6. Late chunking uses embedding-aware boundaries rather than character/semantic splits — best for technical documents where meaning spans paragraphs.

### LateChunker

```python
# autorag-server/app/rag/chunking/late.py
from app.rag.chunking.base import BaseChunker

class LateChunker(BaseChunker):
    """
    Embedding-aware chunking.
    Splits at embedding boundary shifts rather than character/sentence.
    chunk_strategy = "late"
    Best for: technical docs, API references, code documentation.
    """
    def chunk(self, text: str, metadata: dict) -> list[dict]:
        ...
```

### Required Metadata on Each Chunk

```python
{
    "text": "...",
    "chunk_strategy": "late",     # MANDATORY
    "source_uri": "...",          # MANDATORY
    "page_number": 1,             # MANDATORY
    "organization_id": "...",     # MANDATORY
}
```

### Acceptance Criteria

```
✓ LateChunker in app/rag/chunking/late.py
✓ Extends BaseChunker (not standalone class)
✓ chunk_strategy = "late" in output metadata
✓ source_uri, page_number, organization_id in all chunks
✓ Unit tests pass
✓ make lint + make test pass
✓ Coordinated merge with Team 6's chunkers
```

### How to Raise a PR

```
1. Coordinate with Sohail Sheikh (Team 6)
   — they own the base class and branch
2. git checkout feature/chunking-adapters
3. Add late.py to app/rag/chunking/
4. Run pre-PR gate (Section 9)
5. git push origin feature/chunking-adapters
6. Title: feat(chunking): D-11 LateChunker implementation
   (Team 6 merges all three chunkers together)
```

---

## D-14 — Cohere Rerank v3 + BGE Fallback

### Branch

```
feature/cohere-reranker
```

### Objective

Add cross-encoder reranking as Stage 4 of the 4-stage retrieval stack. Cohere Rerank v3 is primary; BGE-Reranker is the fallback when Cohere is unavailable.

### 4-Stage Retrieval (Full Stack)

```
Stage 1: Dense search  (Team 6 D-13)
Stage 2: BM25 search   (Team 6 D-13)
Stage 3: RRF fusion    (Team 6 D-13)
Stage 4: Reranker      ← Team 8 D-14 (YOU ARE HERE)
              ↓
      retrieved_chunks → GraphState
```

### Reranker Failover Chain

```
Cohere Rerank v3
       ↓ (on failure)
BGE-Reranker (local)
       ↓ (on failure)
Return RRF results as-is (no reranking)
```

### RerankService Contract

```python
# autorag-server/app/services/rerank_service.py

class RerankService:
    async def rerank(
        self,
        query: str,
        chunks: list[dict],
        top_k: int = 5,
    ) -> list[dict]:
        """
        Rerank chunks using cross-encoder.
        Falls back to BGE if Cohere fails.
        Returns top_k chunks sorted by rerank score.
        """
```

### Acceptance Criteria

```
✓ RerankService in app/services/rerank_service.py
✓ Primary: Cohere Rerank v3 (cohere Python SDK)
✓ Fallback: BGE-Reranker (local sentence-transformers)
✓ COHERE_API_KEY from env (never hardcoded)
✓ Fallback triggered on Cohere API error
✓ Compressor node uses RerankService output
✓ PII masked on query before rerank call
✓ Integration test: rerank improves rank ordering
✓ Integration test: Cohere failure → BGE fallback
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/cohere-reranker
3. uv add cohere sentence-transformers
4. Implement RerankService
5. Run pre-PR gate (Section 9)
6. git push origin feature/cohere-reranker
7. GitHub → New PR → base: development
8. Title: feat(retrieval): D-14 Cohere Rerank v3 + BGE fallback
9. Reviewers: Gopinadh Bapatla, Mahesh Kumar
10. Labels: sprint-3, phase-d
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-6 PII Masking | Team 7 | Sprint 1 | mask query before rerank |
| D-11 BaseChunker | Team 6 | Sprint 2 | LateChunker extends it |
| D-13 Hybrid Search | Team 6 | Sprint 3 | provides chunks to rerank |

### Teams Waiting on You

```
Team 2   D-15 Evaluator  ← RAGAS runs on final retrieved_chunks
         Recall@5 measured after reranking
```

---

# 6. Architecture Overview

```
4-Stage Retrieval Stack:

Dense → BM25 → RRF     ← Team 6 D-13
                ↓
        top 10 chunks
                ↓
  RerankService.rerank()  ← Team 8 D-14 ⭐
  (Cohere v3 → BGE fallback)
                ↓
        top 5 chunks
                ↓
  GraphState.retrieved_chunks
                ↓
  Team 2 D-15 Evaluator
```

---

# 7. Rules & Governance

```
Rule 50  Cohere Rerank v3 → BGE-Reranker fallback chain mandatory
Rule 70  COHERE_API_KEY from env only
Rule 70  mask_pii() on query before rerank call
Rule 85  Log provider used (cohere | bge) per rerank call
```

### Never

```
❌ Hardcode COHERE_API_KEY
❌ Skip fallback — BGE must activate on Cohere failure
❌ Rerank unmasked user queries
❌ Return more than top_k results from rerank
```

---

# 8. Environment Setup

```bash
cd autorag-server
uv add cohere sentence-transformers
uv sync --all-groups

docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
COHERE_API_KEY=<key>
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
DATABASE_URL=postgresql+asyncpg://...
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
✅ feature/chunking-adapters → development (coordinate with Team 6)
✅ feature/cohere-reranker   → development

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
✓ LateChunker extends BaseChunker with correct metadata
✓ Cohere Rerank v3 primary reranker working
✓ BGE-Reranker fallback activates on Cohere failure
✓ PII masked before rerank call
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
```

---

# 11. Common Mistakes

```
❌ LateChunker not extending BaseChunker
❌ Missing chunk_strategy = "late" in metadata
❌ Hardcoding COHERE_API_KEY
❌ No fallback when Cohere API fails
❌ Reranking unmasked query text
❌ PR to main branch
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Gopinadh Bapatla |
| D-11 Branch Coordination | Sohail Sheikh (Team 6) |
| Cohere API Access | Bhavesh Patel |
| Architecture | Mahesh Kumar |
| Production Issue | Mahesh + Bhavesh |
