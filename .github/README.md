# .github — GitHub Configuration & CI/CD Workflows

**Project**: AutoRAG Architect v3.0
**Project Leads**: Mahesh Kumar · Bhavesh Patel
**Last Updated**: 05-Jun-2026

---

## What Is This Folder?

The `.github/` folder is GitHub's reserved directory for project-level automation and configuration. Everything inside here is read and executed automatically by GitHub — you do not need to trigger it manually.

---

## Folder Contents

```
.github/
├── README.md                    ← This file — explains what's in this folder
└── workflows/
    ├── lint.yml                 ← Stage 1: Code style + type checks (every push/PR)
    ├── test.yml                 ← Stages 2–3: Unit + integration tests (every push/PR)
    ├── security.yml             ← Security scans: secrets + vulnerabilities (daily)
    ├── docker-build.yml         ← Docker image build validation
    ├── deploy.disabled.yml      ← Stages 4–8: Build → ECR → ECS → production (disabled until Phase F)
    └── infra.disabled.yml       ← Terraform validate + plan (disabled until Phase F)
```

> **Note:** Files ending in `.disabled.yml` are intentionally inactive — GitHub only triggers files named exactly `*.yml` inside `workflows/`. The `.disabled.yml` suffix prevents them from running until production deployment is ready (Phase F).

---

## Active Workflows

### `lint.yml` — Stage 1: Code Quality Gate

**Triggers:** Every push and every pull request to any branch

**What it runs:**
- `ruff check` — Python style and error linting
- `mypy` — Python type checking (catches type mismatches before runtime)
- `ESLint` — TypeScript code quality checks
- `Prettier` — Formatting consistency across TypeScript, JSON, and Markdown
- `tsc --noEmit` — TypeScript compiler check (zero type errors required)

**Required to pass:** Yes — all PRs are blocked until this passes.

---

### `test.yml` — Stages 2–3: Automated Tests

**Triggers:** Every push and every pull request to any branch

**What it runs:**
- `pytest` — Python backend tests against real Supabase PostgreSQL + Supabase Vector
- `Vitest` — Frontend unit and component tests
- Integration tests — end-to-end agent graph transitions (real database, no mocks)

**Required to pass:** Yes — no code merges until all tests are green.

> Rule 80: All production LangGraph graph transitions must have integration tests. Mocking the entire RAG pipeline is forbidden.

---

### `security.yml` — Security Scanning

**Triggers:** Every push + daily scheduled scan (midnight UTC)

**What it runs:**
- `gitleaks` — Scans all files for accidentally committed secrets (API keys, passwords, tokens)
- `bandit` — Python SAST scan (SQL injection, unsafe `eval()`, insecure patterns)
- `pip-audit` — Python dependency CVE audit
- `npm audit` — Node.js dependency vulnerability check

**If it fails:** A secret has been committed or a vulnerable dependency is in use. Fix immediately.

---

### `docker-build.yml` — Docker Build Validation

**Triggers:** Pushes that modify `autorag-server/` or `autorag-client/`

**What it runs:**
- Builds the backend Docker image (multi-stage build)
- Builds the frontend Docker image
- Verifies both images build without errors

**Does NOT push to ECR.** That is handled by `deploy.disabled.yml` (Phase F only).

---

## Disabled Workflows (Phase F — Not Yet Active)

### `deploy.disabled.yml` — Full 8-Stage Deploy Pipeline

Handles the complete CI/CD chain once Phase F (production readiness) begins:

```
Stage 4: Docker Build + Push to AWS ECR
Stage 5: Deploy to Staging (ECS Fargate)
Stage 6: Smoke Test (hits /health + all 14 API endpoints)
Stage 7: Manual Approval Gate (named reviewer clicks Approve in GitHub)
Stage 8: Production Deploy (Blue/Green ECS Fargate)
```

**Activation:** Rename to `deploy.yml` when Phase F begins. Requires AWS secrets configured in GitHub repository settings.

**Required GitHub Secrets** (set by Mahesh / Bhavesh before activation):

| Secret Name | What It Is |
|-------------|-----------|
| `AWS_ACCOUNT_ID` | AWS account number |
| `AWS_ACCESS_KEY_ID` | CI/CD IAM user access key |
| `AWS_SECRET_ACCESS_KEY` | CI/CD IAM user secret key |
| `AWS_REGION` | AWS region (e.g. `us-east-1`) |
| `ECR_REPOSITORY_API` | ECR repository name for the FastAPI backend |
| `ECR_REPOSITORY_WORKER` | ECR repository name for the LangGraph worker |

---

### `infra.disabled.yml` — Terraform Infrastructure Validation

Validates Terraform changes when `infra/**` files are modified:

```
terraform fmt --check     ← Formatting must be clean
terraform validate        ← HCL syntax must be valid
terraform plan            ← Preview what would change (never applies)
```

**Activation:** Rename to `infra.yml` when Team 1 (Infrastructure) begins Phase F work.

---

## Branch → Workflow Mapping

| Branch | Active Workflows |
|--------|-----------------|
| `feature/*` | lint + test + security (on push) |
| `development` | lint + test + security (on push/PR) |
| `staging` | lint + test + security + docker-build |
| `main` | All active workflows + full 8-stage deploy (Phase F) |

---

## How to Check Workflow Status

1. Go to the GitHub repository → **Actions** tab
2. Filter by workflow name to see run history
3. Click any run to see step-by-step logs
4. Red = failed; Green = passed; Yellow = in progress

---

## Related Governance

| File | Purpose |
|------|---------|
| [.claude/CLAUDE.md](../.claude/CLAUDE.md) | Master engineering contract — 17 coding rules |
| [.claude/rules/90-devops-deployment.md](../.claude/rules/90-devops-deployment.md) | Rule 90: 8-stage CI/CD gate chain specification |
| [.claude/rules/80-testing-quality.md](../.claude/rules/80-testing-quality.md) | Rule 80: Test coverage and quality bar requirements |
| [.claude/rules/70-security.md](../.claude/rules/70-security.md) | Rule 70: Security scanning and secret management |
| [security/.gitleaks.toml](../security/.gitleaks.toml) | Secret scanning configuration (used by security.yml) |
| [security/bandit.yaml](../security/bandit.yaml) | Python SAST configuration (used by security.yml) |
