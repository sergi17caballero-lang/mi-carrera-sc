# Traspaso · 01/12/2026 · v9, entrega 1

> Nota temporal para retomar el trabajo. Se actualiza al cerrar cada sesión y **se borra al cerrar la v9**. Las reglas están en `docs/juego.md` y el diseño en `docs/v9-duelo.md`; aquí solo está dónde nos quedamos.

## Dónde estamos
- **Publicado:** v8.0 (edad y retiro), cerrada. `main` y la web están ahí (commit `5f8e52c`).
- **En la rama `v9-duelo` (guardada en GitHub, sin publicar):** v9, entrega 1 (situaciones y usos). 103 pruebas, 320 KB. El ordenador de Sergi se queda en esa rama; para publicar, se une a `main` y se sube.
- **No subir nada sin permiso de Sergi.** Le toca probarla en local.

## Qué falta, por orden
1. **Sergi prueba la entrega 1** en http://localhost:8000 (Ctrl + F5) con un jugador nuevo y con uno avanzado. Qué mirar:
   - ¿cambia de jugada según el rótulo o solo pulsa el % más alto?
   - ¿se queda sin el movimiento que quería al final?
   - ¿se entiende en el móvil sin explicarlo?
2. **Sergi revisa dos decisiones de Claude:**
   - solo te doblan si llevas algún movimiento de pase (el escolta y el alero no tienen ninguno);
   - retoques de equilibrio: rivales (3ª FEB −3 → −2 · 2ª FEB −2 → −1 · 1ª FEB +1 → +2 · ACB +1 → +3 · NBA +7 → +8) y escolta (Entrada lateral 53 → 56 %, Pas perdut 57 → 60 %).
3. **Con su permiso:** unir `v9-duelo` a `main`, subir y comprobar que GitHub publica. Después, un tester.
4. **Tabla de estilos de los 25 equipos** de 2ª FEB a NBA, para que Sergi la revise. **Aún no está hecha.** Debe dar carácter (dentro o triple; pierden o mueven el balón) con el mismo nivel medio de cada equipo.
5. **Entrega 2, defensa con sentido** (solo con la tabla aprobada): tu defensa cuenta en los minutos del equipo (2º a 4º cuarto, como mucho ±6 %), pista en la previa, cortar la racha −12 → −20 %, y reequilibrio.
6. Cerrar la v9: criterios en `docs/v9-duelo.md`, etiqueta `v9.0`, documento a `docs/historia/` y borrar este archivo.

## Lo que no cumple todavía (no darlo por bueno)
- **Jugar bien frente a al azar:** +8 · 9 · 8 · 7 · 8 · 10 de 3ª FEB a NBA; el objetivo es ≥10 en todas. **En 3ª FEB no ha mejorado** (antes 9): el jugador nuevo solo tiene cuatro movimientos.
- **Variedad:** el objetivo (≥3,5 movimientos distintos, el más usado ≤45 %) se cumple de ACB a NBA, no en las ligas de abajo.
- **Fuera del 50–65 % al llegar:** escolta en 2ª FEB, 49 %; ala-pívot en 1ª FEB, 66 %. Se ajustan en la entrega 2.
- **Jugador hecho en la NBA (31 años): 73 %** (antes 69). Los rivales ya están en el tope de 99, así que no se arregla subiendo números.
- El efecto de la defensa es hoy casi nulo en 3ª FEB, y subir solo sus números no sirve (gana siempre la individual): por eso la entrega 2 va por los minutos del equipo. En las ligas de arriba hace falta dar carácter a los equipos para que se note.

## Decidido por Sergi en esta versión
Ni un toque más que antes (descartado defender cada posesión) · rótulo y % ya calculado · usos 40 % menos · pista, no respuesta, en defensa · premiar al que piensa (bien 50–65 %, al azar 45–50 %) · el peso de 320 KB es orientativo.

## Qué viene después de la v9
Sergi nota que «se hace largo»: la recomendada es **metas de media carrera**. Las demás candidatas, con fuentes, están en `IDEAS.md`. El 3D, después.

## Para trabajar
- **Servidor:** puede que el puerto 8000 ya esté ocupado por un `npm run dev` antiguo; sirve igual. Si no, `node tools/serve.mjs 8001` (las partidas se guardan por dirección).
- **Medir:** `node tools/decisions.mjs` (decisiones) · `entry.mjs <liga> 32 40` · `ladder.mjs 20 15` · `veteran.mjs 120` · `npm run balance`. El bot cambió en la v9 (lleva un plan variado), así que lo de antes y lo de ahora no es idéntico al comparar.
- **Jugador avanzado para probar:** `node tools/veteran.mjs codigo Base` da un código `MCSC1:` (30 años, NBA) que se restaura en la portada, en una ranura vacía. Su azar depende de la versión: no sale igual que el de la v8.
- **Navegador:** Playwright no está instalado. En esta sesión se usó Chrome en modo oculto desde Node (puerto de depuración), con guiones temporales que no están en el repositorio.
