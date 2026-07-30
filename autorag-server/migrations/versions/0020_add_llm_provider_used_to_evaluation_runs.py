"""Add llm_provider_used to evaluation_runs.

Revision ID: 0020
Revises: 0019
Create Date: 2026-07-31 00:00:00.000000 UTC

Closes a real gap found while extending the Experiments page (PR3 gap
closure, 31-Jul-2026): GraphState's llm_provider_used is computed for real
in evaluator.py (same value already feeding the Prometheus `provider` label
on autorag_unified_score/autorag_faithfulness/etc.) but was never persisted
onto the evaluation_run row -- app/routes/score.py hardcoded it to None with
a comment saying exactly that ("null until evaluation_runs gains dedicated
columns"). This column is the fix. In this codebase the provider string
(e.g. "gemini-flash-3.5") already IS the specific model identifier, not a
generic vendor name -- there is no separate "model" concept to add a second
column for.
"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0020"
down_revision = "0019"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "evaluation_runs", sa.Column("llm_provider_used", sa.String(50), nullable=True)
    )


def downgrade() -> None:
    op.drop_column("evaluation_runs", "llm_provider_used")
