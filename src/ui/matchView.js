// @ts-check
// Pantalla de partido: marcador, chips de contexto, narración, botones y el ritmo de las jugadas.
import { PLANS } from '../data/positions.js';
import { findAtk } from '../data/attacks.js';
import { sizeD } from '../core/career.js';
import * as K from '../core/career.js';
import { MASTERY } from '../data/moves.js';
import * as M from '../core/match.js';
import { $, esc, modal, closeModal } from './dom.js';
import { buildScene, playFx } from './scene.js';
import { progressHTML, jornadaHTML, planPick, moveCard, treeLink } from './parts.js';
import { app, career, match } from './state.js';
import { starsTxt } from './seasonMap.js';
import { BOOSTS, wallet } from '../core/shop.js';
import { store } from '../storage.js';
import { keep, liveOf, thaw, settle } from '../core/live.js';
import { FEATURES } from '../data/features.js';

/** @typedef {import('../types').Plan} Plan */

/** Pausas entre jugadas (ms): tu jugada → turno rival → fin de cuarto. */
const PAUSE = { rival: 950, quarter: 1100 };

/** Guarda el partido tal como está (para poder dejarlo a medias). @param {import('../types').Match} S */
function persist(S) { const C = career(); keep(S, C); store.put(app.cur, C); }

/** Ventaja (verde) y debilidad (roja) de un movimiento contra una estrella.
 * @param {import('../types').Career} C @param {import('../types').Star} star @param {import('../types').Attack} a @param {string} sep */
function traitChips(C, star, a, sep) {
  return M.traitParts(C, star, a).map(x => `${sep}<b class="${x.v > 0 ? 'good' : 'bad'}">${x.v > 0 ? '+' : '−'}${Math.abs(x.v)} % ${esc(x.t)}</b>`).join('');
}
/** Texto del tamaño de la estrella respecto a ti. @param {import('../types').Career} C @param {import('../types').PosName} sp */
const sizeTxt = (C, sp) => { const d = sizeD(C, sp); return d > 0 ? 'más grande que tú' : d < 0 ? 'más pequeño que tú' : 'de tu tamaño'; };

/** Plan de partido: ves a la estrella rival y eliges los 4 movimientos que llevas. @param {string} teamId @param {boolean} home */
export function showPlan(teamId, home) {
  const C = career(), T = K.teamEff(C, teamId), st = T.star;
  app.plan = { team: teamId, home };
  const pl = T.plan, often = /** @type {Plan[]} */(['ind', 'zona', 'pres']).filter(k => pl[k] >= .3).map(k => PLANS[k].toLowerCase()).join(' o ');
  const moves = K.availableAtks(C);
  modal(`<h2>Plan de partido</h2><p class="sub">${home ? 'En casa' : 'Fuera'} vs ${esc(T.name)}</p>
   <div class="opt"><b>${esc(st.name)} · ${esc(st.pos)}</b><small>${sizeTxt(C, st.pos)} · Físico <b>${Math.round(st.fis ?? 50)}</b> · Defensa <b>${Math.round(st.def)}</b> <span class="soft">(media de la liga: ${Math.round(K.starMean(C, 'fis'))} y ${Math.round(K.starMean(C, 'def'))})</span><br>${esc(T.tip)} Su equipo suele defender ${esc(often || 'individual')}.</small></div>
   <label>Elige 4 movimientos · llevas ${C.eq.length}/4 · <span class="gold">★ ${wallet(C)}</span></label>
   <div class="pick atkgrid">${moves.map(a => moveCard(C, a, 'pk', traitChips(C, st, a, ' ') || '<span class="soft">sin ventaja ni debilidad contra él</span>')).join('')}</div>
   ${treeLink(C)}
   ${app.hubMsg ? `<p class="note hl">${esc(app.hubMsg)}</p>` : '<p class="note">El tiro básico va siempre. Verde: te favorece contra este rival. Rojo: te perjudica. «Mucho Físico» o «mucha Defensa» es más que la media de las estrellas de tu liga.</p>'}
   <div class="row"><button class="btn main" data-go="kick">Empezar</button><button class="btn center" data-go="hub">Volver</button></div>`);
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
  const { n, bg } = M.startQuarter(S, C);
  persist(S); // desde aquí el partido existe: cerrar la pestaña no lo borra (ni devuelve las mejoras)
  const ctx = { ind: 'El rival defiende <b>individual</b>.', zona: 'El rival defiende en <b>zona</b>: tus triples valen más, penetrar cuesta más.', pres: 'El rival hace <b>presión a toda pista</b>: más riesgo de pérdida; el pase es clave.' }[S.rp];
  modal(`<h2>Salto inicial</h2>
    <p class="sub">${n} posesiones clave por equipo y cuarto</p>
    <p>Tu rival directo es <b>${esc(T.star.name)}</b> (${esc(T.star.pos.toLowerCase())}, ${sizeTxt(C, T.star.pos)} · Físico ${Math.round(T.star.fis ?? 50)} · Defensa ${Math.round(T.star.def)}). ${esc(T.tip)}</p>
    ${bg ? `<p>Primeros minutos del cuarto (juega el equipo): <b>SESE +${bg[0]}</b> · <b>${esc(T.name)} +${bg[1]}</b>. Ahora entras tú en las posesiones clave.</p>` : ''}
    <p>${ctx}</p>
    ${S.boosts.length ? `<p>Mejoras activas: ${S.boosts.map(id => { const b = BOOSTS.find(x => x.id === id); return b ? `<b>${b.icon} ${esc(b.name)}</b>` : ''; }).join(' · ')}.</p>` : ''}
    <label>Elige tu defensa para todo el partido</label>
    ${planPick('plan')}`);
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
  if (!S.planSet) modal(`<h2>Partido a medias</h2><p class="sub">${esc(S.T.name)} · ${M.qName(S.q)} · ${S.y}–${S.r}</p>
    <label>Elige tu defensa para todo el partido</label>${planPick('plan')}`);
  return true;
}

/** @param {Plan} k */
export function choosePlan(k) { const S = match(); M.choosePlan(S, k); persist(S); closeModal(); render(); }
/** @param {Plan} k */
export function changePlan(k) { const S = match(); if (M.changePlan(S, k)) { persist(S); closeModal(); render(); } }

/** Pulsar un ataque: los de lectura preguntan antes. @param {string} id */
export function onAttack(id) {
  const S = match(), C = career(), a = findAtk(id);
  if (!M.canAct(S)) return;
  if (a.read) {
    const p = M.myProb(S, C, a);
    modal(`<h2>${esc(a.name)}</h2><p class="sub">Lees la defensa. ¿Qué haces?</p><div class="pick">
      <button class="opt" data-read="pass"><b>Pasar al que continúa</b><small>≈${Math.min(88, p + 4)} % · asistencia y +8 % al siguiente ataque</small></button>
      <button class="opt" data-read="self"><b>Finalizar tú</b><small>≈${p} % · puntos para ti y posible 2+1</small></button>
      <button class="opt" data-read="no"><b>Cancelar</b></button></div>`);
    pendingRead = id;
  } else play(id);
}
let pendingRead = '';
/** @param {string} mode pass | self | no */
export function onRead(mode) { closeModal(); if (mode !== 'no' && pendingRead) play(pendingRead, mode); pendingRead = ''; }

/** @param {string} id @param {string} [mode] */
function play(id, mode) {
  const S = match(), C = career();
  if (!M.shoot(S, C, findAtk(id), mode)) return;
  persist(S); // antes de la animación: recargar no sirve para repetir el tiro
  render(); playFx(S);
  setTimeout(() => {
    if (app.S !== S) return;
    M.rivalTurn(S, C); persist(S); render(); playFx(S);
    if (M.quarterDone(S)) setTimeout(() => {
      if (app.S !== S) return;
      if (M.endQuarter(S, C) === 'over') endGame(); else { persist(S); render(); }
    }, PAUSE.quarter);
  }, PAUSE.rival);
}

export function timeoutMenu() {
  const S = match(); if (S.tm <= 0 || !M.canAct(S)) return;
  modal(`<h2>Tiempo muerto</h2><p class="sub">Te quedan ${S.tm}. ¿Para qué lo usas?</p><div class="pick">
     <button class="opt" data-tmk="uso"><b>Recuperar 1 uso</b><small>Del ataque que tengas más gastado.</small></button>
     <button class="opt" data-tmk="cut"><b>Cortar la racha</b><small>El próximo ataque rival, −12 % de acierto.</small></button>
     <button class="opt" data-tmk="def"><b>Cambiar de defensa</b><small>Ahora: ${PLANS[S.plan].toLowerCase()}.</small></button>
     <button class="opt" data-tmk="no"><b>Cancelar</b></button></div>`);
}
/** @param {string} k uso | cut | def | no */
export function onTimeout(k) {
  if (k === 'no') return closeModal();
  if (k === 'def') return modal(`<h2>Cambiar de defensa</h2><p class="sub">Gasta el tiempo muerto. Se mantiene hasta el final.</p>${planPick('plan2')}`);
  const S = match();
  if (M.timeout(S, k === 'uso' ? 'uso' : 'cut')) { persist(S); closeModal(); render(); }
}

function endGame() {
  const S = match(), C = career(), st = S.st;
  const res = M.finishMatch(S, C);
  store.put(app.cur, C);
  render();
  const me = `#${S.P.dorsal} ${S.P.name}`, n = res.rec.stars;
  app.moveFrom = res.rec.key; app.mapSel = ''; app.tab = 'mapa';
  const goals = [['Ganar', n >= 1], ['Ganar de 10+', n >= 2], [`…y ${S.T.star.name}, 0 puntos con su firma (anotó ${S.starPts})`, n >= 3]];
  modal(`<p class="bigstars">${starsTxt(n)}</p>
   <h2>${res.win ? '¡Victoria!' : 'Derrota'} ${S.y}–${S.r}</h2>
   ${n ? `<p class="sub">+${n} ★ · tienes ★${wallet(C)} para ${FEATURES.shop ? 'gastar en la Tienda' : 'desbloquear movimientos'}</p>` : ''}
   <ul class="goals">${goals.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}</li>`).join('')}</ul>
   <p class="sub">SESE vs ${esc(S.T.name)} · ${esc(res.rec.title)}</p>
   <table><tr><th>${esc(me)}</th><th></th></tr>
   <tr><td>Puntos (en posesiones clave)</td><td>${res.pts} (${st.pts})</td></tr>
   <tr><td>Tiros de 2 · Triples (clave)</td><td>${st.m2}/${st.a2} · ${st.m3}/${st.a3}</td></tr>
   <tr><td>Tiros libres</td><td>${st.ftm}/${st.fta}</td></tr>
   <tr><td>Asistencias · Rebotes · Pérdidas</td><td>${st.ast} · ${st.reb} · ${st.to}</td></tr>
   <tr><td>Puntos de ${esc(S.T.star.name)} (firma)</td><td>${S.starPts}</td></tr></table>
   ${jornadaHTML(res.rec)}
   ${progressHTML(C, res.pr, res.free)}
   ${res.mastery.map(m => `<p>⭐ <b>${esc(m.a.name)}: ${'★'.repeat(m.lvl)} ${MASTERY.names[m.lvl - 1]}</b> · +${MASTERY.bonus[m.lvl - 1]} % de acierto con este movimiento.</p>`).join('')}
   ${store.canSave ? '' : '<p class="note">Tu navegador no permite guardar: el progreso se perderá al cerrar.</p>'}
   <button class="btn main wide full" data-go="hub">Continuar</button>`);
}

/** Cambia un marcador y lo anima solo si ha cambiado. */
/** @param {string} id @param {number} v */
function setScore(id, v) {
  const e = $(id); if (e.textContent === String(v)) return;
  e.textContent = String(v); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash');
}

/** Pinta el partido entero a partir del estado. */
export function render() {
  const S = app.S; if (!S) return;
  const C = career(), T = S.T;
  setScore('sY', S.y); setScore('sR', S.r);
  $('qL').textContent = M.qName(S.q);
  $('posL').textContent = S.over ? 'Final' : `Posesiones: ${S.yLeft}`;
  $('tmL').textContent = 'Tiempos muertos: ' + S.tm;
  const own = S.atks.filter(a => a.id !== 'bas'), tot = own.reduce((t, a) => t + M.maxUses(S, a), 0), left = own.reduce((t, a) => t + S.usos[a.id], 0);
  $('ybB').style.width = (left / tot * 100) + '%'; $('ybS').textContent = `#${S.P.dorsal} · ${C.pos} · usos ${left}/${tot}`;
  $('rbB').style.width = (S.firma / T.star.usos * 100) + '%';
  $('rbS').textContent = `#${T.sn} · ${T.star.pos} ★ · firma ${S.firma}/${T.star.usos}`;
  const c = [`Vs ${T.star.name} (${T.star.pos.toLowerCase()})`, `Rival: ${PLANS[S.rp].toLowerCase()}`, `Tu defensa: ${PLANS[S.plan].toLowerCase()}`, S.home ? 'En casa' : 'Fuera'];
  for (const id of S.boosts) { const b = BOOSTS.find(x => x.id === id); if (b) c.push(`${b.icon} ${b.name}`); }
  if (S.bonus) c.push('Bonus'); if (S.q >= 4) c.push('Cansancio'); if (S.boost) c.push('Asistencia: +8 %'); if (S.yourFast) c.push('Contraataque +10 %');
  if (S.dreb) c.push('Rebote: corres +8 %'); if (C.pos === 'Alero' && S.lastCat) c.push(`Versátil: ataca ${S.lastCat === 'in' ? 'desde fuera' : 'por dentro'} +6 %`);
  $('chips').innerHTML = c.map((x, i) => `<span class="chip${i > 0 && i < 3 || /\+/.test(x) ? ' hot' : ''}">${esc(x)}</span>`).join('');
  $('log').innerHTML = S.log.map(t => `<p>${esc(t)}</p>`).join('') || '<p>Elige tu primer ataque.</p>';
  const dis = !M.canAct(S);
  $('acts').innerHTML = S.atks.map((a, i) => {
    const u = a.id === 'bas' ? '∞' : S.usos[a.id] + '/' + M.maxUses(S, a), none = M.usesLeft(S, a) <= 0, rp = M.readPen(S, a), vb = M.versB(S, C, a);
    const ml = a.id === 'bas' ? 0 : K.masteryOf(C, a.id);
    const sbTxt = traitChips(C, S.T.star, a, '<br>') + (ml ? `<br><b class="gold">${'★'.repeat(ml)} maestría +${MASTERY.bonus[ml - 1]} %</b>` : '');
    return `<button class="btn${a.id === 'bas' && S.atks.length % 2 ? ' wide' : ''}" data-atk="${a.id}" ${dis || none ? 'disabled' : ''}><kbd>${i + 1}</kbd><b>${esc(a.name)}</b><small>≈${M.myProb(S, C, a)} % · ${a.pts} pts · usos ${u}${sbTxt}${rp ? `<br><b class="bad">te esperan ${esc(M.familyName(a))} −${rp} %</b>` : ''}${vb ? '<br><b class="good">versátil +6 %</b>' : ''}</small></button>`;
  }).join('') + `<button class="btn wide" data-tm="1" ${dis || S.tm <= 0 ? 'disabled' : ''}><kbd>T</kbd><b>Tiempo muerto</b><small>Quedan ${S.tm}</small></button>`;
}
