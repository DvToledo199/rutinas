// La pantalla de entrenar: un ejercicio cada vez, con sus rondas y sus descansos.
import { h, icono, conColor } from '../dom.js';
import { crearBarra } from '../barra.js';
import { colorDe } from '../colores.js';
import { arrancar, faseDe, pausar, seguir, transcurrido } from '../crono.js';
import { destellar } from '../destello.js';
import { EJERCICIOS } from '../ejercicios.js';
import { crearFigurin } from '../figurin.js';
import { crearPasos } from '../rutina.js';
import { alargarDescanso, avanzar, discos, proximoEjercicio, restante, retroceder, saltarA } from '../sesion.js';
import { avisoEntre, sonar } from '../sonido.js';
import { cantidad, dondeEstoy, enFase, loSiguiente, reloj } from '../textos.js';
import { abrirFicha, abrirRutina, consejos } from './hojas.js';

const LATIDO = 200;
const DOBLE_TOQUE = 350;
const TOQUE_TARDIO = 1000;
const MAS_DESCANSO = 15;

function escribir(numero, texto) {
  numero.textContent = texto;
  numero.classList.toggle('largo', texto.length > 2);
}

/** Lleva el color del descanso hasta las barras del navegador. */
function tenirPantalla(color) {
  document.documentElement.style.setProperty('--fondo', color);
  document.querySelector('meta[name="theme-color"]').content = color || '#F2F5F8';
}

export function vistaEntreno({ rutina, sesion: inicial, alCambiar, alSalir, alTerminar }) {
  const pasos = crearPasos(rutina);
  const figurin = crearFigurin({ girable: true });
  const barra = crearBarra();
  let sesion = inicial;
  let crono = null;
  let cuenta = null; // Lo que se actualiza en cada latido mientras hay una cuenta atrás.
  let sinTocarHasta = 0;

  const donde = h('p.donde');
  const voz = h('p.solo-voz', { 'aria-live': 'polite' });
  const secundario = h('button.secundario', { type: 'button', onclick: () => alSecundario() });
  const principal = h('button.principal', { type: 'button', onclick: () => mover(avanzar) });
  let alSecundario = () => {};
  const arriba = h('div.arriba', {},
    h('button.redondo', { type: 'button', 'aria-label': 'Salir', onclick: alSalir }, icono('cerrar')),
    donde,
    h('button.redondo', { type: 'button', 'aria-label': 'Ver la rutina entera', onclick: verRutina }, icono('lista')));
  const mandos = h('div.mandos', {}, secundario, principal);
  const nodo = h('main.entreno', {});

  const paso = () => pasos[sesion.paso];

  function avisar(tipo) {
    sonar(tipo);
    destellar(nodo, tipo);
  }

  function mover(como, ...datos) {
    // Dos toques seguidos sin querer no se saltan un ejercicio.
    if (performance.now() < sinTocarHasta) return;
    sinTocarHasta = performance.now() + DOBLE_TOQUE;
    const antes = sesion.paso;
    sesion = como(sesion, pasos, ...datos, Date.now());
    alCambiar(sesion);
    if (sesion.paso >= pasos.length) return alTerminar(sesion);
    if (sesion.paso !== antes) pintar(sesion.paso > antes ? 'adelante' : 'atras');
  }

  function verRutina() {
    const { bloque, ronda } = paso();
    const { posicion } = paso().tipo === 'ejercicio' ? paso() : { posicion: -1 };
    abrirRutina(rutina, { bloque, posicion }, (elegido) => {
      const rondaDe = elegido.bloque === bloque ? ronda : elegido.bloque > bloque ? 1 : rutina.bloques[elegido.bloque].rondas;
      mover(saltarA, pasos.findIndex((p) => p.tipo === 'ejercicio' && p.bloque === elegido.bloque && p.posicion === elegido.posicion && p.ronda === rondaDe));
    });
  }

  function pintar(sentido) {
    const actual = paso();
    const color = colorDe(actual.bloque);
    crono = null;
    cuenta = null;
    nodo.className = `entreno ${actual.tipo} ${sentido ?? ''}`;
    for (const [clave, valor] of Object.entries(conColor(color))) nodo.style.setProperty(clave, valor);
    tenirPantalla(actual.tipo === 'descanso' ? color.sombra : '');
    donde.textContent = actual.tipo === 'descanso' ? 'Descansa' : dondeEstoy(rutina, actual);
    barra.poner(discos(rutina, pasos, sesion.paso));
    const partes = actual.tipo === 'descanso' ? descanso(actual, color) : ejercicio(actual, color);
    nodo.replaceChildren(arriba, barra.nodo, ...partes, mandos, voz);
    latir();
  }

  function ejercicio({ ejercicio: ej }, color) {
    const ficha = EJERCICIOS[ej.id];
    principal.textContent = sesion.paso === pasos.length - 1 ? 'Terminar' : 'Siguiente';
    secundario.replaceChildren(icono('atras'));
    secundario.setAttribute('aria-label', 'Ejercicio anterior');
    secundario.disabled = sesion.paso === 0;
    alSecundario = () => mover(retroceder);
    voz.textContent = `${ej.nombre}, ${cantidad(ej)}. ${donde.textContent}`;
    if (ficha) figurin.poner(ficha, color.color);
    return [
      h('div.escena', {}, ficha ? figurin.nodo : h('p.sin-dibujo-aviso', {}, 'Este ejercicio todavía no tiene dibujo.')),
      h('div.texto', {},
        h('h1', {}, ej.nombre),
        ej.unidad === 'segundos' ? cronometro(ej, ficha) : h('p.cantidad', {}, cantidad(ej)),
        ej.nota && h('p.nota', {}, ej.nota),
        ficha && h('div.consejos', {}, consejos(ficha)),
        ficha && h('button.como', { type: 'button', onclick: () => abrirFicha(ficha, color) }, 'Cómo se hace')),
      h('p.luego', {}, loSiguiente(pasos, sesion.paso)),
    ];
  }

  function cronometro(ej, ficha) {
    const estilo = { lados: ej.lados, quieto: ficha ? ficha.poses.length === 1 || ficha.aguanta : true };
    const [rotulo, numero] = [h('span.crono-rotulo'), h('strong.crono-numero')];
    const boton = h('button.crono', { type: 'button', onclick: tocar }, rotulo, numero);
    const dibujo = (nombre) => boton.replaceChildren(icono(nombre), rotulo, numero);
    let antes = null;

    const enReposo = () => {
      dibujo('play');
      boton.dataset.fase = 'listo';
      rotulo.textContent = cantidad(ej);
      numero.textContent = '';
    };
    function tocar() {
      const ahora = Date.now();
      if (!crono) [crono, antes] = [arrancar(ahora), null];
      else crono = crono.corre ? pausar(crono, ahora) : seguir(crono, ahora);
      dibujo(crono.corre ? 'pausa' : 'play');
      cuenta = contar;
      contar();
    }
    function contar() {
      if (!crono) return;
      const f = faseDe(ej, transcurrido(crono, Date.now()));
      boton.dataset.fase = crono.corre ? f.fase : 'pausa';
      boton.style.setProperty('--nivel', f.parte);
      rotulo.textContent = crono.corre ? enFase(f, estilo) : 'En pausa';
      escribir(numero, f.fase === 'fin' ? '' : reloj(f.quedan));
      if (antes) avisar(antes.fase === f.fase ? avisoEntre(antes.quedan, f.quedan) : 'largo');
      if (antes?.fase !== f.fase) figurin.seguirCuenta(f.fase);
      antes = f;
      if (f.fase === 'fin') {
        [crono, cuenta] = [null, null];
        dibujo('hecho');
      }
    }
    enReposo();
    return boton;
  }

  function descanso(actual, color) {
    const proximo = proximoEjercicio(pasos, sesion.paso);
    const ficha = EJERCICIOS[proximo.ejercicio.id];
    const numero = h('strong.descanso-numero', { role: 'timer' });
    let antes = null;
    principal.textContent = 'Saltar descanso';
    secundario.textContent = `+${MAS_DESCANSO} s`;
    secundario.setAttribute('aria-label', `Descansar ${MAS_DESCANSO} segundos más`);
    secundario.disabled = false;
    alSecundario = () => {
      sesion = alargarDescanso(sesion, MAS_DESCANSO);
      alCambiar(sesion);
      cuenta();
    };
    voz.textContent = `Descansa ${actual.segundos} segundos. Ahora viene: ${proximo.ejercicio.nombre}`;
    cuenta = () => {
      const ahora = Date.now();
      const quedan = restante(sesion, pasos, ahora);
      const total = actual.segundos + sesion.extra;
      nodo.style.setProperty('--nivel', Math.max(0, 1 - (ahora - sesion.desde) / 1000 / total));
      escribir(numero, reloj(quedan));
      avisar(avisoEntre(antes ?? quedan + 1, quedan));
      antes = quedan;
      if (quedan === 0) {
        sinTocarHasta = 0;
        mover(avanzar);
        // Por si ibas a tocar «Saltar descanso» justo cuando ha terminado solo.
        sinTocarHasta = performance.now() + TOQUE_TARDIO;
      }
    };
    if (ficha) figurin.poner(ficha, color.sombra);
    return [
      h('div.descanso-cuenta', {}, numero),
      h('div.proximo', {},
        h('div.escena', {}, ficha && figurin.nodo),
        h('div', {}, h('p', {}, 'Ahora viene'), h('h1', {}, proximo.ejercicio.nombre), h('p.cantidad', {}, cantidad(proximo.ejercicio)), proximo.ejercicio.nota && h('p', {}, proximo.ejercicio.nota))),
    ];
  }

  const latir = () => cuenta?.();
  const latido = setInterval(latir, LATIDO);
  document.addEventListener('visibilitychange', latir);

  function tecla(e) {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') mover(avanzar);
    if (e.key === 'ArrowLeft') mover(retroceder);
  }
  document.addEventListener('keydown', tecla);

  pintar();
  return {
    nodo,
    cerrar() {
      clearInterval(latido);
      document.removeEventListener('visibilitychange', latir);
      document.removeEventListener('keydown', tecla);
      tenirPantalla('');
      figurin.parar();
    },
  };
}
