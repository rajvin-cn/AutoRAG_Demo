# 🚀 Starter Kit — Team 4

**Team:** Team 4 | **Lead:** Vanishree | **Members:** Rajesh S
**Phase:** D | **Sprint:** Sprint 1 (D-7) → Sprint 2 (D-8, D-9)
**Updated:** 18-Jun-2026 | **Prepared By:** Mahesh Kumar
**Dashboard:** `project-guides/autorag-task-tracker.html` | **Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. [Team Overview](#1--team-overview)
2. [Quick Start](#2--quick-start)
3. [Team Ownership](#3--team-ownership)
4. [Sprint Tasks](#4-️-sprint-tasks)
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
|------|------|----------------|
| Vanishree | Lead | LangGraph orchestration + checkpointing |
| Rajesh S | Engineer | State transitions + retry routing |

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ CRITICAL PATH — Sprint 1 + Sprint 2
  D-7   ⏳ LangGraph Runtime + GraphState (Sprint 1)
  D-8   🔜 PostgreSQL Checkpointing (Sprint 2)
  D-9   🔜 Retry Routing Edges (Sprint 2)
Phase E  ⏳ Future
Phase F  ⏳ Future
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Your Current Goal

```
D-7 is the HIGHEST PRIORITY task on the board.
It blocks: D-8, D-9, E-1, E-2 and every agent team.

Start immediately.
Branch: feature/D-7-langgraph-runtime
```

### Read These Files First

```
.claude/docs/GRAPH_STATE.md           ← 32-field ownership registry
.claude/docs/ARCHITECTURE.md
.claude/rules/60-agents.md
.claude/rules/graph-state-governance.md
.claude/rules/workflow-contracts.md
autorag-server/app/core/state.py      ← implement here
autorag-server/app/core/workflow.py   ← implement here
```

### Your Important Folders

```
autorag-server/
├── app/
│   ├── core/
│   │   ├── state.py        ⭐ GraphState TypedDict (D-7)
│   │   └── workflow.py     ⭐ build_autorag_graph() (D-7, D-8, D-9)
│   └── graph/
│       ├── state.py        ⭐ backward-compat shim (re-exports core/state)
│       └── nodes/          ← all 9 agent nodes live here
└── tests/
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
GraphState TypedDict (authoritative: app/core/state.py)
build_autorag_graph() function
All graph edges and conditional routing
PostgresSaver checkpointing
Retry loop edges (observer → diagnoser → improver → ingestion)
_route_after_evaluator() routing function
_route_after_observer() routing function
```

## You DO NOT OWN

```
❌ Agent node implementations (Teams 2, 3, 5, 6, 7, 8)
❌ Evaluation logic (Team 2)
❌ Vector retrieval (Team 6)
❌ PII masking (Team 7)
❌ ECS deployment (Team 10)
```

[↑ Back to top](#-table-of-contents)

---

# 4. 🛠️ Sprint Tasks

---

## D-7 — LangGraph Runtime + GraphState (CRITICAL PATH)

### Branch

```
feature/D-7-langgraph-runtime
```

### Objective

Build the GraphState TypedDict and wire the 9-node LangGraph graph. This is the foundation every other team builds on.

### GraphState (authoritative location)

```python
# autorag-server/app/core/state.py
from typing import TypedDict, List, Optional

class GraphState(TypedDict):
    # Pipeline identity
    pipeline_id: str
    x_trace_id: str
    graph_state_version: str        # always "v1.0"
    organization_id: str

    # User / Session identity (set at API boundary — never mutated downstream)
    user_id: Optional[str]          # requesting user → cost attribution + HITL routing
    session_id: Optional[str]       # groups runs in one session → analytics + debugging
    created_at: Optional[str]       # ISO 8601 run initiation timestamp → SLA baseline
    updated_at: Optional[str]       # ISO 8601 last state mutation → Observer staleness
    deployment_id: Optional[str]    # ECS deployment that produced this run → rollback attribution

    # Query
    raw_query: str
    rewritten_query: Optional[str]

    # Ingestion
    chunks: List[dict]
    chunk_strategy: str             # semantic | hierarchical | late

    # Retrieval
    retrieved_chunks: List[dict]
    compressed_context: Optional[str]

    # Evaluation
    unified_score: Optional[float]
    faithfulness: Optional[float]
    deployment_action: Optional[str]
    approval_required: bool
    adversarial_pass_rate: Optional[float]

    # Orchestration
    retry_count: int
    max_retries: int                # always 3
    llm_provider_used: Optional[str]
    execution_trace: List[dict]     # Rule 86 — each entry must contain:
    # { "node": str, "timestamp": str, "x_trace_id": str,
    #   "graph_state_version": str, "latency_ms": int, "status": str,
    #   "retry_count": int, "cost_usd": float, "provider": str,
    #   "prompt_tokens": int, "completion_tokens": int }

    # Deploy
    deploy_status: Optional[str]
    guardrail_blocked: bool
    guardrail_block_reason: Optional[str]
```

### Graph Wiring (9 nodes)

```python
# autorag-server/app/core/workflow.py
def build_autorag_graph():
    graph = StateGraph(GraphState)
    graph.add_node("ingestion", ingestion_node)
    graph.add_node("query_rewriter", query_rewriter_node)
    graph.add_node("builder", builder_node)
    graph.add_node("compressor", compressor_node)
    graph.add_node("evaluator", evaluator_node)
    graph.add_node("observer", observer_node)
    graph.add_node("diagnoser", diagnoser_node)
    graph.add_node("improver", improver_node)
    graph.add_node("deployer", deployer_node)

    graph.set_entry_point("ingestion")
    graph.add_edge("ingestion", "query_rewriter")
    graph.add_edge("query_rewriter", "builder")
    graph.add_edge("builder", "compressor")
    graph.add_edge("compressor", "evaluator")
    graph.add_conditional_edges("evaluator", _route_after_evaluator)
    graph.add_edge("observer", "diagnoser")
    graph.add_edge("diagnoser", "improver")
    graph.add_edge("improver", "ingestion")
    return graph.compile()
```

### Acceptance Criteria

```
✓ GraphState TypedDict in app/core/state.py
✓ Backward-compat shim in app/graph/state.py
✓ initial_state() factory function
✓ build_autorag_graph() in app/core/workflow.py
✓ All 9 nodes declared (stubs accepted for Sprint 1)
✓ _route_after_evaluator() stub routing function
✓ Integration test: graph initialises without errors
✓ make lint + make test pass
```

---

## D-8 — PostgreSQL Graph Checkpointing

### Branch

```
feature/D-8-graph-checkpointing
```

### Objective

Wire AsyncPostgresSaver into build_autorag_graph() so every node completion is checkpointed to Supabase PostgreSQL. Enables crash recovery.

### Key Change

```python
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

async def build_autorag_graph():
    async with AsyncPostgresSaver.from_conn_string(
        settings.database_url
    ) as checkpointer:
        graph = StateGraph(GraphState)
        # ... add nodes ...
        return graph.compile(checkpointer=checkpointer)

# Per-run config
config = {
    "configurable": {
        "thread_id": state["pipeline_id"],
        "x_trace_id": state["x_trace_id"],
    }
}
```

### Acceptance Criteria

```
✓ AsyncPostgresSaver wired in build_autorag_graph()
✓ thread_id = pipeline_id in every invocation config
✓ Checkpoint row saved after each node completes
✓ Crash-resume test: kill at node 3, restart, resumes at node 4
✓ x_trace_id unchanged across checkpoint save/restore
✓ make lint + make test pass
```

---

## D-9 — Explicit Retry Graph Edges

### Branch

```
feature/D-9-retry-routing
```

### Objective

Implement the autonomous retry loop as explicit graph edges. No inline try/except loops inside any node.

### Routing Functions

```python
def _route_after_evaluator(state: GraphState) -> str:
    if state.get("guardrail_blocked"):
        return END
    if state.get("faithfulness", 1.0) < 0.5:
        return END                    # hard block
    score = state.get("unified_score", 0.0)
    if score >= 0.85:
        return "deployer"
    if score >= 0.70:
        return "hitl"
    return "observer"

def _route_after_observer(state: GraphState) -> str:
    if state.get("retry_count", 0) >= state.get("max_retries", 3):
        return END
    return "diagnoser"
```

### Acceptance Criteria

```
✓ _route_after_evaluator() correct for all 4 branches
✓ _route_after_observer() terminates at retry_count >= 3
✓ faithfulness < 0.5 → END regardless of score
✓ guardrail_blocked → END regardless of score
✓ Observer increments retry_count before routing
✓ Zero inline try/except retry loops in any node
✓ Integration test: 3× score=0.60 → loop ends at END
✓ Integration test: faithfulness=0.40 → immediate END
✓ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE |
| D-2 DB Schema | Team 1 | Sprint 1 | ✅ DONE (checkpoints table exists) |

### Teams Waiting on D-7

```
Team 3   E-2 Query Rewriter
Team 5   D-12 Gemini Embeddings
Team 6   D-10 Vector Client
Team 7   D-5/D-6 Ingestion
Team 8   D-11 Chunking
Team 2   D-15 Evaluator
ALL teams — every agent node uses GraphState
```

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
autorag-server/app/core/
├── state.py       ← GraphState TypedDict (authoritative)
└── workflow.py    ← build_autorag_graph() + routing functions

autorag-server/app/graph/
├── state.py       ← backward-compat shim (re-exports core/state)
└── nodes/
    ├── ingestion.py
    ├── query_rewriter.py
    ├── builder.py
    ├── compressor.py
    ├── evaluator.py
    ├── observer.py
    ├── diagnoser.py
    ├── improver.py
    └── deployer.py
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 60  All nodes: async def, stateless, GraphState only
Rule 60  No hidden mutable state outside GraphState
Rule 60  No inline retry loops — retries = explicit edges
```

### Forbidden Patterns

```python
# ❌ FORBIDDEN — inline retry inside node
async def my_node(state):
    for attempt in range(3):    # NEVER
        try: ...
        except: continue

# ✅ CORRECT — retry as explicit edge in workflow.py
# observer → diagnoser → improver → ingestion
```

### GraphState Rules

```
✓ Add field → Architecture Review required
✓ x_trace_id must be propagated unchanged
✓ PII must NEVER enter GraphState unmasked
✓ graph_state_version = "v1.0" always
```

[↑ Back to top](#-table-of-contents)

---

# 8. Environment Setup

```bash
cd autorag-server
uv add langgraph langgraph-checkpoint-postgres
uv sync --all-groups

docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
DATABASE_URL=postgresql+asyncpg://...
GEMINI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
REDIS_URL=redis://localhost:6379
```

[↑ Back to top](#-table-of-contents)

---

# 9. Testing & PR Checklist

### Lint

```bash
cd autorag-server && uv run ruff check app
```

Expected: `All checks passed!`

### Tests

```bash
uv run pytest tests/ -q
```

Expected: `X passed, 0 failed`

### Type Check

```bash
uv run mypy app
```

Expected: `Success: no issues found`

### Branch Rules

```
✅ feature/D-7-langgraph-runtime   → development
✅ feature/D-8-graph-checkpointing → development
✅ feature/D-9-retry-routing       → development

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
✓ GraphState TypedDict complete with all fields
✓ build_autorag_graph() wires all 9 nodes
✓ Checkpointing saves state after every node
✓ Retry loop terminates at max_retries = 3
✓ faithfulness < 0.5 → hard block verified
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ PR merged into development
✓ TASK_TRACKER.md updated to DONE
✓ Notify all downstream teams (3, 5, 6, 7, 8, 2)
```

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Inline retry loops inside node functions
❌ Storing mutable state outside GraphState
❌ Adding GraphState fields without Architecture Review
❌ Using trace_id instead of x_trace_id
❌ Importing GraphState from anywhere other than
   app.core.state or app.graph.state (shim)
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Vanishree |
| GraphState Architecture | Mahesh Kumar |
| LangGraph Questions | Vanishree |
| Checkpoint Issues | Rajesh S |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## D-7 — LangGraph Runtime + GraphState

### Step 1 — Create your branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/D-7-langgraph-runtime
```

### Step 2 — Work and commit incrementally

```bash
git add autorag-server/app/core/state.py autorag-server/app/core/workflow.py autorag-server/tests/
git commit -m "feat(orchestration): D-7 LangGraph runtime + GraphState schema

- GraphState TypedDict with 27 fields in app/core/state.py
- build_autorag_graph() wires all 9 nodes in app/core/workflow.py
- Backward-compat shim in app/graph/state.py
- initial_state() factory function
- Integration test: graph initialises without errors"
```

### Step 3 — Push and open PR

```bash
git push origin feature/D-7-langgraph-runtime
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/D-7-langgraph-runtime`

### Step 4 — PR title and body

**Title**: `feat(orchestration): D-7 LangGraph runtime + GraphState schema`

**Body**:
```
## Summary
- GraphState TypedDict (authoritative) in app/core/state.py
- build_autorag_graph() wires all 9 nodes with stubs
- Backward-compat shim re-exports from app.core.state
- initial_state() factory for test scaffolding

## Task
Closes D-7 — feature/D-7-langgraph-runtime

## Testing
- [ ] Graph initialises without ImportError
- [ ] All 9 node stubs callable from workflow
- [ ] make lint passes (ruff + mypy)
- [ ] make test passes (pytest)

## Checklist
- [ ] Branch → development (not main/staging)
- [ ] No .env files in diff
- [ ] No secrets or PII in diff
- [ ] TASK_TRACKER.md updated to DONE
```

### Step 5 — Request review

- Assign **Vanishree** as reviewer
- Tag **Mahesh Kumar** — D-7 is critical path, notify immediately on merge
- Post in team channel: "D-7 PR raised — all agent teams unblocked on merge"

### Step 6 — After merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-7 status to `DONE`.
**Notify all teams**: Teams 2, 3, 5, 6, 7, 8 can now import `GraphState`.

---

## D-8 — PostgreSQL Checkpointing

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-8-graph-checkpointing
```

### Step 2 — Commit

```bash
git add autorag-server/app/core/workflow.py autorag-server/tests/
git commit -m "feat(orchestration): D-8 PostgreSQL graph checkpointing

- AsyncPostgresSaver from langgraph-checkpoint-postgres
- thread_id = pipeline_id for per-run checkpoint isolation
- x_trace_id propagated unchanged through checkpoint save/restore
- Integration test: crash-resume verified on node 3 → node 4"
```

### Step 3 — Push and open PR

```bash
git push origin feature/D-8-graph-checkpointing
```

**Title**: `feat(orchestration): D-8 PostgreSQL graph checkpointing`

**Body**:
```
## Summary
- AsyncPostgresSaver wired in build_autorag_graph()
- thread_id = pipeline_id for checkpoint isolation
- x_trace_id preserved across checkpoint save/restore

## Task
Closes D-8 — feature/D-8-graph-checkpointing

## Testing
- [ ] Checkpoint row in Supabase `checkpoints` table after each node
- [ ] Crash-resume: kill at node 3, restart, resumes at node 4
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-8 → DONE
```

---

## D-9 — Retry Routing Edges

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-9-retry-routing
```

### Step 2 — Commit

```bash
git add autorag-server/app/core/workflow.py autorag-server/tests/
git commit -m "feat(orchestration): D-9 Explicit retry graph edges

- _route_after_evaluator(): deploy | hitl | observer | END
- _route_after_observer(): diagnoser or END (max 3 retries)
- faithfulness < 0.5 → hard block END (non-bypassable)
- Observer increments retry_count before routing
- Integration test: 3× score=0.60 → terminates at END"
```

### Step 3 — Push and open PR

```bash
git push origin feature/D-9-retry-routing
```

**Title**: `feat(orchestration): D-9 Explicit retry graph edges`

**Step 5 — Reviewers**: Assign **Vanishree**, tag **Mahesh Kumar** (critical path).

**Step 6 — After merge**: Notify Team 2 (evaluator) and Team 3 (improver) — retry loop is live.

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
| Branch: `feature/D-7-langgraph-runtime` | PR → `staging` |
| One task per branch | Inline retry loops inside nodes |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

After each task merges into `development`:

1. Open `.claude/TASK_TRACKER.md`
2. Find the row for `D-7`, `D-8`, or `D-9`
3. Change status column from `PENDING` → `DONE`
4. Commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): update D-7 status to DONE"
git push origin development
```

5. Post in team channel: "D-7 DONE ✅ — Teams 2, 3, 5, 6, 7, 8 can now use GraphState"

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Where to look |
|---|---|
| LangGraph node rules | `.claude/rules/60-agents.md` |
| GraphState field ownership | `.claude/docs/GRAPH_STATE.md` |
| Retry / routing contracts | `.claude/rules/workflow-contracts.md` |
| GraphState governance | `.claude/rules/graph-state-governance.md` |
| Checkpoint spec | `.claude/specs/agents/` |
| Architecture overview | `.claude/docs/ARCHITECTURE.md` |
| Team blocker | Vanishree (lead) |
| Architecture decisions | Mahesh Kumar |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick before clicking "Create PR".

### D-7 — LangGraph Runtime + GraphState

```
- [ ] GraphState TypedDict in app/core/state.py
- [ ] Backward-compat shim in app/graph/state.py
- [ ] initial_state() factory function exists
- [ ] build_autorag_graph() wires all 9 nodes (stubs OK)
- [ ] _route_after_evaluator() stub present
- [ ] Integration test: graph initialises without errors
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development (not main/staging)
- [ ] No .env files or secrets in diff
- [ ] TASK_TRACKER.md D-7 → DONE
- [ ] All downstream teams notified
```

### D-8 — PostgreSQL Checkpointing

```
- [ ] AsyncPostgresSaver wired in build_autorag_graph()
- [ ] thread_id = pipeline_id in every invocation config
- [ ] Checkpoint row saved after each node completes
- [ ] Crash-resume: kill at node 3, restart → resumes at node 4
- [ ] x_trace_id unchanged across checkpoint boundaries
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-8 → DONE
```

### D-9 — Retry Routing Edges

```
- [ ] _route_after_evaluator() routes: deploy | hitl | observer | END
- [ ] _route_after_observer() returns END when retry_count >= 3
- [ ] faithfulness < 0.5 → END regardless of unified_score
- [ ] guardrail_blocked == True → END regardless of score
- [ ] Observer increments retry_count before routing
- [ ] Zero inline try/except retry loops in any node function
- [ ] Integration test: 3× score=0.60 → loop terminates at END
- [ ] Integration test: faithfulness=0.40 → immediate END
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-9 → DONE
- [ ] Notify Team 2 + Team 3: retry loop live
```

[↑ Back to top](#-table-of-contents)
