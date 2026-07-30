"""Add rollback_reason to deployments.

Revision ID: 0021
Revises: 0020
Create Date: 2026-07-31 00:00:00.000000 UTC

Closes a real gap found while extending the Deployment Center (PR3 gap
closure, 31-Jul-2026): DeploymentRepository.mark_rolled_back()'s own
docstring says "persist rollback_reason in a future JSONB column ... for now
reason is logged via audit_log; this method just timestamps the row." The
reason was accepted by POST /deploy/rollback and written to the audit log,
but never survived onto the deployment row itself, so no read path (deploy
history, Deployment Center) could ever show it. This column is the fix.
"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0021"
down_revision = "0020"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("deployments", sa.Column("rollback_reason", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("deployments", "rollback_reason")
