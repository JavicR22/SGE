import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../../api/auth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = yup.object({
  email: yup.string().email('Correo inválido').required('El correo es requerido'),
});

export default function RecuperarContrasena() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async ({ email }) => {
    try {
      await authApi.forgotPassword(email);
    } catch {
      // No revelar si el email existe o no
    }
  };

  if (isSubmitSuccessful) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-unillanos-grisClaro px-4">
        <div className="card w-full max-w-md text-center">
          <div className="text-4xl mb-4">📧</div>
          <h2 className="text-lg font-semibold text-unillanos-gris mb-2">Revisa tu correo</h2>
          <p className="text-sm text-gray-500 mb-6">
            Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña.
          </p>
          <Link to="/login" className="btn-primary inline-block">
            Volver al login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-unillanos-grisClaro px-4">
      <div className="w-full max-w-md">
        <div className="card">
          <h2 className="text-lg font-semibold text-unillanos-gris mb-2">Recuperar contraseña</h2>
          <p className="text-sm text-gray-500 mb-6">
            Ingresa tu correo y te enviaremos instrucciones para restablecer tu contraseña.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Correo electrónico"
              type="email"
              placeholder="usuario@unillanos.edu.co"
              error={errors.email?.message}
              {...register('email')}
            />
            <Button type="submit" loading={isSubmitting} className="w-full">
              Enviar instrucciones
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
