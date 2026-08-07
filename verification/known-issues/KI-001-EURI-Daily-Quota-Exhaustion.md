# KI-001 — EURI Daily Embedding Quota Exhaustion

*File created by Mahesh Kumar, Project Lead.*

| Field | Value |
| --- | --- |
| Severity | Medium |
| Status | Open |
| Target Release | Future release backlog |
| Owner | Unassigned |

## Summary

EURI's daily embedding-token quota (100,000 tokens/day on the current plan) is exhausted by normal
heavy testing activity within a single session, blocking further ingestion until the next day's
reset.

## Symptoms

Real `403 Forbidden` responses from EURI's embedding endpoint:
- `"Daily token limit of 100428 reached. Please try again tomorrow or add funds to your wallet."`
- Later in the same day, after switching the chat fallback to KiMi-via-EURI: `"Your daily 1 lakh
  (100,000) token allowance is used up."`

## Impact

Blocks all document ingestion (and therefore live end-to-end testing of anything downstream of
ingestion) for the remainder of the day once the quota is hit. Directly blocked live verification
of the Phase E1 autonomous improvement loop during this session.

## Root Cause

Not a bug — a real resource constraint. Batch/re-ingestion-heavy testing re-embeds full documents
repeatedly (the 31-question Phase B batch alone re-embeds the source document 31 times, a
previously-documented P1 behavior), consuming the daily allowance quickly against a free/low-tier
plan.

## Workaround

- Use a direct Gemini API key (bypassing EURI's translation layer) for embeddings when EURI is
  exhausted — see KI-002 for that path's own limitation.
- Use smaller source documents for smoke/orchestration testing rather than large fixtures (this is
  why `golden_datasets/attention-paper/` — an 11-page document — was created 31-Jul-2026).

## Permanent Fix

Not yet scoped. Candidate directions: a paid EURI tier, an embedding-request budget/cooldown
similar to `BATCH_EVAL_SAMPLE_COOLDOWN_SECONDS`, or de-duplicating re-embeds of unchanged chunks
across batch-evaluation questions (the underlying P1 re-embed-per-question behavior).
