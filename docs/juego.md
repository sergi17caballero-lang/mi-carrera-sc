# Cómo es el juego hoy

> **Documento de referencia de las reglas**, comprobado contra el código el 03/12/2026 (v8.0 + v9, entrega 1).
> Si otro documento dice algo distinto, vale este. Si este no coincide con el código, **vale el código** y hay que corregir este.
> Por qué se decidió cada cosa y qué se midió: [`CHANGELOG.md`](../CHANGELOG.md) y [`historia/`](historia/README.md). Qué falta: [`IDEAS.md`](../IDEAS.md).

## 1. Qué es
- **RPG de baloncesto por turnos**, inspirado en los combates de Pokémon. Creas un jugador del **SESE** (nombre, dorsal, aspecto, posición y perfil) y subes **3ª FEB → 2ª FEB → 1ª FEB → ACB → Euroliga → NBA**.
- **Para quién:** Sergi y amigos del club. Móvil primero y ratos cortos: **un partido, 5 minutos o menos**. También funciona en ordenador.
- **El bucle:** plan de partido → duelo contra la estrella rival → ★, experiencia y puntos libres → árbol de movimientos → playoff y ascenso.
- **La idea central: no hay movimiento mejor en todo.** Cada uno tiene una ventaja y una debilidad, y conviene cambiar de plan según el rival.
- **Ritmo buscado:** 1–2 temporadas por ascenso, y ganar el 50–65 % de los partidos al llegar a cada liga.
- **Usa nombres reales** de equipos y jugadores (noviembre de 2026). Si algún día se publica fuera, hay que inventarlos. Los atributos, estilos, ataques firma y la mayoría de dorsales son inventados.

## 2. El partido
Código: `src/core/match.js` · números: `src/data/difficulty.js`.

### Estructura
1. **Plan de partido:** ves a la estrella rival (posición, Físico, Defensa y la media de su liga), **cómo ataca su equipo** (v9) y eliges 4 movimientos. Durante el partido no se cambian.
2. **Salto inicial:** eliges la defensa con la que empezáis.
3. **4 cuartos con marcador acumulado.** Cada uno empieza con unos minutos simulados de todo el equipo, **en los que cuenta tu defensa** (v9). Después vienen las **posesiones clave**, donde decides tú: 2 por equipo y cuarto (3 si el rival es rápido). **Entre cuartos** ves si su ataque os está haciendo daño y puedes cambiar de defensa gratis.
4. **Prórroga** si hay empate: 1 posesión clave por equipo, sin minutos simulados, hasta que haya ganador.

Los minutos simulados dependen de la fuerza del SESE, 54 + (tu media − 53,4) × 0,95 + 5, y tienen la mitad de azar para que decida tu duelo.

### Tu turno
Llevas 4 movimientos con usos limitados y el **tiro básico**, sin límite. El acierto siempre queda **entre el 8 y el 88 %**:

> base del movimiento + (tu atributo − 50) × 0,8 − (defensa rival − 50) × 0,8 + contexto

La defensa rival es un 60 % la del equipo y un 40 % la de su estrella. El contexto:

| Qué | Cuánto |
|---|---|
| Ventaja o debilidad de **tamaño** | 3 % por cada posición de diferencia (base 1 … pívot 5), según lo interior o exterior que sea el movimiento: un triple lo nota entero y uno neutro, la mitad |
| Ventaja o debilidad de **Físico o Defensa** | 1 % por cada punto que la estrella supere **la media de las estrellas de su liga**, como mucho 10 %. Si no la supera, 0 |
| **«Te lo esperan»** | −7 % por uso reciente de la misma familia; la memoria baja medio uso con cada ataque tuyo |
| **Zona o presión** del rival | Lo que diga cada movimiento. El rival elige su defensa en cada cuarto, según su estilo |
| **Maestría** | +2, +4 o +6 % |
| **Papel de tu posición** | Racha, versatilidad, asistencia o rebote para correr (sección 4) |
| Jugar en casa | +2,5 % |
| Tras una pérdida del rival | +10 % en tu siguiente ataque |
| Cansancio (4º cuarto y prórroga) | Con Físico por debajo de 60, y más si habéis presionado |

Resultados posibles:
- **Pérdida:** el rival contraataca con +15 %.
- **Canasta:** puede ser 2+1. Los tiros libres son automáticos, según tu Tiro.
- **Fallo:** puede haber rebote ofensivo y segunda oportunidad. Desde el 3º cuarto a veces hay **bonus**: un fallo de 2 puede acabar en dos tiros libres.
- **Pase con acierto:** 2 puntos para el equipo, asistencia tuya y ventaja en tu siguiente ataque.
- **Movimiento con lectura:** tú decides si pasas (+4 %) o finalizas.

### Turno del rival
Elige entre triple, penetración, poste, tiro de media o el **ataque firma de su estrella** (usos limitados). Si va perdiendo al final, arriesga; si va ganando, juega seguro. Bajan su acierto tu Defensa, tu plan y el papel de tu posición.

| Tu defensa | A favor | En contra |
|---|---|---|
| Individual | Tu Defensa pesa el doble contra los ataques que no son firma | Nada especial |
| Zona | −10 % cerca del aro | +7 % de lejos |
| Presión | +10 % de pérdidas | +4 % de acierto; os cansa en el 4º cuarto |

### El foco del rival (v9)
Cada rival tiene en cada partido un **foco** oculto: lo que mejor le funciona. Se frena con una defensa:

| Su equipo… | Lo frena |
|---|---|
| tira mucho de fuera | Individual |
| juega dentro | Zona |
| pierde balones | Presión |

- En la previa y en el partido ves **cómo ataca su equipo** (la etiqueta). Sale de sus atributos: Tiro frente a Finalización, ±6 según su ataque firma sea de fuera o cerca del aro; «pierde balones» si su Pase queda muy por debajo de su ataque. El foco **coincide con la etiqueta el 70 %** de los partidos; si no, es otro.
- Si tu defensa **no frena su foco**, en los minutos simulados del cuarto el rival acierta **+4 puntos**. Las posesiones clave siguen como siempre (tabla de arriba).
- **Al acabar cada cuarto** ves «los tenéis frenados» u «os hacen daño desde fuera / por dentro / no les forzáis pérdidas», y eliges la defensa del cuarto siguiente **gratis**, antes de sus minutos. Si los tenéis frenados, al empezar el cuarto pueden cambiar de foco (30 %), sin avisar.
- Hoy «pierde balones» solo sale en 3ª y 2ª FEB (Mataró y Huesca).

**Tiempos muertos: 2 por partido.** Cada uno sirve para recuperar un uso del movimiento más gastado, quitar un 12 % al siguiente ataque rival o cambiar de defensa.

### Simular tu partido
Resultado según el nivel de los equipos, con −2 de fuerza para el SESE. Da menos experiencia, como mucho ★, y no suma maestría.

## 3. El jugador
Código: `src/core/career.js`.

| Atributo | Para qué sirve | Sube con… |
|---|---|---|
| Tiro | Triples, tiros de media y tiros libres | Tiros |
| Pase | Asistencias y menos pérdidas contra la presión | Pases |
| Finalización | Acierto cerca del aro | Entradas y poste |
| Físico | Rebotes, mates y aguante | Rebotes y faltas recibidas |
| Defensa | Los rivales fallan más; también la usan los movimientos de robo y contraataque | Fallos y pérdidas del rival |

- **Experiencia:** un acierto da 3 y un fallo 1, como mucho unos 15 por atributo y partido. 10 = +1 punto. Da más contra rivales fuertes y ×1,5 si el final está igualado.
- **Puntos libres:** 1 por victoria; 2 si ganas de 10 o más o al favorito. Máximo anotador +1, MVP +2.
- **Edad (v8):** empieza con 20 años y cada temporada es uno más (las carreras de antes de la v8, por temporadas y como mucho 30 al actualizar). **Al cumplir 32** se fija un techo propio por atributo, que baja cada verano: Físico, Finalización y Defensa −3; Tiro y Pase −1. Ya no depende de la liga. El atributo baja si queda por encima; si está por debajo, se puede entrenar hasta él.
- **Cuidarse (v8):** en la pretemporada, 8 puntos libres evitan que un atributo baje ese verano; como mucho, 2 atributos cada verano.
- **Techo por liga (hasta los 31):** 3ª FEB 70 · 2ª FEB 78 · 1ª FEB 84 · ACB 90 · Euroliga 95 · NBA 99. Es lo que de verdad marca el ritmo.
- **Maestría:** usos en partidos jugados. 15 → Aprendiz +2 % · 40 → Experto +4 % · 80 → Maestro +6 %. Cuentan los movimientos iniciales, pero no el tiro básico.
- **Media de la carta:** pesa más lo importante de tu posición. Solo se enseña: el motor usa la media simple de los 5 atributos.

## 4. Las cinco posiciones
Datos y textos: `src/data/positions.js`. El motor nunca pregunta «¿eres pívot?»: lee el **papel** de la posición y le suma la ventaja de la especialización.

| Posición | Tiro / Pase / Fin / Fís / Def | Su papel |
|---|---|---|
| **Base** · el que manda | 58 / 62 / 48 / 48 / 50 | Director: tus asistencias dan +12 % al siguiente ataque (los demás, +8 %), la presión casi no te roba y tus manos rápidas fuerzan más pérdidas del rival. |
| **Escolta** · el tirador que defiende | 59 / 48 / 48 / 50 / 55 | Tirador y defensor: cada canasta seguida tuya te da +4 % en la siguiente (racha, hasta +12 %), y defiendes a la estrella: su ataque firma, −6 %. |
| **Alero** · el comodín | 54 / 50 / 56 / 54 / 54 | Versatilidad: si alternas un ataque de dentro y uno de fuera, el siguiente gana +5 %. En defensa cierras las alas: triples y penetraciones del rival, −2 %. |
| **Ala-pívot** · el grande que abre la pista | 54 / 56 / 48 / 58 / 52 | Rebote para correr: coges muchos rebotes defensivos y cada uno da +8 % a tu siguiente ataque. También ayudas en el rebote de ataque. |
| **Pívot** · el dueño de la zona | 44 / 50 / 59 / 61 / 53 | Dueño de la zona: muchas segundas oportunidades cuando fallas, coges más de la mitad de los rebotes defensivos, el rival saca menos rebotes de ataque y tira peor cerca del aro (−4 %). |

**Perfiles** (se eligen al crear la carrera; «Equilibrado» no cambia nada y los otros mueven 4 puntos de unos atributos a otros): Base (Director, Equilibrado, Anotador) · Escolta (Tirador, Equilibrado, Defensor) · Alero (Slasher, Equilibrado, 3&D) · Ala-pívot (Stretch, Equilibrado, Point forward) · Pívot (Dominador, Equilibrado, Moderno).

## 5. El árbol de movimientos
Código: `src/data/tree.js` (facetas y precios) y `src/data/attacks.js` (cada movimiento).

- Cada posición tiene **3 facetas × 6 niveles, uno por liga**. Los 4 movimientos iniciales no están en el árbol: se tienen siempre.
- Para comprar un movimiento hace falta haber **jugado en su liga o en una superior**, llegar al **atributo** que pide, tener el **nivel anterior** de la faceta y pagar las **★**. Si desciendes, lo abierto sigue abierto, y lo comprado se conserva aunque el atributo baje con la edad.
- **Precio por nivel:** nivel 1 ★6 · nivel 2 ★9 · nivel 3 ★12 · nivel 4 ★15 · nivel 5 ★15 · nivel 6 ★20.
- **Niveles 1–4:** se pueden tener en las tres facetas.
- **Élite (niveles 5–6): solo en una faceta, tu especialización.** Se elige al comprar el primer movimiento de élite (con aviso), es definitiva y da una **ventaja propia en el partido**.
- Como mucho, 14 de los 18 movimientos: nunca se tiene todo.
- Solo se compra en la pestaña Árbol.

Entre paréntesis, el atributo que pide. La última columna es lo que ganas si te especializas en esa faceta.

**Base** · iniciales: Penetración, Pick and roll, Triple tras bote, Media tras bote

| Faceta | 1 · 3ª FEB | 2 · 2ª FEB | 3 · 1ª FEB | 4 · ACB | 5 · Euroliga ★ | 6 · NBA ★ | Si te especializas |
|---|---|---|---|---|---|---|---|
| **Bote y penetración** | Parar y cruzar pierna (Fin 52) | Eurostep (Fin 60) | Bombita (floater) (Fin 76) | Penetración y doble paso (Fin 80) | Spin y bandeja (Fin 88) | Mate en carrera (Fin 94) | Nadie te roba: la presión ya no te hace perder balones. |
| **Tiro** | Tiro tras bloqueo (Tiro 60) | Step-back de 3 (Tiro 62) | Crossover y triple (Tiro 80) | Tiro tras finta (Tiro 86) | Triple en transición de élite (Tiro 90) | Triple desde el logo (Tiro 95) | Racha: cada canasta seguida, +2 % en la siguiente (hasta +6 %). |
| **Dirección** | Pick and roll con lectura (Pase 65) | Pase sin mirar (Pase 72) | Pase picado en el bote (Pase 80) | Pick and roll de élite (Pase 86) | Pase por la espalda (Pase 90) | Asistencia imposible (Pase 95) | Tus asistencias dan otro +4 % al siguiente ataque. |

**Escolta** · iniciales: Triple tras indirecto, Catch and shoot, Tiro de media, Penetración

| Faceta | 1 · 3ª FEB | 2 · 2ª FEB | 3 · 1ª FEB | 4 · ACB | 5 · Euroliga ★ | 6 · NBA ★ | Si te especializas |
|---|---|---|---|---|---|---|---|
| **Tiro tras bote** | Pull up (Tiro 62) | Side step de 3 (Tiro 66) | Pull back y triple (Tiro 76) | Step back de 3 (Tiro 82) | Fade away (Tiro 88) | Step back de élite (Tiro 94) | Racha más larga: cada canasta seguida, +6 % (hasta +18 %). |
| **Penetración** | Entrada lateral (Fin 52) | Pas perdut (Fin 60) | Floater (Fin 74) | Fence finish (Fin 80) | Pinoy step (Fin 88) | Pinoy step a aro pasado (Fin 94) | Bote seguro: la presión casi no te roba. |
| **Defensa y transición** | Contraataque tras robo (Def 58) | Triple de esquina (Def 64) | Triple en transición (Def 74) | Tapón y contraataque (Def 80) | Robo y mate (Def 88) | Robo y triple en carrera (Def 94) | Especialista defensivo: el ataque firma rival, otro −6 %, y el rival pierde más balones. |

**Alero** · iniciales: Penetración, Triple, Corte sin balón, Aclarado 1c1

| Faceta | 1 · 3ª FEB | 2 · 2ª FEB | 3 · 1ª FEB | 4 · ACB | 5 · Euroliga ★ | 6 · NBA ★ | Si te especializas |
|---|---|---|---|---|---|---|---|
| **Entradas** | Entrada por el medio (Fin 58) | Parar y cruzar (Fin 62) | Entrada a aro pasado (Fin 74) | Eurostep / swing step (Fin 80) | Rondo fake (Fin 88) | Reverso en el aire (Fin 94) | Bote seguro: la presión casi no te roba. |
| **Media distancia** | Jump stop y tiro (Tiro 56) | Pull up (Tiro 62) | Side step de 3 (Tiro 74) | Fade away (Tiro 80) | Fade away de élite (Tiro 88) | Media imparable (Tiro 94) | Más versátil: alternar dentro y fuera da +8 %. |
| **3&D** | Triple tras pase extra (Def 56) | Contraataque por banda (Def 62) | Cierre y triple (Def 74) | Defender al mejor y correr (Def 80) | Triple de esquina de élite (Def 88) | Jugador total (Def 94) | Defensor de alas: el ataque firma rival, −4 %, y sus triples y penetraciones, otro −2 %. |

**Ala-pívot** · iniciales: Pick and pop de 3, Tiro de media, Pase desde el poste alto, Continuación

| Faceta | 1 · 3ª FEB | 2 · 2ª FEB | 3 · 1ª FEB | 4 · ACB | 5 · Euroliga ★ | 6 · NBA ★ | Si te especializas |
|---|---|---|---|---|---|---|---|
| **Poste medio** | Semigancho (Fin 50) | Reverso (Fin 58) | Fade away de espaldas (Fin 74) | Semigancho a la media vuelta (Fin 80) | Fade away imparable (Fin 88) | Semigancho del cielo (Fin 94) | Defiendes la zona: el rival tira peor cerca del aro y saca menos rebotes. |
| **Stretch** | Triple liberado (Tiro 58) | Jump stop y tiro (Tiro 64) | Triple sobre bote (Tiro 74) | Pick and pop tras finta (Tiro 80) | Triple de cuatro abierto (Tiro 88) | Stretch de élite (Tiro 94) | Racha: cada canasta seguida, +2 % en la siguiente (hasta +6 %). |
| **Point forward** | Pase sin mirar (Pase 58) | Dirigir el contraataque (Pase 64) | Pase al cortador (Pase 74) | Mano a mano (Pase 80) | Point forward de élite (Pase 88) | Director total (Pase 94) | Tus asistencias dan otro +4 % al siguiente ataque. |

**Pívot** · iniciales: Poste bajo, Continuación, Gancho, Tiro de media

| Faceta | 1 · 3ª FEB | 2 · 2ª FEB | 3 · 1ª FEB | 4 · ACB | 5 · Euroliga ★ | 6 · NBA ★ | Si te especializas |
|---|---|---|---|---|---|---|---|
| **Poste** | Reverso (Fin 62) | Juego de fuerza (Fin 66) | Gancho a la media vuelta (Fin 80) | Finta en el poste (dream shake) (Fin 86) | Gancho del cielo (Fin 90) | Mate tras giro (Fin 95) | Muro: el rival tira todavía peor cerca del aro. |
| **Aro y físico** | Mate (Fís 64) | Palmeo (Fís 66) | Mate con contacto (Fís 80) | Alley-oop (Fís 86) | Mate destructor (Fís 90) | Dominio de la pintura (Fís 95) | Rebote ofensivo: aún más segundas oportunidades. |
| **Tiro y pase** | Cara al aro (Tiro 52) | Pase desde el poste (Pase 58) | Pick and pop de 3 (Tiro 66) | Poste alto creador (Pase 82) | Triple de pívot moderno (Tiro 80) | Pívot director (Pase 95) | Tus asistencias dan otro +4 % al siguiente ataque. |

## 6. La temporada y la carrera
Código: `src/core/season.js` · equipos: `src/data/teams.js`.

- **Liga:** 6 equipos (el SESE y 5 rivales) a doble vuelta, 10 jornadas. Victoria 2, derrota 1; desempata el enfrentamiento directo y luego la diferencia de puntos.
- **Playoff:** los 4 primeros, a partido único (1º–4º y 2º–3º). **El campeón asciende.** El último desciende, salvo en 3ª FEB.
- **Pretemporada:** resumen, premios (MVP y máximo anotador, entre tú y las 5 estrellas), ascenso o descenso, fichajes y, desde los 31, la bajada por edad y cuidarse.
- **Fichajes de los rivales:** cada uno mejora o empeora un poco. Si quedas 1º o 2º, los dos mejores rivales se refuerzan +1 o +2. Al cambiar de liga empiezan de cero.
- **Final de carrera:** en Euroliga y NBA, si quedas 1º o 2º o ganas el título, **todos** los rivales suben +2 o +3 cada verano, hasta +12. Tras ganar la NBA se puede seguir: la carrera acaba al retirarte.
- **Retiro (v8):** desde la pretemporada de los 31 puedes retirarte; a los 40 es obligatorio (la última temporada posible es la 20). Tu carrera entra en el **Salón de la fama** y su ranura queda libre; no se puede deshacer.
- **Estrellas por partido:** ★ ganar · ★★ ganar de 10 o más · ★★★ además, dejar a la estrella rival en 0 con su ataque firma. Se acumulan y pagan movimientos y detalles del aspecto.
- **Ajuste de los rivales por liga** (`leagueAdj`): 3ª FEB −3 · 2ª FEB −2 · 1ª FEB +1 · ACB +1 · Euroliga +4 · NBA +5 (v9: antes +5 y +7).

| Liga | Rivales (estrella) |
|---|---|
| 3ª FEB | CB Tarragona (Loras, pívot) · Mataró (Joanola, alero) · Inca (Víctor Serrano, pívot) · Mollet (Soto, pívot) · Esparreguera (Víctor Castellón, base) |
| 2ª FEB | Intermáquinas Benicarló (David Orrit, base) · Class Bàsquet Sant Antoni (Kai Johnson, escolta) · CB Zaragoza (Japhet Medor, base) · Lobe Huesca La Magia (Zion Williams, escolta) · TQ-CB Prat (Adrià Amabilino, ala-pívot) |
| 1ª FEB | HLA Alicante (Macio Teague, escolta) · Iberolea Palencia (Spencer Littleson, escolta) · Cajasiete Gran Canaria (Marques Townes, escolta) · Movistar Estudiantes (Omar Silverio, escolta) · Grupo Alega Cantabria (Kyler Jenkins, escolta) |
| ACB | Real Madrid (Timothé Luwawu-Cabarrot, alero) · Valencia Basket (TJ Shorts, base) · La Laguna Tenerife (Kyle Guy, escolta) · Barça (Tyrese Martin, alero) · Casademont Zaragoza (Justin Jaworski, escolta) |
| Euroliga | Olympiacos (Sasha Vezenkov, ala-pívot) · Panathinaikos (Kendrick Nunn, escolta) · Valencia Basket (Euroliga) (TJ Shorts, base) · Fenerbahçe (Talen Horton-Tucker, alero) · Real Madrid (Euroliga) (Théo Maledon, base) |
| NBA | San Antonio Spurs (Victor Wembanyama, pívot) · Los Angeles Lakers (Luka Dončić, base) · Philadelphia 76ers (Tyrese Maxey, base) · Minnesota Timberwolves (Jaden McDaniels, alero) · Houston Rockets (Alperen Şengün, pívot) |

## 7. Pantallas
- **Portada:** 3 partidas guardadas, nueva carrera, Salón de la fama (cuando hay alguien) y restaurar una copia.
- **Barra de abajo** (fuera del partido): **Inicio · Carrera · Jugador · Árbol · Liga**.
- **Inicio:** tu jugador, el botón Jugar (o Continuar, o Cerrar temporada), Simular, los mosaicos y Opciones.
- **Carrera:** el mapa de la temporada. **Liga:** la clasificación.
- **Mi jugador:** Ficha (atributos, puntos libres, movimientos y «Tu papel»), Estadísticas, Palmarés y Aspecto.
- **Opciones:** claro, oscuro o automático; copia de seguridad; cambiar de carrera; Cómo se juega; Guía de posiciones.
- **Aspecto:** piel, pelo y barba, gratis. Detalles: cinta en la cabeza ★3, muñequeras ★3, manga de compresión ★4, zapatillas de color ★5. La camiseta es siempre la del SESE.
- **Guardado:** en el navegador de cada dispositivo. El partido se guarda en cada jugada, así que recargar no repite un tiro ni borra una derrota. La **copia de seguridad** es un código de texto (`MCSC1:…`) con toda la carrera. El Salón se guarda aparte, en el navegador, y no va en la copia.
- **Teclas en ordenador:** 1–9 atacar · T tiempo muerto · Esc cancelar.

El estilo visual («pabellón de noche, retransmisión en directo») y el contrato del muñeco `drawPlayer` están en [`historia/v6-videojuego.md`](historia/v6-videojuego.md) y siguen valiendo.

## 8. Lo que está oculto y lo que no existe
- **Oculto** (`src/data/features.js`): la **tienda** (mejoras de partido, entrenador, puntos libres…), que está programada y con pruebas, y la elección de **rama**, un resto antiguo: las ramas ya no existen, las sustituyó el árbol.
- **No existe:** compañeros con atributos, fichajes propios, faltas personales, sonido, niveles de dificultad, catalán y 3D.

## 9. Dónde se cambia cada cosa
| Quiero cambiar… | Archivo |
|---|---|
| Dificultad, peso de los atributos, rivales por liga, foco del rival (`foco`) | `src/data/difficulty.js` |
| Un movimiento (acierto, usos, ventaja, debilidad, requisito) | `src/data/attacks.js` |
| Facetas, orden, precios y ventaja de la especialización | `src/data/tree.js` |
| Maestría | `src/data/moves.js` |
| Edad, bajada y precio de cuidarse | `src/data/age.js` (medir con `node tools/veteran.mjs`) |
| Posiciones, papeles, perfiles y textos de la guía | `src/data/positions.js` |
| Equipos, estrellas y techo de cada liga | `src/data/teams.js` |
| Aspecto y precio de los detalles | `src/data/looks.js` |
| Mostrar u ocultar partes | `src/data/features.js` |
| Formato de la partida guardada | `migrate()` en `src/core/career.js`, con su prueba |

Para el equilibrio: **primero se mide, luego se cambia el número y se vuelve a medir** (comandos en el [`README.md`](../README.md)).

## 10. Última medición (v9 entrega 1, con el bot: 03/12/2026)
| Medida | Objetivo | Resultado |
|---|---|---|
| Jugador nuevo en 3ª FEB (`balance.mjs 1000`) | 50–65 % y a ≤10 puntos | Base 58,2 · Escolta 58,5 · Alero 61,1 · Ala-pívot 58,2 · Pívot 55,5 |
| Temporadas por ascenso (`ladder.mjs 20 15`) | 1–2 | 1,4–1,6; NBA mediana temporada 8 (94 % de carreras) |
| Al llegar a cada liga (`entry.mjs <liga> 16 40`) | 50–65 % | 2ª FEB 52–59 · 1ª FEB 54–65 · ACB 54–64 · Euroliga 51–56 · NBA 49–53 |
| Elegir bien frente a elegir al azar (banco de la v9, 3ª FEB / ACB) | ≥ 15 puntos | 17,1 / 16,3 (en la v8: 5,7 / 6,6) |
| Mejor frente a peor defensa contra cada rival | ≥ 10 puntos | 14,7 / 15,3 (en la v8: 2,4 / 3,0) |
| Veterano, de los 31 a los 35 (01/12/2026, `veteran.mjs 120`, v8) | Bajar cada año; posiciones a ≤10 puntos | Sin cuidarse 69 · 60 · 50 · 45 · 46; cuidándose 69 · 63 · 62 · 58 · 54 |
| Peso | 320 KB, orientativo | 322 KB |

**Límites de la medición:** el bot elige siempre el ataque de más valor esperado y no usa tiempos muertos. En defensa (v9) juega como un jugador atento: empieza con la que pide la etiqueta y cambia cuando el resumen del cuarto dice qué les hace daño. Sirve para comparar versiones; si es divertido o se entiende lo dicen los testers.

## 11. Glosario
- **Posesión clave:** la jugada que decides tú. **Duelo:** tú contra la estrella rival.
- **Ataque firma:** el ataque especial de la estrella rival.
- **Familia:** movimientos parecidos que se penalizan juntos en «te lo esperan».
- **Faceta:** columna del árbol. **Élite:** niveles de Euroliga y NBA. **Especialización:** la faceta cuya élite eliges.
- **Papel:** lo que tu posición cambia en el partido. **Perfil:** variante de atributos al empezar.
- **Racha:** canastas tuyas seguidas (cuentan hasta 3).

## 12. Ideas descartadas (no volver a proponerlas sin un motivo nuevo)
| Idea | Por qué no |
|---|---|
| Restar vida al rival | No es baloncesto: se suman puntos |
| Energía además de usos | Redundante |
| Usos sin recarga entre partidos | Te quedabas sin ataques |
| Pocos usos por ataque | Acababas tirando el tiro básico |
| 4 posesiones clave por cuarto | Se hacía largo |
| Elegir la defensa en cada posesión o cuarto | Demasiadas interrupciones |
| Rivales que siempre escalan contigo | Mejorar dejaba de tener sentido (solo se refuerzan en Euroliga y NBA si dominas) |
| Restar puntos de clasificación al perder | Se usa el sistema FEB |
| Situaciones sueltas con marcador inventado | Se juegan partidos por cuartos |
| Liga de 16 equipos | Demasiado larga |
| Experiencia solo por aciertos | Los atributos bajos nunca subían |
| Sin puntos libres | No se podían corregir los puntos débiles |
| «Pase al cortador» como ataque básico | Repetitivo (hoy existe solo en el árbol del ala-pívot) |
| Jugar contra tu par | Se prefiere el duelo con la estrella |
| Mapa de tiro en pantalla | Poco útil en el móvil |
| Acabar el juego en 1ª FEB | Se amplió hasta la NBA |
| Juego nativo de ordenador (Unity…) | Se perdía el móvil |
| Ramas, y árbol de «1 de 2 por nivel» | Los sustituyen las facetas y la especialización |
| Mejoras de tienda solo para tus posesiones clave | Apenas cambiaban nada |
