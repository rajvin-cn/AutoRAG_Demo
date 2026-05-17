#!/usr/bin/env bash
# ESLint pre-commit hook — graceful if pnpm not on PATH
set -euo pipefail

if ! command -v pnpm &>/dev/null; then
    echo "pnpm not found on PATH — skipping ESLint (run manually: pnpm --filter frontend lint)"
    exit 0
fi

pnpm --filter frontend lint
