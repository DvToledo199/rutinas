// Lo escribe herramientas/preparar.mjs: no lo edites a mano.
// Guarda la app entera en el móvil para que se abra al momento y funcione sin cobertura.
const VERSION = 'rutinas-f45457c9669b';
// Cada archivo va con su huella: si llega uno de otra versión, no se guarda nada y se reintenta otro día.
const ARCHIVOS = {
  "css/estilo.css": "tMPQeK0T9/xrDl6349RpIsDaIvLuusDnEO9yBzLKYd0=",
  "iconos/icono-180.png": "XOJf/FKW54nEWlnGUM8V0sBTtpz4CCAPwyugrhdKyHY=",
  "iconos/icono-192.png": "iagkOQEtPyIGBDNPoKCGL15rNxQWDnrczxC2WitLJCc=",
  "iconos/icono-512.png": "r51DLgJdG3VXsVJT9jGqsHLsV9Ky/dZVyGktedSiZo8=",
  "iconos/icono.svg": "IVLybuPQ3qhvvMRlr7sxbZDTj0N50DBy64SrjMvASUc=",
  "index.html": "1ZTDbWo2MaSskvYgDZ+6zhgvybxMfF2CJPLeazsbPXo=",
  "js/app.js": "roOOGyDGO+6BVsJG9s+wRVqLzmMgzEmVx3sWaa8y97A=",
  "js/barra.js": "wKEBTt5lpmOhJcUwxsj6LGm5TvhUhZmOg5K1IsLoFOI=",
  "js/colores.js": "LxuBDtxYP7rH+nOud4nPyZdzSMyukTIOUPyKOb8zAic=",
  "js/crono.js": "XE34oL6JhqsrXLQIpu7wDqsuelyXuj6+GOAzvbTtd+g=",
  "js/cuerpo.js": "SnkMUuQmF15lFfmxDWg0MlJEVwP3Bvt8ofXcKg00YUY=",
  "js/destello.js": "ocMBNIduX2rm4rIYjGbdlZOjYADvoOBq8htHAFYVgJg=",
  "js/dom.js": "TLwfekm+Amq4VYfhTr+xq+sZuEdbq18oVoBy2QRtUxA=",
  "js/ejercicios.js": "eiagowwty6+RFC6rL4RPV//RwKWiQNHo9g/0fQRJvus=",
  "js/ejercicios/antebrazo.js": "vwsAWFqx53DfgS9HPSaCBBJWkoxK8JunS5FVnDBVQ6Y=",
  "js/ejercicios/brazo.js": "aX0u0IwsoAsP7QfUPG9CEX3QKInFt4k2O/800YsLtHM=",
  "js/ejercicios/cardio.js": "1QiMzN6nAxNOPvz3bJQ+w4IjvN9rjOao2Cc8vkFsHTk=",
  "js/ejercicios/core.js": "44qZhTQjgx7PTn14QbCGEGeBmp1E+ZVijjh4A0mNgvc=",
  "js/ejercicios/empuje.js": "z5TtV1fKYsqBKeJIWEZyjJ/b59XYpwA6MdYy3NdvECI=",
  "js/ejercicios/gluteo.js": "Rl/xQgGTK5QuLh4mFy2iBCixuKfYimOTbg4FxyDf5QQ=",
  "js/ejercicios/hombro.js": "d16Wqp5XyH+3wuzwbyF2uU19VUbR17IFuOFTBrkt2SM=",
  "js/ejercicios/movilidad.js": "U/roXarMQRi3tlkWrqyDVe9C8ae6pCyX5disv9BLsh8=",
  "js/ejercicios/piernas.js": "MC4HygyzWWJMqny99b05jBwesCzdMLAu5hkgAdzgYLk=",
  "js/ejercicios/tiron.js": "cL1g28GgDtFqxbsITFD6H4XmNbWNbzyJ8e6sTznKybM=",
  "js/encendida.js": "h7/Vu8uKyrzcYT9Rr5e1srv/ayxtKcC18pdpswMVZ2o=",
  "js/escena.js": "UoZ0v1T3Wo38q5uync/q4Wj/hhfHW7SwIWbKRS53c2c=",
  "js/espacio.js": "Layk9P67LIEuKv3fG3FLi/v9ueyLCXDsEpfnBkmve80=",
  "js/figura.js": "rpFU1DBR5xawzSlRlpINMDdht4xKkxYoxSCn9ZG5aoA=",
  "js/figurin.js": "BXnt3Yn6NRa/KtZopUKHvB8t8K6lxgJGvL3mEYI/J10=",
  "js/final.js": "JV5aGgN1ccCvGxfvQuTHXKUYu4XjpehyHY3j6AP6RfY=",
  "js/lienzo.js": "QPUcArAcwX4rwgV2GLxoRF2kR7lWOlXC5orhvmSx3OE=",
  "js/material.js": "+R0Bne0BIQW7Mq07VhKzFaMUWupczBRnn7uCMu8PoQk=",
  "js/peticion.js": "iy6F3ksFr67FXEXbKgylR/sosDiM9cTFuGOZQxvA158=",
  "js/posturas.js": "yhjYsGjkUL/yeSghTD8xWPnkiCSYEQYaAACV9bEWLlU=",
  "js/ruta.js": "00MZk3rKAZcmXmkUS83E91UTMoRB/0/lESFyD67W5R4=",
  "js/rutina.js": "00ZkPvVnz/Sr+3CkdJJFwZbGjntxyFI7PlG+uV8XiZI=",
  "js/sesion.js": "czPWTM9MEGgacLdTcph7xgpb08fMuBsDnyI+hUMYZUI=",
  "js/sonido.js": "mQhq9JDrQ2ZhsTm3UW2d5lHyrLlXZdKBKF7dh3U8AAk=",
  "js/textos.js": "Pt2KKcpgvm76iHy4YAUe/reo4uRDyXKN/0uSChjUXC0=",
  "js/tiempo.js": "40/beEmjGKwmicA2V43MohhMl6ewHRE9MYngY8dhaR0=",
  "js/vistas/bloques.js": "Ae1I2xDoE8c8+v61cVb1GTU1P8tlsyXY/PdeLTIXoL4=",
  "js/vistas/catalogo.js": "Qlm2cBlnX5pIXJtCAT5VV1+cQTeE513WUg8DZEcYSMs=",
  "js/vistas/entreno.js": "nNoSO/yOL3eqoZq4+7ug91uAsB0T7ZgvUgsQ0OnnT6A=",
  "js/vistas/final.js": "ee/monoXQR5ZhNeodSDsNa8r2HbD9wqv4+oDI85JM10=",
  "js/vistas/hojas.js": "wBQHPk2MWqYnilLJmVFhqSoXV6VZeddpKGcQpr/J/9g=",
  "js/vistas/inicio.js": "1jRers5PHCz6SK2WPQNHwRdbDKCNl+UzVJcn587zJMk=",
  "js/vistas/portada.js": "97LMYWS0d5x+okHM7i0DHOopnVcobMlIP8kSO6Fma0M=",
  "manifest.webmanifest": "gDVOih4RMLyve2ENeR6IGeNidRoI4KZSWxR1G+jdaDk="
};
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
