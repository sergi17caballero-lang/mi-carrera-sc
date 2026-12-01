// @ts-check
// v9 · Situaciones (docs/v9-duelo.md): lo que hace la defensa rival en cada posesión tuya y cuánto cambia el acierto de
// tus movimientos según su tipo. Solo números y textos. Cambiar aquí y medir con `node tools/decisions.mjs`.

/** @typedef {'pint'|'salt'|'dobl'|'norm'} SitId */
/** @typedef {'in'|'out'|'pass'} MoveKind */

/** Rótulo y ajuste (% de acierto) de los movimientos de dentro, de fuera y de pase.
 * @type {Record<SitId, {name: string, in: number, out: number, pass: number}>} */
export const SITS = {
  pint: { name: 'Cierran la pintura', in: -18, out: 11, pass: 5 },
  salt: { name: 'Te saltan al tiro', in: 11, out: -18, pass: 5 },
  dobl: { name: 'Te doblan', in: -11, out: -11, pass: 18 },
  norm: { name: 'Defensa normal', in: 0, out: 0, pass: 0 },
};

/** Con qué frecuencia sale cada una según la defensa del rival en el cuarto (cada fila suma 1).
 * @type {Record<import('../types').Plan, Record<SitId, number>>} */
export const SIT_ODDS = {
  ind: { pint: .2, salt: .35, dobl: .15, norm: .3 },
  zona: { pint: .5, salt: .15, dobl: .1, norm: .25 },
  pres: { pint: .15, salt: .2, dobl: .4, norm: .25 },
};
