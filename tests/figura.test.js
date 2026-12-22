import test from 'node:test';
import assert from 'node:assert/strict';
import { largo, resta, mezclar, dosHuesos, envolvente, crearCamara, punto, unitario, perpendicular } from '../js/espacio.js';
import { esqueleto, MEDIDAS } from '../js/figura.js';
import { linea, momento } from '../js/tiempo.js';

const cerca = (a, b, margen = 0.01) => assert.ok(Math.abs(a - b) <= margen, `${a} debería estar cerca de ${b}`);
const distancia = (a, b) => largo(resta(a, b));

const DE_PIE = { cadera: [0, 92], torso: 0, piernas: { pie: [12, 0, 10] }, brazos: { hombro: [0, 0], codo: [0, 0] } };

test('dos huesos llegan al sitio sin estirarse', () => {
  const { medio, fin } = dosHuesos([0, 100, 0], [20, 60, 0], 30, 25, [-1, 0, 0]);
  cerca(distancia([0, 100, 0], medio), 30);
  cerca(distancia(medio, fin), 25);
  cerca(distancia(fin, [20, 60, 0]), 0);
});

test('si el sitio queda lejos, el brazo se estira hacia él y no se rompe', () => {
  const { medio, fin } = dosHuesos([0, 0, 0], [500, 0, 0], 30, 25, [0, 1, 0]);
  cerca(fin[0], 55, 0.1);
  assert.ok([...medio, ...fin].every(Number.isFinite));
});

test('la articulación dobla hacia el lado que se le pide', () => {
  assert.ok(dosHuesos([0, 100, 0], [0, 60, 0], 30, 25, [-1, 0, 0]).medio[0] < -1);
  assert.ok(dosHuesos([0, 100, 0], [0, 60, 0], 30, 25, [1, 0, 0]).medio[0] > 1);
});

test('de pie, los tobillos quedan a su altura y la cabeza a la de un adulto', () => {
  const e = esqueleto(DE_PIE);
  cerca(e.D.tobillo[1], MEDIDAS.tobillo);
  cerca(e.I.tobillo[1], MEDIDAS.tobillo);
  assert.ok(e.cabeza.centro[1] > 155 && e.cabeza.centro[1] < 172, `cabeza a ${e.cabeza.centro[1]}`);
});

test('una pose simétrica sale igual por los dos lados', () => {
  const e = esqueleto({ ...DE_PIE, cadera: [-20, 55], torso: 30, brazos: { agarre: [30, 110, 12] } });
  for (const parte of ['hombro', 'codo', 'muneca', 'rodilla', 'tobillo']) {
    const [x, y, z] = e.D[parte];
    cerca(distancia([x, y, -z], e.I[parte]), 0);
  }
});

test('las rodillas doblan hacia delante y los codos hacia atrás', () => {
  const e = esqueleto({ ...DE_PIE, cadera: [0, 70], brazos: { agarre: [5, 85, 18] } });
  assert.ok(e.D.rodilla[0] > e.D.cadera[0] + 5);
  assert.ok(e.D.codo[0] < e.D.hombro[0] - 5);
});

test('los huesos miden siempre lo mismo', () => {
  const e = esqueleto({ ...DE_PIE, cadera: [-20, 60], torso: 40, columna: 20, giro: 30, brazos: { agarre: [30, 90, 12] } });
  for (const lado of [e.D, e.I]) {
    cerca(distancia(lado.hombro, lado.codo), MEDIDAS.brazo);
    cerca(distancia(lado.codo, lado.muneca), MEDIDAS.antebrazo);
    cerca(distancia(lado.cadera, lado.rodilla), MEDIDAS.muslo);
    cerca(distancia(lado.rodilla, lado.tobillo), MEDIDAS.pierna);
  }
});

test('el puño queda justo donde está la barra', () => {
  const e = esqueleto({ ...DE_PIE, brazos: { agarre: [35, 120, 20] } });
  cerca(distancia(e.D.puno, [35, 120, 20]), 0, 0.05);
  cerca(distancia(e.I.puno, [35, 120, -20]), 0, 0.05);
});

test('al levantar el talón, la punta del pie no se mueve', () => {
  const llano = esqueleto(DE_PIE);
  const puntas = esqueleto({ ...DE_PIE, cadera: [2, 101], piernas: { pie: [12, 0, 10], talon: 45 } });
  cerca(distancia(llano.D.pie.bola, puntas.D.pie.bola), 0);
  assert.ok(puntas.D.tobillo[1] > llano.D.tobillo[1] + 4);
});

test('entre dos posturas se pasa poco a poco', () => {
  assert.deepEqual(mezclar({ a: [0, 10], b: 4, c: 'x' }, { a: [10, 20], b: 8, c: 'y' }, 0.5), { a: [5, 15], b: 6, c: 'y' });
  assert.deepEqual(mezclar({ a: 1 }, { a: 3 }, 0), { a: 1 });
});

test('la cámara de lado ve a la persona mirando a la derecha', () => {
  const lado = crearCamara({ giro: 0, alto: 0 });
  assert.ok(lado([10, 0, 0])[0] > lado([0, 0, 0])[0]);
  assert.ok(lado([0, 10, 0])[1] < lado([0, 0, 0])[1], 'arriba es arriba');
  assert.ok(lado([0, 0, 10])[2] > lado([0, 0, 0])[2], 'el lado derecho queda más cerca');
});

test('la cámara de frente ve la mano derecha a la izquierda, como delante de alguien', () => {
  const frente = crearCamara({ giro: 90, alto: 0 });
  assert.ok(frente([0, 0, 10])[0] < frente([0, 0, 0])[0]);
  assert.ok(frente([10, 0, 0])[2] > frente([0, 0, 0])[2]);
});

test('la envolvente rodea los puntos y descarta los de dentro', () => {
  const e = envolvente([[0, 0], [10, 0], [10, 10], [0, 10], [5, 5], [3, 7]]);
  assert.equal(e.length, 4);
});

test('el movimiento va, espera, vuelve y se repite', () => {
  const ejercicio = { poses: [{ v: 0 }, { v: 10 }], ritmo: [1, 1], pausa: 0.5 };
  assert.equal(linea(ejercicio).total, 3);
  assert.equal(momento(ejercicio, 0).pose.v, 0);
  cerca(momento(ejercicio, 0.5).pose.v, 5);
  assert.equal(momento(ejercicio, 1.2).pose.v, 10);
  assert.equal(momento(ejercicio, 2.9).pose.v, 0);
  cerca(momento(ejercicio, 3.5).pose.v, 5);
});

test('con tres posturas vuelve por el mismo camino, o en círculo si es un ciclo', () => {
  const poses = [{ v: 0 }, { v: 10 }, { v: 20 }];
  assert.deepEqual(linea({ poses }).tramos.map((t) => [t.de, t.a]), [[0, 1], [1, 2], [2, 1], [1, 0]]);
  assert.deepEqual(linea({ poses, ciclo: true }).tramos.map((t) => [t.de, t.a]), [[0, 1], [1, 2], [2, 0]]);
});

test('un ejercicio de aguantar tiene una sola postura y no se mueve', () => {
  const ejercicio = { poses: [{ v: 7 }] };
  assert.equal(momento(ejercicio, 0).pose.v, 7);
  assert.equal(momento(ejercicio, 99).pose.v, 7);
  assert.equal(momento(ejercicio, 99).tramo, null);
});

test('un tobillo puede descansar en el otro muslo y lo sigue cuando se mueve, con cualquiera de las dos piernas', () => {
  for (const [cruza, apoya, lado] of [['D', 'I', 1], ['I', 'D', -1]]) {
    for (const muslo of [50, 85, 115]) {
      const e = esqueleto({ ...DE_PIE, cadera: [0, 11], torso: -90, [`pierna${apoya}`]: { cadera: [muslo, 0], rodilla: [0, 0] }, [`pierna${cruza}`]: { sobre: 0.8 } });
      const eje = unitario(resta(e[apoya].rodilla, e[apoya].cadera));
      const hasta = resta(e[cruza].tobillo, e[apoya].cadera);
      const encima = perpendicular(hasta, eje);
      cerca(punto(hasta, eje), 0.8 * MEDIDAS.muslo, 0.05);
      assert.ok(largo(encima) > 9 && largo(encima) < 13, `apoyado, a ${largo(encima)} cm del centro del muslo`);
      assert.ok(punto(encima, perpendicular(resta(e[apoya].tobillo, e[apoya].rodilla), eje)) < 0, 'por delante del muslo, no por detrás');
      cerca(punto(e[cruza].pie.eje, eje), 1);
      assert.ok(e[cruza].rodilla[2] * lado > 15, 'la rodilla se abre hacia su lado');
      cerca(e[cruza].faltaPierna, 0, 0.05);
    }
  }
});

test('las manos apoyadas en el cuerpo lo siguen aunque se incline', () => {
  const brazos = { enPecho: [15, 20, 5] };
  for (const torso of [0, 40, -90]) {
    const e = esqueleto({ ...DE_PIE, torso, brazos });
    const { cintura, frente, arriba, derecha } = e.pecho;
    const esperado = [0, 1, 2].map((i) => cintura[i] + frente[i] * 15 + arriba[i] * 20 + derecha[i] * 5);
    cerca(distancia(e.D.puno, esperado), 0, 0.05);
  }
});

test('las manos en la cintura siguen a la cadera', () => {
  const e = esqueleto({ ...DE_PIE, cadera: [-20, 60], torso: 30, brazos: { enCadera: [4, 14, 14] } });
  cerca(distancia(e.D.puno, e.pelvis.centro), Math.hypot(4, 14, 14), 0.05);
});

test('doblar la muñeca en positivo levanta la mano, con cualquiera de los dos brazos', () => {
  const brazos = { hombro: [60, 0], codo: [90, 0], pulgar: [0, 0, -1], dobla: 40 };
  const e = esqueleto({ ...DE_PIE, brazos });
  assert.ok(e.D.puno[1] > e.D.muneca[1] + 3);
  assert.ok(e.I.puno[1] > e.I.muneca[1] + 3);
});

test('girar el antebrazo en positivo lleva el pulgar hacia fuera', () => {
  const brazos = { hombro: [0, 0], codo: [90, 0], pulgar: [0, 1, 0], rota: 80 };
  const e = esqueleto({ ...DE_PIE, brazos });
  assert.ok(e.D.pulgar[2] > 0.9);
  assert.ok(e.I.pulgar[2] < -0.9);
});

test('la palma apoyada mira al suelo y los pulgares se miran entre sí', () => {
  const e = esqueleto({ ...DE_PIE, cadera: [0, 40], torso: 80, brazos: { palma: [40, 0, 18] } });
  assert.ok(e.D.palma[1] < -0.9);
  assert.ok(e.I.palma[1] < -0.9);
  assert.ok(e.D.pulgar[2] < 0 && e.I.pulgar[2] > 0);
});

test('una postura simétrica pasa poco a poco a otra con cada pierna distinta', () => {
  const poses = [
    { ...DE_PIE },
    { ...DE_PIE, piernas: undefined, piernaD: { pie: [12, 0, 10] }, piernaI: { pie: [-28, 0, 10] } },
  ];
  const pie = (s) => momento({ poses, ritmo: [1, 1], pausa: 0 }, s).pose.piernaI.pie[0];
  cerca(pie(0), 12);
  cerca(pie(0.5), -8);
});

test('un ángulo que solo aparece en una postura parte de cero', () => {
  const ejercicio = { poses: [{ torso: 10 }, { torso: 10, cabeza: -20 }], ritmo: [1, 1], pausa: 0 };
  cerca(momento(ejercicio, 0).pose.cabeza, 0);
  cerca(momento(ejercicio, 0.5).pose.cabeza, -10);
});
