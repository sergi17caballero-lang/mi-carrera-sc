// v8 · Edad: cuándo se baja, cuánto, cuidarse con puntos libres y carreras antiguas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, migrate, capOf, spendPoint, applyXP, unlocked, buyable } from '../src/core/career.js';
import { newSeason, offseason, nextSeason, sea, recordMine } from '../src/core/season.js';
import { ageOf, agePreview, cared, declinesNext, toggleCare } from '../src/core/age.js';
import { exportCode, parseCode } from '../src/core/backup.js';
import { findAtk } from '../src/data/attacks.js';
import { LEAGUES } from '../src/data/teams.js';
import { ATTR_KEYS } from '../src/data/positions.js';
import { AGE } from '../src/data/age.js';

/** Pretemporada de un jugador que acaba de jugar con esa edad en esa liga. champ: campeón (asciende). */
function summer(age, lg = 'nba', { attr = 99, free = 0, champ = false, pos = 'Base' } = {}) {
  const C = newCareer('X', 7, /** @type {any} */ (pos)); C.lg = lg; newSeason(C);
  const s = sea(C), ids = LEAGUES[lg].teams.map(t => t.id);
  s.n = age - AGE.start + 1;
  for (const k of ATTR_KEYS) C.attr[k] = attr;
  s.res = s.sched.flat().map(([h, a]) => ({ h, a, hp: h === 'sese' ? 90 : 70, ap: a === 'sese' ? 90 : 70 }));
  s.j = s.sched.length; s.phase = 'end';
  s.po = { semis: [], sres: [], final: null, fres: null, champ: champ ? 'sese' : ids[0] };
  offseason(C); C.free = free;
  return C;
}

test('empieza con 20 años y cada temporada es uno más', () => {
  const C = newCareer('X', 7); newSeason(C);
  assert.equal(ageOf(C), 20);
  newSeason(C); assert.equal(ageOf(C), 21);
});

test('antes de los 32 no baja nada ni se puede cuidar', () => {
  const C = summer(30, 'nba', { free: 50 });
  assert.equal(declinesNext(C), false);
  assert.notEqual(toggleCare(C, 'fis'), '');
  nextSeason(C);
  assert.equal(ageOf(C), 31);
  for (const k of ATTR_KEYS) assert.equal(C.attr[k], 99);
  assert.equal(C.tops, undefined);
});

test('al cumplir 32 baja cada atributo lo suyo, y otra vez cada verano', () => {
  const C = summer(31);
  nextSeason(C);
  assert.equal(ageOf(C), 32);
  for (const k of ATTR_KEYS) { assert.equal(C.attr[k], 99 - AGE.drop[k]); assert.equal(capOf(C, k), 99 - AGE.drop[k]); }
  nextSeason(C);
  for (const k of ATTR_KEYS) assert.equal(C.attr[k], 99 - 2 * AGE.drop[k]);
});

test('un atributo por debajo del techo nuevo no baja y se puede seguir entrenando', () => {
  const C = summer(31, 'nba', { free: 60 }); C.attr.fis = 70;
  assert.equal(agePreview(C).find(p => p.k === 'fis')?.drops, false);
  assert.notEqual(toggleCare(C, 'fis'), '', 'no se puede cuidar lo que no baja');
  nextSeason(C);
  assert.equal(C.attr.fis, 70);
  for (let i = 0; i < 60; i++) spendPoint(C, 'fis');
  assert.equal(C.attr.fis, 96, 'hasta su techo de veterano');
});

test('ni los puntos libres ni la experiencia pasan del techo de veterano', () => {
  const C = summer(31); nextSeason(C); C.free = 10;
  assert.equal(spendPoint(C, 'fis'), false);
  applyXP(C, { tiro: 200, pase: 200, fin: 200, fis: 200, def: 200 });
  for (const k of ATTR_KEYS) assert.equal(C.attr[k], C.tops?.[k]);
});

test('la vista previa coincide con lo que pasa, también con ascenso', () => {
  for (const [lg, attr, champ] of /** @type {const} */ ([['nba', 99, false], ['euro', 95, true], ['acb', 88, false]])) {
    const C = summer(31, lg, { attr, champ }), P = agePreview(C);
    nextSeason(C);
    for (const p of P) { assert.equal(C.attr[p.k], p.next); assert.equal(capOf(C, p.k), p.top); }
  }
  const C = summer(31, 'euro', { attr: 95, champ: true });
  nextSeason(C);
  assert.equal(C.lg, 'nba'); assert.equal(C.tops?.fis, 96, 'cuenta el techo de la liga a la que asciendes'); assert.equal(C.attr.fis, 95);
});

test('cambiar de liga después de los 32 no cambia el techo', () => {
  const C = summer(31); nextSeason(C); const t = { ...C.tops };
  C.lg = 'acb';
  for (const k of ATTR_KEYS) assert.equal(capOf(C, k), t[k]);
});

test('cuidarse: se paga, evita la bajada, se puede deshacer y no se repite', () => {
  const C = summer(31, 'nba', { free: AGE.care + 3 });
  assert.equal(toggleCare(C, 'fis'), ''); assert.equal(C.free, 3);
  assert.notEqual(toggleCare(C, 'def'), '', 'no llegan los puntos'); assert.equal(C.free, 3);
  assert.equal(toggleCare(C, 'fis'), ''); assert.equal(C.free, AGE.care + 3, 'los puntos vuelven');
  toggleCare(C, 'fis');
  const D = /** @type {any} */ (parseCode(exportCode(C))); // recargar con la elección hecha
  assert.deepEqual(cared(D), ['fis']); offseason(D); assert.equal(D.free, 3);
  nextSeason(D);
  assert.equal(D.attr.fis, 99); assert.equal(D.attr.def, 96); assert.equal(D.free, 3);
  assert.deepEqual(cared(D), []);
  nextSeason(D); assert.equal(D.attr.fis, 96, 'el verano siguiente baja si no se cuida');
});

test('no se puede cuidar más atributos que el máximo por verano', () => {
  const C = summer(31, 'nba', { free: 100 });
  const ok = ATTR_KEYS.filter(k => toggleCare(C, k) === '').length;
  assert.equal(ok, Math.min(AGE.careMax, ATTR_KEYS.length)); assert.equal(C.free, 100 - ok * AGE.care);
});

test('los movimientos comprados se conservan; comprar sigue pidiendo el atributo', () => {
  const C = summer(31), a = findAtk('rdunk'), b = findAtk('spinb');
  C.moves = { owned: ['cross', 'euro', 'float', 'dpen', 'spinb'], uses: {} };
  C.attr.fin = 60;
  assert.equal(unlocked(C, b), true, 'lo tuyo no se pierde');
  assert.equal(unlocked(C, a), false); assert.equal(buyable(C, a), false, 'no llega al requisito');
});

test('carreras de antes de la v8: edad por temporadas, como mucho 30 hoy, y después cumplen años', () => {
  for (const [n, age] of [[1, 20], [8, 27], [11, 30], [15, 30], [40, 30]]) {
    const C = newCareer('X', 7); newSeason(C); sea(C).n = n; delete C.age0;
    assert.equal(ageOf(C), age, 'también sin abrirla, en la portada');
    migrate(C); assert.equal(ageOf(C), age);
    sea(C).n++; migrate(C); assert.equal(ageOf(C), age + 1);
  }
});

test('un veterano puede jugar sus temporadas sin errores y nunca baja del suelo', () => {
  const C = summer(31);
  for (let i = 0; i < 30; i++) nextSeason(C);
  for (const k of ATTR_KEYS) assert.ok(C.attr[k] >= AGE.floor, `${k}: ${C.attr[k]}`);
  recordMine(C, 80, 70);
});
