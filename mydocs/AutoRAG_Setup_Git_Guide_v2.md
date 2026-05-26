# AutoRAG Architect — Setup & Git Guide v2.4

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar | **Project Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v3.0 SOT Aligned | **Updated**: 17-May-2026 (IST)

> Complete setup and Git workflow reference for all team members.
> Read this fully on Day 1 before writing any code.

---

## Part 1 — Prerequisites (Install Once)

| Tool | Version | Install |
|------|---------|---------|
| Git | 2.40+ | https://git-scm.com |
| Docker Desktop | latest | https://docker.com |
| Python | 3.11+ | https://python.org |
| Node.js | 20+ | https://nodejs.org |
| VS Code | latest | https://code.visualstudio.com |

Verify all tools are ready before starting:

```bash
python --version    # Python 3.11.x
node --version      # v20.x.x
docker --version    # Docker 24.x
git --version       # git 2.40.x
```

---

## Part 2 — First-Time Setup (Do This Once)

### Step 1 — Clone the Repository

```bash
git clone <YOUR_REPO_URL>
cd PROJECT-6-AutoRAG-Architect
```

Open in VS Code: **File → Open Folder** → select `PROJECT-6-AutoRAG-Architect`

---

### Step 2 — Configure Environment Variables

```bash
cp backend/.env.example backend/.env
# Open backend/.env and fill in your API keys
```

Minimum required keys:

```env
GEMINI_API_KEY=...
KIMI_API_KEY=...
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autorag
REDIS_URL=redis://localhost:6379
SUPABASE_URL=https://your-project.supabase.co
```

**IMPORTANT: Never commit `.env` files. They are blocked by `.gitignore`.**

---

### Step 3 — Start Infrastructure (Postgres + Redis + Supabase Vector (pgvector))

```bash
docker compose up -d
```

Verify all containers are running:

```bash
docker compose ps
# postgres, redis, Supabase Vector (pgvector) should all show "running"
```

| Service | URL |
|---------|-----|
| Supabase Dashboard | https://app.supabase.com (Supabase dashboard) |
| PostgreSQL | port 5432 |
| Redis | port 6379 |

---

### Step 4 — Install Backend Dependencies

```bash
# Development install (includes ruff, mypy, pytest)
pip install -r backend/requirements-dev.txt

# Apply database migrations
cd backend && alembic upgrade head
```

---

### Step 5 — Start the Backend

```bash
cd backend && uvicorn app.main:app --reload
```

| URL | Purpose |
|-----|---------|
| http://localhost:8000 | Backend root |
| http://localhost:8000/docs | Swagger UI — interactive API |
| http://localhost:8000/health | Health check |

---

### Step 6 — Install Frontend & Start

Open a **new terminal**:

```bash
# From repo root — installs all workspaces (frontend + vscode-extension)
npm install

# Start frontend dev server
npm run dev --workspace=frontend
```

| URL | Purpose |
|-----|---------|
| http://localhost:3000 | Next.js Dashboard |

---

### Step 7 — Verify Everything Works

- [ ] http://localhost:3000 — Dashboard loads
- [ ] http://localhost:8000/health — returns `200 OK`
- [ ] https://app.supabase.com (Supabase dashboard) — Supabase Dashboard visible

---

## Part 3 — Daily Commands Reference

| Command | Purpose |
|---------|---------|
| `make lint` | Run ruff + mypy (backend) and ESLint (frontend) |
| `make format` | Run ruff format + prettier on all files |
| `make typecheck` | Run mypy (backend) and tsc --noEmit (frontend) |
| `make test` | Run pytest (backend) |
| `npm install` | Install all workspace JS dependencies |
| `npm run dev --workspace=frontend` | Start frontend dev server |
| `docker compose up -d` | Start local infrastructure |
| `cd backend && alembic upgrade head` | Apply database migrations |

### Individual Commands

```bash
# Backend quality checks
cd backend && ruff check app        # lint only
cd backend && ruff format .         # format only
cd backend && mypy app              # type check only
cd backend && pytest -q             # run all tests

# Frontend quality checks
npm run lint --workspace=frontend       # ESLint
npm run format --workspace=frontend     # prettier
npm run typecheck --workspace=frontend  # tsc --noEmit
```

---

## Part 4 — Git Workflow

### Branch Model

```
feature/team-N-description    <- your working branch (always from development)
        |  PR + 1 review + CI pass
    development                <- integration branch (all PRs target here)
        |  PR + tech lead review
      testing                  <- QA / staging
        |  PR + 2 reviews + manual gate
       main                    <- production only
```

**Critical Rules:**

- ALWAYS branch from `development`
- NEVER push directly to `development`, `testing`, or `main`
- Every PR must target `development` as the base branch
- Branch naming: `feature/team-<N>-<short-description>`

---

### Daily Git Workflow (5 Steps)

**Step 1 — Sync before starting work:**

```bash
git checkout development
git pull origin development
```

**Step 2 — Create your feature branch:**

```bash
git checkout -b feature/team-9-sidebar-logic
```

**Step 3 — Write code, then commit:**

```bash
git add backend/app/services/my_service.py
git commit -m "feat(team-9): add sidebar navigation logic"
```

**Step 4 — Push and open PR targeting development:**

```bash
git push -u origin feature/team-9-sidebar-logic
gh pr create --base development --title "feat(team-9): sidebar updates"
```

**Step 5 — After merge, clean up:**

```bash
git checkout development
git pull origin development
git branch -d feature/team-9-sidebar-logic
git fetch --prune
```

---

### Git Quick Reference

| Command | Description |
|---------|------------|
| `git status` | Show modified and staged files |
| `git add <file>` | Stage a specific file |
| `git add -A` | Stage all changes |
| `git commit -m "msg"` | Commit staged changes |
| `git diff --staged` | Show staged changes before commit |
| `git branch` | List all branches |
| `git checkout -b feature/team-N-name` | Create and switch to new branch |
| `git pull origin development` | Fetch and merge latest from development |
| `git push -u origin <branch>` | Push branch to remote |
| `git fetch --prune` | Fetch all, remove stale remote refs |
| `git log --oneline -10` | Show last 10 commits |
| `git stash` | Temporarily save uncommitted changes |
| `git stash pop` | Restore stashed changes |

**Branch naming examples:**

```
feature/team-1-ecs-deployment
feature/team-4-langgraph-state
feature/team-6-Supabase Vector (pgvector)-client
feature/team-9-configurator-ui
hotfix/fix-auth-token-expiry
```

---

### Commit Message Format

```
<type>(team-N): <short description>

Examples:
feat(team-5): add document parser for PDF ingestion
fix(team-7): mask PII fields before Supabase Vector (pgvector) write
test(team-2): add adversarial benchmark test cases
docs(team-10): update audit log event type list
refactor(team-4): extract retry logic to graph edges
```

| Type | When to Use |
|------|------------|
| `feat` | New feature or agent capability |
| `fix` | Bug fix |
| `test` | Adding or updating tests |
| `docs` | Documentation only |
| `refactor` | Code restructure, no behavior change |
| `chore` | Build tools, dependencies, config |

---

## Part 5 — PR Checklist (Before Every Pull Request)

Complete ALL items before requesting review:

**Branch & Targeting**

- [ ] Branched from `development` (not `main` or `testing`)
- [ ] PR targets `development` as base branch
- [ ] Branch name follows `feature/team-<N>-<description>` format

**Code Quality**

- [ ] `make lint` passes — zero ruff errors, zero mypy errors, zero ESLint errors
- [ ] `make test` passes — all pytest tests green
- [ ] `npm run typecheck --workspace=frontend` passes (if frontend changed)
- [ ] No TODO comments left in production code

**Security & Compliance**

- [ ] No `.env` files, hardcoded secrets, or PII in the diff
- [ ] No API keys, tokens, or credentials committed
- [ ] All PII masked via Custom PII Functions before any LLM call or DB write
- [ ] All agent nodes are `async def` and stateless

**Architecture**

- [ ] No business logic in route handlers — only in `services/`
- [ ] All LangGraph retries are explicit graph edges (no inline try/except loops)
- [ ] Supabase Vector table naming: `autorag_{pipeline_id}_{version}`
- [ ] UUID v7 used for all new primary keys

**Quality Gates**

- [ ] Unified Score >= 0.85 (if a pipeline change was made)
- [ ] Faithfulness metric >= 0.50 (hard block if below)
- [ ] Task status updated to done in `.claude/TASKS.md`

---

## Part 6 — Engineering Rules Quick Reference

| Rule | What It Enforces |
|------|-----------------|
| **Rule 00** | Clean architecture — routes → services → repositories (never skip layers) |
| **Rule 10** | Thin routes — all business logic goes in `services/`, not route handlers |
| **Rule 30** | Always use **UUID v7** primary keys · `audit_log` = INSERT ONLY, never update |
| **Rule 50** | Advanced chunking + 4-stage retrieval + 3-layer evaluation |
| **Rule 60** | All agents: `async def` · stateless · PII-masked · log `X-Trace-ID` |
| **Rule 70** | Never hardcode secrets · Custom PII Functions mandatory · no PII in logs |
| **Rule 80** | 90% LangGraph edge coverage · 100% adversarial pass rate |
| **Rule 90** | 8-stage CI/CD · Unified Score >= 0.85 before ECS deploy |

---

## Part 7 — Deployment Gate Reference

### Unified Score Formula

```
Score = (0.25 x Recall@5) + (0.35 x Quality) + (0.25 x Faithfulness)
        - (0.10 x Latency Penalty) - (0.05 x Cost Penalty)
```

| Score | Decision |
|-------|----------|
| >= 0.85 | Auto-deploy eligible |
| 0.70 - 0.84 | Manual approval required (Mahesh / Bhavesh) |
| < 0.70 | Hard block — Diagnoser + Improver triggered |

**Faithfulness < 0.5 = hard block regardless of total score. Non-bypassable.**

### Auto-Rollback Triggers (10-minute canary window)

- Error rate > 1%
- p95 latency > 3000ms
- Unified Score drop > 0.10

### LLM Failover Chain

```
Gemini Flash 3.5 (primary) ? KiMi K2.6 (fallback) ? Gemini 3.5 (last resort)
```

---

## Part 8 — Key Contacts

| Role | Name | Contact |
|------|------|---------|
| Project Lead / Platform | Mahesh Kumar | Team 10 |
| Project Lead | Bhavesh Patel | — |
| Project Mentor | Vikas Kumar | — |
| Project Guide | Sudhanshu Kumar | Euron Consulting |
| Infra Lead | Ashish Singh | Team 1 |
| LangGraph Lead | Dandothkar Manik Prabhu | Team 4 |
| Ingestion Lead | Vikash Kumar | Team 5 |
| Vector DB Lead | Sohail Sheikh | Team 6 |
| PII/Parsing Lead | Santosh V | Team 7 |
| Reranking Lead | Gopinadh Bapatla | Team 8 |
| Dashboard Lead | Saurabh Kumar | Team 9 |

---

**Project Launch**: 05-July-2026
**Governance**: Read `.claude/CLAUDE.md` before any implementation.
**Support**: Contact Team 10 (Mahesh Kumar) for platform issues.
