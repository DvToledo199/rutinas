// La carne sobre los huesos: cada parte del cuerpo es un puñado de bolas envueltas.
import { desde, mezclar, unitario, cruz, por, rad } from './espacio.js';

const bolas = (color, ...lista) => ({ color, bolas: lista });
const par = (centro, eje, ancho, radio) => [[desde(centro, [eje, ancho]), radio], [desde(centro, [eje, -ancho]), radio]];

// Casquete de pelo: puntos de una esfera alrededor de un eje que mira arriba y atrás.
const PELO = (() => {
  const eje = unitario([-0.66, 0.75, 0]);
  const u = unitario(cruz(eje, [0, 0, 1]));
  const lista = [];
  for (let a = 0; a <= 82; a += 13.6) {
    for (let g = 0; g < 360; g += a ? 20 : 360) {
      const radial = [0, 1, 2].map((i) => u[i] * Math.cos(rad(g)) + (i === 2 ? 1 : 0) * Math.sin(rad(g)));
      lista.push([0, 1, 2].map((i) => eje[i] * Math.cos(rad(a)) + radial[i] * Math.sin(rad(a))));
    }
  }
  return lista;
})();

function cabeza({ centro, arriba, frente, derecha }) {
  const casquete = PELO.map(([f, a, d]) => desde(centro, [frente, f * 10.9], [arriba, a * 10.9], [derecha, d * 10.6]));
  return {
    id: 'cabeza',
    ancla: centro,
    formas: [
      bolas('piel', [desde(centro, [frente, 10], [arriba, -1.5]), 1.9], [desde(centro, [frente, 7], [arriba, 1]), 2]),
      bolas('piel', [centro, 10], [desde(centro, [arriba, -6.6], [frente, 2.6]), 6.4]),
      { color: 'pelo', casquete, centro },
      ...[1, -1].map((l) => ({ ...bolas('piel', [desde(centro, [derecha, 9.7 * l], [arriba, -1.4], [frente, -0.8]), 2.3]), soloSiDelanteDe: centro })),
    ],
  };
}

function tronco({ pelvis, pecho, cabeza: c }, aire) {
  const { centro, arriba, derecha, frente } = pelvis;
  const alto = (k, f = 0) => desde(pecho.cintura, [pecho.arriba, k], [pecho.frente, f]);
  return {
    id: 'tronco',
    ancla: pecho.centro,
    formas: [
      bolas('piel', [alto(28), 5.4], [desde(c.centro, [c.arriba, -5], [c.frente, -1.5]), 5.2]),
      bolas('pantalon', ...par(desde(centro, [arriba, 10]), derecha, 5, 9), ...par(centro, derecha, 7.2, 10), ...par(desde(centro, [arriba, -3], [frente, -2.6]), derecha, 5.6, 9.4)),
      bolas('camiseta', ...par(alto(27.5), pecho.derecha, 13.5, 6.4), ...par(alto(19, 2), pecho.derecha, 7.5, 10.4 * aire), ...par(alto(21, -2), pecho.derecha, 7, 9.6), ...par(desde(centro, [arriba, 9]), derecha, 5.2, 9.6)),
    ],
  };
}

function mano({ muneca: w, dedos, pulgar, palma, abierta }) {
  const p = (d, u = 0, n = 0) => desde(w, [dedos, d], [pulgar, u], [palma, n]);
  if (abierta) {
    return [
      bolas('piel', [p(4, 2.4), 1.7], [p(8.4, 6), 1.4]),
      bolas('piel', [w, 2.8], [p(8, 2.8), 2], [p(8, -2.8), 2], [p(15.5, 1.8), 1.4], [p(15, -2), 1.4]),
    ];
  }
  return [
    bolas('piel', [p(1.5), 2.9], [p(7.4, 2.5), 2.6], [p(7.4, -2.5), 2.6], [p(6, 2.2, 2.8), 2.3], [p(6, -2.2, 2.8), 2.3]),
    bolas('piel', [p(3.4, 2.6, 1.2), 1.7], [p(7, 2.2, 4.4), 1.5]),
  ];
}

function brazo(lado, id) {
  const { hombro, codo, muneca } = lado;
  const en = (a, b, t) => mezclar(a, b, t);
  return {
    id,
    ancla: en(hombro, codo, 0.7),
    formas: [
      bolas('piel', [en(hombro, codo, 0.3), 5.6], [en(hombro, codo, 0.55), 5.5], [codo, 4.5]),
      bolas('piel', [codo, 4.5], [en(codo, muneca, 0.27), 4.9], [muneca, 3.1]),
      ...mano(lado),
      bolas('camiseta', [hombro, 7.3], [en(hombro, codo, 0.5), 6.7]),
    ],
  };
}

function pierna(lado, id) {
  const { cadera, rodilla, tobillo, pie } = lado;
  const costado = cruz(pie.eje, pie.arriba);
  const atras = unitario(cruz(unitario(cruz(por(pie.eje, 1), por(pie.arriba, 1))), unitario([tobillo[0] - rodilla[0], tobillo[1] - rodilla[1], tobillo[2] - rodilla[2]])));
  const en = (a, b, t) => mezclar(a, b, t);
  return {
    id,
    ancla: en(cadera, rodilla, 0.75),
    formas: [
      bolas('piel', [en(cadera, rodilla, 0.35), 8.8], [en(cadera, rodilla, 0.6), 7.8], [rodilla, 6]),
      bolas('piel', [rodilla, 5.8], [desde(en(rodilla, tobillo, 0.3), [atras, -1.5]), 5.9], [tobillo, 3.7]),
      bolas('calcetin', [en(rodilla, tobillo, 0.8), 4.4], [tobillo, 4.2]),
      bolas('zapatilla', ...par(desde(pie.bola, [pie.suelo, 3.4]), costado, 2, 3.2), [desde(pie.bola, [pie.punta, 6.8], [pie.suelo, 2.9]), 2.7]),
      bolas('zapatilla', [desde(tobillo, [pie.eje, -4], [pie.arriba, -3.4]), 4], [desde(tobillo, [pie.eje, 3], [pie.arriba, -1.6]), 4.3], ...par(desde(pie.bola, [pie.suelo, 3.4]), costado, 2, 3.2)),
      bolas('suela', [desde(tobillo, [pie.eje, -4.6], [pie.arriba, -6.7]), 1.5], ...par(desde(pie.bola, [pie.suelo, 1.3]), costado, 2.4, 1.4)),
      bolas('suela', ...par(desde(pie.bola, [pie.suelo, 1.3]), costado, 2.4, 1.4), [desde(pie.bola, [pie.punta, 8], [pie.suelo, 1.4]), 1.4]),
      bolas('pantalon', [cadera, 10], [en(cadera, rodilla, 0.52), 9.4]),
    ],
  };
}

/** Las seis partes del cuerpo listas para pintar. `aire` hincha un poco el pecho al respirar. */
export function cuerpo(e, aire = 1) {
  return [tronco(e, aire), cabeza(e.cabeza), brazo(e.D, 'brazoD'), brazo(e.I, 'brazoI'), pierna(e.D, 'piernaD'), pierna(e.I, 'piernaI')];
}

/** Huesos que hacen sombra en el suelo. */
export const sombraDe = (e) => [
  [e.pelvis.centro, e.cabeza.centro],
  ...[e.D, e.I].flatMap((l) => [[l.hombro, l.codo], [l.codo, l.puno], [l.cadera, l.rodilla], [l.rodilla, l.tobillo], [l.tobillo, l.pie.bola]]),
];
