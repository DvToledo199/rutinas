// Los avisos que se ven: la pantalla entera se llena de color un instante, por si el móvil está en silencio.
const DESTELLOS = {
  corto: [{ opacity: [1, 0] }, { duration: 550, easing: 'ease-out' }],
  largo: [{ opacity: [1, 1, 0] }, { duration: 1500 }],
};

/** `tipo` es el mismo que el del pitido. El color lo pone el ::after del nodo. */
export function destellar(nodo, tipo) {
  if (!DESTELLOS[tipo]) return;
  const [cuadros, ritmo] = DESTELLOS[tipo];
  nodo.animate(cuadros, { ...ritmo, pseudoElement: '::after' });
}
