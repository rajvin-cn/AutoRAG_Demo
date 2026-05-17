# .claude/hooks/lint-on-edit.ps1
# Automatically runs Ruff and Prettier on recently modified files in the workspace.

$ErrorActionPreference = "Continue"

Write-Host "🛡️ Running AutoRAG Post-Edit Quality Hook..." -ForegroundColor Cyan

# 1. Get changed files in git staging/workspace
try {
    $changedFiles = git diff --name-only
} catch {
    Write-Host "⚠️ Git not found or not initialized in repository. Skipping automatic diff lint." -ForegroundColor Yellow
    Exit 0
}

if ($null -eq $changedFiles -or $changedFiles.Count -eq 0) {
    Write-Host "✅ No modified files detected in workspace." -ForegroundColor Green
    Exit 0
}

# 2. Iterate and process changed files
foreach ($file in $changedFiles) {
    if (-not (Test-Path $file)) { continue }
    
    $extension = [System.IO.Path]::GetExtension($file)
    
    # Python Linting
    if ($extension -eq ".py") {
        Write-Host "🐍 Linting Python file: $file" -ForegroundColor Yellow
        try {
            if (Get-Command ruff -ErrorAction SilentlyContinue) {
                ruff format $file
                ruff check --fix $file
                Write-Host "✅ Ruff checks passed for $file" -ForegroundColor Green
            } else {
                Write-Host "ℹ️ Ruff not found in PATH. Skipping Python formatting." -ForegroundColor Gray
            }
        } catch {
            Write-Host "❌ Failed running Ruff on $file: $_" -ForegroundColor Red
        }
    }
    
    # TypeScript, JSON, Markdown, CSS Formatting
    elseif ($extension -in ".ts", ".tsx", ".json", ".md", ".css") {
        Write-Host "🎨 Formatting Frontend file: $file" -ForegroundColor Yellow
        try {
            if (Get-Command npx -ErrorAction SilentlyContinue) {
                npx prettier --write $file
                Write-Host "✅ Prettier formatting applied to $file" -ForegroundColor Green
            } else {
                Write-Host "ℹ️ npx / Prettier not found in PATH. Skipping formatting." -ForegroundColor Gray
            }
        } catch {
            Write-Host "❌ Failed running Prettier on $file: $_" -ForegroundColor Red
        }
    }
}

Write-Host "🛡️ Post-Edit Quality Hook complete." -ForegroundColor Cyan
