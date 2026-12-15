//@vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RutaProtegida from '../componentes/RutaProtegida';
import AdminLayout from '../paginas/admin/AdminLayout';
import AdminPedidos from '../paginas/admin/AdminPedidos';
import Navbar from '../componentes/organismos/Navbar';
import Login from '../paginas/Login';
import Registro from '../paginas/Registro';
import Nosotros from '../paginas/Nosotros';
import { renovarTokenApi } from '../servicios/usuariosApi';

const respuestaJson = (datos: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(datos) } as Response);

const iniciarSesion = (tipoUsuario: string) => {
  localStorage.setItem('vet_token', 'token-de-prueba');
  localStorage.setItem('vet_sesion_activa', JSON.stringify({ run: '1', tipoUsuario, nombre: 'Demo', apellidos: 'Demo', correo: 'demo@email.com' }));
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup(); // limpia el DOM entre pruebas
  vi.unstubAllGlobals();
});

// ---------- Restricciones por rol ----------
const rutas = (rolesPanel: ('Administrador' | 'Vendedor')[]) => (
  <Routes>
    <Route element={<RutaProtegida rolesPermitidos={rolesPanel} />}>
      <Route path="/admin/pedidos" element={<h1>Pantalla de pedidos</h1>} />
    </Route>
    <Route element={<RutaProtegida rolPermitido="Administrador" />}>
      <Route path="/admin/clientes" element={<h1>Pantalla de clientes</h1>} />
    </Route>
    <Route path="/" element={<h1>Inicio</h1>} />
  </Routes>
);

test('El vendedor puede entrar a los pedidos', () => {
  iniciarSesion('Vendedor');
  render(<MemoryRouter initialEntries={['/admin/pedidos']}>{rutas(['Administrador', 'Vendedor'])}</MemoryRouter>);
  expect(screen.getByText('Pantalla de pedidos')).toBeInTheDocument();
});

test('El vendedor no puede entrar a una pantalla solo para el administrador', () => {
  iniciarSesion('Vendedor');
  render(<MemoryRouter initialEntries={['/admin/clientes']}>{rutas(['Administrador', 'Vendedor'])}</MemoryRouter>);
  expect(screen.getByText('Inicio')).toBeInTheDocument();
  expect(screen.queryByText('Pantalla de clientes')).not.toBeInTheDocument();
});

const renderizarPanel = () =>
  render(
    <MemoryRouter initialEntries={['/admin/pedidos']}>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="pedidos" element={<p>contenido</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

test('El menú del vendedor solo muestra Inventario y Pedidos', () => {
  iniciarSesion('Vendedor');
  renderizarPanel();
  expect(screen.getByRole('link', { name: /inventario/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /pedidos/i })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /clientes/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /contactos/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /reservas/i })).not.toBeInTheDocument();
});

test('El menú del administrador muestra todas las opciones', () => {
  iniciarSesion('Administrador');
  renderizarPanel();
  expect(screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/admin')).length).toBe(8);
});

const pedido = { id: 7, usuarioCorreo: 'ana@email.com', fecha: '2026-12-12T10:00:00', total: 8400, estado: 'PENDIENTE', detalles: [{ id: 1, codigo: 'ME001', nombre: 'Amoxibay 250mg', precioUnitario: 4200, cantidad: 2 }] };

test('El vendedor ve la lista y el detalle del pedido, pero no puede cambiar su estado', async () => {
  iniciarSesion('Vendedor');
  vi.stubGlobal('fetch', vi.fn(() => respuestaJson([pedido])));
  render(<MemoryRouter><AdminPedidos /></MemoryRouter>);
  expect(await screen.findByText('#7')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /listo para retiro/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /cancelar/i })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /ver detalle/i }));
  expect(screen.getByText(/detalle del pedido #7/i)).toBeInTheDocument();
});

test('El administrador sí puede cambiar el estado del pedido', async () => {
  iniciarSesion('Administrador');
  vi.stubGlobal('fetch', vi.fn(() => respuestaJson([pedido])));
  render(<MemoryRouter><AdminPedidos /></MemoryRouter>);
  expect(await screen.findByRole('button', { name: /listo para retiro/i })).toBeInTheDocument();
});

test('El vendedor no ve el carrito en la barra superior, pero el cliente sí', () => {
  vi.stubGlobal('fetch', vi.fn(() => respuestaJson([])));
  iniciarSesion('Vendedor');
  const { unmount } = render(<MemoryRouter><Navbar /></MemoryRouter>);
  expect(screen.queryByLabelText('Carrito de compras')).not.toBeInTheDocument();
  unmount();
  iniciarSesion('Cliente');
  render(<MemoryRouter><Navbar /></MemoryRouter>);
  expect(screen.getByLabelText('Carrito de compras')).toBeInTheDocument();
});

test('El menú de usuario sin sesión ofrece iniciar sesión y registrarse', () => {
  render(<MemoryRouter><Navbar /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }));
  expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Registrarse' })).toBeInTheDocument();
});

// ---------- Renovación del token JWT ----------
test('Renovar el token envía el token vigente y recibe uno nuevo', async () => {
  localStorage.setItem('vet_token', 'token-de-prueba');
  const fetchSimulado = vi.fn(() => respuestaJson({ token: 'token-nuevo', usuario: { run: '1', tipoUsuario: 'Cliente', nombre: 'Ana', apellidos: 'P', correo: 'ana@email.com' } }));
  vi.stubGlobal('fetch', fetchSimulado);
  const respuesta = await renovarTokenApi();
  expect(respuesta.token).toBe('token-nuevo');
  const [url, opciones] = fetchSimulado.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toContain('/api/v1/usuarios/refresh');
  expect((opciones.headers as Record<string, string>).Authorization).toBe('Bearer token-de-prueba');
});

// ---------- Formularios accesibles y video ----------
test('Los campos del login tienen etiqueta asociada y autocompletar', () => {
  render(<MemoryRouter><Login /></MemoryRouter>);
  expect(screen.getByLabelText(/correo/i)).toHaveAttribute('autocomplete', 'username');
  expect(screen.getByLabelText(/contraseña/i)).toHaveAttribute('autocomplete', 'current-password');
});

test('Los campos del registro tienen etiqueta asociada', () => {
  render(<MemoryRouter><Registro /></MemoryRouter>);
  expect(screen.getByLabelText(/RUN/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/nombre$/i)).toHaveAttribute('autocomplete', 'given-name');
  expect(screen.getByLabelText(/dirección/i)).toHaveAttribute('autocomplete', 'street-address');
});

test('La página Nosotros incluye un video embebido', () => {
  const { container } = render(<MemoryRouter><Nosotros /></MemoryRouter>);
  const video = container.querySelector('video');
  expect(video).toBeInTheDocument();
  expect(container.querySelector('video source')).toHaveAttribute('type', 'video/mp4');
});
