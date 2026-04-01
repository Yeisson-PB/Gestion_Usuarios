import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Users, Shield, UserX, UserCheck, Loader2 } from 'lucide-react';

const AdminPage = () => {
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

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 dark:bg-slate-800/50">
            <tr>
              <th className="p-4 text-slate-500 font-medium border-b border-slate-200 dark:border-slate-800">Usuario</th>
              <th className="p-4 text-slate-500 font-medium border-b border-slate-200 dark:border-slate-800">Estado</th>
              <th className="p-4 text-slate-500 font-medium border-b border-slate-200 dark:border-slate-800">Rol</th>
              <th className="p-4 text-slate-500 font-medium border-b border-slate-200 dark:border-slate-800">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-slate-900 dark:text-white">{u.full_name}</div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                    u.is_active ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                  }`}>
                    {u.is_active ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                </td>
                <td className="p-4 text-slate-400 text-sm">
                  {u.is_superuser ? 'Admin' : 'Usuario'}
                </td>
                <td className="p-4">
                  <button 
                    onClick={() => handleToggleActive(u.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      u.is_active ? 'text-red-500 hover:bg-red-500/10' : 'text-green-500 hover:bg-green-500/10'
                    }`}
                  >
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