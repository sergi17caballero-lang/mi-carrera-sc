// Simulación de equilibrio: un jugador recién creado de cada posición contra los 5 rivales
// de 3ª FEB, en casa y fuera, con la elección automática del mejor ataque.
// Uso: node tools/balance.mjs [repeticiones]   (por defecto 300 → 3.000 partidos por posición)
import { pathToFileURL } from 'node:url';
import { newCareer } from '../src/core/career.js';
import { newSeason } from '../src/core/season.js';
import { newMatch, autoplay } from '../src/core/match.js';
import { LEAGUES } from '../src/data/teams.js';

const N = +(process.argv[2] || 300);
/** @type {import('../src/types').PosName[]} */
const POSITIONS = ['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot'];

export function balance(pos, n, lg = '3feb') {
  let w = 0, g = 0, pf = 0, pa = 0, me = 0; const used = {};
  for (let i = 0; i < n; i++) for (const t of LEAGUES[lg].teams) for (const home of [true, false]) {
    const C = newCareer('X', 7, pos); C.lg = lg; newSeason(C);
    const S = newMatch(C, t.id, home);
    autoplay(S, C);
    g++; if (S.y > S.r) w++; pf += S.y; pa += S.r; me += S.st.pts + (S.st.bg || 0);
  }
  return { pos, win: +(w / g * 100).toFixed(1), pf: +(pf / g).toFixed(1), pa: +(pa / g).toFixed(1), me: +(me / g).toFixed(1) };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const p of POSITIONS) console.log(JSON.stringify(balance(p, N)));
}
