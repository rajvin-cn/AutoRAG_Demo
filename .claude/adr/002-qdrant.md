# ADR-002: Qdrant as Vector Database

> ⚠️ **SUPERSEDED** — This decision was superseded by **[ADR-005: Supabase as Unified Data Platform](005-supabase.md)** (v3.0, 29-May-2026).
> Qdrant has been replaced by **Supabase Vector (pgvector)**. Do not implement new vector stores using Qdrant.

**Status**: Superseded | **Date**: 29-May-2026
**Deciders**: Mahesh Kumar, Bhavesh Patel

## Decision

Use Qdrant as the vector database for all embedding storage and retrieval, deployed as a self-hosted cluster in AWS private subnets.

## Rationale

- Qdrant supports per-collection isolation natively — critical for the `autorag_{pipeline_id}_{version}` naming scheme that enables zero-downtime blue/green pipeline swaps
- HNSW indexing (`m=16, ef_construct=200`) delivers the Recall@5 >= 0.85 target at production scale without managed-service vendor lock-in
- Payload filtering on `chunk_strategy`, `source_uri`, and `page_number` fields is first-class, enabling the metadata-rich retrieval the RAG pipeline requires
- Self-hosted on EC2 behind an NLB keeps data inside the VPC — no data egress to external managed services

## Consequences

- Never mutate a collection in production; always create a new versioned collection (`autorag_{pipeline_id}_{version}`)
- Cosine similarity metric is the project standard — do not mix metric types across collections
- Collection naming convention is enforced by the Deployer agent; deviations break rollback logic

## See Also

- [rules/50-rag-system.md](../rules/50-rag-system.md) — Qdrant payload and indexing standards
- [rules/data-standards.md](../rules/data-standards.md) — collection naming and HNSW config
- [specs/database.md](../specs/database.md) — full Qdrant spec


