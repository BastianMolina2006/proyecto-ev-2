import { peticion } from './http';

const URL_RESERVAS = 'http://localhost:8088/api/v1/reservas';

export interface ReservaApi {
  id: number;
  usuarioCorreo: string;
  servicioCodigo: string;
  servicioNombre: string;
  precio: number;
  mascota: string;
  fecha: string; // AAAA-MM-DD
  hora: string; // HH:mm:ss
  notas: string | null;
  estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';
  fechaCreacion: string;
}

export const crearReserva = (datos: {
  servicioCodigo: string;
  mascota: string;
  fecha: string;
  hora: string;
  notas?: string;
}) => peticion<ReservaApi>(URL_RESERVAS, { method: 'POST', body: JSON.stringify(datos) });

export const misReservas = () => peticion<ReservaApi[]>(`${URL_RESERVAS}/mis`);

export const cancelarReserva = (id: number) =>
  peticion<ReservaApi>(`${URL_RESERVAS}/${id}/cancelar`, { method: 'PUT' });

// ---- Administrador ----
export const listarReservas = () => peticion<ReservaApi[]>(URL_RESERVAS);

export const confirmarReserva = (id: number) =>
  peticion<ReservaApi>(`${URL_RESERVAS}/${id}/confirmar`, { method: 'PUT' });
