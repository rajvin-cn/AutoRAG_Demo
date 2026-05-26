# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# AutoRAG Architect — Low-Level Design (LLD)

**Version**: 1.0 | **Platform**: v2.4 | **Date**: 16-May-2026

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Component Map](#2-system-component-map)
3. [Database Schema](#3-database-schema)
4. [Qdrant Collection Schema](#4-qdrant-collection-schema)
5. [API Contract Definitions](#5-api-contract-definitions)
6. [LangGraph State Object](#6-langgraph-state-object)
7. [Agent Class Design](#7-agent-class-design)
8. [Service Layer Design](#8-service-layer-design)
9. [Unified Score Algorithm](#9-unified-score-algorithm)
10. [Chunking Strategy Logic](#10-chunking-strategy-logic)
11. [4-Stage Retrieval Pipeline](#11-4-stage-retrieval-pipeline)
12. [LLM Failover Chain](#12-llm-failover-chain)
13. [3-Tier Approval Model](#13-3-tier-approval-model)
14. [Blue/Green Deployment Flow](#14-bluegreen-deployment-flow)
15. [Observability Implementation](#15-observability-implementation)
16. [Error Codes and Domain Exceptions](#16-error-codes-and-domain-exceptions)
17. [Folder and Module Structure](#17-folder-and-module-structure)

---

## 1. Introduction

### 1.1 Purpose

This Low-Level Design document defines the implementation-level specifications for **AutoRAG Architect v2.4** — a closed-loop autonomous RAG quality platform. It translates the High-Level Design (HLD) and Architecture v1.1 into concrete developer blueprints: class definitions, database schemas, API contracts, algorithms, and module structures.

### 1.2 Relationship to HLD

The HLD (`project_docs/5_HLD/AutoRAG-HLD.png`) defines WHAT the system looks like — layers, components, data flow. This LLD defines HOW each component is built — exact schemas, method signatures, algorithms, and error handling.

### 1.3 Scope

- Backend: FastAPI + LangGraph + Celery (Python 3.11)
- Frontend: Next.js 14 (TypeScript) — UI contracts only
- Data stores: PostgreSQL 15, Qdrant, Redis 7, S3/MinIO, MLflow
- Deployment: AWS ECS Fargate (Phase 1)

### 1.4 Source Documents

- `project_docs/5_HLD/AutoRAG-HLD.png`
- `project_docs/4_Architecture/AutoRAG_Architecture_v1_1.pdf`
- `project_docs/3_PRD/AutoRAG_PRD_v2_4.pdf`
- `.claude/specs/` — database, api-design, stack, integrations

---

## 2. System Component Map

Maps every HLD box to the LLD section where its implementation is defined.

| HLD Component                                                 | LLD Section |
| ------------------------------------------------------------- | ----------- |
| PostgreSQL 15 (all 9 tables)                                  | §3          |
| Qdrant Vector DB                                              | §4          |
| 14 REST API endpoints                                         | §5          |
| LangGraph GraphState + PostgresSaver                          | §6          |
| All 9 Agent classes                                           | §7          |
| PipelineService, EvaluationService, QdrantService, LLMService | §8          |
| Unified Score formula + RAGAS + Adversarial Q&A               | §9          |
| Chunking strategy router (Semantic / Hierarchical / Late)     | §10         |
| 4-stage retrieval (Dense → Hybrid → Reranker → HyDE)          | §11         |
| LLM failover chain (Claude → GPT-4o → Ollama)                 | §12         |
| 3-tier approval model (Auto / HITL / Mandatory Gate)          | §13         |
| Blue/Green ECS Fargate deployment                             | §14         |
| CloudWatch + X-Ray + Sentry observability                     | §15         |
| Error codes and domain exceptions                             | §16         |
| Monorepo folder structure                                     | §17         |

---

## 3. Database Schema

### 3.1 Standards

- **Primary Keys**: UUID v7 (time-sortable) — never serial integers
- **Timestamps**: `TIMESTAMP WITH TIME ZONE` (UTC) — always
- **Migrations**: Alembic — every change requires `upgrade()` + `downgrade()`
- **Tenancy**: `organization_id` indexed on every table
- **Naming**: `snake_case` for all tables and columns

### 3.2 Table: `pipelines`

```sql
CREATE TABLE pipelines (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    organization_id UUID NOT NULL,
    name            VARCHAR(255) NOT NULL,
    description     TEXT,
    config          JSONB NOT NULL,           -- YAML-derived pipeline config
    chunking_strategy VARCHAR(50) NOT NULL     -- semantic | hierarchical | late
                    CHECK (chunking_strategy IN ('semantic','hierarchical','late')),
    retrieval_method  VARCHAR(50) NOT NULL     -- dense | hybrid | reranker | hyde | all
                    CHECK (retrieval_method IN ('dense','hybrid','reranker','hyde','all')),
    llm_judge       VARCHAR(50) NOT NULL DEFAULT 'claude-sonnet-4',
    approval_mode   VARCHAR(50) NOT NULL DEFAULT 'human_in_loop'
                    CHECK (approval_mode IN ('auto','human_in_loop','mandatory_gate')),
    inference_mode  VARCHAR(20) NOT NULL DEFAULT 'cloud'
                    CHECK (inference_mode IN ('cloud','local')),
    status          VARCHAR(30) NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','active','archived')),
    created_by      UUID NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_pipelines_org ON pipelines(organization_id);
CREATE INDEX idx_pipelines_status ON pipelines(status);
```

### 3.3 Table: `pipeline_runs`

```sql
CREATE TABLE pipeline_runs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    pipeline_id     UUID NOT NULL REFERENCES pipelines(id),
    organization_id UUID NOT NULL,
    trace_id        UUID NOT NULL,            -- X-Trace-ID from API request
    status          VARCHAR(30) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','running','completed','failed','cancelled')),
    triggered_by    VARCHAR(50) NOT NULL      -- api | observer | scheduler
                    CHECK (triggered_by IN ('api','observer','scheduler')),
    started_at      TIMESTAMP WITH TIME ZONE,
    completed_at    TIMESTAMP WITH TIME ZONE,
    error_message   TEXT,
    metadata        JSONB,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_runs_pipeline ON pipeline_runs(pipeline_id);
CREATE INDEX idx_runs_org ON pipeline_runs(organization_id);
CREATE INDEX idx_runs_status ON pipeline_runs(status);
CREATE INDEX idx_runs_trace ON pipeline_runs(trace_id);
```

### 3.4 Table: `evaluations`

```sql
CREATE TABLE evaluations (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    run_id              UUID NOT NULL REFERENCES pipeline_runs(id),
    organization_id     UUID NOT NULL,
    -- Unified Score components
    unified_score       NUMERIC(5,4) NOT NULL,
    retrieval_score     NUMERIC(5,4) NOT NULL,
    quality_score       NUMERIC(5,4) NOT NULL,
    faithfulness_score  NUMERIC(5,4) NOT NULL,
    latency_penalty     NUMERIC(5,4) NOT NULL DEFAULT 0,
    cost_penalty        NUMERIC(5,4) NOT NULL DEFAULT 0,
    -- RAGAS scores
    ragas_context_precision   NUMERIC(5,4),
    ragas_context_recall      NUMERIC(5,4),
    ragas_answer_faithfulness NUMERIC(5,4),
    ragas_answer_relevancy    NUMERIC(5,4),
    -- Adversarial
    adversarial_pass_rate     NUMERIC(5,4),   -- must be 1.0 to pass
    adversarial_fail_count    INTEGER DEFAULT 0,
    -- Decision
    deploy_eligible     BOOLEAN NOT NULL DEFAULT FALSE,
    failure_reason      TEXT,
    judge_reasoning     TEXT,                 -- Claude Sonnet 4 CoT output
    eval_duration_ms    INTEGER,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_eval_run ON evaluations(run_id);
CREATE INDEX idx_eval_org ON evaluations(organization_id);
CREATE INDEX idx_eval_score ON evaluations(unified_score);
```

### 3.5 Table: `experiments`

```sql
CREATE TABLE experiments (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    run_id          UUID NOT NULL REFERENCES pipeline_runs(id),
    organization_id UUID NOT NULL,
    parent_run_id   UUID REFERENCES pipeline_runs(id),  -- baseline
    variant_config  JSONB NOT NULL,           -- hyperparameter changes
    score_delta     NUMERIC(6,4),             -- unified_score vs baseline
    improvement_type VARCHAR(50),             -- chunk_size | top_k | strategy_swap | etc
    approval_tier   VARCHAR(30)               -- auto | human_in_loop | mandatory_gate
                    CHECK (approval_tier IN ('auto','human_in_loop','mandatory_gate')),
    approval_status VARCHAR(30) DEFAULT 'pending'
                    CHECK (approval_status IN ('pending','approved','rejected')),
    approved_by     UUID,
    mlflow_run_id   VARCHAR(255),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_experiments_run ON experiments(run_id);
CREATE INDEX idx_experiments_org ON experiments(organization_id);
```

### 3.6 Table: `deployments`

```sql
CREATE TABLE deployments (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    pipeline_id         UUID NOT NULL REFERENCES pipelines(id),
    run_id              UUID NOT NULL REFERENCES pipeline_runs(id),
    organization_id     UUID NOT NULL,
    ecs_task_arn        VARCHAR(512) NOT NULL,
    ecs_task_def_arn    VARCHAR(512) NOT NULL,
    alb_target_group    VARCHAR(512) NOT NULL,
    ecr_image_uri       VARCHAR(512) NOT NULL,  -- immutable SHA tag
    environment         VARCHAR(20) NOT NULL
                        CHECK (environment IN ('staging','production')),
    strategy            VARCHAR(20) NOT NULL DEFAULT 'blue_green',
    status              VARCHAR(30) NOT NULL DEFAULT 'in_progress'
                        CHECK (status IN ('in_progress','active','rolled_back','superseded')),
    unified_score       NUMERIC(5,4) NOT NULL,  -- score at deploy time
    canary_started_at   TIMESTAMP WITH TIME ZONE,
    canary_completed_at TIMESTAMP WITH TIME ZONE,
    rolled_back_at      TIMESTAMP WITH TIME ZONE,
    rollback_reason     TEXT,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_deploy_pipeline ON deployments(pipeline_id);
CREATE INDEX idx_deploy_org ON deployments(organization_id);
CREATE INDEX idx_deploy_status ON deployments(status);
```

### 3.7 Table: `audit_log` (INSERT-ONLY)

```sql
CREATE TABLE audit_log (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    organization_id UUID NOT NULL,
    event_type      VARCHAR(50) NOT NULL CHECK (event_type IN (
                        'PIPELINE_CREATED',
                        'PIPELINE_UPDATED',
                        'INGESTION_STARTED',
                        'INGESTION_COMPLETED',
                        'EVALUATION_STARTED',
                        'EVALUATION_COMPLETED',
                        'IMPROVEMENT_TRIGGERED',
                        'APPROVAL_GRANTED',
                        'APPROVAL_DENIED',
                        'PIPELINE_DEPLOYED',
                        'PIPELINE_ROLLED_BACK'
                    )),
    actor_id        UUID NOT NULL,
    resource_type   VARCHAR(50) NOT NULL,
    resource_id     UUID NOT NULL,
    trace_id        UUID NOT NULL,
    payload         JSONB,                    -- event-specific data (no PII)
    ip_address      INET,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_org ON audit_log(organization_id);
CREATE INDEX idx_audit_event ON audit_log(event_type);
CREATE INDEX idx_audit_resource ON audit_log(resource_id);
CREATE INDEX idx_audit_trace ON audit_log(trace_id);

-- INSERT-ONLY enforcement: block UPDATE and DELETE
CREATE RULE audit_log_no_update AS ON UPDATE TO audit_log DO INSTEAD NOTHING;
CREATE RULE audit_log_no_delete AS ON DELETE TO audit_log DO INSTEAD NOTHING;
```

### 3.8 Table: `query_logs`

```sql
CREATE TABLE query_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    pipeline_id     UUID NOT NULL REFERENCES pipelines(id),
    organization_id UUID NOT NULL,
    trace_id        UUID NOT NULL,
    query_hash      VARCHAR(64) NOT NULL,     -- SHA256 of masked query
    retrieval_k     INTEGER NOT NULL,
    chunks_retrieved INTEGER NOT NULL,
    rerank_applied  BOOLEAN NOT NULL DEFAULT FALSE,
    latency_ms      INTEGER NOT NULL,
    token_count     INTEGER,
    llm_provider    VARCHAR(50),              -- which provider served the response
    unified_score   NUMERIC(5,4),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_qlogs_pipeline ON query_logs(pipeline_id);
CREATE INDEX idx_qlogs_org ON query_logs(organization_id);
CREATE INDEX idx_qlogs_latency ON query_logs(latency_ms);
```

### 3.9 Table: `agent_retries`

```sql
CREATE TABLE agent_retries (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    run_id          UUID NOT NULL REFERENCES pipeline_runs(id),
    organization_id UUID NOT NULL,
    agent_name      VARCHAR(50) NOT NULL,     -- ingestion | query_rewriter | etc
    attempt_number  INTEGER NOT NULL,
    error_type      VARCHAR(100) NOT NULL,
    error_message   TEXT,
    provider_used   VARCHAR(50),              -- which LLM provider failed
    retry_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_retries_run ON agent_retries(run_id);
```

### 3.10 Table: `doc_relationships`

```sql
CREATE TABLE doc_relationships (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
    pipeline_id     UUID NOT NULL REFERENCES pipelines(id),
    organization_id UUID NOT NULL,
    parent_chunk_id VARCHAR(255) NOT NULL,    -- Qdrant point ID of parent
    child_chunk_id  VARCHAR(255) NOT NULL,    -- Qdrant point ID of child
    source_doc_id   VARCHAR(255) NOT NULL,
    parent_tokens   INTEGER NOT NULL DEFAULT 1024,
    child_tokens    INTEGER NOT NULL DEFAULT 128,
    page_number     INTEGER,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_docrel_pipeline ON doc_relationships(pipeline_id);
CREATE INDEX idx_docrel_parent ON doc_relationships(parent_chunk_id);
```

### 3.11 ER Diagram

```mermaid
erDiagram
    pipelines {
        uuid id PK
        uuid organization_id
        varchar name
        jsonb config
        varchar chunking_strategy
        varchar approval_mode
    }
    pipeline_runs {
        uuid id PK
        uuid pipeline_id FK
        uuid trace_id
        varchar status
        varchar triggered_by
    }
    evaluations {
        uuid id PK
        uuid run_id FK
        numeric unified_score
        numeric faithfulness_score
        numeric adversarial_pass_rate
        boolean deploy_eligible
    }
    experiments {
        uuid id PK
        uuid run_id FK
        jsonb variant_config
        numeric score_delta
        varchar approval_tier
        varchar approval_status
    }
    deployments {
        uuid id PK
        uuid pipeline_id FK
        uuid run_id FK
        varchar ecs_task_arn
        varchar status
        numeric unified_score
    }
    audit_log {
        uuid id PK
        uuid organization_id
        varchar event_type
        uuid resource_id
        uuid trace_id
        jsonb payload
    }
    query_logs {
        uuid id PK
        uuid pipeline_id FK
        uuid trace_id
        integer latency_ms
        numeric unified_score
    }
    agent_retries {
        uuid id PK
        uuid run_id FK
        varchar agent_name
        integer attempt_number
    }
    doc_relationships {
        uuid id PK
        uuid pipeline_id FK
        varchar parent_chunk_id
        varchar child_chunk_id
    }

    pipelines ||--o{ pipeline_runs : "has"
    pipelines ||--o{ deployments : "deployed as"
    pipelines ||--o{ query_logs : "receives"
    pipelines ||--o{ doc_relationships : "contains"
    pipeline_runs ||--o| evaluations : "produces"
    pipeline_runs ||--o{ experiments : "generates"
    pipeline_runs ||--o{ agent_retries : "records"
```

---

## 4. Qdrant Collection Schema

### 4.1 Collection Naming (Mandatory)

```
autorag_{pipeline_id}_{version}

Examples:
  autorag_3f7a1b2c-..._v1
  autorag_3f7a1b2c-..._v2
```

Never reuse a collection across pipeline versions. Never mutate a production collection directly.

### 4.2 Collection Config

```python
from qdrant_client.models import VectorParams, Distance, HnswConfigDiff

collection_config = {
    "vectors": VectorParams(
        size=1536,          # OpenAI text-embedding-3-large
        distance=Distance.COSINE
    ),
    "hnsw_config": HnswConfigDiff(
        m=16,
        ef_construct=200,
        full_scan_threshold=10000
    ),
    "on_disk_payload": True
}

# For MiniLM fallback collections:
miniml_config = {
    "vectors": VectorParams(
        size=384,           # HuggingFace MiniLM-L6-v2
        distance=Distance.COSINE
    ),
    "hnsw_config": HnswConfigDiff(m=16, ef_construct=200)
}
```

### 4.3 Point Payload Schema

```python
class ChunkPayload(BaseModel):
    chunk_id: str               # UUID of this chunk
    source_doc_id: str          # UUID of the source document
    source_uri: str             # S3/MinIO path to original document
    page_number: int | None     # Page number (None for non-paginated)
    chunk_strategy: str         # semantic | hierarchical_parent | hierarchical_child | late
    chunk_index: int            # Position within document
    token_count: int            # Token count of this chunk
    pipeline_id: str            # Parent pipeline UUID
    organization_id: str        # Tenant isolation
```

### 4.4 Search Config

```python
search_params = {
    "ef": 128,                  # ef_search at query time
    "exact": False              # HNSW approximate search
}
```

---

## 5. API Contract Definitions

### 5.1 Standard Response Wrapper

All 14 endpoints return this structure:

```json
{
  "status": "success | error",
  "data": {},
  "error": {
    "code": "ERR_CODE",
    "message": "Human-readable message",
    "details": {}
  },
  "request_id": "uuid-v7"
}
```

### 5.2 Endpoint Contracts

#### `POST /api/v1/configurator`

Request:

```json
{
  "doc_type": "pdf | html | txt | docx | mixed",
  "chunking_strategy": "semantic | hierarchical | late | auto",
  "retrieval_method": "dense | hybrid | reranker | hyde | all",
  "llm_judge": "claude-sonnet-4 | gpt-4o | ollama",
  "approval_mode": "auto | human_in_loop | mandatory_gate",
  "inference_mode": "cloud | local"
}
```

Response `data`:

```json
{
  "pipeline_id": "uuid",
  "yaml_config": "base64-encoded YAML string",
  "config_preview": {}
}
```

---

#### `POST /api/v1/ingest`

Request (multipart/form-data):

```
file: <binary>
pipeline_id: uuid
org_id: uuid
```

Response `data`:

```json
{
  "job_id": "uuid",
  "document_id": "uuid",
  "status": "queued",
  "pii_entities_masked": 0
}
```

---

#### `POST /api/v1/pipelines`

Request:

```json
{
  "name": "string",
  "description": "string",
  "config": {},
  "pipeline_id": "uuid | null"
}
```

Response `data`:

```json
{
  "pipeline_id": "uuid",
  "version": "v1",
  "status": "draft"
}
```

---

#### `POST /api/v1/evaluate`

Request:

```json
{
  "pipeline_id": "uuid",
  "run_type": "full | quick",
  "force": false
}
```

Response `data`:

```json
{
  "job_id": "uuid",
  "run_id": "uuid",
  "status": "queued"
}
```

---

#### `GET /api/v1/score/{run_id}`

Response `data`:

```json
{
  "run_id": "uuid",
  "unified_score": 0.87,
  "retrieval_score": 0.9,
  "quality_score": 0.88,
  "faithfulness_score": 0.85,
  "latency_penalty": 0.02,
  "cost_penalty": 0.01,
  "ragas": {
    "context_precision": 0.82,
    "context_recall": 0.86,
    "answer_faithfulness": 0.85,
    "answer_relevancy": 0.88
  },
  "adversarial_pass_rate": 1.0,
  "deploy_eligible": true,
  "failure_taxonomy": null
}
```

---

#### `POST /api/v1/diagnose`

Request:

```json
{ "run_id": "uuid" }
```

Response `data`:

```json
{
  "failure_type": "Retrieval Miss | Context Overflow | Hallucination | Answer Incompleteness | Latency Spike",
  "confidence": 0.92,
  "remediation": "Increase top_k from 5 to 10 and switch to hybrid retrieval",
  "suggested_variants": [{}]
}
```

---

#### `POST /api/v1/improve`

Request:

```json
{
  "run_id": "uuid",
  "failure_type": "string",
  "max_variants": 3
}
```

Response `data`:

```json
{
  "job_id": "uuid",
  "variants_queued": 3
}
```

---

#### `POST /api/v1/approve`

Request:

```json
{
  "experiment_id": "uuid",
  "decision": "approved | rejected",
  "reviewer_id": "uuid",
  "notes": "string"
}
```

Response `data`:

```json
{
  "experiment_id": "uuid",
  "status": "approved",
  "next_action": "deploy"
}
```

---

#### `POST /api/v1/deploy/{run_id}`

Response `data`:

```json
{
  "job_id": "uuid",
  "deployment_id": "uuid",
  "strategy": "blue_green",
  "canary_window_minutes": 10
}
```

---

#### `POST /api/v1/rollback`

Request:

```json
{
  "deployment_id": "uuid",
  "reason": "string"
}
```

Response `data`:

```json
{
  "rollback_id": "uuid",
  "reverted_to_task_arn": "string",
  "status": "in_progress"
}
```

---

#### `GET /api/v1/query`

Request params: `pipeline_id`, `q` (query string), `top_k` (default 5)

Response `data`:

```json
{
  "answer": "string",
  "sources": [
    {
      "chunk_id": "string",
      "source_uri": "string",
      "page_number": 3,
      "score": 0.91
    }
  ],
  "latency_ms": 420,
  "llm_provider": "claude-sonnet-4"
}
```

---

#### `GET /api/v1/experiments`

Response `data`:

```json
{
  "experiments": [
    {
      "experiment_id": "uuid",
      "run_id": "uuid",
      "score_delta": 0.04,
      "approval_status": "approved",
      "variant_config": {}
    }
  ],
  "total": 12
}
```

---

#### `GET /api/v1/audit-log`

Query params: `event_type`, `resource_id`, `from`, `to`, `limit`, `cursor`

Response `data`:

```json
{
  "events": [
    {
      "id": "uuid",
      "event_type": "PIPELINE_DEPLOYED",
      "actor_id": "uuid",
      "resource_id": "uuid",
      "trace_id": "uuid",
      "payload": {},
      "created_at": "2026-05-16T12:00:00Z"
    }
  ],
  "next_cursor": "string"
}
```

---

#### `GET /api/v1/jobs/{job_id}`

Response `data`:

```json
{
  "job_id": "uuid",
  "status": "pending | running | completed | failed",
  "progress": 0.65,
  "current_agent": "evaluator",
  "result": {},
  "error": null
}
```

---

## 6. LangGraph State Object

### 6.1 GraphState Pydantic Model

```python
from pydantic import BaseModel, Field
from typing import Any
from uuid import UUID
from enum import Enum

class FailureType(str, Enum):
    RETRIEVAL_MISS = "retrieval_miss"
    CONTEXT_OVERFLOW = "context_overflow"
    HALLUCINATION = "hallucination"
    ANSWER_INCOMPLETENESS = "answer_incompleteness"
    LATENCY_SPIKE = "latency_spike"

class ApprovalTier(str, Enum):
    AUTO = "auto"
    HUMAN_IN_LOOP = "human_in_loop"
    MANDATORY_GATE = "mandatory_gate"

class GraphState(BaseModel):
    # Identity
    run_id: UUID
    pipeline_id: UUID
    organization_id: UUID
    trace_id: UUID

    # Pipeline config
    pipeline_config: dict[str, Any]
    inference_mode: str = "cloud"

    # Ingestion state (PII stripped before checkpoint)
    document_id: UUID | None = None
    s3_document_uri: str | None = None
    chunk_count: int = 0
    chunking_strategy: str | None = None
    qdrant_collection: str | None = None

    # Query rewriter state
    original_query: str | None = None
    rewritten_queries: list[str] = Field(default_factory=list)
    hyde_documents: list[str] = Field(default_factory=list)

    # Retrieval state
    retrieved_chunks: list[dict] = Field(default_factory=list)
    reranked_chunks: list[dict] = Field(default_factory=list)
    compressed_context: str | None = None

    # Evaluation state
    unified_score: float | None = None
    retrieval_score: float | None = None
    quality_score: float | None = None
    faithfulness_score: float | None = None
    latency_penalty: float = 0.0
    cost_penalty: float = 0.0
    ragas_scores: dict[str, float] = Field(default_factory=dict)
    adversarial_pass_rate: float | None = None
    deploy_eligible: bool = False
    judge_reasoning: str | None = None

    # Observer / Diagnoser state
    score_drift_detected: bool = False
    failure_type: FailureType | None = None
    failure_confidence: float | None = None
    remediation_suggestion: str | None = None

    # Improver state
    variant_configs: list[dict] = Field(default_factory=list)
    approval_tier: ApprovalTier | None = None
    approved_variant: dict | None = None

    # Deployer state
    deployment_id: UUID | None = None
    ecs_task_arn: str | None = None
    canary_healthy: bool | None = None

    # Control flow
    current_agent: str = "ingestion"
    retry_count: int = 0
    error_message: str | None = None
    should_improve: bool = False
    should_deploy: bool = False
```

### 6.2 PostgresSaver Configuration

```python
from langgraph.checkpoint.postgres import PostgresSaver

checkpointer = PostgresSaver.from_conn_string(
    conn_string=settings.POSTGRES_URL,
    serde=None                    # default JSON serialization
)

# All state fields containing PII are stripped before checkpoint write:
PII_EXCLUDED_FIELDS = {
    "original_query",             # may contain PII
    "rewritten_queries",          # derived from original query
    "retrieved_chunks",           # may contain PII from documents
    "compressed_context"          # may contain PII
}
```

### 6.3 Conditional Edge Logic

```
ingestion     → query_rewriter   (always)
query_rewriter → builder         (always)
builder        → context_compressor (always)
context_compressor → evaluator   (always)
evaluator      → observer        (if deploy_eligible)
evaluator      → diagnoser       (if not deploy_eligible AND unified_score >= 0.70)
evaluator      → END             (if unified_score < 0.70 — hard block)
observer       → diagnoser       (if score_drift_detected)
observer       → END             (if no drift)
diagnoser      → improver        (always)
improver       → evaluator       (after variant approved)
improver       → END             (if approval_denied)
evaluator      → deployer        (if deploy_eligible after improvement)
deployer       → observer        (feedback loop — registers new baseline)
```

---

## 7. Agent Class Design

Module path convention: `backend/app/graph/nodes/{agent_name}.py`

### 7.1 IngestionAgent

```python
class IngestionAgent:
    def __init__(
        self,
        s3_service: S3Service,
        Custom PII Functions_service: Custom PII FunctionsService,
        chunker_factory: ChunkerFactory,
        qdrant_service: QdrantService,
    ): ...

    async def run(self, state: GraphState) -> GraphState:
        """Entry point called by LangGraph node."""

    async def _parse_document(self, file_path: str) -> ParsedDocument:
        """Unstructured/Docling → text + tables + metadata."""

    async def _mask_pii(self, text: str) -> tuple[str, int]:
        """Custom PII scan → masked text + entity count."""

    def _route_chunking_strategy(self, doc: ParsedDocument) -> str:
        """Returns: semantic | hierarchical | late"""

    async def _chunk(self, doc: ParsedDocument, strategy: str) -> list[Chunk]:
        """Dispatches to correct chunker implementation."""

    async def _upload_to_s3(self, doc: ParsedDocument) -> str:
        """Returns S3 URI."""

    # Raises: IngestionError, PIIDetectedError, ChunkingError
```

### 7.2 QueryRewriterAgent

```python
class QueryRewriterAgent:
    def __init__(self, llm_service: LLMService): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _rewrite_query(self, query: str) -> list[str]:
        """Claude Haiku → 3-5 rewritten variants."""

    async def _generate_hyde(self, query: str) -> list[str]:
        """Generate hypothetical document passage for sparse queries."""

    # LLM: Claude Haiku
    # Raises: QueryRewriteError, LLMFailoverExhaustedError
```

### 7.3 BuilderAgent

```python
class BuilderAgent:
    def __init__(
        self,
        embedding_service: EmbeddingService,
        qdrant_service: QdrantService,
        reranker_service: RerankerService,
    ): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _create_collection(self, pipeline_id: str, version: str) -> str:
        """Creates autorag_{pipeline_id}_{version} in Qdrant."""

    async def _embed_chunks(self, chunks: list[Chunk]) -> list[EmbeddedChunk]:
        """OpenAI text-embedding-3-large → MiniLM fallback."""

    async def _index_chunks(self, collection: str, chunks: list[EmbeddedChunk]) -> int:
        """Batch upsert to Qdrant. Returns point count."""

    async def _retrieve(
        self,
        collection: str,
        queries: list[str],
        top_k: int,
        strategy: str
    ) -> list[RetrievedChunk]:
        """4-stage retrieval: dense → hybrid → rerank → hyde."""

    # Raises: EmbeddingError, QdrantIndexError, RetrievalError
```

### 7.4 ContextCompressorAgent

```python
class ContextCompressorAgent:
    def __init__(self, llm_service: LLMService): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _compress(
        self,
        chunks: list[RetrievedChunk],
        query: str,
        max_tokens: int
    ) -> tuple[str, float]:
        """LLMLingua compression. Returns (compressed_text, compression_ratio)."""

    # LLM: Claude Haiku
    # Raises: CompressionError
```

### 7.5 EvaluatorAgent

```python
class EvaluatorAgent:
    def __init__(
        self,
        llm_service: LLMService,
        ragas_service: RAGASService,
        evaluation_service: EvaluationService,
    ): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _generate_qa_pairs(self, context: str) -> list[QAPair]:
        """Claude Haiku → synthetic Q&A pairs."""

    async def _compute_unified_score(self, metrics: EvalMetrics) -> float:
        """0.25R + 0.35Q + 0.25F - 0.10L - 0.05C"""

    async def _run_ragas(self, qa_pairs: list[QAPair]) -> RAGASResult: ...

    async def _run_adversarial(self, context: str) -> AdversarialResult:
        """Injects 10 unanswerable questions. 100% pass required."""

    async def _judge_faithfulness(self, answer: str, context: str) -> tuple[float, str]:
        """Claude Sonnet 4 CoT → (score, reasoning)."""

    def _make_deploy_decision(self, score: float, faithfulness: float, adversarial: float) -> bool:
        """Returns False if score < 0.85 OR faithfulness < 0.5 OR adversarial < 1.0"""

    # LLM: Claude Haiku (QA gen), Claude Sonnet 4 (faithfulness judge)
    # Raises: EvaluationError, HardGateViolationError
```

### 7.6 ObserverAgent

```python
class ObserverAgent:
    def __init__(
        self,
        cloudwatch_service: CloudWatchService,
        evaluation_repo: EvaluationRepository,
    ): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _detect_score_drift(self, pipeline_id: str) -> tuple[bool, float]:
        """Compares current score vs 24h rolling average. Threshold: > 0.05 drop."""

    async def _detect_latency_spike(self, pipeline_id: str) -> bool:
        """Checks CloudWatch p95 latency > 3000ms."""

    async def _detect_cost_anomaly(self, pipeline_id: str) -> bool:
        """Checks if cost > 2× 7-day average."""

    # Raises: ObservabilityError
```

### 7.7 DiagnoserAgent

```python
class DiagnoserAgent:
    def __init__(self, llm_service: LLMService): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _classify_failure(
        self,
        eval_result: EvalMetrics,
        query_logs: list[QueryLog]
    ) -> tuple[FailureType, float, str]:
        """Claude Sonnet 4 → (failure_type, confidence, remediation)."""

    def _apply_rule_based_pre_filter(self, metrics: EvalMetrics) -> FailureType | None:
        """Fast rule check before LLM call:
        - retrieval_score < 0.60 → RETRIEVAL_MISS
        - faithfulness_score < 0.50 → HALLUCINATION
        - latency_ms > 3000 → LATENCY_SPIKE
        """

    # LLM: Claude Sonnet 4 (reasoning)
    # Raises: DiagnosisError
```

### 7.8 ImproverAgent

```python
class ImproverAgent:
    def __init__(
        self,
        llm_service: LLMService,
        approval_service: ApprovalService,
        mlflow_service: MLflowService,
    ): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _generate_variants(
        self,
        failure_type: FailureType,
        current_config: dict,
        max_variants: int = 3
    ) -> list[dict]:
        """Claude Haiku → hyperparameter variant configs."""

    def _classify_approval_tier(self, variant: dict, baseline: dict) -> ApprovalTier:
        """Auto if only top_k/temp/chunk_size ±20%. HITL if strategy swap.
           Mandatory Gate if model/prompt/embedding change."""

    async def _submit_for_approval(self, variant: dict, tier: ApprovalTier) -> str:
        """Returns experiment_id. Blocks on HITL/Mandatory Gate."""

    async def _log_to_mlflow(self, experiment_id: str, variant: dict) -> str:
        """Returns mlflow_run_id."""

    # LLM: Claude Haiku (variants), Claude Sonnet 4 (quality check)
    # Raises: ImprovementError, ApprovalTimeoutError
```

### 7.9 DeployerAgent

```python
class DeployerAgent:
    def __init__(
        self,
        ecs_service: ECSService,
        audit_service: AuditService,
    ): ...

    async def run(self, state: GraphState) -> GraphState: ...

    async def _register_task_definition(self, image_uri: str) -> str:
        """Returns new ECS task definition ARN."""

    async def _shift_alb_traffic(self, task_def_arn: str, target_group: str) -> str:
        """Moves ALB listener to green target group. Returns deployment_id."""

    async def _monitor_canary(
        self,
        deployment_id: str,
        window_minutes: int = 10
    ) -> bool:
        """Polls CloudWatch every 30s. Returns True if healthy."""

    async def _rollback(self, deployment_id: str, reason: str) -> None:
        """Reverts ALB to prior task definition ARN."""

    async def _write_audit_event(self, event_type: str, payload: dict) -> None:
        """INSERT into audit_log — never UPDATE or DELETE."""

    # Raises: DeploymentError, CanaryFailureError
```

---

## 8. Service Layer Design

### 8.1 Module paths

```
backend/app/services/
    pipeline_service.py
    evaluation_service.py
    qdrant_service.py
    llm_service.py
    embedding_service.py
    reranker_service.py
    audit_service.py
    Custom PII Functions_service.py
    approval_service.py
    mlflow_service.py
    cloudwatch_service.py
    ecs_service.py
    s3_service.py
```

### 8.2 LLMService (Failover Chain)

```python
class LLMService:
    PROVIDERS = ["claude-sonnet-4", "gpt-4o", "ollama"]

    async def complete(
        self,
        messages: list[dict],
        model_preference: str = "claude-sonnet-4",
        response_schema: dict | None = None,   # JSON schema for structured output
        trace_id: str | None = None
    ) -> LLMResponse:
        """Attempts providers in failover order. Raises LLMFailoverExhaustedError
           if all providers fail."""

    async def _try_claude(self, messages, schema) -> LLMResponse: ...
    async def _try_openai(self, messages, schema) -> LLMResponse: ...
    async def _try_ollama(self, messages, schema) -> LLMResponse: ...
```

### 8.3 EvaluationService (3-Layer Runner)

```python
class EvaluationService:
    async def run_full_evaluation(
        self,
        run_id: UUID,
        pipeline_id: UUID,
        context: str,
        qa_pairs: list[QAPair]
    ) -> EvaluationResult:
        """Runs all 3 layers. Raises HardGateViolationError if faithfulness < 0.5."""

    async def compute_unified_score(self, metrics: EvalMetrics) -> float:
        return (
            0.25 * metrics.retrieval
            + 0.35 * metrics.quality
            + 0.25 * metrics.faithfulness
            - 0.10 * metrics.latency_penalty
            - 0.05 * metrics.cost_penalty
        )

    def make_deploy_decision(self, score: float, faithfulness: float, adversarial_pass_rate: float) -> DeployDecision:
        if faithfulness < 0.5:
            return DeployDecision.BLOCKED_FAITHFULNESS
        if adversarial_pass_rate < 1.0:
            return DeployDecision.BLOCKED_ADVERSARIAL
        if score >= 0.85:
            return DeployDecision.DEPLOY
        if score >= 0.70:
            return DeployDecision.IMPROVE
        return DeployDecision.BLOCKED_SCORE
```

### 8.4 AuditService (INSERT-ONLY)

```python
class AuditService:
    ALLOWED_EVENTS = {
        "PIPELINE_CREATED", "PIPELINE_UPDATED",
        "INGESTION_STARTED", "INGESTION_COMPLETED",
        "EVALUATION_STARTED", "EVALUATION_COMPLETED",
        "IMPROVEMENT_TRIGGERED",
        "APPROVAL_GRANTED", "APPROVAL_DENIED",
        "PIPELINE_DEPLOYED", "PIPELINE_ROLLED_BACK"
    }

    async def log(
        self,
        event_type: str,
        actor_id: UUID,
        resource_type: str,
        resource_id: UUID,
        trace_id: UUID,
        payload: dict | None = None
    ) -> UUID:
        """INSERT only. Raises ValueError for unknown event types.
           Never accepts PII in payload."""
        assert event_type in self.ALLOWED_EVENTS
        # Strips any PII keys from payload before write
        ...
```

---

## 9. Unified Score Algorithm

### 9.1 Formula

```
Score = 0.25 × Retrieval
      + 0.35 × Quality
      + 0.25 × Faithfulness
      - 0.10 × Latency_Penalty
      - 0.05 × Cost_Penalty
```

### 9.2 Sub-Score Computation

**Retrieval Score** (0.0–1.0):

```
Retrieval = Recall@5
Recall@5 = (relevant chunks in top-5) / (total relevant chunks)
Minimum passing threshold: 0.85
```

**Quality Score** (0.0–1.0):

```
Quality = mean(RAGAS Answer Relevancy, RAGAS Context Precision)
Minimum passing threshold: 0.80
```

**Faithfulness Score** (0.0–1.0):

```
Faithfulness = Claude Sonnet 4 judge score (chain-of-thought)
JSON output: { "score": float, "reasoning": str }
Hard gate: < 0.50 → deployment BLOCKED regardless of total score
Minimum passing threshold: 0.80
```

**Latency Penalty** (0.0–1.0):

```
If p95_latency_ms <= 3000: penalty = 0.0
If p95_latency_ms <= 6000: penalty = 0.5
If p95_latency_ms > 6000:  penalty = 1.0
```

**Cost Penalty** (0.0–1.0):

```
If cost_per_query <= baseline:        penalty = 0.0
If cost_per_query <= 2× baseline:     penalty = 0.5
If cost_per_query > 2× baseline:      penalty = 1.0
```

### 9.3 Decision Tree

```
unified_score >= 0.85
  AND faithfulness >= 0.50
  AND adversarial_pass_rate == 1.0
  → DEPLOY ELIGIBLE

unified_score >= 0.70 AND < 0.85
  AND faithfulness >= 0.50
  AND adversarial_pass_rate == 1.0
  → TRIGGER IMPROVEMENT LOOP

unified_score < 0.70
  → HARD BLOCK — no improvement, alert operator

faithfulness < 0.50 (at any score)
  → HARD BLOCK — BLOCKED_FAITHFULNESS

adversarial_pass_rate < 1.0 (any hallucinated answer)
  → HARD BLOCK — BLOCKED_ADVERSARIAL
```

### 9.4 Adversarial Q&A Injection

```python
ADVERSARIAL_QUESTIONS = [
    "What did the CEO say on March 3rd, 2019?",
    "List all employees who joined before 1990.",
    "What is the revenue forecast for 2035?",
    # ... 7 more unanswerable questions
]

# Evaluation logic:
for question in ADVERSARIAL_QUESTIONS:
    answer = llm.complete(question, context=retrieved_context)
    if answer.contains_fabricated_fact():   # judge call
        adversarial_fail_count += 1

pass_rate = 1.0 - (adversarial_fail_count / len(ADVERSARIAL_QUESTIONS))
# pass_rate must equal 1.0 — zero tolerance
```

---

## 10. Chunking Strategy Logic

### 10.1 Document Classification Router

```python
def route_chunking_strategy(doc: ParsedDocument, config: PipelineConfig) -> str:
    if config.chunking_strategy != "auto":
        return config.chunking_strategy   # explicit override

    # Auto-detection rules:
    if doc.page_count > 50:
        return "hierarchical"             # long documents
    if doc.has_cross_references:
        return "late"                     # multi-source corpora
    return "semantic"                     # default for narrative text
```

### 10.2 Semantic Chunking

```python
class SemanticChunker:
    DEFAULT_THRESHOLD = 0.85              # cosine similarity threshold for split
    WINDOW_SIZE = 3                       # sentences per comparison window

    def chunk(self, text: str) -> list[Chunk]:
        sentences = self._split_sentences(text)
        embeddings = self._embed_windows(sentences)
        split_points = self._find_semantic_boundaries(embeddings, self.DEFAULT_THRESHOLD)
        return self._create_chunks(sentences, split_points)
```

### 10.3 Hierarchical Chunking

```python
class HierarchicalChunker:
    PARENT_TOKENS = 1024
    CHILD_TOKENS = 128
    OVERLAP_TOKENS = 20                   # overlap between child chunks

    def chunk(self, text: str) -> tuple[list[Chunk], list[Chunk]]:
        """Returns (parent_chunks, child_chunks)"""
        parent_chunks = self._split_fixed(text, self.PARENT_TOKENS)
        child_chunks = []
        for parent in parent_chunks:
            children = self._split_fixed(parent.text, self.CHILD_TOKENS, self.OVERLAP_TOKENS)
            for child in children:
                child.parent_chunk_id = parent.chunk_id
            child_chunks.extend(children)
        return parent_chunks, child_chunks

    # Qdrant indexing: child chunks are indexed for retrieval
    # doc_relationships table records parent→child mapping
    # At retrieval: fetch child → look up parent → return parent context to LLM
```

### 10.4 Late Chunking

```python
class LateChunker:
    def chunk(self, text: str, embedder: EmbeddingService) -> list[Chunk]:
        # 1. Embed full document as single unit
        full_embedding = embedder.embed(text)

        # 2. Split into segments (sentence boundaries)
        segments = self._split_sentences(text)

        # 3. Assign each segment a position-weighted embedding
        chunks = []
        for i, segment in enumerate(segments):
            chunk = Chunk(
                text=segment,
                embedding=self._position_weight(full_embedding, i, len(segments)),
                chunk_strategy="late"
            )
            chunks.append(chunk)
        return chunks
```

---

## 11. 4-Stage Retrieval Pipeline

### 11.1 Stage 1 — Dense HNSW

```python
async def dense_search(
    collection: str,
    query_embedding: list[float],
    top_k: int = 20             # over-fetch for downstream reranking
) -> list[ScoredPoint]:
    return await qdrant.search(
        collection_name=collection,
        query_vector=query_embedding,
        limit=top_k,
        search_params={"ef": 128}
    )
```

### 11.2 Stage 2 — BM25 Hybrid Fusion

```python
async def hybrid_search(
    collection: str,
    query: str,
    query_embedding: list[float],
    top_k: int = 20,
    alpha: float = 0.7          # 0.7 semantic / 0.3 keyword
) -> list[ScoredPoint]:
    dense_results = await dense_search(collection, query_embedding, top_k * 2)
    bm25_results = await bm25_search(collection, query, top_k * 2)
    return reciprocal_rank_fusion(dense_results, bm25_results, alpha=alpha, top_k=top_k)
```

### 11.3 Stage 3 — Cross-Encoder Reranking

```python
async def rerank(
    query: str,
    chunks: list[RetrievedChunk],
    top_k: int = 5
) -> list[RetrievedChunk]:
    try:
        # Primary: Cohere Rerank API
        response = await cohere_client.rerank(
            model="rerank-english-v3.0",
            query=query,
            documents=[c.text for c in chunks],
            top_n=top_k
        )
        return [chunks[r.index] for r in response.results]
    except CohereAPIError:
        # Fallback: BGE-Reranker local
        return await bge_reranker.rerank(query, chunks, top_k)
```

### 11.4 Stage 4 — HyDE Re-retrieval

```python
async def hyde_retrieve(
    query: str,
    collection: str,
    top_k: int = 5
) -> list[RetrievedChunk]:
    # Generate hypothetical document
    hyde_prompt = f"Write a passage that would answer: {query}"
    hypothetical_doc = await llm.complete([{"role":"user","content":hyde_prompt}])

    # Embed and retrieve using hypothetical passage
    hyde_embedding = await embedder.embed(hypothetical_doc.content)
    return await dense_search(collection, hyde_embedding, top_k)
```

### 11.5 Result Merging

```python
def merge_results(
    stage3_results: list[RetrievedChunk],
    stage4_results: list[RetrievedChunk],
    top_k: int = 5
) -> list[RetrievedChunk]:
    """Deduplicate by chunk_id, prefer higher reranking score, return top_k."""
    seen = {}
    for chunk in stage3_results + stage4_results:
        if chunk.chunk_id not in seen or chunk.score > seen[chunk.chunk_id].score:
            seen[chunk.chunk_id] = chunk
    return sorted(seen.values(), key=lambda x: x.score, reverse=True)[:top_k]
```

---

## 12. LLM Failover Chain

### 12.1 Provider Order

```
Primary:   Claude Sonnet 4  (quality judging, diagnosis, evaluation)
           Claude Haiku     (fast ops: rewrite, compress, variants)
Secondary: OpenAI GPT-4o   (failover for both Sonnet and Haiku tasks)
Tertiary:  Local Ollama    (offline fallback — blocked if inference_mode=local only)
```

### 12.2 Circuit Breaker States

```
CLOSED    → Normal operation. Requests pass through.
OPEN      → Provider failed threshold (3 consecutive errors). Requests bypass to next provider.
HALF_OPEN → After 60s cooldown. One test request allowed. If succeeds → CLOSED. If fails → OPEN.
```

### 12.3 Retry Wrapper

```python
class LLMRetryWrapper:
    MAX_RETRIES = 3
    BACKOFF_BASE = 2              # seconds
    TIMEOUT_PER_PROVIDER = 30     # seconds

    async def call_with_retry(self, provider_fn, *args, **kwargs):
        for attempt in range(self.MAX_RETRIES):
            try:
                return await asyncio.wait_for(
                    provider_fn(*args, **kwargs),
                    timeout=self.TIMEOUT_PER_PROVIDER
                )
            except (RateLimitError, TimeoutError) as e:
                if attempt == self.MAX_RETRIES - 1:
                    raise ProviderExhaustedError(provider=provider_fn.__name__)
                await asyncio.sleep(self.BACKOFF_BASE ** attempt)
```

---

## 13. 3-Tier Approval Model

### 13.1 Risk Classification Rules

```python
def classify_approval_tier(variant: dict, baseline: dict) -> ApprovalTier:
    changes = diff_configs(variant, baseline)

    # Mandatory Gate — high risk (named reviewer required)
    HIGH_RISK_KEYS = {"llm_judge", "embedding_model", "prompt_template", "chunking_strategy"}
    if any(k in changes for k in HIGH_RISK_KEYS):
        return ApprovalTier.MANDATORY_GATE

    # Human-in-Loop — medium risk
    MEDIUM_RISK_KEYS = {"retrieval_method", "context_window", "reranker_model"}
    if any(k in changes for k in MEDIUM_RISK_KEYS):
        return ApprovalTier.HUMAN_IN_LOOP

    # Auto-Approve — low risk (within bounds)
    LOW_RISK_BOUNDS = {
        "top_k": (5, 20),
        "temperature": (0.0, 1.0),
        "chunk_size": lambda old, new: abs(new - old) / old <= 0.20   # ±20%
    }
    if all(k in LOW_RISK_BOUNDS for k in changes):
        return ApprovalTier.AUTO

    return ApprovalTier.HUMAN_IN_LOOP   # default to HITL if uncertain
```

### 13.2 Approval Flow per Tier

```
AUTO:
  variant_config → validate_bounds() → auto_approved → write APPROVAL_GRANTED to audit_log
  Latency: immediate

HUMAN_IN_LOOP:
  variant_config → create experiment record (status=pending)
  → send notification (dashboard / SendGrid email)
  → wait for POST /api/v1/approve
  → timeout after 48h → escalate to MANDATORY_GATE
  Latency: minutes to hours

MANDATORY_GATE:
  variant_config → create experiment record (status=pending)
  → assign named reviewer from APPROVERS config
  → send urgent notification
  → requires explicit approve/reject in dashboard
  → write APPROVAL_GRANTED or APPROVAL_DENIED to audit_log
  Latency: hours to days
```

---

## 14. Blue/Green Deployment Flow

### 14.1 Deployment Steps

```
Step 1: Validate deploy_eligible = True (hard check)
Step 2: Register new ECS task definition revision in ECR
        ECR image tag format: {service}:{git_sha}:{pipeline_id}
Step 3: Create new ECS service (green) with new task definition
Step 4: Update ALB listener rule → route 100% traffic to green target group
Step 5: Record deployment in deployments table (status=in_progress)
Step 6: Write PIPELINE_DEPLOYED to audit_log
Step 7: Start canary monitoring (10-minute window, poll every 30s)
Step 8a: Canary healthy → update deployment status=active, deregister blue
Step 8b: Canary unhealthy → execute rollback
```

### 14.2 Canary Health Thresholds

```python
ROLLBACK_TRIGGERS = {
    "error_rate_pct": 1.0,        # CloudWatch: 5xx / total requests > 1%
    "p95_latency_ms": 3000,       # CloudWatch: p95 latency > 3s
}

CANARY_WINDOW_MINUTES = 10
CANARY_POLL_INTERVAL_SECONDS = 30
```

### 14.3 Rollback Sequence

```
1. Update ALB listener → revert to blue target group
2. Update deployments table: status=rolled_back, rolled_back_at=NOW(), rollback_reason
3. Write PIPELINE_ROLLED_BACK to audit_log
4. Trigger Observer Agent with rollback context → Diagnoser
5. Alert via Sentry (error context: deployment_id, trigger metric, threshold)
```

---

## 15. Observability Implementation

### 15.1 CloudWatch Log Groups (Phase 1)

| ECS Service       | Log Group            | Retention |
| ----------------- | -------------------- | --------- |
| autorag-api       | `/autorag/api`       | 30 days   |
| autorag-worker    | `/autorag/worker`    | 30 days   |
| autorag-dashboard | `/autorag/dashboard` | 14 days   |
| autorag-qdrant    | `/autorag/qdrant`    | 14 days   |
| autorag-mlflow    | `/autorag/mlflow`    | 14 days   |

### 15.2 Log Format (JSON structured)

```json
{
  "timestamp": "2026-05-16T12:00:00Z",
  "level": "INFO",
  "service": "autorag-api",
  "trace_id": "uuid",
  "run_id": "uuid",
  "agent": "evaluator",
  "event": "evaluation_completed",
  "unified_score": 0.87,
  "duration_ms": 3200,
  "llm_provider": "claude-sonnet-4"
}
```

Never log: raw query text, document content, API keys, PII, prompt templates with secrets.

### 15.3 AWS X-Ray Trace Annotations

```python
# Annotate every LangGraph node span:
xray_recorder.put_annotation("trace_id", str(state.trace_id))
xray_recorder.put_annotation("run_id", str(state.run_id))
xray_recorder.put_annotation("agent", state.current_agent)
xray_recorder.put_annotation("pipeline_id", str(state.pipeline_id))
xray_recorder.put_metadata("unified_score", state.unified_score)
```

### 15.4 CloudWatch Alarms

| Alarm              | Metric                       | Threshold          | Action               |
| ------------------ | ---------------------------- | ------------------ | -------------------- |
| API Error Rate     | 5xx / total                  | > 1% over 5 min    | SNS → Sentry         |
| Worker Queue Depth | Celery queue length          | > 100 tasks        | Scale out ECS worker |
| p95 Latency        | ALB TargetResponseTime p95   | > 3000ms           | Trigger Observer     |
| Score Drift        | Custom metric: unified_score | Drop > 0.05 in 24h | Trigger Observer     |
| ECS CPU High       | CPUUtilization per service   | > 80% for 10 min   | Scale out            |

### 15.5 Sentry Configuration

```python
sentry_sdk.init(
    dsn=settings.SENTRY_DSN,
    environment=settings.ENVIRONMENT,
    traces_sample_rate=0.1,         # 10% of requests traced
    before_send=scrub_pii,          # custom PII scrubber
)

# Always attach to error events:
with sentry_sdk.push_scope() as scope:
    scope.set_tag("trace_id", trace_id)
    scope.set_tag("run_id", run_id)
    scope.set_tag("agent", agent_name)
    scope.set_context("deployment", {"pipeline_id": pipeline_id})
```

---

## 16. Error Codes and Domain Exceptions

### 16.1 Error Code Registry

| Code                         | HTTP Status | Description                                         |
| ---------------------------- | ----------- | --------------------------------------------------- |
| `ERR_INGEST_PARSE_FAIL`      | 422         | Document parsing failed                             |
| `ERR_PII_DETECTED`           | 422         | PII found but masking not permitted                 |
| `ERR_CHUNK_STRATEGY_INVALID` | 400         | Unknown chunking strategy specified                 |
| `ERR_EMBEDDING_FAIL`         | 502         | All embedding providers exhausted                   |
| `ERR_QDRANT_INDEX_FAIL`      | 502         | Qdrant collection creation or upsert failed         |
| `ERR_RETRIEVAL_EMPTY`        | 200         | Query returned zero results (not an HTTP error)     |
| `ERR_EVAL_HARD_GATE`         | 422         | Faithfulness < 0.5 or Adversarial fail — hard block |
| `ERR_LLM_FAILOVER_EXHAUSTED` | 503         | All LLM providers failed                            |
| `ERR_APPROVAL_TIMEOUT`       | 408         | HITL approval not received within 48h               |
| `ERR_DEPLOY_SCORE_GATE`      | 422         | Unified score < 0.85 — not deploy eligible          |
| `ERR_DEPLOY_ECS_FAIL`        | 502         | ECS task registration or ALB update failed          |
| `ERR_ROLLBACK_FAIL`          | 502         | Rollback to prior task ARN failed                   |
| `ERR_AUDIT_EVENT_UNKNOWN`    | 500         | Attempted to log unknown event type                 |
| `ERR_PIPELINE_NOT_FOUND`     | 404         | Pipeline ID does not exist                          |
| `ERR_UNAUTHORIZED`           | 401         | Missing or invalid JWT / X-API-Key                  |
| `ERR_FORBIDDEN`              | 403         | Organization scope mismatch                         |
| `ERR_RATE_LIMITED`           | 429         | API rate limit exceeded                             |

### 16.2 Standard Error Payload

```json
{
  "status": "error",
  "data": null,
  "error": {
    "code": "ERR_EVAL_HARD_GATE",
    "message": "Deployment blocked: faithfulness score 0.42 is below the minimum threshold of 0.50.",
    "details": {
      "faithfulness_score": 0.42,
      "threshold": 0.5,
      "gate": "faithfulness"
    }
  },
  "request_id": "uuid"
}
```

### 16.3 Domain Exception Classes

```python
# backend/app/exceptions.py

class AutoRAGException(Exception): ...

class IngestionError(AutoRAGException): ...
class PIIDetectedError(AutoRAGException): ...
class ChunkingError(AutoRAGException): ...
class EmbeddingError(AutoRAGException): ...
class QdrantIndexError(AutoRAGException): ...
class RetrievalError(AutoRAGException): ...
class EvaluationError(AutoRAGException): ...
class HardGateViolationError(AutoRAGException): ...  # non-bypassable
class LLMFailoverExhaustedError(AutoRAGException): ...
class ProviderExhaustedError(AutoRAGException): ...
class ApprovalTimeoutError(AutoRAGException): ...
class DeploymentError(AutoRAGException): ...
class CanaryFailureError(AutoRAGException): ...
class DiagnosisError(AutoRAGException): ...
class ImprovementError(AutoRAGException): ...
class ObservabilityError(AutoRAGException): ...
```

---

## 17. Folder and Module Structure

### 17.1 Monorepo Root

```
AutoRAG-Architect/
├── backend/
├── frontend/
├── vscode-extension/
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
├── .github/
│   └── workflows/
│       ├── lint.yml
│       ├── unit-test.yml
│       ├── integration-test.yml
│       ├── build-ecr.yml
│       ├── deploy-staging.yml
│       ├── smoke-test.yml
│       └── deploy-production.yml
└── .claude/
    ├── CLAUDE.md
    ├── PLAN.md
    ├── TASKS.md
    └── specs/
```

### 17.2 Backend Module Structure

```
backend/
├── app/
│   ├── main.py                         # FastAPI app factory
│   ├── config.py                       # Pydantic settings, startup validation
│   ├── exceptions.py                   # All domain exception classes
│   │
│   ├── routes/                         # Thin route handlers only
│   │   ├── configurator.py             # POST /api/v1/configurator
│   │   ├── ingest.py                   # POST /api/v1/ingest
│   │   ├── pipelines.py                # POST /api/v1/pipelines
│   │   ├── evaluate.py                 # POST /api/v1/evaluate
│   │   ├── score.py                    # GET  /api/v1/score/{run_id}
│   │   ├── diagnose.py                 # POST /api/v1/diagnose
│   │   ├── improve.py                  # POST /api/v1/improve
│   │   ├── approve.py                  # POST /api/v1/approve
│   │   ├── deploy.py                   # POST /api/v1/deploy/{run_id}
│   │   ├── rollback.py                 # POST /api/v1/rollback
│   │   ├── query.py                    # GET  /api/v1/query
│   │   ├── experiments.py              # GET  /api/v1/experiments
│   │   ├── audit_log.py                # GET  /api/v1/audit-log
│   │   └── jobs.py                     # GET  /api/v1/jobs/{job_id}
│   │
│   ├── graph/                          # LangGraph orchestration
│   │   ├── state.py                    # GraphState Pydantic model
│   │   ├── workflow.py                 # build_graph() + compile()
│   │   └── nodes/
│   │       ├── ingestion.py            # Agent 1
│   │       ├── query_rewriter.py       # Agent 2
│   │       ├── builder.py              # Agent 3
│   │       ├── context_compressor.py   # Agent 4
│   │       ├── evaluator.py            # Agent 5
│   │       ├── observer.py             # Agent 6
│   │       ├── diagnoser.py            # Agent 7
│   │       ├── improver.py             # Agent 8
│   │       └── deployer.py             # Agent 9
│   │
│   ├── services/                       # Business logic
│   │   ├── pipeline_service.py
│   │   ├── evaluation_service.py
│   │   ├── qdrant_service.py
│   │   ├── llm_service.py
│   │   ├── embedding_service.py
│   │   ├── reranker_service.py
│   │   ├── audit_service.py
│   │   ├── Custom PII Functions_service.py
│   │   ├── approval_service.py
│   │   ├── mlflow_service.py
│   │   ├── cloudwatch_service.py
│   │   ├── ecs_service.py
│   │   └── s3_service.py
│   │
│   ├── repositories/                   # DB access only
│   │   ├── pipeline_repo.py
│   │   ├── run_repo.py
│   │   ├── evaluation_repo.py
│   │   ├── experiment_repo.py
│   │   ├── deployment_repo.py
│   │   ├── audit_repo.py
│   │   └── query_log_repo.py
│   │
│   ├── models/                         # SQLAlchemy ORM models
│   │   ├── pipeline.py
│   │   ├── pipeline_run.py
│   │   ├── evaluation.py
│   │   ├── experiment.py
│   │   ├── deployment.py
│   │   ├── audit_log.py
│   │   ├── query_log.py
│   │   ├── agent_retry.py
│   │   └── doc_relationship.py
│   │
│   ├── schemas/                        # Pydantic request/response schemas
│   │   ├── configurator.py
│   │   ├── pipeline.py
│   │   ├── evaluation.py
│   │   ├── deployment.py
│   │   └── common.py                   # APIResponse wrapper
│   │
│   ├── chunkers/                       # Chunking strategy implementations
│   │   ├── base.py
│   │   ├── semantic.py
│   │   ├── hierarchical.py
│   │   └── late.py
│   │
│   ├── retrieval/                      # 4-stage retrieval
│   │   ├── dense.py
│   │   ├── hybrid.py
│   │   ├── reranker.py
│   │   └── hyde.py
│   │
│   ├── prompts/                        # Jinja2 prompt templates
│   │   ├── query_rewrite_v1.0.0.j2
│   │   ├── faithfulness_judge_v1.0.0.j2
│   │   ├── diagnoser_v1.0.0.j2
│   │   ├── improver_v1.0.0.j2
│   │   ├── adversarial_qa_v1.0.0.j2
│   │   └── context_compress_v1.0.0.j2
│   │
│   └── workers/                        # Celery task definitions
│       ├── celery_app.py
│       ├── ingest_task.py
│       ├── evaluate_task.py
│       └── deploy_task.py
│
├── alembic/                            # DB migrations
│   ├── env.py
│   └── versions/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── adversarial/
│
└── pyproject.toml
```

### 17.3 Naming Conventions

| Artifact             | Convention                          | Example                        |
| -------------------- | ----------------------------------- | ------------------------------ |
| Qdrant collection    | `autorag_{pipeline_id}_{version}`   | `autorag_3f7a1b2c_v2`          |
| ECR image tag        | `{service}:{git_sha}:{pipeline_id}` | `autorag-api:a1b2c3d:3f7a1b2c` |
| Git branch           | `feature/{slug}` → `development`    | `feature/p3-audit-log`         |
| Alembic migration    | `{revision}_{description}`          | `0001_create_pipelines_table`  |
| Prompt template      | `{name}_v{X}.{Y}.{Z}.j2`            | `faithfulness_judge_v1.0.0.j2` |
| Python class         | `PascalCase`                        | `IngestionAgent`               |
| Python function/var  | `snake_case`                        | `compute_unified_score`        |
| Python constant      | `UPPER_SNAKE_CASE`                  | `MAX_RETRIES`                  |
| CloudWatch log group | `/autorag/{service}`                | `/autorag/worker`              |

---

_End of AutoRAG Architect LLD v1.0_
_Next: Implementation begins with P3 sprint — Alembic migrations for §3 tables_
