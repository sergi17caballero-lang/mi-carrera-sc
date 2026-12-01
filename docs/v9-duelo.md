# v9: el duelo de verdad

> Estado: **diseño aprobado por Sergi (01/12/2026). Entrega 1 (situaciones y usos) programada, sin publicar:** falta que Sergi la pruebe. La entrega 2 (defensa con sentido) no está empezada.
> Origen: Sergi nota que los partidos se parecen y que la carrera se hace larga. Esta versión ataca lo primero; lo segundo (metas de media carrera) queda en `IDEAS.md`.

## Por qué (medido antes, `tools/decisions.mjs`, bot)
| | 3ª FEB | 2ª FEB | 1ª FEB | ACB | Euroliga | NBA |
|---|---|---|---|---|---|---|
| Jugar bien / al azar (% de victorias) | 63 / 54 | 56 / 50 | 58 / 52 | 61 / 58 | 56 / 52 | 54 / 49 |
| Movimiento más usado | 57 % | 52 % | 47 % | 46 % | 47 % | 51 % |
| Movimientos distintos por partido | 2,4 | 2,5 | 2,7 | 3,1 | 3,0 | 2,8 |
| Usos sin gastar | 62 % | 62 % | 58 % | 55 % | 56 % | 58 % |

## Decidido por Sergi (01/12/2026)
| Tema | Decisión |
|---|---|
| Duración | **Ni un toque más que ahora** (descarta defender cada posesión) |
| Situaciones | Rótulo corto y % ya calculado, con ▲▼ |
| Usos | 40 % menos |
| Defensa (entrega 2) | Pista, no respuesta; estilos propuestos por Claude y revisados por Sergi |
| Dificultad | Premiar al que piensa: bien 50–65 %, al azar 45–50 % |

## Reglas
**1. Situaciones** (`src/data/situations.js`). En cada posesión tuya, la defensa rival hace una cosa, y cambia el % de tus movimientos:

| Rótulo | Dentro | Fuera | Pase | Sale en individual / zona / presión |
|---|---|---|---|---|
| Cierran la pintura | −18 | +11 | +5 | 20 / 50 / 15 % |
| Te saltan al tiro | +11 | −18 | +5 | 35 / 15 / 20 % |
| Te doblan | −11 | −11 | +18 | 15 / 10 / 40 % |
| Defensa normal | 0 | 0 | 0 | 30 / 25 / 25 % |

- Tipo: pase si asiste, es pick and roll o de lectura; si no, dentro o fuera según el movimiento. El tiro básico y cuatro movimientos mixtos (Aclarado, Jugador total, Fade away de espaldas y Fade away imparable) no cambian.
- Se guarda con el partido: recargar no la cambia.
- **Decisión de Claude, para revisar:** solo te doblan si llevas algún movimiento de pase. El escolta y el alero no tienen ninguno, y sin eso la situación solo les quitaba.

**2. Usos:** 8 → 5 · 6 → 4 · 4 → 3 (no 2: con cuatro movimientos de 2 habría 8 usos para 9–10 ataques). Siempre hay al menos 12.

**3. Defensa (entrega 2).** Tu plan cambia el acierto del rival en los minutos del equipo (cuartos 2º a 4º), como mucho ±6 %, respecto a la media de su liga: zona contra quien vive de dentro; presión contra quien pierde balones; individual, neutra. La previa da una pista en palabras, generada de los datos.

**4. Tiempos muertos (entrega 2).** Cortar la racha: −12 % → −20 %.

## Ajustes de la entrega 1
- Rivales: 3ª FEB −3 → −2 · 2ª FEB −2 → −1 · 1ª FEB +1 → +2 · ACB +1 → +3 · NBA +7 → +8.
- Escolta: Entrada lateral 53 → 56 % y Pas perdut 57 → 60 %.
- El bot lleva un plan variado (dentro, fuera y pase si puede) y ya cuenta con la situación.
- Corregido: la ventana de Lectura decía «+8 %» aunque la asistencia del base da +12 %.

## Medido en la entrega 1 (40 carreras por liga)
| | 3ª FEB | 2ª FEB | 1ª FEB | ACB | Euroliga | NBA |
|---|---|---|---|---|---|---|
| Jugar bien / al azar | 60 / 52 | 59 / 49 | 60 / 52 | 60 / 53 | 59 / 51 | 57 / 47 |
| Diferencia (antes → ahora) | 9 → 8 | 6 → 9 | 6 → 8 | 3 → 7 | 4 → 8 | 6 → 10 |
| Movimiento más usado | 46 % | 44 % | 41 % | 38 % | 38 % | 38 % |
| Movimientos distintos | 3,0 | 3,2 | 3,4 | 3,6 | 3,6 | 3,6 |

- **En 3ª FEB, decidir bien no pesa más que antes** (9 → 8, dentro del azar): el jugador nuevo solo tiene cuatro movimientos. Sí varía más (2,4 → 3,0).
- Jugador nuevo en 3ª FEB: 55–62 %. Al llegar: 2ª FEB 49–60 · 1ª FEB 55–66 · ACB 56–65 · Euroliga 57–63 · NBA 52–59.
- **Fuera de objetivo por poco:** escolta en 2ª FEB, 49 %; ala-pívot en 1ª FEB, 66 %. Se ajusta en la entrega 2, que vuelve a mover a todos los rivales.
- Ritmo: 1,3–1,5 temporadas por ascenso; NBA mediana T8. **Jugador hecho en la NBA (31 años): 73 % (antes 69).** No se puede endurecer con números: los rivales ya están en el tope, 99.
- Veteranos: cuidándose, 67 · 65 · 62 · 57 % de los 32 a los 35; posiciones a ≤10 puntos.
- Partido en el navegador: 15 toques (3 para empezar y 12 ataques, rival rápido), los mismos que antes.

## Criterios para cerrar la v9
- [ ] Jugar bien gana ≥10 puntos más que al azar en las 6 ligas; bien, 50–65 %; al azar, 43–52 %.
- [ ] El movimiento más usado no pasa del 45 % y se usan ≥3,5 distintos por partido. *(cumple de ACB a NBA)*
- [ ] Acertar la defensa en vez de fallarla cambia ≥6 puntos de media en cada liga, y ninguna defensa es la mejor contra más de 3 de los 5 rivales.
- [ ] Posiciones a ≤10 puntos, 1–2 temporadas por ascenso, veteranos a ≤10 puntos.
- [ ] Mismos toques que hoy y partidos de 5 minutos o menos.
- [ ] Un tester explica, sin ayuda, por qué eligió un movimiento distinto en dos posesiones y por qué eligió su defensa.
- [ ] Sergi o un tester dice que los partidos ya no se parecen.

## Entregas
1. **Situaciones y usos.** Programada.
2. **Defensa con sentido:** efecto en los minutos del equipo, pista en la previa, tiempos muertos, más carácter para los 25 equipos de 2ª FEB a NBA (tabla que revisa Sergi antes) y reequilibrio.

## Riesgos
- **«Basta con el % más alto»:** lo frenan los usos y «te lo esperan». Si el tester solo mira el %, se prueba enseñar flechas sin sumarlas al %.
- **Planes de un solo tipo de movimiento** pierden fuerza: es lo buscado, pero hay que vigilar a escolta y pívot.
- **La maestría sube más despacio** en el favorito, porque se usa menos.
