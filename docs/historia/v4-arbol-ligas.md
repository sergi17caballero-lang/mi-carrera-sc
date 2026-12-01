# v4: árbol por facetas y especialización

> 📦 **Documento histórico:** algunas reglas y números están superados. El juego de hoy está en [`../juego.md`](../juego.md).

> Estado: **diseño y tabla de movimientos aprobados por Sergi (27/11/2026).** Entrega 1 publicada y probada por un tester (todo bien, el árbol se entiende). **v4 cerrada (27/11/2026).** Entregas 1–3 hechas y probadas; además, el fin de carrera se reequilibró tras la prueba de Sergi.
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

### Entrega 2: aprobada por Sergi y programada (27/11/2026)
Aprobados tal cual: los 12 movimientos, el arreglo de las debilidades y la regla de «comparar con la liga». Precio: se mantienen ★12 y ★15, para que haya que elegir qué faceta mejorar en cada liga (se comprueba midiendo). Los números exactos se afinan con el bot, sin cambiar la ventaja ni la debilidad de ninguno.

**Problema medido (27/11/2026):** a partir de la 1ª FEB, la ventaja y la debilidad ya no cambian de un rival a otro.
- En 2ª FEB, un mismo movimiento varía entre 8 y 19 puntos según la estrella. En 1ª FEB, 0 (todos dan lo mismo contra las 5). En ACB, como mucho 6.
- **Causa:** todas las estrellas tienen Físico y Defensa de 70 o más, y el efecto ya está al máximo desde 70. Además, las 5 de 1ª FEB son escoltas.
- **Decisión de Sergi:** «mucho Físico» y «mucha Defensa» se miden **respecto a la media de las estrellas de su liga**, no respecto a 50. Se mantienen el peso (0,5 por punto) y el máximo (10 %).
- Hay que volver a medir 3ª y 2ª FEB, porque sus números cambiarán algo.
- **Al programar se vio que no bastaba**: las 5 estrellas de 1ª FEB tenían casi el mismo Físico y la misma Defensa. Por eso también:
  - las estrellas de 1ª FEB y ACB tienen perfiles propios, con la misma media que antes (revisados y aprobados por Sergi, 27/11/2026):
    - 1ª FEB: Teague F66 D78 · Littleson F70 D64 · Townes F80 D72 · Silverio F84 D66 · Jenkins F70 D80;
    - ACB: Luwawu-Cabarrot F86 D84 · Shorts F74 D72 · Guy F72 D70 · Martin F90 D80 · Jaworski F82 D80;
  - el peso sube de 0,5 a 1 por punto, porque ahora se compara entre estrellas parecidas.
- **Resultado:** en 1ª FEB, un movimiento cambia 8–18 puntos de un rival a otro (antes, 0). En ACB, 4–15 (el base, solo 4–8: a revisar en la entrega 3).

**Con qué llega el bot** (12 carreras, semilla 7):

| Al llegar a | Base | Pívot |
|---|---|---|
| 1ª FEB | Tiro 78 · Pase 78 · Fin 70 · Fís 60 · Def 78 · 5,3 de 6 movimientos · ★11 sin gastar | Tiro 61 · Pase 72 · Fin 78 · Fís 78 · Def 77 · 5,0 de 6 · ★8 |
| ACB | 84 · 84 · 76 · 66 · 84 · 5,8 de 6 · ★22 | 67 · 80 · 84 · 84 · 84 · 5,8 de 6 · ★16 |
| Euroliga | 90 · 90 · 88 · 82 · 90 · 6 de 6 · ★53 | 82 · 90 · 90 · 90 · 90 · 6 de 6 · ★46 |

**Arreglo de debilidades que nunca se aplicaban:**
- **Pick and roll con lectura:** de «− contra pequeños» a «− contra grandes» (el grande cierra el carril de la continuación).
- **Pase sin mirar:** de «− contra pequeños» a «− contra mucho Físico» (los físicos rápidos cortan la línea de pase).

**12 movimientos nuevos** (requisito: en el nivel 3, un poco por encima de lo que se trae de la 2ª FEB; en el nivel 4, un poco por encima del techo de la 1ª FEB, 84):

| Posición · faceta | Nivel | Movimiento | + / − | Números | Requisito · ★ |
|---|---|---|---|---|---|
| Base · Bote | 3 · 1ª FEB | Bombita (floater) | + grandes / − mucha Defensa | 2 pts · 58 % · 6 usos · zona +2 | Fin 76 · ★12 |
| Base · Bote | 4 · ACB | Penetración y doble paso | + mucha Defensa / − grandes | 2 pts · 58 % · 6 usos · faltas 20 % · zona −6 | Fin 80 · ★15 |
| Base · Tiro | 3 · 1ª FEB | Crossover y triple | + mucho Físico / − mucha Defensa | 3 pts · 37 % · 4 usos · zona +4 | Tiro 80 · ★12 |
| Base · Tiro | 4 · ACB | Tiro tras finta | + mucha Defensa / − grandes | 2 pts · 52 % · 6 usos · faltas 10 % | Tiro 86 · ★15 |
| Base · Dirección | 3 · 1ª FEB | Pase picado en el bote | + grandes / − mucho Físico | 2 pts · 64 % · 4 usos · pérdidas 10 % · asistencia | Pase 80 · ★12 |
| Base · Dirección | 4 · ACB | Pick and roll de élite | + mucho Físico / − grandes | 2 pts · 64 % · 6 usos · con lectura | Pase 86 · ★15 |
| Pívot · Poste | 3 · 1ª FEB | Gancho a la media vuelta | + pequeños / − mucha Defensa | 2 pts · 54 % · 6 usos | Fin 80 · ★12 |
| Pívot · Poste | 4 · ACB | Finta en el poste (dream shake) | + mucha Defensa / − pequeños | 2 pts · 58 % · 4 usos · faltas 16 % | Fin 86 · ★15 |
| Pívot · Aro | 3 · 1ª FEB | Mate con contacto | + mucha Defensa / − mucho Físico | 2 pts · 60 % · 4 usos · faltas 30 % | Fís 80 · ★12 |
| Pívot · Aro | 4 · ACB | Alley-oop | + mucho Físico / − pequeños | 2 pts · 68 % · 4 usos · pérdidas 10 % | Fís 86 · ★15 |
| Pívot · Tiro y pase | 3 · 1ª FEB | Pick and pop de 3 | + pequeños / − mucha Defensa | 3 pts · 34 % · 4 usos · zona +6 | Tiro 66 · ★12 |
| Pívot · Tiro y pase | 4 · ACB | Poste alto creador | + mucho Físico / − pequeños | 2 pts · 64 % · 4 usos · asistencia | Pase 82 · ★15 |

- **«Te lo esperan»:**
  - la Penetración y doble paso cuenta como penetración;
  - el Pick and roll de élite, como pick and roll;
  - el Gancho a la media vuelta, como gancho;
  - la Finta en el poste, como juego de poste;
  - el Mate con contacto, como continuación (igual que el Mate);
  - los demás, cada uno es su propia familia.
- **Pick and pop de 3 pide solo Tiro 66** porque el pívot llega con poco tiro: es lo que le da «un tiro decente».
- **Las ★:** el bot gana unas ★22 por liga, y los niveles 3–4 cuestan ★81 por posición, así que se compran 1–2 movimientos por liga. Decisión de Sergi: se mantiene, para que haya que elegir.

### Entrega 3: aprobada por Sergi y programada (27/11/2026)
Cambios respecto a la propuesta, decididos por Sergi tras medir (detalle en `CHANGELOG.md`):
- **Acierto:** +8 y +12 en lugar de +3 y +6 (en el base, +4 más).
- **Precio:** ★15 y ★20.
- **Defensa rival:** pesa igual que tu atributo (0,8), para que en Euroliga y NBA no llegue todo al 88 %.

Propuesta original:
**Con qué llega el bot:** a Euroliga, con ~90 en sus atributos fuertes; a la NBA, con ~95. Hoy gana el 73–77 % al llegar a Euroliga y el 78 % al llegar a la NBA (objetivo: 50–65 %).

**12 movimientos de élite.** Acierto: unos +3 respecto al nivel ACB de su faceta en Euroliga, y unos +6 en la NBA. Dentro de cada faceta no se repite ninguna combinación de ventaja y debilidad.

| Posición · faceta | Nivel | Movimiento | + / − | Números | Requisito · ★ |
|---|---|---|---|---|---|
| Base · Bote | 5 · Euroliga | Spin y bandeja | + mucho Físico / − mucha Defensa | 2 pts · 61 % · 6 usos · faltas 18 % | Fin 88 · ★20 |
| Base · Bote | 6 · NBA | Mate en carrera | + grandes / − mucho Físico | 2 pts · 66 % · 4 usos · faltas 24 % | Fin 94 · ★25 |
| Base · Tiro | 5 · Euroliga | Triple en transición de élite | + mucha Defensa / − mucho Físico | 3 pts · 40 % · 4 usos · presión +4 | Tiro 90 · ★20 |
| Base · Tiro | 6 · NBA | Triple desde el logo | + mucho Físico / − grandes | 3 pts · 41 % · 4 usos | Tiro 95 · ★25 |
| Base · Dirección | 5 · Euroliga | Pase por la espalda | + mucho Físico / − mucha Defensa | 2 pts · 68 % · 4 usos · asistencia | Pase 90 · ★20 |
| Base · Dirección | 6 · NBA | Asistencia imposible | + grandes / − mucha Defensa | 2 pts · 72 % · 4 usos · asistencia | Pase 95 · ★25 |
| Pívot · Poste | 5 · Euroliga | Gancho del cielo | + mucha Defensa / − mucho Físico | 2 pts · 60 % · 6 usos · la zona casi no lo frena | Fin 90 · ★20 |
| Pívot · Poste | 6 · NBA | Mate tras giro | + mucho Físico / − pequeños | 2 pts · 66 % · 4 usos · faltas 22 % | Fin 95 · ★25 |
| Pívot · Aro | 5 · Euroliga | Mate destructor | + mucho Físico / − mucha Defensa | 2 pts · 70 % · 4 usos · faltas 26 % | Fís 90 · ★20 |
| Pívot · Aro | 6 · NBA | Dominio de la pintura | + mucha Defensa / − pequeños | 2 pts · 66 % · 6 usos · faltas 24 % | Fís 95 · ★25 |
| Pívot · Tiro y pase | 5 · Euroliga | Triple de pívot moderno | + pequeños / − mucho Físico | 3 pts · 38 % · 4 usos · zona +6 | Tiro 80 · ★20 |
| Pívot · Tiro y pase | 6 · NBA | Pívot director | + mucha Defensa / − mucho Físico | 2 pts · 70 % · 4 usos · asistencia | Pase 95 · ★25 |

- **«Te lo esperan»:**
  - el Gancho del cielo cuenta como gancho;
  - el Mate tras giro, como juego de poste;
  - el Mate destructor, como continuación;
  - los demás, cada uno es su propia familia.
- **Especialización:**
  - se elige al comprar el primer movimiento de élite;
  - antes de comprar sale el aviso «Tu especialización será Poste. Las otras facetas se quedan en el nivel ACB para siempre»;
  - después, la élite de las otras dos facetas sale como **cerrada** (✖);
  - arriba del árbol: «Especialización: Poste · 9/14 movimientos».
- **Precio:** con ★20 y ★25, los 2 de élite suman ★45, unas 2 ligas de ★. Hay que medir si el bot llega a comprarlos.
- **Equilibrio:** se ajusta `DIFF.leagueAdj` de Euroliga y NBA, sin tocar los movimientos, hasta el 50–65 %. Después se comprueba que el mismo jugador gana claramente más con sus 2 de élite que sin ellos.
- **Base en ACB:** hoy nota poco al rival (4–8 puntos de un rival a otro). Se revisa al medir.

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
- [x] Un tester entiende sin ayuda las facetas y que la élite solo se puede tener en una (27/11/2026).
- [x] En cada liga hay algo nuevo que desbloquear (6 niveles, uno por liga).
- [x] Quien llega a cada liga gana el 50–65 % (bot): 49–64 % al llegar y, en la NBA, 60–69 % en las temporadas siguientes, con rivales que se refuerzan cada verano (27/11/2026).
- [x] El tester nota que su jugador de la NBA es mucho mejor que el de la 2ª FEB, y que es especialista en algo (Sergi: «está bien»; pidió que el final no fuera tan fácil, y se arregló).

## Entregas
1. Facetas, niveles por liga y pestaña Árbol con los 10 movimientos actuales recolocados y los 2 nuevos que faltaban en los niveles 1–2 («Tiro tras bloqueo» del base y «Palmeo» del pívot): los niveles 1–2 quedan completos.
2. Los movimientos nuevos de los niveles 3–4 y el equilibrio hasta ACB.
3. La élite (niveles 5–6), la especialización y el equilibrio de Euroliga y NBA.
