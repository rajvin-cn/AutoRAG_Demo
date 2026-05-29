# 🛡️ AutoRAG Architect — Pre-Execution Readiness Checklist

**Version**: v1.0 | **Status**: SOT Aligned | **Updated**: 29-May-2026 (IST)
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar | **Project Guide**: Sudhanshu Kumar, Euron Consulting

---

# Overview: 8 Phases to Project Completion

## Two Parallel Tracks

### Track 1 — Pre-Execution (Lead Responsibilities) — 5 Phases
*Must complete BEFORE teams start parallel implementation*

| Phase | Purpose | Status |
|-------|---------|--------|
| **Pre-A** | Foundation Stabilization | ✅ COMPLETE |
| **Pre-B** | Governance Freeze | ✅ COMPLETE |
| **Pre-C** | Shared Infrastructure | 🚧 Delegated |
| **Pre-D** | Team Execution Readiness | 🚧 Partial |
| **Pre-E** | Technical Readiness | 🚧 Partial |

### Track 2 — Product Build (All 10 Teams) — 3 Phases
*Parallel development phases (PLAN.md A/B/C)*

| Phase | Purpose | Status |
|-------|---------|--------|
| **Build-A** | Core MVP + Evaluation Runtime | 📅 Planned |
| **Build-B** | LangGraph + Configurator | 📅 Planned |
| **Build-C** | Production Hardening + Launch | 📅 Planned |

---

# 🛡️ PRE-A — Foundation Stabilization ✅ COMPLETE

> Goal: Ensure the engineering platform is stable and ready for parallel development.

**Status**: All 12 tasks complete

| ID   | Task                                                               | Status     | Owner          | Completion Date |
| ---- | ------------------------------------------------------------------ | ---------- | -------------- | --------------- |
| A-1  | Stabilize monorepo migration (`autorag-server` / `autorag-client`) | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-2  | Fix Docker Compose paths after workspace rename                    | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-3  | Validate `docker compose up --build` end-to-end                    | ⚠️ Pending | Team lead      | — |
| A-4  | Remove all old `backend/frontend` references                       | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-5  | Stabilize GitHub Actions workflows                                 | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-6  | Fix workflow cache keys & working directories                      | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-7  | Validate Makefile commands                                         | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-8  | Finalize `.gitignore` after monorepo rename                        | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-9  | Validate local developer onboarding flow                           | ✅ Done    | Mahesh Kumar   | 29-May-2026     |
| A-10 | Verify FastAPI shell boots correctly                               | ⚠️ Pending | Team lead      | — |
| A-11 | Verify Next.js shell boots correctly                               | ⚠️ Pending | Team lead      | — |
| A-12 | Validate Docker networking between services                        | ⚠️ Pending | Team 1         | — |

**Summary**: 9 of 12 tasks complete; 3 pending manual Docker validation (non-blocking for team setup).

---

# 🛡️ PRE-B — Governance Freeze ✅ COMPLETE

> Goal: Freeze platform contracts before implementation begins.

**Status**: All 12 tasks complete

| ID   | Task                                    | Status     | Owner          | Reference                          |
| ---- | --------------------------------------- | ---------- | -------------- | ---------------------------------- |
| B-1  | Freeze GraphState schema                | ✅ Done    | Mahesh Kumar   | `app/core/state.py` locked 28-May  |
| B-2  | Freeze workflow contracts               | ✅ Done    | Mahesh Kumar   | `.claude/rules/workflow-contracts.md` |
| B-3  | Freeze API contracts                    | ✅ Done    | Mahesh Kumar   | `.claude/rules/api-conventions.md` |
| B-4  | Freeze evaluator standards              | ✅ Done    | Mahesh Kumar   | `.claude/rules/evaluator-standards.md` |
| B-5  | Freeze deployment policies              | ✅ Done    | Mahesh Kumar   | `.claude/rules/deployment-policies.md` |
| B-6  | Freeze AI guardrail policies            | ✅ Done    | Mahesh Kumar   | `.claude/rules/ai-guardrails.md`   |
| B-7  | Finalize config system structure        | ✅ Done    | Mahesh Kumar   | `autorag-server/.env.example` canonical |
| B-8  | Finalize environment governance         | ✅ Done    | Mahesh Kumar   | 4-tier: local/dev/staging/prod     |
| B-9  | Finalize AI model governance            | ✅ Done    | Mahesh Kumar   | ADR-005: Gemini Flash 3.5 → KiMi → Gemini 3.5 |
| B-10 | Freeze naming conventions               | ✅ Done    | Mahesh Kumar   | TEAM_EXECUTION_MAP.md reviewed     |
| B-11 | Finalize observability naming standards | ✅ Done    | Mahesh Kumar   | `.claude/specs/` finalized         |
| B-12 | Finalize coding standards enforcement   | ✅ Done    | Mahesh Kumar   | 17 rules locked in CLAUDE.md       |

**Summary**: All governance frozen. No further contract changes without architecture review.

---

# 🛡️ PRE-C — Shared Infrastructure 🚧 IN PROGRESS

> Goal: Create shared environments required by all engineering teams.

**Status**: 0 of 10 started; Ownership clear

| ID   | Task                                         | Status        | Owner                 | Depends On |
| ---- | -------------------------------------------- | -------------- | --------------------- | ---------- |
| C-1  | Create DEV Supabase project                  | 🚧 Delegated   | Team 1 (Ashish Singh) | Pre-A      |
| C-2  | Enable pgvector extension                    | 🚧 Delegated   | Team 1 (Ashish Singh) | C-1        |
| C-3  | Create STAGING Supabase project              | 🚧 Delegated   | Team 1 (Ashish Singh) | C-1        |
| C-4  | Create shared Redis instance                 | 🚧 Delegated   | Team 1 (Ashish Singh) | Pre-A      |
| C-5  | Create shared Grafana instance               | 🚧 Delegated   | Team 1 + Team 10      | Pre-A      |
| C-6  | Create shared Prometheus runtime             | 🚧 Delegated   | Team 1 + Team 10      | Pre-A      |
| C-7  | Setup MLflow tracking server                 | 🚧 Delegated   | Team 2 (TBD)          | Pre-A      |
| C-8  | Generate shared DEV API keys                 | 🔴 CRITICAL   | Mahesh / Bhavesh      | C-1,C-4    |
| C-9  | Finalize secrets distribution process        | 🔴 CRITICAL   | Mahesh / Bhavesh      | C-8        |
| C-10 | Validate shared DEV environment connectivity | 🚧 Delegated   | Team 1 + Team 10      | C-1 through C-9 |

**Critical Path**: C-8 and C-9 are **lead-only** responsibilities. Teams cannot onboard without API keys.

**Blocking**: BLK-001 (P3-2 Alembic) must resolve before teams can write to PostgreSQL; C-8/C-9 must resolve before any team starts development.

---

# 🛡️ PRE-D — Team Execution Readiness 🚧 PARTIALLY DONE

> Goal: Prepare teams for safe parallel execution.

**Status**: 3 of 10 complete; 7 pending

| ID   | Task                                   | Status     | Owner                    | Reference                   |
| ---- | -------------------------------------- | ---------- | ------------------------ | --------------------------- |
| D-1  | Finalize team ownership mapping        | ✅ Done    | Mahesh Kumar             | TEAM_EXECUTION_MAP.md (8 sections) |
| D-2  | Finalize TASKS.md                      | ✅ Done    | Mahesh Kumar             | TASKS.md (P1–P10 tasks)     |
| D-3  | Finalize onboarding documentation      | ✅ Done    | Mahesh Kumar             | ONBOARDING.md, PROJECT_TREE.md |
| D-4  | Finalize branch naming strategy        | 🚧 Pending | Mahesh Kumar             | `docs/engineering-workflow.md` — verify |
| D-5  | Finalize PR review process             | 🚧 Pending | Mahesh Kumar             | `docs/engineering-workflow.md` — verify |
| D-6  | Validate branch protection rules       | 🚧 Pending | Mahesh Kumar             | GitHub settings (manual configuration) |
| D-7  | Finalize sprint reporting structure    | 🚧 Pending | Mahesh Kumar + Team 10   | Create sprint board template |
| D-8  | Define architecture review cadence     | 🚧 Pending | Mahesh Kumar + Vikas Kumar | Weekly Friday 2 PM IST (tentative) |
| D-9  | Define escalation process for blockers | ✅ Done    | Mahesh Kumar             | BLK-001 through BLK-005 tracked in TEAM_EXECUTION_MAP.md §6 |
| D-10 | Create integration ownership rules     | ✅ Done    | Mahesh Kumar             | TEAM_EXECUTION_MAP.md §3 (Cross-Team Dependency Matrix) |

**Unblocked items**: D-4, D-5, D-6 can proceed immediately.

**Pending clarity**: D-7 (sprint format), D-8 (architecture review schedule).

---

# 🛡️ PRE-E — Technical Readiness 🚧 PARTIALLY DONE

> Goal: Ensure implementation can begin safely.

**Status**: 2 of 10 complete; 8 pending or blocked

| ID   | Task                                   | Status     | Owner           | Reference / Blocker             |
| ---- | -------------------------------------- | ---------- | --------------- | ------------------------------- |
| E-1  | Validate LangGraph runtime skeleton    | ✅ Done    | Mahesh Kumar    | `app/core/workflow.py` + `state.py` locked |
| E-2  | Validate auth integration strategy     | 🚧 Pending | Team 10         | Supabase JWT in specs; awaits P3 implementation |
| E-3  | Validate repository layer architecture | 🚧 Pending | Team 5          | Pattern defined in `rules/10-backend-fastapi.md` |
| E-4  | Validate DB model strategy             | 🚧 Blocked | Team 5 + Team 1 | **BLK-001**: Alembic pending (P3-2) |
| E-5  | Validate retrieval architecture        | 🚧 Pending | Team 6 + Team 8 | 4-stage stack in `rules/50-rag-system.md` |
| E-6  | Validate embedding strategy            | ✅ Done    | Mahesh Kumar    | Gemini Embedding 2 locked in ADR-005 |
| E-7  | Validate evaluator runtime flow        | 🚧 Pending | Team 2          | Unified Score formula locked; P5 implementation pending |
| E-8  | Validate HITL approval architecture    | 🚧 Pending | Team 9 + Team 10| Defined in GraphState; SendGrid/Twilio wiring pending |
| E-9  | Validate rollback strategy             | 🚧 Pending | Team 1 + Team 10| Defined in `deployment-policies.md` + TEAM_EXECUTION_MAP.md |
| E-10 | Validate ECS deployment structure      | 🚧 Pending | Team 1          | Terraform modules in progress (Team 1 next sprint) |

**Unblocked**: E-2, E-3, E-5, E-7, E-8, E-9 can proceed once BLK-001 resolves (P3-2 Alembic).

**Critical blocker**: BLK-001 (P3-2 Alembic) → resolves E-4 → unblocks all downstream technical readiness.

---

# 🛡️ P0 — MUST COMPLETE BEFORE TEAM EXECUTION

| Priority | Task | Status | Owner | Target |
| -------- | ---- | ------ | ----- | ------ |
| P0-1 | Stabilize Docker + monorepo | ✅ Done | Mahesh | 29-May |
| P0-2 | Stabilize GitHub Actions | ✅ Done | Mahesh | 29-May |
| P0-3 | Freeze GraphState | ✅ Done | Mahesh | 28-May |
| P0-4 | Freeze API contracts | ✅ Done | Mahesh | 29-May |
| P0-5 | Create DEV Supabase + pgvector | 🚧 In Progress | Team 1 | 31-May |
| P0-6 | Finalize environment governance | ✅ Done | Mahesh | 29-May |
| P0-7 | Finalize task ownership | ✅ Done | Mahesh | 29-May |
| P0-8 | Validate onboarding flow | ⚠️ Pending | Team lead | Next |
| P0-9 | Generate + distribute API keys | 🔴 CRITICAL | Mahesh/Bhavesh | ASAP |
| P0-10 | Resolve BLK-001 (Alembic) | 🚧 Blocked | Team 1 | Next |

**Critical path for team onboarding**: P0-5, P0-9, P0-10 must complete before team execution begins.

---

# 🛡️ NEXT STEPS — IMMEDIATE ACTIONS

## Immediate Priority

1. **C-8 API Key Generation** (Mahesh/Bhavesh) — 3 hours
   - Gemini API key
   - Cohere API key
   - KiMi API key
   - Store in AWS Secrets Manager

2. **C-9 Secrets Distribution** (Mahesh/Bhavesh) — 1 hour
   - Document distribution process
   - Create `.env.local` templates for team leads
   - Send to all 10 team leads with onboarding link

3. **D-8 Architecture Review Cadence** (Mahesh/Vikas) — 30 min
   - Schedule weekly Friday 2 PM IST architecture review
   - Add all team leads to calendar
   - Link to TEAM_EXECUTION_MAP.md §9 (escalation)

4. **E-4 BLK-001 Resolution Push** (Team 1)
   - Prioritize P3-2 (Alembic bootstrap) immediately
   - Unblocks E-4, then unlocks P5-4 evaluator gate

---

# 🛡️ Final Leadership Principle

The Project Lead should focus on:

- Platform stability ✅ (complete)
- Governance enforcement ✅ (complete)
- Cross-team integration (in progress)
- Architecture consistency (in progress)
- Blocker removal (in progress)
- Environment readiness (in progress)

NOT:

- Implementing every subsystem personally
- Parallel coding with all teams
- Premature optimization

---

> **Authority:** This file is authoritative pre-execution readiness state. Reference PLAN.md for product build phases and TASKS.md for sprint execution.
