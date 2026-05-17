# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# TASKS.md — AutoRAG Architect

Development plan in **dependency-minimized** phases. Each row is one mergeable unit of work; implement on the listed branch and open a PR targeting `development` (see `CLAUDE.md`).

**Branch convention:** `feature/<repo-slug>` — use a short **kebab-case** slug (logical “repo” or vertical slice).

**Status:** `✅ Completed` or `❌ Pending`

**References:** `CLAUDE.md`, `PLAN_PHASE.md`, `AutoRAG_PRD_v2_4.docx` (v2.4).

---

## Phase P1 · Monorepo root, local stack, and quality baseline

_No cloud or product logic. Everything downstream assumes this exists._

| Task                                                                                             | Branch                         | Status       |
| ------------------------------------------------------------------------------------------------ | ------------------------------ | ------------ |
| P1-1 · Monorepo directories (`backend`, `frontend`, `vscode-extension`, `infra`, `project_docs`) | `feature/monorepo-root`        | ✅ Completed |
| P1-2 · Workspace / package manager baseline (pnpm workspaces + Turborepo)                        | `feature/workspace-turborepo`  | ✅ Completed |
| P1-3 · Docker Compose (PostgreSQL + Redis + local Qdrant)                                        | `feature/docker-compose-local` | ✅ Completed |
| P1-4 · Dev setup scripts (`dev-setup.ps1` and `dev-setup.sh`) & root `.env.example`              | `feature/dev-setup-scripts`    | ✅ Completed |
| P1-5 · Editor, lint & format baseline (Python Ruff + Prettier)                                   | `feature/editor-lint-baseline` | ✅ Completed |
| P1-6 · `README.md` quickstart (clone ➡️ bootstrap ➡️ run placeholders)                           | `feature/readme-quickstart`    | ✅ Completed |

---

## Phase P2 · Terraform boilerplate & AWS infrastructure (baseline)

_Depends on P1. Sets up the ECR registries and Fargate structures._

| Task                                                                                  | Branch                                 | Status       |
| ------------------------------------------------------------------------------------- | -------------------------------------- | ------------ |
| P2-1 · Terraform boilerplate: modules layout, `versions.tf`, env tfvars (dev/staging) | `feature/infra-terraform-skeleton`     | ✅ Completed |
| P2-2 · Remote state: S3 backend configuration + DynamoDB locks                        | `feature/infra-terraform-remote-state` | ✅ Completed |
| P2-3 · Terraform: VPC subnets, RDS PostgreSQL, S3 buckets, IAM execution roles        | `feature/infra-terraform-core`         | ✅ Completed |
| P2-4 · Terraform: SQS queues, ElastiCache Redis                                       | `feature/infra-terraform-messaging`    | ✅ Completed |
| P2-5 · Terraform: ECS Fargate cluster, Task definitions, ALB listener rules           | `feature/infra-terraform-ecs-fargate`  | ✅ Completed |
| P2-6 · Terraform: WAF attachment and SSL setup                                        | `feature/infra-terraform-edge`         | ✅ Completed |
| P2-7 · ECR Registries & Dockerfile builds (backend + Next.js)                         | `feature/ci-ecr-dockerfiles`           | ✅ Completed |

---

## Phase P3 · Backend API, database, and Core schemas (F1 Ingest & `/health`)

_Depends on P1-P2. Enables first API integrations._

| Task                                                                               | Branch                              | Status       |
| ---------------------------------------------------------------------------------- | ----------------------------------- | ------------ |
| P3-1 · FastAPI app skeleton, health checking, OpenAPI stub, CORS support           | `feature/backend-fastapi-shell`     | ✅ Completed |
| P3-2 · Alembic migrations database connectivity setup                              | `feature/backend-alembic-bootstrap` | ❌ Pending   |
| P3-3 · Core SQL tables: `pipelines`, `pipeline_runs`, `evaluations`, `deployments` | `feature/backend-core-schema`       | ❌ Pending   |
| P3-4 · Strict constraint: Postgres `audit_log` table configured as **INSERT ONLY** | `feature/backend-immutable-audit`   | ❌ Pending   |
| P3-5 · Document parser integration (Unstructured / Docling) to S3                  | `feature/ingest-document-parsers`   | ❌ Pending   |
| P3-6 · Microsoft Presidio PII scanning setup on document streams                   | `feature/ingest-pii-masking`        | ❌ Pending   |

---

## Phase P4 · Vector DB & Retrieval Architecture (F2 Hybrid Retrieval)

_Depends on P3. Indexing pipelines without UI._

| Task                                                                             | Branch                               | Status     |
| -------------------------------------------------------------------------------- | ------------------------------------ | ---------- |
| P4-1 · Qdrant client connection and index isolation setup                        | `feature/qdrant-client-wrapper`      | ❌ Pending |
| P4-2 · Chunking adapters: Semantic, Hierarchical (1024 Parent / 128 Child), Late | `feature/indexing-chunking-adapters` | ❌ Pending |
| P4-3 · Embedding batch integration (1536d OpenAI text-embedding-3-large)         | `feature/indexing-embeddings`        | ❌ Pending |
| P4-4 · Dense vector + BM25 keyword hybrid search indexing                        | `feature/indexing-hybrid-search`     | ❌ Pending |
| P4-5 · Cohere Rerank API integration (fallback: local BGE-Reranker)              | `feature/indexing-cohere-rerank`     | ❌ Pending |

---

## Phase P5 · 3-Layer Evaluation Stack (F3 Evaluation)

_Depends on P4. Enables deployment quality control._

| Task                                                                          | Branch                                 | Status     |
| ----------------------------------------------------------------------------- | -------------------------------------- | ---------- |
| P5-1 · Evaluator node: weight-based **Unified Score** formula math            | `feature/evaluation-unified-score`     | ❌ Pending |
| P5-2 · RAGAS metrics integration (Faithfulness, Precision, Recall)            | `feature/evaluation-ragas-metrics`     | ❌ Pending |
| P5-3 · Adversarial unanswerable compliance question suites                    | `feature/evaluation-adversarial-tests` | ❌ Pending |
| P5-4 · Deploy eligibility gate constraints (Unified Score $\ge 0.85$ barrier) | `feature/evaluation-deploy-gate`       | ❌ Pending |

---

## Phase P6 · LangGraph Orchestration & Checkpointing

_Depends on P3-P5. Converts Celery tasks to state machines._

| Task                                                                           | Branch                               | Status     |
| ------------------------------------------------------------------------------ | ------------------------------------ | ---------- |
| P6-1 · LangGraph project structure and Pydantic Graph State typed schemas      | `feature/agents-langgraph-runtime`   | ❌ Pending |
| P6-2 · PostgreSQL-backed graph checkpoint state savers                         | `feature/agents-graph-checkpointing` | ❌ Pending |
| P6-3 · Explicit retry edges (disable internal loops to avoid state corruption) | `feature/agents-explicit-retries`    | ❌ Pending |

---

## Phase P7 · Next.js Frontend Dashboard

_Depends on P3-P6._

| Task                                                                       | Branch                          | Status       |
| -------------------------------------------------------------------------- | ------------------------------- | ------------ |
| P7-1 · Next.js App Router, global HSL dark styling shell, API fetch layout | `feature/frontend-nextjs-shell` | ✅ Completed |
| P7-2 · Configurator sliding controls, drag-and-drop chunk sizes panel      | `feature/frontend-configurator` | ❌ Pending   |
| P7-3 · Dashboard agent node maps and latency/cost charts                   | `feature/frontend-dashboard`    | ❌ Pending   |

---

## Phase P8 · Closed-loop Optimization (F4 Diagnoser & Improver)

_Depends on P6._

| Task                                                             | Branch                            | Status     |
| ---------------------------------------------------------------- | --------------------------------- | ---------- |
| P8-1 · Diagnoser Agent node: failure classification logic        | `feature/agents-diagnoser-loop`   | ❌ Pending |
| P8-2 · Improver Agent node: recommending hyperparameter variants | `feature/agents-improver-loop`    | ❌ Pending |
| P8-3 · MLflow experiment parameters and score logging            | `feature/agents-mlflow-telemetry` | ❌ Pending |

---

## Phase P9 · Third-party Integrations & Webhooks

_Depends on P3, P8._

| Task                                                   | Branch                                   | Status     |
| ------------------------------------------------------ | ---------------------------------------- | ---------- |
| P9-1 · SendGrid approval request notification template | `feature/integrations-sendgrid`          | ❌ Pending |
| P9-2 · Twilio WhatsApp warning notifications           | `feature/integrations-twilio-whatsapp`   | ❌ Pending |
| P9-3 · Outbound webhook events design (HMAC, retries)  | `feature/integrations-outbound-webhooks` | ❌ Pending |

---

## Phase P10 · Hardening & Deployments

_Depends on prior phases._

| Task                                                                      | Branch                      | Status     |
| ------------------------------------------------------------------------- | --------------------------- | ---------- |
| P10-1 · Golden dataset calibration (11 compliance docs, 150 test queries) | `feature/qa-golden-dataset` | ❌ Pending |
| P10-2 · Blue-Green ALB listener rules, automated p95 target rollbacks     | `feature/deploy-blue-green` | ❌ Pending |
| P10-3 · Sentry scrubbing, concurrent workflows load testing               | `feature/deploy-hardening`  | ❌ Pending |

---

## Dependency Graph (Summary)

```text
P1 ➡️ P2 (Terraform boilerplate & AWS core) — parallel with P3 after P1
P1 ➡️ P3 ➡️ P4 ➡️ P5 ➡️ P6 ➡️ P8 ─┬➡️ P9
                             │    └➡️ P10
P3 ──────────────────────────┴──────➡️ P7 (UI Shell complete in P1)
```

---

## Changelog

| Date       | Author | Note                                                                       |
| ---------- | ------ | -------------------------------------------------------------------------- |
| 2026-05-16 | —      | Restructured TASKS.md to reflect AWS ECS, 9 agents, and Next.js parameters |
| 2026-05-16 | —      | Marked P1, P2, P3-1, and P7-1 as ✅ Completed following bootstrap edits    |
