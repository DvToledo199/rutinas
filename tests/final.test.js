import test from 'node:test';
import assert from 'node:assert/strict';
import { levantar } from '../js/final.js';
import { esqueleto } from '../js/figura.js';
import { linea, momento } from '../js/tiempo.js';
import { fotograma } from '../js/escena.js';

const colores = ['#2F6BFF', '#2F6BFF', '#2F6BFF', '#FFC21A', '#FFC21A'];
const discosEn = (f, color) => f.flatMap((g) => g.formas).filter((x) => x.cilindro && x.color === color).length;

test('la barra lleva un disco por ronda en cada lado, del color de su bloque', () => {
  const ej = levantar(colores);
  const objetos = ej.objetos(esqueleto(ej.poses[0]), ej.poses[0]).flat(3);
  assert.equal(discosEn(objetos, '#2F6BFF'), 6);
  assert.equal(discosEn(objetos, '#FFC21A'), 4);
});

test('las manos llegan a la barra durante todo el movimiento', () => {
  const ej = levantar(colores);
  const { total } = linea(ej);
  for (let i = 0; i < 30; i++) {
    const e = esqueleto(momento(ej, (total * i) / 30).pose);
    for (const m of [e.D, e.I]) {
      assert.ok(m.falta < 1.5, `faltan ${m.falta.toFixed(1)} cm en el instante ${i}`);
      assert.ok(m.faltaPierna < 1.5, `al pie le faltan ${m.faltaPierna.toFixed(1)} cm en el instante ${i}`);
    }
  }
});

test('con muchas rondas los discos se estrechan para caber en la barra', () => {
  const ej = levantar(Array(20).fill('#2F6BFF'));
  const f = fotograma(ej, 0);
  const xs = f.grupos.flat().flatMap((p) => p.puntos.map(([x]) => x));
  assert.ok(Math.max(...xs) - Math.min(...xs) < 260);
});
