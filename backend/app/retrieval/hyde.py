"""Stage 4 — HyDE (Hypothetical Document Embedding) for sparse-query expansion."""
# TODO (Team 2): implement — Spec: .claude/specs/agents/builder.md § retrieval
# Config-driven: only enabled when hyde_enabled=True in pipeline config

from __future__ import annotations


async def hyde_expand(query: str, trace_id: str) -> str:
    """Generate a hypothetical answer document to improve sparse query recall."""
    # Steps:
    # 1. Call LLMService.call("Generate a passage that would answer: {query}")
    # 2. Embed hypothetical doc with LLMService.embed()
    # 3. Use hypothetical embedding as secondary dense query
    raise NotImplementedError
