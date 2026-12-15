import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { obtenerSesionActiva, cerrarSesion } from '../../data/Usuarios';
import { useCantidadCarrito } from '../../servicios/carritoApi';

const ENLACES = [
  { ruta: '/medicamentos', texto: 'Medicamentos' },
  { ruta: '/servicios', texto: 'Servicios' },
  { ruta: '/nosotros', texto: 'Nosotros' },
  { ruta: '/noticias', texto: 'Noticias' },
  { ruta: '/contacto', texto: 'Contacto' },
];

const VERDE = '#184e36';

// Íconos simples (SVG) para no depender de librerías externas
const IconoPersona = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const IconoCarrito = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

function Navbar() {
  useLocation(); // al cambiar de página el componente se vuelve a dibujar y lee la sesión de nuevo
  const navigate = useNavigate();
  const usuarioActivo = obtenerSesionActiva();
  const esVendedor = usuarioActivo?.tipoUsuario === 'Vendedor'; // el vendedor no compra: solo ve productos y pedidos
  const cantidadCarrito = useCantidadCarrito(usuarioActivo?.correo);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Cierra el menú al hacer clic fuera de él o al presionar Escape
  useEffect(() => {
    const clicFuera = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuAbierto(false);
    };
    const teclaEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAbierto(false);
    };
    document.addEventListener('mousedown', clicFuera);
    document.addEventListener('keydown', teclaEscape);
    return () => {
      document.removeEventListener('mousedown', clicFuera);
      document.removeEventListener('keydown', teclaEscape);
    };
  }, []);

  const cerrarMenu = () => setMenuAbierto(false);

  const handleCerrarSesion = () => {
    cerrarSesion();
    setMenuAbierto(false);
    navigate('/');
  };

  return (
    <header className="bg-white border-bottom border-vet">
      <nav className="py-2">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2">

          {/* Logotipo: al hacer clic lleva al inicio */}
          <Link className="text-vet-verde font-serif-vet fw-bold fs-4 d-flex align-items-center gap-2 text-decoration-none order-1" to="/">
            <span style={{ width: '13px', height: '13px', backgroundColor: VERDE, borderRadius: '50%', display: 'inline-block' }}></span>
            Veterinaria San Marcos
          </Link>

          {/* Enlaces de navegación (en pantallas chicas pasan a una segunda fila) */}
          <div className="col-12 col-lg-auto order-3 order-lg-2 d-flex flex-wrap justify-content-center gap-3 gap-lg-4">
            {ENLACES.map((enlace) => (
              <NavLink
                key={enlace.ruta}
                to={enlace.ruta}
                className="text-decoration-none text-secondary pb-1"
                style={({ isActive }) =>
                  isActive ? { color: VERDE, fontWeight: 600, borderBottom: `2px solid ${VERDE}` } : { borderBottom: '2px solid transparent' }
                }
              >
                {enlace.texto}
              </NavLink>
            ))}
          </div>

          {/* Carrito y menú de usuario */}
          <div className="d-flex align-items-center gap-2 order-2 order-lg-3">
            {!esVendedor && (
              <Link
                to="/carrito"
                aria-label="Carrito de compras"
                className="position-relative d-flex align-items-center justify-content-center rounded-circle text-vet-verde"
                style={{ width: '40px', height: '40px', border: '1px solid #cfe0d6' }}
              >
                <IconoCarrito />
                {cantidadCarrito > 0 && (
                  <span className="position-absolute badge rounded-pill bg-danger" style={{ top: '-4px', right: '-4px' }}>
                    {cantidadCarrito}
                  </span>
                )}
              </Link>
            )}

            <div className="position-relative" ref={menuRef}>
              <button
                type="button"
                aria-label="Menú de usuario"
                aria-haspopup="true"
                aria-expanded={menuAbierto}
                onClick={() => setMenuAbierto(!menuAbierto)}
                className="d-flex align-items-center justify-content-center rounded-circle"
                style={{
                  width: '40px',
                  height: '40px',
                  cursor: 'pointer',
                  // con sesión iniciada el círculo va relleno, sin sesión solo con borde
                  backgroundColor: usuarioActivo ? VERDE : 'white',
                  color: usuarioActivo ? 'white' : VERDE,
                  border: `1px solid ${usuarioActivo ? VERDE : '#cfe0d6'}`,
                }}
              >
                <IconoPersona />
              </button>

              {menuAbierto && (
                <div className="dropdown-menu show position-absolute end-0 mt-2 shadow border-0 rounded-3 p-2" style={{ minWidth: '230px', zIndex: 1050 }}>
                  {usuarioActivo ? (
                    <>
                      <div className="px-3 py-2">
                        <div className="fw-bold text-vet-verde">{usuarioActivo.nombre || usuarioActivo.correo}</div>
                        <div className="small text-muted">{usuarioActivo.tipoUsuario}</div>
                      </div>
                      <hr className="dropdown-divider" />
                      {!esVendedor && (
                        <Link to="/mis-compras" className="dropdown-item rounded-2" onClick={cerrarMenu}>Mis compras y reservas</Link>
                      )}
                      {(usuarioActivo.tipoUsuario === 'Administrador' || esVendedor) && (
                        <Link to="/vendedor" className="dropdown-item rounded-2 fw-semibold text-vet-verde" onClick={cerrarMenu}>
                          {esVendedor ? 'Panel de ventas' : 'Panel de administración'}
                        </Link>
                      )}
                      <hr className="dropdown-divider" />
                      <button type="button" className="dropdown-item rounded-2 text-danger fw-semibold" onClick={handleCerrarSesion}>
                        Cerrar sesión
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="dropdown-item rounded-2 fw-semibold" onClick={cerrarMenu}>Iniciar sesión</Link>
                      <Link to="/registro" className="dropdown-item rounded-2" onClick={cerrarMenu}>Registrarse</Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>
      </nav>
    </header>
  );
}

export default Navbar;
