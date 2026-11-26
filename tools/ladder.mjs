// Ritmo de ascensos, liga a liga: cuántas temporadas se pasan en cada liga, % de títulos según
// la temporada en esa liga (1ª, 2ª, 3ª+) y tu media de atributos al entrar.
// Uso: node tools/ladder.mjs [carreras por posición] [temporadas]
import { runCareerLog } from './career.mjs';
import { DIFF } from '../src/data/difficulty.js';
if (process.env.DIFF) Object.assign(DIFF, JSON.parse(process.env.DIFF));

const ORDER = ['3feb', '2feb', '1feb', 'acb', 'euro', 'nba'];
const N = +(process.argv[2] || 40), SEAS = +(process.argv[3] || 15);
/** @type {Record<string, {stays:number[], tries:number[][], pavIn:number[]}>} */
const L = Object.fromEntries(ORDER.map(l => [l, { stays: [], tries: [[0, 0], [0, 0], [0, 0]], pavIn: [] }]));
const nbaAt = [];

for (const pos of /** @type {const} */ (['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot'])) {
  for (let i = 0; i < N; i++) {
    const log = runCareerLog(pos, SEAS);
    let cur = null, k = 0;
    log.forEach((s, idx) => {
      if (s.lg !== cur) { cur = s.lg; k = 0; L[s.lg].pavIn.push(s.pav); }
      const t = L[s.lg].tries[Math.min(2, k)]; t[1]++; if (s.champ) t[0]++;
      k++;
      if (s.champ && s.lg !== 'nba') L[s.lg].stays.push(k);
    });
    const at = log.findIndex(s => s.lg === 'nba'); nbaAt.push(at < 0 ? 99 : at + 1);
  }
}
const pct = ([a, b]) => b ? `${Math.round(a / b * 100)}%`.padStart(4) : '   —';
console.log('liga  temporadas hasta ascender (media) · título en su 1ª / 2ª / 3ª+ temporada · media al entrar');
for (const l of ORDER) {
  const x = L[l], m = x.stays.length ? (x.stays.reduce((a, b) => a + b, 0) / x.stays.length).toFixed(1) : '—';
  console.log(l.padEnd(5), String(m).padStart(4), '  ', x.tries.map(pct).join(' / '), '  ', x.pavIn.length ? (x.pavIn.reduce((a, b) => a + b, 0) / x.pavIn.length).toFixed(1) : '—');
}
const v = nbaAt.sort((a, b) => a - b);
console.log(`Llegada a la NBA: mediana T${v[Math.floor(v.length / 2)] === 99 ? '—' : v[Math.floor(v.length / 2)]} · ${Math.round(v.filter(x => x < 99).length / v.length * 100)} % de carreras en ${SEAS} temporadas`);
