// Equilibrio de quien llega a una liga: juega carreras con el bot hasta que ascienden y,
// con ese jugador tal cual (atributos, movimientos comprados, maestría), mide cuánto gana
// contra cada equipo de la liga nueva.
// Uso: node tools/entry.mjs [liga=2feb] [carreras=20] [partidos por rival=40]   (POS=Base,Pívot para medir solo esas)
import { pathToFileURL } from 'node:url';
import { newCareer, spendPoint } from '../src/core/career.js';
import { newSeason, fixture, simRest, offseason, nextSeason, sea } from '../src/core/season.js';
import { newMatch, autoplay, finishMatch } from '../src/core/match.js';
import { LEAGUES } from '../src/data/teams.js';
import { POS, ATTR_KEYS } from '../src/data/positions.js';
import { autoEquip } from './career.mjs';
import { setSeed } from '../src/core/rng.js';

/** Juega con el bot hasta empezar la temporada en la liga lg (o null si no llega en 8 temporadas).
 * @param {import('../src/types').PosName} pos @param {string} lg */
export function arriveAt(pos, lg) {
  const C = newCareer('Bot', 7, pos); newSeason(C);
  for (let s = 0; s < 8; s++) {
    if (C.lg === lg) return C;
    for (let g = 0; g < 20 && sea(C).phase !== 'end'; g++) {
      const f = fixture(C); if (!f) { simRest(C); break; }
      finishMatch(autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), C);
      for (const k of ['pase', 'tiro', 'fin', 'def', 'fis']) while (C.free > 0 && spendPoint(C, /** @type {any} */(k)));
      autoEquip(C);
    }
    offseason(C);
    nextSeason(C);
  }
  return C.lg === lg ? C : null;
}

/** % de victorias de C contra cada equipo de su liga (sin cambiar la carrera). @param {import('../src/types').Career} C @param {number} n */
export function winsVs(C, n) {
  /** @type {Record<string, number>} */ const out = {};
  for (const t of LEAGUES[C.lg].teams) {
    let w = 0;
    for (let i = 0; i < n; i++) { const S = newMatch(C, t.id, i % 2 === 0); autoplay(S, C); if (S.y > S.r) w++; }
    out[t.id] = w / n * 100;
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lg = process.argv[2] || '2feb', R = +(process.argv[3] || 20), N = +(process.argv[4] || 40);
  for (const pos of /** @type {import('../src/types').PosName[]} */(process.env.POS ? process.env.POS.split(',') : ['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot'])) {
    /** @type {Record<string, number[]>} */ const by = {}; const avg = [], owned = [];
    for (let r = 0; r < R; r++) {
      setSeed(1000 + r); // mismas carreras en cada ejecución: se pueden comparar dos versiones de los datos
      const C = arriveAt(pos, lg); if (!C) continue;
      avg.push(ATTR_KEYS.reduce((n, k) => n + C.attr[k], 0) / 5); owned.push(C.moves?.owned.length || 0);
      for (const [id, v] of Object.entries(winsVs(C, N))) (by[id] = by[id] || []).push(v);
    }
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const all = Object.values(by).flat();
    console.log(`\n${pos} al llegar a ${LEAGUES[lg].name}: ${avg.length}/${R} carreras llegan · media de atributos ${mean(avg).toFixed(1)} · movimientos comprados ${mean(owned).toFixed(1)}`);
    console.log(`  gana ${mean(all).toFixed(0)} % en total · ` + LEAGUES[lg].teams.map(t => `${t.short} ${mean(by[t.id]).toFixed(0)} %`).join(' · '));
  }
}
