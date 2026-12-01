// @ts-check
// Árbol por facetas (v4, docs/historia/v4-arbol-ligas.md): 3 facetas por posición × 6 niveles, uno por liga.
// Cada nivel es el id de un movimiento de attacks.js o, si aún no está programado, solo su nombre.
// Completo desde la entrega 3. Los niveles 5–6 (élite) solo se pueden tener en una faceta: tu especialización.

/** Ligas en orden: el nivel n del árbol se abre al jugar en LEVEL_LEAGUES[n − 1] o en una superior. */
export const LEVEL_LEAGUES = ['3feb', '2feb', '1feb', 'acb', 'euro', 'nba'];
/** Primer nivel de élite (Euroliga): desde aquí, solo en tu especialización. */
export const ELITE_LEVEL = 5;
/** Precio en ★ de cada nivel (1 … 6). Niveles 3–4 (★12, ★15): decisión de Sergi, que haya que elegir qué faceta mejorar en cada liga. Élite (5–6): ★15 y ★20 (Sergi; con ★20 y ★25, la mitad llegaba a la NBA sin ninguno). */
export const LEVEL_PRICES = [6, 9, 12, 15, 15, 20];

/** Faceta: su nombre, sus 6 movimientos y lo que ganas en el partido si es tu especialización (v7).
 * perk usa las mismas claves que el papel de la posición (ROLE0, src/data/positions.js) y se suma a él.
 * @typedef {{ name: string, moves: (string | { soon: string })[], perk?: Partial<import('../types').Role>, perkTxt?: string }} Facet */

/** @type {Partial<Record<import('../types').PosName, Facet[]>>} */
export const TREE = {
  'Base': [
    { name: 'Bote y penetración', moves: ['cross', 'euro', 'float', 'dpen', 'spinb', 'rdunk'], perk: { pressRes: .4 }, perkTxt: 'Nadie te roba: la presión ya no te hace perder balones.' },
    { name: 'Tiro', moves: ['scr3', 'sb3', 'xover3', 'fake', 'tr3e', 'logo'], perk: { hot: 2 }, perkTxt: 'Racha: cada canasta seguida, +2 % en la siguiente (hasta +6 %).' },
    { name: 'Dirección', moves: ['pnrl', 'nolook', 'bounce', 'pnre', 'btb', 'magic'], perk: { astB: 4 }, perkTxt: 'Tus asistencias dan otro +4 % al siguiente ataque.' },
  ],
  'Escolta': [
    { name: 'Tiro tras bote', moves: ['pullu', 'sstep', 'pback', 'sbk3', 'fade', 'sbke'], perk: { hot: 2 }, perkTxt: 'Racha más larga: cada canasta seguida, +6 % (hasta +18 %).' },
    { name: 'Penetración', moves: ['layl', 'pasp', 'floe', 'fence', 'pinoy', 'pinoyr'], perk: { pressRes: .6 }, perkTxt: 'Bote seguro: la presión casi no te roba.' },
    { name: 'Defensa y transición', moves: ['stealfb', 'c3e', 'tr3', 'blkfb', 'stdk', 'st3'], perk: { sigCut: 6, steal: 4 }, perkTxt: 'Especialista defensivo: el ataque firma rival, otro −6 %, y el rival pierde más balones.' },
  ],
  'Alero': [
    { name: 'Entradas', moves: ['laym', 'crossa', 'revl', 'euroa', 'rondo', 'revair'], perk: { pressRes: .5 }, perkTxt: 'Bote seguro: la presión casi no te roba.' },
    { name: 'Media distancia', moves: ['jstop', 'pulla', 'sidea', 'fadea', 'fadee', 'unst'], perk: { vers: 3 }, perkTxt: 'Más versátil: alternar dentro y fuera da +8 %.' },
    { name: '3&D', moves: ['xp3', 'wfb', 'clos3', 'lock', 'c3ae', 'twoway'], perk: { sigCut: 4, perim: 2 }, perkTxt: 'Defensor de alas: el ataque firma rival, −4 %, y sus triples y penetraciones, otro −2 %.' },
  ],
  'Ala-pívot': [
    { name: 'Poste medio', moves: ['semi', 'rev4', 'fade4', 'semit', 'fade4e', 'semisky'], perk: { rimCut: 3, orcCut: 4 }, perkTxt: 'Defiendes la zona: el rival tira peor cerca del aro y saca menos rebotes.' },
    { name: 'Stretch', moves: ['c34', 'js4', 'pb34', 'pfk4', 'open4', 'str4e'], perk: { hot: 2 }, perkTxt: 'Racha: cada canasta seguida, +2 % en la siguiente (hasta +6 %).' },
    { name: 'Point forward', moves: ['nl4', 'pfb', 'cutp', 'dho', 'pfe', 'dirt'], perk: { astB: 4 }, perkTxt: 'Tus asistencias dan otro +4 % al siguiente ataque.' },
  ],
  'Pívot': [
    { name: 'Poste', moves: ['spin', 'power', 'turn', 'dream', 'sky', 'spind'], perk: { rimCut: 2 }, perkTxt: 'Muro: el rival tira todavía peor cerca del aro.' },
    { name: 'Aro y físico', moves: ['dunk', 'tip', 'and1', 'oop', 'smash', 'paint'], perk: { oreb: 8 }, perkTxt: 'Rebote ofensivo: aún más segundas oportunidades.' },
    { name: 'Tiro y pase', moves: ['face', 'hpass', 'pop5', 'hpc', 'mod3', 'cdir'], perk: { astB: 4 }, perkTxt: 'Tus asistencias dan otro +4 % al siguiente ataque.' },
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
