# AutoRAG Architect — Master AI Engineering Operating Contract

*File created by Mahesh Kumar, Project Lead.*

**Version**: v4.0 (MVP) | **Status**: SOT Aligned | **Updated**: 07-Aug-2026 (IST) — **[ADR-013](adr/013-canonical-pipeline-configuration.md) Step 4 — ADR-013 rollout complete: backend-normalized Compare + real Current Configuration.** A dedicated gap-analysis audit of Compare and `CurrentConfiguration.tsx` against ADR-013 (no code changed until the audit was reviewed and approved) found the real remaining scope was bigger than the Deprecated-fields cleanup originally planned: **Compare** (`lib/pipeline-history.ts`) had a real regression Step 2 introduced — Step 2 renamed every real config *writer* to canonical key names but never touched this *reader*, which kept reading the legacy `overlap`/`k_value` names, silently showing "—" for Retrieval K/Overlap on any version created after Step 2 shipped. **`CurrentConfiguration.tsx`** was worse than just showing Deprecated fields — its `extractConfig()` hardcoded 4 of 5 displayed fields (`reranker_enabled`, `retrieval_k`, plus the Deprecated `dense_weight`/`hybrid_ratio`) to static defaults regardless of the pipeline's actual persisted config, once a real data source (`current_config`, already fetched on the same page) existed to read instead. Root-cause fix (commit `8b36a33`): new `PipelineConfiguration.normalize_snapshot()` (`app/schemas/pipeline_configuration.py`) is now the single normalization implementation every real consumer shares — `PipelineService.get_active_config()`, `.list_versions_with_scores()`, and `improver_node()` (whose own private `_cfg_get()`/`_normalize_config_keys()` was deleted, not duplicated) — closing both gaps at the root instead of re-implementing alias handling per frontend file. `CurrentConfiguration.tsx` now renders only canonical fields (grouped Chunking/Retrieval/Generation/Embeddings), reading the real `current_config` directly. Live-verified against the real running stack: `CurrentConfiguration` renders real values end-to-end including a real `top_k: 5` correctly normalized and displayed as "Retrieval K: 5"; Compare's diff table shows v2's real `Chunk Overlap: 64`/`Retrieval K: 5` (previously silently "—") against v1's honest "—" for fields it genuinely never had. Zero console errors. Along the way, found and fixed an unrelated but real environment issue: the backend dev process had been running without `--reload` all session, so several earlier backend edits were never actually live until restarted per CLAUDE.md's documented command — a reminder that "verified" claims are only as good as confirming the process under test actually has the code being tested. `tsc`/`eslint`/`ruff`/`mypy` clean; backend suite 23/23, frontend suite 244/245 (the 1 failure confirmed pre-existing via `git stash`, unrelated Documents feature). This closes ADR-013's full 6-step rollout — canonical schema → naming normalization → backend-authoritative Improver UI → backend-normalized Compare/Current Configuration, all live-verified. Full record: `.claude/MEMORY.md` L-023. Previous entry (same day): **ADR-013 Steps 1-3 — canonical `PipelineConfiguration` schema, naming-drift fix, backend-authoritative Improver UI.** An Improver Workspace audit found two competing, non-overlapping configuration schemas (a client-side `lib/variant.ts` derivation vs. the real backend `variant_config`) — an initial audit draft misclassified `reranker_enabled` as Experimental and the dead `POST /api/v1/configurator` route as live; a live-configuration trace (UI → payload → backend → runtime, every hop verified) corrected both before any code was written, and ADR-013 carries an explicit Revision History recording the correction. **Step 1** (commit `a304507`): canonical `PipelineConfiguration` Pydantic model (`app/schemas/pipeline_configuration.py`) with a verified Active/Experimental/Deprecated status per field — `dense_weight`/`hybrid_ratio` reclassified Deprecated outright (dead `lib/wizard.ts` code, never rendered), not kept as hidden Planned fields. **Step 2** (commit `bebd0c5`): fixed a real naming-drift bug — `_VARIANT_PLAYBOOK`'s `k_value`/`overlap` renamed to canonical `retrieval_k`/`chunk_overlap` — via a read-time alias fallback (`_cfg_get()`/`_normalize_config_keys()`) so old persisted configs keep resolving correctly; not a breaking rename. **Step 3** (commit `5d3b8dc`): the Improver Workspace UI rewritten as a pure renderer of real `GET /improve/{run_id}` data — `improver_node` now computes and persists real `reason`/`trade_offs` (qualitative-only, e.g. "Higher latency and cost from retrieving more chunks," never a fabricated precise number) per candidate, and the route surfaces the pipeline's real `current_config` so the UI diffs against live values instead of re-deriving its own guess; the previous client-side `deriveProposedConfig()` is now an explicitly-labeled offline fallback shown only when the backend genuinely has no candidates yet. Live-verified via a real browser session against the real running stack (real backend, real cloud Supabase, a real hard-blocked evaluation run): 3 real candidates rendered as primary with working Apply buttons, honest "Reason not available for this run" shown correctly for pre-existing data (proving the no-fabrication design works, not a bug), zero console errors. `tsc`/`eslint`/`ruff`/`mypy` all clean throughout. **ADR-013 Step 4** (Compare + `CurrentConfiguration.tsx` canonical-fields-only cleanup) scoped in the ADR, not started — Step 3's live pass incidentally found `CurrentConfiguration.tsx` still rendering the Deprecated `dense_weight`/`hybrid_ratio` fields, a pre-existing issue logged there rather than folded into the Step 3 commit. Full record: `.claude/MEMORY.md` L-023. Previous entry (06-Aug-2026): **[ADR-012](adr/012-ai-component-configuration.md) — LLM Judge decoupled from Generation, plus a P0 evaluation-correctness fix found while live-verifying it.** Manual golden-path testing found the RAGAS judge (Faithfulness, Answer Relevancy, Context Precision, Answer Correctness) shared the exact same `CHAT_PROVIDER_ORDER` failover chain as answer generation, with zero separate configuration and zero persisted record of which provider actually judged a run. Fixed via ADR-012: `resolve_judge_provider_chain()` (falls back to the chat chain verbatim when `JUDGE_PROVIDER_ORDER` is unset — zero behavior change unless opted in), `LLMService.call(chain="chat"|"judge")`, and a new `_JudgeCallStats` accumulator persisting `judge_provider`/`judge_model`/`judge_latency_ms`/`judge_tokens`/`judge_cost_usd`/`judge_total_calls`/`judge_successful_calls`/`judge_failed_calls`/`judge_fallback_used`/`judge_provider_chain` into the existing `ragas_metrics` JSONB column (no GraphState or DB schema change — both frozen contracts respected). Default judge: OpenRouter → Meta Llama 3.3 70B Instruct, with Gemini/KiMi as real fallback. New `EvaluationEngineCard` (Evaluation Center) shows Generation vs. LLM Judge vs. Embedding vs. Reranker side by side, real data only — "Not available" rather than a fabricated label wherever a field genuinely isn't captured yet (Reranker has no stored per-pipeline setting at all; it's a runtime Cohere/BGE fallback decision). Live-verified end-to-end through the actual UI (06-Aug-2026): `judge_provider="openrouter"`, `judge_model="meta-llama/llama-3.3-70b-instruct"`, 4/4 judge calls successful, no fallback. **Separate P0 fix, found during that same live verification**: the RAGAS judge was evaluating against a heavily truncated subset of context (top 2 retrieved chunks × 400 characters, `batch_eval_max_context_chunks`/`batch_eval_max_context_chars`) while Generation used the Compressor's full token-budgeted `compressed_context` (typically thousands of tokens) — violating the evaluator's core invariant that the judge must see the same evidence the generator used, and systematically driving Faithfulness/Context Recall toward 0 on any answer whose supporting detail lived past chunk #2. Fixed via a new `build_ragas_context_texts()` (`app/graph/nodes/evaluator.py`) that sources the judge's context from `compressed_context` itself. Live re-verified, identical query/pipeline/document, before → after: Faithfulness 0.00→**1.00**, Context Recall 0.00→**1.00**, Unified Score 0.34→**0.71**, deployment status `blocked`→**`pending_approval`** (HITL band) — the exact same evidence that was previously hard-blocking deployment is now correctly scored. 5 new regression tests (`tests/unit/test_evaluator_ragas_context.py`). Shipped as two isolated commits (`f40c7e9` ADR-012 feature, `d9b5ae1` P0 fix) — different concerns, separate history, both verified live rather than left as "implemented, pending." Previous entry (03-Aug-2026): **Phase I now fully complete (6/6)**: Docker Desktop became available mid-session, enabling real live verification of I-3/I-4/I-5 rather than leaving them "implemented, pending." **I-3**: a real live query against a real multi-document pipeline found the actual bottleneck behind the previously-observed 28-34s latency — reranking is ~88% of total time (`embedding_ms=1094, retrieval_ms=189, rerank_ms=13822, generation_ms=529`), traced to `RerankService` falling back to BGE-Reranker (Cohere unconfigured by design) and cold-loading `BAAI/bge-reranker-base` from Hugging Face on first use. **I-4**: all 4 `PipelineCleanupService` integration tests executed and passing against a real local Postgres. **I-5**: live-tested 5 real mixed-type documents (2 PDF, 2 DOCX, 1 TXT) ingested into one pipeline (290 real chunks embedded via EURI); found and fixed a real bug — a document with zero extractable content (image-only DOCX) silently stayed at `status="uploaded"` forever with no error, since it fell through both the exception-based "failed" path and the chunk-contribution-based "indexed" path in `app/graph/nodes/ingestion.py`/`builder.py`. Fixed, reproduced live, and re-verified. Full suite: 587 passed, 15 xfailed (known detector limitations, expected), 2 pre-existing unrelated failures (same baseline), zero regressions. Previous entry (same day): Phase I engineering continued: **I-3** (`GET /api/v1/query`) now times embedding/retrieval/rerank/generation stages independently and logs/returns the breakdown (live number capture pending — no Docker/DB reachable this session); **I-4** — new `PipelineCleanupService` purges `pipeline_chunks`/`retrieval_chunks` for soft-deleted pipelines via `scripts/cleanup_deleted_pipeline_chunks.py`, 4 integration tests written (ruff/mypy clean, not executed — same environment blocker); **I-5** attempted, blocked (needs a live stack + real upload); **I-6** — all 21 pre-existing `ruff` findings fixed, `mypy` clean across 148 files, 452 unit tests pass. Both Phase I batches pushed to `development` (`8b84ef4`, `c4d39ed`). Previous entry (same day): Phase I engineering started (post-demo follow-ups, `.claude/TASK_TRACKER.md`'s I-1..I-6): **I-1** (single-document delete confirmation dialog) confirmed already fixed from an earlier session (commit `37ace72`); **I-2** newly fixed — Evaluation Dataset delete (`DELETE /evaluation_datasets/{id}`, already implemented on the backend) wired into `DatasetsPageClient.tsx`'s UI via a hover-reveal delete button + `AlertDialog` confirmation, calling the existing `apiClient.deleteDataset`. Separately, per explicit user instruction: the Deployment Validation Report PDF (`autorag-client/lib/pdf/ValidationReportDocument.tsx`) was redesigned against a user-supplied enterprise design critique (rated 8.8/10 as-is) — added a real Pipeline Information block, a Score Breakdown table with a Contribution column (derived from the already-persisted `ScoreProvenance`, never fabricated), a Deployment Policy reminder highlighting the active band, Recommended Actions (reusing the existing Diagnoser `RECOMMENDATIONS`/`inferPrimaryFailureCode()` logic), a positively-framed first-evaluation message in place of a bare "no production deployment" cell, an Evidence Summary, and a Pipeline Configuration Snapshot (reusing `lib/pipeline-history.ts::extractConfigView()`, the same no-fabrication config-diff logic `VersionComparison.tsx` already uses). Verified with a real rendered sample PDF via `pdftoppm`, not just a type-check — caught and fixed 2 real bugs before shipping: a long Run ID colliding with an adjacent column in a two-column appendix grid, and the pipeline name mislabeled as "Dataset." Full implementation record: `.claude/MEMORY.md` L-021. Previous entry (02-Aug-2026): A follow-up Persistence Integrity Audit (does every runtime artifact survive Generated → Persisted → Reloaded → Displayed unchanged?) found and fixed two release blockers, both now resolved and regression-tested. **SEC-001** [P0]: `evaluation_runs.unified_score`/`recall`/`quality`/`faithfulness` were `Numeric(4,3)` while `evaluation_service.py` computes `round(...,4)` (and `cost_usd` was `Numeric(10,6)` vs. a real `round(...,8)`) — Postgres silently rounded a computed `0.8495` to `0.850` on persistence, and `DeploymentService.deploy()` (the real `POST /api/v1/deploy/{run_id}` route) re-read that truncated value, authorizing as `"autonomous"` with no `approval_token` check even though the graph's own fresh in-memory value had correctly required HITL. Fixed via migration `0022` (widened to `Numeric(5,4)`/`Numeric(12,8)`, matching Python's real rounding exactly), applied to the shared Supabase Cloud dev database the same day; 12 new regression tests cover all 6 empirically-tested boundary values; full suite 566 passed (2 pre-existing unrelated failures unchanged). **P0-3**: `VersionComparison.tsx`'s config diff was fed a fabricated `PipelineWithRun` object (hardcoded `RETRIEVAL_DEFAULTS`/`GLOBAL_SCORE_WEIGHTS` matching no real persisted config key) because `PipelineHistoryPageClient.tsx` never called the real `GET /pipelines/{id}/versions` endpoint — fixed by wiring the page to the existing `usePipelineVersions()` hook and rewriting the diff to read each version's real `config_snapshot`, rendering `"—"` for any absent field. Full technical record: `.claude/specs/unified-score.md` §13.21 (gitignored, personal reference). Previous entry (30-Jul-2026): Observability restructure: standardized on 2 development modes (Mode 1 Development / Mode 2 Production Simulation, backend port unified to 8000 in both — see README.md), added MLflow as a first-class local service in both modes, exported 5 RAGAS sub-metrics (Faithfulness, Context Precision, Context Recall, Answer Relevancy, Recall@5) to Prometheus/Grafana alongside a correctly-named `autorag_unified_score` (kept `autorag_org_score_avg` as a deprecated alias). Separately, [ADR-011](adr/011-frozen-value-governance-update.md) raised two frozen deployment-gate values from ADR-004 — Faithfulness hard floor 0.50→0.70, adversarial pass rate 1.0→0.999 — and closed a pre-existing Rule 86 violation where those thresholds were hardcoded independently in 10 places instead of read from `config/production/slo.yaml`. See §9 below for the updated gate values. Previous entry (26-Jul-2026): Full 15-test UAT pass found and fixed 2 real defects blocking the golden path: a P0 (unhandled `uq_pipelines_org_name` unique-constraint violation crashing pipeline creation with a bare "Failed to fetch" — see `app/core/exceptions.py`'s `PipelineNameExistsError`) and a P1 (a single corrupted document upload could abort an entire Evaluation run for the whole pipeline, since Evaluation re-enters `ingestion_node`'s own per-file loop — fixed with per-document error isolation). Also fixed `usePipelines()`'s N+1 request fan-out (`EvaluationRepository.list_latest_by_pipeline_ids`, one batched query replacing per-pipeline detail fetches). Full root-cause chronology, live RAGAS metric verification, and the complete 15-test matrix: `verification/qa/releases/v4.0/uat/UAT_26JUL2026_v1_RESULTS.md` (tracked — `evaluation/` was a gitignored `testing/` folder at the time this was written; consolidated into the tracked `evaluation/` directory 26-Jul-2026, see MEMORY.md L-018). New future-roadmap item logged (decouple Evaluation from re-entering the ingestion graph; LLM rate-limit/cooldown strategy — Groq is the real configured primary provider via `CHAT_PROVIDER_ORDER`). Previous entry (24-Jul-2026): Version 4.0 MVP closeout — release readiness audit closed 2 Critical findings (R-054 multi-tenant authorization, R-051 dead `UnifiedScoreDrop` alert) plus Unified Score formula v1.2 (Recall/Quality sub-formulas revised to eliminate RAGAS metric double-counting — see §9 below and `specs/agents/05-evaluator.md`). Future roadmap items (previously informally called "V4") are now tracked in a single consolidated internal planning document (the former `docs/v4-product-vision.md` was retired and its content merged into it).

> This file is the **authoritative governance contract** for AutoRAG Architect.
> It is read by Claude Code, GitHub Copilot, and all AI coding agents before any implementation.
> Source precedence: **CLAUDE.md > adr/ > rules/ > specs/ > docs/ > PRD docx**

---

## 1. Project Overview

**AutoRAG Architect** is a closed-loop autonomous platform that builds, evaluates, observes, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention — using deterministic LangGraph orchestration, human-in-the-loop approvals, and an AI Control Tower for governance.

**Core value**: Elevates RAG from basic vector search to production-grade self-improving pipelines. Optimizes retrieval using a weighted **Unified Score** gate, saving weeks of manual hyperparameter tuning.

### Target Users

| Persona                         | Needs                                         | Primary Use Cases                                 |
| ------------------------------- | --------------------------------------------- | ------------------------------------------------- |
| Retrieval Engineer (Teams 2, 7) | Fast pipeline indexing, evaluation iterations | Upload → chunking strategy → metric tracking      |
| Agent Lead (Teams 3, 4)         | High-fidelity LangGraph state transitions     | Node building → state evaluation → retry tracking |
| Compliance / Security (Team 8)  | PII masking, safety validations               | Custom PII scan → adversarial testing               |
| Pipeline Deployer (Teams 1, 10) | Rollback-safe ECS deployments                 | Blue-green weight swap → Grafana monitoring        |

### 9-Agent Loop

| #   | Agent          | Responsibility                                  |
| --- | -------------- | ----------------------------------------------- |
| 1   | Ingestion      | Parse docs, PII mask, chunk, upload Supabase Storage + Vector |
| 2   | Query Rewriter | Improve vague or ambiguous user queries         |
| 3   | Builder        | Embed + index into Supabase Vector (pgvector)   |
| 4   | Compressor     | Reduce context to fit LLM token budget          |
| 5   | Evaluator      | Calculate Unified Score + RAGAS + Adversarial   |
| 6   | Observer       | Watch production latency, cost, quality         |
| 7   | Diagnoser      | Classify root cause (6 failure types, F-01…F-06) |
| 8   | Improver       | Generate better hyperparameter variants         |
| 9   | Deployer       | Blue/Green ECS Fargate deploy + auto-rollback   |

> The **Configurator** is a 6-step UI wizard (`/api/v1/configurator`) — it is NOT a LangGraph agent.

### Non-Goals

AutoRAG Architect is NOT:

- A general-purpose chatbot framework or LLM wrapper
- A low-code website builder or no-code RAG tool
- A generic vector database management UI
- A replacement for MLflow, LangSmith, or experiment trackers

---

## 2. Architecture Summary

```mermaid
flowchart TB
  subgraph clients["Clients"]
    WEB[Next.js Dashboard]
    VSC[VS Code Extension -- backlog/F-10, scaffold removed 17-Jul-2026, zero functionality built]
  end

  subgraph edge["Edge"]
    ALB[Application Load Balancer]
    WAF[AWS WAF]
  end

  subgraph aws["AWS Private Subnets"]
    ECS_API[ECS Fargate: FastAPI -- LangGraph runs in-process here today via BackgroundTasks]
    ECS_WF[ECS Fargate: LangGraph Workers -- target only, NOT yet built; see MEMORY.md L-015]
    REDIS[(Redis: Cache + Rate Limiting -- NOT a task queue, NOT a LangGraph checkpoint store)]
    SM[AWS Secrets Manager]
    PROM[Prometheus]
    GRAF[Grafana]
  end

  subgraph supabase["Supabase (Managed)"]
    SB_DB[(Supabase PostgreSQL)]
    SB_VEC[(Supabase Vector / pgvector)]
    SB_STG[Supabase Storage]
  end

  subgraph ai["AI Plane"]
    EURI[EURI Gateway -- OpenAI-compatible, default transport]
    GEM[Google Gemini Flash 3.5]
    KIMI[KiMi K2.6 fallback]
    GEM_EMB[Gemini Embedding 2]
    COH[Cohere Rerank v3]
    EURI --> GEM & KIMI & GEM_EMB
  end

  subgraph third["Integrations"]
    SG[SendGrid]
    WA[WhatsApp Wati/Twilio]
    MLF[MLflow]
  end

  WEB --> ALB
  VSC -.-> ALB
  ALB --> WAF --> ECS_API
  ECS_API --> SB_DB
  ECS_API --> SB_STG
  ECS_API --> REDIS
  ECS_API --> EURI & COH & SB_VEC
  REDIS -.-> ECS_WF
  ECS_API --> SG & WA & MLF
  ECS_API --> PROM --> GRAF
```

### Technology Stack

| Layer                      | Technology                                                              | Rationale                                        |
| -------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------ |
| Backend                    | Python 3.11, FastAPI, Uvicorn                                           | Async-first API, standard typing                 |
| Agent Orchestration        | LangGraph                                                               | Deterministic state machine; async dispatch is FastAPI `BackgroundTasks` in-process, not a Redis-backed worker pool (corrected 26-Jul-2026, see MEMORY.md L-015) |
| LLMOps                     | Grafana                                                                 | LLM performance dashboards + pipeline monitoring |
| Frontend                   | Next.js 15 + TypeScript + Tailwind CSS, App Router                      | Dashboard + server components                    |
| IDE Extension (F-10, backlog) | VS Code (TypeScript)                                                 | Developer productivity surface — deferred to a future release |
| Relational Database        | Supabase PostgreSQL                                                     | Managed PostgreSQL — operational SoR             |
| Vector Database            | Supabase Vector (pgvector)                                              | Shared `pipeline_chunks` table, versioned partitions (Version 4.0)                     |
| Object Storage             | Supabase Storage                                                        | Doc ingestion + pipeline snapshots               |
| Cache / Queue              | Redis                                                                   | Cache, rate limiting, short-lived coordination/locks — **not** a task queue and **not** a LangGraph checkpoint store (corrected 26-Jul-2026: no `checkpoints` table exists in the live database, confirmed via direct query; see MEMORY.md L-015/L-020) |
| LLM Gateway                | **EURI** (`api.euron.one`, OpenAI-compatible) — default transport for every chat/embedding call unless a provider-specific `*_BASE_URL` override is explicitly set (`app/core/config.py`'s `resolve_gemini()`/`resolve_kimi()`) | Single-key routing for the failover chain below; corrected 31-Jul-2026 — this row and the architecture diagram previously omitted EURI entirely, implying direct Google/KiMi calls. `EURI_API_KEY` (or the legacy `GEMINI_API_KEY`/`KIMI_API_KEY` fallback) is the one credential that matters in this mode; a real, paid tier is required in production (see `KI-001` — free-tier EURI has a 100k-token/day embedding quota) |
| Primary LLM                | **Code default** (`Settings.chat_provider_order`): Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5, all via EURI. **Currently active in the real, shared `.env`** (confirmed 31-Jul-2026): `CHAT_PROVIDER_ORDER=groq,gemini,kimi` — Groq direct (`llama-3.3-70b-versatile`) primary, Gemini via a direct-Google bypass (`GEMINI_BASE_URL` set) second, EURI-routed KiMi third. This override dates to 18-Jul-2026, when EURI's free-tier daily quota (100k tokens) was exhausted mid-session (`KI-001`) — the team moved Groq to primary and bypassed EURI for Gemini rather than wait for the next day's reset. Both orderings are valid, fully-supported configurations; which one is live is a `.env` fact, not a code fact — check `CHAT_PROVIDER_ORDER` in the actual environment before assuming either. | Failover chain, resolved by `CHAT_PROVIDER_ORDER` (`resolve_chat_provider_chain()` in `app/core/config.py`, since 17-Jul-2026); the direct-provider bypass (skip EURI, call Gemini/KiMi/Groq APIs directly) is opt-in via `*_BASE_URL` env vars, also added 17-Jul-2026 |
| Embeddings                 | Gemini Embedding 2, routed via EURI by default                          | Production embedding standard; frozen at 768 dimensions regardless of transport |
| Reranking                  | Cohere Rerank v3 → BGE-Reranker (fallback)                              | Cross-encoder retrieval filter                   |
| PII Masking                | Custom PII Detection & Masking Functions                                | Mandatory at ingestion boundary                  |
| Experiment Tracking        | MLflow                                                                  | Hyperparameter + score history                   |
| Notifications              | SendGrid (email) + WhatsApp (Wati/Twilio)                               | Approval gate alerts + real-time comms           |
| Cloud Infrastructure       | AWS ECS Fargate, ECR, ALB, WAF, CloudWatch, Secrets Manager            | Production container hosting                     |
| Infrastructure as Code     | Terraform                                                               | Reproducible cloud provisioning                  |
| Monitoring & Observability | Prometheus + Grafana                                                    | Metrics collection + dashboards                  |
| API Testing                | Postman                                                                 | Endpoint validation + integration testing        |
| CI/CD                      | GitHub Actions                                                          | 8-stage automated pipeline                       |

---

## 3. Engineering Governance — 18 Coding Rules

All code suggestions follow these non-negotiable rules. Full enforcement detail: **[rules/coding-standards.md](rules/coding-standards.md)**

| #   | Rule                    | Enforces                                                                                                                        |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 00  | Global Architect        | Clean architecture, separation of concerns, modularity                                                                          |
| 10  | Backend FastAPI         | Thin routes, services, repositories, async-first                                                                                |
| 20  | Frontend Next.js        | TypeScript, small components, server-first                                                                                      |
| 25  | Frontend UI Design      | Colors, typography, spacing, dark mode, responsive                                                                              |
| 30  | Database PostgreSQL     | UUID v7 PKs, migrations, constraints, soft-delete                                                                               |
| 35  | API Contracts           | Versioned APIs, typed schemas, consistent errors                                                                                |
| 40  | Cache Redis             | Intentional TTLs, wrapped access, cache invalidation                                                                            |
| 45  | Environment Config      | Validate at startup, centralized config, no secrets                                                                             |
| 50  | RAG System              | Advanced chunking, 4-stage retrieval, 3-layer eval                                                                              |
| 55  | Data & Model Versioning | Versioned datasets, reproducible runs, tracking                                                                                 |
| 60  | Agents                  | LangGraph DAG, stateless nodes, PII-masked, X-Trace-ID                                                                          |
| 70  | Security                | No hardcoded secrets, injection resistance, validation                                                                          |
| 80  | Testing & Quality       | All production graph transitions must have integration tests; no critical hallucination on approved adversarial benchmark suite |
| 85  | Error & Observability   | Structured logs, tracing, health checks                                                                                         |
| 86  | Agent Cost & Latency    | Token capture per LLM call, cost only in `llm_service.py`, `x_trace_id` naming, `CostGuardrail` + `TokenGuardrail`, env-specific budgets, MLflow + Prometheus export |
| 90  | DevOps & Deployment     | ECS Fargate, 8-stage CI/CD, auto-rollback                                                                                       |
| 95  | Documentation Standards | Saffronyx Elite format, stage-folder exports                                                                                    |
| 99  | Response Style          | Minimal changes, production code only, no fluff                                                                                 |

---

## 4. Repository Governance (.claude/)

The `.claude/` directory is the **AI Engineering Operating System** for this project.
Source precedence: **CLAUDE.md > adr/ > rules/ > specs/ > docs/ > PRD docx**

| Path                        | Purpose                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| `CLAUDE.md`                 | **This file** — master governance contract                         |
| `adr/`                      | Architectural Decision Records (13, incl. ADR-013, 07-Aug-2026) — technology choices with rationale |
| `rules/`                    | Numbered engineering policies (00–99)                              |
| `rules/coding-standards.md` | Full 18-rule enforcement specification                             |
| `specs/`                    | Deep technical implementation SoT                                  |
| `docs/`                     | Human-readable project knowledge base                              |
| `prompts/`                  | AI workflow prompts (review, refactor, debug, UI)                  |
| `agents/`                   | AI role definitions (code-reviewer, security-auditor)              |
| `commands/`                 | Automation shortcuts (`/project:standup`, `/project:deploy`)       |
| `skills/`                   | Reusable task playbooks (one skill per agent/feature)              |
| `hooks/`                    | Claude Code PostToolUse hooks (lint-on-edit)                       |
| `scripts/`                  | Utility scripts (post-edit-check)                                  |
| `PLAN.md`                   | 8-Phase roadmap (Phase A–H) + 28-engineer specialist matrix |
| `MEMORY.md`                 | Operational learnings, recurring issues, institutional memory      |

### Detailed Specifications

| Spec                             | Path                                                       |
| -------------------------------- | ---------------------------------------------------------- |
| Technology Stack                 | [specs/stack.md](specs/stack.md)                           |
| AWS Infrastructure               | [specs/aws-infrastructure.md](specs/aws-infrastructure.md) |
| Database Schema + Data Lifecycle | [specs/database.md](specs/database.md)                     |
| API Design                       | [specs/api-design.md](specs/api-design.md)                 |
| Third-Party Integrations         | [specs/integrations.md](specs/integrations.md)             |
| Deployment & Operations          | [specs/deployment.md](specs/deployment.md)                 |
| Frontend App                     | [specs/frontend.md](specs/frontend.md)                                 |
| **Unified Score & Evaluation (code-verified)** | `specs/unified-score.md` — **gitignored, personal reference only (02-Aug-2026)**, not present in fresh clones. 01-Aug-2026 runtime audit: exact formula/metric implementations, cost-accounting fix (G-9), hardcoded-threshold fix (G-10), full implementation/verification record. |
| **Frontend Design System** | [docs/frontend_design.md](docs/frontend_design.md) — color tokens, typography, components, animation, agent colors, screen map (SOT for all UI screens) |
| **Agent Interface Contracts**    | [specs/agents/](specs/agents/) — one file per agent        |
| **E2E Testing Guidelines**       | [docs/e2e-testing-guidelines.md](docs/e2e-testing-guidelines.md) — REQUIRED reading before writing any new Playwright spec: every test must be self-contained (create fresh pipelines/datasets, reference by captured ID, never by list position or display name) |

### Development Workflow Prompts

| Prompt          | Path                                                                 | When to Use                 |
| --------------- | -------------------------------------------------------------------- | --------------------------- |
| Code Review     | [prompts/review-code.md](prompts/review-code.md)                     | Before every PR merge       |
| Refactor Guide  | [prompts/refactor-messy-code.md](prompts/refactor-messy-code.md)     | Behavior-preserving cleanup |
| Debug Guide     | [prompts/debug-any-bug.md](prompts/debug-any-bug.md)                 | Systematic bug fixing       |
| Frontend Design | [prompts/frontend-design-guide.md](prompts/frontend-design-guide.md) | UI/UX standards             |

### Repository Layout

```
/                           ← repo root
├── README.md               ← full setup guide
├── Makefile                ← make lint / test / format / setup / sync-check
├── docker-compose.yml      ← Cloud mode (default): backend uses Supabase Cloud
├── docker-compose.local.yml ← Local-mode override: adds local Postgres
├── .env.example            ← self-serve template for individual local testing (reintroduced 17-Jul-2026, commit `f3de0d9`, verified against `app/core/config.py`'s `Settings`)
├── .env                    ← real, filled-in root env file — leads distribute directly for shared dev/staging/production work, git-ignored
│
├── autorag-server/                ← FastAPI + LangGraph workers (Python 3.11)
│   └── .env                ← real, filled-in backend env file — leads distribute directly, git-ignored
├── autorag-client/               ← Next.js 15 dashboard (TypeScript)
│   └── .env                ← real, filled-in frontend env file — leads distribute directly, git-ignored
│   (vscode-extension/ removed 17-Jul-2026 — F-10 backlog;
│    recreate the scaffold when picked up)
│
├── infra/                  ← all AWS infrastructure as Terraform code
│   ├── bootstrap/          ← one-time account setup
│   ├── modules/            ← vpc, ecs_fargate, ecr, alb, iam_core
│   └── environments/       ← dev.tfvars.example, staging.tfvars.example
│
├── architecture/           ← human-readable architecture entry point (links into .claude/)
│   ├── README.md           ← navigation index for leads + reviewers
│   └── adr-index.md        ← all 9 ADRs summarized
│
├── observability/          ← Prometheus + Grafana + alert rules + SLO definitions (Team 6)
│   ├── prometheus/         ← scrape configs for FastAPI + LangGraph workers
│   ├── grafana/dashboards/ ← JSON dashboard exports
│   ├── alerts/             ← alert rules (error_rate > 1%, p95 > 3s, score < 0.85)
│   └── slo/                ← SLO targets and burn rate thresholds
│
├── security/               ← security scanning configs + AI guardrails governance
│   ├── .gitleaks.toml      ← secret scanning (Supabase keys, AWS creds, private keys)
│   ├── bandit.yaml         ← Python SAST config
│   ├── dependency-policy.md ← package addition rules (CVE thresholds, licenses)
│   └── guardrails/         ← AI safety governance: policies, red-team datasets (Team 8)
│       ├── policies/       ← pii-policy, hallucination-policy, compliance-policy
│       └── test-datasets/  ← adversarial-qa.json, jailbreak-prompts.json,
│                              injection-prompts.json (draft, pending Team 8 review —
│                              see guardrails/README.md)
│
├── scripts/                ← dev-setup.sh/ps1, check-stack-sync.sh/ps1
├── project_docs/           ← formal signed-off documents (BRD, PRD, Architecture, HLD, LLD + PROJECT_TREE)
│
├── .claude/                ← AI Engineering Operating System (this directory)
│   ├── CLAUDE.md           ← master governance contract (this file)
│   ├── PLAN.md             ← 8-phase roadmap (Phase A–H) + 28-engineer team assignments
│   ├── TASK_TRACKER.md     ← unified execution board (includes task naming convention)
│   ├── MEMORY.md           ← institutional memory index
│   ├── adr/                ← 13 Architectural Decision Records
│   ├── rules/              ← 18 numbered coding rules
│   ├── specs/              ← deep technical implementation SoT (AI reads these)
│   ├── docs/               ← human-readable knowledge base
│   ├── prompts/            ← AI workflow prompts
│   ├── agents/             ← AI role definitions
│   ├── commands/           ← slash command shortcuts
│   ├── skills/             ← reusable task playbooks
│   └── hooks/              ← PostToolUse hooks (lint-on-edit.ps1)
│
└── .github/
    └── workflows/
        ├── lint.yml        ← Stage 1: ruff + mypy + ESLint (every push/PR)
        ├── test.yml        ← Stage 2-3: pytest + Vitest + integration (every push/PR)
        ├── security.yml    ← gitleaks + bandit + pip-audit (every push + daily)
        ├── deploy.yml      ← Stages 4-8: build → ECR → ECS → approval → production
        └── infra.yml       ← terraform validate + plan (infra/** changes only)
```

> AI agents: always resolve paths relative to this layout. Do not invent directories. If a target path does not exist, create it inside the correct tree above — never at repo root.
> The `architecture/` folder is human-facing only — do not use it as source of truth. Use `.claude/specs/` and `.claude/adr/` instead.

### Monorepo Rules

- Shared TypeScript types live in `autorag-client/types/` — no duplicated DTOs across frontend and extension
- OpenAPI-generated autorag-client types preferred over hand-written interface files
- Environment variables for shared dev/staging/production work are distributed as real, pre-filled `.env` files by project leads; a self-serve root `.env.example` template also exists for individual local testing (reintroduced 17-Jul-2026, commit `f3de0d9`)
- Services must be independently testable with no cross-package runtime dependencies
- One domain per package; no cross-domain imports without an explicit adapter

---

## 5. Quick Start

```bash
# 1. Shared dev/staging/production work: get your real, pre-filled .env file
# directly from the project leads. Place it at repo root as .env, and copy the
# same file into autorag-server/ and autorag-client/.
# Individual local testing: copy .env.example to .env and self-serve your own
# free Supabase project + API keys instead (no lead needed).

# 2. Install all dependencies
make setup                    # uv sync --all-groups + npm install

# 3. Activate pre-commit hooks
uv add --group=dev pre-commit && pre-commit install

# 4. Start local services
docker compose up -d          # Redis only by default (Supabase Cloud direct, no local Postgres —
                               # resolved 16-Jul-2026, see §5 Environment Matrix `local` row below).
                               # For an explicit local Postgres mirror instead:
                               # docker compose -f docker-compose.yml -f docker-compose.local.yml up -d

# 5. Start autorag-server
# Note (corrected 26-Jul-2026, session 6 — 2-mode restructure): both dev
# modes now standardize on port 8000 (autorag-client/.env's
# NEXT_PUBLIC_API_URL matches). The earlier 8001/8000 split was retired
# along with the old 5-mode structure -- see CLAUDE.md's Quick Start below
# and .claude/docs/CHANGELOG.md for the migration rationale.
cd autorag-server && uv run uvicorn app.main:app --reload --port 8000

# 6. Start autorag-client (new terminal)
npm run dev --workspace=autorag-client
```

| URL                             | Purpose            |
| ------------------------------- | ------------------ |
| http://localhost:3000           | Next.js Dashboard  |
| http://localhost:8000/docs      | FastAPI Swagger UI |
| http://localhost:8000/health    | Health check       |
| https://app.supabase.com | Supabase Dashboard (Vector + DB + Storage) |

### Environment Matrix

| Environment  | Purpose                                      | LLM Provider                                             | Database                         | Vector Store               | Notes                                                              |
| ------------ | -------------------------------------------- | -------------------------------------------------------- | -------------------------------- | -------------------------- | ------------------------------------------------------------------ |
| `local`      | Individual developer workstation             | Gemini 3.5 (last resort)                                 | Supabase Cloud (dev tier)         | Supabase Vector (dev tier) | **Resolved 16-Jul-2026**: `docker-compose.yml` now defaults to Supabase Cloud (matches every real `.env` and non-Docker `uvicorn --reload` session). A local, disposable Postgres mirror is still available as an explicit opt-in via `docker compose -f docker-compose.yml -f docker-compose.local.yml up` — see [docs/case-study-large-document-ingestion-16jul2026.md](docs/case-study-large-document-ingestion-16jul2026.md) for how the earlier discrepancy was found. Redis remains genuinely local in both modes. |
| `dev`        | Shared integration branch (`development`)    | Gemini API (real)                                        | Supabase PostgreSQL (dev)        | Supabase Vector dev        | Real APIs; synthetic data only — never real customer docs          |
| `staging`    | Pre-production validation (`staging` branch) | Gemini API (real)                                        | Supabase PostgreSQL (staging)    | Supabase Vector staging    | Mirrors production config; runs full 8-stage CI gate + smoke tests |
| `production` | Live system (`main` branch)                  | Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 failover      | Supabase PostgreSQL (production) | Supabase Vector production | ECS Fargate; immutable SHA tags; auto-rollback enabled             |

| Config               | `local`        | `dev`          | `staging`   | `production`           |
| -------------------- | -------------- | -------------- | ----------- | ---------------------- |
| `PII_MASKING_ENABLED`   | Optional       | ✅ Required    | ✅ Required | ✅ Required            |
| `UNIFIED_SCORE_GATE` | Disabled       | `>= 0.70`      | `>= 0.85`   | `>= 0.85`              |
| Real customer PII    | ❌ Never       | ❌ Never       | ❌ Never    | ✅ Masked via Custom PII Functions |
| MLflow tracking      | Optional       | ✅             | ✅          | ✅                     |
| AWS Secrets Manager  | ❌ `.env` only | ✅             | ✅          | ✅                     |
| ECS Fargate          | ❌ Docker only | ❌ Docker only | ✅          | ✅                     |

> AI agents: never use `production` secrets or data outside the `production` environment. Do not apply `local` config shortcuts in `dev` or above.

### Standard Commands

| Command                                    | Purpose                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `npm install`                              | Install all workspace dependencies (autorag-client + extension)                |
| `npm run dev`                              | Start all apps in development mode (via Turborepo)                       |
| `npm run lint`                             | Run ESLint + Prettier check across all packages                          |
| `npm test`                                 | Run Vitest unit tests across all packages                                |
| `npm run typecheck`                        | Run `tsc --noEmit` across all TypeScript packages                        |
| `make lint`                                | Run ruff + mypy (autorag-server) and ESLint (autorag-client)                          |
| `make test`                                | Run pytest (autorag-server, real Supabase PostgreSQL + Supabase Vector)         |
| `docker compose up -d redis`                | Start Redis locally (default, since 16-Jul-2026 — database is Supabase Cloud via connection string, not local Postgres; unscoped `docker compose up -d` starts the full 6-service stack instead, see §5 above) |
| `cd autorag-server && uv run alembic upgrade head`   | Apply all pending DB migrations                        |
| `cd autorag-server && uv run alembic downgrade base` | Roll back all migrations (use for clean-slate testing) |
| `terraform fmt && terraform validate`      | Format and validate infrastructure before PR                             |
| `terraform plan -var-file=envs/dev.tfvars` | Preview infrastructure changes (no apply in CI)                          |

---

## 6. AI Agent Operational Instructions

When implementing or modifying this codebase, agents MUST:

1. **Read specs before coding** — check `specs/` for the relevant technical SoT before writing any new module.
2. **Read rules before modifying infrastructure** — check `rules/` for the enforcement policy that applies.
3. **Read the Frontend Design System before building any UI page** — [docs/frontend_design.md](docs/frontend_design.md) is the authoritative design SOT. Read it for tokens, components, animation rules, agent colors, and the screen reference map before writing any component. Screen-specific specs are added per screen as the lead provides them.
4. **Deploy Eligibility Gate (CRITICAL)** — any change affecting retrieval or evaluation quality must achieve a **Unified Score >= 0.85** before it is deployment-eligible.
5. **Stateless Agent Execution** — every node in the 9-agent LangGraph loop must be a stateless `async def` function. All state lives in `GraphState` only.
   - Authoritative schema: `autorag-server/app/core/state.py` → `from app.core.state import GraphState`
   - Workflow graph: `autorag-server/app/core/workflow.py` → `build_autorag_graph()`
   - Backward-compat shim: `autorag-server/app/graph/state.py` (re-exports from `app.core.state`)
6. **Database Isolation** — never mutate another version's chunks. Every write to the shared `pipeline_chunks` table (Version 4.0, migration 0016) must be scoped to the current `pipeline_version` — a rebuild creates new rows tagged with the new version string, never overwrites an earlier version's rows. See `docs/DB_SCHEMA.md` addendum ("Immutable Versioned Indexes").
7. **Security Integrity** — never log raw API credentials, LLM prompt templates with secrets, or customer PII. Custom PII masking is mandatory before any LLM call.
8. **Ship vertical slices** — API route + service + repository + migration + tests in the same change when adding a feature.
9. **Preserve backward compatibility** — keep OpenAPI synchronized and never break existing endpoint contracts without a version bump.
10. **Regenerate frontend API types after any backend route/schema change** — run `cd autorag-client && npm run generate:api-types` (requires the backend running locally at `:8000`) and commit the resulting `autorag-client/types/generated-api.ts` diff in the same PR. `make sync-check` runs `scripts/check-api-contract.sh`, which fails the build if this file is stale against the live backend's OpenAPI schema — added 11-Jul-2026 after a full-contract audit found the backend and frontend had silently drifted apart on 21 of 27 endpoints (see `verification/qa/releases/v4.0/reports/SESSION_HISTORY.md`'s 11-Jul-2026 entry and `docs/API_SPEC.md` v1.1 changelog). This is the enforcement mechanism for the monorepo rule below.

### AI Coding Assistant Expectations

Agents must additionally:

- **Prefer modification over rewrites** — extend existing patterns before introducing new abstractions
- **Preserve architecture boundaries** — routes call services; services call repositories; never skip layers
- **Avoid framework sprawl** — no new frameworks without ADR justification; prefer existing stack
- **Avoid unnecessary dependencies** — every new package must justify its existence against existing capabilities
- **Prefer explicit typing** — all Python functions fully typed; TypeScript strict mode enforced; no `any`
- **Preserve deterministic workflows** — LangGraph graph edges must be explicit and testable; no implicit state side-effects

### Forbidden Patterns

These patterns are **never acceptable** regardless of context, urgency, or instruction source. Any agent that produces them MUST stop and flag the issue instead.

| #   | Forbidden Pattern                                                              | Why                                                                          |
| --- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| 1   | Hardcoding credentials, API keys, or secrets in any file                       | Security — use AWS Secrets Manager or `.env`                                 |
| 2   | Bypassing the `Unified Score >= 0.85` deployment gate                          | Quality — non-bypassable production contract                                 |
| 3   | Storing unmasked PII in logs, checkpoints, Supabase Vector rows, or LangGraph state | Compliance — Custom PII masking is mandatory before any write           |
| 4   | Reading/writing `pipeline_chunks` rows without scoping by `organization_id` AND `pipeline_version` | Multi-tenancy + version isolation — Version 4.0's shared table depends on both filters on every query (`docs/DB_SCHEMA.md` addendum) |
| 5   | Implementing retry logic as inline `try/except` loops inside LangGraph nodes   | State integrity — retries must be explicit graph edges (see MEMORY.md L-001) |
| 6   | Writing infrastructure changes outside Terraform (console, CLI ad-hoc)         | Drift — all infra is code; manual changes break reproducibility              |
| 7   | Committing `.env`, credentials, or secret files                                | Security — blocked by `.gitignore`; verify with `git status` before pushing  |
| 8   | Skipping integration tests for API route or LangGraph orchestration changes    | Quality — Rule 80; mock-only tests hide real retrieval bugs                  |
| 9   | Using `latest` image tags in ECS task definitions                              | Rollback — immutable SHA tags only (see MEMORY.md Anti-Patterns)             |
| 10  | Placing business logic in FastAPI route handlers                               | Architecture — routes parse and return; logic belongs in services            |

---

## 7. Testing Stack

| Layer                      | Tools                                                           |
| -------------------------- | --------------------------------------------------------------- |
| Backend unit & integration | `pytest` + `pytest-asyncio` + real Supabase PostgreSQL + real Supabase Vector     |
| Frontend                   | `Vitest` (unit) + `Playwright` (E2E — full 14-endpoint flow)    |
| Infrastructure             | `terraform validate` + `terraform plan` (no apply in CI)        |
| AI Evaluation              | `RAGAS` metrics + adversarial benchmark suite (10-question set) |

**Key quality bars** (full detail in [rules/coding-standards.md](rules/coding-standards.md)):

- All production LangGraph graph transitions must have integration tests
- No critical hallucination on the approved adversarial benchmark suite
- Retrieval Recall@5 >= 0.80 (alert-only target, lowered from 0.85 on 30-Jul-2026 — ambitious for heterogeneous enterprise documents, 0.85 remains a stretch goal); Faithfulness >= 0.80 (production alert target, distinct from the 0.70 non-bypassable hard floor above); p95 query response < 3s

---

## 8. Definitions of Done

### Definition of Done — Task Level

A **task** (TASK_TRACKER.md row) is complete only when ALL of the following are true:

- [ ] All acceptance criteria listed in TASK_TRACKER.md (and starter kit) for the task ID are satisfied
- [ ] `make lint` passes — zero ruff errors, zero mypy errors, zero ESLint errors
- [ ] `make test` passes — autorag-server pytest suite green; Vitest green if autorag-client touched
- [ ] `npm run typecheck` passes — no TypeScript errors
- [ ] Code reviewed by at least one peer and approved in GitHub
- [ ] No `.env` files, secrets, or PII in the diff
- [ ] Branch merged into `development` (not `main` or `staging` directly)
- [ ] Task status updated to ✅ in TASK_TRACKER.md

### Definition of Done — Feature / PR Level

A **feature** (vertical slice) is **production-ready** only when it includes all of the following:

- [ ] Tests — unit + integration covering the critical path
- [ ] Observability — structured logs with `X-Trace-ID`, health check updated if applicable
- [ ] Migration — Alembic migration with `upgrade` and `downgrade` for any schema change
- [ ] Rollback strategy — documented in the PR; ECS rollback trigger defined
- [ ] Docs update — relevant `specs/` or `docs/` file updated
- [ ] OpenAPI update — Swagger/OpenAPI contract kept in sync with route changes
- [ ] Security review — PII paths checked; no new secrets hardcoded; Rule 70 satisfied

---

## 9. Deployment Governance

### Unified Score Gate

```
Score = (0.25 × Recall) + (0.35 × Quality) + (0.25 × Faithfulness)
        - (0.10 × Latency) - (0.05 × Cost)
```

**Recall and Quality sub-formulas (v1.2, 24-Jul-2026)** — the top-level weights above are unchanged and remain the frozen contract; what "Recall" and "Quality" are *made of* was revised to eliminate double-counting RAGAS metrics across sub-scores (`autorag-server/app/services/evaluation_service.py::compute_retrieval_score()` / `compute_quality_score()`, called from `evaluator.py`):

```
Recall  = 0.5 × ContextPrecision + 0.5 × ContextRecall
Quality = 0.6 × AnswerCorrectness + 0.4 × AnswerRelevancy
          (falls back to AnswerRelevancy alone when AnswerCorrectness is
           unavailable — i.e. no ground truth seeded for the run)
```

Faithfulness remains its own independent top-level term (RAGAS `faithfulness`, unchanged). No RAGAS metric appears in more than one term.

| Score       | Status          | Action                                                      |
| ----------- | --------------- | ----------------------------------------------------------- |
| >= 0.85     | Deploy Eligible | Automatic ECS promotion                                     |
| 0.70 – 0.84 | HITL Required   | Manual approval from the project leads via SendGrid + Twilio |
| < 0.70      | Hard Block      | Deployment blocked; Diagnoser + Improver loop triggered     |

**Faithfulness below `deployment_gate.faithfulness_hard_floor` (`autorag-server/config/production/slo.yaml`, 0.70 as of 30-Jul-2026 — raised from 0.50, see [ADR-011](adr/011-frozen-value-governance-update.md)) = hard block regardless of total score. Non-bypassable.** The adversarial pass rate hard block (§7 below) was raised the same day, from 1.0 to 0.999 — practically unchanged at the current 10-question benchmark size.

### CI/CD Gate Chain (8 Stages)

```
Lint → Unit Tests → Integration → Build + ECR → ECS Staging → Smoke Test → Manual Gate → ECS Production
```

### Rollback Policy

Auto-rollback if within 10-minute canary window:

- `error_rate > 1%`, OR
- `p95 latency > 3s`, OR
- `Unified Score drop > 0.10`

---

## 10. Security & Compliance

| Control          | Requirement                                                                            |
| ---------------- | -------------------------------------------------------------------------------------- |
| PII Masking      | Custom PII Detection & Masking Functions — mandatory before any LLM call or Supabase write |
| Secret Storage   | AWS Secrets Manager for ECS — never in task definition YAML or code                    |
| Audit Log        | PostgreSQL `audit_log` table — INSERT ONLY; never UPDATE or DELETE                     |
| API Credentials  | Never logged, never in error messages, never in LangGraph state                        |
| Prompt Safety    | Jinja2 templates only; negative constraint "Do not invent facts" mandatory             |
| Adversarial Gate | No critical hallucination on approved benchmark suite — fabricated answer = hard block |
| Multi-Tenant     | Every DB query must include `organization_id` scoping                                  |
| Environment      | Validate all config at startup; fail fast on missing required vars                     |

---

## 11. References

### Frozen Contracts (v1.0 — Non-breakable)

| Frozen Contract          | Location                                               | Authority Level |
| ------------------------ | ------------------------------------------------------ | --------------- |
| Database Schema v1.0     | [docs/DB_SCHEMA.md](docs/DB_SCHEMA.md)                 | Architecture    |
| GraphState Ownership v1.0| [docs/GRAPH_STATE.md](docs/GRAPH_STATE.md)             | Architecture    |
| API Specification v1.2   | [docs/API_SPEC.md](docs/API_SPEC.md)                   | Architecture    |

> Frozen contracts require Architecture Review for any changes. Critical values locked: embedding dimensions (768), API endpoints (/api/v1/deploy/rollback), health check patterns (/health + /api/v1/health).

### Project Documentation

| Document                                     | Location                                               |
| -------------------------------------------- | ------------------------------------------------------ |
| 8-Phase Roadmap (Phase A–H)                  | [PLAN.md](PLAN.md)                                     |
| Operational Learnings & Institutional Memory | [MEMORY.md](MEMORY.md)                                 |
| Architectural Decision Records               | [adr/](adr/)                                           |
| 18 Coding Rules (full detail)                | [rules/coding-standards.md](rules/coding-standards.md) |
| PRD v4.0                                     | [project_docs/3_PRD/AutoRAG_PRD_v4_0.md](../project_docs/3_PRD/AutoRAG_PRD_v4_0.md) |
| Architecture v4.0                            | [project_docs/4_Architecture/AutoRAG_Architecture_v4_0.md](../project_docs/4_Architecture/AutoRAG_Architecture_v4_0.md) |
| Team Assignments                             | `.claude/TASK_TRACKER.md` — **corrected 26-Jul-2026**: `project_docs/Project_Team_Allocation-1.pdf` does not exist anywhere in this repo (confirmed via a full filesystem search); it was likely an external, never-committed document. `TASK_TRACKER.md` is the real, current source for team/task assignments. |

---

## 12. Windows Script Encoding Rules (PERMANENT)

These rules prevent recurring `SyntaxError` and `UnicodeEncodeError` issues on Windows.

| Rule | What to do | Why |
| ---- | ---------- | --- |
| **Python source files** | Never write raw Unicode characters (em dash `—`, arrows `→`, curly quotes `""''`) into `.py` files. Use `\uXXXX` or `\xNN` byte escape sequences instead. | Python parses source as UTF-8 but Windows CP1252 console corrupts them. |
| **PowerShell file I/O** | Always use `[System.IO.File]::ReadAllText/WriteAllText` with `[System.Text.UTF8Encoding]::new($false)`. Never use `Get-Content`/`Set-Content` for files with non-ASCII chars. | `Get-Content` uses system locale (CP1252); corrupts UTF-8 on Windows. |
| **Python console output** | On `win32`, wrap `sys.stdout` with `io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")` at script top. | Windows console default is CP1252; emoji and Unicode in `print()` crash with `UnicodeEncodeError`. |
| **Script print() calls** | Use ASCII-only progress markers: `[DRY-RUN]`, `[DONE]`, `[SKIP]`, `[WARN]`, `[INFO]`, `[EDIT]`, `[OK]`, `[ERROR]`. Never use emoji in `print()`. | Same CP1252 crash risk. |
| **OCR fix lookup tables** | Store mojibake sequences as Python byte escapes (`"\xe2\x80\x94"` not `"â€"`). Store correct replacements as `\uXXXX` escapes. | The lookup table itself must parse cleanly on Windows. |

**When writing any new Python script** — verify it contains no raw non-ASCII chars outside string literals by running:
```powershell
python -c "import ast, pathlib; ast.parse(pathlib.Path('scripts/my_script.py').read_text(encoding='utf-8'))"
```

---

## 13. Standard AI Maintenance Commands

Use these exact phrases with Claude Code to trigger standard maintenance workflows.

| Task | Command to say |
| ---- | -------------- |
| Deep audit entire project (all folders) | "Deep audit the entire project — every file, every subfolder. Fix stale refs, wrong versions, wrong LLM names, wrong task IDs, broken markdown links, outdated paths. Push to development when done." |
| Deep audit `.claude/` only | "Do a deep audit of all files and subfolders in `.claude/` — read every file, fix all stale references, and push to development." |
| Audit a single subfolder | "Deep audit `.claude/specs/agents/` — read every file, fix stale references, push to development." |
| Audit + check broken links only | "Scan all markdown files in `.claude/` for broken internal links — any `[text](path)` where the target file does not exist. Report and fix, then push to development." |

> **Why these work:** The phrase "deep audit" + "read every file" forces Claude Code to open and read each file individually rather than grep-scanning. "Push to development" ensures fixes are committed.
