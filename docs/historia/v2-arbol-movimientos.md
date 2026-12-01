# v2: árbol de movimientos y maestría

> 📦 **Documento histórico:** algunas reglas y números están superados. El juego de hoy está en [`../juego.md`](../juego.md).

> Estado: **v2 cerrada el 26/11/2026.** Las 3 entregas están programadas y Sergi confirmó los criterios con un tester. La 2ª FEB es la v3.
> Idea de Sergi (26/11/2026): desbloquear recursos técnicos (p. ej. «parar y cruzar pierna») con nivel y estrellas, y masterizarlos usándolos.

## Objetivo de la v2 (comprobable)

> Un jugador quiere **ganar estrellas para desbloquear un movimiento concreto** y **nota en el % que lo domina**, sin que el juego se vuelva más largo ni más difícil de entender.

**Criterios para cerrarla:**
- [ ] Un tester desbloquea al menos un movimiento **eligiéndolo** él (no «el que salía»).
- [ ] El tester **cambia su plan según el rival** al menos una vez, sin que se lo digas, y sabe explicar por qué.
- [ ] El tester sabe decir qué movimiento domina más y por qué lo usa.
- [ ] Un partido sigue durando 5 minutos o menos.
- [ ] Un jugador nuevo sigue ganando el 50–65 % en 3ª FEB (bot + jugando).
- [ ] Se tarda al menos 2 temporadas en tener todo desbloqueado (si no, el árbol no da recorrido).

## 0. La idea central: cada movimiento tiene una ventaja y una debilidad

Lo que da sentido al árbol: **no hay movimiento mejor en todo.** Antes de cada partido miras al rival y eliges los 4 movimientos que te convienen.

**Regla fija (para que se siga entendiendo sin explicaciones):** cada movimiento tiene **una sola ventaja y una sola debilidad**, cada una contra **uno de los 3 rasgos de la estrella rival**, y las dos se ven en el botón.

| Rasgo de la estrella rival | Origen |
|---|---|
| **Tamaño** (más grande o más pequeño que tú) | Ya existe (`sizeW` en `difficulty.js`) |
| **Físico** | **Nuevo**: hay que añadir `fis` a cada estrella en `src/data/teams.js` |
| **Defensa** | Ya existe (`star.def`) |

**Cuánto pesa:** efecto = 0,4 × (rasgo − 50), como máximo ±8 %. Ejemplo: contra un rival con Físico 70, el cruce de piernas tiene −8 % y el reverso +8 %. El tamaño sigue funcionando como ahora (±3 % por cada posición de diferencia).

**Borrador de ventajas y debilidades** (se ajusta midiendo; ✅ ya existe):

| Base | Bueno contra | Malo contra |
|---|---|---|
| Penetración | más pequeño ✅ | más grande ✅ |
| Pick and roll | mucha Defensa (le obligas a elegir) | mucho Físico (cambia y aguanta) |
| Triple tras bote | más grande ✅ | más pequeño ✅ |
| Media tras bote | mucho Físico (lento, no sale) | mucha Defensa |
| Eurostep | mucho Físico (lo esquivas) | más grande |
| Step-back de 3 | más grande ✅ | mucha Defensa |
| Pick and roll con lectura | mucha Defensa | más pequeño (te cierra la línea de pase) |
| Pase sin mirar | mucha Defensa (te doblan) | más pequeño (manos rápidas) |
| **Parar y cruzar pierna** (nuevo) | mucha Defensa (salta a la finta) | mucho Físico (aguanta el choque) |

| Pívot | Bueno contra | Malo contra |
|---|---|---|
| Poste bajo | más pequeño ✅ | más grande ✅ |
| Continuación | mucha Defensa | mucho Físico |
| Gancho | mucho Físico (tiras por encima) | mucha Defensa (te lo tapa) |
| Tiro de media | mucho Físico (no sale a defender) | más pequeño ✅ |
| Mate | más pequeño | mucha Defensa (tapón) |
| Juego de fuerza | más pequeño | mucho Físico |
| Cara al aro | mucho Físico (lento) | mucha Defensa |
| Pase desde el poste | mucha Defensa (te doblan) | más grande |
| **Reverso** (nuevo) | mucho Físico (se apoya y lo giras) | mucha Defensa (lo lee) |

Se queda igual: los ajustes contra zona y presión, que dependen de la defensa del rival **en cada cuarto**. Como esa defensa cambia al azar, no se puede preparar un plan perfecto.

## 0b. Plan de partido (pantalla nueva)

- Al pulsar **Jugar** aparece el plan de partido antes del salto inicial:
  - arriba, la **ficha de la estrella rival**: posición, Físico, Defensa y la defensa que suele hacer su equipo;
  - debajo, **todos tus movimientos comprados**, cada uno con su efecto contra este rival en verde o rojo («+8 % Físico», «−6 % Defensa»);
  - eliges 4 (más el tiro básico) y pulsas **Empezar**.
- Por defecto vienen marcados los 4 del partido anterior: si no quieres pensar, das a Empezar y ya está.
- Durante el partido no se cambian.
- Simular usa los 4 del último plan.

## 1. Desbloqueo: nivel + estrellas

- Cada movimiento nuevo tiene **un requisito de atributo** (ya existe: `req` en `src/data/attacks.js`) **y un precio en estrellas**.
- Cumplir el requisito **no lo da**: aparece como «disponible, ★N». Lo compras en la pestaña **Jugador**, en una sección nueva llamada **Movimientos**.
- Las estrellas vuelven a servir para algo. La tienda sigue oculta: los movimientos son su único uso en la v2.

**Precios propuestos** (con unas 16 ★ por temporada):

| Nivel del movimiento | Requisito típico | Precio |
|---|---|---|
| 1 | atributo 52–60 | ★6 |
| 2 | atributo 62–66 | ★9 |
| 3 | atributo 68–72 | ★12 |

Con 5 movimientos por posición salen unas ★45, unas 3 temporadas para tenerlo todo. Eso cumple el criterio de 2 temporadas o más. Se ajusta midiendo.

**Movimientos por posición (v2):** los 4 que ya existen como ataques de rama, más **1 nuevo** por posición.

| Base | Req. | Pívot | Req. |
|---|---|---|---|
| Parar y cruzar pierna (nuevo) | Fin 56 | Reverso (nuevo) | Fin 62 |
| Eurostep | Fin 60 | Cara al aro | Tiro 52 |
| Step-back de 3 | Tiro 62 | Pase desde el poste | Pase 58 |
| Pick and roll con lectura | Pase 65 | Mate | Fís 64 |
| Pase sin mirar | Pase 72 | Juego de fuerza | Fin 66 |

Con los 4 iniciales, cada posición tiene **9 movimientos y lleva 4**: por eso el plan de partido es una decisión de verdad.

## 2. Maestría: % de acierto por uso

- Cada movimiento cuenta **cuántas veces lo has usado en partidos jugados** (los simulados no cuentan).
- 3 niveles:

| Nivel | Usos acumulados | Bonificación | Cuándo llega (movimiento favorito) |
|---|---|---|---|
| ★ Aprendiz | 15 | +2 % | unos 3 partidos |
| ★★ Experto | 40 | +4 % | unos 8 partidos |
| ★★★ Maestro | 80 | +6 % | hacia el final de la 1ª temporada o en la 2ª |

  Medido con el bot: unos 10 ataques por partido; el favorito, unos 5. Un humano reparte más, así que tardará algo más.
- **Cuentan también los ataques iniciales** (penetración, poste…). Si no, la maestría solo serviría a partir de la mitad de la temporada.
- En el botón se ve el nivel: «Triple tras bote ★★ +4 %».

**Convivencia con «te lo esperan»:** la maestría sube el % base **entre partidos**. «Te lo esperan» sigue castigando **dentro del partido** si repites. Dominar un movimiento no permite abusar de él; hace que valga más cuando lo usas en el momento justo.

**Riesgo a vigilar:** la maestría se suma a la experiencia de atributos, que también sube con el uso. Si la progresión es demasiado rápida, se baja el tope a +4 %.

## 3. Cambios técnicos (cuando se apruebe)

- `src/data/attacks.js`: campo `cost` (★) en los movimientos desbloqueables y 2 movimientos nuevos.
- `src/data/moves.js` (nuevo): umbrales y bonificaciones de maestría (`[15, 40, 80]`, `[2, 4, 6]`).
- `src/core/career.js`: `C.moves = { owned: string[], uses: Record<string, number> }`. `unlocked()` pasa a ser «requisito y comprado».
- **Migración:** a una carrera guardada se le **regalan** los movimientos que ya tenía desbloqueados por nivel, para no quitarle nada a nadie.
- `src/core/match.js`: `myProb` suma el bonus de maestría; `finishMatch` suma los usos del partido.
- `src/ui/screens.js`: sección «Movimientos» en la pestaña Jugador (requisito, precio, botón «Desbloquear ★N», barra de maestría).
- Pruebas: compra (con y sin requisito, sin estrellas suficientes), maestría por niveles, la migración, y que los simulados no suman usos.
- Medir después: % de victorias, temporadas por ascenso y temporadas hasta tenerlo todo.

## Orden de construcción (3 entregas, cada una se publica y la prueba el tester)

1. **Rasgos y plan de partido** con los movimientos que ya existen (los de rama se siguen desbloqueando por nivel, como ahora), más los 2 nuevos. Es lo que más cambia la forma de jugar y se puede probar en seguida.
2. **Compra con estrellas** en la pestaña Jugador (requisito + ★), con la migración que regala lo ya desbloqueado.
3. **Maestría** por uso.

Después de cada entrega: pruebas, medir el % de victorias y el ritmo con el bot, publicar, y que lo pruebe el tester.

## Estado de los criterios de la v2
- [x] Un tester desbloquea un movimiento **eligiéndolo** él. *(Confirmado por Sergi con la entrega 2.)*
- [x] El tester **cambia su plan según el rival** sin que se lo digan. *(Confirmado por Sergi.)*
- [ ] El tester sabe decir qué movimiento domina más y por qué. *(Sin comprobar: la maestría se añadió al final. No bloquea el cierre; se mira en la v3.  Confirmado con un tester el 01/12/2026.)*
- [x] Un partido sigue durando 5 minutos o menos. *(Testers: «rápidos».)*
- [x] Un jugador nuevo gana el 50–65 % (bot: base 56 %, pívot 62 %).
- [x] Tener todo el árbol cuesta 2 temporadas o más (bot: temporada 3–4).

## Entrega 3: hecha (26/11/2026)
- Maestría por usos en partidos jugados: +2/+4/+6 % a los 15/40/80 usos. Visible en botón, plan, Jugador y resumen del partido.
- Medido: Aprendiz hacia el partido 3–4, Experto hacia el 7–9, Maestro en la 2ª temporada; no cambia el ritmo de ascensos.
- **Con esto está todo programado.** La v2 se cierra cuando un tester confirme los dos criterios pendientes (cambiar el plan según el rival y elegir qué comprar).

## Entrega 2: hecha (26/11/2026)
- Llegar al requisito deja el movimiento disponible; se desbloquea con ★ en Jugador o en el plan de partido. Precios por tramos en `src/data/moves.js`.
- Las carreras guardadas conservan gratis lo que ya tenían.
- Medido: primera compra hacia la mitad de la 1ª temporada; árbol completo hacia la temporada 3–4.
- Siguiente: **entrega 3, maestría**.

## Entrega 1: hecha (26/11/2026)
- Ventajas y debilidades, perfiles de las estrellas, plan de partido y los 2 movimientos nuevos.
- **Cambios respecto al borrador:**
  - El pívot es la posición más grande, así que una debilidad de «más grande» nunca le afectaría. Sus debilidades son de Físico o de Defensa.
  - El tamaño pesa según cada movimiento (triple ±12 % contra un pívot, tiro de media ±6 %), como en la v1.
  - El cruce de piernas pide Finalización 52 (no 56), para que el base tenga algo que elegir pronto.
- **Medido:** el mejor plan gana 5–15 puntos más que el peor (con los mismos atributos).
- **A vigilar con el tester:**
  - Un jugador nuevo solo tiene sus 4 movimientos iniciales: el plan empieza a ser una decisión cuando desbloquea el 5º.
  - «Pase sin mirar» sale en el mejor plan contra todos los rivales (seguramente porque el cálculo no cuenta su riesgo de pérdida). Si los jugadores lo llevan siempre, hay que bajarlo.
  - En el móvil, el botón «Empezar» queda debajo de 9 movimientos. Mirar si el tester lo encuentra.

## Decisiones tomadas (26/11/2026)
- Rasgos: Tamaño, Físico y Defensa.
- Plan: se eligen 4 movimientos antes de cada partido y no se cambian durante el partido.
- Parar y cruzar pierna: finta de tiro, el defensor salta, cruce y bandeja.
- Pívot: Reverso.
- Desbloqueo con nivel + estrellas; maestría de +2/+4/+6 %.
