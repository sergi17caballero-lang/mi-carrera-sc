// @ts-check
// Trozos de HTML que comparten varias pantallas.
import { ANAMES, ATTR_KEYS } from '../data/positions.js';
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
   <p class="note">La barra es la experiencia hacia el siguiente punto (10 = +1). ${C.tops ? 'Tu techo de veterano está en Mi jugador → Ficha.' : `Techo en ${LEAGUES[C.lg].name}: ${capOf(C)}.`}</p>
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

/* ---------- v6 · Piezas de videojuego: placa de media, escudos e iconos ---------- */

/** Nivel de una media: bronce < 60, plata 60–74, oro 75–89, élite ≥ 90. @param {number} n */
export const tierOf = n => n >= 90 ? 'elite' : n >= 75 ? 'gold' : n >= 60 ? 'silver' : 'bronze';
/** Placa de la media, como en una carta de jugador. @param {number} n @param {string} [label] @param {string} [cls] */
export const ratingPlate = (n, label = 'Media', cls = '') =>
  `<span class="rate r-${tierOf(Math.round(n))} ${cls}"><b>${Math.round(n)}</b><small>${label}</small></span>`;

/** Iniciales de un equipo para su escudo («Real Madrid» → RM, «Prat» → PRA). @param {string} s */
export function initials(s) {
  const w = s.replace(/[^\p{L}\s]/gu, '').split(/\s+/).filter(x => x.length > 2 || /^[A-ZÀ-Ú]/.test(x));
  const one = w[0] || s;
  return (w.length > 1 ? w[0][0] + w[1][0] : one.slice(0, one.length <= 4 ? 4 : 3)).toUpperCase();
}
/** Escudo con los colores de un equipo. @param {[string,string]} col @param {string} name */
export const crest = (col, name) => `<svg class="crest" viewBox="0 0 40 46" aria-hidden="true">
  <path d="M20 2 37 8v14c0 11-7 18-17 22C10 40 3 33 3 22V8Z" fill="${col[0]}" stroke="${col[1]}" stroke-width="3"/>
  <path d="M20 6v35" stroke="${col[1]}" stroke-opacity=".25" stroke-width="6"/>
  <text x="20" y="28" text-anchor="middle" font-family="Saira Condensed,sans-serif" font-weight="800" font-size="${initials(name).length > 3 ? 11 : 14}" fill="${col[1]}">${esc(initials(name))}</text></svg>`;

/** Guía corta en pasos numerados. @param {string[]} xs */
export const steps = xs => `<ol class="steps">${xs.map((x, i) => `<li><b>${i + 1}</b><span>${x}</span></li>`).join('')}</ol>`;
/** Cabecera de una sección con icono, como los mosaicos del menú. @param {keyof typeof ICONS} i @param {string} t @param {string} sub */
export const secHero = (i, t, sub) => `<div class="sechero"><span class="tile-ico">${ico(i)}</span><div><b>${t}</b><small>${sub}</small></div></div>`;

/** Círculo como trazo (para meterlo en un path). @param {number} x @param {number} y @param {number} r */
const O = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
/** Iconos de línea (24×24, del color del texto). */
const ICONS = {
  home: 'M3 11 12 4l9 7v9H15v-6H9v6H3Z',
  ball: `${O(12, 12, 9)}M3 12h18M12 3v18M5.6 5.6c3.2 3 3.2 9.8 0 12.8M18.4 5.6c-3.2 3-3.2 9.8 0 12.8`,
  player: 'M8 3 4 5v5h3v11h10V10h3V5l-4-2a4 4 0 0 1-8 0Z',
  tree: `${O(6, 5, 2.5)}${O(18, 5, 2.5)}${O(12, 19.5, 2.5)}M6 7.5v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2M12 12.5V17`,
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6v4H9Z',
  gear: `${O(12, 12, 3)}${O(12, 12, 7)}M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1`,
  cart: `M3 4h2l2.4 11h10.2L20 8H6.2${O(9, 20, 1.4)}${O(17, 20, 1.4)}`,
  chart: 'M3 21h18M6 17v-6M11 17V5M16 17v-9M21 17v-3',
  help: `${O(12, 12, 9)}M9.5 9.2a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.6M12 17.2v.1`,
  save: 'M5 3h11l3 3v15H5ZM8 3v5h7V3M8 21v-7h8v7',
  swap: 'M4 8h15l-4-4M20 16H5l4 4',
  play: 'M8 5v14l11-7Z',
  medal: `${O(12, 15, 6)}M8 3h8l-2 6.5M8 3l2 6.5M12 12.5l.8 1.7 1.8.2-1.3 1.2.4 1.8-1.7-.9-1.7.9.4-1.8-1.3-1.2 1.8-.2Z`,
  target: `${O(12, 12, 9)}${O(12, 12, 5)}${O(12, 12, 1)}`,
  up: 'M12 20V5M5 12l7-7 7 7',
  back: 'M15 5l-7 7 7 7',
  lock: 'M6 11h12v10H6ZM8 11V8a4 4 0 0 1 8 0v3',
  sim: 'M5 5v14l7-7ZM13 5v14l7-7Z',
  shield: 'M12 3 20 6v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6Z',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8Z',
  eye: `M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z${O(12, 12, 3)}`,
  plan: 'M8 3h8v3H8ZM6 4.5H5V21h14V4.5h-1M8 11h8M8 15h5',
};
/** Icono SVG. @param {keyof typeof ICONS} k @param {string} [cls] */
export const ico = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
