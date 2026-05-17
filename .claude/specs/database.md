# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Database Schema & Models - AutoRAG Architect

This document specifies the schema definitions and vector indexing conventions for both **PostgreSQL** (Operational System of Record) and **Qdrant** (Vector Database).

---

## 1. PostgreSQL Schema (Relational System of Record)

All transactional, operational, and auditing data is stored inside a highly secure PostgreSQL database.

```mermaid
erDiagram
    pipelines ||--o{ pipeline_runs : executes
    pipeline_runs ||--o{ evaluations : assesses
    pipeline_runs ||--o{ deployments : manages
    pipelines ||--o{ audit_log : tracks
```

### Critical Tables Overview

#### `pipelines`

Tracks the global configurations, chunking parameters, and embedding providers.

```sql
CREATE TABLE pipelines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    version VARCHAR(50) NOT NULL,
    chunk_strategy VARCHAR(100) NOT NULL, -- Semantic, Hierarchical, Late
    embedding_model VARCHAR(255) NOT NULL, -- text-embedding-3-large
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### `pipeline_runs`

Tracks individual agent loop execution instances.

```sql
CREATE TABLE pipeline_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES pipelines(id),
    status VARCHAR(50) NOT NULL, -- running, completed, failed
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE
);
```

#### `evaluations`

Stores the results of the 3-Layer Evaluation system (Unified Score, RAGAS, Adversarial).

```sql
CREATE TABLE evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID REFERENCES pipeline_runs(id),
    unified_score NUMERIC(4, 3) NOT NULL, -- Weight-based score
    ragas_score JSONB, -- Context precision, Context recall, Faithfulness
    adversarial_failures INT DEFAULT 0,
    explanation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### `audit_log` (CRITICAL RULE)

Tracks operational, security, and lifecycle mutations.

- **RULE**: **INSERT ONLY**. This table is immutable. No updates or deletions are permitted under any condition.

```sql
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES pipelines(id),
    action VARCHAR(255) NOT NULL,
    actor VARCHAR(255) NOT NULL,
    payload JSONB NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 2. Qdrant Vector Collection Standards

Every pipeline run requires robust vector isolation to support clean rollbacks and safe deployments.

### Collection Naming Convention

Every pipeline version has its own dedicated collection named:

```
autorag_{pipeline_id}_{version}
```

### Embedding Standards

- **Primary Vector Config**: OpenAI `text-embedding-3-large` (1536 dimensions).
- **Fallback Vector Config**: Local `MiniLM-L6-v2` (384 dimensions).
- **RULE**: If a pipeline's embedding dimensions change, a new collection MUST be initialized. Mutating dimensions in an existing collection is strictly forbidden.
