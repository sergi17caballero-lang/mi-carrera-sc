// @ts-check
// Pantallas fuera del partido: carreras, ficha (hub), pretemporada y copia de seguridad.
import { POS, ANAMES, ATTR_KEYS } from '../data/positions.js';
import { LEAGUES } from '../data/teams.js';
import * as K from '../core/career.js';
import * as SE from '../core/season.js';
import { exportCode, parseCode } from '../core/backup.js';
import { usesFor } from '../core/shop.js';
import { moveCost } from '../data/moves.js';
import * as SH from '../core/shop.js';
import { shopTab } from './shopView.js';
import { store } from '../storage.js';
import { $, esc, modal } from './dom.js';
import { progressHTML, jornadaHTML, resLine, moveCard, treeLink } from './parts.js';
import { treeTab } from './treeView.js';
import { homeTab, optionsTab, helpTab } from './homeView.js';
import { TREE } from '../data/tree.js';
import { seasonTab, afterRender, starsTxt } from './seasonMap.js';
import { app, career } from './state.js';
import { liveOf } from '../core/live.js';
import { FEATURES } from '../data/features.js';
import { resumeMatch } from './matchView.js';

/** @typedef {import('../types').Career} Career */

const save = () => store.put(app.cur, career());
/** @param {Career} c */
const record = c => `${c.st.gp} partido${c.st.gp === 1 ? '' : 's'} · ${c.st.w}V–${c.st.gp - c.st.w}D`;

/* ---------- Carreras ---------- */
export function showSlots() {
  store.load(); app.S = null;
  modal(`<h1>Mi carrera SC</h1><p class="sub">Jugador del SESE en 3ª FEB. Elige una carrera.</p>
   <div class="pick">${store.slots.map((c, i) => c ? `<div class="opt"><b>${esc(c.name)} · #${esc(c.dorsal)}</b><small>${esc(c.pos || 'Base')} · ${c.lg ? LEAGUES[c.lg].name + ' · ' : ''}${c.sea ? 'Temporada ' + c.sea.n + ' · ' : ''}${record(c)}${c.live ? ' · <b>partido a medias</b>' : ''}</small>
     <div class="row mt8"><button class="btn main" data-slot="${i}">Continuar</button><button class="btn" data-del="${i}">${app.delAsk === i ? '¿Seguro? Toca otra vez' : 'Borrar'}</button></div></div>`
    : `<button class="opt" data-new="${i}"><b>Ranura ${i + 1} · vacía</b><small>Empezar una carrera nueva</small></button>`).join('')}</div>
   ${app.newForm !== false ? `<div class="opt mt10"><b>Nueva carrera · ranura ${app.newForm + 1}</b><div class="row"><div><label for="fN">Nombre</label><input id="fN" value="Sergi" maxlength="16"></div>
     <div style="flex:.5"><label for="fD">Dorsal</label><input id="fD" type="number" min="0" max="99" value="7"></div></div>
     <label>Posición</label><div class="pick">${FEATURES.positions.map(p => `<button class="opt" data-npos="${p}" aria-pressed="${p === app.newPos}"><b>${p}</b><small>${POS[p].mech}</small></button>`).join('')}</div>
     <button class="btn main full" data-go="create">Crear jugador</button></div>` : ''}
   <button class="btn wide full" data-go="import">Restaurar desde una copia de seguridad</button>
   ${store.canSave ? '' : '<p class="note">Tu navegador no permite guardar partidas aquí: puedes jugar, pero el progreso no se conservará.</p>'}`);
}
/** @param {number} i */
export function newSlot(i) { app.newForm = i; app.delAsk = -1; showSlots(); const f = $('fN'); if (f) f.focus(); }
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
  app.cur = app.newForm; app.C = K.newCareer(n, dn, app.newPos); app.newForm = false;
  SE.newSeason(app.C); save(); app.tab = 'inicio'; showHub(true);
}

/* ---------- Ficha ---------- */
/** Secciones de la barra de abajo (v5). Opciones y Cómo se juega se abren desde el Inicio. */
const NAV = /** @type {[import('./state.js').Tab, string, string][]} */ ([['inicio', '🏠', 'Inicio'], ['mapa', '🏀', 'Carrera'], ['jugador', '👤', 'Jugador'], ['arbol', '🌳', 'Árbol'], ['tienda', '🛒', 'Tienda'], ['liga', '🏆', 'Liga']]);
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
    : tab === 'mapa' ? seasonTab(C) : tab === 'opciones' ? optionsTab() : tab === 'ayuda' ? helpTab() : homeTab(C);
  const w = SH.wallet(C), canBuy = K.availableAtks(C).filter(a => K.buyable(C, a) && moveCost(a) <= w).length;
  // Opciones y Cómo se juega cuelgan del Inicio: en la barra se marca Inicio.
  const on = tab === 'opciones' || tab === 'ayuda' ? 'inicio' : tab;
  const badge = /** @param {string} k */ k => k === 'jugador' && C.free ? `<span class="badge">+${C.free}</span>` : k === 'tienda' && w ? `<span class="badge">★${w}</span>` : k === 'arbol' && canBuy ? `<span class="badge">${canBuy}</span>` : '';
  modal(`<div class="hub">
   ${tab === 'inicio' ? '' : `<p class="sub hubhead">${esc(C.name)} · #${esc(C.dorsal)} · ${C.pos} · ${LEAGUES[C.lg].name}</p>`}
   <div class="tabbody t-${tab}">${body}</div>
   <nav class="bnav" aria-label="Secciones">${nav.map(([k, ico, n]) => `<button data-tab="${k}" aria-current="${on === k ? 'page' : 'false'}"><span class="bico">${ico}${badge(k)}</span>${n}</button>`).join('')}</nav>
   </div>`, { keepScroll: !fresh && (tab !== 'mapa' || app.keepMapScroll) });
  app.hubMsg = '';
  if (tab === 'mapa') afterRender();
}
/** @param {import('./state.js').Tab} t */
export function setTab(t) {
  app.tab = t; app.mapSel = ''; app.treeSel = ''; showHub(true);
  // El árbol va de la 3ª FEB (abajo) a la NBA (arriba): se abre centrado en lo que puedes desbloquear o, si no, en tu liga.
  if (t === 'arbol') { const n = document.querySelector('#modal .tn.sel') || [...document.querySelectorAll('#modal .tn')].pop(); if (n) n.scrollIntoView({ block: 'center' }); }
}
/** @param {string} key */
export function selectNode(key) { app.mapSel = key; app.keepMapScroll = true; showHub(); }
/** Abre la ficha de un movimiento del árbol. @param {string} key */
export function selectTreeNode(key) { app.treeSel = key; showHub(); }
/** @param {string} id */
export function buyBoost(id) { if (SH.buyBoost(career(), id)) save(); showHub(); }
/** @param {string} spec point | tm | coach | uses:ataque */
export function buyPerm(spec) {
  const [id, atk] = spec.split(':');
  if (SH.buyPerm(career(), /** @type {'point'|'uses'|'tm'|'coach'} */(id), atk)) { save(); if (id === 'point') app.hubMsg = 'Tienes un punto libre nuevo: repártelo en Jugador.'; }
  showHub();
}
/** @param {string} id */
export function toggleBoost(id) {
  const i = app.boosts.indexOf(id);
  if (i >= 0) app.boosts.splice(i, 1); else if (app.boosts.length < SH.MAX_BOOSTS) app.boosts.push(id);
  app.keepMapScroll = true; showHub();
}

/** @param {Career} C */
function playerTab(C) {
  const cap = K.capOf(C), L = LEAGUES[C.lg];
  return `<label>Atributos${C.free ? ` · <span class="hl">${C.free} punto${C.free > 1 ? 's' : ''} libre${C.free > 1 ? 's' : ''}</span>` : ''}</label>
   ${ATTR_KEYS.map(k => `<div class="xp up"><span>${ANAMES[k]}</span><div class="bar"><i style="width:${C.attr[k] / 99 * 100}%"></i></div><b>${C.attr[k]}</b>
     <button class="btn center" data-up="${k}" ${C.free && C.attr[k] < cap ? '' : 'disabled'} aria-label="Subir ${ANAMES[k]}">+</button></div>`).join('')}
   <p class="note">Suben con el uso en los partidos (10 de experiencia = +1) y con los puntos libres de las victorias. Techo en ${L.name}: ${cap}.</p>
   <label>Movimientos · equipados ${C.eq.length}/4${TREE[C.pos] ? '' : ` · <span class="gold">★ ${SH.wallet(C)} para desbloquear</span>`}</label>
   <div class="pick atkgrid">${K.availableAtks(C).map(a => moveCard(C, a, 'eq', `${esc(a.desc || '')} ${a.pts} pts · ${usesFor(C, a.id)} usos.`)).join('')}</div>
   ${treeLink(C)}
   <p class="note">${TREE[C.pos] ? 'Toca un movimiento para llevarlo o no al partido. Los nuevos se desbloquean en el Árbol con las estrellas que ganas.' : 'Al llegar al nivel que pide un movimiento, se desbloquea con las estrellas que ganas en los partidos.'}</p>
   ${app.hubMsg ? `<p class="note hl">${esc(app.hubMsg)}</p>` : ''}
   <p class="note">El tiro básico va siempre incluido.${C.branch || !FEATURES.branches ? '' : ` Al final de esta temporada eliges rama (${POS[C.pos].br.map(b => b[0]).join(' o ')}) y pierdes los ataques de la otra.`}</p>`;
}

/** @param {Career} C */
function leagueTab(C) {
  const s = SE.sea(C), tb = SE.table(C), L = LEAGUES[C.lg], t = C.st;
  const pg = /** @param {number} x */ x => t.gp ? (x / t.gp).toFixed(1) : '—', pc = /** @param {number} a @param {number} b */ (a, b) => b ? Math.round(a / b * 100) + ' %' : '—';
  return `<div class="cols"><div>
   <label>Clasificación · ${L.name}${s.phase !== 'reg' ? ' (final)' : ''}</label>
   <table><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>V–D</th><th>Pts</th><th>Dif</th></tr>
   ${tb.map((x, i) => `<tr${x.id === 'sese' ? ' class="me"' : ''}><td>${i + 1}</td><td class="l">${esc(K.tName(x.id))}</td><td>${x.pj}</td><td>${x.v}–${x.d}</td><td>${x.pts}</td><td>${x.pf - x.pc > 0 ? '+' : ''}${x.pf - x.pc}</td></tr>`).join('')}</table>
   <p class="note">Victoria 2 puntos, derrota 1. Los 4 primeros juegan el playoff (semifinales 1º–4º y 2º–3º, y final); el campeón asciende.</p>
   </div><div>
   ${C.hist.length ? `<label>Historial</label><table>${C.hist.map(h => `<tr><td>T${h.n} · ${esc(h.lg)}</td><td>${h.pos}º · ${h.ppg} ppp${h.stars !== undefined ? ` · ★ ${h.stars}` : ''}</td></tr>`).join('')}</table>` : ''}
   <label>Estadísticas de carrera</label>
   <table><tr><td>Partidos</td><td>${record(C)}</td></tr>
   <tr><td>Puntos · Asistencias · Rebotes (por partido)</td><td>${pg(t.pts)} · ${pg(t.ast)} · ${pg(t.reb)}</td></tr>
   <tr><td>Pérdidas por partido</td><td>${pg(t.to)}</td></tr>
   <tr><td>T2 · T3 · TL</td><td>${pc(t.m2, t.a2)} · ${pc(t.m3, t.a3)} · ${pc(t.ftm, t.fta)}</td></tr></table>
   </div></div>`;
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
  modal(`<p class="bigstars">${starsTxt(r.rec.stars)}</p><h2>${r.win ? 'Victoria' : 'Derrota'} ${r.y}–${r.r} (simulado)</h2><p class="sub">SESE vs ${esc(K.tName(r.opp))} · ${esc(r.rec.title)} · ${r.pts} puntos tuyos (estimados)</p>
   ${jornadaHTML(r.rec)}${progressHTML(C, r.pr, r.free)}<p class="note">Simular da menos experiencia que jugar.</p>
   <button class="btn main wide full" data-go="hub">Continuar</button>`);
}
export function simulateRest() {
  const l = SE.simRest(career()); save();
  modal(`<h2>Resto de la temporada</h2><table>${l.slice(-6).map(resLine).join('')}</table><button class="btn main wide full" data-go="hub">Ir a la pretemporada</button>`);
}

/* ---------- Pretemporada ---------- */
export function showOffseason() {
  const C = career(), s = SE.sea(C), fresh = !s.off, o = SE.offseason(C);
  if (fresh) save();
  modal(`<h2>Pretemporada</h2><p class="sub">Fin de la temporada ${s.n} · ${LEAGUES[s.lg].name}</p>
   <p><b>SESE: ${o.pos}º</b> en la liga regular · Campeón: <b>${esc(K.tName(o.champ))}</b></p><p>${esc(o.move)}</p>
   <label>Premios</label><table><tr><td>MVP</td><td>${esc(o.mvp.name)}</td></tr><tr><td>Máximo anotador</td><td>${esc(o.top.name)} · ${o.top.ppg.toFixed(1)} ppp</td></tr></table>
   ${o.mvp.id === 'sese' || o.top.id === 'sese' ? '<p class="note">Premio para ti: puntos libres extra (+2 MVP, +1 máximo anotador).</p>' : ''}
   <label>Mercado de fichajes</label>${o.news.map(n => `<p class="tight">${esc(n)}</p>`).join('')}
   ${!C.branch && FEATURES.branches ? `<label>Elige tu rama (definitiva)</label><div class="pick">
     ${POS[C.pos].br.map(([n, t]) => `<button class="opt" data-branch="${esc(n)}"><b>${esc(n)}</b><small>${esc(t)}</small></button>`).join('')}</div>`
    : `<button class="btn main wide full" data-go="nextsea">Empezar temporada ${s.n + 1}</button>`}`);
}
/** @param {string} b */
export function pickBranch(b) { K.chooseBranch(career(), b); save(); showOffseason(); }
export function startNextSeason() { SE.nextSeason(career()); save(); showHub(); }

/* ---------- Copia de seguridad ---------- */
/** @param {string} [msg] */
export function showBackup(msg) {
  const C = career();
  modal(`<h2>Copia de seguridad</h2>
   <p class="sub">${esc(C.name)} · ${LEAGUES[C.lg].name} · temporada ${C.sea ? C.sea.n : 1}</p>
   <p>Este código contiene toda tu carrera. Cópialo y guárdalo (en Notas, en un mensaje a ti mismo…). Con él puedes recuperarla si se borra el navegador o pasarla a otro dispositivo.</p>
   <textarea id="bkOut" class="code" readonly rows="5">${exportCode(C)}</textarea>
   ${msg ? `<p class="note hl">${esc(msg)}</p>` : ''}
   <div class="row mt10"><button class="btn main" data-go="bkcopy">Copiar código</button><button class="btn center" data-go="hub">Volver</button></div>
   <p class="note">Haz una copia nueva de vez en cuando: el código guarda la carrera tal como está ahora.</p>`);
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
  modal(`<h2>Restaurar carrera</h2>
   <p class="sub">Pega el código de tu copia de seguridad.</p>
   <textarea id="bkIn" class="code" rows="5" placeholder="MCSC1:...">${esc(code || '')}</textarea>
   <button class="btn main wide full" data-go="bkcheck">Comprobar código</button>
   ${msg ? `<p class="note bad">${esc(msg)}</p>` : ''}
   ${c ? `<div class="opt mt10 okb"><b>${esc(c.name)} · #${esc(c.dorsal)} · ${esc(c.pos || 'Base')}</b><small>${c.lg && LEAGUES[c.lg] ? LEAGUES[c.lg].name : '3ª FEB'} · ${record(c)}</small>
     <label>¿En qué ranura la guardo?</label><div class="pick">${store.slots.map((x, i) => `<button class="opt" data-bkslot="${i}"><b>Ranura ${i + 1}</b><small>${x ? 'Ocupada por ' + esc(x.name) + ' (se sustituirá)' : 'Vacía'}</small></button>`).join('')}</div></div>` : ''}
   <button class="btn wide full" data-go="slots">Cancelar</button>`);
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
