import { useEffect } from 'react';
import { obtenerToken, guardarToken } from './sesion';
import { renovarTokenApi } from './usuariosApi';
import { guardarSesion } from '../data/Usuarios';

const CADA_30_MINUTOS = 30 * 60 * 1000;

// Mantiene la sesión activa: renueva el token al abrir o recargar la página y cada 30 minutos.
// El token dura 2 horas; si ya venció, el servidor responde 401 y http.ts cierra la sesión.
export function useRenovarSesion() {
  useEffect(() => {
    const renovar = () => {
      if (!obtenerToken()) return;
      renovarTokenApi()
        .then(({ token, usuario }) => {
          guardarToken(token);
          guardarSesion(usuario); // también actualiza el rol si el administrador lo cambió
        })
        .catch(() => {
          // sin conexión: se mantiene la sesión actual
        });
    };
    renovar();
    const id = window.setInterval(renovar, CADA_30_MINUTOS);
    return () => window.clearInterval(id);
  }, []);
}
