"""LLM call wrapper with failover chain: Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5."""
from __future__ import annotations


class LLMService:
    """
    Single point of entry for all LLM calls. Handles failover chain automatically.
    Providers: Gemini Flash 3.5 (primary) → KiMi K2.6 → Gemini 3.5 (last resort).
    """

    async def call(self, prompt: str, trace_id: str, max_tokens: int = 2048) -> str:
        # TODO: try Gemini Flash 3.5 → on failure try KiMi K2.6 → on failure try Gemini 3.5
        # raise LLMProviderError if all three fail
        raise NotImplementedError

    async def embed(self, text: str, trace_id: str) -> list[float]:
        # TODO: call Gemini Embedding 2 API, return 768-dim vector
        raise NotImplementedError
