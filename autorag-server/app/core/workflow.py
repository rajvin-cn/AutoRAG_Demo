"""LangGraph orchestration runtime — 9-agent AutoRAG loop.

Assembles the StateGraph with all nodes and conditional edges.
Each node is a stateless async function imported from its agent module.

See:
  .claude/rules/workflow-contracts.md — orchestration contracts
  .claude/rules/graph-state-governance.md — GraphState rules
  .claude/specs/agents/ — per-agent interface contracts

SKELETON STUB: Node imports and edge logic are placeholders.
Teams implement each node in their respective module under app/graph/nodes/.
"""

from __future__ import annotations

from langgraph.graph import END, StateGraph

from app.core.state import GraphState

# TODO: Import agent nodes once implemented by their respective teams.
# Example:
#   from app.graph.nodes.ingestion import ingestion_node
#   from app.graph.nodes.query_rewriter import query_rewriter_node
#   from app.graph.nodes.builder import builder_node
#   from app.graph.nodes.compressor import compressor_node
#   from app.graph.nodes.evaluator import evaluator_node
#   from app.graph.nodes.observer import observer_node
#   from app.graph.nodes.diagnoser import diagnoser_node
#   from app.graph.nodes.improver import improver_node
#   from app.graph.nodes.deployer import deployer_node


# ──────────────────────────────────────────────────────────────────────────────
# Placeholder node stubs — replace with real imports above when available
# ──────────────────────────────────────────────────────────────────────────────

async def _stub_ingestion_node(state: GraphState) -> GraphState:
    """TODO(Team 5): Implement in app/graph/nodes/ingestion.py."""
    raise NotImplementedError("Ingestion node not implemented yet")


async def _stub_query_rewriter_node(state: GraphState) -> GraphState:
    """TODO(Team 2): Implement in app/graph/nodes/query_rewriter.py."""
    raise NotImplementedError("Query rewriter node not implemented yet")


async def _stub_builder_node(state: GraphState) -> GraphState:
    """TODO(Team 6): Implement in app/graph/nodes/builder.py."""
    raise NotImplementedError("Builder node not implemented yet")


async def _stub_compressor_node(state: GraphState) -> GraphState:
    """TODO(Team 4): Implement in app/graph/nodes/compressor.py."""
    raise NotImplementedError("Context compressor node not implemented yet")


async def _stub_evaluator_node(state: GraphState) -> GraphState:
    """TODO(Team 2): Implement in app/graph/nodes/evaluator.py."""
    raise NotImplementedError("Evaluator node not implemented yet")


async def _stub_observer_node(state: GraphState) -> GraphState:
    """TODO(Team 10): Implement in app/graph/nodes/observer.py."""
    raise NotImplementedError("Observer node not implemented yet")


async def _stub_diagnoser_node(state: GraphState) -> GraphState:
    """TODO(Team 4): Implement in app/graph/nodes/diagnoser.py."""
    raise NotImplementedError("Diagnoser node not implemented yet")


async def _stub_improver_node(state: GraphState) -> GraphState:
    """TODO(Team 4): Implement in app/graph/nodes/improver.py."""
    raise NotImplementedError("Improver node not implemented yet")


async def _stub_deployer_node(state: GraphState) -> GraphState:
    """TODO(Team 10): Implement in app/graph/nodes/deployer.py."""
    raise NotImplementedError("Deployer node not implemented yet")


# ──────────────────────────────────────────────────────────────────────────────
# Conditional edge routing functions
# ──────────────────────────────────────────────────────────────────────────────

def _route_after_evaluator(state: GraphState) -> str:
    """
    Primary routing decision after the Evaluator node.

    Returns the next node name based on Unified Score and safety gates.
    See evaluator-standards.md for threshold definitions.
    """
    # Faithfulness hard block — non-bypassable (Rule 6: evaluator-standards.md)
    if state.get("faithfulness") is not None and state["faithfulness"] < 0.5:
        return "observer"  # Trigger Diagnoser → Improver loop

    score = state.get("unified_score")
    if score is None:
        return "observer"

    if score >= 0.85 and state.get("adversarial_pass_rate", 0.0) >= 1.0:
        # TODO: Auto-approve path → deployer (state["deploy_approved"] = True set in evaluator)
        return "deployer"
    elif score >= 0.70:
        # TODO: HITL path — SendGrid + Twilio notification (state["hitl_required"] = True)
        return "deployer"  # Deployer checks hitl_required and pauses for approval
    else:
        # Retry/improve path
        return "observer"


def _route_after_observer(state: GraphState) -> str:
    """Route from observer: diagnoser for analysis, or end if max retries reached."""
    if state.get("retry_count", 0) >= 3:
        return END  # type: ignore[return-value]
    return "diagnoser"


def _route_after_improver(state: GraphState) -> str:
    """After improver generates a variant, loop back to ingestion for re-evaluation."""
    return "ingestion"


# ──────────────────────────────────────────────────────────────────────────────
# Graph assembly
# ──────────────────────────────────────────────────────────────────────────────

def build_autorag_graph() -> StateGraph:
    """
    Assemble and compile the AutoRAG 9-agent LangGraph.

    Nodes are added in the order they appear in the pipeline.
    Conditional edges implement the Unified Score routing logic.

    TODO: Wire PostgresSaver checkpointer once DB session layer is complete.
      from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
      checkpointer = AsyncPostgresSaver(conn)
      return graph.compile(checkpointer=checkpointer)
    """
    graph = StateGraph(GraphState)

    # ── Nodes ─────────────────────────────────────────────────────────────────
    # Replace _stub_* with real imports as teams complete their agent nodes.
    graph.add_node("ingestion",     _stub_ingestion_node)
    graph.add_node("query_rewriter", _stub_query_rewriter_node)
    graph.add_node("builder",       _stub_builder_node)
    graph.add_node("compressor",    _stub_compressor_node)
    graph.add_node("evaluator",     _stub_evaluator_node)
    graph.add_node("observer",      _stub_observer_node)
    graph.add_node("diagnoser",     _stub_diagnoser_node)
    graph.add_node("improver",      _stub_improver_node)
    graph.add_node("deployer",      _stub_deployer_node)

    # ── Entry point ────────────────────────────────────────────────────────────
    graph.set_entry_point("ingestion")

    # ── Linear edges (happy path) ──────────────────────────────────────────────
    graph.add_edge("ingestion",      "query_rewriter")
    graph.add_edge("query_rewriter", "builder")
    graph.add_edge("builder",        "compressor")
    graph.add_edge("compressor",     "evaluator")

    # ── Conditional edges (score-driven routing) ───────────────────────────────
    graph.add_conditional_edges(
        "evaluator",
        _route_after_evaluator,
        {
            "deployer": "deployer",
            "observer": "observer",
        },
    )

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
            "ingestion": "ingestion",
        },
    )

    # ── Terminal node ──────────────────────────────────────────────────────────
    graph.add_edge("deployer", END)

    return graph


# ──────────────────────────────────────────────────────────────────────────────
# Compiled graph — import this in FastAPI startup
# ──────────────────────────────────────────────────────────────────────────────

# TODO: Replace with compiled graph + PostgresSaver when DB layer is ready.
# autorag_workflow = build_autorag_graph().compile(checkpointer=...)
autorag_workflow = build_autorag_graph()  # Uncompiled stub for now
