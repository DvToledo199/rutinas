import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, ZONAS, MATERIAL } from '../js/ejercicios.js';
import { normalizarId, leerRutina } from '../js/rutina.js';
import { esqueleto } from '../js/figura.js';
import { linea, momento } from '../js/tiempo.js';
import { fotograma, encuadrar } from '../js/escena.js';

const fichas = Object.entries(EJERCICIOS);
const DATOS = ['nombre', 'alias', 'zona', 'material', 'unidad', 'defecto', 'lados', 'claves', 'evita'];
const DIBUJO = ['camara', 'acercar', 'esterilla', 'primerPlano', 'ciclo', 'ritmo', 'pausa', 'poses', 'objetos', 'flechas', 'guias', 'mini'];
const instantes = (ej) => {
  const { total } = linea(ej);
  return total ? Array.from({ length: 24 }, (_, i) => (total * i) / 24) : [0];
};

test('hay un catálogo amplio, con los ejercicios típicos', () => {
  assert.ok(fichas.length >= 55, `solo hay ${fichas.length}`);
  for (const id of ['sentadilla', 'sentadilla-una-pierna', 'sentadilla-bulgara', 'subida-explosiva', 'puente-una-pierna', 'plancha', 'plancha-lateral', 'flexion', 'dominada', 'remo-trx', 'extension-pierna', 'contractora', 'jalon', 'triceps-polea', 'rotacion-externa-goma', 'muneca-firme', 'bajar-muneca']) {
    assert.ok(EJERCICIOS[id], `falta ${id}`);
  }
});

for (const [id, ej] of fichas) {
  test(`${id}: la ficha está completa y es corta`, () => {
    assert.equal(id, normalizarId(id), 'el identificador se puede escribir en un enlace');
    assert.ok(ej.nombre && ej.nombre.length <= 36, `nombre: ${ej.nombre}`);
    assert.ok(ZONAS[ej.zona], `zona desconocida: ${ej.zona}`);
    assert.ok(Array.isArray(ej.material) && ej.material.every((m) => MATERIAL[m]), `material: ${ej.material}`);
    assert.ok(['reps', 'segundos'].includes(ej.unidad) && ej.defecto > 0);
    assert.ok([undefined, 'pierna', 'lado', 'brazo'].includes(ej.lados));
    assert.ok(ej.claves.length >= 2 && ej.claves.length <= 3 && ej.claves.every((c) => c.length <= 90), 'claves cortas');
    assert.ok(ej.evita.length <= 90, 'evita corto');
    assert.deepEqual(Object.keys(ej).filter((k) => ![...DATOS, ...DIBUJO].includes(k)), [], 'solo lo que la app usa');
  });

  test(`${id}: manos y pies llegan a su sitio en todo el movimiento`, () => {
    for (const s of instantes(ej)) {
      const e = esqueleto(momento(ej, s).pose);
      for (const [lado, m] of [['derecha', e.D], ['izquierda', e.I]]) {
        assert.ok(m.falta < 1.5, `a la mano ${lado} le faltan ${m.falta.toFixed(1)} cm en el segundo ${s.toFixed(2)}`);
        assert.ok(m.faltaPierna < 1.5, `al pie ${lado} le faltan ${m.faltaPierna.toFixed(1)} cm en el segundo ${s.toFixed(2)}`);
      }
    }
  });

  test(`${id}: nada atraviesa el suelo`, () => {
    for (const s of instantes(ej)) {
      const e = esqueleto(momento(ej, s).pose);
      const partes = { cabeza: [e.cabeza.centro, 9], cadera: [e.pelvis.centro, 8.5], pecho: [e.pecho.centro, 8.5] };
      for (const [lado, m] of [['derecho', e.D], ['izquierdo', e.I]]) {
        Object.assign(partes, { [`hombro ${lado}`]: [m.hombro, 4], [`codo ${lado}`]: [m.codo, 3.5], [`muñeca ${lado}`]: [m.muneca, 2.5], [`rodilla ${lado}`]: [m.rodilla, 4.5], [`tobillo ${lado}`]: [m.tobillo, 3], [`punta del pie ${lado}`]: [m.pie.bola, -1.5] });
      }
      for (const [parte, [p, minimo]] of Object.entries(partes)) {
        assert.ok(p[1] >= minimo, `${parte} a ${p[1].toFixed(1)} cm del suelo en el segundo ${s.toFixed(2)}`);
      }
    }
  });

  test(`${id}: el dibujo se puede pintar entero y cabe en la pantalla`, () => {
    const marco = encuadrar(ej, 390, 400);
    assert.ok(marco.escala > 0.8 && Number.isFinite(marco.x + marco.y), `escala ${marco.escala}`);
    for (const s of instantes(ej)) {
      const f = fotograma(ej, s);
      for (const p of f.grupos.flat()) assert.ok(p.puntos.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)));
    }
  });

  test(`${id}: si se mueve, lleva flechas; si es de aguantar, va en segundos`, () => {
    if (ej.poses.length > 1) {
      const conFlecha = linea(ej).tramos.some((t) => fotograma(ej, t.inicio + t.dura / 2).flechas.length);
      assert.ok(conFlecha, 'ningún tramo enseña una flecha');
    } else {
      assert.equal(ej.unidad, 'segundos');
    }
  });
}

test('ningún nombre ni alias se repite', () => {
  const vistos = new Map();
  for (const [id, ej] of fichas) {
    for (const n of new Set([id, normalizarId(ej.nombre), ...(ej.alias ?? []).map(normalizarId)])) {
      assert.ok(!vistos.has(n), `${n} está en ${vistos.get(n)} y en ${id}`);
      vistos.set(n, id);
    }
  }
});

test('cada ejercicio se puede pedir por su identificador y por su nombre', () => {
  for (const [id, ej] of fichas) {
    for (const texto of [id, ej.nombre.replaceAll(' ', '-')]) {
      const r = leerRutina(`#Hoy/3x60:${encodeURIComponent(texto)}`, EJERCICIOS);
      assert.equal(r.bloques[0].ejercicios[0].id, id, `«${texto}» lleva a ${r.bloques[0].ejercicios[0].id}`);
    }
  }
});
