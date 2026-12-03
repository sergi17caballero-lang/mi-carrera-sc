# Registro de cambios

Cada versión cerrada se etiqueta en Git (`v1.0`, `v2.0`…). Cómo es el juego hoy está en `docs/juego.md`, lo que falta en `IDEAS.md` y los diseños antiguos en `docs/historia/`.

## v9 · en marcha · decisiones que cuentan (`docs/v9-decisiones.md`)
- **Investigación (03/12/2026), a petición de Sergi:** medido con un banco de pruebas (bot al azar, bot «informado» sin ver %, bot óptimo), elegir bien ganaba solo 5,7–6,6 puntos más que elegir al azar, y acertar la defensa 2–3. Se probaron tres familias con agentes (defensa, peso del duelo, lectura sin %) y una combinación. Sergi aprobó el plan en 3 entregas y aceptar un marcador más bajo cuando llegue la entrega 2.
- **Entrega 1 (03/12/2026): la defensa con foco.** El rival tiene un foco oculto (tira de fuera / juega dentro / pierde balones) que coincide con su etiqueta visible el 70 % de las veces. Tu defensa cuenta ya en sus minutos simulados: si no lo frena, +4 a su acierto. Entre cuartos ves qué os hace daño y cambias de defensa gratis; si lo frenáis, puede cambiar de foco (30 %). La defensa se elige antes de los minutos simulados del 1er cuarto.
- Medido: brecha de habilidad 17,1 / 16,3 (3ª FEB / ACB) y brecha de defensa 14,7 / 15,3. Jugador nuevo 55,5–61,1 %. 1,4–1,6 temporadas por ascenso y NBA mediana T8 (94 %). Al llegar: 2ª 52–59 · 1ª 54–65 · ACB 54–64 · Euroliga 51–56 · NBA 49–53.
- Ajustes: Euroliga +5 → +4 y NBA +7 → +5 (sin ellos, quien llegaba a la NBA ganaba el 42–47 %). `autoplay` defiende como un jugador atento (etiqueta y resumen del cuarto). La prueba de equilibrio entre posiciones pasa de 400 a 800 partidos por posición: con 400, el azar movía la diferencia ±4 puntos. 322 KB.

## [v8.0] · 01/12/2026 · v8: edad y retiro (`docs/historia/v8-edad-retiro.md`)
- **Cerrada el 01/12/2026:** probada y aprobada por Sergi («está genial»), con los criterios de tester confirmados por él.
- **Entrega 1 (publicada el 01/12/2026): edad y bajada.** Empiezas con 20 años. Desde los 32, tu techo baja cada verano (Físico, Finalización y Defensa −3; Tiro y Pase −1). En la pretemporada ves la bajada y puedes **cuidarte**: 8 puntos libres evitan que baje un atributo, como mucho 2 por verano (Sergi; con puntos ahorrados y sin límite no se notaba la bajada los dos primeros veranos). Los movimientos comprados se conservan. La edad se ve en la portada, Inicio, Mi jugador y la pretemporada; «La edad» en Cómo se juega.
- **Entrega 2 (publicada el 01/12/2026): retiro y Salón de la fama.** Desde la pretemporada de los 31 puedes retirarte (dos toques); a los 40 es obligatorio. Despedida con tu carrera, Salón en la portada y ranura libre. Primero se guarda el cuadro y después se libera la ranura. Corregido un texto antiguo: al descender decía que los rivales eran más fuertes. 5 pruebas nuevas (96); 318 KB.
- Carreras antiguas: edad por temporadas, como mucho 30.
- Medido: antes de los 32, `entry.mjs` idéntico en las cinco ligas; desde los 31, sin cuidarse se gana el 69 · 60 · 50 · 45 · 46 % y cuidándose el 69 · 63 · 62 · 58 · 54 % (tabla completa en el documento). 12 pruebas nuevas (91). Herramienta `tools/veteran.mjs`.

## Documentación · 01/12/2026
- Reorganizada por encargo de Sergi: `docs/juego.md` explica el juego tal como es hoy (comprobado contra el código); los diseños cerrados pasan a `docs/historia/`; `CLAUDE.md`, `README.md` e `IDEAS.md`, al día. Se borra `docs/resumen-para-ia.md` (sin subir y desfasado).
- Decisiones de Sergi: límite de peso, 320 KB (orientativo: se puede superar sin que sea excesivo); la v8 se elige al cerrar la v7.
- Corregido en este registro: la v5 estaba publicada, y la v6 se publicó y se cerró el 27/11/2026 (según Git), no el 28. Sin cambios en el juego.

## [v7.0] · 01/12/2026 · v7: las cinco posiciones (`docs/historia/v7-posiciones.md`)
- **Cerrada el 01/12/2026** (publicada el 27/11): un tester jugó una temporada con una posición nueva y entendió la guía («está muy bien»); Sergi aprobó las decisiones de Claude. También confirmados criterios atrasados: temporada entera de 2ª FEB (v3), maestría (v2) y encontrar los menús (v5).
- Medido al cerrar, sin cambios: ritmo con 20 carreras, 1,3–1,6 temporadas por ascenso; base al llegar a la NBA, 49 % con 16 carreras y 51 % con 48.
- Encargo de Sergi: más posiciones con sus recursos técnicos de finalización y de tiro; después, misión autónoma (posiciones diferenciadas y equilibradas, explicadas en el juego). El 3D, aplazado por Sergi.
- **Escolta, alero y ala-pívot, jugables** y con árbol de 3 facetas × 6 niveles, como base y pívot. 40 movimientos nuevos con los recursos de Sergi (pull up, side step, pull back, step back, fade away, jump stop, pas perdut, fence finish, floater, pinoy step, rondo fake, entradas, eurostep/swing step, reverso, semiganchos). Las ramas antiguas desaparecen.
- **Cada posición juega distinto:** papel en el partido leído de los datos (asistencias del base, racha del escolta, versatilidad y defensa de alas del alero, rebote para correr del ala-pívot, zona del pívot: rebotes y protección del aro). La especialización suma una ventaja propia de cada faceta.
- **Perfiles** al crear la carrera (3 por posición) y **media por posición** en la carta.
- **Guía de posiciones** (Inicio, Opciones, Cómo se juega), ficha de la posición al crearla, «Tu papel» en Mi jugador y rótulos del papel en el partido.
- Medido: jugador nuevo 57–65 % en 3ª FEB (antes, escolta 69,8 %); 1,3–1,8 temporadas por ascenso; al llegar a cada liga, 49–65 %. 79 pruebas. 304 KB (por encima del límite de 290; el 01/12/2026 Sergi lo subió a 320).
- Herramientas: `tools/entry.mjs` mide las cinco posiciones (o las de `POS=…`).

## [v6.0] · 27/11/2026 · v6: salto a videojuego (`docs/historia/v6-videojuego.md`)
- Encargo de Sergi (27/11/2026): «hazle el salto a videojuego: mejores gráficos, menú con sentido, mucha más calidad; que se asemeje al NBA 2K». Inspirado en la sensación de un juego de consola, sin copiar marcas ni pantallas.
- Trabajo por equipos de agentes (Interfaz, Arte de pista, Personalización) y un revisor de calidad; Claude como ingeniero jefe.
- **Interfaz:** portada con logo y partidas guardadas, menú principal con el jugador grande, placa de media por niveles y botón JUGAR con el escudo del rival, mosaicos, barra inferior de consola, carta de jugador tipo cromo, Liga y Temporada con estética de retransmisión.
- **Arte de pista:** marcador de retransmisión, pista en perspectiva con público, focos, canasta y LED; atleta en SVG con poses; balón con arco y estela, red, textos de impacto (¡TRIPLE!, ¡MATE!, ¡2+1!…) y sacudida de cámara; cartas de acción con anillo de %; previa cara a cara y final con banner.
- **Personalización (entrega 3 de la v5):** piel, pelo y barba gratis; cinta ★3, muñequeras ★3, manga ★4 y zapatillas de color ★5. Elección rápida al crear la carrera.
- **Construcción:** la versión publicada va sin comentarios ni sangrías (204 → 162 KB antes del rediseño; 257 KB con todo).
- Sin cambios de reglas: jugador nuevo, base 57,1 % y pívot 63,5 %. 75 pruebas.
- **Rondas de calidad** (revisor independiente): ronda 1, notas de 6,5 a 8,5 y 7 fallos (todos arreglados); ronda 2, casi todo en 8–8,5 y Aspecto e Inicio en ordenador en 9; ronda 3 (postura atlética, partido a pantalla completa en ordenador, final con estadísticas, portada y copias con guía, tablas de retransmisión), publicada sin puntuar. 76 pruebas; 275 KB (límite subido a 290 KB).
- Publicada en `main` el 27/11/2026 a petición de Sergi, antes de la última revisión.
- **Cerrada el 27/11/2026:** Sergi la probó y la aprobó; la ronda 3 no se llegó a puntuar y la página «antes y después» se descartó. Etiqueta `v6.0`.

## [Publicada 27/11/2026, sin etiqueta] · v5: menú principal, «Mi jugador» y personalización (`docs/historia/v5-menu.md`)
- 27/11/2026: diseño aprobado por Sergi. Personalización dentro de la v5; equipación siempre del SESE; piel, pelo y barba gratis, y los detalles por ★3–5.
- **Entrega 1 (27/11/2026):**
  - Al abrir una carrera se llega al **Inicio**: carta del jugador, botón grande «▶ Jugar» (o «Continuar el partido», o «Cerrar temporada»), «Simular», tarjetas hacia Modo carrera, Mi jugador, Árbol y Liga, y Opciones.
  - **Barra abajo**, siempre visible fuera del partido: Inicio · Carrera · Jugador · Árbol · Liga. Sustituye a las pestañas de arriba.
  - **Opciones:** modo automático, claro u oscuro (se guarda en el navegador), copia de seguridad, cambiar de carrera y Cómo se juega.
  - **Cómo se juega:** 8 apartados cortos. La primera vez, el Inicio lo enlaza.
  - Comprobado en un móvil de 360 px y en ordenador: sin errores, sin moverse de lado, en claro y en oscuro. De la lista de carreras al plan de partido, 2 toques.
  - Sin cambios de reglas: jugador nuevo, base 57,3 % y pívot 62,4 % (v4.1: 57,7 y 62,3); quien llega a la NBA, 49 / 53 % (igual).
- **Entrega 2 (27/11/2026): Mi jugador.**
  - Carta del jugador y tres apartados: **Ficha** (atributos, puntos libres y movimientos), **Estadísticas** (de carrera y por temporada) y **Palmarés** (títulos, ascensos, MVP, máximo anotador, liga más alta, mejor temporada, más puntos en un partido y estrellas ganadas).
  - Datos nuevos: cada temporada guarda tus estadísticas completas y si fuiste MVP o máximo anotador; también se guarda tu récord de puntos en un partido jugado. Los títulos y los ascensos se deducen del historial, así que también salen en carreras antiguas; lo que no se guardaba sale como «—».
  - Los partidos simulados se cuentan aparte: no rebajan tus asistencias, rebotes y pérdidas por partido.
  - Liga queda solo con la clasificación y un enlace a tu historial. La barra de abajo abre siempre la Ficha.
  - Calidad: revisado por dos agentes independientes (código y datos; diseño, textos y pantalla). Se corrigieron los partidos simulados, un récord de 0 puntos, una posible caída con copias de seguridad corruptas, textos confusos («Pts», «ppp», «0+», «en juego», «Sin especialización»), el icono del MVP (🏅, para no confundirlo con las ★) y la barra de abajo en pantallas cortas.
  - Comprobado: 67 pruebas; 17 pantallas en un móvil de 360 px, en claro y en oscuro, sin moverse de lado. Sin cambios de reglas: jugador nuevo, base 57,6 % y pívot 63,8 %; quien llega a la NBA, 49 / 53 %.
  - El juego pesa 203 KB, por encima del objetivo de 200 KB del diseño, y aún falta la personalización.

## [4.0] · 27/11/2026 · v4 cerrada: árbol por facetas y especialización (`docs/historia/v4-arbol-ligas.md`)
- 27/11/2026: diseño y tabla de movimientos aprobados por Sergi. La entrega 1 incluye también «Tiro tras bloqueo» (base) y «Palmeo» (pívot) para que los niveles 1–2 no tengan huecos.
- Herramientas: `balance`, `entry` y `career` no mostraban nada en Windows (la comprobación de «lo he lanzado directamente» fallaba). Corregido; en Linux funciona igual.
- Medido antes de la entrega 1: un jugador nuevo en 3ª FEB gana base 55,6 % y pívot 61,3 %; 1,1–1,3 temporadas por ascenso, NBA mediana T7; quien llega gana en 3ª FEB base 55 % y pívot 63 %, en 2ª FEB base 59 % y pívot 65 %.
- **Entrega 1 (27/11/2026):**
  - Base y pívot tienen árbol: 3 facetas × 6 ligas (`src/data/tree.js`). Un nivel se abre al jugar en su liga (o en una superior, y se queda abierto si desciendes), pide su atributo y, dentro de la faceta, el nivel anterior.
  - Los 10 movimientos de la v2 recolocados en los niveles 1–2, más 2 nuevos: «Tiro tras bloqueo» (base) y «Palmeo» (pívot). Los niveles 3–6 se ven como «próximamente».
  - Base y pívot dejan de tener ramas: lo sustituye el árbol. Las demás posiciones (ocultas) no cambian.
  - Precio según el nivel: nivel 1 ★6, nivel 2 ★9 (antes, según el requisito). Pase sin mirar baja de ★12 a ★9 y Pick and roll con lectura, el Reverso y el Mate de ★9 a ★6. Niveles 1–2 completos: ★45 por posición.
  - Pestaña «Árbol» entre Jugador y Liga, con la ficha de cada movimiento (qué hace, ventaja y debilidad, requisito, precio y maestría). Se abre centrada en lo que puedes desbloquear. Solo se compra allí: Jugador y el plan de partido enseñan tus movimientos y enlazan al árbol.
  - Carreras guardadas: conservan todo lo que tenían, aunque les falte el nivel anterior.
  - El bot de medición compra todo el árbol (lo más barato primero), no solo una rama.
  - Medido después: jugador nuevo en 3ª FEB, base 55,7–56,8 % y pívot 61,6–64 % (sin cambios: es azar, no tiene movimientos comprados). Quien llega a 2ª FEB: base 58 % (antes 59) y pívot 62 % (antes 65), con 2,5 movimientos comprados (antes 0,3–0,9). 1,1–1,4 temporadas por ascenso, NBA mediana T7. Todo dentro de los objetivos.

- **Tester de la entrega 1 (27/11/2026):** todo bien; entiende el árbol perfectamente («juegazo»).
- **Entrega 2 (27/11/2026):**
  - 12 movimientos nuevos en los niveles 3–4 (1ª FEB y ACB), 6 por posición, aprobados por Sergi. Precio: ★12 y ★15.
  - Pick and roll con lectura pasa a «− contra grandes» y Pase sin mirar a «− contra mucho Físico»: antes, su debilidad no se aplicaba nunca.
  - **La ventaja y la debilidad se miden respecto a la media de las estrellas de tu liga**, no respecto a 50 (peso 0,5 → 1; máximo 10 %). Medido antes: en 1ª FEB, cada movimiento daba lo mismo contra las 5 estrellas.
  - Perfiles propios (Físico y Defensa) para las estrellas de 1ª FEB y ACB, con la misma media que antes. Revisados y aprobados por Sergi.
  - El plan de partido enseña la media de la liga junto al Físico y la Defensa de la estrella.
  - Rivales: 1ª FEB de +1 a +2 y ACB de +1 a +3 (con los movimientos nuevos se ganaba demasiado).
  - Variación de la ventaja y la debilidad de un rival a otro (puntos, por movimiento): 2ª FEB 8–19 (igual que antes); 1ª FEB de 0 a 8–18; ACB de 0–6 a 4–15.
  - Medido antes → después (entry, semilla fija). Al llegar a: 3ª FEB, base 55 → 58 % y pívot 63 → 64 %; 2ª FEB, 58 → 59 % y 62 → 62 %; 1ª FEB, 60 → 61 % y 61 → 62 %; ACB, 65 → 61 % y 65 → 64 %. Jugador nuevo: base 56,8 % y pívot 61,3 %. 1,1–1,3 temporadas por ascenso, NBA mediana T7. Al llegar a la NBA, el bot tiene unos 11 de los 12 movimientos y casi ninguna ★ sin gastar.
  - Fuera del objetivo, para la entrega 3: quien llega a Euroliga gana el 73–77 % y quien llega a la NBA, el 78 % (no se midió antes; ya se ganaba el título el primer año el 83–86 % de las veces).
- **Entrega 3 (27/11/2026): élite y especialización.**
  - 12 movimientos de élite (Euroliga y NBA), aprobados por Sergi, que solo se pueden tener en una faceta: tu especialización. Se elige al comprar el primer movimiento de élite (con un aviso) y es definitiva. La élite de las otras facetas sale como «✖ Cerrado». Como mucho, 14 de 18 movimientos.
  - Precio: ★15 y ★20 (decisión de Sergi; con ★20 y ★25, la mitad de los jugadores llegaba a la NBA sin ninguno).
  - Acierto: la élite acierta unos +8 (Euroliga) y +12 (NBA) más que el nivel ACB de su faceta; la del base, +4 más (si no, casi no se notaba). Los pases de élite pierden menos balones (6 % y 4 %).
  - **La defensa rival pesa igual que tu atributo** (0,3 → 0,8; decisión de Sergi). Antes, en Euroliga y NBA casi todo llegaba al 88 % de acierto y no contaban la élite, la ventaja y la debilidad ni «te lo esperan». El tope de los rivales sube de 95 a 99 (con 95, subir a los de la NBA no tenía efecto).
  - Rivales reequilibrados: 3ª FEB −3 · 2ª FEB −2 · 1ª FEB +1 · ACB +1 · Euroliga +3 · NBA +5.
  - Bot de medición: lleva sus 4 movimientos de nivel más alto (antes nunca cambiaba los primeros que compraba, así que lo medido en la entrega 2 se quedaba corto) y ahorra para la élite cuando ya puede optar a ella.
  - Medido (entry, semilla fija). Al llegar a cada liga, base / pívot: 3ª FEB 57 / 63 % · 2ª FEB 58 / 61 % · 1ª FEB 59 / 60 % · ACB 60 / 64 % · Euroliga 59 / 64 % · NBA 53 / 58 %. Jugador nuevo: 57,7 / 62,3 %. 1,2–1,5 temporadas por ascenso, NBA mediana T8.
  - ¿Se nota la élite? El mismo jugador de la NBA, con sus 2 movimientos de élite y sin ellos: pívot +4 (Poste), +9 (Aro y físico) y +9 (Tiro y pase); base +2 (Bote), +3 (Tiro) y +10 (Dirección). En el base, Bote y Tiro se notan poco: que lo diga el tester.
- **Fin de carrera (27/11/2026, tras la prueba de Sergi):** «a la que llegas a una media alta, en Euroliga o NBA es muy fácil ganar».
  - Medido antes: jugando se ganaba el 71–80 % en Euroliga y NBA, y simulando el 83–92 %. La medida de «al llegar» engañaba: durante esa primera temporada tu media sube de 94 a 99 y los rivales no cambiaban.
  - En Euroliga y NBA, si quedas 1º o 2º (o eres campeón de la NBA), todos los rivales se refuerzan +2 o +3 cada verano, hasta +12 (`DIFF.lateGrowth`).
  - Simular tu partido te quita 2 de fuerza (`DIFF.simPen`).
  - Rivales: Euroliga +5 y NBA +7.
  - Medido después: en la NBA se gana el 60–69 % jugando y el 57–71 % simulando, cada vez menos con los años. Al llegar a Euroliga y NBA, el 49–55 %. Título de la NBA en ~40 % de las temporadas. 1,3–1,6 temporadas por ascenso, NBA mediana T8.
- **Tester:** élite y especialización probadas por Sergi: «está bien».

## [3.0] · 26/11/2026 · v3 cerrada: 2ª FEB
- Las 5 estrellas de la 2ª FEB tienen Físico propio y perfiles distintos para el plan de partido (aprobados por Sergi): Orrit (mucha Defensa), Kai Johnson (mucho de todo), Medor y Amabilino (mucho Físico), Zion Williams (poco de todo).
- Estilos y ataques firma revisados por Sergi, sin cambios.
- Herramienta `tools/entry.mjs`: equilibrio de quien asciende, con semilla fija.
- Medido: quien llega a la 2ª FEB gana el 59 % (base) y el 65 % (pívot, en el límite).
- Pendiente de tester: jugar una temporada entera de 2ª FEB (hecho: 01/12/2026).

## [2.0] · 26/11/2026 · v2 cerrada
Árbol de movimientos: ventaja y debilidad contra cada rival, plan de partido, compra con estrellas y maestría. Criterios confirmados por Sergi con un tester: cambia su plan según el rival y elige qué movimiento comprar. Partidos de 5 minutos o menos; un jugador nuevo gana el 56–62 %; el árbol completo tarda 3–4 temporadas.

### v2 · entrega 1: ventaja y debilidad por movimiento, y plan de partido
- Cada movimiento de base y pívot tiene **una ventaja y una debilidad** contra un rasgo de la estrella rival: Tamaño, Físico o Defensa (`good`/`bad` en `src/data/attacks.js`). Se ve en el botón: «+8 % Físico», «−6 % Defensa».
- Las estrellas de 3ª FEB tienen **Físico** y perfiles distintos (`src/data/teams.js`). Las de otras ligas usan el Físico de su equipo.
- **Plan de partido:** al pulsar Jugar ves a la estrella rival y eliges tus 4 movimientos, marcados en verde o rojo contra ella.
- Movimientos nuevos: **Parar y cruzar pierna** (base, Finalización 52) y **Reverso** (pívot, Finalización 62).
- Medido: con los mismos atributos, el mejor plan gana 5–15 puntos más que el peor contra casi todos los rivales. Base 57 %, pívot 62 % con los 4 iniciales.
- Las posiciones ocultas siguen con la regla antigua del tamaño.

### v2 · entrega 3: maestría
- Cada movimiento cuenta sus usos en **partidos jugados** (los simulados no cuentan; el tiro básico no tiene maestría).
- 15 / 40 / 80 usos → ★ Aprendiz +2 % · ★★ Experto +4 % · ★★★ Maestro +6 % de acierto con ese movimiento (`MASTERY` en `src/data/moves.js`).
- Se ve en el botón del partido («★★ maestría +4 %»), en el plan de partido y en Jugador («Experto · 45/80 usos»), y al acabar el partido avisa si subes de nivel.
- «Te lo esperan» sigue igual: dominar un movimiento no permite abusar de él dentro del partido.
- Medido con el bot: el movimiento favorito llega a Aprendiz hacia el partido 3–4, a Experto hacia el 7–9 y a Maestro en la 2ª temporada. Un jugador nuevo no cambia y el ritmo de ascensos tampoco (1,2–1,4 temporadas).
- 47 pruebas (5 nuevas en `tests/mastery.test.mjs`).

### v2 · entrega 2: los movimientos se compran con estrellas
- Llegar al requisito deja el movimiento **disponible**; para usarlo hay que **desbloquearlo con ★**, en la pestaña Jugador o en el mismo plan de partido.
- Precio según el requisito (`src/data/moves.js`): hasta 60 → ★6, hasta 66 → ★9, más → ★12. Árbol completo: base ★42, pívot ★39.
- Las estrellas que se ganan ya sirven para algo, aunque la tienda siga oculta; el enlace «gastar ★» del mapa lleva a la pestaña Jugador.
- **Carreras guardadas:** se les regalan los movimientos a los que ya llegaban por nivel. Nadie pierde nada.
- Medido con el bot: primera compra hacia la mitad de la 1ª temporada; árbol completo hacia la temporada 3–4. Un jugador nuevo no cambia (base 56 %, pívot 62 %); ritmo de 1,2–1,4 temporadas por ascenso.
- 42 pruebas (6 nuevas en `tests/moves.test.mjs`).

### «Te lo esperan» explicado (duda de Sergi jugando)
- El botón dice qué tipo de jugada te leen: «te esperan juego de poste −7 %». Los movimientos de la misma familia se penalizan juntos (poste bajo, juego de fuerza, cara al aro y reverso; continuación y mate; pick and roll y su lectura; triple tras bote y step-back; penetración y eurostep).
- El Reverso pasa a la familia del juego de poste: antes se podía alternar con Poste bajo sin penalización.

## [1.0] · 26/11/2026 · v1 cerrada
Todos los criterios de la v1 comprobados con el primer tester: acabó la temporada sin ayuda, empezó otra por su cuenta, entendió usos y % sin preguntar, partidos de 5 minutos o menos y victorias equilibradas.

### Fase 0: poner orden
- El proyecto pasa a estar en Git. La versión publicada como artifact queda heredada y no se vuelve a tocar.
- Comprobado: pasan los tipos y las 23 pruebas, se construye y abre en el móvil (emulado) sin errores.
- Se añaden `IDEAS.md`, `docs/plan-v1.md`, `docs/playtest-plantilla.md` y este registro.

### Ajuste: que la habilidad cuente más (tras la primera partida de Sergi)
- El atributo pesa el doble en el acierto (`attrW` 0,4 → 0,8). Ejemplo: de Tiro 58 a 70, el triple sube +9,6 % (antes +4,8 %).
- El emparejamiento por tamaño pesa ×1,5 (`sizeW` 2 → 3). Base contra pívot: triple +12 %, penetración −12 %. Afecta también al ataque firma rival.
- Los botones de ataque muestran la ventaja o desventaja de tamaño («ventaja de tamaño +12 %»).
- 3ª FEB un punto más difícil (−6 → −5) para compensar. Un jugador nuevo gana lo mismo que antes: base 59 %, pívot 65 %.
- Ritmo medido: 1,5 temporadas por ascenso; NBA hacia la temporada 8.
- Prueba nueva: `tests/skill.test.mjs`.

### Ajuste: que tu duelo decida el partido (tras el primer tester)
- **Pregunta del tester:** «si lo hago bien pero el otro equipo es mejor, ¿pierdo?». Medido: sí, demasiado. Los minutos simulados pesaban más del doble que tu duelo, y tu duelo solo cambiaba el resultado en 1 de cada 10 partidos.
- Los minutos simulados tienen la mitad de azar (`bgLuck` 0,5): cada equipo anota cerca de lo que le toca por su nivel.
- Resultado con un base nuevo: si ganas tu duelo de 6 o más, ganas el partido el 86–98 % de las veces (69 % contra el favorito, Tarragona). Si lo pierdes de 6 o más, casi siempre pierdes (6–10 %, salvo contra el más flojo).
- Para compensar: rivales +2 en todas las ligas; base algo mejor (penetración, pick and roll, triple, media) y pívot algo peor en poste y continuación. Base 55 %, pívot 64 %.
- La prueba de equilibrio solo exige ≤10 puntos de diferencia entre las posiciones de la v1. Las ocultas se reequilibrarán al reactivarlas (`IDEAS.md`).

### Publicación
- El juego se publica en GitHub Pages: <https://sergi17caballero-lang.github.io/mi-carrera-sc/>. Comprobado en el móvil.

### Fase 1: lista para que juegue un amigo
- **Partido a medias:** se guarda en cada jugada dentro de la carrera (`src/core/live.js`). Si cierras el navegador, al volver sigues donde lo dejaste. Recargar no sirve para repetir un tiro ni para borrar una derrota.
- **Recorte de la v1** con interruptores en `src/data/features.js` (solo afectan a la interfaz):
  - solo se pueden crear base y pívot (las carreras guardadas con otra posición se siguen abriendo);
  - sin tienda: las estrellas quedan como puntuación;
  - sin elegir rama: los ataques de las dos ramas se desbloquean entrenando atributos, como hasta ahora durante la 1ª temporada.
- 32 pruebas (6 nuevas). El equilibrio no cambia.

## Heredado (antes de Git)
- Partido, 5 posiciones con ramas, temporada completa, 6 ligas, mapa con estrellas, tienda y dificultad ajustada con el bot. Ver `docs/diseno.md`.
