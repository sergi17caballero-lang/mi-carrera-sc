// v4 · entrega 1: árbol por facetas. Cada nivel se abre al jugar en su liga y va en orden dentro de su faceta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, migrate, unlocked, buyable, treeBlock, treeLevel, toggleEquip, applyXP } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';
import { buyMove, wallet } from '../src/core/shop.js';
import { ATK, findAtk } from '../src/data/attacks.js';
import { TREE, treeSlot, LEVEL_LEAGUES } from '../src/data/tree.js';
import { LEAGUES } from '../src/data/teams.js';

/** Carrera con n estrellas ganadas y atributos altos (para que solo cuenten las reglas del árbol). */
function rich(n, pos = 'Base', lg = '3feb') {
  const C = newCareer('X', 7, pos); C.lg = lg; newSeason(C);
  C.hist.push({ n: 0, lg: LEAGUES[lg].name, pos: 3, champ: 'tgn', ppg: 10, stars: n });
  for (const k of /** @type {const} */(['tiro', 'pase', 'fin', 'fis', 'def'])) C.attr[k] = 75;
  return C;
}

test('el árbol: 3 facetas × 6 niveles, y todos los movimientos de base y pívot con requisito están en él una sola vez', () => {
  assert.deepEqual(LEVEL_LEAGUES, Object.keys(LEAGUES), 'un nivel por liga, en orden');
  for (const pos of /** @type {const} */(['Base', 'Pívot'])) {
    const T = TREE[pos]; assert.ok(T);
    assert.equal(T.length, 3, pos);
    const ids = [];
    for (const f of T) {
      assert.equal(f.moves.length, 6, `${pos} · ${f.name}`);
      // Entregas 1–2: los niveles 1–4 son movimientos de verdad; la élite (5–6), aún por llegar.
      for (const m of f.moves.slice(0, 4)) assert.equal(typeof m, 'string', `${f.name}: niveles 1–4 sin huecos`);
      for (const m of f.moves) if (typeof m === 'string') {
        const a = findAtk(m);
        assert.equal(a.pos, pos, m); assert.ok(a.req, `${m}: los del árbol tienen requisito`);
        assert.ok(a.good && a.bad && a.good !== a.bad, `${m}: ventaja y debilidad`);
        // Nadie es más pequeño que un base ni más grande que un pívot: esos rasgos no se aplicarían nunca.
        const never = pos === 'Base' ? 'small' : 'big';
        assert.ok(a.good !== never && a.bad !== never, `${m}: rasgo que nunca se aplica`);
        ids.push(m);
      }
    }
    assert.equal(new Set(ids).size, ids.length, `${pos}: sin repetidos`);
    assert.deepEqual(ATK.filter(a => a.pos === pos && a.req).map(a => a.id).sort(), ids.sort(), `${pos}: todos en el árbol`);
    assert.ok(ATK.filter(a => a.pos === pos).every(a => !a.br), `${pos}: el árbol sustituye a las ramas`);
  }
});

test('los dos movimientos nuevos de la entrega 1 (aprobados por Sergi)', () => {
  const scr = findAtk('scr3'), tip = findAtk('tip');
  assert.deepEqual(treeSlot('Base', 'scr3'), { facet: 1, level: 1 }, 'Tiro tras bloqueo: Tiro, nivel 1');
  assert.deepEqual(treeSlot('Pívot', 'tip'), { facet: 1, level: 2 }, 'Palmeo: Aro y físico, nivel 2');
  assert.deepEqual([scr.pts, scr.p, scr.good, scr.bad, scr.req], [3, 36, 'big', 'fis', ['tiro', 60]]);
  assert.deepEqual([tip.pts, tip.p, tip.good, tip.bad, tip.req], [2, 56, 'small', 'fis', ['fis', 66]]);
  assert.ok(tip.p < findAtk('dunk').p, 'el Palmeo es más flojo que el Mate');
});

test('un nivel se abre al jugar en su liga (o en una superior) y lo abierto se queda si desciendes', () => {
  const C = rich(50);
  assert.equal(treeLevel(C), 1);
  assert.equal(treeBlock(C, findAtk('euro')), 'league', 'en 3ª FEB el nivel 2 está cerrado');
  assert.match(buyMove(C, 'euro'), /Se abre en 2ª FEB/);
  C.lg = '2feb';
  assert.equal(treeLevel(C), 2);
  C.lg = '3feb'; C.hist.push({ n: 1, lg: '2ª FEB', pos: 9, champ: 'ben', ppg: 8, stars: 0 });
  assert.equal(treeLevel(C), 2, 'has jugado en 2ª FEB: el nivel 2 sigue abierto');
});

test('dentro de una faceta se va en orden: sin el nivel 1 no se compra el 2', () => {
  const C = rich(50, 'Base', '2feb');
  assert.equal(treeBlock(C, findAtk('euro')), 'prev');
  assert.ok(!buyable(C, findAtk('euro')));
  assert.match(buyMove(C, 'euro'), /Antes necesitas «Parar y cruzar pierna»/);
  assert.equal(wallet(C), 50, 'no se cobra nada si falla');
  assert.equal(buyMove(C, 'cross'), '');
  assert.ok(buyable(C, findAtk('euro')));
  assert.equal(buyMove(C, 'euro'), '');
  assert.equal(wallet(C), 50 - 6 - 9);
  toggleEquip(C, C.eq[0]);
  assert.equal(toggleEquip(C, 'euro'), '', 'lo comprado se equipa como siempre');
});

test('el atributo sigue haciendo falta y se avisa cuando lo alcanzas', () => {
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  C.attr.tiro = 59; C.xp.tiro = 9;
  assert.match(buyMove(C, 'scr3'), /Tiro 60/);
  const { newU } = applyXP(C, { tiro: 1, pase: 0, fin: 0, fis: 0, def: 0 });
  assert.deepEqual(newU.map(a => a.id), ['scr3']);
  C.attr.tiro = 70;
  const { newU: none } = applyXP(C, { tiro: 0, pase: 0, fin: 0, fis: 0, def: 0 });
  assert.deepEqual(none, [], 'el Step-back (nivel 2) no avisa: aún estás en 3ª FEB');
});

test('migración: una carrera de la v3 conserva todo lo que tenía, aunque le falte el nivel anterior', () => {
  const C = rich(0, 'Base', '2feb');
  /** @type {any} */(C).moves = { owned: ['euro', 'pnrl'], uses: { euro: 20 } };
  migrate(C);
  assert.ok(unlocked(C, findAtk('euro')), 'el Eurostep sin Parar y cruzar pierna se queda');
  assert.ok(unlocked(C, findAtk('pnrl')));
  assert.equal(treeBlock(C, findAtk('nolook')), '', 'tiene el nivel 1 de Dirección: el 2 está abierto');
});

test('entrega 2: precios de los niveles 3–4 y total del árbol hasta ACB', async () => {
  const { moveCost } = await import('../src/data/moves.js');
  assert.equal(moveCost(findAtk('float')), 12, 'nivel 3');
  assert.equal(moveCost(findAtk('hpc')), 15, 'nivel 4');
  for (const pos of /** @type {const} */(['Base', 'Pívot'])) {
    const total = ATK.filter(a => a.pos === pos && a.req).reduce((n, a) => n + moveCost(a), 0);
    assert.equal(total, 3 * (6 + 9 + 12 + 15), pos);
  }
});

test('entrega 2: los niveles 3 y 4 se abren en 1ª FEB y en ACB', () => {
  const C = rich(100, 'Pívot', '1feb');
  C.attr.fin = 80;
  for (const id of ['spin', 'power']) assert.equal(buyMove(C, id), '', id);
  assert.equal(buyMove(C, 'turn'), '', 'Gancho a la media vuelta: nivel 3 en 1ª FEB');
  C.attr.fin = 86;
  assert.match(buyMove(C, 'dream'), /Se abre en ACB/);
  C.lg = 'acb';
  assert.equal(buyMove(C, 'dream'), '');
});
