# 🗂️ AutoRAG Architect — Complete Project Tree

**Version**: v3.0 | **Updated**: 31-May-2026  
**Purpose**: Master reference for repository folder structure, file organization, and what each component does

> **Use this guide to:**
> - Find where specific code, documentation, or configuration lives
> - Understand the purpose of each folder and file
> - Navigate the project hierarchy systematically
> - Locate documentation for your area of responsibility

---

## 📋 Table of Contents

1. [Root Level Files](#1-root-level-files)
2. [Core Application Folders](#2-core-application-folders)
3. [Backend (autorag-server)](#3-backend-autorag-server)
4. [Frontend (autorag-client)](#4-frontend-autorag-client)
5. [Infrastructure (infra)](#5-infrastructure-infra)
6. [AI Engineering OS (.claude)](#6-ai-engineering-os-claude)
7. [Documentation & Guides](#7-documentation--guides)
8. [Security & Observability](#8-security--observability)
9. [CI/CD & Git](#9-cicd--git)
10. [Supplementary Folders](#10-supplementary-folders)

---

## 1. Root Level Files

These files control project-wide configuration and setup.

```
PROJECT-6-AutoRAG-Architect/
│
├── README.md                          ← START HERE (project overview, quick start, team roster)
├── Makefile                           ← Common commands (make lint, make test, make setup)
├── docker-compose.yml                 ← Local dev services (PostgreSQL, Redis)
├── .env.example                       ← Root environment template (all 7 services)
├── .gitignore                         ← Blocks .env, secrets, build artifacts
├── .pre-commit-config.yaml            ← Git hooks for lint/format before commit
├── LICENSE                            ← Project license
└── CONTRIBUTING.md                    ← How to contribute (if exists)
```

### Key Root Files

| File | Purpose | Who Uses |
|------|---------|----------|
| **README.md** | Overview, quick start, team structure, tech stack | Everyone — start here |
| **Makefile** | `make setup`, `make lint`, `make test`, `make sync-check` | All developers |
| **docker-compose.yml** | PostgreSQL + Redis for local development | Backend + DevOps |
| **.env.example** | Template for environment variables (never commit real .env) | Everyone |
| **.gitignore** | Blocks secrets, compiled code, dependencies | Git automation |

---

## 2. Core Application Folders

The four main application components.

```
autorag-server/                       ← FastAPI backend + LangGraph orchestration (Python 3.11)
autorag-client/                       ← Next.js 14 frontend dashboard (TypeScript)
vscode-extension/                     ← VS Code extension (TypeScript)
infra/                                ← Infrastructure as Code (Terraform)
```

### Folder Responsibilities

| Folder | Tech Stack | Team | Purpose |
|--------|-----------|------|---------|
| **autorag-server** | Python 3.11, FastAPI, LangGraph | Teams 2–7 | Core API + agent orchestration |
| **autorag-client** | Next.js 14, TypeScript, Tailwind | Team 5 | Web dashboard UI |
| **vscode-extension** | TypeScript, VS Code API | Team 4 | IDE integration |
| **infra** | Terraform, AWS | Team 1, 10 | Cloud provisioning |

---

## 3. Backend (autorag-server)

The Python FastAPI backend with 9-agent LangGraph orchestration.

```
autorag-server/
│
├── README.md                          ← Backend setup guide, folder structure, quick start
│
├── app/
│   ├── main.py                        ← FastAPI application entry point
│   │
│   ├── core/                          ← Configuration, state, workflow definition
│   │   ├── config.py                  ← Pydantic settings (validates env vars at startup)
│   │   ├── state.py                   ← GraphState schema (AUTHORITATIVE)
│   │   └── workflow.py                ← LangGraph DAG definition (build_autorag_graph)
│   │
│   ├── routes/                        ← API endpoints (/api/v1/*)
│   │   ├── configurator.py            ← POST /configurator (6-step wizard)
│   │   ├── ingest.py                  ← POST /ingest (upload + chunk + PII mask)
│   │   ├── retrieve.py                ← POST /retrieve (4-stage retrieval)
│   │   ├── evaluate.py                ← POST /evaluate (Unified Score + RAGAS)
│   │   ├── deploy.py                  ← POST /deploy (Blue/Green ECS)
│   │   ├── observe.py                 ← GET /observe (metrics + logs)
│   │   ├── jobs.py                    ← GET /jobs/{id} (pollable status)
│   │   └── health.py                  ← GET /health (readiness probes)
│   │
│   ├── services/                      ← Business logic (orchestration, RAG, LLM)
│   │   ├── llm_service.py             ← Unified LLM provider (Gemini/KiMi/Cohere)
│   │   ├── rag_service.py             ← Retrieval + evaluation pipeline
│   │   ├── ingestion_service.py       ← Chunking, embedding, vector storage
│   │   ├── scoring_service.py         ← Unified Score computation
│   │   └── deployment_service.py      ← ECS Blue/Green promotion
│   │
│   ├── graph/                         ← LangGraph nodes (backward-compat shims)
│   │   ├── state.py                   ← Re-exports from app.core.state
│   │   └── nodes/                     ← 9 agent implementations
│   │       ├── 01_ingestion.py
│   │       ├── 02_query_rewriter.py
│   │       ├── 03_builder.py
│   │       ├── 04_compressor.py
│   │       ├── 05_evaluator.py
│   │       ├── 06_observer.py
│   │       ├── 07_diagnoser.py
│   │       ├── 08_improver.py
│   │       └── 09_deployer.py
│   │
│   ├── models/                        ← Pydantic models (DB schemas + DTOs)
│   │   ├── pipeline.py                ← Pipeline, run, evaluation configs
│   │   ├── experiment.py              ← Experiment results, metrics
│   │   └── audit.py                   ← Audit log entry schemas
│   │
│   ├── migrations/                    ← Alembic database migrations
│   │   ├── versions/                  ← Migration scripts (with upgrade + downgrade)
│   │   ├── env.py                     ← Alembic runtime configuration
│   │   └── script.py.mako             ← Migration template
│   │
│   ├── guardrails/                    ← 3-layer AI safety pipeline
│   │   ├── input/                     ← Pre-LLM input validation
│   │   │   ├── pii_detector.py
│   │   │   ├── prompt_injection.py
│   │   │   └── jailbreak_detector.py
│   │   ├── retrieval/                 ← Post-retrieval validation
│   │   │   ├── source_validator.py
│   │   │   └── poisoning_detector.py
│   │   └── output/                    ← Post-LLM output validation
│   │       ├── hallucination_scorer.py
│   │       ├── moderation.py
│   │       └── citation_validator.py
│   │
│   └── utils/                         ← Shared utilities
│       ├── logging.py                 ← Structured logging setup
│       ├── tracing.py                 ← X-Trace-ID propagation
│       └── errors.py                  ← Custom exception types
│
├── tests/
│   ├── unit/                          ← Mocked unit tests (services, utils)
│   │   ├── test_llm_service.py
│   │   ├── test_scoring.py
│   │   └── test_*.py
│   │
│   └── integration/                   ← Real Supabase tests (PostgreSQL + Vector)
│       ├── test_api_endpoints.py
│       ├── test_graph_execution.py
│       ├── test_retrieval_pipeline.py
│       └── test_evaluation_gate.py
│
├── pyproject.toml                     ← Python dependencies (uv workspace)
├── uv.lock                            ← Locked dependency versions (DO NOT EDIT)
├── .env.example                       ← Backend-specific env vars
├── .env.dev.example                   ← Dev environment defaults
├── .env.staging.example               ← Staging environment defaults
└── .env.prod.example                  ← Production environment (leads only)
```

### Backend Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **New Backend Engineer** | app/main.py → routes/ → services/ | Learn API routes and business logic |
| **LangGraph Specialist** | app/core/workflow.py → app/graph/nodes/ | Understand orchestration |
| **Database Engineer** | app/models/ → migrations/ | Schema and migrations |
| **DevOps** | .env.example → app/core/config.py → tests/integration/ | Configuration and deployment |
| **Security** | app/guardrails/ → app/utils/logging.py | Input/output validation |

---

## 4. Frontend (autorag-client)

The Next.js 14 dashboard where users configure and monitor pipelines.

```
autorag-client/
│
├── README.md                          ← Frontend setup, component structure, quick start
│
├── app/                               ← Next.js 14 App Router (server components by default)
│   ├── layout.tsx                     ← Root layout (Tailwind, dark mode, providers)
│   ├── page.tsx                       ← Home page
│   │
│   ├── (auth)/                        ← Authentication routes
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── layout.tsx
│   │
│   └── (dashboard)/                   ← Main dashboard routes
│       ├── pipelines/
│       │   ├── page.tsx               ← Pipeline list
│       │   ├── [id]/page.tsx          ← Pipeline detail + control
│       │   └── create/page.tsx        ← New pipeline wizard
│       │
│       ├── experiments/page.tsx       ← Experiment history
│       ├── evaluate/page.tsx          ← Evaluation results + charts
│       ├── deploy/page.tsx            ← Deployment status
│       └── settings/page.tsx          ← User preferences
│
├── components/                        ← Reusable React components (<200 lines each)
│   ├── configurator/                  ← 6-step wizard UI
│   │   ├── Step1_Upload.tsx
│   │   ├── Step2_Chunking.tsx
│   │   ├── Step3_Retrieval.tsx
│   │   ├── Step4_Generation.tsx
│   │   ├── Step5_Evaluation.tsx
│   │   └── Step6_Deploy.tsx
│   │
│   ├── pipeline/                      ← Pipeline-related components
│   │   ├── PipelineCard.tsx
│   │   ├── PipelineStatus.tsx
│   │   ├── PipelineMetrics.tsx
│   │   └── PipelineDetail.tsx
│   │
│   ├── evaluation/                    ← Evaluation display
│   │   ├── EvaluationChart.tsx
│   │   ├── ScoreGauge.tsx
│   │   └── MetricsTable.tsx
│   │
│   ├── layout/                        ← Page structure
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Navigation.tsx
│   │
│   └── common/                        ← Reusable UI primitives
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Modal.tsx
│       ├── Loading.tsx
│       ├── Error.tsx
│       └── Spinner.tsx
│
├── hooks/                             ← Custom React hooks
│   ├── useApi.ts                      ← API call wrapper (auth + error + retry)
│   ├── usePipeline.ts                 ← Pipeline state management
│   ├── useExperiments.ts              ← Experiments queries
│   ├── useEvaluation.ts               ← Evaluation polling
│   ├── useAuth.ts                     ← Authentication state
│   └── useTheme.ts                    ← Dark mode toggle
│
├── lib/                               ← Utilities and helpers
│   ├── api.ts                         ← Typed fetch wrapper + endpoints
│   ├── auth.ts                        ← Supabase auth helpers
│   ├── constants.ts                   ← App-wide constants
│   ├── types.ts                       ← Shared TypeScript types
│   └── utils.ts                       ← Helper functions (format, validate, etc.)
│
├── types/                             ← TypeScript type definitions
│   ├── index.ts                       ← Generated from OpenAPI or hand-written
│   ├── api.ts                         ← API request/response types
│   └── domain.ts                      ← Business domain types
│
├── public/                            ← Static assets
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── styles/                            ← Global CSS (if any)
│   └── globals.css
│
├── .env.example                       ← Frontend public vars (NEXT_PUBLIC_* only)
├── .env.dev.example                   ← Dev environment
├── .env.staging.example               ← Staging environment
├── .env.prod.example                  ← Production environment
│
├── package.json                       ← Dependencies + scripts
├── tsconfig.json                      ← TypeScript configuration
├── tailwind.config.js                 ← Tailwind CSS configuration
├── next.config.js                     ← Next.js configuration
│
└── tests/                             ← Component and E2E tests
    ├── unit/                          ← Vitest unit tests
    │   ├── useApi.test.ts
    │   └── *.test.ts
    └── e2e/                           ← Playwright E2E tests
        ├── configurator.spec.ts
        ├── pipeline.spec.ts
        └── deployment.spec.ts
```

### Frontend Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **New Frontend Engineer** | app/layout.tsx → app/(dashboard)/ → components/ | Learn page structure and components |
| **UI/UX Designer** | components/ → lib/constants.ts + types/ | Component library and design tokens |
| **Full-Stack Developer** | hooks/useApi.ts → lib/api.ts → pages | API integration patterns |
| **DevOps** | .env.example → next.config.js → package.json | Deployment configuration |

---

## 5. Infrastructure (infra)

Terraform code for AWS provisioning and management.

```
infra/
│
├── README.md                          ← Infrastructure setup, quick start, deployment
│
├── bootstrap/                         ← One-time account setup
│   ├── main.tf                        ← S3 state bucket + DynamoDB lock table
│   ├── variables.tf                   ← Input variables
│   ├── outputs.tf                     ← Outputs (state bucket name)
│   └── terraform.tfvars.example       ← AWS account details
│
├── modules/                           ← Reusable Terraform modules
│   │
│   ├── vpc/                           ← Virtual Private Cloud (network isolation)
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── subnets.tf
│   │
│   ├── ecs_fargate/                   ← ECS cluster + task definitions
│   │   ├── main.tf                    ← Cluster + services
│   │   ├── task_definitions.tf        ← Task definitions for API + workers
│   │   ├── autoscaling.tf             ← CPU/memory-based scaling
│   │   ├── variables.tf
│   │   └── outputs.tf
│   │
│   ├── ecr/                           ← Elastic Container Registry (image storage)
│   │   ├── main.tf                    ← ECR repositories
│   │   ├── variables.tf
│   │   └── outputs.tf
│   │
│   ├── alb/                           ← Application Load Balancer
│   │   ├── main.tf                    ← ALB + listeners
│   │   ├── security_groups.tf         ← Ingress/egress rules
│   │   ├── https.tf                   ← HTTPS listener + certificates
│   │   ├── variables.tf
│   │   └── outputs.tf
│   │
│   ├── iam_core/                      ← Identity & Access Management
│   │   ├── task_execution_role.tf     ← ECS task execution permissions
│   │   ├── task_role.tf               ← Service-level permissions (S3, Secrets, etc.)
│   │   ├── variables.tf
│   │   └── outputs.tf
│   │
│   ├── rds/                           ← ⚠️ Legacy stub (replaced by Supabase)
│   └── s3_buckets/                    ← ⚠️ Legacy stub (replaced by Supabase Storage)
│
├── environments/                      ← Per-environment configuration
│   ├── dev.tfvars.example             ← Fill and rename to dev.tfvars (NEVER commit)
│   ├── staging.tfvars.example         ← Staging configuration
│   └── prod.tfvars.example            ← Production configuration (leads only)
│
├── main.tf                            ← Terraform root module (provider + backend)
├── variables.tf                       ← Root input variables
├── outputs.tf                         ← Root outputs
├── terraform.tf                       ← Terraform version + required providers
└── .gitignore                         ← Blocks *.tfvars (secrets!)
```

### Infrastructure Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **DevOps Engineer** | README.md → modules/ecs_fargate → modules/alb | Understand cloud architecture |
| **First Deploy** | bootstrap/ → environments/dev.tfvars.example | Set up AWS account |
| **Troubleshooting** | modules/iam_core → modules/alb/security_groups.tf | Permission + networking issues |

---

## 6. AI Engineering OS (.claude)

Governance, rules, specifications, and architectural decisions for the entire project.

```
.claude/
│
├── CLAUDE.md                          ← **MASTER CONTRACT** (read first!)
│   └── Contains: rules, definitions of done, forbidden patterns, deployment gates
│
├── PLAN.md                            ← 6-phase roadmap + team assignments (Phase A–F)
├── TASK_TRACKER.md                    ← Unified execution board (29 team members)
├── MEMORY.md                          ← Institutional memory index
│
├── adr/                               ← Architectural Decision Records (5 records)
│   ├── 001-langgraph.md               ← Why LangGraph for orchestration
│   ├── 003-fargate.md                 ← Why ECS Fargate for Phase 1
│   ├── 004-unified-score.md           ← Why weighted Unified Score
│   └── 005-supabase.md                ← Why Supabase (PostgreSQL + Vector + Storage)
│
├── rules/                             ← **17 CODING STANDARDS** (read before coding)
│   ├── 00-global-architect.md         ← Clean architecture, modularity
│   ├── 10-backend-fastapi.md          ← FastAPI patterns, async, services
│   ├── 20-frontend-nextjs.md          ← Next.js App Router, components
│   ├── 25-frontend-ui-design.md       ← Design system, colors, typography, spacing
│   ├── 30-database-postgres.md        ← UUID v7, migrations, audit log
│   ├── 35-api-contracts.md            ← Versioned APIs, response wrappers
│   ├── 40-cache-redis.md              ← TTLs, cache invalidation
│   ├── 45-environment-config.md       ← Config validation at startup
│   ├── 50-rag-system.md               ← 4-stage retrieval, 3-layer evaluation
│   ├── 55-data-model-versioning.md    ← Dataset + model versioning
│   ├── 60-agents.md                   ← LangGraph, GraphState, PII masking
│   ├── 70-security.md                 ← No hardcoded secrets, injection resistance
│   ├── 80-testing-quality.md          ← Test coverage, Adversarial testing
│   ├── 85-error-observability.md      ← Structured logs, tracing, health checks
│   ├── 90-devops-deployment.md        ← ECS Fargate, 8-stage CI/CD, auto-rollback
│   ├── 95-documentation-standards.md  ← Saffronyx Elite format, exports
│   ├── 99-response-style.md           ← Minimal changes, production code only
│   ├── ai-guardrails.md               ← Input/output safety pipeline
│   ├── ai-safety.md                   ← Faithfulness gate, prompt safety
│   ├── coding-standards.md            ← Full enforcement detail (all 17 rules)
│   ├── deployment-policies.md         ← Deployment approval, rollback control
│   ├── evaluator-standards.md         ← Unified Score, quality gates
│   ├── graph-state-governance.md      ← GraphState ownership, field isolation
│   └── workflow-contracts.md          ← Orchestration safety, retries
│
├── specs/                             ← **TECHNICAL SOURCE OF TRUTH**
│   ├── stack.md                       ← Every technology + rationale
│   ├── aws-infrastructure.md          ← VPC, ECS, ECR, ALB, IAM, Secrets Manager
│   ├── database.md                    ← Supabase PostgreSQL + pgvector schemas
│   ├── api-design.md                  ← All 14 REST endpoints, request/response
│   ├── deployment.md                  ← ECS Blue/Green process, rollback triggers
│   ├── integrations.md                ← SendGrid, WhatsApp, MLflow setup
│   ├── autorag-client.md              ← Frontend App component map
│   │
│   └── agents/                        ← 9-agent interface contracts
│       ├── 01-ingestion.md
│       ├── 02-query-rewriter.md
│       ├── 03-builder.md
│       ├── 04-context-compressor.md
│       ├── 05-evaluator.md
│       ├── 06-observer.md
│       ├── 07-diagnoser.md
│       ├── 08-improver.md
│       └── 09-deployer.md
│
├── docs/                              ← Human-readable knowledge base
│   ├── ARCHITECTURE.md                ← System design overview
│   ├── AGENTS.md                      ← 9-agent loop explained
│   ├── API_SPEC.md                    ← API reference (alternate to specs/)
│   ├── DB_SCHEMA.md                   ← Database schema reference
│   ├── DEPLOYMENT.md                  ← Deployment playbook
│   └── GRAPH_STATE.md                 ← GraphState schema + ownership
│
├── prompts/                           ← AI prompt templates
│   ├── frontend-design-guide.md
│   ├── review-code.md
│   ├── refactor-messy-code.md
│   ├── debug-any-bug.md
│   └── autorag-client-design-guide.md
│
├── agents/                            ← AI agent behavior definitions
│   ├── code-reviewer.md
│   └── security-auditor.md
│
├── commands/                          ← Slash command shortcuts
│   ├── deploy.md
│   ├── review.md
│   └── standup.md
│
├── skills/                            ← Reusable development playbooks
│   └── [one skill per feature/agent]
│
├── hooks/                             ← Claude Code PostToolUse hooks
│   └── lint-on-edit.ps1               ← Auto-run linter after edits
│
├── scripts/                           ← Utility scripts
│   └── post-edit-check.ps1            ← Verify edits don't break linting
│
└── memory/                            ← Team memory + institutional knowledge
    ├── MEMORY.md                      ← Index of all memory files
    ├── active_contributors.md         ← 29 contributors, roles, Wave 1 kickoff
    ├── teams_and_members.md           ← All 10 teams with members
    ├── team_allocations.md            ← Current assignments + Wave 1 schedule
    ├── v3-stack-migration.md          ← v2.4→v3.0 migration summary
    ├── phase-c-completion-sequence.md ← Follow-on tasks, Phase D readiness
    └── v3-documentation-migration.md  ← 4 docs converted to v3.0
```

### .claude/ Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **All Engineers** | CLAUDE.md (section 3) | Understand 17 coding rules |
| **AI Agents** | CLAUDE.md (section 6) | AI operational instructions |
| **Team Leads** | PLAN.md | Roadmap + assignments |
| **New Joiners** | memory/active_contributors.md | Who does what |

---

## 7. Documentation & Guides

Human-readable project guidance.

```
project-guides/
│
├── README.md                          ← Navigation index for project guides
├── PROJECT_TREE.md                    ← **THIS FILE** (complete folder reference)
├── ONBOARDING.md                      ← New team member setup (Day 1–3)
├── AutoRAG_Git_GitHub_Workflow_Guide.md ← Git commands, branching, PR process
└── AutoRAG_Complete_Infrastructure_Setup_Guide.md ← Full infra + CI/CD + agents (25 sections)

architecture/
│
├── README.md                          ← Architecture navigation layer (human-readable)
├── adr-index.md                       ← Summary of all 5 ADRs
└── [links to .claude/specs/ and .claude/adr/]
```

### Documentation Navigation

| Document | When to Read | Owner |
|----------|-------------|-------|
| **README.md (root)** | First thing — project overview | Everyone |
| **ONBOARDING.md** | New team member (Day 1) | HR / Team Leads |
| **Git_GitHub_Workflow_Guide.md** | Before making your first commit | Version Control |
| **PROJECT_TREE.md** (this file) | When looking for where something is | Everyone |
| **CLAUDE.md** | Before writing any code | AI Agents + Engineers |
| **PLAN.md** | To find your task and phase | Team Leads + Contributors |
| **architecture/README.md** | Understand system design | Architects + Reviewers |

---

## 8. Security & Observability

Monitoring, alerting, and AI safety governance.

```
observability/
│
├── README.md                          ← Monitoring setup, local + production
│
├── prometheus/
│   ├── prometheus.local.yml           ← Local dev config (Docker targets)
│   └── prometheus.yml.example         ← ECS production template
│
├── grafana/
│   ├── dashboards/
│   │   └── autorag-overview.json      ← System overview dashboard
│   └── provisioning/
│       ├── datasources/prometheus.yml
│       └── dashboards/dashboard-provider.yml
│
├── alerts/
│   └── autorag-alerts.yml             ← Rollback triggers + SLO breaches
│
└── slo/
    └── slo-definitions.md             ← SLO targets and burn rates

security/
│
├── README.md                          ← Security scanning setup
│
├── .gitleaks.toml                     ← Secrets scanning config
├── bandit.yaml                        ← Python SAST rules
├── dependency-policy.md               ← Package addition rules
│
└── guardrails/                        ← AI safety governance
    ├── policies/
    │   ├── pii-policy.md              ← PII detection + masking
    │   ├── hallucination-policy.md    ← Hallucination prevention
    │   └── compliance-policy.md       ← Regulatory compliance
    │
    └── test-datasets/
        ├── adversarial-qa.json        ← 10 unanswerable questions
        └── jailbreak-prompts.json     ← Prompt injection tests
```

---

## 9. CI/CD & Git

Automated testing, linting, and deployment pipelines.

```
.github/
│
├── workflows/
│   ├── lint.yml                       ← Stage 1: ruff + mypy + ESLint (every push/PR)
│   ├── test.yml                       ← Stages 2–3: pytest + Vitest + integration
│   ├── security.yml                   ← gitleaks + bandit + pip-audit
│   ├── infra.yml                      ← terraform validate + plan
│   └── deploy.yml                     ← Stages 5–8: Build → ECR → Staging → Production
│
├── CODEOWNERS                         ← Team code ownership rules
└── pull_request_template.md           ← PR template for contributors

.git/                                  ← Git configuration (do not edit)
├── config                             ← Repository settings
├── hooks/                             ← Git hooks (pre-commit, etc.)
└── ...
```

### CI/CD Gate Chain

```
Push/PR → Lint (Stage 1) → Test (Stages 2–3) → Build (Stage 4)
              ↓                ↓                  ↓
         ruff, mypy      pytest, Vitest    Docker → ECR
         ESLint, TSC     Integration         
              ↓                ↓                  ↓
           PASS            PASS              PASS
             ↓               ↓                  ↓
         Continue → Continue → Continue → Staging Deploy (Stage 5)
                                            ↓
                                        Smoke Test (Stage 6)
                                            ↓
                                        PASS
                                            ↓
                                        Manual Approval (Stage 7)
                                            ↓
                                        Production Blue/Green (Stage 8)
                                            ↓
                                        ✅ Live in Production
```

---

## 10. Supplementary Folders

Additional resources and archive.

```
project_docs/                         ← Formal signed-off documents
│
├── 0_BRD/                            ← Business Requirements Document
├── 1_Product/                        ← Product Intake & Vision
├── 2_Storyboard/                     ← User Journeys & UX
├── 3_PRD/                            ← Product Requirements (v3.0)
├── 4_Architecture/                   ← System Architecture (v3.0)
├── 5_HLD/                            ← High-Level Design
├── 6_LLD/                            ← Low-Level Design
├── 7_Presentation/                   ← Pitch Decks
├── 8_Design/                         ← UI/UX Assets
├── 9_Diagrams/                       ← Mermaid + C4 Diagrams
│
└── Project_Team_Allocation-1.pdf    ← Team assignments (internal)

scripts/                              ← Development utilities
│
├── dev-setup.sh / dev-setup.ps1      ← Install dependencies + setup
├── check-stack-sync.sh / check-stack-sync.ps1 ← Verify tech stack
└── post-edit-check.ps1              ← Lint verification

vscode-extension/                     ← VS Code IDE extension (TypeScript)
│
├── README.md
├── src/
│   ├── extension.ts                  ← Extension entry point
│   └── commands/                     ← VS Code commands
│
├── package.json
└── tsconfig.json

.claude/archive/                      ← Consolidated legacy docs (v2.4)
└── [Historical documentation from previous versions]
```

---

## 📍 Quick Reference: Find Files by Purpose

### "I need to..."

| Task | Files | Folder |
|------|-------|--------|
| **Understand the project** | README.md, CLAUDE.md | root, .claude/ |
| **Find coding rules** | rules/*.md, coding-standards.md | .claude/rules/ |
| **See system architecture** | ARCHITECTURE.md, specs/ | architecture/, .claude/specs/ |
| **Build an API endpoint** | routes/*.py, api-design.md | autorag-server/app/routes, .claude/specs/ |
| **Create a React component** | components/, 20-frontend-nextjs.md | autorag-client/, .claude/rules/ |
| **Deploy to production** | deploy.yml, 90-devops-deployment.md | .github/workflows/, .claude/rules/ |
| **Set up locally** | docker-compose.yml, Makefile, README.md | root |
| **Monitor the system** | prometheus/, grafana/, alerts/ | observability/ |
| **Provision AWS resources** | modules/, environments/ | infra/ |
| **Run tests** | tests/, Makefile | autorag-server/, autorag-client/ |
| **Find my task** | TASK_TRACKER.md | .claude/ |
| **Understand a team member's role** | active_contributors.md | .claude/memory/ |
| **Debug a failing agent** | specs/agents/, graph/nodes/ | .claude/specs/, autorag-server/app/ |
| **Check deployment status** | health.py, jobs.py | autorag-server/app/routes/ |

---

## 🎯 Repository Statistics

| Metric | Count |
|--------|-------|
| **Total Python files** | ~50+ (backend + tests) |
| **Total TypeScript files** | ~60+ (frontend + extension) |
| **Terraform modules** | 6 (VPC, ECS, ECR, ALB, IAM, legacy) |
| **API endpoints** | 14 (core + admin) |
| **LangGraph agents** | 9 (ingestion → deployment) |
| **Coding rules** | 17 (numbered 00–99) |
| **Team members** | 29 (across 10 teams) |
| **Architectural Decision Records** | 5 (tech choices) |
| **Documented processes** | 8+ (setup, deployment, git, monitoring) |
| **CI/CD stages** | 8 (lint → production) |

---

## 🚀 Next Steps

1. **New to the project?** Start with [README.md](../README.md)
2. **Setting up for the first time?** Follow [ONBOARDING.md](./ONBOARDING.md)
3. **Need to write code?** Read [.claude/CLAUDE.md](../.claude/CLAUDE.md)
4. **Deploying to production?** See [.github/workflows/deploy.yml](../.github/workflows/deploy.yml)
5. **Lost in the codebase?** Check this file (PROJECT_TREE.md) — you're already here! 🎉

---

*This project tree is maintained as the Single Source of Truth for repository structure.*  
*Last updated: 31-May-2026 | Version: v3.0*
