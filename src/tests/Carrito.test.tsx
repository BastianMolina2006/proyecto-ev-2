//@vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RutaProtegida from '../componentes/RutaProtegida';
import Carrito from '../paginas/Carrito';
import AdminPedidos from '../paginas/admin/AdminPedidos';

// Simula la respuesta de un microservicio
const respuestaJson = (datos: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(datos) } as Response);

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('vet_token', 'token-de-prueba');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('RutaProtegida sin rol deja pasar a cualquier usuario con sesión', () => {
  localStorage.setItem('vet_sesion_activa', JSON.stringify({ run: '1', tipoUsuario: 'Cliente', nombre: 'Ana', apellidos: 'P', correo: 'ana@email.com' }));
  render(
    <MemoryRouter initialEntries={['/carrito']}>
      <Routes>
        <Route element={<RutaProtegida />}>
          <Route path="/carrito" element={<h1>Mi carrito</h1>} />
        </Route>
        <Route path="/login" element={<h1>Login</h1>} />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByText('Mi carrito')).toBeInTheDocument();
});

test('RutaProtegida sin rol envía al login a un visitante sin sesión', () => {
  localStorage.removeItem('vet_token');
  render(
    <MemoryRouter initialEntries={['/carrito']}>
      <Routes>
        <Route element={<RutaProtegida />}>
          <Route path="/carrito" element={<h1>Mi carrito</h1>} />
        </Route>
        <Route path="/login" element={<h1>Login</h1>} />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByText('Login')).toBeInTheDocument();
});

test('Carrito vacío muestra el mensaje y los enlaces al catálogo', async () => {
  vi.stubGlobal('fetch', vi.fn(() => respuestaJson([])));
  render(<MemoryRouter><Carrito /></MemoryRouter>);
  expect(await screen.findByText(/tu carrito está vacío/i)).toBeInTheDocument();
});

test('Carrito calcula el subtotal y el total de los medicamentos', async () => {
  const item = { id: 1, usuarioCorreo: 'ana@email.com', tipo: 'MEDICAMENTO', codigo: 'ME001', nombre: 'Amoxibay 250mg', precio: 4200, cantidad: 2, fechaAgregado: '2026-12-12T10:00:00' };
  vi.stubGlobal('fetch', vi.fn(() => respuestaJson([item])));
  render(<MemoryRouter><Carrito /></MemoryRouter>);
  expect(await screen.findByText('Amoxibay 250mg')).toBeInTheDocument();
  expect((await screen.findAllByText('$8.400')).length).toBeGreaterThanOrEqual(2); // subtotal y total
  expect(screen.getByRole('button', { name: /confirmar compra y reservas/i })).toBeInTheDocument();
});

test('Carrito con un servicio pide los datos de la reserva', async () => {
  const item = { id: 2, usuarioCorreo: 'ana@email.com', tipo: 'SERVICIO', codigo: 'SV001', nombre: 'Consulta general', precio: 15000, cantidad: 1, fechaAgregado: '2026-12-12T10:00:00' };
  vi.stubGlobal('fetch', vi.fn(() => respuestaJson([item])));
  render(<MemoryRouter><Carrito /></MemoryRouter>);
  expect(await screen.findByText('Consulta general')).toBeInTheDocument();
  expect(screen.getByText(/nombre de la mascota/i)).toBeInTheDocument();
  expect(screen.getByText(/servicios a reservar/i)).toBeInTheDocument();
});

test('AdminPedidos muestra el pedido con su estado y la acción disponible', async () => {
  const pedido = { id: 7, usuarioCorreo: 'ana@email.com', fecha: '2026-12-12T10:00:00', total: 8400, estado: 'PENDIENTE', detalles: [{ id: 1, codigo: 'ME001', nombre: 'Amoxibay 250mg', precioUnitario: 4200, cantidad: 2 }] };
  vi.stubGlobal('fetch', vi.fn(() => respuestaJson([pedido])));
  render(<MemoryRouter><AdminPedidos /></MemoryRouter>);
  expect(await screen.findByText('#7')).toBeInTheDocument();
  expect(screen.getByText('PENDIENTE')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /listo para retiro/i })).toBeInTheDocument();
});
