# KI-002 — Direct-Gemini Free-Tier Rate Limit on Large Ingests

*File created by Mahesh Kumar, Project Lead.*

| Field | Value |
| --- | --- |
| Severity | Medium |
| Status | Open |
| Target Release | Future release backlog |
| Owner | Unassigned |

## Summary

Falling back to a direct Google Gemini API key (as a workaround for KI-001) hits Google's own
free-tier `429 Too Many Requests` rate limit when ingesting a large document, because the ingestion
path has no inter-batch pacing.

## Symptoms

Real `429 Too Many Requests` from Google's embedding endpoint during ingestion of the 113-page
Ardenmoor fixture, using a genuinely valid direct API key (confirmed working via 2 successful
"Embedding batch complete" log lines before the limit was hit).

## Impact

Blocks ingestion of large documents when using a direct-Gemini key, even though the key itself is
valid and not exhausted (unlike KI-001, this is a rate limit, not a quota exhaustion).

## Root Cause

`resolve_gemini()` (`app/core/config.py`) and the ingestion embedding path have no dedicated
inter-batch cooldown, unlike the batch-evaluation path's `BATCH_EVAL_SAMPLE_COOLDOWN_SECONDS`
(tuned 25s→10s and validated live this session — see
`releases/v4.0/evidence/V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md`). Large documents send embedding
batches back-to-back with no pacing.

## Workaround

Use smaller source documents (see KI-001's workaround) or manually throttle ingestion of large
documents.

## Permanent Fix

Not yet scoped. Candidate: add an embedding-batch cooldown to the ingestion path, mirroring the
pattern already proven for batch evaluation.
