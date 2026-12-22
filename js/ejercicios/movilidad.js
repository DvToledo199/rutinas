import { A_CUATRO, DE_PIE, EN_JARRAS, bocaArriba, brazosHacia, mas } from '../posturas.js';
import { banqueta, pared } from '../material.js';
import { desde } from '../espacio.js';

const lomo = (pelvis, columna, cabeza, x, y) => ({
  cadera: [x, y], torso: pelvis, columna, cabeza,
  piernas: { cadera: [pelvis, 0], rodilla: [pelvis - 90, 0], punta: 78 }, brazos: { palma: [46, 0, 17] },
});

// Figura de 4: el tobillo derecho en el muslo izquierdo, y las manos hacia ese muslo.
const CUATRO = { ...bocaArriba(), piernaD: { sobre: 0.84, rodillas: [0.25, 0, 1] } };
const alMuslo = (enCadera, pulgar) => ({ enCadera, pulgar, codos: [-1, 0, 1] });

export default {
  'gato-camello': {
    nombre: 'Gato y camello', alias: ['gato-vaca', 'cat-cow'], zona: 'movilidad', material: [], unidad: 'reps', defecto: 10,
    claves: ['A cuatro patas, manos bajo los hombros.', 'Redondea la espalda soltando el aire.', 'Húndela despacio cogiendo aire.'],
    evita: 'Hacerlo deprisa.',
    esterilla: [-62, 78, 38], ritmo: [1.8, 1.8],
    poses: [lomo(58, 50, 26, 1, 50), lomo(98, -30, -34, 1, 50)],
    flechas: [{ sigue: (e) => e.pecho.cintura, lejos: [-4, 32, 0] }],
  },
  'flexor-cadera': {
    nombre: 'Estirar la cadera de rodillas', alias: ['estiramiento-psoas', 'psoas'], zona: 'movilidad', material: [], unidad: 'segundos', defecto: 30, lados: 'pierna',
    claves: ['Una rodilla en el suelo, el otro pie delante.', 'Lleva la cadera hacia delante.', 'Aprieta el glúteo de atrás.'],
    evita: 'Arquear la espalda.',
    esterilla: [-78, 66, 38],
    poses: [{ cadera: [12, 47], torso: -4, piernaD: { pie: [58, 0, 9] }, piernaI: { cadera: [-26, 0], rodilla: [-94, 0], punta: 78 }, brazos: EN_JARRAS }],
    guias: (e) => [[desde(e.cabeza.centro, [[1, 0, 0], -30]), desde(e.pelvis.centro, [[1, 0, 0], -30])]],
  },
  'estirar-gluteo': {
    nombre: 'Estirar el glúteo en figura de 4', alias: ['estiramiento-gluteo', 'estiramiento-de-gluteo-en-figura-de-4', 'estiramiento-del-piriforme', 'piriforme', 'figura-4', 'figura-4-tumbado'],
    zona: 'movilidad', material: [], unidad: 'segundos', defecto: 30, lados: 'lado',
    claves: ['Cruza un tobillo sobre el otro muslo y abre la rodilla.', 'Coge ese muslo por detrás, acércalo al pecho y aguanta.', 'Se nota en el glúteo, no en la rodilla.'],
    evita: 'Levantar la cabeza y tirar con los brazos.',
    camara: { giro: 42, alto: 20 }, acercar: { brazoD: 14 }, esterilla: [-84, 72, 42], aguanta: true, ritmo: [2, 2], pausa: [5, 0.8],
    poses: [
      { ...CUATRO, piernaI: { cadera: [49, 0], rodilla: [-62, 0], punta: 28 }, brazoD: alMuslo([16, -4, -1], [1, 0, 0]), brazoI: alMuslo([16, -4, 19], [1, 0, 0]) },
      { ...CUATRO, piernaI: { cadera: [116, 0], rodilla: [6, 0], punta: 14 }, brazoD: alMuslo([27, 0, -6], [0, 1, 0]), brazoI: alMuslo([27, 0, 10], [0, 1, 0]) },
    ],
    flechas: [{ sigue: (e) => e.I.rodilla, lejos: [-12, 42, 0] }],
  },
  isquios: {
    nombre: 'Estirar por detrás del muslo', alias: ['estiramiento-isquios', 'isquiotibiales'], zona: 'movilidad', material: ['banqueta'], unidad: 'segundos', defecto: 30, lados: 'pierna',
    claves: ['Talón encima de la banqueta.', 'Inclínate con la espalda recta.', 'Nota la tirantez, sin forzar.'],
    evita: 'Rebotar para llegar más lejos.',
    esterilla: [-44, 108, 38],
    poses: [{ cadera: [0, 90], torso: 42, cabeza: -10, piernaI: { pie: [8, 0, 9] }, piernaD: { cadera: [104.5, 0], rodilla: [104.5, 0], punta: -4 }, brazos: brazosHacia(52, 42) }],
    objetos: () => [banqueta({ x: 82 })],
    guias: (e) => [[desde(e.pelvis.centro, [e.pelvis.frente, -17]), desde(e.cabeza.centro, [e.pelvis.frente, -17])]],
  },
  cuadriceps: {
    nombre: 'Estirar por delante del muslo', alias: ['estiramiento-cuadriceps'], zona: 'movilidad', material: [], unidad: 'segundos', defecto: 30, lados: 'pierna',
    claves: ['Coge el pie y llévalo al culo.', 'Rodillas juntas.', 'Apóyate en la pared si te hace falta.'],
    evita: 'Separar la rodilla hacia fuera.',
    esterilla: [-52, 46, 36],
    poses: [mas(DE_PIE, { cadera: [0, 92], torso: 2, piernaI: { pie: [10, 0, 5] }, piernaD: { cadera: [-6, 0], rodilla: [-154, 0], punta: 50 }, brazoD: { enCadera: [-23, -4, 11], pulgar: [0, -1, 0], codos: [-1, 0, 0.6] }, brazoI: EN_JARRAS })],
  },
  'estirar-gemelo': {
    nombre: 'Estirar el gemelo en la pared', alias: ['estiramiento-gemelo'], zona: 'movilidad', material: ['pared'], unidad: 'segundos', defecto: 30, lados: 'pierna',
    claves: ['Manos en la pared, una pierna atrás.', 'El talón de atrás, pegado al suelo.', 'Lleva la cadera hacia delante.'],
    evita: 'Doblar la rodilla de atrás.',
    esterilla: [-72, 58, 38],
    poses: [{ cadera: [-10, 77.5], torso: 24, cabeza: -10, piernaD: { pie: [-46, 0, 9] }, piernaI: { pie: [22, 0, 9] }, brazos: { palma: [57, 126, 17], dedos: [0.05, 1, 0] } }],
    objetos: () => [pared({ x: 59 })],
    guias: (e) => [[desde(e.D.tobillo, [[-1, 0.2, 0], 13]), desde(e.D.cadera, [[-1, 0.2, 0], 18])]],
  },
  'postura-nino': {
    nombre: 'Postura del niño', alias: ['estiramiento-espalda', 'nino'], zona: 'movilidad', material: [], unidad: 'segundos', defecto: 40,
    claves: ['De rodillas, siéntate en los talones.', 'Estira los brazos delante.', 'Respira hondo y suelta la espalda.'],
    evita: 'Forzar si te molestan las rodillas.',
    esterilla: [-70, 92, 40],
    poses: [{ cadera: [-28, 26], torso: 96, cabeza: 4, piernas: { cadera: [158, 14], rodilla: [6, 0], punta: 80 }, brazos: { palma: [62, 0, 15], codos: [0, 1, 0.8] } }],
    guias: (e) => [[desde(e.pelvis.centro, [[0, 1, 0], 17]), desde(e.cabeza.centro, [[0, 1, 0], 18])]],
  },
};
