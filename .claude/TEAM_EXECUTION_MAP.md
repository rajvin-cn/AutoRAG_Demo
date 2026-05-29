# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 29-May-2026

---

# TEAM_EXECUTION_MAP.md — AutoRAG Architect

Per-team, per-phase execution reference. Shows exactly which team owns which tasks, their deliverables, and dependencies in every phase.

**Authority Chain:** `CLAUDE.md` → `PLAN.md` → `TASKS.md` → **`TEAM_EXECUTION_MAP.md`**

> This file is a **read-only derived view** of TASKS.md — it does not replace it. Task status, acceptance criteria, and NFR targets live in [TASKS.md](TASKS.md). Phase strategy lives in [PLAN.md](PLAN.md). Engineering rules live in [CLAUDE.md](CLAUDE.md).

---

## How to Read This Document

**Team leads** — use this daily to answer: *"What does my team own right now, and what are we blocking or waiting on?"*

**Phase leads** — use the Phase tables to see all contributors, their tasks, and cross-team dependencies in one view.

**Blockers** — jump to Section 6 to see what is currently open and who owns the fix.

**Week-by-week plan** — see Section 7 for a condensed sprint-by-sprint view.

| Column | Meaning |
|--------|---------|
| Task ID | Unique task identifier — matches TASKS.md exactly |
| Status | ✅ Completed / ❌ Pending / 🚧 Blocked |
| Priority | 🔴 Critical / 🟠 High / 🟡 Medium |
| Deliverables | What this task produces |
| Depends On | Task IDs that must complete first |

---

## Section 1 — Phase-by-Phase Team Allocation

### Phase P1 — Monorepo Root, Local Stack & Quality Baseline ✅

| Task ID | Team | Lead | Task | Deliverables | Depends On | Status |
|---------|------|------|------|--------------|------------|--------|
| P1-1 | Team 10 | Mahesh Kumar | Monorepo directories scaffold | Directory tree, `.gitignore` | — | ✅ |
| P1-2 | Team 10 | Mahesh Kumar | npm workspaces + Turborepo baseline | `package.json` (workspaces), `turbo.json` | P1-1 | ✅ |
| P1-3 | Team 1 | Ashish Singh | Docker Compose (7-service local stack: PostgreSQL, Redis, redis-exporter, backend, frontend, Prometheus, Grafana) | `docker-compose.yml`, container health checks, observability stack | P1-1 | ✅ |
| P1-4 | Team 10 | Mahesh Kumar | Dev setup scripts + `.env.example` | `dev-setup.ps1`, `dev-setup.sh`, `.env.example` | P1-1 | ✅ |
| P1-5 | Team 10 | Mahesh Kumar | Ruff + mypy + Prettier + pre-commit | `.pre-commit-config.yaml`, `pyproject.toml` lint config | P1-1 | ✅ |
| P1-6 | Team 10 | Mahesh Kumar | README quickstart | `README.md` | P1-1 | ✅ |

**Phase P1 Owner Summary:** Team 10 owns 5 of 6 tasks. Team 1 owns Docker Compose setup.

---

### Phase P2 — Terraform Boilerplate & AWS Infrastructure ✅

| Task ID | Team | Lead | Task | Deliverables | Depends On | Status |
|---------|------|------|------|--------------|------------|--------|
| P2-1 | Team 1 | Ashish Singh | Terraform modules layout, `versions.tf`, env tfvars | `infra/modules/`, `infra/envs/` | P1 | ✅ |
| P2-2 | Team 1 | Ashish Singh | S3 remote state + DynamoDB locks | `backend.tf`, DynamoDB table | P2-1 | ✅ |
| P2-3 | Team 1 | Ashish Singh | VPC, ECS clusters, ECR, Secrets Manager, ALB, IAM roles | VPC resources, ECS/ECR/ALB resources, IAM policies | P2-2 | ✅ |
| P2-4 | Team 1 | Ashish Singh | ElastiCache Redis (task queue + cache) | Redis endpoint, connection string | P2-3 | ✅ |
| P2-5 | Team 1 | Ashish Singh | ECS Fargate cluster, task definitions, ALB rules | ECS cluster, task def ARNs, ALB | P2-4 | ✅ |
| P2-6 | Team 1 | Ashish Singh | WAF attachment + SSL setup | WAF ACL, ACM cert | P2-5 | ✅ |
| P2-7 | Team 1 | Ashish Singh | ECR registries + Dockerfiles (backend + frontend) | ECR repos, `Dockerfile` (backend + frontend) | P2-3 | ✅ |

**Phase P2 Owner Summary:** Team 1 owns all 7 tasks — sole owner of all AWS infrastructure.

---

### Phase P3 — Backend API, Database & Core Schemas 🔴 Critical Path

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P3-1 | Team 10 | Mahesh Kumar | FastAPI shell, health check, OpenAPI stub, CORS | — | `main.py`, `/health` endpoint, CORS config | P1, P2 | ✅ |
| P3-2 | Team 1 | Ashish Singh | Alembic migrations connectivity bootstrap | 🔴 Critical | `alembic.ini`, `env.py`, initial migration, DB connection test | P3-1 | ❌ |
| P3-3 | Team 5 | Vikash Kumar | Core SQL tables: `pipelines`, `pipeline_runs`, `evaluations`, `deployments` | 🔴 Critical | Alembic migration, SQLAlchemy models, Pydantic schemas | P3-2 | ❌ |
| P3-4 | Team 10 | Mahesh Kumar | `audit_log` table — INSERT ONLY constraint | 🔴 Critical | Alembic migration, DB-level trigger, INSERT-only test | P3-2 | ❌ |
| P3-5 | Team 5 + Team 7 | Vikash Kumar + Santosh V | Document parser (Unstructured / Docling) → Supabase Storage | 🔴 Critical | Parser service, Supabase Storage upload, integration test | P3-3 | ❌ |
| P3-6 | Team 7 | Santosh V | Custom PII Detection & Masking on document streams | 🔴 Critical | Custom PII pipeline, mask types config, scan test | P3-5 | ❌ |

**Phase P3 Owner Summary:** Team 1 (Alembic), Team 5 (schemas + parsers), Team 7 (PII masking), Team 10 (FastAPI shell + audit log). BLK-001 blocks P3-3/P3-4/P3-5.

---

### Phase P4 — Vector DB & Retrieval Architecture

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P4-1 | Team 6 | Sohail Sheikh | Supabase Vector client wrapper + table isolation | 🔴 Critical | Supabase Vector client service, table factory, isolation test | P3-1 | ❌ |
| P4-2 | Team 6 + Team 8 | Sohail Sheikh + Gopinadh Bapatla | Chunking adapters: Semantic, Hierarchical, Late | 🔴 Critical | 3 chunking strategy classes, unit tests, benchmark | P4-1 | ❌ |
| P4-3 | Team 5 | Vikash Kumar | Gemini Embedding 2 batch embeddings | 🟠 High | Embedding service, batch processor, latency benchmark | P4-1, P3-6 | ❌ |
| P4-4 | Team 6 | Sohail Sheikh | Dense vector + BM25 keyword hybrid search | 🟠 High | Hybrid fusion service, BM25 fallback, recall benchmark | P4-1 | ❌ |
| P4-5 | Team 8 | Gopinadh Bapatla | Cohere Rerank API (fallback: BGE-Reranker) | 🟠 High | Reranker service, fallback logic, integration test | P4-1 | ❌ |

**Phase P4 Owner Summary:** Team 6 (Supabase Vector client + hybrid search), Team 8 (chunking + reranking), Team 5 (embeddings). P4-3 blocked by BLK-003 (PII Masking not active).

---

### Phase P5 — 3-Layer Evaluation Stack

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P5-1 | Team 2 | TBD | Unified Score formula math | 🟠 High | Evaluator service, score computation, unit tests | P4 | ❌ |
| P5-2 | Team 2 | TBD | RAGAS metrics (Faithfulness, Precision, Recall) | 🟠 High | RAGAS integration, per-metric scores, integration test | P4 | ❌ |
| P5-3 | Team 2 | TBD | Adversarial unanswerable Q&A suite (10 questions) | 🟠 High | Adversarial test dataset, runner, hard-block logic | P5-1 | ❌ |
| P5-4 | Team 10 | Mahesh Kumar | Deploy eligibility gate (`Unified Score >= 0.85`) | 🟠 High | Gate service, HITL notification trigger, gate tests | P5-1, P5-2, P5-3 | ❌ |

**Phase P5 Owner Summary:** Team 2 owns all evaluation work (3 tasks). Team 10 owns the deployment gate. BLK-005 tracks P5-4 — not yet implemented.

---

### Phase P6 — LangGraph Orchestration & Checkpointing

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P6-1 | Team 4 | Dandothkar Manik Prabhu | LangGraph project structure + Pydantic `GraphState` | 🟠 High | `core/state.py` (authoritative), `core/workflow.py`, node stubs | P5 | 🟡 |
| P6-2 | Team 4 | Dandothkar Manik Prabhu | PostgreSQL-backed graph checkpointing (`PostgresSaver`) | 🟠 High | `checkpoints` table, `PostgresSaver` config, resume test | P6-1 | ❌ |
| P6-3 | Team 4 | Dandothkar Manik Prabhu | Explicit retry graph edges (no inline loops) | 🟠 High | Retry edge definitions in `workflow.py`, state reset logic | P6-1 | ❌ |

**Phase P6 Owner Summary:** Team 4 owns all 3 tasks. `GraphState` lock (P6-1) is a hard prerequisite for P8. BLK-004 tracks this dependency.

---

### Phase P7 — Next.js Frontend Dashboard

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P7-1 | Team 9 | Saurabh Kumar | Next.js App Router dark shell + API fetch layout | — | `app/layout.tsx`, dark theme config, API client setup | P1 | ✅ |
| P7-2 | Team 9 | Saurabh Kumar | Configurator sliding controls + chunk size panel | 🟠 High | `/configurator` page, slider components, `POST /api/v1/configurator` wiring | P3 | ❌ |
| P7-3 | Team 9 | Saurabh Kumar | Dashboard agent node maps + latency/cost charts | 🟡 Medium | `/dashboard` page, `AgentNode` status cards, Unified Score sparklines | P6 | ❌ |

**Phase P7 Owner Summary:** Team 9 owns all 3 tasks — sole UI owner. P7-1 is complete; P7-2 waiting on P3 merge; P7-3 waiting on P6.

---

### Phase P8 — Closed-Loop Optimization (Diagnoser & Improver)

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P8-1 | Team 4 | Dandothkar Manik Prabhu | Diagnoser Agent — 5-type failure classification | 🟡 Medium | Diagnoser node, 5-class classifier, classification test | P6 | ❌ |
| P8-2 | Team 4 + Team 3 | Dandothkar Manik Prabhu | Improver Agent — hyperparameter variant generation | 🟡 Medium | Improver node, variant generator, variant scoring | P6 | ❌ |
| P8-3 | Team 3 | TBD | MLflow experiment parameter + score logging | 🟡 Medium | MLflow run logging, `GET /api/v1/experiments` data source | P8-1 | ❌ |

**Phase P8 Owner Summary:** Team 4 (Diagnoser + Improver), Team 3 (MLflow + Improver support). Blocked by BLK-004 — `GraphState` schema must be locked first.

---

### Phase P9 — Third-Party Integrations & Webhooks

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P9-1 | Team 9 | Saurabh Kumar | SendGrid approval notification template | 🟡 Medium | Email template, SendGrid service, integration test | P3, P5-4 | ❌ |
| P9-2 | Team 9 | Saurabh Kumar | Twilio WhatsApp warning notifications | 🟡 Medium | WhatsApp message service, integration test | P3, P5-4 | ❌ |
| P9-3 | Team 3 | TBD | Outbound webhook events (HMAC signing + retries) | 🟡 Medium | Webhook dispatcher, HMAC signing, retry queue, delivery test | P3, P8 | ❌ |

**Phase P9 Owner Summary:** Team 9 (SendGrid + Twilio notifications), Team 3 (outbound webhooks). All tasks waiting on P3 merge and P5-4 gate.

---

### Phase P10 — Hardening & ECS Production Deployment

| Task ID | Team | Lead | Task | Priority | Deliverables | Depends On | Status |
|---------|------|------|------|----------|--------------|------------|--------|
| P10-1 | Team 2 | TBD | Golden dataset calibration (11 docs, 150 queries) | 🟡 Medium | Golden dataset fixture, calibration report, score correlation | P5, P8 | ❌ |
| P10-2 | Team 1 + Team 10 | Ashish Singh + Mahesh Kumar | Blue-Green ALB rules + `p95` auto-rollback | 🟡 Medium | ALB target group config, rollback Lambda/trigger, rollback test | P6, P9 | ❌ |
| P10-3 | Team 10 | Mahesh Kumar | Sentry scrubbing + 1,000-concurrent load test | 🟡 Medium | Sentry scrub rules, load test report, performance sign-off | P10-2 | ❌ |
| P10-4 | Team 10 | Mahesh Kumar | Prometheus metrics + Grafana dashboards + SNS alerting | 🟡 Medium | Prometheus config, Grafana dashboard, SNS alert policies | P10-2 | ❌ |
| P10-5 | Team 10 + Team 1 | Mahesh Kumar + Ashish Singh | Cost monitoring: per-query LLM cost + embedding + AWS spend dashboard | 🟡 Medium | Cost metrics in MLflow, AWS Budgets alarms, spend dashboard | P8-3, P10-2 | ❌ |

**Phase P10 Owner Summary:** Team 10 owns 3 hardening tasks + co-owns Blue-Green and cost monitoring. Team 1 co-owns Blue-Green and cost monitoring. Team 2 owns golden dataset calibration.

---

## Section 2 — Per-Team Deep Dive

### Team 1 — Infra Lead: Ashish Singh

**Scope:** VPC, ECS Fargate, IAM, Terraform, ALB, Blue-Green
**Current Active Phases:** P3-2, P10-2

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P1-3 | P1 | Docker Compose (7-service local stack: PostgreSQL, Redis, redis-exporter, backend, frontend, Prometheus, Grafana) | — | ✅ | Complete |
| P2-1 | P2 | Terraform modules layout | — | ✅ | Complete |
| P2-2 | P2 | S3 remote state + DynamoDB locks | — | ✅ | Complete |
| P2-3 | P2 | VPC, ECS, ECR, ALB, IAM (Supabase replaces RDS + S3) | — | ✅ | Complete |
| P2-4 | P2 | Redis queue + ElastiCache | — | ✅ | Complete |
| P2-5 | P2 | ECS Fargate cluster + ALB | — | ✅ | Complete |
| P2-6 | P2 | WAF + SSL | — | ✅ | Complete |
| P2-7 | P2 | ECR registries + Dockerfiles | — | ✅ | Complete |
| P3-2 | P3 | Alembic migrations bootstrap | 🔴 Critical | ❌ | **BLK-001** — blocks P3-3, P3-4, P3-5 |
| P10-2 | P10 | Blue-Green ALB + auto-rollback | 🟡 Medium | ❌ | Co-owned with Team 10; Phase C |
| P10-5 | P10 | Cost monitoring dashboard | 🟡 Medium | ❌ | Co-owned with Team 10; Phase C |

**Team 1 Immediate Priority:** Merge P3-2 (Alembic bootstrap) — it is the single biggest unresolved blocker in the project.

---

### Team 2 — Lead: TBD

**Scope:** Unified Score, RAGAS, adversarial tests, golden dataset
**Current Active Phase:** P5

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P5-1 | P5 | Unified Score formula math | 🟠 High | ❌ | Starts after P4 complete |
| P5-2 | P5 | RAGAS metrics | 🟠 High | ❌ | Starts after P4 complete |
| P5-3 | P5 | Adversarial Q&A suite (10 questions) | 🟠 High | ❌ | Requires sealed fixture — no auto-generation |
| P10-1 | P10 | Golden dataset calibration | 🟡 Medium | ❌ | 11 docs, 150 queries; Weeks 5–7 |

**Team 2 Immediate Priority:** Assign team lead (currently TBD). Begin P5-1 in Phase A after P4-1 merges.

---

### Team 3 — Lead: TBD

**Scope:** Query Rewriter support, MLflow, outbound webhooks
**Current Active Phases:** P8-3, P9-3

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P8-2 | P8 | Improver Agent (support role) | 🟡 Medium | ❌ | Co-owned with Team 4 |
| P8-3 | P8 | MLflow experiment logging | 🟡 Medium | ❌ | Starts after P8-1 |
| P9-3 | P9 | Outbound webhook events (HMAC signing + retries) | 🟡 Medium | ❌ | Weeks 4 |

**Team 3 Immediate Priority:** Assign team lead (currently TBD). Start P8-3 in Phase B after P8-1 completes.

---

### Team 4 — LangGraph Lead: Dandothkar Manik Prabhu

**Scope:** LangGraph state machine, checkpointing, Diagnoser, Improver
**Current Active Phases:** P6, P8

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P6-1 | P6 | LangGraph structure + `GraphState` | 🟠 High | ❌ | **Must complete before P8 can start** |
| P6-2 | P6 | PostgreSQL-backed checkpointing | 🟠 High | ❌ | Depends on P6-1 |
| P6-3 | P6 | Explicit retry graph edges | 🟠 High | ❌ | Depends on P6-1 |
| P8-1 | P8 | Diagnoser Agent — 5-type classifier | 🟡 Medium | ❌ | Blocked by BLK-004 (P6-1 not merged) |
| P8-2 | P8 | Improver Agent | 🟡 Medium | ❌ | Blocked by BLK-004 (P6-1 not merged) |

**Team 4 Immediate Priority:** P6-1 `GraphState` lock. This is BLK-004 — it blocks both Diagnoser and Improver.

---

### Team 5 — Ingestion Lead: Vikash Kumar

**Scope:** Document ingestion, Unstructured/Docling, Builder agent, embeddings
**Current Active Phases:** P3-3, P3-5, P4-3

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P3-3 | P3 | Core SQL tables (pipelines, pipeline_runs, evaluations, deployments) | 🔴 Critical | ❌ | Blocked by BLK-001 (P3-2 not merged) |
| P3-5 | P3 | Document parser → Supabase Storage | 🔴 Critical | ❌ | Co-owned with Team 7; blocked by BLK-001 |
| P4-3 | P4 | Gemini Embedding 2 batch processor | 🟠 High | ❌ | Blocked by BLK-003 (PII Masking not active) |

**Team 5 Immediate Priority:** Prepare schema migration (P3-3) — can draft while waiting on P3-2. Begin document parser (P3-5) in parallel with Team 7.

---

### Team 6 — Vector DB Lead: Sohail Sheikh

**Scope:** Supabase Vector client, table isolation, chunking, hybrid search
**Current Active Phases:** P4-1, P4-2, P4-4

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P4-1 | P4 | Supabase Vector client wrapper + table isolation | 🔴 Critical | ❌ | Can start after P3-1 (already ✅) |
| P4-2 | P4 | Chunking adapters (Semantic, Hierarchical, Late) | 🔴 Critical | ❌ | Co-owned with Team 8; depends on P4-1 |
| P4-4 | P4 | Dense vector + BM25 hybrid search | 🟠 High | ❌ | Depends on P4-1 |

**Team 6 Immediate Priority:** P4-1 Supabase Vector client wrapper — can start now (P3-1 is ✅). Highest-value unblocked task for Team 6.

---

### Team 7 — PII/Parsing Lead: Santosh V

**Scope:** Custom PII Detection & Masking Functions, document stream sanitization
**Current Active Phase:** P3-6

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P3-5 | P3 | Document parser → Supabase Storage (support role) | 🔴 Critical | ❌ | Co-owned with Team 5; blocked by BLK-001 |
| P3-6 | P3 | Custom PII scanning on document streams | 🔴 Critical | ❌ | Blocked by P3-5; this is BLK-003 |

**Team 7 Immediate Priority:** P3-6 Custom PII Functions — resolving BLK-003 unblocks embeddings (P4-3) and all LLM calls. Work with Team 5 to complete P3-5 first.

---

### Team 8 — Reranking Lead: Gopinadh Bapatla

**Scope:** Hierarchical chunking, Cohere Rerank, Context Compressor
**Current Active Phases:** P4-2, P4-5

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P4-2 | P4 | Chunking adapters (Hierarchical portion) | 🔴 Critical | ❌ | Co-owned with Team 6; depends on P4-1 |
| P4-5 | P4 | Cohere Rerank API (fallback: BGE-Reranker) | 🟠 High | ❌ | Depends on P4-1 |

**Team 8 Immediate Priority:** Coordinate with Team 6 on P4-2. Hierarchical chunker is Team 8's core contribution to chunking adapters.

---

### Team 9 — Dashboard Lead: Saurabh Kumar

**Scope:** Next.js Dashboard, Configurator, agent maps, SendGrid, Twilio
**Current Active Phases:** P7-2, P7-3, P9-1, P9-2

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P7-1 | P7 | Next.js App Router dark shell | — | ✅ | Complete |
| P7-2 | P7 | Configurator sliding controls + chunk size panel | 🟠 High | ❌ | Waiting on P3 merge |
| P7-3 | P7 | Dashboard agent node maps + charts | 🟡 Medium | ❌ | Waiting on P6 complete |
| P9-1 | P9 | SendGrid approval notification | 🟡 Medium | ❌ | Waiting on P3 + P5-4 |
| P9-2 | P9 | Twilio WhatsApp notifications | 🟡 Medium | ❌ | Waiting on P3 + P5-4 |

**Team 9 Immediate Priority:** P7-2 Configurator — unblocked once P3 merges. Begin component-level work on slider UI in parallel.

---

### Team 10 — Platform Leads: Mahesh Kumar · Bhavesh Patel · Vikas Kumar

**Scope:** Platform coordination, audit log, deploy gate, Sentry, load test, observability
**Current Active Phases:** P3-4, P5-4, P10-2, P10-3, P10-4, P10-5

| Task ID | Phase | Task | Priority | Status | Notes |
|---------|-------|------|----------|--------|-------|
| P1-1 | P1 | Monorepo scaffold | — | ✅ | Complete |
| P1-2 | P1 | npm workspaces + Turborepo | — | ✅ | Complete |
| P1-4 | P1 | Dev setup scripts + `.env.example` | — | ✅ | Complete |
| P1-5 | P1 | Ruff + mypy + Prettier + pre-commit | — | ✅ | Complete |
| P1-6 | P1 | README quickstart | — | ✅ | Complete |
| P3-1 | P3 | FastAPI shell + health check | — | ✅ | Complete |
| P3-4 | P3 | `audit_log` INSERT ONLY table | 🔴 Critical | ❌ | Blocked by BLK-001 (P3-2 not merged) |
| P5-4 | P5 | Deploy eligibility gate | 🟠 High | ❌ | BLK-005 — gate not yet implemented |
| P10-2 | P10 | Blue-Green ALB + auto-rollback | 🟡 Medium | ❌ | Co-owned with Team 1; Weeks 5–7 |
| P10-3 | P10 | Sentry scrubbing + load test | 🟡 Medium | ❌ | Phase C |
| P10-4 | P10 | Prometheus metrics + Grafana dashboards + SNS alerting | 🟡 Medium | ❌ | Phase C |
| P10-5 | P10 | Cost monitoring dashboard | 🟡 Medium | ❌ | Co-owned with Team 1; Phase C |

**Team 10 Immediate Priority:** Unblock P3-4 by tracking P3-2 (BLK-001 with Team 1). Prepare P5-4 gate implementation (BLK-005).

---

## Section 3 — Cross-Team Dependency Matrix

Shows which teams are **waiting on** or **blocking** other teams.

| Team | Blocks | Blocked By | Notes |
|------|--------|------------|-------|
| Team 1 | Team 5, Team 10 (P3-3, P3-4 via BLK-001) | — | P3-2 Alembic is the most critical open item |
| Team 2 | Team 10 (P5-4 inputs) | Team 5, Team 6, Team 8 (need P4 complete) | No lead assigned yet |
| Team 3 | — | Team 4 (need P8-1 before P8-3), Team 1 (need P3 before P9-3) | No lead assigned yet |
| Team 4 | Team 3, Team 9 (via P6 → P7-3, P9) | Team 2 (need P5 before P6) | `GraphState` lock is BLK-004 |
| Team 5 | Team 6 (P4-3 embeddings need P3-6 done) | Team 1 (BLK-001), Team 7 (need P3-5 before P3-6) | |
| Team 6 | Team 5, Team 8 (P4-2 co-dep) | Team 5/Team 7 (need P3 to unblock P4-3, P4-4) | P4-1 is unblocked right now |
| Team 7 | Team 5, Team 6, Team 4 (PII gate before any LLM call) | Team 5 (need P3-5 before P3-6) | Resolves BLK-003 |
| Team 8 | Team 6 (P4-2 co-dep) | Team 6 (need P4-1 first) | |
| Team 9 | — | Team 1/Team 5/Team 7 (need P3), Team 4 (need P6 for P7-3) | P7-2 ready once P3 merges |
| Team 10 | All teams (deploy gate P5-4) | Team 1 (BLK-001 for P3-4), Team 2 (P5-1/P5-2/P5-3 for P5-4) | |

---

## Section 4 — Task Ownership Heatmap

Number of tasks owned (or co-owned) per team across all phases:

| Team | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 | Total |
|------|----|----|----|----|----|----|----|----|----|----|-------|
| Team 1 | 1 | 7 | 1 | — | — | — | — | — | — | 2 | **11** |
| Team 2 | — | — | — | — | 3 | — | — | — | — | 1 | **4** |
| Team 3 | — | — | — | — | — | — | — | 2 | 1 | — | **3** |
| Team 4 | — | — | — | — | — | 3 | — | 2 | — | — | **5** |
| Team 5 | — | — | 2 | 1 | — | — | — | — | — | — | **3** |
| Team 6 | — | — | — | 3 | — | — | — | — | — | — | **3** |
| Team 7 | — | — | 2 | — | — | — | — | — | — | — | **2** |
| Team 8 | — | — | — | 2 | — | — | — | — | — | — | **2** |
| Team 9 | — | — | — | — | — | — | 3 | — | 2 | — | **5** |
| Team 10 | 5 | — | 2 | — | 1 | — | — | — | — | 4 | **12** |

> Co-owned tasks (e.g., P3-5 = Team 5 + Team 7) counted once per team.

---

## Section 5 — API Contract Ownership

Which team implements each of the 14 REST endpoints:

| Endpoint | Method | Phase | Implementing Team | OpenAPI Spec |
|----------|--------|-------|-------------------|--------------|
| `/api/v1/configurator` | POST | P7-2 | Team 9 | `specs/api/configurator.openapi.yaml` |
| `/api/v1/ingest` | POST | P3-5 | Team 5 + Team 7 | `specs/api/ingest.openapi.yaml` |
| `/api/v1/pipelines` | POST | P3-3 | Team 5 | `specs/api/pipelines.openapi.yaml` |
| `/api/v1/evaluate` | POST | P5-1 | Team 2 | `specs/api/evaluation.openapi.yaml` |
| `/api/v1/score/{run_id}` | GET | P5-1 | Team 2 | `specs/api/evaluation.openapi.yaml` |
| `/api/v1/diagnose` | POST | P8-1 | Team 4 | `specs/api/diagnoser.openapi.yaml` |
| `/api/v1/improve` | POST | P8-2 | Team 4 + Team 3 | `specs/api/improver.openapi.yaml` |
| `/api/v1/approve` | POST | P5-4 | Team 10 | `specs/api/approval.openapi.yaml` |
| `/api/v1/deploy/{run_id}` | POST | P10-2 | Team 1 + Team 10 | `specs/api/deployer.openapi.yaml` |
| `/api/v1/deploy/rollback` | POST | P10-2 | Team 1 + Team 10 | `specs/api/deployer.openapi.yaml` |
| `/api/v1/query` | GET | P4-4 | Team 6 | `specs/api/query.openapi.yaml` |
| `/api/v1/experiments` | GET | P8-3 | Team 3 | `specs/api/experiments.openapi.yaml` |
| `/api/v1/audit-log` | GET | P3-4 | Team 10 | `specs/api/audit.openapi.yaml` |
| `/api/v1/jobs/{job_id}` | GET | P6-1 | Team 4 | `specs/api/jobs.openapi.yaml` |

---

## Section 6 — Active Blockers

| Blocker ID | Description | Impacted Tasks | Severity | Owner | Status |
|------------|-------------|----------------|----------|-------|--------|
| BLK-001 | P3-2 Alembic bootstrap not merged | P3-3, P3-4, P3-5 | 🔴 Critical | Ashish Singh (Team 1) | ❌ Open |
| BLK-002 | P3 not fully merged | P4-3, P4-4, P4-5, P5, P6, P8 | 🔴 Critical | Mahesh Kumar (Team 10) | ❌ Open |
| BLK-003 | P3-6 PII Masking not active | P4-3 embeddings, any LLM call, P6-2 checkpointing | 🔴 Critical | Santosh V (Team 7) | ❌ Open |
| BLK-004 | P6-1 `GraphState` schema not locked | P8-1, P8-2 (Diagnoser + Improver) | 🟠 High | Dandothkar Manik Prabhu (Team 4) | ❌ Open |
| BLK-005 | P5-4 deploy gate not implemented | P10-2 Blue-Green promotion | 🟠 High | Mahesh Kumar (Team 10) | ❌ Open |

**Resolution order:** BLK-001 → BLK-002 → BLK-003 → BLK-004 → BLK-005. Each resolves a downstream chain.

---

## Section 7 — Phase-by-Phase Execution Summary

| Phase Sequence | Active Teams | Tasks | Key Deliverables | Critical Gate |
|---|---|---|---|---|
| **Pre-Execution** (Complete) | 1, 10 | P1, P2, P3-1, P7-1 | Monorepo, Terraform, Docker Compose (7-service stack + Prometheus/Grafana), FastAPI shell, Next.js dark shell | All ✅ |
| **Phase A — P3 + Early P4** | 1, 5, 6, 7, 8, 10 | P3 + P4-1/P4-2 (parallel) | Alembic (BLK-001 resolution), core schemas, audit log, Custom PII Functions, parsers; Supabase Vector client + chunking start | P3-2 must merge — blocks everything |
| **Phase A — P4 + P5** | 2, 5, 6, 8, 9, 10 | P4 (complete) + P5 | Embeddings, hybrid search, reranking; Unified Score + RAGAS + Adversarial gate; Configurator start | P5-4 gate — BLK-005 resolution |
| **Phase B — P6 + P8** | 3, 4 | P6 + P8 | LangGraph state machine + checkpointing; Diagnoser + Improver; MLflow logging | P6-1 `GraphState` lock — BLK-004 resolution |
| **Phase B — P7 + P9** | 3, 9 | P7 + P9 | Full dashboard + charts; SendGrid, Twilio, outbound webhooks | Dashboard connected to live evaluation data |
| **Phase C — P10** | 1, 2, 10 | P10 | Golden dataset calibration; Blue-Green ALB; Sentry scrubbing; 1,000-concurrent load test; production launch | Unified Score >= 0.85 on full golden dataset |

---

## Section 8 — Security Review Gates (Pre-`testing` Promotion)

All 6 gates must be ✅ before Mahesh / Bhavesh approve `testing` → `main` promotion:

| Gate | Owner | Status |
|------|-------|--------|
| Threat model complete (STRIDE, all 14 endpoints) | Team 10 | ❌ |
| IAM least privilege (no wildcard `*` permissions) | Team 1 | ❌ |
| Dependency vulnerability scan (`pip audit` + `npm audit`, zero critical CVEs) | Team 10 | ❌ |
| Container image scan (ECR, zero critical CVEs) | Team 1 | ❌ |
| Secrets rotation validated (AWS Secrets Manager post-staging) | Team 1 | ❌ |
| PII audit confirmed (Sentry traces scrubbed; no PII in CloudWatch logs or Sentry) | Team 10 | ❌ |

---

> **Governance reminder:** This file is derived from TASKS.md. When task status changes, update TASKS.md first — this file reflects it. For engineering rules, read CLAUDE.md. For phase strategy, read PLAN.md. For sprint blockers, see Section 6 above.
