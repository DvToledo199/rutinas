import test from 'node:test';
import assert from 'node:assert/strict';
import { destellar } from '../js/destello.js';
import { avisoEntre } from '../js/sonido.js';

/** Lo que se le pediría al navegador al pasar la cuenta de `antes` a `ahora`. */
function alPasar(antes, ahora) {
  const pedidos = [];
  destellar({ animate: (cuadros, ritmo) => pedidos.push({ cuadros, ritmo }) }, avisoEntre(antes, ahora));
  return pedidos;
}

test('cada pitido lleva su destello, y donde no hay pitido no hay destello', () => {
  assert.equal(alPasar(5, 4).length, 0);
  for (const [antes, ahora] of [[4, 3], [3, 2], [2, 1], [1, 0]]) assert.equal(alPasar(antes, ahora).length, 1, `${antes} a ${ahora}`);
});

test('el destello se ve de golpe y se apaga solo', () => {
  for (const [antes, ahora] of [[4, 3], [1, 0]]) {
    const [{ cuadros }] = alPasar(antes, ahora);
    assert.equal(cuadros.opacity[0], 1);
    assert.equal(cuadros.opacity.at(-1), 0);
  }
});

test('los cortos se apagan antes del siguiente segundo y el del final dura más', () => {
  const [[corto], [largo]] = [alPasar(2, 1), alPasar(1, 0)];
  assert.ok(corto.ritmo.duration < 1000);
  assert.ok(largo.ritmo.duration > corto.ritmo.duration);
});
