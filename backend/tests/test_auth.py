import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import insert
from app.domain.models.user import User
from app.core.security import get_password_hash

# Test para el endpoint de registro de usuario
@pytest.mark.asyncio
async def test_register_user(client: AsyncClient):
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "test@example.com",
            "password": "password123",
            "full_name": "Test User"
        }
    )
    assert response.status_code == 201
    assert response.json()["email"] == "test@example.com"

# Test para el endpoint de login
@pytest.mark.asyncio
async def test_login_user(client: AsyncClient, db_session: AsyncSession):
    # Crear un usuario de prueba para este test (independiente)
    hashed_password = get_password_hash("password123")
    await db_session.execute(
        insert(User).values({
            "email": "login_test@example.com",
            "hashed_password": hashed_password,
            "full_name": "Login Test User",
            "is_active": True,
            "is_verified": True,
            "is_superuser": False,
            "role_id": 2  # user role
        })
    )
    await db_session.commit()
    
    response = await client.post(
        "/api/v1/auth/login",
        data={"username": "login_test@example.com", "password": "password123"}
    )
    assert response.status_code == 200
    assert "access_token" in response.json()