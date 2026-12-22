// La lista de la rutina, bloque a bloque. La usan la portada y la hoja que se abre entrenando.
import { h, conColor } from '../dom.js';
import { colorDe } from '../colores.js';
import { discosDe } from '../barra.js';
import { miniatura } from '../figurin.js';
import { cantidad, cabeceraDeBloque } from '../textos.js';
import { EJERCICIOS } from '../ejercicios.js';

function fila(ejercicio, color, { actual, alElegir }) {
  const ficha = EJERCICIOS[ejercicio.id];
  return h('li', {}, h('button.fila', { type: 'button', 'aria-current': actual && 'step', onclick: alElegir },
    ficha ? miniatura(ficha, color) : h('span.miniatura.sin-dibujo', { 'aria-hidden': 'true' }, '?'),
    h('span.fila-texto', {},
      h('span.fila-nombre', {}, ejercicio.nombre),
      h('span.fila-cantidad', {}, cantidad(ejercicio)),
      ejercicio.nota && h('span.fila-nota', {}, ejercicio.nota),
      ejercicio.desconocido && h('span.fila-nota', {}, 'Todavía no tiene dibujo'))));
}

/** `actual` es {bloque, posicion} si se está entrenando; `alElegir` recibe lo mismo y el ejercicio. */
export function listaDeBloques({ bloques }, { actual, alElegir }) {
  return h('ol.bloques', {}, bloques.map((bloque, b) => {
    const color = colorDe(b);
    const { titulo, detalle } = cabeceraDeBloque(bloques, b);
    return h('li.bloque', conColor(color),
      h('header', {},
        discosDe(b, bloque.rondas),
        h('h2', {}, titulo),
        detalle && h('p', {}, detalle)),
      h('ul', {}, bloque.ejercicios.map((ejercicio, posicion) => fila(ejercicio, color.color, {
        actual: actual?.bloque === b && actual.posicion === posicion,
        alElegir: () => alElegir({ bloque: b, posicion, ejercicio }),
      }))));
  }));
}
