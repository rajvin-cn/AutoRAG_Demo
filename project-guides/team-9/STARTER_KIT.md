# 🚀 Starter Kit — Team 9

**Team:** Team 9 | **Lead:** Saurabh Kumar | **Members:** Manju Yadav
**Phase:** E + F | **Sprint:** E-4 ✅, E-5 ✅, E-6 ✅, E-9 ✅, E-10 ✅, E-11 ✅, E-12 ✅, E-13 ✅, E-14 ✅, F-7 ✅, F-14 ✅, F-15 ✅, F-17 ✅, F-18 ✅, F-19 ✅, F-20 ✅, F-21 ✅ DONE — Phase E 100% + Sprint 6 COMPLETE (7/8); F-16 PENDING
**Updated:** 05-Jul-2026 (IST) | **Prepared By:** Mahesh Kumar
**Dashboard:** `project-guides/autorag-task-tracker.html` | **Task Tracker:** `.claude/TASK_TRACKER.md`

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
Phase D  ✅ Complete (D-21 ✅, D-22 ✅ — frontend docstring fixes, api-client trace-id)
Phase E  ✅ 17/17 COMPLETE
  E-4   ✅ DONE — Next.js Dashboard shell merged PR #7 (23-Jun-2026)
  E-5   ✅ DONE — Configurator Wizard (6-step UI) merged PR #8 (23-Jun-2026)
  E-6   ✅ DONE — Real-time agent progress charts — merged PR #15, 26-Jun-2026
  E-9   ✅ DONE — Authentication UI (Login / Signup / Forgot Password)
  E-10  ✅ DONE — Retrieval Explorer page — merged PR #32 (02-Jul-2026)
  E-11  ✅ DONE — Evaluation Dashboard — merged PR #34 (02-Jul-2026)
  E-12  ✅ DONE — Deployment Center — merged PR #37 (04-Jul-2026); BlueGreenBar, DeployActionButtons, DeploymentHistory, RollbackConfirmDialog
  E-13  ✅ DONE — Audit Logs page at /audit — merged (04-Jul-2026)
  E-14  ✅ DONE — Settings & Administration pages at /settings/* — merged (04-Jul-2026)
Phase F  Sprint 6 (F-14..F-21, Team 9 frontend workspaces) — 7/8 DONE ✅; F-16 PENDING
  F-14  ✅ DONE — Diagnoser UI (PR #41, 05-Jul-2026)
  F-15  ✅ DONE — Improver UI (PR #42, 05-Jul-2026)
  F-17  ✅ DONE — Documents UI (PR #38, 04-Jul-2026)
  F-18  ✅ DONE — Knowledge Base UI (PR #43, 05-Jul-2026)
  F-19  ✅ DONE — System Health UI (PR #44, 05-Jul-2026)
  F-20  ✅ DONE — Pipeline Version History UI (PR #45, 05-Jul-2026)
  F-21  ✅ DONE — Observer Dashboard UI (PR #46, 05-Jul-2026)
  F-16  🔄 PENDING — Experiments UI /experiments (next)
  F-10  ⏸ BACKLOG — VS Code Extension (not F-9 — F-9 is the Observer agent, owned by Team 1)
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Current Status

```
Phase E COMPLETE — all 9 frontend page tasks DONE:

Phase D:
  D-25  ✅ DONE — Next.js dashboard skeleton
  D-26  ✅ DONE — Pipeline management UI
  D-27  ✅ DONE — Real-time status UI

Phase E:
  E-4   ✅ DONE — Pipeline dashboard (PR #7, 23-Jun-2026)
  E-5   ✅ DONE — Configurator wizard 6-step (PR #8, 23-Jun-2026)
  E-6   ✅ DONE — Metrics charts (PR #15, 26-Jun-2026)
  E-9   ✅ DONE — Authentication UI (Login / Signup / Forgot Password)
  E-10  ✅ DONE — Retrieval Explorer (PR #32, 02-Jul-2026)
  E-11  ✅ DONE — Evaluation page UI — merged PR #34 (02-Jul-2026)
  E-12  ✅ DONE — Deployment Center — merged PR #37 (04-Jul-2026)
  E-13  ✅ DONE — Audit Logs page at /audit — merged (04-Jul-2026)
  E-14  ✅ DONE — Settings & Administration at /settings/* — merged (04-Jul-2026)

Phase F Sprint 6 — COMPLETE (7/8):
  F-14  ✅ DONE — Diagnoser UI (PR #41, 05-Jul-2026)
  F-15  ✅ DONE — Improver UI (PR #42, 05-Jul-2026)
  F-17  ✅ DONE — Documents UI (PR #38, 04-Jul-2026)
  F-18  ✅ DONE — Knowledge Base UI (PR #43, 05-Jul-2026)
  F-19  ✅ DONE — System Health UI (PR #44, 05-Jul-2026)
  F-20  ✅ DONE — Pipeline Version History UI (PR #45, 05-Jul-2026)
  F-21  ✅ DONE — Observer Dashboard UI (PR #46, 05-Jul-2026)
  F-16  🔄 PENDING — Experiments UI /experiments (Ch 30) — next task
  F-10  ⏸ BACKLOG — VS Code Extension
```

### Read These Files First

```
.claude/docs/API_SPEC.md
.claude/rules/20-frontend-nextjs.md
.claude/rules/25-frontend-ui-design.md
.claude/specs/frontend.md
autorag-client/.env.example
```

### Your Important Folders

```
autorag-client/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          ⭐ (E-9 ✅ — built)
│   │   ├── signup/page.tsx         ⭐ (E-9 ✅ — built)
│   │   └── forgot-password/page.tsx⭐ (E-9 ✅ — built)
│   ├── dashboard/
│   │   └── page.tsx                ⭐ (E-4 ✅ — built)
│   ├── configurator/
│   │   └── page.tsx                ⭐ (E-5 ✅ — built)
│   ├── metrics/
│   │   └── page.tsx                ⭐ (E-6 ✅ — built)
│   ├── retrieve/
│   │   └── page.tsx                ⭐ (E-10 ✅ DONE — PR #32)
│   ├── evaluation/
│   │   └── page.tsx                ⭐ (E-11 ✅ DONE — PR #34)
│   ├── deploy/
│   │   └── page.tsx                ⭐ (E-12 ✅ DONE — PR #37)
│   ├── audit/
│   │   └── page.tsx                ⭐ (E-13 ✅ DONE — merged 04-Jul-2026)
│   └── settings/
│       ├── layout.tsx              ⭐ (E-14 ✅ DONE — sub-nav)
│       ├── profile/page.tsx        ⭐ (E-14 ✅ DONE)
│       ├── organization/page.tsx   ⭐ (E-14 ✅ DONE)
│       ├── theme/page.tsx          ⭐ (E-14 ✅ DONE)
│       ├── notifications/page.tsx  ⭐ (E-14 ✅ DONE)
│       ├── api-keys/page.tsx       ⭐ (E-14 ✅ DONE)
│       └── members/page.tsx        ⭐ (E-14 ✅ DONE)
├── components/
│   ├── auth/                       ⭐ (E-9 ✅ AuthCard, LoginForm, SignupForm)
│   ├── pipeline/                   ⭐ (E-4 ✅ PipelineList, PipelineCard)
│   ├── configurator/               ⭐ (E-5 ✅ wizard steps)
│   ├── charts/                     ⭐ (E-6 ✅ recharts)
│   ├── retrieval/                  ⭐ (E-10 ✅ QueryInput, ChunkList)
│   ├── evaluation/                 ⭐ (E-11 ✅ UnifiedScoreGauge, RAGASMetrics)
│   ├── deployment/                 ⭐ (E-12 ✅ BlueGreenBar, DeployActionButtons, RollbackConfirmDialog)
│   ├── audit/                      ⭐ (E-13 ✅ FilterBar, AuditLogsTable)
│   └── settings/                   ⭐ (E-14 ✅ ProfileForm, APIKeysList)
├── services/
│   └── api-client.ts               ⭐ (extend with queryRetrieval, getObserve, listAuditLog)
└── types/
    └── index.ts                    ⭐ (QueryResult, ObserveResult, DeploymentRecord)
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
Next.js Dashboard pages (E-4 ✅)
Configurator Wizard UI (E-5 ✅)
Metrics Chart components (E-6 ✅)
Authentication UI — Login / Signup / Forgot Password (E-9 ✅)
Retrieval Explorer page /retrieve (E-10 ✅)
Evaluation Dashboard page /evaluation (E-11 ✅)
Deployment Control page /deploy (E-12 ✅ DONE — PR #37)
Audit Logs page /audit (E-13 ✅ DONE — merged 04-Jul-2026)
Settings pages /settings/* — 6 sub-pages (E-14 ✅ DONE — merged 04-Jul-2026)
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
feature/E-4-nextjs-dashboard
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

## E-5 ✅ — Configurator Wizard

### Branch

```
feature/E-5-configurator-wizard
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

## E-6 ✅ — Metrics Charts

### Branch

```
feature/E-6-realtime-charts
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

---

## E-9 ✅ — Authentication UI

### Branch

```
feature/E-9-auth-ui
```

### Objective

Build Login, Signup, and Forgot Password pages using Supabase Auth (email/password only). Social Login (OAuth) is explicitly **out of scope for Sprint 4** — backlog post-launch.

> **Critical**: This task gates all protected routes. The middleware auth guard blocks `/dashboard`, `/configurator`, `/retrieve`, `/evaluation`, `/deploy`, `/audit`, and `/settings` until E-9 ✅ merges. **Start this before any other pending E-task.**

### User Stories

| ID | As a | I want | So that |
|----|------|--------|---------|
| US-E9-1 | Retrieval Engineer | log in with my email and password | I can access my organisation's pipelines and evaluation runs securely |
| US-E9-2 | New team member | sign up with name, email, password, organisation, and role | I can join my team and start building RAG pipelines immediately |
| US-E9-3 | User who forgot my password | request a password reset link via email | I can regain access to my account without contacting an admin |
| US-E9-4 | Logged-in user | be automatically redirected to /dashboard after login | I can see my pipeline overview without extra navigation steps |
| US-E9-5 | User entering wrong credentials | see a clear, specific error message | I understand what went wrong (wrong password vs. no account) and how to fix it |

### Routes

```
app/(auth)/login/page.tsx           — Email + Password + Remember Me
app/(auth)/signup/page.tsx          — Name, Email, Password, Organisation, Role
app/(auth)/forgot-password/page.tsx — Email → Send Reset Link
app/(auth)/layout.tsx               — Auth layout: centered card, no sidebar
```

### Components

```
components/auth/
  ├── AuthCard.tsx              — Shared card wrapper (logo + "AutoRAG Architect" wordmark)
  ├── LoginForm.tsx             — Email, Password, Remember Me, Submit
  ├── SignupForm.tsx            — Name, Email, Password, Organisation, Role select
  └── ForgotPasswordForm.tsx   — Email, Send Reset Link, back to login link
```

### Design Specs (Design System §6)

```
Page background:   #030712  (full-height, no sidebar on auth pages)
Card:              bg-[#0F172A]  rounded-2xl  border border-[#1E293B]
Card max-width:    max-w-md  (centered: mx-auto)
Input bg:          #0D1629
Input border:      #1E293B  (focus: ring ring-[#4C1D95])
Button accent:     bg-[#7C3AED]  hover:bg-[#A78BFA]  (NOT #6D4AFF — Rule 25 SOT)
Text primary:      #F8FAFC
Text secondary:    #94A3B8

Wordmark (top of card):
  <span className="font-bold text-orange-500">AutoRAG</span> Architect
```

### Supabase Auth API

```typescript
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabase = createClientComponentClient()

// Login
const { data, error } = await supabase.auth.signInWithPassword({ email, password })

// Signup
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: { data: { full_name, organisation, role } },
})

// Forgot password
const { error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/auth/callback`,
})
```

### TypeScript Types (types/auth.ts)

```typescript
export interface LoginFormData {
  email: string
  password: string
  rememberMe: boolean
}

export interface SignupFormData {
  fullName: string
  email: string
  password: string
  organisation: string
  role: 'engineer' | 'lead' | 'viewer'
}

export interface ForgotPasswordFormData {
  email: string
}

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'account_not_found'
  | 'expired_link'
  | 'email_not_confirmed'
  | 'unknown'

export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials: 'Incorrect email or password.',
  account_not_found: 'No account found with this email.',
  expired_link: 'Reset link has expired. Please request a new one.',
  email_not_confirmed: 'Please confirm your email before logging in.',
  unknown: 'Something went wrong. Please try again.',
}
```

### Install (run once)

```bash
cd autorag-client
npm install @supabase/auth-helpers-nextjs @supabase/supabase-js
```

### Acceptance Criteria

```
✓ Login page at /(auth)/login — email/password + Remember Me
✓ Signup page at /(auth)/signup — Name, Email, Password, Organisation, Role
✓ Forgot password page at /(auth)/forgot-password — email → reset link
✓ Auth layout (no sidebar) at app/(auth)/layout.tsx
✓ AuthCard.tsx shared wrapper used on all 3 pages
✓ Supabase signInWithPassword wired to LoginForm
✓ Supabase signUp wired to SignupForm (org + role fields)
✓ Supabase resetPasswordForEmail wired to ForgotPasswordForm
✓ Error states: invalid_credentials, account_not_found, expired_link, email_not_confirmed
✓ Forgot password sends reset email via Supabase
✓ Redirect to /dashboard on successful login
✓ Redirect to /(auth)/login if unauthenticated user hits protected route
✓ No Social Login buttons anywhere — PR rejected if present (strict backlog)
✓ Accent button color: #7C3AED (not #6D4AFF — Rule 25 SOT)
✓ Background #030712, Card #0F172A, Input #0D1629, Focus ring #4C1D95
✓ TypeScript: zero `any` types
✓ types/auth.ts — LoginFormData, SignupFormData, AuthErrorCode defined
✓ prefers-reduced-motion guard on ALL CSS transitions and animations
✓ Mobile-first responsive — tested at min-width 375px
✓ Vitest: LoginForm valid state + invalid_credentials error state tests
```

---

## E-10 ✅ — Retrieval Page UI

### Branch

```
feature/E-10-retrieval-ui
```

### Objective

Build the Retrieval page showing the 4-stage retrieval pipeline for a given query: original query → rewritten query → retrieved chunks with scores → latency.

### Component Pattern

```
app/retrieve/page.tsx
  └── RetrievalPanel
        ├── QueryInput
        ├── RewrittenQueryDisplay
        ├── ChunkList (with similarity scores)
        └── LatencyBadge
```

### Acceptance Criteria

```
✓ Retrieval page at /retrieve
✓ Query input triggers GET /api/v1/retrieve
✓ Shows original + rewritten query side by side
✓ Chunks listed with source_uri, score, chunk_strategy
✓ Latency displayed per retrieval stage
✓ TypeScript: no `any` types
✓ Dark mode supported
```

---

## E-11 ✅ — Evaluation Page UI

### Branch

```
feature/E-11-evaluation-ui
```

### Objective

Build the Evaluation page showing Unified Score gauge, all RAGAS metrics, hallucination score, and evaluation history trend. Depends on D-15 (Unified Score) AND D-16 (RAGAS) both being complete.

### Component Pattern

```
app/evaluation/page.tsx
  └── EvaluationDashboard
        ├── UnifiedScoreGauge    (radial gauge — green ≥0.85 / amber 0.70–0.84 / red <0.70)
        ├── RAGASMetrics         (Faithfulness, Answer Relevance, Context Recall, Context Precision)
        ├── HallucinationScore   (pass/fail + confidence)
        └── EvalHistoryChart     (line chart over runs)
```

### Acceptance Criteria

```
✓ Evaluation page at /evaluation
✓ Unified Score gauge colour-coded to deployment gate thresholds
✓ Faithfulness < 0.5 shown as hard block (red critical badge)
✓ All 4 RAGAS metrics visible per run
✓ Hallucination score shown with pass/fail indicator
✓ TypeScript: no `any` types
✓ Dark mode supported
```

---

## E-12 ✅ — Deployment Page UI

### Branch

```
feature/E-12-deployment-ui
```

### Objective

Build the Deployment page with Blue/Green traffic split visualisation and Promote/Rollback/Pause/Stop controls. Wires to the Deployer agent API.

### Component Pattern

```
app/deploy/page.tsx
  └── DeploymentPanel
        ├── BlueGreenBar       (dual progress bars showing traffic %)
        ├── TrafficSplitControl (80/20 → 100/0 slider)
        ├── DeployActionButtons (Promote, Rollback, Pause, Stop)
        └── DeploymentHistory
```

### Acceptance Criteria

```
✓ Deployment page at /deploy
✓ Blue/Green bars show live traffic split
✓ Promote triggers POST /api/v1/deploy/promote
✓ Rollback triggers POST /api/v1/deploy/rollback
✓ Confirmation dialog before Rollback/Stop
✓ TypeScript: no `any` types
✓ Dark mode supported
```

---

## E-13 ✅ — Audit Logs UI

### Branch

```
feature/E-13-audit-logs-ui
```

### Objective

Build the Audit Logs page — a filterable, paginated table of all audit events with CSV export.

### Component Pattern

```
app/audit/page.tsx
  └── AuditLogsTable
        ├── FilterBar      (Event Type, Run ID)
        ├── LogsTable      (Timestamp, Event Type, Run ID, Trace ID, expandable payload)
        ├── Pagination
        └── ExportCSVButton
```

> Implemented 04-Jul-2026: the real `audit_log` table (models/audit_log.py) has no
> user/severity/pipeline/status columns, so those filters/columns from the original
> spec above were dropped in favor of Event Type + Run ID (the only server-supported
> filters) plus an expandable row showing the raw `payload` JSON.

### Acceptance Criteria

```
✓ Audit logs page at /audit
✓ Table fetches GET /api/v1/audit-log (singular — real route, not /audit-logs) with filter params
✓ Trace ID is monospace (JetBrains Mono) and copyable
✓ CSV export downloads the currently loaded page's results (no backend /audit/export endpoint exists)
✓ Pagination: 25 rows per page
✓ TypeScript: no `any` types
✓ Dark mode supported
```

---

## E-14 ✅ — Settings UI

### Branch

```
feature/E-14-settings-ui
```

### Objective

Build the Settings pages for Profile, Organisation, Theme, Notifications, API Keys, and Members. **Billing is explicitly excluded** — backlog post-launch.

### Pages

```
app/settings/
  ├── profile/page.tsx
  ├── organization/page.tsx
  ├── theme/page.tsx
  ├── notifications/page.tsx
  ├── api-keys/page.tsx
  └── members/page.tsx
```

### Acceptance Criteria

```
✓ Settings nav at /settings with 6 sub-pages (NO Billing page)
✓ API Keys page: show masked key + copy + revoke
✓ Theme toggle: dark/light (persisted to localStorage)
✓ Members list with role badges
✓ TypeScript: no `any` types
✓ Dark mode supported
```

[↑ Back to top](#-table-of-contents)

---

## ⚠️ Governance Notes for All E-9 ✅ to E-14 ✅ Tasks

### 1. Branch Naming (MANDATORY)

All branches MUST follow `feature/[TASK-ID]-*` convention:

```
✅ feature/E-9-auth-ui
✅ feature/E-10-retrieval-ui
❌ feature/auth-ui           ← rejected at PR review
❌ feature/login-page        ← rejected at PR review
```

### 2. Accent Color Standard (Rule 25)

Use `#7C3AED` (Rule 25 SOT) as the accent purple — NOT `#6D4AFF`.

```css
/* ✅ Correct */
--color-accent: #7C3AED;

/* ❌ Wrong — do not use */
--color-accent: #6D4AFF;
```

### 3. Definition of Done (Corrected)

Storybook is NOT in the approved stack. Use these instead:

```
✓ Vitest unit tests       (replaces Storybook stories)
✓ Playwright E2E tests    (critical user flows)
✓ npm run typecheck       (zero TS errors)
✓ make lint               (zero ESLint errors)
✓ Lighthouse > 90         (all 4 metrics)
✓ prefers-reduced-motion  (required on ALL CSS animations/transitions)
✓ Mobile responsive       (375px breakpoint minimum)
✓ Dark mode               (default — no light-only components)
```

### 4. Animations Safety Rule

Every CSS animation and transition MUST respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

Failure to include this will block Lighthouse accessibility score and cause PR rejection.

### 5. Completed in Phase F

```
✅ F-8  Dashboard production hardening — DONE
✅ F-17 ✅ Documentation UI (/documents) — DONE (PR #38, 04-Jul-2026)

Note: F-9 Observer Agent is owned by Team 1 (DONE).
      F-10 VS Code Extension is BACKLOG (not Team 9 scope).

Permanently excluded from scope:
❌ Social Login (Google / Microsoft / GitHub OAuth)
❌ Billing page
```

---

## Phase F Sprint 6 — Advanced Frontend Workspaces

> **Source**: Frontend Engineering Handbook v2.0 — Chapters 27–34
> **Sprint 6 tasks**: F-14 ✅ through F-21 ✅ — all owned by Team 9

### Sprint 6 Task Overview

| Task | Route | Handbook Chapter | Status |
|------|-------|-----------------|--------|
| F-14 ✅ | `/diagnose` | Ch 28 — Diagnoser Workspace | ✅ DONE (PR #41, 05-Jul-2026) |
| F-15 ✅ | `/improve` | Ch 29 — Improver Workspace | ✅ DONE (PR #42, 05-Jul-2026) |
| F-16 | `/experiments` | Ch 30 — Experiments | 🔄 PENDING |
| F-17 ✅ | `/documents` | Ch 31 — Documents Management | ✅ DONE (PR #38, 04-Jul-2026) |
| F-18 ✅ | `/knowledge` | Ch 32 — Knowledge Base | ✅ DONE (PR #43, 05-Jul-2026) |
| F-19 ✅ | `/health` | Ch 33 — System Health Dashboard | ✅ DONE (PR #44, 05-Jul-2026) |
| F-20 ✅ | `/pipelines/[id]/history` | Ch 34 — Pipeline Version History | ✅ DONE (PR #45, 05-Jul-2026) |
| F-21 ✅ | `/observe` | Ch 27 — Observer Dashboard | ✅ DONE (PR #46, 05-Jul-2026) |

### Sprint 6 New Routes (add to sidebar nav)

```
app/
  diagnose/page.tsx
  improve/page.tsx
  experiments/page.tsx
  documents/page.tsx           ← F-17 ✅ DONE
  knowledge/page.tsx
  health/page.tsx
  pipelines/[id]/history/page.tsx
  observe/page.tsx             ← F-21 ✅ (new)
```

### Sprint 6 New Components (complete — from handbook component hierarchies)

```
components/
  diagnoser/                                   # Ch 28.11 Component Hierarchy
    FailureSummary.tsx                         # top-level counts + category breakdown
    FailureTimeline.tsx                        # first occurrence, freq, severity, recovery, resolution; filter by pipeline/date/type
    RootCauseChart.tsx                         # distribution chart of failure types
    RootCausePanel.tsx                         # failure type, confidence, stage, recommendation
    RecommendationList.tsx                     # list with confidence + estimated impact per rec
    EvidenceViewer.tsx                         # correlated evidence for selected failure
    SimilarFailures.tsx                        # historical pattern matching panel

  improver/                                    # Ch 29.14 Component Hierarchy
    CurrentConfiguration.tsx                   # pipeline version, embedding, retriever, chunk size/overlap, prompt, unified score, latency
    RecommendationCards.tsx                    # per-change: reason, confidence, expected impact
    VariantGenerator.tsx                       # generate A/B/C variants, each with unique version ID
    ComparisonTable.tsx                        # current vs candidate: embeddings/retrieval/prompt/cost/latency/score
    PredictionCharts.tsx                       # predicted unified score, latency, faithfulness, recall, cost (Recharts)
    OptimizationHistory.tsx                    # variant ID, generated by, date, predicted score, eval result, deployment status
    EvaluationQueue.tsx                        # queue status — variant CANNOT deploy directly, must go to eval

  experiments/                                 # Ch 30.13 Component Hierarchy
    SummaryCards.tsx                           # total / active / completed / best unified score / avg latency
    ExperimentTable.tsx                        # ID, pipeline, version, status, score, latency, cost, created by, date
    ComparisonView.tsx                         # side-by-side: score/latency/faithfulness/recall/precision/cost
    MetricsCharts.tsx                          # score trends, cost trends, latency trends, success rate (Recharts)
    ExperimentTimeline.tsx                     # Created→Running→Completed→Evaluated→Approved→Archived lifecycle
    PromotionPanel.tsx                         # promote to evaluation → deployment candidate

  documents/                                   # Ch 31.15 Component Hierarchy
    SummaryCards.tsx                           # total docs / by status counts
    UploadPanel.tsx                            # drag-drop + click, multi-file, cancel, retry; validate type/size/duplicate
    SearchFilters.tsx                          # search by name/tags/category/owner/pipeline; filter by type/status/date/language/size
    DocumentsTable.tsx                         # name, type, size, uploaded by, date, status badge, chunk count, pipeline; actions: view/download/reprocess/archive/delete
    PreviewPanel.tsx                           # first page preview, zoom, search, highlight; word count, token count, language, summary
    MetadataDrawer.tsx                         # ID, owner, tags, categories, source, upload time, last modified, version
    ProcessingStatus.tsx                       # Uploaded→Validating→Chunking→Embedding→Indexed→Failed→Archived pipeline with timestamps
    BulkOperations.tsx                         # delete/archive/reprocess/assign tags/assign pipeline/export metadata

  knowledge/                                   # Ch 32.18 Component Hierarchy
    SummaryCards.tsx                           # total docs, chunks, indexed, embeddings, collections, storage, avg chunk size, retrieval readiness
    CollectionSelector.tsx                     # top-level collection picker
    CollectionsTable.tsx                       # name, docs, chunks, embedding model, last indexed, status; actions: view/edit/reindex/archive/delete
    SemanticSearch.tsx                         # natural language + metadata filters; results: chunk, similarity score, source, collection, preview
    ChunkExplorer.tsx                          # chunk ID, source doc, collection, token count, size, embedding status, retrieval count; actions: preview/copy/view metadata/view source
    MetadataInspector.tsx                      # general + technical + processing info (chunk strategy, processing time, index status)
    EmbeddingViewer.tsx                        # provider, model, dimensions (768), batch size, generated date, status
    StorageDashboard.tsx                       # total/vector/metadata storage, growth trend, compression ratio, distribution charts
    IndexHealth.tsx                            # indexed/failed/pending counts, avg retrieval time, last update, health status badge
    SimilarDocuments.tsx                       # semantically related docs with similarity score, collection, matching chunks, topics

  health/                                      # Ch 33.18 Component Hierarchy
    PlatformOverview.tsx                       # overall health status (Healthy/Warning/Critical), version, environment, availability, uptime, active users, active pipelines
    HealthSummaryCards.tsx                     # SLA, uptime %, active alerts count
    InfrastructurePanel.tsx                    # ECS cluster, containers, CPU %, memory %, disk, network, load balancer; with threshold + trend
    AIProviderHealth.tsx                       # per-provider card: Gemini/KiMi; status, response time, error rate, requests, rate limits
    RetrievalHealth.tsx                        # LangGraph, Query Rewriter, Hybrid Search, BM25, Vector Search, Reranker, Compressor; latency/throughput/success/failure
    DatabaseHealth.tsx                         # PostgreSQL/Supabase/pgVector/Storage/Redis; connections, storage, slow queries
    APIHealthTable.tsx                         # per-endpoint: availability, response time, error rate, RPM, last failure; searchable/filterable
    ResourceDashboard.tsx                      # CPU/Memory/Disk/Network/Token Usage/Monthly Cost — line + area charts (Recharts)
    IncidentCenter.tsx                         # active incidents table: ID, severity, service, started, duration, status, owner; actions: view/assign/acknowledge/resolve
    DependencyMap.tsx                          # service dependency visualization (Frontend→FastAPI→LangGraph→Retriever→Supabase→LLM); colour by health
    EventTimeline.tsx                          # deployments, failures, recoveries, scaling events; filter/zoom/drill-down

  pipeline-history/                            # Ch 34.16 Component Hierarchy
    VersionTimeline.tsx                        # visual evolution: v1.0→v1.1→v2.0 with author, date, status, unified score per node
    VersionTable.tsx                           # inventory: version, created by, date, environment, score, deploy status, eval status, notes; sort/filter/search/pagination
    VersionComparison.tsx                      # select 2 versions → diff: pipeline/knowledge/retrieval/generation/evaluation fields; highlight only changed
    ChangeLog.tsx                              # modified component, prev value, new value, changed by, timestamp, reason, source (Manual/AI Improver/Deployment/Rollback/Wizard)
    EvaluationHistory.tsx                      # per-version: eval date, unified score, faithfulness, precision, recall, latency, cost, result
    DeploymentHistory.tsx                      # per-version: environment, deploy date, status, duration, approved by, rollback status
    RestoreDialog.tsx                          # select version → review diff → validate → CREATES NEW VERSION (never overwrites history)
    ImprovementHistory.tsx                     # AI-generated improvements: ID, root cause, suggested changes, confidence, eval result, promotion status; links to Diagnoser/Improver/Experiments
    AuditTrail.tsx                             # every version: creator, reviewer, deployment, rollback, evaluation, approval — linked to Audit Logs module
```

---

## F-14 ✅ — Diagnoser Workspace

### Branch

```
feature/F-14-diagnoser-ui
```

### Objective

Build the Diagnoser Workspace at `/diagnose` — shows failure classification (F-01..F-05), root cause analysis from the Diagnoser agent, recommended corrective actions, and correlation between metrics and failure types.

**Handbook reference**: Chapter 28 — Diagnoser Workspace

> Implemented 04-Jul-2026: `app/routes/diagnose.py` is an unregistered `POST` stub that
> raises `NotImplementedError` — none of the `GET /api/v1/diagnoser/*` endpoints below
> exist, and the Frozen `API_SPEC.md` §7 documents yet a third (async job-queue) shape
> for `POST /diagnose`. Per user decision, this was built against the real, already-working
> `apiClient.getScore(runId)` (`GET /api/v1/score/{run_id}`), whose `failure_taxonomy: string[]`
> field is the actual persisted Diagnoser/Evaluator output. The real taxonomy is 5 codes
> (F-01 Retrieval Miss, F-02 Context Overflow, F-03 Hallucination, F-04 Answer Incomplete,
> F-05 Latency Spike — `autorag-server/app/graph/nodes/diagnoser.py`), not the 8-category
> list below, which has no backing implementation. `FailureTimeline` and `SimilarFailures`
> were dropped (no endpoint returns run history or cross-pipeline data), `RootCauseChart`
> became a single-run breakdown, and `RecommendationList` shows one real remediation string
> per code (transcribed from the backend's own rule-based logic) instead of fabricated
> per-item confidence/impact scores.

### Acceptance Criteria (from Ch 28.17)

```
✓ /diagnose route renders inside AppShell
✓ Pipeline selector loads active pipelines
✓ FailureSummary — counts by failure category (8 types: Retrieval/Chunking/Embedding/Reranking/Prompt/Hallucination/Deployment/Infrastructure)
✓ RootCauseChart — distribution chart of failure type breakdown
✓ FailureTimeline — first occurrence, frequency, severity, recovery, resolution; filter by pipeline/date/failure type
✓ RootCausePanel — failure type, confidence, pipeline, stage, recommendation
✓ RecommendationList — each with confidence + estimated impact (e.g. "Increase chunk overlap", "Enable hybrid retrieval")
✓ EvidenceViewer — correlated evidence for selected failure
✓ SimilarFailures — historical pattern matching against previous incidents and similar pipelines
✓ "Send to Improver" CTA — navigates to /improve with pipeline_id
✓ Skeleton loading for charts and timeline
✓ Error states: "Unable to analyze failure", "Root cause unavailable", "Recommendation service unavailable"
✓ TypeScript: zero `any` types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

### API calls

```typescript
// Aspirational — none of these routes exist (see note above). Actually used:
// GET /api/v1/score/{run_id}  (apiClient.getScore — real, already used by E-12 ✅)
//
// GET /api/v1/diagnoser/failures?pipeline_id=
// GET /api/v1/diagnoser/root-cause?pipeline_id=
// GET /api/v1/diagnoser/recommendations?pipeline_id=
// GET /api/v1/diagnoser/history?pipeline_id=
// GET /api/v1/diagnoser/evidence?failure_id=
apiClient.getDiagnoserFailures(pipelineId: string): Promise<DiagnoserFailure[]>
apiClient.getDiagnoserRootCause(pipelineId: string): Promise<RootCause>
apiClient.getDiagnoserRecommendations(pipelineId: string): Promise<Recommendation[]>
```

---

## F-15 ✅ — Improver Workspace

### Branch

```
feature/F-15-improver-ui
```

### Objective

Build the Improver Workspace at `/improve` — shows AI-generated pipeline variant configs, predicted score improvements, side-by-side parameter comparison, and approve/reject controls.

**Handbook reference**: Chapter 29 — Improver Workspace

### Acceptance Criteria (from Ch 29.20)

```
✓ /improve route renders inside AppShell
✓ Pipeline selector loads active pipelines
✓ CurrentConfiguration panel — pipeline version, embedding model, retriever, chunk size, chunk overlap, prompt template, unified score, latency
✓ RecommendationCards — each shows reason, confidence, expected impact (e.g. "Enable Hybrid Search", "Change Embedding Model")
✓ VariantGenerator — generates multiple variants (A/B/C), each with unique version identifier
✓ ComparisonTable — current vs candidate: embeddings, retrieval, prompt, eval threshold, cost, latency, unified score prediction; ONLY changed fields highlighted
✓ PredictionCharts — predicted unified score, latency, faithfulness, context precision, recall, cost, token usage (Recharts bar/radar chart)
✓ OptimizationHistory — variant ID, generated by, date, predicted score, eval result, deployment status; filter + sort
✓ EvaluationQueue — queue entry visible after approve; Improver CANNOT deploy directly — every variant must enter Evaluation Dashboard first
✓ Approve button → POST /api/v1/improver/evaluate; Reject button → remove from view (no API call)
✓ Error states: "Variant Generation Failed", "Prediction Unavailable", "Evaluation Queue Failed" with retry actions
✓ TypeScript: zero `any` types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

---

## F-16 — Experiments

### Branch

```
feature/F-16-experiments-ui
```

### Objective

Build the Experiments module at `/experiments` — MLflow-backed experiment list, compare runs by score/latency/cost, and promote winning experiments to evaluation.

**Handbook reference**: Chapter 30 — Experiments

### Acceptance Criteria (from Ch 30.19)

```
✓ /experiments route renders inside AppShell
✓ SummaryCards — total experiments, active, completed, best unified score, average latency
✓ ExperimentTable — columns: ID, pipeline, version, status, unified score, latency, cost, created by, date; sortable + filterable
✓ Row selection (checkboxes) — select 2 to compare
✓ ComparisonView — side-by-side: unified score, latency, faithfulness, recall, precision, cost, deployment status
✓ MetricsCharts — score trends, cost trends, latency trends, success rate, experiment frequency (Recharts)
✓ ExperimentTimeline — lifecycle per experiment: Created→Running→Completed→Evaluated→Approved→Archived
✓ PromotionPanel — promote successful experiment → evaluation → deployment candidate (workflow enforced)
✓ Status badge per experiment: running / completed / failed / archived
✓ Error states: "Experiment Not Found", "Comparison Failed", "MLflow Unavailable"
✓ TypeScript: zero `any` types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

### API calls

```typescript
// GET /api/v1/experiments?pipeline_id=&limit=&offset=
// GET /api/v1/experiments/{id}
// POST /api/v1/experiments/compare (body: { ids: [id_a, id_b] })
// POST /api/v1/experiments/promote (body: { id })
// GET /api/v1/mlflow/runs?pipeline_id=
apiClient.listExperiments(params): Promise<ExperimentRun[]>
apiClient.compareExperiments(ids: string[]): Promise<ExperimentComparison>
apiClient.promoteExperiment(id: string): Promise<void>
```

---

## F-17 ✅ — Documents Management

### Branch

```
feature/F-17-documents-ui
```

### Objective

Build the Documents Management module at `/documents` — upload, list, reprocess, and archive knowledge source documents used by RAG pipelines.

**Handbook reference**: Chapter 31 — Documents Management

### Acceptance Criteria (from Ch 31.21)

```
✓ /documents route renders inside AppShell
✓ SummaryCards — total docs, counts by status (uploaded/processing/indexed/failed)
✓ UploadPanel — drag-drop + click; multi-file; cancel + retry per file; validate: file type (PDF/DOCX/TXT/MD/HTML/CSV), size, duplicate detection
✓ SearchFilters — search by name/tags/category/owner/pipeline; filter by type/status/upload date/language/size
✓ DocumentsTable — columns: name, type, size, uploaded by, date, status badge, chunk count, pipeline; actions: view/download/reprocess/archive/delete
✓ PreviewPanel — first page preview, zoom, search, highlight; word count, token count, language, summary
✓ MetadataDrawer — document ID, owner, tags, categories, source, upload time, last modified, version
✓ ProcessingStatus — shows full pipeline: Uploaded→Validating→Chunking→Embedding→Indexed→Failed→Archived with timestamps
✓ BulkOperations — delete/archive/reprocess/assign tags/assign pipeline/export metadata (with row selection)
✓ Error states: "Upload Failed", "Invalid File", "Processing Failed", "Preview Unavailable"
✓ TypeScript: zero `any` types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

### API calls

```typescript
// POST /api/v1/documents/upload (multipart/form-data)
// GET /api/v1/documents?pipeline_id=&status=&limit=&offset=
// GET /api/v1/documents/{id}
// PUT /api/v1/documents/{id}
// DELETE /api/v1/documents/{id}
// POST /api/v1/documents/reprocess (body: { ids: string[] })
apiClient.uploadDocuments(files: File[], pipelineId: string): Promise<IngestResult>
apiClient.listDocuments(params): Promise<Document[]>
apiClient.reprocessDocuments(ids: string[]): Promise<void>
```

---

## F-18 ✅ — Knowledge Base

### Branch

```
feature/F-18-knowledge-base-ui
```

### Objective

Build the Knowledge Base module at `/knowledge` — browse indexed chunks, run semantic search tests, inspect embeddings, and monitor vector collection health.

**Handbook reference**: Chapter 32 — Knowledge Base

### Acceptance Criteria (from Ch 32.28)

```
✓ /knowledge route renders inside AppShell
✓ SummaryCards — total docs, total chunks, indexed chunks, embeddings count, collections, storage used, avg chunk size, retrieval readiness %
✓ CollectionsTable — name, docs, chunks, embedding model, last indexed, status; actions: view/edit/reindex/archive/delete; create/rename/merge/reindex via toolbar
✓ SemanticSearch — natural language queries + metadata filters + collection filters + similarity search; results show: chunk text, similarity score, source doc, collection, metadata, preview
✓ ChunkExplorer — paginated (25/page); per chunk: ID, source doc, collection, token count, size, embedding status, retrieval count; actions: preview/copy/view metadata/view source
✓ MetadataInspector — general info + technical info (chunk size, embedding model, language, tags) + processing info (chunk strategy, processing time, index status)
✓ EmbeddingViewer — provider, model, dimensions (768), batch size, generated date, status
✓ StorageDashboard — total/vector/metadata storage, growth trend, compression ratio, collection distribution charts
✓ IndexHealth — indexed/failed/pending counts, avg retrieval time, last update, Healthy/Warning/Critical badge
✓ SimilarDocuments — semantically related docs with similarity score, collection, matching chunks, related topics
✓ BulkOperations — reindex/re-embed/export metadata/archive/delete/assign tags
✓ Empty states: "No Collections", "No Documents Indexed", "No Search Results" with actions
✓ Performance: semantic search <500ms, chunk preview <250ms, collection loading <2s
✓ TypeScript: zero `any` types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

### API calls

```typescript
// GET /api/v1/knowledge/collections
// GET /api/v1/knowledge/chunks?collection_id=&limit=&offset=
// GET /api/v1/knowledge/search?q=&collection_id=
// GET /api/v1/knowledge/statistics
// POST /api/v1/knowledge/reindex (body: { collection_ids: string[] })
// POST /api/v1/knowledge/reembed (body: { collection_ids: string[] })
// GET /api/v1/knowledge/health
apiClient.getKnowledgeCollections(): Promise<Collection[]>
apiClient.searchKnowledge(query: string, collectionId?: string): Promise<SearchResult[]>
apiClient.getKnowledgeHealth(): Promise<IndexHealth>
```

---

## F-19 ✅ — System Health Dashboard

### Branch

```
feature/F-19-health-dashboard-ui
```

### Objective

Build the System Health Dashboard at `/health` — real-time visibility into infra component health, p95 latency, error rate, and live alert feed.

**Handbook reference**: Chapter 33 — System Health Dashboard

### Acceptance Criteria (from Ch 33.28)

```
✓ /health route renders inside AppShell
✓ Environment selector + time range selector + refresh interval control (5–30s configurable)
✓ PlatformOverview — overall health (Healthy/Warning/Critical), platform version, environment, availability, uptime, active users, active pipelines, running services count
✓ HealthSummaryCards — SLA %, uptime %, active alerts count
✓ InfrastructurePanel — ECS cluster, containers, CPU %, memory %, disk, network, load balancer; current usage + threshold + trend per resource
✓ AIProviderHealth — per-provider (Gemini Flash 3.5, KiMi K2.6): status, response time, error rate, requests/min, rate limit status
✓ RetrievalHealth — LangGraph, Query Rewriter, Hybrid Search, BM25, Vector Search, Reranker, Context Compressor; latency + throughput + success/failure rate
✓ DatabaseHealth — PostgreSQL/Supabase/pgVector/Storage: active connections, storage used, slow queries
✓ APIHealthTable — per API endpoint: availability, response time, error rate, requests/min, last failure; searchable + filterable
✓ ResourceDashboard — CPU/Memory/Disk/Network/Token Usage/Monthly Cost with Recharts line + area charts
✓ IncidentCenter — active incidents: ID, severity, service, started, duration, status, owner; actions: view/assign/acknowledge/resolve
✓ DependencyMap — service graph (Frontend→FastAPI→LangGraph→Retriever→Supabase→LLM); colour by health status; show upstream/downstream impact
✓ EventTimeline — deployments, failures, recoveries, scaling events, config updates; filter + zoom + drill-down
✓ Alert severity levels: Critical / High / Medium / Low / Information
✓ Auto-refresh: configurable 5–30 seconds (NOT fixed 30s)
✓ Empty states: "No Active Incidents", "No Alerts" with healthy confirmation message
✓ TypeScript: zero `any` types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

### API calls

```typescript
// GET /api/v1/health (overall)
// GET /api/v1/health/platform
// GET /api/v1/health/infrastructure
// GET /api/v1/health/services
// GET /api/v1/health/apis
// GET /api/v1/health/database
// GET /api/v1/health/resources
// GET /api/v1/health/incidents
// GET /api/v1/health/events
apiClient.getHealthPlatform(): Promise<PlatformHealth>
apiClient.getHealthServices(): Promise<ServiceHealth[]>
apiClient.getHealthIncidents(): Promise<Incident[]>
```

---

## F-20 ✅ — Pipeline Version History

### Branch

```
feature/F-20-pipeline-history-ui
```

### Objective

Build the Pipeline Version History module at `/pipelines/[id]/history` — complete version timeline per pipeline, config diff viewer, and restore controls.

**Handbook reference**: Chapter 34 — Pipeline Version History

### Acceptance Criteria (from Ch 34.25)

```
✓ /pipelines/[id]/history route renders inside AppShell
✓ Pipeline selector + version filter + search bar at top
✓ VersionTimeline — visual evolution (v1.0→v1.1→v2.0); per node: version number, author, created date, status, unified score
✓ VersionTable — sortable/filterable/searchable/paginated inventory: version, created by, date, environment, unified score, deployment status, evaluation status, notes
✓ VersionComparison — select any 2 versions → diff across: pipeline name/description, knowledge (docs/collections), retrieval (chunk size/overlap/embedding/retriever/Top-K), generation (LLM/prompt/temperature/max tokens), evaluation (score/thresholds); highlight ONLY changed fields
✓ ChangeLog — per version: modified component, previous value, new value, changed by, timestamp, reason, source (Manual/AI Improver/Deployment/Rollback/Wizard)
✓ EvaluationHistory — per version: eval date, unified score, faithfulness, context precision, recall, latency, cost, result; support comparison between versions
✓ DeploymentHistory — per version: environment, deploy date, status, duration, approved by, rollback status; production history displayed separately
✓ RestoreDialog — review differences → validate → CREATES NEW VERSION (never overwrites history) → evaluation required before deploy
✓ ImprovementHistory — AI-generated: improvement ID, root cause, suggested changes, confidence, eval result, promotion status; links to Diagnoser/Improver/Experiments pages
✓ AuditTrail — creator, reviewer, deployment, rollback, evaluation, approval per version; linked to /audit module
✓ Export diff as CSV
✓ Empty states: "No Versions", "No Deployments", "No Evaluations" with actions
✓ TypeScript: zero `any` types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

### API calls

```typescript
// GET /api/v1/pipelines/{id}/versions
// GET /api/v1/pipelines/{id}/compare?v1=&v2=
// GET /api/v1/pipelines/{id}/history (change log)
// GET /api/v1/pipelines/{id}/changes
// GET /api/v1/pipelines/{id}/deployments
// GET /api/v1/pipelines/{id}/evaluations
// POST /api/v1/pipelines/{id}/restore (body: { version: string }) — creates new version
apiClient.getPipelineVersions(pipelineId: string): Promise<PipelineVersion[]>
apiClient.comparePipelineVersions(pipelineId: string, v1: string, v2: string): Promise<VersionDiff>
apiClient.restorePipelineVersion(pipelineId: string, version: string): Promise<PipelineVersion>
```

---

## F-21 ✅ — Observer Dashboard `/observe` (Ch 27)

### Branch

```
feature/F-21-observer-dashboard-ui
```

### Objective

Real-time operational intelligence console for deployed pipelines. Continuously monitors production queries, retrieval quality, latency, token usage, and drift — then feeds observations into the Diagnoser. The Observer **never modifies pipelines**; it only observes, measures, detects, and reports.

### Components (from Ch 27.16 Component Hierarchy)

```
components/observer/
  KPIGrid.tsx               # 8 live KPI cards: Active Pipelines, Active Queries, QPM, Avg Latency, Avg Unified Score, Error Rate, Success Rate, Active Alerts; current value + trend + prev period comparison
  QueryStream.tsx           # live production query table: Timestamp, User, Pipeline, Query, Response Time, Unified Score, Retrieval Score, Status; actions: View Details / Retrieval Trace / Evaluation / Logs; supports live streaming, filter, search, export
  UnifiedScoreChart.tsx     # score trends: hourly/daily/weekly/monthly; avg/high/low/trend; highlight pipelines below 0.85 threshold (Recharts)
  RetrievalHealth.tsx       # per-service status: Query Rewriter, Dense Retrieval, BM25, Hybrid Search, Reranker, Compressor; latency + success/failure rate + avg retrieval score
  PerformanceDashboard.tsx  # Total Response Time, Retrieval Latency, LLM Latency, Tokens, Throughput, Queue Length; line charts + heat maps + trend graphs (Recharts)
  TokenAnalytics.tsx        # Prompt/Completion/Total Tokens, Cost, Avg Cost Per Query; filter by pipeline/time/environment; cost trend chart
  DriftDetection.tsx        # auto-detect Retrieval/Embedding/Query/Latency/Quality/Cost drift; per event: Severity, Confidence, First Detected, Current Impact
  AlertCenter.tsx           # alerts by category (High Latency/Retrieval Failure/Score Drop/Provider Failure/Infra/DB/Deployment); severity: Critical/High/Medium/Low/Info; acknowledge/resolve actions
  RecommendationPanel.tsx   # informational suggestions: Re-run Evaluation, Review Chunk Size, Increase Top-K, Enable Hybrid, Update Prompt, Review Embedding, Investigate High Latency; linked to Diagnoser
```

### Acceptance Criteria (from Ch 27.26)

```
checkmark /observe route renders inside AppShell
checkmark Environment selector + Pipeline selector + Time Range selector + Auto-refresh (5-30s configurable)
checkmark KPIGrid -- 8 live KPIs auto-update; current value + trend + prev period comparison
checkmark QueryStream -- live production traffic; filter/search/export; drill-down to retrieval trace and eval
checkmark UnifiedScoreChart -- hourly/daily/weekly/monthly tabs; pipelines below 0.85 highlighted in red
checkmark RetrievalHealth -- per-service latency, success/failure rate, avg retrieval score
checkmark PerformanceDashboard -- response/retrieval/LLM latency, throughput, queue depth; charts (Recharts)
checkmark TokenAnalytics -- prompt/completion/total tokens, cost per query, trend chart; filter by pipeline/time/env
checkmark DriftDetection -- 6 drift types detected; severity/confidence/first-detected/impact per event
checkmark AlertCenter -- 7 alert categories; 5 severity levels; acknowledge/resolve actions
checkmark RecommendationPanel -- informational only; observer NEVER modifies pipeline
checkmark Empty states: "No Active Queries", "No Alerts", "No Drift Detected", "No Recommendations"
checkmark Error states: "Metrics Service Unavailable", "Query Stream Disconnected"; retry actions
checkmark Every monitoring session logged in Audit Logs module
checkmark TanStack Query for server state; Zustand for selected pipeline/time range/live mode/selected query
checkmark TypeScript: zero any types | Dark mode | Mobile responsive (375px) | prefers-reduced-motion
```

### API calls (from Ch 27.17)

```typescript
// GET /api/v1/observer/metrics?pipeline_id=&time_range=
// GET /api/v1/observer/queries?pipeline_id=&limit=&offset=
// GET /api/v1/observer/alerts?pipeline_id=&severity=
// GET /api/v1/observer/drift?pipeline_id=
// GET /api/v1/observer/recommendations?pipeline_id=
// GET /api/v1/observer/performance?pipeline_id=&time_range=
// GET /api/v1/observer/tokens?pipeline_id=&time_range=
apiClient.getObserverMetrics(pipelineId: string, timeRange: string): Promise<ObserverMetrics>
apiClient.getObserverQueries(pipelineId: string, params): Promise<QueryStreamEntry[]>
apiClient.getObserverAlerts(pipelineId: string): Promise<ObserverAlert[]>
apiClient.getObserverDrift(pipelineId: string): Promise<DriftEvent[]>
```

### Navigation (Ch 27.4)

```
Deployment Center /deploy → Observer /observe → Diagnoser /diagnose → Improver /improve
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-1 FastAPI Shell | Team 10 | Sprint 1 | ✅ DONE — API running |
| D-4 Audit Log model | Team 2 | Sprint 3 | E-13 ✅ reads audit_log table |
| D-13 ✅ Retrieval service | Team 7 | Sprint 3 | E-10 ✅ calls retrieval API |
| D-15 Unified Score | Team 2 | Sprint 3 | E-4, E-11 ✅ read unified_score |
| D-16 RAGAS | Team 2 | Sprint 3 | E-6 ✅, E-11 ✅ display RAGAS metrics |
| D-18 Deploy Gate | Team 10 | Sprint 3 | E-5 ✅ Step 6, E-12 ✅ call deploy API |

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
autorag-client (Next.js 15)

/dashboard    ← E-4 Pipeline list + score + status
/configurator ← E-5 ✅ 6-step wizard
/metrics      ← E-6 ✅ Charts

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
✅ feature/E-4-nextjs-dashboard   → development
✅ feature/E-5-configurator-wizard  → development
✅ feature/E-6-realtime-charts       → development

❌ Never PR to main
❌ Never PR to staging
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
git checkout -b feature/E-4-nextjs-dashboard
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
git push origin feature/E-4-nextjs-dashboard
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/E-4-nextjs-dashboard`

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
Closes E-4 — feature/E-4-nextjs-dashboard

## Testing
- [ ] npm run typecheck — 0 errors
- [ ] npm run lint — no ESLint warnings
- [ ] npm test — Vitest passes
- [ ] Dark mode verified in browser
- [ ] Mobile layout verified (375px)

## Checklist
- [ ] Branch → development (not main/staging)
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

## E-5 ✅ — Configurator Wizard

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/E-5-configurator-wizard
```

### Step 2 — Commit

```bash
git add autorag-client/app/configurator/ \
        autorag-client/components/configurator/

git commit -m "feat(ui): E-5 ✅ Configurator 6-step wizard

- ConfiguratorWizard with StepIndicator
- Step1Upload through Step6Deploy
- Cannot advance on API error per step
- Loading spinner + per-step error messages
- Dark mode + TypeScript strict"
```

### Step 3 — Push and PR

```bash
git push origin feature/E-5-configurator-wizard
```

**Title**: `feat(ui): E-5 ✅ Configurator 6-step wizard`

---

## E-6 ✅ — Metrics Charts

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/E-6-realtime-charts
```

### Step 2 — Install recharts and commit

```bash
npm install recharts
git add autorag-client/app/metrics/ \
        autorag-client/components/charts/ \
        autorag-client/package.json \
        autorag-client/package-lock.json

git commit -m "feat(ui): E-6 ✅ Metrics charts (Unified Score + RAGAS + cost)

- recharts: Unified Score line, RAGAS bar, cost area, latency line
- Score chart shows 0.85 deploy gate line
- All 4 RAGAS metrics per run
- Fetches from /api/v1/eval/runs?pipeline_id=<id>
- Dark mode + TypeScript strict"
```

### Step 3 — Push and PR

```bash
git push origin feature/E-6-realtime-charts
```

**Title**: `feat(ui): E-6 ✅ Metrics charts (Unified Score + RAGAS + cost + latency)`

**Step 5 — Reviewers**: Assign **Saurabh Kumar**, tag **Mahesh Kumar**.

**Step 6 — After merge**: Update TASK_TRACKER.md E-6 ✅ → DONE.

---

## E-9 ✅ — Authentication UI

### Step 1 — Create branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/E-9-auth-ui
```

### Step 2 — Install Supabase auth helpers

```bash
cd autorag-client
npm install @supabase/auth-helpers-nextjs @supabase/supabase-js
```

### Step 3 — Commit

```bash
git add autorag-client/app/\(auth\)/ \
        autorag-client/components/auth/ \
        autorag-client/types/auth.ts \
        autorag-client/middleware.ts \
        autorag-client/package.json \
        autorag-client/package-lock.json

git commit -m "feat(ui): E-9 ✅ Authentication UI — Login, Signup, Forgot Password

- app/(auth)/layout.tsx — no-sidebar auth layout, centered card
- app/(auth)/login/page.tsx — email/password + Remember Me
- app/(auth)/signup/page.tsx — Name, Email, Password, Org, Role
- app/(auth)/forgot-password/page.tsx — email → reset link
- components/auth/AuthCard.tsx — shared wrapper (logo + wordmark)
- components/auth/LoginForm.tsx — signInWithPassword
- components/auth/SignupForm.tsx — signUp with org + role
- components/auth/ForgotPasswordForm.tsx — resetPasswordForEmail
- types/auth.ts — LoginFormData, SignupFormData, AuthErrorCode
- Error states: invalid_credentials, account_not_found, expired_link
- Redirect to /dashboard on success
- No Social Login (strict backlog)
- prefers-reduced-motion on all transitions
- Mobile-first responsive 375px
- Vitest: LoginForm valid + invalid_credentials tests"
```

### Step 4 — Push and open PR

```bash
git push origin feature/E-9-auth-ui
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/E-9-auth-ui`

### Step 5 — PR title and body

**Title**: `feat(ui): E-9 ✅ Authentication UI — Login, Signup, Forgot Password`

**Body**:
```
## Summary
- Auth routes: /(auth)/login, /(auth)/signup, /(auth)/forgot-password
- Supabase Auth email/password wired for all 3 flows
- AuthCard shared wrapper — centered card, #030712 background, no sidebar
- Error states: invalid_credentials, account_not_found, expired_link
- No Social Login buttons (strict backlog)
- prefers-reduced-motion on all transitions

## Task
Closes E-9 ✅ — feature/E-9-auth-ui

## Design Reference
project-guides/Frontend-Engineering-Handbook-v2.0.md Ch 20 — Auth (E-9 ✅)

## Testing
- [ ] npm run typecheck — 0 errors
- [ ] npm run lint — no ESLint warnings
- [ ] npm test — Vitest LoginForm tests pass
- [ ] Login flow tested in browser at localhost:3000/(auth)/login
- [ ] Error states verified (wrong password, no account, expired link)
- [ ] Forgot password email triggered — verified in Supabase dashboard
- [ ] Redirect to /dashboard confirmed on success
- [ ] Dark mode verified (#030712 background, no sidebar)
- [ ] Mobile layout verified at 375px
- [ ] prefers-reduced-motion verified

## Checklist
- [ ] Branch → development (not main/staging)
- [ ] No .env files in diff
- [ ] No `any` types
- [ ] No Social Login buttons
- [ ] TASK_TRACKER.md E-9 ✅ → DONE
```

### Step 6 — Request review

- Assign **Saurabh Kumar** as reviewer
- Tag **Mahesh Kumar** for sign-off
- Post in team channel: "E-9 PR raised — auth UI ready for review"

### Step 7 — After merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → E-9 ✅ to `DONE`.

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
| Branch: `feature/E-4-nextjs-dashboard` | PR → `staging` |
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
| Frontend spec | [`.claude/specs/frontend.md`](../../.claude/specs/frontend.md) |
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

### E-5 ✅ — Configurator Wizard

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
- [ ] TASK_TRACKER.md E-5 ✅ → DONE
```

### E-6 ✅ — Metrics Charts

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
- [ ] TASK_TRACKER.md E-6 ✅ → DONE
```

### E-9 ✅ — Authentication UI

```
- [ ] Login page at /(auth)/login (App Router, client component)
- [ ] Signup page at /(auth)/signup
- [ ] Forgot password page at /(auth)/forgot-password
- [ ] Auth layout (no sidebar) at app/(auth)/layout.tsx
- [ ] AuthCard.tsx shared wrapper used on all 3 pages
- [ ] Supabase signInWithPassword wired to LoginForm
- [ ] Supabase signUp wired to SignupForm (org + role fields present)
- [ ] Supabase resetPasswordForEmail wired to ForgotPasswordForm
- [ ] Error states: invalid_credentials, account_not_found, expired_link, email_not_confirmed
- [ ] Redirect to /dashboard on successful login
- [ ] Protected routes redirect to /(auth)/login (middleware.ts)
- [ ] No Social Login buttons anywhere (strict — PR rejected if present)
- [ ] Accent button color: #7C3AED (not #6D4AFF — Rule 25 SOT)
- [ ] Background #030712, Card #0F172A, Input #0D1629, Focus ring #4C1D95
- [ ] types/auth.ts — LoginFormData, SignupFormData, AuthErrorCode defined
- [ ] prefers-reduced-motion on ALL CSS transitions and animations
- [ ] Mobile-first responsive — tested at 375px minimum
- [ ] Dark mode verified in browser
- [ ] TypeScript: zero `any` types
- [ ] Vitest: LoginForm valid state + invalid_credentials error state
- [ ] npm run typecheck — 0 errors
- [ ] npm run lint — no ESLint warnings
- [ ] npm test — all pass
- [ ] Branch → development (not main/staging)
- [ ] No .env files in diff
- [ ] TASK_TRACKER.md E-9 ✅ → DONE
```

[↑ Back to top](#-table-of-contents)
