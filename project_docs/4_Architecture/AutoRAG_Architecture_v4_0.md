# AutoRAG

*File created by Mahesh Kumar, Project Lead.*

## Enterprise Architecture Design Document

Version 4.0 · 21-Jul-2026 · Derived from PRD v4.0

**Version 4.0 | 21-Jul-2026 (line-by-line rewrite against live codebase) | CONFIDENTIAL**

*Prepared by Euron AI Product Engineering*

*Bengaluru, Karnataka, India*

**CONFIDENTIAL · © 2026 Euron AI Product Engineering · All Rights Reserved**

> **Supersedes Architecture v3.2** (archived at `project_docs/archive/v3.0/4_Architecture/AutoRAG_Architecture_v3_0.md`).
> Adds the real Version 4.0 Optimizer service layer and Immutable Versioned Indexes
> architecture, verified against `autorag-server/app/services/optimizer_service.py` and
> migration `0016_pipeline_chunks_shared_table.py`.
>
> **Updated 07-Aug-2026**: Two architectural decisions shipped and were live-verified. **ADR-012**
> decoupled the LLM Judge (RAGAS scoring) from Generation's provider chain — previously the same
> `CHAT_PROVIDER_ORDER` failover chain scored an answer that it also generated, with zero separate
> configuration and zero persisted record of which provider actually judged a run. See the new
> **§08a LLM Judge Architecture** below. **ADR-013** established a canonical `PipelineConfiguration`
> schema (`app/schemas/pipeline_configuration.py`) as the single source of truth for pipeline
> configuration across the Configurator, Improver, Compare, and Deploy surfaces, fixing a real
> naming-drift bug (`k_value`/`overlap` vs. the canonical `retrieval_k`/`chunk_overlap`) via a
> backward-compatible normalizer rather than a breaking rename — see the updated **§05** and **§07**
> below. Separately, a full observability-stack audit found and fixed two real gaps: Mode 2's
> containerized backend could not reach MLflow (`MLFLOW_TRACKING_URI` pointed at the container's
> own loopback, not the sibling `mlflow` service — see **§12**), and `autorag_agent_tokens_total`
> was declared in `app/metrics.py` and queried by two real Grafana panels but never incremented
> anywhere until this fix. Full record: `.claude/MEMORY.md` L-023, `.claude/docs/CHANGELOG.md`.
>
> **Updated 01-Aug-2026 (Phase E2)**: `OptimizerService.run_optimization_loop()`'s
> `build_improvement_result()` comparison (§05) was fully implemented but never invoked anywhere
> in the codebase (confirmed dead code via a full evidence audit) — now wired into the loop's
> single exit path, so a real v1-vs-v2 `metric_diff` + `recommendation` is computed and logged
> once a candidate is applied. Verified via `mypy`, `ruff`, and the existing integration/unit
> suites against a real local Postgres instance. A live runtime-validation attempt against a real
> pipeline completed but stopped at the `blocked_faithfulness` condition before ever creating a
> v2 — correct behavior, but it means the full v1→v2→compare→recommend cycle remains statically
> verified and unit-tested, not yet proven end-to-end against live data. Also added: an **AI
> Insights** panel (§03, Layer 1), initially on five dashboard screens and extended over the same
> EPIC-09 redesign pass to 11 screens as of 02-Aug-2026 (Observer, Diagnoser, Improver, Evaluation
> Results, Evaluation Dashboard, Deploy, Pipeline Evolution, Experiments, Audit Logs, Dashboard,
> Query Playground — re-verified directly against every call site in the codebase) —
> deterministic, client-side, no LLM call, no new backend endpoint.

---

## Table of Contents

01. [Executive Architecture Overview](#01-executive-architecture-overview)
02. [Architecture Goals & Principles](#02-architecture-goals--principles)
03. [High-Level Platform Architecture](#03-high-level-platform-architecture)
04. [Core Component Architecture](#04-core-component-architecture)
05. [9-Agent LangGraph Architecture + Optimizer Layer (v4.0)](#05-9-agent-langgraph-architecture--optimizer-layer-v40)
06. [Advanced Chunking & Retrieval Architecture](#06-advanced-chunking--retrieval-architecture)
07. [Data & Vector Architecture — Immutable Versioned Indexes (v4.0)](#07-data--vector-architecture--immutable-versioned-indexes-v40)
08. [AI / LLM Architecture](#08-ai--llm-architecture)
08a. [LLM Judge Architecture (ADR-012)](#08a-llm-judge-architecture-adr-012)
09. [Evaluation & Improvement Loop — Now Three Speeds (v4.0)](#09-evaluation--improvement-loop--now-three-speeds-v40)
10. [Security & Governance Architecture](#10-security--governance-architecture)
11. [Deployment Architecture — ECR + ECS Fargate](#11-deployment-architecture--ecr--ecs-fargate)
12. [Observability & LLMOps](#12-observability--llmops)
13. [Resilience & Failover Design](#13-resilience--failover-design)
14. [Technology Stack](#14-technology-stack)
15. [Conclusion](#15-conclusion)

---

## 01. Executive Architecture Overview

AutoRAG v4.0 is a production-ready architecture for a 9-agent autonomous RAG quality system, extended with a closed-loop **Apply Improvement / Optimizer** capability. It consolidates all infrastructure into Supabase (one database, one vector store, one file storage), routes LLM traffic through a configurable provider chain, and uses LangGraph for explicit orchestration of the core agent loop.

**Core Philosophy:**
- Closed-loop: Measure, diagnose, improve, **apply**, deploy, observe, repeat
- Stateless agents: All state flows through GraphState object — unchanged, zero schema changes in v4.0
- Immutable audit trail: Every action recorded, never deleted
- **(v4.0)** Immutable version isolation: every applied configuration's vector data is structurally isolated from every other version's
- No cloud lock-in: Same Docker containers work anywhere

> **Execution Model Clarification (added 07-Aug-2026, live-verified)**: AutoRAG implements a
> closed-loop optimization *lifecycle*, but not as a continuously running background process. Each
> evaluation automatically executes **Retrieval → Generation → Evaluation → Observer → Diagnoser →
> Improver** within a single LangGraph run, ending at `END` — confirmed live via a real evaluation's
> `node_trace` (all 4 nodes `status: success`, Improver producing a real `variant_id`). Subsequent
> lifecycle stages — Create Version, Compare, Deployment, Production Monitoring, and the next
> optimization cycle — are triggered separately (manual approval, or `OptimizerService`'s explicit
> `auto_optimization_enabled` invocation), not chained into that same graph execution and not run by
> a background daemon. Deployment itself is score-gated, not uniformly manual: **Unified Score ≥
> 0.85 is eligible for automatic deployment**, **0.70–0.84 requires HITL approval**, and **< 0.70 is
> hard-blocked** and routes to the Improve/re-evaluate path instead. **Production Monitoring is not
> a continuously running daemon in this MVP** — Observer executes only when an evaluation is
> triggered (see the corrected Observer Agent row in §04's agent table, "on-demand only," not
> "scheduled"); continuous monitoring of live production traffic would require an external
> scheduling or event mechanism this deployment does not yet have (no Redis-backed task queue, per
> Rule 60/§10).

**The 6-Layer Stack (v4.0 adds Layer 3.5):**

```
Layer 1: Next.js Dashboard (38 pages, incl. /evolution — re-verified 21-Jul-2026, was 37)
Layer 2: FastAPI API (46 REST endpoints — was 38 through v3.0/MVP)
Layer 3: LangGraph + Redis (checkpoint cache; async dispatch is in-process via FastAPI BackgroundTasks, see note below)
Layer 3.5 (v4.0): OptimizerService — orchestration-layer, drives repeated Layer 3 dispatches
Layer 4: 9 Python Agents (Orchestrated workflow — unchanged, no 10th agent)
Layer 5: Supabase (Database, Vector, Storage) + ECS Fargate (compute)
```

---

## 02. Architecture Goals & Principles

| Principle | What It Means |
| --- | --- |
| **Measure First** | Evaluate quality before deciding to improve. Unified Score always runs — including every Apply Improvement / Optimize iteration (v4.0). |
| **Stateless Agents** | Each agent is a pure function. State flows through LangGraph GraphState. |
| **Immutable History** | Audit log records everything. Nothing is deleted or modified. |
| **Safe by Default** | Faithfulness < 0.70 blocks deployment (raised from 0.50 via ADR-011, 30-Jul-2026). Adversarial fabrication blocks (pass rate ≥ 0.999, raised from 1.0, ADR-011). This applies mid-optimization-loop too (v4.0), not just at final deployment. |
| **Progressive Disclosure** | Beginners use 6-question Configurator. Experts edit YAML directly. |
| **Visible Orchestration** | LangGraph graph is explicit and testable. No hidden task chains. |
| **(v4.0) Version Isolation by Construction** | A rebuild triggered by Apply Improvement must be structurally incapable of touching another pipeline version's data — enforced by scoping every `pipeline_chunks` write to `organization_id` + `pipeline_version`, not by convention. |
| **(v4.0) Bounded Autonomy** | Any multi-iteration autonomous loop (`/optimize`) must terminate on an explicit, observable condition. No orchestration path may run indefinitely or bypass the deployment gate. |

---

## 03. High-Level Platform Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│ Layer 1 — Dashboard (Next.js)                                   │
│ ├─ Score Cards (Unified Score + RAGAS + Adversarial)            │
│ ├─ Pipeline Configurator (6-question wizard)                    │
│ ├─ Approval Queue (human review)                                │
│ ├─ Observer Dashboard (trends, alerts)                          │
│ ├─ (v4.0) Pipeline Evolution (/evolution — Timeline, Versions,  │
│ │         Rollback)                                              │
│ └─ AI Insights panel — 11 screens as of 02-Aug-2026 (Observer,  │
│           Diagnoser, Improver, Evaluation, Deploy, Evolution,    │
│           Experiments, Audit Logs, Dashboard, Playground);       │
│           client-side, no LLM call                               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ Layer 2 — API Service (FastAPI)                                 │
│ ├─ 46 REST endpoints (was 38 — v4.0 added 4: apply-improvement, │
│ │    versions, optimize, rollback)                               │
│ ├─ Request/response wrapping                                    │
│ ├─ Input guardrails (PII, prompt injection)                     │
│ └─ Output guardrails (hallucination, citations)                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ Layer 3 — Orchestration (LangGraph + Redis)                     │
│ ├─ LangGraph state machine (explicit DAG) — unchanged in v4.0   │
│ ├─ Redis checkpoint cache (task queue is target, not built --  │
│ │    see note below)                                            │
│ ├─ Conditional edges (routing based on scores)                  │
│ └─ Streaming UI updates                                         │
└─────────────────────────────────────────────────────────────────┘

> **Correction (24-Jul-2026, R-052/R-050)**: "Redis task queue" above describes the target production topology (a separate ECS worker service consuming a real Redis-backed queue). The current implementation dispatches async work (ingestion, evaluation) via FastAPI's in-process `BackgroundTasks` — no Redis queue or separate worker process exists yet anywhere in the codebase. Redis today is used only for LangGraph checkpoint caching, LLM/embedding response caching, and job-status lookups. Building the real queue + worker split remains a future consideration, not current architecture.

                              ↕  (v4.0: OptimizerService re-dispatches
                                  this layer repeatedly, from outside)
┌─────────────────────────────────────────────────────────────────┐
│ Layer 3.5 — OptimizerService (v4.0, NEW, services layer)        │
│ ├─ apply_and_evaluate(): apply candidate → re-dispatch graph →  │
│ │    re-evaluate → report honest score                          │
│ ├─ optimize(): bounded multi-iteration loop, 4 stop conditions  │
│ └─ rollback(): revert to a prior pipeline_versions row          │
│ NOT a 10th LangGraph node — no GraphState or graph-topology     │
│ change; reuses the existing variant_config field via a new      │
│ population source (Rule 8 Architecture Review not triggered)    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ Layer 4 — Agents (9 Python modules, unchanged)                  │
│ ├─ Ingestion   → Query Rewriter → Builder →  Context Compressor │
│ ├─ Evaluator   → Observer → Diagnoser  →  Improver               │
│ └─ Deployer    (returns to Layer 5)                              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ Layer 5 — Data & Compute                                        │
│ ├─ Supabase PostgreSQL (configs, scores, audit log,             │
│ │    golden datasets, batch evaluations)                        │
│ ├─ (v4.0) Supabase Vector — shared, versioned pipeline_chunks   │
│ │    table (migration 0016), replacing 1-table-per-version      │
│ ├─ Supabase Storage (raw docs, chunks)                          │
│ ├─ Redis (cache, rate limiting, coordination — NOT checkpoints, │
│ │    see correction below and §04)                               │
│ ├─ ECS Fargate (container execution)                            │
│ └─ Configurable provider chain, via EURI gateway by default     │
│      (Gemini / KiMi / Gemini 3.5)                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 04. Core Component Architecture

| Component | Technology | Responsibility | Deployment |
| --- | --- | --- | --- |
| API Service | FastAPI (Python 3.11) | 46 endpoints; auth; dispatch to LangGraph and (v4.0) OptimizerService | 3–10 ECS tasks (auto-scaling) |
| LangGraph Engine | LangGraph | 9-node state machine; conditional edges — unchanged topology in v4.0. **Corrected 26-Jul-2026**: checkpointing (`PostgresSaver`) is not actually wired — a live query found no `checkpoints` table in the database | In-process within the API service (FastAPI BackgroundTasks) |
| **(v4.0) OptimizerService** | **Python, services layer** | **`apply_and_evaluate()`, `optimize()`, `rollback()` — repeated whole-graph dispatch via the existing `ingestion` entry point** | **In-process within the API service, same as the standard `/evaluate` dispatch path (`app/services/optimizer_service.py`)** |
| Query Rewriter | Python + configured provider | Rewrite ambiguous queries | LangGraph node — <50ms |
| Ingestion Agent | Python + pypdf | Load + classify + chunk (3 strategies) + PII scan; **(v4.0)** writes to shared `pipeline_chunks` table | LangGraph node |
| Builder Agent | Python + configured provider + Supabase Vector | Embed + index; hybrid retrieval + reranker + HyDE; **(v4.0)** reads `chunk_strategy` from `GraphState.variant_config`, now populated directly by Apply Improvement | LangGraph node |
| Context Compressor | Python + configured provider | Compress retrieved context before LLM | LangGraph node — <100ms |
| Evaluator Agent | Python + RAGAS | 3-layer eval: Unified Score + RAGAS + Adversarial | LangGraph node |
| Observer Agent | Python + PostgreSQL | Score trends; alerts; cost vs quality | LangGraph node — **on-demand only** (corrected 07-Aug-2026: not "scheduled" — no background daemon or task queue exists in this deployment to run it on a schedule; it executes only as a step within a triggered evaluation) |
| Diagnoser Agent | Python + LLM | 6-type classification (incl. F-06 Quality Drift) + RAGAS signal interpretation | LangGraph node |
| Improver Agent | Python + LangGraph | 3–5 variants; approval gate; **(v4.0)** candidates now directly consumable by `POST /apply-improvement` | LangGraph node |
| Deployer Agent | Python + AWS ECS | ECS task definition update; health check; rollback | LangGraph node |
| Dashboard | Next.js 15 + Tailwind | 38-page UI; real-time score cards; **(v4.0)** `/evolution` timeline + version history + rollback UI | 3–8 ECS tasks; CloudFront |
| Supabase | PostgreSQL 15 | Core tables; audit_log; golden datasets (`evaluation_datasets`/`evaluation_dataset_versions`/`golden_questions`); batch evaluations. **Corrected 26-Jul-2026**: no `checkpoints` or `optimization_runs` table exists in the live schema — see the correction note below §04 | Multi-AZ managed service |
| Supabase Vector | pgvector (HNSW) | Vector similarity search; **(v4.0)** single shared, version-partitioned `pipeline_chunks` table | Managed within PostgreSQL |
| Supabase Storage | Cloud Object Store | Raw docs + chunks + ML artifacts; **(v4.0)** persist indefinitely, re-read on every Apply Improvement rebuild — no re-upload needed | Unlimited scale; managed |
| Redis | Redis 7 | Cache, rate limiting, short-lived coordination/locks — **not** a checkpoint store, **not** a job queue (confirmed `.claude/MEMORY.md` L-015; also see the existing 24-Jul-2026 correction at the top of this document) | AWS ElastiCache (cache.t3.medium) |

> **Corrected 26-Jul-2026**: this document previously stated `optimization_runs` and a LangGraph `checkpoints` table as shipped v4.0 database objects in multiple places below (§05 sequence diagram, §07/§08 resilience notes, data-flow table). A live `information_schema.tables` query against the real Supabase database (during a full environment reset — see `.personal/AutoRAG Local Environment Reset Guide.md`) found neither table exists. Treat every remaining mention of `optimization_runs` or LangGraph checkpoint persistence in this document as an aspirational/target design, not a shipped fact, until a migration actually adds them.
| AWS ECR | Docker Registry | Container images; immutable SHA tags | Centralized image repo |
| ECS Fargate | Serverless Containers | Container execution; no node management | Staging + Production tasks |

---

## 05. 9-Agent LangGraph Architecture + Optimizer Layer (v4.0)

The 9-agent workflow is an explicit state machine — **its topology is unchanged in v4.0**:

```
START
  ↓
Ingestion (load + classify + chunk + PII scan)
  ↓
Query Rewriter (rewrite ambiguous queries)
  ↓
Builder (embed + index + retrieval config)
  ↓
Context Compressor (trim to context window)
  ↓
Evaluator (Unified Score + RAGAS + Adversarial)
  ↓
Observer (trend analysis + alerting)
  ↓
[Score >= 0.85?] → YES → Deployer → Production
      ↓
      NO
      ↓
Diagnoser (classify failure type)
  ↓
Improver (generate 3–5 variants)
  ↓
[Human approved? OR (v4.0) OptimizerService applies directly]
      ↓
      YES → back to Ingestion (re-dispatch, loop)
      ↓
      NO → END
```

**(v4.0) The Optimizer sits outside this diagram, driving it from above:**

```
POST /pipelines/{id}/apply-improvement
  ↓
OptimizerService.apply_and_evaluate(candidate_config)
  ↓
Seed GraphState.variant_config with candidate_config
  ↓
Re-dispatch the SAME compiled graph via workflow.ainvoke(), entry point = ingestion
  ↓
Graph runs exactly as it would for any normal evaluation
  ↓
Real, honest resulting score returned (worse scores reported as worse, never clamped)
  ↓
pipeline_versions row inserted; pipeline_chunks rows written, scoped to
  new pipeline_version + organization_id

POST /pipelines/{id}/optimize (bounded loop)
  ↓
Repeat apply_and_evaluate() until:
  (a) target_score reached, OR
  (b) faithfulness < 0.70 (hard block — same semantics as deployment gate; raised from 0.50, ADR-011, 30-Jul-2026), OR
  (c) 3 consecutive iterations with no improvement, OR
  (d) max_iterations reached
  ↓
Every iteration writes eval_started/eval_completed audit_log events
  (NOT a dedicated `optimization_runs` row — no such table exists in the live
  schema, confirmed 26-Jul-2026; see the correction note under §04)
  ↓
(Phase E2, 01-Aug-2026) Once ANY candidate has been applied, every stop point
  calls build_improvement_result() -- compares the baseline run (v1) against
  the latest run, logs {metric_diff, recommendation} as `optimizer.loop_comparison`.
  Previously implemented but never called (dead code) -- now wired into the
  loop's single exit path. No new table or endpoint added; log-event only.
```

| Agent | Input | Output | v4.0 Change |
| --- | --- | --- | --- |
| **Ingestion** | File path + config | Chunks in shared `pipeline_chunks` table; metadata in PostgreSQL | Writes to the new shared, versioned table (migration 0016) instead of a per-pipeline-version physical table |
| **Query Rewriter** | Raw user query | Rewritten, clearer query for embedding | None |
| **Builder** | Chunks + config | Retrieval config applied against `pipeline_chunks` | Reads `variant_config` populated by Apply Improvement, in addition to the existing Improver-retry path |
| **Context Compressor** | Top-k retrieved chunks | Compressed context ≤ context window | None |
| **Evaluator** | pipeline_run_id | Unified Score + RAGAS + Adversarial + judge reasoning | None — same gate applies to Optimizer iterations |
| **Observer** | historical scores | Score trends + alerts + cost analysis | None |
| **Diagnoser** | low scores + RAGAS | 6-type classification + remediation hints | None |
| **Improver** | diagnosis | 3–5 variant configs + scores | Output is now directly consumable by `OptimizerService` without re-implementation |
| **Deployer** | approved variant | ECS task ARN + health check + rollback endpoint | None — distinct from the new pipeline-version rollback |

**Canonical configuration (ADR-013, added 07-Aug-2026)**: `variant_config` (and the persisted
`pipeline_versions.config_snapshot`) is now governed by one canonical schema,
`PipelineConfiguration` (`app/schemas/pipeline_configuration.py`), read/written consistently by
the Configurator, Improver, Compare, and Deploy surfaces instead of each maintaining an
independent, drifting shape. This closed a real naming-drift bug found during the rollout — the
Improver's internal delta dict used `k_value`/`overlap` while the Configurator's real payload and
`builder.py`/`query.py`'s real reads used `retrieval_k`/`chunk_overlap` — fixed via a single
shared normalizer (`PipelineConfiguration.normalize_snapshot()`) called by every real consumer
(`PipelineService.get_active_config()`, `.list_versions_with_scores()`, `improver_node()`), not a
breaking rename: a config persisted before the rename still resolves correctly. Full field-status
table (Active/Experimental/Deprecated per field) — `.claude/adr/013-canonical-pipeline-configuration.md`.

**Architectural decision record (why Optimizer is not a 10th node):** the compiled graph (`autorag-server/app/core/workflow.py`) has exactly one entry point (`ingestion`) and is a frozen-contract, checkpointed singleton used by every route. Inserting a new node upstream would require Architecture Review under `graph-state-governance.md` Rule 8 and touches the highest-blast-radius code in the repo. `OptimizerService` instead sits at the services layer (routes → services → repositories, Rule 10) and drives repeated whole-graph dispatches through the existing entry point, reusing the same `variant_config` seeding mechanism the Improver agent's own in-graph retry loop already used.

---

## 06. Advanced Chunking & Retrieval Architecture

### Chunking: 3 Strategies Router

**Semantic Chunking** — Best for narrative documents (policies, guidelines)
- Splits at sentence boundaries where embedding similarity drops
- Preserves meaning within chunks
- Improvement: +0.08–0.15 on Retrieval score

**Hierarchical Chunking** — Best for long documents (> 50 pages)
- Large parent chunks (1024 tokens) + small child chunks (128 tokens)
- Retrieves children, returns parents for context
- Solves: Context Overflow failures

**Late Chunking** — Best for cross-referenced documents (legal, financial)
- Embeds full document first, then chunks the vectors
- Vectors carry full-document context
- Best for: Cross-page relationships

The Ingestion Agent classifies each page by type and routes it to the right strategy. **(v4.0)** When Apply Improvement changes `chunk_strategy`, this same routing logic runs unmodified against the rebuild — no separate rebuild code path exists.

### Retrieval: 4-Stage Pipeline

```
Query
  ↓
Stage 1: Dense Retrieval (Supabase Vector HNSW cosine similarity)
  ↓
Stage 2: Hybrid (if enabled) — alpha-blend Dense + BM25 keyword
  ↓
Stage 3: Cross-Encoder Reranking (Cohere Rerank v3) — top-20 → top-5
  ↓
Stage 4: HyDE (if query vague) — hypothetical answer → embed → search
  ↓
Final Top-5 Chunks
```

Improvement over Dense only: +0.10–0.20 on Retrieval score

---

## 07. Data & Vector Architecture — Immutable Versioned Indexes (v4.0)

### Storage Consolidation

| Store | Purpose | v4.0 Implementation |
| --- | --- | --- |
| Database | Configs, scores, audit_log, golden datasets, batch evaluations — **not** checkpoints or `optimization_runs` (neither table exists, confirmed 26-Jul-2026) | Supabase PostgreSQL 15 |
| Vector Store | Embeddings; similarity search | **(v4.0, changed)** Supabase Vector (pgvector, HNSW) — single shared `pipeline_chunks` table, not one table per pipeline version |
| File Storage | Raw docs, chunks, ML artifacts | Supabase Storage |
| Cache | Cache, rate limiting, coordination/locks — **not** LangGraph checkpoints (confirmed 26-Jul-2026) | Redis 7 (AWS ElastiCache) |
| Experiment Tracking | Hyperparameters, metrics history | MLflow + Supabase Storage backend |

### Supabase Vector Schema — Before vs. After v4.0

**v3.0 (superseded) — one physical table per pipeline version:**

```
Table: autorag_{pipeline_id}_{version}
  - chunk_id (UUID, PK)
  - pipeline_id (UUID)
  - version (INT)
  - doc_id (string)
  - page_number (INT)
  - chunk_text (TEXT)
  - chunk_vector (vector, 768-dim, Gemini Embedding 2)
  - chunk_strategy (enum: semantic|hierarchical|late)
  - source_uri (string)
  - metadata (JSONB)

Index: HNSW on chunk_vector (cosine similarity)
Per-Pipeline Isolation: One table per pipeline_version
```

This design meant every new pipeline version required a new physical table — safe, but operationally expensive to repeat automatically on every Apply Improvement cycle, and not something the platform could reasonably do dozens of times per pipeline during a bounded `/optimize` run.

**v4.0 (current) — single shared, partitioned table (migration `0016_pipeline_chunks_shared_table.py`):**

```
Table: pipeline_chunks
  - id (UUID, PK)
  - pipeline_id (UUID)
  - pipeline_version (TEXT)          -- partition label, e.g. "v1", "v2"
  - organization_id (UUID)           -- multi-tenant scope
  - doc_id (string)
  - page_number (INT)
  - chunk_text (TEXT)
  - chunk_vector (vector, 768-dim, frozen contract)
  - chunk_strategy (enum: semantic|hierarchical|late)
  - source_uri (string)
  - metadata (JSONB)

Constraints & Indexes:
  UNIQUE (pipeline_id, pipeline_version, <chunk hash>)
  INDEX ix_pipeline_chunks_pipeline_version ON (pipeline_id, pipeline_version)
  INDEX ix_pipeline_chunks_organization_id ON (organization_id)
  INDEX ix_pipeline_chunks_embedding — HNSW on chunk_vector (cosine similarity)

Isolation model: every read AND every write MUST be scoped by BOTH
  organization_id AND pipeline_version. This is a non-negotiable rule
  (CLAUDE.md §6 Forbidden Pattern #4) — an application-level, tested
  invariant rather than physical table separation.
```

**Migration path**: `0016_pipeline_chunks_shared_table.py` reads each legacy `autorag_{pipeline_id}_{version}` table (using the existing `_table_name()` naming convention), copies its rows into `pipeline_chunks` tagged with `pipeline_version` derived from the source table name, then drops the legacy table. The legacy `retrieval_chunks` SQLAlchemy model (`app/models/retrieval_chunk.py`) remains as a distinct table for pre-v4.0 retrieval-metadata rows — it was not merged into `pipeline_chunks`.

**Why this enables Apply Improvement safely**: applying a candidate configuration means rebuilding the index. Rebuilding into a brand-new physical table per attempt (the old model) would make a bounded `/optimize` loop running several iterations operationally expensive (N new tables per pipeline). The shared, partitioned table lets each iteration write a new `pipeline_version` partition cheaply while an application-level, tested invariant (never a physical boundary) guarantees no cross-version leakage.

---

## 08. AI / LLM Architecture

### Configurable Provider Chain

Chat/generation traffic routes through a chain configurable per environment via `CHAT_PROVIDER_ORDER`, resolved by `resolve_chat_provider_chain()` in `app/core/config.py`. By default, chat and embedding calls transit the **EURI gateway** (`api.euron.one`, OpenAI-compatible), not the providers' own APIs directly; a per-provider `*_BASE_URL` env var is an opt-in bypass that skips EURI and calls the provider directly (`resolve_gemini()` / `resolve_kimi()`). Default when unset:

```
User Code
  ↓
LLMService (app/services/llm_service.py)
  ├─ Route 1: Text Generation → EURI Gateway (api.euron.one, default transport)
  │    └─ Gemini Flash 3.5 (primary) → KiMi K2.6 (fallback) → Gemini 3.5 (last resort)
  ├─ Route 2: Embeddings → EURI Gateway → Gemini Embedding 2 (768-dim, frozen contract)
  └─ Route 3: Reranking → Cohere Rerank v3 (BGE-Reranker local fallback)

  (Direct-provider bypass, opt-in only: setting GEMINI_BASE_URL / KIMI_BASE_URL
  skips the EURI gateway and calls that provider's own API directly.)
```

### Failover Chain

```
Request
  ↓
EURI Gateway (default transport; skipped only if a direct *_BASE_URL is set)
  ↓
Try: Gemini Flash 3.5 (primary)
  ├─ Success → return
  └─ Rate-limited / down → try next

Try: KiMi K2.6 (fallback)
  ├─ Success → return
  └─ Rate-limited / down → try next

Try: Gemini 3.5 (last resort)
  ├─ Success → return
  └─ All fail → error
```

**(v4.0)** This failover chain is exercised identically whether the calling context is a standard `/evaluate` dispatch or an `OptimizerService`-driven Apply Improvement / Optimize iteration — no separate LLM call path exists for the Optimizer.

**Cost Optimization:**
- Gemini Flash 3.5 for fast tasks (Query Rewriter, Context Compressor, adversarial Q&A)
- Flash models for quality tasks (generation, evaluation)
- Cohere Rerank v3 for retrieval (cross-encoder)

---

## 08a. LLM Judge Architecture (ADR-012)

**Added 07-Aug-2026.** Manual golden-path testing found the RAGAS judge (Faithfulness, Answer
Relevancy, Context Precision, Answer Correctness) shared the exact same `CHAT_PROVIDER_ORDER`
failover chain as answer generation — the same provider that generated an answer also scored it,
with zero separate configuration and zero persisted record of which provider actually judged a
run. ADR-012 decouples the two:

```
Question
  ↓
Generator (chat chain, §08 above) → groq:llama-3.3-70b-versatile (primary, real .env)
  ↓
Answer
  ↓
LLM Judge (independent chain) → resolve_judge_provider_chain()
  │
  ├─ JUDGE_PROVIDER_ORDER unset → falls back to the chat chain verbatim
  │    (zero behavior change unless explicitly opted in)
  │
  └─ JUDGE_PROVIDER_ORDER set → OpenRouter → meta-llama/llama-3.3-70b-instruct (default)
       with Gemini/KiMi as real fallback
  ↓
RAGAS scoring: Faithfulness · Answer Relevancy · Context Precision · Answer Correctness
  ↓
Unified Score
```

**Implementation** (`autorag-server/app/core/config.py`, `app/services/llm_service.py`,
`app/services/ragas_service.py`):
- `resolve_judge_provider_chain()` — additive, backward-compatible: falls back to the chat
  chain's own `resolve_chat_provider_chain()` verbatim when `JUDGE_PROVIDER_ORDER` is unset.
- `LLMService.call(chain="chat"|"judge")` — the same service, a new parameter selects which
  provider chain a given call uses; no second LLM client, no duplicated failover logic.
- `_JudgeCallStats` — a new accumulator persisting `judge_provider`, `judge_model`,
  `judge_latency_ms`, `judge_tokens`, `judge_cost_usd`, `judge_total_calls`,
  `judge_successful_calls`, `judge_failed_calls`, `judge_fallback_used`, `judge_provider_chain`
  into the **existing** `evaluation_runs.ragas_metrics` JSONB column — no GraphState change, no
  new database table (both frozen contracts respected).

**P0 correctness fix found while live-verifying ADR-012**: the judge was scoring against a
heavily truncated context reconstruction (top 2 retrieved chunks × 400 characters) while
Generation used the Compressor's full, token-budgeted `compressed_context` — violating the
evaluator's core invariant that the judge must see the same evidence the generator used, and
systematically driving Faithfulness/Context Recall toward 0 on any answer whose supporting detail
lived past chunk #2. Fixed via `build_ragas_context_texts()` (`app/graph/nodes/evaluator.py`),
which sources the judge's context from `compressed_context` directly. Live re-verified on the
same query/pipeline/document, before → after: Faithfulness 0.00→**1.00**, Unified Score
0.34→**0.71**, deployment status `blocked`→**`pending_approval`**.

**Dashboard surface**: `EvaluationEngineCard` (Evaluation Center) shows Generation vs. LLM Judge
vs. Embedding vs. Reranker side by side — real data only, "Not available" wherever a field
genuinely isn't captured yet (Reranker has no stored per-pipeline setting; it's a runtime
Cohere/BGE-Reranker fallback decision, §06).

---

## 09. Evaluation & Improvement Loop — Now Three Speeds (v4.0)

### Three-Speed LLMOps

**Outer Loop** (4–6 hours)
- Trigger: Observer detects score drop > 0.05
- Path: Observer → Diagnoser → Improver → Approval → Deployer
- Action: Generate 3–5 variants; human approval required for deployment

**Inner Loop** (minutes; max 2 retries)
- Trigger: Retrieval < 0.70 on any evaluation
- Path: Evaluator → Builder (adjust chunk_size, top_k) → Re-eval
- Action: Adaptive tuning without approval

**(v4.0) Optimizer Loop** (minutes to tens of minutes, bounded)
- Trigger: User calls `POST /pipelines/{id}/optimize`, or a single manual `POST /pipelines/{id}/apply-improvement`
- Path: `OptimizerService` → apply candidate → rebuild via graph re-dispatch → re-evaluate → repeat
- Action: Fully automated apply-evaluate cycling, bounded by 4 explicit stop conditions — never open-ended

### 3-Layer Evaluation Stack

| Layer | Metric | Purpose |
| --- | --- | --- |
| Layer 1 | Unified Score (0–1) | Primary deployment gate: ≥0.85 auto-deploy, 0.70–0.84 HITL, <0.70 block — also governs every Optimizer iteration (v4.0) |
| Layer 2 | RAGAS (4 metrics) | Diagnostic: Context Precision, Recall, Faithfulness, Answer Relevancy |
| Layer 3 | Adversarial Q&A (10 Q) | Hard gate: Fabricated answer to unanswerable question = block |

**Faithfulness < 0.70 = non-negotiable hard block** (raised from 0.50 via ADR-011, 30-Jul-2026; regardless of Unified Score, and regardless of whether the score came from a standard evaluation or an Optimizer iteration — v4.0)

### Evaluation Modes (clarified 26-Jul-2026)

The 3-Layer stack above scores a single generated answer — how that answer gets triggered differs by mode:

**1. Single Evaluation** (`POST /evaluate`)
- Works on any ad-hoc query
- No Golden Dataset required
- Used by the Playground UI and quick pipeline validation

**2. Batch Evaluation** (`POST /batch-evaluations`)
- Runs against a published Golden Dataset (`evaluation_datasets` / `evaluation_dataset_versions` / `golden_questions`)
- Computes aggregate metrics across every question in the dataset version
- Fails fast if the dataset version isn't published or has no published questions

Golden Dataset creation itself is a separate, user-managed workflow (Evaluation Center) — questions can be entered one at a time or bulk-imported via CSV/JSON/JSONL, but every one is human-supplied, never auto-generated by AutoRAG. It does not happen automatically during document ingestion, and the platform does not enforce that a dataset's questions correspond to a given pipeline's documents. Full detail: PRD §8.9.

---

## 10. Security & Governance Architecture

### PII Masking

```
Raw Document
  ↓
[Ingestion Agent]
  ├─ Custom PII Detection (emails, phones, SSN, etc.)
  ├─ PII Masking (replace with [PII-EMAIL], [PII-PHONE], etc.)
  └─ Flag in audit_log
  ↓
Masked Document (never PII exposed downstream)
```

**(v4.0)** This same PII masking runs unmodified during any Apply Improvement / Optimize rebuild — the rebuild re-reads the same already-masked documents from Supabase Storage; no re-masking or re-upload is needed, and no new PII exposure surface is introduced.

### Audit Log — INSERT-ONLY

14 event types recorded, never modified or deleted — verified verbatim against
`APPROVED_EVENT_TYPES` in `autorag-server/app/models/audit_log.py` and its DB-level
CHECK constraint (migration 0011) directly, 25-Jul-2026. **(v4.0)** No new event type
was required — Apply Improvement / Optimize / Rollback actions reuse `eval_completed`
and `rollback_triggered` as appropriate, each carrying its own `x_trace_id`.

**Corrected 31-Jul-2026**: the actual mechanism (migration `0004_audit_log_trigger.py`) is a
`BEFORE UPDATE`/`BEFORE DELETE` trigger calling a PL/pgSQL function that `RAISE EXCEPTION`s with
SQLSTATE `P0001` — not a silent no-op rule. Verified directly against the migration file during
the 31-Jul-2026 Alembic migration audit.

```sql
CREATE FUNCTION block_audit_log_mutation() RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'audit_log is INSERT ONLY -- UPDATE and DELETE are permanently prohibited. '
        'Attempted operation: % on row id=%', TG_OP, COALESCE(OLD.id::text, 'unknown')
        USING ERRCODE = 'P0001';
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_log_block_update BEFORE UPDATE ON audit_log
    FOR EACH ROW EXECUTE FUNCTION block_audit_log_mutation();
CREATE TRIGGER trg_audit_log_block_delete BEFORE DELETE ON audit_log
    FOR EACH ROW EXECUTE FUNCTION block_audit_log_mutation();
```

Event types: `pipeline_created`, `pipeline_updated`, `ingest_started`, `ingest_completed`,
`eval_started`, `eval_completed`, `deploy_started`, `deploy_completed`,
`rollback_triggered`, `hitl_approved`, `hitl_rejected`, `cost_limit_exceeded`
(12 original) + `guardrail_blocked` (13th, migration 0007, 03-Jul-2026) + `pii_redacted`
(14th, migration 0011, 13-Jul-2026, P0.7-2).

> **Correction note (25-Jul-2026)**: an earlier pass this session replaced this same
> section with a *different*, incorrect 13-name list (`ingestion_started`,
> `query_executed`, `deployment_approved`, `adversarial_blocked`, `pii_detected`, etc.)
> believing the original 14-name list was fabricated. That belief was itself wrong —
> confirmed by reading `app/models/audit_log.py` and `migrations/versions/0011_audit_log_add_pii_redacted.py`
> directly. The list above is the real one, re-verified against source, not against
> another document.

### (v4.0) Version Isolation as a Governance Rule

Every read and write against `pipeline_chunks` must be scoped by both `organization_id` and `pipeline_version`. This is codified as `CLAUDE.md` §6 Forbidden Pattern #4 — non-bypassable, enforced by integration tests, not just documentation.

---

## 11. Deployment Architecture — ECR + ECS Fargate

Version 4.0 introduces no changes to the deployment architecture below — Apply Improvement, Optimize, and Rollback operate entirely at the application/data layer, not the infrastructure layer. Pipeline-version rollback (`POST /pipelines/{id}/rollback`) is distinct from and does not touch the ECS-level Blue/Green rollback described here.

### CI/CD: 8-Stage Gate Chain

```
Stage 1: Lint (ruff + mypy + ESLint)
Stage 2: Unit Tests (pytest + Vitest)
Stage 3: Integration (real Supabase + Redis, including pipeline_chunks isolation tests)
Stage 4: Build + ECR Push (Docker + immutable SHA tags)
Stage 5: ECS Staging Deploy (rolling update)
Stage 6: Smoke Tests (health + Unified Score check)
Stage 7: Manual Approval Gate (human reviewer)
Stage 8: ECS Production Blue/Green (switch traffic; auto-rollback)
```

### Blue/Green Deployment

```
Old (Blue) Task
     ↓
New (Green) Task (running in parallel)
     ↓
10-minute Canary Window
  ├─ Monitor: error_rate, p95_latency, Unified Score drop
  └─ If any breach → Rollback to Blue
     ↓
Auto-Cleanup: Shut down Blue after success
```

---

## 12. Observability & LLMOps

> **Added 31-Jul-2026 — Observability restructure (30-Jul-2026)**: the platform standardized on 2
> development modes (Mode 1 Development / Mode 2 Production Simulation, backend port unified to
> 8000 in both), added MLflow as a first-class local service in both modes, and exported 5 RAGAS
> sub-metrics (Faithfulness, Context Precision, Context Recall, Answer Relevancy, Recall@5) to
> Prometheus/Grafana alongside a correctly-named `autorag_unified_score` Gauge (`autorag_org_score_avg`
> kept as a deprecated alias). Separately, a real bug (**O-5**) was found and fixed during this
> session's live Phase B validation: the Grafana datasource provisioning file never pinned
> `uid: prometheus`, so both dashboards (`autorag-overview`, `autorag-aiops`) showed "No data" on
> every panel despite Prometheus itself being healthy — caught only via real browser screenshots,
> not API-level checks. Full detail: `.claude/docs/CHANGELOG.md`'s `[30-Jul-2026]` entry and
> `verification/qa/releases/v4.0/evidence/OBSERVABILITY_RESTRUCTURE_30JUL2026_VALIDATION.md`.

### Full Stack (Implemented)

- **Logs**: AWS CloudWatch (ECS native)
- **Metrics**: Prometheus → Grafana (2 dashboards: overview + 8-panel AIOps) + CloudWatch basic metrics — as of 30-Jul-2026, includes 5 RAGAS sub-metrics and the corrected `autorag_unified_score` Gauge (see note above)
- **Tracing**: X-Trace-ID propagation through all 9 agent nodes + audit_log, including Optimizer-driven dispatches (v4.0)
- **Errors**: Grafana Alerting + CloudWatch Alarms (error_rate > 1%, p95 > 3s, score < 0.85)
- **Alerts**: Grafana Alerting → SNS; Observer Agent reads Prometheus metrics for auto-rollback

### Phase 2 (Extended Observability — Planned)

- OpenTelemetry (richer agent-level spans with span linking)
- Loki (richer log querying and correlation)
- Grafana Alerting → Slack / PagerDuty (beyond SNS)

### Key Metrics

```
- UnifiedScore (current, 7-day trend)
- QueryLatency (p50, p95, p99)
- ErrorRate (% of failed queries)
- TokenCost (per query, daily total)
- DeploymentRollbacks (count, reasons)
- AgentRetries (count, success rate)
- (v4.0) OptimizationIterations (count per run, stop reason distribution)
```

### Rule 86 Prometheus Metrics (app/metrics.py)

Agent cost/latency metrics exported by the FastAPI service — set unchanged in v4.0, exercised identically by Optimizer-driven dispatches:

```
autorag_agent_cost_usd_total{agent_name, provider}       — cumulative cost per agent
autorag_agent_latency_ms{agent_name}                      — histogram (p50/p95/p99)
autorag_agent_tokens_total{agent_name, provider, token_type} — prompt/completion tokens
autorag_cache_hits_total{agent_name}                      — cache hit counter
autorag_cache_misses_total{agent_name}                    — cache miss counter
autorag_cache_latency_ms{agent_name}                      — cache retrieval latency
autorag_provider_failures_total{provider}                 — LLM provider error count
autorag_provider_switch_total{from_provider, to_provider} — failover events
autorag_provider_rate_limit_total{provider}               — rate limit hit counter (declared, not yet instrumented anywhere)
autorag_provider_timeout_total{provider}                  — timeout counter (declared, not yet instrumented anywhere)
```

> **Corrected 07-Aug-2026** (full observability-stack audit): `autorag_agent_tokens_total` was
> declared here and queried by two real Grafana panels ("Token Usage by Agent," "Token
> Consumption Rate") since Rule 86 was written, but nothing in the codebase ever incremented it —
> both panels were permanently empty. Fixed: `LLMService` (`app/services/llm_service.py`) now
> increments it right next to `autorag_agent_cost_usd_total`/`autorag_agent_latency_ms`, using the
> same `prompt_tokens`/`completion_tokens` values Rule 86 already mandates capturing per call.
> `autorag_provider_rate_limit_total`/`autorag_provider_timeout_total` remain declared but
> unused — a real product decision on whether they're still needed is pending, not yet fixed.
>
> Separately, the 4 guardrail security metrics (`autorag_guardrail_pii_detections_total`,
> `_injection_blocks_total`, `_jailbreak_blocks_total`, `_output_blocks_total`) are correctly
> instrumented but live exclusively inside `GuardrailPipeline`
> (`app/guardrails/middleware/guardrail_pipeline.py`), which is confirmed dead code — never
> instantiated in the real request path (`app/graph/nodes/evaluator.py`'s own comment: "rather
> than instantiating the (dead) GuardrailPipeline class"). These metrics never fire in production.

Observer Agent reads these metrics to detect cost regression and trigger rollback. Full scrape config: `observability/prometheus/prometheus.local.yml` (Mode 1) / `prometheus.dev.yml` (Mode 2).

> **MLflow container networking (07-Aug-2026)**: in Mode 2 (fully Dockerized), `autorag-server`
> reaches Redis and MLflow via their Compose **service names**
> (`redis://redis:6379`, `http://mlflow:5000`), not `localhost` — `docker-compose.yml`'s
> `environment:` block overrides both explicitly. A real gap shipped and was fixed the same day:
> `MLFLOW_TRACKING_URI` had no such override, so the `.env`/`config.py` default
> (`http://localhost:5000`, correct only for Mode 1's native backend) meant "this container's own
> loopback" inside the Mode 2 container — every MLflow log call silently failed to connect
> (caught and retried per Rule 86, no crash, but zero runs ever reached MLflow's UI in Mode 2).

---

## 13. Resilience & Failover Design

### Circuit Breaker Pattern

```
Provider healthy
  ↓
[Track failures]
  ├─ Failure count < 3 → continue
  └─ Failure count >= 3 → Circuit OPEN

Circuit OPEN
  ├─ Fast-fail (no request attempt)
  └─ After 60 seconds → try again (half-open)

Half-Open
  ├─ One request attempt
  ├─ Success → Circuit CLOSED (resume)
  └─ Failure → Circuit stays OPEN
```

### Automatic Retries with Exponential Backoff

```
Attempt 1: immediate
Attempt 2: 1 second delay
Attempt 3: 2 second delay
Max attempts: 3
If all fail: escalate error
```

**(v4.0) Optimizer-specific resilience**: an `/optimize` loop is resumable at the iteration boundary — each iteration's `pipeline_versions` row and `eval_completed` audit event are committed before the next iteration begins, so a process restart mid-loop does not require re-running already-completed iterations. (Corrected 31-Jul-2026: the original claim referenced a dedicated `optimization_runs` row, which does not exist — see §04's correction note.)

---

## 14. Technology Stack

| Layer | Technology | Rationale |
| --- | --- | --- |
| **Backend** | Python 3.11 + FastAPI + Uvicorn | Async-first, type-safe, production-grade |
| **Orchestration** | LangGraph + Redis | Explicit state machine; async coordination |
| **(v4.0) Optimization orchestration** | OptimizerService (services layer, Python) | Repeated whole-graph dispatch; no new orchestration framework introduced |
| **Frontend** | Next.js 15 + TypeScript + Tailwind | App Router; component-driven; light-first (ADR-008) |
| **Database** | Supabase PostgreSQL 15 | Managed; UUID v7 PKs; audit log support |
| **Vectors** | Supabase Vector (pgvector) | HNSW indexing; 768-dim embeddings; **(v4.0)** shared, versioned `pipeline_chunks` table |
| **File Storage** | Supabase Storage | Managed; unified with DB |
| **Cache** | Redis 7 | Cache, rate limiting, coordination/locks — not checkpoints (confirmed 26-Jul-2026) |
| **LLM Gateway** | EURI (`api.euron.one`, OpenAI-compatible) | Default transport for chat + embeddings; direct-provider bypass is opt-in via `*_BASE_URL` env vars |
| **Primary LLM** | Gemini Flash 3.5 | Fast, cost-efficient, production-grade — first in the configurable provider chain |
| **Fallback LLM** | KiMi K2.6 | Independent provider; different rate limits |
| **Embeddings** | Gemini Embedding 2 | 768-dim; production-standard; frozen contract |
| **Reranking** | Cohere Rerank v3 | Cross-encoder; best ROI improvement |
| **PII Masking** | Custom (built-in) | Full control; no external dependency |
| **Experiment Tracking** | MLflow | Hyperparameter history; reproducible runs |
| **Deployment** | AWS ECS Fargate | Serverless; no node management; native logging |
| **Container Registry** | AWS ECR | Immutable SHA tags; easy rollback |
| **Infrastructure as Code** | Terraform | Reproducible; version-controlled |
| **CI/CD** | GitHub Actions | Native to repo; 8-stage pipeline |
| **Monitoring** | CloudWatch + Prometheus/Grafana | Full observability stack live from launch |

---

## 15. Conclusion

AutoRAG v4.0 is a production-ready, closed-loop RAG quality system built on:

- **Unified Infrastructure**: One database (Supabase), one vector store, one configurable provider chain
- **Explicit Orchestration**: LangGraph state machine — unchanged in v4.0, extended (not replaced) by the OptimizerService
- **Stateless Agents**: All state flows through GraphState; easy to test and debug
- **Safety First**: Faithfulness blocks deployment; adversarial hallucination blocks — enforced identically inside Optimizer iterations
- **Immutable History**: Every action recorded; audit trail never deleted
- **(v4.0) Immutable Version Isolation**: every applied pipeline configuration's vector data is structurally scoped and cannot corrupt another version's
- **(v4.0) Bounded Autonomy**: the Optimizer never runs indefinitely and never bypasses the Unified Score gate
- **Resilience**: Automatic failover, circuit breakers, blue/green deployment

The architecture delivered Phase 1 MVP (26 June 2026) on ECS Fargate with zero Kubernetes overhead, and extended it with real closed-loop optimization (Version 4.0, 20-Jul-2026) without any change to that deployment model, and gracefully scales to Kubernetes and multi-tenant SaaS in Phase 2.

---

# Glossary of Technical Terms

**Adversarial Q&A**: A set of 10 unanswerable questions used to test if the pipeline hallucinates (invents answers). Essential for safety validation.

**AI Insights** *(Phase E2, extended through 02-Aug-2026)*: A shared dashboard component on 11 screens (Observer, Diagnoser, Improver, Evaluation Results, Evaluation Dashboard, Deploy, Pipeline Evolution, Experiments, Audit Logs, Dashboard, Query Playground) that derives a Summary, Key Findings, Recommendations, and one Next Best Action entirely client-side from data the page already fetched. Deterministic; no LLM call, no new backend endpoint.

**Apply Improvement** *(v4.0)*: Directly applying an Improver agent's recommended configuration via `OptimizerService` — rebuilds the index and re-evaluates without manual re-implementation.

**Audit Log**: A permanent, append-only record of every action. Nothing can be modified or deleted—only appended.

**Blue/Green Deployment**: Running two identical environments (Blue=old, Green=new) in parallel. Traffic switches to Green; Blue acts as fallback for quick rollback.

**Chunking**: Breaking long documents into smaller pieces that fit the LLM context window and can be retrieved independently.

**Circuit Breaker**: A safety mechanism that stops sending requests to a failing service. After the service recovers, gradually restores traffic.

**Cohere Rerank v3**: A cross-encoder model that re-scores the top-20 retrieved documents to select the best 5. Usually improves quality by 6–10%.

**ECS Fargate**: Amazon's serverless container platform. You submit a Docker container; Amazon runs it without requiring you to manage servers.

**ECR**: Amazon's Docker image registry. Stores container images with immutable SHA tags for easy rollback.

**Faithfulness**: How factually accurate the LLM's answer is based on the retrieved context. Scores below 0.70 block deployment (non-negotiable, raised from 0.50 via ADR-011, 30-Jul-2026), including mid-Optimizer-loop (v4.0).

**Gemini Flash 3.5**: Google's fast, efficient language model. Primary LLM for generation, evaluation, and improvement suggestions.

**Gemini Embedding 2**: Google's model that converts text into numerical vectors (768 dimensions) for similarity search. Frozen contract.

**GraphState**: The central data structure passed between all LangGraph agents. Unchanged schema in v4.0.

**Hierarchical Chunking**: Large parent chunks (1024 tokens) + small child chunks (128 tokens). Retrieves children, returns parents for context. Solves Context Overflow.

**HyDE (Hypothetical Document Embeddings)**: A retrieval technique that generates a hypothetical answer first, then embeds and searches for similar real documents.

**Immutable Versioned Indexes** *(v4.0)*: The architecture (migration 0016) storing every pipeline version's vector chunks in a single shared `pipeline_chunks` table, scoped by `pipeline_version` and `organization_id`.

**Canonical Pipeline Configuration** *(ADR-013, 07-Aug-2026)*: The single-source-of-truth `PipelineConfiguration` schema (`app/schemas/pipeline_configuration.py`) that the Configurator, Improver, Compare, and Deploy surfaces all read/write consistently, replacing three independently-drifting config shapes and a real naming-drift bug (`k_value`/`overlap` vs. `retrieval_k`/`chunk_overlap`).

**KiMi K2.6**: Moonshot's language model. Used as automatic fallback in the configurable provider chain.

**LangGraph**: A framework for building explicit state machines. Each agent is a node; connections are conditional edges.

**Late Chunking**: Embedding the full document first, then chunking the vectors. Vectors carry full-document context. Best for cross-referenced documents.

**Latency**: How long a query takes end-to-end. We penalize queries over 3 seconds to avoid user frustration.

**LLM Judge** *(ADR-012, 07-Aug-2026)*: The provider chain that scores a generated answer (RAGAS: Faithfulness, Answer Relevancy, Context Precision, Answer Correctness) — decoupled from the Generation chain that produced the answer. Defaults to falling back to the chat chain verbatim (`resolve_judge_provider_chain()`) unless `JUDGE_PROVIDER_ORDER` is explicitly set (OpenRouter → Meta Llama 3.3 70B Instruct by default when opted in).

**OptimizerService** *(v4.0)*: The services-layer component (`app/services/optimizer_service.py`) driving repeated whole-graph dispatches to apply, rebuild, and re-evaluate pipeline configurations. Not a 10th LangGraph node.

**pgvector**: PostgreSQL extension for vector storage and similarity search. Used inside Supabase for fast embedding lookup.

**RAGAS**: A library of evaluation metrics (Context Precision, Context Recall, Faithfulness, Answer Relevancy) that diagnose retrieval quality.

**Retrieval Recall@5**: The percentage of relevant documents found in the top-5 results. Target: ≥ 0.80 (alert-only, lowered from 0.85 on 30-Jul-2026; 0.85 remains a stretch goal).

**Semantic Chunking**: Splitting text at natural boundaries where embedding similarity drops. Preserves meaning within chunks. Best for narratives.

**Supabase**: A managed database platform built on PostgreSQL. Includes database, vector storage (pgvector), and file storage—all in one service.

**Unified Score**: A composite metric (0–1) measuring RAG pipeline quality. Formula: 0.25×Retrieval + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost. Governs Optimizer iterations identically to standard deployment (v4.0).

**Vector Database**: A database optimized for storing and searching numerical vectors (embeddings). Used to find documents similar to a user's query.

**X-Trace-ID**: A unique identifier that travels with a request from API → LangGraph → logs → metrics, including through OptimizerService dispatches (v4.0).

AutoRAG  |  Architecture v4.0  |  Euron AI Product Engineering 2.0  |  21-Jul-2026 (Phase E2 update 01-Aug-2026; ADR-012/ADR-013/observability-audit update 07-Aug-2026)

CONFIDENTIAL — For Engineering & Product Review
