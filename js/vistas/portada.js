// Lo primero que se ve al abrir el enlace: qué toca hoy y un botón grande para empezar.
import { h } from '../dom.js';
import { crearBarra } from '../barra.js';
import { colorDe } from '../colores.js';
import { EJERCICIOS } from '../ejercicios.js';
import { crearFigurin } from '../figurin.js';
import { sePuede } from '../encendida.js';
import { crearPasos, duracionEstimada } from '../rutina.js';
import { discos } from '../sesion.js';
import { loCallaElSilencio } from '../sonido.js';
import { dondeEstoy, minutos } from '../textos.js';
import { listaDeBloques } from './bloques.js';
import { abrirFicha } from './hojas.js';

const CADA_EJERCICIO = 5000;

/** En pantallas anchas sobra sitio: el muñeco va enseñando los ejercicios del día. */
function desfile({ bloques }) {
  const figurin = crearFigurin({ girable: true });
  const fichas = bloques.flatMap(({ ejercicios }, b) => ejercicios.filter((e) => !e.desconocido).map((e) => [EJERCICIOS[e.id], colorDe(b).color]));
  let i = 0;
  const pasar = () => figurin.poner(...fichas[i++ % fichas.length]);
  if (fichas.length) pasar();
  const turno = fichas.length > 1 ? setInterval(pasar, CADA_EJERCICIO) : 0;
  return { nodo: h('div.escena.portada-desfile', {}, figurin.nodo), parar() { clearInterval(turno); figurin.parar(); } };
}

export function vistaPortada({ rutina, sesion, alEmpezar, alSeguir }) {
  const pasos = crearPasos(rutina);
  const barra = crearBarra();
  const muestra = desfile(rutina);
  barra.poner(discos(rutina, pasos, sesion?.paso ?? 0));
  const ver = ({ bloque, ejercicio }) => {
    if (!ejercicio.desconocido) abrirFicha(EJERCICIOS[ejercicio.id], colorDe(bloque));
  };
  const nodo = h('main.portada', {},
    h('header.portada-titulo', {},
      h('h1', {}, rutina.titulo),
      h('p', {}, sesion ? `Lo dejaste en: ${dondeEstoy(rutina, pasos[sesion.paso]).toLowerCase()}.` : `Unos ${minutos(duracionEstimada(rutina))}.`),
      barra.nodo),
    muestra.nodo,
    h('div.portada-lista', {},
      rutina.avisos.map((aviso) => h('p.aviso', {}, aviso)),
      listaDeBloques(rutina, { alElegir: ver }),
      !sePuede() && h('p.aviso', {}, 'Este navegador no puede mantener la pantalla encendida. Quita el bloqueo automático mientras entrenas.')),
    h('div.portada-mandos', {},
      loCallaElSilencio(navigator) && h('p', {}, 'Quita el modo silencio para oír los pitidos.'),
      h('div.mandos', {},
        sesion && h('button.secundario.con-texto', { type: 'button', onclick: alEmpezar }, 'De cero'),
        h('button.principal', { type: 'button', onclick: sesion ? alSeguir : alEmpezar }, sesion ? 'Seguir' : 'Empezar'))));
  return { nodo, cerrar: muestra.parar };
}
