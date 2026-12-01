// v8 · Retiro y Salón de la fama.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, migrate, ovr } from '../src/core/career.js';
import { newSeason, offseason, nextSeason, sea } from '../src/core/season.js';
import { ageOf } from '../src/core/age.js';
import { canRetire, mustRetire, hallEntry, titleCount } from '../src/core/hall.js';
import { LEAGUES } from '../src/data/teams.js';
import { ATTR_KEYS } from '../src/data/positions.js';
import { AGE } from '../src/data/age.js';

/** Termina la temporada en curso (con el SESE campeón o no) y abre la pretemporada. */
function finish(C, champ) {
  const s = sea(C);
  s.j = s.sched.length; s.phase = 'end'; s.po = { semis: [], sres: [], final: null, fres: null, champ: champ ? 'sese' : LEAGUES[C.lg].teams[0].id };
  s.res = s.sched.flat().map(([h, a]) => ({ h, a, hp: h === 'sese' ? 90 : 70, ap: a === 'sese' ? 90 : 70 }));
  offseason(C);
}
/** Carrera con esa edad y en esa liga, al empezar la temporada. */
function career(age, lg) {
  const C = newCareer('Ana', 9, 'Pívot'); C.lg = lg; newSeason(C); sea(C).n = age - AGE.start + 1; return C;
}

test('retirarse: solo en la pretemporada y desde los 31; obligatorio al cerrar la de los 39', () => {
  const C = career(30, 'nba'); finish(C, false);
  assert.equal(canRetire(C), false);
  nextSeason(C); assert.equal(canRetire(C), false, 'en plena temporada no');
  finish(C, false); assert.equal(canRetire(C), true); assert.equal(mustRetire(C), false);
  while (ageOf(C) < 39) { nextSeason(C); assert.equal(canRetire(C), false); finish(C, false); if (ageOf(C) < 39) assert.equal(mustRetire(C), false); }
  assert.equal(mustRetire(C), true); assert.equal(sea(C).n, 20, 'la última es la temporada 20');
});

test('el cuadro cuenta el ascenso y el título de la última temporada, sin cambiar la carrera', () => {
  const C = career(31, 'euro'); finish(C, true);
  const before = JSON.stringify(C), e = hallEntry(C);
  assert.equal(JSON.stringify(C), before);
  assert.equal(e.highest, 'NBA'); assert.equal(e.promotions, 1);
  assert.deepEqual(e.titles, [{ lg: 'Euroliga', n: 1 }]); assert.equal(titleCount(e), 1);
  assert.equal(e.age, 31); assert.equal(e.seasons, 1); assert.equal(e.name, 'Ana'); assert.equal(e.pos, 'Pívot');
});

test('los títulos se agrupan por liga, de la más alta a la más baja', () => {
  const C = career(28, '3feb');
  finish(C, true); nextSeason(C); finish(C, true); nextSeason(C); finish(C, false); nextSeason(C); finish(C, true);
  const e = hallEntry(C);
  assert.deepEqual(e.titles, [{ lg: '1ª FEB', n: 1 }, { lg: '2ª FEB', n: 1 }, { lg: '3ª FEB', n: 1 }]);
  assert.equal(e.seasons, 4);
});

test('guarda la mejor media aunque después baje', () => {
  const C = career(31, 'nba'); for (const k of ATTR_KEYS) C.attr[k] = 99;
  finish(C, false); nextSeason(C); finish(C, false);
  assert.ok(ovr(C) < 99); assert.equal(hallEntry(C).peak, 99);
  const D = career(25, 'acb'); for (const k of ATTR_KEYS) D.attr[k] = 88; delete D.peak;
  migrate(D); assert.equal(D.peak, 88, 'carreras de antes de la v8: la de ahora, porque nunca habían bajado');
});

test('guardado: primero el Salón y después se libera la ranura; si falla, no se pierde nada', async () => {
  const mem = new Map(); let fail = '';
  // @ts-ignore: navegador simulado
  globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => { if (k === fail) throw new Error('lleno'); mem.set(k, v); } };
  const { store } = await import('../src/storage.js');
  const C = career(31, 'nba'); finish(C, false);
  store.load(); store.put(1, C);
  const e = hallEntry(C), slots = () => JSON.parse(mem.get('mcsc-slots')), hall = () => JSON.parse(mem.get('mcsc-hall') || '[]');

  fail = 'mcsc-hall';
  assert.equal(store.retire(1, e), false); assert.equal(hall().length, 0); assert.equal(slots()[1].name, 'Ana'); assert.equal(store.slots[1]?.name, 'Ana');
  fail = 'mcsc-slots';
  assert.equal(store.retire(1, e), false); assert.equal(hall().length, 0, 'no queda duplicado'); assert.equal(slots()[1].name, 'Ana'); assert.equal(store.slots[1]?.name, 'Ana');
  fail = '';
  assert.equal(store.retire(1, e), true); assert.equal(slots()[1], null); assert.equal(hall().length, 1);
  store.put(0, C); store.retire(0, { ...e, name: 'Bea' });
  assert.deepEqual(store.loadHall().map(x => x.name), ['Bea', 'Ana'], 'la más reciente, primero');
  mem.set('mcsc-hall', '[null,{"x":1},"z"]'); assert.deepEqual(store.loadHall(), [], 'un Salón dañado no rompe el juego');
  mem.set('mcsc-hall', '{mal'); assert.deepEqual(store.loadHall(), []);
  // @ts-ignore
  delete globalThis.localStorage;
});
