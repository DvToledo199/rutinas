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
    self: { addEventListener: (tipo, f) => { oyentes[tipo] = f; }, location: new URL('https://ejemplo.test/rutinas/sw.js'), skipWaiting: async () => {} },
    caches: { open: async () => ({ addAll: async (lista) => { pedidos = lista; } }) },
    URL,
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

/** El servicio en marcha sobre lo que el móvil tiene guardado: { versión: { archivo: contenido } }. */
function servicioCon(guardado) {
  const RAIZ = 'https://ejemplo.test/rutinas/';
  const oyentes = {};
  // Como en el navegador, lo guardado recuerda la dirección de la que vino.
  const sacar = (contenido, archivo) => Object.defineProperty(new Response(contenido, { headers: { 'content-type': `tipo/${archivo}` } }), 'url', { value: RAIZ + archivo });
  runInNewContext(crearServicio(), {
    self: { addEventListener: (tipo, f) => { oyentes[tipo] = f; }, location: new URL('sw.js', RAIZ), clients: { claim: async () => {} } },
    caches: {
      keys: async () => Object.keys(guardado),
      delete: async (version) => delete guardado[version],
      match: async (archivo, { cacheName }) => (guardado[cacheName]?.[archivo] === undefined ? undefined : sacar(guardado[cacheName][archivo], archivo)),
    },
    fetch: async () => new Response('de internet'),
    URL, Response,
  });
  return {
    async activar() {
      let hecho;
      oyentes.activate({ waitUntil: (p) => { hecho = p; } });
      await hecho;
    },
    async pedir(ruta) {
      let respuesta;
      oyentes.fetch({ request: new Request(new URL(ruta, RAIZ)), respondWith: (p) => { respuesta = p; } });
      const { url, headers } = await respuesta;
      return { url, tipo: headers.get('content-type'), texto: await (await respuesta).text() };
    },
  };
}

const VERSION = crearServicio().match(/VERSION = '([^']+)'/)[1];
const ANTERIOR = 'rutinas-000000000001';

test('en el móvil cada versión sale de su propia carpeta, para que el navegador no junte piezas de dos', async () => {
  const guardado = { [VERSION]: { ...Object.fromEntries(archivos.map((a) => [a, `contenido de ${a}`])), 'index.html': leer('index.html') } };
  const { pedir } = servicioCon(guardado);
  const piezas = [...(await pedir('')).texto.matchAll(/(?:href|src)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  assert.equal(new Set(piezas).size, archivos.filter((a) => /\.(js|css)$/.test(a)).length);
  for (const pieza of piezas) {
    assert.ok(pieza.startsWith(`${VERSION}/`), pieza);
    const archivo = pieza.slice(VERSION.length + 1);
    // Sin dirección propia (url: ''), el navegador le pone la que pidió, y lo que importe el módulo saldrá de la misma carpeta.
    assert.deepEqual(await pedir(pieza), { url: '', tipo: `tipo/${archivo}`, texto: `contenido de ${archivo}` });
  }
});

test('una página abierta antes de actualizarse sigue recibiendo las piezas de su versión', async () => {
  const { activar, pedir } = servicioCon({ [ANTERIOR]: { 'js/app.js': 'app anterior' }, [VERSION]: { 'js/app.js': 'app nueva' } });
  await activar();
  assert.equal((await pedir(`${ANTERIOR}/js/app.js`)).texto, 'app anterior');
  assert.equal((await pedir(`${VERSION}/js/app.js`)).texto, 'app nueva');
  assert.equal((await pedir('js/app.js?x=1')).texto, 'app nueva');
  assert.equal((await pedir('README.md')).texto, 'de internet');
});

test('el móvil guarda la versión de ahora y la anterior, y borra las demás sin tocar lo ajeno', async () => {
  const guardado = { 'rutinas-000000000000': {}, 'otra-web': {}, [ANTERIOR]: {}, [VERSION]: {} };
  await servicioCon(guardado).activar();
  assert.deepEqual(Object.keys(guardado), ['otra-web', ANTERIOR, VERSION]);
});

test('la app no pide nada a ninguna otra web', () => {
  for (const a of archivos.filter((x) => /\.(js|css|html|webmanifest)$/.test(x))) {
    const fuera = [...leer(a).matchAll(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z]{2,}[^\s'"`)]*/gi)].map((m) => m[0]).filter((u) => !u.startsWith('http://www.w3.org/'));
    assert.deepEqual(fuera, [], a);
  }
});
