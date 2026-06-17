# 🚀 Starter Kit — Team 10

**Team:** Team 10
**Lead:** Mahesh Kumar
**Members:** Bhavesh Patel

**Phase:** D
**Sprint:** Sprint 1 (D-1 ✅) → Sprint 3 (D-4, D-18)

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
| Mahesh Kumar | Lead | FastAPI shell + Deploy Gate |
| Bhavesh Patel | Engineer | Audit Log API + CI/CD oversight |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Sprint 1 done → Sprint 3
  D-1   ✅ FastAPI Shell + Health Check (DONE)
  D-4   ⏳ Audit Log API (Sprint 3)
  D-18  ⏳ Deploy Gate Integration (Sprint 3)
Phase E  ⏳ Future
Phase F  ⏳ Future
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
D-1 is DONE — FastAPI shell running.

D-4 (Audit Log) can start now — no blockers.
Branch: feature/audit-log-api

D-18 (Deploy Gate) needs D-15 (Team 2 Unified Score) first.
Branch: feature/deploy-gate
```

---

### Read These Files First

```
.claude/docs/DB_SCHEMA.md           (audit_log table schema)
.claude/docs/API_SPEC.md            (14 endpoints)
.claude/rules/10-backend-fastapi.md
.claude/rules/35-api-contracts.md
.claude/rules/85-error-observability.md
.claude/rules/90-devops-deployment.md
.claude/rules/deployment-policies.md
```

---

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

---

## You DO NOT OWN

```
❌ LangGraph graph wiring (Team 4)
❌ Unified Score computation (Team 2)
❌ Retrieval pipeline (Teams 5, 6, 8)
❌ Frontend dashboard (Team 9)
❌ Terraform infrastructure (Team 1)
```

---

# 4. Sprint Tasks

---

## D-1 — FastAPI Shell ✅ DONE

### Status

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
pipeline_created
pipeline_deployed
pipeline_rolled_back
evaluation_completed
hitl_approval_requested
hitl_approval_granted
hitl_approval_denied
guardrail_blocked
cost_limit_exceeded
pii_detected
user_login
user_action
```

### API Endpoint

```
POST /api/v1/audit-log
Body: {
  "event_type": str,       # must be one of 12 approved types
  "organization_id": str,
  "pipeline_id": str | null,
  "x_trace_id": str,
  "metadata": dict         # event-specific payload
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
✓ Validates event_type against approved 12 types
✓ UUID v7 generated for audit_id
✓ organization_id required on every event
✓ x_trace_id propagated to audit row
✓ Standard response wrapper { status, data, request_id }
✓ Integration test: insert event → retrieve from DB
✓ Integration test: invalid event_type → 422 response
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/audit-log-api
3. Implement route + service + repository
4. Run pre-PR gate (Section 9)
5. git push origin feature/audit-log-api
6. GitHub → New PR → base: development
7. Title: feat(api): D-4 Audit log INSERT-ONLY API
8. Reviewers: Mahesh Kumar, Bhavesh Patel
9. Labels: sprint-3, phase-d
```

---

## D-18 — Deploy Gate Integration

### Branch

```
feature/deploy-gate
```

### Objective

Build the deployment decision API that reads `unified_score` + `deployment_action` from GraphState and triggers the appropriate action: autonomous deploy, HITL notification, or retry.

### Deploy Gate Logic

```
unified_score >= 0.85    → trigger ECS promotion (autonomous)
unified_score 0.70–0.84  → send HITL notification (SendGrid + WhatsApp)
unified_score < 0.70     → return retry (Diagnoser loop)
faithfulness < 0.5       → hard block (no exception)
guardrail_blocked = True → hard block (no exception)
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

### HITL Notification (when 0.70–0.84)

```
SendGrid email → Mahesh Kumar + Bhavesh Patel
WhatsApp alert → configured recipients
approval_required = True written to GraphState
```

### Auto-Rollback Triggers

```
error_rate > 1%
p95 latency > 3s
unified_score drop > 0.10 during canary window
```

### Acceptance Criteria

```
✓ POST /api/v1/deploy applies deploy gate correctly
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

### How to Raise a PR

```
1. git checkout -b feature/deploy-gate
2. Implement deploy + rollback routes
3. Run pre-PR gate
4. git push origin feature/deploy-gate
5. Title: feat(deploy): D-18 Deploy gate + rollback API
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-7 GraphState | Team 4 | Sprint 1 | D-18 reads deployment_action |
| D-15 Unified Score | Team 2 | Sprint 3 | D-18 reads unified_score |
| D-2 DB Schema | Team 1 | Sprint 1 | ✅ audit_log table exists |

### Teams Depending on D-1 (already unblocked)

```
ALL teams  — every team calls FastAPI during dev
Team 9     — frontend calls /api/v1/* routes
```

---

# 6. Architecture Overview

```
CI/CD Gate Chain (8 Stages):

Lint → Unit → Integration → Build+ECR → ECS Staging
  → Smoke Test → Manual Gate → ECS Production
                    ↑
               Team 10 oversees

Deploy Gate (D-18):

GraphState
   ├── unified_score >= 0.85  → ECS promote
   ├── score 0.70–0.84        → HITL alert
   ├── score < 0.70           → retry
   ├── faithfulness < 0.5     → hard block
   └── guardrail_blocked      → hard block

Audit Log (D-4):
   All events → INSERT-ONLY audit_log table
```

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
❌ Use `latest` image tags in ECS task definitions
❌ PR to main branch
```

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
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
REDIS_URL=redis://localhost:6379
SENDGRID_API_KEY=SG.<key>
WHATSAPP_API_KEY=<key>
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

### Health Check

```bash
curl http://localhost:8000/health
```

Expected: `{"status": "ok"}`

---

### Branch Rules

```
✅ feature/audit-log-api → development
✅ feature/deploy-gate   → development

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
✓ Audit log API: INSERT-ONLY with 12 event types
✓ Deploy gate applies correct action for all 4 branches
✓ faithfulness < 0.5 → hard block verified in tests
✓ Rollback API reverts to previous ECS task
✓ Audit event written on every deploy action
✓ x_trace_id propagated throughout
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
```

---

# 11. Common Mistakes

```
❌ Adding UPDATE or DELETE methods to AuditRepository
❌ Accepting event_type outside the 12 approved types
❌ Allowing human override of safety blocks
❌ Missing x_trace_id on deploy actions
❌ Using latest image tag in ECS task definitions
❌ Logging SUPABASE_SERVICE_ROLE_KEY
❌ PR to main branch
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Mahesh Kumar |
| Architecture | Mahesh Kumar |
| Infrastructure (ECS) | Team 1 (Ashish Singh) |
| SendGrid / WhatsApp | Bhavesh Patel |
| Security Review | Bhavesh Patel |
| Production Issue | Mahesh + Bhavesh |
