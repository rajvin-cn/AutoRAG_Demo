"""LangGraph GraphState — shared orchestration schema for the 9-agent loop.

AUTHORITATIVE LOCATION: app/core/state.py
app/graph/state.py is a backward-compatibility re-export shim.

This is the SINGLE SOURCE OF TRUTH for all state flowing between agent nodes.
See .claude/rules/graph-state-governance.md for field ownership rules.

LOCKED: No field may be added or removed without team-wide coordination.
Any change requires architecture review (BLK-004).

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

    Field ownership (see graph-state-governance.md Rule 2):
    | Node            | Writes                                                    |
    |-----------------|-----------------------------------------------------------|
    | API boundary    | run_id, pipeline_id, organization_id, x_trace_id          |
    | Query Rewriter  | rewritten_query, query_embedding                          |
    | Builder         | retrieved_chunks, hyde_document, retrieval_strategy       |
    | Compressor      | compressed_context, token_count                           |
    | Evaluator       | unified_score, ragas_metrics, faithfulness, adversarial_* |
    | Observer        | error_rate, quality_trend, alert_triggered                |
    | Diagnoser       | failure_type, confidence, remediation_hint                |
    | Improver        | variant_config, variant_id                                |
    | Deployer        | ecr_image_uri, blue/green task ARNs, deploy_status        |
    """

    # ─────────────────────────────────────────────────────────────
    # Schema Metadata
    # ─────────────────────────────────────────────────────────────

    state_version: str                  # e.g. "v1"

    # ─────────────────────────────────────────────────────────────
    # Identity & Tracing  [API boundary — read-only for all nodes]
    # ─────────────────────────────────────────────────────────────

    run_id: str                         # UUID v7 — unique per pipeline run
    pipeline_id: str                    # UUID v7 — which pipeline config
    pipeline_version: str               # e.g. "v1.3"

    organization_id: str                # UUID v7 — multi-tenant scoping

    x_trace_id: str                     # propagated FastAPI X-Trace-ID header

    # ─────────────────────────────────────────────────────────────
    # Checkpoint Metadata
    # ─────────────────────────────────────────────────────────────

    checkpoint_id: str                  # checkpoint identifier
    checkpoint_timestamp: str           # ISO 8601 UTC timestamp

    # ─────────────────────────────────────────────────────────────
    # Execution Trace  [appended by EVERY node — Rule 5]
    # ─────────────────────────────────────────────────────────────

    execution_trace: list[dict[str, Any]]
    """
    Each entry shape:
    {
        "node": "retriever",
        "timestamp": "2026-05-27T18:45:22Z",
        "latency_ms": 142,
        "status": "success",      # success | failed | retried
        "retry_count": 0,
    }
    """

    # ─────────────────────────────────────────────────────────────
    # Input  [Agent 2 — Query Rewriter]
    # ─────────────────────────────────────────────────────────────

    raw_query: str                      # original user query (PII-masked before insertion)
    rewritten_query: str                # improved query from Query Rewriter

    query_embedding: list[float]        # embedding vector (768-dim, gemini-embedding-2)

    # ─────────────────────────────────────────────────────────────
    # Retrieval  [Agent 3 — Builder — 4-stage retrieval stack]
    # ─────────────────────────────────────────────────────────────

    retrieved_chunks: list[dict[str, Any]]  # top-k ranked chunks with scores

    hyde_document: str                  # hypothetical document (HyDE stage)

    retrieval_strategy: Literal[
        "dense",
        "hybrid",
        "rerank",
        "hyde",
    ]

    # ─────────────────────────────────────────────────────────────
    # Context Compression  [Agent 4 — Compressor]
    # ─────────────────────────────────────────────────────────────

    compressed_context: str             # token-budget-trimmed context string

    token_count: int                    # total tokens in compressed context

    # ─────────────────────────────────────────────────────────────
    # Generation
    # ─────────────────────────────────────────────────────────────

    generated_answer: str               # LLM-generated answer

    llm_provider_used: Literal[
        "gemini-flash-3.5",
        "kimi-k2.6",
        "gemini-3.5",
    ]

    # ─────────────────────────────────────────────────────────────
    # Evaluation  [Agent 5 — Evaluator — 3-layer stack]
    # ─────────────────────────────────────────────────────────────

    unified_score: float                # 0.0–1.0 composite score
                                        # formula: 0.25R + 0.35Q + 0.25F - 0.10L - 0.05C

    ragas_metrics: dict[str, float]     # full RAGAS metric breakdown

    faithfulness: float                 # RAGAS faithfulness — < 0.5 = hard block
                                        # Non-bypassable. See: evaluator-standards.md Rule 6

    adversarial_pass_rate: float        # 1.0 = all 10 adversarial Q&A passed

    latency_p95_ms: int                 # p95 query latency in milliseconds

    cost_per_query_usd: float           # estimated cost per query (USD)

    # ─────────────────────────────────────────────────────────────
    # Observation  [Agent 6 — Observer]
    # ─────────────────────────────────────────────────────────────

    error_rate: float                   # rolling error rate (> 1% triggers rollback)

    quality_trend: Literal[
        "improving",
        "stable",
        "degrading",
    ]

    alert_triggered: bool               # True if any alert threshold breached

    # ─────────────────────────────────────────────────────────────
    # Diagnosis  [Agent 7 — Diagnoser]
    # ─────────────────────────────────────────────────────────────

    failure_type: Literal[
        "F-01",   # Retrieval Miss — low recall
        "F-02",   # Context Overflow — truncated context
        "F-03",   # Hallucination — low faithfulness
        "F-04",   # Answer Incompleteness — low quality
        "F-05",   # Latency Spike — p95 > 3s
    ]

    confidence: float                   # Diagnoser confidence in failure_type

    remediation_hint: str               # Suggested fix for the Improver

    root_cause_analysis: str            # Human-readable explanation

    # ─────────────────────────────────────────────────────────────
    # Improvement  [Agent 8 — Improver]
    # ─────────────────────────────────────────────────────────────

    variant_config: dict[str, Any]      # improved hyperparameter config delta

    variant_id: str                     # UUID v7 for the new pipeline variant

    # ─────────────────────────────────────────────────────────────
    # Deployment  [Agent 9 — Deployer]
    # ─────────────────────────────────────────────────────────────

    ecr_image_uri: str                  # immutable SHA-tagged ECR image URI

    blue_task_arn: str                  # currently live ECS task ARN
    green_task_arn: str                 # new ECS task ARN being promoted

    deploy_status: Literal[
        "success",
        "rolled_back",
        "failed",
    ]

    active_task_arn: str                # ARN of the currently serving task

    rollback_reason: str | None         # Populated if deploy_status == "rolled_back"

    # ─────────────────────────────────────────────────────────────
    # Human-in-the-Loop Gate
    # ─────────────────────────────────────────────────────────────

    approval_required: bool             # True when 0.70 <= score < 0.85

    approval_token: str | None          # Signed approval token from HITL reviewer

    # ─────────────────────────────────────────────────────────────
    # Safety & Guardrails  [blocks propagate across all nodes]
    # ─────────────────────────────────────────────────────────────

    guardrail_blocked: bool             # If True — STOP. No output delivered.
                                        # See: ai-guardrails.md Rule 1

    guardrail_block_reason: Literal[
        "prompt_injection",
        "hallucination",
        "unsafe_output",
        "policy_violation",
        "pii_detected",
    ] | None


def initial_state(
    run_id: str,
    pipeline_id: str,
    organization_id: str,
    x_trace_id: str,
    raw_query: str | None = None,
    pipeline_version: str = "v1",
) -> GraphState:
    """Return a zero-value GraphState for starting a new pipeline run."""
    return GraphState(
        state_version="v1",
        run_id=run_id,
        pipeline_id=pipeline_id,
        pipeline_version=pipeline_version,
        organization_id=organization_id,
        x_trace_id=x_trace_id,
        raw_query=raw_query or "",
        execution_trace=[],
        guardrail_blocked=False,
        guardrail_block_reason=None,
        approval_required=False,
        approval_token=None,
    )
