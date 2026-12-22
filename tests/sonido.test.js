import test from 'node:test';
import assert from 'node:assert/strict';
import { avisoEntre } from '../js/sonido.js';

test('pita en los tres últimos segundos y al terminar', () => {
  assert.equal(avisoEntre(5, 4), null);
  assert.equal(avisoEntre(4, 3), 'corto');
  assert.equal(avisoEntre(3, 2), 'corto');
  assert.equal(avisoEntre(2, 1), 'corto');
  assert.equal(avisoEntre(1, 0), 'largo');
});

test('no repite el pitido mientras el segundo no cambia', () => {
  assert.equal(avisoEntre(3, 3), null);
  assert.equal(avisoEntre(0, 0), null);
});

test('si el móvil ha estado dormido y ya se acabó, solo suena el final', () => {
  assert.equal(avisoEntre(40, 0), 'largo');
  assert.equal(avisoEntre(40, 20), null);
});

test('al alargar el descanso no suena nada', () => {
  assert.equal(avisoEntre(2, 17), null);
});
