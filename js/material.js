// El material: cajas, tubos, gomas, mancuernas, barra y poleas.
import { desde, suma, por, unitario, cruz, largo, resta, entre, perpendicular } from './espacio.js';

const medio = (a, b) => por(suma(a, b), 0.5);

/** Caja apoyada en el suelo o a una altura. x y z marcan su centro. */
export function caja({ x, y = 0, z = 0, largo: l, alto: h, ancho: w, color = 'madera', capa }) {
  const [x0, x1, y0, y1, z0, z1] = [x - l / 2, x + l / 2, y, y + h, z - w / 2, z + w / 2];
  const caras = [
    { normal: [0, 1, 0], puntos: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]] },
    { normal: [0, 0, 1], puntos: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
    { normal: [0, 0, -1], puntos: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]] },
    { normal: [1, 0, 0], puntos: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]] },
    { normal: [-1, 0, 0], puntos: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
  ];
  return { ancla: [x, y + h / 2, z], capa, formas: caras.map((c) => ({ color, cara: c.puntos, normal: c.normal })) };
}

export const tubo = (a, b, r = 1.8, color = 'metal', extra = {}) => ({ ancla: medio(a, b), formas: [{ color, bolas: [[a, r], [b, r]] }], ...extra });

export const cilindro = (a, b, r, color = 'metal', extra = {}) => ({ ancla: medio(a, b), formas: [{ color, cilindro: [a, b, r] }], ...extra });

export const cable = (puntos, grosor = 1.1, color = 'cable', extra = {}) => ({ ancla: medio(puntos[0], puntos.at(-1)), formas: [{ color, linea: puntos, grosor }], ...extra });

/** La banqueta o cajón. */
export const banqueta = ({ x, z = 0, largo: l = 38, ancho = 52, alto = 42, capa = 'detras' }) => caja({ x, z, largo: l, ancho, alto, color: 'madera', capa });

/** Una mancuerna en el puño de ese lado, orientada según el pulgar. */
export function mancuerna(e, lado, { r = 5.4, eje, centro } = {}) {
  const m = e[lado];
  const id = `brazo${lado}`;
  const c = centro ?? desde(m.puno, [m.palma, 1.4]);
  const dir = eje ? unitario(eje) : m.pulgar;
  const p = (k) => desde(c, [dir, k]);
  return [
    tubo(p(-7), p(7), 1.5, 'metal', { junto: id, delante: false }),
    ...[1, -1].map((s) => cilindro(p(5.6 * s), p(12 * s), r, 'hierro', { junto: id, segunMano: m.puno })),
  ];
}

export const mancuernas = (e, opciones) => [...mancuerna(e, 'D', opciones), ...mancuerna(e, 'I', opciones)];

/** Goma elástica: cuanto más estirada, más fina. */
export function goma(a, b, { normal = 30, grosor = 3.4, ...extra } = {}) {
  const tension = largo(resta(b, a)) / normal;
  return cable([a, b], entre(1.7, grosor / Math.sqrt(Math.max(1, tension)), grosor), 'goma', extra);
}

/** Goma corta en aro alrededor de las dos piernas. `t` es la altura en el hueso: 0 cadera, 1 rodilla. */
export function aro(e, hueso = ['cadera', 'rodilla'], t = 0.82, r = 7.6) {
  const [a, b] = [e.D, e.I].map((l) => desde(l[hueso[0]], [resta(l[hueso[1]], l[hueso[0]]), t]));
  const eje = unitario(resta(e.D[hueso[1]], e.D[hueso[0]]));
  const ancho = unitario(perpendicular(resta(a, b), eje));
  const fondo = unitario(cruz(eje, ancho));
  const curva = [];
  for (let g = -90; g <= 90; g += 15) curva.push(desde(a, [ancho, r * Math.cos((g * Math.PI) / 180)], [fondo, r * Math.sin((g * Math.PI) / 180)]));
  for (let g = 90; g <= 270; g += 15) curva.push(desde(b, [ancho, r * Math.cos((g * Math.PI) / 180)], [fondo, r * Math.sin((g * Math.PI) / 180)]));
  return { ancla: medio(a, b), aro: [...curva, curva[0]], grosor: 4.2, color: 'goma', formas: [] };
}

/** Barra de dominadas atornillada a la pared. `manos`: distancia de cada mano al centro. */
export function barra({ x, y, manos, pared = 42 }) {
  const p = (z) => [x, y, z];
  const [w, h] = [58, manos];
  return [
    tubo(p(-w), p(-h - 4), 1.7), tubo(p(-h + 4), p(h - 4), 1.7), tubo(p(h + 4), p(w), 1.7),
    tubo(p(h - 5), p(h + 5), 1.7, 'metal', { junto: 'brazoD', delante: false }),
    tubo(p(-h - 5), p(-h + 5), 1.7, 'metal', { junto: 'brazoI', delante: false }),
    ...[1, -1].flatMap((s) => [
      tubo([x, y, 46 * s], [x + pared, y, 46 * s], 1.6),
      tubo([x + 8, y, 46 * s], [x + pared, y - 22, 46 * s], 1.3),
      caja({ x: x + pared + 1, y: y - 28, z: 46 * s, largo: 2, alto: 36, ancho: 7, color: 'metal' }),
    ]),
  ];
}

/** Las cintas del TRX desde un punto alto hasta cada mano. */
export const trx = (e, [x, y, z = 0]) => [
  ...['D', 'I'].flatMap((l) => [
    cable([[x, y, z], desde(e[l].puno, [e[l].dedos, 5])], 2, 'cinta', { prof: l === 'D' ? 6 : -6 }),
    tubo(desde(e[l].puno, [e[l].pulgar, -6.5], [e[l].palma, 1.4]), desde(e[l].puno, [e[l].pulgar, 6.5], [e[l].palma, 1.4]), 1.7, 'hierro', { junto: `brazo${l}`, delante: false }),
  ]),
  caja({ x, y, z, largo: 9, alto: 3, ancho: 12, color: 'metal' }),
];

export const pared = ({ x, alto = 185, ancho = 130 }) => caja({ x, largo: 3, alto, ancho, color: 'pared', capa: 'fondo' });

/** Goma atada a un punto fijo. */
export const anclaje = ([x, y, z = 0]) => ({ ancla: [x, y, z], formas: [{ color: 'metal', bolas: [[[x, y, z], 2.6]] }] });

/** Cojín: bolas envueltas entre los puntos dados [x, y, medio ancho]. */
export const cojin = (puntos, r = 4, color = 'acolchado', extra = {}) => ({
  ancla: [puntos[0][0], puntos[0][1], 0], capa: 'detras', formas: [{ color, bolas: puntos.flatMap(([x, y, w]) => [[[x, y, w], r], [[x, y, -w], r]]) }], ...extra,
});

/** Columna con placas y polea de la máquina. `sube` levanta las placas. */
export function maquina({ x, alto = 205, sube = 0, brazo = 0 }) {
  return [
    caja({ x, largo: 7, ancho: 30, alto, color: 'metal', capa: 'fondo' }),
    caja({ x: x + Math.sign(brazo || 1) * 7, y: 14 + sube, largo: 8, ancho: 22, alto: 46, color: 'hierro', capa: 'fondo' }),
    ...(brazo ? [caja({ x: x + brazo / 2, y: alto, largo: Math.abs(brazo) + 7, ancho: 7, alto: 6, color: 'metal', capa: 'fondo' })] : []),
  ];
}
