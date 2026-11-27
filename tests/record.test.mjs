// v5 · entrega 2: estadísticas por temporada, premios, récord y palmarés de «Mi jugador».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, migrate } from '../src/core/career.js';
import { newSeason, fixture, offseason, nextSeason, sea, simMine, simRest } from '../src/core/season.js';
import { newMatch, autoplay, finishMatch } from '../src/core/match.js';
import { palmares, seasonRows } from '../src/core/record.js';
import { exportCode, parseCode } from '../src/core/backup.js';
import { setSeed } from '../src/core/rng.js';

/** Juega (o simula) todos tus partidos de la temporada y la cierra. @param {any} C @param {boolean} play */
function playSeason(C, play) {
  for (let g = 0; g < 20 && sea(C).phase !== 'end'; g++) {
    const f = fixture(C); if (!f) { simRest(C); break; }
    if (play) finishMatch(autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), C); else simMine(C);
  }
  return offseason(C);
}

test('al cerrar una temporada se guardan sus estadísticas completas y los premios', () => {
  setSeed(21);
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  const o = playSeason(C, true);
  const h = C.hist[0];
  assert.ok(h.st, 'estadísticas de la temporada');
  assert.equal(h.st.gp, C.st.gp, 'una temporada: coinciden con las de carrera');
  for (const k of ['pts', 'ast', 'reb', 'to', 'm2', 'a2', 'm3', 'a3', 'ftm', 'fta']) assert.equal(h.st[k], C.st[k], k);
  assert.equal(h.mvp, o.mvp.id === 'sese');
  assert.equal(h.top, o.top.id === 'sese');
  // La segunda temporada guarda solo lo suyo.
  nextSeason(C); playSeason(C, false);
  assert.equal(C.hist[1].st?.gp, C.st.gp - h.st.gp);
});

test('récord de puntos en un partido: cuentan los jugados, no los simulados', () => {
  setSeed(22);
  const C = newCareer('X', 7, 'Pívot'); newSeason(C);
  simMine(C);
  assert.equal(C.best, undefined, 'un partido simulado no es récord');
  const f = fixture(C); if (!f) throw new Error('sin partido');
  const S = autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), r = finishMatch(S, C);
  assert.equal(C.best?.pts, r.pts);
  assert.equal(C.best?.n, 1);
});

test('palmarés: títulos y ascensos se deducen del historial, también en carreras antiguas', () => {
  const C = newCareer('X', 7, 'Base'); C.lg = '1feb'; newSeason(C);
  // Historial de antes de la v5: sin premios ni estadísticas.
  C.hist = [
    { n: 1, lg: '3ª FEB', pos: 1, champ: 'SESE', ppg: 12 },
    { n: 2, lg: '2ª FEB', pos: 3, champ: 'Benicarló', ppg: 14.5 },
    { n: 3, lg: '2ª FEB', pos: 1, champ: 'SESE', ppg: 16, mvp: true, top: false, st: { gp: 12, w: 10, pts: 192, ast: 36, reb: 24, to: 12, m2: 40, a2: 80, m3: 20, a3: 60, ftm: 12, fta: 16 } },
  ];
  const P = palmares(C);
  assert.deepEqual(P.titles.map(t => t.n), [1, 3]);
  assert.deepEqual(P.promotions.map(p => `${p.n}:${p.from}→${p.to}`), ['1:3ª FEB→2ª FEB', '3:2ª FEB→1ª FEB']);
  assert.equal(P.highest, '1ª FEB');
  assert.deepEqual(P.mvp.map(m => m.n), [3]);
  assert.equal(P.known, 1, 'solo una temporada guardó premios');
  assert.equal(P.bestSeason?.n, 3);
  const rows = seasonRows(C);
  assert.equal(rows[0].apg, null, 'temporada antigua: asistencias desconocidas');
  assert.equal(rows[0].ppg, 12, 'pero los puntos por partido sí se conocen');
  assert.equal(rows[2].apg, 3, '36 asistencias en 12 partidos');
});

test('un descenso no cuenta como ascenso', () => {
  const C = newCareer('X', 7, 'Base'); C.lg = '2feb'; newSeason(C);
  C.hist = [{ n: 1, lg: '1ª FEB', pos: 6, champ: 'Alicante', ppg: 9 }];
  assert.equal(palmares(C).promotions.length, 0);
  assert.equal(palmares(C).highest, '1ª FEB');
});

test('la copia de seguridad conserva los datos nuevos y las carreras antiguas se abren', () => {
  setSeed(23);
  const C = newCareer('X', 7, 'Base'); newSeason(C); playSeason(C, true);
  const back = parseCode(exportCode(C));
  assert.ok(back);
  assert.deepEqual(back.hist[0].st, C.hist[0].st);
  assert.equal(back.hist[0].mvp, C.hist[0].mvp);
  // Carrera de antes de la v5: temporada sin «full» y sin récord.
  const old = /** @type {any} */ (structuredClone(C)); delete old.best; delete old.sea.full; old.hist = [{ n: 1, lg: '3ª FEB', pos: 2, champ: 'Tarragona', ppg: 11 }];
  const M = migrate(old);
  assert.doesNotThrow(() => palmares(M));
  assert.doesNotThrow(() => seasonRows(M));
});

test('los partidos simulados no rebajan las asistencias ni los rebotes por partido', () => {
  setSeed(24);
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  for (let i = 0; i < 3; i++) { const f = fixture(C); if (!f) break; finishMatch(autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), C); }
  for (let i = 0; i < 3; i++) simMine(C);
  const m = sea(C).my, row = seasonRows(C).at(-1);
  assert.equal(m.gp, 6); assert.equal(m.sgp, 3); assert.equal(C.st.sgp, 3);
  assert.equal(row?.apg, Math.round((m.ast || 0) / 3 * 10) / 10, 'asistencias entre los 3 jugados, no entre 6');
  // Temporada toda simulada: sin asistencias por partido («—»), pero sí puntos.
  const D = newCareer('Y', 7, 'Base'); newSeason(D); simMine(D); simMine(D);
  assert.equal(seasonRows(D).at(-1)?.apg, null);
  assert.ok((seasonRows(D).at(-1)?.ppg ?? 0) > 0);
});
