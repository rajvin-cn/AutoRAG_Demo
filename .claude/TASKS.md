# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 29-May-2026 (IST)

---

# TASKS.md — AutoRAG Architect

Canonical **execution board** for AutoRAG Architect. Tracks task ownership, sprint progress, blockers, and delivery state.

**Authority Order:** `CLAUDE.md` → `PLAN.md` → `TASKS.md` → `MEMORY.md`

> Engineering rules → [CLAUDE.md](CLAUDE.md) | Phase strategy → [PLAN.md](PLAN.md) | Daily workflow → [docs/engineering-workflow.md](docs/engineering-workflow.md)

---

## 1. Execution Quick Reference

### Priority

| Icon        | Meaning                                          | Sequencing |
| ----------- | ------------------------------------------------ | ---------- |
| 🔴 Critical | Start immediately — unblocks all downstream work | First |
| 🟠 High     | Start after P3 merges                            | After Phase A-early |
| 🟡 Medium   | After P5 + P6 complete                           | After Phase B |

### Status

| Icon         | Meaning                      |
| ------------ | ---------------------------- |
| ✅ Completed | Merged into `development`    |
| ❌ Pending   | Not yet started              |
| 🚧 Blocked   | Waiting on listed dependency |

### Complexity

| Size | Effort                                       |
| ---- | -------------------------------------------- |
| S    | 1–2 pts — single file, straightforward       |
| M    | 3–5 pts — multiple files, some integration   |
| L    | 5–8 pts — cross-layer, coordination required |
| XL   | 8–13 pts — multi-team, high complexity       |

> Merge requirements → [docs/engineering-workflow.md §4](docs/engineering-workflow.md) | System constraints → [CLAUDE.md §10](CLAUDE.md)

### Non-Functional Requirements (NFR) Matrix

| Category                    | Target                                              | Verification Gate                  | Owner            |
| --------------------------- | --------------------------------------------------- | ---------------------------------- | ---------------- |
| API p95 latency             | `< 300ms` query routing; `< 3s` full pipeline query | Load test — P10-3                  | Team 1 + Team 10 |
| First streamed chunk        | `< 200ms`                                           | Smoke test — P10-2                 | Team 1           |
| Concurrent workflows        | 1,000 simultaneous                                  | Load test — P10-3                  | Team 10          |
| Deployment uptime           | `99.5%` Phase 1; `99.9%` post-GA                    | ALB health check                   | Team 1           |
| Retrieval Recall@5          | `>= 0.85`                                           | Evaluation gate — P5-4             | Team 2           |
| Faithfulness                | `>= 0.80`; hard block `< 0.5`                       | Evaluation gate — P5-4             | Team 2           |
| Unified Score               | `>= 0.85` deploy eligible                           | Evaluation gate — P5-4             | Team 10          |
| Adversarial pass rate       | `100%` (zero hallucinations tolerated)              | Adversarial suite — P5-3           | Team 2           |
| MTTR                        | `< 15 min`                                          | Rollback test — P10-2              | Team 1 + Team 10 |
| Pipeline build time         | `< 5 min` per 1,000 docs                            | Embedding benchmark — P4-3         | Team 5           |
| Embedding queue delay       | `< 30s` from ingest to indexed                      | Redis queue depth monitor — P10-4  | Team 5           |
| LangGraph checkpoint resume | `> 99%` successful resume after node failure        | Checkpoint resume test — P6-2      | Team 4           |
| Webhook delivery success    | `> 95%` on first attempt; `> 99%` after 3 retries   | Webhook delivery test — P9-3       | Team 3           |

### Cost Governance

| Metric                      | Budget Ceiling                  | Alert Mechanism                   | Owner   |
| --------------------------- | ------------------------------- | --------------------------------- | ------- |
| Cost per query (LLM tokens) | TBD — set at Week 5 calibration | `cost.threshold_exceeded` webhook | Team 10 |
| Gemini Embedding spend/day  | TBD — set at Week 2 benchmark   | AWS Budgets + CloudWatch alarm    | Team 5  |
| Cohere rerank spend/day     | TBD — set at Week 2 benchmark   | AWS Budgets + CloudWatch alarm    | Team 8  |
| AWS monthly infrastructure  | TBD — agreed Mahesh / Bhavesh   | AWS Budgets email alert           | Team 1  |
| LLM tokens per pipeline run | TBD — profiled at Week 3        | Per-run cost logged in MLflow     | Team 3  |

> Cost ceilings are finalized at Week 2 embedding benchmark and Week 5 golden dataset calibration. All overruns dispatch `cost.threshold_exceeded` webhook. See [MEMORY.md §7](MEMORY.md) for the frozen webhook event name.

---

## 2. API Contract Index

Maps every REST endpoint to its OpenAPI specification file. Frontend and backend teams must keep implementations synchronized with these files — mismatches are caught at PR review stage.

> Full spec directory: `specs/api/` | API conventions → [rules/api-conventions.md](rules/api-conventions.md)

| Endpoint                  | Method | OpenAPI Spec                          | Phase |
| ------------------------- | ------ | ------------------------------------- | ----- |
| `/api/v1/configurator`    | POST   | `specs/api/configurator.openapi.yaml` | P7-2  |
| `/api/v1/ingest`          | POST   | `specs/api/ingest.openapi.yaml`       | P3-5  |
| `/api/v1/pipelines`       | POST   | `specs/api/pipelines.openapi.yaml`    | P3-3  |
| `/api/v1/evaluate`        | POST   | `specs/api/evaluation.openapi.yaml`   | P5-1  |
| `/api/v1/score/{run_id}`  | GET    | `specs/api/evaluation.openapi.yaml`   | P5-1  |
| `/api/v1/diagnose`        | POST   | `specs/api/diagnoser.openapi.yaml`    | P8-1  |
| `/api/v1/improve`         | POST   | `specs/api/improver.openapi.yaml`     | P8-2  |
| `/api/v1/approve`         | POST   | `specs/api/approval.openapi.yaml`     | P5-4  |
| `/api/v1/deploy/{run_id}` | POST   | `specs/api/deployer.openapi.yaml`     | P10-2 |
| `/api/v1/deploy/rollback` | POST   | `specs/api/deployer.openapi.yaml`     | P10-2 |
| `/api/v1/query`           | GET    | `specs/api/query.openapi.yaml`        | P4-4  |
| `/api/v1/experiments`     | GET    | `specs/api/experiments.openapi.yaml`  | P8-3  |
| `/api/v1/audit-log`       | GET    | `specs/api/audit.openapi.yaml`        | P3-4  |
| `/api/v1/jobs/{job_id}`   | GET    | `specs/api/jobs.openapi.yaml`         | P6-1  |

> Each spec must be present and validated before the implementing phase PR is merged. Use `make lint` to verify OpenAPI syntax.

---

## 3. Phase Execution Tracker

### Phase P1 — Monorepo Root, Local Stack & Quality Baseline ✅

> All tasks completed. No acceptance criteria needed.

| Task ID | Task                                         | Team    | Lead         | Sprint | Priority | Branch                         | Dependencies | Deliverables                                            | Risk if Delayed                    | Complexity | Status |
| ------- | -------------------------------------------- | ------- | ------------ | ------ | -------- | ------------------------------ | ------------ | ------------------------------------------------------- | ---------------------------------- | ---------- | ------ |
| P1-1    | Monorepo directories scaffold                | Team 10 | Mahesh Kumar | Week 0 | —        | `feature/monorepo-root`        | —            | Directory tree, `.gitignore`                            | Blocks all downstream work         | S          | ✅     |
| P1-2    | npm workspaces + Turborepo baseline          | Team 10 | Mahesh Kumar | Week 0 | —        | `feature/workspace-turborepo`  | P1-1         | `package.json` (workspaces), `turbo.json`               | Blocks frontend + extension builds | S          | ✅     |
| P1-3    | Docker Compose (PostgreSQL + Redis (local dev stack)) | Team 1  | Ashish Singh | Week 0 | —        | `feature/docker-compose-local` | P1-1         | `docker-compose.yml`, container health                  | Blocks all local dev               | M          | ✅     |
| P1-4    | Dev setup scripts + `.env.example`           | Team 10 | Mahesh Kumar | Week 0 | —        | `feature/dev-setup-scripts`    | P1-1         | `dev-setup.ps1`, `dev-setup.sh`, `.env.example`         | Slows onboarding                   | S          | ✅     |
| P1-5    | Ruff + mypy + Prettier + pre-commit          | Team 10 | Mahesh Kumar | Week 0 | —        | `feature/editor-lint-baseline` | P1-1         | `.pre-commit-config.yaml`, `pyproject.toml` lint config | Breaks CI lint gates               | S          | ✅     |
| P1-6    | README quickstart                            | Team 10 | Mahesh Kumar | Week 0 | —        | `feature/readme-quickstart`    | P1-1         | `README.md`                                             | Slows onboarding                   | S          | ✅     |

---

### Phase P2 — Terraform Boilerplate & AWS Infrastructure ✅

> All tasks completed. No acceptance criteria needed.

| Task ID | Task                                                | Team   | Lead         | Sprint | Priority | Branch                                 | Dependencies | Deliverables                                 | Risk if Delayed                     | Complexity | Status |
| ------- | --------------------------------------------------- | ------ | ------------ | ------ | -------- | -------------------------------------- | ------------ | -------------------------------------------- | ----------------------------------- | ---------- | ------ |
| P2-1    | Terraform modules layout, `versions.tf`, env tfvars | Team 1 | Ashish Singh | Week 0 | —        | `feature/infra-terraform-skeleton`     | P1           | `infra/modules/`, `infra/envs/`              | Blocks all cloud infra              | M          | ✅     |
| P2-2    | S3 remote state + DynamoDB locks                    | Team 1 | Ashish Singh | Week 0 | —        | `feature/infra-terraform-remote-state` | P2-1         | `backend.tf`, DynamoDB table                 | Blocks team collaboration on TF     | S          | ✅     |
| P2-3    | VPC, ECS clusters, ECR, Secrets Manager, ALB, IAM roles          | Team 1 | Ashish Singh | Week 0 | —        | `feature/infra-terraform-core`         | P2-2         | VPC resources, ECS/ECR/ALB resources, IAM policies    | Blocks all AWS service provisioning | XL         | ✅     |
| P2-4    | ElastiCache Redis (task queue + checkpoint cache)   | Team 1 | Ashish Singh | Week 0 | —        | `feature/infra-terraform-messaging`    | P2-3         | Redis endpoint, connection string            | Blocks LangGraph workers            | M          | ✅     |
| P2-5    | ECS Fargate cluster, task definitions, ALB rules    | Team 1 | Ashish Singh | Week 0 | —        | `feature/infra-terraform-ecs-fargate`  | P2-4         | ECS cluster, task def ARNs, ALB              | Blocks backend deployment           | L          | ✅     |
| P2-6    | WAF attachment + SSL setup                          | Team 1 | Ashish Singh | Week 0 | —        | `feature/infra-terraform-edge`         | P2-5         | WAF ACL, ACM cert                            | Blocks production traffic           | M          | ✅     |
| P2-7    | ECR registries + Dockerfiles (backend + frontend)   | Team 1 | Ashish Singh | Week 0 | —        | `feature/ci-ecr-dockerfiles`           | P2-3         | ECR repos, `Dockerfile` (backend + frontend) | Blocks CI/CD image push             | M          | ✅     |

---

### Phase P3 — Backend API, Database & Core Schemas

> **🔴 Critical path.** Unblocks P4, P5, P6, P7, P8, P9.

| Task ID | Task                                                                        | Team            | Lead                     | Sprint | Priority    | Branch                              | Dependencies | Deliverables                                                   | Risk if Delayed                               | Complexity | Status |
| ------- | --------------------------------------------------------------------------- | --------------- | ------------------------ | ------ | ----------- | ----------------------------------- | ------------ | -------------------------------------------------------------- | --------------------------------------------- | ---------- | ------ |
| P3-1    | FastAPI shell, health check, OpenAPI stub, CORS                             | Team 10         | Mahesh Kumar             | Week 0 | —           | `feature/backend-fastapi-shell`     | P1, P2       | `main.py`, `/health` endpoint, CORS config                     | Blocks all backend work                       | M          | ✅     |
| P3-2    | Alembic migrations connectivity bootstrap                                   | Team 1          | Ashish Singh             | Week 1 | 🔴 Critical | `feature/backend-alembic-bootstrap` | P3-1         | `alembic.ini`, `env.py`, initial migration, DB connection test | Blocks all schema creation (P3-3, P3-4, P3-5) | M          | ❌     |
| P3-3    | Core SQL tables: `pipelines`, `pipeline_runs`, `evaluations`, `deployments` | Team 5          | Vikash Kumar             | Week 1 | 🔴 Critical | `feature/backend-core-schema`       | P3-2         | Alembic migration, SQLAlchemy models, Pydantic schemas         | Blocks API endpoints and evaluations          | L          | ❌     |
| P3-4    | `audit_log` table — INSERT ONLY constraint                                  | Team 10         | Mahesh Kumar             | Week 1 | 🔴 Critical | `feature/backend-immutable-audit`   | P3-2         | Alembic migration, DB-level trigger, INSERT-only test          | Breaks compliance and audit traceability      | M          | ❌     |
| P3-5    | Document parser (Unstructured / Docling) → S3                               | Team 5 + Team 7 | Vikash Kumar + Santosh V | Week 1 | 🔴 Critical | `feature/ingest-document-parsers`   | P3-3         | Parser service, S3 upload, integration test                    | Blocks all ingestion + retrieval work         | L          | ❌     |
| P3-6    | Custom PII Detection & Masking on document streams                         | Team 7          | Santosh V                | Week 1 | 🔴 Critical | `feature/ingest-pii-masking`        | P3-5         | Custom PII pipeline, mask types config, scan test                | Blocks embeddings, LLM calls, checkpointing   | L          | ❌     |

#### Acceptance Criteria — P3

**P3-2 (Alembic bootstrap)**

- `alembic upgrade head` completes without error on clean DB
- `alembic downgrade base` rolls back cleanly
- DB connection test verifies PostgreSQL reachability from container
- `env.py` reads `DATABASE_URL` from environment — no hardcoded strings

**P3-3 (Core SQL tables)**

- All 4 tables created with UUID v7 primary keys
- `organization_id` index present on all tables
- Timestamps use `TIMESTAMP WITH TIME ZONE` (UTC)
- SQLAlchemy models and Pydantic request/response schemas aligned

**P3-4 (audit_log INSERT ONLY)**

- DB-level trigger or RLS policy prevents UPDATE/DELETE
- Integration test confirms INSERT succeeds and DELETE raises error
- `request_id` (UUID v7) and `X-Trace-ID` fields present in schema

**P3-5 (Document parsers)**

- PDF, DOCX, and plain text documents parse successfully
- Parsed chunks stored in S3 `autorag-{env}-ingestion-docs` bucket
- Integration test verifies S3 upload with correct object key format
- Parser fails gracefully on corrupt or unsupported file types

**P3-6 (Custom PII masking)**

- SSN, credit card numbers, and API key patterns masked in output
- Ingestion auto-pauses if unmasked PII detected post-scan
- Custom PII scrub verified before any data reaches Supabase Vector (pgvector) or LangGraph state
- Unit test confirms mask patterns for all 3 PII entity types

---

### Phase P4 — Vector DB & Retrieval Architecture

> Depends on P3. P4-1 and P4-2 can start in parallel with P3 after P3-1 completes.

| Task ID | Task                                            | Team            | Lead                             | Sprint   | Priority    | Branch                               | Dependencies | Deliverables                                              | Risk if Delayed                                | Complexity | Status |
| ------- | ----------------------------------------------- | --------------- | -------------------------------- | -------- | ----------- | ------------------------------------ | ------------ | --------------------------------------------------------- | ---------------------------------------------- | ---------- | ------ |
| P4-1    | Supabase Vector client wrapper + table isolation    | Team 6          | Sohail Sheikh                    | Week 1\* | 🔴 Critical | `feature/supabase-vector-client`      | P3-1         | Supabase Vector client service, table factory, isolation test | Blocks all retrieval and embedding work        | M          | ❌     |
| P4-2    | Chunking adapters: Semantic, Hierarchical, Late | Team 6 + Team 8 | Sohail Sheikh + Gopinadh Bapatla | Week 1\* | 🔴 Critical | `feature/indexing-chunking-adapters` | P4-1         | 3 chunking strategy classes, unit tests, benchmark        | Blocks indexing and eval                       | L          | ❌     |
| P4-3    | Gemini Embedding 2 batch embeddings  | Team 5          | Vikash Kumar                     | Week 2   | 🟠 High     | `feature/indexing-embeddings`        | P4-1, P3-6   | Embedding service, batch processor, latency benchmark     | Blocks vector indexing and retrieval           | M          | ❌     |
| P4-4    | Dense vector + BM25 keyword hybrid search       | Team 6          | Sohail Sheikh                    | Week 2   | 🟠 High     | `feature/indexing-hybrid-search`     | P4-1         | Hybrid fusion service, BM25 fallback, recall benchmark    | Blocks evaluator and retrieval quality metrics | L          | ❌     |
| P4-5    | Cohere Rerank API (fallback: BGE-Reranker)      | Team 8          | Gopinadh Bapatla                 | Week 2   | 🟠 High     | `feature/indexing-cohere-rerank`     | P4-1         | Reranker service, fallback logic, integration test        | Degrades retrieval quality without reranking   | M          | ❌     |

#### Acceptance Criteria — P4

**P4-1 (Supabase Vector (pgvector) client)**

- Collection created with naming `autorag_{pipeline_id}_{version}`
- HNSW config: `m=16, ef_construct=200, ef_search=128`, Cosine metric
- Payload fields `chunk_id`, `source_doc_id`, `page_number`, `chunk_strategy`, `source_uri` all indexed
- Integration test verifies collection creation and isolation (two collections do not share data)

**P4-2 (Chunking adapters)**

- Semantic chunker produces variable-length chunks respecting sentence boundaries
- Hierarchical chunker produces 1024-token parent + 128-token child pairs
- Late chunker defers chunking to query time correctly
- Unit tests validate chunk size bounds and overlap for each strategy

**P4-3 (Embeddings)**

- Batch size 64 default; configurable via environment
- 768-dimensional vectors verified on sample documents (Gemini Embedding 2 spec)
- Embedding latency benchmark recorded and documented
- Fails fast and logs error if Gemini API rate limit hit; does not silently drop chunks

**P4-4 (Hybrid search)**

- Hybrid score fusion (dense + BM25) implemented and tested
- BM25 fallback activates when dense recall drops below threshold
- Retrieval Recall@5 >= 0.85 on golden dataset sample
- Supabase Vector row filters verified working on `chunk_strategy` field

**P4-5 (Cohere Rerank)**

- Top-20 candidates passed to Cohere; reranked top-K returned
- Local BGE-Reranker activates automatically if Cohere API unavailable
- Integration test covers both primary and fallback paths
- Reranker output verified to improve MRR vs. pre-rerank baseline

---

### Phase P5 — 3-Layer Evaluation Stack

> Depends on P4. Enables deployment quality gate.

| Task ID | Task                                              | Team    | Lead         | Sprint | Priority | Branch                                 | Dependencies     | Deliverables                                           | Risk if Delayed                                  | Complexity | Status |
| ------- | ------------------------------------------------- | ------- | ------------ | ------ | -------- | -------------------------------------- | ---------------- | ------------------------------------------------------ | ------------------------------------------------ | ---------- | ------ |
| P5-1    | Unified Score formula math                        | Team 2  | TBD          | Week 2 | 🟠 High  | `feature/evaluation-unified-score`     | P4               | Evaluator service, score computation, unit tests       | Blocks deployment gate and all quality decisions | M          | ❌     |
| P5-2    | RAGAS metrics (Faithfulness, Precision, Recall)   | Team 2  | TBD          | Week 2 | 🟠 High  | `feature/evaluation-ragas-metrics`     | P4               | RAGAS integration, per-metric scores, integration test | Blocks component-level diagnostics               | L          | ❌     |
| P5-3    | Adversarial unanswerable Q&A suite (10 questions) | Team 2  | TBD          | Week 2 | 🟠 High  | `feature/evaluation-adversarial-tests` | P5-1             | Adversarial test dataset, runner, hard-block logic     | Hallucinations reach production without this     | M          | ❌     |
| P5-4    | Deploy eligibility gate (`Unified Score >= 0.85`) | Team 10 | Mahesh Kumar | Week 2 | 🟠 High  | `feature/evaluation-deploy-gate`       | P5-1, P5-2, P5-3 | Gate service, HITL notification trigger, gate tests    | Unsafe pipelines deploy without this             | L          | ❌     |

#### Acceptance Criteria — P5

**P5-1 (Unified Score)**

- Formula `(0.25R + 0.35Q + 0.25F − 0.10L − 0.05C)` implemented and unit tested
- Score written to `evaluations` table per run with full component breakdown
- `POST /api/v1/evaluate` returns score + all component values

**P5-2 (RAGAS)**

- Context Precision, Context Recall, Faithfulness, Answer Relevancy all computed
- Results stored alongside Unified Score in `evaluations` table
- Integration test runs RAGAS on sample golden dataset query

**P5-3 (Adversarial tests)**

- 10-question set loaded from sealed fixture file (not auto-generated)
- Any fabricated answer triggers immediate hard block (no partial credit)
- Test runner returns pass/fail per question + overall result

**P5-4 (Deploy gate)**

- `>= 0.85` → auto deploy eligible flag set in `pipeline_runs`
- `0.70–0.84` → SendGrid + Twilio approval notification dispatched
- `< 0.70` → hard block; Diagnoser triggered automatically
- `Faithfulness < 0.5` → hard block regardless of total score
- Gate cannot be bypassed by any API parameter

---

### Phase P6 — LangGraph Orchestration & Checkpointing

> Depends on P3–P5. `GraphState` schema must be locked before P8 begins.

| Task ID | Task                                                    | Team   | Lead                    | Sprint | Priority | Branch                               | Dependencies | Deliverables                                               | Risk if Delayed                               | Complexity | Status |
| ------- | ------------------------------------------------------- | ------ | ----------------------- | ------ | -------- | ------------------------------------ | ------------ | ---------------------------------------------------------- | --------------------------------------------- | ---------- | ------ |
| P6-1    | LangGraph project structure + Pydantic `GraphState`     | Team 4 | Dandothkar Manik Prabhu | Week 3 | 🟠 High  | `feature/agents-langgraph-runtime`   | P5           | `core/state.py` (authoritative), `core/workflow.py`, node stubs | Blocks all agent implementation and P8   | L          | 🟡     |
| P6-2    | PostgreSQL-backed graph checkpointing (`PostgresSaver`) | Team 4 | Dandothkar Manik Prabhu | Week 3 | 🟠 High  | `feature/agents-graph-checkpointing` | P6-1         | `checkpoints` table, `PostgresSaver` config, resume test   | Mid-run failures lose all state without this  | L          | ❌     |
| P6-3    | Explicit retry graph edges (no inline loops)            | Team 4 | Dandothkar Manik Prabhu | Week 3 | 🟠 High  | `feature/agents-explicit-retries`    | P6-1         | Retry edge definitions in `workflow.py`, state reset logic | State corruption on node failure without this | M          | ❌     |

#### Acceptance Criteria — P6

**P6-1 (LangGraph structure)**

- [x] `GraphState` TypedDict schema created in `app/core/state.py` — 45 fields covering all 9 agents (29-May-2026 (IST))
- [x] `app/core/workflow.py` — 9-node skeleton with conditional edge routing (`_route_after_evaluator`, `_route_after_observer`, `_route_after_improver`) (29-May-2026 (IST))
- [x] `app/graph/state.py` converted to re-export shim — all existing imports still work
- [ ] All 9 agent nodes implemented as `async def` functions in `app/graph/nodes/` (stub → real)
- [ ] `PostgresSaver` wired to compiled graph (P6-2 dependency)
- [ ] PII fields stripped from state before any checkpoint write

**P6-2 (Checkpointing)**

- `checkpoints` table created via Alembic migration
- `PostgresSaver` configured and tested on mid-run interruption
- Resume-from-checkpoint test: kill process mid-graph, restart, verify correct node resumption
- Checkpoint write does not include raw PII fields

**P6-3 (Explicit retries)**

- All retry logic modeled as graph edges — zero `try/except` retry loops inside nodes
- State reset fields defined per node for clean retry entry
- Integration test verifies retry edge fires correctly on node failure

---

### Phase P7 — Next.js Frontend Dashboard

> P7-1 completed. P7-2 starts after P3; P7-3 starts after P6.

| Task ID | Task                                             | Team   | Lead          | Sprint | Priority  | Branch                          | Dependencies | Deliverables                                                                | Risk if Delayed                                | Complexity | Status |
| ------- | ------------------------------------------------ | ------ | ------------- | ------ | --------- | ------------------------------- | ------------ | --------------------------------------------------------------------------- | ---------------------------------------------- | ---------- | ------ |
| P7-1    | Next.js App Router dark shell + API fetch layout | Team 9 | Saurabh Kumar | Week 0 | —         | `feature/frontend-nextjs-shell` | P1           | `app/layout.tsx`, dark theme config, API client setup                       | Blocks all UI work                             | M          | ✅     |
| P7-2    | Configurator sliding controls + chunk size panel | Team 9 | Saurabh Kumar | Week 2 | 🟠 High   | `feature/frontend-configurator` | P3           | `/configurator` page, slider components, `POST /api/v1/configurator` wiring | Blocks pipeline configuration UX               | L          | ❌     |
| P7-3    | Dashboard agent node maps + latency/cost charts  | Team 9 | Saurabh Kumar | Week 4 | 🟡 Medium | `feature/frontend-dashboard`    | P6           | `/dashboard` page, `AgentNode` status cards, Unified Score sparklines       | Operators cannot observe pipeline without this | L          | ❌     |

#### Acceptance Criteria — P7

**P7-2 (Configurator)**

- 6-step wizard renders and submits to `POST /api/v1/configurator`
- Unified Score weight sliders update values within valid bounds
- Chunk size drag-and-drop panel sends correct config payload
- Loading, error, and empty states explicitly handled

**P7-3 (Dashboard)**

- All 9 agent node states (idle / running / done / error) render correctly
- Unified Score sparkline updates in real time via polling or WebSocket
- Latency histogram and cost chart render with actual evaluation data
- Responsive on tablet (768px) and desktop (1280px) breakpoints

---

### Phase P8 — Closed-Loop Optimization (Diagnoser & Improver)

> Depends on P6. **`GraphState` schema must be locked (P6-1 merged) before starting.**

| Task ID | Task                                               | Team            | Lead                    | Sprint | Priority  | Branch                            | Dependencies | Deliverables                                              | Risk if Delayed                         | Complexity | Status |
| ------- | -------------------------------------------------- | --------------- | ----------------------- | ------ | --------- | --------------------------------- | ------------ | --------------------------------------------------------- | --------------------------------------- | ---------- | ------ |
| P8-1    | Diagnoser Agent — 5-type failure classification    | Team 4          | Dandothkar Manik Prabhu | Week 3 | 🟡 Medium | `feature/agents-diagnoser-loop`   | P6           | Diagnoser node, 5-class classifier, classification test   | System cannot self-diagnose failures    | L          | ❌     |
| P8-2    | Improver Agent — hyperparameter variant generation | Team 4 + Team 3 | Dandothkar Manik Prabhu | Week 3 | 🟡 Medium | `feature/agents-improver-loop`    | P6           | Improver node, variant generator, variant scoring         | System cannot self-improve without this | L          | ❌     |
| P8-3    | MLflow experiment parameter + score logging        | Team 3          | TBD                     | Week 3 | 🟡 Medium | `feature/agents-mlflow-telemetry` | P8-1         | MLflow run logging, `GET /api/v1/experiments` data source | No experiment traceability              | M          | ❌     |

#### Acceptance Criteria — P8

**P8-1 (Diagnoser)**

- Classifies failures into exactly 5 types: `Retrieval Miss`, `Context Overflow`, `Hallucination`, `Answer Incompleteness`, `Latency Spike`
- Classification accuracy >= 90% on labeled test set
- Failure type written to `pipeline_runs` table

**P8-2 (Improver)**

- Generates at least 3 hyperparameter variants per diagnosis (chunk size, overlap, k-value)
- Each variant scored via evaluator before recommendation
- MLflow logs variant parameters and resulting Unified Score

**P8-3 (MLflow)**

- Every evaluation run creates a corresponding MLflow experiment run
- Parameters logged: chunk strategy, chunk size, overlap, k-value, model version
- `GET /api/v1/experiments` returns score deltas vs. baseline

---

### Phase P9 — Third-Party Integrations & Webhooks

> Depends on P3 and P8.

| Task ID | Task                                             | Team   | Lead          | Sprint | Priority  | Branch                                   | Dependencies | Deliverables                                                 | Risk if Delayed                         | Complexity | Status |
| ------- | ------------------------------------------------ | ------ | ------------- | ------ | --------- | ---------------------------------------- | ------------ | ------------------------------------------------------------ | --------------------------------------- | ---------- | ------ |
| P9-1    | SendGrid approval notification template          | Team 9 | Saurabh Kumar | Week 4 | 🟡 Medium | `feature/integrations-sendgrid`          | P3, P5-4     | Email template, SendGrid service, integration test           | HITL approval emails not sent           | M          | ❌     |
| P9-2    | Twilio WhatsApp warning notifications            | Team 9 | Saurabh Kumar | Week 4 | 🟡 Medium | `feature/integrations-twilio-whatsapp`   | P3, P5-4     | WhatsApp message service, integration test                   | Mobile approval alerts silent           | M          | ❌     |
| P9-3    | Outbound webhook events (HMAC signing + retries) | Team 3 | TBD           | Week 4 | 🟡 Medium | `feature/integrations-outbound-webhooks` | P3, P8       | Webhook dispatcher, HMAC signing, retry queue, delivery test | External integrations receive no events | L          | ❌     |

#### Acceptance Criteria — P9

**P9-1 (SendGrid)**

- Approval email dispatched when `Unified Score` in `0.70–0.84` band
- Email contains deep link to `/approval` page in Next.js
- Integration test verifies SendGrid API call with correct payload

**P9-2 (Twilio)**

- WhatsApp message sent to Mahesh + Bhavesh numbers on approval-required event
- Message contains pipeline ID, score, and approval link
- Fallback logs warning if Twilio unavailable (does not throw)

**P9-3 (Outbound webhooks)**

- All 5 webhook event types dispatched: `repository.indexed`, `workflow.requires_approval`, `workflow.completed`, `cost.threshold_exceeded`, `agent.health_degraded`
- HMAC-SHA256 signature header present on every event
- Failed deliveries retry with exponential backoff (max 3 attempts)

---

### Phase P10 — Hardening & ECS Production Deployment

> Depends on all prior phases.

| Task ID | Task                                                                  | Team             | Lead                        | Sprint    | Priority  | Branch                           | Dependencies | Deliverables                                                                           | Risk if Delayed                                                   | Complexity | Status |
| ------- | --------------------------------------------------------------------- | ---------------- | --------------------------- | --------- | --------- | -------------------------------- | ------------ | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------- | ------ |
| P10-1   | Golden dataset calibration (11 docs, 150 queries)                     | Team 2           | TBD                         | Weeks 5–7 | 🟡 Medium | `feature/qa-golden-dataset`      | P5, P8       | Golden dataset fixture, calibration report, score correlation                          | No objective quality baseline for launch                          | L          | ❌     |
| P10-2   | Blue-Green ALB rules + `p95` auto-rollback                            | Team 1 + Team 10 | Ashish Singh + Mahesh Kumar | Weeks 5–7 | 🟡 Medium | `feature/deploy-blue-green`      | P6, P9       | ALB target group config, rollback Lambda/trigger, rollback test                        | Production incidents require manual recovery                      | XL         | ❌     |
| P10-3   | Sentry scrubbing + 1,000-concurrent load test                         | Team 10          | Mahesh Kumar                | Weeks 5–7 | 🟡 Medium | `feature/deploy-hardening`       | P10-2        | Sentry scrub rules, load test report, performance sign-off                             | PII leaks in traces; performance unknown pre-launch               | L          | ❌     |
| P10-4   | Prometheus metrics + Grafana dashboards + SNS alerting          | Team 10          | Mahesh Kumar                | Weeks 5–7 | 🟡 Medium | `feature/deploy-observability`   | P10-2        | Prometheus config, Grafana dashboard (latency + error rate), SNS alert policies | Production AI system unobservable without distributed tracing     | L          | ❌     |
| P10-5   | Cost monitoring: per-query LLM cost + embedding + AWS spend dashboard | Team 10 + Team 1 | Mahesh Kumar + Ashish Singh | Weeks 5–7 | 🟡 Medium | `feature/deploy-cost-monitoring` | P8-3, P10-2  | Cost metrics in MLflow, AWS Budgets alarms, spend dashboard in Next.js                 | Cost overruns undetected; no cost visibility for Mahesh / Bhavesh | M          | ❌     |
| P10-6   | ECR: `scan_on_push` + lifecycle policy (keep last 10 images)          | Team 1           | Ashish Singh                | Week 5    | 🟡 Medium | `feature/infra-ecr-hardening`    | P2-7         | ECR scan config, lifecycle rule, verified in `terraform plan`                          | Old vulnerable images accumulate; CVEs undetected before deploy   | S          | ❌     |
| P10-7   | ALB security group + WAF association wired in Terraform               | Team 1           | Ashish Singh                | Week 5    | 🟡 Medium | `feature/infra-alb-security-group` | P2-6       | `aws_security_group` for ALB, `aws_wafv2_web_acl_association`, verified in `terraform plan` | ALB accepts traffic from all IPs without ingress restriction   | S          | ❌     |
| P10-8   | IAM `policy_document` with specific secret ARNs (no wildcards)        | Team 1           | Ashish Singh                | Week 5    | 🟡 Medium | `feature/infra-iam-least-privilege` | P2-3, P10-6 | `data.aws_iam_policy_document`, scoped Secrets Manager + CloudWatch + ECR pull ARNs  | Wildcard IAM permissions violate least-privilege; security gate fails | M       | ❌     |
| P10-9   | CloudWatch alarms for canary rollback (p95 > 3s, error_rate > 1%)    | Team 1 + Team 10 | Ashish Singh + Mahesh Kumar | Week 6    | 🟡 Medium | `feature/infra-rollback-alarms`  | P10-2, P10-7 | 2 CloudWatch alarms wired to CodeDeploy deployment group, rollback test in staging     | Auto-rollback canary window non-functional; manual recovery only  | M          | ❌     |

#### Acceptance Criteria — P10

**P10-1 (Golden dataset)**

- 11 documents across 11 domains ingested and indexed
- 150 test queries run; Unified Score correlation with human judgment >= 0.85
- Calibration report committed to `project_docs/`

**P10-2 (Blue-Green)**

- ALB listener weight swap validated in staging: 100% → Blue, 0% → Green, then swap
- Auto-rollback fires if `error_rate > 1%` or `p95 > 3s` in 10-minute canary window
- Zero-downtime promotion verified with active traffic during swap

**P10-3 (Hardening)**

- Sentry: no raw PII, API keys, or LLM prompts in error traces
- Load test: 1,000 concurrent workflows; `p95 < 3s`, `error_rate < 1%`
- `Unified Score >= 0.85` confirmed on production golden dataset before launch sign-off

**P10-4 (Observability)**

- Structured X-Trace-ID propagation through all ECS service spans
- `X-Trace-ID` present on every span from ALB through LangGraph to audit log
- Grafana dashboard shows: request rate, p95 latency, error rate, LangGraph node durations
- SNS alerts fire within 2 minutes on `error_rate > 1%` or `p95 > 3s`
- At least one end-to-end distributed trace verified across all 9 agent nodes

**P10-6 (ECR hardening)**

- `image_scanning_configuration { scan_on_push = true }` present on both `api` and `worker` repos
- Lifecycle policy keeps last 10 images; older images expire automatically
- `terraform plan` shows no diff after first apply (idempotent)

**P10-7 (ALB security group + WAF)**

- `aws_security_group` resource restricts ALB ingress to ports 80 + 443 only
- `aws_wafv2_web_acl_association` links existing WAF ACL (from P2-6) to the ALB ARN
- `terraform validate` passes with no errors

**P10-8 (IAM least-privilege)**

- `data.aws_iam_policy_document` uses specific Secrets Manager secret ARNs — no `*` resources
- CloudWatch Logs statement scoped to `/autorag/*` log groups only
- ECR pull statement uses minimum required actions only
- `pip audit`-equivalent: no IAM actions beyond what ECS task requires

**P10-9 (CloudWatch rollback alarms)**

- `aws_cloudwatch_metric_alarm` for p95 latency threshold = 3000ms wired to CodeDeploy deployment group
- `aws_cloudwatch_metric_alarm` for error_rate threshold = 1% wired to CodeDeploy deployment group
- Staging rollback test: simulate high error rate → confirm auto-rollback fires within 10-minute canary window
- ECS Container Insights enabled (`containerInsights = "enabled"`) on ECS cluster

**P10-5 (Cost Monitoring)**

- Per-query LLM token cost logged as MLflow metric on every pipeline run
- Gemini Embedding cost-per-1M-tokens tracked in MLflow and Grafana
- Cohere rerank API call count + estimated cost logged per run
- AWS Budgets alarm sends email when monthly spend exceeds agreed ceiling
- Cost dashboard page in Next.js renders spend-per-day and cumulative monthly totals

#### Security Review Gates — Required Before P10 Promotion to `testing`

| Gate                          | Description                                                             | Owner   | Status |
| ----------------------------- | ----------------------------------------------------------------------- | ------- | ------ |
| Threat model complete         | STRIDE model reviewed for all 14 endpoints — attack surfaces documented | Team 10 | ❌     |
| IAM least privilege           | All ECS task roles audited — no wildcard `*` permissions remain         | Team 1  | ❌     |
| Dependency vulnerability scan | `pip audit` + `npm audit` — zero high/critical CVEs                     | Team 10 | ❌     |
| Container image scan          | ECR image scan clean — zero critical vulnerabilities in all images      | Team 1  | ❌     |
| Secrets rotation validated    | All AWS Secrets Manager secrets confirmed rotated post-staging          | Team 1  | ❌     |
| PII audit confirmed           | Sentry traces scrubbed; no PII in CloudWatch logs or Sentry traces        | Team 10 | ❌     |

> All 6 gates must show ✅ before Mahesh / Bhavesh approve `testing` → `main` promotion.

---

## 4. Active Blockers

| Blocker ID | Blocking Task                       | Impacted Tasks                                    | Severity    | Owner                   | Status  |
| ---------- | ----------------------------------- | ------------------------------------------------- | ----------- | ----------------------- | ------- |
| BLK-001    | P3-2 Alembic bootstrap not merged   | P3-3, P3-4, P3-5                                  | 🔴 Critical | Ashish Singh            | ❌ Open |
| BLK-002    | P3 not fully merged                 | P4-3, P4-4, P4-5, P5, P6, P8                      | 🔴 Critical | Mahesh Kumar            | ❌ Open |
| BLK-003    | P3-6 PII Masking not active            | P4-3 embeddings, any LLM call, P6-2 checkpointing | 🔴 Critical | Santosh V               | ❌ Open |
| BLK-004    | P6-1 `GraphState` schema not locked | P8-1, P8-2 (Diagnoser + Improver)                 | 🟠 High     | Dandothkar Manik Prabhu | 🟡 Partial — skeleton in `app/core/state.py` (28-May); node stubs pending |
| BLK-005    | P5-4 deploy gate not implemented    | P10-2 Blue-Green promotion                        | 🟠 High     | Mahesh Kumar            | ❌ Open |

---

## 5. Cross-Team Dependency Graph

```text
P1 (Monorepo + Toolchain)
 ├──► P2 (Terraform + AWS) ──────────────────────────────────────────────────► P10
 └──► P3 (API + Schema + Ingest) ──► P4 (Retrieval + Supabase Vector (pgvector))
             │                                  │
             │                         P5 (Evaluator Gate)
             │                                  │
             │                         P6 (LangGraph Runtime)
             │                          ├──► P8 (Diagnose/Improve)
             │                          │          │
             └──► P7 (Frontend UI) ◄────┘          │
                        │                          │
                       P9 (Integrations) ◄──────────┘
                        │
                       P10 (Hardening + Launch)
```

**Hard constraints:** See [PLAN.md §6](PLAN.md) for dependency sequencing rules. NFR targets → Section 1 of this file. API specs → Section 2 of this file.

---

## 6. Team Capacity & Ownership

| Team    | Lead                    | Core Scope                                                       | Current Active Phase     |
| ------- | ----------------------- | ---------------------------------------------------------------- | ------------------------ |
| Team 1  | Ashish Singh            | VPC, ECS Fargate, IAM, Terraform, ALB, Blue-Green                | P3-2, P10-2              |
| Team 2  | TBD                     | Unified Score, RAGAS, adversarial tests, golden dataset          | P5                       |
| Team 3  | TBD                     | Query Rewriter support, MLflow, outbound webhooks                | P8-3, P9-3               |
| Team 4  | Dandothkar Manik Prabhu | LangGraph state machine, checkpointing, Diagnoser, Improver      | P6, P8                   |
| Team 5  | Vikash Kumar            | Document ingestion, Unstructured/Docling, Builder, embeddings    | P3-3, P3-5, P4-3         |
| Team 6  | Sohail Sheikh           | Supabase Vector client, table isolation, chunking, hybrid search     | P4-1, P4-2, P4-4         |
| Team 7  | Santosh V               | Custom PII Detection & Masking Functions PII masking, document stream sanitization     | P3-6                     |
| Team 8  | Gopinadh Bapatla        | Hierarchical chunking, Cohere Rerank, Context Compressor         | P4-2, P4-5               |
| Team 9  | Saurabh Kumar           | Next.js Dashboard, Configurator, agent maps, SendGrid, Twilio    | P7-2, P7-3, P9-1, P9-2   |
| Team 10 | Mahesh Kumar            | Platform coordination, audit log, deploy gate, Sentry, load test | P3-4, P5-4, P10-2, P10-3 |

---

## 7. Execution Timeline

| Week      | Dates           | Teams             | Active Phases             | Key Deliverables                                                                                   |
| --------- | --------------- | ----------------- | ------------------------- | -------------------------------------------------------------------------------------------------- |
| Week 1    | 18–24 May       | 1, 5, 6, 7, 8, 10 | P3 + P4-1/P4-2 (parallel) | Alembic, schemas, audit log, Custom PII Functions, parsers; Supabase Vector client + chunking started                   |
| Week 2    | 25–31 May       | 2, 5, 6, 8, 9, 10 | P4 (complete) + P5        | Embeddings, hybrid search, reranking; Unified Score + RAGAS + Adversarial gate; Configurator start |
| Week 3    | 01–07 Jun       | 3, 4              | P6 + P8                   | LangGraph state machine + checkpointing; Diagnoser + Improver; MLflow                              |
| Week 4    | 08–14 Jun       | 3, 9              | P7 + P9                   | Full dashboard + charts; SendGrid, Twilio, outbound webhooks                                       |
| Weeks 5–7 | 15 Jun – 05 Jul | 1, 2, 10          | P10                       | Golden dataset; Blue-Green ALB; Sentry scrubbing; load test; production launch                     |

---

## 8. Changelog

| Date       | Note                                                                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-05-16 | Restructured TASKS.md to reflect AWS ECS, 9 agents, and Next.js parameters                                                                                                                                                      |
| 2026-05-16 | Marked P1, P2, P3-1, and P7-1 as ✅ Completed following bootstrap |
| 2026-05-28 | P6-1 marked 🟡 Partial — `GraphState` skeleton (`app/core/state.py`) and workflow skeleton (`app/core/workflow.py`) created; node stubs pending Team 4; BLK-004 updated to partial |
| 2026-05-17 | Merged TASKS.md + TEAM_ASSIGNMENTS.md — added team/lead/sprint/priority/deliverables/risk/complexity columns                                                                                                                    |
| 2026-05-17 | Refactored: removed governance sections (→ CLAUDE.md + docs/engineering-workflow.md); added acceptance criteria per phase (P3–P10); trimmed to execution-board scope                                                            |
| 2026-05-17 | Added NFR Matrix + Cost Governance to Section 1; API Contract Index as Section 2 (14 endpoints → OpenAPI specs); P10-4 (Observability) + P10-5 (Cost Monitoring) tasks; Security Review Gates checklist pre-`testing` promotion |
| 2026-05-26 | Added P10-6 to P10-9 — 4 infra hardening tasks (ECR scan_on_push, ALB security group, IAM least-privilege policy_document, CloudWatch rollback alarms); all Week 5–6, Team 1 + Team 10 |

