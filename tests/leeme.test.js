import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { EJERCICIOS } from '../js/ejercicios.js';
import { leerRutina } from '../js/rutina.js';

const deLaRaiz = (ruta) => new URL(`../${ruta}`, import.meta.url);
const leer = (ruta) => readFileSync(deLaRaiz(ruta), 'utf8');

test('el README lo entiende quien solo quiere usar la app', () => {
  const leeme = leer('README.md');
  assert.match(leeme, /https:\/\/\S+\/rutinas\//, 'dice en qué dirección está');
  assert.doesNotMatch(leeme, /`|\bnpm\b|localhost|\bnode\b|\.js\b|\d+\s*x\s*\d+/i, 'lo técnico va en NOTAS-TECNICAS.md');
});

test('los botones que nombra el README existen en la app', () => {
  const app = readdirSync(deLaRaiz('js/vistas')).map((v) => leer(`js/vistas/${v}`)).join('\n');
  const botones = [...leer('README.md').matchAll(/«([^»]+)»/g)].map((m) => m[1]);
  assert.ok(botones.includes('Empezar') && botones.includes('Siguiente'), 'explica cómo se pasa de un ejercicio a otro');
  for (const boton of botones) assert.ok(app.includes(`'${boton}'`), boton);
});

test('el README cuenta de dónde sale el enlace antes de pedir que se abra', () => {
  const leeme = leer('README.md');
  const [pedir, entrenar] = ['Copiar el texto para la IA', 'Empezar'].map((boton) => leeme.indexOf(`«${boton}»`));
  assert.ok(pedir > 0, 'dice con qué botón se copia el texto que se le da a la IA');
  assert.ok(pedir < entrenar, 'primero se pide la rutina y después se entrena');
});

test('los límites que cuentan el README y las notas son los de la app', () => {
  const { rondas, descanso } = leerRutina('#Tope/9999x9999:sentadilla', EJERCICIOS).bloques[0];
  assert.ok(leer('README.md').includes(`hasta ${rondas} rondas`));
  assert.ok(leer('NOTAS-TECNICAS.md').includes(`de 1 a ${rondas} y el descanso, de 0 a ${descanso} segundos`));
});

test('los archivos que enlaza el README existen', () => {
  for (const [, destino] of leer('README.md').matchAll(/\]\((?!https:)([^)]+)\)/g)) assert.ok(existsSync(deLaRaiz(destino)), destino);
});

test('las rutinas de ejemplo de las notas técnicas funcionan tal cual', () => {
  const ejemplos = leer('NOTAS-TECNICAS.md').match(/^#\S+:\S+$/gm) ?? [];
  assert.ok(ejemplos.length, 'enseñan cómo se escribe una rutina');
  for (const ejemplo of ejemplos) {
    const { avisos, bloques } = leerRutina(ejemplo, EJERCICIOS);
    assert.deepEqual(avisos, [], ejemplo);
    assert.ok(bloques.every((b) => b.ejercicios.every((e) => EJERCICIOS[e.id])), ejemplo);
  }
});
