# 🚀 Starter Kit — Team 9

**Team:** Team 9 | **Lead:** Saurabh Kumar | **Members:** Manju Yadav
**Phase:** E | **Sprint:** Sprint 4 (main work)
**Updated:** 18-Jun-2026 | **Prepared By:** Mahesh Kumar
**Dashboard:** `project_docs/7_Tasks/autorag-task-tracker.html` | **Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. [Team Overview](#1--team-overview)
2. [Quick Start](#2--quick-start)
3. [Team Ownership](#3--team-ownership)
4. [Sprint Tasks](#4-sprint-tasks)
5. [Dependencies](#5-dependencies)
6. [Architecture Overview](#6-architecture-overview)
7. [Rules & Governance](#7-rules--governance)
8. [Environment Setup](#8-environment-setup)
9. [Testing & PR Checklist](#9-testing--pr-checklist)
10. [Definition of Done](#10-definition-of-done)
11. [Common Mistakes](#11-common-mistakes)
12. [Escalation Matrix](#12-escalation-matrix)
13. [How to Raise a Pull Request](#13--how-to-raise-a-pull-request)
14. [MANDATORY — Before You Raise a PR](#14--mandatory--before-you-raise-a-pr)
15. [How to Update the Task Tracker](#15-how-to-update-the-task-tracker)
16. [Questions & Resources](#16-questions--resources)
17. [Master Checklist](#17--master-checklist)

---

# 1. 👨‍💻 Team Overview

## Team Members

| Name | Role | Responsibility |
|------|------|---------------|
| Saurabh Kumar | Lead | Next.js dashboard + Configurator |
| Manju Yadav | Engineer | Charts + metrics visualisation |

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Monitoring — Sprint 1–3 runs without Team 9 coding
Phase E  🔜 Sprint 4 — Team 9 Main Work
  E-4   🔜 Pipeline Dashboard
  E-5   🔜 Configurator Wizard
  E-6   🔜 Metrics Charts
Phase F  ⏳ Future
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Your Current Goal

```
Sprint 4 starts after Phase D backend is complete.

While waiting:
1. Read the API spec for the endpoints you'll call
2. Set up autorag-client dev environment
3. Design component breakdown for E-4, E-5, E-6
4. Confirm NEXT_PUBLIC_API_URL points to dev backend
```

### Read These Files First

```
.claude/docs/API_SPEC.md
.claude/rules/20-frontend-nextjs.md
.claude/rules/25-frontend-ui-design.md
.claude/specs/autorag-client.md
autorag-client/.env.example
```

### Your Important Folders

```
autorag-client/
├── app/
│   ├── dashboard/
│   │   └── page.tsx          ⭐ (E-4)
│   ├── configurator/
│   │   └── page.tsx          ⭐ (E-5)
│   └── metrics/
│       └── page.tsx          ⭐ (E-6)
├── components/
│   ├── pipeline/             ⭐ (E-4 cards)
│   ├── configurator/         ⭐ (E-5 wizard steps)
│   └── charts/               ⭐ (E-6 recharts)
├── services/
│   └── api-client.ts         ⭐ (already exists — extend, don't rewrite)
└── types/
    └── index.ts              ⭐ (shared types)
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
Next.js Dashboard pages (E-4)
Configurator Wizard UI (E-5)
Metrics Chart components (E-6)
All autorag-client frontend components
```

## You DO NOT OWN

```
❌ FastAPI backend routes
❌ GraphState
❌ LangGraph agents
❌ Evaluation logic
❌ api-client.ts base fetch (already exists — extend, don't rewrite)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## E-4 — Pipeline Dashboard

### Branch

```
feature/pipeline-dashboard
```

### Objective

Build the main pipeline listing page. Shows all pipelines for the organisation, their status, Unified Score, and last run time.

### API Endpoint

```
GET /api/v1/pipelines
→ returns list of pipelines with status + unified_score
```

### Component Breakdown

```
app/dashboard/page.tsx
  └── PipelineList (components/pipeline/PipelineList.tsx)
        └── PipelineCard (components/pipeline/PipelineCard.tsx)
              └── StatusBadge (components/ui/StatusBadge.tsx)
              └── ScoreGauge (components/ui/ScoreGauge.tsx)
```

### Score Colour Coding

```
>= 0.85   → green  (deploy eligible)
0.70–0.84 → amber  (HITL required)
< 0.70    → red    (retry)
```

### Acceptance Criteria

```
✓ Dashboard page at /dashboard (App Router)
✓ Server component fetches from /api/v1/pipelines
✓ Loading skeleton shown while fetching
✓ Empty state shown if no pipelines
✓ Score colour coding matches gates
✓ TypeScript: no `any` types
✓ Dark mode supported
✓ Mobile-first responsive
✓ npm run typecheck passes
✓ Vitest unit test for PipelineCard
```

---

## E-5 — Configurator Wizard

### Branch

```
feature/configurator-wizard
```

### Objective

Build the 6-step Configurator UI wizard (`/configurator`). Each step calls a dedicated API endpoint. The Configurator is NOT a LangGraph agent — it is a UI workflow.

### 6 Steps

```
Step 1  Upload Documents       POST /api/v1/configurator/upload
Step 2  Choose Chunk Strategy  POST /api/v1/configurator/chunk
Step 3  Embed                  POST /api/v1/configurator/embed
Step 4  Configure Retrieval    POST /api/v1/configurator/retrieve
Step 5  Evaluate               POST /api/v1/configurator/evaluate
Step 6  Deploy                 POST /api/v1/configurator/deploy
```

### Component Pattern

```
app/configurator/page.tsx
  └── ConfiguratorWizard
        ├── StepIndicator (shows step 1–6 + current)
        ├── Step1Upload
        ├── Step2Chunk
        ├── Step3Embed
        ├── Step4Retrieve
        ├── Step5Evaluate
        └── Step6Deploy
```

### Acceptance Criteria

```
✓ 6 steps rendered in order
✓ Cannot advance if current step fails (API error)
✓ Step indicator shows progress
✓ File upload works (Step 1)
✓ Loading spinner during API calls
✓ Error messages displayed per step
✓ TypeScript: no `any` types
✓ Dark mode supported
✓ npm run typecheck passes
```

---

## E-6 — Metrics Charts

### Branch

```
feature/metrics-charts
```

### Objective

Build charts showing Unified Score history, RAGAS metrics, and cost/latency over time for each pipeline run.

### Charts Required

```
Unified Score trend    → Line chart (over time)
RAGAS breakdown        → Bar chart (4 metrics per run)
Cost per query         → Area chart (trend)
Latency p95            → Line chart
```

### API Endpoint

```
GET /api/v1/eval/runs?pipeline_id=<id>
→ returns list of evaluation runs with all metrics
```

### Acceptance Criteria

```
✓ Charts page at /metrics
✓ Uses recharts library
✓ Unified Score chart shows deploy gate line at 0.85
✓ All 4 RAGAS metrics shown per run
✓ Cost + latency trends visible
✓ TypeScript: no `any` types
✓ Dark mode supported
✓ npm run typecheck passes
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE — API running |
| D-15 Unified Score | Team 2 | Sprint 3 | E-4 reads unified_score |
| D-16 RAGAS | Team 2 | Sprint 3 | E-6 displays RAGAS metrics |
| D-18 Deploy Gate | Team 10 | Sprint 3 | E-5 Step 6 calls deploy |

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
autorag-client (Next.js 16)

/dashboard    ← E-4 Pipeline list + score + status
/configurator ← E-5 6-step wizard
/metrics      ← E-6 Charts

        ↓ (server components fetch)

FastAPI /api/v1/*
  /pipelines
  /configurator/*
  /eval/runs
  /deploy
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

```
Rule 20  TypeScript everywhere — no `any`
Rule 20  Server components by default
Rule 20  Client components only when needed (useState, events)
Rule 25  Dark mode by default
Rule 25  Mobile-first responsive
Rule 25  Tailwind spacing scale (never arbitrary px values)
Rule 35  X-Trace-ID injected on all API calls (api-client.ts handles this)
```

### Brand Rule (Rule 25 — Mandatory)

```tsx
// All "AutoRAG" text uses orange-500
<span className="font-bold text-orange-500">AutoRAG</span>
```

### Never

```
❌ Hardcode API URLs in components (use NEXT_PUBLIC_API_URL)
❌ Use TypeScript `any`
❌ Mix API logic into visual components
❌ Duplicate api-client.ts fetch logic
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 8. Environment Setup

```bash
cd autorag-client
npm install
```

Required env vars (`autorag-client/.env.dev`):

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### Run Frontend

```bash
npm run dev
```

Open: http://localhost:3000

[↑ Back to top](#-table-of-contents)

---

# 9. Testing & PR Checklist

### Type Check

```bash
cd autorag-client && npm run typecheck
```

🟢 Expected: `Found 0 errors.`

### Lint

```bash
npm run lint
```

🟢 Expected: `✔ No ESLint warnings or errors`

### Tests

```bash
npm test
```

🟢 Expected: `X tests passed`

### Branch Rules

```
✅ feature/pipeline-dashboard   → development
✅ feature/configurator-wizard  → development
✅ feature/metrics-charts       → development

❌ Never PR to main
❌ Never PR to testing
```

### 🏁 One-Line Gate

```bash
cd autorag-client && npm run typecheck && npm run lint && npm test
```

[↑ Back to top](#-table-of-contents)

---

# 10. Definition of Done

```
✓ Dashboard lists pipelines with score + status
✓ Configurator wizard completes 6 steps
✓ Charts display Unified Score + RAGAS + cost
✓ TypeScript: no `any` — typecheck passes
✓ ESLint passes
✓ Vitest tests pass
✓ Dark mode verified
✓ Mobile layout verified
✓ PRs merged into development
✓ TASK_TRACKER.md updated to DONE
```

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Hardcoding API URL (use NEXT_PUBLIC_API_URL)
❌ TypeScript `any` types
❌ Forgetting loading + error + empty states
❌ Client component when server component suffices
❌ No dark mode on new components
❌ X-Trace-ID not propagated (already in api-client.ts — don't bypass it)
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Saurabh Kumar |
| API Contract | Mahesh Kumar |
| UI Design | Bhavesh Patel |
| Backend Endpoints | Team 10 (D-1 FastAPI) |
| Architecture | Mahesh Kumar |
| Production Issue | Mahesh + Bhavesh |

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## E-4 — Pipeline Dashboard

### Step 1 — Create your branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/pipeline-dashboard
```

### Step 2 — Work and commit incrementally

```bash
git add autorag-client/app/dashboard/ \
        autorag-client/components/pipeline/ \
        autorag-client/tests/

git commit -m "feat(ui): E-4 Pipeline dashboard

- PipelineList server component fetches /api/v1/pipelines
- PipelineCard with score colour coding (green/amber/red)
- StatusBadge + ScoreGauge components
- Loading skeleton + empty state
- Vitest unit test for PipelineCard
- Dark mode + mobile-first responsive"
```

### Step 3 — Push and open PR

```bash
git push origin feature/pipeline-dashboard
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `testing`**
- **Compare**: `feature/pipeline-dashboard`

### Step 4 — PR title and body

**Title**: `feat(ui): E-4 Pipeline dashboard`

**Body**:
```
## Summary
- Dashboard at /dashboard — server component, App Router
- PipelineCard shows unified_score with green/amber/red
- Loading skeleton + empty state for zero pipelines
- Vitest unit test for PipelineCard

## Task
Closes E-4 — feature/pipeline-dashboard

## Testing
- [ ] npm run typecheck — 0 errors
- [ ] npm run lint — no ESLint warnings
- [ ] npm test — Vitest passes
- [ ] Dark mode verified in browser
- [ ] Mobile layout verified (375px)

## Checklist
- [ ] Branch → development (not main/testing)
- [ ] No .env files in diff
- [ ] No `any` types
- [ ] TASK_TRACKER.md E-4 → DONE
```

### Step 5 — Request review

- Assign **Saurabh Kumar** as reviewer
- Tag **Mahesh Kumar** for sign-off
- Post in team channel: "E-4 PR raised — dashboard ready"

### Step 6 — After merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → E-4 to `DONE`.

---

## E-5 — Configurator Wizard

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/configurator-wizard
```

### Step 2 — Commit

```bash
git add autorag-client/app/configurator/ \
        autorag-client/components/configurator/

git commit -m "feat(ui): E-5 Configurator 6-step wizard

- ConfiguratorWizard with StepIndicator
- Step1Upload through Step6Deploy
- Cannot advance on API error per step
- Loading spinner + per-step error messages
- Dark mode + TypeScript strict"
```

### Step 3 — Push and PR

```bash
git push origin feature/configurator-wizard
```

**Title**: `feat(ui): E-5 Configurator 6-step wizard`

---

## E-6 — Metrics Charts

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/metrics-charts
```

### Step 2 — Install recharts and commit

```bash
npm install recharts
git add autorag-client/app/metrics/ \
        autorag-client/components/charts/ \
        autorag-client/package.json \
        autorag-client/package-lock.json

git commit -m "feat(ui): E-6 Metrics charts (Unified Score + RAGAS + cost)

- recharts: Unified Score line, RAGAS bar, cost area, latency line
- Score chart shows 0.85 deploy gate line
- All 4 RAGAS metrics per run
- Fetches from /api/v1/eval/runs?pipeline_id=<id>
- Dark mode + TypeScript strict"
```

### Step 3 — Push and PR

```bash
git push origin feature/metrics-charts
```

**Title**: `feat(ui): E-6 Metrics charts (Unified Score + RAGAS + cost + latency)`

**Step 5 — Reviewers**: Assign **Saurabh Kumar**, tag **Mahesh Kumar**.

**Step 6 — After merge**: Update TASK_TRACKER.md E-6 → DONE.

[↑ Back to top](#-table-of-contents)

---

# 14. ⚠️ MANDATORY — Before You Raise a PR

> CI will automatically block your merge if any of these fail.
> Run every step locally BEFORE raising a PR. No exceptions.

### ✅ Step 1 — Type Check

```bash
cd autorag-client
npm run typecheck
```

🟢 Expected: `Found 0 errors.`

### ✅ Step 2 — Lint

```bash
npm run lint
```

🟢 Expected: `✔ No ESLint warnings or errors`

### ✅ Step 3 — Tests

```bash
npm test
```

🟢 Expected: `X tests passed`

### ✅ Step 4 — Branch Rule

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` | PR → `main` |
| Branch: `feature/pipeline-dashboard` | PR → `testing` |
| No `any` types | Hardcode `NEXT_PUBLIC_API_URL` |

### 🏁 One-Line Final Gate

```bash
cd autorag-client && npm run typecheck && npm run lint && npm test
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

After each task merges into `development`:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Find the row for `E-4`, `E-5`, or `E-6`
3. Change status from `PENDING` → `DONE`
4. Commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): update E-4 status to DONE"
git push origin development
```

5. Post in team channel: "E-4 DONE ✅"

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| API endpoints | [`.claude/docs/API_SPEC.md`](../../.claude/docs/API_SPEC.md) |
| Frontend architecture rules | [`.claude/rules/20-frontend-nextjs.md`](../../.claude/rules/20-frontend-nextjs.md) |
| UI design system (colors, dark mode) | [`.claude/rules/25-frontend-ui-design.md`](../../.claude/rules/25-frontend-ui-design.md) |
| API contract + response format | [`.claude/rules/35-api-contracts.md`](../../.claude/rules/35-api-contracts.md) |
| Frontend spec (autorag-client) | [`.claude/specs/autorag-client.md`](../../.claude/specs/autorag-client.md) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Unified Score formula | [`.claude/rules/evaluator-standards.md`](../../.claude/rules/evaluator-standards.md) |
| Team blocker | Saurabh Kumar (lead) |
| API contract questions | Mahesh Kumar |
| UI/design questions | Bhavesh Patel |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick before clicking "Create PR".

### E-4 — Pipeline Dashboard

```
- [ ] Dashboard page at /dashboard (App Router, server component)
- [ ] Fetches from GET /api/v1/pipelines
- [ ] PipelineCard shows unified_score + status
- [ ] Score colour: green >= 0.85, amber 0.70–0.84, red < 0.70
- [ ] Loading skeleton while fetching
- [ ] Empty state when no pipelines
- [ ] TypeScript: no `any` types
- [ ] Dark mode supported
- [ ] Mobile-first responsive (375px tested)
- [ ] Vitest unit test for PipelineCard
- [ ] npm run typecheck — 0 errors
- [ ] npm run lint — no ESLint warnings
- [ ] npm test — all pass
- [ ] Branch → development
- [ ] No .env files in diff
- [ ] TASK_TRACKER.md E-4 → DONE
```

### E-5 — Configurator Wizard

```
- [ ] 6 steps rendered in order at /configurator
- [ ] StepIndicator shows current step
- [ ] Cannot advance if step API call fails
- [ ] File upload works (Step 1)
- [ ] Loading spinner during API calls
- [ ] Error messages displayed per step
- [ ] TypeScript: no `any` types
- [ ] Dark mode supported
- [ ] npm run typecheck — 0 errors
- [ ] npm run lint — no ESLint warnings
- [ ] npm test — all pass
- [ ] Branch → development
- [ ] TASK_TRACKER.md E-5 → DONE
```

### E-6 — Metrics Charts

```
- [ ] Charts page at /metrics
- [ ] recharts installed (not D3 or Chart.js)
- [ ] Unified Score line chart with 0.85 gate line
- [ ] RAGAS bar chart (4 metrics per run)
- [ ] Cost area chart trend
- [ ] Latency p95 line chart
- [ ] Fetches from GET /api/v1/eval/runs?pipeline_id=<id>
- [ ] TypeScript: no `any` types
- [ ] Dark mode supported
- [ ] npm run typecheck — 0 errors
- [ ] npm run lint — no ESLint warnings
- [ ] npm test — all pass
- [ ] Branch → development
- [ ] TASK_TRACKER.md E-6 → DONE
```

[↑ Back to top](#-table-of-contents)
