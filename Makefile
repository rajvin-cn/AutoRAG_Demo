# AutoRAG Architect v2.4 — Developer Makefile
# Usage: make <target>
# Requires: uv, pnpm, pre-commit

.PHONY: help lint format typecheck test commit pre-commit install-hooks clean

help:
	@echo "AutoRAG Architect - Available Targets"
	@echo "  make commit        Format all files, stage fixes, then open git commit"
	@echo "  make lint          Run ruff + mypy (backend) and ESLint (frontend)"
	@echo "  make format        Run ruff format (backend) and prettier (all)"
	@echo "  make typecheck     Run mypy (backend) and tsc --noEmit (frontend)"
	@echo "  make test          Run pytest (backend)"
	@echo "  make pre-commit    Run all pre-commit hooks on every file"
	@echo "  make install-hooks Install pre-commit hooks into .git/hooks"
	@echo "  make clean         Remove __pycache__, .mypy_cache, .ruff_cache"

# ── Recommended commit workflow ───────────────────────────────────────────────
# Formats everything, stages all fixes, then commits.
# Eliminates the "unstaged files conflict with hook auto-fixes" warning.
commit:
	@echo "==> Formatting all files..."
	pre-commit run --all-files || true
	@echo "==> Staging all changes (including auto-fixes)..."
	git add -A
	@echo "==> Committing..."
	git commit

# ── Lint ─────────────────────────────────────────────────────────────────────
lint: lint-backend lint-frontend

lint-backend:
	@echo "==> ruff check (backend)"
	uv run --directory backend ruff check backend/app
	@echo "==> mypy (backend)"
	uv run --directory backend mypy backend/app --ignore-missing-imports --config-file backend/pyproject.toml

lint-frontend:
	@echo "==> ESLint (frontend)"
	pnpm --filter frontend lint

# ── Format ───────────────────────────────────────────────────────────────────
format: format-backend format-frontend

format-backend:
	@echo "==> ruff format (backend)"
	uv run --directory backend ruff format backend/
	uv run --directory backend ruff check --fix backend/

format-frontend:
	@echo "==> prettier"
	pre-commit run prettier --all-files || true

# ── Type Check ───────────────────────────────────────────────────────────────
typecheck: typecheck-backend typecheck-frontend

typecheck-backend:
	uv run --directory backend mypy backend/app --ignore-missing-imports --config-file backend/pyproject.toml

typecheck-frontend:
	pnpm --filter frontend exec tsc --noEmit

# ── Test ─────────────────────────────────────────────────────────────────────
test:
	uv run --directory backend pytest -q

# ── Pre-commit ───────────────────────────────────────────────────────────────
pre-commit:
	pre-commit run --all-files

install-hooks:
	pre-commit install

# ── Clean ─────────────────────────────────────────────────────────────────────
clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .ruff_cache -exec rm -rf {} + 2>/dev/null || true
