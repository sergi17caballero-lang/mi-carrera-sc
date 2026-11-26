// @ts-check
// Árbol de movimientos (v2): precio en estrellas de los movimientos con requisito.
// Llegar al requisito los deja «disponibles»; para tenerlos hay que comprarlos.
// Con unas 16 ★ por temporada, tenerlo todo cuesta unas 2,5 temporadas (base ★42, pívot ★39).

/** Tramos de precio según el requisito del movimiento: [requisito máximo, precio]. */
export const MOVE_PRICES = /** @type {[number, number][]} */ ([[60, 6], [66, 9], [Infinity, 12]]);

/** Precio en estrellas de un movimiento (0 si no tiene requisito: es de los iniciales).
 * @param {import('../types').Attack} a */
export function moveCost(a) {
  if (!a.req) return 0;
  const lvl = a.req[1];
  return /** @type {[number, number]} */ (MOVE_PRICES.find(([max]) => lvl <= max))[1];
}
