# 🚀 Starter Kit — Team 1

**Team:** Team 1
**Lead:** Ashish Singh
**Members:** Ashish Singh

**Phase:** D → F
**Sprint:** Sprint 1 (complete) → Sprint 5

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
| Ashish Singh | Lead | Infrastructure, DB Bootstrap, Terraform |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ✅ Sprint 1 Complete (D-2 done)
Phase E  🔜 Monitoring
Phase F  ⏳ Team 1 Main Sprint 5 Work
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
Sprint 5 Infrastructure Tasks
F-1  Terraform ECS Fargate modules
F-2  ECR repositories
F-3  ALB + WAF configuration
F-4  Secrets Manager wiring
F-6  CloudWatch + Prometheus scrape configs
F-9  Blue/Green deployment scripts
```

---

### Read These Files First

```
.claude/rules/90-devops-deployment.md
.claude/specs/aws-infrastructure.md
.claude/specs/deployment.md
infra/modules/
infra/environments/dev.tfvars.example
```

---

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

---

# 3. 🎯 Team Ownership

## You OWN

```
Database Schema Bootstrap (D-2) ✅ DONE
Terraform Infrastructure (F-1 to F-9)
ECS Fargate task definitions
ECR image repositories
ALB + WAF rules
AWS Secrets Manager integration
CI/CD pipeline (deploy.yml + infra.yml)
```

---

## You DO NOT OWN

```
❌ LangGraph orchestration
❌ Evaluation logic
❌ Frontend dashboard
❌ PII masking
❌ Vector retrieval
```

---

# 4. Sprint Tasks

---

## D-2 — Alembic Database Bootstrap ✅ DONE

### Status

```
COMPLETE — executed via SQL workaround
Branch: feature/alembic-bootstrap (merged)
```

### What Was Done

```
Schema bootstrapped via:
autorag-server/migrations/autorag_schema_supabase.sql

Run in: Supabase Dashboard → SQL Editor

Created:
- Extensions: pgcrypto, vector
- 9 tables: organizations, users, pipelines,
  pipeline_versions, evaluation_runs,
  retrieval_chunks, experiment_runs,
  deployments, audit_log
- INSERT-ONLY trigger on audit_log
- All indexes including GIN on JSONB columns
```

---

## F-1 — Terraform ECS Fargate Module

### Branch

```
feature/terraform-ecs-fargate
```

### Objective

Create reusable Terraform module for ECS Fargate tasks (API + Worker).

### Acceptance Criteria

```
✓ Module in infra/modules/ecs_fargate/
✓ Supports api and worker task types
✓ Immutable SHA image tags (no latest)
✓ Secrets from AWS Secrets Manager (not env vars)
✓ Health check: /health endpoint
✓ terraform validate passes
✓ terraform plan shows expected resources
```

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/terraform-ecs-fargate
3. terraform fmt && terraform validate
4. git push origin feature/terraform-ecs-fargate
5. GitHub → New PR → base: development
6. Title: feat(infra): F-1 ECS Fargate Terraform module
7. Reviewers: Mahesh Kumar, Bhavesh Patel
8. Labels: sprint-5, phase-f, infrastructure
```

---

## F-2 — ECR Repositories

### Branch

```
feature/terraform-ecr
```

### Acceptance Criteria

```
✓ ECR repo for autorag-server image
✓ ECR repo for langgraph-worker image
✓ Image scanning enabled
✓ Lifecycle policy: keep last 10 images
✓ terraform validate passes
```

---

## F-3 — ALB + WAF

### Branch

```
feature/terraform-alb-waf
```

### Acceptance Criteria

```
✓ ALB listener on 443 (HTTPS)
✓ WAF attached to ALB
✓ Health check target: /health
✓ Redirect HTTP → HTTPS
✓ terraform validate passes
```

---

## F-4 — Secrets Manager Wiring

### Branch

```
feature/terraform-secrets
```

### Acceptance Criteria

```
✓ Secrets created in AWS Secrets Manager
✓ ECS task role has secretsmanager:GetSecretValue
✓ No secrets in Terraform state as plaintext
✓ .env.example documents all secret names
```

---

# 5. Dependencies

| Dependency | Team | Status |
|---|---|---|
| D-1 FastAPI Shell | Team 10 | ✅ DONE |
| D-2 DB Schema | Team 1 | ✅ DONE |
| D-15 Unified Score | Team 2 | Sprint 3 |

---

# 6. Architecture Overview

```
infra/
  bootstrap/      ← Run once to create S3 state bucket
  modules/        ← Reusable modules (vpc, ecs, ecr, alb, iam)
  environments/   ← Per-env tfvars (dev, staging)

CI/CD (GitHub Actions):
  lint.yml        → Stage 1
  test.yml        → Stage 2-3
  security.yml    → Secret scanning
  deploy.yml      → Build → ECR → ECS → Approval → Prod
  infra.yml       → terraform validate + plan
```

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
❌ Commit .tfvars with real AWS credentials
❌ Manual SSH deployments
```

---

# 8. Environment Setup

```bash
# AWS CLI
aws configure  # use dev credentials from Mahesh/Bhavesh

# Terraform
cd infra/bootstrap
terraform init
terraform plan
terraform apply  # only run once — creates S3 state bucket

# Regular infra
cd infra
terraform init
terraform plan -var-file=environments/dev.tfvars.example
```

---

# 9. Testing & PR Checklist

### Terraform Validation

```bash
cd infra
terraform fmt
terraform validate
```

Expected:

```
Success! The configuration is valid.
```

---

### Before Raising a PR

```
✅ terraform fmt — no formatting errors
✅ terraform validate — configuration is valid
✅ No AWS credentials in any .tf or .tfvars file
✅ Branch → development (never main or testing)
✅ Branch name: feature/terraform-<component>
```

### PR Target

```
ONLY: development
```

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

---

# 11. Common Mistakes

```
❌ Using latest image tag in ECS task definition
❌ Hardcoding region (use var.aws_region)
❌ Applying terraform plan in CI without manual gate
❌ Committing .tfvars files with real values
❌ Missing outputs.tf — other modules can't reference resources
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Ashish Singh |
| Architecture | Mahesh Kumar |
| AWS Credentials | Bhavesh Patel |
| Governance | Mahesh Kumar |
| Production Issue | Mahesh + Bhavesh |
