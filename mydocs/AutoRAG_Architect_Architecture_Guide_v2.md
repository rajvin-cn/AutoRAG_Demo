# AutoRAG Architect — Repository Architecture Guide

**Version**: v3.0 | **Status**: SOT Aligned
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar | **Project Guide**: Sudhanshu Kumar, Euron Consulting

> Complete technical architecture reference for all team members.
> Governance source: `.claude/CLAUDE.md` → `.claude/specs/` → this guide.

---

## Part 1 — What We Are Building

**AutoRAG Architect** is a closed-loop autonomous platform that builds, evaluates, observes, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention.

### Core Value Proposition

| Problem | AutoRAG Solution |
|---------|-----------------|
| RAG pipelines require weeks of manual hyperparameter tuning | Unified Score gate + Improver agent automates optimization |
| Production quality degradation goes undetected | Observer agent monitors latency, cost, and quality continuously |
| Hallucinations reach users without safety checks | 3-layer evaluation: Unified Score + RAGAS + Adversarial Q&A |
| Deployments are risky without rollback safety | Blue/Green ECS Fargate with auto-rollback in 10-minute canary window |
| PII exposure during ingestion and LLM calls | Custom PII Detection & Masking at every boundary — mandatory |

### Target Users

| Persona | Team(s) | Primary Use Cases |
|---------|---------|-------------------|
| Retrieval Engineer | 2, 7 | Upload → chunking strategy → metric tracking |
| Agent Lead | 3, 4 | Node building → state evaluation → retry tracking |
| Compliance / Security | 8 | Custom PII scan → adversarial testing |
| Pipeline Deployer | 1, 10 | Blue-green weight swap → Sentry monitoring |

---

## Part 2 — The 9-Agent Loop

AutoRAG Architect orchestrates nine specialized agents in a deterministic LangGraph state machine. All agents are `async def`, stateless, and PII-masked.

```
[Document Upload]
       │
       ▼
┌─────────────────┐
│  1. Ingestion   │  Parse docs, PII mask (Custom PII Functions), chunk, upload S3 + Qdrant
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. Query Rewriter│  Improve vague or ambiguous user queries
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  3. Builder     │  Embed (OpenAI text-embedding-3-large) + index into Qdrant
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  4. Compressor  │  Reduce context to fit LLM token budget
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  5. Evaluator   │  Unified Score + RAGAS + Adversarial Q&A
└────────┬────────┘
         │ Score >= 0.85?
         ├── YES ──► Deploy eligible (auto)
         ├── 0.70-0.84 ──► HITL approval (SendGrid + Twilio)
         └── < 0.70 ──► Hard block → Diagnoser triggered
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
    ┌─────────────────┐             ┌─────────────────┐
    │  7. Diagnoser   │             │  6. Observer    │
    │  5-type failure │             │  Latency, cost, │
    │  classification │             │  quality watch  │
    └────────┬────────┘             └─────────────────┘
             │
             ▼
    ┌─────────────────┐
    │  8. Improver    │  Generate hyperparameter variants
    └────────┬────────┘
             │ (loops back to Builder with new params)
             ▼
    ┌─────────────────┐
    │  9. Deployer    │  Blue/Green ECS Fargate deploy + auto-rollback
    └─────────────────┘
```

### Agent Summary

| # | Agent | Responsibility | Implementation Phase |
|---|-------|---------------|---------------------|
| 1 | Ingestion | Parse docs, PII mask, chunk, upload S3 + Qdrant | P3-5, P3-6 |
| 2 | Query Rewriter | Improve vague or ambiguous user queries | P6 |
| 3 | Builder | Embed + index into Qdrant collection | P4-3 |
| 4 | Compressor | Reduce context to fit LLM token budget | P4 |
| 5 | Evaluator | Unified Score + RAGAS + Adversarial | P5 |
| 6 | Observer | Watch production latency, cost, quality | P6 |
| 7 | Diagnoser | Classify root cause (5 failure types) | P8-1 |
| 8 | Improver | Generate better hyperparameter variants | P8-2 |
| 9 | Deployer | Blue/Green ECS Fargate deploy + auto-rollback | P10-2 |

> The **Configurator** is a 6-step UI wizard at `/api/v1/configurator` — it is **NOT** a LangGraph agent.

---

## Part 3 — System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        CLIENTS                          │
│   Next.js Dashboard (port 3000)  VS Code Extension      │
└────────────────────┬────────────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────────────┐
│                    EDGE LAYER                           │
│         Application Load Balancer (ALB)                 │
│                    AWS WAF                              │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│               AWS PRIVATE SUBNETS                       │
│                                                         │
│  ┌──────────────────┐    ┌──────────────────────────┐  │
│  │  ECS Fargate     │    │  ECS Fargate             │  │
│  │  FastAPI Backend │    │  LangGraph Workers       │  │
│  │  (port 8000)     │───►│  (9-agent loop)          │  │
│  └──────────────────┘    └──────────────────────────┘  │
│           │                         │                   │
│           ▼                         ▼                   │
│  ┌───────────────┐    ┌──────────────────────────────┐ │
│  │  Amazon SQS   │    │  Data Plane                  │ │
│  │  (job queue)  │    │  RDS PostgreSQL 15            │ │
│  └───────────────┘    │  Qdrant Vector DB             │ │
│                       │  ElastiCache Redis            │ │
│                       │  Amazon S3                    │ │
│                       └──────────────────────────────┘ │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  AWS Secrets Manager  │  CloudWatch / X-Ray     │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                    AI PLANE                             │
│  Claude (primary) → GPT-4o (fallback) → Ollama (last)  │
│  Gemini Embedding 2                  │
│  Cohere Rerank API                                      │
└─────────────────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                  INTEGRATIONS                           │
│     SendGrid (email)  │  Twilio WhatsApp  │  MLflow     │
└─────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Backend | Python + FastAPI + Uvicorn | 3.11 / 0.104+ | Async-first REST API |
| Orchestration | LangGraph + Celery | Latest | Deterministic state machine + async workers |
| Cache / Queue | ElastiCache Redis | 7 | Celery broker + LangGraph checkpoint cache |
| Frontend | Next.js + TypeScript | 14 / App Router | Dashboard + server components |
| IDE Extension | VS Code (TypeScript) | Latest | Developer productivity |
| Primary DB | RDS PostgreSQL | 15 | Operational SoR, relational schemas |
| Vector DB | Qdrant | Latest | Per-pipeline collection isolation |
| Object Storage | Amazon S3 | — | Doc ingestion + pipeline snapshots |
| AI / LLM | Claude → GPT-4o → Ollama | — | Failover chain |
| Embeddings | OpenAI text-embedding-3-large | 1536d | Production embedding standard |
| Reranking | Cohere Rerank API | — | Cross-encoder retrieval filter |
| PII Masking | Custom PII Detection & Masking Functions | Latest | Mandatory at ingestion boundary |
| Experiment Tracking | MLflow | Latest | Hyperparameter + score history |
| Infra-as-Code | Terraform | 1.5+ | All AWS resources |
| Container Registry | AWS ECR | — | Immutable SHA-tagged images |

---

## Part 4 — Monorepo Structure

```
PROJECT-6-AutoRAG-Architect/          ← repo root
├── backend/                          ← FastAPI + LangGraph workers (Python 3.11)
│   ├── app/
│   │   ├── api/                      ← Route handlers (thin — no business logic)
│   │   ├── core/                     ← Config, logging, middleware
│   │   ├── db/                       ← SQLAlchemy models, Alembic migrations
│   │   ├── graph/                    ← LangGraph state machine
│   │   │   ├── nodes/                ← One file per agent node (async def)
│   │   │   ├── state.py              ← GraphState Pydantic model (locked in P6-1)
│   │   │   └── workflow.py           ← Conditional edges — no next-step logic in nodes
│   │   ├── models/                   ← Pydantic request/response schemas
│   │   └── services/                 ← Business logic (routes call services)
│   ├── tests/
│   │   └── fixtures/
│   │       └── adversarial_qa.json   ← Sealed 10-question adversarial set
│   ├── requirements.txt              ← Runtime dependencies
│   └── requirements-dev.txt          ← Dev + test dependencies (ruff, mypy, pytest)
├── frontend/                         ← Next.js 14 dashboard (TypeScript)
│   ├── app/                          ← App Router pages
│   ├── components/                   ← Reusable UI components
│   └── lib/                          ← API client, utilities
├── vscode-extension/                 ← VS Code extension (TypeScript)
├── infra/
│   ├── terraform/                    ← All AWS infrastructure as code
│   └── docker/                       ← Dockerfiles and compose overrides
├── specs/
│   └── api/                          ← OpenAPI YAML (one per feature domain)
├── .claude/                          ← AI Engineering Operating System
│   ├── CLAUDE.md                     ← Master governance contract
│   ├── PLAN.md                       ← 7-week phased roadmap
│   ├── TASKS.md                      ← Execution board (task IDs, owners, status)
│   ├── TEAM_EXECUTION_MAP.md         ← Per-team per-phase execution reference
│   ├── MEMORY.md                     ← Institutional memory + frozen contracts
│   ├── adr/                          ← Architectural Decision Records
│   ├── rules/                        ← 17 numbered coding rules
│   └── specs/                        ← Deep technical implementation SoT
├── docker-compose.yml                ← Local dev: PostgreSQL + Redis + Qdrant
├── Makefile                          ← lint, format, typecheck, test targets
└── package.json                      ← npm workspaces root
```

---

## Part 5 — Database Schema

### Core Tables (PostgreSQL 15)

All tables use **UUID v7 primary keys** (time-sortable). All timestamps are `TIMESTAMP WITH TIME ZONE` (UTC). All tables include `organization_id` index for multi-tenancy.

| Table | Purpose | Key Columns |
|-------|---------|-------------|
| `pipelines` | Pipeline configurations | `id` (UUID v7), `organization_id`, `name`, `config_yaml`, `created_at` |
| `pipeline_runs` | Individual execution runs | `id`, `pipeline_id`, `status`, `unified_score`, `failure_type`, `started_at` |
| `evaluations` | Score breakdowns per run | `id`, `run_id`, `recall`, `quality`, `faithfulness`, `latency_penalty`, `cost_penalty` |
| `deployments` | Deployment events | `id`, `run_id`, `ecs_task_arn`, `strategy` (blue/green), `rolled_back_at` |
| `documents` | Ingested source documents | `id`, `organization_id`, `s3_key`, `status`, `Custom PII Functions_scan_passed` |
| `chunks` | Chunked document fragments | `id`, `document_id`, `strategy`, `content_hash`, `qdrant_point_id` |
| `audit_log` | Immutable event log | `id`, `event_type`, `actor_id`, `request_id`, `X_trace_id` |
| `checkpoints` | LangGraph in-flight state | `id`, `run_id`, `node_name`, `state_json` (PII-stripped) |
| `jobs` | Async job status tracking | `id`, `run_id`, `status`, `progress_pct`, `created_at` |

### audit_log Event Types (11 approved)

`pipeline.created` · `pipeline.run.started` · `pipeline.run.completed` · `pipeline.run.failed` · `evaluation.scored` · `deployment.initiated` · `deployment.rolled_back` · `approval.requested` · `approval.granted` · `approval.denied` · `pii.scan.blocked`

> **Rule:** `audit_log` is **INSERT ONLY**. No UPDATE or DELETE — ever. Enforced by DB-level trigger.

### Qdrant Vector DB Standards

| Setting | Value |
|---------|-------|
| Collection naming | `autorag_{pipeline_id}_{version}` |
| Distance metric | Cosine |
| HNSW m | 16 |
| HNSW ef_construct | 200 |
| HNSW ef_search | 128 |
| Vector dimension | 1536 (OpenAI text-embedding-3-large) |
| Required payload fields | `chunk_id`, `source_doc_id`, `page_number`, `chunk_strategy`, `source_uri` |

---

## Part 6 — API Contracts (14 Core Endpoints)

All responses use the standard wrapper: `{ "status": str, "data": dict, "error": dict, "request_id": uuid }`. All requests must propagate `X-Trace-ID`.

| Method | Path | Purpose | Implementing Team | Phase |
|--------|------|---------|-------------------|-------|
| POST | `/api/v1/configurator` | 6-step wizard → YAML | Team 9 | P7-2 |
| POST | `/api/v1/ingest` | Upload + OCR + PII scan | Team 5 + Team 7 | P3-5 |
| POST | `/api/v1/pipelines` | Create / version pipeline | Team 5 | P3-3 |
| POST | `/api/v1/evaluate` | Start 3-layer eval loop | Team 2 | P5-1 |
| GET | `/api/v1/score/{run_id}` | Fetch results + failure taxonomy | Team 2 | P5-1 |
| POST | `/api/v1/diagnose` | Classify failure + remediation | Team 4 | P8-1 |
| POST | `/api/v1/improve` | Generate variants (Haiku-speed) | Team 4 + Team 3 | P8-2 |
| POST | `/api/v1/approve` | Submit Auto/HITL decision | Team 10 | P5-4 |
| POST | `/api/v1/deploy/{run_id}` | Blue/Green ECS Fargate deploy | Team 1 + Team 10 | P10-2 |
| POST | `/api/v1/rollback` | Revert to prior ECS task ARN | Team 1 + Team 10 | P10-2 |
| GET | `/api/v1/query` | Production RAG query endpoint | Team 6 | P4-4 |
| GET | `/api/v1/experiments` | List runs and score deltas | Team 3 | P8-3 |
| GET | `/api/v1/audit-log` | Fetch immutable audit events | Team 10 | P3-4 |
| GET | `/api/v1/jobs/{job_id}` | Poll LangGraph job status | Team 4 | P6-1 |

---

## Part 7 — LangGraph Orchestration

### GraphState (Pydantic Model)

All 9 agent nodes share a single `GraphState` object. The schema is **locked in P6-1** — no fields may be added after Team 8 begins work.

```python
class GraphState(BaseModel):
    # Pipeline identity
    pipeline_id: str
    run_id: str
    organization_id: str
    x_trace_id: str

    # Document processing
    documents: list[DocumentChunk]       # PII-stripped before storage
    chunks: list[Chunk]
    embeddings: list[list[float]]

    # Retrieval
    query: str
    rewritten_query: str
    retrieved_chunks: list[Chunk]
    reranked_chunks: list[Chunk]
    compressed_context: str

    # Evaluation
    unified_score: float | None
    ragas_scores: RAGASScores | None
    adversarial_passed: bool | None
    failure_type: FailureType | None     # 5 types

    # Deployment
    deploy_eligible: bool
    ecs_task_arn: str | None
    rollback_arn: str | None

    # Control
    retry_count: int
    node_error: str | None
```

### Key LangGraph Rules

| Rule | Detail |
|------|--------|
| All nodes are `async def` | No blocking I/O in any agent node |
| All nodes are stateless | State lives in `GraphState` only — no node-level globals |
| Retries are explicit edges | No `try/except` retry loops inside nodes — retries are graph edges in `workflow.py` |
| PII stripped before checkpointing | `checkpoints` table never stores raw PII fields |
| `PostgresSaver` for checkpointing | Mid-run failures resume from last checkpoint node |
| LLM failover via explicit edges | Claude → GPT-4o → Ollama as conditional graph edges |

### 5 Failure Types (Diagnoser Agent)

| Failure Type | Trigger Condition | Improver Response |
|-------------|-------------------|--------------------|
| `Retrieval Miss` | Recall@5 < 0.50 | Increase k-value, switch chunking strategy |
| `Context Overflow` | Token count > LLM window | Reduce chunk size, increase compression |
| `Hallucination` | Faithfulness < 0.50 | Increase retrieval precision, tighten prompt |
| `Answer Incompleteness` | Coverage < threshold | Expand chunk overlap, increase context window |
| `Latency Spike` | p95 > 3000ms | Reduce k-value, switch to lighter embedding model |

---

## Part 8 — Unified Score & Deployment Gate

### Score Formula

```
Unified Score = (0.25 × Recall@5)
              + (0.35 × Quality)
              + (0.25 × Faithfulness)
              − (0.10 × Latency Penalty)
              − (0.05 × Cost Penalty)
```

### Gate Decisions

| Score | Status | Action |
|-------|--------|--------|
| >= 0.85 | Deploy Eligible | Automatic ECS promotion |
| 0.70 – 0.84 | HITL Required | Manual approval: Mahesh / Bhavesh via SendGrid + Twilio |
| < 0.70 | Hard Block | Diagnoser + Improver loop triggered |

**Faithfulness < 0.5 = hard block regardless of total score. Non-bypassable.**

### 3-Layer Evaluation Stack

| Layer | Tool | Purpose |
|-------|------|---------|
| Layer 1 | Unified Score formula | Primary deployment gate (weighted composite) |
| Layer 2 | RAGAS | Component diagnostics: Context Precision, Recall, Faithfulness, Relevancy |
| Layer 3 | Adversarial Q&A | 10 unanswerable questions — fabricated answer = hard block |

---

## Part 9 — RAG Retrieval Pipeline

### 4-Stage Retrieval Stack

```
User Query
    │
    ▼
[Query Rewriter] — corrects vague/ambiguous queries
    │
    ▼
[Dense Vector Search] — Qdrant cosine similarity (top-20)
    │
    ▼
[BM25 Hybrid Fusion] — keyword search merged with dense results
    │
    ▼
[Cross-Encoder Rerank] — Cohere Rerank API (fallback: BGE-Reranker)
    │
    ▼
[HyDE] — Hypothetical Document Embedding (optional — high-quality mode)
    │
    ▼
Top-K Chunks → Context Compressor → LLM Generation
```

### Chunking Strategies

| Strategy | Chunk Size | Use Case |
|----------|-----------|---------|
| Semantic | Variable (sentence boundary) | General documents |
| Hierarchical (Parent/Child) | 1024-token parent + 128-token child | Long-form documents (>50 pages) |
| Late Chunking | Deferred to query time | High-precision retrieval tasks |

### Non-Functional Requirements

| Metric | Target | Verification |
|--------|--------|-------------|
| Retrieval Recall@5 | >= 0.85 | P5-4 evaluation gate |
| Faithfulness | >= 0.80 (hard block < 0.50) | P5-4 evaluation gate |
| Unified Score | >= 0.85 for auto-deploy | P5-4 evaluation gate |
| API p95 latency | < 300ms (routing); < 3s (full pipeline) | P10-3 load test |
| First streamed chunk | < 200ms | P10-2 smoke test |
| Concurrent workflows | 1,000 simultaneous | P10-3 load test |
| Pipeline build time | < 5 min / 1,000 docs | P4-3 benchmark |
| Adversarial pass rate | 100% | P5-3 test suite |

---

## Part 10 — CI/CD Pipeline

### 8-Stage Gate Chain

```
[1] Lint
    ruff check + mypy (backend)
    ESLint (frontend)
        │
        ▼
[2] Unit Tests
    pytest -q (>= 80% coverage)
    Vitest (frontend)
        │
        ▼
[3] Integration Tests
    Real Qdrant + PostgreSQL + LangGraph
    (no mocking the RAG pipeline)
        │
        ▼
[4] Docker Build + ECR Push
    Multi-stage builds
    Immutable SHA tags (never "latest")
        │
        ▼
[5] ECS Staging Deploy
    Automated rolling update to staging cluster
        │
        ▼
[6] Smoke Tests
    Score check on staging
    All 14 endpoints validated
        │
        ▼
[7] Manual Gate
    Named human reviewer approval in GitHub
    (Mahesh / Bhavesh for production promotion)
        │
        ▼
[8] ECS Production Deploy
    Blue/Green weight swap via ALB
    10-minute canary window
    Auto-rollback if: error_rate > 1% OR p95 > 3s OR Score drop > 0.10
```

### Branch Model

```
feature/team-N-description    ← working branch (always from development)
        │  PR + 1 review + CI pass
    development               ← integration branch (all PRs target here)
        │  PR + tech lead review
      testing                 ← QA / staging
        │  PR + 2 reviews + manual gate
       main                   ← production only
```

**Critical rules:** NEVER push directly to `development`, `testing`, or `main`. Every PR targets `development`.

---

## Part 11 — Security & Compliance

| Control | Requirement |
|---------|-------------|
| PII Masking | Custom PII Detection & Masking Functions mandatory before any LLM call or Qdrant write |
| Secret Storage | AWS Secrets Manager for ECS — never in task definition YAML or code |
| Audit Log | PostgreSQL `audit_log` — INSERT ONLY; never UPDATE or DELETE |
| API Credentials | Never logged, never in error messages, never in LangGraph state |
| Prompt Safety | Jinja2 templates only; "Do not invent facts" constraint mandatory |
| Adversarial Gate | Fabricated answer on sealed 10-question set = hard block |
| Multi-Tenant | Every DB query must include `organization_id` scoping |
| Container Tags | Immutable SHA tags in ECS task definitions — never `latest` |
| Retry Logic | LangGraph retries are explicit graph edges — never inline `try/except` loops |
| Infrastructure | All changes via Terraform — no manual AWS console changes |

### LLM Failover Chain

```
Claude-3.5-Sonnet (primary)
    │ failure / timeout
    ▼
GPT-4o (fallback)
    │ failure / timeout
    ▼
Gemini 3.5 (last resort)
```

Failover is implemented as **explicit conditional edges** in the LangGraph workflow — not as exception handlers inside node code.

---

## Part 12 — Observability Stack

| Layer | Tool | What It Monitors |
|-------|------|-----------------|
| Distributed Tracing | AWS X-Ray + OpenTelemetry | End-to-end spans across all 9 agent nodes |
| Structured Logging | AWS CloudWatch | JSON logs with `X-Trace-ID` on every entry |
| Error Tracking | Sentry | Runtime errors — PII scrubbed before transmission |
| Metrics | CloudWatch Dashboards | Request rate, p95 latency, error rate, LangGraph node durations |
| Alerting | AWS SNS | Fires within 2 min on `error_rate > 1%` or `p95 > 3s` |
| Cost Tracking | MLflow + AWS Budgets | Per-query LLM token cost, embedding spend, AWS monthly total |
| Experiment Tracking | MLflow | Hyperparameter runs, Unified Score history, variant deltas |

`X-Trace-ID` propagation: **ALB → FastAPI → SQS → LangGraph → Qdrant write → audit_log** — every span carries the same trace ID.

---

## Part 13 — Environment Matrix

| Environment | Branch | LLM | Database | Notes |
|------------|--------|-----|----------|-------|
| `local` | any feature branch | Ollama (local) | PostgreSQL (Docker, for local dev only) | No real AWS; all via `docker compose up` |
| `dev` | `development` | Gemini API (real) | RDS dev | Synthetic data only — never real customer docs |
| `staging` | `testing` | Gemini API (real) | RDS staging | Full 8-stage CI gate + smoke tests |
| `production` | `main` | Claude → GPT-4o → Ollama | RDS Multi-AZ | ECS Fargate; immutable SHA; auto-rollback |

| Config | `local` | `dev` | `staging` | `production` |
|--------|---------|-------|-----------|--------------|
| `PII_MASKING_ENABLED` | Optional | Required | Required | Required |
| `UNIFIED_SCORE_GATE` | Disabled | >= 0.70 | >= 0.85 | >= 0.85 |
| Real customer PII | Never | Never | Never | Masked via Custom PII Functions |
| AWS Secrets Manager | `.env` only | Yes | Yes | Yes |
| ECS Fargate | Docker only | Docker only | Yes | Yes |

---

## Part 14 — 10-Phase Delivery Roadmap

| Phase | Focus | Key Teams | Status |
|-------|-------|-----------|--------|
| P1 | Monorepo root, local stack, quality baseline | 1, 10 | ✅ Complete |
| P2 | Terraform boilerplate + AWS infrastructure | 1 | ✅ Complete |
| P3 | Backend API, database, core schemas, ingestion | 1, 5, 7, 10 | 🔴 Active (critical path) |
| P4 | Vector DB, retrieval architecture, embeddings | 5, 6, 8 | ❌ Pending (blocked by P3) |
| P5 | 3-layer evaluation stack + deployment gate | 2, 10 | ❌ Pending |
| P6 | LangGraph orchestration + checkpointing | 4 | ❌ Pending |
| P7 | Next.js frontend dashboard + Configurator | 9 | 🔄 P7-1 ✅; P7-2/P7-3 pending |
| P8 | Closed-loop optimization (Diagnoser + Improver) | 3, 4 | ❌ Pending |
| P9 | Third-party integrations + webhooks | 3, 9 | ❌ Pending |
| P10 | Hardening + ECS production deployment | 1, 2, 10 | ❌ Pending |

**Active blockers:** BLK-001 (Alembic bootstrap) → BLK-002 (P3 merge) → BLK-003 (Custom PII Functions) → BLK-004 (GraphState lock) → BLK-005 (deploy gate). See `TEAM_EXECUTION_MAP.md` for full blocker details.

---

## Part 15 — Key Contacts & Governance

| Role | Name | Team |
|------|------|------|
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

### Governance Authority Chain

```
CLAUDE.md          ← Master engineering contract (highest authority)
    │
PLAN.md            ← 7-week phased roadmap + team strategy
    │
TASKS.md           ← Execution board (task IDs, owners, status, blockers)
    │
TEAM_EXECUTION_MAP.md  ← Per-team per-phase daily reference
    │
specs/             ← Deep technical implementation SoT (per component)
    │
rules/             ← 17 numbered coding rules
    │
adr/               ← Architectural Decision Records
```

### Key References

| Document | Location |
|----------|---------|
| Master governance contract | `.claude/CLAUDE.md` |
| 7-week phased roadmap | `.claude/PLAN.md` |
| Execution board | `.claude/TASKS.md` |
| Team execution map | `.claude/TEAM_EXECUTION_MAP.md` |
| 17 coding rules | `.claude/rules/coding-standards.md` |
| Agent interface contracts | `.claude/specs/agents/` |
| Setup + git guide | `mydocs/AutoRAG_Setup_Git_Guide_v2.md` |
| Team briefing | `mydocs/TEAM_BRIEFING.md` |

---

**Governance**: Read `.claude/CLAUDE.md` before any implementation.
**Support**: Contact Team 10 (Mahesh Kumar) for platform issues.
