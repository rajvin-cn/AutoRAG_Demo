# AutoRAG Architect — New Team Member Onboarding

**Version**: v3.0 | **Updated**: 25-May-2026
**Project**: AutoRAG Architect — Autonomous RAG Pipeline Platform
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Mentor**: Vikas Kumar | **Guide**: Sudhanshu Kumar, Euron Consulting

> **Start here.** This file tells you what to read, in what order, and what to do on Day 1.
> Read all 7 documents before writing a single line of code.

---

## 📚 Reading Order — Follow This Exactly

| # | Document | Path | What You Learn |
|---|----------|------|----------------|
| 1 | **Business Requirements (BRD)** | [project_docs/2_BRD/AutoRAG_BRD_v1_0.md](project_docs/2_BRD/AutoRAG_BRD_v1_0.md) | Why this project exists, what problem it solves, business goals and success metrics |
| 2 | **Team Briefing** | [project_docs/TEAM_BRIEFING.md](project_docs/TEAM_BRIEFING.md) | Your team assignment, your specific task, the full tech stack, known-good settings |
| 3 | **README** | [README.md](README.md) | How to clone the repo, install dependencies, and run the project locally |
| 4 | **Lint Guide for Beginners** | [project_docs/AutoRAG_Lint_Guide_For_Beginners.md](project_docs/AutoRAG_Lint_Guide_For_Beginners.md) | Code quality tools (ruff, mypy, ESLint, pre-commit) — what they are and what to do when they fail |
| 5 | **Engineering Contract (CLAUDE.md)** | [.claude/CLAUDE.md](.claude/CLAUDE.md) | All 17 engineering rules, the 9-agent architecture, forbidden patterns, deployment governance |
| 6 | **Product Requirements (PRD)** | [project_docs/3_PRD/AutoRAG_PRD_v2_4.md](project_docs/3_PRD/AutoRAG_PRD_v2_4.md) | Detailed feature specs, acceptance criteria, agent interface contracts, API design |
| 7 | **Project Tree** | [PROJECT_TREE.md](PROJECT_TREE.md) | Every folder and file in the repo — where things live and why |

---

## 🔑 Getting Your .env File — Read This Before Setup

> **You do not create your own `.env` file. You receive one from your lead.**

| Rule | What It Means |
|------|--------------|
| **Lead-owned** | Mahesh / Bhavesh create and maintain the `.env` for each environment |
| **Shared instances** | Everyone on the team connects to the SAME Supabase project, same Redis, same LLM API keys — no individual accounts |
| **No direct access** | You receive a connection string, not dashboard access. You cannot log into Supabase, AWS, or LLM billing accounts |
| **Two environments** | Lead maintains `.env.dev` (whole team) and `.env.prod` (leads only) |

**What you do on Day 1:**

```bash
# 1. Ask your lead (Mahesh / Bhavesh) for the pre-filled .env.dev file
# 2. Save it to the repo root as .env
cp .env.dev .env           # or paste the content your lead shares

# 3. Never commit it — .gitignore already blocks it
git status                 # .env should NOT appear here
```

If `.env` appears in `git status`, run `git rm --cached .env` immediately.

---

## ⚡ Day 1 Setup — Run These After Reading

```bash
# 1. Clone the repo (if not already done)
git clone <repo-url>
cd PROJECT-6-AutoRAG-Architect

# 2. Install all dependencies
make setup
# This runs: uv sync --all-groups (Python) + npm install (TypeScript)

# 3. Activate git quality hooks
uv run pre-commit install
# Now every git commit is automatically checked for errors

# 4. Verify everything works
make lint        # must pass with zero errors
make test        # must pass green

# 5. Start the backend (new terminal)
cd backend
uv run uvicorn app.main:app --reload

# 6. Start the frontend (another terminal)
npm run dev --workspace=frontend
```

| URL | Purpose |
|-----|---------|
| http://localhost:3000 | Next.js Dashboard |
| http://localhost:8000/docs | FastAPI Swagger UI |
| http://localhost:8000/health | Health check |

---

## 🗂️ Quick Reference — When You Start Coding

| What You Need | Where to Find It |
|--------------|-----------------|
| 17 engineering rules (full detail) | [.claude/rules/coding-standards.md](.claude/rules/coding-standards.md) |
| 14 REST API endpoints | [.claude/rules/api-conventions.md](.claude/rules/api-conventions.md) |
| Agent interface contracts | [.claude/specs/agents/](.claude/specs/agents/) |
| Database schema | [.claude/specs/database.md](.claude/specs/database.md) |
| Technology stack (full detail) | [.claude/specs/stack.md](.claude/specs/stack.md) |
| AWS infrastructure | [.claude/specs/aws-infrastructure.md](.claude/specs/aws-infrastructure.md) |
| 7-week roadmap | [.claude/PLAN.md](.claude/PLAN.md) |
| Architectural decisions (AI source) | [.claude/adr/](.claude/adr/) |
| Architectural decisions (human index) | [architecture/adr-index.md](architecture/adr-index.md) |
| Architecture overview (human entry point) | [architecture/README.md](architecture/README.md) |
| Security scanning configs + how-to | [security/README.md](security/README.md) |

---

## ✅ Definition of Done — Every Task

Before marking any task complete, confirm ALL of these:

- [ ] `make lint` passes — zero ruff, mypy, ESLint errors
- [ ] `make test` passes — pytest green
- [ ] No `.env` files or secrets in your diff
- [ ] Branch merged into `development` (never directly to `main`)
- [ ] Task status updated in TASKS.md

---

## ❓ Questions?

| Question | Ask |
|----------|-----|
| "What is my task this week?" | Check `project_docs/TEAM_BRIEFING.md` → your team number |
| "How does the 9-agent loop work?" | Read `.claude/CLAUDE.md` → Section 1, then the agent specs in `.claude/specs/agents/` |
| "Why did CI/CD fail?" | Read `project_docs/AutoRAG_Lint_Guide_For_Beginners.md` → "When a Check Fails" section |
| "Where does my code go?" | Read `PROJECT_TREE.md` → find your layer (routes / services / repositories) |
| "What score does a pipeline need to deploy?" | Unified Score ≥ 0.85 AND Faithfulness ≥ 0.50 — non-bypassable |

---

*AutoRAG Architect v3.0 — © 2026 Euron AI Product Engineering — All Rights Reserved*
