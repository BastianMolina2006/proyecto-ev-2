import { useEffect, useState } from 'react';
import { listarMedicamentos } from '../../servicios/inventarioApi';
import { listarPedidos } from '../../servicios/pedidosApi';

export default function VistaVendedor() {
  const [vista, setVista] = useState<'productos' | 'pedidos'>('productos');
  const [productos, setProductos] = useState<any[]>([]);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [prodSel, setProdSel] = useState<any | null>(null);
  const [ordenSel, setOrdenSel] = useState<any | null>(null);

  useEffect(() => {
    listarMedicamentos().then(setProductos).catch(() => setProductos([]));
    listarPedidos().then(setPedidos).catch(() => setPedidos([]));
  }, []);

  return (
    <main className="container-fluid py-4">
      <div className="row">
        {/* Panel lateral con únicamente las 2 opciones permitidas */}
        <aside className="col-md-3 col-lg-2 mb-3">
          <div className="list-group shadow-sm">
            <div className="list-group-item bg-success text-white fw-bold">Panel Vendedor</div>
            <button
              type="button"
              className={`list-group-item list-group-item-action ${vista === 'productos' ? 'active' : ''}`}
              onClick={() => { setVista('productos'); setOrdenSel(null); }}
            >
              Productos
            </button>
            <button
              type="button"
              className={`list-group-item list-group-item-action ${vista === 'pedidos' ? 'active' : ''}`}
              onClick={() => { setVista('pedidos'); setProdSel(null); }}
            >
              Órdenes / Pedidos
            </button>
          </div>
        </aside>

        {/* Área de visualización (solo lectura) */}
        <section className="col-md-9 col-lg-10">
          {vista === 'productos' ? (
            <div className="card shadow-sm p-3">
              <h2 className="h4 mb-3">Productos (Lista y Detalle)</h2>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Código</th>
                      <th>Nombre</th>
                      <th>Categoría</th>
                      <th>Stock</th>
                      <th>Precio</th>
                      <th>Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productos.map((p) => (
                      <tr key={p.codigo}>
                        <td>{p.codigo}</td>
                        <td>{p.nombre}</td>
                        <td>{p.categoria}</td>
                        <td>{p.stock}</td>
                        <td>${Number(p.precio).toLocaleString('es-CL')}</td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => setProdSel(p)}>
                            Ver detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {prodSel && (
                <div className="alert alert-info mt-3 mb-0">
                  <div className="d-flex justify-content-between">
                    <strong>{prodSel.nombre} ({prodSel.codigo})</strong>
                    <button className="btn-close" onClick={() => setProdSel(null)} />
                  </div>
                  <p className="mb-1 mt-2"><strong>Principio activo:</strong> {prodSel.principio}</p>
                  <p className="mb-1"><strong>Presentación:</strong> {prodSel.presentacion}</p>
                  <p className="mb-0"><strong>Especie:</strong> {prodSel.especie}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="card shadow-sm p-3">
              <h2 className="h4 mb-3">Órdenes / Pedidos (Lista y Detalle)</h2>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Orden</th>
                      <th>Fecha</th>
                      <th>Usuario ID</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th>Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidos.map((o) => (
                      <tr key={o.id}>
                        <td>#{o.id}</td>
                        <td>{o.fecha}</td>
                        <td>{o.usuarioId}</td>
                        <td>${Number(o.total).toLocaleString('es-CL')}</td>
                        <td><span className="badge bg-secondary">{o.estado}</span></td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => setOrdenSel(o)}>
                            Ver detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {ordenSel && (
                <div className="alert alert-secondary mt-3 mb-0">
                  <div className="d-flex justify-content-between">
                    <strong>Detalle Orden #{ordenSel.id}</strong>
                    <button className="btn-close" onClick={() => setOrdenSel(null)} />
                  </div>
                  <ul className="mt-2 mb-0">
                    {(ordenSel.detalles || []).map((d: any, i: number) => (
                      <li key={i}>
                        {d.nombreProducto || d.codigoProducto} — Cantidad: {d.cantidad} — Subtotal: ${Number(d.subtotal).toLocaleString('es-CL')}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}