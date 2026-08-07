# v4.0 Release Manifest

*File created by Mahesh Kumar, Project Lead.*

**Purpose**: single source of truth for what shipped in v4.0 — the answer to "what exactly are we
signing off on?" during an audit or an incident review. Update this file, don't create a v4.0.1
copy, whenever a fact below changes before the release is actually cut to `main`.

---

## Release Information

| Field | Value |
| --- | --- |
| Version | 4.0 (MVP) — see `.claude/CLAUDE.md` header for the versioning note (package manifests still read `3.0.0`; see [Known Issues](../../known-issues/README.md)) |
| Branch | `development` (not yet promoted to `staging`/`main` — see Status below) |
| Latest commit at time of writing | `47f3151` — "docs: relocate Phase B evaluation addendum to evidence taxonomy" (31-Jul-2026); post-lock bug-fix commits have landed since — ADR-012 (LLM Judge decoupling + P0 RAGAS context-truncation fix) and ADR-013 (canonical PipelineConfiguration schema), both 07-Aug-2026 — see `.claude/adr/012-ai-component-configuration.md` / `013-canonical-pipeline-configuration.md` for the real SHAs |
| Release Date | Not yet cut — `development` only, pending manual QA sign-off per `project_docs/Git_Branching_Strategy_and_Team_Workflow_Guide.md` |
| Build Number | N/A — no CI build number scheme exists yet; tracked by commit SHA |

## Platform

| Component | Version / Identifier |
| --- | --- |
| Backend package version | `3.0.0` (`autorag-server/pyproject.toml`) |
| Frontend package version | `3.0.0` (`autorag-client/package.json`) |
| Database migration head | `0022` — `widen_evaluation_run_score_precision` (SEC-001 fix, 02-Aug-2026; `autorag-server/migrations/versions/`) — ADR-012/013 (07-Aug-2026) required no new migration |
| Backend Docker image | Built from `autorag-server/Dockerfile` — no registry tag yet (ECS Fargate deploy is Phase 1, not yet exercised for this release) |
| Frontend Docker image | Built from `autorag-client/Dockerfile` — no registry tag yet |
| Primary LLM chain | Groq (primary) → Gemini Flash 3.5 → KiMi K2.6 (`CHAT_PROVIDER_ORDER`, `app/core/config.py`) |
| Embedding provider | Gemini Embedding (via EURI, with a direct-Gemini fallback path added 31-Jul-2026) |

## Status

| Axis | Status |
| --- | --- |
| Release Status | **Not released** — sitting on `development`, explicit hold per user instruction pending manual QA |
| Platform Validation | **PASS** — see [`reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md`](reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md); ingestion/retrieval/evaluation/deployment-gate/observability proven live end-to-end |
| UAT Status | **PASS** (2 passes, 26-Jul-2026) — dated raw results removed 03-Aug-2026 (content merged into `verification/qa/MVP_TEST_CASES.md`); 2 real defects found and fixed (P0 pipeline-name crash, P1 corrupted-upload cascade) |
| Autonomous Improvement Loop | **Implemented, statically verified, live-verification blocked** — see [`reports/PHASE_E1_AUTONOMOUS_IMPROVEMENT_LOOP_31JUL2026.md`](reports/PHASE_E1_AUTONOMOUS_IMPROVEMENT_LOOP_31JUL2026.md) |
| Migration Audit | **Completed.** Repository and database are synchronized at revision `0021`. No migration defects block the v4.0 release. Five non-blocking hardening improvements identified and deferred to a future release (D-001..D-005). |
| Pipeline Quality (separate from platform readiness) | Not a release blocker — platform readiness and pipeline/retrieval quality are tracked as two distinct axes; see [`readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md`](readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md) |

## Demo Readiness (31-Jul-2026)

**Golden path (build → ingest → retrieve → evaluate → deploy-gate → observe): ready.** Live-validated
end-to-end this session — see Platform Validation above. Grafana dashboards genuinely show live data
(O-5 fixed); migration chain verified clean; UAT passed twice with 2 real defects found and fixed
along the way.

**Not release-blocking, safe to demo through:**
- KI-001–004 (known issues) — provider quota/rate-limit edge cases and one documents-reprocess
  reliability gap; none sit on the golden path a normal walkthrough exercises
- G-7, G-8, I-1..I-6 (backlog) — a missing red-team dataset, a dead-code review, small UX polish

**One honest gap — flag before promising it live**: the autonomous self-improvement loop
(Observer → Diagnoser → Improver → new version → re-evaluate) is implemented and statically verified
(mypy/ruff/pytest all clean) but has **not been live-exercised end-to-end** — three independent
provider-quota blockers prevented a full live run this session (see the Autonomous Improvement Loop
row above). If a demo script calls for showing the system improve itself live, that specific path is
unproven; every other capability above has been.

**Not yet done (separate question from demo-readiness)**: still on `development`, not promoted to
`staging`/`main` — a deliberate hold pending manual QA sign-off, not a defect.

## Evidence

| Category | Document |
| --- | --- |
| Validation Report | [`reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md`](reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md) |
| Architecture Findings | [`reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md`](reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md) |
| Runtime Evidence | [`evidence/PART_G_RUNTIME_EVIDENCE_LOG.md`](evidence/PART_G_RUNTIME_EVIDENCE_LOG.md), [`evidence/V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md`](evidence/V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md) |
| Observability Validation | [`evidence/OBSERVABILITY_RESTRUCTURE_30JUL2026_VALIDATION.md`](evidence/OBSERVABILITY_RESTRUCTURE_30JUL2026_VALIDATION.md) |
| Audit | [`verification/qa/MVP_VALIDATION_HISTORY.md`](../../MVP_VALIDATION_HISTORY.md) Sections 17–18 (merged 03-Aug-2026 from the former standalone `audit/METRICS_WIRING_MATRIX.md`/`audit/RELEASE_READINESS_AUDIT.md`) |

## Known Issues

See [`known-issues/README.md`](known-issues/README.md) for the full index. Summary:

| ID | Title | Severity | Status |
| --- | --- | --- | --- |
| KI-001 | EURI Daily Embedding Quota Exhaustion | Medium | Open |
| KI-002 | Direct-Gemini Free-Tier Rate Limit on Large Ingests | Medium | Open |
| KI-003 | RAGAS Faithfulness False Negative on Correct Answers | Low | Investigating — likely root cause fixed 07-Aug-2026 (ADR-012), pending re-verification |
| KI-004 | `/documents/reprocess` Reliability | High | Open |

## Deferred Items

Tracked in [`verification/qa/MVP_VALIDATION_HISTORY.md`](../../MVP_VALIDATION_HISTORY.md) Section 15 (merged 03-Aug-2026 from the former standalone `audit/DEFERRED_BACKEND_WIRING.md`) and an internal
future-release backlog. Highlights carried from the readiness review:
G-7, G-8 (guardrails backlog), I-2/I-4/I-6 (moved to future-release backlog per
`readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md`), and D-001..D-005 (migration audit
hardening items).

## Approvals

| Function | Status |
| --- | --- |
| Engineering | Pending — awaiting manual QA pass on `development` (explicit user instruction, not yet given) |
| QA | Pending |
| Architecture | Pending |

> Do not treat this section as a completed sign-off record. It is a placeholder to be filled in
> when the actual approvals happen, per `project_docs/Git_Branching_Strategy_and_Team_Workflow_Guide.md`'s
> `development → staging → main` PR + Team Lead/DevOps approval process.
