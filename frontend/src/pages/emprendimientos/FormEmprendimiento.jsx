import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { emprendimientosApi } from '../../api/emprendimientos';
import { catalogosApi } from '../../api/catalogos';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';

const schema = yup.object({
  nombre:       yup.string().required('El nombre es requerido').max(200),
  descripcion:  yup.string().required('La descripción es requerida'),
  emprendedor:  yup.number().required('El emprendedor es requerido'),
  categoria:    yup.number().nullable(),
  etapa:        yup.number().nullable(),
});

export default function FormEmprendimiento({ onSuccess, inicial }) {
  const [categorias, setCategorias] = useState([]);
  const [etapas, setEtapas] = useState([]);
  const [emprendedores, setEmprendedores] = useState([]);
  const [logoPreview, setLogoPreview] = useState(inicial?.logo || null);
  const [loadingCatalogos, setLoadingCatalogos] = useState(true);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      nombre:      inicial?.nombre || '',
      descripcion: inicial?.descripcion || '',
      emprendedor: inicial?.emprendedor || '',
      categoria:   inicial?.categoria || '',
      etapa:       inicial?.etapa || '',
    },
  });

  useEffect(() => {
    Promise.all([
      catalogosApi.categorias(),
      catalogosApi.etapas(),
      catalogosApi.emprendedoresTodos(),
    ]).then(([cats, etas, emps]) => {
      setCategorias(cats.data);
      setEtapas(etas.data);
      setEmprendedores(emps.data.results ?? emps.data);
    }).finally(() => setLoadingCatalogos(false));
  }, []);

  const onSubmit = async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) formData.append(k, v);
    });

    const logoInput = document.getElementById('logo-input');
    if (logoInput?.files[0]) formData.append('logo', logoInput.files[0]);

    try {
      if (inicial?.id) {
        await emprendimientosApi.actualizar(inicial.id, formData);
        toast.success('Emprendimiento actualizado.');
      } else {
        await emprendimientosApi.crear(formData);
        toast.success('Emprendimiento registrado.');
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

  if (loadingCatalogos) return <div className="flex justify-center py-8"><Spinner /></div>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input label="Nombre" error={errors.nombre?.message} {...register('nombre')} />

      <div>
        <label className="label-base">Descripción</label>
        <textarea
          className={`input-base h-24 resize-none ${errors.descripcion ? 'border-unillanos-rojo' : ''}`}
          {...register('descripcion')}
        />
        {errors.descripcion && <p className="error-msg">{errors.descripcion.message}</p>}
      </div>

      <div>
        <label className="label-base">Emprendedor</label>
        <select className={`input-base ${errors.emprendedor ? 'border-unillanos-rojo' : ''}`} {...register('emprendedor')}>
          <option value="">Selecciona un emprendedor</option>
          {emprendedores.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
        {errors.emprendedor && <p className="error-msg">{errors.emprendedor.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label-base">Categoría</label>
          <select className="input-base" {...register('categoria')}>
            <option value="">Sin categoría</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="label-base">Etapa</label>
          <select className="input-base" {...register('etapa')}>
            <option value="">Sin etapa</option>
            {etapas.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        </div>
      </div>

      {/* Upload de logo con preview */}
      <div>
        <label className="label-base">Logo</label>
        <div className="flex items-center gap-4">
          {logoPreview && (
            <img src={logoPreview} alt="preview" className="w-16 h-16 rounded-lg object-cover border border-unillanos-grisMedio" />
          )}
          <input
            id="logo-input"
            type="file"
            accept="image/*"
            className="text-sm text-gray-500 file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-unillanos-rojo file:text-white file:cursor-pointer"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) setLogoPreview(URL.createObjectURL(file));
            }}
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" loading={isSubmitting}>
          {inicial?.id ? 'Actualizar' : 'Registrar'}
        </Button>
      </div>
    </form>
  );
}
