import { useEffect, useState } from 'react';
import { listarCarritos, vaciarCarritoDeUsuario, type ItemCarrito } from '../../servicios/carritoApi';

const pesos = (n: number) => `$${n.toLocaleString('es-CL')}`;

export const AdminCarritos = () => {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      setItems(await listarCarritos());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los carritos.');
    }
  };

  // GET /api/carrito/admin
  useEffect(() => {
    listarCarritos()
      .then(setItems)
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  // DELETE /api/carrito/admin?correo=...
  const vaciar = async (correo: string) => {
    if (!confirm(`¿Vaciar el carrito de ${correo}?`)) return;
    try {
      await vaciarCarritoDeUsuario(correo);
      await cargar();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'No se pudo vaciar el carrito.');
    }
  };

  // Agrupa los productos por usuario
  const porUsuario: Record<string, ItemCarrito[]> = {};
  for (const item of items) {
    if (!porUsuario[item.usuarioCorreo]) porUsuario[item.usuarioCorreo] = [];
    porUsuario[item.usuarioCorreo].push(item);
  }
  const correos = Object.keys(porUsuario);

  return (
    <div>
      <h2 className="fw-bold font-serif-vet text-vet-verde mb-1">Carritos de compra</h2>
      <p className="text-secondary small mb-4">Productos que los clientes tienen en su carrito y aún no confirman.</p>

      {error && <div className="alert alert-danger">{error}</div>}
      {cargando && <p className="text-muted">Cargando...</p>}
      {!cargando && correos.length === 0 && !error && <div className="alert alert-info">No hay carritos activos.</div>}

      {correos.map((correo) => {
        const lista = porUsuario[correo];
        const total = lista.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
        return (
          <div key={correo} className="card border rounded-3 shadow-sm mb-3">
            <div className="d-flex justify-content-between align-items-center px-3 py-2 bg-light">
              <span className="fw-semibold">{correo}</span>
              <div className="d-flex align-items-center gap-3">
                <span className="small">Total: <strong>{pesos(total)}</strong></span>
                <button className="btn btn-sm btn-danger py-1 px-2" style={{ fontSize: '0.75rem', backgroundColor: '#a61c1c' }} onClick={() => vaciar(correo)}>
                  Vaciar carrito
                </button>
              </div>
            </div>
            <table className="table table-sm align-middle mb-0 small">
              <thead className="text-secondary">
                <tr>
                  <th className="px-3">TIPO</th>
                  <th>PRODUCTO</th>
                  <th>PRECIO</th>
                  <th>CANTIDAD</th>
                  <th>AGREGADO</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((i) => (
                  <tr key={i.id}>
                    <td className="px-3">{i.tipo === 'MEDICAMENTO' ? 'Medicamento' : 'Servicio'}</td>
                    <td>{i.nombre}</td>
                    <td>{pesos(i.precio)}</td>
                    <td>{i.cantidad}</td>
                    <td className="text-muted">{new Date(i.fechaAgregado).toLocaleString('es-CL')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
};

export default AdminCarritos;
