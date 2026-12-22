import test from 'node:test';
import assert from 'node:assert/strict';
import { leerRuta } from '../js/ruta.js';
import { EJERCICIOS } from '../js/ejercicios.js';

const ruta = (hash) => leerRuta(hash, EJERCICIOS);

test('sin nada en el enlace se abre el inicio', () => {
  assert.deepEqual(ruta(''), { pantalla: 'inicio', roto: false });
  assert.deepEqual(ruta('#'), { pantalla: 'inicio', roto: false });
});

test('#ejercicios abre el catálogo, escrito de cualquier manera', () => {
  for (const h of ['#ejercicios', '#Ejercicios', '#ejercicios/', '#EJERCICIOS.']) assert.equal(ruta(h).pantalla, 'catalogo', h);
});

test('un enlace con ejercicios abre la rutina', () => {
  const r = ruta('#Hoy/3x60:sentadilla');
  assert.equal(r.pantalla, 'rutina');
  assert.equal(r.rutina.titulo, 'Hoy');
});

test('si el enlace trae algo que no se entiende, lo dice en vez de quedarse en blanco', () => {
  assert.deepEqual(ruta('#hola-que-tal'), { pantalla: 'inicio', roto: true });
  assert.deepEqual(ruta('#Fuerza/3x60:'), { pantalla: 'inicio', roto: true });
});
