# Sprint 1 Starter Kit — Team 10 (Lead: Mahesh Kumar)

**Phase**: D — Sprint 1 | **Status**: D-1 ✅ DONE | **Audit fix (17-Jun-2026)**: D-20 🔴 AT RISK (hardcoded secrets)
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
11. [D-1 → D-4 Sequence](#11-d-1--d-4-sequence)

---

## 1. Team Members

| Name | Role | GitHub Handle |
|------|------|---------------|
| Mahesh Kumar | Project Lead + D-1 FastAPI shell | @mahesheuron |
| Bhavesh Patel | Project Lead + D-4 audit_log | @bhavesh |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. ✅ **D-1 DONE** — `feature/fastapi-shell` merged to `development` (09-Jun-2026). Teams 4, 6, 7 are unblocked.
3. **Start D-4 now** — create branch `feature/immutable-audit-log`; D-2 schema is done, D-1 app is running
4. **D-18 follows D-15** — deploy eligibility gate; starts after Team 2 finishes Unified Score

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 10 builds the **FastAPI application shell** and the **immutable audit log** — the two foundational pieces that all other teams depend on. D-1 is the critical path dependency for Teams 6, 2, and others.

**Start immediately. D-1 is blocking downstream work.**

---

### D-1 — FastAPI Application Shell

**Branch**: `feature/fastapi-shell`
**Owner**: Mahesh Kumar
**Priority**: CRITICAL PATH — blocks D-7, D-10, D-15

**What to build:**
- FastAPI app with all 14 core REST endpoints stubbed (even if returning 501 initially)
- Health check endpoints: `/health` and `/api/v1/health`
- OpenAPI/Swagger auto-documentation at `/docs`
- Standard response wrapper middleware
- Request tracing middleware (`X-Trace-ID` header injection)
- Startup validation (fail fast if required env vars missing)
- PII masking middleware at request boundary

**Acceptance criteria:**
- [ ] App entrypoint: `autorag-server/app/main.py`
- [ ] Config module: `autorag-server/app/config.py` — validates all required env vars at startup
- [ ] All 14 API endpoints registered under `/api/v1/` prefix
- [ ] `GET /health` returns `{"status": "ok", "version": "..."}` — no auth required
- [ ] `GET /api/v1/health` returns full health with DB + Redis connectivity check
- [ ] Every response uses standard wrapper: `{"status": str, "data": dict, "error": dict, "request_id": uuid}`
- [ ] `X-Trace-ID` header injected on every request (generate UUID if not provided)
- [ ] Startup fails fast if `DATABASE_URL`, `SUPABASE_URL`, `GEMINI_API_KEY` missing
- [ ] OpenAPI schema generated at `/docs` and `/openapi.json`
- [ ] PII masking applied before any logging of request bodies
- [ ] Integration test: hit `/health` and `/api/v1/health` and verify response shape
- [ ] `make lint` and `make test` pass

**14 core endpoints to register** (can return 501 initially):
```
POST   /api/v1/pipelines
GET    /api/v1/pipelines
GET    /api/v1/pipelines/{id}
DELETE /api/v1/pipelines/{id}
POST   /api/v1/pipelines/{id}/ingest
POST   /api/v1/pipelines/{id}/run
GET    /api/v1/pipelines/{id}/status
GET    /api/v1/pipelines/{id}/evaluate
POST   /api/v1/deploy
POST   /api/v1/deploy/rollback
POST   /api/v1/configurator/{step}
GET    /api/v1/jobs/{id}
POST   /api/v1/hitl/approve
GET    /api/v1/health
```

**Architecture rule**: Routes must be thin. Zero business logic in route handlers. Routes call services; services call repositories.

---

### D-4 — Immutable Audit Log (INSERT ONLY)

**Branch**: `feature/immutable-audit-log`
**Owner**: Bhavesh Patel
**Depends on**: D-1 (app running), D-2 ✅ DONE (schema exists)

**What to build:**
- `AuditLogRepository` — INSERT only, never UPDATE or DELETE
- `AuditLogger` service — structured event logging with `X-Trace-ID` propagation
- 12 approved event types (locked — any new type requires Architecture Review)

**Approved event types (hard-coded enum):**
```python
PIPELINE_CREATED = "pipeline_created"
PIPELINE_UPDATED = "pipeline_updated"
INGEST_STARTED = "ingest_started"
INGEST_COMPLETED = "ingest_completed"
EVAL_STARTED = "eval_started"
EVAL_COMPLETED = "eval_completed"
DEPLOY_STARTED = "deploy_started"
DEPLOY_COMPLETED = "deploy_completed"
ROLLBACK_TRIGGERED = "rollback_triggered"
HITL_APPROVED = "hitl_approved"
HITL_REJECTED = "hitl_rejected"
COST_LIMIT_EXCEEDED = "cost_limit_exceeded"  # Rule 86 — written by CostGuardrail
```

**Acceptance criteria:**
- [ ] Repository: `autorag-server/app/repositories/audit_log_repository.py`
- [ ] Only `INSERT` operations — no `UPDATE`, no `DELETE` methods
- [ ] Service: `autorag-server/app/services/audit_logger.py`
- [ ] Every audit event includes: `event_type`, `run_id`, `organization_id`, `payload` (JSONB), `trace_id`
- [ ] `trace_id` = `X-Trace-ID` from the current request (propagated from API boundary)
- [ ] Calling `UPDATE` or `DELETE` on `audit_log` raises `OperationForbiddenError` at application layer
- [ ] The Supabase trigger (`trg_audit_log_block_update`, `trg_audit_log_block_delete`) also enforces this at DB layer
- [ ] PII must never appear in `payload` — mask before writing
- [ ] Integration test: insert a `pipeline_created` event, verify it exists, verify UPDATE raises error
- [ ] `make lint` and `make test` pass

**Why this matters**: The audit log is the forensic record for compliance, incident response, and governance. It cannot be tampered with. Dual enforcement: application layer + database trigger.

[↑ Back to top](#-table-of-contents)

---

## 4. Environment Setup

**You have all keys** (leads hold the full `.env.dev`):

```bash
# All keys already in autorag-server/.env.dev
ENVIRONMENT=dev
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_ANON_KEY=eyJ...
SUPABASE_DB_URL=postgresql://postgres.uibqmwoofkviwrqjwtji:...
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:...?ssl=require
GEMINI_API_KEY=euri-56bc35e96b5d5efe81c3e435549dcdc2fe2b4ec2405489c10230332854b84a35
KIMI_API_KEY=euri-56bc35e96b5d5efe81c3e435549dcdc2fe2b4ec2405489c10230332854b84a35
OPENAI_API_KEY=euri-56bc35e96b5d5efe81c3e435549dcdc2fe2b4ec2405489c10230332854b84a35
LLM_BASE_URL=https://api.euron.one/api/v1/euri
REDIS_URL=redis://localhost:6379/0
UNIFIED_SCORE_GATE=0.70
PII_MASKING_ENABLED=true
```

**Services to start:**
```bash
docker compose up -d               # PostgreSQL local mirror + Redis
cd autorag-server && uv sync --all-groups
cd autorag-server && uv run uvicorn app.main:app --reload --port 8000
```

**Verify startup:**
```bash
curl http://localhost:8000/health
# Expected: {"status": "ok", ...}

curl http://localhost:8000/docs
# Expected: Swagger UI
```

[↑ Back to top](#-table-of-contents)

---

## 5. Dependencies

**Team 10 has no blocking dependencies. Start immediately.**

| Prerequisite | Status |
|---|---|
| C-8 Keys distributed | ✅ DONE |
| C-9a Backend env verified | ✅ DONE |
| C-9b Frontend env verified | ✅ DONE |
| D-2 DB schema bootstrap | ✅ DONE |

**Teams waiting for Team 10:**
- Team 5 D-5 (ingestion service) needs D-1 running
- Team 6 D-10 (vector client) needs D-1 running
- Team 2 D-15 (evaluator) needs D-1 running
- D-7 (LangGraph orchestration) needs D-1 as base

[↑ Back to top](#-table-of-contents)

---

## 6. Day-1 Checklist

- [ ] `git checkout development && git pull`
- [ ] `cd autorag-server && uv sync --all-groups`
- [ ] `docker compose up -d` — verify Redis + PostgreSQL start
- [ ] `uv run uvicorn app.main:app --reload` — verify server starts on port 8000
- [ ] Open `http://localhost:8000/docs` — verify Swagger UI loads
- [ ] Open `http://localhost:8000/health` — verify health response
- [ ] Read `.claude/docs/API_SPEC.md` — all 14 endpoints spec
- [ ] Read `.claude/rules/35-api-contracts.md` — response wrapper, tracing rules
- [ ] Read `.claude/rules/85-error-observability.md` — structured logging requirements
- [ ] Create branch: `git checkout -b feature/fastapi-shell`
- [ ] Start D-1 implementation — D-1 is the critical path, start today

[↑ Back to top](#-table-of-contents)

---

## 7. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/docs/API_SPEC.md` | All 14 endpoints — frozen contract |
| `.claude/rules/35-api-contracts.md` | Response wrapper, X-Trace-ID, versioning |
| `.claude/rules/10-backend-fastapi.md` | Thin routes, services, async-first |
| `.claude/rules/85-error-observability.md` | Structured logging, health checks |
| `.claude/rules/70-security.md` | PII masking, no secrets in logs |
| `.claude/rules/30-database-postgres.md` | Audit log INSERT ONLY, UUID v7 |
| `.claude/docs/DB_SCHEMA.md` | audit_log table schema |

[↑ Back to top](#-table-of-contents)

---

## 8. Architecture Notes

- Team 10 owns the **application shell** — the base all other teams build on
- Route → Service → Repository layer separation is non-negotiable (Rule 10)
- `X-Trace-ID` must propagate from API → LangGraph → Audit Log (Rule 35)
- Config validation at startup (fail fast) — never silently ignore missing vars (Rule 45)
- `audit_log` is INSERT ONLY at both app layer (Rule 30) and DB layer (trigger from D-2)
- No business logic in route handlers — even a simple `if/else` belongs in a service
- **Rule 86**: `audit_log` now has 12 approved event types (not 11). The 12th is `COST_LIMIT_EXCEEDED` — written automatically by `CostGuardrail` in `app/services/cost_guardrail.py` on budget breach. D-4 must include this event type in the enum; see `app/models/audit_log.py` for the full frozenset.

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

Update D-1 and D-4 status as you complete each.

**When D-1 is merged to `development`**: Immediately Slack/WhatsApp Team 5, Team 6, Team 2 leads to unblock them.

Branch: always `development`. PRs: against `development` only.

[↑ Back to top](#-table-of-contents)

---

## 11. D-1 → D-4 Sequence

```
D-1 FastAPI shell (Mahesh)     →  ✅ DONE — merged to development (09-Jun-2026)
                                →  Teams 5, 6, 2 notified and unblocked
D-4 Audit log (Bhavesh)       →  can run in parallel with remaining sprint tasks
                               →  merge after confirming schema is stable
D-20 Config secrets fix        →  fix alongside D-4 (same file ownership)
```

[↑ Back to top](#-table-of-contents)

---

## 12. 🔴 Audit Fix Task — Added 17-Jun-2026

### D-20 — Remove Hardcoded Secrets from config.py 🔴 AT RISK

**Branch**: `feature/config-remove-hardcoded-secrets`
**File**: `autorag-server/app/core/config.py`

**Issues found in source audit (17-Jun-2026):**

| Line | Issue | Severity |
|------|-------|----------|
| ~86 | `jwt_secret_key: str = "CHANGE_ME"` — silently used if env var missing | 🔴 CRITICAL (Rule 70) |
| ~60 | `database_url` default includes `postgres:postgres@localhost` — hardcoded credentials | 🟡 MEDIUM |
| ~159-162 | `grafana_password="admin"`, `postgres_user="postgres"`, `postgres_password="postgres"` as Pydantic defaults | 🟡 MEDIUM |

**Fixes:**
- `jwt_secret_key`: Remove default entirely. Use `...` (Pydantic required field) so startup fails fast if `JWT_SECRET_KEY` env var is not set.
- `database_url`: Remove embedded credentials from default string. Require `DATABASE_URL` as a mandatory env var.
- `grafana_password`, `postgres_user`, `postgres_password`: Remove from `Settings` class — these belong in `.env.example` / `docker-compose.yml` only, not in application settings.

**Acceptance criteria:**
- [ ] App startup fails with a clear error if `JWT_SECRET_KEY` is not in environment
- [ ] No credentials of any kind in Python source file defaults
- [ ] `.env.dev.example` has all removed vars documented with placeholder values
- [ ] `make lint` + `make test` pass (startup validation tests may need updating)

---

## 13. ✅ Team 10 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### D-1 — FastAPI Application Shell (DONE ✅)
- [x] `autorag-server/app/main.py` — FastAPI entry point
- [x] All 14 API endpoints registered under `/api/v1/`
- [x] `GET /health` returns `{"status": "ok", "version": "..."}`
- [x] `GET /api/v1/health` — full health with DB + Redis check
- [x] Standard response wrapper middleware active
- [x] `X-Trace-ID` header injected on every request
- [x] Startup fails fast on missing required env vars
- [x] PII masking at request boundary
- [x] Merged to `development` — Teams 5, 6, 2 notified
- [x] Task D-1 marked DONE in `.claude/TASK_TRACKER.md`

### D-4 — Immutable Audit Log
- [ ] `AuditLog` SQLAlchemy model with 12 approved event types
- [ ] INSERT-ONLY trigger confirmed active (no UPDATE/DELETE)
- [ ] `audit_log` INSERT uses `organization_id` scoping
- [ ] All 12 event types correct (including `cost_limit_exceeded` — see D-19 note)
- [ ] Repository: `AuditLogRepository.insert()` only — no update/delete methods
- [ ] pytest integration test: INSERT succeeds, UPDATE raises exception
- [ ] `make lint` + `make test` pass
- [ ] Task D-4 marked DONE in `.claude/TASK_TRACKER.md`

### D-18 — Deploy Eligibility Gate (Unified Score ≥ 0.85)
- [ ] Gate logic: `score >= 0.85` → auto-deploy, `0.70–0.84` → HITL, `< 0.70` → block
- [ ] `faithfulness < 0.5` = hard block (non-bypassable)
- [ ] `adversarial_pass_rate < 1.0` = hard block
- [ ] Gate result written to `deployment.eligibility_status`
- [ ] Audit event `deployment_approved` or `deployment_blocked` inserted
- [ ] `make lint` + `make test` pass
- [ ] Task D-18 marked DONE in `.claude/TASK_TRACKER.md`

### D-20 — Audit Fix: Remove Hardcoded Secrets
- [ ] `jwt_secret_key` has no default — startup fails if `JWT_SECRET_KEY` missing
- [ ] `database_url` has no embedded credentials in default
- [ ] `grafana_password`, `postgres_user`, `postgres_password` removed from `Settings` class
- [ ] `.env.dev.example` documents all removed vars with `CHANGE_ME` placeholders
- [ ] App starts correctly when all required env vars are present
- [ ] `make lint` + `make test` pass
- [ ] Task D-20 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate (all tasks)
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No `.env` files, AWS credentials, or real API keys in the diff

[↑ Back to top](#-table-of-contents)