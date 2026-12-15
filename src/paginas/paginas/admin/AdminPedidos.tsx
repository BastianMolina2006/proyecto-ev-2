import { Fragment, useEffect, useState } from 'react';
import { listarPedidos, cambiarEstadoPedido, type Pedido } from '../../servicios/pedidosApi';
import { obtenerSesionActiva } from '../../data/Usuarios';

const pesos = (n: number) => `$${n.toLocaleString('es-CL')}`;

const colorEstado = (estado: string) => {
  if (estado === 'ENTREGADO') return 'bg-success';
  if (estado === 'CANCELADO') return 'bg-secondary';
  if (estado === 'LISTO') return 'bg-info text-dark';
  return 'bg-warning text-dark';
};

export const AdminPedidos = () => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [detalleAbierto, setDetalleAbierto] = useState<number | null>(null);
  // El vendedor solo puede ver la lista y el detalle; cambiar el estado es del administrador
  const soloLectura = obtenerSesionActiva()?.tipoUsuario === 'Vendedor';

  // GET /api/v1/pedidos
  useEffect(() => {
    listarPedidos()
      .then(setPedidos)
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  // PUT /api/v1/pedidos/{id}/estado
  const cambiar = async (pedido: Pedido, estado: 'LISTO' | 'ENTREGADO' | 'CANCELADO') => {
    if (estado === 'CANCELADO' && !confirm(`¿Cancelar el pedido #${pedido.id}? El stock se devolverá al inventario.`)) return;
    try {
      const actualizado = await cambiarEstadoPedido(pedido.id, estado);
      setPedidos(pedidos.map((p) => (p.id === pedido.id ? actualizado : p)));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cambiar el estado.');
    }
  };

  return (
    <section>
      <h2 className="fw-bold font-serif-vet text-vet-verde mb-1">Pedidos de medicamentos</h2>
      <p className="text-secondary small mb-4">
        Compras confirmadas por los clientes. Se pagan y se retiran en la clínica.
        {soloLectura && ' Tu perfil de vendedor es de solo lectura.'}
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive border rounded-3 shadow-sm">
        <table className="table table-hover align-middle mb-0 small">
          <thead className="bg-light text-secondary">
            <tr>
              <th className="py-3 px-3">N°</th>
              <th>FECHA</th>
              <th>CLIENTE</th>
              <th>PRODUCTOS</th>
              <th>TOTAL</th>
              <th>ESTADO</th>
              <th className="text-end px-3">ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {cargando && <tr><td colSpan={7} className="text-center text-muted py-4">Cargando...</td></tr>}
            {!cargando && pedidos.length === 0 && !error && (
              <tr><td colSpan={7} className="text-center text-muted py-4">Aún no hay pedidos.</td></tr>
            )}
            {pedidos.map((p) => (
              <Fragment key={p.id}>
                <tr>
                  <td className="px-3 fw-bold">#{p.id}</td>
                  <td className="text-muted">{new Date(p.fecha).toLocaleString('es-CL')}</td>
                  <td>{p.usuarioCorreo}</td>
                  <td>{p.detalles.map((d) => `${d.cantidad} x ${d.nombre}`).join(', ')}</td>
                  <td className="fw-semibold">{pesos(p.total)}</td>
                  <td><span className={`badge px-2 py-1 ${colorEstado(p.estado)}`}>{p.estado}</span></td>
                  <td className="text-end px-3">
                    <div className="d-inline-flex gap-1">
                      <button
                        className="btn btn-sm btn-outline-secondary py-1 px-2"
                        style={{ fontSize: '0.75rem' }}
                        aria-expanded={detalleAbierto === p.id}
                        onClick={() => setDetalleAbierto(detalleAbierto === p.id ? null : p.id)}
                      >
                        {detalleAbierto === p.id ? 'Ocultar detalle' : 'Ver detalle'}
                      </button>
                      {!soloLectura && p.estado === 'PENDIENTE' && (
                        <button className="btn btn-sm btn-outline-success py-1 px-2" style={{ fontSize: '0.75rem' }} onClick={() => cambiar(p, 'LISTO')}>
                          Listo para retiro
                        </button>
                      )}
                      {!soloLectura && p.estado === 'LISTO' && (
                        <button className="btn btn-sm btn-outline-success py-1 px-2" style={{ fontSize: '0.75rem' }} onClick={() => cambiar(p, 'ENTREGADO')}>
                          Marcar entregado
                        </button>
                      )}
                      {!soloLectura && (p.estado === 'PENDIENTE' || p.estado === 'LISTO') && (
                        <button className="btn btn-sm btn-danger py-1 px-2" style={{ fontSize: '0.75rem', backgroundColor: '#a61c1c' }} onClick={() => cambiar(p, 'CANCELADO')}>
                          Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                {detalleAbierto === p.id && (
                  <tr>
                    <td colSpan={7} className="bg-light px-4 py-3">
                      <strong>Detalle del pedido #{p.id}</strong>
                      <table className="table table-sm mb-0 mt-2 small">
                        <thead className="text-secondary">
                          <tr><th>CÓDIGO</th><th>PRODUCTO</th><th>PRECIO UNITARIO</th><th>CANTIDAD</th><th>SUBTOTAL</th></tr>
                        </thead>
                        <tbody>
                          {p.detalles.map((d) => (
                            <tr key={d.id}>
                              <td>{d.codigo}</td>
                              <td>{d.nombre}</td>
                              <td>{pesos(d.precioUnitario)}</td>
                              <td>{d.cantidad}</td>
                              <td>{pesos(d.precioUnitario * d.cantidad)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr><td colSpan={4} className="text-end fw-bold">Total</td><td className="fw-bold">{pesos(p.total)}</td></tr>
                        </tfoot>
                      </table>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default AdminPedidos;
