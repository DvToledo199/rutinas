import { recostado, mas, DE_PIE, CADERA, PECHO, PUNO_D } from '../posturas.js';
import { banqueta, barra, cable, goma, mancuerna, maquina, trx, tubo, cojin, anclaje } from '../material.js';

const ATRAS = { giro: -42, alto: 7 };
const ALFOMBRA = [-40, 44, 38];
const piernasColgando = (a) => ({ cadera: [a, 0], rodilla: [a - 42, 0], punta: 40 });
const dominada = (z, pulgar, codos) => [
  { cadera: [-4, 117.6], torso: 2, piernas: piernasColgando(0), brazos: { agarre: [4, 225, z], pulgar, codos: [0.6, 0, 0.8] } },
  { cadera: [-8, 168], torso: -8, cabeza: -14, piernas: piernasColgando(6), brazos: { agarre: [4, 225, z], pulgar, codos } },
];
const cintas = [-46, 226];

export default {
  dominada: {
    nombre: 'Dominadas', alias: ['pull-up', 'dominadas-pronas'], zona: 'espalda', material: ['barra'], unidad: 'reps', defecto: 6,
    claves: ['Palmas hacia delante, manos abiertas.', 'Lleva el pecho hacia la barra.', 'Baja hasta estirar los brazos.'],
    evita: 'Balancearte para subir.',
    camara: ATRAS, esterilla: ALFOMBRA,
    poses: dominada(28, [0, 0, -1], [0.1, -1, 0.75]),
    objetos: () => barra({ x: 4, y: 225, manos: 28 }),
    flechas: [{ sigue: CADERA, lejos: [-10, 4, 34] }],
  },
  'dominada-supina': {
    nombre: 'Dominadas con palmas hacia ti', alias: ['chin-up', 'dominadas-supinas'], zona: 'espalda', material: ['barra'], unidad: 'reps', defecto: 6,
    claves: ['Palmas mirándote, manos a la anchura del hombro.', 'Sube hasta pasar la barbilla.', 'Baja controlando.'],
    evita: 'Quedarte a medio recorrido.',
    camara: ATRAS, esterilla: ALFOMBRA,
    poses: dominada(17, [0, 0, 1], [0.7, -1, 0.1]),
    objetos: () => barra({ x: 4, y: 225, manos: 17 }),
    flechas: [{ sigue: CADERA, lejos: [-10, 4, 34] }],
  },
  colgarse: {
    nombre: 'Colgarse de la barra', alias: ['colgado', 'dead-hang'], zona: 'espalda', material: ['barra'], unidad: 'segundos', defecto: 20,
    claves: ['Agarra la barra con toda la mano.', 'Hombros lejos de las orejas.', 'Cuerpo quieto y respira.'],
    evita: 'Soltarte de golpe: baja con los pies.',
    camara: ATRAS, esterilla: ALFOMBRA,
    poses: [dominada(24, [0, 0, -1])[0]],
    objetos: () => barra({ x: 4, y: 225, manos: 24 }),
  },
  'remo-trx': {
    nombre: 'Remo en TRX', alias: ['remo-invertido', 'trx'], zona: 'espalda', material: ['trx'], unidad: 'reps', defecto: 10,
    claves: ['Boca arriba, agarrado a las cintas.', 'Tira hasta llevar el pecho a las manos.', 'Cuerpo recto como una tabla.'],
    evita: 'Dejar caer la cadera.',
    esterilla: [-88, 78, 40],
    poses: [
      { ...recostado(60, 43), cabeza: 10, brazos: { agarre: [-66, 102, 15], pulgar: [-1, 0, 0] } },
      { ...recostado(60, 96), cabeza: 10, brazos: { agarre: [-24, 99, 19], pulgar: [-1, 0.6, 0], codos: [0.5, -1, 0.35] } },
    ],
    objetos: (e) => trx(e, cintas),
    flechas: [{ sigue: PECHO, lejos: [30, 14, 0] }],
  },
  'remo-mancuerna': {
    nombre: 'Remo con mancuerna', alias: ['remo-a-una-mano'], zona: 'espalda', material: ['mancuernas', 'banqueta'], unidad: 'reps', defecto: 10, lados: 'brazo',
    claves: ['Una mano apoyada en la banqueta.', 'Lleva la mancuerna hacia la cadera.', 'El codo sube pegado al cuerpo.'],
    evita: 'Girar el cuerpo para subirla.',
    esterilla: [-58, 78, 40],
    poses: [
      { cadera: [-14, 80], torso: 72, cabeza: -10, piernaD: { pie: [-16, 0, 12] }, piernaI: { pie: [18, 0, 10] }, brazoI: { palma: [44, 42, 17] }, brazoD: { agarre: [31, 35, 20], pulgar: [1, 0, 0] } },
      { cadera: [-14, 80], torso: 70, cabeza: -10, giro: 6, piernaD: { pie: [-16, 0, 12] }, piernaI: { pie: [18, 0, 10] }, brazoI: { palma: [44, 42, 17] }, brazoD: { agarre: [8, 76, 22], pulgar: [1, 0, 0] } },
    ],
    objetos: (e) => [banqueta({ x: 52 }), ...mancuerna(e, 'D')],
    flechas: [{ sigue: PUNO_D, lejos: [-14, -4, 10] }],
  },
  'remo-goma': {
    nombre: 'Remo con goma', zona: 'espalda', material: ['goma'], unidad: 'reps', defecto: 15,
    claves: ['Goma sujeta delante, a la altura del pecho.', 'Tira llevando los codos hacia atrás.', 'Junta las paletillas al final.'],
    evita: 'Subir los hombros hacia las orejas.',
    esterilla: [-46, 96, 38],
    poses: [
      mas(DE_PIE, { cadera: [-8, 86], torso: 4, brazos: { agarre: [51, 118, 10], pulgar: [0, 1, 0] } }),
      mas(DE_PIE, { cadera: [-8, 86], torso: 0, brazos: { agarre: [12, 112, 21], pulgar: [0, 1, 0], codos: [-1, -0.3, 0.2] } }),
    ],
    objetos: (e) => [tubo([92, 0, 0], [92, 150, 0], 2.4), anclaje([90, 118, 0]), goma([90, 118, 0], e.D.puno, { normal: 42, prof: 8 }), goma([90, 118, 0], e.I.puno, { normal: 42, prof: -8 })],
    flechas: [{ sigue: PUNO_D, lejos: [0, -16, 0] }],
  },
  jalon: {
    nombre: 'Jalón en polea alta', alias: ['jalon-al-pecho', 'polea-alta', 'lat-pulldown'], zona: 'espalda', material: ['maquina'], unidad: 'reps', defecto: 12,
    claves: ['Sentado, agarre más ancho que los hombros.', 'Baja la barra hasta el pecho.', 'Sube despacio hasta estirar.'],
    evita: 'Echarte muy atrás para tirar.',
    camara: { giro: 22, alto: 9 }, esterilla: [-46, 78, 46],
    poses: [
      { cadera: [-6, 58], torso: -4, cabeza: -10, piernas: { pie: [44, 0, 14] }, brazos: { agarre: [4, 160, 33], pulgar: [0, 0, -1], codos: [0.4, -0.2, 1] } },
      { cadera: [-6, 58], torso: -14, cabeza: -6, piernas: { pie: [44, 0, 14] }, brazos: { agarre: [3, 112, 33], pulgar: [0, 0, -1], codos: [-0.3, -1, 0.35] } },
    ],
    objetos: (e) => {
      const barraY = e.D.puno[1];
      const x = e.D.puno[0];
      return [
        maquina({ x: 66, brazo: -58, sube: (160 - barraY) * 0.5 }), cojin([[-14, 45, 14], [16, 45, 14]], 3.6), tubo([0, 42, 0], [0, 4, 0], 3, 'metal', { capa: 'detras' }),
        cable([[8, 204, 0], [x, barraY + 3, 0]], 1.3),
        tubo([x, barraY + 2, -28], [x, barraY + 2, 28], 1.7), ...[1, -1].map((s) => tubo([x, barraY + 2, 28 * s], [x, barraY - 5, 45 * s], 1.7, 'metal', { junto: s > 0 ? 'brazoD' : 'brazoI', delante: false })),
      ];
    },
    flechas: [{ sigue: PUNO_D, lejos: [-4, 0, 26] }],
  },
};
