// El texto que se pega en una IA para que prepare rutinas y dé el enlace de cada una.
// La lista de ejercicios y los ejemplos salen del catálogo, así que van siempre al día.
import { EJERCICIOS, ZONAS } from './ejercicios.js';
import { leerRutina } from './rutina.js';
import { cabeceraDeBloque, cantidad, sobreElEjercicio } from './textos.js';

const CIRCUITO = '#Piernas-y-abdomen/Piernas-3x60:sentadilla-bulgara=10,subida-explosiva=8,puente-una-pierna=12/Abdomen-2x45:plancha=40s,plancha-lateral=30s';
const SERIES = '#Fuerza-de-piernas/Calentar-1x0:gato-camello=8,sentadilla=12/Pesado-3x90:extension-pierna=10=20-kg/Para-acabar-2x30:puente-gluteo=max,almeja-goma=12-15';
const CORTA = '#Hombros/3x60:rotacion-externa-goma=12,apertura-goma=12=muy-despacio,tiron-cara-goma=10';

const enMinuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);

/** La rutina de un enlace en texto normal, tal como debe ir debajo de él. */
function enTexto(hash) {
  const { bloques } = leerRutina(hash, EJERCICIOS);
  return bloques.map(({ ejercicios }, i) => {
    const { titulo, detalle } = cabeceraDeBloque(bloques, i);
    const cabecera = [titulo, enMinuscula(detalle)].filter(Boolean).join(', ');
    return [`${cabecera}:`, ...ejercicios.map((e) => [`- ${e.nombre}`, enMinuscula(cantidad(e)), e.nota].filter(Boolean).join(', '))].join('\n');
  }).join('\n\n');
}

const habitual = ({ defecto, unidad, lados }) => cantidad({ cantidad: unidad === 'segundos' ? defecto : String(defecto), unidad, lados });

export const comoSeEscribe = (direccion) => `CÓMO SE ESCRIBE EL ENLACE

Primero va la dirección de la app, ${direccion} y pegada a ella, sin espacio, la rutina con esta forma:

#Titulo/Bloque-RONDASxDESCANSO:ejercicio=cantidad,ejercicio=cantidad/Otro-bloque-RONDASxDESCANSO:ejercicio=cantidad

Los ejemplos que siguen enseñan cómo se escribe, no lo que me tienes que poner. El primero:

${direccion}${CIRCUITO}

Ese enlace es esta rutina:

${enTexto(CIRCUITO)}

Los ejercicios de un bloque se hacen seguidos, uno detrás de otro. Al acabar el último se descansa y se vuelve al primero, hasta completar las rondas. Solo entonces empieza el bloque siguiente. Para hacer varias series seguidas de lo mismo, pon un bloque con un solo ejercicio.

Otro ejemplo, con calentamiento sin descansos, tres series seguidas con peso y un final distinto:

${direccion}${SERIES}

${enTexto(SERIES)}

Y uno corto, sin nombre de bloque:

${direccion}${CORTA}

${enTexto(CORTA)}

Reglas:

- No hay un formato fijo: pon los bloques y los ejercicios que quieras, y de 1 a 20 rondas en cada bloque.
- Los ejercicios se escriben con el nombre exacto de la lista del final.
- El descanso va en segundos, hasta 600, y se hace después de cada ronda, también al pasar de un bloque a otro. Con 0 no hay descanso.
- La cantidad puede ser: repeticiones (10), un margen (8-10), todas las que pueda (max), segundos (40s) o minutos (1min).
- Si el ejercicio es por pierna, por brazo o por lado, la cantidad es la de cada uno: 10 son 10 con cada pierna.
- Las series son las rondas del bloque. No las pongas en el ejercicio: nada de 3x10.
- Detrás de la cantidad puede ir una nota muy corta, con otro signo igual: =10=6-kg o =10=muy-despacio. Pon ahí el peso si lo sabes; si no, déjalo sin nota.
- En el enlace no puede haber espacios: usa guiones. Tampoco comas, barras ni dos puntos dentro de los nombres o las notas.
- Las tildes y las eñes se quitan o se codifican: Glúteo se escribe Gluteo o Gl%C3%BAteo.`;

export const listaDeEjercicios = () => `LISTA DE EJERCICIOS

Cada línea trae el nombre para el enlace, el nombre que se ve en la app, la cantidad habitual y el material.

${Object.entries(ZONAS).map(([zona, nombre]) => {
  const suyos = Object.entries(EJERCICIOS).filter(([, e]) => e.zona === zona);
  return [nombre, ...suyos.map(([id, e]) => `- ${id}: ${e.nombre}. ${habitual(e)}. ${sobreElEjercicio(e)}`)].join('\n');
}).join('\n\n')}`;

/** La dirección es la de la web en la que se copia: los enlaces que dé la IA llevarán a ella. */
export const crearPeticion = (direccion) => `PREPÁRAME RUTINAS DE FUERZA PARA ESTA APP

Entreno con una app que me va guiando: enseña un dibujo en movimiento de cada ejercicio, cuenta los segundos y los descansos, y me lleva de un ejercicio al siguiente. Tú decides qué toca. Cada rutina va escrita entera dentro de un enlace: yo lo abro en el móvil o en la tableta y empiezo.


QUÉ TIENES QUE HACER

1. Lee lo que quiero, que está al final del todo. Si no he puesto nada o falta algo importante, pregúntamelo antes de seguir: qué quiero trabajar, qué días y cuánto tiempo tengo, qué material hay y si hay algo que no deba hacer.
2. Dame cada rutina así: primero el enlace, entero y él solo en una línea, y debajo la misma rutina en texto normal.
3. Si puedes escribir en mi calendario, ofrécete a ponerla en su día: el enlace en la primera línea de la descripción y la rutina en texto normal debajo.

Antes de darme un enlace, repasa que esté entero, que todos los ejercicios existan en la lista y que diga lo mismo que el texto de debajo.


${comoSeEscribe(direccion)}


CÓMO ELEGIR LOS EJERCICIOS

- Solo los que pueda hacer con el material que tengo.
- No juntes mucho material distinto en el mismo bloque, para no estar montando y desmontando cosas entre ejercicios.
- Si te pido varios días, varía un poco: ni siempre los mismos ejercicios ni siempre de la misma forma.
- Si hace falta uno que no está en la lista, ponlo igual en el enlace con su nombre, por ejemplo press-pallof=12. La app enseñará el nombre y la cantidad, sin dibujo.


${listaDeEjercicios()}


ESTO ES LO QUE QUIERO:
`;
