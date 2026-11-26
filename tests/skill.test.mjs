// Habilidad y emparejamientos: que ser especialista y el tamaño se noten en el acierto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';
import { newMatch, myProb, sizeB } from '../src/core/match.js';
import { findAtk } from '../src/data/attacks.js';
import { DIFF } from '../src/data/difficulty.js';

/** Partido de 3ª FEB contra Tarragona (estrella: Loras, pívot). */
function vsPivot(pos, tiro) {
  const C = newCareer('X', 7, pos); if (tiro) C.attr.tiro = tiro; newSeason(C);
  return { C, S: newMatch(C, 'tgn', true) };
}

test('un base contra un pívot: el triple gana y la penetración pierde por tamaño', () => {
  const { C, S } = vsPivot('Base');
  const t3 = findAtk('t3'), pen = findAtk('pen');
  assert.equal(sizeB(S, C, t3), DIFF.sizeW * 4, 'triple: +sizeW × 4');
  assert.equal(sizeB(S, C, pen), -DIFF.sizeW * 4, 'penetración: −sizeW × 4');
});

test('un pívot contra otro pívot: sin ventaja de tamaño', () => {
  const { C, S } = vsPivot('Pívot');
  assert.equal(sizeB(S, C, findAtk('post')), 0);
});

test('un gran tirador acierta bastante más que un tirador normal', () => {
  const a = vsPivot('Base'), b = vsPivot('Base', 70), t3 = findAtk('t3');
  const diff = myProb(b.S, b.C, t3) - myProb(a.S, a.C, t3);
  assert.ok(Math.abs(diff - (70 - a.C.attr.tiro) * DIFF.attrW) <= 1, `diferencia ${diff} %`);
  assert.ok(diff >= 8, 'de Tiro 58 a 70 se tiene que notar (≥ 8 %)');
});
