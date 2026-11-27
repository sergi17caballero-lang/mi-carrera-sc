// @ts-check
// Escena tipo Pokémon: muñecos SVG, público y animaciones de cada jugada.
import { SIZE } from '../data/positions.js';
import { $ } from './dom.js';

/** @typedef {import('../types').Match} Match */
/** @typedef {import('../types').Career} Career */

export const SESE_KIT = /** @type {[string,string]} */(['#1f4fa3', '#fff']);
const SKIN = ['#f1c9a5', '#c98e62', '#8d5a3b'];

/** Muñeco: camiseta c=[fondo, número], dorsal, piel y si lleva balón.
 * @param {[string,string]} c @param {number|string} num @param {string} skin @param {boolean} ball */
export function spr(c, num, skin, ball) {
  return `<ellipse cx="0" cy="0" rx="22" ry="5" fill="#0004"/>
  <rect x="-10" y="-25" width="8" height="23" rx="3" fill="${skin}"/><rect x="2" y="-25" width="8" height="23" rx="3" fill="${skin}"/>
  <rect x="-12" y="-5" width="11" height="6" rx="2" fill="#1b1c20"/><rect x="1" y="-5" width="11" height="6" rx="2" fill="#1b1c20"/>
  <rect x="-14" y="-36" width="28" height="14" rx="3" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.5"/>
  <rect x="-21" y="-60" width="7" height="24" rx="3.5" fill="${skin}"/><rect x="14" y="-60" width="7" height="24" rx="3.5" fill="${skin}"/>
  <rect x="-15" y="-63" width="30" height="30" rx="6" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>
  <text x="0" y="-42" text-anchor="middle" font-family="Saira Condensed,sans-serif" font-weight="800" font-size="15" fill="${c[1]}">${num}</text>
  <circle cx="0" cy="-73" r="10" fill="${skin}"/><path d="M-10 -75 A10 10 0 0 1 10 -75 Q0 -80 -10 -75Z" fill="#2a1d14"/>
  ${ball ? '<circle cx="22" cy="-34" r="7" fill="#f26b1d" stroke="#1b1c20" stroke-width="1.2"/><path d="M15 -34 H29 M22 -41 V-27" stroke="#1b1c20" stroke-width="1"/>' : ''}`;
}

/** Aspecto por defecto del jugador (v6: contrato con la personalización; ver docs/v6-videojuego.md). */
export const DEFAULT_LOOK = { skin: '#f1c9a5', hair: 'short', hairColor: '#2a1d14', beard: false, band: false, wrist: false, sleeve: false, shoes: '#f4f1ea' };
/** Jugador en SVG (contenido de un <g>, con los pies en 0,0). PROVISIONAL: el equipo de Arte de pista lo sustituye manteniendo la firma.
 * @param {{kit?: [string,string], num?: number|string, look?: Partial<typeof DEFAULT_LOOK>, ball?: boolean, pose?: 'stand'|'dribble'|'shoot'|'dunk', size?: number}} o */
export function drawPlayer(o) {
  const look = { ...DEFAULT_LOOK, ...(o.look || {}) };
  return spr(o.kit || SESE_KIT, o.num ?? '', look.skin, !!o.ball);
}

/** Distancia entre dos colores hex (para no repetir el azul del SESE). @param {string} a @param {string} b */
function colorDist(a, b) {
  const hx = /** @param {string} c */ c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = hx(a), B = hx(b);
  return Math.hypot(...A.map((v, i) => v - B[i]));
}

/** @param {Match} S @param {Career} C */
export function buildScene(S, C) {
  const T = S.T; let crowd = '';
  for (let i = 0; i < 60; i++) crowd += `<circle cx="${(i * 37) % 320 + 5}" cy="${8 + ((i * 13) % 46)}" r="4" fill="${['#3a3e48', '#4a4f5b', '#5a3f36', T.col[0], SESE_KIT[0]][i % 5]}" opacity=".8"/>`;
  const kit = colorDist(T.col[0], SESE_KIT[0]) < 120 ? /** @type {[string,string]} */(['#fff', T.col[0]]) : T.col;
  $('sc').innerHTML = `${crowd}<rect x="0" y="58" width="320" height="4" fill="#fff6"/>
   <ellipse cx="238" cy="112" rx="58" ry="13" fill="#0002" stroke="#fff8" stroke-width="2"/>
   <ellipse cx="84" cy="186" rx="76" ry="16" fill="#0002" stroke="#fff8" stroke-width="2"/>
   <g transform="translate(238 112) scale(${.9 + SIZE[T.star.pos] * .05})"><g id="gR">${spr(kit, T.sn, SKIN[T.id === 'inc' ? 1 : 2], false)}</g></g>
   <g transform="translate(84 186) scale(${1.25 + SIZE[C.pos] * .05})"><g id="gY">${spr(SESE_KIT, S.P.dorsal, SKIN[0], true)}</g></g>
   <circle id="ball" r="6" fill="#f26b1d" stroke="#1b1c20" stroke-width="1.2" opacity="0"/>`;
  $('ybN').textContent = S.P.name;
  $('rbN').textContent = T.star.name;
  $('nR').textContent = T.name;
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Texto grande que aparece y se desvanece. @param {string} txt @param {number} x @param {number} y @param {string} col */
function pop(txt, x, y, col) {
  const e = $('pop'); e.textContent = txt; e.style.color = col || '#fff'; e.style.left = x + '%'; e.style.top = y + '%';
  if (reducedMotion()) { e.style.opacity = '1'; setTimeout(() => e.style.opacity = '0', 900); return; }
  e.animate([{ opacity: 0, transform: 'translate(-50%,0) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-10px) scale(1.1)', offset: .25 }, { opacity: 1, transform: 'translate(-50%,-14px)', offset: .75 }, { opacity: 0, transform: 'translate(-50%,-24px)' }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
}

/** Anima la última jugada (S.fx) y la consume. @param {Match} S */
export function playFx(S) {
  const f = S.fx; if (!f) return; S.fx = null;
  const you = f.s === 'y', pts = (you ? S.y : S.r) - f.v0;
  const at = $(you ? 'gY' : 'gR'), tg = $(you ? 'gR' : 'gY'), b = $('ball');
  const from = you ? [112, 140] : [228, 82], to = you ? [238, 70] : [84, 120], mid = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 50];
  const txt = f.to ? '¡PÉRDIDA!' : pts > 0 ? `+${pts}` : 'FALLO';
  const col = f.to ? '#ffd23f' : pts > 0 ? (you ? '#f26b1d' : '#ff5a5f') : '#fff';
  if (!reducedMotion()) {
    at.animate([{ transform: 'none' }, { transform: `translate(${you ? 16 : -14}px,${you ? -10 : 8}px)` }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
    if (f.to) b.animate([{ transform: `translate(${from[0]}px,${from[1]}px)`, opacity: 1 }, { transform: `translate(${from[0] + 10}px,${from[1] + 30}px)`, opacity: 0 }], { duration: 500 });
    else {
      const end = pts > 0 ? to : [to[0] + (you ? 40 : -40), to[1] - 30];
      b.animate([{ transform: `translate(${from[0]}px,${from[1]}px)`, opacity: 1 }, { transform: `translate(${mid[0]}px,${mid[1]}px)`, opacity: 1 }, { transform: `translate(${end[0]}px,${end[1]}px)`, opacity: pts > 0 ? 1 : 0 }], { duration: 600, delay: 150, easing: 'ease-in' });
      if (pts > 0) setTimeout(() => tg.animate([{ transform: 'none' }, { transform: 'translateX(-6px)', opacity: .4 }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 400 }), 720);
    }
  }
  setTimeout(() => pop(txt, you ? 72 : 28, you ? 18 : 52, col), 650);
}
