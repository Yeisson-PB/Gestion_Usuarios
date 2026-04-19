import { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../providers/ThemeProvider';
import { User as UserIcon, Lock, Mail, Calendar, Eye, EyeOff, Save, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../api/axios';

const ProfilePage = () => {
  const { theme } = useTheme();
  const { user, setUser } = useAuthStore();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  const cardBase = theme === 'dark'
    ? 'bg-slate-950 border-slate-800 shadow-[0_30px_90px_rgba(15,23,42,0.4)]'
    : 'bg-white border-slate-200 shadow-2xl shadow-slate-200/20';

  const inputBase = theme === 'dark'
    ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500/20'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-blue-500/20';

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEditProfile = () => {
    setIsEditing(true);
    setProfileData({
      full_name: user?.full_name || '',
      email: user?.email || '',
    });
    setProfileMessage({ type: '', text: '' });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setProfileMessage({ type: '', text: '' });
  };

  const handleSaveProfile = async () => {
    setProfileMessage({ type: '', text: '' });

    // Validaciones
    if (!profileData.full_name.trim()) {
      setProfileMessage({ type: 'error', text: 'El nombre completo es requerido' });
      return;
    }

    if (!profileData.email.trim()) {
      setProfileMessage({ type: 'error', text: 'El correo electrónico es requerido' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profileData.email)) {
      setProfileMessage({ type: 'error', text: 'El correo electrónico no es válido' });
      return;
    }

    try {
      setProfileLoading(true);
      const response = await api.patch('/auth/profile', profileData);
      setProfileMessage({ type: 'success', text: response.data.message });
      setIsEditing(false);
      // Actualizar el usuario en el store
      setUser({ ...user, full_name: profileData.full_name, email: profileData.email });
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Error al actualizar el perfil';
      setProfileMessage({ type: 'error', text: errorMsg });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // Validaciones
    if (!passwordData.current_password) {
      setMessage({ type: 'error', text: 'La contraseña actual es requerida' });
      return;
    }

    if (passwordData.new_password.length < 8) {
      setMessage({ type: 'error', text: 'La nueva contraseña debe tener al menos 8 caracteres' });
      return;
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    if (passwordData.current_password === passwordData.new_password) {
      setMessage({ type: 'error', text: 'La nueva contraseña no puede ser igual a la actual' });
      return;
    }

    try {
      setLoading(true);
      await api.post('/auth/change-password', {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
      });

      setMessage({ type: 'success', text: 'Contraseña cambiada exitosamente' });
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Error al cambiar la contraseña';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  const getFormattedDate = (dateString) => {
    if (!dateString) return 'No disponible';
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 text-slate-900 dark:text-slate-100">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Mi Perfil 👤</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Visualiza y actualiza tu información personal y seguridad.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sección de Datos Personales */}
        <div className="lg:col-span-2">
          <div className={`${cardBase} p-8 rounded-3xl border`}>
            <div className="-mx-8 mb-6 h-1 rounded-full bg-linear-to-r from-cyan-400 via-blue-500 to-violet-500" />
            
            <div className="flex items-center gap-4 mb-8">
              <div className={`p-4 rounded-2xl ${theme === 'dark' ? 'bg-cyan-500/15' : 'bg-cyan-500/10'}`}>
                <UserIcon className={theme === 'dark' ? 'text-cyan-300' : 'text-cyan-600'} size={32} />
              </div>
              <div>
                <h2 className={`${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'} text-2xl font-bold`}>Datos Personales</h2>
                <p className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} text-sm`}>Información de tu cuenta</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Nombre Completo */}
              <div>
                <label className={`block text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  Nombre Completo
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="full_name"
                    value={profileData.full_name}
                    onChange={handleProfileChange}
                    className={`w-full px-4 py-3 rounded-xl border transition-all ${inputBase}`}
                    disabled={profileLoading}
                  />
                ) : (
                  <div className={`w-full px-4 py-3 rounded-xl border ${inputBase} bg-opacity-50 cursor-not-allowed`}>
                    {user?.full_name}
                  </div>
                )}
                {!isEditing && (
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                    Campo editable
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className={`text-sm font-semibold mb-2 flex items-center gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  <Mail size={16} className={theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'} />
                  Email
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    className={`w-full px-4 py-3 rounded-xl border transition-all ${inputBase}`}
                    disabled={profileLoading}
                  />
                ) : (
                  <div className={`w-full px-4 py-3 rounded-xl border flex items-center gap-2 ${inputBase} bg-opacity-50 cursor-not-allowed`}>
                    {user?.email}
                    {user?.is_verified && (
                      <span className="ml-auto">
                        <CheckCircle size={16} className="text-emerald-500" />
                      </span>
                    )}
                  </div>
                )}
                {!isEditing && (
                  <p className={`text-xs mt-1 ${user?.is_verified ? 'text-emerald-500' : theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                    {user?.is_verified ? '✓ Correo verificado' : 'Correo no verificado'}
                  </p>
                )}
              </div>

              {/* Botones de edición */}
              {!isEditing ? (
                <button
                  onClick={handleEditProfile}
                  className={`rounded-lg px-4 py-2 font-semibold transition ${theme === 'dark' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                >
                  Editar Perfil
                </button>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleSaveProfile}
                    disabled={profileLoading}
                    className={`rounded-lg px-4 py-2 font-semibold transition ${profileLoading ? 'bg-slate-400 text-slate-700 cursor-not-allowed' : 'bg-green-500 text-white hover:bg-green-600'}`}
                  >
                    {profileLoading ? 'Guardando...' : 'Guardar'}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={profileLoading}
                    className={`rounded-lg border px-4 py-2 text-sm transition ${theme === 'dark' ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {profileMessage.text && (
                <div className={`mt-4 rounded-lg px-4 py-3 text-sm ${profileMessage.type === 'success' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-red-500/15 text-red-500'}`}>
                  {profileMessage.text}
                </div>
              )}

              {/* Fecha de Registro */}
              <div>
                <label className={`block text-sm font-semibold mb-2 items-center gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  <Calendar size={16} className={theme === 'dark' ? 'text-violet-400' : 'text-violet-600'} />
                  Miembro desde
                </label>
                <div className={`w-full px-4 py-3 rounded-xl border ${inputBase} bg-opacity-50 cursor-not-allowed`}>
                  {getFormattedDate(user?.created_at)}
                </div>
              </div>

              {/* Rol */}
              <div>
                <label className={`block text-sm font-semibold mb-2 items-center gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  <UserIcon size={16} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                  Tipo de Cuenta
                </label>
                <div className={`w-full px-4 py-3 rounded-xl border ${inputBase} bg-opacity-50 cursor-not-allowed`}>
                  {user?.is_superuser ? 'Administrador' : 'Usuario Regular'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de Cambio de Contraseña */}
        <div className="lg:col-span-1">
          <div className={`${cardBase} p-6 rounded-3xl border sticky top-6`}>
            <div className="-mx-6 mb-6 h-1 rounded-full bg-linear-to-rrom-emerald-400 via-teal-400 to-cyan-500" />

            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-emerald-500/15' : 'bg-emerald-500/10'}`}>
                <Lock className={theme === 'dark' ? 'text-emerald-300' : 'text-emerald-600'} size={24} />
              </div>
              <h3 className={`${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'} font-bold`}>Seguridad</h3>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              {/* Contraseña Actual */}
              <div>
                <label className={`block text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  Contraseña Actual
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    name="current_password"
                    value={passwordData.current_password}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className={`w-full px-3 py-2 rounded-lg border transition-all ${inputBase}`}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className={`absolute right-3 top-2.5 ${theme === 'dark' ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Nueva Contraseña */}
              <div>
                <label className={`block text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  Nueva Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    name="new_password"
                    value={passwordData.new_password}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className={`w-full px-3 py-2 rounded-lg border transition-all ${inputBase}`}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className={`absolute right-3 top-2.5 ${theme === 'dark' ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirmar Nueva Contraseña */}
              <div>
                <label className={`block text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                  Confirmar Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirm_password"
                    value={passwordData.confirm_password}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className={`w-full px-3 py-2 rounded-lg border transition-all ${inputBase}`}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={`absolute right-3 top-2.5 ${theme === 'dark' ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Requisitos */}
              <div className={`mt-4 p-3 rounded-lg text-xs ${theme === 'dark' ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>
                <ul className="space-y-1">
                  <li className={passwordData.new_password.length >= 8 ? 'text-emerald-400' : ''}>
                    • Mínimo 8 caracteres
                  </li>
                  <li className={passwordData.new_password !== '' && passwordData.new_password === passwordData.confirm_password ? 'text-emerald-400' : ''}>
                    • Las contraseñas coinciden
                  </li>
                </ul>
              </div>

              {/* Mensajes */}
              {message.text && (
                <div className={`p-3 rounded-lg flex items-center gap-2 text-xs ${
                  message.type === 'success'
                    ? theme === 'dark' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
                    : theme === 'dark' ? 'bg-red-500/15 text-red-300' : 'bg-red-50 text-red-700'
                }`}>
                  {message.type === 'success' ? (
                    <CheckCircle size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  {message.text}
                </div>
              )}

              {/* Botón Guardar */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all mt-6 ${
                  loading
                    ? theme === 'dark' ? 'bg-slate-700 text-slate-400' : 'bg-slate-300 text-slate-600'
                    : theme === 'dark'
                      ? 'bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
                      : 'bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white'
                } text-sm cursor-pointer`}
              >
                <Save size={16} />
                {loading ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
