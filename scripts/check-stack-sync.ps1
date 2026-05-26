# check-stack-sync.ps1 — AutoRAG v3.0 Stack Drift Checker (Windows/PowerShell)
# Scans the project for banned old-stack terms that indicate stale v2.4 references.
# Exits 1 (blocks commit) if any are found outside of intentionally preserved files.
#
# Run manually:  pwsh -File scripts/check-stack-sync.ps1
# Runs via:      make sync-check

$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

# Terms that must NOT appear in active files
$bannedTerms = @(
  'Presidio',
  'GPT-4o',
  'text-embedding-3-large',
  'uv sync',
  'pnpm install',
  'pnpm dev',
  'pnpm run'
)

# Paths intentionally preserved with old-stack references (excluded from scan)
$excludedPaths = @(
  '.claude\adr\002-qdrant.md',
  '.claude\adr\005-supabase.md',
  'project_docs\AutoRAG_Architect_Architecture_Guide_v2.md',
  'project_docs\6_LLD\AutoRAG-LLD-v1.0.md',
  'project_docs\3_PRD\AutoRAG_PRD_v2_4.md',
  'mydocs\AutoRAG_Architect_Architecture_Guide_v2.md',
  'mydocs\Architecture_videos',
  'node_modules',
  '.git',
  'scripts\check-stack-sync'
)

$extensions = @('*.md','*.yml','*.yaml','*.py','*.ts','*.tsx','*.tf','*.sh','*.ps1')

$found = $false

Write-Host "AutoRAG v3.0 — Stack Sync Check" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

function Test-Excluded($filePath) {
  foreach ($excl in $excludedPaths) {
    if ($filePath -like "*$excl*") { return $true }
  }
  return $false
}

# Check banned terms
foreach ($term in $bannedTerms) {
  $hits = @()
  foreach ($ext in $extensions) {
    Get-ChildItem -Recurse -Filter $ext -ErrorAction SilentlyContinue | ForEach-Object {
      if (-not (Test-Excluded $_.FullName)) {
        $matches = Select-String -Path $_.FullName -Pattern ([regex]::Escape($term)) -ErrorAction SilentlyContinue
        if ($matches) { $hits += $matches }
      }
    }
  }
  if ($hits.Count -gt 0) {
    Write-Host ""
    Write-Host "❌ BANNED TERM FOUND: '$term'" -ForegroundColor Red
    $hits | ForEach-Object { Write-Host "   $($_.Filename):$($_.LineNumber)  $($_.Line.Trim())" -ForegroundColor Yellow }
    $found = $true
  }
}

# Special check: Qdrant outside of ADRs
$qdrantHits = @()
foreach ($ext in $extensions) {
  Get-ChildItem -Recurse -Filter $ext -ErrorAction SilentlyContinue | ForEach-Object {
    if (-not (Test-Excluded $_.FullName)) {
      $matches = Select-String -Path $_.FullName -Pattern 'Qdrant' -ErrorAction SilentlyContinue
      if ($matches) { $qdrantHits += $matches }
    }
  }
}
if ($qdrantHits.Count -gt 0) {
  Write-Host ""
  Write-Host "❌ BANNED TERM FOUND: 'Qdrant' (use 'Supabase Vector (pgvector)' instead)" -ForegroundColor Red
  $qdrantHits | ForEach-Object { Write-Host "   $($_.Filename):$($_.LineNumber)  $($_.Line.Trim())" -ForegroundColor Yellow }
  $found = $true
}

Write-Host ""
if (-not $found) {
  Write-Host "✅ Stack sync: all files consistent — no stale v2.4 references found." -ForegroundColor Green
  exit 0
} else {
  Write-Host "🚫 Stack sync FAILED — fix the above references before committing." -ForegroundColor Red
  Write-Host "   Intentionally preserved files (ADRs, LLD, PRD) are excluded from this check." -ForegroundColor DarkCyan
  exit 1
}
