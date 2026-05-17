# ðŸ›¡ï¸ AutoRAG Architect (9-Agent Loop) ðŸ›¡ï¸
### Project Setup, Cursor Guide (Docker) and Git Cheat Sheet

**Prepared for**: Onboarding and Development Setup
**Author**: AutoRAG Engineering Team
**Date**: 16-May-2026

---

## Document Overview

| Section | Description |
| :--- | :--- |
| **Part 1** | AutoRAG setup using Docker, backend/frontend startup, and Cursor Agent usage. |
| **Part 2** | Git cheat sheet covering setup, staging, branching, and repository management. |

---

# PART 1: AutoRAG Architect â€“ Project Setup & Cursor Guide (Docker)

## 1.1 What is this project?
**AutoRAG Architect** is an autonomous, self-improving RAG platform. It uses a 9-agent LangGraph loop to build, evaluate, and optimize retrieval-augmented generation pipelines with minimal manual intervention.

**Core technology stack**:
*   **Backend**: Python 3.11 / FastAPI, LangGraph, PostgreSQL, Redis.
*   **Vector DB**: Qdrant.
*   **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS (Glassmorphism UI).
*   **Deployment**: AWS ECS Fargate, Docker.

## 1.2 Prerequisites (one-time)
*   **Git**: [https://git-scm.com/downloads](https://git-scm.com/downloads)
*   **Docker Desktop**: [https://www.docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop)
*   **Cursor**: [https://cursor.com](https://cursor.com) (Install and sign in)

## 1.3 Step 1: Clone the Repo
Open Cursor or a terminal, then navigate to your workspace.

1.  Run the clone command:
    ```bash
    git clone <YOUR_REPO_URL>
    cd PROJECT-6-AutoRAG-Architect
    ```
2.  In Cursor, go to **File â†’ Open Folder** and select the `PROJECT-6-AutoRAG-Architect` folder.

## 1.4 Step 2: Start Services with Docker
1.  Open Cursor Terminal (**Terminal â†’ New Terminal**).
2.  Ensure you are in the project root where `docker-compose.yml` is located.
3.  Run the command below to start PostgreSQL, Qdrant, and Redis:
    ```bash
    docker-compose up -d postgres qdrant redis
    ```
4.  Wait for the containers to show as "Running" in Docker Desktop.

## 1.5 Step 3: Backend Setup
1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Create your environment file:
    ```bash
    copy .env.example .env
    ```
3.  Install dependencies and start the server:
    ```bash
    pip install -r requirements.txt
    python main.py
    ```
*   **Backend URL**: `http://localhost:8000`
*   **API Docs**: `http://localhost:8000/docs`

## 1.6 Step 4: Frontend Setup
1.  Open a **new terminal** window.
2.  Navigate to the frontend folder and install packages:
    ```bash
    cd frontend
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
*   **Frontend URL**: `http://localhost:3000`

## 1.7 Step 5: Verify
*   Check that the **Dashboard** loads at `localhost:3000`.
*   Verify the `/health` endpoint at `localhost:8000/health` returns status `200`.

## 1.8 Using Cursor â€“ Ask vs Agent
| Mode | Best Use | What it does |
| :--- | :--- | :--- |
| **Ask Mode** | Understanding code, explaining errors, and guidance. | Does **not** edit files or run commands. |
| **Agent Mode** | Implementing features, fixing bugs, and refactoring. | **Can edit files and run terminal commands.** |

> [!TIP]
> Always use **Agent Mode** when you want the AI to apply a "Skill" from the `.claude/skills/` directory.

---

# PART 2: Git Cheat Sheet

## 2.1 Stage & Snapshot
| Command | Description |
| :--- | :--- |
| `git status` | Show modified and staged files. |
| `git add [file]` | Stage a file for the next commit. |
| `git commit -m "[msg]"` | Commit your staged content. |
| `git diff --staged` | Show what is staged but not yet committed. |

## 2.2 Branch & Merge
| Command | Description |
| :--- | :--- |
| `git branch` | List your branches. |
| `git checkout -b [name]` | Create and switch to a new branch. |
| `git merge [branch]` | Merge a branch into the current one. |

## 2.3 Share & Update
| Command | Description |
| :--- | :--- |
| `git pull` | Fetch and merge commits from the remote. |
| `git push [alias] [branch]` | Transmit local commits to the remote. |
| `git fetch [alias]` | Fetch all branches from a remote. |

---
**Support**: Contact Team 10 | **Status**: v2.4 Engineering System
# ðŸ›¡ï¸ AutoRAG Architect: Git & GitHub Workflow Guide ðŸ›¡ï¸
## ðŸš€ v2.4 ENGINEERING SYSTEM ðŸš€

---
**Audience**: All 29 Contributors (Backend, Frontend, Agent Leads, Infra, QA)
**Repository**: `PROJECT-6-AutoRAG-Architect`
**Related Docs**: `.claude/CLAUDE.md`, `.claude/PLAN.md`, `.claude/TASKS.md`
---

# 1. Branch Model at a Glance
We use a **Three-Tier Branch Model** to ensure stability across the 7-week rollout. Day-to-day feature work ALWAYS targets `development`.

| Branch | Purpose | Who Merges Here | Deploy Target |
| :--- | :--- | :--- | :--- |
| **`development`** | Integration branch for active work. | Contributors via PR from `feature/*` | Dev / Local |
| **`testing`** | QA, UAT, and staging validation. | Tech Leads / Release Managers | Staging |
| **`main`** | Production-ready code (SOT). | Tech Leads / Release Managers | AWS Production |

### ðŸš¦ Core Rules:
1.  **Never** push directly to `development`, `testing`, or `main`.
2.  **Every** feature branch must be created from `development`.
3.  **Every** PR must target `development` as the base branch (unless promoting a release).

---

# 2. Daily Workflow (Feature â†’ Development)

## Step 1: Sync Development
Before starting any new task, ensure your local `development` branch is up to date.
```bash
git checkout development
git pull origin development
```

## Step 2: Create a Feature Branch
Use a descriptive name following the team-prefix pattern:
`feature/team-<N>-<short-description>`
*Example*: `feature/team-9-sidebar-logic`

```bash
git checkout -b feature/team-9-sidebar-logic
```

## Step 3: Implement and Commit
Follow the **v2.4 Engineering Standards** in `.claude/CLAUDE.md`.
```bash
git add .
git commit -m "feat(team-9): implement real-time 17-stage sidebar updates"
```
*Tip: Use `feat`, `fix`, `docs`, `infra`, or `refactor` prefixes.*

## Step 4: Push and Open a PR
```bash
git push -u origin feature/team-9-sidebar-logic
```
**On GitHub**: Create a PR with `development` as the base.
**Or via GitHub CLI (`gh`)**:
```bash
gh pr create --base development --title "feat(team-9): sidebar updates" --body "Implements Stage 3 of the UI plan."
```

## Step 5: After Merge â€” Clean Up
```bash
git checkout development
git pull origin development
git branch -d feature/team-9-sidebar-logic
git fetch --prune
```

---

# 3. Pull Request (PR) Requirements
To ensure the **Unified Score >= 0.85**, every PR must include:

### âœ… PR Description Template:
```markdown
## Summary
- What changed? (1-3 bullets)
- Why was this change made?

## Related Task
- Closes #issue_number or matches `.claude/PLAN.md` Week N task.

## Test Plan
- [ ] /health check passes.
- [ ] Pytest/Vitest results included.
- [ ] No hardcoded secrets (AWS Secrets Manager used).
```

### ðŸš¦ Review Gate:
- Two approvals required from peer team members or Tech Leads.
- CI/CD pipeline must be **Green**.
- **Security Check**: No `.env` or credentials in the diff.

---

# 4. Promoting Code (The Release Cycle)
Promotions are handled exclusively by **Tech Leads**:
1.  **`development` â†’ `testing`**: Occurs at the end of each Phase (Weeks 1, 3, 5).
2.  **`testing` â†’ `main`**: Occurs after successful UAT and 100% Adversarial pass.

---
**Primary Support**: Team 10 (DevOps & Testing)
**Last Updated**: 16-May-2026
