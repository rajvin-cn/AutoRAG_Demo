# 🚀 Starter Kit — Team 4

**Team:** Team 4
**Lead:** Vanishree
**Members:** Rajesh S

**Phase:** D
**Sprint:** Sprint 1 (D-7) → Sprint 2 (D-8, D-9)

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
| Vanishree | Lead | LangGraph orchestration + checkpointing |
| Rajesh S | Engineer | State transitions + retry routing |

---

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

---

# 2. 🚀 Quick Start

### Your Current Goal

```
D-7 is the HIGHEST PRIORITY task on the board.
It blocks: D-8, D-9, E-1, E-2 and every agent team.

Start immediately.
Branch: feature/langgraph-runtime
```

---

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

---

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

---

## You DO NOT OWN

```
❌ Agent node implementations (Teams 2, 3, 5, 6, 7, 8)
❌ Evaluation logic (Team 2)
❌ Vector retrieval (Team 6)
❌ PII masking (Team 7)
❌ ECS deployment (Team 10)
```

---

# 4. Sprint Tasks

---

## D-7 — LangGraph Runtime + GraphState (CRITICAL PATH)

### Branch

```
feature/langgraph-runtime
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
    execution_trace: List[dict]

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

    # Add all 9 nodes
    graph.add_node("ingestion", ingestion_node)
    graph.add_node("query_rewriter", query_rewriter_node)
    graph.add_node("builder", builder_node)
    graph.add_node("compressor", compressor_node)
    graph.add_node("evaluator", evaluator_node)
    graph.add_node("observer", observer_node)
    graph.add_node("diagnoser", diagnoser_node)
    graph.add_node("improver", improver_node)
    graph.add_node("deployer", deployer_node)

    # Edges
    graph.set_entry_point("ingestion")
    graph.add_edge("ingestion", "query_rewriter")
    graph.add_edge("query_rewriter", "builder")
    graph.add_edge("builder", "compressor")
    graph.add_edge("compressor", "evaluator")
    graph.add_conditional_edges("evaluator", _route_after_evaluator)
    graph.add_edge("observer", "diagnoser")   # retry loop
    graph.add_edge("diagnoser", "improver")
    graph.add_edge("improver", "ingestion")

    return graph.compile()
```

### Acceptance Criteria

```
✓ GraphState TypedDict in app/core/state.py
✓ Backward-compat shim in app/graph/state.py
  (re-exports from app.core.state)
✓ initial_state() factory function
✓ build_autorag_graph() in app/core/workflow.py
✓ All 9 nodes declared (stubs accepted for Sprint 1)
✓ _route_after_evaluator() stub routing function
✓ Integration test: graph initialises without errors
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/langgraph-runtime
3. Implement GraphState + build_autorag_graph()
4. Run pre-PR gate (Section 9)
5. git push origin feature/langgraph-runtime
6. GitHub → New PR → base: development
7. Title: feat(orchestration): D-7 LangGraph runtime + GraphState schema
8. Reviewers: Vanishree, Mahesh Kumar
9. Labels: sprint-1, phase-d, critical-path
```

---

## D-8 — PostgreSQL Graph Checkpointing

### Branch

```
feature/graph-checkpointing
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

### How to Raise a PR

```
1. git checkout -b feature/graph-checkpointing
2. uv add langgraph-checkpoint-postgres
3. Implement + test crash-resume
4. Run pre-PR gate
5. git push origin feature/graph-checkpointing
6. Title: feat(orchestration): D-8 PostgreSQL graph checkpointing
```

---

## D-9 — Explicit Retry Graph Edges

### Branch

```
feature/retry-routing
```

### Objective

Implement the autonomous retry loop as explicit graph edges. No inline try/except loops inside any node.

### Retry Loop

```
unified_score >= 0.85   → deployer
unified_score 0.70-0.84 → hitl approval
unified_score < 0.70    → observer (retry loop)

observer → diagnoser → improver → ingestion
                    ↑________________________|
                     (max 3 retries then END)
```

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
    return "observer"                 # triggers retry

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

### How to Raise a PR

```
1. git checkout -b feature/retry-routing
2. Implement routing functions + observer increment
3. Run pre-PR gate
4. git push origin feature/retry-routing
5. Title: feat(orchestration): D-9 Explicit retry graph edges
```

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
ALL teams  — every agent node uses GraphState
```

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

---

# 8. Environment Setup

```bash
cd autorag-server
uv add langgraph langgraph-checkpoint-postgres
uv sync --all-groups

docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars:

```bash
DATABASE_URL=postgresql+asyncpg://...
GEMINI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
REDIS_URL=redis://localhost:6379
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
✅ feature/langgraph-runtime  → development
✅ feature/graph-checkpointing → development
✅ feature/retry-routing       → development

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

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Vanishree |
| GraphState Architecture | Mahesh Kumar |
| LangGraph Questions | Vanishree |
| Checkpoint Issues | Rajesh S |
| Production Issue | Mahesh + Bhavesh |
