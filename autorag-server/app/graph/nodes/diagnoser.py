"""Agent 7 — Diagnoser node: classify root cause into 5 failure types."""
# TODO (Team 7): implement — Spec: .claude/specs/agents/diagnoser.md
# Skill: .claude/skills/create-diagnoser-agent/skill.md

from __future__ import annotations

from app.core.state import GraphState


async def diagnoser_node(state: GraphState) -> GraphState:
    """Classify failure into one of 5 types and set remediation plan."""
    # Failure types (must map exactly):
    # F-01: Retrieval Miss    — low recall, wrong chunks returned
    # F-02: Context Overflow  — token budget exceeded, truncation artifacts
    # F-03: Hallucination     — faithfulness < threshold, invented facts
    # F-04: Answer Incompleteness — partial answer, missing key info
    # F-05: Latency Spike     — p95 > 3s threshold
    # Steps:
    # 1. Load prompts/failure-classification.jinja2 (v3.0)
    # 2. Call LLMService with GraphState metrics
    # 3. Set state["failure_type"] (F-01..F-05), state["remediation"]
    raise NotImplementedError
