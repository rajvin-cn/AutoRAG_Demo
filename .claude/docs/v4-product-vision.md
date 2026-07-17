# AutoRAG v4 Product Vision — Pipeline-Centric UX

**Status**: Roadmap, not an MVP task. Do not implement any part of this during
MVP stabilization — see `PLAN.md` §11 Out of Scope for the governance note.
**Added**: 16-Jul-2026, during MVP stabilization work on the Configurator
wizard's document-upload sequencing bug.

## Why this exists

While fixing a real bug (Configurator step 2 let users try to upload
documents before step 6 had created the pipeline, so uploads failed with no
`pipeline_id` to attach to), a broader information-architecture problem
surfaced: "Documents" exists both as Configurator step 2 and as a global
sidebar page — a duplicate mental model that will only get worse as more
pipeline-scoped resources are added.

The minimal fix for the real bug (create the pipeline in `draft` status
immediately after step 1, returning a real `pipeline_id`) was implemented
during MVP stabilization — see migration `0013_add_draft_status_to_pipelines.py`.
Everything below is the fuller redesign that fix is a prerequisite for,
deliberately deferred to protect MVP sign-off from IA scope creep.

## Core idea

A first-time user should never think about the 9 agents. They think in terms
of building and operating a RAG pipeline; AutoRAG does the agent orchestration
behind the scenes.

```
Login -> Dashboard -> Create Pipeline -> Upload Documents ->
AutoRAG Processes Knowledge -> Test Retrieval -> Evaluate Quality ->
Deploy -> Monitor -> Continuous Improvement
```

## Pipeline-centric navigation

Replace the current flat sidebar (Documents/Retrieval/Evaluation/Deployment
as global top-level pages) with a nested structure where those become tabs
inside each Pipeline's own workspace:

```
Dashboard
├── Pipelines
│     ├── Overview
│     ├── Documents
│     ├── Retrieval
│     ├── Evaluation
│     ├── Deployment
│     ├── History
│     └── Settings
├── Knowledge Base
├── Observer
├── Experiments
├── Audit Log
└── System Health
```

The sidebar itself should also adapt: a first-time user (no pipelines yet)
sees a minimal onboarding-focused nav; once they have a pipeline, "Pipelines"
becomes the primary workspace entry point.

## Full pipeline lifecycle

Extend beyond the MVP's minimal `draft -> pending` transition (migration
0013) to a complete state machine:

```
Draft -> Configured -> Documents Uploaded -> Ready -> Running -> Deployed -> Archived
```

With Resume Draft / Delete Draft / Archive actions surfaced on the dashboard
for abandoned or historical pipelines.

## Guided per-step experience (illustrative, not final copy)

1. **Dashboard (first-time)** — "Create your first pipeline" CTA, no empty
   tables or zero-value charts.
2. **Create Pipeline** — minimal wizard (name, description/use case, LLM,
   embedding model, chunking strategy) → creates pipeline in `draft` →
   returns `pipeline_id` immediately (this part is already built).
3. **Upload Documents** — against the real pipeline; user watches
   Parse → PII Detection → Chunking → Embedding → Vector Indexing progress.
4. **Knowledge Ready** — a summary screen (pages, chunk count, PII-masked
   count, embedding status) that doesn't exist as a dedicated screen today.
5. **Test Retrieval** — ask a real question, see retrieved chunks + sources +
   confidence + latency, before committing to a full evaluation run.
6. **Run Evaluation** — Unified Score + RAGAS + Adversarial (already real).
7. **Decision** — deploy / HITL approval / auto Diagnose-Improve-Retry loop
   based on score (already real, this logic doesn't change).
8. **Dashboard (returning user)** — becomes operational: Platform Health,
   Pipeline Status, Approval Queue, Observer Alerts, Recent Activity, Quality
   Trends (largely already real via today's KPI row + hero real-data chips).

## What's already real vs. what this adds

| Piece | Status |
|---|---|
| Create pipeline in `draft`, return `pipeline_id` immediately | ✅ Built 16-Jul-2026 (migration 0013) |
| Evaluate → Score → Deploy/HITL/Diagnose-Improve-Retry | ✅ Already real |
| Dashboard adapts new vs. returning user | ✅ Already real (`WelcomeHero.tsx` `isNew`) |
| Sidebar adapts before/after first pipeline | ❌ Not built — sidebar is static |
| "Knowledge Ready" summary screen | ❌ Not built |
| "Test Retrieval" as a required onboarding step | ❌ Retrieval Explorer exists standalone, not wired into this sequence |
| Pipeline-nested Documents/Retrieval/Evaluation/Deployment/History tabs | ❌ Not built — this is the core v4 IA change |
| Full lifecycle states + Resume/Delete Draft | ❌ Not built — MVP only has `draft -> pending` |

## When to build this

After MVP sign-off, as one coherent redesign — not piecemeal alongside other
MVP stabilization work. Revisit this document in full before starting.

---

## VS Code Extension (F-10, deferred)

**Status**: Backlog, not MVP. The `vscode-extension/` scaffold folder (package.json,
tsconfig.json, one hello-world `placeholder.ts` stub) was removed 17-Jul-2026 —
it added workspace/build wiring with zero real functionality, and wasn't
needed to hold the idea. This section is now the durable record of the plan;
recreate the folder from scratch when F-10 is actually picked up.

**Task**: F-10 in `.claude/TASK_TRACKER.md` — Owner: Team 9 (Saurabh Kumar),
status `BACKLOG` ("after platform stable").

### What it would do

An IDE-native surface into the AutoRAG platform, so a developer never has to
leave VS Code to check on a pipeline:

| Feature | Description |
|---------|-------------|
| Sidebar Activity Bar | AutoRAG panel in VS Code sidebar — pipeline list, agent status |
| API Key Login | Authenticate against `NEXT_PUBLIC_API_URL` using an API key stored in VS Code secrets |
| Pipeline Trigger | Trigger a pipeline run from the command palette without opening the browser |
| Unified Score Panel | View current Unified Score, faithfulness, recall inline in the IDE |
| Agent Status Stream | Real-time LangGraph agent progress via `/api/v1/jobs/{id}` polling |
| Evaluation Viewer | RAGAS metrics + adversarial test results in a webview panel |

All features would call the existing `/api/v1/` endpoints (38 total, verified
16-Jul-2026) — no new backend routes needed.

### Implementation sequence, when picked up

1. Wire VS Code Secrets API → store `AUTORAG_API_KEY`
2. Implement an `ApiClient` calling `/api/v1/` endpoints (reuse types from `autorag-client/types/`)
3. Build Activity Bar sidebar with `TreeDataProvider` (pipeline list)
4. Add an `autorag-architect.triggerPipeline` command palette command
5. Webview panel for Unified Score + RAGAS metrics
6. SSE/polling for real-time agent status from `/api/v1/jobs/{id}`

Shared types: import from `autorag-client/types/index.ts` — do not duplicate DTOs.

### Why it's not worth scaffolding yet

The project's own MVP is complete (107/107 tasks), and this extension is
useful only once there's a stable platform to connect to that isn't still
absorbing bug fixes — connecting an IDE client to a moving target just means
maintaining it twice. Build it as one coherent effort post-MVP, not
piecemeal, matching the same governance principle as the rest of this
document.
