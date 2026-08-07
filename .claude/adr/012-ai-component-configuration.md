# ADR-012: AI Component Configuration — Decoupled LLM Judge Provider/Model

*File created by Mahesh Kumar, Project Lead.*

**Status**: Accepted — implemented, unit-tested, and live-verified end-to-end (06-Aug-2026) | **Date**: 03-Aug-2026
**Deciders**: Mahesh Kumar / Bhavesh Patel (implementation approved incrementally during review; live verification confirmed via a real UI-triggered evaluation on 06-Aug-2026 — `judge_provider: "openrouter"`, `judge_model: "meta-llama/llama-3.3-70b-instruct"`, Evaluation Engine card rendering correctly)
**Amends**: None directly, but changes the *scope* of `CHAT_PROVIDER_ORDER` (introduced 17-Jul-2026, `app/core/config.py`'s `resolve_chat_provider_chain()`) from "the one chat chain" to "the Generation chain specifically."

## Context

A live manual-testing session (03-Aug-2026) traced the full evaluation pipeline end to end and confirmed, from code, that:

- **Answer generation** (`app/graph/nodes/evaluator.py:157`) and **RAGAS LLM-judge calls** (`app/services/ragas_service.py:655`, `_call_and_extract_verdicts()`) both call the same `LLMService.call()` with no `preferred_provider` argument, resolving through the identical `resolve_chat_provider_chain(settings)` (built from `CHAT_PROVIDER_ORDER`).
- There is **no separate judge-model configuration anywhere in the codebase** — confirmed by grepping `app/core/config.py` and `app/services/llm_service.py` for `JUDGE_MODEL` / `EVALUATOR_MODEL` (no matches).
- `GraphState["llm_provider_used"]` (`evaluator.py:182`) is set from `answer_llm_response.provider` — **the generation call's response only**. The judge's actual provider is not captured anywhere, so the Evaluation page's "Generated using groq:llama-3.3-70b-versatile" label is misleading if read as "this pipeline's evaluation used Groq" — it only confirms the generator.
- Under the current live `.env` (`CHAT_PROVIDER_ORDER=groq,gemini,kimi`), generation and judging happen to draw from the same pool and will usually land on the same provider, but a rate-limit or transient failure between the two calls can make them diverge within a single run, purely as an artifact of failover timing — not a deliberate design choice, and not currently observable in the persisted data.

This was flagged as a transparency gap, not a functional bug: the pipeline works as designed, but there is no way today to configure a *different, dedicated* judge model (e.g. for cost control, for a stronger/more consistent grading model, or for enterprise auditability of "which model graded this answer").

### Requirements driving this ADR

1. A dedicated LLM Judge configuration, independently configurable from the Generator.
2. Meta Llama 3.3 70B Instruct as the default Judge model, with its own fallback chain (not inherited from Generation's chain).
3. All RAGAS LLM-judge metrics (Faithfulness, Answer Relevancy, Context Precision, Answer Correctness) route through the dedicated Judge configuration.
4. Judge runtime metadata (`judge_provider`, `judge_model`, `judge_latency_ms`, `judge_tokens`, `judge_cost`) persisted per evaluation run.
5. An "Evaluation Engine" UI panel surfacing Generation vs. Judge vs. Embedding vs. Reranker, populated only from real runtime data — never fabricated for historical rows that predate this change.
6. Full backward compatibility — no breaking change to existing `.env` files, GraphState schema, or `evaluation_runs` schema.

## Decision

### 1. New provider-resolution function, not a new service

Add `resolve_judge_provider_chain(settings)` in `app/core/config.py`, structurally identical to the existing `resolve_chat_provider_chain()` (same `ProviderEndpoint` return shape). `LLMService.call()` gains one new optional parameter:

```python
async def call(
    self,
    prompt: str,
    x_trace_id: str,
    ...,
    chain: Literal["chat", "judge"] = "chat",
) -> LLMResponse:
    ...
    providers = (
        resolve_judge_provider_chain(settings)
        if chain == "judge"
        else resolve_chat_provider_chain(settings)
    )
```

This is the one behavioral fork. Everything else about `LLMService` — caching, cost calculation (Rule 86: cost stays centralized here, never duplicated), Prometheus metrics, the injection guard — is untouched and shared. No second service class; no duplicated ~400 lines of failover/retry/cost logic (Rule 00: prefer extending existing patterns).

**Call-site changes** (the only places behavior actually changes):
- `ragas_service.py:655` — add `chain="judge"` to the existing `self._llm.call(...)` invocation.
- `evaluator.py:157` (generation) — **no change**; defaults to `chain="chat"`.

### 2. Env var naming — new vars additive, no rename of `CHAT_PROVIDER_ORDER`

The user's proposal (`GENERATION_PROVIDER_ORDER`/`GENERATION_MODEL`, `JUDGE_PROVIDER_ORDER`/`JUDGE_MODEL`, `EMBEDDING_PROVIDER`/`MODEL`, `RERANK_PROVIDER`/`MODEL`) is the right long-term mental model, but renaming `CHAT_PROVIDER_ORDER` itself would break every already-distributed `.env` file (root, `autorag-server/`, `autorag-client/` — CLAUDE.md §4 Monorepo Rules: these are hand-distributed by leads, not regenerated). Resolution: **keep the literal env var name `CHAT_PROVIDER_ORDER`**, but treat it as "the Generation chain" in code comments, the new `resolve_judge_provider_chain()` docstring, and the UI label — i.e., the *conceptual* Generation/Judge/Embedding/Rerank framing lives in documentation and the UI, not in a breaking env var rename. Embedding (`Gemini Embedding 2`, frozen at 768 dims — CLAUDE.md §11 frozen contract) and Reranker (`Cohere Rerank v3` → BGE fallback) already have their own dedicated resolution paths (`resolve_gemini()`, `RerankService`) — this ADR does not touch those; the Evaluation Engine UI simply reads their existing, already-resolved values, no new config needed there.

**New env vars** (additive, all optional with a safe default):

| Var | Default if unset | Purpose |
|---|---|---|
| `JUDGE_PROVIDER_ORDER` | falls back to `CHAT_PROVIDER_ORDER`'s value (today's behavior, unchanged) | Ordered judge failover chain |
| `JUDGE_MODEL` | `meta-llama/llama-3.3-70b-instruct` | Judge model name (renamed from `JUDGE_MODEL_PRIMARY` per review — the provider order already implies failover, "primary" was redundant) |
| `OPENROUTER_API_KEY_LLM_JUDGE` | none — required only if `JUDGE_PROVIDER_ORDER` includes `openrouter` | Judge-chain OpenRouter credential (exact name as configured in the real `.env`) |
| `OPENROUTER_BASE_URL` | `https://openrouter.ai/api/v1` | OpenRouter endpoint |

If `JUDGE_PROVIDER_ORDER` is unset, `resolve_judge_provider_chain()` returns exactly what `resolve_chat_provider_chain()` returns today — **zero behavior change for every environment that doesn't opt in**, satisfying requirement 6.

### 3. Provider adapter model: native-first, OpenRouter as one adapter among several

Per review feedback, OpenRouter is **not** the foundation — it's one named entry in the provider list, on equal footing with Groq/Google/OpenAI/Anthropic/KiMi. `ProviderEndpoint` already carries `(api_key, base_url, model_name)`; an OpenRouter entry is just another `ProviderEndpoint` pointing at `openrouter.ai`'s OpenAI-compatible endpoint with a model string like `meta-llama/llama-3.3-70b-instruct`. This keeps native provider integrations (a direct Anthropic or OpenAI key, if the team adds one later) as first-class, equally-weighted options — no architectural dependency on OpenRouter specifically.

### 4. GraphState — no new top-level fields (frozen contract, Rule 8)

`judge_provider`/`judge_model`/etc. are **not** added to `GraphState`. They're threaded through the existing `ragas_metrics` dict returned by `RagasService.compute_ragas()` — the same untyped-passthrough pattern `score_provenance` already uses (`evaluator.py`, `evaluation_dispatch.py:197-200`). This avoids `graph-state-governance.md` Rule 8's Architecture Review gate entirely, since no frozen schema is touched.

```python
# ragas_service.py — compute_ragas()'s return dict gains:
"judge_provider": <str>,       # from the LLMResponse.provider of the first judge call this run
"judge_model": <str>,          # resolved model_name for that provider
"judge_latency_ms": <int>,     # summed across all judge calls this run
"judge_tokens": <int>,         # summed prompt+completion tokens, all judge calls
"judge_cost_usd": <float>,     # summed cost, all judge calls (Rule 86: still computed only in llm_service.py; ragas_service.py only sums the per-call values LLMService already returned)
"judge_total_calls": <int>,       # RAGAS makes 4-5 LLM calls per evaluation
                                   # (faithfulness, context_recall, answer_relevancy,
                                   # context_precision, +answer_correctness when
                                   # ground truth exists), each with a bounded retry
                                   # on unparseable JSON -- includes discarded/
                                   # retried attempts, same policy as cost/tokens.
"judge_successful_calls": <int>,  # calls that returned usable output (non-empty
                                   # verdicts, where retry-on-unparseable applies)
"judge_failed_calls": <int>,      # total_calls - successful_calls
"judge_fallback_used": <bool>,    # True if this run's judge calls did not all
                                   # resolve to the same provider (real mid-run
                                   # failover happened -- see _JudgeCallStats)
"judge_provider_chain": <list[str]>,  # the resolved JUDGE_PROVIDER_ORDER family
                                       # names, e.g. ["openrouter", "gemini", "kimi"]
                                       # -- the static config, not per-call data
```

**Not implemented from review feedback**: `judge_request_id` and `judge_finish_reason` — `LLMResponse` (`llm_service.py`) does not currently carry either field from any provider's raw API response; adding them would be a real `LLMResponse` schema change touching every call site in the codebase (generation included), not a `ragas_service.py`-local addition. Flagged as a possible follow-up ADR if per-call request tracing becomes a real debugging need, not assumed into scope here.

**Important caveat on "success"**: a call that exhausts the entire judge provider chain (every fallback fails) never reaches `_JudgeCallStats.record()` at all — `LLMService.call()` raises `LLMProviderError`, which `compute_ragas()`'s `try/except` converts to `EvaluationFailedError`, aborting the whole evaluation. `judge_failed_calls` only counts calls that got a real LLM response but produced unparseable/empty output (the one retry path this codebase has today) — it is not a count of "silently swallowed provider outages."

### 5. Database — no migration (frozen contract, `DB_SCHEMA.md`)

No new `evaluation_runs` columns. The fields above live inside the existing `ragas_metrics` JSONB column, which is already persisted every run (`evaluation_dispatch.py:237`, `ragas_metrics=final_state.get("ragas_metrics")`). Old rows simply lack these keys — read as `None`/absent, not a schema violation, no backfill needed.

### 6. API — no version bump, no route change

`GET /score/{run_id}` and `GET /diagnose/{run_id}` already return `ragas_metrics` verbatim (`score.py`, `diagnose.py`). The new keys appear automatically. This is additive-only per Rule 35 — no existing field renamed or removed.

### 7. Frontend — implemented (06-Aug-2026)

- `autorag-client/types/generated-api.ts` regenerated against the live backend (CLAUDE.md §6 instruction 10). `ScoreResult.ragas_metrics` stays `Record<string, unknown>` (was already loosely typed before this ADR — the judge fields need no new frontend type, matching the backend's own untyped-passthrough choice).
- New `components/evaluation/EvaluationEngineCard.tsx`, wired into `EvaluationDashboard.tsx` next to the existing Cost & Latency panel. Reads `score.llm_provider_used` (Generation) and `score.ragas_metrics.judge_provider`/`judge_model`/`judge_total_calls`/`judge_fallback_used`/`judge_provider_chain` (Judge) — renders "Not captured for this run" for any pre-ADR-012 historical row, never fabricates a value. Embedding/Reranker rows intentionally show "Not available in this view" rather than guessing — `ScoreResult` carries no pipeline-level embedding/reranker fields today; wiring those in would need a separate pipeline fetch, out of scope for this ADR.

## Rationale

- Reuses `LLMService` entirely (Rule 86: single cost-calculation site preserved) instead of a parallel judge service — half a line of new surface area (`chain` param) vs. duplicating failover/retry/cache/cost logic.
- No frozen-contract violations (GraphState, DB schema) — both are respected by nesting new data in already-existing untyped JSON fields, matching the precedent `score_provenance` already set.
- No breaking change to distributed `.env` files — `CHAT_PROVIDER_ORDER` keeps its name and meaning; new vars are additive with safe defaults reproducing today's exact behavior when unset.
- OpenRouter treated as an adapter, not infrastructure — keeps the door open for native OpenAI/Anthropic keys later without re-architecting.

## Consequences

- **New external vendor dependency**: whichever provider actually serves Meta Llama 3.3 70B Instruct (OpenRouter, or a native Meta/Together/Groq-hosted endpoint) is a new integration outside today's approved stack (CLAUDE.md's stack table: EURI/Gemini/Groq/KiMi only). This ADR proposes the *architecture*; a follow-up decision (or an amendment to this ADR) must name the specific provider and confirm its terms/pricing before any key is wired in.
- `agent_name="evaluator"` remains the Prometheus/cost label for both generation and judge calls (unchanged) — if per-component cost dashboards are wanted later, `agent_name` would need a `chain`-aware suffix (e.g. `evaluator_judge` vs `evaluator_generation`); out of scope for this ADR, flagged for a future iteration.
- Until a real judge call is made with `chain="judge"` and a provider/model resolved, `ragas_metrics.judge_provider`/`judge_model` stay absent — the UI must never fabricate a value in their place (no-fabrication discipline already established this session for Recall@5/Golden Dataset wording).
- Rollout is purely additive and reversible: unset `JUDGE_PROVIDER_ORDER` at any time to fall back to today's shared-chain behavior with zero code changes required.

## Rollout Plan — all steps complete (06-Aug-2026)

1. ✅ Land `resolve_judge_provider_chain()` + `LLMService.call(chain=...)` param.
2. ✅ Flip `ragas_service.py`'s judge calls to `chain="judge"`.
3. ✅ Add `judge_provider`/`judge_model`/`judge_latency_ms`/`judge_tokens`/`judge_cost_usd`/`judge_total_calls`/`judge_successful_calls`/`judge_failed_calls`/`judge_fallback_used`/`judge_provider_chain` to `ragas_service.py`'s returned dict.
4. ✅ Build `EvaluationEngineCard`, wired into `EvaluationDashboard.tsx`.
5. ✅ `JUDGE_PROVIDER_ORDER=openrouter,gemini,kimi` + `OPENROUTER_API_KEY_LLM_JUDGE` set in `autorag-server/.env`.
6. ✅ **Live verification (06-Aug-2026)**: a real evaluation triggered through the actual UI (not a direct API call) returned `judge_provider: "openrouter"`, `judge_model: "meta-llama/llama-3.3-70b-instruct"`, `judge_provider_chain: ["openrouter", "gemini", "kimi"]`, `judge_total_calls: 4`, all successful, no fallback — confirmed both via `GET /score/{run_id}` and by visually inspecting the rendered Evaluation Engine card. One real bug found and fixed during verification: `judge_provider_chain` initially mixed full resolved model labels with bare EURI aliases instead of clean family names — fixed and re-verified.

## Resolved: Default Judge Provider

**OpenRouter, not EURI.** A review pass suggested defaulting to EURI for MVP consistency with the Generation chain — factually incorrect for this specific model choice: EURI (`app/core/config.py`'s `resolve_gemini()`/`resolve_kimi()`) only ever resolves to Gemini or KiMi model aliases in this codebase; it has no route to Meta Llama 3.3 70B Instruct. Since a real `OPENROUTER_API_KEY_LLM_JUDGE` credential is already configured (03-Aug-2026), OpenRouter is the actual, working default:

```
JUDGE_PROVIDER_ORDER=openrouter,gemini,kimi
JUDGE_MODEL=meta-llama/llama-3.3-70b-instruct
```

Native provider keys (direct Meta/Together/Anthropic/OpenAI) remain available as future fallback slots per the provider-adapter model above (§3) — `_JUDGE_RESOLVERS` already includes every chat-chain resolver, so adding a native key later is additive, not a redesign.

## Related Finding: RAGAS Judge Context Truncation (P0, found during live verification, fixed separately)

Live-verifying ADR-012 against a real evaluation surfaced a pre-existing, unrelated **P0 evaluation-correctness bug**, not caused by this ADR but exposed by it: the same real run that confirmed `judge_provider`/`judge_model` capture also returned `Faithfulness=0.0` and `Context Recall=0.0` on an answer that was, on inspection, genuinely well-grounded.

**Root Cause**: The evaluation pipeline built the RAGAS judge's context independently of what Generation actually used — `evaluator.py` rebuilt `context_texts` from raw `state["retrieved_chunks"]`, and `ragas_service.py`'s `compute_ragas()` then truncated that to the top 2 chunks × 400 characters (`batch_eval_max_context_chunks`/`batch_eval_max_context_chars`), while Generation's prompt used `compressed_context` — the Compressor's real token-budget selection (`settings.max_prompt_tokens`, typically thousands of tokens). This violated the evaluator's core invariant that the judge must see the same evidence the generator actually used, and systematically biased Faithfulness/Context Recall toward 0 on any answer whose supporting detail lived past chunk #2 or character #400 — which most non-trivial documents do.

**Fix** (`app/graph/nodes/evaluator.py`'s new `build_ragas_context_texts()`, `app/core/config.py`): the judge now evaluates against `compressed_context` itself (split back into chunk-sized pieces on the same `"\n\n"` delimiter the Compressor used to join them) — the exact text Generation's prompt contained. The old 2×400 truncation is now a generous defensive ceiling (20 chunks × 4000 chars) rather than the actual binding limit.

**Live re-verification, same query/pipeline/document, before vs. after**:

| Metric | Before | After |
|---|---|---|
| Faithfulness | 0.00 | **1.00** |
| Context Recall | 0.00 | **1.00** |
| Unified Score | 0.34–0.37 | **0.71** |
| Deployment status | `blocked` (hard block) | `pending_approval` (HITL band) |

Regression tests: `tests/unit/test_evaluator_ragas_context.py` (5 tests, including the exact "critical fact lives in chunk 5" reproduction scenario).

This fix ships as its own isolated commit, separate from ADR-012's judge-decoupling changes — different concern (evaluation-correctness vs. judge configuration), even though both were verified in the same live-testing session.

## See Also

- [ADR-011](011-frozen-value-governance-update.md) — most recent precedent for "config value lives in one canonical source, never hardcoded" (Rule 45)
- [rules/86-cost-latency-monitoring.md](../rules/86-cost-latency-monitoring.md) — cost/latency capture discipline this ADR extends to the judge call
- [rules/graph-state-governance.md](../rules/graph-state-governance.md) Rule 8 — frozen-contract gate this ADR avoids by design
- `autorag-server/app/services/ragas_service.py`, `app/services/llm_service.py`, `app/core/config.py` — files this ADR modifies
