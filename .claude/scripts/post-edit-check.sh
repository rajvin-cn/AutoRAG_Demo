#!/usr/bin/env bash
# AutoRAG v2.4 — Post-Edit Project Checks (bash)
# Used by CI on Linux runners (GitHub Actions).
# Uses UV for Python, pnpm for frontend.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

echo "Running AutoRAG post-edit checks..."

# ── Backend: ruff + mypy + pytest via uv ─────────────────────────────────────
if [ -d "$ROOT/backend" ]; then
    echo "Backend checks..."

    if command -v uv &>/dev/null; then
        echo "  ruff check..."
        uv run --directory "$ROOT/backend" ruff check backend/app || { echo "  ruff: FAILED"; EXIT_CODE=1; }

        echo "  mypy..."
        uv run --directory "$ROOT/backend" mypy backend/app \
            --ignore-missing-imports \
            --config-file "$ROOT/backend/pyproject.toml" || { echo "  mypy: FAILED"; EXIT_CODE=1; }

        echo "  pytest..."
        uv run --directory "$ROOT/backend" pytest -q || { echo "  pytest: FAILED"; EXIT_CODE=1; }
    else
        echo "  uv not found — skipping backend checks"
    fi
fi

# ── Frontend: ESLint + type-check via pnpm ───────────────────────────────────
if [ -f "$ROOT/frontend/package.json" ]; then
    echo "Frontend checks..."

    if command -v pnpm &>/dev/null; then
        echo "  ESLint..."
        pnpm --filter frontend lint || { echo "  ESLint: FAILED"; EXIT_CODE=1; }

        echo "  TypeScript type check..."
        pnpm --filter frontend exec tsc --noEmit || { echo "  tsc: FAILED"; EXIT_CODE=1; }
    else
        echo "  pnpm not found — skipping frontend checks"
    fi
fi

echo "Post-edit checks complete."
exit "${EXIT_CODE:-0}"
