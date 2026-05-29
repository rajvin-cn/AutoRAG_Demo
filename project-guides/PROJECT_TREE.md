# 🗂️ AutoRAG Architect — Complete Project Tree & Folder Guide

**Version**: v3.0 | **Status**: SOT Aligned | **Updated**: 29-May-2026 (IST)
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar | **Project Guide**: Sudhanshu Kumar, Euron Consulting
**For**: All 29 team members — read this before touching any code

> This file explains **every folder and file** in the project — what it is, what it does, and who owns it.
> Start here if you are new to the project.
>
> **Execution Model**: 8 phases (Pre-A → Pre-E for governance freeze, then Build-A → Build-C for product)
> **Tech Stack**: v3.0 — Supabase (PostgreSQL + pgvector + Storage), Gemini Flash 3.5, LangGraph, Next.js 14, Python 3.11
> **Local Dev**: Single command: `docker compose up` — starts 7 services including PostgreSQL, Redis, backend, frontend, Prometheus, Grafana

---

## 📋 Quick Navigation

- [Root Files](#root-files)
- [.claude/ — AI Operating System](#claude--ai-engineering-operating-system)
- [.github/ — CI/CD](#github--cicd-workflows)
- [architecture/ — Human Architecture Docs](#architecture--human-readable-architecture-docs)
- [observability/ — Prometheus + Grafana + Alerts](#observability--prometheus--grafana--alerts--slos)
- [security/ — Scanning + AI Guardrails Governance](#security--security-scanning--ai-guardrails-governance)
- [autorag-server/ — Python API + Guardrails + Retrieval](#autorag-server--fastapi--langgraph-python-311)
- [autorag-client/ — Dashboard](#autorag-client--nextjs-14-dashboard)
- [infra/ — Terraform](#infra--terraform--aws-infrastructure)
- [vscode-extension/ — VS Code Tool](#vscode-extension--vscode-extension)
- [scripts/ — Dev Utilities](#scripts--developer-utility-scripts)
- [project_docs/ — Documents](#project_docs--formal-project-documents)
- [project-guides/ — Core Guidance Documents](#project-guides--core-guidance-documents)
- [Local Dev URLs](#local-development-urls)

---

## Root Files

Every file at the repo root has a specific purpose. Nothing here is clutter.

```
PROJECT-6-AutoRAG-Architect/          ← repo root
│
├── README.md                         ← START HERE — full setup guide (Docker-only: git clone → .env → docker compose up)
├── Makefile                          ← Shortcuts: make lint / test / format / setup / sync-check
├── docker-compose.yml                ← ONE COMMAND TO START EVERYTHING: docker compose up
│                                        7 services: PostgreSQL, Redis, FastAPI (hot-reload), 
│                                        Next.js (dev server), Prometheus, Grafana, redis-exporter
│                                        All on localhost: DB 5432, Backend 8000, Frontend 3000, 
│                                        Prometheus 9090, Grafana 3001
├── package.json                      ← npm workspace root (frontend + vscode-extension)
├── turbo.json                        ← Turborepo: parallel builds/lints across workspaces
├── .prettierrc                       ← Shared formatting rules for all TS/JS/JSON/MD files
├── .gitignore                        ← Blocks: .env, .env.dev, .env.prod, node_modules/, __pycache__/
├── .gitattributes                    ← Line-ending normalization (LF everywhere)
├── .pre-commit-config.yaml           ← Git pre-commit hooks (lint + mypy + stack drift check)
│
├── project-guides/                   ← ALL GUIDANCE DOCUMENTS (ONBOARDING.md, PROJECT_TREE.md)
│
└── .env.example                      ← ✅ ROOT ENV TEMPLATE — copy to .env, ask lead for values
                                         (dev/staging/prod templates live in autorag-server/ and autorag-client/)
```

| File | When You Touch It |
|------|------------------|
| `README.md` | Update whenever the project setup or stack changes |
| `ONBOARDING.md` | Update when reading order or Day 1 steps change |
| `PROJECT_TREE.md` | Update whenever new folders or files are added |
| `Makefile` | Add targets when new developer commands are needed |
| `docker-compose.yml` | Update when adding/removing local services; keep port map in sync |
| `.env.example` | Update when new env vars are introduced |
| `.pre-commit-config.yaml` | When adding new automated checks to git commits |

---

## .claude/ — AI Engineering Operating System

> **What is this folder?** It is the governance brain of the project. Every AI coding agent (Claude Code) reads files here before generating any code. It ensures all AI output follows project standards.
>
> **Who reads it?** AI agents read it automatically. Developers should read it before starting any task.
>
> **Can I modify it?** Only with Team Lead approval. These files govern the entire project.

```
.claude/
│
├── 📄 CLAUDE.md                     ← MASTER GOVERNANCE CONTRACT — read before any coding
│                                       Contains: 17 coding rules, forbidden patterns,
│                                       architecture overview, definitions of done
│
├── 📄 PLAN.md                       ← Phase-based roadmap (8 phases: Pre-A→Pre-E + Build-A→Build-C)
│                                       + 29-person team matrix
│                                       Contains: phase goals, deliverables, team allocations
│
├── 📄 TASK_TRACKER.md               ← **Unified execution board** (canonical source of truth)
│                                       Phase | Task ID | Team | Status | Dependencies
│
├── 📄 NAMING_REFERENCE.md           ← Task ID mapping (old P-numbers → new Phase format)
│                                       Contains: task IDs, owners, acceptance criteria, status
│
├── 📄 MEMORY.md                     ← Institutional memory index
│                                       Contains: links to memory files, frozen contracts, lessons learned
│
├── 📄 PRE-EXECUTION-CHECKLIST.md    ← Pre-execution readiness tracker (50 tasks, 5 phases)
│                                       Status of Pre-A through Pre-E + critical path items
│
├── 📄 SKILL.md                      ← Index of all slash commands (skills)
├── 📄 TEAM_EXECUTION_MAP.md         ← Per-team daily reference view
├── 📄 settings.json                 ← Claude Code project settings + hook registration
│
├── 📁 adr/                          ← ARCHITECTURAL DECISION RECORDS
│   │                                   "Why did we choose X over Y?" — read before questioning tech choices
│   ├── 001-langgraph.md             ← Why LangGraph over Celery-only for agent orchestration
│   ├── 002-qdrant.md                ← ⚠️ SUPERSEDED by ADR-005 (Qdrant replaced by Supabase Vector)
│   ├── 003-fargate.md               ← Why ECS Fargate over EKS or Lambda
│   ├── 004-unified-score.md         ← Why weighted composite score as deployment gate
│   └── 005-supabase.md              ← Why Supabase replaces RDS + Qdrant + S3 (v3.0)
│
├── 📁 agents/                       ← AI agent role definitions for Claude Code
│   ├── code-reviewer.md             ← Code review agent persona + checklist
│   └── security-auditor.md          ← Security audit agent persona + checklist
│
├── 📁 commands/                     ← Slash command shortcuts
│   ├── commit.md                    ← /project:commit — guided commit with message format
│   ├── deploy.md                    ← /project:deploy — deployment checklist runner
│   ├── fix-issue.md                 ← /project:fix — guided bug fix workflow
│   ├── review.md                    ← /project:review — pre-PR review checklist
│   └── standup.md                   ← /project:standup — daily standup generator
│
├── 📁 docs/                         ← Human-readable knowledge base
│   ├── AGENTS.md                    ← 9-agent loop descriptions and interactions
│   ├── API_SPEC.md                  ← 14-endpoint REST contract summary
│   ├── ARCHITECTURE.md              ← System architecture narrative
│   ├── DB_SCHEMA.md                 ← PostgreSQL schema (9 tables, UUID v7 PKs)
│   ├── DEPLOYMENT.md                ← ECS Fargate deployment runbook
│   ├── DOC-TEMPLATES.md             ← Documentation templates and standards
│   ├── LOADOUT.md                   ← Team tools, accounts, access requirements
│   ├── MCP.md                       ← MCP server configuration guide
│   ├── PRD.md                       ← Product Requirements Document summary
│   ├── SKILLS.md                    ← Skills usage guide
│   ├── docker-guide.md              ← Beginner Docker guide (local/dev/staging/production)
│   └── engineering-workflow.md      ← Daily workflow (PR, merge, deploy)
│
├── 📁 hooks/                        ← Auto-run scripts after every file edit
│   └── lint-on-edit.ps1             ← Runs ruff + mypy + ESLint after every Claude edit
│
├── 📁 prompts/                      ← AI workflow prompts (load before common tasks)
│   ├── debug-any-bug.md             ← Systematic bug fixing prompt
│   ├── frontend-design-guide.md     ← UI/UX standards, color system, dark mode
│   ├── refactor-messy-code.md       ← Behavior-preserving cleanup guide
│   └── review-code.md               ← Pre-PR code review checklist prompt
│
├── 📁 rules/                        ← 17 NUMBERED CODING RULES (non-negotiable)
│   ├── coding-standards.md          ← Full 17-rule specification (read this first)
│   ├── 00-global-architect.md       ← Clean architecture, separation of concerns
│   ├── 10-backend-fastapi.md        ← Routes thin, services thick, async-first
│   ├── 20-frontend-nextjs.md        ← TypeScript, small components, server-first
│   ├── 25-frontend-ui-design.md     ← Colors, typography, spacing, dark mode
│   ├── 30-database-postgres.md      ← UUID v7 PKs, Alembic migrations, soft-delete
│   ├── 35-api-contracts.md          ← Versioned APIs, typed schemas, X-Trace-ID
│   ├── 40-cache-redis.md            ← TTLs, wrapped access, no raw Redis calls
│   ├── 45-environment-config.md     ← Validate at startup, no secrets in code
│   ├── 50-rag-system.md             ← 4-stage retrieval, 3-layer eval, pgvector
│   ├── 55-data-model-versioning.md  ← Versioned datasets, reproducible runs
│   ├── 60-agents.md                 ← LangGraph DAG, stateless nodes, PII-masked
│   ├── 70-security.md               ← No hardcoded secrets, injection resistance
│   ├── 80-testing-quality.md        ← 90% edge coverage, 100% adversarial pass rate
│   ├── 85-error-observability.md    ← Structured JSON logs, X-Trace-ID, health checks
│   ├── 90-devops-deployment.md      ← ECS Fargate, 8-stage CI/CD, auto-rollback
│   ├── 95-documentation-standards.md ← Saffronyx Elite format, stage-folder exports
│   ├── 99-response-style.md         ← Minimal changes, production code only
│   ├── ai-safety.md                 ← 3-layer eval, hard safety rules, prompt standards
│   ├── api-conventions.md           ← 14 endpoints, response wrapper, failover chain
│   ├── backend-python.md            ← Python patterns, async, agent logic, naming
│   ├── data-standards.md            ← Supabase PostgreSQL + Vector + Storage standards
│   ├── operations.md                ← CI/CD gates, ECS topology, observability stack
│   └── testing.md                   ← KPIs, LangGraph testing, validation sets
│
├── 📁 scripts/                      ← Utility scripts
│   ├── post-edit-check.ps1          ← Windows post-edit check
│   └── post-edit-check.sh           ← Unix post-edit check
│
└── 📁 specs/                        ← DEEP TECHNICAL SPECIFICATIONS (AI source of truth)
    ├── stack.md                     ← Complete tech stack with versions (canonical reference)
        ├── 05-evaluator.md          ← Unified Score + RAGAS + adversarial benchmark
        ├── 06-observer.md           ← Production metrics, p95 latency, alert thresholds
        ├── 07-diagnoser.md          ← 5 failure types, classification logic
        ├── 08-improver.md           ← Variant generation, hyperparameter tuning
        └── 09-deployer.md           ← Blue/Green ECS, ALB weight swap, rollback policy
```

---

## .github/ — CI/CD Workflows

> CI/CD is split into focused workflow files — each has one job. Failures are easier to locate and fix.

```
.github/
└── workflows/
    ├── lint.yml          ← Stage 1: ruff + mypy + ESLint + Prettier + tsc
    │                        Trigger: every push + PR to any branch
    │
    ├── test.yml          ← Stage 2 + 3: pytest unit + Vitest + integration tests (real Supabase)
    │                        Trigger: every push + PR
    │
    ├── security.yml      ← Security scanning: gitleaks + bandit SAST + pip-audit + npm audit
    │                        Trigger: every push + PR + daily at 02:00 UTC
    │
    ├── deploy.yml        ← Stages 4–8: Docker build → ECR → ECS staging → smoke → approval → production
    │                        Trigger: push to testing or main only (never feature branches)
    │
    └── infra.yml         ← Terraform fmt + validate + plan (no apply)
                             Trigger: changes to infra/** only
```

**Trigger matrix:**

| Workflow | Feature Branch | development | testing | main |
|----------|---------------|-------------|---------|------|
| `lint.yml` | ✅ | ✅ | ✅ | ✅ |
| `test.yml` | ✅ | ✅ | ✅ | ✅ |
| `security.yml` | ✅ + daily | ✅ + daily | ✅ + daily | ✅ + daily |
| `deploy.yml` | ❌ | ❌ | ✅ | ✅ |
| `infra.yml` | ✅ (if infra/** changed) | ✅ | ✅ | ✅ |

---

## architecture/ — Human-Readable Architecture Docs

> Human entry point for architecture. Does NOT duplicate files — links into `.claude/specs/` and `.claude/adr/`.
> AI agents use `.claude/` directly. This folder is for humans: leads, reviewers, architects.

```
architecture/
├── README.md             ← Navigation index: links to all specs + ADRs + agent contracts
└── adr-index.md          ← All 5 ADRs summarized: decision, why, constraints
```

---

## observability/ — Prometheus + Grafana + Alerts + SLOs

**Owner:** Team 6 (DevOps) + Team 10

> Monitoring config, alert rules, and SLO definitions. Gives the team a single landing zone for all observability infrastructure. Wired into the CI/CD pipeline at P10-4.

```
observability/
├── README.md                        ← Setup guide + all local URLs + production notes
│
├── prometheus/
│   ├── prometheus.local.yml         ← LOCAL scrape config (docker container targets)
│   │                                   Scrapes: autorag-server:8000/metrics, redis-exporter:9121
│   │                                   Loaded by docker-compose (prometheus service)
│   └── prometheus.yml.example       ← Production template (ECS task IPs, remote write)
│
├── grafana/
│   ├── provisioning/
│   │   ├── datasources/
│   │   │   └── prometheus.yml       ← Auto-wires Prometheus at http://prometheus:9090 on boot
│   │   └── dashboards/
│   │       └── dashboard-provider.yml ← Tells Grafana to load JSON from /var/lib/grafana/dashboards
│   └── dashboards/
│       └── autorag-overview.json    ← 6-panel overview: p95 latency, error rate, Unified Score,
│                                       Redis queue depth, latency time-series, request rate
│
├── alerts/
│   └── autorag-alerts.yml           ← 4 alert rules:
│                                       HighP95Latency (> 3s)
│                                       HighErrorRate (> 1%)
│                                       UnifiedScoreDrop (< 0.75)
│                                       RedisQueueDepthHigh (> 500)
└── slo/
    └── slo-definitions.md           ← SLO targets: p95 < 3s, Unified Score >= 0.85,
                                        99.5% availability = 3.6h/month error budget
```

---

## security/ — Security Scanning + AI Guardrails Governance

> Two concerns in one folder: (1) CI scanning tools, (2) AI safety policy docs and red-team datasets.
> Runtime guardrail **code** lives in `autorag-server/app/guardrails/` — never here.

```
security/
├── README.md             ← How to run each tool locally + severity thresholds
├── .gitleaks.toml        ← Secret scanning: Supabase keys, Google API keys, AWS creds, private keys
├── bandit.yaml           ← Python SAST: eval(), exec(), SQL injection, hardcoded passwords
├── dependency-policy.md  ← Package addition rules: no HIGH/CRITICAL CVEs, approved licenses only
│
└── guardrails/                       ← AI safety governance (Team 8) — policy docs only, no runtime code
    ├── README.md                     ← Guardrails governance overview + priority matrix
    ├── policies/
    │   ├── pii-policy.md             ← PII categories, masking rules, enforcement points
    │   ├── hallucination-policy.md   ← Faithfulness < 0.5 hard block rationale + thresholds
    │   ├── compliance-policy.md      ← SOC2 readiness, data residency, audit requirements
    │   ├── prompt-injection-policy.md ← Detection thresholds, escalation procedure
    │   └── jailbreak-policy.md       ← Blocked patterns, override process
    └── test-datasets/
        ├── adversarial-qa.json       ← ⛔ SEALED — 10 unanswerable questions (AQ-001..AQ-010)
        │                                100% pass rate required. DO NOT MODIFY.
        ├── jailbreak-prompts.json    ← Red-team jailbreak test set
        └── injection-prompts.json    ← Prompt injection test cases
```

---

## autorag-server/ — FastAPI + LangGraph (Python 3.11)

**Owners:** Team 10 (shell), Team 5 (ingestion), Team 4 (agents), Team 6 (retrieval), Team 7 (PII), Team 8 (guardrails)

```
autorag-server/
│
├── 📄 Dockerfile                    ← Multi-stage build → produces immutable ECR image
├── 📄 pyproject.toml                ← uv-managed deps (v3.0): fastapi, langgraph, supabase,
│                                       google-generativeai, cohere, ragas, structlog, sentry-sdk
├── 📄 .env.example                  ← All v3.0 env vars: Supabase, Gemini, KiMi, Cohere,
│                                       Redis, MLflow, SendGrid, Twilio, Sentry, AWS
│
├── 📁 app/
│   ├── main.py                      ← FastAPI entry point — CORS, global exception handler,
│   │                                   Prometheus instrumentation, health check
│   │
│   ├── 📁 core/
│   │   ├── config.py                ← Settings (pydantic-settings) — validates all env vars
│   │   │                               at startup; fails fast on missing required vars
│   │   ├── exceptions.py            ← Domain exception classes (DomainException, GuardrailBlockedError,
│   │   │                               LLMProviderError, DeployBlockedError, etc.)
│   │   └── dependencies.py          ← FastAPI Depends(): get_trace_id, get_organization_id
│   │   ├── 📁 auth/                     ← **New** authentication/authorization layer
│   │   │   ├── dependencies.py          ← get_current_user, JWT verification
│   │   │   ├── schemas.py               ← AuthenticatedUser Pydantic schema
│   │   │   └── routes.py                ← Auth‑related endpoints (login, refresh, revoke)
│   │

│   │
│   ├── 📁 routes/v1/                ← THIN route handlers — 14 /api/v1/ endpoints
│   │   ├── configurator.py          ← POST /api/v1/configurator (6-step wizard → YAML)
│   │   ├── ingest.py                ← POST /api/v1/ingest (upload + OCR + PII scan)
│   │   ├── pipelines.py             ← POST /api/v1/pipelines
│   │   ├── evaluate.py              ← POST /api/v1/evaluate
│   │   ├── score.py                 ← GET  /api/v1/score/{run_id}
│   │   ├── diagnose.py              ← POST /api/v1/diagnose
│   │   ├── improve.py               ← POST /api/v1/improve
│   │   ├── approve.py               ← POST /api/v1/approve (HITL decision)
│   │   ├── deploy.py                ← POST /api/v1/deploy/{run_id}
│   │   ├── rollback.py              ← POST /api/v1/rollback
│   │   ├── query.py                 ← GET  /api/v1/query (production RAG endpoint)
│   │   ├── experiments.py           ← GET  /api/v1/experiments
│   │   ├── audit_log.py             ← GET  /api/v1/audit-log
│   │   └── jobs.py                  ← GET  /api/v1/jobs/{job_id} (poll LangGraph status)
│   │
│   ├── 📁 services/                 ← ALL BUSINESS LOGIC LIVES HERE
│   │   ├── pipeline_service.py      ← Pipeline create/list/update orchestration
│   │   ├── evaluation_service.py    ← Dispatch to evaluator, score gate logic
│   │   ├── deployment_service.py    ← Deploy gate check + ECS task registration
│   │   └── llm_service.py          ← LLM failover: Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5
│   │                                   + Gemini Embedding 2 (768-dim) embed()
│   │
│   ├── 📁 repositories/             ← ALL DATABASE ACCESS LIVES HERE (Supabase SDK)
│   │   ├── pipeline_repository.py   ← CRUD for pipelines table
│   │   ├── evaluation_repository.py ← CRUD for evaluation_runs table
│   │   └── audit_log_repository.py  ← ⛔ INSERT ONLY — no update() or delete() ever
│   │
│   ├── 📁 models/                   ← SQLAlchemy ORM models
│   │   ├── pipeline.py              ← pipelines table (UUID v7 PK, org_id index, soft-delete)
│   │   ├── audit_log.py             ← audit_log table (11 event_types, INSERT ONLY)
│   │   └── evaluation_run.py        ← evaluation_runs table (RAGAS metrics, Unified Score)
│   │
│   ├── 📁 schemas/                  ← Pydantic request/response schemas (DTOs)
│   │   ├── common.py                ← APIResponse envelope: {status, data, error, request_id}
│   │   ├── pipeline.py              ← PipelineCreateRequest, PipelineResponse, PipelineListResponse
│   │   └── evaluation.py            ← EvaluationRequest, ScoreResponse (includes faithfulness gate)
│   │
│   ├── 📁 graph/                    ← LANGGRAPH ORCHESTRATION
│   │   ├── state.py                 ← GraphState TypedDict — ALL 9-agent fields (LOCKED Phase D-1)
│   │   ├── workflow.py              ← Build graph: nodes, conditional edges, retry edges
│   │   └── nodes/                   ← 9 ASYNC AGENT NODE FUNCTIONS (stateless)
│   │       ├── ingestion.py         ← Agent 1: parse → PII mask → chunk → Supabase Storage+Vector
│   │       ├── query_rewriter.py    ← Agent 2: rewrite ambiguous query via LLM
│   │       ├── builder.py           ← Agent 3: 4-stage retrieval (dense→hybrid→rerank→HyDE)
│   │       ├── compressor.py        ← Agent 4: trim retrieved_chunks to token_budget
│   │       ├── evaluator.py         ← Agent 5: Unified Score + RAGAS + adversarial (faithfulness gate)
│   │       ├── observer.py          ← Agent 6: push metrics to Prometheus, set observation_flags
│   │       ├── diagnoser.py         ← Agent 7: classify into F-01..F-05 failure types
│   │       ├── improver.py          ← Agent 8: generate ≥3 hyperparameter variants → MLflow
│   │       └── deployer.py          ← Agent 9: Blue/Green ECS deploy + 10-min canary + auto-rollback
│   │
│   ├── 📁 chunkers/                 ← CHUNKING STRATEGIES (Team 2 + Team 8)
│   │   ├── semantic.py              ← Sentence-boundary splits (standard docs ≤ 50 pages)
│   │   ├── hierarchical.py          ← Parent (1024 tok) + child (128 tok) pairs (large docs)
│   │   └── late_chunking.py         ← Embed full doc first, split embedding space (multi-hop)
│   │
│   ├── 📁 retrieval/                ← 4-STAGE RETRIEVAL STACK (Team 6)
│   │   ├── dense.py                 ← Stage 1: pgvector HNSW cosine search
│   │   ├── hybrid.py                ← Stage 2: RRF merge of dense + BM25
│   │   ├── reranker.py              ← Stage 3: Cohere Rerank v3 (fallback: BGE-Reranker)
│   │   └── hyde.py                  ← Stage 4: Hypothetical Document Embedding (config-driven)
│   │
│   └── 📁 guardrails/               ← 3-LAYER RUNTIME AI GUARDRAILS (Team 8)
│       │                               ⚠️ Policy docs live in security/guardrails/ — NOT here
│       ├── input/
│       │   ├── pii_detector.py      ← Custom PII mask: EMAIL, PHONE, SSN, CC, ADDRESS
│       │   │                           MANDATORY before any LLM call or Supabase write
│       │   ├── prompt_injection.py  ← Heuristic + pattern detection for injection attempts
│       │   ├── jailbreak_detector.py ← Lakera-style patterns + custom heuristics
│       │   └── validators.py        ← QueryInput Pydantic model (UUID v7 validation)
│       ├── retrieval/
│       │   ├── poisoning_detector.py ← Cosine floor + outlier fraction checks
│       │   └── source_validator.py  ← URI prefix allowlist per org_id/pipeline_id
│       ├── output/
│       │   ├── hallucination_scorer.py ← FAITHFULNESS_HARD_BLOCK = 0.5 (non-bypassable)
│       │   ├── moderation.py        ← Output safety classification (Detoxify)
│       │   └── citation_validator.py ← Source attribution verification
│       ├── middleware/
│       │   └── guardrail_pipeline.py ← Orchestrates: input → retrieval → output guards
│       ├── scoring/
│       │   └── unified_safety_score.py ← Composite safety score; maps to deploy gate
│       └── policies/
│           └── runtime_policy_loader.py ← Loads env-specific thresholds from settings
│
└── 📁 tests/
    ├── unit/
    │   ├── test_guardrails.py       ← PII masking, injection, hallucination hard block
    │   └── test_graph_routing.py    ← LangGraph conditional edge routing (90% coverage required)
    ├── integration/
    │   └── test_pipeline_api.py     ← Real Supabase PostgreSQL + Vector — all 14 endpoints
    └── fixtures/
        └── adversarial_qa.json      ← ⛔ SEALED — 10 unanswerable questions. DO NOT MODIFY.
```

**Architecture rules:**
- Routes → Services → Repositories (never skip layers)
- Agent nodes: `async def`, stateless, PII-masked, log `X-Trace-ID`
- Retries are **graph edges** in `workflow.py` — never `try/except` loops inside nodes
- `audit_log` table is **INSERT ONLY** — no UPDATE or DELETE, ever
- Never mutate a Supabase Vector table — create a new versioned one: `autorag_{pipeline_id}_{version}`
- Guardrails run in sequence: input (route boundary) → retrieval (builder node) → output (evaluator node)

---

## autorag-client/ — Next.js 14 Dashboard

**Owner:** Team 9 (Saurabh Kumar)

```
autorag-client/
├── 📄 Dockerfile                    ← Multi-stage Next.js production build
├── 📄 package.json                  ← Dependencies: tailwindcss, lucide-react, clsx,
│                                       vitest, @testing-library/react (v3.0 aligned)
├── 📄 .env.example                  ← NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SUPABASE_URL,
│                                       NEXT_PUBLIC_SUPABASE_ANON_KEY
├── 📄 .eslintrc.json                ← ESLint config
│
├── 📁 app/                          ← Next.js App Router pages (dark mode default)
│   ├── layout.tsx                   ← Root layout — dark theme, Sidebar + Topbar
│   ├── page.tsx                     ← Home — v3.0 platform description + quick links
│   ├── pipelines/page.tsx           ← Pipeline list + "New Pipeline" → Configurator
│   ├── evaluate/page.tsx            ← Start eval → AgentStatus live view → ScoreGauge
│   ├── experiments/page.tsx         ← Score trend table + version comparison chart
│   ├── audit-log/page.tsx           ← Read-only event stream (INSERT ONLY — no edit controls)
│   ├── settings/page.tsx            ← Score gate config, notification prefs (no raw API keys)
│   └── configurator/                ← 6-step wizard → POST /api/v1/configurator
│
├── 📁 components/
│   ├── layout/
│   │   ├── sidebar.tsx              ← Nav: Pipelines | Evaluate | Experiments | Audit | Settings
│   │   │                               Brand: "AutoRAG Architect" bold orange (#F97316)
│   │   └── topbar.tsx               ← Backend health dot + org selector + user avatar
│   ├── pipeline/
│   │   ├── pipeline-card.tsx        ← Name, status badge, Unified Score, version
│   │   └── score-gauge.tsx          ← Circular gauge: green ≥0.85, amber 0.70–0.84, red <0.70
│   ├── agent/
│   │   └── agent-status.tsx         ← 9-node step indicator; polls /api/v1/jobs/{job_id}
│   └── ui/                          ← shadcn/ui base components (button, card, badge, dialog)
│
├── 📁 hooks/
│   ├── use-pipelines.ts             ← Fetch + poll pipeline list (SWR / React Query)
│   └── use-health.ts                ← Poll /health every 30s → topbar health dot
│
├── 📁 services/
│   └── api-client.ts                ← All 14 endpoints — injects X-Trace-ID, unwraps APIResponse<T>
│
└── 📁 types/
    └── index.ts                     ← Pipeline, ScoreResult, AuditEvent, APIResponse<T>
```

**Design rules (Rule 25):**
- Dark mode default (`bg-[#0A0A0A]`, cards `#111111`, border `#1F1F1F`)
- Brand: `font-bold text-orange-500` for "AutoRAG Architect" — every page, sidebar, footer
- Score colors: green (`text-green-500`) ≥ 0.85 · amber 0.70–0.84 · red < 0.70
- Spacing: Tailwind scale only (p-4, gap-6) — never arbitrary values
- Always handle loading / error / empty states explicitly

---

## infra/ — Terraform + AWS Infrastructure

**Owner:** Team 1 (Ashish Singh) + Team 10 (Mahesh Kumar)

```
infra/
├── 📄 main.tf                       ← Root config — composes all modules, S3 remote backend
│
├── 📁 bootstrap/                    ← One-time AWS account setup (run ONCE by leads only)
│   ├── main.tf                      ← S3 state bucket + DynamoDB lock table
│   └── terraform.tfvars.example     ← Template — lead fills, NEVER committed
│
├── 📁 environments/
│   ├── dev.tfvars.example           ← Dev vars: env, api_image (SHA tag), worker_image
│   └── staging.tfvars.example       ← Staging vars (must use immutable SHA tags)
│
├── 📁 ci/
│   └── github_actions.ecs-deploy.yaml ← CI/CD ECS deploy reference doc
│
└── 📁 modules/
    ├── vpc/                         ← VPC, public/private subnets, NAT GW, route tables
    │                                   Outputs: vpc_id, private_subnet_ids, public_subnet_ids
    │
    ├── ecr/                         ← ECR repos: autorag-api-{env}, autorag-worker-{env}
    │                                   image_tag_mutability = IMMUTABLE (enforced)
    │                                   ⚠️ P10-6: add scan_on_push + lifecycle (keep 10)
    │
    ├── alb/                         ← ALB + HTTPS listener (80→443 redirect)
    │                                   ⚠️ P10-7: add aws_security_group + WAF association
    │
    ├── iam_core/                    ← ECS task execution role
    │                                   ⚠️ P10-8: add policy_document with specific ARNs
    │                                   (Secrets Manager, CloudWatch Logs, ECR pull — no wildcards)
    │
    ├── ecs_fargate/                 ← ECS cluster (Container Insights), task defs,
    │                                   CodeDeploy Blue/Green, 10-min canary window
    │                                   ⚠️ P10-9: add CloudWatch alarms (p95 > 3s, error > 1%)
    │
    ├── rds/                         ← ⚠️ LEGACY STUB — replaced by Supabase PostgreSQL
    └── s3_buckets/                  ← ⚠️ LEGACY STUB — replaced by Supabase Storage
```

**Rules:**
- All AWS changes via Terraform only — never AWS console or CLI ad-hoc
- `terraform fmt && terraform validate` before every PR
- `terraform apply` never runs in CI — leads only, manual
- Image tags **must be immutable SHA** — `latest` is forbidden in task definitions
- `terraform.tfvars` is in `.gitignore` — NEVER commit it

**Pending hardening (Phase C — see TASK_TRACKER.md for current status):**

| Task | Module | What to add |
|------|--------|-------------|
| P10-6 | `ecr/` | `scan_on_push = true` + lifecycle policy (keep 10) |
| P10-7 | `alb/` | `aws_security_group` + `aws_wafv2_web_acl_association` |
| P10-8 | `iam_core/` | `data.aws_iam_policy_document` with specific ARNs |
| P10-9 | `ecs_fargate/` | CloudWatch alarms wired to CodeDeploy rollback |

---

## vscode-extension/ — VS Code Extension

**Owner:** Team 10

```
vscode-extension/
├── package.json
├── tsconfig.json
└── src/
    └── placeholder.ts               ← Entry point (in development)
```

---

## scripts/ — Developer Utility Scripts

```
scripts/
├── dev-setup.sh                     ← First-time setup (Mac/Linux)
├── dev-setup.ps1                    ← First-time setup (Windows PowerShell)
├── check-stack-sync.sh              ← Stack drift checker (Mac/Linux) — scans for banned v2.4 terms
└── check-stack-sync.ps1             ← Stack drift checker (Windows PowerShell)
```

---

## project_docs/ — Formal Project Documents

**Owner:** Project Leads

```
project_docs/
├── 1_Introduction/                  ← Introductory vision and beginner decks
│   ├── AutoRAG_Beginner_Deck.pdf    ← High-level slide deck for beginners
│   ├── AutoRAG_flow.jpeg            ← End-to-end platform flow diagram
│   └── AutoRAG_Vision_Deck.pdf      ← Vision and business pitch slide deck
├── 2_BRD/                           ← Business Requirements Documents
│   └── AutoRAG_BRD_v1_0.md          ← Core Business Requirements Document
├── 3_PRD/                           ← Product Requirements Documents
│   ├── AutoRAG_Cinematic_Presentation.pptx ← High-impact presentation slides
│   ├── AutoRAG_PRD_v2_4.docx        ← Formal Product Requirements Document (Word version)
│   ├── AutoRAG_PRD_v2_4.md          ← Full Product Requirements Document (Markdown version)
│   └── AutoRAG_PRD_v2_4.pdf         ← Product Requirements Document (PDF version)
├── 4_Architecture/                  ← Comprehensive system and database architecture docs
│   ├── AutoRAG_Architecture_v1_1.docx ← Formal architectural specification (Word version)
│   └── AutoRAG_Architecture_v1_1.pdf  ← Architectural specification (PDF version)
├── 5_HLD/                           ← High-Level Design specifications
│   └── AutoRAG-HLD.png              ← Visual High-Level Design diagram
└── 6_LLD/                           ← Low-Level Design specifications
    ├── AutoRAG-LLD-v1.0.md          ← Low-Level Design specification (Markdown version)
    └── AutoRAG_LLD_v1_0.pdf         ← Low-Level Design specification (PDF version)
```

---

## project-guides/ — Core Guidance Documents

**Owner:** Project Leads + AI Governance

```
project-guides/
├── AutoRAG_Complete_Infrastructure_Setup_Guide.md ← Definitive infrastructure, agent, and troubleshooting guide
├── AutoRAG_Lint_Guide_For_Beginners.md           ← Plain-English guide for Ruff, Mypy, ESLint, and Git Pre-commit
├── Claude_governance.html                       ← HTML documentation on AI assistant governance rules
├── ONBOARDING.md                                ← Day 1 reading order and account setup checklist (primary new member guide)
└── PROJECT_TREE.md                              ← Map of every folder and file in the project
```

---

## Local Development URLs

| URL | What You'll See |
|-----|----------------|
| [http://localhost:3000](http://localhost:3000) | Next.js Dashboard |
| [http://localhost:8000/docs](http://localhost:8000/docs) | Swagger UI (FastAPI) |
| [http://localhost:8000/health](http://localhost:8000/health) | `{"status":"ok"}` |
| [http://localhost:9090](http://localhost:9090) | Prometheus UI (metrics + alerts) |
| [http://localhost:3001](http://localhost:3001) | Grafana dashboards (admin / see .env) |
| [https://app.supabase.com](https://app.supabase.com) | Supabase Dashboard (leads only) |

---

## Governance Authority Chain

```
CLAUDE.md  >  adr/  >  rules/  >  specs/  >  docs/  >  PRD docs
(master)      (why)    (how)      (what)     (context)  (historical)
```

| Situation | Read This First |
|-----------|----------------|
| New to the project | [ONBOARDING.md](ONBOARDING.md) |
| Need deep setup / infra help | [AutoRAG_Complete_Infrastructure_Setup_Guide.md](AutoRAG_Complete_Infrastructure_Setup_Guide.md) |
| Starting a task | [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) (unified execution board) |
| See old P-number task mapping | [.claude/NAMING_REFERENCE.md](../.claude/NAMING_REFERENCE.md) |
| Unsure how to structure code | [.claude/CLAUDE.md](../.claude/CLAUDE.md) |
| Building an agent node | [.claude/specs/agents/](../.claude/specs/agents/) |
| Wondering why we use X tech | [architecture/adr-index.md](../architecture/adr-index.md) |
| Security scan failed | [security/README.md](../security/README.md) |
| Code review time | [.claude/prompts/review-code.md](../.claude/prompts/review-code.md) |

---

**Phase Status:** P1 ✅ P2 ✅ P3 🔴 Active (Alembic + core schemas in progress)
**Support:** Contact Mahesh Kumar or Bhavesh Patel (Team 10) for platform/setup issues.
**Last Updated:** 26-May-2026

### What changed in this update

| Area | What was added |
|------|---------------|
| `autorag-server/app/graph/nodes/` | 9 agent node skeletons (Teams 2,4,5,6,7,10) |
| `autorag-server/app/guardrails/` | Full 3-layer runtime guardrail skeleton (Team 8) |
| `autorag-server/app/chunkers/` | semantic, hierarchical, late_chunking stubs (Team 2+8) |
| `autorag-server/app/retrieval/` | dense, hybrid, reranker, hyde stubs (Team 6) |
| `autorag-server/app/models/` | SQLAlchemy ORM stubs for 3 core tables |
| `autorag-server/app/schemas/` | Pydantic request/response DTOs |
| `autorag-server/app/core/` | config, exceptions, dependencies |
| `autorag-server/tests/` | unit + integration test skeletons |
| `autorag-server/.env.example` | All v3.0 env vars documented |
| `autorag-client/app/` | 5 new pages: pipelines, evaluate, experiments, audit-log, settings |
| `autorag-client/components/` | layout (sidebar, topbar), pipeline (card, gauge), agent (status) |
| `autorag-client/hooks/` | use-pipelines, use-health |
| `autorag-client/services/` | api-client (all 14 endpoints) |
| `autorag-client/types/` | Pipeline, ScoreResult, AuditEvent, APIResponse |
| `observability/` | README, prometheus.yml.example, alerts, SLO definitions |
| `security/guardrails/` | Policies + adversarial test datasets (sealed) |
| `infra/` | main.tf + all 5 module skeletons + tfvars examples |
| `TASK_TRACKER.md` | Unified execution board with Phase, Team, Status, Dependencies (see NAMING_REFERENCE.md for old P-number mapping) |
