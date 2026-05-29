# AutoRAG Architect — Team Briefing, Onboarding & Engineering Reference

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar | **Project Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v3.0 SOT Aligned | **Updated**: 25-May-2026 (IST)
**Project Rollout**: 18-May-2026 | **Target Launch**: 05-Jul-2026

> This is the single reference document for all team members — onboarding context, environment setup,
> daily commands, team assignments, git workflow, and engineering rules.
> **Read this fully on Day 1 before touching any code.**

---

## 1. What Are We Building?

**AutoRAG Architect** is a self-improving AI platform that automatically builds, evaluates, diagnoses, improves, and deploys RAG (Retrieval-Augmented Generation) pipelines — with minimal manual intervention.

**The Problem It Solves**
Traditional RAG systems require engineers to manually tune chunk sizes, retrieval depth, prompt templates, and model settings in a slow trial-and-error loop that takes weeks. AutoRAG replaces this with a 9-agent autonomous loop that runs, scores, and improves itself.

> Think of it this way: A developer uploads documents → the system automatically chunks them, builds a search index, evaluates quality, finds problems, fixes them, and deploys — all without manual intervention.

**Key Concept**: The system continuously **evaluates → diagnoses → improves → redeploys**.

AutoRAG Architect is **NOT**:
- A general-purpose chatbot or LLM wrapper
- A low-code/no-code RAG tool
- A generic vector database UI
- A replacement for MLflow or LangSmith

---

## 2. The 9-Agent Loop (The Heart of the System)

AutoRAG is **not** a chatbot. It is a self-improving AI system orchestrated by **LangGraph** — a deterministic state machine.

```
 ┌─────────────┐    ┌───────────────┐    ┌─────────┐    ┌────────────────────┐
 │  Ingestion  │ →  │ Query Rewriter│ →  │ Builder │ →  │ Context Compressor │
 └─────────────┘    └───────────────┘    └─────────┘    └────────────────────┘
                                                                    ↓
 ┌─────────┐    ┌──────────┐    ┌───────────┐    ┌──────────┐  ┌───────────┐
 │Deployer │ ←  │ Improver │ ←  │ Diagnoser │ ←  │ Observer │← │ Evaluator │
 └─────────┘    └──────────┘    └───────────┘    └──────────┘  └───────────┘
```

| # | Agent | What It Does |
|---|-------|-------------|
| 1 | **Ingestion** | Reads documents, masks PII via Custom PII Functions, chunks, uploads to Supabase Storage + Vector |
| 2 | **Query Rewriter** | Rewrites vague or ambiguous user search queries before retrieval |
| 3 | **Builder** | Creates vector embeddings (Gemini Embedding 2) and Supabase Vector tables |
| 4 | **Context Compressor** | Reranks via Cohere, trims context to fit LLM token budget |
| 5 | **Evaluator** | Calculates Unified Score + RAGAS metrics + adversarial benchmark |
| 6 | **Observer** | Watches production for latency spikes, cost drift, quality drops |
| 7 | **Diagnoser** | Classifies root cause into 5 failure types |
| 8 | **Improver** | Auto-generates ≥ 3 better hyperparameter variants |
| 9 | **Deployer** | Blue/Green ECS Fargate deploy with 10-min canary + auto-rollback |

> The **Configurator** is a 6-step UI wizard (`/api/v1/configurator`) — it is **NOT** one of the 9 LangGraph agents.

**LangGraph controls** how agents communicate, retry, checkpoint, and recover from failures. Every node is a stateless `async def` function. All state lives in `GraphState` (Pydantic model) persisted to PostgreSQL.

---

## 3. Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | Python 3.11 + FastAPI + Uvicorn |
| Agent Orchestration | LangGraph + Redis |
| Cache / Queue | Redis (async task queue — ElastiCache or self-hosted) |
| Relational Database | Supabase PostgreSQL (managed — replaces AWS RDS) |
| Vector Database | Supabase Vector (pgvector — replaces Qdrant) |
| Object Storage | Supabase Storage (replaces Amazon S3) |
| LLM (Primary) | Google Gemini Flash 3.5 |
| LLM (Fallback 1) | KiMi K2.6 |
| LLM (Last Resort) | Gemini 3.5 |
| Embeddings | Gemini Embedding 2 |
| Reranking | Cohere Rerank v3 → BGE-Reranker fallback |
| PII Masking | Custom PII Detection & Masking Functions (mandatory before every LLM call) |
| Frontend | Next.js 14 (TypeScript, Tailwind CSS, shadcn/ui) |
| Cloud | AWS ECS Fargate, ECR, ALB, WAF, Secrets Manager |
| Infrastructure | Terraform |
| Monitoring | Prometheus + Grafana |
| Experiment Tracking | MLflow |
| Notifications | SendGrid (email) + WhatsApp (Wati/Twilio) |
| Python Package Manager | UV (`uv sync --all-groups`) |
| API Testing | Postman |

---

## 4. The AI Engineering Operating System — `.claude/`

The `.claude/` folder is **not application code**. It is the governance brain of the project — rules, specifications, decisions, and workflows that guide every engineer and every AI assistant.

```
.claude/
├── CLAUDE.md       ← MASTER CONTRACT — read before any implementation
├── PLAN.md         ← 7-week roadmap + 29-person team matrix
├── TASKS.md        ← Sprint board with acceptance criteria per task
├── MEMORY.md       ← Frozen contracts, known-good defaults, lessons learned
├── adr/            ← 4 Architectural Decision Records (WHY we chose each tech)
├── rules/          ← 17 numbered coding standards (non-negotiable)
├── specs/          ← Deep technical specs (stack, DB, API, deployment, agents)
├── docs/           ← Human-readable knowledge base
├── prompts/        ← AI workflow prompts (review, debug, refactor, UI)
├── commands/       ← Slash commands (/commit, /review, /deploy, /standup)
└── skills/         ← 30+ step-by-step task playbooks
```

**How AI agents use `.claude/`:**
```
Engineer: "Build the Evaluator Agent"
    ↓
Claude reads: CLAUDE.md → specs/agents/05-evaluator.md → rules/60-agents.md → rules/70-security.md
    ↓
Claude generates: production-ready, spec-compliant agent code
```

**Your First Step Every Day**: Read `.claude/CLAUDE.md`. It is the single source of truth.

**Source Precedence**: `CLAUDE.md > adr/ > rules/ > specs/ > docs/ > PRD docx`

---

## 5. Key Governance Concepts

### Unified Score — The Deployment Gate

```
Score = (0.25 × Recall@5) + (0.35 × Quality) + (0.25 × Faithfulness)
        − (0.10 × Latency Penalty) − (0.05 × Cost Penalty)
```

| Score | Decision | Action |
|-------|----------|--------|
| ≥ 0.85 | ✅ Auto-deploy eligible | ECS Blue/Green promotion proceeds automatically |
| 0.70 – 0.84 | ⚠️ Manual approval required | SendGrid + Twilio alert to Mahesh / Bhavesh |
| < 0.70 | ❌ Hard block | Diagnoser + Improver loop triggered |

**Hard blocks — non-bypassable regardless of total score:**
- `Faithfulness < 0.5` → deployment blocked
- Any fabricated answer on the adversarial benchmark → deployment blocked
- Missing Custom PII masking → deployment blocked

### LLM Failover Chain

```
Gemini Flash 3.5 (primary) ? KiMi K2.6 (fallback) ? Gemini 3.5 (last resort)
```

All three must be implemented as **explicit LangGraph graph edges** — not if/else in node code.

### Auto-Rollback Triggers (10-minute canary window)

| Trigger | Threshold |
|---------|----------|
| Error rate | > 1% |
| p95 latency | > 3000ms |
| Unified Score drop | > 0.10 |

### 5 Failure Types (Diagnoser Output)

| Type | Trigger Signal |
|------|---------------|
| Retrieval Miss | Recall@5 < 0.80 |
| Context Overflow | Token budget exceeded |
| Hallucination | Faithfulness < 0.50 |
| Answer Incompleteness | Quality score < 0.70 |
| Latency Spike | p95 > 3000ms |

### Known-Good Defaults

| Setting | Value |
|---------|-------|
| Parent chunk size | 1024 tokens |
| Child chunk size | 128 tokens |
| Cohere rerank top_k | 20 |
| Gemini Embedding 2 batch_size | 64 |
| HNSW m | 16 |
| HNSW ef_construct | 200 |
| HNSW ef_search | 128 |
| HNSW metric | Cosine |
| Redis default TTL | 3600s |
| Supabase Vector table naming | `autorag_{pipeline_id}_{version}` (frozen — never deviate) |

---

## 6. The 10 Teams & Their Responsibilities

| Team | Lead | Focus Area | Phase |
|------|------|-----------|-------|
| Team 1 | Ashish Singh | VPC infrastructure, ECS deployment, Alembic migrations | P3, P10 |
| Team 2 | — | Unified Score, RAGAS evaluation, adversarial test suite | P5, P10 |
| Team 3 | — | Query Rewriter, Context Compressor, MLflow, Webhooks | P8, P9 |
| Team 4 | Dandothkar Manik Prabhu | LangGraph state machine, checkpointing, Diagnoser, Improver | P6, P8 |
| Team 5 | Vikash Kumar | Ingestion pipeline, document parsers, Supabase Storage, core DB tables | P3 |
| Team 6 | Sohail Sheikh | Supabase Vector client, table isolation, chunking adapters, hybrid search | P4 |
| Team 7 | Santosh V | Custom PII Detection & Masking Functions PII masking, document parsing support | P3 |
| Team 8 | Gopinadh Bapatla | Cohere reranking, hierarchical chunking, BGE fallback | P4 |
| Team 9 | Saurabh Kumar | Next.js dashboard, Configurator wizard, SendGrid, Twilio | P7, P9 |
| Team 10 | Mahesh Kumar · Bhavesh Patel · Vikas Kumar | Audit log, deploy gate, Blue/Green ALB, Sentry, load testing | P3, P10 |

### API Endpoint Ownership

| Method | Endpoint | Owner Team | Phase |
|--------|----------|-----------|-------|
| POST | `/api/v1/configurator` | Team 9 | P7 |
| POST | `/api/v1/ingest` | Teams 5 + 7 | P3 |
| POST | `/api/v1/pipelines` | Team 5 | P3 |
| POST | `/api/v1/evaluate` | Team 2 | P5 |
| GET | `/api/v1/score/{run_id}` | Team 2 | P5 |
| POST | `/api/v1/diagnose` | Team 4 | P8 |
| POST | `/api/v1/improve` | Team 4 | P8 |
| POST | `/api/v1/approve` | Team 10 | P5 |
| POST | `/api/v1/deploy/{run_id}` | Team 1 | P10 |
| POST | `/api/v1/rollback` | Team 1 | P10 |
| GET | `/api/v1/query` | Teams 6 + 8 | P4 |
| GET | `/api/v1/experiments` | Team 3 | P8 |
| GET | `/api/v1/audit-log` | Team 10 | P3 |
| GET | `/api/v1/jobs/{job_id}` | Team 4 | P6 |

---

## 7. Task Dependency — What Blocks What

```
P3 → P4 → P5 → P6 → P8 → P9 → P10
               ↓
              P7
```

**P3 (Database + Ingestion) MUST complete first. Everything else is blocked until P3 merges.**

### Tasks That Can Start NOW (Independent)

| Task | Team | Why Independent |
|------|------|----------------|
| P4-1 · Supabase Vector (pgvector) client wrapper | Team 6 | Only needs Supabase client SDK |
| P4-2 · Chunking adapters | Teams 6, 8 | Pure Python logic |
| P7-2 · Configurator UI (mock data) | Team 9 | UI can be built without backend |
| Local environment setup | ALL | Everyone should do this Day 1 |

---

## 8. Week-by-Week Execution Plan

### Week 1 (18–24 May) — P3: Database & Ingestion

| Team | Task | Branch |
|------|------|--------|
| Team 1 | Alembic migrations bootstrap | `feature/backend-alembic-bootstrap` |
| Team 5 | Core SQL tables | `feature/backend-core-schema` |
| Team 10 | audit_log INSERT-ONLY | `feature/backend-immutable-audit` |
| Teams 5+7 | Document parsers → S3 | `feature/ingest-document-parsers` |
| Team 7 | Custom PII masking | `feature/ingest-pii-masking` |
| Team 6 | Supabase Vector client (parallel) | `feature/supabase-vector-client` |
| Team 8 | Hierarchical chunking (parallel) | `feature/indexing-chunking-adapters` |
| Team 9 | Configurator UI (mock data) | `feature/frontend-configurator` |

### Week 2 (25–31 May) — P4 + P5: Retrieval & Evaluation

| Team | Task |
|------|------|
| Teams 6 + 8 | Embeddings, hybrid search, Cohere reranking |
| Team 2 | Unified Score, RAGAS, adversarial tests |
| Team 10 | Deploy eligibility gate |
| Team 5 | Gemini Embedding 2 integration |

### Week 3 (01–07 Jun) — P6 + P8: LangGraph & Agents

| Team | Task |
|------|------|
| Team 4 | LangGraph state machine, checkpointing, retry edges |
| Team 4 | Diagnoser agent, Improver agent |
| Team 3 | MLflow experiment logging |
| Team 9 | Live dashboard (agent map + score charts) |

### Week 4 (08–14 Jun) — P9: Integrations

| Team | Task |
|------|------|
| Team 9 | SendGrid email, Twilio WhatsApp |
| Team 3 | Outbound webhooks (HMAC-signed) |

### Weeks 5–7 (15 Jun – 05 Jul) — P10: Hardening & Launch

| Team | Task |
|------|------|
| Team 2 | Golden dataset (11 docs, 150 queries) |
| Team 10 | Blue-Green ALB + auto-rollback |
| Teams 1 + 10 | Sentry + load testing |
| ALL | Production launch |

---

## 9. Local Environment Setup

### Prerequisites (Install Once)

| Tool | Version | Install |
|------|---------|---------|
| Git | 2.40+ | https://git-scm.com |
| Docker Desktop | latest | https://docker.com |
| Python | 3.11+ | https://python.org |
| UV (Python package manager) | latest | `winget install astral-sh.uv` (Windows) / `curl -LsSf https://astral.sh/uv/install.sh \| sh` (Mac/Linux) |
| Node.js | 20+ | https://nodejs.org |
| Claude CLI | latest | https://claude.ai/code |

Verify before starting:
```bash
python --version    # Python 3.11.x
node --version      # v20.x.x
docker --version    # Docker 24.x
git --version       # git 2.40.x
```

### Step 1 — Clone the Repository

```bash
git clone <YOUR_REPO_URL>
cd PROJECT-6-AutoRAG-Architect
```

### Step 2 — Get Your `.env` File

Ask your lead (Mahesh / Bhavesh) for the pre-filled `.env` file. Place it at the **project root**:

```bash
# .env goes at the project root — NOT inside autorag-server/
# Never create your own .env — ask your lead for it
```

> **Never commit `.env` — it is blocked by `.gitignore`. Never create your own Supabase or LLM accounts.**

### Step 3 — Start All Local Services (7 services)

```bash
docker compose up -d
docker compose ps      # all 7 services should show "healthy" or "running"
```

| Service | URL | Notes |
|---------|-----|-------|
| Next.js Dashboard | http://localhost:3000 | Frontend UI |
| FastAPI Swagger | http://localhost:8000/docs | Interactive API docs |
| FastAPI Health | http://localhost:8000/health | Returns `{"status":"ok"}` |
| Prometheus | http://localhost:9090 | Metrics query UI |
| Grafana | http://localhost:3001 | Dashboards (admin / `GRAFANA_PASSWORD`) |
| Supabase Dashboard | https://app.supabase.com | Cloud — connect via `SUPABASE_URL` in `.env` |

> **First run takes 3–5 minutes** (downloads images, builds autorag-server + autorag-client). Subsequent runs take 10–30 seconds.

### Step 4 — Run Database Migrations

```bash
docker compose exec autorag-server alembic upgrade head
```

This creates all 9 tables, indexes, and the `audit_log` INSERT-ONLY trigger.

### Step 5 — (Optional) Run Backend Outside Docker for IDE Debugging

```bash
cd autorag-server && uv sync --all-groups        # install deps
cd autorag-server && uv run uvicorn app.main:app --reload
```

Only use this if you need IDE breakpoints. Normally everything runs inside Docker (Step 3).

### Step 6 — (Optional) Run Frontend Outside Docker

```bash
npm install                              # installs all workspaces
npm run dev --workspace=autorag-client   # starts Next.js on port 3000
```

Only use this if you need fast hot-reload during active frontend development.

### Step 7 — Verify Everything Works

- [ ] http://localhost:3000 — Dashboard loads
- [ ] http://localhost:8000/health — returns `200 OK`
- [ ] http://localhost:8000/docs — Swagger UI loads with 14 endpoints
- [ ] http://localhost:9090 — Prometheus targets page shows backends as `UP`
- [ ] http://localhost:3001 — Grafana System Overview dashboard loads
- [ ] https://app.supabase.com — Supabase Dashboard visible (cloud)

### Alternative: Automated Setup Script

```bash
bash scripts/dev-setup.sh       # Linux / Mac
.\scripts\dev-setup.ps1         # Windows PowerShell
```

---

## 10. Daily Commands

### Make Targets (Recommended)

| Command | Purpose |
|---------|---------|
| `make setup` | Install all Python (UV) + Node (npm) dependencies — run once after cloning |
| `make lint` | Run ruff + mypy (backend, via UV) and ESLint (frontend) |
| `make format` | Auto-fix formatting: ruff (backend) + prettier (frontend) |
| `make typecheck` | Run mypy (backend, via UV) and tsc --noEmit (frontend) |
| `make test` | Run pytest via UV (backend) |
| `make sync-check` | Scan for stale v2.4 tech refs (Qdrant, Presidio, GPT-4o, etc.) |
| `make clean` | Remove `__pycache__`, `.mypy_cache`, `.ruff_cache` |

### Individual Commands

```bash
# Backend (always use uv run — never bare python/pip)
cd autorag-server && uv run ruff check app              # lint
cd autorag-server && uv run ruff check --fix .          # lint + auto-fix
cd autorag-server && uv run mypy app                    # type check
cd autorag-server && uv run pytest -q                   # run tests

# Frontend
npm run lint --workspace=autorag-client
npm run format --workspace=autorag-client
npm run typecheck --workspace=autorag-client

# Docker — local dev stack
docker compose up -d                             # start all 7 services
docker compose ps                                # check status
docker compose logs -f autorag-server                   # stream backend logs
docker compose down                              # stop (keeps data)
docker compose down -v                           # stop + delete all data

# Alembic migrations (run inside the running container)
docker compose exec autorag-server alembic upgrade head
docker compose exec autorag-server alembic downgrade base
docker compose exec autorag-server alembic revision --autogenerate -m "description"

# Rebuild after changing pyproject.toml or package.json
docker compose build autorag-server
docker compose build autorag-client
docker compose up -d --build autorag-server      # rebuild + restart in one command
```

---

## 11. Core Engineering Rules

| Rule | What It Enforces |
|------|-----------------|
| **Rule 00** | Clean architecture — routes → services → repositories (never skip layers) |
| **Rule 10** | Thin routes — all business logic goes in `services/`, not route handlers |
| **Rule 20** | TypeScript strict mode · server components first · components under 200 lines |
| **Rule 25** | 60-30-10 color rule · dark mode · mobile-first · 4px spacing grid |
| **Rule 30** | UUID v7 primary keys · `audit_log` = INSERT ONLY, never update or delete |
| **Rule 35** | Versioned APIs · `{status, data, error, request_id}` wrapper · X-Trace-ID mandatory |
| **Rule 40** | Every Redis cache entry has a TTL · wrap access · no raw calls scattered |
| **Rule 45** | Validate all config at startup · fail fast · no secrets in code |
| **Rule 50** | Advanced chunking + 4-stage retrieval + 3-layer evaluation |
| **Rule 60** | All agents: `async def` · stateless · PII-masked · log `X-Trace-ID` |
| **Rule 70** | Never hardcode secrets · Custom PII Functions mandatory · no PII in logs |
| **Rule 80** | 90% LangGraph edge coverage · 100% adversarial pass rate |
| **Rule 85** | JSON structured logs · correlation IDs · health check endpoints |
| **Rule 90** | 8-stage CI/CD · Unified Score ≥ 0.85 before ECS deploy |

### Code Standards Summary

| Area | Standard |
|------|---------|
| Python | `ruff` linting · `mypy` type checking · all functions must have type hints |
| Frontend | `prettier` formatting · TypeScript strict mode · no `any` types |
| Agents | `async def` · stateless · PII-masked · log `X-Trace-ID` |
| Database | UUID v7 PKs · `audit_log` = INSERT ONLY · never update or delete |
| Supabase Vector | Table naming: `autorag_{pipeline_id}_{version}` · never mutate in production |
| Secrets | Never hardcode API keys · use `.env` locally · never commit `.env` |

---

## 12. Available Skills (Claude Code Slash Commands)

Before starting any task, invoke the matching skill for step-by-step guidance:

| Skill | Slash Command | What It Guides You Through |
|-------|--------------|---------------------------|
| Create LangGraph Agent | `/create-agent` | Full agent node — async def, PII mask, X-Trace-ID, graph edges |
| Create LangGraph Workflow | `/create-langgraph-workflow` | Full DAG, state model, conditional edges |
| Create FastAPI Endpoint | `/create-api` | Route → service → repository → schema |
| Create Alembic Migration | `/create-migration` | Upgrade + downgrade, UUID v7, constraints |
| Create Supabase Vector table | `/create-Supabase Vector (pgvector)-collection` | HNSW config, collection isolation |
| Create Hybrid Retrieval | `/create-hybrid-retrieval` | Dense + BM25 + Cohere reranker |
| Create Unified Score | `/create-unified-score` | Score calculation + gate logic |
| Create RAGAS Evaluation | `/create-ragas-evaluation` | RAGAS metrics integration |
| Create Adversarial Eval | `/create-adversarial-eval` | Adversarial Q&A benchmark runner |
| Create ECS Service | `/create-ecs-service` | ECS Fargate + Blue/Green deployment |
| Create Ingestion Agent | `/create-ingestion-agent` | Full ingestion pipeline |
| Create Query Rewriter | `/create-query-rewriter` | LLM-based query reformulation |
| Create Context Compressor | `/create-context-compressor` | Cohere rerank + token budget |
| Create Observer Agent | `/create-observer-agent` | Metrics watching + CloudWatch |
| Create Improver Agent | `/create-improver-agent` | Hyperparameter variant generation |
| Debug LangGraph | `/debug-langgraph` | State machine debugging |
| Debug RAG Failures | `/debug-rag-failures` | RAG failure root-cause diagnosis |
| Review Security | `/review-security` | Audit against Rule 70 |
| Review LLM Safety | `/review-llm-safety` | Hallucination + prompt safety |
| Develop Dashboard UI | `/develop-dashboard-ui` | Next.js dashboard component guide |

**How to use skills effectively:**
```
❌ Bad:  "Create some AI code for me"
✅ Good: "Use the create-agent skill and follow Rule 60 to create a stateless
          async LangGraph Evaluator node that logs X-Trace-ID and masks PII
          before any LLM call."
```

---

## 13. Git Workflow

### Branch Model

```
feature/team-N-description    ← your working branch (always branch from development)
        |  PR + 1 review + CI pass
    development                ← integration branch (all PRs target here)
        |  PR + tech lead review + integration tests
      testing                  ← QA / staging validation (ECS staging deploy)
        |  PR + 2 reviews + full CI + manual gate
       main                    ← production only (ECS Blue/Green deploy)
```

- **Always** branch from `development`
- **Never** push directly to `development`, `testing`, or `main`
- Branch format: `feature/team-<N>-<short-description>`
- Hotfixes only: `hotfix/<slug>` targeting `testing` or `main`

### Daily Git Workflow

```bash
# 1. Sync before starting
git checkout development
git pull origin development

# 2. Create your feature branch
git checkout -b feature/team-9-sidebar-logic

# 3. Write code, stage and commit
git add autorag-server/app/services/my_service.py
git commit -m "feat(team-9): add sidebar navigation logic"

# 4. Push and open PR targeting development
git push -u origin feature/team-9-sidebar-logic
gh pr create --base development --title "feat(team-9): sidebar updates"

# 5. After merge — clean up
git checkout development
git pull origin development
git branch -d feature/team-9-sidebar-logic
git fetch --prune
```

### Commit Message Format

```
feat(team-5): add document parser for PDF ingestion
fix(team-7): mask PII fields before Supabase Vector (pgvector) write
test(team-2): add adversarial benchmark test cases
refactor(team-4): extract retry logic to graph edges
docs(team-10): update audit log event type list
```

| Type | When to Use |
|------|------------|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `test` | Adding or updating tests |
| `docs` | Documentation only |
| `refactor` | Code restructure, no behavior change |
| `chore` | Build tools, dependencies, config |

### Git Quick Reference

| Command | Description |
|---------|------------|
| `git status` | Show modified and staged files |
| `git add <file>` | Stage a specific file |
| `git add -A` | Stage all changes |
| `git commit -m "msg"` | Commit staged changes |
| `git diff --staged` | Show staged changes before commit |
| `git checkout -b feature/team-N-name` | Create and switch to new branch |
| `git pull origin development` | Fetch and merge latest from development |
| `git push -u origin <branch>` | Push branch to remote |
| `git fetch --prune` | Fetch all, remove stale remote refs |
| `git log --oneline -10` | Show last 10 commits |
| `git stash` / `git stash pop` | Save / restore uncommitted changes |

---

## 14. PR Checklist (Before Every Pull Request)

**Branch & Targeting**
- [ ] Branched from `development` (not `main` or `testing`)
- [ ] PR targets `development` as base branch
- [ ] Branch name: `feature/team-<N>-<description>`

**Code Quality**
- [ ] `make lint` passes — zero ruff errors, zero mypy errors, zero ESLint errors
- [ ] `make test` passes — all pytest tests green
- [ ] `npm run typecheck --workspace=autorag-client` passes (if frontend changed)

**Security & Compliance**
- [ ] No `.env` files, hardcoded secrets, or PII in the diff
- [ ] All PII masked via Custom PII Functions before any LLM call or DB write
- [ ] All agent nodes are `async def` and stateless

**Architecture**
- [ ] No business logic in route handlers — only in `services/`
- [ ] All LangGraph retries are explicit graph edges (no inline try/except loops)
- [ ] Supabase Vector table naming: `autorag_{pipeline_id}_{version}`
- [ ] UUID v7 used for all new primary keys
- [ ] `audit_log` is INSERT ONLY — no UPDATE or DELETE

**Quality Gates**
- [ ] Unified Score ≥ 0.85 (if a pipeline change was made)
- [ ] Faithfulness ≥ 0.50 (hard block if below)
- [ ] Task status updated to ✅ in `.claude/TASKS.md`

---

## 15. Backend Structure Reference

```
autorag-server/
├── app/
│   ├── api/            ← REST route handlers (thin — parse + return only)
│   ├── core/           ← Config, settings, startup validation
│   ├── db/             ← Async engine, session factory (get_db dependency)
│   ├── graph/          ← LangGraph DAG (state.py + workflow.py)
│   ├── models/         ← SQLAlchemy ORM models (9 tables, UUID v7 PKs)
│   ├── repositories/   ← Database access layer (org-scoped queries)
│   └── services/       ← Business logic (routes call services)
│
├── migrations/
│   ├── env.py               ← Async Alembic config
│   └── versions/
│       ├── 0001_base.py     ← pgvector + pgcrypto extensions
│       ├── 0002_core_schema.py  ← All 9 tables
│       ├── 0003_indexes.py  ← Secondary + GIN indexes
│       └── 0004_audit_log_trigger.py  ← INSERT-ONLY trigger
│
├── tests/
│   └── fixtures/
│       └── adversarial_qa.json  ← 10 sealed unanswerable questions
│
├── pyproject.toml           ← All deps (runtime + dev) + ruff + mypy config
├── uv.lock                  ← Exact locked versions (never edit manually)
├── alembic.ini              ← Alembic configuration
└── Dockerfile               ← Multi-stage build: deps (uv) → final (slim)
```

**Layer rule** (non-negotiable — Rule 00 + Rule 10):
```
Route handler → Service → Repository → Database
```

---

## 16. Definition of Done (MVP)

The project is complete when ALL of the following are true:

- [ ] Documents can be uploaded, parsed, PII-masked, chunked, and indexed in Supabase Vector (pgvector)
- [ ] Hybrid search (dense + BM25) returns relevant results with Cohere reranking
- [ ] The 9-agent LangGraph loop runs end-to-end without manual intervention
- [ ] Unified Score evaluates every pipeline run (≥ 0.85 required for deploy)
- [ ] RAGAS metrics and adversarial tests pass (100% on adversarial benchmark)
- [ ] Diagnoser correctly classifies failures into 5 categories
- [ ] Improver auto-generates better hyperparameter variants
- [ ] Next.js dashboard shows live agent status, scores, and latency charts
- [ ] Blue-Green ECS deployment with auto-rollback on error rate > 1%
- [ ] All 29 team members have merged at least one PR to `development`

---

## 17. Key Contacts

| Role | Name | Team |
|------|------|------|
| Project Lead / Platform | Mahesh Kumar | Team 10 |
| Project Lead | Bhavesh Patel | — |
| Project Mentor | Vikas Kumar | — |
| Project Guide | Sudhanshu Kumar | Euron Consulting |
| Infra Lead | Ashish Singh | Team 1 |
| LangGraph Lead | Dandothkar Manik Prabhu | Team 4 |
| Ingestion Lead | Vikash Kumar | Team 5 |
| Vector DB Lead | Sohail Sheikh | Team 6 |
| PII/Parsing Lead | Santosh V | Team 7 |
| Reranking Lead | Gopinadh Bapatla | Team 8 |
| Dashboard Lead | Saurabh Kumar | Team 9 |

---

*For detailed task tracking see `.claude/TASKS.md` · For team assignments see `project_docs/Project_Team_Allocation-1.pdf`*
*Launch Date: 05-July-2026 | Support: Contact Team 10 (Mahesh Kumar)*
