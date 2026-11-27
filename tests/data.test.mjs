// Coherencia de los datos: si alguien edita mal un equipo o un ataque, falla aquí.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ATK } from '../src/data/attacks.js';
import { POS, SIZE, ATTR_KEYS, ROLE0 } from '../src/data/positions.js';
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

test('ataques coherentes con posiciones (v7: sin ramas, todo por el árbol)', () => {
  for (const [p, P] of Object.entries(POS)) {
    assert.equal(P.eq.length, 4, p);
    for (const id of P.eq) { const a = ATK.find(x => x.id === id); assert.ok(a, id); assert.equal(a.pos, p); assert.ok(!a.req, `${id} inicial no debe estar bloqueado`); }
    for (const a of ATK.filter(x => x.pos === p)) assert.ok(!a.br, `${a.id}: ya no hay ramas`);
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
  assert.equal(FEATURES.positions.length, 5, 'v7: las cinco posiciones se pueden elegir');
});

test('v7: cada posición tiene su identidad (papel, pesos, perfiles y textos de la guía)', () => {
  const sigs = new Set();
  for (const [p, P] of Object.entries(POS)) {
    assert.ok(Object.keys(P.role).length >= 2, `${p}: al menos dos efectos propios en el partido`);
    for (const k of Object.keys(P.role)) assert.ok(k in ROLE0, `${p}: ${k} no es un efecto conocido`);
    sigs.add(JSON.stringify(P.role));
    assert.ok(Math.abs(ATTR_KEYS.reduce((n, k) => n + P.w[k], 0) - 1) < 1e-9, `${p}: los pesos de la media suman 1`);
    for (const k of P.key) assert.ok(P.w[k] >= .2, `${p}: ${k} es importante, debe pesar`);
    assert.equal(P.arch.length, 3, `${p}: tres perfiles`);
    assert.ok(P.arch.some(a => a.id === 'eq' && !Object.keys(a.mod).length), `${p}: un perfil equilibrado`);
    for (const a of P.arch) assert.equal(Object.values(a.mod).reduce((n, v) => n + (v || 0), 0), 0, `${p} ${a.name}: el perfil suma 0`);
    assert.ok(P.tag && P.job && P.mech && P.style && P.strong.length >= 2 && P.weak.length >= 2, `${p}: textos de la guía`);
  }
  assert.equal(sigs.size, 5, 'no hay dos posiciones con el mismo papel');
});
