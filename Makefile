# AutoRAG Architect v3.0 — Developer Makefile
# Usage: make <target>
# Requires: uv (Python), node/npm (TypeScript)
# Install uv: https://docs.astral.sh/uv/getting-started/installation/

.PHONY: help setup lint format typecheck test clean sync-check

help:
	@echo "AutoRAG Architect - Available Targets"
	@echo "  make setup         Install all Python dev dependencies via uv"
	@echo "  make lint          Run ruff + mypy (autorag-server) and ESLint (autorag-client)"
	@echo "  make format        Auto-fix formatting: ruff (autorag-server) + prettier (autorag-client)"
	@echo "  make typecheck     Run mypy (autorag-server) and tsc --noEmit (autorag-client)"
	@echo "  make test          Run pytest (autorag-server)"
	@echo "  make sync-check    Scan for stale v2.4 stack refs (blocks on failure)"
	@echo "  make clean         Remove __pycache__, .mypy_cache, .ruff_cache"

# ── Setup (one-time, run after cloning) ──────────────────────────────────────
setup:
	@echo "==> Installing Python dev dependencies (uv)"
	cd autorag-server && uv sync --all-groups
	@echo "==> Installing Node dependencies (npm workspaces)"
	npm install
	@echo "==> Setup complete. Run: make lint"

# ── Lint ─────────────────────────────────────────────────────────────────────
lint: lint-autorag-server lint-autorag-client

lint-autorag-server:
	@echo "==> ruff check (autorag-server)"
	cd autorag-server && uv run ruff check app
	@echo "==> mypy (autorag-server)"
	cd autorag-server && uv run mypy app --ignore-missing-imports --config-file pyproject.toml

lint-autorag-client:
	@echo "==> ESLint (autorag-client)"
	npm run lint --workspace=autorag-client

# ── Format ───────────────────────────────────────────────────────────────────
format: format-autorag-server format-autorag-client

format-autorag-server:
	@echo "==> ruff format + fix (autorag-server)"
	cd autorag-server && uv run ruff format .
	cd autorag-server && uv run ruff check --fix .

format-autorag-client:
	@echo "==> prettier (autorag-client)"
	npm run format --workspace=autorag-client

# ── Type Check ───────────────────────────────────────────────────────────────
typecheck: typecheck-autorag-server typecheck-autorag-client

typecheck-autorag-server:
	cd autorag-server && uv run mypy app --ignore-missing-imports --config-file pyproject.toml

typecheck-autorag-client:
	npm run typecheck --workspace=autorag-client

# ── Test ─────────────────────────────────────────────────────────────────────
test:
	cd autorag-server && uv run pytest -q

# ── Stack Sync Check ─────────────────────────────────────────────────────────
sync-check:
	@echo "==> Stack drift check (banned v2.4 terms)"
	@bash scripts/check-stack-sync.sh

# ── Clean ─────────────────────────────────────────────────────────────────────
clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .ruff_cache -exec rm -rf {} + 2>/dev/null || true
