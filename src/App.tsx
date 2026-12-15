import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Navbar from './componentes/organismos/Navbar';
import Footer from './componentes/organismos/Footer';
import RutaProtegida from './componentes/RutaProtegida';

import Inicio from './paginas/Inicio';
import Medicamentos from './paginas/Medicamentos';
import CategoriaMedicamento from './paginas/CategoriaMedicamentos';
import DetalleMedicamento from './paginas/DetalleMedicamento';

import Servicios from './paginas/Servicios';
import CategoriaServicio from './paginas/CategoriaServicio';
import DetalleServicio from './paginas/DetalleServicio';

import Login from './paginas/Login';
import Registro from './paginas/Registro';

import AdminLayout from './paginas/admin/AdminLayout';
import AdminResumen from './paginas/admin/AdminResumen';
import AdminInventario from './paginas/admin/AdminInventario';
import AdminClientes from './paginas/admin/AdminClientes';
import AdminContactos from './paginas/admin/AdminContactos';
import AdminNoticias from './paginas/admin/AdminNoticias';
import AdminCarritos from './paginas/admin/AdminCarritos';
import AdminPedidos from './paginas/admin/AdminPedidos';
import AdminReservas from './paginas/admin/AdminReservas';
import Carrito from './paginas/Carrito';
import MisCompras from './paginas/MisCompras';
import Contacto from './paginas/Contacto';
import DetalleNoticia from './paginas/DetalleNoticia';
import Noticias from './paginas/Noticias';
import Nosotros from './paginas/Nosotros';
import VistaVendedor from './paginas/admin/VistaVendedor';


function App() {
  return (
    <div className="d-flex flex-column min-vh-100 bg-white">
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/medicamentos" element={<Medicamentos />} />
          
          <Route path="/medicamentos/categoria/:categoriaSlug" element={<CategoriaMedicamento />} />
          <Route path="/medicamentos/:codigo" element={<DetalleMedicamento />} />

          <Route path="/servicios" element={<Servicios />} />
          <Route path="/servicios/categoria/:categoriaSlug" element={<CategoriaServicio />} />
          <Route path="/servicios/:codigo" element={<DetalleServicio />} />

          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/noticias" element={<Noticias />} />
          <Route path="/noticias/:id" element={<DetalleNoticia />} />
          <Route path="/contacto" element={<Contacto />} />

          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* Carrito y compras: cualquier usuario con sesión iniciada */}
          <Route element={<RutaProtegida />}>
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/mis-compras" element={<MisCompras />} />
          </Route>

          {/* Panel de administración: solo el rol Administrador */}
          <Route element={<RutaProtegida rolPermitido="Administrador" />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminResumen />} />
              <Route path="inventario" element={<AdminInventario />} />
              <Route path="clientes" element={<AdminClientes />} />
              <Route path="contactos" element={<AdminContactos />} />
              <Route path="noticias" element={<AdminNoticias />} />
              <Route path="carritos" element={<AdminCarritos />} />
              <Route path="pedidos" element={<AdminPedidos />} />
              <Route path="reservas" element={<AdminReservas />} />
            </Route>
          </Route>
          <Route path="/administracion" element={<Navigate to="/admin" replace />} />

          <Route element={<RutaProtegida rolPermitido="Vendedor" />}>
          <Route path="/vendedor" element={<VistaVendedor />} />
            </Route>

          <Route path="*" element={<Inicio />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;