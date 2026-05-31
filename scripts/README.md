# scripts — Bootstrap & Utility Scripts

This folder contains shell scripts for local development setup, infrastructure checks, and maintenance tasks.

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

## Related Docs

- [project-guides/ONBOARDING.md](../project-guides/ONBOARDING.md) — Full Day 1 setup guide
- [Makefile](../Makefile) — Additional `make` targets (lint, test, format)
- [docker-compose.yml](../docker-compose.yml) — Service definitions (PostgreSQL, Redis, Prometheus, Grafana)
