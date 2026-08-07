# AutoRAG Architect — `verification/` Directory

*File created by Mahesh Kumar, Project Lead.*

**Status**: tracked in git (no `.gitignore` rule) — everything here ships in the repo.
**Updated**: 31-Jul-2026 (IST), refreshed 07-Aug-2026 (KI-003 likely root cause found, see §9)

This directory holds everything related to evaluating AutoRAG pipelines: golden datasets, the E2E
test document corpus, and all verification/evidence reports for the v4.0 release. It was
consolidated 26-Jul-2026 from two previously-separate locations — `evaluation/` (golden datasets
only, always tracked) and a gitignored `testing/` folder (corpus + results, previously local-only)
— and renamed `verification/` in the same pass. See `.claude/MEMORY.md` L-017/L-018 for the full
decision history, including the tracked-vs-gitignored tradeoff that was accepted (PDF fixtures and
raw test evidence now enter git history; the largest, `cil-annual-report-2025.pdf`, is 19MB). Since
26-Jul-2026 the flat `results/` folder has also been reorganized into dated, purpose-named
subfolders under `qa/releases/v4.0/` — see [§4](#4-releasesv40--evidence-archive) below.

> **Phase naming governance (added 03-Aug-2026, MVP closure)**: from this point onward, the official
> project phase model is the Task Tracker Phases (A–I) defined in `.claude/TASK_TRACKER.md` —
> currently at Phase I (MVP closure / post-demo follow-ups). No new documentation should introduce
> another phase-lettering or phase-numbering scheme (no new "Phase B", "Phase E1", "Part G", etc.).
> New reports should use a date + descriptive name (`2026-08-05-grafana-validation.md`) or a
> type-prefixed name (`BUG-Improver-Loop.md`, `INVESTIGATION-Grafana-Datasource.md`,
> `DESIGN-RAG-Evaluator.md`) instead. Historical documents under `qa/releases/v4.0/` that use older,
> report-scoped phase labels (the v4.0
> stabilization sequence's own Phase A–D, "Phase E1", "Part G/H") are **not renamed** — they are
> frozen, dated records of what was true when written, consistent with this project's own
> never-rewrite-history convention. Those labels are scoped to their one report only and don't
> collide with the real A–I system in practice.

<a id="toc"></a>
## Table of Contents

1. [Root Files](#1-root-files)
2. [`artifacts/` — Loose Fixture PDFs](#2-artifacts--loose-fixture-pdfs)
3. [`corpus/` — E2E Test Document Corpus](#3-corpus--e2e-test-document-corpus)
4. [`qa/releases/v4.0/` — Evidence Archive](#4-releasesv40--evidence-archive)
5. [`golden_datasets/` — Golden Q&A Datasets](#5-golden_datasets--golden-qa-datasets)
6. [`qa/` — Manual QA Checklists](#6-qa--manual-qa-checklists)
7. [`e2e/screenshots/` — Playwright/UAT Screenshots](#7-e2escreenshots--playwrightuat-screenshots)
8. [`generators/` — Dataset Generation Scripts](#8-generators--dataset-generation-scripts)
9. [`known-issues/` — Known Limitations Index](#9-known-issues--known-limitations-index)
10. [Known Duplication, Deliberately Not Resolved](#10-known-duplication-deliberately-not-resolved)

---

<a id="1-root-files"></a>
## 1. Root Files

| File | Purpose |
| --- | --- |
| `README.md` | This file. |
| `AutoRAG Local Environment Reset Guide.md` | Step-by-step guide for a full clean-slate local environment reset (kill ports, stop/remove Docker containers, restart Mode 1 infra) — written for repeatable use before live test sessions. |

[↑ Back to top](#toc)

---

<a id="2-artifacts--loose-fixture-pdfs"></a>
## 2. `artifacts/` — Loose Fixture PDFs

Loose PDF fixtures used directly by manual API smoke tests and ad-hoc live testing (not part of a
formal golden dataset — see [§5](#5-golden_datasets--golden-qa-datasets) for those).

| File | Used By |
| --- | --- |
| `Ardenmoor_Annual_Report_FY2025.pdf` | Source document mirrored into `golden_datasets/ardenmoor/source/` — see [§9](#9-known-duplication-deliberately-not-resolved). |
| `attention-is-all-you-need-Paper.pdf` | Source document mirrored into `golden_datasets/attention-paper/source/` (31-Jul-2026). |
| `cil-annual-report-2025.pdf` | 19MB fixture, manual API smoke tests. |

[↑ Back to top](#toc)

---

<a id="3-corpus--e2e-test-document-corpus"></a>
## 3. `corpus/` — E2E Test Document Corpus

23 documents across 10 domains, used by Playwright E2E specs and manual ingestion testing. Full
inventory and suggested per-domain test queries: `corpus/README.md`.

| Domain | File Count | Files |
| --- | --- | --- |
| `customer_support/` | 1 | `customer_faq.txt` |
| `finance/` | 3 | `annual_report_summary_2025.txt`, `budget_guidelines_2026.txt`, `expense_policy.txt` |
| `healthcare/` | 1 | `clinical_guidelines_ai_systems.txt` |
| `hr/` | 5 | `benefits_guide.txt`, `code_of_conduct.txt`, `employee_handbook.txt`, `leave_policy.txt`, `onboarding_guide.txt` |
| `it_operations/` | 1 | `incident_report_template.txt` |
| `legal/` | 3 | `gdpr_compliance_policy.txt`, `nda_template.txt`, `vendor_contract_template.txt` |
| `product/` | 2 | `prd_autorag_v3.txt`, `release_notes_v3.txt` |
| `research_education/` | 3 | `attention-is-all-you-need.pdf`, `llm_fundamentals_training_manual.txt`, `rag_systems_research_paper.txt` |
| `sales_marketing/` | 1 | `sales_playbook.txt` |
| `technical/` | 5 | `api_specification.txt`, `architecture_guide.txt`, `developer_setup_guide.txt`, `production_runbook.txt`, `sop_data_ingestion.txt` |

`research_education/attention-is-all-you-need.pdf` is the canonical copy referenced by
`autorag-client/e2e/manual-run.spec.ts`, `closed-loop.spec.ts`, and `documents.spec.ts` — see
[§9](#9-known-duplication-deliberately-not-resolved).

[↑ Back to top](#toc)

---

<a id="4-releasesv40--evidence-archive"></a>
## 4. `qa/releases/v4.0/` — Evidence Archive

**Start with [`INDEX.md`](qa/releases/v4.0/INDEX.md)** (navigation guide + recommended reading order)
and **[`MANIFEST.md`](qa/releases/v4.0/MANIFEST.md)** (single source of truth for what shipped:
version, migration head, status, known issues, deferred items, approvals) — both added 31-Jul-2026.

**Replaces the old flat `results/` folder** referenced by 40+ files across `.claude/`,
`project_docs/`, `autorag-server/`, and `autorag-client/`. If a stale reference to
`evaluation/results/<file>.md` or `verification/results/<file>.md` is found anywhere in the repo,
update it to the correct subfolder below.

Each subfolder answers one distinct question — this is the deciding test for where a new file goes:

| Folder | Question it answers | Contains |
| --- | --- | --- |
| `audit/` | **Did we build it correctly?** (independent verification) | Independent audits, compliance reviews, architecture audits, metrics-wiring audits, coverage matrices, deferred-item trackers |
| `evidence/` | **Show me the proof.** (raw artifacts) | Raw implementation evidence, runtime logs, observability validation, benchmark/batch-run outputs, proof artifacts |
| `readiness/` | **Are we ready to release?** (go/no-go) | Release readiness checklists, go/no-go reviews, MVP readiness, manual verification logs, deployment readiness |
| `reports/` | **What happened?** (narrative summary) | Final engineering reports, validation reports, architecture findings, phase-completion reports, autonomous-improvement reports, session summaries |
| `uat/` | **Did a real user journey work?** (end-to-end pass/fail) | Full UAT test-pass results |

### `audit/`

| File | Purpose |
| --- | --- |
| `RELEASE_READINESS_AUDIT.md` | v4.0 release readiness audit — closed 2 Critical findings (multi-tenant authorization, dead alert). |
| `METRICS_WIRING_MATRIX.md` | Cross-reference of every metric against its backend source (real vs. mock vs. unwired). |
| `DEFERRED_BACKEND_WIRING.md` | Tracked list of frontend surfaces intentionally deferred pending real backend wiring. |
| `HISTORICAL_REPORT_COVERAGE_MATRIX.md` | Coverage matrix mapping historical test/audit reports to the features they validated. |

### `evidence/`

| File | Purpose |
| --- | --- |
| `PART_G_RUNTIME_EVIDENCE_LOG.md` | Raw runtime evidence log (request IDs, DB rows, log lines) for Part G verification. |
| `OBSERVABILITY_RESTRUCTURE_30JUL2026_VALIDATION.md` | Validation evidence for the 30-Jul-2026 2-mode observability restructure (MLflow, RAGAS-to-Prometheus, ADR-011 gate thresholds). |
| `V4_PHASE_B_BATCH_EVALUATION_ADDENDUM.md` | Raw batch-run proof: the 31-question batch evaluation output and the `BATCH_EVAL_SAMPLE_COOLDOWN_SECONDS` 25s→10s tuning evidence (61 real 429s absorbed, 100% completion). Relocated from `reports/` 31-Jul-2026 — a benchmark-output/proof artifact belongs in the evidence taxonomy, not the narrative-summary one. |

### `readiness/`

| File | Purpose |
| --- | --- |
| `MANUAL_TEST_LOG_17JUL2026.md` | Manual verification log from the 17-Jul-2026 session, kept toward the readiness go/no-go call. |
| `V4_RELEASE_READINESS_REVIEW_31JUL2026.md` | v4.0 release readiness review — explicitly separates platform readiness (proven) from pipeline quality (a separate axis). |

### `reports/`

| File | Purpose |
| --- | --- |
| `SESSION_HISTORY.md` | Running session-by-session history log, referenced across `.claude/` and `project_docs/`. |
| `PART_H_COMPLETION_REPORT.md` | Part H completion report. |
| `SESSION_REPORT_CASTROL_113PAGE_19JUL2026.md` | Session report for the 113-page Castrol/Ardenmoor document ingestion test (19-Jul-2026). |
| `V4_PHASE_B_VALIDATION_REPORT_31JUL2026.md` | Phase B live validation report — evaluation/gate/observability machinery proven end-to-end. |
| `PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md` | Architecture finding: `pipeline_version` API-boundary ownership, `OptimizerService` correctness, legacy status of the in-graph improver→ingestion loop-back. |
| `PHASE_E1_AUTONOMOUS_IMPROVEMENT_LOOP_31JUL2026.md` | Phase E1 implementation record — feature-flagged orchestrator handoff to `OptimizerService`, static verification results, live-verification blockers. |

### `uat/`

| File | Purpose |
| --- | --- |
*(The 26-Jul-2026 UAT result files previously listed here were removed 03-Aug-2026 as superseded,
dated evidence — their full content is preserved in `verification/qa/MVP_TEST_CASES.md`'s
"Results To Date" sections.)*

[↑ Back to top](#toc)

---

<a id="5-golden_datasets--golden-qa-datasets"></a>
## 5. `golden_datasets/` — Golden Q&A Datasets

| File/Folder | Purpose |
| --- | --- |
| `benchmark_registry.json` | Registry of all golden datasets available for benchmarking. |

### `ardenmoor/`

| Path | Purpose |
| --- | --- |
| `README.md` | Dataset overview. |
| `metadata.json` | Dataset metadata (version, question count, categories). |
| `schema/golden_dataset.schema.json` | JSON schema all generated questions must satisfy. |
| `generated/golden_dataset.json`, `golden_dataset.csv`, `golden_dataset_import_ready.json` | Generated question sets in three formats. |
| `reports/coverage_report.md` | Coverage report (categories/pages covered by the question set). |
| `source/Ardenmoor_Annual_Report_FY2025.pdf` | Source document — 113-page fixture, the largest golden-dataset source. |

### `autorag_docs/`

| Path | Purpose |
| --- | --- |
| `README.md` | Dataset overview. |
| `metadata.json` | Dataset metadata. |
| `schema/golden_dataset.schema.json` | JSON schema. |
| `generated/golden_dataset.json`, `golden_dataset.csv` | Generated question sets. |
| `reports/coverage_report.md` | Coverage report. |

No `source/` subfolder — built from the AutoRAG project's own documentation rather than a single
PDF fixture.

### `attention-paper/` (NEW, 31-Jul-2026)

| Path | Purpose |
| --- | --- |
| `metadata.json` | Dataset metadata — 17 questions, difficulty breakdown 7 easy / 8 medium / 2 hard, categories: Paper Overview, Architecture, Results, Training. |
| `generated/golden_dataset.json` | 17 real questions (`ATT-001`–`ATT-017`) built by reading all 11 pages of the source PDF — each with a real `ground_truth_answer`, verbatim `reference_context` quote, and `page_number`. |
| `source/attention-is-all-you-need-Paper.pdf` | Source document — the real "Attention Is All You Need" paper. |

Deliberately small (11 pages vs. Ardenmoor's 113) — chosen specifically to minimize
embedding-provider quota usage for Phase E1 autonomous-improvement-loop smoke testing after the
Ardenmoor fixture exhausted multiple providers' daily quotas during this session's heavy live
testing. No `reports/` or `schema/` subfolder yet (not generated for this dataset).

[↑ Back to top](#toc)

---

<a id="6-qa--manual-qa-checklists"></a>
## 6. `qa/` — Manual QA Checklists

Moved in from `project_docs/` during the 26-Jul-2026 consolidation.

| File | Purpose |
| --- | --- |
| `MVP_TEST_CASES.md` | Single, official QA Handbook (v5.0) — tester-facing MVP validation guide with the embedded MVP-01..MVP-35 test IDs, plus Section 14's engineering-level end-to-end technical checklist. Merged 03-Aug-2026 from the former standalone `MVP_35_VALIDATION_TESTS.md` and `END_TO_END_TEST_CHECKLIST.md`. |

[↑ Back to top](#toc)

---

<a id="7-e2escreenshots--playwrightuat-screenshots"></a>
## 7. `e2e/screenshots/` — Playwright/UAT Screenshots

Real screenshots captured during Playwright-driven UAT and v4 verification sessions — not
placeholders or mockups.

### `lifecycle/`

Full golden-path UAT screenshot sequence (dashboard → pipeline creation → upload → knowledge base
→ retrieval → playground → evaluation → deploy → observability → settings), plus
`corrupted.pdf` — the deliberately-malformed upload fixture used to verify per-document error
isolation (the P1 fix, see `verification/qa/MVP_TEST_CASES.md`).

### `v4-verification/`

Screenshot sequence for the v4.0 batch-evaluation feature: document upload → dataset creation →
question added → batch runs tab → results tab.

[↑ Back to top](#toc)

---

<a id="8-generators--dataset-generation-scripts"></a>
## 8. `generators/` — Dataset Generation Scripts

| File | Purpose |
| --- | --- |
| `export_dataset.py` | Golden dataset generation/export script — converts generated question sets between JSON/CSV/import-ready formats. |

[↑ Back to top](#toc)

---

<a id="9-known-issues--known-limitations-index"></a>
## 9. `known-issues/` — Known Limitations Index

Added 31-Jul-2026 — one file per known limitation found during v4.0 verification, pulled out of
scattered report prose so a reviewer can see every open issue in one place.

| ID | Title | Severity | Status |
| --- | --- | --- | --- |
| [KI-001](known-issues/KI-001-EURI-Daily-Quota-Exhaustion.md) | EURI Daily Embedding Quota Exhaustion | Medium | Open |
| [KI-002](known-issues/KI-002-Direct-Gemini-Rate-Limit-Large-Ingests.md) | Direct-Gemini Free-Tier Rate Limit on Large Ingests | Medium | Open |
| [KI-003](known-issues/KI-003-RAGAS-Faithfulness-False-Negative.md) | RAGAS Faithfulness False Negative on a Correct Answer | Low | Investigating — likely root cause fixed 07-Aug-2026 (ADR-012) |
| [KI-004](known-issues/KI-004-Documents-Reprocess-Reliability.md) | `/documents/reprocess` Reliability | High | Open |

Full index with severity/status/target columns: [`known-issues/README.md`](known-issues/README.md).
None of these are v4.0 release blockers — see
[`releases/v4.0/readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md`](qa/releases/v4.0/readiness/V4_RELEASE_READINESS_REVIEW_31JUL2026.md)
for the explicit blocker classification.

[↑ Back to top](#toc)

---

<a id="10-known-duplication-deliberately-not-resolved"></a>
## 10. Known Duplication, Deliberately Not Resolved

`golden_datasets/ardenmoor/source/Ardenmoor_Annual_Report_FY2025.pdf` and
`artifacts/Ardenmoor_Annual_Report_FY2025.pdf` are byte-identical copies of the same source PDF —
kept in both places intentionally: `artifacts/` serves ad-hoc manual smoke tests while
`golden_datasets/ardenmoor/source/` is the dataset's own self-contained provenance copy. Likewise
`golden_datasets/attention-paper/source/attention-is-all-you-need-Paper.pdf` duplicates
`artifacts/attention-is-all-you-need-Paper.pdf` for the same reason.

`corpus/research_education/attention-is-all-you-need.pdf` is a **separate, differently-named**
file (no hyphens before "Paper", lowercase, no "-Paper" suffix) used specifically by Playwright E2E
specs (`autorag-client/e2e/manual-run.spec.ts`, `closed-loop.spec.ts`, `documents.spec.ts`) — do
not consolidate it with the two `attention-is-all-you-need-Paper.pdf` copies above; the E2E specs
reference this exact corpus path.

[↑ Back to top](#toc)
