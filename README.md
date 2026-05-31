# 🤖 AutoRAG Architect — Self-Improving AI Document Search Platform

**Project Leads**: Mahesh Kumar · Bhavesh Patel
**Mentor**: Vikas Kumar | **Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v3.0 | **Status**: SOT Aligned | **Last Updated**: 29-May-2026 (IST)

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![LangGraph](https://img.shields.io/badge/LangGraph-0.2+-orange)
![Supabase](https://img.shields.io/badge/Supabase-Database%20%2B%20Vector%20%2B%20Storage-3ECF8E?logo=supabase)
![AWS ECS](https://img.shields.io/badge/AWS-ECS_Fargate-yellow?logo=amazon-aws)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=github-actions)

---

## 📋 Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [System Workflow — At a Glance](#2-system-workflow--at-a-glance)
3. [Team Responsibilities](#3-team-responsibilities)
4. [How It Works — The 9-Agent Loop](#4-how-it-works--the-9-agent-loop)
5. [Technology Stack](#5-technology-stack)
6. [Folder Structure — Where Everything Lives](#6-folder-structure--where-everything-lives)
7. [Before You Start — What You Need](#7-before-you-start--what-you-need)
8. [Step-by-Step Setup Guide](#8-step-by-step-setup-guide)
9. [Starting the Project](#9-starting-the-project)
10. [Verify Everything Is Working](#10-verify-everything-is-working)
11. [Daily Developer Commands](#11-daily-developer-commands)
12. [API Endpoints — The 14 URLs](#12-api-endpoints--the-14-urls)
13. [Deployment & Quality Gates](#13-deployment--quality-gates)
14. [CI/CD Pipeline — Automated Quality Control](#14-cicd-pipeline--automated-quality-control)
15. [Environments — Local vs Dev vs Production](#15-environments--local-vs-dev-vs-production)
16. [What Runs Automatically](#16-what-runs-automatically)
17. [Key Project Files & Governance](#17-key-project-files--governance)
18. [Troubleshooting Common Problems](#18-troubleshooting-common-problems)

---

## 1. What Is This Project?

### The Simple Explanation

**AutoRAG Architect** is a platform that automatically builds, tests, fixes, and deploys AI-powered document search systems — with minimal human effort.

Imagine you have thousands of company documents (PDFs, reports, manuals). You want an AI that can answer questions from those documents accurately. Building that AI system normally takes weeks of manual work. **AutoRAG Architect automates the entire process.**

> 💡 **RAG** stands for **Retrieval-Augmented Generation** — it means the AI reads your documents first, then answers questions based on what it found. This makes it far more accurate than a generic AI that just guesses.

### The Business Value

| Without AutoRAG | With AutoRAG |
|----------------|-------------|
| Engineers spend weeks manually tuning AI settings | System tunes itself automatically using 9 AI agents |
| No visibility into why the AI gives wrong answers | Full audit trail + 5-category failure diagnosis |
| Manual deployment with high risk of errors | Automated deployment with instant rollback safety |
| No quality gate before going live | Hard score threshold — below 0.85 = blocked automatically |

### What This System Is NOT

| ❌ Not This | ✅ It Is This |
|------------|--------------|
| A general chatbot like ChatGPT | An autonomous RAG pipeline builder |
| A no-code drag-and-drop tool | A production-grade engineering platform |
| A replacement for Google or search engines | A question-answering system trained on YOUR documents |
| A replacement for MLflow *(experiment tracking tool)* | A system that uses MLflow for experiment tracking |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 2. System Workflow — At a Glance

> 💡 This diagram shows the **end-to-end journey** — from uploading a document to a live AI system running in production. Each box is one stage; arrows show what happens next.

```mermaid
flowchart TD
    A([👤 User uploads documents]) --> B[⚙️ Configurator\n6-step setup wizard]
    B --> C[📥 Ingest Agent\nParse · Mask PII · Chunk · Index]
    C --> D[🔍 Query Rewriter\nClarify vague questions]
    D --> E[🏗️ Builder Agent\nEmbed text into vectors\nStore in Supabase Vector]
    E --> F[✂️ Compressor Agent\nTrim content to fit AI memory]
    F --> G[📊 Evaluator Agent\nScore: Recall + Quality + Faithfulness]

    G --> H{Unified Score ≥ 0.85?}

    H -- No --> I[🔬 Observer Agent\nWatch live quality & cost]
    I --> J[🩺 Diagnoser Agent\nClassify root cause\n5 failure types]
    J --> K[🛠️ Improver Agent\nGenerate better settings]
    K --> C

    H -- Yes --> L{Score 0.70–0.84?}
    L -- Yes --> M([📧 Human Approval\nSendGrid + WhatsApp alert\nMahesh / Bhavesh])
    M -- Approved --> N
    M -- Rejected --> K
    L -- No, ≥ 0.85 --> N[🚀 Deployer Agent\nBlue/Green deploy\nto AWS ECS Fargate]

    N --> O([✅ Live in Production\n10-min canary window])
    O --> P{Auto-rollback trigger?}
    P -- Error > 1% or Latency > 3s --> Q([⏪ Instant Rollback\nPrevious version restored])
    P -- All clear --> I

    style A fill:#7C3AED,color:#fff
    style O fill:#10B981,color:#fff
    style Q fill:#EF4444,color:#fff
    style H fill:#F97316,color:#fff
    style L fill:#F97316,color:#fff
    style M fill:#0A66C2,color:#fff
```

---

## 3. Team Responsibilities

> 💡 **32 engineers · 10 teams.** Each team owns one slice of the system. Read your row, find your lead, know your job.

### Who Leads What

| Team | Lead(s) | Size | What They Build |
|------|---------|------|----------------|
| 🟣 **Team 10** | Mahesh Kumar | 3 | Platform governance, deployment gate (score ≥ 0.85), audit log, sprint management |
| ⬛ **Team 1** | Ashish Singh | 4 | AWS cloud setup — network, containers, security, Redis queue |
| 🔵 **Team 4** | Dandothkar Manik Prabhu | 3 | LangGraph flowchart that controls all 9 agents and saves their progress |
| 🔵 **Team 2** | Selva Jeyaseelan | 3 | Measures pipeline quality — Unified Score, RAGAS, hallucination tests |
| 🔵 **Team 3** | Ranjith Kumar V | 3 | Query Rewriter (clarifies questions) + Improver (finds better settings) |
| 🔵 **Team 5** | Vikash Kumar | 4 | Document uploader + Builder agent (indexes docs so they can be searched) |
| 🔵 **Team 6** | Sohail Sheikh | 4 | Vector search tables + hybrid search pipeline (finds the right document chunks) |
| 🔵 **Team 7** | Santosh V | 3 | PII detector & masker + document parser (PDF, Word, HTML) |
| 🔵 **Team 8** | Gopinadh Bapatla | 2 | Document splitter + Cohere reranker + Compressor agent |
| 🟢 **Team 9** | Saurabh Kumar | 2 | Web dashboard, setup wizard, live agent progress charts |

---

### Execution Phases

The project is structured in **8 phases** across two parallel tracks:

**Track 1: Pre-Execution (Lead Responsibilities) — 5 Phases**

| Phase | Focus | Owner | Status |
|-------|-------|-------|--------|
| **Pre-A** | Foundation Stabilization | Mahesh Kumar | ✅ Complete |
| **Pre-B** | Governance Freeze | Mahesh Kumar | ✅ Complete |
| **Pre-C** | Shared Infrastructure Setup | Team 1 + Mahesh/Bhavesh | 🚧 In Progress |
| **Pre-D** | Team Execution Readiness | Mahesh Kumar + Team 10 | 🚧 Partial |
| **Pre-E** | Technical Readiness Validation | All Teams | 🚧 Partial |

**Track 2: Product Build (All 10 Teams) — 3 Phases** *(Start after Pre-Execution)*

| Phase | Focus | Deliverables | Teams Involved |
|-------|-------|--------------|---|
| **Build-A** | Core MVP + Evaluation Runtime | Backend API, database schemas, document ingestion, PII masking, 3-layer evaluator gate (score ≥ 0.85) | Teams 1–10 |
| **Build-B** | LangGraph Orchestration + UI | LangGraph state machine (9-agent control flow), Next.js dashboard, Configurator wizard, Diagnoser & Improver agents | Teams 1–10 |
| **Build-C** | Production Hardening + Launch | ECS Fargate deployment, Blue/Green ALB rules, observability (Prometheus + Grafana), security hardening, load testing | Teams 1–10 |

> 💡 **Pre-Execution must complete before Product Build begins.** Within each phase, multiple teams work in parallel on different components.

---

## 4. How It Works — The 9-Agent Loop

The system uses **9 specialised AI agents** — think of them as 9 expert workers, each responsible for one job, passing their work to the next. They form a closed loop that keeps improving over time.

```
  📄 Your Documents Come In
         ↓
  ┌──────────────┐     ┌─────────────────┐     ┌──────────────┐     ┌──────────────────┐
  │  1. Ingest   │ →   │  2. Rewriter    │ →   │  3. Builder  │ →   │  4. Compressor   │
  │              │     │                 │     │              │     │                  │
  │ Upload docs  │     │ Rewrites vague  │     │ Converts     │     │ Trims content    │
  │ Hide private │     │ user questions  │     │ docs to      │     │ to fit the AI's  │
  │ information  │     │ to be clearer   │     │ searchable   │     │ memory limit     │
  │ Split into   │     │ before search   │     │ format       │     │                  │
  │ chunks*      │     │                 │     │ (embeddings*)│     │                  │
  └──────────────┘     └─────────────────┘     └──────────────┘     └──────────────────┘
                                                                              ↓
  ┌──────────┐    ┌───────────┐    ┌────────────┐    ┌────────────┐    ┌────────────┐
  │ 9. Deploy│ ←  │ 8. Improve│ ←  │7. Diagnose │ ←  │6. Observe  │ ←  │5. Evaluate │
  │          │    │           │    │            │    │            │    │            │
  │ Blue/    │    │ Generates │    │ Finds the  │    │ Watches    │    │ Scores the │
  │ Green*   │    │ better    │    │ root cause │    │ live speed │    │ pipeline   │
  │ deploy   │    │ settings  │    │ of failure │    │ cost and   │    │ for quality│
  │ to AWS   │    │ to try    │    │ (5 types)  │    │ quality    │    │ accuracy   │
  └──────────┘    └───────────┘    └────────────┘    └────────────┘    └────────────┘
                                                                        ✅ Score ≥ 0.85
                                                                        → proceeds to deploy
                                                                        🚫 Score < 0.85
                                                                        → loop continues
```

> 📖 **Glossary for this diagram:**
> - **Chunks** — Large documents are split into smaller pieces (like paragraphs) so the AI can search them more precisely
> - **Embeddings** — Text converted into numbers that capture its meaning. Similar sentences get similar numbers, enabling smart search
> - **Blue/Green deploy** — Running two versions of the app simultaneously; traffic switches to the new one only after it passes quality checks. If something goes wrong, traffic instantly switches back

**The loop never stops.** After a pipeline is deployed, Agent 6 (Observer) keeps watching it live. If quality drops, Agents 7 and 8 kick in automatically to diagnose and fix it.

### The Configurator (Not an Agent)

Before the loop begins, a user goes through a **6-step setup wizard** (called the Configurator) to tell the system what documents to use and what settings to start with. This is a web form — not an AI agent.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 5. Technology Stack

> 💡 **Why does the tech stack matter to a business manager?** The choices below determine reliability, cost, speed, and vendor lock-in. Each choice was made deliberately — see the [Architecture Decision Records](.claude/adr/) for the reasoning.

### Core Platform

| What It Does | Technology Used | Plain-English Explanation |
|-------------|----------------|--------------------------|
| **Backend API** | Python 3.11 + FastAPI | The engine that runs all 9 agents and exposes the 14 web endpoints |
| **Agent Orchestration** | LangGraph + Redis | LangGraph = the flowchart that controls agent order and decisions. Redis = fast in-memory queue between agents |
| **Frontend Dashboard** | Next.js 14 + TypeScript + Tailwind CSS | The web interface your team uses to monitor pipelines, scores, and deployments |
| **Developer Tool** | VS Code Extension | Optional tool that lets engineers query the system from their code editor |

### Data & Storage — All via Supabase

> 💡 **Supabase** is a managed cloud platform that provides three services in one: a relational database, a vector search engine, and file storage. Using one platform instead of three AWS services reduces cost, complexity, and maintenance.

| What It Stores | Technology | What It Replaced |
|---------------|-----------|-----------------|
| **Pipeline configs, scores, audit logs** | Supabase PostgreSQL *(a structured database)* | AWS RDS *(separate managed database service)* |
| **Document search index** | Supabase Vector / pgvector *(a vector search engine)* | Qdrant *(separate vector database service)* |
| **Raw documents and files** | Supabase Storage *(cloud file storage)* | Amazon S3 *(separate file storage service)* |

### AI Models

| Role | Technology | What Happens If It Fails |
|------|-----------|--------------------------|
| **Primary AI (answers questions)** | Gemini Flash 3.5 by Google | Automatically switches to KiMi K2.6 |
| **Fallback AI #1** | KiMi K2.6 | Automatically switches to Gemini 3.5 |
| **Fallback AI #2** | Gemini 3.5 | Last resort — alerts team |
| **Text-to-numbers converter** | Gemini Embedding 2 | Only approved model — changing it requires a new database |
| **Search result re-sorter** | Cohere Rerank v3 → BGE-Reranker | Improves accuracy of which document chunks are returned |
| **Private data protector** | Custom PII Masking Functions | Strips names, emails, phone numbers before any AI sees the content |

> 💡 **PII** = Personally Identifiable Information. Examples: someone's name, email address, phone number, national ID. Our custom masking functions automatically detect and hide this before any document reaches an AI model.

### Infrastructure & Operations

| What | Technology | Plain-English Explanation |
|------|-----------|--------------------------|
| **Cloud hosting** | AWS ECS Fargate | Runs our application in containers on Amazon's cloud — no servers to manage |
| **Container storage** | AWS ECR | Stores packaged versions of our application (like zip files for servers) |
| **Traffic manager** | AWS ALB + WAF | Routes web requests to the right service; blocks malicious traffic |
| **Secret storage** | AWS Secrets Manager | Stores API keys and passwords securely — never in code |
| **Infrastructure as code** | Terraform | Describes all AWS resources in text files so the entire infrastructure can be rebuilt identically |
| **Monitoring** | Prometheus + Grafana | Collects performance numbers + displays them as live dashboards |
| **Experiment tracking** | MLflow | Records every AI experiment — what settings were tried, what scores resulted |
| **Notifications** | SendGrid + WhatsApp (Wati/Twilio) | Sends email + WhatsApp alerts when human approval is needed |
| **API testing** | Postman | Tool to manually test the 14 API endpoints |
| **Automated pipeline** | GitHub Actions (8 stages) | Runs quality checks automatically on every code change |

### Developer Quality Tools

| Tool | Language | What It Does |
|------|---------|-------------|
| **Ruff** | Python | Automatically finds and fixes code style issues |
| **mypy** | Python | Checks that all data types are used correctly — catches bugs before runtime |
| **pytest** | Python | Runs automated tests against the backend |
| **ESLint** | TypeScript | Finds code quality issues in the frontend |
| **Prettier** | TypeScript / JSON / Markdown | Automatically formats files consistently |
| **Turborepo** | Monorepo | Runs build and lint tasks across frontend + extension in parallel |
| **Alembic** | Database | Manages database schema changes safely *(like version control for table structures)* |
| **Playwright** | End-to-End tests | Simulates a real user going through all 14 API endpoints |
| **pre-commit** | Git | Runs quality checks automatically before any code is committed |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 6. Folder Structure — Where Everything Lives

> 💡 This is the map of the project. Every file has a home — nothing is placed at random.

```
PROJECT-6-AutoRAG-Architect/           ← The root of the entire project
│
├── 📁 .claude/                        ← AI ENGINEERING OPERATING SYSTEM
│   │                                    (AI coding assistants read this before writing any code)
│   ├── CLAUDE.md                      ← Master rules — 17 coding standards, forbidden patterns
│   ├── PLAN.md                        ← 7-week roadmap + 29-person team assignments
│   ├── TASK_TRACKER.md                ← Unified execution board — canonical status for all 32 team members (Phase, Task ID, Team, Status)
│   ├── NAMING_REFERENCE.md            ← Task ID mapping guide (old P-numbers → new Phase-based format)
│   ├── MEMORY.md                      ← Frozen contracts, lessons learned, anti-patterns
│   ├── adr/                           ← Architecture Decision Records — WHY we chose each technology
│   ├── rules/                         ← 17 numbered coding policies (one file each)
│   ├── specs/                         ← Deep technical specifications (database, API, agents)
│   │   └── agents/                    ← Interface contracts for each of the 9 agents
│   ├── prompts/                       ← AI prompts for code review, debugging, refactoring
│   ├── hooks/                         ← Scripts that run automatically after every file edit
│   └── skills/                        ← Reusable task playbooks for common engineering tasks
│
├── 📁 .github/
│   └── workflows/
│       ├── lint.yml                   ← Stage 1: Code style check (runs on every push)
│       ├── test.yml                   ← Stage 2–3: Automated tests (backend + frontend)
│       ├── security.yml               ← Security scan for secrets + vulnerabilities (daily)
│       ├── deploy.yml                 ← Stages 4–8: Build → test → deploy to AWS
│       └── infra.yml                  ← Infrastructure validation (only when infra/ changes)
│
├── 📁 autorag-server/                 ← PYTHON BACKEND (FastAPI + LangGraph)
│   ├── app/
│   │   ├── main.py                    ← Entry point — starts the FastAPI application
│   │   ├── core/                      ← Config, security, shared utilities
│   │   ├── routes/                    ← The 14 API endpoints (receive requests only — no logic)
│   │   ├── services/                  ← All business logic lives here
│   │   ├── repositories/              ← All database read/write operations live here
│   │   ├── models/                    ← Database table definitions (9 tables)
│   │   ├── db/                        ← Database connection and session management
│   │   ├── graph/                     ← LangGraph agent node functions (the 9 agents)
│   │   ├── chunkers/                  ← Document splitting strategies (semantic, hierarchical, late)
│   │   ├── retrieval/                 ← Search pipeline (dense → hybrid → rerank → HyDE)
│   │   ├── guardrails/                ← Safety checks (PII, injection, hallucination detection)
│   │   └── schemas/                   ← Request/response data shapes (Pydantic models)
│   ├── migrations/                    ← Alembic database migration files
│   │   └── versions/                  ← 0001_base → 0002_schema → 0003_indexes → 0004_trigger
│   ├── tests/
│   │   ├── unit/                      ← Fast tests with no database required
│   │   ├── integration/               ← Real database + real API tests
│   │   └── fixtures/
│   │       └── adversarial_qa.json    ← 10 unanswerable questions — hallucination benchmark (sealed)
│   ├── alembic.ini                    ← Database migration configuration
│   ├── pyproject.toml                 ← Python project config (ruff, mypy, pytest settings)
│   └── .env.example                   ← Template showing every required environment variable
│
├── 📁 autorag-client/                 ← WEB DASHBOARD (Next.js 14)
│   ├── app/                           ← Pages (pipelines, evaluate, experiments, audit log, settings)
│   ├── components/                    ← Reusable UI pieces (cards, charts, tables, navigation)
│   ├── features/                      ← Feature modules (pipeline, evaluation, deployment)
│   ├── hooks/                         ← React hooks for fetching data and managing state
│   ├── services/                      ← API client functions (how frontend talks to backend)
│   ├── types/                         ← TypeScript type definitions
│   └── tests/                         ← Frontend unit and component tests
│
├── 📁 vscode-extension/               ← DEVELOPER TOOL (VS Code Extension)
│   │                                    Lets engineers query pipelines from their code editor
│   └── src/                           ← Extension source code (TypeScript)
│
├── 📁 infra/                          ← AWS INFRASTRUCTURE AS CODE (Terraform)
│   ├── bootstrap/                     ← One-time setup: AWS Secrets Manager + provider config
│   ├── modules/
│   │   ├── vpc/                       ← Virtual Private Cloud — isolated network on AWS
│   │   ├── ecr/                       ← Container image registry (stores packaged app versions)
│   │   ├── alb/                       ← Load balancer — distributes web traffic
│   │   ├── iam_core/                  ← Permissions — what the app is allowed to do on AWS
│   │   ├── ecs_fargate/               ← Serverless container hosting — runs the application
│   │   ├── rds/                       ← ⚠️ Legacy stub — replaced by Supabase PostgreSQL
│   │   └── s3_buckets/                ← ⚠️ Legacy stub — replaced by Supabase Storage
│   ├── environments/
│   │   ├── dev.tfvars.example         ← Dev environment configuration template
│   │   └── staging.tfvars.example     ← Staging environment configuration template
│   └── ci/                            ← Blue/Green ECS deployment reference configuration
│
├── 📁 observability/                  ← MONITORING & ALERTING
│   ├── prometheus/                    ← Collects performance numbers from the application
│   ├── grafana/dashboards/            ← Visual dashboards (error rates, latency, scores)
│   ├── alerts/                        ← Alert rules (fires when error rate > 1%, latency > 3s)
│   └── slo/                           ← Service Level Objectives — target uptime and performance
│
├── 📁 security/                       ← SECURITY SCANNING CONFIGURATION
│   ├── README.md                      ← Security tool guide + local run instructions
│   ├── .gitleaks.toml                 ← Scans for accidentally committed passwords and API keys
│   ├── bandit.yaml                    ← Python code security scanner (SQL injection, eval() usage)
│   ├── dependency-policy.md           ← Rules for adding new packages (CVE thresholds, licenses)
│   └── guardrails/                    ← AI safety governance (policies + test datasets)
│       ├── policies/                  ← PII policy, hallucination policy, compliance policy
│       └── test-datasets/             ← Adversarial questions + jailbreak prompt test sets
│
├── 📁 architecture/                   ← HUMAN-READABLE ARCHITECTURE DOCS
│   ├── README.md                      ← Navigation index for leads and reviewers
│   └── adr-index.md                   ← All 5 technology decisions summarised
│
├── 📁 scripts/                        ← UTILITY SCRIPTS
│   ├── dev-setup.sh                   ← First-time setup script (Mac/Linux)
│   ├── dev-setup.ps1                  ← First-time setup script (Windows)
│   ├── check-stack-sync.sh            ← Detects stale/wrong technology references in code
│   └── check-stack-sync.ps1           ← Same for Windows
│
├── 📁 project_docs/                   ← FORMAL PROJECT DOCUMENTS
│   │                                    BRD, PRD, Architecture docs, team briefings
│   └── TEAM_BRIEFING.md               ← Summary doc for new team members
│
├── 📄 README.md                       ← You are here
├── 📁 project-guides/                 ← ALL GUIDANCE DOCUMENTS
│   ├── ONBOARDING.md                  ← New team member start here (Day 1 reading order)
│   ├── PROJECT_TREE.md                ← Full annotated file tree with descriptions
│   └── AutoRAG_Complete_Infrastructure_Setup_Guide.md ← Definitive infra + CI/CD + agents + troubleshooting (25 sections)
├── 📄 docker-compose.yml              ← Starts all 7 local services: PostgreSQL, Redis, backend, frontend, Prometheus, Grafana
├── 📄 Makefile                        ← Shortcut commands: make lint / make test / make format
├── 📄 package.json                    ← Node.js workspace root (manages frontend + extension)
├── 📄 turbo.json                      ← Turborepo config — runs tasks in parallel across workspaces
├── 📄 .prettierrc                     ← Code formatting rules for TypeScript/JSON/Markdown
├── 📄 .gitignore                      ← Files Git will never commit (.env, node_modules, __pycache__)
├── 📄 .gitattributes                  ← Ensures consistent line endings across Windows/Mac/Linux
└── 📄 .pre-commit-config.yaml         ← Hooks that run automatically before every git commit
```

### 📌 Project Files Explained (for beginners)

- **TASK_TRACKER.md**: This is your daily reference. It shows the Phase (A-F), your task ID (like "D-2" for Phase D Task 2), your team, and current status. It's the single source of truth for all 32 team members.
- **NAMING_REFERENCE.md**: If you see old task IDs in PRs or documentation from earlier phases, check this file to understand the new naming system.
- **.claude/memory/**: Institutional memory, team rosters, and operational learnings (team_allocations.md, complete_team_roster_deduplicated.md, MEMORY.md).
- **.claude/archive/**: Historical files from previous consolidations (TASKS.md.old, etc.) are kept here for 1-2 weeks for reference, then removed.

> 💡 **Phase Structure**: Phase A-B are ✅ complete (architecture + governance). Phase C is 🟡 in progress (platform setup). Phase D-F (implementation through launch) are queued. Your task number tells you which phase you're in.

---

## 7. Before You Start — What You Need

You need these tools installed **before** running any setup commands.

> 💡 **What is a terminal?** On Mac: search for "Terminal" in Spotlight. On Windows: search for "PowerShell" in the Start menu.

### Required Tools

You only need **two tools** — everything else runs in Docker containers.

| Tool | Minimum Version | How to Check | Where to Download |
|------|----------------|-------------|------------------|
| **Docker Desktop** *(container engine)* | Latest | `docker --version` | [docker.com/get-started](https://www.docker.com/get-started/) |
| **Git** *(version control)* | 2.40 or higher | `git --version` | [git-scm.com](https://git-scm.com/downloads) |

> 💡 **Why only Docker?** All code (Python, Node.js, TypeScript) and all services (database, cache, API server, frontend) run inside containers. Your machine stays clean — no Python, uv, or npm installation needed.

### Online Accounts You Need

| Service | What It Provides | Cost |
|---------|----------------|------|
| [Supabase](https://supabase.com) | Database + vector search + file storage | Free tier available |
| [Google AI Studio](https://aistudio.google.com) | Gemini API key (the AI model) | Free tier available |
| [Cohere](https://cohere.com) | Reranking API key (improves search accuracy) | Free trial available |

### Verify Your Setup

Paste these into your terminal — each should print a version number, not an error:

```bash
docker --version    # Expected: Docker version 24.x or higher
docker compose version  # Expected: Docker Compose version v2.x or higher
git --version       # Expected: git version 2.40.x or higher
```

> ⚠️ If any command says "command not found", install that tool first before continuing.
> 💡 Docker Desktop includes Docker Compose, so installing Docker gives you both.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 8. Step-by-Step Setup Guide

Follow these steps **in order**. The entire setup takes **5 minutes**.

---

### Step 1 — Get the Code

```bash
git clone https://github.com/your-org/autorag-architect.git
cd autorag-architect
```

> 💡 `git clone` downloads a full copy of the project to your machine. `cd` moves your terminal into that folder.
> If you're an internal team member, use the repo URL shared by your lead instead.

---

### Step 2 — Create Your Environment File

> 💡 An **environment file** (`.env`) is a private text file that holds secret values like API keys. It is never committed to Git — it stays only on your machine.

```bash
# Mac / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Open the new `.env` file in any text editor and fill in the values. For complete environment variable list see `.env.example`:

```env
# ── AI APIs (EURI Unified Gateway) ──────────────────────────────
# EURI gateway unifies all LLM providers (Gemini, KiMi, Cohere, embeddings, reranking)
EURI_API_KEY=paste-your-euri-api-key-here

# ── Supabase (Database + Vector Search + Storage) ────────────────
# Get these from: supabase.com → your project → Settings → API
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-public-key-here
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project-id.supabase.co:5432/postgres

# ── Local Database (for your laptop — uses Docker) ───────────────
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autorag

# ── Cache & Task Queue ──────────────────────────────────────────
REDIS_URL=redis://localhost:6379

# ── Safety Settings ───────────────────────────────────────────────
PII_MASKING_ENABLED=false       # Set to true in staging and production
UNIFIED_SCORE_GATE=0.70         # Must be 0.85 in staging and production

# ── Notifications (Optional — leave blank for local dev) ─────────
SENDGRID_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```

> 🔑 **Getting your keys:**
> - **EURI_API_KEY**: From your EURI API provider dashboard (unified gateway for Gemini, KiMi, Cohere)
> - **Supabase values**: Go to [supabase.com](https://supabase.com) → create project → Settings → API tab
>   - Copy **Project URL** → `SUPABASE_URL`
>   - Copy **anon key** → `SUPABASE_KEY`
>   - Database tab → copy connection string → `SUPABASE_DB_URL`
> 
> **See `.env.example` for the full list of variables — this is just the essentials.**

---

### Step 3 — Start Everything with Docker

This **one command** starts all 7 services:

```bash
docker compose up --build
```

On first run, Docker will:
1. Build container images for the backend and frontend
2. Start PostgreSQL (database)
3. Start Redis (task queue + cache)
4. Start the FastAPI backend (on port 8000)
5. Start the Next.js frontend (on port 3000)
6. Start Prometheus (metrics, on port 9090)
7. Start Grafana (dashboards, on port 3001)
8. Automatically apply all database migrations

> 💡 **First run takes 2–3 minutes** to build the images. Subsequent runs are instant.
> 
> On subsequent starts, you can omit `--build`:
> ```bash
> docker compose up
> ```

You should see output ending with:

```
autorag-server    | INFO:     Uvicorn running on http://127.0.0.1:8000
autorag-client    | ▲ Next.js 14.x.x
autorag-client    | ✓ Ready in 2.1s
```

> ⚠️ If you see "Cannot connect to the Docker daemon", open **Docker Desktop** on your machine first, wait for it to fully start, then retry the command above.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 9. Starting the Project

Everything starts with **one command from the PROJECT ROOT**. That's it.

> 🌍 **IMPORTANT:** All `docker compose` commands below must be run from the **PROJECT ROOT** where `docker-compose.yml` is located, NOT from inside `autorag-server/` or `autorag-client/` subdirectories.

```bash
# 📍 PROJECT ROOT (where docker-compose.yml is)
docker compose up
```

> Already running? Stop with `CTRL+C`, then run the command again.

You'll see:

```
autorag-server    | INFO:     Uvicorn running on http://127.0.0.1:8000
autorag-client    | ▲ Next.js 14.x.x
autorag-client    | ✓ Ready in 2.1s
autorag-postgres  | [1] LOG:  database system is ready to accept connections
autorag-redis     | * Ready to accept connections
prometheus        | level=info msg="Listening on" address=:9090
grafana           | t=2026-05-29 msg="Server started"
```

**All 7 services are now running in your terminal.**

### Want to run in the background?

```bash
docker compose up -d
```

Then check status anytime:

```bash
docker compose ps              # See what's running
docker compose logs -f         # Watch live logs
docker compose logs -f autorag-server  # Watch just the backend
docker compose logs -f autorag-client  # Watch just the frontend
```

### To stop everything:

```bash
docker compose down            # Stop all services
docker compose down -v         # Stop + remove volumes (clean slate, deletes local DB data)
```

---

## 10. Verify Everything Is Working

Once `docker compose up` is running, open these URLs in your browser:

| URL | What You Should See | What It Confirms |
|-----|--------------------|--------------------|
| [http://localhost:3000](http://localhost:3000) | AutoRAG dashboard (dark theme, login page) | ✅ Frontend is working |
| [http://localhost:8000/health](http://localhost:8000/health) | `{"status": "ok", "version": "3.0"}` | ✅ Backend API is working |
| [http://localhost:8000/docs](http://localhost:8000/docs) | Interactive Swagger API documentation | ✅ API docs are live |
| [http://localhost:9090](http://localhost:9090) | Prometheus — shows all metrics | ✅ Metrics collection is running |
| [http://localhost:3001](http://localhost:3001) | Grafana — pre-configured dashboards | ✅ Observability is running (login: admin/admin) |
| [https://app.supabase.com](https://app.supabase.com) | Your Supabase project dashboard | ✅ Remote database is connected |

> 🎉 All six working? Your setup is complete. You're ready to start development.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 11. Daily Developer Commands

> 💡 **Before running any command — know where you should be.** This section is organized by where each command runs. Always check the 📍 location tag.

### 🌍 Command Locations — Where To Run Each Command

**Most commands run from the project root.** Some special ones run inside Docker containers.

| Location | What's Here | Which Commands |
|----------|------------|-----------------|
| **📍 Project Root** (`PROJECT-6-AutoRAG-Architect/`) | docker-compose.yml, Makefile, package.json | `docker compose`, `make`, `npm` commands |
| **📍 Inside autorag-server/** | FastAPI backend code, migrations, tests | `uv run` commands (for Python) |
| **📍 Inside autorag-client/** | Next.js frontend code, components, tests | `npm run` commands (for frontend) |
| **🐳 Inside Docker Container** | Running `docker compose exec ...` | Backend/frontend checks while services run |

---

These are the commands you'll use regularly while working on the project.

### 📍 Code Quality Checks (Quick — No Docker needed)

**Run from PROJECT ROOT**

```bash
# 📍 PROJECT ROOT
make lint          # Check Python + TypeScript for errors and style issues
make format        # Auto-fix formatting across Python + TypeScript
make typecheck     # Verify all data types are used correctly (catches bugs early)
make sync-check    # Scan for stale technology references (old tool names)
```

> 💡 These use `make` which works locally without Docker. Fast to run while coding.

### 📍 Running Tests

**Run from PROJECT ROOT**

```bash
# 📍 PROJECT ROOT
make test          # Run all backend tests (pytest)
```

> 💡 Tests require your local environment to be set up (Python + Node.js). If you only have Docker, use `docker compose exec autorag-server pytest -q` instead.

### 📍 Docker — Running & Monitoring Services

**Run all these commands from the PROJECT ROOT (`PROJECT-6-AutoRAG-Architect/`)**

```bash
# ── Start / Stop All Services ─────────────────────────────────────────
# 📍 PROJECT ROOT
docker compose up --build          # Build images + start all 7 services
docker compose up                  # Start services (images already built)
docker compose up -d               # Start in background (releases your terminal)
docker compose down                # Stop all services
docker compose down -v             # Stop + delete local database (clean slate)

# ── Check Status While Running ─────────────────────────────────────────
# 📍 PROJECT ROOT
docker compose ps                  # List running services + their status
docker compose logs -f             # Watch live logs from ALL services
docker compose logs -f autorag-server      # Watch just backend logs
docker compose logs -f autorag-client      # Watch just frontend logs
docker compose logs -f autorag-postgres    # Watch database logs
docker compose logs -f autorag-redis       # Watch cache logs
```

> 💡 **Remember:** `docker compose` always runs from where `docker-compose.yml` is located — the **PROJECT ROOT**, never from inside subdirectories.

### 🐳 Code Quality Checks Inside Docker Containers

**These commands run inside containers (while services are running from PROJECT ROOT)**

```bash
# ── Backend Python Checks (Inside autorag-server container) ────────────
# 📍 PROJECT ROOT (docker compose exec runs the command INSIDE the container)
docker compose exec autorag-server ruff check app/
docker compose exec autorag-server ruff format app/
docker compose exec autorag-server mypy app/
docker compose exec autorag-server pytest -q              # Backend tests

# ── Frontend TypeScript Checks (Inside autorag-client container) ───────
# 📍 PROJECT ROOT
docker compose exec autorag-client npm run lint
docker compose exec autorag-client npm run format
docker compose exec autorag-client npm run typecheck
docker compose exec autorag-client npm test               # Frontend tests
```

> 🔧 **How docker compose exec works:** You specify the container name (e.g., `autorag-server`) and the command to run INSIDE it. Perfect for running checks without installing Node.js or Python on your laptop.

### 🐳 Database Migrations (Requires Docker Running)

Migrations run automatically on `docker compose up`. To run manually:

```bash
# 📍 PROJECT ROOT (services must be running with docker compose up)

# Apply new migrations to the database
docker compose exec autorag-server uv run alembic upgrade head

# Roll back all migrations (destroys all tables — use with caution!)
docker compose exec autorag-server uv run alembic downgrade base

# Create a new migration file (you'll edit it, then apply it)
docker compose exec autorag-server uv run alembic revision --autogenerate -m "describe your change"
```

> ⚠️ **Migrations inside Docker:** You're running `alembic` commands INSIDE the `autorag-server` container. The database connection comes from the `.env` file (same one Docker sees).

### 📍 Git Workflow — How to Submit Code

**Run from PROJECT ROOT**

```bash
# 📍 PROJECT ROOT

# Create a feature branch
git checkout -b feature/your-feature-name

# ... make your changes, save files ...

# Stage your changes
git add .

# Commit (pre-commit hooks run automatically — they check for banned v2.4 terms)
git commit -m "feat: describe what you did"

# Push to GitHub
git push origin feature/your-feature-name

# Then open a Pull Request in GitHub, targeting the 'development' branch
```

> ⚠️ **Never push directly to `main`**. All code must go through `development` first, then `testing`, then `main`. This ensures every change passes the full quality gate.

[↑ Back to Table of Contents](#-table-of-contents)

---

## 12. API Endpoints — The 14 URLs

> 💡 An **API endpoint** is a URL that the frontend (or any other system) calls to make something happen. The backend exposes 14 of them, all starting with `/api/v1/`.

All responses follow this standard format — every single endpoint, every time:

```json
{
  "status": "success",
  "data": { "...the actual result goes here..." },
  "error": null,
  "request_id": "a unique ID for this specific request"
}
```

All requests must include this header: `X-Trace-ID: your-trace-id`
> 💡 **X-Trace-ID** is a unique tag attached to every request so it can be tracked through all 9 agents end-to-end. Like a tracking number for a parcel.

| # | Method | Endpoint | What It Does |
|---|--------|----------|-------------|
| 1 | `POST` | `/api/v1/configurator` | 6-step setup wizard — collects settings and generates a pipeline configuration |
| 2 | `POST` | `/api/v1/ingest` | Upload documents → extract text → hide private data → split into chunks → index for search |
| 3 | `POST` | `/api/v1/pipelines` | Create a new pipeline or create a new version of an existing one |
| 4 | `POST` | `/api/v1/evaluate` | Run the 3-layer quality check (Unified Score + RAGAS metrics + hallucination test) |
| 5 | `GET` | `/api/v1/score/{run_id}` | Get the evaluation results and a breakdown of what failed and why |
| 6 | `POST` | `/api/v1/diagnose` | Classify the failure into one of 5 root-cause categories |
| 7 | `POST` | `/api/v1/improve` | Generate 3+ alternative pipeline configurations with different settings to try |
| 8 | `POST` | `/api/v1/approve` | Submit a deployment decision — automatic (score passed) or manual (human reviewed) |
| 9 | `POST` | `/api/v1/deploy/{run_id}` | Deploy the approved pipeline to AWS using Blue/Green strategy |
| 10 | `POST` | `/api/v1/deploy/rollback` | Instantly revert to the previous deployment |
| 11 | `GET` | `/api/v1/query` | Ask a question to the live deployed pipeline — returns an AI-generated answer |
| 12 | `GET` | `/api/v1/experiments` | List all pipeline variants tried, with their scores and score improvements |
| 13 | `GET` | `/api/v1/audit-log` | Read the immutable audit trail — every action ever taken, permanently recorded |
| 14 | `GET` | `/api/v1/jobs/{job_id}` | Check the progress of a long-running background job (agent loops take time) |

> 📬 **Postman collections** for all 14 endpoints are in [`project_docs/`](project_docs/) — import them to test the API interactively without writing code.

### 🔒 Frozen Contracts — These Values Are Non-Negotiable

The 14 endpoints above (and their response formats) are locked in frozen contracts that require Architecture Review to change:

| Contract | Reference | Frozen Value |
|----------|-----------|--------------|
| **API Specification v1.0** | [`.claude/docs/API_SPEC.md`](.claude/docs/API_SPEC.md) | All 14 endpoints, request/response schemas, HTTP status codes |
| **Database Schema v1.0** | [`.claude/docs/DB_SCHEMA.md`](.claude/docs/DB_SCHEMA.md) | Table definitions, indexes, embedding dimension (768 for Gemini Embedding 2) |
| **GraphState Ownership v1.0** | [`.claude/docs/GRAPH_STATE.md`](.claude/docs/GRAPH_STATE.md) | Field ownership map for all 9 agents, state transitions |

> 🛡️ **Critical frozen values:** Embedding dimension = **768**, Rollback endpoint = **/api/v1/deploy/rollback**, Health checks = **/health** (container) + **/api/v1/health** (application).

[↑ Back to Table of Contents](#-table-of-contents)

---

## 13. Deployment & Quality Gates

### The Unified Score — How Deployment Decisions Are Made

> 💡 The **Unified Score** is a single number between 0 and 1 that summarises how well a pipeline performs. It is calculated by combining five measurements with different weights. A pipeline must score ≥ 0.85 to be deployed automatically.

```
Unified Score = (0.25 × Recall@5)
              + (0.35 × Answer Quality)
              + (0.25 × Faithfulness)
              − (0.10 × Latency Penalty)
              − (0.05 × Cost Penalty)
```

> 📖 **What each component means:**
> - **Recall@5** — Out of the top 5 document chunks retrieved, how many were actually relevant? Higher = better
> - **Answer Quality** — Is the AI's answer clear, complete, and useful? Measured automatically
> - **Faithfulness** — Does the answer stick strictly to what the documents say? Low faithfulness = the AI is making things up
> - **Latency Penalty** — Is the response slow? Slow responses reduce the score
> - **Cost Penalty** — Is each query expensive to run? High cost reduces the score

| Score | What Happens |
|-------|-------------|
| **≥ 0.85** | ✅ **Auto-deploy** — Pipeline is automatically promoted to production |
| **0.70 – 0.84** | ⏳ **Human approval required** — Mahesh / Bhavesh receive a notification via email + WhatsApp and must approve or reject |
| **< 0.70** | 🚫 **Hard block** — Deployment is stopped; the Diagnoser + Improver loop runs automatically |

> 🔴 **Non-negotiable safety rule:** If the **Faithfulness** score is below 0.5 — meaning the AI is hallucinating (making up information not in the documents) — deployment is **permanently blocked regardless of the total score**. This cannot be overridden by anyone.

### After Deployment — Automatic Rollback

The system monitors the live pipeline for **10 minutes** after every deployment (this is called the **canary window**). If any of these problems appear, it **automatically switches back to the previous version** with zero manual action:

| Trigger | Threshold |
|---------|----------|
| Error rate | More than 1% of requests failing |
| Response time | 95th percentile slower than 3 seconds |
| Score drop | Unified Score drops more than 0.10 from baseline |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 14. CI/CD Pipeline — Automated Quality Control

> 💡 **CI/CD** = Continuous Integration / Continuous Deployment. Every time code is pushed to GitHub, an automated pipeline runs 8 checks in sequence. Code cannot reach production without passing all of them.

### When This Gets Involved

| Phase | Role |
|-------|------|
| **Pre-B** (Governance Freeze) | Establish the 8-stage pipeline contract and branch protection rules |
| **Build-A, B, C** | Pipeline runs on every commit to validate all changes |

The CI/CD pipeline is **established in Pre-B** but **used throughout all Build phases** to ensure quality.

```
You push code to GitHub
        ↓
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 1: Lint                                                        │
│   Ruff (Python) + mypy (Python types) + ESLint (TypeScript)         │
│   + Prettier (formatting) + TypeScript check                         │
│   → Must have zero errors to proceed                                 │
└─────────────────────────────────────────────────────────────────────┘
        ↓ (must pass)
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 2: Unit Tests                                                  │
│   pytest (backend) + Vitest (frontend)                               │
│   → Tests individual functions in isolation                          │
└─────────────────────────────────────────────────────────────────────┘
        ↓ (must pass)
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 3: Integration Tests                                           │
│   Tests using real Supabase database + real vector search + Redis    │
│   → Confirms the system works end-to-end, not just in isolation      │
└─────────────────────────────────────────────────────────────────────┘
        ↓ (must pass — push to testing/main only)
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 4: Docker Build + ECR Push                                     │
│   Builds backend + frontend Docker images → pushes to AWS ECR        │
│   → Creates the deployable packaged version of the application       │
└─────────────────────────────────────────────────────────────────────┘
        ↓ (testing/main branch only)
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 5: Deploy to Staging                                           │
│   Automated deployment to the staging environment on AWS             │
└─────────────────────────────────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 6: Smoke Test                                                  │
│   Hits /health endpoint + verifies all 14 API endpoints respond      │
│   → Confirms staging deployment actually works                       │
└─────────────────────────────────────────────────────────────────────┘
        ↓ (must pass)
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 7: Manual Approval Gate                                        │
│   A named reviewer must click "Approve" in GitHub                    │
│   → Human sign-off before anything reaches production                │
└─────────────────────────────────────────────────────────────────────┘
        ↓ (main branch only)
┌─────────────────────────────────────────────────────────────────────┐
│ Stage 8: Production Deploy                                           │
│   Blue/Green deployment to live AWS ECS environment                  │
│   → 10-minute canary window with auto-rollback watching              │
└─────────────────────────────────────────────────────────────────────┘
```

**Which branch triggers which stages:**

| Branch | Stages That Run |
|--------|----------------|
| `development` | Stages 1–3 (lint + unit tests + integration) |
| `testing` | Stages 1–6 (includes staging deploy + smoke test) |
| `main` | All 8 stages including production deploy |

[↑ Back to Table of Contents](#-table-of-contents)

---

## 15. Environments — Local vs Dev vs Production

> 💡 An **environment** is a separate copy of the system with its own database, settings, and level of strictness. This prevents development work from accidentally affecting real users.

| Environment | Who Uses It | Database | AI Model | PII Masking | Score Gate |
|-------------|------------|---------|----------|-------------|-----------|
| **local** | Individual developer on their laptop | PostgreSQL in Docker | Gemini 3.5 (last resort) | Optional | 0.70 |
| **dev** | Shared team integration branch | Supabase (dev project) | Gemini API (real) | Required | 0.70 |
| **staging** | Pre-production validation | Supabase (staging project) | Gemini API (real) | Required | 0.85 |
| **production** | Live system used by real users | Supabase (production project) | Gemini Flash 3.5 → KiMi → Gemini 3.5 | Required | 0.85 |

> 🔒 **Three rules that are never broken, regardless of urgency:**
> 1. Real customer data is **never** used in `local` or `dev` environments
> 2. `.env` files are **never** committed to Git
> 3. Secrets (API keys, passwords) live **only** in AWS Secrets Manager in staging/production — never in code

[↑ Back to Table of Contents](#-table-of-contents)

---

## 16. What Runs Automatically

The system has **4 layers of automated quality checks**. You don't need to do anything — they happen by themselves.

### Layer 1: During Development (Claude Code Hooks)

When you save a file in your editor, these hooks fire instantly:

| Hook | What It Does |
|------|-------------|
| `lint-on-edit.ps1` | Automatically lints and formats the file you just saved |
| `auto-memory-log.ps1` | Logs your changes to `.claude/SESSION_LOG.md` for later review |

> ⚠️ **First-time setup:** These require pre-commit to be installed (see below).

### Layer 2: Before You Commit (Pre-Commit Hooks)

When you type `git commit`, these checks run automatically and can block the commit if something's wrong:

| Hook | What It Checks | What Happens If It Fails |
|------|---|---|
| `check-stack-sync` | Scans code for banned old-technology names (v2.4 references) | ❌ Blocks commit; tells you which file has the stale reference |
| `ruff` | Checks Python code style and auto-fixes formatting issues | ✅ Auto-fixes issues; commit still goes through |
| `pre-commit-hooks` | Validates YAML/JSON syntax, checks for merge conflicts, blocks hardcoded secrets | ❌ Blocks commit; tells you what's wrong |

**One-time setup:**
```bash
uv run pre-commit install
```

### Layer 3: When You Push to GitHub (GitHub Actions — CI/CD Pipeline)

The 8-stage automated pipeline runs on every push and every pull request:

```
Lint → Unit Tests → Integration Tests → Build + Push to Registry → Deploy to Staging → Smoke Test → Manual Approval → Production Deploy
```

**Full details:** See [Section 14: CI/CD Pipeline](#14-cicd-pipeline--automated-quality-control)

### Layer 4: Security Scanning (Daily)

Every day at midnight, GitHub Actions runs:

| Scan | What It Checks |
|------|---|
| **Dependency Audit** | All npm/Python packages for known CVE vulnerabilities |
| **Secret Scanning** | Code for accidentally committed API keys, passwords, tokens |
| **Code Security** | Python code for SQL injection, unsafe eval(), other SAST issues |

---

### Check Technology Drift Manually

The **drift check** scans all files for banned old-technology references (v2.4 naming) sneaking back in:

```bash
make sync-check
# or directly:
bash scripts/check-stack-sync.sh    # Mac/Linux
./scripts/check-stack-sync.ps1      # Windows
```

[↑ Back to Table of Contents](#-table-of-contents)

---

## 17. Key Project Files & Governance

> 💡 This project uses a `.claude/` folder as an **AI Engineering Operating System**. AI coding assistants (Claude Code, GitHub Copilot) are configured to read these files before generating any code — ensuring they follow project rules automatically.

| File or Folder | What It Is | When You Should Read It |
|---------------|-----------|------------------------|
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Master governance contract — 17 coding rules, forbidden patterns, definitions of done | **Before writing any code** |
| [.claude/PLAN.md](.claude/PLAN.md) | 8-phase roadmap (Pre-A→Pre-E + Build-A→Build-C), phase goals, 32-person team assignments | At the start of each phase |
| [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | **Unified execution board** — single source of truth for all 32 team members. Shows Phase (A-F), Task ID (D-1, D-2), Team, Status, Blockers | **Every day** — your task status, phase, and current blockers |
| [.claude/NAMING_REFERENCE.md](.claude/NAMING_REFERENCE.md) | Task ID mapping reference — converts old P-number format (P3-2) to new Phase-based format (D-2) | When you see old task IDs in documentation or PRs |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Frozen technical contracts, lessons learned, anti-patterns to avoid | When something feels unclear |
| [.claude/specs/stack.md](.claude/specs/stack.md) | Complete technology stack with exact versions and rationale | Before adding any new dependency |
| [.claude/specs/database.md](.claude/specs/database.md) | All 9 database table definitions, naming rules, index strategy | Before any database work |
| [.claude/specs/agents/](.claude/specs/agents/) | Interface contracts for each of the 9 AI agents | When building or modifying agent nodes |
| [.claude/adr/](.claude/adr/) | Architecture Decision Records — why each major technology was chosen | When you wonder "why are we using X?" |
| [.claude/rules/coding-standards.md](.claude/rules/coding-standards.md) | Full 17-rule enforcement detail — the complete reference | During code reviews |
| [architecture/README.md](architecture/README.md) | Human-readable architecture index (links into specs/) | When reviewing the overall system design |
| [security/README.md](security/README.md) | Security scanning tools + how to run them locally | Before any security-sensitive work |
| [project-guides/ONBOARDING.md](project-guides/ONBOARDING.md) | New joiner guide — Day 1 reading order and account setup checklist | Your first day on the project |
| [project-guides/AutoRAG_Complete_Infrastructure_Setup_Guide.md](project-guides/AutoRAG_Complete_Infrastructure_Setup_Guide.md) | Definitive infra, CI/CD, Docker (7 services), all 9 agents, guardrails, troubleshooting, Day 1 roadmap | Deep technical setup or debugging |

### When Files Conflict — This Order Wins

```
CLAUDE.md  →  adr/  →  rules/  →  specs/  →  docs/  →  PRD documents
(highest)                                                  (lowest)
```

[↑ Back to Table of Contents](#-table-of-contents)

---

## 18. Troubleshooting Common Problems

### 🔴 `docker compose up -d` fails immediately

**Most likely cause:** Docker Desktop is not running.
**Fix:** Open the Docker Desktop application on your machine. Wait until the whale icon in your system tray stops animating (fully started). Then retry.

---

### 🔴 `npm install` fails with "No workspaces found" or package errors

**Most likely cause:** Running `npm install` from inside the `autorag-client/` subfolder instead of the project root.
**Fix:**
```bash
cd ..    # Go up one level until you're at PROJECT-6-AutoRAG-Architect/
npm install
```

---

### ✅ There's a `node_modules/` folder at the project root — is that normal?

**Yes, completely normal.** When `npm install` runs at the repo root, npm creates one shared `node_modules/` folder that serves both `autorag-client/` and `vscode-extension/` at once. This is called **workspace hoisting** — it avoids duplicating packages. It is blocked by `.gitignore` and will never be committed to Git.

---

### 🔴 `uvicorn: command not found`

**Cause:** Either Python packages aren't installed, or you're running `uvicorn` directly instead of through `uv run`.
**Fix:**
```bash
uv sync --all-groups    # Install all Python packages first
cd autorag-server
uv run uvicorn app.main:app --reload    # Always use "uv run" prefix
```

---

### 🔴 Backend starts but immediately crashes with "SUPABASE_URL not set"

**Cause:** Your `.env` file is missing, or the Supabase values are still the placeholder template text.
**Fix:** Open `.env` and replace `paste-your-gemini-key-here` and similar placeholders with real values from your Supabase project dashboard.

---

### 🔴 `uv run alembic upgrade head` fails

**Cause 1:** Docker PostgreSQL is not running.
**Cause 2:** `DATABASE_URL` in `.env` is wrong.
**Fix:**
```bash
docker compose ps           # Check — is postgres showing "running (healthy)"?
docker compose up -d        # Start it if not running
cd autorag-server
uv run alembic upgrade head # Try again
```

---

### 🔴 `make lint` fails with mypy or ruff errors

**Cause:** Your code has type errors or style issues that can't be auto-fixed.
**Fix:**
```bash
make format     # Auto-fixes most style issues
make lint       # Run again — fewer errors now
# Fix any remaining errors manually (the error message tells you the exact line)
```

---

### 🔴 `git commit` is blocked by the pre-commit hook

**Cause:** `check-stack-sync` found a banned technology name from the old stack (v2.4) in your code.

**Fix:** Replace the old term with the correct v3.0 equivalent and commit again:

| If you see this old term | Replace it with |
|-------------------------|----------------|
| `Qdrant` | `Supabase Vector (pgvector)` |
| `Presidio` | `Custom PII Detection & Masking Functions` |
| `GPT-4o` or `Claude` (as LLM) | `KiMi K2.6` or `Gemini Flash 3.5` |
| `Ollama` | `Gemini 3.5` |
| `pnpm` | `npm` |
| `RDS` or `PostgreSQL on RDS` | `Supabase PostgreSQL` |
| `S3` or `MinIO` | `Supabase Storage` |

---

## 📞 Getting Help

| Contact | For What |
|---------|---------|
| **Mahesh Kumar** — Project Lead | Architecture decisions, deployment approvals, blocker escalation |
| **Bhavesh Patel** — Project Lead | Task assignments, sprint planning, capacity questions |
| **Vikas Kumar** — Mentor | Technical guidance, design reviews, complex debugging |
| **Team Slack / WhatsApp** | Day-to-day questions, quick clarifications |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Rules, patterns, forbidden practices, definitions of done |
| [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | **CANONICAL:** Your current task, acceptance criteria, phase (A-F), team, status, blockers |
| [.claude/NAMING_REFERENCE.md](.claude/NAMING_REFERENCE.md) | Task ID mapping (old P-numbers to new Phase naming) |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Lessons learned, known issues, frozen decisions |

---

## 🏗️ Infrastructure Status

**Phase Structure (v3.0):**
- **Phase A-B:** ✅ Complete (Architecture + Governance)
- **Phase C:** 🟡 In Progress (Platform Setup)
- **Phase D-F:** ⏳ Queued (Implementation through Launch)

**See [TASK_TRACKER.md](.claude/TASK_TRACKER.md) for your task ID, phase, team, and status.**

| Module | Status | What It Does |
|--------|--------|-------------|
| [`infra/bootstrap/`](infra/bootstrap/) | ✅ Complete | AWS Secrets Manager — stores all API keys and passwords securely |
| [`infra/modules/vpc/`](infra/modules/vpc/) | 🚧 Team 1 (Infrastructure) | Virtual Private Cloud — isolated network so the app isn't exposed publicly |
| [`infra/modules/ecr/`](infra/modules/ecr/) | ✅ Complete | Container registry — stores packaged versions of the backend and worker |
| [`infra/modules/alb/`](infra/modules/alb/) | 🚧 Team 1 (Infrastructure) | Load balancer — distributes traffic and handles HTTPS |
| [`infra/modules/iam_core/`](infra/modules/iam_core/) | 🚧 Team 1 (Infrastructure) | Permissions — defines exactly what the application is allowed to do on AWS |
| [`infra/modules/ecs_fargate/`](infra/modules/ecs_fargate/) | 🚧 Team 1 (Infrastructure) | Serverless containers — runs the application without managing servers |
| [`infra/modules/rds/`](infra/modules/rds/) | ⚠️ Legacy stub | Replaced by Supabase PostgreSQL — see [ADR-005](.claude/adr/005-supabase.md) |
| [`infra/modules/s3_buckets/`](infra/modules/s3_buckets/) | ⚠️ Legacy stub | Replaced by Supabase Storage — see [ADR-005](.claude/adr/005-supabase.md) |
| [`infra/environments/`](infra/environments/) | ✅ Complete | Configuration templates for dev and staging environments |

**To provision the dev AWS environment for the first time:**

```bash
cd infra/bootstrap
cp terraform.tfvars.example terraform.tfvars   # Fill in real AWS values — never commit this file
terraform init
terraform plan -var-file=../environments/dev.tfvars    # Preview what will be created
terraform apply -var-file=../environments/dev.tfvars   # Create the resources
```

---

*This README is the first file any new team member reads. It is kept up to date with every project change.*
*For new joiner setup see [project-guides/ONBOARDING.md](project-guides/ONBOARDING.md). For complete team assignments see [.claude/memory/team_allocations.md](.claude/../../Users/mpedu/.claude/projects/c--00-AI-Architect-19-AI-Product-Engineering-Batch-2-0-PROJECT-6-AutoRAG-Architect/memory/team_allocations.md).*
*Last updated: 31-May-2026*
