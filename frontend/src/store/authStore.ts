import { create } from 'zustand';
import { api } from '@/services/api';
import type { User } from '@/types';

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.auth.login(email, password);
      localStorage.setItem('token', data.access_token);
      set({ token: data.access_token, isAuthenticated: true });
      await get().loadUser();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Login failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, isAuthenticated: false, error: null });
  },

  loadUser: async () => {
    try {
      const user = await api.auth.getMe();
      set({ user, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  initialize: async () => {
    const token = localStorage.getItem('token');
    if (token) {
      set({ token, isAuthenticated: true, isLoading: true });
      await get().loadUser();
    }
  },
}));
