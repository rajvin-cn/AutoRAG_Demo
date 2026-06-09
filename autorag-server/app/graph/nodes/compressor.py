"""Agent 4 — Compressor node: reduce context to fit LLM token budget."""
# TODO (Team 4): implement — Spec: .claude/specs/agents/compressor.md
# Must: stay within token_budget; preserve highest-scored chunks

from __future__ import annotations

from app.core.state import GraphState


async def compressor_node(state: GraphState) -> GraphState:
    """Truncate + compress retrieved_chunks to fit state["token_budget"]."""
    # Steps:
    # 1. Count tokens per chunk (tiktoken or Gemini token counter)
    # 2. Greedily include chunks by score until budget exhausted
    # 3. Set state["compressed_context"]
    raise NotImplementedError
