import { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { eventosApi } from '../../api/eventos';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import FormEvento from './FormEvento';
import VincularEmprendimientos from './VincularEmprendimientos';

function descargarBlob(blob, nombre) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ListaEventos() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [filtros, setFiltros] = useState({ search: '', fecha_desde: '', fecha_hasta: '', page: 1 });
  const [descargando, setDescargando] = useState(null);
  const [modal, setModal] = useState(null);
  const [modalVincular, setModalVincular] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [loadingEliminar, setLoadingEliminar] = useState(false);

  const cargar = async (f = filtros) => {
    setLoading(true);
    try {
      const params = { page: f.page };
      if (f.search) params.search = f.search;
      if (f.fecha_desde) params.fecha_desde = f.fecha_desde;
      if (f.fecha_hasta) params.fecha_hasta = f.fecha_hasta;
      const { data: res } = await eventosApi.listar(params);
      setData(res.results ?? res);
      if (res.count !== undefined)
        setPagination({ page: f.page, count: res.count, totalPages: Math.ceil(res.count / 20) });
    } catch { toast.error('Error al cargar eventos.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const updateFiltros = (nuevo) => {
    const f = { ...filtros, ...nuevo, page: 1 };
    setFiltros(f);
    cargar(f);
  };

  const handleReporte = async (id, tipo) => {
    setDescargando(`${id}-${tipo}`);
    try {
      const { data: blob } = tipo === 'excel'
        ? await eventosApi.reporteExcel(id)
        : await eventosApi.reportePdf(id);
      const ext = tipo === 'excel' ? 'xlsx' : 'pdf';
      descargarBlob(blob, `evento_${id}.${ext}`);
    } catch { toast.error('Error al generar el reporte.'); }
    finally { setDescargando(null); }
  };

  const handleEliminar = async () => {
    setLoadingEliminar(true);
    try {
      await eventosApi.eliminar(confirmar.id);
      toast.success('Evento eliminado.');
      setConfirmar(null);
      cargar();
    } catch { toast.error('Error al eliminar.'); }
    finally { setLoadingEliminar(false); }
  };

  const columns = useMemo(() => [
    { accessorKey: 'nombre', header: 'Nombre' },
    { accessorKey: 'fecha', header: 'Fecha' },
    { accessorKey: 'lugar', header: 'Lugar' },
    {
      accessorKey: 'total_emprendimientos',
      header: 'Emprendimientos',
      cell: ({ getValue }) => (
        <span className="badge-rojo">{getValue() ?? 0}</span>
      ),
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex gap-2 flex-wrap">
          <Button variant="ghost" size="sm" onClick={() => setModal({ mode: 'editar', data: row.original })}>
            Editar
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setModalVincular(row.original)}>
            Vincular
          </Button>
          <Button
            variant="ghost" size="sm"
            loading={descargando === `${row.original.id}-excel`}
            onClick={() => handleReporte(row.original.id, 'excel')}
          >
            Excel
          </Button>
          <Button
            variant="ghost" size="sm"
            loading={descargando === `${row.original.id}-pdf`}
            onClick={() => handleReporte(row.original.id, 'pdf')}
          >
            PDF
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmar(row.original)}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ], []);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-unillanos-gris">Eventos</h2>
          <p className="text-sm text-gray-500">{pagination?.count ?? 0} evento(s)</p>
        </div>
        <Button onClick={() => setModal({ mode: 'crear' })}>+ Nuevo evento</Button>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <input
          type="search"
          placeholder="Buscar por nombre o lugar..."
          className="input-base max-w-xs"
          onChange={(e) => updateFiltros({ search: e.target.value })}
        />
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Desde</label>
          <input
            type="date"
            className="input-base"
            onChange={(e) => updateFiltros({ fecha_desde: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Hasta</label>
          <input
            type="date"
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

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === 'editar' ? 'Editar evento' : 'Nuevo evento'}
      >
        <FormEvento
          inicial={modal?.data}
          onSuccess={() => { setModal(null); cargar(); }}
        />
      </Modal>

      <Modal
        open={Boolean(modalVincular)}
        onClose={() => setModalVincular(null)}
        title={`Vincular emprendimientos — ${modalVincular?.nombre}`}
      >
        <VincularEmprendimientos
          evento={modalVincular}
          onSuccess={() => { setModalVincular(null); cargar(); }}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmar)}
        onClose={() => setConfirmar(null)}
        onConfirm={handleEliminar}
        loading={loadingEliminar}
        title="Eliminar evento"
        message={`¿Eliminar el evento "${confirmar?.nombre}"?`}
      />
    </div>
  );
}
