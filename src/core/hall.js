// @ts-check
// v8 · Retiro y Salón de la fama: cuándo te puedes retirar y el cuadro que queda de tu carrera. Sin DOM ni guardado.
import { AGE } from '../data/age.js';
import { LEAGUES } from '../data/teams.js';
import { TREE, LEVEL_LEAGUES } from '../data/tree.js';
import { ageOf, declinesNext } from './age.js';
import { ovr, specOf } from './career.js';
import { palmares, perGame, playedGp } from './record.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').HallEntry} HallEntry */

/** ¿Te puedes retirar? Solo en la pretemporada, desde la previa a la primera bajada. @param {Career} C */
export const canRetire = C => !!(C.sea && C.sea.off) && declinesNext(C);
/** ¿Estás obligado? No se juega ninguna temporada con 40 años. @param {Career} C */
export const mustRetire = C => canRetire(C) && ageOf(C) + 1 >= AGE.retire;

/** El cuadro de una carrera para el Salón de la fama (no cambia la carrera). Cuenta el ascenso de la última temporada.
 * @param {Career} C @returns {HallEntry} */
export function hallEntry(C) {
  const off = C.sea && C.sea.off, F = { ...C, lg: off ? off.nlg : C.lg }, P = palmares(F), t = C.st, T = TREE[C.pos], sp = specOf(C);
  /** @type {Record<string, number>} */ const by = {};
  for (const x of P.titles) by[x.lg] = (by[x.lg] || 0) + 1;
  const name = /** @param {string} id */ id => LEAGUES[id].name;
  return {
    v: 1, name: C.name, dorsal: C.dorsal, pos: C.pos, look: { ...C.look }, spec: T && sp >= 0 ? T[sp].name : '',
    age: ageOf(C), seasons: C.hist.length, gp: t.gp, w: t.w, pts: t.pts,
    ppg: perGame(t.pts, t.gp), apg: perGame(t.ast, playedGp(t)), rpg: perGame(t.reb, playedGp(t)),
    titles: LEVEL_LEAGUES.slice().reverse().filter(id => by[name(id)]).map(id => ({ lg: name(id), n: by[name(id)] })),
    promotions: P.promotions.length, mvp: P.mvp.length, top: P.topScorer.length, highest: P.highest,
    best: P.bestGame ? { pts: P.bestGame.pts, opp: P.bestGame.opp } : null,
    peak: Math.round(Math.max(C.peak || 0, ovr(C))), stars: C.hist.reduce((n, h) => n + (h.stars || 0), 0),
  };
}
/** Títulos en total. @param {HallEntry} e */
export const titleCount = e => e.titles.reduce((n, x) => n + x.n, 0);
