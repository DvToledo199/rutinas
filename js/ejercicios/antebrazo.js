import { DE_PIE, mas, PUNO_D } from '../posturas.js';
import { caja, cilindro, mancuerna, tubo } from '../material.js';
import { desde } from '../espacio.js';

// Sentado con el antebrazo derecho apoyado en una mesa y la mano fuera del borde.
const MESA = 83;
const sentado = { cadera: [-10, 56], torso: 8, cabeza: 10, piernas: { pie: [28, 0, 12] }, brazoI: { agarre: [20, 88, 9], pulgar: [0, 0, -1], codos: [0, -0.6, 1] } };
const antebrazo = (extra) => ({ hombro: [68, 8], codo: [98, 0], pulgar: [0, 0, -1], ...extra });
const mesa = ({ hasta = 45 } = {}) => [
  caja({ x: hasta - 30, y: MESA - 5, z: 6, largo: 60, ancho: 74, alto: 5, color: 'madera', prof: 20 }),
];
// La mesa tapa las piernas; los dos brazos van por delante de la mesa.
const EN_LA_MESA = { brazoI: 45, brazoD: 60 };
const cerca = (e) => [[desde(e.D.codo, [[1, 0, 0], 2]), 10], [e.D.puno, 23], [desde(e.D.codo, [[0, 1, 0], 14]), 4]];
const CAMARA = { giro: 26, alto: 14 };
const ligera = (e) => mancuerna(e, 'D', { r: 3.6 });
const OTRA_MANO = { pulgar: [0, 0, -1], codos: [0, -0.4, 1] };

export default {
  'muneca-firme': {
    nombre: 'Muñeca firme sin moverla', alias: ['isometrico-muneca'], zona: 'antebrazo', material: ['mancuernas'], unidad: 'segundos', defecto: 30, lados: 'brazo',
    claves: ['Antebrazo apoyado, palma hacia abajo.', 'Mantén la mano en línea, sin moverla.', 'Respira y aguanta.'],
    evita: 'Que la mano se vaya cayendo.',
    camara: CAMARA, acercar: EN_LA_MESA, esterilla: false, primerPlano: cerca,
    poses: [{ ...sentado, brazoD: antebrazo({ dobla: 8 }) }],
    objetos: (e) => [...mesa(), ...ligera(e)],
    guias: (e) => [[desde(e.D.codo, [[0, 1, 0], 11]), desde(e.D.puno, [[0, 1, 0], 11], [[1, 0, 0], 8])]],
  },
  'bajar-muneca': {
    nombre: 'Bajar la muñeca despacio', alias: ['excentrico-muneca', 'extension-muneca'], zona: 'antebrazo', material: ['mancuernas'], unidad: 'reps', defecto: 10, lados: 'brazo',
    claves: ['Palma hacia abajo, mano fuera de la mesa.', 'Baja la mano en 4 segundos.', 'Súbela con ayuda de la otra mano.'],
    evita: 'Dejarla caer de golpe.',
    camara: CAMARA, acercar: EN_LA_MESA, esterilla: false, primerPlano: cerca, ciclo: true, ritmo: [0.5, 3, 0.5, 1.1], pausa: [0.1, 0.2, 0.1, 0.3],
    poses: [
      { ...sentado, brazoD: antebrazo({ dobla: 46 }), brazoI: { ...OTRA_MANO, agarre: [45, 86, -7] } },
      { ...sentado, brazoD: antebrazo({ dobla: 46 }), brazoI: { ...OTRA_MANO, agarre: [22, 88, 6] } },
      { ...sentado, brazoD: antebrazo({ dobla: -46 }), brazoI: { ...OTRA_MANO, agarre: [22, 88, 6] } },
      { ...sentado, brazoD: antebrazo({ dobla: -46 }), brazoI: { ...OTRA_MANO, agarre: [45, 78, -7] } },
    ],
    objetos: (e) => [...mesa(), ...ligera(e)],
    flechas: [{ sigue: PUNO_D, lejos: [9, 0, 0], en: [1, 3] }],
  },
  'giros-antebrazo': {
    nombre: 'Giros de antebrazo con martillo', alias: ['pronosupinacion', 'giros-martillo'], zona: 'antebrazo', material: ['martillo'], unidad: 'reps', defecto: 10, lados: 'brazo',
    claves: ['Antebrazo apoyado, coge el martillo.', 'Gira la mano despacio a un lado y a otro.', 'Cuanto más cerca de la cabeza, más fácil.'],
    evita: 'Mover el codo o el hombro.',
    camara: { giro: 58, alto: 20 }, acercar: EN_LA_MESA, esterilla: false, ritmo: [1.9, 1.9], pausa: 0.25,
    primerPlano: (e) => [[desde(e.D.codo, [[1, 0, 0], 8]), 9], [desde(e.D.puno, [e.D.pulgar, 24]), 9], [desde(e.D.puno, [[0, 1, 0], 27]), 4]],
    poses: [{ ...sentado, brazoD: antebrazo({ pulgar: [0, 1, 0], rota: -72 }) }, { ...sentado, brazoD: antebrazo({ pulgar: [0, 1, 0], rota: 72 }) }],
    objetos: (e) => {
      const { puno, pulgar, dedos, palma } = e.D;
      const p = (k, d = 0) => desde(puno, [pulgar, k], [palma, 1.4], [dedos, d]);
      return [...mesa(), tubo(p(-7), p(23), 1.3, 'madera', { junto: 'brazoD', delante: false }), cilindro(p(23, -5.5), p(23, 6), 2.4, 'hierro', { junto: 'brazoD', delante: true })];
    },
    flechas: [{ sigue: (e) => desde(e.D.puno, [e.D.pulgar, 33]) }],
  },
  'apretar-toalla': {
    nombre: 'Apretar una toalla', alias: ['agarre-toalla', 'apretar-pelota'], zona: 'antebrazo', material: ['toalla'], unidad: 'reps', defecto: 10, lados: 'brazo',
    claves: ['Enrolla una toalla pequeña.', 'Aprieta 5 segundos.', 'Suelta del todo y repite.'],
    evita: 'Doblar la muñeca al apretar.',
    camara: { giro: 34, alto: 18 }, acercar: EN_LA_MESA, esterilla: false, primerPlano: (e) => [[desde(e.D.codo, [[1, 0, 0], 6]), 9], [e.D.puno, 17]],
    ritmo: [0.9, 0.9], pausa: [1.2, 0.4],
    poses: [{ ...sentado, brazoD: antebrazo({ pulgar: [0, 1, 0] }), aprieta: 0 }, { ...sentado, brazoD: antebrazo({ pulgar: [0, 1, 0] }), aprieta: 1 }],
    objetos: (e, pose) => {
      const r = 4 - 1.1 * pose.aprieta;
      const p = (k) => desde(e.D.puno, [e.D.pulgar, k], [e.D.palma, 1.6]);
      return [...mesa(), tubo(p(-4), p(4), r, 'toalla', { junto: 'brazoD', delante: false }), ...[1, -1].map((s) => cilindro(p(4 * s), p(9.5 * s), 4.2, 'toalla', { junto: 'brazoD', delante: s > 0 }))];
    },
    flechas: [1, -1].map((s) => ({ en: 0, fija: (e) => [desde(e.D.puno, [e.D.dedos, 17 * s + (s < 0 ? 1 : 0)], [[0, 1, 0], s < 0 ? 8 : 2]), desde(e.D.puno, [e.D.dedos, 9.5 * s], [[0, 1, 0], s < 0 ? 3 : 1])] })),
  },
  'estirar-antebrazo': {
    nombre: 'Estirar el antebrazo', alias: ['estiramiento-antebrazo'], zona: 'antebrazo', material: [], unidad: 'segundos', defecto: 30, lados: 'brazo',
    claves: ['Brazo estirado, palma hacia abajo.', 'La otra mano dobla la muñeca hacia ti.', 'Nota el tirante, sin forzar.'],
    evita: 'Dar tirones.',
    camara: { giro: 22, alto: 8 }, esterilla: false,
    primerPlano: (e) => [[e.cabeza.centro, 14], [e.D.puno, 28], [desde(e.pelvis.centro, [[0, 1, 0], 8]), 14]],
    poses: [mas(DE_PIE, {
      cabeza: 8, giro: 20, mira: -14, brazoD: { hombro: [80, -28], codo: [82, -28], pulgar: [0, 0, -1], dobla: -72, abierta: true },
      brazoI: { agarre: [54, 118, -6], pulgar: [0.2, 1, 0], codos: [0, -1, 0.5] },
    })],
    flechas: [{ fija: () => [[80, 112, 6], [64, 116, 6]] }],
    guias: (e) => [[desde(e.D.hombro, [[0, 1, 0], 13]), desde(e.D.muneca, [[0, 1, 0], 10])]],
  },
};
