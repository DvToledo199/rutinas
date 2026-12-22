// El premio: el muñeco levanta la barra con un disco por cada ronda que has hecho.
import { DE_PIE, mas } from './posturas.js';
import { cilindro, tubo } from './material.js';

const AGARRE = 25;
const TOPE = 47;
const HUECO = 44;

function barraCargada([x, y], colores) {
  const p = (z) => [x, y, z];
  const grueso = Math.min(5, HUECO / colores.length);
  const punta = TOPE + Math.max(20, grueso * colores.length + 6);
  return [
    tubo(p(-AGARRE + 4), p(AGARRE - 4), 1.5),
    ...[['D', 1], ['I', -1]].flatMap(([lado, s]) => [
      tubo(p((AGARRE - 5) * s), p((AGARRE + 5) * s), 1.5, 'metal', { junto: `brazo${lado}`, delante: false }),
      tubo(p((AGARRE + 5) * s), p(punta * s), 1.7),
      cilindro(p((TOPE - 2.4) * s), p((TOPE - 0.6) * s), 4, 'metal'),
      ...colores.map((color, i) => cilindro(p((TOPE + grueso * i) * s), p((TOPE + grueso * (i + 1) - 0.7) * s), 21, color)),
    ]),
  ];
}

const conBarra = ([x, y], cambios) => mas(DE_PIE, {
  ...cambios, barra: [x, y],
  brazos: { agarre: [x, y, AGARRE], codos: [0.5, -1, 0.35], pulgar: [0, 0, -1] },
});

export function levantar(colores) {
  return {
    camara: { giro: 64, alto: 9 }, esterilla: [-40, 46, 50], ritmo: [0.75, 1.3], pausa: [1.5, 0.45],
    poses: [conBarra([15, 134], { cadera: [-5, 87], torso: 5 }), conBarra([3, 194], { cadera: [-1, 92], torso: 1 })],
    objetos: (e, pose) => barraCargada(pose.barra, colores),
  };
}
