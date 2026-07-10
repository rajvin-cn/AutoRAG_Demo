"""Stage 3 -- Cross-encoder reranking via Cohere Rerank v3.

Primary:  POST to Cohere Rerank v3 API (cohere>=5.5.0).
Fallback: BGE-Reranker (sentence-transformers CrossEncoder) run in a thread pool.
"""

from __future__ import annotations

import asyncio
import logging
from functools import lru_cache

import cohere

from app.core.config import get_settings

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# BGE-Reranker lazy singleton (sentence-transformers loads torch -- expensive)
# ─────────────────────────────────────────────────────────────────────────────


@lru_cache(maxsize=1)
def _get_bge_reranker() -> "CrossEncoder":  # type: ignore[return]  # noqa: F821
    """Load BGE-Reranker model once per process. Cached indefinitely."""
    from sentence_transformers import CrossEncoder  # type: ignore[import-untyped]

    settings = get_settings()
    model = CrossEncoder(settings.bge_reranker_model)
    logger.info("bge_reranker_loaded", extra={"model": settings.bge_reranker_model})
    return model  # type: ignore[no-any-return]


async def _bge_rerank(query: str, chunks: list[dict], top_n: int) -> list[dict]:
    """BGE-Reranker fallback: runs the cross-encoder in a thread pool executor."""
    model = _get_bge_reranker()
    pairs = [(query, c.get("text") or "") for c in chunks]

    loop = asyncio.get_event_loop()
    scores: list[float] = await loop.run_in_executor(
        None, model.predict, pairs  # type: ignore[arg-type]
    )

    ranked = sorted(
        zip(chunks, scores), key=lambda t: t[1], reverse=True
    )
    return [{**chunk, "score": float(score)} for chunk, score in ranked[:top_n]]


async def rerank(query: str, chunks: list[dict], top_n: int) -> list[dict]:
    """Rerank chunks using Cohere Rerank v3; falls back to BGE-Reranker on failure.

    Args:
        query:   The user query (masked of PII before this call -- Rule 70).
        chunks:  List of retrieved chunks, each containing at least "text".
        top_n:   Maximum number of reranked results to return.

    Returns:
        Top-n chunks sorted by descending rerank score, with "score" key updated.
    """
    if not chunks:
        return []

    settings = get_settings()

    # ── Primary: Cohere Rerank v3 ─────────────────────────────────────────────
    if settings.cohere_api_key:
        try:
            co = cohere.AsyncClient(api_key=settings.cohere_api_key)
            documents = [c.get("text") or "" for c in chunks]
            response = await co.rerank(
                model=settings.cohere_rerank_model,
                query=query,
                documents=documents,
                top_n=min(top_n, len(chunks)),
                return_documents=False,
            )

            reranked: list[dict] = []
            for result in response.results:
                idx = result.index
                reranked.append({
                    **chunks[idx],
                    "score": float(result.relevance_score),
                })

            logger.debug(
                "cohere_rerank_success",
                extra={"top_n": top_n, "input_count": len(chunks)},
            )
            return reranked

        except Exception as exc:  # noqa: BLE001
            logger.warning(
                "cohere_rerank_failed_using_bge_fallback",
                extra={"error": str(exc)},
            )

    # ── Fallback: BGE-Reranker ────────────────────────────────────────────────
    logger.info("bge_reranker_activated", extra={"top_n": top_n})
    return await _bge_rerank(query, chunks, top_n)
