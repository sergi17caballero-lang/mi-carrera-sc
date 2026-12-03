// @ts-check
// Pantalla de partido (v6, estilo retransmisión): marcador, rótulos de contexto, narración, cartas de acción,
// las ventanas del partido (previa, salto inicial, lectura, tiempo muerto y final) y el ritmo de las jugadas.
import { PLANS, PLAN_TXT } from '../data/positions.js';
import { findAtk } from '../data/attacks.js';
import { sizeD } from '../core/career.js';
import * as K from '../core/career.js';
import { MASTERY } from '../data/moves.js';
import * as M from '../core/match.js';
import { $, esc, modal, closeModal, isModalOpen } from './dom.js';
import { buildScene, playFx, drawPlayer, rivalKit, rivalLook, ballSVG, abbr, SESE_KIT } from './scene.js';
import { progressHTML, jornadaHTML, moveCard, masteryTxt, treeLink, crest } from './parts.js';
import { app, career, match } from './state.js';
import { starsTxt } from './seasonMap.js';
import { BOOSTS, wallet, usesFor } from '../core/shop.js';
import { store } from '../storage.js';
import { keep, liveOf, thaw, settle } from '../core/live.js';
import { FEATURES } from '../data/features.js';

/** @typedef {import('../types').Plan} Plan */
/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Attack} Attack */
/** @typedef {import('../types').Team} Team */

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Pausas entre jugadas (ms): tu jugada → turno rival → fin de cuarto. Con animaciones, un poco más para que se vean. */
const PAUSE = { rival: 1250, quarter: 1250 };
const pause = /** @param {'rival'|'quarter'} k */ k => reducedMotion() ? 950 : PAUSE[k];

/** Guarda el partido tal como está (para poder dejarlo a medias). @param {import('../types').Match} S */
function persist(S) { const C = career(); keep(S, C); store.put(app.cur, C); }

/** Ventaja (verde) y debilidad (roja) de un movimiento contra una estrella, como etiquetas.
 * @param {Career} C @param {import('../types').Star} star @param {Attack} a */
function traitChips(C, star, a) {
  return M.traitParts(C, star, a).map(x => `<b class="tg ${x.v > 0 ? 'good' : 'bad'}">${x.v > 0 ? '+' : '−'}${Math.abs(x.v)} % ${esc(x.t)}</b>`).join('');
}
/** Texto del tamaño de la estrella respecto a ti. @param {Career} C @param {import('../types').PosName} sp */
const sizeTxt = (C, sp) => { const d = sizeD(C, sp); return d > 0 ? 'más grande que tú' : d < 0 ? 'más pequeño que tú' : 'de tu tamaño'; };
/** Color de un % de acierto: alto, medio o bajo. @param {number} p */
const tone = p => p >= 55 ? 'hi' : p >= 40 ? 'mid' : 'lo';
/** Anillo con el % de acierto. @param {number} p */
const ring = p => `<span class="ring ${tone(p)}" style="--p:${Math.max(0, Math.min(100, p))}"><b>${p}<small>%</small></b></span>`;
/** Puntitos de usos (llenos los que quedan). @param {number} left @param {number} max */
const pips = (left, max) => max > 12 ? '' : `<span class="pips" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i${i < left ? ' class="on"' : ''}></i>`).join('')}</span>`;

/** Nombre del cuarto para la pantalla («1.er cuarto», «Prórroga»). @param {number} q */
export const quarterLabel = q => q <= 4 ? `${q}.${q === 1 || q === 3 ? 'er' : 'º'} cuarto` : 'Prórroga' + (q > 5 ? ' ' + (q - 4) : '');
/** El consejo del equipo sin repetir «Nombre:» delante. @param {Team} T */
const tipBody = T => { let t = T.tip.startsWith(T.star.name + ':') ? T.tip.slice(T.star.name.length + 1).trim() : T.tip;
  const pos = T.star.pos.toLowerCase(); if (t.toLowerCase().startsWith(pos + ',')) t = t.slice(pos.length + 1).trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
/** Dibujo del salto inicial: círculo central, balón arriba y dos manos que saltan. */
const TIPOFF = `<svg class="to-svg" viewBox="0 0 120 80" aria-hidden="true"><ellipse cx="60" cy="66" rx="52" ry="11" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><ellipse cx="60" cy="66" rx="16" ry="4" fill="#ff6a1a" opacity=".5"/>
  <path d="M38,62L49,30M82,62L71,30" stroke="#0006" stroke-width="7" stroke-linecap="round"/><path d="M38,62L49,30" stroke="var(--yc)" stroke-width="5" stroke-linecap="round"/><path d="M82,62L71,30" stroke="var(--rc)" stroke-width="5" stroke-linecap="round"/>
  <circle cx="49" cy="28" r="3.6" fill="#e0ac85"/><circle cx="71" cy="28" r="3.6" fill="#a86f48"/>${ballSVG(60, 15, 9)}
  <path d="M44,12l-6,-3M76,12l6,-3M60,1v-4" stroke="#ffb020" stroke-width="2" stroke-linecap="round"/></svg>`;

/** Mini pizarra de cada defensa (puntos = tus jugadores). @param {Plan} k */
function defIcon(k, col = '#2f6bff') {
  const P = { ind: [[8, 12], [20, 9], [32, 12], [13, 21], [27, 21]], zona: [[14, 10], [26, 10], [8, 21], [20, 23], [32, 21]], pres: [[6, 6], [16, 5], [26, 5], [35, 7], [20, 14]] }[k];
  const extra = k === 'zona' ? '<path d="M5,21Q20,28 35,21" stroke="currentColor" stroke-width="5" opacity=".18" fill="none" stroke-linecap="round"/>'
    : k === 'pres' ? '<path d="M3,2H37" stroke="#ff4d5e" stroke-width="1.2" stroke-dasharray="2 2"/>' : P.map(([x, y]) => `<path d="M${x + 3},${y - 4}l2,-2m0,2l-2,-2" stroke="#ff4d5e" stroke-width="1"/>`).join('');
  return `<svg class="dico" viewBox="0 0 40 30" aria-hidden="true"><path d="M2,29V2H38V29" stroke="currentColor" stroke-opacity=".35" fill="none"/><path d="M12,29A8,8 0 0 1 28,29" stroke="currentColor" stroke-opacity=".35" fill="none"/>${extra}${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${col}" stroke="#fff" stroke-width=".8"/>`).join('')}</svg>`;
}
/** Selector de defensa como cartas (data-plan, data-plan2 o data-qplan). La actual, si la hay, se marca.
 * @param {string} attr @param {Plan} [now] */
const defPick = (attr, now) => `<div class="dpick">${/** @type {Plan[]} */(['ind', 'zona', 'pres']).map(k =>
  `<button class="mopt${k === now ? ' now' : ''}" data-${attr}="${k}">${defIcon(k)}<span><b>${PLANS[k]}${k === now ? ' · la de ahora' : ''}</b><small>${PLAN_TXT[k]}</small></span></button>`).join('')}</div>`;
/** Etiqueta del ataque rival (v9), como la ves en la previa. @param {Team} T */
const tagHTML = T => `Su equipo <b>${esc(M.TAG_TXT[M.rivalTag(T)])}</b>`;

/** Cabecera de rótulo de televisión. @param {string} kick @param {string} title */
const head = (kick, title) => `<div class="mx-head"><span class="kick">${kick}</span><h2>${title}</h2></div>`;

/** Barra de un dato de la estrella frente a la media de la liga. @param {string} name @param {number} v @param {number} mean */
function statBar(name, v, mean) {
  const d = v - mean, txt = d >= 3 ? 'más que la media' : d <= -3 ? 'menos que la media' : 'en la media';
  return `<div class="sbar2"><span class="sl">${name}</span><span class="sv">${v}</span>
    <span class="track"><i style="width:${v}%"></i><em style="left:${mean}%" title="Media de la liga"></em></span>
    <span class="sm ${d >= 3 ? 'up' : d <= -3 ? 'dn' : ''}">${txt} (${mean})</span></div>`;
}

/** Cara a cara: tú contra la estrella rival. @param {Career} C @param {Team} T */
function faceOff(C, T) {
  const kit = rivalKit(T), rc = kit[0] === '#f4f1ea' ? T.col[0] : kit[0], st = T.star;
  const fig = /** @param {string} svg */ svg => `<svg class="fo-fig" viewBox="-46 -108 92 114" aria-hidden="true">${svg}</svg>`;
  return `<div class="fo" style="--yc:${SESE_KIT[0]};--rc:${rc}">
    <div class="fo-side y">${fig(drawPlayer({ kit: SESE_KIT, num: C.dorsal, look: /** @type {any} */(C).look, ball: true, pose: 'dribble' }))}
      <span class="fo-tag"><b>${esc(C.name)}</b><small>#${esc(C.dorsal)} · ${esc(C.pos)} · SESE</small></span></div>
    <div class="fo-vs">VS</div>
    <div class="fo-side r">${fig(drawPlayer({ kit, num: T.sn, look: rivalLook(T), pose: 'defend' }))}
      <span class="fo-tag"><b>${esc(st.name)}</b><small>${T.sn !== '' ? '#' + esc(T.sn) + ' · ' : ''}${esc(st.pos)} · ${esc(T.short || T.name)}</small></span></div>
  </div>`;
}

/** Carta de un movimiento en el plan (tuyo: se marca con data-pk). Los que no son tuyos, como siempre (parts.js).
 * @param {Career} C @param {Attack} a @param {import('../types').Star} st */
function planCard(C, a, st) {
  const chips = traitChips(C, st, a) || '<span class="tg">sin ventaja ni debilidad contra él</span>';
  if (!K.unlocked(C, a)) return moveCard(C, a, 'pk', chips);
  const on = C.eq.includes(a.id);
  return `<button class="acard pc" data-pk="${a.id}" aria-pressed="${on}">
    <span class="chk" aria-hidden="true">${on ? '✓' : ''}</span>
    <span class="ac-main"><b class="ac-name">${esc(a.name)}</b>
      <span class="ac-meta"><i class="ptsb p${a.pts}">${a.pts} PTS</i><span>${usesFor(C, a.id)} usos</span>${a.br && FEATURES.branches ? `<span>${esc(a.br)}</span>` : ''}</span></span>
    <span class="ac-chips">${chips}</span>
    <span class="ac-foot">${masteryTxt(C, a)}</span></button>`;
}

/** Plan de partido («previa» de televisión): la estrella rival cara a cara y eliges los 4 movimientos que llevas.
 * @param {string} teamId @param {boolean} home */
export function showPlan(teamId, home) {
  const C = career(), T = K.teamEff(C, teamId), st = T.star;
  app.plan = { team: teamId, home };
  const pl = T.plan, often = /** @type {Plan[]} */(['ind', 'zona', 'pres']).filter(k => pl[k] >= .3).map(k => PLANS[k].toLowerCase()).join(' o ');
  const moves = K.availableAtks(C);
  modal(`<div class="mx previa">
   ${head(`Previa · ${home ? 'En casa' : 'Fuera'}`, `SESE <i>vs</i> ${esc(T.name)}`)}
   ${faceOff(C, T)}
   <div class="pv-stats">
     <p class="pv-who"><b>${esc(st.name)}</b> · ${esc(sizeTxt(C, st.pos))}. ${esc(tipBody(T))}</p>
     ${statBar('Físico', Math.round(st.fis ?? 50), Math.round(K.starMean(C, 'fis')))}
     ${statBar('Defensa', Math.round(st.def), Math.round(K.starMean(C, 'def')))}
     <p class="pv-who">${tagHTML(T)}. Elige bien tu defensa: si no frenas lo que mejor les funciona, sus minutos os harán daño.</p>
     <p class="pv-tip">Su equipo suele defender <b>${esc(often || 'individual')}</b>.</p>
   </div>
   <div class="mx-lbl"><b>Tu plan · elige 4 movimientos</b><span>llevas ${C.eq.length}/4 · <span class="gold">★ ${wallet(C)}</span></span></div>
   <div class="mgrid">${moves.map(a => planCard(C, a, st)).join('')}</div>
   ${treeLink(C)}
   ${app.hubMsg ? `<p class="mx-note hl">${esc(app.hubMsg)}</p>` : '<p class="mx-note">El tiro básico va siempre. <b class="good">Verde</b>: te favorece contra este rival. <b class="bad">Rojo</b>: te perjudica. «Mucho Físico» o «mucha Defensa» es más que la media de las estrellas de tu liga.</p>'}
   <div class="mx-row pin"><button class="gbtn main" data-go="kick">Empezar partido</button><button class="gbtn" data-go="hub">← Volver</button></div>
  </div>`, { keepScroll: !!app.plan && document.querySelector('#modal .previa') !== null });
  app.hubMsg = '';
}
/** Marca o desmarca un movimiento en el plan. @param {string} id */
export function planToggle(id) {
  const C = career(); app.hubMsg = K.toggleEquip(C, id); store.put(app.cur, C);
  if (app.plan) showPlan(app.plan.team, app.plan.home);
}
/** Empieza el partido con el plan elegido. */
export function kickOff() {
  const p = app.plan; if (!p) return;
  app.plan = null; closeModal(); startMatch(p.team, p.home, app.boosts); app.boosts = [];
}

/** Empieza un partido contra teamId, con las mejoras elegidas. @param {string} teamId @param {boolean} home @param {string[]} [boosts] */
export function startMatch(teamId, home, boosts = []) {
  const C = career(), S = app.S = M.newMatch(C, teamId, home, boosts), T = S.T;
  buildScene(S, C);
  const { n } = M.startQuarter(S, C);
  persist(S); // desde aquí el partido existe: cerrar la pestaña no lo borra (ni devuelve las mejoras)
  const ctx = { ind: 'El rival defiende <b>individual</b>.', zona: 'El rival defiende en <b>zona</b>: tus triples valen más, penetrar cuesta más.', pres: 'El rival hace <b>presión a toda pista</b>: más riesgo de pérdida; el pase es clave.' }[S.rp];
  const kit = rivalKit(T), rc = kit[0] === '#f4f1ea' ? T.col[0] : kit[0];
  const side = /** @param {[string,string]} col @param {string} nm @param {number|null} pts */ (col, nm, pts) =>
    `<div class="to-team">${crest(col, nm)}<b>${esc(abbr(nm))}</b>${pts != null ? `<span>+${pts}</span>` : ''}</div>`;
  modal(`<div class="mx tipoff">
    ${head(`Salto inicial · ${quarterLabel(1)}`, `SESE <i>vs</i> ${esc(T.name)}`)}
    <div class="to-g" style="--yc:${SESE_KIT[0]};--rc:${rc}">
      ${side(SESE_KIT, 'SESE', null)}${TIPOFF}${side(T.col, T.short || T.name, null)}
    </div>
    <p class="mx-bg">Cada cuarto empieza con unos minutos del equipo, en los que cuenta tu defensa. Después entras tú en las posesiones clave.</p>
    <div class="to-facts">
      <div><small>Posesiones clave</small><b>${n}</b><small>por cuarto</small></div>
      <div><small>Su estrella</small><b>${esc(T.star.name)}</b><small>${esc(T.star.pos)} · ${sizeTxt(C, T.star.pos)}</small></div>
      <div><small>Físico · Defensa</small><b>${Math.round(T.star.fis ?? 50)} · ${Math.round(T.star.def)}</b><small>${esc(tipBody(T))}</small></div>
    </div>
    <div class="to-def">${defIcon(S.rp, rc)}<p>${ctx}</p></div>
    ${S.boosts.length ? `<p class="mx-bg">Mejoras activas: ${S.boosts.map(id => { const b = BOOSTS.find(x => x.id === id); return b ? `<b>${b.icon} ${esc(b.name)}</b>` : ''; }).join(' · ')}.</p>` : ''}
    <div class="mx-lbl"><b>Elige tu defensa</b><span>${tagHTML(T)}</span></div>
    ${defPick('plan')}
    <p class="mx-note">Al acabar cada cuarto verás qué os hace daño y podrás cambiarla gratis.</p></div>`);
  render();
}

/** Continúa el partido guardado en la carrera. Devuelve false si no hay ninguno. */
export function resumeMatch() {
  const C = career(), L = liveOf(C); if (!L) return false;
  closeModal(); // venga de donde venga (lista de carreras o mapa), se vuelve a la pista
  const S = app.S = thaw(L);
  buildScene(S, C);
  if (settle(S, C) === 'over') { render(); endGame(); return true; }
  M.say(S, 'Continúas el partido donde lo dejaste.');
  persist(S); render();
  if (!S.planSet) modal(`<div class="mx">${head(`${esc(S.T.name)} · ${quarterLabel(S.q)} · ${S.y}–${S.r}`, 'Partido a medias')}
    <div class="mx-lbl"><b>Elige tu defensa</b><span>${tagHTML(S.T)}</span></div>${defPick('plan')}</div>`);
  else if (S.bgPend) showQuarter();
  return true;
}

/** @param {Plan} k */
export function choosePlan(k) { const S = match(); M.choosePlan(S, k); M.settleBg(S); persist(S); closeModal(); render(); }
/** Defensa para el cuarto que empieza (v9). @param {Plan} k */
export function quarterPlan(k) { const S = match(); if (!M.quarterPlan(S, k)) return; M.settleBg(S); persist(S); closeModal(); render(); }

/** Entre cuartos (v9): qué pasó en los minutos del equipo y la defensa para el siguiente (gratis). */
function showQuarter() {
  const S = match(), prev = quarterLabel(S.q - 1), [a, b] = S.lastPrev || [0, 0];
  const msg = !S.seen ? '' : S.seen === 'ok' ? 'Los tenéis frenados: lo que mejor les funciona no os hace daño.' : M.SEEN_TXT[S.seen];
  modal(`<div class="mx qend">${head(`Fin del ${prev} · ${S.y}–${S.r}`, `Empieza el ${quarterLabel(S.q)}`)}
    ${S.seen ? `<div class="to-def ${S.seen === 'ok' ? 'ok' : 'warn'}"><p><b>${esc(msg)}</b><br><small>En sus minutos del ${prev}: SESE +${a}, ${esc(S.T.short || S.T.name)} +${b}.</small></p></div>` : ''}
    <div class="mx-lbl"><b>Tu defensa para este cuarto</b><span>${tagHTML(S.T)}</span></div>
    ${defPick('qplan', S.plan)}</div>`);
}
/** @param {Plan} k */
export function changePlan(k) { const S = match(); if (M.changePlan(S, k)) { persist(S); closeModal(); render(); } }

/** Pulsar un ataque: los de lectura preguntan antes. @param {string} id */
export function onAttack(id) {
  const S = match(), C = career(), a = findAtk(id);
  if (!M.canAct(S)) return;
  if (a.read) {
    const p = M.myProb(S, C, a), pp = Math.min(88, p + 4);
    modal(`<div class="mx">${head('Lectura', esc(a.name))}<p class="mx-sub">Lees la defensa. ¿Qué haces?</p><div class="dpick">
      <button class="mopt" data-read="pass">${ring(pp)}<span><b>Pasar al que continúa</b><small>≈${pp} % · asistencia y +8 % al siguiente ataque</small></span></button>
      <button class="mopt" data-read="self">${ring(p)}<span><b>Finalizar tú</b><small>≈${p} % · puntos para ti y posible 2+1</small></span></button>
      <button class="mopt cancel" data-read="no"><span><b>Cancelar</b></span></button></div></div>`);
    pendingRead = id;
  } else play(id);
}
let pendingRead = '';
/** @param {string} mode pass | self | no */
export function onRead(mode) { closeModal(); if (mode !== 'no' && pendingRead) play(pendingRead, mode); pendingRead = ''; }

/** Último ataque pulsado: el foco vuelve a su carta al repintar. */
let lastAtk = '';
/** @param {string} id @param {string} [mode] */
function play(id, mode) {
  const S = match(), C = career(), a = findAtk(id);
  if (!M.shoot(S, C, a, mode)) return;
  lastAtk = id;
  persist(S); // antes de la animación: recargar no sirve para repetir el tiro
  render(); playFx(S, a);
  setTimeout(() => {
    if (app.S !== S) return;
    M.rivalTurn(S, C); persist(S); render(); playFx(S);
    if (M.quarterDone(S)) setTimeout(() => {
      if (app.S !== S) return;
      const prev = /** @type {[number, number]} */([...S.lastBg]);
      if (M.endQuarter(S, C) === 'over') endGame(); else { S.lastPrev = prev; persist(S); render(); showQuarter(); }
    }, pause('quarter'));
  }, pause('rival'));
}

/** Icono pequeño para las opciones del tiempo muerto. @param {string} d */
const tico = d => `<svg class="dico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function timeoutMenu() {
  const S = match(); if (S.tm <= 0 || !M.canAct(S)) return;
  modal(`<div class="mx">${head(`Tiempo muerto · te quedan ${S.tm}`, '¿Para qué lo usas?')}<div class="dpick">
     <button class="mopt" data-tmk="uso">${tico('M4 12a8 8 0 1 0 3-6.2M4 4v4h4')}<span><b>Recuperar 1 uso</b><small>Del ataque que tengas más gastado.</small></span></button>
     <button class="mopt" data-tmk="cut">${tico('M3 17l6-6 4 4 8-8M15 7h6v6')}<span><b>Cortar la racha</b><small>El próximo ataque rival, −12 % de acierto.</small></span></button>
     <button class="mopt" data-tmk="def">${tico('M4 4h16v16H4zM4 12h16M12 4v16')}<span><b>Cambiar de defensa</b><small>Ahora: ${PLANS[S.plan].toLowerCase()}.</small></span></button>
     <button class="mopt cancel" data-tmk="no"><span><b>Cancelar</b></span></button></div></div>`);
}
/** @param {string} k uso | cut | def | no */
export function onTimeout(k) {
  if (k === 'no') return closeModal();
  if (k === 'def') return modal(`<div class="mx">${head('Tiempo muerto', 'Cambiar de defensa')}<p class="mx-sub">Gasta el tiempo muerto. Vale desde ya, también contra sus minutos del próximo cuarto si no la cambias.</p>${defPick('plan2')}</div>`);
  const S = match();
  if (M.timeout(S, k === 'uso' ? 'uso' : 'cut')) { persist(S); closeModal(); render(); }
}

/** Fila de tiro con su barra de acierto. @param {string} name @param {number} m @param {number} a */
const shotRow = (name, m, a) => { const pc = a ? Math.round(m / a * 100) : 0;
  return `<div class="shot"><span>${name}</span><b>${m}/${a}</b><span class="track"><i style="width:${pc}%"></i></span><em>${a ? pc + ' %' : '—'}</em></div>`; };

function endGame() {
  const S = match(), C = career(), st = S.st;
  const res = M.finishMatch(S, C);
  store.put(app.cur, C);
  render();
  const me = `#${S.P.dorsal} ${S.P.name}`, n = res.rec.stars, T = S.T;
  app.moveFrom = res.rec.key; app.mapSel = ''; app.tab = 'mapa';
  const goals = [['Ganar', n >= 1], ['Ganar de 10+', n >= 2], [`…y que ${T.star.name} no anote con su jugada estrella (anotó ${S.starPts})`, n >= 3]];
  modal(`<div class="mx endm ${res.win ? 'win' : 'loss'}">
   <div class="res" style="--rc:${T.col[0]}">
     <span class="kick">Final · ${esc(res.rec.title)}</span>
     <b class="res-t">${res.win ? '¡Victoria!' : 'Derrota'}</b>
     <div class="res-score"><span><i style="background:${SESE_KIT[0]}"></i>SESE</span><b>${S.y}</b><em>–</em><b>${S.r}</b><span>${esc(T.short || T.name)}<i style="background:${T.col[0]}"></i></span></div>
     <p class="bigstars">${starsTxt(n)}</p>
     ${n ? `<p class="res-st">+${n} ★ · tienes ★${wallet(C)} para ${FEATURES.shop ? 'gastar en la Tienda' : 'desbloquear movimientos'}</p>` : ''}
   </div>
   <div class="bsg">
     <div class="bsg-h"><b>${esc(me)}</b><span>Estadísticas · SESE vs ${esc(T.short || T.name)}</span></div>
     <div class="bsg-k">
       <div class="pts"><b>${res.pts}</b><small>Puntos</small><em>${st.pts} en clave</em></div>
       <div><b>${st.ast}</b><small>Asistencias</small></div>
       <div><b>${st.reb}</b><small>Rebotes</small></div>
       <div><b>${st.to}</b><small>Pérdidas</small></div>
     </div>
     <div class="bsg-s">${shotRow('Tiros de 2', st.m2, st.a2)}${shotRow('Triples', st.m3, st.a3)}${shotRow('Tiros libres', st.ftm, st.fta)}</div>
     <div class="bsg-r"><span>Puntos de ${esc(T.star.name)} con su jugada estrella</span><b>${S.starPts}</b></div>
   </div>
   <div class="bsg obj"><div class="bsg-h"><b>Objetivos</b><span>${n}/3 ★</span></div>
     <ul class="goals2">${goals.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}</li>`).join('')}</ul></div>
   <div class="mx-panel">${jornadaHTML(res.rec)}</div>
   <div class="mx-panel">${progressHTML(C, res.pr, res.free)}</div>
   ${res.mastery.map(m => `<p class="mx-mas"><i>★</i><b>${esc(m.a.name)}: ${'★'.repeat(m.lvl)} ${MASTERY.names[m.lvl - 1]}</b> · +${MASTERY.bonus[m.lvl - 1]} % de acierto con este movimiento.</p>`).join('')}
   ${store.canSave ? '' : '<p class="mx-note">Tu navegador no permite guardar: el progreso se perderá al cerrar.</p>'}
   <button class="gbtn main full" data-go="hub">Continuar</button></div>`);
}

/** Cambia un marcador y lo anima solo si ha cambiado. @param {string} id @param {number} v */
function setScore(id, v) {
  const e = $(id); if (e.textContent === String(v)) return;
  e.textContent = String(v); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump');
}

/** Quién protagoniza una línea de la narración (para su color). @param {string} t @param {import('../types').Match} S */
const lineSide = (t, S) => t.startsWith('#' + S.P.dorsal + ' ') ? 'y' : t.startsWith(S.T.name) || t.startsWith(S.T.star.name) ? 'r' : /SESE/.test(t) ? 'y' : '';

/** Pinta el partido entero a partir del estado. */
export function render() {
  const S = app.S; if (!S) return;
  const C = career(), T = S.T;
  setScore('sY', S.y); setScore('sR', S.r);
  $('qL').textContent = quarterLabel(S.q);
  $('posL').innerHTML = S.over ? '<b>FINAL</b>' : `Posesiones <b>${S.yLeft}</b>`;
  $('tmL').innerHTML = `Tiempos muertos <span class="tmd">${Array.from({ length: Math.max(S.tm, 0) }, () => '<i></i>').join('') || '—'}</span>`;
  $('tmL').setAttribute('aria-label', 'Tiempos muertos: ' + S.tm);
  const own = S.atks.filter(a => a.id !== 'bas'), tot = own.reduce((t, a) => t + M.maxUses(S, a), 0), left = own.reduce((t, a) => t + S.usos[a.id], 0);
  $('ybB').style.width = (tot ? left / tot * 100 : 0) + '%'; $('ybS').innerHTML = `<span>#${S.P.dorsal} · ${esc(C.pos)}</span><em>usos ${left}/${tot}</em>`;
  $('rbB').style.width = (S.firma / T.star.usos * 100) + '%';
  $('rbS').innerHTML = `<span>${T.sn !== '' ? '#' + esc(T.sn) + ' · ' : ''}${esc(T.star.pos)} ★</span><em>firma ${S.firma}/${T.star.usos}</em>`;
  // Rótulos de contexto (los de ventaja, en naranja)
  const c = [`Vs ${T.star.name} (${T.star.pos.toLowerCase()})`, `Rival: ${PLANS[S.rp].toLowerCase()}`, `Tu defensa: ${PLANS[S.plan].toLowerCase()}`, `Su equipo ${M.TAG_TXT[M.rivalTag(T)]}`, S.home ? 'En casa' : 'Fuera'];
  for (const id of S.boosts) { const b = BOOSTS.find(x => x.id === id); if (b) c.push(`${b.icon} ${b.name}`); }
  const role = K.roleOf(C), hb = M.hotB(S, C);
  if (S.bonus) c.push('Bonus'); if (S.q >= 4) c.push('Cansancio'); if (S.boost) c.push(`Asistencia: +${S.boost} %`); if (S.yourFast) c.push('Contraataque +10 %');
  if (hb) c.push(`🔥 Racha: +${hb} %`);
  if (S.dreb) c.push(`Rebote: corres +${S.dreb} %`); if (role.vers && S.lastCat) c.push(`Versátil: ataca ${S.lastCat === 'in' ? 'desde fuera' : 'por dentro'} +${role.vers} %`);
  $('chips').innerHTML = c.map((x, i) => `<span class="lt${i === 0 ? ' vs' : i < 3 || /\+/.test(x) ? ' hot' : ''}">${esc(x)}</span>`).join('');
  // Narración: la última jugada grande, las anteriores atenuadas
  $('log').innerHTML = `<div class="tk-h"><span class="livedot"></span>Jugada a jugada<span class="tk-q">${quarterLabel(S.q)} · ${S.y}–${S.r}</span></div>`
    + (S.log.map(t => `<p class="${lineSide(t, S)}">${esc(t)}</p>`).join('') || '<p>Elige tu primer ataque.</p>');
  // Cartas de acción
  const acts = $('acts'), ae = document.activeElement, keepFocus = !ae || ae === document.body || acts.contains(ae);
  acts.style.setProperty('--rows', String(Math.ceil(S.atks.length / 2)));
  const dis = !M.canAct(S);
  const status = S.over ? 'Final del partido' : S.busy ? 'Ataca el rival…' : S.yLeft <= 0 ? 'Fin del cuarto…' : 'Elige tu ataque';
  acts.innerHTML = `<div class="cards-h"><b>Tus jugadas</b><span class="${dis ? '' : 'go'}">${status}</span></div>` + S.atks.map((a, i) => {
    const max = M.maxUses(S, a), u = a.id === 'bas' ? '∞' : S.usos[a.id] + '/' + max, none = M.usesLeft(S, a) <= 0, rp = M.readPen(S, a), vb = M.versB(S, C, a);
    const ml = a.id === 'bas' ? 0 : K.masteryOf(C, a.id), p = M.myProb(S, C, a);
    const extra = (ml ? `<b class="tg gold">${'★'.repeat(ml)} maestría +${MASTERY.bonus[ml - 1]} %</b>` : '')
      + (rp ? `<b class="tg bad">te esperan ${esc(M.familyName(a))} −${rp} %</b>` : '') + (vb ? `<b class="tg good">versátil +${vb} %</b>` : '');
    const chips = traitChips(C, S.T.star, a) + extra;
    return `<button class="acard${a.id === 'bas' && S.atks.length % 2 ? ' wide' : ''}${none ? ' empty' : ''}" data-atk="${a.id}" ${dis || none ? 'disabled' : ''}>
      <kbd>${i + 1}</kbd>${ring(p)}
      <span class="ac-main"><b class="ac-name">${esc(a.name)}</b>
        <span class="ac-meta"><i class="ptsb p${a.pts}">${a.pts} PTS</i><span class="uses">usos ${u}</span></span>
        ${a.id === 'bas' ? '' : pips(S.usos[a.id], max)}</span>
      ${chips ? `<span class="ac-chips">${chips}</span>` : ''}</button>`;
  }).join('') + `<button class="acard tmc wide" data-tm="1" ${dis || S.tm <= 0 ? 'disabled' : ''}><kbd>T</kbd>
      ${tico('M9 2h6M12 14V8M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z')}<span class="ac-main"><b class="ac-name">Tiempo muerto</b><span class="ac-meta"><span class="uses">Quedan ${S.tm}</span></span></span></button>`;
  // El foco no se pierde al repintar: vuelve a la carta pulsada (o a la primera que se pueda usar)
  if (keepFocus && !isModalOpen()) {
    const b = /** @type {HTMLElement|null} */(acts.querySelector(`[data-atk="${lastAtk}"]:not([disabled])`) || acts.querySelector('[data-atk]:not([disabled])'));
    if (b) b.focus({ preventScroll: true });
  }
}
