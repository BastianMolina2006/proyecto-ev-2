import { useEffect, useState } from 'react';
import { misPedidos, type Pedido } from '../servicios/pedidosApi';
import { misReservas, cancelarReserva, type ReservaApi } from '../servicios/reservasApi';
import { formatearFecha } from '../servicios/noticiasApi';

const pesos = (n: number) => `$${n.toLocaleString('es-CL')}`;

const colorEstado = (estado: string) => {
  if (estado === 'ENTREGADO' || estado === 'CONFIRMADA') return 'bg-success';
  if (estado === 'CANCELADO' || estado === 'CANCELADA') return 'bg-secondary';
  if (estado === 'LISTO') return 'bg-info text-dark';
  return 'bg-warning text-dark';
};

export default function MisCompras() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [reservas, setReservas] = useState<ReservaApi[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /api/pedidos/mis y GET /api/reservas/mis
  useEffect(() => {
    Promise.all([misPedidos(), misReservas()])
      .then(([p, r]) => {
        setPedidos(p);
        setReservas(r);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  // PUT /api/reservas/{id}/cancelar
  const cancelar = async (reserva: ReservaApi) => {
    if (!confirm(`¿Cancelar la reserva de ${reserva.servicioNombre}?`)) return;
    try {
      const actualizada = await cancelarReserva(reserva.id);
      setReservas(reservas.map((r) => (r.id === reserva.id ? actualizada : r)));
    } catch (e) {
      alert(e instanceof Error ? e.message : 'No se pudo cancelar la reserva.');
    }
  };

  return (
    <section className="container py-4">
      <h1 className="fw-bold font-serif-vet text-vet-verde mb-1">Mis compras y reservas</h1>
      <p className="text-secondary small mb-4">Sigue el estado de tus pedidos de medicamentos y de tus reservas de servicios.</p>

      {error && <div className="alert alert-danger">{error}</div>}
      {cargando && <p className="text-muted">Cargando...</p>}

      <h5 className="fw-bold font-serif-vet text-vet-verde">Pedidos de medicamentos</h5>
      <div className="table-responsive border rounded-3 shadow-sm mb-5">
        <table className="table align-middle mb-0 small">
          <thead className="bg-light text-secondary">
            <tr>
              <th className="px-3 py-3">N°</th>
              <th>FECHA</th>
              <th>PRODUCTOS</th>
              <th>TOTAL</th>
              <th>ESTADO</th>
            </tr>
          </thead>
          <tbody>
            {!cargando && pedidos.length === 0 && (
              <tr><td colSpan={5} className="text-center text-muted py-4">Aún no tienes pedidos.</td></tr>
            )}
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td className="px-3 fw-bold">#{p.id}</td>
                <td>{new Date(p.fecha).toLocaleString('es-CL')}</td>
                <td>
                  {p.detalles.map((d) => (
                    <div key={d.id}>{d.cantidad} x {d.nombre}</div>
                  ))}
                </td>
                <td className="fw-semibold">{pesos(p.total)}</td>
                <td><span className={`badge px-2 py-1 ${colorEstado(p.estado)}`}>{p.estado}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h5 className="fw-bold font-serif-vet text-vet-verde">Reservas de servicios</h5>
      <div className="table-responsive border rounded-3 shadow-sm">
        <table className="table align-middle mb-0 small">
          <thead className="bg-light text-secondary">
            <tr>
              <th className="px-3 py-3">N°</th>
              <th>FECHA Y HORA</th>
              <th>SERVICIO</th>
              <th>MASCOTA</th>
              <th>ESTADO</th>
              <th className="text-end px-3">ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {!cargando && reservas.length === 0 && (
              <tr><td colSpan={6} className="text-center text-muted py-4">Aún no tienes reservas.</td></tr>
            )}
            {reservas.map((r) => (
              <tr key={r.id}>
                <td className="px-3 fw-bold">#{r.id}</td>
                <td>{formatearFecha(r.fecha)} · {r.hora.slice(0, 5)}</td>
                <td>{r.servicioNombre}</td>
                <td>{r.mascota}</td>
                <td><span className={`badge px-2 py-1 ${colorEstado(r.estado)}`}>{r.estado}</span></td>
                <td className="text-end px-3">
                  {r.estado !== 'CANCELADA' && (
                    <button className="btn btn-sm btn-danger py-1 px-2" style={{ fontSize: '0.75rem', backgroundColor: '#a61c1c' }} onClick={() => cancelar(r)}>
                      Cancelar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
