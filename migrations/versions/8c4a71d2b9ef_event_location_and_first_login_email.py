"""Store Google Maps event locations and first-login email state.

Revision ID: 8c4a71d2b9ef
Revises: 1bb4e8d946c7
Create Date: 2026-12-07
"""
from alembic import op
import sqlalchemy as sa

revision = "8c4a71d2b9ef"
down_revision = "1bb4e8d946c7"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("events", sa.Column("google_place_id", sa.String(length=255), nullable=True))
    op.add_column("students", sa.Column("welcome_email_sent_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("students", sa.Column("welcome_email_queued_at", sa.DateTime(timezone=True), nullable=True))


def downgrade():
    op.drop_column("students", "welcome_email_queued_at")
    op.drop_column("students", "welcome_email_sent_at")
    op.drop_column("events", "google_place_id")
