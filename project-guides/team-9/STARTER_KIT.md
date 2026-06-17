# 🚀 Starter Kit — Team 9

**Team:** Team 9
**Lead:** Saurabh Kumar
**Members:** Manju Yadav

**Phase:** E
**Sprint:** Sprint 4 (main work)

**Updated:** 18-Jun-2026

**Prepared By:** Mahesh Kumar

**Dashboard:** `project_docs/7_Tasks/autorag-task-tracker.html`

**Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. Team Overview
2. Quick Start
3. Team Ownership
4. Sprint Tasks
5. Dependencies
6. Architecture Overview
7. Rules & Governance
8. Environment Setup
9. Testing & PR Checklist
10. Definition of Done
11. Common Mistakes
12. Escalation Matrix

---

# 1. 👨‍💻 Team Overview

## Team Members

| Name | Role | Responsibility |
|------|------|---------------|
| Saurabh Kumar | Lead | Next.js dashboard + Configurator |
| Manju Yadav | Engineer | Charts + metrics visualisation |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Monitoring — Sprint 1-3 runs without Team 9 coding
Phase E  🔜 Sprint 4 — Team 9 Main Work
  E-4   🔜 Pipeline Dashboard
  E-5   🔜 Configurator Wizard
  E-6   🔜 Metrics Charts
Phase F  ⏳ Future
```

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

---

### Read These Files First

```
.claude/docs/API_SPEC.md
.claude/rules/20-frontend-nextjs.md
.claude/rules/25-frontend-ui-design.md
.claude/specs/autorag-client.md
autorag-client/.env.example
```

---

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
│   └── api-client.ts         ⭐ (read — don't duplicate)
└── types/
    └── index.ts              ⭐ (shared types)
```

---

# 3. 🎯 Team Ownership

## You OWN

```
Next.js Dashboard pages (E-4)
Configurator Wizard UI (E-5)
Metrics Chart components (E-6)
All autorag-client frontend components
```

---

## You DO NOT OWN

```
❌ FastAPI backend routes
❌ GraphState
❌ LangGraph agents
❌ Evaluation logic
❌ api-client.ts base fetch (already exists — extend, don't rewrite)
```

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

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/pipeline-dashboard
3. Implement + test
4. cd autorag-client && npm run typecheck && npm test
5. git push origin feature/pipeline-dashboard
6. GitHub → New PR → base: development
7. Title: feat(ui): E-4 Pipeline dashboard
8. Reviewers: Saurabh Kumar, Mahesh Kumar
9. Labels: sprint-4, phase-e, frontend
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
        ├── StepIndicator (shows step 1-6 + current)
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
✓ Cannot advance if step fails (API error)
✓ Step indicator shows progress
✓ File upload works (Step 1)
✓ Loading spinner during API calls
✓ Error messages displayed per step
✓ TypeScript: no `any` types
✓ Dark mode supported
✓ npm run typecheck passes
```

### How to Raise a PR

```
1. git checkout -b feature/configurator-wizard
2. Implement wizard
3. npm run typecheck && npm test
4. git push origin feature/configurator-wizard
5. Title: feat(ui): E-5 Configurator 6-step wizard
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

### How to Raise a PR

```
1. git checkout -b feature/metrics-charts
2. npm install recharts
3. Implement charts
4. npm run typecheck && npm test
5. git push origin feature/metrics-charts
6. Title: feat(ui): E-6 Metrics charts (Unified Score + RAGAS + cost)
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE — API running |
| D-15 Unified Score | Team 2 | Sprint 3 | E-4 reads unified_score |
| D-16 RAGAS | Team 2 | Sprint 3 | E-6 displays RAGAS metrics |
| D-18 Deploy Gate | Team 10 | Sprint 3 | E-5 Step 6 calls deploy |

---

# 6. Architecture Overview

```
autorag-client (Next.js 16)

/dashboard    ← E-4 Pipeline list + status
/configurator ← E-5 6-step wizard
/metrics      ← E-6 Charts

            ↓ (server components fetch)

FastAPI /api/v1/*
  /pipelines
  /configurator/*
  /eval/runs
  /deploy
```

---

# 7. Rules & Governance

```
Rule 20  TypeScript everywhere — no `any`
Rule 20  Server components by default
Rule 20  Client components only when needed (useState, events)
Rule 25  Dark mode by default
Rule 25  Mobile-first responsive
Rule 25  Tailwind spacing scale (never arbitrary px values)
Rule 35  X-Trace-ID injected on all API calls (api-client.ts already does this)
```

### Brand Rule (Rule 25 — Mandatory)

```tsx
// All "AutoRAG" text uses orange-500
<span className="font-bold text-orange-500">AutoRAG</span>
```

### Never

```
❌ Hardcode API URLs in components
   (use NEXT_PUBLIC_API_URL env var)
❌ Use TypeScript `any`
❌ Mix API logic into visual components
❌ Duplicate api-client.ts fetch logic
❌ PR to main branch
```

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

---

# 9. Testing & PR Checklist

### Type Check

```bash
cd autorag-client && npm run typecheck
```

Expected: `Found 0 errors.`

---

### Lint

```bash
npm run lint
```

Expected: `✔ No ESLint warnings or errors`

---

### Tests

```bash
npm test
```

Expected: `X tests passed`

---

### Branch Rules

```
✅ feature/pipeline-dashboard   → development
✅ feature/configurator-wizard  → development
✅ feature/metrics-charts       → development

❌ Never PR to main
❌ Never PR to testing
```

### One-Line Gate

```bash
cd autorag-client && npm run typecheck && npm run lint && npm test
```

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
