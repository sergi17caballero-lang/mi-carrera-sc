# v2: árbol de movimientos y maestría

> Estado: **diseño, sin programar.** Una sola ampliación para la v2. La 2ª FEB pasa a la v3.
> Idea de Sergi (26/11/2026): desbloquear recursos técnicos (p. ej. «parar y cruzar pierna») con nivel y estrellas, y masterizarlos usándolos.

## Objetivo de la v2 (comprobable)

> Un jugador quiere **ganar estrellas para desbloquear un movimiento concreto** y **nota en el % que lo domina**, sin que el juego se vuelva más largo ni más difícil de entender.

**Criterios para cerrarla:**
- [ ] Un tester desbloquea al menos un movimiento **eligiéndolo** él (no «el que salía»).
- [ ] El tester sabe decir qué movimiento domina más y por qué lo usa.
- [ ] Un partido sigue durando 5 minutos o menos.
- [ ] Un jugador nuevo sigue ganando el 50–65 % en 3ª FEB (bot + jugando).
- [ ] Se tarda al menos 2 temporadas en tener todo desbloqueado (si no, el árbol no da recorrido).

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
| Eurostep | Fin 60 | Cara al aro | Tiro 52 |
| Step-back de 3 | Tiro 62 | Pase desde el poste | Pase 58 |
| Pick and roll con lectura | Pase 65 | Mate | Fís 64 |
| Pase sin mirar | Pase 72 | Juego de fuerza | Fin 66 |
| **Parar y cruzar pierna** (nuevo) | Fin 58 | **(nuevo, lo nombra Sergi)** | ? |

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

## Preguntas abiertas para Sergi
1. ¿Qué hace exactamente «parar y cruzar pierna»? (¿2 puntos cerca del aro?, ¿finta para tiro de media?, ¿provoca faltas?)
2. ¿Qué movimiento nuevo quieres para el pívot?
