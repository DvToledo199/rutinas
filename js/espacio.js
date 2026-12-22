// Matemáticas del muñeco: vectores, articulaciones, cámara y contornos.
// Ejes: x hacia delante, y hacia arriba, z hacia la derecha de la persona. Medidas en centímetros.

export const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const largo = (a) => Math.hypot(a[0], a[1], a[2]);
export const unitario = (a) => por(a, 1 / (largo(a) || 1));
export const entre = (min, valor, max) => Math.min(max, Math.max(min, valor));
export const rad = (grados) => (grados * Math.PI) / 180;

/** Parte del origen y avanza por varias direcciones: desde(o, [dir, cuánto], ...). */
export const desde = (origen, ...pasos) => pasos.reduce((p, [dir, k]) => suma(p, por(dir, k)), origen);

/** Lo que queda de `v` al quitarle su parte a lo largo de `eje`. */
export const perpendicular = (v, eje) => resta(v, por(eje, punto(v, eje)));

export function girar(v, eje, grados) {
  if (!grados) return v;
  const c = Math.cos(rad(grados));
  const s = Math.sin(rad(grados));
  return suma(suma(por(v, c), por(cruz(eje, v), s)), por(eje, punto(eje, v) * (1 - c)));
}

/** Pasa de un valor a otro: números, listas y objetos enteros. Lo que no es número salta a mitad de camino. */
export function mezclar(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mezclar(v, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, mezclar(a[k], b[k], t)]));
  }
  if (a === undefined || b === undefined) return typeof (a ?? b) === 'number' ? mezclar(a ?? 0, b ?? 0, t) : a ?? b;
  return t < 0.5 ? a : b;
}

/** Coloca un brazo o una pierna: dos huesos que salen de `origen` e intentan llegar a `destino`. */
export function dosHuesos(origen, destino, primero, segundo, hacia) {
  const camino = resta(destino, origen);
  const dir = unitario(camino);
  const d = entre(Math.abs(primero - segundo) + 0.01, largo(camino), primero + segundo - 0.01);
  const a = (primero ** 2 - segundo ** 2 + d ** 2) / (2 * d);
  const alto = Math.sqrt(Math.max(0, primero ** 2 - a ** 2));
  let lado = perpendicular(hacia, dir);
  if (largo(lado) < 1e-6) lado = perpendicular([dir[1], dir[2], dir[0]], dir);
  return { medio: desde(origen, [dir, a], [unitario(lado), alto]), fin: desde(origen, [dir, d]) };
}

/** Contorno convexo de una nube de puntos 2D. */
export function envolvente(puntos) {
  const orden = [...puntos].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const mitad = (lista) => {
    const pila = [];
    for (const p of lista) {
      while (pila.length > 1) {
        const [o, q] = pila.slice(-2);
        if ((q[0] - o[0]) * (p[1] - o[1]) - (q[1] - o[1]) * (p[0] - o[0]) > 0) break;
        pila.pop();
      }
      pila.push(p);
    }
    pila.pop();
    return pila;
  };
  return [...mitad(orden), ...mitad(orden.reverse())];
}

/**
 * Cámara sin perspectiva. giro 0: vemos el costado derecho de la persona; 90: la vemos de frente.
 * Devuelve una función que convierte [x, y, z] en [x, y en pantalla, cercanía].
 */
export function crearCamara({ giro = 0, alto = 0 }) {
  const [cg, sg, ca, sa] = [Math.cos(rad(giro)), Math.sin(rad(giro)), Math.cos(rad(alto)), Math.sin(rad(alto))];
  return ([x, y, z]) => {
    const fondo = x * sg + z * cg;
    return [x * cg - z * sg, -(y * ca - fondo * sa), fondo * ca + y * sa];
  };
}
