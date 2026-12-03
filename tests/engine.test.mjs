// Motor: partidos repetibles con semilla, temporadas completas y equilibrio por posición.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setSeed } from '../src/core/rng.js';
import { newCareer, spendPoint, capOf } from '../src/core/career.js';
import { newSeason, fixture, simRest, offseason, nextSeason, table, sea } from '../src/core/season.js';
import { newMatch, autoplay, finishMatch, myProb, startQuarter } from '../src/core/match.js';
/** Empieza el primer cuarto sin jugar nada. @param {any} S @param {any} C */
const startQuarterOnly = (S, C) => { startQuarter(S, C); S.rp = 'ind'; };
import { POS, ATTR_KEYS } from '../src/data/positions.js';
import { balance } from '../tools/balance.mjs';
import { runCareerLog } from '../tools/career.mjs';

const POSITIONS = /** @type {const} */ (['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot']);

test('misma semilla, mismo partido', () => {
  const run = () => { setSeed(42); const C = newCareer('X', 7, 'Base'); newSeason(C); const S = autoplay(newMatch(C, 'tgn', true), C); return [S.y, S.r, S.log.join('|')]; };
  assert.deepEqual(run(), run());
  setSeed();
});

test('un partido termina sin empate y con marcador realista', () => {
  setSeed(1);
  for (const p of POSITIONS) {
    const C = newCareer('X', 7, p); newSeason(C);
    const S = autoplay(newMatch(C, 'mat', false), C);
    assert.ok(S.over && S.y !== S.r, p);
    assert.ok(S.y > 35 && S.y < 120 && S.r > 35 && S.r < 120, `${p}: ${S.y}-${S.r}`);
  }
  setSeed();
});

test('tres temporadas completas por posición sin errores', () => {
  setSeed(7);
  for (const p of POSITIONS) {
    const C = newCareer('X', 7, p); newSeason(C);
    for (let s = 0; s < 3; s++) {
      for (let g = 0; g < 20 && sea(C).phase !== 'end'; g++) {
        const f = fixture(C);
        if (!f) { simRest(C); break; }
        const S = autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C);
        finishMatch(S, C);
        for (const k of ATTR_KEYS) while (C.free > 0 && spendPoint(C, k));
      }
      assert.equal(sea(C).phase, 'end', `${p} T${s + 1}`);
      const t = table(C);
      assert.equal(t.reduce((n, x) => n + x.pj, 0), 60, 'cada equipo juega 10 jornadas');
      offseason(C);
      for (const k of ATTR_KEYS) assert.ok(C.attr[k] <= Math.max(capOf(C), POS[p].attr[k]), `${p}.${k} supera el techo`);
      nextSeason(C);
    }
    assert.equal(C.hist.length, 3);
  }
  setSeed();
});

test('equilibrio: una posición recién creada gana entre el 50 y el 75 % en 3ª FEB, y las que se pueden elegir no se alejan más de 10 puntos', async () => {
  const { FEATURES } = await import('../src/data/features.js');
  setSeed(123);
  const wins = POSITIONS.map(p => balance(p, 80).win); // 800 partidos por posición (con 400, el azar movía la diferencia ±4 puntos)
  for (const [i, w] of wins.entries()) assert.ok(w >= 50 && w <= 75, `${POSITIONS[i]}: ${w} %`);
  // Solo las posiciones que se pueden elegir; las ocultas se reequilibran cuando se vuelvan a activar (IDEAS.md).
  const v1 = wins.filter((_, i) => FEATURES.positions.includes(POSITIONS[i]));
  assert.ok(Math.max(...v1) - Math.min(...v1) <= 10, `diferencia ${FEATURES.positions.join(' / ')}: ${v1.join(' / ')}`);
  setSeed();
});

test('ritmo: de media se asciende en 1–2 temporadas (objetivo de diseño)', () => {
  setSeed(2026);
  let seasons = 0, titles = 0;
  for (const p of POSITIONS) for (let i = 0; i < 12; i++) {
    const log = runCareerLog(p, 10);
    const k = log.findIndex(s => s.lg === 'nba'), upTo = k < 0 ? log.length : k;
    seasons += upTo; titles += log.slice(0, upTo).filter(s => s.champ).length;
  }
  const per = seasons / titles;
  assert.ok(per >= 1.2 && per <= 2.1, `${per.toFixed(2)} temporadas por ascenso`);
  setSeed();
});

// v7: el papel de cada posición se nota en el partido, no solo en los números de salida.
test('v7: perfiles, media por posición y especialización', async () => {
  const { roleOf, ovr, pav, startAttrs } = await import('../src/core/career.js');
  const { TREE } = await import('../src/data/tree.js');
  const C = newCareer('X', 7, 'Escolta', 'tir');
  assert.equal(C.attr.tiro, POS.Escolta.attr.tiro + 4); assert.equal(C.attr.def, POS.Escolta.attr.def - 4);
  assert.deepEqual(startAttrs('Pívot', 'nada'), POS['Pívot'].attr, 'un perfil desconocido no cambia nada');
  const B = newCareer('X', 7, 'Base');
  B.attr = { tiro: 50, pase: 90, fin: 50, fis: 50, def: 50 };
  assert.ok(ovr(B) > pav(B), 'al base le pesa más el Pase');
  assert.equal(roleOf(C).sigCut, 6);
  const def = TREE.Escolta?.[2]; assert.ok(def);
  C.moves = { owned: [String(def.moves[4])], uses: {} };
  assert.equal(roleOf(C).sigCut, 12, 'especializado en Defensa: otro −6 % a la firma');
  assert.equal(roleOf(C).steal, 4);
});

test('v7: el papel cambia el partido (rebotes del pívot, asistencias del base, racha del escolta)', () => {
  setSeed(77);
  const reb = /** @param {any} p */ p => { let r = 0; for (let i = 0; i < 60; i++) { const C = newCareer('X', 7, p); newSeason(C); const S = newMatch(C, 'tgn', i % 2 === 0); autoplay(S, C); r += S.st.reb; } return r / 60; };
  assert.ok(reb('Pívot') > reb('Ala-pívot') && reb('Ala-pívot') > reb('Base') * 1.5, 'los grandes rebotean más, y el pívot el que más');
  const C = newCareer('X', 7, 'Escolta'); newSeason(C);
  const S = newMatch(C, 'tgn', true); startQuarterOnly(S, C);
  const a = S.atks[0];
  const p0 = myProb(S, C, a); S.hot = 2; const p2 = myProb(S, C, a);
  assert.equal(p2 - p0, 8, 'escolta: +4 % por canasta seguida');
  setSeed();
});
