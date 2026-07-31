# AutoRAG Architect v4.0 — Release Readiness Review (31-Jul-2026)

**Status**: Phase A of the v4.0 stabilization sequence (Phase A: Code Freeze Candidate → Phase B:
Full Validation → Phase C: Deployment Readiness → Phase D: Release). This document is Phase A's
deliverable — it does not itself authorize tagging a release. See "Required Actions Before
Tagging" below for what still has to happen first.

---

## 1. Purpose

Classify every currently open tracked item (G-7, G-8, I-1 through I-6 — 8 items, 122/130 tracked
tasks complete per `.claude/TASK_TRACKER.md`) against an explicit release-blocker definition, so
the decision to proceed to Phase B (full E2E validation) is made on record, not by default. This
is an auditable record of *why* v4.0 was considered release-ready and *what was intentionally
deferred* — for future reviews, not just this one.

## 2. Release Criteria (Classification Methodology)

An item is a **Release Blocker** only if it meets at least one of:

1. Prevents the primary product workflow from functioning (create → ingest → retrieve → evaluate
   → deploy → observe).
2. Causes data corruption or schema inconsistency.
3. Constitutes a critical, live security issue (not a coverage gap — an actual exploitable hole).
4. Makes the product unsuitable for its intended v4 use case.

Everything else is either:
- **Should Fix Before Release** — not blocking, but the fix-to-risk ratio or demo-readiness impact
  is high enough to do before tagging.
- **Covered by Phase B** — not a standalone backlog item; folds into the planned E2E validation
  pass instead of needing separate work.
- **v5 Backlog** — real, tracked, deliberately deferred.

No item is classified by severity label alone (e.g. "P0"/"Critical" in isolation) — each is
checked against the 4 criteria above using the real, current TASK_TRACKER.md description, not a
paraphrase.

## 3. Item-by-Item Assessment

| Item | Description (verbatim source: `.claude/TASK_TRACKER.md`) | Classification | Rationale |
|---|---|---|---|
| **G-7** | Jailbreak/injection detector (`app/guardrails/input/jailbreak_detector.py`) runs in production with zero curated red-team test coverage; `adversarial_pass_rate >= 0.999` (slo.yaml) cannot be verified for jailbreak/injection resistance specifically until this dataset exists. | **v5 Backlog** | The detector itself functions and is live — this is a missing *proof of coverage*, not a missing or broken feature. No evidence the detector is actually failing. Does not meet any of the 4 blocker criteria. |
| **G-8** | `GuardrailPipeline` (`app/guardrails/middleware/guardrail_pipeline.py`) — confirmed dead code, zero callers anywhere in the live route/LangGraph-node path (31-Jul-2026 audit). Owns jailbreak/retrieval-poisoning detection the live regex-only guard doesn't cover. | **v5 Backlog** | Explicitly not on the active request path — the live-traffic guardrail path (`guardrail_service.py::prompt_injection_guard()`) is unaffected by this module's state. Matches criterion 1's negative case exactly: doesn't touch the primary workflow. |
| **I-1** | Single-document delete (`DocumentsTable.tsx:359`) has no confirmation dialog; bulk delete a few lines away does. A misclick permanently (from the user's perspective) removes a document. | **Should Fix Before Release** | Small, low-risk fix — bring single-row delete in line with the existing bulk-delete `AlertDialog` pattern. Doesn't meet the hard-blocker bar (delete still functions correctly), but real user-visible, hard-to-undo data loss risk on a frequently-used page, with an unusually good fix-to-risk ratio. |
| **I-2** | Evaluation Dataset delete is fully implemented server-side (`DELETE /evaluation_datasets/{id}`, soft-delete) but never wired into the UI (`apiClient.deleteDataset` exists, never called from `DatasetsPageClient.tsx`). | **v5 Backlog** | Missing UI wiring for an existing capability, not a broken one. Datasets management is not the core pipeline loop (create → ingest → retrieve → evaluate → deploy). |
| **I-3** | Query latency 28–34s (real, live-measured), retrieval sub-stages not yet profiled to find the actual bottleneck. | **Should Fix Before Release (unconditional, not yet cleared)** | See §4 below — this is the one item where new evidence was gathered for this review, and it changes the classification from what a prior draft of this review assumed. |
| **I-4** | `pipeline_chunks` cleanup job for deleted pipelines — already documented as deferred in `PipelineRepository.soft_delete`'s own docstring. Invisible to any UI today. | **v5 Backlog** | Storage-hygiene background job, zero functional or UI impact, already a documented deferred decision (not new deferral introduced by this review). |
| **I-5** | Multi-document ingestion (mixed PDF+DOCX+TXT) never live-tested against the P0 Launch re-index fix — inferred safe from `ingestion_node`'s file/type-agnostic re-listing behavior, but not proven live. | **Covered by Phase B** | Not a known defect, a verification gap for an already-shipped fix. Directly answerable by Phase B's planned "Document ingestion" E2E step if that step includes a real multi-document, mixed-type upload case — no separate backlog item needed. |
| **I-6** | 21 pre-existing `ruff` findings elsewhere in the codebase (e.g. `app/utils/decorators.py`), confirmed unrelated to any recent session's changes — every file touched by recent work is individually clean. | **v5 Backlog** | Zero functional impact, pure pre-existing lint debt, explicitly not introduced by any tracked work. |

## 4. I-3 Deep Dive — Why It Stays "Should Fix," Not Conditionally Cleared

The agreed release criterion for I-3 was: **investigated and characterized, not necessarily fully
optimized** — ship if the 28–34s latency is understood and behaves consistently without
correctness issues; keep as "Should Fix" if it's unexplained, highly variable, or symptomatic of
an unknown defect.

**Checked before writing this review, not assumed:** the backend already has real per-stage
retrieval timing infrastructure — `RetrievalStageOut` (`app/schemas/retrieval.py:39-42`) captures
`stage_name` (`rewrite`/`embedding`/`dense_search`/`bm25`/`hybrid_merge`/`reranker`), `status`, and
real `latency_ms` per stage, returned on every `POST /retrieve` call as `RetrieveResponse.stages`
plus a `total_latency_ms`. This is genuine, structured, already-shipped instrumentation — not
something that needs to be built.

**What this does NOT yet establish**: nobody has actually run this against one of the real,
live-measured 28–34s queries and read the stage breakdown. Two open questions as a result:

1. **Which stage(s) actually dominate the 28–34s?** The instrumentation can answer this in one
   real API call, but that call hasn't been made as part of this review.
2. **`stages` covers retrieval only, not LLM generation.** If the true bottleneck is generation
   time (a plausible cause given free-tier/rate-limited providers — see
   `docs/roadmap/VERSION_5_ROADMAP.md` §13.2 on Groq's TPM ceiling), the existing instrumentation
   alone won't show it; the generation step's own latency (already captured per Rule 86 as
   `latency_ms` on each LLM call in `execution_trace`) would need to be cross-referenced instead.

Because the *mechanism to characterize this exists but hasn't been exercised for real evidence*,
this review cannot honestly claim I-3 is "understood." Fabricating a characterization to clear the
item would violate this project's own no-fabrication discipline (CLAUDE.md Forbidden Pattern #2).

**Recommendation**: fold the actual characterization into Phase B (Full Validation) rather than
treating it as separate work — Phase B already plans to exercise retrieval and evaluation live;
capturing one real query's `stages` breakdown plus its generation-stage latency during that pass
is a near-zero-marginal-cost addition, and gives Phase B the evidence this review is currently
missing. I-3 should be re-classified (cleared to ship, or confirmed "Should Fix") using that
evidence, not before it exists.

## 5. Release Readiness Summary

| Category | Count | Items |
|---|---|---|
| **Release Blockers** | 0 | — |
| **Should Fix Before Release** | 2 | I-1 (delete confirmation dialog), I-3 (latency characterization — pending, see §4) |
| **Covered by Phase B** | 1 | I-5 (multi-document ingestion live test) |
| **Move to v5 Backlog** | 5 | G-7, G-8, I-2, I-4, I-6 |

**Zero items meet the release-blocker bar.** v4.0 is a valid Phase A "Code Freeze Candidate" —
proceeding to Phase B (Full Validation) is reasonable. This review does not itself clear v4.0 for
tagging; Phases B–D still gate that.

## 6. Required Actions Before Tagging

In sequence, per the agreed Phase A → B → C → D structure:

1. **Phase B — Full Validation** (not yet run): Mode 1 startup, document ingestion (include a real
   multi-document/mixed-type case to close I-5), retrieval (capture one real query's
   `RetrieveResponse.stages` breakdown + generation latency to resolve I-3 §4), evaluation
   (RAGAS + Unified Score), deployment flow, observability (Prometheus/Grafana/MLflow),
   frontend smoke test, Playwright E2E. Exit criterion: all release-critical flows pass.
2. **I-1 fix**: add the same `AlertDialog` confirmation pattern bulk-delete already uses to
   single-document delete (`DocumentsTable.tsx`). Small, isolated, no schema/migration involved.
3. **I-3 resolution**: using Phase B's captured evidence, either close I-3 (latency understood,
   consistent, no correctness issue) or keep it open with a root cause identified.
4. **Phase C — Deployment Readiness** (only after Phase B passes): apply
   `alembic upgrade head` (migrations 0020 `evaluation_runs.llm_provider_used`, 0021
   `deployments.rollback_reason`) to the shared Supabase Cloud database, verify the new columns
   populate on a real evaluation run and a real rollback, run a post-migration smoke test.
5. **Phase D — Release** (only after Phase C passes): freeze the release branch, create the
   release tag, publish release notes, archive G-7/G-8/I-2/I-4/I-6 into the v5 backlog
   (`docs/roadmap/VERSION_5_ROADMAP.md`) if they remain non-blocking at that point.

## 7. Deferred Items for v5

Formally moved to `docs/roadmap/VERSION_5_ROADMAP.md`'s backlog at Phase D, not before (kept in
`.claude/TASK_TRACKER.md` as open items until then, so they remain visible during Phases B–C):

- **G-7** — Jailbreak/injection red-team dataset (Team 8 / Gopinadh Bapatla)
- **G-8** — `GuardrailPipeline` dead-code review: remove, wire in, or replace (Unassigned) — see
  `docs/roadmap/VERSION_5_ROADMAP.md` §19's P0 Security Gateway theme, which already scopes this
  as part of that future work, not a standalone cleanup task
- **I-2** — Wire existing Golden Dataset delete API into the UI
- **I-4** — `pipeline_chunks` cleanup job for deleted pipelines
- **I-6** — 21 pre-existing `ruff` findings, unrelated to recent work

---

*Prepared 31-Jul-2026. Classification methodology and I-3's conditional criterion agreed via
direct review before this document was written — see session record for the full discussion.*
