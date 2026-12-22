// Une las pantallas: mira el enlace, enseña lo que toca y recuerda por dónde ibas.
import { EJERCICIOS } from './ejercicios.js';
import { pantallaEncendida } from './encendida.js';
import { crearPasos } from './rutina.js';
import { leerRuta } from './ruta.js';
import { empezar, guardar, olvidar, recuperar, vaEnMarcha } from './sesion.js';
import { despertarSonido } from './sonido.js';
import { vistaCatalogo } from './vistas/catalogo.js';
import { vistaEntreno } from './vistas/entreno.js';
import { vistaFinal } from './vistas/final.js';
import { vistaInicio } from './vistas/inicio.js';
import { vistaPortada } from './vistas/portada.js';

const ULTIMA = 'rutinas:ultima';
const almacen = (() => { try { return globalThis.localStorage; } catch { return null; } })();
const raiz = document.getElementById('app');
let vista = null;
let entrenando = false;

function mostrar(nueva, titulo = 'Rutinas') {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  vista?.cerrar?.();
  vista = nueva;
  raiz.replaceChildren(nueva.nodo);
  document.title = titulo;
  scrollTo(0, 0);
}

function recordarUltima(enlace, titulo) {
  try { almacen.setItem(ULTIMA, JSON.stringify({ enlace, titulo })); } catch { /* sin memoria, no pasa nada */ }
}

function ultimaRutina() {
  try {
    const { enlace, titulo } = JSON.parse(almacen.getItem(ULTIMA));
    return enlace.startsWith('#') ? { enlace, titulo: String(titulo) } : null;
  } catch {
    return null;
  }
}

function abrir() {
  const enlace = location.hash;
  const ruta = leerRuta(enlace, EJERCICIOS);
  entrenando = false;
  pantallaEncendida(false);
  if (ruta.pantalla === 'catalogo') return mostrar(vistaCatalogo(), 'Ejercicios');
  if (ruta.pantalla === 'inicio') return mostrar(vistaInicio({ roto: ruta.roto, ultima: ultimaRutina() }));

  const { rutina } = ruta;
  const pasos = crearPasos(rutina);
  recordarUltima(enlace, rutina.titulo);

  function portada() {
    entrenando = false;
    pantallaEncendida(false);
    const sesion = recuperar(almacen, enlace, pasos, Date.now());
    mostrar(vistaPortada({ rutina, sesion, alEmpezar: () => entrenar(empezar(Date.now())), alSeguir: () => entrenar({ ...sesion, desde: Date.now() }) }), rutina.titulo);
  }
  function entrenar(sesion) {
    entrenando = true;
    pantallaEncendida(true);
    const recordar = (s) => guardar(almacen, enlace, s);
    recordar(sesion);
    mostrar(vistaEntreno({ rutina, sesion, alCambiar: recordar, alSalir: portada, alTerminar: terminar }), rutina.titulo);
  }
  function terminar(sesion) {
    entrenando = false;
    olvidar(almacen);
    pantallaEncendida(false);
    mostrar(vistaFinal({ rutina, sesion, alCerrar: portada }), rutina.titulo);
  }

  const sesion = recuperar(almacen, enlace, pasos, Date.now());
  if (vaEnMarcha(sesion, Date.now())) entrenar(sesion);
  else portada();
}

document.addEventListener('pointerup', despertarSonido);
document.addEventListener('keydown', despertarSonido);
addEventListener('hashchange', abrir);
abrir();

// Guarda la app en el móvil para que funcione sin cobertura.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const habiaVersion = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habiaVersion && !entrenando) location.reload(); });
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
