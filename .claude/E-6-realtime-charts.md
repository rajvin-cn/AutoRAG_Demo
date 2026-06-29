# Story E-6: Real-time Agent Progress Charts

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

| Field | Value |
|-------|-------|
| **Task ID** | E-6 ✅ |
| **Team** | Team 9 (Frontend — Next.js Dashboard + UI) |
| **Owner** | Saurabh Kumar (lead), Manju Yadav |
| **Sprint** | Sprint 4 (Phase E — Integration & Testing) |
| **Branch** | `feature/E-6-realtime-charts` (merge → `development` only) |
| **Depends on** | E-4 (hard — AppShell, api-client, design-system foundation, types); D-15 (soft — Unified Score data for charts) |
| **Blocks** | F-7 (E2E smoke test covers `/dashboard/[id]`); F-5 (security hardening depends on E-6 ✅ landing) |

## Story

As a **Pipeline Deployer watching an active run in AutoRAG Architect**,
I want **to open a pipeline's detail page at `/dashboard/[id]` and see a real-time 9-agent node map, an execution timeline, a Unified Score trend chart, and a cost/latency dual-axis chart — all updating without full page reloads**,
so that **I can monitor pipeline health and catch failures while the autonomous loop is running, without reading raw JSON logs or polling the API manually**.

## Scope Boundary (READ FIRST — prevents scope creep)

> ⚠️ The authoritative scope is **UI/UX Design System SOT §8 (Page — Pipeline Progress E-6 ✅)**. Build ONLY what is listed under "In Scope". The `/dashboard/[id]` route is a **read-only monitoring view** — it calls `GET` endpoints only; it does not trigger agent runs or control deployments.

**In Scope (E-6 ✅):**
1. `app/dashboard/[id]/page.tsx` — server component dynamic route for pipeline detail.
2. `components/charts/AgentNodeMap.tsx` — CSS flexbox DAG of all 9 LangGraph agent nodes with status colours from SOT §8.
3. `components/charts/ExecutionTimeline.tsx` — horizontal Gantt-style bar chart showing per-agent elapsed time.
4. `components/charts/UnifiedScoreChart.tsx` — Recharts `LineChart` plotting Unified Score over historical evaluation runs.
5. `components/charts/CostLatencyTrend.tsx` — Recharts `ComposedChart` with dual Y-axes: `cost_per_query_usd` (bar) + `latency_p95_ms` (line).
6. `hooks/useJobPolling.ts` — custom hook that polls `GET /api/v1/jobs/{job_id}` every 3 seconds and auto-stops on terminal status.
7. **Finish `components/agent/agent-status.tsx`** — the existing stub throws `new Error("Not implemented")`; E-6 ✅ replaces it with the real implementation wired to `useJobPolling`.
8. **API client additions** in `services/api-client.ts`: `getObserve(pipelineId?, days?)` and `listExperiments(pipelineId?)`.
9. **Type additions** in `types/index.ts`: `AgentName`, `AgentNodeStatus`, `AgentExecutionState`, `ObserveMetrics`, `DailyMetric`, `ExperimentRun`.
10. **PipelineTable link** — add `<Link href="/dashboard/{p.id}">` wrapper to the pipeline name cell in `components/dashboard/PipelineTable.tsx` (line 151, currently a plain `<td>` with no navigation).
11. **Recharts** — one justified new production dependency (see Critical Gap #1).
12. Vitest unit tests + Playwright golden-path E2E.

**Out of Scope (do NOT build here):**
- ❌ Observer agent backend logic → **F-9**.
- ❌ Evaluation detail page → **E-11**.
- ❌ Deployment page (BlueGreenBar, traffic controls) → **E-12**.
- ❌ WebSocket connections — polling at 3s is sufficient for Sprint 4; WebSocket is post-GA.
- ❌ Grafana dashboards → **F-3**.
- ❌ Auth pages → **E-9**.
- ❌ Re-creating AppShell, Tailwind config, api-client envelope, `types/index.ts` base types — these **already exist from E-4**. Reuse; never duplicate.
- ❌ Any write/mutation endpoints — this page is read-only monitoring.

## Acceptance Criteria

Derived from UI/UX Design System SOT §8 + §16 (Definition of Done) + frozen `API_SPEC.md` (GET /jobs, GET /observe, GET /experiments).

1. **Route exists**: `/dashboard/[id]` renders at `app/dashboard/[id]/page.tsx` inside the shared `AppShell`. [SOT §8; §15]
2. **AgentNodeMap** shows all 9 agents with their **frozen names** (Ingestion, Query Rewriter, Builder, Context Compressor, Evaluator, Observer, Diagnoser, Improver, Deployer) in DAG order. [SOT §8; MEMORY.md §2]
3. **Node status colours** match SOT §8 table exactly:
   - Waiting → `bg-slate-700`
   - Running → `bg-cyan-500 animate-pulse`
   - Success → `bg-green-500`
   - Failed → `bg-red-500`
   - Skipped → `bg-amber-500`
4. **`animate-pulse` on running nodes** is guarded by `prefers-reduced-motion` (global CSS already present from E-4). [SOT §5]
5. **Polling starts automatically** on page mount when an active `job_id` is available; fires every 3 seconds; **auto-stops** when `status` is `completed | failed | cancelled`; interval cleared on unmount to prevent leaks. [API_SPEC § GET /jobs/{job_id}]
6. **ExecutionTimeline** renders a horizontal bar for each agent that has started, proportional to elapsed time, showing agent name + duration label. [SOT §8]
7. **UnifiedScoreChart** renders a `LineChart` with data from `GET /api/v1/experiments?pipeline_id={id}`, x-axis = run index / date, y-axis = unified_score (0–1). Score threshold reference lines: 0.85 (green) and 0.70 (amber). [SOT §8; CLAUDE.md §9]
8. **CostLatencyTrend** renders a `ComposedChart` with daily data from `GET /api/v1/observe?pipeline_id={id}&days=7`; left Y-axis = `cost_per_query_usd`; right Y-axis = `latency_p95_ms`. [SOT §8; API_SPEC #5]
9. **AgentStatus stub replaced**: `components/agent/agent-status.tsx` no longer throws; it renders a compact per-agent status indicator reusing `AgentNodeMap` data. [Task notes below]
10. **PipelineTable rows are clickable**: the pipeline name cell in `components/dashboard/PipelineTable.tsx` is wrapped in a Next.js `<Link href="/dashboard/{p.id}">` so users can drill in from the dashboard. [E-4 gap]
11. **All API calls via `api-client.ts`** — zero raw `fetch` in any component; every request carries `X-Trace-ID`. [Rule 35]
12. `npm run typecheck` passes — **zero TypeScript errors, no `any`**. [SOT §16; Rule 20]
13. `npm run lint` passes — zero ESLint errors (flat `eslint.config.mjs` from E-4). [SOT §16]
14. **Vitest** unit tests for: `AgentNodeMap` status colour rendering, `useJobPolling` auto-stop on terminal status, `ExecutionTimeline` bar proportions. [SOT §16]
15. **Playwright** E2E covers the golden path: navigate to `/dashboard/{mockId}` → node map renders → mocked polling response transitions a node from `running` → `success`. [SOT §16]
16. **Design system reused**: dark `#030712`, accent `#7C3AED`, no new `tailwind.config`/`globals.css`, status colours from the Tailwind classes above (no arbitrary hex in JSX). [SOT §2–§5; Rule 25]
17. **Responsive + a11y**: no horizontal scroll at 375px; loading skeletons (not raw spinners) while data fetches; empty/error states explicit; all interactive elements have accessible labels. [SOT §16; Rule 20]

## Tasks / Subtasks

- [x] **Task 1 — Types + API client additions** (AC: 5, 7, 8, 11) — *do this first*
  - [x] In `types/index.ts` add:
    - `AgentName` — `"ingestion" | "query_rewriter" | "builder" | "context_compressor" | "evaluator" | "observer" | "diagnoser" | "improver" | "deployer"` (matches frozen agent names, snake_cased).
    - `AgentNodeStatus` — `"waiting" | "running" | "success" | "failed" | "skipped"`.
    - `AgentExecutionState` — `{ name: AgentName; status: AgentNodeStatus; started_at: string | null; finished_at: string | null; latency_ms: number | null }`.
    - `DailyMetric` — `{ date: string; cost_per_query_usd: number; latency_p95_ms: number; unified_score: number }` (assumed shape — see Critical Gap #5).
    - `ObserveMetrics` — `{ latency_p50_ms: number; latency_p95_ms: number; cost_per_query_usd: number; quality_trend: string; daily_metrics: DailyMetric[] }`.
    - `ExperimentRun` — `{ id: string; unified_score: number; faithfulness_score: number; started_at: string; finished_at: string | null }`.
  - [x] In `services/api-client.ts` add:
    - `getObserve(pipelineId?: string, days?: number): Promise<ObserveMetrics>` → `GET /api/v1/observe` (with optional `?pipeline_id=…&days=…`).
    - `listExperiments(pipelineId?: string): Promise<ExperimentRun[]>` → `GET /api/v1/experiments` (with optional `?pipeline_id=…`), unwraps `data.experiments`.
  - Both use existing `apiFetch`; both inject `X-Trace-ID` automatically.

- [x] **Task 2 — `hooks/useJobPolling.ts`** (AC: 5)
  - [x] Accept `jobId: string | null` and `intervalMs: number = 3000`.
  - [x] Return `{ data: JobStatusResponse | null; isPolling: boolean; error: Error | null }`.
  - [x] Start interval on mount (if `jobId` is non-null); stop and clear when `status` is `completed | failed | cancelled`; clear interval on unmount.
  - [x] Parse per-agent states from `data.result?.agent_states` as `Partial<Record<AgentName, AgentNodeStatus>>` (see Critical Gap #4).
  - [x] Pure logic in `hooks/useJobPolling.ts` — no JSX; fully unit-testable.

- [x] **Task 3 — AgentNodeMap + AgentStatus** (AC: 2, 3, 4, 9)
  - [x] `components/charts/AgentNodeMap.tsx` — accepts `agentStates: Partial<Record<AgentName, AgentNodeStatus>>` and renders a CSS flexbox DAG. Layout:
    ```
    [Ingestion] → [Query Rewriter] → [Builder] → [Context Compressor] → [Evaluator]
                                                                              ↓
                                                               [Observer] → [Diagnoser] → [Improver] → [Deployer]
    ```
    Each node: rounded badge with agent label + coloured dot matching the status colour table. Running nodes get `animate-pulse` class (guarded globally).
  - [x] **No new library** — CSS flexbox + Tailwind only; arrows are CSS pseudo-borders.
  - [x] Finish `components/agent/agent-status.tsx` — replace the `throw new Error` stub with a component that accepts `jobId: string` as prop, calls `useJobPolling`, and renders `<AgentNodeMap agentStates={...} />`.

- [x] **Task 4 — ExecutionTimeline** (AC: 6)
  - [x] `components/charts/ExecutionTimeline.tsx` — accepts `AgentExecutionState[]`.
  - [x] Each agent is a labelled row; bar width is `(latency_ms / totalDuration) * 100%` — pure CSS, no Recharts.
  - [x] Shows agent name, duration in ms, and status colour.
  - [x] If `started_at` is null → skip that row (agent hasn't started).

- [x] **Task 5 — UnifiedScoreChart + CostLatencyTrend** (AC: 7, 8)
  - [x] Add `recharts` to `autorag-client/package.json` dependencies (justified — see Critical Gap #1).
  - [x] `components/charts/UnifiedScoreChart.tsx` — `LineChart` from Recharts. Data: `ExperimentRun[]` mapped to `{ run: index, score: unified_score }`. Reference lines at `y=0.85` (green, `DEPLOY ELIGIBLE`) and `y=0.70` (amber, `HITL REQUIRED`). Y-axis domain 0–1.
  - [x] `components/charts/CostLatencyTrend.tsx` — `ComposedChart` from Recharts. Data: `DailyMetric[]`. Left Y-axis = `cost_per_query_usd` (Bar); right Y-axis = `latency_p95_ms` (Line). Both axes properly labelled. `ResponsiveContainer` wrapping for mobile.
  - [x] Both components: `"use client"` (Recharts requires browser); skeleton while loading; empty state if no data.

- [x] **Task 6 — Dashboard `[id]` page + PipelineTable link** (AC: 1, 10, 16, 17)
  - [x] `app/dashboard/[id]/page.tsx` — server component; reads `params.id` as `pipeline_id`. Composes `AppShell` + a client `<PipelineProgressView pipelineId={id} />`.
  - [x] `PipelineProgressView` client component: fetches `GET /pipelines/{id}` to resolve `pipeline + latest_run`; derives `jobId = latest_run?.id ?? null` and passes to `useJobPolling`. Renders four sections:
    ```
    1. Pipeline header (name, status badge, version)
    2. AgentNodeMap (live, from polling)
    3. ExecutionTimeline (live, from polling)
    4. Charts row: UnifiedScoreChart | CostLatencyTrend
    ```
  - [x] `components/dashboard/PipelineTable.tsx` line 151: wrap the pipeline name `<td>` content in `<Link href={`/dashboard/${p.id}`} className="hover:text-accent-light transition-colors">`. No other changes to PipelineTable.
  - [x] If `latest_run` is null → show "No active run" empty state with a link to the Configurator.

- [x] **Task 7 — Tests** (AC: 14, 15)
  - [x] Vitest:
    - `hooks/useJobPolling.test.ts` — mock `apiClient.pollJob`; assert polling stops when `status = "completed"`, continues when `status = "running"`, clears interval on unmount.
    - `components/charts/AgentNodeMap.test.ts` — render with each status; assert correct Tailwind class applied to each node.
    - `components/charts/ExecutionTimeline.test.ts` — assert rows render only for started agents; check bar width calculation.
  - [x] Playwright: `tests/e2e/dashboard-progress.spec.ts` — intercept `GET /api/v1/pipelines/*`, `GET /api/v1/jobs/*`, `GET /api/v1/observe*`, `GET /api/v1/experiments*` with fixtures; navigate to `/dashboard/mock-pipeline-id`; assert node map renders; assert one node transitions `running → success` after second poll response.

- [x] **Task 8 — Verify DoD** (AC: 12, 13, 17)
  - [x] `npm run typecheck` && `npm run lint` && `npm test` all green; manual check at 375px and 1440px.

## Dev Notes

### Build on E-4 — do NOT start from zero

E-4 (currently merged on `development`) landed the entire frontend foundation. **Reuse it; do not recreate it:**

| Asset from E-4 | Reuse for E-6 ✅ |
|----------------|---------------|
| `tailwind.config.ts`, `app/globals.css` (tokens + `prefers-reduced-motion`) | Use tokens (`bg-bg-card`, `text-accent-light`, `border-line`, etc.). Do NOT add a second Tailwind config. |
| `app/layout.tsx` (Inter + JetBrains Mono via `next/font`) | Already global. |
| `components/layout/AppShell.tsx` | Wrap the `[id]` page in it. |
| `services/api-client.ts` (`apiFetch` envelope unwrap + `X-Trace-ID`) | Extend with `getObserve` + `listExperiments`; reuse `pollJob` as the polling target. |
| `types/index.ts` (`JobStatusResponse`, `PipelineDetail`, `ExperimentRun`… base types) | Extend with E-6 ✅ types; never duplicate. |
| `eslint.config.mjs` (flat config), `vitest.config.ts`, `vitest.setup.ts` | Test toolchain ready — just add specs. |
| `lib/score.ts`, `lib/format.ts` | Use `scoreColorClasses()` for score display in charts. |

### 🚨 Critical Gap #1 — Chart library (Recharts)

No charting library exists in `autorag-client/package.json`. The only deps are `tailwindcss`, `lucide-react`, `clsx`, `tailwind-merge`. **Recharts** is the justified addition: `LineChart` and `ComposedChart` with dual Y-axes cannot be achieved with CSS alone without significant custom SVG math that would increase maintenance burden. Recharts is React-native, tree-shakable, and widely used in Next.js projects.

**Add to `package.json` dependencies:**
```json
"recharts": "^2.12.0"
```

This is the **only new production dependency** in E-6. Any other library additions require explicit justification in the PR (CLAUDE.md §6 anti-pattern: "Avoid unnecessary dependencies").

### 🚨 Critical Gap #2 — AgentNodeMap layout (no ReactFlow)

No graph visualization library (ReactFlow, Dagre, etc.) is justified for Sprint 4. The node map is implemented as a **CSS flexbox layout** — two rows of nodes in logical DAG order, connected by Tailwind border arrows (`after:` pseudo-element or `→` Unicode). The visual result is sufficient for production monitoring; a force-directed layout is a post-launch concern.

### 🚨 Critical Gap #3 — `[id]` route semantics

The `[id]` segment is `pipeline_id` (from the pipeline table row link added in Task 6). The page calls `GET /pipelines/{id}` → receives `{ pipeline, latest_run, version_count }`. The `latest_run.id` is used as the polling handle passed to `useJobPolling`.

**Resolution path:**
- `latest_run` exists → `jobId = latest_run.id` → polling starts.
- `latest_run` is null → empty state: "No evaluation run yet. Start one from the Configurator."
- **Gap**: The frozen API spec does not expose a dedicated "get active job for pipeline" endpoint. The assumption is that `latest_run.id` is a valid `job_id` for polling. Confirm with Team 10 / D-1 owner before PR merge. Record decision in Completion Notes.

### 🚨 Critical Gap #4 — Per-agent states in `GET /jobs/{job_id}`

`GET /jobs/{job_id}` returns `result: Record<string, unknown> | null` (opaque per frozen spec). For E-6 ✅, we need per-agent execution state. **Assumed convention (confirm with Team 4 — D-8 ✅ PostgreSQL checkpointing owners):**

```json
{
  "result": {
    "agent_states": {
      "ingestion": "completed",
      "query_rewriter": "running",
      "builder": "waiting",
      ...
    },
    "agent_timings": {
      "ingestion": { "started_at": "2026-06-23T10:00:00Z", "finished_at": "2026-06-23T10:00:12Z", "latency_ms": 12400 },
      ...
    }
  }
}
```

Parse defensively: `result?.agent_states as Partial<Record<AgentName, AgentNodeStatus>> ?? {}`. Any agent not in the map defaults to `"waiting"`. **Do not throw if `agent_states` is missing** — the backend may not yet emit this field until D-8/D-9 work is wired.

### 🚨 Critical Gap #5 — `GET /observe` `daily_metrics` shape

`API_SPEC.md #5 (GET /observe)` documents `daily_metrics: [...]` without specifying the inner object shape. **Assumed shape (confirm with Team 10):**

```typescript
interface DailyMetric {
  date: string;               // ISO 8601 date string
  cost_per_query_usd: number;
  latency_p95_ms: number;
  unified_score: number;
}
```

If the backend returns a different shape, the `CostLatencyTrend` component's `data.map()` will silently produce `undefined` values — add a defensive filter `metrics.filter(m => m.date && m.cost_per_query_usd != null)` before passing to Recharts.

### 🚨 Critical Gap #6 — PipelineTable cross-task touch

`components/dashboard/PipelineTable.tsx` line 151 renders a plain `<tr>` with no navigation. E-6 ✅ **must add the `<Link>` wrapper** to enable drill-down navigation. This is a minimal one-line change to an E-4 file. Coordinate with the E-4 PR reviewer; add a note in the PR description explaining the dependency.

### Open Questions (resolve before PR merge; record answers in Completion Notes)

1. **`latest_run.id` as job handle** — does `GET /jobs/{latest_run.id}` work, or is there a separate `active_job_id` field? Confirm with Team 10 / D-1.
2. **`result.agent_states` convention** — confirm shape with Team 4 (D-8 ✅ PostgreSQL checkpointing owners). Until confirmed, render "Awaiting agent data…" in AgentNodeMap if `agent_states` is absent.
3. **`daily_metrics` shape** — confirm with Team 10 (D-1). Until confirmed, `CostLatencyTrend` renders "No trend data available" empty state if `daily_metrics` is empty or malformed.
4. **`listExperiments` return shape** — `GET /experiments` returns `data.experiments: [{ id, unified_score, faithfulness_score, started_at, finished_at }]`. Confirm that `pipeline_id` filter works (i.e., `?pipeline_id=…` is supported on the backend) before E-6 ✅ merges.

### Architecture & rule compliance (the dev MUST follow)

- **Rule 20**: `app/dashboard/[id]/page.tsx` is a server component composing a client `<PipelineProgressView>`; all polling and state lives in the client component; individual chart components < 200 lines; `"use client"` only on components that use hooks/effects.
- **Rule 25**: Existing Tailwind tokens only; node status colours via Tailwind class names (not hex literals in JSX); 4px spacing scale; no inline styles; Lucide icons for status indicators; `animate-pulse` guarded by global `prefers-reduced-motion` CSS.
- **Rule 35**: Every `api-client.ts` method carries `X-Trace-ID`; consume the standard `{ status, data, error, request_id }` envelope; never assume HTTP 200 = logical success.
- **Rule 70**: Only `NEXT_PUBLIC_*` env in frontend; no LLM keys or secrets; `pipeline_id` in URL is a UUID — not PII.
- **Rule 86**: Charts display `cost_per_query_usd` as a **read-only metric** from `GET /observe`. No cost calculation happens in the frontend. Cost data is aggregated server-side by the Observer agent.

### Project Structure Notes

- New files: `app/dashboard/[id]/page.tsx`, `components/charts/*`, `hooks/useJobPolling.ts`, plus tests.
- Path alias `@/*` → `autorag-client` root. All imports use `@/` aliases.
- `next.config.ts` uses `output: "standalone"` — do not change.
- The sidebar (`lib/nav.ts`) already links to `/dashboard` — the `[id]` sub-route does not need a separate nav entry; it is reachable via table row clicks only.
- Hooks live in `autorag-client/hooks/` — this directory does not yet exist; E-6 ✅ creates it.

### Testing Standards

- **Vitest** (configured in E-4): focus on `useJobPolling` interval logic (highest bug risk — must not leak intervals) and `AgentNodeMap` status-to-colour mapping (visual contract). Use `vitest.setup.ts` (from E-4) and add fixtures as needed.
- **Playwright** (config from E-4): mock all four network endpoints via `page.route()`; assert DOM presence of 9 agent node labels; trigger two sequential mock responses to simulate a status transition.

### References

- [Source: project-guides/AutoRAG_UI_UX_DESIGN_SYSTEM_v1_0.md#8-page--pipeline-progress-e-6] — authoritative layout, node status colour table, component folder map
- [Source: .claude/docs/API_SPEC.md #5 (GET /observe), #9 (GET /experiments), GET /jobs/{job_id}] — frozen API contracts
- [Source: autorag-client/services/api-client.ts] — `pollJob` pattern to extend; `apiFetch` helper to reuse
- [Source: autorag-client/types/index.ts] — base types to extend (`JobStatusResponse`, `PipelineDetail`, `ExperimentRun`)
- [Source: autorag-client/components/agent/agent-status.tsx] — existing stub (`throw new Error("Not implemented")`) to replace
- [Source: autorag-client/components/dashboard/PipelineTable.tsx:151] — row link gap (plain `<tr>`, no `<Link>`)
- [Source: .claude/E-5-configurator-wizard.md] — predecessor story: format reference + E-4 foundation patterns
- [Source: .claude/MEMORY.md §2] — frozen agent names (9 agents, exact casing)
- [Source: .claude/TASK_TRACKER.md] — E-6 ✅ row, dep E-4, blocks F-7

### Git Intelligence (recent Team 9 work to build on)

- `feature/E-5-configurator-wizard` (merged) — established `components/wizard/` pattern, `lib/wizard.ts` (pure reducer in `lib/`), `WizardShell` step-gating. Mirror the "pure logic in `hooks/` + unit test it" approach.
- `feature/E-4-nextjs-dashboard` (merged) — established `AppShell`, `api-client` envelope + `X-Trace-ID`, Tailwind tokens, `eslint.config.mjs` (flat, Next 16), Vitest/Playwright setup, `lib/score.ts` score colour helpers.
- MEMORY.md **L-007** — Next.js 15 removed `next lint`; lint runs via `eslint .` + flat config. The `react-hooks/set-state-in-effect` rule flags `setState` after `await` — justified `eslint-disable-next-line` with comment is acceptable for the polling `useEffect`.
- MEMORY.md **L-006** — accent is `#7C3AED` (not `#6D4AFF`); node status `--color-cyan` is `#00D9FF` (SOT §2) — the `bg-cyan-500` class maps to this; no Storybook.

## Dev Agent Record

### Agent Model Used

_TBD by dev-story_

### Debug Log References

### Completion Notes List

### File List

**New files (E-6 ✅ creates):**
```
autorag-client/app/dashboard/[id]/page.tsx
autorag-client/components/charts/AgentNodeMap.tsx
autorag-client/components/charts/ExecutionTimeline.tsx
autorag-client/components/charts/UnifiedScoreChart.tsx
autorag-client/components/charts/CostLatencyTrend.tsx
autorag-client/hooks/useJobPolling.ts
autorag-client/hooks/useJobPolling.test.ts
autorag-client/components/charts/AgentNodeMap.test.tsx
autorag-client/components/charts/ExecutionTimeline.test.tsx
autorag-client/tests/e2e/dashboard-progress.spec.ts
```

**Modified files (E-6 ✅ extends):**
```
autorag-client/types/index.ts                          ← add AgentName, AgentNodeStatus, AgentExecutionState, ObserveMetrics, DailyMetric, ExperimentRun
autorag-client/services/api-client.ts                  ← add getObserve(), listExperiments()
autorag-client/components/agent/agent-status.tsx       ← replace throw stub with real component
autorag-client/components/dashboard/PipelineTable.tsx  ← add <Link> on pipeline name cell (line 151)
autorag-client/package.json                            ← add recharts ^2.12.0
```