// @ts-check
// v6 · Personalización: reglas del aspecto del jugador (sin pantalla).
// Piel, pelo y barba: gratis. Detalles de la equipación: se compran una vez con ★ (la misma cartera que el árbol)
// y luego se ponen o se quitan gratis. Las carreras antiguas no tienen C.look: se ven con el muñeco de siempre.
import { LOOK_DEFAULT, SKINS, HAIRS, HAIR_COLORS, SHOE_COLORS, DETAILS } from '../data/looks.js';
import { pay, wallet } from './shop.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Look} Look */
/** @typedef {import('../data/looks.js').DetailId} DetailId */

/** @param {{id:string}[]} list @param {unknown} v */
const inList = (list, v) => typeof v === 'string' && list.some(x => x.id === v);
/** Detalle de la equipación por id. @param {string} id */
export const detailOf = id => DETAILS.find(d => d.id === id);
/** ¿Ya has comprado ese detalle? @param {Career} C @param {string} id */
export const ownsDetail = (C, id) => !!C.lookOwned && C.lookOwned.includes(id);

/** Tu aspecto completo: lo guardado sobre los valores de siempre; lo que no valga (o no hayas comprado) vuelve al de serie.
 * @param {Career} C @returns {Look} */
export function lookOf(C) {
  const L = /** @type {Partial<Look>} */ (C.look || {}), D = LOOK_DEFAULT;
  return {
    skin: inList(SKINS, L.skin) ? /** @type {string} */ (L.skin) : D.skin,
    hair: inList(HAIRS, L.hair) ? /** @type {string} */ (L.hair) : D.hair,
    hairColor: inList(HAIR_COLORS, L.hairColor) ? /** @type {string} */ (L.hairColor) : D.hairColor,
    beard: L.beard === true,
    band: L.band === true && ownsDetail(C, 'band'),
    wrist: L.wrist === true && ownsDetail(C, 'wrist'),
    sleeve: L.sleeve === true && ownsDetail(C, 'sleeve'),
    shoes: inList(SHOE_COLORS, L.shoes) && (L.shoes === D.shoes || ownsDetail(C, 'shoes')) ? /** @type {string} */ (L.shoes) : D.shoes,
  };
}

/** Cambia el aspecto. Devuelve '' si se aplica o un aviso si no (y entonces no cambia nada).
 * @param {Career} C @param {Partial<Look>} patch */
export function setLook(C, patch) {
  const next = { ...lookOf(C) };
  for (const [k, v] of Object.entries(patch || {})) {
    if (k === 'skin') { if (!inList(SKINS, v)) return 'Ese tono de piel no existe.'; next.skin = /** @type {string} */ (v); }
    else if (k === 'hair') { if (!inList(HAIRS, v)) return 'Ese peinado no existe.'; next.hair = /** @type {string} */ (v); }
    else if (k === 'hairColor') { if (!inList(HAIR_COLORS, v)) return 'Ese color de pelo no existe.'; next.hairColor = /** @type {string} */ (v); }
    else if (k === 'beard') { if (typeof v !== 'boolean') return 'La barba es sí o no.'; next.beard = v; }
    else if (k === 'band' || k === 'wrist' || k === 'sleeve') {
      if (typeof v !== 'boolean') return 'Ese detalle se pone o se quita.';
      if (v && !ownsDetail(C, k)) return `Primero compra «${/** @type {{name:string}} */ (detailOf(k)).name}».`;
      next[k] = v;
    } else if (k === 'shoes') {
      if (!inList(SHOE_COLORS, v)) return 'Ese color de zapatillas no existe.';
      if (v !== LOOK_DEFAULT.shoes && !ownsDetail(C, 'shoes')) return 'Primero compra «Zapatillas de color».';
      next.shoes = /** @type {string} */ (v);
    } else return 'Eso no se puede cambiar.';
  }
  C.look = next;
  return '';
}

/** Compra un detalle de la equipación con ★ (una sola vez) y te lo pone. Devuelve '' si se compra o un aviso.
 * @param {Career} C @param {string} id */
export function buyDetail(C, id) {
  const d = detailOf(id);
  if (!d) return 'Ese detalle no existe.';
  if (ownsDetail(C, id)) return 'Ya lo tienes: ponlo o quítalo cuando quieras.';
  if (!pay(C, d.cost)) return `Necesitas ★${d.cost} y tienes ★${wallet(C)}.`;
  (C.lookOwned = C.lookOwned || []).push(id);
  if (d.id !== 'shoes') setLook(C, { [d.id]: true });
  return '';
}

/** Los detalles con su precio y su estado, para pintarlos.
 * can = te llegan las ★ para comprarlo; short = cuántas ★ te faltan (0 si te llegan o ya lo tienes).
 * @param {Career} C @returns {{id: DetailId, name:string, desc:string, cost:number, owned:boolean, on:boolean, can:boolean, short:number}[]} */
export function detailOffers(C) {
  const L = lookOf(C), w = wallet(C);
  return DETAILS.map(d => {
    const owned = ownsDetail(C, d.id);
    return { ...d, owned, on: d.id === 'shoes' ? L.shoes !== LOOK_DEFAULT.shoes : !!L[d.id], can: !owned && w >= d.cost, short: owned ? 0 : Math.max(0, d.cost - w) };
  });
}
