// El muñeco en movimiento, dentro de un <canvas> que se adapta a su hueco y se gira con el dedo.
import { h } from './dom.js';
import { pintar, encuadrar } from './lienzo.js';
import { alCompas, linea } from './tiempo.js';

const GIRO_HABITUAL = 28;
const GIRO_MAXIMO = 70;
const GRADOS_POR_PIXEL = 0.45;
const sinMovimiento = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

const entre = (min, valor, max) => Math.min(max, Math.max(min, valor));

function medir(lienzo, ancho, alto) {
  const densidad = Math.min(3, globalThis.devicePixelRatio || 1);
  lienzo.width = Math.round(ancho * densidad);
  lienzo.height = Math.round(alto * densidad);
  const ctx = lienzo.getContext('2d');
  ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
  return ctx;
}

/** Con «reducir movimiento» se enseñan las posturas una a una, sin el recorrido. */
function instante(ejercicio, segundos) {
  if (!sinMovimiento?.matches) return segundos;
  const { tramos, total } = linea(ejercicio);
  const tramo = tramos.findLast((t) => t.inicio <= segundos % total);
  return tramo ? tramo.inicio + tramo.dura : 0;
}

export function crearFigurin({ girable = false, margen = 0.03 } = {}) {
  const lienzo = h('canvas.figurin', { 'aria-hidden': 'true' });
  let [ctx, ancho, alto, ejercicio, dibujo, esterilla] = [null, 0, 0, null, null, undefined];
  let [inicio, giro, marco, camara, peticion] = [0, 0, null, undefined, 0];

  function encajar() {
    if (!ejercicio || !ancho || !alto) return;
    camara = undefined;
    marco = encuadrar(ejercicio, ancho, alto, { margen });
    if (!giro) return;
    camara = { ...ejercicio.camara, giro: (ejercicio.camara?.giro ?? GIRO_HABITUAL) + giro };
    const girado = encuadrar(ejercicio, ancho, alto, { margen, camara });
    // Al girarlo no cambia de tamaño, salvo que no quepa.
    const escala = Math.min(marco.escala, girado.escala);
    const centrar = (total, donde) => total / 2 - ((total / 2 - donde) / girado.escala) * escala;
    marco = { escala, x: centrar(ancho, girado.x), y: centrar(alto, girado.y) };
  }

  function dibujar(ahora = performance.now()) {
    if (!marco || !ctx) return;
    ctx.clearRect(0, 0, ancho, alto);
    pintar(ctx, dibujo, instante(dibujo, (ahora - inicio) / 1000), marco, { esterilla, camara });
  }

  function cuadro(ahora) {
    peticion = requestAnimationFrame(cuadro);
    dibujar(Math.max(ahora, inicio));
  }

  const tamano = new ResizeObserver(([{ contentRect: r }]) => {
    if (!r.width || !r.height) return;
    [ancho, alto] = [r.width, r.height];
    ctx = medir(lienzo, ancho, alto);
    encajar();
    dibujar();
  });
  tamano.observe(lienzo);

  if (girable) {
    lienzo.classList.add('girable');
    let agarre = null;
    lienzo.addEventListener('pointerdown', (e) => {
      agarre = { x: e.clientX, giro };
      lienzo.setPointerCapture(e.pointerId);
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (!agarre) return;
      giro = entre(-GIRO_MAXIMO, agarre.giro - (e.clientX - agarre.x) * GRADOS_POR_PIXEL, GIRO_MAXIMO);
      encajar();
    });
    for (const fin of ['pointerup', 'pointercancel']) lienzo.addEventListener(fin, () => { agarre = null; });
  }

  return {
    nodo: lienzo,
    poner(nuevo, color) {
      [ejercicio, dibujo, esterilla, inicio, giro] = [nuevo, nuevo, color, performance.now(), 0];
      lienzo.classList.toggle('primer-plano', Boolean(nuevo.primerPlano));
      encajar();
      dibujar(inicio);
      if (!peticion) peticion = requestAnimationFrame(cuadro);
    },
    /** Con la cuenta en marcha, los ejercicios que se aguantan solo se mueven para colocarse y para bajar. */
    seguirCuenta(fase) {
      if (!ejercicio?.aguanta) return;
      const paso = alCompas(ejercicio, fase);
      [dibujo, inicio] = [paso.dibujo, performance.now() - paso.desde * 1000];
    },
    parar() {
      cancelAnimationFrame(peticion);
      tamano.disconnect();
    },
  };
}

const alAsomar = globalThis.IntersectionObserver && new IntersectionObserver((entradas) => {
  for (const { isIntersecting, target } of entradas) {
    if (!isIntersecting) continue;
    alAsomar.unobserve(target);
    target.dispatchEvent(new Event('asoma'));
  }
}, { rootMargin: '400px' });

/** Un dibujo quieto y pequeño para las listas. Se pinta al ir a verse. */
export function miniatura(ejercicio, esterilla) {
  const lienzo = h(`canvas.miniatura${ejercicio.primerPlano ? '.primer-plano' : ''}`, { 'aria-hidden': 'true' });
  lienzo.addEventListener('asoma', () => {
    const { width, height } = lienzo.getBoundingClientRect();
    const ctx = medir(lienzo, width, height);
    const tramo = linea(ejercicio).tramos[(ejercicio.mini ?? 1) - 1];
    const soloEn = tramo ? tramo.inicio + tramo.dura : 0;
    pintar(ctx, ejercicio, soloEn, encuadrar(ejercicio, width, height, { margen: 0.02, soloEn }), { esterilla, flechas: false });
  }, { once: true });
  alAsomar.observe(lienzo);
  return lienzo;
}
