// @ts-check
// Ajustes de dificultad. Cambiar aquí y medir con `node tools/ladder.mjs`.
// Objetivo: de media, 1–2 temporadas por ascenso.
// Habilidad ×2 (attrW 0,8) y tamaño ×1,5 (sizeW 3) desde el 26/11/2026, a petición de Sergi tras jugar;
// para compensar, 3ª FEB pasa de −6 a −5. Medido después: 1,5 temporadas por ascenso, NBA mediana T8.
// Azar de los minutos simulados a la mitad (bgLuck 0,5) desde el 26/11/2026, tras la pregunta del primer tester;
// para compensar, rivales +2 en todas las ligas. Medido: base 55 %, pívot 64 % en 3ª FEB; 1,2–1,3 temporadas por ascenso.
// Medido antes (26/11/2026, 60 carreras por posición, bot que elige el ataque de más valor esperado):
//   1,6–1,9 temporadas por ascenso en todas las posiciones; NBA hacia la temporada 8–10.
//   Un jugador humano que elige bien debería ir algo más rápido.
export const DIFF = {
  /** Puntos que se suman a la fuerza del SESE (equipo de fondo y partidos simulados). */
  seseBonus: 5,
  /** Ajuste de los rivales por liga (se suma a todos sus atributos; negativo = más fáciles). */
  /** @type {Record<string, number>} */
  leagueAdj: { '3feb': -3, '2feb': -2, '1feb': 2, acb: 3, euro: 2, nba: 2 },
  /** Peso de tu atributo en el acierto: (atributo − 50) × attrW. Antes 0,4; con 0,8 se nota ser especialista. */
  attrW: 0.8,
  /** % por cada punto de diferencia de tamaño con la estrella rival (× factor dentro/fuera del ataque). Antes 2. */
  sizeW: 3,
  /** Azar que queda en los minutos simulados del equipo (1 = todo, 0 = cada equipo anota justo lo esperado).
   *  Con 1, el azar del equipo pesaba más del doble que tu duelo. Con 0,5: ganas tu duelo de 6+ → ganas el 85–100 %. */
  bgLuck: 0.5,
  /** Ventaja o debilidad de un movimiento contra el Físico o la Defensa de la estrella rival:
   *  traitW × (rasgo − media de las estrellas de la liga), solo si pasa de la media, y como mucho traitCap.
   *  v4 (entrega 2): antes se medía respecto a 50 con 0,5, y desde la 1ª FEB todas las estrellas daban el máximo. */
  traitW: 1,
  traitCap: 10,
};
