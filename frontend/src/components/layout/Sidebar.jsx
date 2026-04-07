import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';

const MENU = [
  { to: '/dashboard',       label: 'Dashboard',        icon: '📊' },
  { to: '/emprendedores',   label: 'Emprendedores',    icon: '👤' },
  { to: '/emprendimientos', label: 'Emprendimientos',  icon: '🚀' },
  { to: '/eventos',         label: 'Eventos',          icon: '📅' },
  { to: '/auditoria',       label: 'Bitácora',         icon: '📋', soloAdmin: true },
  { to: '/usuarios',        label: 'Usuarios',         icon: '⚙️',  soloAdmin: true },
];

export default function Sidebar() {
  const { usuario } = useAuthStore();
  const { handleLogout } = useAuth();

  return (
    <aside className="w-64 min-h-screen bg-unillanos-rojo text-white flex flex-col flex-shrink-0">
      {/* Logo / Marca */}
      <div className="p-6 border-b border-red-700">
        <div className="text-xs text-red-200 uppercase tracking-widest font-medium">
          Universidad de los Llanos
        </div>
        <div className="font-bold text-xl leading-tight mt-1">SGE</div>
        <div className="text-xs text-red-200 leading-tight">
          Sistema de Gestión de Emprendedores
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {MENU
          .filter((item) => !item.soloAdmin || usuario?.rol === 'admin')
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                  isActive
                    ? 'bg-unillanos-rojoOscuro font-semibold border-r-4 border-white'
                    : 'hover:bg-red-700/50'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
      </nav>

      {/* Usuario + Logout */}
      <div className="p-4 border-t border-red-700">
        <div className="text-sm font-medium truncate">{usuario?.nombre || 'Usuario'}</div>
        <div className="text-xs text-red-200 mb-2 capitalize">{usuario?.rol}</div>
        <button
          onClick={handleLogout}
          className="text-xs text-red-200 hover:text-white underline transition-colors"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
