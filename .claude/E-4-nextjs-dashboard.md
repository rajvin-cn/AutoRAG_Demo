# Story E.4: Next.js Dashboard (Pipelines, Metrics, HITL)

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

| Field | Value |
|-------|-------|
| **Task ID** | E-4 |
| **Team** | Team 9 (Frontend — Next.js Dashboard + UI) |
| **Owner** | Saurabh Kumar (lead), Manju Yadav |
| **Sprint** | Sprint 4 (Phase E — Integration & Testing) |
| **Branch** | `feature/E-4-nextjs-dashboard` (merge → `development` only) |
| **Depends on** | D-1 (FastAPI shell — `/pipelines` endpoint), D-15 (Unified Score) |
| **Blocks** | E-6 (real-time charts), E-10/E-11/E-12/E-13/E-14 (all dashboard sub-pages share this shell) |

## Story

As a **Retrieval Engineer / Agent Lead using AutoRAG Architect**,
I want **a dashboard at `/dashboard` that lists my RAG pipelines with live KPI cards, a sortable pipeline table, and a Human-in-the-Loop (HITL) approval queue — all wired to the real backend API**,
so that **I can see pipeline health, Unified Scores, and pending approvals at a glance and act on borderline (0.70–0.84) evaluations without digging through logs**.

## Scope Boundary (READ FIRST — prevents scope creep)

> ⚠️ The TASK_TRACKER one-liner ("Next.js dashboard (pipelines, metrics, HITL)") is broad. The **authoritative scope is the UI/UX Design System SOT §7 (Page — Dashboard E-4)**, which is narrower. Build ONLY what is listed under "In Scope". Everything in "Out of Scope" belongs to a *different* tracked story and a PR that includes it will be rejected at review.

**In Scope (E-4):**
1. `/dashboard/page.tsx` — the single dashboard page (KPI row + pipeline table + HITL queue).
2. Shared **layout shell**: `Sidebar`, `Header` (with backend health dot), root `app/layout.tsx` wiring.
3. **Design-system foundation** (currently missing — see Critical Gap #1): `tailwind.config.ts`, `postcss.config.js`, `app/globals.css` (with the mandatory `prefers-reduced-motion` block + color tokens), and `next/font` for Inter + JetBrains Mono.
4. **API client + types alignment** for the pipeline-list and HITL data this page consumes (`services/api-client.ts`, `types/index.ts`), reconciled to the frozen `API_SPEC.md`.
5. The dashboard components: `KPICard`, `PipelineTable`, `HITLApprovalQueue`, `PipelineStatusBadge`.
6. Vitest unit tests for each new component + a Playwright golden-path E2E for the dashboard.

**Out of Scope (do NOT build here):**
- ❌ The 9-agent node map / real-time execution charts (`components/charts/*`, `/dashboard/[id]`) → **E-6**.
- ❌ The 6-step configurator wizard (`/configurator`) → **E-5**.
- ❌ Auth pages (`/login`, `/signup`) → **E-9**.
- ❌ Retrieval (E-10), Evaluation page (E-11), Deployment page (E-12), Audit page (E-13), Settings (E-14). The Sidebar should *link* to these routes, but the pages themselves are other stories — leave existing stubs as-is.
- ❌ Light mode, billing, social login — explicit backlog per SOT §17.

## Acceptance Criteria

Derived from UI/UX Design System SOT §7 + §16 (Definition of Done) and Team 9 starter kit.

1. **Route exists**: `/dashboard` renders at `app/dashboard/page.tsx` using the page shell (Sidebar 260px + Header + `max-w-[1600px]` content container). [Source: UI_UX_DESIGN_SYSTEM §4 Page Shell, §7]
2. **KPI Row** — 4 `KPICard` components render: *Pipelines Active*, *Avg Unified Score*, *Evaluations Today*, *Pending HITL Approvals*. Values come from real API data (not hardcoded). [SOT §7 Layout]
3. **Pipeline Table** — sortable + filterable table listing pipelines with: name, status badge, Unified Score (color-coded), version, last-run time. Uses `PipelineTable` + `PipelineStatusBadge`. [SOT §7]
4. **Score color rules applied** exactly: `>= 0.85` green (`text-green-400 bg-green-900/30`), `0.70–0.84` yellow, `< 0.70` red, `faithfulness < 0.50` → `text-red-600` + "HARD BLOCK" label. [SOT §7 Score Color Rules]
5. **HITL Approval Queue** — collapsible panel listing runs awaiting approval (score 0.70–0.84, `approval_mode = hitl`) with Approve / Reject actions wired to `POST /api/v1/approve`. [SOT §7; API_SPEC #11]
6. **Live data, no full reload** — pipeline list + KPIs poll on an interval and update in place while any pipeline is `running`. [SOT §1 "Live feel"]
7. **All API calls go through `services/api-client.ts`** — zero raw `fetch` in components; every request carries an `X-Trace-ID` header (already implemented in api-client). [Starter Kit §9; Rule 35]
8. **Design system foundation working**: dark background `#030712`, Inter + JetBrains Mono loaded via `next/font`, `prefers-reduced-motion` guard present in `globals.css`. No inline styles (replaces current `app/layout.tsx` inline styling). [SOT §2–§5; Rule 25 §9]
9. `npm run typecheck` passes — **zero TypeScript errors, no `any` types**. [SOT §16; Rule 20]
10. `npm run lint` passes — zero ESLint errors. [SOT §16]
11. **Vitest** unit tests pass for `KPICard`, `PipelineTable`, `HITLApprovalQueue`, `PipelineStatusBadge`. [SOT §16]
12. **Playwright** E2E covers the dashboard golden path (load → see pipelines → expand HITL queue). [SOT §16]
13. **Responsive**: no horizontal scroll at 375px; sidebar collapses on mobile. [SOT §16]
14. **Accessibility**: WCAG AA contrast; loading + empty + error states handled explicitly (no bare spinner-only states). [SOT §1, §16; Rule 20]
15. Loading uses **skeletons, not spinners**; empty pipeline list shows a clear empty state. [Rule 25 §7]

## Tasks / Subtasks

- [ ] **Task 1 — Design-system foundation** (AC: 8) — *do this first; nothing renders correctly without it*
  - [ ] Add `tailwind.config.ts` with `darkMode: 'class'`, content globs for `app/**` + `components/**`, and the SOT color tokens (accent `#7C3AED`, bg `#030712`, card `#0F172A`, status colors).
  - [ ] Add `postcss.config.js` (tailwindcss + autoprefixer — both already in `package.json`).
  - [ ] Create `app/globals.css` with Tailwind directives + the mandatory `@media (prefers-reduced-motion: reduce)` block (verbatim from SOT §5).
  - [ ] Rewrite `app/layout.tsx`: remove inline styles, import `globals.css`, load Inter + JetBrains Mono via `next/font/google`, apply `className` (Tailwind) for the dark base. Keep the existing `metadata` export.
- [ ] **Task 2 — Reconcile API client + types to the frozen contract** (AC: 7) — *see Critical Gap #2*
  - [ ] In `types/index.ts`, align the `Pipeline` interface to `API_SPEC.md` Pipeline schema (`status: draft|active|deprecated|archived`, `version: string`, add `project_id`, `scoring_weights`, `approval_mode`). Keep a display-friendly `name` (resolve from project if backend doesn't return it — confirm with Team 10).
  - [ ] Fix `listPipelines` to use `?project_id=` (not `org_id`) and to unwrap `data.pipelines` from the paginated envelope `{ pipelines, total, limit, offset }`.
  - [ ] Fix `rollback()` path to the **canonical** `/api/v1/deploy/rollback` (frozen contract) — currently wrong (`/api/v1/rollback`).
  - [ ] Add `getPipeline(id)` (returns `{ pipeline, latest_run, version_count }`) and `approve(runId, decision, notes?)` → `POST /api/v1/approve` for the HITL queue.
  - [ ] Implement `usePipelines` hook: native `fetch` via `apiClient` + `useEffect` interval polling (5s while any pipeline `running`); return `{ pipelines, isLoading, error, refetch }`. Implement `useHealth` (poll `/health` every 30s).
- [ ] **Task 3 — Layout shell** (AC: 1)
  - [ ] Implement `components/layout/Sidebar.tsx` (260px, `bg-[#071124]`, nav links to all SOT routes with active-state purple accent, brand "AutoRAG Architect" bold orange `#F97316`, icons absolutely positioned per Rule 25 §8).
  - [ ] Implement `components/layout/Header.tsx` (pipeline selector + health dot from `useHealth` + user avatar placeholder).
- [ ] **Task 4 — Dashboard components** (AC: 2,3,4,5,15)
  - [ ] `components/dashboard/KPICard.tsx` — title, value, optional delta/icon.
  - [ ] `components/dashboard/PipelineStatusBadge.tsx` — status → color mapping.
  - [ ] `components/dashboard/PipelineTable.tsx` — sortable/filterable; Unified Score cell uses the exact score-color rules; skeleton + empty + error states.
  - [ ] `components/dashboard/HITLApprovalQueue.tsx` — collapsible; lists pending-approval runs; Approve/Reject call `apiClient.approve` then `refetch`.
- [ ] **Task 5 — Dashboard page** (AC: 1,2,3,5,6,14)
  - [ ] `app/dashboard/page.tsx` — compose shell + KPI row + table + HITL queue; derive KPI values from the pipeline list; wire polling.
  - [ ] Decide root behavior: make `app/page.tsx` redirect to `/dashboard` (it is currently a mislabeled "Settings" stub — see Critical Gap #3).
- [ ] **Task 6 — Tests** (AC: 11,12)
  - [ ] Vitest unit tests for all 4 dashboard components (render + score-color logic + HITL action callbacks).
  - [ ] Playwright golden-path E2E for `/dashboard` (mock the API or run against dev backend).
- [ ] **Task 7 — Verify DoD** (AC: 9,10,13)
  - [ ] `npm run typecheck` && `npm run lint` && `npm test` all green; manual check at 375px and 1440px.

## Dev Notes

### Current State of the Codebase (what you are modifying)

The frontend was scaffolded in Sprint 1 (`feature/nextjs-scaffold`) and the D-21/D-22 fixes (Team 10) added `X-Trace-ID` injection + page-docstring fixes. **Almost everything is a stub that `throw new Error("Not implemented")`** — your job is to implement the dashboard slice, not start from zero. Files you will touch and their current state:

| File | Current state | What E-4 does |
|------|--------------|---------------|
| `app/layout.tsx` | Inline-styled dark wrapper, no Tailwind, no fonts, no sidebar | Rewrite: Tailwind classes, `next/font`, import `globals.css` (preserve `metadata`) |
| `app/page.tsx` | **Mislabeled `SettingsPage` stub** ("Settings page is under implementation") | Redirect to `/dashboard` |
| `app/pipelines/page.tsx` | Also a mislabeled `SettingsPage` stub | Leave or redirect — pipeline list now lives in `/dashboard`; do not invest here |
| `services/api-client.ts` | Real fetch wrapper, X-Trace-ID present, but **endpoint/param/unwrap bugs** (see Gap #2) | Fix `rollback` path, `listPipelines` param+unwrap; add `getPipeline`, `approve` |
| `types/index.ts` | `Pipeline`/`ScoreResult` types **drift from frozen API_SPEC** | Align `Pipeline` to API_SPEC schema |
| `hooks/use-pipelines.ts` | Stub — throws | Implement with polling |
| `hooks/use-health.ts` | Stub — throws | Implement (30s poll of `/health`) |
| `components/pipeline/score-gauge.tsx`, `pipeline-card.tsx`, `components/agent/agent-status.tsx`, `components/layout/sidebar.tsx`, `topbar.tsx` | Stubs in **old kebab/lowercase naming** | See Gap #4 — the SOT mandates `components/dashboard/*` + PascalCase. Migrate logic; don't keep two parallel conventions. |

> A working dashboard requires the whole vertical slice (foundation → api-client → hook → components → page → tests) to be coherent — satisfying only the listed ACs while leaving Tailwind unwired or types misaligned will produce a page that compiles but renders unstyled or crashes on real data. You own end-to-end correctness.

### 🚨 Critical Gap #1 — Tailwind / design system is declared but NOT wired

`package.json` lists `tailwindcss`, `postcss`, `autoprefixer`, but there is **no `tailwind.config`, no `postcss.config`, no `globals.css`** in the repo, and `app/layout.tsx` uses inline styles. The entire SOT color/typography system is inert. **Task 1 must create these or every Tailwind class in this story is a no-op.** Use the exact tokens from SOT §2 (do NOT use `#6D4AFF` — superseded; the accent is `#7C3AED`).

### 🚨 Critical Gap #2 — `api-client.ts` contradicts the FROZEN API contract

`API_SPEC.md` is a **frozen contract (v1.0, Architecture-Review-gated)** and outranks the scaffold. Current mismatches to fix:

| Current (wrong) | Frozen contract (correct) | Source |
|-----------------|---------------------------|--------|
| `rollback()` → `POST /api/v1/rollback` | `POST /api/v1/deploy/rollback` (canonical, grouped w/ deploy) | API_SPEC #13; CLAUDE.md Frozen Contracts |
| `listPipelines` → `?org_id=` | `?project_id=` query param | API_SPEC `GET /pipelines` |
| `listPipelines` returns `Pipeline[]` directly | envelope `data` is `{ pipelines:[], total, limit, offset }` — unwrap `.pipelines` | API_SPEC `GET /pipelines` |
| `startEvaluation` → `POST /api/v1/evaluate` | `POST /api/v1/pipelines/{id}/evaluate` | API_SPEC #4 (not needed for E-4, but fix while here if low-risk) |
| `Pipeline.status: pending\|running\|ready\|failed`; `version: number` | `status: draft\|active\|deprecated\|archived`; `version: string` | API_SPEC Pipeline schema |

The `JobStatus` enum also differs: types use `pending|running|done|failed`; API_SPEC uses `queued|running|completed|failed|cancelled`. Align it. Do **not** change the response **envelope** shape (`{status,data,error,request_id}`) — that part is already correct.

### 🚨 Critical Gap #3 — root and pipelines pages are mislabeled "Settings" stubs

Both `app/page.tsx` and `app/pipelines/page.tsx` export `SettingsPage` and say "Settings page is under implementation" — leftover copy-paste. The SOT routes the dashboard at `/dashboard` and auth redirects there on login. Make `app/page.tsx` a redirect to `/dashboard`. Do not build a second pipeline list at `/pipelines`.

### 🚨 Critical Gap #4 — two competing component conventions

The scaffold uses `components/pipeline/score-gauge.tsx` (kebab) and `components/agent/`, `components/layout/sidebar.tsx` (lowercase). The **SOT §15 Component Folder Map is authoritative** and mandates `components/dashboard/{KPICard,PipelineTable,HITLApprovalQueue,PipelineStatusBadge}.tsx` and `components/layout/{Sidebar,Header,Navigation}.tsx` (PascalCase). Build E-4 in the SOT structure; port any useful logic out of the old stubs rather than leaving two parallel sets. Flag the old `score-gauge`/`agent-status` stubs as belonging to E-6/E-11 — leave them untouched if unsure, but do not import from both.

### ❓ Open Question — HITL queue data source (resolve with Team 10 before coding Task 4d)

There is **no dedicated "list pending approvals" endpoint** in `API_SPEC.md`. `PipelineStatus` has no `hitl_pending` value (the starter kit's `?status=hitl_pending` suggestion does not match the frozen contract). HITL state lives on the *run* via `ApprovalStatus = pending|approved|rejected` + `Pipeline.approval_mode = auto|hitl`.

**Interim approach for Sprint 4** (use unless Team 10 says otherwise): poll `GET /api/v1/pipelines`, then for HITL candidates fetch `GET /api/v1/pipelines/{id}` and surface runs where `latest_run.unified_score` ∈ [0.70, 0.84] **and** `approval_mode = hitl`. Approve/Reject via `POST /api/v1/approve` with `{ run_id, decision, notes }`. **Confirm with Team 10 (D-1 owner) whether a `/approvals` or `?approval_status=pending` filter will be added** — if so, prefer that over client-side derivation. Record the decision in Completion Notes.

### Data-fetching decision — no new dependency

The starter kit mentions "SWR or React Query", but neither is in `package.json`, and the project rule is **"avoid unnecessary dependencies"** (CLAUDE.md §6). E-4 only needs simple interval polling. **Default: implement polling with native `fetch` (via `apiClient`) + `useEffect`/`setInterval` inside `usePipelines`/`useHealth`.** Only add SWR if you hit real cache-coordination needs across pages — and if you do, justify it in the PR (it is lightweight and defensible, but it is still a new dep gate).

### Architecture & rule compliance (the dev MUST follow)

- **Rule 20 (Frontend Next.js)**: Server components by default; add `"use client"` only where state/effects/handlers are needed (the table, HITL queue, hooks are client; the page wrapper can stay server and compose client children). Components < 200 lines. Handle loading/error/empty explicitly.
- **Rule 25 (UI Design)**: dark-mode default; spacing on the Tailwind 4px scale only (`p-4`, `gap-6` — never arbitrary px); **no inline styles**; brand "AutoRAG Architect" must be **bold orange `text-orange-500`/`#F97316`**; sidebar icons absolutely positioned (flex gap breaks alignment — Rule 25 §8); Lucide React for icons (already a dependency).
- **Rule 35 (API Contracts)**: every call carries `X-Trace-ID` (api-client already injects `crypto.randomUUID()`); consume the standard envelope; never assume 200 == success without checking `status`.
- **Rule 70 (Security)**: only `NEXT_PUBLIC_*` env vars in the frontend. **Never** reference `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY`. `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`) and `NEXT_PUBLIC_SUPABASE_*` only.
- **Monorepo rule**: shared types live in `autorag-client/types/` — do not duplicate DTOs.

### Project Structure Notes

- Path alias: `@/*` → repo-root of `autorag-client` (`tsconfig.json`). Import as `@/services/api-client`, `@/types`, `@/components/dashboard/KPICard`.
- `next.config.ts` uses `output: "standalone"` (Docker). Do not change.
- **Variance from old scaffold routes**: existing `app/{pipelines,evaluate,experiments,audit-log}/page.tsx` predate the SOT, which renames them (`/evaluation`, `/audit`, etc.). E-4 introduces `/dashboard`; leave the old stub routes alone (their stories — E-11, E-13 — will supersede them). The Sidebar should link to the **SOT routes**, with not-yet-built routes acceptably 404/stub until their story lands.
- There is no `autorag-client/.env.example` in the repo yet (CLAUDE.md references one). If you need to document the 3 `NEXT_PUBLIC_*` vars, add `.env.example` (no real values) — but do not commit any `.env` with secrets.

### Testing Standards

- **Vitest** (`vitest` v4 + Testing Library, already in devDeps) for component units — run `npm test`. Test the score-color logic and HITL action callbacks specifically (highest bug-risk).
- **Playwright** for the golden-path E2E (Team 9 also owns F-7 full-flow smoke later). Mock the API or point at the dev backend; do not depend on production data.
- DoD also requires **Lighthouse > 90 on all 4 metrics** and the `prefers-reduced-motion` guard — verify before PR.

### References

- [Source: project-guides/AutoRAG_UI_UX_DESIGN_SYSTEM_v1_0.md#7-page--dashboard-e-4] — authoritative E-4 layout, components, score colors
- [Source: project-guides/AutoRAG_UI_UX_DESIGN_SYSTEM_v1_0.md#2-color-system & #16-definition-of-done] — tokens + DoD
- [Source: .claude/docs/API_SPEC.md] — frozen contract: `GET /pipelines`, `GET /pipelines/{id}`, `POST /approve` (#11), `POST /deploy/rollback` (#13)
- [Source: .claude/TASK_TRACKER.md:260] — E-4 row, deps D-1, D-15
- [Source: _bmad-output/planning-artifacts/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM9.md] — Team 9 setup, env vars, pre-PR gate
- [Source: .claude/rules/20-frontend-nextjs.md, 25-frontend-ui-design.md, 35-api-contracts.md, 70-security.md]
- [Source: .claude/specs/frontend.md] — frontend app spec (note: defers to the Design System SOT)

### Git Intelligence (recent frontend work to build on)

- `ff386c6 feat(cost-latency): implement E-15/F-11/F-12 backend + frontend cost tracking` — added `components/evaluation/CostLatencyPanel.tsx`; a working example of a real (non-stub) component + the api-client/types pattern. Mirror its conventions.
- `faecdac fix(audit): resolve D-20 D-21 D-22 ... Team 10 audit sweep` — added `X-Trace-ID` injection to `api-client.ts` (already present; don't re-add) and fixed page docstrings.
- `ff0e245 docs: fix ... Next.js 14→16` — the app targets **Next.js 16** (App Router), React 18. Don't introduce React 19 / Next 15 patterns.

## Dev Agent Record

### Agent Model Used

_TBD by dev-story_

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed — comprehensive developer guide created.

### File List
