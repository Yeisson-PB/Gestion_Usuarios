import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Shield, UserX, UserCheck, Loader2, Edit3 } from 'lucide-react';
import { useTheme } from '../providers/ThemeProvider';

const AdminPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState(null);
  const [editData, setEditData] = useState({
    is_active: false,
    is_superuser: false,
    role_id: 1,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [editMessage, setEditMessage] = useState({ type: '', text: '' });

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
    } catch (err) {
      alert("Error al cambiar estado");
    }
  };

  const startEditUser = (user) => {
    setEditingUserId(user.id);
    setEditData({
      is_active: user.is_active,
      is_superuser: user.is_superuser,
      role_id: user.role_id || (user.is_superuser ? 2 : 1),
    });
    setEditMessage({ type: '', text: '' });
  };

  const cancelEdit = () => {
    setEditingUserId(null);
    setEditMessage({ type: '', text: '' });
  };

  const handleEditChange = (field, value) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async (userId) => {
    setEditMessage({ type: '', text: '' });
    setIsSaving(true);

    try {
      await api.patch(`/users/${userId}`, editData);
      setEditMessage({ type: 'success', text: 'Usuario actualizado correctamente' });
      setEditingUserId(null);
      fetchUsers();
    } catch (err) {
      setEditMessage({ type: 'error', text: err.response?.data?.detail || 'Error al actualizar usuario' });
    } finally {
      setIsSaving(false);
    }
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
              <th className={`p-4 ${isDark ? 'text-slate-300 border-slate-800' : 'text-slate-500 border-slate-200'} font-medium border-b`}>Superadmin</th>
              <th className={`p-4 ${isDark ? 'text-slate-300 border-slate-800' : 'text-slate-500 border-slate-200'} font-medium border-b`}>Acciones</th>
            </tr>
          </thead>
          <tbody className={`${isDark ? 'bg-slate-950 divide-slate-800' : 'bg-slate-50 divide-slate-200'} divide-y`}>
            {users.map((u) => (
              <tr key={u.id} className={`${isDark ? 'bg-slate-950 hover:bg-slate-900/80' : 'bg-slate-50 hover:bg-slate-100'} transition-colors`}>
                <td className={`${isDark ? 'border-slate-800' : 'border-slate-200'} p-4 border-b`}>
                  <div className={`${isDark ? 'text-white' : 'text-slate-900'} font-bold`}>{u.full_name}</div>
                  <div className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-xs`}>{u.email}</div>
                </td>
                <td className={`${isDark ? 'border-slate-800' : 'border-slate-200'} p-4 border-b`}>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${u.is_active ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                    {u.is_active ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                </td>
                <td className={`${isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-200'} text-sm p-4 border-b`}>
                  {u.role_id === 2 ? 'Admin' : 'Usuario'}
                </td>
                <td className={`${isDark ? 'border-slate-800' : 'border-slate-200'} p-4 border-b`}>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${u.is_superuser ? 'bg-blue-500/20 text-blue-500' : 'bg-slate-300/20 text-slate-600'}`}>
                    {u.is_superuser ? 'Sí' : 'No'}
                  </span>
                </td>
                <td className={`${isDark ? 'border-slate-800' : 'border-slate-200'} p-4 border-b`}>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEditUser(u)}
                      className={`p-2 rounded-lg transition-colors ${isDark ? 'text-slate-200 hover:bg-slate-800/70' : 'text-slate-700 hover:bg-slate-100'}`}>
                      <Edit3 size={20} />
                    </button>
                    <button
                      onClick={() => handleToggleActive(u.id)}
                      className={`p-2 rounded-lg transition-colors ${u.is_active ? 'text-red-500 hover:bg-red-500/10' : 'text-green-500 hover:bg-green-500/10'}`}>
                      {u.is_active ? <UserX size={20} /> : <UserCheck size={20} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {editingUserId && (
          <div className={`mt-6 p-6 rounded-3xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'} shadow-sm ${isDark ? 'shadow-black/20' : ''}`}>
            <h2 className={`text-lg font-semibold mb-4 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Editar Usuario</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm">
                Estado
                <select
                  value={editData.is_active ? 'active' : 'inactive'}
                  onChange={(e) => handleEditChange('is_active', e.target.value === 'active')}
                  className={`mt-2 w-full rounded-lg border px-3 py-2 ${isDark ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-white border-slate-300 text-slate-900'}`}
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                </select>
              </label>

              <label className="text-sm">
                Rol
                <select
                  value={editData.role_id}
                  onChange={(e) => handleEditChange('role_id', Number(e.target.value))}
                  className={`mt-2 w-full rounded-lg border px-3 py-2 ${isDark ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-white border-slate-300 text-slate-900'}`}
                >
                  <option value={1}>Usuario</option>
                  <option value={2}>Admin</option>
                </select>
              </label>

              <label className="text-sm">
                Superadmin
                <select
                  value={editData.is_superuser ? 'yes' : 'no'}
                  onChange={(e) => handleEditChange('is_superuser', e.target.value === 'yes')}
                  className={`mt-2 w-full rounded-lg border px-3 py-2 ${isDark ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-white border-slate-300 text-slate-900'}`}
                >
                  <option value="no">No</option>
                  <option value="yes">Sí</option>
                </select>
              </label>
            </div>

            {editMessage.text && (
              <div className={`mt-4 rounded-lg px-4 py-3 text-sm ${editMessage.type === 'success' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-red-500/15 text-red-500'}`}>
                {editMessage.text}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => saveEdit(editingUserId)}
                disabled={isSaving}
                className={`rounded-lg px-4 py-2 font-semibold transition ${isSaving ? 'bg-slate-400 text-slate-700 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
              >
                Guardar
              </button>
              <button
                onClick={cancelEdit}
                disabled={isSaving}
                className={`rounded-lg border px-4 py-2 text-sm transition ${isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;