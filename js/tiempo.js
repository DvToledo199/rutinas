// El ritmo del dibujo: en qué punto del movimiento está el muñeco en cada segundo.
import { mezclar } from './espacio.js';

const TRAMO = 1.25;
const PAUSA = 0.4;

/** Separa derecha e izquierda para poder mezclar una postura simétrica con otra que no lo es. */
const porLados = ({ brazos, piernas, ...pose }) => ({
  ...pose,
  ...((brazos ?? pose.brazoD) && { brazoD: pose.brazoD ?? brazos, brazoI: pose.brazoI ?? brazos }),
  ...((piernas ?? pose.piernaD) && { piernaD: pose.piernaD ?? piernas, piernaI: pose.piernaI ?? piernas }),
});

const suave = (t) => (1 - Math.cos(Math.PI * t)) / 2;

/** Tramos por los que pasa el dibujo antes de repetirse. */
export function linea({ poses, ciclo = false, ritmo = [], pausa = PAUSA }) {
  const n = poses.length;
  if (n < 2) return { tramos: [], total: 0 };
  const ida = Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
  const vuelta = ciclo ? [[n - 1, 0]] : ida.map(([a, b]) => [b, a]).reverse();
  let inicio = 0;
  const tramos = [...ida, ...vuelta].map(([de, a], i) => {
    const tramo = { de, a, inicio, dura: ritmo[i] ?? TRAMO, espera: Array.isArray(pausa) ? pausa[i] : pausa };
    inicio += tramo.dura + tramo.espera;
    return tramo;
  });
  return { tramos, total: inicio };
}

/** Postura y tramo del dibujo cuando han pasado tantos segundos. */
export function momento(ejercicio, segundos) {
  const { tramos, total } = linea(ejercicio);
  if (!tramos.length) return { pose: ejercicio.poses[0], tramo: null, avance: 0 };
  const s = segundos % total;
  const indice = tramos.findIndex((t) => s < t.inicio + t.dura + t.espera);
  const tramo = tramos[indice];
  const avance = suave(Math.min(1, (s - tramo.inicio) / tramo.dura));
  return { pose: mezclar(porLados(ejercicio.poses[tramo.de]), porLados(ejercicio.poses[tramo.a]), avance), tramo: indice, avance };
}

/**
 * Los ejercicios que se aguantan van a la par de la cuenta: mientras te colocas se ve cómo llegar, luego se quedan quietos y al acabar bajan.
 * Devuelve qué se dibuja en esa fase y desde qué segundo.
 */
export function alCompas(ejercicio, fase) {
  if (fase === 'aguanta') return { dibujo: { ...ejercicio, poses: [ejercicio.poses.at(-1)] }, desde: 0 };
  return { dibujo: ejercicio, desde: fase === 'colocate' ? 0 : linea(ejercicio).tramos[1].inicio };
}
