# 🚀 Starter Kit — Team 3

**Team:** Team 3
**Lead:** Vansh
**Members:** Pradeep Kumar, Kaushlendra Kumar Gupta

**Phase:** D → E
**Sprint:** Sprint 1 (setup) → Sprint 4 (main work)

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
| Vansh | Lead | Query Rewriter Agent + Notifications |
| Pradeep Kumar | Engineer | Query Rewriter implementation |
| Kaushlendra Kumar Gupta | Engineer | Improver support + MLflow Telemetry |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete (C-9b ✅ DONE)
Phase D  ⏳ Monitoring — Sprint 1-3 runs without Team 3 coding
Phase E  🔜 Sprint 4 — Team 3 Main Work (E-2, E-3, E-7)
Phase F  ⏳ Future
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
Sprint 4 (starts after Phase D complete):

E-2   Query Rewriter Agent
E-3   MLflow Telemetry
E-7   Improver Agent Support
```

### While Waiting (Now)

```
1. Read all specs for your Sprint 4 tasks
2. Design Query Rewriter + Improver interfaces
3. Monitor Sprint 1-3 progress
4. Confirm C-9b is done (frontend env setup)
```

---

### Read These Files First

```
.claude/specs/agents/query_rewriter.md
.claude/specs/agents/improver.md
.claude/rules/60-agents.md
.claude/rules/86-cost-latency-monitoring.md
.claude/docs/GRAPH_STATE.md
.claude/docs/AGENT_COST_AND_LATENCY_GUIDE.md
```

---

### Your Important Folders

```
autorag-server/
├── app/
│   ├── graph/nodes/
│   │   ├── query_rewriter.py   ⭐ (E-2)
│   │   └── improver.py         ⭐ (E-7)
│   ├── services/
│   │   ├── llm_service.py      ⭐ (read — cost lives here)
│   │   ├── cost_guardrail.py   ⭐ (E-7 must call this)
│   │   └── token_guardrail.py  ⭐ (E-7 must call this)
│   └── core/
│       └── state.py            ⭐ (GraphState — read only)
└── tests/
```

---

# 3. 🎯 Team Ownership

## You OWN

```
Agent 2 — Query Rewriter  (E-2)
MLflow Telemetry          (E-3)
Improver Support          (E-7)
Notification integrations (SendGrid + WhatsApp)
```

---

## You DO NOT OWN

```
❌ Unified Score (Team 2)
❌ Hybrid Search (Team 6)
❌ Vector Search (Team 6)
❌ Evaluator (Team 2)
❌ Deployment (Team 10)
❌ GraphState schema (Team 4)
❌ Cost calculation (lives only in llm_service.py)
```

---

# 4. Sprint Tasks

---

## C-9b — Frontend Env Setup ✅ DONE

### Status

```
COMPLETE
autorag-client/.env.dev created
Next.js dashboard confirmed at http://localhost:3000
```

---

## E-2 — Query Rewriter Agent

### Branch

```
feature/query-rewriter-agent
```

### Objective

Rewrite vague or ambiguous user queries into better retrieval queries using Gemini Flash.

### Input → Output

```python
# Input
GraphState.raw_query       # original user query

# Output
GraphState.rewritten_query # improved query for retrieval
```

### Flow

```
GraphState.raw_query
       ↓
PII Masking (mask_pii)
       ↓
LLMService.call()
       ↓
Gemini Flash 3.5
       ↓
Rewritten Query
       ↓
execution_trace (append)
       ↓
GraphState.rewritten_query
```

### Function Signature

```python
async def query_rewriter_node(
    state: GraphState,
) -> GraphState:
```

### Acceptance Criteria

```
✓ Async def node — never sync
✓ PII masked before LLM call
✓ LLMService used (not raw API call)
✓ x_trace_id propagated in all logs
✓ execution_trace entry appended
✓ Rule 86: prompt_tokens, completion_tokens,
  cost_usd, latency_ms, provider in trace
✓ Unit tests pass
✓ Integration tests pass
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/query-rewriter-agent
3. Implement query_rewriter_node in app/graph/nodes/query_rewriter.py
4. Run pre-PR gate (Section 9)
5. git push origin feature/query-rewriter-agent
6. GitHub → New PR → base: development
7. Title: feat(agent): E-2 Query Rewriter agent node
8. Reviewers: Vansh, Mahesh Kumar
9. Labels: sprint-4, phase-e
```

---

## E-3 — MLflow Telemetry

### Branch

```
feature/mlflow-telemetry
```

### Objective

Log experiment metrics for every evaluation run so teams can track pipeline quality over time.

### Required Metrics (Rule 86)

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
✓ MLflow experiment created per pipeline run
✓ 5 mandatory metrics logged (Rule 86)
✓ MLFLOW_TRACKING_URI from env var (never hardcoded)
✓ Experiments searchable in MLflow UI
✓ No raw query text or PII in metric labels
✓ Unit tests pass
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/mlflow-telemetry
2. uv add mlflow
3. Implement + test
4. Run pre-PR gate
5. git push origin feature/mlflow-telemetry
6. Title: feat(observability): E-3 MLflow telemetry integration
```

---

## E-7 — Improver Agent Support

### Branch

```
feature/improver-agent
```

### Objective

Generate improved pipeline configuration variants when Unified Score < 0.85.

### Flow

```
Unified Score < 0.85
       ↓
Diagnoser (failure type)
       ↓
Improver (Team 3)
       ↓
TokenGuardrail.check()    ← MANDATORY
       ↓
CostGuardrail.check()     ← MANDATORY
       ↓
variant_config generated
       ↓
Ingestion (retry loop)
```

### Acceptance Criteria

```
✓ CostGuardrail.check() called before generating variants
✓ TokenGuardrail.check() called before expanding context
✓ variant_config written to GraphState
✓ No hardcoded budget values (use env vars)
✓ Rule 86 followed
✓ Unit tests pass
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/improver-agent
2. Implement improver_node in app/graph/nodes/improver.py
3. Run pre-PR gate
4. git push origin feature/improver-agent
5. Title: feat(agent): E-7 Improver agent with cost+token guardrails
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE |
| D-7 GraphState | Team 4 | Sprint 1 | Required |
| D-15 Unified Score | Team 2 | Sprint 3 | E-7 triggers when score < 0.85 |
| D-13 Hybrid Search | Team 6 | Sprint 3 | Full pipeline before Query Rewriter test |

---

# 6. Architecture Overview

```
                AutoRAG 9-Agent Loop

        ┌─────────────────────────────┐
        │                             │
   User Query                  Retry Loop
        │                             │
   Query Rewriter ⭐           Improver ⭐
   (Team 3 E-2)                (Team 3 E-7)
        │                             │
   Rewritten Query           Variant Config
        │                             │
   Retrieval Stack            Ingestion
   (Teams 5, 6, 8)
```

---

# 7. Rules & Governance

### Rule 86 — Cost & Latency (Mandatory)

Every LLM call MUST capture:

```
x_trace_id
provider
prompt_tokens
completion_tokens
total_tokens
cost_usd
latency_ms
```

### Cost Calculation — ONLY HERE

```
app/services/llm_service.py
```

### Never Inside Agent Nodes

```python
# ❌ FORBIDDEN
cost = prompt_tokens * rate

# ✅ CORRECT
# LLMService calculates and appends to execution_trace
```

### Never Store

```
❌ Raw query text
❌ User email
❌ PII of any kind
❌ Full document content
```

---

# 8. Environment Setup

### Backend

```bash
cd autorag-server
uv sync --all-groups
```

### Frontend

```bash
cd autorag-client
npm install
```

### Docker

```bash
docker compose up -d
```

### Run Backend

```bash
cd autorag-server && uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
GEMINI_API_KEY=euri-<key>
KIMI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
MLFLOW_TRACKING_URI=http://localhost:5000
MAX_QUERY_COST_USD=0.05
MAX_PROMPT_TOKENS=32000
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
✅ feature/query-rewriter-agent → development
✅ feature/mlflow-telemetry     → development
✅ feature/improver-agent       → development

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
✓ Code implemented
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ Rule 86 followed
✓ GraphState not modified outside owned fields
✓ PII masked before every LLM call
✓ CostGuardrail + TokenGuardrail called in E-7
✓ PR merged into development
✓ TASK_TRACKER.md updated to DONE
```

---

# 11. Common Mistakes

```
❌ Calculating cost_usd inside agent nodes
❌ Storing PII in execution_trace
❌ Sync def instead of async def for node
❌ Using trace_id instead of x_trace_id
❌ Improver generating variants without CostGuardrail
❌ Hardcoding MLFLOW_TRACKING_URI
❌ PR to main branch
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Vansh |
| Architecture | Mahesh Kumar |
| Rule 86 / Cost | Bhavesh Patel |
| MLflow Setup | Kaushlendra Kumar Gupta |
| Governance | Mahesh Kumar |
| Production Issue | Mahesh + Bhavesh |
