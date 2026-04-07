import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      usuario: null,

      setTokens: (access, refresh) =>
        set({ accessToken: access, refreshToken: refresh }),

      setUsuario: (usuario) => set({ usuario }),

      login: (data) =>
        set({
          accessToken: data.access,
          refreshToken: data.refresh,
          usuario: {
            nombre: data.nombre,
            rol: data.rol,
            email: data.email,
          },
        }),

      logout: () =>
        set({ accessToken: null, refreshToken: null, usuario: null }),

      isAdmin: () => get().usuario?.rol === 'admin',
    }),
    { name: 'sge-auth' },
  ),
);
