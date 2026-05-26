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
if ((-not (Test-Path ".env")) -and (Test-Path ".env.example")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created .env from .env.example — fill in SUPABASE_URL, GEMINI_API_KEY etc." -ForegroundColor Green
}

if ((-not (Test-Path "backend/.env")) -and (Test-Path "backend/.env.example")) {
  Copy-Item "backend/.env.example" "backend/.env"
  Write-Host "Created backend/.env from backend/.env.example" -ForegroundColor Green
}

if ((-not (Test-Path "frontend/.env")) -and (Test-Path "frontend/.env.example")) {
  Copy-Item "frontend/.env.example" "frontend/.env"
  Write-Host "Created frontend/.env from frontend/.env.example" -ForegroundColor Green
}

Write-Host "Installing npm workspace dependencies (frontend + vscode-extension)..." -ForegroundColor Yellow
npm install

Write-Host "Installing backend Python dependencies (via uv)..." -ForegroundColor Yellow
uv sync --all-groups

if (Get-Command docker -ErrorAction SilentlyContinue) {
  Write-Host "Starting local infrastructure (PostgreSQL + Redis)..." -ForegroundColor Yellow
  docker compose up -d
  Write-Host "PostgreSQL (port 5432) and Redis (port 6379) started." -ForegroundColor Green
  Write-Host "Note: Supabase Vector (pgvector) is accessed remotely — set SUPABASE_URL + SUPABASE_KEY in .env" -ForegroundColor DarkCyan
} else {
  Write-Warning "Docker not found. Start PostgreSQL + Redis manually before running the backend."
}

Write-Host ""
Write-Host "Done. To start the project:" -ForegroundColor Cyan
Write-Host "  Terminal 1 (backend):  cd backend; uv run uvicorn app.main:app --reload"
Write-Host "  Terminal 2 (frontend): npm run dev --workspace=frontend"
Write-Host "  Or all at once:        npm run dev"
Write-Host ""
Write-Host "See README.md for full setup guide." -ForegroundColor DarkCyan
