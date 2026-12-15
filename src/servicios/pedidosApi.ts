import { peticion } from './http';

const URL_PEDIDOS = 'http://localhost:8087/api/v1/pedidos';

export interface DetallePedido {
  id: number;
  codigo: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
}

export interface Pedido {
  id: number;
  usuarioCorreo: string;
  fecha: string;
  total: number;
  estado: 'PENDIENTE' | 'LISTO' | 'ENTREGADO' | 'CANCELADO';
  detalles: DetallePedido[];
}

// Confirma la compra: el servidor descuenta el stock y calcula los precios reales.
export const crearPedido = (items: { codigo: string; cantidad: number }[]) =>
  peticion<Pedido>(URL_PEDIDOS, { method: 'POST', body: JSON.stringify({ items }) });

export const misPedidos = () => peticion<Pedido[]>(`${URL_PEDIDOS}/mis`);

// ---- Administrador ----
export const listarPedidos = () => peticion<Pedido[]>(URL_PEDIDOS);

export const cambiarEstadoPedido = (id: number, estado: 'LISTO' | 'ENTREGADO' | 'CANCELADO') =>
  peticion<Pedido>(`${URL_PEDIDOS}/${id}/estado`, { method: 'PUT', body: JSON.stringify({ estado }) });
