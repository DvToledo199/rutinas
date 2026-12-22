// Lee la rutina que viaja en el enlace y la convierte en pasos.
//
//   #Fuerza-en-casa/Piernas-3x60:sentadilla-bulgara=10,plancha=40s/2x30:curl-biceps=12=6-kg
//    título        / nombre - rondas x descanso : ejercicio=cantidad=nota , ... / otro bloque

const MAX_RONDAS = 20;
const MAX_DESCANSO = 600;
const DESCANSO_HABITUAL = 60;
const SEGUNDOS_POR_REPETICION = 3.5;
const SEGUNDOS_DE_CAMBIO = 15;

const sinAcentos = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const normalizarId = (texto) =>
  sinAcentos(texto).toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');

const enSingular = (id) => id.split('-').map((palabra) => palabra.replace(/s$/, '')).join('-');

const aTexto = (t) => t.replace(/[-_\s]+/g, ' ').replace(/(\d)(kg|min|cm)\b/g, '$1 $2').trim();

const conMayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const entre = (min, valor, max) => Math.min(max, Math.max(min, valor));

/** Hay calendarios que codifican el enlace una vez, y otros que lo hacen dos. */
function decodificar(texto, veces = 2) {
  if (!veces || !/%[0-9a-f]{2}/i.test(texto)) return texto;
  try {
    return decodificar(decodeURIComponent(texto), veces - 1);
  } catch {
    return texto;
  }
}

function leerTiempo(texto) {
  const minutos = texto.match(/^(\d+)\s*m(?:in(?:utos?)?)?(?:(\d+)\s*s?)?\b/i);
  if (minutos) return Number(minutos[1]) * 60 + Number(minutos[2] ?? 0);
  const segundos = texto.match(/^(\d+)\s*s(?:eg(?:undos?)?)?\b/i);
  return segundos ? Number(segundos[1]) : null;
}

function leerCantidad(texto, ficha) {
  const valor = texto || String(ficha?.defecto ?? 10);
  const tiempo = leerTiempo(valor);
  if (tiempo !== null) return { cantidad: tiempo, unidad: 'segundos' };
  if (/^max/i.test(valor)) return { cantidad: 'max', unidad: 'reps' };
  if (ficha?.unidad === 'segundos') return { cantidad: Number.parseInt(valor, 10) || ficha.defecto, unidad: 'segundos' };
  const reps = valor.match(/^\d+(?:-\d+)?/);
  return { cantidad: reps ? reps[0] : String(ficha?.defecto ?? 10), unidad: 'reps' };
}

function buscarEjercicio(texto, catalogo) {
  const id = normalizarId(texto);
  if (Object.hasOwn(catalogo, id)) return id;
  const buscado = enSingular(id);
  const nombres = (clave) => [clave, normalizarId(catalogo[clave].nombre), ...(catalogo[clave].alias ?? [])];
  return Object.keys(catalogo).find((clave) => nombres(clave).some((n) => enSingular(n) === buscado)) ?? null;
}

function leerEjercicio(texto, catalogo) {
  const [nombre, medida = '', ...nota] = texto.split('=');
  // «3x10»: las series deberían ir en las rondas del bloque, pero que no se pierdan.
  const [, series, cantidad] = medida.trim().match(/^(?:(\d+)\s*[x×]\s*(?=\d))?(.*)$/is);
  const id = buscarEjercicio(nombre, catalogo);
  const ficha = id ? catalogo[id] : null;
  return {
    id: id ?? normalizarId(nombre),
    nombre: ficha?.nombre ?? conMayuscula(aTexto(nombre)),
    ...leerCantidad(cantidad, ficha),
    lados: ficha?.lados ?? null,
    nota: [series > 1 && `${series} series`, aTexto(nota.join('='))].filter(Boolean).join(', '),
    desconocido: !ficha,
  };
}

function leerBloque(texto, catalogo) {
  const corte = texto.indexOf(':');
  const cabecera = texto.slice(0, corte);
  const series = cabecera.match(/(?:^|[-_@\s])(\d+)\s*(?:[x×]\s*(\w+))?\s*$/i);
  const descanso = series?.[2] === undefined ? DESCANSO_HABITUAL : leerTiempo(series[2]) ?? Number.parseInt(series[2], 10);
  return {
    nombre: aTexto(series ? cabecera.slice(0, series.index) : cabecera),
    rondas: entre(1, Number(series?.[1] ?? 1), MAX_RONDAS),
    descanso: entre(0, Number.isNaN(descanso) ? DESCANSO_HABITUAL : descanso, MAX_DESCANSO),
    ejercicios: texto.slice(corte + 1).split(',').filter((e) => normalizarId(e.split('=')[0])).map((e) => leerEjercicio(e, catalogo)),
  };
}

/** Quita lo que se pega al final: la puntuación de la frase y lo que añade el calendario. */
const limpiar = (texto) => texto.replace(/&[a-z_]+=.*$/is, '').replace(/[\s.,;:)\]>"'»/]+$/, '');

/** Separa el título de los bloques. Una barra suelta, como en «10/pierna», no abre bloque. */
function trocear(texto) {
  const [titulo, bloques] = [[], []];
  for (const parte of texto.split('/')) {
    if (parte.includes(':')) bloques.push(parte);
    else if (bloques.length) bloques.push(`${bloques.pop()}/${parte}`);
    else titulo.push(parte);
  }
  return { titulo: aTexto(titulo.join(' ')), bloques };
}

/** Devuelve la rutina del enlace, o null si el enlace no lleva ninguna. */
export function leerRutina(hash, catalogo) {
  const { titulo, bloques: textos } = trocear(limpiar(decodificar((hash ?? '').replace(/^#/, ''))));
  const bloques = textos.map((t) => leerBloque(t, catalogo)).filter((b) => b.ejercicios.length);
  if (!bloques.length) return null;
  const desconocidos = [...new Set(bloques.flatMap((b) => b.ejercicios).filter((e) => e.desconocido).map((e) => e.nombre))];
  return {
    titulo: titulo || 'Rutina de hoy',
    bloques,
    avisos: desconocidos.map((nombre) => `«${nombre}» todavía no tiene dibujo.`),
  };
}

/** Pone los ejercicios en fila: ronda a ronda dentro de cada bloque, con sus descansos. */
export function crearPasos({ bloques }) {
  const pasos = [];
  bloques.forEach(({ rondas, descanso, ejercicios }, bloque) => {
    for (let ronda = 1; ronda <= rondas; ronda++) {
      ejercicios.forEach((ejercicio, posicion) => {
        pasos.push({ tipo: 'ejercicio', bloque, ronda, rondas, posicion, total: ejercicios.length, ejercicio });
      });
      const esElFinal = bloque === bloques.length - 1 && ronda === rondas;
      if (descanso > 0 && !esElFinal) pasos.push({ tipo: 'descanso', bloque, ronda, rondas, segundos: descanso });
    }
  });
  return pasos;
}

function segundosDeEjercicio({ cantidad, unidad, lados }) {
  const veces = lados ? 2 : 1;
  if (unidad === 'segundos') return cantidad * veces + SEGUNDOS_DE_CAMBIO;
  const reps = cantidad === 'max' ? 12 : Number(String(cantidad).split('-').at(-1));
  return Math.round(reps * SEGUNDOS_POR_REPETICION) * veces + SEGUNDOS_DE_CAMBIO;
}

/** Segundos aproximados que dura la rutina entera. */
export function duracionEstimada(rutina) {
  return crearPasos(rutina).reduce((suma, p) => suma + (p.tipo === 'descanso' ? p.segundos : segundosDeEjercicio(p.ejercicio)), 0);
}
