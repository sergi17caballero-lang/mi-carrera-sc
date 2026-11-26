// @ts-check
// Azar del juego. Todo el motor usa estas funciones (nunca Math.random directamente),
// así las pruebas pueden fijar una semilla y repetir exactamente el mismo partido.

let rand = Math.random;

/** Fija una semilla (pruebas). Sin argumento vuelve al azar normal. @param {number} [seed] */
export function setSeed(seed) {
  if (seed === undefined) { rand = Math.random; return; }
  let a = seed >>> 0;
  rand = () => { // mulberry32
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Número entre 0 y 1. */
export const rnd = () => rand();
/** Número entre 0 y 100: `R() < 40` es un 40 % de probabilidad. */
export const R = () => rand() * 100;
/** Ruido aproximadamente normal (media 0). */
export const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return u - 3; };
/** @param {number} v @param {number} a @param {number} b */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
