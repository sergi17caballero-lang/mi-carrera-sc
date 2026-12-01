# v7: las cinco posiciones

> 📦 **Documento histórico:** algunas reglas y números pueden quedar superados. El juego de hoy está en [`../juego.md`](../juego.md).

> Estado: **cerrada ✅ (etiqueta `v7.0`, 01/12/2026).** Publicada el 27/11/2026, probada por un tester («está muy bien») y aprobada por Sergi.
> Encargo de Sergi: «más posiciones», con sus recursos técnicos; después, una misión autónoma: todas las posiciones diferenciadas y equilibradas, explicadas en el juego. El 3D se aplaza (decisión de Sergi).

## Decisiones
- **Sergi:** las cinco posiciones; base y pívot conservan su árbol; **pas perdut** = finalizar con un solo paso para que el defensor no lea el tapón; **fence finish** = lo mismo, con dos pasos cortos y rápidos; el 3D, para después.
- **Claude (con la misión autónoma), aprobadas por Sergi el 01/12/2026:**
  - Las ramas antiguas desaparecen: **las cinco posiciones tienen árbol** (3 facetas × 6 niveles, élite solo en la especialización).
  - Se retiran «Triple desde muy lejos» y «Penetración con contacto» (no encajaban en el árbol; nadie los tenía porque esas posiciones estaban ocultas).
  - **Swing step** se interpreta como la variante del eurostep en la que el balón pasa por delante del cuerpo («Eurostep / swing step», alero).
  - El límite de peso de 290 KB se supera: **304 KB** (los 54 movimientos con su texto). **Decidido por Sergi (01/12/2026): el límite sube a 320 KB.**

## Cada posición juega distinto (papel en el partido)
El motor ya no pregunta «¿eres pívot?»: lee el papel de la posición (`role` en `src/data/positions.js`) y, si ya tienes especialización, le suma su ventaja (`perk` en `src/data/tree.js`).

| Posición | En el partido | Especialización (ejemplos) |
|---|---|---|
| **Base** · el que manda | Asistencias +12 % al siguiente ataque (los demás, +8 %); la presión le roba un 60 % menos; manos rápidas: +3 % de pérdidas del rival | Dirección: asistencias +16 % · Tiro: racha |
| **Escolta** · el tirador que defiende | **Racha:** +4 % por canasta seguida (hasta +12 %); el ataque firma rival, −6 % | Defensa y transición: firma, otro −6 %, y +4 % de pérdidas rivales · Tiro tras bote: racha de +6 % |
| **Alero** · el comodín | Alternar dentro y fuera: +5 %; defiende las alas: triples y penetraciones del rival, −2 % | 3&D: firma −4 % y alas −2 % más · Media distancia: alternar da +8 % |
| **Ala-pívot** · el grande que abre la pista | 45 % de los rebotes defensivos, y cada uno da +8 % al siguiente ataque; algo de rebote ofensivo | Poste medio: protege el aro · Point forward: asistencias +12 % |
| **Pívot** · el dueño de la zona | Rebote ofensivo (muchas segundas oportunidades), 55 % de los rebotes defensivos, el rival saca menos rebotes de ataque y tira un 4 % peor cerca del aro | Aro y físico: más rebote ofensivo · Poste: protege más el aro |

Además: **perfiles** al crear la carrera (3 por posición: uno equilibrado y dos que cambian 4 puntos de un atributo a otro, p. ej. escolta Tirador o Defensor) y **media por posición** (la carta pesa más los atributos importantes de cada una: el Pase al base, Finalización y Físico al pívot…).

## Árboles nuevos (los de base y pívot no cambian)
✓ = ya existía (con el requisito ajustado a su nivel).

**Escolta**
| Nivel · liga | Tiro tras bote (Tiro) | Penetración (Finalización) | Defensa y transición (Defensa) |
|---|---|---|---|
| 1 · 3ª FEB | Pull up | Entrada lateral | Contraataque tras robo ✓ |
| 2 · 2ª FEB | Side step de 3 | Pas perdut | Triple de esquina ✓ |
| 3 · 1ª FEB | Pull back y triple | Floater | Triple en transición ✓ |
| 4 · ACB | Step back de 3 | Fence finish | Tapón y contraataque |
| 5 · Euroliga ★ | Fade away | Pinoy step | Robo y mate |
| 6 · NBA ★ | Step back de élite | Pinoy step a aro pasado | Robo y triple en carrera |

**Alero**
| Nivel · liga | Entradas (Finalización) | Media distancia (Tiro) | 3&D (Defensa) |
|---|---|---|---|
| 1 · 3ª FEB | Entrada por el medio | Jump stop y tiro | Triple tras pase extra ✓ |
| 2 · 2ª FEB | Parar y cruzar | Pull up | Contraataque por banda ✓ |
| 3 · 1ª FEB | Entrada a aro pasado | Side step de 3 | Cierre y triple |
| 4 · ACB | Eurostep / swing step ✓ | Fade away | Defender al mejor y correr |
| 5 · Euroliga ★ | Rondo fake | Fade away de élite | Triple de esquina de élite |
| 6 · NBA ★ | Reverso en el aire | Media imparable | Jugador total |

**Ala-pívot**
| Nivel · liga | Poste medio (Finalización) | Stretch (Tiro) | Point forward (Pase) |
|---|---|---|---|
| 1 · 3ª FEB | Semigancho | Triple liberado ✓ | Pase sin mirar ✓ |
| 2 · 2ª FEB | Reverso | Jump stop y tiro | Dirigir el contraataque ✓ |
| 3 · 1ª FEB | Fade away de espaldas | Triple sobre bote ✓ | Pase al cortador |
| 4 · ACB | Semigancho a la media vuelta | Pick and pop tras finta | Mano a mano |
| 5 · Euroliga ★ | Fade away imparable | Triple de cuatro abierto | Point forward de élite |
| 6 · NBA ★ | Semigancho del cielo | Stretch de élite | Director total |

Todos los recursos de Sergi están en el juego: Pull up, Side step, Pull back, Step back, Fade away, Jump stop, Pas perdut, Fence finish, Floater, Pinoy step, Rondo fake, Entradas (lateral, por el medio, a aro pasado), Parar y cruzar, Eurostep / swing step, Reverso y Semiganchos. Cada uno tiene una ventaja y una debilidad con sentido en la pista (p. ej. el pas perdut, + contra grandes que no llegan a medir el tapón, − contra físicos que te desequilibran).

## Explicado en el juego
- **Crear carrera:** las cinco posiciones (muñecos de distinto tamaño) y, debajo, la ficha de la elegida: qué hace, cómo influye en el partido, puntos fuertes y débiles, atributos (★ los importantes), perfiles para elegir y sus 3 facetas con la ventaja de especializarse.
- **Guía** (nuevo mosaico en el Inicio, también en Opciones y en Cómo se juega): las cinco posiciones, para qué sirve cada atributo y «¿cuál elijo?».
- **Mi jugador → Ficha:** «Tu papel» y, si la tienes, la ventaja de tu especialización.
- **Partido:** rótulos de la racha («🔥 Racha +8 %»), del rebote para correr y de la versatilidad, y la narración lo cuenta («¡En racha! +8 % en la siguiente», «Sales corriendo: +8 %»).

## Medido (27/11/2026, bot)
| Medida | Objetivo | Resultado |
|---|---|---|
| Jugador nuevo en 3ª FEB (`npm run balance`, 300) | 50–65 %, a ≤10 puntos | Base 60,5 · Escolta 61,4 · Alero 64,9 · Ala-pívot 60,2 · Pívot 57,4 |
| Temporadas por ascenso (`ladder.mjs 12 15`) | 1–2 | 1,3–1,8; NBA mediana T8, todas las carreras llegan |
| Al llegar a cada liga (`entry.mjs <liga> 16 40`) | 50–65 % | 2ª FEB 54–59 · 1ª FEB 53–63 · ACB 59–65 · Euroliga 51–55 · NBA 49–54 |
- Antes de la v7: escolta 69,8 % en 3ª FEB (desequilibrado); base 59,3; pívot 63,5.
- El escolta es el que más cuesta subir (tirador: más irregular); el base en la NBA queda justo en el límite (49 %).
- **Al cerrar (01/12/2026, sin cambios en el juego):** base al llegar a la NBA, 49 % con 16 carreras y **51 % con 48**. Ritmo con las 20 carreras acordadas: 1,3–1,6 temporadas por ascenso, NBA mediana T8, todas llegan.

## Criterios para cerrarla
- [x] `npm run all` sin errores (79 pruebas).
- [x] Equilibrio medido con el bot (tabla de arriba).
- [x] Capturas en móvil y ordenador sin errores en la consola.
- [x] Sergi la prueba en local («me gusta») y pide publicarla.
- [x] Un tester juega una temporada con una posición nueva y la guía se entiende (confirmado por Sergi, 01/12/2026).
- [x] Decidir el límite de peso: 320 KB (pesa 304).
