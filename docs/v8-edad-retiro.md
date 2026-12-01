# v8: edad y retiro

> Estado: **diseño aprobado por Sergi (01/12/2026). Entrega 1 programada, con el ajuste de «cuidarse» elegido por Sergi (8 puntos, máximo 2 atributos por verano). Publicada (01/12/2026).** La entrega 2 (retiro y Salón de la fama) está programada, sin publicar: falta que Sergi la pruebe.
> Idea de Sergi: que a partir de una edad bajen las estadísticas y se pueda elegir retirarse. Da un final a la carrera, que hoy no lo tiene.

## Decidido por Sergi (01/12/2026)
| Tema | Decisión |
|---|---|
| Edad | Empieza con **20**; cada temporada, un año. **Baja desde los 32** (temporada 13) |
| Cómo baja | **Por atributo**: Físico, Finalización y Defensa, más que Tiro y Pase. Baja el **techo** |
| Movimientos | Lo comprado **se conserva siempre**, aunque baje el atributo |
| Puntos libres de veterano | **Cuidarse**: cada verano, 8 puntos evitan la bajada de un atributo, **como mucho 2 por verano** |
| Retiro | **En la pretemporada**, desde que empieza a bajar; **obligatorio a los 40** |
| Al retirarse | Despedida con resumen, **Salón de la fama** en la portada (en ese navegador) y ranura libre |
| Carreras empezadas | Edad por temporadas, **máximo 30** el día de la actualización |

## Reglas exactas
- **Edad** = 20 + temporada − 1. Se guarda la edad en la temporada 1 (`age0`); en carreras viejas, la menor entre 20 y 30 − (temporada − 1).
- **Al cumplir 32** se fija un techo por atributo: el mayor entre tu atributo y el techo de tu liga (si asciendes ese verano, el de la liga nueva). Ese verano y cada uno siguiente baja: **Fís −3, Fin −3, Def −3, Tiro −1, Pase −1** (suelo: 40).
- El atributo baja solo si queda por encima del techo nuevo. Los que estén por debajo se pueden entrenar hasta él. Cambiar de liga después ya no cambia el techo.
- **Cuidarse:** 8 puntos por atributo, como mucho 2 atributos cada verano. La pretemporada enseña la bajada («99 → 96») antes de confirmar, y se puede deshacer hasta empezar la temporada.
- **Pretemporada desde los 31:** «Seguir un año más» o «Retirarme» (dos toques). Al cerrar la temporada de los **39** solo se puede retirar: la última posible es la 20.
- La liga a la que se asciende en la última temporada cuenta en el palmarés.
- Nada cambia antes de los 32, ni el refuerzo de rivales en Euroliga y NBA.

## Por qué baja el techo (medido)
Si solo bajan los puntos no se nota: se ganan ~12 puntos libres por temporada y se recuperan. Con −4 en todo cada verano, el bot seguía ganando el 68 %.

## Medido en la entrega 1 (`node tools/veteran.mjs 120`, semilla fija)
Victorias (%) por edad, las cinco posiciones juntas:

| | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 |
|---|---|---|---|---|---|---|---|---|---|
| Sin cuidarse | 69 | 60 | 50 | 45 | 46 | 41 | 40 | 43 | 44 |
| Cuidándose: 8 puntos, sin límite | 69 | 69 | 68 | 63 | 59 | 54 | 51 | 50 | 48 |
| Cuidándose: 12 puntos, sin límite | 69 | 69 | 63 | 59 | 50 | 50 | 46 | 44 | 43 |
| **Cuidándose: 8 puntos, máximo 2 por verano (elegido)** | 69 | 63 | 62 | 58 | 54 | 52 | 53 | 49 | 49 |

- **Con 8 o 12 puntos sin límite, el primer verano no se nota:** se llega a los 32 con puntos ahorrados (44 en la carrera de prueba), porque con todo al máximo no se podían gastar. Con máximo 2 por verano se nota desde el primero y la bajada es regular.
- Sin cuidarse, desde los 36 las victorias se estabilizan en el 40–44 %: el SESE desciende y se encuentra rivales más flojos. En la NBA sigue el 58 % a los 35 y el 4 % a los 39.
- Entre los 32 y los 35, las posiciones quedan a ≤10 puntos en todas las variantes (la mayor diferencia, 9, sin cuidarse a los 34).
- **Antes de los 32 no cambia nada:** `entry.mjs` da resultados idénticos en las cinco ligas. Jugador nuevo en 3ª FEB, 58–64 %. Ritmo: 1,3–1,5 temporadas por ascenso; NBA mediana T8. Llega a la NBA en 15 temporadas el 96 % (antes, 100 %): quien no ha llegado a los 32 lo tiene más difícil.

## Criterios para cerrar la v8
- [x] Sin cambios de equilibrio antes de los 32.
- [x] Desde los 32, las victorias bajan año a año (salvo azar) y las posiciones quedan a ≤10 puntos entre los 32 y los 35, con y sin cuidarse. *(sin cuidarse, se estabilizan desde los 36)*
- [ ] Un tester entiende sin ayuda por qué baja, qué es cuidarse y cómo retirarse.
- [ ] El tester se retira, ve su cuadro en el Salón y empieza otra carrera (o dice que le apetece).
- [ ] Las carreras guardadas se abren sin perder nada y nadie tiene más de 30 años al actualizar. *(comprobado con pruebas; falta un tester)*

## Entregas
1. **Edad y bajada:** edad, techos de veterano, cuidarse, movimientos conservados y carreras antiguas. **Programada.**
2. **Retiro y Salón de la fama:** retirarse, despedida, Salón y ranura libre. **Programada, sin publicar.** Se guarda primero el cuadro y después se libera la ranura. No entra: compartir el Salón, meterlo en la copia de seguridad, puntuaciones de legado ni anunciar la última temporada.

**Comprobado en la entrega 2:** 5 pruebas nuevas (96 en total); móvil de 360 px en claro y oscuro, y Salón en ordenador, sin errores; si el navegador no puede guardar, ni se retira ni se pierde nada. Peso: 318 KB. No toca el equilibrio.

Sergi pidió publicar la 1 y seguir con la 2 (01/12/2026). Conocido: si se restaura la copia de una carrera ya retirada y se vuelve a retirar, sale dos veces en el Salón.

**Para probar sin jugar 12 temporadas:** `node tools/veteran.mjs codigo Base` da la copia de seguridad (MCSC1) de un jugador de 30 años en la NBA; se pega en Portada → Restaurar. También vale cualquier otra posición.
