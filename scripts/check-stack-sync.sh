#!/usr/bin/env bash
# check-stack-sync.sh — AutoRAG v3.0 Stack Drift Checker
# Scans the project for banned old-stack terms that indicate stale v2.4 references.
# Exits 1 (blocks commit) if any are found outside of intentionally preserved files.
#
# Run manually:  bash scripts/check-stack-sync.sh
# Runs via:      make sync-check
#                git pre-commit hook (via .pre-commit-config.yaml)

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Terms that must NOT appear in active files
BANNED_TERMS=(
  "Presidio"
  "GPT-4o"
  "text-embedding-3-large"
  "uv sync"
  "pnpm install"
  "pnpm dev"
  "pnpm run"
)

# Files/paths intentionally preserved with old-stack references (excluded from scan)
EXCLUDE_PATTERNS=(
  ".claude/adr/002-qdrant.md"
  ".claude/adr/005-supabase.md"
  "project_docs/AutoRAG_Architect_Architecture_Guide_v2.md"
  "project_docs/6_LLD/AutoRAG-LLD-v1.0.md"
  "project_docs/3_PRD/AutoRAG_PRD_v2_4.md"
  "mydocs/AutoRAG_Architect_Architecture_Guide_v2.md"
  "mydocs/Architecture_videos/"
  "node_modules/"
  ".git/"
  "scripts/check-stack-sync.sh"
  "scripts/check-stack-sync.ps1"
)

# Build grep exclude args
GREP_EXCLUDES=()
for pattern in "${EXCLUDE_PATTERNS[@]}"; do
  GREP_EXCLUDES+=("--exclude-dir=$(basename "$pattern")")
done

FOUND=0

echo "AutoRAG v3.0 — Stack Sync Check"
echo "================================"

for term in "${BANNED_TERMS[@]}"; do
  # Search across md, yml, yaml, py, ts, tsx, tf, sh, ps1 files
  results=$(grep -rn \
    --include="*.md" --include="*.yml" --include="*.yaml" \
    --include="*.py" --include="*.ts" --include="*.tsx" \
    --include="*.tf" --include="*.sh" --include="*.ps1" \
    "$term" . 2>/dev/null || true)

  # Filter out excluded paths
  filtered=""
  while IFS= read -r line; do
    skip=false
    for excl in "${EXCLUDE_PATTERNS[@]}"; do
      if [[ "$line" == *"$excl"* ]]; then
        skip=true
        break
      fi
    done
    if [ "$skip" = false ] && [ -n "$line" ]; then
      filtered+="$line"$'\n'
    fi
  done <<< "$results"

  if [ -n "$filtered" ]; then
    echo ""
    echo "❌ BANNED TERM FOUND: '$term'"
    echo "$filtered"
    FOUND=1
  fi
done

# Special check: "Qdrant" outside of ADRs
qdrant_results=$(grep -rn \
  --include="*.md" --include="*.yml" --include="*.py" \
  --include="*.ts" --include="*.tf" --include="*.sh" \
  "Qdrant" . 2>/dev/null || true)

filtered_qdrant=""
while IFS= read -r line; do
  skip=false
  for excl in "${EXCLUDE_PATTERNS[@]}"; do
    if [[ "$line" == *"$excl"* ]]; then
      skip=true; break
    fi
  done
  # Also skip the checker scripts themselves
  [[ "$line" == *"check-stack-sync"* ]] && skip=true
  if [ "$skip" = false ] && [ -n "$line" ]; then
    filtered_qdrant+="$line"$'\n'
  fi
done <<< "$qdrant_results"

if [ -n "$filtered_qdrant" ]; then
  echo ""
  echo "❌ BANNED TERM FOUND: 'Qdrant' (use 'Supabase Vector (pgvector)' instead)"
  echo "$filtered_qdrant"
  FOUND=1
fi

echo ""
if [ "$FOUND" -eq 0 ]; then
  echo "✅ Stack sync: all files consistent — no stale v2.4 references found."
  exit 0
else
  echo "🚫 Stack sync FAILED — fix the above references before committing."
  echo "   Intentionally preserved files (ADRs, LLD, PRD) are excluded from this check."
  exit 1
fi
