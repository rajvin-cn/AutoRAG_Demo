"""Agent 2 — Query Rewriter node: improve vague or ambiguous user queries."""
# TODO (Team 4): implement — Spec: .claude/specs/agents/query_rewriter.md
# Must: call LLMService.call(); log X-Trace-ID; PII-mask rewritten query

from __future__ import annotations

from app.core.state import GraphState


async def query_rewriter_node(state: GraphState) -> GraphState:
    """Rewrite ambiguous query to improve retrieval precision."""
    # Steps:
    # 1. Load prompts/query_rewrite.jinja2
    # 2. Inject state["raw_query"] (already PII-masked at route boundary)
    # 3. Call LLMService.call(prompt, x_trace_id=state["x_trace_id"])
    # 4. Set state["rewritten_query"]
    raise NotImplementedError
