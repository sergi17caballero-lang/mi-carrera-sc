// v9 · ¿Pesan las decisiones? Compara jugar bien, al azar y repitiendo siempre lo mismo; cada defensa; los tiempos
// muertos; y cuánto se varía de movimiento. Bot, semilla fija.
// Uso: node tools/decisions.mjs [ligas=3feb,2feb,1feb,acb,euro,nba] [carreras por posición=4] [partidos por rival=30]
import { pathToFileURL } from 'node:url';
import { newCareer, spendPoint } from '../src/core/career.js';
import { newSeason, fixture, simRest, offseason, nextSeason, sea } from '../src/core/season.js';
import * as M from '../src/core/match.js';
import { LEAGUES } from '../src/data/teams.js';
import { autoEquip } from './career.mjs';
import { setSeed, rnd } from '../src/core/rng.js';
import { SITS } from '../src/data/situations.js';

// SITS='{"pint":{"in":-20,"out":8,"pass":4}}' cambia los ajustes de las situaciones para comparar.
if (process.env.SITS) for (const [k, v] of Object.entries(JSON.parse(process.env.SITS))) Object.assign(SITS[/** @type {keyof typeof SITS} */ (k)], v);

const POSITIONS = /** @type {import('../src/types').PosName[]} */ (['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot']);

/** Juega con el bot hasta llegar a una liga (null si no llega en 14 temporadas). @param {any} pos @param {string} lg */
export function reach(pos, lg) {
  const C = newCareer('Bot', 7, pos); newSeason(C);
  for (let s = 0; s < 14 && C.lg !== lg; s++) {
    for (let g = 0; g < 20 && sea(C).phase !== 'end'; g++) {
      const f = fixture(C); if (!f) { simRest(C); break; }
      M.finishMatch(M.autoplay(M.newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), C);
      for (const k of /** @type {const} */ (['pase', 'tiro', 'fin', 'def', 'fis'])) while (C.free > 0 && spendPoint(C, k));
      autoEquip(C);
    }
    offseason(C); nextSeason(C);
  }
  return C.lg === lg ? C : null;
}

/** Cómo elige el ataque. */
export const PICK = {
  bien: M.autoPick,
  azar: /** @param {any} S */ S => { const a = S.atks.filter(x => x.id !== 'bas' && M.usesLeft(S, x) > 0); return a[Math.floor(rnd() * a.length)] || S.atks.find(x => x.id === 'bas'); },
  repite: /** @param {any} S */ S => S.atks.find(x => x.id !== 'bas' && M.usesLeft(S, x) > 0) || S.atks.find(x => x.id === 'bas'),
};

/** Un partido. @param {any} C @param {string} team @param {boolean} home @param {any} pick @param {any} plan @param {boolean} [tm] gasta los tiempos muertos en cortar la racha en el 4º */
export function play(C, team, home, pick, plan, tm = false) {
  const S = M.newMatch(C, team, home); let n = 0, bas = 0;
  M.startQuarter(S, C); M.choosePlan(S, plan);
  for (let i = 0; i < 400 && !S.over; i++) {
    if (M.canAct(S)) {
      if (tm && S.q >= 4 && S.tm > 0 && S.cut === 0) M.timeout(S, 'cut');
      const a = pick(S, C); n++; if (a.id === 'bas') bas++;
      M.shoot(S, C, a, 'pass'); M.rivalTurn(S, C);
    } else if (M.quarterDone(S)) M.endQuarter(S, C);
    else if (S.rLeft > 0) M.rivalTurn(S, C);
  }
  const u = Object.values(S.used || {}), sum = u.reduce((a, b) => a + b, 0);
  const tot = S.atks.filter(a => a.id !== 'bas').reduce((x, a) => x + S.maxUsos[a.id], 0);
  return { win: S.y > S.r ? 1 : 0, n, bas, top: sum ? Math.max(...u) / sum : 0, kinds: u.length, left: (tot - sum) / tot, close: Math.abs(S.y - S.r) <= 5 ? 1 : 0 };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lgs = (process.argv[2] || '3feb,2feb,1feb,acb,euro,nba').split(','), R = +(process.argv[3] || 4), N = +(process.argv[4] || 30);
  const pc = /** @param {number} x */ x => (x * 100).toFixed(0);
  for (const lg of lgs) {
    /** @type {any[]} */ const cs = [];
    for (const p of POSITIONS) for (let i = 0; i < R; i++) { setSeed(700 + i); const C = lg === '3feb' ? (c => { newSeason(c); return c; })(newCareer('Bot', 7, p)) : reach(p, lg); if (C) cs.push(C); }
    const run = /** @param {any} pick @param {any} plan @param {boolean} [tm] @param {any[]} [list] */ (pick, plan, tm = false, list = cs) => {
      /** @type {Record<string, number>} */ const t = {}, by = {}; let n = 0; setSeed(42);
      for (const C of list) for (const T of LEAGUES[lg].teams) for (let i = 0; i < N; i++) {
        const pl = typeof plan === 'function' ? plan(C, T.id) : plan;
        const r = play(C, T.id, i % 2 === 0, pick, pl, tm); n++;
        for (const [k, v] of Object.entries(r)) t[k] = (t[k] || 0) + v;
        by[T.id] = (by[T.id] || 0) + r.win / N / list.length;
      }
      for (const k of Object.keys(t)) t[k] /= n;
      return { .../** @type {any} */ (t), by };
    };
    const ind = run(PICK.bien, 'ind'), azar = run(PICK.azar, 'ind'), rep = run(PICK.repite, 'ind'), zona = run(PICK.bien, 'zona'), pres = run(PICK.bien, 'pres'), tm = run(PICK.bien, 'ind', true);
    const ids = Object.keys(ind.by), D = /** @type {[string, any][]} */ ([['I', ind], ['Z', zona], ['P', pres]]);
    const best = ids.map(i => D.slice().sort((a, b) => b[1].by[i] - a[1].by[i])[0][0] + pc(Math.max(...D.map(d => d[1].by[i])) - Math.min(...D.map(d => d[1].by[i]))));
    console.log(`\n${LEAGUES[lg].name} (${cs.length} carreras)`);
    console.log(`  bien ${pc(ind.win)} · azar ${pc(azar.win)} · repite ${pc(rep.win)} · bien − azar ${pc(ind.win - azar.win)} | ind/zona/pres ${pc(ind.win)}/${pc(zona.win)}/${pc(pres.win)} · por rival ${best.join(' ')} | tiempos muertos ${pc(tm.win - ind.win)}`);
    console.log(`  ataques ${ind.n.toFixed(1)} (básico ${ind.bas.toFixed(1)}, al azar ${azar.bas.toFixed(1)}) · más usado ${pc(ind.top)} % · distintos ${ind.kinds.toFixed(1)} · usos sin gastar ${pc(ind.left)} % · finales ≤5 ${pc(ind.close)} %`);
    console.log('  por posición (bien / azar): ' + POSITIONS.map(p => { const l = cs.filter(c => c.pos === p); return l.length ? `${p} ${pc(run(PICK.bien, 'ind', false, l).win)}/${pc(run(PICK.azar, 'ind', false, l).win)}` : `${p} —`; }).join(' · '));
  }
}
