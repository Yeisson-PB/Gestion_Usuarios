import { useEffect, useState } from 'react';
import api from './api/axios';

function App() {
  const [status, setStatus] = useState('Conectando...');

  useEffect(() => {
    // Probamos el endpoint de salud del backend
    api.get('/health')
      .then(res => setStatus(res.data.status))
      .catch(err => setStatus('Error de conexión ❌'));
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
      <header className="text-center">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-600 mb-4">
          AuthSystem Pro
        </h1>
        <p className="text-slate-400 text-lg">Backend Status: 
          <span className={`ml-2 px-3 py-1 rounded-full text-sm font-bold ${
            status === 'healthy' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {status}
          </span>
        </p>
      </header>

      <div className="mt-10 p-6 bg-slate-800 rounded-xl border border-slate-700 shadow-2xl">
        <p className="text-slate-300">Si ves este diseño oscuro y el status es "healthy", <br /> 
        Tailwind v4 y la conexión API están <strong>correctamente configurados</strong>.</p>
      </div>
    </div>
  );
}

export default App;