# dev-setup.ps1 — AutoRAG v3.0 local dev bootstrap (Windows/PowerShell)
# Updated: 17-Jun-2026
$ErrorActionPreference = "Stop"

Write-Host "AutoRAG Architect v3.0 — local dev bootstrap" -ForegroundColor Cyan

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Error "npm is required (Node.js 20+). Install from https://nodejs.org"
  exit 1
}

if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
  Write-Error "uv is required (Python package manager). Install from https://docs.astral.sh/uv/"
  Write-Host "  Run: powershell -ExecutionPolicy ByPass -c `"irm https://astral.sh/uv/install.ps1 | iex`"" -ForegroundColor Yellow
  exit 1
}

# Copy .env files from examples if not already present
# NOTE: For dev environment, get .env.dev from your lead (Mahesh/Bhavesh).
# These copies only create local templates — fill in real values before running.
if ((-not (Test-Path ".env")) -and (Test-Path ".env.example")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created .env from .env.example — fill in SUPABASE_URL, GEMINI_API_KEY etc." -ForegroundColor Green
}

if (-not (Test-Path "autorag-server/.env")) {
  if (Test-Path "autorag-server/.env.dev.example") {
    Copy-Item "autorag-server/.env.dev.example" "autorag-server/.env"
    Write-Host "Created autorag-server/.env from autorag-server/.env.dev.example — fill in real values" -ForegroundColor Green
  } elseif (Test-Path "autorag-server/.env.example") {
    Copy-Item "autorag-server/.env.example" "autorag-server/.env"
    Write-Host "Created autorag-server/.env from autorag-server/.env.example" -ForegroundColor Green
  }
}

if (-not (Test-Path "autorag-client/.env")) {
  if (Test-Path "autorag-client/.env.dev.example") {
    Copy-Item "autorag-client/.env.dev.example" "autorag-client/.env"
    Write-Host "Created autorag-client/.env from autorag-client/.env.dev.example" -ForegroundColor Green
  } elseif (Test-Path "autorag-client/.env.example") {
    Copy-Item "autorag-client/.env.example" "autorag-client/.env"
    Write-Host "Created autorag-client/.env from autorag-client/.env.example" -ForegroundColor Green
  }
}

Write-Host "Installing npm workspace dependencies (frontend + vscode-extension)..." -ForegroundColor Yellow
npm install

Write-Host "Installing backend Python dependencies (via uv)..." -ForegroundColor Yellow
Push-Location autorag-server
uv sync --all-groups
Pop-Location

Write-Host "Installing pre-commit hooks (lint + stack-sync run before every commit)..." -ForegroundColor Yellow
if (Get-Command uv -ErrorAction SilentlyContinue) {
  uv run pre-commit install
} else {
  pre-commit install
}

if (Get-Command docker -ErrorAction SilentlyContinue) {
  Write-Host "Starting local infrastructure (PostgreSQL + Redis)..." -ForegroundColor Yellow
  docker compose up -d
  Write-Host "PostgreSQL (port 5432) and Redis (port 6379) started." -ForegroundColor Green
  Write-Host "Note: Supabase Vector (pgvector) is accessed remotely — set SUPABASE_URL + SUPABASE_KEY in .env" -ForegroundColor DarkCyan
} else {
  Write-Warning "Docker not found. Start PostgreSQL + Redis manually before running the backend."
}

Write-Host ""
Write-Host "✅ Setup complete. To start the project:" -ForegroundColor Cyan
Write-Host "  Terminal 1 (backend):  cd autorag-server; uv run uvicorn app.main:app --reload"
Write-Host "  Terminal 2 (frontend): npm run dev --workspace=autorag-client"
Write-Host "  Or all at once:        npm run dev"
Write-Host ""
Write-Host "Verify everything is working:" -ForegroundColor Cyan
Write-Host "  http://localhost:3000           — Next.js dashboard"
Write-Host "  http://localhost:8000/health    — FastAPI health check"
Write-Host "  http://localhost:8000/docs      — Swagger UI (14 endpoints)"
Write-Host ""
Write-Host "See project-guides/ONBOARDING.md for the full setup guide." -ForegroundColor DarkCyan
