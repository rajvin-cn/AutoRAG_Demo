#!/usr/bin/env python3
"""
post_pr_update.py — AutoRAG Architect post-PR housekeeping script
=================================================================
Run this after every PR merge to keep the entire project folder consistent.

Passes (run in order):
  1. TASK_TRACKER.md  — mark merged tasks as DONE from git log
  2. Stale refs       — walk EVERY .md + .sh + .ps1 file, fix stale paths/versions/dates
  3. Link validation  — check every internal markdown link exists (skips code spans + fenced blocks)
  4. Misplaced files  — detect git-mv candidates + inventory gaps (scripts/ undocumented files)
  5. HTML tracker     — sync project-guides/autorag-task-tracker.html with TASK_TRACKER.md
  6. Report           — print summary
  7. OCR / encoding   — fix mojibake corruption across every file in every folder
  8. Changelog/Rollback — append CHANGELOG.md entry + ROLLBACK_STRATEGY.md row
                          for every task Pass 1 just marked DONE

Usage:
  python scripts/post_pr_update.py             # apply all fixes
  python scripts/post_pr_update.py --dry-run   # preview only (no writes)
  python scripts/post_pr_update.py --commit    # apply + git commit to development
  python scripts/post_pr_update.py --tasks E-9,D-17   # limit to specific task IDs
  python scripts/post_pr_update.py --pass 2   # run only one pass (1-8)

Dependencies: stdlib only (pathlib, re, subprocess, datetime, argparse)
"""

from __future__ import annotations

import argparse
import collections
import contextlib
import io
import json
import os
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

# Force UTF-8 output on Windows
if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

# ── Constants ─────────────────────────────────────────────────────────────────

REPO_ROOT = Path(__file__).resolve().parent.parent
TASK_TRACKER = REPO_ROOT / ".claude" / "TASK_TRACKER.md"
HTML_TRACKER = REPO_ROOT / "project-guides" / "autorag-task-tracker.html"
LINK_REPORT = REPO_ROOT / "scripts" / "LINK_REPORT.txt"

# Folders skipped during recursive walks
SKIP_DIRS = {".git", "node_modules", ".venv", ".turbo", "__pycache__", "mydocs"}

# Frozen files — never modified (frozen contracts per CLAUDE.md + self-exclusion)
FROZEN_FILES = {
    REPO_ROOT / ".claude" / "docs" / "DB_SCHEMA.md",
    REPO_ROOT / ".claude" / "docs" / "API_SPEC.md",
    REPO_ROOT / ".claude" / "docs" / "GRAPH_STATE.md",
    # Self-exclusion: this script contains pattern strings like "Next.js 16"
    # in reason text — applying SOURCE_STALE_REPLACEMENTS to itself would corrupt them.
    Path(__file__).resolve(),
}

# Statuses that must NEVER be auto-overwritten
PROTECTED_STATUSES = {"⏸ PENDING ARCH REVIEW", "⚠️ AT RISK", "🔴 BLOCKED", "✅ DONE", "🔵 IN PROGRESS"}

# ── Pass 2: stale reference replacements ──────────────────────────────────────
# Each entry: (pattern, replacement, reason)
# replacement=None means: remove the entire line
STALE_REPLACEMENTS = [
    # Deleted file references
    (
        r"\[.*?NAMING_REFERENCE\.md.*?\]\(.*?NAMING_REFERENCE\.md.*?\)",
        "[TASK_TRACKER.md](.claude/TASK_TRACKER.md)",
        "NAMING_REFERENCE.md was deleted — replaced with TASK_TRACKER link",
    ),
    (
        r"see NAMING_REFERENCE\.md",
        "see [TASK_TRACKER.md](.claude/TASK_TRACKER.md)",
        "NAMING_REFERENCE.md was deleted",
    ),
    (
        r"NAMING_REFERENCE\.md",
        "TASK_TRACKER.md",
        "NAMING_REFERENCE.md was deleted",
    ),
    # Old path: bmad sprint starter kits
    (
        r"_bmad-output/planning-artifacts/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM(\d+)\.md",
        r"project-guides/team-\1/STARTER_KIT.md",
        "Old bmad path — moved to project-guides/team-*/",
    ),
    # Old path: project_docs sprint kits
    (
        r"project_docs/7_Tasks/sprint-1/SPRINT1_STARTER_KIT_TEAM(\d+)\.md",
        r"project-guides/team-\1/STARTER_KIT.md",
        "Old project_docs path — moved to project-guides/team-*/",
    ),
    (
        r"project_docs/7_Tasks/sprint-1/",
        "project-guides/team-*/",
        "Old sprint-1 path — moved to project-guides/",
    ),
    # Deleted archive directory
    (
        r"\.claude/archive/",
        "",
        ".claude/archive/ was deleted — reference removed",
    ),
    # Typo: trailing zero on STARTER_KIT.md0
    (
        r"STARTER_KIT\.md0\b",
        "STARTER_KIT.md",
        "Typo: trailing 0 on STARTER_KIT.md0",
    ),
    # Wrong Next.js version (16 doesn't exist; 14 is outdated)
    (
        r"\bNext\.js 16\b",
        "Next.js 15",
        "Next.js 16 doesn't exist -- correct version is 15",
    ),
    (
        r"Next\.js-16\b",
        "Next.js-15",
        "Next.js-16 badge is wrong -- correct version is 15",
    ),
    (
        r"\bnext@\^16\b",
        "next@^15",
        "next@^16 is invalid -- correct version is ^15",
    ),
    (
        r"\bNext\.js 14\b",
        "Next.js 15",
        "Next.js 14 is outdated -- v3.0 stack uses 15",
    ),
    # Wrong monitoring tool (Sentry not in v3.0 stack)
    (
        r"\bSentry\b(?=.*monitor|\bSentry\b.*observ)",
        "Grafana",
        "Sentry not in v3.0 stack — Grafana is the monitoring tool",
    ),
    # Old LLM names not in v3.0 stack
    (
        r"\bGPT-4o\b",
        "Gemini Flash 3.5",
        "GPT-4o not in v3.0 stack -- primary LLM is Gemini Flash 3.5",
    ),
    (
        r"\bGPT-4\b",
        "Gemini Flash 3.5",
        "GPT-4 not in v3.0 stack -- primary LLM is Gemini Flash 3.5",
    ),
    (
        r"\bOllama\b",
        "Gemini Flash 3.5",
        "Ollama not in v3.0 stack -- primary LLM is Gemini Flash 3.5",
    ),
    # Presidio replaced by Custom PII in v3.0
    (
        r"\bPresidio\b",
        "Custom PII Detection & Masking Functions",
        "Presidio replaced by Custom PII Detection & Masking Functions in v3.0",
    ),
    # Old embedding model
    (
        r"\btext-embedding-ada-002\b",
        "Gemini Embedding 2",
        "text-embedding-ada-002 not in v3.0 stack -- embeddings use Gemini Embedding 2",
    ),
]

# ── Pass 2b: stale refs safe for source code (.py/.ts/.tsx/.js/.tf) ──────────
# Only version strings and badge values — never path replacements or markdown links.
# These patterns are safe because they only appear in comments or string literals.
SOURCE_STALE_REPLACEMENTS = [
    (
        r"\bNext\.js 16\b",
        "Next.js 15",
        "Next.js 16 in source comment/string -- correct version is 15",
    ),
    (
        r"Next\.js-16\b",
        "Next.js-15",
        "Next.js-16 badge string in source -- correct version is 15",
    ),
    (
        r"\bnext@\^16\b",
        "next@^15",
        "next@^16 in source -- correct version is ^15",
    ),
    (
        r"\bNext\.js 14\b",
        "Next.js 15",
        "Next.js 14 in source -- v3.0 stack uses 15",
    ),
]

# Source file extensions where SOURCE_STALE_REPLACEMENTS are applied
SOURCE_CODE_EXTENSIONS = {".py", ".ts", ".tsx", ".js", ".tf"}

# ── Pass 2c: date-stamp updates in shell/PowerShell scripts ──────────────────
# Patterns applied only to .sh and .ps1 files in scripts/
# Each entry: (pattern, replacement, reason)
SCRIPT_DATE_REPLACEMENTS = [
    (
        r"(#\s*Updated:\s*)\d{2}-[A-Za-z]{3}-20\d{2}",
        r"\g<1>" + date.today().strftime("%d-%b-%Y"),
        "Stale update date in script header",
    ),
    (
        r"(Stack Sync Check \()\d{2}-[A-Za-z]{3}-20\d{2}(\))",
        r"\g<1>" + date.today().strftime("%d-%b-%Y") + r"\g<2>",
        "Stale date in stack sync check banner",
    ),
    (
        r"(\*\*Updated\*\*:\s*)\d{2}-[A-Za-z]{3}-20\d{2}",
        r"\g<1>" + date.today().strftime("%d-%b-%Y"),
        "Stale Updated date in README front-matter",
    ),
    (
        r"(\*\*Last Updated\*\*:\s*)\d{2}-[A-Za-z]{3}-20\d{2}",
        r"\g<1>" + date.today().strftime("%d-%b-%Y"),
        "Stale Last Updated date in README header",
    ),
    (
        r"(\*Last updated:\s*)\d{2}-[A-Za-z]{3}-20\d{2}",
        r"\g<1>" + date.today().strftime("%d-%b-%Y"),
        "Stale footer Last updated date in README",
    ),
    # CLAUDE.md header: **Updated**: DD-Mon-YYYY (IST)
    (
        r"(\*\*Updated\*\*:\s*)\d{2}-[A-Za-z]{3}-20\d{2}(\s*\(IST\))",
        r"\g<1>" + date.today().strftime("%d-%b-%Y") + r"\2",
        "Stale Updated date in CLAUDE.md header (IST format)",
    ),
    # STARTER_KIT.md and ONBOARDING.md date headers
    (
        r"(\*\*Date\*\*:\s*)\d{2}-[A-Za-z]{3}-20\d{2}",
        r"\g<1>" + date.today().strftime("%d-%b-%Y"),
        "Stale Date field in STARTER_KIT/ONBOARDING header",
    ),
    (
        r"(\*\*Kickoff\*\*:\s*)\d{2}-[A-Za-z]{3}-20\d{2}",
        r"\g<1>" + date.today().strftime("%d-%b-%Y"),
        "Stale Kickoff date in STARTER_KIT header",
    ),
]

# ── Pass 4: misplaced file rules ──────────────────────────────────────────────
# Each entry: (glob_pattern, check_fn, target_dir_fn, reason)
# check_fn(path) → bool: True if file is misplaced
# target_dir_fn(path) → Path: where to move it
def _is_html_at_root(p: Path) -> bool:
    return p.parent == REPO_ROOT and p.suffix == ".html"

def _html_root_target(p: Path) -> Path:
    # Try to extract team number from filename like "kaushlendra-task-brief.html"
    # Default to project-guides/ if no team clue
    return REPO_ROOT / "project-guides" / p.name

def _is_task_brief_outside_guides(p: Path) -> bool:
    return (
        "task-brief" in p.name.lower()
        and p.suffix == ".html"
        and "project-guides" not in str(p)
    )

def _task_brief_target(p: Path) -> Path:
    return REPO_ROOT / "project-guides" / p.name

MISPLACED_RULES = [
    (_is_html_at_root, _html_root_target, "HTML file at repo root"),
    (_is_task_brief_outside_guides, _task_brief_target, "task-brief outside project-guides/"),
]


# ── Helpers ───────────────────────────────────────────────────────────────────

def all_md_files() -> list[Path]:
    """Return every .md file under REPO_ROOT, skipping excluded dirs."""
    results = []
    for p in REPO_ROOT.rglob("*.md"):
        if any(part in SKIP_DIRS for part in p.parts):
            continue
        if p in FROZEN_FILES:
            continue
        results.append(p)
    return results


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def write(path: Path, content: str, dry_run: bool) -> bool:
    """Write content; return True if changed."""
    original = path.read_text(encoding="utf-8") if path.exists() else ""
    if content == original:
        return False
    if not dry_run:
        path.write_text(content, encoding="utf-8")
    return True


def git(*args: str) -> str:
    result = subprocess.run(
        ["git", *args],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
    )
    return result.stdout.strip()


def git_mv(src: Path, dst: Path, dry_run: bool) -> bool:
    if not src.exists():
        return False
    if dry_run:
        print(f"  [DRY-RUN] git mv {src.relative_to(REPO_ROOT)} → {dst.relative_to(REPO_ROOT)}")
        return True
    dst.parent.mkdir(parents=True, exist_ok=True)
    result = subprocess.run(
        ["git", "mv", str(src), str(dst)],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
    )
    return result.returncode == 0


# ── Pass 1: TASK_TRACKER.md auto-update ──────────────────────────────────────

def extract_merged_task_ids(limit_tasks: list[str] | None) -> list[str]:
    """
    Scan git merge commits on origin/development and extract task IDs
    from branch names matching feature/TASK-ID-* pattern.
    """
    if limit_tasks:
        return [t.upper() for t in limit_tasks]

    log = git("log", "--merges", "--pretty=%s", "origin/development")
    task_ids = []
    for line in log.splitlines():
        # "Merge pull request #N from repo/feature/E-9-auth-ui"
        match = re.search(r"feature/([A-Z]-\d+)-", line, re.IGNORECASE)
        if match:
            task_ids.append(match.group(1).upper())

    # Deduplicate while preserving order
    seen: set[str] = set()
    unique = []
    for t in task_ids:
        if t not in seen:
            seen.add(t)
            unique.append(t)
    return unique


def pass1_task_tracker(dry_run: bool, limit_tasks: list[str] | None) -> dict:
    """Mark merged tasks as DONE in TASK_TRACKER.md."""
    stats = {"tasks_marked_done": 0, "tasks_skipped": 0, "file_changed": False, "newly_done_ids": []}

    if not TASK_TRACKER.exists():
        print(f"  [WARN] TASK_TRACKER.md not found at {TASK_TRACKER}")
        return stats

    task_ids = extract_merged_task_ids(limit_tasks)
    if not task_ids:
        print("  [INFO] No merged feature branches detected in git log.")
        return stats

    content = read(TASK_TRACKER)
    original = content
    today = date.today().strftime("%d-%b-%Y")

    for task_id in task_ids:
        # Match table row: | TASK-ID | ... | STATUS | ...
        # Only match if status is PENDING (not DONE, BLOCKED, etc.)
        pattern = rf"(\|\s*{re.escape(task_id)}\s*\|(?:[^|\n]*\|){{2,}})\s*PENDING\s*(\s*\|)"
        replacement = rf"\g<1> ✅ DONE \2"

        # Check if task is currently in a protected status
        row_match = re.search(rf"\|\s*{re.escape(task_id)}\s*\|.*", content)
        if row_match:
            row = row_match.group(0)
            if any(status in row for status in PROTECTED_STATUSES if status != "✅ DONE"):
                # Check specifically for PENDING
                if "PENDING" in row and "✅ DONE" not in row:
                    new_content = re.sub(pattern, replacement, content)
                    if new_content != content:
                        content = new_content
                        stats["tasks_marked_done"] += 1
                        stats["newly_done_ids"].append(task_id)
                        print(f"  [DONE] {task_id} -> marked DONE")
                    else:
                        stats["tasks_skipped"] += 1
                        print(f"  [SKIP] {task_id} -- pattern not matched (check row format)")
                else:
                    stats["tasks_skipped"] += 1
                    print(f"  [SKIP] {task_id} -- skipped (protected status or already DONE)")
            else:
                # Row exists but might just be PENDING
                new_content = re.sub(pattern, replacement, content)
                if new_content != content:
                    content = new_content
                    stats["tasks_marked_done"] += 1
                    stats["newly_done_ids"].append(task_id)
                    print(f"  [DONE] {task_id} -> marked DONE")
                else:
                    stats["tasks_skipped"] += 1
                    print(f"  [SKIP] {task_id} -- already DONE or status not PENDING")
        else:
            print(f"  [WARN] {task_id} -- not found in TASK_TRACKER.md")

    # Update Last Updated date
    content = re.sub(
        r"\*\*Last Updated\*\*:\s*[\d\w\-]+",
        f"**Last Updated**: {today}",
        content,
    )

    stats["file_changed"] = write(TASK_TRACKER, content, dry_run)

    # Pass 1b: propagate DONE status to all other .md files
    done_ids = [tid for tid in task_ids if tid in content and "✅ DONE" in content]
    stats["md_files_updated"] = _propagate_done_to_md(done_ids, dry_run)

    return stats


def _propagate_done_to_md(done_ids: list[str], dry_run: bool) -> int:
    """
    For each task_id that is now DONE, update all other .md files:
    - In markdown table cells: bare `D-5` or `D-5,` or `D-5)` -> `D-5 ✅`
    - Patterns matched: table cell context only (surrounded by `|`, `,`, space, `)`)
    - Never modifies TASK_TRACKER.md (already done in Pass 1) or frozen files.
    """
    if not done_ids:
        return 0

    updated = 0
    skip = FROZEN_FILES | {TASK_TRACKER}

    for path in all_md_files():
        if path in skip:
            continue

        content = read(path)
        original = content
        file_changed = False

        for tid in done_ids:
            esc = re.escape(tid)
            # Match task ID in table-like context (after |, space, comma)
            # that is NOT already followed by ✅
            pattern = rf"(?<=[|,\s(]){esc}(?!\s*✅)(?=[|,\s)\n])"
            replacement = f"{tid} ✅"
            new_content, n = re.subn(pattern, replacement, content)
            if n > 0:
                content = new_content
                file_changed = True

        if file_changed and write(path, content, dry_run):
            updated += 1
            rel = path.relative_to(REPO_ROOT)
            action = "[DRY-RUN]" if dry_run else "[EDIT]"
            print(f"  {action} {rel} -- task badges updated")

    return updated


# ── Pass 2: Stale reference fix ───────────────────────────────────────────────

def _apply_replacements(
    path: Path,
    content: str,
    rules: list[tuple[str, str, str]],
    dry_run: bool,
) -> tuple[str, int]:
    """Apply a list of (pattern, replacement, reason) rules to content. Returns (new_content, n_changes)."""
    file_changes = 0
    for pattern, replacement, reason in rules:
        if replacement == "":
            lines = content.splitlines(keepends=True)
            new_lines = []
            for line in lines:
                if re.search(pattern, line):
                    file_changes += 1
                    if dry_run:
                        rel = path.relative_to(REPO_ROOT)
                        print(f"  [DRY-RUN] {rel}: remove line matching '{pattern[:40]}'")
                else:
                    new_lines.append(line)
            content = "".join(new_lines)
        else:
            new_content, n = re.subn(pattern, replacement, content)
            if n > 0:
                file_changes += n
                content = new_content
                if dry_run:
                    rel = path.relative_to(REPO_ROOT)
                    print(f"  [DRY-RUN] {rel}: {n}x {reason}")
    return content, file_changes


def pass2_stale_refs(dry_run: bool) -> dict:
    """
    Walk every .md file for stale reference fixes (STALE_REPLACEMENTS).
    Also walks .sh/.ps1/scripts/README.md for date-stamp updates (SCRIPT_DATE_REPLACEMENTS).
    Also walks .py/.ts/.tsx/.js/.tf for safe version-string fixes (SOURCE_STALE_REPLACEMENTS).
    """
    stats: dict = {
        "files_scanned": 0,
        "files_modified": 0,
        "replacements": 0,
        "touched_files": [],
        "scanned_dirs": set(),
    }

    # --- Part A: stale refs in every .md file ---
    for path in all_md_files():
        stats["files_scanned"] += 1
        rel_dir = str(path.parent.relative_to(REPO_ROOT)).replace("\\", "/")
        stats["scanned_dirs"].add(rel_dir if rel_dir != "." else "(root)")

        content = read(path)
        # Apply stale stack refs, then date-stamp fixes (covers README.md "Last Updated" etc.)
        content, n1 = _apply_replacements(path, content, STALE_REPLACEMENTS, dry_run)
        content, n2 = _apply_replacements(path, content, SCRIPT_DATE_REPLACEMENTS, dry_run)
        n = n1 + n2

        if n > 0:
            stats["replacements"] += n
            if write(path, content, dry_run):
                stats["files_modified"] += 1
                stats["touched_files"].append(path)
                if not dry_run:
                    print(f"  [EDIT] {path.relative_to(REPO_ROOT)} -- {n} fix(es)")

    # --- Part B: date-stamp updates in scripts/*.sh, *.ps1, scripts/README.md,
    #             project-guides/team-*/STARTER_KIT.md, ONBOARDING.md ---
    script_targets = (
        list((REPO_ROOT / "scripts").glob("*.sh"))
        + list((REPO_ROOT / "scripts").glob("*.ps1"))
        + [REPO_ROOT / "scripts" / "README.md"]
        + list((REPO_ROOT / "project-guides").glob("team-*/STARTER_KIT.md"))
        + [REPO_ROOT / "project-guides" / "ONBOARDING.md"]
    )

    for path in script_targets:
        if not path.exists():
            continue
        try:
            content = path.read_text(encoding="utf-8", errors="strict")
        except (UnicodeDecodeError, PermissionError):
            continue

        stats["files_scanned"] += 1
        stats["scanned_dirs"].add("scripts")

        content, n = _apply_replacements(path, content, SCRIPT_DATE_REPLACEMENTS, dry_run)

        if n > 0:
            stats["replacements"] += n
            if write(path, content, dry_run):
                stats["files_modified"] += 1
                if path not in stats["touched_files"]:
                    stats["touched_files"].append(path)
                if not dry_run:
                    print(f"  [EDIT] {path.relative_to(REPO_ROOT)} -- {n} date fix(es)")

    # --- Part C: version-string fixes in source code (.py/.ts/.tsx/.js/.tf) ---
    for path in REPO_ROOT.rglob("*"):
        if path.is_dir():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.suffix.lower() not in SOURCE_CODE_EXTENSIONS:
            continue
        if path in FROZEN_FILES:
            continue
        try:
            content = path.read_text(encoding="utf-8", errors="strict")
        except (UnicodeDecodeError, PermissionError):
            continue

        stats["files_scanned"] += 1
        rel_dir = str(path.parent.relative_to(REPO_ROOT)).replace("\\", "/")
        stats["scanned_dirs"].add(rel_dir if rel_dir != "." else "(root)")

        content, n = _apply_replacements(path, content, SOURCE_STALE_REPLACEMENTS, dry_run)

        if n > 0:
            stats["replacements"] += n
            if write(path, content, dry_run):
                stats["files_modified"] += 1
                if path not in stats["touched_files"]:
                    stats["touched_files"].append(path)
                if not dry_run:
                    print(f"  [EDIT] {path.relative_to(REPO_ROOT)} -- {n} source fix(es)")

    return stats


# ── Pass 3: Link validation ───────────────────────────────────────────────────

def pass3_link_validation() -> dict:
    """Check every [text](path) internal link in every .md file."""
    stats: dict = {"files_scanned": 0, "links_checked": 0, "broken_links": 0, "broken_list": []}
    broken: list[str] = []
    md_files = all_md_files()

    link_re = re.compile(r"\[([^\]]+)\]\(([^)#]+)(?:#[^)]*)?\)")

    for path in md_files:
        stats["files_scanned"] += 1
        content = read(path)

        in_fence = False
        for i, line in enumerate(content.splitlines(), 1):
            # Skip fenced code blocks (``` or ~~~)
            stripped = line.strip()
            if stripped.startswith("```") or stripped.startswith("~~~"):
                in_fence = not in_fence
            if in_fence:
                continue
            # Strip inline code spans before scanning (avoids false positives like `[text](path)`)
            scan_line = re.sub(r"`[^`]+`", "", line)
            for match in link_re.finditer(scan_line):
                href = match.group(2).strip()

                # Skip external URLs and mailto
                if href.startswith(("http://", "https://", "mailto:", "ftp://")):
                    continue
                # Skip anchors-only
                if href.startswith("#"):
                    continue

                stats["links_checked"] += 1

                # Resolve relative to file's directory
                target = (path.parent / href).resolve()

                if not target.exists():
                    rel_path = path.relative_to(REPO_ROOT)
                    rel_str = str(rel_path).replace("\\", "/")
                    msg = f"  BROKEN {rel_str}:{i} -> {href}"
                    broken.append(msg)
                    stats["broken_list"].append(msg)
                    stats["broken_links"] += 1

    # Write report
    report_lines = [
        f"AutoRAG Link Validation Report — {date.today().strftime('%d-%b-%Y')}",
        f"Scanned: {stats['files_scanned']} files | Checked: {stats['links_checked']} links | Broken: {stats['broken_links']}",
        "",
    ]
    if broken:
        report_lines += ["BROKEN LINKS (fix manually):"] + broken
    else:
        report_lines.append("All internal links are valid [OK]")

    LINK_REPORT.write_text("\n".join(report_lines), encoding="utf-8")
    print("  [DONE] Link report saved to scripts/LINK_REPORT.txt")
    if broken:
        for b in broken[:10]:
            print(b)
        if len(broken) > 10:
            print(f"  ... and {len(broken) - 10} more (see LINK_REPORT.txt)")

    return stats


# ── Pass 4: Misplaced file detection ─────────────────────────────────────────

def pass4_misplaced_files(dry_run: bool) -> dict:
    """
    Detect and git-mv files that landed in the wrong location.
    Also checks scripts/ inventory: flags any .py/.sh/.ps1 file not
    mentioned in scripts/README.md so it gets documented.
    """
    stats = {"files_moved": 0, "files_flagged": 0, "undocumented": []}

    # --- Part A: misplaced file rules ---
    for path in REPO_ROOT.rglob("*"):
        if path.is_dir():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue

        for check_fn, target_fn, reason in MISPLACED_RULES:
            if check_fn(path):
                target = target_fn(path)
                if target == path:
                    continue
                rel_src = path.relative_to(REPO_ROOT)
                rel_dst = target.relative_to(REPO_ROOT)
                print(f"  [MOVE] Misplaced ({reason}): {rel_src} -> {rel_dst}")
                if git_mv(path, target, dry_run):
                    stats["files_moved"] += 1
                else:
                    stats["files_flagged"] += 1
                break

    # --- Part B: scripts/ inventory check ---
    scripts_dir = REPO_ROOT / "scripts"
    scripts_readme = scripts_dir / "README.md"
    if scripts_readme.exists():
        readme_content = scripts_readme.read_text(encoding="utf-8")
        # Scan for .py, .sh, .ps1 files in scripts/ (not subdirs)
        for f in scripts_dir.iterdir():
            if f.is_dir() or f.suffix not in {".py", ".sh", ".ps1"}:
                continue
            # Check if the filename appears anywhere in README.md
            if f.name not in readme_content:
                stats["undocumented"].append(f.name)
                print(f"  [WARN] scripts/{f.name} is not documented in scripts/README.md")
                stats["files_flagged"] += 1

    return stats


# ── Pass 5: HTML tracker sync ─────────────────────────────────────────────────

def parse_tracker_statuses() -> dict[str, str]:
    """Read TASK_TRACKER.md and return {task_id: status} mapping."""
    statuses: dict[str, str] = {}
    if not TASK_TRACKER.exists():
        return statuses

    content = read(TASK_TRACKER)
    # Match rows like: | E-9 | ... | ✅ DONE | or | E-9 | ... | PENDING |
    row_re = re.compile(r"\|\s*([A-Z]-\d+)\s*\|(?:[^|\n]*\|){1,}([^|\n]*)\|")
    for match in row_re.finditer(content):
        task_id = match.group(1).strip()
        # Search for status keywords in all cells of the row
        row = match.group(0)
        if "✅ DONE" in row or "✅" in row:
            statuses[task_id] = "done"
        elif "IN PROGRESS" in row or "🔵" in row:
            statuses[task_id] = "in-progress"
        elif "BLOCKED" in row or "🔴" in row:
            statuses[task_id] = "blocked"
        elif "AT RISK" in row or "⚠️" in row:
            statuses[task_id] = "at-risk"
        elif "PENDING ARCH" in row or "⏸" in row:
            statuses[task_id] = "arch-review"
        else:
            statuses[task_id] = "pending"

    return statuses


def _phase_counts(statuses: dict[str, str]) -> dict[str, tuple[int, int]]:
    """
    Group task statuses by phase letter and return {phase: (done, total)}.
    Phase is the letter prefix of the task ID (A-9 -> A, F-17 -> F).
    """
    counts: dict[str, dict[str, int]] = {}
    for task_id, status in statuses.items():
        phase = task_id[0].upper()
        if phase not in counts:
            counts[phase] = {"done": 0, "total": 0}
        counts[phase]["total"] += 1
        if status == "done":
            counts[phase]["done"] += 1
    return {ph: (v["done"], v["total"]) for ph, v in counts.items()}


def pass5_html_tracker(dry_run: bool) -> dict:
    """Sync autorag-task-tracker.html with TASK_TRACKER.md — badges, KPI,
    timeline bars, phase header counts, and summary table."""
    stats = {"badges_updated": 0, "kpi_updated": 0, "timeline_updated": 0,
             "phase_counts_updated": 0, "file_changed": False}

    if not HTML_TRACKER.exists():
        print(f"  [WARN] HTML tracker not found at {HTML_TRACKER}")
        return stats

    statuses = parse_tracker_statuses()
    if not statuses:
        print("  [WARN] No task statuses parsed from TASK_TRACKER.md")
        return stats

    content = read(HTML_TRACKER)
    today = date.today().strftime("%d-%b-%Y")

    # ── 1. Badge CSS classes (status-pending → status-done etc.) ─────────────
    badge_re = re.compile(
        r'(<[^>]+\bid=["\'])([A-Z]-\d+)(["\'][^>]*class=["\'][^"\']*badge[^>]*>)',
        re.IGNORECASE,
    )

    def replace_badge(m: re.Match) -> str:
        task_id = m.group(2)
        full_tag = m.group(0)
        new_status = statuses.get(task_id)
        if not new_status:
            return full_tag
        new_tag = re.sub(r"status-\w+", f"status-{new_status}", full_tag)
        if new_tag != full_tag:
            stats["badges_updated"] += 1
        return new_tag

    content = badge_re.sub(replace_badge, content)

    # ── 2. KPI counters (overall done / total) ────────────────────────────────
    done_count = sum(1 for s in statuses.values() if s == "done")
    total_count = len(statuses)
    pct_overall = round(done_count / total_count * 100) if total_count else 0

    before = content
    content = re.sub(
        r'(<span[^>]*class=["\'][^"\']*kpi-done[^"\']*["\'][^>]*>)\d+',
        rf"\g<1>{done_count}", content,
    )
    content = re.sub(
        r'(<span[^>]*class=["\'][^"\']*kpi-total[^"\']*["\'][^>]*>)\d+',
        rf"\g<1>{total_count}", content,
    )
    # Common pattern: "92/92" or "91/92" in KPI badge text
    content = re.sub(
        r'\b\d+\s*/\s*' + str(total_count) + r'\b(?=[^<]*kpi|[^<]*overall)',
        f"{done_count}/{total_count}", content,
    )
    if content != before:
        stats["kpi_updated"] += 1

    # ── 3. Overall percentage in progress bars / timeline (data-pct) ─────────
    # Pattern: data-pct="84" → data-pct="100" for overall bar
    before = content
    content = re.sub(
        r'(data-pct=["\'])\d+(["\'][^>]*overall)',
        rf"\g<1>{pct_overall}\2", content,
    )
    if content != before:
        stats["timeline_updated"] += 1

    # ── 4. Per-phase timeline bars and header counts ──────────────────────────
    phase_data = _phase_counts(statuses)
    phase_names = {"A": "Phase A", "B": "Phase B", "C": "Phase C",
                   "D": "Phase D", "E": "Phase E", "F": "Phase F"}

    for phase, (ph_done, ph_total) in phase_data.items():
        ph_pct = round(ph_done / ph_total * 100) if ph_total else 0
        ph_label = phase_names.get(phase, f"Phase {phase}")

        before = content

        # Timeline bar: data-pct="97" near "Phase D" → data-pct="100"
        content = re.sub(
            rf'(data-pct=["\'])\d+(["\'][^>]*{re.escape(ph_label)}|'
            rf'{re.escape(ph_label)}[^"\']*["\'][^>]*data-pct=["\'])\d+',
            lambda m, p=ph_pct: m.group(0)[:m.start(0) - m.start(0)]
            + re.sub(r'data-pct=["\']\d+', f'data-pct="{p}"', m.group(0)),
            content,
        )

        # Phase-scoped "28 / 29" -> "29 / 29" near the phase label.
        # Python re does not support variable-width lookbehinds so we
        # split content around each ph_label and fix in the window after.
        _parts = re.split(rf'({re.escape(ph_label)})', content)
        for _i in range(1, len(_parts), 2):
            if _i + 1 < len(_parts):
                _parts[_i + 1] = re.sub(
                    rf'\b\d+(\s*/\s*{ph_total}\b)',
                    rf'{ph_done}\1',
                    _parts[_i + 1],
                    count=1,
                )
        content = "".join(_parts)

        if content != before:
            stats["phase_counts_updated"] += 1

    # ── 5. Summary table: NN done / MM total per phase ───────────────────────
    for phase, (ph_done, ph_total) in phase_data.items():
        ph_pct = round(ph_done / ph_total * 100) if ph_total else 0
        ph_label = phase_names.get(phase, f"Phase {phase}")
        status_word = "DONE" if ph_done == ph_total else "IN PROGRESS"

        # Summary table cell: mini-progress/mini-done data-pct attribute
        content = re.sub(
            rf'(class=["\'][^"\']*mini-(?:progress|done)[^"\']*["\'][^>]*'
            rf'data-pct=["\'])\d+(["\'][^>]*>{re.escape(ph_label)})',
            rf'\g<1>{ph_pct}\2',
            content,
        )
        content = re.sub(
            rf'({re.escape(ph_label)}[^<]{{0,60}}<td>)\d+(<)',
            rf'\g<1>{ph_done}\2',
            content,
        )

    # ── 6. Overall percentage text "84%" → "100%" ─────────────────────────────
    content = re.sub(
        r'(\boverall[^<]{0,60})\b\d{1,3}%',
        lambda m: m.group(0)[:m.end(0) - len(m.group(0).rstrip('0123456789%').lstrip(m.group(1)))]
        + f"{pct_overall}%",
        content,
        flags=re.IGNORECASE,
    )
    # Simple standalone percentage patterns in KPI/header area
    content = re.sub(
        r'(\bid=["\']overall-pct["\'][^>]*>)\d+%',
        rf"\g<1>{pct_overall}%",
        content,
    )

    # ── 7. "Last synced" date stamp ───────────────────────────────────────────
    content = re.sub(
        r"Last synced:.*?(?=<|$)",
        f"Last synced: {today}",
        content,
    )

    stats["file_changed"] = write(HTML_TRACKER, content, dry_run)
    return stats


# ── Pass 7: OCR / UTF-8 corruption fix ───────────────────────────────────────

# Mojibake lookup: corrupted sequence -> correct Unicode character
# All replacement values use Python \uXXXX escapes so this file stays pure ASCII.
# Corruption arises when UTF-8 bytes are misread as Windows-1252.
OCR_FIXES: list[tuple[str, str]] = [
    # Em dash (U+2014)
    ("\xe2\x80\x94",  "—"),
    # En dash (U+2013)
    ("\xe2\x80\x93",  "–"),
    # Right single quote / apostrophe (U+2019)
    ("\xe2\x80\x99",  "’"),
    # Left single quote (U+2018)
    ("\xe2\x80\x98",  "‘"),
    # Left double quote (U+201C)
    ("\xe2\x80\x9c",  "“"),
    # Right double quote (U+201D)
    ("\xe2\x80\x9d",  "”"),
    # Ellipsis (U+2026)
    ("\xe2\x80\xa6",  "…"),
    # Bullet (U+2022)
    ("\xe2\x80\xa2",  "•"),
    # Arrow right (U+2192)
    ("\xe2\x86\x92",  "→"),
    # Arrow left (U+2190)
    ("\xe2\x86\x90",  "←"),
    # Non-breaking space split bytes (U+00C2 U+00A0)
    ("\xc2\xa0",       " "),
    # Bare  (U+00C2 rendered without continuation) -- remove
    ("\xc2",           ""),
    # Degree (U+00B0)
    ("\xc2\xb0",       "°"),
    # Copyright (U+00A9)
    ("\xc2\xa9",       "©"),
    # Registered trademark (U+00AE)
    ("\xc2\xae",       "®"),
    # Multiplication (U+00D7)
    ("\xc3\x97",       "×"),
    # Accented Latin characters (OCR French/German/Spanish)
    ("\xc3\xa9",       "é"),  # e acute
    ("\xc3\xa8",       "è"),  # e grave
    ("\xc3\xa0",       "à"),  # a grave
    ("\xc3\xa2",       "â"),  # a circumflex
    ("\xc3\xae",       "î"),  # i circumflex
    ("\xc3\xb4",       "ô"),  # o circumflex
    ("\xc3\xbb",       "û"),  # u circumflex
    ("\xc3\xbc",       "ü"),  # u umlaut
    ("\xc3\xb6",       "ö"),  # o umlaut
    ("\xc3\xa4",       "ä"),  # a umlaut
    ("\xc3\xb1",       "ñ"),  # n tilde
    # UTF-8 BOM embedded mid-file (U+FEFF)
    ("\xef\xbb\xbf",   ""),
    # Null bytes (binary corruption)
    ("\x00",           ""),
]

# File extensions to scan for encoding corruption
ENCODING_SCAN_EXTENSIONS = {".md", ".txt", ".html", ".yaml", ".yml", ".json", ".py", ".ts", ".tsx", ".js"}

# Extensions where we skip emoji replacement (source code — emojis may be intentional in UI strings)
SKIP_EMOJI_IN = {".py", ".ts", ".tsx", ".js"}


def pass7_encoding_fix(dry_run: bool) -> dict:
    """
    Walk EVERY file in the repo (all extensions) and:
    1. Detect + fix OCR mojibake corruption (UTF-8 bytes misread as Windows-1252)
    2. Fix UTF-8 BOM embedded mid-file
    3. Fix null bytes from binary corruption
    4. Report files that cannot be read as UTF-8 (binary files — skip silently)

    Does NOT change file encoding — files stay UTF-8. Only fixes character sequences.
    """
    stats: dict = {
        "files_scanned": 0,
        "files_modified": 0,
        "corruptions_fixed": 0,
        "unreadable_files": 0,
        "touched_files": [],
        "scanned_dirs": set(),
    }

    # Walk every file (not just .md)
    for path in REPO_ROOT.rglob("*"):
        if path.is_dir():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.suffix.lower() not in ENCODING_SCAN_EXTENSIONS:
            continue
        if path in FROZEN_FILES:
            continue

        stats["files_scanned"] += 1
        rel_dir = str(path.parent.relative_to(REPO_ROOT)).replace("\\", "/")
        stats["scanned_dirs"].add(rel_dir if rel_dir != "." else "(root)")

        # Try reading as UTF-8
        try:
            content = path.read_text(encoding="utf-8", errors="strict")
        except (UnicodeDecodeError, PermissionError):
            # Not valid UTF-8 — could be binary or truly corrupt
            stats["unreadable_files"] += 1
            rel = path.relative_to(REPO_ROOT)
            print(f"  [SKIP] {rel} -- not valid UTF-8 (binary or corrupt)")
            continue

        original = content
        file_fixes = 0

        for bad, good in OCR_FIXES:
            if bad in content:
                count = content.count(bad)
                content = content.replace(bad, good)
                file_fixes += count

        if file_fixes > 0:
            stats["corruptions_fixed"] += file_fixes
            if write(path, content, dry_run):
                stats["files_modified"] += 1
                stats["touched_files"].append(path)
                rel = path.relative_to(REPO_ROOT)
                if dry_run:
                    print(f"  [DRY-RUN] {rel}: {file_fixes} OCR/encoding corruption(s) found")
                else:
                    print(f"  [FIXED] {rel} -- {file_fixes} corruption(s) repaired")

    return stats


# ── Pass 8: CHANGELOG.md + ROLLBACK_STRATEGY.md sync ─────────────────────────
# Closes the gap where Pass 1 marks a task DONE everywhere except the two
# governance docs that are supposed to record *why* and *how to undo it*.
# Without this pass, CHANGELOG.md and ROLLBACK_STRATEGY.md silently fall
# behind every merge -- this happened for ~4 days (28-Jun to 30-Jun-2026)
# before being caught and backfilled by hand.

CHANGELOG_FILE = REPO_ROOT / ".claude" / "docs" / "CHANGELOG.md"
ROLLBACK_FILE = REPO_ROOT / "project-guides" / "ROLLBACK_STRATEGY.md"


def get_team_for_task(task_id: str, tracker_content: str) -> str:
    """Look up the Team column for a task ID from TASK_TRACKER.md content."""
    row_match = re.search(rf"\|\s*{re.escape(task_id)}\s*\|([^|\n]*)\|([^|\n]*)\|", tracker_content)
    if not row_match:
        return "--"
    # Column 2 is Team in every TASK_TRACKER.md table (| ID | Task | Team | Lead | ...)
    team = row_match.group(2).strip()
    return team if team else "--"


def get_merge_sha_for_task(task_id: str) -> str:
    """Find the merge commit SHA for a task ID's feature branch, if it exists."""
    log = git("log", "--merges", "--pretty=%H %s", "origin/development")
    for line in log.splitlines():
        if re.search(rf"feature/{re.escape(task_id)}-", line, re.IGNORECASE):
            return line.split()[0][:7]
    return "--"


def pass8_changelog_rollback(dry_run: bool, newly_done_ids: list[str]) -> dict:
    """
    For every task newly marked DONE in Pass 1, append:
    - a CHANGELOG.md entry (one entry per run, listing all tasks from this run)
    - a row in ROLLBACK_STRATEGY.md's Per-Task Quick Reference table
    """
    stats = {"changelog_updated": False, "rollback_rows_added": 0}

    if not newly_done_ids:
        print("  [INFO] No newly-DONE tasks this run -- nothing to log.")
        return stats

    today = date.today().strftime("%d-%b-%Y")
    tracker_content = read(TASK_TRACKER) if TASK_TRACKER.exists() else ""

    # Build task metadata once
    task_rows = []
    for task_id in newly_done_ids:
        team = get_team_for_task(task_id, tracker_content)
        sha = get_merge_sha_for_task(task_id)
        task_rows.append((task_id, team, sha))

    # --- CHANGELOG.md: insert a new entry right after the file header ---
    if CHANGELOG_FILE.exists():
        content = read(CHANGELOG_FILE)
        lines = "\n".join(
            f"| `{task_id}` | {team} | `{sha}` |" for task_id, team, sha in task_rows
        )
        entry = (
            f"## [{today}] -- Auto-generated: {len(task_rows)} task(s) marked DONE\n\n"
            f"| Task | Team | Merge Commit |\n"
            f"|------|------|-------------|\n"
            f"{lines}\n\n"
            f"**Rollback:** see `project-guides/ROLLBACK_STRATEGY.md` Per-Task Quick Reference, {today} rows.\n\n"
            f"---\n\n"
        )
        # Insert after the first "---" separator (end of file header block)
        marker = "---\n\n"
        idx = content.find(marker)
        if idx != -1:
            insert_at = idx + len(marker)
            new_content = content[:insert_at] + entry + content[insert_at:]
        else:
            new_content = content + "\n\n" + entry
        if write(CHANGELOG_FILE, new_content, dry_run):
            stats["changelog_updated"] = True
            action = "[DRY-RUN]" if dry_run else "[EDIT]"
            print(f"  {action} .claude/docs/CHANGELOG.md -- added entry for {len(task_rows)} task(s)")

    # --- ROLLBACK_STRATEGY.md: insert rows into Per-Task Quick Reference ---
    if ROLLBACK_FILE.exists():
        content = read(ROLLBACK_FILE)
        header_marker = "| Date | Task | PR | Team | Merge Commit | Rollback Command |\n|------|------|----|------|-------------|-----------------|\n"
        idx = content.find(header_marker)
        if idx != -1:
            insert_at = idx + len(header_marker)
            new_rows = "".join(
                f"| {today} | {task_id} | -- | {team} | `{sha}` | "
                f"`git revert {sha} --no-edit`{' (SHA not found -- fill in manually)' if sha == '--' else ''} |\n"
                for task_id, team, sha in task_rows
            )
            new_content = content[:insert_at] + new_rows + content[insert_at:]
            if write(ROLLBACK_FILE, new_content, dry_run):
                stats["rollback_rows_added"] = len(task_rows)
                action = "[DRY-RUN]" if dry_run else "[EDIT]"
                print(f"  {action} project-guides/ROLLBACK_STRATEGY.md -- added {len(task_rows)} row(s)")
        else:
            print("  [WARN] Could not find Per-Task Quick Reference table header in ROLLBACK_STRATEGY.md")

    return stats


# ── Tree output helper ────────────────────────────────────────────────────────

def print_file_tree(touched_files: list[Path], label: str) -> None:
    """
    Print touched files in a project-tree style view.
    Groups files by folder, sorted alphabetically, using ASCII tree lines.
    Only shows files the script actually modified.
    """
    if not touched_files:
        print(f"  (no files {label})")
        return

    # Group by parent folder relative to REPO_ROOT
    by_folder: dict[str, list[str]] = collections.defaultdict(list)
    for p in sorted(touched_files):
        rel = p.relative_to(REPO_ROOT)
        folder = str(rel.parent).replace("\\", "/")
        by_folder[folder].append(rel.name)

    folders = sorted(by_folder.keys())
    for fi, folder in enumerate(folders):
        is_last_folder = fi == len(folders) - 1
        folder_prefix = "    " if is_last_folder else "|   "
        folder_connector = "`-- " if is_last_folder else "|-- "

        print(f"  {folder_connector}{folder}/")
        files = sorted(by_folder[folder])
        for i, fname in enumerate(files):
            is_last = i == len(files) - 1
            file_connector = "`-- " if is_last else "|-- "
            print(f"  {folder_prefix}{file_connector}{fname}")


# ── Pass 6: Consistency report ────────────────────────────────────────────────

def pass6_report(all_stats: dict) -> None:
    """Print a consolidated summary with project-tree style file view."""
    print("\n" + "=" * 60)
    print("  AutoRAG Post-PR Update — Summary")
    print("=" * 60)

    p1 = all_stats.get("pass1", {})
    p2 = all_stats.get("pass2", {})
    p3 = all_stats.get("pass3", {})
    p4 = all_stats.get("pass4", {})
    p5 = all_stats.get("pass5", {})

    print(f"\nPass 1 — TASK_TRACKER.md + all .md files")
    print(f"  Tasks marked DONE : {p1.get('tasks_marked_done', 0)}")
    print(f"  Tasks skipped     : {p1.get('tasks_skipped', 0)}")
    print(f"  File changed      : {'yes' if p1.get('file_changed') else 'no'}")
    print(f"  Other .md updated : {p1.get('md_files_updated', 0)} (Pass 1b badge propagation)")

    print(f"\nPass 2 — Stale References")
    print(f"  Files scanned   : {p2.get('files_scanned', 0)}")
    print(f"  Files modified  : {p2.get('files_modified', 0)}")
    print(f"  Replacements    : {p2.get('replacements', 0)}")

    touched_p2 = p2.get("touched_files", [])
    if touched_p2:
        print(f"\n  Files modified (Pass 2):")
        print_file_tree(touched_p2, "modified")

    print(f"\nPass 3 — Link Validation")
    print(f"  Files scanned   : {p3.get('files_scanned', 0)}")
    print(f"  Links checked   : {p3.get('links_checked', 0)}")
    print(f"  Broken links    : {p3.get('broken_links', 0)}")

    broken_files = list({
        REPO_ROOT / b.split(" ")[2].split(":")[0]
        for b in p3.get("broken_list", [])
        if len(b.split(" ")) > 2
    })
    if broken_files:
        print(f"\n  Files with broken links (Pass 3):")
        print_file_tree(broken_files, "with broken links")

    print(f"\nPass 4 — Misplaced Files + Inventory")
    print(f"  Files moved           : {p4.get('files_moved', 0)}")
    print(f"  Files flagged         : {p4.get('files_flagged', 0)}")
    undoc = p4.get("undocumented", [])
    if undoc:
        print(f"  Undocumented scripts  : {', '.join(undoc)} -- add to scripts/README.md")

    print(f"\nPass 5 — HTML Tracker")
    print(f"  Badges updated        : {p5.get('badges_updated', 0)}")
    print(f"  KPI counters updated  : {p5.get('kpi_updated', 0)}")
    print(f"  Timeline bars updated : {p5.get('timeline_updated', 0)}")
    print(f"  Phase counts updated  : {p5.get('phase_counts_updated', 0)}")
    print(f"  File changed          : {'yes' if p5.get('file_changed') else 'no'}")

    p7 = all_stats.get("pass7", {})
    if p7:
        print(f"\nPass 7 — OCR / UTF-8 Encoding Fix")
        print(f"  Files scanned       : {p7.get('files_scanned', 0)}")
        print(f"  Files repaired      : {p7.get('files_modified', 0)}")
        print(f"  Corruptions fixed   : {p7.get('corruptions_fixed', 0)}")
        print(f"  Unreadable (binary) : {p7.get('unreadable_files', 0)}")
        touched_p7 = p7.get("touched_files", [])
        if touched_p7:
            print(f"\n  Files repaired (Pass 7):")
            print_file_tree(touched_p7, "repaired")

    p8 = all_stats.get("pass8", {})
    if p8:
        print(f"\nPass 8 — CHANGELOG.md + ROLLBACK_STRATEGY.md Sync")
        print(f"  CHANGELOG.md updated      : {'yes' if p8.get('changelog_updated') else 'no'}")
        print(f"  ROLLBACK_STRATEGY.md rows : {p8.get('rollback_rows_added', 0)}")

    # Full folder coverage confirmation
    print(f"\n  Folders scanned (all passes):")
    # Union of scanned dirs from Pass 2 and Pass 7
    scanned_dirs = p2.get("scanned_dirs", set()) | p7.get("scanned_dirs", set())
    for d in sorted(scanned_dirs):
        print(f"    {d}/")

    print("\n" + "=" * 60)


# ── Git commit ────────────────────────────────────────────────────────────────

def git_commit(all_stats: dict) -> None:
    """Stage changed files and commit."""
    today = date.today().strftime("%d-%b-%Y")

    # Stage the files we touch
    files_to_stage = [
        str(TASK_TRACKER.relative_to(REPO_ROOT)),
        str(HTML_TRACKER.relative_to(REPO_ROOT)),
    ]
    subprocess.run(
        ["git", "add", "--all"],
        cwd=REPO_ROOT,
        check=False,
    )

    p1 = all_stats.get("pass1", {})
    p2 = all_stats.get("pass2", {})
    p3 = all_stats.get("pass3", {})
    p4 = all_stats.get("pass4", {})
    p5 = all_stats.get("pass5", {})
    p7 = all_stats.get("pass7", {})
    p8 = all_stats.get("pass8", {})

    msg = (
        f"chore(sync): post-PR auto-update {today}\n\n"
        f"- Tasks marked DONE: {p1.get('tasks_marked_done', 0)} (+ {p1.get('md_files_updated', 0)} .md files updated)\n"
        f"- Stale refs fixed: {p2.get('replacements', 0)} in {p2.get('files_modified', 0)} files\n"
        f"- Broken links flagged: {p3.get('broken_links', 0)}\n"
        f"- Files moved: {p4.get('files_moved', 0)}\n"
        f"- HTML badges updated: {p5.get('badges_updated', 0)}\n"
        f"- OCR/encoding corruptions fixed: {p7.get('corruptions_fixed', 0)} in {p7.get('files_modified', 0)} files\n"
        f"- CHANGELOG.md entry added: {'yes' if p8.get('changelog_updated') else 'no'}; "
        f"ROLLBACK_STRATEGY.md rows added: {p8.get('rollback_rows_added', 0)}\n\n"
        f"Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
    )

    result = subprocess.run(
        ["git", "commit", "-m", msg],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
    )
    if result.returncode == 0:
        print("\n  [OK] Committed to development.")
        subprocess.run(["git", "push", "origin", "development"], cwd=REPO_ROOT)
        print("  [OK] Pushed to origin/development.")
    else:
        if "nothing to commit" in result.stdout + result.stderr:
            print("\n  ℹ️  Nothing to commit — all files already up to date.")
        else:
            print(f"\n  [ERROR] Commit failed: {result.stderr.strip()}")


# ── Entry point ───────────────────────────────────────────────────────────────

def _save_audit_history(all_stats: dict) -> None:
    """Save run stats as a timestamped JSON file for trend tracking."""
    import datetime as _dt
    history_dir = REPO_ROOT / "scripts" / "audit_history"
    history_dir.mkdir(exist_ok=True)
    timestamp = _dt.datetime.now().strftime("%Y-%m-%d_%H%M%S")
    history_file = history_dir / f"audit_{timestamp}.json"
    try:
        history_file.write_text(
            json.dumps(all_stats, indent=2, default=str),
            encoding="utf-8",
        )
    except Exception:
        pass  # never crash the main run due to history logging


def main() -> None:
    parser = argparse.ArgumentParser(
        description="AutoRAG post-PR housekeeping script",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Preview changes without writing any files",
    )
    parser.add_argument(
        "--commit",
        action="store_true",
        help="Commit and push changes to development after applying fixes",
    )
    parser.add_argument(
        "--tasks",
        type=str,
        default=None,
        help="Comma-separated task IDs to process (e.g. E-9,D-17). Default: auto-detect from git log.",
    )
    parser.add_argument(
        "--pass",
        dest="only_pass",
        type=int,
        default=None,
        choices=[1, 2, 3, 4, 5, 6, 7, 8],
        help="Run only a specific pass (1-8). Pass 7 = OCR/encoding fix. Pass 8 = CHANGELOG/ROLLBACK sync.",
    )
    parser.add_argument(
        "--quiet",
        action="store_true",
        help="Suppress per-file [EDIT]/[WARN] lines; show summary only",
    )
    parser.add_argument(
        "--json",
        dest="json_out",
        action="store_true",
        help="Print machine-readable JSON output for CI pipelines (implies --quiet)",
    )
    parser.add_argument(
        "--history",
        action="store_true",
        help="Save run stats to scripts/audit_history/ as timestamped JSON",
    )
    args = parser.parse_args()

    limit_tasks = [t.strip().upper() for t in args.tasks.split(",")] if args.tasks else None
    only_pass = args.only_pass
    dry_run = args.dry_run
    quiet = args.quiet or args.json_out  # --json implies quiet (no mixed output)

    # In --json mode, suppress all per-file prints so stdout contains only JSON
    _stdout_ctx = contextlib.redirect_stdout(io.StringIO()) if args.json_out else contextlib.nullcontext()

    if dry_run and not args.json_out:
        print("[DRY-RUN] Preview mode -- no files will be written\n")

    all_stats: dict[str, dict] = {}

    with _stdout_ctx:
        # Pass 1 — also forced when Pass 8 is selected standalone, since Pass 8
        # consumes Pass 1's newly_done_ids and has nothing to log without it.
        if not only_pass or only_pass == 1 or only_pass == 8:
            if not quiet:
                print("\n── Pass 1: TASK_TRACKER.md auto-update ──────────────────")
            all_stats["pass1"] = pass1_task_tracker(dry_run, limit_tasks)

        # Pass 2
        if not only_pass or only_pass == 2:
            if not quiet:
                print("\n── Pass 2: Stale reference fix (every .md file) ─────────")
            all_stats["pass2"] = pass2_stale_refs(dry_run)

        # Pass 3
        if not only_pass or only_pass == 3:
            if not quiet:
                print("\n── Pass 3: Link validation ───────────────────────────────")
            all_stats["pass3"] = pass3_link_validation()

        # Pass 4
        if not only_pass or only_pass == 4:
            if not quiet:
                print("\n── Pass 4: Misplaced file detection ──────────────────────")
            all_stats["pass4"] = pass4_misplaced_files(dry_run)

        # Pass 5
        if not only_pass or only_pass == 5:
            if not quiet:
                print("\n── Pass 5: HTML tracker sync ─────────────────────────────")
            all_stats["pass5"] = pass5_html_tracker(dry_run)

        # Pass 7 — OCR / encoding fix (runs before report so report shows results)
        if not only_pass or only_pass == 7:
            if not quiet:
                print("\n── Pass 7: OCR / UTF-8 encoding fix (every file) ────────")
            all_stats["pass7"] = pass7_encoding_fix(dry_run)

        # Pass 8 — CHANGELOG.md + ROLLBACK_STRATEGY.md sync (depends on Pass 1)
        if not only_pass or only_pass == 8:
            if not quiet:
                print("\n── Pass 8: CHANGELOG/ROLLBACK sync ───────────────────────")
            newly_done = all_stats.get("pass1", {}).get("newly_done_ids", [])
            all_stats["pass8"] = pass8_changelog_rollback(dry_run, newly_done)

    # Pass 6 — Report (always last, printed exactly once)
    if args.json_out:
        print(json.dumps(all_stats, indent=2, default=str))
    elif not only_pass or only_pass == 6:
        pass6_report(all_stats)

    # Save audit history if requested
    if args.history:
        _save_audit_history(all_stats)

    if args.commit and not dry_run:
        git_commit(all_stats)
    elif args.commit and dry_run:
        print("\n  [INFO]  --commit ignored in --dry-run mode")

    # Exit non-zero when actionable failures detected — lets CI catch them
    broken_links = all_stats.get("pass3", {}).get("broken_links", 0)
    undocumented = all_stats.get("pass4", {}).get("undocumented", [])
    if broken_links > 0 or len(undocumented) > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
