// @ts-check
// Ajustes de dificultad. Cambiar aquí y medir con `node tools/ladder.mjs`.
// Objetivo: de media, 1–2 temporadas por ascenso.
// Habilidad ×2 (attrW 0,8) y tamaño ×1,5 (sizeW 3) desde el 26/11/2026, a petición de Sergi tras jugar;
// para compensar, 3ª FEB pasa de −6 a −5. Medido después: 1,5 temporadas por ascenso, NBA mediana T8.
// Medido antes (26/11/2026, 60 carreras por posición, bot que elige el ataque de más valor esperado):
//   1,6–1,9 temporadas por ascenso en todas las posiciones; NBA hacia la temporada 8–10.
//   Un jugador humano que elige bien debería ir algo más rápido.
export const DIFF = {
  /** Puntos que se suman a la fuerza del SESE (equipo de fondo y partidos simulados). */
  seseBonus: 5,
  /** Ajuste de los rivales por liga (se suma a todos sus atributos; negativo = más fáciles). */
  /** @type {Record<string, number>} */
  leagueAdj: { '3feb': -5, '2feb': -4, '1feb': -1, acb: -1 },
  /** Peso de tu atributo en el acierto: (atributo − 50) × attrW. Antes 0,4; con 0,8 se nota ser especialista. */
  attrW: 0.8,
  /** % por cada punto de diferencia de tamaño con la estrella rival (× factor dentro/fuera del ataque). Antes 2. */
  sizeW: 3,
};
