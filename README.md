# 🤖 AutoRAG Architect — Self-Improving AI Document Search Platform

*File created by Mahesh Kumar, Project Lead.*

**Project Lead**: Mahesh Kumar
**Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v4.0 (MVP) | **Status**: SOT Aligned | **Last Updated**: 07-Aug-2026 (IST)
> 📊 **Project status: 129/129 tasks complete (100%) — MVP complete** — see [`.claude/TASK_TRACKER.md`](.claude/TASK_TRACKER.md) for the full phase-by-phase breakdown. Two release blockers found in a follow-up Persistence Integrity Audit — **SEC-001** (deployment-authorization bypass, migration `0022`) and **P0-3** (Version Comparison fabricated-config bug) — were found and fixed 02-Aug-2026 (technical-debt/correctness fixes, not new tracked features, not counted in the 129). **07-Aug-2026**: two further post-lock bug fixes — **ADR-012** (RAGAS LLM Judge decoupled from Generation's provider chain, plus a P0 fix so the judge scores the same context Generation actually used) and **ADR-013** (canonical `PipelineConfiguration` schema, fixing a Configurator/Improver/Compare field-naming drift) — see [`.claude/adr/`](.claude/adr/).

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![LangGraph](https://img.shields.io/badge/LangGraph-0.2+-orange)
![Supabase](https://img.shields.io/badge/Supabase-Database%20%2B%20Vector%20%2B%20Storage-3ECF8E?logo=supabase)
![AWS ECS](https://img.shields.io/badge/AWS-ECS_Fargate-yellow?logo=amazon-aws)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=github-actions)

---

## Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [Architecture — At a Glance](#2-architecture--at-a-glance)
3. [Technology Stack](#3-technology-stack)
4. [Quick Start](#4-quick-start)
5. [Verify Everything Is Working](#5-verify-everything-is-working)
6. [Folder Structure](#6-folder-structure)
7. [Documentation](#7-documentation)
8. [Getting Help](#8-getting-help)

---

## 1. What Is This Project?

**AutoRAG Architect** is a platform that automatically builds, tests, fixes, and deploys AI-powered document search systems — with minimal human effort.

Imagine you have thousands of company documents (PDFs, reports, manuals). You want an AI that can answer questions from those documents accurately. Building that AI system normally takes weeks of manual work. **AutoRAG Architect automates the entire process.**

> 💡 **RAG** stands for **Retrieval-Augmented Generation** — the AI reads your documents first, then answers questions based on what it found. This makes it far more accurate than a generic AI that just guesses.

| Without AutoRAG | With AutoRAG |
|----------------|-------------|
| Engineers spend weeks manually tuning AI settings | System tunes itself automatically using 9 AI agents |
| No visibility into why the AI gives wrong answers | Full audit trail + 5-category failure diagnosis |
| Manual deployment with high risk of errors | Automated deployment with instant rollback safety |
| No quality gate before going live | Hard score threshold — below 0.85 = blocked automatically |

**What this system is NOT:** a general chatbot like ChatGPT, a no-code drag-and-drop tool, a replacement for Google search, or a replacement for MLflow (it *uses* MLflow for experiment tracking).

[↑ Back to Table of Contents](#table-of-contents)

---

## 2. Architecture — At a Glance

> **Feature status legend** (used throughout this README): ✅ **Implemented & Verified** — code
> exists and has real runtime/test evidence of working · ⚠️ **Implemented, awaiting runtime
> validation** — code is complete and statically verified, but has not yet been confirmed
> working end-to-end against live data · 🗓 **Planned** — not yet built, backlogged for a
> future release.

> 💡 This diagram shows the **end-to-end journey** — from uploading a document to a live AI system running in production.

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
│              │  Mahesh Kumar       │                │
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

The system runs **9 specialized AI agents** through a closed-loop optimization *lifecycle* — not a background process that never stops. Each evaluation automatically runs Retrieval → Generation → Evaluation → Observer → Diagnoser → Improver in one execution; deploying, re-optimizing, and the next cycle are each triggered separately, not by a daemon watching production traffic. See [Self-Improvement Loop](#self-improvement-loop) below for the precise, live-verified breakdown. Full agent-by-agent breakdown, GraphState contract, and the 8-phase execution history: **[.claude/docs/ARCHITECTURE.md](.claude/docs/ARCHITECTURE.md)**.

### Self-Improvement Loop

**✅ Status (updated 07-Aug-2026): the single-execution half is now live-verified.** A real
evaluation run this session produced a real `node_trace` showing Retrieval → Generation →
Evaluation (RAGAS + LLM Judge + Unified Score) → Observer → Diagnoser → Improver all completing
with `status: success` — Improver generating a real `variant_id`, Diagnoser correctly classifying
`failure_taxonomy: ["F-05"]`. **The cross-execution half (OptimizerService creating v2, dispatching
a second evaluation, and comparing v1 vs v2) remains not yet live-verified** — three real attempts
on 31-Jul-2026 (documented in
[`PHASE_E1_AUTONOMOUS_IMPROVEMENT_LOOP_31JUL2026.md`](verification/qa/releases/v4.0/reports/PHASE_E1_AUTONOMOUS_IMPROVEMENT_LOOP_31JUL2026.md))
were all blocked by external embedding-provider quota/rate-limit errors before completing one full
cycle, and the v1-vs-v2 comparison logic (`build_improvement_result()`) is fully written but not
yet wired into the live path. Everything about that second half describes what the code does, not
a confirmed live outcome.

**How "self-improving" actually works (Phase E1, 31-Jul-2026):** a single evaluation run never
loops back on itself — every LangGraph execution ends after Improver, evaluating exactly one
immutable pipeline version. Autonomous improvement instead happens *across* two separate,
independently-dispatched graph executions: if a run reaches Improver and `AUTO_OPTIMIZATION_ENABLED=true`,
`OptimizerService.run_optimization_loop()` creates a new immutable pipeline version (v2),
dispatches a fresh evaluation run for it, and compares its score against the original (v1) to
produce a deployment recommendation — bounded to 3 iterations, with explicit stop conditions
(`target_reached`, `blocked_faithfulness`, `hitl_required`, `no_candidates`, `no_improvement`,
`max_iterations_reached`). Off by default. See
[`verification/qa/releases/v4.0/reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md`](verification/qa/releases/v4.0/reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md)
for the full before/after and the bug it replaced (an in-graph `improver→ingestion` loop-back
that silently mutated the same version's chunks instead of creating a new one).

**AI Insights (v4.0, extended through 02-Aug-2026). ✅ Status: Implemented & Verified** — confirmed live via
Playwright screenshot against real (and honestly-empty) data on both Observer and Deploy this
session. Originally five workspaces (Observer, Diagnoser, Improver, Evaluation Center's Results
tab, Deployment Center), extended over the same EPIC-09 redesign pass to 11 screens as of
02-Aug-2026 (re-verified directly against every call site in the codebase: also Evaluation
Dashboard, Pipeline Evolution, Experiments, Audit Logs, Dashboard, and Query Playground) — each
ends with a "💡 AI Insights" panel that turns the page's own metrics into a plain-language
Summary, Key Findings, Recommendations, and one Next Best Action. It is entirely rule-based
against data the page already fetched — no LLM call, no new backend endpoint
(`autorag-client/lib/ai-insights.ts`'s `RuleBasedInsightsProvider`).

[↑ Back to Table of Contents](#table-of-contents)

---

## 3. Technology Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Backend API** | Python 3.11 + FastAPI | Async engine running all 9 agents, 46 REST endpoints |
| **Agent Orchestration** | LangGraph | Deterministic state machine — Redis is cache/rate-limiting only, not a task queue |
| **Frontend** | Next.js 15 + TypeScript + Tailwind CSS | Dashboard for monitoring pipelines, scores, deployments |
| **Database + Vector + Storage** | Supabase (PostgreSQL + pgvector + Storage) | One managed platform instead of three separate AWS services |
| **Primary / Fallback AI** | Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 (default) | Automatic failover chain; fully configurable per environment via `CHAT_PROVIDER_ORDER` (e.g. Groq-primary for local dev) without changing this default — see `.claude/docs/CHANGELOG.md`'s 17-Jul-2026 entry |
| **Embeddings** | Gemini Embedding 2 (768-dim, frozen contract) | Only approved embedding model |
| **Reranking** | Cohere Rerank v3 → BGE-Reranker | Cross-encoder retrieval filter |
| **PII Protection** | Custom PII Detection & Masking Functions | Strips names, emails, phone numbers before any AI call |
| **Cloud Hosting** | AWS ECS Fargate + ECR + ALB + WAF | Serverless containers, no servers to manage |
| **Infrastructure as Code** | Terraform | Entire AWS infrastructure reproducible from text files |
| **Monitoring** | Prometheus + Grafana | Live dashboards for latency, cost, quality |
| **CI/CD** | GitHub Actions (8 stages) | Lint → tests → build → staging → smoke test → approval → production |

Full stack detail + rationale: [Architecture Decision Records](.claude/adr/). Developer tooling (ruff, mypy, pytest, Playwright, etc.) and frontend page inventory: [.claude/docs/development.md](.claude/docs/development.md). Frontend design tokens: [.claude/docs/frontend_design.md](.claude/docs/frontend_design.md).

[↑ Back to Table of Contents](#table-of-contents)

---

## 4. Quick Start

### 4.1 One-Time Setup

Two paths, depending on what you're doing:
- **Shared dev/staging/production work**: get your real `.env` file directly from your lead (Mahesh Kumar) — these credentials are lead-managed, not self-serve. Place it at the repo root as `.env`, and copy the same file into `autorag-server/` and `autorag-client/`.
- **Individual local testing**: copy the real [`.env.example`](.env.example) template at the repo root to `.env` and self-serve your own free Supabase project + free Gemini/Groq API keys (~15 minutes, no lead needed) — see [`verification/qa/MVP_TEST_CASES.md`](verification/qa/MVP_TEST_CASES.md), "Creating Your Own Test Environment," for the exact steps.

Never create a real `.env` containing production credentials from scratch. Full environment variable reference: [.claude/docs/setup.md](.claude/docs/setup.md).

> ⚠️ Never commit `.env` — it is already in `.gitignore`.

### 4.2 Which Mode Should I Use?

> **Here to manually test/QA the app, not develop it?** [`verification/qa/MVP_TEST_CASES.md`](verification/qa/MVP_TEST_CASES.md)
> uses these exact same two mode names and commands.

**Two modes only** (simplified 30-Jul-2026 from an earlier 5-mode structure — see
[.claude/docs/CHANGELOG.md](.claude/docs/CHANGELOG.md) for the migration rationale). Quick answer:

```
If you are...                                          →  Use
──────────────────────────────────────────────────────────────────────────────
✔ Writing code, building a feature                     →  Mode 1 — Development
✔ Debugging                                             │  (recommended default)
✔ Day-to-day manual testing
──────────────────────────────────────────────────────────────────────────────
✔ Running the whole system, exactly as it deploys       →  Mode 2 — Production
✔ Validating Docker itself                                 Simulation
✔ Demoing AutoRAG end-to-end
✔ Final QA / regression before a PR or release
```

| If you are... | Use |
|----------------|-----|
| Doing daily development (backend, frontend, RAG pipeline, agents, evaluation) — **recommended default** | **Mode 1 — Development** |
| Running end-to-end/integration tests, CI/CD validation, a production-like demo | **Mode 2 — Production Simulation** |

Both modes run the backend on **port 8000** — no more mode-dependent port switching.

**TL;DR — the one command each mode needs, once `.env` is in place** (full prerequisites and
step-by-step below):

```bash
# Mode 1 — Development (3 terminals: infra, backend, frontend)
make dev-mode1                                                    # Terminal 1
cd autorag-server && uv run uvicorn app.main:app --reload --port 8000   # Terminal 2
npm run dev --workspace=autorag-client                            # Terminal 3

# Mode 2 — Production Simulation (1 command, everything in Docker)
docker compose up --build
```

#### 4.2.1 Mode 1 — Development

| Service | Runtime | Port |
|---|---|---|
| Frontend (Next.js) | Native | 3000 |
| Backend (FastAPI) | Native | 8000 |
| Redis | Docker | 6379 |
| Prometheus | Docker | 9090 |
| Grafana | Docker | 3001 |
| MLflow | Docker | 5000 |
| Database | Supabase Cloud (default) | — |

#### 4.2.2 Mode 2 — Production Simulation

| Service | Runtime | Port |
|---|---|---|
| Frontend (Next.js) | Docker | 3000 |
| Backend (FastAPI) | Docker | 8000 |
| Redis | Docker | 6379 |
| Prometheus | Docker | 9090 |
| Grafana | Docker | 3001 |
| MLflow | Docker | 5000 |
| Database | Supabase Cloud (default) | — |
| Local PostgreSQL | Docker (explicit opt-in override) | 5432 |

Both modes default to **Supabase Cloud** — same connection pooling, pgvector behavior, RLS,
and storage integration as staging/production, so nothing drifts between dev and prod. Local
Postgres is available only as an explicit opt-in (`docker-compose.local.yml`), same as before.

### 4.3 What Is `uv`?

`uv` is a fast Python package and virtual-environment manager (by Astral) that replaces the usual `pip` + `venv` + `pip-tools` combo with one tool. In this repo it's how `autorag-server`'s Python dependencies get installed and run — `uv venv` creates the virtual environment, `uv sync --all-groups` installs every dependency group (including dev/test tools) from the locked `uv.lock`, and `uv run <command>` runs a command inside that environment without you having to `source .venv/bin/activate` first. You only need it for **Mode 1** (native backend) — Mode 2 installs Python dependencies inside the container image instead, so `uv` never touches your host machine there.

### 4.4 What Runs in Docker?

Docker Compose packages parts of this stack into containers so they run identically on every machine without manual installs of Python, Node, Redis, etc. It does **not** containerize everything in every mode:

- **Mode 1 (Development)**: Docker runs only the *infra* — Redis, Prometheus, Grafana, MLflow (via `docker-compose.dev.yml`). The backend (via `uv run uvicorn`) and frontend (via `npm run dev`) run natively for faster hot-reload, since rebuilding a Docker image on every code change is much slower than a native dev server's file-watcher.
- **Mode 2 (Production Simulation)**: everything runs in Docker — backend, frontend, Redis, Prometheus, Grafana, MLflow (via `docker-compose.yml`; layer `docker-compose.local.yml` on top for a local Postgres opt-in).
- **The database** (Supabase Postgres + pgvector) is never containerized except via the explicit local-Postgres opt-in — every other case talks to Supabase Cloud over the network, container or not.

| Component | Mode 1 (Development) | Mode 2 (Production Simulation) |
|---|---|---|
| Backend (FastAPI) | Native `uv run uvicorn`, reaches infra at `localhost:*` | Docker container, reaches infra at its **service name** (`redis`, `mlflow`, etc.) over the Compose network, port 8000 |
| Frontend (Next.js) | Native `npm run dev` | Docker container |
| Redis | Docker container | Docker container |
| Prometheus | Docker container | Docker container |
| Grafana | Docker container | Docker container |
| MLflow | Docker container | Docker container |
| Database | Supabase Cloud (or local via `DATABASE_URL`) | Supabase Cloud (or local Postgres opt-in) |
| Needs `uv` installed? | Yes | No |
| Needs Docker Desktop? | Yes (for infra) | Yes |

> ℹ️ **Why the hostname column above matters**: `localhost` means something different depending on
> where the backend is running. Mode 1's backend is native, so `.env`'s `REDIS_URL`/
> `MLFLOW_TRACKING_URI` correctly point at `localhost:6379`/`localhost:5000` (Docker's own port
> mapping makes that reachable). Mode 2's backend runs *inside* a container, where `localhost`
> means the container's own loopback — not a sibling container. `docker-compose.yml` overrides
> both `REDIS_URL` (→ `redis://redis:6379/0`) and `MLFLOW_TRACKING_URI` (→ `http://mlflow:5000`)
> for exactly this reason. If you ever add a new infra dependency to Mode 2, it needs the same
> service-name override — a real instance of exactly this gap shipped for MLflow and was fixed
> 07-Aug-2026 (see [.claude/docs/CHANGELOG.md](.claude/docs/CHANGELOG.md)).

### 4.5 Recommended Development Workflow

```
Clone Repository → Get .env from Lead → Choose Mode 1 or 2 → Develop Locally → Run Local Tests
       │
       ▼
Need Heavy Debugging? ---- No ----> Run Final Verification (Mode 2) ---> Create PR
       │
      Yes
       │
       ▼
Switch DATABASE_URL to Local PostgreSQL → Finish Debugging → Switch Back to Supabase Cloud
       │
       ▼
Run Final Verification (Mode 2) → Create PR
```

**Before opening a PR for anything more than a trivial change**, run the full validation chain,
not just Mode 2 in isolation:

```
Mode 1 Validation (daily dev, manual smoke test)
        ↓
Mode 2 Validation (full Docker stack, exactly as it deploys)
        ↓
MVP Validation Checklist (verification/qa/MVP_TEST_CASES.md)
        ↓
Create PR
```

### 4.6 Mode 1 — Development (Recommended default)

**What runs:** Redis, Prometheus, Grafana, and MLflow in Docker (via `docker-compose.dev.yml`); backend and frontend run natively.

**What you need:** Docker Desktop + Python 3.11 + `uv` + Node.js 20+

```bash
# Terminal 1 — infra (Redis + Prometheus + Grafana + MLflow)
make dev-mode1
# equivalent to: docker compose -f docker-compose.dev.yml up -d

# Terminal 2 — backend
cd autorag-server
uv venv && uv sync --all-groups
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Terminal 3 — frontend
npm install
npm run dev --workspace=autorag-client
```

> ⚠️ **Debugging with many backend restarts?** Terminal 2's native `uv run uvicorn --reload` talks straight to Supabase Cloud every time it restarts. Point `DATABASE_URL` at a local Postgres instead for the duration of that session (`docker-compose.local.yml`).
>
> ℹ️ Prometheus scrapes your native backend directly (`host.docker.internal:8000`) — no redis-exporter is included in Mode 1, so Redis-backed dashboard panels (cache hit/miss) show no data. Use Mode 2 if you need those.

Test at http://localhost:8000/docs (Swagger UI — all 46 endpoints).

**Startup order, first time through:**

1. `make dev-mode1` (Terminal 1) — wait for Redis/Prometheus/Grafana/MLflow to report healthy
2. Start the backend (Terminal 2)
3. Start the frontend (Terminal 3)
4. Open http://localhost:3000 in a browser
5. Upload a document (Documents page) and confirm it reaches `Indexed` status
6. Run one evaluation (Evaluation Center) to confirm the full agent loop works end-to-end

**Shutdown:**

```bash
# In Terminal 2 and Terminal 3: Ctrl+C to stop the backend and frontend

# Then stop the Docker infra:
docker compose -f docker-compose.dev.yml down
```

### 4.7 Mode 2 — Production Simulation

**What runs:** Everything inside Docker — Redis, FastAPI backend, Next.js frontend, Prometheus, Grafana, MLflow.

**What you need:** Docker Desktop only.

```bash
# 📍 PROJECT ROOT
docker compose up --build   # first run — builds images (2–3 min)
docker compose up           # subsequent runs — instant
docker compose up -d        # run in background
```

> ℹ️ The backend container reaches Redis and MLflow via their Compose **service names**
> (`redis://redis:6379`, `http://mlflow:5000`), not `localhost` — `docker-compose.yml` overrides
> both explicitly, so this works out of the box. If a real evaluation or Improver run doesn't show
> up in the MLflow UI (http://localhost:5000) after using this mode, that override is the first
> thing to check.

**Startup order, first time through:**

1. `docker compose up --build` — wait for all 6 containers to report healthy (`docker compose ps`)
2. Open http://localhost:3000 in a browser
3. Upload a document (Documents page) and confirm it reaches `Indexed` status
4. Run one evaluation (Evaluation Center) to confirm the full agent loop works end-to-end
5. Open http://localhost:5000 and confirm the run you just triggered appears in MLflow

**Shutdown:**

```bash
docker compose down             # stop everything, keep volumes (data persists)
docker compose down -v          # stop everything AND wipe volumes (clean slate)
```

For a fully offline local database instead of Supabase Cloud (useful for a debugging session with many backend restarts — repeated restarts against the shared Cloud database's direct connection can exhaust its connection limit for every developer sharing it, not just you; this happened for real on 17-Jul-2026, see [troubleshooting.md](.claude/docs/troubleshooting.md)):

```bash
# 📍 PROJECT ROOT
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d
docker compose exec autorag-server uv run alembic upgrade head   # first run only
```

Full decision matrix: [.claude/docs/docker-guide.md](.claude/docs/docker-guide.md).

**Full step-by-step walkthrough, prerequisites detail, and every `.env` variable:** [.claude/docs/setup.md](.claude/docs/setup.md).

### 4.8 Recommended Testing Strategy

| | Mode 1 — Development | Mode 2 — Production Simulation |
|---|---|---|
| Daily development | ✔ | |
| Debugging | ✔ | |
| Manual/exploratory testing | ✔ | |
| Feature verification | ✔ | |
| Full regression pass | | ✔ |
| Docker/container validation | | ✔ |
| Release candidate sign-off | | ✔ |
| Production-like demo | | ✔ |

Rule of thumb: **build and debug in Mode 1**, **validate in Mode 2** before a PR or release —
see the [validation chain](#45-recommended-development-workflow) above.

[↑ Back to Table of Contents](#table-of-contents)

---

## 5. Verify Everything Is Working

### 5.1 Startup Verification Checklist

| | URL | What you should see |
|---|-----|---------------------|
| ☐ | http://localhost:3000 | AutoRAG dashboard (login screen) |
| ☐ | http://localhost:8000/docs | FastAPI Swagger API docs (same port, both modes now) |
| ☐ | http://localhost:8000/health | `{"status":"healthy"}` JSON |
| ☐ | http://localhost:9090 | Prometheus metrics UI (both modes — `make dev-mode1` in Mode 1, automatic in Mode 2) |
| ☐ | http://localhost:3001 | Grafana dashboards (login: admin / `GRAFANA_PASSWORD` in .env) — both modes |
| ☐ | http://localhost:5000 | MLflow experiment tracking UI — both modes |
| ☐ | https://app.supabase.com | Your Supabase project dashboard |
| ☐ | Dashboard → **System Health** page | Every service probe reports its real status (Healthy/Unreachable) — never blank, never stuck "Checking…" |

> In Mode 1, Prometheus/Grafana/MLflow only start if you ran `make dev-mode1` — nothing at
> :9090/:3001/:5000 otherwise is expected, not a broken setup. Mode 1's Prometheus has no
> redis-exporter, so Redis-backed dashboard panels show no data there (known limitation, see
> [observability/README.md](observability/README.md) §3).

> 🎉 All checked? Your setup is complete. Open [`.claude/TASK_TRACKER.md`](.claude/TASK_TRACKER.md) → find your team → pick your task.

### 5.2 Observability Data Flow

How the pieces you just verified actually connect:

```
Backend (FastAPI)
      │
      ├── GET /metrics ──────────────► Prometheus ──────────────► Grafana
      │                                (15s scrape)                (dashboards)
      │
      ├── mlflow.log_metrics/params ─► MLflow
      │                                (experiment tracking, per Evaluator/Improver run)
      │
      └── SQL ───────────────────────► Supabase (Postgres + pgvector)
                                              │
                                              ▼
                            Evaluation → Observer → Diagnoser → Improver
                            (the 9-agent loop reads/writes real rows here —
                             not Prometheus, not MLflow, that's the SoR)
```

Full audit of what's real vs. simulated in this stack: `.claude/MEMORY.md` L-023, or
`verification/qa/MVP_TEST_CASES.md`'s **MVP-OBS-01** task.

[↑ Back to Table of Contents](#table-of-contents)

---

## 6. Folder Structure

```
PROJECT-6-AutoRAG-Architect/
├── .claude/            ← AI Engineering Operating System (CLAUDE.md, rules/, specs/, docs/, PLAN.md, TASK_TRACKER.md)
├── autorag-server/      ← Python backend (FastAPI + LangGraph, 9 agents, 46 endpoints)
├── autorag-client/      ← Next.js 15 dashboard (TypeScript)
├── infra/               ← AWS infrastructure as code (Terraform)
├── observability/       ← Prometheus + Grafana + alerts + SLOs
├── security/            ← Security scanning config + AI guardrails governance
├── architecture/        ← Human-readable architecture index
├── scripts/              ← Dev setup, stack-sync check, post-PR update utilities
├── project_docs/        ← Formal BRD/PRD/Architecture/HLD/LLD documents + full annotated file tree
├── verification/        ← QA docs (qa/ — what/how/technical-verify to test), release evidence,
│                            audit findings, and readiness reviews (releases/v4.0/)
├── docker-compose.yml         ← Mode 2 (Production Simulation) — full stack, Supabase Cloud default
├── docker-compose.local.yml   ← Local-Postgres override for Mode 2 (layer with -f, not standalone)
├── docker-compose.dev.yml     ← Mode 1 (Development) infra — Redis+Prometheus+Grafana+MLflow only
└── Makefile              ← make lint / make test / make format / make dev-mode1
```

Full annotated file-by-file tree: [project_docs/PROJECT_TREE.md](project_docs/PROJECT_TREE.md).

[↑ Back to Table of Contents](#table-of-contents)

---

## 7. Documentation

This README covers what the project is and how to run it. Everything else lives in focused docs:

| Need... | Read... |
|---------|---------|
| Detailed setup, every `.env` variable | [.claude/docs/setup.md](.claude/docs/setup.md) |
| Docker modes (Cloud vs Local database) | [.claude/docs/docker-guide.md](.claude/docs/docker-guide.md) |
| Daily developer commands, Git workflow, governance files | [.claude/docs/development.md](.claude/docs/development.md) |
| 9-agent architecture, GraphState, execution phases | [.claude/docs/ARCHITECTURE.md](.claude/docs/ARCHITECTURE.md) |
| Autonomous improvement loop (v1 vs v2, `OptimizerService`) | [verification/qa/releases/v4.0/reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md](verification/qa/releases/v4.0/reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md) |
| API endpoint walkthrough (46 endpoints) | [.claude/docs/api.md](.claude/docs/api.md) |
| Deployment gates, CI/CD, environments, AWS status | [.claude/docs/infrastructure.md](.claude/docs/infrastructure.md) |
| Something went wrong | [.claude/docs/troubleshooting.md](.claude/docs/troubleshooting.md) |
| System monitoring (Prometheus/Grafana/SLOs) | [observability/README.md](observability/README.md) |
| Your current task, phase, blockers | [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) |
| Master governance contract, 18 coding rules | [.claude/CLAUDE.md](.claude/CLAUDE.md) |
| Roadmap, team allocations | [.claude/PLAN.md](.claude/PLAN.md) |
| Institutional knowledge, lessons learned | [.claude/MEMORY.md](.claude/MEMORY.md) |
| Backend implementation detail | [autorag-server/README.md](autorag-server/README.md) |
| Frontend implementation detail | [autorag-client/README.md](autorag-client/README.md) |
| Infrastructure / Terraform detail | [infra/README.md](infra/README.md) |
| Team & role assignments | [.claude/memory/active_contributors.md](.claude/memory/active_contributors.md) |
| Git branching strategy, PR process | [project_docs/Git_Branching_Strategy_and_Team_Workflow_Guide.md](project_docs/Git_Branching_Strategy_and_Team_Workflow_Guide.md) |

[↑ Back to Table of Contents](#table-of-contents)

---

## 8. Getting Help

| Contact | For What |
|---------|---------|
| **Mahesh Kumar** — Project Lead | Architecture decisions, deployment approvals, blocker escalation, task assignments, sprint planning, capacity questions |
| **Team Slack / WhatsApp** | Day-to-day questions, quick clarifications |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Rules, patterns, forbidden practices, definitions of done |
| [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | **CANONICAL:** current task, acceptance criteria, phase, team, status, blockers |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Lessons learned, known issues, frozen decisions |

[↑ Back to Table of Contents](#table-of-contents)

---

*This README is the first file any new team member reads. For task status see [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md).*
