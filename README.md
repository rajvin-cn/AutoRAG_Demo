# AutoRAG Architect — 9-Agent Autonomous RAG Loop

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar | **Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 17-May-2026 (IST)

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![LangGraph](https://img.shields.io/badge/LangGraph-0.1+-orange)
![Qdrant](https://img.shields.io/badge/Qdrant-Vector_DB-red)
![AWS ECS](https://img.shields.io/badge/AWS-ECS_Fargate-yellow?logo=amazon-aws)

---

## What Is AutoRAG Architect?

AutoRAG Architect is a **closed-loop autonomous platform** that builds, evaluates, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention.

Nine specialised LangGraph agents handle the full lifecycle — from document ingestion and query rewriting through 3-layer evaluation, root-cause diagnosis, hyperparameter improvement, and Blue/Green deployment to AWS ECS Fargate.

**Core value**: Replaces weeks of manual RAG tuning with an automated improvement loop governed by a deterministic Unified Score gate (`≥ 0.85` to deploy).

### What It Is Not

- A general-purpose chatbot framework or LLM wrapper
- A no-code website builder or low-code RAG tool
- A generic vector database UI
- A replacement for MLflow, LangSmith, or experiment trackers

---

## Tech Stack

| Layer               | Technology                                                         |
| ------------------- | ------------------------------------------------------------------ |
| Backend             | Python 3.11, FastAPI `^0.100`, Uvicorn                             |
| Agent Orchestration | LangGraph `^0.1` + Celery + ElastiCache Redis                      |
| Frontend            | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui       |
| IDE Extension       | VS Code Extension (TypeScript)                                     |
| Relational DB       | PostgreSQL 15 (RDS Multi-AZ)                                       |
| Vector DB           | Qdrant (self-hosted, 1 collection per pipeline version)            |
| Object Storage      | Amazon S3 (raw docs + chunks + ML artifacts)                       |
| Primary LLM         | Anthropic Claude → GPT-4o fallback → Local Ollama last resort      |
| Embeddings          | OpenAI text-embedding-3-large (1536d)                              |
| Reranking           | Cohere Rerank v3 → BGE-Reranker fallback                           |
| PII Masking         | Microsoft Presidio (mandatory before every LLM call)               |
| Experiment Tracking | MLflow                                                             |
| Notifications       | SendGrid (email) + Twilio WhatsApp                                 |
| Cloud               | AWS ECS Fargate, ECR, ALB, WAF, CloudWatch, X-Ray, Secrets Manager |
| Infrastructure      | Terraform                                                          |

---

## Repository Structure

```
PROJECT-6-AutoRAG-Architect/
├── .claude/                      # AI Engineering Operating System
│   ├── CLAUDE.md                 # Master governance contract (read this first)
│   ├── PLAN.md                   # 7-week phased roadmap + 29-person team matrix
│   ├── TASKS.md                  # Sprint task checklist with acceptance criteria
│   ├── MEMORY.md                 # Operational learnings & frozen contracts
│   ├── adr/                      # Architectural Decision Records (ADR-001 to ADR-004)
│   ├── rules/                    # 17 numbered coding standards (00–99)
│   ├── specs/                    # Deep technical specs (stack, DB, API, deployment)
│   │   └── agents/               # Per-agent interface contracts (input/output/errors)
│   ├── docs/                     # Human-readable knowledge base
│   ├── prompts/                  # AI workflow prompts (review, refactor, debug, UI)
│   └── skills/                   # Reusable task playbooks
│
├── .github/
│   └── workflows/
│       └── lint.yml              # GitHub Actions — 8-stage CI/CD gate
│
├── backend/                      # FastAPI + LangGraph service
│   ├── app/
│   │   ├── main.py               # FastAPI app entry point
│   │   ├── routes/               # Thin API route handlers (14 endpoints)
│   │   ├── services/             # Business logic layer
│   │   ├── repositories/         # Database access layer
│   │   └── agents/               # 9 LangGraph stateless agent nodes
│   ├── tests/
│   │   └── fixtures/
│   │       └── adversarial_qa.json  # 10-question hallucination benchmark (sealed)
│   ├── requirements.txt          # Runtime dependencies
│   ├── requirements-dev.txt      # Dev + test dependencies
│   └── pyproject.toml            # ruff, mypy, pytest configuration
│
├── frontend/                     # Next.js 14 dashboard
│   ├── app/                      # App Router pages
│   ├── components/               # shadcn/ui reusable components
│   ├── features/                 # Feature-level modules
│   ├── hooks/                    # Custom React hooks
│   ├── services/                 # API client functions
│   └── package.json
│
├── vscode-extension/             # VS Code developer productivity extension
├── project_docs/                 # BRD, PRD, Architecture, HLD, LLD documents
├── Makefile                      # Developer shortcuts
├── package.json                  # npm workspace root
└── turbo.json                    # Turborepo pipeline config
```

---

## Prerequisites

| Tool    | Version | Purpose                                   | Install                          |
| ------- | ------- | ----------------------------------------- | -------------------------------- |
| Python  | 3.11+   | Backend runtime                           | [python.org](https://python.org) |
| pip     | latest  | Python package manager (comes with Python)| —                                |
| Node.js | 20+     | Frontend runtime                          | [nodejs.org](https://nodejs.org) |
| npm     | 10+     | JS package manager (comes with Node.js)   | —                                |
| Docker  | latest  | Run PostgreSQL, Redis, Qdrant locally     | [docker.com](https://docker.com) |
| Git     | 2.40+   | Version control                           | [git-scm.com](https://git-scm.com) |

Verify before starting:

```bash
python --version    # Python 3.11.x
node --version      # v20.x.x
docker --version    # Docker 24.x
```

---

## Setup & Installation

### 1 — Clone the repository

```bash
git clone https://github.com/your-org/autorag-architect.git
cd autorag-architect
```

### 2 — Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in the required values:

```env
# AI Providers
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
COHERE_API_KEY=...

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autorag

# Cache & Queue
REDIS_URL=redis://localhost:6379

# Vector Store
QDRANT_URL=http://localhost:6333

# Object Storage (local dev uses minio or S3)
S3_BUCKET_NAME=autorag-local
AWS_REGION=us-east-1

# Notifications (optional for local dev)
SENDGRID_API_KEY=...
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...

# Evaluation Flags
PRESIDIO_ENABLED=false          # set true for dev/staging/prod
UNIFIED_SCORE_GATE=0.70         # 0.85 required for staging/prod
```

### 3 — Start infrastructure

```bash
docker compose up -d
```

Verify all containers are healthy:

```bash
docker compose ps
# Expected: postgres, redis, qdrant all show "running"
```

---

## Backend

The backend is a FastAPI application with 9 LangGraph agent nodes. All business logic lives in `services/`, all DB access in `repositories/`, all routing in `routes/`.

### Install dependencies

```bash
# Development (includes ruff, mypy, pytest)
pip install -r backend/requirements-dev.txt

# Production only
pip install -r backend/requirements.txt
```

### Run database migrations

```bash
cd backend && alembic upgrade head
```

### Start the server

```bash
cd backend && uvicorn app.main:app --reload
# With explicit host/port:
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

`--reload` enables hot-reloading on file changes — development only.

### Backend URLs

| URL                          | Purpose                      |
| ---------------------------- | ---------------------------- |
| http://localhost:8000/docs   | Swagger UI — interactive API |
| http://localhost:8000/redoc  | ReDoc API reference          |
| http://localhost:8000/health | Health check                 |

### Backend package reference

| Package          | Purpose                                        |
| ---------------- | ---------------------------------------------- |
| `fastapi`        | Async HTTP framework                           |
| `uvicorn`        | ASGI server                                    |
| `ruff`           | Linter + formatter (replaces flake8 + isort)   |
| `mypy`           | Static type checker                            |
| `pytest`         | Test runner                                    |
| `pytest-asyncio` | Async test support                             |
| `httpx`          | Async HTTP client used in integration tests    |

---

## Frontend

The frontend is a Next.js 14 App Router dashboard with dark-mode glassmorphic UI.

### Install dependencies

Run from the **repo root** — npm workspaces install `frontend/` and `vscode-extension/` together:

```bash
npm install
```

### Start the dev server

```bash
npm run dev --workspace=frontend
# Or start all workspaces via Turborepo:
npm run dev
```

### Build for production

```bash
npm run build --workspace=frontend
```

### Frontend URL

| URL                   | Purpose              |
| --------------------- | -------------------- |
| http://localhost:3000 | Next.js dashboard    |

### Frontend package reference

| Package        | Purpose                                        |
| -------------- | ---------------------------------------------- |
| `next`         | React framework, App Router, SSR               |
| `react`        | UI library                                     |
| `typescript`   | Type safety across all components              |
| `tailwindcss`  | Utility-first CSS                              |
| `shadcn/ui`    | Component library built on Radix UI            |
| `lucide-react` | Icon set                                       |

---

## Running Everything Together

Open three terminals simultaneously:

```bash
# Terminal 1 — Infrastructure (run once)
docker compose up -d

# Terminal 2 — Backend API
cd backend && uvicorn app.main:app --reload

# Terminal 3 — Frontend Dashboard
npm run dev --workspace=frontend
```

All services at a glance:

| Service          | URL                             |
| ---------------- | ------------------------------- |
| Frontend         | http://localhost:3000           |
| Backend Swagger  | http://localhost:8000/docs      |
| Backend Health   | http://localhost:8000/health    |
| Qdrant Dashboard | http://localhost:6333/dashboard |

---

## API Endpoints (14 Core)

All responses follow the standard wrapper: `{ status, data, error, request_id }`
All endpoints require `X-Trace-ID` header for distributed tracing.

| Method | Endpoint                      | Purpose                                          |
| ------ | ----------------------------- | ------------------------------------------------ |
| POST   | `/api/v1/configurator`        | 6-step wizard → pipeline YAML config             |
| POST   | `/api/v1/ingest`              | Upload + OCR + Presidio PII scan + chunk + index |
| POST   | `/api/v1/pipelines`           | Create / version a RAG pipeline                  |
| POST   | `/api/v1/evaluate`            | Trigger 3-layer evaluation (Unified + RAGAS + Adversarial) |
| GET    | `/api/v1/score/{run_id}`      | Fetch score results + failure taxonomy           |
| POST   | `/api/v1/diagnose`            | Classify failure into 5 root-cause types         |
| POST   | `/api/v1/improve`             | Generate ≥ 3 hyperparameter variants             |
| POST   | `/api/v1/approve`             | Submit Auto / HITL deployment decision           |
| POST   | `/api/v1/deploy/{run_id}`     | Blue/Green ECS Fargate deploy                    |
| POST   | `/api/v1/rollback`            | Revert to prior ECS task ARN                     |
| GET    | `/api/v1/query`               | Production RAG query endpoint                    |
| GET    | `/api/v1/experiments`         | List runs + Unified Score deltas                 |
| GET    | `/api/v1/audit-log`           | Immutable audit event log                        |
| GET    | `/api/v1/jobs/{job_id}`       | Poll LangGraph async job status                  |

---

## Development Commands

### Lint, format, type check

```bash
make lint          # ruff check + mypy (backend) · ESLint (frontend)
make format        # ruff format (backend) · prettier (frontend)
make typecheck     # mypy (backend) · tsc --noEmit (frontend)
```

### Run tests

```bash
make test          # pytest -q from backend/ (requires running PostgreSQL + Qdrant)
```

### Individual commands when you only need one side

```bash
# Backend
cd backend && ruff check app              # lint
cd backend && ruff format .               # format
cd backend && mypy app                    # type check
cd backend && pytest -q                   # tests

# Frontend
npm run lint --workspace=frontend         # ESLint
npm run format --workspace=frontend       # prettier
npm run typecheck --workspace=frontend    # tsc --noEmit
```

---

## The 9-Agent Loop

```
 ┌─────────────┐    ┌───────────────┐    ┌─────────┐    ┌────────────────────┐
 │  Ingestion  │ →  │ Query Rewriter│ →  │ Builder │ →  │ Context Compressor │
 └─────────────┘    └───────────────┘    └─────────┘    └────────────────────┘
                                                                    ↓
 ┌─────────┐    ┌──────────┐    ┌───────────┐    ┌─────────┐    ┌───────────┐
 │Deployer │ ←  │ Improver │ ←  │ Diagnoser │ ←  │Observer │ ←  │ Evaluator │
 └─────────┘    └──────────┘    └───────────┘    └─────────┘    └───────────┘
```

| Agent              | Responsibility                                                         |
| ------------------ | ---------------------------------------------------------------------- |
| Ingestion          | Parse documents, mask PII via Presidio, chunk, upload to S3 + Qdrant  |
| Query Rewriter     | Reformulate vague or ambiguous user queries before retrieval           |
| Builder            | Embed chunks (OpenAI 1536d) and index into a versioned Qdrant collection |
| Context Compressor | Rerank via Cohere, trim context to fit LLM token budget                |
| Evaluator          | Calculate Unified Score + RAGAS metrics + run Adversarial benchmark    |
| Observer           | Monitor production latency, cost, quality drift every 60-min window    |
| Diagnoser          | Classify root cause into 5 failure types, trigger Improver             |
| Improver           | Generate ≥ 3 hyperparameter variants, score each, select best          |
| Deployer           | Blue/Green ALB weight swap to ECS Fargate with 10-min auto-rollback    |

Every node is a **stateless `async def` function**. All state lives in `GraphState` (Pydantic model) persisted to PostgreSQL via LangGraph `PostgresSaver`. PII is stripped before any LLM call or checkpoint write.

---

## Deployment Gate — Unified Score

```
Score = (0.25 × Recall@5) + (0.35 × Quality) + (0.25 × Faithfulness)
        − (0.10 × Latency Penalty) − (0.05 × Cost Penalty)
```

| Score Range   | Decision                  | Action                                             |
| ------------- | ------------------------- | -------------------------------------------------- |
| `≥ 0.85`      | Auto-deploy eligible      | ECS Blue/Green promotion proceeds automatically    |
| `0.70 – 0.84` | Human-in-the-loop (HITL)  | Approval required from Mahesh / Bhavesh via email + WhatsApp |
| `< 0.70`      | Hard block                | Deployment blocked; Diagnoser + Improver triggered |

**`Faithfulness < 0.5` = hard block regardless of total score. Non-bypassable.**

---

## CI/CD Pipeline (8 Stages)

```
Lint → Unit Tests → Integration Tests → Docker Build
  → ECR Push → ECS Staging Deploy → Smoke Test → Manual Approval Gate → ECS Production
```

Auto-rollback fires within the 10-minute canary window if:
- `error_rate > 1%`, OR
- `p95 latency > 3000ms`, OR
- `Unified Score drops > 0.10`

---

## Environment Matrix

| Environment  | LLM Provider                       | Database                  | Deploy Target      | Presidio    |
| ------------ | ---------------------------------- | ------------------------- | ------------------ | ----------- |
| `local`      | Local Ollama                       | Docker PostgreSQL          | Docker only        | Optional    |
| `dev`        | Claude API (real)                  | RDS dev instance           | Docker only        | Required    |
| `staging`    | Claude API (real)                  | RDS staging instance       | ECS Fargate        | Required    |
| `production` | Claude → GPT-4o → Ollama failover  | RDS Multi-AZ               | ECS Fargate        | Required    |

---

## Key References

| File                                               | Purpose                                           |
| -------------------------------------------------- | ------------------------------------------------- |
| [.claude/CLAUDE.md](.claude/CLAUDE.md)             | Master governance contract — read before coding   |
| [.claude/PLAN.md](.claude/PLAN.md)                 | 7-week phased roadmap + 29-person team matrix     |
| [.claude/TASKS.md](.claude/TASKS.md)               | Sprint task checklist with acceptance criteria    |
| [.claude/adr/](.claude/adr/)                       | 4 Architectural Decision Records                  |
| [.claude/specs/](.claude/specs/)                   | Stack, database, API, deployment deep specs       |
| [.claude/specs/agents/](.claude/specs/agents/)     | Per-agent interface contracts (input/output/errors) |
| [.claude/rules/coding-standards.md](.claude/rules/coding-standards.md) | 17 non-negotiable coding rules |
| [.claude/prompts/](.claude/prompts/)               | Code review, debug, refactor, UI design guides    |
| [project_docs/](project_docs/)                     | BRD, PRD v2.4, Architecture v1.1, HLD, LLD        |
