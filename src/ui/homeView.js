// @ts-check
// v5 · Inicio (menú principal), Opciones y Cómo se juega. v6: aspecto de videojuego. Solo pinta: no decide reglas.
import { LEAGUES, findTeam } from '../data/teams.js';
import { TREE } from '../data/tree.js';
import * as K from '../core/career.js';
import * as SE from '../core/season.js';
import { wallet } from '../core/shop.js';
import { liveOf } from '../core/live.js';
import { ageOf } from '../core/age.js';
import { AGE } from '../data/age.js';
import { drawPlayer, SESE_KIT } from './scene.js';
import { esc } from './dom.js';
import { getTheme } from './theme.js';
import { ratingPlate, crest, ico, secHero } from './parts.js';

/** @typedef {import('../types').Career} Career */

/** Tu jugador dibujado con el muñeco de la pista (contrato de scene.js: drawPlayer).
 * @param {{dorsal: number|string, look?: object}} C @param {'stand'|'dribble'|'shoot'|'dunk'} [pose] @param {string} [cls] */
export const playerFigure = (C, pose = 'stand', cls = 'fig') =>
  `<svg class="${cls}" viewBox="-44 -106 88 112" aria-hidden="true">${drawPlayer({ kit: SESE_KIT, num: C.dorsal, look: /** @type {any} */(C).look, ball: pose !== 'stand', pose })}</svg>`;

/** Escudo y nombre de un equipo (el SESE con sus colores). @param {string} id */
export const teamCrest = id => id === 'sese' ? crest(SESE_KIT, 'SESE') : crest(findTeam(id).col, findTeam(id).short);

/** Héroe del Inicio: tu jugador grande, su media y la liga. @param {Career} C */
function hero(C) {
  const sp = K.specOf(C), T = TREE[C.pos];
  return `<section class="hero">
    <div class="hero-fig">${playerFigure(C, 'dribble')}</div>
    <div class="hero-info">
     <span class="kick">SESE · ${LEAGUES[C.lg].name}</span>
     <b class="pname" style="--n:${Math.max(5, C.name.length)}">${esc(C.name)}</b>
     <span class="pnum">#${esc(C.dorsal)} · ${esc(C.pos)} · <span class="nw">${ageOf(C)} años</span></span>
     <div class="hero-meta">${ratingPlate(K.ovr(C))}<span class="starchip">★ ${wallet(C)}</span></div>
     ${T && sp >= 0 ? `<span class="spec">Especialización · ${esc(T[sp].name)}</span>` : ''}
    </div></section>`;
}

/** Botón enorme para jugar lo que toca (o seguir el partido a medias, o cerrar la temporada). @param {Career} C */
function playButton(C) {
  const f = SE.fixture(C), L = liveOf(C);
  if (!f) return `<div class="playrow"><button class="playbig" data-go="rest"><span class="pb-k">Temporada ${SE.sea(C).n}</span>
    <span class="pb-t">Cerrar temporada</span><span class="pb-vs"><span>Ver los resultados que faltan</span></span></button></div>`;
  const opp = f.h === 'sese' ? f.a : f.h, home = f.h === 'sese';
  return `<div class="playrow"><button class="playbig" data-go="start">
     <span class="pb-k">${L ? `Partido a medias · ${L.S.y}–${L.S.r}` : `${esc(f.label)} · ${home ? 'en casa' : 'fuera'}`}</span>
     <span class="pb-t">${ico('play', 'fill')} ${L ? 'Continuar' : 'Jugar'}</span>
     <span class="pb-vs">${teamCrest(opp)}<span>vs ${esc(K.tName(opp))}</span></span></button>
    ${L ? '' : `<button class="simbtn" data-go="sim">${ico('sim', 'fill')}<span>Simular</span></button>`}</div>`;
}

/** Mosaico grande del menú. @param {string} tab @param {Parameters<typeof ico>[0]} icon @param {string} title @param {string} sub @param {string} cls */
const tile = (tab, icon, title, sub, cls) =>
  `<button class="tile ${cls}" data-tab="${tab}"><span class="tile-ico">${ico(icon)}</span><b>${title}</b><small>${sub}</small></button>`;

/** HTML del Inicio. @param {Career} C */
export function homeTab(C) {
  const s = SE.sea(C), games = (s.mine || []).filter(g => g.key);
  const w = games.filter(g => g.y > g.r).length;
  const buy = K.availableAtks(C).filter(a => K.buyable(C, a)).length;
  return `<div class="home">
   <div class="home-main">${hero(C)}${playButton(C)}
   ${C.st.gp === 0 ? '<p class="note first">¿Primera vez? <button class="link" data-tab="ayuda">Cómo se juega</button> · <button class="link" data-tab="guia">Tu posición</button></p>' : ''}</div>
   <div class="tiles">
    ${tile('mapa', 'ball', 'Modo carrera', `Temporada ${s.n} · <span class="nw">${games.length ? `${SE.myRank(C)}º · ${w}–${games.length - w}` : 'por empezar'}</span>`, 'tl-orange tl-big')}
    ${tile('jugador', 'player', 'Mi jugador', C.free ? `<span class="hot">+${C.free} punto${C.free > 1 ? 's' : ''} libre${C.free > 1 ? 's' : ''}</span>` : 'Ficha, estadísticas, palmarés y aspecto', 'tl-blue')}
    ${TREE[C.pos] ? tile('arbol', 'tree', 'Árbol', buy ? `<span class="hot">${buy} para desbloquear</span>` : 'Tus movimientos por liga', 'tl-green') : ''}
    ${tile('liga', 'trophy', 'Liga', `${LEAGUES[C.lg].name} · clasificación`, 'tl-gold')}
    ${tile('opciones', 'gear', 'Opciones', 'Copia de seguridad, cambiar de carrera, modo claro u oscuro, cómo se juega', 'tl-grey')}
    ${tile('guia', 'help', 'Guía', 'Las cinco posiciones: qué hace cada una', 'tl-grey')}
   </div>${strip(C)}</div>`;
}

/** Ordenador: tira con los últimos resultados y los próximos rivales (rellena el hueco de abajo). @param {Career} C */
function strip(C) {
  const nodes = SE.mapNodes(C).filter(n => n.opp && n.status !== 'out'), cur = nodes.findIndex(n => n.status !== 'done');
  const from = Math.max(0, Math.min((cur < 0 ? nodes.length : cur) - 2, nodes.length - 6));
  const cards = nodes.slice(from, from + 6).map(n => {
    const g = n.game, opp = /** @type {string} */(n.opp);
    const res = g ? `<b class="${g.y > g.r ? 'good' : 'bad'}">${g.y > g.r ? 'V' : 'D'} ${g.y}–${g.r}</b>` : `<b>${n.home ? 'En casa' : 'Fuera'}</b>`;
    return `<div class="gm${n.status === 'current' ? ' now' : ''}${g ? ' done' : ''}"><span class="kick">${esc(n.label)}</span>${teamCrest(opp)}<span class="gm-n">${esc(findTeam(opp).short)}</span>${res}</div>`;
  }).join('');
  return cards ? `<section class="strip"><label>Calendario</label><div class="gms">${cards}</div></section>` : '';
}

/** Fila de opción con icono. @param {string} attrs @param {Parameters<typeof ico>[0]} icon @param {string} title @param {string} sub */
const optRow = (attrs, icon, title, sub) => `<button class="opt orow" ${attrs}><span class="orow-ico">${ico(icon)}</span><span><b>${title}</b><small>${sub}</small></span></button>`;

/** HTML de Opciones. */
export function optionsTab() {
  const t = getTheme();
  const th = (/** @type {string} */ k, /** @type {string} */ n) => `<button class="opt" data-theme-set="${k}" aria-pressed="${t === k}"><b>${n}</b></button>`;
  return `<div class="panel-col">${secHero('gear', 'Ajustes', 'Tu carrera, tu copia de seguridad y cómo se ve el juego')}
   <label>Aspecto de la pantalla</label>
   <div class="pick three">${th('auto', 'Automático')}${th('light', 'Claro')}${th('dark', 'Oscuro')}</div>
   <p class="note tight">Automático sigue el modo de tu móvil.</p>
   <label>Tu carrera</label>
   <div class="pick">
    ${optRow('data-go="backup"', 'save', 'Copia de seguridad', 'Un código con toda tu carrera, para no perderla o pasarla a otro dispositivo')}
    ${optRow('data-go="slots"', 'swap', 'Cambiar de carrera', 'Volver a la lista de carreras')}
    ${optRow('data-tab="ayuda"', 'help', 'Cómo se juega', 'El partido, el plan, el árbol y las estrellas en un minuto')}
    ${optRow('data-tab="guia"', 'player', 'Guía de posiciones', 'Qué hace cada posición, sus puntos fuertes y débiles y sus perfiles')}
   </div>
   <button class="btn back" data-tab="inicio">${ico('back')} Volver al inicio</button></div>`;
}

/** HTML de Cómo se juega. */
export function helpTab() {
  const sec = (/** @type {Parameters<typeof ico>[0]} */ i, /** @type {string} */ t, /** @type {string} */ p) =>
    `<div class="opt help"><span class="orow-ico">${ico(i)}</span><div><b>${t}</b><p class="tight">${p}</p></div></div>`;
  return `${secHero('help', 'En un minuto', 'Lo básico para jugar, ganar estrellas y ascender hasta la NBA')}<div class="helpgrid">
   ${sec('ball', 'El partido', 'Cuatro cuartos. Al empezar cada uno juega tu equipo solo; después llegan tus <b>posesiones clave</b>: eliges un movimiento y se suman puntos. Cada movimiento tiene <b>usos</b> limitados por partido; el tiro básico, infinitos.')}
   ${sec('plan', 'El plan de partido', 'Antes de jugar ves a la estrella rival y eliges tus 4 movimientos. Cada movimiento tiene <b>una ventaja y una debilidad</b>: en <span class="good">verde</span> lo que te favorece contra ese rival y en <span class="bad">rojo</span> lo que te perjudica. «Mucho Físico» o «mucha Defensa» es más que la media de las estrellas de tu liga.')}
   ${sec('player', 'Tu posición', 'Cada posición juega distinto: el base hace mejores a los demás, el escolta entra en racha y frena a la estrella, el alero gana por variar, el ala-pívot rebotea para correr y el pívot manda en la zona. <button class="link" data-tab="guia">Ver la guía de posiciones</button>.')}
   ${sec('target', 'Cada posesión', 'Encima de tus jugadas ves lo que hace la defensa: <b>cierran la pintura</b> (mejor desde fuera), <b>te saltan al tiro</b> (mejor por dentro), <b>te doblan</b> (mejor pasar; solo si llevas algún movimiento de pase) o defensa normal. El % ya lo cuenta, con ▲ o ▼. Guarda usos: lo mejor puede hacerte falta al final.')}
   ${sec('eye', '«Te lo esperan»', 'Si repites el mismo tipo de jugada, la defensa se la espera y aciertas menos. Alterna movimientos.')}
   ${sec('shield', 'Tu defensa', 'Al empezar eliges individual, zona o presión para todo el partido. Con un tiempo muerto puedes cambiarla.')}
   ${sec('tree', 'El árbol', 'Tres facetas (columnas) y una fila por liga, de la 3ª FEB a la NBA. Un movimiento se abre al jugar en su liga, pide un atributo y el anterior de su faceta, y se paga con ★. Hasta la ACB puedes avanzar en las tres facetas; la <b>élite</b> (Euroliga y NBA), solo en una: tu especialización, que además te da una ventaja en el partido.')}
   ${sec('star', 'Las estrellas', '★ por ganar, ★★ por ganar de 10 o más y ★★★ si además dejas a la estrella rival en 0 con su ataque firma. Simular da como mucho ★.')}
   ${sec('up', 'Subir de nivel', 'Tus atributos suben al usarlos y con los puntos libres de las victorias, hasta el techo de cada liga. Cuanto más usas un movimiento, más lo dominas (maestría).')}
   ${sec('trophy', 'Ascender', 'Liga de 6 equipos a doble vuelta; los 4 primeros juegan el playoff y el campeón asciende. Meta: llegar a la NBA y ganarla. Allí los rivales se refuerzan cada verano.')}
   ${sec('sim', 'La edad', `Empiezas con ${AGE.start} años y cada temporada es uno más. Desde los ${AGE.decline} tu techo baja cada verano: más en Físico, Finalización y Defensa, menos en Tiro y Pase. Tus movimientos los conservas. En la pretemporada puedes <b>cuidarte</b>: ${AGE.care} puntos libres evitan que baje un atributo (como mucho ${AGE.careMax} cada verano). Desde entonces, en cada pretemporada puedes <b>retirarte</b> y entrar en el Salón de la fama; a los ${AGE.retire} es obligatorio.`)}
   </div>
   <button class="btn back" data-tab="inicio">${ico('back')} Volver al inicio</button>`;
}
