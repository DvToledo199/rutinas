// Junta cuerpo, material, suelo y flechas, y los coloca delante de la cámara.
import { crearCamara, envolvente, desde, entre, suma, resta, cruz, unitario, perpendicular } from './espacio.js';
import { esqueleto } from './figura.js';
import { cuerpo, sombraDe } from './cuerpo.js';
import { linea, momento } from './tiempo.js';

const VUELTA = Array.from({ length: 22 }, (_, i) => [Math.cos((i / 22) * 2 * Math.PI), Math.sin((i / 22) * 2 * Math.PI)]);
const LUZ = [-0.2, -0.21];
const CAMARA = { giro: 28, alto: 12 };
const GROSOR_FLECHA = 4.6;
const FLECHA_MINIMA = 26;

const disco = (x, y, r) => VUELTA.map(([c, s]) => [x + c * r, y + s * r]);

function circulo3D(centro, eje, r) {
  const u = unitario(perpendicular(Math.abs(eje[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], eje));
  const v = cruz(eje, u);
  return VUELTA.map(([c, s]) => desde(centro, [u, c * r], [v, s * r]));
}

/** Convierte una forma 3D en contornos 2D con su tono (1 = color normal). */
function aplanar(forma, ver, tono) {
  if (forma.bolas) {
    if (forma.soloSiDelanteDe && ver(forma.bolas[0][0])[2] < ver(forma.soloSiDelanteDe)[2]) return [];
    const centros = forma.bolas.map(([p, r]) => [...ver(p), r]);
    return [
      { color: forma.color, tono, puntos: envolvente(centros.flatMap(([x, y, , r]) => disco(x, y, r))) },
      { color: forma.color, tono: tono + 0.13, brillo: true, puntos: envolvente(centros.flatMap(([x, y, , r]) => disco(x + LUZ[0] * r, y + LUZ[1] * r, r * 0.66))) },
    ];
  }
  if (forma.casquete) {
    const fondo = ver(forma.centro)[2];
    const visibles = forma.casquete.map(ver).filter((p) => p[2] >= fondo - 0.8);
    return visibles.length > 2 ? [{ color: forma.color, tono, puntos: envolvente(visibles) }] : [];
  }
  if (forma.cara) {
    const mira = ver(forma.normal)[2];
    if (mira <= 0.01) return [];
    const claro = forma.normal[1] > 0.5 ? 1.12 : forma.normal[2] !== 0 ? 0.94 : 0.8;
    return [{ color: forma.color, tono: claro, puntos: forma.cara.map(ver) }];
  }
  if (forma.cilindro) {
    const [a, b, r] = forma.cilindro;
    const eje = unitario(resta(b, a));
    const [ca, cb] = [circulo3D(a, eje, r).map(ver), circulo3D(b, eje, r).map(ver)];
    const tapa = ver(eje)[2] > 0 ? cb : ca;
    return [{ color: forma.color, tono, puntos: envolvente([...ca, ...cb]) }, { color: forma.color, tono: tono + 0.2, brillo: true, puntos: tapa }];
  }
  return [{ color: forma.color, tono, trazo: forma.grosor, puntos: forma.linea.map(ver) }];
}

function partirAro(grupo, ver) {
  const puntos = grupo.aro.map(ver);
  const centro = ver(grupo.ancla)[2];
  const trozos = { delante: [], detras: [] };
  for (let i = 1; i < puntos.length; i++) {
    const [p, q] = [puntos[i - 1], puntos[i]];
    trozos[(p[2] + q[2]) / 2 >= centro ? 'delante' : 'detras'].push({ color: grupo.color, tono: 1, trazo: grupo.grosor, puntos: [p, q] });
  }
  return trozos;
}

function ordenar(partes, material, ver, acercar = {}) {
  const fondo = (g) => ver(g.ancla)[2] + (g.prof ?? 0) + (acercar[g.id] ?? 0);
  const sueltos = [...partes, ...material.filter((g) => !g.junto && !g.aro && !g.capa)].sort((a, b) => fondo(a) - fondo(b));
  const conVecinos = sueltos.flatMap((g) => {
    const suyos = material.filter((m) => m.junto && m.junto === g.id);
    const delante = (m) => m.delante ?? ver(m.ancla)[2] > ver(m.segunMano)[2];
    return [...suyos.filter((m) => !delante(m)), g, ...suyos.filter(delante)];
  });
  const capa = (nombre) => material.filter((g) => g.capa === nombre).sort((a, b) => fondo(a) - fondo(b));
  return [...capa('fondo'), ...capa('detras'), ...conVecinos, ...capa('delante')];
}

/** Un movimiento de pocos centímetros se marca con una flecha recta que se vea bien. */
function alargar(puntos, recorrido) {
  if (recorrido >= FLECHA_MINIMA) return puntos;
  const [a, b] = [puntos[0], puntos.at(-1)];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const sobra = (FLECHA_MINIMA / d - 1) / 2;
  const en = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return [0, 0.25, 0.5, 0.75, 1].map((t) => en(-sobra + t * (1 + 2 * sobra)));
}

function flechasDe(ejercicio, tramo, ver) {
  const { tramos } = linea(ejercicio);
  const actual = tramos[tramo] ?? { de: 0, a: 0 };
  return (ejercicio.flechas ?? []).flatMap(({ sigue, lejos = [0, 0, 0], en, fija }) => {
    if (en !== undefined && ![en].flat().includes(ejercicio.ciclo ? tramo : Math.min(actual.de, actual.a))) return [];
    if (fija) {
      const puntos = fija(esqueleto(ejercicio.poses[actual.a])).map((p) => ver(p).slice(0, 2));
      return [{ puntos: !ejercicio.ciclo && actual.de > actual.a ? puntos.reverse() : puntos }];
    }
    if (actual.de === actual.a) return [];
    const camino = Array.from({ length: 25 }, (_, i) => {
      const { pose } = momento({ poses: [ejercicio.poses[actual.de], ejercicio.poses[actual.a]], ritmo: [1, 1], pausa: 0 }, (i / 24) * 0.9999);
      return ver(suma(sigue(esqueleto(pose)), lejos));
    });
    const recorrido = camino.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - camino[i][0], p[1] - camino[i][1]), 0);
    return recorrido > 5 ? [{ puntos: alargar(camino.map((p) => p.slice(0, 2)), recorrido) }] : [];
  });
}

/** Todo lo que se ve en un instante, en centímetros de pantalla y ya ordenado de atrás a delante. */
export function fotograma(ejercicio, segundos, camara = ejercicio.camara) {
  const ver = crearCamara({ ...CAMARA, ...camara });
  const { pose, tramo, avance } = momento(ejercicio, segundos);
  const e = esqueleto(pose);
  const aire = 1 + 0.025 * Math.sin(segundos * 1.9);
  const partes = cuerpo(e, aire);
  const material = (ejercicio.objetos?.(e, pose) ?? []).flat(3);
  const centro = ver(e.pecho.centro)[2];
  const orden = ordenar(partes, material, ver, ejercicio.acercar);
  const grupos = orden.map((g) => {
    const tono = g.id && g.id !== 'tronco' && g.id !== 'cabeza' ? entre(0.8, 1 + (ver(g.ancla)[2] - centro) / 70, 1) : 1;
    return g.formas.flatMap((f) => aplanar(f, ver, tono));
  });
  const aros = material.filter((g) => g.aro).map((g) => partirAro(g, ver));
  const corte = aros.length ? orden.findIndex((g) => g.id?.startsWith('pierna')) : 0;
  return {
    suelo: suelo(ejercicio, ver),
    sombra: sombraDe(e).map((hueso) => hueso.map(([x, , z]) => ver([x, 0, z]))),
    grupos: aros.length
      ? [...grupos.slice(0, corte), ...aros.map((a) => a.detras), ...grupos.slice(corte), ...aros.map((a) => a.delante)]
      : grupos,
    guias: (ejercicio.guias?.(e) ?? []).map((g) => g.map(ver)),
    flechas: flechasDe(ejercicio, tramo, ver),
    tramo,
    avance,
  };
}

function suelo({ esterilla = [-62, 62, 38] }, ver) {
  if (!esterilla) return null;
  const [x0, x1, w] = esterilla;
  const plano = (y) => [[x0, -w], [x0, w], [x1, w], [x1, -w]].flatMap(([x, z]) => VUELTA.map(([c, s]) => ver([x + c * 7 - Math.sign(x - (x0 + x1) / 2) * 7, y, z + s * 7 - Math.sign(z) * 7])));
  return { arriba: envolvente(plano(0)), canto: envolvente([...plano(0), ...plano(-2.2)]) };
}

const puntosDe = (f) => [...(f.suelo ? f.suelo.canto : []), ...f.grupos.flat().flatMap((p) => p.puntos), ...f.flechas.flatMap((l) => l.puntos.flatMap(([x, y]) => disco(x, y, GROSOR_FLECHA)))];

/** Escala y posición para que quepa todo el movimiento, sin que la imagen dé saltos. `soloEn` encaja un único instante. */
export function encuadrar(ejercicio, ancho, alto, { margen = 0.05, camara, tope = 2.6, soloEn } = {}) {
  const { total } = linea(ejercicio);
  const puntos = ejercicio.primerPlano
    ? enfocar(ejercicio, camara)
    : soloEn !== undefined ? puntosDe({ ...fotograma(ejercicio, soloEn, camara), flechas: [] })
    : Array.from({ length: 9 }, (_, i) => fotograma(ejercicio, (total * i) / 9, camara)).flatMap(puntosDe);
  const [xs, ys] = [puntos.map((p) => p[0]), puntos.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const cabe = Math.min((ancho * (1 - 2 * margen)) / (x1 - x0), (alto * (1 - 2 * margen)) / (y1 - y0));
  const escala = ejercicio.primerPlano ? cabe : Math.min(cabe, (tope * Math.min(ancho, alto)) / 400);
  return { escala, x: ancho / 2 - ((x0 + x1) / 2) * escala, y: alto / 2 - ((y0 + y1) / 2) * escala };
}

function enfocar(ejercicio, camara) {
  const ver = crearCamara({ ...CAMARA, ...ejercicio.camara, ...camara });
  return ejercicio.poses.flatMap((pose) => ejercicio.primerPlano(esqueleto(pose)).flatMap(([p, r]) => {
    const [x, y] = ver(p);
    return disco(x, y, r);
  }));
}

export { GROSOR_FLECHA };
