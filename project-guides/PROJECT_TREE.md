# AutoRAG Architect -- Complete Project Tree

**Version**: v3.1 | **Updated**: 10-Jul-2026 (IST)
**Purpose**: Master reference for repository folder structure, file organization, and what each component does

> **Use this guide to:**
> - Find where specific code, documentation, or configuration lives
> - Understand the purpose of each folder and file
> - Navigate the project hierarchy systematically
> - Locate documentation for your area of responsibility

---

## Table of Contents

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
|
|-- README.md                          <- START HERE (project overview, quick start, team roster)
|-- Makefile                           <- Common commands (make lint, make test, make setup)
|-- docker-compose.yml                 <- Local dev services (PostgreSQL + Redis)
|-- .env.example                       <- Root environment template (all 7 services)
|-- .gitignore                         <- Blocks .env, secrets, build artifacts
|-- .gitattributes                     <- Consistent line endings across Windows/Mac/Linux
|-- .pre-commit-config.yaml            <- Git hooks for lint/format before commit
|-- package.json                       <- Node.js workspace root (frontend + extension)
|-- turbo.json                         <- Turborepo config (parallel task execution)
`-- .prettierrc                        <- Code formatting rules (TypeScript/JSON/Markdown)
```

### Key Root Files

| File | Purpose | Who Uses |
|------|---------|----------|
| **README.md** | Overview, quick start, team structure, tech stack | Everyone -- start here |
| **Makefile** | `make setup`, `make lint`, `make test`, `make sync-check`, `make check-kits` | All developers |
| **docker-compose.yml** | PostgreSQL + Redis for local development | Backend + DevOps |
| **.env.example** | Template for environment variables (never commit real .env) | Everyone |
| **.gitignore** | Blocks secrets, compiled code, dependencies | Git automation |

---

## 2. Core Application Folders

The four main application components.

```
autorag-server/                       <- FastAPI backend + LangGraph orchestration (Python 3.11)
autorag-client/                       <- Next.js 15 frontend dashboard (TypeScript)
vscode-extension/                     <- VS Code extension (TypeScript)
infra/                                <- Infrastructure as Code (Terraform)
```

### Folder Responsibilities

| Folder | Tech Stack | Team | Purpose |
|--------|-----------|------|---------|
| **autorag-server** | Python 3.11, FastAPI, LangGraph | Teams 2-8 | Core API + agent orchestration |
| **autorag-client** | Next.js 15, TypeScript, Tailwind | Team 9 | Web dashboard UI |
| **vscode-extension** | TypeScript, VS Code API | Team 9 | IDE integration |
| **infra** | Terraform, AWS | Team 1, 10 | Cloud provisioning |

---

## 3. Backend (autorag-server)

The Python FastAPI backend with 9-agent LangGraph orchestration.

```
autorag-server/
|
|-- README.md                          <- Backend setup guide, folder structure, quick start
|
|-- app/
|   |-- main.py                        <- FastAPI application entry point
|   |
|   |-- core/                          <- Configuration, state, workflow definition
|   |   |-- config.py                  <- Pydantic settings (validates env vars at startup)
|   |   |-- config_loader.py           <- G-1: lru_cache singleton loader for slo.yaml (fail-fast at startup)
|   |   |-- state.py                   <- GraphState schema (AUTHORITATIVE SOURCE OF TRUTH)
|   |   `-- workflow.py                <- LangGraph DAG definition (build_autorag_graph)
|   |
|   |-- routes/                        <- API endpoints (/api/v1/*)
|   |   |-- configurator.py            <- POST /configurator (6-step wizard)
|   |   |-- ingest.py                  <- POST /ingest (upload + chunk + PII mask)
|   |   |-- retrieve.py                <- POST /retrieve (4-stage retrieval)
|   |   |-- evaluate.py                <- POST /evaluate (Unified Score + RAGAS)
|   |   |-- deploy.py                  <- POST /deploy (Blue/Green ECS)
|   |   |-- observe.py                 <- GET /observe (metrics + logs)
|   |   |-- jobs.py                    <- GET /jobs/{id} (pollable status)
|   |   `-- health.py                  <- GET /health (readiness probes)
|   |
|   |-- services/                      <- Business logic (orchestration, RAG, LLM)
|   |   |-- llm_service.py             <- Unified LLM provider (Gemini/KiMi/Cohere failover)
|   |   |-- rag_service.py             <- Retrieval + evaluation pipeline
|   |   |-- ingestion_service.py       <- Chunking, embedding, vector storage
|   |   |-- scoring_service.py         <- Unified Score computation
|   |   `-- deployment_service.py      <- ECS Blue/Green promotion
|   |
|   |-- graph/                         <- LangGraph nodes
|   |   |-- state.py                   <- Re-export shim (imports from app.core.state)
|   |   `-- nodes/                     <- 9 agent implementations (one file per agent)
|   |       |-- ingestion.py           <- Agent 1: parse, PII mask, chunk, index
|   |       |-- query_rewriter.py      <- Agent 2: clarify vague queries
|   |       |-- builder.py             <- Agent 3: embed + store in Supabase Vector
|   |       |-- compressor.py          <- Agent 4: trim context to token budget
|   |       |-- evaluator.py           <- Agent 5: Unified Score + RAGAS + Adversarial
|   |       |-- observer.py            <- Agent 6: watch live latency, cost, quality; G-6 quality drift (5-run window)
|   |       |-- diagnoser.py           <- Agent 7: classify root cause (F-01 to F-06; F-06=quality drift added G-6)
|   |       |-- improver.py            <- Agent 8: generate better hyperparameter variants
|   |       |-- deployer.py            <- Agent 9: Blue/Green ECS deploy + rollback
|   |       `-- __init__.py
|   |
|   |-- models/                        <- Pydantic models (DB schemas + DTOs)
|   |   |-- pipeline.py                <- Pipeline, run, evaluation configs
|   |   |-- experiment.py              <- Experiment results, metrics
|   |   `-- audit.py                   <- Audit log entry schemas
|   |
|   |-- repositories/                  <- Database read/write operations
|   |
|   |-- db/                            <- Database connection and session management
|   |
|   |-- rag/chunking/                  <- Document splitting strategies (canonical path)
|   |   |-- base.py                    <- BaseChunker abstract class
|   |   |-- semantic.py                <- Semantic chunking
|   |   |-- hierarchical.py            <- Parent/child hierarchical chunking
|   |   `-- late.py                    <- Late chunking (D-11 ✅ -- cosine-boundary detection)
|   |   NOTE: app/chunkers/ also exists as a legacy stub (only hierarchical.py)
|   |
|   |-- retrieval/                     <- 4-stage retrieval pipeline
|   |   |-- dense.py                   <- Dense vector search
|   |   |-- hybrid.py                  <- Dense + BM25 hybrid search
|   |   |-- reranker.py                <- Cohere Rerank v3 cross-encoder
|   |   `-- hyde.py                    <- Hypothetical Document Embeddings
|   |
|   |-- guardrails/                    <- 3-layer AI safety pipeline
|   |   |-- input/                     <- Pre-LLM input validation
|   |   |   |-- pii_detector.py        <- Custom PII masking (MANDATORY before any LLM call)
|   |   |   |-- prompt_injection.py    <- Injection detection
|   |   |   `-- jailbreak_detector.py  <- Jailbreak resistance
|   |   |-- retrieval/                 <- Post-retrieval validation
|   |   |   |-- source_validator.py
|   |   |   `-- poisoning_detector.py  <- Retrieval poisoning detection
|   |   `-- output/                    <- Post-LLM output validation
|   |       |-- hallucination_scorer.py
|   |       |-- moderation.py
|   |       `-- citation_validator.py
|   |
|   |-- schemas/                       <- Request/response Pydantic schemas
|   |
|   `-- utils/                         <- Shared utilities
|       |-- logging.py                 <- Structured JSON logging
|       |-- tracing.py                 <- X-Trace-ID propagation
|       `-- errors.py                  <- Custom exception types
|
|-- migrations/                        <- Alembic database migrations
|   |-- versions/                      <- Migration scripts (upgrade + downgrade)
|   |-- env.py                         <- Alembic runtime configuration
|   `-- script.py.mako                 <- Migration template
|
|-- tests/
|   |-- unit/                          <- Mocked unit tests (services, utils)
|   |   |-- test_llm_service.py
|   |   |-- test_scoring.py
|   |   `-- test_*.py
|   |
|   |-- integration/                   <- Real Supabase tests (PostgreSQL + Vector)
|   |   |-- test_api_endpoints.py
|   |   |-- test_graph_execution.py
|   |   |-- test_retrieval_pipeline.py
|   |   `-- test_evaluation_gate.py
|   |
|   `-- fixtures/
|       |-- adversarial_qa.json        <- 10 unanswerable questions (hallucination benchmark -- sealed)
|       `-- test-corpus/               <- Test documents for ingestion/retrieval validation
|
|-- config/                            <- Runtime configuration files
|   `-- production/
|       `-- slo.yaml                   <- G-1: centralized SLO thresholds (unified_score_min, faithfulness_hard_floor, p95_latency_ms, cost budgets, embedding_dimensions=768)
|
|-- alembic.ini                        <- Alembic configuration
|-- pyproject.toml                     <- Python dependencies (uv workspace)
|-- uv.lock                            <- Locked dependency versions (DO NOT EDIT)
|-- .env.example                       <- Backend-specific env vars (canonical v3.0)
|-- .env.dev.example                   <- Dev environment defaults
|-- .env.staging.example               <- Staging environment defaults
`-- .env.prod.example                  <- Production environment (leads only)
```

### Backend Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **New Backend Engineer** | app/main.py -> routes/ -> services/ | Learn API routes and business logic |
| **LangGraph Specialist** | app/core/workflow.py -> app/graph/nodes/ | Understand agent orchestration |
| **Database Engineer** | app/models/ -> migrations/ | Schema and migrations |
| **DevOps** | .env.example -> app/core/config.py -> tests/integration/ | Configuration and deployment |
| **Security** | app/guardrails/ -> app/utils/logging.py | Input/output safety validation |

---

## 4. Frontend (autorag-client)

The Next.js 15 dashboard where users configure and monitor pipelines. All pages owned by **Team 9** (Lead: Saurabh Kumar). Phase E 17/17 ✅ COMPLETE. Phase F 21/21 ✅ COMPLETE (05-Jul-2026). All 92 tasks done (100%).

> **UI/UX Design System SOT**: [Frontend-Engineering-Handbook-v2.0.md](Frontend-Engineering-Handbook-v2.0.md)

```
autorag-client/
|
|-- README.md                          <- Frontend setup, component structure, quick start
|
|-- app/                               <- Next.js 15 App Router (server components by default)
|   |-- layout.tsx                     <- Root layout (Tailwind, dark mode, providers)
|   |-- page.tsx                       <- Home redirect
|   |
|   |-- (auth)/                        <- Auth routes — NO sidebar layout
|   |   |-- layout.tsx                 <- Auth-only layout (centered card, no sidebar)
|   |   |-- login/page.tsx             <- E-9: email/password login
|   |   |-- signup/page.tsx            <- E-9: name, email, password, org, role
|   |   `-- forgot-password/page.tsx   <- E-9: send reset link via Supabase
|   |
|   |-- dashboard/                     <- Main dashboard
|   |   |-- page.tsx                   <- E-4: pipeline list + KPI cards + HITL queue
|   |   `-- [id]/page.tsx              <- E-6: real-time 9-agent node map
|   |
|   |-- workflow/                       <- 9-Agent autonomous pipeline visualiser
|   |   `-- page.tsx                   <- WorkflowView: cycling spotlight animation, per-agent panel
|   |
|   |-- configurator/                  <- 6-step setup wizard
|   |   `-- page.tsx                   <- E-5: Upload → Chunking → Retrieval → Gen → Eval → Deploy
|   |
|   |-- retrieve/                      <- Retrieval explorer
|   |   `-- page.tsx                   <- E-10 ✅: query → rewrite → chunks + scores + latency
|   |
|   |-- evaluation/                    <- Evaluation dashboard (E-11 ✅ PR #34)
|   |   `-- page.tsx                   <- Unified Score gauge + RAGAS + hallucination score
|   |
|   |-- evaluate/                      <- Legacy route -- redirects to /evaluation
|   |   `-- page.tsx                   <- next/navigation redirect (backward compat)
|   |
|   |-- deploy/                        <- Deployment control
|   |   `-- page.tsx                   <- E-12 ✅ DONE (PR #37): Blue/Green bars + Promote/Rollback
|   |
|   |-- audit/                         <- Audit log viewer (E-13 ✅ DONE 04-Jul-2026)
|   |   `-- page.tsx                   <- FilterBar, AuditLogsTable, CSV export
|   |
|   |-- experiments/                   <- MLflow experiments list (F-16 ✅ DONE 05-Jul-2026)
|   |   `-- page.tsx                   <- ExperimentsPageClient + run comparison + 5 sub-components
|   |
|   |-- observe/                       <- Observer Dashboard (F-21 ✅ DONE 05-Jul-2026 PR #46)
|   |   `-- page.tsx                   <- KPI grid + pipeline monitor + alert center
|   |
|   |-- knowledge/                     <- Knowledge Base (F-18 ✅ DONE 05-Jul-2026 PR #43)
|   |   `-- page.tsx                   <- Collections table + semantic search + embedding viewer
|   |
|   |-- health/                        <- System Health Dashboard (F-19 ✅ DONE 05-Jul-2026 PR #44)
|   |   `-- page.tsx                   <- API health panel + platform overview + summary cards
|   |
|   |-- pipelines/                     <- Pipeline version history (F-20 ✅ DONE 05-Jul-2026 PR #45)
|   |   `-- [id]/history/page.tsx      <- Per-pipeline version timeline + config diff
|   |
|   `-- settings/                      <- Settings section (E-14 ✅ DONE 04-Jul-2026)
|       |-- layout.tsx                 <- Settings sidebar navigation
|       |-- profile/page.tsx           <- E-14 ✅: name, email, avatar
|       |-- organization/page.tsx      <- E-14 ✅: org name, slug, plan
|       |-- theme/page.tsx             <- E-14 ✅: dark/light toggle (localStorage)
|       |-- notifications/page.tsx     <- E-14 ✅: email + WhatsApp preferences
|       |-- api-keys/page.tsx          <- E-14 ✅: masked keys, copy, revoke
|       `-- members/page.tsx           <- E-14 ✅: team list, roles, invite
|
|-- components/                        <- Reusable React components (<200 lines each)
|   |-- layout/                        <- Shared page structure
|   |   |-- sidebar.tsx                <- 280px sidebar: brand logo + 6-group nav + 9-agent live card
|   |   |-- DashboardTopbar.tsx        <- 60px topbar: breadcrumb + search + health + user pill
|   |   `-- AppShell.tsx               <- CSS Grid shell wiring sidebar + topbar + main workspace
|   |
|   |-- workflow/                      <- Workflow page components
|   |   `-- WorkflowView.tsx           <- 9-agent cycling spotlight: auto-advance, pause/resume, description panel
|   |
|   |-- auth/                          <- E-9: auth forms
|   |   |-- LoginForm.tsx
|   |   |-- SignupForm.tsx
|   |   |-- ForgotPasswordForm.tsx
|   |   `-- AuthCard.tsx               <- Shared card wrapper (logo + card)
|   |
|   |-- dashboard/                     <- E-4: dashboard cards + pipeline table
|   |   |-- KPICard.tsx
|   |   |-- PipelineTable.tsx
|   |   |-- HITLApprovalQueue.tsx
|   |   `-- PipelineStatusBadge.tsx
|   |
|   |-- charts/                        <- E-6: real-time agent progress charts
|   |   |-- AgentNodeMap.tsx           <- 9-node DAG visualization
|   |   |-- ExecutionTimeline.tsx      <- Horizontal Gantt-style bar
|   |   |-- UnifiedScoreChart.tsx      <- Line chart over runs
|   |   `-- CostLatencyTrend.tsx       <- Dual-axis cost + latency chart
|   |
|   |-- wizard/                        <- E-5: 6-step configurator
|   |   |-- WizardShell.tsx            <- Step indicator + navigation
|   |   |-- Step1_Upload.tsx
|   |   |-- Step2_Chunking.tsx
|   |   |-- Step3_Retrieval.tsx
|   |   |-- Step4_Generation.tsx
|   |   |-- Step5_Evaluation.tsx
|   |   `-- Step6_Deploy.tsx
|   |
|   |-- retrieval/                     <- E-10 ✅: retrieval explorer components (PR #32)
|   |   |-- QueryPanel.tsx             <- Natural language input + pipeline selector
|   |   |-- RetrievalPipeline.tsx      <- 8-stage visual workflow
|   |   |-- SearchResults.tsx          <- Chunks with similarity scores + copy
|   |   |-- MetricsDashboard.tsx       <- Per-stage latency + SLA monitoring
|   |   |-- DebugPanel.tsx             <- Collapsible JSON trace viewer (PII-safe)
|   |   |-- ChunkList.tsx              <- Chunk display helper
|   |   |-- RetrievalPanel.tsx         <- Top-level retrieval panel wrapper
|   |   `-- [+ 8 more helper components] <- ChunkCard, DebugConsole, LatencyMetrics, etc.
|   |
|   |-- evaluation/                    <- E-11 ✅: evaluation display components (PR #34)
|   |   |-- EvaluationDashboard.tsx    <- Top-level dashboard layout
|   |   |-- UnifiedScoreGauge.tsx      <- Radial gauge (green >=0.85, amber 0.70-0.84, red <0.70)
|   |   |-- RAGASMetrics.tsx           <- 4 metric cards (Faithfulness, Relevance, Recall, Precision)
|   |   |-- HallucinationScore.tsx     <- Adversarial pass/fail badge + confidence
|   |   |-- EvalHistoryChart.tsx       <- Recharts LineChart over eval runs
|   |   `-- CostLatencyPanel.tsx       <- Shared cost + latency display (reused by deploy page)
|   |
|   |-- deployment/                    <- E-12: Blue/Green deployment controls
|   |   |-- BlueGreenBar.tsx
|   |   |-- TrafficSplitControl.tsx
|   |   |-- DeployActionButtons.tsx
|   |   `-- DeploymentHistory.tsx
|   |
|   |-- audit/                         <- E-13: audit log viewer
|   |   |-- FilterBar.tsx
|   |   |-- AuditLogsTable.tsx
|   |   |-- Pagination.tsx
|   |   `-- ExportCSVButton.tsx
|   |
|   `-- settings/                      <- E-14: settings forms
|       |-- ProfileForm.tsx
|       |-- OrganizationForm.tsx
|       |-- ThemeToggle.tsx
|       |-- NotificationsForm.tsx
|       |-- APIKeysList.tsx
|       `-- MembersList.tsx
|
|-- hooks/                             <- Custom React hooks
|   |-- useApi.ts                      <- API call wrapper (auth + error + retry)
|   |-- usePipeline.ts                 <- Pipeline state management
|   |-- useExperiments.ts              <- Experiments queries
|   |-- useEvaluation.ts               <- Evaluation polling
|   |-- useAuth.ts                     <- Authentication state
|   `-- useTheme.ts                    <- Dark mode toggle
|
|-- lib/                               <- Utilities and helpers
|   |-- api.ts                         <- Typed fetch wrapper + endpoints
|   |-- auth.ts                        <- Supabase auth helpers
|   |-- constants.ts                   <- App-wide constants
|   |-- types.ts                       <- Shared TypeScript types
|   `-- utils.ts                       <- Helper functions (format, validate, etc.)
|
|-- types/                             <- TypeScript type definitions
|   |-- index.ts                       <- Re-exports
|   |-- api.ts                         <- API request/response types
|   `-- domain.ts                      <- Business domain types
|
|-- public/                            <- Static assets
|   |-- autorag-logo.jpg               <- AutoRAG Architect brand logo (used in sidebar)
|   |-- images/
|   |-- icons/
|   `-- fonts/
|
|-- styles/
|   `-- globals.css                    <- Global Tailwind CSS
|
|-- .env.example                       <- Frontend public vars (NEXT_PUBLIC_* only)
|-- .env.dev.example
|-- .env.staging.example
|-- .env.prod.example
|-- package.json
|-- tsconfig.json
|-- tailwind.config.js
|-- next.config.js
|
`-- tests/
    |-- unit/                          <- Vitest unit tests
    |   |-- useApi.test.ts
    |   `-- *.test.ts
    `-- e2e/                           <- Playwright E2E tests
        |-- configurator.spec.ts
        |-- pipeline.spec.ts
        `-- deployment.spec.ts
```

### Frontend Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **New Frontend Engineer** | app/layout.tsx -> app/(dashboard)/ -> components/ | Learn page structure and components |
| **UI/UX Designer** | components/ -> lib/constants.ts + types/ | Component library and design tokens |
| **Full-Stack Developer** | hooks/useApi.ts -> lib/api.ts -> pages | API integration patterns |
| **DevOps** | .env.example -> next.config.js -> package.json | Deployment configuration |

---

## 5. Infrastructure (infra)

Terraform code for AWS provisioning and management.

```
infra/
|
|-- README.md                          <- Infrastructure setup, quick start, deployment
|
|-- bootstrap/                         <- One-time account setup
|   |-- main.tf                        <- S3 state bucket + DynamoDB lock table
|   |-- variables.tf
|   |-- outputs.tf
|   `-- terraform.tfvars.example       <- AWS account details (NEVER commit real tfvars)
|
|-- modules/                           <- Reusable Terraform modules
|   |
|   |-- vpc/                           <- Virtual Private Cloud (network isolation)
|   |   |-- main.tf
|   |   |-- variables.tf
|   |   |-- outputs.tf
|   |   `-- subnets.tf
|   |
|   |-- ecs_fargate/                   <- ECS cluster + task definitions
|   |   |-- main.tf                    <- Cluster + services
|   |   |-- task_definitions.tf        <- Task definitions for API + workers
|   |   |-- autoscaling.tf             <- CPU/memory-based scaling
|   |   |-- variables.tf
|   |   `-- outputs.tf
|   |
|   |-- ecr/                           <- Elastic Container Registry (image storage)
|   |   |-- main.tf
|   |   |-- variables.tf
|   |   `-- outputs.tf
|   |
|   |-- alb/                           <- Application Load Balancer
|   |   |-- main.tf
|   |   |-- security_groups.tf
|   |   |-- https.tf
|   |   |-- variables.tf
|   |   `-- outputs.tf
|   |
|   |-- iam_core/                      <- Identity & Access Management
|   |   |-- task_execution_role.tf     <- ECS task execution permissions
|   |   |-- task_role.tf               <- Service-level permissions
|   |   |-- variables.tf
|   |   `-- outputs.tf
|   |
|   |-- rds/                           <- WARNING: Legacy stub -- replaced by Supabase PostgreSQL
|   `-- s3_buckets/                    <- WARNING: Legacy stub -- replaced by Supabase Storage
|
|-- environments/                      <- Per-environment configuration
|   |-- dev.tfvars.example             <- Fill and rename to dev.tfvars (NEVER commit)
|   |-- staging.tfvars.example
|   `-- prod.tfvars.example            <- Production (leads only)
|
|-- ci/                                <- Blue/Green ECS deployment reference config
|-- main.tf                            <- Terraform root module (provider + backend)
|-- variables.tf
|-- outputs.tf
`-- terraform.tf                       <- Terraform version + required providers
```

---

## 6. AI Engineering OS (.claude)

Governance, rules, specifications, and architectural decisions for the entire project.

```
.claude/
|
|-- CLAUDE.md                          <- MASTER CONTRACT (read this before writing any code)
|-- PLAN.md                            <- 6-phase roadmap + team assignments (Phase A-F)
|-- TASK_TRACKER.md                    <- Unified execution board (28 team members, Phase/Task/Status)
|-- MEMORY.md                          <- Institutional memory index
|
|-- adr/                               <- Architectural Decision Records (6 records)
|   |-- 001-langgraph.md               <- Why LangGraph for orchestration
|   |-- 002-gemini.md                  <- Why Gemini (Flash 3.5 primary + KiMi K2.6 fallback)
|   |-- 003-fargate.md                 <- Why ECS Fargate for Phase 1
|   |-- 004-unified-score.md           <- Why weighted Unified Score
|   |-- 005-supabase.md                <- Why Supabase (PostgreSQL + Vector + Storage)
|   `-- 006-agent-metrics-table.md     <- agent_metrics table approved 02-Jul-2026 (F-12 ✅)
|
|-- rules/                             <- 18 CODING STANDARDS (read before coding)
|   |-- 00-global-architect.md         <- Clean architecture, modularity
|   |-- 10-backend-fastapi.md          <- FastAPI patterns, async, services
|   |-- 20-frontend-nextjs.md          <- Next.js App Router, components
|   |-- 25-frontend-ui-design.md       <- Design system, colors, typography, spacing
|   |-- 30-database-postgres.md        <- UUID v7, migrations, audit log
|   |-- 35-api-contracts.md            <- Versioned APIs, response wrappers
|   |-- 40-cache-redis.md              <- TTLs, cache invalidation
|   |-- 45-environment-config.md       <- Config validation at startup
|   |-- 50-rag-system.md               <- 4-stage retrieval, 3-layer evaluation
|   |-- 55-data-model-versioning.md    <- Dataset + model versioning
|   |-- 60-agents.md                   <- LangGraph, GraphState, PII masking
|   |-- 70-security.md                 <- No hardcoded secrets, injection resistance
|   |-- 80-testing-quality.md          <- Test coverage, adversarial testing
|   |-- 85-error-observability.md      <- Structured logs, tracing, health checks
|   |-- 86-cost-latency-monitoring.md  <- Token capture, CostGuardrail, TokenGuardrail, Prometheus metrics
|   |-- 90-devops-deployment.md        <- ECS Fargate, 8-stage CI/CD, auto-rollback
|   |-- 95-documentation-standards.md  <- Saffronyx Elite format, exports
|   |-- 99-response-style.md           <- Minimal changes, production code only
|   |-- ai-guardrails.md               <- Input/output AI safety pipeline (14 rules)
|   |-- ai-safety.md                   <- Faithfulness gate, prompt safety
|   |-- coding-standards.md            <- Full enforcement detail (all 18 rules)
|   |-- deployment-policies.md         <- Deployment approval, rollback control
|   |-- evaluator-standards.md         <- Unified Score, quality gates
|   |-- graph-state-governance.md      <- GraphState ownership, field isolation
|   `-- workflow-contracts.md          <- Orchestration safety, retries
|
|-- specs/                             <- TECHNICAL SOURCE OF TRUTH
|   |-- stack.md                       <- Every technology + rationale
|   |-- aws-infrastructure.md          <- VPC, ECS, ECR, ALB, IAM, Secrets Manager
|   |-- database.md                    <- Supabase PostgreSQL + pgvector schemas
|   |-- api-design.md                  <- All 14 REST endpoints, request/response
|   |-- deployment.md                  <- ECS Blue/Green process, rollback triggers
|   |-- integrations.md                <- SendGrid, WhatsApp, MLflow setup
|   |-- frontend.md                    <- Frontend app component map
|   |
|   `-- agents/                        <- 9-agent interface contracts (one file per agent)
|       |-- 01-ingestion.md
|       |-- 02-query-rewriter.md
|       |-- 03-builder.md
|       |-- 04-context-compressor.md
|       |-- 05-evaluator.md
|       |-- 06-observer.md
|       |-- 07-diagnoser.md
|       |-- 08-improver.md
|       `-- 09-deployer.md
|
|-- docs/                              <- Human-readable knowledge base
|   |-- ARCHITECTURE.md                <- System design overview
|   |-- AGENTS.md                      <- 9-agent loop explained
|   |-- API_SPEC.md                    <- API reference (14 endpoints)
|   |-- DB_SCHEMA.md                   <- Database schema reference
|   |-- DEPLOYMENT.md                  <- Deployment playbook
|   |-- GRAPH_STATE.md                 <- GraphState schema + ownership map
|   |-- PRD.md                         <- Product requirements (v3.0)
|   |-- DOC-TEMPLATES.md               <- Document templates reference
|   |-- LOADOUT.md                     <- Environment loadout guide
|   |-- SKILLS.md                      <- Skills index
|   |-- MCP.md                         <- MCP server configuration
|   |-- docker-guide.md                <- Docker setup and service reference
|   |-- engineering-workflow.md        <- Engineering workflow guide
|   `-- test-data-requirements.md      <- Test dataset PRD (Teams 2 + 10)
|
|-- prompts/                           <- AI prompt templates
|   |-- review-code.md
|   |-- refactor-messy-code.md
|   |-- debug-any-bug.md
|   |-- frontend-design-guide.md
|   `-- autorag-client-design-guide.md
|
|-- agents/                            <- AI agent behavior definitions
|   |-- code-reviewer.md
|   `-- security-auditor.md
|
|-- commands/                          <- Slash command shortcuts
|   |-- deploy.md
|   |-- review.md
|   `-- standup.md
|
|-- skills/                            <- Reusable development playbooks
|   `-- [one skill per feature/agent]
|
|-- hooks/                             <- Claude Code PostToolUse hooks
|   `-- lint-on-edit.ps1               <- Auto-run linter after file edits
|
|-- scripts/                           <- Utility scripts
|   `-- post-edit-check.ps1            <- Verify edits don't break linting
|
`-- memory/                            <- Team memory + institutional knowledge
    |-- MEMORY.md                      <- Index of all memory files
    |-- active_contributors.md         <- 28 contributors, roles, team assignments
    |-- teams_and_members.md           <- All 10 teams with members
    |-- team_allocations.md            <- Current assignments + Sprint schedule
    |-- v3-stack-migration.md          <- v2.4->v3.0 migration summary
    |-- phase-c-completion-sequence.md <- Follow-on tasks, Phase D readiness
    `-- v3-documentation-migration.md  <- 4 docs converted to v3.0
```

### .claude/ Walkthrough by Role

| Role | Start With | Purpose |
|------|-----------|---------|
| **All Engineers** | CLAUDE.md (Section 3) | Understand the 18 coding rules |
| **AI Coding Agents** | CLAUDE.md (Section 6) | AI operational instructions |
| **Team Leads** | PLAN.md + TASK_TRACKER.md | Roadmap + assignments |
| **New Joiners** | memory/active_contributors.md | Who does what |
| **Agent Builders** | specs/agents/ + rules/60-agents.md | Interface contracts |

---

## 7. Documentation & Guides

Human-readable project guidance.

```
project-guides/
|
|-- README.md                          <- Navigation index for project guides
|-- PROJECT_TREE.md                    <- THIS FILE (complete folder reference)
|-- ONBOARDING.md                      <- New team member setup (Day 1-3)
`-- Git_Branching_Strategy_and_Team_Workflow_Guide.md  <- Git commands, branching, PR process

architecture/
|
|-- README.md                          <- Architecture navigation (human-readable index)
`-- adr-index.md                       <- Summary of all 6 ADRs
```

### Documentation Navigation

| Document | When to Read | Owner |
|----------|-------------|-------|
| **README.md (root)** | First thing -- project overview | Everyone |
| **ONBOARDING.md** | New team member (Day 1) | HR / Team Leads |
| **Git_Branching_Strategy_and_Team_Workflow_Guide.md** | Before your first commit | All engineers |
| **PROJECT_TREE.md** (this file) | When looking for where something lives | Everyone |
| **CLAUDE.md** | Before writing any code | AI Agents + Engineers |
| **PLAN.md** | To find your task and phase | Team Leads + Contributors |
| **architecture/README.md** | Understand system design | Architects + Reviewers |

---

## 8. Security & Observability

Monitoring, alerting, and AI safety governance.

```
observability/
|
|-- README.md                          <- Monitoring setup, local + production
|
|-- prometheus/
|   |-- prometheus.local.yml           <- Local dev config (Docker targets)
|   `-- prometheus.yml.example         <- ECS production template
|
|-- grafana/
|   |-- dashboards/
|   |   |-- autorag-overview.json      <- System overview dashboard (general metrics)
|   |   `-- autorag-aiops.json         <- G-5: 8-panel AI Ops dashboard (cost/provider, latency p95, Unified Score trend, provider failover, cache hit/miss, token usage, budget utilization, adversarial pass rate)
|   `-- provisioning/
|       |-- datasources/prometheus.yml
|       `-- dashboards/dashboard-provider.yml
|
|-- alerts/
|   `-- autorag-alerts.yml             <- Rollback triggers (error >1%, p95 >3s, score drop >0.10)
|
|-- runbooks/                          <- G-2: Operator runbooks for common incident types
|   |-- high-latency.md                <- Runbook: p95 latency > 3s (diagnosis + remediation steps)
|   |-- low-unified-score.md           <- Runbook: Unified Score < 0.85 (HITL escalation steps)
|   |-- cost-breach.md                 <- Runbook: cost threshold exceeded (provider switch + audit)
|   |-- pii-incident.md                <- Runbook: PII detection event (incident response + audit)
|   `-- rollback.md                    <- Runbook: deployment rollback procedure (blue/green recovery)
|
`-- slo/
    `-- slo-definitions.md             <- SLO targets and burn rate thresholds

security/
|
|-- README.md                          <- Security scanning setup + local run instructions
|
|-- .gitleaks.toml                     <- Secrets scanning config (API keys, tokens)
|-- bandit.yaml                        <- Python SAST rules (SQL injection, eval)
|-- dependency-policy.md               <- Package addition rules (CVE thresholds, licenses)
|
`-- guardrails/                        <- AI safety governance
    |-- README.md
    |-- policies/
    |   |-- pii-policy.md              <- PII detection + masking requirements
    |   |-- hallucination-policy.md    <- Hallucination prevention thresholds
    |   `-- compliance-policy.md       <- Regulatory compliance rules
    |
    `-- test-datasets/
        |-- adversarial-qa.json        <- 10 unanswerable questions (hallucination benchmark)
        `-- jailbreak-prompts.json     <- Prompt injection test cases
```

---

## 9. CI/CD & Git

Automated testing, linting, and deployment pipelines.

```
.github/
|
|-- README.md                          <- Explains all workflows and activation status
|
`-- workflows/
    |-- lint.yml                       <- Stage 1: ruff + mypy + ESLint (every push/PR)
    |-- test.yml                       <- Stages 2-3: pytest + Vitest + integration tests
    |-- security.yml                   <- Secret scan + SAST + dependency audit (daily)
    |-- docker-build.yml               <- Docker image build validation
    |-- deploy.yml                     <- Stages 4-8: Build -> ECR -> ECS -> Production (Phase F ✅)
    `-- infra.yml                      <- Terraform validate + plan (infra/** changes)

### CI/CD Gate Chain

```
Push/PR -> Lint (Stage 1) -> Tests (Stages 2-3) -> Docker Build (Stage 4)
            |                  |                      |
         ruff, mypy         pytest               Docker -> ECR
         ESLint, TSC      Vitest, Integration
            |                  |                      |
          PASS               PASS                  PASS
            `------------------`----------------------`
                                                       |
                              staging/main only ->  Deploy to Staging (Stage 5)
                                                       |
                                                   Smoke Test (Stage 6)
                                                       |
                                                   Manual Approval (Stage 7)
                                                       |
                                                   Production Blue/Green (Stage 8)
                                                       |
                                                   Live in Production
```

### Branch -> Workflow Mapping

| Branch | Stages That Run |
|--------|----------------|
| `feature/*` | Stages 1-3 (lint + tests + security) |
| `development` | Stages 1-3 (lint + tests + security) |
| `staging` | Stages 1-6 (includes docker build + staging deploy + smoke test) |
| `main` | All 8 stages including production deploy |

---

## 10. Supplementary Folders

Additional resources and project documentation.

```
project_docs/                         <- Formal signed-off documents
|
|-- 0_BRD/                            <- Business Requirements Document
|-- 1_Product/                        <- Product Intake & Vision
|-- 2_Storyboard/                     <- User Journeys & UX
|-- 3_PRD/                            <- Product Requirements (v3.0)
|-- 4_Architecture/                   <- System Architecture (v3.0)
|-- 5_HLD/                            <- High-Level Design
|-- 6_LLD/                            <- Low-Level Design
|-- 7_Presentation/                   <- Pitch Decks
|-- 8_Design/                         <- UI/UX Assets
|-- 9_Diagrams/                       <- Mermaid + C4 Diagrams
`-- Project_Team_Allocation-1.pdf     <- Team assignments (internal)

scripts/                              <- Development utilities
|
|-- dev-setup.sh                      <- First-time setup (Mac/Linux)
|-- dev-setup.ps1                     <- First-time setup (Windows)
|-- check-stack-sync.sh               <- Detect stale tech references (Mac/Linux)
|-- check-stack-sync.ps1              <- Detect stale tech references (Windows)
`-- post_pr_update.py                 <- 8-pass post-PR auto-update (stale refs, links, HTML tracker, OCR fix, CHANGELOG sync)

vscode-extension/                     <- VS Code IDE extension (TypeScript)
|
|-- README.md
|-- src/
|   |-- extension.ts                  <- Extension entry point
|   `-- commands/                     <- VS Code command implementations
|
|-- package.json
`-- tsconfig.json
```

---

## Quick Reference: Find Files by Purpose

| Task | Files | Folder |
|------|-------|--------|
| **Understand the project** | README.md, CLAUDE.md | root, .claude/ |
| **Find coding rules** | rules/*.md, coding-standards.md | .claude/rules/ |
| **See system architecture** | ARCHITECTURE.md, specs/ | architecture/, .claude/specs/ |
| **Build an API endpoint** | routes/*.py, api-design.md | autorag-server/app/routes/, .claude/specs/ |
| **Create a React component** | components/, 20-frontend-nextjs.md | autorag-client/, .claude/rules/ |
| **Deploy to production** | deploy.yml, 90-devops-deployment.md | .github/workflows/, .claude/rules/ |
| **Set up locally** | docker-compose.yml, Makefile, README.md | root |
| **Monitor the system** | prometheus/, grafana/, alerts/, runbooks/ | observability/ |
| **Provision AWS resources** | modules/, environments/ | infra/ |
| **Run tests** | tests/, Makefile | autorag-server/, autorag-client/ |
| **Find my task** | TASK_TRACKER.md | .claude/ |
| **Find team members** | active_contributors.md | .claude/memory/ |
| **Debug a failing agent** | specs/agents/, graph/nodes/ | .claude/specs/, autorag-server/app/ |
| **Check agent state schema** | core/state.py, GRAPH_STATE.md | autorag-server/app/core/, .claude/docs/ |
| **Understand a tech decision** | adr/ | .claude/adr/ |
| **Add test documents** | tests/fixtures/test-corpus/ | autorag-server/ |

---

## Repository Statistics

| Metric | Count |
|--------|-------|
| **LangGraph agents** | 9 (ingestion -> deployment) |
| **Agent failure types** | 6 (F-01 to F-06; F-06 Quality Drift added G-6) |
| **API endpoints** | 14 (core REST) |
| **Coding rules** | 18 (numbered 00-99) |
| **Team members** | 28 (across 10 teams) |
| **Architectural Decision Records** | 6 |
| **CI/CD stages** | 8 (lint -> production) |
| **Terraform modules** | 6 (VPC, ECS, ECR, ALB, IAM, legacy stubs) |
| **Agent specs** | 9 (one per agent in .claude/specs/agents/) |
| **Grafana dashboards** | 2 (autorag-overview + autorag-aiops AI Ops) |
| **Operator runbooks** | 5 (high-latency, low-score, cost-breach, pii-incident, rollback) |
| **Completed tasks** | 107/107 (Phases A-G, Plan v4) |

---

## Next Steps

1. **New to the project?** Start with [README.md](../README.md)
2. **Setting up for the first time?** Follow [ONBOARDING.md](./ONBOARDING.md)
3. **Need to write code?** Read [.claude/CLAUDE.md](../.claude/CLAUDE.md)
4. **Need your task?** Check [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md)
5. **Deploying to production?** See [.github/workflows/deploy.yml](../.github/workflows/deploy.yml)

---

*This project tree is maintained as the Single Source of Truth for repository structure.*
*Last updated: 10-Jul-2026 (IST) | Version: v3.1*

---

## Changelog

| Date | Version | Changes |
|------|---------|---------|
| 10-Jul-2026 | v3.1 | Phase G (Plan v4) additions: `config/production/slo.yaml` (G-1), `app/core/config_loader.py` (G-1), `observability/runbooks/` with 5 runbooks (G-2), org-scoped Prometheus metrics in `app/metrics.py` (G-3), `observability/grafana/dashboards/autorag-aiops.json` 8-panel AI Ops dashboard (G-5), quality drift detection in `observer.py` + F-06 failure type in `diagnoser.py` (G-6). All 107 tasks complete. |
| 09-Jul-2026 | v3.0 | Initial v3.0 release: 9-agent LangGraph loop, Supabase stack, Phase A-F complete (101 tasks), 17 frontend routes, all coding rules enforced. |
