# Story E.5: Configurator Wizard (6-Step Pipeline Setup UI)

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

| Field | Value |
|-------|-------|
| **Task ID** | E-5 |
| **Team** | Team 9 (Frontend — Next.js Dashboard + UI) |
| **Owner** | Saurabh Kumar (lead), Manju Yadav |
| **Sprint** | Sprint 4 (Phase E — Integration & Testing) |
| **Branch** | `feature/E-5-configurator-wizard` (merge → `development` only) |
| **Depends on** | D-1 (FastAPI shell — `POST /configurator`, `POST /ingest`, `POST /pipelines`); **soft-dep E-4** (design-system foundation + api-client + AppShell) |
| **Blocks** | — (parallel with E-6; produces pipelines that E-4 dashboard lists) |

## Story

As a **Retrieval Engineer setting up a new RAG pipeline in AutoRAG Architect**,
I want **a guided 6-step `/configurator` wizard that walks me through document upload, chunking, retrieval, generation, evaluation thresholds, and a final review — persisting each step to the backend**,
so that **I can create a fully-configured, deployment-ready pipeline without hand-writing YAML or knowing the API internals**.

## Scope Boundary (READ FIRST — prevents scope creep)

> ⚠️ The authoritative scope is the **UI/UX Design System SOT §9 (Page — Configurator Wizard E-5)**. Build ONLY what is listed under "In Scope". The Configurator is a **UI wizard, NOT a LangGraph agent** (CLAUDE.md §1) — it calls `POST /api/v1/configurator` step-by-step; it does not orchestrate agents.

**In Scope (E-5):**
1. `app/configurator/page.tsx` — the wizard page, rendered inside the shared `AppShell` (from E-4).
2. `components/wizard/WizardShell.tsx` — step indicator (1–6) + Back/Next/Finish navigation + per-step validation gating.
3. The 6 step components: `Step1_Upload`, `Step2_Chunking`, `Step3_Retrieval`, `Step4_Generation`, `Step5_Evaluation`, `Step6_Deploy`.
4. Wizard state management (client-side) threading `pipeline_id` + per-step config across steps.
5. **API client additions**: `submitConfiguratorStep` (`POST /configurator`) and `ingestDocument` (`POST /ingest`, **multipart**) in `services/api-client.ts`, plus the matching types in `types/index.ts`.
6. Vitest unit tests (WizardShell nav/gating + each step's validation + the wizard reducer) + a Playwright golden-path E2E (walk all 6 steps → finish).

**Out of Scope (do NOT build here):**
- ❌ The dashboard / pipeline table / HITL queue → **E-4** (already implemented; do not modify).
- ❌ Real-time agent execution charts → **E-6**.
- ❌ The actual ingestion/embedding/evaluation backend logic → backend tasks (D-3, D-5, D-15…). The wizard only *calls* the endpoints.
- ❌ Auth pages → **E-9**.
- ❌ Re-creating the design system, Tailwind config, `AppShell`, `globals.css`, or the api-client envelope — these **already exist from E-4**. Reuse them.

## Acceptance Criteria

Derived from UI/UX Design System SOT §9 + §16 (Definition of Done) + frozen `API_SPEC.md` #1, #2, #3.

1. **Route exists**: `/configurator` renders at `app/configurator/page.tsx` inside the shared `AppShell` (sidebar already links to `/configurator` from E-4). [SOT §9; §15]
2. **6-step WizardShell**: a step indicator shows steps 1–6 with current/completed state; Back/Next navigate; the user cannot advance past a step whose required inputs are invalid; step 6 shows "Finish". [SOT §9]
3. **Step 1 — Document Upload**: drag-and-drop / file-picker accepting **PDF, DOCX, TXT**; on upload calls `POST /api/v1/ingest` (multipart) and surfaces `document_id`, `chunk_count`, `pii_detected`, and `job_id` from the response. [SOT §9; API_SPEC #2]
4. **Step 2 — Chunking Strategy**: choose `semantic | hierarchical | late-chunking` (matches the frozen `ChunkStrategy` enum). [SOT §9; API_SPEC Pipeline schema]
5. **Step 3 — Retrieval Config**: dense weight, hybrid ratio, reranker toggle, and `retrieval_k` — collected into `retrieval_config`. [SOT §9]
6. **Step 4 — Generation Config**: LLM provider (Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5), max tokens, temperature. [SOT §9; CLAUDE.md failover chain]
7. **Step 5 — Evaluation Thresholds**: Unified Score gate (default `0.85`) + `scoring_weights` (recall/quality/faithfulness/latency/cost). Validate weights are in range; surface the canonical formula for context. [SOT §9; CLAUDE.md §9 Unified Score]
8. **Step 6 — Review & Deploy**: read-only summary of all choices + the `yaml_preview` returned by the configurator; "Finish" finalizes the pipeline. [SOT §9; API_SPEC #1]
9. **Each step persists to the backend** via `POST /api/v1/configurator` with `{ step, project_id, data }`, threading the returned `pipeline_id` and respecting `next_step`. [API_SPEC #1]
10. **All API calls go through `services/api-client.ts`** — zero raw `fetch` in components; every request carries `X-Trace-ID`; the **multipart** `/ingest` call does NOT force `Content-Type: application/json`. [Rule 35; API_SPEC #2]
11. `npm run typecheck` passes — **zero TypeScript errors, no `any`**. [SOT §16; Rule 20]
12. `npm run lint` passes — zero ESLint errors (uses the flat `eslint.config.mjs` from E-4). [SOT §16]
13. **Vitest** unit tests for `WizardShell` (nav + gating), each step's validation, and the wizard state reducer. [SOT §16]
14. **Playwright** E2E covers the golden path (open `/configurator` → complete all 6 steps → Finish). [SOT §16]
15. **Design system reused**: dark `#030712`, accent `#7C3AED`, Inter + JetBrains Mono — all via the existing Tailwind config/tokens. No new `tailwind.config`/`globals.css`. `prefers-reduced-motion` already guarded globally. [SOT §2–§5; Rule 25]
16. **Responsive + a11y**: no horizontal scroll at 375px; loading/error/empty handled explicitly; validation errors shown inline (no bare spinners); skeletons where data loads. [SOT §16; Rule 20]

## Tasks / Subtasks

- [ ] **Task 1 — API client + types for configurator & ingest** (AC: 3,9,10) — *do this first*
  - [ ] In `types/index.ts` add: `ConfiguratorStepRequest` (`{ step: number; project_id: string; data: Record<string, unknown> }`), `ConfiguratorStepResponse` (`{ step: number; pipeline_id: string; next_step: number | null; yaml_preview: string }`), `IngestResponse` (`{ document_id: string; chunk_count: number; pii_detected: string[]; job_id: string; status: JobStatus }`).
  - [ ] In `services/api-client.ts` add `submitConfiguratorStep(body: ConfiguratorStepRequest)` → `POST /api/v1/configurator` (JSON, via existing `apiFetch`).
  - [ ] Add `ingestDocument(file: File, projectId: string, chunkStrategy?: ChunkStrategy)` → `POST /api/v1/ingest` as **multipart/form-data**. **Do NOT reuse the JSON `apiFetch`** (it sets `Content-Type: application/json` + `JSON.stringify`). Add a sibling that builds `FormData`, omits `Content-Type` (browser sets the boundary), keeps `X-Trace-ID`, and unwraps the standard envelope. (Mirror the `checkHealth` carve-out pattern from E-4.)
- [ ] **Task 2 — Wizard state machine + WizardShell** (AC: 2,9)
  - [ ] Implement wizard state with `useReducer` (no new dependency — CLAUDE.md §6): holds `currentStep`, `pipelineId`, per-step config slices, `uploadResult`, and per-step validity. Put pure reducer + validators in `lib/wizard.ts` so they are unit-testable.
  - [ ] `components/wizard/WizardShell.tsx`: step indicator (1–6, current/complete/upcoming), Back/Next/Finish buttons, advance gated on current-step validity; on Next, call `submitConfiguratorStep` and thread `pipeline_id`/`next_step`. Handle the in-flight + error states.
- [ ] **Task 3 — Steps 1–3** (AC: 3,4,5)
  - [ ] `Step1_Upload.tsx` — drop zone (PDF/DOCX/TXT, with size/type validation), calls `ingestDocument`, shows `pii_detected`/`chunk_count`/`job_id`, blocks Next until upload succeeds.
  - [ ] `Step2_Chunking.tsx` — `semantic | hierarchical | late-chunking` selector (radio cards).
  - [ ] `Step3_Retrieval.tsx` — dense weight, hybrid ratio, reranker toggle, `retrieval_k`; assembles `retrieval_config`.
- [ ] **Task 4 — Steps 4–6** (AC: 6,7,8)
  - [ ] `Step4_Generation.tsx` — provider select (failover chain), max tokens, temperature.
  - [ ] `Step5_Evaluation.tsx` — Unified Score gate + `scoring_weights` inputs with range validation; render the canonical formula for context.
  - [ ] `Step6_Deploy.tsx` — summary of all steps + `yaml_preview` (JetBrains Mono code block); "Finish" submits the final configurator step.
- [ ] **Task 5 — Configurator page** (AC: 1,15,16)
  - [ ] `app/configurator/page.tsx` — server component composing `AppShell` + a client `<ConfiguratorWizard />` (WizardShell + steps). Resolve `project_id` the same way E-4 does (no project selector — auth/project switching is E-9; use the `/projects` first entry or a documented default, and record the decision).
- [ ] **Task 6 — Tests** (AC: 13,14)
  - [ ] Vitest: `lib/wizard.ts` reducer/validators, `WizardShell` nav+gating, and each step's validation (esp. Step 1 upload gating + Step 5 weight validation).
  - [ ] Playwright golden-path E2E for `/configurator` (mock `/ingest` + `/configurator` responses; walk all 6 steps → Finish).
- [ ] **Task 7 — Verify DoD** (AC: 11,12,16)
  - [ ] `npm run typecheck` && `npm run lint` && `npm test` all green; manual check at 375px and 1440px.

## Dev Notes

### Build on E-4 — do NOT start from zero

E-4 (story `E-5`'s predecessor, currently in review on `feature/E-4-nextjs-dashboard`) landed the entire frontend foundation. **Reuse it; do not recreate it:**

| Asset from E-4 | Reuse for E-5 |
|----------------|---------------|
| `tailwind.config.ts`, `app/globals.css` (tokens + `prefers-reduced-motion`) | Use the tokens (`bg-bg-card`, `text-accent-light`, `border-line`, etc.). Do NOT add a second Tailwind config. |
| `app/layout.tsx` (Inter + JetBrains Mono via `next/font`) | Already global. |
| `components/layout/AppShell.tsx` | Wrap the configurator page in it (sidebar already links `/configurator`). |
| `services/api-client.ts` (`apiFetch` envelope unwrap + `X-Trace-ID`) | Extend with `submitConfiguratorStep` + `ingestDocument`. |
| `types/index.ts` (`ChunkStrategy`, `ScoringWeights`/`Record<string,number>`, `JobStatus`, envelope) | Reuse enums; add configurator/ingest types. |
| `eslint.config.mjs` (flat config), `vitest.config.ts`, `vitest.setup.ts`, `test-utils/fixtures.ts` | Test toolchain is ready — just add specs. |
| `lib/score.ts`, `lib/format.ts` patterns | Mirror the "pure logic in `lib/`" approach with `lib/wizard.ts`. |

### 🚨 Critical Gap #1 — Branch coordination with E-4 (UNMERGED)

E-4 is **not yet merged to `development`**. If you branch `feature/E-5-configurator-wizard` from `development` before E-4 merges, none of the foundation above will exist and you'll be tempted to recreate it (causing conflicts when E-4 lands). **Resolution:** branch E-5 **from E-4's branch**, or wait until E-4 merges, or rebase E-5 onto `development` after E-4 lands. Record which you chose in Completion Notes. Do NOT duplicate the Tailwind/AppShell/api-client foundation.

### 🚨 Critical Gap #2 — `/ingest` is multipart, not JSON

`API_SPEC.md` #2: `POST /ingest` is **`multipart/form-data`** (`file`, `project_id`, optional `chunk_strategy`). The E-4 `apiFetch` helper hardcodes `Content-Type: application/json` and `JSON.stringify(body)` — using it for upload will corrupt the request. **Add a dedicated multipart path** that builds a `FormData`, does **not** set `Content-Type` (the browser adds the multipart boundary), still injects `X-Trace-ID`, and unwraps the standard `{ status, data, error, request_id }` envelope. This is the same "one endpoint needs a non-JSON carve-out" situation E-4 hit with `/health`.

### 🚨 Critical Gap #3 — The Configurator is stateful (step-threaded), not one big submit

`POST /configurator` (API_SPEC #1) takes `{ step, project_id, data }` and returns `{ step, pipeline_id, next_step, yaml_preview }`. The wizard is **driven by the backend**: submit step N → receive `pipeline_id` (created on an early step) + `next_step` → carry `pipeline_id` into step N+1's `data`. Do NOT accumulate everything client-side and POST once at the end. Step 1's file upload goes to `/ingest` (returns `document_id`); subsequent steps go to `/configurator`. Step 6 "Finish" submits the final configurator step and shows the returned `yaml_preview`.

### Frozen contract reference (API_SPEC.md — authoritative)

- **#1 `POST /configurator`** — body `{ step, project_id, data: { name?, description?, chunk_strategy, retrieval_k, scoring_weights } }` → `{ step, pipeline_id, next_step, yaml_preview }`.
- **#2 `POST /ingest`** — multipart `{ file, project_id, chunk_strategy? }` → `{ document_id, chunk_count, pii_detected[], job_id, status }`.
- **#3 `POST /pipelines`** — `{ project_id, version, chunk_strategy, scoring_weights, approval_mode, retrieval_config }` → `{ pipeline, status }`. (The configurator endpoint may finalize for you; only call this directly if step 6 requires explicit creation — confirm with Team 10/D-1 and record the decision.)
- Enums: `ChunkStrategy = semantic | hierarchical | late-chunking`; `ApprovalMode = auto | hitl`; `JobStatus = queued|running|completed|failed|cancelled`.
- Unified Score weights (CLAUDE.md §9): `0.25·Recall + 0.35·Quality + 0.25·Faithfulness − 0.10·Latency − 0.05·Cost`. Step 5 defaults should reflect these.

### Open Questions (resolve with Team 10 / D-1 owner; record answers in Completion Notes)

1. **`project_id` source** — same open item as E-4: no project selector in scope (auth is E-9). Use the first project from `GET /projects` or a documented default. Confirm whether D-1 expects a real `project_id` for `/configurator` step 1.
2. **Step 6 finalization** — does the final `POST /configurator` (step 6) create/activate the pipeline, or must the UI call `POST /pipelines` explicitly? Default to the configurator-finalizes interpretation; confirm.
3. **Ingest async** — `/ingest` returns a `job_id` with `status: queued`. Does the wizard need to poll `GET /jobs/{job_id}` before allowing Next, or is a queued upload sufficient to proceed? Default: allow Next once upload is accepted (queued); note this.

### Architecture & rule compliance (the dev MUST follow)

- **Rule 20**: server page composing client wizard; components < 200 lines; `"use client"` only where state/handlers live; explicit loading/error/empty.
- **Rule 25**: existing Tailwind tokens only; 4px spacing scale; no inline styles; brand "AutoRAG Architect" stays bold orange in the shell; Lucide icons.
- **Rule 35**: every call carries `X-Trace-ID`; consume the standard envelope; never assume HTTP 200 == logical success.
- **Rule 70**: only `NEXT_PUBLIC_*` env in the frontend; never reference service-role or LLM keys. File uploads are untrusted — validate type/size client-side (defense-in-depth; real enforcement is backend/PII at ingestion).
- **No new dependency** for wizard state or forms unless justified in the PR (CLAUDE.md §6) — `useReducer` + controlled inputs suffice.

### Project Structure Notes

- Path alias `@/*` → `autorag-client` root. New files: `app/configurator/page.tsx`, `components/wizard/*`, `lib/wizard.ts`, plus tests.
- The sidebar already routes `/configurator` (added in E-4 `lib/nav.ts`) — no nav change needed.
- `next.config.ts` uses `output: "standalone"` — do not change.

### Testing Standards

- **Vitest** (already configured in E-4) — focus on `lib/wizard.ts` (reducer transitions + per-step validators) and Step 1 upload gating + Step 5 weight validation (highest bug-risk). Use `test-utils/fixtures.ts` and add wizard fixtures as needed.
- **Playwright** (config from E-4) — mock `/ingest` and `/configurator` via route interception; assert the step indicator advances 1→6 and Finish fires the final submit. Browsers/dev-server needed to execute (document if not run locally).

### References

- [Source: project-guides/AutoRAG_UI_UX_DESIGN_SYSTEM_v1_0.md#9-page--configurator-wizard-e-5] — authoritative 6-step layout + component map
- [Source: .claude/docs/API_SPEC.md] — frozen: `POST /configurator` (#1), `POST /ingest` (#2), `POST /pipelines` (#3)
- [Source: _bmad-output/implementation-artifacts/E-4-nextjs-dashboard.md] — predecessor story: foundation to reuse + patterns + lessons
- [Source: .claude/TASK_TRACKER.md] — E-5 row, dep D-1
- [Source: _bmad-output/planning-artifacts/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM9.md] — Team 9 setup, env vars, pre-PR gate
- [Source: .claude/rules/20-frontend-nextjs.md, 25-frontend-ui-design.md, 35-api-contracts.md, 70-security.md] — governance

### Git Intelligence (recent Team 9 work to build on)

- `feature/E-4-nextjs-dashboard` (in review) — established `AppShell`, `api-client` envelope + `X-Trace-ID`, Tailwind tokens, `eslint.config.mjs` (flat, Next 16), Vitest/Playwright setup, and the "pure logic in `lib/` + unit test it" pattern. **Mirror these conventions exactly.**
- MEMORY.md **L-007** — Next.js 16 removed `next lint`; lint runs via `eslint .` + flat config; on Windows, never leave two case-variants of a component file in one folder.
- MEMORY.md **L-006** — accent is `#7C3AED` (not `#6D4AFF`); no Storybook (Vitest + Playwright only).

## Dev Agent Record

### Agent Model Used

_TBD by dev-story_

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed — comprehensive developer guide created.

### File List
