import pytest
import pytest_asyncio
from typing import AsyncGenerator
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy import insert

from app.main import app
from app.db.session import get_db
from app.domain.models.base import Base
from app.domain.models.user import Role
from app.core.config import settings

# 1. URL de la base de datos de PRUEBAS
TEST_DATABASE_URL = settings.DATABASE_URL.replace(settings.POSTGRES_DB, "auth_test_db")

@pytest_asyncio.fixture
async def db_engine():
    """Crea el motor de base de datos para cada test."""
    engine = create_async_engine(TEST_DATABASE_URL, future=True)
    yield engine
    await engine.dispose()

@pytest_asyncio.fixture
async def db_session(db_engine) -> AsyncGenerator[AsyncSession, None]:
    """Crea una sesión de base de datos para cada test."""
    # Limpiar todas las tablas antes de cada test
    async with db_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    
    SessionTest = async_sessionmaker(
        bind=db_engine, 
        expire_on_commit=False, 
        class_=AsyncSession
    )
    
    async with SessionTest() as session:
        # Insertar roles por defecto
        await session.execute(
            insert(Role).values([
                {"id": 1, "name": "admin", "description": "Administrador del sistema"},
                {"id": 2, "name": "user", "description": "Usuario normal"},
            ])
        )
        await session.commit()
        yield session
        # Hacemos rollback para que un test no ensucie al siguiente
        await session.rollback()

@pytest_asyncio.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Cliente HTTP que inyecta la sesión de pruebas en la App."""
    
    async def _get_test_db():
        yield db_session

    # Sobreescribimos la dependencia real por la de test
    app.dependency_overrides[get_db] = _get_test_db
    
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    
    app.dependency_overrides.clear()