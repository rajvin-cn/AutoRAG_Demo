# 👋 Welcome to AutoRAG Architect — New Team Member Guide

**Version**: v3.0 | **Updated**: 05-Jul-2026 (IST)
**Project Leads**: Mahesh Kumar · Bhavesh Patel
**Mentor**:  | **Guide**: Sudhanshu Kumar, Euron Consulting

> 🟢 **Start here. Read this entire file before touching any code.**
> This guide is written for someone joining the team for the first time —
> no assumptions about what you already know.

---

## 📋 Table of Contents

1. [What Are We Building?](#1-what-are-we-building)
2. [Your Journey — From Joining to First Commit](#2-your-journey--from-joining-to-first-commit)
3. [Find Your Team](#3-find-your-team)
4. [What to Read & In What Order](#4-what-to-read--in-what-order)
5. [Day 1 Setup — Step by Step](#5-day-1-setup--step-by-step)
6. [Understanding the Codebase](#6-understanding-the-codebase)
7. [How We Work — Rules Every Team Member Must Know](#7-how-we-work--rules-every-team-member-must-know)
8. [Things You Must NEVER Do](#8-things-you-must-never-do)
9. [Before You Mark Any Task Done](#9-before-you-mark-any-task-done)
10. [I'm Stuck — Who Do I Ask?](#10-im-stuck--who-do-i-ask)

---

## 1. What Are We Building?

### In One Sentence

**AutoRAG Architect** is a platform that automatically builds, tests, improves, and deploys AI systems that can answer questions from your company's documents — without anyone manually tuning the settings.

### A Simple Example

Imagine a company has 10,000 PDF reports. A staff member asks:
> *"What was our Q3 revenue in the Asia-Pacific region?"*

Normally, someone would have to search through all those PDFs manually.

With AutoRAG Architect, an AI reads all the documents and answers the question instantly — and the system **continuously improves its own accuracy** without human effort.

### The 9 Workers (Agents)

Think of the system as a **production line with 9 specialist workers**. Each worker does one job and passes the result to the next.

```mermaid
flowchart LR
    A["📄 Documents\ncome in"] --> B

    subgraph Loop["🔄  The 9-Agent Loop"]
        B["1️⃣ Ingest\nUpload & clean\ndocuments"] --> C
        C["2️⃣ Rewriter\nFix vague\nquestions"] --> D
        D["3️⃣ Builder\nConvert docs\nto searchable\nformat"] --> E
        E["4️⃣ Compressor\nTrim to fit\nAI memory"] --> F
        F["5️⃣ Evaluator\nScore the\nresults"] --> G
        G{"Score\n≥ 0.85?"}
        G -- No --> H["6️⃣ Observer\nWatch what\nwent wrong"]
        H --> I["7️⃣ Diagnoser\nFind the\nroot cause"]
        I --> J["8️⃣ Improver\nTry better\nsettings"]
        J --> B
        G -- Yes --> K["9️⃣ Deployer\nGo live on\nAWS"]
    end

    K --> L["✅ Live AI\nAnswering\nQuestions"]

    style A fill:#7C3AED,color:#fff
    style L fill:#10B981,color:#fff
    style G fill:#F97316,color:#fff
```

> 📖 **New to this?**
> - **Agent** = a piece of software that does one specific job automatically
> - **Score ≥ 0.85** = the AI must be at least 85% accurate before it goes live
> - **AWS** = Amazon Web Services — the cloud platform where the live system runs

---

## 2. Your Journey — From Joining to First Commit

Here is exactly what your first few days look like:

```mermaid
flowchart TD
    A(["🙋 You join\nthe team"]) --> B

    subgraph Day1["📅 Day 1 — Read & Setup"]
        B["Read this\nONBOARDING.md\nfile fully"] --> C
        C["Find your team\nin Section 3"] --> D
        D["Get your .env\nfile from your lead\nMahesh or Bhavesh"] --> E
        E["Install tools\non your laptop\nSection 5"] --> F
        F["Run the project\nlocally"] --> G
        G{"Does it\nwork?"}
        G -- No --> H["Check\nTroubleshooting\nin README.md"]
        H --> F
        G -- Yes --> I["✅ Setup\ncomplete"]
    end

    subgraph Week1["📅 Week 1 — Learn & Contribute"]
        I --> J["Read the 7 documents\nin order — Section 4"]
        J --> K["Find your task\nin TASK_TRACKER.md\n(shows Phase, Team, Status)"]
        K --> L["Create a\nfeature branch"]
        L --> M["Write code\non your task"]
        M --> N["Run quality\nchecks\nmake lint\nmake test"]
        N --> O{"All checks\npassing?"}
        O -- No --> P["Fix the\nerrors"]
        P --> N
        O -- Yes --> Q["Open a\nPull Request\nto development"]
        Q --> R(["🎉 First\ncontribution\ndone!"])
    end

    style A fill:#7C3AED,color:#fff
    style R fill:#10B981,color:#fff
    style G fill:#F97316,color:#fff
    style O fill:#F97316,color:#fff
```

---

## 3. Find Your Team

There are **10 specialist teams** with **28 engineers** total. Find your team below — this tells you who your lead is and what you will be working on.

```mermaid
flowchart TB
    PL["🎯 Project Leadership — Team 10
    ─────────────────────────────────
    Mahesh Kumar · Project Lead
    Bhavesh Patel · Co-Lead
     · Mentor"]

    PL --> T1 & T4 & T9

    subgraph Infra["☁️ Cloud Infrastructure"]
        T1["Team 1
        Lead: Ashish Singh
        ──────────────────
        Sets up AWS cloud servers
        Manages containers & network
        Handles Redis task queue"]

        T10["Team 10
        Leads: Mahesh Kumar · Bhavesh Patel · 
        ──────────────────────────────────────────────────
        Platform coordination & governance
        Deployment quality gates
        Immutable audit log
        Scrum tracking & sprint management"]
    end

    subgraph Orchestration["🤖 Agent Brain"]
        T4["Team 4
        Lead: Vanishree
        ──────────────────────────────
        Builds the LangGraph flowchart
        Controls how agents talk to each other
        Saves agent progress to database"]
    end

    subgraph AgentWork["⚙️ Agent Workers"]
        T2["Team 2
        Lead: Mrityunjay
        ──────────────────
        Builds the Evaluator agent
        Measures AI accuracy scores
        Runs hallucination tests"]

        T3["Team 3
        Lead: Vansh
        ──────────────────
        Builds Query Rewriter
        Builds Improver agent
        LLM cost tracking (Rule 86)"]

        T5["Team 5
        Lead: Vishal Prasad
        ──────────────────
        Builds document uploader
        Builds the Builder agent
        Indexes docs for search"]

        T6["Team 6
        Lead: Sohail Sheikh
        ──────────────────
        Manages vector search tables
        Builds hybrid search pipeline
        Handles retrieval accuracy"]

        T7["Team 7
        Lead: Santosh Kumar Biswal
        ──────────────────
        Builds PII detector & masker
        Parses PDF Word HTML files
        Protects private data"]

        T8["Team 8
        Lead: Gopinadh Bapatla
        ──────────────────
        Builds document splitter
        Integrates Cohere reranker
        Builds Compressor agent"]
    end

    subgraph UI["🖥️ Frontend & Dashboard"]
        T9["Team 9
        Lead: Saurabh Kumar
        ──────────────────
        E-4  ✅ Dashboard (pipelines + HITL queue)
        E-5  ✅ Configurator Wizard (6-step)
        E-6  ✅ Real-time 9-agent progress charts
        E-9  ✅ Auth UI (Login / Signup / Forgot PW)
        E-10 ✅ Retrieval page (query → chunks)
        E-11 ✅ Evaluation page (Score + RAGAS)
        E-12 ✅ Deployment page (Blue/Green) — PR #37
        E-13 ✅ Audit Logs (table + CSV export)
        E-14 ✅ Settings (Profile/Org/Keys/Members)
        F-17 ✅ Documentation UI — PR #38
        Sprint 6: F-14 ✅ F-15 ✅ F-17 ✅ F-18 ✅ F-19 ✅ F-20 ✅ F-21 ✅ DONE (7/8)
        F-16 Experiments PENDING"]
    end

    T1 --> T4
    T10 --> T1 & T4 & T9
    T4 --> T2 & T3 & T5 & T6 & T7 & T8
    T2 & T3 & T5 & T6 & T7 & T8 --> T9
```

> 💡 **Not sure which team you're on?** Ask Mahesh or Bhavesh on your first day. They will tell you your team number and introduce you to your team lead.

---

## 4. What to Read & In What Order

**Read these 7 documents before writing any code.** They build on each other — do not skip ahead.

```mermaid
flowchart LR
    A(["🟢 Start here\nONBOARDING.md\nThis file"]) --> B
    B["📋 1. BRD\nBusiness Requirements\nWhy does this project exist?\nWhat problem does it solve?"] --> C
    C["👥 2. Team Briefing\nYour team, your task\nThe full tech stack\nKnown rules & settings"] --> D
    D["🛠️ 3. README.md\nHow to install\nHow to run\nHow to verify"] --> E
    E["🔍 4. Lint Guide\nWhat are quality checks?\nWhat to do when they fail\nBeginner-friendly"] --> F
    F["📜 5. CLAUDE.md\nAll 18 engineering rules\nForbidden patterns\nDeployment governance"] --> G
    G["📦 6. PRD\nDetailed feature specs\nAPI design\nAgent contracts"] --> H
    H(["🗺️ 7. PROJECT_TREE.md\nEvery file explained\nWhere things live\nWhy they're there"])

    style A fill:#7C3AED,color:#fff
    style H fill:#10B981,color:#fff
```

| # | Document | Link | Time to Read | What You Will Learn |
|---|----------|------|-------------|-------------------|
| 1 | **Business Requirements (BRD)** | [project_docs/2_BRD/AutoRAG_BRD_v3_0.md](../project_docs/2_BRD/AutoRAG_BRD_v3_0.md) | 15 min | Why this project exists, the business goals, what success looks like |
| 2 | **Execution Board** | [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) | 10 min | Your team assignment, task phase, current status, dependencies (unified for 28 members, 92 tasks) |
| 3 | **README** | [README.md](../README.md) | 20 min | How to install everything and run the project on your laptop |
| 4 | **Sprint 1 Starter Kit** | [project-guides/](../project-guides/) | 10 min | Find your team's starter kit — task details, checklist, and acceptance criteria |
| 5 | **Engineering Contract** | [.claude/CLAUDE.md](../.claude/CLAUDE.md) | 30 min | All 18 rules the team follows, forbidden patterns, the 9-agent system design |
| 6 | **Product Requirements (PRD)** | [project_docs/3_PRD/AutoRAG_PRD_v3_0.md](../project_docs/3_PRD/AutoRAG_PRD_v3_0.md) | 30 min | Detailed feature specs, acceptance criteria, API design |
| 7 | **Project Tree** | [PROJECT_TREE.md](PROJECT_TREE.md) | 10 min | Every folder and file in the repo explained |

**Total reading time: ~2 hours.** Do this before writing a single line of code.

---

## 5. Day 1 Setup — Step by Step

### Before You Start — Check These 3 Things

> ⚠️ These are the most common reasons setup fails. Check them first.

```
✅ Check 1: Is Docker Desktop open and running on your laptop?
            Look for the whale icon in your system tray / menu bar.
            If it's not there, open Docker Desktop first.

✅ Check 2: Do you have your .env file from your lead?
            You cannot run the project without it.
            Ask Mahesh or Bhavesh: "Can you share the .env.dev file?"

✅ Check 3: Are you in the right folder?
            All commands below must be run from inside the project folder:
            PROJECT-6-AutoRAG-Architect/
```

---

### Step 1 — Get the Code

> 💡 **What is Git clone?**
> `git clone` downloads a complete copy of the project from GitHub to your laptop. You only do this once.

```bash
git clone <repo-url-shared-by-your-lead>
cd PROJECT-6-AutoRAG-Architect
```

---

### Step 2 — Get Your .env File

> 💡 **What is a .env file?**
> A `.env` file is a private text file that holds secret values — like passwords and API keys — that the project needs to run. It is **never stored in Git** (so you won't find it in the repo). Your lead creates it and shares it with you directly.
>
> ⚠️ **You do NOT create your own .env file.** You receive one from your lead.

```bash
# Your lead will share the file content — save it as .env in the project root
# Then verify it was NOT accidentally added to Git:
git status
# .env must NOT appear in the list — if it does, run:
git rm --cached .env
```

> 🔐 **Rules about the .env file:**
> - Never share it with anyone outside the team
> - Never commit it to Git (`.gitignore` already blocks this — but double-check)
> - Never hardcode any of its values directly in your code

---

### Step 3 — Install Tools on Your Laptop

> 💡 **What is a terminal / command line?**
> It is a text-based window where you type commands. On Mac: search "Terminal" in Spotlight. On Windows: search "PowerShell" in the Start menu.

Check each tool is installed by running these commands. Each should print a version number — not an error:

```bash
python --version    # Should show: Python 3.11.x
uv --version        # Should show: uv 0.x.x
node --version      # Should show: v20.x.x or higher
npm --version       # Should show: 10.x.x or higher
docker --version    # Should show: Docker version 24.x or higher
git --version       # Should show: git version 2.40.x or higher
```

> ❌ **Got "command not found"?** Install the missing tool:
>
> | Tool | Download |
> |------|---------|
> | Python 3.11 | [python.org/downloads](https://python.org/downloads) |
> | uv (Python package manager) | Mac/Linux: `curl -LsSf https://astral.sh/uv/install.sh \| sh` · Windows: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 \| iex"` |
> | Node.js + npm | [nodejs.org/en/download](https://nodejs.org/en/download) |
> | Docker Desktop | [docker.com/get-started](https://www.docker.com/get-started/) |
> | Git | [git-scm.com/downloads](https://git-scm.com/downloads) |

---

### Step 4 — Start the Local Database

> 💡 **What is Docker Compose?**
> The project needs a database (PostgreSQL) and a queue (Redis) running on your laptop during development. Docker Compose starts both of them inside containers — like small isolated virtual machines. You don't install PostgreSQL or Redis directly; Docker manages them for you.

```bash
docker compose up -d
```

> 💡 The `-d` flag means "run in the background" — your terminal stays free to use.

Check they started:

```bash
docker compose ps
```

You should see both showing `running (healthy)`:

```
NAME              STATUS
autorag-postgres  running (healthy)
autorag-redis     running (healthy)
```

> ❌ **Seeing an error?** Make sure Docker Desktop is open on your laptop first. Wait for it to fully load (the whale icon stops animating), then retry.

---

### Step 5 — Install All Dependencies

> 💡 **What are dependencies?**
> Dependencies are external code libraries the project needs — like importing a toolbox someone else built. `uv sync` installs all Python libraries. `npm install` installs all JavaScript/TypeScript libraries.

```bash
# Install Python dependencies (FastAPI, LangGraph, Supabase SDK, testing tools, etc.)
uv sync --all-groups

# Install JavaScript dependencies (Next.js dashboard, VS Code extension)
# Run this from the project root — NOT inside the autorag-client/ folder
npm install
```

> 💡 **Why two commands?** The project has two parts: a Python backend and a TypeScript frontend. Each uses a different package manager. `uv` manages Python. `npm` manages TypeScript/JavaScript.

---

### Step 6 — Create the Database Tables

> 💡 **What is a database migration?**
> A migration is a script that creates or updates the tables inside your database. Think of it like setting up shelves in a filing cabinet before you can store anything. You run migrations once after setup — then again whenever the database structure changes.

```bash
cd autorag-server
uv run alembic upgrade head
```

You should see output like:

```
INFO  Running upgrade -> 0001, Enable pgvector extension
INFO  Running upgrade 0001 -> 0002, Create all 9 core tables
INFO  Running upgrade 0002 -> 0003, Create all indexes
INFO  Running upgrade 0003 -> 0004, Create audit log protection
```

> 💡 `alembic` is the tool that manages database changes. `upgrade head` means "apply all pending changes".

---

### Step 7 — Activate Quality Checks

> 💡 **What are pre-commit hooks?**
> Hooks are small scripts that run automatically every time you type `git commit`. They check your code for common mistakes before saving it. Like a spell-checker that runs before you send an email.

```bash
uv run pre-commit install
```

After this, every time you commit code, the system will automatically:
- Check your Python code for style errors
- Check for banned/old technology names
- Check for accidentally included passwords or API keys

---

### Step 8 — Run the Project

Open **3 separate terminal windows**:

**Terminal 1 — Database (keep running in background)**
```bash
docker compose up -d
```

**Terminal 2 — Backend (Python API)**
```bash
cd autorag-server
uv run uvicorn app.main:app --reload
```

> 💡 `uvicorn` is the web server that runs the Python backend. `--reload` means it restarts automatically when you save a file.

**Terminal 3 — Frontend (Web Dashboard)**
```bash
npm run dev --workspace=autorag-client
```

---

### Step 9 — Verify Everything Works

Open these 3 URLs in your browser:

| URL | What You Should See | What It Means |
|-----|--------------------|----|
| [http://localhost:3000](http://localhost:3000) | AutoRAG dashboard (dark theme) | ✅ Frontend is running |
| [http://localhost:8000/health](http://localhost:8000/health) | `{"status": "ok"}` | ✅ Backend is running |
| [http://localhost:8000/docs](http://localhost:8000/docs) | List of all 14 API endpoints | ✅ API is working |

> 🎉 **All three working?** You are ready to start coding. Tell your team lead.

---

## 6. Understanding the Codebase

### Where Does Your Code Go?

The project follows a strict **layered architecture**. This means each type of code has exactly one place it belongs. Never put code in the wrong layer.

```mermaid
flowchart TB
    Browser["🌐 Browser\nor API Client\nsends a request"] --> Routes

    subgraph Backend["⚙️ Backend — autorag-server/app/"]
        Routes["📬 routes/\nReceives the request\nValidates the input\nReturns the response\n\n❌ No business logic here"]
        Services["🧠 services/\nAll business logic lives here\nDecides what to do\nOrchestrates the steps\n\n❌ No database calls here"]
        Repos["🗄️ repositories/\nAll database reads and writes\nOnly place that touches the DB\n\n❌ No logic here"]
        DB[("🗃️ Supabase\nPostgreSQL\nDatabase")]

        Routes --> Services
        Services --> Repos
        Repos --> DB
    end

    Agents["🤖 graph/\nThe 9 AI agents\nLangGraph nodes\nCalled by services"] 
    Services --> Agents

    style Routes fill:#0A66C2,color:#fff
    style Services fill:#7C3AED,color:#fff
    style Repos fill:#10B981,color:#fff
    style DB fill:#1E1B4B,color:#fff
```

> 📖 **Plain English:**
> - **routes/** = the reception desk. Receives requests, checks they're valid, passes to services, returns the answer. No decisions made here.
> - **services/** = the manager. Makes all decisions. Coordinates work between repositories and agents.
> - **repositories/** = the filing clerk. Only reads from and writes to the database. No decisions made here.
> - **graph/** = the AI workers. The 9 agents. Called by services when AI work is needed.

---

### Key Technical Terms Explained

| Term | What It Means in Plain English |
|------|-------------------------------|
| **API** | A set of URLs that other software can call to make things happen. Like a menu at a restaurant — you order from it, the kitchen does the work |
| **Endpoint** | One specific URL in the API. Example: `/api/v1/evaluate` triggers the evaluation process |
| **FastAPI** | The Python framework used to build the 14 API endpoints. It automatically creates documentation for them |
| **Next.js** | The framework used to build the web dashboard (the thing you see in your browser) |
| **TypeScript** | A stricter version of JavaScript that catches type errors before the code runs |
| **LangGraph** | A tool that builds AI workflows as a flowchart — nodes (steps) connected by edges (arrows). Used to control the 9 agents |
| **PostgreSQL** | The relational database — stores structured data like pipeline configs, scores, user info in rows and columns |
| **Supabase** | A cloud platform that provides PostgreSQL, vector search, and file storage all in one |
| **pgvector** | A plugin for PostgreSQL that adds vector search (semantic / meaning-based search) |
| **Vector** | A list of numbers that represents the meaning of a piece of text. Similar texts get similar vectors |
| **Embedding** | The process of converting text into a vector. "Gemini Embedding 2" is the AI model that does this |
| **Chunking** | Splitting a large document into smaller pieces before indexing. Like dividing a book into paragraphs |
| **Redis** | An in-memory database used as a fast message queue between the 9 agents |
| **Docker** | A tool that packages the app and all its dependencies into a container — runs the same way on every machine |
| **Alembic** | A tool that applies database structure changes safely, in a tracked sequence |
| **Migration** | A versioned script that changes the database structure (adds tables, columns, indexes) |
| **Ruff** | A Python code style checker. Finds and fixes messy or incorrect code formatting |
| **mypy** | A Python type checker. Catches bugs where the wrong type of data is passed to a function |
| **ESLint** | A TypeScript/JavaScript code style checker |
| **pre-commit** | Scripts that run automatically before every `git commit` to catch mistakes early |
| **PII** | Personally Identifiable Information — names, emails, phone numbers, IDs. Must be hidden before any AI processes it |
| **Faithfulness** | A score (0 to 1) measuring whether the AI answer sticks to what's in the documents. < 0.5 = AI is making things up. Always blocked from deploying |
| **Unified Score** | A single 0–1 number combining accuracy, speed, and cost. Must be ≥ 0.85 to deploy |
| **ECS Fargate** | AWS's serverless container hosting — runs the app in the cloud without managing physical servers |
| **AWS** | Amazon Web Services — the cloud platform where the production system runs |
| **Blue/Green Deploy** | Running two versions at once; traffic switches to the new one gradually with instant rollback if something breaks |
| **Pull Request (PR)** | A request to merge your code branch into the main codebase. Requires code review and all quality checks to pass |
| **Branch** | An isolated copy of the codebase where you make changes without affecting others |
| **.env file** | A private file with secret values (API keys, passwords). Never committed to Git |
| **CI/CD** | Continuous Integration / Continuous Deployment — automated checks and deployments that run on every code push |

---

## 7. How We Work — Rules Every Team Member Must Know

### The Git Branch Rules

```mermaid
flowchart LR
    Your["💻 Your laptop\nfeature branch"] -- "Pull Request\n+ code review" --> Dev
    Dev["🔀 development\nbranch\nshared team work"] -- "all tests pass" --> Test
    Test["🧪 staging\nbranch\nstaging environment"] -- "smoke tests +\nmanual approval" --> Main
    Main["🚀 main\nbranch\nproduction live"]

    style Your fill:#7C3AED,color:#fff
    style Dev fill:#0A66C2,color:#fff
    style Test fill:#F97316,color:#fff
    style Main fill:#10B981,color:#fff
```

| Branch | What It Is | Who Can Push |
|--------|-----------|-------------|
| `feature/your-name` | Your personal working branch | You — created from `development` |
| `development` | Shared team integration | Via Pull Request only — never push directly |
| `staging` | Staging environment | Leads only |
| `main` | Live production | Leads only — after manual approval gate |

**How to create your branch:**
```bash
git checkout development          # Start from the development branch
git pull                          # Get the latest changes
git checkout -b feature/your-task-name    # Create your branch
# Example: git checkout -b feature/team5-builder-agent
```

---

### The Daily Coding Loop

```mermaid
flowchart TD
    A(["Start work\nfor the day"]) --> B["Pull latest changes\ngit pull origin development"]
    B --> C["Write your code\nin the correct layer\nroutes / services / repos / graph"]
    C --> D["Check your work\nmake lint\nmake test"]
    D --> E{"All checks\npassing?"}
    E -- No --> F["Read the error\nmessage carefully\nFix it"]
    F --> D
    E -- Yes --> G["Commit your code\ngit add .\ngit commit -m 'feat: describe what you did'"]
    G --> H["Push to GitHub\ngit push origin feature/your-branch"]
    H --> I["Open a Pull Request\nto development branch"]
    I --> J(["✅ Done for today"])

    style A fill:#7C3AED,color:#fff
    style J fill:#10B981,color:#fff
    style E fill:#F97316,color:#fff
```

---

### The Quality Checks — What They Are and What to Do

Every time you run `make lint` and `make test`, these checks run:

| Check | Tool | What It Catches | How to Fix |
|-------|------|----------------|-----------|
| Python style | `ruff` | Messy code, unused imports, wrong formatting | Run `make format` — it auto-fixes most issues |
| Python types | `mypy` | Wrong data types passed to functions | Read the error — it tells you exactly what type is expected |
| TypeScript style | `ESLint` | Messy TypeScript code | Run `npm run lint --workspace=autorag-client` — it shows the exact line |
| TypeScript types | `tsc` | Type errors in frontend code | Read the error — same as mypy but for TypeScript |
| Backend tests | `pytest` | Functions not working as expected | Read which test failed and why — fix the code it's testing |

> 💡 **Golden rule:** Never ignore a failing check. Never comment out a test. Fix the root cause.

---

## 8. Things You Must NEVER Do

These are hard rules. Breaking them can affect the whole team or the live production system.

```mermaid
flowchart TD
    subgraph NEVER["🚫 NEVER DO THESE"]
        N1["❌ Push directly to main\nor development\nAlways use a Pull Request"]
        N2["❌ Commit a .env file\nor any password / API key\nin your code"]
        N3["❌ Use 'latest' as a\nDocker image tag\nAlways use a specific version"]
        N4["❌ Put business logic\nin routes/\nIt belongs in services/"]
        N5["❌ Use try/except loops\ninside AI agent nodes\nRetries must be graph edges"]
        N6["❌ Skip writing tests\nfor API routes or agent changes\nAll critical paths need tests"]
        N7["❌ Use real customer data\nin local or dev environments\nUse synthetic test data only"]
        N8["❌ Bypass the 0.85\nscore gate\nEven for urgent fixes"]
    end
```

| ❌ Never Do This | ✅ Do This Instead |
|-----------------|-------------------|
| Push directly to `main` or `development` | Always create a `feature/` branch, then open a Pull Request |
| Put a password or API key in your code | Put it in the `.env` file and read it with `settings.VARIABLE_NAME` |
| Write `# TODO: add tests later` | Write the test in the same Pull Request as the code |
| Add logic directly in a route handler | Move it to a service function |
| Use `try/except` retry loops inside agent nodes | Retry logic must be explicit edges in the LangGraph flowchart |
| Deploy with a score below 0.85 | Fix the pipeline — the gate is non-negotiable |
| Use real names, emails, or personal data in dev | Use fake/synthetic data — the system auto-masks PII anyway |

---

## 9. Before You Mark Any Task Done

Every task in [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) has acceptance criteria. But **before marking anything complete**, verify ALL of these:

```mermaid
flowchart TD
    A(["Task complete?\nLet's check..."]) --> B

    B{"make lint\npasses?"} -- No --> B1["Fix lint errors\nmake format helps"] --> B
    B -- Yes --> C

    C{"make test\npasses?"} -- No --> C1["Fix failing tests"] --> C
    C -- Yes --> D

    D{"No .env or\nsecrets in diff?"} -- "Found some!" --> D1["Remove them\ngit rm --cached file"] --> D
    D -- Clean --> E

    E{"Branch targeting\ndevelopment\nnot main?"} -- No --> E1["Change PR target\nto development"] --> E
    E -- Yes --> F

    F{"TASK_TRACKER.md status\nupdated to Done?"} -- No --> F1["Update TASK_TRACKER.md"] --> F
    F -- Yes --> G(["✅ Task is\ntruly done"])

    style A fill:#7C3AED,color:#fff
    style G fill:#10B981,color:#fff
    style B fill:#F97316,color:#fff
    style C fill:#F97316,color:#fff
    style D fill:#F97316,color:#fff
    style E fill:#F97316,color:#fff
    style F fill:#F97316,color:#fff
```

### The Full Checklist

- [ ] `make lint` passes — zero errors in Python and TypeScript
- [ ] `make test` passes — all backend tests are green
- [ ] No `.env` file or hardcoded passwords in your code changes
- [ ] Pull Request targets the `development` branch (not `main`)
- [ ] At least one peer has reviewed and approved your Pull Request
- [ ] Your task row in [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) is updated to ✅

---

## 10. I'm Stuck — Who Do I Ask?

### First — Try These Self-Service Steps

```mermaid
flowchart TD
    A(["🤔 I'm stuck"]) --> B{"What kind\nof problem?"}

    B -- "Setup or\ninstall issue" --> C["Check README.md\nSection 18\nTroubleshooting"]
    B -- "Code quality\ncheck failing" --> D["Read the error\nmessage fully\nRun make format first"]
    B -- "Don't understand\na rule or pattern" --> E["Read CLAUDE.md\nSearch for the keyword"]
    B -- "Not sure where\nmy code goes" --> F["Read PROJECT_TREE.md\nFind your layer"]
    B -- "Agent / LangGraph\nquestion" --> G["Read .claude/specs/agents/\nfor your specific agent"]
    B -- "Still stuck after\ntrying the above" --> H

    C & D & E & F & G --> I{"Problem\nsolved?"}
    I -- Yes --> Z(["✅ Keep going"])
    I -- No --> H["Ask a human\nsee table below"]

    style A fill:#7C3AED,color:#fff
    style Z fill:#10B981,color:#fff
```

### Ask a Human

| Your Question | Ask This Person |
|--------------|----------------|
| "What is my task this week?" | Your **team lead** (see Section 3 for your lead's name) |
| "I don't understand a business requirement" | **Bhavesh Patel** — Project Co-Lead |
| "I'm stuck on a technical architecture question" | **Mahesh Kumar** — Project Lead |
| "My code isn't working and I've tried everything" | **** — Mentor |
| "CI/CD is failing and I don't know why" | Your team lead first, then Mahesh |
| "Should I use X or Y approach?" | Your team lead — they know the team conventions |
| "I think I found a bug in someone else's code" | Raise it in the team chat first — don't fix it without discussion |

### Quick Answer Card

| Question | Answer |
|----------|--------|
| What score does a pipeline need to deploy? | **Unified Score ≥ 0.85** — non-negotiable |
| What happens if Faithfulness is below 0.5? | **Hard block** — never deploys, no override possible |
| Which branch do I merge into? | **development** — always, via Pull Request |
| Where do I find my task? | [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) |
| Where do I find the tech stack? | [.claude/specs/stack.md](../.claude/specs/stack.md) |
| Where do I find the database schema? | [.claude/specs/database.md](../.claude/specs/database.md) |
| What AI model do we use? | Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 (failover chain) |
| What embedding model do we use? | **Gemini Embedding 2** — the only approved one |
| How do I name a vector search table? | `autorag_{pipeline_id}_{version}` — frozen format, never change it |
| What's the new task numbering? | Phase-based format (e.g., D-1, E-2 ✅, F-3). See [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) for old P-number mapping |

---

## 📎 Quick Reference Links

| Resource | Link |
|----------|------|
| Engineering rules (all 18) | [.claude/rules/coding-standards.md](../.claude/rules/coding-standards.md) |
| API endpoints (all 14) | [.claude/docs/API_SPEC.md](../.claude/docs/API_SPEC.md) |
| Agent contracts | [.claude/specs/agents/](../.claude/specs/agents/) |
| Database schema | [.claude/specs/database.md](../.claude/specs/database.md) |
| Full tech stack | [.claude/specs/stack.md](../.claude/specs/stack.md) |
| AWS infrastructure | [.claude/specs/aws-infrastructure.md](../.claude/specs/aws-infrastructure.md) |
| 7-week roadmap | [.claude/PLAN.md](../.claude/PLAN.md) |
| Sprint tasks (unified board) | [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) |
| Task ID reference (old P-numbers) | [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) |
| Architecture decisions (why we chose each tool) | [.claude/adr/](../.claude/adr/) |
| Architecture overview | [architecture/README.md](../architecture/README.md) |
| Security tool guide | [security/README.md](../security/README.md) |

---

*AutoRAG Architect v3.0 — Euron AI Product Engineering — © 2026 All Rights Reserved*
*Questions about this document? Ask Mahesh Kumar or Bhavesh Patel.*
