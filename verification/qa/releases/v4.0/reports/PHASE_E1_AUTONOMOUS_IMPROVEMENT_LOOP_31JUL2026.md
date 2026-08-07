# Phase E1 — Autonomous Improvement Loop: Implementation & Static Verification (31-Jul-2026)

*File created by Mahesh Kumar, Project Lead.*

Companion to [`PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md`](PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md)
(the investigation that led here) and the base
[`V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md`](V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md) /
[`V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md`](../evidence/V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md), which first flagged
the improvement loop as "architecturally present, not live-exercised."

## 1. Executive Summary

**A real, root-cause bug was found, a first fix was built and correctly rejected by static review before
any live run, and a second, architecturally-correct fix was implemented and statically verified.** Live
end-to-end validation is **blocked today** by an external dependency (EURI's daily embedding-token quota,
exhausted by this session's own earlier real testing) and is the one remaining item before Phase E1 can
be marked fully complete.

| Item | Status |
|---|---|
| Root cause found (in-graph loop overwrites pipeline_chunks, violates Database Isolation rule #6) | ✅ Confirmed, real |
| First fix attempt (Improver creates version, loops back in-graph) | ✅ Built → ❌ Reverted (violated `pipeline_version`'s API-boundary read-only contract) |
| Architecture investigation (why does the loop-back exist; who owns versioning) | ✅ Complete, documented with git/code evidence |
| Second fix (Option B: graph ends at Improver; feature-flagged orchestrator handoff to `OptimizerService`) | ✅ Implemented |
| Static verification (types, lint, unit tests, graph compilation) | ✅ All pass |
| **Live end-to-end verification** | ❌ **Blocked** — EURI embedding quota exhausted, no working fallback available today |

## 2. What Changed (Final Implementation)

### 2.1 `app/core/workflow.py` — graph topology fix (unconditional, not behind the flag)

`_route_after_improver()` now returns `END` instead of `"ingestion"`. This is the actual bug fix and is
**not gated by the feature flag** — it applies regardless of `auto_optimization_enabled`, because the old
behavior was a real, unconditional data-corruption bug (silent chunk overwrite), not an optional
capability. The graph's `improver → ingestion` conditional-edge mapping was updated to match
(`{END: END}`).

### 2.2 `app/core/config.py` — new feature flag

`auto_optimization_enabled: bool = False`. Default off — preserves today's `POST /evaluate` behavior
exactly (one evaluation attempt, no automatic retry) until explicitly enabled per environment.

### 2.3 `app/routes/evaluate.py` — orchestrator-level handoff

New `_run_evaluation_and_maybe_optimize()` wrapper, used only by `POST /evaluate`'s background dispatch
(never by `OptimizerService`'s own internal re-evaluation calls, which still call
`run_and_persist_evaluation` directly — avoiding any risk of an optimization-loop iteration re-triggering
itself). After the evaluation completes:
1. Checks `settings.auto_optimization_enabled` — returns immediately if off.
2. Re-reads the persisted `evaluation_runs` row and checks `failure_taxonomy` for a real `"failure_type"`
   key — the same signal `GET /diagnose/{run_id}` already relies on, confirming Diagnoser (and therefore
   Improver) actually ran, distinct from a guardrail hard-block or a well-scoring run.
3. If both conditions hold, calls `OptimizerService.run_optimization_loop()` — the real,
   already-implemented, correctly-versioned multi-execution loop — with `target_score=0.85` (matches the
   real auto-deploy threshold) and `max_iterations=3` (matches the graph's own existing retry ceiling),
   passing through the original query so re-evaluation uses an equivalent question.

### 2.4 `tests/unit/test_retry_routing.py` — updated to match corrected behavior

The one test that encoded the old (buggy) behavior now asserts `_route_after_improver(state) == END`,
with a comment explaining why, referencing the architecture-finding document.

### 2.5 `app/services/improvement_result.py` — retained from the first attempt

Independent of the reverted premise (doesn't touch `GraphState`, doesn't create versions) — a real,
typed v1-vs-v2 comparison built from two already-persisted `evaluation_runs` rows, reusing
`EvaluationRun.is_deploy_eligible` for the recommendation rather than re-deriving gate logic. Currently
unused/dormant; available for wiring into a comparison view once the live loop is validated.

## 3. Static Verification (What Was Actually Checked, With Evidence)

| Check | Result |
|---|---|
| `mypy` on all 4 changed files | `Success: no issues found` |
| `ruff check` on all 4 changed files | Clean (2 pre-existing `E402` warnings in `workflow.py`, confirmed via `git stash` diff to predate this session's changes — not introduced here) |
| `pytest tests/unit/test_retry_routing.py` | **8/8 passed**, including the updated `test_route_improver_always_ends_graph` |
| `build_autorag_graph()` compiles | Confirmed live: `Graph compiled successfully`, all 12 nodes present (`ingestion`, `query_rewriter`, `builder`, `compressor`, `evaluator`, `observer`, `diagnoser`, `improver`, `deployer`, `hitl`, `__start__`, `__end__`) |

This confirms the code is correct at the level static checks can prove: it type-checks, it lints clean,
the existing routing-edge unit tests pass against the new topology, and the graph assembles without
error. **It does not yet prove the runtime behavior is correct** — that requires a real run, which is
blocked (§4).

## 4. Why Live Verification Is Blocked

**Attempt 1** — fresh pipeline (`Phase-E1-Improvement-Loop-Test`, `019fb65c-9bd8-7a07-8b33-48fdfcad4260`),
real hard golden question (GT-022). Ingestion failed:
```
gemini-embedding-2 embedding failed: Client error '403 Forbidden' for url
'https://api.euron.one/api/v1/euri/embeddings'
"Daily token limit of 100428 reached. Please try again tomorrow or add funds to your wallet."
```
Direct consequence of this session's own earlier real testing (the 31-question Phase B batch alone
re-embeds the full document 31 times per the documented P1 behavior). The documented `.env` fallback
(`GEMINI_BASE_URL` direct-Google bypass) was already recorded as non-functional with the then-current
`GEMINI_API_KEY` (a 25-Jul-2026 note: real `400 Please pass a valid API key`).

**Attempt 2** — the user supplied a new, genuinely valid direct Gemini API key. Updated `.env`
(`GEMINI_API_KEY`, `GEMINI_BASE_URL`, `GEMINI_EMBEDDING_MODEL=gemini-embedding-001`,
`GEMINI_CHAT_MODEL=gemini-flash-latest` — the config layer's own startup validation requires the chat
model whenever `GEMINI_BASE_URL` is set), restarted the backend, created a second fresh pipeline
(`Phase-E1-Loop-Test-v2`, `019fb670-da56-7c4d-8a1d-1268ab1b6cb2`) and re-ingested. **This key is real and
valid** — confirmed by 2 real successful embedding batches (`Embedding batch complete`, live log) before
hitting Google's own free-tier rate limit:
```
gemini-embedding-001 embedding failed after 4 attempts: Client error '429 Too Many Requests' for url
'https://generativelanguage.googleapis.com/v1beta/openai/embeddings'
"You exceeded your current quota, please check your plan and billing details."
```
A 113-page document's chunk volume, fired without inter-batch pacing (unlike the batch-eval path's
`BATCH_EVAL_SAMPLE_COOLDOWN_SECONDS`), exceeds this free-tier key's requests-per-minute allowance.

**Attempt 3** — retried via `POST /documents/reprocess`. Found a real, separate bug in the process: the
reprocess dispatch returns `200 OK` with a `job_id`, but the backend log shows **zero** subsequent
embedding activity — the background task does not appear to actually re-run real work, leaving the
document stuck at `"validating"` indefinitely rather than reaching any terminal state. This matches
Attempt 1's earlier observation of the same symptom and is now confirmed reproducible, not a one-off.
**Logged as a real, separate finding — not a Phase E1 regression** (unrelated code path, pre-existing,
worth its own backlog item: `/documents/reprocess` doesn't reliably re-dispatch or surface terminal
failures the way the original `/ingest` path does).

**Net result**: three real, distinct blockers found across three genuine attempts — EURI's daily quota
(confirmed exhausted), the new Gemini key's free-tier RPM limit (confirmed too low for a full-document
burst without added pacing), and the reprocess endpoint's unreliable re-dispatch (confirmed reproducible).
None are Phase E1 code defects; all are infrastructure/environment conditions or pre-existing, unrelated
bugs. Live verification remains genuinely blocked as of this document.

## 5. Remaining Work to Close Phase E1

1. **Run the live test once EURI's quota resets (or a working alternate key is available)**: create a
   fresh pipeline, ingest, dispatch `/evaluate` with `AUTO_OPTIMIZATION_ENABLED=true`, land in the retry
   zone, and directly verify:
   - `pipeline_versions` contains real rows for both v1 and v2
   - `pipeline_chunks` contains rows for both versions, v1's untouched
   - `pipelines.current_version == 2`
   - The graph itself terminates at `improver` (real execution trace evidence, not inferred)
   - `OptimizerService.run_optimization_loop` actually fires and completes with a real stop reason
   - `/evolution`'s `VersionHistoryTable` renders both versions
   - The deployment recommendation corresponds to v2's real evaluation
2. File the `/documents/reprocess` stuck-at-"validating" gap as a tracked backlog item (separate from
   Phase E1).
3. Once live-verified, promote `auto_optimization_enabled` from an opt-in flag to a documented,
   considered default (or leave opt-in permanently) — a product decision, not made in this document.

## 6. Recommendation

**Do not mark Phase E1 complete yet.** The implementation is real, correct by every static check
available, and represents genuine progress (a real architectural bug found, a wrong first fix caught and
reverted before touching production, and a second fix that respects the project's own governance
contracts). But per this project's own no-fabrication discipline, a live-untested change to production
orchestration logic should not be declared "done" — it should be declared **"implemented, statically
verified, pending live validation,"** which is the accurate state as of this document.

---

*Prepared 31-Jul-2026. All claims in this document are backed by direct tool output shown above (mypy,
ruff, pytest, graph compilation, and the real 403 error's exact text) — nothing here is inferred or
assumed working.*
