// Tienda de estrellas: saldo, precios, topes y efectos en el partido.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setSeed } from '../src/core/rng.js';
import { newCareer, applyXP } from '../src/core/career.js';
import { newSeason, offseason, nextSeason, simRest, myGames } from '../src/core/season.js';
import { newMatch, myProb, maxUses } from '../src/core/match.js';
import * as SH from '../src/core/shop.js';
import { findAtk } from '../src/data/attacks.js';

/** Carrera con n estrellas ganadas en una temporada anterior. */
function rich(n, pos = 'Base') {
  const C = newCareer('X', 7, pos); newSeason(C);
  C.hist.push({ n: 0, lg: '3ª FEB', pos: 3, champ: 'tgn', ppg: 10, stars: n });
  return C;
}

test('el saldo suma temporadas anteriores y la actual, sin contar dos veces en pretemporada', () => {
  setSeed(5);
  const C = rich(10);
  myGames(C).push({ key: 'J1', opp: 'tgn', home: true, y: 90, r: 70, stars: 3, sim: false });
  assert.equal(SH.wallet(C), 13);
  simRest(C); offseason(C); // la temporada ya está en el historial y todavía es la actual
  assert.equal(SH.earned(C), 13, 'no la cuenta dos veces');
  nextSeason(C); assert.equal(SH.earned(C), 13);
  setSeed();
});

test('no se puede gastar más de lo que tienes', () => {
  const C = rich(4);
  assert.ok(SH.buyBoost(C, 'video'));
  assert.equal(SH.wallet(C), 0);
  assert.equal(SH.buyBoost(C, 'iso'), false);
  assert.equal(SH.buyPerm(C, 'point'), false);
});

test('precios crecientes y topes de las permanentes', () => {
  const C = rich(200);
  assert.ok(SH.buyPerm(C, 'point')); assert.ok(SH.buyPerm(C, 'point'));
  assert.equal(SH.shop(C).spent, 12 + 18); assert.equal(C.free, 2);
  assert.ok(SH.buyPerm(C, 'uses', 'pen')); assert.ok(SH.buyPerm(C, 'uses', 'pen'));
  assert.equal(SH.buyPerm(C, 'uses', 'pen'), false, 'máximo +2 por ataque');
  assert.equal(SH.usesFor(C, 'pen'), findAtk('pen').usos + 2);
  assert.ok(SH.buyPerm(C, 'tm')); assert.equal(SH.buyPerm(C, 'tm'), false);
  assert.equal(SH.buyPerm(C, 'uses', 'sb3'), false, 'no puedes mejorar un ataque bloqueado');
});

test('las mejoras de un partido se gastan, como mucho 2 y sin repetir', () => {
  const C = rich(20);
  SH.buyBoost(C, 'iso'); SH.buyBoost(C, 'iso'); SH.buyBoost(C, 'tmx'); SH.buyBoost(C, 'warm');
  const S = newMatch(C, 'tgn', true, ['iso', 'iso', 'tmx', 'warm']);
  assert.deepEqual(S.boosts, ['iso', 'tmx']);
  assert.equal(SH.shop(C).inv.iso, 1); assert.equal(SH.shop(C).inv.warm, 1);
  assert.equal(S.tm, 3);
  const S2 = newMatch(C, 'tgn', true, ['video']);
  assert.deepEqual(S2.boosts, [], 'no usa lo que no tienes');
});

test('efectos en el partido', () => {
  const C = rich(100); SH.buyPerm(C, 'tm'); SH.buyPerm(C, 'uses', 'pen');
  SH.buyBoost(C, 'warm'); SH.buyBoost(C, 'talk');
  const pen = findAtk('pen');
  const base = newMatch(C, 'mat', true);
  const S = newMatch(C, 'mat', true, ['warm', 'talk']);
  assert.equal(base.tm, 3, 'banquillo largo');
  assert.equal(maxUses(base, pen), pen.usos + 1, 'especialista');
  base.rp = S.rp = 'ind';
  assert.equal(myProb(S, C, pen) - myProb(base, C, pen), 5, 'calentamiento: +5 % en la 1ª parte');
  S.q = base.q = 4;
  assert.equal(myProb(S, C, pen) - myProb(base, C, pen), 6, 'charla: +6 % en el 4º cuarto');
});

test('el entrenador personal da +25 % de experiencia solo esta temporada', () => {
  const C = rich(50); SH.buyPerm(C, 'coach');
  applyXP(C, { tiro: 8, pase: 0, fin: 0, fis: 0, def: 0 });
  assert.equal(C.xp.tiro, 0); assert.equal(C.attr.tiro, 59, '8 × 1,25 = 10 → +1');
  simRest(C); offseason(C); nextSeason(C);
  assert.equal(SH.coachActive(C), false);
});
