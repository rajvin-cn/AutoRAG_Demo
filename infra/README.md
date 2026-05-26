# AutoRAG Architect — Infrastructure (Terraform)

**Owner**: Team 10 (DevOps Lead)  
**Stack**: AWS ECS Fargate + ECR + ALB + WAF + Secrets Manager  
**Region**: `ap-south-1` (primary)  
**State**: Remote S3 backend + DynamoDB lock (see `bootstrap/`)

---

## Folder Structure

```
infra/
├── bootstrap/          ← one-time account setup (S3 state bucket + DynamoDB lock)
├── modules/            ← reusable Terraform modules
│   ├── vpc/            ← VPC, subnets, NAT gateway, route tables
│   ├── ecs_fargate/    ← ECS cluster, task definitions, services
│   ├── ecr/            ← ECR repositories (api + worker)
│   ├── alb/            ← Application Load Balancer + HTTPS listener
│   └── iam_core/       ← Task execution roles, least-privilege policies
└── environments/
    ├── dev.tfvars.example      ← fill and rename to dev.tfvars (NEVER commit)
    └── staging.tfvars.example  ← fill and rename to staging.tfvars (NEVER commit)
```

---

## Usage

```bash
# 1. Bootstrap (one-time, leads only)
cd infra/bootstrap && terraform init && terraform apply

# 2. Plan changes
terraform plan -var-file=environments/dev.tfvars

# 3. Apply (leads only — never apply from CI without Manual Gate approval)
terraform apply -var-file=environments/dev.tfvars

# Validate before any PR
terraform fmt && terraform validate
```

---

## Critical Rules

| Rule | Detail |
|------|--------|
| No `latest` image tags | All ECS task defs must use immutable SHA tags from ECR |
| No console changes | All infra changes via Terraform only — never AWS console or CLI ad-hoc |
| No direct Supabase/AWS access | Team members use env-injected credentials only |
| `terraform.tfvars` NEVER committed | Blocked by `.gitignore` — contains real secrets |
| Auto-rollback configured | error_rate > 1% or p95 > 3s triggers ECS rollback in 10-min canary window |

---

## Environment Matrix

| Environment | ECS Fargate | Supabase Tier | Score Gate |
|-------------|-------------|---------------|-----------|
| `dev`       | Docker only | Dev           | >= 0.70   |
| `staging`   | ✅ Fargate  | Staging       | >= 0.85   |
| `production`| ✅ Fargate  | Production    | >= 0.85   |
