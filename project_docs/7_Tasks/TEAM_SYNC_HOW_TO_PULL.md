# AutoRAG Architect — Team Sync: Pull Latest Changes

**Date**: 09-Jun-2026 | **Branch**: `development` | **Sent by**: Mahesh Kumar

---

## New Files Added — Pull Now

Phase C is 100% complete. The `development` branch now has Sprint 1 Starter Kits and the DB schema. Every team member must pull before starting Phase D work.

---

## Step 1 — Pull the Latest

```bash
# Save any work in progress
git stash

# Switch to development branch
git checkout development

# Pull latest changes
git pull origin development

# Restore your work if needed
git stash pop
```

---

## Step 2 — Find Your Starter Kit

After pulling, open the file for your team:

| Team | Lead | File | Your Tasks |
|------|------|------|------------|
| Team 1 | Ashish Singh | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM1.md` | D-2 (Alembic migrations) |
| Team 2 | Mrityunjay | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM2.md` | D-15, D-16, D-17 (Evaluator — Sprint 3) |
| Team 3 | Vansh | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM3.md` | C-9b (frontend env) → Sprint 4 prep |
| Team 4 | Vanishree | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM4.md` | D-7 (LangGraph — critical path) |
| Team 5 | Vikash Kumar | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM5.md` | D-3, D-5, D-12 (Ingestion) |
| Team 6 | Sohail Sheikh | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM6.md` | D-10, D-11, D-13 (Retrieval) |
| Team 7 | Santosh V | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM7.md` | D-5, D-6 (PII Masking + Parser) |
| Team 8 | Gopinadh Bapatla | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM8.md` | D-11, D-14 (Chunking + Reranker — Sprint 2 prep) |
| Team 9 | Saurabh Kumar | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM9.md` | Frontend scaffold → Sprint 4 prep |
| Team 10 | Mahesh / Bhavesh | `project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM10.md` | D-1 (critical path), D-4 |

---

## What's in Your Starter Kit

Each kit contains:
- Your assigned task IDs, branch names, and acceptance criteria
- Which `.env.dev` keys you need
- Dependency table (what to wait for before starting)
- Day-1 checklist
- Key spec files to read before coding

---

## Other New Files

| File | What It Is |
|------|-----------|
| `autorag-server/migrations/autorag_schema_supabase.sql` | 9-table schema — already run in Supabase dev. Team 1 verifies it. |
| `.claude/TASK_TRACKER.md` | Updated task board — Phase C = 100% DONE, Phase D = ACTIVE |
| `project_docs/7_Tasks/autorag-task-tracker.html` | Visual dashboard — open in browser to see Phase D sprint board |

---

## What to Do Right Now

| Team | Status | Action |
|------|--------|--------|
| **Team 10** | No blockers | Start D-1 (`feature/fastapi-shell`) **today** — critical path |
| **Team 4** | Waiting for D-1 | Read kit, design GraphState interfaces — start D-7 the moment D-1 merges |
| **Team 5** | No blockers | Start D-3 (`feature/backend-core-schema`) |
| **Team 7** | Waiting for D-3 | Read kit, design parser + PII masker interfaces — start D-5/D-6 when D-3 merges |
| **Team 1** | No blockers | Verify D-2 schema in Supabase dashboard (Tables tab) |
| **Team 6** | Waiting for D-1 | Read kit, design D-10 vector client interfaces while waiting |
| **Team 8** | Waiting for D-10 | Read kit, design chunking + reranker interfaces — starts Sprint 2 |
| **Team 3** | Complete C-9b | Populate `autorag-client/.env.dev`, verify dashboard loads at `localhost:3000` |
| **Team 9** | No blockers | Scaffold Next.js structure + build reusable components (`feature/nextjs-scaffold`) |
| **Team 2** | Waiting for D-1–D-14 | Read kit, set up dev environment — implements Sprint 3 |

---

## Questions?

- Task questions → **Mahesh Kumar** or **Bhavesh Patel**
- Env keys → Get `autorag-server/.env.dev` from **Mahesh / Bhavesh** directly
- Spec questions → Read `.claude/rules/` and `.claude/specs/` first, then ask

> **Team 10 note**: D-1 FastAPI shell is the critical path. Teams 4, 6, 7 are all waiting on it. Start immediately.
