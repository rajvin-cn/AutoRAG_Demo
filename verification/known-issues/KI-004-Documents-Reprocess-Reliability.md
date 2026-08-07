# KI-004 — `/documents/reprocess` Reliability

*File created by Mahesh Kumar, Project Lead.*

| Field | Value |
| --- | --- |
| Severity | High |
| Status | Open |
| Target Release | v5 backlog |
| Owner | Unassigned |

## Summary

`POST /documents/reprocess` returns `200 OK` with a real `job_id`, but in two separate real
attempts this session, produced zero subsequent embedding activity in the backend log and left the
document stuck indefinitely at `status="validating"` rather than reaching any terminal state
(`ready` or `failed`).

## Symptoms

- `202`/`200` response with a valid `job_id` at dispatch time.
- No corresponding ingestion/embedding log lines afterward.
- Document status remains `"validating"` indefinitely — never transitions.

## Impact

High severity — a document stuck in `"validating"` with no terminal state is a silent hang from the
user's perspective (no error surfaced, no progress), and it violates Rule 85's "every operation
reaches an observable, structured outcome" expectation. This is a separate, real finding from the
Phase E1 work — not a regression introduced by it.

## Root Cause

Not yet root-caused. Two hypotheses not yet distinguished: (1) the reprocess dispatch never
actually enqueues the background ingestion task despite returning a job ID, or (2) the task is
enqueued but silently fails before emitting its first log line. Needs a dedicated trace-ID-driven
investigation, not assumed here.

## Workaround

Delete and re-upload the document rather than using reprocess.

## Permanent Fix

Not yet scoped — pending root-cause investigation using `x_trace_id` tracing on a fresh reprocess
dispatch.
