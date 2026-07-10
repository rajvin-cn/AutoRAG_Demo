# AutoRAG Architect — Frontend Design System Reference

**Version**: v1.0  
**Status**: Active SOT  
**Updated**: 10-Jul-2026 (IST)  
**Authority**: This file is the single source of truth for all frontend visual design decisions.  
Referenced by: `CLAUDE.md`, `rules/25-frontend-ui-design.md`, `specs/frontend.md`

> All engineers and AI agents building any AutoRAG Architect screen MUST read this file before writing any component.  
> Stack: Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui + Lucide React. No substitutions.

---

## 1. Design Philosophy

**Aesthetic**: Enterprise AI Command Center — OpenAI/Azure AI Foundry meets Linear/Datadog. Dark-first, data-dense, high-contrast, purposeful motion.

**Principles**:
- Dark background with layered depth (deep navy → near-black gradient)
- Glassmorphism cards: `backdrop-filter: blur(40px)`, `rgba(12,18,35,0.72)` base
- Animated accents only on entry points (login, modals). Dashboards use subtle, static design
- Text is never decorative — every label carries information
- Brand accent: **orange-500** (`#F97316`) for "AutoRAG Architect" wherever it appears

---

## 2. Color Tokens

### Background Palette

| Token | Value | Usage |
|-------|-------|-------|
| `bg-page` | `radial-gradient(circle at 25% 18%, #172554 0%, #0f172a 28%, #020617 60%, #000814 100%)` | Page background |
| `bg-surface` | `rgba(12,18,35,0.72)` | Glassmorphic cards |
| `bg-surface-raised` | `rgba(15,23,42,0.85)` | Modals, popovers |
| `bg-surface-subtle` | `rgba(255,255,255,0.03)` | Input fields, list rows |
| `bg-overlay` | `rgba(2,6,23,0.65)` | Vignette/overlay |

### Brand Colors

| Token | Hex | Tailwind | Usage |
|-------|-----|----------|-------|
| Blue (primary) | `#2563EB` | `blue-600` | Primary actions, links, agent nodes |
| Indigo | `#6366F1` | `indigo-500` | Secondary accents, energy rings |
| Purple | `#7C3AED` | `violet-700` | Improver agent, documentation |
| Cyan | `#06B6D4` | `cyan-500` | Builder agent, data streams |
| Emerald | `#10B981` | `emerald-500` | Success states, Deployer |
| Amber | `#F59E0B` | `amber-500` | Warnings, Evaluator, running state |
| Sky | `#38BDF8` | `sky-400` | Observer agent, info states |
| Red | `#EF4444` | `red-500` | Errors, Diagnoser agent |
| Orange | `#F97316` | `orange-500` | Brand name only — "AutoRAG Architect" |

### Semantic Status Colors

| Status | Color | Hex |
|--------|-------|-----|
| `running` | Amber | `#F59E0B` |
| `success` / `done` | Emerald | `#10B981` |
| `waiting` / `queued` | Indigo | `#6366F1` |
| `idle` | Slate-600 | `#475569` |
| `error` | Red | `#EF4444` |
| `blocked` | Red-400 | `#F87171` |

### Text Scale

| Token | Tailwind | Hex | Usage |
|-------|----------|-----|-------|
| `text-primary` | `text-white` | `#FFFFFF` | Headings, key values |
| `text-secondary` | `text-slate-200` | `#E2E8F0` | Body text, labels |
| `text-tertiary` | `text-slate-400` | `#94A3B8` | Captions, hints |
| `text-muted` | `text-slate-500` | `#64748B` | Disabled, placeholders |
| `text-faint` | `text-slate-600` | `#475569` | Footer text, decorative |

---

## 3. Typography

### Typeface Stack

```css
/* Headings */
font-family: 'Space Grotesk', 'Inter', system-ui, sans-serif;

/* Body + UI */
font-family: 'Inter', system-ui, -apple-system, sans-serif;

/* Monospace (metrics, code) */
font-family: 'JetBrains Mono', 'Fira Code', monospace;
```

> Note: Next.js `next/font` must load these. Never link CDN URLs (CSP blocks them).  
> Fallback to system `sans-serif` is acceptable for current dev build.

### Type Scale

| Role | Size | Weight | Tailwind |
|------|------|--------|---------|
| Display | 48–64px | 800 | `text-5xl font-extrabold` |
| Page title | 32px | 700 | `text-3xl font-bold` |
| Section heading | 24px | 700 | `text-2xl font-bold` |
| Card heading | 20px | 600 | `text-xl font-semibold` |
| Body | 14px | 400 | `text-sm` |
| Label | 11–12px | 500–600 | `text-xs font-medium` |
| Caption / tag | 10px | 500 | `text-[10px] font-medium` |
| Eyebrow | 10–11px uppercase | 600 | `text-[10px] uppercase tracking-widest` |
| Metric / score | 28–48px | 700 | `text-4xl font-bold tabular-nums` |

---

## 4. Spacing System

All spacing uses Tailwind's 4px grid. Never use arbitrary pixel values.

| Context | Value |
|---------|-------|
| Page padding (desktop) | `px-8 py-6` or `px-10 py-8` |
| Card inner padding | `px-6 py-5` or `px-8 py-7` |
| Section gap | `gap-6` or `gap-8` |
| Component gap | `gap-3` or `gap-4` |
| Inline gap (icon + text) | `gap-2` or `gap-1.5` |
| Tight (badges, tags) | `gap-1` |

---

## 5. Surface & Card Patterns

### Primary Glassmorphic Card

```tsx
<div className="relative rounded-2xl p-[1px]">
  {/* Animated border */}
  <div className="animated-border absolute inset-0 rounded-2xl opacity-60" />
  
  {/* Card body */}
  <div
    className="relative rounded-2xl px-8 py-7"
    style={{
      background: "rgba(12,18,35,0.72)",
      backdropFilter: "blur(40px)",
      WebkitBackdropFilter: "blur(40px)",
    }}
  >
    {/* content */}
  </div>
</div>
```

### Standard Panel Card

```tsx
<div
  className="rounded-xl px-5 py-4"
  style={{
    background: "rgba(15,23,42,0.70)",
    border: "1px solid rgba(255,255,255,0.06)",
    backdropFilter: "blur(12px)",
  }}
>
  {/* content */}
</div>
```

### Metric / KPI Tile

```tsx
<div
  className="rounded-xl px-5 py-4 flex flex-col gap-1"
  style={{
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
  }}
>
  <span className="text-[11px] uppercase tracking-widest text-slate-500 font-semibold">Unified Score</span>
  <span className="text-3xl font-bold text-white tabular-nums">0.92</span>
  <span className="text-[11px] text-emerald-400">+0.04 vs last run</span>
</div>
```

---

## 6. Input & Form Components

```tsx
<input
  className="w-full rounded-lg py-2.5 pl-9 pr-3 text-sm text-slate-200
             placeholder-slate-600 outline-none transition-all duration-200
             focus:ring-2 focus:ring-blue-500/40"
  style={{
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
  }}
  onFocus={(e) => { e.currentTarget.style.border = "1px solid rgba(59,130,246,0.5)"; }}
  onBlur={(e)  => { e.currentTarget.style.border = "1px solid rgba(255,255,255,0.08)"; }}
/>
```

### Primary Button (gradient)

```tsx
<button className="btn-gradient w-full rounded-lg py-2.5 text-sm font-bold text-white">
  Sign In →
</button>
```

### Secondary Button

```tsx
<button
  className="rounded-lg py-2.5 px-4 text-sm font-medium text-indigo-300 transition-all duration-200"
  style={{ border: "1px solid rgba(99,102,241,0.25)", background: "rgba(99,102,241,0.05)" }}
  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.12)"; }}
  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.05)"; }}
>
  Demo Login
</button>
```

---

## 7. Page Background System

Every page uses this layered background system (z-index order matters):

```tsx
{/* 1. Page background (on root container) */}
style={{ background: "radial-gradient(circle at 25% 18%, #172554 0%, #0f172a 28%, #020617 60%, #000814 100%)" }}

{/* 2. Engineering grid — z-0 */}
<div className="engineering-grid pointer-events-none absolute inset-0 z-0" />

{/* 3. Vignette overlay — z-0 */}
<div className="vignette pointer-events-none absolute inset-0 z-0" />

{/* 4. Mouse glow (interactive pages only) — z-0 */}
<div
  style={{ background: `radial-gradient(700px circle at ${x} ${y}, rgba(37,99,235,0.07), transparent 60%)` }}
  className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
/>

{/* 5. Content — z-10 and above */}
```

### Dashboard Pages (no FloatingOrbs/Aurora)

Dashboard pages skip FloatingOrbs and Aurora. Use only:
- Page background gradient
- Engineering grid
- Vignette
- Static ambient glow behind key panels (not mouse-tracked)

---

## 8. Navigation & Layout

### Sidebar (dashboard pages)

```
Width:        w-[220px] (desktop) | collapsed to w-[56px] (icon-only)
Background:   rgba(6,9,20,0.95) with border-r: rgba(255,255,255,0.06)
Brand header: h-[52px], flex items-center gap-3, px-4
Nav items:    h-9, px-3, gap-2.5, rounded-lg text-sm
Active item:  bg-blue-600/15 text-white border-l-2 border-blue-500
Hover item:   bg-white/5
```

### Top Header (dashboard pages)

```
Height:       h-[52px]
Background:   rgba(6,9,20,0.85) with backdrop-blur-md
Border:       border-b: rgba(255,255,255,0.06)
Content:      page title left | search + notifications + user right
```

### Content Area

```
Padding:      px-6 py-5 (desktop)
Max width:    max-w-[1440px] mx-auto (full-bleed panels bypass this)
Grid:         grid-cols-12 gap-4 or gap-6 for dashboard layouts
```

---

## 9. Animation Guidelines

### Global Timing (from globals.css)

| Animation | Duration | Easing | Usage |
|-----------|----------|--------|-------|
| `auroraFloat` | 55s | ease-in-out | Login left panel aurora |
| `orbDrift1–6` | 45–88s | ease-in-out | Floating orbs — login only |
| `loginFloat` | 22s | ease-in-out | Login card vertical float |
| `borderMove` | 18s | linear | Animated card border |
| `gradientMove` | 15s | ease | Sign In button gradient |
| `agentRotate` | 18s | linear | Energy rings only |
| `agentRotateReverse` | 24s | linear | Counter-rotating ring |
| Framer Motion stagger | 0.08s | default | Form fields entrance |
| Framer Motion entrance | 0.6–0.8s | easeOut | Panels, cards |

### Rules

- Use `will-change: transform` only on GPU-animated elements (orbs, rings)
- Always include `prefers-reduced-motion` guard (already in globals.css)
- Dashboard page transitions: `opacity 0→1` over 200ms — no slides or bounces
- Data updates (metrics, scores): `transition: color 300ms ease` only — no layout shifts
- Hover states: `transition-all duration-200` or `transition-colors duration-200`

---

## 10. Agent Color Assignments

Each of the 9 agents has a fixed color used consistently across all screens:

| # | Agent | Color | Hex |
|---|-------|-------|-----|
| 1 | Ingestion | Blue | `#2563EB` |
| 2 | Query Rewriter | Indigo | `#6366F1` |
| 3 | Builder | Cyan | `#06B6D4` |
| 4 | Compressor | Emerald | `#10B981` |
| 5 | Evaluator | Amber | `#F59E0B` |
| 6 | Observer | Sky | `#38BDF8` |
| 7 | Diagnoser | Red | `#EF4444` |
| 8 | Improver | Purple | `#8B5CF6` |
| 9 | Deployer | Emerald | `#10B981` |

Use these in: node circles, status chips, trace timeline bars, run history rows.

---

## 11. Data Visualization

All charts use **Recharts** (already installed). Rules:
- Background: transparent (inherits page/card surface)
- Grid lines: `stroke="rgba(255,255,255,0.05)"`
- Axis text: `fill="#64748B"` fontSize 11
- Tooltip: glassmorphic background `rgba(4,8,22,0.95)`, border `rgba(255,255,255,0.1)`
- Area charts: `fillOpacity 0.15–0.25`, stroke matches agent/metric color
- Line charts: `strokeWidth 2`, dot `r=3` on hover only

---

## 12. Status Chips / Badges

```tsx
/* Status chip */
<span
  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
  style={{ background: `${agentColor}18`, color: agentColor, border: `1px solid ${agentColor}30` }}
>
  <span className="h-1.5 w-1.5 rounded-full" style={{ background: agentColor }} />
  Running
</span>
```

Standard badge variants: `bg-emerald-500/15 text-emerald-400 border-emerald-500/25` (success), `bg-amber-500/15 text-amber-400` (warning), `bg-red-500/15 text-red-400` (error), `bg-indigo-500/15 text-indigo-400` (queued), `bg-slate-600/20 text-slate-400` (idle).

---

## 13. Unified Score Display

The Unified Score gate is the most important metric. Display rules:

```
Score >= 0.85  →  text-emerald-400, badge "Deploy Eligible"
Score 0.70–0.84 →  text-amber-400, badge "HITL Required"
Score < 0.70   →  text-red-400, badge "Blocked"
Faithfulness < 0.5 →  always red, "Hard Block" regardless of total
```

Display format: `0.92` (2 decimal places), monospace font, `text-4xl font-bold`.

---

## 14. Iconography

**Only Lucide React.** No other icon library. Import pattern:

```tsx
import { ShieldCheck, Zap, Users, FlaskConical, Layers } from "lucide-react";
```

Standard sizes: `h-4 w-4` (inline), `h-5 w-5` (nav items), `h-6 w-6` (section headers), `h-3.5 w-3.5` (chips/badges).

---

## 15. Brand Attribution Block

Appears in: footer, sidebar brand header, email templates, any public-facing surface.

```tsx
<span className="font-bold text-orange-500">AutoRAG Architect</span>
```

Never: gray, white, light-weight, or lowercase. Always: `font-bold text-orange-500`.

---

## 16. Screen Reference Map

All screens must also read the Frontend Engineering Handbook chapter for their route:

| Route | Chapter | Notes |
|-------|---------|-------|
| `/login` | — | This file IS the spec for login |
| `/dashboard` | Ch 19–21 | Agent loop summary, score tile, pipeline status |
| `/retrieve` | Ch 22 | Retrieval Explorer |
| `/evaluation` | Ch 23 | Evaluation Dashboard |
| `/deploy` | Ch 24 | Deployment Center |
| `/audit` | Ch 25 | Audit Logs |
| `/settings/*` | Ch 26 | Settings & Administration |
| `/observe` | Ch 27 | Observer Dashboard |
| `/diagnose` | Ch 28 | Diagnoser Workspace |
| `/improve` | Ch 29 | Improver Workspace |
| `/experiments` | Ch 30 | Experiments |
| `/documents` | Ch 31 | Documents Management |
| `/knowledge` | Ch 32 | Knowledge Base |
| `/health` | Ch 33 | System Health Dashboard |
| `/pipelines/[id]/history` | Ch 34 | Pipeline Version History |

**Precedence for any conflict**: `CLAUDE.md` > `rules/25-frontend-ui-design.md` > **this file** > Handbook chapters.

---

## 17. Login Screen — Completed Reference

The login screen (`/login`) is the ONLY screen with premium animation. It is the entry point and should feel alive.

### Left Panel (54% width, desktop only)
- Background: Aurora blobs + FloatingOrbs (6) + ParticleNetwork canvas
- Content: Brand header → Hero headline → AgentLoop SVG visualization → Trust badges
- AgentLoop: 9-agent DAG, fixed nodes, particle streams on edges, colorful ring riders on orbit track, center shows live Unified Score

### Right Panel (46% width)
- Glassmorphic card: `max-w-[460px]`, animated border, `backdrop-blur-40`
- Form: email + password + remember toggle + Sign In (gradient) + Demo Login
- Footer: pinned `absolute bottom-3`, links `text-slate-500`, powered-by `text-slate-600`
- Vertical divider: `rgba(99,102,241,0.35)` gradient line at left edge

### AgentLoop SVG Spec (`components/auth/login/AgentLoop.tsx`)
- ViewBox: `500×500`, `height="auto"` (preserves aspect ratio via browser)
- Orbit R: 155px, Node radius: 19px, Label radius: 200px
- 9 agents: full names (never abbreviate), `fill="#E2E8F0"` (visible on dark bg)
- Status line: `fill="#64748B"`, fixed y-offset +14px below name (no radial inversion)
- Particles: `<animateMotion>` + `<mpath>` per edge, rendered AFTER center core (z-order fix)
- Ring riders: 4 colored dots on orbit track (blue, purple, cyan, amber) — 12s period
- Center: AUTORAG label + 0.92 score + UNIFIED SCORE caption

---

*Last updated: 06-Jul-2026 | Maintained by: Mahesh Kumar (lead) + AI Engineering OS*
