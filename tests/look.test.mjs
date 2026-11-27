// v6 · Personalización: aspecto del jugador, detalles de pago y copia de seguridad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, migrate } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';
import { exportCode, parseCode } from '../src/core/backup.js';
import * as SH from '../src/core/shop.js';
import { lookOf, setLook, buyDetail, detailOffers, ownsDetail } from '../src/core/look.js';
import { LOOK_DEFAULT, SKINS, HAIRS, HAIR_COLORS, SHOE_COLORS, DETAILS } from '../src/data/looks.js';

/** Carrera con n estrellas ganadas en una temporada anterior. */
function rich(n) {
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  C.hist.push({ n: 0, lg: '3ª FEB', pos: 3, champ: 'tgn', ppg: 10, stars: n });
  return C;
}

test('los datos cumplen lo aprobado: 5 pieles, 5 peinados (+ sin pelo), 6 colores y precios ★3–5', () => {
  assert.equal(SKINS.length, 5);
  for (const h of ['buzz', 'short', 'curly', 'braids', 'bun']) assert.ok(HAIRS.some(x => x.id === h), h);
  assert.equal(HAIR_COLORS.length, 6);
  assert.deepEqual(Object.fromEntries(DETAILS.map(d => [d.id, d.cost])), { band: 3, wrist: 3, sleeve: 4, shoes: 5 });
  for (const [list, v] of [[SKINS, LOOK_DEFAULT.skin], [HAIRS, LOOK_DEFAULT.hair], [HAIR_COLORS, LOOK_DEFAULT.hairColor], [SHOE_COLORS, LOOK_DEFAULT.shoes]])
    assert.ok(list.some(x => x.id === v), 'el valor de serie está entre las opciones: ' + v);
});

test('carreras antiguas (sin aspecto): el muñeco de siempre, sin romper nada', () => {
  const C = migrate(newCareer('Viejo', 4, 'Pívot'));
  delete C.look; delete C.lookOwned;
  assert.deepEqual(lookOf(C), LOOK_DEFAULT);
  assert.equal(C.look, undefined, 'leer el aspecto no cambia la carrera');
  assert.ok(detailOffers(C).every(d => !d.owned && !d.on));
});

test('piel, pelo y barba: gratis y cuando quieras', () => {
  const C = rich(0);
  assert.equal(setLook(C, { skin: '#5f3b26', hair: 'braids', hairColor: '#c9a15a', beard: true }), '');
  assert.deepEqual(lookOf(C), { ...LOOK_DEFAULT, skin: '#5f3b26', hair: 'braids', hairColor: '#c9a15a', beard: true });
  assert.equal(setLook(C, { beard: false, hair: 'bald' }), '');
  assert.equal(lookOf(C).beard, false); assert.equal(lookOf(C).hair, 'bald');
  assert.equal(SH.wallet(C), 0); assert.equal(SH.shop(C).spent, 0);
});

test('valores que no existen: se rechazan y no cambia nada', () => {
  const C = rich(0); setLook(C, { hair: 'curly' });
  const before = JSON.stringify(C.look);
  for (const bad of [{ skin: '#00ff00' }, { hair: 'cresta' }, { hairColor: 'azul' }, { shoes: '#123456' }, { beard: 'sí' }, { band: 1 }, { kit: '#f00' }, { hair: 'short', skin: 'x' }])
    assert.notEqual(setLook(C, /** @type {any} */(bad)), '', JSON.stringify(bad));
  assert.equal(JSON.stringify(C.look), before);
  // Un aspecto guardado con valores raros (copia editada a mano) se ve con los de serie.
  C.look = /** @type {any} */({ skin: 'rojo', hair: 'cresta', band: true, shoes: '#ff6a1a' });
  assert.deepEqual(lookOf(C), LOOK_DEFAULT);
});

test('detalles de pago: sin ★ no se compran; se pagan una vez y luego se ponen y se quitan gratis', () => {
  const C = rich(2);
  assert.match(setLook(C, { band: true }), /compra/i, 'sin comprar no se puede poner');
  assert.match(setLook(C, { shoes: '#ff6a1a' }), /compra/i);
  assert.match(buyDetail(C, 'band'), /★3.*★2/, 'avisa de lo que falta');
  assert.equal(SH.wallet(C), 2); assert.ok(!ownsDetail(C, 'band'));

  C.hist[0].stars = 20; // ahora sí
  assert.equal(buyDetail(C, 'band'), '');
  assert.equal(SH.wallet(C), 17); assert.ok(lookOf(C).band, 'al comprarla te la pones');
  assert.notEqual(buyDetail(C, 'band'), '', 'no se compra dos veces');
  assert.equal(SH.wallet(C), 17, 'ni se cobra dos veces');
  assert.equal(setLook(C, { band: false }), ''); assert.equal(lookOf(C).band, false);
  assert.equal(setLook(C, { band: true }), ''); assert.equal(lookOf(C).band, true);
  assert.equal(SH.wallet(C), 17, 'ponerla y quitarla es gratis');

  assert.equal(buyDetail(C, 'shoes'), ''); assert.equal(SH.wallet(C), 12);
  assert.equal(lookOf(C).shoes, LOOK_DEFAULT.shoes, 'siguen blancas hasta que eliges color');
  assert.equal(setLook(C, { shoes: '#ff6a1a' }), ''); assert.equal(lookOf(C).shoes, '#ff6a1a');
  assert.notEqual(buyDetail(C, 'capa'), '');
});

test('la copia de seguridad guarda el aspecto y los detalles comprados', () => {
  const C = rich(20);
  setLook(C, { skin: '#8d5a3b', hair: 'bun', hairColor: '#a4471f', beard: true });
  buyDetail(C, 'wrist'); buyDetail(C, 'sleeve'); setLook(C, { sleeve: false });
  const back = /** @type {any} */(parseCode(exportCode(C)));
  assert.deepEqual(back.look, C.look); assert.deepEqual(back.lookOwned, ['wrist', 'sleeve']);
  assert.deepEqual(lookOf(migrate(back)), lookOf(C));
  assert.equal(SH.wallet(back), SH.wallet(C));
});

test('los detalles salen de la misma cartera que el árbol, sin descuadrar las cuentas', () => {
  const C = rich(40);
  for (const d of DETAILS) assert.equal(buyDetail(C, d.id), '');
  const cost = DETAILS.reduce((n, d) => n + d.cost, 0);
  assert.equal(SH.shop(C).spent, cost); assert.equal(SH.wallet(C), 40 - cost);
  assert.equal(SH.earned(C), 40, 'lo ganado no cambia');
  // La tienda sigue cobrando bien con lo que queda.
  assert.ok(SH.buyPerm(C, 'point')); assert.equal(SH.wallet(C), 40 - cost - 12);
  assert.equal(buyDetail(C, 'band') !== '', true);
  assert.equal(SH.wallet(C) >= 0, true);
});

test('contrato con el muñeco: el aspecto de serie es el DEFAULT_LOOK de la pista', async () => {
  const { DEFAULT_LOOK } = await import('../src/ui/scene.js');
  assert.deepEqual(LOOK_DEFAULT, DEFAULT_LOOK);
});

test('detailOffers dice si te llegan las ★ y cuántas te faltan', () => {
  const C = rich(4);
  const by = id => detailOffers(C).find(d => d.id === id);
  assert.deepEqual([by('band').can, by('band').short], [true, 0]);
  assert.deepEqual([by('shoes').can, by('shoes').short], [false, 1]);
  buyDetail(C, 'band');
  assert.deepEqual([by('band').owned, by('band').can, by('band').short], [true, false, 0]);
  assert.equal(by('wrist').short, 2, 'queda ★1 y cuesta ★3');
});
