# Git & GitHub Workflow Guide — AutoRAG Architect

**Version**: 1.0 | **Updated**: 30-May-2026 (IST)  
**For**: 25-person team | 10 teams | Phases A-F  
**Leads**: Mahesh Kumar, Bhavesh Patel

---

## 📚 Table of Contents

1. [Branch Model Overview](#1-branch-model-overview)
2. [Before You Start](#2-before-you-start)
3. [First-Time Setup](#3-first-time-setup)
4. [Daily Workflow](#4-daily-workflow)
5. [Pull Requests](#5-pull-requests)
6. [Promoting Code](#6-promoting-code)
7. [Branch Naming](#7-branch-naming)
8. [Keeping Your Branch Updated](#8-keeping-your-branch-updated)
9. [Code Review Checklist](#9-code-review-checklist)
10. [Hotfixes](#10-hotfixes)
11. [Quick Reference](#11-quick-reference)
12. [Troubleshooting](#12-troubleshooting)
13. [Do's and Don'ts](#13-dos-and-donts)

---

## 1. Branch Model Overview

AutoRAG uses **3 long-lived branches**. All 25 team members work on the `development` branch.

### Branch Structure

| Branch | Purpose | Who Merges | Deploy To |
|--------|---------|-----------|-----------|
| **development** | Integration branch for all active work | Contributors via PR from `feature/*` | AWS Dev |
| **testing** | QA, UAT, staging validation | Mahesh/Bhavesh | AWS Staging (Multi-AZ) |
| **main** | Production-ready code | Mahesh/Bhavesh | AWS Production (Blue/Green) |

### 🔒 Core Rules (Do NOT break these!)

✅ **DO**:
- Create every feature branch **FROM** `development`
- Open every PR **INTO** `development` (never into `testing` or `main`)
- Use PRs only — never push directly to long-lived branches
- Use `--force-with-lease` only on your own feature branches

❌ **DON'T**:
- Push directly to `development`, `testing`, or `main`
- Force-push (`--force`) to long-lived branches
- Open feature PRs against `testing` or `main`

---

## 2. Before You Start

### Access & Prerequisites

- [ ] Ask **Mahesh Kumar** or **Bhavesh Patel** for GitHub org + repo access
- [ ] Accept GitHub invitation and verify you can see `autorag-architect`
- [ ] Enable two-factor authentication (2FA) — **TOTP or hardware key only** (no SMS)
- [ ] Request AWS SSO + Supabase access from Mahesh before Phase D work starts

### Required Tools

| Tool | Min Version | Purpose |
|------|-------------|---------|
| **Git** | 2.40+ | Version control (Windows: Git for Windows) |
| **GitHub CLI (gh)** | Latest | Fast PR creation & management (optional) |
| **Node.js + npm** | 20 LTS / npm 10+ | Frontend (autorag-client) work |
| **Python + uv** | 3.11 / uv 0.4+ | Backend (autorag-server) + agents |
| **Docker Desktop** | Latest | PostgreSQL 16 + Redis 7 |
| **Terraform** | 1.7+ | Infrastructure (infra/) |
| **AWS CLI v2** | Latest | ECR, Secrets Manager operations |

### Critical Documents to Read

- **[.claude/CLAUDE.md]** — Master engineering contract + 17 coding rules
- **[.claude/PLAN.md]** — 8-phase roadmap with team assignments
- **[.claude/TASK_TRACKER.md]** — Unified execution board for all 25 members
- **[README.md]** — Full setup guide

---

## 3. First-Time Setup (Clone & Configure)

### Step 1️⃣: Clone the Repository

```bash
git clone https://github.com/YOUR_ORG/autorag-architect.git
cd autorag-architect
```

### Step 2️⃣: Configure Your Identity

```bash
git config --global user.name "Your Full Name"
git config --global user.email "your.email@company.com"
```

**💡 Tip**: Use the **same email** as your GitHub account so commits link to your profile.

### Step 3️⃣: Fetch All Branches

```bash
git fetch origin
git checkout development
git pull origin development
```

### Step 4️⃣: Bootstrap the Stack

**Phase C is complete** — everything is ready to go. Run one command:

**Linux / macOS:**
```bash
bash scripts/dev-setup.sh
```

**Windows (PowerShell):**
```powershell
pwsh scripts/dev-setup.ps1
```

**Or via Makefile:**
```bash
make setup   # Install uv + npm dependencies
make stack   # Start PostgreSQL 16 + Redis 7 via Docker
make dev     # Start all services in parallel
```

**✅ Verification:**
- http://localhost:8000/health → should return 200 OK
- http://localhost:3000 → should load dashboard

---

## 4. Daily Workflow (feature → development)

This is the **core workflow** — repeat this for every task.

### Step 1️⃣: Sync Latest Development

```bash
git checkout development
git pull origin development
```

**💡 Why?** Prevents conflicts later when your PR is reviewed.

### Step 2️⃣: Create a Feature Branch

```bash
git checkout -b feature/your-short-description
```

**Branch naming examples** from `.claude/TASK_TRACKER.md`:

| Phase D Task | Feature Branch | Description |
|-------------|----------------|-------------|
| **D-1** | `feature/fastapi-shell` | FastAPI shell + health check |
| **D-2** | `feature/alembic-bootstrap` | Database migrations setup |
| **D-7** | `feature/langgraph-state` | GraphState implementation |
| **D-10** | `feature/supabase-vector-client` | Vector DB wrapper |
| **D-11** | `feature/hybrid-retrieval` | Dense + BM25 search |
| **D-14** | `feature/ragas-evaluation` | RAGAS metrics integration |
| **D-18** | `feature/evaluator-agent` | Evaluator agent (Unified Score) |

**📝 Name your branch after your task ID:**
- Good: `feature/fastapi-shell` (matches task D-1)
- Good: `feature/alembic-bootstrap` (matches task D-2)
- Bad: `feature/my-work` (too vague)
- Bad: `feature/bugfix` (doesn't reference task)

### Step 3️⃣: Implement and Commit

```bash
# Edit your files
git add path/to/changed/files
git commit -m "feat(backend): add FastAPI health check (D-1)"
```

**Commit message tips:**
- ✅ Use **present tense**: add, fix, update, wire, harden
- ✅ Include **scope** in parentheses: `(backend)`, `(frontend)`, `(infra)`
- ✅ Reference **task ID** at the end: `(D-1)`, `(D-10)`
- ✅ Keep it **short & descriptive** — 1 logical change per commit
- ❌ Avoid: "WIP", "fix", "update stuff"

### Step 4️⃣: Push and Open a PR

```bash
git push -u origin feature/your-short-description
```

**Or use GitHub CLI** (faster):
```bash
gh pr create --base development --head feature/fastapi-shell \
  --title "feat(backend): FastAPI shell + health check (D-1)"
```

### Step 5️⃣: After Merge — Clean Up Locally

```bash
git checkout development
git pull origin development
git branch -d feature/your-short-description  # Delete local branch
git fetch --prune                              # Clean up remote tracking
```

---

## 5. Pull Requests

### Target Branch Rules

| Your Branch | Base Branch | Merge Into |
|------------|-----------|-----------|
| `feature/*` | `development` | `development` |
| `bugfix/*` | `development` | `development` |
| `hotfix/*` | `main` | `main` + back-port to `testing` & `development` |

### PR Description Template

Use this template for every PR:

```markdown
## 📝 Summary
- What changed and why (1-3 bullets)
- Example: "Added FastAPI health check endpoint for readiness probes"

## 🔗 Related Task
- .claude/TASK_TRACKER.md: **D-1** · FastAPI Shell

## ✅ Test Plan
- [ ] uv run pytest autorag-server/tests/
- [ ] npm test --workspace=autorag-client (if frontend touched)
- [ ] make lint (ruff + mypy + ESLint)
- [ ] terraform plan (if infra touched)
- [ ] No secrets committed (.env, API keys, credentials)

## 📋 Checklist
- [ ] Branch is up to date with `development`
- [ ] All CI workflows passing (GitHub Actions green)
- [ ] No .env, keys, AWS credentials, or secrets in diff
- [ ] Alembic migrations backward-compatible (if schema changed)
- [ ] OpenAPI spec regenerated (if REST endpoints changed)
```

### Before Requesting Review

✅ Ensure:
- Branch is **up to date** with `development`
- **Tests and lint pass locally** (CI green is preferred)
- **No secrets** in the diff (no .env, API keys, AWS credentials)
- **Alembic migrations** are backward-compatible (if schema changed)
- **OpenAPI spec** regenerated (if REST endpoints changed)

---

## 6. Promoting Code: development → testing → main

### development → testing

**When**: `development` is stable, all CI workflows green, team agrees to staging build

**Checklist**:
- ✅ CI green
- ✅ Alembic backward-compatible
- ✅ All tests pass

### testing → main

**When**: QA/UAT sign-off on staging; production deployment scheduled; on-call confirmed

**Checklist**:
- ✅ Security audit passed
- ✅ Rollback plan documented
- ✅ Canary plan ready (10% → 50% → 100%)

---

## 7. Branch Naming Conventions

### Standard Patterns

| Pattern | Use Case | Base | Merge Into |
|---------|----------|------|-----------|
| `feature/<name>` | New functionality (most work) | `development` | `development` |
| `bugfix/<name>` | Non-urgent fixes | `development` | `development` |
| `hotfix/<name>` | Urgent production fix | `main` | `main` + back-port |

### Phase D Task Branch Names

Stick to the slug in `.claude/TASK_TRACKER.md` to keep tracker, PR, and deployed images linkable:

```
Phase D (Core Implementation)
├── D-1: feature/fastapi-shell
├── D-2: feature/alembic-bootstrap
├── D-3: feature/supabase-auth
├── D-7: feature/langgraph-state
├── D-10: feature/supabase-vector-client
├── D-11: feature/hybrid-retrieval
├── D-14: feature/ragas-evaluation
└── D-18: feature/evaluator-agent
```

---

## 8. Keeping Your Branch Up to Date

### Option A: Rebase (Preferred for Single-Author Branches)

**Best for**: Your feature branch hasn't been reviewed yet

```bash
git checkout feature/your-short-description
git fetch origin
git rebase origin/development

# If conflicts occur:
# → Resolve conflicts in your editor
# → git add .
# → git rebase --continue

git push --force-with-lease
```

### Option B: Merge (Use if Reviewers Are Already Committed)

**Best for**: Reviewers are actively looking at your PR

```bash
git checkout feature/your-short-description
git fetch origin
git merge origin/development
git push
```

**Rule**: Rebase early, often, and **before review**. Once reviewers commit, switch to merge.

---

## 9. Code Review & Quality Checklist

### Reviewers Focus On (AutoRAG-Specific)

- **LangGraph Orchestration**: All nodes use `GraphState`; stateless async functions; explicit retry edges
- **RAG Evaluation**: 3-layer stack (Unified Score ≥ 0.85, RAGAS, Adversarial); Faithfulness ≥ 0.5
- **PII Safety**: Custom PII masking before LLM calls; no unmasked PII in `GraphState` or logs
- **Database**: Alembic migration backward-compatible; upgrade + downgrade tested
- **API Contracts**: OpenAPI spec updated; versioned endpoints (`/api/v1/`)
- **Security**: No hardcoded secrets; injection resistance; Supabase RLS verified
- **Testing**: Coverage ≥ 80%; integration tests with real Supabase + PostgreSQL
- **Observability**: `X-Trace-ID` propagated; structured logs; no PII in logs

---

## 10. Hotfixes (Production Emergencies)

**For urgent production fixes only:**

1. ✅ Branch from `main`, fix, PR into `main` with **expedited review** (1 approver min)
2. ✅ Back-port same fix to `testing` and `development` (2 follow-up PRs)
3. ✅ Deploy via canary: 10% ramp → watch RED metrics in Grafana 10min → 50% → 100%
4. ✅ Post-mortem filed **within 48h** in `.claude/MEMORY.md` (timeline, root cause, action items)
5. ✅ If prompt regression: roll back to previous version in `prompt_registry` (no code deploy needed)

---

## 11. Quick Reference

### Complete Workflow in 6 Steps

| Step | Command |
|------|---------|
| 1️⃣ **Sync** | `git checkout development && git pull` |
| 2️⃣ **Create** | `git checkout -b feature/<name>` |
| 3️⃣ **Code** | Edit files → `git add <files>` → `git commit -m "msg (TASK-ID)"` |
| 4️⃣ **Push** | `git push -u origin feature/<name>` |
| 5️⃣ **PR** | `gh pr create --base development` OR use GitHub UI |
| 6️⃣ **Cleanup** | After merge: `git checkout development && git pull && git branch -d feature/<name>` |

### Common Commands

**Git Workflow:**
```bash
# Sync latest development
git checkout development && git pull origin development

# Create feature branch
git checkout -b feature/fastapi-shell

# Commit with task reference
git add . && git commit -m "feat(backend): add FastAPI health check (D-1)"

# Push and create upstream tracking
git push -u origin feature/fastapi-shell

# Create PR via GitHub CLI
gh pr create --base development
```

**AutoRAG-Specific Commands:**
```bash
# Database migrations (Alembic)
alembic upgrade head                      # Apply all pending migrations
alembic downgrade base                    # Rollback to initial state (clean slate testing)
alembic revision --autogenerate           # Auto-generate migration from schema changes
alembic downgrade -1                      # Rollback last migration

# Local development
make setup      # Install uv, npm, Python dependencies
make stack      # Start PostgreSQL 16 + Redis 7 via Docker
make lint       # ruff + mypy + ESLint checks
make test       # pytest + Vitest unit + integration tests
make dev        # Start all services + servers in parallel

# Start dev servers individually
uv run uvicorn app.main:app --reload    # Backend FastAPI (localhost:8000)
npm run dev --workspace=autorag-client  # Frontend dashboard (localhost:3000)

# Verify services
docker compose ps                        # Check all running containers
curl http://localhost:8000/health        # FastAPI health check
curl http://localhost:3000               # Frontend health

# LangGraph operations (when implemented)
uv run pytest autorag-server/tests/test_graph.py  # Graph integration tests
uv run pytest -k "checkpoint"                      # Checkpoint recovery tests

# Supabase Vector operations
psql postgresql://...  # Connect to Supabase PostgreSQL
-- List vector tables:
SELECT tablename FROM pg_tables WHERE tablename LIKE 'autorag_%';
-- Check pgvector extension:
SELECT * FROM pg_extension WHERE extname = 'vector';
```

**Run all checks before pushing:**
```bash
make lint && make test && docker-compose ps
```

---

## 12. Troubleshooting

### ❌ Permission denied on push

**Fix**: Confirm write access. Use HTTPS + Personal Access Token (classic, repo scope) or SSH keys. Verify token has SSO auth.

### ❌ Rejected — non-fast-forward

```bash
git pull --rebase origin development
# Resolve conflicts if any
git rebase --continue
git push --force-with-lease
```

### ❌ Accidentally committed secrets

**IMMEDIATE ACTIONS:**
1. ✅ **Rotate the credential immediately** (API key, AWS access key, etc.)
2. ✅ **Notify tech lead** (Mahesh) and security lead
3. ✅ Follow org policy for history scrubbing
4. ✅ Never commit `.env` files — use AWS Secrets Manager + SSM Parameter Store

### ❌ Alembic migration conflicts (Team 1)

**Symptom**: Multiple branches created migrations with same version number; rebase fails

```bash
# Check migration history
alembic history

# If versions overlap:
# → Resolve conflict manually in migrations/ folder
# → Rename conflicting migration: 0003_*.py → 0004_*.py
# → Update migration down() references if needed
# → Test: alembic upgrade head && alembic downgrade base
```

**Prevention**: Sync `development` before creating new migrations

### ❌ Supabase Vector table naming mismatch (Team 6)

**Symptom**: Code references `autorag_pipeline1_v1` but table doesn't exist; vector search fails silently

**Fix**: Verify table naming follows frozen contract:
```
autorag_{pipeline_id}_{version}

# Good: autorag_pipe001_v1, autorag_pipe001_v2
# Bad: autorag_v1, vector_data_pipeline1, pipe001_vectors
```

**Check existing tables:**
```bash
psql postgresql://...  # Connect to Supabase PostgreSQL
SELECT tablename FROM pg_tables WHERE tablename LIKE 'autorag_%';
```

### ❌ LangGraph checkpoint corruption (Team 5)

**Symptom**: Resume-from-checkpoint fails; "GraphState mismatch" or "missing field" errors

**Fix**: Reset checkpoints (DEV ONLY, **never in production**):
```bash
# Delete checkpoint table (clears all in-flight state)
psql postgresql://... -c "TRUNCATE TABLE checkpoints;"

# Verify graph state version matches
python -c "from app.core.state import initial_state; print(initial_state())"
```

**Prevention**: Always include `graph_state_version` in checkpoint recovery logic (see `GRAPH_STATE.md` Rule 7.1)

### ❌ pgvector index conflicts after rebase (Team 1)

**Symptom**: After rebase, pgvector indexes fail to rebuild; "HNSW index corrupted"

**Fix**: Rebuild pgvector index:
```sql
-- Connect to Supabase PostgreSQL
REINDEX INDEX autorag_pipeline1_v1_embedding_idx;

-- Or rebuild all indexes on a table:
REINDEX TABLE autorag_pipeline1_v1;
```

**Prevention**: Don't rebase while database is running; restart `docker compose` after rebase of migrations

### ❌ Makefile targets not found

**Symptom**: `make setup` returns "No rule"; `make stack` doesn't exist

**Fix**: Verify Makefile exists at repo root:
```bash
ls -la Makefile     # Should exist and be readable
make --version      # Verify GNU make installed
make -n setup       # Dry run to see what would execute
```

**Note**: If Makefile missing, ask Mahesh (CLAUDE.md dependency)

---

## 13. Do's and Don'ts

### ✅ DO

- Pull latest `development` **before creating a new branch**
- Keep PRs focused — **one task per PR** (large refactors get their own PR)
- **Link PRs to task IDs** (`.claude/TASK_TRACKER.md` or GitHub issues)
- Open **draft PRs early** — invite eyeballs before sinking days into wrong direction
- **Run `make lint` + `make test` locally** before pushing
- Use **AWS SSO profiles** — never hardcode access keys in local dev

### ❌ DON'T

- ❌ Commit secrets, production keys, or `.env` files
- ❌ Push directly to `development`, `testing`, or `main`
- ❌ Open feature PRs against `main` or `testing`
- ❌ Force-push (`--force`) to shared long-lived branches — only use `--force-with-lease` on your own feature branches
- ❌ Bypass LangGraph retry logic with inline `try/except` — retries must be explicit graph edges
- ❌ Hard-code prompts in agent code — all templates live in `prompt_registry`
- ❌ Skip integration tests for LangGraph or RAG evaluation changes

---

## 🎓 Promotion Pipeline (At a Glance)

```
development ──PR──> testing ──PR──> main ──canary 10/50/100──> production
  (25 people)      (QA/UAT)       (final)        (monitor)
```

---

## 📊 Team Structure — All 25 Members

**25 people across 10 teams. Find your team, understand your phase, know who to ask.**

### Wave 1 Teams (Start After Phase C, ~1-Jun-2026)

| Team | Members (Count) | Lead | Responsibility | Typical Branches | Phase D Tasks | Skills Focus |
|------|---|---|---|---|---|---|
| **Team 1** | Rajnish Maurya, Ashish Singh, Santosh Biswal (3) | Ashish Singh | Backend Core, Database, Alembic | `feature/alembic-*`, `feature/fastapi-*` | D-1 to D-6 | Database design, PostgreSQL, migrations |
| **Team 2** | Rajesh S, Vanishree (2) | Rajesh S | Auth & Security, Supabase RLS | `feature/supabase-auth*`, `feature/rls-*` | D-2 to D-3 | Authentication, security validation, policy enforcement |
| **Team 5** | Vishal Prasad, Vikash Kumar, Mandar Aarondekar (3) | Vishal Prasad | LangGraph Orchestration, State Management | `feature/langgraph-*`, `feature/checkpoint-*` | D-7 to D-18 | Agent design, state machines, async workflows |
| **Team 10** | Bhavesh Patel, Saurabh Kumar, Mukesh Kumar (3) | Bhavesh Patel | DevOps, CI/CD, Deployment, Infrastructure | `infra/*`, `feature/deploy-*` | All phases | AWS, Terraform, Docker, ECS Fargate |

### Wave 2 Teams (Start After Wave 1 Core Complete, ~mid-Jun-2026)

| Team | Members (Count) | Lead | Responsibility | Typical Branches | Phase D Tasks | Skills Focus |
|------|---|---|---|---|---|---|
| **Team 3** | Ranjith Kumar V, Vansh, Aditya Boyapati (3) | Ranjith Kumar V | Frontend Dashboard, UI Components | `feature/dashboard-*`, `feature/components-*` | E-4 to E-6 | React, Next.js, TypeScript, Tailwind CSS |
| **Team 6** | Mrityunjay, Dorababu, Kaushlendra Gupta (3) | Mrityunjay | Retrieval System, Chunking Strategy | `feature/retrieval-*`, `feature/chunking-*` | D-10 to D-14 | Dense/hybrid search, semantic chunking |

### Wave 3 Teams (Start After Retrieval & Evaluation Stabilize, ~early-Jul-2026)

| Team | Members (Count) | Lead | Responsibility | Typical Branches | Phase D/E Tasks | Skills Focus |
|------|---|---|---|---|---|---|
| **Team 4** | Manju Yadav, Mandeep Sharma (2) | Manju Yadav | Pipeline Management UI, Configurator | `feature/pipeline-*`, `feature/wizard-*` | E-7 to E-12 | UI flows, state management |
| **Team 7** | Vikas Kumar (1, shared) | Vikas Kumar | Query Rewriting, Prompt Engineering | `feature/query-rewriter-*`, `feature/prompt-*` | D-9, shared | LLM integration, prompt design |
| **Team 8** | Raj K, Prdeepskumar3 (2) | Raj K | Evaluation, Reranking, RAGAS | `feature/evaluator-*`, `feature/rerank-*` | D-11 to D-14 | Metrics design, ranking algorithms |
| **Team 9** | Mayuesh, Abhinit Binod (2) | Mayuesh | Observability, Monitoring, Alerts | `observability/*`, `feature/metrics-*` | E-13 to E-15 | Prometheus, Grafana, SLOs |

### Leadership & Special Roles

| Role | Name(s) | Responsibility | Contact For |
|------|---------|---|---|
| **Project Lead** | Mahesh Kumar | Overall architecture, Phase gates, CLAUDE.md | Architecture decisions, blocking issues |
| **Technical Lead** | Bhavesh Patel | DevOps, deployment, infrastructure | Deployment, ECS, CI/CD, rollback |
| **Database Lead** | Ashish Singh (Team 1) | Alembic migrations, schema design | Database changes, PostgreSQL, migrations |
| **LangGraph Lead** | Vishal Prasad (Team 5) | Agent design, state machine reviews | Graph workflows, checkpoint design |
| **Backend Lead** | Mahesh Kumar | FastAPI architecture, API contracts | API design, endpoint reviews |
| **Frontend Lead** | Ranjith Kumar V (Team 3) | Dashboard UX, component library | UI/UX decisions, design system |

### Finding Your Team

**You are in Phase D (Core Implementation):**

1. **Look up your name** in the team rosters above
2. **Find your team number** (1, 2, 3, etc.)
3. **Check your Wave** — when do you start?
4. **Your Phase D tasks** — what's your scope? (see `.claude/TASK_TRACKER.md`)
5. **Your team lead** — who approves PRs?
6. **Your skills focus** — what's the primary domain?

### Git Workflow by Team

**All teams follow the same workflow**, but different teams have different reviewers:

| Team | PR Reviewer | Code Review Focus | Required Approvers |
|------|---|---|---|
| **Team 1** | Ashish Singh | Alembic migrations, schema, migrations backward-compatibility | Ashish + Mahesh |
| **Team 2** | Rajesh S | Auth, RLS policies, security validation | Rajesh + Mahesh |
| **Team 5** | Vishal Prasad | GraphState mutations, node design, retry edges | Vishal + Mahesh |
| **Team 10** | Bhavesh Patel | Terraform, Docker, ECS, CI/CD gates | Bhavesh + Mahesh |
| **Team 3** | Ranjith Kumar V | Component design, TypeScript, accessibility | Ranjith + lead |
| **Team 6** | Mrityunjay | Retrieval logic, chunking strategy | Mrityunjay + Vishal |
| **Team 4** | Manju Yadav | UI flows, state management | Manju + Ranjith |
| **Team 7** | Vikas Kumar | Prompt templates, LLM integration | Vikas + Vishal |
| **Team 8** | Raj K | Evaluation metrics, hallucination testing | Raj + Mahesh |
| **Team 9** | Mayuesh | Observability config, alert rules | Mayuesh + Bhavesh |

### Critical Contacts by Domain

| Domain | Primary | Secondary | Slack |
|--------|---------|-----------|-------|
| **Git/GitHub Workflow** | Mahesh Kumar, Bhavesh Patel | Your team lead | #engineering |
| **Architecture Decisions** | Mahesh Kumar | See `.claude/CLAUDE.md` Rule 00 | #architecture |
| **Database & Alembic** | Ashish Singh (Team 1) | Mahesh Kumar | #backend |
| **LangGraph & Agents** | Vishal Prasad (Team 5) | Vikash Kumar | #agents |
| **Authentication & Security** | Rajesh S (Team 2) | Mahesh Kumar | #security |
| **Frontend & Dashboard** | Ranjith Kumar V (Team 3) | — | #frontend |
| **Retrieval & Search** | Mrityunjay (Team 6) | — | #retrieval |
| **DevOps & Deployment** | Bhavesh Patel (Team 10) | Saurabh Kumar | #devops |
| **Observability & Monitoring** | Mayuesh (Team 9) | — | #observability |
| **Testing & Quality** | Vishal Prasad (Team 5) | Your team lead | #testing |
| **Urgent/Blocking** | Mahesh Kumar | Bhavesh Patel | #urgent or @Mahesh |

---

## 📞 Need Help?

- **Git/GitHub questions**: Slack #engineering or ask your team lead
- **Access issues**: Contact Mahesh Kumar or Bhavesh Patel
- **Technical blockers**: Check `.claude/MEMORY.md` for known issues
- **Hotfix production issue**: Page on-call immediately, then follow hotfix workflow

---

**Last Updated**: 30-May-2026 | **Version**: 1.0  
**For full governance**, see [.claude/CLAUDE.md]
