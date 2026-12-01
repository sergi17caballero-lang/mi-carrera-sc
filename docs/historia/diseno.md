# Mi carrera SC: documento de diseño y plan

> 📦 **Documento histórico:** algunas reglas y números están superados. El juego de hoy está en [`../juego.md`](../juego.md).

*RPG de baloncesto por turnos: un jugador del SESE que sube de 3ª FEB a la NBA.*

> Documento único y ordenado. Sustituye a las versiones anteriores. Estado a **26/11/2026**.

---

## 0. Cómo retomar el proyecto

### Dónde está cada cosa

| Qué | Dónde | Estado |
|---|---|---|
| Juego publicado | https://claude.ai/artifact/7TYoGpfam9dwSY3KXAoBWJ | Versión con mapa, estrellas y tienda. **Dificultad antigua** y precios antiguos de la tienda. |
| Código fuente | `mi-carrera-sc.zip` (carpeta `mi-carrera-sc/`) | Versión más nueva: incluye la **dificultad nueva** (1–2 temporadas por ascenso) y los precios de la tienda ×1,5. Pasan las 23 pruebas automáticas, pero **no se ha comprobado en el navegador ni se ha publicado**. |
| Este documento | `mi-carrera-sc-diseno.md` (y copia en `docs/diseno.md` del proyecto) | Al día. |
| Guía técnica | `README.md` del proyecto | Comandos, estructura y tareas habituales. |

### Primeros pasos al volver

1. Descomprimir el proyecto y ejecutar `npm run all` (tipos + pruebas + construcción). Hace falta Node.js 22.
2. Abrir `dist/index.html` con doble clic y jugar un par de partidos para comprobar la dificultad nueva.
3. Si todo va bien, publicar `dist/index.html` (o subir el proyecto a GitHub Pages, ver sección 9).
4. **Jugar una temporada completa** antes de añadir nada más (ver sección 11).

---

## 1. Concepto

- RPG por turnos ambientado en baloncesto, inspirado en los combates de Pokémon.
- Creas un jugador (nombre, dorsal y posición) del **SESE** y juegas su carrera: ligas de 6 equipos, playoff, ascensos.
- Cada partido es un duelo contra la **estrella del equipo rival**: eliges ataques con usos limitados y se **suman puntos** al marcador (no se resta vida).
- Meta: subir **3ª FEB → 2ª FEB → 1ª FEB → ACB → Euroliga → NBA** y ser campeón de la NBA.
- **Objetivo de ritmo:** de media, **1–2 temporadas por ascenso**.

---

## 2. El partido

### 2.1 Estructura
- **4 cuartos con marcador acumulado.** Cada cuarto empieza con unos minutos simulados en los que juega **el resto del equipo** (unas 14 posesiones por equipo; 15 si el rival es rápido, 12 si es lento). Después llegan tus **posesiones clave**: **2 por equipo y cuarto** (3 si el rival juega rápido).
- **Prórroga:** 1 posesión clave por equipo, repetida hasta que haya ganador.
- Resultado realista (unos 65–80 puntos). Los finales igualados salen solos; no se fuerzan.
- **Tu nivel mejora al equipo:** la fuerza del SESE en los minutos simulados depende de tu media de atributos (eres su estrella). Así se nota cuando progresas.
- **Factor cancha:** el local tiene +2–3 % de acierto.
- Sin pantallas entre cuartos: el cambio de cuarto aparece en la narración. Solo hay pantalla al empezar (salto inicial).

### 2.2 Tu turno: los ataques
- Llevas **4 ataques equipados** más un **tiro básico** con usos infinitos.
- Cada ataque tiene: acierto base, puntos (2 o 3), **usos por partido**, probabilidad de pérdida y de falta (2+1), y ajustes contra zona y presión.
- **Acierto** = base + (atributo − 50) × 0,4 − (defensa rival − 50) × 0,3 + contexto + emparejamiento + local + bonificaciones − penalización por repetir − cansancio. Siempre entre el 8 % y el 88 %.
- **La defensa te lee:** cada vez que usas un tipo de ataque, el rival lo espera más (−7 % por uso reciente). La memoria baja a la mitad cada posesión en que usas otra cosa. Los ataques de la misma familia cuentan juntos.
- **Pérdida:** el rival tiene un contraataque con +15 %.
- **Fallo:** puede haber rebote ofensivo (segunda oportunidad).
- **Tiros libres automáticos**, según tu Tiro.
- Los botones muestran el % en directo y avisos ("te lo esperan −7 %", "versátil +6 %").

### 2.3 Turno del rival
- El rival elige entre triple, penetración, poste, tiro de media o el **ataque firma de su estrella** (2 usos por partido).
- **IA:** si va perdiendo al final, arriesga (más triples y firma); si va ganando, juega seguro.
- Tu Defensa y tu plan defensivo bajan su acierto. Las estrellas "difíciles" (p. ej. Castellón) se defienden peor con cualquier plan.

### 2.4 Defensa (una vez por partido)
Al empezar eliges **individual, zona o presión** para todo el partido. Solo se cambia gastando un tiempo muerto.

| Plan | Ventaja | Riesgo |
|---|---|---|
| Individual | Pesa más tu duelo con la estrella | Sin efectos especiales |
| Zona | Baja el acierto del rival cerca del aro | Sube su acierto en triples |
| Presión | Más pérdidas del rival | Si la supera, acierta más; te desgasta en el 4º cuarto |

### 2.5 Contextos de cuarto
- **El rival elige su defensa** cada cuarto, según su estilo:
  - **Zona:** el tiro exterior gana valor y penetrar cuesta más.
  - **Presión a toda pista:** más riesgo de pérdida; el Pase pesa más.
- **Bonus de faltas** (desde el 3º cuarto, a veces): los fallos de 2 pueden acabar en tiros libres.
- **Cansancio** (4º cuarto): quien tiene poco Físico pierde acierto; la presión mantenida desgasta más.

### 2.6 Emparejamientos por tamaño
- Cada posición tiene un tamaño: base 1, escolta 2, alero 3, ala-pívot 4, pívot 5. La diferencia con la estrella rival se llama d.
- **Tus ataques:** cada ataque tiene un factor de −1 (muy interior) a +1 (tiro exterior), y la bonificación es 2 × d × factor.
  - Ejemplo: base contra pívot (d = +4): triple +8 %, penetración −8 %.
- **Su ataque firma:**
  - Cerca del aro gana 2 × d.
  - Si es más pequeño que tú y tira de fuera, también gana ventaja.

### 2.7 Tiempos muertos
- **2 por partido.** Cada uno sirve para:
  - recuperar 1 uso del ataque más gastado,
  - cortar la racha (el próximo ataque rival tiene −12 %),
  - o cambiar de defensa.
- La tienda puede dar más.

### 2.8 Simular tu partido
Da un resultado según el nivel de los equipos, menos experiencia y como mucho ★. Sirve para avanzar rápido.

---

## 3. El jugador

### 3.1 Atributos (escala 0–99)

| Atributo | Qué afecta | Sube con… |
|---|---|---|
| Tiro | Tiros de media y triples, tiros libres | Ataques de tiro (más si entran) |
| Pase | Ataques de asistencia, menos pérdidas contra la presión | Asistencias |
| Finalización | Acierto cerca del aro | Ataques cerca del aro |
| Físico | Rebotes, faltas, aguante en el 4º cuarto | Rebotes y faltas provocadas |
| Defensa | Baja el acierto del rival | Cada fallo del rival |

### 3.2 Progresión
- **Mejora por uso:**
  - Los aciertos dan 3 de experiencia y los fallos 1.
  - **10 de experiencia = +1 punto.**
  - Como mucho 15 de experiencia por atributo y partido.
  - Se gana más contra rivales fuertes y en finales igualados (×1,5).
- **Puntos libres:**
  - 1 por victoria, o 2 si ganas de 10 o más o al favorito.
  - Los premios dan +1 (máximo anotador) y +2 (MVP).
  - La tienda puede dar más.
- **Techo de atributos por liga:** 3ª FEB 70 · 2ª FEB 78 · 1ª FEB 84 · ACB 90 · Euroliga 95 · NBA 99. Es lo que de verdad limita el ritmo de la carrera.
- **Desbloqueo:** cada ataque de rama exige un mínimo en su atributo. Desbloqueas lo que entrenas.
- **Rama:** se elige al acabar la **1ª temporada** y es definitiva. Pierdes los ataques de la otra rama.

### 3.3 Las 5 posiciones

| Posición | Perfil | Atributos iniciales (T/P/F/Fís/D) | Mecánica propia | Ataques iniciales | Ramas |
|---|---|---|---|---|---|
| Base | Tiro tras bote y pase | 58/62/48/48/50 | Asistencias: +8 % al siguiente ataque | Penetración, pick and roll, triple tras bote, media tras bote | **Director** (pick and roll con lectura, pase sin mirar) / **Anotador** (step-back de 3, eurostep) |
| Escolta | Tiro tras recepción y defensa | 62/50/48/50/58 | Ataque firma rival −6 % | Triple tras indirecto, *catch and shoot*, tiro de media, penetración | **Francotirador** (triple muy lejano, triple en transición) / **Especialista defensivo** (contraataque tras robo, triple de esquina; firma rival −6 % extra y más pérdidas del rival) |
| Alero | Híbrido | 56/52/56/54/54 | Alternar dentro/fuera da +6 % | Penetración, triple, corte sin balón, aclarado 1c1 | **Slasher** (penetración con contacto, eurostep) / **3&D** (triple tras pase extra, contraataque por banda; firma rival −4 %) |
| Ala-pívot | Grande que tira y pasa | 56/58/46/58/52 | Cada rebote defensivo tuyo: +8 % al siguiente ataque | Pick and pop de 3, tiro de media, pase desde el poste alto, continuación | **Stretch** (triple liberado, triple sobre bote) / **Point forward** (pase sin mirar, dirigir el contraataque) |
| Pívot | Interior | 44/50/60/62/55 | Rebote ofensivo: muchas más segundas oportunidades | Poste bajo, continuación, gancho, tiro de media | **Dominador** (mate, juego de fuerza) / **Moderno** (cara al aro, pase desde el poste) |

- Los valores exactos de cada ataque (acierto, usos, pérdidas, faltas, requisitos) están en `src/data/attacks.js`.
- **Ataques con lectura** (pick and roll con lectura): tú decides si pasas (asistencia, +4 %) o finalizas.
- **Pendiente de ver jugando:** el bot no usa algunos ataques (media tras bote, penetración del escolta, aclarado, tiro de media del ala-pívot, cara al aro). Puede que a un humano le sirvan o que sobren.

---

## 4. Temporada y carrera

### 4.1 Liga
- **6 equipos** (SESE + 5 rivales) a **doble vuelta**: 10 jornadas. El calendario decide rival y pista.
- **Puntuación FEB:** victoria 2, derrota 1. Desempate: enfrentamiento directo y luego diferencia de puntos.
- Los demás partidos se simulan según el nivel de cada equipo.
- **Playoff:** los 4 primeros. Semifinales 1º–4º y 2º–3º (en casa del mejor) y final, **a partido único**. **El campeón asciende.**
- **Descenso:** el último baja, salvo en 3ª FEB.

### 4.2 Pretemporada
1. Resumen: puesto, campeón y estadísticas.
2. Premios: **MVP** (puntos por partido + % de victorias × 12) y **máximo anotador**, entre tú y las 5 estrellas rivales.
3. Ascenso o descenso.
4. **Fichajes:**
   - Si quedas 1º o 2º, los dos mejores rivales se refuerzan +1/+2; si no, 0/+1.
   - El resto cambia entre −2 y +2.
   - El acumulado de cada rival queda entre −5 y +5. Al cambiar de liga, los rivales empiezan en 0.
5. Elección de rama (solo al acabar la 1ª temporada).

### 4.3 Dificultad (versión nueva, solo en el código local)
Todo se ajusta en `src/data/difficulty.js`:
- **Fuerza del SESE** = 54 + (tu media − 53,4) × 0,95 **+ 5**.
- **Ajuste de rivales por liga:** 3ª FEB −6, 2ª FEB −4, 1ª FEB −1, ACB −1, Euroliga 0, NBA 0. Se suma a todos sus atributos. Es necesario porque en 3ª y 2ª FEB entras por debajo del nivel medio de la liga.

Resultados medidos con el bot (60 carreras por posición, 15 temporadas):

| | Antes | Ahora |
|---|---|---|
| Temporadas por ascenso (con descensos incluidos) | 2–3,4 según la liga | **1,6–1,9 en todas las posiciones** |
| Llegada a la NBA (mediana) | casi nunca en 12 temporadas | **temporada 8–10** |
| Un jugador recién creado gana en 3ª FEB | 35–40 % | 60–67 % |
| Título en la 1ª temporada en una liga | 24–46 % | 55–65 % |
| Estrellas por temporada | 11–15 | 16–19 |

- El bot es peor que un humano, así que jugando se debería ir algo más rápido.
- **Hay que confirmar jugando** que la 3ª FEB no se haga demasiado fácil. Si lo es, bajar el ajuste de 3ª FEB de −6 a −4.
- La versión antigua (publicada) ascendía mucho más despacio. La estimación vieja de "NBA hacia la temporada 9–10" era optimista; se descubrió al medir con carreras enteras.

---

## 5. Rivales

Datos reales de noviembre de 2026 (5 mejores de cada liga y su máximo anotador). **Inventados por mí:** atributos de equipo, estilos, ataques firma, colores y la mayoría de dorsales. Todo está en `src/data/teams.js`.

### 5.1 3ª FEB

| Equipo | Estilo | T/P/F/Fís/D | Ritmo | Estrella | Ataque firma |
|---|---|---|---|---|---|
| CB Tarragona (favorito) | Muy completo, gran 1c1, flojo en defensa | 70/65/70/70/50 | Normal | Loras (pívot) | Pick and pop |
| Mataró | Triplistas y físicos, poco defensivos | 72/50/60/70/40 | Normal | Joanola (alero) | Ataque al aro |
| Inca | Muy rápidos, mucho triple | 68/55/55/60/50 | Rápido | Víctor Serrano (pívot) | Dominio del rebote |
| Mollet | Táctico, muchos pases, poco físico | 55/75/60/40/60 | Lento | Soto (pívot) | Poste creador |
| Esparreguera | No defiende, corre, finaliza | 45/50/68/70/35 | Rápido | Víctor Castellón (base) | Triple lejano (difícil de defender) |

### 5.2 2ª FEB (Grupo B)
Benicarló (David Orrit, base) · Sant Antoni (Kai Johnson, escolta) · CB Zaragoza (Japhet Medor, base) · Huesca (Zion Williams, escolta) · Prat (Adrià Amabilino, ala-pívot). Sus estilos y ataques firma están **pendientes de revisar por Sergi**.

### 5.3 Ligas superiores

| Liga (techo) | Equipos y estrellas |
|---|---|
| 1ª FEB (84) | Alicante (Macio Teague), Palencia (Spencer Littleson), Gran Canaria (Marques Townes), Estudiantes (Omar Silverio), Cantabria (Kyler Jenkins). Todos escoltas: poca variedad de emparejamientos. |
| ACB (90) | Real Madrid (Luwawu-Cabarrot, alero), Valencia (TJ Shorts, base), Tenerife (Kyle Guy, escolta), Barça (Tyrese Martin, alero), Casademont Zaragoza (Justin Jaworski, escolta) |
| Euroliga (95) | Olympiacos (Vezenkov, ala-pívot), Panathinaikos (Kendrick Nunn, escolta), Valencia (TJ Shorts, base), Fenerbahçe (Horton-Tucker, alero), Real Madrid (Théo Maledon, base) |
| NBA (99) | Spurs (Wembanyama, pívot), Lakers (Dončić, base), 76ers (Maxey, base), Timberwolves (McDaniels, alero), Rockets (Şengün, pívot) |

- Los nombres reales no son un problema para uso personal. **Si el juego se publica algún día, habría que inventarlos.**

---

## 6. Mapa de la temporada y estrellas (estilo Score! Hero)

- **La ficha tiene 4 pestañas:**
  - **Temporada:** el mapa.
  - **Jugador:** atributos, puntos libres y ataques equipados.
  - **Tienda.**
  - **Liga:** clasificación, historial y estadísticas.
- **Mapa:** un camino de abajo arriba sobre una pista de parqué. Tiene 10 jornadas, semifinal y final 🏆, y arriba el premio ("Campeón: asciende a…").
  - Cada partido es un círculo con los colores del rival, su número y el nombre corto (✈ si es fuera). Una vez jugado muestra el resultado y sus estrellas.
  - Tu muñeco, con tu dorsal, está junto al partido que toca, que late. Al volver de un partido camina al siguiente.
  - Si tocas un partido sale su tarjeta. La del que toca tiene objetivos, mejoras y los botones Jugar/Simular. La de los jugados, resultado y estrellas. La de los futuros, el rival. Cuando ya no te quedan partidos, cualquier tarjeta muestra "Cerrar temporada".
- **Estrellas por partido:**
  - ★ ganar;
  - ★★ ganar de 10 o más;
  - ★★★ además dejar a la estrella rival en 0 puntos con su ataque firma.
  - Los partidos simulados dan como mucho ★.
- Las estrellas se acumulan entre temporadas y se gastan en la tienda.

---

## 7. Tienda de estrellas

Precios de la versión nueva (código local). En la publicada son unos 2/3 de estos.

**Para un partido:** se compran, se guardan y se activan en la tarjeta del partido. Como mucho 2 por partido y no sirven al simular.

| Mejora | Precio | Efecto |
|---|---|---|
| 🥤 Bebida isotónica | ★3 | Sin cansancio en el 4º cuarto y el equipo +3 % en ese cuarto |
| 🔥 Calentamiento extra | ★3 | +5 % en tus ataques y +2 % el equipo en la 1ª parte |
| ⏱️ Tiempo muerto extra | ★3 | Un tiempo muerto más |
| 📼 Vídeo del rival | ★4 | Su estrella −12 % en su firma; el rival −1 % |
| 📣 Charla del entrenador | ★4 | +6 % en tus ataques y +4 % el equipo en el 4º cuarto y la prórroga |

**Para la temporada:** Entrenador personal (★15), +25 % de experiencia hasta la pretemporada.

**Para siempre:**
- Sesión de entrenamiento: +1 punto libre, por ★12, 18, 24…
- Banquillo largo: 3 tiempos muertos siempre, ★20, una sola vez.
- Especialista: +1 uso fijo en un ataque, por ★9 y ★13; como mucho +2 por ataque.

**Lo medido:**
- Cada mejora de un partido sube las victorias unos 4–5 puntos.
- La primera versión, que solo afectaba a tus posesiones clave, apenas servía, y por eso se reforzó.
- Gastarlo todo en mejoras permanentes **no acelera la carrera** de forma medible, porque lo que limita son los techos.

---

## 8. Interfaz

- **Escena tipo Pokémon:** tu jugador abajo a la izquierda y la estrella rival arriba a la derecha, con cuadros de información.
  - Tu barra muestra los usos que te quedan; la del rival, los usos de su firma.
  - Muñecos SVG, más grandes cuanto más grande es la posición.
  - Animaciones: el atacante se lanza, el balón vuela, el que recibe tiembla y sale un texto grande (+2, +3, FALLO, ¡PÉRDIDA!).
- **SESE en azul y blanco.** Los rivales vestidos de azul juegan de blanco.
- **Móvil primero:** pantalla vertical y botones grandes.
- **Ordenador:** pista a la izquierda y ataques a la derecha. La ficha y el mapa se ven a dos columnas. Teclas 1–9 para atacar, T para tiempo muerto y Esc para cancelar.
- **Guardado:** 3 ranuras en el navegador.
- **Copia de seguridad:** un código de texto (`MCSC1:…`) con toda la carrera, para copiar y pegar. Sirve para no perderla y para pasarla a otro dispositivo o a otra dirección web.

---

## 9. Arquitectura técnica

- **Web, no juego de ordenador nativo:** el mismo código funciona en móvil y ordenador. Si algún día se quiere en Steam, se puede empaquetar sin reescribirlo.
- **Tres capas:**
  - `src/data`: equipos, ataques, posiciones y dificultad. Se editan sin tocar la lógica.
  - `src/core`: las reglas, sin pantalla (carrera, partido, temporada, tienda, copia, azar con semilla).
  - `src/ui`: la interfaz, que solo pinta.
  - Regla: el motor nunca toca la pantalla y la interfaz nunca decide reglas.
- **Sin dependencias:** JavaScript con módulos y tipos en comentarios (`// @ts-check` + `src/types.d.ts`).
- **Comandos:**

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local para jugar con el código tal cual |
| `npm test` | 23 pruebas: datos, motor, temporadas, equilibrio, ritmo de ascensos, mapa, tienda, copia |
| `npm run check` | Comprobación de tipos (necesita TypeScript) |
| `npm run build` | Genera `dist/index.html`, un solo archivo que se abre con doble clic |
| `npm run all` | Todo lo anterior |
| `npm run balance` | % de victorias por posición |
| `node tools/ladder.mjs 40 15` | Ritmo de ascensos liga a liga |
| `node tools/career.mjs 60 12 no` / `si` | Carreras enteras sin tienda o gastando en ella |

- **Publicación prevista:** GitHub Pages. El flujo `.github/workflows/pages.yml` publica solo si pasan las pruebas. Falta crear el repositorio.

---

## 10. Estado del desarrollo

**Hecho:**
- Partido completo: posesiones clave, equipo de fondo, defensas, contextos, tiempos muertos, emparejamientos e IA del rival.
- Las 5 posiciones con sus mecánicas, ataques y ramas.
- Progresión: experiencia por uso, puntos libres, techos y desbloqueos.
- Temporada completa: liga, playoff, pretemporada, premios, fichajes, ascensos y descensos.
- Escalera completa de 6 ligas con equipos reales.
- Guardado en 3 ranuras y copia de seguridad.
- Proyecto estructurado con pruebas automáticas.
- Versión de ordenador.
- Mapa de temporada con estrellas.
- Tienda de estrellas.
- Dificultad ajustada a 1–2 temporadas por ascenso (solo en el código local).

**Hecho pero sin comprobar del todo:**
- La dificultad nueva y los precios nuevos: pasan las pruebas, pero falta abrirlo en el navegador, jugarlo y publicarlo.

**Nunca probado por un humano:**
- El juego entero, más allá de partidos sueltos. **Todo el equilibrio está medido con un bot.**

---

## 11. Plan: próximos pasos (por prioridad)

> **Nota sobre el rumbo:** en las últimas sesiones se añadieron muchas funciones seguidas (estructura, mapa, tienda, dificultad) sin que nadie jugara una temporada entre medias. Lo más valioso ahora no es programar más, sino **jugar y decidir con lo que se vea**.

1. **Comprobar y publicar la versión nueva** (sección 0).
2. **Jugar una temporada completa** con una posición, apuntando:
   - ¿Los partidos se hacen largos o cortos?
   - ¿Qué ataques no usas nunca?
   - ¿La 3ª FEB es demasiado fácil con la dificultad nueva?
   - ¿Se entiende el mapa? ¿Usas la tienda?
   - ¿Qué es aburrido o confuso?
3. **Ajustar con lo apuntado.** Cada ajuste es un número en `src/data`; después se mide con las herramientas de la sección 9.
4. **Subir a GitHub** para tener historial de cambios y publicación automática.
5. Solo después, **elegir una ampliación** de la sección 13.

---

## 12. Decisiones pendientes

- ¿La 3ª FEB debe ser tan fácil? (Ahora un jugador nuevo gana unos 2 de cada 3 partidos.)
- ¿Sobran los ataques que el bot no usa?
- Revisar estilos y ataques firma de la 2ª FEB (aplazado por Sergi).
- ¿Playoff a partido único o al mejor de 3? A partido único hay mucho azar.
- ¿Quinteto ideal como premio? Está diseñado pero no implementado.

---

## 13. Ampliaciones futuras (fuera de la versión actual)

- Compañeros de equipo con atributos propios y fichajes en el SESE (más tipo mánager).
- Faltas personales del jugador.
- Sonido (aplazado por Sergi).
- Aspecto del jugador personalizable (podría ser otro uso de las estrellas).
- Niveles de dificultad seleccionables (ya es fácil: `src/data/difficulty.js`).
- Minijuego de tiros libres.
- Estadísticas de eficiencia por ataque.
- Catalán.
- Edad, pico de rendimiento y retiro.

---

## 14. Ideas descartadas (y por qué)

- **Restar vida al rival:** no encaja con el baloncesto; se suman puntos.
- **Energía y usos a la vez:** redundante; solo hay usos.
- **Usos sin recarga en toda la partida:** te quedabas sin ataques.
- **Restar puntos de clasificación al perder:** se usa el sistema FEB.
- **Rivales que siempre escalan con tu nivel:** mejorar dejaba de tener sentido.
- **Situaciones sueltas con marcador inventado:** se juegan partidos por cuartos.
- **Elegir la defensa en cada posesión o en cada cuarto:** demasiadas interrupciones; se elige una vez por partido.
- **Pocos usos por ataque:** acababas tirando el tiro básico; se duplicaron.
- **4 posesiones clave por cuarto:** se hacía largo.
- **Liga de 16 equipos:** demasiado larga.
- **Experiencia solo por aciertos:** los atributos bajos nunca subían.
- **Sin puntos libres:** no se podían corregir los puntos débiles.
- **Pase al cortador** como ataque propio: repetitivo.
- **Jugar contra tu par:** se prefiere el duelo contra la estrella.
- **Mapa de tiro en pantalla:** poco útil en el móvil.
- **Acabar el juego en 1ª FEB:** se amplió hasta la NBA.
- **Elegir rama al primer ascenso:** si no ascendías, nunca elegías.
- **Juego nativo de ordenador (Unity…):** se perdía el móvil.
- **Mejoras de la tienda que solo afectan a tus posesiones clave:** apenas cambiaban nada.
