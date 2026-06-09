"""
AutoRAG LangGraph Workflow — 9-Agent Loop
==========================================
Defines the state machine graph connecting all 9 agents.

Architecture rules:
- Every node must be a stateless async def — no instance state
- Retry logic is explicit graph edges — no inline try/except loops
- PII masking happens BEFORE graph entry (GuardrailPipeline.run_input_guards)
- x_trace_id propagated through every node
- PostgresSaver checkpoints in-flight state to Supabase PostgreSQL
"""

from __future__ import annotations

from langgraph.graph import END, StateGraph

from app.core.state import GraphState
from app.graph.nodes.improver import improver_node


# ── Conditional Edge Functions ────────────────────────────────────────────────

def route_after_evaluation(state: GraphState) -> str:
    """
    Routes from Evaluator based on Unified Score.

    Score >= 0.85 + adversarial_pass_rate == 1.0  → deploy (or approval if HITL)
    Score 0.70–0.84                                → hitl_approval
    Score < 0.70  OR  faithfulness < 0.5          → diagnose
    """
    faithfulness = state.get("faithfulness") or 0.0
    score = state.get("unified_score") or 0.0
    pass_rate = state.get("adversarial_pass_rate") or 0.0

    if faithfulness < 0.5 or pass_rate < 1.0:
        return "diagnose"

    if score >= 0.85:
        return "approve"
    if score >= 0.70:
        return "hitl_approval"
    return "diagnose"


def route_after_diagnosis(state: GraphState) -> str:
    """
    Routes from Diagnoser.

    High confidence + non-hallucination failure → improve
    Hallucination (F-03)                        → hitl_review (always requires human)
    Low confidence                              → re_diagnose (explicit edge, not inline retry)
    """
    failure_type = state.get("failure_type") or ""
    confidence = state.get("confidence") or 0.0

    if failure_type == "F-03":
        return "hitl_review"
    if confidence < 0.7:
        return "re_diagnose"
    return "improve"


def route_after_deployment(state: GraphState) -> str:
    """Routes from Deployer based on canary window outcome."""
    status = state.get("deploy_status", "failed")
    if status == "success":
        return END
    return "notify_rollback"


# ── Graph Assembly ─────────────────────────────────────────────────────────────


async def _noop_node(state: GraphState) -> GraphState:
    """Async passthrough stub — Rule 60: all nodes must be async def."""
    return state


def build_workflow() -> StateGraph:
    """
    Assembles the 9-agent LangGraph state machine.

    Returns a compiled graph ready to be invoked via:
        workflow = build_workflow()
        result = await workflow.compile().ainvoke(initial_state)

    Nodes are async passthrough stubs — replace with real imports from
    app/graph/nodes/ as each team completes their implementation.
    """
    graph = StateGraph(GraphState)

    # ── Register nodes ────────────────────────────────────────────────────
    # Rule 60: all nodes must be async def (not sync lambdas).
    graph.add_node("query_rewriter", _noop_node)  # Agent 2 — Team 2
    graph.add_node("builder", _noop_node)  # Agent 3 — Team 3
    graph.add_node("compressor", _noop_node)  # Agent 4 — Team 4
    graph.add_node("evaluator", _noop_node)  # Agent 5 — Team 5
    graph.add_node("observer", _noop_node)  # Agent 6 — Team 6
    graph.add_node("diagnoser", _noop_node)  # Agent 7 — Team 7
    graph.add_node("re_diagnose", _noop_node)  # retry edge (Team 7)
    graph.add_node("improver", improver_node)
    graph.add_node("deployer", _noop_node)  # Agent 9 — Team 9
    graph.add_node("hitl_approval", _noop_node)  # HITL gate — Team 1
    graph.add_node("hitl_review", _noop_node)  # Hallucination HITL — Team 1
    graph.add_node("notify_rollback", _noop_node)  # rollback notification — Team 9

    graph.set_entry_point("query_rewriter")
    graph.add_edge("query_rewriter", "builder")
    graph.add_edge("builder", "compressor")
    graph.add_edge("compressor", "evaluator")

    graph.add_conditional_edges(
        "evaluator",
        route_after_evaluation,
        {
            "approve": "deployer",
            "hitl_approval": "hitl_approval",
            "diagnose": "diagnoser",
        },
    )

    graph.add_edge("hitl_approval", "deployer")

    graph.add_conditional_edges(
        "diagnoser",
        route_after_diagnosis,
        {
            "improve": "improver",
            "hitl_review": "hitl_review",
            "re_diagnose": "re_diagnose",
        },
    )

    graph.add_edge("re_diagnose", "diagnoser")
    graph.add_edge("improver", "evaluator")
    graph.add_edge("hitl_review", END)

    graph.add_conditional_edges(
        "deployer",
        route_after_deployment,
        {
            END: END,
            "notify_rollback": "notify_rollback",
        },
    )

    graph.add_edge("notify_rollback", END)
    return graph


workflow = build_workflow()
