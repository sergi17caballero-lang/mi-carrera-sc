// @ts-check
// Trozos de HTML que comparten varias pantallas.
import { ANAMES, ATTR_KEYS, PLANS, PLAN_TXT } from '../data/positions.js';
import { LEAGUES } from '../data/teams.js';
import { capOf, tName, unlocked, buyable, masteryOf, masteryUses, availableAtks } from '../core/career.js';
import { TREE } from '../data/tree.js';
import { wallet } from '../core/shop.js';
import { moveCost, MASTERY } from '../data/moves.js';
import { esc } from './dom.js';
import { FEATURES } from '../data/features.js';

/** @typedef {import('../types').Career} Career */

/** Barras de experiencia tras un partido. @param {Career} C @param {{before: import('../types').Attrs, newU: import('../types').Attack[]}} pr @param {number} free */
export function progressHTML(C, pr, free) {
  return `<label>Progresión</label>
   ${ATTR_KEYS.map(k => {
    const up = C.attr[k] - pr.before[k];
    return `<div class="xp"><span>${ANAMES[k]}</span><div class="bar"><i style="width:${C.xp[k] / 10 * 100}%"></i></div><span>${C.attr[k]}${up ? ` <b class="hl">+${up}</b>` : ''}</span></div>`;
  }).join('')}
   <p class="note">La barra es la experiencia hacia el siguiente punto (10 = +1). Techo en ${LEAGUES[C.lg].name}: ${capOf(C)}.</p>
   ${free ? `<p><b>+${free} punto${free > 1 ? 's' : ''} libre${free > 1 ? 's' : ''}</b> para repartir en Mi jugador → Ficha.</p>` : ''}
   ${pr.newU.map(a => `<p>🔓 <b>Disponible: ${esc(a.name)}</b> (★${moveCost(a)})${a.br && FEATURES.branches ? ` · ${esc(a.br)}` : ''}. Desbloquéalo en ${TREE[C.pos] ? 'el Árbol' : 'Mi jugador'}.</p>`).join('')}`;
}

/** Maestría de un movimiento: nivel, bonus y usos hacia el siguiente nivel.
 * @param {Career} C @param {import('../types').Attack} a */
export function masteryTxt(C, a) {
  const n = masteryUses(C, a.id), l = masteryOf(C, a.id), next = MASTERY.uses[l];
  const lvl = l ? `<b class="gold">${'★'.repeat(l)} ${MASTERY.names[l - 1]} +${MASTERY.bonus[l - 1]} %</b>` : 'Maestría';
  return `${lvl} · <span class="soft">${next ? `${n}/${next} usos` : `${n} usos`}</span>`;
}

/** Tarjeta de un movimiento con sus tres estados: tuyo (se equipa), disponible (se compra con ★) o bloqueado.
 * @param {Career} C @param {import('../types').Attack} a
 * @param {'eq'|'pk'} toggle atributo data- que equipa (ficha o plan de partido) @param {string} info texto si es tuyo o disponible */
export function moveCard(C, a, toggle, info) {
  const name = `${esc(a.name)}${a.br && FEATURES.branches ? ` · <span class="soft">${esc(a.br)}</span>` : ''}`;
  if (unlocked(C, a)) {
    const on = C.eq.includes(a.id);
    return `<button class="opt" data-${toggle}="${a.id}" aria-pressed="${on}"><b>${on ? '✓ ' : ''}${name}</b><small>${info}<br>${masteryTxt(C, a)}</small></button>`;
  }
  if (TREE[C.pos]) return ''; // v4: con árbol, aquí solo se ven los tuyos; se compran en la pestaña Árbol
  if (buyable(C, a)) {
    const cost = moveCost(a), can = wallet(C) >= cost;
    return `<div class="opt avail"><b>🔓 ${name}</b><small>Disponible · ${info}</small>
      <button class="btn main" data-buymove="${a.id}" ${can ? '' : 'disabled'}>Desbloquear ★${cost}</button>${can ? '' : `<small class="soft">Te faltan ★${cost - wallet(C)}</small>`}</div>`;
  }
  const r = /** @type {[import('../types').AttrKey, number]} */ (a.req);
  return `<button class="opt locked" disabled><b>${name}</b><small>Bloqueado: ${ANAMES[r[0]]} ${r[1]} (tienes ${C.attr[r[0]]}) · después ★${moveCost(a)}</small></button>`;
}

/** Enlace al árbol desde Jugador y el plan de partido: cuántos movimientos puedes desbloquear ya.
 * @param {Career} C */
export function treeLink(C) {
  if (!TREE[C.pos]) return '';
  const n = availableAtks(C).filter(a => buyable(C, a)).length;
  return n ? `<button class="opt avail tlink" data-tab="arbol"><b>🔓 ${n} movimiento${n > 1 ? 's' : ''} para desbloquear</b><small>Ve al Árbol · tienes <span class="gold">★ ${wallet(C)}</span></small></button>`
    : `<button class="opt tlink" data-tab="arbol"><b>Árbol de movimientos</b><small>Mira qué puedes desbloquear y qué pide cada uno</small></button>`;
}

/** Resultados de la jornada. @param {{title:string, lines: import('../types').Result[], rank:number, ended:boolean}} rec */
export function jornadaHTML(rec) {
  return `<label>Resultados · ${esc(rec.title)}</label><table>${rec.lines.map(resLine).join('')}</table>
   <p class="note">SESE: ${rec.rank}º en la clasificación${rec.ended ? ' · temporada terminada' : ''}.</p>`;
}
/** @param {import('../types').Result} r */
export const resLine = r => `<tr><td>${esc(tName(r.h))} – ${esc(tName(r.a))}</td><td>${r.hp}–${r.ap}</td></tr>`;

/** Selector de defensa. @param {string} attr nombre del data-atributo */
export const planPick = attr => `<div class="pick">${/** @type {import('../types').Plan[]} */(['ind', 'zona', 'pres']).map(k =>
  `<button class="opt" data-${attr}="${k}"><b>${PLANS[k]}</b><small>${PLAN_TXT[k]}</small></button>`).join('')}</div>`;
