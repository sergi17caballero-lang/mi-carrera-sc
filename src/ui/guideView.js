// @ts-check
// Guía de posiciones (v7): qué hace cada posición, qué atributos le importan, sus puntos fuertes y débiles,
// sus perfiles y sus facetas. Se usa al crear la carrera (ficha de la posición elegida) y en la sección Guía.
import { POS, ANAMES, ATTR_KEYS, ATTR_USE, SIZE } from '../data/positions.js';
import { TREE } from '../data/tree.js';
import { startAttrs } from '../core/career.js';
import { esc } from './dom.js';
import { secHero, ico } from './parts.js';
import { app } from './state.js';

/** Texto seguro y sin cortar «12 %» entre líneas. @param {string} s */
export const nb = s => esc(s).replace(/ %/g, '&nbsp;%');

/** @typedef {import('../types').PosName} PosName */
/** Las cinco posiciones, de la más pequeña a la más grande. */
export const ALL_POS = /** @type {PosName[]} */ (['Base', 'Escolta', 'Alero', 'Ala-pívot', 'Pívot']);

/** Barras de los atributos de salida (con el perfil), con los importantes marcados.
 * @param {PosName} p @param {string} [arch] */
function attrBars(p, arch) {
  const a = startAttrs(p, arch), key = POS[p].key;
  return `<div class="gattrs">${ATTR_KEYS.map(k => {
    const v = a[k], d = v - POS[p].attr[k];
    return `<div class="garow${key.includes(k) ? ' key' : ''}"><span>${ANAMES[k]}${key.includes(k) ? ' ★' : ''}</span>
      <i><em style="width:${Math.max(4, (v - 35) / 35 * 100)}%"></em></i><b>${v}${d ? `<small class="${d > 0 ? 'good' : 'bad'}">${d > 0 ? '+' : ''}${d}</small>` : ''}</b></div>`;
  }).join('')}</div>`;
}

/** Tamaño: un punto por escalón (base 1 … pívot 5). @param {PosName} p */
const sizeDots = p => `<span class="gsize" aria-label="Tamaño ${SIZE[p]} de 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= SIZE[p] ? ' class="on"' : ''}></i>`).join('')}</span>`;

/** Ficha de una posición. picker: con los perfiles para elegir (al crear la carrera).
 * @param {PosName} p @param {{picker?: boolean, arch?: string}} [o] */
export function posInfo(p, o = {}) {
  const P = POS[p], arch = o.arch || 'eq';
  const facets = (TREE[p] || []).map(f => `<li><b>${esc(f.name)}</b>${f.perkTxt ? `<small>Si te especializas: ${nb(f.perkTxt)}</small>` : ''}</li>`).join('');
  return `<div class="ginfo" id="posInfo">
    <div class="ghead"><div><span class="kick">${esc(P.tag)}</span><b class="gname">${esc(p)}</b></div><span class="gsz">Tamaño ${sizeDots(p)}</span></div>
    <p class="gjob">${esc(P.job)}</p>
    <div class="gmech"><span class="tile-ico">${ico('ball')}</span><p><b>En el partido</b>${nb(P.mech)}</p></div>
    <div class="gcols">
      <div><span class="gsub">Puntos fuertes</span><ul class="glist gl-good">${P.strong.map(s => `<li>${nb(s)}</li>`).join('')}</ul></div>
      <div><span class="gsub">Puntos débiles</span><ul class="glist gl-bad">${P.weak.map(s => `<li>${nb(s)}</li>`).join('')}</ul></div>
    </div>
    <span class="gsub">Atributos al empezar · ★ los que más importan</span>
    ${attrBars(p, arch)}
    ${o.picker ? `<span class="gsub">Perfil</span><div class="pick three garch">${P.arch.map(a =>
      `<button class="opt" data-narch="${a.id}" aria-pressed="${a.id === arch}"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></button>`).join('')}</div>`
      : `<span class="gsub">Perfiles al crear la carrera</span><ul class="glist">${P.arch.filter(a => a.id !== 'eq').map(a => `<li><b>${esc(a.name)}</b>: ${esc(a.desc)}</li>`).join('')}</ul>`}
    <span class="gsub">Su árbol: 3 facetas</span><ul class="gfacets">${facets}</ul>
    <p class="note tight">${esc(P.style)}</p>
  </div>`;
}

/** Sección Guía: las cinco posiciones, para qué sirve cada atributo y cómo elegir. @param {PosName} [mine] */
export function guideTab(mine) {
  const sel = /** @type {PosName} */ (app.gPos || mine || 'Base');
  return `${secHero('player', 'Guía de posiciones', 'Qué hace cada una, qué le importa y cómo se nota en el partido')}
   <div class="seg seg5 gseg" role="tablist">${ALL_POS.map(p => `<button role="tab" data-gpos="${p}" aria-selected="${p === sel}">${p === 'Ala-pívot' ? 'Ala-pív.' : p}</button>`).join('')}</div>
   ${sel === mine ? '<p class="note tight hl">Es tu posición.</p>' : ''}${posInfo(sel)}
   <label>Para qué sirve cada atributo</label>
   <div class="helpgrid">${ATTR_KEYS.map(k => `<div class="opt help"><div><b>${ANAMES[k]}</b><p class="tight">${esc(ATTR_USE[k])}</p></div></div>`).join('')}</div>
   <p class="note">Tus atributos pesan en el acierto: cada punto por encima de 50 suma un 0,8 % a los movimientos que lo usan. La <b>media</b> de tu carta pesa más los atributos importantes de tu posición.</p>
   <label>¿Cuál elijo?</label>
   <div class="pick">${ALL_POS.map(p => `<button class="opt" data-gpos="${p}"><b>${p}</b><small>${esc(POS[p].style)}</small></button>`).join('')}</div>
   <p class="note">Todas están equilibradas: con un jugador nuevo se gana más o menos lo mismo en 3ª FEB. Cambia <b>cómo</b> ganas, no cuánto.</p>
   <button class="btn back" data-tab="inicio">${ico('back')} Volver al inicio</button>`;
}
