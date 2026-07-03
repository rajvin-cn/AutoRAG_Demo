# 🚀 Starter Kit — Team 10

**Team:** Team 10 | **Lead:** Mahesh Kumar | **Members:** Bhavesh Patel
**Phase:** D + E + F | **Sprint:** All tasks DONE except F-10 (BACKLOG) — D-28 ✅, D-29 ✅, E-7 ✅, F-11 ✅, F-13 ✅
**Updated:** 03-Jul-2026 (IST) | **Prepared By:** Mahesh Kumar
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
| Mahesh Kumar | Lead | FastAPI shell + Deploy Gate |
| Bhavesh Patel | Engineer | Audit Log API + CI/CD oversight |

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ✅ Complete (Team 10 tasks)
  D-1   ✅ FastAPI Shell + Health Check
  D-4   ✅ DONE — Audit Log API (INSERT ONLY) — routes/audit_log.py merged
  D-18  ✅ DONE — Deploy Gate Integration (Unified Score >= 0.85) — merged
  D-24  ✅ DONE — ECS Fargate task definitions + Blue/Green CodeDeploy — merged PR #13, 26-Jun-2026
  D-28  ✅ DONE — SendGrid integration
  D-29  ✅ DONE — Terraform bootstrap outputs (state_bucket_name, lock_table_name, secret_arn_*) for secret ARN auto-wiring

Phase E  IN PROGRESS (14/17 -- E-12..E-14 PENDING)
  E-7   ✅ DONE — HITL approval workflow

Phase F  IN PROGRESS 67% (14/21 done)
  F-10  ⏸ BACKLOG — MLflow production integration (deprioritized; not blocking release)
        Next action: revisit in next sprint planning if capacity allows
  F-11  ✅ DONE — Cost monitoring production
  F-13  ✅ DONE — Token guardrail
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Current Status

```
All Team 10 sprint tasks are DONE except one backlog item:

Phase D:
  D-1   ✅ DONE — FastAPI Shell + Health Check
  D-4   ✅ DONE — Audit Log API (INSERT ONLY)
  D-18  ✅ DONE — Deploy Gate Integration
  D-24  ✅ DONE — ECS Fargate task definitions + Blue/Green CodeDeploy
  D-28  ✅ DONE — SendGrid integration
  D-29  ✅ DONE — Terraform bootstrap outputs (state_bucket_name, lock_table_name, secret_arn_*) for secret ARN auto-wiring

Phase E:
  E-7   ✅ DONE — HITL approval workflow

Phase F:
  F-10  ⏸ BACKLOG — MLflow production integration
        Not blocking any other work. Revisit in next sprint planning.
  F-11  ✅ DONE — Cost monitoring production
  F-13  ✅ DONE — Token guardrail
```

### Read These Files First

```
.claude/docs/DB_SCHEMA.md           ← audit_log table schema
.claude/docs/API_SPEC.md            ← 14 endpoints
.claude/rules/10-backend-fastapi.md
.claude/rules/35-api-contracts.md
.claude/rules/85-error-observability.md
.claude/rules/90-devops-deployment.md
.claude/rules/deployment-policies.md
```

### Your Important Folders

```
autorag-server/
├── app/
│   ├── api/v1/
│   │   ├── audit.py           ⭐ (D-4 routes)
│   │   └── deploy.py          ⭐ (D-18 routes)
│   ├── services/
│   │   ├── audit_service.py   ⭐ (D-4 service)
│   │   └── deploy_service.py  ⭐ (D-18 service)
│   ├── repositories/
│   │   └── audit_repo.py      ⭐ (D-4 — INSERT-ONLY)
│   └── main.py                ⭐ (D-1 ✅ DONE)
└── tests/
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
FastAPI application shell (D-1) ✅ DONE
Audit Log API (D-4)
Deploy Gate + rollback API (D-18)
14 core REST endpoints scaffolding
CI/CD gate chain oversight
Health check endpoints
```

## You DO NOT OWN

```
❌ LangGraph graph wiring (Team 4)
❌ Unified Score computation (Team 2)
❌ Retrieval pipeline (Teams 5, 6, 8)
❌ Frontend dashboard (Team 9)
❌ Terraform infrastructure (Team 1)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## D-1 — FastAPI Shell ✅ DONE

```
COMPLETE
FastAPI app running at: http://localhost:8000
Swagger UI at:         http://localhost:8000/docs
Health check at:       http://localhost:8000/health
                       http://localhost:8000/api/v1/health
```

---

## D-4 — Audit Log API

### Branch

```
feature/audit-log-api
```

### Objective

Build the INSERT-ONLY audit log API. All critical platform events are written here. The `audit_log` table must NEVER be updated or deleted — only inserted.

### Approved Event Types (12 types — no others)

```
pipeline_created      pipeline_deployed       pipeline_rolled_back
evaluation_completed  hitl_approval_requested hitl_approval_granted
hitl_approval_denied  guardrail_blocked       cost_limit_exceeded
pii_detected          user_login              user_action
```

### API Endpoint

```
POST /api/v1/audit-log
Body: {
  "event_type": str,         # must be one of 12 approved types
  "organization_id": str,
  "pipeline_id": str | null,
  "x_trace_id": str,
  "metadata": dict
}

Response: {
  "status": "ok",
  "data": { "audit_id": "uuid7" },
  "request_id": "uuid"
}
```

### Repository Pattern (Rule 10)

```python
# app/repositories/audit_repo.py
class AuditRepository:
    async def insert(self, event: AuditEvent) -> str:
        """INSERT only. Never UPDATE or DELETE."""
        ...
```

### Acceptance Criteria

```
✓ POST /api/v1/audit-log route in app/api/v1/audit.py
✓ AuditService in app/services/audit_service.py
✓ AuditRepository in app/repositories/audit_repo.py
✓ INSERT-ONLY — no update/delete methods exist on repo
✓ Validates event_type against 12 approved types
✓ UUID v7 generated for audit_id
✓ organization_id required on every event
✓ x_trace_id propagated to audit row
✓ Standard response wrapper { status, data, request_id }
✓ Integration test: insert event → row appears in DB
✓ Integration test: invalid event_type → 422 response
✓ make lint + make test pass
```

---

## D-18 — Deploy Gate Integration

### Branch

```
feature/D-18-deploy-gate
```

### Objective

Build the deployment decision API that reads `Unified_score` + `deployment_action` from GraphState and triggers the appropriate action: autonomous deploy, HITL notification, or retry.

### Deploy Gate Logic

```
Unified_score >= 0.85    → trigger ECS promotion (autonomous)
Unified_score 0.70–0.84  → send HITL notification (SendGrid + WhatsApp)
Unified_score < 0.70     → return retry (Diagnoser loop)
faithfulness < 0.5       → hard block (no exception, no override)
guardrail_blocked = True → hard block (no exception, no override)
```

### API Endpoints

```
POST /api/v1/deploy
Body: { "pipeline_id": str, "x_trace_id": str }
Action: reads GraphState, applies deploy gate

POST /api/v1/deploy/rollback
Body: { "pipeline_id": str, "reason": str }
Action: triggers ECS rollback

GET /api/v1/deploy/status/{pipeline_id}
Action: returns current deploy status
```

### HITL Notieication (0.70–0.84 range)

```
SendGrid email  → Mahesh Kumar + Bhavesh Patel
WhatsApp alert  → configured recipients
approval_required = True written to GraphState
```

### Auto-Rollback Triggers

```
error_rate > 1%
p95 latency > 3s
Unified_score drop > 0.10 during canary window
```

### Acceptance Criteria

```
✓ POST /api/v1/deploy applies deploy gate for all 4 branches
✓ faithfulness < 0.5 → hard block (non-bypassable)
✓ guardrail_blocked → hard block (non-bypassable)
✓ HITL notification sent for 0.70–0.84 range
✓ POST /api/v1/deploy/rollback triggers ECS rollback
✓ Audit log event written on every deploy action
✓ x_trace_id propagated to all logs and audit events
✓ Integration tests: all 4 deploy gate branches
✓ Integration test: rollback reverts to previous task ARN
✓ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-7 GraphState | Team 4 | Sprint 1 | ✅ DONE — deployment_action field live |
| D-15 Unified Score | Team 2 | Sprint 3 | ✅ DONE — Unified_score consumed by D-18 |
| D-2 DB Schema | Team 1 | Sprint 1 | ✅ DONE — audit_log table in production |

### Teams Unblocked by Team 10

```
ALL teams  — FastAPI shell (D-1) is live; all teams using /api/v1/* endpoints
Team 9     — frontend connected to /api/v1/* routes (deploy, audit, HITL all live)
```

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
CI/CD Gate Chain (8 Stages):
  Lint → Unit → Integration → Build+ECR → ECS Staging
    → Smoke Test → Manual Gate → ECS Production

Deploy Gate (D-18):
  GraphState
    ├── Unified_score >= 0.85  → ECS promote
    ├── score 0.70–0.84        → HITL alert
    ├── score < 0.70           → retry
    ├── faithfulness < 0.5     → hard block
    └── guardrail_blocked      → hard block

Audit Log (D-4):
  All events → INSERT-ONLY audit_log table
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 35  Standard response: { status, data, error, request_id }
Rule 35  X-Trace-ID propagated on all routes
Rule 35  /api/v1/ prefix on all endpoints
Rule 85  Structured JSON logging on all routes
Rule 90  ECS Fargate target — no manual SSH deployments
```

### Deploy Gate Hard Rules

```
faithfulness < 0.5      → ALWAYS block (no override)
guardrail_blocked=True  → ALWAYS block (no override)
Human approval CANNOT override safety blocks
```

### Audit Log Rules

```
audit_log: INSERT-ONLY
No UPDATE method on AuditRepository
No DELETE method on AuditRepository
event_type validated against 12 approved types
```

### Never

```
❌ Bypass deploy gate "for speed"
❌ Update or delete audit_log rows
❌ Log SUPABASE_SERVICE_ROLE_KEY or GEMINI_API_KEY
❌ Use `latest` image tags in ECS task Definitions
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
GEMINI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwooekviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
REDIS_URL=redis://localhost:6379
SENDGRID_API_KEY=SG.<key>
WHATSAPP_API_KEY=<key>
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

### Health Check

```bash
curl http://localhost:8000/health
```

🟢 Expected: `{"status": "ok"}`

### Branch Rules

```
✅ feature/audit-log-api → development
✅ feature/D-18-deploy-gate   → development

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
✓ Audit log API: INSERT-ONLY with 12 event types
✓ Deploy gate applies correct action for all 4 branches
✓ faithfulness < 0.5 → hard block verified in tests
✓ Rollback API reverts to previous ECS task
✓ Audit event written on every deploy action
✓ x_trace_id propagated throughout
✓ Ruee lint passes
✓ Pytest passes
✓ Mypy passes
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
```

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Adding UPDATE or DELETE methods to AuditRepository
❌ Accepting event_type outside the 12 approved types
❌ Allowing human override of safety blocks
❌ Missing x_trace_id on deploy actions
❌ Using latest image tag in ECS task Definitions
❌ Logging SUPABASE_SERVICE_ROLE_KEY
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Mahesh Kumar |
| Architecture | Mahesh Kumar |
| infrastructure (ECS) | Team 1 (Ashish Singh) |
| SendGrid / WhatsApp | Bhavesh Patel |
| Security Review | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## D-4 — Audit Log API

### Step 1 — Create your branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/audit-log-api
```

### Step 2 — Work and commit incrementally

```bash
git add autorag-server/app/api/v1/audit.py \
        autorag-server/app/services/audit_service.py \
        autorag-server/app/repositories/audit_repo.py \
        autorag-server/tests/

git commit -m "feat(api): D-4 Audit log INSERT-ONLY API

- AuditRepository: INSERT only — no update/delete methods
- Validates event_type against 12 approved types
- UUID v7 for audit_id
- organization_id + x_trace_id on every row
- Standard { status, data, request_id } response wrapper
- Integration tests: insert + invalid event_type"
```

### Step 3 — Push and open PR

```bash
git push origin feature/audit-log-api
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/audit-log-api`

### Step 4 — PR title and body

**Title**: `feat(api): D-4 Audit log INSERT-ONLY API`

**Body**:
```
## Summary
- AuditRepository is INSERT-ONLY (no update/delete methods)
- 12 approved event types enforced at service layer
- UUID v7 for audit_id, x_trace_id propagated to every row
- Standard response wrapper on all routes

## Task
Closes D-4 — feature/audit-log-api

## Testing
- [ ] Integration test: insert event → row in audit_log table
- [ ] Integration test: invalid event_type → 422 response
- [ ] Verified: no UPDATE/DELETE methods on AuditRepository
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development (not main/staging)
- [ ] No .env files in diff
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-4 → DONE
```

### Step 5 — Request review

- Assign **Mahesh Kumar** as reviewer
- Assign **Bhavesh Patel** as co-reviewer
- Post in team channel: "D-4 PR raised"

### Step 6 — after merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-4 to `DONE`.

---

## D-18 — Deploy Gate Integration

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-18-deploy-gate
```

### Step 2 — Commit

```bash
git add autorag-server/app/api/v1/deploy.py \
        autorag-server/app/services/deploy_service.py \
        autorag-server/tests/

git commit -m "feat(deploy): D-18 Deploy gate + rollback API

- 4-branch gate: autonomous | HITL | retry | hard block
- faithfulness < 0.5 → hard block (non-bypassable)
- guardrail_blocked → hard block (non-bypassable)
- HITL: SendGrid email + WhatsApp for 0.70–0.84 range
- POST /api/v1/deploy + POST /api/v1/deploy/rollback
- Audit log event on every deploy action
- Integration tests for all 4 gate branches"
```

### Step 3 — Push and open PR

```bash
git push origin feature/D-18-deploy-gate
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development`
- **Compare**: `feature/D-18-deploy-gate`

### Step 4 — PR title and body

**Title**: `feat(deploy): D-18 Deploy gate + rollback API`

**Body**:
```
## Summary
- 4-branch gate: >= 0.85 auto-deploy | 0.70–0.84 HITL | < 0.70 retry | hard blocks
- faithfulness < 0.5 and guardrail_blocked are non-bypassable hard blocks
- HITL notification via SendGrid + WhatsApp
- Rollback API reverts to previous ECS task ARN
- All actions logged to audit_log

## Task
Closes D-18 — feature/D-18-deploy-gate

## Testing
- [ ] All 4 gate branches tested
- [ ] faithfulness=0.40 → hard block confirmed
- [ ] guardrail_blocked=True → hard block confirmed
- [ ] Rollback test passes
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-18 → DONE
- [ ] Team 9 notified (frontend deploy button now live)
```

### Step 5 — Reviewers

- Assign **Mahesh Kumar**, **Bhavesh Patel**
- Tag critical — D-18 closes the Phase D deployment loop

### Step 6 — after merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-18 to `DONE`.
Notify Team 9: `/api/v1/deploy` endpoint live.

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

### ✅ Step 4 — Health Check

```bash
curl http://localhost:8000/health
```

🟢 Expected: `{"status": "ok"}`

### ✅ Step 5 — Branch Rule

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` | PR → `main` |
| Branch: `feature/audit-log-api` | PR → `staging` |
| One task per branch | Bypass deploy gate |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

after each task merges into `development`:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Find the row for `D-4` or `D-18`
3. Change status from `PENDING` → `DONE`
4. Commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): update D-4 status to DONE"
git push origin development
```

5. Post in team channel: "D-4 DONE ✅"

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| Audit log schema | [`.claude/docs/DB_SCHEMA.md`](../../.claude/docs/DB_SCHEMA.md) |
| 14 API endpoints | [`.claude/docs/API_SPEC.md`](../../.claude/docs/API_SPEC.md) |
| Backend FastAPI rules | [`.claude/rules/10-backend-fastapi.md`](../../.claude/rules/10-backend-fastapi.md) |
| API contract rules | [`.claude/rules/35-api-contracts.md`](../../.claude/rules/35-api-contracts.md) |
| Observability rules | [`.claude/rules/85-error-observability.md`](../../.claude/rules/85-error-observability.md) |
| Deployment rules | [`.claude/rules/90-devops-deployment.md`](../../.claude/rules/90-devops-deployment.md) |
| Deployment policies | [`.claude/rules/deployment-policies.md`](../../.claude/rules/deployment-policies.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Team blocker | Mahesh Kumar (lead) |
| CI/CD questions | Bhavesh Patel |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick Before clicking "Create PR".

### D-4 — Audit Log API

```
- [ ] POST /api/v1/audit-log route in app/api/v1/audit.py
- [ ] AuditService in app/services/audit_service.py
- [ ] AuditRepository in app/repositories/audit_repo.py
- [ ] INSERT-ONLY — no update/delete methods on repo
- [ ] event_type validated against 12 approved types
- [ ] UUID v7 for audit_id
- [ ] organization_id required on every event
- [ ] x_trace_id propagated to audit row
- [ ] Standard { status, data, request_id } response
- [ ] Integration test: insert event → row in DB
- [ ] Integration test: invalid event_type → 422
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No .env files or secrets in diff
- [ ] TASK_TRACKER.md D-4 → DONE
```

### D-18 — Deploy Gate Integration

```
- [ ] POST /api/v1/deploy applies gate for all 4 branches
- [ ] faithfulness < 0.5 → hard block (non-bypassable)
- [ ] guardrail_blocked == True → hard block (non-bypassable)
- [ ] HITL notification: SendGrid + WhatsApp for 0.70–0.84
- [ ] POST /api/v1/deploy/rollback triggers ECS rollback
- [ ] Audit log event written on every deploy action
- [ ] x_trace_id propagated to all logs + audit events
- [ ] Integration tests: all 4 deploy gate branches
- [ ] Integration test: rollback reverts to previous ARN
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-18 → DONE
- [ ] Team 9 notified: deploy endpoint live
```

### Pre-PR Gate (both tasks)

```
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] curl /health returns {"status": "ok"}
- [ ] Branch → development (never main/staging)
- [ ] No .env files or secrets in diff
```

[↑ Back to top](#-table-of-contents)
