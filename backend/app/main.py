from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.exceptions import AppException
from app.core.logger import setup_logging
from loguru import logger
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.repositories.auth_repository import auth_repo
from app.db.session import SessionLocal
from app.api.v1.api import api_router
from app.core.config import settings

# Configuración de logging con loguru
setup_logging()

# Configurar el scheduler para limpiar tokens expirados cada hora
async def cleanup_job():
    logger.info("Ejecutando tarea de limpieza de tokens expirados...")
    async with SessionLocal() as db:
        try:
            await auth_repo.cleanup_expired_tokens(db)
            logger.info("Limpieza de tokens expirados completada.")
        except Exception as e:
            logger.error(f"Error al limpiar tokens expirados: {e}")

# Crear la aplicación FastAPI con el lifespan para manejar el scheduler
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

# Configurar CORS para permitir solicitudes desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # Puerto por defecto de Vite
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Manejo global de excepciones personalizadas
@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException):
    logger.error(f"AppException: {exc.message} en {request.url}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.message},
    )

# Manejo global de excepciones no controladas
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Error crítico no controlado: {exc}", exc_info=(type(exc), exc, exc.__traceback__))
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": "Ocurrió un error interno. Por favor contáctese con el soporte."},
    )

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {"message": f"Welcome to the {settings.PROJECT_NAME} API"}
