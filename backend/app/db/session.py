from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.core.config import settings

# El motor (engine) es el puente a la DB
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True,
    future=True
    )

# La fabrica de sessiones
SessionLocal = async_sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
    class_=AsyncSession
)

#Dependencia para obtener la session
async def get_db():
    async with SessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()