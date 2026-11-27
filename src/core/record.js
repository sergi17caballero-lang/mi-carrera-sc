// @ts-check
// v5 · Palmarés y estadísticas por temporada, deducidos del historial de la carrera. Sin DOM.
// Las temporadas anteriores a la v5 no guardaban premios ni estadísticas completas: salen como desconocidos (null).
import { LEAGUES } from '../data/teams.js';
import { LEVEL_LEAGUES } from '../data/tree.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').SeasonStats} SeasonStats */

/** Id de liga a partir del nombre guardado en el historial ('2ª FEB' → '2feb'). @param {string} name */
export const leagueId = name => Object.keys(LEAGUES).find(k => LEAGUES[k].name === name) || name;
/** Orden de una liga: 0 = 3ª FEB … 5 = NBA (−1 si no se conoce). @param {string} id */
const rank = id => LEVEL_LEAGUES.indexOf(id);

/** Estadísticas vacías de una temporada. @returns {SeasonStats} */
export const emptySeasonStats = () => ({ gp: 0, w: 0, pts: 0, ast: 0, reb: 0, to: 0, m2: 0, a2: 0, m3: 0, a3: 0, ftm: 0, fta: 0 });

/** Por partido, con un decimal (null si no hay partidos). @param {number} x @param {number} gp */
export const perGame = (x, gp) => gp ? Math.round(x / gp * 10) / 10 : null;
/** Partidos jugados de verdad (sin los simulados), para asistencias, rebotes y pérdidas. @param {{gp:number, sgp?:number}} s */
export const playedGp = s => s.gp - (s.sgp || 0);
/** Porcentaje redondeado (null si no hay intentos). @param {number} m @param {number} a */
export const pct = (m, a) => a ? Math.round(m / a * 100) : null;

/**
 * Palmarés de la carrera.
 * - títulos y ascensos: se deducen del historial (también de carreras antiguas);
 * - MVP y máximo anotador: solo de las temporadas que lo guardaron (known indica cuántas);
 * - récord de puntos en un partido: desde la v5, solo partidos jugados.
 * @param {Career} C
 */
export function palmares(C) {
  const H = C.hist;
  /** Liga en la que jugaste la temporada siguiente a la i (o la actual, para la última). @param {number} i */
  const nextLg = i => i + 1 < H.length ? leagueId(H[i + 1].lg) : C.lg;
  const titles = H.filter(h => h.champ === 'SESE').map(h => ({ n: h.n, lg: h.lg }));
  const promotions = H.map((h, i) => ({ n: h.n, from: h.lg, to: nextLg(i) }))
    .filter(x => rank(x.to) > rank(leagueId(x.from)))
    .map(x => ({ n: x.n, from: x.from, to: LEAGUES[x.to] ? LEAGUES[x.to].name : x.to }));
  const known = H.filter(h => h.mvp !== undefined);
  const leagues = [C.lg, ...H.map(h => leagueId(h.lg))].filter(id => rank(id) >= 0);
  const top = leagues.reduce((a, b) => rank(b) > rank(a) ? b : a, C.lg);
  const best = H.filter(h => h.ppg > 0).reduce((/** @type {typeof H[number] | null} */ a, h) => !a || h.ppg > a.ppg ? h : a, null);
  return {
    titles, promotions,
    mvp: known.filter(h => h.mvp).map(h => ({ n: h.n, lg: h.lg })),
    topScorer: known.filter(h => h.top).map(h => ({ n: h.n, lg: h.lg })),
    /** temporadas con premios guardados y temporadas cerradas en total */
    known: known.length, seasons: H.length,
    highest: LEAGUES[top] ? LEAGUES[top].name : top,
    bestSeason: best ? { n: best.n, lg: best.lg, ppg: best.ppg } : null,
    bestGame: C.best ? { pts: C.best.pts, opp: C.best.opp, n: C.best.n, lg: LEAGUES[C.best.lg] ? LEAGUES[C.best.lg].name : C.best.lg } : null,
  };
}

/** Filas de estadísticas por temporada (las cerradas y, al final, la actual).
 * @param {Career} C
 * @returns {{n:number, lg:string, pos:number|null, champ:boolean, ppg:number|null, apg:number|null, rpg:number|null, gp:number|null, w:number|null, current:boolean}[]} */
export function seasonRows(C) {
  /** @type {ReturnType<typeof seasonRows>} */
  const rows = C.hist.map(h => {
    const s = h.st;
    return { n: h.n, lg: h.lg, pos: h.pos, champ: h.champ === 'SESE', current: false,
      ppg: s ? perGame(s.pts, s.gp) : h.ppg, apg: s ? perGame(s.ast, playedGp(s)) : null, rpg: s ? perGame(s.reb, playedGp(s)) : null,
      gp: s ? s.gp : null, w: s ? s.w : null };
  });
  const S = C.sea;
  if (S && S.phase !== 'end' && S.my.gp) {
    const m = S.my, full = !!S.full;
    rows.push({ n: S.n, lg: LEAGUES[S.lg].name, pos: null, champ: false, current: true,
      ppg: perGame(m.pts, m.gp), apg: full ? perGame(m.ast || 0, playedGp(m)) : null, rpg: full ? perGame(m.reb || 0, playedGp(m)) : null, gp: m.gp, w: m.w });
  }
  return rows;
}
