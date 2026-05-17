$ErrorActionPreference = "Stop"

Write-Host "AutoRAG Architect — local dev bootstrap (Phase 1)" -ForegroundColor Cyan

if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
  Write-Error "pnpm is required. Install from https://pnpm.io/installation"
  exit 1
}
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Warning "Docker not found; skip compose until Docker Desktop (or engine) is installed."
}

if ((-not (Test-Path ".env")) -and (Test-Path ".env.example")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created .env from .env.example at project root" -ForegroundColor Green
}

# Also handle backend and frontend .env files
if ((-not (Test-Path "backend/.env")) -and (Test-Path "backend/.env.example")) {
  Copy-Item "backend/.env.example" "backend/.env"
  Write-Host "Created backend/.env from backend/.env.example" -ForegroundColor Green
}
if ((-not (Test-Path "frontend/.env")) -and (Test-Path "frontend/.env.example")) {
  Copy-Item "frontend/.env.example" "frontend/.env"
  Write-Host "Created frontend/.env from frontend/.env.example" -ForegroundColor Green
}

Write-Host "Installing monorepo workspace dependencies..." -ForegroundColor Yellow
pnpm install

Push-Location backend
Write-Host "Installing backend Python dependencies via uv..." -ForegroundColor Yellow
if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
  Write-Warning "uv not found. Install: https://docs.astral.sh/uv/getting-started/`n  Then run manually: cd backend && uv sync --all-groups"
} else {
  uv sync --all-groups
}
Pop-Location

if (Get-Command docker -ErrorAction SilentlyContinue) {
  docker-compose up -d
  Write-Host "PostgreSQL, Qdrant, and Redis started (docker-compose)." -ForegroundColor Green
}

Write-Host "Done. Next: pnpm dev  |  make start  |  see README.md" -ForegroundColor Cyan
