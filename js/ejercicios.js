// El catálogo completo. Cada ejercicio trae su ficha y sus posturas; el dibujo sale de ahí.
import piernas from './ejercicios/piernas.js';
import gluteo from './ejercicios/gluteo.js';
import core from './ejercicios/core.js';
import empuje from './ejercicios/empuje.js';
import tiron from './ejercicios/tiron.js';
import hombro from './ejercicios/hombro.js';
import brazo from './ejercicios/brazo.js';
import antebrazo from './ejercicios/antebrazo.js';
import cardio from './ejercicios/cardio.js';
import movilidad from './ejercicios/movilidad.js';

export const ZONAS = {
  piernas: 'Piernas', gluteo: 'Glúteo', core: 'Abdomen', pecho: 'Pecho', espalda: 'Espalda',
  hombro: 'Hombros', brazo: 'Brazos', antebrazo: 'Antebrazo', cardio: 'Cardio', movilidad: 'Movilidad',
};

export const MATERIAL = {
  banqueta: 'Banqueta', mancuernas: 'Mancuernas', goma: 'Goma', barra: 'Barra', trx: 'TRX',
  maquina: 'Máquina', pared: 'Pared', toalla: 'Toalla', martillo: 'Martillo',
};

export const EJERCICIOS = { ...piernas, ...gluteo, ...core, ...empuje, ...tiron, ...hombro, ...brazo, ...antebrazo, ...cardio, ...movilidad };
