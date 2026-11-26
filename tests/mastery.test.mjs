// v2 · entrega 3: maestría. Usar un movimiento en partidos jugados sube su acierto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setSeed } from '../src/core/rng.js';
import { newCareer, migrate, masteryOf, masteryB } from '../src/core/career.js';
import { newSeason, simMine } from '../src/core/season.js';
import { newMatch, myProb, autoplay, finishMatch } from '../src/core/match.js';
import { keep, liveOf, thaw } from '../src/core/live.js';
import { findAtk } from '../src/data/attacks.js';
import { MASTERY, masteryLevel } from '../src/data/moves.js';

test('niveles: 15, 40 y 80 usos dan +2, +4 y +6 %', () => {
  assert.deepEqual([0, 14, 15, 39, 40, 79, 80, 500].map(masteryLevel), [0, 0, 1, 1, 2, 2, 3, 3]);
  const C = newCareer('X', 7, 'Pívot'); newSeason(C);
  const post = findAtk('post');
  for (const [n, b] of [[0, 0], [15, 2], [40, 4], [80, 6]]) {
    /** @type {any} */ (C.moves).uses.post = n;
    assert.equal(masteryB(C, post), b, `${n} usos`);
  }
});

test('la maestría sube el acierto que ves en el botón', () => {
  const C = newCareer('X', 7, 'Pívot'); newSeason(C);
  const S = newMatch(C, 'tgn', true), post = findAtk('post');
  const before = myProb(S, C, post);
  /** @type {any} */ (C.moves).uses.post = 80;
  assert.equal(myProb(S, C, post) - before, MASTERY.bonus[2]);
});

test('un partido jugado suma usos y avisa al subir de nivel; uno simulado no suma', () => {
  setSeed(11);
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  /** @type {any} */ (C.moves).uses.t3 = 14; // a un uso de Aprendiz
  const S = newMatch(C, 'tgn', true); autoplay(S, C);
  const used = S.used?.t3 || 0;
  const res = finishMatch(S, C);
  assert.ok(used > 0, 'el bot usa el triple');
  assert.equal(C.moves?.uses?.t3, 14 + used);
  assert.ok(res.mastery.some(m => m.a.id === 't3' && m.lvl >= 1), 'avisa de que sube a Aprendiz');
  const total = JSON.stringify(C.moves?.uses);
  simMine(C);
  assert.equal(JSON.stringify(C.moves?.uses), total, 'simular no cuenta para la maestría');
  setSeed();
});

test('el tiro básico no tiene maestría', () => {
  setSeed(12);
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  const S = newMatch(C, 'tgn', true); autoplay(S, C); finishMatch(S, C);
  assert.equal(C.moves?.uses?.bas, undefined);
  setSeed();
});

test('el partido a medias conserva los usos del partido y las carreras antiguas empiezan sin maestría', () => {
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  const S = newMatch(C, 'tgn', true); S.used = { t3: 3 };
  keep(S, C);
  assert.deepEqual(thaw(/** @type {any} */(liveOf(JSON.parse(JSON.stringify(C))))).used, { t3: 3 });
  const old = newCareer('Y', 5, 'Base'); delete old.moves; migrate(old);
  assert.deepEqual(old.moves?.uses, {});
  assert.equal(masteryOf(old, 't3'), 0);
});
