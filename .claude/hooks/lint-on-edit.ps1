# .claude/hooks/lint-on-edit.ps1
# AutoRAG v2.4 — Post-Edit Quality Hook
# Runs ruff (via uv), ESLint (via pnpm), and prettier on recently modified files.
# Triggered by Claude Code PostToolUse (Write|Edit matcher in .claude/settings.json).

$ErrorActionPreference = "Continue"

Write-Host "Running AutoRAG post-edit quality check..." -ForegroundColor Cyan

# Get changed files from git working tree
try {
    $changedFiles = git diff --name-only 2>$null
    if ($LASTEXITCODE -ne 0) { throw "git diff failed" }
} catch {
    Write-Host "Git not available or not a repository. Skipping." -ForegroundColor Yellow
    Exit 0
}

if ($null -eq $changedFiles -or $changedFiles.Count -eq 0) {
    Write-Host "No modified files detected." -ForegroundColor Green
    Exit 0
}

$pyFiles  = @($changedFiles | Where-Object { $_ -match '\.py$' })
$tsFiles  = @($changedFiles | Where-Object { $_ -match '\.(ts|tsx)$' })
$fmtFiles = @($changedFiles | Where-Object { $_ -match '\.(json|md|css|scss)$' })

# ── Python: ruff via uv ──────────────────────────────────────────────────────
if ($pyFiles.Count -gt 0) {
    Write-Host "Python files changed: $($pyFiles -join ', ')" -ForegroundColor Yellow

    $uvAvailable = Get-Command uv -ErrorAction SilentlyContinue
    $ruffAvailable = Get-Command ruff -ErrorAction SilentlyContinue

    if ($uvAvailable) {
        Write-Host "  ruff format (uv)..." -ForegroundColor Gray
        uv run ruff format $pyFiles
        Write-Host "  ruff check --fix (uv)..." -ForegroundColor Gray
        uv run ruff check --fix $pyFiles
        Write-Host "  Python lint: done" -ForegroundColor Green
    } elseif ($ruffAvailable) {
        # Fallback: ruff on PATH (e.g. activated virtualenv)
        ruff format $pyFiles
        ruff check --fix $pyFiles
        Write-Host "  Python lint: done (ruff on PATH)" -ForegroundColor Green
    } else {
        Write-Host "  uv and ruff not found — skipping Python lint" -ForegroundColor Gray
    }
}

# ── TypeScript/TSX: ESLint via pnpm ─────────────────────────────────────────
if ($tsFiles.Count -gt 0) {
    Write-Host "TypeScript files changed: $($tsFiles -join ', ')" -ForegroundColor Yellow

    $pnpmAvailable = Get-Command pnpm -ErrorAction SilentlyContinue
    if ($pnpmAvailable) {
        Write-Host "  ESLint (pnpm --filter frontend lint)..." -ForegroundColor Gray
        pnpm --filter frontend lint
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ESLint: passed" -ForegroundColor Green
        } else {
            Write-Host "  ESLint: errors found — fix before committing" -ForegroundColor Red
        }
    } else {
        Write-Host "  pnpm not found — skipping ESLint" -ForegroundColor Gray
    }
}

# ── JSON / Markdown / CSS: prettier ─────────────────────────────────────────
if ($fmtFiles.Count -gt 0) {
    Write-Host "Formatting files: $($fmtFiles -join ', ')" -ForegroundColor Yellow

    $pnpmAvailable = Get-Command pnpm -ErrorAction SilentlyContinue
    $npxAvailable  = Get-Command npx  -ErrorAction SilentlyContinue

    if ($pnpmAvailable) {
        pnpm exec prettier --write $fmtFiles
        Write-Host "  Prettier: done" -ForegroundColor Green
    } elseif ($npxAvailable) {
        npx prettier --write $fmtFiles
        Write-Host "  Prettier: done (npx)" -ForegroundColor Green
    } else {
        Write-Host "  prettier not found — skipping formatting" -ForegroundColor Gray
    }
}

Write-Host "Post-edit check complete." -ForegroundColor Cyan
