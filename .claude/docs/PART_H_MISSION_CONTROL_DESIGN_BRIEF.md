# Part H — Light Mission Control Design Polish (Full Brief)

**Status**: IN PROGRESS (13-Jul-2026). Flagship `/dashboard/[id]` first, then propagate to Evaluation,
Observer, Diagnoser, Improver, then the remaining P0 pages. **Authority**: `testing/results/
MVP_FINAL_READINESS_CHECKLIST.md` (the 50-item standard) remains the sole MVP acceptance gate. Current
MVP status: **MVP CONDITIONALLY READY** (see that file). Part H cannot close checklist items #33, #38,
#39, #45, #46, or #48 by redesign alone — those close only via real runtime/API/DB evidence, most of
which requires a working LLM key (Priority 1, deferred).

## Non-negotiable rule

Part H may change presentation, layout, navigation, typography, colors, and responsive behavior. **It
must not**: change backend metric formulas, Unified Score logic, routing policy, GraphState, retry
behavior, guardrail enforcement, or API semantics; fabricate unavailable values; convert null to zero;
treat a `null` Unified Score as a hard block; copy historical `pipeline-report.pdf`/`.html` values into
the live UI as if they were current data. No `Math.random()`, no hardcoded metric/demo arrays, no fake
trends, no `0.5` Recall@5 placeholder. If the current UI contract lacks data the design wants, show
`Not collected`/`Not exposed`/`Unavailable`/`Not run` and record the visual gap — never invent it.

### The null-score routing rule (critical — this is what the Part G crash class was)

```
unified_score === null
        ↓
NO EVALUATION RESULT / NOT COLLECTED
```

Do not evaluate deployment/HITL/improvement thresholds (`>= 0.85`, `0.70–0.84`, `< 0.70`) against a
null score. Only apply those bands when `unified_score` is a valid finite number **and** no
higher-priority hard gate (faithfulness, adversarial) already overrides the decision. This mirrors the
real bug fixed in Part G: `null < 0.5` coerces to `true` in JS, which silently mislabeled every
never-evaluated pipeline as "HARD BLOCK" until fixed.

### The four-state component rule

For every metric component, explicitly design all four states where applicable:
1. Valid numeric/value state
2. `null` / `NOT_COLLECTED` state
3. Loading state
4. API/error state

No component may call `.toFixed()`, `.toLocaleString()`, an arithmetic operation, or a threshold
comparison on a nullable backend field without an explicit type guard immediately before it.

### The historical-report rule

`testing/results/pipeline-report.pdf`/`.html` is a **10-Jul-2026 seeded-mock report (seed=42, no real
LLM calls)**, explicitly labeled as such in the report itself. It is a reference for **which evidence
categories** the platform should explain (ingestion, PII, execution trace, score gates, retry logic,
improvement evidence) — never for **which values** to display. The following historical numbers must
never become UI constants: 39 chunks, 5,063 tokens, Recall@5 0.925, Quality 0.872, Faithfulness 0.927,
Unified Score 0.757, 2,730ms, "projected score 0.87–0.90". The current runtime API/database is the
only source of truth for values; the PDF only informs what *kind* of evidence surface to build.

## Design direction — "AutoRAG Mission Control"

Light-first, premium enterprise AI engineering platform. Slightly bright and calm, data-rich but not
visually noisy, professional, high-trust. **Avoid**: cyberpunk dark UI, neon glow everywhere,
decorative AI brains, excessive gradients, fake architecture animations, large node-link diagrams as
the primary experience, fabricated chart data, synthetic trend data.

### Core palette

| Token | Hex |
|---|---|
| Canvas | `#F6F8FC` |
| Primary Surface | `#FFFFFF` |
| Secondary Surface | `#F1F5F9` |
| Primary Text | `#172033` |
| Secondary Text | `#667085` |
| Muted Text | `#98A2B3` |
| Border | `#E6EAF0` |
| Primary Indigo | `#5B5CE2` |
| Intelligence Blue | `#3B82F6` |
| Observer Cyan | `#06B6D4` |
| Diagnoser Amber | `#F59E0B` |
| Improver Violet | `#8B5CF6` |
| Deploy Emerald | `#10B981` |
| Critical Coral | `#F43F5E` |

### Functional color contract (never decorative)

Build=Blue, Evaluate=Indigo, Observe=Cyan, Diagnose=Amber, Improve=Violet, Deploy=Emerald,
Failure=Coral. Use functional colors to communicate meaning — never decoratively.

### App shell / navigation groups

- **COMMAND**: Dashboard, Pipelines, Documents
- **BUILD**: Configurator, Retrieval, Playground
- **QUALITY**: Evaluation, Observer, Diagnoser, Improver, Experiments
- **RELEASE**: Deployments, Audit Log
- **SYSTEM**: System Health
- **Advanced**: deferred/non-core routes

White sidebar, ~248px, subtle right border, compact section labels, small active-item left indicator
using functional color for context — never a large saturated active-nav background.

## Page priority (P0 visual priority order)

1. `/dashboard/[id]` — flagship
2. `/dashboard`
3. `/evaluate`
4. `/observer`
5. `/diagnoser`
6. `/improver`
7. `/retrieve`
8. `/documents`
9. `/deploy`
10. `/audit-log`

Do not spend significant Part H effort on deferred Advanced pages. Do not redesign all 10 pages in one
pass — finish the flagship, inspect it with real persisted runs (including a null-score run), then
propagate to Evaluation → Observer → Diagnoser → Improver.

## `/dashboard/[id]` — Mission Control (flagship)

Must answer: what happened, which agents ran, how long, how many LLM calls, how many tokens, cost,
providers, quality achieved, safety controls fired, what Observer detected, why AutoRAG chose
Improve/HITL/Deploy, did it retry, is the evidence persisted.

Vertical **Execution Journey** (not a node-link diagram), 9 nodes: `01 INGESTION, 02 QUERY REWRITER,
03 BUILDER, 04 COMPRESSOR, 05 EVALUATOR, 06 OBSERVER, 07 DIAGNOSER, 08 IMPROVER, 09 DEPLOYER`. Each
node binds **only** to real `node_trace`/`agent_metrics`/current persisted evidence/current backend
API responses: node number, name, status, duration, then contextual evidence relevant to that node. A
node not reached shows `NOT RUN` — do not make all 9 nodes look executed when the graph naturally
stopped or routed elsewhere.

### New surface 1 — Ingestion Evidence

When real data exists, show: parser used, pages parsed, characters parsed, OCR status/fallback
path/triggered-or-not, PII redaction total + counts by type, unique chunks, chunk strategy, chunk
size, total ingestion tokens, TokenGuardrail status, context/token budget usage. Never hardcode
`pypdf` or any example value. If parser/OCR/chunk-size/token-budget evidence isn't exposed by a real
API field, show `NOT EXPOSED` — do not infer it in React.

### New surface 2 — Builder Evidence

When real data exists, show: embedding model, embedding dimensions, chunks indexed, retrieval/index
strategy, vector/index target, embedding batch count, embedding batch size. If batch count/size isn't
collected, show `NOT COLLECTED`. Never show the historical report's `39 chunks` value — current
deduplicated runtime evidence is authoritative.

### New surface 3 — Routing Decision

A core product-story element. Show: Unified Score, auto-deploy threshold, HITL range, improvement
range, faithfulness gate, adversarial gate, the actual routing decision, and its provenance
(`Evaluator → Observer → Routing Policy`). Use the actual authoritative runtime policy — don't hardcode
historical threshold wording if current runtime governance differs. Visually emphasize the selected
route. No giant decorative gauge — a compact threshold-band layout.

### New surface 4 — Retry / Self-Improvement Journey

The historical report's central product story — make it clear in Mission Control. **Only render when
persisted evidence exists** (a real diagnosis/improvement happened). Evidence timeline, not a
decorative diagram: initial evaluation → Observer signal → diagnosis (real failure type + root cause)
→ Improver candidates (real count) → selected/next configuration → retry count/ceiling →
re-evaluation. Candidate heuristic deltas must be labeled `ESTIMATED`; actual re-evaluated results
must be labeled `MEASURED`. Never present a projected improvement as a measured one.

### New surface 5 — Run Integrity

Compact surface, shown only when current backend evidence supports it: execution trace persistence,
metric persistence, checkpoint status, retry count/ceiling, Run ID, Trace ID, last persisted/reached
node, recovery/resume status. If checkpoint or recovery state isn't currently exposed, show `NOT
EXPOSED` — do not display "Available"/"Resumable" based only on architecture documentation.

## Metric provenance

Use the existing discipline consistently: `MEASURED` / `DERIVED` / `ESTIMATED` / `NOT_COLLECTED`, as
compact badges, never louder than the metric itself. Use `Not collected`/`Not exposed`/`Unavailable`/
`Not run` according to the actual reason — never a generic blank or fabricated "N/A".

## Per-page notes (for the pages after the flagship)

- **Evaluation**: quality decision workspace. Top: Unified Score, current routing decision, deployment
  threshold. Then score provenance inputs (Retrieval/Quality/Faithfulness/Latency/Cost) with their
  provenance explained. Then tabs: Unified Score / RAGAS / Adversarial. RAGAS shows real Context
  Precision/Recall/Faithfulness/Answer Relevancy. Adversarial shows pass rate, question count, real
  persisted failure evidence — never invent per-question detail when only aggregate data exists.
- **Observer**: calm AI control room. Current score, real history, score delta only with sufficient
  history, observation flags, retrieval/latency/cost signals. Insufficient history →
  `Insufficient history for trend analysis`. No padded charts, no repeating the current score to fake
  a trend, no synthetic points.
- **Diagnoser**: investigation workspace. Left: evidence/affected metrics. Right: failure
  classification. Below: root cause, evidence, remediation. F-01–F-06 only from backend diagnosis.
  Confidence only when the backend actually provides it — never a client-side classification or
  invented percentage.
- **Improver**: Variant Arena / Current vs Candidate workspace. Persisted candidates only. Per
  candidate: config diff, source failure type where available, score type, estimated/measured impact,
  rank/selection where available. `ESTIMATED` must be visibly explicit, never dressed as measured.
  Never generate candidates client-side.
- **Retrieval**: real lifecycle (Raw Query → Rewritten Query → Hybrid Retrieval → Reranking → Ranked
  Chunks). Per chunk: chunk ID, document ID, rank, retrieval score, rerank score when available, safe
  preview. Recall@5: `MEASURED` only with valid curated ground truth, else `NOT COLLECTED` — never a
  neutral 0.5 fallback.
- **Documents**: real page count, character count, unique chunk evidence, PII redaction count/status/
  counts-by-type, ingestion/index status only when real. Legacy/not-yet-ingested rows: `Not yet
  ingested`. Never infer page or PII counts client-side.
- **Audit Log**: `pii_redacted` gets a dedicated event style, distinct from `guardrail_blocked` (PII
  redaction is not a guardrail block). Semantic treatment: `pii_redacted`=cyan/blue informational,
  `guardrail_blocked`=coral critical, `cost_limit`=amber/critical policy, `deployment`=emerald release.
  Render only safe audit metadata.
- **Deployment/HITL**: show real routing decision, HITL state, approval state, deployment state,
  rollback state/reason where exposed. Never display "Email sent"/"WhatsApp sent"/"Notification
  queued" unless the backend/audit source proves that state. Show rollback *policy* (configured)
  separately from rollback *event* (triggered or not) — configured policy never implies a rollback
  happened.

## PII visual language

Safe metadata only: `PII Protection: REDACTED`, total redactions, per-type counts (Email/SSN/Credit
Card/Secrets), detector version. Never render original PII, truncated PII, detected value samples, or
masked-source examples containing partial original values — the historical PDF's truncated-PII-example
presentation must not be reproduced in the current product UI.

## Animation

Subtle only, 200–300ms transitions. Allowed: card fade/slide, metric count transition, one-time status
pulse, execution row reveal, subtle chart drawing. Avoid: continuous glow, particles, animated
backgrounds, bouncing agents, decorative node-link animations. Respect `prefers-reduced-motion`.

## Responsive

Must remain usable at desktop/laptop/tablet; prioritize desktop/laptop for the MVP engineering
workflow. Metric cards must not collapse into unreadable narrow columns.

## Verification (after each page)

Frontend lint, `tsc`, Vitest, zero `Math.random()` grep, audit for hardcoded metric/demo arrays on P0
screens, audit for null-to-zero rendering, audit provenance labels, manual desktop/laptop/tablet
walkthrough, `prefers-reduced-motion` check. Confirm existing API calls and metric provenance remain
unchanged.

## Completion report must include (per page/batch)

Pages redesigned, components created/removed, navigation changes, design token/theme changes,
historical-report evidence categories covered vs. categories `NOT EXPOSED` by the current backend,
responsive verification, accessibility verification, data-provenance verification, tests passed/
failed, any visual requirement blocked by unavailable real data. **Must not** declare MVP READY — Part
H completion is visual/evidence-surface polish only; the 50-item checklist remains the final gate.
