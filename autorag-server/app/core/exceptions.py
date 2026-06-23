"""Domain-specific exceptions for AutoRAG Architect."""


class AutoRAGError(Exception):
    """Base exception for all AutoRAG errors."""


class DeploymentBlockedError(AutoRAGError):
    """Raised when Unified Score < 0.85 or faithfulness < 0.5 blocks deployment."""

    def __init__(self, reason: str, score: float = 0.0) -> None:
        self.reason = reason
        self.score = score
        super().__init__(f"Deployment blocked: {reason} (score={score})")


class GuardrailBlockedError(AutoRAGError):
    """Raised when a guardrail layer blocks a request."""

    def __init__(self, reason: str, trace_id: str = "", detail: str = "") -> None:
        self.reason = reason
        self.trace_id = trace_id
        self.detail = detail
        super().__init__(f"Guardrail blocked [{reason}]: {detail}")


class PipelineNotFoundError(AutoRAGError):
    """Raised when a pipeline_id does not exist for the given organization."""


class EvaluationFailedError(AutoRAGError):
    """Raised when the Evaluator agent cannot complete scoring."""


class LLMProviderError(AutoRAGError):
    """Raised when all LLM providers in the failover chain are unavailable."""

    def __init__(self, message: str, x_trace_id: str = "") -> None:
        self.x_trace_id = x_trace_id
        super().__init__(message)


class CostLimitExceeded(AutoRAGError):  # noqa: N818 — domain name; Error suffix intentionally omitted
    """Raised by CostGuardrail when a call would exceed the configured budget."""

    def __init__(self, context: str, cost_usd: float, budget_usd: float) -> None:
        self.context = context
        self.cost_usd = cost_usd
        self.budget_usd = budget_usd
        super().__init__(
            f"Cost limit exceeded [{context}]: "
            f"${cost_usd:.6f} > budget ${budget_usd:.2f}"
        )


class TokenLimitExceeded(AutoRAGError):  # noqa: N818 — domain name; Error suffix intentionally omitted
    """Raised by TokenGuardrail when token count exceeds the configured budget."""

    def __init__(
        self, token_type: str, count: int, limit: int, context: str = ""
    ) -> None:
        self.token_type = token_type
        self.count = count
        self.limit = limit
        super().__init__(
            f"Token limit exceeded [{token_type}]: {count} > {limit}"
            + (f" ({context})" if context else "")
        )
