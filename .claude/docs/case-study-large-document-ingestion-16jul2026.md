# Case Study: Large Document Ingestion Failure — Investigation & Resolution

**Date**: 16-Jul-2026
**Reported by**: Mahesh Kumar (via manual testing)
**Severity**: P1 — blocked a core capability (ingesting real-world-sized documents)
**Status**: All 4 root causes fixed. What looked like an external EURI provider
issue (Symptom 4, below) turned out to be a 4th internal bug — a missing `/v1`
in `LLM_BASE_URL` — found and fixed 17-Jul-2026, one day after this case study
was first written. See the correction note under Symptom 4.

## Summary

A user uploading a 113-page / 19MB real PDF (`cil-annual-report-2025.pdf`) through
the Configurator wizard got a **Hard Block** with a Unified Score of **0.000**
across every metric. Investigating that single symptom uncovered **three
separate, real bugs** stacked on top of each other — fixing the first only
exposed the second, and fixing the second only exposed the third. This
document walks through the investigation in the order it actually happened,
because each step's evidence is what justified the next one.

## Symptom 1: Hard Block, score 0.000 across the board

**What we saw**: Recall, Faithfulness, and Quality all exactly `0.000` — not
just low, but suspiciously identical zeros across independent metrics.

**Investigation**: Pulled the run's raw `node_trace` directly from the
`/api/v1/score/{run_id}` endpoint instead of trusting the UI summary:

```json
{
  "node": "ingestion",
  "detail": "Token limit exceeded [context]: 143827 > 64000 (ingestion)",
  "status": "blocked_token_limit"
}
```

**Root cause (bug #1)**: `app/graph/nodes/ingestion.py` summed the token
count of *every chunk in the entire document* and checked that sum against
`TokenBudgetType.CONTEXT` — the same budget meant to guard a single LLM
call's context window (`MAX_CONTEXT_TOKENS=64000`). That check is
architecturally wrong for ingestion: a vector index has no inherent size
limit; only *per-query context assembly* does. The Compressor node already
enforces the correct version of this check (`TokenBudgetType.PROMPT`,
scoped only to the top-K *retrieved* chunks for one query) — ingestion was
duplicating that check at the wrong stage, against the wrong quantity,
guaranteeing every document over ~45-50 pages would be rejected outright.

**Fix**: Removed the whole-document check from `ingestion.py` entirely (not
re-tuned — no threshold makes "sum of every chunk in the document" the right
thing to check at ingestion time). `total_tokens` is still computed and
logged in `execution_trace` for Rule 86 observability; it's just no longer a
gate. See migration-free code change in `app/graph/nodes/ingestion.py`,
commit context in `PLAN.md` §11.

**Verification**: Removed now-orphaned imports (`TokenLimitExceeded`,
`TokenBudgetType`, `TokenGuardrail`, `enforce_token_guardrail`), updated 2
unit tests that mocked the removed guardrail call
(`test_ingestion_document_evidence.py`, `test_ingestion_pii_audit.py`), full
`ruff`/`mypy`/`pytest` suite green.

## Symptom 2: Vector table never appears after "successful" ingestion

After fixing bug #1, we called `ingestion_node()` directly and it reported
`status: "success"` with `chunks_indexed: 203` in ~24 seconds. But the actual
Postgres table (`autorag_{pipeline_id}_{version}`) never showed up on repeat
checks.

**Root cause (bug #2)**: `ingestion.py` created the pgvector table using its
own scoped `async with AsyncSessionLocal() as db:` block instead of the
request-scoped session (`get_db()` FastAPI dependency, which auto-commits).
The project's session factory has `autocommit=False`, and a plain
`async with AsyncSessionLocal() as db:` block does **not** commit on exit —
every `CREATE TABLE` / `CREATE INDEX` DDL statement was silently rolled back
the moment the block exited. No exception, no error — the code path reported
success because, from Python's point of view, nothing failed.

**Fix**: Added `await db.commit()` after the DDL statements in
`ingestion.py`.

**A note on how this was actually found**: the debugging process here hit a
real methodological trap worth documenting for its own sake — see "Meta
Lesson: Wrong Database" below. The short version is that our own
verification checks (`docker exec autorag-postgres-local psql ...`) were
querying the wrong Postgres instance for over an hour of investigation. The
app's real `DATABASE_URL` points at a **remote Supabase Cloud** database, not
the local Docker Postgres container. Once we queried the real database (via
the app's own `AsyncSessionLocal`), the table was confirmed to genuinely
exist — the fix worked; our verification method didn't.

## Symptom 3: Full pipeline still never completes end-to-end

Even after both fixes, uploading a document through the real `/ingest`
endpoint (not a direct function call) still never finished — no vector table
ever appeared for any HTTP-triggered upload, even though direct calls to
`ingestion_node()` consistently succeeded in ~24s.

**Investigation**: Reproduced the exact dispatch path the HTTP endpoint uses
— `workflow.ainvoke(state, config=...)`, the full compiled LangGraph — with
a bounded timeout, instead of guessing from logs (which had their own
separate capture problems on this Windows dev machine, also documented
below). The trace showed:

```
ingestion      -> completes
query_rewriter -> completes
builder        -> completes (real chunks selected, real retrieval ran)
compressor     -> completes ("compressor_node_done", 5 chunks, 1810 tokens)
evaluator      -> TIMED OUT after 90s, never returns
```

**Root cause (bug #3)**: `POST /api/v1/ingest`'s background task called
`workflow.ainvoke()` — the **entire 9-agent graph**, whose edges are
unconditional from `ingestion -> query_rewriter -> builder -> compressor ->
evaluator`. Every document upload builds its `GraphState` with
`raw_query=""` (there is no real question at upload time — that only exists
on the separate `/evaluate` call). The Evaluator agent, given no real query
to score, never returns. Every single upload was silently hanging forever
inside Evaluator, which is also why `ingest_started`/`ingest_completed`
audit events never appeared and no `pipeline_versions` row was ever created
for any real upload today.

**Fix**: `_run_ingestion_workflow()` in `app/routes/ingest.py` no longer
calls the full graph. It now calls `ingestion_node()` then `builder_node()`
directly — the only two agents whose job is meaningful at upload time
(parse/chunk/PII-mask/create-table, then embed/index). The shared graph
itself (`build_autorag_graph()`) is unchanged and still correct for the real
`/evaluate` path, which always has a genuine `raw_query`.

**Verification**: Direct reproduction of the fixed function completed in
~52-59 seconds (vs. never, before) and reached a real terminal state.

## Symptom 4 (originally thought external — was actually bug #4): Embedding API 500

With all three internal bugs fixed, the fixed flow now failed fast and
loudly with a real error instead of hanging silently:

```
gemini-embedding-2 embedding failed: Server error '500 Internal Server Error'
for url 'https://api.euron.one/api/v1/euri/embeddings'
```

Reproduced twice, consistently — which at the time read as "not a transient
blip, must be the provider." That conclusion was wrong.

**CORRECTED 17-Jul-2026 — this was a 4th internal bug, not an external
issue.** The failing URL is missing a `/v1` segment before `/embeddings`.
`app/core/config.py`'s `Settings.llm_base_url` field correctly defaults to
`https://api.euron.one/api/v1/euri/v1`, but `autorag-server/.env` (the file
actually loaded) had `LLM_BASE_URL=https://api.euron.one/api/v1/euri` — no
trailing `/v1`. `embedding_service.py` builds the request as
`f"{settings.llm_base_url}/embeddings"`, so the real outgoing request was
`.../euri/embeddings`, exactly matching the broken URL above. Root `.env`
also had an `EURI_BASE_URL` variable with the *correct* value, but that name
is never read by the app at all (same dead-variable-name class of bug as the
`EURI_API_KEY`/`GEMINI_API_KEY` issue noted elsewhere in this repo's `.env`
files) — so the one file that mattered had the wrong value, and the
human-readable "this looks right" check on the other file was checking a
variable nobody used. Fixed by adding the missing `/v1` to
`autorag-server/.env`'s `LLM_BASE_URL`.

**Lesson**: "reproduced consistently" is evidence of a stable cause, not
evidence the cause is external. A misconfigured URL fails exactly as
consistently as a real provider outage.

## Meta Lesson: Wrong Database

Independent of the three real bugs above, a large amount of debugging time
was lost because verification queries were run against
`docker exec autorag-postgres-local psql ...` — the **local Docker Postgres
container** — while the running application's actual `DATABASE_URL` points
at a **remote Supabase Cloud** instance
(`db.uibqmwoofkviwrqjwtji.supabase.co`). The local container exists (per
`docker-compose.yml`) but the app never uses it for this data. Every
"the table still doesn't exist" observation during that window was a false
negative from checking the wrong database, not evidence the fix wasn't
working. Verification was corrected by querying through the app's own
`AsyncSessionLocal` (which uses the real configured connection) instead of
an unrelated psql session.

**Recommendation**: for any future "check the database directly" debugging
step in local dev, confirm `settings.database_url` first — do not assume the
local `docker-compose` Postgres container is what the app is actually using.

## Meta Lesson: Windows background-process log capture

Several verification attempts were also complicated by stdout/log capture
silently breaking after `uvicorn --reload` restarted a worker process on
file change — the redirected log file would just stop receiving new lines
with no error, even though the server kept responding to requests. Repeated
attempts to kill/restart the backend via automated tooling also
intermittently left stale/duplicate processes bound to the same port,
producing misleading results (old code appearing to still run after an
edit). The reliable fix each time was a full manual restart (close the
terminal, start fresh) — automated in-process restart attempts were not
trustworthy for this specific verification workflow on this machine.

## Files Changed

| File | Change |
|---|---|
| `app/graph/nodes/ingestion.py` | Removed whole-document token-budget check (bug #1); added `db.commit()` after vector-table DDL (bug #2) |
| `app/routes/ingest.py` | Changed background dispatch from full-graph `workflow.ainvoke()` to direct `ingestion_node()` + `builder_node()` calls (bug #3) |
| `tests/unit/test_ingestion_document_evidence.py` | Removed now-obsolete `_token_guardrail` mock |
| `tests/unit/test_ingestion_pii_audit.py` | Removed now-obsolete `_token_guardrail` mock |
| `autorag-server/.env` | Added missing `/v1` to `LLM_BASE_URL` (bug #4, found 17-Jul-2026) |
| `.env` (root) | Added `LLM_BASE_URL` (the var name actually read) alongside `EURI_BASE_URL` (dead name, correct value) |

## Outstanding

- Do one final live verification now that all 4 bugs are fixed: upload
  a real large document via the actual browser UI and confirm
  `pipeline_versions`/vector table population + a real, non-zero Unified
  Score on evaluation.
