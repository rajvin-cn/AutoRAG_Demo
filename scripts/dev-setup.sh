#!/usr/bin/env bash
set -euo pipefail

echo "AutoRAG Architect — local dev bootstrap (Phase 1)"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm is required. Install from https://pnpm.io/installation" >&2
  exit 1
fi

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "Created .env from .env.example at project root"
fi

if [ ! -f backend/.env ] && [ -f backend/.env.example ]; then
  cp backend/.env.example backend/.env
  echo "Created backend/.env from backend/.env.example"
fi

if [ ! -f frontend/.env ] && [ -f frontend/.env.example ]; then
  cp frontend/.env.example frontend/.env
  echo "Created frontend/.env from frontend/.env.example"
fi

echo "Installing monorepo workspace dependencies..."
pnpm install

echo "Installing backend Python dependencies via uv..."
if command -v uv >/dev/null 2>&1; then
  (cd backend && uv sync --all-groups)
else
  echo "Warning: uv not found. Install https://docs.astral.sh/uv/getting-started/ then manually run: cd backend && uv sync --all-groups" >&2
fi

if command -v docker >/dev/null 2>&1; then
  docker-compose up -d
  echo "PostgreSQL, Qdrant, and Redis started (docker-compose)."
else
  echo "Warning: Docker not found; start Postgres/Qdrant/Redis manually when ready." >&2
fi

echo "Done. Next: pnpm dev | make start | see README.md"
