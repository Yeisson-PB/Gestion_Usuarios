import { useAuthStore } from '../store/useAuthStore';
import { ShieldCheck, Mail, Calendar, User as UserIcon } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuthStore();

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white">¡Hola de nuevo, {user?.full_name.split(' ')[0]}! 👋</h1>
        <p className="text-slate-400 mt-2">Aquí tienes un resumen de tu cuenta profesional.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card: Perfil */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <UserIcon className="text-blue-500" size={24} />
            </div>
            <div>
              <h3 className="text-white font-bold">Datos Personales</h3>
              <p className="text-xs text-slate-500">Información de contacto</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Nombre:</span>
              <span className="text-slate-300">{user?.full_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Email:</span>
              <span className="text-slate-300">{user?.email}</span>
            </div>
          </div>
        </div>

        {/* Card: Seguridad */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-500/10 rounded-xl">
              <ShieldCheck className="text-green-500" size={24} />
            </div>
            <div>
              <h3 className="text-white font-bold">Estado de Cuenta</h3>
              <p className="text-xs text-slate-500">Seguridad y verificación</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Verificado:</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                user?.is_verified ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                {user?.is_verified ? 'Sí' : 'Pendiente'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Rol:</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-500/20 text-purple-400">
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