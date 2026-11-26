// v2 · entrega 2: los movimientos con requisito se compran con estrellas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, migrate, unlocked, buyable, reqMet, toggleEquip, applyXP, ownAtk } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';
import { buyMove, wallet } from '../src/core/shop.js';
import { ATK, findAtk } from '../src/data/attacks.js';
import { moveCost } from '../src/data/moves.js';

/** Carrera con n estrellas ganadas en una temporada anterior. */
function rich(n, pos = 'Base') {
  const C = newCareer('X', 7, pos); newSeason(C);
  C.hist.push({ n: 0, lg: '3ª FEB', pos: 3, champ: 'tgn', ppg: 10, stars: n });
  return C;
}

test('precios: base y pívot según el nivel del árbol (v4); las demás, por tramos de requisito', () => {
  assert.equal(moveCost(findAtk('cross')), 6, 'nivel 1');
  assert.equal(moveCost(findAtk('sb3')), 9, 'nivel 2');
  assert.equal(moveCost(findAtk('nolook')), 9, 'nivel 2 (antes ★12 por Pase 72)');
  assert.equal(moveCost(findAtk('pen')), 0, 'los iniciales no se compran');
  assert.equal(moveCost(findAtk('deep')), 9, 'escolta, sin árbol: por tramos (Tiro 66 → ★9)');
  const total = pos => ATK.filter(a => a.pos === pos && a.req).reduce((n, a) => n + moveCost(a), 0);
  assert.equal(total('Base'), 45, 'niveles 1–2: 3 × ★6 + 3 × ★9');
  assert.equal(total('Pívot'), 45);
});

test('llegar al requisito lo deja disponible, pero no se puede usar sin comprarlo', () => {
  const C = rich(20), cross = findAtk('cross');
  assert.equal(buyable(C, cross), false, 'Finalización 48 < 52: bloqueado');
  C.attr.fin = 52;
  assert.ok(reqMet(C, cross) && buyable(C, cross) && !unlocked(C, cross));
  assert.match(toggleEquip(C, 'cross'), /bloqueado/, 'no se puede equipar sin comprar');
});

test('comprar: baja el monedero y ya se puede equipar', () => {
  const C = rich(20); C.attr.fin = 52;
  assert.equal(buyMove(C, 'cross'), '');
  assert.equal(wallet(C), 14);
  assert.ok(unlocked(C, findAtk('cross')));
  toggleEquip(C, C.eq[0]);
  assert.equal(toggleEquip(C, 'cross'), '');
  assert.ok(C.eq.includes('cross'));
});

test('comprar falla sin requisito, sin estrellas, si ya lo tienes o si es de otra posición', () => {
  const C = rich(5);
  assert.match(buyMove(C, 'cross'), /Finalización 52/);
  C.attr.fin = 52;
  assert.match(buyMove(C, 'cross'), /★6/, 'solo tiene ★5');
  assert.equal(wallet(C), 5, 'no se cobra nada si falla');
  C.hist[0].stars = 20;
  assert.equal(buyMove(C, 'cross'), '');
  assert.match(buyMove(C, 'cross'), /Ya tienes/);
  assert.match(buyMove(C, 'spin'), /posición/, 'el reverso es del pívot');
  assert.match(buyMove(C, 'pen'), /posición/, 'los iniciales no se compran');
});

test('migración: una carrera anterior conserva gratis lo que ya tenía por nivel', () => {
  const C = rich(0, 'Pívot'); C.attr.fin = 62; C.attr.tiro = 44;
  delete C.moves;
  migrate(C);
  assert.ok(unlocked(C, findAtk('spin')), 'Reverso (Finalización 62): regalado');
  assert.ok(!unlocked(C, findAtk('face')), 'Cara al aro (Tiro 52): no llegaba, no se regala');
  assert.equal(wallet(C), 0, 'no se cobra nada');
  const again = C.moves?.owned.length; migrate(C);
  assert.equal(C.moves?.owned.length, again, 'migrar dos veces no cambia nada');
});

test('al subir de nivel se avisa de los movimientos que pasan a estar disponibles', () => {
  const C = rich(0); C.attr.fin = 51; C.xp.fin = 9;
  const { newU } = applyXP(C, { tiro: 0, pase: 0, fin: 1, fis: 0, def: 0 });
  assert.deepEqual(newU.map(a => a.id), ['cross']);
  assert.ok(newU.every(a => ownAtk(C, a)));
});
