# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

# Third-Party Integrations — AutoRAG Architect v3.0

This document details the configuration, credentials, and failover boundaries for external service integrations.

---

## 1. AI & LLM Model Providers

| Provider       | Service                    | Integration Type                        | Fallback Policy                |
| -------------- | -------------------------- | --------------------------------------- | ------------------------------ |
| **Google**     | Gemini Flash 3.5           | Primary reasoning, agent node decisions | Fallback to KiMi K2.6          |
| **KiMi**       | K2.6                       | Secondary reasoning fallback            | Fallback to Gemini 3.5         |
| **Google**     | Gemini Embedding 2         | Dense vector embeddings                 | No fallback — required         |
| **Cohere**     | Rerank v3 API              | High-fidelity retrieval re-ranking      | Fallback to BGE-Reranker local |

### LLM Failover Chain

```
Gemini Flash 3.5  →  KiMi K2.6  →  Gemini 3.5
```

### Core Provider Abstraction Rule

No agent node is allowed to directly invoke a raw provider SDK. All LLM interactions must route through the **AutoRAG LLM Abstraction Layer** to ensure seamless failover and provider swapping.

---

## 2. Data Platform — Supabase

All relational data, vector data, and file storage are consolidated in **Supabase**:

| Supabase Service      | Replaces         | Purpose                                            |
| --------------------- | ---------------- | -------------------------------------------------- |
| **Supabase PostgreSQL** | AWS RDS PostgreSQL 15 | Operational system of record, pipeline configs, audit log |
| **Supabase Vector**   | Supabase Vector (pgvector)           | pgvector — per-pipeline table `autorag_{pipeline_id}_{version}` |
| **Supabase Storage**  | Amazon S3        | Raw document ingestion + pipeline snapshots        |

### Supabase Vector Table Naming

```
autorag_{pipeline_id}_{version}
```

This naming is **frozen** — do not change without architect approval.

---

## 3. PII Masking

### Custom PII Detection & Masking Functions

- **Replaces**: Custom PII Detection & Masking Functions
- **Execution**: Runs at the ingestion boundary before any document reaches the LLM or Supabase Vector
- **Scan Targets**: SSN, Credit Cards, API Keys, Private Emails, Password hashes, phone numbers
- **Failover**: If the custom PII function errors, ingestion fails-safe — stops processing and logs an alert

---

## 4. Telemetry & Experiment Tracking

### MLflow

- **Integration**: Every Builder pipeline combination (chunking, embedding, reranker threshold) triggers a unique MLflow run
- **Logged Parameters**: Chunk size, chunk overlap, embedding model version, retrieval metrics (Hit Rate, MRR)
- **Logged Metrics**: Unified Score, RAGAS Faithfulness, Latency (ms), Query Cost (USD)

### Prometheus + Grafana

- **Prometheus**: Scrapes metrics from FastAPI and LangGraph workers — latency, error rate, queue depth, LLM inference time
- **Grafana**: Dashboards for both LLMOps (model performance, token usage, score trends) and system observability (CPU, memory, throughput)
- **Replaces**: Prometheus + Grafana for application-level monitoring

---

## 5. Notifications & Real-Time Comms

| Service                    | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| **SendGrid**               | Email notifications for HITL approval gates |
| **WhatsApp (Wati/Twilio)** | WhatsApp alerts for critical pipeline events |
| **WebRTC**                 | Real-time pipeline status streaming to UI  |

---

## 6. API Testing

### Postman

- **Use**: Validate all 14 REST endpoints during development and CI smoke tests
- **Collections**: Maintain a Postman collection per API domain (configurator, pipeline, evaluation, deployment)
- **Environment**: Separate Postman environments for `local`, `dev`, `staging`

---

## 7. Error Capture

### Sentry

- **Scope**: Captured in both Next.js frontend and FastAPI backend
- **Security Filter**: Sentry SDK must be configured with a `before_send` scrubber to purge credentials, passwords, and raw LLM prompt templates from stack traces
