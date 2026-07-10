# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

> **Screen Engineering Reference:** Before building any frontend page, read the corresponding chapter in the [Frontend Engineering Handbook v2.0](../../project-guides/Frontend-Engineering-Handbook-v2.0.md).
> Ch 22 = Retrieval Explorer | Ch 23 = Evaluation Dashboard | Ch 24 = Deployment Center | Ch 25 = Audit Logs | Ch 26 = Settings
> Ch 27 = Observer Dashboard | Ch 28 = Diagnoser Workspace | Ch 29 = Improver Workspace | Ch 30 = Experiments
> Ch 31 = Documents Management | Ch 32 = Knowledge Base | Ch 33 = System Health Dashboard | Ch 34 = Pipeline Version History

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 10-Jul-2026 (IST)

---

# Frontend Application Specification (Next.js) - AutoRAG Architect

This document details the architecture, design themes, and routing configurations for the Next.js App Router visualization dashboard.

> **UI/UX Design System SOT**: `project-guides/Frontend-Engineering-Handbook-v2.0.md`
> Contains: colors (`#7C3AED` accent, `#030712` bg), typography (Inter + JetBrains Mono),
> spacing, animation standards (`prefers-reduced-motion` required), all 19 page specs
> (E-4 ✅, E-5 ✅, E-6 ✅, E-9 ✅ → E-14 ✅, F-14 ✅ → F-21 ✅), component folder map, and Definition of Done checklist.
> **AI agents generating frontend code MUST read this file before producing any component.**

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

