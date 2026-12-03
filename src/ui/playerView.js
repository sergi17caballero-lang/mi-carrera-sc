// @ts-check
// v5 · Mi jugador: carta del jugador y sus apartados (Ficha, Estadísticas, Palmarés y, en la v6, Aspecto). Solo pinta.
import { POS, ANAMES, ATTR_KEYS } from '../data/positions.js';
import { LEAGUES } from '../data/teams.js';
import { TREE } from '../data/tree.js';
import * as K from '../core/career.js';
import * as SE from '../core/season.js';
import * as SH from '../core/shop.js';
import { ageOf } from '../core/age.js';
import { AGE } from '../data/age.js';
import { palmares, seasonRows, perGame, pct, playedGp } from '../core/record.js';
import { moveCard, treeLink, tierOf, ico, crest } from './parts.js';
import { SESE_KIT, drawPlayer } from './scene.js';
import { lookOf, detailOffers } from '../core/look.js';
import { SKINS, HAIRS, HAIR_COLORS, SHOE_COLORS } from '../data/looks.js';
import { playerFigure } from './homeView.js';
import { esc } from './dom.js';
import { app } from './state.js';
import { nb } from './guideView.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {'ficha'|'stats'|'palmares'|'aspecto'} PlayerSub */

/** Número con coma y un decimal como mucho, o «—» si no se conoce. @param {number|null|undefined} x @param {string} [suf] */
const num = (x, suf = '') => x === null || x === undefined ? '—' : `${String(Math.round(x * 10) / 10).replace('.', ',')}${suf}`;
/** Tu especialización en texto («Especialización: Poste»), o '' si aún no la tienes. @param {Career} C */
export function specTxt(C) {
  const T = TREE[C.pos], sp = K.specOf(C);
  return T && sp >= 0 ? `Especialización: ${T[sp].name}` : '';
}

/** Carta grande del jugador, al estilo cromo, y su resumen. @param {Career} C */
function bigCard(C) {
  const t = C.st, sp = specTxt(C), m = Math.round(K.ovr(C));
  return `<div class="pl-top">
    <div class="tcard r-${tierOf(m)}">
     <div class="tc-top"><span class="tc-rate"><b>${m}</b><small>${esc(C.pos)}</small></span>${crest(SESE_KIT, 'SESE')}</div>
     <div class="tc-fig">${playerFigure(C, 'shoot')}</div>
     <div class="tc-name"><b style="--n:${Math.max(6, C.name.length + 2)}">${esc(C.name)}</b><span>#${esc(C.dorsal)}</span></div>
     <div class="tc-foot">SESE · ${LEAGUES[C.lg].name}</div>
    </div>
    <div class="pl-info">
     <span class="kick">${esc(C.pos)} · SESE · ${LEAGUES[C.lg].name}</span>
     <b class="pname" style="--n:${Math.max(5, C.name.length)}">${esc(C.name)}</b><span class="pnum">#${esc(C.dorsal)} · ${esc(C.pos)} · <span class="nw">${ageOf(C)} años</span></span>
     <div class="hero-meta"><span class="starchip">★ ${SH.wallet(C)}</span></div>
     ${sp ? `<span class="spec">${esc(sp)}</span>` : ''}
     <div class="minis"><div><b>${t.gp}</b><small>Partido${t.gp === 1 ? '' : 's'}</small></div><div><b>${t.w}–${t.gp - t.w}</b><small>V–D</small></div>${t.gp ? `<div><b>${num(perGame(t.pts, t.gp))}</b><small>Puntos por partido</small></div>` : ''}</div>
    </div></div>`;
}

/** HTML de Mi jugador. @param {Career} C */
export function playerTab(C) {
  const sub = /** @type {PlayerSub} */ (app.pSub);
  const tabs = /** @type {[PlayerSub, string][]} */ ([['ficha', 'Ficha'], ['stats', 'Estadísticas'], ['palmares', 'Palmarés'], ['aspecto', 'Aspecto']]);
  const body = sub === 'stats' ? statsPart(C) : sub === 'palmares' ? palmaresPart(C) : sub === 'aspecto' ? lookPart(C) : fichaPart(C);
  return `${bigCard(C)}
   <div class="seg seg4" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-psub="${k}" aria-selected="${sub === k}">${n}${k === 'ficha' && C.free ? ` <span class="badge">+${C.free}</span>` : ''}</button>`).join('')}</div>
   ${body}`;
}

/** Ficha: atributos, puntos libres y movimientos (lo que antes era la pestaña Jugador). @param {Career} C */
function fichaPart(C) {
  const cap = K.capOf(C), age = ageOf(C), L = LEAGUES[C.lg], P = POS[C.pos], T = TREE[C.pos], sp = K.specOf(C);
  const arch = P.arch.find(a => a.id === C.arch);
  const perk = T && sp >= 0 ? T[sp].perkTxt : '';
  return `<div class="gmech role"><span class="tile-ico">${ico('ball')}</span><p><b>Tu papel · ${esc(C.pos)}${arch && arch.id !== 'eq' ? ` ${esc(arch.name.toLowerCase())}` : ''}</b>${nb(P.mech)}${perk ? `<br><span class="good">Especialización: ${nb(perk)}</span>` : ''}
    <button class="link" data-tab="guia">Ver la guía de posiciones</button></p></div>
   <label>Atributos${C.free ? ` · <span class="hl">${C.free} punto${C.free > 1 ? 's' : ''} libre${C.free > 1 ? 's' : ''}</span>` : ''}</label>
   <div class="attrs">${ATTR_KEYS.map(k => `<div class="arow"><span class="an">${ANAMES[k]}</span><div class="abar r-${tierOf(C.attr[k])}"><i style="width:${C.attr[k] / 99 * 100}%"></i><em style="left:${K.capOf(C, k) / 99 * 100}%" title="Techo ${K.capOf(C, k)}"></em></div><b class="av">${C.attr[k]}</b>
     <button class="btn up" data-up="${k}" ${C.free && C.attr[k] < K.capOf(C, k) ? '' : 'disabled'} aria-label="Subir ${ANAMES[k]}">+</button></div>`).join('')}</div>
   <p class="note">Suben con el uso en los partidos (10 de experiencia = +1) y con los puntos libres de las victorias. ${C.tops ? 'La raya de cada barra es tu techo de veterano: baja cada verano.' : `Techo en ${L.name}: ${cap} (la raya de cada barra).`}</p>
   ${C.tops ? `<p class="note">Guarda puntos libres: en la pretemporada, ${AGE.care} evitan que baje un atributo.</p>` : age >= AGE.decline - 2 ? `<p class="note">Tienes ${age} años: a los ${AGE.decline} empezarás a bajar, sobre todo en Físico, Finalización y Defensa. Con puntos libres podrás cuidarte.</p>` : ''}
   <label>Movimientos · llevas ${C.eq.length}/4${TREE[C.pos] ? '' : ` · <span class="gold">★ ${SH.wallet(C)} para desbloquear</span>`}</label>
   <div class="pick atkgrid">${K.availableAtks(C).map(a => moveCard(C, a, 'eq', `${esc(a.desc || '')} ${a.pts} puntos · ${SH.usesFor(C, a.id)} usos.`)).join('')}</div>
   ${treeLink(C)}
   <p class="note">${TREE[C.pos] ? 'Toca un movimiento para llevarlo o no al partido. Los nuevos se desbloquean en el Árbol con las estrellas que ganas.' : 'Al llegar al nivel que pide un movimiento, se desbloquea con las estrellas que ganas en los partidos.'}</p>
   ${app.hubMsg ? `<p class="note hl">${esc(app.hubMsg)}</p>` : ''}
   <p class="note">El tiro básico va siempre incluido.</p>`;
}

/** Estadísticas de carrera y por temporada. @param {Career} C */
function statsPart(C) {
  if (!C.st.gp) return '<p class="note">Aún no has jugado ningún partido. Tus estadísticas aparecerán aquí.</p>';
  // Puntos: todos los partidos (los simulados, estimados). Asistencias, rebotes y pérdidas: solo los jugados.
  const t = C.st, pg = /** @param {number} x */ x => num(perGame(x, t.gp)), pp = /** @param {number} x */ x => num(perGame(x, playedGp(t))), pc = /** @param {number} m @param {number} a */ (m, a) => num(pct(m, a), ' %');
  const rows = seasonRows(C), rank = SE.myRank(C);
  const anyDash = rows.some(r => r.apg === null);
  return `<label>Carrera · media por partido</label>
   <div class="kpis">
    <div><b>${t.gp}</b><small>Partidos</small></div><div><b>${t.w}–${t.gp - t.w}</b><small>V–D</small></div>
    <div><b>${pg(t.pts)}</b><small>Puntos</small></div><div><b>${pp(t.ast)}</b><small>Asistencias</small></div>
    <div><b>${pp(t.reb)}</b><small>Rebotes</small></div><div><b>${pp(t.to)}</b><small>Pérdidas</small></div>
   </div>
   <p class="note tight">Los puntos incluyen los que haces mientras juega el equipo; en los partidos simulados son una estimación. Las asistencias, los rebotes y las pérdidas solo cuentan los partidos que juegas tú.</p>
   <label>Tiro · total de la carrera</label>
   <table class="bc"><tr><th class="l">Tiro</th><th>Aciertos</th><th>%</th></tr>
    <tr><td class="l">Tiros de 2</td><td>${t.m2}/${t.a2}</td><td>${pc(t.m2, t.a2)}</td></tr>
    <tr><td class="l">Triples</td><td>${t.m3}/${t.a3}</td><td>${pc(t.m3, t.a3)}</td></tr>
    <tr><td class="l">Tiros libres</td><td>${t.ftm}/${t.fta}</td><td>${pc(t.ftm, t.fta)}</td></tr></table>
   <label>Por temporada</label>
   <table class="stbl bc"><tr><th class="l" colspan="2"></th><th></th><th></th><th colspan="3" class="grp">Por partido</th></tr>
    <tr><th class="l">Temp</th><th class="l">Liga</th><th>Puesto</th><th>V–D</th><th>Puntos</th><th>Asist</th><th>Reb</th></tr>
    ${rows.map(r => `<tr${r.current ? ' class="me"' : ''}><td class="l">T${r.n}${r.champ ? ` <span class="gold">${ico('trophy')}</span>` : ''}</td><td class="l">${esc(r.lg)}</td><td>${r.current ? `${rank}º*` : num(r.pos, 'º')}</td>
      <td>${r.gp === null || r.w === null ? '—' : `${r.w}–${r.gp - r.w}`}</td><td>${num(r.ppg)}</td><td>${num(r.apg)}</td><td>${num(r.rpg)}</td></tr>`).join('')}</table>
   ${rows.some(r => r.current) ? '<p class="note tight">* Temporada en curso: puesto actual en la clasificación.</p>' : ''}
   ${anyDash ? '<p class="note tight">«—»: sin datos (temporadas de antes de esta actualización, o solo partidos simulados).</p>' : ''}`;
}

/** Palmarés: títulos, ascensos, premios y récords. @param {Career} C */
function palmaresPart(C) {
  const P = palmares(C), unknown = P.seasons - P.known;
  const seasons = (/** @type {{n:number, lg:string}[]} */ xs) => xs.length ? xs.map(x => `T${x.n} · ${esc(x.lg)}`).join('<br>') : '—';
  const box = (/** @type {Parameters<typeof ico>[0]} */ i, /** @type {number} */ n, /** @type {string} */ label) => `<div class="${n ? 'got' : ''}"><span class="tico">${ico(i)}</span><b>${n}</b><small>${label}</small></div>`;
  const earned = C.hist.reduce((n, h) => n + (h.stars || 0), 0);
  const nothing = !P.titles.length && !P.promotions.length && !P.mvp.length && !P.topScorer.length;
  return `<div class="trophies">
    ${box('trophy', P.titles.length, 'Títulos')}${box('up', P.promotions.length, 'Ascensos')}${box('medal', P.mvp.length, 'MVP')}${box('target', P.topScorer.length, 'Máx. anotador')}
   </div>
   ${nothing ? `<p class="note">${P.seasons ? 'Aún no tienes títulos ni premios.' : 'Tu palmarés empieza esta temporada.'} Gana la liga para ascender: el campeón sube de categoría.</p>` : ''}
   <table class="mt10 bc kv">
    <tr><td class="l">Liga más alta</td><td>${esc(P.highest)}</td></tr>
    ${P.titles.length ? `<tr><td class="l">Títulos</td><td>${seasons(P.titles)}</td></tr>` : ''}
    ${P.promotions.length ? `<tr><td class="l">Ascensos</td><td>${P.promotions.map(x => `T${x.n} · <span class="nw">${esc(x.from)}</span> → <span class="nw">${esc(x.to)}</span>`).join('<br>')}</td></tr>` : ''}
    ${P.mvp.length ? `<tr><td class="l">MVP</td><td>${seasons(P.mvp)}</td></tr>` : ''}
    ${P.topScorer.length ? `<tr><td class="l">Máximo anotador</td><td>${seasons(P.topScorer)}</td></tr>` : ''}
    <tr><td class="l">Mejor temporada</td><td>${P.bestSeason ? `${num(P.bestSeason.ppg)} puntos por partido<small>T${P.bestSeason.n} · ${esc(P.bestSeason.lg)}</small>` : '—'}</td></tr>
    <tr><td class="l">Más puntos en un partido</td><td>${P.bestGame ? `${P.bestGame.pts} puntos vs ${esc(P.bestGame.opp)}<small>T${P.bestGame.n} · ${esc(P.bestGame.lg)}</small>` : '—'}</td></tr>
    <tr><td class="l">Estrellas ganadas</td><td><span class="gold">★ ${earned}</span><small>en temporadas terminadas</small></td></tr>
   </table>
   ${unknown ? `<p class="note tight">${unknown === 1 ? 'Una temporada se jugó' : `${unknown} temporadas se jugaron`} antes de que el juego guardara los premios, así que puede faltar algún MVP o máximo anotador.</p>` : ''}
   ${P.seasons ? '<p class="note tight">«Más puntos en un partido» solo cuenta los partidos que juegas tú, no los simulados.</p>' : ''}`;
}

/* ---------- v6 · Aspecto ---------- */

/** Muestras de color (piel, pelo o zapatillas). hook = 'look' (Aspecto) o 'nlook' (carrera nueva).
 * @param {string} hook @param {string} key @param {{id:string, name:string}[]} list @param {string} cur @param {string} label */
export const swatchRow = (hook, key, list, cur, label) => `<div class="lk-sw" role="group" aria-label="${label}">${list.map(o =>
  `<button class="sw" data-${hook}="${key}:${o.id}" aria-pressed="${o.id === cur}" title="${esc(o.name)}" aria-label="${esc(o.name)}"><i style="background:${o.id}"></i></button>`).join('')}</div>`;
/** Mosaicos de peinado, cada uno con la cabeza de tu jugador con ese peinado. @param {string} hook @param {Partial<import('../types').Look>} look @param {string} [cls] */
export const hairTiles = (hook, look, cls = '') => `<div class="lk-hair ${cls}" role="group" aria-label="Peinado">${HAIRS.map(h =>
  `<button class="lk-ht" data-${hook}="hair:${h.id}" aria-pressed="${h.id === (look.hair || 'short')}"><svg viewBox="-14 -94 28 37" aria-hidden="true">${drawPlayer({ kit: SESE_KIT, num: '', look: { ...look, hair: h.id, band: false } })}</svg><span>${esc(h.name)}</span></button>`).join('')}</div>`;
const swatches = /** @param {string} key @param {{id:string, name:string}[]} list @param {string} cur @param {string} label */ (key, list, cur, label) => swatchRow('look', key, list, cur, label);

/** Aspecto: vista previa en directo y lo que puedes elegir. @param {Career} C */
function lookPart(C) {
  const L = lookOf(C), D = detailOffers(C), w = SH.wallet(C);
  const fig = /** @param {'stand'|'dribble'|'shoot'} pose */ pose => drawPlayer({ kit: SESE_KIT, num: C.dorsal, look: L, ball: pose !== 'stand', pose });
  const nameOf = /** @param {{id:string, name:string}[]} list @param {string} id */ (list, id) => (list.find(o => o.id === id) || { name: '' }).name;
  const detail = /** @param {typeof D[number]} d */ d => {
    const act = !d.owned
      ? `<span class="lk-buyw"><button class="btn lk-buy" data-buylook="${d.id}" ${d.can ? '' : 'disabled'}>Comprar <span class="gold">★${d.cost}</span></button>${d.can ? '' : `<small class="lk-short">Te faltan ★${d.short}</small>`}</span>`
      : d.id === 'shoes' ? '<span class="lk-own">Tuyas</span>'
      : `<button class="lk-tog" data-look="${d.id}:${d.on ? 'off' : 'on'}" aria-pressed="${d.on}"><span class="knob"></span>${d.on ? 'Puesta' : 'Quitada'}</button>`;
    return `<div class="lk-det${d.owned ? ' owned' : ''}${d.on ? ' on' : ''}"><div><b>${esc(d.name)}</b><small>${esc(d.desc)}</small></div>${act}
      ${d.id === 'shoes' && d.owned ? swatches('shoes', SHOE_COLORS, L.shoes, 'Color de las zapatillas') : ''}</div>`;
  };
  return `<div class="lk">
   <div class="lk-prev">
    <div class="lk-stage"><svg class="lk-big" viewBox="-44 -106 88 112" aria-label="Vista previa de tu jugador">${fig('stand')}</svg>
     <svg class="lk-side" viewBox="-44 -106 88 112" aria-hidden="true">${fig('dribble')}</svg></div>
    <p class="note tight">Así sales en el Inicio, en tu carta y en la pista. La camiseta es siempre la del SESE, con tu dorsal.</p>
   </div>
   <div class="lk-opts">
    <label>Piel <span class="lk-val">${esc(nameOf(SKINS, L.skin))}</span></label>${swatches('skin', SKINS, L.skin, 'Tono de piel')}
    <label>Peinado <span class="lk-val">${esc(nameOf(HAIRS, L.hair))}</span></label>
    ${hairTiles('look', L)}
    <label>Color del pelo <span class="lk-val">${esc(nameOf(HAIR_COLORS, L.hairColor))}</span></label>${swatches('hairColor', HAIR_COLORS, L.hairColor, 'Color del pelo')}
    <label>Barba</label>
    <div class="seg lk-yn"><button data-look="beard:off" aria-selected="${!L.beard}">Sin barba</button><button data-look="beard:on" aria-selected="${L.beard}">Con barba</button></div>
    <label>Equipación <span class="lk-val"><span class="starchip">★ ${w}</span></span></label>
    ${app.hubMsg ? `<p class="note hl lk-msg" role="status">${esc(app.hubMsg)}</p>` : ''}
    <div class="lk-dets">${D.map(detail).join('')}</div>
    <p class="note">Gratis: piel, pelo y barba, cuando quieras. Los detalles se pagan con ★ una sola vez (las mismas del Árbol) y luego te los pones o te los quitas gratis.</p>
   </div></div>`;
}
