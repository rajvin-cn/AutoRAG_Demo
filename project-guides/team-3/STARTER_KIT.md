# 🚀 Starter Kit — Team 3

**Team:** Team 3 | **Lead:** Vansh | **Members:** Pradeep Kumar, Kaushlendra Kumar Gupta
**Phase:** D ✅ → E ✅ | **Sprint:** All Phase D + E tasks DONE
**Updated:** 29-Jun-2026 | **Prepared By:** Mahesh Kumar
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
| Vansh | Lead | Query Rewriter + Improver orchestration |
| Pradeep Kumar | Engineer | MLflow telemetry + notifications |
| Kaushlendra Kumar Gupta | Engineer | Improver agent + guardrails |

## Current Phase

```
Phase D  ✅ DONE — all Team 3 Phase D tasks complete
  D-7   ✅ DONE — LangGraph GraphState schema
  D-8   ✅ DONE — PostgresSaver checkpointing
  D-9   ✅ DONE — Retry routing edges
Phase E  ✅ DONE — all Team 3 Phase E tasks complete
  E-2   ✅ DONE — Improver Agent (PR #12, 23-Jun-2026) — TokenGuardrail wired
  E-3   ✅ DONE — MLflow Telemetry (evaluator + cost metrics)
  E-15  ✅ DONE — LLM Service wrapper (LLMResponse, model_pricing.yaml, failover chain)
  E-16  ✅ DONE — CostGuardrail wiring in Improver node (Rule 86)
  E-17  ✅ DONE — TokenGuardrail wiring in Compressor node (Rule 86)
C-9b   ✅ DONE — Frontend env setup
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Current State

```
All Team 3 tasks are DONE. Team 3 is in maintenance/support mode.

Completed:
  D-7  ✅ LangGraph GraphState schema
  D-8  ✅ PostgresSaver checkpointing
  D-9  ✅ Retry routing edges
  E-2  ✅ Improver Agent (PR #12)
  E-3  ✅ MLflow Telemetry
  E-15 ✅ LLM Service wrapper
  E-16 ✅ CostGuardrail wired in Improver
  E-17 ✅ TokenGuardrail wired in Compressor

Support other teams with GraphState/LangGraph integration questions.
```

### Read These Files First

```
.claude/specs/agents/query_rewriter.md
.claude/specs/agents/improver.md
.claude/rules/60-agents.md
.claude/rules/86-cost-latency-monitoring.md
.claude/docs/GRAPH_STATE.md
.claude/docs/AGENT_COST_AND_LATENCY_GUIDE.md
```

### Your Important Folders

```
autorag-server/
├── app/
│   ├── graph/nodes/
│   │   ├── query_rewriter.py   ⭐ (E-7)
│   │   └── improver.py         ⭐ (E-2 ✅)
│   ├── services/
│   │   ├── llm_service.py      ⭐ (cost lives here — read only)
│   │   ├── cost_guardrail.py   ⭐ (E-2 ✅ must call this)
│   │   └── token_guardrail.py  ⭐ (E-2 ✅ must call this)
│   └── core/
│       └── state.py            ⭐ (GraphState — read only)
└── tests/
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
Agent 2 — Query Rewriter (E-7)
MLflow Telemetry (E-3)
Agent 8 — Improver (E-2 ✅)
Notification integrations (SendGrid + WhatsApp)
```

## You DO NOT OWN

```
❌ Unified Score (Team 2)
❌ Hybrid Search (Team 6)
❌ Evaluator (Team 2)
❌ Deployment (Team 10)
❌ GraphState schema (Team 4 — frozen contract)
❌ Cost calculation (lives only in llm_service.py)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## C-9b — Frontend Env Setup ✅ DONE

```
COMPLETE
autorag-client/.env.dev created
Next.js dashboard confirmed at http://localhost:3000
```

---

## E-7 — Query Rewriter Agent ✅ DONE

### Branch

```
feature/E-7-query-rewriter-agent  (merged)
```

### Objective

Rewrites vague or ambiguous user queries into better retrieval queries using Gemini Flash 3.5. **Completed and merged.**

### GraphState Fields

```python
# Input (written by API boundary)
GraphState.raw_query       # original user query

# Output (owned by this node)
GraphState.rewritten_query # improved query for retrieval
```

### Node Pattern (MANDATORY — Rule 60)

```python
async def query_rewriter_node(state: GraphState) -> GraphState:
    # 1. Read raw_query
    # 2. mask_pii(raw_query) BEFORE any LLM call
    # 3. LLMService.call() — NOT raw Gemini API
    # 4. Write rewritten_query
    # 5. Append to execution_trace (node, timestamp, x_trace_id,
    #    latency_ms, cost_usd, provider, prompt_tokens, completion_tokens)
    return {**state, "rewritten_query": result}
```

### Acceptance Criteria

```
✅ Async def node — never sync
✅ PII masked before LLM call
✅ LLMService used (not raw API call)
✅ x_trace_id propagated in all logs
✅ execution_trace entry appended with cost fields (Rule 86)
✅ Unit tests pass
✅ Integration tests pass
✅ make lint + make test pass
```

---

## E-3 — MLflow Telemetry ✅ DONE

### Branch

```
feature/E-3-mlflow-telemetry  (merged)
```

### Objective

Logs experiment metrics for every evaluation run so teams can track pipeline quality over time. **Completed and merged.**

### Required Metrics (Rule 86 — Mandatory 5 minimum)

```python
mlflow.log_metrics({
    "unified_score": 0.89,
    "cost_per_query_usd": 0.006,
    "latency_p95_ms": 1200,
    "total_tokens": 540,
    "llm_provider_used": "gemini-flash-3.5",
})
```

### Acceptance Criteria

```
✅ MLflow experiment created per pipeline run
✅ 5 mandatory metrics logged (Rule 86)
✅ MLFLOW_TRACKING_URI from env var (never hardcoded)
✅ Experiments searchable in MLflow UI
✅ No raw query text or PII in metric labels
✅ Unit tests pass
✅ make lint + make test pass
```

---

## E-2 ✅ — Improver Agent

### Branch

```
feature/E-2-improver-agent
```

### Objective

Generate improved pipeline configuration variants when Unified Score < 0.85.

### Flow

```
Unified Score < 0.85 (from Evaluator)
       ↓
Diagnoser → failure_type in GraphState
       ↓
Improver (Team 3)
       ↓
TokenGuardrail.check()    ← MANDATORY before expanding context
       ↓
CostGuardrail.check()     ← MANDATORY before generating variants
       ↓
variant_config → GraphState
       ↓
Ingestion (retry loop back to start)
```

### Acceptance Criteria

```
✅ CostGuardrail.check() called before generating variants
✅ TokenGuardrail.check() called before expanding context/chunk size
✅ variant_config written to GraphState
✅ No hardcoded budget values — use env vars
✅ Rule 86 followed (cost fields in execution_trace)
✅ Unit tests pass
✅ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Status |
|---|---|---|
| D-7 ✅ GraphState | Team 3 (self) | ✅ DONE — E-7 ✅ + E-2 ✅ use state |
| D-15 ✅ Unified Score | Team 2 | ✅ DONE — E-2 ✅ triggers when score < 0.85 |
| D-13 ✅ Hybrid Search | Team 6 | ✅ DONE — Full pipeline wired |

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
                AutoRAG 9-Agent Loop

        ┌─────────────────────────────────┐
        │                                 │
   User Query                       Retry Loop
        │                                 │
   Query Rewriter ⭐              Improver ⭐
   (Team 3 E-7)                  (Team 3 E-2 ✅)
        │                                 │
   Rewritten Query              Variant Config
        │                                 │
   Retrieval Stack               Ingestion
   (Teams 5, 6, 8)
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

### Rule 86 — Every LLM call MUST capture

```
x_trace_id | provider | prompt_tokens | completion_tokens
total_tokens | cost_usd | latency_ms
→ appended to execution_trace, NOT as standalone GraphState field
```

### Cost Calculation — ONLY IN llm_service.py

```python
# ❌ FORBIDDEN in agent nodes
cost = prompt_tokens * rate

# ✅ CORRECT — LLMService calculates and appends to execution_trace
```

### Never

```
❌ Raw query text in metrics or logs (PII)
❌ Hardcode MLFLOW_TRACKING_URI
❌ Hardcode cost budget values in Python constants
❌ GraphState fields not owned by Team 3
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 8. Environment Setup

```bash
cd autorag-server
uv sync --all-groups
docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
EURI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
MLFLOW_TRACKING_URI=http://localhost:5000
MAX_QUERY_COST_USD=0.05
MAX_PROMPT_TOKENS=32000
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
✅ feature/E-7-query-rewriter-agent → development
✅ feature/E-3-mlflow-telemetry     → development
✅ feature/E-2-improver-agent       → development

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
✓ Code implemented
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ Rule 86 followed (cost fields in execution_trace)
✓ GraphState not modified outside owned fields
✓ PII masked before every LLM call
✓ CostGuardrail + TokenGuardrail called in E-2 ✅
✓ PR merged into development
✓ TASK_TRACKER.md updated to DONE
```

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Computing cost inside agent node (cost_usd = prompt_tokens * rate)
❌ Using trace_id instead of x_trace_id
❌ Skipping mask_pii() before LLM call
❌ Forgetting to call CostGuardrail in E-2 ✅
❌ Hardcoding MLFLOW_TRACKING_URI or budget values
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Vansh |
| Cost / Rule 86 questions | Mahesh Kumar |
| CostGuardrail + TokenGuardrail | Kaushlendra Kumar Gupta |
| MLflow Setup | Bhavesh Patel |
| GraphState conflicts | Team 4 lead |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## E-7 — Query Rewriter Agent

### Step 1 — Create branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/E-7-query-rewriter-agent
```

### Step 2 — Commit

```bash
git add autorag-server/app/graph/nodes/query_rewriter.py \
        autorag-server/tests/

git commit -m "feat(agent): E-7 Query Rewriter agent node

- Async def query_rewriter_node(state: GraphState) -> GraphState
- mask_pii() before every LLM call
- LLMService used (not raw Gemini API)
- x_trace_id propagated in all logs
- execution_trace appended with cost fields (Rule 86)"
```

### Step 3 — Run gate then push

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
git push origin feature/E-7-query-rewriter-agent
```

### Step 4 — Open PR

**Base**: `development` | **Compare**: `feature/E-7-query-rewriter-agent`

**Title**: `feat(agent): E-7 Query Rewriter agent node`

**Body**:
```
## Summary
- Async node rewrites vague queries using Gemini Flash 3.5
- PII masked before every LLM call
- x_trace_id propagated, execution_trace updated (Rule 86)

## Task
Closes E-7 — feature/E-7-query-rewriter-agent

## Testing
- [ ] Unit test: rewritten_query differs from raw_query
- [ ] Unit test: PII masked before LLM input
- [ ] Integration test: raw → rewritten flow
- [ ] make lint + make test pass

## Checklist
- [ ] Async def — not sync
- [ ] LLMService used (not raw Gemini API)
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md E-7 → DONE
```

### Step 5 — Reviewers

Assign **Vansh**, tag **Mahesh Kumar** (node pattern compliance).

### Step 6 — After merge

```bash
git checkout development && git pull origin development
```

Update TASK_TRACKER.md E-7 → DONE.

---

## E-3 — MLflow Telemetry

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/E-3-mlflow-telemetry
```

### Step 2 — Commit

```bash
uv add mlflow

git add autorag-server/app/services/ \
        autorag-server/pyproject.toml \
        autorag-server/tests/

git commit -m "feat(observability): E-3 MLflow telemetry integration (Rule 86)

- MLflow experiment created per pipeline run
- 5 mandatory metrics: unified_score, cost_per_query_usd,
  latency_p95_ms, total_tokens, llm_provider_used
- MLFLOW_TRACKING_URI from env (never hardcoded)
- No PII in metric labels"
```

### Step 3 — Push and PR

```bash
git push origin feature/E-3-mlflow-telemetry
```

**Title**: `feat(observability): E-3 MLflow telemetry integration`

**Body**:
```
## Summary
- MLflow experiment per pipeline run
- 5 required metrics logged (Rule 86)
- MLFLOW_TRACKING_URI from env var

## Task
Closes E-3 — feature/E-3-mlflow-telemetry

## Testing
- [ ] MLflow run contains 5 required metrics
- [ ] No raw query text in MLflow (PII check)
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] MLFLOW_TRACKING_URI from env — not hardcoded
- [ ] TASK_TRACKER.md E-3 → DONE
```

---

## E-2 ✅ — Improver Agent

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/E-2-improver-agent
```

### Step 2 — Commit

```bash
git add autorag-server/app/graph/nodes/improver.py \
        autorag-server/tests/

git commit -m "feat(agent): E-2 ✅ Improver agent with cost+token guardrails

- improver_node reads failure_type from GraphState (Diagnoser output)
- TokenGuardrail.check() called before expanding context/chunk size
- CostGuardrail.check() called before generating variants
- variant_config written to GraphState
- Budget from env vars (not hardcoded)
- Rule 86 compliant execution_trace entry"
```

### Step 3 — Push and PR

```bash
git push origin feature/E-2-improver-agent
```

**Title**: `feat(agent): E-2 ✅ Improver agent with cost+token guardrails`

**Body**:
```
## Summary
- Generates variant_config when unified_score < 0.85
- TokenGuardrail.check() before context expansion
- CostGuardrail.check() before variant generation
- Budget from env vars

## Task
Closes E-2 ✅ — feature/E-2-improver-agent

## Testing
- [ ] CostGuardrail.check() called — verified in test
- [ ] TokenGuardrail.check() called — verified in test
- [ ] variant_config in GraphState after node execution
- [ ] No hardcoded budget values
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md E-2 ✅ → DONE
- [ ] Teams 2, 4 notified: improver loop wired
```

### Reviewers for all E-tasks

Assign **Vansh**, tag **Mahesh Kumar**.

[↑ Back to top](#-table-of-contents)

---

# 14. ⚠️ MANDATORY — Before You Raise a PR

> CI will block your merge if any of these fail. Run locally first. No exceptions.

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
| Branch: `feature/<task-slug>` | PR → `staging` |
| `x_trace_id` field name | Field name `trace_id` |
| Cost only in `llm_service.py` | `cost = tokens * rate` in node |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

After each task merges into `development`:

All Team 3 tasks (D-7, D-8 ✅, D-9 ✅, E-2 ✅, E-3, E-15, E-16, E-17) are already marked DONE in TASK_TRACKER.md.

For any future support commits:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Verify all Team 3 rows show `DONE`
3. For any support-related commits:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): Team 3 support update"
git push origin development
```

5. Post in team channel with context

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| Agent rules (LangGraph patterns) | [`.claude/rules/60-agents.md`](../../.claude/rules/60-agents.md) |
| Cost & latency monitoring | [`.claude/rules/86-cost-latency-monitoring.md`](../../.claude/rules/86-cost-latency-monitoring.md) |
| Graph state governance | [`.claude/rules/graph-state-governance.md`](../../.claude/rules/graph-state-governance.md) |
| GraphState field ownership | [`.claude/docs/GRAPH_STATE.md`](../../.claude/docs/GRAPH_STATE.md) |
| Query rewriter spec | [`.claude/specs/agents/02-query-rewriter.md`](../../.claude/specs/agents/02-query-rewriter.md) |
| Improver spec | [`.claude/specs/agents/08-improver.md`](../../.claude/specs/agents/08-improver.md) |
| Cost guide | [`.claude/docs/AGENT_COST_AND_LATENCY_GUIDE.md`](../../.claude/docs/AGENT_COST_AND_LATENCY_GUIDE.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Team blocker | Vansh (lead) |
| Rule 86 / cost guardrails | Mahesh Kumar |
| MLflow / Supabase | Bhavesh Patel |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick before clicking "Create PR".

### E-7 — Query Rewriter Agent

```
- [ ] query_rewriter_node in app/graph/nodes/query_rewriter.py
- [ ] Async def (not sync)
- [ ] mask_pii() called before LLM call
- [ ] LLMService used (not raw Gemini API)
- [ ] x_trace_id propagated in all log entries
- [ ] execution_trace appended: node, timestamp, x_trace_id, latency_ms, cost_usd, provider, prompt_tokens, completion_tokens
- [ ] GraphState.rewritten_query written
- [ ] Unit test: rewritten_query differs from raw_query
- [ ] Unit test: PII is masked in LLM input
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md E-7 → DONE
```

### E-3 — MLflow Telemetry

```
- [ ] MLflow experiment created per pipeline run
- [ ] 4 metrics logged: unified_score, cost_per_query_usd, latency_p95_ms, total_tokens
- [ ] 1 param logged: llm_provider (mlflow.log_param — not log_metric)
- [ ] MLFLOW_TRACKING_URI from env var (not hardcoded)
- [ ] No raw query text or PII in metric labels
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] TASK_TRACKER.md E-3 → DONE
```

### E-2 ✅ — Improver Agent

```
- [ ] improver_node in app/graph/nodes/improver.py
- [ ] Reads failure_type from GraphState (Diagnoser output)
- [ ] TokenGuardrail.check() called before expanding context
- [ ] CostGuardrail.check() called before generating variants
- [ ] variant_config written to GraphState
- [ ] No hardcoded budget values (MAX_QUERY_COST_USD from env)
- [ ] execution_trace appended with cost fields (Rule 86)
- [ ] Unit test: CostGuardrail.check() called
- [ ] Unit test: TokenGuardrail.check() called
- [ ] Unit test: variant_config in GraphState output
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md E-2 ✅ → DONE
- [ ] Teams 2, 4 notified: improver loop ready
```

[↑ Back to top](#-table-of-contents)
