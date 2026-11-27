# Ideas aparcadas

> **Regla estricta:** nada de esta lista se programa hasta cerrar la v1.
> v1 = un amigo del SESE abre un enlace en el móvil, crea un base o un pívot y juega una temporada entera de 3ª FEB sin que nadie le explique nada. Al acabar quiere jugar otra.
>
> Una idea nueva solo se apunta aquí: una línea, de dónde viene y qué problema resuelve.
>
> **Diseñar está permitido.** Puedes desarrollar aquí una idea todo lo que quieras, con reglas, números y ejemplos. Lo que no se hace es programarla hasta que le toque su versión.

## Hoja de ruta por versiones

| Versión | Contenido | Se empieza cuando… |
|---|---|---|
| v1 ✅ | 3ª FEB, base y pívot | Cerrada el 26/11/2026 |
| v2 ✅ | Árbol de movimientos y maestría (`docs/v2-arbol-movimientos.md`) | Cerrada el 26/11/2026 |
| v3 ✅ | 2ª FEB: perfiles de las estrellas, estilos y firmas revisados | Cerrada el 26/11/2026 (falta que un tester juegue una temporada entera) |
| v4 | **Árbol por facetas**: pestaña Árbol, 3 facetas × 6 ligas, todo hasta ACB y élite solo en tu especialización (`docs/v4-arbol-ligas.md`) | ✅ Cerrada el 27/11/2026 |
| v5 | **Menú principal, «Mi jugador» y personalización** (`docs/v5-menu.md`) | Entregas 1 y 2 publicadas; la 3 (personalización) se hizo dentro de la v6 |
| v6 | **Salto a videojuego** (`docs/v6-videojuego.md`): gráficos, menús y personalización | ✅ Cerrada (`v6.0`, 28/11/2026): probada y aprobada por Sergi |
| v7 | **Las cinco posiciones** (`docs/v7-posiciones.md`): escolta, alero y ala-pívot con árbol, papel propio en el partido, perfiles y guía | Publicada el 27/11/2026 para los testers; falta su prueba y decidir el límite de peso |
| v8 (idea) | **Salto al 3D** de la pista y los jugadores (pedido por Sergi en la misión autónoma; aplazado por él) | Después de cerrar la v7 |

## Decisiones que se tomarán con lo que se vea jugando (fases 2–3)

| Pregunta | Cómo se decide |
|---|---|
| ¿La 3ª FEB es demasiado fácil? (ahora se ganan unos 2 de cada 3 partidos) | Mi temporada y las de los testers; objetivo 50–65 % |
| ¿Sobran los ataques que no usa el bot? | Notas de las partidas: «ataques que no he usado» |
| ¿Liga o mapa «ganar a cada equipo»? | Pregunta a los testers: «¿mirabas la clasificación?» |
| ¿Playoff a partido único o al mejor de 3? | Si los testers lo viven como injusto |
| **¿Los usos sirven de algo?** Un base empieza con 26 usos, pero un partido solo tiene unos 12 ataques tuyos (medido con un bot en el navegador). No se pueden agotar, así que lo que de verdad limita es «te lo esperan». | Notas de las partidas: «¿me he quedado sin usos alguna vez?» |

## Ocultas en la v1 (ya programadas; se vuelven a activar en `src/data/features.js`)

- ~~Escolta, alero y ala-pívot~~: activadas y reequilibradas en la v7.
- Tienda de estrellas
- Elección de rama (sin ella, los ataques de las dos ramas se desbloquean entrenando; decidir en la v2 si la elección definitiva aporta algo)
- 2ª FEB → NBA (el código está, pero no se ajusta ni se prueba en la v1)

## Gráficos y animaciones (aparcado el 26/11/2026, candidato a v3)

Ahora: muñecos SVG hechos con código (`src/ui/scene.js`, unas 75 líneas) y animaciones CSS (`src/styles.css`). El juego pesa unos 150 KB.
Mejorarlos solo toca `src/ui`: no obliga a rehacer las reglas ni nada de lo que se haga antes.

| Opción | Qué es | Riesgo |
|---|---|---|
| 1. Mejorar lo que hay (recomendada para empezar) | Poses según el movimiento (tiro, entrada, mate, reverso), animación propia por jugada, pista más bonita | Bajo: solo código, sigue siendo ligero |
| 2. Ilustraciones dibujadas | Imágenes de verdad para jugadores y pista | Alto: hace falta quien dibuje con un estilo coherente, pesan más; si las genera una IA, revisar los derechos |
| 3. Sonido | Bote, red, público | Medio |

Ningún tester se ha quejado de los gráficos. Pasan a ser importantes si se publica fuera del círculo de amigos (y entonces también hay que inventar los nombres).

## Ampliaciones aparcadas

| Idea | Origen |
|---|---|
| Quinteto ideal como premio | Diseño (sin implementar) |
| Revisar estilos y ataques firma de la 2ª FEB | Pendiente de Sergi |
| Rasgos que nunca se aplican en los movimientos iniciales del base: la ventaja de Penetración («contra pequeños») y la debilidad de Triple tras bote («contra pequeños»). Los del árbol (Pick and roll con lectura y Pase sin mirar) se arreglan en la entrega 2 de la v4 | Encontrado al diseñar la entrega 1 de la v4 (27/11/2026) |
| Compañeros de equipo con atributos y fichajes en el SESE | Diseño §13 |
| Faltas personales del jugador | Diseño §13 |
| Sonido (ver «Gráficos y animaciones») | Diseño §13 |
| Aspecto del jugador personalizable | Diseño §13 |
| Niveles de dificultad seleccionables | Diseño §13 |
| Minijuego de tiros libres | Diseño §13 |
| Estadísticas de eficiencia por ataque | Diseño §13 |
| Catalán | Diseño §13 |
| Edad, pico de rendimiento y retiro. Además daría un final a la carrera: hoy, tras ser campeón de la NBA, el juego sigue sin fin (apuntado por Sergi, 27/11/2026) | Diseño §13 |
| Inventar nombres de equipos y jugadores (solo si se publica fuera del círculo de amigos) | Diseño §5 |

- **Animaciones propias de cada recurso técnico** (pinoy step, fade away, step back…): ahora todos usan las poses que ya hay. Encaja con el salto al 3D.
