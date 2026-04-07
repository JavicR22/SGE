import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../../store/authStore';

// Resetear el store entre tests
beforeEach(() => {
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    usuario: null,
  });
});

describe('authStore', () => {
  it('estado inicial vacío', () => {
    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.usuario).toBeNull();
  });

  it('login guarda tokens y datos del usuario', () => {
    const { login } = useAuthStore.getState();
    login({
      access: 'token-abc',
      refresh: 'refresh-xyz',
      nombre: 'Actor Test',
      rol: 'actor',
      email: 'actor@test.com',
    });
    const state = useAuthStore.getState();
    expect(state.accessToken).toBe('token-abc');
    expect(state.refreshToken).toBe('refresh-xyz');
    expect(state.usuario.nombre).toBe('Actor Test');
    expect(state.usuario.rol).toBe('actor');
  });

  it('logout limpia el estado', () => {
    const { login, logout } = useAuthStore.getState();
    login({ access: 'tok', refresh: 'ref', nombre: 'X', rol: 'actor', email: 'x@t.com' });
    logout();
    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.usuario).toBeNull();
  });

  it('isAdmin retorna false para rol actor', () => {
    useAuthStore.setState({ usuario: { rol: 'actor' } });
    expect(useAuthStore.getState().isAdmin()).toBe(false);
  });

  it('isAdmin retorna true para rol admin', () => {
    useAuthStore.setState({ usuario: { rol: 'admin' } });
    expect(useAuthStore.getState().isAdmin()).toBe(true);
  });

  it('isAdmin retorna false cuando no hay usuario', () => {
    expect(useAuthStore.getState().isAdmin()).toBe(false);
  });

  it('setTokens actualiza solo los tokens', () => {
    useAuthStore.setState({ usuario: { nombre: 'X', rol: 'actor' } });
    useAuthStore.getState().setTokens('nuevo-access', 'nuevo-refresh');
    const state = useAuthStore.getState();
    expect(state.accessToken).toBe('nuevo-access');
    expect(state.usuario.nombre).toBe('X'); // no se tocó
  });
});
