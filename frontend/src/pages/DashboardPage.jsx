import { useAuthStore } from '../store/useAuthStore';
import { ShieldCheck, Mail, Calendar, User as UserIcon } from 'lucide-react';
import { useTheme } from '../providers/ThemeProvider';

const DashboardPage = () => {
  const { theme } = useTheme();
  const { user } = useAuthStore();

  const cardBase = theme === 'dark'
    ? 'bg-slate-950 border-slate-800 shadow-[0_30px_90px_rgba(15,23,42,0.4)]'
    : 'bg-white border-slate-200 shadow-2xl shadow-slate-200/20';

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 text-slate-900 dark:text-slate-100">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">¡Hola de nuevo, {user?.full_name.split(' ')[0]}! 👋</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Aquí tienes un resumen de tu cuenta profesional.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card: Perfil */}
        <div className={`${cardBase} p-6 rounded-3xl`}>
          <div className="-mx-6 mb-6 h-1 rounded-full bg-linear-to-r from-cyan-400 via-blue-500 to-violet-500" />
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-cyan-500/15' : 'bg-cyan-500/10'}`}>
              <UserIcon className={theme === 'dark' ? 'text-cyan-300' : 'text-cyan-600'} size={24} />
            </div>
            <div>
              <h3 className={`${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'} font-bold`}>Datos Personales</h3>
              <p className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} text-xs`}>Información de contacto</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Nombre:</span>
              <span className={`${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{user?.full_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Email:</span>
              <span className={`${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{user?.email}</span>
            </div>
          </div>
        </div>

        {/* Card: Seguridad */}
        <div className={`${cardBase} p-6 rounded-3xl`}>
          <div className="-mx-6 mb-6 h-1 rounded-full bg-linear-to-r from-emerald-400 via-teal-400 to-cyan-500" />
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-emerald-500/15' : 'bg-emerald-500/10'}`}>
              <ShieldCheck className={theme === 'dark' ? 'text-emerald-300' : 'text-emerald-500'} size={24} />
            </div>
            <div>
              <h3 className={`${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'} font-bold`}>Estado de Cuenta</h3>
              <p className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} text-xs`}>Seguridad y verificación</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Verificado:</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                user?.is_verified ? 'bg-green-500/20 text-green-500 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-yellow-500/20 text-yellow-500 dark:bg-amber-500/20 dark:text-amber-300'
              }`}>
                {user?.is_verified ? 'Sí' : 'Pendiente'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Rol:</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${theme === 'dark' ? 'bg-violet-500/20 text-violet-200' : 'bg-purple-500/20 text-purple-500'}`}>
                {user?.is_superuser ? 'Administrador' : 'Usuario Estándar'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;