# AutoRAG TASK_TRACKER.md -- Unified Execution Board

**Version**: v1.0 | **Status**: Phase C -> Phase D Transition | **Updated**: 05-Jun-2026 (IST)
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Authority**: Single source of truth for all task tracking (consolidated from TASKS.md + TEAM_EXECUTION_MAP.md + PRE-EXECUTION-CHECKLIST.md)

---

## How to Use This Board

**For Team Leads**: Scan your team's rows to see "What are my people doing right now?" + Dependencies + Blockers

**For Individual Contributors**: Find your task -> Open Starter Kit column -> Follow day-1 checklist + acceptance criteria

**For Mahesh/Bhavesh**: Check Status column for BLOCKED tasks; grep for "Sprint 1" to see Phase D readiness

**Update Frequency**: After every merged PR to `development` branch. Commit message format: `docs(tracker): update [task-id] status to [DONE/PENDING/BLOCKED]`

---

## Task Naming Convention & Sprint Schedule

### Format
Tasks use the format: `[Phase]-[Task#]`  
Example: `D-2` = **Phase D**, **Task 2** (Alembic migrations bootstrap)

### Phase Mapping (A-F)
| Phase | Name | Range | Start Condition |
|-------|------|-------|---|
| **A** | Architecture & Design | A-1 to A-6 | DONE |
| **B** | Foundation & Governance | B-1 to B-7 | DONE |
| **C** | Platform Setup & Team Readiness | C-1 to C-9 | 100% COMPLETE (C-8, C-9a, C-9b, D-2, C-Final all DONE) |
| **D** | Core Implementation | D-1 to D-18 | After Phase C gates clear |
| **E** | Integration & Testing | E-1 to E-6+ | After Phase D complete |
| **F** | Production Readiness & Launch | F-1 to F-8+ | After Phase E complete |

### Sprint Schedule (5 Sprints across Phases D–F)

| Sprint | Phase | Tasks | Description |
|--------|-------|-------|-------------|
| **Sprint 1** | D | D-1 to D-7 | Backend core + LangGraph foundation |
| **Sprint 2** | D | D-8 to D-14 | Vector DB, retrieval, PII masking, embeddings |
| **Sprint 3** | D | D-15 to D-18 | Evaluation stack + deploy gate |
| **Sprint 4** | E | E-1 to E-6 | Closed-loop agents + Frontend + Integrations |
| **Sprint 5** | F | F-1 to F-8 | Production hardening + Blue-Green + Launch |

**Sprint 1 starts after**: C-8 ✅, C-9 ✅, D-2 ✅ — all gates clear

### Critical Blockers
| Blocker | Task | Reason | Unblocks |
|---------|------|--------|----------|
| **D-2** | Alembic migrations | All schema DDL depends on this | D-3, D-4, D-5, D-6 |
| **D-7** | LangGraph GraphState | All agent nodes depend on this | D-8, D-9, E-1, E-2 |
| **D-15** | Unified Score gate | Evaluation and deployment depend | D-16, D-17, D-18 |

### Old -> New ID Mapping (Reference)
(Provided for teams updating old task sheets)
- P3-1 -> D-1 (FastAPI shell)
- P3-2 -> D-2 (Alembic bootstrap)
- P6-1 -> D-7 (LangGraph schema)
- P5-1 -> D-15 (Unified Score)
- See NAMING_REFERENCE.md (archived) for complete mapping

---

## Status Legend

| Status | Meaning | Implication |
|--------|---------|-------------|
| DONE | Complete -- merged into `development` | Downstream tasks can begin |
| PENDING | Not yet started | Blocked by dependencies OR waiting for Phase gate |
| BLOCKED | Critical Blocker | Unblocks multiple downstream tasks |
| AT RISK | Started but blocked | Needs attention from team lead |
| IN PROGRESS | Active work | Started; PR open or active work |

---

## Phase Summary

| Phase | Name | Status | Completion | Blocker |
|-------|------|--------|------------|---------|
| **A** | Architecture & Design | DONE | 100% | -- |
| **B** | Foundation & Governance | DONE | 100% | -- |
| **C** | Platform Setup & Team Readiness | AT RISK | 90% -> 95% after C-8 | BLOCKED: C-8 (delegated); Then C-9a, C-9b, D-2, C-Final |
| **D** | Core Implementation | IN PROGRESS | 0% | Awaits Phase C completion |
| **E** | Integration & Testing | IN PROGRESS | 0% | Awaits Phase D completion |
| **F** | Production Readiness & Launch | IN PROGRESS | 0% | Awaits Phase E completion |

**Phase D Entry Gate (Hard Block)**: C-8 DONE + C-9 DONE + D-2 DONE + Starter Kits DONE + Kickoff DONE = Phase D Unlocked

---

## MASTER EXECUTION TABLE -- Teams, Leads, Members, Tech Stack & Tasks

| Team No | Team Lead | Members | Tech Stack | Tasks |
|---------|-----------|---------|-----------|-------|
| **1** | Ashish Singh | Ashish Singh, Mandeep Sharma, Ganesh Sahu | AWS, Terraform, Docker, ECS Fargate, PostgreSQL, Redis, Prometheus, Grafana | B-3, B-7, C-1, C-2, C-3, C-4, C-5, D-2 |
| **2** | Mrityunjay | Mrityunjay, Dorababu, Mandar Aarondekar | Python, RAGAS, Gemini API, LLM APIs, Langsmith | D-15, D-16, D-17, D-18 |
| **3** | Vansh | Vansh, Pradeep Kumar, Kaushlendra Kumar Gupta | Python, FastAPI, LangChain, LangGraph, MLflow, GitHub Actions | C-9b, E-2, E-3 |
| **4** | Vanishree | Vanishree, Rajesh S | Python, LangGraph, PostgreSQL, Redis, Langsmith | D-7, D-8, D-9, E-1, E-2 |
| **5** | Vikash Kumar | Vikash Kumar, Vishal Prasad, Ramgopal Gupta | Python, FastAPI, Supabase PostgreSQL, Supabase Storage, Gemini Embeddings | D-3, D-5, D-12 |
| **6** | Sohail Sheikh | Sohail Sheikh, Raj K, Mayuesh | Python, Supabase Vector, pgvector, Cohere Rerank, BM25 | D-10, D-11, D-13, D-14 |
| **7** | Santosh V | Santosh V, Santosh Kumar Biswal, Abhinit Binod | Python, Unstructured.io, Docling, LangChain, PII Masking | D-5, D-6 |
| **8** | Gopinadh Bapatla | Gopinadh Bapatla, Adithya Boyapati | Python, Cohere Rerank, BGE Reranker, LangGraph, Qdrant | D-11, D-14 |
| **9** | Saurabh Kumar | Saurabh Kumar, Manju Yadav | Next.js 14, TypeScript, React, Tailwind CSS, Shadcn/UI | E-4, E-5, E-6 |
| **10** | Mahesh Kumar | Mahesh Kumar, Bhavesh Patel | Python, FastAPI, PostgreSQL, Redis, GitHub Actions, Supabase | D-1, D-4, D-18, C-6, C-9a |

**Summary**: 10 Teams | 28 Members | 57 Tasks (Phases A-F) | Sprint 1 Kickoff: pending C-8

---

## Phase A -- Architecture & Design (DONE)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| A-1 | Architecture v1.0 finalization | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/arch-v1 | -- | -- |
| A-2 | PLAN.md 6-phase roadmap | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/plan-roadmap | -- | A-1 |
| A-3 | CLAUDE.md master contract | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/claude-master | -- | A-1 |
| A-4 | Frozen contracts (DB, API, GraphState) | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/contracts-frozen | -- | A-1 |
| A-5 | ADRs (5 decision records) | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/adr-stack | -- | A-1 |
| A-6 | 17 Coding rules + rule enforcement | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/rules-17-standards | -- | A-1 |

---

## Phase B -- Foundation & Governance (DONE)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| B-1 | Monorepo directories scaffold | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/monorepo-root | -- | A-1 |
| B-2 | npm workspaces + Turborepo | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/workspace-turborepo | -- | B-1 |
| B-3 | Docker Compose (7-service local stack) | Team 1 | Ashish Singh | -- | DONE | feature/docker-compose-local | -- | B-1 |
| B-4 | Dev setup scripts + `.env.example` | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/dev-setup-scripts | -- | B-1 |
| B-5 | Ruff + mypy + Prettier + pre-commit | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/editor-lint-baseline | -- | B-1 |
| B-6 | README quickstart | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/readme-quickstart | -- | B-1 |
| B-7 | Terraform modules layout + S3 remote state | Team 1 | Ashish Singh | -- | DONE | feature/infra-terraform-bootstrap | -- | B-1 |

---

## Phase C -- Platform Setup & Team Readiness (IN PROGRESS -- 90% complete)

### Phase C Section 1: Infrastructure (DONE)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| C-1 | Supabase DEV project + pgvector | Team 1 | Ashish Singh | -- | DONE | feature/supabase-dev | -- | B-3 |
| C-2 | Redis (ElastiCache or local) | Team 1 | Ashish Singh | -- | DONE | feature/redis-setup | -- | B-3 |
| C-3 | Prometheus + Grafana observability | Team 1 | Ashish Singh | -- | DONE | feature/prometheus-grafana | -- | B-3 |
| C-4 | GitHub Actions CI/CD pipeline (8-stage) | Team 1 | Ashish Singh | -- | DONE | feature/ci-cd-8stage | -- | B-1 |
| C-5 | ECR + Dockerfile (backend + frontend) | Team 1 | Ashish Singh | -- | DONE | feature/ecr-dockerfiles | -- | B-1 |

### Phase C Section 2: Team Readiness & Blockers (BLOCKED)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies | Notes |
|---------|------|------|------|--------|--------|--------|-------------|--------------|-------|
| C-6 | TASK_TRACKER.md (this file) | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | feature/task-tracker | -- | C-1 to C-5 | Completed. Unified board active as SOT (05-Jun-2026). Consolidates TASKS.md + TEAM_EXECUTION_MAP.md + PRE-EXECUTION-CHECKLIST.md |
| C-7 | Archive old tracking files | Team 10 | Mahesh Kumar, Bhavesh Patel | -- | DONE | -- | -- | C-6 | `.claude/archive/` deleted per lead instruction (05-Jun-2026) |
| **C-Doc-Update** | **Update project_docs to v3.0 (PRD, Architecture, HLD, LLD)** | **Team 10** | **Mahesh Kumar, Bhavesh Patel** | **--** | **DONE** | **--** | **--** | **C-1 to C-5** | **All 4 docs migrated to v3.0 markdown; project_docs/README.md updated (31-May-2026)** |
| **C-8** | **Generate API keys + populate autorag-server/.env.dev** | **EURI Team** | **Mahesh/Bhavesh delegate** | **--** | **BLOCKED** | **--** | **--** | **--** | **DELEGATED. Unblocks C-9a, C-9b, D-2** |
| **C-9a** | **Verify C-8 completion (API keys + DB URL)** | **Team 10** | **Bhavesh Patel** | **--** | **PENDING** | **--** | **--** | **C-8** | **Spot-check: GEMINI_API_KEY, KIMI_API_KEY, COHERE_API_KEY present; SUPABASE_DB_URL has password** |
| **C-9b** | **Populate autorag-client/.env.dev (frontend)** | **Team 3** | **Vansh** | **--** | **PENDING** | **--** | **--** | **C-8, C-9a** | **Copy Supabase URL + anon key from backend .env.dev** |
| **D-2** | **Test Alembic migrations (upgrade + downgrade)** | **Team 1** | **Ashish Singh** | **Sprint 1** | **PENDING** | **feature/alembic-bootstrap** | **SPRINT1_STARTER_KIT_TEAM1** | **C-8, C-9a** | **2x upgrade/downgrade: idempotency check. CRITICAL for Phase D** |
| **C-Final** | **Create Sprint 1 Starter Kits (5 files)** | **Team Leads** | **Mahesh coords** | **--** | **DONE** | **--** | **project_docs/7_Tasks/SPRINT1_STARTER_KIT_TEAM*.md** | **C-9a, C-9b, D-2** | **Teams 1, 2, 5, 6, 10. Kits delivered 09-Jun-2026. Phase C = 100%** |

---

## Phase D -- Core Implementation (QUEUED -- starts after Phase C gates clear)

### D.1 -- Sprint 1: Backend Core + LangGraph Foundation (4 Teams)

**Sprint 1 Teams**: Team 1 (Infrastructure), Team 4 (LangGraph), Team 5 (Backend), Team 10 (Platform)

**Sprint 1 Gate Status**: ✅ CLEAR — C-8, C-9, D-2 all DONE. D-1 starts now.

---

### Phase D.1.1 -- FastAPI Shell & Database Schemas

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| D-1 | FastAPI shell, health check, OpenAPI | Team 10 | Mahesh Kumar, Bhavesh Patel | Sprint 1 | PENDING | feature/fastapi-shell | SPRINT1_STARTER_KIT_TEAM10 | C-8, C-9 |
| D-2 | Alembic migrations bootstrap | Team 1 | Ashish Singh | Sprint 1 | BLOCKED | feature/alembic-bootstrap | SPRINT1_STARTER_KIT_TEAM1 | C-8, C-9 |
| D-3 | Core SQL tables (pipelines, runs, evals, deploys) | Team 5 | Vikash Kumar | Sprint 1 | PENDING | feature/backend-core-schema | SPRINT1_STARTER_KIT_TEAM5 | D-2 |
| D-4 | audit_log table (INSERT ONLY) | Team 10 | Mahesh Kumar, Bhavesh Patel | Sprint 1 | PENDING | feature/immutable-audit-log | SPRINT1_STARTER_KIT_TEAM10 | D-2 |
| D-5 | Document parser + Supabase Storage | Team 5 + Team 7 | Vikash Kumar + Santosh V | Sprint 1 | PENDING | feature/ingest-document-parser | SPRINT1_STARTER_KIT_TEAM5 | D-3 |
| D-6 | Custom PII Detection & Masking | Team 7 | Santosh V | Sprint 1 | PENDING | feature/ingest-pii-masking | -- | D-5 |

---

### Phase D.1.2 -- LangGraph Orchestration (Critical Path)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| D-7 | LangGraph + GraphState schema | Team 4 | Vanishree | Sprint 1 | AT RISK | feature/langgraph-runtime | SPRINT1_STARTER_KIT_TEAM5 | D-1 |
| D-8 | PostgreSQL graph checkpointing | Team 4 | Vanishree | Sprint 2 | PENDING | feature/graph-checkpointing | -- | D-7 |
| D-9 | Explicit retry graph edges | Team 4 | Vanishree | Sprint 2 | PENDING | feature/retry-routing | -- | D-7 |

---

### Phase D.1.3 -- Vector DB & Retrieval

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| D-10 | Supabase Vector client wrapper | Team 6 | Sohail Sheikh | Sprint 2 | PENDING | feature/supabase-vector-client | -- | D-1 |
| D-11 | Chunking adapters (Semantic, Hierarchical, Late) | Team 6 + Team 8 | Sohail Sheikh + Gopinadh Bapatla | Sprint 2 | PENDING | feature/chunking-adapters | SPRINT1_5_STARTER_KIT_TEAM6 | D-10 |
| D-12 | Gemini Embedding 2 batch | Team 5 | Vikash Kumar | Sprint 2 | PENDING | feature/gemini-embeddings | -- | D-10, D-6 |
| D-13 | Dense + BM25 hybrid search | Team 6 | Sohail Sheikh | Sprint 3 | PENDING | feature/hybrid-search | -- | D-10 |
| D-14 | Cohere Rerank (fallback: BGE) | Team 8 | Gopinadh Bapatla | Sprint 3 | PENDING | feature/cohere-rerank | -- | D-10 |

---

### Phase D.1.4 -- Evaluation Stack (3-Layer)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| D-15 | Unified Score formula | Team 2 | Mrityunjay | Sprint 3 | PENDING | feature/unified-score | -- | D-1 through D-14 |
| D-16 | RAGAS metrics (Faithfulness, Precision, Recall) | Team 2 | Mrityunjay | Sprint 3 | PENDING | feature/ragas-metrics | -- | D-1 through D-14 |
| D-17 | Adversarial Q&A suite (10 questions) | Team 2 | Mrityunjay | Sprint 3 | PENDING | feature/adversarial-tests | -- | D-15 |
| D-18 | Deploy eligibility gate (Unified Score >= 0.85) | Team 10 | Mahesh Kumar, Bhavesh Patel | Sprint 3 | PENDING | feature/deploy-gate | -- | D-15, D-16, D-17 |

---

### Phase E.1 -- Sprint 4: Closed-Loop Agents + Integrations (Starts after D-15 + D-7 complete)

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| E-1 | Diagnoser (5-type failure classification) | Team 4 | Vanishree | Sprint 4 | PENDING | feature/diagnoser-agent | -- | D-7 |
| E-2 | Improver (variant generation) | Team 4 + Team 3 | Vanishree | Sprint 4 | PENDING | feature/improver-agent | -- | D-7 |
| E-3 | MLflow experiment logging | Team 3 | Vansh | Sprint 4 | PENDING | feature/mlflow-telemetry | -- | E-1 |

---

### Phase E.2 -- Sprint 4: Frontend + Integrations

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| E-4 | Next.js dashboard (pipelines, metrics, HITL) | Team 9 | Saurabh Kumar | Sprint 4 | PENDING | feature/nextjs-dashboard | -- | D-1, D-15 |
| E-5 | SendGrid + Twilio notifications | Team 3 | Vansh | Sprint 4 | PENDING | feature/notifications | -- | D-1 |
| E-6 | HITL approval UI + Webhooks | Team 3 | Vansh | Sprint 4 | PENDING | feature/hitl-ui | -- | E-4, E-5 |

---

### Phase F.1 -- Sprint 5: Production Readiness & Launch

| Task ID | Task | Team | Lead | Sprint | Status | Branch | Starter Kit | Dependencies |
|---------|------|------|------|--------|--------|--------|-------------|--------------|
| F-1 | Blue-Green ECS Fargate deploy | Team 1 | Ashish Singh | Sprint 5 | PENDING | feature/blue-green-deploy | -- | E-1 to E-6 |
| F-2 | Auto-rollback canary (error > 1%, p95 > 3s) | Team 1 | Ashish Singh | Sprint 5 | PENDING | feature/auto-rollback | -- | F-1 |
| F-3 | Prometheus + Grafana dashboards | Team 1 | Ashish Singh | Sprint 5 | PENDING | feature/observability | -- | D-1 |
| F-4 | Load testing + performance validation | Team 1 | Ashish Singh | Sprint 5 | PENDING | feature/load-testing | -- | F-1 |
| F-5 | Security hardening + gitleaks + bandit | Team 8 | Gopinadh Bapatla | Sprint 5 | PENDING | feature/security-hardening | -- | E-6 |
| F-6 | Terraform infra finalization (ECS, ALB, WAF) | Team 1 | Ashish Singh | Sprint 5 | PENDING | feature/terraform-prod | -- | F-1 |
| F-7 | End-to-end smoke test (all 14 endpoints) | Team 9 | Saurabh Kumar | Sprint 5 | PENDING | feature/e2e-smoke | -- | F-1, E-6 |
| F-8 | Production launch + post-launch monitoring | Team 10 | Mahesh Kumar, Bhavesh Patel | Sprint 5 | PENDING | feature/prod-launch | -- | F-1 to F-7 |

---

## Critical Dependencies

These tasks block multiple downstream items. **Mark DONE immediately after merge.**

| Blocker | Unblocks | Unblocks Count |
|---------|----------|----------------|
| **C-8 (API Keys)** | C-9, D-1, D-2, all Sprint 1 | 12+ tasks |
| **C-9 (Frontend .env)** | D-1, D-2, Phase D entry | 10+ tasks |
| **D-2 (Alembic)** | D-3, D-4, D-5, D-6 | 4 tasks (core schemas) |
| **D-7 (GraphState)** | D-8, D-9, E-1, E-2 | 4 tasks (all agents) |
| **D-15 (Unified Score)** | D-16, D-17, D-18 | 3 tasks (deployment gate) |

---

## Next Actions (as of 05-Jun-2026)

**Sprint 1 Gate Status**: BLOCKED -- awaiting C-8 (API keys)

| Step | Task | Owner | Status |
|------|------|-------|--------|
| 1 | C-8: Generate GEMINI_API_KEY, KIMI_API_KEY, COHERE_API_KEY + populate `.env.dev` | EURI Team / Mahesh / Bhavesh | BLOCKED |
| 2 | C-9a: Verify API keys + Supabase DB URL filled | Bhavesh Patel | PENDING C-8 |
| 3 | C-9b: Populate `autorag-client/.env.dev` | Vansh (Team 3) | PENDING C-8, C-9a |
| 3 | D-2: Alembic migrations bootstrap (upgrade + downgrade test) | Ashish Singh (Team 1) | PENDING C-8, C-9a |
| 4 | C-Final: Create Sprint 1 Starter Kits for Teams 1, 2, 5, 6, 10 | All leads (Mahesh coords) | ✅ DONE 09-Jun-2026 -- 5 kits in project_docs/7_Tasks/ |
| 5 | Phase D Kickoff -- distribute kits, begin D-1 through D-18 | Mahesh + Bhavesh | ✅ READY -- Phase C 100% complete. D-1 starts now. |

---

## How to Update This Board

**After merging a task's PR to `development`:**

```bash
git commit -m "docs(tracker): update D-2 status DONE -- alembic bootstrap complete"
```

**Edit pattern** (for each merged task):
1. Find the task row
2. Change Status from `PENDING` -> `DONE` or `AT RISK` -> `PENDING`
3. Add note in final column if needed (e.g., "Waiting on D-2 merge")
4. Commit with clear message

**DO NOT** modify acceptance criteria here (belongs in starter kits). **DO** update task status immediately after PR merge.

---

## References

- **Detailed acceptance criteria**: See Starter Kit column (e.g., SPRINT1_STARTER_KIT_TEAM1.md)
- **Phase strategy**: [PLAN.md](PLAN.md)
- **Engineering rules**: [CLAUDE.md](CLAUDE.md)
- **Institutional memory**: [MEMORY.md](MEMORY.md)

---

**Last Updated**: 05-Jun-2026 (IST) | **Next Review**: After Phase D kickoff (pending C-8 completion)
