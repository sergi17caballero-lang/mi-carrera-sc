// Simula carreras enteras jugando todos los partidos (elección automática del mejor ataque).
// Mide en qué temporada se llega a cada liga y cuántas estrellas se ganan.
// Uso: node tools/career.mjs [carreras] [temporadas] [tienda: no|si]
import { newCareer, chooseBranch, spendPoint, unlocked, buyable, ownAtk, capOf } from '../src/core/career.js';
import { moveCost } from '../src/data/moves.js';
import { newSeason, fixture, simRest, offseason, nextSeason, sea, seasonStars } from '../src/core/season.js';
import { newMatch, autoplay, finishMatch } from '../src/core/match.js';
import { ATK } from '../src/data/attacks.js';
import { POS, ATTR_KEYS } from '../src/data/positions.js';
import * as SHOP from '../src/core/shop.js';

const ORDER = ['3feb', '2feb', '1feb', 'acb', 'euro', 'nba'];

/** Compra (lo más barato primero) y equipa los ataques de rama en cuanto llega a su requisito.
 * Desde la v2 hay que pagarlos con estrellas: así el ritmo medido tiene en cuenta el gasto.
 * @param {import('../src/types').Career} C */
export function autoEquip(C) {
  const want = ATK.filter(a => ownAtk(C, a) && a.br && a.br === C.branch && buyable(C, a)).sort((x, y) => moveCost(x) - moveCost(y));
  for (const a of want) SHOP.buyMove(C, a.id);
  for (const a of ATK) if (ownAtk(C, a) && a.br && a.br === C.branch && unlocked(C, a) && !C.eq.includes(a.id)) {
    const drop = C.eq.findIndex(id => !ATK.find(x => x.id === id)?.br);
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
    if (!C.branch) chooseBranch(C, POS[pos].br[0][0]);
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
    if (!C.branch) chooseBranch(C, POS[pos].br[0][0]);
    nextSeason(C);
  }
  return log;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const N = +(process.argv[2] || 20), SEAS = +(process.argv[3] || 12), useShop = process.argv[4] === 'si';
  for (const pos of /** @type {const} */ (['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot'])) {
    const runs = Array.from({ length: N }, () => runCareer(pos, SEAS, useShop));
    const med = lg => { const v = runs.map(r => r.reach[lg] ?? 99).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
    const st = (i0, i1) => (runs.reduce((n, r) => n + r.stars.slice(i0, i1).reduce((a, b) => a + b, 0), 0) / runs.length / (i1 - i0)).toFixed(1);
    console.log(pos.padEnd(10), ORDER.map(l => `${l}:${med(l) === 99 ? '—' : 'T' + med(l)}`).join(' '), `| ★/temp T1-3: ${st(0, 3)} T4-8: ${st(3, 8)}`);
  }
}
