// Crear elementos sin HTML escrito a mano: lo que llega en el enlace entra siempre como texto.
const SVG = 'http://www.w3.org/2000/svg';

/** h('button.principal', { onclick }, 'Empezar'). Las claves con -- son variables de CSS. */
export function h(etiqueta, atributos = {}, ...hijos) {
  const [nombre, ...clases] = etiqueta.split('.');
  const nodo = document.createElement(nombre);
  if (clases.length) nodo.className = clases.join(' ');
  for (const [clave, valor] of Object.entries(atributos)) {
    if (valor === undefined || valor === null || valor === false) continue;
    if (clave.startsWith('on')) nodo.addEventListener(clave.slice(2), valor);
    else if (clave.startsWith('--')) nodo.style.setProperty(clave, valor);
    else nodo.setAttribute(clave, valor === true ? '' : valor);
  }
  nodo.append(...hijos.flat().filter((x) => x !== undefined && x !== null && x !== false));
  return nodo;
}

const TRAZOS = {
  atras: 'M15 4 7 12l8 8',
  cerrar: 'M5.5 5.5l13 13M18.5 5.5l-13 13',
  lista: 'M4 6.5h16M4 12h16M4 17.5h16',
  play: 'M8 5v14l11-7z',
  pausa: 'M8.5 5v14M15.5 5v14',
  hecho: 'M4 12.5l5.5 5.5L20 6.5',
};

export function icono(nombre) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `icono icono-${nombre}`);
  svg.setAttribute('aria-hidden', 'true');
  const trazo = document.createElementNS(SVG, 'path');
  trazo.setAttribute('d', TRAZOS[nombre]);
  svg.append(trazo);
  return svg;
}

/** Las variables de color de un bloque, para pasarlas a h(). */
export const conColor = ({ color, sombra, sobre }) => ({ '--color': color, '--sombra': sombra, '--sobre': sobre });
