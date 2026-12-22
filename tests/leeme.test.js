import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EJERCICIOS } from '../js/ejercicios.js';
import { leerRutina } from '../js/rutina.js';

const leeme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

test('las rutinas de ejemplo del README funcionan tal cual', () => {
  const ejemplos = leeme.match(/^#\S+:\S+$/gm) ?? [];
  assert.ok(ejemplos.length, 'el README enseña cómo se escribe una rutina');
  for (const ejemplo of ejemplos) {
    const { avisos, bloques } = leerRutina(ejemplo, EJERCICIOS);
    assert.deepEqual(avisos, [], ejemplo);
    assert.ok(bloques.every((b) => b.ejercicios.every((e) => EJERCICIOS[e.id])), ejemplo);
  }
});
