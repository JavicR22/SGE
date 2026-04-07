import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function PrivateRoute({ children, soloAdmin = false }) {
  const { accessToken, usuario } = useAuthStore();

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  if (soloAdmin && usuario?.rol !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
