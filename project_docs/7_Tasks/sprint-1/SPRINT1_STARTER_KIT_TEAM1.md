# Sprint 1 Starter Kit — Team 1 (Lead: Ashish Singh)

**Phase**: D — Sprint 1 | **Status**: D-2 DONE (SQL bootstrap complete)
**Updated**: 09-Jun-2026 | **Prepared by**: Mahesh Kumar (Coord)
**Live Dashboard**: [autorag-task-tracker.html](../autorag-task-tracker.html) | **Execution Board**: [.claude/TASK_TRACKER.md](../../../.claude/TASK_TRACKER.md) | **Hub**: [7_Tasks/README.md](../README.md)

---

## Team Members

| Name | Role | GitHub Handle |
|------|------|---------------|
| Ashish Singh | Lead — Infrastructure & DB Bootstrap | @ashish |

---

## What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Verify D-2** — Open Supabase Dashboard → SQL Editor → confirm all 9 tables exist (`pipelines`, `pipeline_runs`, `documents`, `retrieval_chunks`, `evaluation_runs`, `deployments`, `audit_log`, `jobs`, `checkpoints`)
3. **Sprint 1 ongoing** — Monitor D-1 (Team 10) completion; your next tasks are F-1/F-2/F-3/F-4/F-6/F-9 in Sprint 5
4. **Read your kit** — especially the Phase D next tasks and Sprint 5 preview below

---

## Your Sprint 1 Tasks

### D-2 — Alembic Database Bootstrap ✅ DONE

**Branch**: `feature/alembic-bootstrap`
**Status**: COMPLETE — executed via SQL workaround

**What was done:**
The Alembic CLI could not run against Supabase's connection pooler in the dev environment. The schema was bootstrapped by running `autorag-server/migrations/autorag_schema_supabase.sql` directly in the Supabase SQL Editor (Dashboard → SQL Editor → New Query).

**This SQL file is equivalent to running**: `alembic upgrade head` (migrations 0001 → 0004)

**What it created:**
- Extensions: `pgcrypto`, `vector`
- 9 tables: `organizations`, `users`, `pipelines`, `pipeline_versions`, `evaluation_runs`, `retrieval_chunks`, `experiment_runs`, `deployments`, `audit_log`
- All indexes (including GIN on JSONB columns)
- INSERT-ONLY trigger on `audit_log` (UPDATE/DELETE permanently blocked)

---

## Your Action Items

### Verify the schema is in place (Day 1)

1. Open [https://supabase.com/dashboard/project/uibqmwoofkviwrqjwtji](https://supabase.com/dashboard/project/uibqmwoofkviwrqjwtji)
2. Navigate to: **Table Editor** or **Database → Tables**
3. Confirm all 9 tables exist:
   - [ ] `organizations`
   - [ ] `users`
   - [ ] `pipelines`
   - [ ] `pipeline_versions`
   - [ ] `evaluation_runs`
   - [ ] `retrieval_chunks`
   - [ ] `experiment_runs`
   - [ ] `deployments`
   - [ ] `audit_log`
4. Navigate to **Database → Extensions** and confirm:
   - [ ] `pgcrypto` enabled
   - [ ] `vector` enabled
5. Navigate to **Database → Functions** and confirm:
   - [ ] `block_audit_log_mutation` function exists
6. Navigate to **Database → Triggers** and confirm:
   - [ ] `trg_audit_log_block_update` on `audit_log`
   - [ ] `trg_audit_log_block_delete` on `audit_log`

### Document verification result

After confirming, update the task tracker:
- Set D-2 status to ✅ DONE in `.claude/TASK_TRACKER.md`
- Add a comment in the GitHub issue (if open) confirming 9 tables verified

### If any table is missing

Re-run the SQL bootstrap file in Supabase SQL Editor:
```
autorag-server/migrations/autorag_schema_supabase.sql
```
The file uses `CREATE TABLE IF NOT EXISTS` — safe to re-run without side effects.

---

## Environment Setup

**Keys you need** (from `autorag-server/.env.dev` — get from Mahesh/Bhavesh):

```
SUPABASE_DB_URL=postgresql://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?ssl=require
```

**Services to start** (for local testing only):
```bash
docker compose up -d   # PostgreSQL local mirror + Redis
```

**You do NOT need** the full FastAPI server running for verification — the Supabase dashboard is sufficient.

---

## Dependencies

D-2 is complete. Team 1 has no blocking dependencies.

Teams depending on D-2 being DONE:
- Team 5 (D-3, D-5, D-12) — can now start
- Team 10 (D-4 audit_log) — depends on schema existing

---

## Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Log in to Supabase dashboard and verify 9 tables
- [ ] Verify `pgcrypto` and `vector` extensions active
- [ ] Verify `block_audit_log_mutation` trigger function exists
- [ ] Confirm verification in TASK_TRACKER.md
- [ ] Slack/WhatsApp Mahesh confirming D-2 verification complete

---

## Key Files to Read

| File | Why |
|------|-----|
| `autorag-server/migrations/autorag_schema_supabase.sql` | The SQL that was executed — understand what's in the schema |
| `.claude/docs/DB_SCHEMA.md` | Frozen contract — all schema decisions are locked here |
| `.claude/rules/30-database-postgres.md` | DB coding rules (UUID v7, audit_log INSERT ONLY, org_id scoping) |
| `.claude/specs/database.md` | Deep technical spec for the data layer |

---

## 🚨 MANDATORY — Before You Raise a PR

> ⚠️ **CI will automatically block your merge if any of these fail.**
> Run every step locally BEFORE raising a PR. No exceptions.

---

### ✅ Step 1 — Lint Check
```bash
cd autorag-server
uv run ruff check app
```
🟢 **Expected:** `All checks passed!`
🔴 **If it fails:** Fix every ruff error before continuing. Do not suppress errors without understanding them.

---

### ✅ Step 2 — Run All Tests
```bash
uv run pytest tests/ -q
```
🟢 **Expected:** `X passed, 0 failed`
🔴 **If any test fails:** Fix your code. Do NOT raise a PR with failing tests.

---

### ✅ Step 3 — Type Check
```bash
uv run mypy app
```
🟢 **Expected:** `Success: no issues found`
🔴 **If it fails:** Add proper type annotations. Mypy errors = CI errors.

---

### ✅ Step 4 — Branch Rule *(non-negotiable)*

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` branch | PR → `main` |
| Branch name: `feature/your-task` | PR → `testing` |
| One task per branch | Mix multiple tasks in one branch |

---

### 🏁 One-Line Final Check
```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```
> 💡 **If CI turns 🔴 red after your PR** — do NOT ask leads to merge. Fix the issue, push to the same branch, CI re-runs automatically.

---

## How to Update the Task Tracker

File: `.claude/TASK_TRACKER.md`

Find the D-2 row and change status from `PENDING` to `DONE`:
```
| D-2 | Alembic bootstrap | ... | ✅ DONE |
```

Branch: always commit to `development` branch only.

---

## Questions?

Slack / WhatsApp → **Mahesh Kumar** (lead coord)
Technical DB questions → refer to `.claude/docs/DB_SCHEMA.md` and `.claude/specs/database.md`
