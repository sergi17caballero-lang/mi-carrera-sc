// @ts-check
// Tienda de estrellas: las estrellas ganadas en los partidos se gastan en mejoras.
//  · Para un partido: se compran, se guardan y se activan antes de jugar (no en partidos simulados).
//  · Para la temporada: duran hasta la pretemporada.
//  · Para siempre: caras, con precio que sube y con tope, para no romper el ritmo de ascensos.
import { ATK, findAtk } from '../data/attacks.js';
import { moveCost } from '../data/moves.js';
import { ANAMES } from '../data/positions.js';
import { availableAtks, unlocked, xpMult, reqMet, ownAtk, treeBlock, specOf } from './career.js';
import { TREE, treeSlot, LEVEL_LEAGUES } from '../data/tree.js';
import { LEAGUES } from '../data/teams.js';
import { sea, seasonStars } from './season.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').ShopState} ShopState */

/** Mejoras para un partido. @type {{id:string, name:string, icon:string, cost:number, desc:string}[]} */
export const BOOSTS = [
  { id: 'iso', name: 'Bebida isotónica', icon: '🥤', cost: 3, desc: 'Sin cansancio en el 4º cuarto y el equipo, +3 % de acierto en ese cuarto.' },
  { id: 'warm', name: 'Calentamiento extra', icon: '🔥', cost: 3, desc: '+5 % en tus ataques y +2 % el equipo en la 1ª parte.' },
  { id: 'tmx', name: 'Tiempo muerto extra', icon: '⏱️', cost: 3, desc: 'Un tiempo muerto más en el partido.' },
  { id: 'video', name: 'Vídeo del rival', icon: '📼', cost: 4, desc: 'Su estrella, −12 % en su ataque firma, y el rival, −1 % de acierto.' },
  { id: 'talk', name: 'Charla del entrenador', icon: '📣', cost: 4, desc: '+6 % en tus ataques y +4 % el equipo en el 4º cuarto y la prórroga.' },
];
export const MAX_BOOSTS = 2; // por partido

/** Precios de las mejoras permanentes y de temporada. */
export const PRICES = {
  point: /** @param {number} n compradas */ n => 12 + 6 * n,     // +1 punto libre: 12, 18, 24…
  uses: /** @param {number} n en ese ataque */ n => 9 + 4 * n,   // +1 uso fijo: 9, 13 (máx. 2 por ataque)
  tm: 20,                                                         // 3 tiempos muertos siempre
  coach: 15,                                                      // +25 % de experiencia esta temporada
};
export const MAX_USES_BONUS = 2;

/** Estado de la tienda (lo crea si la carrera es anterior a la tienda). @param {Career} C @returns {ShopState} */
export function shop(C) {
  if (!C.shop) C.shop = { spent: 0, inv: {}, pts: 0, uses: {}, tm: false, coach: 0 };
  return C.shop;
}
/** Estrellas ganadas en toda la carrera. @param {Career} C */
export function earned(C) {
  const cur = C.sea ? C.sea.n : -1;
  return C.hist.filter(h => h.n !== cur).reduce((n, h) => n + (h.stars || 0), 0) + (C.sea ? seasonStars(C) : 0);
}
/** Estrellas disponibles para gastar. @param {Career} C */
export const wallet = C => earned(C) - shop(C).spent;

/** Gasta estrellas si te llegan (true) o no gasta nada (false). También lo usa la personalización (v6). @param {Career} C @param {number} cost */
export function pay(C, cost) { if (wallet(C) < cost) return false; shop(C).spent += cost; return true; }

/** Por qué el árbol aún no te deja un movimiento ('' si te deja). @param {Career} C @param {import('../types').Attack} a */
export function treeWhy(C, a) {
  const b = treeBlock(C, a), slot = treeSlot(a.pos, a.id);
  if (!b || !slot) return '';
  if (b === 'closed') return `Tu especialización es ${(TREE[C.pos] || [])[specOf(C)].name}: la élite de esta faceta está cerrada.`;
  if (b === 'league') return `Se abre en ${LEAGUES[LEVEL_LEAGUES[slot.level - 1]].name}.`;
  const prev = /** @type {string} */ ((TREE[C.pos] || [])[slot.facet].moves[slot.level - 2]);
  return `Antes necesitas «${findAtk(prev).name}».`;
}

/** Compra un movimiento disponible con estrellas (v2). Devuelve un aviso si no se puede, o '' si se compra.
 * @param {Career} C @param {string} id */
export function buyMove(C, id) {
  const a = ATK.find(x => x.id === id);
  if (!a || !a.req || !ownAtk(C, a)) return 'Ese movimiento no es de tu posición.';
  if (!C.moves) C.moves = { owned: [] };
  if (C.moves.owned.includes(id)) return 'Ya tienes ese movimiento.';
  const why = treeWhy(C, a);
  if (why) return why;
  if (!reqMet(C, a)) return `Necesitas ${ANAMES[a.req[0]]} ${a.req[1]} (tienes ${C.attr[a.req[0]]}).`;
  const cost = moveCost(a);
  if (!pay(C, cost)) return `Necesitas ★${cost} y tienes ★${wallet(C)}.`;
  C.moves.owned.push(id);
  return '';
}

/** Compra una mejora para un partido (va al inventario). @param {Career} C @param {string} id */
export function buyBoost(C, id) {
  const b = BOOSTS.find(x => x.id === id); if (!b || !pay(C, b.cost)) return false;
  const inv = shop(C).inv; inv[id] = (inv[id] || 0) + 1; return true;
}

/** ¿El entrenador personal está activo esta temporada? @param {Career} C */
export const coachActive = C => xpMult(C) > 1;

/** Ofertas permanentes y de temporada, con precio y si se pueden comprar ahora.
 * @param {Career} C @returns {{id:'point'|'uses'|'tm'|'coach', atk?:string, name:string, desc:string, cost:number, can:boolean, done?:boolean, note?:string}[]} */
export function permOffers(C) {
  const s = shop(C), w = wallet(C), out = [];
  const cp = PRICES.point(s.pts);
  out.push({ id: /** @type {const} */('point'), name: 'Sesión de entrenamiento', desc: '+1 punto libre para tu ficha.', cost: cp, can: w >= cp, note: s.pts ? `Comprados: ${s.pts}` : '' });
  for (const a of availableAtks(C).filter(a => unlocked(C, a))) {
    const n = s.uses[a.id] || 0, cost = PRICES.uses(n), done = n >= MAX_USES_BONUS;
    out.push({ id: /** @type {const} */('uses'), atk: a.id, name: `Especialista: ${a.name}`, desc: `+1 uso fijo en este ataque (${a.usos + n} → ${a.usos + n + 1}).`, cost, can: !done && w >= cost, done, note: done ? 'Al máximo' : n ? `+${n} de ${MAX_USES_BONUS}` : '' });
  }
  out.push({ id: /** @type {const} */('tm'), name: 'Banquillo largo', desc: '3 tiempos muertos en todos los partidos.', cost: PRICES.tm, can: !s.tm && w >= PRICES.tm, done: s.tm });
  out.push({ id: /** @type {const} */('coach'), name: 'Entrenador personal', desc: '+25 % de experiencia el resto de esta temporada.', cost: PRICES.coach, can: !coachActive(C) && w >= PRICES.coach, done: coachActive(C), note: coachActive(C) ? 'Activo esta temporada' : '' });
  return out;
}
/** @param {Career} C @param {'point'|'uses'|'tm'|'coach'} id @param {string} [atk] */
export function buyPerm(C, id, atk) {
  const o = permOffers(C).find(x => x.id === id && (id !== 'uses' || x.atk === atk));
  if (!o || !o.can || !pay(C, o.cost)) return false;
  const s = shop(C);
  if (id === 'point') { s.pts++; C.free++; }
  else if (id === 'uses' && atk) s.uses[atk] = (s.uses[atk] || 0) + 1;
  else if (id === 'tm') s.tm = true;
  else if (id === 'coach' && C.sea) s.coach = sea(C).n;
  return true;
}

/** Usos totales de un ataque con las mejoras fijas. @param {Career} C @param {string} id */
export const usesFor = (C, id) => { const a = findAtk(id); return a.usos + ((C.shop && C.shop.uses[id]) || 0); };

/** Quita del inventario las mejoras elegidas (las que tengas, sin repetir, hasta MAX_BOOSTS).
 * @param {Career} C @param {string[]} ids @returns {string[]} las que se usan */
export function consumeBoosts(C, ids) {
  const inv = shop(C).inv, used = [];
  for (const id of [...new Set(ids)]) {
    if (used.length >= MAX_BOOSTS) break;
    if ((inv[id] || 0) > 0 && BOOSTS.some(b => b.id === id)) { inv[id]--; used.push(id); }
  }
  return used;
}
/** Mejoras que el bot de pruebas usaría (ninguna: solo compra permanentes). @param {Career} _C @returns {string[]} */
export const botBoosts = _C => [];
