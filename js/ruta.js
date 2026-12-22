// Decide qué pantalla toca según lo que lleva el enlace.
import { leerRutina, normalizarId } from './rutina.js';

export function leerRuta(hash, catalogo) {
  const rutina = leerRutina(hash, catalogo);
  if (rutina) return { pantalla: 'rutina', rutina };
  const id = normalizarId(hash ?? '');
  if (id === 'ejercicios') return { pantalla: 'catalogo' };
  return { pantalla: 'inicio', roto: id !== '' };
}
