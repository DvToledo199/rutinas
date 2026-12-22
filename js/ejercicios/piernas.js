import { DE_PIE, EN_JARRAS, AL_PECHO, brazosHacia, mas, CADERA, TOBILLO_D, TOBILLO_I, PUNO_D } from '../posturas.js';
import { banqueta, mancuerna, mancuernas, pared, cojin, tubo, cilindro, maquina } from '../material.js';
import { desde } from '../espacio.js';

const bulgara = { piernaD: { pie: [36, 0, 9] }, piernaI: { pie: [-52, 42, 9], talon: 70 }, brazos: EN_JARRAS };
const CAJON = { x: 42 };

export default {
  sentadilla: {
    nombre: 'Sentadilla', zona: 'piernas', material: [], unidad: 'reps', defecto: 12,
    claves: ['Pies a la anchura de los hombros.', 'Baja como si te sentaras en una silla.', 'El peso, en todo el pie.'],
    evita: 'Que las rodillas se metan hacia dentro.',
    poses: [
      mas(DE_PIE, { brazos: brazosHacia(18, 2, 24) }),
      mas(DE_PIE, { cadera: [-25, 45], torso: 38, cabeza: -18, brazos: brazosHacia(84, 38) }),
    ],
    flechas: [{ sigue: CADERA, lejos: [-26, 6, 0] }],
  },
  'sentadilla-goblet': {
    nombre: 'Sentadilla con mancuerna', alias: ['goblet', 'sentadilla-copa'], zona: 'piernas', material: ['mancuernas'], unidad: 'reps', defecto: 10,
    claves: ['Sujeta la mancuerna pegada al pecho.', 'Baja con la espalda recta.', 'Los codos bajan por dentro de las rodillas.'],
    evita: 'Separar la mancuerna del pecho.',
    poses: [
      mas(DE_PIE, { piernas: { pie: [10, 0, 14], abre: 16 }, brazos: { enPecho: [17, 20, 4], codos: [0.1, -1, 0.35], pulgar: [-0.2, 1, 0] } }),
      mas(DE_PIE, { cadera: [-23, 44], torso: 30, cabeza: -16, piernas: { pie: [10, 0, 14], abre: 16 }, brazos: { enPecho: [17, 20, 4], codos: [0.1, -1, 0.35], pulgar: [-0.2, 1, 0] } }),
    ],
    objetos: (e) => mancuerna(e, 'D', { eje: e.pecho.arriba, centro: desde(e.pecho.cintura, [e.pecho.frente, 19], [e.pecho.arriba, 21]) }),
    flechas: [{ sigue: CADERA, lejos: [-26, 6, 0] }],
  },
  'sentadilla-salto': {
    nombre: 'Sentadilla con salto', alias: ['squat-jump'], mini: 2, zona: 'piernas', material: [], unidad: 'reps', defecto: 8,
    claves: ['Baja a media sentadilla.', 'Salta todo lo alto que puedas.', 'Cae blando, doblando las rodillas.'],
    evita: 'Caer con las piernas rígidas.',
    ritmo: [0.3, 0.26, 0.26, 0.45], pausa: [0, 0.06, 0, 0.5],
    poses: [
      mas(DE_PIE, { cadera: [-20, 55], torso: 36, cabeza: -14, brazos: brazosHacia(-35, 36, -20) }),
      mas(DE_PIE, { cadera: [1, 97.5], torso: 2, piernas: { pie: [10, 0, 11], abre: 8, talon: 40 }, brazos: brazosHacia(95, 2, 110) }),
      mas(DE_PIE, { cadera: [1, 114], torso: 0, piernas: { pie: [8, 17, 11], abre: 8, talon: 65 }, brazos: brazosHacia(150, 0, 165) }),
    ],
    flechas: [{ sigue: CADERA, lejos: [-30, 8, 0] }],
  },
  'sentadilla-bulgara': {
    nombre: 'Sentadilla búlgara', alias: ['bulgara'], zona: 'piernas', material: ['banqueta'], unidad: 'reps', defecto: 10, lados: 'pierna',
    claves: ['El pie de atrás, encima de la banqueta.', 'Baja recto hasta casi tocar con la rodilla.', 'Empuja con el talón de delante.'],
    evita: 'Poner el pie de delante demasiado cerca.',
    esterilla: [-88, 62, 40],
    poses: [
      { ...bulgara, cadera: [8, 90], torso: 6 },
      { ...bulgara, cadera: [-4, 50], torso: 16, cabeza: -10 },
    ],
    objetos: () => [banqueta({ x: -62 })],
    flechas: [{ sigue: CADERA, lejos: [30, 34, 0] }],
  },
  'sentadilla-una-pierna': {
    nombre: 'Sentadilla a una pierna', alias: ['pistol', 'sentadilla-unilateral'], zona: 'piernas', material: ['banqueta'], unidad: 'reps', defecto: 6, lados: 'pierna',
    claves: ['Siéntate despacio con una sola pierna.', 'Toca la banqueta y vuelve a subir.', 'Brazos delante para no perder el equilibrio.'],
    evita: 'Dejarte caer al final.',
    esterilla: [-72, 74, 40], ritmo: [1.7, 1.2],
    poses: [
      { cadera: [-2, 91], torso: 4, piernaD: { pie: [10, 0, 5] }, piernaI: { cadera: [32, 0], rodilla: [18, 0], punta: 5 }, brazos: brazosHacia(40, 4, 50) },
      { cadera: [-34, 52], torso: 38, cabeza: -18, piernaD: { pie: [10, 0, 5] }, piernaI: { cadera: [104, 0], rodilla: [100, 0], punta: 0 }, brazos: brazosHacia(86, 38) },
    ],
    objetos: () => [banqueta({ x: -42 })],
    flechas: [{ sigue: CADERA, lejos: [-22, 28, 0] }],
  },
  'sentadilla-pared': {
    nombre: 'Sentadilla quieta en la pared', alias: ['silla-pared', 'isometrico-pared', 'pared', 'wall-sit'], zona: 'piernas', material: ['pared'], unidad: 'segundos', defecto: 40,
    claves: ['Espalda pegada a la pared.', 'Rodillas en ángulo recto.', 'Respira y aguanta.'],
    evita: 'Apoyar las manos en las piernas para descansar.',
    esterilla: [-32, 62, 38],
    poses: [{ cadera: [-20, 49], torso: -1, piernas: { pie: [36, 0, 11] }, brazos: { hombro: [-6, 40], codo: [4, 20] } }],
    objetos: () => [pared({ x: -33 })],
    guias: () => [[[-12, 68, 11], [48, 68, 11]], [[48, 68, 11], [48, 6, 11]]],
  },
  'zancada-atras': {
    nombre: 'Zancada hacia atrás', alias: ['zancada', 'zancadas', 'lunge', 'desplante'], zona: 'piernas', material: [], unidad: 'reps', defecto: 10, lados: 'pierna',
    claves: ['Da un paso largo hacia atrás.', 'Baja recto hasta casi tocar con la rodilla.', 'Vuelve empujando con la pierna de delante.'],
    evita: 'Echar el cuerpo hacia delante.',
    esterilla: [-78, 58, 38], ritmo: [0.7, 0.8, 0.8, 0.7], pausa: [0, 0.35, 0, 0.35],
    poses: [
      { cadera: [14, 92], torso: 2, piernaD: { pie: [26, 0, 9] }, piernaI: { pie: [26, 0, 9] }, brazos: EN_JARRAS },
      { cadera: [5, 82], torso: 5, piernaD: { pie: [26, 0, 9] }, piernaI: { pie: [-16, 9, 9], talon: 42 }, brazos: EN_JARRAS },
      { cadera: [-8, 52], torso: 8, piernaD: { pie: [26, 0, 9] }, piernaI: { pie: [-50, 0, 9], talon: 62 }, brazos: EN_JARRAS },
    ],
    flechas: [{ sigue: TOBILLO_I, lejos: [-4, 22, -8], en: 0 }, { sigue: CADERA, lejos: [34, 34, 0], en: 1 }],
  },
  'zancada-lateral': {
    nombre: 'Zancada lateral', zona: 'piernas', material: [], unidad: 'reps', defecto: 8, lados: 'pierna',
    claves: ['Da un paso largo hacia un lado.', 'Siéntate sobre esa pierna.', 'La otra se queda estirada.'],
    evita: 'Levantar el talón del suelo.',
    camara: { giro: 72, alto: 12 }, esterilla: [-44, 46, 70], ritmo: [0.5, 0.9, 0.9, 0.5], pausa: [0, 0.35, 0, 0.35],
    poses: [
      { cadera: [-1, 92, -35], torso: 2, piernaD: { pie: [10, 0, -26] }, piernaI: { pie: [10, 0, 44] }, brazos: AL_PECHO },
      { cadera: [-6, 80, 0], torso: 10, piernaD: { pie: [12, 8, 22] }, piernaI: { pie: [10, 0, 44] }, brazos: AL_PECHO },
      { cadera: [-23, 54, 32], torso: 36, cabeza: -18, piernaD: { pie: [12, 0, 50], abre: 8 }, piernaI: { pie: [10, 0, 44] }, brazos: AL_PECHO },
    ],
    flechas: [{ sigue: CADERA, lejos: [0, 40, 34] }],
  },
  'subida-banqueta': {
    nombre: 'Subida a la banqueta', alias: ['step-up', 'subidas-al-cajon', 'subida-cajon'], zona: 'piernas', material: ['banqueta'], unidad: 'reps', defecto: 10, lados: 'pierna',
    claves: ['Todo el pie encima de la banqueta.', 'Sube empujando con la pierna de arriba.', 'Baja despacio y controlando.'],
    evita: 'Darte impulso con el pie de abajo.',
    esterilla: [-46, 74, 40], ritmo: [0.6, 0.6, 0.5, 0.5, 0.7, 0.6], pausa: [0.1, 0, 0.3, 0, 0.1, 0.35],
    poses: [
      { cadera: [-12, 92], torso: 3, piernaD: { pie: [0, 0, 10] }, piernaI: { pie: [0, 0, 10] }, brazoD: brazosHacia(-8, 3, 12), brazoI: brazosHacia(6, 3, 24) },
      { cadera: [-3, 90], torso: 16, piernaD: { pie: [38, 42, 9] }, piernaI: { pie: [0, 0, 10], talon: 12 }, brazoD: brazosHacia(-28, 16, 20), brazoI: brazosHacia(34, 16, 80) },
      { cadera: [17, 118], torso: 14, piernaD: { pie: [38, 42, 9] }, piernaI: { pie: [4, 50, 10], talon: 45 }, brazoD: brazosHacia(10, 14, 40), brazoI: brazosHacia(10, 14, 40) },
      { cadera: [27, 134], torso: 3, piernaD: { pie: [38, 42, 9] }, piernaI: { pie: [38, 42, 10] }, brazoD: brazosHacia(4, 3, 16), brazoI: brazosHacia(4, 3, 16) },
    ],
    objetos: () => [banqueta(CAJON)],
    flechas: [{ sigue: CADERA, lejos: [-32, 20, 0], en: [1, 2] }, { sigue: TOBILLO_D, lejos: [16, 42, 0], en: 0 }],
  },
  'subida-explosiva': {
    nombre: 'Subida explosiva a la banqueta', alias: ['subida-banqueta-explosiva', 'subida-explosiva-banqueta', 'step-up-explosivo'], zona: 'piernas', material: ['banqueta'], unidad: 'reps', defecto: 8, lados: 'pierna',
    claves: ['Un pie arriba, bien apoyado.', 'Empuja fuerte y sube la otra rodilla.', 'Baja despacio al mismo sitio.'],
    evita: 'Bajar dejándote caer.',
    esterilla: [-46, 74, 40], ritmo: [0.55, 1.1], pausa: [0.25, 0.45],
    poses: [
      { cadera: [-6, 84], torso: 22, cabeza: -8, piernaD: { pie: [38, 42, 9] }, piernaI: { pie: [-6, 0, 10], talon: 14 }, brazoD: brazosHacia(34, 22, 84), brazoI: brazosHacia(-36, 22, 10) },
      { cadera: [30, 143], torso: 3, piernaD: { pie: [38, 51, 9], talon: 52 }, piernaI: { pie: [82, 97, 9], talon: 8 }, brazoD: brazosHacia(-34, 3, 24), brazoI: brazosHacia(46, 3, 130) },
    ],
    objetos: () => [banqueta(CAJON)],
    flechas: [{ sigue: CADERA, lejos: [-36, 18, 0] }],
  },
  'salto-cajon': {
    nombre: 'Salto al cajón', alias: ['box-jump', 'salto-banqueta'], zona: 'piernas', material: ['banqueta'], unidad: 'reps', defecto: 6,
    claves: ['Coge impulso con los brazos.', 'Cae suave, con las rodillas dobladas.', 'Baja andando, sin saltar.'],
    evita: 'Saltar si la banqueta se mueve.',
    esterilla: [-66, 88, 42], ciclo: true, ritmo: [0.32, 0.26, 0.5, 0.5, 0.5, 0.45, 0.5], pausa: [0, 0.15, 0.3, 0, 0, 0.1, 0.35],
    poses: [
      { cadera: [-30, 58], torso: 38, cabeza: -14, piernas: { pie: [-8, 0, 11] }, brazos: brazosHacia(-38, 38, -24) },
      { cadera: [6, 114], torso: 22, piernas: { pie: [8, 58, 11], talon: 30 }, brazos: brazosHacia(110, 22, 120) },
      { cadera: [30, 92], torso: 34, cabeza: -14, piernas: { pie: [54, 42, 11] }, brazos: brazosHacia(70, 34, 84) },
      { cadera: [41, 134], torso: 2, piernas: { pie: [54, 42, 11] }, brazos: brazosHacia(6, 2, 16) },
      { cadera: [20, 118], torso: 12, piernaD: { pie: [54, 42, 11] }, piernaI: { pie: [14, 46, 11], talon: 20 }, brazos: brazosHacia(16, 12, 40) },
      { cadera: [-4, 90], torso: 14, piernaD: { pie: [54, 42, 11] }, piernaI: { pie: [-10, 0, 11] }, brazos: brazosHacia(16, 14, 40) },
      { cadera: [-20, 92], torso: 3, piernas: { pie: [-8, 0, 11] }, brazos: brazosHacia(6, 3, 16) },
    ],
    objetos: () => [banqueta({ x: 52 })],
    flechas: [{ sigue: CADERA, lejos: [-4, 44, 0], en: [0, 1] }],
  },
  gemelos: {
    nombre: 'Elevación de talones', alias: ['gemelo', 'elevacion-talon'], zona: 'piernas', material: [], unidad: 'reps', defecto: 15,
    claves: ['Sube hasta ponerte de puntillas.', 'Aguanta un segundo arriba.', 'Baja despacio.'],
    evita: 'Rebotar abajo.',
    poses: [
      mas(DE_PIE, { cadera: [0, 92], brazos: EN_JARRAS }),
      mas(DE_PIE, { cadera: [8, 99], piernas: { pie: [10, 0, 11], abre: 8, talon: 46 }, brazos: EN_JARRAS }),
    ],
    flechas: [{ fija: () => [[-30, 8, 11], [-30, 38, 11]] }],
  },
  'gemelo-una-pierna': {
    nombre: 'Elevación de talón a una pierna', zona: 'piernas', material: [], unidad: 'reps', defecto: 12, lados: 'pierna',
    claves: ['Todo el peso en un solo pie.', 'Sube lo más alto que puedas.', 'Toca la pared con un dedo si te hace falta.'],
    evita: 'Dejar caer el talón de golpe.',
    poses: [
      { cadera: [0, 92], torso: 2, piernaD: { pie: [10, 0, 4] }, piernaI: { cadera: [6, 0], rodilla: [-72, 0], punta: 30 }, brazos: EN_JARRAS },
      { cadera: [8, 99], torso: 2, piernaD: { pie: [10, 0, 4], talon: 46 }, piernaI: { cadera: [6, 0], rodilla: [-72, 0], punta: 30 }, brazos: EN_JARRAS },
    ],
    flechas: [{ fija: () => [[34, 8, 4], [34, 38, 4]] }],
  },
  'peso-muerto-rumano': {
    nombre: 'Peso muerto rumano', alias: ['peso-muerto'], zona: 'piernas', material: ['mancuernas'], unidad: 'reps', defecto: 10,
    claves: ['Lleva la cadera hacia atrás.', 'Las mancuernas bajan pegadas a las piernas.', 'La espalda, siempre recta.'],
    evita: 'Redondear la espalda para bajar más.',
    esterilla: [-56, 52, 38],
    poses: [
      mas(DE_PIE, { brazos: { ...brazosHacia(11, 2, 13), pulgar: [0, 0, -1] } }),
      mas(DE_PIE, { cadera: [-22, 85], torso: 74, cabeza: -16, brazos: { ...brazosHacia(-4, 74, -2), pulgar: [0, 0, -1] } }),
    ],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: CADERA, lejos: [-22, 8, 0] }, { sigue: PUNO_D, lejos: [22, 0, 0] }],
  },
  'peso-muerto-una-pierna': {
    nombre: 'Peso muerto a una pierna', zona: 'piernas', material: [], unidad: 'reps', defecto: 8, lados: 'pierna',
    claves: ['Inclínate mientras la otra pierna sube.', 'Cabeza, espalda y pierna en línea.', 'Rodilla de apoyo un poco doblada.'],
    evita: 'Abrir la cadera hacia un lado.',
    esterilla: [-56, 60, 36], ritmo: [1.6, 1.4],
    poses: [
      { cadera: [-1, 92], torso: 2, piernaD: { pie: [10, 0, 5] }, piernaI: { cadera: [2, 0], rodilla: [-44, 0], punta: 6 }, brazos: brazosHacia(4, 2, 10) },
      { cadera: [-10, 87], torso: 80, cabeza: -10, piernaD: { pie: [10, 0, 5] }, piernaI: { cadera: [0, 0], rodilla: [-2, 0], punta: 10 }, brazos: brazosHacia(2, 80, 4) },
    ],
    flechas: [{ sigue: TOBILLO_I, lejos: [-10, 4, 0] }, { sigue: (e) => e.cabeza.centro, lejos: [22, 6, 0] }],
  },
  'extension-pierna': {
    nombre: 'Extensión de pierna en máquina', alias: ['extension-cuadriceps', 'maquina-pierna'], zona: 'piernas', material: ['maquina'], unidad: 'reps', defecto: 12,
    claves: ['El rodillo, justo encima del pie.', 'Sube hasta estirar las piernas.', 'Baja despacio, en tres segundos.'],
    evita: 'Dar tirones o levantar el culo.',
    camara: { giro: 24, alto: 12 }, esterilla: [-60, 84, 42],
    poses: [
      { cadera: [-6, 62], torso: -10, cabeza: 6, piernas: { cadera: [78, 4], rodilla: [-18, 0], punta: 4 }, brazos: { agarre: [4, 52, 25], codos: [-1, 0, 0.6] } },
      { cadera: [-6, 62], torso: -10, cabeza: 6, piernas: { cadera: [78, 4], rodilla: [74, 0], punta: 4 }, brazos: { agarre: [4, 52, 25], codos: [-1, 0, 0.6] } },
    ],
    objetos: (e) => {
      const rodillo = desde(e.D.rodilla, [e.D.pie.arriba, -31], [e.D.pie.eje, 8.5]);
      const p = (z) => [rodillo[0], rodillo[1], z];
      return [
        maquina({ x: -46 }),
        cojin([[-14, 48, 17], [32, 48, 17]], 3.6), cojin([[-21, 62, 13], [-32, 112, 13]], 3.6),
        tubo([-6, 45, 0], [-6, 4, 0], 3, 'metal', { capa: 'detras' }), tubo([-44, 30, 0], [36, 30, 0], 2.6, 'metal', { capa: 'detras' }),
        tubo([38, 46, 24], p(24), 1.8, 'metal', { prof: 14 }), cilindro(p(-21), p(24), 4.6, 'acolchado', { prof: 24 }),
      ];
    },
    flechas: [{ sigue: TOBILLO_D, lejos: [16, 0, 0] }],
  },
};
