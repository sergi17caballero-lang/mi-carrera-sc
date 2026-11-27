// @ts-check
// Mapa de la temporada al estilo Score! Hero: un camino de la jornada 1 (abajo) a la final (arriba),
// con tu jugador en el partido que toca y las estrellas de cada partido jugado.
import { LEAGUES, findTeam } from '../data/teams.js';
import * as K from '../core/career.js';
import * as SE from '../core/season.js';
import { esc } from './dom.js';
import { playerFigure, teamCrest } from './homeView.js';
import { ico } from './parts.js';
import { app } from './state.js';
import { boostPicker } from './shopView.js';
import { wallet } from '../core/shop.js';
import { liveOf } from '../core/live.js';
import { FEATURES } from '../data/features.js';
import { TREE } from '../data/tree.js';
import { qName } from '../core/match.js';

/** @typedef {import('../core/season.js').MapNode} MapNode */
/** @typedef {import('../types').Career} Career */

const W = 320, GAP = 100, TOP = 170, BOTTOM = 80;

/** Posición de cada nodo: zigzag suave de abajo arriba. @param {number} i @param {number} n */
function pos(i, n) {
  const H = TOP + (n - 1) * GAP + BOTTOM;
  return { x: Math.round(W / 2 + 88 * Math.sin(i * 1.05 + .35)), y: H - BOTTOM - i * GAP, H };
}
/** Curva suave que pasa por todos los puntos (Catmull-Rom). @param {{x:number,y:number}[]} p */
function curve(p) {
  let d = `M${p[0].x} ${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${b.x + (c.x - a.x) / 6} ${b.y + (c.y - a.y) / 6} ${c.x - (e.x - b.x) / 6} ${c.y - (e.y - b.y) / 6} ${c.x} ${c.y}`;
  }
  return d;
}
/** Tres estrellas, n encendidas (HTML). @param {number} n */
export const starsTxt = n => [0, 1, 2].map(i => `<span class="s${i < n ? ' on' : ''}">★</span>`).join('');

/** El nodo seleccionado: el que tocaste, o el partido que toca, o el último jugado. @param {MapNode[]} nodes */
function selected(nodes) {
  return nodes.find(n => n.key === app.mapSel) || nodes.find(n => n.status === 'current')
    || nodes.filter(n => n.status === 'done').pop() || nodes[0];
}

/** HTML completo de la pestaña Temporada. @param {Career} C */
export function seasonTab(C) {
  const s = SE.sea(C), nodes = SE.mapNodes(C), L = LEAGUES[s.lg], games = SE.myGames(C);
  const pts = nodes.map((_, i) => pos(i, nodes.length)), H = pts[0].H;
  const cur = nodes.findIndex(n => n.status === 'current');
  const from = app.moveFrom ? nodes.findIndex(n => n.key === app.moveFrom) : -1;
  const avatarAt = cur >= 0 ? cur : -1;
  const w = games.filter(g => g.y > g.r).length;
  const prize = L.next ? `Campeón: asciende a ${LEAGUES[L.next].name}` : 'Campeón de la NBA';

  const nodeHTML = nodes.map((n, i) => {
    const p = pts[i], t = n.opp ? findTeam(n.opp) : null, g = n.game;
    const col = t ? t.col : /** @type {[string,string]} */(['#9a948a', '#fff']);
    const chip = g ? `<span class="res ${g.y > g.r ? 'w' : 'l'}">${g.y > g.r ? 'V' : 'D'} ${g.y}–${g.r}${g.sim ? ' · sim' : ''}</span>`
      : n.status === 'out' ? '<span class="res">—</span>'
        : `<span class="res soft">${t ? esc(t.short) : '¿?'}${n.home === false ? ' ✈' : ''}</span>`;
    return `<button class="node ${n.status}${n.kind === 'po' ? ' po' : ''}${i === from ? ' justdone' : ''}" data-node="${n.key}"
      style="left:${p.x}px;top:${p.y}px;--c:${col[0]};--t:${col[1]}" aria-label="${esc(n.label)}${t ? ' contra ' + esc(t.name) : ''}"
      aria-pressed="${selected(nodes).key === n.key}">
      <span class="st">${n.status === 'out' ? '' : starsTxt(g ? g.stars : 0)}</span>
      <span class="disc">${n.key === 'F' ? ico('trophy') : n.status === 'out' ? '✕' : n.short}</span>${chip}</button>`;
  }).join('');

  let avatar = '';
  if (avatarAt >= 0) {
    const p = pts[avatarAt], side = p.x > W / 2 ? -1 : 1, start = from >= 0 ? pts[from] : p, sSide = start.x > W / 2 ? -1 : 1;
    avatar = `<div class="avatar" id="avatar" style="left:${start.x + sSide * 74}px;top:${start.y}px" data-x="${p.x + side * 74}" data-y="${p.y}">
      ${playerFigure(C, 'dribble', 'avfig')}</div>`;
  }

  return `<div class="sbar"><b>Temporada ${s.n} · ${L.name}</b><span>${w}V–${games.length - w}D · ${SE.myRank(C)}º · <b class="gold">★ ${SE.seasonStars(C)}</b><span class="soft">/${games.length * 3}</span>${wallet(C) ? ` · <button class="link" data-tab="${FEATURES.shop ? 'tienda' : TREE[C.pos] ? 'arbol' : 'jugador'}">gastar ★ ${wallet(C)}</button>` : ''}</span></div>
   <div class="maptab"><div class="mapscroll"><div class="map" style="height:${H}px">
     <svg class="court" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
       <rect x="70" y="0" width="180" height="150" fill="#2f6bff2e" stroke="#fffc" stroke-width="3"/>
       <path d="M70 150 A90 90 0 0 0 250 150" fill="none" stroke="#fffc" stroke-width="3"/>
       <path d="M20 0 V60 A140 140 0 0 0 300 60 V0" fill="none" stroke="#fffc" stroke-width="3"/>
       <rect x="125" y="8" width="70" height="6" rx="2" fill="#fff"/><rect x="157" y="14" width="6" height="10" fill="#bbb"/>
       <ellipse cx="160" cy="30" rx="15" ry="5" fill="none" stroke="#ff6a1a" stroke-width="3"/>
       <path d="M146 31 L151 46 M160 35 V48 M174 31 L169 46 M148 38 H172" stroke="#fff" stroke-width="1.2"/>
       <path d="M0 ${H - 20} H${W}" stroke="#fffc" stroke-width="3"/><circle cx="160" cy="${H - 20}" r="46" fill="none" stroke="#fffc" stroke-width="3"/>
       <path d="${curve(pts)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13" opacity=".9"/>
     </svg>
     <div class="prize" style="top:${pts[pts.length - 1].y - 92}px">${esc(prize)}</div>
     ${nodeHTML}${avatar}
   </div></div>
   <div class="side">${detail(C, selected(nodes), nodes)}${miniTable(C)}</div></div>`;
}

/** Tarjeta con lo que pasa en el nodo seleccionado. @param {Career} C @param {MapNode} n @param {MapNode[]} nodes */
function detail(C, n, nodes) {
  const s = SE.sea(C), t = n.opp ? K.teamEff(C, n.opp) : null, g = n.game;
  const where = n.home === null ? '' : n.home ? 'en casa' : 'fuera';
  const objectives = (/** @type {number} */ got) => `<ul class="goals">
     <li class="${got >= 1 ? 'ok' : ''}"><b>★</b> Ganar</li>
     <li class="${got >= 2 ? 'ok' : ''}"><b>★★</b> Ganar de 10+</li>
     <li class="${got >= 3 ? 'ok' : ''}"><b>★★★</b> …y que ${t ? esc(t.star.name) : 'su estrella'} no anote con su jugada estrella</li></ul>`;
  const head = `<b>${esc(n.label)}${t ? ` · ${where} vs ${esc(t.name)}` : ''}</b>`;
  // Sin partido para ti (fuera del playoff o eliminado): cerrar la temporada desde cualquier tarjeta
  const noMore = !nodes.some(x => x.status === 'current') && s.phase !== 'end';
  const close = noMore ? `<button class="btn main full" data-go="rest">Ver resultados y cerrar temporada</button>` : '';
  const card = (/** @type {string} */ body, cls = '') => `<div class="opt mapcard ${cls}">${head}${body}${close}</div>`;

  if (n.status === 'current' && t) {
    const L = liveOf(C);
    const vs = C.vs[t.id];
    return card(`<small><span class="wide-only">${esc(t.style)} </span>Rival: ${esc(t.star.name)} (${esc(t.star.pos)})${t.id === K.favId(C) ? ' · favorito' : ''}${vs ? ` · ${vs[0]}V–${vs[1]}D` : ''}</small>
      ${objectives(0)}
      ${L ? `<p class="note">Partido a medias: ${esc(qName(L.S.q))} · SESE ${L.S.y}–${L.S.r}.</p>
      <div class="row"><button class="btn main wide full" data-go="start">Continuar el partido</button></div>`
      : `${FEATURES.shop ? boostPicker(C) : ''}
      <div class="row"><button class="btn main" data-go="start">Jugar</button><button class="btn center" data-go="sim">Simular</button></div>
      <p class="note wide-only">Simular da menos experiencia y como mucho 1 estrella.</p>`}`, 'next');
  }
  if (n.status === 'done' && g && t) {
    return card(`<p class="bigres ${g.y > g.r ? 'good' : 'bad'}">${g.y > g.r ? 'Victoria' : 'Derrota'} ${g.y}–${g.r}${g.sim ? ' <small>(simulado)</small>' : ''}</p>
      <p class="gold stars-lg">${starsTxt(g.stars)}</p>${g.sim ? '' : objectives(g.stars)}`);
  }
  if (n.status === 'out') return card(`<small>${n.key === 'SF' ? 'No os clasificasteis para el playoff (entran los 4 primeros).' : 'Eliminados en semifinales.'}</small>`);
  if (n.kind === 'po' && !t) return card(`<small>Juegan el playoff los 4 primeros: semifinales 1º–4º y 2º–3º (en casa del mejor) y final, a partido único. Ahora vais ${SE.myRank(C)}º.</small>`);
  return card(`<small>${t ? `${esc(t.style)} Su estrella: ${esc(t.star.name)} (${esc(t.star.pos)}).` : ''} Juega antes los partidos anteriores.</small>${objectives(0)}`, 'locked');
}

/** Clasificación resumida (solo se ve en pantalla ancha). @param {Career} C */
function miniTable(C) {
  return `<div class="wide-only"><label>Clasificación</label><table class="standings">${SE.table(C).map((x, i) => `<tr class="${x.id === 'sese' ? 'me ' : ''}${i < 4 ? 'po' : ''}"><td class="l"><span class="tm"><span class="rk">${i + 1}</span>${teamCrest(x.id)}<span>${esc(x.id === 'sese' ? 'SESE' : findTeam(x.id).short)}</span></span></td><td>${x.v}–${x.d}</td></tr>`).join('')}</table></div>`;
}

/** Tras pintar: centra el mapa en tu jugador y anima el avance desde el último partido. */
export function afterRender() {
  const sc = /** @type {HTMLElement|null} */(document.querySelector('.mapscroll'));
  const target = /** @type {HTMLElement|null} */(document.querySelector('.node.current') || document.querySelector('.node.justdone') || document.querySelector('.node[aria-pressed="true"]'));
  const box = /** @type {HTMLElement} */(document.getElementById('modal'));
  if (target && !app.keepMapScroll) {
    // en el móvil se desplaza la ventana; en el ordenador, la columna del mapa
    const scroller = sc && sc.scrollHeight > sc.clientHeight + 4 ? sc : box;
    // en el móvil la tarjeta de abajo tapa parte de la vista: centra en lo que queda visible
    const side = /** @type {HTMLElement|null} */(document.querySelector('.side'));
    const covered = scroller === box && side && getComputedStyle(side).position === 'sticky' ? side.offsetHeight : 0;
    const r = target.getBoundingClientRect(), rs = scroller.getBoundingClientRect();
    scroller.scrollTop += r.top - rs.top - (scroller.clientHeight - covered) / 2 + 20;
  }
  app.keepMapScroll = false;
  const av = /** @type {HTMLElement|null} */(document.getElementById('avatar'));
  if (av && app.moveFrom) {
    requestAnimationFrame(() => requestAnimationFrame(() => { av.style.left = av.dataset.x + 'px'; av.style.top = av.dataset.y + 'px'; }));
  }
  app.moveFrom = '';
}
