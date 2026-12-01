# v6: salto a videojuego (dirección de arte y plan)

> 📦 **Documento histórico:** algunas reglas y números están superados. El juego de hoy está en [`../juego.md`](../juego.md).

> Estado: **cerrada ✅ (etiqueta `v6.0`, 27/11/2026).** Sergi la probó y la dio por buena («está perfecta», «trabajo excelente»). Encargo original (de Sergi, 27/11/2026: «hazle el salto a videojuego: mejores gráficos, menú con sentido, mucha más calidad; que se asemeje al NBA 2K»).
> No se publica hasta que Sergi vea el antes y el después. Las reglas del partido no cambian: el bot debe medir lo mismo que en la v5.
> **Inspirado en, no copia de:** se toma la *sensación* de un videojuego de baloncesto moderno (retransmisión de televisión, cartas de jugador con su media, menú principal de consola). No se copian logos, nombres, pantallas ni el aspecto concreto de ningún juego comercial.

## Objetivo
Que al abrirlo parezca **un videojuego de baloncesto** y no una web: pantalla de título, menú principal con peso visual, pista con ambiente y jugadores que parecen atletas, marcador de retransmisión y animaciones con impacto.

## Dirección de arte: «Pabellón de noche, retransmisión en directo»
- **Fondo:** oscuro y profundo, con un degradado y luces de pabellón: `--bg #0a0e16`, paneles `#121826`/`#182033`, líneas `#26324a`.
- **Colores:**
  - **SESE:** azul eléctrico `#2f6bff` (oscuro `#1f4fa3`) y blanco.
  - **Acento de acción (balón):** naranja `#ff6a1a`.
  - **Oro (★, media alta, élite):** `#f5b301`.
  - **Bien / mal:** `#2fd27a` y `#ff4d5e`.
- **Tipografía:**
  - **Titulares:** *Saira Condensed* 800, MAYÚSCULAS, a menudo en cursiva o inclinadas (`transform: skewX(-8deg)`), como los rótulos de televisión.
  - **Texto:** *Inter*.
  - **Números grandes:** Saira Condensed con cifras tabulares.
- **Formas:**
  - paneles con esquinas cortadas o inclinadas (`clip-path`), franjas de color diagonales y brillos suaves (`box-shadow` de color);
  - nada de «tarjeta web blanca con borde gris».
- **Media del jugador:** placa grande tipo «carta» (el número de la media en grande, con color por nivel: bronce < 60, plata 60–74, oro 75–89, élite ≥ 90).
- **Movimiento:**
  - transiciones cortas (150–250 ms) al cambiar de pantalla;
  - en la pista, golpes de cámara (sacudida en mates o triples), estela del balón y destellos;
  - respetar `prefers-reduced-motion`.
- **Modo claro:** el juego es oscuro por naturaleza. El modo claro existe (Opciones), pero puede ser una versión clara de la misma estética; lo importante es que el oscuro sea excelente.
- **Móvil primero (390 px):** botones grandes, sin moverse de lado. En ordenador, aprovechar el ancho.

## Pantallas
1. **Portada:**
   - logo «MI CARRERA SC» con la pista dibujada al fondo y luces;
   - las 3 ranuras como «partidas guardadas» (carta con el muñeco, la liga y la media);
   - «Nueva carrera» con la elección de base o pívot como cartas grandes.
2. **Menú principal (Inicio):**
   - héroe con tu jugador grande, su media en placa y la liga;
   - el botón **JUGAR** enorme con el rival (escudo con sus colores) y «Simular» al lado;
   - mosaicos grandes con icono o ilustración: Modo carrera, Mi jugador, Árbol, Liga y Opciones;
   - la barra inferior como la de una consola.
3. **Mi jugador:** carta de jugador al estilo cromo (media, posición, atributos con barras), Estadísticas y Palmarés con aspecto de retransmisión.
4. **Árbol, Liga y Temporada (mapa):** la misma estética (paneles oscuros, rótulos inclinados) y el mapa con más ambiente de pista.
5. **Plan de partido:** «previa» de televisión: tú contra la estrella rival, cara a cara, con sus datos, y los movimientos como cartas de acción.
6. **Partido:**
   - marcador de retransmisión arriba (abreviaturas, cuarto, posesiones y tiempos muertos);
   - la pista en perspectiva con público, luces y jugadores con cuerpo (cabeza, pelo, camiseta con número, pantalón, zapatillas, sombras);
   - jugadas con arco del balón, red que se mueve y texto de impacto;
   - los movimientos como **cartas de acción** con el % en un anillo y la ventaja o la debilidad en color.

## Reglas técnicas (para todos los agentes)
- Sin dependencias ni imágenes externas: todo en SVG o CSS hecho con código. Solo las fuentes de Google que ya se usan.
- `// @ts-check` y `npm run all` sin errores. No cambiar nada de `src/core` ni de `src/data`, salvo lo que diga su encargo.
- **Enganches que no se pueden romper** (los usan las pruebas, `main.js` y las capturas): los atributos `data-go`, `data-tab`, `data-new`, `data-npos`, `data-slot`, `data-del`, `data-plan`, `data-plan2`, `data-atk`, `data-read`, `data-tm`, `data-tmk`, `data-up`, `data-eq`, `data-pk`, `data-buymove`, `data-tnode`, `data-psub`, `data-psub-go`, `data-theme-set`, `data-node`, `data-branch`, `data-bkslot`; los ids de `index.html` que usa `matchView.js`/`scene.js`; y la clase `.bnav`.
- Peso: el juego publicado debería quedar por debajo de **260 KB**.

## Equipo y reparto (ingeniero jefe: Claude)
| Equipo | Encargo | Archivos que son suyos |
|---|---|---|
| **Arte de pista** | Pista, jugadores (con aspecto configurable para la personalización), animaciones, marcador y pantalla del partido | `src/ui/scene.js`, `src/ui/matchView.js`, `index.html`, `src/match.css` (nuevo) |
| **Interfaz** | Portada, menú principal, Mi jugador, Árbol, Liga, Temporada, Plan de partido, pretemporada y Opciones | `src/styles.css`, `src/ui/homeView.js`, `screens.js`, `playerView.js`, `treeView.js`, `seasonMap.js`, `parts.js`, `shopView.js` |
| **Personalización** (después) | Aspecto del jugador (entrega 3 de la v5) sobre el muñeco nuevo | `src/data/looks.js`, `src/core/look.js`, pruebas, apartado «Aspecto» |
| **Calidad** | Revisa cada ronda con capturas (móvil y ordenador) y código, y puntúa cada pantalla del 1 al 10. Por debajo de 9 → otra ronda | Solo lee |

## Contrato del muñeco (lo publica Arte de pista; lo usan Interfaz y Personalización)
`scene.js` exporta:
- **`drawPlayer(o)`**: devuelve el SVG (contenido de un `<g>`) de un jugador. Recibe `o = { kit: [fondo, número], num, look, ball, pose, size }`.
  - `look`: `{ skin, hair, hairColor, beard, band, wrist, sleeve, shoes }`, todo opcional, con valores por defecto.
  - `pose`: `'stand' | 'dribble' | 'shoot' | 'dunk'`.
- **`DEFAULT_LOOK`** y **`SESE_KIT`**.
- **`spr(c, num, skin, ball)`** sigue existiendo por compatibilidad.

## Cómo se comprueba
- **Capturas** del mismo recorrido antes y después: `scratchpad/qa/capture.mjs`, móvil 390 px y ordenador 1366 px, en oscuro.
- **Pruebas:** `npm run all` sin errores.
- **Equilibrio:** el bot mide lo mismo que en la v5 (`npm run balance` y `node tools/entry.mjs nba 16 40`).
- **Calidad:** el revisor puntúa cada pantalla; el objetivo es 9 o más en todas.

## Estado al cerrar la sesión del 27/11/2026
- 3 rondas de trabajo y revisión. La ronda 3 se publicó sin la nota del revisor porque se acababa el uso disponible.
- **Cierre (27/11/2026):** Sergi probó la v6 y la aprobó. Decidió cerrarla sin la nota del revisor a la ronda 3 y sin la página «antes y después» («no hace falta»). Etiqueta `v6.0`.
- **Criterios:** pruebas y construcción sin errores ✅ · equilibrio sin cambios (base ~57–59 %, pívot ~63,5 %) ✅ · peso por debajo del límite (275 de 290 KB) ✅ · prueba con tester (Sergi) ✅ · nota del revisor ≥ 9 en la ronda 3: no se midió; Sergi la sustituyó por su aprobación.
- Notas de la ronda 2 por pantalla (para comparar): Portada 8,5 · Nueva carrera 8,5 · Inicio móvil 8,5 / ordenador 9 · Mapa 8 · Ficha 8,5 · Estadísticas y Palmarés 8,5 · Aspecto 9 · Árbol 8,5 · Liga 8 · Plan 8,5 · Salto inicial 8,5 · Partido 8 · Fin de partido 8,5 · Simulado 8 · Pretemporada 8,5 · Opciones y Cómo se juega 8 · Copia y Restaurar 7,5 · Modo claro 8.
