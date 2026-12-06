"""use timezone aware datetimes

Revision ID: 3af12c27f1cc
Revises: 50aab0bb05ae
Create Date: 2026-11-24 14:22:09.337061

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '3af12c27f1cc'
down_revision: Union[str, Sequence[str], None] = '50aab0bb05ae'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


COLUMNS = [
    ("tasks", "created_at", False),
    ("tasks", "due_date", True),
    ("habits", "created_at", False),
    ("habit_completions", "completed_at", False),
    ("refresh_tokens", "expires_at", False),
    ("refresh_tokens", "revoked_at", True),
]


def upgrade() -> None:
    for table, column, nullable in COLUMNS:
        with op.batch_alter_table(table) as batch_op:
            batch_op.alter_column(
                column,
                existing_type=sa.DateTime(),
                type_=sa.DateTime(timezone=True),
                existing_nullable=nullable,
                # Значения записаны в UTC, поэтому PostgreSQL трактует их как UTC
                postgresql_using=f"{column} AT TIME ZONE 'UTC'",
            )


def downgrade() -> None:
    for table, column, nullable in COLUMNS:
        with op.batch_alter_table(table) as batch_op:
            batch_op.alter_column(
                column,
                existing_type=sa.DateTime(timezone=True),
                type_=sa.DateTime(),
                existing_nullable=nullable,
                postgresql_using=f"{column} AT TIME ZONE 'UTC'",
            )