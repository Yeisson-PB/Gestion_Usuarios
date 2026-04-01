from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.api.deps import allow_admin # Importamos el guardia que creamos
from app.domain.models.user import User
from app.domain.schemas.user import UserResponse

router = APIRouter()

# Endpoint para listar todos los usuarios (solo para Admins)
@router.get("/", response_model=list[UserResponse])
async def list_users(
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(allow_admin)
):
    """Retorna todos los usuarios. Solo accesible para Admins."""
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    return result.scalars().all()

# Endpoint para activar o desactivar un usuario (solo para Admins)
@router.patch("/{user_id}/toggle-active")
async def toggle_user_active(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(allow_admin)
):
    """Activa o desactiva a un usuario."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    user.is_active = not user.is_active
    await db.commit()
    return {"message": f"Usuario {'activado' if user.is_active else 'desactivado'}"}