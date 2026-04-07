import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { dashboardApi } from '../../api/dashboard';
import { useAuthStore } from '../../store/authStore';
import Spinner from '../../components/ui/Spinner';

const ROJO = '#C8102E';
const COLORES_PIE = ['#C8102E', '#E8354F', '#9B0E24', '#F87171', '#FECACA', '#B91C1C', '#DC2626'];

function TarjetaKPI({ label, valor, loading }) {
  return (
    <div className="card border-l-4 border-l-unillanos-rojo">
      {loading ? (
        <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
      ) : (
        <div className="text-3xl font-bold text-unillanos-rojo">{valor ?? '—'}</div>
      )}
      <div className="text-sm text-unillanos-gris mt-1">{label}</div>
    </div>
  );
}

function SeccionGrafica({ titulo, children, loading }) {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-unillanos-gris uppercase tracking-wide mb-4 border-b border-gray-100 pb-2">
        {titulo}
      </h3>
      {loading ? (
        <div className="flex justify-center items-center h-48">
          <Spinner />
        </div>
      ) : children}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-gray-200 rounded shadow px-3 py-2 text-sm">
        <p className="font-medium text-unillanos-gris">{label}</p>
        <p className="text-unillanos-rojo">{payload[0].value} emprendimiento(s)</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { usuario } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Bienvenida */}
      <div className="card">
        <h2 className="text-xl font-semibold text-unillanos-gris mb-1">
          Bienvenido, {usuario?.nombre}
        </h2>
        <p className="text-sm text-gray-500">
          Sistema de Gestión de Emprendedores · Universidad de los Llanos
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <TarjetaKPI label="Emprendedores" valor={stats?.totales?.emprendedores} loading={loading} />
        <TarjetaKPI label="Emprendimientos" valor={stats?.totales?.emprendimientos} loading={loading} />
        <TarjetaKPI label="Eventos" valor={stats?.totales?.eventos} loading={loading} />
      </div>

      {/* Gráficas principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emprendimientos por categoría */}
        <SeccionGrafica titulo="Emprendimientos por categoría" loading={loading}>
          {stats?.por_categoria?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.por_categoria} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
                <XAxis
                  dataKey="nombre"
                  tick={{ fontSize: 11, fill: '#333333' }}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 11, fill: '#888' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" fill={ROJO} radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-12">Sin datos de categorías.</p>
          )}
        </SeccionGrafica>

        {/* Emprendimientos por etapa */}
        <SeccionGrafica titulo="Emprendimientos por etapa" loading={loading}>
          {stats?.por_etapa?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats.por_etapa}
                  dataKey="total"
                  nameKey="nombre"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ nombre, percent }) =>
                    `${nombre} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {stats.por_etapa.map((_, i) => (
                    <Cell key={i} fill={COLORES_PIE[i % COLORES_PIE.length]} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(val) => <span className="text-xs text-gray-600">{val}</span>}
                />
                <Tooltip
                  formatter={(val, name) => [`${val} emprendimiento(s)`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-12">Sin datos de etapas.</p>
          )}
        </SeccionGrafica>
      </div>

      {/* Eventos por mes */}
      <SeccionGrafica titulo="Nuevos eventos (últimos 6 meses)" loading={loading}>
        {stats?.eventos_por_mes?.length > 0 ? (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stats.eventos_por_mes} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#333333' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#888' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip formatter={(val) => [`${val} evento(s)`, 'Total']} />
              <Bar dataKey="total" fill={ROJO} radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-gray-400 text-center py-8">Sin eventos en los últimos 6 meses.</p>
        )}
      </SeccionGrafica>

      {/* Eventos recientes */}
      <SeccionGrafica titulo="Eventos recientes" loading={loading}>
        {stats?.eventos_recientes?.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {stats.eventos_recientes.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-unillanos-gris">{ev.nombre}</p>
                  <p className="text-xs text-gray-400">{ev.lugar}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    {new Date(ev.fecha).toLocaleDateString('es-CO')}
                  </p>
                  <span className="badge-rojo">{ev.total_emprendimientos} emprendimiento(s)</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-8">No hay eventos registrados.</p>
        )}
      </SeccionGrafica>
    </div>
  );
}
