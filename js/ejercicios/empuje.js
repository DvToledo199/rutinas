import { bocaArriba, tabla, mas, CADERA, PECHO, PUNO_D } from '../posturas.js';
import { banqueta, mancuernas, maquina, cojin, tubo } from '../material.js';
import { desde, cruz, unitario, resta, por } from '../espacio.js';

const TUMBADO = [-98, 78, 40];
const alta = tabla(-86, 56);
const abajo = tabla(-86, 19);
const alzada = tabla(-59, 95);
const alzadaAbajo = tabla(-59, 58);
const MANOS = { palma: [44, 0, 23] };
const EN_BANQUETA = { palma: [58, 42, 22] };
const rodillas = (hombro) => {
  const sube = Math.asin((hombro - 6) / 91);
  const torso = 90 - (sube * 180) / Math.PI;
  return { cadera: [-50 + Math.cos(sube) * 44, 6 + Math.sin(sube) * 44], torso, cabeza: -8, piernas: { cadera: [0, 4], rodilla: [torso - 112, 0], punta: 40 } };
};
const boca = bocaArriba(11);
const sentado = { cadera: [0, 58], torso: -2, piernas: { pie: [50, 0, 16] } };

export default {
  flexion: {
    nombre: 'Flexiones', alias: ['flexiones-de-pecho', 'push-up'], zona: 'pecho', material: [], unidad: 'reps', defecto: 10,
    claves: ['Manos algo más abiertas que los hombros.', 'Baja con el cuerpo recto.', 'Codos hacia atrás, no en cruz.'],
    evita: 'Que se hunda la cadera.',
    esterilla: TUMBADO,
    poses: [
      mas(alta, { cabeza: -8, brazos: MANOS }),
      mas(abajo, { cabeza: -8, brazos: { ...MANOS, codos: [-1, 0.4, 0.8] } }),
    ],
    flechas: [{ sigue: PECHO, lejos: [-12, 27, 0] }],
  },
  'flexion-rodillas': {
    nombre: 'Flexiones con rodillas apoyadas', zona: 'pecho', material: [], unidad: 'reps', defecto: 12,
    claves: ['Rodillas en el suelo, pies en el aire.', 'Recto desde la cabeza hasta las rodillas.', 'Baja el pecho entre las manos.'],
    evita: 'Dejar el culo arriba.',
    esterilla: [-84, 72, 40],
    poses: [
      { ...rodillas(56), brazos: { palma: [28, 0, 23] } },
      { ...rodillas(19), brazos: { palma: [28, 0, 23], codos: [-1, 0.4, 0.8] } },
    ],
    flechas: [{ sigue: PECHO, lejos: [-10, 27, 0] }],
  },
  'flexion-inclinada': {
    nombre: 'Flexiones en la banqueta', alias: ['flexiones-inclinadas'], zona: 'pecho', material: ['banqueta'], unidad: 'reps', defecto: 12,
    claves: ['Manos en el borde de la banqueta.', 'Baja el pecho hasta casi tocarla.', 'Más fácil que en el suelo.'],
    evita: 'Doblar la cadera.',
    esterilla: [-78, 90, 42],
    poses: [
      mas(alzada, { cabeza: -6, brazos: EN_BANQUETA }),
      mas(alzadaAbajo, { cabeza: -6, brazos: { ...EN_BANQUETA, codos: [-1, 0.5, 0.8] } }),
    ],
    objetos: () => [banqueta({ x: 68, ancho: 62 })],
    flechas: [{ sigue: PECHO, lejos: [-14, 32, 0] }],
  },
  'fondos-banqueta': {
    nombre: 'Fondos en la banqueta', alias: ['fondos', 'fondos-triceps', 'dips'], zona: 'pecho', material: ['banqueta'], unidad: 'reps', defecto: 10,
    claves: ['Manos en el borde, dedos hacia delante.', 'Baja con la espalda cerca de la banqueta.', 'Sube estirando los brazos.'],
    evita: 'Bajar tanto que moleste el hombro.',
    esterilla: [-66, 72, 42],
    poses: [
      { cadera: [0, 48], torso: -2, piernas: { pie: [52, 0, 10] }, brazos: { palma: [-20, 42, 21], codos: [-1, 0.2, 0.1] } },
      { cadera: [2, 25], torso: -3, piernas: { pie: [52, 0, 10] }, brazos: { palma: [-20, 42, 21], codos: [-1, 0.5, 0.1] } },
    ],
    objetos: () => [banqueta({ x: -36, ancho: 62 })],
    flechas: [{ sigue: CADERA, lejos: [30, 32, 0] }],
  },
  'press-suelo': {
    nombre: 'Press de pecho en el suelo', alias: ['press-pecho', 'floor-press', 'press-banca'], zona: 'pecho', material: ['mancuernas'], unidad: 'reps', defecto: 10,
    claves: ['Tumbado, rodillas dobladas.', 'Baja hasta que los codos toquen el suelo.', 'Sube hasta estirar los brazos.'],
    evita: 'Golpear el suelo con los codos.',
    esterilla: [-88, 70, 46],
    poses: [
      { ...boca, piernas: { pie: [46, 0, 11] }, brazos: { hombro: [54, 102], codo: [90, 0], pulgar: [0, 0, -1] } },
      { ...boca, piernas: { pie: [46, 0, 11] }, brazos: { hombro: [88, 2], codo: [90, -3], pulgar: [0, 0, -1] } },
    ],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: PUNO_D, lejos: [-20, 2, 0] }],
  },
  contractora: {
    nombre: 'Contractora de pecho en máquina', alias: ['pec-deck', 'aperturas-maquina', 'maquina-pecho'], zona: 'pecho', material: ['maquina'], unidad: 'reps', defecto: 12,
    claves: ['Codos en ángulo recto, a la altura del pecho.', 'Junta los codos delante de ti.', 'Abre despacio, sin soltar de golpe.'],
    evita: 'Empujar con las manos en vez de con los codos.',
    camara: { giro: 58, alto: 12 }, esterilla: [-56, 66, 52],
    poses: [
      { ...sentado, brazos: { hombro: [86, 78], codo: [180, 0], pulgar: [0, 0, -1] } },
      { ...sentado, brazos: { hombro: [86, -6], codo: [180, 0], pulgar: [-1, 0, 0] } },
    ],
    objetos: (e) => [
      maquina({ x: -34, alto: 190 }),
      cojin([[-6, 45, 14], [26, 45, 14]], 3.6), cojin([[-16, 62, 12], [-17, 116, 12]], 3.6), tubo([4, 42, 0], [4, 4, 0], 3, 'metal', { capa: 'detras' }),
      ...['D', 'I'].flatMap((l) => {
        const signo = l === 'D' ? 1 : -1;
        const brazo = unitario(resta(e[l].codo, e[l].hombro));
        const haciaDentro = por(cruz([0, 1, 0], brazo), signo);
        const p = (k, d = 8.4) => desde(e[l].codo, [[0, 1, 0], k], [haciaDentro, d]);
        const eje = [-6, 174, 15 * signo];
        const esquina = [p(0, 8)[0], 174, p(0, 8)[2]];
        return [
          tubo(eje, esquina, 2, 'metal', { junto: `brazo${l}`, delante: false }),
          tubo(esquina, p(26), 2, 'metal', { junto: `brazo${l}`, delante: false }),
          tubo(p(1), p(27), 4.6, 'acolchado', { junto: `brazo${l}`, delante: true }),
        ];
      }),
    ],
    flechas: [{ sigue: (e) => e.D.codo, lejos: [4, -13, 0] }, { sigue: (e) => e.I.codo, lejos: [4, -13, 0] }],
  },
};
