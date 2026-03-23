import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2, MailCheck } from 'lucide-react';
import api from '../api/axios';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token');

      if (!token) {
        setStatus('error');
        setMessage('No se encontró un token de verificación válido.');
        return;
      }

      try {
        // Enviamos el token al backend para verificar el email
        const response = await api.post(`/auth/verify-email?token=${token}`);
        setStatus('success');
        setMessage(response.data.message || '¡Tu cuenta ha sido verificada con éxito!');
        
        // Redirigir al login tras 4 segundos
        setTimeout(() => navigate('/login'), 4000);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.detail || 'El token es inválido o ha expirado.');
      }
    };

    verifyToken();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-10 text-center">
        
        {status === 'verifying' && (
          <div className="animate-in fade-in duration-500">
            <Loader2 className="text-blue-500 animate-spin mx-auto mb-6" size={64} />
            <h2 className="text-2xl font-bold text-white mb-2">Verificando tu cuenta</h2>
            <p className="text-slate-400">Por favor, espera un momento mientras validamos tu información...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="animate-in zoom-in duration-500">
            <CheckCircle2 className="text-green-500 mx-auto mb-6" size={64} />
            <h2 className="text-2xl font-bold text-white mb-2">¡Email Verificado!</h2>
            <p className="text-slate-400 mb-6">{message}</p>
            <p className="text-blue-500 text-sm font-medium">Redirigiendo al inicio de sesión...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="animate-in shake duration-500">
            <XCircle className="text-red-500 mx-auto mb-6" size={64} />
            <h2 className="text-2xl font-bold text-white mb-2">Error de Verificación</h2>
            <p className="text-slate-400 mb-8">{message}</p>
            <Link 
              to="/register" 
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
            >
              Volver a registrarse
            </Link>
          </div>
        )}

      </div>
    </div>
  );
};

export default VerifyEmailPage;