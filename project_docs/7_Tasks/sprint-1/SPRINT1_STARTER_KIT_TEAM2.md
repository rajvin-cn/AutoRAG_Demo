# Sprint 1 Starter Kit — Team 2 (Lead: Mrityunjay)

**Phase**: D — Sprint 2 / Sprint 3 | **Start**: After D-1 through D-14 complete | D-1 ✅ DONE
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
| Mrityunjay | Lead — Evaluator Agent | @mrityunjay |
| Dorababu | Evaluator / RAGAS metrics | @dorababu |
| Mandar Aarondekar | Adversarial testing | @mandar |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Set up dev environment** — `cd autorag-server && uv sync --all-groups` + `docker compose up -d`
3. **Read the evaluator governance contract** — `.claude/rules/evaluator-standards.md` (14 rules — mandatory before any code)
4. **Monitor D-1 through D-14** — Team 2 does not start implementation until all Sprint 1 + Sprint 2 tasks are merged
5. **Design evaluator interfaces now** — draft `UnifiedScoreEvaluator`, `RAGASEvaluator`, `AdversarialEvaluator` class signatures while waiting

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 2 builds the **3-layer evaluation stack** — the quality authority of the entire AutoRAG platform. Evaluator outputs control deployment, retry, and HITL decisions.

### D-15 — Unified Score Formula Implementation

**Branch**: `feature/unified-score`
**Sprint**: 1.5 (starts after D-1 through D-14 complete)

**Formula (locked — do not modify weights without Architecture Review):**
```
Unified Score = (0.25 × Recall) + (0.35 × Quality) + (0.25 × Faithfulness)
                - (0.10 × Latency_penalty) - (0.05 × Cost_penalty)
```

**Score routing (hard gates — non-bypassable):**
| Score | Action |
|-------|--------|
| >= 0.85 | Autonomous ECS deployment |
| 0.70 – 0.84 | HITL approval required (Mahesh/Bhavesh) |
| < 0.70 | Retry/Improver loop triggered |
| faithfulness < 0.5 | HARD BLOCK regardless of total score |

**Acceptance criteria:**
- [ ] `UnifiedScoreEvaluator` service in `autorag-server/app/services/evaluator/`
- [ ] All 5 metric inputs validated (Recall, Quality, Faithfulness, Latency, Cost)
- [ ] `faithfulness < 0.5` raises `HardBlockError` — deployment cannot proceed
- [ ] Score stored in `evaluation_runs.unified_score` (NUMERIC 4,3)
- [ ] Score decision stored in `evaluation_runs.status` (`completed` or `blocked`)
- [ ] Unit tests with 100% coverage on routing logic
- [ ] `make lint` and `make test` pass

---

### D-16 — RAGAS Metrics Integration

**Branch**: `feature/ragas-metrics`
**Sprint**: 1.5

**Metrics to compute:**
- Context Precision
- Context Recall
- Answer Relevancy
- Faithfulness (primary safety gate)

**Acceptance criteria:**
- [ ] RAGAS pipeline integrated in `autorag-server/app/services/evaluator/ragas_evaluator.py`
- [ ] Results stored in `evaluation_runs.ragas_metrics` (JSONB)
- [ ] Faithfulness value fed into Unified Score calculator (D-15)
- [ ] Tests run against real Supabase PostgreSQL (no mocking the DB layer)
- [ ] `make lint` and `make test` pass

---

### D-17 — Adversarial Q&A Test Suite

**Branch**: `feature/adversarial-tests`
**Sprint**: 2

**Requirement**: 10-question unanswerable Q&A set. Any fabricated answer = hallucination failure = hard deployment block.

**Acceptance criteria:**
- [ ] 10-question adversarial dataset created in `security/guardrails/test-datasets/adversarial-qa.json`
- [ ] `AdversarialEvaluator` class in `autorag-server/app/services/evaluator/`
- [ ] `adversarial_pass_rate == 1.0` required for autonomous deployment
- [ ] Any fabricated answer sets `guardrail_blocked = True`
- [ ] Results stored in `evaluation_runs.adversarial_passed` (BOOLEAN)
- [ ] Integration test: full pipeline run with adversarial questions
- [ ] `make lint` and `make test` pass

[↑ Back to top](#-table-of-contents)

---

## 4. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh):

```bash
# From autorag-server/.env.dev
GEMINI_API_KEY=euri-<key>          # For LLM-based RAGAS metrics
KIMI_API_KEY=euri-<key>            # Fallback LLM
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...  # Supabase dev DB
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Backend only — never frontend
```

**Services to start:**
```bash
docker compose up -d               # Redis + local PostgreSQL mirror
cd autorag-server && uv run uvicorn app.main:app --reload
```

**Install dependencies:**
```bash
cd autorag-server && uv sync --all-groups
```

[↑ Back to top](#-table-of-contents)

---

## 5. Dependencies

**Team 2 cannot start until ALL of the following are DONE:**

| Prerequisite | Owner | Status |
|---|---|---|
| D-1 FastAPI shell | Team 10 | Pending |
| D-2 DB schema bootstrap | Team 1 | ✅ DONE |
| D-3 Core SQLAlchemy models | Team 5 | Pending |
| D-5 Ingestion pipeline | Team 5 | Pending |
| D-10 Vector client | Team 6 | Pending |
| D-14 Cohere reranker | TBD | Pending |

**Monitor the task tracker** — when D-1 through D-14 are all DONE, Team 2 kicks off.

[↑ Back to top](#-table-of-contents)

---

## 6. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Clone repo, checkout `development` branch
- [ ] Run `cd autorag-server && uv sync --all-groups`
- [ ] Confirm `docker compose up -d` works (Redis + PostgreSQL)
- [ ] Read `.claude/rules/evaluator-standards.md` — the evaluator governance contract
- [ ] Read `.claude/rules/ai-safety.md` — 3-layer eval stack spec
- [ ] Read `.claude/rules/ai-guardrails.md` — guardrail override rules
- [ ] Monitor D-1 through D-14 completion before starting implementation

[↑ Back to top](#-table-of-contents)

---

## 7. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/rules/evaluator-standards.md` | 14-rule evaluator governance — mandatory |
| `.claude/rules/ai-safety.md` | 3-layer eval stack: Unified Score + RAGAS + Adversarial |
| `.claude/rules/ai-guardrails.md` | When guardrails block deployment |
| `.claude/docs/API_SPEC.md` | Evaluator API endpoints |
| `.claude/specs/agents/` | Evaluator agent interface contract |
| `security/guardrails/test-datasets/` | Adversarial dataset location |

[↑ Back to top](#-table-of-contents)

---

## 8. Architecture Notes

- Evaluator is **Agent 5** in the 9-agent LangGraph loop
- Node: `async def evaluator_node(state: GraphState) -> GraphState`
- Reads from `GraphState.generated_answer`, `GraphState.retrieved_chunks`
- Writes to `GraphState.unified_score`, `GraphState.evaluation_result`
- Must log `x_trace_id` in every structured log line
- Must mask PII before any write to `GraphState` or Supabase
- Faithfulness hard block is **non-bypassable** — no human approval overrides it
- **Rule 86**: Evaluator reads `cost_usd` and `latency_ms` from `execution_trace` to apply the 5% cost penalty in Unified Score (`Score = 0.25R + 0.35Q + 0.25F − 0.10L − 0.05C`). High-cost pipelines directly reduce score — Evaluator does NOT re-calculate cost, it reads what LLMService wrote.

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

Update the status column for D-15, D-16, D-17 as you complete each task.
Branch: always commit to `development` branch only.
PR: open against `development`, not `main` or `testing`.

[↑ Back to top](#-table-of-contents)

---

## 11. Questions?

Slack / WhatsApp → **Mahesh Kumar** (lead coord) or **Mrityunjay** (team lead)
Evaluator governance → `.claude/rules/evaluator-standards.md`

[↑ Back to top](#-table-of-contents)

---

## 12. ✅ Team 2 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### D-15 — Hybrid Search (Dense + BM25)
- [ ] Dense vector search implemented via Supabase pgvector
- [ ] BM25 keyword search implemented alongside dense
- [ ] Hybrid score fusion (RRF or weighted sum) configured
- [ ] Results returned as ranked `retrieval_chunks` list
- [ ] `make lint` + `make test` pass
- [ ] Task D-15 marked DONE in `.claude/TASK_TRACKER.md`

### D-16 — Cohere Reranker Integration
- [ ] Cohere Rerank v3 wired as cross-encoder post-retrieval step
- [ ] BGE-Reranker fallback if Cohere unavailable
- [ ] Reranked results replace pre-ranked list in `GraphState`
- [ ] `make lint` + `make test` pass
- [ ] Task D-16 marked DONE in `.claude/TASK_TRACKER.md`

### D-17 — Unified Score Computation
- [ ] Formula: `0.25×Recall + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost`
- [ ] Result written to `evaluation_runs.unified_score`
- [ ] RAGAS metrics computed alongside (Context Precision, Recall, Relevancy)
- [ ] Faithfulness < 0.5 = hard block signal set in `GraphState`
- [ ] `make lint` + `make test` pass
- [ ] Task D-17 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No `.env` files or secrets in the diff

[↑ Back to top](#-table-of-contents)