# Hoja de ruta, pendientes e ideas

> **Regla:** solo se programa la versión actual, y una ampliación por versión. Una idea nueva se apunta aquí: una línea, de dónde viene y qué problema resuelve.
> **Diseñar está permitido:** una idea se puede desarrollar aquí con reglas, números y ejemplos. Programarla espera a su versión.
> Las ideas ya descartadas están en [`docs/juego.md`](docs/juego.md) (sección 12).

## 1. Hoja de ruta

| Versión | Contenido | Estado |
|---|---|---|
| v1 | 3ª FEB con base y pívot | ✅ Cerrada (26/11/2026) |
| v2 | Ventaja y debilidad, plan de partido, compra con ★ y maestría | ✅ Cerrada (26/11/2026) |
| v3 | 2ª FEB: perfiles de las estrellas | ✅ Cerrada (26/11/2026) |
| v4 | Árbol por facetas y especialización | ✅ Cerrada (27/11/2026) |
| v5 | Menú principal, «Mi jugador» y personalización | ✅ Publicada (27/11/2026); la personalización se hizo en la v6. El tester encuentra los menús (01/12/2026) |
| v6 | Salto a videojuego | ✅ Cerrada (27/11/2026), aprobada por Sergi |
| v7 | Las cinco posiciones | ✅ Cerrada (`v7.0`, 01/12/2026): probada por un tester y aprobada por Sergi |
| v8 | Edad, retiro y Salón de la fama | ✅ Cerrada (`v8.0`, 01/12/2026): probada y aprobada por Sergi |
| v9 | Decisiones que cuentan (`docs/v9-decisiones.md`) | 🔨 En marcha: entrega 1 (defensa con foco) hecha el 03/12/2026; faltan la 2 (peso del duelo) y la 3 (pista y quitar el %) |

### Idea aparcada: salto al 3D
- Origen: Sergi (misión autónoma); lo aplazó él. A favor: es lo que más impresiona y permite animaciones propias de cada recurso técnico.
- En contra: peso, móviles modestos y choque con «sin dependencias»; ningún tester se ha quejado de los gráficos.
- Antes de empezar: prueba de rendimiento en un móvil real y límite de peso propio.

## 2. Pendientes

**v9:** que un tester pruebe la entrega 1; después, entregas 2 y 3 (`docs/v9-decisiones.md`).
- «Pierde balones» (presión) solo sale en 3ª y 2ª FEB: en las demás ligas la presión nunca es la defensa buena. Mirar si algún equipo debería tener esa etiqueta.
- Seguridad: un código de copia manipulado puede meter código en la página (el dorsal no se escapa). Lo arregla otro trabajo, aparte de la v9.

**Equilibrio, para vigilar**
- El base, al llegar a la NBA, está en el mínimo (50): 49 % con 16 carreras, 51 % con 48. No hace falta tocarlo; mirarlo si cambia algo.
- Escolta: 11 de 16 carreras llegan a la NBA en el tiempo de `entry.mjs` (las demás posiciones, 15). Es la que más tarda.
- La v7 bajó atributos de salida de escolta, alero, ala-pívot y pívot para equilibrar las cinco posiciones. El pívot nuevo pasa de 63,5 a 57,4 % en 3ª FEB: dentro del objetivo, pero ahora es el que menos gana.
- Veteranos: sin cuidarse, desde los 36 se gana el 40–44 %, porque el SESE desciende.
- El bot defiende siempre individual y no usa tiempos muertos: no mide si esas decisiones sirven.

**Orden del proyecto**
- [ ] Decidir si se pone la etiqueta `v5.0` (cabb0c2). `v4.0` apunta por error a la versión anterior al arreglo del final de carrera: la buena es `v4.1`.
- [ ] La prueba automática de equilibrio acepta 50–75 % y el objetivo es 50–65 %.
- [ ] Restos en el código de las **ramas** (`branches` en `features.js`, `chooseBranch`, la regla antigua de tamaño en `match.js`) y comentarios antiguos sobre «posiciones ocultas».

## 3. Decisiones abiertas

| Pregunta | Cómo se decide |
|---|---|
| **¿Los usos sirven de algo?** Medido en la v1: un base tenía 26 usos y hacía unos 12 ataques por partido, así que no se agotan. Lo que limita es «te lo esperan» | Notas de los testers: «¿me he quedado sin usos?» |
| ¿Sobran movimientos que nadie usa? | Notas: «ataques que no he usado» |
| ¿Liga o mapa de «ganar a cada equipo»? | «¿Mirabas la clasificación?» |
| ¿Playoff a partido único o al mejor de 3? | Si los testers lo viven como injusto |
| ¿Tiene sentido la tienda (oculta) ahora que las ★ pagan el árbol? | Al elegir la v9: activarla, rehacerla o quitarla (ahorra peso) |

## 4. Ideas aparcadas

| Idea | Origen |
|---|---|
| Animaciones propias de cada recurso técnico (pinoy step, fade away, step back…): ahora usan las poses comunes. Encaja con el 3D | v7 |
| Ilustraciones dibujadas en lugar de muñecos hechos con código. Riesgo alto: hace falta un estilo coherente y pesan más | 26/11/2026 |
| Salón de la fama: evitar duplicados al restaurar y volver a retirar una carrera; incluirlo en la copia de seguridad; compartirlo | v8 |
| Sonido (bote, red, público) | Diseño §13 |
| Perfiles de Físico y Defensa propios para las estrellas de Euroliga y NBA (los de 2ª FEB, 1ª FEB y ACB ya están revisados) | v4 |
| En Penetración (+) y Triple tras bote (−), el base nunca se encuentra con alguien más pequeño: esa ventaja y esa debilidad no se aplican | v4, entrega 1 |
| Quinteto ideal como premio | Diseño |
| Compañeros de equipo con atributos y fichajes en el SESE | Diseño §13 |
| Faltas personales del jugador | Diseño §13 |
| Niveles de dificultad | Diseño §13 |
| Minijuego de tiros libres | Diseño §13 |
| Estadísticas de eficiencia por ataque | Diseño §13 |
| Catalán | Diseño §13 |
| Inventar nombres de equipos y jugadores (solo si se publica fuera) | Diseño §5 |
