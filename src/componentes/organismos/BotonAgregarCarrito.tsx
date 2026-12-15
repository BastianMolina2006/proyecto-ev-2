import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { obtenerSesionActiva } from '../../data/Usuarios';
import { agregarAlCarrito } from '../../servicios/carritoApi';

interface BotonAgregarCarritoProps {
  tipo: 'MEDICAMENTO' | 'SERVICIO';
  codigo: string;
  deshabilitado?: boolean;
}

// Botón "Agregar al carrito". Si no hay sesión iniciada, lleva al login.
export default function BotonAgregarCarrito({ tipo, codigo, deshabilitado = false }: BotonAgregarCarritoProps) {
  const navigate = useNavigate();
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [agregando, setAgregando] = useState(false);

  const agregar = async () => {
    if (!obtenerSesionActiva()) {
      navigate('/login');
      return;
    }
    setAgregando(true);
    setMensaje('');
    setError('');
    try {
      await agregarAlCarrito(tipo, codigo, tipo === 'MEDICAMENTO' ? cantidad : 1);
      setMensaje(tipo === 'MEDICAMENTO' ? 'Agregado al carrito.' : 'Servicio agregado. Elige la fecha y hora en tu carrito.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo agregar al carrito.');
    } finally {
      setAgregando(false);
    }
  };

  return (
    <div className="mt-4 pt-3 border-top">
      <div className="d-flex align-items-center gap-2 flex-wrap">
        {tipo === 'MEDICAMENTO' && (
          <input
            type="number"
            min={1}
            value={cantidad}
            onChange={(e) => setCantidad(Math.max(1, Number(e.target.value) || 1))}
            className="form-control form-control-sm"
            style={{ width: '80px' }}
            aria-label="Cantidad"
            disabled={deshabilitado}
          />
        )}
        <button
          type="button"
          onClick={agregar}
          disabled={deshabilitado || agregando}
          className="btn text-white fw-semibold px-4"
          style={{ backgroundColor: '#184e36' }}
        >
          {deshabilitado ? 'Sin stock' : agregando ? 'Agregando...' : tipo === 'MEDICAMENTO' ? '🛒 Agregar al carrito' : '📅 Reservar este servicio'}
        </button>
      </div>
      {mensaje && (
        <div className="alert alert-success py-2 mt-3 mb-0 small">
          {mensaje} <Link to="/carrito" className="fw-semibold">Ver carrito</Link>
        </div>
      )}
      {error && <div className="alert alert-danger py-2 mt-3 mb-0 small">{error}</div>}
    </div>
  );
}
