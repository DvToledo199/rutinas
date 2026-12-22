// Las frases que se ven en pantalla.
import { MATERIAL } from './ejercicios.js';

const plural = (n, uno, varios) => (n === 1 ? uno : varios);

function tiempo(segundos) {
  if (segundos < 60) return `${segundos} segundos`;
  const [m, s] = [Math.floor(segundos / 60), segundos % 60];
  return `${m} ${plural(m, 'minuto', 'minutos')}${s ? ` y ${s} s` : ''}`;
}

/** «8 por pierna», «40 segundos», «De 8 a 10 repeticiones»... */
export function cantidad({ cantidad: n, unidad, lados }) {
  const por = lados ? ` por ${lados}` : '';
  if (unidad === 'segundos') return tiempo(n) + por;
  if (n === 'max') return `Todas las que puedas${por}`;
  const [desde, hasta] = String(n).split('-');
  const cuantas = hasta ? `De ${desde} a ${hasta}` : desde;
  return cuantas + (por || ` ${plural(Number(n), 'repetición', 'repeticiones')}`);
}

/** «Piernas, ronda 2 de 3» */
export function dondeEstoy({ bloques }, { bloque, ronda, rondas }) {
  const nombre = bloques[bloque].nombre || (bloques.length > 1 ? `Bloque ${bloque + 1}` : '');
  const vuelta = rondas > 1 ? `ronda ${ronda} de ${rondas}` : '';
  const frase = [nombre, vuelta].filter(Boolean).join(', ');
  return frase.charAt(0).toUpperCase() + frase.slice(1);
}

const enMedioDeFrase = (nombre) => (/^\p{Lu}{2}/u.test(nombre) ? nombre : nombre.charAt(0).toLowerCase() + nombre.slice(1));

export function loSiguiente(pasos, i) {
  const paso = pasos[i + 1];
  if (!paso) return 'Es el último';
  return `Después: ${paso.tipo === 'descanso' ? `descansas ${pausa(paso.segundos)}` : enMedioDeFrase(paso.ejercicio.nombre)}`;
}

export function minutos(segundos) {
  const m = Math.max(1, Math.round(segundos / 60));
  return `${m} ${plural(m, 'minuto', 'minutos')}`;
}

export const reloj = (s) => (s < 100 ? String(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

const ORDEN = { lado: ['Primer lado', 'Segundo lado'], brazo: ['Primer brazo', 'Segundo brazo'], pierna: ['Primera pierna', 'Segunda pierna'] };

/** Lo que dice el cronómetro en cada momento. */
export function enFase({ fase, lado }, { lados, quieto }) {
  if (fase === 'colocate') return 'Colócate';
  if (fase === 'cambia') return `Cambia de ${lados}`;
  if (fase === 'fin') return 'Hecho';
  if (lados) return ORDEN[lados][lado - 1];
  return quieto ? 'Aguanta' : 'En marcha';
}

const pausa = (segundos) => (segundos === 60 ? '60 segundos' : tiempo(segundos));

/** Título y detalle de un bloque: «Piernas» y «3 rondas con 60 segundos de descanso». */
export function cabeceraDeBloque(bloques, i) {
  const { nombre, rondas, descanso } = bloques[i];
  const cuantas = `${rondas} ${plural(rondas, 'ronda', 'rondas')}`;
  if (nombre || bloques.length > 1) {
    const con = rondas === 1 ? '' : descanso ? ` con ${pausa(descanso)} de descanso` : ' sin descanso';
    return { titulo: nombre || `Bloque ${i + 1}`, detalle: cuantas + con };
  }
  const detalle = rondas === 1 ? '' : descanso ? `${pausa(descanso)} de descanso entre rondas` : 'Sin descanso entre rondas';
  return { titulo: cuantas, detalle };
}

export function sobreElEjercicio({ material }) {
  const cosas = material.map((m) => enMedioDeFrase(MATERIAL[m]));
  return cosas.length ? `Necesitas: ${cosas.join(', ')}.` : 'Sin material.';
}
