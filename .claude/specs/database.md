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

---

## 3. Data Lifecycle Policy

Governs retention, archival, deletion, and GDPR compliance for all data stores in AutoRAG Architect.

### 3.1 Retention Schedule

| Data Asset                 | Store                               | Retention                                    | Trigger                       | Owner   |
| -------------------------- | ----------------------------------- | -------------------------------------------- | ----------------------------- | ------- |
| Raw ingested documents     | S3 (`autorag-{env}-ingestion-docs`) | 90 days active; archive to S3 Glacier after  | Pipeline completion           | Team 5  |
| Chunked document artifacts | S3 (`autorag-{env}-chunks`)         | Retained for lifetime of pipeline version    | Pipeline deletion             | Team 5  |
| Vector embeddings          | Qdrant collection                   | Retained until collection explicitly deleted | Pipeline version decommission | Team 6  |
| `pipeline_runs` rows       | PostgreSQL                          | 1 year active; archive to S3 Parquet after   | Automated monthly job         | Team 1  |
| `evaluations` rows         | PostgreSQL                          | 2 years — needed for score trend analysis    | Automated annual job          | Team 2  |
| `audit_log` rows           | PostgreSQL                          | **Permanent — never deleted**                | INSERT ONLY; no archival      | Team 10 |
| LangGraph checkpoints      | PostgreSQL `checkpoints`            | Deleted 7 days after pipeline run completes  | Celery cleanup task           | Team 4  |
| MLflow experiment runs     | MLflow server                       | 1 year; pruned if score < 0.50               | Manual pruning gate           | Team 3  |
| CloudWatch logs            | CloudWatch                          | 90 days (default log group retention)        | AWS log group policy          | Team 1  |
| Sentry error events        | Sentry                              | 90 days (Sentry SaaS default)                | Sentry project config         | Team 10 |

### 3.2 GDPR & PII Handling

| Requirement          | Implementation                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PII never stored raw | Microsoft Presidio masks all PII before any write to S3, Qdrant, PostgreSQL, or LangGraph state                                                                                            |
| Right to erasure     | Customer data deletion request → delete S3 objects + drop Qdrant collection for that `organization_id` + soft-delete `pipelines` rows; `audit_log` entries are retained (legal obligation) |
| Data residency       | All stores inside AWS `ap-south-1` (or region agreed with customer) — no cross-region replication of customer data                                                                         |
| PII in logs          | Sentry scrub rules block PII fields; CloudWatch log groups have no structured PII fields                                                                                                   |
| Consent scope        | Documents ingested only after explicit API call from authenticated `organization_id` owner                                                                                                 |

### 3.3 S3 Lifecycle Rules

Apply via Terraform in `infra/terraform/modules/s3/`:

```hcl
# Raw ingestion docs: active 90d → Glacier 90d → expire 365d
lifecycle_rule {
  id      = "ingestion-docs-lifecycle"
  enabled = true
  transition       { days = 90;  storage_class = "GLACIER" }
  expiration       { days = 365 }
}

# Chunk artifacts: no automatic expiry — deleted on pipeline decommission
lifecycle_rule {
  id      = "chunks-lifecycle"
  enabled = true
  # Chunks are deleted programmatically when pipeline version is decommissioned
}
```

### 3.4 Collection Decommission Procedure

When a pipeline version is retired:

1. Set `pipelines.status = 'decommissioned'` (soft-delete — never hard-delete)
2. Write `audit_log` entry: `action = 'pipeline_decommissioned'`
3. Delete Qdrant collection: `autorag_{pipeline_id}_{version}`
4. Delete S3 chunk prefix: `s3://autorag-{env}-chunks/{pipeline_id}/{version}/`
5. Retain `pipeline_runs`, `evaluations` rows per retention schedule above
6. Do NOT delete `audit_log` entries for the decommissioned pipeline
