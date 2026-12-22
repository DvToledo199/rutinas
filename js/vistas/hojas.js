// Las hojas que se abren por encima sin perder el sitio: cómo se hace un ejercicio y la rutina entera.
import { h, conColor } from '../dom.js';
import { crearFigurin } from '../figurin.js';
import { colorDe } from '../colores.js';
import { sobreElEjercicio } from '../textos.js';
import { listaDeBloques } from './bloques.js';

function abrirHoja(clase, color, contenido, alCerrar) {
  const cerrar = () => hoja.close();
  const hoja = h(`dialog.hoja.${clase}`, {
    ...conColor(color),
    onclose: () => { hoja.remove(); alCerrar?.(); },
    onclick: (e) => { if (e.target === hoja) cerrar(); },
  }, h('div.hoja-dentro', {}, contenido(cerrar), h('div.mandos', {}, h('button.principal', { type: 'button', onclick: cerrar }, 'Volver'))));
  document.body.append(hoja);
  hoja.showModal();
}

export const consejos = ({ claves, evita }) => [
  h('ul.claves', {}, claves.map((clave) => h('li', {}, clave))),
  h('p.evita', {}, h('strong', {}, 'Evita: '), evita.charAt(0).toLowerCase() + evita.slice(1)),
];

/** Cómo se hace: el dibujo en movimiento y sus claves. */
export function abrirFicha(ficha, color = colorDe(0)) {
  const figurin = crearFigurin({ girable: true });
  abrirHoja('ficha', color, () => [
    h('div.escena', {}, figurin.nodo),
    h('div.ficha-texto', {}, h('h2', {}, ficha.nombre), consejos(ficha), h('p.datos', {}, sobreElEjercicio(ficha))),
  ], figurin.parar);
  figurin.poner(ficha, color.color);
}

/** Hay navegadores que no dejan copiar con un botón: el texto a la vista y ya seleccionado. */
export function abrirTexto(texto) {
  const caja = h('textarea', { readonly: true, 'aria-label': 'Texto para la IA' }, texto);
  abrirHoja('para-copiar', colorDe(0), () => [h('h2', {}, 'Cópialo desde aquí'), h('p', {}, 'Este navegador no deja copiar con el botón. El texto ya está seleccionado: solo falta copiarlo.'), caja]);
  caja.select();
}

/** La rutina entera; al tocar un ejercicio se salta a él. */
export function abrirRutina(rutina, actual, alElegir) {
  abrirHoja('indice', colorDe(actual.bloque), (cerrar) => [
    h('h2', {}, rutina.titulo),
    listaDeBloques(rutina, { actual, alElegir: (donde) => { cerrar(); alElegir(donde); } }),
  ]);
}
