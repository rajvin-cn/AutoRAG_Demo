# AutoRAG Post-Edit Project Checks (PowerShell)
Write-Host "Running project checks..." -ForegroundColor Cyan

# 1. Backend Checks
if (Test-Path "backend") {
    Set-Location "backend"
    if (Test-Path "requirements.txt") {
        Write-Host "Running backend checks (pytest)..." -ForegroundColor Yellow
        python -m pytest -q
    }
    Set-Location ..
}

# 2. Frontend Checks
if (Test-Path "frontend") {
    Set-Location "frontend"
    if (Test-Path "package.json") {
        Write-Host "Running frontend checks (lint)..." -ForegroundColor Yellow
        npm run lint
    }
    Set-Location ..
}

Write-Host "Checks complete." -ForegroundColor Green
