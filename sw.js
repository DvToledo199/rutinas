// Lo escribe herramientas/preparar.mjs: no lo edites a mano.
// Guarda la app entera en el móvil para que se abra al momento y funcione sin cobertura.
const VERSION = 'rutinas-47722ebff1b0';
const ARCHIVOS = [
  "css/estilo.css",
  "iconos/icono-180.png",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
  "iconos/icono.svg",
  "index.html",
  "js/app.js",
  "js/barra.js",
  "js/colores.js",
  "js/crono.js",
  "js/cuerpo.js",
  "js/dom.js",
  "js/ejercicios.js",
  "js/ejercicios/antebrazo.js",
  "js/ejercicios/brazo.js",
  "js/ejercicios/cardio.js",
  "js/ejercicios/core.js",
  "js/ejercicios/empuje.js",
  "js/ejercicios/gluteo.js",
  "js/ejercicios/hombro.js",
  "js/ejercicios/movilidad.js",
  "js/ejercicios/piernas.js",
  "js/ejercicios/tiron.js",
  "js/encendida.js",
  "js/escena.js",
  "js/espacio.js",
  "js/figura.js",
  "js/figurin.js",
  "js/final.js",
  "js/lienzo.js",
  "js/material.js",
  "js/posturas.js",
  "js/ruta.js",
  "js/rutina.js",
  "js/sesion.js",
  "js/sonido.js",
  "js/textos.js",
  "js/tiempo.js",
  "js/vistas/bloques.js",
  "js/vistas/catalogo.js",
  "js/vistas/entreno.js",
  "js/vistas/final.js",
  "js/vistas/hojas.js",
  "js/vistas/inicio.js",
  "js/vistas/portada.js",
  "manifest.webmanifest"
];

self.addEventListener('install', (evento) => {
  const guardar = async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(ARCHIVOS.map((archivo) => new Request(archivo, { cache: 'reload' })));
    await self.skipWaiting();
  };
  evento.waitUntil(guardar());
});

self.addEventListener('activate', (evento) => {
  const limpiar = async () => {
    const viejas = (await caches.keys()).filter((clave) => clave.startsWith('rutinas-') && clave !== VERSION);
    await Promise.all(viejas.map((clave) => caches.delete(clave)));
    await self.clients.claim();
  };
  evento.waitUntil(limpiar());
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;
  const responder = async () => {
    const cache = await caches.open(VERSION);
    const esLaPortada = pathname === new URL('./', self.location).pathname;
    return (await cache.match(esLaPortada ? 'index.html' : request, { ignoreSearch: true })) ?? fetch(request);
  };
  evento.respondWith(responder());
});
