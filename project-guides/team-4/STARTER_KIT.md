# 🚀 Starter Kit — Team 4

**Team:** Team 4 | **Lead:** Vanishree | **Members:** Rajesh S
**Phase:** D ✅ → E ✅ | **Sprint:** All Phase D + E tasks DONE (D-7/D-8/D-9 ✅, E-1/E-2 ✅)
**Updated:** 03-Jul-2026 (IST) | **Prepared By:** Mahesh Kumar
**Dashboard:** `project-guides/autorag-task-tracker.html` | **Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. [Team Overview](#1-team-overview)
2. [Day 1 Setup](#2-day-1-setup)
3. [What You Own](#3-what-you-own)
4. [D-7 Step-by-Step](#4-d-7-step-by-step)
5. [D-8 Step-by-Step](#5-d-8-step-by-step)
6. [D-9 Step-by-Step](#6-d-9-step-by-step)
7. [How to Push Code and Raise a PR](#7-how-to-push-code-and-raise-a-pr)
8. [Quality Gate — What to Check Before Every PR](#8-quality-gate--what-to-check-before-every-pr)
9. [Rules You Must Follow](#9-rules-you-must-follow)
10. [What Not to Do](#10-what-not-to-do)
11. [Who to Ask for Help](#11-who-to-ask-for-help)

---

# 1. Team Overview

| Name | Role | Main Responsibility |
|------|------|---------------------|
| Vanishree | Lead | LangGraph graph wiring, code review, PR approval |
| Rajesh S | Engineer | State schema, routing functions, tests |

## Your 3 tasks

| Task | What | Status |
|------|------|--------|
| **D-7** | GraphState schema + 9-node graph | ✅ DONE — merged PR #9 (23-Jun-2026) |
| **D-8** | PostgreSQL checkpointing | ✅ DONE — merged PR #9 (23-Jun-2026) |
| **D-9** | Retry routing edges | ✅ DONE — merged PR #9 (23-Jun-2026) |
| **E-1** | Diagnoser agent (5-type failure classification) | ✅ DONE |
| **E-2** | Improver agent (variant generation) | ✅ DONE |

> Corrected 30-Jun-2026: this table previously mislabeled D-10/D-11/E-11/E-12 as Team 4 tasks —
> those IDs belong to Team 6 (D-10 ✅, D-11) and Team 9 (E-11 ✅, E-12 ✅) in `.claude/TASK_TRACKER.md`.
> Team 4's actual canonical tasks are D-7, D-8 ✅, D-9 ✅, E-1 ✅, E-2 ✅ — all verified DONE.
> **All Team 4 tasks are DONE. Team 4 is in maintenance/support mode.**

---

# 2. Day 1 Setup

Run these commands in order. Do not skip any step.

```bash
# Step 1 — Clone the repo (skip if already cloned)
git clone https://github.com/your-org/autorag-architect.git
cd autorag-architect

# Step 2 — Get your .env file from Mahesh. Then copy it:
cp autorag-server/.env.example autorag-server/.env
# Fill in the values Mahesh gave you — do NOT create your own values

# Step 3 — Install Python dependencies
cd autorag-server
uv sync --all-groups

# Step 4 — Install pre-commit hooks (MANDATORY — runs lint before every commit)
uv add --group=dev pre-commit
pre-commit install

# Step 5 — Start local services (PostgreSQL + Redis)
cd ..
docker compose up -d

# Step 6 — Verify the server starts
cd autorag-server
uv run uvicorn app.main:app --reload
# Visit http://localhost:8000/health — should return {"status": "ok"}
```

**Read these files before writing any code:**

```
autorag-server/app/core/state.py        ← your main file for D-7
autorag-server/app/core/workflow.py     ← your main file for D-7
.claude/rules/60-agents.md
.claude/rules/graph-state-governance.md
.claude/rules/workflow-contracts.md
```

---

# 3. What You Own

```
✅ YOU OWN (all DONE):
  app/core/state.py          — GraphState TypedDict (all field definitions) [D-7 ✅]
  app/core/workflow.py       — build_autorag_graph(), all edges, routing [D-7/D-8/D-9 ✅]
  app/graph/state.py         — backward-compat shim (re-exports from core/state)
  app/graph/nodes/builder.py     — Builder agent node stub (wired in D-7 ✅; impl by Team 6)
  app/graph/nodes/compressor.py  — Compressor agent node stub (wired in D-7 ✅; impl by Team 6 E-8)
  app/graph/nodes/query_rewriter.py — Query rewriter node stub (wired in D-7 ✅; impl by Team 3 E-7)
  app/graph/nodes/diagnoser.py   — Diagnoser Agent (5-type failure classification) [E-1 ✅]
  app/graph/nodes/improver.py    — Improver Agent (variant generation) [E-2 ✅]
  tests/test_graph_init.py   — integration tests for graph transitions [D-9 ✅]

❌ YOU DO NOT OWN:
  Ingestion/PII masking (Team 7)
  Evaluation logic/RAGAS (Team 2)
  Vector table creation (Team 6)
  ECS deployment (Team 1/Team 10)
```

---

# 4. D-7 Step-by-Step

**Branch:** `feature/D-7-langgraph-runtime`

```bash
git checkout development
git pull origin development
git checkout -b feature/D-7-langgraph-runtime
```

---

## Step 4.1 — Update `app/core/state.py`

The file already exists but is missing ~22 fields and has a wrong field name (`state_version` instead of `graph_state_version`).

**Replace the entire contents of `autorag-server/app/core/state.py` with this:**

```python
"""GraphState — authoritative state contract for the 9-node LangGraph graph.

Governance: .claude/rules/graph-state-governance.md
Ownership:  .claude/docs/GRAPH_STATE.md
Import:     from app.core.state import GraphState, initial_state
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from typing_extensions import TypedDict


class GraphState(TypedDict, total=False):
    # ── Schema metadata ───────────────────────────────────────────────────────
    graph_state_version: str        # always "v1.0" — never change at runtime

    # ── Orchestration boundary (set at API boundary — NEVER mutated by nodes) ─
    run_id: str                     # UUID v7 — unique per pipeline run
    pipeline_id: str                # UUID v7 — which pipeline config
    pipeline_version: str           # e.g. "v1.2"
    organization_id: str            # UUID v7 — multi-tenant scoping (required)
    x_trace_id: str                 # UUID v7 — distributed trace (never mutate)
    user_id: str | None             # UUID v7 — cost attribution + HITL routing
    session_id: str | None          # UUID v7 — groups runs in one session
    created_at: str                 # ISO 8601 — run initiation timestamp
    updated_at: str                 # ISO 8601 — last state mutation
    deployment_id: str | None       # UUID v7 — ECS deployment for rollback attribution

    # ── Execution trace (append-only — Rule 86) ───────────────────────────────
    execution_trace: list[dict[str, Any]]
    # Each entry shape:
    # { "node": str, "timestamp": str, "x_trace_id": str,
    #   "graph_state_version": str, "latency_ms": int, "status": str,
    #   "retry_count": int, "cost_usd": float, "provider": str,
    #   "prompt_tokens": int, "completion_tokens": int }

    # ── Query rewriter (owned by Team 3) ──────────────────────────────────────
    raw_query: str
    rewritten_query: str | None

    # ── Builder / Retrieval (owned by Team 6) ─────────────────────────────────
    query_embedding: list[float] | None
    retrieved_chunks: list[dict[str, Any]]
    retrieved_document_count: int | None
    retrieval_latency_ms: int | None
    retrieval_strategy: str | None  # "dense" | "hybrid" | "hyde"
    hyde_document: str | None

    # ── Compressor (owned by Team 3) ──────────────────────────────────────────
    compressed_context: str | None
    token_count: int | None
    chunks: list[dict[str, Any]]
    chunk_strategy: str | None      # "semantic" | "hierarchical" | "late"

    # ── Generation (owned by Team 3) ──────────────────────────────────────────
    generated_answer: str | None
    llm_provider_used: str | None
    generation_latency_ms: int | None

    # ── Evaluation (owned by Team 2) ──────────────────────────────────────────
    unified_score: float | None
    faithfulness: float | None
    groundedness_score: float | None
    relevance_score: float | None
    ragas_metrics: dict[str, Any] | None
    adversarial_pass_rate: float | None
    adversarial_pass: bool | None
    latency_p95_ms: float | None
    cost_per_query_usd: float | None

    # ── Observation (owned by Observer node) ──────────────────────────────────
    error_rate: float | None
    quality_trend: str | None
    alert_triggered: bool | None

    # ── Diagnosis (owned by Team 7 Diagnoser) ────────────────────────────────
    failure_type: str | None        # F-01..F-05
    failure_analysis: str | None
    confidence: float | None
    remediation_hint: str | None
    root_cause_analysis: str | None
    retry_count: int                # starts at 0 — incremented by observer
    max_retries: int                # always 3 — never change at runtime

    # ── Improvement (owned by Team 8) ─────────────────────────────────────────
    variant_config: dict[str, Any] | None
    variant_id: str | None
    improvement_attempt: int | None
    score_delta: float | None

    # ── HITL gate ─────────────────────────────────────────────────────────────
    approval_required: bool
    approval_status: str | None     # "pending" | "approved" | "rejected"
    approved_by: str | None
    approval_token: str | None

    # ── Deployment (owned by Team 10) ─────────────────────────────────────────
    deployment_decision: str | None
    deploy_status: str | None
    ecs_task_arn: str | None
    blue_task_arn: str | None
    green_task_arn: str | None
    active_task_arn: str | None
    rollback_reason: str | None
    ecr_image_uri: str | None

    # ── Safety / guardrails ───────────────────────────────────────────────────
    guardrail_blocked: bool
    guardrail_block_reason: str | None


def initial_state(
    *,
    run_id: str,
    pipeline_id: str,
    organization_id: str,
    x_trace_id: str,
    user_id: str,
    session_id: str,
    raw_query: str = "",
    pipeline_version: str = "v1.0",
    deployment_id: str | None = None,
) -> GraphState:
    """Factory — creates a clean GraphState for a new pipeline run."""
    now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    return GraphState(
        graph_state_version="v1.0",
        run_id=run_id,
        pipeline_id=pipeline_id,
        pipeline_version=pipeline_version,
        organization_id=organization_id,
        x_trace_id=x_trace_id,
        user_id=user_id,
        session_id=session_id,
        created_at=now,
        updated_at=now,
        deployment_id=deployment_id,
        execution_trace=[],
        raw_query=raw_query,
        rewritten_query=None,
        query_embedding=None,
        retrieved_chunks=[],
        retrieved_document_count=None,
        retrieval_latency_ms=None,
        retrieval_strategy=None,
        hyde_document=None,
        compressed_context=None,
        token_count=None,
        chunks=[],
        chunk_strategy=None,
        generated_answer=None,
        llm_provider_used=None,
        generation_latency_ms=None,
        unified_score=None,
        faithfulness=None,
        groundedness_score=None,
        relevance_score=None,
        ragas_metrics=None,
        adversarial_pass_rate=None,
        adversarial_pass=None,
        latency_p95_ms=None,
        cost_per_query_usd=None,
        error_rate=None,
        quality_trend=None,
        alert_triggered=None,
        failure_type=None,
        failure_analysis=None,
        confidence=None,
        remediation_hint=None,
        root_cause_analysis=None,
        retry_count=0,
        max_retries=3,
        variant_config=None,
        variant_id=None,
        improvement_attempt=None,
        score_delta=None,
        approval_required=False,
        approval_status=None,
        approved_by=None,
        approval_token=None,
        deployment_decision=None,
        deploy_status=None,
        ecs_task_arn=None,
        blue_task_arn=None,
        green_task_arn=None,
        active_task_arn=None,
        rollback_reason=None,
        ecr_image_uri=None,
        guardrail_blocked=False,
        guardrail_block_reason=None,
    )
```

---

## Step 4.2 — Verify `app/graph/state.py` (backward-compat shim)

Open `autorag-server/app/graph/state.py`. It must contain exactly this — nothing else:

```python
from app.core.state import GraphState, initial_state  # noqa: F401

__all__ = ["GraphState", "initial_state"]
```

If it already says this — no change needed. If different — replace it.

---

## Step 4.3 — Fix routing functions in `app/core/workflow.py`

The file already exists. You need to fix the `_route_after_evaluator()` function — it currently has the wrong logic (missing guardrail check, wrong HITL path, wrong faithfulness handling).

**Find `_route_after_evaluator` in `workflow.py` and replace it with this exact function:**

```python
def _route_after_evaluator(state: GraphState) -> str:
    """Route after Evaluator. Priority order is FIXED — do not reorder.

    1. Safety override (guardrail_blocked) — highest priority
    2. Faithfulness hard block (< 0.5) — non-bypassable
    3. Adversarial block (pass_rate < 1.0)
    4. Deploy gate (>= 0.85)
    5. HITL gate (0.70–0.84)
    6. Retry loop (< 0.70)
    """
    from langgraph.graph import END

    if state.get("guardrail_blocked"):
        return END

    if (state.get("faithfulness") or 1.0) < 0.5:
        return END

    if (state.get("adversarial_pass_rate") or 1.0) < 1.0:
        return END

    score = state.get("unified_score") or 0.0

    if score >= 0.85:
        return "deployer"
    if score >= 0.70:
        return "hitl"
    return "observer"
```

**Also find `_route_after_observer` and replace it with:**

```python
def _route_after_observer(state: GraphState) -> str:
    """End the retry loop after max_retries attempts."""
    from langgraph.graph import END

    if (state.get("retry_count") or 0) >= (state.get("max_retries") or 3):
        return END
    return "diagnoser"
```

**Then add the missing `hitl` stub node near the other node stubs in `workflow.py`:**

```python
async def _stub_hitl_node(state: GraphState) -> GraphState:
    """HITL approval gate — TODO(Team 10): wire SendGrid + Twilio in F-8."""
    raise NotImplementedError("HITL node — see task F-8")
```

**Then in `build_autorag_graph()`, register the hitl node and its edge:**

```python
graph.add_node("hitl", _stub_hitl_node)
graph.add_edge("hitl", "deployer")

# Make sure the evaluator conditional edge map includes "hitl":
graph.add_conditional_edges(
    "evaluator",
    _route_after_evaluator,
    {"deployer": "deployer", "hitl": "hitl", "observer": "observer", END: END},
)
```

---

## Step 4.4 — Verify all 9 node stubs have correct signatures

Open each file in `autorag-server/app/graph/nodes/`. Every function must match this pattern:

```python
from app.core.state import GraphState

async def ingestion_node(state: GraphState) -> GraphState:
    raise NotImplementedError("Ingestion node — owned by Team 7 (D-5, D-6)")
```

The `async def` keyword and `-> GraphState` return type are mandatory.
Stubs that `raise NotImplementedError` are accepted for Sprint 1.

Files to check — each must have the correct function name:

| File | Function name |
|------|---------------|
| `ingestion.py` | `ingestion_node` |
| `query_rewriter.py` | `query_rewriter_node` |
| `builder.py` | `builder_node` |
| `compressor.py` | `compressor_node` |
| `evaluator.py` | `evaluator_node` |
| `observer.py` | `observer_node` |
| `diagnoser.py` | `diagnoser_node` |
| `improver.py` | `improver_node` |
| `deployer.py` | `deployer_node` |

---

## Step 4.5 — Write integration tests

Create `autorag-server/tests/test_graph_init.py` with these 7 tests. All 7 must pass before you raise the PR.

```python
"""Integration tests for D-7 — GraphState schema + graph wiring.

AC-7 requirement: all 7 tests must pass before PR is raised.
"""
from __future__ import annotations

import pytest
from langgraph.graph import END

from app.core.state import GraphState, initial_state
from app.core.workflow import _route_after_evaluator, _route_after_observer, build_autorag_graph

SAMPLE_IDS = {
    "run_id": "01900000-0000-7000-8000-000000000001",
    "pipeline_id": "01900000-0000-7000-8000-000000000002",
    "organization_id": "01900000-0000-7000-8000-000000000003",
    "x_trace_id": "01900000-0000-7000-8000-000000000004",
    "user_id": "01900000-0000-7000-8000-000000000005",
    "session_id": "01900000-0000-7000-8000-000000000006",
}


def test_graph_compiles_without_error() -> None:
    """[AC-7.1] build_autorag_graph() must compile with no ImportError or TypeError."""
    graph = build_autorag_graph()
    assert graph is not None


def test_initial_state_has_all_identity_fields() -> None:
    """[AC-7.2] initial_state() must return state with all 5 identity fields."""
    state = initial_state(**SAMPLE_IDS)
    assert state["user_id"] == SAMPLE_IDS["user_id"]
    assert state["session_id"] == SAMPLE_IDS["session_id"]
    assert state["created_at"].endswith("Z")
    assert state["updated_at"].endswith("Z")
    assert state.get("deployment_id") is None


def test_initial_state_graph_state_version() -> None:
    """[AC-7.3] graph_state_version must be 'v1.0'."""
    state = initial_state(**SAMPLE_IDS)
    assert state["graph_state_version"] == "v1.0"


def test_initial_state_retry_defaults() -> None:
    """[AC-7.4] retry_count=0 and max_retries=3 on fresh state."""
    state = initial_state(**SAMPLE_IDS)
    assert state["retry_count"] == 0
    assert state["max_retries"] == 3


def test_route_after_evaluator_faithfulness_hard_block() -> None:
    """[AC-7.5] faithfulness < 0.5 must return END regardless of score."""
    state = initial_state(**SAMPLE_IDS)
    state["faithfulness"] = 0.3
    state["unified_score"] = 0.90        # would normally deploy — faithfulness overrides
    state["adversarial_pass_rate"] = 1.0
    state["guardrail_blocked"] = False
    assert _route_after_evaluator(state) == END


def test_route_after_evaluator_guardrail_blocked() -> None:
    """[AC-7.6] guardrail_blocked=True must return END — highest priority."""
    state = initial_state(**SAMPLE_IDS)
    state["guardrail_blocked"] = True
    state["unified_score"] = 0.95
    state["faithfulness"] = 0.9
    assert _route_after_evaluator(state) == END


def test_route_after_observer_ends_at_max_retries() -> None:
    """[AC-7.7] retry_count >= max_retries must return END."""
    state = initial_state(**SAMPLE_IDS)
    state["retry_count"] = 3
    state["max_retries"] = 3
    assert _route_after_observer(state) == END
```

---

## Step 4.6 — Run quality gate

Before committing:

```bash
cd autorag-server
uv run ruff check app          # must be zero errors
uv run mypy app                # must be zero errors
uv run pytest tests/test_graph_init.py -v   # all 7 must pass
```

---

# 5. D-8 ✅ Step-by-Step

**Branch:** `feature/D-8-graph-checkpointing`

> Only start D-8 ✅ after D-7 is **merged** into `development`.

```bash
git checkout development
git pull origin development
git checkout -b feature/D-8-graph-checkpointing
```

## What to change

Open `autorag-server/app/core/workflow.py`.

Change `build_autorag_graph()` to `async` and wire `AsyncPostgresSaver`:

```python
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
from langgraph.graph import END, StateGraph

from app.core.config import settings
from app.core.state import GraphState
from app.graph.nodes.ingestion import ingestion_node
# ... import all 9 nodes ...


async def build_autorag_graph():
    """Build and compile the 9-node LangGraph with PostgreSQL checkpointing."""
    async with AsyncPostgresSaver.from_conn_string(settings.database_url) as checkpointer:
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
        graph.add_node("hitl", _stub_hitl_node)

        graph.set_entry_point("ingestion")
        graph.add_edge("ingestion", "query_rewriter")
        graph.add_edge("query_rewriter", "builder")
        graph.add_edge("builder", "compressor")
        graph.add_edge("compressor", "evaluator")
        graph.add_conditional_edges(
            "evaluator",
            _route_after_evaluator,
            {"deployer": "deployer", "hitl": "hitl", "observer": "observer", END: END},
        )
        graph.add_conditional_edges(
            "observer",
            _route_after_observer,
            {"diagnoser": "diagnoser", END: END},
        )
        graph.add_edge("diagnoser", "improver")
        graph.add_edge("improver", "ingestion")
        graph.add_edge("hitl", "deployer")
        graph.add_edge("deployer", END)

        return graph.compile(checkpointer=checkpointer)
```

Every graph invocation must pass this per-run config:

```python
config = {
    "configurable": {
        "thread_id": state["pipeline_id"],
        "x_trace_id": state["x_trace_id"],
    }
}
```

## D-8 ✅ acceptance criteria

```
✓ AsyncPostgresSaver wired in build_autorag_graph()
✓ thread_id = pipeline_id in every invocation config
✓ Checkpoint row saved to Supabase PostgreSQL after each node completes
✓ x_trace_id unchanged across checkpoint save/restore
✓ make lint + make test pass
```

---

# 6. D-9 ✅ Step-by-Step

**Branch:** `feature/D-9-retry-routing`

> Only start D-9 ✅ after D-8 ✅ is **merged** into `development`.

```bash
git checkout development
git pull origin development
git checkout -b feature/D-9-retry-routing
```

## What to verify

The routing functions were written in D-7. D-9 ✅ work is:

1. Confirm `_route_after_evaluator` handles all 6 branches (see Step 4.3 above)
2. Confirm `_route_after_observer` ends at `retry_count >= max_retries`
3. Write 4 additional integration tests for the full retry loop

## Additional D-9 ✅ tests to add to `tests/test_graph_init.py`

```python
def test_route_after_evaluator_hitl_path() -> None:
    """[D-9] score 0.70–0.84 must route to hitl (not deployer)."""
    state = initial_state(**SAMPLE_IDS)
    state["unified_score"] = 0.78
    state["faithfulness"] = 0.85
    state["adversarial_pass_rate"] = 1.0
    state["guardrail_blocked"] = False
    assert _route_after_evaluator(state) == "hitl"


def test_route_after_evaluator_deploy_path() -> None:
    """[D-9] score >= 0.85 must route to deployer."""
    state = initial_state(**SAMPLE_IDS)
    state["unified_score"] = 0.90
    state["faithfulness"] = 0.85
    state["adversarial_pass_rate"] = 1.0
    state["guardrail_blocked"] = False
    assert _route_after_evaluator(state) == "deployer"


def test_route_after_evaluator_retry_path() -> None:
    """[D-9] score < 0.70 must route to observer (retry loop)."""
    state = initial_state(**SAMPLE_IDS)
    state["unified_score"] = 0.55
    state["faithfulness"] = 0.85
    state["adversarial_pass_rate"] = 1.0
    state["guardrail_blocked"] = False
    assert _route_after_evaluator(state) == "observer"


def test_route_after_observer_continues_under_max() -> None:
    """[D-9] retry_count < max_retries must route to diagnoser."""
    state = initial_state(**SAMPLE_IDS)
    state["retry_count"] = 1
    state["max_retries"] = 3
    assert _route_after_observer(state) == "diagnoser"
```

## D-9 ✅ acceptance criteria

```
✓ _route_after_evaluator() correct for all 6 branches
✓ _route_after_observer() terminates at retry_count >= 3
✓ faithfulness < 0.5 → END regardless of score
✓ guardrail_blocked → END regardless of score
✓ adversarial_pass_rate < 1.0 → END
✓ Zero inline try/except retry loops in any node
✓ All integration tests pass
✓ make lint + make test pass
```

---

# 7. How to Push Code and Raise a PR

## Saving your work (commit as you go)

```bash
# Check which files you changed
git status

# Stage ONLY your files (never stage unrelated files)
git add autorag-server/app/core/state.py
git add autorag-server/app/core/workflow.py
git add autorag-server/app/graph/state.py
git add autorag-server/tests/test_graph_init.py

# Commit with a clear message — include task ID
git commit -m "feat(D-7): add 22 missing GraphState fields + fix routing logic"

# Push to your feature branch
git push origin feature/D-7-langgraph-runtime
```

## Raising the PR when D-7 is done

```bash
# Step 1 — Make sure you have the latest changes from development
git fetch origin
git rebase origin/development

# Step 2 — Run quality gate (Section 8 below) — all 3 must pass before next step

# Step 3 — Push final version
git push origin feature/D-7-langgraph-runtime

# Step 4 — Go to GitHub
#   Click: Pull Requests → New Pull Request
#   Base branch:    development    ← ALWAYS (never main, never staging)
#   Compare branch: feature/D-7-langgraph-runtime

# Step 5 — PR title
#   feat(D-7): LangGraph + GraphState — 36-field TypedDict, graph wiring, routing fix

# Step 6 — PR description must include:
#   - Summary: new fields added, routing fixed, hitl node added
#   - How to test: cd autorag-server && uv run pytest tests/test_graph_init.py -v
#   - What it unblocks: D-8 ✅, D-9 ✅, and all 7 agent teams

# Step 7 — Add Mahesh Kumar as reviewer

# Step 8 — Do NOT merge yourself — wait for Mahesh approval
```

## Hard rules for git

```
❌ Never:  git push origin development      — push directly to shared branch
❌ Never:  git push origin main             — never push to main
❌ Never:  git commit -m "fix"              — meaningless commit message
❌ Never:  git add -A                       — may accidentally stage .env
❌ Never:  commit any .env file             — blocked by .gitignore, but double-check
```

---

# 8. Quality Gate — What to Check Before Every PR

All 3 commands must pass with zero errors. Run from inside `autorag-server/`.

```bash
cd autorag-server

# 1. Lint — Python style + type check
uv run ruff check app
uv run mypy app
# Expected: no output = all clear. Any line of output = fix before PR.

# 2. Tests
uv run pytest tests/test_graph_init.py -v
# Expected: 7 passed (D-7), or 11 passed (D-9 ✅). Zero failures, zero errors.

# 3. Import check — graph must compile
uv run python -c "from app.core.workflow import build_autorag_graph; print('Graph OK')"
# Expected: prints "Graph OK"
```

## Manual checklist before every PR

```
[ ] ruff check app        → zero errors
[ ] mypy app              → zero errors
[ ] pytest tests/ -q      → all tests pass
[ ] Graph import check    → prints "Graph OK"
[ ] No .env in diff       → git diff --name-only | grep "\.env"  must return nothing
[ ] No hardcoded keys     → grep -r "AIza" app/   must return nothing
[ ] Branch is current     → git fetch && git rebase origin/development
[ ] PR title has task ID  → starts with feat(D-7): or feat(D-8 ✅): or feat(D-9 ✅):
[ ] Base branch shown as  → "development" in GitHub PR form (not main)
[ ] Mahesh added as reviewer
[ ] TASK_TRACKER.md task status verified as DONE (Vanishree does this)
[ ] All downstream teams already unblocked — D-7/D-8/D-9 completed 23-Jun-2026
```

---

# 9. Rules You Must Follow

| Rule | What it means for your code |
|------|-----------------------------|
| **Rule 60** | Every node must be `async def` — never `def` (synchronous) |
| **Rule 60** | Nodes are stateless — no instance variables, no globals |
| **Rule 60** | No `try/except` retry loops inside nodes — retries are graph edges only |
| **graph-state-governance Rule 2** | Each node only writes fields it owns — never overwrite another team's fields |
| **graph-state-governance Rule 5** | Every node must append an entry to `execution_trace` |
| **graph-state-governance Rule 6** | PII must be masked BEFORE writing to GraphState — no raw emails/phones/tokens |
| **graph-state-governance Rule 7** | `x_trace_id` propagates unchanged through every node — never reassign it |
| **graph-state-governance Rule 8** | Adding a new GraphState field requires Architecture Review from Mahesh |
| **Rule 86** | Cost/token data goes in `execution_trace` only — never add `agent_metrics` to GraphState |

---

# 10. What Not to Do

```python
# ❌ FORBIDDEN — inline retry loop inside node
async def my_node(state: GraphState) -> GraphState:
    for attempt in range(3):           # NEVER — this is hidden state
        try:
            result = await call_llm()
        except Exception:
            continue
    return state

# ✅ CORRECT — retry is an explicit graph edge in workflow.py
# observer → diagnoser → improver → ingestion  (the loop IS the graph)
```

```python
# ❌ FORBIDDEN — synchronous node (missing async)
def evaluator_node(state: GraphState) -> GraphState:
    ...

# ✅ CORRECT
async def evaluator_node(state: GraphState) -> GraphState:
    ...
```

```python
# ❌ FORBIDDEN — writing to another team's field
async def query_rewriter_node(state: GraphState) -> GraphState:
    return {**state, "unified_score": 0.9}   # unified_score is Team 2's field

# ✅ CORRECT — only write fields you own
async def query_rewriter_node(state: GraphState) -> GraphState:
    return {**state, "rewritten_query": "improved query text"}
```

```python
# ❌ FORBIDDEN — hardcoded credentials
GEMINI_API_KEY = "AIzaSyXXXXXX"    # NEVER — violates Rule 70

# ✅ CORRECT — read from environment
from app.core.config import settings
key = settings.gemini_api_key
```

---

# 11. Who to Ask for Help

| Question | Who |
|----------|-----|
| GraphState field ownership dispute | Mahesh Kumar |
| LangGraph graph compile error | Vanishree (team lead) |
| Environment variables / .env values | Mahesh Kumar |
| Node implementation help (Teams 2, 3, 5–8) | That team's lead |
| PR review / merge approval | Mahesh Kumar |
| Task tracker update after merge | Vanishree |
| Architecture Review for new field | Mahesh Kumar — raise a GitHub issue first |

**For blockers:** Tag @Mahesh in Slack/WhatsApp. Response within 4 hours during working hours.
**For PR reviews:** Tag `@mahesh-kumar` in GitHub.

---

*Prepared by Mahesh Kumar | Updated 29-Jun-2026 | Version 3.0*
*Supersedes v2.0 (23-Jun-2026) — all Phase D+E tasks complete; D-7/D-8/D-9/E-1/E-2 complete; node stubs wired (builder, compressor, query_rewriter) — impl by Teams 6, 3*
