// Simula carreras enteras jugando todos los partidos (elección automática del mejor ataque).
// Mide en qué temporada se llega a cada liga y cuántas estrellas se ganan.
// Uso: node tools/career.mjs [carreras] [temporadas] [tienda: no|si]
import { pathToFileURL } from 'node:url';
import { newCareer, spendPoint, unlocked, buyable, ownAtk, capOf } from '../src/core/career.js';
import { moveCost } from '../src/data/moves.js';
import { treeSlot, TREE, ELITE_LEVEL } from '../src/data/tree.js';
import { newSeason, fixture, simRest, offseason, nextSeason, sea, seasonStars } from '../src/core/season.js';
import { newMatch, autoplay, finishMatch, kindOf } from '../src/core/match.js';
import { ATK } from '../src/data/attacks.js';
import { POS, ATTR_KEYS } from '../src/data/positions.js';
import * as SHOP from '../src/core/shop.js';

const ORDER = ['3feb', '2feb', '1feb', 'acb', 'euro', 'nba'];

/** ¿El bot quiere este movimiento? Todo el árbol de su posición (v7: las cinco tienen árbol). @param {import('../src/types').Career} C @param {import('../src/types').Attack} a */
const wanted = (C, a) => ownAtk(C, a) && !!a.req && (treeSlot(a.pos, a.id) ? true : !!a.br && a.br === C.branch);

/** Compra (lo más barato primero) y equipa los movimientos que quiere en cuanto puede.
 * Desde la v2 hay que pagarlos con estrellas: así el ritmo medido tiene en cuenta el gasto.
 * Élite (v4, entrega 3): si ya puede optar a un movimiento de élite, ahorra para él en vez de gastar en otros,
 * como haría una persona (si no, no le llegaba nunca para la élite).
 * @param {import('../src/types').Career} C */
export function autoEquip(C) {
  for (let guard = 0; guard < 20; guard++) { // comprar uno puede abrir el siguiente nivel de su faceta
    const opts = ATK.filter(a => wanted(C, a) && buyable(C, a)).sort((x, y) => moveCost(x) - moveCost(y));
    const elite = opts.filter(a => (treeSlot(a.pos, a.id)?.level || 0) >= ELITE_LEVEL);
    const next = (elite.length ? elite : opts)[0];
    if (!next || SHOP.buyMove(C, next.id)) break;
  }
  // Base y pívot (árbol): lleva los 4 movimientos de nivel más alto que tiene (antes se quedaba con los
  // 4 primeros que compraba y nunca usaba los de 1ª FEB en adelante).
  if (TREE[C.pos]) {
    const best = ATK.filter(a => ownAtk(C, a) && a.req && unlocked(C, a))
      .sort((x, y) => (treeSlot(y.pos, y.id)?.level || 0) - (treeSlot(x.pos, x.id)?.level || 0)).slice(0, 4).map(a => a.id);
    C.eq = [...best, ...C.eq.filter(id => !best.includes(id) && !ATK.find(x => x.id === id)?.req)].slice(0, 4);
    // v9: con las situaciones hace falta un plan variado. Si le falta un tipo (dentro, fuera o pase) y tiene un movimiento
    // de ese tipo, cambia por el mejor de ellos el más flojo de un tipo repetido, como haría una persona.
    const own = ATK.filter(a => a.id !== 'bas' && ownAtk(C, a) && unlocked(C, a)), lvl = /** @param {any} a */ a => treeSlot(a.pos, a.id)?.level || 0;
    for (const k of ['in', 'out', 'pass']) {
      const eq = C.eq.map(id => /** @type {any} */ (ATK.find(a => a.id === id)));
      if (eq.some(a => kindOf(a) === k)) continue;
      const add = own.filter(a => kindOf(a) === k).sort((x, y) => lvl(y) - lvl(x))[0]; if (!add) continue;
      const drop = eq.filter(a => eq.filter(b => kindOf(b) === kindOf(a)).length > 1).sort((x, y) => lvl(x) - lvl(y))[0];
      if (drop) C.eq[C.eq.indexOf(drop.id)] = add.id;
    }
    return;
  }
  for (const a of ATK) if (wanted(C, a) && unlocked(C, a) && !C.eq.includes(a.id)) {
    const drop = C.eq.findIndex(id => !ATK.find(x => x.id === id)?.req);
    if (drop >= 0) C.eq.splice(drop, 1); else if (C.eq.length >= 4) continue;
    C.eq.push(a.id);
  }
}

/** Estrategia de tienda del bot: permanentes primero, luego mejoras para el partido. @param {import('../src/types').Career} C */
export function botShop(C) {
  for (let guard = 0; guard < 20; guard++) {
    const opts = SHOP.permOffers(C).filter(o => o.can);
    if (opts.length) { SHOP.buyPerm(C, opts[0].id, opts[0].atk); continue; }
    break;
  }
}

/** @param {import('../src/types').PosName} pos @param {number} seasons @param {boolean} useShop */
export function runCareer(pos, seasons, useShop) {
  const C = newCareer('Bot', 7, pos); newSeason(C);
  const reach = { '3feb': 1 }, stars = [];
  for (let s = 0; s < seasons; s++) {
    for (let g = 0; g < 20 && sea(C).phase !== 'end'; g++) {
      const f = fixture(C); if (!f) { simRest(C); break; }
      let boosts = [];
      if (useShop) { botShop(C); boosts = SHOP.botBoosts(C); }
      const S = newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese', boosts);
      finishMatch(autoplay(S, C), C);
      for (const k of ['pase', 'tiro', 'fin', 'def', 'fis']) while (C.free > 0 && spendPoint(C, /** @type {any} */(k)));
      autoEquip(C);
    }
    stars.push(seasonStars(C));
    offseason(C);
    nextSeason(C);
    if (!(C.lg in reach)) reach[C.lg] = s + 2;
  }
  return { reach, stars, attr: ATTR_KEYS.map(k => C.attr[k]) };
}

/** Registro por temporada: liga, media al empezar, campeón, puesto. @param {import('../src/types').PosName} pos @param {number} seasons */
export function runCareerLog(pos, seasons) {
  const C = newCareer('Bot', 7, pos); newSeason(C);
  const log = [];
  for (let s = 0; s < seasons; s++) {
    const pav = ATTR_KEYS.reduce((n, k) => n + C.attr[k], 0) / 5, lg = C.lg;
    for (let g = 0; g < 20 && sea(C).phase !== 'end'; g++) {
      const f = fixture(C); if (!f) { simRest(C); break; }
      finishMatch(autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), C);
      for (const k of ['pase', 'tiro', 'fin', 'def', 'fis']) while (C.free > 0 && spendPoint(C, /** @type {any} */(k)));
      autoEquip(C);
    }
    const o = offseason(C);
    log.push({ lg, pav, champ: o.champ === 'sese', pos: o.pos });
    nextSeason(C);
  }
  return log;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const N = +(process.argv[2] || 20), SEAS = +(process.argv[3] || 12), useShop = process.argv[4] === 'si';
  for (const pos of /** @type {const} */ (['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot'])) {
    const runs = Array.from({ length: N }, () => runCareer(pos, SEAS, useShop));
    const med = lg => { const v = runs.map(r => r.reach[lg] ?? 99).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
    const st = (i0, i1) => (runs.reduce((n, r) => n + r.stars.slice(i0, i1).reduce((a, b) => a + b, 0), 0) / runs.length / (i1 - i0)).toFixed(1);
    console.log(pos.padEnd(10), ORDER.map(l => `${l}:${med(l) === 99 ? '—' : 'T' + med(l)}`).join(' '), `| ★/temp T1-3: ${st(0, 3)} T4-8: ${st(3, 8)}`);
  }
}
