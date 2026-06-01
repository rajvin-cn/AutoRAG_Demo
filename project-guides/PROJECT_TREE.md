# ðŸ—‚ï¸ AutoRAG Architect â€” Complete Project Tree

**Version**: v3.0 | **Updated**: 31-May-2026  
**Purpose**: Master reference for repository folder structure, file organization, and what each component does

> **Use this guide to:**
> - Find where specific code, documentation, or configuration lives
> - Understand the purpose of each folder and file
> - Navigate the project hierarchy systematically
> - Locate documentation for your area of responsibility

---

## ðŸ“‹ Table of Contents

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
â”‚
â”œâ”€â”€ README.md                          â† START HERE (project overview, quick start, team roster)
â”œâ”€â”€ Makefile                           â† Common commands (make lint, make test, make setup)
â”œâ”€â”€ docker-compose.yml                 â† Local dev services (PostgreSQL, Redis)
â”œâ”€â”€ .env.example                       â† Root environment template (all 7 services)
â”œâ”€â”€ .gitignore                         â† Blocks .env, secrets, build artifacts
â”œâ”€â”€ .pre-commit-config.yaml            â† Git hooks for lint/format before commit
â”œâ”€â”€ LICENSE                            â† Project license
â””â”€â”€ CONTRIBUTING.md                    â† How to contribute (if exists)
```

### Key Root Files

| File | Purpose | Who Uses |
|------|---------|----------|
| **README.md** | Overview, quick start, team structure, tech stack | Everyone â€” start here |
| **Makefile** | `make setup`, `make lint`, `make test`, `make sync-check` | All developers |
| **docker-compose.yml** | PostgreSQL + Redis for local development | Backend + DevOps |
| **.env.example** | Template for environment variables (never commit real .env) | Everyone |
| **.gitignore** | Blocks secrets, compiled code, dependencies | Git automation |

---

## 2. Core Application Folders

The four main application components.

```
autorag-server/                       â† FastAPI backend + LangGraph orchestration (Python 3.11)
autorag-client/                       â† Next.js 14 frontend dashboard (TypeScript)
vscode-extension/                     â† VS Code extension (TypeScript)
infra/                                â† Infrastructure as Code (Terraform)
```

### Folder Responsibilities

| Folder | Tech Stack | Team | Purpose |
|--------|-----------|------|---------|
| **autorag-server** | Python 3.11, FastAPI, LangGraph | Teams 2â€“7 | Core API + agent orchestration |
| **autorag-client** | Next.js 14, TypeScript, Tailwind | Team 5 | Web dashboard UI |
| **vscode-extension** | TypeScript, VS Code API | Team 4 | IDE integration |
| **infra** | Terraform, AWS | Team 1, 10 | Cloud provisioning |

---

## 3. Backend (autorag-server)

The Python FastAPI backend with 9-agent LangGraph orchestration.

```
autorag-server/
â”‚
â”œâ”€â”€ README.md                          â† Backend setup guide, folder structure, quick start
â”‚
â”œâ”€â”€ app/
â”‚   â”œâ”€â”€ main.py                        â† FastAPI application entry point
â”‚   â”‚
â”‚   â”œâ”€â”€ core/                          â† Configuration, state, workflow definition
â”‚   â”‚   â”œâ”€â”€ config.py                  â† Pydantic settings (validates env vars at startup)
â”‚   â”‚   â”œâ”€â”€ state.py                   â† GraphState schema (AUTHORITATIVE)
â”‚   â”‚   â””â”€â”€ workflow.py                â† LangGraph DAG definition (build_autorag_graph)
â”‚   â”‚
â”‚   â”œâ”€â”€ routes/                        â† API endpoints (/api/v1/*)
â”‚   â”‚   â”œâ”€â”€ configurator.py            â† POST /configurator (6-step wizard)
â”‚   â”‚   â”œâ”€â”€ ingest.py                  â† POST /ingest (upload + chunk + PII mask)
â”‚   â”‚   â”œâ”€â”€ retrieve.py                â† POST /retrieve (4-stage retrieval)
â”‚   â”‚   â”œâ”€â”€ evaluate.py                â† POST /evaluate (Unified Score + RAGAS)
â”‚   â”‚   â”œâ”€â”€ deploy.py                  â† POST /deploy (Blue/Green ECS)
â”‚   â”‚   â”œâ”€â”€ observe.py                 â† GET /observe (metrics + logs)
â”‚   â”‚   â”œâ”€â”€ jobs.py                    â† GET /jobs/{id} (pollable status)
â”‚   â”‚   â””â”€â”€ health.py                  â† GET /health (readiness probes)
â”‚   â”‚
â”‚   â”œâ”€â”€ services/                      â† Business logic (orchestration, RAG, LLM)
â”‚   â”‚   â”œâ”€â”€ llm_service.py             â† Unified LLM provider (Gemini/KiMi/Cohere)
â”‚   â”‚   â”œâ”€â”€ rag_service.py             â† Retrieval + evaluation pipeline
â”‚   â”‚   â”œâ”€â”€ ingestion_service.py       â† Chunking, embedding, vector storage
â”‚   â”‚   â”œâ”€â”€ scoring_service.py         â† Unified Score computation
â”‚   â”‚   â””â”€â”€ deployment_service.py      â† ECS Blue/Green promotion
â”‚   â”‚
â”‚   â”œâ”€â”€ graph/                         â† LangGraph nodes (backward-compat shims)
â”‚   â”‚   â”œâ”€â”€ state.py                   â† Re-exports from app.core.state
â”‚   â”‚   â””â”€â”€ nodes/                     â† 9 agent implementations
â”‚   â”‚       â”œâ”€â”€ 01_ingestion.py
â”‚   â”‚       â”œâ”€â”€ 02_query_rewriter.py
â”‚   â”‚       â”œâ”€â”€ 03_builder.py
â”‚   â”‚       â”œâ”€â”€ 04_compressor.py
â”‚   â”‚       â”œâ”€â”€ 05_evaluator.py
â”‚   â”‚       â”œâ”€â”€ 06_observer.py
â”‚   â”‚       â”œâ”€â”€ 07_diagnoser.py
â”‚   â”‚       â”œâ”€â”€ 08_improver.py
â”‚   â”‚       â””â”€â”€ 09_deployer.py
â”‚   â”‚
â”‚   â”œâ”€â”€ models/                        â† Pydantic models (DB schemas + DTOs)
â”‚   â”‚   â”œâ”€â”€ pipeline.py                â† Pipeline, run, evaluation configs
â”‚   â”‚   â”œâ”€â”€ experiment.py              â† Experiment results, metrics
â”‚   â”‚   â””â”€â”€ audit.py                   â† Audit log entry schemas
â”‚   â”‚
â”‚   â”œâ”€â”€ migrations/                    â† Alembic database migrations
â”‚   â”‚   â”œâ”€â”€ versions/                  â† Migration scripts (with upgrade + downgrade)
â”‚   â”‚   â”œâ”€â”€ env.py                     â† Alembic runtime configuration
â”‚   â”‚   â””â”€â”€ script.py.mako             â† Migration template
â”‚   â”‚
â”‚   â”œâ”€â”€ guardrails/                    â† 3-layer AI safety pipeline
â”‚   â”‚   â”œâ”€â”€ input/                     â† Pre-LLM input validation
â”‚   â”‚   â”‚   â”œâ”€â”€ pii_detector.py
â”‚   â”‚   â”‚   â”œâ”€â”€ prompt_injection.py
â”‚   â”‚   â”‚   â””â”€â”€ jailbreak_detector.py
â”‚   â”‚   â”œâ”€â”€ retrieval/                 â† Post-retrieval validation
â”‚   â”‚   â”‚   â”œâ”€â”€ source_validator.py
â”‚   â”‚   â”‚   â””â”€â”€ poisoning_detector.py
â”‚   â”‚   â””â”€â”€ output/                    â† Post-LLM output validation
â”‚   â”‚       â”œâ”€â”€ hallucination_scorer.py
â”‚   â”‚       â”œâ”€â”€ moderation.py
â”‚   â”‚       â””â”€â”€ citation_validator.py
â”‚   â”‚
â”‚   â””â”€â”€ utils/                         â† Shared utilities
â”‚       â”œâ”€â”€ logging.py                 â† Structured logging setup
â”‚       â”œâ”€â”€ tracing.py                 â† X-Trace-ID propagation
â”‚       â””â”€â”€ errors.py                  â† Custom exception types
â”‚
â”œâ”€â”€ tests/
â”‚   â”œâ”€â”€ unit/                          â† Mocked unit tests (services, utils)
â”‚   â”‚   â”œâ”€â”€ test_llm_service.py
â”‚   â”‚   â”œâ”€â”€ test_scoring.py
â”‚   â”‚   â””â”€â”€ test_*.py
â”‚   â”‚
â”‚   â””â”€â”€ integration/                   â† Real Supabase tests (PostgreSQL + Vector)
â”‚       â”œâ”€â”€ test_api_endpoints.py
â”‚       â”œâ”€â”€ test_graph_execution.py
â”‚       â”œâ”€â”€ test_retrieval_pipeline.py
â”‚       â””â”€â”€ test_evaluation_gate.py
â”‚
â”œâ”€â”€ pyproject.toml                     â† Python dependencies (uv workspace)
â”œâ”€â”€ uv.lock                            â† Locked dependency versions (DO NOT EDIT)
â”œâ”€â”€ .env.example                       â† Backend-specific env vars
â”œâ”€â”€ .env.dev.example                   â† Dev environment defaults
â”œâ”€â”€ .env.staging.example               â† Staging environment defaults
â””â”€â”€ .env.prod.example                  â† Production environment (leads only)
```

### Backend Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **New Backend Engineer** | app/main.py â†’ routes/ â†’ services/ | Learn API routes and business logic |
| **LangGraph Specialist** | app/core/workflow.py â†’ app/graph/nodes/ | Understand orchestration |
| **Database Engineer** | app/models/ â†’ migrations/ | Schema and migrations |
| **DevOps** | .env.example â†’ app/core/config.py â†’ tests/integration/ | Configuration and deployment |
| **Security** | app/guardrails/ â†’ app/utils/logging.py | Input/output validation |

---

## 4. Frontend (autorag-client)

The Next.js 14 dashboard where users configure and monitor pipelines.

```
autorag-client/
â”‚
â”œâ”€â”€ README.md                          â† Frontend setup, component structure, quick start
â”‚
â”œâ”€â”€ app/                               â† Next.js 14 App Router (server components by default)
â”‚   â”œâ”€â”€ layout.tsx                     â† Root layout (Tailwind, dark mode, providers)
â”‚   â”œâ”€â”€ page.tsx                       â† Home page
â”‚   â”‚
â”‚   â”œâ”€â”€ (auth)/                        â† Authentication routes
â”‚   â”‚   â”œâ”€â”€ login/page.tsx
â”‚   â”‚   â”œâ”€â”€ signup/page.tsx
â”‚   â”‚   â””â”€â”€ layout.tsx
â”‚   â”‚
â”‚   â””â”€â”€ (dashboard)/                   â† Main dashboard routes
â”‚       â”œâ”€â”€ pipelines/
â”‚       â”‚   â”œâ”€â”€ page.tsx               â† Pipeline list
â”‚       â”‚   â”œâ”€â”€ [id]/page.tsx          â† Pipeline detail + control
â”‚       â”‚   â””â”€â”€ create/page.tsx        â† New pipeline wizard
â”‚       â”‚
â”‚       â”œâ”€â”€ experiments/page.tsx       â† Experiment history
â”‚       â”œâ”€â”€ evaluate/page.tsx          â† Evaluation results + charts
â”‚       â”œâ”€â”€ deploy/page.tsx            â† Deployment status
â”‚       â””â”€â”€ settings/page.tsx          â† User preferences
â”‚
â”œâ”€â”€ components/                        â† Reusable React components (<200 lines each)
â”‚   â”œâ”€â”€ configurator/                  â† 6-step wizard UI
â”‚   â”‚   â”œâ”€â”€ Step1_Upload.tsx
â”‚   â”‚   â”œâ”€â”€ Step2_Chunking.tsx
â”‚   â”‚   â”œâ”€â”€ Step3_Retrieval.tsx
â”‚   â”‚   â”œâ”€â”€ Step4_Generation.tsx
â”‚   â”‚   â”œâ”€â”€ Step5_Evaluation.tsx
â”‚   â”‚   â””â”€â”€ Step6_Deploy.tsx
â”‚   â”‚
â”‚   â”œâ”€â”€ pipeline/                      â† Pipeline-related components
â”‚   â”‚   â”œâ”€â”€ PipelineCard.tsx
â”‚   â”‚   â”œâ”€â”€ PipelineStatus.tsx
â”‚   â”‚   â”œâ”€â”€ PipelineMetrics.tsx
â”‚   â”‚   â””â”€â”€ PipelineDetail.tsx
â”‚   â”‚
â”‚   â”œâ”€â”€ evaluation/                    â† Evaluation display
â”‚   â”‚   â”œâ”€â”€ EvaluationChart.tsx
â”‚   â”‚   â”œâ”€â”€ ScoreGauge.tsx
â”‚   â”‚   â””â”€â”€ MetricsTable.tsx
â”‚   â”‚
â”‚   â”œâ”€â”€ layout/                        â† Page structure
â”‚   â”‚   â”œâ”€â”€ Sidebar.tsx
â”‚   â”‚   â”œâ”€â”€ Header.tsx
â”‚   â”‚   â”œâ”€â”€ Footer.tsx
â”‚   â”‚   â””â”€â”€ Navigation.tsx
â”‚   â”‚
â”‚   â””â”€â”€ common/                        â† Reusable UI primitives
â”‚       â”œâ”€â”€ Button.tsx
â”‚       â”œâ”€â”€ Card.tsx
â”‚       â”œâ”€â”€ Modal.tsx
â”‚       â”œâ”€â”€ Loading.tsx
â”‚       â”œâ”€â”€ Error.tsx
â”‚       â””â”€â”€ Spinner.tsx
â”‚
â”œâ”€â”€ hooks/                             â† Custom React hooks
â”‚   â”œâ”€â”€ useApi.ts                      â† API call wrapper (auth + error + retry)
â”‚   â”œâ”€â”€ usePipeline.ts                 â† Pipeline state management
â”‚   â”œâ”€â”€ useExperiments.ts              â† Experiments queries
â”‚   â”œâ”€â”€ useEvaluation.ts               â† Evaluation polling
â”‚   â”œâ”€â”€ useAuth.ts                     â† Authentication state
â”‚   â””â”€â”€ useTheme.ts                    â† Dark mode toggle
â”‚
â”œâ”€â”€ lib/                               â† Utilities and helpers
â”‚   â”œâ”€â”€ api.ts                         â† Typed fetch wrapper + endpoints
â”‚   â”œâ”€â”€ auth.ts                        â† Supabase auth helpers
â”‚   â”œâ”€â”€ constants.ts                   â† App-wide constants
â”‚   â”œâ”€â”€ types.ts                       â† Shared TypeScript types
â”‚   â””â”€â”€ utils.ts                       â† Helper functions (format, validate, etc.)
â”‚
â”œâ”€â”€ types/                             â† TypeScript type definitions
â”‚   â”œâ”€â”€ index.ts                       â† Generated from OpenAPI or hand-written
â”‚   â”œâ”€â”€ api.ts                         â† API request/response types
â”‚   â””â”€â”€ domain.ts                      â† Business domain types
â”‚
â”œâ”€â”€ public/                            â† Static assets
â”‚   â”œâ”€â”€ images/
â”‚   â”œâ”€â”€ icons/
â”‚   â””â”€â”€ fonts/
â”‚
â”œâ”€â”€ styles/                            â† Global CSS (if any)
â”‚   â””â”€â”€ globals.css
â”‚
â”œâ”€â”€ .env.example                       â† Frontend public vars (NEXT_PUBLIC_* only)
â”œâ”€â”€ .env.dev.example                   â† Dev environment
â”œâ”€â”€ .env.staging.example               â† Staging environment
â”œâ”€â”€ .env.prod.example                  â† Production environment
â”‚
â”œâ”€â”€ package.json                       â† Dependencies + scripts
â”œâ”€â”€ tsconfig.json                      â† TypeScript configuration
â”œâ”€â”€ tailwind.config.js                 â† Tailwind CSS configuration
â”œâ”€â”€ next.config.js                     â† Next.js configuration
â”‚
â””â”€â”€ tests/                             â† Component and E2E tests
    â”œâ”€â”€ unit/                          â† Vitest unit tests
    â”‚   â”œâ”€â”€ useApi.test.ts
    â”‚   â””â”€â”€ *.test.ts
    â””â”€â”€ e2e/                           â† Playwright E2E tests
        â”œâ”€â”€ configurator.spec.ts
        â”œâ”€â”€ pipeline.spec.ts
        â””â”€â”€ deployment.spec.ts
```

### Frontend Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **New Frontend Engineer** | app/layout.tsx â†’ app/(dashboard)/ â†’ components/ | Learn page structure and components |
| **UI/UX Designer** | components/ â†’ lib/constants.ts + types/ | Component library and design tokens |
| **Full-Stack Developer** | hooks/useApi.ts â†’ lib/api.ts â†’ pages | API integration patterns |
| **DevOps** | .env.example â†’ next.config.js â†’ package.json | Deployment configuration |

---

## 5. Infrastructure (infra)

Terraform code for AWS provisioning and management.

```
infra/
â”‚
â”œâ”€â”€ README.md                          â† Infrastructure setup, quick start, deployment
â”‚
â”œâ”€â”€ bootstrap/                         â† One-time account setup
â”‚   â”œâ”€â”€ main.tf                        â† S3 state bucket + DynamoDB lock table
â”‚   â”œâ”€â”€ variables.tf                   â† Input variables
â”‚   â”œâ”€â”€ outputs.tf                     â† Outputs (state bucket name)
â”‚   â””â”€â”€ terraform.tfvars.example       â† AWS account details
â”‚
â”œâ”€â”€ modules/                           â† Reusable Terraform modules
â”‚   â”‚
â”‚   â”œâ”€â”€ vpc/                           â† Virtual Private Cloud (network isolation)
â”‚   â”‚   â”œâ”€â”€ main.tf
â”‚   â”‚   â”œâ”€â”€ variables.tf
â”‚   â”‚   â”œâ”€â”€ outputs.tf
â”‚   â”‚   â””â”€â”€ subnets.tf
â”‚   â”‚
â”‚   â”œâ”€â”€ ecs_fargate/                   â† ECS cluster + task definitions
â”‚   â”‚   â”œâ”€â”€ main.tf                    â† Cluster + services
â”‚   â”‚   â”œâ”€â”€ task_definitions.tf        â† Task definitions for API + workers
â”‚   â”‚   â”œâ”€â”€ autoscaling.tf             â† CPU/memory-based scaling
â”‚   â”‚   â”œâ”€â”€ variables.tf
â”‚   â”‚   â””â”€â”€ outputs.tf
â”‚   â”‚
â”‚   â”œâ”€â”€ ecr/                           â† Elastic Container Registry (image storage)
â”‚   â”‚   â”œâ”€â”€ main.tf                    â† ECR repositories
â”‚   â”‚   â”œâ”€â”€ variables.tf
â”‚   â”‚   â””â”€â”€ outputs.tf
â”‚   â”‚
â”‚   â”œâ”€â”€ alb/                           â† Application Load Balancer
â”‚   â”‚   â”œâ”€â”€ main.tf                    â† ALB + listeners
â”‚   â”‚   â”œâ”€â”€ security_groups.tf         â† Ingress/egress rules
â”‚   â”‚   â”œâ”€â”€ https.tf                   â† HTTPS listener + certificates
â”‚   â”‚   â”œâ”€â”€ variables.tf
â”‚   â”‚   â””â”€â”€ outputs.tf
â”‚   â”‚
â”‚   â”œâ”€â”€ iam_core/                      â† Identity & Access Management
â”‚   â”‚   â”œâ”€â”€ task_execution_role.tf     â† ECS task execution permissions
â”‚   â”‚   â”œâ”€â”€ task_role.tf               â† Service-level permissions (S3, Secrets, etc.)
â”‚   â”‚   â”œâ”€â”€ variables.tf
â”‚   â”‚   â””â”€â”€ outputs.tf
â”‚   â”‚
â”‚   â”œâ”€â”€ rds/                           â† âš ï¸ Legacy stub (replaced by Supabase)
â”‚   â””â”€â”€ s3_buckets/                    â† âš ï¸ Legacy stub (replaced by Supabase Storage)
â”‚
â”œâ”€â”€ environments/                      â† Per-environment configuration
â”‚   â”œâ”€â”€ dev.tfvars.example             â† Fill and rename to dev.tfvars (NEVER commit)
â”‚   â”œâ”€â”€ staging.tfvars.example         â† Staging configuration
â”‚   â””â”€â”€ prod.tfvars.example            â† Production configuration (leads only)
â”‚
â”œâ”€â”€ main.tf                            â† Terraform root module (provider + backend)
â”œâ”€â”€ variables.tf                       â† Root input variables
â”œâ”€â”€ outputs.tf                         â† Root outputs
â”œâ”€â”€ terraform.tf                       â† Terraform version + required providers
â””â”€â”€ .gitignore                         â† Blocks *.tfvars (secrets!)
```

### Infrastructure Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **DevOps Engineer** | README.md â†’ modules/ecs_fargate â†’ modules/alb | Understand cloud architecture |
| **First Deploy** | bootstrap/ â†’ environments/dev.tfvars.example | Set up AWS account |
| **Troubleshooting** | modules/iam_core â†’ modules/alb/security_groups.tf | Permission + networking issues |

---

## 6. AI Engineering OS (.claude)

Governance, rules, specifications, and architectural decisions for the entire project.

```
.claude/
â”‚
â”œâ”€â”€ CLAUDE.md                          â† **MASTER CONTRACT** (read first!)
â”‚   â””â”€â”€ Contains: rules, definitions of done, forbidden patterns, deployment gates
â”‚
â”œâ”€â”€ PLAN.md                            â† 6-phase roadmap + team assignments (Phase Aâ€“F)
â”œâ”€â”€ TASK_TRACKER.md                    â† Unified execution board (29 team members)
â”œâ”€â”€ MEMORY.md                          â† Institutional memory index
â”‚
â”œâ”€â”€ adr/                               â† Architectural Decision Records (5 records)
â”‚   â”œâ”€â”€ 001-langgraph.md               â† Why LangGraph for orchestration
â”‚   â”œâ”€â”€ 003-fargate.md                 â† Why ECS Fargate for Phase 1
â”‚   â”œâ”€â”€ 004-unified-score.md           â† Why weighted Unified Score
â”‚   â””â”€â”€ 005-supabase.md                â† Why Supabase (PostgreSQL + Vector + Storage)
â”‚
â”œâ”€â”€ rules/                             â† **17 CODING STANDARDS** (read before coding)
â”‚   â”œâ”€â”€ 00-global-architect.md         â† Clean architecture, modularity
â”‚   â”œâ”€â”€ 10-backend-fastapi.md          â† FastAPI patterns, async, services
â”‚   â”œâ”€â”€ 20-frontend-nextjs.md          â† Next.js App Router, components
â”‚   â”œâ”€â”€ 25-frontend-ui-design.md       â† Design system, colors, typography, spacing
â”‚   â”œâ”€â”€ 30-database-postgres.md        â† UUID v7, migrations, audit log
â”‚   â”œâ”€â”€ 35-api-contracts.md            â† Versioned APIs, response wrappers
â”‚   â”œâ”€â”€ 40-cache-redis.md              â† TTLs, cache invalidation
â”‚   â”œâ”€â”€ 45-environment-config.md       â† Config validation at startup
â”‚   â”œâ”€â”€ 50-rag-system.md               â† 4-stage retrieval, 3-layer evaluation
â”‚   â”œâ”€â”€ 55-data-model-versioning.md    â† Dataset + model versioning
â”‚   â”œâ”€â”€ 60-agents.md                   â† LangGraph, GraphState, PII masking
â”‚   â”œâ”€â”€ 70-security.md                 â† No hardcoded secrets, injection resistance
â”‚   â”œâ”€â”€ 80-testing-quality.md          â† Test coverage, Adversarial testing
â”‚   â”œâ”€â”€ 85-error-observability.md      â† Structured logs, tracing, health checks
â”‚   â”œâ”€â”€ 90-devops-deployment.md        â† ECS Fargate, 8-stage CI/CD, auto-rollback
â”‚   â”œâ”€â”€ 95-documentation-standards.md  â† Saffronyx Elite format, exports
â”‚   â”œâ”€â”€ 99-response-style.md           â† Minimal changes, production code only
â”‚   â”œâ”€â”€ ai-guardrails.md               â† Input/output safety pipeline
â”‚   â”œâ”€â”€ ai-safety.md                   â† Faithfulness gate, prompt safety
â”‚   â”œâ”€â”€ coding-standards.md            â† Full enforcement detail (all 17 rules)
â”‚   â”œâ”€â”€ deployment-policies.md         â† Deployment approval, rollback control
â”‚   â”œâ”€â”€ evaluator-standards.md         â† Unified Score, quality gates
â”‚   â”œâ”€â”€ graph-state-governance.md      â† GraphState ownership, field isolation
â”‚   â””â”€â”€ workflow-contracts.md          â† Orchestration safety, retries
â”‚
â”œâ”€â”€ specs/                             â† **TECHNICAL SOURCE OF TRUTH**
â”‚   â”œâ”€â”€ stack.md                       â† Every technology + rationale
â”‚   â”œâ”€â”€ aws-infrastructure.md          â† VPC, ECS, ECR, ALB, IAM, Secrets Manager
â”‚   â”œâ”€â”€ database.md                    â† Supabase PostgreSQL + pgvector schemas
â”‚   â”œâ”€â”€ api-design.md                  â† All 14 REST endpoints, request/response
â”‚   â”œâ”€â”€ deployment.md                  â† ECS Blue/Green process, rollback triggers
â”‚   â”œâ”€â”€ integrations.md                â† SendGrid, WhatsApp, MLflow setup
â”‚   â”œâ”€â”€ autorag-client.md              â† Frontend App component map
â”‚   â”‚
â”‚   â””â”€â”€ agents/                        â† 9-agent interface contracts
â”‚       â”œâ”€â”€ 01-ingestion.md
â”‚       â”œâ”€â”€ 02-query-rewriter.md
â”‚       â”œâ”€â”€ 03-builder.md
â”‚       â”œâ”€â”€ 04-context-compressor.md
â”‚       â”œâ”€â”€ 05-evaluator.md
â”‚       â”œâ”€â”€ 06-observer.md
â”‚       â”œâ”€â”€ 07-diagnoser.md
â”‚       â”œâ”€â”€ 08-improver.md
â”‚       â””â”€â”€ 09-deployer.md
â”‚
â”œâ”€â”€ docs/                              â† Human-readable knowledge base
â”‚   â”œâ”€â”€ ARCHITECTURE.md                â† System design overview
â”‚   â”œâ”€â”€ AGENTS.md                      â† 9-agent loop explained
â”‚   â”œâ”€â”€ API_SPEC.md                    â† API reference (alternate to specs/)
â”‚   â”œâ”€â”€ DB_SCHEMA.md                   â† Database schema reference
â”‚   â”œâ”€â”€ DEPLOYMENT.md                  â† Deployment playbook
â”‚   â””â”€â”€ GRAPH_STATE.md                 â† GraphState schema + ownership
â”‚
â”œâ”€â”€ prompts/                           â† AI prompt templates
â”‚   â”œâ”€â”€ frontend-design-guide.md
â”‚   â”œâ”€â”€ review-code.md
â”‚   â”œâ”€â”€ refactor-messy-code.md
â”‚   â”œâ”€â”€ debug-any-bug.md
â”‚   â””â”€â”€ autorag-client-design-guide.md
â”‚
â”œâ”€â”€ agents/                            â† AI agent behavior definitions
â”‚   â”œâ”€â”€ code-reviewer.md
â”‚   â””â”€â”€ security-auditor.md
â”‚
â”œâ”€â”€ commands/                          â† Slash command shortcuts
â”‚   â”œâ”€â”€ deploy.md
â”‚   â”œâ”€â”€ review.md
â”‚   â””â”€â”€ standup.md
â”‚
â”œâ”€â”€ skills/                            â† Reusable development playbooks
â”‚   â””â”€â”€ [one skill per feature/agent]
â”‚
â”œâ”€â”€ hooks/                             â† Claude Code PostToolUse hooks
â”‚   â””â”€â”€ lint-on-edit.ps1               â† Auto-run linter after edits
â”‚
â”œâ”€â”€ scripts/                           â† Utility scripts
â”‚   â””â”€â”€ post-edit-check.ps1            â† Verify edits don't break linting
â”‚
â””â”€â”€ memory/                            â† Team memory + institutional knowledge
    â”œâ”€â”€ MEMORY.md                      â† Index of all memory files
    â”œâ”€â”€ active_contributors.md         â† 29 contributors, roles, Wave 1 kickoff
    â”œâ”€â”€ teams_and_members.md           â† All 10 teams with members
    â”œâ”€â”€ team_allocations.md            â† Current assignments + Wave 1 schedule
    â”œâ”€â”€ v3-stack-migration.md          â† v2.4â†’v3.0 migration summary
    â”œâ”€â”€ phase-c-completion-sequence.md â† Follow-on tasks, Phase D readiness
    â””â”€â”€ v3-documentation-migration.md  â† 4 docs converted to v3.0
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
â”‚
â”œâ”€â”€ README.md                          â† Navigation index for project guides
â”œâ”€â”€ PROJECT_TREE.md                    â† **THIS FILE** (complete folder reference)
â”œâ”€â”€ ONBOARDING.md                      â† New team member setup (Day 1â€“3)
â”œâ”€â”€ Git_Branching_Strategy_and_Team_Workflow_Guide.md â† Git commands, branching, PR process
â””â”€â”€ AutoRAG_Complete_Infrastructure_Setup_Guide.md â† Full infra + CI/CD + agents (25 sections)

architecture/
â”‚
â”œâ”€â”€ README.md                          â† Architecture navigation layer (human-readable)
â”œâ”€â”€ adr-index.md                       â† Summary of all 5 ADRs
â””â”€â”€ [links to .claude/specs/ and .claude/adr/]
```

### Documentation Navigation

| Document | When to Read | Owner |
|----------|-------------|-------|
| **README.md (root)** | First thing â€” project overview | Everyone |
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
â”‚
â”œâ”€â”€ README.md                          â† Monitoring setup, local + production
â”‚
â”œâ”€â”€ prometheus/
â”‚   â”œâ”€â”€ prometheus.local.yml           â† Local dev config (Docker targets)
â”‚   â””â”€â”€ prometheus.yml.example         â† ECS production template
â”‚
â”œâ”€â”€ grafana/
â”‚   â”œâ”€â”€ dashboards/
â”‚   â”‚   â””â”€â”€ autorag-overview.json      â† System overview dashboard
â”‚   â””â”€â”€ provisioning/
â”‚       â”œâ”€â”€ datasources/prometheus.yml
â”‚       â””â”€â”€ dashboards/dashboard-provider.yml
â”‚
â”œâ”€â”€ alerts/
â”‚   â””â”€â”€ autorag-alerts.yml             â† Rollback triggers + SLO breaches
â”‚
â””â”€â”€ slo/
    â””â”€â”€ slo-definitions.md             â† SLO targets and burn rates

security/
â”‚
â”œâ”€â”€ README.md                          â† Security scanning setup
â”‚
â”œâ”€â”€ .gitleaks.toml                     â† Secrets scanning config
â”œâ”€â”€ bandit.yaml                        â† Python SAST rules
â”œâ”€â”€ dependency-policy.md               â† Package addition rules
â”‚
â””â”€â”€ guardrails/                        â† AI safety governance
    â”œâ”€â”€ policies/
    â”‚   â”œâ”€â”€ pii-policy.md              â† PII detection + masking
    â”‚   â”œâ”€â”€ hallucination-policy.md    â† Hallucination prevention
    â”‚   â””â”€â”€ compliance-policy.md       â† Regulatory compliance
    â”‚
    â””â”€â”€ test-datasets/
        â”œâ”€â”€ adversarial-qa.json        â† 10 unanswerable questions
        â””â”€â”€ jailbreak-prompts.json     â† Prompt injection tests
```

---

## 9. CI/CD & Git

Automated testing, linting, and deployment pipelines.

```
.github/
â”‚
â”œâ”€â”€ workflows/
â”‚   â”œâ”€â”€ lint.yml                       â† Stage 1: ruff + mypy + ESLint (every push/PR)
â”‚   â”œâ”€â”€ test.yml                       â† Stages 2â€“3: pytest + Vitest + integration
â”‚   â”œâ”€â”€ security.yml                   â† gitleaks + bandit + pip-audit
â”‚   â”œâ”€â”€ infra.yml                      â† terraform validate + plan
â”‚   â””â”€â”€ deploy.yml                     â† Stages 5â€“8: Build â†’ ECR â†’ Staging â†’ Production
â”‚
â”œâ”€â”€ CODEOWNERS                         â† Team code ownership rules
â””â”€â”€ pull_request_template.md           â† PR template for contributors

.git/                                  â† Git configuration (do not edit)
â”œâ”€â”€ config                             â† Repository settings
â”œâ”€â”€ hooks/                             â† Git hooks (pre-commit, etc.)
â””â”€â”€ ...
```

### CI/CD Gate Chain

```
Push/PR â†’ Lint (Stage 1) â†’ Test (Stages 2â€“3) â†’ Build (Stage 4)
              â†“                â†“                  â†“
         ruff, mypy      pytest, Vitest    Docker â†’ ECR
         ESLint, TSC     Integration         
              â†“                â†“                  â†“
           PASS            PASS              PASS
             â†“               â†“                  â†“
         Continue â†’ Continue â†’ Continue â†’ Staging Deploy (Stage 5)
                                            â†“
                                        Smoke Test (Stage 6)
                                            â†“
                                        PASS
                                            â†“
                                        Manual Approval (Stage 7)
                                            â†“
                                        Production Blue/Green (Stage 8)
                                            â†“
                                        âœ… Live in Production
```

---

## 10. Supplementary Folders

Additional resources and archive.

```
project_docs/                         â† Formal signed-off documents
â”‚
â”œâ”€â”€ 0_BRD/                            â† Business Requirements Document
â”œâ”€â”€ 1_Product/                        â† Product Intake & Vision
â”œâ”€â”€ 2_Storyboard/                     â† User Journeys & UX
â”œâ”€â”€ 3_PRD/                            â† Product Requirements (v3.0)
â”œâ”€â”€ 4_Architecture/                   â† System Architecture (v3.0)
â”œâ”€â”€ 5_HLD/                            â† High-Level Design
â”œâ”€â”€ 6_LLD/                            â† Low-Level Design
â”œâ”€â”€ 7_Presentation/                   â† Pitch Decks
â”œâ”€â”€ 8_Design/                         â† UI/UX Assets
â”œâ”€â”€ 9_Diagrams/                       â† Mermaid + C4 Diagrams
â”‚
â””â”€â”€ Project_Team_Allocation-1.pdf    â† Team assignments (internal)

scripts/                              â† Development utilities
â”‚
â”œâ”€â”€ dev-setup.sh / dev-setup.ps1      â† Install dependencies + setup
â”œâ”€â”€ check-stack-sync.sh / check-stack-sync.ps1 â† Verify tech stack
â””â”€â”€ post-edit-check.ps1              â† Lint verification

vscode-extension/                     â† VS Code IDE extension (TypeScript)
â”‚
â”œâ”€â”€ README.md
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ extension.ts                  â† Extension entry point
â”‚   â””â”€â”€ commands/                     â† VS Code commands
â”‚
â”œâ”€â”€ package.json
â””â”€â”€ tsconfig.json

.claude/archive/                      â† Consolidated legacy docs (v2.4)
â””â”€â”€ [Historical documentation from previous versions]
```

---

## ðŸ“ Quick Reference: Find Files by Purpose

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

## ðŸŽ¯ Repository Statistics

| Metric | Count |
|--------|-------|
| **Total Python files** | ~50+ (backend + tests) |
| **Total TypeScript files** | ~60+ (frontend + extension) |
| **Terraform modules** | 6 (VPC, ECS, ECR, ALB, IAM, legacy) |
| **API endpoints** | 14 (core + admin) |
| **LangGraph agents** | 9 (ingestion â†’ deployment) |
| **Coding rules** | 17 (numbered 00â€“99) |
| **Team members** | 29 (across 10 teams) |
| **Architectural Decision Records** | 5 (tech choices) |
| **Documented processes** | 8+ (setup, deployment, git, monitoring) |
| **CI/CD stages** | 8 (lint â†’ production) |

---

## ðŸš€ Next Steps

1. **New to the project?** Start with [README.md](../README.md)
2. **Setting up for the first time?** Follow [ONBOARDING.md](./ONBOARDING.md)
3. **Need to write code?** Read [.claude/CLAUDE.md](../.claude/CLAUDE.md)
4. **Deploying to production?** See [.github/workflows/deploy.yml](../.github/workflows/deploy.yml)
5. **Lost in the codebase?** Check this file (PROJECT_TREE.md) â€” you're already here! ðŸŽ‰

---

*This project tree is maintained as the Single Source of Truth for repository structure.*  
*Last updated: 31-May-2026 | Version: v3.0*
