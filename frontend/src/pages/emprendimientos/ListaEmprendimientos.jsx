import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { emprendimientosApi } from '../../api/emprendimientos';
import { catalogosApi } from '../../api/catalogos';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import FormEmprendimiento from './FormEmprendimiento';

export default function ListaEmprendimientos() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categorias, setCategorias] = useState([]);
  const [etapas, setEtapas] = useState([]);
  const [filtros, setFiltros] = useState({ search: '', categoria: '', etapa: '', page: 1 });
  const [pagination, setPagination] = useState(null);
  const [modal, setModal] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [loadingEliminar, setLoadingEliminar] = useState(false);

  const cargar = async (f = filtros) => {
    setLoading(true);
    try {
      const params = { page: f.page };
      if (f.search) params.search = f.search;
      if (f.categoria) params.categoria = f.categoria;
      if (f.etapa) params.etapa = f.etapa;
      const { data: res } = await emprendimientosApi.listar(params);
      setData(res.results ?? res);
      if (res.count !== undefined)
        setPagination({ page: f.page, count: res.count, totalPages: Math.ceil(res.count / 20) });
    } catch { toast.error('Error al cargar emprendimientos.'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    cargar();
    catalogosApi.categorias().then(({ data }) => setCategorias(data));
    catalogosApi.etapas().then(({ data }) => setEtapas(data));
  }, []);

  const updateFiltros = (nuevo) => {
    const f = { ...filtros, ...nuevo, page: 1 };
    setFiltros(f);
    cargar(f);
  };

  const handleEliminar = async () => {
    setLoadingEliminar(true);
    try {
      await emprendimientosApi.eliminar(confirmar.id);
      toast.success('Emprendimiento eliminado.');
      setConfirmar(null);
      cargar();
    } catch { toast.error('Error al eliminar.'); }
    finally { setLoadingEliminar(false); }
  };

  const columns = useMemo(() => [
    {
      id: 'logo',
      header: 'Logo',
      cell: ({ row }) => row.original.logo
        ? <img src={row.original.logo} alt="logo" className="w-10 h-10 rounded object-cover" />
        : <div className="w-10 h-10 rounded bg-unillanos-grisClaro flex items-center justify-center text-gray-400 text-xs">N/A</div>,
    },
    { accessorKey: 'nombre', header: 'Nombre' },
    { accessorKey: 'emprendedor_nombre', header: 'Emprendedor' },
    { accessorKey: 'categoria_nombre', header: 'Categoría' },
    { accessorKey: 'etapa_nombre', header: 'Etapa' },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex gap-2 flex-wrap">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/emprendimientos/${row.original.id}/hoja-vida`)}>
            Ver
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setModal({ mode: 'editar', data: row.original })}>
            Editar
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmar(row.original)}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ], [navigate]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-unillanos-gris">Emprendimientos</h2>
          <p className="text-sm text-gray-500">{pagination?.count ?? 0} registro(s)</p>
        </div>
        <Button onClick={() => setModal({ mode: 'crear' })}>+ Nuevo emprendimiento</Button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input
          type="search"
          placeholder="Buscar por nombre, emprendedor..."
          className="input-base max-w-xs"
          onChange={(e) => updateFiltros({ search: e.target.value })}
        />
        <select
          className="input-base max-w-xs"
          onChange={(e) => updateFiltros({ categoria: e.target.value })}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <select
          className="input-base max-w-xs"
          onChange={(e) => updateFiltros({ etapa: e.target.value })}
        >
          <option value="">Todas las etapas</option>
          {etapas.map((e) => (
            <option key={e.id} value={e.id}>{e.nombre}</option>
          ))}
        </select>
      </div>

      <Table
        data={data}
        columns={columns}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => { const f = { ...filtros, page: p }; setFiltros(f); cargar(f); }}
      />

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === 'editar' ? 'Editar emprendimiento' : 'Nuevo emprendimiento'}
      >
        <FormEmprendimiento
          inicial={modal?.data}
          onSuccess={() => { setModal(null); cargar(); }}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmar)}
        onClose={() => setConfirmar(null)}
        onConfirm={handleEliminar}
        loading={loadingEliminar}
        title="Eliminar emprendimiento"
        message={`¿Eliminar "${confirmar?.nombre}"? Esta acción no se puede deshacer.`}
      />
    </div>
  );
}
