"""Store one-page certificate templates for each event.

Revision ID: b6e27a1f004d
Revises: 8c4a71d2b9ef
Create Date: 2026-12-11
"""
from alembic import op
import sqlalchemy as sa


revision = "b6e27a1f004d"
down_revision = "8c4a71d2b9ef"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "certificate_templates",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("event_id", sa.Uuid(), nullable=False),
        sa.Column("file_name", sa.String(length=255), nullable=False),
        sa.Column("pdf_data", sa.LargeBinary(), nullable=False),
        sa.Column("page_width", sa.Float(), nullable=False),
        sa.Column("page_height", sa.Float(), nullable=False),
        sa.Column("name_x", sa.Float(), nullable=True),
        sa.Column("name_y", sa.Float(), nullable=True),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["event_id"], ["events.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("event_id", name="uq_certificate_template_event"),
    )
    op.create_index(op.f("ix_certificate_templates_event_id"), "certificate_templates", ["event_id"], unique=False)


def downgrade():
    op.drop_index(op.f("ix_certificate_templates_event_id"), table_name="certificate_templates")
    op.drop_table("certificate_templates")
