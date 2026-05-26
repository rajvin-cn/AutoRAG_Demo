"""Agent 8 — Improver node: generate better hyperparameter variants."""
# TODO (Team 7): implement — Spec: .claude/specs/agents/improver.md
# Tunes: chunk_size, chunk_overlap, k_value, retrieval strategy, prompt template

from __future__ import annotations
from app.graph.state import GraphState


async def improver_node(state: GraphState) -> GraphState:
    """Generate hyperparameter variants based on Diagnoser output."""
    # Steps:
    # 1. Read state["failure_type"] and state["remediation"]
    # 2. Generate N variants (default 3) of hyperparameters
    # 3. Log variants to MLflow with parent run_id
    # 4. Set state["improved_config"] — DO NOT deploy, returns to Evaluator
    raise NotImplementedError
