# 🤖 AutoRAG Architect — 9-Agent Autonomous RAG Loop

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Mentor**: Vikas Kumar | **Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v3.0 | **Status**: SOT Aligned | **Updated**: 25-May-2026 (infra complete)

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![LangGraph](https://img.shields.io/badge/LangGraph-0.1+-orange)
![Supabase](https://img.shields.io/badge/Supabase-Vector%20%2B%20DB%20%2B%20Storage-3ECF8E?logo=supabase)
![AWS ECS](https://img.shields.io/badge/AWS-ECS_Fargate-yellow?logo=amazon-aws)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=github-actions)

---

## 📋 Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [How It Works — The 9-Agent Loop](#2-how-it-works--the-9-agent-loop)
3. [Tech Stack](#3-tech-stack)
4. [Folder Structure](#4-folder-structure)
5. [Before You Start — Prerequisites](#5-before-you-start--prerequisites)
6. [Step-by-Step Setup Guide](#6-step-by-step-setup-guide)
7. [Running the Project](#7-running-the-project)
8. [Verify Everything Works](#8-verify-everything-works)
9. [Daily Developer Commands](#9-daily-developer-commands)
10. [API Endpoints](#10-api-endpoints)
11. [Deployment & Quality Gates](#11-deployment--quality-gates)
12. [CI/CD Pipeline](#12-cicd-pipeline)
13. [Environment Guide](#13-environment-guide)
14. [Automation Wired In This Project](#14-automation-wired-in-this-project)
15. [Key Governance Files](#15-key-governance-files)
16. [Troubleshooting](#16-troubleshooting)

---

## 1. What Is This Project?

**AutoRAG Architect** is a platform that automatically builds, tests, fixes, and deploys AI-powered document search systems (called RAG pipelines).

### The Problem It Solves

When you build a RAG system (a system that lets AI answer questions from your documents), you normally spend weeks manually tweaking settings to make it accurate. AutoRAG Architect **automates that entire process** using 9 AI agents that work in a loop.

### In Plain English

> You upload documents → the system builds a search pipeline → tests how good it is → finds what's wrong → improves it → deploys it automatically. No manual tuning required.

### What It Is NOT

| ❌ Not This | ✅ It Is This |
|------------|--------------|
| A general chatbot | An autonomous RAG pipeline builder |
| A no-code tool | A production engineering platform |
| A vector database UI | A self-improving AI evaluation system |
| A replacement for MLflow | A system that uses MLflow for experiment tracking |

---

## 2. How It Works — The 9-Agent Loop

The system has **9 specialised AI agents** that run in sequence, forming a closed improvement loop:

```
  📄 Documents In
       ↓
  ┌─────────────┐    ┌───────────────┐    ┌─────────┐    ┌──────────────────┐
  │ 1. Ingest   │ →  │ 2. Rewriter   │ →  │3. Build │ →  │ 4. Compressor    │
  │ Upload docs │    │ Fix queries   │    │ Embed + │    │ Trim to fit LLM  │
  │ Mask PII    │    │ for clarity   │    │ Index   │    │ token budget     │
  └─────────────┘    └───────────────┘    └─────────┘    └──────────────────┘
                                                                   ↓
  ┌─────────┐    ┌──────────┐    ┌───────────┐    ┌──────────┐  ┌───────────┐
  │9. Deploy│ ←  │8. Improve│ ←  │7. Diagnose│ ←  │6. Observe│← │5. Evaluate│
  │Blue/Green   │ Tune      │    │ Find root │    │ Monitor  │  │ Score the │
  │ECS deploy│  │ settings  │    │ cause     │    │ quality  │  │ pipeline  │
  └─────────┘    └──────────┘    └───────────┘    └──────────┘  └───────────┘
                                                                  ✅ if Score ≥ 0.85
```

**The loop never stops.** After deployment, the Observer keeps watching. If quality drops, Diagnoser + Improver kick in automatically.

---

## 3. Tech Stack

### Core Platform

| What | Technology | Why |
|------|-----------|-----|
| **Backend API** | Python 3.11 + FastAPI + Uvicorn | Fast async API, full type safety |
| **Agent Brain** | LangGraph + Redis | State-machine agents + async task queue |
| **Frontend** | Next.js 14 + TypeScript + Tailwind CSS | Dark-mode dashboard, server components |
| **IDE Extension** | VS Code Extension (TypeScript) | Developer productivity tool |

### Data & Storage (All-in-One via Supabase)

| What | Technology | Replaces |
|------|-----------|---------|
| **Relational DB** | Supabase PostgreSQL | AWS RDS |
| **Vector Search** | Supabase Vector (pgvector) | Qdrant |
| **File Storage** | Supabase Storage | Amazon S3 |

> **Why Supabase?** One platform, one connection, one SDK. Eliminates three separate AWS services. See [ADR-005](.claude/adr/005-supabase.md).

### AI Models

| What | Technology | Notes |
|------|-----------|-------|
| **Primary LLM** | Gemini Flash 3.5 | Main reasoning engine |
| **LLM Fallback 1** | KiMi K2.6 | Auto-switches if Gemini fails |
| **LLM Fallback 2** | Gemini 3.5 | Last resort |
| **Embeddings** | Gemini Embedding 2 | Converts text to vectors |
| **Reranking** | Cohere Rerank v3 → BGE-Reranker | Improves search results |
| **PII Masking** | Custom PII Functions | Strips personal data before any LLM call |

### Infrastructure & Ops

| What | Technology |
|------|-----------|
| Cloud | AWS ECS Fargate, ECR, ALB, WAF, Secrets Manager |
| Infrastructure as Code | Terraform |
| Monitoring | Prometheus + Grafana |
| Experiment Tracking | MLflow |
| Notifications | SendGrid + WhatsApp (Wati/Twilio) + WebRTC |
| API Testing | Postman |
| CI/CD | GitHub Actions (8-stage pipeline) |

### Dev Tooling

| Tool | Used For | What It Does |
|------|---------|-------------|
| **Ruff** | Python | Lints + formats Python code (replaces Black + Flake8 + isort) |
| **mypy** | Python | Checks Python types are correct — strict mode |
| **pytest** | Python | Runs backend unit + integration tests |
| **ESLint** | TypeScript | Lints frontend TypeScript/TSX code |
| **Prettier** | TS + JSON + MD | Formats frontend files consistently |
| **TypeScript** | Frontend | Strict type checking — no `any` types allowed |
| **Turborepo** | Monorepo | Runs builds/lints across workspaces in parallel |
| **Alembic** | Database | Manages PostgreSQL schema migrations |
| **Playwright** | E2E Tests | Tests the full 14-endpoint API flow |
| **pre-commit** | Git | Runs lint + drift check before every `git commit` |

---

## 4. Folder Structure

```
PROJECT-6-AutoRAG-Architect/        ← repo root
│
├── 📁 .claude/                     ← AI ENGINEERING OPERATING SYSTEM
│   ├── CLAUDE.md                   ← Master rules (AI agents read this first)
│   ├── PLAN.md                     ← 7-week roadmap + 29-person team plan
│   ├── TASKS.md                    ← Sprint tasks with acceptance criteria
│   ├── MEMORY.md                   ← Frozen contracts + lessons learned
│   ├── adr/                        ← Why we made key technology decisions
│   ├── rules/                      ← 17 numbered coding standards
│   ├── specs/                      ← Deep technical specifications
│   │   └── agents/                 ← Interface contracts for each of the 9 agents
│   ├── prompts/                    ← Prompts for code review, debug, refactor
│   ├── hooks/                      ← Auto-lint + auto-memory after every edit
│   └── skills/                     ← Reusable task playbooks
│
├── 📁 .github/
│   └── workflows/
│       ├── lint.yml                ← Stage 1–3: ruff + mypy + ESLint (every push/PR)
│       ├── test.yml                ← Stage 2–3: pytest backend + Vitest frontend
│       ├── security.yml            ← gitleaks + bandit SAST + pip-audit + npm audit (daily + every push)
│       ├── deploy.yml              ← Stages 4–8: Docker → ECR → ECS staging → smoke → prod
│       └── infra.yml               ← Terraform fmt + validate + plan (infra/** changes only)
│
├── 📁 backend/                     ← PYTHON FASTAPI + LANGGRAPH
│   ├── app/
│   │   ├── main.py                 ← FastAPI entry point
│   │   ├── routes/                 ← 14 API endpoint handlers (thin — no logic here)
│   │   ├── services/               ← All business logic lives here
│   │   ├── repositories/           ← All database access lives here
│   │   └── agents/                 ← 9 LangGraph agent node functions
│   ├── tests/
│   │   └── fixtures/
│   │       └── adversarial_qa.json ← 10-question hallucination benchmark (sealed)
│   ├── requirements.txt            ← Runtime Python packages
│   ├── requirements-dev.txt        ← Dev + test packages (ruff, mypy, pytest)
│   └── pyproject.toml              ← Config for ruff, mypy, pytest
│
├── 📁 frontend/                    ← NEXT.JS 14 DASHBOARD
│   ├── app/                        ← App Router pages
│   ├── components/                 ← Reusable UI components (shadcn/ui)
│   ├── features/                   ← Feature modules (pipeline, eval, deploy)
│   ├── hooks/                      ← Custom React hooks
│   ├── services/                   ← API client functions
│   └── package.json
│
├── 📁 infra/                       ← TERRAFORM (AWS INFRASTRUCTURE)
│   ├── bootstrap/                  ← One-time setup: Secrets Manager + provider versions
│   ├── environments/               ← dev.tfvars.example + staging.tfvars.example
│   ├── ci/                         ← Blue/Green ECS deploy reference config
│   └── modules/                    ← VPC · ECS Fargate · ECR · ALB · IAM Core
│                                      rds/ and s3_buckets/ are legacy stubs (replaced by Supabase)
│
├── 📁 architecture/                ← HUMAN-READABLE ARCHITECTURE ENTRY POINT (links into .claude/)
│   ├── README.md                   ← Navigation index for leads + reviewers
│   └── adr-index.md                ← All 5 ADRs summarized with decision + rationale
│
├── 📁 security/                    ← SECURITY SCANNING CONFIGS
│   ├── README.md                   ← Tool guide + local run commands
│   ├── .gitleaks.toml              ← Secret scanning (Supabase keys, AWS creds, private keys)
│   ├── bandit.yaml                 ← Python SAST (eval, exec, SQL injection, hardcoded passwords)
│   └── dependency-policy.md        ← Package addition rules (CVE thresholds, approved licenses)
│
├── 📁 vscode-extension/            ← VS CODE DEVELOPER EXTENSION
├── 📁 scripts/                     ← Setup + utility scripts
│   ├── dev-setup.sh                ← First-time setup (Mac/Linux)
│   ├── dev-setup.ps1               ← First-time setup (Windows)
│   ├── check-stack-sync.sh         ← Drift checker — finds stale tech refs
│   └── check-stack-sync.ps1        ← Same for Windows
├── 📁 project_docs/                ← PRD, Architecture, HLD, LLD documents
├── 📁 mydocs/                      ← Team onboarding guides + presentations
│
├── 📄 README.md                    ← You are here
├── 📄 PROJECT_TREE.md              ← Full annotated file tree
├── 📄 docker-compose.yml           ← Local: PostgreSQL + Redis
├── 📄 Makefile                     ← Shortcuts: make lint / test / format
├── 📄 package.json                 ← npm workspace root
├── 📄 turbo.json                   ← Turborepo pipeline config
├── 📄 .prettierrc                  ← Prettier formatting rules
├── 📄 .gitignore                   ← Blocks .env, node_modules, __pycache__
├── 📄 .gitattributes               ← Line-ending normalization
└── 📄 .pre-commit-config.yaml      ← Git pre-commit hooks (lint + drift check)
```

---

## 5. Before You Start — Prerequisites

You need these tools installed on your machine **before** setting up the project.

### Required Tools

| Tool | Minimum Version | Check Command | Download |
|------|----------------|---------------|---------|
| **Python** | 3.11+ | `python --version` | [python.org](https://python.org) |
| **uv** | latest | `uv --version` | [docs.astral.sh/uv](https://docs.astral.sh/uv) |
| **Node.js** | 20+ | `node --version` | [nodejs.org](https://nodejs.org) |
| **npm** | 10+ | `npm --version` | Comes with Node.js |
| **Docker Desktop** | latest | `docker --version` | [docker.com](https://docker.com) |
| **Git** | 2.40+ | `git --version` | [git-scm.com](https://git-scm.com) |

### You Also Need Accounts At

| Service | What For | Cost |
|---------|---------|------|
| [Supabase](https://supabase.com) | Database + Vector + File Storage | Free tier available |
| [Google AI Studio](https://aistudio.google.com) | Gemini API key | Free tier available |
| [Cohere](https://cohere.com) | Reranking API key | Free trial available |

### Verify Your Setup

Run these in your terminal to confirm everything is installed:

```bash
python --version    # should say: Python 3.11.x
uv --version        # should say: uv 0.x.x
node --version      # should say: v20.x.x or higher
npm --version       # should say: 10.x.x or higher
docker --version    # should say: Docker version 24.x or higher
git --version       # should say: git version 2.40.x or higher
```

> ⚠️ If any command fails, install that tool first before continuing.

---

## 6. Step-by-Step Setup Guide

Follow these steps **in order**. Don't skip any.

### Step 1 — Get the Code

```bash
git clone https://github.com/your-org/autorag-architect.git
cd autorag-architect
```

> 💡 If you're a team member who already has access, you may be cloning from the internal repo URL shared by your team lead.

---

### Step 2 — Create Your Environment File

```bash
# Mac / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Now open the `.env` file in your editor and fill in the values:

```env
# ── AI Providers ─────────────────────────────────────────────
GEMINI_API_KEY=your-gemini-api-key-here
KIMI_API_KEY=your-kimi-api-key-here
COHERE_API_KEY=your-cohere-api-key-here

# ── Supabase (Database + Vector Search + File Storage) ───────
# Get these from: https://supabase.com → your project → Settings → API
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-or-service-role-key
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project-id.supabase.co:5432/postgres

# ── Local Database (Docker — only for local development) ─────
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autorag

# ── Cache & Task Queue ────────────────────────────────────────
REDIS_URL=redis://localhost:6379

# ── Safety Flags ─────────────────────────────────────────────
PII_MASKING_ENABLED=false       # Keep false for local dev
UNIFIED_SCORE_GATE=0.70         # 0.85 required for staging/production

# ── Optional (not needed for local dev) ──────────────────────
SENDGRID_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
WATI_API_KEY=
MLFLOW_TRACKING_URI=http://localhost:5000
```

> 🔑 **Where do I get the Supabase values?**
> 1. Go to [supabase.com](https://supabase.com) and create a free project
> 2. Go to **Project Settings → API**
> 3. Copy the **Project URL** (that's your `SUPABASE_URL`)
> 4. Copy the **`anon` public key** (that's your `SUPABASE_KEY`)
> 5. Go to **Project Settings → Database** → copy the connection string (that's `SUPABASE_DB_URL`)

---

### Step 3 — Start Local Infrastructure

This starts PostgreSQL and Redis on your machine using Docker:

```bash
docker compose up -d
```

Check they started successfully:

```bash
docker compose ps
```

You should see something like:

```
NAME              STATUS
autorag-postgres  running (healthy)
autorag-redis     running (healthy)
```

> ⚠️ If you see errors, make sure Docker Desktop is **running** on your machine first.

---

### Step 4 — Install Backend Dependencies (Python)

```bash
uv sync --all-groups
```

This uses **uv** (the project's Python package manager) to install FastAPI, LangGraph, Supabase SDK, ruff, mypy, pytest, and all other backend packages into an auto-managed virtual environment.

> 💡 **uv** handles the virtual environment for you — no `python -m venv` needed.
> If you don't have uv yet:
> ```bash
> # Mac / Linux
> curl -LsSf https://astral.sh/uv/install.sh | sh
>
> # Windows (PowerShell)
> powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
> ```

---

### Step 5 — Install Frontend Dependencies (Node.js)

Run this from the **repo root** (not inside `frontend/`):

```bash
npm install
```

This installs all packages for **both** the frontend dashboard and VS Code extension at once (npm workspaces handles this).

---

### Step 6 — Run Database Migrations

This creates all the database tables in your local PostgreSQL:

```bash
cd backend && alembic upgrade head
```

> You should see output like: `Running upgrade ... -> abc123, create pipelines table`

---

### Step 7 — Install Pre-commit Hooks (Optional but Recommended)

This makes your git commits automatically check for code quality issues:

```bash
uv run pre-commit install
```

After this, every `git commit` will automatically:
- Run ruff (Python linting)
- Check for stale technology references
- Check for merge conflicts and private keys

---

## 7. Running the Project

Open **3 separate terminal windows** and run one command in each:

### Terminal 1 — Local Infrastructure

```bash
docker compose up -d
```

> Run this once. Keep Docker running in the background.

---

### Terminal 2 — Backend API (Python)

```bash
cd backend
uv run uvicorn app.main:app --reload
```

You should see:

```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Application startup complete.
```

---

### Terminal 3 — Frontend Dashboard (Next.js)

```bash
npm run dev --workspace=frontend
```

You should see:

```
▲ Next.js 14.x.x
- Local: http://localhost:3000
- Ready in 2.1s
```

---

## 8. Verify Everything Works

Once all three terminals are running, open these URLs in your browser:

| URL | What You Should See | Status |
|-----|---------------------|--------|
| [http://localhost:3000](http://localhost:3000) | AutoRAG dashboard UI | ✅ Frontend working |
| [http://localhost:8000/health](http://localhost:8000/health) | `{"status": "ok"}` | ✅ Backend working |
| [http://localhost:8000/docs](http://localhost:8000/docs) | Swagger API documentation | ✅ API docs working |
| [https://app.supabase.com](https://app.supabase.com) | Your project dashboard | ✅ Supabase connected |

> 🎉 If all four open correctly, your setup is complete!

---

## 9. Daily Developer Commands

These are the commands you'll use every day while working on this project.

### Code Quality

```bash
make lint          # Check Python + TypeScript for errors
make format        # Auto-fix formatting in Python + TypeScript
make typecheck     # Check Python types (mypy) + TypeScript types (tsc)
make sync-check    # Check for stale tech references (Qdrant, Presidio, etc.)
```

### Testing

```bash
make test          # Run all backend tests (pytest)
```

### Working with Individual Parts

```bash
# ── Backend (Python) ─────────────────────────────
uv run ruff check backend/app       # lint only
uv run ruff format backend/         # format only
uv run mypy backend/app             # type check only
uv run pytest -q                    # run tests

# ── Frontend (TypeScript) ────────────────────────
npm run lint --workspace=frontend       # ESLint
npm run format --workspace=frontend     # Prettier
npm run typecheck --workspace=frontend  # tsc
npm run build --workspace=frontend      # production build

# ── Database Migrations ──────────────────────────
cd backend && alembic upgrade head      # apply new migrations
cd backend && alembic downgrade base    # roll back all (careful!)
cd backend && alembic revision --autogenerate -m "your change"  # create new migration

# ── Infrastructure ───────────────────────────────
docker compose up -d        # start PostgreSQL + Redis
docker compose down         # stop everything
docker compose ps           # check status
docker compose logs -f      # see logs
```

### Git Workflow

```bash
git checkout -b feature/your-feature-name   # create a feature branch
git add .
git commit -m "feat: describe your change"  # pre-commit hooks run automatically
git push origin feature/your-feature-name
# then open a Pull Request to 'development' branch (NOT main)
```

> ⚠️ **Never push directly to `main`**. All code goes through `development` first.

---

## 10. API Endpoints

The backend exposes **14 core REST endpoints**. All responses use this standard format:

```json
{
  "status": "success",
  "data": { ... },
  "error": null,
  "request_id": "uuid-here"
}
```

All requests must include the header: `X-Trace-ID: your-trace-id`

| # | Method | Endpoint | What It Does |
|---|--------|----------|-------------|
| 1 | `POST` | `/api/v1/configurator` | 6-step wizard → creates pipeline YAML config |
| 2 | `POST` | `/api/v1/ingest` | Upload docs → OCR → PII mask → chunk → index |
| 3 | `POST` | `/api/v1/pipelines` | Create or version a RAG pipeline |
| 4 | `POST` | `/api/v1/evaluate` | Run 3-layer evaluation (Unified + RAGAS + Adversarial) |
| 5 | `GET` | `/api/v1/score/{run_id}` | Get evaluation results + failure breakdown |
| 6 | `POST` | `/api/v1/diagnose` | Classify failure into one of 5 root-cause types |
| 7 | `POST` | `/api/v1/improve` | Generate 3+ better hyperparameter variants |
| 8 | `POST` | `/api/v1/approve` | Submit approval decision (auto or human) |
| 9 | `POST` | `/api/v1/deploy/{run_id}` | Blue/Green deploy to AWS ECS Fargate |
| 10 | `POST` | `/api/v1/rollback` | Revert to previous ECS task version |
| 11 | `GET` | `/api/v1/query` | Query the live RAG pipeline |
| 12 | `GET` | `/api/v1/experiments` | List all runs + score history |
| 13 | `GET` | `/api/v1/audit-log` | Read-only audit trail (INSERT-only — never modified) |
| 14 | `GET` | `/api/v1/jobs/{job_id}` | Poll status of a long-running LangGraph job |

> 📬 **Postman collections** for all 14 endpoints are in `project_docs/` — import them to test the API interactively.

---

## 11. Deployment & Quality Gates

### The Unified Score — How Deployment Decisions Are Made

Before any pipeline can be deployed, it must pass a quality gate:

```
Unified Score = (0.25 × Recall@5)
              + (0.35 × Answer Quality)
              + (0.25 × Faithfulness)
              − (0.10 × Latency Penalty)
              − (0.05 × Cost Penalty)
```

| Score | Decision | What Happens |
|-------|---------|-------------|
| **≥ 0.85** | ✅ Auto-deploy | Pipeline automatically promoted to production |
| **0.70 – 0.84** | ⏳ Human approval needed | Mahesh / Bhavesh notified via SendGrid + WhatsApp to approve or reject |
| **< 0.70** | 🚫 Hard block | Deployment blocked — Diagnoser + Improver loop triggered |

> 🔴 **Hard rule**: If `Faithfulness < 0.5`, deployment is **always blocked** regardless of the total score. This prevents hallucinations from reaching production.

### What Happens After Deployment

The system monitors the live pipeline for 10 minutes. If any of these thresholds are breached, it **automatically rolls back**:

- Error rate > 1%
- 95th percentile response time > 3 seconds
- Unified Score drops > 0.10

---

## 12. CI/CD Pipeline

Every `git push` triggers an 8-stage automated pipeline:

```
Push to GitHub
      ↓
Stage 1: Lint          → ruff + mypy + ESLint + Prettier + TypeScript check
      ↓ (must pass)
Stage 2: Unit Tests    → pytest (backend) + Vitest (frontend)
      ↓ (must pass)
Stage 3: Integration   → Real Supabase DB + Vector + Redis tests
      ↓ (must pass, push only)
Stage 4: Docker Build  → Build backend + frontend images → push to AWS ECR
      ↓ (testing/main branch only)
Stage 5: ECS Staging   → Deploy to staging environment
      ↓
Stage 6: Smoke Test    → /health check + API endpoint check on staging
      ↓ (must pass)
Stage 7: Approval Gate → Named reviewer must approve in GitHub
      ↓ (main branch only)
Stage 8: Production    → Blue/Green deploy to live ECS environment
```

> 💡 **Which branch goes where?**
> - `development` → runs Stages 1–3 (lint + test only)
> - `testing` → runs Stages 1–6 (includes staging deploy + smoke test)
> - `main` → runs all 8 stages including production deploy

---

## 13. Environment Guide

| Environment | When to Use | Database | LLM | PII Masking |
|-------------|------------|---------|-----|------------|
| **local** | Your laptop, daily dev | PostgreSQL (Docker) | Gemini 3.5 | Optional |
| **dev** | Shared team integration | Supabase PostgreSQL (dev) | Gemini API (real) | Required |
| **staging** | Pre-production testing | Supabase PostgreSQL (staging) | Gemini API (real) | Required |
| **production** | Live system | Supabase PostgreSQL (production) | Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 | Required |

> 🔒 **Important rules:**
> - Never use real customer data in `local` or `dev`
> - Never commit `.env` files
> - Production secrets live in AWS Secrets Manager — never in code

---

## 14. Automation Wired In This Project

Here's what runs **automatically** without you doing anything:

| Trigger | What Fires | What It Does |
|---------|-----------|-------------|
| You edit a file in Claude Code | `lint-on-edit.ps1` | Auto-lints and formats the changed file |
| You edit a file in Claude Code | `auto-memory-log.ps1` | Logs the change to `.claude/SESSION_LOG.md` |
| You run `git commit` | `check-stack-sync.sh` | Blocks commit if stale tech refs found (Qdrant, Presidio, etc.) |
| You run `git commit` | `ruff` pre-commit hook | Auto-fixes Python lint errors |
| You run `git commit` | `pre-commit-hooks` | Checks YAML, JSON, merge conflicts, private keys |
| You push to GitHub | GitHub Actions (8 stages) | Full lint → test → build → deploy gate |

### To Activate Pre-commit Hooks (One-Time Per Developer)

```bash
uv run pre-commit install
```

After this, every `git commit` automatically runs code quality checks.

### To Run the Stack Drift Check Manually

```bash
make sync-check
# or:
bash scripts/check-stack-sync.sh
```

This scans all files for banned old-stack terms (`Qdrant`, `Presidio`, `GPT-4o`, `pnpm`, etc.) and reports any found outside of the intentionally preserved historical documents.

---

## 15. Key Governance Files

This project uses a `.claude/` folder as an **AI Engineering Operating System**. AI coding agents (Claude Code, GitHub Copilot) read these files before generating any code.

| File | What It Is | When to Read It |
|------|-----------|----------------|
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Master rules — 17 coding standards, forbidden patterns, definitions of done | **Before writing any code** |
| [.claude/PLAN.md](.claude/PLAN.md) | 7-week roadmap, team assignments, phase goals | At start of each week |
| [.claude/TASKS.md](.claude/TASKS.md) | Sprint task board — your task IDs, acceptance criteria, status | Every day |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Frozen contracts, lessons learned, anti-patterns | When something feels unclear |
| [.claude/specs/stack.md](.claude/specs/stack.md) | Complete tech stack with exact versions | When adding dependencies |
| [.claude/specs/database.md](.claude/specs/database.md) | Database schema, table names, naming conventions | Before any DB work |
| [.claude/specs/agents/](.claude/specs/agents/) | Interface contracts for each of the 9 agents | When building agent nodes |
| [.claude/adr/](.claude/adr/) | Why major technology decisions were made | When you wonder "why are we using X?" |
| [.claude/rules/coding-standards.md](.claude/rules/coding-standards.md) | Full 17-rule enforcement detail | Code review reference |
| [architecture/README.md](architecture/README.md) | Human-readable architecture index (links into .claude/specs/) | Reviewing system design |
| [security/README.md](security/README.md) | Security scanning tools + local run commands | Before any security work |

### Source of Truth Hierarchy

When files conflict, this order wins:

```
CLAUDE.md  >  adr/  >  rules/  >  specs/  >  docs/  >  PRD docs
```

---

## 16. Troubleshooting

### 🔴 `docker compose up -d` fails

**Cause**: Docker Desktop is not running.
**Fix**: Open Docker Desktop app on your machine, wait for it to start, then retry.

---

### 🔴 `npm install` fails with "No workspaces found"

**Cause**: Running `npm install` from inside `frontend/` instead of repo root.
**Fix**: Go back to the repo root and run `npm install` there.

```bash
cd ..  # go up until you're at PROJECT-6-AutoRAG-Architect/
npm install
```

---

### ✅ I see a `node_modules/` folder at the repo root — is that normal?

**Yes — this is correct and expected.** When you run `npm install` from the repo root, npm creates **one shared `node_modules/` folder** that serves both the `frontend/` and `vscode-extension/` workspaces. This is how npm workspaces hoisting works — it avoids duplicate packages. It is blocked by `.gitignore` and will never be committed to git.

---

### 🔴 `uvicorn: command not found`

**Cause**: Python packages not installed, or uv not used to run the command.
**Fix**:
```bash
uv sync --all-groups
# Then retry:
cd backend && uv run uvicorn app.main:app --reload
```

---

### 🔴 Backend starts but crashes with "SUPABASE_URL not set"

**Cause**: `.env` file is missing or has placeholder values.
**Fix**: Open `.env` and make sure `SUPABASE_URL`, `SUPABASE_KEY`, and `SUPABASE_DB_URL` have real values from your Supabase project.

---

### 🔴 `alembic upgrade head` fails

**Cause**: Docker PostgreSQL is not running, or `DATABASE_URL` in `.env` is wrong.
**Fix**:
```bash
docker compose ps          # check postgres is "running (healthy)"
docker compose up -d       # start it if not running
```

---

### 🔴 `make lint` fails with mypy or ruff errors

**Cause**: Your code has type errors or style issues.
**Fix**: Run `make format` first (auto-fixes most issues), then run `make lint` again. Fix any remaining errors manually.

---

### 🔴 Pre-commit hook blocks your commit

**Cause**: `check-stack-sync.sh` found a banned term (Qdrant, Presidio, GPT-4o, pnpm, etc.)
**Fix**: Replace the stale term with the v3.0 equivalent, then commit again.

| Old Term | Replace With |
|---------|-------------|
| `Qdrant` | `Supabase Vector (pgvector)` |
| `Presidio` | `Custom PII Detection & Masking Functions` |
| `GPT-4o` | `KiMi K2.6` |
| `Ollama` | `Gemini 3.5` |
| `pnpm` | `npm` |

---

## 📞 Getting Help

| Who | For What |
|-----|---------|
| **Mahesh Kumar** (Project Lead) | Architecture decisions, deployment approvals |
| **Bhavesh Patel** (Project Lead) | Task assignments, sprint planning |
| **Vikas Kumar** (Mentor) | Technical guidance, code review |
| **Team Slack / WhatsApp** | Day-to-day questions |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Rules, patterns, governance |
| [.claude/TASKS.md](.claude/TASKS.md) | Your current task and acceptance criteria |

---

---

## 🏗️ Infrastructure Status

| Module | Status | Purpose |
|--------|--------|---------|
| `infra/bootstrap/` | ✅ Complete | AWS Secrets Manager for Supabase + AI API keys |
| `infra/modules/vpc/` | ✅ Complete | VPC, subnets, NAT gateway, route tables |
| `infra/modules/ecr/` | ✅ Complete | ECR image repositories (backend + worker) |
| `infra/modules/alb/` | ✅ Complete | Application Load Balancer + HTTPS support |
| `infra/modules/iam_core/` | ✅ Complete | ECS task execution + task IAM roles |
| `infra/modules/ecs_fargate/` | ✅ Complete | ECS cluster, task definitions, Fargate services |
| `infra/modules/rds/` | ⚠️ Legacy stub | Replaced by Supabase PostgreSQL (see ADR-005) |
| `infra/modules/s3_buckets/` | ⚠️ Legacy stub | Replaced by Supabase Storage (see ADR-005) |
| `infra/environments/` | ✅ Complete | `dev.tfvars.example` + `staging.tfvars.example` |

**To provision the dev environment:**
```bash
cd infra/bootstrap
cp terraform.tfvars.example terraform.tfvars   # fill in real values
terraform init
terraform plan -var-file=../environments/dev.tfvars
terraform apply -var-file=../environments/dev.tfvars
```

---

*This README is the first file any new team member should read. It is kept up to date with every project change. Last updated: 26-May-2026.*
