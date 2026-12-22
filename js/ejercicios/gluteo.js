import { A_CUATRO, AL_PECHO, DE_LADO, bocaArriba, mas, CADERA, TOBILLO_D, TOBILLO_I } from '../posturas.js';
import { aro, banqueta } from '../material.js';

const PIES = { pie: [48, 0, 11] };
const MANOS_AL_SUELO = { palma: [1, 0, 27], codos: [0, 0.2, 1] };
const abajo = bocaArriba(11);
const arriba = bocaArriba(33);
const TUMBADO = [-84, 72, 42];
const paso = (z, zD, yD, zI, yI) => ({ cadera: [-14, 77, z], torso: 26, cabeza: -10, piernaD: { pie: [10, yD, zD] }, piernaI: { pie: [10, yI, -zI] }, brazos: AL_PECHO });
const almeja = (rodillas) => ({
  ...DE_LADO,
  piernaI: { cadera: [45, 0], rodilla: [-45, 0], punta: 0 },
  piernaD: { pie: [-73, 17, 5], punta: [-0.7, 0, 0.7], suelo: [0.7, 0, 0.7], rodillas },
  brazoI: { hombro: [152, 20], codo: [232, 10] }, brazoD: { enCadera: [18, 26, -4], codos: [0.4, 0.2, 1] }, cabeza: 6,
});

export default {
  'puente-gluteo': {
    nombre: 'Puente de glúteo', alias: ['puente', 'elevacion-cadera'], zona: 'gluteo', material: [], unidad: 'reps', defecto: 15,
    claves: ['Talones cerca del culo.', 'Sube la cadera apretando el glúteo.', 'Aguanta un segundo arriba.'],
    evita: 'Arquear la espalda al final.',
    esterilla: TUMBADO,
    poses: [
      { ...abajo, piernas: PIES, brazos: MANOS_AL_SUELO },
      { ...arriba, piernas: PIES, brazos: MANOS_AL_SUELO },
    ],
    flechas: [{ sigue: CADERA, lejos: [-6, 24, 0] }],
  },
  'puente-una-pierna': {
    nombre: 'Puente de glúteo a una pierna', alias: ['puente-gluteo-una-pierna'], zona: 'gluteo', material: [], unidad: 'reps', defecto: 12, lados: 'pierna',
    claves: ['Un pie en el suelo y la otra pierna estirada.', 'Sube la cadera sin que se tuerza.', 'Aprieta el glúteo arriba.'],
    evita: 'Que la cadera caiga hacia un lado.',
    esterilla: TUMBADO,
    poses: [
      { ...abajo, piernaD: PIES, piernaI: { cadera: [34, 0], rodilla: [30, 0], punta: 5 }, brazos: MANOS_AL_SUELO },
      { ...arriba, piernaD: PIES, piernaI: { cadera: [6, 0], rodilla: [4, 0], punta: 5 }, brazos: MANOS_AL_SUELO },
    ],
    flechas: [{ sigue: CADERA, lejos: [-6, 24, 0] }],
  },
  'empuje-cadera': {
    nombre: 'Empuje de cadera en la banqueta', alias: ['hip-thrust'], zona: 'gluteo', material: ['banqueta'], unidad: 'reps', defecto: 12,
    claves: ['Apoya la parte alta de la espalda.', 'Sube la cadera hasta quedar plano.', 'Barbilla metida, mirando al frente.'],
    evita: 'Subir empujando con la espalda.',
    esterilla: [-88, 72, 42],
    poses: [
      { cadera: [-14, 19], torso: -49, cabeza: 12, piernas: { pie: [50, 0, 12] }, brazos: AL_PECHO },
      { cadera: [-3, 49], torso: -88, cabeza: 34, piernas: { pie: [50, 0, 12] }, brazos: AL_PECHO },
    ],
    objetos: () => [banqueta({ x: -64, ancho: 62, alto: 40 })],
    flechas: [{ sigue: CADERA, lejos: [4, 26, 0] }],
  },
  'patada-gluteo': {
    nombre: 'Patada de glúteo a cuatro patas', alias: ['patada', 'donkey-kick'], zona: 'gluteo', material: [], unidad: 'reps', defecto: 12, lados: 'pierna',
    claves: ['Manos bajo los hombros.', 'Empuja el talón hacia el techo.', 'La rodilla sigue doblada.'],
    evita: 'Hundir la espalda al subir.',
    esterilla: [-62, 78, 38],
    poses: [
      A_CUATRO,
      mas(A_CUATRO, { piernaD: A_CUATRO.piernas, piernaI: { cadera: [-4, 0], rodilla: [-92, 0], punta: 8 } }),
    ],
    flechas: [{ sigue: TOBILLO_I, lejos: [-14, 8, 0] }],
  },
  'pierna-lateral': {
    nombre: 'Elevación lateral de pierna', alias: ['abduccion-tumbado', 'abduccion-cadera'], zona: 'gluteo', material: [], unidad: 'reps', defecto: 15, lados: 'pierna',
    claves: ['Tumbado de lado, cuerpo recto.', 'Sube la pierna sin girar el pie.', 'Baja despacio, sin apoyarla.'],
    evita: 'Echar la cadera hacia atrás.',
    camara: { giro: 8, alto: 20 }, esterilla: [-98, 76, 38],
    poses: [4, 42].map((sube) => ({
      ...DE_LADO,
      piernaI: { cadera: [14, 0], rodilla: [-6, 0], punta: 5 }, piernaD: { cadera: [sube, sube > 10 ? 90 : -90], rodilla: [sube, sube > 10 ? 90 : -90], punta: 5 },
      brazoI: { hombro: [152, 20], codo: [232, 10] }, brazoD: { palma: [33, 0, 24], dedos: [-0.6, 0, 0.6] }, cabeza: 6,
    })),
    flechas: [{ sigue: TOBILLO_D, lejos: [6, 14, 0] }],
  },
  'almeja-goma': {
    nombre: 'Almeja con goma', alias: ['almeja', 'clamshell'], zona: 'gluteo', material: ['goma'], unidad: 'reps', defecto: 15, lados: 'pierna',
    claves: ['Goma por encima de las rodillas.', 'Pies juntos, abre la rodilla de arriba.', 'Cierra despacio.'],
    evita: 'Girar la cadera hacia atrás.',
    camara: { giro: 6, alto: 22 }, esterilla: [-96, 76, 40],
    poses: [almeja([-0.3, 0.1, 1]), almeja([-0.3, 1, 0.55])],
    objetos: (e) => [aro(e, ['cadera', 'rodilla'], 0.84, 7.4)],
    flechas: [{ sigue: (e) => e.D.rodilla, lejos: [-4, 14, 4] }],
  },
  'paso-lateral-goma': {
    nombre: 'Pasos laterales con goma', alias: ['pasos-laterales', 'monster-walk'], zona: 'gluteo', material: ['goma'], unidad: 'reps', defecto: 10, lados: 'lado',
    claves: ['Goma por encima de las rodillas.', 'Media sentadilla todo el rato.', 'Pasos cortos sin juntar del todo los pies.'],
    evita: 'Que las rodillas se metan hacia dentro.',
    camara: { giro: 78, alto: 12 }, esterilla: [-40, 66, 58], ritmo: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3], pausa: [0, 0.15, 0, 0.3, 0, 0.15, 0, 0.3],
    poses: [paso(-15, -1, 0, -29, 0), paso(-8, 14, 7, -29, 0), paso(0, 29, 0, -29, 0), paso(8, 29, 0, -14, 7), paso(15, 29, 0, 1, 0)],
    objetos: (e) => [aro(e, ['cadera', 'rodilla'], 0.86, 7.4)],
    flechas: [{ fija: () => [[52, 3, -22], [52, 3, 24]] }],
  },
};
