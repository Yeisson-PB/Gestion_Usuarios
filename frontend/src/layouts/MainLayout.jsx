import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { LayoutDashboard, User, LogOut, ShieldCheck, Mail } from "lucide-react";
import api from "../api/axios";
import { ThemeToggle } from "../components/ThemeToggle";
import { useTheme } from "../providers/ThemeProvider";
import { ShieldAlert } from "lucide-react";

const MainLayout = ({ children }) => {
  const { user, logout } = useAuthStore();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // 1. Avisamos al backend para que meta el token en la Blacklist
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Error al cerrar sesión en el servidor", error);
    } finally {
      // 2. Limpiamos el estado local (tokens y user) pase lo que pase
      logout();
      navigate("/login");
    }
  };

  const baseClass =
    theme === "dark"
      ? "min-h-screen bg-slate-950 text-slate-100"
      : "min-h-screen bg-white text-slate-900";

  const asideClass =
    theme === "dark"
      ? "fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-r border-slate-800 flex flex-col shadow-inner shadow-slate-950/30 text-white z-50"
      : "fixed left-0 top-0 h-screen w-64 bg-slate-100 border-r border-slate-200 flex flex-col text-black z-50";

  const buttonClass =
    theme === "dark"
      ? "w-full flex items-center gap-3 px-4 py-3 text-slate-200 hover:bg-slate-800/80 hover:text-white rounded-2xl transition-all bg-slate-900/60"
      : "w-full flex items-center gap-3 px-4 py-3 text-slate-900 hover:bg-slate-200 hover:text-slate-900 rounded-2xl transition-all bg-slate-200";

  return (
    <div className={baseClass}>
      {/* Sidebar */}
      <aside className={asideClass}>
        <div className="p-6">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="text-blue-500" /> AuthPro
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${
                isActive
                  ? theme === 'dark'
                    ? 'bg-slate-700 text-white font-semibold'
                    : 'bg-slate-300 text-black font-semibold'
                  : theme === 'dark'
                    ? 'text-white hover:bg-slate-700 hover:text-white'
                    : 'text-black hover:bg-slate-300 hover:text-black'
              }`
            }
          >
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${
                isActive
                  ? theme === 'dark'
                    ? 'bg-slate-700 text-white font-semibold'
                    : 'bg-slate-300 text-black font-semibold'
                  : theme === 'dark'
                    ? 'text-white hover:bg-slate-700 hover:text-white'
                    : 'text-black hover:bg-slate-300 hover:text-black'
              }`
            }
          >
            <User size={20} /> Mi Perfil
          </NavLink>
          {user?.is_superuser && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${
                  isActive
                    ? theme === 'dark'
                      ? 'bg-slate-700 text-white font-semibold'
                      : 'bg-slate-300 text-black font-semibold'
                    : theme === 'dark'
                      ? 'text-white hover:bg-slate-700 hover:text-white'
                      : 'text-black hover:bg-slate-300 hover:text-black'
                }`
              }
            >
              <LayoutDashboard size={20} /> Panel Admin
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
          >
            <LogOut size={20} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 w-[calc(100%-16rem)] h-screen flex flex-col overflow-hidden">
        <header
          className={
            theme === "dark"
              ? "h-16 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between px-8 backdrop-blur-xl shadow-sm shadow-slate-950/30"
              : "h-16 bg-slate-100/75 border-b border-slate-200 flex items-center justify-between px-8 backdrop-blur-md"
          }
        >
          <h2
            className={
              theme === "dark"
                ? "text-sm font-medium text-white"
                : "text-sm font-medium text-slate-600"
            }
          >
            Panel de Control
          </h2>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p
                className={
                  theme === "dark"
                    ? "text-sm font-bold text-white leading-none"
                    : "text-sm font-bold text-slate-900 leading-none"
                }
              >
                {user?.full_name}
              </p>
              <p
                className={
                  theme === "dark"
                    ? "text-xs text-slate-400 mt-1"
                    : "text-xs text-slate-500 mt-1"
                }
              >
                {user?.email}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-linear-to-tr from-cyan-400 via-blue-500 to-violet-500 shadow-lg shadow-cyan-500/20 flex items-center justify-center text-white font-bold">
              {user?.full_name?.charAt(0)}
            </div>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">{children}</div>
      </main>
    </div>
  );
};

export default MainLayout;
