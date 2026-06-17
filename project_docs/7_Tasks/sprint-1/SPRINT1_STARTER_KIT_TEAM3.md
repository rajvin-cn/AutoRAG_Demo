# Sprint 1 Starter Kit — Team 3 (Lead: Vansh)

**Phase**: C/D — Phase C ✅ 100% DONE → Sprint 4 (implementation)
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
| Vansh | Lead — Query Rewriter + Notifications | @vansh |
| Pradeep Kumar | Query Rewriter implementation | @pradeep |
| Kaushlendra Kumar Gupta | Improver support + MLflow | @kaushlendra |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Complete C-9b immediately** — populate `autorag-client/.env.dev`, verify `http://localhost:3000` loads
3. **Set up dev environment** — `cd autorag-server && uv sync --all-groups` + `npm install`
4. **Read Query Rewriter + Improver specs** — `.claude/specs/agents/` + `.claude/rules/60-agents.md`
5. **Monitor Sprint 1–3 progress** — Team 3 implementation (E-2, E-3, E-7) begins Sprint 4

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 3's implementation tasks are in **Sprint 4** (Phase E). During Sprint 1, your job is to:

1. Complete **C-9b** (frontend env setup — Phase C gate)
2. Set up your development environment
3. Deeply read the Query Rewriter and Improver specs so you are ready to build in Sprint 4

### C-9b — Populate autorag-client/.env.dev (Frontend)

**Branch**: `feature/frontend-env-setup`
**Depends on**: C-8 (API keys distributed), C-9a (backend env verified)

**What to do:**
- Copy `autorag-client/.env.example` → `autorag-client/.env.dev`
- Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the backend `.env.dev`
- Verify `NEXT_PUBLIC_API_URL=http://localhost:8000` for local dev
- Confirm Next.js dashboard starts: `npm run dev --workspace=autorag-client`

**Acceptance criteria:**
- [ ] `autorag-client/.env.dev` created and populated (never committed — gitignored)
- [ ] `npm run dev` starts the Next.js dashboard without errors
- [ ] Dashboard loads at `http://localhost:3000`
- [ ] Report completion to Mahesh / Bhavesh to unblock Phase D kickoff

---

## Sprint 4 Preview — Your Implementation Tasks

These start after Phase D (Sprint 1–3) is complete:

| Task | Branch | Description |
|------|--------|-------------|
| E-2 | `feature/improver-agent` | Improver agent — variant config generation |
| E-3 | `feature/mlflow-telemetry` | MLflow experiment logging |
| E-7 | `feature/query-rewriter-agent` | Query Rewriter agent — LLM-based query reformulation |

**Use Sprint 1 to read and understand:**
- `.claude/specs/agents/` — Query Rewriter and Improver agent contracts
- `.claude/rules/60-agents.md` — LangGraph node pattern (you will implement async nodes)
- `.claude/rules/workflow-contracts.md` — how the 9-agent loop routes decisions
- `.claude/rules/evaluator-standards.md` — what the Improver responds to

[↑ Back to top](#-table-of-contents)

---

## 4. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh — all in `autorag-server/.env.dev`):

```bash
# From autorag-server/.env.dev
GEMINI_API_KEY=euri-<key>
KIMI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Backend only — never frontend

# From autorag-client/.env.dev (you create this for C-9b)
NEXT_PUBLIC_SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   # Anon key only — safe for frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Services to start:**
```bash
docker compose up -d
cd autorag-server && uv run uvicorn app.main:app --reload
npm run dev --workspace=autorag-client
```

[↑ Back to top](#-table-of-contents)

---

## 5. Dependencies

| Prerequisite | Owner | Status |
|---|---|---|
| C-8 API keys distributed | EURI Team / Mahesh | Pending |
| C-9a Backend env verified | Bhavesh Patel | Pending |
| D-1 FastAPI shell (for E-2) | Team 10 | Sprint 1 |
| D-7 LangGraph GraphState (for E-2) | Team 4 | Sprint 1 |
| D-15 Unified Score (for E-2/E-3) | Team 2 | Sprint 3 |

[↑ Back to top](#-table-of-contents)

---

## 6. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Clone repo: `git checkout development`
- [ ] `cd autorag-server && uv sync --all-groups`
- [ ] `cd autorag-client && npm install`
- [ ] `docker compose up -d` (Redis + PostgreSQL)
- [ ] Complete C-9b — populate `autorag-client/.env.dev`, verify dashboard loads
- [ ] Read `.claude/rules/60-agents.md` — LangGraph node pattern
- [ ] Read `.claude/rules/workflow-contracts.md` — orchestration contracts
- [ ] Monitor D-1 through D-14 progress — Team 3 implementation begins at Sprint 4

[↑ Back to top](#-table-of-contents)

---

## 7. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/rules/60-agents.md` | LangGraph node pattern — you will implement async nodes |
| `.claude/rules/workflow-contracts.md` | How the 9-agent loop routes |
| `.claude/rules/evaluator-standards.md` | What triggers the Improver loop |
| `.claude/specs/agents/` | Query Rewriter + Improver interface contracts |
| `.claude/docs/API_SPEC.md` | Notification + HITL endpoints you will implement |

[↑ Back to top](#-table-of-contents)

---

## 8. Architecture Notes

- Team 3 implements: **Query Rewriter (Agent 2)** + **Improver (Agent 8)** support + notifications
- Query Rewriter node: `async def query_rewriter_node(state: GraphState) -> GraphState`
  - Reads: `GraphState.raw_query`, writes: `GraphState.rewritten_query`
- Improver node generates `variant_config` — passed to Ingestion for re-indexing
- Notifications fire on `workflow.requires_approval` (Unified Score 0.70–0.84) events
- Every node: must log `x_trace_id`, must mask PII before any write
- **Rule 86 — Query Rewriter**: LLM calls go through `LLMService` which records `prompt_tokens`, `completion_tokens`, `cost_usd`, `latency_ms`, `provider` into `execution_trace`. Never compute cost inside the node.
- **Rule 86 — Improver Agent**: MUST call `TokenGuardrail.check_expansion_safe()` before increasing `chunk_size`, `context_window`, or `max_prompt_tokens`; MUST call `CostGuardrail.check()` before generating variants. Both guardrails are in `app/services/`. If either raises, the Improver node must surface the error via the LangGraph graph edge — no inline `try/except` retry.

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

Update C-9b status when complete. Sprint 4 task updates (E-2, E-3, E-7) happen in Sprint 4.
Branch: always commit to `development` branch only.

[↑ Back to top](#-table-of-contents)

---

## 11. Questions?

Slack / WhatsApp → **Vansh** (team lead) or **Mahesh Kumar** (coord)
Agent specs → `.claude/specs/agents/`

[↑ Back to top](#-table-of-contents)

---

## 12. ✅ Team 3 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### Sprint 1 — Setup (Phase C tasks all DONE ✅)
- [x] Phase C tasks complete — all 12 verified as DONE in `.claude/TASK_TRACKER.md`
- [ ] Sprint 4 design work started (E-2, E-3 task design docs / wireframes)

### E-2 — Query Rewriter Agent (Sprint 4)
- [ ] LangGraph node `async def query_rewriter_node(state: GraphState) -> GraphState`
- [ ] Rewrites vague/ambiguous queries using Gemini Flash 3.5
- [ ] PII masked before LLM call
- [ ] `x_trace_id` logged in every structured log line
- [ ] `execution_trace` entry appended with `latency_ms`, `cost_usd`, `provider`
- [ ] Unit + integration tests
- [ ] `make lint` + `make test` pass
- [ ] Task E-2 marked DONE in `.claude/TASK_TRACKER.md`

### E-3 — MLflow Experiment Tracking Integration (Sprint 4)
- [ ] MLflow run created per evaluation cycle
- [ ] `cost_per_query_usd`, `latency_p95_ms`, `unified_score`, `total_tokens`, `llm_provider_used` logged
- [ ] MLflow tracking URI from `MLFLOW_TRACKING_URI` env var (never hardcoded)
- [ ] `make lint` + `make test` pass
- [ ] Task E-3 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)

[↑ Back to top](#-table-of-contents)