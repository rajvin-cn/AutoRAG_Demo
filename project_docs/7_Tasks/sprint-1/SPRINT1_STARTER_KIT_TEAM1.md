# Sprint 1 Starter Kit — Team 1 (Lead: Ashish Singh)

**Phase**: D — Sprint 1 | **Status**: D-2 ✅ DONE | **Audit fixes (17-Jun-2026)**: D-23 🔴 AT RISK, D-24 🔴 AT RISK, D-25–D-29 PENDING
**Updated**: 17-Jun-2026 | **Prepared by**: Mahesh Kumar (Coord)
**Live Dashboard**: [autorag-task-tracker.html](../autorag-task-tracker.html) | **Execution Board**: [.claude/TASK_TRACKER.md](../../../.claude/TASK_TRACKER.md) | **Hub**: [7_Tasks/README.md](../README.md)

---

## 📋 Table of Contents

1. [Team Members](#1-team-members)
2. [What to Do Right Now](#2-what-to-do-right-now)
3. [Your Sprint 1 Tasks](#3-your-sprint-1-tasks)
4. [Your Action Items](#4-your-action-items)
5. [Environment Setup](#5-environment-setup)
6. [Dependencies](#6-dependencies)
7. [Day-1 Checklist](#7-day-1-checklist)
8. [Key Files to Read](#8-key-files-to-read)
9. [🚨 MANDATORY — Before You Raise a PR](#9--mandatory--before-you-raise-a-pr)
10. [How to Update the Task Tracker](#10-how-to-update-the-task-tracker)
11. [Questions?](#11-questions)

---

## 1. Team Members

| Name | Role | GitHub Handle |
|------|------|---------------|
| Ashish Singh | Lead — Infrastructure & DB Bootstrap | @ashish |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Verify D-2** — Open Supabase Dashboard → SQL Editor → confirm all 9 tables exist (`pipelines`, `pipeline_runs`, `documents`, `retrieval_chunks`, `evaluation_runs`, `deployments`, `audit_log`, `jobs`, `checkpoints`)
3. **Sprint 1 ongoing** — Monitor D-1 (Team 10) completion; your next tasks are F-1/F-2/F-3/F-4/F-6/F-9 in Sprint 5
4. **Read your kit** — especially the Phase D next tasks and Sprint 5 preview below

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

### D-2 — Alembic Database Bootstrap ✅ DONE

**Branch**: `feature/alembic-bootstrap`
**Status**: COMPLETE — executed via SQL workaround

**What was done:**
The Alembic CLI could not run against Supabase's connection pooler in the dev environment. The schema was bootstrapped by running `autorag-server/migrations/autorag_schema_supabase.sql` directly in the Supabase SQL Editor (Dashboard → SQL Editor → New Query).

**This SQL file is equivalent to running**: `alembic upgrade head` (migrations 0001 → 0004)

**What it created:**
- Extensions: `pgcrypto`, `vector`
- 9 tables: `organizations`, `users`, `pipelines`, `pipeline_versions`, `evaluation_runs`, `retrieval_chunks`, `experiment_runs`, `deployments`, `audit_log`
- All indexes (including GIN on JSONB columns)
- INSERT-ONLY trigger on `audit_log` (UPDATE/DELETE permanently blocked)

[↑ Back to top](#-table-of-contents)

---

## 4. Your Action Items

### Verify the schema is in place (Day 1)

1. Open [https://supabase.com/dashboard/project/uibqmwoofkviwrqjwtji](https://supabase.com/dashboard/project/uibqmwoofkviwrqjwtji)
2. Navigate to: **Table Editor** or **Database → Tables**
3. Confirm all 9 tables exist:
   - [ ] `organizations`
   - [ ] `users`
   - [ ] `pipelines`
   - [ ] `pipeline_versions`
   - [ ] `evaluation_runs`
   - [ ] `retrieval_chunks`
   - [ ] `experiment_runs`
   - [ ] `deployments`
   - [ ] `audit_log`
4. Navigate to **Database → Extensions** and confirm:
   - [ ] `pgcrypto` enabled
   - [ ] `vector` enabled
5. Navigate to **Database → Functions** and confirm:
   - [ ] `block_audit_log_mutation` function exists
6. Navigate to **Database → Triggers** and confirm:
   - [ ] `trg_audit_log_block_update` on `audit_log`
   - [ ] `trg_audit_log_block_delete` on `audit_log`

### Document verification result

After confirming, update the task tracker:
- Set D-2 status to ✅ DONE in `.claude/TASK_TRACKER.md`
- Add a comment in the GitHub issue (if open) confirming 9 tables verified

### If any table is missing

Re-run the SQL bootstrap file in Supabase SQL Editor:
```
autorag-server/migrations/autorag_schema_supabase.sql
```
The file uses `CREATE TABLE IF NOT EXISTS` — safe to re-run without side effects.

[↑ Back to top](#-table-of-contents)

---

## 5. Environment Setup

**Keys you need** (from `autorag-server/.env.dev` — get from Mahesh/Bhavesh):

```
SUPABASE_DB_URL=postgresql://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?ssl=require
```

**Services to start** (for local testing only):
```bash
docker compose up -d   # PostgreSQL local mirror + Redis
```

**You do NOT need** the full FastAPI server running for verification — the Supabase dashboard is sufficient.

[↑ Back to top](#-table-of-contents)

---

## 6. Dependencies

D-2 is complete. Team 1 has no blocking dependencies.

Teams depending on D-2 being DONE:
- Team 5 (D-3, D-5, D-12) — can now start
- Team 10 (D-4 audit_log) — depends on schema existing

[↑ Back to top](#-table-of-contents)

---

## 7. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Log in to Supabase dashboard and verify 9 tables
- [ ] Verify `pgcrypto` and `vector` extensions active
- [ ] Verify `block_audit_log_mutation` trigger function exists
- [ ] Confirm verification in TASK_TRACKER.md
- [ ] Slack/WhatsApp Mahesh confirming D-2 verification complete

[↑ Back to top](#-table-of-contents)

---

## 8. Key Files to Read

| File | Why |
|------|-----|
| `autorag-server/migrations/autorag_schema_supabase.sql` | The SQL that was executed — understand what's in the schema |
| `.claude/docs/DB_SCHEMA.md` | Frozen contract — all schema decisions are locked here |
| `.claude/rules/30-database-postgres.md` | DB coding rules (UUID v7, audit_log INSERT ONLY, org_id scoping) |
| `.claude/specs/database.md` | Deep technical spec for the data layer |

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

Find the D-2 row and change status from `PENDING` to `DONE`:
```
| D-2 | Alembic bootstrap | ... | ✅ DONE |
```

Branch: always commit to `development` branch only.

[↑ Back to top](#-table-of-contents)

---

## 11. Questions?

Slack / WhatsApp → **Mahesh Kumar** (lead coord)
Technical DB questions → refer to `.claude/docs/DB_SCHEMA.md` and `.claude/specs/database.md`

[↑ Back to top](#-table-of-contents)

---

## 12. 🔴 Audit Fix Tasks — Added 17-Jun-2026 (Source Audit)

These tasks were identified during a full source audit on 17-Jun-2026. They are **Team 1's responsibility** and must be completed alongside Sprint 1 work. D-23 is blocking D-24 — fix it first.

### D-23 — Fix Terraform Variable Naming Mismatch 🔴 AT RISK

**Branch**: `fix/terraform-variable-naming`
**File**: `infra/main.tf` (lines 49–50) + all 5 module `variables.tf` files
**Issue**: `main.tf` passes `env`, `api_image`, `worker_image` but modules declare `environment`, `backend_image_url`. `terraform plan` fails immediately.
**Fix**: Align all variable names — use `environment` + `backend_image_url` consistently across root and all modules.

### D-24 — Implement ECS Fargate Task Definitions + Blue/Green 🔴 AT RISK

**Branch**: `feat/ecs-fargate-task-definitions`
**File**: `infra/modules/ecs_fargate/main.tf`
**Depends on**: D-23 (variable naming must be fixed first)
**Issue**: ECS Fargate module has only an empty cluster. Missing: `aws_ecs_task_definition` for API + worker, `aws_ecs_service` with Blue/Green CodeDeploy, CloudWatch rollback alarms (error_rate > 1%, p95 > 3s), AWS Secrets Manager env injection.

### D-25 — S3 State Bucket Security Controls

**Branch**: `fix/terraform-s3-security`
**File**: `infra/bootstrap/main.tf`
**Fix**: Add `aws_s3_bucket_versioning`, `aws_s3_bucket_server_side_encryption_configuration` (AES256), `aws_s3_bucket_public_access_block`.

### D-26 — Attach IAM Policies to ECS Task Execution Role

**Branch**: `fix/terraform-iam-policies`
**File**: `infra/modules/iam_core/main.tf`
**Issue**: Role created but no policies attached — ECS can't pull ECR images, read Secrets Manager, or write CloudWatch Logs.
**Fix**: Attach `AmazonECSTaskExecutionRolePolicy` + Secrets Manager read + CloudWatch Logs write.

### D-27 — Add Security Group to ALB Module

**Branch**: `fix/terraform-alb-security-group`
**File**: `infra/modules/alb/main.tf`
**Fix**: Add `aws_security_group` allowing inbound 80/443 from `0.0.0.0/0`, restrict outbound to VPC CIDR.

### D-28 — Fix VPC Default AZs to ap-south-1

**Branch**: `fix/terraform-vpc-az-defaults`
**File**: `infra/modules/vpc/variables.tf` (line 34)
**Fix**: Change default from `["us-east-1a", "us-east-1b"]` to `["ap-south-1a", "ap-south-1b"]`.

### D-29 — Create Terraform Bootstrap Outputs

**Branch**: `fix/terraform-bootstrap-outputs`
**File**: `infra/bootstrap/outputs.tf` (create this file — it does not exist)
**Fix**: Output `state_bucket_name`, `lock_table_name`, `region` so root module can auto-wire.

---

## 13. ✅ Team 1 Master Checklist

> Copy this checklist into your PR description or personal tracking. Tick each box before requesting merge.

### D-2 — Alembic Bootstrap (DONE ✅)
- [x] All 9 tables exist in Supabase dev dashboard
- [x] `pgcrypto` + `vector` extensions active
- [x] `block_audit_log_mutation` trigger exists
- [x] Task marked DONE in `.claude/TASK_TRACKER.md`

### D-23 — Terraform Variable Fix
- [ ] `infra/main.tf` variables renamed (`env` → `environment`, `api_image` → `backend_image_url`)
- [ ] All 5 module `variables.tf` files match root naming
- [ ] `terraform validate` passes with no errors
- [ ] `terraform plan -var-file=infra/environments/dev.tfvars.example` runs without unknown variable errors
- [ ] PR raised on branch `fix/terraform-variable-naming` → `development`
- [ ] Task D-23 marked DONE in `.claude/TASK_TRACKER.md`

### D-24 — ECS Fargate Implementation
- [ ] `aws_ecs_task_definition` for API service (references Secrets Manager for all env vars)
- [ ] `aws_ecs_task_definition` for LangGraph worker service
- [ ] `aws_ecs_service` with `deployment_controller = "CODE_DEPLOY"` (Blue/Green)
- [ ] `aws_codedeploy_app` + `aws_codedeploy_deployment_group` configured
- [ ] CloudWatch alarm: `error_rate > 1%` → triggers rollback
- [ ] CloudWatch alarm: `p95 latency > 3s` → triggers rollback
- [ ] `terraform validate` passes
- [ ] PR on branch `feat/ecs-fargate-task-definitions` → `development`
- [ ] Task D-24 marked DONE in `.claude/TASK_TRACKER.md`

### D-25 — S3 Security
- [ ] S3 versioning enabled on state bucket
- [ ] AES256 server-side encryption configured
- [ ] Public access block applied (all 4 settings = true)
- [ ] `terraform validate` passes
- [ ] Task D-25 marked DONE in `.claude/TASK_TRACKER.md`

### D-26 — IAM Policies
- [ ] `AmazonECSTaskExecutionRolePolicy` attached
- [ ] Secrets Manager read policy attached (scoped to `autorag/*` ARN prefix)
- [ ] CloudWatch Logs write policy attached
- [ ] Task D-26 marked DONE in `.claude/TASK_TRACKER.md`

### D-27 — ALB Security Group
- [ ] Security group created with inbound 80/443
- [ ] Security group attached to ALB resource
- [ ] Task D-27 marked DONE in `.claude/TASK_TRACKER.md`

### D-28 — VPC AZ Fix
- [ ] Default AZs changed to `["ap-south-1a", "ap-south-1b"]`
- [ ] Task D-28 marked DONE in `.claude/TASK_TRACKER.md`

### D-29 — Bootstrap Outputs
- [ ] `infra/bootstrap/outputs.tf` created with `state_bucket_name`, `lock_table_name`, `region`
- [ ] Task D-29 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate (all tasks)
- [ ] `terraform fmt` — no formatting changes
- [ ] `terraform validate` — no errors
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No `.env` files or AWS credentials in the diff

[↑ Back to top](#-table-of-contents)