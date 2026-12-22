import { A_CUATRO, arco, bocaArriba, tabla, mas, PUNO_D, TOBILLO_D, TOBILLO_I } from '../posturas.js';
import { barra } from '../material.js';
import { desde, rad } from '../espacio.js';

const TUMBADO = [-98, 78, 40];
const baja = tabla(-86, 33.5);
const alta = tabla(-86, 56, { z: 13 });
const MANO = { palma: [44, 0, 19] };
const MANO_FIRME = { ...MANO, dedos: [1, 0, 0], normal: [0, -1, 0] };
// Los hombros no se mueven: si la cadera sube, el tronco se inclina lo justo.
const escalando = (sube, piernaD, piernaI) => {
  const largo = 47;
  const [hx, hy] = [alta.cadera[0] + Math.sin(rad(alta.torso)) * largo, alta.cadera[1] + Math.cos(rad(alta.torso)) * largo];
  const y = alta.cadera[1] + sube;
  const torso = 90 - (Math.asin((hy - y) / largo) * 180) / Math.PI;
  return { cadera: [hx - Math.sin(rad(torso)) * largo, y], torso, cabeza: -8, brazos: MANO, piernaD, piernaI };
};
const estirada = { cadera: [0, 0], rodilla: [0, 0], punta: 7.4 };
const recogida = { cadera: [128, 0], rodilla: [-34, 0], punta: 7.4 };
const enElAire = { cadera: [66, 0], rodilla: [-46, 0], punta: 5 };
const boca = bocaArriba(11);
const mesa = { cadera: [90, 0], rodilla: [4, 0], punta: 10 };
const larga = { cadera: [14, 0], rodilla: [8, 0], punta: 25 };
const COLGADO = { agarre: [4, 225, 22], pulgar: [0, 0, -1] };
const sentado = { cadera: [-8, 11], torso: -36, piernas: { pie: [50, 0, 8] } };
const bici = (giro, D, I) => ({ ...boca, columna: 30, giro, cabeza: 6, piernaD: D, piernaI: I, brazos: { enPecho: [3, 50, 13], codos: [0.1, 0, 1], pulgar: [0, -1, 0] } });

export default {
  plancha: {
    nombre: 'Plancha', alias: ['plancha-antebrazos'], zona: 'core', material: [], unidad: 'segundos', defecto: 40,
    claves: ['Codos justo debajo de los hombros.', 'Cuerpo recto, de la cabeza a los pies.', 'Aprieta tripa y glúteos, y respira.'],
    evita: 'Que se hunda la cadera.',
    esterilla: TUMBADO,
    poses: [mas(baja, { cabeza: -6, brazos: { hombro: [baja.torso, 0], codo: [baja.torso + 90, -12], pulgar: [0, 1, 0] } })],
    guias: (e) => [[desde(e.I.tobillo, [[0, 1, 0], 26]), desde(e.cabeza.centro, [[0, 1, 0], 20])]],
  },
  'plancha-lateral': {
    nombre: 'Plancha lateral', alias: ['plancha-de-lado'], zona: 'core', material: [], unidad: 'segundos', defecto: 30, lados: 'lado',
    claves: ['Codo justo debajo del hombro.', 'Sube la cadera hasta quedar recto.', 'Un pie encima del otro.'],
    evita: 'Dejar caer la cadera.',
    camara: { giro: -28, alto: 14 }, esterilla: [-104, 72, 38],
    poses: [{
      cadera: [0, 37.4, 0], cuerpo: { arriba: [0.9627, 0.2705, 0], frente: [0, 0, 1] },
      piernaI: { cadera: [0, 0], rodilla: [0, 0], punta: 4 }, piernaD: { cadera: [8, -90], rodilla: [8, -90], punta: 4 },
      brazoI: { hombro: [74.3, 90], codo: [90, 0] }, brazoD: { hombro: [105.7, 90], codo: [105.7, 90] },
    }],
    guias: (e) => [[desde(e.D.tobillo, [[0, 1, 0], 13]), desde(e.D.cadera, [[0, 1, 0], 17])]],
  },
  'toque-hombros': {
    nombre: 'Plancha tocando los hombros', alias: ['shoulder-taps', 'toques-de-hombro'], zona: 'core', material: [], unidad: 'reps', defecto: 16,
    claves: ['Brazos estirados y pies separados.', 'Toca un hombro con la mano contraria.', 'La cadera no se mueve.'],
    evita: 'Balancearte de un lado a otro.',
    camara: { giro: 40, alto: 14 }, esterilla: TUMBADO, ciclo: true, ritmo: [0.45, 0.45, 0.45, 0.45], pausa: [0.25, 0.15, 0.25, 0.15],
    poses: [
      mas(alta, { cabeza: -8, brazos: MANO_FIRME }),
      mas(alta, { cabeza: -8, brazoD: { palma: [49, 44, -9], dedos: [0.35, 0.3, -0.9], normal: [0, 1, 0] }, brazoI: MANO_FIRME }),
      mas(alta, { cabeza: -8, brazos: MANO_FIRME }),
      mas(alta, { cabeza: -8, brazoD: MANO_FIRME, brazoI: { palma: [49, 44, -9], dedos: [0.35, 0.3, -0.9], normal: [0, 1, 0] } }),
    ],
    flechas: [{ fija: () => arco([54, 4, 27], [74, 24, 20], [56, 42, 0]), en: 0 }, { fija: () => arco([54, 4, -27], [74, 24, -20], [56, 42, 0]), en: 2 }],
  },
  escalador: {
    nombre: 'Escaladores', alias: ['mountain-climbers', 'mountain-climber'], zona: 'core', material: [], unidad: 'segundos', defecto: 30,
    claves: ['Manos debajo de los hombros.', 'Lleva una rodilla al pecho y cambia.', 'Ritmo vivo, sin saltar con la cadera.'],
    evita: 'Levantar el culo.',
    esterilla: TUMBADO, ritmo: [0.24, 0.24, 0.24, 0.24], pausa: [0, 0.06, 0, 0.06],
    poses: [
      escalando(2.5, estirada, recogida),
      escalando(10, enElAire, enElAire),
      escalando(2.5, recogida, estirada),
    ],
    flechas: [{ fija: () => arco([-40, 16, 24], [2, -14, 24], [36, 16, 24]) }],
  },
  'bird-dog': {
    nombre: 'Brazo y pierna contrarios', alias: ['perro-de-muestra', 'pajaro-perro'], zona: 'core', material: [], unidad: 'reps', defecto: 10, lados: 'lado',
    claves: ['A cuatro patas, espalda plana.', 'Estira un brazo y la pierna contraria.', 'Aguanta dos segundos y vuelve.'],
    evita: 'Girar la cadera al estirar.',
    esterilla: [-70, 84, 38], pausa: [0.7, 0.4],
    poses: [
      mas(A_CUATRO, { brazoD: { palma: [46, 0, 17], dedos: [1, 0, 0] }, brazoI: A_CUATRO.brazos, piernaD: A_CUATRO.piernas, piernaI: { ...A_CUATRO.piernas } }),
      mas(A_CUATRO, { brazoD: { palma: [99, 56, 17], dedos: [1, 0.08, 0] }, brazoI: A_CUATRO.brazos, piernaD: A_CUATRO.piernas, piernaI: { cadera: [-9, 0], rodilla: [-9, 0], punta: 10 } }),
    ],
    flechas: [{ sigue: PUNO_D, lejos: [6, 14, 0] }, { sigue: TOBILLO_I, lejos: [-8, 14, 0] }],
  },
  'dead-bug': {
    nombre: 'Brazo y pierna boca arriba', alias: ['bicho-muerto'], zona: 'core', material: [], unidad: 'reps', defecto: 12,
    claves: ['La espalda, pegada al suelo todo el rato.', 'Baja un brazo y la pierna contraria.', 'Vuelve al centro y cambia.'],
    evita: 'Que se despegue la zona lumbar.',
    esterilla: [-112, 88, 40], ciclo: true, ritmo: [1.1, 1, 1.1, 1], pausa: [0.3, 0.15, 0.3, 0.15],
    poses: [
      { ...boca, piernas: mesa, brazos: brazo(90) },
      { ...boca, piernaD: mesa, piernaI: larga, brazoD: brazo(168), brazoI: brazo(90) },
      { ...boca, piernas: mesa, brazos: brazo(90) },
      { ...boca, piernaD: larga, piernaI: mesa, brazoD: brazo(90), brazoI: brazo(168) },
    ],
    flechas: [{ sigue: PUNO_D, lejos: [-4, 10, 0], en: [0, 1] }, { sigue: TOBILLO_I, lejos: [8, 12, 0], en: [0, 1] }, { sigue: (e) => e.I.puno, lejos: [-4, 10, 0], en: [2, 3] }, { sigue: TOBILLO_D, lejos: [8, 12, 0], en: [2, 3] }],
  },
  abdominal: {
    nombre: 'Abdominal corto', alias: ['crunch', 'abdominales'], zona: 'core', material: [], unidad: 'reps', defecto: 15,
    claves: ['Pies en el suelo, rodillas dobladas.', 'Despega solo los hombros.', 'Suelta el aire al subir.'],
    evita: 'Tirar del cuello.',
    esterilla: [-84, 72, 42],
    poses: [
      { ...boca, piernas: { pie: [46, 0, 11] }, brazos: { hombro: [22, 0], codo: [26, 0], abierta: true } },
      { ...boca, columna: 38, cabeza: 8, piernas: { pie: [46, 0, 11] }, brazos: { hombro: [46, 0], codo: [54, 0], abierta: true } },
    ],
    flechas: [{ sigue: (e) => e.cabeza.centro, lejos: [-2, 20, 0] }],
  },
  bicicleta: {
    nombre: 'Abdominal en bicicleta', alias: ['bicycle-crunch'], zona: 'core', material: [], unidad: 'reps', defecto: 20,
    claves: ['Manos en las sienes, sin tirar.', 'Lleva el codo hacia la rodilla contraria.', 'Cambia de lado sin prisa.'],
    evita: 'Juntar los codos delante de la cara.',
    esterilla: [-84, 92, 42], ritmo: [0.9, 0.9], pausa: 0.15,
    poses: [
      bici(-30, { cadera: [118, 0], rodilla: [14, 0], punta: 20 }, { cadera: [24, 0], rodilla: [20, 0], punta: 25 }),
      bici(30, { cadera: [24, 0], rodilla: [20, 0], punta: 25 }, { cadera: [118, 0], rodilla: [14, 0], punta: 20 }),
    ],
    flechas: [{ sigue: (e) => e.D.rodilla, lejos: [0, 16, 0] }],
  },
  'elevacion-piernas': {
    nombre: 'Elevación de piernas', alias: ['elevacion-de-piernas-tumbado', 'leg-raise'], zona: 'core', material: [], unidad: 'reps', defecto: 12,
    claves: ['Manos al lado del cuerpo.', 'Sube las piernas casi estiradas.', 'Baja despacio sin tocar el suelo.'],
    evita: 'Arquear la espalda al bajar.',
    esterilla: [-84, 96, 42], ritmo: [1.2, 1.7],
    poses: [
      { ...boca, piernas: { cadera: [10, 0], rodilla: [4, 0], punta: 25 }, brazos: { palma: [1, 0, 27], codos: [0, 0.2, 1] } },
      { ...boca, piernas: { cadera: [88, 0], rodilla: [82, 0], punta: 15 }, brazos: { palma: [1, 0, 27], codos: [0, 0.2, 1] } },
    ],
    flechas: [{ sigue: TOBILLO_D, lejos: [10, 6, 0] }],
  },
  'giro-ruso': {
    nombre: 'Giro sentado', alias: ['russian-twist', 'giros-rusos'], zona: 'core', material: [], unidad: 'reps', defecto: 20,
    claves: ['Sentado, inclinado un poco hacia atrás.', 'Gira el pecho, no solo los brazos.', 'Talones apoyados si te cuesta.'],
    evita: 'Encorvar la espalda.',
    camara: { giro: 52, alto: 16 }, esterilla: [-58, 70, 44], ritmo: [0.95, 0.95], pausa: 0.2,
    poses: [-46, 46].map((giro) => ({ ...sentado, giro, mira: -giro * 0.5, brazos: { enPecho: [33, 12, 2], codos: [0, -1, 0.8], pulgar: [0, 1, 0] } })),
    flechas: [{ sigue: (e) => desde(e.pecho.cintura, [e.pecho.frente, 46], [e.pecho.arriba, 12]) }],
  },
  superman: {
    nombre: 'Superman', alias: ['extension-lumbar'], zona: 'core', material: [], unidad: 'reps', defecto: 12,
    claves: ['Boca abajo, brazos estirados delante.', 'Levanta a la vez brazos y piernas.', 'Aguanta dos segundos arriba.'],
    evita: 'Mirar hacia arriba forzando el cuello.',
    esterilla: [-106, 112, 40], pausa: [0.8, 0.4],
    poses: [
      { cadera: [0, 11], torso: 90, cabeza: -4, piernas: { cadera: [5, 4], rodilla: [5, 0], punta: 78 }, brazos: { hombro: [172, 0], codo: [172, 0], abierta: true, pulgar: [0, 0, -1] } },
      { cadera: [0, 11], torso: 90, columna: -17, cabeza: -6, piernas: { cadera: [-15, 4], rodilla: [-17, 0], punta: 78 }, brazos: { hombro: [184, 0], codo: [186, 0], abierta: true, pulgar: [0, 0, -1] } },
    ],
    flechas: [{ sigue: PUNO_D, lejos: [2, 12, 0] }, { sigue: TOBILLO_D, lejos: [-4, 16, 0] }],
  },
  'rodillas-pecho-barra': {
    nombre: 'Rodillas al pecho en la barra', alias: ['elevacion-rodillas-barra', 'rodillas-al-pecho'], zona: 'core', material: ['barra'], unidad: 'reps', defecto: 8,
    claves: ['Colgado, hombros firmes.', 'Sube las rodillas hacia el pecho.', 'Baja despacio, sin balancearte.'],
    evita: 'Coger impulso con las piernas.',
    camara: { giro: 24, alto: 6 }, esterilla: [-40, 44, 38],
    poses: [
      { cadera: [2, 118.2], torso: 2, piernas: { cadera: [4, 0], rodilla: [-6, 0], punta: 45 }, brazos: COLGADO },
      { cadera: [10, 119], torso: -8, columna: 14, piernas: { cadera: [112, 0], rodilla: [6, 0], punta: 25 }, brazos: COLGADO },
    ],
    objetos: () => barra({ x: 4, y: 225, manos: 22, pared: -46 }),
    flechas: [{ sigue: (e) => e.D.rodilla, lejos: [14, -4, 0] }],
  },
};

function brazo(elevacion) {
  return { hombro: [elevacion, 0], codo: [elevacion, 0], abierta: true };
}
