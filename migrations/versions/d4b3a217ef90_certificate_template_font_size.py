"""Store the selected certificate name font size.

Revision ID: d4b3a217ef90
Revises: b6e27a1f004d
Create Date: 2026-12-11
"""
from alembic import op
import sqlalchemy as sa


revision = "d4b3a217ef90"
down_revision = "b6e27a1f004d"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "certificate_templates",
        sa.Column("name_font_size", sa.Integer(), nullable=False, server_default="28"),
    )
    op.alter_column("certificate_templates", "name_font_size", server_default=None)


def downgrade():
    op.drop_column("certificate_templates", "name_font_size")
