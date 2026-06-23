"""
Hallucination Scorer — AutoRAG v3.0
Computes faithfulness score (0.0–1.0) between LLM output and retrieved context.
Faithfulness < 0.5 is a hard deployment block — non-bypassable.

Integrates with RAGAS faithfulness metric. Called in the Evaluator node.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)

# Hard block threshold — must match CLAUDE.md §9 deployment gate
FAITHFULNESS_HARD_BLOCK = 0.5


@dataclass
class HallucinationScore:
    faithfulness: float
    blocked: bool
    reason: str | None
    unsupported_claims: list[str]


async def score_hallucination(
    generated_answer: str,
    context_chunks: list[dict],
    trace_id: str,
) -> HallucinationScore:
    """
    Computes faithfulness score using RAGAS-compatible approach.
    Any answer with faithfulness < 0.5 sets blocked=True immediately.

    Implementation note: in production, this calls the RAGAS faithfulness evaluator
    via the LLM service. The stub below shows the interface contract.
    """
    # TODO: replace with real RAGAS faithfulness call via LLM service
    # faithfulness = await ragas_service.faithfulness(generated_answer, context_chunks, trace_id)
    faithfulness = 0.0  # placeholder — implementation required
    unsupported_claims: list[str] = []

    blocked = faithfulness < FAITHFULNESS_HARD_BLOCK
    reason = (
        f"Faithfulness {faithfulness:.2f} < {FAITHFULNESS_HARD_BLOCK} — hard block"
        if blocked
        else None
    )

    if blocked:
        logger.error(
            "Hallucination hard block triggered",
            extra={"trace_id": trace_id, "faithfulness": faithfulness},
        )

    return HallucinationScore(
        faithfulness=faithfulness,
        blocked=blocked,
        reason=reason,
        unsupported_claims=unsupported_claims,
    )
