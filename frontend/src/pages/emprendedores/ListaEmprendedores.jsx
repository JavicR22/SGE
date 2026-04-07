import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { emprendedoresApi } from '../../api/emprendedores';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/shared/ConfirmDialog';

const schema = yup.object({
  nombre:    yup.string().required('El nombre es requerido').max(200),
  documento: yup.string().required('El documento es requerido').max(20),
  email:     yup.string().email('Email inválido').required('El email es requerido'),
  telefono:  yup.string().required('El teléfono es requerido').max(20),
});

function FormEmprendedor({ onSuccess, inicial }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: inicial,
  });

  const onSubmit = async (data) => {
    try {
      if (inicial?.id) {
        await emprendedoresApi.actualizar(inicial.id, data);
        toast.success('Emprendedor actualizado.');
      } else {
        await emprendedoresApi.crear(data);
        toast.success('Emprendedor registrado.');
      }
      onSuccess?.();
    } catch (err) {
      const errores = err.response?.data;
      if (errores && typeof errores === 'object') {
        Object.entries(errores).forEach(([campo, msgs]) =>
          toast.error(`${campo}: ${Array.isArray(msgs) ? msgs[0] : msgs}`)
        );
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input label="Nombre completo" error={errors.nombre?.message} {...register('nombre')} />
      <Input label="Documento" error={errors.documento?.message} {...register('documento')} />
      <Input label="Correo electrónico" type="email" error={errors.email?.message} {...register('email')} />
      <Input label="Teléfono" error={errors.telefono?.message} {...register('telefono')} />
      <div className="flex justify-end pt-2">
        <Button type="submit" loading={isSubmitting}>
          {inicial?.id ? 'Actualizar' : 'Registrar'}
        </Button>
      </div>
    </form>
  );
}

export default function ListaEmprendedores() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [modal, setModal] = useState(null); // null | { mode: 'crear' | 'editar', data? }
  const [confirmar, setConfirmar] = useState(null);
  const [loadingEliminar, setLoadingEliminar] = useState(false);

  const cargar = async (p = page, s = search) => {
    setLoading(true);
    try {
      const { data: res } = await emprendedoresApi.listar({ page: p, search: s });
      setData(res.results ?? res);
      if (res.count !== undefined) {
        setPagination({ page: p, count: res.count, totalPages: Math.ceil(res.count / 20) });
      }
    } catch { toast.error('Error al cargar emprendedores.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
    cargar(1, e.target.value);
  };

  const handleEliminar = async () => {
    setLoadingEliminar(true);
    try {
      await emprendedoresApi.eliminar(confirmar.id);
      toast.success('Emprendedor eliminado.');
      setConfirmar(null);
      cargar();
    } catch { toast.error('Error al eliminar.'); }
    finally { setLoadingEliminar(false); }
  };

  const columns = useMemo(() => [
    { accessorKey: 'nombre', header: 'Nombre' },
    { accessorKey: 'documento', header: 'Documento' },
    { accessorKey: 'email', header: 'Correo' },
    { accessorKey: 'telefono', header: 'Teléfono' },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setModal({ mode: 'editar', data: row.original })}>
            Editar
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
          <h2 className="text-lg font-semibold text-unillanos-gris">Emprendedores</h2>
          <p className="text-sm text-gray-500">{pagination?.count ?? 0} registro(s)</p>
        </div>
        <Button onClick={() => setModal({ mode: 'crear' })}>+ Nuevo emprendedor</Button>
      </div>

      <input
        type="search"
        placeholder="Buscar por nombre, documento o correo..."
        value={search}
        onChange={handleSearch}
        className="input-base max-w-sm"
      />

      <Table
        data={data}
        columns={columns}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => { setPage(p); cargar(p); }}
      />

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === 'editar' ? 'Editar emprendedor' : 'Nuevo emprendedor'}
      >
        <FormEmprendedor
          inicial={modal?.data}
          onSuccess={() => { setModal(null); cargar(); }}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmar)}
        onClose={() => setConfirmar(null)}
        onConfirm={handleEliminar}
        loading={loadingEliminar}
        title="Eliminar emprendedor"
        message={`¿Eliminar a ${confirmar?.nombre}? Esta acción no se puede deshacer.`}
      />
    </div>
  );
}
