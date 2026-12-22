import test from 'node:test';
import assert from 'node:assert/strict';
import { colorDe, BLOQUES } from '../js/colores.js';

const luz = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05);

test('el texto se lee bien sobre el color de cada bloque, lleno y vacío', () => {
  for (const { color, sombra, sobre } of BLOQUES) {
    assert.ok(contraste(color, sobre) >= 4.5, `${sobre} sobre ${color}: ${contraste(color, sobre).toFixed(2)}`);
    assert.ok(contraste(sombra, sobre) >= 4.5, `${sobre} sobre ${sombra}: ${contraste(sombra, sobre).toFixed(2)}`);
  }
});

test('hay cuatro colores distintos y a partir del quinto bloque se repiten', () => {
  assert.equal(new Set(BLOQUES.map((b) => b.color)).size, 4);
  assert.equal(colorDe(4), colorDe(0));
});
