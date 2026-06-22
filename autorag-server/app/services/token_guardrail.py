"""TokenGuardrail — enforces token budget limits before LLM calls.

Rule 86 enforcement:
  - Fires BEFORE CostGuardrail (token explosions are caught before cost explosions)
  - Guards context expansion in Improver Agent (chunk size, max_prompt_tokens)
  - Limits loaded from settings (env vars override config/token_budgets.yaml defaults)

Guardrail chain order (MUST be respected by callers):
  TokenGuardrail.check() → CostGuardrail.check() → LLMService.call()
"""

from __future__ import annotations

import logging
from enum import StrEnum
from typing import Literal

from app.core.config import settings
from app.core.exceptions import TokenLimitExceeded

logger = logging.getLogger(__name__)

TokenType = Literal["prompt_tokens", "completion_tokens", "context_tokens"]


class TokenBudgetType(StrEnum):
    """Token budget types — each maps to a settings field."""

    PROMPT = "prompt_tokens"
    COMPLETION = "completion_tokens"
    CONTEXT = "context_tokens"


_TOKEN_LIMIT_MAP: dict[TokenBudgetType, str] = {
    TokenBudgetType.PROMPT: "max_prompt_tokens",
    TokenBudgetType.COMPLETION: "max_completion_tokens",
    TokenBudgetType.CONTEXT: "max_context_tokens",
}


class TokenGuardrail:
    """Enforces per-call token limits from Rule 86.

    Stateless — no DB session required (no audit_log for token events).
    Instantiate once per request or reuse as a singleton.

    Usage (Improver Agent before generating a variant):
        guardrail = TokenGuardrail()
        guardrail.check(
            token_count=estimated_prompt_tokens,
            budget_type=TokenBudgetType.PROMPT,
            context="Improver variant prompt",
            x_trace_id=state["x_trace_id"],
        )

    Usage (Compressor Agent before expanding context window):
        guardrail.check(
            token_count=compressed_context_tokens,
            budget_type=TokenBudgetType.CONTEXT,
            context="Compressor context window",
            x_trace_id=state["x_trace_id"],
        )
    """

    def get_limit(self, budget_type: TokenBudgetType) -> int:
        """Return the current token limit from settings (env var or yaml default)."""
        field = _TOKEN_LIMIT_MAP[budget_type]
        return int(getattr(settings, field))

    def check(
        self,
        *,
        token_count: int,
        budget_type: TokenBudgetType,
        context: str = "",
        x_trace_id: str = "",
    ) -> None:
        """Raise TokenLimitExceeded if token_count exceeds the configured limit.

        Args:
            token_count: Number of tokens in the pending operation.
            budget_type: Which token budget to check.
            context: Human-readable label for logging (no PII — Rule 70).
            x_trace_id: Propagated trace ID for correlation.

        Raises:
            TokenLimitExceeded: If token_count exceeds the configured limit.
        """
        limit = self.get_limit(budget_type)
        if token_count > limit:
            logger.warning(
                "Token budget exceeded",
                extra={
                    "x_trace_id": x_trace_id,
                    "budget_type": budget_type,
                    "token_count": token_count,
                    "token_limit": limit,
                    "context": context,
                },
            )
            raise TokenLimitExceeded(
                token_type=budget_type,
                count=token_count,
                limit=limit,
                context=context,
            )

    def check_expansion_safe(
        self,
        *,
        current_tokens: int,
        proposed_increase: int,
        budget_type: TokenBudgetType,
        context: str = "",
        x_trace_id: str = "",
    ) -> None:
        """Convenience: check if expanding by proposed_increase stays within budget.

        Used by Improver Agent when increasing chunk_size or context_window.

        Args:
            current_tokens: Current token count before expansion.
            proposed_increase: Additional tokens the variant would add.
            budget_type: Which budget to validate against.
            context: Human-readable label for logging.
            x_trace_id: Propagated trace ID.

        Raises:
            TokenLimitExceeded: If the post-expansion total would exceed the limit.
        """
        self.check(
            token_count=current_tokens + proposed_increase,
            budget_type=budget_type,
            context=context or f"expansion +{proposed_increase}",
            x_trace_id=x_trace_id,
        )
