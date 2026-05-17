# AutoRAG Architect — 9-Agent Loop

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 | **Updated**: 17-May-2026 (IST)

---

## Overview

AutoRAG Architect is a closed-loop autonomous platform that builds, evaluates, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention.

Nine specialised LangGraph agents handle the full lifecycle — from ingestion and query rewriting through evaluation, diagnosis, improvement, and Blue/Green deployment to AWS ECS Fargate.

---

## Tech Stack

| Layer         | Technology                                               |
| ------------- | -------------------------------------------------------- |
| Backend       | FastAPI + LangGraph (Python 3.11), Celery, Redis         |
| Frontend      | Next.js 14 (React + TypeScript), Tailwind CSS, shadcn/ui |
| Vector DB     | Qdrant                                                   |
| Relational DB | PostgreSQL 15 (RDS)                                      |
| AI            | Anthropic Claude API, OpenAI text-embedding-3-large      |
| Cloud         | AWS ECS Fargate, ECR, RDS, ALB, S3                       |
| VS Code       | Custom productivity extension                            |

---

## Repository Structure

```
.
├── .claude/              # AI governance — rules, specs, skills, prompts
├── .github/              # CI/CD workflows (GitHub Actions)
├── backend/              # FastAPI + LangGraph service (Python 3.11)
│   ├── app/              # Application source code
│   │   ├── main.py       # FastAPI app entry point
│   │   ├── routes/       # API route handlers
│   │   ├── services/     # Business logic
│   │   ├── repositories/ # Database access layer
│   │   └── agents/       # 9 LangGraph agent nodes
│   ├── tests/            # pytest test suite
│   ├── requirements.txt      # Runtime dependencies
│   ├── requirements-dev.txt  # Dev + test dependencies
│   └── pyproject.toml        # ruff, mypy, pytest config
├── frontend/             # Next.js 14 dashboard (App Router)
│   ├── app/              # Next.js App Router pages
│   ├── components/       # Reusable UI components (shadcn/ui)
│   ├── features/         # Feature-level modules
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API client functions
│   └── package.json      # Frontend dependencies
├── vscode-extension/     # VS Code extension (TypeScript)
├── project_docs/         # BRD, PRD, Architecture, HLD, LLD documents
├── .gitattributes        # LF line-ending normalization
├── .prettierrc           # Prettier config
├── Makefile              # Developer shortcuts
├── package.json          # npm workspace root
└── turbo.json            # Turborepo pipeline
```

---

## Prerequisites

Make sure the following are installed before starting:

| Tool          | Version  | Purpose                                      | Install                              |
| ------------- | -------- | -------------------------------------------- | ------------------------------------ |
| Python        | 3.11+    | Backend runtime                              | [python.org](https://python.org)     |
| pip           | latest   | Python package manager                       | Comes with Python                    |
| Node.js       | 20+      | Frontend runtime                             | [nodejs.org](https://nodejs.org)     |
| npm           | 10+      | JavaScript package manager                   | Comes with Node.js                   |
| Docker        | latest   | Run PostgreSQL, Redis, and Qdrant locally    | [docker.com](https://docker.com)     |

Verify your installations:

```bash
python --version      # Python 3.11.x
pip --version         # pip 24.x
node --version        # v20.x.x
npm --version         # 10.x.x
docker --version      # Docker 24.x
```

---

## Setup & Installation

### Step 1 — Clone the repository

```bash
git clone https://github.com/your-org/autorag-architect.git
cd autorag-architect
```

### Step 2 — Configure environment variables

```bash
# Copy the example env file and fill in your API keys
cp .env.example .env
```

Open `.env` and set at minimum:

```
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autorag
REDIS_URL=redis://localhost:6379
QDRANT_URL=http://localhost:6333
```

### Step 3 — Start infrastructure

PostgreSQL, Redis, and Qdrant all run via Docker Compose:

```bash
docker compose up -d
```

Verify all containers are healthy:

```bash
docker compose ps
```

Expected output — all three services should show `running`:

```
NAME        STATUS
postgres    running
redis       running
qdrant      running
```

---

## Backend Setup

The backend is a FastAPI application with LangGraph agents, located in `backend/`.

### Install dependencies

There are two requirements files:

- `requirements.txt` — runtime packages only (FastAPI, Uvicorn, etc.)
- `requirements-dev.txt` — runtime + dev tools (ruff, mypy, pytest, httpx)

For local development, install the dev file (it includes everything):

```bash
pip install -r backend/requirements-dev.txt
```

For production-only installs:

```bash
pip install -r backend/requirements.txt
```

### Apply database migrations

```bash
cd backend
alembic upgrade head
```

### Run the backend server

```bash
# From the repo root
cd backend && uvicorn app.main:app --reload
```

Or with an explicit host/port:

```bash
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The `--reload` flag enables hot-reloading on file changes (development only).

| URL                          | Purpose                         |
| ---------------------------- | ------------------------------- |
| http://localhost:8000/docs   | Swagger UI — interactive API    |
| http://localhost:8000/redoc  | ReDoc — API reference           |
| http://localhost:8000/health | Health check endpoint           |

### Backend dependencies explained

| Package          | Purpose                                          |
| ---------------- | ------------------------------------------------ |
| `fastapi`        | Web framework — async HTTP routing               |
| `uvicorn`        | ASGI server — runs the FastAPI app               |
| `ruff`           | Linter and formatter (replaces flake8 + isort)   |
| `mypy`           | Static type checker                              |
| `pytest`         | Test runner                                      |
| `pytest-asyncio` | Async test support for FastAPI endpoints         |
| `httpx`          | Async HTTP client used in tests                  |

---

## Frontend Setup

The frontend is a Next.js 14 application using the App Router, located in `frontend/`.

### Install dependencies

From the **repo root** (not inside `frontend/`), run:

```bash
npm install
```

This installs packages for all workspaces — `frontend/` and `vscode-extension/` — in a single command using npm workspaces.

### Run the frontend development server

```bash
npm run dev --workspace=frontend
```

Or using Turborepo to start all apps at once:

```bash
npm run dev
```

| URL                   | Purpose                        |
| --------------------- | ------------------------------ |
| http://localhost:3000 | Next.js dashboard              |

### Build for production

```bash
npm run build --workspace=frontend
```

### Frontend dependencies explained

Key packages in `frontend/package.json`:

| Package         | Purpose                                            |
| --------------- | -------------------------------------------------- |
| `next`          | React framework with App Router and SSR            |
| `react`         | UI library                                         |
| `typescript`    | Type safety across all components                  |
| `tailwindcss`   | Utility-first CSS framework                        |
| `shadcn/ui`     | Copy-paste component library built on Radix UI     |
| `lucide-react`  | Icon set                                           |

---

## Running Everything Together

Open three terminals:

**Terminal 1 — Infrastructure**
```bash
docker compose up -d
```

**Terminal 2 — Backend**
```bash
cd backend && uvicorn app.main:app --reload
```

**Terminal 3 — Frontend**
```bash
npm run dev --workspace=frontend
```

All services running:

| Service          | URL                          |
| ---------------- | ---------------------------- |
| Frontend         | http://localhost:3000        |
| Backend API      | http://localhost:8000/docs   |
| Health Check     | http://localhost:8000/health |
| Qdrant Dashboard | http://localhost:6333/dashboard |

---

## Development Commands

### Lint, format, and type check

```bash
make lint          # ruff check + mypy (backend) and ESLint (frontend)
make format        # ruff format (backend) and prettier (frontend)
make typecheck     # mypy (backend) and tsc --noEmit (frontend)
```

### Run tests

```bash
make test          # pytest (backend) — requires running PostgreSQL + Qdrant
```

### Individual commands

```bash
# Backend only
cd backend && ruff check app          # lint
cd backend && ruff format .           # format
cd backend && mypy app                # type check
cd backend && pytest -q               # run tests

# Frontend only
npm run lint --workspace=frontend     # ESLint
npm run format --workspace=frontend   # prettier
npm run typecheck --workspace=frontend  # tsc --noEmit
```

---

## The 9-Agent Loop

```
Ingestion → Query Rewriter → Builder → Context Compressor
    → Evaluator → Observer → Diagnoser → Improver → Deployer
```

| Agent            | Responsibility                                         |
| ---------------- | ------------------------------------------------------ |
| Ingestion        | Parse docs, PII mask via Presidio, chunk, upload to S3 + Qdrant |
| Query Rewriter   | Improve vague or ambiguous user queries                |
| Builder          | Embed chunks with OpenAI and index into Qdrant         |
| Context Compressor | Reduce retrieved context to fit LLM token budget     |
| Evaluator        | Calculate Unified Score + RAGAS metrics + Adversarial  |
| Observer         | Watch production latency, cost, and quality signals    |
| Diagnoser        | Classify root cause across 5 failure categories        |
| Improver         | Generate improved hyperparameter variants              |
| Deployer         | Blue/Green ECS Fargate deploy with auto-rollback       |

Every agent node is a stateless `async def` function. All state is stored in `GraphState` (Pydantic model) and persisted to PostgreSQL via LangGraph's `PostgresSaver`. PII is stripped before any LLM call.

**Deployment gate**: Unified Score ≥ 0.85 required before ECS deploy. `Faithfulness < 0.5` hard-blocks deployment — this cannot be bypassed.

---

## Key References

| File                                       | Purpose                                         |
| ------------------------------------------ | ----------------------------------------------- |
| [.claude/CLAUDE.md](.claude/CLAUDE.md)     | Authoritative build & deploy specification      |
| [.claude/PLAN.md](.claude/PLAN.md)         | 7-week phased roadmap                           |
| [.claude/TASKS.md](.claude/TASKS.md)       | Sprint task checklist                           |
| [.claude/specs/](.claude/specs/)           | Stack, database, API, deployment specs          |
| [.claude/specs/agents/](.claude/specs/agents/) | Agent interface contracts (input/output/errors) |
| [.claude/prompts/](.claude/prompts/)       | Code review, debug, refactor, design guides     |
| [project_docs/6_LLD/](project_docs/6_LLD/) | Low-Level Design — schemas, APIs, agent classes |
