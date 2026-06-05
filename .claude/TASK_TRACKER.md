# ðŸŽ¯ AutoRAG TASK_TRACKER.md â€” Unified Execution Board

**Version**: v1.0 | **Status**: Phase C â†’ Phase D Transition | **Updated**: 31-May-2026 (IST)
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Authority**: Single source of truth for all task tracking (consolidated from TASKS.md + TEAM_EXECUTION_MAP.md + PRE-EXECUTION-CHECKLIST.md)

---

## ðŸ“‹ How to Use This Board

**For Team Leads**: Scan your team's rows to see "What are my people doing right now?" + Dependencies + Blockers

**For Individual Contributors**: Find your task â†’ Open Starter Kit column â†’ Follow day-1 checklist + acceptance criteria

**For Mahesh/Bhavesh**: Check Status column for ðŸ”´ blockers; grep for "Sprint 1" to see Phase D readiness

**Update Frequency**: After every merged PR to `development` branch. Commit message format: `docs(tracker): update [task-id] status to [âœ…/â—‹/ðŸ”´]`

---

## ðŸ·ï¸ Task Naming Convention & Sprint Schedule

### Format
Tasks use the format: `[Phase]-[Task#]`  
Example: `D-2` = **Phase D**, **Task 2** (Alembic migrations bootstrap)

### Phase Mapping (A-F)
| Phase | Name | Range | Start Condition |
|-------|------|-------|---|
| **A** | Architecture & Design | A-1 to A-6 | âœ… Complete |
| **B** | Foundation & Governance | B-1 to B-7 | âœ… Complete |
| **C** | Platform Setup & Team Readiness | C-1 to C-9 | âœ… 90% (blockers: C-8, C-9a, C-9b, C-Final, D-2) |
| **D** | Core Implementation | D-1 to D-18 | After Phase C gates clear (01-Jun-2026) |
| **E** | Integration & Testing | E-1 to E-6+ | After Phase D complete |
| **F** | Production Readiness & Launch | F-1 to F-8+ | After Phase E complete |

### Phase D Breakdown (18 Tasks Ã— 3 Sprints)
**Sprint 1 (starts 01-Jun-2026 after C-8âœ…, C-9âœ…, D-2âœ…)**
- **D-1 to D-6**: Backend API + Database schemas (Teams 1, 5, 7, 10)
- **D-7 to D-9**: LangGraph orchestration (Team 4)
- **D-10 to D-14**: Vector DB + Retrieval (Teams 6, 8, 5)
- **D-15 to D-18**: Evaluation stack (Teams 2, 10)

### Critical Blockers
| Blocker | Task | Reason | Unblocks |
|---------|------|--------|----------|
| **D-2** | Alembic migrations | All schema DDL depends on this | D-3, D-4, D-5, D-6 |
| **D-7** | LangGraph GraphState | All agent nodes depend on this | D-8, D-9, E-1, E-2 |
| **D-15** | Unified Score gate | Evaluation and deployment depend | D-16, D-17, D-18 |

### Old â†’ New ID Mapping (Reference)
(Provided for teams updating old task sheets)
- P3-1 â†’ D-1 (FastAPI shell)
- P3-2 â†’ D-2 (Alembic bootstrap)
- P6-1 â†’ D-7 (LangGraph schema)
- P5-1 â†’ D-15 (Unified Score)
- See NAMING_REFERENCE.md (archived) for complete mapping

---

## ðŸš¦ Status Legend

| Icon | Meaning | Implication |
|------|---------|-------------|
| âœ… | Complete â€” merged into `development` | Downstream tasks can begin |
| â—‹ | Pending â€” not yet started | Blocked by dependencies OR waiting for Phase gate |
| ðŸ”´ | Critical Blocker | Unblocks multiple downstream tasks |
| ðŸŸ¡ | At Risk â€” started but blocked | Needs attention from team lead |
| â³ | In Progress | Started; PR open or active work |

---

## âš¡ Phase Summary

| Phase | Name | Status | Completion | Blocker Count |
|-------|------|--------|------------|---|
| **A** | Architecture & Design | âœ… | 100% | â€” |
| **B** | Foundation & Governance | âœ… | 100% | â€” |
| **C** | Platform Setup & Team Readiness | ðŸŸ¡ | 90% â†’ 95% after C-8 | ðŸ”´ C-8 (delegated); Then C-9a, C-9b, D-2, C-Final (4 parallel tasks) |
| **D** | Core Implementation | â³ | 0% | Awaits Phase C completion (all blockers âœ…) |
| **E** | Integration & Testing | â³ | 0% | Awaits Phase D completion |
| **F** | Production Readiness & Launch | â³ | 0% | Awaits Phase E completion |

**Phase D Entry Gate (Hard Block)**: C-8 âœ… + C-9 âœ… + D-2 âœ… + Starter Kits âœ… + Kickoff âœ… = Phase D Unlocked

---

## ðŸ“Š MASTER EXECUTION TABLE â€” Teams, Leads, Members, Tech Stack & Tasks

| Team No | Team Lead | Members | Tech Stack | Tasks |
|---------|-----------|---------|-----------|-------|
| **1** | Ashish Singh | Ashish Singh, Mandeep Sharma, Ganesh Sahu | AWS, Terraform, Docker, ECS Fargate, PostgreSQL, Redis, Prometheus, Grafana | B-3, B-7, C-1, C-2, C-3, C-4, C-5, D-2 |
| **2** | Mrityunjay | Mrityunjay, Dorababu | Python, RAGAS, Gemini API, LLM APIs, Langsmith | D-15, D-16, D-17, D-18 |
| **3** | Ranjith Kumar V | Ranjith Kumar V, Vansh, Pradeep Kumar | Python, FastAPI, LangChain, LangGraph, MLflow, GitHub Actions | C-9b, E-2, E-3 |
| **4** | Rajnish Maurya | Rajnish Maurya, Rajesh S | Python, LangGraph, PostgreSQL, Redis, Langsmith | D-7, D-8, D-9, E-1, E-2 |
| **5** | Vikash Kumar | Vikash Kumar, Mandar Aarondekar, Vishal Prasad, Ramgopal Gupta | Python, FastAPI, Supabase PostgreSQL, Supabase Storage, Gemini Embeddings | D-3, D-5, D-12 |
| **6** | Sohail Sheikh | Sohail Sheikh, Kaushlendra Kumar Gupta, Raj K, Mayuesh | Python, Supabase Vector, pgvector, Cohere Rerank, BM25 | D-10, D-11, D-13, D-14 |
| **7** | Santosh V | Santosh V, Santosh Kumar Biswal, Abhinit Binod | Python, Unstructured.io, Docling, LangChain, PII Masking | D-5, D-6 |
| **8** | Gopinadh Bapatla | Gopinadh Bapatla, Adithya Boyapati | Python, Cohere Rerank, BGE Reranker, LangGraph, Qdrant | D-11, D-14 |
| **9** | Saurabh Kumar | Saurabh Kumar, Manju Yadav | Next.js 14, TypeScript, React, Tailwind CSS, Shadcn/UI | E-4, E-5, E-6 |
| **10** | Mahesh Kumar | Mahesh Kumar, Bhavesh Patel, Vanishree | Python, FastAPI, PostgreSQL, Redis, GitHub Actions, Supabase | D-1, D-4, D-18, C-6, C-9a |

**Summary**: 10 Teams | 28 Members | 57 Tasks (Phases A-F) | Sprint 1 Kickoff: 01-Jun-2026

---

## Phase A â€” Architecture & Design (âœ… COMPLETE)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| A-1 | Architecture v1.0 finalization | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/arch-v1 | â€” | â€” |
| A-2 | PLAN.md 6-phase roadmap | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/plan-roadmap | â€” | A-1 |
| A-3 | CLAUDE.md master contract | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/claude-master | â€” | A-1 |
| A-4 | Frozen contracts (DB, API, GraphState) | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/contracts-frozen | â€” | A-1 |
| A-5 | ADRs (5 decision records) | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/adr-stack | â€” | A-1 |
| A-6 | 17 Coding rules + rule enforcement | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/rules-17-standards | â€” | A-1 |

---

## Phase B â€” Foundation & Governance (âœ… COMPLETE)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| B-1 | Monorepo directories scaffold | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/monorepo-root | â€” | A-1 |
| B-2 | npm workspaces + Turborepo | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/workspace-turborepo | â€” | B-1 |
| B-3 | Docker Compose (7-service local stack) | Team 1 | Ashish Singh | â€” | âœ… | feature/docker-compose-local | â€” | B-1 |
| B-4 | Dev setup scripts + `.env.example` | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/dev-setup-scripts | â€” | B-1 |
| B-5 | Ruff + mypy + Prettier + pre-commit | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/editor-lint-baseline | â€” | B-1 |
| B-6 | README quickstart | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | feature/readme-quickstart | â€” | B-1 |
| B-7 | Terraform modules layout + S3 remote state | Team 1 | Ashish Singh | â€” | âœ… | feature/infra-terraform-bootstrap | â€” | B-1 |

---

## Phase C â€” Platform Setup & Team Readiness (ðŸŸ¡ IN PROGRESS â€” 90% complete)

### Phase C Section 1: Infrastructure âœ…

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| C-1 | Supabase DEV project + pgvector | Team 1 | Ashish Singh | â€” | âœ… | feature/supabase-dev | â€” | B-3 |
| C-2 | Redis (ElastiCache or local) | Team 1 | Ashish Singh | â€” | âœ… | feature/redis-setup | â€” | B-3 |
| C-3 | Prometheus + Grafana observability | Team 1 | Ashish Singh | â€” | âœ… | feature/prometheus-grafana | â€” | B-3 |
| C-4 | GitHub Actions CI/CD pipeline (8-stage) | Team 1 | Ashish Singh | â€” | âœ… | feature/ci-cd-8stage | â€” | B-1 |
| C-5 | ECR + Dockerfile (backend + frontend) | Team 1 | Ashish Singh | â€” | âœ… | feature/ecr-dockerfiles | â€” | B-1 |

### Phase C Section 2: Team Readiness & Blockers ðŸ”´

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies | Notes |
|---------|------|------|------|------|--------|--------|-------------|---|---|
| C-6 | TASK_TRACKER.md (this file) | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | â³ | feature/task-tracker | â€” | C-1 to C-5 | Consolidates TASKS.md + TEAM_EXECUTION_MAP.md + PRE-EXECUTION-CHECKLIST.md |
| C-7 | Archive old tracking files | Team 10 | Mahesh Kumar, Bhavesh Patel | â€” | âœ… | â€” | â€” | C-6 | `.claude/archive/` deleted per lead instruction (05-Jun-2026) |
| **C-Doc-Update** | **Update project_docs to v3.0 (PRD, Architecture, HLD, LLD)** | **Team 10** | **Mahesh Kumar, Bhavesh Patel** | **â€”** | **âœ… COMPLETE** | **â€”** | **â€”** | **C-1 to C-5** | **All 4 docs migrated to v3.0 markdown with glossaries; project_docs/README.md updated; memory entry created (31-May-2026)** |
| **C-8** | **Generate EURI_API_KEY + populate autorag-server/.env.dev** | **Team (EURI)** | **Mahesh/Bhavesh delegate** | **â€”** | **ðŸ”´ CRITICAL** | **â€”** | **â€”** | **â€”** | **âš ï¸ DELEGATED TO TEAM WITH EURI ACCESS. Unblocks C-9a, C-9b, D-2** |
| **C-9a** | **Verify C-8 completion (API keys + DB URL)** | **Team 10** | **Bhavesh Patel** | **â€”** | **â—‹ Pending** | **â€”** | **â€”** | **C-8** | **Spot-check: EURI_API_KEY present, SUPABASE_DB_URL has password, no old keys** |
| **C-9b** | **Populate autorag-client/.env.dev (frontend)** | **Team 3** | **Ranjith Kumar V** | **â€”** | **â—‹ Pending** | **â€”** | **â€”** | **C-8, C-9a** | **Copy Supabase URL + anon key from backend .env.dev** |
| **D-2** | **Test Alembic migrations (upgrade + downgrade)** | **Team 1** | **Ashish Singh** | **Sprint 1** | **â—‹ Pending** | **feature/alembic-bootstrap** | **SPRINT1_STARTER_KIT_TEAM1** | **C-8, C-9a** | **2x upgrade/downgrade: idempotency check. CRITICAL for Phase D** |
| **C-Final** | **Create Sprint 1 Starter Kits (5 files)** | **Team Leads** | **Mahesh coords** | **â€”** | **â—‹ Pending** | **â€”** | **â€”** | **C-9a, C-9b, D-2** | **Team1, Team2, Team5, Team10, Team6 kits. Parallel execution** |

---

## Phase D â€” Core Implementation (â³ QUEUED â€” Starts 01-Jun-2026 after Phase C gates clear)

### D.1 â€” Sprint 1: Backend Core + LangGraph Foundation (4 Teams, 12 People)

**Sprint 1 Teams**: Team 1 (Backend), Team 2 (Auth), Team 5 (LangGraph), Team 10 (DevOps)

**Sprint 1 Gate Status**: ðŸ”´ BLOCKED by C-8 + C-9 + P3-2. Will transition to â³ on 01-Jun-2026.

---

### Phase D.1.1 â€” FastAPI Shell & Database Schemas

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| D-1 | FastAPI shell, health check, OpenAPI | Team 10 | Mahesh Kumar, Bhavesh Patel | Sprint 1 | â—‹ | feature/fastapi-shell | SPRINT1_STARTER_KIT_TEAM10 | C-8, C-9 |
| D-2 | Alembic migrations bootstrap | Team 1 | Ashish Singh | Sprint 1 | ðŸ”´ CRITICAL | feature/alembic-bootstrap | SPRINT1_STARTER_KIT_TEAM1 | C-8, C-9 |
| D-3 | Core SQL tables (pipelines, runs, evals, deploys) | Team 5 | Vikash Kumar | Sprint 1 | â—‹ | feature/backend-core-schema | SPRINT1_STARTER_KIT_TEAM5 | D-2 |
| D-4 | audit_log table (INSERT ONLY) | Team 10 | Mahesh Kumar, Bhavesh Patel | Sprint 1 | â—‹ | feature/immutable-audit-log | SPRINT1_STARTER_KIT_TEAM10 | D-2 |
| D-5 | Document parser + Supabase Storage | Team 5 + Team 7 | Vikash Kumar + Santosh V | Sprint 1 | â—‹ | feature/ingest-document-parser | SPRINT1_STARTER_KIT_TEAM5 | D-3 |
| D-6 | Custom PII Detection & Masking | Team 7 | Santosh V | Sprint 1 | â—‹ | feature/ingest-pii-masking | â€” | D-5 |

---

### Phase D.1.2 â€” LangGraph Orchestration (Critical Path)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| D-7 | LangGraph + GraphState schema | Team 4 | Rajnish Maurya | Sprint 1 | ðŸŸ¡ | feature/langgraph-runtime | SPRINT1_STARTER_KIT_TEAM5 | D-1 |
| D-8 | PostgreSQL graph checkpointing | Team 4 | Rajnish Maurya | Sprint 1.5 | â—‹ | feature/graph-checkpointing | â€” | D-7 |
| D-9 | Explicit retry graph edges | Team 4 | Rajnish Maurya | Sprint 1.5 | â—‹ | feature/retry-routing | â€” | D-7 |

---

### Phase D.1.3 â€” Vector DB & Retrieval

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| D-10 | Supabase Vector client wrapper | Team 6 | Sohail Sheikh | Sprint 1.5 | â—‹ | feature/supabase-vector-client | â€” | D-1 |
| D-11 | Chunking adapters (Semantic, Hierarchical, Late) | Team 6 + Team 8 | Sohail Sheikh + Gopinadh Bapatla | Sprint 1.5 | â—‹ | feature/chunking-adapters | SPRINT1_5_STARTER_KIT_TEAM6 | D-10 |
| D-12 | Gemini Embedding 2 batch | Team 5 | Vikash Kumar | Sprint 1.5 | â—‹ | feature/gemini-embeddings | â€” | D-10, D-6 |
| D-13 | Dense + BM25 hybrid search | Team 6 | Sohail Sheikh | Sprint 2 | â—‹ | feature/hybrid-search | â€” | D-10 |
| D-14 | Cohere Rerank (fallback: BGE) | Team 8 | Gopinadh Bapatla | Sprint 2 | â—‹ | feature/cohere-rerank | â€” | D-10 |

---

### Phase D.1.4 â€” Evaluation Stack (3-Layer)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| D-15 | Unified Score formula | Team 2 | Mrityunjay | Sprint 1.5 | â—‹ | feature/unified-score | â€” | D-1 through D-14 |
| D-16 | RAGAS metrics (Faithfulness, Precision, Recall) | Team 2 | Mrityunjay | Sprint 1.5 | â—‹ | feature/ragas-metrics | â€” | D-1 through D-14 |
| D-17 | Adversarial Q&A suite (10 questions) | Team 2 | Mrityunjay | Sprint 2 | â—‹ | feature/adversarial-tests | â€” | D-15 |
| D-18 | Deploy eligibility gate (Unified Score >= 0.85) | Team 10 | Mahesh Kumar, Bhavesh Patel | Sprint 2 | â—‹ | feature/deploy-gate | â€” | D-15, D-16, D-17 |

---

### Phase E.1 â€” Sprint 2: Retrieval Optimization + Closed-Loop Improvement (Starts after D-3 + D-7 complete)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|------|--------|--------|-------------|---|
| E-1 | Diagnoser (5-type failure classification) | Team 4 | Rajnish Maurya | Sprint 2 | â—‹ | feature/diagnoser-agent | â€” | D-7 |
| E-2 | Improver (variant generation) | Team 4 + Team 3 | Rajnish Maurya | Sprint 2 | â—‹ | feature/improver-agent | â€” | D-7 |
| E-3 | MLflow experiment logging | Team 3 | Ranjith Kumar V | Sprint 2 | â—‹ | feature/mlflow-telemetry | â€” | E-1 |

---

### Phase E.2 & F.1 â€” Sprint 3: Frontend + Integrations + Hardening (Starts after D-15 + D-7 stabilize)

**Coming Soon**: 
- **Phase E**: Next.js Dashboard, SendGrid + Twilio + Webhooks (E-4 through E-6)
- **Phase F**: Blue-Green deployment, hardening, production readiness (F-1 through F-8)

---

## ðŸ“Œ Critical Dependencies

These tasks block multiple downstream items. **Mark âœ… IMMEDIATELY after merge.**

| Blocker | Unblocks | Unblocks Count |
|---------|----------|---|
| **C-8 (API Keys)** | C-9, D-1, D-2, all Sprint 1 | 12+ tasks |
| **C-9 (Frontend .env)** | D-1, D-2, Phase D entry | 10+ tasks |
| **D-2 (Alembic)** | D-3, D-4, D-5, D-6 | 4 tasks (core schemas) |
| **D-7 (GraphState)** | D-8, D-9, E-1, E-2 | 4 tasks (all agents) |
| **D-15 (Unified Score)** | D-16, D-17, D-18 | 3 tasks (deployment gate) |

---

## ðŸš€ Next Actions (as of 05-Jun-2026)

**Sprint 1 Gate Status**: ðŸ”´ BLOCKED — awaiting C-8 (API keys)

| Step | Task | Owner | Status |
|------|------|-------|--------|
| 1 | C-8: Generate GEMINI_API_KEY, KIMI_API_KEY, COHERE_API_KEY + populate `.env.dev` | EURI Team / Mahesh / Bhavesh | ðŸ”´ CRITICAL |
| 2 | C-9a: Verify API keys + Supabase DB URL filled | Bhavesh Patel | â—‹ Pending C-8 |
| 3 | C-9b: Populate `autorag-client/.env.dev` | Ranjith Kumar V (Team 3) | â—‹ Pending C-8, C-9a |
| 3 | D-2: Alembic migrations bootstrap (upgrade + downgrade test) | Ashish Singh (Team 1) | â—‹ Pending C-8, C-9a |
| 4 | C-Final: Create Sprint 1 Starter Kits for Teams 1, 2, 5, 6, 10 | All leads (Mahesh coords) | â—‹ Pending C-9a + C-9b + D-2 |
| 5 | Phase D Kickoff â€” distribute kits, begin D-1 through D-18 | Mahesh + Bhavesh | â—‹ Pending C-Final |

---

## ðŸ“ How to Update This Board

**After merging a task's PR to `development`:**

```bash
git commit -m "docs(tracker): update D-2 status âœ… â€” alembic bootstrap complete"
```

**Edit pattern** (for each merged task):
1. Find the task row
2. Change Status from `â—‹` â†’ `âœ…` or `ðŸŸ¡` â†’ `â—‹`
3. Add note in final column if needed (e.g., "Waiting on D-2 merge")
4. Commit with clear message

**DO NOT** modify acceptance criteria here (belongs in starter kits). **DO** update task status immediately after PR merge.

---

## ðŸ”— References

- **Detailed acceptance criteria**: See Starter Kit column (e.g., SPRINT1_STARTER_KIT_TEAM1.md)
- **Full task narrative**: `.claude/archive/TASKS.md.old` (7-day grace period)
- **Phase strategy**: [PLAN.md](PLAN.md)
- **Engineering rules**: [CLAUDE.md](CLAUDE.md)
- **Institutional memory**: [MEMORY.md](MEMORY.md)

---

**Last Updated**: 05-Jun-2026 (IST) | **Next Review**: After Phase D kickoff (pending C-8 completion)
