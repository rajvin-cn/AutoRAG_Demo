"""LangGraph orchestration runtime — 9-agent AutoRAG loop.

Assembles the StateGraph with all nodes and conditional edges.
Each node is a stateless async function imported from its agent module.

See:
  .claude/rules/workflow-contracts.md — orchestration contracts
  .claude/rules/graph-state-governance.md — GraphState rules
  .claude/specs/agents/ — per-agent interface contracts
"""

from __future__ import annotations

import datetime as _dt
import logging
import uuid as _uuid
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import TYPE_CHECKING, Any

from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, StateGraph
from langgraph.graph.state import CompiledStateGraph

from app.core.config import settings
from app.core.config_loader import slo_config
from app.core.state import GraphState

# All 9 agent nodes — wired directly, no stub forwarders
from app.graph.nodes.builder import builder_node
from app.graph.nodes.compressor import compressor_node
from app.graph.nodes.deployer import deployer_node
from app.graph.nodes.diagnoser import diagnoser_node
from app.graph.nodes.evaluator import evaluator_node
from app.graph.nodes.improver import improver_node
from app.graph.nodes.ingestion import ingestion_node
from app.graph.nodes.observer import observer_node
from app.graph.nodes.query_rewriter import query_rewriter_node

if TYPE_CHECKING:
    from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver  # noqa: F401

logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────────────────────────────────────
# HITL approval gate — pauses the graph until a reviewer approves via
# POST /api/v1/approve/{run_id}
# ──────────────────────────────────────────────────────────────────────────────


async def _hitl_approval_node(state: GraphState) -> GraphState:
    """HITL approval gate: pause graph execution via LangGraph interrupt().

    This node is reached when 0.70 <= unified_score < 0.85 (see _route_after_evaluator).

    How it works:
      - `interrupt()` suspends the LangGraph thread at this node, serialising
        the current GraphState to the checkpoint saver (PostgresSaver).
      - The FastAPI endpoint POST /api/v1/approve/{run_id} resumes the thread
        by calling `graph.update_state(config, {"approval_status": "approved"})`
        and then streaming/invoking the graph again from the checkpoint.
      - If approval is denied, `approval_status="rejected"` causes this node to
        route to observer (retry loop).

    Notifications (SendGrid + Twilio) are sent by the API route handler that
    processes the approval request, not here in the node -- keeping this node
    stateless per workflow-contracts.md Rule 2.

    Raises:
      GraphInterrupt: when interrupt() is called -- LangGraph catches this and
                      persists the checkpoint. This is expected, not an error.
    """
    from langgraph.types import interrupt  # local import -- only used here

    unified_score = state.get("unified_score") or 0.0
    x_trace_id = state.get("x_trace_id") or str(_uuid.uuid4())
    run_id = state.get("run_id") or ""

    logger.info(
        "hitl_approval_requested",
        extra={
            "unified_score": unified_score,
            "run_id": run_id,
            "x_trace_id": x_trace_id,
        },
    )

    # Record the pending-approval state so the approver API can read it
    timestamp = _dt.datetime.utcnow().isoformat() + "Z"

    # interrupt() pauses execution here. LangGraph serialises state and raises
    # GraphInterrupt -- the caller (FastAPI) catches it and returns a 202 to the
    # client with the job_id/run_id so they can poll for completion.
    approved: bool = interrupt(
        {
            "reason": "unified_score_below_deploy_threshold",
            "unified_score": unified_score,
            "run_id": run_id,
            "requested_at": timestamp,
        }
    )

    if approved:
        logger.info(
            "hitl_approval_granted",
            extra={"run_id": run_id, "x_trace_id": x_trace_id},
        )
        return {
            **state,
            "approval_status": "approved",
            "updated_at": timestamp,
        }

    logger.warning(
        "hitl_approval_denied",
        extra={"run_id": run_id, "x_trace_id": x_trace_id},
    )
    return {
        **state,
        "approval_status": "rejected",
        "updated_at": timestamp,
    }


# ──────────────────────────────────────────────────────────────────────────────
# Conditional edge routing functions
# ──────────────────────────────────────────────────────────────────────────────


def _route_after_evaluator(state: GraphState) -> str:
    """Route after Evaluator. Priority order is FIXED.

    1. Safety override (guardrail_blocked, real safety reasons) — highest priority, fail closed
    2. Faithfulness/adversarial hard block (guardrail_block_reason == "hallucination") —
       deployment stays non-bypassable, but now routes through observer -> diagnoser -> improver
       so the failure gets classified and a remediation candidate is generated (fixed 02-Aug-2026,
       see the diagnoser-never-ran finding in .claude/specs/unified-score.md — a hard-blocked run
       previously reached END directly, leaving failure_taxonomy permanently empty and the
       Diagnoser UI showing a false "healthy" verdict for a run that failed the safety gate)
    3. Deploy gate (>= deployment_gate.unified_score_min)
    4. HITL gate (deployment_gate.unified_score_hitl <= score < unified_score_min)
    5. Retry loop (< deployment_gate.unified_score_hitl)

    All thresholds sourced from config/production/slo.yaml's deployment_gate (Rule 86 — never
    hardcoded). Deploy/HITL thresholds routed through slo_config as of G-10 (02-Aug-2026,
    .claude/specs/unified-score.md §9). Faithfulness/adversarial thresholds changed 30-Jul-2026,
    see ADR-011.

    IMPORTANT: this routing decision never affects deployment eligibility. The actual deploy-time
    enforcement is `DeploymentService.verify_deployment_gates()` / `EvaluationService.get_deployment_gate()`,
    which independently re-check faithfulness/adversarial/unified_score — reaching Diagnoser/Improver
    after a hard block does not and cannot un-block a deployment; it only lets the platform explain
    *why* the run failed and suggest a better configuration (Improver never deploys anything).
    """
    if state.get("guardrail_blocked"):
        # Only a genuine safety-guardrail block (prompt injection, unsafe output, policy
        # violation, PII) fails closed with no diagnosis — ai-guardrails.md Rule 7/10: safety
        # overrides orchestration, and a security event is not a quality-improvement opportunity.
        # "hallucination" (evaluator.py's faithfulness/adversarial hard block) reuses this same
        # field but is a quality failure, not a safety violation — it falls through below to be
        # diagnosed like any other failing run.
        if state.get("guardrail_block_reason") != "hallucination":
            return END  # type: ignore[return-value]
        return "observer"  # type: ignore[return-value]

    gate_config = slo_config["deployment_gate"]

    # Defensive fallback only — evaluator_node already sets guardrail_blocked=True +
    # guardrail_block_reason="hallucination" for both of these cases, caught above. Kept per
    # ai-guardrails.md Rule 13 (fail closed) in case that invariant is ever violated upstream.
    faithfulness = state.get("faithfulness")
    if faithfulness is None or faithfulness < gate_config["faithfulness_hard_floor"]:
        return "observer"  # type: ignore[return-value]

    adversarial_pass_rate = state.get("adversarial_pass_rate")
    if adversarial_pass_rate is None or adversarial_pass_rate < gate_config["adversarial_pass_rate"]:
        return "observer"  # type: ignore[return-value]

    score = state.get("unified_score") or 0.0
    if score >= gate_config["unified_score_min"]:
        return "deployer"
    if score >= gate_config["unified_score_hitl"]:
        return "hitl"  # human approval required (SendGrid + Twilio — task F-8)
    return "observer"  # retry loop: observer → diagnoser → improver → ingestion


def _route_after_observer(state: GraphState) -> str:
    """Route from observer: diagnoser for analysis, or end if max retries reached."""
    retry_count = state.get("retry_count") or 0
    max_retries_val = state.get("max_retries")
    limit = 3 if max_retries_val is None else max_retries_val
    if retry_count >= limit:
        return END  # type: ignore[return-value]
    return "diagnoser"


def _route_after_improver(state: GraphState) -> str:
    """Improver always ends the graph.

    Changed 31-Jul-2026 (Phase E1): this previously looped back to
    `ingestion` unconditionally to re-run the whole chain against the same
    GraphState -- but GraphState.pipeline_version is API-boundary read-only
    for every node (see this file's docstring / graph-state-governance.md
    Rule 2), so that loop-back silently re-embedded under the SAME version
    string every retry, overwriting the previous version's pipeline_chunks
    rows via the ON CONFLICT ... DO UPDATE upsert -- a real violation of
    CLAUDE.md's Database Isolation rule #6. Root-caused to this edge
    predating OptimizerService (git history: this edge landed in commit
    9b1f10d, well before OptimizerService's Version 4 work) and never being
    reconciled once the newer, correct, real-versioning system existed
    alongside it. Version lifecycle now belongs entirely to
    OptimizerService.create_version() / run_optimization_loop(), invoked by
    the orchestrator (routes/evaluate.py, gated on
    settings.auto_optimization_enabled), never by a graph node. See
    verification/qa/releases/v4.0/reports/PHASE_E1_ARCHITECTURE_FINDING_31JUL2026.md.
    """
    return END  # type: ignore[return-value]


def _route_after_deployer(state: GraphState) -> str:
    """After deployer: observer continues monitoring on rollback, END on success/failure."""
    if state.get("deploy_status") == "rolled_back":
        return "observer"
    return END  # type: ignore[return-value]


# ──────────────────────────────────────────────────────────────────────────────
# Public aliases — used by tests and external callers
# ──────────────────────────────────────────────────────────────────────────────

route_after_evaluation = _route_after_evaluator
route_after_diagnosis = _route_after_observer
route_after_deployment = _route_after_deployer


# ──────────────────────────────────────────────────────────────────────────────
# Graph assembly
# ──────────────────────────────────────────────────────────────────────────────


def build_autorag_graph(
    checkpointer: BaseCheckpointSaver[Any] | None = None,
) -> CompiledStateGraph:
    """Assemble and compile the AutoRAG 9-agent LangGraph."""
    graph = StateGraph(GraphState)

    # ── Nodes ─────────────────────────────────────────────────────────────────
    graph.add_node("ingestion", ingestion_node)
    graph.add_node("query_rewriter", query_rewriter_node)
    graph.add_node("builder", builder_node)
    graph.add_node("compressor", compressor_node)
    graph.add_node("evaluator", evaluator_node)
    graph.add_node("observer", observer_node)
    graph.add_node("diagnoser", diagnoser_node)
    graph.add_node("improver", improver_node)
    graph.add_node("deployer", deployer_node)
    graph.add_node("hitl", _hitl_approval_node)

    # ── Entry point ────────────────────────────────────────────────────────────
    graph.set_entry_point("ingestion")

    # ── Linear edges (happy path) ──────────────────────────────────────────────
    graph.add_edge("ingestion", "query_rewriter")
    graph.add_edge("query_rewriter", "builder")
    graph.add_edge("builder", "compressor")
    graph.add_edge("compressor", "evaluator")

    # ── Conditional edges (score-driven routing) ───────────────────────────────
    graph.add_conditional_edges(
        "evaluator",
        _route_after_evaluator,
        {
            "deployer": "deployer",
            "hitl": "hitl",
            "observer": "observer",
            END: END,
        },
    )

    graph.add_edge("hitl", "deployer")

    graph.add_conditional_edges(
        "observer",
        _route_after_observer,
        {
            "diagnoser": "diagnoser",
            END: END,
        },
    )

    graph.add_edge("diagnoser", "improver")

    graph.add_conditional_edges(
        "improver",
        _route_after_improver,
        {
            END: END,
        },
    )

    graph.add_conditional_edges(
        "deployer",
        _route_after_deployer,
        {
            "observer": "observer",
            END: END,
        },
    )

    return graph.compile(checkpointer=checkpointer)


# ──────────────────────────────────────────────────────────────────────────────
# Async factory — used in FastAPI lifespan (app/main.py)
# ──────────────────────────────────────────────────────────────────────────────


@asynccontextmanager
async def create_workflow_with_checkpointer() -> (
    AsyncGenerator[CompiledStateGraph, None]
):
    """Context manager that wires AsyncPostgresSaver and yields a compiled graph.

    Usage in FastAPI lifespan:
        async with create_workflow_with_checkpointer() as workflow:
            app.state.workflow = workflow
            yield

    In local/testing environments (no DATABASE_URL) falls back to MemorySaver
    so the graph still runs without a database connection.

    Every graph invocation must pass:
        config={"configurable": {"thread_id": pipeline_id, "x_trace_id": x_trace_id}}
    """
    # Local env: always use MemorySaver — psycopg binary wheels not guaranteed on all platforms
    if settings.environment == "local":
        logger.warning(
            "Local environment detected — using MemorySaver (no persistence). "
            "Set ENVIRONMENT=development or higher to enable PostgreSQL checkpointing."
        )
        yield build_autorag_graph(checkpointer=MemorySaver())
        return

    # Use DATABASE_URL (set by docker-compose for local) or fall back to SUPABASE_DB_URL
    db_url = settings.database_url if settings.is_local else settings.supabase_db_url
    if not db_url:
        logger.warning(
            "DATABASE_URL not set — using MemorySaver (no persistence). "
            "This is only acceptable in local/testing environments."
        )
        yield build_autorag_graph(checkpointer=MemorySaver())
        return

    # Convert SQLAlchemy URL format to psycopg format (LangGraph requirement)
    # postgresql+asyncpg://... → postgresql://...
    db_url_psycopg = db_url.replace("postgresql+asyncpg://", "postgresql://")

    from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver  # noqa: PLC0415

    async with AsyncPostgresSaver.from_conn_string(db_url_psycopg) as checkpointer:
        await checkpointer.setup()
        logger.info("AsyncPostgresSaver ready — checkpointing to PostgreSQL")
        yield build_autorag_graph(checkpointer=checkpointer)


autorag_workflow = build_autorag_graph()
