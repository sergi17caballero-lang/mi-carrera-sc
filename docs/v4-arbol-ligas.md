# v4: árbol por ligas

> Estado: **diseño pendiente de que Sergi revise la tabla de movimientos.** No se programa nada hasta entonces.
> Idea de Sergi (26/11/2026): una pestaña con todo el árbol a la vista, elecciones que cierran caminos y una progresión que se note mucho desde la 2ª FEB hasta la NBA.

## Por qué hace falta (medido)
- Con los 5 movimientos de la v2, **el árbol completo se tiene hacia la temporada 3–4**, cuando aún estás en 2ª o 1ª FEB. De ahí a la NBA no hay nada nuevo que desbloquear.
- Los atributos sí suben mucho (de unos 53 a más de 90), pero los rivales también. Ganas un 55–65 % en todas las ligas, así que **los números no transmiten la mejora**. Decisión de Sergi: que se note con **movimientos de élite** en las ligas altas.

## Reglas
- **6 niveles, uno por liga** (3ª FEB → NBA). El nivel N se abre al jugar en la liga N o en una superior, y además pide un atributo.
- **En cada nivel hay 2 movimientos y se coge solo 1.** El otro queda **descartado para siempre**. Antes de pagar se avisa: «Al coger X renuncias a Y».
- Requisitos según el techo de cada liga: N1 52–58 · N2 62–66 · N3 70–74 · N4 78–82 · N5 85–88 · N6 91–94.
- Precio por nivel: ★6 · 9 · 12 · 15 · 18 · 22. Con unas 16 ★ por temporada y 1–2 temporadas por liga, da para un nivel por liga.
- **Élite:** los niveles altos tienen más acierto base (unos +3 por nivel) y efectos más marcados. Siguen teniendo **una ventaja y una debilidad** cada uno.
- No cambia: la maestría, «te lo esperan» (familias), el plan de partido, los 4 movimientos que llevas y la compra con ★.

## Borrador del árbol (Sergi: revisa nombres, parejas y qué hace cada uno)

| Nivel · liga | Base: opción A | Base: opción B | Pívot: opción A | Pívot: opción B |
|---|---|---|---|---|
| 1 · 3ª FEB | Parar y cruzar pierna | Eurostep | Reverso | Cara al aro |
| 2 · 2ª FEB | Step-back de 3 | Pick and roll con lectura | Mate | Pase desde el poste |
| 3 · 1ª FEB | Pase sin mirar | ***Bombita (floater)*** | Juego de fuerza | ***Gancho a la media vuelta*** |
| 4 · ACB | ***Crossover y triple*** | ***Penetración y doble paso*** | ***Finta en el poste (dream shake)*** | ***Pick and pop de 3*** |
| 5 · Euroliga | ***Pick and roll de élite*** | ***Tiro tras finta*** | ***Tapón y salida*** | ***Poste alto creador*** |
| 6 · NBA | ***Triple desde el logo*** | ***Mate en carrera*** | ***Mate tras giro*** | ***Triple de pívot moderno*** |

En negrita y cursiva, los 14 movimientos nuevos. Las parejas enfrentan estilos distintos (tirador contra creador, interior contra exterior), así que **al final de la carrera cada jugador es distinto**.

## Pestaña «Árbol» (nueva, entre Jugador y Liga)
- Arriba, el progreso: «Nivel 2/6 · 3 movimientos tuyos · media 64».
- Los niveles van de arriba a abajo, con el nombre de su liga, y cada uno tiene sus 2 nodos unidos por una línea.
- Estados de cada nodo:
  - **tuyo** (con su maestría);
  - **disponible** (★N);
  - **descartado** (✖ «elegiste X»);
  - **bloqueado por atributo** («Pase 72, tienes 66»);
  - **bloqueado por liga** («se abre en ACB»).
- Al tocar un nodo se abre su ficha: qué hace, ventaja y debilidad, requisito, precio y maestría, con «Desbloquear ★N» y el aviso de lo que pierdes.
- **Solo se compra aquí**, porque la elección es para siempre. El plan de partido deja de vender y enlaza al árbol.

## Migración
Las carreras actuales conservan todo lo que tienen. Si alguien ya tiene los dos movimientos de una pareja, se los queda; la exclusividad solo cuenta para las compras nuevas.

## Equilibrio (al programar)
- `tools/entry.mjs` en todas las ligas: quien llega a cada una gana el 50–65 %, ajustando `DIFF.leagueAdj`. En 2ª FEB ya está medido: base 59 %, pívot 65 % (en el límite).
- Que el árbol **no se acabe antes de la NBA**.

## Criterios para cerrar la v4
- [ ] Un tester entiende sin ayuda que coger un movimiento descarta el otro.
- [ ] En cada liga hay algo nuevo que desbloquear.
- [ ] Quien llega a cada liga gana el 50–65 % (bot).
- [ ] El tester nota que su jugador en la NBA es mucho mejor que el que era en 2ª FEB.

## Entregas
1. Niveles, exclusividad y pestaña Árbol con los 10 movimientos actuales (niveles 1–3).
2. Los 14 movimientos nuevos (niveles 3–6) y el equilibrio de todas las ligas.
