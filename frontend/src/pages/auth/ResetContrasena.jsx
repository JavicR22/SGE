import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../../api/auth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = yup.object({
  new_password: yup.string().min(8, 'Mínimo 8 caracteres').required('La contraseña es requerida'),
  new_password_confirm: yup
    .string()
    .oneOf([yup.ref('new_password')], 'Las contraseñas no coinciden')
    .required('Confirma tu contraseña'),
});

export default function ResetContrasena() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    try {
      await authApi.resetPassword({ uid, token, ...data });
      toast.success('Contraseña restablecida exitosamente.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.detail || 'El enlace es inválido o ha expirado.';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-unillanos-grisClaro px-4">
      <div className="w-full max-w-md">
        <div className="card">
          <h2 className="text-lg font-semibold text-unillanos-gris mb-2">Nueva contraseña</h2>
          <p className="text-sm text-gray-500 mb-6">Ingresa y confirma tu nueva contraseña.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Nueva contraseña"
              type="password"
              placeholder="Mínimo 8 caracteres"
              error={errors.new_password?.message}
              {...register('new_password')}
            />
            <Input
              label="Confirmar contraseña"
              type="password"
              placeholder="Repite la contraseña"
              error={errors.new_password_confirm?.message}
              {...register('new_password_confirm')}
            />
            <Button type="submit" loading={isSubmitting} className="w-full">
              Restablecer contraseña
            </Button>
          </form>

          <div className="mt-4 text-center">
            <Link to="/login" className="text-sm text-unillanos-rojo hover:text-unillanos-rojoOscuro underline">
              Volver al login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
