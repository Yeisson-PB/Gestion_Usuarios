from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.domain.models.user import TokenBlacklist
from datetime import datetime

class AuthRepository:

    # Agregar token a la blacklist
    async def add_to_blacklist(self, db: AsyncSession, token: str, expire_at: datetime):
        db_obj = TokenBlacklist(token=token, expire_at=expire_at)
        db.add(db_obj)
        await db.commit()

    # Verificar si el token está en la blacklist
    async def is_token_blacklisted(self, db: AsyncSession, token: str) -> bool:
        result = await db.execute(select(TokenBlacklist).where(TokenBlacklist.token == token))
        blacklisted_token = result.scalars().first()
        return blacklisted_token is not None

    async def cleanup_expired_tokens(self, db: AsyncSession):
        await db.execute(delete(TokenBlacklist).where(TokenBlacklist.expire_at < datetime.utcnow()))
        await db.commit()

auth_repo = AuthRepository()