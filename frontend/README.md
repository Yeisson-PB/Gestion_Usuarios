# Frontend - Gestion_Usuarios

Este README documenta únicamente el frontend de la aplicación `Gestion_Usuarios`, construida con React, Vite y Tailwind CSS.

## Descripción general

El frontend es una SPA (Single Page Application) que consume la API REST del backend (`http://localhost:8000/api/v1`).
Está diseñado para gestionar autenticación, registro de usuarios, verificación de email, perfil, dashboard y panel de administración.

## Tecnologías principales

- React 19
- Vite
- Tailwind CSS 4
- Axios
- React Router DOM 7
- Zustand
- Lucide React (íconos)

## Scripts disponibles

```bash
npm install
npm run dev    # Inicia el servidor de desarrollo
npm run build  # Genera la versión de producción
npm run preview # Previsualiza la build generada
npm run lint   # Ejecuta ESLint
```

## Configuración importante

- `vite.config.js` usa los plugins `@vitejs/plugin-react` y `@tailwindcss/vite`.
- `tailwind.config.cjs` habilita `darkMode: 'class'` y analiza archivos `index.html`, `src/**/*.js`, `src/**/*.jsx`.
- `package.json` contiene las dependencias de React, Tailwind y Zustand.

## Estructura principal del frontend

```text
frontend/
│
├── public/                 # Archivos estáticos (favicon, imágenes, etc.)
│
├── src/
│   │
│   ├── api/                # Configuración de peticiones HTTP
│   │   └── axios.js
│   │
│   ├── assets/             # Imágenes, íconos, fuentes
│   │
│   ├── components/         # Componentes reutilizables (botones, inputs, etc.)
│   │   └── ThemeToggle.jsx
│   │
│   ├── layouts/            # Estructuras de página (wrappers)
│   │   └── MainLayout.jsx
│   │
│   ├── pages/              # Vistas principales
│   │   ├── Admin/
│   │   │   └── AdminPage.jsx
│   │   │
│   │   ├── Dashboard/
│   │   │   └── DashboardPage.jsx
│   │   │
│   │   ├── Auth/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── VerifyEmailPage.jsx
│   │   │
│   │   ├── Profile/
│   │   │   └── ProfilePage.jsx
│   │
│   ├── providers/          # Context providers (tema, auth, etc.)
│   │   └── ThemeProvider.jsx
│   │
│   ├── routes/             # Definición de rutas
│   │   └── AppRoutes.jsx
│   │
│   ├── store/              # Estado global (Zustand, Redux, etc.)
│   │   └── useAuthStore.jsx
│   │
│   ├── hooks/              # Hooks personalizados (opcional pero recomendado)
│   │
│   ├── utils/              # Funciones auxiliares
│   │
│   ├── App.jsx             # Componente raíz
│   ├── main.jsx            # Punto de entrada
│   └── index.css           # Estilos globales
```

## Flujo de la aplicación

- `main.jsx` carga el `ThemeProvider` y renderiza `AppRoutes`.
- `App.jsx` verifica el estado de autenticación inicial (`checkAuth`) antes de mostrar las rutas.
- `AppRoutes.jsx` define rutas públicas y privadas:
  - `/` (Dashboard)
  - `/profile`
  - `/login`
  - `/register`
  - `/verify-email`
  - `/admin` (solo administradores)

## Estado global y autenticación

El estado global de usuario se gestiona con `Zustand` en `src/store/useAuthStore.jsx`.

- `user`: datos del usuario autenticado.
- `isAuthenticated`: indica si hay un token de acceso en `localStorage`.
- `checkAuth`: valida la sesión con `GET /auth/me`.
- `setAuth`: guarda el usuario y los tokens.
- `setUser`: actualiza los datos del perfil localmente.
- `logout`: limpia tokens y estado local.

## Integración con la API

`src/api/axios.jsx` configura Axios con:
- `baseURL: http://localhost:8000/api/v1`
- encabezado `Content-Type: application/json`
- interceptor para enviar `Authorization: Bearer <access_token>`
- interceptor para refrescar el token si recibe un `401`

### Endpoints utilizados

- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/change-password`
- `PATCH /auth/profile`
- `GET /users/`
- `PATCH /users/{user_id}`
- `PATCH /users/{user_id}/toggle-active`

## Páginas principales

- `LoginPage.jsx`
  - formulario de inicio de sesión.
  - redirige a `/` si ya hay sesión activa.

- `RegisterPage.jsx`
  - formulario de registro de usuario.

- `VerifyEmailPage.jsx`
  - página de verificación de correo electrónico.

- `DashboardPage.jsx`
  - página principal para usuarios autenticados.

- `ProfilePage.jsx`
  - permite editar solo `full_name` y `email`.
  - incluye cambio de contraseña.

- `AdminPage.jsx`
  - lista a los usuarios para administradores.
  - gestiona rol, estado y privilegios de superusuario.

## Layout y navegación

`MainLayout.jsx` define:
- barra lateral con navegación.
- enlaces a Dashboard, Mi Perfil y Panel Admin (solo para admin).
- botón de cerrar sesión.
- encabezado con información del usuario y selector de tema.

## Tema oscuro y estilos

- `ThemeProvider.jsx` controla el tema `light` / `dark`.
- `ThemeToggle.jsx` permite cambiar el tema.
- Tailwind CSS se utiliza para estilos responsivos y dark mode.

## Recomendaciones

- Si el backend cambia de URL, actualiza `src/api/axios.jsx`.
- Para nuevas rutas, añade la definición en `src/routes/AppRoutes.jsx`.
- Para extender la sesión o el perfil, ajusta `useAuthStore.jsx`.

---
