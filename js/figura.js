// El esqueleto: de una postura descrita con pocos datos a la posición de cada articulación.
import { suma, resta, por, cruz, largo, unitario, desde, perpendicular, girar, dosHuesos, rad } from './espacio.js';

/** Medidas del muñeco en centímetros (1,78 m de alto). */
export const MEDIDAS = {
  cadera: 9, muslo: 44, pierna: 41, tobillo: 8, bola: 12,
  lumbar: 18, dorsal: 29, hombro: 17, cuello: 33, cabeza: 17,
  brazo: 29, antebrazo: 25, puno: 7,
};
const M = MEDIDAS;
const ALTURA_MUNECA = 3.6;
const ENCIMA_DEL_MUSLO = 10.5; // del centro del muslo al del tobillo que descansa en él
const PASA_DE_LARGO = 5; // lo que ese tobillo asoma por el otro lado

const espejo = ([x, y, z = 0], lado) => [x, y, z * lado];
const marco = (arriba, frente) => {
  const derecha = unitario(cruz(frente, arriba));
  return { arriba, derecha, frente: cruz(arriba, derecha) };
};
const girarMarco = (m, eje, grados) => ({ arriba: girar(m.arriba, eje, grados), frente: girar(m.frente, eje, grados), derecha: girar(m.derecha, eje, grados) });

/** Dirección de un hueso: 0 cuelga, 90 horizontal, 180 arriba. plano 0 hacia delante, 90 hacia fuera. */
function direccion(m, [elevacion, plano = 0], lado) {
  const [e, p] = [rad(elevacion), rad(plano)];
  const hacia = suma(por(m.frente, Math.cos(p)), por(m.derecha, Math.sin(p) * lado));
  return suma(por(m.arriba, -Math.cos(e)), por(hacia, Math.sin(e)));
}

/** Punto o dirección dados en ejes del cuerpo: [delante, arriba, hacia fuera]. */
const enMarco = (m, [f, u, r], lado) => suma(suma(por(m.frente, f), por(m.arriba, u)), por(m.derecha, r * lado));

function ponerBrazo(spec, pecho, pelvis, lado) {
  const hombro = desde(pecho.cintura, [pecho.arriba, M.dorsal + (spec.encoge ?? 0)], [pecho.derecha, M.hombro * lado]);
  const apoyo = espejo(spec.normal ?? [0, -1, 0], lado); // hacia dónde mira la palma apoyada
  let codo;
  let muneca;
  let falta = 0;
  let dedos = spec.palma ? unitario(espejo(spec.dedos ?? [1, 0, 0], lado)) : null;
  if (spec.hombro) {
    codo = desde(hombro, [direccion(pecho, spec.hombro, lado), M.brazo]);
    muneca = desde(codo, [direccion(pecho, spec.codo, lado), M.antebrazo]);
  } else {
    const cuerpo = spec.enPecho ? { ...pecho, origen: pecho.cintura, p: spec.enPecho } : spec.enCadera ? { ...pelvis, p: spec.enCadera } : null;
    let destino;
    if (cuerpo) destino = suma(cuerpo.origen, enMarco(cuerpo, cuerpo.p, lado));
    else if (spec.agarre) destino = espejo(spec.agarre, lado);
    else destino = desde(espejo(spec.palma, lado), [unitario(perpendicular(apoyo, dedos)), -ALTURA_MUNECA]);
    const dir = unitario(resta(destino, hombro));
    const codos = spec.codos && (cuerpo ? enMarco(cuerpo, spec.codos, lado) : espejo(spec.codos, lado));
    const { medio, fin } = dosHuesos(hombro, destino, M.brazo, M.antebrazo + (spec.palma ? 0 : M.puno), codos ?? suma(cruz(dir, pecho.derecha), por(pecho.derecha, 0.45 * lado)));
    codo = medio;
    muneca = desde(codo, [unitario(resta(fin, codo)), M.antebrazo]);
    falta = largo(resta(fin, destino));
  }
  const antebrazo = unitario(resta(muneca, codo));
  dedos ??= antebrazo;
  let pulgar = spec.palma ? por(unitario(cruz(dedos, apoyo)), lado) : unitario(perpendicular(spec.pulgar ? espejo(spec.pulgar, lado) : pecho.frente, dedos));
  if (spec.rota) pulgar = girar(pulgar, dedos, spec.rota * lado);
  if (spec.dobla) dedos = girar(dedos, pulgar, -spec.dobla * lado);
  const palma = por(cruz(pulgar, dedos), lado);
  return { hombro, codo, muneca, dedos, pulgar, palma, puno: desde(muneca, [dedos, M.puno]), abierta: Boolean(spec.palma || spec.abierta), falta };
}

/** Pierna cruzada: el tobillo descansa en el otro muslo, a la altura `sobre` (0 cadera, 1 rodilla), con la puntera a lo largo de él. */
function cruzada({ sobre, ...spec }, otra, pelvis, lado) {
  const muslo = unitario(resta(otra.rodilla, otra.cadera));
  const fuera = por(pelvis.derecha, lado);
  const bola = desde(otra.cadera, [muslo, M.muslo * sobre + M.bola], [cruz(pelvis.derecha, muslo), ENCIMA_DEL_MUSLO], [fuera, -PASA_DE_LARGO - M.tobillo]);
  return { rodillas: [0, 0, 1], ...spec, pie: espejo(bola, lado), punta: espejo(muslo, lado), suelo: espejo(fuera, lado) };
}

function ponerPierna(spec, pelvis, origen, lado, otra) {
  if (spec.sobre) spec = cruzada(spec, ponerPierna(otra, pelvis, origen, -lado), pelvis, lado);
  const cadera = desde(origen, [pelvis.derecha, M.cadera * lado]);
  if (spec.cadera) {
    const rodilla = desde(cadera, [direccion(pelvis, spec.cadera, lado), M.muslo]);
    const espinilla = direccion(pelvis, spec.rodilla, lado);
    const tobillo = desde(rodilla, [espinilla, M.pierna]);
    const punta = girar(espinilla, pelvis.derecha, 90 - (spec.punta ?? 0));
    const plano = unitario(punta);
    const empeine = por(espinilla, -1);
    const arriba = unitario(perpendicular(empeine, plano));
    const pie = { eje: plano, arriba, punta: plano, suelo: arriba, bola: desde(tobillo, [plano, M.bola], [arriba, -M.tobillo]) };
    return { cadera, rodilla, tobillo, pie, falta: 0 };
  }
  const [x, y, z] = spec.pie;
  const punta = girar(unitario(espejo(spec.punta ?? [1, 0, 0], lado)), [0, 1, 0], -(spec.abre ?? 0) * lado);
  const suelo = spec.suelo ? unitario(espejo(spec.suelo, lado)) : [0, 1, 0];
  const costado = unitario(cruz(punta, suelo));
  const bola = [x, y, z * lado];
  const talon = -(spec.talon ?? 0);
  const eje = girar(punta, costado, talon);
  const arriba = girar(suelo, costado, talon);
  const destino = desde(bola, [eje, -M.bola], [arriba, M.tobillo]);
  const dir = unitario(resta(destino, cadera));
  const hacia = spec.rodillas ? espejo(spec.rodillas, lado) : suma(cruz(pelvis.derecha, dir), por(pelvis.derecha, 0.15 * lado));
  const { medio, fin } = dosHuesos(cadera, destino, M.muslo, M.pierna, hacia);
  return { cadera, rodilla: medio, tobillo: fin, pie: { eje, arriba, punta, suelo, bola }, falta: largo(resta(fin, destino)) };
}

/** Posición de todas las articulaciones para una postura. */
export function esqueleto(pose) {
  const a = rad(pose.torso ?? 0);
  const pelvis = pose.cuerpo
    ? marco(unitario(pose.cuerpo.arriba), pose.cuerpo.frente)
    : marco([Math.sin(a), Math.cos(a), 0], [Math.cos(a), -Math.sin(a), 0]);
  const [cx, cy, cz = 0] = pose.cadera;
  const cadera = [cx, cy, cz];
  let tronco = girarMarco(pelvis, pelvis.derecha, -(pose.columna ?? 0));
  tronco = girarMarco(tronco, tronco.frente, pose.ladeo ?? 0);
  tronco = girarMarco(tronco, tronco.arriba, -(pose.giro ?? 0));
  const cintura = desde(cadera, [pelvis.arriba, M.lumbar]);
  const pecho = { ...tronco, cintura };
  const nuca = desde(cintura, [pecho.arriba, M.cuello]);
  const cara = girarMarco(girarMarco(tronco, tronco.derecha, -(pose.cabeza ?? 0)), tronco.arriba, -(pose.mira ?? 0));
  return {
    pelvis: { ...pelvis, centro: cadera },
    pecho: { ...pecho, centro: desde(cintura, [pecho.arriba, 15]) },
    cabeza: { ...cara, nuca, centro: desde(nuca, [cara.arriba, M.cabeza], [cara.frente, 2]) },
    D: { ...ponerBrazo(pose.brazoD ?? pose.brazos, pecho, { ...pelvis, origen: cadera }, 1), ...renombrar(ponerPierna(pose.piernaD ?? pose.piernas, pelvis, cadera, 1, pose.piernaI)) },
    I: { ...ponerBrazo(pose.brazoI ?? pose.brazos, pecho, { ...pelvis, origen: cadera }, -1), ...renombrar(ponerPierna(pose.piernaI ?? pose.piernas, pelvis, cadera, -1, pose.piernaD)) },
  };
}

const renombrar = ({ falta, ...resto }) => ({ ...resto, faltaPierna: falta });
