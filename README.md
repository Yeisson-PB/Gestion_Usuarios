# Gestion_Usuarios

`Gestion_Usuarios` es una aplicación de gestión de usuarios con autenticación, verificación de correo, perfil de usuario y panel de administración. El proyecto está dividido en dos partes principales:

- `backend/`: API REST construida con FastAPI y SQLAlchemy.
- `frontend/`: SPA construida con React, Vite y Tailwind CSS.

## Características principales

- Registro y login de usuarios.
- Verificación de correo electrónico.
- Gestión de sesión con tokens JWT.
- Actualización de perfil personal.
- Cambio de contraseña.
- Dashboard para usuarios autenticados.
- Panel administrativo para gestionar usuarios.

## Estructura del proyecto

```text
Gestion_Usuarios/
  backend/    # API y lógica del servidor
  frontend/   # Interfaz de usuario React
```

### Backend

- `backend/app/main.py`: punto de entrada de FastAPI.
- `backend/app/api/v1/endpoints/`: rutas del API para auth y usuarios.
- `backend/app/domain/`: modelos de datos y esquemas Pydantic.
- `backend/app/repositories/`: acceso a datos y repositorios.
- `backend/app/services/`: lógica de negocio y servicios.
- `backend/app/core/`: configuración, seguridad y excepciones.
- `backend/alembic/`: migraciones de base de datos.

### Frontend

- `frontend/src/main.jsx`: carga la aplicación y el proveedor de tema.
- `frontend/src/App.jsx`: verifica autenticación inicial.
- `frontend/src/routes/AppRoutes.jsx`: define rutas públicas y privadas.
- `frontend/src/layouts/MainLayout.jsx`: layout principal y navegación.
- `frontend/src/pages/`: páginas de login, registro, perfil, dashboard, admin y verificación.
- `frontend/src/api/axios.jsx`: configuración de Axios con tokens y refresh.
- `frontend/src/store/useAuthStore.jsx`: gestión de estado de usuario con Zustand.
- `frontend/src/providers/ThemeProvider.jsx`: tema claro/oscuro.

## Tecnologías

### Backend

- Python 3
- FastAPI
- SQLAlchemy
- Alembic
- PostgreSQL (u otro motor compatible)
- Pydantic

### Frontend

- React
- Vite
- Tailwind CSS
- Axios
- Zustand
- React Router DOM
- Lucide React

## Cómo ejecutar el proyecto

### Backend

1. Abrir terminal en `backend/`
2. Crear un entorno virtual e instalar dependencias:

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
```

3. Ejecutar la API:

```bash
uv run python -m uvicorn app.main:app --reload
```

### Frontend

1. Abrir terminal en `frontend/`
2. Instalar dependencias:

```bash
npm install
```

3. Ejecutar la app:

```bash
npm run dev
```

## Notas

- El frontend está configurado para consumir la API en `http://localhost:8000/api/v1`.
- Si cambias la URL de la API, actualiza `frontend/src/api/axios.jsx`.
- El backend usa migraciones de Alembic para gestionar cambios en la base de datos.

## Desarrollo

- Usa `npm run build` en `frontend/` para generar la build de producción.
- Usa `backend/alembic` para crear y aplicar nuevas migraciones.

---
