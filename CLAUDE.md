# Mi carrera SC · guía para Claude

RPG de baloncesto por turnos (estilo Pokémon) para el SESE y amigos: tu jugador sube de 3ª FEB a la NBA. Web sin dependencias, en el móvil primero.
Responsable: Sergi. Público: amigos del club (no se publica fuera; si algún día se hace, hay que inventar los nombres reales).

## Al empezar una sesión
1. Lee **este archivo** y **`docs/juego.md`** (cómo es el juego hoy). Con los dos basta para ponerse al día.
   Si existe **`HANDOFF.md`**, léelo también: dice dónde se quedó la última sesión.
2. Lee `IDEAS.md` si vais a decidir qué toca, y el documento de la versión actual si vais a tocarla.
3. `docs/historia/` solo hace falta para saber **por qué** se decidió algo. Puede tener reglas antiguas: no te fíes de ella para saber cómo es el juego.

## Cómo hablar con Sergi
- **En español, claro y sin tecnicismos.** Explica qué cambia al jugar, no cómo está hecho el código, salvo que lo pida.
- Actúa como **asesor crítico**: no le des la razón por defecto, señala riesgos y contradicciones, distingue datos medidos de opiniones y propón la alternativa mejor cuando la haya.
- Cuando haya una decisión de diseño, **pregunta con opciones** y una recomendada, en vez de decidir solo.

## Reglas de trabajo acordadas (importantes)
1. **Una sola ampliación por versión.** Las ideas nuevas se apuntan en `IDEAS.md` (diseñar está permitido; programar fuera de la versión actual, no).
2. **Primero se diseña y Sergi revisa; después se programa.** El diseño de la versión actual está en `docs/`; los anteriores, en `docs/historia/`.
3. **Cada versión tiene criterios comprobables** (con testers reales y con el bot) y se cierra cuando se cumplen. Se entrega por partes; cada entrega se publica y la prueba un tester.
4. **Medir antes y después** de cualquier cambio de equilibrio:
   - `npm run balance`: % de victorias de un jugador nuevo por posición en 3ª FEB. **Objetivo: 50–65 %**, las cinco posiciones a ≤10 puntos.
   - `node tools/ladder.mjs 20 15`: temporadas por ascenso. **Objetivo: 1–2.**
   - `node tools/entry.mjs <liga> 16 40`: cuánto gana quien acaba de ascender a una liga (semilla fija, sirve para comparar dos versiones). **Objetivo: 50–65 %.**
   - Los ajustes son números en `src/data` (sobre todo `src/data/difficulty.js`), no lógica nueva.
5. **Arquitectura:** `src/data` (datos), `src/core` (reglas, sin pantalla), `src/ui` (solo pinta). El motor nunca toca la pantalla y la interfaz nunca decide reglas. Sin dependencias; tipos con `// @ts-check` y `src/types.d.ts`.
6. **Antes de cada commit:** `npm run all` (tipos + pruebas + construcción). Comprobar en el navegador lo que cambie en pantalla (Playwright con un móvil emulado, o `npm run dev`). **Peso: 320 KB orientativos**; se puede superar sin que sea excesivo, avisando a Sergi (01/12/2026).
7. Cada cambio queda apuntado en `CHANGELOG.md`, y el estado de la versión en su documento de `docs/` y en `IDEAS.md`. **Si cambia una regla o un número del juego, se actualiza `docs/juego.md` en el mismo commit.**
8. Al subir a `main`, GitHub Actions pasa las pruebas y publica en https://sergi17caballero-lang.github.io/mi-carrera-sc/.

## Dónde está cada cosa
Cada dato vive en **un solo sitio**; los demás documentos enlazan a él.

| Documento | Qué tiene |
|---|---|
| `docs/juego.md` | **Cómo es el juego hoy:** reglas, números, posiciones, árbol, ligas, pantallas, dónde se cambia cada cosa, glosario e ideas descartadas |
| `HANDOFF.md` | Traspaso temporal: dónde nos quedamos, qué falta y qué no cumple. Se borra al cerrar la versión |
| `IDEAS.md` | Qué falta: hoja de ruta, pendientes, decisiones abiertas e ideas aparcadas |
| `CHANGELOG.md` | Qué se hizo en cada versión y lo que se midió |
| `README.md` | Instalar, comandos, estructura del código y publicar |
| `docs/v9-duelo.md` | Versión actual (v9): decisiones, reglas, medidas y criterios |
| `docs/playtest-plantilla.md` | Hoja de notas para testers |
| `docs/historia/` | Diseños cerrados (original y v1–v8). El documento de la versión actual va en `docs/` |

## Estado (01/12/2026)
- **Cerradas:** v1 a v8 (la v5 se publicó por partes y su última entrega se hizo en la v6). Etiquetas: `v1.0`, `v2.0`, `v3.0`, `v4.1` (la `v4.0` apunta por error a una versión anterior), `v6.0`, `v7.0` y `v8.0`.
- **Publicada: v8.0, edad y retiro.** Cerrada el 01/12/2026: probada y aprobada por Sergi. 96 pruebas, 318 KB.
- **En marcha: v9, el duelo de verdad.** Entrega 1 (situaciones y usos) programada en la rama `v9-duelo`, **sin publicar**: falta que Sergi la pruebe (103 pruebas, 320 KB). Entrega 2 (defensa con sentido): antes de programarla, Sergi revisa la tabla de estilos de los equipos.
- **Pendientes y riesgos:** en `IDEAS.md`.

## Al cerrar una sesión
1. Actualiza «Estado» aquí (solo lo actual y con fecha: el historial va al `CHANGELOG.md`).
2. Actualiza los pendientes de `IDEAS.md` y, si cambió una regla, `docs/juego.md`.
3. Al **cerrar una versión**: etiqueta en Git, su documento pasa a `docs/historia/` y se añade a su índice.

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local (`tools/serve.mjs`): enseña la dirección para el ordenador y para el móvil |
| `npm test` | Pruebas automáticas (`tests/*.test.mjs`) |
| `npm run check` | Tipos (necesita `npm install -g typescript`) |
| `npm run build` | Genera `dist/index.html`, un solo archivo |
| `npm run all` | Las tres cosas anteriores |
| `npm run balance` · `node tools/ladder.mjs` · `node tools/entry.mjs` · `node tools/career.mjs` | Medición del equilibrio con el bot |
