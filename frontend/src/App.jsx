import { useEffect, useState } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { Loader2 } from 'lucide-react';

function App({children}) {
  const { checkAuth, isChecking } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Loader2 className="text-blue-500 animate-spin mb-4" size={48} />
        <p className="text-slate-400 animate-pulse">Iniciando sesión segura...</p>
      </div>
    );
  }

  return children;
}

export default App;