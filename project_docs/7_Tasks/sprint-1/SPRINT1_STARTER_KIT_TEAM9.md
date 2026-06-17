# Sprint 1 Starter Kit — Team 9 (Lead: Saurabh Kumar)

**Phase**: E — Sprint 4 (implementation) | Sprint 1 = setup + design | **Audit fixes (17-Jun-2026)**: D-21 🔴 AT RISK, D-22 PENDING
**Updated**: 17-Jun-2026 | **Prepared by**: Mahesh Kumar (Coord)
**Live Dashboard**: [autorag-task-tracker.html](../autorag-task-tracker.html) | **Execution Board**: [.claude/TASK_TRACKER.md](../../../.claude/TASK_TRACKER.md) | **Hub**: [7_Tasks/README.md](../README.md)

---

## 📋 Table of Contents

1. [Team Members](#1-team-members)
2. [What to Do Right Now](#2-what-to-do-right-now)
3. [Your Sprint 1 Tasks](#3-your-sprint-1-tasks)
4. [Sprint 4 Tasks (wire up real data)](#4-sprint-4-tasks-wire-up-real-data)
5. [Environment Setup](#5-environment-setup)
6. [Dependencies](#6-dependencies)
7. [Day-1 Checklist](#7-day-1-checklist)
8. [Key Files to Read First](#8-key-files-to-read-first)
9. [Architecture Notes](#9-architecture-notes)
10. [🚨 MANDATORY — Before You Raise a PR](#10--mandatory--before-you-raise-a-pr)
11. [How to Update the Task Tracker](#11-how-to-update-the-task-tracker)
12. [Questions?](#12-questions)

---

## 1. Team Members

| Name | Role | GitHub Handle |
|------|------|---------------|
| Saurabh Kumar | Lead — Next.js Dashboard + UI | @saurabh |
| Manju Yadav | Component development + E2E tests | @manju |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Start frontend scaffold immediately** — no blockers; create branch `feature/nextjs-scaffold` today
3. **Set up frontend env** — `cd autorag-client && npm install` + get `.env.dev` from Mahesh / Bhavesh
4. **Read the API contract** — `.claude/docs/API_SPEC.md` (14 endpoints your UI will consume in Sprint 4)
5. **Build reusable components now** — `ScoreGauge`, `AgentStatusMap`, `PipelineCard` with mock data — Sprint 4 just wires in real API calls

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 9's implementation tasks are in **Sprint 4** (E-4, E-5, E-6 — Next.js Dashboard, Configurator wizard, and real-time charts). During Sprint 1, your job is to:

1. Set up the frontend development environment fully
2. Scaffold the Next.js project structure and design system
3. Build reusable UI components so you are ready to wire up real data in Sprint 4

### Sprint 1 Deliverable — Frontend Scaffold + Component Library

**Branch**: `feature/nextjs-scaffold`

Build the foundation for the AutoRAG dashboard during Sprint 1 so Sprint 4 is implementation, not setup.

**What to build:**

**1. App Router structure:**
```
autorag-client/
├── app/
│   ├── layout.tsx              ← Root layout with sidebar + dark mode
│   ├── page.tsx                ← Dashboard home (pipeline list)
│   ├── pipelines/
│   │   ├── page.tsx            ← Pipeline list
│   │   └── [id]/page.tsx       ← Pipeline detail + metrics
│   ├── configurator/
│   │   └── page.tsx            ← 6-step pipeline configurator wizard
│   └── hitl/
│       └── page.tsx            ← Human-in-the-loop approval queue
├── components/
│   ├── ui/                     ← shadcn/ui base components
│   ├── pipeline-card.tsx       ← Pipeline status card
│   ├── score-gauge.tsx         ← Unified Score gauge (0.0–1.0)
│   ├── agent-trace.tsx         ← Real-time 9-agent execution map
│   └── metric-chart.tsx        ← Latency / cost / score charts
├── lib/
│   └── api-client.ts           ← Centralised API client (fetch wrapper)
└── types/
    └── pipeline.ts             ← TypeScript types matching API contracts
```

**2. Design system (Rule 25 — mandatory):**
- Dark mode by default (`darkMode: 'class'` in Tailwind)
- Primary accent: Purple `#7C3AED` (AI product — innovation)
- Background dark: `#0A0A0A`, Card: `#111111`, Border: `#1F1F1F`
- Typography: Inter (body) + Geist Mono (code/metrics)
- All spacing: Tailwind scale only (p-4, gap-6) — no arbitrary values

**3. Key components to build:**
- `ScoreGauge` — circular gauge showing Unified Score with colour zones:
  - Green `>= 0.85` (deploy eligible)
  - Amber `0.70–0.84` (HITL required)
  - Red `< 0.70` (retry loop)
- `AgentStatusMap` — 9-node grid showing each agent's current status
- `PipelineCard` — summary card: pipeline name, score, status badge, last run time
- `HITLApprovalCard` — shows score, metrics, approve/reject buttons

**Acceptance criteria:**
- [ ] App Router structure as above — all pages render (even if data is mocked)
- [ ] Dark mode working: `bg-gray-950 text-gray-100` base, purple accent
- [ ] `ScoreGauge` component renders with colour zones
- [ ] `AgentStatusMap` renders 9 agents in a grid with status indicators
- [ ] `PipelineCard` renders with score, status badge, and last-run time
- [ ] `lib/api-client.ts` centralised fetch wrapper — all components use this, no raw fetch calls
- [ ] `types/pipeline.ts` matches the API contract in `.claude/docs/API_SPEC.md`
- [ ] `npm run typecheck` passes — zero TypeScript errors
- [ ] `npm run lint` passes — zero ESLint errors
- [ ] Responsive: works on mobile (375px) and desktop (1280px)

[↑ Back to top](#-table-of-contents)

---

## 4. Sprint 4 Tasks (wire up real data)

| Task | Branch | Description | Depends on |
|------|--------|-------------|------------|
| E-4 | `feature/nextjs-dashboard` | Full Next.js 16 dashboard with real API data (pipelines, metrics, HITL) | D-1, D-15 |
| E-5 | `feature/configurator-wizard` | 6-step pipeline configurator wizard (`/configurator` route) | D-1 |
| E-6 | `feature/realtime-charts` | Real-time agent progress charts (LangGraph node status, score trends) | E-4 |

Also owns **F-7** (Sprint 5): End-to-end smoke tests via Playwright (all 14 endpoints).

[↑ Back to top](#-table-of-contents)

---

## 5. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh — all in `autorag-client/.env.dev`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   # Anon key only — safe for frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**NEVER put these in the frontend:**
- `SUPABASE_SERVICE_ROLE_KEY` — backend only
- `GEMINI_API_KEY` — backend only
- Any secret key — frontend env vars are public

**Install and run:**
```bash
cd autorag-client && npm install
npm run dev --workspace=autorag-client   # http://localhost:3000
npm run typecheck --workspace=autorag-client
npm run lint --workspace=autorag-client
```

**Add shadcn/ui components:**
```bash
cd autorag-client
npx shadcn@latest add button card badge dialog sheet tabs progress
```

[↑ Back to top](#-table-of-contents)

---

## 6. Dependencies

| Prerequisite | Owner | Status |
|---|---|---|
| D-1 FastAPI shell (for E-4 API wiring) | Team 10 | Sprint 1 |
| D-15 Unified Score (for score display) | Team 2 | Sprint 3 |
| D-7 LangGraph (for agent status stream) | Team 4 | Sprint 1 |

**During Sprint 1**: build with mock data. Sprint 4 replaces mocks with real API calls.

[↑ Back to top](#-table-of-contents)

---

## 7. Day-1 Checklist

- [ ] Get `autorag-client/.env.dev` from Mahesh / Bhavesh (or Team 3 after C-9b)
- [ ] Clone repo: `git checkout development`
- [ ] `cd autorag-client && npm install`
- [ ] `npm run dev --workspace=autorag-client` — confirm dashboard starts at `http://localhost:3000`
- [ ] Read `.claude/rules/20-frontend-nextjs.md` — Next.js architecture rules
- [ ] Read `.claude/rules/25-frontend-ui-design.md` — design system: colours, spacing, dark mode
- [ ] Read `.claude/docs/API_SPEC.md` — 14 endpoints your UI will consume
- [ ] Read `.claude/specs/autorag-client.md` — frontend app spec

[↑ Back to top](#-table-of-contents)

---

## 8. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/rules/20-frontend-nextjs.md` | App Router structure, server vs client components |
| `.claude/rules/25-frontend-ui-design.md` | Colours, spacing, dark mode, animation rules |
| `.claude/docs/API_SPEC.md` | 14 endpoints — defines what data you will display |
| `.claude/specs/autorag-client.md` | Full frontend app spec |
| `autorag-client/.env.example` | All required env vars |

[↑ Back to top](#-table-of-contents)

---

## 9. Architecture Notes

- **No secrets in the frontend** — only `NEXT_PUBLIC_*` variables
- **Server components by default** — use `"use client"` only when state/effects needed
- **Centralised API client** — all fetch calls go through `lib/api-client.ts`
- **TypeScript strict mode** — `no any`, all components fully typed
- Dashboard shows real-time agent status via LangGraph streaming (Sprint 4)
- HITL approval queue polls `/api/v1/pipelines?status=hitl_pending` (Sprint 4)
- Configurator is a 6-step wizard calling `/api/v1/configurator` (Sprint 4)

[↑ Back to top](#-table-of-contents)

---

## 10. 🚨 MANDATORY — Before You Raise a PR

> ⚠️ **CI will automatically block your merge if any of these fail.**
> Run every step locally BEFORE raising a PR. No exceptions.

---

### ✅ Step 1 — Lint Check
```bash
cd autorag-server
uv run ruff check app
```
🟢 **Expected:** `All checks passed!`
🔴 **If it fails:** Fix every ruff error before continuing. Do not suppress errors without understanding them.

---

### ✅ Step 2 — Run All Tests
```bash
uv run pytest tests/ -q
```
🟢 **Expected:** `X passed, 0 failed`
🔴 **If any test fails:** Fix your code. Do NOT raise a PR with failing tests.

---

### ✅ Step 3 — Type Check
```bash
uv run mypy app
```
🟢 **Expected:** `Success: no issues found`
🔴 **If it fails:** Add proper type annotations. Mypy errors = CI errors.

---

### ✅ Step 4 — Branch Rule *(non-negotiable)*

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` branch | PR → `main` |
| Branch name: `feature/your-task` | PR → `testing` |
| One task per branch | Mix multiple tasks in one branch |

---

### 🏁 One-Line Final Check
```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```
> 💡 **If CI turns 🔴 red after your PR** — do NOT ask leads to merge. Fix the issue, push to the same branch, CI re-runs automatically.

[↑ Back to top](#-table-of-contents)

---

## 11. How to Update the Task Tracker

File: `.claude/TASK_TRACKER.md`

Update E-4, E-5, E-6 status in Sprint 4 when complete. Branch: `development` only.

[↑ Back to top](#-table-of-contents)

---

## 12. Questions?

Slack / WhatsApp → **Saurabh Kumar** (team lead) or **Mahesh Kumar** (coord)
Frontend spec → `.claude/specs/autorag-client.md`
API contracts → `.claude/docs/API_SPEC.md`
Design system → `.claude/rules/25-frontend-ui-design.md`

[↑ Back to top](#-table-of-contents)

---

## 13. 🔴 Audit Fix Tasks — Added 17-Jun-2026

### D-21 — Fix Wrong Docstrings on 3 Frontend Page Files 🔴 AT RISK

**Branch**: `feature/frontend-fix-page-docstrings`
**Files**:
- `autorag-client/app/pipelines/page.tsx` (lines 1–4)
- `autorag-client/app/experiments/page.tsx` (lines 1–4)
- `autorag-client/app/audit-log/page.tsx` (lines 1–4)

**Issue**: All three files have a copy-paste error — they say `/** /settings — organization and platform settings. */`. This causes misleading documentation in the OpenAPI schema and confuses developers navigating the codebase.

**Fix**: Update each file's leading JSDoc comment to match its actual route:
- `pipelines/page.tsx` → `/** /pipelines — pipeline listing and management. */`
- `experiments/page.tsx` → `/** /experiments — experiment run history and comparison. */`
- `audit-log/page.tsx` → `/** /audit-log — immutable audit event log viewer. */`

### D-22 — Type `unknown` Params + Implement X-Trace-ID Header Injection

**Branch**: `feature/api-client-types-trace-id`
**File**: `autorag-client/services/api-client.ts` (lines 12, 18, 43)

**Issue 1** (line 18): `createPipeline(body: unknown)` — violates TypeScript strict mode. Define `CreatePipelineRequest` in `autorag-client/types/index.ts` and use it.

**Issue 2** (line 43): `pollJob` returns `result: unknown` — type the response schema against `JobStatusResponse` in `types/index.ts`.

**Issue 3** (line 12): `// TODO: inject X-Trace-ID` — Rule 35 mandates this header on all API calls. Generate a UUID v4 per request using `crypto.randomUUID()` and inject as `'X-Trace-ID'` header in the fetch wrapper.

---

## 14. ✅ Team 9 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### Sprint 1 — Frontend Scaffold + Component Library
- [ ] Next.js 16 project scaffolded under `autorag-client/`
- [ ] TypeScript strict mode enabled (`"strict": true` in `tsconfig.json`)
- [ ] Tailwind CSS configured with dark mode (`darkMode: 'class'`)
- [ ] `shadcn/ui` initialized + base components added (Button, Card, Input, Dialog, Sidebar)
- [ ] `ScoreGauge` component built (mock data, score 0–1 with colour zones)
- [ ] `AgentStatusMap` component built (9-node LangGraph flow visual)
- [ ] `PipelineCard` component built (pipeline name, score, status badge)
- [ ] `NEXT_PUBLIC_API_URL` from env var (never hardcoded)
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] `npm run lint` — zero ESLint errors
- [ ] Task scaffold marked DONE in `.claude/TASK_TRACKER.md`

### D-21 — Audit Fix: Wrong Page Docstrings
- [ ] `app/pipelines/page.tsx` docstring corrected to `/pipelines`
- [ ] `app/experiments/page.tsx` docstring corrected to `/experiments`
- [ ] `app/audit-log/page.tsx` docstring corrected to `/audit-log`
- [ ] `npm run typecheck` passes
- [ ] Task D-21 marked DONE in `.claude/TASK_TRACKER.md`

### D-22 — Audit Fix: Types + X-Trace-ID
- [ ] `CreatePipelineRequest` interface defined in `autorag-client/types/index.ts`
- [ ] `JobStatusResponse` interface defined in `autorag-client/types/index.ts`
- [ ] `createPipeline(body: CreatePipelineRequest)` — no more `unknown`
- [ ] `pollJob` return type is `Promise<JobStatusResponse>` — no more `unknown`
- [ ] `X-Trace-ID` header injected via `crypto.randomUUID()` in fetch wrapper
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] Task D-22 marked DONE in `.claude/TASK_TRACKER.md`

### Sprint 4 Tasks (E-4, E-5, E-6) — When Unlocked
- [ ] E-4: Dashboard pages wired to real API endpoints
- [ ] E-5: Configurator wizard (6 steps) functional end-to-end
- [ ] E-6: Real-time charts connected to WebSocket / SSE feed
- [ ] Playwright E2E tests for full 14-endpoint flow
- [ ] All tasks marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate (all tasks)
- [ ] `npm run lint` — zero ESLint errors
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] `npm test` — Vitest green
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No `.env` files or `SUPABASE_SERVICE_ROLE_KEY` in the diff

[↑ Back to top](#-table-of-contents)