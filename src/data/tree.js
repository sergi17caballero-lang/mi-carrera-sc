// @ts-check
// Árbol por facetas (v4, docs/v4-arbol-ligas.md): 3 facetas por posición × 6 niveles, uno por liga.
// Cada nivel es el id de un movimiento de attacks.js o, si aún no está programado, solo su nombre.
// Completo desde la entrega 3. Los niveles 5–6 (élite) solo se pueden tener en una faceta: tu especialización.

/** Ligas en orden: el nivel n del árbol se abre al jugar en LEVEL_LEAGUES[n − 1] o en una superior. */
export const LEVEL_LEAGUES = ['3feb', '2feb', '1feb', 'acb', 'euro', 'nba'];
/** Primer nivel de élite (Euroliga): desde aquí, solo en tu especialización. */
export const ELITE_LEVEL = 5;
/** Precio en ★ de cada nivel (1 … 6). Niveles 3–4 (★12, ★15): decisión de Sergi, que haya que elegir qué faceta mejorar en cada liga. Élite (5–6): ★15 y ★20 (Sergi; con ★20 y ★25, la mitad llegaba a la NBA sin ninguno). */
export const LEVEL_PRICES = [6, 9, 12, 15, 15, 20];

/** @typedef {{ name: string, moves: (string | { soon: string })[] }} Facet */

/** @type {Partial<Record<import('../types').PosName, Facet[]>>} */
export const TREE = {
  'Base': [
    { name: 'Bote y penetración', moves: ['cross', 'euro', 'float', 'dpen', 'spinb', 'rdunk'] },
    { name: 'Tiro', moves: ['scr3', 'sb3', 'xover3', 'fake', 'tr3e', 'logo'] },
    { name: 'Dirección', moves: ['pnrl', 'nolook', 'bounce', 'pnre', 'btb', 'magic'] },
  ],
  'Pívot': [
    { name: 'Poste', moves: ['spin', 'power', 'turn', 'dream', 'sky', 'spind'] },
    { name: 'Aro y físico', moves: ['dunk', 'tip', 'and1', 'oop', 'smash', 'paint'] },
    { name: 'Tiro y pase', moves: ['face', 'hpass', 'pop5', 'hpc', 'mod3', 'cdir'] },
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
