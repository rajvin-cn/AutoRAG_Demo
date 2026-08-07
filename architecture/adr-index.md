# AutoRAG Architect — ADR Index

*File created by Mahesh Kumar, Project Lead.*

**Updated**: 07-Aug-2026 | ADR-012 (LLM Judge decoupling) and ADR-013 (canonical `PipelineConfiguration` schema) added — corrected 07-Aug-2026, this index had stopped at ADR-011 despite 2 more real, accepted ADRs existing on disk

> Full ADR files: [.claude/adr/](../.claude/adr/)

---

## ADR-001 — LangGraph as Agent Orchestration Framework

**File**: [.claude/adr/001-langgraph.md](../.claude/adr/001-langgraph.md)
**Status**: ✅ Accepted
**Decision**: Use LangGraph (not LangChain or raw task chains) for the 9-agent loop.
**Why**: Explicit DAG with conditional edges, built-in `PostgresSaver` checkpointing, streaming support, and testable graph transitions. Raw task queues have no state persistence or conditional routing.
**Constraints**:
- All agent nodes must be `async def` and stateless — all state lives in `GraphState`
- Retry logic must be explicit graph edges — no inline `try/except` retry loops inside nodes
- Celery has been **removed** — async dispatch (ingestion, evaluation) runs via FastAPI's in-process `BackgroundTasks`, not a Redis-backed queue; Redis's confirmed real role is cache, rate limiting, and short-lived coordination/locks only (a separate Redis-backed worker queue remains a future consideration, not current architecture)

---

## ADR-002 — Gemini Flash 3.5 as Primary LLM

**File**: [.claude/adr/002-gemini.md](../.claude/adr/002-gemini.md)
**Status**: ✅ Accepted
**Decision**: Replace OpenAI / Claude / separate Gemini integrations with a unified Gemini Flash 3.5 (primary) → KiMi K2.6 (fallback) → Gemini 3.5 (last resort) failover chain via the EURI gateway.
**Why**: Cost-per-token advantage, multimodal capability, 1M-token context window for RAG workloads, and EURI API compatibility for budget-controlled access. Eliminates three separate LLM vendor integrations.
**Constraints**:
- Failover chain is mandatory: Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 — no skipping steps
- `llm_provider_used` field in `GraphState` reflects active provider per run
- Gemini Embedding 2 (768-dim) is the production embedding standard — OpenAI 1536-dim embeddings removed
- Model upgrades are a Mandatory Gate change requiring architecture review

---

## ADR-003 — AWS ECS Fargate for Container Hosting

**File**: [.claude/adr/003-fargate.md](../.claude/adr/003-fargate.md)
**Status**: ✅ Accepted
**Decision**: Use ECS Fargate (serverless) instead of EC2 or Kubernetes for Phase 1.
**Why**: No cluster management overhead. Scales to zero when idle. CodeDeploy Blue/Green support built-in. Kubernetes deferred to Phase 2+.
**Constraints**:
- No Kubernetes in Phase 1
- Immutable SHA image tags only — no `latest` in ECS task definitions
- All secrets via AWS Secrets Manager — never inline in task definition YAML
- Blue/Green deploy orchestrated by Deployer Agent + AWS CodeDeploy

---

## ADR-004 — Unified Score as Deployment Quality Gate

**File**: [.claude/adr/004-unified-score.md](../.claude/adr/004-unified-score.md)
**Status**: ✅ Accepted, partially amended by ADR-011 (30-Jul-2026)
**Decision**: All deployments gated on a weighted composite Unified Score.

```
Score = (0.25 × Recall) + (0.35 × Quality) + (0.25 × Faithfulness)
        - (0.10 × Latency) - (0.05 × Cost)
```

| Score | Action |
|-------|--------|
| ≥ 0.85 | Auto deploy |
| 0.70–0.84 | Human approval required (SendGrid + WhatsApp) |
| < 0.70 | Hard block — Diagnoser + Improver loop triggered |
| Faithfulness < 0.70 | Hard block regardless of total score — non-bypassable (raised from 0.50, see ADR-011) |

**Constraints**:
- Gate is non-bypassable — no API parameter, env flag, or emergency override can skip it
- Enforced across the live deployment/evaluation/routing code paths, sourced from `config/production/slo.yaml` (see ADR-011 for the 30-Jul-2026 centralization). `GuardrailPipeline` is a separate, currently unwired module — not part of the live enforcement path.
- Adversarial gate (99.9% pass rate on 10 unanswerable questions, raised from 100%, see ADR-011) is a separate hard block

---

## ADR-005 — Supabase as Unified Data Platform

**File**: [.claude/adr/005-supabase.md](../.claude/adr/005-supabase.md)
**Status**: ✅ Accepted
**Decision**: Supabase replaces AWS RDS PostgreSQL, Qdrant (vectors), and S3 (storage) as a single managed platform.
**Why**: One dashboard, one SDK, one auth layer, one billing account. Eliminates 3 separate AWS services. Managed pgvector included. Storage (replaces S3) included.
**Constraints**:
- Supabase project is lead-managed (Mahesh Kumar only)
- Team members access via env-injected connection strings only — no direct dashboard access
- Separate Supabase projects for `dev` and `production`
- All migrations via Alembic — no schema changes via Supabase dashboard
- `audit_log` table is INSERT-ONLY — no UPDATE or DELETE permitted, enforced by app layer

---

## ADR-006 — `agent_metrics` Table for Per-Node Cost & Latency Tracking

**File**: [.claude/adr/006-agent-metrics-table.md](../.claude/adr/006-agent-metrics-table.md)
**Status**: ✅ Approved — Mahesh Kumar, 02-Jul-2026
**Decision**: Add `agent_metrics` table to Supabase PostgreSQL schema as the durable store for per-LLM-call cost and latency records (Rule 86). Architecture Review gate passed.
**Constraints**:
- `run_id` is nullable with no FK — `pipeline_runs` does not exist as-built (real tables: `evaluation_runs`/`experiment_runs`)
- `x_trace_id` is `TEXT` — matches GraphState, Rule 86, and the API `X-Trace-ID` header
- No `metadata JSONB` column — PII risk (Rule 86 §4); add via future ADR if analytics demand it
- `organization_id` has `REFERENCES organizations(id) ON DELETE CASCADE` for RLS chain integrity
- Migration stub: `autorag-server/migrations/versions/0006_add_agent_metrics.py` (⏸ pending Security Review for RLS policy — F-12)

---

## ADR-007 — Observability Stack Tool Selection and Rejections

**File**: [.claude/adr/007-observability-stack.md](../.claude/adr/007-observability-stack.md)
**Status**: ✅ Accepted — Mahesh Kumar, 09-Jul-2026
**Decision**: Retain existing Prometheus + Grafana + CloudWatch + MLflow + X-Trace-ID stack for Phase 1. Reject five proposed additions; defer OpenTelemetry + Tempo to Phase 2.
**Rejections**:
- **Loki** — CloudWatch already covers log aggregation; Loki would duplicate the same data
- **Sentry** — removed in v3.0 audit for PII risk; capability covered by structured logs + Prometheus
- **Langfuse** — overlaps with `execution_trace` (Rule 86) + MLflow; creates two conflicting LLM call records
- **TruLens / Arize Phoenix** — RAGAS already covers RAG evaluation; drift detection planned as internal v4 enhancement
- **OpenTelemetry + Tempo** — genuinely additive but 2-engineer-week migration cost defers it to Phase 2
**v4 enhancements pre-approved** (no new ADR gate): Pyroscope profiling, business metrics counters, AI Ops Grafana dashboard, AI drift detection via `evaluation_runs`

---

## ADR-008 — Frontend Theme: Light-First (Flip from Dark-First)

**File**: [.claude/adr/008-light-first-theme.md](../.claude/adr/008-light-first-theme.md)
**Status**: ✅ Accepted — Mahesh Kumar, 12-Jul-2026
**Decision**: Flip the platform default from dark-first to light-first ("AutoRAG Intelligence Control Center" — canvas `#F6F8FC`, white cards, functional color-per-loop-stage). Dark mode remains fully supported as an opt-in (`darkMode: 'class'` unchanged).
**Why**: A dark "AI ops command center" aesthetic reads as generic; a light, calm, evidence-driven UI better matches AutoRAG's real differentiator (a self-improving loop with real metrics at every step).
**Constraints**:
- `/login` is the one deliberate, documented dark-mode exception (predates and is independent of this decision)
- Brand accent (`text-orange-500` wordmark) is unaffected by either theme
- All new component work implements light Tailwind classes as the default, with `dark:` variants added per `frontend_design.md` §14

---

## ADR-009 — Rule 25's Dark-First Wording Was Never Actually Accepted

**File**: [.claude/adr/009-dark-first-theme-reversal.md](../.claude/adr/009-dark-first-theme-reversal.md)
**Status**: ⚠️ Not accepted (verified 20-Jul-2026 deep audit)
**Decision**: Records that a prior draft status of "Proposed — awaiting Project Leads sign-off" for reverting to dark-first was corrected during a governance audit — Rule 25 documents light-first (ADR-008) as the real, current default, and no sign-off ever reversed that.
**Why it exists**: Prevents a stale "Proposed" status from being mistaken for a live, pending decision by a future reader or AI agent.

---

## ADR-010 — Earth-Tone Retheme (Supersedes ADR-009)

**File**: [.claude/adr/010-earth-tone-retheme.md](../.claude/adr/010-earth-tone-retheme.md)
**Status**: ✅ Accepted — Mahesh Kumar, 24-Jul-2026
**Decision**: Implement the earth-tone token set (Bronze `#c58341` primary accent, `#fffdf3` canvas) as the real, current design system, bringing the codebase back into alignment with ADR-008's light-first decision after an unaccepted dark-first reversal (ADR-009) had been found unilaterally implemented in code.
**Why**: ADR-009 documented that the dark-first reversal was never actually approved, but the frontend had drifted to implement it anyway; ADR-010 is the corrective retheme that restores the accepted ADR-008 direction with a refined, warmer token palette.
**Constraints**:
- Supersedes the earlier indigo palette referenced in pre-24-Jul-2026 docs
- `frontend_design.md` §2/§11 is the single design-token source of truth going forward
- `/login`'s dark/animated treatment remains the one documented exception (unchanged from ADR-008)

---

## ADR-011 — Raise Faithfulness Hard Floor and Adversarial Pass Rate Thresholds

**File**: [.claude/adr/011-frozen-value-governance-update.md](../.claude/adr/011-frozen-value-governance-update.md)
**Status**: ✅ Accepted — Mahesh Kumar, 30-Jul-2026
**Decision**: Raise two frozen deployment-gate values from ADR-004: Faithfulness hard floor 0.50 → 0.70, adversarial pass rate 1.0 → 0.999. Both sourced from `config/production/slo.yaml`, now genuinely enforced there — a codebase audit found the old values independently hardcoded in 10 separate places, none reading from the config file despite Rule 86's mandate; this change also centralizes enforcement as a side effect.
**Why**: 0.50 faithfulness permitted a materially higher hallucination rate than acceptable for production enterprise RAG; a literal 100% adversarial pass rate has zero tolerance for benchmark-level noise. Triggered by a review during the 30-Jul-2026 observability restructure (MLflow + RAGAS-to-Prometheus work).
**Constraints**:
- Practically unchanged at the current 10-question adversarial benchmark size (9/10 still fails, 10/10 still passes) — the fractional threshold becomes meaningful once the suite grows
- Unified Score formula, its weights, and the 0.85/0.70 deploy/HITL bands are unchanged
- `GuardrailPipeline` remains confirmed unwired into any live route/node — a separate, pre-existing finding, not addressed by this ADR

---

## ADR-012 — AI Component Configuration: Decoupled LLM Judge Provider/Model

**File**: [.claude/adr/012-ai-component-configuration.md](../.claude/adr/012-ai-component-configuration.md)
**Status**: ✅ Accepted — implemented, unit-tested, and live-verified end-to-end (06-Aug-2026)
**Decision**: The RAGAS LLM Judge (Faithfulness, Answer Relevancy, Context Precision, Answer Correctness) previously shared the exact same `CHAT_PROVIDER_ORDER` failover chain as answer generation, with no separate configuration and no persisted record of which provider actually judged a run. `resolve_judge_provider_chain()` (`app/core/config.py`) and `LLMService.call(chain="chat"|"judge")` give the Judge its own, independently-configurable provider chain — `JUDGE_PROVIDER_ORDER` falls back to `CHAT_PROVIDER_ORDER`'s value when unset, so this is zero-behavior-change unless opted in. Default judge: OpenRouter → Meta Llama 3.3 70B Instruct, with Gemini/KiMi as real fallback.
**Why**: Enterprise auditability ("which model graded this answer") and the ability to use a stronger/more consistent grading model independent of whatever's generating answers, without duplicating `LLMService`'s failover/retry/cache/cost logic.
**Constraints**:
- New `judge_provider`/`judge_model`/`judge_latency_ms`/`judge_tokens`/`judge_cost_usd`/`judge_total_calls`/`judge_successful_calls`/`judge_failed_calls`/`judge_fallback_used`/`judge_provider_chain` fields live inside the existing `ragas_metrics` JSONB column — no GraphState or DB schema change (frozen contracts respected)
- `CHAT_PROVIDER_ORDER` keeps its literal name (no breaking rename of already-distributed `.env` files) — reinterpreted in docs/UI as "the Generation chain specifically"
- A separate, unrelated P0 evaluation-correctness bug was found and fixed during live verification of this ADR: the judge was scoring against a heavily truncated context (top 2 chunks × 400 chars) while Generation used the Compressor's full `compressed_context` — fixed via `build_ragas_context_texts()`; live re-verified Faithfulness 0.00→1.00, Unified Score 0.34→0.71 on the same real evidence

---

## ADR-013 — Canonical Pipeline Configuration Schema

**File**: [.claude/adr/013-canonical-pipeline-configuration.md](../.claude/adr/013-canonical-pipeline-configuration.md)
**Status**: ✅ Accepted — approved with verified findings incorporated (07-Aug-2026); full 6-step rollout complete same day
**Decision**: Define a canonical `PipelineConfiguration` Pydantic schema (`app/schemas/pipeline_configuration.py`) as the single source of truth for what belongs in `config_snapshot`, with a verified Active/Experimental/Deprecated status per field. A live-configuration trace (Configurator UI → payload → backend → runtime, every hop verified) found the real gap was narrower than an initial audit draft assumed: not "two competing schemas," but naming drift on 2 of 9 real, active fields (`top_k`/`k_value` → canonical `retrieval_k`; `overlap` → canonical `chunk_overlap`) plus `dense_weight`/`hybrid_ratio`, which are dead code (`lib/wizard.ts`, never rendered), reclassified Deprecated outright rather than kept as hidden Planned fields.
**Why**: `config_snapshot` was already written on every pipeline version but with an ad-hoc, undefined key set — no schema validated what belonged in it, letting the Configurator and Improver drift on field names without either producer or consumer noticing until Compare silently showed "—" for a field that actually had a real value under a different key.
**Constraints**:
- No DB migration — `config_snapshot` (JSONB) and all 5 dedicated columns already existed; this is a contract change, not a schema change
- Naming-drift fix applied via a read-time alias fallback (`_cfg_get()`/`_normalize_config_keys()`, later consolidated into `PipelineConfiguration.normalize_snapshot()`) so old persisted configs keep resolving correctly — not a breaking rename
- A future field may only be added at Active status if it's (1) persisted, (2) consumed by a real runtime component, and (3) reproduced in Compare and Deploy — `dense_weight`/`hybrid_ratio` are the standing example of what happens without this rule
- Full rollout (6 steps) live-verified the same day: `CurrentConfiguration.tsx` renders real values end-to-end (a real `top_k: 5` correctly normalized and displayed as "Retrieval K: 5"), Compare's diff table shows real `Chunk Overlap`/`Retrieval K` values previously silently shown as "—"

---

## Technology Change Log (v2.4 → v3.0)

| Removed | Replaced By | Rationale |
|---------|-------------|-----------|
| Celery | LangGraph workers + Redis directly | Deterministic state machine; no separate broker needed |
| AWS RDS PostgreSQL | Supabase PostgreSQL | Single managed platform (ADR-005) |
| Amazon S3 | Supabase Storage | Unified with DB and vector store |
| Qdrant | Supabase Vector (pgvector) | Unified with PostgreSQL (ADR-005) |
| OpenAI / Claude / Gemini Flash 3.5 | Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 | Cost + performance for RAG workloads |
| OpenAI Embeddings (1536-dim) | Gemini Embedding 2 (768-dim) | Production embedding standard |
| Presidio (PII) | Custom PII Detection & Masking Functions | No external dependency; full control over masking rules |
| pnpm | npm workspaces | Simplified monorepo tooling |
| SQS | FastAPI in-process `BackgroundTasks` | No separate queue infra needed at current scale; Redis is cache/rate-limiting only, not a task queue (a real Redis-backed queue remains a future consideration) |
| requirements.txt / requirements-dev.txt | pyproject.toml + uv.lock | Modern Python packaging (uv) |
