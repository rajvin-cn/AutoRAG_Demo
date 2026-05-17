# Agent 1: Ingestion

**Status**: Spec | **Phase**: P3-5, P3-6 | **Team**: Team 5 + Team 7

---

## Responsibility

Parse raw documents, apply Microsoft Presidio PII masking, apply the configured chunking strategy, upload raw and chunked artifacts to S3, and write embeddings to Qdrant.

---

## Input Schema

```python
class IngestionInput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    s3_source_uri: str           # s3://bucket/path/to/document.pdf
    chunk_strategy: Literal["semantic", "hierarchical", "late"]
    chunk_size: int = 1024       # parent chunk size (tokens)
    child_chunk_size: int = 128  # hierarchical child size (tokens)
    x_trace_id: str              # propagated from API request
```

---

## Output Schema

```python
class IngestionOutput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    collection_name: str         # autorag_{pipeline_id}_{version}
    chunks_indexed: int
    pii_entities_masked: int
    s3_chunks_uri: str           # s3://bucket/chunks/{pipeline_id}/{version}/
    duration_ms: float
    x_trace_id: str
```

---

## Failure Modes

| Failure                  | Classification | Retry Policy                                                        |
| ------------------------ | -------------- | ------------------------------------------------------------------- |
| S3 read timeout          | Transient      | Retry via explicit graph edge — max 3 attempts, 5s backoff          |
| Presidio scan error      | Transient      | Retry once; if fails, halt and emit `agent.health_degraded` webhook |
| PII detected post-mask   | Hard block     | Do not proceed — emit `repository.indexed` with `status: pii_block` |
| Qdrant write failure     | Transient      | Offload to Celery dead-letter queue; do not inline retry            |
| Unsupported file type    | Validation     | Return error immediately — no retry                                 |
| Chunk size exceeds limit | Validation     | Return error immediately — no retry                                 |

---

## Retry Policy

All retries modeled as explicit LangGraph graph edges — no inline `try/except` retry loops inside the node function. See MEMORY.md L-001.

---

## Telemetry Emitted

| Event                   | When                                     | Fields                                                            |
| ----------------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| `repository.indexed`    | Successful completion                    | `pipeline_id`, `chunks_indexed`, `collection_name`, `duration_ms` |
| `agent.health_degraded` | Presidio failure or Qdrant write failure | `pipeline_id`, `error_type`, `x_trace_id`                         |
| Structured log (INFO)   | Each chunk batch written                 | `batch_size`, `collection_name`, `x_trace_id`                     |
| Structured log (ERROR)  | Any failure                              | `error_type`, `error_message`, `x_trace_id`                       |

---

## Dependencies

- Microsoft Presidio (PII masking — mandatory before any write)
- AWS S3 client
- Qdrant client (`apps/backend/app/services/qdrant_client.py`)
- OpenAI embeddings (via Builder agent — Ingestion writes chunks; Builder embeds)
- `organization_id` must be present — scopes all Qdrant writes
