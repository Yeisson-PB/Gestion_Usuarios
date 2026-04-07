from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.user_repository import user_repo
from app.core.security import (
    verify_password,
    create_access_token as _create_access_token,
    create_refresh_token as _create_refresh_token,
    get_password_hash,
)
from app.domain.models.user import User
from app.domain.schemas.user import Token


class AuthService:
    async def authenticate_user(self, db: AsyncSession, email: str, password: str) -> Optional[User]:
        """
        Valida las credenciales del usuario.
        Retorna el usuario si es válido, None en caso contrario.
        """
        user = await user_repo.get_by_email(db, email=email)
        if user and verify_password(password, user.hashed_password):
            return user
        return None

    def create_access_token(self, user: User) -> Token:
        """
        Crea tokens de acceso y refresh para el usuario autenticado.
        """
        return Token(
            access_token=_create_access_token(subject=user.id),
            refresh_token=_create_refresh_token(subject=user.id),
            token_type="bearer",
        )

    async def change_password(self, db: AsyncSession, user: User, current_password: str, new_password: str) -> bool:
        """
        Cambia la contraseña del usuario.
        Retorna True si fue exitoso, False en caso contrario.
        """
        if not verify_password(current_password, user.hashed_password):
            return False
        
        user.hashed_password = get_password_hash(new_password)
        await user_repo.update(db, db_obj=user)
        return True


auth_service = AuthService()