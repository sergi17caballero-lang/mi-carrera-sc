# v4: árbol por facetas y especialización

> Estado: **diseño y tabla de movimientos aprobados por Sergi (27/11/2026).** Entrega 1 programada (con «Tiro tras bloqueo» y «Palmeo», aprobados): pendiente de publicar y de que la pruebe un tester. Siguiente: entrega 2.
> Ideas de Sergi (26/11/2026):
> - una pestaña con todo el árbol a la vista;
> - una progresión que se note mucho de la 2ª FEB a la NBA;
> - al final, **ser especialista** (un pívot es un gran pívot, con cosas de pívot) **pero también bueno en lo demás** (un tiro decente), **sin llegar a tenerlo todo**.
> - Estructura elegida: **facetas + especialización** (sustituye al borrador «1 de 2 por nivel»).

## Por qué hace falta (medido)
- Con los 5 movimientos de la v2, **el árbol completo se tiene hacia la temporada 3–4**, aún en 2ª o 1ª FEB. Después no hay nada que desbloquear hasta la NBA.
- Los atributos ya pueden subir en todas las facetas (puntos libres y experiencia), pero **sin movimientos de esa faceta el atributo sirve de poco**. Ejemplo: un pívot solo tiene 2 movimientos de tiro. La versatilidad tiene que venir del árbol.
- Los rivales suben con cada liga y ganas un 55–65 % en todas, así que la mejora se tiene que notar en **movimientos de élite**, no en los porcentajes.

## Reglas
- Cada posición tiene **3 facetas**. Cada faceta es una columna con **6 niveles, uno por liga**: 3ª FEB · 2ª FEB · 1ª FEB · ACB · Euroliga · NBA.
- El nivel de una liga se abre al **jugar en esa liga o en una superior**, y además pide un **atributo**. Dentro de una faceta hay que ir **en orden**: para el nivel 3 hace falta el 2.
- **Niveles 1–4 (hasta ACB): se pueden coger en las 3 facetas.** Es lo que te hace bueno en todo.
- **Niveles 5–6 (Euroliga y NBA, élite): solo en UNA faceta, tu especialización.** Se elige al comprar el primer movimiento de élite, con un aviso: «Tu especialización será Poste. Las otras facetas se quedan en el nivel ACB para siempre.»
- **Máximo al final:** 12 movimientos normales + 2 de élite = **14 de 18 (78 %)**. Nunca se tiene todo, y la élite marca qué eres.
- **Élite:** más acierto base (unos +3 por nivel) y efectos más marcados. Siguen teniendo **una ventaja y una debilidad** cada uno.
- **Precio en ★** según el nivel. Se ajusta midiendo para que, a ritmo normal, se compre **más o menos un movimiento por faceta y liga**, y llegues a la NBA sin poder haberlo comprado todo justo al entrar.
- No cambia: los 4 movimientos que llevas al partido, el plan de partido, «te lo esperan» (familias) y la maestría.
- Los 4 movimientos iniciales de cada posición no son del árbol: los tienes siempre.

## Propuesta de árbol (Sergi: revisa nombres, facetas y orden)
✓ = ya existe (a veces con el requisito bajado para que encaje en su nivel). El resto son nuevos.

**Base**

| Nivel · liga | Bote y penetración (Finalización) | Tiro | Dirección (Pase) |
|---|---|---|---|
| 1 · 3ª FEB | Parar y cruzar pierna ✓ | Tiro tras bloqueo | Pick and roll con lectura ✓ |
| 2 · 2ª FEB | Eurostep ✓ | Step-back de 3 ✓ | Pase sin mirar ✓ |
| 3 · 1ª FEB | Bombita (floater) | Crossover y triple | Pase picado en el bote |
| 4 · ACB | Penetración y doble paso | Tiro tras finta | Pick and roll de élite |
| 5 · Euroliga ★ | Spin y bandeja | Triple en transición de élite | Pase por la espalda |
| 6 · NBA ★ | Mate en carrera | Triple desde el logo | Asistencia imposible |

**Pívot**

| Nivel · liga | Poste (Finalización) | Aro y físico (Físico) | Tiro y pase (Tiro / Pase) |
|---|---|---|---|
| 1 · 3ª FEB | Reverso ✓ | Mate ✓ | Cara al aro ✓ |
| 2 · 2ª FEB | Juego de fuerza ✓ | Palmeo (rebote ofensivo) | Pase desde el poste ✓ |
| 3 · 1ª FEB | Gancho a la media vuelta | Mate con contacto | Pick and pop de 3 |
| 4 · ACB | Finta en el poste (dream shake) | Alley-oop | Poste alto creador |
| 5 · Euroliga ★ | Gancho del cielo | Mate destructor | Triple de pívot moderno |
| 6 · NBA ★ | Mate tras giro | Dominio de la pintura | Pívot director |

Ejemplo del final de una carrera de pívot con especialización en Poste: tiene todo el Poste (incluido el Mate tras giro de la NBA) y, en las otras dos facetas, hasta ACB: Alley-oop, Pick and pop de 3, Poste alto creador… **Es el mejor pívot y tiene un tiro decente.**

### Movimientos nuevos de la entrega 1 (aprobados por Sergi, 27/11/2026)
| | Tiro tras bloqueo (base · Tiro · nivel 1) | Palmeo (pívot · Aro y físico · nivel 2) |
|---|---|---|
| Qué es | Tu pívot te bloquea y tiras de 3 sin bote | Atacas el rebote del fallo y lo empujas dentro |
| Ventaja / debilidad | + contra grandes (el pívot rival se queda atrás) / − contra mucho Físico (pasan el bloqueo) | + contra pequeños (no llegan arriba) / − contra mucho Físico (te sacan del rebote) |
| Números | Triple, 36 %, 4 usos, pérdida 3 %, falta 2 %, zona +6, presión −2 | 2 puntos, 56 %, 4 usos, pérdida 3 %, falta 14 %, zona −4 (más flojo que el Mate, 62 %) |
| Requisito · precio | Tiro 60 · ★6 | Físico 66 · ★9 |
| «Te lo esperan» | Familia propia | Familia propia; movimiento normal (no depende de un fallo) |

Si al medir el pívot pasa del 65 % al llegar a 2ª FEB, se baja el acierto del Palmeo, no se tocan los rivales.

## Pestaña «Árbol» (nueva, entre Jugador y Liga)
- Arriba, el progreso: «Especialización: Poste · 9/14 movimientos · media 78».
- **3 columnas (facetas) × 6 filas (ligas)**, de abajo (3ª FEB) arriba (NBA), con líneas entre niveles. Las filas de élite van marcadas con ★ y una línea separadora.
- Estados de cada nodo:
  - **tuyo** (con su maestría);
  - **disponible** (★N);
  - **bloqueado por atributo** («Tiro 72, tienes 60»);
  - **bloqueado por liga** («se abre en ACB»);
  - **falta el anterior**;
  - **cerrado** (✖ élite de otra faceta, cuando ya tienes especialización).
- Al tocar un nodo se abre su ficha: qué hace, ventaja y debilidad, requisito, precio y maestría, con «Desbloquear ★N» y, si es el primer movimiento de élite, el aviso de especialización.
- **Solo se compra aquí.** El plan de partido deja de vender y enlaza al árbol.

## Migración
Las carreras actuales conservan los movimientos que tienen. Como algunos requisitos bajan, ninguno se pierde.

## Equilibrio (al programar)
- `tools/entry.mjs` en todas las ligas: quien llega a cada una gana el 50–65 %, ajustando `DIFF.leagueAdj`. En la 2ª FEB ya está medido: base 59 %, pívot 65 % (en el límite).
- Que el árbol no se acabe antes de la NBA y que, al llegar a ella, aún quede algo por comprar.
- Que la élite se note: con el mismo jugador, gana claramente más con sus 2 movimientos de élite que sin ellos.

## Criterios para cerrar la v4
- [ ] Un tester entiende sin ayuda las facetas y que la élite solo se puede tener en una.
- [ ] En cada liga hay algo nuevo que desbloquear.
- [ ] Quien llega a cada liga gana el 50–65 % (bot).
- [ ] El tester nota que su jugador de la NBA es mucho mejor que el de la 2ª FEB, y que es especialista en algo.

## Entregas
1. Facetas, niveles por liga y pestaña Árbol con los 10 movimientos actuales recolocados y los 2 nuevos que faltaban en los niveles 1–2 («Tiro tras bloqueo» del base y «Palmeo» del pívot): los niveles 1–2 quedan completos.
2. Los movimientos nuevos de los niveles 3–4 y el equilibrio hasta ACB.
3. La élite (niveles 5–6), la especialización y el equilibrio de Euroliga y NBA.
