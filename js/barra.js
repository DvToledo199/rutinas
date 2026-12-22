// La barra que se va cargando: un disco por ronda, del color de su bloque.
import { h } from './dom.js';
import { colorDe } from './colores.js';

export function crearBarra() {
  const nodo = h('div.barra', { 'aria-hidden': 'true' });
  let antes = [];
  return {
    nodo,
    poner(discos) {
      nodo.replaceChildren(...discos.map(({ bloque, estado, parte }, i) => {
        const recien = estado === 'puesto' && antes[i] && antes[i] !== 'puesto';
        const cambia = i > 0 && discos[i - 1].bloque !== bloque;
        return h(`i.disco.${estado}${recien ? '.recien' : ''}${cambia ? '.otro-bloque' : ''}`, { '--disco': colorDe(bloque).color, '--parte': parte, '--orden': Math.min(bloque, 4) });
      }));
      antes = discos.map((d) => d.estado);
    },
  };
}

/** Los discos de un solo bloque, para su título en la lista. */
export const discosDe = (bloque, rondas) => h('span.discos', { 'aria-hidden': 'true' }, Array.from({ length: rondas }, () => h('i.disco.puesto', { '--disco': colorDe(bloque).color })));
