import { DE_PIE, mas, PUNO_D, PUNO_I } from '../posturas.js';
import { anclaje, goma, mancuernas, tubo } from '../material.js';

const DE_CARA = { giro: 70, alto: 9 };
const ANCHA = [-40, 46, 46];
const DENTRO = [0, 0, -1];
const ARRIBA = [0, 1, 0];
const alConPeso = (brazos) => mas(DE_PIE, { brazos });

export default {
  'press-hombro': {
    nombre: 'Press de hombros', alias: ['press-militar', 'press-hombros-mancuernas'], zona: 'hombro', material: ['mancuernas'], unidad: 'reps', defecto: 10,
    claves: ['Mancuernas a la altura de las orejas.', 'Empuja hacia el techo.', 'Baja despacio al mismo sitio.'],
    evita: 'Arquear la espalda al empujar.',
    camara: { giro: 62, alto: 8 }, esterilla: ANCHA,
    poses: [alConPeso({ hombro: [68, 74], codo: [180, 0], pulgar: DENTRO }), alConPeso({ hombro: [166, 64], codo: [184, -50], pulgar: DENTRO })],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: PUNO_D, lejos: [0, 0, 17] }, { sigue: PUNO_I, lejos: [0, 0, -17] }],
  },
  'elevacion-lateral': {
    nombre: 'Elevaciones laterales', zona: 'hombro', material: ['mancuernas'], unidad: 'reps', defecto: 12,
    claves: ['Codos un poco doblados.', 'Sube hasta la altura de los hombros.', 'Baja más despacio de lo que subes.'],
    evita: 'Coger impulso con el cuerpo.',
    camara: DE_CARA, esterilla: ANCHA,
    poses: [alConPeso({ hombro: [8, 90], codo: [14, 50], pulgar: [1, 0, 0] }), alConPeso({ hombro: [86, 88], codo: [82, 72], pulgar: [1, 0, 0] })],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: PUNO_D, lejos: [0, 4, 16] }, { sigue: PUNO_I, lejos: [0, 4, -16] }],
  },
  'elevacion-frontal': {
    nombre: 'Elevaciones frontales', zona: 'hombro', material: ['mancuernas'], unidad: 'reps', defecto: 12,
    claves: ['Sube los brazos por delante.', 'Para a la altura de los hombros.', 'Baja controlando.'],
    evita: 'Echar el cuerpo hacia atrás.',
    esterilla: [-40, 50, 38],
    poses: [alConPeso({ hombro: [6, 5], codo: [12, 0], pulgar: DENTRO }), alConPeso({ hombro: [90, 2], codo: [94, 0], pulgar: DENTRO })],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: PUNO_D, lejos: [15, 0, 0] }],
  },
  pajaros: {
    nombre: 'Pájaros con mancuernas', alias: ['aperturas-invertidas', 'elevacion-posterior'], zona: 'hombro', material: ['mancuernas'], unidad: 'reps', defecto: 12,
    claves: ['Inclínate con la espalda recta.', 'Abre los brazos hacia los lados.', 'Junta las paletillas arriba.'],
    evita: 'Usar demasiado peso.',
    camara: { giro: 52, alto: 14 }, esterilla: [-46, 56, 50],
    poses: [
      mas(DE_PIE, { cadera: [-22, 82], torso: 66, cabeza: -14, brazos: { hombro: [68, 4], codo: [78, 0], pulgar: [1, 0, 0] } }),
      mas(DE_PIE, { cadera: [-22, 82], torso: 66, cabeza: -14, brazos: { hombro: [92, 86], codo: [86, 74], pulgar: [1, 0, 0] } }),
    ],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: PUNO_D, lejos: [0, 14, 8] }, { sigue: PUNO_I, lejos: [0, 14, -8] }],
  },
  'rotacion-externa-goma': {
    nombre: 'Rotación hacia fuera con goma', alias: ['rotacion-externa', 'rotaciones-hombro'], zona: 'hombro', material: ['goma'], unidad: 'reps', defecto: 15,
    claves: ['Codos doblados y pegados al cuerpo.', 'Separa las manos estirando la goma.', 'Vuelve despacio.'],
    evita: 'Separar los codos del cuerpo.',
    camara: { giro: 64, alto: 20 }, esterilla: ANCHA,
    poses: [alConPeso({ hombro: [4, 20], codo: [88, -6], pulgar: ARRIBA }), alConPeso({ hombro: [4, 20], codo: [88, 56], pulgar: ARRIBA })],
    objetos: (e) => [goma(e.D.puno, e.I.puno, { normal: 34, grosor: 4.4, prof: 30 })],
    flechas: [{ sigue: PUNO_D, lejos: [14, -15, 4] }, { sigue: PUNO_I, lejos: [14, -15, -4] }],
  },
  'rotacion-interna-goma': {
    nombre: 'Rotación hacia dentro con goma', alias: ['rotacion-interna'], zona: 'hombro', material: ['goma'], unidad: 'reps', defecto: 15, lados: 'brazo',
    claves: ['Goma sujeta a un lado, a la altura del codo.', 'Codo doblado y pegado al cuerpo.', 'Lleva la mano hacia la tripa.'],
    evita: 'Girar todo el cuerpo.',
    camara: { giro: 64, alto: 20 }, esterilla: [-40, 46, 74],
    poses: [
      mas(DE_PIE, { brazoI: { enCadera: [5, 14, 14], codos: [-0.6, 0, 1], pulgar: [-1, 0, 0] }, brazoD: { hombro: [4, 20], codo: [88, 62], pulgar: ARRIBA } }),
      mas(DE_PIE, { brazoI: { enCadera: [5, 14, 14], codos: [-0.6, 0, 1], pulgar: [-1, 0, 0] }, brazoD: { hombro: [4, 20], codo: [88, -38], pulgar: ARRIBA } }),
    ],
    objetos: (e) => [tubo([10, 0, 84], [10, 150, 84], 2.4), anclaje([10, 111, 82]), goma([10, 111, 82], e.D.puno, { normal: 40, prof: 40 })],
    flechas: [{ sigue: PUNO_D, lejos: [14, -15, 0] }],
  },
  'apertura-goma': {
    nombre: 'Aperturas con goma', alias: ['aperturas-goma', 'band-pull-apart', 'separar-goma'], zona: 'hombro', material: ['goma'], unidad: 'reps', defecto: 15,
    claves: ['Brazos estirados al frente.', 'Abre hasta tocarte el pecho con la goma.', 'Junta las paletillas.'],
    evita: 'Encoger los hombros.',
    camara: { giro: 60, alto: 16 }, esterilla: ANCHA,
    poses: [alConPeso({ hombro: [86, 0], codo: [88, -4], pulgar: ARRIBA }), alConPeso({ hombro: [86, 74], codo: [88, 70], pulgar: ARRIBA })],
    objetos: (e) => [goma(e.D.puno, e.I.puno, { normal: 34, grosor: 4.4, prof: 40 })],
    flechas: [{ sigue: PUNO_D, lejos: [8, -15, 0] }, { sigue: PUNO_I, lejos: [8, -15, 0] }],
  },
  'tiron-cara-goma': {
    nombre: 'Tirón a la cara con goma', alias: ['face-pull', 'facepull'], zona: 'hombro', material: ['goma'], unidad: 'reps', defecto: 15,
    claves: ['Goma sujeta a la altura de la cara.', 'Tira hacia la cara abriendo los codos.', 'Acaba con las manos junto a las orejas.'],
    evita: 'Bajar los codos al tirar.',
    camara: { giro: 40, alto: 14 }, esterilla: [-46, 96, 44],
    poses: [
      mas(DE_PIE, { cadera: [-10, 91], brazos: { agarre: [47, 146, 8], pulgar: [-0.3, 1, 0], codos: [0, -0.5, 1] } }),
      mas(DE_PIE, { cadera: [-10, 91], brazos: { agarre: [12, 154, 25], pulgar: [-1, 0.4, 0], codos: [-0.5, -0.15, 1] } }),
    ],
    objetos: (e) => [tubo([92, 0, 0], [92, 175, 0], 2.4), anclaje([90, 150, 0]), goma([90, 150, 0], e.D.puno, { normal: 46, prof: 12 }), goma([90, 150, 0], e.I.puno, { normal: 46, prof: -4 })],
    flechas: [{ sigue: PUNO_D, lejos: [6, -20, 6] }],
  },
};
