import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const TITULOS = {
  '/dashboard':       'Dashboard',
  '/emprendedores':   'Emprendedores',
  '/emprendimientos': 'Emprendimientos',
  '/eventos':         'Eventos',
  '/usuarios':        'Gestión de Usuarios',
  '/auditoria':       'Bitácora de Auditoría',
};

export default function Header() {
  const location = useLocation();
  const { usuario } = useAuthStore();

  const titulo = Object.entries(TITULOS).find(([path]) =>
    location.pathname.startsWith(path),
  )?.[1] || 'SGE';

  return (
    <header className="bg-white border-b border-unillanos-grisMedio px-6 py-4 flex items-center justify-between flex-shrink-0">
      <h1 className="text-lg font-semibold text-unillanos-gris">{titulo}</h1>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="text-sm font-medium text-unillanos-gris">{usuario?.nombre}</div>
          <div className="text-xs text-gray-400 capitalize">{usuario?.rol}</div>
        </div>
        <div className="w-9 h-9 rounded-full bg-unillanos-rojo flex items-center justify-center text-white font-bold text-sm">
          {usuario?.nombre?.charAt(0).toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
