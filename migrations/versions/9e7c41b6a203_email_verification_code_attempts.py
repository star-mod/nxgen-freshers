"""Track failed attempts for short-lived email verification codes.

Revision ID: 9e7c41b6a203
Revises: d4b3a217ef90
Create Date: 2026-12-29
"""
from alembic import op
import sqlalchemy as sa


revision = "9e7c41b6a203"
down_revision = "d4b3a217ef90"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "account_tokens",
        sa.Column("attempts", sa.Integer(), nullable=False, server_default="0"),
    )


def downgrade():
    op.drop_column("account_tokens", "attempts")
