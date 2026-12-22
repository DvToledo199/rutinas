// Un color por bloque, como los discos de una barra. `sombra` es el fondo cuando se vacía el descanso.
const TINTA = '#16223B';
const BLANCO = '#FFFFFF';

export const BLOQUES = [
  { color: '#2563F0', sombra: '#1846B4', sobre: BLANCO },
  { color: '#FFC21A', sombra: '#DFA200', sobre: TINTA },
  { color: '#0B8048', sombra: '#075E34', sobre: BLANCO },
  { color: '#D4322C', sombra: '#A2211C', sobre: BLANCO },
];

export const colorDe = (bloque) => BLOQUES[bloque % BLOQUES.length];
