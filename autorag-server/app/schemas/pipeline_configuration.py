"""Canonical Pipeline Configuration schema (ADR-013, 07-Aug-2026).

Single source of truth for pipeline configuration, persisted into the
already-real `pipeline_versions.config_snapshot` JSONB column (no DB
migration -- see ADR-013's "Database Changes" section). Configurator,
Improver, Compare, and Deploy all read/write this shape instead of each
maintaining an independent, drifting config model.

Field status discipline (ADR-013 governance rule, §1c): every field is
Active, Experimental, or Planned. A field may only be Active if it (1) is
persisted here, (2) is consumed by at least one real runtime component, and
(3) is reproduced in Compare/Deploy. Satisfying only (1) is Experimental.
Satisfying none is Planned -- Planned fields must never appear in a
user-facing configuration UI (ADR-013 §1a/§2 -- dense_weight/hybrid_ratio
are the current Planned fields, removed from the Configurator wizard's UI
as part of this same rollout).

Backward compatibility: `schema_version` is the only mandatory metadata
field. Any `config_snapshot` written before this schema existed has no
`schema_version` key at all -- readers must treat that as legacy shape and
fall back to defensive `.get()` reads (see app/services/pipeline_service.py
and lib/variant.ts's extractConfig() on the frontend), never silently
reinterpret an old row as schema_version="1.0".
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

SCHEMA_VERSION: Literal["1.0"] = "1.0"


class ChunkingConfig(BaseModel):
    """Owner: Configurator + Improver (ADR-013 §1b)."""

    chunk_strategy: str = "semantic"  # Active -- ingestion_node/compressor.py
    chunk_size: int = 512  # Active -- compressor.py's _compress_chunks() token budget
    chunk_overlap: int = 64  # Active -- chunking logic (builder/ingestion)
    # Experimental -- only meaningful for hierarchical chunking; not yet read
    # by a runtime consumer independent of chunk_size.
    child_chunk_size: int | None = None


class RetrievalConfig(BaseModel):
    """Owner: Configurator + Improver (ADR-013 §1b).

    dense_weight/hybrid_ratio are deliberately NOT fields here -- ADR-013
    §2 classifies them Planned (zero backend consumers, confirmed via a
    full-repo grep) and removes them from the Configurator UI in this same
    rollout. They re-enter this model only if a future "Hybrid Retrieval
    Weight Tuning" ADR actually wires them into RerankService/SearchService.
    """

    retrieval_k: int = 10  # Active -- SearchService/BuilderService's real top-k retrieval call
    # Experimental -- persisted once the widened _VARIANT_PLAYBOOK proposes
    # it (ADR-013 §4); RerankService needs to actually read this from
    # config_snapshot rather than a fixed default before it can be Active.
    rerank_top_k: int | None = None
    # Experimental -- same: RerankService's Cohere/BGE fallback selection
    # needs to read this instead of always attempting rerank.
    reranker_enabled: bool | None = None


class EmbeddingsConfig(BaseModel):
    """Owner: Configurator + Improver (ADR-013 §1b)."""

    embedding_model: str = "gemini-embedding-2"  # Active -- resolve_gemini()/embedding pipeline


class GenerationConfig(BaseModel):
    """Owner: Configurator; Improver reads only (ADR-013 §1b/§4)."""

    # Experimental -- persisted by Improver's _VARIANT_PLAYBOOK today, but
    # evaluator.py's generation prompt doesn't yet branch on this value.
    prompt_template_version: str | None = None
    # Experimental -- Configurator's existing preferred_provider wiring is
    # real, not yet expressed under this canonical field name.
    llm_provider_order: str | None = None


class EvaluationConfig(BaseModel):
    """Owner: Configurator (ADR-013 §1b)."""

    # Experimental -- ADR-012's real JUDGE_PROVIDER_ORDER exists as a global
    # env var today, not yet a per-pipeline override read from here.
    judge_provider_order: str | None = None


class PipelineConfigurationMetadata(BaseModel):
    """Mandatory -- see this file's backward-compatibility note above."""

    schema_version: Literal["1.0"] = SCHEMA_VERSION
    source: Literal["configurator", "improver", "manual"] = "manual"


class PipelineConfiguration(BaseModel):
    """The canonical config_snapshot shape (ADR-013).

    chunk_strategy/chunk_size/chunk_overlap/retrieval_k/embedding_model are
    ALSO real, typed, dedicated columns on pipeline_versions -- this model
    still includes them (nested under their section) so config_snapshot
    remains a complete, self-describing document even though those five
    values are duplicated onto dedicated columns for query/index purposes.
    """

    metadata: PipelineConfigurationMetadata = Field(default_factory=PipelineConfigurationMetadata)
    chunking: ChunkingConfig = Field(default_factory=ChunkingConfig)
    retrieval: RetrievalConfig = Field(default_factory=RetrievalConfig)
    embeddings: EmbeddingsConfig = Field(default_factory=EmbeddingsConfig)
    generation: GenerationConfig = Field(default_factory=GenerationConfig)
    evaluation: EvaluationConfig = Field(default_factory=EvaluationConfig)


def is_legacy_snapshot(config_snapshot: dict | None) -> bool:
    """True when a config_snapshot predates ADR-013 (no schema_version key) --
    readers must treat this as the old ad-hoc shape, never reinterpret it as
    schema_version="1.0" (ADR-013's backward-compatibility guarantee)."""
    if not config_snapshot:
        return True
    metadata = config_snapshot.get("metadata")
    return not (isinstance(metadata, dict) and metadata.get("schema_version") == SCHEMA_VERSION)
