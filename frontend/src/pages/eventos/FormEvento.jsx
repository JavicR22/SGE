import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { eventosApi } from '../../api/eventos';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = yup.object({
  nombre:      yup.string().required('El nombre es requerido').max(200),
  fecha:       yup.string().required('La fecha es requerida'),
  lugar:       yup.string().required('El lugar es requerido').max(200),
  descripcion: yup.string(),
});

export default function FormEvento({ onSuccess, inicial }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: inicial,
  });

  const onSubmit = async (data) => {
    try {
      if (inicial?.id) {
        await eventosApi.actualizar(inicial.id, data);
        toast.success('Evento actualizado.');
      } else {
        await eventosApi.crear(data);
        toast.success('Evento creado.');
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
      <Input label="Nombre del evento" error={errors.nombre?.message} {...register('nombre')} />
      <Input label="Fecha" type="date" error={errors.fecha?.message} {...register('fecha')} />
      <Input label="Lugar" error={errors.lugar?.message} {...register('lugar')} />
      <div>
        <label className="label-base">Descripción</label>
        <textarea className="input-base h-20 resize-none" {...register('descripcion')} />
      </div>
      <div className="flex justify-end pt-2">
        <Button type="submit" loading={isSubmitting}>
          {inicial?.id ? 'Actualizar' : 'Crear evento'}
        </Button>
      </div>
    </form>
  );
}
