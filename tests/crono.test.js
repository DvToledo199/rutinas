import test from 'node:test';
import assert from 'node:assert/strict';
import { faseDe, arrancar, pausar, seguir, transcurrido, COLOCARSE } from '../js/crono.js';

const plancha = { cantidad: 40, lados: null };
const lateral = { cantidad: 30, lados: 'lado' };

test('primero da unos segundos para colocarse', () => {
  assert.deepEqual(faseDe(plancha, 0), { fase: 'colocate', lado: 1, quedan: COLOCARSE, parte: 1 });
  assert.equal(faseDe(plancha, COLOCARSE - 1).quedan, 1);
});

test('luego cuenta el ejercicio hacia atrás', () => {
  const f = faseDe(plancha, COLOCARSE + 10);
  assert.equal(f.fase, 'aguanta');
  assert.equal(f.quedan, 30);
  assert.equal(f.parte, 0.75);
});

test('termina cuando se acaba el tiempo', () => {
  assert.equal(faseDe(plancha, COLOCARSE + 40).fase, 'fin');
  assert.equal(faseDe(plancha, 9999).fase, 'fin');
});

test('en los ejercicios por lados avisa para cambiar y repite', () => {
  assert.deepEqual([faseDe(lateral, COLOCARSE + 29).fase, faseDe(lateral, COLOCARSE + 29).lado], ['aguanta', 1]);
  assert.deepEqual([faseDe(lateral, COLOCARSE + 30).fase, faseDe(lateral, COLOCARSE + 30).lado], ['cambia', 2]);
  const segundo = faseDe(lateral, 2 * COLOCARSE + 30);
  assert.deepEqual([segundo.fase, segundo.lado, segundo.quedan], ['aguanta', 2, 30]);
  assert.equal(faseDe(lateral, 2 * COLOCARSE + 60).fase, 'fin');
});

test('los segundos que quedan se redondean hacia arriba', () => {
  assert.equal(faseDe(plancha, COLOCARSE + 0.2).quedan, 40);
  assert.equal(faseDe(plancha, COLOCARSE + 39.5).quedan, 1);
});

test('en pausa el tiempo no corre, y al seguir continúa donde estaba', () => {
  let c = arrancar(1000);
  assert.equal(transcurrido(c, 6000), 5);
  c = pausar(c, 6000);
  assert.equal(transcurrido(c, 60_000), 5);
  assert.equal(c.corre, false);
  c = seguir(c, 60_000);
  assert.equal(transcurrido(c, 62_000), 7);
});
