"""Stage 4 -- HyDE (Hypothetical Document Embedding) for sparse-query expansion.

Config-driven: only activated when hyde_enabled=True in pipeline config.
Generates a short hypothetical passage that would answer the query, then
uses its embedding as a secondary dense query to improve sparse-query recall.
"""

from __future__ import annotations

import logging

logger = logging.getLogger(__name__)

_HYDE_PROMPT_TEMPLATE = (
    "Write a short, factual passage (2-3 sentences) that would directly answer "
    "the following question. Do not invent facts if you are uncertain.\n\n"
    "Question: {query}\n\nPassage:"
)


async def hyde_expand(query: str, trace_id: str) -> str:
    """Generate a hypothetical answer document to improve sparse query recall.

    Steps:
    1. Build a passage-generation prompt from the query.
    2. Call LLMService.call() via the Gemini Flash 3.5 failover chain.
    3. Return the generated passage (caller embeds it for secondary dense query).

    Returns the hypothetical passage text. On LLM failure, returns the original
    query so the caller can fall back to single-query dense retrieval.
    """
    from app.services.llm_service import LLMService

    prompt = _HYDE_PROMPT_TEMPLATE.format(query=query)
    llm = LLMService()

    try:
        response = await llm.call(
            prompt=prompt,
            x_trace_id=trace_id,
            agent_name="hyde",
            max_tokens=256,
        )
        passage = response.content.strip()
        logger.debug(
            "hyde_expand_success",
            extra={
                "x_trace_id": trace_id,
                "passage_length": len(passage),
                "provider": response.provider,
            },
        )
        return passage

    except Exception as exc:  # noqa: BLE001
        logger.warning(
            "hyde_expand_failed_using_original_query",
            extra={"x_trace_id": trace_id, "error": str(exc)},
        )
        return query
