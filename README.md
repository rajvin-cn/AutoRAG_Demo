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
├── backend/              # FastAPI + LangGraph service
├── frontend/             # Next.js 14 dashboard (App Router)
├── vscode-extension/     # VS Code extension
├── project_docs/         # BRD, PRD, Architecture, HLD, LLD documents
├── .gitattributes        # LF line-ending normalization
├── .prettierrc           # Prettier config
├── Makefile              # Developer shortcuts
└── turbo.json            # Turborepo pipeline
```

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 20+ and npm
- Docker (for local Postgres + Redis + Qdrant)

### Setup

```bash
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies
pip install -r backend/requirements-dev.txt

# 3. Start infrastructure (Postgres, Redis, Qdrant)
docker compose up -d

# 4. Start development servers
npm run dev
```

---

## Development

### Lint & Format

```bash
make lint          # ruff + mypy (backend) + ESLint (frontend)
make format        # ruff format (backend) + prettier (frontend)
make typecheck     # mypy + tsc --noEmit
make test          # pytest (backend)
```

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
