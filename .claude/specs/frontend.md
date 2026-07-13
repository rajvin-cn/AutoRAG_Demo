# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

> **Screen Engineering Reference:** Before building any frontend page, read
> [`.claude/docs/frontend_design.md`](../docs/frontend_design.md) — the single design system SOT.
> (12-Jul-2026: removed a stale per-chapter reference to `project-guides/Frontend-Engineering-Handbook-v2.0.md`,
> a document that never existed anywhere in this repository.)

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 10-Jul-2026 (IST)

---

# Frontend Application Specification (Next.js) - AutoRAG Architect

This document details the architecture, design themes, and routing configurations for the Next.js App Router visualization dashboard.

> **UI/UX Design System SOT**: `.claude/docs/frontend_design.md`
> Contains: colors (light-first, `#5B5CE2` primary accent + functional stage colors — flipped from
> dark-first 12-Jul-2026, ADR-008), typography (Inter + JetBrains Mono), spacing, animation standards
> (`prefers-reduced-motion` required), component patterns, and agent/stage color assignments.
> **AI agents generating frontend code MUST read this file before producing any component.**
> Note (12-Jul-2026): E-6 (`/dashboard/[id]`) does not actually exist in code despite being marked
> done elsewhere — see `project_docs/3_PRD/AutoRAG_PRD_v3_0.md` and `PROJECT_TREE.md` for the
> correction.

---

## 1. Project Organization (`/autorag-client/`)

The frontend application uses the **Next.js 15 App Router** structure:

```
autorag-client/
├── app/
│   ├── layout.tsx         # Global HTML wrapper, metadata, HSL-base theme
│   ├── page.tsx           # Premium landing page and quick-status overview
│   ├── configurator/      # Configurator panel (build new RAG pipelines)
│   └── dashboard/         # Observability dashboard (charts, agent logs)
├── components/            # Reusable UI elements (cards, loaders, charts)
├── lib/                   # API clients, fetch helpers, MLflow state utilities
├── types/                 # TypeScript type definitions for API responses
└── package.json           # Node.js dependencies
```

---

## 2. Core Dashboard Features

### The Configurator Panel (`/configurator`)

An interactive control panel designed for administrators to orchestrate and configure pipelines:

- **Chunking Strategy Configurator**: Drag-and-drop selector to set Chunk Sizes, overlap tokens, and choose between Semantic, Hierarchical, or Late Chunking.
- **Embedding Model Configurator**: Selector for primary models (`gemini-embedding-2`) and fallbacks.
- **Unified Score Weight Slider**: Dynamic sliders allowing authorized admins to adjust weights for Retrieval, Quality, Faithfulness, Latency, and Cost.

### The Agent Observability Dashboard (`/dashboard`)

A live control center showing the 9-agent LangGraph execution flow:

- **Interactive Node Map**: Real-time visual network representing the 9 agents. Nodes glow green when active, yellow when retrying, and red when blocked.
- **Metrics Console**: Displays real-time charts plotting **Unified Score trends over time**, p95 latency graphs, and Prometheus/Grafana exception metrics.
- **Ingestion Monitor**: Visual log showing Custom PII Detection scanning statuses and document chunk relationships.

---

## 3. Design System & Aesthetics (Premium Quality)

- **Theme**: Glassmorphism dark mode with sleek radial background gradients (`radial-gradient(circle at top, #14141a 0%, #0a0a0c 100%)`).
- **Color Palette (HSL Tailored)**:
  - **Primary (Glow)**: `#4facfe` to `#00f2fe` (135deg linear gradient)
  - **Success**: `#00c853` (vibrant emerald green)
  - **Warning**: `#ff9900` (warm amber orange)
  - **Danger/Failure**: `#ff1744` (ruby red)
  - **Dark Card Base**: `#161b22` with a thin `#30363d` border.
- **Typography**: Clean modern sans-serif fonts (`system-ui, -apple-system, sans-serif`).
- **Micro-Animations**: Hover states on dashboard cards feature light glow borders and subtle scaling effects to make the interface feel responsive and alive.

