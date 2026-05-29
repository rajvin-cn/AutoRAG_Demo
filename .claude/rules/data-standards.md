# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

---

paths:

- autorag-server/app/models/\*\*
- autorag-server/app/rag/\*\*

---

# Data Standards

## 1. Storage Stack (v3.0)

- **Supabase PostgreSQL**: Pipeline configs, `audit_log`, and **LangGraph Checkpoints** — managed PostgreSQL, no self-hosted RDS.
- **Redis**: Async task queue + transient state + LangGraph checkpoint caching (ElastiCache or self-hosted).
- **Supabase Vector (pgvector)**: Vector embeddings — 1 table per pipeline version (`autorag_{pipeline_id}_{version}`).
- **Supabase Storage**: Raw documents + chunks + pipeline snapshots — replaces S3/MinIO.

## 2. Supabase PostgreSQL Standards

- **Primary Keys**: `UUID v7` mandatory for time-sortable GUIDs.
- **Timestamps**: `TIMESTAMP WITH TIME ZONE` (UTC).
- **Audit Log**: Append-only; 11 event types; strictly **INSERT-ONLY**.
- **Client**: Use Supabase Python SDK or `asyncpg` with Supabase connection string from AWS Secrets Manager.

## 3. Supabase Vector (pgvector) Standards

- **Indexing**: `HNSW m=16, ef_construct=200, ef_search=128` via pgvector.
- **Table Name**: `autorag_{pipeline_id}_{version}` — frozen naming, do not deviate.
- **Metric**: `Cosine`.
- **Metadata Columns**: `chunk_id`, `source_doc_id`, `page_number`, `chunk_strategy` — mandatory on every row.
- **Embedding Model**: Gemini Embedding 2 — if the model changes, a NEW table must be created.

## 4. LangGraph Persistence

- In-flight state must be persisted to the `checkpoints` table in Supabase PostgreSQL.
- PII must be stripped from state objects before checkpointing.
