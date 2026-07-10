"""Stage 2 -- Hybrid retrieval: merge dense + BM25 keyword scores via RRF."""

from __future__ import annotations

import math
import re
from collections import Counter


# BM25 hyper-parameters (Robertson / Zaragoza defaults)
_K1 = 1.5
_B = 0.75
# Reciprocal Rank Fusion constant (Cormack et al. 2009)
_RRF_K = 60


def _tokenize(text: str) -> list[str]:
    """Lowercase word tokenization -- ASCII-safe, no Unicode word boundaries."""
    return re.findall(r"[a-z0-9]+", text.lower())


def _bm25_score(
    query_terms: list[str],
    doc_tokens: list[str],
    avg_dl: float,
    df: dict[str, int],
    num_docs: int,
) -> float:
    """BM25 relevance score for a single document."""
    dl = len(doc_tokens)
    tf_map: Counter[str] = Counter(doc_tokens)
    score = 0.0
    for term in set(query_terms):
        tf = tf_map.get(term, 0)
        if tf == 0:
            continue
        n_t = df.get(term, 0)
        idf = math.log((num_docs - n_t + 0.5) / (n_t + 0.5) + 1.0)
        tf_norm = (tf * (_K1 + 1.0)) / (
            tf + _K1 * (1.0 - _B + _B * dl / max(avg_dl, 1.0))
        )
        score += idf * tf_norm
    return score


def _rrf(rank_a: int, rank_b: int) -> float:
    """Reciprocal Rank Fusion score for two ranked lists."""
    return 1.0 / (_RRF_K + rank_a) + 1.0 / (_RRF_K + rank_b)


async def hybrid_merge(
    dense_results: list[dict], query_text: str, pipeline_id: str, version: str
) -> list[dict]:
    """Merge dense vector results with BM25 keyword results via RRF.

    Runs in-memory BM25 over the already-retrieved dense candidates (no extra
    DB round-trip). This is a standard hybrid retrieval pattern when the
    document set is already bounded by the top-k dense results.

    Returns the same chunks re-ranked by fused score (highest first).
    """
    if not dense_results:
        return []

    query_terms = _tokenize(query_text)
    if not query_terms:
        # No keywords to hybridise -- return dense results unchanged
        return dense_results

    # Build corpus-level stats from the dense result set
    tokenized: list[list[str]] = [
        _tokenize(doc.get("text") or "") for doc in dense_results
    ]
    avg_dl = sum(len(t) for t in tokenized) / max(len(tokenized), 1)

    df: dict[str, int] = {}
    for tokens in tokenized:
        for term in set(tokens):
            df[term] = df.get(term, 0) + 1

    num_docs = len(dense_results)

    # BM25 scores -> BM25 rank (1-based)
    bm25_raw = [
        _bm25_score(query_terms, tok, avg_dl, df, num_docs)
        for tok in tokenized
    ]
    bm25_order = sorted(range(num_docs), key=lambda i: bm25_raw[i], reverse=True)
    bm25_rank: dict[int, int] = {doc_idx: rank + 1 for rank, doc_idx in enumerate(bm25_order)}

    # Dense rank is input order (1-based)
    fused: list[dict] = []
    for dense_rank, (chunk, _bm25_score_val) in enumerate(
        zip(dense_results, bm25_raw), start=1
    ):
        b_rank = bm25_rank.get(dense_rank - 1, num_docs)
        fused.append({**chunk, "score": _rrf(dense_rank, b_rank)})

    return sorted(fused, key=lambda x: float(x.get("score", 0.0)), reverse=True)
