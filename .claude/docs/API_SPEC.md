# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

# API Specification — AutoRAG v3.0

Base URL: `/api/v1`

## Core Requirements

- **Format**: All responses wrapped in `{ status, data, error, request_id }`.
- **Tracing**: `X-Trace-ID` mandatory for distributed logging.
- **Auth**: Bearer token in `Authorization` header.

## The 14 Endpoints

### 1. Ingestion & Building

- `POST /api/v1/configurator` — Run 6-step wizard -> YAML
- `POST /api/v1/ingest` — Upload + classify + chunk + PII scan + Supabase Storage
- `POST /api/v1/pipelines` — Create pipeline from YAML or Configurator

### 2. Evaluation & Diagnostics

- `POST /api/v1/pipelines/{id}/evaluate` — Run 3-layer eval (Unified + RAGAS + Adversarial)
- `GET /api/v1/observe` — Get Observer Agent trend data
- `GET /api/v1/score/{run_id}` — Fetch scorecard + failure taxonomy
- `POST /api/v1/diagnose` — Run Diagnoser (failure type + remediation + RAGAS)

### 3. Improvement & Approval

- `POST /api/v1/improve` — Generate 3–5 variants (Haiku-speed)
- `GET /api/v1/experiments` — List pipeline runs with scores
- `POST /api/v1/experiments/compare` — Side-by-side score + param diff
- `POST /api/v1/approve` — Submit Auto/HITL decision for improvement

### 4. Deployment & Serving

- `POST /api/v1/deploy/{run_id}` — Deploy to ECS Fargate (health check gated)
- `POST /api/v1/deploy/rollback` — Rollback to prior ECS task ARN
- `GET /api/v1/query` — Production RAG query (with Query Rewriter + Context Compressor)

### 5. System

- `GET /api/v1/audit-log` — Fetch immutable audit events
- `GET /api/v1/jobs/{job_id}` — Poll async LangGraph job status
- `GET /api/v1/health` — System observability status
