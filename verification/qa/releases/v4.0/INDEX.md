# v4.0 Release Package — Index

*File created by Mahesh Kumar, Project Lead.*

Navigation guide for everything under `releases/v4.0/`. Start here.

## Start Here

1. [`MANIFEST.md`](MANIFEST.md) — what shipped, what's the current status, what's still open
2. [`readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md`](readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md) — go/no-go call
3. [`reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md`](reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md) — proof the platform works end-to-end

## Folder Guide

| Folder | Answers | Contains |
| --- | --- | --- |
| [`audit/`](audit/) | Did we build it correctly? | Independent audits, compliance reviews, metrics-wiring/coverage matrices, deferred-item trackers |
| [`evidence/`](evidence/) | Show me the proof. | Raw runtime logs, observability validation, benchmark/batch-run outputs |
| [`readiness/`](readiness/) | Are we ready to release? | Go/no-go reviews, MVP readiness checklists, manual verification logs |
| [`reports/`](reports/) | What happened? | Engineering conclusions, validation reports, architecture findings, session summaries |
| [`uat/`](uat/) | Did a real user journey work? | Full end-to-end UAT test-pass results |
| [`known-issues/`](known-issues/) | What's still broken or limited? | One file per known limitation, with symptom/impact/workaround/status |

## Recommended Reading Order

For a reviewer seeing this release for the first time:

1. **Readiness** — is this even a candidate for release?
2. **Evidence** — what raw proof backs that claim?
3. **UAT** — did it hold up under a real user journey?
4. **Reports** — what did engineering conclude from all of the above?
5. **Audit** — did an independent pass confirm it?

[Back to `verification/README.md`](../../README.md)
