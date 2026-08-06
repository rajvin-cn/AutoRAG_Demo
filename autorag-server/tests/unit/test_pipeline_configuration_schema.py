"""Regression tests for the canonical PipelineConfiguration schema (ADR-013).

Covers the one behavior most likely to silently regress: the backward-
compatibility guarantee that a config_snapshot written before this schema
existed is never mistaken for a real schema_version="1.0" document.
"""

from __future__ import annotations

from app.schemas.pipeline_configuration import (
    SCHEMA_VERSION,
    PipelineConfiguration,
    is_legacy_snapshot,
)


def test_default_configuration_has_correct_schema_version() -> None:
    config = PipelineConfiguration()
    assert config.metadata.schema_version == SCHEMA_VERSION == "1.0"


def test_default_configuration_matches_real_dedicated_column_defaults() -> None:
    """chunk_strategy/chunk_size/chunk_overlap/retrieval_k/embedding_model
    defaults here must match the real defaults elsewhere in the codebase
    (app/graph/nodes/improver.py's _DEFAULT_CONFIG) -- a silent drift here
    would mean the canonical schema's "default" pipeline doesn't actually
    match what a real pipeline gets on creation."""
    config = PipelineConfiguration()
    assert config.chunking.chunk_strategy == "semantic"
    assert config.chunking.chunk_size == 512
    assert config.chunking.chunk_overlap == 64
    assert config.retrieval.retrieval_k == 10
    assert config.embeddings.embedding_model == "gemini-embedding-2"


def test_planned_fields_are_not_present_on_retrieval_config() -> None:
    """dense_weight/hybrid_ratio are ADR-013 §2's Planned fields -- confirmed
    absent from RetrievalConfig entirely (not just unset), since a Planned
    field must not appear anywhere a real config could be mistaken for
    persisting it."""
    config = PipelineConfiguration()
    assert not hasattr(config.retrieval, "dense_weight")
    assert not hasattr(config.retrieval, "hybrid_ratio")


def test_is_legacy_snapshot_true_for_none() -> None:
    assert is_legacy_snapshot(None) is True


def test_is_legacy_snapshot_true_for_empty_dict() -> None:
    assert is_legacy_snapshot({}) is True


def test_is_legacy_snapshot_true_for_pre_adr013_shape() -> None:
    """The real ad-hoc shape written by pipeline_service.py before this ADR:
    {"chunk_strategy": ..., "embedding_model": ...} with no metadata key at
    all -- must be recognized as legacy, never silently treated as v1.0."""
    legacy = {"chunk_strategy": "semantic", "embedding_model": "gemini-embedding-2"}
    assert is_legacy_snapshot(legacy) is True


def test_is_legacy_snapshot_false_for_real_v1_document() -> None:
    config = PipelineConfiguration(metadata={"schema_version": "1.0", "source": "configurator"})
    assert is_legacy_snapshot(config.model_dump()) is False


def test_is_legacy_snapshot_true_for_malformed_metadata() -> None:
    """metadata present but not a dict, or missing schema_version -- still
    legacy, never assumed to be v1.0 just because a metadata key exists."""
    assert is_legacy_snapshot({"metadata": "not-a-dict"}) is True
    assert is_legacy_snapshot({"metadata": {"source": "configurator"}}) is True
