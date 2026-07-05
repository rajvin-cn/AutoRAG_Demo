# 🔧 scripts — Bootstrap & Utility Scripts

**Version**: v3.0 | **Updated**: 05-Jul-2026  
**Owner**: All Teams (shared development utilities)

> This folder contains shell scripts for local development setup, infrastructure checks, and maintenance tasks.
> Scripts are OS-specific (bash for Linux/macOS, PowerShell for Windows).
> New developers should start here: [project-guides/ONBOARDING.md](../project-guides/ONBOARDING.md)

## 📋 Table of Contents

1. [What's in This Folder](#structure)
2. [Key Scripts](#key-scripts)
3. [Getting Started](#getting-started)
4. [Key Rules](#key-rules)
5. [Related Documentation](#related-docs)

---

## Structure

```
scripts/
│
├── dev-setup.sh             # Bash: Install uv, npm, dependencies; setup .env
├── dev-setup.ps1            # PowerShell: Same as above for Windows
├── check-stack-sync.sh      # Bash: Scan for stale v2.4 stack references + Rule 86 violations
├── check-stack-sync.ps1     # PowerShell: Same for Windows
├── post_pr_update.py        # Python: 8-pass post-PR auto-update (stdlib only)
└── LINK_REPORT.txt          # Generated: broken internal link report (gitignored)
```

## Key Scripts

| Script | Purpose | OS |
|--------|---------|-----|
| `dev-setup.sh` | Install all dependencies, copy env templates, install pre-commit hooks | Linux/macOS |
| `dev-setup.ps1` | Same as above for Windows | Windows |
| `check-stack-sync.sh` | Scan for stale v2.4 stack references + Rule 86 governance violations | Linux/macOS |
| `check-stack-sync.ps1` | Same for Windows | Windows |
| `post_pr_update.py` | 8-pass post-PR sync: task status, stale refs, link validation, misplaced files, HTML tracker, OCR/encoding fix, CHANGELOG/ROLLBACK_STRATEGY sync | All |

## Getting Started

**New developer (macOS/Linux):**
```bash
bash scripts/dev-setup.sh       # Installs uv, npm, Python deps, creates .env, installs pre-commit
docker compose up -d             # Start local services (PostgreSQL + Redis)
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

- **Always run dev-setup first** — sets up `.env` files, installs deps, and wires pre-commit hooks
- **Get real `.env` values from your lead** — scripts copy templates only; fill in SUPABASE_URL, EURI_API_KEY etc. from Mahesh/Bhavesh
- **Never commit `.env`** — only `.env.example`, `.env.dev.example`, `.env.staging.example` are committed
- **Docker must be running** — all local services (PostgreSQL, Redis) run via `docker-compose.yml`
- **`check-stack-sync` runs in CI** — banned v2.4 terms (Custom PII Detection & Masking Functions, Gemini Flash 3.5, pnpm, boto3, qdrant) will block your PR

## What `check-stack-sync` Detects

| Category | What It Catches |
|----------|----------------|
| **v2.4 stack** | `Custom PII Detection & Masking Functions`, `Gemini Flash 3.5`, `text-embedding-3-large`, `pnpm *`, `import boto3`, `from qdrant_client`, `import openai` |
| **Qdrant** | Any reference outside `.claude/adr/` ADR files |
| **Rule 86** | Token cost arithmetic (`prompt_tokens * ...`) outside `llm_service.py` |
| **Trace naming** | `trace_id` field name (must be `x_trace_id` per all GraphState fields and Rule 86) |

---

## 📚 Related Documentation

| Need... | Read... | Purpose |
|---------|---------|---------|
| **Day 1 setup guide** | [../project-guides/ONBOARDING.md](../project-guides/ONBOARDING.md) | Complete first-day checklist for new team members |
| **Project tree reference** | [../project-guides/PROJECT_TREE.md](../project-guides/PROJECT_TREE.md) | File-by-file navigation of entire repository |
| **Make targets** | [../Makefile](../Makefile) | lint, test, format, setup, sync-check targets |
| **Docker compose** | [../docker-compose.yml](../docker-compose.yml) | PostgreSQL, Redis, Prometheus, Grafana service definitions |
| **Infra setup** | [../project-guides/ROLLBACK_STRATEGY.md](../project-guides/ROLLBACK_STRATEGY.md) | Deployment, rollback, CI/CD, Docker, troubleshooting |
| **Backend development** | [../autorag-server/README.md](../autorag-server/README.md) | FastAPI, LangGraph, local dev environment |
| **Frontend development** | [../autorag-client/README.md](../autorag-client/README.md) | Next.js dashboard setup and development |
| **Deployment** | [../infra/README.md](../infra/README.md) | Terraform provisioning, AWS deployment |
| **Governance** | [../.claude/CLAUDE.md](../.claude/CLAUDE.md) | Master contract, rules, definitions of done |
| **System overview** | [../README.md](../README.md) | Quick start, team roster, technology stack
