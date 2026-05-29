#!/usr/bin/env bash
set -euo pipefail

echo "AutoRAG Architect v3.0 — local dev bootstrap"

if ! command -v npm >/dev/null 2>&1; then
  echo "npm is required (Node.js 20+). Install from https://nodejs.org" >&2
  exit 1
fi

if ! command -v uv >/dev/null 2>&1; then
  echo "uv is required (Python package manager). Install from https://docs.astral.sh/uv/" >&2
  echo "  curl -LsSf https://astral.sh/uv/install.sh | sh" >&2
  exit 1
fi

# Copy .env files from examples if not already present
if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "Created .env from .env.example — fill in SUPABASE_URL, GEMINI_API_KEY etc."
fi

if [ ! -f autorag-server/.env ] && [ -f autorag-server/.env.example ]; then
  cp autorag-server/.env.example autorag-server/.env
  echo "Created autorag-server/.env from autorag-server/.env.example"
fi

if [ ! -f autorag-client/.env ] && [ -f autorag-client/.env.example ]; then
  cp autorag-client/.env.example autorag-client/.env
  echo "Created autorag-client/.env from autorag-client/.env.example"
fi

echo "Installing npm workspace dependencies (frontend + vscode-extension)..."
npm install

echo "Installing backend Python dependencies (via uv)..."
uv sync --all-groups

if command -v docker >/dev/null 2>&1; then
  echo "Starting local infrastructure (PostgreSQL + Redis)..."
  docker compose up -d
  echo "PostgreSQL (port 5432) and Redis (port 6379) started."
  echo "Note: Supabase Vector (pgvector) is accessed remotely — set SUPABASE_URL + SUPABASE_KEY in .env"
else
  echo "Warning: Docker not found. Start PostgreSQL + Redis manually before running the backend." >&2
fi

echo ""
echo "Done. To start the project:"
echo "  Terminal 1 (backend):  cd autorag-server && uv run uvicorn app.main:app --reload"
echo "  Terminal 2 (frontend): npm run dev --workspace=autorag-client"
echo "  Or all at once:        npm run dev"
echo ""
echo "See README.md for full setup guide."
