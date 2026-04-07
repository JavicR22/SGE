# SKILL: Frontend React – SGE

> Skill para Claude Code. Leelo completo antes de generar cualquier código frontend.

---

## Setup Inicial

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install

# Dependencias principales
npm install axios react-router-dom zustand react-hook-form yup @hookform/resolvers
npm install @tanstack/react-table recharts react-hot-toast
npm install -D tailwindcss postcss autoprefixer

# Componentes UI
npm install @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-toast

# Inicializar Tailwind
npx tailwindcss init -p
```

---

## Tema Unillanos en Tailwind

```js
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        unillanos: {
          rojo:       '#C8102E',  // Color principal institucional
          rojoOscuro: '#9B0E24',  // Hover, estados activos
          rojoClaro:  '#E8354F',  // Bordes, acentos
          gris:       '#333333',  // Texto principal (80% negro)
          grisClaro:  '#F5F5F5',  // Fondos de sección
          grisMedio:  '#E0E0E0',  // Bordes, separadores
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    }
  }
}
```

```css
/* src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-unillanos-grisClaro text-unillanos-gris font-sans;
  }
}

@layer components {
  .btn-primary {
    @apply bg-unillanos-rojo hover:bg-unillanos-rojoOscuro text-white font-semibold px-4 py-2 rounded-lg transition-colors;
  }
  .btn-secondary {
    @apply bg-white hover:bg-unillanos-grisClaro text-unillanos-rojo border border-unillanos-rojo font-semibold px-4 py-2 rounded-lg transition-colors;
  }
  .card {
    @apply bg-white rounded-xl shadow-sm border border-unillanos-grisMedio p-6;
  }
  .badge-rojo {
    @apply bg-red-100 text-unillanos-rojo text-xs font-semibold px-2 py-1 rounded-full;
  }
}
```

---

## Estructura de Carpetas Frontend

```
src/
├── api/
│   ├── axios.js          # Instancia Axios con interceptores JWT
│   ├── auth.js           # Endpoints de autenticación
│   ├── emprendedores.js
│   ├── emprendimientos.js
│   ├── eventos.js
│   └── dashboard.js
├── components/
│   ├── layout/
│   │   ├── Sidebar.jsx       # Sidebar con colores Unillanos
│   │   ├── Header.jsx        # Header con logo Unillanos
│   │   └── PrivateLayout.jsx
│   ├── ui/
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   ├── Table.jsx         # TanStack Table wrapper
│   │   ├── Badge.jsx
│   │   ├── Card.jsx
│   │   └── Spinner.jsx
│   └── shared/
│       ├── ConfirmDialog.jsx
│       └── ErrorMessage.jsx
├── pages/
│   ├── auth/
│   │   ├── Login.jsx
│   │   └── RecuperarContrasena.jsx
│   ├── dashboard/
│   │   └── Dashboard.jsx
│   ├── emprendedores/
│   │   ├── ListaEmprendedores.jsx
│   │   └── FormEmprendedor.jsx
│   ├── emprendimientos/
│   │   ├── ListaEmprendimientos.jsx
│   │   ├── FormEmprendimiento.jsx
│   │   └── HojaVida.jsx
│   ├── eventos/
│   │   ├── ListaEventos.jsx
│   │   ├── FormEvento.jsx
│   │   └── VincularEmprendimientos.jsx
│   ├── usuarios/
│   │   └── GestionUsuarios.jsx
│   └── auditoria/
│       └── Bitacora.jsx
├── store/
│   ├── authStore.js      # Zustand: usuario, token, logout
│   └── uiStore.js        # Zustand: loading, notificaciones
├── hooks/
│   ├── useAuth.js
│   └── usePaginacion.js
└── utils/
    ├── formatters.js     # Fechas, monedas, etc.
    └── validators.js     # Reglas Yup reutilizables
```

---

## Axios con Interceptores JWT

```js
// src/api/axios.js
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Añadir token a cada request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Refresh automático si token expirado (401)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/auth/token/refresh/`, { refresh: refreshToken });
        useAuthStore.getState().setTokens(data.access, refreshToken);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## Auth Store con Zustand

```js
// src/store/authStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(persist(
  (set) => ({
    accessToken: null,
    refreshToken: null,
    usuario: null,
    setTokens: (access, refresh) => set({ accessToken: access, refreshToken: refresh }),
    setUsuario: (usuario) => set({ usuario }),
    logout: () => set({ accessToken: null, refreshToken: null, usuario: null }),
  }),
  { name: 'sge-auth' }
));
```

---

## Ruta Privada

```jsx
// src/components/layout/PrivateRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function PrivateRoute({ children, soloAdmin = false }) {
  const { accessToken, usuario } = useAuthStore();
  if (!accessToken) return <Navigate to="/login" replace />;
  if (soloAdmin && usuario?.rol !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}
```

---

## Componente Sidebar con colores Unillanos

```jsx
// src/components/layout/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const MENU = [
  { to: '/dashboard',        label: 'Dashboard',        icon: '📊' },
  { to: '/emprendedores',    label: 'Emprendedores',    icon: '👤' },
  { to: '/emprendimientos',  label: 'Emprendimientos',  icon: '🚀' },
  { to: '/eventos',          label: 'Eventos',          icon: '📅' },
  { to: '/auditoria',        label: 'Bitácora',         icon: '📋', soloAdmin: true },
  { to: '/usuarios',         label: 'Usuarios',         icon: '⚙️',  soloAdmin: true },
];

export default function Sidebar() {
  const { usuario, logout } = useAuthStore();

  return (
    <aside className="w-64 min-h-screen bg-unillanos-rojo text-white flex flex-col">
      {/* Logo / Marca */}
      <div className="p-6 border-b border-red-700">
        <div className="text-xs text-red-200 uppercase tracking-widest">Unillanos</div>
        <div className="font-bold text-lg leading-tight mt-1">SGE</div>
        <div className="text-xs text-red-200">Gestión de Emprendedores</div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 py-4">
        {MENU.filter(item => !item.soloAdmin || usuario?.rol === 'admin').map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-6 py-3 text-sm transition-colors
               ${isActive
                 ? 'bg-unillanos-rojoOscuro font-semibold border-r-4 border-white'
                 : 'hover:bg-red-700/50'
               }`
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Usuario + Logout */}
      <div className="p-4 border-t border-red-700">
        <div className="text-xs text-red-200 mb-2">{usuario?.nombre || 'Usuario'}</div>
        <button onClick={logout} className="text-xs text-red-200 hover:text-white underline">
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
```

---

## Formulario con React Hook Form + Yup

```jsx
// Ejemplo: FormEmprendedor.jsx
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const schema = yup.object({
  nombre:    yup.string().required('El nombre es requerido').max(200),
  documento: yup.string().required('El documento es requerido'),
  email:     yup.email('Email inválido').required('El email es requerido'),
  telefono:  yup.string().required('El teléfono es requerido'),
});

export default function FormEmprendedor({ onSuccess, inicial }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: inicial,
  });

  const onSubmit = async (data) => {
    try {
      if (inicial?.id) {
        await api.put(`/emprendedores/${inicial.id}/`, data);
        toast.success('Emprendedor actualizado correctamente');
      } else {
        await api.post('/emprendedores/', data);
        toast.success('Emprendedor registrado correctamente');
      }
      onSuccess?.();
    } catch (err) {
      // Mostrar errores por campo del backend
      const errores = err.response?.data;
      if (errores) {
        Object.entries(errores).forEach(([campo, msgs]) => {
          toast.error(`${campo}: ${Array.isArray(msgs) ? msgs[0] : msgs}`);
        });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-unillanos-gris mb-1">Nombre</label>
        <input {...register('nombre')} className="w-full border border-unillanos-grisMedio rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-unillanos-rojo" />
        {errors.nombre && <p className="text-unillanos-rojo text-xs mt-1">{errors.nombre.message}</p>}
      </div>
      {/* ... más campos */}
      <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? 'Guardando...' : 'Guardar'}
      </button>
    </form>
  );
}
```

---

## Tabla Paginada con TanStack Table

```jsx
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';

export default function TablaEmprendimientos({ data, columns, pagination, onPageChange }) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div className="card overflow-hidden p-0">
      <table className="w-full text-sm">
        <thead className="bg-unillanos-rojo text-white">
          {table.getHeaderGroups().map(hg => (
            <tr key={hg.id}>
              {hg.headers.map(h => (
                <th key={h.id} className="px-4 py-3 text-left font-semibold">
                  {flexRender(h.column.columnDef.header, h.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row, i) => (
            <tr key={row.id} className={i % 2 === 0 ? 'bg-white' : 'bg-unillanos-grisClaro'}>
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} className="px-4 py-3 text-unillanos-gris">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Paginación */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-unillanos-grisMedio">
        <span className="text-xs text-gray-500">
          Página {pagination.page} de {pagination.totalPages}
        </span>
        <div className="flex gap-2">
          <button onClick={() => onPageChange(pagination.page - 1)} disabled={pagination.page === 1} className="btn-secondary text-xs py-1 px-3">Anterior</button>
          <button onClick={() => onPageChange(pagination.page + 1)} disabled={pagination.page === pagination.totalPages} className="btn-secondary text-xs py-1 px-3">Siguiente</button>
        </div>
      </div>
    </div>
  );
}
```

---

## Dashboard con Recharts

```jsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useEffect, useState } from 'react';
import api from '../../api/axios';

const ROJO = '#C8102E';
const ROJO_OSCURO = '#9B0E24';
const GRIS = '#333333';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/stats/').then(r => setStats(r.data));
  }, []);

  if (!stats) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-2 border-unillanos-rojo border-t-transparent" /></div>;

  return (
    <div className="p-6 space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Emprendedores', value: stats.total_emprendedores, icon: '👤' },
          { label: 'Emprendimientos', value: stats.total_emprendimientos, icon: '🚀' },
          { label: 'Eventos', value: stats.total_eventos, icon: '📅' },
        ].map(kpi => (
          <div key={kpi.label} className="card border-l-4 border-l-unillanos-rojo">
            <div className="text-3xl font-bold text-unillanos-rojo">{kpi.value}</div>
            <div className="text-sm text-unillanos-gris mt-1">{kpi.icon} {kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Gráficas */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold text-unillanos-gris mb-4">Por Categoría</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.por_categoria}>
              <XAxis dataKey="categoria__nombre" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill={ROJO} radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-semibold text-unillanos-gris mb-4">Por Etapa</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.por_etapa} dataKey="total" nameKey="etapa__nombre" cx="50%" cy="50%" outerRadius={80} label>
                {stats.por_etapa.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? ROJO : i === 1 ? ROJO_OSCURO : GRIS} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
```

---

## Descarga de Archivos (Excel / PDF)

```js
// src/utils/descargas.js
import api from '../api/axios';

export async function descargarReporte(eventoId, tipo = 'excel') {
  const url = `/eventos/${eventoId}/reporte/${tipo}/`;
  const response = await api.get(url, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `evento_${eventoId}_asistentes.${tipo === 'excel' ? 'xlsx' : 'pdf'}`;
  link.click();
  window.URL.revokeObjectURL(blobUrl);
}
```

---

## Checklist Frontend por Sprint

### Sprint 1
- [ ] Tailwind configurado con tema Unillanos (rojo #C8102E, gris #333333)
- [ ] Pantalla Login con formulario React Hook Form
- [ ] Axios con interceptor JWT + refresh automático
- [ ] Zustand authStore con persist
- [ ] PrivateRoute funcionando
- [ ] Sidebar con colores Unillanos y navegación

### Sprint 2
- [ ] Módulo Emprendedores: lista + formulario CRUD
- [ ] Módulo Emprendimientos: formulario con upload de logo y preview
- [ ] Módulo Eventos: lista + formulario CRUD
- [ ] Modal de vinculación de Emprendimientos a Evento (checkbox múltiple)

### Sprint 3
- [ ] Barra de búsqueda y filtro de categoría en tabla Emprendimientos
- [ ] Tabla interactiva Eventos con paginación
- [ ] Vista Hoja de Vida: header con logo, badge de etapa, timeline de eventos

### Sprint 4
- [ ] Dashboard con 3 KPI cards + 2 gráficas Recharts
- [ ] Botones descarga Excel/PDF en vista de Evento
- [ ] Vista Bitácora paginada con tabla
- [ ] Pruebas Vitest + RTL para componentes críticos
