import { create } from 'zustand';
import api from '../api/axios';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('access_token'),
   isChecking: true, // Nuevo estado para controlar la verificación inicial
  
  setAuth: (user, access_token, refresh_token) => {
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('refresh_token', refresh_token);
    set({ user, isAuthenticated: true, isChecking: false });
  },
  
  setUser: (user) => set({ user }),
  
  logout: () => {
    localStorage.clear();
    set({ user: null, isAuthenticated: false, isChecking: false });
  },
  
  // Nueva función para verificar el token al cargar la app
  checkAuth: async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      set({ isChecking: false, isAuthenticated: false });
      return;
    }

    try {
      const res = await api.get('/auth/me');
      set({ user: res.data, isAuthenticated: true, isChecking: false });
    } catch (error) {
      // Si el token es inválido o expiró el refresh, limpiamos
      localStorage.clear();
      set({ user: null, isAuthenticated: false, isChecking: false });
    }
  }

}));