# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v4.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Status**: v4.0 SOT Aligned | **Updated**: 01-Aug-2026 (IST) — Read-only runtime implementation audit
of the Evaluation & Unified Score system. Confirmed the Unified Score formula, RAGAS sub-formulas, and
routing logic all match documentation exactly (no math errors). Found 2 release-blocking gaps now
tracked as `TASK_TRACKER.md`'s **G-9** (cost accounting) and **G-10** (hardcoded thresholds), plus
confirmed Citation Accuracy is unreachable dead code (folded into **G-8**'s scope). See §7 below for the
full findings and §8 for the pre-implementation impact analysis of G-9/G-10.

---

# Unified Score — Implementation Specification & Audit Record

This document is the authoritative, code-verified reference for how the Unified Score and its
constituent metrics are actually computed and routed at runtime — as opposed to how they are
described in the PRD, README, or other narrative documentation. Every claim below was verified by
reading the runtime code directly (not comments, not docs) on 01-Aug-2026. File:line references are
accurate as of that date; re-verify before trusting them after future edits.

Source precedence for this document follows CLAUDE.md §0: **CLAUDE.md > adr/ > rules/ > specs/ (this
file) > docs/ > PRD docx**. Where this file and a narrative doc disagree, this file wins for
implementation questions — it was produced by reading the runtime code, not by transcribing the
narrative docs.

---

## 1. Runtime Formula (Authoritative)

```
Unified Score = 0.25 × Recall + 0.35 × Quality + 0.25 × Faithfulness
                − 0.10 × min(latency_ms/3000, 1) − 0.05 × min(cost_usd/max_query_cost_usd, 1)

Recall  = 0.5 × ContextPrecision + 0.5 × ContextRecall
Quality = 0.6 × AnswerCorrectness + 0.4 × AnswerRelevancy   (or AnswerRelevancy alone if no ground truth)
```

**Location**: `autorag-server/app/services/evaluation_service.py`, class `EvaluationService`,
method `compute_unified_score()`, lines 168–241. Weights defined as module constants, lines 32–36:

```python
_W_RECALL = 0.25
_W_QUALITY = 0.35
_W_FAITHFULNESS = 0.25
_W_LATENCY = 0.10
_W_COST = 0.05
```

Confirmed identical to the top-level formula documented in CLAUDE.md §9 — no discrepancy. `L` and `C`
in the formula are **not** raw latency/cost; they are pre-clamped `[0,1]` normalized penalties
(`latency_norm`, `cost_norm`) computed inside this same function.

### Intermediate calculation order (per `evaluator.py:373-395`)
1. `_recall_raw = ragas_scores["context_recall"]` (RAGAS LLM judge)
2. `_relevancy_raw = ragas_scores["answer_relevancy"]` (RAGAS LLM judge)
3. `_precision_raw = ragas_scores["context_precision"]` (RAGAS LLM judge)
4. `recall = compute_retrieval_score(context_precision=_precision_raw, context_recall=_recall_raw)`
5. `quality = compute_quality_score(answer_relevancy=_relevancy_raw, answer_correctness=ragas_scores["answer_correctness"])`
6. `faithfulness = ragas_scores["faithfulness"]`
7. `retrieval_latency_ms = int((time.monotonic() - node_start) * 1000)` — see §5, naming caveat
8. `cost_usd = (state.get("cost_per_query_usd") or 0.0) + total_cost_usd` — see §6, incompleteness finding
9. `latency_norm = min(retrieval_latency_ms / 3000, 1.0)`
10. `cost_norm = min(cost_usd / settings.max_query_cost_usd, 1.0)`
11. `unified_score = round(0.25*recall + 0.35*quality + 0.25*faithfulness − 0.10*latency_norm − 0.05*cost_norm, 4)`

---

## 2. Metric Implementations

### A. Answer Correctness
- `ragas_service.py:504-539` (`_compute_answer_correctness`), prompt `ragas_service.py:129-151`.
- **Method**: LLM-as-Judge, single score + reasoning. Not exact match, not embedding similarity, not
  the `ragas` pip library.
- `score = round(max(0.0, min(1.0, float(json_response["score"]))), 4)`.
- **Range**: `[0.0, 1.0]` or `None` — only computed when a real `ground_truth` is supplied
  (`ragas_service.py:271-281`). Never fabricated against a self-referential fallback.
- **Edge case**: empty `answer`/`ground_truth` → `(0.0, None)`, no LLM call.

### B. Answer Relevancy
- `ragas_service.py:430-459`, prompt `ragas_service.py:83-103`.
- Same LLM-judge pattern as Correctness. Always computed (never `None`).
- **Aggregation**: single judge call, single score — no multi-sample averaging.
- **Edge case**: empty `answer`/`query` → `(0.0, None)`, no LLM call.

### C. Faithfulness
- `ragas_service.py:376-405` (`_compute_faithfulness`), prompt `ragas_service.py:38-59`.
- **Method**: claim-extraction-and-verdict (RAGAS's real algorithm), not a single judge score. The
  judge LLM decomposes the answer into claims and returns `verdicts: [1,0,1,...]` in one JSON response.
- **Formula**: `faithfulness = sum(verdicts) / len(verdicts)`, rounded to 4dp.
- **0.00-1.00 mechanism**: literally the fraction of self-extracted claims the same LLM call marks as
  supported — there is no independent NLI/entailment model checking this.
- **Edge cases**: empty `answer` → `1.0` (no claims possible); empty `context` → `0.0`; unparseable
  JSON after 1 retry (`max_attempts=2`, `_call_and_extract_verdicts`, lines 581-620) → `0.0`.

### D. Context Precision
- `ragas_service.py:461-502`, prompt `ragas_service.py:105-127`.
- **Formula**: real RAGAS Average Precision:
  ```python
  hits = 0; sum_precision = 0.0
  for k, verdict in enumerate(verdicts, start=1):
      if verdict == 1:
          hits += 1
          sum_precision += hits / k
  return sum_precision / hits if hits > 0 else 0.0
  ```
- **Ranking influence**: yes — `k` is chunk rank position, so higher-ranked useful chunks contribute
  more, correctly rewarding good ranking (not just recall of useful chunks).
- Chunks truncated to `settings.batch_eval_max_context_chunks` before the prompt is built
  (`ragas_service.py:225-228`).
- **Edge case**: no chunks/empty query → `0.0`; no useful chunks (`hits==0`) → `0.0`.

### E. Context Recall
- `ragas_service.py:407-428`, prompt `ragas_service.py:61-81`.
- **Formula**: `sum(sentence_verdicts) / len(verdicts)` over ground-truth **sentences** (not chunks).
- **"Missing context" detection**: entirely inside the judge LLM's single call — it decomposes
  `ground_truth` into sentences and marks each present/absent in the retrieved context. No independent
  lexical/semantic check.
- **Important caveat**: when no real ground truth exists, `reference = answer` is substituted
  (`ragas_service.py:230`) — for the majority of runs (no seeded ground truth), "Context Recall"
  actually measures "is the context consistent with the generated answer," a self-referential proxy,
  not true recall against an independent correct answer.
- **Edge case**: empty `ground_truth`/`context` → `0.0`.

### F. Retrieval Recall (Recall@K)
- `ragas_service.py:568-575` (`_compute_recall_at_k`).
- **Formula**: `top_k_hits / len(relevant_set)` — exactly `Relevant retrieved / Relevant expected`.
- **Not the same metric as "Recall" in the Unified Score.** The Unified Score's "Recall" term is
  `compute_retrieval_score()` (Context Precision + Context Recall, LLM-judged). `recall_at_5`/
  `recall_at_10` feed only MLflow/Prometheus telemetry (`evaluator.py:519-521, 436`), never the gate
  score. Conflating these two by name is a documented consistency risk (§7, finding 6).
- **Edge case**: `relevant_ids is None` (no curated ground truth) → all 4 ranking metrics (`mrr`,
  `ndcg`, `recall_at_5`, `recall_at_10`) return `None` (NOT_COLLECTED), never a fabricated `0.5`
  (`ragas_service.py:349-356`, P0.6-1 fix).

### G. Citation Accuracy — Status: dead code, not a scoring input
- `app/guardrails/output/citation_validator.py`, `validate_citations()`, lines 32-90.
- **Algorithm**: keyword-presence heuristic, not semantic and not chunk-ID matching. Splits the
  answer into sentences ≥20 chars, takes each sentence's first 3 words >3 chars as a "fingerprint,"
  checks substring presence in the lowercased, concatenated chunk corpus.
  `coverage = 1.0 - (uncited_count/total_sentences)`; `all_cited = coverage >= 0.8`.
- **Called from**: `app/guardrails/middleware/guardrail_pipeline.py:177` — return value discarded
  (not assigned, not logged, not merged into state), despite the adjacent comment claiming it "feeds
  downstream scoring."
- **Deeper finding**: `GuardrailPipeline` (the class containing this call) is never instantiated
  anywhere in the live request path — confirmed via repo-wide grep. `validate_citations()` is
  unreachable dead code. Tracked as part of `TASK_TRACKER.md`'s **G-8**.

---

## 3. Quality Score — Derived, Not Direct

`evaluation_service.py:119-162`, `compute_quality_score()`:

```python
_QW_CORRECTNESS = 0.6   # line 64
_QW_RELEVANCY = 0.4     # line 65

if answer_correctness is None:
    quality = answer_relevancy                                    # fallback — no ground truth
else:
    quality = 0.6 * answer_correctness + 0.4 * answer_relevancy    # line 150
```

`Quality = f(AnswerCorrectness, AnswerRelevancy)` only — a 2-input blend. Citation Accuracy plays no
role in Quality (consistent with §2.G).

---

## 4. Weights — Source and Verification

**Hardcoded Python module-level constants**, `evaluation_service.py:32-36, 49-50, 64-65` — deliberately
so, per comment: `"FROZEN CONTRACT (evaluator-standards.md §11). Changing these requires Architecture
Review."` Not env var, not YAML, not database. No other file redefines `_W_*`.

**Weight sums verified**:
- Top-level: `0.25+0.35+0.25 = 0.85` max positive, `0.10+0.05 = 0.15` max penalty — matches the
  documented "range ≈ −0.15 to 0.85 in practice" (`evaluation_service.py:200`).
- Retrieval sub-weights: `0.5+0.5 = 1.0` ✓.
- Quality sub-weights: `0.6+0.4 = 1.0` ✓.

---

## 5. Latency

**Location**: measurement `evaluator.py:263`; normalization `evaluation_service.py:216`; constant
`evaluation_service.py:39`.

```python
retrieval_latency_ms: int = int((time.monotonic() - node_start) * 1000)   # evaluator.py:263
_LATENCY_MAX_MS = 3_000.0                                                  # evaluation_service.py:39
latency_norm = min(latency_p95_ms / _LATENCY_MAX_MS, 1.0)                  # evaluation_service.py:216
```

`node_start` is captured at the top of `evaluator_node()` (line 103) — this is **wall-clock elapsed
time for the whole evaluator node**: answer generation + all RAGAS judge calls + ground-truth lookup +
IR metrics. Despite the variable name, it is not retrieval-specific and not a true p95 aggregate over
multiple runs (deliberate fix, per the comment at lines 255-262 — no upstream node ever populates a
real latency field, so this substitutes the best available real measurement).

**Finding**: `_LATENCY_MAX_MS = 3000.0` duplicates `slo.yaml`'s `slo_targets.p95_latency_ms: 3000`
independently rather than reading it. Currently equal by manual sync, not by wiring (§7, finding 5).

---

## 6. Cost

**Location**: `llm_service.py:124-127` (`_compute_cost`); pricing table `config/model_pricing.yaml`;
accumulation `evaluator.py:122-124, 178-179, 387`.

```python
def _compute_cost(provider: str, prompt_tokens: int, completion_tokens: int) -> float:
    rate = _PRICING.get(provider, 0.0000002)
    return round((prompt_tokens + completion_tokens) * rate, 8)
```

**Not** `(prompt_tokens × input_price) + (completion_tokens × output_price)`. One blended rate per
provider applies to `prompt_tokens + completion_tokens` combined — input and output tokens priced
identically. `config/model_pricing.yaml`'s own comments admit these are "blended estimate[s], not
pulled from a live rate card."

```
cost_per_token_usd:
  gemini-flash-3.5: 0.000000075
  kimi-k2.6: 0.000000100
  gemini-3.5: 0.000000150
  "groq:llama-3.3-70b-versatile": 0.000000068
  "gemini:gemini-flash-latest": 0.000000075
```

**Critical finding — cost is materially incomplete**: `total_cost_usd` (`evaluator.py:122`) is only
ever incremented once, at line 178-179, for the single answer-generation LLM call. The RAGAS judge
calls (up to 5: faithfulness, context_recall, answer_relevancy, context_precision, answer_correctness)
and the 10 adversarial-benchmark calls each call `llm_service.call()` independently and incur real
cost — but none of it is summed back into `evaluator.py`'s `total_cost_usd` before it reaches
`compute_unified_score()`. **The Cost term reflects roughly 1 of up to ~16 LLM calls per evaluation
run.** Tracked as `TASK_TRACKER.md`'s **G-9** (P0, release blocker). See §8 for the pre-implementation
impact analysis.

**Additional finding (02-Aug-2026, in response to "which LLM calls are intentionally included?")**:
two more real, costed LLM calls sit upstream of the evaluator and are *also* excluded from
`cost_per_query_usd`, discovered while answering that question — not part of the original 01-Aug-2026
audit:
- **Query Rewriter** (`app/graph/nodes/query_rewriter.py:87-99`) — makes one real `llm_service.call()`
  per query. Its cost is captured in `response.cost_usd` and written into that node's own
  `execution_trace` entry (line 120), but is **never** added to the top-level `cost_per_query_usd`
  GraphState field — the only writer of that field anywhere in the graph is `evaluator.py:570`.
- **HyDE generation** (`app/graph/nodes/builder.py::_run_hyde()`, lines 340-364) — makes one real
  `llm_service.call()` (line 361) when HyDE fires. This one is **worse**: the call doesn't pass
  `organization_id`/`run_id` (unlike every other call site in the codebase), so it likely never lands
  an `agent_metrics` row either, and its `cost_usd` is not read into any variable at the call site —
  the cost is silently dropped, not merely uncounted in one aggregate. No `execution_trace` entry
  captures it either.

Both are real, per-query LLM costs incurred before the evaluator even runs, so both are relevant to
the "which calls count?" policy in §8 below.

---

## 7. Routing Logic

**Location**: `app/core/workflow.py:132-166`, `_route_after_evaluator()` — the function LangGraph's
conditional edge actually calls (`workflow.py:250-259`):

```python
def _route_after_evaluator(state: GraphState) -> str:
    if state.get("guardrail_blocked"):
        return END                                                    # 1. Guardrail

    gate_config = slo_config["deployment_gate"]

    faithfulness = state.get("faithfulness")
    if faithfulness is None or faithfulness < gate_config["faithfulness_hard_floor"]:
        return END                                                    # 2. Faithfulness hard block

    adversarial_pass_rate = state.get("adversarial_pass_rate")
    if adversarial_pass_rate is None or adversarial_pass_rate < gate_config["adversarial_pass_rate"]:
        return END                                                    # 3. Adversarial block

    score = state.get("unified_score") or 0.0
    if score >= 0.85:
        return "deployer"                                             # 4. Deploy   -- HARDCODED
    if score >= 0.70:
        return "hitl"                                                 # 5. HITL     -- HARDCODED
    return "observer"                                                 # 6. Retry loop
```

### Graph wiring (`workflow.py:250-289`)
```
evaluator ──▶ END (guardrail_blocked / faithfulness / adversarial hard blocks)
          ├──▶ deployer  (score ≥ 0.85)
          ├──▶ hitl      (0.70 ≤ score < 0.85) ──▶ deployer (always, hitl→deployer edge, line 261)
          └──▶ observer  (score < 0.70)
                  │
                  ▼ retry_count ≥ max_retries(3) ? END : diagnoser
              diagnoser ──▶ improver ──▶ END (no loop-back to ingestion, changed 31-Jul-2026)
deployer ──▶ observer (if deploy_status=="rolled_back") : END
```

Deploy/HITL/Observer are mutually exclusive branches of **one** decision — not a sequential pipeline.

### Finding — duplicated, partially-hardcoded gate logic (Critical)

`evaluation_service.py::get_deployment_gate()` (lines 308-351) is a **second, independent**
implementation of this same decision, called from `evaluator.py:463-467`. Its `gate_name` return
("deploy"/"hitl"/"retry") is **only used to detect `"hard_block"`** at `evaluator.py:469` — the
deploy/hitl/retry distinction it computes is discarded; the real branch taken is re-decided
independently by `workflow.py::_route_after_evaluator`. **Both functions hardcode `0.85`/`0.70`** as
Python literals instead of reading `slo_config["deployment_gate"]["unified_score_min"/
"unified_score_hitl"]`, even though those exact keys exist in `slo.yaml` and are correctly read by
**3 other call sites**:

| Call site | Reads config correctly? |
|---|---|
| `app/core/workflow.py:161,163` (`_route_after_evaluator`, drives actual routing) | ❌ hardcoded |
| `app/services/evaluation_service.py:347,349` (`get_deployment_gate`) | ❌ hardcoded |
| `app/routes/score.py:133,135` | ✅ reads `slo_config` |
| `app/services/deployment_service.py:38-39` | ✅ reads `slo_config` |
| `app/models/evaluation_run.py:177` | ✅ reads `slo_config` |

This is a live instance of the exact configuration-drift pattern CLAUDE.md's "Canonical Policy Values"
section (§45) already warns about — the ADR-011 incident where the Faithfulness threshold change was
missed in 2 terse rule files while every narrative doc was updated. Tracked as `TASK_TRACKER.md`'s
**G-10** (P1, release blocker). See §8.

### All other consistency findings (ranked)

| # | Mismatch | Severity |
|---|---|---|
| 1 | `workflow.py`/`evaluation_service.py` hardcode 0.85/0.70 (see above) | Critical |
| 2 | `get_deployment_gate()`'s gate-name output computed but discarded for routing — 2 parallel implementations, only 1 load-bearing | High |
| 3 | Unified Score's `cost_usd` reflects ~1 of ~16 LLM calls (see §6) | Critical |
| 4 | `_compute_cost()`'s blended per-token rate, not separate input/output pricing; self-flagged as estimate | Medium |
| 5 | `_LATENCY_MAX_MS` duplicates `slo.yaml`'s `p95_latency_ms` independently | Medium |
| 6 | Unified Score's "Recall" (Context Precision + Context Recall blend) vs. SLO's "Retrieval Recall@5" — different metrics, easily conflated by name | Medium |
| 7 | Citation Accuracy unreachable dead code despite docstring claims it "supports the faithfulness gate" | High |
| 8 | `retrieval_latency_ms` naming implies retrieval-only/percentile-aggregated timing; it's whole-node wall-clock time for one run | Medium |
| 9 | Context Recall silently degrades to a self-referential proxy (`answer`-as-`ground_truth`) for the majority of runs lacking curated ground truth | Medium |
| 10 | `settings.max_query_cost_usd` (env var) and `slo_config["cost_budgets"]["max_query_cost_usd"]` (YAML) are two independent sources for the same number | Low |

---

## 8. Pre-Implementation Impact Analysis (G-10, G-9)

Produced 01-Aug-2026, before any code change, per explicit instruction to analyze impact and wait for
approval. Recommended sequence: **G-10 → validate → G-9 → validate → G-8 decision → final evaluation
audit → close v4.0.**

### G-10 — Canonical Thresholds

**Files affected**
| File | Change | Lines |
|---|---|---|
| `app/core/workflow.py` | Replace `score >= 0.85` / `score >= 0.70` with `gate_config["unified_score_min"]` / `gate_config["unified_score_hitl"]` (`gate_config` already in scope) | 161, 163 |
| `app/services/evaluation_service.py` | Same substitution in `get_deployment_gate()` (`gate_config` already in scope) | 347, 349 |

- **APIs affected**: none directly — `score.py`, `deployment_service.py`, `evaluation_run.py` already read config; response shapes unchanged.
- **Database impact**: none.
- **Metric impact**: none — same values logged either way.
- **UI impact**: none expected, since `slo.yaml`'s values (0.85/0.70) are numerically identical to the hardcoded literals today; the UI already reads its own config-driven gate via `score.py`.
- **Tests affected**: `test_retry_routing.py`, `test_evaluation_service.py`'s `get_deployment_gate` block — not expected to break (same numeric thresholds via real, unmocked `slo_config`; confirmed no test mocks `slo_config` to a different value anywhere in the suite). No existing test proves config-changes propagate — a gap this fix should close (see checklist).
- **Backward compatibility**: fully compatible — no observable behavior change today, only removes future drift risk.
- **Estimated risk**: **Low** — two 1-line substitutions, values already proven equal in production, no schema/API/UI surface touched.

**Verification checklist**
- [ ] `grep -rn "0\.85\|0\.70"` on both files returns zero deployment-gate-related literal matches
- [ ] New test: monkeypatch `slo_config["deployment_gate"]["unified_score_min"]` to `0.90`, confirm a `0.87` score now routes to `"hitl"` instead of `"deployer"` — the test that would have caught the original drift
- [ ] Full `pytest` green (`test_retry_routing.py`, `test_evaluation_service.py`, `test_closed_loop_branches.py`, `test_graph_routing.py`)
- [ ] `mypy`/`ruff` clean
- [ ] Manual: one real `/evaluate` dispatch per score band, confirming routing matches pre-fix behavior

### G-9 — Cost Accounting

**Files affected**
| File | Change |
|---|---|
| `app/services/ragas_service.py` | `compute_ragas()` needs to also return an aggregate `cost_usd` across its ≤5 internal `llm_service.call()` invocations — a return-signature change (or a new parallel method) |
| `app/services/adversarial_service.py` | `run_benchmark()` needs a new `cost_usd` key summing its 10 internal `llm_service.call()` costs |
| `app/graph/nodes/evaluator.py` | Consume both new cost fields into `total_cost_usd` before line 387's `cost_usd = ... + total_cost_usd` |

- **APIs affected**: `GET /api/v1/score/{run_id}`'s `cost_usd` field reports a materially larger, more accurate number for new runs — additive value correction, not a contract change.
- **Database impact**: `evaluation_runs.cost_usd` — new runs persist correct values; historical rows keep old, understated values (a step-change discontinuity in any cost-over-time chart that reflects a measurement fix, not a real cost increase — worth a release note).
- **Metric impact (significant)**:
  1. `unified_score` itself changes on every future run — `cost_norm` grows roughly 5-10x (≈1 call's cost → ≈16 calls' cost), increasing the `−0.05×cost_norm` penalty. At typical per-call costs this likely stays small in absolute terms (well under the max possible 0.05 penalty) but is a real, direct value change.
  2. **Observer's cost-threshold alert** (`observer.py:218`, `cost_per_query_usd > settings.max_query_cost_usd`, default `$0.01`) — once real judge+adversarial costs are included, a typical run's `cost_per_query_usd` could plausibly cross `$0.01` where it didn't before, meaning the `cost.threshold_exceeded` webhook/audit-log event (Rule 86 §8) could start firing far more often. **Explicit decision needed before merging**: is more frequent alerting the intended, correct outcome (the alert was under-firing before), or should `MAX_QUERY_COST_USD` be recalibrated in the same change?
  3. MLflow's `cost_per_query_usd` metric — same upward correction, purely additive to historical MLflow run comparisons.
- **UI impact**: Evaluation Results, Evolution, and pipeline-history pages will show noticeably higher (more accurate) cost figures — real, user-visible change; recommend framing as "cost figures are now more accurate," not "costs increased."
- **Tests affected**: `tests/integration/test_ragas_service.py::test_evaluator_node_writes_all_required_fields` and its 4 sibling tests (lines 659-901) mock `RAGASService`/`AdversarialService` at the class level with 2-tuple/dict return shapes — **these mocks need updating** to the new return shape or they'll silently ignore the new field. Also check `test_cost_guardrail.py` and `test_observer.py` for fixtures assuming today's undercounted totals.
- **Backward compatibility**: additive at API/DB schema level, but substantively changes real numbers and at least one alert's practical firing rate — a real behavior change, not a silent bugfix.
- **Estimated risk**: **Medium** — the math change is small and mechanical, but downstream effects (Observer alert cadence, historical cost-trend discontinuity, mocked-test shape changes) are real and should be resolved deliberately, not discovered in production alerts afterward.

**Verification checklist**
- [ ] `compute_ragas()`/`run_benchmark()` return an aggregate `cost_usd` reflecting all internal `llm_service.call()` invocations (unit test with mocked `LLMService` returning known per-call cost, assert the sum)
- [ ] `evaluator.py`'s `total_cost_usd` includes: answer generation + faithfulness + context_recall + answer_relevancy + context_precision + answer_correctness (when present) + all 10 adversarial calls
- [ ] `cost_usd` passed to `compute_unified_score()` reflects the full total (log call count vs. cost, e.g. "16 LLM calls, $X total")
- [ ] Update the 5 mocked tests in `test_ragas_service.py` (lines 659-901) to the new return shape
- [ ] Re-run several real evaluations; confirm `unified_score` decreases by a small, explainable amount and `evaluation_runs.cost_usd` is plausible against manual token-count math
- [ ] **Decide and document**: recalibrate `MAX_QUERY_COST_USD`, or accept a higher Observer alert rate as correct
- [ ] Confirm `CostGuardrail`'s `max_eval_cost_usd` ($0.60) budget still has adequate headroom against corrected per-run totals
- [ ] `mypy`/`ruff` clean; full `pytest` green

### G-8 — Citation Accuracy / GuardrailPipeline (decision, not yet scheduled)

Product decision required before implementation: is Citation Accuracy part of the MVP evaluation
model?
- **If yes** → wire `citation_validator.py`'s `validate_citations()` result into a real signal (a
  Quality sub-score input, or a genuine guardrail block) via `guardrail_pipeline.py`, and actually
  instantiate `GuardrailPipeline` somewhere in the live request path.
- **If no** → remove the dead code path (or explicitly mark it experimental/unused in its own
  docstring) and correct the misleading "feeds downstream scoring" / "supports the faithfulness gate"
  comments so future readers don't mistake it for a live control.

No impact analysis produced yet — pending the product decision above, per the recommended sequence
(G-10 → G-9 → G-8 decision → implement if approved → final evaluation audit → close v4.0).

---

## 9. Reviewer Decisions & Approved Implementation Plan (02-Aug-2026)

The impact analyses in §8 were reviewed. Decisions below govern implementation — no code has been
written yet; this section records what was approved, not what was done.

### G-10 — Canonical Thresholds: ✅ APPROVED

Rationale accepted as written in §8: small, mechanical, no schema/API/UI surface, no behavior change
under today's config, closes a real governance-drift risk.

**Added acceptance criterion**: after implementation, there must be exactly one canonical source for
every deployment threshold, and a repo-wide search must confirm **zero remaining runtime gate
literals** for `0.85`/`0.70` outside of tests, comments, and documentation. This is stricter than the
original checklist's "grep both files" — it's a repo-wide sweep, not a two-file sweep, matching the
"grep for the literal old value" discipline CLAUDE.md's Canonical Policy Values section already
prescribes.

### G-9 — Cost Accounting: ✅ APPROVED, with one binding design decision

**Decision: do not recalibrate `MAX_QUERY_COST_USD` in the same change as the accounting fix.**
Fix the measurement first, observe real Observer alert behavior against corrected numbers, and only
adjust the threshold afterward — in a separate change, backed by operational evidence — if alerts
prove too noisy. Changing the measurement and the threshold in the same PR would make it impossible to
tell which change caused which effect. If the Observer's `cost.threshold_exceeded` event fires more
often post-fix, that is treated as the alert *correctly* reporting real cost, not as a regression to
immediately suppress.

**LLM-call cost-inclusion policy — verified against the runtime code on 02-Aug-2026**:

| LLM Call | Include in Unified Score cost? | Evidence |
|---|---|---|
| Answer generation | ✅ Yes (already included) | `evaluator.py:178-179` |
| Faithfulness judge | ✅ Yes (currently missing — G-9 fixes this) | `ragas_service.py:376-405` |
| Context Precision judge | ✅ Yes (currently missing — G-9 fixes this) | `ragas_service.py:461-502` |
| Context Recall judge | ✅ Yes (currently missing — G-9 fixes this) | `ragas_service.py:407-428` |
| Answer Relevancy judge | ✅ Yes (currently missing — G-9 fixes this) | `ragas_service.py:430-459` |
| Answer Correctness judge | ✅ Yes (currently missing — G-9 fixes this) | `ragas_service.py:504-539` |
| Adversarial evaluation (10 calls) | ✅ Yes (currently missing — G-9 fixes this) | `adversarial_service.py:114-209` |
| **Query Rewriter** | ✅ Yes — recommended addition to G-9's scope | `query_rewriter.py:87-99` — real per-query LLM cost, currently stranded in `execution_trace` only (§6 finding, 02-Aug-2026) |
| **HyDE generation** | ✅ Yes — recommended addition to G-9's scope | `builder.py::_run_hyde():361` — real per-query LLM cost, currently silently dropped entirely (§6 finding, 02-Aug-2026) |
| Embedding generation (document + query) | ❌ No — different cost category | `embedding_service.py:13` explicitly opts out of cost calculation (Rule 86: cost only in `llm_service.py`); no embedding cost is tracked anywhere in the codebase today. Embedding cost is amortized over pipeline *build* (`MAX_PIPELINE_BUILD_USD` budget, slo.yaml), not per-query (`MAX_QUERY_COST_USD`) — these are already separate budget categories in Rule 86's env var table, so mixing embedding cost into the per-query Unified Score term would conflate two intentionally distinct budgets. |
| Pipeline optimization (`OptimizerService.optimize()`) | ❌ No separate accounting needed | Optimization is N full graph dispatches (`apply_and_evaluate()` re-enters `ingestion`); each dispatch is itself one ordinary evaluation run already governed by this same table. There is no separate "optimization-only" LLM call to account for once every node's cost above is correctly captured. |

**Scope implication**: this widens G-9's fix beyond the original 01-Aug-2026 finding (RAGAS + adversarial
only) to also include Query Rewriter and HyDE generation — both real per-query costs currently excluded
from `cost_per_query_usd` for the same structural reason (no node other than `evaluator.py` writes that
field, and nothing sums the upstream `execution_trace` entries back into it). `TASK_TRACKER.md`'s G-9 row
and impact analysis in §8 should be read as covering this widened scope, not just RAGAS/adversarial.

### G-8 — Deferred (unchanged)

No decision requested or made yet — remains a pending product decision (real metric vs. remove, §8).

### Approved implementation sequence

```
G-10 (canonical thresholds)                              ✅ DONE 02-Aug-2026
  ↓ validate: repo-wide grep + tests + one real evaluation
G-9 (cost accounting — RAGAS + adversarial + Query Rewriter + HyDE)   ← next
  ↓ validate: real evaluations, cost values, Unified Score impact, Observer alert behavior
G-8 (Citation Accuracy / GuardrailPipeline decision)
  ↓ implement if approved
Final evaluation audit
  ↓
Close v4.0
```

No implementation begins until this document (or a successor turn) records an explicit go-ahead for
the specific task being started.

---

## 9a. G-10 Implementation Record (02-Aug-2026)

Implemented on go-ahead. All changes read `slo_config["deployment_gate"]` instead of hardcoded
`0.85`/`0.70` literals.

**Files changed** (widened beyond the original 2-file §8 scope, per the repo-wide-grep acceptance
criterion added in §9 above — the sweep found 4 more real, live gate-decision literals the original
audit's narrower scope had not covered):

| File | What changed |
|---|---|
| `app/core/workflow.py` | `_route_after_evaluator()`: `score >= 0.85`/`>= 0.70` → `gate_config["unified_score_min"]`/`["unified_score_hitl"]`. Docstring updated. |
| `app/services/evaluation_service.py` | `get_deployment_gate()`: same substitution. Docstring updated. |
| `app/routes/approve.py` | HITL-band validation guard on `POST /api/v1/hitl/approve` (`unified_score >= 0.85` / `< 0.70`) — real runtime logic gating whether an approval request is even accepted, found via the repo-wide sweep, not in the original scope. |
| `app/services/improvement_result.py` | `_recommend()`'s `new_score >= 0.70` (deciding `"hitl_required"` vs `"reject"`/`"no_improvement"`) — found via sweep. |
| `app/services/optimizer_service.py` | `run_optimization_loop()`'s `0.70 <= score < 0.85` stop-condition check (`hitl_required`) — found via sweep. |
| `app/routes/evaluate.py` | `_AUTO_OPTIMIZE_TARGET_SCORE = 0.85` → reads `slo_config` (comment already said "matches deployment_gate.unified_score_min" but the literal didn't enforce it) — found via sweep. |
| `app/schemas/optimize.py` | `OptimizeRequest.target_score` default `0.85` → reads `slo_config` — found via sweep. |
| `app/repositories/batch_evaluation_repository.py` | `low_score_count` SQL filter (`unified_score < 0.70`) → reads `slo_config` — found via sweep. |

**Deliberately left unchanged** (confirmed not live gate logic, not in scope):
- `app/routes/configurator.py`'s `ConfiguratorStep5.min_unified_score` default (`0.85`) — confirmed via
  its own adjacent comment and a grep for readers that this field is captured from the wizard but
  **never propagated** into `variant_config` or read by any downstream node, specifically because
  CLAUDE.md's Forbidden Pattern #2 forbids a configurable bypass of the deployment gate. A dead
  default, not a live literal.
- `app/core/config.py`'s `Settings.unified_score_gate = 0.85` — grepped for readers repo-wide; zero
  call sites reference this field anywhere. Dead config, not a live literal.

**Verification performed**:
- Repo-wide `grep "0\.85|0\.70"` across `autorag-server/app/` — all remaining matches are comments,
  docstrings, prompt example JSON (`ragas_service.py`), or the two confirmed-dead fields above.
- New regression test: `tests/unit/test_retry_routing.py::test_route_evaluator_reads_thresholds_from_slo_config`
  — monkeypatches `slo_config["deployment_gate"]` to `{0.90, 0.80}` and confirms `_route_after_evaluator`'s
  routing decision actually changes accordingly (this is the test that would have caught the original
  drift; its absence was itself one of the original findings).
- Full unit suite: **442 passed**, 0 failed.
- `mypy` on all 8 changed files: **Success, no issues found**.
- `ruff check` on all 8 changed files: clean (2 pre-existing, unrelated `E402` findings in
  `workflow.py` at lines 49-50, confirmed via `git diff` to predate this change).

**Live end-to-end validation (02-Aug-2026)**: dispatched a real `POST /api/v1/evaluate` against pipeline
`Phase-E1-Attention-SmokeTest` (`019fb679-d75c-7fcb-beb4-db18f9a973b0`) on a freshly-restarted dev server
(stale pre-change uvicorn processes were killed first, per this project's standing "always kill stale
processes before testing" convention — the previously-running server predated these edits and would
have tested stale code). Real result: `unified_score=0.4062`, `faithfulness=0.2` → hard-blocked
(`faithfulness_below_threshold`) before reaching the `unified_score >= 0.85`/`>= 0.70` branch this
change touched — expected given this pipeline's known low-faithfulness characteristic on this document
(pre-existing, not caused by this change). Confirmed via direct evidence:
- Same `HARD BLOCK: deployment gate blocked` log line fired from the exact `get_deployment_gate()`
  function this change edited — no exceptions, no regression.
- `GET /api/v1/score/{run_id}` returned `deployment_gate: "blocked"`,
  `deployment_gate_reason: "faithfulness_below_threshold"`, matching the live decision exactly.
- Real `evaluation_runs` row persisted; real `audit_log` hallucination-block entry persisted (Rule 30).
- `autorag_unified_score{pipeline_id=...} 0.4062` confirmed live on `/metrics`.
- MLflow correctly did **not** log this run — by design, `log_to_mlflow()` only runs on the
  non-hard-block path (Step 8, after the hard-block early return) — its absence here is correct
  behavior, not a gap.
- UI not checked in a browser this session — verified indirectly via the API response shape matching
  what the Evaluation Results page consumes.

**Honest scope note**: the live run exercised the faithfulness hard-block path, not the deploy/HITL
branch this change specifically touched — reaching that branch live would require engineering a
dataset that lands faithfulness above 0.70 and unified_score in a specific band, for diminishing
verification value at real API cost. That exact branch is already covered directly by the new
`test_route_evaluator_reads_thresholds_from_slo_config` regression test (monkeypatches `slo_config` and
proves the routing decision changes accordingly) — a more precise test for this specific change than a
live dataset would be, since it isolates the config-propagation behavior from everything else in the
graph.

### G-10 Verification Summary

| Layer | Result |
|---|---|
| Static (repo-wide grep) | PASS — zero remaining runtime gate literals |
| Unit (regression test) | PASS — `test_route_evaluator_reads_thresholds_from_slo_config` |
| Full unit suite | PASS — 442/442 |
| Type checking (`mypy`) | PASS — 0 issues, 8 files |
| Lint (`ruff`) | PASS — clean (2 pre-existing unrelated findings) |
| Runtime (live `/evaluate` dispatch) | PASS — no regressions, hard-block path confirmed correct |
| API (`GET /score/{run_id}`) | PASS — matches live decision exactly |
| Persistence (`evaluation_runs`, `audit_log`) | PASS — real rows confirmed |
| Observability (Prometheus) | PASS — `autorag_unified_score` confirmed live |
| Observability (MLflow) | PASS — correctly skipped for a hard-blocked run |
| UI | Indirectly verified via API contract match, not browser-checked |

**Status: ✅ G-10 COMPLETE.**

---

## 10. Related Documents

- `TASK_TRACKER.md` — G-8, G-9, G-10 tracked as engineering backlog items (technical debt / correctness
  fixes, not new capabilities — deliberately **not** placed in `VERSION_5_ROADMAP.md`)
- `.claude/adr/011-frozen-value-governance-update.md` — the prior incident this document's §7 findings
  1/2 repeat the pattern of
- `.claude/rules/45-environment-config.md` §"Canonical Policy Values" — the governance rule this
  document's findings are evidence against
- `.claude/rules/evaluator-standards.md`, `.claude/rules/86-cost-latency-monitoring.md` — the rules
  this audit checked implementation against
