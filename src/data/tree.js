// @ts-check
// Árbol por facetas (v4, docs/v4-arbol-ligas.md): 3 facetas por posición × 6 niveles, uno por liga.
// Cada nivel es el id de un movimiento de attacks.js o, si aún no está programado, solo su nombre.
// Entrega 1: niveles 1–2 completos; los niveles 3–6 se ven en el árbol como «próximamente».

/** Ligas en orden: el nivel n del árbol se abre al jugar en LEVEL_LEAGUES[n − 1] o en una superior. */
export const LEVEL_LEAGUES = ['3feb', '2feb', '1feb', 'acb', 'euro', 'nba'];
/** Primer nivel de élite (Euroliga): desde aquí, solo en tu especialización (entrega 3). */
export const ELITE_LEVEL = 5;
/** Precio en ★ de cada nivel (1 … 6). Los niveles 3–6 se ajustarán al medir en las entregas 2 y 3. */
export const LEVEL_PRICES = [6, 9, 12, 15, 20, 25];

/** @typedef {{ name: string, moves: (string | { soon: string })[] }} Facet */

/** @type {Partial<Record<import('../types').PosName, Facet[]>>} */
export const TREE = {
  'Base': [
    { name: 'Bote y penetración', moves: ['cross', 'euro', { soon: 'Bombita (floater)' }, { soon: 'Penetración y doble paso' }, { soon: 'Spin y bandeja' }, { soon: 'Mate en carrera' }] },
    { name: 'Tiro', moves: ['scr3', 'sb3', { soon: 'Crossover y triple' }, { soon: 'Tiro tras finta' }, { soon: 'Triple en transición de élite' }, { soon: 'Triple desde el logo' }] },
    { name: 'Dirección', moves: ['pnrl', 'nolook', { soon: 'Pase picado en el bote' }, { soon: 'Pick and roll de élite' }, { soon: 'Pase por la espalda' }, { soon: 'Asistencia imposible' }] },
  ],
  'Pívot': [
    { name: 'Poste', moves: ['spin', 'power', { soon: 'Gancho a la media vuelta' }, { soon: 'Finta en el poste (dream shake)' }, { soon: 'Gancho del cielo' }, { soon: 'Mate tras giro' }] },
    { name: 'Aro y físico', moves: ['dunk', 'tip', { soon: 'Mate con contacto' }, { soon: 'Alley-oop' }, { soon: 'Mate destructor' }, { soon: 'Dominio de la pintura' }] },
    { name: 'Tiro y pase', moves: ['face', 'hpass', { soon: 'Pick and pop de 3' }, { soon: 'Poste alto creador' }, { soon: 'Triple de pívot moderno' }, { soon: 'Pívot director' }] },
  ],
};

/** Dónde está un movimiento en el árbol (o null si no es del árbol).
 * @param {import('../types').PosName | undefined} pos @param {string} id
 * @returns {{ facet: number, level: number } | null} level empieza en 1 */
export function treeSlot(pos, id) {
  const T = pos && TREE[pos]; if (!T) return null;
  for (let f = 0; f < T.length; f++) { const l = T[f].moves.indexOf(id); if (l >= 0) return { facet: f, level: l + 1 }; }
  return null;
}
