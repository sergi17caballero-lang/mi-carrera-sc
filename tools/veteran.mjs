// v8 · Cómo le va a un veterano: % de victorias por edad y posición, con y sin cuidarse (bot, semilla fija).
// Uso: node tools/veteran.mjs [carreras por posición=20] [cuidarse: si|no]   (AGE='{"care":12}' cambia números para comparar)
//      node tools/veteran.mjs codigo [posición=Base]   crea la copia de seguridad de un jugador de 30 años en la NBA, para probar.
import { pathToFileURL } from 'node:url';
import { newCareer, spendPoint } from '../src/core/career.js';
import { newSeason, fixture, simRest, offseason, nextSeason, sea } from '../src/core/season.js';
import { newMatch, autoplay, finishMatch } from '../src/core/match.js';
import { ageOf, agePreview, declinesNext, toggleCare } from '../src/core/age.js';
import { exportCode } from '../src/core/backup.js';
import { AGE } from '../src/data/age.js';
import { POS, ATTR_KEYS } from '../src/data/positions.js';
import { autoEquip } from './career.mjs';
import { setSeed } from '../src/core/rng.js';

if (process.env.AGE) Object.assign(AGE, JSON.parse(process.env.AGE));
const POSITIONS = /** @type {import('../src/types').PosName[]} */ (['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot']);

/** Juega una temporada con el bot. De veterano (save), si se cuida, guarda los puntos libres.
 * @param {import('../src/types').Career} C @param {boolean} save */
export function playSeason(C, save) {
  let w = 0, g = 0;
  for (let i = 0; i < 20 && sea(C).phase !== 'end'; i++) {
    const f = fixture(C); if (!f) { simRest(C); break; }
    if (finishMatch(autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), C).win) w++;
    g++;
    if (!save) for (const k of /** @type {const} */ (['pase', 'tiro', 'fin', 'def', 'fis'])) while (C.free > 0 && spendPoint(C, k));
    autoEquip(C);
  }
  return { w, g };
}
/** Cuida lo que más le haría perder a su posición, mientras le lleguen los puntos. @param {import('../src/types').Career} C */
export function botCare(C) {
  if (!declinesNext(C)) return;
  for (const p of agePreview(C).filter(p => p.drops).sort((a, b) => POS[C.pos].w[b.k] * AGE.drop[b.k] - POS[C.pos].w[a.k] * AGE.drop[a.k])) toggleCare(C, p.k);
}
/** Carrera entera hasta los 39 años. @param {import('../src/types').PosName} pos @param {boolean} care */
export function runVeteran(pos, care) {
  const C = newCareer('Bot', 7, pos); newSeason(C); const log = [];
  while (ageOf(C) < 40) {
    const age = ageOf(C), avg = ATTR_KEYS.reduce((n, k) => n + C.attr[k], 0) / 5, lg = C.lg;
    const { w, g } = playSeason(C, care && age >= AGE.decline - 1);
    const o = offseason(C); log.push({ age, avg, lg, w, g, champ: o.champ === 'sese' });
    if (care) botCare(C);
    nextSeason(C);
  }
  return log;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'codigo') {
    const pos = /** @type {import('../src/types').PosName} */ (process.argv[3] || 'Base');
    for (let seed = 1; ; seed++) {
      setSeed(seed);
      const C = newCareer('Veterano', 7, pos); newSeason(C);
      while (ageOf(C) < 30) { playSeason(C, false); offseason(C); nextSeason(C); }
      if (C.lg === 'nba') { console.log(exportCode(C)); break; }
    }
  } else {
    const N = +(process.argv[2] || 20), AGES = [31, 32, 33, 34, 35, 36, 37, 38, 39];
    for (const care of process.argv[3] ? [process.argv[3] === 'si'] : [false, true]) {
      console.log(`\n${care ? `Cuidándose siempre (${AGE.care} puntos, hasta ${AGE.careMax} atributos por verano)` : 'Sin cuidarse'} · % de victorias por edad`);
      /** @type {Record<number, {w:number,g:number,avg:number,nba:number,ch:number,n:number}>} */ const all = {};
      for (const pos of POSITIONS) {
        /** @type {Record<number, {w:number,g:number}>} */ const by = {};
        for (let i = 0; i < N; i++) {
          setSeed(5000 + i);
          for (const s of runVeteran(pos, care)) {
            const a = by[s.age] = by[s.age] || { w: 0, g: 0 }, t = all[s.age] = all[s.age] || { w: 0, g: 0, avg: 0, nba: 0, ch: 0, n: 0 };
            a.w += s.w; a.g += s.g; t.w += s.w; t.g += s.g; t.avg += s.avg; t.nba += +(s.lg === 'nba'); t.ch += +s.champ; t.n++;
          }
        }
        console.log(pos.padEnd(10), AGES.map(a => `${a}: ${(by[a].w / by[a].g * 100).toFixed(0)}`).join('  '));
      }
      console.log('Todas     ', AGES.map(a => `${a}: ${(all[a].w / all[a].g * 100).toFixed(0)}`).join('  '));
      console.log('Media     ', AGES.map(a => `${a}: ${(all[a].avg / all[a].n).toFixed(0)}`).join('  '));
      console.log('En NBA %  ', AGES.map(a => `${a}: ${(all[a].nba / all[a].n * 100).toFixed(0)}`).join('  '));
      console.log('Título %  ', AGES.map(a => `${a}: ${(all[a].ch / all[a].n * 100).toFixed(0)}`).join('  '));
    }
  }
}
