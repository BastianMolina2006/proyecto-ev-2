import { useEffect, useState } from 'react';
import { listarReservas, confirmarReserva, cancelarReserva, type ReservaApi } from '../../servicios/reservasApi';
import { formatearFecha } from '../../servicios/noticiasApi';

const colorEstado = (estado: string) => {
  if (estado === 'CONFIRMADA') return 'bg-success';
  if (estado === 'CANCELADA') return 'bg-secondary';
  return 'bg-warning text-dark';
};

export const AdminReservas = () => {
  const [reservas, setReservas] = useState<ReservaApi[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /api/reservas
  useEffect(() => {
    listarReservas()
      .then(setReservas)
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const reemplazar = (actualizada: ReservaApi) => {
    setReservas(reservas.map((r) => (r.id === actualizada.id ? actualizada : r)));
    setError('');
  };

  // PUT /api/reservas/{id}/confirmar
  const confirmar = async (reserva: ReservaApi) => {
    try {
      reemplazar(await confirmarReserva(reserva.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo confirmar la reserva.');
    }
  };

  // PUT /api/reservas/{id}/cancelar
  const cancelar = async (reserva: ReservaApi) => {
    if (!confirm(`¿Cancelar la reserva #${reserva.id}?`)) return;
    try {
      reemplazar(await cancelarReserva(reserva.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cancelar la reserva.');
    }
  };

  return (
    <div>
      <h2 className="fw-bold font-serif-vet text-vet-verde mb-1">Reservas de servicios</h2>
      <p className="text-secondary small mb-4">Horas reservadas por los clientes para sus mascotas.</p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive border rounded-3 shadow-sm">
        <table className="table table-hover align-middle mb-0 small">
          <thead className="bg-light text-secondary">
            <tr>
              <th className="py-3 px-3">N°</th>
              <th>FECHA Y HORA</th>
              <th>CLIENTE</th>
              <th>SERVICIO</th>
              <th>MASCOTA</th>
              <th>ESTADO</th>
              <th className="text-end px-3">ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {cargando && <tr><td colSpan={7} className="text-center text-muted py-4">Cargando...</td></tr>}
            {!cargando && reservas.length === 0 && !error && (
              <tr><td colSpan={7} className="text-center text-muted py-4">Aún no hay reservas.</td></tr>
            )}
            {reservas.map((r) => (
              <tr key={r.id}>
                <td className="px-3 fw-bold">#{r.id}</td>
                <td>{formatearFecha(r.fecha)} · {r.hora.slice(0, 5)}</td>
                <td>{r.usuarioCorreo}</td>
                <td>{r.servicioNombre}{r.notas ? <div className="text-muted">{r.notas}</div> : null}</td>
                <td>{r.mascota}</td>
                <td><span className={`badge px-2 py-1 ${colorEstado(r.estado)}`}>{r.estado}</span></td>
                <td className="text-end px-3">
                  <div className="d-inline-flex gap-1">
                    {r.estado === 'PENDIENTE' && (
                      <button className="btn btn-sm btn-outline-success py-1 px-2" style={{ fontSize: '0.75rem' }} onClick={() => confirmar(r)}>
                        Confirmar
                      </button>
                    )}
                    {r.estado !== 'CANCELADA' && (
                      <button className="btn btn-sm btn-danger py-1 px-2" style={{ fontSize: '0.75rem', backgroundColor: '#a61c1c' }} onClick={() => cancelar(r)}>
                        Cancelar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReservas;
