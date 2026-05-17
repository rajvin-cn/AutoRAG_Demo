# AutoRAG v2.4 — Post-Edit Project Checks (PowerShell)
# Used by CI on Windows runners and optionally invoked manually.
# Uses UV for Python, pnpm for frontend.

$ErrorActionPreference = "Continue"
$root = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent

Write-Host "Running AutoRAG post-edit checks..." -ForegroundColor Cyan

# ── Backend: ruff + mypy + pytest via uv ─────────────────────────────────────
if (Test-Path "$root\backend") {
    Write-Host "Backend checks..." -ForegroundColor Yellow

    $uvAvailable = Get-Command uv -ErrorAction SilentlyContinue
    if ($uvAvailable) {
        Write-Host "  ruff check..." -ForegroundColor Gray
        uv run --directory "$root\backend" ruff check backend/app
        if ($LASTEXITCODE -ne 0) { Write-Host "  ruff: FAILED" -ForegroundColor Red }

        Write-Host "  mypy..." -ForegroundColor Gray
        uv run --directory "$root\backend" mypy backend/app --ignore-missing-imports --config-file "$root\backend\pyproject.toml"
        if ($LASTEXITCODE -ne 0) { Write-Host "  mypy: FAILED" -ForegroundColor Red }

        Write-Host "  pytest..." -ForegroundColor Gray
        uv run --directory "$root\backend" pytest -q
        if ($LASTEXITCODE -ne 0) { Write-Host "  pytest: FAILED" -ForegroundColor Red }
    } else {
        Write-Host "  uv not found — skipping backend checks" -ForegroundColor Gray
    }
}

# ── Frontend: ESLint + type-check via pnpm ───────────────────────────────────
if (Test-Path "$root\frontend\package.json") {
    Write-Host "Frontend checks..." -ForegroundColor Yellow

    $pnpmAvailable = Get-Command pnpm -ErrorAction SilentlyContinue
    if ($pnpmAvailable) {
        Write-Host "  ESLint..." -ForegroundColor Gray
        pnpm --filter frontend lint
        if ($LASTEXITCODE -ne 0) { Write-Host "  ESLint: FAILED" -ForegroundColor Red }

        Write-Host "  TypeScript type check..." -ForegroundColor Gray
        pnpm --filter frontend exec tsc --noEmit
        if ($LASTEXITCODE -ne 0) { Write-Host "  tsc: FAILED" -ForegroundColor Red }
    } else {
        Write-Host "  pnpm not found — skipping frontend checks" -ForegroundColor Gray
    }
}

Write-Host "Post-edit checks complete." -ForegroundColor Cyan
