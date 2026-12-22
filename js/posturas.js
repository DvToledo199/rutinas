// Atajos para describir posturas que se repiten en muchos ejercicios.
import { rad, desde } from './espacio.js';
import { MEDIDAS as M } from './figura.js';

const TRONCO = M.lumbar + M.dorsal;
const PIERNA = M.muslo + M.pierna - 0.05;
const grados = (r) => (r * 180) / Math.PI;

export const mas = (base, cambios) => ({ ...base, ...cambios });

/** De pie, pies a la anchura de la cadera y brazos sueltos. */
export const DE_PIE = { cadera: [-1, 92], torso: 2, piernas: { pie: [10, 0, 11], abre: 8 }, brazos: { hombro: [2, 25], codo: [10, 10] } };

/** Brazos en una dirección del mundo (0 abajo, 90 delante, 180 arriba) aunque el tronco esté inclinado. */
export const brazosHacia = (angulo, torso = 0, codo = angulo) => ({ hombro: [angulo + torso, 0], codo: [codo + torso, 0] });

export const EN_JARRAS = { enCadera: [5, 14, 14], codos: [-0.6, 0, 1], pulgar: [-1, 0, 0] };
export const AL_PECHO = { enPecho: [21, 20, 3], codos: [0, -1, 0.7], pulgar: [-0.3, 1, 0] };
export const EN_LA_CABEZA = { enPecho: [2, 51, 13], codos: [-0.1, 0.1, 1], pulgar: [0, -1, 0] };

/** Cuerpo recto como una tabla sobre las puntas de los pies. `hombro` es la altura de los hombros. */
export function tabla(pieX, hombro, { talon = 78, z = 8 } = {}) {
  const [c, s] = [Math.cos(rad(talon)), Math.sin(rad(talon))];
  const tobillo = [pieX - M.bola * c + M.tobillo * s, M.bola * s + M.tobillo * c];
  const subida = Math.asin((hombro - tobillo[1]) / (PIERNA + TRONCO));
  return {
    cadera: [tobillo[0] + Math.cos(subida) * PIERNA, tobillo[1] + Math.sin(subida) * PIERNA],
    torso: 90 - grados(subida),
    piernas: { pie: [pieX, 0, z], talon },
  };
}

/** Tumbado boca arriba con los hombros en el suelo; la cabeza queda a la izquierda. */
export function bocaArriba(alturaCadera = 11, hombroX = -47) {
  const sube = Math.asin((alturaCadera - 11) / TRONCO);
  return { cadera: [hombroX + Math.cos(sube) * TRONCO, alturaCadera], torso: -90 - grados(sube), cabeza: grados(sube) };
}

/** Cuerpo recto boca arriba apoyado en los talones. */
export function recostado(talonX, hombro) {
  const subida = Math.asin((hombro - 8) / (PIERNA + TRONCO));
  return { cadera: [talonX - Math.cos(subida) * PIERNA, 8 + Math.sin(subida) * PIERNA], torso: grados(subida) - 90, piernas: { cadera: [0, 0], rodilla: [0, 0], punta: 8 } };
}

/** A cuatro apoyos: rodillas bajo la cadera, manos bajo los hombros. */
export const A_CUATRO = { cadera: [0, 50], torso: 80.8, piernas: { cadera: [80.8, 0], rodilla: [-9.2, 0], punta: 78 }, brazos: { palma: [46, 0, 17] } };

/** Tumbado de lado, de cara a quien mira, con la cabeza a la derecha. */
export const DE_LADO = { cadera: [0, 18.5, 0], cuerpo: { arriba: [1, 0.05, 0], frente: [0, 0, 1] }, ladeo: 9 };

export const CADERA = (e) => e.pelvis.centro;
export const PECHO = (e) => e.pecho.centro;
export const PUNO_D = (e) => e.D.puno;
export const PUNO_I = (e) => e.I.puno;
export const TOBILLO_D = (e) => e.D.tobillo;
export const TOBILLO_I = (e) => e.I.tobillo;
export const punto = (m, f, u, r = 0) => desde(m.centro ?? m.cintura, [m.frente, f], [m.arriba, u], [m.derecha, r]);

/** Curva suave entre dos puntos para una flecha, tirando hacia `por`. */
export const arco = (a, por, b) => Array.from({ length: 17 }, (_, i) => {
  const t = i / 16;
  return [0, 1, 2].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * por[k] + t ** 2 * b[k]);
});
