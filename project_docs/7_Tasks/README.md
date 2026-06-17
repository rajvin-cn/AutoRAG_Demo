# AutoRAG Architect — Task Execution Hub

**Phase D ACTIVE — Sprint 1 live (17-Jun-2026)** | 28 engineers · 10 teams · 5 sprints | 72 tasks total

> **New to the team?** Find your team number from your lead → click your starter kit below → follow "What to Do Right Now."

---

## 📊 Live Task Dashboard

**[→ Open autorag-task-tracker.html](autorag-task-tracker.html)** — interactive sprint board with all phases A–F, task status, team assignments, and dependency graph.

Full text execution board: [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md) (single source of truth for task status)

---

## Your Starter Kit — Find Your Team

| Team | Lead | Tasks Right Now | Starter Kit |
|------|------|----------------|-------------|
| **Team 1** | Ashish Singh | D-2 ✅ DONE — **D-23 🔴 AT RISK** (Terraform vars), D-24–D-29 (infra audit fixes) | [SPRINT1_STARTER_KIT_TEAM1.md](sprint-1/SPRINT1_STARTER_KIT_TEAM1.md) |
| **Team 2** | Mrityunjay | D-15, D-16, D-17 (Sprint 3) | [SPRINT1_STARTER_KIT_TEAM2.md](sprint-1/SPRINT1_STARTER_KIT_TEAM2.md) |
| **Team 3** | Vansh | E-2, E-3 (Sprint 4) — design now | [SPRINT1_STARTER_KIT_TEAM3.md](sprint-1/SPRINT1_STARTER_KIT_TEAM3.md) |
| **Team 4** | Vanishree | D-7 ⚡ CRITICAL, D-8, D-9 | [SPRINT1_STARTER_KIT_TEAM4.md](sprint-1/SPRINT1_STARTER_KIT_TEAM4.md) |
| **Team 5** | Vikash Kumar | D-3, D-5, D-12 — **D-19 ✅ DONE** (audit_log CheckConstraint fixed) | [SPRINT1_STARTER_KIT_TEAM5.md](sprint-1/SPRINT1_STARTER_KIT_TEAM5.md) |
| **Team 6** | Sohail Sheikh | D-10, D-11, D-13 | [SPRINT1_STARTER_KIT_TEAM6.md](sprint-1/SPRINT1_STARTER_KIT_TEAM6.md) |
| **Team 7** | Santosh V | D-5, D-6 | [SPRINT1_STARTER_KIT_TEAM7.md](sprint-1/SPRINT1_STARTER_KIT_TEAM7.md) |
| **Team 8** | Gopinadh Bapatla | D-11, D-14 | [SPRINT1_STARTER_KIT_TEAM8.md](sprint-1/SPRINT1_STARTER_KIT_TEAM8.md) |
| **Team 9** | Saurabh Kumar | E-4, E-5, E-6 (Sprint 4), F-10 (backlog) — **D-21 🔴 AT RISK** (page docstrings), D-22 (api-client types) | [SPRINT1_STARTER_KIT_TEAM9.md](sprint-1/SPRINT1_STARTER_KIT_TEAM9.md) |
| **Team 10** | Mahesh + Bhavesh | D-1 ✅ DONE, D-4, D-18 — **D-20 🔴 AT RISK** (hardcoded secrets) | [SPRINT1_STARTER_KIT_TEAM10.md](sprint-1/SPRINT1_STARTER_KIT_TEAM10.md) |

> ⚡ **Critical Path:** D-1 ✅ → D-7 (Team 4) → D-10 (Team 6) → D-15 (Team 2)
> 🔴 **Audit fixes (17-Jun-2026):** D-19 ✅ DONE | D-20 (Team 10), D-21 (Team 9), D-23 (Team 1) are AT RISK — fix alongside current sprint work.

---

## Sprint Structure

| Sprint | Tasks | Theme | Status |
|--------|-------|-------|--------|
| **Sprint 1** | D-1 to D-7 + audit D-19–D-29 | FastAPI shell + DB schemas + LangGraph core + audit fixes | 🔵 **ACTIVE** |
| **Sprint 2** | D-8 to D-12 | Vector DB + chunking adapters + embeddings | ⏳ Queued |
| **Sprint 3** | D-13 to D-18 | Hybrid search + reranking + evaluation + deploy gate | ⏳ Queued |
| **Sprint 4** | E-1 to E-8 | Closed-loop agents + Next.js dashboard + integrations | ⏳ Queued |
| **Sprint 5** | F-1 to F-10 | Production hardening + Blue-Green ECS + Launch + VS Code Extension (F-10 backlog) | ⏳ Queued |

---

## Key References — Read Before Coding

| Resource | Path | What It Contains |
|----------|------|-----------------|
| **Engineering governance** | [`.claude/CLAUDE.md`](../../.claude/CLAUDE.md) | 18 coding rules, forbidden patterns, definitions of done |
| **Execution board** | [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md) | All task IDs, owners, sprints, statuses — update after every PR |
| **Coding standards** | [`.claude/rules/`](../../.claude/rules/) | 18 numbered rules (00-99) — read the one for your layer |
| **Database schema** | [`.claude/docs/DB_SCHEMA.md`](../../.claude/docs/DB_SCHEMA.md) | All tables, columns, UUID v7 PKs, audit_log spec |
| **API spec (frozen)** | [`.claude/docs/API_SPEC.md`](../../.claude/docs/API_SPEC.md) | 14 core endpoints — do not change without architecture review |
| **GraphState ownership** | [`.claude/docs/GRAPH_STATE.md`](../../.claude/docs/GRAPH_STATE.md) | 32-field ownership registry — each agent owns specific fields |
| **RAG system rules** | [`.claude/rules/50-rag-system.md`](../../.claude/rules/50-rag-system.md) | 4-stage retrieval, chunking strategies, evaluation gates |
| **Agent specs** | [`.claude/specs/agents/`](../../.claude/specs/agents/) | One spec file per agent — read yours before implementing |
| **Tech stack** | [`.claude/specs/stack.md`](../../.claude/specs/stack.md) | Every technology choice with rationale |
| **New joiner guide** | [`project-guides/ONBOARDING.md`](../../project-guides/ONBOARDING.md) | Day 1 setup, reading order, environment checklist |
| **Environment variables** | `autorag-server/.env.dev` | Get from Mahesh / Bhavesh — never create your own |

---

## Branch + PR Rules

- All branches merge into `development` only — never `main` or `testing`
- Branch naming: `feature/<task-id>-<short-description>` (e.g., `feature/d1-fastapi-shell`)
- After merging: update task status in [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
- PR must pass `make lint` + `make test` + `npm run typecheck` before review

---

## Questions?

**Your team lead first** → **Mahesh Kumar or Bhavesh Patel** (project leads) for blockers
**Architecture questions** → read [`.claude/CLAUDE.md`](../../.claude/CLAUDE.md) → if still unclear, ask leads
