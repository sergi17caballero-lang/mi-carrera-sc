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
| `docs/v5-menu.md` | **v5 (actual):** menú principal, «Mi jugador» y personalización |
| `docs/v6-videojuego.md` | **v6 (rama `v6-videojuego`):** salto a videojuego (dirección de arte, equipos y contrato del muñeco) |
| `src/data/features.js` | Interruptores de la v1 (solo base y pívot, tienda y ramas ocultas) |

## Estado (27/11/2026)
- **v1 ✅** 3ª FEB con base y pívot · **v2 ✅** árbol de movimientos y maestría · **v3 ✅** 2ª FEB con perfiles de las estrellas.
- **v4: árbol por facetas** (`docs/v4-arbol-ligas.md`). Diseño **aprobado por Sergi**: 3 facetas por posición × 6 niveles (uno por liga); hasta ACB se avanza en todas; la élite (Euroliga y NBA) solo en una, tu especialización; como mucho 14 de 18 movimientos.
- **Entrega 1 de la v4 hecha (27/11/2026)**: facetas (`src/data/tree.js`), niveles por liga, pestaña «Árbol» y los niveles 1–2 completos (10 movimientos recolocados + «Tiro tras bloqueo» y «Palmeo»). Falta publicarla y que la pruebe un tester.
- **Entrega 1 probada por un tester:** todo bien y el árbol se entiende. **Entrega 2 hecha (27/11/2026)**: niveles 3–4, la ventaja y la debilidad comparadas con la media de la liga, perfiles de estrellas de 1ª FEB y ACB.
- **Entrega 3 hecha (27/11/2026)**: élite y especialización (definitiva, ★15/★20). La defensa rival pesa igual que tu atributo (`DIFF.defW` 0,8) y todas las ligas están en el 53–64 %.
- **v4 ✅ cerrada (27/11/2026)**, tras la prueba de Sergi. Al final se añadió que en Euroliga y NBA, si dominas, los rivales se refuerzan cada verano (`DIFF.lateGrowth`), y que simular resta fuerza (`DIFF.simPen`).
- **v5 en diseño: menú principal, «Mi jugador» y personalización** (`docs/v5-menu.md`), diseño aprobado; entrega 1 publicada (Inicio, barra abajo, Opciones, Cómo se juega) y entrega 2 hecha (Mi jugador: ficha, estadísticas y palmarés). La 3 (personalización) se hizo en la v6. 3 entregas: menú y barra; Mi jugador; personalización.
- **v6 en la rama `v6-videojuego`: salto a videojuego** (`docs/v6-videojuego.md`). Hecho la noche del 27/11/2026 por equipos de agentes (Interfaz, Arte de pista, Personalización) con revisor de calidad. **No está publicado**: Sergi revisa el antes y el después y decide si se fusiona con `main`.
- Pendientes con testers: una temporada entera de 2ª FEB (v3), y saber si el tester entiende qué movimiento domina más (maestría).

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local (`tools/serve.mjs`): enseña la dirección para el ordenador y para el móvil |
| `npm test` | Pruebas automáticas (`tests/*.test.mjs`) |
| `npm run check` | Tipos (necesita `npm install -g typescript`) |
| `npm run build` | Genera `dist/index.html`, un solo archivo |
| `npm run all` | Las tres cosas anteriores |
| `npm run balance` · `node tools/ladder.mjs` · `node tools/entry.mjs` · `node tools/career.mjs` | Medición del equilibrio con el bot |
