import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Users, Shield, UserX, UserCheck, Loader2 } from 'lucide-react';
import { useTheme } from '../providers/ThemeProvider';

const AdminPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users/');
      setUsers(res.data);
    } catch (err) {
      console.error("Error cargando usuarios", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleToggleActive = async (userId) => {
    try {
      await api.patch(`/users/${userId}/toggle-active`);
      fetchUsers(); // Recargamos la lista
    } catch (err) { alert("Error al cambiar estado"); }
  };

  if (loading) return <Loader2 className="animate-spin mx-auto mt-20 text-blue-500" size={48} />;

  return (
    <div className="animate-in fade-in duration-700">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3">
        <Shield className="text-blue-500" /> Panel de Administración
      </h1>

      <div className={`${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'} rounded-2xl overflow-hidden shadow-sm ${isDark ? 'shadow-black/20' : ''}`}>
        <table className="w-full text-left border-collapse">
          <thead className={`${isDark ? 'bg-slate-900' : 'bg-slate-100'} `}>
            <tr>
              <th className={`p-4 ${isDark ? 'text-slate-300 border-slate-800' : 'text-slate-500 border-slate-200'} font-medium border-b`}>Usuario</th>
              <th className={`p-4 ${isDark ? 'text-slate-300 border-slate-800' : 'text-slate-500 border-slate-200'} font-medium border-b`}>Estado</th>
              <th className={`p-4 ${isDark ? 'text-slate-300 border-slate-800' : 'text-slate-500 border-slate-200'} font-medium border-b`}>Rol</th>
              <th className={`p-4 ${isDark ? 'text-slate-300 border-slate-800' : 'text-slate-500 border-slate-200'} font-medium border-b`}>Acciones</th>
            </tr>
          </thead>
          <tbody className={`${isDark ? 'bg-slate-950 divide-slate-800' : 'bg-slate-50 divide-slate-200'} divide-y`}>
            {users.map(u => (
              <tr key={u.id} className={`${isDark ? 'bg-slate-950 hover:bg-slate-900/80' : 'bg-slate-50 hover:bg-slate-100'} transition-colors`}>
                <td className={`${isDark ? 'border-slate-800' : 'border-slate-200'} p-4 border-b`}>
                  <div className={`${isDark ? 'text-white' : 'text-slate-900'} font-bold`}>{u.full_name}</div>
                  <div className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-xs`}>{u.email}</div>
                </td>
                <td className={`${isDark ? 'border-slate-800' : 'border-slate-200'} p-4 border-b`}>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                    u.is_active ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                  }`}>
                    {u.is_active ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                </td>
                <td className={`${isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-200'} text-sm p-4 border-b`}>
                  {u.is_superuser ? 'Admin' : 'Usuario'}
                </td>
                <td className={`${isDark ? 'border-slate-800' : 'border-slate-200'} p-4 border-b`}>
                  <button 
                    onClick={() => handleToggleActive(u.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      u.is_active ? 'text-red-500 hover:bg-red-500/10' : 'text-green-500 hover:bg-green-500/10'
                    }`}>
                    {u.is_active ? <UserX size={20} /> : <UserCheck size={20} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPage;