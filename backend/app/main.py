import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.repositories.auth_repository import auth_repo
from app.db.session import SessionLocal
from app.api.v1.api import api_router
from app.core.config import settings

# Configuración de logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configurar el scheduler para limpiar tokens expirados cada hora
async def cleanup_job():
    logger.info("Ejecutando tarea de limpieza de tokens expirados...")
    async with SessionLocal() as db:
        try:
            await auth_repo.cleanup_expired_tokens(db)
            logger.info("Limpieza de tokens expirados completada.")
        except Exception as e:
            logger.error(f"Error al limpiar tokens expirados: {e}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Iniciar el scheduler
    scheduler = AsyncIOScheduler()
    scheduler.add_job(cleanup_job, 'interval', minutes=15)
    scheduler.start()
    logger.info("Scheduler iniciado para limpieza de tokens expirados cada 15 minutos.")

    yield  # Aquí se ejecuta el código normal de la aplicación

    # Detener el scheduler al finalizar la aplicación
    scheduler.shutdown()
    logger.info("Scheduler detenido.")

# Crear la aplicación FastAPI con el lifespan para manejar el scheduler
app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {"message": f"Welcome to the {settings.PROJECT_NAME} API"}
