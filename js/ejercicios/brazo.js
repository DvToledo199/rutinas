import { DE_PIE, mas, PUNO_D } from '../posturas.js';
import { cable, mancuerna, mancuernas, maquina, tubo } from '../material.js';
import { desde, suma, por } from '../espacio.js';

const SITIO = [-40, 50, 38];

export default {
  'curl-biceps': {
    nombre: 'Curl de bíceps', alias: ['biceps', 'curl'], zona: 'brazo', material: ['mancuernas'], unidad: 'reps', defecto: 12,
    claves: ['Palmas hacia delante.', 'Sube sin mover los codos.', 'Baja despacio hasta estirar.'],
    evita: 'Balancear el cuerpo.',
    camara: { giro: 38, alto: 10 }, esterilla: SITIO,
    poses: [
      mas(DE_PIE, { brazos: { hombro: [2, 14], codo: [10, 8], pulgar: [0, 0, 1] } }),
      mas(DE_PIE, { brazos: { hombro: [8, 14], codo: [138, 0], pulgar: [0, 0, 1] } }),
    ],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: PUNO_D, lejos: [15, 0, 0] }],
  },
  'curl-martillo': {
    nombre: 'Curl martillo', zona: 'brazo', material: ['mancuernas'], unidad: 'reps', defecto: 12,
    claves: ['Pulgares hacia arriba.', 'Sube sin mover los codos.', 'La muñeca, recta todo el rato.'],
    evita: 'Doblar la muñeca al subir.',
    camara: { giro: 38, alto: 10 }, esterilla: SITIO,
    poses: [
      mas(DE_PIE, { brazos: { hombro: [2, 14], codo: [10, 8], pulgar: [1, 0, 0] } }),
      mas(DE_PIE, { brazos: { hombro: [8, 14], codo: [134, 0], pulgar: [-1, 0.4, 0] } }),
    ],
    objetos: (e) => mancuernas(e),
    flechas: [{ sigue: PUNO_D, lejos: [15, 0, 0] }],
  },
  'triceps-polea': {
    nombre: 'Tríceps en polea', alias: ['extension-triceps-polea', 'triceps'], zona: 'brazo', material: ['maquina'], unidad: 'reps', defecto: 12,
    claves: ['De pie, de cara a la máquina.', 'Codos pegados al cuerpo.', 'Empuja hacia abajo hasta estirar.'],
    evita: 'Ayudarte echando el cuerpo encima.',
    camara: { giro: 22, alto: 9 }, esterilla: [-46, 78, 42],
    poses: [116, 14].map((codo) => mas(DE_PIE, { cadera: [-6, 91], torso: 9, brazos: { hombro: [16, -16], codo: [codo, -14], pulgar: [0, 0, -1] } })),
    objetos: (e) => {
      const centro = por(suma(e.D.puno, e.I.puno), 0.5);
      const barra = (z) => desde(centro, [[0, 0, 1], z]);
      return [
        maquina({ x: 66, brazo: -40, sube: (118 - centro[1]) * 0.5 }),
        cable([[26, 204, 0], desde(centro, [[0, 1, 0], 2])], 1.3, 'cable', { capa: 'detras' }),
        tubo(barra(-6), barra(6), 1.7, 'metal', { prof: 6 }), tubo(barra(6), barra(18), 1.7, 'metal', { junto: 'brazoD', delante: false }), tubo(barra(-18), barra(-6), 1.7, 'metal', { junto: 'brazoI', delante: false }),
      ];
    },
    flechas: [{ sigue: PUNO_D, lejos: [14, 0, 0] }],
  },
  'triceps-mancuerna': {
    nombre: 'Tríceps por encima de la cabeza', alias: ['extension-triceps', 'press-frances'], zona: 'brazo', material: ['mancuernas'], unidad: 'reps', defecto: 12,
    claves: ['Una mancuerna con las dos manos.', 'Baja por detrás de la cabeza.', 'Estira los brazos hacia el techo.'],
    evita: 'Abrir mucho los codos.',
    camara: { giro: 24, alto: 8 }, esterilla: SITIO,
    poses: [
      mas(DE_PIE, { cabeza: 6, brazos: { enPecho: [-17, 47, 3], codos: [0.7, 1, 0.25], pulgar: [1, 0.4, 0] } }),
      mas(DE_PIE, { cabeza: 6, brazos: { enPecho: [2, 86, 3], codos: [1, 0, 0.35], pulgar: [1, 0, 0] } }),
    ],
    objetos: (e) => {
      const centro = por(suma(e.D.puno, e.I.puno), 0.5);
      return mancuerna(e, 'D', { eje: e.D.dedos, centro: desde(centro, [e.D.dedos, 9]), r: 6 }).map((g) => ({ ...g, junto: undefined, prof: -14 }));
    },
    flechas: [{ sigue: PUNO_D, lejos: [-14, 6, 0] }],
  },
};
