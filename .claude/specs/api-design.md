# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

# API Design Specification - AutoRAG Architect

This document details the REST API specifications for the AutoRAG Architect backend services. All endpoints are built using **FastAPI** and enforce strict input validation via **Pydantic**.

---

## 1. Global API Standards

- **Base URL**: `http://localhost:8000/api/v1`
- **Response Content Type**: `application/json`
- **CORS Allowed Origins**: `http://localhost:3000` (Next.js Dashboard)
- **Auth**: Bearer Token (AWS Cognito / Cognito-based JWT validation in production).

---

## 2. Core API Endpoints

### 1. Ingest Documents (`POST /ingest`)

Triggers the Ingestion Agent to Chunk, PII Scan, and index uploaded documents.

- **Payload**:

```json
{
  "pipeline_id": "uuid",
  "document_url": "s3://autorag-ingestion-bucket/doc1.pdf",
  "chunk_strategy": "semantic",
  "pii_scan_level": "strict"
}
```

- **Response (202 Accepted)**:

```json
{
  "job_id": "uuid",
  "status": "queued",
  "message": "Ingestion job submitted successfully."
}
```

### 2. Query Agent Loop (`POST /query`)

Executes the Query Rewriter, Retrieval, Compression, and generation pipeline.

- **Payload**:

```json
{
  "pipeline_id": "uuid",
  "query": "What are our Q2 compliance guidelines?",
  "stream": false
}
```

- **Response (200 OK)**:

```json
{
  "response": "According to the Q2 compliance files...",
  "sources": [
    {
      "chunk_id": "uuid",
      "score": 0.94,
      "text": "..."
    }
  ],
  "unified_score": 0.88
}
```

### 3. Evaluate Pipeline (`POST /evaluate`)

Executes the 3-Layer Evaluation gate (Unified Score, RAGAS, and Adversarial).

- **Payload**:

```json
{
  "run_id": "uuid",
  "test_suite_id": "uuid"
}
```

- **Response (200 OK)**:

```json
{
  "run_id": "uuid",
  "unified_score": 0.87,
  "ragas": {
    "faithfulness": 0.92,
    "context_recall": 0.89,
    "answer_relevancy": 0.91
  },
  "adversarial_status": "passed",
  "deploy_eligible": true
}
```

### 4. Observe Metrics (`GET /observe/{pipeline_id}`)

Retrieves observability trends, latency logs, and degradation parameters.

- **Response (200 OK)**:

```json
{
  "pipeline_id": "uuid",
  "metrics": {
    "p95_latency_ms": 320,
    "avg_cost_per_query_usd": 0.012,
    "current_unified_score": 0.86,
    "anomalies_detected": []
  }
}
```

### 5. Deploy Pipeline (`POST /deploy`)

Deploys an evaluated pipeline to staging or production after passing deployment gates.

- **Payload**:

```json
{
  "pipeline_id": "uuid",
  "target_environment": "production"
}
```

- **Response (200 OK)**:

```json
{
  "pipeline_id": "uuid",
  "deployment_id": "uuid",
  "status": "deployed",
  "message": "Successfully routed traffic to pipeline version v2.4."
}
```

- **Error (400 Bad Request - Gate Blocked)**:

```json
{
  "error": "DEPLOYMENT_BLOCKED",
  "detail": "Pipeline failed to pass the 0.85 Unified Score threshold. Current score: 0.81."
}
```
