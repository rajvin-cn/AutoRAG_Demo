# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# PLAN_PHASE.md — AutoRAG Architect

Durable, operational checklist derived from **`AutoRAG_PRD_v2_4.docx` v2.4** (timeline §17, features §8, gates §20.3) and execution details in **`CLAUDE.md`**.

**Notation:** Tasks are **checklist items** for implementation—to guide the 10 developer teams across the 7-week sprints starting **18-May-2026**.

---

## Phase A — Core MVP & Evaluation Runtime (Weeks 1-3: 18-May to 07-Jun)

**Goal:** Establish the backend API shell, Ingestion scan security, Cohere reranked hybrid retrieval, and the 3-Layer Evaluator (Unified Score $\ge 0.85$ deploy gate).

### A1 — Monorepo & Environment Setup (Week 1)

- [ ] Monorepo scaffold: `backend`, `frontend`, `vscode-extension`, `infra` (Terraform) directories.
- [ ] Toolchains: Python 3.11 with `uv`, pre-commit hooks (`ruff` + `prettier`).
- [ ] VS Code recommendations configured (`.vscode/extensions.json`, `settings.json`).
- [ ] Empty CI lint pipelines running in GitHub Actions.

**Exit Gate**: FastAPI backend, Next.js UI, and VS Code extension scaffolded; CI checks green.

### A2 — API Shell & Postgres Schema (Week 1-2)

- [ ] Postgres schema DDL: `pipelines`, `pipeline_runs`, `evaluations`, `deployments`, and `audit_log` (Postgres 15+).
- [ ] Strict database constraint: audit_log table configured as **INSERT ONLY** (no updates/deletes permitted).
- [ ] FastAPI skeleton with 14 endpoints (including `/ingest`, `/query`, `/evaluate`, `/observe`, `/deploy`).
- [ ] CORS middleware configured to allow Next.js dashboard origin.

**Exit Gate**: `/health` API returns `200 OK` online status; core Postgres tables provisioned.

### A3 — Document Ingestion & Presidio Security F1 (Week 2)

- [ ] PDF and document parser integration (Unstructured / Docling).
- [ ] Microsoft Presidio PII scanning active; masks SSN, cards, and API keys.
- [ ] Ingestion fail-safe: automatically pauses ingestion if unmasked PII leaks occur.
- [ ] Ingestion storage: cloned repos and raw docs saved to S3 (`autorag-ingestion-docs`).

**Exit Gate**: RAW PDF ➡️ Presidio masking ➡️ S3 storage complete.

### A4 — Retrieval Indexing & Rerankers F2 (Week 2-3)

- [ ] Chunking algorithms: Semantic, Hierarchical (1024 Parent / 128 Child), and Late chunking.
- [ ] Qdrant Collection isolation format: `autorag_{pipeline_id}_{version}` with isolated embeddings (1536d OpenAI text-embedding-3-large).
- [ ] Dense vector retrieval + BM25 keyword hybrid search.
- [ ] Cohere Rerank API integration (fallback: local BGE-Reranker).

**Exit Gate**: Documents chunked, indexed in isolated Qdrant collections, and retrieved with hybrid reranking.

### A5 — 3-Layer Evaluator Gate F3 (Week 3)

- [ ] **Layer 1 (Unified Score)**: Formula weighted as $0.25\text{ Retrieval} + 0.35\text{ Quality} + 0.25\text{ Faithfulness} - 0.10\text{ Latency} - 0.05\text{ Cost}$.
- [ ] **Layer 2 (RAGAS)**: Context Precision, Context Recall, Faithfulness, and Answer Relevancy scores.
- [ ] **Layer 3 (Adversarial)**: 10 unanswerable compliance questions (any fabricated hallucination = immediate score block).
- [ ] **Scoring Gate**: Strict $\ge 0.85$ barrier for deploy eligibility; scores between 0.70 and 0.84 require manual signatures.

**Exit Gate**: `/evaluate` endpoint successfully triggers and returns evaluations.

---

## Phase B — LangGraph Orchestration & Config (Weeks 4-5: 08-Jun to 21-Jun)

**Goal:** Establish the LangGraph agent state-machine, PostgreSQL checkpoint persistence, the Next.js configurator wizard, and the self-improving diagnoser/improver loops.

### B1 — LangGraph Orchestration (Week 4)

- [ ] Convert sequential Celery task chains into **LangGraph State Nodes**.
- [ ] Define graph state using strict Pydantic typed validation models (no missing transition keys).
- [ ] Implement explicit retry transitions; disable duplicate in-node internal retries to avoid state corruption.
- [ ] PostgreSQL-backed graph checkpointing for resumable execution and partial replays.

**Exit Gate**: Query routing executes as a highly observable, resumable state machine.

### B2 — Next.js Configurator UI (Week 4-5)

- [ ] Next.js 14 configurator wizard: sliders to adjust Unified Score weights.
- [ ] Ingestion configuration interface: chunk sizes, overlap tokens, and embedding selectors.
- [ ] Observability Dashboard: interactive LangGraph node maps and live latency charts.

**Exit Gate**: Admin can visualize agent loops and configure hyperparameters from the Next.js UI.

### B3 — Diagnoser & Improver Closed-Loop (Week 5)

- [ ] **Diagnoser Agent**: Classifies retrieval failure modes (stale embeddings, missing reranker, prompt drift).
- [ ] **Improver Agent**: Recommends pipeline hyperparameter variants (e.g. chunk size adjustments).
- [ ] **MLflow Telemetry**: Logs each variant experiment's parameters and Unified Scores.

**Exit Gate**: System auto-identifies failure models and recommends improvements recorded in MLflow.

---

## Phase C — Hardening & ECS Production (Weeks 6-7: 22-Jun to 05-Jul)

**Goal:** Calibrate golden datasets, run load test simulations, configure AWS ALB Blue-Green deployment weight routing, and launch AutoRAG v1.0.0.

### C1 — Calibration & Testing (Week 6)

- [ ] Calibrate golden dataset (11 compliance documents, 150 test queries).
- [ ] Load test simulation: verify 1000 concurrent workflows on ECS Fargate.
- [ ] Sentry custom scrubbing rules (ensure raw prompts containing secrets or PII are redacted from traces).

**Exit Gate**: 100% code coverage on evaluations; load tests pass baseline parameters.

### C2 — AWS ECS Production Promotion (Week 6-7)

- [ ] Terraform final configurations: VPC connectors, RDS Postgres, Qdrant NLB, ECS Fargate clusters.
- [ ] AWS Secrets Manager keys wired to ECS environment variables.
- [ ] AWS ALB target groups: Blue-Green active/passive listener routing rules.
- [ ] Automated rollbacks: Sentry error spikes or p95 latency $>500\text{ms}$ automatically resets traffic weights to stable Blue targets.

**Exit Gate**: AutoRAG live in AWS production; zero-downtime Blue-Green promotion validated.

---

## Changelog

| Date       | Note                                                                |
| ---------- | ------------------------------------------------------------------- |
| 2026-05-16 | Initial PLAN_PHASE.md created and aligned with PRD v2.4 + CLAUDE.md |
