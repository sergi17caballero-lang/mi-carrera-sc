// @ts-check
// v8 · Retiro: panel de la pretemporada, despedida y Salón de la fama. Solo pinta: las reglas están en src/core/hall.js.
import { AGE } from '../data/age.js';
import { ageOf } from '../core/age.js';
import { canRetire, mustRetire, titleCount } from '../core/hall.js';
import { playerFigure } from './homeView.js';
import { ratingPlate, ico } from './parts.js';
import { esc } from './dom.js';
import { app } from './state.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').HallEntry} HallEntry */

/** Número con coma, o «—» si no se conoce. @param {number|null} x */
const num = x => x === null ? '—' : String(x).replace('.', ',');
/** «1 título», «3 títulos». @param {number} n @param {string} s */
const many = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;

/** Botones de la pretemporada: seguir o retirarse. @param {Career} C @param {number} next temporada que empezaría */
export function futureButtons(C, next) {
  if (!canRetire(C)) return `<button class="btn main wide full big" data-go="nextsea">Empezar temporada ${next}</button>`;
  const must = mustRetire(C), ask = app.retireAsk;
  return `${must ? '' : `<button class="btn main wide full big" data-go="nextsea">Seguir un año más</button>`}
   ${ask ? `<p class="note hl" role="status">Te retiras con ${ageOf(C)} años. Tu carrera entra en el Salón de la fama y su ranura queda libre para otra. <b>No se puede deshacer.</b></p>` : ''}
   ${app.hubMsg && app.retireErr ? `<p class="note bad" role="alert">${esc(app.hubMsg)}</p><button class="btn ghost wide full" data-go="backup">${ico('save')} Copia de seguridad</button>` : ''}
   <button class="btn ${ask ? 'ghost danger' : must ? 'main' : 'ghost'} wide full${must && !ask ? ' big' : ''}" data-go="retire">${ask ? '¿Seguro? Toca otra vez' : 'Retirarme'}</button>`;
}
/** Aviso de la última temporada (a los 40 no se juega). @param {Career} C */
export const lastPanel = C => mustRetire(C) ? `<section class="panel"><label>Cumples ${AGE.retire} años</label>
   <p class="tight">Ha sido tu última temporada: toca colgar las zapatillas.</p></section>` : '';

/** Números de una carrera. @param {HallEntry} e */
const numbers = e => `<div class="hofn"><div class="kpis">
    <div><b>${e.seasons}</b><small>Temporadas</small></div><div><b>${e.w}–${e.gp - e.w}</b><small>V–D</small></div><div><b>${e.pts}</b><small>Puntos</small></div>
    <div><b>${num(e.ppg)}</b><small>Puntos/p.</small></div><div><b>${num(e.apg)}</b><small>Asist/p.</small></div><div><b>${num(e.rpg)}</b><small>Reb/p.</small></div></div>
   <div class="trophies">${/** @type {[Parameters<typeof ico>[0], number, string][]} */ ([['trophy', titleCount(e), 'Títulos'], ['up', e.promotions, 'Ascensos'], ['medal', e.mvp, 'MVP'], ['target', e.top, 'Máx. anotador']])
    .map(([i, n, l]) => `<div class="${n ? 'got' : ''}"><span class="tico">${ico(i)}</span><b>${n}</b><small>${l}</small></div>`).join('')}</div>
   <table class="mt10 bc kv">
    ${e.titles.length ? `<tr><td class="l">Títulos</td><td>${e.titles.map(x => `${esc(x.lg)}${x.n > 1 ? ` ×${x.n}` : ''}`).join('<br>')}</td></tr>` : ''}
    <tr><td class="l">Liga más alta</td><td>${esc(e.highest)}</td></tr>
    ${e.spec ? `<tr><td class="l">Especialización</td><td>${esc(e.spec)}</td></tr>` : ''}
    ${e.best ? `<tr><td class="l">Más puntos en un partido</td><td>${e.best.pts} puntos vs ${esc(e.best.opp)}</td></tr>` : ''}
    <tr><td class="l">Estrellas ganadas</td><td><span class="gold">★ ${e.stars}</span></td></tr></table></div>`;

/** Despedida. @param {HallEntry} e @param {number} slot ranura que ha quedado libre */
export const farewell = (e, slot) => `<div class="scr"><span class="kick">SESE · ${esc(e.pos)} · ${e.age} años</span><h1 class="scr-title">Se retira una leyenda</h1>
   <div class="promo"><i class="confetti"></i><div class="bye-fig">${playerFigure(e, 'shoot')}</div><b>${esc(e.name)}</b><span>#${esc(e.dorsal)} · ${many(e.seasons, 'temporada')} · ${many(titleCount(e), 'título')}</span></div>
   ${numbers(e)}
   <button class="btn main wide full big" data-new="${slot}">Empezar otra carrera</button>
   <button class="btn ghost wide full" data-go="hall">${ico('trophy')} Salón de la fama</button>
   <button class="btn ghost wide full" data-go="slots">Volver a la portada</button></div>`;

/** Salón de la fama: un cuadro por carrera, la más reciente primero. @param {HallEntry[]} list */
export const hallPage = list => `<div class="scr-page"><header class="topbar"><h1 class="tb-title">Salón de la fama</h1></header><div class="scr">
   ${list.length ? '' : '<p class="note">Aún no hay nadie. Desde los 31 años puedes retirarte en la pretemporada, y tu carrera quedará aquí.</p>'}
   ${list.map(e => `<details class="hof"><summary class="slot"><span class="slot-fig">${playerFigure(e, 'shoot')}</span>
     <span class="slot-info"><span class="kick">${esc(e.highest)} · ${e.age} años</span><b class="sname">${esc(e.name)}</b><small>#${esc(e.dorsal)} · ${esc(e.pos)}</small>
      <small>${many(e.seasons, 'temporada')} · ${many(titleCount(e), 'título')}</small><small class="hof-more">Ver su carrera</small></span>${ratingPlate(e.peak, 'Máxima')}</summary>
     <div class="hof-in">${numbers(e)}</div></details>`).join('')}
   <p class="note">El Salón se guarda en este navegador, como las partidas. No va en la copia de seguridad.</p>
   <button class="btn back" data-go="slots">${ico('back')} Volver a la portada</button></div></div>`;
