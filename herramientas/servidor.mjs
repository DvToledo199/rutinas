// Servidor de pruebas para este ordenador: node herramientas/servidor.mjs [puerto]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = normalize(join(fileURLToPath(import.meta.url), '../..'));
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

createServer(async ({ url }, respuesta) => {
  const pedido = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  const archivo = normalize(join(RAIZ, pedido.endsWith('/') ? `${pedido}index.html` : pedido));
  try {
    if (!archivo.startsWith(RAIZ.endsWith(sep) ? RAIZ : RAIZ + sep)) throw new Error('fuera de la carpeta');
    const datos = await readFile(archivo);
    respuesta.writeHead(200, { 'Content-Type': `${TIPOS[extname(archivo)] ?? 'application/octet-stream'}; charset=utf-8`, 'Cache-Control': 'no-store' }).end(datos);
  } catch {
    respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No existe');
  }
}).listen(Number(process.argv[2] ?? 8377), '127.0.0.1');
