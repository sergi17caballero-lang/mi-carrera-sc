// Estrellas y mapa de la temporada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setSeed } from '../src/core/rng.js';
import { newCareer } from '../src/core/career.js';
import { newSeason, starsFor, mapNodes, myGames, fixture, simMine, simRest, sea, seasonStars } from '../src/core/season.js';
import { newMatch, autoplay, finishMatch } from '../src/core/match.js';

test('reglas de estrellas', () => {
  assert.equal(starsFor(-3, 0, false), 0);
  assert.equal(starsFor(4, 0, false), 1);
  assert.equal(starsFor(12, 2, false), 2);
  assert.equal(starsFor(12, 0, false), 3);
  assert.equal(starsFor(25, 0, true), 1, 'simulado: como mucho 1');
});

test('el mapa sigue la temporada: 10 jornadas + semifinal + final, un solo partido actual', () => {
  setSeed(3);
  for (let run = 0; run < 20; run++) {
    const C = newCareer('X', 7, 'Escolta'); newSeason(C);
    let n = mapNodes(C);
    assert.equal(n.length, 12);
    assert.equal(n[0].status, 'current');
    for (let g = 0; g < 14 && sea(C).phase !== 'end'; g++) {
      const f = fixture(C); if (!f) { simRest(C); break; }
      if (g % 2) simMine(C); else finishMatch(autoplay(newMatch(C, f.h === 'sese' ? f.a : f.h, f.h === 'sese'), C), C);
      n = mapNodes(C);
      assert.ok(n.filter(x => x.status === 'current').length <= 1);
      assert.equal(n.filter(x => x.status === 'done').length, myGames(C).length);
      const cur = n.find(x => x.status === 'current'), nf = fixture(C);
      assert.equal(cur ? cur.key : null, nf ? nf.key : null);
    }
    assert.ok(seasonStars(C) <= myGames(C).length * 3);
    // si no estás en la final, ese nodo acaba fuera o sin jugar, nunca "actual"
    assert.notEqual(n[11].status, 'current');
  }
  setSeed();
});

test('reconstruye el mapa de temporadas guardadas antes de las estrellas', () => {
  setSeed(9);
  const C = newCareer('X', 7, 'Base'); newSeason(C);
  for (let i = 0; i < 4; i++) simMine(C);
  const keys = myGames(C).map(g => g.key);
  delete sea(C).mine;
  assert.deepEqual(myGames(C).map(g => g.key), keys);
  assert.ok(myGames(C).every(g => g.stars <= 2));
  setSeed();
});
