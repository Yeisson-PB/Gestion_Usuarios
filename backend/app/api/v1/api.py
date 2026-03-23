from fastapi import APIRouter
from app.api.v1.endpoints import auth

api_router = APIRouter()

# Endpoint de verificación de salud del API
@api_router.get("/health")
async def health_check():
    """Endpoint de verificación de salud del API"""
    return {"status": "healthy"}

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])