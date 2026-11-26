// Copia de seguridad y compatibilidad con carreras antiguas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportCode, parseCode } from '../src/core/backup.js';
import { newCareer, migrate } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';

test('ida y vuelta con acentos y eñes', () => {
  const C = newCareer('Joan Ñúñez', 23, 'Pívot'); newSeason(C);
  assert.deepEqual(parseCode(exportCode(C)), C);
});

test('acepta el código de la versión de un solo archivo', () => {
  const C = newCareer('Sergi', 7, 'Base');
  const json = JSON.stringify(C), bytes = new TextEncoder().encode(json);
  const old = 'MCSC1:' + Buffer.from(bytes).toString('base64'); // = btoa(unescape(encodeURIComponent(json)))
  assert.equal(parseCode(old)?.name, 'Sergi');
});

test('tolera espacios y saltos de línea al pegar', () => {
  const code = exportCode(newCareer('A', 1));
  assert.ok(parseCode(`  ${code.slice(0, 30)}\n ${code.slice(30)}  `));
});

test('rechaza códigos no válidos', () => {
  for (const bad of ['', 'hola', 'MCSC1:', 'MCSC1:%%%', 'MCSC1:' + btoa('{"x":1}')]) assert.equal(parseCode(bad), null, bad);
});

test('migra ataques renombrados de versiones antiguas', () => {
  const C = newCareer('A', 1); C.eq = ['flo', 'pop3', 'borrado'];
  // @ts-ignore: simula una carrera antigua sin posición
  delete C.pos;
  migrate(C);
  assert.equal(C.pos, 'Base');
  assert.deepEqual(C.eq, ['pull', 'face']);
});
