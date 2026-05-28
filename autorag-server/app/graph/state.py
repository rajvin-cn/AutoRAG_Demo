"""
AutoRAG GraphState — LangGraph State Schema
============================================
Single source of truth for all data flowing through the 9-agent loop.

Rules:
- All agent nodes MUST read from and write to this state object only.
- No agent node may store state in instance variables, globals, or external cache.
- PII must be masked before any field is written here.
- x_trace_id must be propagated unchanged through every node.

Spec: .claude/specs/agents/ (one file per agent)
"""

from __future__ import annotations

from typing import Any, Literal, TypedDict


class GraphState(TypedDict, total=False):
    """
    Shared state object for the AutoRAG 9-agent LangGraph loop.

    All fields are optional (total=False):
    - nodes only write the fields they produce
    - additive schema evolution remains backward compatible
    """

    # ─────────────────────────────────────────────────────────────
    # Schema Metadata
    # ─────────────────────────────────────────────────────────────

    state_version: str                 # e.g. "v1"

    # ─────────────────────────────────────────────────────────────
    # Identity & Tracing
    # ─────────────────────────────────────────────────────────────

    run_id: str                        # UUID v7 — unique per pipeline run
    pipeline_id: str                   # UUID v7 — which pipeline config
    pipeline_version: str              # e.g. "v1.3"

    organization_id: str               # UUID v7 — multi-tenant scoping

    x_trace_id: str                    # propagated FastAPI trace ID

    # ─────────────────────────────────────────────────────────────
    # Checkpoint Metadata
    # ─────────────────────────────────────────────────────────────

    checkpoint_id: str                 # checkpoint identifier
    checkpoint_timestamp: str          # ISO timestamp

    # ─────────────────────────────────────────────────────────────
    # Execution Trace
    # ─────────────────────────────────────────────────────────────

    execution_trace: list[dict[str, Any]]
    """
    Example:
    [
        {
            "node": "retriever",
            "timestamp": "2026-05-27T18:45:22Z",
            "latency_ms": 142,
            "status": "success",
            "retry_count": 0,
        }
    ]
    """

    # ─────────────────────────────────────────────────────────────
    # Input (Agent 2 — Query Rewriter)
    # ─────────────────────────────────────────────────────────────

    raw_query: str                     # original user query
    rewritten_query: str               # rewritten query

    query_embedding: list[float]       # embedding vector

    # ─────────────────────────────────────────────────────────────
    # Retrieval (Agent 3 — Builder)
    # ─────────────────────────────────────────────────────────────

    retrieved_chunks: list[dict[str, Any]]

    hyde_document: str

    retrieval_strategy: Literal[
        "dense",
        "hybrid",
        "rerank",
        "hyde",
    ]

    # ─────────────────────────────────────────────────────────────
    # Context Compression (Agent 4)
    # ─────────────────────────────────────────────────────────────

    compressed_context: str

    token_count: int

    # ─────────────────────────────────────────────────────────────
    # Generation
    # ─────────────────────────────────────────────────────────────

    generated_answer: str

    llm_provider_used: Literal[
        "gemini-flash-3.5",
        "kimi-k2.6",
        "gemini-3.5",
    ]

    # ─────────────────────────────────────────────────────────────
    # Evaluation (Agent 5 — Evaluator)
    # ─────────────────────────────────────────────────────────────

    unified_score: float

    ragas_metrics: dict[str, float]

    faithfulness: float

    adversarial_pass_rate: float

    latency_p95_ms: int

    cost_per_query_usd: float

    # ─────────────────────────────────────────────────────────────
    # Observation (Agent 6 — Observer)
    # ─────────────────────────────────────────────────────────────

    error_rate: float

    quality_trend: Literal[
        "improving",
        "stable",
        "degrading",
    ]

    alert_triggered: bool

    # ─────────────────────────────────────────────────────────────
    # Diagnosis (Agent 7 — Diagnoser)
    # ─────────────────────────────────────────────────────────────

    failure_type: Literal[
        "F-01",
        "F-02",
        "F-03",
        "F-04",
        "F-05",
    ]

    confidence: float

    remediation_hint: str

    root_cause_analysis: str

    # ─────────────────────────────────────────────────────────────
    # Improvement (Agent 8 — Improver)
    # ─────────────────────────────────────────────────────────────

    variant_config: dict[str, Any]

    variant_id: str

    # ─────────────────────────────────────────────────────────────
    # Deployment (Agent 9 — Deployer)
    # ─────────────────────────────────────────────────────────────

    ecr_image_uri: str

    blue_task_arn: str

    green_task_arn: str

    deploy_status: Literal[
        "success",
        "rolled_back",
        "failed",
    ]

    active_task_arn: str

    rollback_reason: str | None

    # ─────────────────────────────────────────────────────────────
    # Human-in-the-Loop Gate
    # ─────────────────────────────────────────────────────────────

    approval_required: bool

    approval_token: str | None

    # ─────────────────────────────────────────────────────────────
    # Safety & Guardrails
    # ─────────────────────────────────────────────────────────────

    guardrail_blocked: bool

    guardrail_block_reason: Literal[
        "prompt_injection",
        "hallucination",
        "unsafe_output",
        "policy_violation",
        "pii_detected",
    ] | None