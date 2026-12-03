# v9 · Decisiones que cuentan (propuesta de diseño)

> Estado: **en marcha**. Diseño aprobado por Sergi el 03/12/2026. **Entrega 1 (defensa con foco) programada**; entregas 2 y 3 pendientes.
> Los prototipos de la investigación (`prototipos-lab.zip`) no están en el repositorio: se guardaron en los archivos del proyecto.
> Fecha: 03/12/2026. Todos los números son **medidos** con simulación salvo donde pone «opinión».

## 1. El problema (medido en la v8)

Tres bots juegan miles de partidos. El **azar** elige jugada y defensa al azar. El **informado** no ve el % de acierto: lo percibe con un error de ±7 puntos, o usa solo lo visible. El **óptimo** lo sabe todo.

| v8 | 3ª FEB | ACB |
|---|---|---|
| Informado gana | 60,7 % | 60,6 % |
| Azar gana | 55,0 % | 54,0 % |
| **Brecha de habilidad** (informado − azar) | **5,7** | **6,6** |
| **Brecha de defensa** (mejor − peor defensa contra cada rival) | **2,4** | **3,0** |
| Puntos del SESE que salen de tus jugadas | 18 % | 14 % |
| Decisiones por partido | 9,7 | 8,9 |

Elegir bien apenas se nota, y la defensa es decorativa. El motivo: la defensa solo cambia las 2–3 posesiones clave del rival, y casi todos los puntos salen de los minutos simulados.

## 2. Objetivos que se fijaron antes de medir

- Brecha de habilidad **≥ 15**.
- Brecha de defensa **≥ 10**, sin una defensa que sea la mejor siempre.
- El informado gana el **50–65 %**.
- Tus jugadas, **≥ 35 %** de los puntos.
- **≤ 16** decisiones por partido (5 minutos).
- Ritmo de **1–2 temporadas** por ascenso.
- **Sin enseñar porcentajes.**

## 3. Qué se probó (tres familias, cada una en una copia aislada)

| Familia | Mejor variante | Brecha de habilidad 3ª FEB / ACB | Brecha de defensa | Qué aporta | Pega |
|---|---|---|---|---|---|
| **A · La defensa se premia** | A3: el rival tiene un *foco* (tiradores / juegan dentro / pierden balones) que coincide con su etiqueta visible el 70 % de las veces. Tu defensa también actúa en sus minutos simulados, ves un resumen al final de cada cuarto y puedes cambiar de defensa cada cuarto. | 15,2 / 17,0 | 13,8 / 16,0 | Casi toda la recompensa por defender bien | Quien ignora la defensa pierde bastante |
| **B · Jugar pesa más** | B3/B4: solo el 30 % de los minutos simulados, +1 posesión clave por cuarto, «te lo esperan» ×3 (21 % por uso) | ≈15 / ≈16 | — | Tus jugadas pasan del 18 % al 45–50 % de los puntos | **El marcador baja a la mitad** (~35–30) |
| **C · Leer sin %** | C1: antes de cada posesión, una pista de qué cierra el rival (dentro o fuera), fiable al 85 %. Atacar por el lado abierto da +30 %; por el cerrado, −35 % | 19,9 / 19,2 | — | Sustituye al % por una pista | **Opinión:** con 85 % y ±30 se vuelve una regla mecánica («ataca al lado contrario»). Es lo mismo que mirar el % con otra cara |

Lo descartado, medido: usos escasos (la brecha bajó a 5–8), «momentum» entre cuartos (no supera el ruido), zona y presión ×2 (+0–1).

## 4. Recomendación: la combinación (combo1)

**A3 + B3 + una C suave.** Cada pieza aporta algo distinto: quitándolas una a una, A da la defensa, B el peso del duelo y C la lectura jugada a jugada.

### Reglas
1. **El rival tiene un foco** (tiradores / juegan dentro / pierden balones). En la previa ves su **etiqueta**, que acierta el 70 % de las veces. Si tu defensa no frena su foco, su acierto sube 5 puntos en los minutos simulados y otros 5 en sus posesiones clave. Contra tiradores va la individual, contra los que juegan dentro la zona y contra los que pierden balones la presión.
2. **Después de cada cuarto ves un resumen** («os hacen daño desde fuera» / «frenados») y puedes **cambiar de defensa gratis**. Si lo frenas, el rival cambia de foco el 30 % de las veces.
3. **Se juega menos tiempo simulado** (30 %) y hay **una posesión clave más por cuarto**: unas 13–14 decisiones por partido.
4. **«Te lo esperan» resta 21 % por uso** (ahora resta 7): repetir es un error claro.
5. **Pista de lectura:** antes de cada ataque, una frase del tipo «su pívot no sale de la zona» o «salen a por los tiradores». Acierta el 70 %. Por el lado abierto +15, por el cerrado −15. Las jugadas llevan el icono **Dentro / Fuera / Pase** en lugar del %.
6. Rivales recalibrados: 3ª FEB −2 · 2ª −1 · 1ª +1 · ACB +2 · Euroliga +4 · NBA +5.

### Medido (150 partidos por cruce; 3 ejecuciones, dos del agente y una de comprobación mía)
| | 3ª FEB | ACB |
|---|---|---|
| Informado gana | 59,8–62,3 % | 60,9–61,7 % |
| Azar gana | 33,8–34,9 % | 36,8–37,5 % |
| **Brecha de habilidad** | **26–27,8** (antes 5,7) | **23,4–24,7** (antes 6,6) |
| **Brecha de defensa** | **9,7–12,7** (antes 2,4) | **12,4–12,8** (antes 3,0) |
| Tus jugadas, % de los puntos | 50 % | 43 % |
| Decisiones por partido | 13,7 | 12,9 |
| Temporadas por ascenso | 1,4–1,9 (antes 1,2–1,5) | NBA mediana T9–T10 en el 84–85 % de carreras (antes T8, 97 %) |
| Pruebas automáticas | 95 de 96. Falla «marcador realista» | |

Cumple todos los objetivos. La brecha de defensa queda **justo en el límite** en una ejecución de 3ª FEB (9,7). Subir el castigo de 5 a 6 la llevó a 14–17 en una prueba corta, todavía sin confirmar.

## 5. Riesgos y decisiones abiertas (para Sergi)

1. **Marcador a la mitad (~34–30). Decidido por Sergi (03/12/2026): se acepta.** Se cambia el umbral de la prueba «marcador realista» y se actualiza `docs/juego.md`.
2. **Castiga a quien no lee.** El bot que juega al azar baja del 55 % al 35 %. Un amigo nuevo que no entiende la etiqueta lo pasará mal. Opinión: hace falta una explicación clara en el primer partido (o una 3ª FEB más suave).
3. **El bot informado es una aproximación a un humano.** La prueba de verdad es un tester. Criterio propuesto: que el tester sepa decir **por qué** eligió cada defensa y cada jugada.
4. **Interfaz nueva:** la etiqueta del rival en la previa, el resumen al final del cuarto con el cambio de defensa, la pista antes del ataque, los iconos Dentro / Fuera / Pase sin %, y elegir la defensa **antes** de los minutos simulados del 1C.
5. **Ascenso algo más lento** y una NBA más dura. Está dentro del objetivo, pero hay que vigilarlo.
6. **ACB:** los equipos están muy igualados, y la etiqueta la decide casi siempre el tipo de firma de la estrella.
7. Es una ampliación grande para la regla de «una por versión». Propuesta de entregas: **(1)** defensa con foco y resumen por cuarto, que es la que más aporta; **(2)** más peso del duelo y «te lo esperan», con el arreglo del marcador; **(3)** pista y quitar el %. Cada entrega se mide y la prueba un tester.

## 6. Criterios para cerrar la v9

- **Con el bot:** brecha de habilidad ≥ 15 y brecha de defensa ≥ 10 en 3ª FEB y ACB, informado al 50–65 %, 1–2 temporadas por ascenso.
- **Con testers:** sabe explicar su elección de defensa; no echa de menos el %; el partido sigue durando ≤ 5 min.
- **Seguridad, aparte:** escapar el dorsal y validar la copia de seguridad al importarla.

## 7. Entrega 1 (03/12/2026): la defensa con foco
Programada según el punto 4, reglas 1 y 2, con el número de la variante A3 (foco +4 en los minutos simulados, no en las posesiones clave) porque sin las entregas 2 y 3 ya cumple los objetivos.
- Medido con el banco: brecha de habilidad 17,1 (3ª FEB) y 16,3 (ACB); brecha de defensa 14,7 y 15,3.
- El bot de las herramientas (`autoplay`) defiende como un jugador atento. Para mantener la NBA en el 50 %, Euroliga +5 → +4 y NBA +7 → +5.
- Detalle y medidas: `CHANGELOG.md` y `docs/juego.md`.

## 8. Material

`prototipos-lab.zip` contiene:
- `bench.mjs`, el banco común.
- `baseline.txt`, la v8 medida.
- `combo1` (recomendado) y `combo2` (sin pista).
- `varA3`, `varB4` y `varC1`, las mejores de cada familia.

Uso: `node bench.mjs combo1 150`.
