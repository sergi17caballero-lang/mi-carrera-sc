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
// v4 (entrega 3, 27/11/2026): la defensa rival pesa como tu atributo (defW 0,8) y el tope de los rivales sube a 99.
//   Rivales reequilibrados con el bot: quien llega a cada liga gana el 53–64 %; 1,2–1,5 temporadas por ascenso; NBA mediana T8.
export const DIFF = {
  /** Puntos que se suman a la fuerza del SESE (equipo de fondo y partidos simulados). */
  seseBonus: 5,
  /** Ajuste de los rivales por liga (se suma a todos sus atributos; negativo = más fáciles). */
  /** @type {Record<string, number>} */
  leagueAdj: { '3feb': -3, '2feb': -2, '1feb': 1, acb: 1, euro: 4, nba: 5 },
  /** Peso de tu atributo en el acierto: (atributo − 50) × attrW. Antes 0,4; con 0,8 se nota ser especialista. */
  attrW: 0.8,
  /** Peso de la defensa rival en tu acierto: (defensa − 50) × defW. Antes 0,3: en Euroliga y NBA todo llegaba al 88 %
   *  y no contaban la élite, la ventaja y la debilidad ni «te lo esperan». v4 (entrega 3, decisión de Sergi): igual que attrW. */
  defW: 0.8,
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
  /** Fin de carrera (v4, decisión de Sergi): en estas ligas, si quedas 1º o 2º (o eres campeón de la NBA),
   *  todos los rivales se refuerzan entre min y max cada verano, hasta cap. Sin esto, con tu media en 99
   *  se ganaba el 72–80 % jugando y el 83–92 % simulando. */
  lateGrowth: { leagues: ['euro', 'nba'], min: 2, max: 3, cap: 12 },
  /** Fuerza que pierdes al simular tu propio partido (simular no debe ser más fácil que jugar). */
  simPen: 2,
  /** v9 · el foco del rival. Cada rival tiene un foco oculto en cada partido (lo que le funciona): coincide con la
   *  etiqueta de la previa en tag % de los partidos. Si tu defensa no lo frena, sus minutos simulados aciertan
   *  miss puntos más. Si lo frenas, al empezar cada cuarto lo cambia con probabilidad adapt.
   *  starLean: cuánto inclina la etiqueta el ataque firma de su estrella (de fuera o cerca del aro).
   *  Medido con el bot (03/12/2026): ver CHANGELOG. */
  foco: { tag: 70, miss: 4, adapt: 0.3, starLean: 6 },
};
