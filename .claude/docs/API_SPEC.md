# API Specification v1.0 Frozen Contract

**Approved: 29-May-2026 (IST)**
**Architecture: AutoRAG Architect v3.0**

---

# AutoRAG API — Complete Specification

**Base URL:** `/api/v1`

## Global Requirements

- **Response Wrapper**: All responses use `{ status: "success"|"error", data: {...}, error: {...}, request_id: UUID v7 }`
- **Tracing**: `X-Trace-ID` header mandatory (UUID v7, propagated to LangGraph)
  > **Naming clarification**: HTTP request/response header = `X-Trace-ID` (capitalized). GraphState field = `x_trace_id` (lowercase). DB column = `trace_id`. All three carry the same UUID value — the name differs by layer boundary. Rule 86 mandates `x_trace_id` in all Python/GraphState code.
- **Authentication**: Bearer token in `Authorization: Bearer <token>` header
- **Content-Type**: `application/json`
- **Status Codes**:
  - `200` — Success
  - `400` — Validation error
  - `401` — Unauthorized
  - `403` — Forbidden
  - `404` — Not found
  - `500` — Server error
  - `503` — Service unavailable (graceful degradation)

---

## Enums

### JobStatus

```typescript
type JobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";
```

Used in: `/api/v1/jobs/{job_id}`, all async endpoints.

### PipelineStatus

```typescript
type PipelineStatus = "draft" | "active" | "deprecated" | "archived";
```

Used in: Pipeline creation, versioning, status queries.

### ApprovalStatus

```typescript
type ApprovalStatus = "pending" | "approved" | "rejected";
```

Used in: `/api/v1/approve`, HITL workflows.

### DeploymentStatus

```typescript
type DeploymentStatus = "queued" | "deploying" | "healthy" | "failed" | "rolled_back";
```

Used in: `/api/v1/deploy/{run_id}`, deployment monitoring.

---

## Shared Schemas

### StandardResponse

```json
{
  "status": "success",
  "data": { ... },
  "error": null,
  "request_id": "018fcf7c-0d73-7e8a-b4f5-5e4f8f3a1b2c"
}
```

### ErrorResponse

```json
{
  "status": "error",
  "data": null,
  "error": {
    "code": "ERR_VALIDATION",
    "message": "Pipeline name required",
    "details": {...}
  },
  "request_id": "018fcf7c-0d73-7e8a-b4f5-5e4f8f3a1b2c"
}
```

### User (from DB_SCHEMA.md)

```json
{
  "id": "UUID v7",
  "email": "string",
  "full_name": "string",
  "status": "active|inactive|suspended",
  "created_at": "ISO 8601",
  "updated_at": "ISO 8601"
}
```

### Project (from DB_SCHEMA.md)

```json
{
  "id": "UUID v7",
  "name": "string",
  "description": "string",
  "owner_id": "UUID v7",
  "created_by": "UUID v7",
  "status": "active|archived",
  "created_at": "ISO 8601",
  "updated_at": "ISO 8601"
}
```

### Pipeline (from DB_SCHEMA.md)

```json
{
  "id": "UUID v7",
  "project_id": "UUID v7",
  "version": "string (e.g., 1.0, 1.1)",
  "status": "draft|active|deprecated|archived",
  "chunk_strategy": "semantic|hierarchical|late-chunking",
  "scoring_weights": { "recall": 0.25, "quality": 0.35, ... },
  "approval_mode": "auto|hitl",
  "retrieval_config": { "k": 5, "rerank": true, ... },
  "created_at": "ISO 8601",
  "updated_at": "ISO 8601"
}
```

### Document (from DB_SCHEMA.md)

```json
{
  "id": "UUID v7",
  "project_id": "UUID v7",
  "file_name": "string",
  "version": "integer",
  "storage_bucket": "string",
  "storage_path": "string",
  "mime_type": "string",
  "file_size": "integer (bytes)",
  "uploaded_by": "UUID v7",
  "uploaded_at": "ISO 8601",
  "status": "uploaded|processing|indexed|failed",
  "created_at": "ISO 8601"
}
```

### PipelineRun (from GRAPH_STATE.md)

```json
{
  "id": "UUID v7",
  "pipeline_id": "UUID v7",
  "trace_id": "UUID v7",
  "graph_state_version": "string (v1.0)",
  "unified_score": "number 0.0-1.0",
  "faithfulness_score": "number 0.0-1.0",
  "status": "running|completed|failed|rolled_back",
  "started_at": "ISO 8601",
  "finished_at": "ISO 8601"
}
```

---

# Authentication Endpoints

## GET /auth/me

**Description**: Get current authenticated user profile.

**Authentication**: Required (Bearer token)

**Request**: None

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "user": {...}  // User schema from above
  },
  "request_id": "UUID v7"
}
```

**Error (401)**: Unauthorized — invalid or expired token.

---

## GET /auth/session

**Description**: Get current session information and permissions.

**Authentication**: Required (Bearer token)

**Request**: None

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "user": {...},
    "roles": ["admin", "lead"],
    "projects": ["UUID v7", "UUID v7"],
    "session_expires_at": "ISO 8601"
  },
  "request_id": "UUID v7"
}
```

---

# Project Management Endpoints

## GET /projects

**Description**: List all projects accessible to user.

**Authentication**: Required

**Query Parameters**:
- `status` (optional): "active" or "archived"
- `limit` (optional): integer, default 50, max 500
- `offset` (optional): integer, default 0

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "projects": [
      {...}  // Project schema
    ],
    "total": 42,
    "limit": 50,
    "offset": 0
  },
  "request_id": "UUID v7"
}
```

---

## POST /projects

**Description**: Create new project.

**Authentication**: Required

**Request Body**:
```json
{
  "name": "Customer Support RAG (required)",
  "description": "Retrieve and answer customer questions (optional)"
}
```

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "project": {...}  // Project schema
  },
  "request_id": "UUID v7"
}
```

**Error (400)**: Validation — name required, must be unique per org.

---

## GET /projects/{id}

**Description**: Get project details with member count.

**Authentication**: Required

**Path Parameters**:
- `id`: UUID v7 (project ID)

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "project": {...},
    "member_count": 3,
    "pipeline_count": 5
  },
  "request_id": "UUID v7"
}
```

**Error (404)**: Project not found.

---

# Pipeline Endpoints

## GET /pipelines

**Description**: List pipelines across all accessible projects.

**Authentication**: Required

**Query Parameters**:
- `project_id` (optional): UUID v7 — filter by project
- `status` (optional): "draft|active|deprecated|archived"
- `limit` (optional): integer, default 50
- `offset` (optional): integer, default 0

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "pipelines": [
      {...}  // Pipeline schema
    ],
    "total": 12,
    "limit": 50,
    "offset": 0
  },
  "request_id": "UUID v7"
}
```

---

## GET /pipelines/{id}

**Description**: Get pipeline details with latest evaluation scores.

**Authentication**: Required

**Path Parameters**:
- `id`: UUID v7 (pipeline ID)

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "pipeline": {...},
    "latest_run": {
      "id": "UUID v7",
      "unified_score": 0.87,
      "faithfulness_score": 0.92,
      "status": "completed",
      "finished_at": "ISO 8601"
    },
    "version_count": 3
  },
  "request_id": "UUID v7"
}
```

**Error (404)**: Pipeline not found.

---

# Document Endpoints

## GET /documents

**Description**: List documents in project.

**Authentication**: Required

**Query Parameters**:
- `project_id` (required): UUID v7
- `status` (optional): "uploaded|processing|indexed|failed"
- `limit` (optional): integer, default 50
- `offset` (optional): integer, default 0

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "documents": [
      {...}  // Document schema
    ],
    "total": 27,
    "limit": 50,
    "offset": 0
  },
  "request_id": "UUID v7"
}
```

**Error (400)**: project_id required.

---

## GET /documents/{id}

**Description**: Get document metadata and chunk count.

**Authentication**: Required

**Path Parameters**:
- `id`: UUID v7 (document ID)

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "document": {...},
    "chunk_count": 143,
    "indexed_chunks": 142,
    "failed_chunks": 1,
    "embedding_status": "complete"
  },
  "request_id": "UUID v7"
}
```

**Error (404)**: Document not found.

---

# The 14 Core Endpoints (Ingestion → Deployment)

## 1. POST /configurator

**Description**: 6-step pipeline configuration wizard.

**Request Body**:
```json
{
  "step": 1,
  "project_id": "UUID v7",
  "data": {
    "name": "string",
    "description": "string (optional)",
    "chunk_strategy": "semantic|hierarchical|late-chunking",
    "retrieval_k": 5,
    "scoring_weights": {...}
  }
}
```

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "step": 1,
    "pipeline_id": "UUID v7",
    "next_step": 2,
    "yaml_preview": "string"
  },
  "request_id": "UUID v7"
}
```

---

## 2. POST /ingest

**Description**: Upload document, classify, chunk, PII scan, store in Supabase Storage + Vector.

**Request Body** (multipart/form-data):
```
file: <binary>
project_id: UUID v7
chunk_strategy: semantic|hierarchical|late-chunking (optional)
```

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "document_id": "UUID v7",
    "chunk_count": 143,
    "pii_detected": ["email", "phone"],
    "job_id": "UUID v7",
    "status": "queued"
  },
  "request_id": "UUID v7"
}
```

---

## 3. POST /pipelines

**Description**: Create pipeline from YAML config or Configurator output.

**Request Body**:
```json
{
  "project_id": "UUID v7",
  "version": "1.0",
  "chunk_strategy": "semantic",
  "scoring_weights": {...},
  "approval_mode": "auto|hitl",
  "retrieval_config": {...}
}
```

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "pipeline": {...},
    "status": "draft"
  },
  "request_id": "UUID v7"
}
```

---

## 4. POST /pipelines/{id}/evaluate

**Description**: Run 3-layer evaluation (Unified Score + RAGAS + Adversarial).

**Request Body**:
```json
{
  "pipeline_id": "UUID v7",
  "test_queries": ["string", "string"],
  "test_documents": ["UUID v7"]
}
```

**Response (200, async)**:
```json
{
  "status": "success",
  "data": {
    "run_id": "UUID v7",
    "job_id": "UUID v7",
    "status": "queued"
  },
  "request_id": "UUID v7"
}
```

---

## 5. GET /observe

**Description**: Get Observer Agent trend data (latency, cost, quality over time).

**Query Parameters**:
- `pipeline_id` (optional): UUID v7
- `days` (optional): integer, default 7

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "latency_p50_ms": 245,
    "latency_p95_ms": 1200,
    "cost_per_query_usd": 0.035,
    "quality_trend": "↑ improving",
    "daily_metrics": [...]
  },
  "request_id": "UUID v7"
}
```

---

## 6. GET /score/{run_id}

**Description**: Fetch evaluation scorecard + failure taxonomy.

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "run_id": "UUID v7",
    "unified_score": 0.87,
    "faithfulness_score": 0.92,
    "ragas_scores": {...},
    "adversarial_pass": true,
    "failure_summary": {
      "retrieval_miss": 2,
      "hallucination": 0,
      "context_overflow": 1
    }
  },
  "request_id": "UUID v7"
}
```

---

## 7. POST /diagnose

**Description**: Run Diagnoser (failure type + root cause + remediation).

**Request Body**:
```json
{
  "run_id": "UUID v7"
}
```

**Response (200, async)**:
```json
{
  "status": "success",
  "data": {
    "job_id": "UUID v7",
    "status": "queued"
  },
  "request_id": "UUID v7"
}
```

---

## 8. POST /improve

**Description**: Generate 3–5 hyperparameter variants (Haiku-speed).

**Request Body**:
```json
{
  "run_id": "UUID v7",
  "focus": "retrieval|generation|both"
}
```

**Response (200, async)**:
```json
{
  "status": "success",
  "data": {
    "job_id": "UUID v7",
    "variant_count": 4,
    "status": "queued"
  },
  "request_id": "UUID v7"
}
```

---

## 9. GET /experiments

**Description**: List pipeline runs with scores, sorted by score (DESC).

**Query Parameters**:
- `pipeline_id` (optional): UUID v7
- `status` (optional): "completed|failed"
- `limit` (optional): default 50
- `offset` (optional): default 0

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "experiments": [
      {
        "id": "UUID v7",
        "unified_score": 0.87,
        "faithfulness_score": 0.92,
        "started_at": "ISO 8601",
        "finished_at": "ISO 8601"
      }
    ],
    "total": 23,
    "limit": 50,
    "offset": 0
  },
  "request_id": "UUID v7"
}
```

---

## 10. POST /experiments/compare

**Description**: Side-by-side comparison of two runs (scores + param diffs).

**Request Body**:
```json
{
  "run_id_a": "UUID v7",
  "run_id_b": "UUID v7"
}
```

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "run_a": {
      "unified_score": 0.84,
      "chunk_size": 256
    },
    "run_b": {
      "unified_score": 0.87,
      "chunk_size": 512
    },
    "score_delta": 0.03,
    "param_deltas": {
      "chunk_size": {"a": 256, "b": 512}
    }
  },
  "request_id": "UUID v7"
}
```

---

## 11. POST /approve

**Description**: Submit Auto/HITL approval decision for deployment.

**Request Body**:
```json
{
  "run_id": "UUID v7",
  "decision": "auto|approve|reject",
  "notes": "string (optional, for HITL)"
}
```

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "run_id": "UUID v7",
    "approval_status": "approved|rejected|pending_hitl",
    "next_step": "deploy|improve"
  },
  "request_id": "UUID v7"
}
```

---

## 12. POST /deploy/{run_id}

**Description**: Deploy to ECS Fargate (health check gated, blue/green).

**Request Body**: None

**Response (200, async)**:
```json
{
  "status": "success",
  "data": {
    "deployment_id": "UUID v7",
    "ecs_task_arn": "string",
    "status": "queued",
    "job_id": "UUID v7"
  },
  "request_id": "UUID v7"
}
```

---

## 13. POST /deploy/rollback

**Description**: Rollback deployed pipeline to prior ECS task ARN (grouped with deployment operations).

**Request Body**:
```json
{
  "pipeline_id": "UUID v7",
  "rollback_reason": "string (e.g., 'score drop > 0.10', 'error_rate > 1%')"
}
```

**Response (200, async)**:
```json
{
  "status": "success",
  "data": {
    "deployment_id": "UUID v7",
    "rolled_back_to_arn": "string",
    "status": "queued",
    "job_id": "UUID v7"
  },
  "request_id": "UUID v7"
}
```

**Canonical Endpoint**: `/api/v1/deploy/rollback` (not `/api/v1/rollback`) — grouped with deployment operations.

---

## 14. GET /query

**Description**: Production RAG query (Query Rewriter + Retrieval + Compression + Generation).

**Query Parameters**:
- `pipeline_id`: UUID v7
- `question`: string
- `stream` (optional): boolean, default false

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "run_id": "UUID v7",
    "question": "string",
    "rewritten_query": "string",
    "answer": "string",
    "sources": [
      {
        "document_id": "UUID v7",
        "page": 1,
        "score": 0.92
      }
    ],
    "latency_ms": 287,
    "cost_usd": 0.015,
    "trace_id": "UUID v7"
  },
  "request_id": "UUID v7"
}
```

---

## System Endpoints

### GET /audit-log

**Description**: Fetch immutable audit events.

**Query Parameters**:
- `event_type` (optional): string
- `days` (optional): integer, default 7
- `limit` (optional): default 100, max 1000

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "events": [
      {
        "id": "UUID v7",
        "event_type": "ingestion_started|eval_completed|deployment_approved",
        "payload": {...},
        "created_at": "ISO 8601"
      }
    ],
    "total": 523
  },
  "request_id": "UUID v7"
}
```

---

### GET /jobs/{job_id}

**Description**: Poll async LangGraph job status.

**Path Parameters**:
- `job_id`: UUID v7

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "job_id": "UUID v7",
    "status": "queued|running|completed|failed|cancelled",
    "progress": 0.65,
    "result": {...},
    "error": null,
    "started_at": "ISO 8601",
    "finished_at": null
  },
  "request_id": "UUID v7"
}
```

---

### Health Endpoints

#### GET /health

**Description**: Container/platform health check (no authentication, used by ECS task definition).

**Request**: None

**Response (200)**:
```json
{
  "status": "ok",
  "service": "autorag-api"
}
```

**Purpose**: ECS healthcheck, Kubernetes liveness probe, load balancer checks. Minimal response, fast response time (< 100ms).

---

#### GET /api/v1/health

**Description**: Application health status with full dependency details (authenticated, detailed).

**Authentication**: Required (Bearer token)

**Request**: None

**Response (200)**:
```json
{
  "status": "success",
  "data": {
    "service": "autorag-api",
    "uptime_seconds": 86400,
    "dependencies": {
      "supabase_db": "healthy",
      "supabase_vector": "healthy",
      "redis": "healthy",
      "langgraph_workers": "healthy",
      "gemini_api": "healthy"
    },
    "active_jobs": 12,
    "error_rate_1h": 0.002,
    "timestamp": "ISO 8601"
  },
  "request_id": "UUID v7"
}
```

**Purpose**: Application observability, monitoring dashboards, alerting. Full detail for operators.

---

## Cross-References

- **Database Schema**: [DB_SCHEMA.md](DB_SCHEMA.md) — User, Project, Pipeline, Document, PipelineRun schemas
- **GraphState Contract**: [GRAPH_STATE.md](GRAPH_STATE.md) — Request/response state flow across 9 agents
- **Architecture**: [ARCHITECTURE.md](ARCHITECTURE.md) — 9-agent orchestration + state transitions
- **Governance Rules**: [.claude/rules/35-api-contracts.md](./../rules/35-api-contracts.md) — Versioned APIs, typed schemas, X-Trace-ID

---

**API Specification v1.0 Frozen Contract**
**Approved: 29-May-2026 (IST)**
**Architecture: AutoRAG Architect v3.0**
**Status: LOCKED — Changes require Architecture Review**

