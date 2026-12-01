// @ts-check
// Temporada: calendario, partidos simulados, clasificación, playoff y pretemporada. Sin DOM.
import { LEAGUES, findTeam } from '../data/teams.js';
import { DIFF } from '../data/difficulty.js';
import { emptySeasonStats } from './record.js';
import { applyXP, freeFor, addCareerStats, seseStr, share, pav, ovr, teamEff, tstr, tName } from './career.js';
import { growOld } from './age.js';
import { clamp, gauss, rnd } from './rng.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Season} Season */
/** @typedef {import('../types').Result} Result */

/** Liga a doble vuelta (método del círculo). @param {string[]} ids @returns {[string,string][][]} */
export function roundRobin(ids) {
  const n = ids.length, a = ids.slice(), /** @type {[string,string][][]} */ rounds = [];
  for (let r = 0; r < n - 1; r++) {
    /** @type {[string,string][]} */ const m = [];
    for (let i = 0; i < n / 2; i++) { let h = a[i], w = a[n - 1 - i]; if ((r + i) % 2) [h, w] = [w, h]; m.push([h, w]); }
    rounds.push(m); a.splice(1, 0, /** @type {string} */(a.pop()));
  }
  return rounds.concat(rounds.map(r => r.map(([h, w]) => /** @type {[string,string]} */([w, h]))));
}

/** @param {Career} C */
export function newSeason(C) {
  const ids = ['sese', ...LEAGUES[C.lg].teams.map(t => t.id)];
  C.sea = { n: (C.sea ? C.sea.n : 0) + 1, lg: C.lg, sched: roundRobin(ids), res: [], j: 0, phase: 'reg', po: null, stars: {}, my: emptySeasonStats(), off: null, mine: [], full: true };
}
/** Temporada actual (error si no hay). @param {Career} C @returns {Season} */
export function sea(C) { if (!C.sea) throw new Error('La carrera no tiene temporada'); return C.sea; }
/** Jornadas de liga regular. @param {Career} C */
export const rounds = C => sea(C).sched.length;

/** Marcador simulado según la fuerza de cada equipo. pen: fuerza que pierde el SESE (al simular tu propio partido).
 * @param {Career} C @param {string} h @param {string} a @param {number} [pen] @returns {[number, number]} */
export function simScore(C, h, a, pen = 0) {
  const ss = seseStr(C) - pen, sh = h === 'sese' ? ss : tstr(teamEff(C, h)), sa = a === 'sese' ? ss : tstr(teamEff(C, a));
  let hp = Math.round(74 + (sh - sa) * .9 + gauss() * 8 + 2.5), ap = Math.round(74 + (sa - sh) * .9 + gauss() * 8);
  while (hp === ap) { hp += Math.round(3 + rnd() * 7); ap += Math.round(3 + rnd() * 7); }
  return [clamp(hp, 45, 125), clamp(ap, 45, 125)];
}
/** Anota los puntos de la estrella rival en un partido. @param {Career} C @param {string} id */
function starGame(C, id) {
  if (id === 'sese') return;
  const s = sea(C), t = findTeam(id), o = s.stars[id] || { pts: 0, gp: 0 };
  o.pts += Math.max(0, Math.round(t.star.ppg + gauss() * 5)); o.gp++; s.stars[id] = o;
}
/** @param {Career} C @param {string} h @param {string} a @param {'reg'|'po'} tag @returns {Result} */
function playSim(C, h, a, tag) {
  const [hp, ap] = simScore(C, h, a); sea(C).res.push({ h, a, hp, ap, tag }); starGame(C, h); starGame(C, a);
  return { h, a, hp, ap };
}

/** Clasificación: victoria 2, derrota 1; desempate por enfrentamiento directo y luego diferencia. @param {Career} C */
export function table(C) {
  const s = sea(C), ids = ['sese', ...LEAGUES[s.lg].teams.map(t => t.id)];
  /** @type {Record<string, {id:string,pj:number,v:number,d:number,pf:number,pc:number,pts:number}>} */ const T = {};
  ids.forEach(id => T[id] = { id, pj: 0, v: 0, d: 0, pf: 0, pc: 0, pts: 0 });
  s.res.filter(r => r.tag === 'reg').forEach(r => {
    const H = T[r.h], A = T[r.a]; H.pj++; A.pj++; H.pf += r.hp; H.pc += r.ap; A.pf += r.ap; A.pc += r.hp;
    if (r.hp > r.ap) { H.v++; A.d++; H.pts += 2; A.pts += 1; } else { A.v++; H.d++; A.pts += 2; H.pts += 1; }
  });
  /** @param {string} x @param {string} y */
  const h2h = (x, y) => {
    let d = 0;
    s.res.filter(r => r.tag === 'reg' && ((r.h === x && r.a === y) || (r.h === y && r.a === x))).forEach(r => { d += (r.h === x ? r.hp - r.ap : r.ap - r.hp); });
    return d;
  };
  return Object.values(T).sort((a, b) => b.pts - a.pts || h2h(b.id, a.id) || (b.pf - b.pc) - (a.pf - a.pc));
}
/** @param {Career} C */
export const myRank = C => table(C).findIndex(x => x.id === 'sese') + 1;

/** Tu próximo partido, o null si ya no juegas. key = J1…J10, SF o F.
 * @param {Career} C @returns {{h:string,a:string,label:string,key:string}|null} */
export function fixture(C) {
  const s = sea(C);
  if (s.phase === 'reg') { const m = s.sched[s.j].find(m => m.includes('sese')); if (m) return { h: m[0], a: m[1], label: `Jornada ${s.j + 1}/${s.sched.length}`, key: `J${s.j + 1}` }; }
  if (s.phase === 'semi' && s.po) { const m = s.po.semis.find(m => m.includes('sese')); return m ? { h: m[0], a: m[1], label: 'Semifinal del playoff', key: 'SF' } : null; }
  if (s.phase === 'final' && s.po) { const m = s.po.final; return m && m.includes('sese') ? { h: m[0], a: m[1], label: 'Final del playoff', key: 'F' } : null; }
  return null;
}

/** Estrellas de un partido: 1 ganar, 2 ganar de 10+, 3 además dejar a la estrella rival sin puntos de su ataque firma.
 * Un partido simulado da como mucho 1. @param {number} diff tus puntos − los del rival @param {number|undefined} starPts @param {boolean} sim */
export function starsFor(diff, starPts, sim) {
  if (diff <= 0) return 0;
  if (sim) return 1;
  return diff >= 10 ? (starPts === 0 ? 3 : 2) : 1;
}
/** Tus partidos de la temporada; reconstruye los de temporadas guardadas antes del mapa. @param {Career} C */
export function myGames(C) {
  const s = sea(C);
  if (!s.mine) {
    let j = 0, p = 0;
    s.mine = s.res.filter(r => r.h === 'sese' || r.a === 'sese').map(r => {
      const home = r.h === 'sese', y = home ? r.hp : r.ap, rr = home ? r.ap : r.hp;
      const key = r.tag === 'reg' ? `J${++j}` : (p++ ? 'F' : 'SF');
      // sin el dato de la estrella rival, como mucho 2 estrellas
      return { key, opp: home ? r.a : r.h, home, y, r: rr, stars: Math.min(2, starsFor(y - rr, undefined, false)), sim: false };
    });
  }
  return s.mine;
}

/** @typedef {{key:string, label:string, short:string, kind:'reg'|'po', opp:string|null, home:boolean|null,
 *   status:'done'|'current'|'locked'|'out', game: import('../types').MyGame|null}} MapNode */
/** Nodos del mapa de la temporada, de la jornada 1 a la final. @param {Career} C @returns {MapNode[]} */
export function mapNodes(C) {
  const s = sea(C), games = myGames(C), f = fixture(C), po = s.po;
  /** @param {string} key */
  const g = key => games.find(x => x.key === key) || null;
  /** @type {MapNode[]} */ const out = s.sched.map((round, j) => {
    const m = /** @type {[string,string]} */(round.find(m => m.includes('sese'))), key = `J${j + 1}`, game = g(key);
    return { key, label: `Jornada ${j + 1}`, short: String(j + 1), kind: 'reg', opp: m[0] === 'sese' ? m[1] : m[0], home: m[0] === 'sese',
      status: game ? 'done' : f && f.key === key ? 'current' : 'locked', game };
  });
  const inSemi = po ? po.semis.find(m => m.includes('sese')) : null;
  const sf = g('SF'), fin = g('F');
  /** @type {MapNode['status']} */
  const sfStatus = sf ? 'done' : f && f.key === 'SF' ? 'current' : po && !inSemi ? 'out' : 'locked';
  out.push({ key: 'SF', label: 'Semifinal', short: 'SF', kind: 'po', opp: inSemi ? (inSemi[0] === 'sese' ? inSemi[1] : inSemi[0]) : null,
    home: inSemi ? inSemi[0] === 'sese' : null, status: sfStatus, game: sf });
  const inFinal = po && po.final && po.final.includes('sese') ? po.final : null;
  /** @type {MapNode['status']} */
  const fStatus = fin ? 'done' : f && f.key === 'F' ? 'current' : sfStatus === 'out' || (sf && sf.y < sf.r) ? 'out' : 'locked';
  out.push({ key: 'F', label: 'Final', short: 'F', kind: 'po', opp: inFinal ? (inFinal[0] === 'sese' ? inFinal[1] : inFinal[0]) : null,
    home: inFinal ? inFinal[0] === 'sese' : null, status: fStatus, game: fin });
  return out;
}
/** Estrellas conseguidas en la temporada. @param {Career} C */
export const seasonStars = C => myGames(C).reduce((n, g) => n + g.stars, 0);

/** @param {Career} C */
function startPlayoff(C) {
  const t = table(C), s = sea(C); s.phase = 'semi';
  s.po = { semis: [[t[0].id, t[3].id], [t[1].id, t[2].id]], sres: [], final: null, fres: null, champ: null };
}
/** @param {Career} C @param {Result|null} mine @param {Result[]} lines */
function advancePlayoff(C, mine, lines) {
  const s = sea(C), po = s.po; if (!po) return;
  if (s.phase === 'semi') {
    po.semis.forEach(m => {
      let r; if (mine && m.includes('sese')) { r = mine; s.res.push({ ...r, tag: 'po' }); } else r = playSim(C, m[0], m[1], 'po');
      po.sres.push(r); lines.push(r);
    });
    const w = po.sres.map(r => r.hp > r.ap ? r.h : r.a); po.final = w; s.phase = 'final';
    if (!w.includes('sese')) { const r = playSim(C, w[0], w[1], 'po'); po.fres = r; lines.push(r); po.champ = r.hp > r.ap ? r.h : r.a; s.phase = 'end'; }
  } else if (s.phase === 'final' && po.final) {
    let r; if (mine) { r = mine; s.res.push({ ...r, tag: 'po' }); } else r = playSim(C, po.final[0], po.final[1], 'po');
    po.fres = r; lines.push(r); po.champ = r.hp > r.ap ? r.h : r.a; s.phase = 'end';
  }
}

/** Registra tu partido (jugado o simulado) y simula el resto de la jornada.
 * @param {Career} C @param {number} y tus puntos @param {number} r los del rival
 * @param {{sim?: boolean, starPts?: number}} [info] */
export function recordMine(C, y, r, info = {}) {
  const s = sea(C), f = fixture(C); if (!f) throw new Error('No tienes partido');
  const sim = !!info.sim, stars = starsFor(y - r, info.starPts, sim);
  myGames(C).push({ key: f.key, opp: f.h === 'sese' ? f.a : f.h, home: f.h === 'sese', y, r, stars, sim, starPts: info.starPts });
  /** @type {Result} */ const mine = { h: f.h, a: f.a, hp: f.h === 'sese' ? y : r, ap: f.h === 'sese' ? r : y };
  starGame(C, f.h === 'sese' ? f.a : f.h);
  /** @type {Result[]} */ const lines = [];
  if (s.phase === 'reg') {
    s.res.push({ ...mine, tag: 'reg' }); lines.push(mine);
    s.sched[s.j].filter(m => !m.includes('sese')).forEach(m => lines.push(playSim(C, m[0], m[1], 'reg')));
    s.j++; if (s.j >= s.sched.length) startPlayoff(C);
  } else advancePlayoff(C, mine, lines);
  return { title: f.label, key: f.key, stars, lines, rank: myRank(C), ended: s.phase === 'end' };
}

/** Simula lo que queda de temporada cuando ya no juegas. @param {Career} C */
export function simRest(C) {
  const s = sea(C), /** @type {Result[]} */ lines = [];
  while (s.phase === 'reg') { s.sched[s.j].forEach(m => lines.push(playSim(C, m[0], m[1], 'reg'))); s.j++; if (s.j >= s.sched.length) startPlayoff(C); }
  while (s.phase === 'semi' || s.phase === 'final') advancePlayoff(C, null, lines);
  return lines;
}

/** Simula tu propio partido (da menos experiencia que jugarlo). @param {Career} C */
export function simMine(C) {
  const f = fixture(C); if (!f) throw new Error('No tienes partido');
  const home = f.h === 'sese', opp = home ? f.a : f.h;
  const [hp, ap] = simScore(C, f.h, f.a, DIFF.simPen), y = home ? hp : ap, r = home ? ap : hp, win = y > r;
  const pr = applyXP(C, { tiro: 2, pase: 2, fin: 2, fis: 1.5, def: 1.5 }), free = freeFor(C, win, y - r, opp); C.free += free;
  const st = { pts: Math.round(8 * pav(C) / 55 * (.6 + rnd() * .8)), bg: Math.round(y * share(C)) };
  const pts = addCareerStats(C, st, win, opp, true);
  const rec = recordMine(C, y, r, { sim: true });
  return { y, r, win, opp, pts, pr, free, rec };
}

/** Cierra la temporada: premios, ascenso/descenso y fichajes. Solo se calcula una vez. @param {Career} C */
export function offseason(C) {
  const s = sea(C);
  if (s.off) return s.off;
  const t = table(C), pos = t.findIndex(x => x.id === 'sese') + 1, champ = /** @type {string} */(s.po && s.po.champ), lg = s.lg;
  const cands = [{ id: 'sese', name: `${C.name} (SESE)`, ppg: s.my.gp ? s.my.pts / s.my.gp : 0 }]
    .concat(LEAGUES[lg].teams.map(x => { const o = s.stars[x.id] || { pts: 0, gp: 1 }; return { id: x.id, name: `${x.star.name} (${x.name})`, ppg: o.pts / Math.max(1, o.gp) }; }));
  /** @param {string} id */
  const wp = id => { const r = t.find(x => x.id === id); return r && r.pj ? r.v / r.pj : 0; };
  const top = cands.slice().sort((a, b) => b.ppg - a.ppg)[0], mvp = cands.slice().sort((a, b) => (b.ppg + wp(b.id) * 12) - (a.ppg + wp(a.id) * 12))[0];
  const L = LEAGUES[lg], last = LEAGUES[lg].teams.length + 1;
  let move = '', nlg = lg;
  if (champ === 'sese' && L.next) { nlg = L.next; move = `🏆 ¡Campeones! El SESE asciende a ${LEAGUES[nlg].name}.`; }
  else if (champ === 'sese') move = '🏆 ¡CAMPEONES DE LA NBA! Has completado la carrera: de 3ª FEB a lo más alto. Puedes seguir defendiendo el título.';
  else if (pos === last && L.prev) { nlg = L.prev; move = `⬇️ Último clasificado: el SESE desciende a ${LEAGUES[nlg].name}.`; }
  else move = pos === last ? 'Último clasificado, pero en 3ª FEB no hay descenso.' : `Sin ascenso esta temporada (campeón: ${tName(champ)}).`;
  /** @type {string[]} */ const news = [];
  if (nlg !== lg) { LEAGUES[nlg].teams.forEach(x => C.mods[x.id] = 0); news.push(`Nueva categoría: ${LEAGUES[nlg].name}. Los rivales son más ${nlg === L.next ? 'fuertes' : 'flojos'} que en tu liga anterior.`); }
  else {
    const rk = t.filter(x => x.id !== 'sese').map(x => x.id), dom = pos <= 2 || champ === 'sese';
    // Fin de carrera: en Euroliga y NBA, si dominas, todos los rivales se refuerzan cada verano.
    const G = DIFF.lateGrowth, late = G.leagues.includes(lg) && dom;
    rk.forEach((id, i) => {
      const d = late ? G.min + Math.floor(rnd() * (G.max - G.min + 1))
        : i < 2 ? (dom ? 1 + Math.floor(rnd() * 2) : Math.floor(rnd() * 2)) : Math.floor(rnd() * 5) - 2;
      C.mods[id] = clamp((C.mods[id] || 0) + d, -5, late || (C.mods[id] || 0) > 5 ? G.cap : 5);
      news.push(d > 0 ? `${tName(id)} se refuerza con fichajes (+${d}).` : d < 0 ? `${tName(id)} pierde jugadores importantes (${d}).` : `${tName(id)} mantiene el bloque.`);
    });
  }
  s.off = { pos, champ, top, mvp, move, news, nlg };
  /** @type {import('../types').HistEntry} */
  const h = { n: s.n, lg: L.name, pos, champ: tName(champ), ppg: +(s.my.gp ? s.my.pts / s.my.gp : 0).toFixed(1), stars: seasonStars(C) };
  // v5: premios y estadísticas completas (solo en temporadas empezadas en la v5 o después).
  if (s.full) { h.mvp = mvp.id === 'sese'; h.top = top.id === 'sese'; h.st = { ...emptySeasonStats(), ...s.my }; }
  C.hist.push(h);
  if (top.id === 'sese') C.free += 1; if (mvp.id === 'sese') C.free += 2;
  return s.off;
}
/** Empieza la temporada siguiente: pasa un año (v8: desde los 32, baja) y cambias de liga si toca. @param {Career} C */
export function nextSeason(C) { C.peak = Math.max(C.peak || 0, Math.round(ovr(C))); growOld(C); const o = sea(C).off; if (o) C.lg = o.nlg; newSeason(C); }
