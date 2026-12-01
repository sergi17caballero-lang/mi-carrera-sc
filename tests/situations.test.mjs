// v9 · Situaciones de ataque y usos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';
import * as M from '../src/core/match.js';
import { keep, liveOf, thaw } from '../src/core/live.js';
import { ATK, findAtk } from '../src/data/attacks.js';
import { POS } from '../src/data/positions.js';
import { TREE } from '../src/data/tree.js';
import { SITS, SIT_ODDS } from '../src/data/situations.js';
import { setSeed } from '../src/core/rng.js';

const start = (pos = 'Base') => { const C = newCareer('X', 7, /** @type {any} */ (pos)); newSeason(C); const S = M.newMatch(C, 'tgn', true); M.startQuarter(S, C); M.choosePlan(S, 'ind'); return { C, S }; };

test('el tipo de cada movimiento: pase, dentro, fuera o neutro', () => {
  assert.equal(M.kindOf(findAtk('pnr')), 'pass'); assert.equal(M.kindOf(findAtk('nolook')), 'pass');
  assert.equal(M.kindOf(findAtk('pen')), 'in'); assert.equal(M.kindOf(findAtk('t3')), 'out');
  assert.equal(M.kindOf(findAtk('iso')), null); assert.equal(M.kindOf(findAtk('bas')), null);
});

test('las probabilidades de cada defensa suman 1', () => {
  for (const o of Object.values(SIT_ODDS)) assert.ok(Math.abs(Object.values(o).reduce((a, b) => a + b, 0) - 1) < 1e-9);
});

test('la situación cambia el % justo lo que dice, salvo los límites, y no toca el tiro básico', () => {
  const { C, S } = start();
  for (const a of S.atks) {
    S.sit = 'norm'; const p0 = M.myProb(S, C, a);
    for (const k of /** @type {const} */ (['pint', 'salt', 'dobl'])) {
      S.sit = k; const p = M.myProb(S, C, a);
      assert.ok(p >= 8 && p <= 88);
      if (p > 8 && p < 88) assert.ok(Math.abs(p - p0 - M.sitB(S, a)) <= 1, `${a.name} ${k}`);
    }
  }
  S.sit = 'pint'; assert.equal(M.sitB(S, findAtk('bas')), 0); assert.equal(M.sitB(S, findAtk('pen')), SITS.pint.in);
});

test('cada posesión tuya tiene situación, y salen según la defensa del rival', () => {
  const { S } = start(); setSeed(1);
  for (const rp of /** @type {const} */ (['ind', 'zona', 'pres'])) {
    S.rp = rp; /** @type {Record<string, number>} */ const n = {};
    for (let i = 0; i < 8000; i++) { M.rollSit(S); n[/** @type {string} */ (S.sit)] = (n[/** @type {string} */ (S.sit)] || 0) + 1; }
    for (const [k, v] of Object.entries(SIT_ODDS[rp])) assert.ok(Math.abs(n[k] / 8000 - v) < .025, `${rp} ${k}: ${n[k] / 8000}`);
  }
  setSeed();
});

test('sin ningún movimiento de pase no te doblan', () => {
  const { S } = start('Escolta');
  S.rp = 'pres';
  for (let i = 0; i < 500; i++) { M.rollSit(S); assert.notEqual(S.sit, 'dobl'); }
});

test('se guarda con el partido: recargar no la cambia; un partido a medias antiguo sigue con defensa normal', () => {
  const { C, S } = start();
  S.sit = 'salt'; keep(S, C);
  const L = /** @type {any} */ (liveOf(C)); assert.equal(thaw(L).sit, 'salt');
  delete L.S.sit; const O = thaw(L);
  assert.equal(M.sitB(O, findAtk('t3')), 0);
  M.shoot(O, C, findAtk('bas')); M.rivalTurn(O, C);
  assert.ok(O.sit, 'la siguiente posesión ya tiene situación');
});

test('usos: 5, 4 o 3, y con cualquier plan hay al menos 12, más que los ataques de un partido normal', () => {
  for (const a of ATK) if (a.id !== 'bas') assert.ok([3, 4, 5].includes(a.usos), a.name);
  for (const p of Object.keys(POS)) {
    const ids = [...POS[p].eq, ...(TREE[/** @type {'Base'} */ (p)] || []).flatMap(f => f.moves)].map(id => findAtk(/** @type {string} */ (id)).usos).sort((a, b) => a - b);
    assert.ok(ids.slice(0, 4).reduce((a, b) => a + b, 0) >= 12, p);
  }
});
