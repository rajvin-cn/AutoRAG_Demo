# 🎨 autorag-client — Next.js 16 Dashboard Frontend

This folder contains the React UI dashboard for AutoRAG — where users configure pipelines, monitor runs, and approve deployments.

## 📋 Table of Contents

1. [Who Should Read This?](#who-should-read-this)
2. [Quick Start](#quick-start)
3. [Structure](#structure)
4. [Key Files & Folders](#key-files--folders)
5. [Getting Started](#getting-started)
6. [Key Rules](#key-rules)
7. [Related Docs](#related-docs)

---

## Who Should Read This?

- **Frontend Engineers** — Building UI components, pages, or hooks
- **UI/UX Designers** — Understanding the component library and design system
- **Full-Stack Developers** — Connecting frontend to backend APIs
- **New Joiners** — Learning the frontend architecture and folder organization

## Quick Start

**I want to...**
- Run the frontend locally → `npm run dev` (see [project root README](../README.md#step-5--start-autorag-server))
- Build a new page → Check `app/` structure + [Rule 20: Frontend Next.js](../.claude/rules/20-frontend-nextjs.md)
- Create a reusable component → Follow patterns in `components/` (check `components/layout/` for examples)
- Connect to the backend API → Use `services/api-client.ts` + `hooks/use-health.ts` / `use-pipelines.ts`
- Check UI design system → See [Rule 25: Frontend UI Design](../.claude/rules/25-frontend-ui-design.md)

## Structure

```
autorag-client/
│
├── app/                     # Next.js 16 App Router (server components by default)
│   ├── page.tsx             # Home page
│   ├── layout.tsx           # Root layout (Tailwind, dark mode, providers)
│   ├── (auth)/              # Authentication routes
│   └── (dashboard)/         # Main dashboard routes
│
├── components/              # Reusable React UI components
│   ├── configurator/        # 6-step wizard UI
│   ├── pipeline/            # Pipeline list, status, details
│   ├── evaluation/          # Eval results, charts
│   ├── layout/              # Sidebar, header, footer
│   └── ...
│
├── ui/                      # General-purpose UI components
│   └── Card.tsx             # Card component
│
├── hooks/                   # Custom React hooks
│   ├── use-health.ts        # API health check hook
│   ├── use-pipelines.ts     # Pipeline list + state management
│   └── ...
│
├── lib/                     # Utilities (API clients, helpers)
│   ├── api.ts               # Fetch wrapper + type-safe endpoints (planned)
│   └── ...
│
├── types/                   # Shared TypeScript types
│   └── index.ts             # Generated from OpenAPI or hand-written
│
├── public/                  # Static assets (images, icons, fonts)
│
├── .env.example             # Frontend public vars (NEXT_PUBLIC_* only)
└── package.json             # Dependencies
```

## Key Files & Folders

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout (Tailwind setup, dark mode, providers) |
| `components/` | All UI components (keep <200 lines each, single responsibility) |
| `ui/` | General-purpose UI components |
| `hooks/use-health.ts` | Health check hook (wraps API health endpoint) |
| `hooks/use-pipelines.ts` | Pipeline list + state management hook |
| `services/api-client.ts` | Typed API client — all backend calls go through here |
| `types/index.ts` | TypeScript types for API responses (OpenAPI-generated preferred) |

## Getting Started

1. **Install dependencies**
   ```bash
   npm install                           # Install packages
   cp .env.example .env.local            # Add NEXT_PUBLIC_SUPABASE_ANON_KEY
   ```

2. **Start dev server**
   ```bash
   npm run dev                           # http://localhost:3000
   ```

3. **Check health**
   - http://localhost:3000 → should load dashboard
   - Open DevTools (F12) → check Network tab for API calls

## Key Rules

- **TypeScript strict mode**: All files fully typed, no `any`
- **Small components**: Keep under 200 lines, focus on single responsibility
- **Server components first**: Use `app/` routes; client components only when needed (`"use client"`)
- **No hardcoded URLs**: API endpoints via config (`lib/api.ts`)
- **Dark mode support**: Tailwind dark mode enabled by default

## Related Docs

- [.claude/CLAUDE.md](../.claude/CLAUDE.md) — Engineering rules
- [.claude/rules/20-frontend-nextjs.md](../.claude/rules/20-frontend-nextjs.md) — Next.js standards
- [.claude/rules/25-frontend-ui-design.md](../.claude/rules/25-frontend-ui-design.md) — UI/UX design system
- [project-guides/ONBOARDING.md](../project-guides/ONBOARDING.md) — Team setup

---

## 📚 Quick Links to Related Docs

| Need... | Read... | Purpose |
|---------|---------|---------|
| **System overview** | [../README.md](../README.md) | Project intro, tech stack, workflow |
| **Backend API** | [../autorag-server/README.md](../autorag-server/README.md) | FastAPI endpoints, data models, LangGraph |
| **API specification** | [../.claude/specs/api-design.md](../.claude/specs/api-design.md) | All 14 endpoints, request/response contracts |
| **Component design** | [../.claude/rules/25-frontend-ui-design.md](../.claude/rules/25-frontend-ui-design.md) | Design system, colors, typography, spacing |
| **Next.js standards** | [../.claude/rules/20-frontend-nextjs.md](../.claude/rules/20-frontend-nextjs.md) | Component patterns, server/client rules |
| **Database schema** | [../.claude/specs/database.md](../.claude/specs/database.md) | Data models, what the API returns |
| **Infrastructure** | [../infra/README.md](../infra/README.md) | How frontend is deployed via Vercel or CDN |
| **Architecture** | [../architecture/README.md](../architecture/README.md) | System design, data flow, UI state management