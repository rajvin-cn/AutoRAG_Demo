"""Widen evaluation_run score/cost column precision (SEC-001 fix).

Revision ID: 0022
Revises: 0021
Create Date: 2026-08-02 00:00:00.000000 UTC

SEC-001 (Deployment authorization bypass due to Unified Score precision
mismatch, .claude/specs/unified-score.md section 13.21.1): unified_score,
recall, quality, and faithfulness were Numeric(4,3) (3 decimal places) while
evaluation_service.py's compute_unified_score()/compute_retrieval_score()/
compute_quality_score() all round to 4 decimal places. cost_usd was
Numeric(10,6) while llm_service.py's _compute_cost() rounds to 8. Postgres
silently rounds on insert, so a computed 0.8495 (correctly routed to HITL by
the graph, which reads the fresh in-memory value) persisted as 0.850 --
and DeploymentService.deploy() re-reads that truncated value from the
database, where 0.850 >= 0.85 returns "autonomous" without ever checking
approval_token. Empirically verified: 4 of 6 tested boundary values
(0.6995, 0.6996, 0.8495, 0.8496) diverge between the evaluation-time gate
decision and the reload-time gate decision. This migration widens the
columns to match the real Python-side rounding precision exactly, so no
value is ever truncated between computation and persistence.

No data transformation needed: ALTER COLUMN TYPE to a wider precision is a
lossless, backward-compatible widening for every existing row (an existing
0.850 stays 0.8500, not reinterpreted).
"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0022"
down_revision = "0021"
branch_labels = None
depends_on = None

_SCORE_COLUMNS = ("unified_score", "recall", "quality", "faithfulness")


def upgrade() -> None:
    for column in _SCORE_COLUMNS:
        op.alter_column(
            "evaluation_runs",
            column,
            type_=sa.Numeric(5, 4),
            existing_type=sa.Numeric(4, 3),
            existing_nullable=True,
        )
    op.alter_column(
        "evaluation_runs",
        "cost_usd",
        type_=sa.Numeric(12, 8),
        existing_type=sa.Numeric(10, 6),
        existing_nullable=True,
    )


def downgrade() -> None:
    for column in _SCORE_COLUMNS:
        op.alter_column(
            "evaluation_runs",
            column,
            type_=sa.Numeric(4, 3),
            existing_type=sa.Numeric(5, 4),
            existing_nullable=True,
        )
    op.alter_column(
        "evaluation_runs",
        "cost_usd",
        type_=sa.Numeric(10, 6),
        existing_type=sa.Numeric(12, 8),
        existing_nullable=True,
    )
