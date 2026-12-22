// Cuando se abre la app sin rutina.
import { h } from '../dom.js';
import { colorDe } from '../colores.js';
import { EJERCICIOS } from '../ejercicios.js';
import { crearFigurin } from '../figurin.js';

export function vistaInicio({ roto, ultima }) {
  const figurin = crearFigurin({ girable: true });
  const nodo = h('main.inicio', {},
    h('div.escena', {}, figurin.nodo),
    h('div.texto', {},
      h('h1', {}, roto ? 'Este enlace no trae ninguna rutina' : 'Abre el enlace de tu rutina'),
      h('p', {}, roto ? 'Puede que esté cortado. Vuelve a abrirlo o pide uno nuevo.' : 'La rutina va dentro del enlace: al abrirlo aparece aquí.')),
    h('div.mandos.apilados', {},
      ultima && h('a.principal', { href: ultima.enlace }, `Repetir ${ultima.titulo}`),
      h('a.secundario.con-texto', { href: '#ejercicios' }, 'Ver los ejercicios')));
  figurin.poner(EJERCICIOS.sentadilla, colorDe(0).color);
  return { nodo, cerrar: figurin.parar };
}
