import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerCarrito, cambiarCantidad, quitarDelCarrito, type ItemCarrito } from '../servicios/carritoApi';
import { crearPedido } from '../servicios/pedidosApi';
import { crearReserva } from '../servicios/reservasApi';

const HORAS = Array.from({ length: 19 }, (_, i) => {
  const minutos = 9 * 60 + i * 30; // 09:00 a 18:00 cada 30 minutos
  return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
});

const pesos = (n: number) => `$${n.toLocaleString('es-CL')}`;

const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

interface DatosReserva {
  mascota: string;
  fecha: string;
  hora: string;
  notas: string;
}

export default function Carrito() {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [reservas, setReservas] = useState<Record<number, DatosReserva>>({});
  const [procesando, setProcesando] = useState(false);
  const [exitos, setExitos] = useState<string[]>([]);
  const [fallos, setFallos] = useState<string[]>([]);

  // GET /api/carrito
  useEffect(() => {
    obtenerCarrito()
      .then(setItems)
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const medicamentos = items.filter((i) => i.tipo === 'MEDICAMENTO');
  const servicios = items.filter((i) => i.tipo === 'SERVICIO');
  const totalMedicamentos = medicamentos.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
  const totalServicios = servicios.reduce((suma, i) => suma + i.precio, 0);

  const datosDe = (id: number): DatosReserva => reservas[id] ?? { mascota: '', fecha: '', hora: '', notas: '' };
  const cambiarDato = (id: number, campo: keyof DatosReserva, valor: string) =>
    setReservas({ ...reservas, [id]: { ...datosDe(id), [campo]: valor } });

  // PUT /api/carrito/items/{id}
  const cambiarCant = async (item: ItemCarrito, nueva: number) => {
    if (nueva < 1) return;
    try {
      const actualizado = await cambiarCantidad(item.id, nueva);
      setItems(items.map((i) => (i.id === item.id ? actualizado : i)));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cambiar la cantidad.');
    }
  };

  // DELETE /api/carrito/items/{id}
  const quitar = async (item: ItemCarrito) => {
    try {
      await quitarDelCarrito(item.id);
      setItems(items.filter((i) => i.id !== item.id));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo quitar el producto.');
    }
  };

  // Confirmar: crea el pedido de medicamentos y una reserva por cada servicio.
  const confirmar = async () => {
    setError('');
    setExitos([]);
    setFallos([]);

    for (const s of servicios) {
      const d = datosDe(s.id);
      if (!d.mascota.trim() || !d.fecha || !d.hora) {
        setError(`Completa el nombre de la mascota, la fecha y la hora de "${s.nombre}".`);
        return;
      }
    }

    setProcesando(true);
    const ok: string[] = [];
    const errores: string[] = [];

    if (medicamentos.length > 0) {
      try {
        const pedido = await crearPedido(medicamentos.map((i) => ({ codigo: i.codigo, cantidad: i.cantidad })));
        ok.push(`Pedido N° ${pedido.id} por ${pesos(pedido.total)}. Se paga y se retira en la clínica.`);
        for (const i of medicamentos) await quitarDelCarrito(i.id);
      } catch (e) {
        errores.push(`Medicamentos: ${e instanceof Error ? e.message : 'no se pudo crear el pedido.'}`);
      }
    }

    for (const s of servicios) {
      const d = datosDe(s.id);
      try {
        const reserva = await crearReserva({
          servicioCodigo: s.codigo,
          mascota: d.mascota.trim(),
          fecha: d.fecha,
          hora: d.hora,
          notas: d.notas.trim() || undefined,
        });
        ok.push(`Reserva N° ${reserva.id}: ${s.nombre}, ${d.fecha} a las ${d.hora}. Queda pendiente de confirmación.`);
        await quitarDelCarrito(s.id);
      } catch (e) {
        errores.push(`${s.nombre}: ${e instanceof Error ? e.message : 'no se pudo reservar.'}`);
      }
    }

    setExitos(ok);
    setFallos(errores);
    setProcesando(false);
    try {
      setItems(await obtenerCarrito());
    } catch {
      // se mantiene la lista actual
    }
  };

  const vacio = !cargando && items.length === 0;

  return (
    <section className="container py-4">
      <h1 className="fw-bold font-serif-vet text-vet-verde mb-1">Mi carrito</h1>
      <p className="text-secondary small mb-4">Revisa tus productos y reservas antes de confirmar.</p>

      {error && <div className="alert alert-danger">{error}</div>}
      {exitos.length > 0 && (
        <div className="alert alert-success">
          <strong>¡Listo!</strong>
          <ul className="mb-2 mt-1">
            {exitos.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <Link to="/mis-compras" className="fw-semibold">Ver mis compras y reservas</Link>
        </div>
      )}
      {fallos.length > 0 && (
        <div className="alert alert-warning">
          <strong>No se pudo completar:</strong>
          <ul className="mb-0 mt-1">
            {fallos.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      {cargando && <p className="text-muted">Cargando carrito...</p>}

      {vacio && !error && exitos.length === 0 && (
        <div className="alert alert-info">
          Tu carrito está vacío. Revisa nuestros <Link to="/medicamentos">medicamentos</Link> o <Link to="/servicios">servicios</Link>.
        </div>
      )}

      {medicamentos.length > 0 && (
        <div className="mb-4">
          <h5 className="fw-bold font-serif-vet text-vet-verde">Medicamentos</h5>
          <div className="table-responsive border rounded-3 shadow-sm">
            <table className="table align-middle mb-0 small">
              <thead className="bg-light text-secondary">
                <tr>
                  <th className="px-3 py-3">PRODUCTO</th>
                  <th>PRECIO</th>
                  <th>CANTIDAD</th>
                  <th>SUBTOTAL</th>
                  <th className="text-end px-3"></th>
                </tr>
              </thead>
              <tbody>
                {medicamentos.map((i) => (
                  <tr key={i.id}>
                    <td className="px-3 fw-semibold">{i.nombre}</td>
                    <td>{pesos(i.precio)}</td>
                    <td>
                      <div className="d-inline-flex align-items-center gap-2">
                        <button className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => cambiarCant(i, i.cantidad - 1)} aria-label={`Menos ${i.nombre}`}>−</button>
                        <span>{i.cantidad}</span>
                        <button className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => cambiarCant(i, i.cantidad + 1)} aria-label={`Más ${i.nombre}`}>+</button>
                      </div>
                    </td>
                    <td className="fw-semibold">{pesos(i.precio * i.cantidad)}</td>
                    <td className="text-end px-3">
                      <button className="btn btn-sm btn-danger py-1 px-2" style={{ fontSize: '0.75rem', backgroundColor: '#a61c1c' }} onClick={() => quitar(i)}>
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {servicios.length > 0 && (
        <div className="mb-4">
          <h5 className="fw-bold font-serif-vet text-vet-verde">Servicios a reservar</h5>
          {servicios.map((s) => {
            const d = datosDe(s.id);
            return (
              <div key={s.id} className="card border-vet rounded-3 shadow-sm p-3 mb-3">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="fw-semibold">{s.nombre}</div>
                    <div className="text-secondary small">{pesos(s.precio)}</div>
                  </div>
                  <button className="btn btn-sm btn-danger py-1 px-2" style={{ fontSize: '0.75rem', backgroundColor: '#a61c1c' }} onClick={() => quitar(s)}>
                    Quitar
                  </button>
                </div>
                <div className="row g-2">
                  <div className="col-12 col-md-4">
                    <label className="form-label small text-secondary mb-1">Nombre de la mascota</label>
                    <input className="form-control form-control-sm" value={d.mascota} onChange={(e) => cambiarDato(s.id, 'mascota', e.target.value)} />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label small text-secondary mb-1">Fecha</label>
                    <input type="date" min={hoyLocal()} className="form-control form-control-sm" value={d.fecha} onChange={(e) => cambiarDato(s.id, 'fecha', e.target.value)} />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label small text-secondary mb-1">Hora</label>
                    <select className="form-select form-select-sm" value={d.hora} onChange={(e) => cambiarDato(s.id, 'hora', e.target.value)}>
                      <option value="">Elegir</option>
                      {HORAS.map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12 col-md-3">
                    <label className="form-label small text-secondary mb-1">Notas (opcional)</label>
                    <input className="form-control form-control-sm" value={d.notas} onChange={(e) => cambiarDato(s.id, 'notas', e.target.value)} />
                  </div>
                </div>
              </div>
            );
          })}
          <p className="text-muted small">Horario de atención: lunes a sábado de 09:00 a 18:00 (domingos cerrado).</p>
        </div>
      )}

      {items.length > 0 && (
        <div className="card border-vet rounded-3 shadow-sm p-4">
          <div className="d-flex justify-content-between"><span>Medicamentos</span><strong>{pesos(totalMedicamentos)}</strong></div>
          <div className="d-flex justify-content-between"><span>Servicios</span><strong>{pesos(totalServicios)}</strong></div>
          <hr />
          <div className="d-flex justify-content-between fs-5"><span>Total</span><strong>{pesos(totalMedicamentos + totalServicios)}</strong></div>
          <p className="text-muted small mt-2 mb-3">El pago se realiza en la clínica, al retirar tus productos o al atender a tu mascota.</p>
          <button
            type="button"
            onClick={confirmar}
            disabled={procesando}
            className="btn text-white fw-semibold py-2"
            style={{ backgroundColor: '#184e36' }}
          >
            {procesando ? 'Procesando...' : 'Confirmar compra y reservas'}
          </button>
        </div>
      )}
    </section>
  );
}
