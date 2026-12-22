// El cronómetro de los ejercicios por tiempo.

export const COLOCARSE = 5;

/** Qué toca cuando han pasado tantos segundos desde que se le dio a Empezar. */
export function faseDe({ cantidad, lados }, pasados) {
  const fases = [['colocate', 1, COLOCARSE], ['aguanta', 1, cantidad], ...(lados ? [['cambia', 2, COLOCARSE], ['aguanta', 2, cantidad]] : [])];
  let resto = pasados;
  for (const [fase, lado, dura] of fases) {
    if (resto < dura) return { fase, lado, quedan: Math.ceil(dura - resto), parte: (dura - resto) / dura };
    resto -= dura;
  }
  return { fase: 'fin', lado: lados ? 2 : 1, quedan: 0, parte: 0 };
}

export const arrancar = (ahora) => ({ corre: true, desde: ahora, acumulado: 0 });
export const transcurrido = ({ corre, desde, acumulado }, ahora) => acumulado + (corre ? (ahora - desde) / 1000 : 0);
export const pausar = (crono, ahora) => ({ corre: false, desde: ahora, acumulado: transcurrido(crono, ahora) });
export const seguir = (crono, ahora) => ({ ...crono, corre: true, desde: ahora });
