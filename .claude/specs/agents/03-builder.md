# Agent 3: Builder

**Status**: Spec | **Phase**: P4-3 | **Team**: Team 5

---

## Responsibility

Embed document chunks using OpenAI `text-embedding-3-large`, write vectors to the versioned Qdrant collection, and configure HNSW index parameters. The Builder does NOT ingest documents — it consumes pre-chunked artifacts from S3 produced by the Ingestion agent.

---

## Input Schema

```python
class BuilderInput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    collection_name: str         # autorag_{pipeline_id}_{version}
    s3_chunks_uri: str           # s3://bucket/chunks/{pipeline_id}/{version}/
    embedding_model: str = "text-embedding-3-large"
    batch_size: int = 64         # OpenAI embedding batch size
    hnsw_m: int = 16
    hnsw_ef_construct: int = 200
    hnsw_ef_search: int = 128
    x_trace_id: str
```

---

## Output Schema

```python
class BuilderOutput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    collection_name: str
    vectors_written: int
    embedding_model: str
    embedding_dimensions: int    # 1536 for text-embedding-3-large
    duration_ms: float
    cost_usd: float              # estimated OpenAI embedding cost for this run
    x_trace_id: str
```

---

## Failure Modes

| Failure                                   | Classification | Retry Policy                                                                |
| ----------------------------------------- | -------------- | --------------------------------------------------------------------------- |
| OpenAI rate limit                         | Transient      | Explicit graph edge retry with exponential backoff; offload batch to Celery |
| OpenAI API down                           | Transient      | Retry 3× via Celery; dead-letter queue if all fail                          |
| Qdrant write failure                      | Transient      | Celery dead-letter queue — do not inline retry                              |
| Dimension mismatch on existing collection | Hard block     | New collection required — never mutate dimensions                           |
| S3 chunks not found                       | Validation     | Halt; Ingestion agent must complete first                                   |

---

## Retry Policy

Embedding batch failures offloaded to Celery with exponential backoff. Never block the async event loop with inline retries. See MEMORY.md Anti-Patterns.

---

## Telemetry Emitted

| Event                  | When               | Fields                                                             |
| ---------------------- | ------------------ | ------------------------------------------------------------------ |
| Structured log (INFO)  | Each batch written | `batch_index`, `vectors_in_batch`, `collection_name`, `x_trace_id` |
| Structured log (INFO)  | Build complete     | `vectors_written`, `cost_usd`, `duration_ms`, `x_trace_id`         |
| Structured log (ERROR) | Batch failure      | `batch_index`, `error_type`, `x_trace_id`                          |
| MLflow metric          | Build complete     | `embedding_cost_usd`, `vectors_written`, `build_duration_ms`       |

---

## Dependencies

- OpenAI Embeddings API (`text-embedding-3-large`)
- Qdrant client (collection must already exist — created by Ingestion agent)
- AWS S3 (reads chunk artifacts)
- Celery + Redis (async batch processing)
- `organization_id` scopes all Qdrant collection operations
