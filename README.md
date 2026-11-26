# Mi carrera SC

RPG de baloncesto por turnos al estilo Pokémon: eres un jugador del SESE y subes de 3ª FEB a la NBA.

**Jugar:** <https://sergi17caballero-lang.github.io/mi-carrera-sc/> (se actualiza sola en cada cambio que pasa las pruebas).

> **Objetivo de la v1:** un amigo del SESE abre un enlace en el móvil, crea un base o un pívot y juega una temporada entera de 3ª FEB sin que nadie le explique nada. Al acabar quiere jugar otra.
>
> Solo se programa lo que sirve a este objetivo. Las ideas nuevas van a [`IDEAS.md`](IDEAS.md). El plan está en [`docs/plan-v1.md`](docs/plan-v1.md).
Juego web: funciona en el móvil y en el ordenador (en pantalla ancha, pista a la izquierda y ataques a la derecha; teclas **1–9** para atacar, **T** tiempo muerto, **Esc** cancelar).

## Requisitos

- **Node.js 22** o superior (para pruebas y construcción). No hay dependencias que instalar.
- Opcional: **TypeScript** (`npm install -g typescript`) para `npm run check`.
- Editor recomendado: **VS Code**. Gracias a los comentarios de tipos verás los errores mientras escribes.

## Trabajar en local (Windows, Mac o Linux)

1. Instala **Git** y **Node.js 22 LTS** desde sus webs oficiales, y **Claude Code** con la guía oficial (<https://code.claude.com/docs>).
2. Clona el proyecto y entra en la carpeta:
   ```
   git clone https://github.com/sergi17caballero-lang/mi-carrera-sc.git
   cd mi-carrera-sc
   ```
3. Comprueba que todo funciona: `npm install -g typescript` (una sola vez) y después `npm run all`.
4. Para jugar mientras programas: `npm run dev`. Muestra dos direcciones: una para el ordenador y otra para el **móvil** (con el móvil en la misma wifi). Recarga la página para ver cada cambio.
5. En otra terminal, dentro de la carpeta, escribe `claude`. Leerá `CLAUDE.md`, que explica cómo trabajamos y por dónde vamos.
6. Para subir los cambios: `git add -A`, `git commit -m "…"` y `git push`. GitHub pasa las pruebas y publica la web.

**Etiquetas de versión pendientes** (desde la nube no se podían subir). Se crean una sola vez:
```
git tag -a v1.0 afcf571 -m "v1: 3ª FEB con base y pívot"
git tag -a v2.0 1ccbf4c -m "v2: árbol de movimientos y maestría"
git tag -a v3.0 e4809ec -m "v3: 2ª FEB"
git push --tags
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local (`tools/serve.mjs`, sin Python ni dependencias). Muestra la dirección del ordenador (<http://localhost:8000>) y la del móvil. Recarga para ver cambios. |
| `npm test` | Pruebas automáticas: datos, motor, temporadas completas, equilibrio y copia de seguridad. |
| `npm run check` | Comprobación de tipos (errores de nombres, campos mal escritos…). |
| `npm run build` | Genera `dist/index.html`: un único archivo con todo dentro. Se abre con doble clic. |
| `npm run balance` | Tabla de equilibrio: % de victorias y puntos de cada posición (3.000 partidos por posición). |
| `node tools/career.mjs 60 12 no` | Carreras enteras: en qué temporada se llega a cada liga y estrellas por temporada (`si` = el bot gasta en la tienda). |
| `npm run all` | Tipos + pruebas + construcción. Pásalo antes de dar algo por terminado. |

> `index.html` en la raíz usa módulos y **necesita** `npm run dev` (abrirlo con doble clic da una pantalla vacía). Para jugar sin servidor, usa `dist/index.html`.

## Estructura

```
index.html            página (marcador, pista, botones); carga src/main.js
src/
  types.d.ts          forma de todos los datos (carrera, partido, equipo, ataque…)
  data/               DATOS: se editan sin tocar la lógica
    teams.js          equipos y estrellas de las 6 ligas, escalera de ascensos
    attacks.js        catálogo de ataques
    positions.js      posiciones, ramas, nombres de atributos y defensas
  core/               MOTOR: reglas del juego, sin pantalla (se prueba en Node)
    rng.js            azar con semilla
    career.js         carrera, atributos, experiencia, puntos libres
    match.js          partido: probabilidades, tus ataques, turno rival, cuartos
    season.js         calendario, clasificación, playoff, pretemporada
    backup.js         código de copia de seguridad
    shop.js           tienda de estrellas: saldo, mejoras, precios y topes
  storage.js          guardado en el navegador (3 ranuras)
  ui/                 INTERFAZ: solo pinta lo que dice el motor
    dom.js, state.js  utilidades y estado de pantalla
    scene.js          muñecos SVG y animaciones
    matchView.js      pantalla de partido
    screens.js        carreras, ficha (pestañas), pretemporada, copia de seguridad
    seasonMap.js      mapa de la temporada (estilo Score! Hero) y estrellas
    shopView.js       pestaña Tienda y elección de mejoras antes del partido
    parts.js          trozos compartidos
  main.js             conecta clics y teclado
  styles.css
tests/                pruebas (node --test)
tools/
  build.mjs           junta todo en dist/index.html
  balance.mjs         simulación de equilibrio
.github/workflows/    publica en GitHub Pages si pasan las pruebas
```

**La regla de oro:** `core/` nunca toca la pantalla y `ui/` nunca decide reglas. Así cualquier cambio de reglas se puede probar con miles de partidos simulados en segundos.

## Tareas habituales

- **Cambiar un equipo o una estrella:** edita `src/data/teams.js`. `npm test` avisa si algo queda incoherente (un plan de defensa que no suma 1, una posición mal escrita…).
- **Añadir un ataque:** añádelo en `src/data/attacks.js` con su `pos` y, si es de rama, `req` y `br`. Pasa `npm run balance` antes y después.
- **Ajustar el equilibrio:** las fórmulas están en `src/core/match.js` (`myProb`, `rivalTurn`) y `src/core/career.js` (`seseStr`). Mira siempre `npm run balance`; la prueba de equilibrio falla si una posición recién creada gana menos del 28 % o más del 52 % en 3ª FEB.
- **Cambiar precios o efectos de la tienda:** precios en `src/core/shop.js`, efectos en `newMatch` (`src/core/match.js`). Compara `tools/career.mjs … no` con `… si`.
- **Cambiar el formato de la partida guardada:** añade la conversión en `migrate()` (`src/core/career.js`) para no romper carreras existentes, y una prueba en `tests/backup.test.mjs`.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube esta carpeta.
2. En el repositorio: *Settings → Pages → Source: GitHub Actions*.
3. Cada `push` a `main` pasa las pruebas y publica el juego en `https://<usuario>.github.io/<repositorio>/`.

Las partidas se guardan por dirección web: al cambiar de sitio, exporta la carrera con **Copia de seguridad** e impórtala en el nuevo.
