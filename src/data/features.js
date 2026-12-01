// @ts-check
// Interruptores de la v1: qué partes del juego se muestran. Lo desactivado se oculta en la
// interfaz, pero sigue en el motor y en las pruebas (se vuelve a activar cambiando esto).
// v1 = una temporada de 3ª FEB redonda con base o pívot. Ver docs/historia/plan-v1.md. v7: las cinco posiciones.

/** @type {{ positions: import('../types').PosName[], shop: boolean, branches: boolean }} */
export const FEATURES = {
  /** Posiciones que se pueden elegir al crear una carrera (las guardadas con otra se siguen abriendo). */
  positions: ['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot'],
  /** Tienda de estrellas. Sin ella, las estrellas son solo una puntuación. */
  shop: false,
  /** Elegir rama al acabar la 1ª temporada. Sin ello, los ataques de las dos ramas se desbloquean entrenando. */
  branches: false,
};
