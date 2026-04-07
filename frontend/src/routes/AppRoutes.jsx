import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import App from "../App";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import VerifyEmailPage from "../pages/VerifyEmailPage";
import MainLayout from "../layouts/MainLayout";
import DashboardPage from "../pages/DashboardPage";
import AdminPage from "../pages/AdminPage";
import ProfilePage from "../pages/ProfilePage";

// Un "Guard" para proteger rutas privadas
const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Un "Guard" para evitar que un usuario logueado vaya al login
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? children : <Navigate to="/" />;
};

// Un "Guard" exclusivo para Administradores
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();

  // Si no está logueado, al login
  if (!isAuthenticated) return <Navigate to="/login" />;

  // Si está logueado pero NO es admin, al dashboard normal
  if (!user?.is_superuser) return <Navigate to="/" />;

  return children;
};

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <App>
        <Routes>
          {/* Ruta Privada */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <MainLayout>
                  <DashboardPage />
                </MainLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <MainLayout>
                  <ProfilePage />
                </MainLayout>
              </PrivateRoute>
            }
          />

          {/* Rutas Públicas */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />

          <Route
            path="/verify-email"
            element={
              <PublicRoute>
                <VerifyEmailPage />
              </PublicRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <MainLayout>
                  <AdminPage />
                </MainLayout>
              </AdminRoute>
            }
          />
        </Routes>
      </App>
    </BrowserRouter>
  );
};
