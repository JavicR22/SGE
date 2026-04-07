import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = yup.object({
  username: yup.string().required('El usuario es requerido'),
  password: yup.string().required('La contraseña es requerida'),
});

export default function Login() {
  const { handleLogin } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    try {
      await handleLogin(data);
    } catch (err) {
      const msg = err.response?.data?.detail || 'Credenciales inválidas.';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-unillanos-grisClaro px-4">
      <div className="w-full max-w-md">
        {/* Header institucional */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-unillanos-rojo text-white font-bold text-2xl mb-4 shadow-lg">
            U
          </div>
          <h1 className="text-2xl font-bold text-unillanos-gris">SGE</h1>
          <p className="text-sm text-gray-500 mt-1">
            Sistema de Gestión de Emprendedores
          </p>
          <p className="text-xs text-gray-400">Universidad de los Llanos · Gobernación del Meta</p>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-unillanos-gris mb-6">Iniciar sesión</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Usuario"
              type="text"
              placeholder="usuario@unillanos.edu.co"
              error={errors.username?.message}
              {...register('username')}
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              loading={isSubmitting}
              className="w-full"
            >
              Ingresar
            </Button>
          </form>

          <div className="mt-4 text-center">
            <Link
              to="/recuperar-contrasena"
              className="text-sm text-unillanos-rojo hover:text-unillanos-rojoOscuro underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Secretaría de Competitividad y TIC – Meta · Fase 1
        </p>
      </div>
    </div>
  );
}
