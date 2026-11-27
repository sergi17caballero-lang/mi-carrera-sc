// v4 · fin de carrera: en Euroliga y NBA, si dominas, los rivales se refuerzan cada verano (decisión de Sergi, 27/11/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer } from '../src/core/career.js';
import { newSeason, offseason, sea } from '../src/core/season.js';
import { LEAGUES } from '../src/data/teams.js';
import { DIFF } from '../src/data/difficulty.js';

/** Temporada terminada en la liga lg con el SESE en el puesto pos (y campeón si champ). */
function endedSeason(lg, champ) {
  const C = newCareer('X', 7, 'Base'); C.lg = lg; newSeason(C);
  const s = sea(C), ids = LEAGUES[lg].teams.map(t => t.id);
  // El SESE gana todos sus partidos: queda 1º; el campeón del playoff lo decide champ.
  s.res = s.sched.flat().map(([h, a]) => ({ h, a, hp: h === 'sese' ? 90 : 70, ap: a === 'sese' ? 90 : 70 }));
  s.j = s.sched.length; s.phase = 'end';
  s.po = { semis: [], sres: [], final: null, fres: null, champ: champ ? 'sese' : ids[0] };
  return C;
}

test('en la NBA, si eres campeón, todos los rivales se refuerzan cada verano hasta el tope', () => {
  const C = endedSeason('nba', true);
  offseason(C);
  for (const t of LEAGUES.nba.teams) {
    const m = C.mods[t.id];
    assert.ok(m >= DIFF.lateGrowth.min && m <= DIFF.lateGrowth.max, `${t.id}: +${m}`);
  }
  for (const t of LEAGUES.nba.teams) C.mods[t.id] = DIFF.lateGrowth.cap;
  sea(C).off = null; offseason(C);
  for (const t of LEAGUES.nba.teams) assert.equal(C.mods[t.id], DIFF.lateGrowth.cap, 'no pasa del tope');
});

test('en las ligas de abajo los fichajes siguen como antes (como mucho ±5)', () => {
  const C = endedSeason('2feb', false);
  for (const t of LEAGUES['2feb'].teams) C.mods[t.id] = 5;
  offseason(C);
  for (const t of LEAGUES['2feb'].teams) assert.ok(C.mods[t.id] <= 5, `${t.id}: ${C.mods[t.id]}`);
});
