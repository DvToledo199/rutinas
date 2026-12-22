import test from 'node:test';
import assert from 'node:assert/strict';
import { avisoEntre, loCallaElSilencio } from '../js/sonido.js';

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

test('sabe en qué aparatos el modo silencio calla los pitidos: iPhone y iPad', () => {
  const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15';
  const APARATOS = {
    iPhone: ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', 5, true],
    'iPad, que se presenta como un Mac': [MAC, 5, true],
    Mac: [MAC, 0, false],
    Android: ['Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', 5, false],
    'Windows táctil': ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 10, false],
  };
  for (const [cual, [userAgent, maxTouchPoints, loCalla]] of Object.entries(APARATOS)) {
    assert.equal(loCallaElSilencio({ userAgent, maxTouchPoints }), loCalla, cual);
  }
});
