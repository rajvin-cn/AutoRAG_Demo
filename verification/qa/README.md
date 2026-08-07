# verification/qa/ — MVP QA Documents

*File created by Mahesh Kumar, Project Lead.*

Five documents, one job each. Start at the top and work down only as far as you need to.

| File | What it's for | Audience |
|---|---|---|
| ⭐ [`MVP_VALIDATION_GUIDE.md`](MVP_VALIDATION_GUIDE.md) | **Start here.** Beginner-friendly, 60–90 minute walkthrough organized around 15 business workflows (not screens), ending in a capstone that proves the autonomous Improve → v2 → Compare → Deploy loop closes for real. No engineering background required. | Any team member |
| [`MVP_TEST_CASES.md`](MVP_TEST_CASES.md) | The deeper engineering reference behind the guide above: all 35 MVP-01...MVP-35 test IDs, security/performance/browser-compatibility checklists, bug reporting, release sign-off, and Section 14's SQL/API/Prometheus/MLflow-level technical verification. | Engineers / DevOps needing test-ID-level or system-level detail |
| [`MVP_EXPECTED_RESULTS.md`](MVP_EXPECTED_RESULTS.md) | Per-workflow reference for what "correct" looks like, so you can tell a real pass from a real fail without guessing. | Anyone running the guide or the test cases |
| [`MVP_VALIDATION_CHECKLIST.xlsx`](MVP_VALIDATION_CHECKLIST.xlsx) | Trackable Pass/Fail/Blocked/Skipped spreadsheet with a live summary — the artifact you actually fill in and hand back. | Anyone running the guide |
| [`MVP_VALIDATION_HISTORY.md`](MVP_VALIDATION_HISTORY.md) | Archived, dated audit snapshots and past test-session results (12-Jul through 26-Jul-2026). Provenance only — nothing here is needed to run a test today. | Anyone tracing where a past finding came from |

**Evidence archive**: [`releases/`](releases/) holds the dated, per-release evidence packages (manifests, UAT results, readiness reviews) that back up claims made across these documents.

## Typical path

1. Read [`MVP_VALIDATION_GUIDE.md`](MVP_VALIDATION_GUIDE.md) top to bottom once.
2. Run the 15 chapters in order — the last one (Auto Improvement & Pipeline Evolution) depends on
   state the earlier ones create — checking each result against
   [`MVP_EXPECTED_RESULTS.md`](MVP_EXPECTED_RESULTS.md).
3. Track Pass/Fail in [`MVP_VALIDATION_CHECKLIST.xlsx`](MVP_VALIDATION_CHECKLIST.xlsx) as you go.
4. Only open [`MVP_TEST_CASES.md`](MVP_TEST_CASES.md) if you need SQL/API-level verification, the full MVP-01...MVP-35 ID mapping, or a checklist the lean guide doesn't cover (security, browser compatibility, formal release sign-off).
5. [`MVP_VALIDATION_HISTORY.md`](MVP_VALIDATION_HISTORY.md) and [`releases/`](releases/) are reference-only — you shouldn't need either to complete a normal validation pass.
