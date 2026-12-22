import test from 'node:test';
import assert from 'node:assert/strict';
import { leerRutina, crearPasos } from '../js/rutina.js';
import { empezar, avanzar, retroceder, saltarA, alargarDescanso, restante, discos, guardar, recuperar, olvidar, proximoEjercicio, vaEnMarcha, HORAS_DE_MEMORIA } from '../js/sesion.js';

const catalogo = {
  sentadilla: { nombre: 'Sentadilla', unidad: 'reps', defecto: 10 },
  plancha: { nombre: 'Plancha', unidad: 'segundos', defecto: 30 },
  curl: { nombre: 'Curl', unidad: 'reps', defecto: 12 },
};
// 2 rondas de sentadilla y plancha con 60 s de descanso, y luego 1 ronda de curl.
const rutina = leerRutina('#Hoy/2x60:sentadilla=10,plancha=40s/1x0:curl=12', catalogo);
const pasos = crearPasos(rutina);
const T0 = 1_000_000;
const almacenFalso = () => {
  const datos = new Map();
  return { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => datos.set(k, String(v)), removeItem: (k) => datos.delete(k) };
};

test('empieza en el primer ejercicio', () => {
  assert.deepEqual(empezar(T0), { paso: 0, desde: T0, inicio: T0, extra: 0 });
});

test('siguiente recorre los ejercicios y llega al descanso', () => {
  let s = empezar(T0);
  s = avanzar(s, pasos, T0 + 1000);
  assert.equal(pasos[s.paso].ejercicio.id, 'plancha');
  s = avanzar(s, pasos, T0 + 2000);
  assert.equal(pasos[s.paso].tipo, 'descanso');
  assert.equal(s.desde, T0 + 2000);
});

test('después del último paso la rutina queda terminada', () => {
  let s = empezar(T0);
  for (let i = 0; i < pasos.length; i++) s = avanzar(s, pasos, T0);
  assert.equal(s.paso, pasos.length);
  assert.equal(avanzar(s, pasos, T0).paso, pasos.length);
});

test('atrás vuelve al ejercicio anterior sin parar en los descansos', () => {
  const s = saltarA(empezar(T0), pasos, 3, T0);
  assert.equal(pasos[3].ejercicio.id, 'sentadilla');
  assert.equal(pasos[retroceder(s, pasos, T0).paso].ejercicio.id, 'plancha');
});

test('atrás en el primer ejercicio no hace nada', () => {
  assert.equal(retroceder(empezar(T0), pasos, T0).paso, 0);
});

test('el descanso se mide con el reloj, aunque la app se haya cerrado', () => {
  const s = saltarA(empezar(T0), pasos, 2, T0);
  assert.equal(restante(s, pasos, T0 + 20_000), 40);
  assert.equal(restante(s, pasos, T0 + 500_000), 0);
});

test('los segundos que faltan se redondean hacia arriba', () => {
  const s = saltarA(empezar(T0), pasos, 2, T0);
  assert.equal(restante(s, pasos, T0 + 100), 60);
  assert.equal(restante(s, pasos, T0 + 59_900), 1);
});

test('se puede alargar el descanso, y el siguiente vuelve a durar lo normal', () => {
  let s = saltarA(empezar(T0), pasos, 2, T0);
  s = alargarDescanso(s, 15);
  assert.equal(restante(s, pasos, T0), 75);
  s = saltarA(s, pasos, 5, T0);
  assert.equal(restante(s, pasos, T0), 60);
});

test('un disco por ronda: puestos los terminados, a medias el de ahora', () => {
  const ver = (paso) => discos(rutina, pasos, paso).map((d) => `${d.bloque}:${d.estado}`);
  assert.deepEqual(ver(0), ['0:ahora', '0:pendiente', '1:pendiente']);
  assert.deepEqual(ver(2), ['0:puesto', '0:pendiente', '1:pendiente']);
  assert.deepEqual(ver(3), ['0:puesto', '0:ahora', '1:pendiente']);
  assert.deepEqual(ver(pasos.length), ['0:puesto', '0:puesto', '1:puesto']);
});

test('recuerda por dónde ibas al volver a abrir el mismo enlace', () => {
  const a = almacenFalso();
  const s = saltarA(empezar(T0), pasos, 4, T0 + 5000);
  guardar(a, '#Hoy/a', s);
  const vuelta = recuperar(a, '#Hoy/a', pasos, T0 + 60_000);
  assert.equal(vuelta?.paso, 4);
  assert.equal(vuelta.inicio, T0);
});

test('otra rutina empieza de cero', () => {
  const a = almacenFalso();
  guardar(a, '#Hoy/a', saltarA(empezar(T0), pasos, 4, T0));
  assert.equal(recuperar(a, '#Hoy/b', pasos, T0), null);
});

test('la misma rutina otro día empieza de cero', () => {
  const a = almacenFalso();
  guardar(a, '#Hoy/a', saltarA(empezar(T0), pasos, 4, T0));
  assert.equal(recuperar(a, '#Hoy/a', pasos, T0 + (HORAS_DE_MEMORIA + 1) * 3_600_000), null);
});

test('una rutina ya terminada, u olvidada, no se retoma', () => {
  const a = almacenFalso();
  guardar(a, '#Hoy/a', saltarA(empezar(T0), pasos, pasos.length, T0));
  assert.equal(recuperar(a, '#Hoy/a', pasos, T0), null);
  guardar(a, '#Hoy/a', saltarA(empezar(T0), pasos, 2, T0));
  olvidar(a);
  assert.equal(recuperar(a, '#Hoy/a', pasos, T0), null);
});

test('si lo guardado está roto o el navegador no deja guardar, no revienta', () => {
  const roto = { getItem: () => '{esto no es', setItem() { throw new Error('sin sitio'); }, removeItem() {} };
  assert.equal(recuperar(roto, '#Hoy/a', pasos, T0), null);
  assert.doesNotThrow(() => guardar(roto, '#Hoy/a', empezar(T0)));
  assert.equal(recuperar(null, '#Hoy/a', pasos, T0), null);
});

test('el disco de la ronda actual se va llenando con cada ejercicio', () => {
  const r = leerRutina('#Hoy/2x60:sentadilla,plancha', catalogo);
  const p = crearPasos(r);
  const partes = (paso) => discos(r, p, paso).map((d) => d.parte);
  assert.deepEqual(partes(0), [0, 0]);
  assert.deepEqual(partes(1), [0.5, 0]);
  assert.deepEqual(partes(2), [1, 0]);
  assert.deepEqual(partes(p.length), [1, 1]);
});

test('sabe cuál es el siguiente ejercicio aunque ahora toque descansar', () => {
  const p = crearPasos(leerRutina('#Hoy/2x60:sentadilla,plancha', catalogo));
  assert.equal(proximoEjercicio(p, 2).ejercicio.id, 'sentadilla');
  assert.equal(proximoEjercicio(p, 2).ronda, 2);
  assert.equal(proximoEjercicio(p, p.length - 1), undefined);
});

test('si se recarga la página a mitad de entreno, sigue en marcha; al cabo de un rato pregunta', () => {
  const sesion = empezar(0);
  assert.equal(vaEnMarcha(sesion, 10 * 60_000), true);
  assert.equal(vaEnMarcha(sesion, 31 * 60_000), false);
  assert.equal(vaEnMarcha(null, 0), false);
});
