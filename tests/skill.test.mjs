// Habilidad y emparejamientos: que ser especialista y el tamaño se noten en el acierto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';
import { newMatch, myProb, traitB, traitParts } from '../src/core/match.js';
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
  assert.equal(traitB(S, C, t3), DIFF.sizeW * 4, 'triple: +sizeW × 4');
  assert.equal(traitB(S, C, pen), -DIFF.sizeW * 4, 'penetración: −sizeW × 4');
});

test('un pívot contra otro pívot: sin ventaja de tamaño', () => {
  const { C, S } = vsPivot('Pívot');
  const parts = traitParts(C, S.T.star, findAtk('post'));
  assert.ok(!parts.some(x => x.t === 'tamaño'), 'sin ventaja ni debilidad de tamaño');
  assert.ok(parts.some(x => x.t === 'Físico' && x.v < 0), 'Loras es muy físico: el poste sufre');
});

test('un gran tirador acierta bastante más que un tirador normal', () => {
  const a = vsPivot('Base'), b = vsPivot('Base', 70), t3 = findAtk('t3');
  const diff = myProb(b.S, b.C, t3) - myProb(a.S, a.C, t3);
  assert.ok(Math.abs(diff - (70 - a.C.attr.tiro) * DIFF.attrW) <= 1, `diferencia ${diff} %`);
  assert.ok(diff >= 8, 'de Tiro 58 a 70 se tiene que notar (≥ 8 %)');
});

test('cada movimiento de base y pívot tiene una ventaja y una debilidad distintas', async () => {
  const { ATK } = await import('../src/data/attacks.js');
  for (const a of ATK.filter(x => x.pos === 'Base' || x.pos === 'Pívot')) {
    assert.ok(a.good && a.bad, `${a.name}: falta ventaja o debilidad`);
    assert.notEqual(a.good, a.bad, a.name);
  }
});

test('parar y cruzar pierna: bien contra mucha Defensa, mal contra mucho Físico; el reverso al revés', async () => {
  const { starMean } = await import('../src/core/career.js');
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  // «Mucho» es respecto a la media de las estrellas de tu liga (v4, entrega 2).
  const f0 = starMean(C, 'fis'), d0 = starMean(C, 'def');
  const fisico = /** @type {any} */({ pos: 'Base', fis: f0 + 20, def: d0 }), defensor = /** @type {any} */({ pos: 'Base', fis: f0, def: d0 + 20 });
  const cross = findAtk('cross'), spin = findAtk('spin');
  const sum = (star, a) => traitParts(C, star, a).reduce((n, x) => n + x.v, 0);
  assert.equal(sum(fisico, cross), -DIFF.traitCap);
  assert.equal(sum(defensor, cross), DIFF.traitCap);
  assert.equal(sum(fisico, spin), DIFF.traitCap);
  assert.equal(sum(defensor, spin), -DIFF.traitCap);
});

test('las estrellas de 3ª FEB tienen físico y un rival sin dato usa el del equipo', async () => {
  const { teamEff } = await import('../src/core/career.js');
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  for (const id of ['tgn', 'mat', 'inc', 'mol', 'esp']) assert.ok(typeof teamEff(C, id).star.fis === 'number', id);
});

test('v3: las estrellas de 2ª FEB tienen perfiles propios y distintos', async () => {
  const { TEAMS2FEB } = await import('../src/data/teams.js');
  for (const t of TEAMS2FEB) assert.ok(typeof t.star.fis === 'number', `${t.star.name} tiene Físico propio`);
  const star = id => /** @type {any} */ (TEAMS2FEB.find(t => t.id === id)).star;
  assert.ok(star('sab').fis > star('hue').fis && star('sab').def > star('hue').def, 'Kai Johnson es más duro que Zion Williams');
  assert.ok(star('ben').def > star('zar').def && star('zar').fis > star('ben').fis, 'Orrit defiende más; Medor es más físico');
});

test('«te lo esperan» va por familias: usar el poste penaliza también el reverso', async () => {
  const { shoot, readPen, familyName, startQuarter } = await import('../src/core/match.js');
  const C = newCareer('X', 7, 'Pívot'); C.attr.fin = 62; newSeason(C);
  const S = newMatch(C, 'tgn', true); startQuarter(S, C);
  shoot(S, C, findAtk('post'), 'pass');
  assert.ok(readPen(S, findAtk('spin')) > 0, 'el reverso también te lo esperan');
  assert.equal(readPen(S, findAtk('hook')), 0, 'el gancho no');
  assert.equal(familyName(findAtk('spin')), 'juego de poste');
  assert.equal(familyName(findAtk('dunk')), 'continuación');
});

test('v4 · entrega 2: en 1ª FEB y ACB la ventaja y la debilidad cambian según el rival', async () => {
  const { teamEff } = await import('../src/core/career.js');
  const { LEAGUES } = await import('../src/data/teams.js');
  const { ATK } = await import('../src/data/attacks.js');
  for (const lg of ['2feb', '1feb', 'acb']) for (const pos of /** @type {const} */(['Base', 'Pívot'])) {
    const C = newCareer('X', 7, pos); C.lg = lg;
    const stars = LEAGUES[lg].teams.map(t => teamEff(C, t.id).star);
    for (const t of LEAGUES[lg].teams) assert.equal(typeof t.star.fis, 'number', `${t.star.name}: Físico propio`);
    const ranges = ATK.filter(a => a.pos === pos).map(a => {
      const v = stars.map(s => traitParts(C, s, a).reduce((n, x) => n + x.v, 0));
      return Math.max(...v) - Math.min(...v);
    });
    const avg = ranges.reduce((n, x) => n + x, 0) / ranges.length;
    assert.ok(avg >= 5, `${lg} · ${pos}: de media, un movimiento cambia ${avg.toFixed(1)} puntos de un rival a otro`);
  }
});
