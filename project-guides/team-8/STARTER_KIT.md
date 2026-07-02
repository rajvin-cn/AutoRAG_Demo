# 🚀 Starter Kit — Team 8

**Team:** Team 8 | **Lead:** Gopinadh Bapatla | **Members:** Adithya Boyapati
**Phase:** D + E + F | **Sprint:** D-11 ✅ DONE, D-14 🔴 PENDING (app/retrieval/reranker.py is a stub — `raise NotImplementedError`, verified 30-Jun-2026) — F-12 🚨 IMMEDIATE (ADR-006 approved 02-Jul-2026)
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
| Gopinadh Bapatla | Lead | LateChunker + Cohere Rerank |
| Adithya Boyapati | Engineer | Reranker + BGE fallback |

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⚠️ Team 8: D-11 done, D-14 incomplete (verified 30-Jun-2026)
  D-11  ✅ DONE — LateChunker merged PR #16, 26-Jun-2026
        → app/rag/chunking/late.py — extends BaseChunker, chunk_strategy="late"
  D-14  🔴 PENDING — Cohere Rerank v3 + BGE fallback NOT built
        → app/retrieval/reranker.py is a stub: `async def rerank(...): raise NotImplementedError`
        → 4-stage retrieval stack is NOT complete — rerank stage is missing
Phase E  ✅ Complete for Team 8 tasks (Team 8 has no Phase E tasks)
Phase F  ⏸ 10/13 complete — F-12 IMMEDIATE (ADR-006 approved 02-Jul-2026)
  F-12  🚨 IMMEDIATE — ADR-006 approved by Mahesh Kumar (02-Jul-2026). Code merged.
        Next action (Team 5 / Vishal Prasad): cd autorag-server && uv run alembic upgrade 0006
        Blocks Prometheus autorag_agent_cost_usd_total + MLflow cost_per_query_usd
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Your Current Goal

```
D-14 needs implementation (verified 30-Jun-2026):

D-11  ✅ DONE — LateChunker (chunk_strategy="late") — merged PR #16
D-14  🔴 PENDING — Cohere Rerank v3 + BGE fallback — build app/retrieval/reranker.py
      4-stage retrieval stack is NOT complete until D-14 is implemented.

One task is pending Architecture Review (cannot proceed without approval):

F-12  🚨 IMMEDIATE — ADR-006 APPROVED (Mahesh Kumar, 02-Jul-2026).
      Code already merged: agent_metrics_repository.py + llm_service.py wired.
      Action (Team 5 / Vishal Prasad): cd autorag-server && uv run alembic upgrade 0006
      Until applied: every LLM call logs "agent_metrics_insert_failed" silently.
```

### Read These Files First

```
.claude/rules/50-rag-system.md
.claude/rules/70-security.md
.claude/docs/GRAPH_STATE.md
autorag-server/app/rag/chunking/base.py  ← after Team 6 merges D-11 base
```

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

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
LateChunker (D-11)
Cohere Rerank v3 service (D-14)
BGE-Reranker fallback (D-14)
Compressor node integration
```

## You DO NOT OWN

```
❌ SemanticChunker (Team 6 D-11)
❌ HierarchicalChunker (Team 6 D-11)
❌ BaseChunker ABC (Team 6 D-11)
❌ Dense / BM25 / RRF search (Team 6 D-13 ✅)
❌ Gemini Embeddings (Team 5 D-12 ✅)
❌ PII masking (Team 7 D-6)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## D-11 — LateChunker

### Branch

```
feature/D-11-chunking-adapters
```

**(shared with Team 6 — coordinate with Sohail Sheikh before merging)**

### Objective

Implement LateChunker using the BaseChunker ABC defined by Team 6. Late chunking uses embedding-aware boundaries — best for technical documents where meaning spans paragraphs.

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

---

## D-14 — Cohere Rerank v3 + BGE Fallback

### Branch

```
feature/D-14-cohere-reranker
```

### Objective

Add cross-encoder reranking as Stage 4 of the 4-stage retrieval stack. Cohere Rerank v3 is primary; BGE-Reranker is the fallback when Cohere is unavailable.

### 4-Stage Retrieval (Full Stack)

```
Stage 1: Dense search  (Team 6 D-13 ✅)
Stage 2: BM25 search   (Team 6 D-13 ✅)
Stage 3: RRF fusion    (Team 6 D-13 ✅)
Stage 4: Reranker      ← Team 8 D-14 (YOU ARE HERE)
              ↓
      retrieved_chunks → GraphState
```

### Reranker Failover Chain

```
Cohere Rerank v3
       ↓ (on failure)
BGE-Reranker (local sentence-transformers)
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
✓ Fallback: BGE-Reranker (sentence-transformers)
✓ COHERE_API_KEY from env (never hardcoded)
✓ Fallback triggered on Cohere API error
✓ Compressor node uses RerankService output
✓ PII masked on query before rerank call
✓ Integration test: rerank improves rank ordering
✓ Integration test: Cohere failure → BGE fallback activates
✓ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-6 PII Masking | Team 7 | Sprint 1 | mask query before rerank |
| D-11 BaseChunker | Team 6 | Sprint 2 | LateChunker extends it |
| D-13 ✅ Hybrid Search | Team 6 | Sprint 3 | provides chunks to rerank |

### Teams Unblocked by Team 8

```
Team 2   D-15 Evaluator ✅ DONE — RAGAS ran on final retrieved_chunks (D-14 delivered)
         Recall@5 measured after Cohere reranking — retrieval stack fully operational
```

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
4-Stage Retrieval Stack:

Dense → BM25 → RRF     ← Team 6 D-13 ✅
                ↓
        top 10 chunks
                ↓
  RerankService.rerank()  ← Team 8 D-14 ⭐
  (Cohere v3 → BGE fallback → RRF as-is)
                ↓
        top 5 chunks
                ↓
  GraphState.retrieved_chunks
                ↓
  Team 2 D-15 Evaluator (RAGAS Recall@5)
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 50  Cohere Rerank v3 → BGE-Reranker fallback chain mandatory
Rule 70  COHERE_API_KEY from env only — never hardcoded
Rule 70  mask_pii() on query before rerank call
Rule 85  Log provider used (cohere | bge) per rerank call
```

### Never

```
❌ Hardcode COHERE_API_KEY
❌ Skip fallback — BGE must activate on Cohere failure
❌ Rerank unmasked user queries
❌ Return more than top_k results from rerank
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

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
✅ feature/D-11-chunking-adapters → development (coordinate with Team 6)
✅ feature/D-14-cohere-reranker   → development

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

[↑ Back to top](#-table-of-contents)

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

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Gopinadh Bapatla |
| D-11 Branch Coordination | Sohail Sheikh (Team 6) |
| Cohere API Access | Bhavesh Patel |
| Architecture | Mahesh Kumar |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## D-11 — LateChunker

### Step 1 — Coordinate with Team 6 FIRST

```bash
# Message Sohail Sheikh (Team 6 lead) BEFORE touching the branch
# They own: BaseChunker ABC, SemanticChunker, HierarchicalChunker
# You own: LateChunker only

# Pull their latest work before adding yours
git checkout development && git pull origin development
git checkout feature/D-11-chunking-adapters
git pull origin feature/D-11-chunking-adapters
```

### Step 2 — Add LateChunker and commit

```bash
git add autorag-server/app/rag/chunking/late.py \
        autorag-server/tests/

git commit -m "feat(chunking): D-11 LateChunker implementation

- LateChunker extends BaseChunker in app/rag/chunking/late.py
- chunk_strategy = 'late' in all output metadata
- source_uri, page_number, organization_id populated
- Unit tests for embedding-aware boundary detection"
```

### Step 3 — Push

```bash
git push origin feature/D-11-chunking-adapters
```

> **Note:** Team 6 creates the PR since they own the branch. You push your commits to the shared branch and they include your changes in their merge.

### Step 4 — PR body contribution

Send Sohail Sheikh this text to include in the PR:

```
### Team 8 — LateChunker (D-11)
- LateChunker in app/rag/chunking/late.py
- Extends BaseChunker
- chunk_strategy = "late", metadata complete
- Unit tests pass
```

### Step 5 — After merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-11 to `DONE`.

---

## D-14 — Cohere Rerank v3 + BGE Fallback

### Step 1 — Create branch (after D-13 ✅ merges)

```bash
git checkout development && git pull origin development
git checkout -b feature/D-14-cohere-reranker
```

### Step 2 — Install dependencies and commit

```bash
uv add cohere sentence-transformers

git add autorag-server/app/services/rerank_service.py \
        autorag-server/tests/ \
        autorag-server/pyproject.toml \
        autorag-server/uv.lock

git commit -m "feat(retrieval): D-14 Cohere Rerank v3 + BGE fallback

- RerankService in app/services/rerank_service.py
- Primary: Cohere Rerank v3 (cohere SDK)
- Fallback: BGE-Reranker (sentence-transformers)
- COHERE_API_KEY from env — never hardcoded
- mask_pii() applied to query before rerank
- Integration test: Cohere failure → BGE activates
- Logs provider used per call (cohere | bge)"
```

### Step 3 — Push and open PR

```bash
git push origin feature/D-14-cohere-reranker
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/D-14-cohere-reranker`

### Step 4 — PR title and body

**Title**: `feat(retrieval): D-14 Cohere Rerank v3 + BGE fallback`

**Body**:
```
## Summary
- RerankService with Cohere v3 primary → BGE fallback → RRF as-is
- COHERE_API_KEY loaded from env (never hardcoded)
- mask_pii() applied to query before every rerank call
- Logs provider used per call for observability

## Task
Closes D-14 — feature/D-14-cohere-reranker
Depends on: D-13 ✅ (Team 6 Hybrid Search) — must be merged first

## Testing
- [ ] Integration test: Cohere reranks correctly
- [ ] Integration test: Cohere API error → BGE activates
- [ ] PII masked before rerank call verified
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] COHERE_API_KEY not in diff
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-14 → DONE
- [ ] Team 2 notified (Evaluator can now use reranked chunks)
```

### Step 5 — Reviewers

- Assign **Gopinadh Bapatla**, co-review **Mahesh Kumar**
- Post in team channel: "D-14 PR raised — reranker ready"

### Step 6 — After merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-14 to `DONE`.
Notify Team 2: full 4-stage retrieval stack is now live.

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
| Coordinate with Team 6 on shared branch | Hardcode COHERE_API_KEY |
| mask_pii() before every rerank call | Rerank unmasked queries |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

After each task merges into `development`:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Find the row for `D-11` or `D-14`
3. Change status from `PENDING` → `DONE`
4. Commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): update D-14 status to DONE"
git push origin development
```

5. Post in team channel: "D-14 DONE ✅ — 4-stage retrieval stack complete"

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| RAG retrieval stack rules | [`.claude/rules/50-rag-system.md`](../../.claude/rules/50-rag-system.md) |
| Security + PII rules | [`.claude/rules/70-security.md`](../../.claude/rules/70-security.md) |
| Agent cost/latency (logging provider) | [`.claude/rules/86-cost-latency-monitoring.md`](../../.claude/rules/86-cost-latency-monitoring.md) |
| GraphState field ownership | [`.claude/docs/GRAPH_STATE.md`](../../.claude/docs/GRAPH_STATE.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| BaseChunker ABC | `autorag-server/app/rag/chunking/base.py` (after Team 6 merges) |
| D-11 branch coordination | Sohail Sheikh (Team 6 lead) |
| Cohere API access | Bhavesh Patel |
| Architecture questions | Mahesh Kumar |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick before clicking "Create PR".

### D-11 — LateChunker

```
- [ ] LateChunker in app/rag/chunking/late.py
- [ ] Extends BaseChunker (not standalone)
- [ ] chunk_strategy = "late" in all output metadata
- [ ] source_uri populated on every chunk
- [ ] page_number populated on every chunk
- [ ] organization_id populated on every chunk
- [ ] Unit tests pass
- [ ] Coordinated with Team 6 (Sohail Sheikh) before merge
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No .env or secrets in diff
- [ ] TASK_TRACKER.md D-11 → DONE
```

### D-14 — Cohere Rerank v3 + BGE Fallback

```
- [ ] RerankService in app/services/rerank_service.py
- [ ] Primary: Cohere Rerank v3 (cohere SDK)
- [ ] Fallback: BGE-Reranker (sentence-transformers)
- [ ] COHERE_API_KEY from env — never hardcoded
- [ ] Fallback activates on any Cohere API error
- [ ] Tertiary: return RRF results as-is if BGE fails
- [ ] mask_pii() applied to query before rerank call
- [ ] Compressor node uses RerankService output
- [ ] Provider logged per call (cohere | bge)
- [ ] Integration test: Cohere failure → BGE activates
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] COHERE_API_KEY not in diff
- [ ] TASK_TRACKER.md D-14 → DONE
- [ ] Team 2 notified: 4-stage retrieval stack complete
```

[↑ Back to top](#-table-of-contents)
