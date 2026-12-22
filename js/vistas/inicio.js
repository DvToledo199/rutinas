// Cuando se abre la app sin rutina: de dónde se saca una.
import { h } from '../dom.js';
import { colorDe } from '../colores.js';
import { EJERCICIOS } from '../ejercicios.js';
import { crearFigurin } from '../figurin.js';
import { crearPeticion } from '../peticion.js';
import { abrirTexto } from './hojas.js';

const PASOS = [
  'Copia el texto con el botón de abajo.',
  'Pégalo en ChatGPT, Claude o la IA que uses y escribe detrás qué quieres entrenar.',
  'Te dará un enlace. Ábrelo y aquí tendrás tu rutina.',
];

async function copiar({ currentTarget: boton }) {
  const texto = crearPeticion(new URL('./', location).href);
  try {
    await navigator.clipboard.writeText(texto);
    boton.textContent = 'Copiado. Pégalo en tu IA';
  } catch {
    abrirTexto(texto);
  }
}

export function vistaInicio({ roto, ultima }) {
  const figurin = crearFigurin({ girable: true });
  const nodo = h('main.inicio', {},
    h('div.escena', {}, figurin.nodo),
    h('div.texto', {},
      h('h1', {}, roto ? 'Este enlace no trae ninguna rutina' : 'Pídele tu rutina a una IA'),
      roto ? h('p', {}, 'Puede que esté cortado. Vuelve a abrirlo o pide uno nuevo.') : h('ol.pasos', {}, PASOS.map((paso) => h('li', {}, paso)))),
    h('div.mandos', {},
      ultima && h('a.principal', { href: ultima.enlace }, `Repetir ${ultima.titulo}`),
      h(ultima ? 'button.secundario.con-texto' : 'button.principal', { type: 'button', 'aria-live': 'polite', onclick: copiar }, 'Copiar el texto para la IA'),
      h('a.secundario.con-texto', { href: '#ejercicios' }, 'Ver los ejercicios')));
  figurin.poner(EJERCICIOS.sentadilla, colorDe(0).color);
  return { nodo, cerrar: figurin.parar };
}
