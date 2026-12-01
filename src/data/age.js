// @ts-check
// v8 · Edad (docs/historia/v8-edad-retiro.md): cuándo empieza la bajada, cuánto baja cada atributo y cuánto cuesta cuidarse.
// Solo números. Cambiar aquí y medir con `node tools/veteran.mjs`.
export const AGE = {
  /** edad en la primera temporada; cada temporada es un año */
  start: 20,
  /** al cumplirla se fijan los techos de veterano y llega la primera bajada (decisión de Sergi, 01/12/2026) */
  decline: 32,
  /** con esta edad ya no se juega: el retiro es obligatorio */
  retire: 40,
  /** las carreras de antes de la v8 no pasan de esta edad el día que se actualizan */
  oldMax: 30,
  /** cuánto baja el techo de cada atributo cada verano. Medido: bajar solo los puntos no se nota, porque se
   *  recuperan con los ~12 puntos libres por temporada. */
  drop: /** @type {import('../types').Attrs} */ ({ tiro: 1, pase: 1, fin: 3, fis: 3, def: 3 }),
  /** puntos libres para que un atributo no baje ese verano */
  care: 8,
  /** atributos que se pueden cuidar cada verano (5 = sin límite). 2 (decisión de Sergi, 01/12/2026): sin límite,
   *  con los puntos ahorrados antes de los 32 no se notaba la bajada los dos primeros veranos. */
  careMax: 2,
  /** suelo del techo de un veterano */
  floor: 40,
};
