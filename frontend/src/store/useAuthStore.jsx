import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('access_token'),
  
  setAuth: (user, access_token, refresh_token) => {
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('refresh_token', refresh_token);
    set({ user, isAuthenticated: true });
  },
  
  logout: () => {
    localStorage.clear();
    set({ user: null, isAuthenticated: false });
  },
  
  setUser: (user) => set({ user }),
}));