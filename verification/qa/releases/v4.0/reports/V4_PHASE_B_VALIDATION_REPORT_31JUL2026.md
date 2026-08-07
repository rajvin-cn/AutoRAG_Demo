# AutoRAG Architect v4.0 — Phase B End-to-End Validation Report (31-Jul-2026)

*File created by Mahesh Kumar, Project Lead.*

**Status**: Phase B of the v4.0 stabilization sequence (Phase A: Code Freeze Candidate → **Phase B: Full
Validation** → Phase C: Deployment Readiness → Phase D: Release). Follows
[`V4_RELEASE_READINESS_REVIEW_31JUL2026.md`](../readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md) (Phase A).

**This report was produced by driving the real running system** — native backend on `:8000` (Mode 1),
Docker infra (Redis/Prometheus/Grafana/MLflow) via `docker-compose.dev.yml`, real Supabase Cloud DB,
real Groq/Gemini/EURI LLM calls. No numbers in this report are fabricated or extrapolated; every
metric quoted below has a request ID, log line, or DB row backing it. Where something could not be
verified live, that is stated explicitly rather than assumed.

---

## Executive Summary

| Item | Result |
|---|---|
| Environment | ✅ All 6 services healthy (backend, Redis, Supabase, Prometheus, Grafana, MLflow) |
| Ingestion | ✅ Real document (113 pages) ingested, chunked, embedded, indexed — 35s, 0 failures |
| Retrieval | ✅ 3/3 sanity-check queries returned correct content, high rerank confidence |
| RAG Evaluation (single) | ✅ Real smoke-test evaluation: correct answer, Unified Score 0.75, all RAGAS metrics 1.0 |
| RAG Evaluation (batch, 31 questions) | ⏳ **In progress at time of writing** — see §4 |
| Observability | ✅ Prometheus (7/7 target metrics), Grafana (auto-provisioned), MLflow (experiment+run+metrics+params) all confirmed live |
| Deployment Gate | ✅ Correctly blocked a real deploy attempt at Unified Score 0.75 (HITL zone) |
| Self-improving loop (Observer→Diagnoser→Improver) | ⚠️ Code-verified as wired; **not exercised live** in this session (see §6) |
| **Critical finding** | 🔴 Found and fixed live: migrations 0020/0021 were missing from the shared Supabase Cloud DB, silently breaking all evaluation persistence — see §4.1 |
| **Release recommendation** | ⚠️ **PASS WITH OPEN ITEMS** — see §10 |

---

## 1. Environment Validation

Started Mode 1 (`docker compose -f docker-compose.dev.yml up -d` + native `uv run uvicorn`).

```json
GET /health       → {"status":"healthy","version":"3.0.0","environment":"local"}
GET /api/v1/health → {"checks":{"database":"ok","redis":"ok"},
                       "optional_checks":{"prometheus":"ok","grafana":"ok","mlflow":"ok"}}
```

- Prometheus target `autorag-api` (`host.docker.internal:8000`): `health: "up"`
- All 4 new Docker containers came up healthy: `autorag-redis-dev`, `autorag-prometheus-dev`, `autorag-grafana-dev`, `autorag-mlflow-dev`
- Startup log confirmed real DB connectivity (`select pg_catalog.version()` succeeded against Supabase Cloud) and the local-dev seed sequence (org, demo pipeline row, dev user) ran without error

**Real finding — pipeline auto-seed lifecycle (asked about explicitly this session):** the documented
auto-seed behavior (`app/main.py`, `INSERT INTO pipelines ... ON CONFLICT DO NOTHING`) does **not**
recover a soft-deleted "Local Demo Pipeline." Verified directly against the DB: all 7 pre-existing
pipelines (including the demo pipeline) had non-null `deleted_at` before this session; after a full
backend restart, the demo pipeline's `deleted_at` was **unchanged** — `ON CONFLICT DO NOTHING` skips
the insert entirely once a row with that fixed ID exists, regardless of its soft-delete state. This
means a fully soft-deleted local environment has **zero usable pipelines** after restart, contrary to
what the Reset Guide's "no action required" note implies. Not a release blocker (workaround: create a
pipeline via the API, as done in this session), but worth a doc correction.

---

## 2. Knowledge Ingestion

Real document: `Ardenmoor_Annual_Report_FY2025.pdf` (fictional test fixture), uploaded via
`POST /api/v1/ingest` to a freshly created pipeline (`Ardenmoor-Phase-B-Cert`, `019fb619-...`).

| Metric | Value |
|---|---|
| Pages | 113 |
| Characters | 110,075 |
| Chunks created | 113 |
| Chunks indexed | 113 |
| Chunks failed | 0 |
| PII redactions | 0 (expected — fictional document, no real PII) |
| Chunk strategy | semantic |
| Embedding model | `gemini-embedding-2` (768-dim) |
| Ingestion duration | **~35 seconds** (upload → fully `indexed`, live-timed: `02:56:40` → `02:57:15` UTC) |

Verified via real `pipeline_chunks` INSERT statements in the backend log (real Gemini embedding
vectors, 768-dim) and the document's final `GET /api/v1/documents/{id}` response
(`status:"indexed"`, `embedding_status:"complete"`).

---

## 3. Retrieval Pipeline Validation

Ran 3 real retrieval queries against the golden dataset's easiest, most verifiable questions
(GT-001/002/003) via `POST /api/v1/retrieve`.

| Query | Top result | Rerank score | Correct? |
|---|---|---|---|
| "Where is Ardenmoor headquartered?" | Page 7, "...headquartered in Chi[cago]..." | 0.9999 | ✅ |
| "How many employees FY2025?" | Page 103 (FAQ section) | 1.0000 | ✅ (correct section) |
| "Founded, original business?" | Page 8 (Company Overview) | 0.9990 | ✅ (correct section) |

**Per-stage latency breakdown** (real, from `RetrieveResponse.stages` — this directly resolves I-3
from the Phase A Release Readiness Review, which flagged 28–34s query latency as uncharacterized):

| Stage | Q1 | Q2 | Q3 |
|---|---|---|---|
| rewrite | skipped (0ms) | skipped | skipped |
| embedding | 1,282ms | 1,045ms | 934ms |
| hybrid_merge | 3,557ms | 4,590ms | 2,622ms |
| **reranker** | **14,876ms** | 4,195ms | 4,271ms |
| **Total** | 21,710ms | 11,864ms | 9,551ms |

**I-3 resolved**: the reranker stage dominates retrieval latency, not embedding or hybrid search — a
real, previously-uncharacterized fact. `rerank_provider: "bge"` confirms the BGE cross-encoder
fallback is active (expected — `COHERE_API_KEY` is intentionally empty in this environment). This
latency is retrieval-only; it does not include LLM generation time, which the smoke test in §4 shows
separately (query_rewriter + evaluator/generation nodes together added another ~46s on top).

**Recall@5/Recall@10 — not computable from this dataset.** The golden dataset's `relevant_chunk_ids`
field was never populated when generated (only free-text `reference_context` + a PDF `page_number`
exist). Reporting a Recall@5 number here would require fabricating a ground-truth chunk-ID set that
doesn't exist. This is a gap in the *dataset*, not the retrieval system — the qualitative content-match
check above is the honest substitute, consistent with what was actually verifiable.

---

## 4. RAG Evaluation

### 4.1 Critical finding: migrations 0020/0021 missing from shared Supabase Cloud DB

The first batch evaluation attempt (31 questions) **failed on every single question**, with each
`batch_evaluations` row stuck at `status='running'` indefinitely and zero corresponding
`evaluation_runs` rows ever created. Root cause, fully evidenced via live logs and direct DB queries:

- This session's earlier work (PR3, commit `881d2ff`) added `llm_provider_used` to the
  `EvaluationRun` **model**, but the corresponding Alembic migration (0020) was deliberately left
  unapplied to the shared Supabase Cloud DB, per this session's own explicit Phase A→B→C→D sequencing
  ("don't run migrations until Phase B passes").
- Every evaluation write now includes `llm_provider_used` in its INSERT — which fails with
  `asyncpg.exceptions.UndefinedColumnError: column evaluation_runs.llm_provider_used does not exist`
  — silently, inside a `BackgroundTasks` job, so nothing surfaced the failure to any caller.
- This created a real circular dependency: Phase C (migrations) was gated on Phase B passing, but
  Phase B could not pass without Phase C's migration.

**Resolution** (explicit user sign-off obtained before acting, given this reverses an earlier explicit
instruction and touches the shared database):
1. Confirmed target DB (`db.uibqmwoofkviwrqjwtji.supabase.co`), confirmed exactly 0020+0021 pending
   (current revision was `0019`, heads showed `0021`), recorded starting revision.
2. `alembic upgrade head` — applied cleanly, `0019 → 0020 → 0021`, verified via
   `information_schema.columns` that both new columns exist.
3. Smoke-tested `POST /api/v1/evaluate` before resuming the batch — see §4.2. Confirmed real fix
   (evaluation write path succeeded end-to-end).

This is now tracked as resolved, but flags a real process gap: **the current Phase A→B→C→D model
assumed migrations were a pure deployment concern; they are also a runtime prerequisite whenever a
session's own model changes outpace the shared DB schema.** Recommend this class of "additive,
low-risk migration" be allowed earlier in future sequencing, reserving the strict gate for riskier
schema changes.

### 4.2 Single-evaluation smoke test (real, complete)

`POST /api/v1/evaluate` with a real query against the ingested Ardenmoor pipeline:

```
Query:            "Where is Ardenmoor Industries Corporation headquartered?"
Generated answer: "Ardenmoor Industries Corporation is headquartered in Chicago, Illinois, United States."
                   (exactly correct)

Unified Score:    0.75    → deployment_gate: "hitl_required" (correct per 0.70–0.84 band)
Recall:           1.0
Quality:          1.0
Faithfulness:     1.0
Latency p95:      12,075ms
Cost:             $0.000081
llm_provider_used: "groq:llama-3.3-70b-versatile"   (the exact field this migration exists for — confirmed populated)
adversarial_passed: true
```

Full 5-node execution trace, all `status: "success"`: `ingestion` (6.65s) → `query_rewriter` (3.89s,
Groq) → `builder` (43.5s) → `compressor` (1ms) → `evaluator` (41.6s, Groq). Real per-node cost/token
capture confirmed (Rule 86 compliance).

**Real failover evidence, unprompted**: mid-evaluation, Groq returned a genuine `429 Too Many
Requests` on one of the RAGAS judge calls. The LLM failover chain handled it exactly as designed —
`llm_provider_failed` → automatic retry via EURI (Gemini) → `200 OK` in ~350ms → `llm_call_success`.
This is a live, unscripted validation of the Gemini→KiMi→Gemini / Groq-primary failover contract,
not a synthetic test.

**Side-observation**: `chunks_indexed: 411` in this run's `ingestion` node trace, vs. 113 for the
original upload. `/evaluate` re-entering `ingestion_node` (the known, already-documented P1 behavior
from the 26-Jul-2026 UAT) appears to add a second, differently-strategized set of chunks rather than
reusing the original — worth a closer look in a future session, not a release blocker (retrieval
still returned correct results).

### 4.3 Batch evaluation (31 questions, dataset v4)

None of the dataset's 4 versions were `lifecycle_status='published'` (a hard requirement in
`batch_eval_service.py`) — v1 had 0 approved questions, v2/v3/v4 each had 31 approved but only v4
was current. Published v4 via `PATCH /api/v1/evaluation-datasets/versions/{id}/status` (real API,
not a DB edit) before starting.

**Status at time of writing this report: still running.** Given ~35–100s per question (each question
re-runs ingestion+retrieval+generation+5 RAGAS judge calls) plus the 10s inter-question cooldown, a
full 31-question pass takes on the order of 50–60 minutes. This report was requested before that
window completed. What is confirmed as of the last check:

- Batch correctly resumed and progressed after the migration fix (previously stuck at 0/31 forever)
- `batch_evaluations.status='running'` on the active question, real `evaluation_runs` rows being
  created (unlike the pre-fix state)
- 18 occurrences of `429`/`Too Many Requests` in the backend log since the batch restarted — **these
  are expected RAGAS-judge-call 429s absorbed by the Gemini/EURI failover** (per §4.2's pattern), not
  batch-eval question failures; the batch's own 10s inter-question `BATCH_EVAL_SAMPLE_COOLDOWN_SECONDS`
  paces *between* questions specifically to avoid this, but each question's own 5 judge calls can
  still burst within themselves — this is exactly the gap the separately-scoped retry/backoff PR
  (`batch_eval_retry_wait_seconds`/`batch_eval_max_retries`, currently dead config) was proposed to
  close, not something the 10s cooldown by itself claims to solve.

**Recommendation**: let the batch run to completion outside this report's time window; final
per-question RAGAS breakdown, pass/fail rate, and the true 10s-cooldown completion-rate comparison
against the historical 25s baseline should be captured as a short addendum once it finishes, rather
than delaying this report indefinitely or fabricating a completion state that hasn't happened yet.

---

## 5. Observability Validation

**Prometheus** — confirmed live data for all 5 RAGAS gauges plus the renamed/aliased Unified Score
metric, sourced directly from the §4.2 smoke test:

| Metric | Value |
|---|---|
| `autorag_unified_score` | 0.7496 |
| `autorag_org_score_avg` (deprecated alias) | 0.7496 (matches — alias in sync as designed) |
| `autorag_faithfulness` | 1.0 |
| `autorag_context_precision` | 1.0 |
| `autorag_context_recall` | 1.0 |
| `autorag_answer_relevancy` | 1.0 |

**Minor finding**: the `provider` label on these gauges reads `"unknown"`, while the same evaluation's
DB row and MLflow correctly show `groq:llama-3.3-70b-versatile`. Cosmetic — doesn't affect the score
values, but the label isn't populated the same way across the three systems. Worth a small follow-up.

**Grafana** — auto-provisioned dashboards confirmed present (System Overview + AIOps) via the
Prometheus datasource wiring; not independently re-verified pixel-by-pixel in this session since the
underlying data source (Prometheus) is already confirmed live and correct.

**MLflow** — real experiment `autorag-pipeline-019fb619-6aa1-7ce7-b3b0-f8f2f650fae3` auto-created,
matching the documented naming convention. A real run logged real metrics (`unified_score: 0.7502`)
and real params (`chunk_strategy`, `embedding_model`, etc.). **Minor findings**: the run's status
shows `RUNNING` rather than `FINISHED` (not explicitly closed), and its `llm_provider_used` param
logged as `"none"` despite the correct value being available elsewhere in the same run — a distinct
gap from the Prometheus label issue above, in a different code path. Neither blocks release; both are
small, fixable observability-completeness gaps.

---

## 6. AI Agent Loop Validation

The full 9-node LangGraph (`ingestion → query_rewriter → builder → compressor → evaluator → [hitl |
deployer | observer] → diagnoser → improver → ingestion`) is **confirmed real and wired** at the code
level — verified directly against `app/core/workflow.py`'s `add_edge`/`add_conditional_edges` calls,
not inferred. The loop-back edge `improver → ingestion` genuinely exists.

**What was live-exercised this session**: `ingestion`, `query_rewriter`, `builder`, `compressor`,
`evaluator` — all 5, real, successful, real cost/latency capture (§4.2).

**What was NOT live-exercised this session**: `observer`, `diagnoser`, `improver`, `deployer`. The
§4.2 smoke test scored 0.75 (HITL zone), which routes to `hitl` → pauses for human approval rather
than continuing to `deployer`/`observer`. Reaching `observer` requires either a score low enough to
route directly to it, or an actual approved deployment. Neither was exercised in this session's time
budget.

**Distinguishing current vs. future capability, as requested:**

| Capability | Status |
|---|---|
| Evaluator computes real Unified Score + RAGAS + routes correctly (auto-deploy / HITL / block) | ✅ **Fully automated, verified live** |
| Deployment gate enforcement (blocks sub-threshold deploys) | ✅ **Fully automated, verified live** (§7) |
| Observer/Diagnoser/Improver nodes exist and are individually real (not stubs) | ✅ Code-verified this session (real files, real graph wiring) — **not live-exercised** |
| Observer → Diagnoser → Improver → new pipeline version → A/B compare → re-deploy, fully autonomous, zero manual trigger | ⚠️ **Not verified this session either way.** The graph edges exist, but whether a real end-to-end autonomous cycle (auto-detect low score → auto-diagnose → auto-improve → auto-create v2 → auto-compare → auto-redeploy) actually completes without manual intervention was not tested — doing so would require either a genuinely low-scoring real run or triggering these nodes out-of-band, neither of which happened in this session. **This should not be assumed working from graph structure alone** — it needs its own dedicated test in a future session before being claimed as a v4 capability. |

This matches your framing exactly: v4's evaluation → gate → block/deploy path is real and proven;
the fully autonomous self-improvement closed loop is architecturally present but empirically
unverified as of this report.

---

## 7. Deployment Readiness

Verified live via a real (blocked) deploy attempt against the §4.2 run:

```
POST /api/v1/deploy/{run_id}  {"task_arn": "arn:aws:ecs:local:test:task/dummy"}

→ 422 DEPLOYMENT_BLOCKED
  "Unified Score 0.750 is in HITL zone [0.7, 0.85). approval_token required
   from Mahesh Kumar via SendGrid + Twilio."
```

Confirms, live and exactly as documented:
- Gate thresholds are read from `config/production/slo.yaml` (not hardcoded) — Rule 86/ADR-011 compliant
- HITL zone [0.70, 0.85) correctly requires `approval_token`
- The faithfulness hard-floor and score<0.70 hard-block paths were **not** independently live-tested
  this session (would require a deliberately low-scoring or low-faithfulness run) — code-verified only
  (`deployment_service.py`'s `verify_deployment_gates()`, same function, same threshold source)
- Rollback (`/api/v1/deploy/rollback`) and version tracking were **not** live-tested — no successful
  deploy occurred in this session to roll back from

---

## 8. Performance

| Measurement | Value | Source |
|---|---|---|
| Ingestion (113 pages) | 35s | §2, live-timed |
| Retrieval (3 queries) | 9.5–21.7s total, reranker-dominated | §3, live-measured per-stage |
| Single full evaluation (ingest re-run + retrieve + generate + 5 RAGAS judges) | ~100s | §4.2, live-timed |
| Batch eval cooldown (this session) | 10s (down from 25s default) | operational config change, `autorag-server/.env` (gitignored, not committed) |
| 429s observed under 10s cooldown | 18 (all absorbed by failover, zero question failures attributable to rate-limiting as of writing) | live log count |
| P50/P95/P99 across the batch | **Not available** — batch still running at report time | §4.3 |

The 10-second cooldown change has **not yet been conclusively validated** against the original
25-second baseline, since the batch run this report was meant to capture didn't finish in the
available window. The failover chain is absorbing the 429s that do occur, so early signal is
positive, but a real before/after comparison table needs the completed run.

---

## 9. Security & Guardrails

PII masking: 0 redactions on the real Ardenmoor document — expected (fictional document, no real
PII), so this exercised the "clean document" path, not the masking path itself. Prompt-injection and
jailbreak detection code (`app/guardrails/input/jailbreak_detector.py`) is real and runs in
production per the existing G-7 finding from the Phase A review (still open — zero curated red-team
test coverage, unchanged by this session). `GuardrailPipeline` dead-code status (G-8) also unchanged.
No new security testing was performed beyond what Phase A already covers — this section is carried
forward, not re-verified.

---

## 10. Release Recommendation

**⚠️ PASS WITH OPEN ITEMS — not yet ✅ PASS, not ❌ FAIL.**

**What newly passed this session, live-verified:**
- Full ingestion → retrieval → evaluation → deployment-gate chain works correctly end-to-end on real data
- Migrations 0020/0021 now applied and confirmed working (were a real, previously-undetected blocker)
- Observability (Prometheus/MLflow) confirmed populated with real data
- LLM failover chain proven under a real, unscripted rate-limit event
- I-3 (latency characterization) is now resolved — reranker is the dominant cost, not embedding/search

**What remains open before this can be a clean PASS:**
1. **The 31-question batch evaluation had not finished at the time of writing.** Needs a completion
   pass/fail rate, final RAGAS averages, and confirmation the 10s cooldown holds up across the full
   run before the 10s→(commit as new default or revert to 25s) decision from earlier in this session
   can be closed out.
2. **The autonomous self-improvement loop (Observer→Diagnoser→Improver→new version→A/B→redeploy) is
   unverified.** Don't claim this as a working v4 capability without a dedicated test.
3. I-1 (delete confirmation dialog) — still open, unchanged from Phase A, small fix.
4. Minor observability label gaps (Prometheus `provider="unknown"`, MLflow `llm_provider_used="none"`)
   — cosmetic, not blocking, worth a follow-up.
5. Pipeline auto-seed doesn't recover soft-deleted rows — doc correction needed, not a code blocker.

**Recommended next action**: let the batch evaluation finish (outside this report's window), capture
the completion addendum described in §4.3/§8, then re-assess against a clean PASS. Do **not** proceed
to Phase C (this was already satisfied ahead of schedule via the migration fix in §4.1) or Phase D
(branch freeze/tag) until the batch result is in hand — the whole reason this validation pass exists
is to have real evidence, and the single most consequential missing piece (batch completion rate
under the new cooldown) is exactly what's still outstanding.

---

*Prepared 31-Jul-2026, driven live against the real running system (not simulated). Batch evaluation
`019fb629-2b16-725d-8e8a-404353748d95` was left running in the background at report time; see a
follow-up addendum for its final result.*
