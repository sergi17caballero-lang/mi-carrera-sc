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
| v5 | Menú principal, «Mi jugador» y personalización | ✅ Publicada (27/11/2026); la personalización se hizo en la v6. Sus criterios con testers no se marcaron |
| v6 | Salto a videojuego | ✅ Cerrada (27/11/2026), aprobada por Sergi |
| **v7** | **Las cinco posiciones** ([documento](docs/v7-posiciones.md)) | **Actual.** Publicada (27/11/2026); falta el tester |
| v8 | **Por decidir al cerrar la v7** (decisión de Sergi, 01/12/2026) | Candidatas abajo |

### Candidatas a v8
| | Edad y retiro | Salto al 3D |
|---|---|---|
| Origen | Diseño §13 y Sergi (27/11/2026) | Sergi (misión autónoma); lo aplazó él |
| Qué problema resuelve | Tras ganar la NBA el juego sigue sin fin: daría un final y motivos para empezar otra carrera | Que se vea mejor; animaciones propias de cada recurso técnico |
| A favor | Toca reglas y datos, pesa poco, se puede medir con el bot | Es lo que más impresiona al abrirlo |
| En contra | Cambia el ritmo de la carrera: hay que volver a medir todo | Peso, móviles modestos y choque con «sin dependencias»; ningún tester se ha quejado de los gráficos |
| Antes de empezar | Diseñar curva de edad, retiro y qué queda al acabar | Prueba de rendimiento en un móvil real y **límite de peso propio** |

## 2. Pendientes

**Para cerrar la v7**
- [ ] Un tester juega una temporada con una posición nueva y entiende la guía.
- [ ] Sergi revisa lo que decidió Claude en la misión autónoma (quitar las ramas, retirar dos movimientos, «swing step»): `docs/v7-posiciones.md`.
- [ ] Etiqueta `v7.0` y pasar su documento a `docs/historia/`.

**Pruebas con testers atrasadas**
- [ ] Una temporada entera de 2ª FEB (v3).
- [ ] ¿Se entiende la maestría? (v2)
- [ ] ¿Encuentra sin ayuda cómo jugar, sus estadísticas y el aspecto? (v5)

**Equilibrio, para vigilar**
- El base gana el 49 % al llegar a la NBA (mínimo, 50). Medir otra vez antes de tocar nada: puede ser azar.
- La v7 bajó atributos de salida de escolta, alero, ala-pívot y pívot para equilibrar las cinco posiciones. El pívot nuevo pasa de 63,5 a 57,4 % en 3ª FEB: dentro del objetivo, pero ahora es el que menos gana.
- El ritmo de la v7 se midió con 12 carreras por posición; lo acordado son 20.
- El bot defiende siempre individual y no usa tiempos muertos: no mide si esas decisiones sirven.

**Orden del proyecto**
- [ ] Etiquetas que faltan en Git: `v1.0` (afcf571), `v2.0` (1ccbf4c), `v3.0` (e4809ec) y decidir si se pone `v5.0` (cabb0c2). `v4.0` apunta por error a la versión anterior al arreglo del final de carrera: la buena es `v4.1`.
- [ ] La prueba automática de equilibrio acepta 50–75 % y el objetivo es 50–65 %.
- [ ] Restos en el código de las **ramas** (`branches` en `features.js`, `chooseBranch`, la regla antigua de tamaño en `match.js`) y comentarios antiguos sobre «posiciones ocultas».

## 3. Decisiones abiertas

| Pregunta | Cómo se decide |
|---|---|
| **¿Los usos sirven de algo?** Medido en la v1: un base tenía 26 usos y hacía unos 12 ataques por partido, así que no se agotan. Lo que limita es «te lo esperan» | Notas de los testers: «¿me he quedado sin usos?» |
| ¿Sobran movimientos que nadie usa? | Notas: «ataques que no he usado» |
| ¿Liga o mapa de «ganar a cada equipo»? | «¿Mirabas la clasificación?» |
| ¿Playoff a partido único o al mejor de 3? | Si los testers lo viven como injusto |
| ¿Tiene sentido la tienda (oculta) ahora que las ★ pagan el árbol? | Al acabar la v7: activarla, rehacerla o quitarla (ahorra peso) |

## 4. Ideas aparcadas

| Idea | Origen |
|---|---|
| Animaciones propias de cada recurso técnico (pinoy step, fade away, step back…): ahora usan las poses comunes. Encaja con el 3D | v7 |
| Ilustraciones dibujadas en lugar de muñecos hechos con código. Riesgo alto: hace falta un estilo coherente y pesan más | 26/11/2026 |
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
