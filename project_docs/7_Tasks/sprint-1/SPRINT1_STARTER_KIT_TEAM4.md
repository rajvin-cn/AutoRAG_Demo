# Sprint 1 Starter Kit — Team 4 (Lead: Vanishree)

**Phase**: D — Sprint 1 | **Status**: D-1 ✅ DONE — Active Sprint
**Updated**: 17-Jun-2026 | **Prepared by**: Mahesh Kumar (Coord)
**Live Dashboard**: [autorag-task-tracker.html](../autorag-task-tracker.html) | **Execution Board**: [.claude/TASK_TRACKER.md](../../../.claude/TASK_TRACKER.md) | **Hub**: [7_Tasks/README.md](../README.md)

---

## 📋 Table of Contents

1. [Team Members](#1-team-members)
2. [What to Do Right Now](#2-what-to-do-right-now)
3. [Your Sprint 1 Tasks](#3-your-sprint-1-tasks)
4. [Sprint 2 Tasks](#4-sprint-2-tasks)
5. [Environment Setup](#5-environment-setup)
6. [Dependencies](#6-dependencies)
7. [Day-1 Checklist](#7-day-1-checklist)
8. [Key Files to Read First](#8-key-files-to-read-first)
9. [Architecture Notes](#9-architecture-notes)
10. [🚨 MANDATORY — Before You Raise a PR](#10--mandatory--before-you-raise-a-pr)
11. [How to Update the Task Tracker](#11-how-to-update-the-task-tracker)
12. [Questions?](#12-questions)

---

## 1. Team Members

| Name | Role | GitHub Handle |
|------|------|---------------|
| Vanishree | Lead — LangGraph Orchestration | @vanishree |
| Rajesh S | State transitions + checkpointing | @rajeshs |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Set up dev environment** — `cd autorag-server && uv sync --all-groups` + `docker compose up -d`
3. **Read the frozen GraphState contract** — `.claude/docs/GRAPH_STATE.md` (32-field ownership registry — mandatory before writing any code)
4. **Read orchestration rules** — `.claude/rules/60-agents.md` + `.claude/rules/graph-state-governance.md`
5. ✅ **D-1 is DONE — start D-7 immediately** — `feature/fastapi-shell` merged 09-Jun-2026; D-7 is now the highest priority task on the board

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 4 owns the **LangGraph orchestration layer** — the most critical component of the entire platform. Every agent depends on the GraphState and graph wiring you build in D-7.

### D-7 — LangGraph + GraphState Schema (CRITICAL PATH)

**Branch**: `feature/langgraph-runtime`
**Sprint**: 1 (blocks D-8, D-9, E-1, E-2 — highest priority)
**Depends on**: D-1 (FastAPI shell)

**What to build:**
- `GraphState` TypedDict in `autorag-server/app/core/state.py` (authoritative location)
- `build_autorag_graph()` in `autorag-server/app/core/workflow.py` — 9-node LangGraph DAG
- Skeleton stub for all 9 agent nodes in `autorag-server/app/graph/nodes/`
- `_route_after_evaluator()` conditional edge — routes to deploy, HITL, or retry loop
- `_route_after_observer()` conditional edge — max 3 retries then END

**GraphState fields (32 fields — frozen contract):**

```python
from typing import TypedDict, Optional, List, Any
from datetime import datetime

class GraphState(TypedDict):
    # Identity
    pipeline_id: str
    organization_id: str
    x_trace_id: str
    graph_state_version: str          # Always "v1.0"

    # Input
    raw_query: str
    rewritten_query: Optional[str]
    documents: List[dict]

    # Retrieval
    chunks: List[dict]
    retrieved_chunks: List[dict]
    compressed_context: Optional[str]

    # Generation + Evaluation
    generated_answer: Optional[str]
    unified_score: Optional[float]
    faithfulness: Optional[float]
    ragas_metrics: Optional[dict]
    adversarial_passed: Optional[bool]
    evaluation_result: Optional[str]  # "pass" | "hitl" | "retry" | "blocked"

    # Orchestration
    retry_count: int
    max_retries: int                  # Always 3
    failure_type: Optional[str]       # F-01 to F-05
    variant_config: Optional[dict]
    approval_required: bool
    approval_token: Optional[str]
    guardrail_blocked: bool
    guardrail_block_reason: Optional[str]

    # Deployment
    deploy_status: Optional[str]
    active_task_arn: Optional[str]
    rollback_reason: Optional[str]

    # Observability
    execution_trace: List[dict]
    llm_provider_used: Optional[str]
    latency_ms: Optional[float]
    cost_usd: Optional[float]
```

**9-node graph wiring (explicit edges — no implicit routing):**
```
ingestion → query_rewriter → builder → compressor → evaluator
evaluator → [deploy | hitl | observer]   (conditional: _route_after_evaluator)
observer → diagnoser → improver → ingestion   (retry loop)
observer → END   (if retry_count >= 3)
```

**Acceptance criteria:**
- [ ] `GraphState` TypedDict in `app/core/state.py` with all 32 fields
- [ ] `initial_state()` factory function returning default GraphState
- [ ] Backward-compat shim: `app/graph/state.py` re-exports `from app.core.state import GraphState`
- [ ] `build_autorag_graph()` in `app/core/workflow.py` — all 9 nodes wired, 2 conditional edges
- [ ] Stub node files in `app/graph/nodes/`: one file per agent, each `async def`
- [ ] `_route_after_evaluator()` routes: `unified_score >= 0.85` → deploy, `0.70–0.84` → hitl, `< 0.70` → observer
- [ ] `_route_after_observer()` routes: `retry_count >= 3` → END, else → diagnoser
- [ ] `graph_state_version = "v1.0"` in every GraphState instance
- [ ] Integration test: `build_autorag_graph()` compiles without error; ingestion → END traversal works
- [ ] `make lint` and `make test` pass

[↑ Back to top](#-table-of-contents)

---

## 4. Sprint 2 Tasks

Starts after D-7 is merged:

| Task | Branch | Description |
|------|--------|-------------|
| D-8 | `feature/graph-checkpointing` | PostgreSQL `PostgresSaver` — checkpoint every node |
| D-9 | `feature/retry-routing` | Explicit retry graph edges (no inline try/except) |

[↑ Back to top](#-table-of-contents)

---

## 5. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh — all in `autorag-server/.env.dev`):

```bash
GEMINI_API_KEY=euri-<key>
KIMI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?ssl=require
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Backend only — never frontend
REDIS_URL=redis://localhost:6379
```

**Services to start:**
```bash
docker compose up -d
cd autorag-server && uv sync --all-groups
cd autorag-server && uv run uvicorn app.main:app --reload
```

[↑ Back to top](#-table-of-contents)

---

## 6. Dependencies

| Prerequisite | Owner | Status |
|---|---|---|
| D-2 DB schema bootstrap | Team 1 | Sprint 1 |
| D-1 FastAPI shell | Team 10 | Sprint 1 — blocks D-7 |

**Teams depending on Team 4:**
- Team 4 D-8/D-9 depend on D-7
- All agent nodes (Teams 3, 5, 6, 7, 8) import `GraphState` from your `app/core/state.py`
- E-1 (Diagnoser) and E-2 (Improver) depend on D-7

[↑ Back to top](#-table-of-contents)

---

## 7. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Clone repo: `git checkout development`
- [ ] `cd autorag-server && uv sync --all-groups`
- [ ] `docker compose up -d` (Redis + PostgreSQL)
- [ ] Read `.claude/docs/GRAPH_STATE.md` — 32-field ownership registry (frozen contract)
- [ ] Read `.claude/rules/60-agents.md` — node pattern + anti-patterns
- [ ] Read `.claude/rules/graph-state-governance.md` — 10 GraphState governance rules
- [ ] Read `.claude/rules/workflow-contracts.md` — explicit edge contracts
- [ ] Monitor D-1 completion before starting D-7 implementation

[↑ Back to top](#-table-of-contents)

---

## 8. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/docs/GRAPH_STATE.md` | 32-field ownership registry — frozen contract |
| `.claude/rules/60-agents.md` | Node pattern: `async def node(state: GraphState) -> GraphState` |
| `.claude/rules/graph-state-governance.md` | 10 rules: no hidden state, owned fields only, PII masking |
| `.claude/rules/workflow-contracts.md` | Explicit edge contracts — no implicit routing |
| `autorag-server/app/core/state.py` | Existing GraphState — extend, do not rewrite |
| `autorag-server/app/core/workflow.py` | Existing workflow skeleton — wire up nodes here |

[↑ Back to top](#-table-of-contents)

---

## 9. Architecture Notes

- D-7 is the **most critical Sprint 1 task** — it unblocks all 9 agent teams
- `app/core/state.py` is authoritative — `app/graph/state.py` re-exports only
- Every node must: be `async def`, log `x_trace_id`, mask PII before any write, append to `execution_trace`
- LLM failover chain: `Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5` — reflected in `llm_provider_used`
- Retry graph edge: `observer → diagnoser → improver → ingestion` — **never inline try/except**
- **Rule 86**: Every `execution_trace` entry appended by a node must include the fields `cost_usd`, `prompt_tokens`, `completion_tokens`, `provider` (populated by `LLMService` — nodes do NOT compute these). The trace field is always `x_trace_id` — never `trace_id`. Adding a new `agent_metrics` list to `GraphState` requires Architecture Review and is currently blocked.

[↑ Back to top](#-table-of-contents)

---

## 10. 🚨 MANDATORY — Before You Raise a PR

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

## 11. How to Update the Task Tracker

File: `.claude/TASK_TRACKER.md`

Update D-7 status immediately after merge. Branch: `development` only.
PR must be against `development` — never `main` or `testing`.

[↑ Back to top](#-table-of-contents)

---

## 12. Questions?

Slack / WhatsApp → **Vanishree** (team lead) or **Mahesh Kumar** (coord)
GraphState contract → `.claude/docs/GRAPH_STATE.md`
LangGraph rules → `.claude/rules/60-agents.md`

[↑ Back to top](#-table-of-contents)

---

## 13. ✅ Team 4 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### D-7 — LangGraph Core Workflow + GraphState ⚡ CRITICAL PATH
- [ ] `autorag-server/app/core/workflow.py` — `build_autorag_graph()` returns compiled graph
- [ ] All 9 nodes registered: ingestion, query_rewriter, builder, compressor, evaluator, observer, diagnoser, improver, deployer
- [ ] Conditional edge `_route_after_observer()` controls retry vs END (max 3 retries)
- [ ] `PostgresSaver` wired for checkpoint persistence to Supabase PostgreSQL `checkpoints` table
- [ ] `GraphState` imported from `app.core.state` (not `app.graph.state` directly)
- [ ] All nodes are `async def` — no sync blocking calls
- [ ] `x_trace_id` field present in `GraphState` and propagated unchanged through all nodes
- [ ] Integration test: full graph run with mock node functions executes without errors
- [ ] `make lint` + `make test` pass
- [ ] Task D-7 marked DONE in `.claude/TASK_TRACKER.md`
- [ ] After merge: notify Team 6 (D-10), Team 2 (D-15) they are unblocked

### D-8 — Ingestion Agent Node
- [ ] `async def ingestion_node(state: GraphState) -> GraphState`
- [ ] Reads only owned input fields; writes only owned output fields
- [ ] PII masking applied before any write to `GraphState`
- [ ] `execution_trace` entry appended with all required fields
- [ ] Retry-safe (idempotent — re-running does not duplicate Supabase Storage uploads)
- [ ] `make lint` + `make test` pass
- [ ] Task D-8 marked DONE in `.claude/TASK_TRACKER.md`

### D-9 — Builder Agent Node
- [ ] `async def builder_node(state: GraphState) -> GraphState`
- [ ] Embeds via `gemini-embedding-2` (768-dim — do not change)
- [ ] Writes to `autorag_{pipeline_id}_{version}` Supabase Vector table (per-pipeline isolation)
- [ ] `chunk_strategy`, `source_uri`, `page_number` stored in metadata
- [ ] `execution_trace` entry appended
- [ ] `make lint` + `make test` pass
- [ ] Task D-9 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass (incl. LangGraph integration tests)
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No inline retry loops inside node functions (retries = explicit graph edges)

[↑ Back to top](#-table-of-contents)