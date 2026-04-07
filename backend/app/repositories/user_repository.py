from typing import Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.domain.models.user import User
from app.domain.schemas.user import UserCreate
from app.core.security import get_password_hash

class UserRepository:

    # Buscar usuario por email
    async def get_by_email(self, db: AsyncSession, email: str) -> Optional[User]:
        result = await db.execute(select(User).where(User.email == email))
        return result.scalars().first()

    # Buscar usuario por ID
    async def get_by_id(self, db: AsyncSession, user_id: UUID) -> Optional[User]:
        result = await db.execute(
            select(User).options(selectinload(User.role)).where(User.id == user_id)
        )
        return result.scalars().first()

    # Crear nuevo usuario con hash de contraseña
    async def create(self, db: AsyncSession, user_in: UserCreate) -> User:

        db_obj = User(
            email=user_in.email,
            hashed_password=get_password_hash(user_in.password),
            full_name=user_in.full_name,
            is_active=True,
            is_verified=False,
            role_id=1,  # Assign default 'user' role
        )
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    # Actualizar un usuario existente
    async def update(self, db: AsyncSession, db_obj: User) -> User:
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

user_repo = UserRepository()    
