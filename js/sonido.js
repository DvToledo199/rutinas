// Los pitidos de la cuenta atrás, hechos con el propio altavoz: no hay ningún archivo de audio.

/** Qué pitido toca cuando la cuenta atrás pasa de `antes` a `ahora` segundos. */
export function avisoEntre(antes, ahora) {
  if (ahora >= antes) return null;
  if (ahora === 0) return 'largo';
  return ahora <= 3 ? 'corto' : null;
}

const NOTAS = {
  corto: [[784, 0, 0.11]],
  largo: [[1047, 0, 0.16], [1568, 0.17, 0.42]],
};

/** El iPhone y el iPad callan los pitidos en modo silencio. El iPad se presenta como un Mac, pero táctil. */
export const loCallaElSilencio = ({ userAgent, maxTouchPoints }) =>
  /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);

let contexto = null;

/** El móvil solo deja sonar después de un toque: se llama en cada uno. */
export function despertarSonido() {
  try {
    contexto ??= new (globalThis.AudioContext ?? globalThis.webkitAudioContext)();
    // Suena por encima de la música, sin pararla. A cambio, el modo silencio lo calla: Safari no deja las dos cosas a la vez.
    if (navigator.audioSession) navigator.audioSession.type = 'transient';
    if (contexto.state !== 'running') contexto.resume().catch(() => {});
  } catch {
    contexto = null;
  }
}

export function sonar(tipo) {
  if (contexto?.state !== 'running' || !NOTAS[tipo]) return;
  for (const [tono, espera, dura] of NOTAS[tipo]) {
    const [nota, volumen, inicio] = [contexto.createOscillator(), contexto.createGain(), contexto.currentTime + espera];
    nota.type = 'triangle';
    nota.frequency.value = tono;
    volumen.gain.setValueAtTime(0.0001, inicio);
    volumen.gain.exponentialRampToValueAtTime(0.7, inicio + 0.012);
    volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + dura);
    nota.connect(volumen).connect(contexto.destination);
    nota.start(inicio);
    nota.stop(inicio + dura + 0.02);
  }
}
