# AutoRAG Architect — Team Onboarding & Governance Guide

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar | **Project Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v3.0 SOT Aligned

> This document is for all 29 team members. Read it before writing any code.
> It explains how this project is governed, how the AI engineering system works,
> and what boilerplate code was set up so you can build on top of it confidently.

---

## Part 1 — What Is AutoRAG Architect?

AutoRAG Architect is a **closed-loop autonomous platform** that builds, evaluates, observes, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention.

### The Problem It Solves

RAG systems today require weeks of manual hyperparameter tuning across 5 independent technical layers. When they degrade in production, there is no automated detection, no root cause analysis, and no safe rollback. AutoRAG replaces that entire manual process with a self-improving autonomous loop.

### 5 Core Modules

| Module | What It Does |
|--------|-------------|
| Pipeline Configurator | 6-step UI wizard to define pipeline parameters |
| 9-Agent LangGraph Loop | Autonomous pipeline building, evaluation, and improvement |
| 3-Layer Evaluation | Unified Score + RAGAS metrics + Adversarial Q&A gate |
| ECS Fargate Infrastructure | Serverless production deployment with auto-rollback |
| Audit Log | Immutable INSERT-ONLY event tracking for compliance |

### The 9 Agents

| # | Agent | What It Does |
|---|-------|-------------|
| 1 | Ingestion | Chunks documents, masks PII, uploads to S3 and Supabase Vector (pgvector) |
| 2 | Query Rewriter | Rewrites vague or ambiguous user queries |
| 3 | Builder | Embeds text and indexes into Supabase Vector (pgvector) vector collections |
| 4 | Context Compressor | Reduces retrieved context to fit LLM token budget |
| 5 | Evaluator | Computes Unified Score, RAGAS metrics, and Adversarial pass/fail |
| 6 | Observer | Monitors production latency, cost, and quality continuously |
| 7 | Diagnoser | Classifies failure into one of 5 types |
| 8 | Improver | Generates better hyperparameter variants automatically |
| 9 | Deployer | Executes Blue/Green ECS deploy with 10-minute canary window |

### Success Targets

| Metric | Target |
|--------|--------|
| Unified Score | >= 0.85 for auto-deploy |
| Faithfulness | >= 0.80 (< 0.50 = hard block) |
| Adversarial Pass Rate | 100% — zero hallucinations tolerated |
| Pipeline Build Time | < 5 minutes per 1,000 docs |
| Query p95 Latency | < 3 seconds |

---

## Part 2 — The `.claude/` Governance System

### What It Is

The `.claude/` folder is the **AI Engineering Operating System** for AutoRAG. Every AI coding agent — Claude Code, GitHub Copilot, and any other assistant — reads this folder before writing a single line of code.

Think of it as the brain of the project. It contains the rules, the roadmap, the task board, and the institutional memory — all in one place, all version-controlled, all machine-readable.

### Why It Exists

Without this system:
- Every developer interprets requirements differently
- AI assistants generate code that violates architecture rules
- Decisions made in Week 1 get forgotten by Week 4
- New team members spend days understanding the project

With this system:
- Every file edit is checked against 17 coding rules automatically
- Every AI suggestion respects the architecture
- Decisions are recorded and enforced forever
- New team members can be productive in hours

### The Authority Chain

```
CLAUDE.md              ← The constitution — highest authority
    │
    ▼
PLAN.md                ← The strategy — 7-week roadmap + team allocations
    │
    ▼
TASKS.md               ← The execution board — task IDs, owners, blockers
    │
    ▼
TEAM_EXECUTION_MAP.md  ← The daily reference — per-team view of tasks
    │
    ▼
specs/                 ← Technical depth — one spec per component
    │
    ▼
rules/                 ← 17 coding rules — enforced on every edit
    │
    ▼
adr/                   ← Why we chose what we chose
```

When two files conflict, the one higher in the chain wins. CLAUDE.md always wins.

---

## Part 3 — Each Governance File Explained

### CLAUDE.md — The Constitution

**What it is:** The master governance contract. Every AI agent reads this first.

**What it contains:**
- Project overview and 9-agent loop definitions
- Architecture diagram and technology stack
- 17 non-negotiable coding rules (Rule 00 through Rule 99)
- Forbidden patterns — 10 things that can never be done regardless of urgency
- Definition of Done for tasks and features
- Deployment gate: Unified Score >= 0.85
- Security and compliance requirements

**When to read it:** Before implementing any new feature. Before opening a PR.

**Key rule:** If your code violates CLAUDE.md, the PR does not merge — period.

---

### PLAN.md — The Strategy

**What it is:** The 7-week phased roadmap with team allocations.

**What it contains:**
- 10 phases (P1 through P10) and what each delivers
- Which teams own which phases
- Three strategic pillars: Foundation → RAG Runtime → Production Hardening
- Week-by-week sprint targets

**When to read it:** When you need to understand *why* your task exists and where it fits in the bigger picture.

---

### TASKS.md — The Execution Board

**What it is:** The canonical task list. Every piece of work in this project has a task ID here.

**What it contains:**
- Task IDs (P1-1, P3-2, P5-4 etc.) with team owners and leads
- Status: ✅ Completed / ❌ Pending / 🚧 Blocked
- Priority: 🔴 Critical / 🟠 High / 🟡 Medium
- Deliverables — exactly what each task must produce
- Acceptance criteria — exactly how to verify the task is done
- Dependencies — which tasks must finish before yours can start
- Active blockers (BLK-001 to BLK-005) — what is holding things up right now

**When to read it:** Every morning. Find your task ID, read its acceptance criteria, check if your dependencies are resolved.

**The golden rule:** When you finish a task, change its status from ❌ to ✅ in TASKS.md. This is how downstream teams know they are unblocked.

---

### TEAM_EXECUTION_MAP.md — The Daily Reference

**What it is:** A per-team view of TASKS.md — organized so each team lead can see only what their team owns.

**What it contains:**
- Phase tables: which team owns which tasks in each phase
- Per-team deep dive: all tasks for Team 1 through Team 10
- Cross-team dependency matrix: who is blocking whom
- Active blocker dashboard
- Week-by-week execution summary

**When to read it:** Daily standup. When you need to know what another team owns or who to contact about a blocker.

---

### MEMORY.md — Institutional Memory

**What it is:** Everything the team has learned that is not obvious from reading the code.

**What it contains:**
- Frozen contracts — values that must never change (agent names, score weights, collection naming, webhook event names)
- Known good defaults — validated parameter values (chunk sizes, HNSW config, batch sizes)
- Anti-patterns — patterns that caused failures and must not be repeated
- Operational learnings (L-001, L-002...) — specific incidents and their resolutions

**When to read it:** When something feels wrong. When you are about to do something that seems clever but risky. When you hit an unexpected error.

**Who updates it:** Team leads add entries when a pattern is discovered. It grows over time — it is never complete.

---

### specs/ — Technical Depth

One file per major component. Read these before implementing:

| Spec File | Read Before Working On |
|-----------|----------------------|
| `specs/agents/01-ingestion.md` | Ingestion agent node |
| `specs/agents/05-evaluator.md` | Unified Score and RAGAS |
| `specs/agents/09-deployer.md` | Blue/Green ECS deploy |
| `specs/database.md` | Any schema changes |
| `specs/api-design.md` | Any new API endpoint |
| `specs/frontend.md` | Any Next.js component |
| `specs/deployment.md` | Any ECS or CI/CD work |

---

### rules/ — The 17 Coding Rules

Short, specific enforcement policies. Each rule has a number and a scope:

| Rule | Covers |
|------|--------|
| Rule 00 | Global architecture — clean layers, no skipping |
| Rule 10 | FastAPI — thin routes, business logic in services |
| Rule 20 | Next.js — TypeScript, server-first, small components |
| Rule 30 | PostgreSQL — UUID v7 PKs, migrations, INSERT-ONLY audit |
| Rule 50 | RAG system — chunking, retrieval, evaluation standards |
| Rule 60 | Agents — LangGraph, stateless nodes, PII masking |
| Rule 70 | Security — no secrets, Custom PII Functions mandatory |
| Rule 80 | Testing — 90% LangGraph edge coverage, 100% adversarial pass |
| Rule 90 | DevOps — 8-stage CI/CD, immutable image tags, auto-rollback |

---

### adr/ — Architectural Decision Records

4 documents explaining *why* we chose our major technologies:

| ADR | Decision |
|-----|---------|
| `001-langgraph.md` | Why LangGraph over plain Celery chains |
| `002-Supabase Vector (pgvector).md` | Why Supabase Vector (pgvector) over Pinecone or Weaviate |
| `003-fargate.md` | Why ECS Fargate over Kubernetes for Phase 1 |
| `004-unified-score.md` | Why weighted composite score as the deployment gate |

Read these if you are confused about a technology choice. Do not propose replacing a technology without first proposing a new ADR.

---

## Part 4 — How These Files Were Created

### The Process

These files were not written manually from scratch. They were generated through an AI-assisted document engineering process:

**Step 1 — Source documents come first**
The project leads started with business and product documents:
- `AutoRAG_PRD_v2_4.docx` — what to build and why
- `AutoRAG_Architecture_v1_1.docx` — how it is designed
- `Project_Team_Allocation-1.pdf` — who owns what

**Step 2 — Claude Code reads and generates**
The project lead opens Claude Code and provides prompts like:
> *"Read the PRD and Architecture doc. Generate CLAUDE.md with engineering rules, architecture summary, and forbidden patterns."*

Claude reads the source → generates the governance file → the lead reviews and corrects.

**Step 3 — Files are generated in order**

```
PRD + Architecture docs
        │
        ▼
CLAUDE.md  (rules, architecture, forbidden patterns)
        │
        ▼
PLAN.md  (7-week roadmap from team allocation + CLAUDE.md)
        │
        ▼
TASKS.md  (task IDs and acceptance criteria from PLAN.md + LLD)
        │
        ▼
TEAM_EXECUTION_MAP.md  (derived view of TASKS.md)
        │
        ▼
specs/, rules/, adr/  (from Architecture doc + LLD)
```

**MEMORY.md is different** — it is not generated upfront. It grows as the team discovers things:
- A bug caused by a bad pattern → frozen into MEMORY.md
- A contract needs locking → recorded in MEMORY.md
- A deployment incident → lesson logged in MEMORY.md

### Why AI Generates These

| Manual Approach | AI-Generated Approach |
|----------------|----------------------|
| Project lead writes docs for days | Generated in hours from source documents |
| Rules scattered across Notion/Confluence | Single version-controlled `.claude/` folder |
| Teams interpret rules differently | Every AI assistant reads the same CLAUDE.md |
| Docs go stale immediately | Enforced automatically on every file edit |
| New members spend days onboarding | Onboarded in hours with this guide |

---

## Part 5 — How to Use the Governance Files Daily

### Quick Reference

| You are... | Read this |
|-----------|----------|
| Starting a new task | `TASKS.md` — find your task ID, read acceptance criteria |
| Unsure about architecture | `CLAUDE.md` §2 + relevant `specs/` file |
| Blocked by another team | `TEAM_EXECUTION_MAP.md` Section 6 — active blockers |
| Writing a new agent node | `specs/agents/` — contract for that agent |
| Writing a database migration | `specs/database.md` + Rule 30 |
| Writing a new API endpoint | `specs/api-design.md` + Rule 35 |
| Before opening a PR | `CLAUDE.md` §8 — Definition of Done checklist |
| Something feels risky | `MEMORY.md` — check anti-patterns section |
| Confused about a tech choice | `adr/` — read the decision record |

### The Three Commandments

**1. Read before you code.** Check the relevant spec and rule files before writing anything new. This prevents rework.

**2. Update TASKS.md when done.** Change ❌ to ✅. This is how downstream teams know they are unblocked. Nothing else counts as "done."

**3. When in doubt, CLAUDE.md wins.** If your instinct conflicts with CLAUDE.md, follow CLAUDE.md and raise the conflict in standup.

---

## Part 6 — PRD Section Assignments

The PRD is divided into 5 thematic sections. Each section is assigned to specific teams who must understand it deeply and record their understanding.

| Section | Theme | Teams Responsible |
|---------|-------|------------------|
| **Section 1** | Problem Statement + Core User Personas | Team 9, Team 10 |
| **Section 2** | Pipeline Configurator + 9-Agent Loop | Team 4, Team 5, Team 6 |
| **Section 3** | 3-Layer Evaluation Stack + Deployment Gate | Team 2, Team 8 |
| **Section 4** | Infrastructure + Security + Audit Log | Team 1, Team 7 |
| **Section 5** | KPIs + Milestones + Integrations (MLflow, SendGrid, Twilio) | Team 3, Team 10 |

### What Each Team Records

For their assigned section, each team should document:
- What this section means in plain language
- Which tasks in TASKS.md implement it (task IDs)
- Which agent(s) or components are responsible
- What the acceptance criteria look like
- Any risks or open questions

---

## Part 7 — What Is Boilerplate Code?

### Plain English Definition

Boilerplate code is **the standard starting structure of a project** — the scaffolding that every project needs before any real business logic can be written.

It is called "boilerplate" because it is reusable, predictable, and mostly the same across projects. You do not invent it — you set it up once and build on top of it.

### What Boilerplate Is NOT

- It is not the actual features of the product
- It is not business logic
- It is not something you should modify without a strong reason

### Types of Boilerplate in a Production Project

| Type | What It Includes |
|------|----------------|
| Project structure | Folder layout, package files, workspace config |
| Configuration | `.env.example`, `.gitignore`, `pyproject.toml`, `tsconfig.json` |
| Code quality | Linters (ruff, ESLint), formatters (Prettier), type checkers (mypy) |
| Local infrastructure | `docker-compose.yml` to run databases locally |
| Cloud infrastructure | Terraform modules for VPC, RDS, ECS, S3, IAM |
| CI/CD | GitHub Actions workflows — lint, test, build, deploy |
| Application shells | FastAPI `main.py` with health check, Next.js `layout.tsx` with dark theme |
| Dockerfiles | Multi-stage builds for backend and frontend containers |

### Why Start With Boilerplate?

Without boilerplate, every team member spends their first week setting up the same basic things independently — and often differently. With boilerplate:
- Everyone runs the same project structure
- CI catches issues before they reach production
- Local dev is one command (`docker compose up`)
- All tools are configured and working from Day 1

---

## Part 8 — AutoRAG Boilerplate: What Was Set Up in P1 and P2

### Phase P1 — Monorepo Root + Local Stack (Team 10 + Team 1)

This phase set up the project skeleton. Everything else is built on top of this.

**What Team 10 created:**

```
PROJECT-6-AutoRAG-Architect/
├── .gitignore              ← Excludes .env, __pycache__, node_modules, dist
├── .gitattributes          ← Normalizes line endings (LF everywhere, prevents Windows issues)
├── .prettierrc             ← Shared code formatting rules for all JS/TS files
├── package.json            ← npm workspaces root — links frontend + vscode-extension
├── turbo.json              ← Turborepo task pipeline (shared build cache)
├── Makefile                ← make lint / make test / make format shortcuts
├── README.md               ← Project quickstart for new team members
├── backend/.env.example    ← Template showing all required environment variables
├── scripts/dev-setup.ps1   ← Windows one-command setup script
└── scripts/dev-setup.sh    ← Unix one-command setup script
```

**What Team 10 configured for code quality:**
- `ruff` — Python linter (fast, replaces flake8 + isort + pyupgrade)
- `mypy` — Python type checker (strict mode)
- `Prettier` — JavaScript/TypeScript/Markdown formatter
- `ESLint` — JavaScript/TypeScript linter
- `pre-commit` — runs quality checks before every git commit

**What Team 1 created:**

```
docker-compose.yml          ← Starts PostgreSQL 15 + Redis 7 + Supabase Vector (pgvector) locally
                              (one command: docker compose up -d)
```

**Why this matters for you:** Before writing a single line of business logic, you can already run `make lint` and `docker compose up` and have a fully working local environment.

---

### Phase P2 — Terraform + AWS Infrastructure (Team 1)

This phase created all the cloud infrastructure as code. Nothing was clicked in the AWS console — everything is Terraform.

**What was created:**

```
infra/
├── bootstrap/              ← One-time setup: S3 state bucket + DynamoDB lock table
├── environments/
│   ├── dev.tfvars.example  ← Dev environment configuration template
│   └── staging.tfvars.example
└── modules/                ← Reusable Terraform modules
    ├── vpc/                ← Virtual Private Cloud — network isolation
    ├── rds/                ← RDS PostgreSQL 15 — main database
    ├── ecs_fargate/        ← ECS Fargate — where the backend containers run
    ├── alb/                ← Application Load Balancer — routes traffic
    ├── ecr/                ← Elastic Container Registry — stores Docker images
    ├── s3_buckets/         ← S3 — document storage
    ├── iam_core/           ← IAM roles + policies — least privilege access
    └── Dockerfiles for backend + frontend
```

**Why this matters for you:** Every team member works against the same infrastructure definition. When Team 1 updates a Terraform module, everyone gets the same change. No "it works on my machine" infrastructure problems.

---

### Backend Shell — FastAPI Application (Team 10, P3-1)

This is the minimal working backend — the foundation all API work builds on.

**What was created:**

```
backend/
├── main.py                 ← FastAPI app entry point
│                             - Creates the FastAPI app instance
│                             - Registers CORS middleware
│                             - Includes all route routers
│                             - Exposes /health endpoint
├── pyproject.toml          ← ruff + mypy config, tool settings
├── requirements.txt        ← Runtime Python dependencies (pinned versions)
├── requirements-dev.txt    ← Dev tools: ruff, mypy, pytest, pytest-asyncio
├── Dockerfile              ← Multi-stage build: slim production image
└── app/
    ├── api/v1/             ← Route handlers (currently stubs — all 14 endpoints)
    ├── core/               ← Config loading, logging, middleware
    ├── db/                 ← SQLAlchemy models + Alembic migrations
    ├── graph/              ← LangGraph state machine (stubs)
    ├── models/             ← Pydantic request/response schemas
    └── services/           ← Business logic (currently empty — your work goes here)
```

**The `/health` endpoint** is the one working route right now. It returns `200 OK` and confirms the backend is running. CI smoke tests check this.

---

### Frontend Shell — Next.js Dashboard (Team 9, P7-1)

The minimal working frontend — the foundation all UI work builds on.

**What was created:**

```
frontend/
├── app/
│   ├── layout.tsx          ← Root layout: dark theme (#0A0A0A background),
│   │                         global font, metadata, provider wrappers
│   ├── page.tsx            ← Landing page (placeholder)
│   ├── configurator/       ← Empty — Team 9 builds P7-2 here
│   └── dashboard/          ← Empty — Team 9 builds P7-3 here
├── components/
│   ├── agents/             ← Empty — AgentNode status cards go here
│   ├── analytics/          ← Empty — charts and score displays go here
│   └── ui/                 ← shadcn/ui base components
├── lib/                    ← API client setup, utilities
├── .eslintrc.json          ← ESLint config
├── Dockerfile              ← Multi-stage Next.js production build
└── package.json            ← Frontend dependencies
```

**The dark theme is the default.** Background `#0A0A0A`, card background `#111111`, purple accents. Do not change this without team lead approval.

---

### CI/CD Pipeline — GitHub Actions (Team 1)

One workflow file that runs on every push to `main` or `development`:

```
.github/workflows/lint.yml
```

**What it runs:**
1. Set up Python 3.11 and Node.js 20
2. `pip install -r backend/requirements-dev.txt`
3. `npm install` (installs all workspaces)
4. `make lint-backend` — ruff + mypy
5. `make lint-frontend` — ESLint

**This runs automatically on every commit.** If any step fails, the commit is flagged. Fix the lint errors before pushing.

---

## Part 9 — How to Run the Boilerplate Locally

### Step 1 — Clone the repository

```bash
git clone https://github.com/euron-sudh/PROJECT-6-AutoRAG-Architect.git
cd PROJECT-6-AutoRAG-Architect
```

### Step 2 — Set up environment variables

```bash
cp backend/.env.example backend/.env
# Open backend/.env and fill in your API keys
```

Minimum required values:

```env
GEMINI_API_KEY=...
KIMI_API_KEY=...
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autorag
REDIS_URL=redis://localhost:6379
SUPABASE_URL=https://your-project.supabase.co
```

**Never commit `.env`. It is blocked by `.gitignore`.**

### Step 3 — Start local infrastructure

```bash
docker compose up -d
```

This starts three containers:
- **PostgreSQL 15** on port 5432 — the main database
- **Redis 7** on port 6379 — the task queue and cache
- **Supabase Vector (pgvector)** on port 6333 — the vector database

Verify they are running:
```bash
docker compose ps
# All three should show "running"
```

### Step 4 — Install backend dependencies

```bash
pip install -r backend/requirements-dev.txt
```

### Step 5 — Start the backend

```bash
cd backend && uvicorn app.main:app --reload
```

### Step 6 — Install frontend and start it

Open a new terminal:

```bash
npm install                           # installs frontend + vscode-extension
npm run dev --workspace=frontend      # starts Next.js on port 3000
```

### Step 7 — Verify everything works

| URL | What You Should See |
|-----|-------------------|
| http://localhost:3000 | Next.js dark theme dashboard |
| http://localhost:8000/health | `{"status": "ok"}` |
| http://localhost:8000/docs | Swagger UI with all 14 endpoints |
| https://app.supabase.com (Supabase dashboard) | Supabase Vector (pgvector) web UI |

### Daily Commands

```bash
make lint          # run all linters (backend + frontend)
make format        # auto-format all code
make typecheck     # run mypy + tsc type checking
make test          # run pytest (backend)
make clean         # remove __pycache__, .mypy_cache, .ruff_cache
```

---

## Part 10 — What Comes After Boilerplate

### What P3 and Beyond Adds

The boilerplate gives you a running skeleton. Starting from P3, teams add real business logic:

| Phase | What Gets Added |
|-------|----------------|
| P3 | Alembic migrations, real database tables, Custom PII scanning, document parsers |
| P4 | Supabase Vector (pgvector) client, chunking strategies, OpenAI embeddings, hybrid search |
| P5 | Unified Score calculation, RAGAS integration, adversarial test suite, deploy gate |
| P6 | Full LangGraph graph, GraphState model, PostgreSQL checkpointing |
| P7 | Configurator UI, dashboard agent maps, score charts |
| P8 | Diagnoser and Improver agents, MLflow logging |
| P9 | SendGrid emails, Twilio WhatsApp, outbound webhooks |
| P10 | Load testing, Sentry, OpenTelemetry, Blue/Green production deploy |

### What NOT to Change in the Boilerplate

These boilerplate components are structural — changing them without team lead approval breaks things for everyone:

| Component | Why Not to Change |
|-----------|------------------|
| `docker-compose.yml` service names | Backend config references these by name |
| `/health` endpoint path | CI smoke tests check this exact URL |
| Dockerfile structure | Multi-stage build order is optimized for ECR |
| `pyproject.toml` ruff/mypy config | Changing rules breaks CI for all teams |
| `.env.example` variable names | All team members copy this — changing names breaks their setup |
| `app/api/v1/` URL prefix | All 14 endpoints are versioned under `/api/v1/` |
| LangGraph `GraphState` fields | Locked after P6-1 merges — adding fields requires architect approval |

### How to Add to the Boilerplate Without Breaking CI

**Adding a new API endpoint:**
1. Create the route file in `backend/app/api/v1/`
2. Create the service in `backend/app/services/`
3. Create the repository in `backend/app/db/`
4. Add the Alembic migration if schema changes
5. Update the OpenAPI spec in `specs/api/`
6. Run `make lint` and `make test` before pushing

**Adding a new frontend page:**
1. Create the page in `frontend/app/your-page/page.tsx`
2. Keep it as a server component unless you need state/effects
3. Use `className` with Tailwind — no inline styles
4. Run `npm run lint --workspace=frontend` before pushing

**Adding a new Python dependency:**
1. Add to `backend/requirements.txt` with a pinned version
2. Run `pip install -r backend/requirements.txt` locally
3. Verify `make lint` still passes

---

## Quick Reference Card

```
When starting a task     → Read TASKS.md for your task ID + acceptance criteria
When writing an agent    → Read specs/agents/0N-agentname.md first
When writing a route     → Read specs/api-design.md + Rule 10
When writing migrations  → Read specs/database.md + Rule 30
When hitting a bug       → Check MEMORY.md anti-patterns
Before every PR          → Run make lint + make test + read CLAUDE.md §8
When done with a task    → Update TASKS.md ❌ → ✅
When blocked             → Add to TEAM_EXECUTION_MAP.md Section 6
When confused            → Ask Team 10 (Mahesh Kumar)
```

---

**Governance**: `.claude/CLAUDE.md` is always the authoritative source.
**Support**: Contact Team 10 (Mahesh Kumar) for platform and setup issues.
**Boilerplate questions**: Contact Team 1 (Ashish Singh) for infrastructure, Team 10 for backend/frontend shell.
