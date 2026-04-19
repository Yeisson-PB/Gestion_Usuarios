from datetime import timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.db.session import get_db
from app.services.auth_service import auth_service
from app.services.email_service import email_service
from app.repositories.user_repository import user_repo
from app.domain.schemas.user import Token, UserCreate, UserResponse, TokenPayload, TokenRefreshRequest, ForgotPasswordRequest, ResetPasswordRequest, ChangePasswordRequest, UserProfileUpdateRequest
from app.api.deps import get_current_user, allow_admin
from app.domain.models.user import User
from app.core.security import ALGORITHM, create_verification_token, create_reset_password_token, get_password_hash
from jose import JWTError, jwt
from pydantic import ValidationError
from app.core.config import settings
from app.api.deps import reusable_oauth2
from app.repositories.auth_repository import auth_repo
from datetime import datetime, timezone
from loguru import logger

router = APIRouter()

# Endpoints relacionados con autenticación y gestión de usuarios
@router.post("/login", response_model=Token)
async def login(
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
    ) -> Any:
    """
    Endpoint de login compatible con OAuth2.
    El username en form_data será nuestro email.
    """
    user = await auth_service.authenticate_user(
        db, email=form_data.username, password=form_data.password
    )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo electrónico o contraseña incorrectos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Usuario inactivo",
        )
    return auth_service.create_access_token(user)

# Endpoint para registrar un nuevo usuario
@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_in: UserCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
    ) -> Any:
    """
    Endpoint para registrar un nuevo usuario.
    """
    existing_user = await user_repo.get_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El correo electrónico ya está registrado",
        )

    new_user = await user_repo.create(db, user_in=user_in)

    # Enviar email de verificación en segundo plano
    token = create_verification_token(new_user.email)
    background_tasks.add_task(email_service.send_verification_email, new_user.email, token)

    return new_user

@router.get("/me", response_model=UserResponse)
async def read_users_me(
    current_user: User = Depends(get_current_user)
    ) -> Any:
    """
    Endpoint para obtener los datos del usuario autenticado.
    """
    return current_user

@router.post("/refresh", response_model=Token)
async def refresh_token(body: TokenRefreshRequest, db: AsyncSession = Depends(get_db)) -> Any:
    """
    Endpoint para refrescar el token de acceso usando un refresh token.
    """
    try:
        payload = jwt.decode(body.refresh_token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        token_data = TokenPayload(**payload)
        
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Token de refresh inválido",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if token_data.type != "refresh":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token de refresh inválido",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = await user_repo.get_by_id(db, user_id=token_data.sub)
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado o inactivo",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Generamos el nuevo token de acceso
    return auth_service.create_access_token(user)

# Endpoint de prueba para verificar que solo los superusuarios pueden acceder
@router.get("/admin-only")
async def test_admin_access(
    current_user: User = Depends(allow_admin) # <--- Aquí usamos nuestra nueva dependencia
):
    return {"message": f"Bienvenido superusuario {current_user.full_name}"}

@router.post("/verify-email")
async def verify_email(token: str, db: AsyncSession = Depends(get_db)):
    """
    Endpoint para verificar el correo electrónico del usuario usando un token de verificación.
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if payload.get("type") != "verification":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Token de verificación inválido",
                headers={"WWW-Authenticate": "Bearer"},
            )
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Token de verificación inválido",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    user = await user_repo.get_by_email(db, email=email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user.is_verified = True
    db.add(user)
    await db.commit()
    await db.refresh(user)

    return {"message": "Correo electrónico verificado exitosamente"}

@router.post("/forgot-password")
async def forgot_password(body: ForgotPasswordRequest, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """
    Endpoint para solicitar el restablecimiento de la contraseña.
    """
    user = await user_repo.get_by_email(db, email=body.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Generar token de restablecimiento
    token = create_reset_password_token(user.email)
    background_tasks.add_task(email_service.send_reset_password_email, user.email, token)

    return {"message": "Si el email está registrado, recibirás un correo de recuperación."}

@router.post("/reset-password")
async def reset_password(body: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    """
    Endpoint para restablecer la contraseña usando un token de restablecimiento.
    """
    try:
        payload = jwt.decode(body.token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if payload.get("type") != "reset":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Token de restablecimiento inválido",
                headers={"WWW-Authenticate": "Bearer"},
            )
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Token de restablecimiento inválido",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = await user_repo.get_by_email(db, email=email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Actualizar la contraseña del usuario
    user.hashed_password = get_password_hash(body.new_password)
    db.add(user)
    await db.commit()
    await db.refresh(user)

    return {"message": "Contraseña restablecida exitosamente"}

@router.post("/logout")
async def logout(token: str = Depends(reusable_oauth2), current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """
    Endpoint para cerrar sesión. Agrega el token actual a la blacklist.
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        exp = payload.get("exp")
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Token inválido",
        )

    if exp is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token inválido: falta campo exp",
        )

    # Postgres timestamp without timezone no acepta datetime tz-aware en asyncpg.
    # Guardamos como UTC naive para evitar errores de conversión.
    expire_at = datetime.fromtimestamp(exp, tz=timezone.utc).replace(tzinfo=None)
    await auth_repo.add_to_blacklist(db, token=token, expire_at=expire_at)

    return {"message": "Sesión cerrada exitosamente"}

@router.post("/change-password")
async def change_password(
    body: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Endpoint para cambiar la contraseña del usuario autenticado.
    """
    success = await auth_service.change_password(
        db, 
        current_user, 
        body.current_password, 
        body.new_password
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña actual es incorrecta",
        )
    
    return {"message": "Contraseña cambiada exitosamente"}

@router.patch("/profile")
async def update_profile(
    body: UserProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Endpoint para actualizar el perfil del usuario autenticado.
    """
    if body.email is not None:
        # Verificar que el email no esté en uso por otro usuario
        existing_user = await user_repo.get_by_email(db, email=body.email)
        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El correo electrónico ya está en uso",
            )
        current_user.email = body.email
        current_user.is_verified = False  # Requiere re-verificación

    if body.full_name is not None:
        current_user.full_name = body.full_name

    current_user.updated_at = datetime.utcnow()
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)

    return {"message": "Perfil actualizado exitosamente"}

@router.get("/test-error")
async def test_error():
    """
    Endpoint de prueba para generar un error controlado y verificar el manejo de excepciones.
    """
    logger.info("Provocando un error de prueba...")
    try:
        return 1 / 0
    except ZeroDivisionError as exc:
        logger.exception("Error de prueba de división por cero capturado")
        raise AppException("Error de prueba de división por cero", status_code=500)