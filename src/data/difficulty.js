// @ts-check
// Ajustes de dificultad. Cambiar aquí y medir con `node tools/ladder.mjs`.
// Objetivo: de media, 1–2 temporadas por ascenso.
// Medido (26/11/2026, 60 carreras por posición, bot que elige el ataque de más valor esperado):
//   1,6–1,9 temporadas por ascenso en todas las posiciones; NBA hacia la temporada 8–10.
//   Un jugador humano que elige bien debería ir algo más rápido.
export const DIFF = {
  /** Puntos que se suman a la fuerza del SESE (equipo de fondo y partidos simulados). */
  seseBonus: 5,
  /** Ajuste de los rivales por liga (se suma a todos sus atributos; negativo = más fáciles). */
  /** @type {Record<string, number>} */
  leagueAdj: { '3feb': -6, '2feb': -4, '1feb': -1, acb: -1 },
};
