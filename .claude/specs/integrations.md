# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Third-Party Integrations - AutoRAG Architect

This document details the configuration, credentials, and failover boundaries for external service integrations.

---

## 1. AI & LLM Model Providers

| Provider      | Service                | Integration Type                        | Fallback Policy                |
| ------------- | ---------------------- | --------------------------------------- | ------------------------------ |
| **Anthropic** | Claude 3 Opus/Sonnet   | Primary reasoning, Agent node decisions | Fallback to OpenAI GPT-4o      |
| **OpenAI**    | text-embedding-3-large | Dense vector embeddings (1536d)         | Fallback to MiniLM local       |
| **Cohere**    | Rerank v3 API          | High-fidelity retrieval re-ranking      | Fallback to BGE-Reranker local |

### Core Provider Abstraction Rule

No agent node is allowed to directly invoke a raw provider SDK (e.g., calling `openai.OpenAI()` or `anthropic.Anthropic()`). All LLM interactions must route through the **AutoRAG LLM Abstraction Layer** to ensure seamless failover and provider swapping.

---

## 2. Ingestion Security & Compliance

### Microsoft Presidio (PII Scanning)

- **Execution**: Pauses ingestion if sensitive customer credentials or personal details are detected in the raw document streams.
- **Scan Targets**: SSN, Credit Cards, API Keys, Private Emails, Password hashes.
- **Failover**: If Presidio goes offline, ingestion fails-safe (stops processing and logs an alert in CloudWatch).

---

## 3. Telemetry & Experiment Tracking

### MLflow

- **Integration**: Every Builder pipeline combination (chunking, embedding, reranker threshold) triggers a unique MLflow run.
- **Logged Parameters**: Chunk size, chunk overlap, embedding model version, retrieval metrics (Hit Rate, MRR).
- **Logged Metrics**: Unified Score, RAGAS Faithfulness, Latency (ms), Query Cost (USD).

### Sentry

- **Scope**: Captured in both Next.js frontend (client/server errors) and FastAPI backend (uncaught execution failures).
- **Security Filter**: Sentry SDK must be configured with a local custom `before_send` scrubber to purge credentials, passwords, and raw LLM prompt templates from stack traces.
