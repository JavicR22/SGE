import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Login from '../../pages/auth/Login';

// Mock del hook useAuth
vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    handleLogin: vi.fn().mockResolvedValue(undefined),
  }),
}));

// Mock de react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: { error: vi.fn(), success: vi.fn() },
}));

function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );
}

describe('Login page', () => {
  it('muestra el título SGE', () => {
    renderLogin();
    expect(screen.getByText('SGE')).toBeInTheDocument();
  });

  it('muestra el formulario con campos usuario y contraseña', () => {
    renderLogin();
    expect(screen.getByPlaceholderText('usuario@unillanos.edu.co')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
  });

  it('muestra el botón de ingresar', () => {
    renderLogin();
    expect(screen.getByRole('button', { name: /ingresar/i })).toBeInTheDocument();
  });

  it('muestra enlace de recuperar contraseña', () => {
    renderLogin();
    expect(screen.getByText(/olvidaste tu contraseña/i)).toBeInTheDocument();
  });

  it('muestra error de validación si usuario está vacío', async () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: /ingresar/i }));
    await waitFor(() => {
      expect(screen.getByText('El usuario es requerido')).toBeInTheDocument();
    });
  });

  it('muestra error de validación si contraseña está vacía', async () => {
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText('usuario@unillanos.edu.co'), {
      target: { value: 'usuario@test.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /ingresar/i }));
    await waitFor(() => {
      expect(screen.getByText('La contraseña es requerida')).toBeInTheDocument();
    });
  });

  it('muestra texto institucional', () => {
    renderLogin();
    expect(screen.getByText(/Universidad de los Llanos/i)).toBeInTheDocument();
    expect(screen.getByText(/Gobernación del Meta/i)).toBeInTheDocument();
  });
});
