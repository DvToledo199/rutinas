import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { archivosDeLaApp, crearServicio, crearPortadaHtml } from '../herramientas/preparar.mjs';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const archivos = archivosDeLaApp();

test('la app sabe qué archivos necesita para funcionar sin cobertura', () => {
  for (const a of ['index.html', 'css/estilo.css', 'js/app.js', 'js/ejercicios/piernas.js', 'js/vistas/entreno.js', 'iconos/icono-180.png', 'manifest.webmanifest']) {
    assert.ok(archivos.includes(a), `falta ${a}`);
  }
  assert.ok(!archivos.some((a) => /^(tests|herramientas|docs)\/|package\.json|sw\.js/.test(a)), 'solo lo que usa la app');
});

test('todo lo que un módulo importa existe y está en la lista', () => {
  for (const a of archivos.filter((x) => x.endsWith('.js'))) {
    for (const [, ruta] of leer(a).matchAll(/from '(\.[^']+)'/g)) {
      const destino = new URL(ruta, `http://x/${a}`).pathname.slice(1);
      assert.ok(archivos.includes(destino), `${a} importa ${destino}`);
    }
  }
});

test('lo publicado está al día: npm run preparar después de cada cambio', () => {
  assert.ok(existsSync(new URL('../sw.js', import.meta.url)), 'falta sw.js');
  assert.equal(leer('index.html'), crearPortadaHtml(leer('index.html')));
  assert.equal(leer('sw.js'), crearServicio());
});

test('la copia del móvil comprueba cada archivo, para no mezclar dos versiones', async () => {
  const oyentes = {};
  let pedidos;
  let terminado;
  runInNewContext(crearServicio(), {
    self: { addEventListener: (tipo, f) => { oyentes[tipo] = f; }, skipWaiting: async () => {} },
    caches: { open: async () => ({ addAll: async (lista) => { pedidos = lista; } }) },
    Request: class { constructor(url, opciones) { Object.assign(this, { url, ...opciones }); } },
  });
  oyentes.install({ waitUntil: (p) => { terminado = p; } });
  await terminado;
  assert.deepEqual(Array.from(pedidos, (p) => p.url), archivos);
  for (const { url, cache, integrity } of pedidos) {
    const huella = createHash('sha256').update(readFileSync(new URL(`../${url}`, import.meta.url))).digest('base64');
    assert.equal(integrity, `sha256-${huella}`, url);
    assert.equal(cache, 'reload', url);
  }
});

test('la app no pide nada a ninguna otra web', () => {
  for (const a of archivos.filter((x) => /\.(js|css|html|webmanifest)$/.test(x))) {
    const fuera = [...leer(a).matchAll(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z]{2,}[^\s'"`)]*/gi)].map((m) => m[0]).filter((u) => !u.startsWith('http://www.w3.org/'));
    assert.deepEqual(fuera, [], a);
  }
});
