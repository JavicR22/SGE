import { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { auditoriaApi } from '../../api/auditoria';
import Table from '../../components/ui/Table';

const ACCIONES = [
  { value: '', label: 'Todas las acciones' },
  { value: 'CREAR', label: 'Crear' },
  { value: 'EDITAR', label: 'Editar' },
  { value: 'ELIMINAR', label: 'Eliminar' },
];

const BADGE_ACCION = {
  CREAR: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800',
  EDITAR: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800',
  ELIMINAR: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700',
};

export default function Auditoria() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [filtros, setFiltros] = useState({
    search: '', accion: '', fecha_desde: '', fecha_hasta: '', page: 1,
  });

  const cargar = async (f = filtros) => {
    setLoading(true);
    try {
      const params = { page: f.page };
      if (f.search) params.search = f.search;
      if (f.accion) params.accion = f.accion;
      if (f.fecha_desde) params.fecha_desde = f.fecha_desde;
      if (f.fecha_hasta) params.fecha_hasta = f.fecha_hasta;
      const { data: res } = await auditoriaApi.listar(params);
      setData(res.results ?? res);
      if (res.count !== undefined)
        setPagination({ page: f.page, count: res.count, totalPages: Math.ceil(res.count / 20) });
    } catch { toast.error('Error al cargar la bitácora.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const updateFiltros = (nuevo) => {
    const f = { ...filtros, ...nuevo, page: 1 };
    setFiltros(f);
    cargar(f);
  };

  const columns = useMemo(() => [
    {
      accessorKey: 'fecha',
      header: 'Fecha',
      cell: ({ getValue }) => {
        const d = new Date(getValue());
        return (
          <span className="text-xs text-gray-600 whitespace-nowrap">
            {d.toLocaleDateString('es-CO')} {d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
          </span>
        );
      },
    },
    {
      accessorKey: 'accion',
      header: 'Acción',
      cell: ({ getValue }) => (
        <span className={BADGE_ACCION[getValue()] ?? 'text-xs text-gray-600'}>
          {getValue()}
        </span>
      ),
    },
    { accessorKey: 'entidad', header: 'Entidad' },
    {
      accessorKey: 'entidad_id',
      header: 'ID',
      cell: ({ getValue }) => <span className="text-xs text-gray-500">#{getValue()}</span>,
    },
    { accessorKey: 'usuario_nombre', header: 'Usuario' },
    {
      accessorKey: 'descripcion',
      header: 'Descripción',
      cell: ({ getValue }) => (
        <span className="text-xs text-gray-600 line-clamp-2">{getValue() || '—'}</span>
      ),
    },
  ], []);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-unillanos-gris">Bitácora de Auditoría</h2>
          <p className="text-sm text-gray-500">{pagination?.count ?? 0} registro(s)</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-3 flex-wrap items-center">
        <input
          type="search"
          placeholder="Buscar por entidad, descripción, usuario..."
          className="input-base max-w-xs"
          onChange={(e) => updateFiltros({ search: e.target.value })}
        />
        <select
          className="input-base max-w-[160px]"
          onChange={(e) => updateFiltros({ accion: e.target.value })}
        >
          {ACCIONES.map((a) => (
            <option key={a.value} value={a.value}>{a.label}</option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Desde</label>
          <input
            type="datetime-local"
            className="input-base"
            onChange={(e) => updateFiltros({ fecha_desde: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Hasta</label>
          <input
            type="datetime-local"
            className="input-base"
            onChange={(e) => updateFiltros({ fecha_hasta: e.target.value })}
          />
        </div>
      </div>

      <Table
        data={data}
        columns={columns}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => { const f = { ...filtros, page: p }; setFiltros(f); cargar(f); }}
      />
    </div>
  );
}
