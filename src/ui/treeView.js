// @ts-check
// Pestaña Árbol (v4): 3 facetas × 6 ligas, de 3ª FEB (abajo) a la NBA (arriba), y la ficha del movimiento tocado.
// Solo pinta: las reglas (liga, nivel anterior, atributo, precio) son del motor.
import { TREE, LEVEL_LEAGUES, ELITE_LEVEL } from '../data/tree.js';
import { LEAGUES } from '../data/teams.js';
import { ANAMES } from '../data/positions.js';
import { findAtk } from '../data/attacks.js';
import { moveCost } from '../data/moves.js';
import { unlocked, buyable, treeBlock, treeLevel, reqMet, ovr, specOf } from '../core/career.js';
import { wallet, usesFor } from '../core/shop.js';
import { masteryTxt } from './parts.js';
import { esc } from './dom.js';
import { app } from './state.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Attack} Attack */

/** Máximo de movimientos del árbol al final de la carrera (12 hasta ACB + 2 de élite). */
const MAX_MOVES = 14;
/** Nombre corto de la liga para la columna de la izquierda. */
const SHORT = { '3feb': '3ª<small>FEB</small>', '2feb': '2ª<small>FEB</small>', '1feb': '1ª<small>FEB</small>', acb: 'ACB', euro: 'EURO', nba: 'NBA' };
/** Ventaja y debilidad en palabras. */
const GOOD = { big: 'contra rivales más grandes', small: 'contra rivales más pequeños', fis: 'contra mucho Físico', def: 'contra mucha Defensa' };

/** Estado de un nodo: own | avail | closed | league | prev | attr | soon. @param {Career} C @param {Attack|null} a @param {number} level */
function stateOf(C, a, level) {
  if (!a) return level > treeLevel(C) ? 'league' : 'soon';
  if (unlocked(C, a)) return 'own';
  const b = treeBlock(C, a);
  if (b) return b;
  return reqMet(C, a) ? 'avail' : 'attr';
}

/** Línea corta del estado, dentro del nodo. @param {Career} C @param {Attack|null} a @param {string} st @param {number} level */
function shortTxt(C, a, st, level) {
  const lg = LEAGUES[LEVEL_LEAGUES[level - 1]].name;
  if (st === 'own') return C.eq.includes(/** @type {Attack} */(a).id) ? '✓ Tuyo · lo llevas' : '✓ Tuyo';
  if (st === 'avail') { const c = moveCost(/** @type {Attack} */(a)), w = wallet(C); return w >= c ? `<span class="gold">★${c}</span>` : `★${c} · faltan ★${c - w}`; }
  if (st === 'closed') return '✖ Cerrado';
  if (st === 'league') return `Se abre en ${lg}`;
  if (st === 'prev') return 'Falta el anterior';
  if (st === 'soon') return 'Próximamente';
  const r = /** @type {[import('../types').AttrKey, number]} */ (/** @type {Attack} */(a).req);
  return `${ANAMES[r[0]]} ${r[1]} · tienes ${C.attr[r[0]]}`;
}

/** Clave de un nodo: el id del movimiento, o «faceta-nivel» si aún no existe. @param {string|{soon:string}} m @param {number} f @param {number} l */
const keyOf = (m, f, l) => typeof m === 'string' ? m : `${f}-${l}`;

/** HTML de la pestaña Árbol. @param {Career} C */
export function treeTab(C) {
  const T = TREE[C.pos];
  if (!T) return '<p class="note">Tu posición todavía no tiene árbol de movimientos.</p>';
  const ids = T.flatMap(f => f.moves).filter(m => typeof m === 'string').map(m => findAtk(/** @type {string} */(m)));
  const mine = ids.filter(a => unlocked(C, a)).length;
  // Ficha abierta: la que has tocado o, si no, el primer movimiento que puedes desbloquear.
  let sel = app.treeSel;
  if (!sel) { const first = ids.find(a => buyable(C, a)); sel = first ? first.id : ''; }

  const sp = specOf(C), spTxt = sp >= 0 ? `Especialización: <b>${esc(T[sp].name)}</b>` : 'Especialización: se elige en Euroliga';
  let rows = '';
  for (let l = 6; l >= 1; l--) {
    const lg = LEVEL_LEAGUES[l - 1], elite = l >= ELITE_LEVEL;
    if (l === ELITE_LEVEL - 1) rows += `<div class="tsep">★ Arriba, la élite: ${sp >= 0 ? `solo en ${esc(T[sp].name)}, tu especialización` : 'solo en una faceta, tu especialización (se elige al comprar el primer movimiento de élite)'}</div>`;
    rows += `<div class="tlg${elite ? ' elite' : ''}">${SHORT[/** @type {keyof typeof SHORT} */(lg)]}${elite ? '<small>★</small>' : ''}</div>`;
    T.forEach((f, fi) => {
      const m = f.moves[l - 1], a = typeof m === 'string' ? findAtk(m) : null, st = stateOf(C, a, l), k = keyOf(m, fi, l);
      const name = a ? a.name : /** @type {{soon:string}} */(m).soon;
      // «avail» solo brilla en oro si te llega el dinero; si no, «faltan ★». La línea baja hasta el nivel anterior de la faceta.
      const cls = st === 'avail' && a && wallet(C) < moveCost(a) ? 'short' : st;
      const below = l > 1 && l !== ELITE_LEVEL ? ` tl-ln${typeof f.moves[l - 2] === 'string' && unlocked(C, findAtk(/** @type {string} */(f.moves[l - 2]))) ? ' lit' : ''}` : '';
      rows += `<button class="tn s-${cls}${below}${k === sel ? ' sel' : ''}" data-tnode="${esc(k)}" aria-pressed="${k === sel}"><b>${esc(name)}</b><small>${shortTxt(C, a, st, l)}</small></button>`;
    });
  }

  return `<div class="wallet"><span class="gold big">★ ${wallet(C)}</span><small>${spTxt} · ${mine}/${MAX_MOVES} movimientos · media ${Math.round(ovr(C))}</small></div>
   <div class="tree"><div class="thead tcorner">Liga</div>${T.map(f => `<div class="thead">${esc(f.name)}</div>`).join('')}${rows}</div>
   ${detail(C, T, sel)}
   ${app.hubMsg ? `<p class="note hl">${esc(app.hubMsg)}</p>` : ''}
   <p class="note">Cada columna es una faceta y cada fila, una liga: abajo la 3ª FEB, arriba la NBA. Un nivel se abre al jugar en esa liga y pide un atributo; dentro de una faceta se va en orden. Hasta la ACB puedes coger las tres facetas; la élite (Euroliga y NBA), solo una.</p>`;
}

/** Ficha del movimiento seleccionado. @param {Career} C @param {NonNullable<typeof TREE['Base']>} T @param {string} sel */
function detail(C, T, sel) {
  if (!sel) return '<p class="note">Toca un movimiento para ver su ficha.</p>';
  let fi = -1, l = 0;
  T.forEach((f, i) => f.moves.forEach((m, j) => { if (keyOf(m, i, j + 1) === sel) { fi = i; l = j + 1; } }));
  if (fi < 0) return '';
  const m = T[fi].moves[l - 1], lg = LEAGUES[LEVEL_LEAGUES[l - 1]].name, where = `${esc(T[fi].name)} · nivel ${l} · ${lg}`;
  if (typeof m !== 'string') {
    return `<div class="opt tdet"><b>${esc(m.soon)}</b><small>${where}</small><p class="tight">Llega en una próxima versión del juego.</p></div>`;
  }
  const a = findAtk(m), st = stateOf(C, a, l), r = /** @type {[import('../types').AttrKey, number]} */ (a.req), cost = moveCost(a), w = wallet(C);
  const prev = l > 1 ? T[fi].moves[l - 2] : null;
  const sp = specOf(C), firstElite = l >= ELITE_LEVEL && sp < 0;
  const why = st === 'closed' ? `Tu especialización es ${esc(T[sp].name)}: la élite de esta faceta está cerrada para siempre.`
    : st === 'league' ? `Se abre cuando juegues en ${lg}.`
    : st === 'prev' && typeof prev === 'string' ? `Antes tienes que desbloquear «${esc(findAtk(prev).name)}».`
    : st === 'attr' ? `Te faltan ${r[1] - C.attr[r[0]]} de ${ANAMES[r[0]]}: pide ${r[1]} y tienes ${C.attr[r[0]]}.` : '';
  const on = C.eq.includes(a.id);
  const action = st === 'own' ? `<button class="btn main" data-eq="${a.id}">${on ? 'Quitar del partido' : 'Llevar al partido'}</button><small class="soft"> Llevas ${C.eq.length}/4</small>`
    : st === 'avail' ? `${firstElite ? `<p class="tight warnb">⚠ Tu especialización será <b>${esc(T[fi].name)}</b>. Las otras facetas se quedan en el nivel ACB para siempre.</p>` : ''}<button class="btn main" data-buymove="${a.id}" ${w >= cost ? '' : 'disabled'}>${firstElite ? `Especializarme en ${esc(T[fi].name)} · ★${cost}` : `Desbloquear ★${cost}`}</button>${w >= cost ? '' : `<small class="soft"> Te faltan ★${cost - w}</small>`}`
    : `<p class="tight bad">${why}</p>`;
  return `<div class="opt tdet"><b>${esc(a.name)}</b><small>${where}${l >= ELITE_LEVEL ? ' · ★ élite' : ''}</small>
    <p class="tight">${esc(a.desc || '')}</p>
    <p class="tight">${a.pts} puntos · ${usesFor(C, a.id)} usos por partido${a.good ? ` · <span class="good">mejor ${GOOD[a.good]}</span>` : ''}${a.bad ? ` · <span class="bad">peor ${GOOD[a.bad]}</span>` : ''}</p>
    <p class="tight soft">${st === 'attr' ? '' : `Pide ${ANAMES[r[0]]} ${r[1]} (tienes ${C.attr[r[0]]}) · `}Precio ★${cost}${st === 'own' ? ` · ${masteryTxt(C, a)}` : ''}</p>
    ${action}</div>`;
}
