import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/layout/PrivateRoute';
import PrivateLayout from './components/layout/PrivateLayout';
import Login from './pages/auth/Login';
import RecuperarContrasena from './pages/auth/RecuperarContrasena';
import ResetContrasena from './pages/auth/ResetContrasena';
import Dashboard from './pages/dashboard/Dashboard';
import GestionUsuarios from './pages/usuarios/GestionUsuarios';
import ListaEmprendedores from './pages/emprendedores/ListaEmprendedores';
import ListaEmprendimientos from './pages/emprendimientos/ListaEmprendimientos';
import HojaVida from './pages/emprendimientos/HojaVida';
import ListaEventos from './pages/eventos/ListaEventos';
import Auditoria from './pages/auditoria/Auditoria';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
        <Route path="/reset-password/:uid/:token" element={<ResetContrasena />} />

        {/* Rutas privadas */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <PrivateLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="emprendedores" element={<ListaEmprendedores />} />
          <Route path="emprendimientos" element={<ListaEmprendimientos />} />
          <Route path="emprendimientos/:id/hoja-vida" element={<HojaVida />} />
          <Route path="eventos" element={<ListaEventos />} />
          <Route
            path="auditoria"
            element={
              <PrivateRoute soloAdmin>
                <Auditoria />
              </PrivateRoute>
            }
          />
          <Route
            path="usuarios"
            element={
              <PrivateRoute soloAdmin>
                <GestionUsuarios />
              </PrivateRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
