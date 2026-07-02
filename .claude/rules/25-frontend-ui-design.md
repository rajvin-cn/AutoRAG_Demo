# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 02-Jul-2026 (IST)

---

# Rule 25 — Frontend UI Design System

> **Scope:** All AutoRAG Architect frontend pages (`autorag-client/`).
> Applies on top of Rule 20 (Frontend Next.js architecture). Rule 20 covers _structure_, this rule covers _visual design_.

---

## Source of Truth — Read This First

**For every exact design value — colors, typography, spacing, layout, icons, motion, design tokens — the Frontend Engineering Handbook is authoritative, not this file:**

`project-guides/Frontend-Engineering-Handbook-v2.0.md` → **Chapters 10–14**

| Chapter | Covers |
| ------- | ------ |
| 10 | Enterprise Color System |
| 11 | Enterprise Typography System |
| 12 | Enterprise Layout System, Responsive Design & Surface Architecture |
| 13 | Enterprise Visual Language, Iconography, Charts & Motion System |
| 14 | Enterprise Design Tokens, Frontend Foundation & Implementation Standards |

Then read the chapter for the specific page you're building (CLAUDE.md §6 has the full route→chapter map, e.g. `/retrieve` → Ch 22) for how that page applies the design system.

**This file (Rule 25) only states non-negotiable guardrails** — constraints the Handbook chapters must never violate, not the actual pixel/hex/rem values. If Rule 25 and the Handbook ever conflict on a specific value, **Rule 25 wins** per CLAUDE.md's precedence order (`CLAUDE.md > adr/ > rules/ > specs/ > docs/ > PRD docx`) — but in practice this should rarely happen since Rule 25 deliberately avoids specifying values the Handbook already owns.

---

## Non-Negotiable Guardrails

1. **Stack**: Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui — no substitutions without ADR.
2. **Dark mode by default** — `darkMode: 'class'` in `tailwind.config.ts`; light mode is the opt-in, not the other way around.
3. **Mobile-first** — build for phone width first, scale up with `sm:`/`md:`/`lg:`/`xl:` breakpoints.
4. **Tailwind spacing scale only** — never arbitrary pixel values (`p-[13px]` forbidden); always multiples of 4px via Tailwind tokens (`p-1`…`p-8`…).
5. **Brand accent** — `text-orange-500` / `font-bold` for "AutoRAG Architect" wherever it appears (footer, headers, decks) — see `rules/coding-standards.md` Rule 25 brand block for the exact pattern. Never gray, never unbolded.
6. **Icons**: Lucide React only — no other icon library.
7. **Animations**: subtle only (fade-in on scroll, hover states); every `transition-*` needs a `motion-safe:` or `prefers-reduced-motion` guard.
8. **No inline styles** — Tailwind classes only.
9. **No hardcoded URLs or API endpoints** in components — use `services/api-client.ts`.
10. **Accessibility & performance**: `next/image` with explicit `width`/`height`, `next/font` (no layout shift), `"use client"` only when state/effects/events are needed, Lighthouse 90+ target.

---

## Recommended Tools

| Tool | Use |
| ---- | --- |
| shadcn/ui | Copy-paste component library |
| Lucide React | Icon set |
| Framer Motion | Advanced animations |
| Recharts | Already installed — use for all charts/graphs |
