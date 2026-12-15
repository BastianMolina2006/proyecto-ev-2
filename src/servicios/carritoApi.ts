import { useEffect, useState } from 'react';
import { peticion } from './http';
import { obtenerToken } from './sesion';

const URL_CARRITO = 'http://localhost:8086/api/v1/carrito';

export interface ItemCarrito {
  id: number;
  usuarioCorreo: string;
  tipo: 'MEDICAMENTO' | 'SERVICIO';
  codigo: string;
  nombre: string;
  precio: number;
  cantidad: number;
  fechaAgregado: string;
}

// Avisa a la barra superior que el carrito cambió, para actualizar el contador.
export const avisarCambioCarrito = () => window.dispatchEvent(new Event('carrito-actualizado'));

export const obtenerCarrito = () => peticion<ItemCarrito[]>(URL_CARRITO);

export const agregarAlCarrito = async (tipo: 'MEDICAMENTO' | 'SERVICIO', codigo: string, cantidad = 1) => {
  const item = await peticion<ItemCarrito>(`${URL_CARRITO}/items`, {
    method: 'POST',
    body: JSON.stringify({ tipo, codigo, cantidad }),
  });
  avisarCambioCarrito();
  return item;
};

export const cambiarCantidad = (id: number, cantidad: number) =>
  peticion<ItemCarrito>(`${URL_CARRITO}/items/${id}`, { method: 'PUT', body: JSON.stringify({ cantidad }) });

export const quitarDelCarrito = async (id: number) => {
  await peticion<void>(`${URL_CARRITO}/items/${id}`, { method: 'DELETE' });
  avisarCambioCarrito();
};

// ---- Administrador ----
export const listarCarritos = () => peticion<ItemCarrito[]>(`${URL_CARRITO}/admin`);

export const vaciarCarritoDeUsuario = (correo: string) =>
  peticion<void>(`${URL_CARRITO}/admin?correo=${encodeURIComponent(correo)}`, { method: 'DELETE' });

// Cantidad de productos del carrito para el contador de la barra superior.
export function useCantidadCarrito(correo?: string): number {
  const [cantidad, setCantidad] = useState(0);
  useEffect(() => {
    const cargar = () =>
      (obtenerToken() ? obtenerCarrito() : Promise.resolve([] as ItemCarrito[]))
        .then((items) => setCantidad(items.reduce((total, i) => total + i.cantidad, 0)))
        .catch(() => setCantidad(0));
    cargar();
    window.addEventListener('carrito-actualizado', cargar);
    return () => window.removeEventListener('carrito-actualizado', cargar);
  }, [correo]);
  return cantidad;
}
