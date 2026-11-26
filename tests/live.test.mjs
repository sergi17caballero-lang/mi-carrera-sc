// Partido a medias: se guarda dentro de la carrera y se continúa igual que estaba.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setSeed } from '../src/core/rng.js';
import { newCareer } from '../src/core/career.js';
import { newSeason, fixture } from '../src/core/season.js';
import { newMatch, startQuarter, choosePlan, shoot, rivalTurn, autoPick, canAct, quarterDone, endQuarter, finishMatch } from '../src/core/match.js';
import { keep, liveOf, thaw, settle } from '../src/core/live.js';
import { exportCode, parseCode } from '../src/core/backup.js';

/** Carrera nueva y el partido que toca, ya empezado. */
function begin() {
  setSeed(7);
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  const f = /** @type {NonNullable<ReturnType<typeof fixture>>} */(fixture(C));
  const S = newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese');
  startQuarter(S, C); choosePlan(S, 'zona');
  return { C, S };
}
/** Juega n posesiones completas (tu tiro y el del rival). */
function playN(S, C, n) {
  for (let i = 0; i < n && !S.over; i++) {
    if (canAct(S)) { shoot(S, C, autoPick(S, C), 'pass'); rivalTurn(S, C); }
    if (quarterDone(S)) endQuarter(S, C);
  }
}
/** Pasa la carrera por JSON, como al guardar en el navegador. */
const viaJSON = C => JSON.parse(JSON.stringify(C));

test('congelar y descongelar conserva el partido (también los usos infinitos)', () => {
  const { C, S } = begin();
  playN(S, C, 3); S.tm = 1;
  keep(S, C);
  const C2 = viaJSON(C), L = liveOf(C2);
  assert.ok(L, 'hay partido guardado');
  const S2 = thaw(/** @type {NonNullable<typeof L>} */(L));
  for (const k of /** @type {const} */(['y', 'r', 'q', 'yLeft', 'rLeft', 'tm', 'plan', 'rp', 'firma']))
    assert.deepEqual(S2[k], S[k], k);
  assert.deepEqual(S2.heat, S.heat, 'memoria de «te lo esperan»');
  assert.equal(S2.usos.bas, Infinity, 'tiro básico infinito');
  assert.deepEqual(S2.atks.map(a => a.id), S.atks.map(a => a.id));
  assert.equal(S2.planSet, true);
});

test('cerrar durante la animación: al volver se resuelve el turno rival, no se repite tu tiro', () => {
  const { C, S } = begin();
  shoot(S, C, autoPick(S, C), 'pass');
  assert.equal(S.busy, true);
  keep(S, C);
  const yAfterShot = S.y, left = S.yLeft;
  const S2 = thaw(/** @type {any} */(liveOf(viaJSON(C))));
  settle(S2, C);
  assert.equal(S2.busy, false, 'turno rival resuelto');
  assert.ok(S2.y >= yAfterShot, 'tu tiro sigue contado');
  assert.ok(S2.yLeft === left || S2.q > S.q, 'no recuperas la posesión gastada');
});

test('un partido reanudado se puede acabar y al acabar se borra el guardado', () => {
  const { C, S } = begin();
  playN(S, C, 4); keep(S, C);
  const C2 = viaJSON(C), S2 = thaw(/** @type {any} */(liveOf(C2)));
  settle(S2, C2);
  for (let i = 0; i < 400 && !S2.over; i++) {
    if (canAct(S2)) { shoot(S2, C2, autoPick(S2, C2), 'pass'); rivalTurn(S2, C2); }
    else if (quarterDone(S2)) { if (endQuarter(S2, C2) === 'over') break; }
    else rivalTurn(S2, C2);
  }
  assert.ok(S2.over && S2.y !== S2.r, 'el partido termina con ganador');
  finishMatch(S2, C2);
  assert.equal(C2.live, null);
  assert.equal(liveOf(C2), null);
});

test('la copia de seguridad lleva el partido a medias', () => {
  const { C, S } = begin();
  playN(S, C, 2); keep(S, C);
  const back = parseCode(exportCode(C));
  assert.ok(back && liveOf(back), 'el partido sigue tras exportar e importar');
});

test('un guardado de otra jornada o mal formado se ignora', () => {
  const { C, S } = begin();
  keep(S, C);
  const bad1 = viaJSON(C); bad1.live.key = 'otro-partido';
  const bad2 = viaJSON(C); bad2.live.v = 99;
  const bad3 = viaJSON(C); bad3.live.atkIds = ['no-existe'];
  for (const c of [bad1, bad2, bad3]) assert.equal(liveOf(c), null);
});
