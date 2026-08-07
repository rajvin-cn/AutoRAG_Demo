"""RAGAS evaluation service — 10 metrics per evaluation run (D-16, answer_correctness added
for the Evaluation Center's golden-question batch runs).

Metrics:
  Original RAGAS (5): faithfulness, context_recall, answer_relevancy, context_precision,
                       answer_correctness (None when no real ground_truth is supplied —
                       never fabricated against a self-referential fallback)
  Extended IR (5):    mrr, ndcg, recall_at_5, recall_at_10, search_latency_ms

Rule 86 compliance: All LLM calls route through LLMService. Cost computed there only.
Rule 70 compliance: All inputs must be PII-masked before reaching this service.
Prompt versioning: Jinja2 templates at module level — v1.0.

Spec: .claude/specs/agents/05-evaluator.md
"""
from __future__ import annotations

import json
import logging
import math
import re
import uuid
from dataclasses import dataclass, field
from typing import Any

from jinja2 import Template

from app.core.config import get_settings
from app.core.exceptions import EvaluationFailedError
from app.services.llm_service import LLMResponse, LLMService

logger = logging.getLogger(__name__)


@dataclass
class _JudgeCallStats:
    """Accumulates real runtime metadata across every LLM-judge call made by
    one compute_ragas() invocation (ADR-012, 03-Aug-2026; extended per
    review feedback the same day with success/failure/fallback tracking).

    provider_label is captured from the FIRST call only -- with a single
    deterministic JUDGE_PROVIDER_ORDER chain, every call in one run resolves
    to the same provider/model unless a mid-run failover happens (a real,
    if rare, possibility flagged in ADR-012's Consequences section). Use
    fallback_used (below) to detect when that actually happened, rather than
    assuming provider_label alone represents every call.

    "Success" here means the LLM responded AND returned usable output (a
    non-empty verdicts list, in the one place this codebase currently
    retries on unparseable output -- _call_and_extract_verdicts). The three
    single-score judge calls (_compute_answer_relevancy/_context_precision/
    _answer_correctness) have no retry-on-unparseable logic today, so every
    response they receive is recorded as success=True -- this is an honest
    reflection of current behavior, not a claim that those calls can never
    fail to parse. A call that fails at the LLMService.call() level (every
    provider in the chain exhausted) never reaches record() at all -- it
    raises LLMProviderError, which propagates out of compute_ragas() as
    EvaluationFailedError; there is no "some judge calls silently failed,
    evaluation continued anyway" path in this codebase.

    latency_ms and total_tokens are summed across every attempt, including
    discarded/retried ones (matches the existing cost-accumulation policy —
    G-9, 02-Aug-2026, .claude/specs/unified-score.md §9).
    """

    provider_label: str | None = field(default=None)
    total_latency_ms: int = field(default=0)
    total_tokens: int = field(default=0)
    total_calls: int = field(default=0)
    successful_calls: int = field(default=0)
    failed_calls: int = field(default=0)
    _distinct_providers: set[str] = field(default_factory=set)

    def record(self, response: LLMResponse, *, success: bool = True) -> None:
        if self.provider_label is None:
            self.provider_label = response.provider
        self._distinct_providers.add(response.provider)
        self.total_latency_ms += response.latency_ms
        self.total_tokens += response.total_tokens
        self.total_calls += 1
        if success:
            self.successful_calls += 1
        else:
            self.failed_calls += 1

    @property
    def fallback_used(self) -> bool:
        """True when this run's judge calls did not all resolve to the same
        provider -- i.e. a mid-run failover genuinely happened (see
        provider_label's docstring note above)."""
        return len(self._distinct_providers) > 1


def _split_provider_label(label: str | None) -> tuple[str | None, str | None]:
    """Split a provider label ("openrouter:meta-llama/llama-3.3-70b-instruct" or
    the historical bare EURI alias "gemini-flash-3.5") into (provider, model).

    Matches the label convention resolve_chat_provider_chain()/
    resolve_judge_provider_chain() already use (app/core/config.py):
    direct-provider entries are "{family}:{real_model_id}"; EURI-routed
    entries are the bare alias string with no family prefix.
    """
    if label is None:
        return None, None
    if ":" in label:
        provider, model = label.split(":", 1)
        return provider, model
    return "euri", label

# ─────────────────────────────────────────────────────────────────────────────
# Prompt Templates — v1.0
# Rule ai-safety.md: versioned, Jinja2, negative constraint mandatory.
# ─────────────────────────────────────────────────────────────────────────────

_FAITHFULNESS_PROMPT_V1 = Template(
    """\
You are an evaluation system assessing answer faithfulness. Prompt version: v1.0

Context (the only permitted source of truth):
{{ context }}

Answer to evaluate:
{{ answer }}

Task:
1. Extract each distinct factual claim or statement from the Answer.
2. For each claim, determine if it is directly supported by the Context above.
3. Do not invent facts if the context is empty or does not contain the information.
4. A claim is unsupported if the context is silent on the topic.

Return ONLY valid JSON — no markdown fences, no explanation:
{"claims": ["claim1", "claim2"], "verdicts": [1, 0]}

verdicts: 1 = supported by context, 0 = not supported or fabricated.\
"""
)

_CONTEXT_RECALL_PROMPT_V1 = Template(
    """\
You are an evaluation system assessing context recall. Prompt version: v1.0

Ground Truth (the ideal expected answer):
{{ ground_truth }}

Retrieved Context:
{{ context }}

Task:
1. Break the Ground Truth into individual key sentences or claims.
2. For each sentence, determine if it is present in the Retrieved Context.
3. Do not invent facts if the context is empty.

Return ONLY valid JSON — no markdown fences, no explanation:
{"sentences": ["sentence1", "sentence2"], "verdicts": [1, 0]}

verdicts: 1 = found in context, 0 = not found.\
"""
)

_ANSWER_RELEVANCY_PROMPT_V1 = Template(
    """\
You are an evaluation system assessing answer relevancy. Prompt version: v1.0

Original Question:
{{ query }}

Answer:
{{ answer }}

Task:
Evaluate how directly and completely the Answer responds to the Original Question.
Consider: Does it address what was asked? Is it focused? Does it avoid irrelevant content?
Do not invent facts if the context is empty.

Return ONLY valid JSON — no markdown fences, no explanation:
{"score": 0.85, "reasoning": "one brief sentence"}

score: 0.0 (completely irrelevant) to 1.0 (perfectly relevant and complete).\
"""
)

_CONTEXT_PRECISION_PROMPT_V1 = Template(
    """\
You are an evaluation system assessing context precision. Prompt version: v1.0

Question: {{ query }}

Reference / Expected Answer:
{{ reference }}

Retrieved Context Chunks ({{ chunks | length }} total):
{% for chunk in chunks %}Chunk {{ loop.index }}: {{ chunk }}
{% endfor %}
Task:
For each chunk, determine if it is useful for answering the Question given the Reference.
A chunk is useful if it contains information relevant to the question.
Do not invent facts if chunks are empty or unrelated.

Return ONLY valid JSON with exactly {{ chunks | length }} verdicts — no explanation:
{"verdicts": [1, 0, 1]}

verdicts: 1 = useful chunk, 0 = not useful. Length MUST equal number of chunks.\
"""
)

_ANSWER_CORRECTNESS_PROMPT_V1 = Template(
    """\
You are an evaluation system assessing answer correctness. Prompt version: v1.0

Question: {{ query }}

Ground Truth (the known correct answer):
{{ ground_truth }}

Answer to evaluate:
{{ answer }}

Task:
Compare the Answer to the Ground Truth. Judge factual correctness only — wording,
length, and phrasing differences do not matter if the facts match.
Do not invent facts not present in either the Answer or the Ground Truth.

Return ONLY valid JSON — no markdown fences, no explanation:
{"score": 0.85, "reasoning": "one brief sentence"}

score: 0.0 (factually wrong or contradicts ground truth) to 1.0 (factually identical).\
"""
)


class RAGASService:
    """Compute all 10 RAGAS metrics for an evaluation run.

    5 original RAGAS metrics use LLMService (LLM-as-judge).
    5 extended IR metrics are pure ranking math — no LLM calls.

    Rule 86: Cost computed only inside LLMService — never here.
    Rule 70: Caller is responsible for PII-masking all inputs before calling.
    """

    def __init__(self, llm_service: LLMService) -> None:
        self._llm = llm_service

    # ─────────────────────────────────────────────────────────────────────────
    # Public: 4 original RAGAS metrics (LLM-as-judge)
    # ─────────────────────────────────────────────────────────────────────────

    async def compute_ragas(
        self,
        *,
        query: str,
        answer: str,
        context_chunks: list[str],
        x_trace_id: str,
        ground_truth: str | None = None,
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
    ) -> tuple[dict[str, float | None], dict[str, str], float, dict[str, Any]]:
        """Compute the 5 original RAGAS metrics.

        Args:
            query: Rewritten user query (must be PII-masked — Rule 70).
            answer: LLM-generated answer (must be PII-masked — Rule 70).
            context_chunks: Retrieved context strings (must be PII-masked).
            x_trace_id: Trace ID propagated from API boundary — logged on every call.
            ground_truth: Expected answer for context_recall. Falls back to answer
                          when not provided (self-consistency evaluation). Also
                          gates answer_correctness — see that key's note below.
            organization_id: Passed through to LLMService.call() so each of the
                          judge calls this method makes lands a real row in
                          agent_metrics (12-Jul-2026 — previously every call
                          site in the codebase omitted these IDs, so the table
                          was never actually populated despite being real).
            run_id: See organization_id.

        Returns:
            Tuple of (metrics, reasoning).
            metrics: Dict with keys: faithfulness, context_recall, answer_relevancy,
            context_precision, answer_correctness. All are floats in [0.0, 1.0]
            except answer_correctness, which is None when no real ground_truth
            was supplied (comparing against the answer-as-its-own-reference
            fallback used for context_recall would be circular and always
            score 1.0 — a fabricated-looking result, not a real measurement;
            same NOT_COLLECTED discipline as the extended IR metrics, P0.6-1).
            reasoning: Dict with up to two keys (answer_relevancy,
            answer_correctness) holding the judge LLM's one-sentence
            explanation for that score — empty dict when neither is available
            (V4 fast-follow, 26-Jul-2026). The caller is responsible for
            merging this into its own ragas_metrics blob.
            cost_usd: Sum of every LLM call this method made (all 4-5 judges,
            including any discarded/retried faithfulness or context_recall
            attempts) -- G-9 (02-Aug-2026), see
            .claude/specs/unified-score.md §9. Never estimated.
            judge_metadata: (ADR-012, 03-Aug-2026) Real runtime judge info --
            judge_provider, judge_model (split from the first judge call's
            provider label -- see _split_provider_label()), judge_latency_ms
            and judge_tokens (summed across every judge call this method
            made, including discarded/retried attempts, same policy as
            cost_usd above). Empty dict if zero judge calls were made (e.g.
            an empty answer short-circuits every _compute_* method before
            any LLM call happens) -- never fabricated.

        Raises:
            EvaluationFailedError: On critical computation failure.
        """
        # Context optimization (V4 MVP, 26-Jul-2026): cap chunk count and
        # per-chunk length before building any judge prompt -- an untruncated
        # 3-chunk context can exceed 7,500 chars and blow a free-tier judge's
        # per-minute token budget in a single call. Only affects what the
        # RAGAS judge sees, never the real generated answer or the chunks
        # persisted for "Retrieved Context" display (evaluation_dispatch.py's
        # build_retrieved_context_preview uses the untruncated originals).
        settings = get_settings()
        truncated_chunks = [
            chunk[: settings.batch_eval_max_context_chars]
            for chunk in context_chunks[: settings.batch_eval_max_context_chunks]
        ]
        context = "\n\n".join(truncated_chunks) if truncated_chunks else ""
        reference = ground_truth if ground_truth else answer

        logger.info(
            "RAGAS evaluation started",
            extra={
                "x_trace_id": x_trace_id,
                "num_context_chunks": len(context_chunks),
                "has_ground_truth": ground_truth is not None,
            },
        )

        # G-9 (02-Aug-2026): accumulate real cost across every judge call made
        # in this method, including discarded/retried attempts -- see
        # .claude/specs/unified-score.md §9 for the cost-inclusion policy.
        total_cost_usd = 0.0
        # ADR-012 (03-Aug-2026): shared accumulator across every judge call
        # this method makes -- see _JudgeCallStats' docstring.
        judge_stats = _JudgeCallStats()
        try:
            faithfulness, faithfulness_cost = await self._compute_faithfulness(
                answer=answer,
                context=context,
                x_trace_id=x_trace_id,
                organization_id=organization_id,
                run_id=run_id,
                judge_stats=judge_stats,
            )
            total_cost_usd += faithfulness_cost
            context_recall, context_recall_cost = await self._compute_context_recall(
                ground_truth=reference,
                context=context,
                x_trace_id=x_trace_id,
                organization_id=organization_id,
                run_id=run_id,
                judge_stats=judge_stats,
            )
            total_cost_usd += context_recall_cost
            answer_relevancy, answer_relevancy_reasoning, answer_relevancy_cost = (
                await self._compute_answer_relevancy(
                    query=query,
                    answer=answer,
                    x_trace_id=x_trace_id,
                    organization_id=organization_id,
                    run_id=run_id,
                    judge_stats=judge_stats,
                )
            )
            total_cost_usd += answer_relevancy_cost
            context_precision, context_precision_cost = await self._compute_context_precision(
                query=query,
                context_chunks=truncated_chunks,
                reference=reference,
                x_trace_id=x_trace_id,
                organization_id=organization_id,
                run_id=run_id,
                judge_stats=judge_stats,
            )
            total_cost_usd += context_precision_cost
            answer_correctness: float | None = None
            answer_correctness_reasoning: str | None = None
            if ground_truth:
                (
                    answer_correctness,
                    answer_correctness_reasoning,
                    answer_correctness_cost,
                ) = await self._compute_answer_correctness(
                    query=query,
                    answer=answer,
                    ground_truth=ground_truth,
                    x_trace_id=x_trace_id,
                    organization_id=organization_id,
                    run_id=run_id,
                    judge_stats=judge_stats,
                )
                total_cost_usd += answer_correctness_cost
        except EvaluationFailedError:
            raise
        except Exception as exc:
            logger.error(
                "RAGAS computation failed",
                extra={"x_trace_id": x_trace_id, "error": str(exc)},
            )
            raise EvaluationFailedError(
                f"RAGAS metric computation failed: {exc}"
            ) from exc

        metrics: dict[str, float | None] = {
            "faithfulness": faithfulness,
            "context_recall": context_recall,
            "answer_relevancy": answer_relevancy,
            "context_precision": context_precision,
            "answer_correctness": answer_correctness,
        }
        # Judge reasoning (V4 fast-follow, 26-Jul-2026) -- only answer_relevancy
        # and answer_correctness are single-score-with-reasoning judge calls;
        # faithfulness/context_recall/context_precision are per-chunk verdict
        # lists with no natural single reasoning string, so they're omitted
        # here rather than fabricated. Returned separately (not merged into
        # `metrics`) so this method's return type stays dict[str, float | None]
        # -- the caller (evaluator.py) merges it into its own dict[str, Any]
        # ragas_metrics blob, where the reasoning key already belongs.
        reasoning: dict[str, str] = {}
        if answer_relevancy_reasoning:
            reasoning["answer_relevancy"] = answer_relevancy_reasoning
        if answer_correctness_reasoning:
            reasoning["answer_correctness"] = answer_correctness_reasoning
        # ADR-012 (03-Aug-2026): real runtime judge metadata, never fabricated --
        # empty dict when zero judge calls were actually made (e.g. every
        # _compute_* short-circuited on empty inputs before any LLM call).
        judge_provider, judge_model = _split_provider_label(judge_stats.provider_label)
        judge_metadata: dict[str, Any] = {}
        if judge_provider is not None:
            judge_metadata = {
                "judge_provider": judge_provider,
                "judge_model": judge_model,
                "judge_latency_ms": judge_stats.total_latency_ms,
                "judge_tokens": judge_stats.total_tokens,
                "judge_cost_usd": round(total_cost_usd, 8),
                "judge_total_calls": judge_stats.total_calls,
                # Added per review feedback (03-Aug-2026) -- see
                # _JudgeCallStats' docstring for exactly what "success"/
                # "fallback" mean given this codebase's real retry/failover
                # behavior.
                "judge_successful_calls": judge_stats.successful_calls,
                "judge_failed_calls": judge_stats.failed_calls,
                "judge_fallback_used": judge_stats.fallback_used,
                # 06-Aug-2026 fix: resolve_judge_provider_chain() returns
                # resolved labels ("openrouter:meta-llama/...", but bare
                # EURI aliases like "gemini-flash-3.5" for gemini/kimi) --
                # mixing full model IDs and bare aliases in the same list
                # is not the clean family-name list ["openrouter", "gemini",
                # "kimi"] this field is documented to be (ADR-012 review).
                # The real configured order (judge_provider_order, falling
                # back to chat_provider_order exactly like
                # resolve_judge_provider_chain() itself does) is the honest
                # source for plain family names.
                "judge_provider_chain": [
                    n.strip()
                    for n in (settings.judge_provider_order or settings.chat_provider_order).split(",")
                    if n.strip()
                ],
            }

        logger.info(
            "RAGAS metrics computed",
            extra={
                "x_trace_id": x_trace_id,
                "metrics": metrics,
                "cost_usd": total_cost_usd,
                "judge_provider": judge_provider,
                "judge_model": judge_model,
            },
        )
        return metrics, reasoning, total_cost_usd, judge_metadata

    # ─────────────────────────────────────────────────────────────────────────
    # Public: 5 extended IR metrics (pure ranking math — no LLM)
    # ─────────────────────────────────────────────────────────────────────────

    def compute_extended_metrics(
        self,
        *,
        retrieved_chunks: list[dict[str, Any]],
        relevant_ids: list[str] | None = None,
        search_latency_ms: int = 0,
    ) -> dict[str, float | None]:
        """Compute 5 extended IR metrics from the retrieved chunk ranking.

        Args:
            retrieved_chunks: Ranked list of chunk dicts (must have 'id' or 'chunk_id').
            relevant_ids: Known-relevant chunk IDs for ranking evaluation. When None
                          (no labeled eval data), the 4 ranking metrics are
                          genuinely NOT_COLLECTED — P0.6-1 (13-Jul-2026) removed
                          the previous silent 0.5 "neutral" fallback, which let a
                          fabricated mid-point value pass as a real measurement
                          (verification/qa/MVP_VALIDATION_HISTORY.md's Section 17 (Metrics Wiring Matrix)).
            search_latency_ms: Retrieval timing in ms — passed through from GraphState.
                                Always a real measurement, never a placeholder.

        Returns:
            Dict with keys: mrr, ndcg, recall_at_5, recall_at_10, search_latency_ms.
            The 4 ranking metrics are floats in [0.0, 1.0] when relevant_ids was
            supplied, else None (NOT_COLLECTED — caller must not present as measured).
            search_latency_ms is always a real float in milliseconds.
        """
        if not retrieved_chunks or relevant_ids is None:
            return {
                "mrr": None,
                "ndcg": None,
                "recall_at_5": None,
                "recall_at_10": None,
                "search_latency_ms": float(search_latency_ms),
            }

        chunk_ids = [
            str(c.get("id") or c.get("chunk_id") or c.get("metadata", {}).get("id", ""))
            for c in retrieved_chunks
        ]
        relevant_set = set(relevant_ids)

        return {
            "mrr": self._compute_mrr(chunk_ids, relevant_set),
            "ndcg": self._compute_ndcg_at_k(chunk_ids, relevant_set, k=10),
            "recall_at_5": self._compute_recall_at_k(chunk_ids, relevant_set, k=5),
            "recall_at_10": self._compute_recall_at_k(chunk_ids, relevant_set, k=10),
            "search_latency_ms": float(search_latency_ms),
        }

    # ─────────────────────────────────────────────────────────────────────────
    # Private: LLM-based metric computations
    # ─────────────────────────────────────────────────────────────────────────

    async def _compute_faithfulness(
        self,
        *,
        answer: str,
        context: str,
        x_trace_id: str,
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
        judge_stats: _JudgeCallStats | None = None,
    ) -> tuple[float, float]:
        """Faithfulness = fraction of answer claims supported by retrieved context.

        A score of 0.0 means the answer is entirely unsupported (likely hallucinated).
        A score of 1.0 means every claim traces back to the context.

        Returns (faithfulness, cost_usd) -- G-9 (02-Aug-2026), see
        .claude/specs/unified-score.md §9.
        """
        if not answer.strip():
            return 1.0, 0.0  # empty answer — no unsupported claims possible
        if not context.strip():
            return 0.0, 0.0  # no context — no claims can be supported

        prompt = _FAITHFULNESS_PROMPT_V1.render(answer=answer, context=context)
        verdicts, cost_usd = await self._call_and_extract_verdicts(
            prompt=prompt,
            x_trace_id=x_trace_id,
            organization_id=organization_id,
            run_id=run_id,
            judge_stats=judge_stats,
        )
        if not verdicts:
            logger.warning(
                "Faithfulness: LLM returned empty verdicts list after retry",
                extra={"x_trace_id": x_trace_id},
            )
            return 0.0, cost_usd
        return (
            round(sum(v for v in verdicts if isinstance(v, (int, float))) / len(verdicts), 4),
            cost_usd,
        )

    async def _compute_context_recall(
        self,
        *,
        ground_truth: str,
        context: str,
        x_trace_id: str,
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
        judge_stats: _JudgeCallStats | None = None,
    ) -> tuple[float, float]:
        """Context Recall = fraction of ground-truth sentences attributable to context.

        Returns (context_recall, cost_usd) -- G-9 (02-Aug-2026), see
        .claude/specs/unified-score.md §9.
        """
        if not ground_truth.strip() or not context.strip():
            return 0.0, 0.0

        prompt = _CONTEXT_RECALL_PROMPT_V1.render(
            ground_truth=ground_truth, context=context
        )
        verdicts, cost_usd = await self._call_and_extract_verdicts(
            prompt=prompt,
            x_trace_id=x_trace_id,
            organization_id=organization_id,
            run_id=run_id,
            judge_stats=judge_stats,
        )
        if not verdicts:
            return 0.0, cost_usd
        return (
            round(sum(v for v in verdicts if isinstance(v, (int, float))) / len(verdicts), 4),
            cost_usd,
        )

    async def _compute_answer_relevancy(
        self,
        *,
        query: str,
        answer: str,
        x_trace_id: str,
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
        judge_stats: _JudgeCallStats | None = None,
    ) -> tuple[float, str | None, float]:
        """Answer Relevancy = how directly the answer addresses the question (0.0–1.0).

        Returns (score, reasoning, cost_usd) -- the judge's one-sentence reasoning was
        previously parsed then discarded; now threaded through to
        compute_ragas()'s "reasoning" key so it can be persisted and shown
        in the UI as "Judge Reason" (V4 fast-follow, 26-Jul-2026). cost_usd
        added G-9 (02-Aug-2026), see .claude/specs/unified-score.md §9."""
        if not answer.strip() or not query.strip():
            return 0.0, None, 0.0

        prompt = _ANSWER_RELEVANCY_PROMPT_V1.render(query=query, answer=answer)
        response = await self._llm.call(
            prompt=prompt,
            x_trace_id=x_trace_id,
            agent_name="evaluator",
            organization_id=organization_id,
            run_id=run_id,
            chain="judge",
        )
        if judge_stats is not None:
            judge_stats.record(response)
        data = self._extract_json(response.content, x_trace_id=x_trace_id)
        score = float(data.get("score", 0.0))
        reasoning = data.get("reasoning")
        return (
            round(max(0.0, min(1.0, score)), 4),
            (str(reasoning) if reasoning else None),
            response.cost_usd,
        )

    async def _compute_context_precision(
        self,
        *,
        query: str,
        context_chunks: list[str],
        reference: str,
        x_trace_id: str,
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
        judge_stats: _JudgeCallStats | None = None,
    ) -> tuple[float, float]:
        """Context Precision = Average Precision of useful chunks in the ranked list.

        Implements the standard RAGAS Average Precision formula:
        AP = sum(precision@k * relevant[k] for k in 1..n) / total_relevant

        Returns (context_precision, cost_usd) -- G-9 (02-Aug-2026), see
        .claude/specs/unified-score.md §9.
        """
        if not context_chunks or not query.strip():
            return 0.0, 0.0

        prompt = _CONTEXT_PRECISION_PROMPT_V1.render(
            query=query, chunks=context_chunks, reference=reference
        )
        response = await self._llm.call(
            prompt=prompt,
            x_trace_id=x_trace_id,
            agent_name="evaluator",
            organization_id=organization_id,
            run_id=run_id,
            chain="judge",
        )
        if judge_stats is not None:
            judge_stats.record(response)
        data = self._extract_json(response.content, x_trace_id=x_trace_id)
        verdicts: list[int] = data.get("verdicts", [])
        if not verdicts:
            return 0.0, response.cost_usd

        # Standard Average Precision (MAP-style) — used by RAGAS library
        hits = 0
        sum_precision = 0.0
        for k, verdict in enumerate(verdicts, start=1):
            if verdict == 1:
                hits += 1
                sum_precision += hits / k

        return round(sum_precision / hits if hits > 0 else 0.0, 4), response.cost_usd

    async def _compute_answer_correctness(
        self,
        *,
        query: str,
        answer: str,
        ground_truth: str,
        x_trace_id: str,
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
        judge_stats: _JudgeCallStats | None = None,
    ) -> tuple[float, str | None, float]:
        """Answer Correctness = how factually correct the answer is versus a real ground truth.

        Caller (compute_ragas) only invokes this when a real ground_truth was
        supplied — never against the answer-as-its-own-reference fallback used
        for context_recall, which would make this score trivially 1.0.

        Returns (score, reasoning, cost_usd) -- see _compute_answer_relevancy's
        docstring for why reasoning is now threaded through (V4 fast-follow,
        26-Jul-2026). cost_usd added G-9 (02-Aug-2026), see
        .claude/specs/unified-score.md §9.
        """
        if not answer.strip() or not ground_truth.strip():
            return 0.0, None, 0.0

        prompt = _ANSWER_CORRECTNESS_PROMPT_V1.render(
            query=query, answer=answer, ground_truth=ground_truth
        )
        response = await self._llm.call(
            prompt=prompt,
            x_trace_id=x_trace_id,
            agent_name="evaluator",
            organization_id=organization_id,
            run_id=run_id,
            chain="judge",
        )
        if judge_stats is not None:
            judge_stats.record(response)
        data = self._extract_json(response.content, x_trace_id=x_trace_id)
        score = float(data.get("score", 0.0))
        reasoning = data.get("reasoning")
        return (
            round(max(0.0, min(1.0, score)), 4),
            (str(reasoning) if reasoning else None),
            response.cost_usd,
        )

    # ─────────────────────────────────────────────────────────────────────────
    # Private: IR ranking math — no LLM calls
    # ─────────────────────────────────────────────────────────────────────────

    def _compute_mrr(self, chunk_ids: list[str], relevant_set: set[str]) -> float:
        """Mean Reciprocal Rank — reciprocal of the rank of the first relevant chunk."""
        for rank, chunk_id in enumerate(chunk_ids, start=1):
            if chunk_id in relevant_set:
                return round(1.0 / rank, 4)
        return 0.0

    def _compute_ndcg_at_k(
        self, chunk_ids: list[str], relevant_set: set[str], k: int = 10
    ) -> float:
        """nDCG@k — normalized discounted cumulative gain with binary relevance."""
        top_k = chunk_ids[:k]
        dcg = sum(
            1.0 / math.log2(i + 2)
            for i, cid in enumerate(top_k)
            if cid in relevant_set
        )
        ideal_hits = min(len(relevant_set), k)
        idcg = sum(1.0 / math.log2(i + 2) for i in range(ideal_hits))
        if idcg == 0.0:
            return 0.0
        return round(min(dcg / idcg, 1.0), 4)

    def _compute_recall_at_k(
        self, chunk_ids: list[str], relevant_set: set[str], k: int
    ) -> float:
        """Recall@k — fraction of relevant chunks found in the top-k results."""
        if not relevant_set:
            return 0.0
        top_k_hits = sum(1 for cid in chunk_ids[:k] if cid in relevant_set)
        return round(top_k_hits / len(relevant_set), 4)

    # ─────────────────────────────────────────────────────────────────────────
    # Private: judge-LLM call with a bounded retry on unparseable JSON
    # ─────────────────────────────────────────────────────────────────────────

    async def _call_and_extract_verdicts(
        self,
        *,
        prompt: str,
        x_trace_id: str,
        organization_id: uuid.UUID | None,
        run_id: uuid.UUID | None,
        max_attempts: int = 2,
        judge_stats: _JudgeCallStats | None = None,
    ) -> tuple[list[int], float]:
        """Call the judge LLM and extract a ``verdicts`` list, retrying once on a
        malformed/unparseable response.

        19-Jul-2026 fix: live-confirmed on a real evaluation run -- the exact same
        query/pipeline/context that scored faithfulness=0.0 on one run (via
        "JSON extraction failed") scored faithfulness=1.0 on an unmodified retry,
        confirming this was LLM response flakiness, not a real hallucination. A
        single unparseable response should not silently zero the Unified Score's
        faithfulness term (a hard deployment-gate input) when a second attempt
        reliably resolves it -- same "transient failure gets a bounded retry"
        principle already used in llm_service.py / embedding_service.py.

        Returns (verdicts, total_cost_usd) -- G-9 (02-Aug-2026): every attempt
        (including a discarded, unparseable one) incurs a real LLM cost, so the
        cost of ALL attempts is summed and returned, not just the successful one.
        See .claude/specs/unified-score.md §9 for the cost-inclusion policy.
        """
        last_verdicts: list[int] = []
        total_cost_usd = 0.0
        for attempt in range(max_attempts):
            response = await self._llm.call(
                prompt=prompt,
                x_trace_id=x_trace_id,
                agent_name="evaluator",
                organization_id=organization_id,
                run_id=run_id,
                chain="judge",
            )
            total_cost_usd += response.cost_usd
            data = self._extract_json(response.content, x_trace_id=x_trace_id)
            last_verdicts = data.get("verdicts", [])
            if judge_stats is not None:
                judge_stats.record(response, success=bool(last_verdicts))
            if last_verdicts:
                return last_verdicts, total_cost_usd
            if attempt < max_attempts - 1:
                logger.warning(
                    "Judge LLM response unparseable, retrying",
                    extra={"x_trace_id": x_trace_id, "attempt": attempt + 1},
                )
        return last_verdicts, total_cost_usd

    # ─────────────────────────────────────────────────────────────────────────
    # Private: JSON extraction (robust against markdown fences and partial JSON)
    # ─────────────────────────────────────────────────────────────────────────

    def _extract_json(self, text: str, *, x_trace_id: str) -> dict[str, Any]:
        """Extract the first valid JSON object from an LLM response string.

        Handles markdown code fences (```json ... ```) and stray whitespace.
        Falls back to empty dict on parse failure — callers handle empty gracefully.
        """
        # Strip markdown code fences
        cleaned = re.sub(r"```(?:json)?\s*|\s*```", "", text).strip()

        # Try to find a JSON object directly
        match = re.search(r"\{[\s\S]*?\}", cleaned)
        if match:
            try:
                parsed = json.loads(match.group())
                if isinstance(parsed, dict):
                    return parsed  # type: ignore[return-value]
            except json.JSONDecodeError:
                pass

        # Try the whole cleaned string
        try:
            result = json.loads(cleaned)
            if isinstance(result, dict):
                return result
        except json.JSONDecodeError:
            pass

        logger.warning(
            "JSON extraction failed — LLM response not parseable",
            extra={"x_trace_id": x_trace_id, "raw_snippet": text[:300]},
        )
        return {}
