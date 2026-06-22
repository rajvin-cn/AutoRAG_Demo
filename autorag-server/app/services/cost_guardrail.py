"""CostGuardrail — single enforcement point for LLM cost budgets.

Rule 86 enforcement:
  - Called by Improver Agent before generating each variant
  - Called by Observer Agent when monthly threshold is exceeded
  - Budget values loaded from settings (env vars) — never hardcoded
  - Violations are INSERT-only events in audit_log (cost_limit_exceeded)

Guardrail chain order (MUST be respected by callers):
  TokenGuardrail.check() → CostGuardrail.check() → LLMService.call()
"""

from __future__ import annotations

import logging
import uuid
from enum import StrEnum

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import CostLimitExceeded
from app.repositories.audit_log_repository import AuditLogRepository

logger = logging.getLogger(__name__)


class CostBudgetType(StrEnum):
    """Named budget types — map to settings fields."""

    QUERY = "query"
    EVAL = "eval"
    PIPELINE_BUILD = "pipeline_build"
    MONTHLY_INCREASE_PCT = "monthly_increase_pct"


_BUDGET_MAP: dict[CostBudgetType, str] = {
    CostBudgetType.QUERY: "max_query_cost_usd",
    CostBudgetType.EVAL: "max_eval_cost_usd",
    CostBudgetType.PIPELINE_BUILD: "max_pipeline_build_usd",
    CostBudgetType.MONTHLY_INCREASE_PCT: "max_monthly_cost_increase_pct",
}


class CostGuardrail:
    """Enforces per-call and per-run cost budgets from Rule 86.

    Usage (Improver Agent):
        guardrail = CostGuardrail(db=session)
        guardrail.check_sync(
            cost_usd=variant_cost,
            budget_type=CostBudgetType.PIPELINE_BUILD,
            x_trace_id=state["x_trace_id"],
            context="Improver variant generation",
        )

    The async version writes a cost_limit_exceeded entry to audit_log on breach.
    """

    def __init__(self, db: AsyncSession) -> None:
        self._db = db
        self._audit_repo = AuditLogRepository(session=db)

    def get_budget(self, budget_type: CostBudgetType) -> float:
        """Return the current budget value from settings (env var)."""
        field = _BUDGET_MAP[budget_type]
        return float(getattr(settings, field))

    def check_sync(
        self,
        *,
        cost_usd: float,
        budget_type: CostBudgetType,
        context: str = "",
        x_trace_id: str = "",
        organization_id: uuid.UUID | None = None,
    ) -> None:
        """Synchronous pre-flight check — raises CostLimitExceeded on breach.

        Use when no async context is available. Does NOT write to audit_log
        (use check() instead for the full enforcement including audit trail).

        Args:
            cost_usd: Projected cost for the pending operation.
            budget_type: Which budget limit to check against.
            context: Human-readable label for logging (e.g. "Improver variant 3").
            x_trace_id: Propagated trace ID for correlation.
            organization_id: Tenant for audit scoping.

        Raises:
            CostLimitExceeded: If cost_usd exceeds the configured budget.
        """
        budget = self.get_budget(budget_type)
        if cost_usd > budget:
            logger.warning(
                "Cost budget exceeded",
                extra={
                    "x_trace_id": x_trace_id,
                    "budget_type": budget_type,
                    "cost_usd": cost_usd,
                    "budget_usd": budget,
                    "context": context,
                },
            )
            raise CostLimitExceeded(
                context=context or budget_type,
                cost_usd=cost_usd,
                budget_usd=budget,
            )

    async def check(
        self,
        *,
        cost_usd: float,
        budget_type: CostBudgetType,
        context: str = "",
        x_trace_id: str = "",
        organization_id: uuid.UUID | None = None,
        run_id: uuid.UUID | None = None,
    ) -> None:
        """Async enforcement check — writes to audit_log on breach.

        Args:
            cost_usd: Projected cost for the pending operation.
            budget_type: Which budget limit to check against.
            context: Human-readable label (no PII — Rule 70).
            x_trace_id: Propagated trace ID.
            organization_id: Tenant for audit scoping.
            run_id: LangGraph run ID for correlation.

        Raises:
            CostLimitExceeded: If cost_usd exceeds the configured budget.
        """
        budget = self.get_budget(budget_type)
        if cost_usd > budget:
            logger.warning(
                "Cost budget exceeded — writing audit_log entry",
                extra={
                    "x_trace_id": x_trace_id,
                    "budget_type": budget_type,
                    "cost_usd": cost_usd,
                    "budget_usd": budget,
                    "context": context,
                },
            )
            # INSERT-only audit_log entry — Rule 86 + DB_SCHEMA.md
            # IMPORTANT: payload must NOT contain PII (Rule 70)
            # NOTE: cost_limit_exceeded requires Alembic migration to update DB
            # CHECK constraint before it can be persisted in production.
            try:
                await self._audit_repo.insert(
                    event_type="cost_limit_exceeded",
                    payload={
                        "budget_type": budget_type,
                        "cost_usd": round(cost_usd, 6),
                        "budget_usd": round(budget, 4),
                        "context": context,
                    },
                    organization_id=organization_id,
                    run_id=run_id,
                    trace_id=x_trace_id,
                )
            except Exception:
                # Never block enforcement on audit failure
                logger.exception(
                    "Failed to write cost_limit_exceeded to audit_log",
                    extra={"x_trace_id": x_trace_id},
                )

            raise CostLimitExceeded(
                context=context or budget_type,
                cost_usd=cost_usd,
                budget_usd=budget,
            )
