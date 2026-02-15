"""Add default roles

Revision ID: add_default_roles
Revises: 7b0147736f90
Create Date: 2026-02-06 02:20:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from datetime import datetime


# revision identifiers, used by Alembic.
revision: str = 'add_default_roles'
down_revision: Union[str, Sequence[str], None] = '7b0147736f90'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Insert default roles."""
    # Insert default roles
    op.execute(
        sa.insert(sa.table(
            'roles',
            sa.column('id', sa.Integer),
            sa.column('name', sa.String),
            sa.column('description', sa.String),
            sa.column('created_at', sa.DateTime),
            sa.column('updated_at', sa.DateTime)
        )).values([
            {
                'id': 1,
                'name': 'user',
                'description': 'Regular user',
                'created_at': datetime.utcnow(),
                'updated_at': datetime.utcnow()
            },
            {
                'id': 2,
                'name': 'admin',
                'description': 'Administrator',
                'created_at': datetime.utcnow(),
                'updated_at': datetime.utcnow()
            }
        ])
    )


def downgrade() -> None:
    """Remove default roles."""
    op.execute("DELETE FROM roles WHERE id IN (1, 2)")
