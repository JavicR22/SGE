import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/auth';

export function useAuth() {
  const navigate = useNavigate();
  const { login, logout, refreshToken, usuario, accessToken, isAdmin } = useAuthStore();

  const handleLogin = async (credentials) => {
    const { data } = await authApi.login(credentials);
    login(data);
    navigate('/dashboard');
  };

  const handleLogout = async () => {
    try {
      await authApi.logout(refreshToken);
    } catch {
      // Continuar con logout local aunque falle el servidor
    } finally {
      logout();
      navigate('/login');
    }
  };

  return {
    usuario,
    accessToken,
    isAdmin: isAdmin(),
    handleLogin,
    handleLogout,
  };
}
