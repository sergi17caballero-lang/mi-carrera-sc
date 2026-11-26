// @ts-check
// Partido en curso guardado dentro de la carrera (C.live), para poder dejarlo a medias.
// Sin DOM. La interfaz guarda en cada punto estable y también justo después de tu tiro,
// así recargar la página no sirve para repetir una jugada ni para borrar una derrota.
import { ATK } from '../data/attacks.js';
import { fixture } from './season.js';
import { rivalTurn, quarterDone, endQuarter } from './match.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Match} Match */
/** @typedef {import('../types').LiveMatch} LiveMatch */

export const LIVE_VERSION = 1;

/** Clave del partido que toca (para no reanudar un partido de otra jornada). @param {Career} C */
const fixKey = C => { const f = fixture(C); return f ? `${f.h}-${f.a}` : ''; };

/** Copia del partido apta para JSON. @param {Match} S @param {Career} C @returns {LiveMatch} */
export function freeze(S, C) {
  const { atks, fx, ...rest } = S;
  return { v: LIVE_VERSION, key: fixKey(C), atkIds: atks.map(a => a.id), S: JSON.parse(JSON.stringify(rest)) };
}

/** Guarda el partido en la carrera. @param {Match} S @param {Career} C */
export function keep(S, C) { C.live = freeze(S, C); }

/** Partido guardado válido para la jornada que toca, o null. @param {Career} C @returns {LiveMatch|null} */
export function liveOf(C) {
  const L = C.live;
  if (!L || L.v !== LIVE_VERSION || !L.S || !Array.isArray(L.atkIds) || L.key !== fixKey(C)) return null;
  if (!L.atkIds.every(id => ATK.some(a => a.id === id))) return null;
  return L;
}

/** Reconstruye el partido guardado. @param {LiveMatch} L @returns {Match} */
export function thaw(L) {
  const S = /** @type {Match} */(JSON.parse(JSON.stringify(L.S)));
  S.atks = L.atkIds.map(id => /** @type {import('../types').Attack} */(ATK.find(a => a.id === id)));
  // JSON convierte Infinity en null: el tiro básico tiene usos infinitos.
  for (const a of S.atks) if (a.usos === Infinity) { S.usos[a.id] = Infinity; S.maxUsos[a.id] = Infinity; }
  S.fx = null;
  return S;
}

/** Completa lo que quedó a medias al cerrar (turno rival pendiente, fin de cuarto).
 * Devuelve 'over' si el partido ya ha terminado. @param {Match} S @param {Career} C @returns {'over'|'next'} */
export function settle(S, C) {
  if (S.busy || (S.yLeft <= 0 && S.rLeft > 0)) rivalTurn(S, C);
  S.fx = null;
  if (S.over) return 'over';
  if (quarterDone(S)) return endQuarter(S, C);
  return 'next';
}
