// @ts-check
// v8 · La edad del jugador: la bajada desde los 32 y cómo frenarla con puntos libres (cuidarse). Sin DOM.
import { AGE } from '../data/age.js';
import { LEAGUES } from '../data/teams.js';
import { ATTR_KEYS } from '../data/positions.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').AttrKey} AttrKey */

/** Edad en la temporada 1. Las carreras de antes de la v8 no la guardaban: sale de las temporadas jugadas, sin pasar
 * de 30 años hoy. @param {Career} C */
export const firstAge = C => C.age0 ?? Math.min(AGE.start, AGE.oldMax - ((C.sea ? C.sea.n : C.hist.length + 1) - 1));
/** Edad en la temporada actual. @param {Career} C */
export const ageOf = C => firstAge(C) + (C.sea ? C.sea.n : 1) - 1;
/** ¿Baja al empezar la próxima temporada? @param {Career} C */
export const declinesNext = C => ageOf(C) + 1 >= AGE.decline;

/** Atributos que has decidido cuidar este verano. @param {Career} C @returns {AttrKey[]} */
export const cared = C => (C.sea && C.sea.off && C.sea.off.care) || [];

/** Lo que pasará con cada atributo al empezar la próxima temporada. drops: baja si no lo cuidas.
 * @param {Career} C @returns {{k: AttrKey, now: number, next: number, top: number, drops: boolean, cared: boolean}[]} */
export function agePreview(C) {
  const off = C.sea && C.sea.off, cap = LEAGUES[(off && off.nlg) || C.lg].cap, keep = cared(C);
  return ATTR_KEYS.map(k => {
    const now = C.attr[k], base = C.tops ? C.tops[k] : Math.max(now, cap);
    const low = Math.min(base, Math.max(AGE.floor, base - AGE.drop[k])), isCared = keep.includes(k), top = isCared ? base : low;
    return { k, now, next: Math.min(now, top), top, drops: now > low, cared: isCared };
  });
}

/** Cuida un atributo este verano, o deja de cuidarlo (y recuperas los puntos). Devuelve un aviso si no se puede.
 * @param {Career} C @param {AttrKey} k */
export function toggleCare(C, k) {
  const off = C.sea && C.sea.off;
  if (!off || !declinesNext(C)) return 'Solo puedes cuidarte en la pretemporada, cuando empiezas a bajar.';
  const list = off.care = off.care || [], i = list.indexOf(k);
  if (i >= 0) { list.splice(i, 1); C.free += AGE.care; return ''; }
  const p = agePreview(C).find(x => x.k === k);
  if (!p || !p.drops) return 'Ese atributo no baja este verano.';
  if (list.length >= AGE.careMax) return `Solo puedes cuidar ${AGE.careMax} atributos cada verano.`;
  if (C.free < AGE.care) return `Necesitas ${AGE.care} puntos libres y tienes ${C.free}.`;
  C.free -= AGE.care; list.push(k);
  return '';
}

/** Aplica el año que pasa. La llama nextSeason con la pretemporada aún abierta: los puntos de cuidarse ya están
 * pagados y la temporada nueva empieza sin pretemporada, así que no se puede repetir. @param {Career} C */
export function growOld(C) {
  if (!declinesNext(C)) return;
  const P = agePreview(C);
  C.tops = /** @type {import('../types').Attrs} */ (Object.fromEntries(P.map(p => [p.k, p.top])));
  for (const p of P) { C.attr[p.k] = p.next; if (p.next < p.now) C.xp[p.k] = 0; }
}
