# AutoRAG Architect — Lint, Ruff, ESLint & Pre-commit Guide for Beginners

**Version**: v3.0 | **Updated**: 25-May-2026
**Who should read this**: Any team member who is new to code quality tools
**Development environment**: Claude CLI
**Time to read**: 10 minutes

---

## What Is This Document?

When you write code and push it to GitHub, an automated system (called CI/CD) checks your code for errors. If your code has formatting mistakes, type errors, or style problems, the CI/CD pipeline **fails** — and nothing gets deployed.

This document explains:
1. **What each tool does** (in plain English)
2. **Why it exists** in this project
3. **How to set it up** on your machine
4. **What to do when it complains**

---

## The Problem This Solves

Imagine writing code for 2 hours, pushing to GitHub, and then seeing this:

```
❌ CI/CD Pipeline FAILED at Stage 1: Lint
  autorag-server/app/routes/v1/ingest.py:42: error: Function missing return type annotation
  autorag-server/app/services/eval_service.py:88: ruff W291 trailing whitespace
```

You now have to go back, fix the errors, push again, and wait another 5 minutes for CI to re-run. This happens **many times a day** if you have no local checks.

**The solution**: catch these errors on your machine, the moment you finish writing the code — before you ever push to GitHub.

---

## The Tools — What Each One Does

### 🔴 Ruff — Python Code Checker

**What it is**: A super-fast tool that checks Python code for style mistakes and common bugs.

**Plain English**: Imagine a very strict editor who reads your Python code and says:
- "This import is in the wrong order"
- "You have a trailing space on line 42"
- "This variable is defined but never used"
- "You forgot to add a type hint here"

Ruff fixes most of these **automatically** when you run `make format` — you don't have to fix them by hand.

**When it runs**:
- When Claude CLI finishes editing a file (auto-hook in `.claude/hooks/lint-on-edit.ps1`)
- When you run `make lint`
- When you run `git commit` (pre-commit hook)
- In GitHub Actions Stage 1

**Example error**:
```python
# BAD — ruff will complain
import os
import sys
import os  # ← duplicate import!

def process(data):  # ← missing type hint
    x = 1           # ← x is defined but never used
    return data
```

```python
# GOOD — ruff is happy
import os
import sys

def process(data: dict) -> dict:
    return data
```

---

### 🔵 mypy — Python Type Checker

**What it is**: Checks that your Python types are correct. Python lets you say `name: str` meaning "this must be a string". mypy verifies you are actually passing strings where you said strings.

**Plain English**: If you say "this function takes a number" but then you pass a piece of text to it, mypy catches that mistake before it becomes a bug at runtime.

**When it runs**:
- When you run `make lint` or `make typecheck`
- When you run `git commit` (pre-commit hook)
- In GitHub Actions Stage 1

**Example error**:
```python
# BAD — mypy will complain
def add_score(score: float) -> float:
    return score + "bonus"  # ← can't add float + string!
```

```python
# GOOD — mypy is happy
def add_score(score: float, bonus: float) -> float:
    return score + bonus
```

---

### 🟡 ESLint — TypeScript Code Checker

**What it is**: Does the same thing as Ruff but for TypeScript (the language used in the frontend dashboard and VS Code extension).

**Plain English**: ESLint reads your TypeScript files and says "you're using `any` type which is not allowed" or "this variable is never used".

**When it runs**:
- When Claude CLI finishes editing a `.ts` or `.tsx` file (auto-hook)
- When you run `make lint`
- In GitHub Actions Stage 1

**Example error**:
```typescript
// BAD — ESLint will complain
const data: any = fetchData()  // ← 'any' not allowed in this project
let result = ""                // ← declared but never used
```

```typescript
// GOOD — ESLint is happy
const data: PipelineResult = fetchData()
```

---

### 🟢 Prettier — Code Formatter

**What it is**: Automatically formats TypeScript, JSON, Markdown, and CSS files to look consistent. It fixes indentation, spacing, and quote styles.

**Plain English**: Prettier makes sure everyone's code looks the same — same indentation, same spacing — even if 10 different people wrote different parts of the code.

**When it runs**:
- When Claude CLI finishes editing a JSON/MD/CSS file (auto-hook)
- When you run `make format`

Prettier **never** causes CI to fail on its own — it just keeps code tidy.

---

### 🔒 Pre-commit — The Last Line of Defence

**What it is**: A system that runs checks automatically every time you run `git commit`. If any check fails, your commit is **blocked** until you fix the error.

**Plain English**: Before your code enters git history, pre-commit is a bouncer at the door. It checks:
1. Does the Python code pass ruff?
2. Does mypy find any type errors?
3. Are there any stale technology references (old v2.4 stack terms)?
4. Did you accidentally include a private key or API secret?

If any of these fail → your commit is blocked → you fix it → commit again.

**Why this matters**: Once code is in git, it can end up in CI/CD and cause a failed pipeline. Pre-commit stops bad code before it ever enters git.

---

### ⚡ UV — Python Package Manager

**What it is**: A very fast replacement for `pip` for managing Python packages. This project uses UV instead of pip.

**Plain English**: When you need to install Python packages (like FastAPI, ruff, pytest), instead of `pip install`, you use `uv sync`. UV is 10–100x faster than pip and handles the virtual environment automatically.

**Key UV commands**:
```bash
cd autorag-server
uv sync --all-groups    # Install all packages (runtime + dev + test)
uv run pytest           # Run pytest inside the uv virtual environment
uv run ruff check app   # Run ruff inside the uv virtual environment
uv run mypy app         # Run mypy inside the uv virtual environment
```

> ⚠️ **Important**: Always use `uv run` before tools like pytest, ruff, mypy. This ensures you're using the packages installed in the project, not some other version on your computer.

---

### 🤖 How Claude CLI Auto-Checks Code

When you use Claude CLI to write or edit code, a hook fires automatically after every file edit. It runs ruff (Python) or ESLint (TypeScript) on the changed file right away — before you even run `git commit`.

This hook lives at: `.claude/hooks/lint-on-edit.ps1`

You don't configure it. It is already wired up in `.claude/settings.json`. Every time Claude writes a file → the hook runs → errors are reported in the terminal immediately.

```
Claude edits autorag-server/app/agents/01_ingestion.py
         ↓
lint-on-edit.ps1 fires automatically
         ↓
uv run ruff check --fix  → fixes style issues silently
uv run mypy             → reports any type errors
         ↓
You see errors (if any) right in the Claude CLI terminal
```

---

## Setup — Do This Once

### Step 1 — Install UV

```bash
# Windows (PowerShell)
winget install astral-sh.uv

# Mac / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Verify:
```bash
uv --version
# Should print: uv 0.x.x
```

### Step 2 — Install Python Packages via UV

```bash
cd autorag-server
uv sync --all-groups
```

This installs everything: FastAPI, LangGraph, Supabase SDK, ruff, mypy, pytest, and all dev packages.

### Step 3 — Install Pre-commit

```bash
# From the repo root
uv add --group=dev pre-commit
# then activate:
pre-commit install
```

After this, every `git commit` automatically runs all checks. You only do this once per machine.

### Step 4 — Install Node Packages (for ESLint / Prettier on TypeScript)

```bash
# From the repo root
npm install
```

---

## Daily Workflow — What You Do

```
Ask Claude CLI to write or edit code
             ↓
Claude edits the file
             ↓
lint-on-edit.ps1 fires automatically
  → ruff fixes Python
  → ESLint checks TypeScript
  → errors appear in terminal if any
             ↓
Fix any errors Claude CLI reports
             ↓
Run: make lint    ← optional final check
             ↓
git commit -m "feat: your change"
             ↓
Pre-commit runs automatically:
  ✅ ruff check — passed
  ✅ mypy check — passed
  ✅ stack sync — no stale refs
  ✅ no private keys
             ↓
Commit succeeds → git push → CI/CD Stage 1 passes first time
```

---

## Commands Cheat Sheet

```bash
# ── Setup (once, after cloning) ──────────────────────────────
make setup                           # installs Python (uv) + Node (npm) deps

# ── or manually:
cd autorag-server && uv sync --all-groups   # install all Python packages
npm install                          # install all Node packages
pre-commit install                   # activate git hooks

# ── Daily use ────────────────────────────────────────────────
make lint          # check Python + TypeScript for errors
make format        # auto-fix Python + TypeScript formatting
make typecheck     # check types (mypy + TypeScript)
make test          # run all backend tests
make sync-check    # check for stale old-stack technology references

# ── Run individual tools directly ────────────────────────────
cd autorag-server && uv run ruff check app         # lint Python only
cd autorag-server && uv run ruff format .          # format Python only
cd autorag-server && uv run mypy app               # type check Python only
cd autorag-server && uv run pytest -q              # run tests

npm run lint --workspace=autorag-client           # lint TypeScript only

# ── Pre-commit ────────────────────────────────────────────────
pre-commit run --all-files    # run ALL checks on ALL files (useful before big PRs)
pre-commit run ruff           # run only ruff check
pre-commit run mypy           # run only mypy check
```

---

## When a Check Fails — What to Do

### Ruff fails

```
autorag-server/app/routes/v1/ingest.py:15:1: F401 `os` imported but unused
```

**Fix**: Delete the unused import. Or run `make format` — ruff fixes it automatically.

---

### mypy fails

```
autorag-server/app/services/eval_service.py:88: error: Argument 1 to "process" has incompatible type "str"; expected "float"
```

**Fix**: Look at line 88. You are passing the wrong type. Change the argument to match what the function expects. You can also ask Claude CLI: *"fix the mypy error on line 88 of eval_service.py"*.

---

### ESLint fails

```
autorag-client/app/dashboard/page.tsx:23:7  error  'data' is assigned a value but never used
```

**Fix**: Remove the unused variable, or use it somewhere.

---

### Pre-commit blocks your commit

```
AutoRAG Stack Sync (no stale v2.4 refs)...Failed
  Found stale reference: "Qdrant" in .claude/specs/stack.md:45
```

**Fix**: Replace the stale term with the v3.0 equivalent:

| Old Term (v2.4) | Replace With (v3.0) |
|----------------|---------------------|
| `Qdrant` | `Supabase Vector (pgvector)` |
| `Presidio` | `Custom PII Detection & Masking Functions` |
| `GPT-4o` | `KiMi K2.6` |
| `Ollama` | `Gemini 3.5` |
| `pnpm` | `npm` |

---

### Pre-commit finds a private key

```
detect-private-key...Failed
  .env: possible private key
```

**Fix**: Never commit `.env` files. The `.gitignore` blocks this. If it was accidentally staged: `git rm --cached .env`

---

## Where These Files Live in the Project

| File | What It Does |
|------|-------------|
| `autorag-server/pyproject.toml` | All ruff rules + mypy settings for the backend |
| `.pre-commit-config.yaml` | Defines which checks run at `git commit` |
| `Makefile` | Shortcuts: `make lint`, `make test`, `make format`, etc. |
| `.claude/hooks/lint-on-edit.ps1` | Auto-runs ruff + ESLint after every Claude edit |
| `.claude/settings.json` | Wires the hooks into Claude CLI |
| `scripts/check-stack-sync.sh` | The custom check for stale v2.4 tech refs |
| `.github/workflows/lint.yml` | The same checks, but running in GitHub CI/CD |

---

## The Big Picture

```
You + Claude CLI          Git Commit           GitHub Actions
────────────────          ──────────           ──────────────
Claude edits file         git commit           Stage 1: Lint
       ↓                      ↓                    ↓
lint-on-edit.ps1          pre-commit           ruff + mypy +
fires automatically       blocks bad           ESLint (same
→ ruff, ESLint,           code here            checks again)
  mypy run now                ↓                    ↓
       ↓                  Fix → commit         Stage 2: Tests
See errors instantly      again                    ↓
in Claude terminal                             Stage 3+: Deploy
```

**Goal**: Catch errors at the **leftmost point** — right when Claude writes the code, not in CI/CD. The further right an error travels, the more time it wastes.

---

## Questions?

| Question | Ask |
|----------|-----|
| "Ruff is complaining about something I don't understand" | Ask Claude CLI: *"explain this ruff error: [paste error]"* |
| "The pre-commit hook is blocking something that looks correct" | Check `autorag-server/pyproject.toml` → `[tool.ruff.lint]` ignore list |
| "CI/CD failed but pre-commit passed locally" | Run `pre-commit run --all-files` — likely a version mismatch |
| "I don't have UV installed" | See Step 1 in Setup section above |

---

*This guide covers the practical day-to-day use of code quality tools in AutoRAG Architect v3.0.
For the full engineering standards, see [.claude/rules/coding-standards.md](../.claude/rules/coding-standards.md).*
