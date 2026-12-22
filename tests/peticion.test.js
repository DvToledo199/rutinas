import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, ZONAS } from '../js/ejercicios.js';
import { crearPeticion } from '../js/peticion.js';
import { leerRutina } from '../js/rutina.js';

const DIRECCION = 'https://ejemplo.test/rutinas/';
const texto = crearPeticion(DIRECCION);

test('la IA recibe todos los ejercicios, cada uno en su zona y con su nombre para el enlace', () => {
  const zonas = texto.split('LISTA DE EJERCICIOS')[1].split(/\n\n(?=[A-ZÁÉÍÓÚ])/);
  for (const [id, { nombre, zona }] of Object.entries(EJERCICIOS)) {
    const suya = zonas.find((z) => z.startsWith(`${ZONAS[zona]}\n`));
    assert.equal(suya.split('\n').filter((l) => l.startsWith(`- ${id}: ${nombre}.`)).length, 1, `${id} va en ${zona}`);
  }
});

test('los enlaces de ejemplo funcionan y se pueden pegar en cualquier sitio', () => {
  const enlaces = texto.match(/https:\/\/\S+#\S+/g);
  assert.ok(enlaces.length >= 3, 'hacen falta varios ejemplos distintos');
  for (const enlace of enlaces) {
    assert.match(enlace, /^[\x21-\x7e]+[a-z0-9]$/i, 'sin espacios ni tildes, y sin un signo al final que se pueda perder');
    const { avisos, bloques } = leerRutina(new URL(enlace).hash, EJERCICIOS);
    assert.deepEqual(avisos, [], enlace);
    const escritos = enlace.split('#')[1].split(/[:,]/).filter((t) => t.includes('=')).map((t) => t.split('=')[0]);
    assert.deepEqual(bloques.flatMap((b) => b.ejercicios.map((e) => e.id)), escritos, 'con los nombres exactos de la lista');
  }
});

test('la IA sabe hasta dónde se puede llegar', () => {
  const { rondas, descanso } = leerRutina('#Tope/9999x9999:sentadilla', EJERCICIOS).bloques[0];
  assert.ok(texto.includes(`de 1 a ${rondas} rondas`));
  assert.ok(texto.includes(`hasta ${descanso}`));
});

test('los enlaces llevan a la misma web en la que se copia el texto', () => {
  const direcciones = crearPeticion('http://localhost:8377/').match(/https?:\/\/\S+/g);
  assert.deepEqual(direcciones.filter((d) => !d.startsWith('http://localhost:8377/')), []);
});

test('termina donde cada uno escribe lo que quiere, para seguir escribiendo nada más pegarlo', () => {
  assert.match(texto, /ESTO ES LO QUE QUIERO:\n$/);
});
