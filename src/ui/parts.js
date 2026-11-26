// @ts-check
// Trozos de HTML que comparten varias pantallas.
import { ANAMES, ATTR_KEYS, PLANS, PLAN_TXT } from '../data/positions.js';
import { LEAGUES } from '../data/teams.js';
import { capOf, tName } from '../core/career.js';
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
   ${free ? `<p><b>+${free} punto${free > 1 ? 's' : ''} libre${free > 1 ? 's' : ''}</b> para repartir en la ficha.</p>` : ''}
   ${pr.newU.map(a => `<p>🔓 <b>Nuevo ataque: ${esc(a.name)}</b> ${a.br && FEATURES.branches ? ` (${esc(a.br)})` : ''}. Equípalo en la ficha.</p>`).join('')}`;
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
