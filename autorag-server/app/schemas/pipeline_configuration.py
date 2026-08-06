"""Canonical Pipeline Configuration schema (ADR-013, 07-Aug-2026, revised
same day after a live-configuration trace -- see ADR-013's Revision History).

Single source of truth for pipeline configuration, persisted into the
already-real `pipeline_versions.config_snapshot` JSONB column (no DB
migration -- see ADR-013's "Database Changes" section). Configurator,
Improver, Compare, and Deploy all read/write this shape instead of each
maintaining an independent, drifting config model.

Field status discipline (ADR-013 governance rule, §1c): every field is
Active, Experimental, or Deprecated. A field may only be Active if it (1) is
persisted here, (2) is consumed by at least one real runtime component, and
(3) is reproduced in Compare/Deploy. Satisfying only (1) is Experimental.
`dense_weight`/`hybrid_ratio` are the standing Deprecated example -- traced
to `autorag-client/lib/wizard.ts`, confirmed dead code (only its own test
file imports it; the real Configurator page never does), never real product
surface. They are not fields on this model at all -- not kept as hidden
placeholders. A future "Hybrid Retrieval Weight Tuning" ADR would introduce
them fresh, with real RerankService/SearchService consumption specified,
not just re-add them here.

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

    chunk_strategy: str = "semantic"  # Active -- ingestion.py
    chunk_size: int = 512  # Active -- ingestion.py:87
    # Active -- canonical name (ingestion.py:93); Improver's internal delta
    # dict previously used "overlap" -- ADR-013 §2 naming-drift fix.
    chunk_overlap: int = 64
    # Experimental -- only meaningful for hierarchical chunking; not yet read
    # by a runtime consumer independent of chunk_size.
    child_chunk_size: int | None = None


class RetrievalConfig(BaseModel):
    """Owner: Configurator (all Active fields) + Improver (`rerank_top_k`,
    Experimental) -- ADR-013 §1b.

    dense_weight/hybrid_ratio are deliberately NOT fields here -- see this
    module's docstring. They were never real product surface.
    """

    # Active -- canonical name (builder.py:76, query.py:70); Configurator's
    # real payload key was "top_k" and Improver's internal dict key was
    # "k_value" -- both normalize here (ADR-013 §2).
    retrieval_k: int = 10
    # Active -- Configurator-only today (builder.py:78, query.py:68).
    retrieval_mode: Literal["dense", "hybrid"] = "hybrid"
    # Active -- Configurator-only today (builder.py:77).
    hyde_enabled: bool = False
    # Active -- verified 07-Aug-2026 via full-repo grep: builder.py:79,273
    # and query.py:69,157,160 both read variant_config.get("reranker_enabled",
    # True) and genuinely skip the reranking stage when False. The narrower
    # real bug (fixed in this rollout) is app/routes/configurator.py:140
    # hardcoding True in one derived-config helper, discarding the wizard's
    # real selection there specifically.
    reranker_enabled: bool = True
    # Experimental -- persisted by Improver's _VARIANT_PLAYBOOK today;
    # RerankService doesn't read this from config_snapshot yet.
    rerank_top_k: int | None = None


class EmbeddingsConfig(BaseModel):
    """Owner: Configurator + Improver (ADR-013 §1b)."""

    embedding_model: str = "gemini-embedding-2"  # Active -- resolve_gemini()/embedding pipeline


class GenerationConfig(BaseModel):
    """Owner: Configurator (all Active fields) + Improver (`prompt_template_version`,
    Experimental) -- ADR-013 §1b."""

    # Active -- Configurator-only today (query.py:194, as preferred_provider).
    llm_provider: str | None = None
    # Active -- Configurator-only today (query.py:193).
    temperature: float | None = None
    # Active -- Configurator-only today (query.py:192).
    max_tokens: int | None = None
    # Experimental -- persisted by Improver's _VARIANT_PLAYBOOK today, but
    # evaluator.py's generation prompt doesn't branch on this value yet.
    prompt_template_version: str | None = None


class EvaluationConfig(BaseModel):
    """Owner: none yet -- Experimental (ADR-013 §1b)."""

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

    @staticmethod
    def normalize_snapshot(config_snapshot: dict | None) -> dict | None:
        """ADR-013 Step 4: the ONE place legacy flat-key normalization
        happens -- see the module-level `normalize_snapshot()` below for the
        implementation. Exposed here too so callers write
        `PipelineConfiguration.normalize_snapshot(...)`, keeping
        normalization part of the schema's own contract rather than a
        free-floating helper. Every consumer of a persisted config_snapshot
        (PipelineService.get_active_config(), .list_versions_with_scores(),
        app/graph/nodes/improver.py's improver_node()) calls this -- there is
        no second implementation anywhere else in the codebase."""
        return normalize_snapshot(config_snapshot)


def is_legacy_snapshot(config_snapshot: dict | None) -> bool:
    """True when a config_snapshot predates ADR-013 (no schema_version key) --
    readers must treat this as the old ad-hoc shape, never reinterpret it as
    schema_version="1.0" (ADR-013's backward-compatibility guarantee)."""
    if not config_snapshot:
        return True
    metadata = config_snapshot.get("metadata")
    return not (isinstance(metadata, dict) and metadata.get("schema_version") == SCHEMA_VERSION)


# ADR-013 Step 4 (07-Aug-2026): every real writer today (Configurator's
# finalize_draft(), create_version(), Improver's _VARIANT_PLAYBOOK) persists
# a FLAT dict (chunk_strategy/chunk_size/chunk_overlap/retrieval_k/... at the
# top level), not the nested {chunking:{...}, retrieval:{...}} shape above --
# migrating every writer AND every reader (lib/pipeline-history.ts,
# lib/variant.ts, ImproverAgentOutput.tsx's changed_fields lookups all expect
# flat keys) to the nested shape is out of scope here. What Step 4 actually
# needs is the ADR-013 §2 naming-drift fix (retrieval_k/chunk_overlap vs.
# k_value/top_k/overlap) applied in exactly ONE place instead of three
# (previously: app/graph/nodes/improver.py's _cfg_get()/_normalize_config_keys(),
# duplicated nowhere else -- Compare and CurrentConfiguration had NO
# normalization at all, which was the real Step 4 regression this closes).
RENAMED_KEYS: dict[str, tuple[str, ...]] = {
    "retrieval_k": ("k_value", "top_k"),
    "chunk_overlap": ("overlap",),
}


def normalize_snapshot(config_snapshot: dict | None) -> dict | None:
    """Collapse any legacy flat key names (ADR-013 SS2) onto their canonical
    name. `None` passes through unchanged (never fabricates a default config
    for a pipeline/version that genuinely has none persisted yet). A
    snapshot already using canonical names is returned with the same values,
    new dict. The single normalization implementation for every consumer --
    PipelineService.get_active_config(), PipelineService.list_versions_with_scores(),
    and app/graph/nodes/improver.py's improver_node() all call this instead
    of maintaining their own copy."""
    if config_snapshot is None:
        return None
    result = dict(config_snapshot)
    for canonical, legacy_keys in RENAMED_KEYS.items():
        if canonical not in result:
            for legacy in legacy_keys:
                if legacy in result:
                    result[canonical] = result[legacy]
                    break
        for legacy in legacy_keys:
            result.pop(legacy, None)
    return result
