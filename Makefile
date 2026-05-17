# AutoRAG Architect v2.4 — Developer Makefile
# Usage: make <target>
# Requires: uv, pnpm, pre-commit

.PHONY: help lint format typecheck test pre-commit install-hooks clean

help:
	@echo "AutoRAG Architect - Available Targets"
	@echo "  make lint          Run ruff + mypy (backend) and ESLint (frontend)"
	@echo "  make format        Run ruff format (backend) and prettier (frontend)"
	@echo "  make typecheck     Run mypy (backend) and tsc --noEmit (frontend)"
	@echo "  make test          Run pytest (backend)"
	@echo "  make pre-commit    Run all pre-commit hooks on every file"
	@echo "  make install-hooks Install pre-commit hooks into .git/hooks"
	@echo "  make clean         Remove __pycache__, .mypy_cache, .ruff_cache"

lint: lint-backend lint-frontend

lint-backend:
	@echo "==> ruff check (backend)"
	uv run --directory backend ruff check backend/app
	@echo "==> mypy (backend)"
	uv run --directory backend mypy backend/app --ignore-missing-imports --config-file backend/pyproject.toml

lint-frontend:
	@echo "==> ESLint (frontend)"
	pnpm --filter frontend lint

format: format-backend format-frontend

format-backend:
	@echo "==> ruff format (backend)"
	uv run --directory backend ruff format backend/
	uv run --directory backend ruff check --fix backend/

format-frontend:
	@echo "==> prettier (frontend)"
	pnpm exec prettier --write "frontend/src/**/*.{ts,tsx,css}" "*.{json,md,yaml,yml}"

typecheck: typecheck-backend typecheck-frontend

typecheck-backend:
	uv run --directory backend mypy backend/app --ignore-missing-imports --config-file backend/pyproject.toml

typecheck-frontend:
	pnpm --filter frontend exec tsc --noEmit

test:
	uv run --directory backend pytest -q

pre-commit:
	pre-commit run --all-files

install-hooks:
	pre-commit install

clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .ruff_cache -exec rm -rf {} + 2>/dev/null || true
