from uuid import UUID
from typing import Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict

# Esquema para crear un nuevo usuario
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None

# Esquema para mostrar un usuario
class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    full_name: Optional[str]
    is_active: bool
    is_verified: bool
    is_superuser: bool
    role_id: Optional[int]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Esquema para la actualización de usuario por Admin
class UserUpdateRequest(BaseModel):
    is_active: Optional[bool] = None
    is_superuser: Optional[bool] = None
    role_id: Optional[int] = None

# Esquema para la actualización del perfil del usuario
class UserProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None

# Esquema para el token de respuesta
class Token(BaseModel):
    access_token: str
    refresh_token: str  
    token_type: str = "bearer"

# Contenido del payload del token
class TokenPayload(BaseModel):
    sub: Optional[str] = None
    type: Optional[str] = None    

# Esquema para la solicitud de actualización del token
class TokenRefreshRequest(BaseModel):
    refresh_token: str  

# Esquema para la solicitud de olvido de contraseña
class ForgotPasswordRequest(BaseModel):
    email: EmailStr

# Esquema para la solicitud de restablecimiento de contraseña
class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str  

# Esquema para cambiar la contraseña
class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str