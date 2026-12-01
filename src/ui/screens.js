// @ts-check
// Pantallas fuera del partido: carreras, ficha (hub), pretemporada y copia de seguridad.
import { POS, SIZE, ANAMES } from '../data/positions.js';
import { LEAGUES } from '../data/teams.js';
import * as K from '../core/career.js';
import * as SE from '../core/season.js';
import { exportCode, parseCode } from '../core/backup.js';
import { moveCost } from '../data/moves.js';
import * as SH from '../core/shop.js';
import * as LK from '../core/look.js';
import * as AG from '../core/age.js';
import { AGE } from '../data/age.js';
import * as HF from '../core/hall.js';
import { futureButtons, lastPanel, farewell, hallPage } from './hallView.js';
import { SKINS, HAIR_COLORS } from '../data/looks.js';
import { shopTab } from './shopView.js';
import { store } from '../storage.js';
import { $, esc, modal } from './dom.js';
import { progressHTML, jornadaHTML, resLine, ratingPlate, ico, crest, steps } from './parts.js';
import { treeTab } from './treeView.js';
import { playerTab, swatchRow, hairTiles } from './playerView.js';
import { homeTab, optionsTab, helpTab, playerFigure, teamCrest } from './homeView.js';
import { TREE } from '../data/tree.js';
import { seasonTab, afterRender, starsTxt } from './seasonMap.js';
import { app, career } from './state.js';
import { liveOf } from '../core/live.js';
import { FEATURES } from '../data/features.js';
import { resumeMatch } from './matchView.js';
import { posInfo, guideTab } from './guideView.js';
import { SESE_KIT } from './scene.js';

/** @typedef {import('../types').Career} Career */

const save = () => store.put(app.cur, career());
/** @param {Career} c */
const record = c => `${c.st.gp} partido${c.st.gp === 1 ? '' : 's'} · ${c.st.w}V–${c.st.gp - c.st.w}D`;

/* ---------- Carreras (portada) ---------- */
/** Logo del juego sobre la pista iluminada. */
const LOGO = `<header class="tscreen-head">
   <svg class="tcourt" viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="tcf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98a52"/><stop offset=".55" stop-color="#7a5530"/><stop offset="1" stop-color="#2a1b10"/></linearGradient></defs>
    <path d="M-60 160 L110 40 H290 L460 160Z" class="tc-floor"/>
    <path d="M168 40 L150 112 H250 L232 40Z" class="tc-key"/>
    <path d="M168 40 L150 112 H250 L232 40 M120 40 Q200 175 280 40 M-60 160 L110 40 H290 L460 160" class="tc-line"/>
    <ellipse cx="200" cy="112" rx="34" ry="9" class="tc-line"/></svg>
   <div class="logo"><span class="l1">Mi carrera</span><span class="l2">SC</span></div>
   <p class="tagline">Del SESE a la NBA</p></header>`;

/** Carta de una partida guardada. @param {Career} c @param {number} i */
function slotCard(c, i) {
  return `<div class="slot">
    <div class="slot-fig">${playerFigure(c, 'stand')}</div>
    <div class="slot-info"><span class="kick">Ranura ${i + 1} · ${c.lg && LEAGUES[c.lg] ? LEAGUES[c.lg].name : '3ª FEB'}</span>
     <b class="sname">${esc(c.name)}</b><small>#${esc(c.dorsal)} · ${esc(c.pos || 'Base')} · <span class="nw">${AG.ageOf(c)} años</span></small>
     <small>${c.sea ? `Temporada ${c.sea.n} · ` : ''}<span class="nw">${c.st.w}V–${c.st.gp - c.st.w}D</span></small>${c.live ? '<span class="livetag">Partido a medias</span>' : ''}</div>
    ${ratingPlate(K.ovr(c))}
    <div class="slot-acts"><button class="btn main" data-slot="${i}">${ico('play', 'fill')} Continuar</button><button class="btn ghost${app.delAsk === i ? ' danger' : ''}" data-del="${i}">${app.delAsk === i ? '¿Seguro? Toca otra vez' : 'Borrar'}</button></div></div>`;
}

export function showSlots() {
  store.load(); app.S = null;
  const f = app.newForm, hall = store.loadHall().length;
  modal(`<div class="title">${LOGO}
   ${f === false ? `<h2 class="sect">Partidas guardadas</h2>
   <div class="slots">${store.slots.map((c, i) => c ? slotCard(c, i)
    : `<button class="slot empty" data-new="${i}"><span class="plus">+</span><b>Nueva carrera</b><small>Ranura ${i + 1} · vacía</small></button>`).join('')}</div>` : ''}
   ${f !== false ? `<section class="panel newcar"><h2>Nueva carrera <small>Ranura ${f + 1}</small></h2>
     <div class="row"><div><label for="fN">Nombre</label><input id="fN" value="Sergi" maxlength="16"></div>
     <div class="dorsal"><label for="fD">Dorsal</label><input id="fD" type="number" min="0" max="99" value="7"></div></div>
     <label>Posición</label><div class="poscards five">${FEATURES.positions.map(p => `<button class="poscard" data-npos="${p}" aria-pressed="${p === app.newPos}">
       <span class="pc-fig" data-pos="${p}" style="--sz:${SIZE[p]}">${newFig(p)}</span><b>${p}</b><small>${esc(POS[p].tag)}</small></button>`).join('')}</div>
     ${posInfo(app.newPos, { picker: true, arch: app.newArch })}
     <label>Aspecto</label>
     ${quickLook()}
     <button class="btn main full big" data-go="create">Crear jugador</button>
     <button class="btn ghost wide full" data-go="slots">Cancelar</button></section>` : `${hall ? `<button class="btn ghost wide full" data-go="hall">${ico('trophy')} Salón de la fama · ${hall}</button>` : ''}<button class="btn ghost wide full" data-go="import">${ico('save')} Restaurar una copia de seguridad</button>
   <section class="howto"><h2 class="sect">Cómo funciona</h2>${steps(['<b>Crea tu jugador</b> del SESE: elige entre cinco posiciones, cada una con su forma de jugar.', '<b>Juega la temporada</b>: elige tus movimientos contra cada estrella rival y gana ★.', '<b>Asciende</b> de la 3ª FEB a la NBA mejorando tus atributos y tu árbol.'])}</section>`}
   ${store.canSave ? '' : '<p class="note">Tu navegador no permite guardar partidas aquí: puedes jugar, pero el progreso no se conservará.</p>'}
   </div>`);
}
/** Muñeco de la carrera nueva con el aspecto elegido. @param {string} p */
const newFig = p => playerFigure({ dorsal: 7, look: app.newLook }, p === 'Base' ? 'dribble' : 'stand');
/** Elección rápida del aspecto al crear la carrera: las mismas muestras y mosaicos que en Mi jugador → Aspecto. */
const quickLook = () => `<div class="lk-quick" id="lkQuick">
      <div class="lk-qrow"><span class="lk-ql">Piel</span>${swatchRow('nlook', 'skin', SKINS, app.newLook.skin, 'Tono de piel')}</div>
      <div class="lk-qrow"><span class="lk-ql">Pelo</span>${swatchRow('nlook', 'hairColor', HAIR_COLORS, app.newLook.hairColor, 'Color del pelo')}</div>
      ${hairTiles('nlook', app.newLook, 'lk-hair-q')}
      <p class="note tight">Barba, cinta, muñequeras y zapatillas de color, luego en Mi jugador → Aspecto.</p></div>`;
/** Cambia el aspecto de la carrera nueva sin repintar el formulario (para no perder el nombre). @param {string} spec */
export function pickNewLook(spec) {
  const i = spec.indexOf(':'), k = spec.slice(0, i), v = spec.slice(i + 1);
  if (k === 'skin' || k === 'hair' || k === 'hairColor') app.newLook[k] = v;
  const box = document.getElementById('lkQuick');
  if (box) { box.outerHTML = quickLook(); const b = /** @type {HTMLElement|null} */(document.querySelector(`#lkQuick [data-nlook="${spec}"]`)); if (b) b.focus({ preventScroll: true }); }
  document.querySelectorAll('#modal .pc-fig').forEach(e => { e.innerHTML = newFig(/** @type {HTMLElement} */(e).dataset.pos || 'Base'); });
}
/** Cambia la posición o el perfil de la carrera nueva sin repintar el formulario (v7).
 * @param {{pos?: import('../types').PosName, arch?: string}} o */
export function pickNewPos(o) {
  if (o.pos && o.pos !== app.newPos) { app.newPos = o.pos; app.newArch = 'eq'; }
  if (o.arch) app.newArch = o.arch;
  document.querySelectorAll('[data-npos]').forEach(x => x.setAttribute('aria-pressed', String(/** @type {HTMLElement} */(x).dataset.npos === app.newPos)));
  const box = document.getElementById('posInfo'); if (box) box.outerHTML = posInfo(app.newPos, { picker: true, arch: app.newArch });
}
/** Guía: abre una posición. @param {import('../types').PosName} p */
export function pickGuide(p) { app.gPos = p; app.tab = 'guia'; showHub(true); }
/** @param {number} i */
export function newSlot(i) {
  app.newForm = i; app.delAsk = -1; showSlots();
  // el formulario sale debajo de las ranuras: se sube a la vista
  const box = document.querySelector('#modal .newcar'); if (box) box.scrollIntoView({ block: 'start' });
  const f = $('fN'); if (f) f.focus({ preventScroll: true });
}
/** @param {number} i */
export function deleteSlot(i) {
  if (app.delAsk === i) { store.slots[i] = null; store.write(); app.delAsk = -1; if (app.cur === i) app.cur = -1; }
  else app.delAsk = i;
  showSlots();
}
/** @param {number} i */
export function openSlot(i) {
  const c = store.slots[i]; if (!c) return; app.cur = i; app.C = K.migrate(c); app.delAsk = -1; app.tab = 'inicio';
  if (!resumeMatch()) showHub(); // con un partido a medias, se vuelve directamente a la pista
}
export function createCareer() {
  if (app.newForm === false) return;
  const n = /** @type {HTMLInputElement} */($('fN')).value.trim() || 'Jugador';
  const dn = Math.max(0, Math.min(99, parseInt(/** @type {HTMLInputElement} */($('fD')).value) || 0));
  app.cur = app.newForm; app.C = K.newCareer(n, dn, app.newPos, app.newArch); app.newForm = false;
  LK.setLook(app.C, app.newLook);
  SE.newSeason(app.C); save(); app.tab = 'inicio'; showHub(true);
}

/* ---------- Ficha ---------- */
/** Secciones de la barra de abajo (v5). Opciones y Cómo se juega se abren desde el Inicio. */
const NAV = /** @type {[import('./state.js').Tab, Parameters<typeof ico>[0], string][]} */ ([['inicio', 'home', 'Inicio'], ['mapa', 'ball', 'Carrera'], ['jugador', 'player', 'Jugador'], ['arbol', 'tree', 'Árbol'], ['tienda', 'cart', 'Tienda'], ['liga', 'trophy', 'Liga']]);
/** Título de cada sección (arriba, como un rótulo de televisión). */
const TITLES = { inicio: '', mapa: 'Modo carrera', jugador: 'Mi jugador', arbol: 'Árbol', tienda: 'Tienda', liga: 'Liga', opciones: 'Opciones', ayuda: 'Cómo se juega', guia: 'Guía' };
/** Ficha (v5): Inicio con el menú principal, las secciones y la barra de abajo. */
export function showHub(fresh = false) {
  const C = career();
  if (!C.sea) { SE.newSeason(C); save(); }
  const s = SE.sea(C);
  if (s.phase === 'end') return showOffseason();
  app.S = null; app.plan = null;
  if (app.tab === 'arbol' && !TREE[C.pos]) app.tab = 'jugador';
  const tab = app.tab;
  const nav = NAV.filter(([k]) => (k !== 'tienda' || FEATURES.shop) && (k !== 'arbol' || TREE[C.pos]));
  if (app.tab === 'tienda' && !FEATURES.shop) app.tab = 'inicio';
  const body = tab === 'jugador' ? playerTab(C) : tab === 'arbol' ? treeTab(C) : tab === 'liga' ? leagueTab(C) : tab === 'tienda' ? shopTab(C)
    : tab === 'mapa' ? seasonTab(C) : tab === 'opciones' ? optionsTab() : tab === 'ayuda' ? helpTab() : tab === 'guia' ? guideTab(C.pos) : homeTab(C);
  const w = SH.wallet(C), canBuy = K.availableAtks(C).filter(a => K.buyable(C, a) && moveCost(a) <= w).length;
  // Opciones y Cómo se juega cuelgan del Inicio: en la barra se marca Inicio.
  const on = tab === 'opciones' || tab === 'ayuda' || tab === 'guia' ? 'inicio' : tab;
  const badge = /** @param {string} k */ k => k === 'jugador' && C.free ? `<span class="badge">+${C.free}</span>` : k === 'tienda' && w ? `<span class="badge">★${w}</span>` : k === 'arbol' && canBuy ? `<span class="badge">${canBuy}</span>` : '';
  const title = TITLES[tab] ? `<h1 class="tb-title">${TITLES[tab]}</h1>` : '<span class="tb-logo">Mi carrera <i>SC</i></span>';
  // Arriba a la derecha: media y ★ en todas las secciones, salvo Inicio y Mi jugador (ya las enseñan en grande): ahí, la liga y la temporada.
  const right = tab === 'inicio' || tab === 'jugador' ? `<span class="tb-chip">${LEAGUES[C.lg].name} · Temporada ${s.n}</span>`
    : `<span class="tb-me"><span class="tb-name">${esc(C.name)} · ${LEAGUES[C.lg].name}</span>${ratingPlate(K.ovr(C), 'Media', 'sm')}<span class="starchip">★ ${w}</span></span>`;
  modal(`<div class="hub">
   <header class="topbar">${title}${right}</header>
   <div class="tabbody t-${tab}">${body}</div>
   <nav class="bnav" aria-label="Secciones">${nav.map(([k, i, n]) => `<button data-tab="${k}" aria-current="${on === k ? 'page' : 'false'}"><span class="bico">${ico(i)}${badge(k)}</span>${n}</button>`).join('')}</nav>
   </div>`, { keepScroll: !fresh && (tab !== 'mapa' || app.keepMapScroll) });
  app.hubMsg = '';
  if (tab === 'mapa') afterRender();
}
/** Apartado de Mi jugador válido. @param {string|undefined} k @returns {import('./playerView.js').PlayerSub} */
const normPSub = k => k === 'stats' || k === 'palmares' || k === 'aspecto' ? k : 'ficha';
/** Cambia de sección. Jugador se abre en la Ficha, salvo que se pida otro apartado (psub). @param {import('./state.js').Tab} t @param {string} [psub] */
export function setTab(t, psub) {
  app.tab = t; app.mapSel = ''; app.treeSel = ''; if (t === 'jugador') app.pSub = normPSub(psub); showHub(true);
  // El árbol se abre arriba (facetas y ★ a la vista); si hay algo que desbloquear, se asoma sin taparlo la barra de abajo.
  if (t === 'arbol') { const n = document.querySelector('#modal .tn.sel'); if (n) n.scrollIntoView({ block: 'nearest' }); }
}
/** Apartado de Mi jugador (Ficha, Estadísticas, Palmarés o Aspecto). @param {string} k */
export function setPSub(k) { app.pSub = normPSub(k); showHub(true); }
/** v6 · Aspecto: cambia una cosa («skin:#hex», «hair:curly», «beard:on», «band:off»…) y guarda. @param {string} spec */
export function changeLook(spec) {
  const i = spec.indexOf(':'), k = spec.slice(0, i), v = spec.slice(i + 1);
  const val = v === 'on' ? true : v === 'off' ? false : v;
  app.hubMsg = LK.setLook(career(), { [k]: val });
  if (!app.hubMsg) save();
  showHub();
}
/** v6 · Aspecto: compra un detalle de la equipación con ★. @param {string} id */
export function buyLook(id) {
  const C = career(), msg = LK.buyDetail(C, id), d = LK.detailOf(id);
  const ok = /** @type {Record<string,string>} */ ({ band: '¡Cinta comprada! Ya la llevas puesta.', wrist: '¡Muñequeras compradas! Ya las llevas puestas.', sleeve: '¡Manga comprada! Ya la llevas puesta.', shoes: '¡Zapatillas de color! Elige el color aquí abajo.' });
  app.hubMsg = msg || ok[id] || (d ? d.name : '');
  if (!msg) save();
  showHub();
}
/** @param {string} key */
export function selectNode(key) { app.mapSel = key; app.keepMapScroll = true; showHub(); }
/** Abre la ficha de un movimiento del árbol. @param {string} key */
export function selectTreeNode(key) {
  app.treeSel = key; showHub();
  // en el móvil la ficha queda debajo del árbol: se trae a la vista
  const d = document.querySelector('#modal .tdet'); if (d) d.scrollIntoView({ block: 'nearest' });
}
/** @param {string} id */
export function buyBoost(id) { if (SH.buyBoost(career(), id)) save(); showHub(); }
/** @param {string} spec point | tm | coach | uses:ataque */
export function buyPerm(spec) {
  const [id, atk] = spec.split(':');
  if (SH.buyPerm(career(), /** @type {'point'|'uses'|'tm'|'coach'} */(id), atk)) { save(); if (id === 'point') app.hubMsg = 'Tienes un punto libre nuevo: repártelo en Mi jugador → Ficha.'; }
  showHub();
}
/** @param {string} id */
export function toggleBoost(id) {
  const i = app.boosts.indexOf(id);
  if (i >= 0) app.boosts.splice(i, 1); else if (app.boosts.length < SH.MAX_BOOSTS) app.boosts.push(id);
  app.keepMapScroll = true; showHub();
}

/** Liga: la clasificación (v5: el historial y las estadísticas están en Mi jugador). @param {Career} C */
function leagueTab(C) {
  const s = SE.sea(C), tb = SE.table(C), L = LEAGUES[C.lg];
  return `<div class="lgwrap"><div class="lghead"><span class="kick">Clasificación${s.phase !== 'reg' ? ' final' : ''} · Temporada ${s.n}</span><b>${L.name}</b></div>
   <table class="standings bc"><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>V–D</th><th>Pts</th><th>Dif</th></tr>
   ${tb.map((x, i) => `<tr class="${x.id === 'sese' ? 'me ' : ''}${i < 4 ? 'po' : ''}"><td><span class="rk">${i + 1}</span></td><td class="l"><span class="tm">${teamCrest(x.id)}<span>${esc(K.tName(x.id))}</span></span></td><td>${x.pj}</td><td>${x.v}–${x.d}</td><td><b>${x.pts}</b></td><td class="${x.pf - x.pc > 0 ? 'good' : x.pf - x.pc < 0 ? 'bad' : ''}">${x.pf - x.pc > 0 ? '+' : ''}${x.pf - x.pc}</td></tr>`).join('')}</table>
   <p class="note"><span class="pokey"></span> Playoff. Victoria 2 puntos, derrota 1. Los 4 primeros juegan el playoff (semifinales 1º–4º y 2º–3º, y final); el campeón asciende.</p>
   <button class="opt orow" data-tab="jugador" data-psub-go="stats"><span class="orow-ico">${ico('chart')}</span><span><b>Tu historial y tus estadísticas</b><small>En Mi jugador</small></span></button></div>`;
}

/** @param {import('../types').AttrKey} k */
export function addPoint(k) { const C = career(); if (K.spendPoint(C, k)) app.hubMsg = TREE[C.pos] ? '¡Movimiento nuevo disponible! Desbloquéalo con estrellas en el Árbol.' : '¡Movimiento nuevo disponible! Desbloquéalo con estrellas aquí abajo.'; save(); showHub(); }
/** Compra un movimiento con estrellas (en el Árbol; sin árbol, en Jugador). @param {string} id */
export function buyMoveAt(id) {
  const C = career(), msg = SH.buyMove(C, id);
  app.hubMsg = msg || '¡Movimiento desbloqueado! Ya lo puedes llevar al partido.';
  if (!msg) app.treeSel = id;
  save(); showHub();
}
/** @param {string} id */
export function equip(id) { app.hubMsg = K.toggleEquip(career(), id); save(); showHub(); }
/** Equipo y pista de tu próximo partido. */
export function nextOpponent() {
  const f = SE.fixture(career()); if (!f) return null;
  return { team: f.h === 'sese' ? f.a : f.h, home: f.h === 'sese' };
}

export function simulateMine() {
  if (liveOf(career())) return showHub(); // hay un partido a medias: se continúa, no se simula
  const C = career(), r = SE.simMine(C); save();
  app.moveFrom = r.rec.key; app.mapSel = ''; app.tab = 'mapa';
  modal(`<div class="scr"><div class="result ${r.win ? 'win' : 'loss'}"><span class="simtag">${ico('sim', 'fill')} Simulado</span><span class="kick">${esc(r.rec.title)}</span>
    <p class="bigstars">${starsTxt(r.rec.stars)}</p><h2>${r.win ? 'Victoria' : 'Derrota'}</h2>
    <div class="scoreline">${crest(SESE_KIT, 'SESE')}<b>${r.y}</b><span>–</span><b>${r.r}</b>${teamCrest(r.opp)}</div>
    <p class="sub">SESE vs ${esc(K.tName(r.opp))} · ${r.pts} puntos tuyos (estimados)</p></div>
   <div class="rgrid"><section class="panel">${jornadaHTML(r.rec)}</section><section class="panel">${progressHTML(C, r.pr, r.free)}</section></div><p class="note">Simular da menos experiencia que jugar.</p>
   <button class="btn main wide full big" data-go="hub">Continuar</button></div>`);
}
export function simulateRest() {
  const l = SE.simRest(career()); save();
  modal(`<div class="scr"><h1 class="scr-title">Resto de la temporada</h1><section class="panel"><table class="results">${l.slice(-6).map(resLine).join('')}</table></section><button class="btn main wide full big" data-go="hub">Ir a la pretemporada</button></div>`);
}

/* ---------- Pretemporada ---------- */
/** Panel del veterano (v8): qué baja este verano y qué atributos cuidas. @param {Career} C */
function agePanel(C) {
  if (!AG.declinesNext(C) || HF.mustRetire(C)) return '';
  const P = AG.agePreview(C), full = AG.cared(C).length >= AGE.careMax;
  const row = /** @param {typeof P[number]} p */ p => `<tr><td class="l">${ANAMES[p.k]}</td>
     <td class="${p.next < p.now ? 'bad' : p.cared ? 'good' : ''}">${p.next < p.now ? `${p.now} → <b>${p.next}</b>` : `<b>${p.now}</b> ${p.cared ? '' : 'no baja'}`}</td>
     <td>${p.cared || p.drops ? `<button class="btn ${p.cared ? 'main' : 'ghost'} carebtn" data-care="${p.k}" aria-pressed="${p.cared}" aria-label="Cuidar ${ANAMES[p.k]}" ${p.cared || (C.free >= AGE.care && !full) ? '' : 'disabled'}>${p.cared ? '✓ Cuidado' : `Cuidar · ${AGE.care}`}</button>` : ''}</td></tr>`;
  return `<section class="panel"><label>Cumples ${AG.ageOf(C) + 1} años</label>
   <p class="tight">${C.tops ? 'Un año más: tu techo vuelve a bajar.' : 'El cuerpo empieza a notarlo: desde ahora tu techo baja cada verano.'} Tus movimientos los conservas.</p>
   <table class="agetbl">${P.map(row).join('')}</table>
   <p class="note tight"><b>Cuidarse:</b> ${AGE.care} puntos libres evitan que un atributo baje este verano${AGE.careMax < 5 ? ` (máximo ${AGE.careMax} cada verano)` : ''}. Tienes <b class="hl">${C.free} punto${C.free === 1 ? '' : 's'} libre${C.free === 1 ? '' : 's'}</b>.</p>
   ${app.hubMsg && !app.retireErr ? `<p class="note hl" role="status">${esc(app.hubMsg)}</p>` : ''}</section>`;
}
/** Cuida un atributo este verano (o deja de cuidarlo). @param {import('../types').AttrKey} k */
export function care(k) {
  app.retireAsk = app.retireErr = false;
  app.hubMsg = AG.toggleCare(career(), k); save(); showOffseason(true); app.hubMsg = '';
  const b = /** @type {HTMLElement|null} */(document.querySelector(`[data-care="${k}"]`)); if (b) b.focus({ preventScroll: true });
}
/** @param {boolean} [keepScroll] */
export function showOffseason(keepScroll = false) {
  if (!keepScroll) app.retireAsk = app.retireErr = false;
  const C = career(), s = SE.sea(C), fresh = !s.off, o = SE.offseason(C);
  if (fresh) save();
  const up = LEAGUES[s.lg].next === o.nlg, move = o.move.replace(/^[^\p{L}¡¿]+/u, '').replace(HF.mustRetire(C) ? ' Puedes seguir defendiendo el título.' : '', ''); // sin el emoji del principio
  // Ascenso: rótulo grande con luces y confeti (solo CSS)
  const fin = s.po && s.po.fres, finTxt = fin ? `Final: ${esc(K.tName(fin.h))} ${fin.hp}–${fin.ap} ${esc(K.tName(fin.a))}` : '';
  const promo = up ? `<div class="promo"><i class="confetti"></i><span class="promo-ico">${ico('trophy')}</span><b>¡Ascenso!</b><span>El SESE sube a ${LEAGUES[o.nlg].name}</span></div>` : '';
  modal(`<div class="scr"><span class="kick">Fin de la temporada ${s.n} · ${LEAGUES[s.lg].name} · ${AG.ageOf(C)} años</span><h1 class="scr-title">Pretemporada</h1>${promo}
   <section class="panel offsum"><div class="bigrank"><b>${o.pos}º</b><small>SESE en la liga regular</small></div>
    <div><span class="kick">Campeón</span><span class="tm">${teamCrest(o.champ)}<b>${esc(K.tName(o.champ))}</b></span><p class="tight">${up ? finTxt || 'Campeones de la liga.' : esc(move)}</p></div></section>
   <section class="panel"><label>Premios</label><table><tr><td class="l">MVP</td><td>${esc(o.mvp.name)}</td></tr><tr><td class="l">Máximo anotador</td><td>${esc(o.top.name)} · ${o.top.ppg.toFixed(1).replace('.', ',')} puntos por partido</td></tr></table>
   ${!HF.mustRetire(C) && (o.mvp.id === 'sese' || o.top.id === 'sese') ? '<p class="note hl">Premio para ti: puntos libres extra (+2 MVP, +1 máximo anotador).</p>' : ''}</section>
   ${agePanel(C)}${lastPanel(C)}
   ${HF.mustRetire(C) ? '' : `<section class="panel"><label>Mercado de fichajes</label>${o.news.map(n => `<p class="tight news">${esc(n)}</p>`).join('')}</section>`}
   ${!C.branch && FEATURES.branches ? `<label>Elige tu rama (definitiva)</label><div class="pick">
     ${(POS[C.pos].br || []).map(([n, t]) => `<button class="opt" data-branch="${esc(n)}"><b>${esc(n)}</b><small>${esc(t)}</small></button>`).join('')}</div>`
    : futureButtons(C, s.n + 1)}</div>`, { keepScroll });
}
/** @param {string} b */
export function pickBranch(b) { K.chooseBranch(career(), b); save(); showOffseason(); }
/** Retirarse (dos toques): el cuadro entra en el Salón y la ranura queda libre. */
export function retire() {
  const C = career(); if (!HF.canRetire(C)) return;
  const again = () => { showOffseason(true); app.hubMsg = ''; const b = /** @type {HTMLElement|null} */(document.querySelector('[data-go="retire"]')); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); } };
  if (!app.retireAsk) { app.retireAsk = true; app.retireErr = false; return again(); }
  const e = HF.hallEntry(C), i = app.cur;
  if (!store.retire(i, e)) {
    app.retireAsk = false; app.retireErr = true; app.hubMsg = 'Tu navegador no ha podido guardar el Salón, así que no te has retirado y no se ha perdido nada. Haz una copia de seguridad y vuelve a intentarlo.';
    return again();
  }
  app.C = null; app.cur = -1; app.retireAsk = false; app.tab = 'inicio';
  modal(farewell(e, i));
}
export function showHall() { modal(hallPage(store.loadHall())); }
export function startNextSeason() { if (HF.mustRetire(career())) return; SE.nextSeason(career()); save(); showHub(); }

/* ---------- Copia de seguridad ---------- */
/** Página con barra de arriba y un icono grande (copia y restaurar). @param {string} title @param {Parameters<typeof ico>[0]} i @param {string} sub @param {string} body */
const toolPage = (title, i, sub, body) => `<div class="scr-page"><header class="topbar"><h1 class="tb-title">${title}</h1></header>
  <div class="scr"><div class="scr-art"><span>${ico(i)}</span><p class="sub">${sub}</p></div>${body}</div></div>`;
/** @param {string} [msg] */
export function showBackup(msg) {
  const C = career();
  modal(toolPage('Copia de seguridad', 'save', `${esc(C.name)} · ${LEAGUES[C.lg].name} · temporada ${C.sea ? C.sea.n : 1}`, `
   <p>Este código contiene toda tu carrera. Cópialo y guárdalo (en Notas, en un mensaje a ti mismo…). Con él puedes recuperarla si se borra el navegador o pasarla a otro dispositivo.</p>
   <textarea id="bkOut" class="code" readonly rows="5">${exportCode(C)}</textarea>
   ${msg ? `<p class="note hl">${esc(msg)}</p>` : ''}
   <div class="row mt10"><button class="btn main" data-go="bkcopy">${ico('save')} Copiar código</button><button class="btn ghost" data-go="hub">Volver</button></div>
   <section class="panel"><label>Cómo recuperarla</label>${steps(['Copia el código y guárdalo fuera del juego (Notas, un mensaje a ti mismo).', 'En el otro móvil o navegador, abre el juego y toca «Restaurar una copia de seguridad».', 'Pega el código y elige la ranura: la carrera vuelve tal como estaba.'])}</section>
   <p class="note">Haz una copia nueva de vez en cuando: el código guarda la carrera tal como está ahora.</p>`));
}
export function copyBackup() {
  const t = /** @type {HTMLTextAreaElement} */($('bkOut')), fail = 'No se pudo copiar automáticamente: mantén pulsado el código y cópialo a mano.';
  try { navigator.clipboard.writeText(t.value).then(() => showBackup('Código copiado. Guárdalo en un lugar seguro.'), () => showBackup(fail)); }
  catch { showBackup(fail); }
}
/** @param {string} [msg] @param {string} [code] */
export function showImport(msg, code) {
  app.bkAsk = -1;
  const c = code ? parseCode(code) : null;
  modal(toolPage('Restaurar carrera', 'swap', 'Pega el código de tu copia de seguridad (empieza por MCSC1:).', `
   <textarea id="bkIn" class="code" rows="5" placeholder="MCSC1:...">${esc(code || '')}</textarea>
   <button class="btn main wide full" data-go="bkcheck">Comprobar código</button>
   ${msg ? `<p class="note bad">${esc(msg)}</p>` : ''}
   ${c ? `<div class="opt mt10 okb"><b>${esc(c.name)} · #${esc(c.dorsal)} · ${esc(c.pos || 'Base')}</b><small>${c.lg && LEAGUES[c.lg] ? LEAGUES[c.lg].name : '3ª FEB'} · ${record(c)}</small>
     <label>¿En qué ranura la guardo?</label><div class="pick">${store.slots.map((x, i) => `<button class="opt" data-bkslot="${i}"><b>Ranura ${i + 1}</b><small>${x ? 'Ocupada por ' + esc(x.name) + ' (se sustituirá)' : 'Vacía'}</small></button>`).join('')}</div></div>` : ''}
   ${c ? '' : `<section class="panel"><label>Cómo se hace</label>${steps(['Busca el código que guardaste (empieza por MCSC1:).', 'Pégalo arriba y toca «Comprobar código».', 'Elige en qué ranura guardarla y sigue jugando.'])}</section>`}
   <button class="btn ghost wide full" data-go="slots">Cancelar</button>`));
}
export function checkImport() {
  const v = /** @type {HTMLTextAreaElement} */($('bkIn')).value;
  showImport(parseCode(v) ? '' : 'Código no válido. Comprueba que lo has copiado entero (empieza por MCSC1:).', v);
}
/** @param {number} i @param {HTMLElement} btn */
export function importTo(i, btn) {
  const c = parseCode(/** @type {HTMLTextAreaElement} */($('bkIn')).value); if (!c) return;
  const old = store.slots[i];
  if (old && app.bkAsk !== i) {
    app.bkAsk = i; btn.innerHTML = `<b>¿Seguro? Toca otra vez</b><small>Se borrará ${esc(old.name)}</small>`; btn.classList.add('warn'); return;
  }
  app.bkAsk = -1; app.cur = i; app.C = K.migrate(c); save(); showHub();
}
