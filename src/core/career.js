// @ts-check
// La carrera del jugador: creación, atributos, progresión y estadísticas.
// Sin DOM: todo recibe la carrera (C) como parámetro.
import { ATK, findAtk } from '../data/attacks.js';
import { POS, SIZE, ATTR_KEYS, ROLE0 } from '../data/positions.js';
import { LEAGUES, findTeam, leagueOf } from '../data/teams.js';
import { clamp } from './rng.js';
import { DIFF } from '../data/difficulty.js';
import { MASTERY, masteryLevel } from '../data/moves.js';
import { TREE, treeSlot, LEVEL_LEAGUES, ELITE_LEVEL } from '../data/tree.js';
import { leagueId } from './record.js';
import { AGE } from '../data/age.js';
import { firstAge } from './age.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Attack} Attack */
/** @typedef {import('../types').Attrs} Attrs */
/** @typedef {import('../types').PosName} PosName */
/** @typedef {import('../types').Stats} Stats */

/** Atributos de salida de una posición con un perfil (v7). @param {PosName} pos @param {string} [arch] */
export function startAttrs(pos, arch) {
  const a = { ...POS[pos].attr }, ar = POS[pos].arch.find(x => x.id === arch);
  if (ar) for (const k of ATTR_KEYS) a[k] += ar.mod[k] || 0;
  return a;
}
/** @param {string} name @param {number} dorsal @param {PosName} [pos] @param {string} [arch] perfil (v7) @returns {Career} */
export function newCareer(name, dorsal, pos = 'Base', arch = 'eq') {
  return {
    name, dorsal, pos, arch, lg: '3feb', branch: null, mods: {}, sea: null, hist: [],
    attr: startAttrs(pos, arch), xp: { tiro: 0, pase: 0, fin: 0, fis: 0, def: 0 }, free: 0, eq: POS[pos].eq.slice(),
    st: { gp: 0, w: 0, pts: 0, ast: 0, reb: 0, to: 0, m2: 0, a2: 0, m3: 0, a3: 0, ftm: 0, fta: 0 }, vs: {},
    moves: { owned: [], uses: {} }, age0: AGE.start,
  };
}

/** Pone al día carreras guardadas con versiones antiguas del juego. @param {Career} C */
export function migrate(C) {
  C.pos = C.pos || 'Base';
  C.eq = C.eq.map(x => x === 'flo' ? 'pull' : x === 'pop3' ? 'face' : x).filter(id => ATK.some(a => a.id === id));
  C.lg = C.lg || '3feb'; C.mods = C.mods || {}; C.hist = C.hist || []; C.vs = C.vs || {};
  // v2: antes, llegar al requisito bastaba. A las carreras anteriores se les regala lo que ya tenían.
  if (!C.moves) C.moves = { owned: ATK.filter(a => a.req && ownAtk(C, a) && reqMet(C, a)).map(a => a.id) };
  if (!C.moves.uses) C.moves.uses = {};
  // v7: movimientos retirados al pasar las ramas al árbol.
  C.moves.owned = C.moves.owned.filter(id => ATK.some(a => a.id === id));
  // v8: edad. Sale de las temporadas jugadas, sin pasar de 30 años al actualizar.
  if (C.age0 === undefined) C.age0 = firstAge(C);
  // Mejor media: antes de la v8 no se bajaba nunca, así que es la de ahora.
  C.peak = Math.max(C.peak || 0, Math.round(ovr(C)));
  return C;
}

/** Usos acumulados de un movimiento en partidos jugados. @param {Career} C @param {string} id */
export const masteryUses = (C, id) => (C.moves && C.moves.uses && C.moves.uses[id]) || 0;
/** Nivel de maestría (0–3). @param {Career} C @param {string} id */
export const masteryOf = (C, id) => masteryLevel(masteryUses(C, id));
/** +% de acierto por maestría. @param {Career} C @param {Attack} a */
export const masteryB = (C, a) => { const l = masteryOf(C, a.id); return l ? MASTERY.bonus[l - 1] : 0; };

/** Techo de un atributo: el de tu liga o, desde los 32 (v8), tu techo de veterano, que ya no depende de la liga.
 * Sin atributo, el más alto. @param {Career} C @param {import('../types').AttrKey} [k] */
export const capOf = (C, k) => !C.tops ? LEAGUES[C.lg].cap : k ? C.tops[k] : Math.max(...ATTR_KEYS.map(x => /** @type {Attrs} */(C.tops)[x]));
/** Diferencia de tamaño: positivo si la otra posición es más grande que tú. @param {Career} C @param {PosName} sp */
export const sizeD = (C, sp) => SIZE[sp] - SIZE[C.pos];
/** ¿El ataque es de tu posición (o común)? @param {Career} C @param {Attack} a */
export const ownAtk = (C, a) => !a.pos || a.pos === C.pos;
/** ¿Llegas al requisito de atributo del movimiento? (los iniciales no tienen) @param {Career} C @param {Attack} a */
export const reqMet = (C, a) => !a.req || C.attr[a.req[0]] >= a.req[1];
/** ¿Lo has comprado? @param {Career} C @param {Attack} a */
export const owned = (C, a) => !!(C.moves && C.moves.owned.includes(a.id));
/** ¿Lo puedes usar? Los iniciales siempre; los demás, si lo has comprado. Desde la v8 no se pierde aunque el atributo
 * baje con la edad (para comprarlo sí hay que llegar al requisito).
 * @param {Career} C @param {Attack} a */
export const unlocked = (C, a) => !a.req || owned(C, a);
/** Nivel más alto del árbol que has abierto: el de la mejor liga en la que has jugado (1 = 3ª FEB … 6 = NBA).
 * Si desciendes, lo abierto se queda abierto. @param {Career} C */
export function treeLevel(C) {
  const ids = [C.lg, ...C.hist.map(h => leagueId(h.lg))];
  return Math.max(1, ...ids.map(id => LEVEL_LEAGUES.indexOf(id) + 1));
}
/** Tu especialización: la faceta de tus movimientos de élite (índice en TREE), o -1 si aún no la has elegido.
 * Se elige al comprar el primer movimiento de élite y es definitiva (decisión de Sergi, 27/11/2026). @param {Career} C */
export function specOf(C) {
  for (const id of (C.moves && C.moves.owned) || []) {
    const s = treeSlot(C.pos, id);
    if (s && s.level >= ELITE_LEVEL) return s.facet;
  }
  return -1;
}
/** Qué le falta a un movimiento del árbol, además del atributo: 'closed' (élite de una faceta que no es tu
 * especialización), 'league' (aún no has llegado a su liga), 'prev' (falta el nivel anterior de su faceta)
 * o '' (nada, o no es del árbol). @param {Career} C @param {Attack} a */
export function treeBlock(C, a) {
  const slot = treeSlot(a.pos, a.id); if (!slot) return '';
  if (slot.level >= ELITE_LEVEL && !owned(C, a)) { const sp = specOf(C); if (sp >= 0 && sp !== slot.facet) return 'closed'; }
  if (slot.level > treeLevel(C)) return 'league';
  const prev = slot.level > 1 && /** @type {NonNullable<typeof TREE['Base']>} */(TREE[C.pos])[slot.facet].moves[slot.level - 2];
  if (typeof prev === 'string' && !owned(C, findAtk(prev))) return 'prev';
  return '';
}
/** Llegas al requisito y el árbol te deja (liga y nivel anterior), lo tengas o no. @param {Career} C @param {Attack} a */
export const reachable = (C, a) => !!a.req && reqMet(C, a) && !treeBlock(C, a);
/** Disponible para comprar: llegas al requisito, el árbol te deja y aún no es tuyo. @param {Career} C @param {Attack} a */
export const buyable = (C, a) => reachable(C, a) && !owned(C, a);
/** Ataques que puedes ver en la ficha (los de tu posición). @param {Career} C */
export const availableAtks = C => ATK.filter(a => a.id !== 'bas' && ownAtk(C, a));

/** Tu papel en el partido (v7): el de cualquier jugador, cambiado por tu posición y, si ya la tienes,
 * por tu especialización. @param {Career} C @returns {import('../types').Role} */
export function roleOf(C) {
  const r = { ...ROLE0, ...(POS[C.pos] || POS.Base).role }, sp = specOf(C), T = TREE[C.pos];
  const perk = sp >= 0 && T ? T[sp].perk || {} : {};
  for (const k of /** @type {(keyof typeof r)[]} */(Object.keys(perk))) r[k] += perk[k] || 0;
  r.pressRes = Math.min(1, r.pressRes);
  return r;
}

/** Media de atributos. @param {Attrs} t */
export const tstr = t => (t.tiro + t.pase + t.fin + t.fis + t.def) / 5;
/** Tu media. @param {Career} C */
export const pav = C => tstr(C.attr);
/** Valoración (v7): la media pesando más lo que importa en tu posición (POS.w). Solo se enseña; el motor usa pav.
 * @param {Career} C */
export const ovr = C => { const w = (POS[C.pos] || POS.Base).w; return ATTR_KEYS.reduce((n, k) => n + C.attr[k] * w[k], 0); };
/** Fuerza del SESE: crece con tu nivel. @param {Career} C */
export const seseStr = C => 54 + (pav(C) - 53.4) * .95 + DIFF.seseBonus;
/** Parte de los puntos del equipo (fondo) que son tuyos. @param {Career} C */
export const share = C => clamp(.1 + (pav(C) - 55) * .004, .06, .2);
/** @param {string} id */
export const tName = id => id === 'sese' ? 'SESE' : findTeam(id).name;

/** Equipo rival con los fichajes de la carrera aplicados. Tope de los rivales: 99, como el tuyo en la NBA
 * (v4, entrega 3: con 95, subir a los equipos de la NBA no tenía efecto). @param {Career} C @param {string} id */
export function teamEff(C, id) {
  const t = structuredClone(findTeam(id)), m = ((C.mods && C.mods[id]) || 0) + (DIFF.leagueAdj[leagueOf(id)] || 0);
  for (const k of ATTR_KEYS) t[k] = clamp(t[k] + m, 20, 99);
  t.star.def = clamp(t.star.def + m, 20, 99); t.star.p += m * .4;
  t.star.fis = t.star.fis === undefined ? t.fis : clamp(t.star.fis + m, 20, 99);
  return t;
}
/** Media del Físico o la Defensa de las estrellas de tu liga (con fichajes y ajuste de liga, como teamEff).
 * Desde la v4 (entrega 2), «mucho Físico» y «mucha Defensa» se miden respecto a esta media, no respecto a 50.
 * @param {Career} C @param {'fis'|'def'} k */
export function starMean(C, k) {
  const ts = LEAGUES[C.lg].teams;
  return ts.reduce((n, t) => {
    const m = ((C.mods && C.mods[t.id]) || 0) + (DIFF.leagueAdj[C.lg] || 0);
    return n + clamp((k === 'fis' ? (t.star.fis ?? t.fis) : t.star.def) + m, 20, 99);
  }, 0) / ts.length;
}
/** Favorito de la liga actual. @param {Career} C */
export function favId(C) {
  const ts = LEAGUES[C.lg].teams.map(t => teamEff(C, t.id));
  return ts.sort((a, b) => tstr(b) - tstr(a))[0].id;
}

/** Multiplicador de experiencia (entrenador personal de la tienda). @param {Career} C */
export const xpMult = C => C.shop && C.sea && C.shop.coach === C.sea.n ? 1.25 : 1;

/** Suma experiencia y sube atributos (10 = +1, hasta el techo de la liga).
 * newU: movimientos que acabas de poder comprar (has llegado a su requisito).
 * @param {Career} C @param {Attrs} xp @returns {{before: Attrs, newU: Attack[]}} */
export function applyXP(C, xp) {
  const before = { ...C.attr };
  const wasUnl = ATK.filter(a => ownAtk(C, a) && reachable(C, a)).map(a => a.id);
  const mult = xpMult(C);
  for (const k of ATTR_KEYS) {
    const cap = capOf(C, k);
    C.xp[k] += xp[k] * mult;
    while (C.xp[k] >= 10) { if (C.attr[k] >= cap) { C.xp[k] = 0; break; } C.attr[k]++; C.xp[k] -= 10; }
  }
  return { before, newU: ATK.filter(a => ownAtk(C, a) && reachable(C, a) && !owned(C, a) && !wasUnl.includes(a.id)) };
}
/** Puntos libres por victoria: 2 si ganas de 10+ o al favorito. @param {Career} C @param {boolean} win @param {number} diff @param {string} opp */
export function freeFor(C, win, diff, opp) { if (!win) return 0; return diff >= 10 || opp === favId(C) ? 2 : 1; }

/** Suma un partido a la carrera y a la temporada. Devuelve tus puntos totales.
 * sim: partido simulado (v5: se cuenta aparte, porque no suma asistencias, rebotes ni pérdidas).
 * @param {Career} C @param {Partial<Stats>} st @param {boolean} win @param {string} oppId @param {boolean} [sim] */
export function addCareerStats(C, st, win, oppId, sim = false) {
  const t = C.st; t.gp++; if (win) t.w++; if (sim) t.sgp = (t.sgp || 0) + 1;
  for (const k of /** @type {const} */(['ast', 'reb', 'to', 'm2', 'a2', 'm3', 'a3', 'ftm', 'fta'])) t[k] += st[k] || 0;
  const pts = (st.pts || 0) + (st.bg || 0); t.pts += pts;
  if (C.sea) {
    const m = C.sea.my; m.gp++; m.pts += pts; if (win) m.w++; if (sim && C.sea.full) m.sgp = (m.sgp || 0) + 1;
    // v5: la temporada guarda también tus asistencias, rebotes, tiros y pérdidas (para «Mi jugador»).
    if (C.sea.full) for (const k of /** @type {const} */(['ast', 'reb', 'to', 'm2', 'a2', 'm3', 'a3', 'ftm', 'fta'])) m[k] = (m[k] || 0) + (st[k] || 0);
  }
  const v = C.vs[oppId] || [0, 0]; v[win ? 0 : 1]++; C.vs[oppId] = v;
  return pts;
}

/** Gasta un punto libre. Devuelve true si deja un movimiento nuevo disponible para comprar. @param {Career} C @param {import('../types').AttrKey} k */
export function spendPoint(C, k) {
  if (C.free <= 0 || C.attr[k] >= capOf(C, k)) return false;
  const was = ATK.filter(a => ownAtk(C, a) && reachable(C, a)).length;
  C.attr[k]++; C.free--;
  return ATK.filter(a => ownAtk(C, a) && reachable(C, a)).length > was;
}
/** Equipa o quita un ataque. Devuelve un aviso si no se puede. @param {Career} C @param {string} id */
export function toggleEquip(C, id) {
  const i = C.eq.indexOf(id);
  if (i >= 0) { if (C.eq.length > 1) C.eq.splice(i, 1); else return 'Necesitas al menos un ataque equipado.'; }
  else if (!unlocked(C, findAtk(id))) return 'Ese ataque todavía está bloqueado.';
  else if (C.eq.length < 4) C.eq.push(id);
  else return 'Ya llevas 4 ataques: quita uno antes de añadir otro.';
  return '';
}
/** Elige rama. Desde la v7 ya no hay ramas (las sustituye el árbol): se guarda el nombre y nada más.
 * @param {Career} C @param {string} b */
export function chooseBranch(C, b) { C.branch = b; }
