// @ts-check
// Pestaña Tienda y selector de mejoras antes de un partido.
import * as SH from '../core/shop.js';
import { esc } from './dom.js';
import { app } from './state.js';

/** @typedef {import('../types').Career} Career */

/** @param {number} n */
const price = n => `<span class="price">★ ${n}</span>`;

/** HTML de la pestaña Tienda. @param {Career} C */
export function shopTab(C) {
  const w = SH.wallet(C), inv = SH.shop(C).inv, offers = SH.permOffers(C);
  const perm = /** @param {ReturnType<typeof SH.permOffers>[number]} o */ o => `<div class="opt item${o.done ? ' owned' : ''}">
     <div><b>${esc(o.name)}</b><small>${esc(o.desc)}${o.note ? ` · <span class="hl">${esc(o.note)}</span>` : ''}</small></div>
     ${o.done && o.id !== 'uses' ? '<span class="tick">✓</span>' : `<button class="btn buy" data-perm="${o.id}${o.atk ? ':' + o.atk : ''}" ${o.can ? '' : 'disabled'}>${o.done ? 'Máx.' : price(o.cost)}</button>`}</div>`;
  const uses = offers.filter(o => o.id === 'uses');
  return `<div class="wallet"><span class="gold big">★ ${w}</span><small>estrellas para gastar · ganadas ${SH.earned(C)} · gastadas ${SH.shop(C).spent}</small></div>
   <p class="note">Ganas estrellas en cada partido: ★ ganar · ★★ ganar de 10+ · ★★★ además dejar a la estrella rival en 0 con su ataque firma.</p>
   <label>Para un partido</label>
   <p class="note tight">Se guardan y las activas antes de jugar (máximo ${SH.MAX_BOOSTS} por partido). No sirven al simular.</p>
   <div class="pick shopgrid">${SH.BOOSTS.map(b => `<div class="opt item"><div><b>${b.icon} ${esc(b.name)}${inv[b.id] ? ` <span class="badge on">×${inv[b.id]}</span>` : ''}</b><small>${esc(b.desc)}</small></div>
     <button class="btn buy" data-buy="${b.id}" ${w >= b.cost ? '' : 'disabled'}>${price(b.cost)}</button></div>`).join('')}</div>
   <label>Para esta temporada</label>
   <div class="pick">${offers.filter(o => o.id === 'coach').map(perm).join('')}</div>
   <label>Para siempre</label>
   <div class="pick shopgrid">${offers.filter(o => o.id === 'point' || o.id === 'tm').map(perm).join('')}</div>
   ${uses.length ? `<label>Especialista: +1 uso fijo en un ataque (máx. +${SH.MAX_USES_BONUS} cada uno)</label><div class="pick shopgrid">${uses.map(perm).join('')}</div>` : ''}`;
}

/** Selector de mejoras en la tarjeta del partido que toca. @param {Career} C */
export function boostPicker(C) {
  const inv = SH.shop(C).inv, have = SH.BOOSTS.filter(b => (inv[b.id] || 0) > 0);
  app.boosts = app.boosts.filter(id => (inv[id] || 0) > 0);
  if (!have.length) {
    const w = SH.wallet(C);
    return w >= 3 ? `<p class="note tight">Tienes <b class="gold">★ ${w}</b>: compra mejoras en la <button class="link" data-tab="tienda">Tienda</button>.</p>` : '';
  }
  return `<div class="boosts"><small>Mejoras para este partido (máx. ${SH.MAX_BOOSTS}):</small>
    <div class="chiprow">${have.map(b => { const on = app.boosts.includes(b.id);
    return `<button class="bchip" data-boost="${b.id}" aria-pressed="${on}" ${!on && app.boosts.length >= SH.MAX_BOOSTS ? 'disabled' : ''} title="${esc(b.desc)}">${b.icon} ${esc(b.name)} ×${inv[b.id]}</button>`; }).join('')}</div></div>`;
}
