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

from typing import Any, TypedDict


class GraphState(TypedDict, total=False):
    """
    Shared state object for the AutoRAG 9-agent LangGraph loop.
    All fields are optional (total=False) — nodes only write the fields they produce.
    """

    # ── Identity & Tracing ────────────────────────────────────────────────
    run_id: str                        # UUID v7 — unique per pipeline run
    pipeline_id: str                   # UUID v7 — which pipeline config
    pipeline_version: str              # e.g. "v1.3"
    organization_id: str               # UUID v7 — multi-tenant scoping
    x_trace_id: str                    # X-Trace-ID propagated from FastAPI → audit_log

    # ── Input (Agent 2 — Query Rewriter) ─────────────────────────────────
    raw_query: str                     # original user query (PII-masked at route boundary)
    rewritten_query: str               # improved query from Query Rewriter
    query_embedding: list[float]       # Gemini Embedding 2 (768-dim)

    # ── Retrieval (Agent 3 — Builder) ─────────────────────────────────────
    retrieved_chunks: list[dict[str, Any]]  # chunks with similarity_score, source_uri, page_number
    hyde_document: str                 # HyDE synthetic document for retrieval augmentation
    retrieval_strategy: str            # "dense" | "hybrid" | "rerank" | "hyde"

    # ── Context (Agent 4 — Compressor) ────────────────────────────────────
    compressed_context: str            # token-budget-fitted context
    token_count: int                   # tokens in compressed_context

    # ── Generation ────────────────────────────────────────────────────────
    generated_answer: str              # PII-masked LLM output
    llm_provider_used: str             # "gemini-flash-3.5" | "kimi-k2.6" | "gemini-3.5"

    # ── Evaluation (Agent 5 — Evaluator) ──────────────────────────────────
    unified_score: float               # weighted composite (0.0–1.0)
    ragas_metrics: dict[str, float]    # context_precision, recall, faithfulness, relevancy
    faithfulness: float                # hard block if < 0.5
    adversarial_pass_rate: float       # must be 1.0 to deploy
    latency_p95_ms: int                # observed p95 latency
    cost_per_query_usd: float          # LLM token cost estimate

    # ── Observation (Agent 6 — Observer) ──────────────────────────────────
    error_rate: float                  # fraction of failed queries in monitoring window
    quality_trend: str                 # "improving" | "stable" | "degrading"
    alert_triggered: bool              # True if any SLO threshold breached

    # ── Diagnosis (Agent 7 — Diagnoser) ──────────────────────────────────
    failure_type: str                  # F-01..F-05 (see create-diagnoser-agent skill)
    confidence: float                  # classification confidence 0.0–1.0
    remediation_hint: str              # what Improver should tune
    root_cause_analysis: str           # human-readable explanation

    # ── Improvement (Agent 8 — Improver) ─────────────────────────────────
    variant_config: dict[str, Any]     # new hyperparameters (chunk_size, overlap, k, prompt)
    variant_id: str                    # UUID v7 — identifies this improvement run

    # ── Deployment (Agent 9 — Deployer) ───────────────────────────────────
    ecr_image_uri: str                 # full SHA-tagged ECR URI
    blue_task_arn: str                 # currently active ECS task definition
    green_task_arn: str                # new task to promote
    deploy_status: str                 # "success" | "rolled_back" | "failed"
    active_task_arn: str               # ARN now serving 100% traffic
    rollback_reason: str | None        # populated if rolled_back

    # ── HITL Gate ─────────────────────────────────────────────────────────
    approval_required: bool            # True if 0.70 <= unified_score < 0.85
    approval_token: str | None         # signed token from human reviewer

    # ── Safety ────────────────────────────────────────────────────────────
    guardrail_blocked: bool            # True if any guardrail layer blocked the request
    guardrail_block_reason: str | None # "prompt_injection" | "hallucination" | etc.
