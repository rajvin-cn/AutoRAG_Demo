# AutoRAG Architect v3.0 — Developer Makefile
# Usage: make <target>
# Requires: uv (Python), node/npm (TypeScript)
# Install uv: https://docs.astral.sh/uv/getting-started/installation/

.PHONY: help setup lint format typecheck test clean sync-check

help:
	@echo "AutoRAG Architect - Available Targets"
	@echo "  make setup         Install all Python dev dependencies via uv"
	@echo "  make lint          Run ruff + mypy (backend) and ESLint (frontend)"
	@echo "  make format        Auto-fix formatting: ruff (backend) + prettier (frontend)"
	@echo "  make typecheck     Run mypy (backend) and tsc --noEmit (frontend)"
	@echo "  make test          Run pytest (backend)"
	@echo "  make sync-check    Scan for stale v2.4 stack refs (blocks on failure)"
	@echo "  make clean         Remove __pycache__, .mypy_cache, .ruff_cache"

# ── Setup (one-time, run after cloning) ──────────────────────────────────────
setup:
	@echo "==> Installing Python dev dependencies (uv)"
	cd backend && uv sync --all-groups
	@echo "==> Installing Node dependencies (npm workspaces)"
	npm install
	@echo "==> Setup complete. Run: make lint"

# ── Lint ─────────────────────────────────────────────────────────────────────
lint: lint-backend lint-frontend

lint-backend:
	@echo "==> ruff check (backend)"
	cd backend && uv run ruff check app
	@echo "==> mypy (backend)"
	cd backend && uv run mypy app --ignore-missing-imports --config-file pyproject.toml

lint-frontend:
	@echo "==> ESLint (frontend)"
	npm run lint --workspace=frontend

# ── Format ───────────────────────────────────────────────────────────────────
format: format-backend format-frontend

format-backend:
	@echo "==> ruff format + fix (backend)"
	cd backend && uv run ruff format .
	cd backend && uv run ruff check --fix .

format-frontend:
	@echo "==> prettier (frontend)"
	npm run format --workspace=frontend

# ── Type Check ───────────────────────────────────────────────────────────────
typecheck: typecheck-backend typecheck-frontend

typecheck-backend:
	cd backend && uv run mypy app --ignore-missing-imports --config-file pyproject.toml

typecheck-frontend:
	npm run typecheck --workspace=frontend

# ── Test ─────────────────────────────────────────────────────────────────────
test:
	cd backend && uv run pytest -q

# ── Stack Sync Check ─────────────────────────────────────────────────────────
sync-check:
	@echo "==> Stack drift check (banned v2.4 terms)"
	@bash scripts/check-stack-sync.sh

# ── Clean ─────────────────────────────────────────────────────────────────────
clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .ruff_cache -exec rm -rf {} + 2>/dev/null || true
