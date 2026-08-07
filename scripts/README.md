# 🔧 scripts — Bootstrap & Utility Scripts

*File created by Mahesh Kumar, Project Lead.*

**Version**: v4.0 | **Updated**: 21-Jul-2026  
**Owner**: All Teams (shared development utilities)

> This folder contains shell scripts for local development setup, infrastructure checks, and maintenance tasks.
> Scripts are OS-specific (bash for Linux/macOS, PowerShell for Windows).
> New developers should start here: [.claude/docs/setup.md](../.claude/docs/setup.md)

## 📋 Table of Contents

1. [What's in This Folder](#structure)
2. [Key Scripts](#key-scripts)
3. [Getting Started](#getting-started)
4. [Key Rules](#key-rules)
5. [Related Documentation](#related-docs)

---

## Structure

**One scripts/ folder for the whole repo** (consolidated 03-Aug-2026 -- the
backend-specific Python scripts below used to live in `autorag-server/scripts/`;
that folder is gone, since it's simpler to have exactly one place to look).
The four backend scripts import `app.core.*`, so they must be run from inside
`autorag-server/`'s own `uv` environment via a relative `../scripts/...` path
-- see each script's own `Usage` docstring, or the invocation pattern
`check-alert-metrics.py` already established (`cd autorag-server && uv run
python ../scripts/check-alert-metrics.py`, also how `make sync-check` calls it).

```
scripts/
│
├── dev-setup.sh                        # Bash: Install uv, npm, dependencies; verify .env is present
├── dev-setup.ps1                       # PowerShell: Same as above for Windows
├── check-stack-sync.sh                 # Bash: Scan for stale v2.4 stack references + Rule 86 violations
├── check-stack-sync.ps1                # PowerShell: Same for Windows
├── check-api-contract.sh               # Bash: Diff generated-api.ts against the live backend's OpenAPI schema
├── check-api-contract.ps1              # PowerShell: Same for Windows
├── check-alert-metrics.py              # Python: Fail if a Prometheus alert references a metric not declared in app/metrics.py (R-051 CI safeguard, 24-Jul-2026)
├── post_pr_update.py                   # Python: post-PR auto-update (stdlib only)
├── project_reset.py                    # Python: the official environment management tool -- `reset` (clean environment only), `seed-demo` (demo-ready environment), `purge-chunks` (soft-deleted pipeline chunk cleanup) subcommands. Merged 07-Aug-2026 -- absorbed reset_demo.py, seed_demo.py, and cleanup_deleted_pipeline_chunks.py into one file (backend-only import, run via ../scripts/)
├── audit_history/                      # Generated: JSON snapshots from post_pr_update.py runs (gitignored)
└── LINK_REPORT.txt                     # Generated: broken internal link report (gitignored)
```

## Key Scripts

| Script | Purpose | OS |
|--------|---------|-----|
| `dev-setup.sh` | Install all dependencies, verify `.env` is present, install pre-commit hooks | Linux/macOS |
| `dev-setup.ps1` | Same as above for Windows | Windows |
| `check-stack-sync.sh` | Scan for stale v2.4 stack references + Rule 86 governance violations | Linux/macOS |
| `check-stack-sync.ps1` | Same for Windows | Windows |
| `check-api-contract.sh` | Diff `generated-api.ts` against the live backend's OpenAPI schema | Linux/macOS |
| `check-api-contract.ps1` | Same for Windows | Windows |
| `check-alert-metrics.py` | Fail if a Prometheus alert references a metric not declared in `app/metrics.py` | All (Python) |
| `post_pr_update.py` | 9-pass post-PR sync: task status, stale refs, link validation, misplaced files, HTML tracker, report, OCR/encoding fix, CHANGELOG/ROLLBACK_STRATEGY sync, deep content audit | All |
| `project_reset.py reset` | Clean environment only -- Docker, Supabase runtime data + Storage, service restart, health checks. STOPS there, no seeding. See [Environment Management](#environment-management) below | All (Python, backend env) |
| `project_reset.py seed-demo` | Prepare a demo-ready environment: create/reuse a pipeline, upload the Ardenmoor fixture, ingest, evaluate | All (Python, backend env) |
| `project_reset.py purge-chunks` | Purge `pipeline_chunks`/`retrieval_chunks` rows for already-soft-deleted pipelines, without a full reset | All (Python, backend env) |

## Environment Management

| I want to... | Command |
|---|---|
| Start manual MVP validation | `project_reset.py reset --yes` |
| Prepare a customer demo | `project_reset.py seed-demo` |
| Clean orphaned pipeline chunks | `project_reset.py purge-chunks` |

`project_reset.py` is the official environment management tool -- three
independent subcommands, one file (merged 07-Aug-2026 from three separate
scripts: `reset_demo.py`, `seed_demo.py`, `cleanup_deleted_pipeline_chunks.py`).
`reset` and `seed-demo` were originally one combined flow; live verification
found and fixed 3 real reliability bugs in it first (duplicate backend/
frontend processes on re-run, a flaky pre-launch health check, a pipeline-
name collision with the app's own startup auto-seed -- see git history), and
once `reset` itself was proven reliable (two consecutive `reset --yes` runs:
clean wipe both times, zero duplicate processes), seeding was split into its
own `seed-demo` subcommand so the two concerns don't mix.

### Clean Environment (`reset`)

Automates Phases 1-10 of `.personal/AutoRAG Local Environment Reset Guide.md`
(Phase 12, the manual MVP demo click-through, is printed as a checklist at
the end). Reuses already-healthy backend/frontend instead of relaunching
them, wipes every runtime table (pipelines through golden-dataset/batch-
evaluation tables), cleans Supabase Storage, restarts what's missing, and
verifies real readiness (polls health endpoints, no fixed sleep) -- then
stops. Does not seed any data.

```bash
cd autorag-server
uv run python ../scripts/project_reset.py                # dry-run: reports only, deletes nothing
uv run python ../scripts/project_reset.py --yes           # wipe Supabase + Storage, restart, verify health
```

`reset` is the default subcommand (bare `project_reset.py [flags]` still
works). Dry-run by default for the Supabase/Storage steps (`--yes` required
to delete) since this project's Supabase instance is shared across every
tester; never touches `audit_log`/`users`/`organizations`/`alembic_version`.
Refuses to run unless `ENVIRONMENT=local`, or `--force` is passed.

**Use for**: development, QA, MVP validation -- the standard command before
every manual test cycle. Result: empty environment, ready for you to
manually create a pipeline, upload a document, run evaluation, and validate
every screen. There is no `seed-demo` step in the MVP validation workflow.

### Demo Environment (`seed-demo`)

```bash
cd autorag-server
uv run python ../scripts/project_reset.py seed-demo
```

Creates or reuses a pipeline, uploads the real Ardenmoor annual report
fixture (`verification/artifacts/Ardenmoor_Annual_Report_FY2025.pdf`),
ingests it, and runs a real evaluation via the live API (`POST /pipelines` →
`POST /ingest` → `POST /evaluate` → poll `/jobs/{id}` to completion) -- the
exact same code path a real user's browser session hits. No direct SQL
inserts, no fabricated scores. Ensures backend/frontend/infra are up first
(reusing already-healthy instances, same logic as `reset`'s service step),
polling for real readiness rather than a fixed sleep. Does not wipe anything
first -- run `reset --yes` beforehand for a guaranteed-clean slate underneath
it. If evaluation itself fails (e.g. a live LLM provider quota/rate-limit
issue -- a runtime dependency problem, not a defect in this script), that's
reported clearly and the command still exits 0, since pipeline creation and
document ingestion already succeeded by that point.

**Use for**: customer demos, product walkthroughs, smoke testing. Not part
of MVP validation -- run it separately, only when you need a populated
environment to show.

### Maintenance (`purge-chunks`)

```bash
cd autorag-server
uv run python ../scripts/project_reset.py purge-chunks    # targeted: soft-deleted pipelines only, any environment
```

Use only when cleaning orphaned `pipeline_chunks`/`retrieval_chunks` rows
left behind by already-soft-deleted pipelines. No `ENVIRONMENT=local`
restriction -- it only ever touches already-soft-deleted pipelines' orphaned
chunk rows, never active data. See `--help` (and `seed-demo --help`,
`purge-chunks --help`) for the full flag list on each subcommand.

## Getting Started

**New developer (macOS/Linux):**
```bash
# Get your real .env file from your lead (Mahesh Kumar) FIRST — no template
# exists to generate one from. Place it at repo root, then copy into
# autorag-server/.env and autorag-client/.env.
bash scripts/dev-setup.sh       # Installs uv, npm, Python deps, installs pre-commit
docker compose up -d             # Start the full Mode 2 stack (Redis + backend + frontend + Prometheus + Grafana + MLflow, Cloud mode)
bash scripts/check-stack-sync.sh # Verify no stale v2.4 terms in codebase
```

**New developer (Windows):**
```powershell
powershell -ExecutionPolicy Bypass -File scripts/dev-setup.ps1
docker compose up -d
powershell -File scripts/check-stack-sync.ps1
```

**Existing developer — verify stack health:**
```bash
bash scripts/check-stack-sync.sh
# If services down: docker compose up -d
# If schema missing: cd autorag-server && uv run alembic upgrade head
```

**After merging a PR (lead only):**
```bash
python scripts/post_pr_update.py --dry-run   # preview all changes
python scripts/post_pr_update.py --commit    # apply + commit to development
python scripts/post_pr_update.py --pass 7   # OCR/encoding scan only
python scripts/post_pr_update.py --pass 8   # CHANGELOG.md + ROLLBACK_STRATEGY.md sync only
```

## Key Rules

- **Get your real `.env` from your lead first** — for shared work, the lead (Mahesh Kumar) distributes the real, pre-filled file directly; for individual local testing, copy the root `.env.example` instead. Place it at repo root and copy into `autorag-server/.env` and `autorag-client/.env`
- **Then run dev-setup** — installs deps and wires pre-commit hooks
- **Never commit `.env`** — blocked by `.gitignore`; the root [`.env.example`](../.env.example) template (placeholder values only, reintroduced 17-Jul-2026) is the one `.env*` file that's safe to commit
- **Docker must be running** — Redis, backend, frontend, Prometheus, and Grafana run via `docker-compose.yml` (Cloud mode default — the database is Supabase Cloud, not a local container; see [docker-guide.md](../.claude/docs/docker-guide.md) for the local-database opt-in)
- **`check-stack-sync` runs as a pre-commit hook** (`.pre-commit-config.yaml`'s `stack-sync-check`, `always_run: true`) and via `make sync-check` — banned v2.4 terms (Presidio, GPT-4o, `pnpm`, `boto3`, `qdrant_client`, `openai` import, `trace_id` field name) will block your commit. Corrected 07-Aug-2026: this previously said "runs in CI," but no GitHub Actions workflow (`lint.yml`/`test.yml`/`security.yml`) actually invokes it — only `check-alert-metrics.py` (a separate script) is wired into `lint.yml`

## What `check-stack-sync` Detects

| Category | What It Catches |
|----------|----------------|
| **v2.4 stack** | `Presidio`, `GPT-4o`, `text-embedding-3-large`, `pnpm install/dev/run`, `import boto3`, `from qdrant_client`, `import openai` |
| **Field naming** | `trace_id` (must be `x_trace_id` per all GraphState fields and Rule 86) |
| **Qdrant** | Any reference outside `.claude/adr/` ADR files |
| **Rule 86** | Token cost arithmetic (`prompt_tokens * ...`) outside `llm_service.py` |
| **Trace naming** | `trace_id` field name (must be `x_trace_id` per all GraphState fields and Rule 86) |

---

## 📚 Related Documentation

| Need... | Read... | Purpose |
|---------|---------|---------|
| **Day 1 setup guide** | [../.claude/docs/setup.md](../.claude/docs/setup.md) | Complete first-day checklist for new team members |
| **Project tree reference** | [../project_docs/PROJECT_TREE.md](../project_docs/PROJECT_TREE.md) | File-by-file navigation of entire repository |
| **Make targets** | [../Makefile](../Makefile) | lint, test, format, setup, sync-check targets |
| **Docker compose** | [../docker-compose.yml](../docker-compose.yml) | Mode 2 service definitions -- Redis, backend, frontend, Prometheus, Grafana, MLflow (no PostgreSQL container by default; layer `docker-compose.local.yml` for an explicit local-Postgres opt-in) |
| **Infra setup** | [../project_docs/ROLLBACK_STRATEGY.md](../project_docs/ROLLBACK_STRATEGY.md) | Deployment, rollback, CI/CD, Docker, troubleshooting |
| **Backend development** | [../autorag-server/README.md](../autorag-server/README.md) | FastAPI, LangGraph, local dev environment |
| **Frontend development** | [../autorag-client/README.md](../autorag-client/README.md) | Next.js dashboard setup and development |
| **Deployment** | [../infra/README.md](../infra/README.md) | Terraform provisioning, AWS deployment |
| **Governance** | [../.claude/CLAUDE.md](../.claude/CLAUDE.md) | Master contract, rules, definitions of done |
| **System overview** | [../README.md](../README.md) | Quick start, team roster, technology stack
