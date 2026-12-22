// Se acabó: el muñeco levanta la barra que has cargado.
import { h } from '../dom.js';
import { colorDe } from '../colores.js';
import { crearFigurin } from '../figurin.js';
import { levantar } from '../final.js';
import { minutos } from '../textos.js';

export function vistaFinal({ rutina, sesion, alCerrar }) {
  const figurin = crearFigurin({ girable: true });
  const rondas = rutina.bloques.flatMap(({ rondas: n }, b) => Array(n).fill(colorDe(b).color));
  const nodo = h('main.final', {},
    h('div.escena', {}, figurin.nodo),
    h('div.texto', {},
      h('h1', {}, 'Rutina terminada'),
      h('p.cantidad', {}, `${rondas.length} ${rondas.length === 1 ? 'ronda' : 'rondas'} en ${minutos((sesion.desde - sesion.inicio) / 1000)}`)),
    h('div.mandos', {}, h('button.principal', { type: 'button', onclick: alCerrar }, 'Cerrar')));
  figurin.poner(levantar(rondas), colorDe(0).color);
  return { nodo, cerrar: figurin.parar };
}
