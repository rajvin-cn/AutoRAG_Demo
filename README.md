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
├── .claude/              # AI governance — rules, specs, skills, prompts, hooks
├── .github/              # CI/CD workflows (GitHub Actions)
├── backend/              # FastAPI + LangGraph service
├── frontend/             # Next.js 14 dashboard (App Router)
├── vscode-extension/     # VS Code extension
├── project_docs/         # BRD, PRD, Architecture, HLD, LLD documents
├── .gitattributes        # LF line-ending normalization
├── .pre-commit-config.yaml  # Pre-commit hooks (ruff, mypy, prettier, ESLint)
├── .prettierrc           # Prettier config
├── Makefile              # Developer shortcuts
├── pnpm-workspace.yaml   # pnpm monorepo workspace
└── turbo.json            # Turborepo pipeline
```

---

## Quick Start

### Prerequisites

- Python 3.11+
- [uv](https://docs.astral.sh/uv/) — Python package manager
- Node.js 20+ and [pnpm](https://pnpm.io/)
- Docker (for local Postgres + Redis + Qdrant)
- pre-commit

### Setup

```bash
# 1. Install pre-commit hooks
pre-commit install

# 2. Install frontend dependencies
pnpm install

# 3. Install backend dependencies
uv sync --directory backend

# 4. Start infrastructure (Postgres, Redis, Qdrant)
docker compose up -d

# 5. Start development servers
pnpm dev
```

---

## Development

### Lint & Format

```bash
make lint          # ruff + mypy (backend) + ESLint (frontend)
make format        # ruff format + prettier
make typecheck     # mypy + tsc --noEmit
make test          # pytest (backend)
make pre-commit    # run all pre-commit hooks on every file
```

### Hooks (automatic)

| Trigger                | What runs                                                   |
| ---------------------- | ----------------------------------------------------------- |
| Every Claude Code edit | `.claude/hooks/lint-on-edit.ps1` — ruff, ESLint, prettier   |
| Every `git commit`     | pre-commit — ruff, mypy, prettier, ESLint, secret detection |
| CI Stage 1             | `make lint` — full lint chain                               |

---

## The 9-Agent Loop

```
Ingestion → Rewriter → Builder → Compressor
    → Evaluator → Observer → Diagnoser → Improver → Deployer
```

Every agent is stateless at node level. State is persisted to PostgreSQL via LangGraph's `PostgresSaver`. PII is stripped before any LLM call.

**Deployment gate**: Unified Score ≥ 0.85 required before ECS deploy. Faithfulness < 0.5 hard-blocks deployment.

---

## Key References

| File                                       | Purpose                                         |
| ------------------------------------------ | ----------------------------------------------- |
| [.claude/CLAUDE.md](.claude/CLAUDE.md)     | Authoritative build & deploy specification      |
| [.claude/PLAN.md](.claude/PLAN.md)         | 7-week phased roadmap                           |
| [.claude/TASKS.md](.claude/TASKS.md)       | Sprint task checklist                           |
| [.claude/specs/](.claude/specs/)           | Stack, database, API, deployment specs          |
| [.claude/prompts/](.claude/prompts/)       | Code review, debug, refactor, design guides     |
| [project_docs/6_LLD/](project_docs/6_LLD/) | Low-Level Design — schemas, APIs, agent classes |
