import test from 'node:test';
import assert from 'node:assert/strict';
import { leerRutina, crearPasos, duracionEstimada } from '../js/rutina.js';

// Catálogo mínimo: estas pruebas no dependen de los dibujos.
const catalogo = {
  'sentadilla-bulgara': { nombre: 'Sentadilla búlgara', unidad: 'reps', defecto: 10, lados: 'pierna' },
  'subida-banqueta': { nombre: 'Subida a la banqueta', unidad: 'reps', defecto: 8, lados: 'pierna' },
  plancha: { nombre: 'Plancha', unidad: 'segundos', defecto: 30 },
  'plancha-lateral': { nombre: 'Plancha lateral', unidad: 'segundos', defecto: 30, lados: 'lado' },
  'curl-biceps': { nombre: 'Curl de bíceps', unidad: 'reps', defecto: 12, alias: ['biceps'] },
};
const leer = (hash) => leerRutina(hash, catalogo);

test('lee título, rondas, descanso y ejercicios de un enlace normal', () => {
  const r = leer('#Fuerza-en-casa/3x60:sentadilla-bulgara=10,plancha=40s');
  assert.equal(r.titulo, 'Fuerza en casa');
  assert.equal(r.bloques.length, 1);
  assert.equal(r.bloques[0].rondas, 3);
  assert.equal(r.bloques[0].descanso, 60);
  assert.deepEqual(
    r.bloques[0].ejercicios.map((e) => [e.id, e.cantidad, e.unidad]),
    [['sentadilla-bulgara', '10', 'reps'], ['plancha', 40, 'segundos']],
  );
  assert.deepEqual(r.avisos, []);
});

test('lee varios bloques con nombre propio', () => {
  const r = leer('#Hoy/Piernas@3x60:sentadilla-bulgara=10/Core@2x30:plancha=30s');
  assert.deepEqual(r.bloques.map((b) => [b.nombre, b.rondas, b.descanso]), [['Piernas', 3, 60], ['Core', 2, 30]]);
});

test('lee la nota de un ejercicio', () => {
  const r = leer('#Hoy/3x60:curl-biceps=12=6-kg');
  assert.equal(r.bloques[0].ejercicios[0].nota, '6 kg');
});

test('usa la cantidad por defecto del ejercicio si el enlace no la trae', () => {
  const r = leer('#Hoy/3x60:plancha,curl-biceps');
  assert.deepEqual(r.bloques[0].ejercicios.map((e) => [e.cantidad, e.unidad]), [[30, 'segundos'], ['12', 'reps']]);
});

test('entiende minutos, márgenes de repeticiones y series al máximo', () => {
  const r = leer('#Hoy/3x60:plancha=1min,curl-biceps=10-12,subida-banqueta=max');
  assert.deepEqual(r.bloques[0].ejercicios.map((e) => [e.cantidad, e.unidad]), [[60, 'segundos'], ['10-12', 'reps'], ['max', 'reps']]);
});

test('acepta el descanso escrito como 60s o 1min', () => {
  assert.equal(leer('#Hoy/3x90s:plancha=30s').bloques[0].descanso, 90);
  assert.equal(leer('#Hoy/3x1min:plancha=30s').bloques[0].descanso, 60);
});

test('pone 60 segundos si falta el descanso, y ninguno si es 0', () => {
  assert.equal(leer('#Hoy/3:plancha=30s').bloques[0].descanso, 60);
  assert.equal(leer('#Hoy/1x0:plancha=30s').bloques[0].descanso, 0);
});

test('lee el enlace aunque el calendario lo haya codificado', () => {
  const r = leer('#Fuerza-en-casa%2F3x60%3Asentadilla-bulgara%3D10%2Cplancha%3D40s');
  assert.equal(r.bloques[0].ejercicios.length, 2);
  assert.equal(r.titulo, 'Fuerza en casa');
});

test('ignora la puntuación que se pega al final del enlace', () => {
  const r = leer('#Hoy/3x60:plancha=40s).');
  assert.equal(r.bloques[0].ejercicios[0].cantidad, 40);
});

test('reconoce mayúsculas, acentos, espacios, guiones bajos y alias', () => {
  const r = leer('#Hoy/3x60:Sentadilla_Búlgara=10,plancha%20lateral=30s,biceps=12');
  assert.deepEqual(r.bloques[0].ejercicios.map((e) => e.id), ['sentadilla-bulgara', 'plancha-lateral', 'curl-biceps']);
  assert.deepEqual(r.avisos, []);
});

test('conserva un ejercicio que no existe y avisa', () => {
  const r = leer('#Hoy/3x60:press-de-pie-raro=10,plancha=40s');
  const [raro, plancha] = r.bloques[0].ejercicios;
  assert.equal(raro.desconocido, true);
  assert.equal(raro.nombre, 'Press de pie raro');
  assert.equal(raro.cantidad, '10');
  assert.equal(plancha.desconocido, false);
  assert.equal(r.avisos.length, 1);
  assert.match(r.avisos[0], /Press de pie raro/);
});

test('sin título, la rutina se llama Rutina de hoy', () => {
  assert.equal(leer('#3x60:plancha=40s').titulo, 'Rutina de hoy');
});

test('devuelve null cuando no hay ninguna rutina en el enlace', () => {
  assert.equal(leer(''), null);
  assert.equal(leer('#'), null);
  assert.equal(leer('#ejercicios'), null);
  assert.equal(leer('#Hoy/3x60:'), null);
});

test('un enlace con porcentajes rotos no revienta', () => {
  assert.equal(leer('#100%/3x60:plancha=40s').bloques[0].ejercicios.length, 1);
});

test('limita las rondas a un número razonable', () => {
  assert.equal(leer('#Hoy/900x60:plancha=40s').bloques[0].rondas, 20);
  assert.equal(leer('#Hoy/0x60:plancha=40s').bloques[0].rondas, 1);
});

test('encadena los ejercicios en bucle y repite las rondas antes del bloque siguiente', () => {
  const r = leer('#Hoy/2x60:sentadilla-bulgara=10,plancha=40s/1x0:curl-biceps=12');
  const orden = crearPasos(r).map((p) => (p.tipo === 'descanso' ? `descanso ${p.segundos}` : `${p.ejercicio.id} r${p.ronda}`));
  assert.deepEqual(orden, [
    'sentadilla-bulgara r1', 'plancha r1', 'descanso 60',
    'sentadilla-bulgara r2', 'plancha r2', 'descanso 60',
    'curl-biceps r1',
  ]);
});

test('no pone descanso después del último ejercicio de la rutina', () => {
  const pasos = crearPasos(leer('#Hoy/3x60:plancha=40s'));
  assert.equal(pasos.at(-1).tipo, 'ejercicio');
  assert.equal(pasos.filter((p) => p.tipo === 'descanso').length, 2);
});

test('sin descanso, una ronda sigue a la otra', () => {
  const pasos = crearPasos(leer('#Hoy/3x0:plancha=40s'));
  assert.equal(pasos.length, 3);
  assert.ok(pasos.every((p) => p.tipo === 'ejercicio'));
});

test('cada paso sabe en qué posición y ronda está', () => {
  const pasos = crearPasos(leer('#Hoy/2x60:sentadilla-bulgara=10,plancha=40s'));
  const { bloque, ronda, rondas, posicion, total } = pasos[4];
  assert.deepEqual({ bloque, ronda, rondas, posicion, total }, { bloque: 0, ronda: 2, rondas: 2, posicion: 1, total: 2 });
});

test('estima la duración contando los dos lados y los descansos', () => {
  // 2 rondas de plancha lateral: 2 × (2 × 30 s + 15 s de colocarse) + 60 s de descanso = 210 s
  const segundos = duracionEstimada(leer('#Hoy/2x60:plancha-lateral=30s'));
  assert.equal(segundos, 210);
});

test('si el ejercicio se mide en segundos, un número suelto son segundos', () => {
  const [e] = leer('#Hoy/3x60:plancha=45').bloques[0].ejercicios;
  assert.deepEqual([e.cantidad, e.unidad], [45, 'segundos']);
});

test('un ejercicio de repeticiones también puede ir por tiempo', () => {
  const [e] = leer('#Hoy/3x60:curl-biceps=40s').bloques[0].ejercicios;
  assert.deepEqual([e.cantidad, e.unidad], [40, 'segundos']);
});

test('reconoce el ejercicio aunque venga en plural', () => {
  const [e] = leer('#Hoy/3x60:sentadillas-bulgaras=10').bloques[0].ejercicios;
  assert.equal(e.id, 'sentadilla-bulgara');
});

test('el nombre del bloque se separa de las rondas con un guion', () => {
  const bloque = (cabecera) => {
    const { nombre, rondas, descanso } = leerRutina(`#Hoy/${cabecera}:sentadilla=10`, catalogo).bloques[0];
    return [nombre, rondas, descanso];
  };
  assert.deepEqual(bloque('Piernas-3x60'), ['Piernas', 3, 60]);
  assert.deepEqual(bloque('Piernas-y-core-3x45'), ['Piernas y core', 3, 45]);
  assert.deepEqual(bloque('Calentar-1x0'), ['Calentar', 1, 0]);
  assert.deepEqual(bloque('Calentar-1'), ['Calentar', 1, 60]);
  assert.deepEqual(bloque('Parte-2-3x60'), ['Parte 2', 3, 60]);
  assert.deepEqual(bloque('Piernas@3x60'), ['Piernas', 3, 60]);
  assert.deepEqual(bloque('Piernas 3x60'), ['Piernas', 3, 60]);
  assert.deepEqual(bloque('Piernas'), ['Piernas', 1, 60]);
  assert.deepEqual(bloque('3x60'), ['', 3, 60]);
});

const resumen = (hash) => leer(hash).bloques.map((b) => b.ejercicios.map((e) => [e.id, e.cantidad, e.unidad, e.nota]));

test('una barra en la cantidad no se come el resto de ejercicios', () => {
  assert.deepEqual(resumen('#Hoy/3x60:sentadilla-bulgara=10/pierna,plancha-lateral=30s/lado,plancha=40s/2x30:curl-biceps=12=6-kg/mano'), [
    [['sentadilla-bulgara', '10', 'reps', ''], ['plancha-lateral', 30, 'segundos', ''], ['plancha', 40, 'segundos', '']],
    [['curl-biceps', '12', 'reps', '6 kg/mano']],
  ]);
});

test('una barra en el título no lo parte', () => {
  assert.equal(leer('#Fuerza/en-casa/3x60:plancha=40s').titulo, 'Fuerza en casa');
});

test('entiende el tiempo aunque lleve algo detrás', () => {
  for (const escrito of ['30s', '30seg', '30segundos', '30s-por-pierna', '30s/pierna', '30 segundos por pierna']) {
    assert.deepEqual(resumen(`#Hoy/3x60:sentadilla-bulgara=${escrito}`)[0][0].slice(1, 3), [30, 'segundos'], escrito);
  }
  assert.deepEqual(resumen('#Hoy/3x60:plancha=1minuto')[0][0].slice(1, 3), [60, 'segundos']);
});

test('si las series vienen dentro del ejercicio, no se confunden con las repeticiones', () => {
  assert.deepEqual(resumen('#Hoy/1x60:curl-biceps=3x10=6-kg,plancha=3x40s,sentadilla-bulgara=1x8-10'), [
    [['curl-biceps', '10', 'reps', '3 series, 6 kg'], ['plancha', 40, 'segundos', '3 series'], ['sentadilla-bulgara', '8-10', 'reps', '']],
  ]);
});

test('ignora lo que el calendario añade al final del enlace', () => {
  assert.deepEqual(resumen('#Hoy/3x60:curl-biceps=12=6-kg,plancha=40s&sa=D&source=calendar&ust=1797&usg=AOvVaw'), [
    [['curl-biceps', '12', 'reps', '6 kg'], ['plancha', 40, 'segundos', '']],
  ]);
  assert.equal(leer('#Pecho & espalda/3x60:plancha=40s').titulo, 'Pecho & espalda');
});

test('lee el enlace aunque lo hayan codificado dos veces', () => {
  const r = leer('#Gl%25C3%25BAteo-y-core/Piernas-3x60%253Asentadilla-bulgara%253D10');
  assert.deepEqual([r.titulo, r.bloques[0].nombre, r.bloques[0].ejercicios[0].cantidad], ['Glúteo y core', 'Piernas', '10']);
});
