import test from 'node:test';
import assert from 'node:assert/strict';
import { cantidad, dondeEstoy, enFase, loSiguiente, minutos, reloj, cabeceraDeBloque, sobreElEjercicio } from '../js/textos.js';
import { leerRutina, crearPasos } from '../js/rutina.js';
import { EJERCICIOS } from '../js/ejercicios.js';

const de = (hash) => leerRutina(hash, EJERCICIOS);
const cuanto = (texto) => cantidad(de(`#Hoy/3x60:${texto}`).bloques[0].ejercicios[0]);

test('dice las repeticiones como se dicen hablando', () => {
  assert.equal(cuanto('sentadilla=12'), '12 repeticiones');
  assert.equal(cuanto('sentadilla-bulgara=10'), '10 por pierna');
  assert.equal(cuanto('remo-mancuerna=10'), '10 por brazo');
  assert.equal(cuanto('sentadilla=8-10'), 'De 8 a 10 repeticiones');
  assert.equal(cuanto('sentadilla=1'), '1 repetición');
});

test('dice el tiempo en segundos o minutos', () => {
  assert.equal(cuanto('plancha=40s'), '40 segundos');
  assert.equal(cuanto('plancha-lateral=30s'), '30 segundos por lado');
  assert.equal(cuanto('plancha=60s'), '1 minuto');
  assert.equal(cuanto('plancha=90s'), '1 minuto y 30 s');
});

test('las series al máximo se dicen con palabras', () => {
  assert.equal(cuanto('flexion=max'), 'Todas las que puedas');
  assert.equal(cuanto('sentadilla-bulgara=max'), 'Todas las que puedas por pierna');
});

test('dice en qué bloque y ronda vas', () => {
  const r = de('#Hoy/Piernas@3x60:sentadilla/1x0:plancha');
  const pasos = crearPasos(r);
  assert.equal(dondeEstoy(r, pasos[0]), 'Piernas, ronda 1 de 3');
  assert.equal(dondeEstoy(r, pasos.at(-1)), 'Bloque 2');
  const una = de('#Hoy/3x60:sentadilla');
  assert.equal(dondeEstoy(una, crearPasos(una)[0]), 'Ronda 1 de 3');
});

test('avisa de lo que viene después', () => {
  const pasos = crearPasos(de('#Hoy/2x60:sentadilla,plancha'));
  assert.equal(loSiguiente(pasos, 0), 'Después: plancha');
  assert.equal(loSiguiente(pasos, 1), 'Después: descansas 60 segundos');
  assert.equal(loSiguiente(pasos, pasos.length - 1), 'Es el último');
});

test('no pone en minúscula las siglas de un nombre', () => {
  const pasos = crearPasos(de('#Hoy/1x0:sentadilla,remo-trx,TRX-raro'));
  assert.equal(loSiguiente(pasos, 0), 'Después: remo en TRX');
  assert.equal(loSiguiente(pasos, 1), 'Después: TRX raro');
});

test('redondea la duración a minutos', () => {
  assert.equal(minutos(1490), '25 minutos');
  assert.equal(minutos(50), '1 minuto');
});

test('el reloj cuenta en segundos mientras quepan dos cifras, y luego en minutos', () => {
  assert.equal(reloj(45), '45');
  assert.equal(reloj(60), '60');
  assert.equal(reloj(99), '99');
  assert.equal(reloj(100), '1:40');
  assert.equal(reloj(125), '2:05');
});

test('el cronómetro habla de piernas, brazos o lados según el ejercicio', () => {
  assert.equal(enFase({ fase: 'colocate', lado: 1 }, { lados: null, quieto: true }), 'Colócate');
  assert.equal(enFase({ fase: 'aguanta', lado: 1 }, { lados: null, quieto: true }), 'Aguanta');
  assert.equal(enFase({ fase: 'aguanta', lado: 1 }, { lados: null, quieto: false }), 'En marcha');
  assert.equal(enFase({ fase: 'aguanta', lado: 1 }, { lados: 'lado', quieto: true }), 'Primer lado');
  assert.equal(enFase({ fase: 'cambia', lado: 2 }, { lados: 'pierna', quieto: true }), 'Cambia de pierna');
  assert.equal(enFase({ fase: 'aguanta', lado: 2 }, { lados: 'pierna', quieto: true }), 'Segunda pierna');
  assert.equal(enFase({ fase: 'aguanta', lado: 2 }, { lados: 'brazo', quieto: true }), 'Segundo brazo');
  assert.equal(enFase({ fase: 'fin', lado: 1 }, { lados: null, quieto: true }), 'Hecho');
});

test('la cabecera de cada bloque es corta y dice las rondas y el descanso', () => {
  const uno = (rondas, descanso, nombre = '') => cabeceraDeBloque([{ nombre, rondas, descanso }], 0);
  assert.deepEqual(uno(3, 60), { titulo: '3 rondas', detalle: '60 segundos de descanso entre rondas' });
  assert.deepEqual(uno(2, 0), { titulo: '2 rondas', detalle: 'Sin descanso entre rondas' });
  assert.deepEqual(uno(1, 60), { titulo: '1 ronda', detalle: '' });
  assert.deepEqual(uno(3, 60, 'Piernas'), { titulo: 'Piernas', detalle: '3 rondas con 60 segundos de descanso' });
  assert.deepEqual(uno(2, 0, 'Piernas'), { titulo: 'Piernas', detalle: '2 rondas sin descanso' });
  assert.deepEqual(uno(1, 60, 'Estirar'), { titulo: 'Estirar', detalle: '1 ronda' });
  const dos = [{ nombre: '', rondas: 3, descanso: 90 }, { nombre: '', rondas: 1, descanso: 60 }];
  assert.deepEqual(cabeceraDeBloque(dos, 0), { titulo: 'Bloque 1', detalle: '3 rondas con 1 minuto y 30 s de descanso' });
  assert.deepEqual(cabeceraDeBloque(dos, 1), { titulo: 'Bloque 2', detalle: '1 ronda' });
});

test('cuenta qué material hace falta', () => {
  assert.equal(sobreElEjercicio(EJERCICIOS['sentadilla-bulgara']), 'Necesitas: banqueta.');
  assert.equal(sobreElEjercicio(EJERCICIOS.plancha), 'Sin material.');
  assert.equal(sobreElEjercicio(EJERCICIOS['remo-trx']), 'Necesitas: TRX.');
});
