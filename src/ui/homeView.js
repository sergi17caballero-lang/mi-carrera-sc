// @ts-check
// v5 · Inicio (menú principal), Opciones y Cómo se juega. Solo pinta: no decide reglas.
import { LEAGUES } from '../data/teams.js';
import { TREE } from '../data/tree.js';
import * as K from '../core/career.js';
import * as SE from '../core/season.js';
import { wallet } from '../core/shop.js';
import { liveOf } from '../core/live.js';
import { spr, SESE_KIT } from './scene.js';
import { esc } from './dom.js';
import { getTheme } from './theme.js';

/** @typedef {import('../types').Career} Career */

/** Muñeco de tu jugador (el de la pista), para el Inicio. @param {Career} C */
export const playerFigure = C => `<svg class="fig" viewBox="-30 -90 60 96" aria-hidden="true">${spr(SESE_KIT, C.dorsal, '#f1c9a5', true)}</svg>`;

/** Carta resumen de tu jugador. @param {Career} C */
function playerCard(C) {
  const sp = K.specOf(C), T = TREE[C.pos];
  return `<div class="pcard">${playerFigure(C)}
    <div><b class="pname">${esc(C.name)} · #${esc(C.dorsal)}</b>
    <small>${esc(C.pos)} · SESE · ${LEAGUES[C.lg].name}</small>
    <small>Media <b>${Math.round(K.pav(C))}</b> · <span class="gold">★ ${wallet(C)}</span>${T && sp >= 0 ? ` · Especialización: ${esc(T[sp].name)}` : ''}</small></div></div>`;
}

/** Botón grande para jugar lo que toca (o seguir el partido a medias, o cerrar la temporada). @param {Career} C */
function playButton(C) {
  if (liveOf(C)) return `<button class="btn main play" data-go="start">▶ Continuar el partido</button>`;
  const f = SE.fixture(C);
  if (!f) return `<button class="btn main play" data-go="rest">Ver resultados y cerrar temporada</button>`;
  const opp = f.h === 'sese' ? f.a : f.h, home = f.h === 'sese';
  return `<div class="playrow"><button class="btn main play" data-go="start">▶ Jugar<small>vs ${esc(K.tName(opp))} · ${home ? 'en casa' : 'fuera'}</small></button>
    <button class="btn center sim" data-go="sim">Simular</button></div>`;
}

/** HTML del Inicio. @param {Career} C */
export function homeTab(C) {
  const s = SE.sea(C), games = (s.mine || []).filter(g => g.key);
  const w = games.filter(g => g.y > g.r).length;
  const buy = K.availableAtks(C).filter(a => K.buyable(C, a)).length;
  const card = (/** @type {string} */ tab, /** @type {string} */ icon, /** @type {string} */ title, /** @type {string} */ sub) =>
    `<button class="opt hcard" data-tab="${tab}"><span class="hico">${icon}</span><b>${title}</b><small>${sub}</small></button>`;
  return `${playerCard(C)}
   ${playButton(C)}
   ${C.st.gp === 0 ? '<p class="note">¿Primera vez? <button class="link" data-tab="ayuda">Cómo se juega</button></p>' : ''}
   <div class="hgrid">
    ${card('mapa', '🏀', 'Modo carrera', `Temporada ${s.n} · ${SE.myRank(C)}º · ${w}V–${games.length - w}D`)}
    ${card('jugador', '👤', 'Mi jugador', C.free ? `<span class="hl">+${C.free} punto${C.free > 1 ? 's' : ''} libre${C.free > 1 ? 's' : ''}</span>` : 'Ficha, estadísticas y palmarés')}
    ${TREE[C.pos] ? card('arbol', '🌳', 'Árbol', buy ? `<span class="hl">🔓 ${buy} para desbloquear</span>` : 'Tus movimientos por liga') : ''}
    ${card('liga', '🏆', 'Liga', `${LEAGUES[C.lg].name} · clasificación`)}
   </div>
   <button class="opt hcard wide" data-tab="opciones"><span class="hico">⚙️</span><b>Opciones</b><small>Copia de seguridad, cambiar de carrera, modo claro u oscuro, cómo se juega</small></button>`;
}

/** HTML de Opciones. */
export function optionsTab() {
  const t = getTheme();
  const th = (/** @type {string} */ k, /** @type {string} */ n) => `<button class="opt" data-theme-set="${k}" aria-pressed="${t === k}"><b>${n}</b></button>`;
  return `<h2>Opciones</h2>
   <label>Aspecto de la pantalla</label>
   <div class="pick three">${th('auto', 'Automático')}${th('light', 'Claro')}${th('dark', 'Oscuro')}</div>
   <p class="note tight">Automático sigue el modo de tu móvil.</p>
   <label>Tu carrera</label>
   <div class="pick">
    <button class="opt" data-go="backup"><b>💾 Copia de seguridad</b><small>Un código con toda tu carrera, para no perderla o pasarla a otro dispositivo</small></button>
    <button class="opt" data-go="slots"><b>🔄 Cambiar de carrera</b><small>Volver a la lista de carreras</small></button>
    <button class="opt" data-tab="ayuda"><b>❓ Cómo se juega</b><small>El partido, el plan, el árbol y las estrellas en un minuto</small></button>
   </div>
   <button class="btn center wide full mt10" data-tab="inicio">← Volver al inicio</button>`;
}

/** HTML de Cómo se juega. */
export function helpTab() {
  const sec = (/** @type {string} */ t, /** @type {string} */ p) => `<div class="opt help"><b>${t}</b><p class="tight">${p}</p></div>`;
  return `<h2>Cómo se juega</h2>
   <div class="pick">
   ${sec('🏀 El partido', 'Cuatro cuartos. Al empezar cada uno juega tu equipo solo; después llegan tus <b>posesiones clave</b>: eliges un movimiento y se suman puntos. Cada movimiento tiene <b>usos</b> limitados por partido; el tiro básico, infinitos.')}
   ${sec('📋 El plan de partido', 'Antes de jugar ves a la estrella rival y eliges tus 4 movimientos. Cada movimiento tiene <b>una ventaja y una debilidad</b>: en <span class="good">verde</span> lo que te favorece contra ese rival y en <span class="bad">rojo</span> lo que te perjudica. «Mucho Físico» o «mucha Defensa» es más que la media de las estrellas de tu liga.')}
   ${sec('👀 «Te lo esperan»', 'Si repites el mismo tipo de jugada, la defensa se la espera y aciertas menos. Alterna movimientos.')}
   ${sec('🛡️ Tu defensa', 'Al empezar eliges individual, zona o presión para todo el partido. Con un tiempo muerto puedes cambiarla.')}
   ${sec('🌳 El árbol', 'Tres facetas (columnas) y una fila por liga, de la 3ª FEB a la NBA. Un movimiento se abre al jugar en su liga, pide un atributo y el anterior de su faceta, y se paga con ★. Hasta la ACB puedes avanzar en las tres facetas; la <b>élite</b> (Euroliga y NBA), solo en una: tu especialización.')}
   ${sec('⭐ Las estrellas', '★ por ganar, ★★ por ganar de 10 o más y ★★★ si además dejas a la estrella rival en 0 con su ataque firma. Simular da como mucho ★.')}
   ${sec('📈 Subir de nivel', 'Tus atributos suben al usarlos y con los puntos libres de las victorias, hasta el techo de cada liga. Cuanto más usas un movimiento, más lo dominas (maestría).')}
   ${sec('🏆 Ascender', 'Liga de 6 equipos a doble vuelta; los 4 primeros juegan el playoff y el campeón asciende. Meta: llegar a la NBA y ganarla. Allí los rivales se refuerzan cada verano.')}
   </div>
   <button class="btn center wide full mt10" data-tab="inicio">← Volver al inicio</button>`;
}
