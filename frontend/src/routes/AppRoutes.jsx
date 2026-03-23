import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import App from '../App';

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

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta Privada */}
        <Route path="/" element={
          <PrivateRoute>
            <App /> {/* Por ahora App será nuestro Dashboard */}
          </PrivateRoute>
        } />

        {/* Rutas Públicas */}
        <Route path="/login" element={
          <PublicRoute>
            <div className="text-white">Página de Login (Próximamente)</div>
          </PublicRoute>
        } />
        
        <Route path="/register" element={
          <PublicRoute>
            <div className="text-white">Página de Registro (Próximamente)</div>
          </PublicRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
};