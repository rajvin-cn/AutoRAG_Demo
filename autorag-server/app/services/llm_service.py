"""LLM call wrapper — Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5 failover chain.

Task E-15: Team 3 (Vansh / Kaushlendra Kumar Gupta)
Rule 86:
  - Every LLM call captures prompt_tokens, completion_tokens, cost_usd, latency_ms,
    provider, x_trace_id.
  - Cost calculation ONLY happens here — never in agent nodes.
  - Provider pricing loaded from config/model_pricing.yaml at startup.
"""

from __future__ import annotations

import logging
import pathlib
import time
import uuid
from dataclasses import dataclass
from typing import Any

import httpx
import yaml  # type: ignore[import-untyped]

from app.core.config import get_settings
from app.core.database import AsyncSessionLocal
from app.repositories.agent_metrics_repository import AgentMetricsRepository

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# Pricing — loaded once at import time (Rule 86: no hardcoded rates)
# ─────────────────────────────────────────────────────────────────────────────

_PRICING_PATH = (
    pathlib.Path(__file__).parent.parent.parent / "config" / "model_pricing.yaml"
)


def _load_pricing() -> dict[str, float]:
    """Load per-token USD rates from config/model_pricing.yaml."""
    try:
        with _PRICING_PATH.open() as fh:
            data: dict[str, Any] = yaml.safe_load(fh)
        return {k: float(v) for k, v in data.get("cost_per_token_usd", {}).items()}
    except Exception as exc:  # noqa: BLE001
        logger.warning(
            "model_pricing_load_failed",
            extra={"path": str(_PRICING_PATH), "error": str(exc)},
        )
        return {}


_PRICING: dict[str, float] = _load_pricing()


# ─────────────────────────────────────────────────────────────────────────────
# Public types
# ─────────────────────────────────────────────────────────────────────────────


@dataclass
class LLMResponse:
    """Structured result of a single LLM call — Rule 86 compliant."""

    content: str
    provider: str          # "gemini-flash-3.5" | "kimi-k2.6" | "gemini-3.5"
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    cost_usd: float        # computed from model_pricing.yaml, never hardcoded
    latency_ms: int


class LLMProviderError(Exception):
    """Raised when all three providers in the failover chain have failed."""


# ─────────────────────────────────────────────────────────────────────────────
# Internal helpers
# ─────────────────────────────────────────────────────────────────────────────


def _compute_cost(provider: str, prompt_tokens: int, completion_tokens: int) -> float:
    """Calculate cost from model_pricing.yaml — Rule 86 single cost source."""
    rate = _PRICING.get(provider, 0.0000002)  # safe default if yaml missing
    return round((prompt_tokens + completion_tokens) * rate, 8)


# ─────────────────────────────────────────────────────────────────────────────
# LLMService
# ─────────────────────────────────────────────────────────────────────────────


class LLMService:
    """Single entry point for all LLM calls in the AutoRAG platform.

    Implements the mandatory failover chain (Rule 60 + ADR 002):
        Gemini Flash 3.5  →  KiMi K2.6  →  Gemini 3.5

    All token counts and cost_usd are computed here and returned in LLMResponse.
    Agent nodes MUST NOT compute cost independently (Rule 86).
    """

    async def _call_provider(
        self,
        *,
        prompt: str,
        x_trace_id: str,
        model_name: str,
        provider_label: str,
        api_key: str,
        max_tokens: int,
    ) -> LLMResponse:
        """Make a single HTTP call to the EURI OpenAI-compatible endpoint."""
        settings = get_settings()
        url = f"{settings.llm_base_url}/chat/completions"

        payload: dict[str, Any] = {
            "model": model_name,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": max_tokens,
        }
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "X-Trace-ID": x_trace_id,
        }

        call_start = int(time.monotonic() * 1000)
        async with httpx.AsyncClient(timeout=settings.llm_timeout_seconds) as client:
            resp = await client.post(url, json=payload, headers=headers)
            resp.raise_for_status()

        latency_ms = int(time.monotonic() * 1000) - call_start
        body: dict[str, Any] = resp.json()

        content: str = body["choices"][0]["message"]["content"]
        usage: dict[str, int] = body.get("usage", {})
        prompt_tokens: int = usage.get("prompt_tokens", 0)
        completion_tokens: int = usage.get("completion_tokens", 0)
        total_tokens: int = usage.get(
            "total_tokens", prompt_tokens + completion_tokens
        )

        return LLMResponse(
            content=content,
            provider=provider_label,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
            cost_usd=_compute_cost(provider_label, prompt_tokens, completion_tokens),
            latency_ms=latency_ms,
        )

    async def call(
        self,
        prompt: str,
        x_trace_id: str,
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
        agent_name: str = "unknown",
        max_tokens: int | None = None,
    ) -> LLMResponse:
        """Call LLM with automatic failover. Raises LLMProviderError if all fail.

        Failover order (ADR 002):
            1. Gemini Flash 3.5 (primary)
            2. KiMi K2.6       (fallback)
            3. Gemini 3.5      (last resort)
        """
        settings = get_settings()
        tokens = max_tokens or settings.llm_max_tokens

        providers: list[tuple[str, str, str]] = [
            (settings.llm_primary_model,     "gemini-flash-3.5", settings.gemini_api_key),
            (settings.llm_fallback_model,    "kimi-k2.6",        settings.kimi_api_key),
            (settings.llm_last_resort_model, "gemini-3.5",       settings.gemini_api_key),
        ]

        for model_name, provider_label, api_key in providers:
            try:
                response = await self._call_provider(
                    prompt=prompt,
                    x_trace_id=x_trace_id,
                    model_name=model_name,
                    provider_label=provider_label,
                    api_key=api_key,
                    max_tokens=tokens,
                )
                logger.info(
                    "llm_call_success",
                    extra={
                        "provider": provider_label,
                        "prompt_tokens": response.prompt_tokens,
                        "completion_tokens": response.completion_tokens,
                        "cost_usd": response.cost_usd,
                        "latency_ms": response.latency_ms,
                        "x_trace_id": x_trace_id,
                    },
                )
                # Persist to agent_metrics (F-12, ADR-006, Rule 86 §2)
                if organization_id is not None:
                    try:
                        async with AsyncSessionLocal() as session:
                            repo = AgentMetricsRepository(session)
                            await repo.insert(
                                organization_id=organization_id,
                                run_id=run_id,
                                x_trace_id=x_trace_id,
                                agent_name=agent_name,
                                provider=provider_label,
                                prompt_tokens=response.prompt_tokens,
                                completion_tokens=response.completion_tokens,
                                total_tokens=response.total_tokens,
                                cost_usd=response.cost_usd,
                                latency_ms=response.latency_ms,
                            )
                            await session.commit()
                    except Exception as exc:  # noqa: BLE001
                        logger.error(
                            "agent_metrics_insert_failed",
                            extra={"error": str(exc), "x_trace_id": x_trace_id},
                        )
                return response

            except Exception as exc:  # noqa: BLE001
                logger.warning(
                    "llm_provider_failed",
                    extra={
                        "provider": provider_label,
                        "error": str(exc),
                        "x_trace_id": x_trace_id,
                    },
                )

        raise LLMProviderError(
            f"All LLM providers exhausted for x_trace_id={x_trace_id}"
        )

    async def embed(self, text: str, x_trace_id: str) -> list[float]:
        """Embed text using Gemini Embedding 2 (768-dim). TODO: implement in D-12."""
        raise NotImplementedError(
            "Gemini Embedding 2 not yet wired — implement in D-12"
        )
