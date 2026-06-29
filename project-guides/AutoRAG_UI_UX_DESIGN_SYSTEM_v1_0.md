# AutoRAG Architect — UI/UX Design System v1.0

**Version**: v1.1 | **Status**: Official SOT | **Updated**: 29-Jun-2026 (IST)
**Owner**: Team 9 (Saurabh Kumar) | **Reviewed by**: Mahesh Kumar
**Applies to**: All `autorag-client/` pages (E-4, E-5 ✅, E-6 ✅, E-9 ✅ → E-14)

> This is the **Single Source of Truth** for all frontend UI/UX decisions in AutoRAG Architect.
> All colors, typography, spacing, animations, component patterns, and DoD checklists defined here override any prior spec.

---

## Table of Contents

1. [Design Principles](#1-design-principles)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Animation Standards](#5-animation-standards)
6. [Page — Auth (E-9 ✅)](#6-page--auth-e-9)
7. [Page — Dashboard (E-4)](#7-page--dashboard-e-4)
8. [Page — Pipeline Progress (E-6 ✅)](#8-page--pipeline-progress-e-6)
9. [Page — Configurator Wizard (E-5 ✅)](#9-page--configurator-wizard-e-5)
10. [Page — Retrieval (E-10)](#10-page--retrieval-e-10)
11. [Page — Evaluation (E-11)](#11-page--evaluation-e-11)
12. [Page — Deployment (E-12)](#12-page--deployment-e-12)
13. [Page — Audit Logs (E-13)](#13-page--audit-logs-e-13)
14. [Page — Settings (E-14)](#14-page--settings-e-14)
15. [Component Folder Map](#15-component-folder-map)
16. [Definition of Done](#16-definition-of-done)
17. [Backlog (Do Not Implement in Sprint 4)](#17-backlog-do-not-implement-in-sprint-4)

---

## 0. Current Build Status (as of 27-Jun-2026)

> This section is updated after every merge. Check before starting any task.

| Task | Page(s) | Status | Branch Merged | Notes |
|------|---------|--------|---------------|-------|
| **E-4** | `/dashboard` | ✅ DONE | feature/E-4-nextjs-dashboard | Pipeline list, KPI cards, HITL queue |
| **E-5** | `/configurator` | ✅ DONE | feature/E-5-configurator-wizard | All 6 steps including document upload (Step 1) |
| **E-6** | `/dashboard/[id]` | ✅ DONE | feature/E-6-realtime-charts | Real-time agent progress charts |
| **E-9** | `/(auth)/login`, `/(auth)/signup`, `/(auth)/forgot-password` | ⏳ PENDING | feature/E-9-auth-ui | Start here — blocks all protected routes |
| **E-10** | `/retrieve` | ⏳ PENDING | feature/E-10-retrieval-ui | Depends on D-13 ✅ |
| **E-11** | `/evaluation` | ⏳ PENDING | feature/E-11-evaluation-ui | Depends on D-15 ✅ D-16 ✅ |
| **E-12** | `/deploy` | ⏳ PENDING | feature/E-12-deployment-ui | Depends on D-18 (in progress) |
| **E-13** | `/audit` | ⏳ PENDING | feature/E-13-audit-logs-ui | Depends on D-4 ✅ |
| **E-14** | `/settings/*` (6 pages) | ⏳ PENDING | feature/E-14-settings-ui | Depends on D-1 ✅ |
| **F-7** | E2E smoke test | ⏳ PENDING | feature/F-7-e2e-smoke | Depends on F-1 (Phase F) |

### ⚠️ Route Naming — Canonical Routes (Design System Wins)

The design system defines the correct routes. Implementation files must match exactly:

| Correct route (this file) | ❌ Wrong route (do not use) |
|---|---|
| `/evaluation/page.tsx` | `/evaluate/page.tsx` |
| `/audit/page.tsx` | `/audit-log/page.tsx` |
| `/(auth)/login/page.tsx` | `/login/page.tsx` |

If you find a file at the wrong path, move it — the design system is the SOT.

---

## 0.1 Ingestion Flow — No Standalone Screen

> **PRD confirmation**: Document upload/ingestion is NOT a separate page. It is **Step 1 of the 6-step Configurator Wizard** (`/configurator`).

The full ingestion flow is handled by `components/wizard/Step1_Upload.tsx` (already built in E-5 ✅):

```
Configurator Wizard (/configurator)
  Step 1 — Document Upload    ← drag-and-drop + file picker, POST /api/v1/ingest
  Step 2 — Chunking Strategy  ← Semantic / Hierarchical / Late
  Step 3 — Retrieval Config   ← Dense weight, hybrid ratio, reranker toggle
  Step 4 — Generation Config  ← LLM provider, max tokens, temperature
  Step 5 — Evaluation         ← Unified Score gate, RAGAS weights
  Step 6 — Review & Deploy    ← Summary + confirm
```

**Do NOT create a standalone `/ingest` page.** If a user needs to upload documents, they use `/configurator`.

---

## 1. Design Principles

| Principle | Description |
|-----------|-------------|
| **Dark-first** | Background `#030712` by default. Light mode is not a Sprint 4 requirement. |
| **State → Metrics → Actions** | Every page follows this reading order: show current state first, then metrics, then action buttons. |
| **Live feel** | Real-time data (agent progress, scores, latency) must update without full page reloads. Use WebSocket or polling. |
| **Density over decoration** | Information density matters. No empty hero sections. No decorative illustrations. |
| **Accessible first** | WCAG AA contrast ratio on all text. `prefers-reduced-motion` respected on all animations. |

---

## 2. Color System

### Brand Colors

> **Rule 25 SOT**: The accent purple is `#7C3AED`. Do NOT use `#6D4AFF` — it was in an earlier draft spec and has been superseded.

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-accent` | `#7C3AED` | Primary buttons, active nav items, score highlights, links |
| `--color-accent-light` | `#A78BFA` | Hover states on dark backgrounds |
| `--color-blue` | `#2563EB` | Secondary actions, info badges |
| `--color-cyan` | `#00D9FF` | Live agent pulse indicators, streaming progress |

### Backgrounds

| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-main` | `#030712` | Root page background |
| `--bg-sidebar` | `#071124` | Left navigation sidebar |
| `--bg-card` | `#0F172A` | Content cards, panels |
| `--bg-card-hover` | `#162032` | Card hover state |
| `--bg-input` | `#0D1629` | Form input fields |

### Status Colors

| State | Hex | When to Use |
|-------|-----|-------------|
| `--color-success` | `#22C55E` | Unified Score ≥ 0.85, deployed, passed |
| `--color-warning` | `#F59E0B` | Score 0.70–0.84, HITL required |
| `--color-error` | `#EF4444` | Score < 0.70, hard block, faithfulness < 0.50 |
| `--color-critical` | `#DC2626` | Faithfulness < 0.50 (deployment hard block) |

### Text Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--text-primary` | `#F8FAFC` | Headings, primary labels |
| `--text-secondary` | `#94A3B8` | Subtitles, descriptions, help text |
| `--text-muted` | `#475569` | Timestamps, disabled states |
| `--text-mono` | `#7DD3FC` | Trace IDs, code values (JetBrains Mono) |

### Borders

| Token | Hex | Usage |
|-------|-----|-------|
| `--border-default` | `#1E293B` | Card borders, dividers |
| `--border-accent` | `#4C1D95` | Focused inputs, active selections |

---

## 3. Typography

### Font Families

| Font | Purpose | Load via |
|------|---------|----------|
| **Inter** | All UI text — labels, body, headings | `next/font/google` |
| **JetBrains Mono** | Trace IDs, YAML configs, code snippets, score values | `next/font/google` |

### Type Scale

```
H1    — 40px / font-bold  — Page titles (one per page)
H2    — 32px / font-bold  — Section headings
H3    — 24px / font-semi  — Card titles, panel headers
H4    — 20px / font-semi  — Sub-section labels
Body  — 16px / font-normal — General content
Small — 14px / font-normal — Helper text, secondary labels
Caption — 12px / font-normal — Timestamps, footnotes, tags
```

### Tailwind Classes

```tsx
// Page title
<h1 className="text-4xl font-bold text-slate-50">

// Section heading
<h2 className="text-3xl font-bold text-slate-50">

// Card title
<h3 className="text-2xl font-semibold text-slate-100">

// Trace IDs and code
<span className="font-mono text-sky-300 text-sm">

// Secondary text
<p className="text-sm text-slate-400">

// Caption / timestamp
<span className="text-xs text-slate-500">
```

---

## 4. Spacing & Layout

### Grid

- **Rule**: All spacing uses multiples of 4px. Never use arbitrary values.
- **Sidebar width**: 260px (fixed, collapsible on mobile)
- **Content max width**: 1600px centered
- **Desktop breakpoint**: 1440px primary design target
- **Content padding**: `px-6 py-8` (24px / 32px)

### Tailwind Spacing Reference

```
p-1  = 4px   p-2  = 8px   p-3  = 12px
p-4  = 16px  p-6  = 24px  p-8  = 32px
p-10 = 40px  p-12 = 48px  p-16 = 64px
```

### Page Shell

```tsx
<div className="flex h-screen bg-[#030712]">
  <Sidebar className="w-[260px] shrink-0 bg-[#071124]" />
  <main className="flex-1 overflow-y-auto">
    <Header />
    <div className="max-w-[1600px] mx-auto px-6 py-8">
      {/* page content */}
    </div>
  </main>
</div>
```

---

## 5. Animation Standards

### Allowed Animations

| Animation | Duration | When |
|-----------|----------|------|
| Card fade-in | 300ms ease-out | On mount |
| Chart draw | 600ms ease-in-out | On data load |
| Sidebar slide | 250ms ease | Collapse/expand |
| Score gauge fill | 800ms ease-out | Score reveal |
| Toast slide-in | 200ms ease | Notification |

### prefers-reduced-motion (MANDATORY)

Every animation and transition in the codebase MUST be wrapped with a `prefers-reduced-motion` guard. This is a Lighthouse accessibility requirement and a PR merge gate.

```css
/* In globals.css — apply globally */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 6. Page — Auth (E-9 ✅)

**Task**: E-9 ✅ | **Branch**: `feature/E-9-auth-ui` | **Depends on**: D-1

### Scope

Email/password authentication only via Supabase Auth. Social Login (Google/Microsoft/GitHub) is **BACKLOG — not in Sprint 4**.

### Routes

```
/(auth)/login/page.tsx           — Email + Password + Remember Me
/(auth)/signup/page.tsx          — Name, Email, Password, Organisation, Role
/(auth)/forgot-password/page.tsx — Email → Send Reset Link
```

### Components

```
components/auth/
  ├── LoginForm.tsx
  ├── SignupForm.tsx
  ├── ForgotPasswordForm.tsx
  └── AuthCard.tsx              — Shared wrapper (logo + card)
```

### Layout Pattern

- Centered card on full-height `#030712` background
- Card: `bg-[#0F172A]` with `border border-[#1E293B]` and `rounded-2xl`
- Logo + "AutoRAG Architect" wordmark at top of card
- No sidebar on auth pages (separate layout)

### Acceptance Criteria

```
✓ Login page at /(auth)/login
✓ Supabase Auth email/password flow wired
✓ Error states: wrong password, account not found, expired reset link
✓ Forgot password sends reset email via Supabase
✓ Redirect to /dashboard on successful login
✓ No Social Login buttons anywhere on auth pages
✓ TypeScript: zero `any` types
✓ Dark mode (default background #030712)
✓ Mobile-first responsive (min-width 375px)
✓ prefers-reduced-motion guard applied
```

---

## 7. Page — Dashboard (E-4)

**Task**: E-4 | **Branch**: `feature/E-4-nextjs-dashboard` | **Depends on**: D-1, D-15

### Routes

```
/dashboard/page.tsx             — Pipeline list + KPI cards + HITL queue
```

### Layout

```
Sidebar (260px)
  └── Header (pipeline selector)
        └── Content grid
              ├── KPI Row (4 cards)
              │   ├── Pipelines Active
              │   ├── Avg Unified Score
              │   ├── Evaluations Today
              │   └── Pending HITL Approvals
              ├── Pipeline Table (sortable, filterable)
              └── HITL Approval Queue (collapsible panel)
```

### Components

```
components/dashboard/
  ├── KPICard.tsx
  ├── PipelineTable.tsx
  ├── HITLApprovalQueue.tsx
  └── PipelineStatusBadge.tsx
```

### Score Color Rules

```tsx
// Apply these to any Unified Score display
score >= 0.85  → text-green-400  bg-green-900/30   // Deploy eligible
score >= 0.70  → text-yellow-400 bg-yellow-900/30  // HITL required
score < 0.70   → text-red-400    bg-red-900/30     // Retry required
faithfulness < 0.50 → text-red-600 + "HARD BLOCK" label
```

---

## 8. Page — Pipeline Progress (E-6 ✅)

**Task**: E-6 ✅ | **Branch**: `feature/E-6-realtime-charts` | **Depends on**: E-4, D-15

### Routes

```
/dashboard/[id]/page.tsx        — Real-time 9-agent node map
```

### Node Status Colors

| Agent Status | Color | Tailwind |
|-------------|-------|----------|
| Waiting | Gray | `bg-slate-700` |
| Running | Cyan pulse | `bg-cyan-500 animate-pulse` |
| Success | Green | `bg-green-500` |
| Failed | Red | `bg-red-500` |
| Skipped | Amber | `bg-amber-500` |

### Components

> **Current build (E-6 ✅ merged)**: charts are currently in `components/dashboard/RealtimeCharts.tsx`.
> The target split below is the correct long-term structure. Refactor into `components/charts/` when E-11 work begins.

```
components/dashboard/
  └── RealtimeCharts.tsx        — CURRENT: unified chart component (merged E-6 ✅)

components/charts/              — TARGET: split per component (refactor during E-11)
  ├── AgentNodeMap.tsx          — 9-node DAG visualization
  ├── ExecutionTimeline.tsx     — Horizontal Gantt-style bar
  ├── UnifiedScoreChart.tsx     — Line chart over runs
  └── CostLatencyTrend.tsx      — Dual-axis chart
```

---

## 9. Page — Configurator Wizard (E-5 ✅)

**Task**: E-5 ✅ | **Branch**: `feature/E-5-configurator-wizard` | **Depends on**: D-1

### Route

```
/configurator/page.tsx          — 6-step wizard
```

### 6 Steps

| Step | Name | Key Input |
|------|------|-----------|
| 1 | Document Upload | File drop zone (PDF, DOCX, TXT) |
| 2 | Chunking Strategy | Semantic / Hierarchical / Late |
| 3 | Retrieval Config | Dense weight, hybrid ratio, reranker toggle |
| 4 | Generation Config | LLM provider, max tokens, temperature |
| 5 | Evaluation Thresholds | Unified Score gate, RAGAS weights |
| 6 | Review & Deploy | Summary + confirm |

### Components

```
components/wizard/
  ├── WizardShell.tsx           — Step indicator + navigation buttons
  ├── Step1_Upload.tsx
  ├── Step2_Chunking.tsx
  ├── Step3_Retrieval.tsx
  ├── Step4_Generation.tsx
  ├── Step5_Evaluation.tsx
  └── Step6_Deploy.tsx
```

---

## 10. Page — Retrieval (E-10)

**Task**: E-10 | **Branch**: `feature/E-10-retrieval-ui` | **Depends on**: E-4, D-13 ✅

### Route

```
/retrieve/page.tsx
```

### Layout

```
QueryInput (text area + pipeline selector + Submit)
  ↓
RewrittenQueryDisplay (side-by-side original vs rewritten)
  ↓
ChunkList (table: rank, source_uri, score, chunk_strategy, snippet)
  ↓
LatencyBadge (per-stage: dense / hybrid / rerank / total)
```

### Components

```
components/retrieval/
  ├── QueryInput.tsx
  ├── RewrittenQueryDisplay.tsx
  ├── ChunkList.tsx
  └── LatencyBadge.tsx
```

### API

```
GET /api/v1/retrieve?query=...&pipeline_id=...
```

> **Backend status**: Route file `autorag-server/app/routes/query.py` exists. Endpoint is registered in `api_router`. Implementation is a stub — returns placeholder data until D-5 (Document Parser) and D-6 (PII Masking) merge. Build the UI against the interface; use mock data for local dev.

---

## 11. Page — Evaluation (E-11)

**Task**: E-11 | **Branch**: `feature/E-11-evaluation-ui` | **Depends on**: E-4, D-15, D-16

### Route

```
/evaluation/page.tsx
```

### Layout

```
Row 1: UnifiedScoreGauge | HallucinationScore | RunSelector
Row 2: RAGASMetrics (4 gauges: Faithfulness, Answer Relevance, Context Recall, Context Precision)
Row 3: EvalHistoryChart (line chart — score over runs)
Row 4: EvalRunsTable (per-run breakdown with cost + latency)
```

### Score Gauge Color Rules

```
>= 0.85  → Green    (#22C55E)   "DEPLOY ELIGIBLE"
0.70–0.84 → Amber   (#F59E0B)   "HITL REQUIRED"
< 0.70   → Red      (#EF4444)   "RETRY REQUIRED"
Faithfulness < 0.50 → Deep Red (#DC2626) + "HARD BLOCK ⛔" badge
```

### Components

```
components/evaluation/
  ├── UnifiedScoreGauge.tsx     — Radial gauge with colour-coded threshold
  ├── RAGASMetrics.tsx          — 4 mini gauges in a row
  ├── HallucinationScore.tsx    — Pass/fail + confidence
  └── EvalHistoryChart.tsx      — Line chart over evaluation runs
```

---

## 12. Page — Deployment (E-12)

**Task**: E-12 | **Branch**: `feature/E-12-deployment-ui` | **Depends on**: E-4, D-18

### Route

```
/deploy/page.tsx
```

### Layout

```
DeploymentHeader (pipeline name + current status badge)
  ↓
BlueGreenBar (dual progress bars — Blue % vs Green %)
  ↓
TrafficSplitControl (slider: 100/0 → 50/50 → 0/100)
  ↓
DeployActionButtons (Promote | Rollback | Pause | Stop)
  ↓
DeploymentHistory (table: timestamp, action, actor, status)
```

### Action Confirmation

Rollback and Stop require a confirmation dialog before firing the API call:

```tsx
<ConfirmDialog
  title="Confirm Rollback"
  body="This will route 100% of traffic back to Blue. All Green tasks will be stopped."
  confirmLabel="Yes, Rollback"
  destructive={true}
/>
```

### API

```
POST /api/v1/deploy/promote
POST /api/v1/deploy/rollback
```

> **Backend status**: Both route files exist and are registered. Implementations are stubs until F-1 (Blue-Green ECS deploy) merges. Use mock state for local dev. E-12 UI can be built now — wire to real API after F-1.

### Components

```
components/deployment/
  ├── BlueGreenBar.tsx
  ├── TrafficSplitControl.tsx
  ├── DeployActionButtons.tsx
  └── DeploymentHistory.tsx
```

---

## 13. Page — Audit Logs (E-13)

**Task**: E-13 | **Branch**: `feature/E-13-audit-logs-ui` | **Depends on**: E-4, D-4

### Route

```
/audit/page.tsx
```

### Layout

```
FilterBar (User, Event Type, Severity, Pipeline, Date Range)
  ↓
AuditLogsTable (Timestamp | User | Pipeline | Event | Status | Trace ID)
  ↓
Pagination (25 rows per page)
  ↓
ExportCSVButton (downloads filtered results)
```

### Trace ID Display

All `x_trace_id` values must be displayed in JetBrains Mono with a copy-to-clipboard button:

```tsx
<span className="font-mono text-xs text-sky-300">
  {traceId}
</span>
<CopyButton value={traceId} />
```

### API

```
GET /api/v1/audit-logs?user=&event=&severity=&pipeline_id=&from=&to=&page=&limit=25
```

> **Backend status**: Route registered and D-4 (audit log schema) is ✅ DONE. This endpoint is ready to use. CSV export is client-side — no additional backend needed.

### Components

```
components/audit/
  ├── FilterBar.tsx
  ├── AuditLogsTable.tsx
  ├── Pagination.tsx
  └── ExportCSVButton.tsx
```

---

## 14. Page — Settings (E-14)

**Task**: E-14 | **Branch**: `feature/E-14-settings-ui` | **Depends on**: E-4, D-1

### Routes

```
/settings/profile/page.tsx        — Name, email, avatar
/settings/organization/page.tsx   — Org name, slug, plan
/settings/theme/page.tsx          — Dark/light toggle (persisted to localStorage)
/settings/notifications/page.tsx  — Email + WhatsApp alert preferences
/settings/api-keys/page.tsx       — API key list, masked, copy, revoke
/settings/members/page.tsx        — Team members, roles, invite by email
```

> **Billing is BACKLOG** — do not add a billing page or tab in Sprint 4.

### API Keys Display

```tsx
// Keys are masked; show last 4 chars only
<span className="font-mono text-sm text-sky-300">
  ••••••••••••{key.slice(-4)}
</span>
<CopyButton value={key.full} />
<RevokeButton keyId={key.id} />
```

### Components

```
components/settings/
  ├── ProfileForm.tsx
  ├── OrganizationForm.tsx
  ├── ThemeToggle.tsx
  ├── NotificationsForm.tsx
  ├── APIKeysList.tsx
  └── MembersList.tsx
```

---

## 15. Component Folder Map

Full `autorag-client/` structure for all Sprint 4 tasks:

```
autorag-client/
├── app/
│   ├── layout.tsx                     Root layout (providers, dark mode)
│   ├── (auth)/                        No sidebar — separate layout
│   │   ├── layout.tsx
│   │   ├── login/page.tsx             E-9 ✅
│   │   ├── signup/page.tsx            E-9 ✅
│   │   └── forgot-password/page.tsx   E-9 ✅
│   ├── dashboard/
│   │   ├── page.tsx                   E-4
│   │   └── [id]/page.tsx              E-6 ✅ (agent progress)
│   ├── configurator/page.tsx          E-5 ✅
│   ├── retrieve/page.tsx              E-10
│   ├── evaluation/page.tsx            E-11
│   ├── deploy/page.tsx                E-12
│   ├── audit/page.tsx                 E-13
│   └── settings/
│       ├── layout.tsx                 Shared settings sidebar nav
│       ├── profile/page.tsx           E-14
│       ├── organization/page.tsx      E-14
│       ├── theme/page.tsx             E-14
│       ├── notifications/page.tsx     E-14
│       ├── api-keys/page.tsx          E-14
│       └── members/page.tsx           E-14
│
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── Navigation.tsx
│   ├── auth/                          E-9 ✅
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   ├── ForgotPasswordForm.tsx
│   │   └── AuthCard.tsx
│   ├── dashboard/                     E-4
│   │   ├── KPICard.tsx
│   │   ├── PipelineTable.tsx
│   │   ├── HITLApprovalQueue.tsx
│   │   └── PipelineStatusBadge.tsx
│   ├── charts/                        E-6 ✅
│   │   ├── AgentNodeMap.tsx
│   │   ├── ExecutionTimeline.tsx
│   │   ├── UnifiedScoreChart.tsx
│   │   └── CostLatencyTrend.tsx
│   ├── wizard/                        E-5 ✅
│   │   ├── WizardShell.tsx
│   │   ├── Step1_Upload.tsx
│   │   ├── Step2_Chunking.tsx
│   │   ├── Step3_Retrieval.tsx
│   │   ├── Step4_Generation.tsx
│   │   ├── Step5_Evaluation.tsx
│   │   └── Step6_Deploy.tsx
│   ├── retrieval/                     E-10
│   │   ├── QueryInput.tsx
│   │   ├── RewrittenQueryDisplay.tsx
│   │   ├── ChunkList.tsx
│   │   └── LatencyBadge.tsx
│   ├── evaluation/                    E-11
│   │   ├── UnifiedScoreGauge.tsx
│   │   ├── RAGASMetrics.tsx
│   │   ├── HallucinationScore.tsx
│   │   └── EvalHistoryChart.tsx
│   ├── deployment/                    E-12
│   │   ├── BlueGreenBar.tsx
│   │   ├── TrafficSplitControl.tsx
│   │   ├── DeployActionButtons.tsx
│   │   └── DeploymentHistory.tsx
│   ├── audit/                         E-13
│   │   ├── FilterBar.tsx
│   │   ├── AuditLogsTable.tsx
│   │   ├── Pagination.tsx
│   │   └── ExportCSVButton.tsx
│   └── settings/                      E-14
│       ├── ProfileForm.tsx
│       ├── OrganizationForm.tsx
│       ├── ThemeToggle.tsx
│       ├── NotificationsForm.tsx
│       ├── APIKeysList.tsx
│       └── MembersList.tsx
│
├── services/
│   └── api-client.ts                  Typed fetch wrapper — all pages use this
│
└── types/
    └── index.ts                       Shared TypeScript types (no `any` allowed)
```

---

## 16. Definition of Done

A page is **not done** until ALL of the following pass:

```
[ ] Vitest unit tests — all components in the page's /components/* folder
[ ] Playwright E2E test — covers the golden path for the page
[ ] npm run typecheck — zero TypeScript errors (no `any` types)
[ ] make lint — zero ESLint errors
[ ] Lighthouse > 90 on ALL 4 metrics (Performance, Accessibility, Best Practices, SEO)
[ ] prefers-reduced-motion guard applied (globals.css + any CSS animation)
[ ] Dark mode verified (bg #030712, no white/light backgrounds)
[ ] Mobile responsive — min 375px viewport passes without horizontal scroll
[ ] All text readable at default zoom — no invisible text on dark background
[ ] No Storybook (not in stack — use Vitest for component tests)
[ ] Merged to development branch only (never staging or main directly)
```

### Branch Naming Enforcement

```
✅ feature/E-9-auth-ui
✅ feature/E-10-retrieval-ui
✅ feature/E-11-evaluation-ui
✅ feature/E-12-deployment-ui
✅ feature/E-13-audit-logs-ui
✅ feature/E-14-settings-ui

❌ feature/auth-ui          ← missing team prefix — rejected at PR review
❌ feature/login-page       ← wrong format — rejected
❌ team-9/auth-ui           ← wrong separator — rejected
```

---

## 17. Backlog (Do Not Implement in Sprint 4)

These items were explicitly excluded from E-9 ✅ to E-14 scope. They are registered as backlog for post-launch.

| Feature | Why Excluded | When |
|---------|-------------|------|
| Social Login (Google / Microsoft / GitHub OAuth) | Not in PRD v3.0 scope; requires OAuth provider setup | Post-launch |
| Billing Page | Not in PRD v3.0 scope; requires payment provider integration | Post-launch |
| VS Code Extension (F-10) | Separate package (`vscode-extension/`); different team track | Phase F |

> Any PR that adds Social Login buttons, a Billing tab, or VS Code Extension UI to Sprint 4 pages will be rejected at code review.
