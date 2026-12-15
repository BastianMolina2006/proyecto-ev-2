import { Navigate } from 'react-router-dom';
import { obtenerSesionActiva } from '../../data/Usuarios';
import AdminResumen from './AdminResumen';

// Página de inicio del panel: el administrador ve el resumen; el vendedor va directo a los pedidos.
export default function IndiceAdmin() {
  if (obtenerSesionActiva()?.tipoUsuario === 'Vendedor') return <Navigate to="/admin/pedidos" replace />;
  return <AdminResumen />;
}
