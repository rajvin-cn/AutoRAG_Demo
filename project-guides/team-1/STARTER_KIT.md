# 🚀 Starter Kit — Team 1

**Team:** Team 1 | **Lead:** Ashish Singh | **Members:** Ashish Singh, Mandeep Sharma, Ganesh Sahu
**Phase:** D ✅ → F (verified 30-Jun-2026) | **Sprint:** Sprint 2 ✅ DONE | Sprint 5: F-1..F-8, F-11, F-13 ✅ DONE; F-9 🔴 PENDING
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
| Ashish Singh | Lead | Infrastructure, DB Bootstrap, Terraform |
| Mandeep Sharma | Engineer | ECS Fargate modules + CI/CD pipeline |
| Ganesh Sahu | Engineer | Observer agent (F-9) + Prometheus metrics |

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ✅ Sprint 1 + Sprint 2 Complete
  D-2   ✅ DONE — Alembic migrations
  D-26  ✅ DONE — IAM policies (ECR pull + Secrets Manager + CloudWatch) — merged PR #13, 26-Jun-2026
  D-27  ✅ DONE — ALB security group (ports 80/443) — merged PR #13, 26-Jun-2026
  D-28  ✅ DONE — VPC AZ defaults (us-east-1 → ap-south-1) — merged PR #13, 26-Jun-2026
Phase E  IN PROGRESS (14/17 -- E-12..E-14 PENDING)
Phase F  ⏳ In Progress (10/13 — verified 30-Jun-2026)
  F-1   ✅ DONE — ECS Fargate module + Blue/Green deploy
  F-2   ✅ DONE — Auto-rollback canary
  F-3   ✅ DONE — Prometheus + Grafana (observability/prometheus/, observability/grafana/dashboards/)
  F-4   ✅ DONE — Load testing + performance validation (autorag-server/tests/, .github/workflows/test.yml)
  F-6   ✅ DONE — Terraform finalization (infra/environments/, infra/main.tf)
  F-9   🔴 PENDING — Observer agent — app/graph/nodes/observer.py is a stub: `raise NotImplementedError`
  F-11  ✅ DONE — Prometheus metrics (autorag_cost_per_query_usd Gauge + 10 others in app/metrics.py)
  F-13  ✅ DONE — Cost/latency alert rules (AgentCostSpike, AgentLatencyBreach, TokenExplosion in autorag-alerts.yml)
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Your Current Goal

```
F-1, F-2, F-3, F-4, F-6, F-11, F-13 are DONE. Remaining Sprint 5 task:

F-9  Observer agent (latency, cost, quality monitoring loop) — build app/graph/nodes/observer.py
     (branch: feature/F-9-observer-agent — currently `raise NotImplementedError`)
```

### Read These Files First

```
.claude/rules/90-devops-deployment.md
.claude/specs/aws-infrastructure.md
.claude/specs/deployment.md
infra/modules/
infra/environments/dev.tfvars.example
```

### Your Important Folders

```
infra/
├── bootstrap/
│   ├── main.tf         ⭐ S3 state bucket + DynamoDB lock
│   ├── variables.tf    ⭐
│   └── outputs.tf      ⭐
├── modules/
│   ├── vpc/            ⭐
│   ├── ecs_fargate/    ⭐
│   ├── ecr/            ⭐
│   ├── alb/            ⭐
│   └── iam_core/       ⭐
└── environments/
    ├── dev.tfvars.example
    └── staging.tfvars.example
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
Database Schema Bootstrap (D-2) ✅ DONE
ECS Fargate Infrastructure (F-1 ✅, F-2 ✅, F-3 ✅, F-4 ✅, F-6 ✅ DONE; F-9 PENDING)
ECS Fargate task definitions
ECR image repositories
ALB + WAF rules
AWS Secrets Manager integration
CI/CD pipeline (deploy.yml + infra.yml)
```

## You DO NOT OWN

```
❌ LangGraph orchestration (Team 4)
❌ Evaluation logic (Team 2)
❌ Frontend dashboard (Team 9)
❌ PII masking (Team 7)
❌ Vector retrieval (Team 6)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## D-2 — Alembic Database Bootstrap ✅ DONE

```
COMPLETE — executed via SQL workaround
Branch: feature/D-2-alembic-bootstrap (merged)
Schema bootstrapped via: autorag-server/migrations/autorag_schema_supabase.sql

Created:
- Extensions: pgcrypto, vector
- 9 tables: organizations, users, pipelines, pipeline_versions,
  evaluation_runs, retrieval_chunks, experiment_runs,
  deployments, audit_log
- INSERT-ONLY trigger on audit_log
- All indexes including GIN on JSONB columns
```

---

## F-1 — Terraform ECS Fargate Module ✅ DONE

### Branch

```
feature/F-1-blue-green-deploy  (merged)
```

### Objective

Reusable Terraform module for ECS Fargate tasks (API + Worker). **Completed and merged.**

### Acceptance Criteria

```
✅ Module in infra/modules/ecs_fargate/
✅ Supports api and worker task types
✅ Immutable SHA image tags (no latest)
✅ Secrets from AWS Secrets Manager (not env vars)
✅ Health check: /health endpoint
✅ terraform fmt passes
✅ terraform validate passes
✅ terraform plan shows expected resources
```

---

## F-2 — ECR Repositories ✅ DONE

### Branch

```
feature/F-2-auto-rollback  (merged)
```

### Acceptance Criteria

```
✅ ECR repo for autorag-server image
✅ ECR repo for langgraph-worker image
✅ Image scanning enabled
✅ Lifecycle policy: keep last 10 images
✅ terraform fmt + validate pass
```

---

## F-3 — ALB + WAF ✅ DONE

### Branch

```
feature/F-3-observability  (merged)
```

### Acceptance Criteria

```
✅ ALB listener on 443 (HTTPS)
✅ WAF attached to ALB
✅ Health check target: /health
✅ Redirect HTTP → HTTPS
✅ terraform fmt + validate pass
```

---

## F-4 — Secrets Manager Wiring

### Branch

```
feature/F-4-load-testing
```

### Acceptance Criteria

```
✓ Secrets created in AWS Secrets Manager
✓ ECS task role has secretsmanager:GetSecretValue
✓ No secrets in Terraform state as plaintext
✓ .env.example documents all secret names
✓ terraform fmt + validate pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Status |
|---|---|---|
| D-1 FastAPI Shell | Team 10 | ✅ DONE |
| D-2 DB Schema | Team 1 | ✅ DONE |
| D-15 Unified Score | Team 2 | ✅ DONE — F-9 deploy script reads unified_score |

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
infra/
  bootstrap/      ← Run once: create S3 state bucket + DynamoDB lock
  modules/        ← Reusable modules (vpc, ecs, ecr, alb, iam)
  environments/   ← Per-env tfvars (dev, staging)

CI/CD (GitHub Actions):
  lint.yml        → Stage 1: ruff + ESLint
  test.yml        → Stage 2-3: pytest + Vitest
  security.yml    → gitleaks + bandit + pip-audit
  deploy.yml      → Build → ECR → ECS Staging → Smoke → Manual → Prod
  infra.yml       → terraform validate + plan (infra/** changes only)
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 90  ECS Fargate target (no Kubernetes in Phase 1)
Rule 45  No secrets hardcoded — AWS Secrets Manager only
Rule 70  Least-privilege IAM — no wildcard permissions
```

### Never

```
❌ Use latest image tags in ECS task definitions
❌ Apply terraform without plan review
❌ Commit .tfvars files with real AWS credentials
❌ Manual SSH deployments
❌ Wildcard (*) IAM permissions
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 8. Environment Setup

```bash
# AWS CLI (credentials from Mahesh/Bhavesh)
aws configure

# Bootstrap state bucket (run ONCE only)
cd infra/bootstrap
terraform init
terraform plan
terraform apply

# Regular infra workflow
cd infra
terraform init
terraform plan -var-file=environments/dev.tfvars.example
```

[↑ Back to top](#-table-of-contents)

---

# 9. Testing & PR Checklist

### Terraform Validation

```bash
cd infra
terraform fmt
terraform validate
```

🟢 Expected: `Success! The configuration is valid.`

### Pre-PR Checklist

```
✅ terraform fmt — no formatting errors
✅ terraform validate — configuration is valid
✅ No AWS credentials in any .tf or .tfvars file
✅ Branch → development (never main or staging)
✅ Branch name: feature/F-N-<task-slug>
```

### 🏁 One-Line Gate

```bash
cd infra && terraform fmt && terraform validate
```

[↑ Back to top](#-table-of-contents)

---

# 10. Definition of Done

```
✓ Terraform module implemented
✓ terraform fmt passes
✓ terraform validate passes
✓ No secrets or credentials in diff
✓ PR reviewed by Mahesh Kumar
✓ Branch merged into development
✓ TASK_TRACKER.md updated to DONE
```

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Using latest image tag in ECS task definition
❌ Hardcoding region (use var.aws_region)
❌ Applying terraform plan in CI without manual gate
❌ Committing .tfvars files with real values
❌ Missing outputs.tf — other modules can't reference resources
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Ashish Singh |
| Architecture | Mahesh Kumar |
| AWS Credentials | Bhavesh Patel |
| Governance | Mahesh Kumar |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## F-1 — ECS Fargate Terraform Module

### Step 1 — Create your branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/F-1-blue-green-deploy
```

### Step 2 — Work and commit incrementally

```bash
git add infra/modules/ecs_fargate/

git commit -m "feat(infra): F-1 ECS Fargate Terraform module

- Reusable module in infra/modules/ecs_fargate/
- Supports api and worker task types
- Immutable SHA image tags (no latest)
- Secrets sourced from AWS Secrets Manager
- Health check: /health endpoint"
```

### Step 3 — Validate before push

```bash
cd infra && terraform fmt && terraform validate
```

🟢 Must pass before push.

### Step 4 — Push and open PR

```bash
git push origin feature/F-1-blue-green-deploy
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/F-1-blue-green-deploy`

### Step 5 — PR title and body

**Title**: `feat(infra): F-1 ECS Fargate Terraform module`

**Body**:
```
## Summary
- Reusable ECS Fargate module in infra/modules/ecs_fargate/
- Supports api (FastAPI) and worker (LangGraph) task types
- SHA image tags enforced (no latest)
- Secrets from AWS Secrets Manager

## Task
Closes F-1 — feature/F-1-blue-green-deploy

## Testing
- [ ] terraform fmt — no errors
- [ ] terraform validate — configuration is valid
- [ ] terraform plan shows expected resources
- [ ] No AWS credentials in diff

## Checklist
- [ ] Branch → development (not main/staging)
- [ ] No .tfvars files with real values in diff
- [ ] TASK_TRACKER.md F-1 → DONE
```

### Step 6 — Request review

- Assign **Mahesh Kumar** + **Bhavesh Patel** as reviewers
- Post in team channel: "F-1 PR raised"

### Step 7 — After merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → F-1 to `DONE`.

---

## F-2 through F-9 — Same Pattern

For each Terraform task, follow the same flow:

```bash
# Step 1 — Branch
git checkout development && git pull origin development
git checkout -b feature/F-N-<task-slug>

# Step 2 — Implement + commit
terraform fmt && terraform validate
git add infra/ && git commit -m "feat(infra): <F-X> <description>"

# Step 3 — Push + PR
git push origin feature/F-N-<task-slug>
# GitHub → New PR → base: development

# Title format
feat(infra): F-X <component name>

# Reviewers: Mahesh Kumar, Bhavesh Patel
```

| Task | Branch | PR Title |
|---|---|---|
| F-2 | `feature/F-2-auto-rollback` | `feat(infra): F-2 ECR repositories` |
| F-3 | `feature/F-3-observability` | `feat(infra): F-3 ALB + WAF` |
| F-4 | `feature/F-4-load-testing` | `feat(infra): F-4 Secrets Manager wiring` |
| F-6 | `feature/F-6-terraform-prod` | `feat(infra): F-6 CloudWatch + Prometheus` |
| F-9 | `feature/F-9-observer-agent` | `feat(infra): F-9 Blue/Green deploy scripts` |

[↑ Back to top](#-table-of-contents)

---

# 14. ⚠️ MANDATORY — Before You Raise a PR

> CI runs `terraform validate` on all `infra/**` changes.
> Run locally before raising a PR. No exceptions.

### ✅ Step 1 — Format

```bash
cd infra
terraform fmt
```

🟢 Expected: No output (or list of formatted files if changes made)

### ✅ Step 2 — Validate

```bash
terraform validate
```

🟢 Expected: `Success! The configuration is valid.`

### ✅ Step 3 — Plan (dev environment)

```bash
terraform plan -var-file=environments/dev.tfvars.example
```

🟢 Expected: Plan shows expected resources, no unexpected destroy operations

### ✅ Step 4 — Branch Rule

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` | PR → `main` |
| Branch: `feature/F-N-<task-slug>` | PR → `staging` |
| Immutable SHA image tags | Use `latest` image tags |
| Secrets from AWS Secrets Manager | Hardcode secrets in .tf files |

### 🏁 One-Line Final Gate

```bash
cd infra && terraform fmt && terraform validate
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

After each task merges into `development`:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Find the row for `F-1`, `F-2`, etc.
3. Change status from `PENDING` → `DONE`
4. Commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): update F-1 status to DONE"
git push origin development
```

5. Post in team channel: "F-1 DONE ✅"

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| DevOps deployment rules | [`.claude/rules/90-devops-deployment.md`](../../.claude/rules/90-devops-deployment.md) |
| Deployment policies | [`.claude/rules/deployment-policies.md`](../../.claude/rules/deployment-policies.md) |
| Environment config rules | [`.claude/rules/45-environment-config.md`](../../.claude/rules/45-environment-config.md) |
| Security rules (IAM, secrets) | [`.claude/rules/70-security.md`](../../.claude/rules/70-security.md) |
| AWS infrastructure spec | [`.claude/specs/aws-infrastructure.md`](../../.claude/specs/aws-infrastructure.md) |
| Deployment spec | [`.claude/specs/deployment.md`](../../.claude/specs/deployment.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Team blocker | Ashish Singh (lead) |
| AWS credentials | Bhavesh Patel |
| Architecture decisions | Mahesh Kumar |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick before clicking "Create PR".

### All F-Tasks — Common Checklist

```
- [ ] terraform fmt — no formatting errors
- [ ] terraform validate — configuration is valid
- [ ] terraform plan reviewed — no unexpected destroy operations
- [ ] No AWS credentials in any .tf or .tfvars file
- [ ] No real secrets in diff
- [ ] Immutable SHA image tags used (no latest)
- [ ] Branch → development (not main/staging)
- [ ] TASK_TRACKER.md task → DONE
- [ ] Reviewers: Mahesh Kumar + Bhavesh Patel
```

### F-1 — ECS Fargate Module

```
- [ ] Module in infra/modules/ecs_fargate/
- [ ] Supports api and worker task types
- [ ] Secrets from AWS Secrets Manager
- [ ] Health check: /health endpoint wired
- [ ] terraform validate passes
```

### F-2 — ECR Repositories

```
- [ ] ECR repo for autorag-server
- [ ] ECR repo for langgraph-worker
- [ ] Image scanning enabled
- [ ] Lifecycle policy: keep last 10 images
- [ ] terraform validate passes
```

### F-3 — ALB + WAF

```
- [ ] ALB listener on 443 (HTTPS)
- [ ] WAF attached to ALB
- [ ] HTTP → HTTPS redirect
- [ ] Health check target: /health
- [ ] terraform validate passes
```

### F-4 — Secrets Manager

```
- [ ] All app secrets in AWS Secrets Manager
- [ ] ECS task role: secretsmanager:GetSecretValue
- [ ] No secrets as Terraform plaintext
- [ ] terraform validate passes
```

[↑ Back to top](#-table-of-contents)
