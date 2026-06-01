# AutoRAG Architect — Git & GitHub Workflow Guide

**Version:** v3.0 | **Updated:** 01-Jun-2026
**Audience:** All Contributors, Team Leads, Reviewers
**Project Leads:** Mahesh Kumar, Bhavesh Patel
**Team:** 10 teams, 30 contributors

---

## Table of Contents

1. [Introduction](#part-i--introduction)
2. [Git Fundamentals](#part-ii--git-fundamentals)
3. [AutoRAG Branch Strategy](#part-iii--autorag-branch-strategy)
4. [Daily Contributor Workflow](#part-iv--daily-contributor-workflow)
5. [Git Commands Reference](#part-v--git-commands-reference)
6. [Pull Requests](#part-vi--pull-requests)
7. [CI/CD Gates](#part-vii--cicd-gates)
8. [Common Problems & Fixes](#part-viii--common-problems--fixes)
9. [AutoRAG Team Examples](#part-ix--autorag-team-examples)
10. [Quick Reference](#part-x--quick-reference)
11. [Appendices](#appendices)

---

# Part I — Introduction

## What is AutoRAG Architect?

AutoRAG Architect is a platform that automatically builds, tests, and improves AI question-answering pipelines. It uses 9 intelligent agents that work together in a loop — ingesting documents, retrieving relevant context, generating answers, and continuously improving quality.

As a contributor, you will work on one or more parts of this system — backend APIs, frontend dashboard, AI agents, infrastructure, or testing.

## Why Git Workflow Matters

Think of Git as a **save system for code**. Without it:
- You could overwrite a teammate's work
- There's no way to undo a mistake
- No one knows who changed what or why
- Deployments become risky guesswork

With proper Git workflow:
- Every change is tracked and reversible
- 30 people can work on the same codebase without stepping on each other
- The CI/CD pipeline automatically tests every change before it reaches production
- If something breaks in production, rollback takes seconds

## Team Structure

| Role | People |
|------|--------|
| Project Leads | Mahesh Kumar, Bhavesh Patel |
| Project Mentor | Vikas Kumar |
| Project Guide | Sudhanshu Kumar |
| Team Leads | 1 per team (10 total) |
| Contributors | 30 engineers across 10 teams |

Each team owns a specific area of the system. Your team lead is your first point of contact for reviews and questions.

---

# Part II — Git Fundamentals

## What is Git?

**Git** is a version control system — software that tracks every change you make to your code files. Think of it like the "track changes" feature in Microsoft Word, but much more powerful and built for code.

**Analogy:** Imagine you're writing a book with 29 other authors. Without Git, everyone would email around Word documents and chaos would ensue. With Git, everyone works on their own chapter, and Git merges everything together cleanly.

## What is GitHub?

**GitHub** is a website that stores your Git repository online. It's where the team shares code, reviews each other's work, and runs automated tests.

- **Git** = the tool on your laptop
- **GitHub** = the shared server everyone pushes code to

## The Git Lifecycle

Every file change you make goes through these stages before it's shared with the team:

```
Your Laptop                              GitHub
─────────────────────────────────────    ──────────
Working Directory                         Remote
(files you're editing)                  Repository
      │                                     ↑
      │  git add                            │
      ↓                                     │  git push
Staging Area                                │
(changes ready to commit)                   │
      │                                     │
      │  git commit                         │
      ↓                                     │
Local Repository ──────────────────────────┘
(saved snapshot with message)
```

**In plain English:**
1. You edit files in your **Working Directory** (normal file editing)
2. You `git add` the files you want to save — they move to the **Staging Area**
3. You `git commit` to create a permanent snapshot with a message explaining what you did
4. You `git push` to upload your commits to GitHub so the team can see them

## Key Concepts

| Term | Plain English |
|------|--------------|
| **Repository (repo)** | The project folder, tracked by Git |
| **Branch** | A separate "copy" of the code where you can safely experiment |
| **Commit** | A saved snapshot of your changes, with a message |
| **Push** | Upload your commits from your laptop to GitHub |
| **Pull** | Download the latest commits from GitHub to your laptop |
| **Merge** | Combine changes from two branches into one |
| **Pull Request (PR)** | A request to merge your branch into another branch, with code review |
| **Clone** | Download a repository from GitHub to your laptop for the first time |

---

# Part III — AutoRAG Branch Strategy

## Branch Hierarchy

AutoRAG uses a structured branch system to keep the codebase stable:

```
feature/your-task-name    ← You work here
         │
         │  Pull Request (code review required)
         ↓
    development           ← Shared integration branch (everyone's work merges here)
         │
         │  Tested + approved by lead
         ↓
        main              ← Production-ready code (protected, lead-only merges)
```

## The Rules

| Rule | Why |
|------|-----|
| **Never push directly to `main`** | Main is production. Breaking it affects everyone. |
| **Never push directly to `development`** | All changes need code review via Pull Request |
| **Always branch from `development`** | So your branch starts from the latest team code |
| **One feature per branch** | Keeps PRs small and reviewable |
| **Delete branch after merge** | Keeps the repo clean |

## Branch Naming Convention

Your branch name must follow this format:

```
feature/[task-id]-short-description
```

**Task ID** comes from your row in `.claude/TASK_TRACKER.md`. The format is `[Phase]-[Number]`, for example:
- `B-1` = Phase B, Task 1
- `D-2` = Phase D, Task 2
- `C-8` = Phase C, Task 8

**Examples:**

```
feature/B-1-fastapi-shell
feature/B-2-ingestion-agent
feature/C-5-langgraph-workflow
feature/C-8-pii-masking
feature/D-2-alembic-migrations
feature/D-4-ragas-evaluation
```

> **Tip:** Keep the description short (2-4 words, lowercase, hyphens between words). It should describe what the branch does, not who you are.

---

# Part IV — Daily Contributor Workflow

Follow these 10 steps every time you work on a task.

## Step 1 — Clone the Repository (First Time Only)

Download the project to your laptop:

```bash
git clone https://github.com/euron-sudh/PROJECT-6-AutoRAG-Architect.git
cd PROJECT-6-AutoRAG-Architect
```

> You only need to do this once. After that, start from Step 2.

## Step 2 — Configure Your Git Identity (First Time Only)

Tell Git who you are. This name and email will appear on all your commits:

```bash
git config --global user.name "Your Full Name"
git config --global user.email "your.email@example.com"
```

## Step 3 — Sync with the Latest Development Branch

Before creating any new branch, always get the latest code from the team:

```bash
git checkout development       # Switch to the development branch
git pull origin development    # Download all the latest changes
```

> **Why?** If you skip this, your branch will be based on old code. When you later try to merge, you'll have many conflicts to resolve.

## Step 4 — Create Your Feature Branch

Create a new branch for your specific task:

```bash
git checkout -b feature/B-2-ingestion-agent
```

This command does two things at once: creates the branch AND switches you to it.

**Verify you're on the right branch:**
```bash
git branch    # The branch with * next to it is your current branch
```

## Step 5 — Write Your Code

Open your editor (VS Code) and make your changes. Work on only the files related to your task.

**Check what you've changed at any time:**
```bash
git status    # Shows which files you've modified
git diff      # Shows the exact lines you changed
```

## Step 6 — Commit Your Changes

Save your progress with a meaningful message. Commit often — don't wait until everything is done.

```bash
git add app/agents/ingestion.py          # Stage a specific file
git add app/agents/                      # Stage a whole folder
git add .                                # Stage ALL changed files (use carefully)

git commit -m "feat(ingestion): add PII masking before vector upload"
```

### Commit Message Format

```
type(scope): short description (max 72 characters)
```

| Type | When to Use |
|------|-------------|
| `feat` | Adding a new feature |
| `fix` | Fixing a bug |
| `docs` | Documentation changes only |
| `refactor` | Code cleanup (no behavior change) |
| `test` | Adding or fixing tests |
| `chore` | Dependencies, config, tooling |

**Good examples:**
```
feat(ingestion): add semantic chunking for PDF files
fix(evaluator): correct unified score calculation formula
docs(README): update local setup instructions
test(builder): add integration test for pgvector indexing
```

**Bad examples:**
```
stuff                          ← Too vague
fixed it                       ← What did you fix?
WIP                            ← Don't commit work-in-progress to share
```

> **Tip:** Commit after every meaningful unit of work — not every single line save, but not one giant commit at the end of the day either. Aim for 2-5 commits per work session.

## Step 7 — Push Your Branch to GitHub

Upload your branch so teammates can see it:

```bash
git push origin feature/B-2-ingestion-agent
```

The first time you push a branch, GitHub may show you a link to create a Pull Request directly — click it.

## Step 8 — Open a Pull Request

Go to the GitHub repository and:

1. Click **"Compare & pull request"** (GitHub shows this after you push)
2. Set the **base branch** to `development` (NOT `main`)
3. Write a **PR title** following the same format as your commit messages
4. Fill in the **PR description** (see [Appendix C](#appendix-c-pr-template) for template)
5. Add your **team lead as reviewer**
6. Click **"Create Pull Request"**

> **Check:** The PR must say "Merging into `development`" — not `main`.

## Step 9 — Address Review Comments

Your team lead or peers will leave comments on your code. For each comment:

1. Read it carefully — understand what they're asking
2. Make the change in your code
3. Commit the fix: `git commit -m "fix: address review comment on PII masking"`
4. Push: `git push origin feature/B-2-ingestion-agent`

The PR updates automatically — no need to close and reopen it.

> **If you disagree with a comment:** Reply in the PR explaining your reasoning. Don't just ignore it.

## Step 10 — Merge and Clean Up

Once your PR is approved and CI passes:

1. Your team lead merges the PR (squash merge)
2. Delete your feature branch on GitHub (button appears after merge)
3. Clean up locally:

```bash
git checkout development
git pull origin development
git branch -d feature/B-2-ingestion-agent   # Delete local branch
```

**You're done!** Start the next task from Step 3.

---

# Part V — Git Commands Reference

## Core Commands

### `git clone`
**Purpose:** Download a repository from GitHub to your laptop for the first time.

```bash
git clone https://github.com/euron-sudh/PROJECT-6-AutoRAG-Architect.git
```

**When to use:** Once, when joining the project.

---

### `git status`
**Purpose:** See which files you've changed and which are staged.

```bash
git status
```

**Use it:** Before every commit. This is your most-used command.

---

### `git add`
**Purpose:** Stage files for your next commit.

```bash
git add filename.py            # Stage one file
git add app/agents/            # Stage a folder
git add .                      # Stage everything changed
```

> **Warning:** `git add .` stages all changes including files you didn't mean to commit. Use `git status` first to see what you're about to stage.

---

### `git commit`
**Purpose:** Save a snapshot of your staged changes with a message.

```bash
git commit -m "feat(builder): index chunks into pgvector"
```

**Never use:** `git commit -m "fix"` or `git commit -m "changes"` — write real messages.

---

### `git push`
**Purpose:** Upload your local commits to GitHub.

```bash
git push origin feature/B-2-ingestion-agent
```

**Never use:** `git push --force` unless your team lead explicitly tells you to. It can overwrite teammates' work.

---

### `git pull`
**Purpose:** Download the latest commits from GitHub to your laptop.

```bash
git pull origin development    # Get latest development branch
```

**Use it:** Every morning before starting work, and before creating a new feature branch.

---

### `git fetch`
**Purpose:** Check what's on GitHub without actually downloading it yet.

```bash
git fetch origin
```

**Use it:** When you want to see what's changed on GitHub before deciding to pull.

---

### `git checkout`
**Purpose:** Switch to a different branch.

```bash
git checkout development              # Switch to development
git checkout feature/B-2-ingestion   # Switch to your feature branch
```

---

### `git checkout -b`
**Purpose:** Create a new branch AND switch to it in one command.

```bash
git checkout -b feature/B-2-ingestion-agent
```

**Always use this** instead of two separate commands when creating feature branches.

---

### `git branch`
**Purpose:** List all branches, or see which one you're on.

```bash
git branch         # List local branches (* = current)
git branch -a      # List all branches including remote
```

---

### `git stash`
**Purpose:** Temporarily save uncommitted changes so you can switch branches.

```bash
git stash              # Save current changes
git stash pop          # Restore saved changes
git stash list         # See all stashed changes
```

**Use it:** When you need to quickly switch branches but aren't ready to commit.

---

### `git restore`
**Purpose:** Undo changes to a file (goes back to last commit).

```bash
git restore app/agents/ingestion.py    # Discard changes to one file
git restore .                          # Discard ALL uncommitted changes
```

> **Warning:** This permanently discards your uncommitted changes. They cannot be recovered.

---

### `git reset`
**Purpose:** Undo the last commit (while keeping your file changes).

```bash
git reset HEAD~1    # Undo last commit, keep file changes
```

> **Warning:** Never use `git reset` on commits you've already pushed to GitHub. It rewrites history and breaks things for teammates.

---

### `git log`
**Purpose:** See the history of commits.

```bash
git log                    # Full history
git log --oneline          # Compact one-line format
git log --oneline -10      # Last 10 commits only
```

---

### `git diff`
**Purpose:** See exactly what lines changed.

```bash
git diff                   # Changes not yet staged
git diff --staged          # Changes staged but not committed
```

---

# Part VI — Pull Requests

## What is a Pull Request?

A **Pull Request (PR)** is a request to merge your feature branch into `development`. It's not just about merging code — it's the team's main way to:

- Review code for correctness and quality
- Catch bugs before they reach the shared codebase
- Share knowledge across the team
- Verify tests and CI pass

Think of it as asking: *"Team, I finished this task. Please check my work before we add it to the project."*

## How to Open a Pull Request

1. Push your feature branch to GitHub
2. Go to the GitHub repository page
3. GitHub will show a yellow banner: **"Compare & pull request"** — click it
4. Fill in the form:

```
Base branch:    development          ← Always development, never main
Compare branch: feature/B-2-ingestion-agent  ← Your branch

Title:  feat(ingestion): implement PII masking and chunking pipeline

Description:
## What this PR does
- Adds semantic chunking for PDF files
- Implements PII masking before vector upload
- Adds unit tests for chunk size validation

## How to test
1. Run: pytest autorag-server/tests/test_ingestion.py
2. Check: no PII appears in Supabase Vector table

## Related task
Task B-2 in TASK_TRACKER.md

Reviewers: [your team lead's GitHub username]
```

5. Click **"Create Pull Request"**

## What Reviewers Check

Reviewers will look at your PR against the project's 17 coding rules. Common things they check:

| Check | What they look for |
|-------|--------------------|
| **Code quality** | Thin routes, business logic in services, no duplicated code |
| **Tests** | Unit tests + integration tests for new features |
| **Security** | No hardcoded API keys, secrets, or passwords |
| **PII safety** | All customer data masked before LLM calls |
| **Typing** | Python type hints on all functions; no TypeScript `any` |
| **Commit messages** | Follows `type(scope): description` format |
| **No unrelated changes** | PR touches only what the task requires |

## Updating a PR After Feedback

You don't need to close and reopen a PR to address feedback. Just:

```bash
# Make your changes in the code
git add the-changed-file.py
git commit -m "fix: address review feedback on error handling"
git push origin feature/B-2-ingestion-agent
```

The PR on GitHub updates automatically.

## PR Checklist (Before Requesting Review)

- [ ] `make lint` passes (zero errors)
- [ ] `make test` passes (all tests green)
- [ ] No `.env` files or secrets in the diff (`git diff` to check)
- [ ] PR description explains what and why
- [ ] Team lead added as reviewer
- [ ] Base branch is `development`, not `main`

---

# Part VII — CI/CD Gates

## What Happens After You Push?

When you push a commit or open a PR, GitHub automatically runs a series of checks called the **CI/CD pipeline**. These run in the background and must all pass before your PR can be merged.

```
You push code
      │
      ▼
┌─────────────────────────────────────────────────────────────┐
│                    8-Stage CI/CD Pipeline                   │
│                                                             │
│  Stage 1  ──  Lint           ruff, mypy, ESLint             │
│  Stage 1  ──  Security       gitleaks, bandit, pip-audit    │
│  Stage 2  ──  Unit Tests     pytest, Vitest                 │
│  Stage 3  ──  Integration    Real Supabase PostgreSQL       │
│  Stage 4  ──  Build          Docker multi-stage build       │
│  Stage 5  ──  ECS Staging    Deploy to staging environment  │
│  Stage 6  ──  Smoke Tests    /health + API endpoint checks  │
│  Stage 7  ──  Manual Gate    Lead approves deployment       │
│  Stage 8  ──  Production     Blue/Green ECS deploy          │
└─────────────────────────────────────────────────────────────┘
```

## What Each Stage Does

**Stage 1 — Lint & Security** (runs on every push)
- `ruff` checks Python code formatting
- `mypy` checks Python type errors
- `ESLint` checks TypeScript/JavaScript formatting
- `gitleaks` scans for accidentally committed secrets
- `bandit` scans for insecure Python code patterns
- `pip-audit` checks for vulnerable Python packages

**Stage 2 — Unit Tests**
- Runs `pytest` for Python backend
- Runs `Vitest` for TypeScript frontend
- Must pass: all tests green

**Stage 3 — Integration Tests**
- Runs tests against a **real Supabase database** (not mocks)
- This is why we don't mock the database — it catches real bugs

**Stage 4 — Docker Build**
- Builds the Docker image
- If your code has import errors or missing dependencies, this fails here

**Stage 5-6 — Staging Deploy + Smoke Tests** (feature PRs only run to here)
- Deploys to staging environment
- Runs quick health checks to confirm the app starts correctly

**Stage 7-8 — Manual Gate + Production** (main branch only)
- Project lead manually approves production deployment
- Blue/Green deployment to ECS Fargate (zero downtime)

## When CI Fails

If CI fails on your PR, GitHub shows a red ✗ next to the failed stage.

1. Click **"Details"** next to the failed check
2. Read the error message — it tells you exactly what's wrong
3. Fix the code on your laptop
4. Commit and push — CI reruns automatically

> **Rule:** Fix CI failures before asking your team lead to review. Reviewers won't approve a PR with failing CI.

---

# Part VIII — Common Problems & Fixes

## Problem 1: Merge Conflict

**What it is:** Two people changed the same lines of the same file. Git doesn't know which version to keep.

**What it looks like:**
```
<<<<<<< HEAD (your changes)
def process_chunk(text: str) -> str:
    return mask_pii(text)
=======
def process_chunk(text: str, size: int) -> str:
    return text[:size]
>>>>>>> development
```

**How to fix:**
1. Open the file in VS Code — it highlights conflicts
2. Choose which version to keep (or combine both)
3. Delete the `<<<<<<<`, `=======`, and `>>>>>>>` markers
4. Save the file
5. `git add the-fixed-file.py`
6. `git commit -m "fix: resolve merge conflict in chunk processor"`

**How to prevent:** Always `git pull origin development` before creating a new feature branch.

---

## Problem 2: Accidentally Committed to `development` Directly

**Fix:**
```bash
# 1. Create a new feature branch from development (saves your commits)
git checkout -b feature/my-actual-task

# 2. Switch back to development
git checkout development

# 3. Reset development to match origin (undo your accidental commits)
git reset --hard origin/development

# 4. Continue working on your feature branch
git checkout feature/my-actual-task
```

---

## Problem 3: Forgot to Sync Before Creating Branch

**Symptom:** Your PR shows many "outdated" commits that are already in `development`.

**Fix:**
```bash
# While on your feature branch
git fetch origin
git rebase origin/development
# Fix any conflicts, then:
git push --force-with-lease origin feature/your-branch
```

> Ask your team lead if you're unsure about `rebase` — it's safe here but needs care.

---

## Problem 4: CI is Failing but You Don't Know Why

**Steps:**
1. Go to your PR on GitHub
2. Scroll to the bottom — find the failing check with a red ✗
3. Click **"Details"**
4. Click **"View more details on GitHub Actions"**
5. Expand the failing step — read the error message
6. Copy the error and search it, or paste it in your team chat

**Most common CI failures and fixes:**

| Error | Fix |
|-------|-----|
| `ruff: F401 unused import` | Remove the unused import |
| `mypy: error: Argument missing type annotation` | Add type hint to function |
| `gitleaks: leaked secret` | Remove the hardcoded key, use `.env` instead |
| `pytest: FAILED test_ingestion.py` | Read the assertion error, fix the code |
| `ModuleNotFoundError` | Add the missing package to `pyproject.toml` |

---

## Problem 5: Wrong Branch Name

**Fix — rename your local branch:**
```bash
git branch -m feature/wrong-name feature/D-2-correct-name

# If already pushed to GitHub:
git push origin :feature/wrong-name                     # Delete old remote branch
git push origin feature/D-2-correct-name                # Push with new name
```

---

## Problem 6: Committed a `.env` File Accidentally

**This is serious — act immediately:**
1. Tell your team lead right away
2. Rotate any secrets/API keys that were exposed
3. Remove from the commit:

```bash
git rm --cached .env
git commit -m "chore: remove accidentally committed .env file"
git push
```

4. The secret is still in git history — your lead will need to invalidate it

> **Prevention:** The project's `.gitignore` blocks `.env` files. Never use `git add -f` (force) on them.

---

# Part IX — AutoRAG Team Examples

Here are real examples of how each team names their branches and writes commits.

## Team 1 — Backend Foundation

```bash
git checkout -b feature/B-1-fastapi-shell

git commit -m "feat(api): scaffold FastAPI app with health endpoint"
git commit -m "feat(api): add standard response wrapper middleware"
git commit -m "test(api): add smoke test for /health endpoint"
```

## Team 2 — Ingestion Agent

```bash
git checkout -b feature/B-2-ingestion-agent

git commit -m "feat(ingestion): implement PDF parser with PII masking"
git commit -m "feat(ingestion): add semantic chunking strategy"
git commit -m "test(ingestion): add integration test for Supabase upload"
```

## Team 3 — Query Rewriter

```bash
git checkout -b feature/B-3-query-rewriter

git commit -m "feat(rewriter): implement query clarification with Gemini"
git commit -m "feat(rewriter): add ambiguity detection logic"
```

## Team 5 — LangGraph Orchestration

```bash
git checkout -b feature/C-5-langgraph-workflow

git commit -m "feat(graph): scaffold 9-node LangGraph workflow"
git commit -m "feat(graph): implement conditional routing after evaluator"
git commit -m "fix(graph): correct retry loop edge condition"
```

## Team 6 — Retrieval & Evaluation

```bash
git checkout -b feature/C-6-hybrid-retrieval

git commit -m "feat(retrieval): implement hybrid dense+BM25 search"
git commit -m "feat(retrieval): add Cohere reranking stage"
git commit -m "test(retrieval): verify Recall@5 >= 0.85 threshold"
```

## Team 8 — Security & Compliance

```bash
git checkout -b feature/C-8-pii-masking

git commit -m "feat(security): implement custom PII detection functions"
git commit -m "feat(security): add prompt injection detection"
git commit -m "test(security): validate adversarial Q&A benchmark"
```

## Team 9 — Deployment

```bash
git checkout -b feature/D-9-ecs-deployer

git commit -m "feat(deploy): implement blue/green ECS Fargate deployment"
git commit -m "feat(deploy): add auto-rollback on error_rate > 1%"
```

---

# Part X — Quick Reference

## Git Command Cheat Sheet

| Task | Command |
|------|---------|
| Download project | `git clone <url>` |
| Check what changed | `git status` |
| See line-level changes | `git diff` |
| Stage files | `git add <file>` or `git add .` |
| Save a snapshot | `git commit -m "type(scope): message"` |
| Upload to GitHub | `git push origin <branch-name>` |
| Download latest | `git pull origin development` |
| Create + switch branch | `git checkout -b feature/task-name` |
| Switch branch | `git checkout <branch-name>` |
| See all branches | `git branch -a` |
| Save work temporarily | `git stash` |
| Restore stashed work | `git stash pop` |
| See commit history | `git log --oneline` |
| Undo file changes | `git restore <file>` |
| Undo last commit (keep changes) | `git reset HEAD~1` |

## Commit Message Types

| Type | Use for |
|------|---------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `refactor` | Code restructure, no behavior change |
| `test` | Adding or fixing tests |
| `chore` | Dependencies, config, build scripts |
| `perf` | Performance improvement |

## Glossary

| Term | Meaning |
|------|---------|
| **Repository** | The project folder tracked by Git |
| **Branch** | An independent line of development (like a parallel copy) |
| **Commit** | A saved snapshot with a message explaining the change |
| **Push** | Upload local commits to GitHub |
| **Pull** | Download commits from GitHub to your laptop |
| **Fetch** | Check what's on GitHub without downloading yet |
| **Merge** | Combine changes from one branch into another |
| **Rebase** | Move your commits on top of another branch's latest commits |
| **Pull Request** | A request to merge your branch, with code review |
| **CI/CD** | Automated test and deployment pipeline |
| **Staging** | Pre-production environment — mirrors production |
| **Origin** | The name for your GitHub remote repository |
| **HEAD** | Points to the latest commit on your current branch |
| **Conflict** | Two branches changed the same lines — needs manual resolution |
| **Stash** | Temporary storage for uncommitted changes |

---

# Appendices

## Appendix A: Branch Naming Standards

```
format:    feature/[task-id]-short-description
examples:  feature/B-1-fastapi-shell
           feature/C-8-pii-masking
           feature/D-2-alembic-migrations

rules:
  - Always start with feature/
  - Task ID must match TASK_TRACKER.md
  - Lowercase only
  - Hyphens between words
  - Max 50 characters total
  - No spaces, no slashes after feature/
```

## Appendix B: Commit Message Standard

```
format:    type(scope): description

types:     feat | fix | docs | refactor | test | chore | perf
scope:     ingestion | retrieval | evaluator | api | frontend |
           graph | deploy | security | infra | db

rules:
  - Max 72 characters on first line
  - Lowercase description
  - Present tense: "add" not "added", "fix" not "fixed"
  - No period at the end

examples:
  feat(ingestion): add semantic chunking for large PDFs
  fix(evaluator): correct unified score weight calculation
  test(retrieval): add Recall@5 threshold integration test
  docs(README): update local setup instructions for v3.0
```

## Appendix C: PR Template

Copy this into every Pull Request description:

```markdown
## What this PR does
- [Brief bullet list of changes]

## Type of change
- [ ] New feature
- [ ] Bug fix
- [ ] Refactor
- [ ] Tests
- [ ] Documentation

## How to test
1. [Step to run tests]
2. [Expected result]

## Related task
Task [ID] in `.claude/TASK_TRACKER.md`

## Checklist
- [ ] make lint passes
- [ ] make test passes
- [ ] No .env files or secrets in diff
- [ ] PR targets `development` branch
- [ ] Team lead added as reviewer
```

## Appendix D: Key Contacts

| Role | Name |
|------|------|
| Project Lead | Mahesh Kumar |
| Project Lead | Bhavesh Patel |
| Project Mentor | Vikas Kumar |
| Project Guide | Sudhanshu Kumar (Euron Consulting) |

For task questions: check `.claude/TASK_TRACKER.md` for your team lead's name.

## Appendix E: AutoRAG Development Standards

All code in this project follows 17 numbered rules defined in `.claude/rules/`. The most important ones for contributors:

| Rule | What It Means for You |
|------|----------------------|
| Rule 10 (FastAPI) | Keep route handlers thin — logic goes in services |
| Rule 30 (Database) | Every schema change needs an Alembic migration |
| Rule 35 (API) | All responses use the standard `{status, data, error, request_id}` wrapper |
| Rule 60 (Agents) | LangGraph nodes must be `async def` and stateless |
| Rule 70 (Security) | Never hardcode API keys, passwords, or secrets anywhere |
| Rule 80 (Testing) | Integration tests must use real Supabase — no mocking the database |

Full rules: `.claude/rules/coding-standards.md`

---

## Related Documentation

| Need... | Read... |
|---------|---------|
| **First-day setup** | [ONBOARDING.md](ONBOARDING.md) |
| **Complete project structure** | [PROJECT_TREE.md](PROJECT_TREE.md) |
| **Infrastructure & CI/CD deep dive** | [AutoRAG_Complete_Infrastructure_Setup_Guide.md](AutoRAG_Complete_Infrastructure_Setup_Guide.md) |
| **Coding rules** | [../.claude/rules/coding-standards.md](../.claude/rules/coding-standards.md) |
| **Task assignments** | [../.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) |
| **Project roadmap** | [../.claude/PLAN.md](../.claude/PLAN.md) |

---

*AutoRAG Architect v3.0 — Euron Consulting*
