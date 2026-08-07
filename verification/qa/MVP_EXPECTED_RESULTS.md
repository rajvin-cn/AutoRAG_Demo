# 📗 AutoRAG MVP — Expected Results Reference

**Purpose**: what "correct" looks like for each screen, so a tester can tell a real pass from a
real fail without guessing. Companion to `MVP_VALIDATION_GUIDE.md` — read that for the step-by-step
walkthrough; use this to check what you saw against what's expected.

> Every number and threshold below is a real, governed value from this codebase (not a guess) —
> the deployment gate values are the same ones enforced by `config/production/slo.yaml` and
> documented in `.claude/CLAUDE.md` §9.

---

## Dashboard

| Signal | Expected |
|---|---|
| Your pipeline | Visible in the pipeline list/table |
| Status badge | Real value: `Draft`, `Running`, `Ready`, `Failed`, or `Archived` — never blank |
| "Needs Attention" | Shows real items only if something genuinely needs review; an empty environment shows "no issues," not fabricated warnings |

## Pipeline Creation (Configurator)

| Signal | Expected |
|---|---|
| After Launch | New pipeline appears with status **Draft** |
| Configuration Status panel | Reflects your real inputs (name, chunking, retrieval, LLM choice) — never a default that doesn't match what you picked |

## Document Upload

| Signal | Expected |
|---|---|
| Status progression | `uploaded` → `processing` → `indexed` (or `failed`, with a real error shown) |
| Chunk count | Non-zero once Indexed |
| Time to index | Roughly 30–90 seconds for the 113-page Ardenmoor PDF on the default provider — longer is not necessarily a bug, but multi-minute stalls are worth reporting |

## Knowledge Base

| Signal | Expected |
|---|---|
| Document list | Your upload appears with correct file name, size, and page count |
| Metadata | Real values only — never "0 chunks" sitting next to a document that shows Indexed |
| Semantic Search | Returns real chunks for a real question about the document's actual content |

## Retrieval Explorer

| Signal | Expected |
|---|---|
| Retrieved chunks | A non-empty, ranked list for a real question |
| Latency | A real millisecond/second figure, not blank |
| Recall@5 | A real number when measured, or an honest "Not Measured" — never a fabricated percentage |

## Query Playground

| Signal | Expected |
|---|---|
| Generated answer | Present and grounded in retrieved content |
| Sources/citations | Point back to real, retrieved chunks |
| No score, no deployment | This is a sandbox — nothing here should be treated as an evaluation record |

## Single Evaluation

| Signal | Expected |
|---|---|
| Unified Score | A real number, 0.0–1.0 |
| Faithfulness | A real number, 0.0–1.0. **Below 0.70 = hard block, non-negotiable** |
| Context Precision / Context Recall | Real numbers, not blank |
| LLM Judge | The real provider/model that scored the run is shown |

## Batch Evaluation (Golden Dataset)

| Signal | Expected |
|---|---|
| Run appears in queue | Immediately after starting |
| Progress | Updates as questions complete, not stuck at 0% |
| Completion | Reaches a terminal state: Completed (or Failed, with a real reason) |
| Leaderboard / results | Real per-question scores — 30 rows for the full Ardenmoor Golden Dataset |

## Observer (Production Monitoring)

| Signal | Expected |
|---|---|
| Metrics/charts | Populated with real data once at least one evaluation has run — empty before that is correct, not a bug |
| Alerts | Only fire on real threshold breaches — no alert should appear with nothing behind it |

## Diagnoser

| Signal | Expected |
|---|---|
| Failure classification | One of exactly six real codes — never a generic "failed" message: |

| Code | Meaning |
|---|---|
| F-01 | Retrieval Miss — retrieved chunks empty or all low-score |
| F-02 | Context Overflow — token count exceeds budget |
| F-03 | Hallucination — faithfulness below the 0.70 hard floor |
| F-04 | Answer Incomplete — low score but faithfulness was fine |
| F-05 | Latency Spike — p95 latency over 3000ms |
| F-06 | Quality Drift — sustained decline across multiple runs |

## Improver

| Signal | Expected |
|---|---|
| Recommendation | A real, specific suggested change (not a vague "try again") |
| Candidate config | A real, evaluable configuration — this is a candidate, not something already applied |
| Configuration diff | Shows the real difference from your current pipeline's configuration |

## Pipeline Evolution

| Signal | Expected |
|---|---|
| Version history | Every real version your pipeline has gone through |
| Compare | A real field-by-field diff between two chosen versions |
| Rollback | Available whenever more than one version exists |

## Deployment

The deployment gate is a **non-bypassable rule**, not a suggestion:

| Unified Score | Faithfulness | Expected Behavior |
|---|---|---|
| ≥ 0.85 | ≥ 0.70 | **Automatic** — deploys without human approval |
| 0.70 – 0.84 | ≥ 0.70 | **Human Approval Required** — cannot deploy without it |
| < 0.70 | any | **Blocked** — cannot deploy under any circumstance |
| any | < 0.70 | **Blocked** — Faithfulness hard floor overrides everything else |

## Audit Logs

| Signal | Expected |
|---|---|
| Every real action | Pipeline creation, deployment, rollback, PII redaction — each appears as a distinct, timestamped, permanent entry |
| Editability | None — audit entries can never be edited or deleted, by anyone, including an administrator |
| Timestamp | Shows exact date and time, not just "a while ago" |

## System Health

| Signal | Expected |
|---|---|
| Backend, Database, Redis, Prometheus, Grafana, MLflow | Each shows a real, current status — never all silently blank |

---

## What counts as a real bug vs. an expected limitation

**Real bug** — report it: the app crashes, a screen shows fabricated/placeholder data instead of
real numbers, a workflow silently does nothing when you click the button, or a screen contradicts
the rules in this document (e.g. a 0.60-score pipeline deploys without approval).

**Expected, not a bug** — don't report:
- Empty charts/metrics *before* you've run an evaluation
- The four known issues listed in `verification/known-issues/` (KI-001 through KI-004)
- A "Not connected in this build" placeholder on a page explicitly marked as not yet wired to a
  real backend (Agent Hub, Chunk/Embedding Explorer, Workflow, Security, Infrastructure, Cost
  Analytics — these are intentionally hidden from the sidebar for exactly this reason)
