# v4.0 Release Manifest

**Purpose**: single source of truth for what shipped in v4.0 — the answer to "what exactly are we
signing off on?" during an audit or an incident review. Update this file, don't create a v4.0.1
copy, whenever a fact below changes before the release is actually cut to `main`.

---

## Release Information

| Field | Value |
| --- | --- |
| Version | 4.0 (MVP) — see `.claude/CLAUDE.md` header for the versioning note (package manifests still read `3.0.0`; see [Known Issues](../../known-issues/README.md)) |
| Branch | `development` (not yet promoted to `staging`/`main` — see Status below) |
| Latest commit at time of writing | `47f3151` — "docs: relocate Phase B evaluation addendum to evidence taxonomy" (31-Jul-2026) |
| Release Date | Not yet cut — `development` only, pending manual QA sign-off per `project_docs/Git_Branching_Strategy_and_Team_Workflow_Guide.md` |
| Build Number | N/A — no CI build number scheme exists yet; tracked by commit SHA |

## Platform

| Component | Version / Identifier |
| --- | --- |
| Backend package version | `3.0.0` (`autorag-server/pyproject.toml`) |
| Frontend package version | `3.0.0` (`autorag-client/package.json`) |
| Database migration head | `0021` — `add_rollback_reason_to_deployments` (`autorag-server/migrations/versions/`) |
| Backend Docker image | Built from `autorag-server/Dockerfile` — no registry tag yet (ECS Fargate deploy is Phase 1, not yet exercised for this release) |
| Frontend Docker image | Built from `autorag-client/Dockerfile` — no registry tag yet |
| Primary LLM chain | Groq (primary) → Gemini Flash 3.5 → KiMi K2.6 (`CHAT_PROVIDER_ORDER`, `app/core/config.py`) |
| Embedding provider | Gemini Embedding (via EURI, with a direct-Gemini fallback path added 31-Jul-2026) |

## Status

| Axis | Status |
| --- | --- |
| Release Status | **Not released** — sitting on `development`, explicit hold per user instruction pending manual QA |
| Platform Validation | **PASS** — see [`reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md`](reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md); ingestion/retrieval/evaluation/deployment-gate/observability proven live end-to-end |
| UAT Status | **PASS** (2 passes) — see [`uat/UAT_26JUL2026_v1_RESULTS.md`](uat/UAT_26JUL2026_v1_RESULTS.md) and `v2` follow-up; 2 real defects found and fixed (P0 pipeline-name crash, P1 corrupted-upload cascade) |
| Autonomous Improvement Loop | **Implemented, statically verified, live-verification blocked** — see [`reports/PHASE_E1_AUTONOMOUS_IMPROVEMENT_LOOP_31JUL2026.md`](reports/PHASE_E1_AUTONOMOUS_IMPROVEMENT_LOOP_31JUL2026.md) |
| Migration Audit | **Completed.** Repository and database are synchronized at revision `0021`. No migration defects block the v4.0 release. Five non-blocking hardening improvements identified and deferred to Version 5 — see `docs/roadmap/VERSION_5_ROADMAP.md` §20 (D-001..D-005). |
| Pipeline Quality (separate from platform readiness) | Not a release blocker — platform readiness and pipeline/retrieval quality are tracked as two distinct axes; see [`readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md`](readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md) |

## Evidence

| Category | Document |
| --- | --- |
| Validation Report | [`reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md`](reports/V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md) |
| Architecture Findings | [`reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md`](reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md) |
| Runtime Evidence | [`evidence/PART_G_RUNTIME_EVIDENCE_LOG.md`](evidence/PART_G_RUNTIME_EVIDENCE_LOG.md), [`evidence/V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md`](evidence/V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md) |
| Observability Validation | [`evidence/OBSERVABILITY_RESTRUCTURE_30JUL2026_VALIDATION.md`](evidence/OBSERVABILITY_RESTRUCTURE_30JUL2026_VALIDATION.md) |
| Audit | [`audit/RELEASE_READINESS_AUDIT.md`](audit/RELEASE_READINESS_AUDIT.md), [`audit/METRICS_WIRING_MATRIX.md`](audit/METRICS_WIRING_MATRIX.md) |

## Known Issues

See [`known-issues/README.md`](known-issues/README.md) for the full index. Summary:

| ID | Title | Severity | Status |
| --- | --- | --- | --- |
| KI-001 | EURI Daily Embedding Quota Exhaustion | Medium | Open |
| KI-002 | Direct-Gemini Free-Tier Rate Limit on Large Ingests | Medium | Open |
| KI-003 | RAGAS Faithfulness False Negative on Correct Answers | Low | Investigating |
| KI-004 | `/documents/reprocess` Reliability | High | Open |

## Deferred Items

Tracked in [`audit/DEFERRED_BACKEND_WIRING.md`](audit/DEFERRED_BACKEND_WIRING.md) and
`docs/roadmap/VERSION_5_ROADMAP.md`. Highlights carried from the readiness review:
G-7, G-8 (guardrails backlog), I-2/I-4/I-6 (moved to v5 backlog per
`readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md`), and D-001..D-005 (migration audit
hardening items — `docs/roadmap/VERSION_5_ROADMAP.md` §20).

## Approvals

| Function | Status |
| --- | --- |
| Engineering | Pending — awaiting manual QA pass on `development` (explicit user instruction, not yet given) |
| QA | Pending |
| Architecture | Pending |

> Do not treat this section as a completed sign-off record. It is a placeholder to be filled in
> when the actual approvals happen, per `project_docs/Git_Branching_Strategy_and_Team_Workflow_Guide.md`'s
> `development → staging → main` PR + Team Lead/DevOps approval process.
