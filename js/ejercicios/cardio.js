import { DE_PIE, tabla, mas, CADERA, PUNO_D, PUNO_I } from '../posturas.js';

const corriendo = { delante: { hombro: [46, 0], codo: [136, 0] }, detras: { hombro: [-38, 0], codo: [54, 0] } };
const APOYO = { pie: [10, 0, 9] };
const RODILLA_ARRIBA = { pie: [50, 45, 9], talon: 18 };
const suelo = tabla(-97, 56, { z: 9 });

export default {
  'jumping-jack': {
    nombre: 'Saltos abriendo brazos y piernas', alias: ['saltos-de-tijera', 'jumping-jacks'], zona: 'cardio', material: [], unidad: 'segundos', defecto: 30,
    claves: ['Salta abriendo piernas y brazos a la vez.', 'Vuelve a cerrar con otro salto.', 'Cae sobre la punta de los pies.'],
    evita: 'Caer con las rodillas rígidas.',
    camara: { giro: 84, alto: 8 }, esterilla: [-40, 46, 56], ritmo: [0.38, 0.38], pausa: 0.06,
    poses: [
      { cadera: [0, 92], torso: 0, piernas: { pie: [12, 0, 7] }, brazos: { hombro: [10, 90], codo: [10, 90] } },
      { cadera: [0, 88], torso: 0, piernas: { pie: [12, 0, 35], abre: 14 }, brazos: { hombro: [152, 90], codo: [166, 90] } },
    ],
    flechas: [{ sigue: PUNO_D, lejos: [0, 4, 10] }, { sigue: PUNO_I, lejos: [0, 4, -10] }],
  },
  'rodillas-arriba': {
    nombre: 'Correr en el sitio', alias: ['skipping', 'high-knees', 'rodillas-altas'], zona: 'cardio', material: [], unidad: 'segundos', defecto: 30,
    claves: ['Sube la rodilla a la altura de la cadera.', 'Mueve los brazos como al correr.', 'Pisa con la punta del pie.'],
    evita: 'Echarte hacia atrás.',
    esterilla: [-44, 62, 36], ritmo: [0.34, 0.34], pausa: 0.03,
    poses: [
      { cadera: [0, 92], torso: 4, piernaD: APOYO, piernaI: RODILLA_ARRIBA, brazoD: corriendo.delante, brazoI: corriendo.detras },
      { cadera: [0, 92], torso: 4, piernaD: RODILLA_ARRIBA, piernaI: APOYO, brazoD: corriendo.detras, brazoI: corriendo.delante },
    ],
    flechas: [{ sigue: (e) => e.D.rodilla, lejos: [14, 6, 0] }],
  },
  burpee: {
    nombre: 'Burpees', zona: 'cardio', material: [], unidad: 'reps', defecto: 8,
    claves: ['Agáchate y apoya las manos.', 'Lleva los pies atrás y vuelve.', 'Levántate y acaba con un salto.'],
    evita: 'Que se hunda la espalda abajo.',
    esterilla: [-108, 70, 42], ciclo: true, ritmo: [0.55, 0.22, 0.22, 0.22, 0.22, 0.45, 0.35, 0.4], pausa: [0, 0, 0.25, 0, 0, 0, 0.05, 0.4],
    poses: [
      { cadera: [0, 92], torso: 2, piernas: { pie: [10, 0, 11], talon: 0 }, brazos: { palma: [6, 93, 20], dedos: [0.3, -1, 0] } },
      { cadera: [-14, 37], torso: 70, cabeza: -10, piernas: { pie: [8, 0, 11], talon: 34 }, brazos: { palma: [34, 0, 18], dedos: [1, 0, 0] } },
      { cadera: [-20, 51], torso: 84, cabeza: -10, piernas: { pie: [-45, 8, 10], talon: 60 }, brazos: { palma: [34, 0, 18], dedos: [1, 0, 0] } },
      mas(suelo, { cabeza: -8, brazos: { palma: [34, 0, 18], dedos: [1, 0, 0] } }),
      { cadera: [-20, 51], torso: 84, cabeza: -10, piernas: { pie: [-45, 8, 10], talon: 60 }, brazos: { palma: [34, 0, 18], dedos: [1, 0, 0] } },
      { cadera: [-14, 37], torso: 70, cabeza: -10, piernas: { pie: [8, 0, 11], talon: 34 }, brazos: { palma: [34, 0, 18], dedos: [1, 0, 0] } },
      { cadera: [1, 97], torso: 4, piernas: { pie: [10, 0, 11], talon: 38 }, brazos: { palma: [52, 158, 18], dedos: [0.8, 0.6, 0] } },
      { cadera: [2, 113], torso: 0, piernas: { pie: [10, 16, 11], talon: 62 }, brazos: { palma: [10, 208, 18], dedos: [0.2, 1, 0] } },
    ],
    flechas: [{ sigue: CADERA, lejos: [-34, 0, 0], en: [0, 5] }, { sigue: (e) => e.D.tobillo, lejos: [0, 16, 0], en: [1, 2, 3, 4] }, { sigue: CADERA, lejos: [-34, 10, 0], en: [6] }],
  },
  'circulos-brazos': {
    nombre: 'Círculos con los brazos', alias: ['rotacion-de-brazos'], zona: 'movilidad', material: [], unidad: 'segundos', defecto: 30,
    claves: ['Brazos en cruz.', 'Círculos pequeños que van creciendo.', 'Cambia de sentido a la mitad.'],
    evita: 'Encoger los hombros.',
    camara: { giro: 56, alto: 12 }, esterilla: [-40, 46, 44], ciclo: true, ritmo: [0.32, 0.32, 0.32, 0.32], pausa: 0,
    poses: [[74, 84], [88, 66], [104, 84], [90, 104]].map(([e, p]) => mas(DE_PIE, { brazos: { hombro: [e, p], codo: [e, p], abierta: true, pulgar: [1, 0, 0] } })),
    flechas: [1, -1].map((lado) => ({ fija: () => Array.from({ length: 13 }, (_, i) => [Math.cos(2.2 + i * 0.4) * 15, 137 + Math.sin(2.2 + i * 0.4) * 15, 86 * lado]) })),
  },
};
