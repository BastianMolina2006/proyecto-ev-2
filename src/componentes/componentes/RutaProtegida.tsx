import { Navigate, Outlet } from 'react-router-dom';
import { obtenerSesionActiva } from '../data/Usuarios';

export type Rol = 'Administrador' | 'Vendedor' | 'Cliente';

interface RutaProtegidaProps {
  rolPermitido?: Rol;
  rolesPermitidos?: Rol[];
}

// Protege un grupo de rutas según el rol del usuario con sesión iniciada.
// - Sin sesión: va al login.
// - Con sesión pero un rol no permitido: vuelve al inicio.
// - Sin indicar roles basta con tener sesión.
export default function RutaProtegida({ rolPermitido, rolesPermitidos }: RutaProtegidaProps) {
  const usuario = obtenerSesionActiva();
  const permitidos = rolesPermitidos ?? (rolPermitido ? [rolPermitido] : undefined);

  if (!usuario) return <Navigate to="/login" replace />;
  if (permitidos && !permitidos.includes(usuario.tipoUsuario as Rol)) return <Navigate to="/" replace />;

  return <Outlet />;
}
