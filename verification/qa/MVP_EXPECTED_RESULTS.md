# 📗 AutoRAG MVP — Expected Results Reference

*File created by Mahesh Kumar, Project Lead.*

**Purpose**: what "correct" looks like for each workflow, so a tester can tell a real pass from a
real fail without guessing. Companion to `MVP_VALIDATION_GUIDE.md` — read that for the step-by-step
walkthrough; use this to check what you saw against what's expected. Chapter numbers below match
the guide's v2.0 structure (15 workflow chapters + capstone) exactly.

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

## Chapter 1 — Pipeline Creation

| Signal | Expected |
|---|---|
| After Launch | New pipeline appears with status **Draft** |
| Configuration Status panel | Reflects your real inputs (name, chunking, retrieval, LLM choice) — never a default that doesn't match what you picked |

## Chapter 2 — Document Ingestion

| Signal | Expected |
|---|---|
| Status progression | `uploaded` → `processing` → `indexed` (or `failed`, with a real error shown) |
| Chunk count | Non-zero once Indexed |
| Time to index | Roughly 30–90 seconds for the 113-page Ardenmoor PDF on the default provider — longer is not necessarily a bug, but multi-minute stalls are worth reporting |

## Chapter 3 — Knowledge Base Validation

| Signal | Expected |
|---|---|
| Document list | Your upload appears with correct file name, size, and page count |
| Metadata | Real values only — never "0 chunks" sitting next to a document that shows Indexed |
| Semantic Search | Returns real chunks for a real question about the document's actual content |

## Chapter 4 — Retrieval Workflow

| Signal | Expected |
|---|---|
| Retrieved chunks | A non-empty, ranked list for a real question |
| Latency | A real millisecond/second figure, not blank |
| Recall@5 | A real number when measured, or an honest "Not Measured" — never a fabricated percentage |
| 4-stage pipeline (rewrite/hybrid/rerank/compress) | If the stage breakdown is visible, each stage shows real data, not a blank |

## Chapter 5 — Query Playground

| Signal | Expected |
|---|---|
| Generated answer | Present and grounded in retrieved content |
| Sources/citations | Point back to real, retrieved chunks |
| No score, no deployment | This is a sandbox — nothing here should be treated as an evaluation record |

## Chapter 6 — Single Evaluation (RAGAS + LLM Judge)

| Signal | Expected |
|---|---|
| Unified Score | A real number, 0.0–1.0 |
| Faithfulness | A real number, 0.0–1.0. **Below 0.70 = hard block, non-negotiable** |
| Context Precision / Context Recall | Real numbers, not blank |
| LLM Judge | The real provider/model that scored the run is shown |

## Chapter 7 — Golden Dataset Management

| Signal | Expected |
|---|---|
| Import | All 30 questions from `golden_dataset.json` appear after the column-mapping step |
| Publish | Dataset version reaches **Published**; a Draft version is correctly rejected when used in Chapter 8's batch run |

## Chapter 8 — Batch Evaluation

| Signal | Expected |
|---|---|
| Run appears in queue | Immediately after starting |
| Progress | Updates as questions complete, not stuck at 0% |
| Completion | Reaches a terminal state: Completed (or Failed, with a real reason) |
| Leaderboard / results | Real per-question scores — 30 rows for the full Ardenmoor Golden Dataset, non-uniform |

## Chapter 9 — Evaluation Comparison

| Signal | Expected |
|---|---|
| Compare view with only 1 version | An honest "not enough data yet" / insufficient-versions state — never a fabricated score or diff |
| Compare view with 2+ versions (see Chapter 15) | A real score delta, not just a config field diff |

## Chapter 10 — Observer

| Signal | Expected |
|---|---|
| Metrics/charts | Populated with real data once at least one evaluation has run — empty before that is correct, not a bug |
| Alerts | Only fire on real threshold breaches — no alert should appear with nothing behind it |

## Chapter 11 — Diagnoser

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

## Chapter 12 — Improver

| Signal | Expected |
|---|---|
| Recommendation | A real, specific suggested change (not a vague "try again") |
| Candidate config | A real, evaluable configuration — this is a candidate, not something already applied |
| Configuration diff | Shows the real difference from your current pipeline's configuration |
| Apply button | Present, but not clicked in this chapter — applying happens in Chapter 15 |

## Chapter 13 — Deployment Workflow

The deployment gate is a **non-bypassable rule**, not a suggestion:

| Unified Score | Faithfulness | Expected Behavior |
|---|---|---|
| ≥ 0.85 | ≥ 0.70 | **Automatic** — deploys without human approval |
| 0.70 – 0.84 | ≥ 0.70 | **Human Approval Required** — cannot deploy without it |
| < 0.70 | any | **Blocked** — cannot deploy under any circumstance |
| any | < 0.70 | **Blocked** — Faithfulness hard floor overrides everything else |

## Chapter 14 — Audit & Monitoring

| Signal | Expected |
|---|---|
| Every real action (Audit Logs) | Pipeline creation, deployment, rollback, PII redaction — each appears as a distinct, timestamped, permanent entry |
| Editability (Audit Logs) | None — audit entries can never be edited or deleted, by anyone, including an administrator |
| Timestamp (Audit Logs) | Shows exact date and time, not just "a while ago" |
| Backend, Database, Redis, Prometheus, Grafana, MLflow (System Health) | Each shows a real, current status — never all silently blank |

## Chapter 15 — Auto Improvement & Pipeline Evolution (v1 → v2) ⭐ CAPSTONE

This is the one chapter where several signals must **all** be true together — a single broken link
anywhere in the chain is a real release blocker, not a cosmetic issue.

| Signal | Expected |
|---|---|
| Clicking Apply on a candidate | Creates a genuinely new pipeline version (v2) — not a mutation of v1 in place |
| Version indicator / Evolution History | v2 now listed as a real, independent version |
| Evaluating v2 | Produces its own real score, independent of v1's score |
| Compare (Evaluation Center or Evolution History) | Shows a **real Unified Score delta** between v1 and v2 (e.g. "+0.07") — not just a config diff, and not the "not enough data" state from Chapter 9 anymore |
| Deployment Center | Gate decision reflects v2's *own* real score against the Chapter 13 rule, not v1's |
| Audit Logs | The version-creation event (Apply) appears as a real, timestamped entry |
| Evolution History | Both v1 and v2 listed with independent scores; Rollback available as a real, clickable option |

---

## What counts as a real bug vs. an expected limitation

**Real bug** — report it: the app crashes, a screen shows fabricated/placeholder data instead of
real numbers, a workflow silently does nothing when you click the button, a screen contradicts the
rules in this document (e.g. a 0.60-score pipeline deploys without approval), or Chapter 15's loop
breaks anywhere along the chain (Apply doesn't create v2, v2 silently reuses v1's score, Compare
still shows "not enough data" after v2 exists, etc.).

**Expected, not a bug** — don't report:
- Empty charts/metrics *before* you've run an evaluation
- Chapter 9's "not enough data" Compare state *before* Chapter 15 creates a real v2
- The four known issues listed in `verification/known-issues/` (KI-001 through KI-004)
- A "Not connected in this build" placeholder on a page explicitly marked as not yet wired to a
  real backend (Agent Hub, Chunk/Embedding Explorer, Workflow, Security, Infrastructure, Cost
  Analytics — these are intentionally hidden from the sidebar for exactly this reason)
