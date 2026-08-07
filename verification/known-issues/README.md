# Known Issues Index

*File created by Mahesh Kumar, Project Lead.*

One file per known limitation found during v4.0 verification — pulled out of scattered report
prose so a reviewer can see every open issue in one place without opening every report.

| ID | Title | Severity | Status | Target |
| --- | --- | --- | --- | --- |
| [KI-001](KI-001-EURI-Daily-Quota-Exhaustion.md) | EURI Daily Embedding Quota Exhaustion | Medium | Open | v5 backlog |
| [KI-002](KI-002-Direct-Gemini-Rate-Limit-Large-Ingests.md) | Direct-Gemini Free-Tier Rate Limit on Large Ingests | Medium | Open | v5 backlog |
| [KI-003](KI-003-RAGAS-Faithfulness-False-Negative.md) | RAGAS Faithfulness False Negative on a Correct Answer | Low | Investigating — likely root cause fixed 07-Aug-2026 (ADR-012), pending re-verification against ATT-014 | TBD |
| [KI-004](KI-004-Documents-Reprocess-Reliability.md) | `/documents/reprocess` Reliability | High | Open | v5 backlog |

Each file follows the same template: Summary, Symptoms, Impact, Root Cause, Workaround, Permanent
Fix, plus a Severity/Status/Target/Owner header table.

None of these are release blockers for v4.0 — all four are either pre-existing platform
constraints (KI-001, KI-002), a low-severity evaluation-scoring question (KI-003), or a
separately-tracked backend defect unrelated to the Phase E1 work that surfaced it (KI-004). See
`../releases/v4.0/readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md` for the explicit blocker
classification this index feeds into.

[Back to `verification/README.md`](../README.md)
