# Replanificación de «Mi carrera SC»: hacia una v1 cerrada

> 📦 **Documento histórico:** algunas reglas y números están superados. El juego de hoy está en [`../juego.md`](../juego.md).

## Contexto

El proyecto ha crecido sin un objetivo escrito: 6 ligas, 5 posiciones con ramas, tienda, mapa y estrellas. Ningún humano ha jugado una temporada completa y todo el equilibrio está medido con un bot. Además hay dos versiones distintas (la publicada y la del .zip local) y no hay Git.

Decisiones tomadas con Sergi:

| Tema | Decisión |
|---|---|
| Para quién es | Para el SESE y amigos: tiene que entenderse sin que nadie lo explique |
| Qué es la v1 | **Una temporada de 3ª FEB redonda** |
| Núcleo de la diversión (hipótesis) | **El duelo del partido** |
| Recortes | Solo **Base y Pívot**, **sin tienda** y **sin ramas** (se ocultan, no se borran) |
| Ideas nuevas | **Regla estricta**: van a `IDEAS.md` y no se programan hasta cerrar la v1 |
| Tiempo y testers | 2–5 h a la semana; 1–2 testers |

## Requisitos que salen de la 2ª ronda de preguntas

| Respuesta | Qué implica |
|---|---|
| El tester juega poco pero sabe de baloncesto | Términos como «pick and roll» o «zona» no hace falta explicarlos. **Lo que hay que explicar es el sistema de turnos**: usos, % de acierto, «te lo esperan». Hace falta una introducción mínima dentro del juego en el primer partido. |
| Ratos cortos en el móvil | **Un partido de 5 minutos como máximo** (antes ponía 8). **Hay que poder dejar un partido a medias y seguir luego.** Hay que comprobar en el código si ya se puede. |
| A Sergi lo que más le gusta es diseñar ideas | Es la causa del descontrol. Prohibir diseñar no funciona: **diseñar está permitido, programar lo que no sea v1 no.** `IDEAS.md` pasa a ser su cuaderno de diseño de la v2. |
| Después quiere llegar hasta la NBA | Se confirma que se oculta en vez de borrar. Cada liga será una versión nueva con el mismo ciclo: v2 = 2ª FEB, v3 = 1ª FEB… |

**Regla para saber si algo es de la v1:** solo se programa lo que haga falta para que se cumpla la frase del objetivo. La introducción y poder dejar un partido a medias entran por eso; no son ideas nuevas.

## Objetivo (para copiar en el README)

> **v1 = un amigo del SESE abre un enlace en el móvil, crea un base o un pívot y juega una temporada entera de 3ª FEB sin que nadie le explique nada. Al acabar quiere jugar otra.**

Todo lo que no ayude a eso queda fuera de la v1.

## Duda pendiente: ¿liga o mapa con estrellas?

**Aclaración:** según el documento de diseño, el juego actual no obliga a elegir. El mapa es solo una forma de dibujar el calendario de la liga: la clasificación sigue contando (los 4 primeros van al playoff y el campeón asciende). El formato «ganar a cada equipo para avanzar» no existe; habría que programarlo de cero.

**Recomendación: liga + mapa, como está ahora, con las estrellas solo como puntuación (★★★ como reto, sin gastarlas).**
- Ya está hecho. Cambiar de formato sería una función nueva y rompería la regla estricta.
- La clasificación es lo que da tensión a cada duelo («si pierdo me quedo fuera del playoff»). Eso refuerza el núcleo elegido.
- Que aparezcan equipos reales de la liga del SESE es lo que más engancha a los amigos.
- **Se decide con datos:** en la fase 3 se pregunta a los testers si miraban la clasificación. Si nadie la mira, el formato se replantea en la v2.

## Fases (unas 6–8 semanas a 2–5 h por semana)

Regla de trabajo: **una tarea a la vez** y cada sesión termina con un commit.

### Fase 0: Poner orden (semana 1)
1. Subir el `.zip` a esta sesión, crear el repositorio en GitHub y hacer un primer commit con todo tal cual.
2. Ejecutar `npm run all` y anotar el resultado real.
3. Tratar la versión publicada como heredada: no se toca más. Desde ahora la única fuente es el repositorio.
4. Crear `IDEAS.md` (Aparcadas) y pasar ahí las secciones 12–13 del documento de diseño.
5. Crear `CHANGELOG.md` y escribir el objetivo de la v1 al principio del `README.md`.

### Fase 1: Recortar (semana 2)
1. Crear `src/data/features.js` con interruptores, por ejemplo `{ positions: ['base','pivot'], shop: false, branches: false, starsSpendable: false }`.
2. La interfaz lee los interruptores y oculta lo desactivado. **El motor (`src/core`) no se toca**: las 5 posiciones y la tienda siguen en el código y en las pruebas.
3. Cambiar la pantalla de fin de temporada: si las ramas están desactivadas, no se pide elegirlas.
4. Medir con `npm run balance` y `node tools/ladder.mjs` **solo para base y pívot en 3ª FEB**. Anotar el % de victorias de un jugador recién creado.
5. **Guardar el partido en curso.** Confirmado en el código: el partido solo existe en memoria (`src/ui/matchView.js`) y se guarda al acabar (`finishMatch`). Si cierras la pestaña se pierde, y además permite borrar una derrota. Es obligatorio para jugar en ratos cortos.
6. Publicar en GitHub Pages con `.github/workflows/pages.yml`, que ya existe.

> **Datos medidos en la fase 0** (un bot pulsando en el navegador, con un móvil emulado): un partido son unos 12 ataques tuyos y 14 toques. A una persona le llevaría entre 2 y 4 minutos, así que **cabe en 5 minutos**, pero hay que confirmarlo en la fase 2. Ojo: el base tiene 26 usos y nunca se agotan, así que los usos casi no deciden nada. Está en `IDEAS.md` para comprobarlo jugando; no se cambia antes.

### Fase 2: Jugar yo (semanas 3–4)
- Jugar una temporada completa con el base y otra con el pívot, sin simular partidos.
- Plantilla de notas (`docs/playtest-sergi.md`), una fila por partido:
  - minutos que dura;
  - ataques que no he usado;
  - momento más emocionante y más aburrido;
  - si lo he entendido sin mirar el documento.
- **Comprobación clave del núcleo:** cuánto dura un partido. 8 posesiones clave más la prórroga, por 12 partidos. Si un partido pasa de unos 6–8 minutos en el móvil, el duelo cansa antes de acabar la temporada.
- Solo se permiten **ajustes de números en `src/data`** y arreglos de errores.

### Fase 3: Testers (semanas 5–6)
- Con 1–2 testers, lo que diga uno solo puede ser un caso aislado. Para compensar, **míralos jugar en persona al menos una vez, sin explicar nada**, y apunta dónde se atascan. Vale más que cualquier formulario.
- Preguntas al acabar:
  - ¿Volverías a jugar?
  - ¿Qué partido recuerdas?
  - ¿Mirabas la clasificación?
  - ¿Qué no entendiste?
- Pedirles el código de copia `MCSC1:…` para revisar su carrera. Hay que comprobar antes qué datos guarda.

### Fase 4: Ajustar y cerrar la v1 (semanas 7–8)
- Arreglar lo que se ha repetido en las notas y probarlo otra vez.
- Etiquetar `v1.0` y escribir el `CHANGELOG`.
- Solo entonces abrir `IDEAS.md` y elegir **una** ampliación para la v2.

## Cuándo está terminada la v1 (comprobable)
- [x] Al menos 1 tester ha acabado la temporada sin ayuda.
- [x] Al menos 1 tester ha empezado una segunda temporada por voluntad propia.
- [x] Un partido dura como máximo 5 minutos de media en el móvil.
- [x] Se puede cerrar el navegador a mitad de partido y seguir donde se dejó (comprobado con Playwright).
- [x] El tester entiende los usos y el % de acierto en el primer partido sin preguntar.
- [x] Un jugador nuevo en 3ª FEB gana entre el 50 y el 65 % de los partidos, según el bot y confirmado jugando.
- [x] Pasan `npm run all` y las pruebas, y la versión está publicada desde GitHub (26/11/2026, comprobado en el móvil).

## Estado (26/11/2026)
- Fase 0 hecha. Ajuste de habilidad y tamaño hecho tras la primera partida.
- **Fase 1 hecha**: partido a medias, solo base y pívot, sin tienda y sin elegir rama. Pendiente: publicar en GitHub Pages cuando el repositorio esté subido.
- **Ahora:** Sergi acaba su temporada con la plantilla de notas (fase 2) y prepara al primer amigo (fase 3).

## Archivos clave
- Nuevos: `src/data/features.js`, `IDEAS.md`, `CHANGELOG.md`, `docs/playtest-*.md`
- Se tocan: la interfaz de selección de posición, la pestaña Tienda, la pretemporada (rama) en `src/ui`, y el `README.md`
- Se reutilizan: `src/data/difficulty.js`, `tools/ladder.mjs`, `tools/career.mjs`, `npm run balance` y `.github/workflows/pages.yml`

## Verificación
- `npm run all` en verde después de cada fase.
- Comprobar en el navegador con Playwright, a tamaño de móvil, que solo aparecen base y pívot, que no hay tienda y que la temporada se cierra sin pedir rama.
- Confirmar que la web publicada en GitHub Pages abre en el móvil.

## Primer paso concreto
Sube `mi-carrera-sc.zip` a esta sesión para empezar la fase 0.
