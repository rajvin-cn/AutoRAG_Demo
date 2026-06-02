# ðŸ¤– AutoRAG Architect â€” Self-Improving AI Document Search Platform

**Project Leads**: Mahesh Kumar Â· Bhavesh Patel
**Mentor**: Vikas Kumar | **Guide**: Sudhanshu Kumar, Euron Consulting
**Version**: v3.0 | **Status**: SOT Aligned | **Last Updated**: 31-May-2026 (IST)

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![LangGraph](https://img.shields.io/badge/LangGraph-0.2+-orange)
![Supabase](https://img.shields.io/badge/Supabase-Database%20%2B%20Vector%20%2B%20Storage-3ECF8E?logo=supabase)
![AWS ECS](https://img.shields.io/badge/AWS-ECS_Fargate-yellow?logo=amazon-aws)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=github-actions)

---

## ðŸ“‹ Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [System Workflow â€” At a Glance](#2-system-workflow--at-a-glance)
3. [Team Responsibilities](#3-team-responsibilities)
4. [How It Works â€” The 9-Agent Loop](#4-how-it-works--the-9-agent-loop)
5. [Technology Stack](#5-technology-stack)
6. [Folder Structure â€” Where Everything Lives](#6-folder-structure--where-everything-lives)
7. [Before You Start â€” What You Need](#7-before-you-start--what-you-need)
8. [Step-by-Step Setup Guide](#8-step-by-step-setup-guide)
9. [Starting the Project](#9-starting-the-project)
10. [Verify Everything Is Working](#10-verify-everything-is-working)
11. [Daily Developer Commands](#11-daily-developer-commands)
12. [API Endpoints â€” The 14 URLs](#12-api-endpoints--the-14-urls)
13. [Deployment & Quality Gates](#13-deployment--quality-gates)
14. [CI/CD Pipeline â€” Automated Quality Control](#14-cicd-pipeline--automated-quality-control)
15. [Environments â€” Local vs Dev vs Production](#15-environments--local-vs-dev-vs-production)
16. [What Runs Automatically](#16-what-runs-automatically)
17. [Key Project Files & Governance](#17-key-project-files--governance)
18. [Troubleshooting Common Problems](#18-troubleshooting-common-problems)

---

## ðŸš€ Quick Start for New Developers

**You are here if:**
- You just joined the team and want to understand what AutoRAG does
- You want to set up the project locally in 5 minutes
- You're not sure where to start

**One-minute overview:** AutoRAG Architect automatically builds, tests, and deploys AI document search systems using 9 specialized agents working together.

**Get started now:**
1. Read â†’ [Section 1: What Is This Project?](#1-what-is-this-project) (2 min)
2. Setup â†’ [Section 7: Before You Start](#7-before-you-start--what-you-need) + [Section 8: Setup Guide](#8-step-by-step-setup-guide) (5 min)
3. Run â†’ [Section 9: Starting the Project](#9-starting-the-project) (2 min)
4. Verify â†’ [Section 10: Verify Everything](#10-verify-everything-is-working) (1 min)

**Need help?** See [Section 18: Troubleshooting](#18-troubleshooting-common-problems)

---

## 1. What Is This Project?

### The Simple Explanation

**AutoRAG Architect** is a platform that automatically builds, tests, fixes, and deploys AI-powered document search systems â€” with minimal human effort.

Imagine you have thousands of company documents (PDFs, reports, manuals). You want an AI that can answer questions from those documents accurately. Building that AI system normally takes weeks of manual work. **AutoRAG Architect automates the entire process.**

> ðŸ’¡ **RAG** stands for **Retrieval-Augmented Generation** â€” it means the AI reads your documents first, then answers questions based on what it found. This makes it far more accurate than a generic AI that just guesses.

### The Business Value

| Without AutoRAG | With AutoRAG |
|----------------|-------------|
| Engineers spend weeks manually tuning AI settings | System tunes itself automatically using 9 AI agents |
| No visibility into why the AI gives wrong answers | Full audit trail + 5-category failure diagnosis |
| Manual deployment with high risk of errors | Automated deployment with instant rollback safety |
| No quality gate before going live | Hard score threshold â€” below 0.85 = blocked automatically |

### What This System Is NOT

| âŒ Not This | âœ… It Is This |
|------------|--------------|
| A general chatbot like ChatGPT | An autonomous RAG pipeline builder |
| A no-code drag-and-drop tool | A production-grade engineering platform |
| A replacement for Google or search engines | A question-answering system trained on YOUR documents |
| A replacement for MLflow *(experiment tracking tool)* | A system that uses MLflow for experiment tracking |

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 2. System Workflow â€” At a Glance

> ðŸ’¡ This diagram shows the **end-to-end journey** â€” from uploading a document to a live AI system running in production. Each box is one stage; arrows show what happens next.

```mermaid
flowchart TD
    A([ðŸ‘¤ User Uploads Documents]) --> B

    subgraph SETUP["âš™ï¸ STEP 1 â€” SETUP"]
        B[Configurator\n6-step wizard]
    end

    subgraph PIPELINE["ðŸ”„ STEP 2 â€” PIPELINE PROCESSING"]
        C[ðŸ“¥ Ingest Agent\nParse Â· Mask PII Â· Chunk]
        D[ðŸ” Query Rewriter\nClarify vague questions]
        E[ðŸ—ï¸ Builder Agent\nEmbed text â†’ Supabase Vector]
        F[âœ‚ï¸ Compressor Agent\nFit content into AI memory]
        C --> D --> E --> F
    end

    subgraph SCORING["ðŸ“Š STEP 3 â€” QUALITY SCORING"]
        G[ðŸ“Š Evaluator Agent\nUnified Score 0.0 â€“ 1.0\nRecall + Quality + Faithfulness\nâˆ’ Latency âˆ’ Cost]
    end

    subgraph DECISION["ðŸš¦ STEP 4 â€” DEPLOYMENT DECISION"]
        H{What is the\nUnified Score?}
        RED["ðŸ”´ Score < 0.70\nToo low â€” Auto Improve"]
        YELLOW["ðŸŸ¡ Score 0.70 â€“ 0.84\nNeeds Human Approval"]
        GREEN["ðŸŸ¢ Score â‰¥ 0.85\nAuto Deploy"]
    end

    subgraph IMPROVE["ðŸ” IMPROVEMENT LOOP"]
        I[ðŸ”¬ Observer Agent\nWatch quality & cost]
        J[ðŸ©º Diagnoser Agent\nFind root cause]
        K[ðŸ› ï¸ Improver Agent\nGenerate better settings]
        I --> J --> K
    end

    subgraph APPROVAL["ðŸ‘¤ HUMAN APPROVAL"]
        M([ðŸ“§ Email + WhatsApp\nMahesh / Bhavesh\nApprove or Reject])
    end

    subgraph DEPLOY["ðŸš€ STEP 5 â€” PRODUCTION"]
        N[ðŸš€ Deployer Agent\nBlue/Green â†’ AWS ECS Fargate]
        O([âœ… Live in Production\n10-min canary window])
        N --> O
    end

    subgraph MONITOR["ðŸ‘ï¸ STEP 6 â€” MONITORING"]
        P{Auto-rollback\ntrigger?}
        Q([âª Instant Rollback\nPrevious version restored])
    end

    B --> C
    F --> G
    G --> H
    H --> RED
    H --> YELLOW
    H --> GREEN
    RED --> I
    K --> C
    YELLOW --> M
    M -- Approved --> N
    M -- Rejected --> K
    GREEN --> N
    O --> P
    P -- "âŒ Error > 1%\nor Latency > 3s\nor Score drop > 0.10" --> Q
    P -- "âœ… All clear" --> I

    style A fill:#7C3AED,color:#fff
    style RED fill:#EF4444,color:#fff
    style YELLOW fill:#F97316,color:#fff
    style GREEN fill:#10B981,color:#fff
    style Q fill:#EF4444,color:#fff
    style M fill:#0A66C2,color:#fff
    style O fill:#10B981,color:#fff
```

> **How to read this diagram â€” in plain English:**
> - ðŸ“¥ **Upload** â€” You upload documents and configure the pipeline using the 6-step setup wizard
> - ðŸ”„ **Process** â€” 4 agents prepare your data: Ingest (parse + mask PII) â†’ Query Rewriter â†’ Builder (embed into vectors) â†’ Compressor (trim to fit AI memory)
> - ðŸ“Š **Score** â€” The Evaluator gives a single Unified Score (0â€“1) based on quality, recall, faithfulness, speed, and cost
> - ðŸ”´ **Score < 0.70** â€” Too low: Observer watches, Diagnoser finds the root cause, Improver generates better settings â†’ loops back automatically
> - ðŸŸ¡ **Score 0.70â€“0.84** â€” Borderline: Mahesh / Bhavesh get a notification (email + WhatsApp) and must approve before deploy
> - ðŸŸ¢ **Score â‰¥ 0.85** â€” Good enough: Deployer automatically pushes to AWS ECS Fargate using Blue/Green deployment
> - âª **Auto-Rollback** â€” After going live, if errors spike > 1%, latency > 3s, or score drops > 0.10 â€” previous version is instantly restored

---

## 3. Team Responsibilities

> ðŸ’¡ **30 engineers Â· 10 teams.** Each team owns one slice of the system. Read your row, find your lead, know your job.

### Who Leads What

| Team | Lead(s) | Size | What They Build |
|------|---------|------|----------------|
| ðŸŸ£ **Team 10** | Mahesh Kumar, Bhavesh Patel | 4 | Platform governance, deployment gate (score â‰¥ 0.85), audit log, sprint management |
| â¬› **Team 1** | Ashish Singh | 4 | AWS cloud setup â€” network, containers, security, Redis queue |
| ðŸ”µ **Team 2** | Mrityunjay | 3 | Measures pipeline quality â€” Unified Score, RAGAS, hallucination tests |
| ðŸ”µ **Team 3** | Ranjith Kumar V | 3 | Query Rewriter (clarifies questions) + Improver (finds better settings) |
| ðŸ”µ **Team 4** | Rajnish Maurya | 3 | LangGraph flowchart that controls all 9 agents and saves their progress |
| ðŸ”µ **Team 5** | Vikash Kumar | 4 | Document uploader + Builder agent (indexes docs so they can be searched) |
| ðŸ”µ **Team 6** | Sohail Sheikh | 4 | Vector search tables + hybrid search pipeline (finds the right document chunks) |
| ðŸ”µ **Team 7** | Santosh V | 3 | PII detector & masker + document parser (PDF, Word, HTML) |
| ðŸ”µ **Team 8** | Gopinadh Bapatla | 2 | Document splitter + Cohere reranker + Compressor agent |
| ðŸŸ¢ **Team 9** | Saurabh Kumar | 2 | Web dashboard, setup wizard, live agent progress charts |

---

### Execution Phases

The project is structured in **6 phases** (Aâ€“F) executed sequentially:

| Phase | Theme | Goals | Status |
|-------|-------|-------|--------|
| **Phase A** | Core MVP & Evaluation Runtime | Backend API shell, Custom PII masking, 3-layer evaluator gate (score â‰¥ 0.85) | âœ… Complete |
| **Phase B** | LangGraph Orchestration & Config | 9-agent state machine, Redis workers, Next.js Configurator, Diagnoser/Improver loop | âœ… Complete |
| **Phase C** | Platform Setup & Team Readiness | Docker environment, Supabase setup, Prometheus/Grafana, API keys, starter kits | ðŸŸ¡ In Progress (90%) |
| **Phase D** | Core Implementation â€” 9-Agent Loop | Implement all 9 agents, vector DB isolation, retrieval pipeline, evaluation metrics | â³ Starts 01-Jun-2026 |
| **Phase E** | Integration & Testing | End-to-end testing, security validation, performance tuning, UAT completion | â³ After Phase D |
| **Phase F** | Production Readiness & Launch | ECS Fargate deployment, blue/green strategy, monitoring/alerts, go-live checklist | â³ After Phase E |

> ðŸ’¡ **Sequential execution with parallel team work:** Each phase gates the next. Within a phase, all 10 teams work in parallel on their components. See [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) for detailed task breakdown and team assignments.

---

## 4. How It Works â€” The 9-Agent Loop

The system uses **9 specialized AI agents** â€” think of them as 9 expert workers, each responsible for one specific job, passing their work to the next. They form a **closed improvement loop that never stops**: after a pipeline deploys, they keep watching and improving it automatically.

### ðŸ’¡ The 9 Agents at a Glance

| Agent | What It Does | Input | Output |
|-------|------------|-------|--------|
| 1ï¸âƒ£ **Ingest** | Reads documents, hides private data, splits into chunks | Raw documents (PDFs, Word, etc.) | Indexed, clean document chunks |
| 2ï¸âƒ£ **Rewriter** | Clarifies vague or ambiguous questions | User question | Clearer question |
| 3ï¸âƒ£ **Builder** | Converts document text into searchable vector format | Chunks + embeddings | Vector index in Supabase |
| 4ï¸âƒ£ **Compressor** | Trims content to fit within the AI's memory limits | Retrieved document chunks | Condensed context |
| 5ï¸âƒ£ **Evaluator** | Scores the pipeline's quality (Recall, Faithfulness, Speed) | Generated answer + source documents | Unified Score 0.0â€“1.0 |
| 6ï¸âƒ£ **Observer** | Watches live pipeline performance (latency, cost, quality) | Production traffic | Performance metrics |
| 7ï¸âƒ£ **Diagnoser** | Classifies why performance dropped (5 failure types) | Degraded metrics | Root cause category (F-01 to F-05) |
| 8ï¸âƒ£ **Improver** | Generates 3+ alternative pipeline configurations to try | Failure diagnosis | New settings to test |
| 9ï¸âƒ£ **Deployer** | Deploys approved pipelines to AWS using Blue/Green strategy | Approved pipeline | Live system in production |

### âœ… The Loop in Action

```
ðŸš€ Start: Score â‰¥ 0.85
    â†“
9. Deployer: "Ship it to production"
    â†“
10. Observer: "I'm watching... latency = 1.2s, error rate = 0.1%"
    â†“
[If quality drops or errors spike]
    â†“
7. Diagnoser: "Root cause = F-02 (Hallucination)"
    â†“
8. Improver: "Try these 3 new settings..."
    â†“
[Loop back to step 1: test and evaluate the new settings]
    â†“
ðŸ”„ Repeat until score â‰¥ 0.85 again
```

### ðŸ“– Key Glossary

- **Chunks** â€” Large documents split into smaller pieces (like paragraphs) so the AI can search them precisely
- **Embeddings** â€” Text converted into numbers that capture its meaning (similar sentences â†’ similar numbers â†’ smart search)
- **Blue/Green deploy** â€” Two versions of the app run simultaneously; traffic switches to the new one only after quality checks pass. If problems occur, traffic switches back instantly
- **Unified Score** â€” A single number (0.0â€“1.0) that combines Recall (25%) + Quality (35%) + Faithfulness (25%) âˆ’ Latency Penalty (10%) âˆ’ Cost Penalty (5%)

### The Configurator (Not an Agent)

Before the loop begins, a user goes through a **6-step setup wizard** (called the Configurator) to tell the system what documents to use and what settings to start with. This is a web form â€” not an AI agent.

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 5. Technology Stack

> ðŸ’¡ **Why does the tech stack matter to a business manager?** The choices below determine reliability, cost, speed, and vendor lock-in. Each choice was made deliberately â€” see the [Architecture Decision Records](.claude/adr/) for the reasoning.

### Core Platform

| What It Does | Technology Used | Plain-English Explanation |
|-------------|----------------|--------------------------|
| **Backend API** | Python 3.11 + FastAPI | The engine that runs all 9 agents and exposes the 14 web endpoints |
| **Agent Orchestration** | LangGraph + Redis | LangGraph = the flowchart that controls agent order and decisions. Redis = fast in-memory queue between agents |
| **Frontend Dashboard** | Next.js 14 + TypeScript + Tailwind CSS | The web interface your team uses to monitor pipelines, scores, and deployments |
| **Developer Tool** | VS Code Extension | Optional tool that lets engineers query the system from their code editor |

### Data & Storage â€” All via Supabase

> ðŸ’¡ **Supabase** is a managed cloud platform that provides three services in one: a relational database, a vector search engine, and file storage. Using one platform instead of three AWS services reduces cost, complexity, and maintenance.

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
| **Fallback AI #2** | Gemini 3.5 | Last resort â€” alerts team |
| **Text-to-numbers converter** | Gemini Embedding 2 | Only approved model â€” changing it requires a new database |
| **Search result re-sorter** | Cohere Rerank v3 â†’ BGE-Reranker | Improves accuracy of which document chunks are returned |
| **Private data protector** | Custom PII Masking Functions | Strips names, emails, phone numbers before any AI sees the content |

> ðŸ’¡ **PII** = Personally Identifiable Information. Examples: someone's name, email address, phone number, national ID. Our custom masking functions automatically detect and hide this before any document reaches an AI model.

### Infrastructure & Operations

| What | Technology | Plain-English Explanation |
|------|-----------|--------------------------|
| **Cloud hosting** | AWS ECS Fargate | Runs our application in containers on Amazon's cloud â€” no servers to manage |
| **Container storage** | AWS ECR | Stores packaged versions of our application (like zip files for servers) |
| **Traffic manager** | AWS ALB + WAF | Routes web requests to the right service; blocks malicious traffic |
| **Secret storage** | AWS Secrets Manager | Stores API keys and passwords securely â€” never in code |
| **Infrastructure as code** | Terraform | Describes all AWS resources in text files so the entire infrastructure can be rebuilt identically |
| **Monitoring** | Prometheus + Grafana | Collects performance numbers + displays them as live dashboards |
| **Experiment tracking** | MLflow | Records every AI experiment â€” what settings were tried, what scores resulted |
| **Notifications** | SendGrid + WhatsApp (Wati/Twilio) | Sends email + WhatsApp alerts when human approval is needed |
| **API testing** | Postman | Tool to manually test the 14 API endpoints |
| **Automated pipeline** | GitHub Actions (8 stages) | Runs quality checks automatically on every code change |

### Developer Quality Tools

| Tool | Language | What It Does |
|------|---------|-------------|
| **Ruff** | Python | Automatically finds and fixes code style issues |
| **mypy** | Python | Checks that all data types are used correctly â€” catches bugs before runtime |
| **pytest** | Python | Runs automated tests against the backend |
| **ESLint** | TypeScript | Finds code quality issues in the frontend |
| **Prettier** | TypeScript / JSON / Markdown | Automatically formats files consistently |
| **Turborepo** | Monorepo | Runs build and lint tasks across frontend + extension in parallel |
| **Alembic** | Database | Manages database schema changes safely *(like version control for table structures)* |
| **Playwright** | End-to-End tests | Simulates a real user going through all 14 API endpoints |
| **pre-commit** | Git | Runs quality checks automatically before any code is committed |

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 6. Folder Structure â€” Where Everything Lives

> ðŸ’¡ This is the map of the project. Every file has a home â€” nothing is placed at random.

```
PROJECT-6-AutoRAG-Architect/           â† The root of the entire project
â”‚
â”œâ”€â”€ ðŸ“ .claude/                        â† AI ENGINEERING OPERATING SYSTEM
â”‚   â”‚                                    (AI coding assistants read this before writing any code)
â”‚   â”œâ”€â”€ CLAUDE.md                      â† Master rules â€” 17 coding standards, forbidden patterns
â”‚   â”œâ”€â”€ PLAN.md                        â† 6-phase roadmap (A-F) + 30-engineer team assignments
â”‚   â”œâ”€â”€ TASK_TRACKER.md                â† Unified execution board â€” canonical status for all 30 team members (Phase, Task ID, Team, Status, Task naming format)
â”‚   â”œâ”€â”€ MEMORY.md                      â† Frozen contracts, lessons learned, anti-patterns
â”‚   â”œâ”€â”€ adr/                           â† Architecture Decision Records â€” WHY we chose each technology
â”‚   â”œâ”€â”€ rules/                         â† 17 numbered coding policies (one file each)
â”‚   â”œâ”€â”€ specs/                         â† Deep technical specifications (database, API, agents)
â”‚   â”‚   â””â”€â”€ agents/                    â† Interface contracts for each of the 9 agents
â”‚   â”œâ”€â”€ prompts/                       â† AI prompts for code review, debugging, refactoring
â”‚   â”œâ”€â”€ hooks/                         â† Scripts that run automatically after every file edit
â”‚   â””â”€â”€ skills/                        â† Reusable task playbooks for common engineering tasks
â”‚
â”œâ”€â”€ ðŸ“ .github/
â”‚   â””â”€â”€ workflows/
â”‚       â”œâ”€â”€ lint.yml                   â† Stage 1: Code style check (runs on every push)
â”‚       â”œâ”€â”€ test.yml                   â† Stage 2â€“3: Automated tests (backend + frontend)
â”‚       â”œâ”€â”€ security.yml               â† Security scan for secrets + vulnerabilities (daily)
â”‚       â”œâ”€â”€ deploy.yml                 â† Stages 4â€“8: Build â†’ test â†’ deploy to AWS
â”‚       â””â”€â”€ infra.yml                  â† Infrastructure validation (only when infra/ changes)
â”‚
â”œâ”€â”€ ðŸ“ autorag-server/                 â† PYTHON BACKEND (FastAPI + LangGraph)
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ main.py                    â† Entry point â€” starts the FastAPI application
â”‚   â”‚   â”œâ”€â”€ core/                      â† Config, security, shared utilities
â”‚   â”‚   â”œâ”€â”€ routes/                    â† The 14 API endpoints (receive requests only â€” no logic)
â”‚   â”‚   â”œâ”€â”€ services/                  â† All business logic lives here
â”‚   â”‚   â”œâ”€â”€ repositories/              â† All database read/write operations live here
â”‚   â”‚   â”œâ”€â”€ models/                    â† Database table definitions (9 tables)
â”‚   â”‚   â”œâ”€â”€ db/                        â† Database connection and session management
â”‚   â”‚   â”œâ”€â”€ graph/                     â† LangGraph agent node functions (the 9 agents)
â”‚   â”‚   â”œâ”€â”€ chunkers/                  â† Document splitting strategies (semantic, hierarchical, late)
â”‚   â”‚   â”œâ”€â”€ retrieval/                 â† Search pipeline (dense â†’ hybrid â†’ rerank â†’ HyDE)
â”‚   â”‚   â”œâ”€â”€ guardrails/                â† Safety checks (PII, injection, hallucination detection)
â”‚   â”‚   â””â”€â”€ schemas/                   â† Request/response data shapes (Pydantic models)
â”‚   â”œâ”€â”€ migrations/                    â† Alembic database migration files
â”‚   â”‚   â””â”€â”€ versions/                  â† 0001_base â†’ 0002_schema â†’ 0003_indexes â†’ 0004_trigger
â”‚   â”œâ”€â”€ tests/
â”‚   â”‚   â”œâ”€â”€ unit/                      â† Fast tests with no database required
â”‚   â”‚   â”œâ”€â”€ integration/               â† Real database + real API tests
â”‚   â”‚   â””â”€â”€ fixtures/
â”‚   â”‚       â””â”€â”€ adversarial_qa.json    â† 10 unanswerable questions â€” hallucination benchmark (sealed)
â”‚   â”œâ”€â”€ alembic.ini                    â† Database migration configuration
â”‚   â”œâ”€â”€ pyproject.toml                 â† Python project config (ruff, mypy, pytest settings)
â”‚   â””â”€â”€ .env.example                   â† Template showing every required environment variable
â”‚
â”œâ”€â”€ ðŸ“ autorag-client/                 â† WEB DASHBOARD (Next.js 14)
â”‚   â”œâ”€â”€ app/                           â† Pages (pipelines, evaluate, experiments, audit log, settings)
â”‚   â”œâ”€â”€ components/                    â† Reusable UI pieces (cards, charts, tables, navigation)
â”‚   â”œâ”€â”€ features/                      â† Feature modules (pipeline, evaluation, deployment)
â”‚   â”œâ”€â”€ hooks/                         â† React hooks for fetching data and managing state
â”‚   â”œâ”€â”€ services/                      â† API client functions (how frontend talks to backend)
â”‚   â”œâ”€â”€ types/                         â† TypeScript type definitions
â”‚   â””â”€â”€ tests/                         â† Frontend unit and component tests
â”‚
â”œâ”€â”€ ðŸ“ vscode-extension/               â† DEVELOPER TOOL (VS Code Extension)
â”‚   â”‚                                    Lets engineers query pipelines from their code editor
â”‚   â””â”€â”€ src/                           â† Extension source code (TypeScript)
â”‚
â”œâ”€â”€ ðŸ“ infra/                          â† AWS INFRASTRUCTURE AS CODE (Terraform)
â”‚   â”œâ”€â”€ bootstrap/                     â† One-time setup: AWS Secrets Manager + provider config
â”‚   â”œâ”€â”€ modules/
â”‚   â”‚   â”œâ”€â”€ vpc/                       â† Virtual Private Cloud â€” isolated network on AWS
â”‚   â”‚   â”œâ”€â”€ ecr/                       â† Container image registry (stores packaged app versions)
â”‚   â”‚   â”œâ”€â”€ alb/                       â† Load balancer â€” distributes web traffic
â”‚   â”‚   â”œâ”€â”€ iam_core/                  â† Permissions â€” what the app is allowed to do on AWS
â”‚   â”‚   â”œâ”€â”€ ecs_fargate/               â† Serverless container hosting â€” runs the application
â”‚   â”‚   â”œâ”€â”€ rds/                       â† âš ï¸ Legacy stub â€” replaced by Supabase PostgreSQL
â”‚   â”‚   â””â”€â”€ s3_buckets/                â† âš ï¸ Legacy stub â€” replaced by Supabase Storage
â”‚   â”œâ”€â”€ environments/
â”‚   â”‚   â”œâ”€â”€ dev.tfvars.example         â† Dev environment configuration template
â”‚   â”‚   â””â”€â”€ staging.tfvars.example     â† Staging environment configuration template
â”‚   â””â”€â”€ ci/                            â† Blue/Green ECS deployment reference configuration
â”‚
â”œâ”€â”€ ðŸ“ observability/                  â† MONITORING & ALERTING
â”‚   â”œâ”€â”€ prometheus/                    â† Collects performance numbers from the application
â”‚   â”œâ”€â”€ grafana/dashboards/            â† Visual dashboards (error rates, latency, scores)
â”‚   â”œâ”€â”€ alerts/                        â† Alert rules (fires when error rate > 1%, latency > 3s)
â”‚   â””â”€â”€ slo/                           â† Service Level Objectives â€” target uptime and performance
â”‚
â”œâ”€â”€ ðŸ“ security/                       â† SECURITY SCANNING CONFIGURATION
â”‚   â”œâ”€â”€ README.md                      â† Security tool guide + local run instructions
â”‚   â”œâ”€â”€ .gitleaks.toml                 â† Scans for accidentally committed passwords and API keys
â”‚   â”œâ”€â”€ bandit.yaml                    â† Python code security scanner (SQL injection, eval() usage)
â”‚   â”œâ”€â”€ dependency-policy.md           â† Rules for adding new packages (CVE thresholds, licenses)
â”‚   â””â”€â”€ guardrails/                    â† AI safety governance (policies + test datasets)
â”‚       â”œâ”€â”€ policies/                  â† PII policy, hallucination policy, compliance policy
â”‚       â””â”€â”€ test-datasets/             â† Adversarial questions + jailbreak prompt test sets
â”‚
â”œâ”€â”€ ðŸ“ architecture/                   â† HUMAN-READABLE ARCHITECTURE DOCS
â”‚   â”œâ”€â”€ README.md                      â† Navigation index for leads and reviewers
â”‚   â””â”€â”€ adr-index.md                   â† All 5 technology decisions summarised
â”‚
â”œâ”€â”€ ðŸ“ scripts/                        â† UTILITY SCRIPTS
â”‚   â”œâ”€â”€ dev-setup.sh                   â† First-time setup script (Mac/Linux)
â”‚   â”œâ”€â”€ dev-setup.ps1                  â† First-time setup script (Windows)
â”‚   â”œâ”€â”€ check-stack-sync.sh            â† Detects stale/wrong technology references in code
â”‚   â””â”€â”€ check-stack-sync.ps1           â† Same for Windows
â”‚
â”œâ”€â”€ ðŸ“ project_docs/                   â† FORMAL PROJECT DOCUMENTS
â”‚   â”‚                                    BRD, PRD, Architecture docs, team briefings
â”‚   â””â”€â”€ TEAM_BRIEFING.md               â† Summary doc for new team members
â”‚
â”œâ”€â”€ ðŸ“„ README.md                       â† You are here
â”œâ”€â”€ ðŸ“ project-guides/                 â† ALL GUIDANCE DOCUMENTS
â”‚   â”œâ”€â”€ ONBOARDING.md                  â† New team member start here (Day 1 reading order)
â”‚   â”œâ”€â”€ PROJECT_TREE.md                â† Full annotated file tree with descriptions
â”‚   â”œâ”€â”€ Git_Branching_Strategy_and_Team_Workflow_Guide.md â† Git workflow, branching strategy, PR process
â”‚   â””â”€â”€ AutoRAG_Complete_Infrastructure_Setup_Guide.md â† Definitive infra + CI/CD + agents + troubleshooting (25 sections)
â”œâ”€â”€ ðŸ“„ docker-compose.yml              â† Starts all 7 local services: PostgreSQL, Redis, backend, frontend, Prometheus, Grafana
â”œâ”€â”€ ðŸ“„ Makefile                        â† Shortcut commands: make lint / make test / make format
â”œâ”€â”€ ðŸ“„ package.json                    â† Node.js workspace root (manages frontend + extension)
â”œâ”€â”€ ðŸ“„ turbo.json                      â† Turborepo config â€” runs tasks in parallel across workspaces
â”œâ”€â”€ ðŸ“„ .prettierrc                     â† Code formatting rules for TypeScript/JSON/Markdown
â”œâ”€â”€ ðŸ“„ .gitignore                      â† Files Git will never commit (.env, node_modules, __pycache__)
â”œâ”€â”€ ðŸ“„ .gitattributes                  â† Ensures consistent line endings across Windows/Mac/Linux
â””â”€â”€ ðŸ“„ .pre-commit-config.yaml         â† Hooks that run automatically before every git commit
```

### ðŸ“Œ Project Files Explained (for beginners)

- **TASK_TRACKER.md**: Your daily reference for Phase (A-F), task ID (e.g., "D-2" = Phase D Task 2), team assignment, and status. Includes task naming convention guide. Single source of truth for all 30 team members.
- **.claude/memory/**: Institutional memory, team rosters, and operational learnings (team_allocations.md, complete_team_roster_deduplicated.md, MEMORY.md).
- **.claude/archive/**: Historical files from previous consolidations (TASKS.md.old, etc.) are kept here for 1-2 weeks for reference, then removed.

### ðŸ“‹ Navigation & Cross-Links

**All major README files now include:**
- **Table of Contents** (ðŸ“‹) â€” Quick links to all sections with anchor navigation
- **Cross-Links to Related Docs** (ðŸ“š) â€” Tables showing what to read for different purposes

Start with any README and use the cross-links to navigate between:
- Root [README.md](README.md) â€” Project overview and quick start
- Backend [autorag-server/README.md](autorag-server/README.md) â€” Python API and agents
- Frontend [autorag-client/README.md](autorag-client/README.md) â€” Next.js dashboard
- Infrastructure [infra/README.md](infra/README.md) â€” Terraform AWS setup
- Architecture [architecture/README.md](architecture/README.md) â€” System design
- Observability [observability/README.md](observability/README.md) â€” Monitoring
- AI Engineering OS [.claude/README.md](.claude/README.md) â€” Governance
- Project Tree [project-guides/PROJECT_TREE.md](project-guides/PROJECT_TREE.md) â€” File-by-file reference

> ðŸ’¡ **Phase Structure**: Phase A-B are âœ… complete (architecture + governance). Phase C is ðŸŸ¡ in progress (platform setup). Phase D-F (implementation through launch) are queued. Your task number tells you which phase you're in.

---

## 7. Before You Start â€” What You Need

You need these tools installed **before** running any setup commands.

> ðŸ’¡ **What is a terminal?** On Mac: search for "Terminal" in Spotlight. On Windows: search for "PowerShell" in the Start menu.

### Required Tools

You only need **two tools** â€” everything else runs in Docker containers.

| Tool | Minimum Version | How to Check | Where to Download |
|------|----------------|-------------|------------------|
| **Docker Desktop** *(container engine)* | Latest | `docker --version` | [docker.com/get-started](https://www.docker.com/get-started/) |
| **Git** *(version control)* | 2.40 or higher | `git --version` | [git-scm.com](https://git-scm.com/downloads) |

> ðŸ’¡ **Why only Docker?** All code (Python, Node.js, TypeScript) and all services (database, cache, API server, frontend) run inside containers. Your machine stays clean â€” no Python, uv, or npm installation needed.

### Online Accounts You Need

| Service | What It Provides | Cost |
|---------|----------------|------|
| [Supabase](https://supabase.com) | Database + vector search + file storage | Free tier available |
| [Google AI Studio](https://aistudio.google.com) | Gemini API key (the AI model) | Free tier available |
| [Cohere](https://cohere.com) | Reranking API key (improves search accuracy) | Free trial available |

### Verify Your Setup

Paste these into your terminal â€” each should print a version number, not an error:

```bash
docker --version    # Expected: Docker version 24.x or higher
docker compose version  # Expected: Docker Compose version v2.x or higher
git --version       # Expected: git version 2.40.x or higher
```

> âš ï¸ If any command says "command not found", install that tool first before continuing.
> ðŸ’¡ Docker Desktop includes Docker Compose, so installing Docker gives you both.

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 8. Step-by-Step Setup Guide

Follow these steps **in order**. The entire setup takes **5 minutes**.

---

### Step 1 â€” Get the Code

```bash
git clone https://github.com/euron-sudh/PROJECT-6-AutoRAG-Architect.git
cd PROJECT-6-AutoRAG-Architect
```

> ðŸ’¡ `git clone` downloads a full copy of the project to your machine. `cd` moves your terminal into that folder.
> If you're an internal team member, use the repo URL shared by your lead instead.

---

### Step 2 â€” Create Your Environment File

> ðŸ’¡ An **environment file** (`.env`) is a private text file that holds secret values like API keys. It is never committed to Git â€” it stays only on your machine.

```bash
# Mac / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Open the new `.env` file in any text editor and fill in the values. For complete environment variable list see `.env.example`:

```env
# â”€â”€ AI APIs (EURI Unified Gateway) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# EURI gateway unifies all LLM providers (Gemini, KiMi, Cohere, embeddings, reranking)
EURI_API_KEY=paste-your-euri-api-key-here

# â”€â”€ Supabase (Database + Vector Search + Storage) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# Get these from: supabase.com â†’ your project â†’ Settings â†’ API
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-public-key-here
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project-id.supabase.co:5432/postgres

# â”€â”€ Local Database (for your laptop â€” uses Docker) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autorag

# â”€â”€ Cache & Task Queue â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
REDIS_URL=redis://localhost:6379

# â”€â”€ Safety Settings â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
PII_MASKING_ENABLED=false       # Set to true in staging and production
UNIFIED_SCORE_GATE=0.70         # Must be 0.85 in staging and production

# â”€â”€ Notifications (Optional â€” leave blank for local dev) â”€â”€â”€â”€â”€â”€â”€â”€â”€
SENDGRID_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```

> ðŸ”‘ **Getting your keys:**
> - **EURI_API_KEY**: From your EURI API provider dashboard (unified gateway for Gemini, KiMi, Cohere)
> - **Supabase values**: Go to [supabase.com](https://supabase.com) â†’ create project â†’ Settings â†’ API tab
>   - Copy **Project URL** â†’ `SUPABASE_URL`
>   - Copy **anon key** â†’ `SUPABASE_KEY`
>   - Database tab â†’ copy connection string â†’ `SUPABASE_DB_URL`
> 
> **See `.env.example` for the full list of variables â€” this is just the essentials.**

---

### Step 3 â€” Start Everything with Docker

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

> ðŸ’¡ **First run takes 2â€“3 minutes** to build the images. Subsequent runs are instant.
> 
> On subsequent starts, you can omit `--build`:
> ```bash
> docker compose up
> ```

You should see output ending with:

```
autorag-server    | INFO:     Uvicorn running on http://127.0.0.1:8000
autorag-client    | â–² Next.js 14.x.x
autorag-client    | âœ“ Ready in 2.1s
```

> âš ï¸ If you see "Cannot connect to the Docker daemon", open **Docker Desktop** on your machine first, wait for it to fully start, then retry the command above.

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 9. Starting the Project

Everything starts with **one command from the PROJECT ROOT**. That's it.

> ðŸŒ **IMPORTANT:** All `docker compose` commands below must be run from the **PROJECT ROOT** where `docker-compose.yml` is located, NOT from inside `autorag-server/` or `autorag-client/` subdirectories.

```bash
# ðŸ“ PROJECT ROOT (where docker-compose.yml is)
docker compose up
```

> Already running? Stop with `CTRL+C`, then run the command again.

You'll see:

```
autorag-server    | INFO:     Uvicorn running on http://127.0.0.1:8000
autorag-client    | â–² Next.js 14.x.x
autorag-client    | âœ“ Ready in 2.1s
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
| [http://localhost:3000](http://localhost:3000) | AutoRAG dashboard (dark theme, login page) | âœ… Frontend is working |
| [http://localhost:8000/health](http://localhost:8000/health) | `{"status": "ok", "version": "3.0"}` | âœ… Backend API is working |
| [http://localhost:8000/docs](http://localhost:8000/docs) | Interactive Swagger API documentation | âœ… API docs are live |
| [http://localhost:9090](http://localhost:9090) | Prometheus â€” shows all metrics | âœ… Metrics collection is running |
| [http://localhost:3001](http://localhost:3001) | Grafana â€” pre-configured dashboards | âœ… Observability is running (login: admin/admin) |
| [https://app.supabase.com](https://app.supabase.com) | Your Supabase project dashboard | âœ… Remote database is connected |

> ðŸŽ‰ All six working? Your setup is complete. You're ready to start development.

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 11. Daily Developer Commands

> ðŸ’¡ **Before running any command â€” know where you should be.** This section is organized by where each command runs. Always check the ðŸ“ location tag.

### ðŸŒ Command Locations â€” Where To Run Each Command

**Most commands run from the project root.** Some special ones run inside Docker containers.

| Location | What's Here | Which Commands |
|----------|------------|-----------------|
| **ðŸ“ Project Root** (`PROJECT-6-AutoRAG-Architect/`) | docker-compose.yml, Makefile, package.json | `docker compose`, `make`, `npm` commands |
| **ðŸ“ Inside autorag-server/** | FastAPI backend code, migrations, tests | `uv run` commands (for Python) |
| **ðŸ“ Inside autorag-client/** | Next.js frontend code, components, tests | `npm run` commands (for frontend) |
| **ðŸ³ Inside Docker Container** | Running `docker compose exec ...` | Backend/frontend checks while services run |

---

These are the commands you'll use regularly while working on the project.

### ðŸ“ Code Quality Checks (Quick â€” No Docker needed)

**Run from PROJECT ROOT**

```bash
# ðŸ“ PROJECT ROOT
make lint          # Check Python + TypeScript for errors and style issues
make format        # Auto-fix formatting across Python + TypeScript
make typecheck     # Verify all data types are used correctly (catches bugs early)
make sync-check    # Scan for stale technology references (old tool names)
```

> ðŸ’¡ These use `make` which works locally without Docker. Fast to run while coding.

### ðŸ“ Running Tests

**Run from PROJECT ROOT**

```bash
# ðŸ“ PROJECT ROOT
make test          # Run all backend tests (pytest)
```

> ðŸ’¡ Tests require your local environment to be set up (Python + Node.js). If you only have Docker, use `docker compose exec autorag-server pytest -q` instead.

### ðŸ“ Docker â€” Running & Monitoring Services

**Run all these commands from the PROJECT ROOT (`PROJECT-6-AutoRAG-Architect/`)**

```bash
# â”€â”€ Start / Stop All Services â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# ðŸ“ PROJECT ROOT
docker compose up --build          # Build images + start all 7 services
docker compose up                  # Start services (images already built)
docker compose up -d               # Start in background (releases your terminal)
docker compose down                # Stop all services
docker compose down -v             # Stop + delete local database (clean slate)

# â”€â”€ Check Status While Running â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# ðŸ“ PROJECT ROOT
docker compose ps                  # List running services + their status
docker compose logs -f             # Watch live logs from ALL services
docker compose logs -f autorag-server      # Watch just backend logs
docker compose logs -f autorag-client      # Watch just frontend logs
docker compose logs -f autorag-postgres    # Watch database logs
docker compose logs -f autorag-redis       # Watch cache logs
```

> ðŸ’¡ **Remember:** `docker compose` always runs from where `docker-compose.yml` is located â€” the **PROJECT ROOT**, never from inside subdirectories.

### ðŸ³ Code Quality Checks Inside Docker Containers

**These commands run inside containers (while services are running from PROJECT ROOT)**

```bash
# â”€â”€ Backend Python Checks (Inside autorag-server container) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# ðŸ“ PROJECT ROOT (docker compose exec runs the command INSIDE the container)
docker compose exec autorag-server ruff check app/
docker compose exec autorag-server ruff format app/
docker compose exec autorag-server mypy app/
docker compose exec autorag-server pytest -q              # Backend tests

# â”€â”€ Frontend TypeScript Checks (Inside autorag-client container) â”€â”€â”€â”€â”€â”€â”€
# ðŸ“ PROJECT ROOT
docker compose exec autorag-client npm run lint
docker compose exec autorag-client npm run format
docker compose exec autorag-client npm run typecheck
docker compose exec autorag-client npm test               # Frontend tests
```

> ðŸ”§ **How docker compose exec works:** You specify the container name (e.g., `autorag-server`) and the command to run INSIDE it. Perfect for running checks without installing Node.js or Python on your laptop.

### ðŸ³ Database Migrations (Requires Docker Running)

Migrations run automatically on `docker compose up`. To run manually:

```bash
# ðŸ“ PROJECT ROOT (services must be running with docker compose up)

# Apply new migrations to the database
docker compose exec autorag-server uv run alembic upgrade head

# Roll back all migrations (destroys all tables â€” use with caution!)
docker compose exec autorag-server uv run alembic downgrade base

# Create a new migration file (you'll edit it, then apply it)
docker compose exec autorag-server uv run alembic revision --autogenerate -m "describe your change"
```

> âš ï¸ **Migrations inside Docker:** You're running `alembic` commands INSIDE the `autorag-server` container. The database connection comes from the `.env` file (same one Docker sees).

### ðŸ“ Git Workflow â€” How to Submit Code

**Run from PROJECT ROOT**

```bash
# ðŸ“ PROJECT ROOT

# Create a feature branch
git checkout -b feature/your-feature-name

# ... make your changes, save files ...

# Stage your changes
git add .

# Commit (pre-commit hooks run automatically â€” they check for banned v2.4 terms)
git commit -m "feat: describe what you did"

# Push to GitHub
git push origin feature/your-feature-name

# Then open a Pull Request in GitHub, targeting the 'development' branch
```

> âš ï¸ **Never push directly to `main`**. All code must go through `development` first, then `staging`, then `main`. This ensures every change passes the full quality gate.

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 12. API Endpoints â€” The 14 URLs

> ðŸ’¡ An **API endpoint** is a URL that the frontend (or any other system) calls to make something happen. The backend exposes 14 of them, all starting with `/api/v1/`.

All responses follow this standard format â€” every single endpoint, every time:

```json
{
  "status": "success",
  "data": { "...the actual result goes here..." },
  "error": null,
  "request_id": "a unique ID for this specific request"
}
```

All requests must include this header: `X-Trace-ID: your-trace-id`
> ðŸ’¡ **X-Trace-ID** is a unique tag attached to every request so it can be tracked through all 9 agents end-to-end. Like a tracking number for a parcel.

| # | Method | Endpoint | What It Does |
|---|--------|----------|-------------|
| 1 | `POST` | `/api/v1/configurator` | 6-step setup wizard â€” collects settings and generates a pipeline configuration |
| 2 | `POST` | `/api/v1/ingest` | Upload documents â†’ extract text â†’ hide private data â†’ split into chunks â†’ index for search |
| 3 | `POST` | `/api/v1/pipelines` | Create a new pipeline or create a new version of an existing one |
| 4 | `POST` | `/api/v1/evaluate` | Run the 3-layer quality check (Unified Score + RAGAS metrics + hallucination test) |
| 5 | `GET` | `/api/v1/score/{run_id}` | Get the evaluation results and a breakdown of what failed and why |
| 6 | `POST` | `/api/v1/diagnose` | Classify the failure into one of 5 root-cause categories |
| 7 | `POST` | `/api/v1/improve` | Generate 3+ alternative pipeline configurations with different settings to try |
| 8 | `POST` | `/api/v1/approve` | Submit a deployment decision â€” automatic (score passed) or manual (human reviewed) |
| 9 | `POST` | `/api/v1/deploy/{run_id}` | Deploy the approved pipeline to AWS using Blue/Green strategy |
| 10 | `POST` | `/api/v1/deploy/rollback` | Instantly revert to the previous deployment |
| 11 | `GET` | `/api/v1/query` | Ask a question to the live deployed pipeline â€” returns an AI-generated answer |
| 12 | `GET` | `/api/v1/experiments` | List all pipeline variants tried, with their scores and score improvements |
| 13 | `GET` | `/api/v1/audit-log` | Read the immutable audit trail â€” every action ever taken, permanently recorded |
| 14 | `GET` | `/api/v1/jobs/{job_id}` | Check the progress of a long-running background job (agent loops take time) |

> ðŸ“¬ **Postman collections** for all 14 endpoints are in [`project_docs/`](project_docs/) â€” import them to test the API interactively without writing code.

### ðŸ”’ Frozen Contracts â€” These Values Are Non-Negotiable

The 14 endpoints above (and their response formats) are locked in frozen contracts that require Architecture Review to change:

| Contract | Reference | Frozen Value |
|----------|-----------|--------------|
| **API Specification v1.0** | [`.claude/docs/API_SPEC.md`](.claude/docs/API_SPEC.md) | All 14 endpoints, request/response schemas, HTTP status codes |
| **Database Schema v1.0** | [`.claude/docs/DB_SCHEMA.md`](.claude/docs/DB_SCHEMA.md) | Table definitions, indexes, embedding dimension (768 for Gemini Embedding 2) |
| **GraphState Ownership v1.0** | [`.claude/docs/GRAPH_STATE.md`](.claude/docs/GRAPH_STATE.md) | Field ownership map for all 9 agents, state transitions |

> ðŸ›¡ï¸ **Critical frozen values:** Embedding dimension = **768**, Rollback endpoint = **/api/v1/deploy/rollback**, Health checks = **/health** (container) + **/api/v1/health** (application).

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 13. Deployment & Quality Gates

### The Unified Score â€” How Deployment Decisions Are Made

The **Unified Score** is a single number between **0.0 and 1.0** that summarizes how well a pipeline performs. It combines five measurements with these weights:

```
Unified Score = (0.25 Ã— Recall)          [Can it find relevant documents?]
              + (0.35 Ã— Quality)         [Is the answer clear & complete?]
              + (0.25 Ã— Faithfulness)    [Does it stick to the documents?]
              âˆ’ (0.10 Ã— Latency Penalty) [Is it fast enough?]
              âˆ’ (0.05 Ã— Cost Penalty)    [Is it cheap enough to run?]
```

### ðŸŽ¯ What Your Score Means

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ ðŸŸ¢ Score â‰¥ 0.85 : AUTO-DEPLOY                              â”‚
â”‚ Pipeline automatically promoted to production                â”‚
â”‚ âœ… Fast, accurate, faithful, efficient                      â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜

â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ ðŸŸ¡ Score 0.70 â€“ 0.84 : MANUAL APPROVAL NEEDED              â”‚
â”‚ Mahesh / Bhavesh receive email + WhatsApp notification      â”‚
â”‚ They review and click "Approve" or "Reject"                 â”‚
â”‚ â³ Good quality, but not quite production-ready             â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜

â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ ðŸ”´ Score < 0.70 : HARD STOP                                â”‚
â”‚ Deployment is blocked; retrain required                     â”‚
â”‚ Diagnoser + Improver loop runs automatically                â”‚
â”‚ âŒ Not safe for production                                  â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### âš ï¸ The Hallucination Kill Switch

If **Faithfulness score < 0.5** â€” meaning the AI is making things up that aren't in your documents â€” deployment is **permanently blocked**. This overrides everything:
- Total score can be 0.99, doesn't matter
- Scores between 0.70â€“0.84 (normally need approval) become auto-blocked
- No exceptions, no overrides
- **Why?** Hallucinating answers destroy user trust more than any other failure

### ðŸ“– What Each Component Means

| Metric | What It Measures | Good â‰¥ | Example |
|--------|-----------------|--------|---------|
| **Recall@5** | Out of top 5 chunks, how many are relevant? | 0.85 | 4.25 / 5 chunks matched the question |
| **Quality** | Is the answer clear, complete, and useful? | 0.80 | "Yes, here's the process with 3 examples" vs "maybe" |
| **Faithfulness** | Does the answer stick to the documents? | 0.80 | Answers facts from docs, not inventions |
| **Latency** | How fast is the response? (measured in seconds) | < 3s | User waits ~2 seconds before getting an answer |
| **Cost** | How expensive is each query? (measured in $ or tokens) | < $0.10 | Running 1,000 queries = < $100 cost |

### After Deployment â€” Automatic Rollback

The system monitors the live pipeline for **10 minutes** after every deployment (this is called the **canary window**). If any of these problems appear, it **automatically switches back to the previous version** with zero manual action:

| Trigger | Threshold |
|---------|----------|
| Error rate | More than 1% of requests failing |
| Response time | 95th percentile slower than 3 seconds |
| Score drop | Unified Score drops more than 0.10 from baseline |

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 14. CI/CD Pipeline â€” Automated Quality Control

**CI/CD** = Continuous Integration / Continuous Deployment. Every time you push code to GitHub, an automated pipeline runs **8 checks in sequence**. Code only reaches production if it passes all of them. **Total time: ~15 minutes**.

### ðŸ”„ The 8-Stage Pipeline

```
Step 1: You push to GitHub
    â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Stage 1: Lint Check (1 min)            â”‚
â”‚ Checks: Code style, formatting, typos  â”‚
â”‚ Tools: ruff (Python), ESLint (JS/TS)   â”‚
â”‚ Fails if: Code doesn't match style     â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
    â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Stages 2-3: Test Suites (3 min)        â”‚
â”‚ Runs: Unit tests + integration tests   â”‚
â”‚ With: Real Supabase + Redis instances  â”‚
â”‚ Fails if: Any test fails               â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
    â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Stage 4: Build Docker Image (3 min)    â”‚
â”‚ Creates: Container image for AWS       â”‚
â”‚ Pushes to: AWS ECR (image registry)    â”‚
â”‚ Fails if: Build breaks                 â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
    â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Stage 5: Deploy to Staging (2 min)     â”‚
â”‚ Environment: Real AWS, real config     â”‚
â”‚ Tests: Production-like conditions      â”‚
â”‚ Fails if: Performance is bad           â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
    â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Stage 6: Smoke Test (1 min)            â”‚
â”‚ Runs: 5â€“10 critical user scenarios     â”‚
â”‚ Checks: Speed < 3s, no errors          â”‚
â”‚ Fails if: Any scenario breaks          â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
    â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Stage 7: Manual Approval â³            â”‚
â”‚ Waits for: Mahesh or Bhavesh           â”‚
â”‚ They review: metrics, test results     â”‚
â”‚ Actions: "Approve" or "Reject"         â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
    â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Stage 8: Deploy to Production (3 min)  â”‚
â”‚ Method: Blue/Green (two versions)      â”‚
â”‚ Monitoring: 10-minute "canary window"  â”‚
â”‚ Auto-rollback if: Error rate > 1%      â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
    â†“
âœ… Your code is live in production!
   (Deployed via blue/green, auto-rollback enabled)
```

### ðŸ“Š What Happens at Each Stage

| Stage | Purpose | Time | Failure Reason |
|-------|---------|------|---|
| 1ï¸âƒ£ Lint | Code style check | 1 min | Doesn't match house style |
| 2ï¸âƒ£â€“3ï¸âƒ£ Tests | Unit + integration | 3 min | Any test fails |
| 4ï¸âƒ£ Build | Create container | 3 min | Compilation breaks |
| 5ï¸âƒ£ Staging | Production-like test | 2 min | Performance issues |
| 6ï¸âƒ£ Smoke | Run critical paths | 1 min | A core feature breaks |
| 7ï¸âƒ£ Manual | Human review | â³ varies | Reviewer says "reject" |
| 8ï¸âƒ£ Production | Live deploy + monitor | 3 min | Error rate spikes / auto-rollback |

### ðŸ’¡ Key Concepts

**Staging** â€” A copy of production (real AWS, real databases, real config) used for testing WITHOUT affecting real customers

**ECR** â€” AWS container image registry where compiled code gets stored (like Docker Hub for your project)

**Smoke Test** â€” Quick high-level tests that check if the system is obviously broken (fast, catches major issues)

**Blue/Green Deployment** â€” Two identical versions running side-by-side; traffic switches to the new one only after health checks pass. Enables instant rollback.

**Canary Window** â€” 10-minute monitoring period after deployment where the system watches for errors. If error rate > 1% or latency spikes, automatic rollback is triggered.

### â¬‡ï¸ Which Branches Trigger Which Stages

| Branch | Stages That Run |
|--------|-----------------|
| `development` | Stages 1â€“3 (lint + unit tests + integration) |
| `staging` | Stages 1â€“6 (includes staging deploy + smoke test) |
| `main` | All 8 stages (production deployment) |

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 15. Environments â€” Local vs Dev vs Production

> ðŸ’¡ An **environment** is a separate copy of the system with its own database, settings, and level of strictness. This prevents development work from accidentally affecting real users.

| Environment | Who Uses It | Database | AI Model | PII Masking | Score Gate |
|-------------|------------|---------|----------|-------------|-----------|
| **local** | Individual developer on their laptop | PostgreSQL in Docker | Gemini 3.5 (last resort) | Optional | 0.70 |
| **dev** | Shared team integration branch | Supabase (dev project) | Gemini API (real) | Required | 0.70 |
| **staging** | Pre-production validation | Supabase (staging project) | Gemini API (real) | Required | 0.85 |
| **production** | Live system used by real users | Supabase (production project) | Gemini Flash 3.5 â†’ KiMi â†’ Gemini 3.5 | Required | 0.85 |

> ðŸ”’ **Three rules that are never broken, regardless of urgency:**
> 1. Real customer data is **never** used in `local` or `dev` environments
> 2. `.env` files are **never** committed to Git
> 3. Secrets (API keys, passwords) live **only** in AWS Secrets Manager in staging/production â€” never in code

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 16. What Runs Automatically

The system has **4 layers of automated quality checks**. You don't need to do anything â€” they happen by themselves.

### Layer 1: During Development (Claude Code Hooks)

When you save a file in your editor, these hooks fire instantly:

| Hook | What It Does |
|------|-------------|
| `lint-on-edit.ps1` | Automatically lints and formats the file you just saved |
| `auto-memory-log.ps1` | Logs your changes to `.claude/SESSION_LOG.md` for later review |

> âš ï¸ **First-time setup:** These require pre-commit to be installed (see below).

### Layer 2: Before You Commit (Pre-Commit Hooks)

When you type `git commit`, these checks run automatically and can block the commit if something's wrong:

| Hook | What It Checks | What Happens If It Fails |
|------|---|---|
| `check-stack-sync` | Scans code for banned old-technology names (v2.4 references) | âŒ Blocks commit; tells you which file has the stale reference |
| `ruff` | Checks Python code style and auto-fixes formatting issues | âœ… Auto-fixes issues; commit still goes through |
| `pre-commit-hooks` | Validates YAML/JSON syntax, checks for merge conflicts, blocks hardcoded secrets | âŒ Blocks commit; tells you what's wrong |

**One-time setup:**
```bash
uv run pre-commit install
```

### Layer 3: When You Push to GitHub (GitHub Actions â€” CI/CD Pipeline)

The 8-stage automated pipeline runs on every push and every pull request:

```
Lint â†’ Unit Tests â†’ Integration Tests â†’ Build + Push to Registry â†’ Deploy to Staging â†’ Smoke Test â†’ Manual Approval â†’ Production Deploy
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

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 17. Key Project Files & Governance

> ðŸ’¡ This project uses a `.claude/` folder as an **AI Engineering Operating System**. AI coding assistants (Claude Code, GitHub Copilot) are configured to read these files before generating any code â€” ensuring they follow project rules automatically.

| File or Folder | What It Is | When You Should Read It |
|---------------|-----------|------------------------|
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Master governance contract â€” 17 coding rules, forbidden patterns, definitions of done | **Before writing any code** |
| [.claude/PLAN.md](.claude/PLAN.md) | 6-phase roadmap (Phase Aâ€“F), phase goals, 30-engineer team assignments | At the start of each phase |
| [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | **Unified execution board** â€” single source of truth for all 30 team members. Shows Phase (A-F), Task ID (D-1, D-2), Team, Status, Blockers, Task naming convention | **Every day** â€” your task status, phase, and current blockers |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Frozen technical contracts, lessons learned, anti-patterns to avoid | When something feels unclear |
| [.claude/specs/stack.md](.claude/specs/stack.md) | Complete technology stack with exact versions and rationale | Before adding any new dependency |
| [.claude/specs/database.md](.claude/specs/database.md) | All 9 database table definitions, naming rules, index strategy | Before any database work |
| [.claude/specs/agents/](.claude/specs/agents/) | Interface contracts for each of the 9 AI agents | When building or modifying agent nodes |
| [.claude/adr/](.claude/adr/) | Architecture Decision Records â€” why each major technology was chosen | When you wonder "why are we using X?" |
| [.claude/rules/coding-standards.md](.claude/rules/coding-standards.md) | Full 17-rule enforcement detail â€” the complete reference | During code reviews |
| [architecture/README.md](architecture/README.md) | Human-readable architecture index (links into specs/) | When reviewing the overall system design |
| [security/README.md](security/README.md) | Security scanning tools + how to run them locally | Before any security-sensitive work |
| [project-guides/ONBOARDING.md](project-guides/ONBOARDING.md) | New joiner guide â€” Day 1 reading order and account setup checklist | Your first day on the project |
| [project-guides/Git_Branching_Strategy_and_Team_Workflow_Guide.md](project-guides/Git_Branching_Strategy_and_Team_Workflow_Guide.md) | Git branching strategy, developer workflow, PR process, branch protection rules | Any git or GitHub workflow question |
| [project-guides/AutoRAG_Complete_Infrastructure_Setup_Guide.md](project-guides/AutoRAG_Complete_Infrastructure_Setup_Guide.md) | Definitive infra, CI/CD, Docker (7 services), all 9 agents, guardrails, troubleshooting, Day 1 roadmap | Deep technical setup or debugging |

### When Files Conflict â€” This Order Wins

```
CLAUDE.md  â†’  adr/  â†’  rules/  â†’  specs/  â†’  docs/  â†’  PRD documents
(highest)                                                  (lowest)
```

[â†‘ Back to Table of Contents](#-table-of-contents)

---

## 18. Troubleshooting Common Problems

### ðŸ”´ `docker compose up -d` fails immediately

**Most likely cause:** Docker Desktop is not running.
**Fix:** Open the Docker Desktop application on your machine. Wait until the whale icon in your system tray stops animating (fully started). Then retry.

---

### ðŸ”´ `npm install` fails with "No workspaces found" or package errors

**Most likely cause:** Running `npm install` from inside the `autorag-client/` subfolder instead of the project root.
**Fix:**
```bash
cd ..    # Go up one level until you're at PROJECT-6-AutoRAG-Architect/
npm install
```

---

### âœ… There's a `node_modules/` folder at the project root â€” is that normal?

**Yes, completely normal.** When `npm install` runs at the repo root, npm creates one shared `node_modules/` folder that serves both `autorag-client/` and `vscode-extension/` at once. This is called **workspace hoisting** â€” it avoids duplicating packages. It is blocked by `.gitignore` and will never be committed to Git.

---

### ðŸ”´ `uvicorn: command not found`

**Cause:** Either Python packages aren't installed, or you're running `uvicorn` directly instead of through `uv run`.
**Fix:**
```bash
uv sync --all-groups    # Install all Python packages first
cd autorag-server
uv run uvicorn app.main:app --reload    # Always use "uv run" prefix
```

---

### ðŸ”´ Backend starts but immediately crashes with "SUPABASE_URL not set"

**Cause:** Your `.env` file is missing, or the Supabase values are still the placeholder template text.
**Fix:** Open `.env` and replace `paste-your-gemini-key-here` and similar placeholders with real values from your Supabase project dashboard.

---

### ðŸ”´ `uv run alembic upgrade head` fails

**Cause 1:** Docker PostgreSQL is not running.
**Cause 2:** `DATABASE_URL` in `.env` is wrong.
**Fix:**
```bash
docker compose ps           # Check â€” is postgres showing "running (healthy)"?
docker compose up -d        # Start it if not running
cd autorag-server
uv run alembic upgrade head # Try again
```

---

### ðŸ”´ `make lint` fails with mypy or ruff errors

**Cause:** Your code has type errors or style issues that can't be auto-fixed.
**Fix:**
```bash
make format     # Auto-fixes most style issues
make lint       # Run again â€” fewer errors now
# Fix any remaining errors manually (the error message tells you the exact line)
```

---

### ðŸ”´ `git commit` is blocked by the pre-commit hook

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

## ðŸ“ž Getting Help

| Contact | For What |
|---------|---------|
| **Mahesh Kumar** â€” Project Lead | Architecture decisions, deployment approvals, blocker escalation |
| **Bhavesh Patel** â€” Project Lead | Task assignments, sprint planning, capacity questions |
| **Vikas Kumar** â€” Mentor | Technical guidance, design reviews, complex debugging |
| **Team Slack / WhatsApp** | Day-to-day questions, quick clarifications |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Rules, patterns, forbidden practices, definitions of done |
| [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | **CANONICAL:** Your current task, acceptance criteria, phase (A-F), team, status, blockers, task naming convention |
| [.claude/MEMORY.md](.claude/MEMORY.md) | Lessons learned, known issues, frozen decisions |

---

## ðŸ—ï¸ Infrastructure Status

**Phase Structure (v3.0):**
- **Phase A-B:** âœ… Complete (Architecture + Governance)
- **Phase C:** ðŸŸ¡ In Progress (Platform Setup)
- **Phase D-F:** â³ Queued (Implementation through Launch)

**See [TASK_TRACKER.md](.claude/TASK_TRACKER.md) for your task ID, phase, team, and status.**

| Module | Status | What It Does |
|--------|--------|-------------|
| [`infra/bootstrap/`](infra/bootstrap/) | âœ… Complete | AWS Secrets Manager â€” stores all API keys and passwords securely |
| [`infra/modules/vpc/`](infra/modules/vpc/) | ðŸš§ Team 1 (Infrastructure) | Virtual Private Cloud â€” isolated network so the app isn't exposed publicly |
| [`infra/modules/ecr/`](infra/modules/ecr/) | âœ… Complete | Container registry â€” stores packaged versions of the backend and worker |
| [`infra/modules/alb/`](infra/modules/alb/) | ðŸš§ Team 1 (Infrastructure) | Load balancer â€” distributes traffic and handles HTTPS |
| [`infra/modules/iam_core/`](infra/modules/iam_core/) | ðŸš§ Team 1 (Infrastructure) | Permissions â€” defines exactly what the application is allowed to do on AWS |
| [`infra/modules/ecs_fargate/`](infra/modules/ecs_fargate/) | ðŸš§ Team 1 (Infrastructure) | Serverless containers â€” runs the application without managing servers |
| [`infra/modules/rds/`](infra/modules/rds/) | âš ï¸ Legacy stub | Replaced by Supabase PostgreSQL â€” see [ADR-005](.claude/adr/005-supabase.md) |
| [`infra/modules/s3_buckets/`](infra/modules/s3_buckets/) | âš ï¸ Legacy stub | Replaced by Supabase Storage â€” see [ADR-005](.claude/adr/005-supabase.md) |
| [`infra/environments/`](infra/environments/) | âœ… Complete | Configuration templates for dev and staging environments |

**To provision the dev AWS environment for the first time:**

```bash
cd infra/bootstrap
cp terraform.tfvars.example terraform.tfvars   # Fill in real AWS values â€” never commit this file
terraform init
terraform plan -var-file=../environments/dev.tfvars    # Preview what will be created
terraform apply -var-file=../environments/dev.tfvars   # Create the resources
```

---

## ðŸ“š Quick Navigation to Related Docs

| Need... | Read... | Purpose |
|---------|---------|---------|
| **New team member setup** | [project-guides/ONBOARDING.md](project-guides/ONBOARDING.md) | Step-by-step first-day guide, team assignments, learning paths |
| **Git & GitHub workflow** | [project-guides/Git_Branching_Strategy_and_Team_Workflow_Guide.md](project-guides/Git_Branching_Strategy_and_Team_Workflow_Guide.md) | Branching strategy, PR process, branch protection rules |
| **Team & role assignments** | [.claude/memory/active_contributors.md](.claude/memory/active_contributors.md) | All 30 contributors, roles, Wave 1 kickoff schedule |
| **AI coding standards** | [.claude/CLAUDE.md](.claude/CLAUDE.md) | Master governance contract, 17 rules, forbidden patterns |
| **Current roadmap** | [.claude/PLAN.md](.claude/PLAN.md) | 6-phase roadmap, team allocations, current phase status |
| **Your task details** | [.claude/TASK_TRACKER.md](.claude/TASK_TRACKER.md) | Find your task ID, acceptance criteria, blockers |
| **Backend implementation** | [autorag-server/README.md](autorag-server/README.md) | FastAPI routes, LangGraph agents, database setup |
| **Frontend/UI development** | [autorag-client/README.md](autorag-client/README.md) | Next.js pages, components, design system, Tailwind |
| **Infrastructure setup** | [infra/README.md](infra/README.md) | Terraform modules, AWS provisioning, environment config |
| **System monitoring** | [observability/README.md](observability/README.md) | Prometheus, Grafana, alerts, SLO targets |
| **Architecture deep dive** | [architecture/README.md](architecture/README.md) | System design, 9-agent loop specs, decision records |
| **Engineering rules** | [.claude/rules/](.claude/rules/) | 17 numbered coding standards (read by AI agents) |
| **Institutional knowledge** | [.claude/MEMORY.md](.claude/MEMORY.md) | Team learnings, anti-patterns, operational decisions |

---

*This README is the first file any new team member reads. It is kept up to date with every project change.*
*For new joiner setup see [project-guides/ONBOARDING.md](project-guides/ONBOARDING.md). For active contributors see [.claude/memory/active_contributors.md](.claude/memory/active_contributors.md).*
*Last updated: 01-Jun-2026*
