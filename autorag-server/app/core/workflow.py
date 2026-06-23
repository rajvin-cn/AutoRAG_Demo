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
from langgraph.graph.state import CompiledStateGraph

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


async def _stub_hitl_node(state: GraphState) -> GraphState:
    """TODO(Team 10): HITL approval gate — wire SendGrid + Twilio in task F-8."""
    raise NotImplementedError("HITL node not implemented yet — see task F-8")


# ──────────────────────────────────────────────────────────────────────────────
# Conditional edge routing functions
# ──────────────────────────────────────────────────────────────────────────────

def _route_after_evaluator(state: GraphState) -> str:
    """Route after Evaluator. Priority order is FIXED — do not reorder (AC-5).

    1. Safety override (guardrail_blocked) — highest priority
    2. Faithfulness hard block (< 0.5) — non-bypassable (evaluator-standards.md Rule 6)
    3. Adversarial block (pass_rate < 1.0)
    4. Deploy gate (>= 0.85)
    5. HITL gate (0.70–0.84)
    6. Retry loop (< 0.70)
    """
    # 1. Safety override — highest priority (ai-guardrails.md Rule 1)
    if state.get("guardrail_blocked"):
        return END  # type: ignore[return-value]

    # 2. Faithfulness hard block — non-bypassable
    if (state.get("faithfulness") or 1.0) < 0.5:
        return END  # type: ignore[return-value]

    # 3. Adversarial block
    if (state.get("adversarial_pass_rate") or 1.0) < 1.0:
        return END  # type: ignore[return-value]

    score = state.get("unified_score") or 0.0

    if score >= 0.85:
        return "deployer"
    if score >= 0.70:
        return "hitl"   # human approval required (SendGrid + Twilio — task F-8)
    return "observer"   # retry loop: observer → diagnoser → improver → ingestion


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

def build_autorag_graph() -> CompiledStateGraph:
    """Assemble and compile the AutoRAG 9-agent LangGraph.

    Returns a compiled CompiledStateGraph ready for invocation.
    D-8 will convert this to async and wire AsyncPostgresSaver checkpointing.
    """
    graph = StateGraph(GraphState)

    # ── Nodes ─────────────────────────────────────────────────────────────────
    # Replace _stub_* with real imports as teams complete their agent nodes.
    graph.add_node("ingestion",      _stub_ingestion_node)
    graph.add_node("query_rewriter", _stub_query_rewriter_node)
    graph.add_node("builder",        _stub_builder_node)
    graph.add_node("compressor",     _stub_compressor_node)
    graph.add_node("evaluator",      _stub_evaluator_node)
    graph.add_node("observer",       _stub_observer_node)
    graph.add_node("diagnoser",      _stub_diagnoser_node)
    graph.add_node("improver",       _stub_improver_node)
    graph.add_node("deployer",       _stub_deployer_node)
    graph.add_node("hitl",           _stub_hitl_node)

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
            "ingestion": "ingestion",
        },
    )

    # ── Terminal node ──────────────────────────────────────────────────────────
    graph.add_edge("deployer", END)

    return graph.compile()


# ──────────────────────────────────────────────────────────────────────────────
# Compiled graph — import this in FastAPI startup
# TODO (D-8): Replace with async build + AsyncPostgresSaver when DB layer ready.
# ──────────────────────────────────────────────────────────────────────────────

autorag_workflow = build_autorag_graph()
