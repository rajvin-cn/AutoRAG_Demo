# Engineering Workflow — AutoRAG Architect

**Version**: v2.4 | **Updated**: 17-May-2026 (IST)
**Project Leads**: Mahesh Kumar, Bhavesh Patel

> Day-to-day development workflow for all 29 engineers.
> Governance rules → [CLAUDE.md](../CLAUDE.md) | Phase execution → [PLAN.md](../PLAN.md)

---

## 1. Branch Strategy

### Three-Tier Model

```
feature/team-N-description   ← your working branch (always branch from development)
         │
    development              ← integration branch (all PRs target here)
         │
      testing                ← QA / staging validation (Tech Leads promote here)
         │
       main                  ← production only (Tech Leads merge here after ECS gate)
```

### Rules

1. Never push directly to `development`, `testing`, or `main`
2. Always branch from `development` — never from `main` or `testing`
3. Every PR must target `development` as the base branch
4. Only Mahesh Kumar / Bhavesh Patel merge `testing` → `main`

### Branch Naming Convention

```
feature/team-<N>-<short-description>

Examples:
  feature/team-4-langgraph-state
  feature/team-7-presidio-ingestion
  feature/team-9-dashboard-score-chart
```

---

## 2. Daily Development Workflow

```bash
# 1. Sync development before starting any new work
git checkout development
git pull origin development

# 2. Create your feature branch
git checkout -b feature/team-N-your-description

# 3. Write code...

# 4. Commit using make (never raw git commit on Windows — see Section 3)
make commit

# 5. Push and open PR targeting development
git push -u origin feature/team-N-your-description
gh pr create --base development --title "feat(team-N): short description"

# 6. After PR is merged — clean up
git checkout development
git pull origin development
git branch -d feature/team-N-your-description
git fetch --prune
```

---

## 3. Commit Workflow

### Always Use `make commit` on Windows

Raw `git commit` on Windows can trigger a "unstaged files detected" error from pre-commit
because LF/CRLF normalization runs during the hook and modifies files before they are staged.

`make commit` prevents this:

```bash
make commit
# What it does:
# 1. Runs pre-commit --all-files (ruff + mypy + prettier auto-fix)
# 2. Stages all auto-fixed files (git add -A)
# 3. Commits with your message
```

### Pre-commit Hooks That Run on Every Commit

| Hook | Tool | Files |
|---|---|---|
| Python linting + format | `ruff` | `*.py` |
| Python type checking | `mypy` | `backend/**/*.py` |
| Code formatting | `prettier` | `*.json`, `*.md`, `*.css`, `*.ts`, `*.tsx` |
| End-of-line normalization | `pre-commit-hooks` | All text files |

### If Pre-commit Blocks Your Commit

```bash
# Run hooks manually to see what fails
pre-commit run --all-files

# Fix reported issues, then re-stage and commit
make commit
```

---

## 4. PR Checklist

Before requesting review, verify:

- [ ] `make lint` passes — zero ruff errors, zero mypy errors, zero ESLint errors
- [ ] `make test` passes — backend pytest suite green
- [ ] `Unified Score >= 0.85` if your change affects retrieval or evaluation quality
- [ ] No `.env` files, API keys, or secrets in the diff
- [ ] No PII or raw customer data in logs, tests, or fixtures
- [ ] Alembic migration included for any schema change (`upgrade` + `downgrade`)
- [ ] OpenAPI contract updated if route signatures changed
- [ ] Relevant `specs/` or `docs/` file updated if behavior changed

---

## 5. Automation Shortcuts

These Claude Code commands automate common workflows:

| Command | What It Does |
|---|---|
| `/project:standup` | Reports your daily progress against PLAN.md phase |
| `/project:review` | Runs AI code audit against the 17 coding rules |
| `/project:fix-issue` | Helps debug a specific error with AutoRAG context |
| `/project:commit` | Prepares a v2.4-compliant commit message |
| `/project:deploy` | Triggers ECS Fargate deployment (requires `Unified Score >= 0.85`) |

Full command details: [commands/](../commands/)

---

## 6. Release Flow

```
feature/* ──► development (daily PRs)
                   │
              Code freeze
                   │
              testing (Tech Lead promotes after all Phase exit gates pass)
                   │
              QA validation + smoke tests
                   │
              main (Tech Lead merges — triggers ECS production deployment)
                   │
              AutoRAG vX.Y.Z tag created
```

### Phase Exit Gates Required Before `testing` Promotion

| Phase | Gate |
|---|---|
| Phase A complete | `/api/v1/evaluate` returns Unified Score + RAGAS + Adversarial |
| Phase B complete | LangGraph graph loop observable and resumable; Configurator UI live |
| Phase C complete | Load tests pass; `Unified Score >= 0.85` on production golden dataset |

See [PLAN.md](../PLAN.md) for detailed exit gate checklists per phase task.

---

## 7. Makefile Quick Reference

| Command | Purpose |
|---|---|
| `make commit` | Format all → stage all → commit (recommended on Windows) |
| `make lint` | Run ruff + mypy (backend) and ESLint (frontend) |
| `make lint-backend` | ruff + mypy only |
| `make lint-frontend` | ESLint only |
| `make format` | Run ruff format + prettier on all files |
| `make typecheck` | mypy (backend) + tsc (frontend) |
| `make test` | Run pytest (backend) |
| `make pre-commit` | Run all pre-commit hooks manually |
| `make install-hooks` | Install pre-commit hooks (run once after clone) |

---

## See Also

- [CLAUDE.md](../CLAUDE.md) — engineering constitution and 17 coding rules
- [rules/coding-standards.md](../rules/coding-standards.md) — full enforcement spec
- [MEMORY.md](../MEMORY.md) — L-002 for the LF/CRLF Windows fix history
- [PLAN.md](../PLAN.md) — phase execution and team ownership
