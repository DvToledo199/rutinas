// Pinta un fotograma en un <canvas>.
import { fotograma, encuadrar, GROSOR_FLECHA } from './escena.js';

export const COLORES = {
  piel: '#E8A47C', camiseta: '#2C3E63', pantalon: '#8C98AD', calcetin: '#FFFFFF', zapatilla: '#FF5A1F', suela: '#FFFFFF', pelo: '#3A2A23',
  madera: '#DDB07A', metal: '#7B8594', hierro: '#343A46', acolchado: '#3C4454', pared: '#D5DCE3', cable: '#39404D', goma: '#EC3D86', cinta: '#F2B90F', toalla: '#7CC4D8',
  flecha: '#FF4A12', papel: '#FFFFFF',
};

const memoria = new Map();
function tono(nombre, k) {
  const clave = `${nombre}${Math.round(k * 50)}`;
  if (!memoria.has(clave)) {
    const n = Number.parseInt((COLORES[nombre] ?? nombre).slice(1), 16);
    const canal = (c) => Math.round(Math.min(255, k <= 1 ? c * k : c * (1 + (k - 1) * 0.6) + (255 - c) * (k - 1) * 0.28));
    memoria.set(clave, `rgb(${canal((n >> 16) & 255)} ${canal((n >> 8) & 255)} ${canal(n & 255)})`);
  }
  return memoria.get(clave);
}

function trazar(ctx, puntos, cerrar) {
  ctx.beginPath();
  puntos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (cerrar) ctx.closePath();
}

function pintarGrupo(ctx, grupo, borde) {
  ctx.strokeStyle = COLORES.papel;
  for (const p of grupo) {
    if (p.brillo) continue;
    trazar(ctx, p.puntos, !p.trazo);
    ctx.lineWidth = (p.trazo ?? 0) + borde * 2;
    ctx.stroke();
  }
  for (const p of grupo) {
    trazar(ctx, p.puntos, !p.trazo);
    if (p.trazo) {
      ctx.strokeStyle = tono(p.color, p.tono);
      ctx.lineWidth = p.trazo;
      ctx.stroke();
    } else {
      ctx.fillStyle = tono(p.color, p.tono);
      ctx.fill();
    }
  }
}

function pintarFlecha(ctx, { puntos }, k) {
  const g = GROSOR_FLECHA * k;
  const [fx, fy] = puntos.at(-1);
  const [ax, ay] = puntos[Math.max(0, puntos.length - 1 - Math.ceil(puntos.length / 5))];
  const a = Math.atan2(fy - ay, fx - ax);
  const punta = [[g * 1.7, 0], [-g * 1.15, -g * 1.65], [-g * 1.15, g * 1.65]].map(([x, y]) => [fx + x * Math.cos(a) - y * Math.sin(a), fy + x * Math.sin(a) + y * Math.cos(a)]);
  for (const [color, extra] of [[COLORES.papel, 2.2 * k], [COLORES.flecha, 0]]) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = g + extra * 2;
    trazar(ctx, puntos);
    ctx.stroke();
    trazar(ctx, punta, true);
    ctx.lineWidth = 1.4 * k + extra * 2;
    ctx.stroke();
    ctx.fill();
  }
}

/** Dibuja el ejercicio tal y como está en ese segundo. `marco` viene de encuadrar(). */
export function pintar(ctx, ejercicio, segundos, marco, { esterilla = '#2563F0', camara, flechas = true } = {}) {
  const f = fotograma(ejercicio, segundos, camara);
  ctx.save();
  ctx.translate(marco.x, marco.y);
  ctx.scale(marco.escala, marco.escala);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (f.suelo) {
    trazar(ctx, f.suelo.canto, true);
    ctx.fillStyle = tono(esterilla, 0.78);
    ctx.fill();
    trazar(ctx, f.suelo.arriba, true);
    ctx.fillStyle = esterilla;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    for (const [a, b] of f.sombra) {
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
    }
    ctx.strokeStyle = 'rgb(10 20 50 / .2)';
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.restore();
  }
  const borde = ejercicio.primerPlano ? 0.55 : 1.1;
  for (const g of f.grupos) pintarGrupo(ctx, g, borde);
  ctx.setLineDash([5, 6]);
  for (const g of f.guias) {
    trazar(ctx, g);
    ctx.strokeStyle = COLORES.flecha;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const k = ejercicio.primerPlano ? 0.3 : 1;
  if (flechas) for (const flecha of f.flechas) pintarFlecha(ctx, flecha, k);
  ctx.restore();
}

export { encuadrar };
