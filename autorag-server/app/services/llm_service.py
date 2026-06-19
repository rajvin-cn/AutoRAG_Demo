"""LLM call wrapper with failover chain: Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5.

Rule 86: This is the ONLY module allowed to calculate cost_usd.
  - Loads pricing from config/model_pricing.yaml via settings.model_pricing
  - Pushes Prometheus metrics (AGENT_COST, AGENT_LATENCY, AGENT_TOKENS, PROVIDER_*)
  - Returns LLMResponse — callers append to execution_trace, never compute cost themselves
"""
from __future__ import annotations

import logging
import time
import uuid
from dataclasses import dataclass
from typing import Any

import google.generativeai as genai
import httpx

from app.core.config import settings
from app.core.exceptions import LLMProviderError
from app.metrics import (
    AGENT_COST,
    AGENT_LATENCY,
    AGENT_TOKENS,
    PROVIDER_FAILURES,
    PROVIDER_RATE_LIMITS,
    PROVIDER_SWITCHES,
    PROVIDER_TIMEOUTS,
    QUERY_COST,
)

logger = logging.getLogger(__name__)

# Failover chain — order is fixed by Rule 60 and config/model_pricing.yaml
_PROVIDER_CHAIN: list[str] = ["gemini-flash-3.5", "kimi-k2.6", "gemini-3.5"]

# Gemini model name mapping (provider key → Gemini SDK model name)
_GEMINI_MODEL_MAP: dict[str, str] = {
    "gemini-flash-3.5": "gemini-1.5-flash",
    "gemini-3.5": "gemini-1.5-pro",
}

# KiMi API endpoint (OpenAI-compatible)
_KIMI_API_BASE = "https://api.moonshot.cn/v1"
_KIMI_MODEL = "moonshot-v1-8k"

# Embedding model — Gemini Embedding 2 (768-dim, frozen contract)
_EMBED_MODEL = "models/text-embedding-004"


@dataclass
class LLMResponse:
    """Result of a single LLM call — Rule 86 cost carrier.

    Callers must append these fields to execution_trace. Never re-compute cost_usd.
    """

    text: str
    provider: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    cost_usd: float
    latency_ms: int


class LLMService:
    """Single point of entry for all LLM calls.

    Failover: Gemini Flash 3.5 (primary) → KiMi K2.6 → Gemini 3.5 (last resort).
    Cost is calculated here and nowhere else (Rule 86 §2).
    """

    def __init__(self) -> None:
        self._pricing: dict[str, Any] = settings.model_pricing
        if settings.gemini_api_key:
            genai.configure(api_key=settings.gemini_api_key)

    # ─────────────────────────────────────────────────────────────────
    # Public API
    # ─────────────────────────────────────────────────────────────────

    async def call(
        self,
        prompt: str,
        x_trace_id: str,
        max_tokens: int = 2048,
        agent_name: str = "unknown",
    ) -> LLMResponse:
        """Call LLM with automatic failover. Returns LLMResponse with cost fields.

        Args:
            prompt: The prompt to send (must already be PII-masked — Rule 70).
            x_trace_id: Trace ID propagated from API boundary (must be x_trace_id, Rule 86 §3).
            max_tokens: Maximum completion tokens.
            agent_name: Calling agent name for Prometheus labels.

        Returns:
            LLMResponse with all Rule 86 required fields.

        Raises:
            LLMProviderError: If all three providers in the failover chain fail.
        """
        last_exc: Exception | None = None

        for i, provider in enumerate(_PROVIDER_CHAIN):
            if i > 0:
                prev = _PROVIDER_CHAIN[i - 1]
                PROVIDER_SWITCHES.labels(
                    from_provider=prev, to_provider=provider
                ).inc()
                logger.warning(
                    "LLM provider switch",
                    extra={
                        "x_trace_id": x_trace_id,
                        "from_provider": prev,
                        "to_provider": provider,
                    },
                )

            try:
                response = await self._call_provider(
                    provider=provider,
                    prompt=prompt,
                    max_tokens=max_tokens,
                    x_trace_id=x_trace_id,
                )
                cost = self._calculate_cost(
                    provider=provider,
                    prompt_tokens=response.prompt_tokens,
                    completion_tokens=response.completion_tokens,
                )
                result = LLMResponse(
                    text=response.text,
                    provider=provider,
                    prompt_tokens=response.prompt_tokens,
                    completion_tokens=response.completion_tokens,
                    total_tokens=response.prompt_tokens + response.completion_tokens,
                    cost_usd=cost,
                    latency_ms=response.latency_ms,
                )
                self._push_metrics(agent_name=agent_name, result=result)
                logger.info(
                    "LLM call success",
                    extra={
                        "x_trace_id": x_trace_id,
                        "provider": provider,
                        "prompt_tokens": result.prompt_tokens,
                        "completion_tokens": result.completion_tokens,
                        "cost_usd": result.cost_usd,
                        "latency_ms": result.latency_ms,
                        "agent_name": agent_name,
                    },
                )
                return result

            except _RateLimitError:
                PROVIDER_RATE_LIMITS.labels(provider=provider).inc()
                PROVIDER_FAILURES.labels(provider=provider).inc()
                last_exc = Exception(f"{provider}: rate limited")
                logger.warning(
                    "LLM rate limit — trying next provider",
                    extra={"x_trace_id": x_trace_id, "provider": provider},
                )

            except _TimeoutError:
                PROVIDER_TIMEOUTS.labels(provider=provider).inc()
                PROVIDER_FAILURES.labels(provider=provider).inc()
                last_exc = Exception(f"{provider}: timeout")
                logger.warning(
                    "LLM timeout — trying next provider",
                    extra={"x_trace_id": x_trace_id, "provider": provider},
                )

            except Exception as exc:
                PROVIDER_FAILURES.labels(provider=provider).inc()
                last_exc = exc
                logger.warning(
                    "LLM provider error — trying next provider",
                    extra={
                        "x_trace_id": x_trace_id,
                        "provider": provider,
                        "error": str(exc),
                    },
                )

        raise LLMProviderError(
            f"All LLM providers exhausted. Last error: {last_exc}",
            x_trace_id=x_trace_id,
        )

    async def embed(self, text: str, x_trace_id: str) -> list[float]:
        """Embed text using Gemini Embedding 2. Returns 768-dim vector.

        Args:
            text: Input text (must already be PII-masked — Rule 70).
            x_trace_id: Trace ID for structured logging.

        Returns:
            List of 768 floats (embedding_dim is a frozen contract — docs/DB_SCHEMA.md).

        Raises:
            LLMProviderError: If Gemini embedding call fails.
        """
        try:
            start = time.monotonic()
            result = genai.embed_content(
                model=_EMBED_MODEL,
                content=text,
                task_type="retrieval_document",
            )
            latency_ms = int((time.monotonic() - start) * 1000)
            vector: list[float] = result["embedding"]
            logger.info(
                "Embedding success",
                extra={
                    "x_trace_id": x_trace_id,
                    "dim": len(vector),
                    "latency_ms": latency_ms,
                },
            )
            return vector
        except Exception as exc:
            logger.error(
                "Embedding call failed",
                extra={"x_trace_id": x_trace_id, "error": str(exc)},
            )
            raise LLMProviderError(
                f"Gemini Embedding 2 failed: {exc}", x_trace_id=x_trace_id
            ) from exc

    # ─────────────────────────────────────────────────────────────────
    # Internal: per-provider call implementations
    # ─────────────────────────────────────────────────────────────────

    async def _call_provider(
        self,
        provider: str,
        prompt: str,
        max_tokens: int,
        x_trace_id: str,
    ) -> "_RawResponse":
        if provider in _GEMINI_MODEL_MAP:
            return await self._call_gemini(
                model_name=_GEMINI_MODEL_MAP[provider],
                prompt=prompt,
                max_tokens=max_tokens,
                x_trace_id=x_trace_id,
            )
        if provider == "kimi-k2.6":
            return await self._call_kimi(
                prompt=prompt,
                max_tokens=max_tokens,
                x_trace_id=x_trace_id,
            )
        raise LLMProviderError(f"Unknown provider: {provider}", x_trace_id=x_trace_id)

    async def _call_gemini(
        self,
        model_name: str,
        prompt: str,
        max_tokens: int,
        x_trace_id: str,
    ) -> "_RawResponse":
        try:
            start = time.monotonic()
            model = genai.GenerativeModel(model_name)
            response = await model.generate_content_async(
                prompt,
                generation_config=genai.GenerationConfig(max_output_tokens=max_tokens),
            )
            latency_ms = int((time.monotonic() - start) * 1000)
            usage = response.usage_metadata
            return _RawResponse(
                text=response.text,
                prompt_tokens=usage.prompt_token_count,
                completion_tokens=usage.candidates_token_count,
                latency_ms=latency_ms,
            )
        except Exception as exc:
            err_str = str(exc).lower()
            if "quota" in err_str or "rate" in err_str or "429" in err_str:
                raise _RateLimitError(str(exc)) from exc
            if "timeout" in err_str or "deadline" in err_str:
                raise _TimeoutError(str(exc)) from exc
            raise

    async def _call_kimi(
        self,
        prompt: str,
        max_tokens: int,
        x_trace_id: str,
    ) -> "_RawResponse":
        if not settings.kimi_api_key:
            raise LLMProviderError("KIMI_API_KEY not set", x_trace_id=x_trace_id)
        try:
            start = time.monotonic()
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(
                    f"{_KIMI_API_BASE}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {settings.kimi_api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": _KIMI_MODEL,
                        "messages": [{"role": "user", "content": prompt}],
                        "max_tokens": max_tokens,
                    },
                )
            latency_ms = int((time.monotonic() - start) * 1000)
            if resp.status_code == 429:
                raise _RateLimitError("KiMi rate limited")
            resp.raise_for_status()
            data = resp.json()
            usage = data.get("usage", {})
            return _RawResponse(
                text=data["choices"][0]["message"]["content"],
                prompt_tokens=usage.get("prompt_tokens", 0),
                completion_tokens=usage.get("completion_tokens", 0),
                latency_ms=latency_ms,
            )
        except (_RateLimitError, _TimeoutError):
            raise
        except httpx.TimeoutException as exc:
            raise _TimeoutError(str(exc)) from exc
        except Exception:
            raise

    # ─────────────────────────────────────────────────────────────────
    # Internal: cost calculation (Rule 86 §2 — ONLY here)
    # ─────────────────────────────────────────────────────────────────

    def _calculate_cost(
        self,
        provider: str,
        prompt_tokens: int,
        completion_tokens: int,
    ) -> float:
        """Calculate cost in USD. Rates from config/model_pricing.yaml — never hardcoded."""
        pricing = self._pricing.get(provider)
        if not pricing:
            logger.warning("No pricing config for provider %s — cost reported as 0", provider)
            return 0.0
        input_cost = (prompt_tokens / 1_000_000) * pricing["input_per_million"]
        output_cost = (completion_tokens / 1_000_000) * pricing["output_per_million"]
        return round(input_cost + output_cost, 8)

    # ─────────────────────────────────────────────────────────────────
    # Internal: Prometheus push
    # ─────────────────────────────────────────────────────────────────

    def _push_metrics(self, agent_name: str, result: LLMResponse) -> None:
        """Push all Rule 86 §7 metrics for a completed LLM call."""
        AGENT_COST.labels(
            agent_name=agent_name, provider=result.provider
        ).inc(result.cost_usd)
        AGENT_LATENCY.labels(agent_name=agent_name).observe(result.latency_ms)
        AGENT_TOKENS.labels(
            agent_name=agent_name,
            provider=result.provider,
            token_type="prompt_tokens",
        ).inc(result.prompt_tokens)
        AGENT_TOKENS.labels(
            agent_name=agent_name,
            provider=result.provider,
            token_type="completion_tokens",
        ).inc(result.completion_tokens)
        QUERY_COST.labels(provider=result.provider).set(result.cost_usd)


# ─────────────────────────────────────────────────────────────────────────────
# Internal helper types (not exported)
# ─────────────────────────────────────────────────────────────────────────────

@dataclass
class _RawResponse:
    """Raw provider response before cost is attached."""

    text: str
    prompt_tokens: int
    completion_tokens: int
    latency_ms: int


class _RateLimitError(Exception):
    """Provider returned HTTP 429 or quota exceeded."""


class _TimeoutError(Exception):
    """Provider call exceeded timeout."""
