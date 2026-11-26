// @ts-check
import { treeSlot, LEVEL_PRICES } from './tree.js';
// Árbol de movimientos (v2): precio en estrellas de los movimientos con requisito.
// v4: base y pívot pagan según el nivel del árbol (src/data/tree.js); las demás posiciones, por tramos de requisito.
// Llegar al requisito los deja «disponibles»; para tenerlos hay que comprarlos.
// Niveles 1–2 del árbol (v4, entrega 1): base y pívot, ★45 cada uno.

/** Tramos de precio (posiciones sin árbol) según el requisito del movimiento: [requisito máximo, precio]. */
export const MOVE_PRICES = /** @type {[number, number][]} */ ([[60, 6], [66, 9], [Infinity, 12]]);

/** Maestría (entrega 3): usos acumulados en partidos jugados → +% de acierto con ese movimiento.
 * Medido con el bot: unos 10 ataques por partido; el favorito, unos 5 (Experto hacia el partido 8). */
export const MASTERY = {
  uses: [15, 40, 80],
  bonus: [2, 4, 6],
  names: ['Aprendiz', 'Experto', 'Maestro'],
};
/** Nivel de maestría (0 = ninguno, 3 = Maestro) según los usos. @param {number} uses */
export const masteryLevel = uses => MASTERY.uses.filter(u => uses >= u).length;

/** Precio en estrellas de un movimiento (0 si no tiene requisito: es de los iniciales).
 * @param {import('../types').Attack} a */
export function moveCost(a) {
  if (!a.req) return 0;
  const slot = treeSlot(a.pos, a.id);
  if (slot) return LEVEL_PRICES[slot.level - 1];
  const lvl = a.req[1];
  return /** @type {[number, number]} */ (MOVE_PRICES.find(([max]) => lvl <= max))[1];
}
