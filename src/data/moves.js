// @ts-check
// Árbol de movimientos (v2): precio en estrellas de los movimientos con requisito.
// Llegar al requisito los deja «disponibles»; para tenerlos hay que comprarlos.
// Con unas 16 ★ por temporada, tenerlo todo cuesta unas 2,5 temporadas (base ★42, pívot ★39).

/** Tramos de precio según el requisito del movimiento: [requisito máximo, precio]. */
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
  const lvl = a.req[1];
  return /** @type {[number, number]} */ (MOVE_PRICES.find(([max]) => lvl <= max))[1];
}
