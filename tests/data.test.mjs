// Coherencia de los datos: si alguien edita mal un equipo o un ataque, falla aquí.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ATK } from '../src/data/attacks.js';
import { POS, SIZE, ATTR_KEYS } from '../src/data/positions.js';
import { LEAGUES, ALL_TEAMS } from '../src/data/teams.js';

test('ids de equipos y ataques únicos', () => {
  assert.equal(new Set(ALL_TEAMS.map(t => t.id)).size, ALL_TEAMS.length);
  assert.equal(new Set(ATK.map(a => a.id)).size, ATK.length);
});

test('cada liga tiene 5 rivales y la escalera está bien enlazada', () => {
  for (const [id, L] of Object.entries(LEAGUES)) {
    assert.equal(L.teams.length, 5, id);
    if (L.next) assert.equal(LEAGUES[L.next].prev, id);
  }
});

test('equipos con valores válidos', () => {
  for (const t of ALL_TEAMS) {
    for (const k of ATTR_KEYS) assert.ok(t[k] >= 20 && t[k] <= 99, `${t.id}.${k}`);
    const s = t.plan.ind + t.plan.zona + t.plan.pres;
    assert.ok(Math.abs(s - 1) < 1e-9, `${t.id}: el plan suma ${s}`);
    assert.ok(t.star.pos in SIZE, `${t.id}: posición ${t.star.pos}`);
    assert.ok(t.ritmo >= 1 && t.ritmo <= 5, t.id);
  }
});

test('ataques coherentes con posiciones y ramas', () => {
  for (const [p, P] of Object.entries(POS)) {
    assert.equal(P.eq.length, 4, p);
    for (const id of P.eq) { const a = ATK.find(x => x.id === id); assert.ok(a, id); assert.equal(a.pos, p); assert.ok(!a.req, `${id} inicial no debe estar bloqueado`); }
    const branches = P.br.map(b => b[0]);
    for (const a of ATK.filter(x => x.pos === p && x.br)) assert.ok(branches.includes(a.br), `${a.id}: rama ${a.br}`);
  }
  for (const a of ATK) {
    if (a.req) assert.ok(ATTR_KEYS.includes(a.req[0]), a.id);
    if (a.mm) assert.ok(ATK.some(x => x.id === a.mm), `${a.id}: familia ${a.mm}`);
  }
});

test('las posiciones de la v1 existen y la de por defecto está entre ellas', async () => {
  const { FEATURES } = await import('../src/data/features.js');
  const { POS } = await import('../src/data/positions.js');
  assert.ok(FEATURES.positions.length > 0);
  for (const p of FEATURES.positions) assert.ok(POS[p], `posición ${p}`);
  assert.ok(FEATURES.positions.includes('Base'), 'la carrera nueva empieza en Base');
});
