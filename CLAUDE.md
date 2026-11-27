# Mi carrera SC · guía para Claude

RPG de baloncesto por turnos (estilo Pokémon) para el SESE y amigos: tu jugador sube de 3ª FEB a la NBA. Web sin dependencias, en el móvil primero.
Responsable: Sergi. Público: amigos del club (no se publica fuera; si algún día se hace, hay que inventar los nombres reales).

## Cómo hablar con Sergi
- **En español, claro y sin tecnicismos.** Explica qué cambia al jugar, no cómo está hecho el código, salvo que lo pida.
- Actúa como **asesor crítico**: no le des la razón por defecto, señala riesgos y contradicciones, distingue datos medidos de opiniones y propón la alternativa mejor cuando la haya.
- Cuando haya una decisión de diseño, **pregunta con opciones** y una recomendada, en vez de decidir solo.

## Reglas de trabajo acordadas (importantes)
1. **Una sola ampliación por versión.** Las ideas nuevas se apuntan en `IDEAS.md` (diseñar está permitido; programar fuera de la versión actual, no).
2. **Primero se diseña y Sergi revisa; después se programa.** Los diseños de cada versión están en `docs/`.
3. **Cada versión tiene criterios comprobables** (con testers reales y con el bot) y se cierra cuando se cumplen. Se entrega por partes; cada entrega se publica y la prueba un tester.
4. **Medir antes y después** de cualquier cambio de equilibrio:
   - `npm run balance`: % de victorias de un jugador nuevo por posición en 3ª FEB. **Objetivo: 50–65 %**, base y pívot a ≤10 puntos.
   - `node tools/ladder.mjs 20 15`: temporadas por ascenso. **Objetivo: 1–2.**
   - `node tools/entry.mjs <liga> 16 40`: cuánto gana quien acaba de ascender a una liga (semilla fija, sirve para comparar dos versiones). **Objetivo: 50–65 %.**
   - Los ajustes son números en `src/data` (sobre todo `src/data/difficulty.js`), no lógica nueva.
5. **Arquitectura:** `src/data` (datos), `src/core` (reglas, sin pantalla), `src/ui` (solo pinta). El motor nunca toca la pantalla y la interfaz nunca decide reglas. Sin dependencias; tipos con `// @ts-check` y `src/types.d.ts`.
6. **Antes de cada commit:** `npm run all` (tipos + pruebas + construcción). Comprobar en el navegador lo que cambie en pantalla (Playwright con un móvil emulado, o `npm run dev`).
7. Cada cambio queda apuntado en `CHANGELOG.md`, y el estado de la versión en su documento de `docs/` y en `IDEAS.md`.
8. Al subir a `main`, GitHub Actions pasa las pruebas y publica en https://sergi17caballero-lang.github.io/mi-carrera-sc/.

## Dónde está cada cosa
| Documento | Qué tiene |
|---|---|
| `IDEAS.md` | Hoja de ruta por versiones, ideas aparcadas y decisiones pendientes |
| `CHANGELOG.md` | Qué se hizo en cada versión y lo que se midió |
| `docs/diseno.md` | Diseño original completo (partido, progresión, ligas, rivales) |
| `docs/plan-v1.md` | Replanificación y v1 (objetivo, fases, criterios) |
| `docs/v2-arbol-movimientos.md` | v2: ventaja y debilidad por movimiento, plan de partido, compra con ★, maestría |
| `docs/v4-arbol-ligas.md` | v4: árbol por facetas y especialización (cerrada) |
| `docs/v5-menu.md` | v5: menú principal, «Mi jugador» y personalización |
| `docs/v6-videojuego.md` | **v6 (actual, publicada):** salto a videojuego (dirección de arte, equipos de agentes y contrato del muñeco `drawPlayer`) |
| `src/data/features.js` | Interruptores de la v1 (solo base y pívot, tienda y ramas ocultas) |

## Estado (28/11/2026, al cerrar la sesión)
- **v1 ✅** 3ª FEB · **v2 ✅** árbol de movimientos y maestría · **v3 ✅** 2ª FEB con perfiles · **v4 ✅** árbol por facetas y especialización (etiquetas `v4.0` y `v4.1`; la v4.0 apunta por error a la versión anterior al arreglo del final de carrera, la v4.1 es la buena).
- **v5** (`docs/v5-menu.md`): menú principal, «Mi jugador» (ficha, estadísticas, palmarés) y personalización. **Publicada.**
- **v6: salto a videojuego** (`docs/v6-videojuego.md`). **Publicada en `main` la madrugada del 28/11/2026** a petición de Sergi («publica lo que ya está hecho»), antes de que el revisor puntuara la última ronda. Hecha por equipos de agentes (Interfaz, Arte de pista, Personalización) y un revisor de calidad, en 3 rondas:
  - **Ronda 1:** notas de 6,5 a 8,5 y 7 fallos (todos arreglados).
  - **Ronda 2:** casi todo en 8–8,5; Aspecto y el Inicio en ordenador, en 9.
  - **Ronda 3:** postura atlética, partido a pantalla completa en ordenador, final con panel de estadísticas, portada y copias con guía, tablas de retransmisión, barra superior coherente. **Sin puntuar.**
  - 76 pruebas; sin cambios de reglas (jugador nuevo, base ~57–59 % y pívot ~63,5 %); peso 275 KB (límite de 290 KB, subido por Claude desde 260).
- **Pendiente para la próxima sesión (por orden):**
  1. **Cerrar la v6:** que el revisor puntúe la ronda 3 (los guiones de capturas `capture.mjs`, `capture3.mjs` y `anim2.mjs` estaban en la carpeta temporal de la sesión y pueden haberse borrado; si no están, rehacerlos). Si alguna pantalla queda por debajo de 9, otra ronda. Después, etiqueta `v6.0` y criterios en `docs/v6-videojuego.md`.
  2. **Página «antes y después»** para Sergi, con las capturas de la v5 y de la v6 lado a lado. Las del antes se pueden rehacer con la etiqueta `v4.1` o el commit `cabb0c2` (v5 entrega 2).
  3. **Que un tester pruebe la v6:** menú, partido, Aspecto y el nuevo Árbol.
  4. **Sin subir:** `docs/resumen-para-ia.md` (Sergi pidió no subirlo). Está desfasado: no incluye la v6.
- **Pendientes antiguos con testers:** una temporada entera de 2ª FEB (v3), y saber si se entiende la maestría.
- **Ideas para después (en `IDEAS.md`):** edad y retiro (daría un final a la carrera), el resto de posiciones (escolta, alero, ala-pívot), los perfiles de las estrellas de Euroliga y NBA.

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local (`tools/serve.mjs`): enseña la dirección para el ordenador y para el móvil |
| `npm test` | Pruebas automáticas (`tests/*.test.mjs`) |
| `npm run check` | Tipos (necesita `npm install -g typescript`) |
| `npm run build` | Genera `dist/index.html`, un solo archivo |
| `npm run all` | Las tres cosas anteriores |
| `npm run balance` · `node tools/ladder.mjs` · `node tools/entry.mjs` · `node tools/career.mjs` | Medición del equilibrio con el bot |
