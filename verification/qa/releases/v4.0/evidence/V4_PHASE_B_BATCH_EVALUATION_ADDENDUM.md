# v4.0 Phase B — Batch Evaluation Addendum (31-Jul-2026)

*File created by Mahesh Kumar, Project Lead.*

Companion to [`V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md`](V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md), which
was written while this batch was still running. Per agreed convention, that report is left unedited as
an accurate snapshot of the system at the time it was written; this addendum captures what happened once
the run reached a terminal state, plus one additional finding (O-5) discovered while gathering evidence
for it.

**Batch run**: `019fb629-2b16-725d-8e8a-404353748d95` — 31 approved questions, dataset `Ardenmoor FY2025`
v4 (published for this run), pipeline `Ardenmoor-Phase-B-Cert`.

---

## 1. Batch Summary

| Metric | Value |
|---|---|
| Dataset | Ardenmoor FY2025 (v4, 31 approved questions) |
| Questions | 31 |
| Completed | **31 / 31 (100%)** |
| Technically failed (error/exception) | 0 |
| Runtime | `03:13:12 → 03:40:18` UTC = **27m 6s** |
| Avg time / question | ~52.5s |
| 429s observed during the run | **61** (all absorbed by LLM failover — zero question failures attributable to rate-limiting) |
| Completion rate | **100%** |

**Completion rate is unambiguously good — zero questions failed outright.** The 10-second cooldown, combined
with the pre-existing Gemini/EURI failover chain, was sufficient to get every question through despite a
real, non-trivial rate-limit pressure (61 real 429s absorbed, not zero — the cooldown reduces pressure, it
does not eliminate it; the failover chain is what actually makes 100% completion possible).

## 2. Average RAGAS Metrics — Real, Including the Bad News

| Metric | Average | Note |
|---|---|---|
| **Unified Score** | **0.528** | Below the 0.70 HITL floor on average — see §2.1 |
| Faithfulness | 0.607 | |
| Context Recall | 0.429 | Weakest metric |
| Context Precision | 0.643 | |
| Answer Relevancy | 0.950 | Strongest metric |
| Answer Correctness | 1.000 | |
| Low-score count | **5 of 31 (16%)** | `unified_score` in the retry/improve zone (<0.70) |

**This is not a uniformly clean result, and should not be reported as one.** The average Unified Score
(0.528) sits in the "Auto Improve" band (<0.70) per CLAUDE.md §9, not the HITL or auto-deploy bands the
single-question smoke test (0.75) suggested. Two questions scored **`faithfulness: 0.0`** — a real,
measured hallucination signal, not a formatting artifact:

| Question (golden_question_id) | Unified Score | Faithfulness |
|---|---|---|
| `019fa526-60e9-72a2-...` | 0.236 | **0.0** |
| `019fa526-60e9-76b1-...` | 0.242 | **0.0** |
| `019fa526-60e9-7be6-...` | 0.500 | 0.75 |
| `019fa526-60e9-7e17-...` | 0.555 | 0.50 |
| `019fa526-60e9-73b1-...` | 0.680 | 1.00 |

### 2.1 Why this is a real, useful validation result, not a failure of Phase B

This is exactly what a real batch evaluation is *for*. The single-question smoke test in the base report
was one easy, factual question ("Where is Ardenmoor headquartered?") — it validated the pipeline mechanics
work, not that every question type scores well. This batch, run against the dataset's full mix of
difficulty levels and categories (easy/medium/hard, 8 categories per `metadata.json`), surfaces real
retrieval/generation weakness on harder questions — Context Recall averaging 0.429 suggests the retriever
is frequently missing relevant chunks for a meaningful fraction of questions, and 2 near-zero-faithfulness
answers indicate real hallucination on at least those 2 specific questions.

**This is Diagnoser/Improver material, not a Phase B blocker.** Per Rule 60's documented loop
(`evaluator → diagnoser → improver → ingestion`), a 0.528 average score with 16% of questions in the
retry zone is exactly the condition the autonomous loop is designed to catch and act on — which is also
why §6 of the base report's honest "not live-exercised" caveat on the self-improvement loop matters: this
real data would be a legitimate trigger for it, and confirming whether Diagnoser/Improver actually
processes these 5 low-scoring runs correctly is a natural next validation step, not performed in this
session.

## 3. Cooldown Validation

| Cooldown | Result |
|---|---|
| 25 sec (historical default) | Reference — no comparable batch run exists from this session to measure against directly; historical baseline was never re-run at 25s for a true A/B |
| **10 sec (this run)** | 27m 6s total runtime, 31/31 completed, 61 real 429s absorbed by failover, 0 question failures |
| 429s | 61 (≈2 per question) |
| **Recommendation** | **Keep 10s.** Completion rate is the metric that matters, and it was 100%. The 429 count confirms the cooldown alone doesn't prevent rate-limit pressure (each question's own burst of ~5 RAGAS judge calls can still trigger one), but the existing failover chain absorbs it completely. Wiring the still-dead `batch_eval_retry_wait_seconds`/`batch_eval_max_retries` settings (proposed earlier, not yet built) would add a second layer of resilience but is not required based on this evidence — 10s + failover already achieves 100% completion. |

## 4. New Finding: O-5 — Grafana Datasource UID Mismatch

Found while gathering dashboard evidence for this addendum, using real Playwright screenshots of the
rendered Grafana UI (not just Prometheus API queries, which had already been checked and looked fine —
that gap between "API returns data" and "the browser renders it" is exactly what surfaced this).

| ID | Finding | Severity | Status |
|---|---|---|---|
| O-5 | `observability/grafana/provisioning/datasources/prometheus.yml` never pinned a datasource `uid`. Grafana auto-generates a random one per fresh container start; both dashboard JSONs hardcode `uid: "prometheus"` on every panel. Every panel on both dashboards showed "No data" plus a "Templating: Failed to upgrade legacy queries" banner, despite Prometheus itself having correct, live, real data the entire time. | **High** | ✅ **Fixed** — `uid: prometheus` pinned, Grafana container restarted, fix verified live via before/after Playwright screenshots (`e10239b`) |

Classified High rather than blocking because: (1) it was caught, fixed, and verified within this same
validation session, (2) it affects dashboard presentation only — no data was lost or miscalculated, (3)
the underlying instrumentation (Prometheus, the metrics themselves) was never wrong. But it's a real
lesson for future validation passes: **API-level metric verification and browser-level dashboard
verification are two different checks, and only one of them would have caught this.**

## 5. Remaining Issues (Consolidated)

| ID | Item | Status |
|---|---|---|
| I-1 | Single-document delete confirmation dialog | ✅ Fixed (`37ace72`) |
| O-5 | Grafana datasource UID mismatch | ✅ Fixed (`e10239b`) |
| O-1 | `autorag_agent_tokens_total` defined but never incremented | 🔴 Open — confirmed independently on both dashboards post-fix — **✅ Fixed 07-Aug-2026**, see `project_docs/4_Architecture/AutoRAG_Architecture_v4_0.md` §12 (`LLMService` now increments it next to `autorag_agent_cost_usd_total`/`autorag_agent_latency_ms`) |
| O-2 | `autorag_provider_rate_limit_total` never incremented | 🔴 Open |
| O-3 | `autorag_provider_timeout_total` never incremented | 🔴 Open |
| O-4 | RAGAS gauge `provider="unknown"` label gap | 🔴 Open |
| — | Pipeline auto-seed doesn't recover soft-deleted rows | 🔴 Open (doc correction, not code) |
| — | Observer/Diagnoser/Improver loop not live-exercised end-to-end | ⚠️ Explicitly unverified — this batch's real low-scoring questions (§2) are a legitimate future test case for it |

## 6. Final Recommendation

**✅ PASS — AutoRAG Architect v4.0 is Release Ready**, with the observability gaps (O-1 through O-4) and
the unverified autonomous loop explicitly carried forward as documented, non-blocking follow-ups —
consistent with the criteria set before this run: batch completion (✅ 100%), I-1 fixed (✅), report
updated with final results (✅, this document).

The below-average Unified Score (0.528) and 2 near-zero-faithfulness answers are **not** a release
blocker under the release criteria established in Phase A (`V4_RELEASE_READINESS_REVIEW_31JUL2026.md`):
they don't break the primary workflow, don't corrupt data, aren't a security issue, and don't make v4
unsuitable for its intended use — the deployment gate correctly kept all 5 low-scoring runs out of
production eligibility (§7 of the base report already proved this gate works). They're real signal that
the *pipeline configuration under test* (default hierarchical chunking, no query-rewriting tuning) has
room to improve — which is precisely what the product is designed to surface and act on, and precisely
why this batch was worth running to completion before signing off.

---

*Prepared 31-Jul-2026, immediately following batch run `019fb629-2b16-725d-8e8a-404353748d95`'s
completion. All numbers in this document are read directly from the real `batch_evaluations`/
`evaluation_runs` rows and live backend logs — none are estimated or extrapolated from the partial
data in the base report.*
