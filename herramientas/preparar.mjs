// Prepara lo que se publica: la precarga de la página y el servicio que la guarda en el móvil.
// Se usa después de cada cambio: npm run preparar
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));

const recorrer = (carpeta) => readdirSync(join(RAIZ, carpeta), { withFileTypes: true })
  .filter((e) => !e.name.startsWith('.'))
  .flatMap((e) => (e.isDirectory() ? recorrer(`${carpeta}/${e.name}`) : `${carpeta}/${e.name}`));

export const archivosDeLaApp = () => ['index.html', 'manifest.webmanifest', ...['css', 'iconos', 'js'].flatMap(recorrer)].sort();

/** Pide todos los módulos de golpe, sin esperar a que cada uno descubra el siguiente. */
export function crearPortadaHtml(html) {
  const enlaces = archivosDeLaApp().filter((a) => a.endsWith('.js')).map((a) => `  <link rel="modulepreload" href="${a}">\n`).join('');
  return html.replace(/(<!-- precarga -->\n)[\s\S]*?( *<!-- fin -->)/, `$1${enlaces}$2`);
}

export function crearServicio() {
  const huella = (datos, formato) => createHash('sha256').update(datos).digest(formato);
  const archivos = JSON.stringify(Object.fromEntries(archivosDeLaApp().map((a) => [a, huella(readFileSync(join(RAIZ, a)), 'base64')])), null, 2);
  return `// Lo escribe herramientas/preparar.mjs: no lo edites a mano.
// Guarda la app entera en el móvil para que se abra al momento y funcione sin cobertura.
const VERSION = 'rutinas-${huella(archivos, 'hex').slice(0, 12)}';
// Cada archivo va con su huella: si llega uno de otra versión, no se guarda nada y se reintenta otro día.
const ARCHIVOS = ${archivos};
const RAIZ = new URL('./', self.location);

self.addEventListener('install', (evento) => {
  const guardar = async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(Object.entries(ARCHIVOS).map(([archivo, huella]) => new Request(archivo, { cache: 'reload', integrity: 'sha256-' + huella })));
    await self.skipWaiting();
  };
  evento.waitUntil(guardar());
});

self.addEventListener('activate', (evento) => {
  const limpiar = async () => {
    const otras = (await caches.keys()).filter((clave) => clave.startsWith('rutinas-') && clave !== VERSION);
    // La anterior se queda, por si hay una página abierta que aún la usa.
    await Promise.all(otras.slice(0, -1).map((clave) => caches.delete(clave)));
    await self.clients.claim();
  };
  evento.waitUntil(limpiar());
});

// Cada versión se sirve desde una carpeta con su nombre, «rutinas-1a2b/js/app.js», que solo existe aquí.
// Al recargar, Safari aprovecha sin preguntar las piezas que tiene en memoria: si se llamasen igual, juntaría dos versiones.
self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== RAIZ.origin || !pathname.startsWith(RAIZ.pathname)) return;
  const responder = async () => {
    const ruta = pathname.slice(RAIZ.pathname.length);
    const cacheName = ruta.startsWith('rutinas-') ? ruta.split('/')[0] : VERSION;
    const archivo = ruta.replace(cacheName + '/', '') || 'index.html';
    const guardado = await caches.match(archivo, { cacheName });
    if (!guardado) return fetch(request);
    const contenido = archivo === 'index.html' ? (await guardado.text()).replace(/(href|src)="(css|js)[/]/g, '$1="' + VERSION + '/$2/') : await guardado.blob();
    // Una respuesta nueva, porque la guardada recuerda su dirección sin carpeta y ahí buscaría lo que importa cada módulo.
    return new Response(contenido, { headers: { 'content-type': guardado.headers.get('content-type') } });
  };
  evento.respondWith(responder());
});
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const portada = join(RAIZ, 'index.html');
  writeFileSync(portada, crearPortadaHtml(readFileSync(portada, 'utf8')));
  writeFileSync(join(RAIZ, 'sw.js'), crearServicio());
  console.log(`Listo: ${archivosDeLaApp().length} archivos.`);
}
