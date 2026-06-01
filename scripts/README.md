# 🔧 scripts — Bootstrap & Utility Scripts

**Version**: v3.0 | **Updated**: 31-May-2026  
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
├── check-stack-sync.sh       # Bash: Verify all services running (Docker, PostgreSQL, Redis)
├── check-stack-sync.ps1      # PowerShell: Same for Windows
└── ...
```

## Key Scripts

| Script | Purpose | OS |
|--------|---------|-----|
| `dev-setup.sh` | Install all dependencies, copy `.env.example` | Linux/macOS |
| `dev-setup.ps1` | Install all dependencies, copy `.env.example` | Windows |
| `check-stack-sync.sh` | Verify Docker stack running (containers up, ports open) | Linux/macOS |
| `check-stack-sync.ps1` | Verify Docker stack running | Windows |

## Getting Started

**New developer (macOS/Linux):**
```bash
bash scripts/dev-setup.sh      # Installs uv, npm, Python deps, creates .env
docker compose up -d            # Start local services (PostgreSQL + Redis)
bash scripts/check-stack-sync.sh # Verify everything running
```

**New developer (Windows):**
```powershell
powershell -ExecutionPolicy Bypass -File scripts/dev-setup.ps1
docker compose up -d
powershell scripts/check-stack-sync.ps1
```

**Existing developer:**
```bash
bash scripts/check-stack-sync.sh   # Verify stack is healthy
# If services down: docker compose up -d && alembic upgrade head
```

## Key Rules

- **Always run dev-setup first** — sets up `.env` and installs dependencies
- **Never commit `.env`** — only `.env.example` is committed
- **Docker must be running** — all local services run via `docker-compose.yml`

---

## 📚 Related Documentation

| Need... | Read... | Purpose |
|---------|---------|---------|
| **Day 1 setup guide** | [../project-guides/ONBOARDING.md](../project-guides/ONBOARDING.md) | Complete first-day checklist for new team members |
| **Project tree reference** | [../project-guides/PROJECT_TREE.md](../project-guides/PROJECT_TREE.md) | File-by-file navigation of entire repository |
| **Make targets** | [../Makefile](../Makefile) | lint, test, format, setup, sync-check targets |
| **Docker compose** | [../docker-compose.yml](../docker-compose.yml) | PostgreSQL, Redis, Prometheus, Grafana service definitions |
| **Infra setup** | [../project-guides/AutoRAG_Complete_Infrastructure_Setup_Guide.md](../project-guides/AutoRAG_Complete_Infrastructure_Setup_Guide.md) | Comprehensive infrastructure, CI/CD, Docker, troubleshooting |
| **Backend development** | [../autorag-server/README.md](../autorag-server/README.md) | FastAPI, LangGraph, local dev environment |
| **Frontend development** | [../autorag-client/README.md](../autorag-client/README.md) | Next.js dashboard setup and development |
| **Deployment** | [../infra/README.md](../infra/README.md) | Terraform provisioning, AWS deployment |
| **Governance** | [../.claude/CLAUDE.md](../.claude/CLAUDE.md) | Master contract, rules, definitions of done |
| **System overview** | [../README.md](../README.md) | Quick start, team roster, technology stack
