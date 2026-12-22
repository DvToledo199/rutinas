import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, ZONAS, MATERIAL } from '../js/ejercicios.js';
import { normalizarId, leerRutina } from '../js/rutina.js';
import { largo, perpendicular, punto, resta, unitario } from '../js/espacio.js';
import { esqueleto, MEDIDAS } from '../js/figura.js';
import { alCompas, linea, momento } from '../js/tiempo.js';
import { COLOCARSE, faseDe } from '../js/crono.js';
import { fotograma, encuadrar } from '../js/escena.js';

const fichas = Object.entries(EJERCICIOS);
const DATOS = ['nombre', 'alias', 'zona', 'material', 'unidad', 'defecto', 'lados', 'claves', 'evita'];
const DIBUJO = ['camara', 'acercar', 'esterilla', 'primerPlano', 'ciclo', 'aguanta', 'ritmo', 'pausa', 'poses', 'objetos', 'flechas', 'guias', 'mini'];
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

/** Dónde queda algo respecto al muslo izquierdo: a qué altura (0 cadera, 1 rodilla), a qué distancia y si está por delante o por detrás. */
function desdeElMuslo(e, p) {
  const muslo = unitario(resta(e.I.rodilla, e.I.cadera));
  const hasta = resta(p, e.I.cadera);
  const lado = perpendicular(hasta, muslo);
  const espinilla = perpendicular(resta(e.I.tobillo, e.I.rodilla), muslo);
  return { altura: punto(hasta, muslo) / MEDIDAS.muslo, distancia: largo(lado), detras: punto(lado, espinilla) > 0 };
}

test('estirar-gluteo: se encuentra por los nombres con los que se conoce', () => {
  for (const nombre of ['Estiramiento de glúteo en figura de 4', 'Estiramiento del piriforme', 'Figura 4 tumbado']) {
    assert.equal(leerRutina(`#Hoy/1x0:${encodeURIComponent(nombre)}`, EJERCICIOS).bloques[0].ejercicios[0].id, 'estirar-gluteo', nombre);
  }
});

test('estirar-gluteo: las piernas forman un 4 todo el rato, con la cabeza y los hombros en el suelo', () => {
  const ej = EJERCICIOS['estirar-gluteo'];
  for (const s of instantes(ej)) {
    const e = esqueleto(momento(ej, s).pose);
    const { altura, distancia, detras } = desdeElMuslo(e, e.D.tobillo);
    assert.ok(altura > 0.78 && altura < 0.92, `el tobillo cruza al ${Math.round(altura * 100)} % del muslo en el segundo ${s.toFixed(2)}`);
    assert.ok(!detras && distancia > 8.5 && distancia < 12.5, `el tobillo queda a ${distancia.toFixed(1)} cm del centro del muslo en el segundo ${s.toFixed(2)}`);
    assert.ok(e.D.rodilla[2] > e.D.cadera[2] + 12, 'la rodilla cruzada se abre hacia fuera');
    assert.ok(e.cabeza.centro[1] < 14 && e.D.hombro[1] < 12 && e.I.hombro[1] < 12, 'cabeza y hombros en el suelo');
  }
});

test('estirar-gluteo: empieza con el pie apoyado y acaba con el muslo hacia el pecho, cogido por detrás', () => {
  const ej = EJERCICIOS['estirar-gluteo'];
  const [inicio, final] = ej.poses.map(esqueleto);
  const alPecho = (e) => largo(resta(e.I.rodilla, e.pecho.centro));
  assert.ok(Math.abs(inicio.I.pie.bola[1]) < 1 && Math.abs(inicio.I.pie.eje[1]) < 0.05, 'el pie empieza plano en el suelo');
  assert.ok(final.I.tobillo[1] > 40, 'y acaba en el aire');
  assert.ok(alPecho(final) < alPecho(inicio) - 15, `la rodilla pasa de ${alPecho(inicio).toFixed(0)} a ${alPecho(final).toFixed(0)} cm del pecho`);
  for (const lado of ['D', 'I']) {
    const { altura, distancia, detras } = desdeElMuslo(final, final[lado].puno);
    assert.ok(detras && distancia < 14 && altura > 0.4 && altura < 0.9, `mano ${lado}: al ${Math.round(altura * 100)} %, a ${distancia.toFixed(1)} cm, ${detras ? 'detrás' : 'delante'}`);
  }
});

/** Lo que enseña el dibujo cada décima con la cuenta en marcha, igual que en la pantalla de entrenar, hasta que baja al terminar. */
function conLaCuenta(ej, cantidad) {
  let [fase, dibujo, desde] = [null, ej, 0];
  const total = (ej.lados ? 2 : 1) * (COLOCARSE + cantidad) + linea(ej).tramos[1].dura;
  return Array.from({ length: total * 10 + 1 }, (_, i) => {
    const s = i / 10;
    const ahora = faseDe({ cantidad, lados: ej.lados }, s).fase;
    if (ahora !== fase) {
      const paso = alCompas(ej, ahora);
      [fase, dibujo, desde] = [ahora, paso.dibujo, s - paso.desde];
    }
    return { s, fase, e: esqueleto(momento(dibujo, s - desde).pose) };
  });
}

for (const [id, ej] of fichas.filter(([, { aguanta }]) => aguanta)) {
  test(`${id}: es para aguantar, así que con la cuenta en marcha se coloca a tiempo, se queda quieto y no da saltos`, () => {
    assert.equal(ej.unidad, 'segundos');
    assert.equal(ej.poses.length, 2, 'una postura para colocarse y otra para aguantar');
    const vistos = conLaCuenta(ej, 20);
    const final = esqueleto(ej.poses[1]);
    const separacion = (a, b) => Math.max(...['D', 'I'].flatMap((l) => ['puno', 'rodilla', 'tobillo'].map((p) => largo(resta(a[l][p], b[l][p])))));
    assert.ok(separacion(vistos[0].e, esqueleto(ej.poses[0])) < 0.1, 'al empezar se ve cómo colocarse');
    for (const { s, e } of vistos.filter((v) => v.fase === 'aguanta')) assert.ok(separacion(e, final) < 0.1, `se mueve en el segundo ${s}`);
    vistos.slice(1).forEach(({ s, e }, i) => assert.ok(separacion(e, vistos[i].e) < 10, `da un salto en el segundo ${s}`));
    if (ej.lados) assert.ok(vistos.some((v) => v.fase === 'cambia' && separacion(v.e, final) > 20), 'al cambiar de lado baja');
    assert.ok(separacion(vistos.at(-1).e, final) > 20, 'al terminar baja');
  });
}

test('estirar-gluteo: se queda quieto durante la cuenta, y sin ella pasa más tiempo quieto que moviéndose', () => {
  const ej = EJERCICIOS['estirar-gluteo'];
  assert.equal(ej.aguanta, true);
  const { tramos, total } = linea(ej);
  assert.ok(tramos[0].espera > total / 2, `${tramos[0].espera} de ${total} segundos`);
});
