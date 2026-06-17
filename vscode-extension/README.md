# AutoRAG Architect — VS Code Extension

**Status**: Scaffold only — implementation deferred to Phase F (Backlog)
**Task**: F-10 | **Owner**: Team 9 (Saurabh Kumar) | **Branch**: `feature/vscode-extension`
**Version**: 0.0.1 | **Updated**: 17-Jun-2026

---

## Current State

This folder contains the VS Code extension scaffold for AutoRAG Architect. It is **intentionally placeholder-only** — the scaffold is committed to reserve the package structure and npm workspace slot, but no real functionality is implemented.

```
vscode-extension/
├── package.json        ← Extension manifest (autorag-vscode-extension v0.0.1)
├── tsconfig.json       ← TypeScript config (strict: true, CommonJS, target ES2022)
├── README.md           ← This file
└── src/
    └── placeholder.ts  ← Stub: registers hello-world command only
```

**Do not build on this placeholder until Phase F is active.** Focus remains on the core platform (Phases D and E).

---

## What This Extension Will Do (Phase F)

When implemented, the extension will provide an IDE-native surface into the AutoRAG platform:

| Feature | Description |
|---------|-------------|
| **Sidebar Activity Bar** | AutoRAG panel in VS Code sidebar — pipeline list, agent status |
| **API Key Login** | Authenticate against `NEXT_PUBLIC_API_URL` using API key stored in VS Code secrets |
| **Pipeline Trigger** | Trigger a pipeline run from the command palette without opening the browser |
| **Unified Score Panel** | View current Unified Score, faithfulness, recall inline in the IDE |
| **Agent Status Stream** | Real-time LangGraph agent progress via `/api/v1/jobs/{id}` polling |
| **Evaluation Viewer** | RAGAS metrics + adversarial test results in a webview panel |

All features call the existing 14 `/api/v1/` endpoints — no new backend routes needed.

---

## Implementation Sequence (Phase F, after F-7)

1. Wire VS Code Secrets API → store `AUTORAG_API_KEY`
2. Implement `ApiClient` calling `/api/v1/` endpoints (reuse types from `autorag-client/types/`)
3. Build Activity Bar sidebar with TreeDataProvider (pipeline list)
4. Add `autorag-architect.triggerPipeline` command palette command
5. Webview panel for Unified Score + RAGAS metrics
6. SSE/polling for real-time agent status from `/api/v1/jobs/{id}`

**Shared types**: Import from `autorag-client/types/index.ts` — do NOT duplicate DTOs.

---

## Priority Context

Do not engineer this extension now. The critical path is:

```
D-7 LangGraph core → D-13 Hybrid Search → D-15 Unified Score →
E-series (agents + dashboard) → F-3 Observability → F-8 Production launch →
F-10 VS Code Extension (BACKLOG)
```

The extension is only useful once there is a running platform to connect to.

---

## Related

- [autorag-client/](../autorag-client/) — Next.js dashboard (primary UI surface)
- [autorag-server/](../autorag-server/) — FastAPI backend (14 endpoints the extension calls)
- [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) — Task F-10 tracking entry
- [.claude/specs/autorag-client.md](../.claude/specs/autorag-client.md) — Frontend spec (shared type contracts)
