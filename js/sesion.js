// Por dónde vas: el paso actual, el reloj del descanso y lo que se guarda en el móvil.
// Todo se calcula con la hora del reloj, así que da igual que la pantalla se bloquee.

export const HORAS_DE_MEMORIA = 12;
const MINUTOS_EN_MARCHA = 30;
const CLAVE = 'rutinas:sesion';

const entre = (min, valor, max) => Math.min(max, Math.max(min, valor));

export const empezar = (ahora) => ({ paso: 0, desde: ahora, inicio: ahora, extra: 0 });

export const saltarA = (sesion, pasos, paso, ahora) => ({ ...sesion, paso: entre(0, paso, pasos.length), desde: ahora, extra: 0 });

export const avanzar = (sesion, pasos, ahora) => saltarA(sesion, pasos, sesion.paso + 1, ahora);

export function retroceder(sesion, pasos, ahora) {
  let paso = sesion.paso - 1;
  while (paso > 0 && pasos[paso].tipo === 'descanso') paso--;
  return saltarA(sesion, pasos, paso, ahora);
}

export const alargarDescanso = (sesion, segundos) => ({ ...sesion, extra: sesion.extra + segundos });

/** Segundos que quedan de descanso (0 si ya ha terminado o si no es un descanso). */
export function restante(sesion, pasos, ahora) {
  const paso = pasos[sesion.paso];
  if (paso?.tipo !== 'descanso') return 0;
  return Math.max(0, Math.ceil(paso.segundos + sesion.extra - (ahora - sesion.desde) / 1000));
}

export const proximoEjercicio = (pasos, desde) => pasos.slice(desde + 1).find((p) => p.tipo === 'ejercicio');

/** Si acabas de tocar algo sigues entrenando: al recargar la página se vuelve directo al ejercicio. */
export const vaEnMarcha = (sesion, ahora) => Boolean(sesion) && ahora - sesion.desde < MINUTOS_EN_MARCHA * 60_000;

/** Un disco por cada ronda de la rutina, para cargar la barra. `parte` es lo que llevas de esa ronda. */
export function discos({ bloques }, pasos, pasoActual) {
  return bloques.flatMap(({ rondas }, bloque) =>
    Array.from({ length: rondas }, (_, i) => {
      const suyos = pasos.flatMap((p, n) => (p.tipo === 'ejercicio' && p.bloque === bloque && p.ronda === i + 1 ? [n] : []));
      const estado = pasoActual > suyos.at(-1) ? 'puesto' : pasoActual >= suyos[0] ? 'ahora' : 'pendiente';
      return { bloque, ronda: i + 1, estado, parte: suyos.filter((n) => n < pasoActual).length / suyos.length };
    }),
  );
}

export function guardar(almacen, enlace, sesion) {
  try {
    almacen.setItem(CLAVE, JSON.stringify({ enlace, ...sesion }));
  } catch {
    // Navegación privada o sin sitio: se puede entrenar igual, solo que sin memoria.
  }
}

export function recuperar(almacen, enlace, pasos, ahora) {
  try {
    const { enlace: suyo, ...sesion } = JSON.parse(almacen.getItem(CLAVE));
    const reciente = ahora - sesion.desde < HORAS_DE_MEMORIA * 3_600_000;
    const aMedias = Number.isInteger(sesion.paso) && sesion.paso >= 0 && sesion.paso < pasos.length;
    return suyo === enlace && reciente && aMedias ? sesion : null;
  } catch {
    return null;
  }
}

export function olvidar(almacen) {
  try {
    almacen.removeItem(CLAVE);
  } catch {
    // Nada que olvidar.
  }
}
