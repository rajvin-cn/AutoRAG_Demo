# AutoRAG Architect — Complete Project Tree & Folder Guide

**Version**: v2.4 | **Status**: SOT Aligned
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**For**: All 29 team members onboarding to the project

> Read this file to understand what every folder and file in this project does,
> why it exists, and who owns it. Start here before touching any code.

---

## Root Directory

```
PROJECT-6-AutoRAG-Architect/
├── .gitattributes               ← Line-ending normalization rules
├── .gitignore                   ← Excludes .env, __pycache__, node_modules, etc.
├── .prettierrc                  ← Shared Prettier config for all JS/TS packages
├── docker-compose.yml           ← Local dev: PostgreSQL 15 + Redis 7 + Qdrant
├── Makefile                     ← lint, format, typecheck, test targets (all teams use this)
├── package.json                 ← npm workspaces root (frontend + vscode-extension)
├── PROJECT_TREE.md              ← This file — project map for all team members
├── README.md                    ← Project quickstart + setup instructions
└── turbo.json                   ← Turborepo pipeline config (builds, dev, lint tasks)
```

---

## .claude/ — AI Engineering Operating System

The governance brain of the project. All AI coding agents (Claude Code, Copilot) read this before implementing anything. **Do not modify without team lead approval.**

```
.claude/
├── CLAUDE.md                    ← Master governance contract — highest authority
├── MEMORY.md                    ← Institutional memory, frozen contracts, anti-patterns
├── PLAN.md                      ← 7-week phased roadmap + 29-person specialist matrix
├── SKILL.md                     ← Skill index (all 34 slash commands listed here)
├── TASKS.md                     ← Execution board — task IDs, owners, status, blockers
├── TEAM_EXECUTION_MAP.md        ← Per-team per-phase daily reference (NEW — v2.4)
├── settings.json                ← Claude Code project settings
├── settings.local.json          ← Local overrides (not committed)
│
├── adr/                         ← Architectural Decision Records (why we chose what we chose)
│   ├── 001-langgraph.md         ← Why LangGraph over Celery-only for agent orchestration
│   ├── 002-qdrant.md            ← Why Qdrant over Pinecone / Weaviate
│   ├── 003-fargate.md           ← Why ECS Fargate over EKS / Lambda
│   └── 004-unified-score.md     ← Why weighted composite score as deployment gate
│
├── agents/                      ← AI agent role definitions for Claude Code
│   ├── code-reviewer.md         ← Code review agent persona and checklist
│   └── security-auditor.md      ← Security audit agent persona and checklist
│
├── commands/                    ← Slash command shortcuts (/project:standup, etc.)
│   ├── commit.md                ← /project:commit — guided commit with message format
│   ├── deploy.md                ← /project:deploy — deployment checklist runner
│   ├── fix-issue.md             ← /project:fix — guided bug fix workflow
│   ├── review.md                ← /project:review — pre-PR review checklist
│   └── standup.md               ← /project:standup — daily standup generator
│
├── docs/                        ← Human-readable knowledge base (project context)
│   ├── agents.md                ← 9-agent loop descriptions and interaction patterns
│   ├── api_spec.md              ← 14-endpoint REST contract summary
│   ├── architecture.md          ← System architecture narrative
│   ├── db_schema.md             ← PostgreSQL schema reference (9 tables)
│   ├── deployment.md            ← ECS Fargate deployment runbook
│   ├── doc-templates.md         ← Documentation templates and standards
│   ├── engineering-workflow.md  ← Daily engineering workflow (PR, merge, deploy)
│   ├── loadout.md               ← Team tools, accounts, and access requirements
│   ├── mcp.md                   ← MCP server configuration guide
│   ├── prd.md                   ← Product Requirements Document summary
│   └── skills.md                ← Skills usage guide and catalog
│
├── hooks/
│   └── lint-on-edit.ps1         ← PostToolUse hook — runs ruff + ESLint after every file edit
│
├── prompts/                     ← AI workflow prompts (load before common tasks)
│   ├── debug-any-bug.md         ← Systematic bug fixing workflow
│   ├── frontend-design-guide.md ← UI/UX standards, color system, components
│   ├── refactor-messy-code.md   ← Behavior-preserving cleanup guide
│   └── review-code.md           ← Pre-PR code review checklist
│
├── rules/                       ← 17 numbered coding rules (non-negotiable)
│   ├── 00-global-architect.md   ← Clean architecture, separation of concerns
│   ├── 10-backend-fastapi.md    ← Thin routes, services, repositories, async-first
│   ├── 20-frontend-nextjs.md    ← TypeScript, small components, server-first
│   ├── 25-frontend-ui-design.md ← Colors, typography, spacing, dark mode, responsive
│   ├── 30-database-postgres.md  ← UUID v7 PKs, migrations, constraints, soft-delete
│   ├── 35-api-contracts.md      ← Versioned APIs, typed schemas, consistent errors
│   ├── 40-cache-redis.md        ← Intentional TTLs, wrapped access, cache invalidation
│   ├── 45-environment-config.md ← Validate at startup, centralized config, no secrets
│   ├── 50-rag-system.md         ← Advanced chunking, 4-stage retrieval, 3-layer eval
│   ├── 55-data-model-versioning.md ← Versioned datasets, reproducible runs, tracking
│   ├── 60-agents.md             ← LangGraph DAG, stateless nodes, PII-masked, X-Trace-ID
│   ├── 70-security.md           ← No hardcoded secrets, injection resistance, validation
│   ├── 80-testing-quality.md    ← 90% LangGraph edge coverage, 100% adversarial pass rate
│   ├── 85-error-observability.md ← Structured logs, tracing, health checks
│   ├── 90-devops-deployment.md  ← ECS Fargate, 8-stage CI/CD, auto-rollback
│   ├── 95-documentation-standards.md ← Saffronyx Elite format, stage-folder exports
│   ├── 99-response-style.md     ← Minimal changes, production code only, no fluff
│   ├── ai-safety.md             ← 3-layer eval stack, hard safety rules, prompt management
│   ├── api-conventions.md       ← 14 core endpoints, distributed standards
│   ├── backend-python.md        ← Python patterns, async, agent logic, naming conventions
│   ├── coding-standards.md      ← Full 17-rule enforcement specification
│   ├── data-standards.md        ← Storage stack, PostgreSQL/Qdrant/LangGraph standards
│   ├── operations.md            ← CI/CD gate chain, deployment topology, observability
│   └── testing.md               ← KPIs, graph testing, validation sets, tools
│
├── scripts/
│   ├── post-edit-check.ps1      ← Windows: runs lint after file edits
│   └── post-edit-check.sh       ← Unix: runs lint after file edits
│
├── skills/                      ← 34 reusable task playbooks (one per agent/feature)
│   ├── create-adversarial-eval/ ← Build adversarial Q&A evaluation suite
│   ├── create-agent/            ← Scaffold a new LangGraph agent node
│   │   ├── skill.md
│   │   ├── checklists/
│   │   ├── examples/
│   │   ├── prompts/
│   │   └── templates/
│   ├── create-analytics-metric/ ← Add a new metric to the evaluation pipeline
│   ├── create-api/              ← Scaffold a new FastAPI endpoint (route+service+repo)
│   ├── create-channel-adapter/  ← Add a new notification channel adapter
│   ├── create-configurator-agent/ ← Build the 6-step configurator wizard
│   ├── create-context-compressor/ ← Implement context compression node
│   ├── create-deployer-agent/   ← ECS Blue/Green deployer agent
│   │   └── checklists/deployment-safety.md
│   ├── create-diagnoser-agent/  ← 5-type failure classification agent
│   │   └── prompts/failure-classification.jinja2
│   ├── create-ecs-service/      ← Provision a new ECS Fargate service via Terraform
│   ├── create-hybrid-retrieval/ ← Dense + BM25 hybrid search implementation
│   ├── create-improver-agent/   ← Hyperparameter variant generator agent
│   ├── create-ingestion-agent/  ← Document parser + PII mask + S3 upload
│   ├── create-integration/      ← Add a new third-party integration (SendGrid, Twilio, etc.)
│   ├── create-langgraph-workflow/ ← Full LangGraph workflow scaffold
│   │   ├── anti-patterns.md
│   │   ├── skill.md
│   │   ├── checklists/checklist.md
│   │   └── examples/node_example.py
│   ├── create-migration/        ← Alembic migration creation guide
│   ├── create-nlp-classifier/   ← NLP text classification component
│   ├── create-observer-agent/   ← Production latency/cost/quality monitor
│   ├── create-qdrant-collection/ ← Qdrant collection factory with HNSW config
│   ├── create-query-rewriter/   ← Query rewriter agent node
│   ├── create-ragas-evaluation/ ← RAGAS metrics integration
│   ├── create-rag-evaluator/    ← Full 3-layer evaluator implementation
│   ├── create-rag-pipeline/     ← End-to-end RAG pipeline scaffold
│   ├── create-realtime-handler/ ← WebSocket / streaming handler
│   ├── create-service/          ← FastAPI service layer scaffold
│   ├── create-test-suite/       ← pytest + Vitest test suite scaffold
│   ├── create-ticket-workflow/  ← Issue/ticket workflow automation
│   ├── create-unified-score/    ← Unified Score formula implementation
│   ├── create-webhook-handler/  ← Outbound webhook dispatcher with HMAC signing
│   ├── debug-langgraph/         ← LangGraph debugging playbook
│   ├── debug-rag-failures/      ← RAG failure diagnosis playbook (5 failure types)
│   ├── debug-realtime/          ← Real-time / streaming debugging playbook
│   ├── develop-dashboard-ui/    ← Next.js dashboard component development guide
│   ├── review-llm-safety/       ← LLM prompt safety review checklist
│   └── review-security/         ← Security audit checklist (Rule 70)
│
└── specs/                       ← Deep technical implementation SoT (per component)
    ├── api-design.md            ← API design patterns, versioning, error contracts
    ├── aws-infrastructure.md    ← AWS resource specs, IAM, VPC, ECS topology
    ├── database.md              ← Full PostgreSQL schema, indexes, constraints, lifecycle
    ├── deployment.md            ← ECS deploy config, rollback triggers, canary rules
    ├── frontend.md              ← Next.js architecture, component structure, state
    ├── integrations.md          ← SendGrid, Twilio, MLflow integration specs
    ├── stack.md                 ← Full technology stack with versions and rationale
    └── agents/                  ← Agent interface contracts (one file per agent)
        ├── README.md            ← How to read agent contracts
        ├── 01-ingestion.md      ← Ingestion agent: inputs, outputs, PII gate
        ├── 02-query-rewriter.md ← Query Rewriter: rewrite logic, fallback
        ├── 03-builder.md        ← Builder: embedding + Qdrant indexing contract
        ├── 04-context-compressor.md ← Compressor: token budget, truncation strategy
        ├── 05-evaluator.md      ← Evaluator: Unified Score + RAGAS + adversarial
        ├── 06-observer.md       ← Observer: production metrics, alert thresholds
        ├── 07-diagnoser.md      ← Diagnoser: 5 failure types, classification logic
        ├── 08-improver.md       ← Improver: variant generation, hyperparameter tuning
        └── 09-deployer.md       ← Deployer: Blue/Green ECS, rollback policy
```

---

## backend/ — FastAPI + LangGraph Workers (Python 3.11)

**Owner:** Team 10 (shell), Team 5 (ingestion), Team 4 (graph), Team 6 (retrieval), Team 7 (PII)

```
backend/
├── .dockerignore
├── .env.example                 ← Required env vars — copy to .env, never commit .env
├── .gitignore
├── Dockerfile                   ← Multi-stage build; produces immutable ECR image
├── main.py                      ← FastAPI app entry point (uvicorn target)
├── pyproject.toml               ← ruff + mypy config, tool settings
├── requirements.txt             ← Runtime dependencies (pinned versions)
├── requirements-dev.txt         ← Dev + test: ruff, mypy, pytest, pytest-asyncio
│
├── app/
│   ├── api/
│   │   └── v1/                  ← All 14 REST endpoints live here (thin route handlers only)
│   ├── core/                    ← Config loading, logging setup, middleware, startup validation
│   ├── db/                      ← SQLAlchemy models + Alembic migrations
│   ├── graph/                   ← LangGraph state machine
│   │   ├── state.py             ← GraphState Pydantic model — LOCKED after P6-1 merges
│   │   ├── workflow.py          ← Conditional edges — all retry logic lives here (not in nodes)
│   │   └── nodes/
│   │       └── __init__.py      ← Agent node stubs (one async def per agent)
│   ├── models/                  ← Pydantic request/response schemas (DTOs)
│   └── services/                ← All business logic (routes delegate here, never bypass)
│
└── tests/
    └── fixtures/
        └── adversarial_qa.json  ← SEALED 10-question adversarial set — do not modify
```

**Key rules for backend:**
- Routes call services. Services call repositories. Never skip layers.
- All agent nodes: `async def`, stateless, PII-masked, log `X-Trace-ID`.
- Retries are explicit graph edges in `workflow.py` — no `try/except` retry loops in nodes.
- `audit_log` table is INSERT ONLY — no UPDATE or DELETE, ever.

---

## frontend/ — Next.js 14 Dashboard (TypeScript)

**Owner:** Team 9 (Saurabh Kumar)

```
frontend/
├── .dockerignore
├── .env.example                 ← Frontend environment variables
├── .eslintrc.json               ← ESLint config (extends shared config)
├── .gitignore
├── Dockerfile                   ← Multi-stage Next.js production build
├── package.json                 ← Frontend dependencies + npm scripts
│
├── app/                         ← Next.js App Router pages
│   ├── layout.tsx               ← Root layout — dark theme, global providers (P7-1 ✅)
│   ├── page.tsx                 ← Landing / home page
│   ├── configurator/            ← 6-step wizard UI → POST /api/v1/configurator (P7-2)
│   └── dashboard/               ← Agent node maps + Unified Score charts (P7-3)
│
├── components/
│   ├── agents/                  ← AgentNode status cards (idle/running/done/error)
│   ├── analytics/               ← Unified Score sparklines, latency histogram, cost chart
│   └── ui/                      ← shadcn/ui base components (Button, Card, Dialog, etc.)
│
├── lib/                         ← API client, utilities, type helpers
└── types/                       ← TypeScript type definitions
```

**Key rules for frontend:**
- Dark mode by default (`#0A0A0A` background).
- Spacing always multiples of 4px (Tailwind scale).
- Server components by default; `"use client"` only when using state/effects/events.
- Loading, error, and empty states must be handled explicitly.

---

## infra/ — Terraform + AWS Infrastructure

**Owner:** Team 1 (Ashish Singh)

```
infra/
├── bootstrap/                   ← One-time setup: S3 state bucket + DynamoDB lock table
│   ├── main.tf
│   ├── outputs.tf
│   ├── terraform.tfvars.example
│   ├── variables.tf
│   └── versions.tf
│
├── ci/
│   └── github_actions.ecs-deploy.yaml ← CI/CD ECS deploy workflow config
│
├── environments/
│   ├── dev.tfvars.example       ← Dev environment variable values (no real values)
│   └── staging.tfvars.example   ← Staging environment variable values
│
└── modules/                     ← Reusable Terraform modules (one per AWS service)
    ├── alb/                     ← Application Load Balancer + target groups
    ├── ecr/                     ← Elastic Container Registry (image storage)
    ├── ecs_fargate/             ← ECS Fargate cluster, task definitions, services
    ├── iam_core/                ← IAM roles and policies (least-privilege)
    ├── rds/                     ← RDS PostgreSQL 15 (Multi-AZ in production)
    ├── s3_buckets/              ← S3 buckets: ingestion-docs, pipeline-snapshots
    └── vpc/                     ← VPC, subnets, route tables, NAT gateway
```

**Key rules for infra:**
- All changes via Terraform — no manual AWS console changes.
- `terraform plan` before every PR — no `apply` in CI.
- Immutable SHA image tags in ECS task definitions — never `latest`.

---

## vscode-extension/ — VS Code Extension (TypeScript)

**Owner:** Team 10

```
vscode-extension/
├── package.json                 ← Extension manifest + dependencies
├── README.md                    ← Extension documentation
├── tsconfig.json                ← TypeScript config
└── src/
    └── placeholder.ts           ← Extension entry point (development in progress)
```

---

## scripts/ — Dev Utility Scripts

```
scripts/
├── dev-setup.ps1                ← Windows: one-command local env setup
└── dev-setup.sh                 ← Unix/Mac: one-command local env setup
```

---

## .github/ — CI/CD Workflows

```
.github/
└── workflows/
    └── lint.yml                 ← GitHub Actions: runs ruff + mypy + ESLint on every PR
```

---

## Root Config Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Starts PostgreSQL 15 (port 5432) + Redis 7 (port 6379) + Qdrant (port 6333) locally |
| `Makefile` | `make lint` / `make format` / `make typecheck` / `make test` / `make clean` |
| `package.json` | npm workspaces root — `npm install` installs frontend + vscode-extension |
| `turbo.json` | Turborepo task pipeline (dev, build, lint share cache across workspaces) |
| `.prettierrc` | Shared Prettier formatting rules (2-space indent, single quotes, trailing commas) |
| `.gitattributes` | `* text=auto` — normalizes line endings across Windows/Unix |
| `.gitignore` | Excludes: `.env`, `node_modules/`, `__pycache__/`, `.mypy_cache/`, `dist/`, `*.pdf` |

---

## Local Development URLs

| URL | Service |
|-----|---------|
| http://localhost:3000 | Next.js Dashboard |
| http://localhost:8000 | FastAPI Backend |
| http://localhost:8000/docs | Swagger UI (interactive API) |
| http://localhost:8000/health | Health check endpoint |
| http://localhost:6333/dashboard | Qdrant Dashboard |

---

## Governance Authority Chain

```
CLAUDE.md  →  PLAN.md  →  TASKS.md  →  TEAM_EXECUTION_MAP.md  →  specs/  →  rules/  →  adr/
 (master)    (roadmap)   (execution)   (per-team daily view)     (deep)    (rules)   (decisions)
```

When in doubt about what to implement: read `CLAUDE.md` first, then the relevant `specs/` file, then the relevant `rules/` file. If still uncertain, check `TASKS.md` for your task's acceptance criteria.

---

**Project Launch**: Phase P1 + P2 complete ✅ | Phase P3 active 🔴
**Support**: Contact Team 10 (Mahesh Kumar) for platform issues.
**Governance**: `.claude/CLAUDE.md` is the authoritative source — always read it first.
