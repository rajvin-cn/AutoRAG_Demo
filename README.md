# 🤖 AutoRAG Architect — Self-Improving AI Document Search Platform

**Project Leads**: Mahesh Kumar · Bhavesh Patel
**Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v3.1 | **Status**: SOT Aligned | **Last Updated**: 17-Jul-2026 (IST)
> 📊 **Project status: 107/107 tasks complete (100%)** — see [`.claude/TASK_TRACKER.md`](.claude/TASK_TRACKER.md) (HTML tracker is local disk — gitignored)

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![LangGraph](https://img.shields.io/badge/LangGraph-0.2+-orange)
![Supabase](https://img.shields.io/badge/Supabase-Database%20%2B%20Vector%20%2B%20Storage-3ECF8E?logo=supabase)
![AWS ECS](https://img.shields.io/badge/AWS-ECS_Fargate-yellow?logo=amazon-aws)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=github-actions)

---

## 🚀 How to Launch the Project (Start Here)

> **New developer?** Read this section first. Pick one of the five launch modes below, run the commands, then open the URLs to verify everything is working.

### Choose Your Development Mode

| If you are... | Use |
|----------------|-----|
| A new team member, just want to see it run | **Mode 1 — Full Docker (Cloud Database)** |
| Developing backend/frontend daily | **Mode 2 — Hybrid** |
| Building APIs only | **Mode 3 — Backend Only** |
| Building UI only | **Mode 4 — Frontend Only** |
| Debugging with many backend restarts (ingestion, OCR, embeddings, migrations) | **Mode 2 or 3, switched to Local PostgreSQL** — or **Mode 1B — Full Docker (Local Database)** |
| Final verification before opening a PR | Switch back to **Supabase Cloud** (whichever mode you're using) |

> That table answers most onboarding questions on its own. The full walkthrough for each mode is below if you need exact commands.

### The Intended Team Workflow

```
Clone Repository
       |
       v
Get .env from Lead
       |
       v
Choose Launch Mode
       |
       v
Develop Locally
       |
       v
Run Local Tests
       |
       v
Need Heavy Debugging? ---- No ----> Run Final Verification (Supabase Cloud)
       |                                        |
      Yes                                       v
       |                                   Create PR
       v
Switch DATABASE_URL to Local PostgreSQL
       |
       v
Finish Debugging
       |
       v
Switch Back to Supabase Cloud
       |
       v
Run Final Verification
       |
       v
Create PR
```

---

### Before You Launch — One-Time Setup

**Step 1 — Get your real `.env` file directly from your lead (Mahesh / Bhavesh):**

No `.env.example` template exists (removed 16-Jul-2026) — team leads distribute
the real, pre-filled file directly, per this project's secrets policy. Place
it at the repo root as `.env`, and copy the same file into `autorag-server/`
and `autorag-client/`. Never create your own from scratch.

Your `.env` should already contain at minimum:

```env
GEMINI_API_KEY=your-euri-gateway-key-here     # get from Mahesh / Bhavesh (EURI-issued key, despite the var name)
KIMI_API_KEY=your-euri-gateway-key-here       # fallback provider — same EURI gateway key
SUPABASE_URL=https://your-project.supabase.co # from supabase.com → Settings → API
SUPABASE_KEY=your-anon-key-here               # from supabase.com → Settings → API
SUPABASE_DB_URL=postgresql://...              # from supabase.com → Settings → Database
DATABASE_URL=postgresql+asyncpg://postgres:...@db.your-project.supabase.co:5432/postgres  # Supabase Cloud — same DB Docker uses by default (docker-compose.yml)
REDIS_URL=redis://localhost:6379
```

> ⚠️ Never commit `.env` — it is already in `.gitignore`.

---

### Launch Mode 1 — Full Docker (Cloud Database) — Recommended for New Developers

**What runs:** Everything inside Docker except the database — Redis, FastAPI backend, Next.js frontend, Prometheus, Grafana. The backend connects to Supabase Cloud (your `.env`'s `DATABASE_URL`) — same database as every native `uvicorn --reload` session, so there's no risk of Docker and native runs silently diverging onto different data.

> ⚠️ "Full Docker" does **not** mean the database is local — Postgres itself still lives on Supabase Cloud here. For a fully offline local database, use **Mode 1B** below instead.

**What you need:** Docker Desktop only. No Python, no Node.js required on your machine.

```bash
# 📍 Run from: PROJECT ROOT (where docker-compose.yml lives)

# First run — builds images (takes 2–3 min):
docker compose up --build

# After the first time — images already built, starts instantly:
docker compose up

# Run in background (frees your terminal):
docker compose up -d

# Stop everything:
docker compose down
```

**Verify it's running — open these in your browser:**

| URL | What you should see |
|-----|---------------------|
| http://localhost:3000 | AutoRAG dashboard (dark, login screen) |
| http://localhost:8000/docs | FastAPI Swagger API docs |
| http://localhost:8000/health | `{"status":"healthy"}` JSON |
| http://localhost:9090 | Prometheus metrics UI |
| http://localhost:3001 | Grafana dashboards |

---

### Launch Mode 1B — Full Docker (Local Database)

**What runs:** Same as Mode 1, plus a local `pgvector`-enabled Postgres container. The backend connects to that container instead of Supabase Cloud — fully offline, fully disposable.

**When to use this instead of Mode 1:** Your data here won't match Supabase Cloud or anyone else's session, so it's not the default for regular feature work. It's the right call for a specific situation: if you're about to do a debugging session with **many backend restarts** (ingestion, OCR, embeddings, migrations), use this mode — repeated restarts against the shared Cloud database's direct connection can exhaust its connection limit for every developer sharing it, not just you (this happened for real on 17-Jul-2026).

**What you need:** Docker Desktop only — same as Mode 1.

```bash
# 📍 Run from: PROJECT ROOT — layers the local override on top of Mode 1
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d

# Apply migrations to the local database (first run only)
docker compose exec autorag-server uv run alembic upgrade head
```

Same verification URLs as Mode 1. When you're done debugging, switch back to Mode 1 (or your native setup) and re-verify against Supabase Cloud before opening a PR.

> See `.claude/docs/docker-guide.md` §2 ("When to Use Each Mode") for the full
> decision matrix and the `TooManyConnectionsError` entry in §10 for what
> that failure looks like.

---

### Launch Mode 2 — Hybrid (Docker for Infra + Native Backend + Native Frontend)

**What runs:** Docker handles Redis only — the backend connects to Supabase Cloud via `.env`, same as Mode 1. You run the backend and frontend natively on your machine for faster code reloading.

**What you need:** Docker Desktop + Python 3.11 + `uv` + Node.js 20+

> 💡 **What is `uv`?** `uv` is the Python package manager this project uses instead of pip or poetry. It is faster, handles virtual environments automatically, and uses `uv.lock` for reproducible installs. Install it once with `pip install uv` or via [docs.astral.sh/uv](https://docs.astral.sh/uv/getting-started/installation/).

**Terminal 1 — Start infrastructure (Redis only — the database is Supabase Cloud via `.env`):**

```bash
# 📍 PROJECT ROOT
docker compose up -d redis
```

**Terminal 2 — Start the FastAPI backend with `uv`:**

```bash
# 📍 autorag-server/
cd autorag-server

uv venv                    # Create Python virtual environment (first time only)
uv sync --all-groups       # Install all Python dependencies from uv.lock

uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# → Backend live at: http://localhost:8000
# → Swagger docs at: http://localhost:8000/docs
# → Code changes reload automatically
```

**Terminal 3 — Start the Next.js frontend with `npm`:**

```bash
# 📍 PROJECT ROOT (not inside autorag-client/)
npm install                              # Install all frontend dependencies

npm run dev --workspace=autorag-client   # Start Next.js dev server
# → Frontend live at: http://localhost:3000
# → Code changes reload automatically
```

> ⚠️ **Debugging with many backend restarts?** Terminal 2's `uv run uvicorn --reload`
> is native and talks straight to Supabase Cloud (your `.env`'s `DATABASE_URL`)
> every time it restarts — no Docker layer in between. This is exactly the setup
> that exhausted the shared dev database's connection limit for the whole team
> on 17-Jul-2026 during an extended debugging session. If you're about to
> restart the backend many times (ingestion, OCR, embeddings, migrations),
> point `DATABASE_URL` at a local Postgres instead — either
> `docker compose -f docker-compose.yml -f docker-compose.local.yml up -d postgres`,
> or your own local install — for the duration of that session, then switch
> back to Supabase Cloud for final verification. See
> `.claude/docs/docker-guide.md` §2 ("When to Use Each Mode") and the
> `TooManyConnectionsError` entry in §10.

---

### Launch Mode 3 — Backend Only (API Development)

**Use this when:** You only need the FastAPI backend (building/testing API endpoints, no UI).

**What you need:** Docker Desktop + Python 3.11 + `uv`

```bash
# 📍 PROJECT ROOT — start Redis (database is Supabase Cloud via .env)
docker compose up -d redis

# 📍 autorag-server/ — install and run backend
cd autorag-server
uv venv
uv sync --all-groups
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Test the API at http://localhost:8000/docs (Swagger UI — all 38 endpoints, no frontend needed).

> ⚠️ Same native `uv run uvicorn --reload` setup as Mode 2 — if you're
> debugging with many backend restarts, switch `DATABASE_URL` to a local
> Postgres first. See the callout at the end of Mode 2 above.

---

### Launch Mode 4 — Frontend Only (UI Development)

**Use this when:** You only need the Next.js dashboard (building pages/components, pointing at an existing backend).

**What you need:** Node.js 20+

```bash
# 📍 PROJECT ROOT
npm install
npm run dev --workspace=autorag-client
# → http://localhost:3000
```

> Set `NEXT_PUBLIC_API_URL` in `autorag-client/.env.local` to point at your backend (default: `http://localhost:8000`).

---

### Useful Commands While Running

```bash
# Check what's running (Docker mode)
docker compose ps

# Watch live logs from all services
docker compose logs -f

# Watch just backend logs
docker compose logs -f autorag-server

# Stop everything (Docker mode)
docker compose down

# Stop + wipe local database (clean slate)
docker compose down -v

# Apply database migrations (run inside autorag-server/ or via Docker)
cd autorag-server && uv run alembic upgrade head
# OR via Docker:
docker compose exec autorag-server uv run alembic upgrade head
```

---

### Which Mode Should I Use?

> See the ["Choose Your Development Mode"](#choose-your-development-mode) table at the top of this section for the quick answer.
> For full details on setup, environment variables, and troubleshooting, see sections 7–10 and 18 below.

---

## 📋 Table of Contents

### Understanding the Project
1. [What Is This Project?](#1-what-is-this-project)
2. [System Workflow — At a Glance](#2-system-workflow--at-a-glance)
3. [Execution Phases — How the Project Runs](#3b-execution-phases--how-the-project-runs)
4. [How It Works — The 9-Agent Loop](#4-how-it-works--the-9-agent-loop)
5. [Technology Stack](#5-technology-stack)
6. [Folder Structure — Where Everything Lives](#6-folder-structure--where-everything-lives)

### ✅ Setup & Run (Detailed Walkthrough)
7. [Before You Start — What You Need](#7-before-you-start--what-you-need)
8. [Step-by-Step Setup Guide](#8-step-by-step-setup-guide)
9. [Starting the Project](#9-starting-the-project)
10. [Verify Everything Is Working](#10-verify-everything-is-working)

### 📖 Reference (Read When Needed)
11. [Daily Developer Commands](#11-daily-developer-commands)
12. [API Endpoints — 24 of 38 URLs](#12-api-endpoints--24-of-38-urls)
13. [Deployment & Quality Gates](#13-deployment--quality-gates)
14. [CI/CD Pipeline — Automated Quality Control](#14-cicd-pipeline--automated-quality-control)
15. [Environments — Local vs Dev vs Production](#15-environments--local-vs-dev-vs-production)
16. [What Runs Automatically](#16-what-runs-automatically)
17. [Key Project Files & Governance](#17-key-project-files--governance)
18. [Troubleshooting Common Problems](#18-troubleshooting-common-problems)
19. [Getting Help](#-getting-help)
20. [Infrastructure Status](#️-infrastructure-status)
21. [Quick Navigation to Related Docs](#-quick-navigation-to-related-docs)

---

## 1. What Is This Project?

### The Simple Explanation

**AutoRAG Architect** is a platform that automatically builds, tests, fixes, and deploys AI-powered document search systems — with minimal human effort.

Imagine you have thousands of company documents (PDFs, reports, manuals). You want an AI that can answer questions from those documents accurately. Building that AI system normally takes weeks of manual work. **AutoRAG Architect automates the entire process.**

> 💡 **RAG** stands for **Retrieval-Augmented Generation** — it means the AI reads your documents first, then answers questions based on what it found. This makes it far more accurate than a generic AI that just guesses.

### The Business Value

| Without AutoRAG | With AutoRAG |
|----------------|-------------|
| Engineers spend weeks manually tuning AI settings | System tunes itself automatically using 9 AI agents |
| No visibility into why the AI gives wrong answers | Full audit trail + 5-category failure diagnosis |
| Manual deployment with high risk of errors | Automated deployment with instant rollback safety |
| No quality gate before going live | Hard score threshold — below 0.85 = blocked automatically |

### What This System Is NOT

| ❌ Not This | ✅ It Is This |
|------------|--------------|
| A general chatbot like ChatGPT | An autonomous RAG pipeline builder |
| A no-code drag-and-drop tool | A production-grade engineering platform |
| A replacement for Google or search engines | A question-answering system trained on YOUR documents |
| A replacement for MLflow *(experiment tracking tool)* | A system that uses MLflow for experiment tracking |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 2. System Workflow — At a Glance

> 💡 This diagram shows the **end-to-end journey** — from uploading a document to a live AI system running in production. Each box is one stage; arrows show what happens next.

```
User uploads documents
        ↓
⚙️ Configurator (6-step wizard)
        ↓
📥 Ingest Agent → 🔍 Query Rewriter → 🏗️ Builder Agent → ✂️ Compressor Agent
        ↓
📊 Evaluator Agent
   Unified Score = Recall×0.25 + Quality×0.35 + Faithfulness×0.25 - Latency×0.10 - Cost×0.05
        ↓
┌─────────────────────────────────────────────────────┐
│              What is the Unified Score?             │
├──────────────┬─────────────────────┬────────────────┤
│   < 0.70     │    0.70 – 0.84      │    ≥ 0.85      │
│ Auto Improve │  Human Approval     │  Auto Deploy   │
│              │  Mahesh / Bhavesh   │                │
│              │  Email + WhatsApp   │                │
└──────┬───────┴──────────┬──────────┴───────┬────────┘
       ↓                  ↓ Approved          ↓
🔬 Observer Agent   🚀 Deployer Agent   🚀 Deployer Agent
🩺 Diagnoser Agent  Blue/Green → ECS    Blue/Green → ECS
🛠️ Improver Agent         ↓                   ↓
       ↓            ✅ Live in Production (10-min canary window)
       └──────────────────┤
                          ↓
             Error > 1%  or  Latency > 3s  or  Score drop > 0.10?
                    ↓ Yes                    ↓ No
              ⏪ Instant Rollback       🔬 Observer keeps watching
```

> **How to read this diagram — in plain English:**
> - 📥 **Upload** — You upload documents and configure the pipeline using the 6-step setup wizard
> - 🔄 **Process** — 4 agents prepare your data: Ingest (parse + mask PII) → Query Rewriter → Builder (embed into vectors) → Compressor (trim to fit AI memory)
> - 📊 **Score** — The Evaluator gives a single Unified Score (0–1) based on quality, recall, faithfulness, speed, and cost
> - 🔴 **Score < 0.70** — Too low: Observer watches, Diagnoser finds the root cause, Improver generates better settings → loops back automatically
> - 🟡 **Score 0.70–0.84** — Borderline: Mahesh / Bhavesh get a notification (email + WhatsApp) and must approve before deploy
> - 🟢 **Score ≥ 0.85** — Good enough: Deployer automatically pushes to AWS ECS Fargate using Blue/Green deployment
> - ⏪ **Auto-Rollback** — After going live, if errors spike > 1%, latency > 3s, or score drops > 0.10 — previous version is instantly restored

[↑ Back to Table of Contents](#-table-of-contents)

---

## 3b. Execution Phases — How the Project Runs

The project is structured in **7 phases** (A–G) executed sequentially:

| Phase | Theme | Goals | Status |
|-------|-------|-------|--------|
| **Phase A** | Core MVP & Evaluation Runtime | Backend API shell, Custom PII masking, 3-layer evaluator gate (score ≥ 0.85) | ✅ Complete |
| **Phase B** | LangGraph Orchestration & Config | 9-agent state machine, Redis workers, Next.js Configurator, Diagnoser/Improver loop | ✅ Complete |
| **Phase C** | Platform Setup & Team Readiness | Docker environment, Supabase setup, Prometheus/Grafana, API keys, starter kits | ✅ Complete (09-Jun-2026) |
| **Phase D** | Core Implementation — 9-Agent Loop | Implement all 9 agents, vector DB isolation, retrieval pipeline, evaluation metrics | ✅ Complete (38/38 tasks) |
| **Phase E** | Integration & Testing | End-to-end testing, security validation, performance tuning, UAT completion | ✅ Complete (17/17 tasks) |
| **Phase F** | Production Readiness & Launch | ECS Fargate deployment, blue/green strategy, monitoring/alerts, go-live checklist | ✅ Complete (21/21 tasks) |
| **Phase G** | Observability & Operational Excellence | SLOs + config_loader, 5 runbooks, tenant metrics, 8-panel Grafana dashboard, quality drift | ✅ Complete (6/6 tasks, 10-Jul-2026) |

> 💡 **Sequential execution with parallel team work:** Each phase gates the next. Within a phase, all 10 teams work in parallel on their components. See [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) for detailed task breakdown and team assignments.

[↑ Back to Table of Contents](#-table-of-contents)

---

> **📋 All phases complete — 107/107 tasks done (100%).** See [TASK_TRACKER.md](.claude/TASK_TRACKER.md) for full history.
> For task details, sprint assignments, and per-team acceptance criteria see:
> **`project-guides/`** — starter kits for all 10 teams (local disk — gitignored)
> 📊 **Live HTML Task Tracker** — all 107 tasks, sprint boards, team assignments (local disk — gitignored)
> Full execution board: [`.claude/TASK_TRACKER.md`](.claude/TASK_TRACKER.md)

[↑ Back to Table of Contents](#-table-of-contents)

---

## 4. How It Works — The 9-Agent Loop

The system uses **9 specialized AI agents** — think of them as 9 expert workers, each responsible for one specific job, passing their work to the next. They form a **closed improvement loop that never stops**: after a pipeline deploys, they keep watching and improving it automatically.

### 💡 The 9 Agents at a Glance

| Agent | What It Does | Input | Output |
|-------|------------|-------|--------|
| 1️⃣ **Ingest** | Reads documents, hides private data, splits into chunks | Raw documents (PDFs, Word, etc.) | Indexed, clean document chunks |
| 2️⃣ **Rewriter** | Clarifies vague or ambiguous questions | User question | Clearer question |
| 3️⃣ **Builder** | Converts document text into searchable vector format | Chunks + embeddings | Vector index in Supabase |
| 4️⃣ **Compressor** | Trims content to fit within the AI's memory limits | Retrieved document chunks | Condensed context |
| 5️⃣ **Evaluator** | Scores the pipeline's quality (Recall, Faithfulness, Speed) | Generated answer + source documents | Unified Score 0.0–1.0 |
| 6️⃣ **Observer** | Watches live pipeline performance (latency, cost, quality) | Production traffic | Performance metrics |
| 7️⃣ **Diagnoser** | Classifies why performance dropped (5 failure types) | Degraded metrics | Root cause category (F-01 to F-05) |
| 8️⃣ **Improver** | Generates 3+ alternative pipeline configurations to try | Failure diagnosis | New settings to test |
| 9️⃣ **Deployer** | Deploys approved pipelines to AWS using Blue/Green strategy | Approved pipeline | Live system in production |

### ✅ The Loop in Action

```
🚀 Start: Score ≥ 0.85
    ↓
9. Deployer: "Ship it to production"
    ↓
10. Observer: "I'm watching... latency = 1.2s, error rate = 0.1%"
    ↓
[If quality drops or errors spike]
    ↓
7. Diagnoser: "Root cause = F-02 (Hallucination)"
    ↓
8. Improver: "Try these 3 new settings..."
    ↓
[Loop back to step 1: test and evaluate the new settings]
    ↓
🔄 Repeat until score ≥ 0.85 again
```

### 📖 Key Glossary

- **Chunks** — Large documents split into smaller pieces (like paragraphs) so the AI can search them precisely
- **Embeddings** — Text converted into numbers that capture its meaning (similar sentences → similar numbers → smart search)
- **Blue/Green deploy** — Two versions of the app run simultaneously; traffic switches to the new one only after quality checks pass. If problems occur, traffic switches back instantly
- **Unified Score** — A single number (0.0–1.0) that combines Recall (25%) + Quality (35%) + Faithfulness (25%) − Latency Penalty (10%) − Cost Penalty (5%)

### The Configurator (Not an Agent)

Before the loop begins, a user goes through a **6-step setup wizard** (called the Configurator) to tell the system what documents to use and what settings to start with. This is a web form — not an AI agent.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 5. Technology Stack

> 💡 **Why does the tech stack matter to a business manager?** The choices below determine reliability, cost, speed, and vendor lock-in. Each choice was made deliberately — see the [Architecture Decision Records](.claude/adr/) for the reasoning.

### Core Platform

| What It Does | Technology Used | Plain-English Explanation |
|-------------|----------------|--------------------------|
| **Backend API** | Python 3.11 + FastAPI | The engine that runs all 9 agents and exposes 38 web endpoints |
| **Agent Orchestration** | LangGraph + Redis | LangGraph = the flowchart that controls agent order and decisions. Redis = fast in-memory queue between agents |
| **Frontend Dashboard** | Next.js 15 + TypeScript + Tailwind CSS | The web interface your team uses to monitor pipelines, scores, and deployments |
| **Developer Tool** | VS Code Extension | Optional tool that lets engineers query the system from their code editor |

### Data & Storage — All via Supabase

> 💡 **Supabase** is a managed cloud platform that provides three services in one: a relational database, a vector search engine, and file storage. Using one platform instead of three AWS services reduces cost, complexity, and maintenance.

| What It Stores | Technology | What It Replaced |
|---------------|-----------|-----------------|
| **Pipeline configs, scores, audit logs** | Supabase PostgreSQL *(a structured database)* | AWS RDS *(separate managed database service)* |
| **Document search index** | Supabase Vector / pgvector *(a vector search engine)* | Qdrant *(separate vector database service)* |
| **Raw documents and files** | Supabase Storage *(cloud file storage)* | Amazon S3 *(separate file storage service)* |

### AI Models

| Role | Technology | What Happens If It Fails |
|------|-----------|--------------------------|
| **Primary AI (answers questions)** | Gemini Flash 3.5 by Google | Automatically switches to KiMi K2.6 |
| **Fallback AI #1** | KiMi K2.6 | Automatically switches to Gemini 3.5 |
| **Fallback AI #2** | Gemini 3.5 | Last resort — alerts team |
| **Text-to-numbers converter** | Gemini Embedding 2 | Only approved model — changing it requires a new database |
| **Search result re-sorter** | Cohere Rerank v3 → BGE-Reranker | Improves accuracy of which document chunks are returned |
| **Private data protector** | Custom PII Masking Functions | Strips names, emails, phone numbers before any AI sees the content |

> 💡 **PII** = Personally Identifiable Information. Examples: someone's name, email address, phone number, national ID. Our custom masking functions automatically detect and hide this before any document reaches an AI model.

### Infrastructure & Operations

| What | Technology | Plain-English Explanation |
|------|-----------|--------------------------|
| **Cloud hosting** | AWS ECS Fargate | Runs our application in containers on Amazon's cloud — no servers to manage |
| **Container storage** | AWS ECR | Stores packaged versions of our application (like zip files for servers) |
| **Traffic manager** | AWS ALB + WAF | Routes web requests to the right service; blocks malicious traffic |
| **Secret storage** | AWS Secrets Manager | Stores API keys and passwords securely — never in code |
| **Infrastructure as code** | Terraform | Describes all AWS resources in text files so the entire infrastructure can be rebuilt identically |
| **Monitoring** | Prometheus + Grafana | Collects performance numbers + displays them as live dashboards |
| **Experiment tracking** | MLflow | Records every AI experiment — what settings were tried, what scores resulted |
| **Notifications** | SendGrid + WhatsApp (Wati/Twilio) | Sends email + WhatsApp alerts when human approval is needed |
| **API testing** | Postman | Tool to manually test the 38 API endpoints |
| **Automated pipeline** | GitHub Actions (8 stages) | Runs quality checks automatically on every code change |

### Developer Quality Tools

| Tool | Language | What It Does |
|------|---------|-------------|
| **Ruff** | Python | Automatically finds and fixes code style issues |
| **mypy** | Python | Checks that all data types are used correctly — catches bugs before runtime |
| **pytest** | Python | Runs automated tests against the backend |
| **ESLint** | TypeScript | Finds code quality issues in the frontend |
| **Prettier** | TypeScript / JSON / Markdown | Automatically formats files consistently |
| **Turborepo** | Monorepo | Runs build and lint tasks across frontend + extension in parallel |
| **Alembic** | Database | Manages database schema changes safely *(like version control for table structures)* |
| **Playwright** | End-to-End tests | Simulates a real user going through the API endpoints (38 total) |
| **pre-commit** | Git | Runs quality checks automatically before any code is committed |

### Frontend Design System

> 💡 **Full spec**: `.claude/docs/frontend_design.md` — colors, typography, components, agent colors, screen map (single design system SOT).

| Property | Standard |
|----------|----------|
| **Theme** | Light-first (ADR-008, 12-Jul-2026) — dark mode is opt-in, not default. `/login` is the one documented dark-mode exception. |
| **Framework** | Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui |
| **Accent color** | `#5B5CE2` Indigo |
| **Canvas** | `#F6F8FC` |
| **Card surface** | `#FFFFFF` |
| **Fonts** | Inter (UI) + JetBrains Mono (code + trace IDs) |
| **Animations** | `prefers-reduced-motion` guard required on all CSS transitions |

### Frontend Pages (Sprint 4 — Team 9)

| Page | Route | Sprint Task |
|------|-------|-------------|
| Login / Signup / Forgot Password | `/(auth)/*` | E-9 ✅ |
| Dashboard (pipelines + HITL queue) | `/dashboard` | E-4 ✅ |
| Configurator Wizard (6-step) | `/configurator` | E-5 ✅ |
| Real-time Agent Progress | `/dashboard/[id]` | E-6 ✅ |
| Retrieval Explorer | `/retrieve` | E-10 ✅ (PR #32, 02-Jul-2026) |
| Evaluation Dashboard | `/evaluation` | E-11 ✅ (PR #34, 02-Jul-2026) |
| Deployment Control (Blue/Green) | `/deploy` | E-12 ✅ (PR #37, Saurabh Kumar) |
| Audit Logs | `/audit` | E-13 ✅ |
| Settings | `/settings/*` | E-14 ✅ |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 6. Folder Structure — Where Everything Lives

> 💡 This is the map of the project. Every file has a home — nothing is placed at random.

```
PROJECT-6-AutoRAG-Architect/           ← The root of the entire project
│
├── 📁 .claude/                        ← AI ENGINEERING OPERATING SYSTEM
│   │                                    (AI coding assistants read this before writing any code)
│   ├── CLAUDE.md                      ← Master rules — 18 coding rules, forbidden patterns
│   ├── PLAN.md                        ← 7-phase roadmap (A-G) + 28-engineer team assignments
│   ├── TASK_TRACKER.md                ← Unified execution board — canonical status for all 28 team members (Phase, Task ID, Team, Status, Task naming format)
│   ├── MEMORY.md                      ← Frozen contracts, lessons learned, anti-patterns
│   ├── adr/                           ← Architecture Decision Records — WHY we chose each technology
│   ├── rules/                         ← 18 numbered coding policies (one file each)
│   ├── specs/                         ← Deep technical specifications (database, API, agents)
│   │   └── agents/                    ← Interface contracts for each of the 9 agents
│   ├── prompts/                       ← AI prompts for code review, debugging, refactoring
│   ├── hooks/                         ← Scripts that run automatically after every file edit
│   └── skills/                        ← Reusable task playbooks for common engineering tasks
│
├── 📁 .github/
│   └── workflows/
│       ├── lint.yml                   ← Stage 1: Code style check (runs on every push)
│       ├── test.yml                   ← Stage 2–3: Automated tests (backend + frontend)
│       ├── security.yml               ← Security scan for secrets + vulnerabilities (daily)
│       ├── deploy.yml                 ← Stages 4–8: Build → test → deploy to AWS
│       └── infra.yml                  ← Infrastructure validation (only when infra/ changes)
│
├── 📁 autorag-server/                 ← PYTHON BACKEND (FastAPI + LangGraph)
│   ├── app/
│   │   ├── main.py                    ← Entry point — starts the FastAPI application
│   │   ├── api/v1/                    ← Versioned FastAPI routers (mounted at /api/v1/)
│   │   ├── core/                      ← Config, security, shared utilities
│   │   ├── routes/                    ← The 38 API endpoints (receive requests only — no logic)
│   │   ├── auth/                      ← JWT auth helpers, token validation
│   │   ├── services/                  ← All business logic lives here
│   │   ├── repositories/              ← All database read/write operations live here
│   │   ├── models/                    ← Database table definitions (10 tables)
│   │   ├── db/                        ← Database connection and session management
│   │   ├── graph/                     ← LangGraph agent node functions (the 9 agents)
│   │   ├── rag/                       ← RAG pipeline (chunking/, ingestion/ sub-modules)
│   │   ├── chunkers/                  ← Document splitting strategies (semantic, hierarchical, late)
│   │   ├── retrieval/                 ← Search pipeline (dense → hybrid → rerank → HyDE)
│   │   ├── guardrails/                ← Safety checks (PII, injection, hallucination detection)
│   │   ├── schemas/                   ← Request/response data shapes (Pydantic models)
│   │   ├── prompts/                   ← Jinja2 prompt templates (versioned, PII-free)
│   │   └── utils/                     ← Shared helpers (date, logging, UUID, formatting)
│   ├── migrations/                    ← Alembic database migration files
│   │   └── versions/                  ← 0001_base → … → 0012_document_ingestion_evidence → 0013_add_draft_status_to_pipelines (13 total)
│   ├── tests/
│   │   ├── unit/                      ← Fast tests with no database required
│   │   ├── integration/               ← Real database + real API tests
│   │   └── fixtures/
│   │       └── adversarial_qa.json    ← 10 unanswerable questions — hallucination benchmark (sealed)
│   ├── alembic.ini                    ← Database migration configuration
│   ├── pyproject.toml                 ← Python project config (ruff, mypy, pytest settings)
│   └── .env                           ← Real, filled-in env file — get from your lead, git-ignored
│
├── 📁 autorag-client/                 ← WEB DASHBOARD (Next.js 15)
│   ├── app/                           ← Pages (pipelines, evaluate, experiments, audit log, settings)
│   ├── components/                    ← Reusable UI pieces (cards, charts, tables, navigation)
│   ├── features/                      ← Feature modules (pipeline, evaluation, deployment)
│   ├── hooks/                         ← React hooks for fetching data and managing state
│   ├── services/                      ← API client functions (how frontend talks to backend)
│   ├── types/                         ← TypeScript type definitions
│   └── tests/                         ← Frontend unit and component tests
│
├── 📁 vscode-extension/               ← DEVELOPER TOOL (VS Code Extension)
│   │                                    Lets engineers query pipelines from their code editor
│   └── src/                           ← Extension source code (TypeScript)
│
├── 📁 infra/                          ← AWS INFRASTRUCTURE AS CODE (Terraform)
│   ├── bootstrap/                     ← One-time setup: AWS Secrets Manager + provider config
│   ├── modules/
│   │   ├── vpc/                       ← Virtual Private Cloud — isolated network on AWS
│   │   ├── ecr/                       ← Container image registry (stores packaged app versions)
│   │   ├── alb/                       ← Load balancer — distributes web traffic
│   │   ├── iam_core/                  ← Permissions — what the app is allowed to do on AWS
│   │   ├── ecs_fargate/               ← Serverless container hosting — runs the application
│   │   ├── rds/                       ← ⚠️ Legacy stub — replaced by Supabase PostgreSQL
│   │   └── s3_buckets/                ← ⚠️ Legacy stub — replaced by Supabase Storage
│   ├── environments/
│   │   ├── dev.tfvars.example         ← Dev environment configuration template
│   │   └── staging.tfvars.example     ← Staging environment configuration template
│   └── ci/                            ← Blue/Green ECS deployment reference configuration
│
├── 📁 observability/                  ← MONITORING & ALERTING
│   ├── prometheus/                    ← Collects performance numbers from the application
│   ├── grafana/dashboards/            ← Visual dashboards (error rates, latency, scores)
│   ├── alerts/                        ← Alert rules (fires when error rate > 1%, latency > 3s)
│   └── slo/                           ← Service Level Objectives — target uptime and performance
│
├── 📁 security/                       ← SECURITY SCANNING CONFIGURATION
│   ├── README.md                      ← Security tool guide + local run instructions
│   ├── .gitleaks.toml                 ← Scans for accidentally committed passwords and API keys
│   ├── bandit.yaml                    ← Python code security scanner (SQL injection, eval() usage)
│   ├── dependency-policy.md           ← Rules for adding new packages (CVE thresholds, licenses)
│   └── guardrails/                    ← AI safety governance (policies + test datasets)
│       ├── policies/                  ← PII policy, hallucination policy, compliance policy
│       └── test-datasets/             ← Adversarial questions + jailbreak prompt test sets
│
├── 📁 architecture/                   ← HUMAN-READABLE ARCHITECTURE DOCS
│   ├── README.md                      ← Navigation index for leads and reviewers
│   └── adr-index.md                   ← All 8 technology decisions summarised
│
├── 📁 scripts/                        ← UTILITY SCRIPTS
│   ├── dev-setup.sh                   ← First-time setup script (Mac/Linux)
│   ├── dev-setup.ps1                  ← First-time setup script (Windows)
│   ├── check-stack-sync.sh            ← Detects stale/wrong technology references in code
│   ├── check-stack-sync.ps1           ← Same for Windows
│   └── post_pr_update.py              ← 8-pass post-PR auto-update (stale refs, links, HTML tracker, OCR fix, CHANGELOG/ROLLBACK sync)
│
├── 📁 project_docs/                   ← FORMAL PROJECT DOCUMENTS
│   │                                    BRD, PRD, Architecture, HLD, LLD, PROJECT_TREE
│   ├── PROJECT_TREE.md                ← Full annotated file tree with descriptions (v3.3)
│   ├── 1_Introduction/                ← Project introduction and overview
│   ├── 2_BRD/                         ← Business Requirements Document
│   ├── 3_PRD/                         ← Product Requirements Document
│   ├── 4_Architecture/                ← Architecture Design Document
│   ├── 5_HLD/                         ← High-Level Design
│   └── 6_LLD/                         ← Low-Level Design
│
├── 📄 README.md                       ← You are here
├── 📁 project-guides/                 ← PRIVATE TEAM GUIDES (local disk only — gitignored, not in repo)
│   ├── PROJECT_TREE.md                ← (moved to project_docs/PROJECT_TREE.md)
│   ├── ROLLBACK_STRATEGY.md           ← (moved to project_docs/ROLLBACK_STRATEGY.md)
│   ├── Git_Branching_Strategy_and_Team_Workflow_Guide.md ← Git workflow, branching strategy, PR process
│   ├── autorag-task-tracker.html      ← (moved to project_docs/autorag-task-tracker.html)
│   └── team-1/ … team-10/             ← One STARTER_KIT.md per team — task specs, acceptance criteria, branch names
├── 📄 docker-compose.yml              ← Cloud mode (default): 6 services — Redis, backend, frontend, Prometheus, Grafana (backend uses Supabase Cloud)
├── 📄 docker-compose.local.yml        ← Local-mode override: adds a disposable local Postgres — layer with -f, not standalone
├── 📄 Makefile                        ← Shortcut commands: make lint / make test / make format
├── 📄 package.json                    ← Node.js workspace root (manages frontend + extension)
├── 📄 turbo.json                      ← Turborepo config — runs tasks in parallel across workspaces
├── 📄 .prettierrc                     ← Code formatting rules for TypeScript/JSON/Markdown
├── 📄 .gitignore                      ← Files Git will never commit (.env, node_modules, __pycache__)
├── 📄 .gitattributes                  ← Ensures consistent line endings across Windows/Mac/Linux
└── 📄 .pre-commit-config.yaml         ← Hooks that run automatically before every git commit
```

### 📌 Project Files Explained (for beginners)

- **TASK_TRACKER.md**: Your daily reference for Phase (A-F), task ID (e.g., "D-2" = Phase D Task 2), team assignment, and status. Includes task naming convention guide. Single source of truth for all 28 team members.
- **.claude/memory/**: Institutional memory, team rosters, and operational learnings (team_allocations.md, MEMORY.md).

### 📋 Navigation & Cross-Links

**All major README files now include:**
- **Table of Contents** (📋) — Quick links to all sections with anchor navigation
- **Cross-Links to Related Docs** (📚) — Tables showing what to read for different purposes

Start with any README and use the cross-links to navigate between:
- Root [README.md](README.md) — Project overview and quick start
- Backend [autorag-server/README.md](autorag-server/README.md) — Python API and agents
- Frontend [autorag-client/README.md](autorag-client/README.md) — Next.js dashboard
- Infrastructure [infra/README.md](infra/README.md) — Terraform AWS setup
- Architecture [architecture/README.md](architecture/README.md) — System design
- Observability [observability/README.md](observability/README.md) — Monitoring
- AI Engineering OS [.claude/README.md](.claude/README.md) — Governance
- Project Tree [project_docs/PROJECT_TREE.md](project_docs/PROJECT_TREE.md) — File-by-file reference

> 💡 **Phase Structure**: All 7 phases (A–G) are ✅ complete — 107/107 tasks done. See [TASK_TRACKER.md](.claude/TASK_TRACKER.md) for full execution history and per-team breakdown.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 7. Before You Start — What You Need

> 💡 **What is a terminal?** On Mac: search for "Terminal" in Spotlight. On Windows: search for "PowerShell" in the Start menu.

### ✅ Complete Setup — Do These In Order

| Step | What to Do                          | Details                                          |
|------|-------------------------------------|--------------------------------------------------|
| **1** | Install Docker Desktop             | See [Step 1](#step-1--install-docker-desktop) below |
| **2** | Install Git                        | See [Step 2](#step-2--install-git) below         |
| **3** | Create a Supabase account          | See [Step 3](#step-3--create-a-supabase-account) below |
| **4** | Get your EURI API key              | See [Step 4](#step-4--get-your-euri-api-key) below |
| **5** | Verify all tools work              | See [Step 5](#step-5--verify-everything-is-installed) below |
| **6** | Clone the repo                     | [Section 8 → Step 6](#8-step-by-step-setup-guide) |
| **7** | Create your `.env` file            | [Section 8 → Step 7](#8-step-by-step-setup-guide) |
| **8** | Start everything with Docker       | [Section 8 → Step 8](#8-step-by-step-setup-guide) |
| **9** | Verify it's running                | [Section 10](#10-verify-everything-is-working)   |

---

### Step 1 — Install Docker Desktop

Docker runs all project services (database, backend, frontend) in containers — no manual installs needed.

- Download: [docker.com/get-started](https://www.docker.com/get-started/)
- After install, open **Docker Desktop** and wait for it to show "Engine running"
- Verify: `docker --version` → should print `Docker version 24.x or higher`

> 💡 Docker Desktop includes Docker Compose — installing Docker gives you both.

---

### Step 2 — Install Git

Git lets you download the project code and contribute changes.

- Download: [git-scm.com](https://git-scm.com/downloads)
- Verify: `git --version` → should print `git version 2.40.x or higher`

---

### Step 3 — Create a Supabase Account

Supabase provides the database, vector search, and file storage for this project.

1. Go to [supabase.com](https://supabase.com) → Sign up (free)
2. Create a new project — note your **project name** and **database password**
3. Go to **Settings → API** — you'll need these values in Step 7:
   - **Project URL** → `SUPABASE_URL`
   - **anon key** → `SUPABASE_KEY`
4. Go to **Settings → Database** → copy the **Session Pooler** connection string → `SUPABASE_DB_URL`

---

### Step 4 — Get Your EURI API Key

EURI is a unified gateway that provides access to Gemini, KiMi, Cohere, and embedding models.

- Get your key from your team lead (Mahesh / Bhavesh) — it starts with `euri-`
- You'll paste it into your `.env` file in Step 7 as `GEMINI_API_KEY` (and again as `KIMI_API_KEY` for the fallback provider) — the code reads these two var names even though the key itself is EURI-issued; there is no `EURI_API_KEY` variable

> ⚠️ **Cohere API key** is optional for local development — leave it blank if you don't have one.

---

### Step 5 — Verify Everything Is Installed

Paste these into your terminal — each should print a version number, not an error:

```bash
docker --version          # Expected: Docker version 24.x or higher
docker compose version    # Expected: Docker Compose version v2.x or higher
git --version             # Expected: git version 2.40.x or higher
```

> ⚠️ If any command says "command not found", go back and install that tool before continuing.

---

> ⚠️ **Running the backend natively (without Docker)?** If your team lead has asked you to run `autorag-server` directly on your machine, you also need:
>
> | Tool | Version | How to Install |
> |------|---------|---------------|
> | **Python** | 3.11 | [python.org/downloads](https://www.python.org/downloads/) |
> | **uv** *(Python package manager)* | Latest | `pip install uv` or [docs.astral.sh/uv](https://docs.astral.sh/uv/getting-started/installation/) |
>
> Then set up the backend:
> ```powershell
> cd autorag-server
> uv venv          # Create virtual environment
> uv sync          # Install all Python packages
> ```
> See [Section 18: Troubleshooting](#18-troubleshooting-common-problems) if you hit errors on Windows.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 8. Step-by-Step Setup Guide

> ✅ Complete Steps 1–5 in [Section 7](#7-before-you-start--what-you-need) first, then continue here.

---

### Step 6 — Get the Code

```bash
git clone https://github.com/euron-sudh/PROJECT-6-AutoRAG-Architect.git
cd PROJECT-6-AutoRAG-Architect
```

> 💡 `git clone` downloads a full copy of the project to your machine. `cd` moves your terminal into that folder.
> If you're an internal team member, use the repo URL shared by your lead instead.

---

### Step 7 — Get Your Environment File

> 💡 An **environment file** (`.env`) is a private text file that holds secret values like API keys. It is never committed to Git — it stays only on your machine.

No `.env.example` template exists — this project's secrets policy is that
team leads (Mahesh / Bhavesh) distribute the real, pre-filled `.env` file
directly to each team member. **Do not create your own from scratch.** Ask
your lead for the file, then place it at the repo root as `.env` and copy
the same file into `autorag-server/.env` and `autorag-client/.env`.

Your real `.env` will look like this (values below are illustrative — get
the actual values from your lead, never invent your own):

```env
# ── AI APIs (EURI Unified Gateway) ──────────────────────────────
# EURI gateway unifies all LLM + embedding providers (Gemini, KiMi, Cohere).
# The var names below are GEMINI_API_KEY/KIMI_API_KEY, not EURI_API_KEY — the
# code (app/core/config.py) reads them by these names even though the value
# is an EURI-issued key (prefix "euri-").
GEMINI_API_KEY=paste-your-euri-gateway-key-here
KIMI_API_KEY=paste-your-euri-gateway-key-here

# ── Supabase (Database + Vector Search + Storage) ────────────────
# Get these from: supabase.com → your project → Settings → API
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-public-key-here
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project-id.supabase.co:5432/postgres

# ── Database (Supabase Cloud — same DB Docker Cloud mode uses by default) ─
DATABASE_URL=postgresql+asyncpg://postgres:your-password@db.your-project-id.supabase.co:5432/postgres

# ── Cache & Task Queue ──────────────────────────────────────────
REDIS_URL=redis://localhost:6379

# ── Safety Settings ───────────────────────────────────────────────
PII_MASKING_ENABLED=false       # Set to true in staging and production
UNIFIED_SCORE_GATE=0.70         # Must be 0.85 in staging and production

# ── Notifications (Optional — leave blank for local dev) ─────────
SENDGRID_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```

> 🔑 **Getting your keys:**
> - **GEMINI_API_KEY** / **KIMI_API_KEY**: Same EURI gateway key, from your EURI API provider dashboard (unified gateway for Gemini, KiMi, Cohere) — pasted into both var names
> - **Supabase values**: Go to [supabase.com](https://supabase.com) → create project → Settings → API tab
>   - Copy **Project URL** → `SUPABASE_URL`
>   - Copy **anon key** → `SUPABASE_KEY`
>   - Database tab → copy connection string → `SUPABASE_DB_URL`
> 
> **This is just the essentials — the real `.env` from your lead has the full variable set.**

---

### Step 8 — Start Everything with Docker

> 🌍 **IMPORTANT:** Run all `docker compose` commands from the **PROJECT ROOT** (`PROJECT-6-AutoRAG-Architect/`), NOT from inside `autorag-server/` or `autorag-client/`.

**First run** (builds images — takes 2–3 minutes):

```bash
# 📍 PROJECT ROOT
docker compose up --build
```

On first run, Docker will:
1. Build container images for the backend and frontend
2. Start Redis (task queue + cache)
3. Start the FastAPI backend (on port 8000) — connects to Supabase Cloud via your `.env`
4. Start the Next.js frontend (on port 3000)
5. Start Prometheus (metrics, on port 9090)
6. Start Grafana (dashboards, on port 3001)
7. Automatically apply all database migrations (against Supabase Cloud)

**Subsequent runs** (images already built — instant):

```bash
docker compose up
```

You should see all 6 services start:

```
autorag-server    | INFO:     Uvicorn running on http://127.0.0.1:8000
autorag-client    | ▲ Next.js 15.x.x
autorag-client    | ✓ Ready in 2.1s
autorag-redis     | * Ready to accept connections
prometheus        | level=info msg="Listening on" address=:9090
grafana           | t=2026-05-29 msg="Server started"
```

> ⚠️ If you see "Cannot connect to the Docker daemon", open **Docker Desktop** first, wait for it to show "Engine running", then retry.

**Run in the background** (releases your terminal):

```bash
docker compose up -d
docker compose ps              # Check what's running
docker compose logs -f         # Watch live logs
```

**Stop everything:**

```bash
docker compose down            # Stop all services
docker compose down -v         # Stop + wipe Redis volume (Cloud mode has no local DB to wipe)
```

[↑ Back to Table of Contents](#-table-of-contents)

---

## 9. Starting the Project

> ✅ **Step 9 is complete** — Section 8 Step 8 above starts the project. Once `docker compose up` is running, proceed directly to [Section 10: Verify Everything Is Working](#10-verify-everything-is-working).

[↑ Back to Table of Contents](#-table-of-contents)

---

## 10. Verify Everything Is Working

Once `docker compose up` is running, open these URLs in your browser:

| URL | What You Should See | What It Confirms |
|-----|--------------------|--------------------|
| [http://localhost:3000](http://localhost:3000) | AutoRAG dashboard (dark theme, login page) | ✅ Frontend is working |
| [http://localhost:8000/health](http://localhost:8000/health) | `{"status":"healthy","version":"3.0.0","timestamp":"2026-07-02T00:00:00Z","environment":"local"}` | ✅ Backend API is working |
| [http://localhost:8000/docs](http://localhost:8000/docs) | Interactive Swagger API documentation | ✅ API docs are live |
| [http://localhost:9090](http://localhost:9090) | Prometheus — shows all metrics | ✅ Metrics collection is running |
| [http://localhost:3001](http://localhost:3001) | Grafana — pre-configured dashboards | ✅ Observability is running (login: admin / value of `GRAFANA_PASSWORD` in .env) |
| [https://app.supabase.com](https://app.supabase.com) | Your Supabase project dashboard | ✅ Remote database is connected |

> 🎉 All six working? Your setup is complete. You're ready to start development.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 11. Daily Developer Commands

> 💡 **Before running any command — know where you should be.** This section is organized by where each command runs. Always check the 📍 location tag.

### 🌍 Command Locations — Where To Run Each Command

**Most commands run from the project root.** Some special ones run inside Docker containers.

| Location | What's Here | Which Commands |
|----------|------------|-----------------|
| **📍 Project Root** (`PROJECT-6-AutoRAG-Architect/`) | docker-compose.yml, Makefile, package.json | `docker compose`, `make`, `npm` commands |
| **📍 Inside autorag-server/** | FastAPI backend code, migrations, tests | `uv run` commands (for Python) |
| **📍 Inside autorag-client/** | Next.js frontend code, components, tests | `npm run` commands (for frontend) |
| **🐳 Inside Docker Container** | Running `docker compose exec ...` | Backend/frontend checks while services run |

---

These are the commands you'll use regularly while working on the project.

### 📍 Code Quality Checks (Quick — No Docker needed)

**Run from PROJECT ROOT**

```bash
# 📍 PROJECT ROOT
make lint          # Check Python + TypeScript for errors and style issues
make format        # Auto-fix formatting across Python + TypeScript
make typecheck     # Verify all data types are used correctly (catches bugs early)
make sync-check    # Scan for stale technology references (old tool names)
make security      # Run bandit SAST + gitleaks secret scan locally
```

> 💡 These use `make` which works locally without Docker. Fast to run while coding.

### 📍 Running Tests

**Run from PROJECT ROOT**

```bash
# 📍 PROJECT ROOT
make test          # Run all backend tests (pytest)
```

> 💡 Tests require your local environment to be set up (Python + Node.js). If you only have Docker, use `docker compose exec autorag-server pytest -q` instead.

### 📍 Docker — Running & Monitoring Services

**Run all these commands from the PROJECT ROOT (`PROJECT-6-AutoRAG-Architect/`)**

```bash
# ── Start / Stop All Services ─────────────────────────────────────────
# 📍 PROJECT ROOT
docker compose up --build          # Build images + start all 6 services (Cloud mode)
docker compose up                  # Start services (images already built)
docker compose up -d               # Start in background (releases your terminal)
docker compose down                # Stop all services
docker compose down -v             # Stop + wipe Redis volume (Cloud mode has no local DB to wipe)

# ── Check Status While Running ─────────────────────────────────────────
# 📍 PROJECT ROOT
docker compose ps                  # List running services + their status
docker compose logs -f             # Watch live logs from ALL services
docker compose logs -f autorag-server      # Watch just backend logs
docker compose logs -f autorag-client      # Watch just frontend logs
docker compose logs -f autorag-redis       # Watch cache logs
# Note: no local database logs in Cloud mode (default) — check the Supabase
# dashboard for DB-side issues. Local mode adds: docker compose logs -f autorag-postgres-local
```

> 💡 **Remember:** `docker compose` always runs from where `docker-compose.yml` is located — the **PROJECT ROOT**, never from inside subdirectories.

### 🐳 Code Quality Checks Inside Docker Containers

**These commands run inside containers (while services are running from PROJECT ROOT)**

```bash
# ── Backend Python Checks (Inside autorag-server container) ────────────
# 📍 PROJECT ROOT (docker compose exec runs the command INSIDE the container)
docker compose exec autorag-server ruff check app/
docker compose exec autorag-server ruff format app/
docker compose exec autorag-server mypy app/
docker compose exec autorag-server pytest -q              # Backend tests

# ── Frontend TypeScript Checks (Inside autorag-client container) ───────
# 📍 PROJECT ROOT
docker compose exec autorag-client npm run lint
docker compose exec autorag-client npm run format
docker compose exec autorag-client npm run typecheck
docker compose exec autorag-client npm test               # Frontend tests
```

> 🔧 **How docker compose exec works:** You specify the container name (e.g., `autorag-server`) and the command to run INSIDE it. Perfect for running checks without installing Node.js or Python on your laptop.

### 🐳 Database Migrations (Requires Docker Running)

Migrations run automatically on `docker compose up`. To run manually:

```bash
# 📍 PROJECT ROOT (services must be running with docker compose up)

# Apply new migrations to the database
docker compose exec autorag-server uv run alembic upgrade head

# Roll back all migrations (destroys all tables — use with caution!)
docker compose exec autorag-server uv run alembic downgrade base

# Create a new migration file (you'll edit it, then apply it)
docker compose exec autorag-server uv run alembic revision --autogenerate -m "describe your change"
```

> ⚠️ **Migrations inside Docker:** You're running `alembic` commands INSIDE the `autorag-server` container. The database connection comes from the `.env` file (same one Docker sees).

### 📍 Git Workflow — How to Submit Code

**Run from PROJECT ROOT**

```bash
# 📍 PROJECT ROOT

# Create a feature branch
git checkout -b feature/your-feature-name

# ... make your changes, save files ...

# Stage your changes
git add .

# Commit (pre-commit hooks run automatically — they check for banned v2.4 terms)
git commit -m "feat: describe what you did"

# Push to GitHub
git push origin feature/your-feature-name

# Then open a Pull Request in GitHub, targeting the 'development' branch
```

> ⚠️ **Never push directly to `main`**. All code must go through `development` first, then `staging`, then `main`. This ensures every change passes the full quality gate.

[↑ Back to Table of Contents](#-table-of-contents)

---

> ### ✅ Step 10 — Now What?
>
> **You have completed the full setup sequence.** All 6 services are running (Cloud mode).
>
> **Your next step:** Open [`.claude/TASK_TRACKER.md`](.claude/TASK_TRACKER.md) → find your team → pick your assigned task → start coding.
>
> The sections below (11–18) are **reference material** — open them when you need them, not all at once.

---

---
<!-- ══════════════════════════════════════════════════════════════════════ -->
<!-- REFERENCE SECTIONS — Read on demand, not in sequence                  -->
<!-- ══════════════════════════════════════════════════════════════════════ -->
---

## 12. API Endpoints — 24 of 38 URLs

> 💡 An **API endpoint** is a URL that the frontend (or any other system) calls to make something happen. The table below walks through 24 core endpoints, all starting with `/api/v1/` — the original 14 plus a 10-route Documents management vertical slice (list/detail/update/delete/reprocess/bulk-ops/export) added 11-Jul-2026. The real total is **38 route-decorator-verified endpoints** (verified 16-Jul-2026: `grep -rE "^\s*@router\.(get|post|put|patch|delete)\(" autorag-server/app/routes/*.py | wc -l`) — the other 14 (experiments, projects, runs, retrieve, approve, diagnose, improve, observe, and 3 more deploy routes + 5 more pipeline routes) aren't walked through individually here; see `autorag-server/app/routes/` for the complete set.

All responses follow this standard format — every single endpoint, every time:

```json
{
  "status": "success",
  "data": { "...the actual result goes here..." },
  "error": null,
  "request_id": "a unique ID for this specific request"
}
```

All requests must include this header: `X-Trace-ID: your-trace-id`
> 💡 **X-Trace-ID** is a unique tag attached to every request so it can be tracked through all 9 agents end-to-end. Like a tracking number for a parcel.

| # | Method | Endpoint | What It Does |
|---|--------|----------|-------------|
| 1 | `POST` | `/api/v1/configurator` | 6-step setup wizard — collects settings and generates a pipeline configuration |
| 2 | `POST` | `/api/v1/ingest` | Upload documents → extract text → hide private data → split into chunks → index for search |
| 3 | `POST` | `/api/v1/pipelines` | Create a new pipeline or create a new version of an existing one |
| 4 | `POST` | `/api/v1/evaluate` | Run the 3-layer quality check (Unified Score + RAGAS metrics + hallucination test) |
| 5 | `GET` | `/api/v1/score/{run_id}` | Get the evaluation results and a breakdown of what failed and why |
| 6 | `POST` | `/api/v1/diagnose` | Classify the failure into one of 5 root-cause categories |
| 7 | `POST` | `/api/v1/improve` | Generate 3+ alternative pipeline configurations with different settings to try |
| 8 | `POST` | `/api/v1/approve` | Submit a deployment decision — automatic (score passed) or manual (human reviewed) |
| 9 | `POST` | `/api/v1/deploy/{run_id}` | Deploy the approved pipeline to AWS using Blue/Green strategy |
| 10 | `POST` | `/api/v1/deploy/rollback` | Instantly revert to the previous deployment |
| 11 | `GET` | `/api/v1/query` | Ask a question to the live deployed pipeline — returns an AI-generated answer |
| 12 | `GET` | `/api/v1/experiments` | List all pipeline variants tried, with their scores and score improvements |
| 13 | `GET` | `/api/v1/audit-log` | Read the immutable audit trail — every action ever taken, permanently recorded |
| 14 | `GET` | `/api/v1/jobs/{job_id}` | Check the progress of a long-running background job (agent loops take time) |
| 15–24 | various | `/api/v1/documents/*` | Documents management: list (filter/sort/paginate), get detail, get processing status, update tags/categories, delete/archive, reprocess, bulk delete/archive/reprocess, export metadata CSV |

> 📬 **Postman collections** for all 38 endpoints are in [`project_docs/`](project_docs/) — import them to test the API interactively without writing code.

### 🔒 Frozen Contracts — These Values Are Non-Negotiable

The 38 endpoints (and their response formats) are locked in frozen contracts that require Architecture Review to change:

| Contract | Reference | Frozen Value |
|----------|-----------|--------------|
| **API Specification v1.1** | [`.claude/docs/API_SPEC.md`](.claude/docs/API_SPEC.md) | All 38 endpoints, request/response schemas, HTTP status codes — bumped from v1.0 on 11-Jul-2026 to fix a documented backend/frontend contract drift (see spec changelog) |
| **Database Schema v1.0** | [`.claude/docs/DB_SCHEMA.md`](.claude/docs/DB_SCHEMA.md) | Table definitions, indexes, embedding dimension (768 for Gemini Embedding 2) |
| **GraphState Ownership v1.0** | [`.claude/docs/GRAPH_STATE.md`](.claude/docs/GRAPH_STATE.md) | Field ownership map for all 9 agents, state transitions |

> 🛡️ **Critical frozen values:** Embedding dimension = **768**, Rollback endpoint = **/api/v1/deploy/rollback**, Health checks = **/health** (container) + **/api/v1/health** (application).

[↑ Back to Table of Contents](#-table-of-contents)

---

## 13. Deployment & Quality Gates

### The Unified Score — How Deployment Decisions Are Made

The **Unified Score** is a single number between **0.0 and 1.0** that summarizes how well a pipeline performs. It combines five measurements with these weights:

```
Unified Score = (0.25 × Recall)          [Can it find relevant documents?]
              + (0.35 × Quality)         [Is the answer clear & complete?]
              + (0.25 × Faithfulness)    [Does it stick to the documents?]
              − (0.10 × Latency Penalty) [Is it fast enough?]
              − (0.05 × Cost Penalty)    [Is it cheap enough to run?]
```

### 🎯 What Your Score Means

```
┌─────────────────────────────────────────────────────────────┐
│ 🟢 Score ≥ 0.85 : AUTO-DEPLOY                              │
│ Pipeline automatically promoted to production                │
│ ✅ Fast, accurate, faithful, efficient                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 🟡 Score 0.70 – 0.84 : MANUAL APPROVAL NEEDED              │
│ Mahesh / Bhavesh receive email + WhatsApp notification      │
│ They review and click "Approve" or "Reject"                 │
│ ⏳ Good quality, but not quite production-ready             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 🔴 Score < 0.70 : HARD STOP                                │
│ Deployment is blocked; retrain required                     │
│ Diagnoser + Improver loop runs automatically                │
│ ❌ Not safe for production                                  │
└─────────────────────────────────────────────────────────────┘
```

### ⚠️ The Hallucination Kill Switch

If **Faithfulness score < 0.5** — meaning the AI is making things up that aren't in your documents — deployment is **permanently blocked**. This overrides everything:
- Total score can be 0.99, doesn't matter
- Scores between 0.70–0.84 (normally need approval) become auto-blocked
- No exceptions, no overrides
- **Why?** Hallucinating answers destroy user trust more than any other failure

### 📖 What Each Component Means

| Metric | What It Measures | Good ≥ | Example |
|--------|-----------------|--------|---------|
| **Recall@5** | Out of top 5 chunks, how many are relevant? | 0.85 | 4.25 / 5 chunks matched the question |
| **Quality** | Is the answer clear, complete, and useful? | 0.80 | "Yes, here's the process with 3 examples" vs "maybe" |
| **Faithfulness** | Does the answer stick to the documents? | 0.80 | Answers facts from docs, not inventions |
| **Latency** | How fast is the response? (measured in seconds) | < 3s | User waits ~2 seconds before getting an answer |
| **Cost** | How expensive is each query? (measured in $ or tokens) | < $0.10 | Running 1,000 queries = < $100 cost |

### After Deployment — Automatic Rollback

The system monitors the live pipeline for **10 minutes** after every deployment (this is called the **canary window**). If any of these problems appear, it **automatically switches back to the previous version** with zero manual action:

| Trigger | Threshold |
|---------|----------|
| Error rate | More than 1% of requests failing |
| Response time | 95th percentile slower than 3 seconds |
| Score drop | Unified Score drops more than 0.10 from baseline |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 14. CI/CD Pipeline — Automated Quality Control

**CI/CD** = Continuous Integration / Continuous Deployment. Every time you push code to GitHub, an automated pipeline runs **8 checks in sequence**. Code only reaches production if it passes all of them. **Total time: ~15 minutes**.

### 🔄 The 8-Stage Pipeline

```
Step 1: You push to GitHub
    ↓
┌────────────────────────────────────────┐
│ Stage 1: Lint Check (1 min)            │
│ Checks: Code style, formatting, typos  │
│ Tools: ruff (Python), ESLint (JS/TS)   │
│ Fails if: Code doesn't match style     │
└────────────────────────────────────────┘
    ↓
┌────────────────────────────────────────┐
│ Stages 2-3: Test Suites (3 min)        │
│ Runs: Unit tests + integration tests   │
│ With: Real Supabase + Redis instances  │
│ Fails if: Any test fails               │
└────────────────────────────────────────┘
    ↓
┌────────────────────────────────────────┐
│ Stage 4: Build Docker Image (3 min)    │
│ Creates: Container image for AWS       │
│ Pushes to: AWS ECR (image registry)    │
│ Fails if: Build breaks                 │
└────────────────────────────────────────┘
    ↓
┌────────────────────────────────────────┐
│ Stage 5: Deploy to Staging (2 min)     │
│ Environment: Real AWS, real config     │
│ Tests: Production-like conditions      │
│ Fails if: Performance is bad           │
└────────────────────────────────────────┘
    ↓
┌────────────────────────────────────────┐
│ Stage 6: Smoke Test (1 min)            │
│ Runs: 5–10 critical user scenarios     │
│ Checks: Speed < 3s, no errors          │
│ Fails if: Any scenario breaks          │
└────────────────────────────────────────┘
    ↓
┌────────────────────────────────────────┐
│ Stage 7: Manual Approval ⏳            │
│ Waits for: Mahesh or Bhavesh           │
│ They review: metrics, test results     │
│ Actions: "Approve" or "Reject"         │
└────────────────────────────────────────┘
    ↓
┌────────────────────────────────────────┐
│ Stage 8: Deploy to Production (3 min)  │
│ Method: Blue/Green (two versions)      │
│ Monitoring: 10-minute "canary window"  │
│ Auto-rollback if: Error rate > 1%      │
└────────────────────────────────────────┘
    ↓
✅ Your code is live in production!
   (Deployed via blue/green, auto-rollback enabled)
```

### 📊 What Happens at Each Stage

| Stage | Purpose | Time | Failure Reason |
|-------|---------|------|---|
| 1️⃣ Lint | Code style check | 1 min | Doesn't match house style |
| 2️⃣–3️⃣ Tests | Unit + integration | 3 min | Any test fails |
| 4️⃣ Build | Create container | 3 min | Compilation breaks |
| 5️⃣ Staging | Production-like test | 2 min | Performance issues |
| 6️⃣ Smoke | Run critical paths | 1 min | A core feature breaks |
| 7️⃣ Manual | Human review | ⏳ varies | Reviewer says "reject" |
| 8️⃣ Production | Live deploy + monitor | 3 min | Error rate spikes / auto-rollback |

### 💡 Key Concepts

**Staging** — A copy of production (real AWS, real databases, real config) used for testing WITHOUT affecting real customers

**ECR** — AWS container image registry where compiled code gets stored (like Docker Hub for your project)

**Smoke Test** — Quick high-level tests that check if the system is obviously broken (fast, catches major issues)

**Blue/Green Deployment** — Two identical versions running side-by-side; traffic switches to the new one only after health checks pass. Enables instant rollback.

**Canary Window** — 10-minute monitoring period after deployment where the system watches for errors. If error rate > 1% or latency spikes, automatic rollback is triggered.

### ⬇️ Which Branches Trigger Which Stages

| Branch | Stages That Run |
|--------|-----------------|
| `development` | Stages 1–3 (lint + unit tests + integration) |
| `staging` | Stages 1–6 (includes staging deploy + smoke test) |
| `main` | All 8 stages (production deployment) |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 15. Environments — Local vs Dev vs Production

> 💡 An **environment** is a separate copy of the system with its own database, settings, and level of strictness. This prevents development work from accidentally affecting real users.

| Environment | Who Uses It | Database | AI Model | PII Masking | Score Gate |
|-------------|------------|---------|----------|-------------|-----------|
| **local** | Individual developer on their laptop | Supabase Cloud (dev tier) — Docker Cloud mode default; disposable local Postgres available via `docker-compose.local.yml` opt-in | Gemini 3.5 (last resort) | Optional | 0.70 |
| **dev** | Shared team integration branch | Supabase (dev project) | Gemini API (real) | Required | 0.70 |
| **staging** | Pre-production validation | Supabase (staging project) | Gemini API (real) | Required | 0.85 |
| **production** | Live system used by real users | Supabase (production project) | Gemini Flash 3.5 → KiMi → Gemini 3.5 | Required | 0.85 |

> 🔒 **Three rules that are never broken, regardless of urgency:**
> 1. Real customer data is **never** used in `local` or `dev` environments
> 2. `.env` files are **never** committed to Git
> 3. Secrets (API keys, passwords) live **only** in AWS Secrets Manager in staging/production — never in code

[↑ Back to Table of Contents](#-table-of-contents)

---

## 16. What Runs Automatically

The system has **4 layers of automated quality checks**. You don't need to do anything — they happen by themselves.

### Layer 1: During Development (Claude Code Hooks)

When you save a file in your editor, these hooks fire instantly:

| Hook | What It Does |
|------|-------------|
| `lint-on-edit.ps1` | Automatically lints and formats the file you just saved |
| `auto-memory-log.ps1` | Logs your changes to `.claude/SESSION_LOG.md` for later review |

> ⚠️ **First-time setup:** These require pre-commit to be installed (see below).

### Layer 2: Before You Commit (Pre-Commit Hooks)

When you type `git commit`, these checks run automatically and can block the commit if something's wrong:

| Hook | What It Checks | What Happens If It Fails |
|------|---|---|
| `check-stack-sync` | Scans code for banned old-technology names (v2.4 references) | ❌ Blocks commit; tells you which file has the stale reference |
| `ruff` | Checks Python code style and auto-fixes formatting issues | ✅ Auto-fixes issues; commit still goes through |
| `pre-commit-hooks` | Validates YAML/JSON syntax, checks for merge conflicts, blocks hardcoded secrets | ❌ Blocks commit; tells you what's wrong |

**One-time setup** (if not already done via `make setup`):
```bash
uv run pre-commit install
```

### Layer 3: When You Push to GitHub (GitHub Actions — CI/CD Pipeline)

The 8-stage automated pipeline runs on every push and every pull request:

```
Lint → Unit Tests → Integration Tests → Build + Push to Registry → Deploy to Staging → Smoke Test → Manual Approval → Production Deploy
```

**Full details:** See [Section 14: CI/CD Pipeline](#14-cicd-pipeline--automated-quality-control)

### Layer 4: Security Scanning (Daily)

Every day at midnight, GitHub Actions runs:

| Scan | What It Checks |
|------|---|
| **Dependency Audit** | All npm/Python packages for known CVE vulnerabilities |
| **Secret Scanning** | Code for accidentally committed API keys, passwords, tokens |
| **Code Security** | Python code for SQL injection, unsafe eval(), other SAST issues |

---

### Check Technology Drift Manually

The **drift check** scans all files for banned old-technology references (v2.4 naming) sneaking back in:

```bash
make sync-check
# or directly:
bash scripts/check-stack-sync.sh    # Mac/Linux
./scripts/check-stack-sync.ps1      # Windows
```

[↑ Back to Table of Contents](#-table-of-contents)

---

## 17. Key Project Files & Governance

> 💡 This project uses a `.claude/` folder as an **AI Engineering Operating System**. AI coding assistants (Claude Code, GitHub Copilot) are configured to read these files before generating any code — ensuring they follow project rules automatically.

| File or Folder | What It Is | When You Should Read It |
|---------------|-----------|------------------------|
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Master governance contract — 18 coding rules, forbidden patterns, definitions of done | **Before writing any code** |
| [.claude/PLAN.md](.claude/PLAN.md) | 7-phase roadmap (Phase A–G), phase goals, 28-engineer team assignments | At the start of each phase |
| [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | **Unified execution board** — single source of truth for all 28 team members. Shows Phase (A-F), Task ID (D-1, D-2), Team, Status, Blockers, Task naming convention | **Every day** — your task status, phase, and current blockers |
| `project_docs/autorag-task-tracker.html` | **Live visual task tracker** — all 107 tasks across phases A–G, sprint boards, team assignments, dependency flow | **Any time** — visual overview of all sprint progress |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Frozen technical contracts, lessons learned, anti-patterns to avoid | When something feels unclear |
| [.claude/specs/stack.md](.claude/specs/stack.md) | Complete technology stack with exact versions and rationale | Before adding any new dependency |
| [.claude/specs/database.md](.claude/specs/database.md) | All 10 database table definitions, naming rules, index strategy | Before any database work |
| [.claude/specs/agents/](.claude/specs/agents/) | Interface contracts for each of the 9 AI agents | When building or modifying agent nodes |
| [.claude/adr/](.claude/adr/) | Architecture Decision Records — why each major technology was chosen | When you wonder "why are we using X?" |
| [.claude/rules/coding-standards.md](.claude/rules/coding-standards.md) | Full 18-rule enforcement detail — the complete reference | During code reviews |
| [architecture/README.md](architecture/README.md) | Human-readable architecture index (links into specs/) | When reviewing the overall system design |
| [security/README.md](security/README.md) | Security scanning tools + how to run them locally | Before any security-sensitive work |
| `project-guides/Git_Branching_Strategy_and_Team_Workflow_Guide.md` (local disk — gitignored) | Git branching strategy, developer workflow, PR process, branch protection rules | Any git or GitHub workflow question |
| `project_docs/ROLLBACK_STRATEGY.md` | Per-task + per-team rollback commands, emergency ECS rollback steps | When a merged PR needs to be reverted |

### When Files Conflict — This Order Wins

```
CLAUDE.md  →  adr/  →  rules/  →  specs/  →  docs/  →  PRD documents
(highest)                                                  (lowest)
```

[↑ Back to Table of Contents](#-table-of-contents)

---

## 18. Troubleshooting Common Problems

### 🔴 `docker compose up -d` fails immediately

**Most likely cause:** Docker Desktop is not running.
**Fix:** Open the Docker Desktop application on your machine. Wait until the whale icon in your system tray stops animating (fully started). Then retry.

---

### 🔴 `npm install` fails with "No workspaces found" or package errors

**Most likely cause:** Running `npm install` from inside the `autorag-client/` subfolder instead of the project root.
**Fix:**
```bash
cd ..    # Go up one level until you're at PROJECT-6-AutoRAG-Architect/
npm install
```

---

### ✅ There's a `node_modules/` folder at the project root — is that normal?

**Yes, completely normal.** When `npm install` runs at the repo root, npm creates one shared `node_modules/` folder that serves both `autorag-client/` and `vscode-extension/` at once. This is called **workspace hoisting** — it avoids duplicating packages. It is blocked by `.gitignore` and will never be committed to Git.

---

### 🔴 `npm run dev` fails with "Module not found: Can't resolve '@supabase/ssr'" (or any other package)

**Cause:** `node_modules/` is stale — the package is correctly listed in `autorag-client/package.json`, but your local `node_modules/` was installed before it was added (or got partially wiped).
**Fix:**
```bash
cd PROJECT-6-AutoRAG-Architect    # repo root, not autorag-client/
npm install                        # re-syncs node_modules to match package.json
npm run dev --workspace=autorag-client
```
Because of workspace hoisting (see above), the package lands in the **root** `node_modules/@supabase/`, not `autorag-client/node_modules/` — don't be alarmed if it's missing from the subfolder, that's expected.

---

### 🔴 `uvicorn: command not found`

**Cause:** Either Python packages aren't installed, or you're running `uvicorn` directly instead of through `uv run`.
**Fix:**
```bash
cd autorag-server
uv venv                              # Create virtual environment first
uv sync --all-groups                 # Install all Python packages
uv run uvicorn app.main:app --reload # Always use "uv run" prefix
```

---

### 🔴 `uv run` fails with "Failed to parse `uv.lock`" / TOML parse error

**Cause:** `autorag-server/uv.lock` has an unresolved git merge conflict committed into it (literal `<<<<<<<`/`=======`/`>>>>>>>` markers). This happened once already (29-Jun-2026 merge of the Improver agent branch) and broke `uv run` for everyone until found and fixed.
**Fix:**
```bash
cd autorag-server
grep -n "^<<<<<<<\|^=======\|^>>>>>>>" uv.lock   # confirm conflict markers are the cause
rm uv.lock
uv lock                                          # regenerates cleanly from pyproject.toml
uv sync --all-groups
```

---

### 🔴 Backend starts but crashes with `ModuleNotFoundError: No module named 'X'`

**Cause:** A package is imported in `autorag-server/app/` but missing from `pyproject.toml`'s `dependencies` list — `uv sync` only installs what's declared, so the import succeeds in someone's already-populated `.venv` but fails for everyone else. (Happened with `mlflow`, used by `app/services/mlflow_service.py` for Rule 86 experiment tracking — was never added to `pyproject.toml`.)
**Fix:** Add the missing package to `dependencies = [...]` in `autorag-server/pyproject.toml`, then:
```bash
cd autorag-server
uv lock
uv sync --all-groups
```

---

### 🔴 Backend starts but immediately crashes with "SUPABASE_URL not set"

**Cause:** Your `.env` file is missing, or the Supabase values are still the placeholder template text.
**Fix:** Open `.env` and replace `paste-your-euri-gateway-key-here` and similar placeholders with real values from your EURI dashboard and Supabase project dashboard.

---

### 🔴 `uv run alembic upgrade head` fails

**Cause 1:** `DATABASE_URL` in `.env` is wrong or unreachable (this points at Supabase Cloud by default — verify network access, not a local container).
**Cause 2:** If you're deliberately using Local mode (`-f docker-compose.local.yml`), the local Postgres container may not be running yet.
**Fix:**
```bash
# Cloud mode (default) — verify DATABASE_URL is a reachable Supabase connection string
cd autorag-server
uv run alembic upgrade head # Try again

# Local mode only — check the local Postgres container
docker compose -f docker-compose.yml -f docker-compose.local.yml ps   # is postgres "running (healthy)"?
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d postgres
```

---

### 🔴 `uv trampoline failed to canonicalize script path` (Windows)

**Cause:** Windows uv bug when the project path contains spaces.
**Fix:** Bypass the trampoline by running alembic as a Python module:
```powershell
cd autorag-server
uv venv
.venv\Scripts\Activate.ps1
uv sync
python -m alembic upgrade head
```

---

### 🔴 `ConnectionRefusedError: [WinError 1225]` during alembic (Supabase)

**Cause:** Your network blocks outbound connections to Supabase pooler ports (5432 / 6543).
**Fix — generate SQL and apply via Supabase dashboard:**
```powershell
cd autorag-server
.venv\Scripts\Activate.ps1
python -m alembic upgrade head --sql > migrations_init.sql
```
Then open **Supabase dashboard → SQL Editor → New query**, paste the file contents, and click **Run**.
> Note: `migrations_init.sql` is gitignored — do not commit it.

---

### 🔴 `make lint` fails with mypy or ruff errors

**Cause:** Your code has type errors or style issues that can't be auto-fixed.
**Fix:**
```bash
make format     # Auto-fixes most style issues
make lint       # Run again — fewer errors now
# Fix any remaining errors manually (the error message tells you the exact line)
```

---

### 🔴 `git commit` is blocked by the pre-commit hook

**Cause:** `check-stack-sync` found a banned technology name from the old stack (v2.4) in your code.

**Fix:** Replace the old term with the correct v3.0 equivalent and commit again:

| If you see this old term | Replace it with |
|-------------------------|----------------|
| `Qdrant` | `Supabase Vector (pgvector)` |
| `Presidio` | `Custom PII Detection & Masking Functions` |
| `Claude` or `GPT-4o` (as LLM) | `KiMi K2.6` or `Gemini Flash 3.5` |
| `pnpm` | `npm` |
| `RDS` or `PostgreSQL on RDS` | `Supabase PostgreSQL` |
| `S3` or `MinIO` | `Supabase Storage` |

---

## 📞 Getting Help

| Contact | For What |
|---------|---------|
| **Mahesh Kumar** — Project Lead | Architecture decisions, deployment approvals, blocker escalation |
| **Bhavesh Patel** — Project Lead | Task assignments, sprint planning, capacity questions |
| **Team Slack / WhatsApp** | Day-to-day questions, quick clarifications |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Rules, patterns, forbidden practices, definitions of done |
| [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | **CANONICAL:** Your current task, acceptance criteria, phase (A-F), team, status, blockers, task naming convention |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Lessons learned, known issues, frozen decisions |

---

## 🏗️ Infrastructure Status

**See [TASK_TRACKER.md](.claude/TASK_TRACKER.md) for current phase and task status.**

| Module | Status | What It Does |
|--------|--------|-------------|
| [`infra/bootstrap/`](infra/bootstrap/) | ✅ Complete | AWS Secrets Manager — stores all API keys and passwords securely |
| [`infra/modules/vpc/`](infra/modules/vpc/) | ✅ Complete | Virtual Private Cloud — isolated network so the app isn't exposed publicly |
| [`infra/modules/ecr/`](infra/modules/ecr/) | ✅ Complete | Container registry — stores packaged versions of the backend and worker |
| [`infra/modules/alb/`](infra/modules/alb/) | ✅ Complete | Load balancer — distributes traffic and handles HTTPS |
| [`infra/modules/iam_core/`](infra/modules/iam_core/) | ✅ Complete | Permissions — defines exactly what the application is allowed to do on AWS |
| [`infra/modules/ecs_fargate/`](infra/modules/ecs_fargate/) | ✅ Complete | Serverless containers — runs the application without managing servers |
| [`infra/modules/rds/`](infra/modules/rds/) | ⚠️ Legacy stub | Replaced by Supabase PostgreSQL — see [ADR-005](.claude/adr/005-supabase.md) |
| [`infra/modules/s3_buckets/`](infra/modules/s3_buckets/) | ⚠️ Legacy stub | Replaced by Supabase Storage — see [ADR-005](.claude/adr/005-supabase.md) |
| [`infra/environments/`](infra/environments/) | ✅ Complete | Configuration templates for dev and staging environments |

**To provision the dev AWS environment for the first time:**

```bash
cd infra/bootstrap
cp terraform.tfvars.example terraform.tfvars   # Fill in real AWS values — never commit this file
terraform init
terraform plan -var-file=../environments/dev.tfvars    # Preview what will be created
terraform apply -var-file=../environments/dev.tfvars   # Create the resources
```

---

## 📚 Quick Navigation to Related Docs

| Need... | Read... | Purpose |
|---------|---------|---------|
| **New team member setup** | This README's Quick Start section, plus [.claude/README.md](.claude/README.md) | Step-by-step first-day guide, team assignments, learning paths |
| **Git & GitHub workflow** | `project-guides/Git_Branching_Strategy_and_Team_Workflow_Guide.md` (local disk — gitignored) | Branching strategy, PR process, branch protection rules |
| **Team & role assignments** | [.claude/memory/active_contributors.md](.claude/memory/active_contributors.md) | All 28 contributors and their roles |
| **AI coding standards** | [.claude/CLAUDE.md](.claude/CLAUDE.md) | Master governance contract, 18 rules, forbidden patterns |
| **Current roadmap** | [.claude/PLAN.md](.claude/PLAN.md) | 7-phase roadmap, team allocations, current phase status |
| **Your task details** | [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | Find your task ID, acceptance criteria, blockers |
| **Backend implementation** | [autorag-server/README.md](autorag-server/README.md) | FastAPI routes, LangGraph agents, database setup |
| **Frontend/UI development** | [autorag-client/README.md](autorag-client/README.md) | Next.js pages, components, design system, Tailwind |
| **Frontend design system** | [.claude/docs/frontend_design.md](.claude/docs/frontend_design.md) | Colors, typography, components, agent colors — read before building any page |
| **Infrastructure setup** | [infra/README.md](infra/README.md) | Terraform modules, AWS provisioning, environment config |
| **System monitoring** | [observability/README.md](observability/README.md) | Prometheus, Grafana, alerts, SLO targets |
| **Architecture deep dive** | [architecture/README.md](architecture/README.md) | System design, 9-agent loop specs, decision records |
| **Engineering rules** | [.claude/rules/](.claude/rules/) | 18 numbered coding standards (read by AI agents) |
| **Institutional knowledge** | [.claude/MEMORY.md](.claude/MEMORY.md) | Team learnings, anti-patterns, operational decisions |

[↑ Back to Table of Contents](#-table-of-contents)

---

*This README is the first file any new team member reads.*
*For new joiner setup, start with this README's Quick Start section. For task status see [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md). Last updated: 17-Jul-2026.*
