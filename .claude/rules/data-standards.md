# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

---

paths:

- backend/app/models/\*\*
- backend/app/rag/\*\*

---

# Data Standards

## 1. Storage Stack (v1.1)

- **PostgreSQL 15**: Pipeline configs, `audit_log`, and **LangGraph Checkpoints**.
- **Redis 7**: Celery broker + transient state.
- **Qdrant**: Vector embeddings (1 collection per pipeline run).
- **MinIO/S3**: Raw documents + chunks + ML artifacts.

## 2. PostgreSQL Standards

- **Primary Keys**: `UUID v7` mandatory for time-sortable GUIDs.
- **Timestamps**: `TIMESTAMP WITH TIME ZONE` (UTC).
- **Audit Log**: Append-only; 11 event types; strictly **INSERT-ONLY**.

## 3. Qdrant Standards

- **Indexing**: `HNSW m=16, ef_construct=200, ef_search=128`.
- **Collection Name**: `autorag_{pipeline_id}_{version}`.
- **Metric**: `Cosine`.
- **Payload**: `chunk_id`, `source_doc_id`, `page_number`, `chunk_strategy` [NEW].

## 4. LangGraph Persistence

- In-flight state must be persisted to the `checkpoints` table.
- PII must be stripped from state objects before checkpointing.
