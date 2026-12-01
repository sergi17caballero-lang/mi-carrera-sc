# v5: menú principal, «Mi jugador» y personalización

> 📦 **Documento histórico:** algunas reglas y números están superados. El juego de hoy está en [`../juego.md`](../juego.md).

> Estado: **diseño aprobado por Sergi (27/11/2026).** Publicada: entregas 1 y 2 en la v5; la 3 (personalización), dentro de la v6. Los criterios con testers no se llegaron a marcar (pendientes en `IDEAS.md`).
> Ideas de Sergi (27/11/2026):
> - un menú principal desde el que ir al modo carrera o a «Mi jugador», con sus estadísticas y todo;
> - personalizar el jugador (piel, pelo, equipación).
> Decisiones ya tomadas: menú con barra abajo; personalización dentro de la v5 (última entrega); equipación siempre del SESE (azul y blanco), eligiendo solo los detalles.

## Objetivo (comprobable)
> Al abrir una carrera, el jugador sabe enseguida dónde está todo, llega a jugar igual de rápido que ahora y siente que el jugador es **suyo**: lo ve, lo personaliza y ve su historia (estadísticas y palmarés).

**Criterios para cerrarla:**
- [ ] Un tester encuentra sin ayuda cómo jugar el siguiente partido, dónde ver sus estadísticas y dónde cambiar el aspecto del jugador.
- [ ] Desde que abres la carrera hasta el plan de partido hay **2 toques o menos** (hoy, 2).
- [ ] Funciona en un móvil de 360 px de ancho, en modo claro y oscuro, sin moverse de lado.
- [ ] Las carreras guardadas se abren sin perder nada.
- [ ] No cambia el equilibrio: las medidas del bot dan lo mismo que en la v4.1 (en esta versión no se toca ninguna regla).

## 1. Estructura
- **Barra abajo**, siempre visible fuera del partido: **Inicio · Carrera · Jugador · Árbol · Liga**.
- **Inicio (el menú principal):**
  - arriba, tu jugador: muñeco, nombre, dorsal, posición, liga, media, ★ y especialización;
  - un botón grande **«Jugar: vs Real Madrid (J4)»** que lleva directo al plan de partido (o al partido a medias, si lo hay);
  - tarjetas grandes hacia Modo carrera, Mi jugador, Árbol y Liga, cada una con un resumen («Temporada 3 · 4º · 5V–2D», «+2 puntos libres», «🔓 2 para desbloquear»…);
  - abajo, **Opciones**.
- **Carrera:** el mapa de la temporada de hoy, sin cambios.
- **Árbol:** como hoy.
- **Liga:** la clasificación. El historial y las estadísticas de carrera pasan a «Mi jugador».
- **Opciones:** copia de seguridad, cambiar de carrera, **modo claro, oscuro o automático** (el del móvil) y **Cómo se juega**.
- **El partido no cambia** y la barra no aparece durante el partido.

## 2. Mi jugador
Arriba, una carta de jugador con el muñeco grande. Debajo, cuatro apartados:
1. **Ficha:** los atributos y los puntos libres (hoy, en Jugador) y los 4 movimientos que llevas, con su maestría.
2. **Estadísticas:**
   - de carrera: partidos, V–D, puntos, asistencias y rebotes por partido, T2, T3, TL y pérdidas;
   - por temporada: una fila por temporada con la liga, el puesto y los puntos, asistencias y rebotes por partido.
3. **Palmarés:**
   - títulos (con la liga y la temporada), ascensos, MVP, máximo anotador y la liga más alta alcanzada;
   - los récords de la carrera: más puntos en un partido y mejor temporada.
4. **Aspecto:** la personalización (entrega 3).

**Datos nuevos que hay que guardar** (sin cambiar ninguna regla):
- en cada temporada: si fuiste MVP o máximo anotador, y tus estadísticas completas de esa temporada;
- tu máximo de puntos en un partido.

**Carreras guardadas:**
- los títulos y los ascensos se deducen del historial que ya hay;
- los premios y las estadísticas por temporada de antes de la v5 salen como «—».

## 3. Cómo se juega
Una pantalla corta, con un apartado por tema y 2–3 frases cada uno:
- el partido (posesiones clave y usos);
- el plan de partido (ventaja y debilidad, verde y rojo);
- «te lo esperan»;
- el árbol (facetas, ligas y élite);
- las estrellas;
- los ascensos.

Se abre desde Opciones, y la primera vez que se crea una carrera también aparece un enlace «¿Primera vez? Cómo se juega».

## 4. Personalización (entrega 3)
- **Qué se puede elegir:**
  - **piel:** 5 tonos;
  - **pelo:** 5 estilos (rapado, corto, rizado, trenzas, moño) y 6 colores;
  - **barba:** sí o no;
  - **detalles de la equipación:** cinta en la cabeza, muñequeras, manga de compresión y color de las zapatillas. La camiseta siempre es del SESE: azul y blanco, con tu dorsal.
- **Dónde se ve:** en el Inicio, en «Mi jugador» y en la pista durante el partido.
- **Dónde se elige:** en «Mi jugador → Aspecto», con una vista previa en directo. Al crear una carrera se puede elegir rápido o dejarlo para después.
- **Las carreras guardadas** empiezan con el aspecto de hoy (el muñeco actual).
- **Precio (decisión de Sergi):** piel, pelo y barba, gratis y cuando quieras. Los detalles de la equipación cuestan unas ★3–5 cada uno: baratos, para que no compitan con el árbol.

## Entregas
1. **Menú y barra:** Inicio, la barra de abajo, Opciones (copia, cambiar de carrera, modo claro u oscuro) y Cómo se juega. Liga, Carrera y Árbol, recolocados.
2. **Mi jugador:** ficha, estadísticas y palmarés, con los datos nuevos guardados desde ese momento.
3. **Personalización:** el aspecto del jugador en el Inicio, en «Mi jugador» y en la pista.

Cada entrega se publica y la prueba un tester.

## Riesgos
- **Más toques para jugar.** Lo evita el botón «Jugar» del Inicio, y se comprueba con el criterio de los 2 toques.
- **La pantalla se llena en el móvil.** La barra ocupa sitio, así que los iconos deben ser pequeños, con su texto debajo.
- **El juego pesa más con la personalización.** Se queda en dibujos hechos con código (el muñeco de hoy con más piezas), sin imágenes. El objetivo es menos de 200 KB (hoy, 179 KB).
