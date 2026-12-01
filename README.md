# Mi carrera SC

RPG de baloncesto por turnos al estilo Pokémon: eres un jugador del SESE y subes de 3ª FEB a la NBA.

**Jugar:** <https://sergi17caballero-lang.github.io/mi-carrera-sc/> (se actualiza sola en cada cambio que pasa las pruebas).

Juego web, en el móvil primero y también en ordenador (teclas **1–9** para atacar, **T** tiempo muerto, **Esc** cancelar).

| Quiero saber… | Documento |
|---|---|
| Cómo es el juego (reglas, posiciones, árbol, ligas) | [`docs/juego.md`](docs/juego.md) |
| Qué falta y qué viene después | [`IDEAS.md`](IDEAS.md) |
| Qué se hizo en cada versión | [`CHANGELOG.md`](CHANGELOG.md) |
| Cómo se trabaja y en qué estado está | [`CLAUDE.md`](CLAUDE.md) |
| Por qué se decidió cada cosa | [`docs/historia/`](docs/historia/README.md) |

## Requisitos

- **Node.js 22** o superior (para pruebas y construcción). No hay dependencias que instalar.
- Para comprobar los tipos (`npm run check` y `npm run all`): **TypeScript** (`npm install -g typescript`, una sola vez).
- Editor recomendado: **VS Code**. Gracias a los comentarios de tipos verás los errores mientras escribes.

## Trabajar en local (Windows, Mac o Linux)

1. Instala **Git** y **Node.js 22 LTS** desde sus webs oficiales, y **Claude Code** con la guía oficial (<https://code.claude.com/docs>).
2. Clona el proyecto y entra en la carpeta:
   ```
   git clone https://github.com/sergi17caballero-lang/mi-carrera-sc.git
   cd mi-carrera-sc
   ```
3. Comprueba que todo funciona: `npm run all`.
4. Para jugar mientras programas: `npm run dev`. Muestra dos direcciones: una para el ordenador y otra para el **móvil** (en la misma wifi). Recarga la página para ver cada cambio.
5. En otra terminal, dentro de la carpeta, escribe `claude`. Leerá `CLAUDE.md`, que explica cómo trabajamos y por dónde vamos.
6. Para subir los cambios: `git add -A`, `git commit -m "…"` y `git push`. Al llegar a `main`, GitHub pasa las pruebas y publica la web.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local (`tools/serve.mjs`), sin dependencias |
| `npm test` | Pruebas automáticas: datos, motor, temporadas, equilibrio, árbol, aspecto y copia de seguridad |
| `npm run check` | Comprobación de tipos |
| `npm run build` | Genera `dist/index.html`: un único archivo con todo dentro, que se abre con doble clic |
| `npm run all` | Tipos + pruebas + construcción. Pásalo antes de dar algo por terminado |
| `npm run balance` | % de victorias y puntos de un jugador nuevo, por posición, en 3ª FEB |
| `node tools/ladder.mjs 20 15` | Ritmo de ascensos, liga a liga (carreras por posición, temporadas) |
| `node tools/entry.mjs acb 16 40` | Cuánto gana quien acaba de llegar a una liga (`3feb`, `2feb`, `1feb`, `acb`, `euro`, `nba`). Con la variable `POS=Base,Pívot`, solo esas posiciones |
| `node tools/career.mjs 60 12 no` | Carreras enteras: cuándo se llega a cada liga y cuántas estrellas se ganan (`si` = el bot gasta en la tienda oculta) |
| `node tools/decisions.mjs` | ¿Pesan las decisiones? Jugar bien, al azar y repitiendo; cada defensa; variedad de movimientos, por liga |
| `node tools/veteran.mjs 20` | % de victorias por edad (31–39) y posición, con y sin cuidarse. `node tools/veteran.mjs codigo Base` crea un jugador de 30 años en la NBA para probar |

> `index.html` en la raíz usa módulos y **necesita** `npm run dev` (con doble clic sale vacío). Para jugar sin servidor, usa `dist/index.html`.

## Estructura

```
index.html            página; carga src/main.js
src/
  types.d.ts          forma de todos los datos (carrera, partido, equipo, movimiento…)
  data/               DATOS: números y textos, sin lógica
    teams.js          equipos, estrellas y las 6 ligas
    attacks.js        catálogo de movimientos
    tree.js           árbol: facetas, niveles, precios y ventaja de la especialización
    situations.js     lo que hace la defensa rival en cada posesión
    moves.js          precio de cada movimiento y maestría
    positions.js      posiciones: atributos, papel, perfiles y textos de la guía
    difficulty.js     equilibrio: pesos, ajuste por liga, final de carrera
    age.js            edad: cuándo y cuánto se baja, precio de cuidarse
    looks.js          aspecto del jugador y precio de los detalles
    features.js       interruptores (qué se muestra)
  core/               REGLAS, sin pantalla (se prueban en Node)
    rng.js            azar con semilla
    career.js         carrera, atributos, experiencia, árbol, papel, migraciones
    match.js          partido: aciertos, tus ataques, turno rival, cuartos
    age.js            edad, techos de veterano y cuidarse
    hall.js           retiro y cuadro del Salón de la fama
    live.js           partido a medias
    season.js         calendario, clasificación, playoff, pretemporada, estrellas
    record.js         estadísticas y palmarés
    look.js           aspecto: elegir y comprar detalles
    shop.js           estrellas: saldo y compra de movimientos; tienda (oculta)
    backup.js         código de copia de seguridad
  ui/                 INTERFAZ: solo pinta lo que dicen las reglas
    dom.js, state.js, theme.js, parts.js   utilidades, estado, modo claro/oscuro, piezas comunes
    homeView.js       Inicio, Opciones y Cómo se juega
    screens.js        portada, crear carrera, secciones, pretemporada, copia
    seasonMap.js      Carrera (mapa de la temporada)
    playerView.js     Mi jugador
    treeView.js       Árbol
    guideView.js      Guía de posiciones
    matchView.js      plan de partido y partido
    scene.js          pista, muñecos (drawPlayer) y animaciones
    hallView.js       retiro, despedida y Salón de la fama
    shopView.js       tienda (oculta)
  main.js             conecta clics y teclado
  storage.js          guardado en el navegador (3 partidas y Salón)
  styles.css, match.css
tests/                pruebas (node --test)
tools/                servidor, construcción y medición con el bot
.github/workflows/    pruebas y publicación en GitHub Pages
```

**La regla de oro:** `core/` nunca toca la pantalla y `ui/` nunca decide reglas. Así cualquier cambio de reglas se prueba con miles de partidos simulados en segundos.

## Tareas habituales

- **Cambiar un número del juego:** la tabla «Dónde se cambia cada cosa» de [`docs/juego.md`](docs/juego.md) dice en qué archivo. `npm test` avisa si algo queda incoherente.
- **Añadir un movimiento:** en `src/data/attacks.js`, con su `pos`, ventaja (`good`), debilidad (`bad`) y requisito (`req`), y su sitio en `src/data/tree.js`.
- **Ajustar el equilibrio:** mide antes y después. Objetivos: 50–65 % de victorias y 1–2 temporadas por ascenso (detalle en `CLAUDE.md`).
- **Cambiar el formato de la partida guardada:** añade la conversión en `migrate()` (`src/core/career.js`), para no romper carreras existentes, y una prueba en `tests/`.

## Publicar

Ya está configurado: cada `push` a `main` pasa las pruebas y, si van bien, publica en GitHub Pages (`.github/workflows/pages.yml`).

Las partidas se guardan por dirección web y dispositivo: para cambiar de sitio, usa la **copia de seguridad**.
