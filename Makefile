# AutoRAG Architect v2.4 — Developer Makefile
# Usage: make <target>
# Requires: node/npm, python/pip

.PHONY: help lint format typecheck test clean

help:
	@echo "AutoRAG Architect - Available Targets"
	@echo "  make lint          Run ruff + mypy (backend) and ESLint (frontend)"
	@echo "  make format        Run ruff format (backend) and prettier (frontend)"
	@echo "  make typecheck     Run mypy (backend) and tsc --noEmit (frontend)"
	@echo "  make test          Run pytest (backend)"
	@echo "  make clean         Remove __pycache__, .mypy_cache, .ruff_cache"

# ── Lint ─────────────────────────────────────────────────────────────────────
lint: lint-backend lint-frontend

lint-backend:
	@echo "==> ruff check (backend)"
	cd backend && ruff check app
	@echo "==> mypy (backend)"
	cd backend && mypy app --ignore-missing-imports --config-file pyproject.toml

lint-frontend:
	@echo "==> ESLint (frontend)"
	npm run lint --workspace=frontend

# ── Format ───────────────────────────────────────────────────────────────────
format: format-backend format-frontend

format-backend:
	@echo "==> ruff format (backend)"
	cd backend && ruff format .
	cd backend && ruff check --fix .

format-frontend:
	@echo "==> prettier (frontend)"
	npm run format --workspace=frontend

# ── Type Check ───────────────────────────────────────────────────────────────
typecheck: typecheck-backend typecheck-frontend

typecheck-backend:
	cd backend && mypy app --ignore-missing-imports --config-file pyproject.toml

typecheck-frontend:
	npm run typecheck --workspace=frontend

# ── Test ─────────────────────────────────────────────────────────────────────
test:
	cd backend && pytest -q

# ── Clean ─────────────────────────────────────────────────────────────────────
clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .ruff_cache -exec rm -rf {} + 2>/dev/null || true
