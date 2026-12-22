// Todos los ejercicios que hay dibujados, por zonas.
import { h, conColor } from '../dom.js';
import { colorDe } from '../colores.js';
import { EJERCICIOS, ZONAS } from '../ejercicios.js';
import { miniatura } from '../figurin.js';
import { sobreElEjercicio } from '../textos.js';
import { abrirFicha } from './hojas.js';

export function vistaCatalogo() {
  const zonas = Object.entries(ZONAS).map(([zona, nombre]) => [zona, nombre, Object.values(EJERCICIOS).filter((e) => e.zona === zona)]);
  const nodo = h('main.catalogo', {},
    h('header', {}, h('h1', {}, 'Ejercicios'), h('p', {}, `${Object.keys(EJERCICIOS).length} con dibujo. Toca uno para ver cómo se hace.`), h('a', { href: '#' }, 'Cómo pedir tu rutina')),
    h('nav.zonas', { 'aria-label': 'Zonas' }, zonas.map(([zona, nombre]) => h('button', { type: 'button', onclick: () => document.getElementById(`zona-${zona}`).scrollIntoView() }, nombre))),
    zonas.map(([zona, nombre, fichas], i) => h('section', { ...conColor(colorDe(i)), id: `zona-${zona}` },
      h('h2', {}, nombre),
      h('ul.rejilla', {}, fichas.map((ficha) => h('li', {}, h('button.fila', { type: 'button', onclick: () => abrirFicha(ficha, colorDe(i)) },
        miniatura(ficha, colorDe(i).color),
        h('span.fila-texto', {}, h('span.fila-nombre', {}, ficha.nombre), h('span.fila-nota', {}, sobreElEjercicio(ficha))))))))));
  return { nodo };
}
