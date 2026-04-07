import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { usuariosApi } from '../../api/usuarios';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import Spinner from '../../components/ui/Spinner';

const schemaCrear = yup.object({
  username:         yup.string().required('El usuario es requerido'),
  email:            yup.string().email('Email inválido').required('El email es requerido'),
  first_name:       yup.string().required('El nombre es requerido'),
  last_name:        yup.string().required('El apellido es requerido'),
  rol:              yup.string().oneOf(['admin', 'actor']).required('El rol es requerido'),
  telefono:         yup.string(),
  password:         yup.string().min(8, 'Mínimo 8 caracteres').required('La contraseña es requerida'),
  password_confirm: yup.string()
    .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
    .required('Confirma la contraseña'),
});

const schemaEditar = yup.object({
  email:      yup.string().email('Email inválido').required('El email es requerido'),
  first_name: yup.string().required('El nombre es requerido'),
  last_name:  yup.string().required('El apellido es requerido'),
  rol:        yup.string().oneOf(['admin', 'actor']).required('El rol es requerido'),
  telefono:   yup.string(),
});

function FormUsuario({ onSuccess, inicial }) {
  const esEdicion = Boolean(inicial);
  const schema = esEdicion ? schemaEditar : schemaCrear;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema), defaultValues: inicial });

  const onSubmit = async (data) => {
    try {
      if (esEdicion) {
        await usuariosApi.actualizar(inicial.id, data);
        toast.success('Usuario actualizado correctamente.');
      } else {
        await usuariosApi.crear(data);
        toast.success('Usuario creado correctamente.');
      }
      onSuccess?.();
    } catch (err) {
      const errores = err.response?.data;
      if (errores && typeof errores === 'object') {
        Object.entries(errores).forEach(([campo, msgs]) => {
          toast.error(`${campo}: ${Array.isArray(msgs) ? msgs[0] : msgs}`);
        });
      } else {
        toast.error('Error al guardar el usuario.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Nombre" error={errors.first_name?.message} {...register('first_name')} />
        <Input label="Apellido" error={errors.last_name?.message} {...register('last_name')} />
      </div>
      <Input label="Usuario" error={errors.username?.message} {...register('username')} disabled={esEdicion} />
      <Input label="Correo electrónico" type="email" error={errors.email?.message} {...register('email')} />
      <Input label="Teléfono" error={errors.telefono?.message} {...register('telefono')} />

      <div>
        <label className="label-base">Rol</label>
        <select
          className={`input-base ${errors.rol ? 'border-unillanos-rojo' : ''}`}
          {...register('rol')}
        >
          <option value="">Selecciona un rol</option>
          <option value="actor">Actor</option>
          <option value="admin">Administrador</option>
        </select>
        {errors.rol && <p className="error-msg">{errors.rol.message}</p>}
      </div>

      {!esEdicion && (
        <>
          <Input label="Contraseña" type="password" error={errors.password?.message} {...register('password')} />
          <Input label="Confirmar contraseña" type="password" error={errors.password_confirm?.message} {...register('password_confirm')} />
        </>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>
          {esEdicion ? 'Actualizar' : 'Crear usuario'}
        </Button>
      </div>
    </form>
  );
}

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalCrear, setModalCrear] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [confirmar, setConfirmar] = useState(null); // { id, nombre, accion }
  const [loadingAccion, setLoadingAccion] = useState(false);

  const cargarUsuarios = async () => {
    try {
      const { data } = await usuariosApi.listar();
      setUsuarios(data.results ?? data);
    } catch {
      toast.error('Error al cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargarUsuarios(); }, []);

  const handleToggleActivo = async () => {
    if (!confirmar) return;
    setLoadingAccion(true);
    try {
      if (confirmar.accion === 'desactivar') {
        await usuariosApi.desactivar(confirmar.id);
        toast.success('Usuario desactivado.');
      } else {
        await usuariosApi.activar(confirmar.id);
        toast.success('Usuario activado.');
      }
      setConfirmar(null);
      cargarUsuarios();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al cambiar el estado.');
    } finally {
      setLoadingAccion(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-unillanos-gris">Usuarios del sistema</h2>
          <p className="text-sm text-gray-500">{usuarios.length} usuario(s) registrado(s)</p>
        </div>
        <Button onClick={() => setModalCrear(true)}>+ Nuevo usuario</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-unillanos-rojo text-white">
              <tr>
                {['Nombre', 'Usuario', 'Correo', 'Rol', 'Estado', 'Acciones'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u, i) => (
                <tr key={u.id} className={i % 2 === 0 ? 'bg-white' : 'bg-unillanos-grisClaro'}>
                  <td className="px-4 py-3 font-medium">{u.nombre_completo}</td>
                  <td className="px-4 py-3 text-gray-500">{u.username}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={u.rol === 'admin' ? 'badge-rojo' : 'badge-gris'}>
                      {u.rol === 'admin' ? 'Administrador' : 'Actor'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={u.activo ? 'badge-verde' : 'badge-gris'}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setUsuarioEditar(u)}
                      >
                        Editar
                      </Button>
                      <Button
                        variant={u.activo ? 'danger' : 'secondary'}
                        size="sm"
                        onClick={() => setConfirmar({
                          id: u.id,
                          nombre: u.nombre_completo,
                          accion: u.activo ? 'desactivar' : 'activar',
                        })}
                      >
                        {u.activo ? 'Desactivar' : 'Activar'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal crear */}
      <Modal open={modalCrear} onClose={() => setModalCrear(false)} title="Nuevo usuario">
        <FormUsuario
          onSuccess={() => { setModalCrear(false); cargarUsuarios(); }}
        />
      </Modal>

      {/* Modal editar */}
      <Modal
        open={Boolean(usuarioEditar)}
        onClose={() => setUsuarioEditar(null)}
        title="Editar usuario"
      >
        <FormUsuario
          inicial={usuarioEditar}
          onSuccess={() => { setUsuarioEditar(null); cargarUsuarios(); }}
        />
      </Modal>

      {/* Confirm desactivar/activar */}
      <ConfirmDialog
        open={Boolean(confirmar)}
        onClose={() => setConfirmar(null)}
        onConfirm={handleToggleActivo}
        loading={loadingAccion}
        title={confirmar?.accion === 'desactivar' ? 'Desactivar usuario' : 'Activar usuario'}
        message={`¿Estás seguro de que deseas ${confirmar?.accion} a ${confirmar?.nombre}?`}
      />
    </div>
  );
}
