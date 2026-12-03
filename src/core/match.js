// @ts-check
// Motor del partido: probabilidades, tus ataques, el turno rival, cuartos y tiempos muertos.
// Sin DOM: la interfaz llama a estas funciones y luego pinta el estado (S).
// Cada jugada deja el texto en S.log y el efecto visual pendiente en S.fx.
import { ATK } from '../data/attacks.js';
import { PLANS } from '../data/positions.js';
import { DIFF } from '../data/difficulty.js';
import { teamEff, unlocked, sizeD, seseStr, share, applyXP, freeFor, addCareerStats, masteryB, masteryOf, starMean, roleOf } from './career.js';
import { recordMine } from './season.js';
import { shop, consumeBoosts, usesFor } from './shop.js';
import { R, rnd, clamp } from './rng.js';

/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Match} Match */
/** @typedef {import('../types').Attack} Attack */
/** @typedef {import('../types').Plan} Plan */

/** Crea el partido. boosts = mejoras de la tienda que quieres usar (se gastan del inventario).
 * @param {Career} C @param {string} teamId @param {boolean} home @param {string[]} [boosts] @returns {Match} */
export function newMatch(C, teamId, home, boosts = []) {
  const T = teamEff(C, teamId), used = consumeBoosts(C, boosts), on = /** @param {string} id */ id => used.includes(id);
  const atks = C.eq.map(id => ATK.find(a => a.id === id)).filter(/** @returns {a is Attack} */ a => !!a && unlocked(C, a))
    .concat(/** @type {Attack} */(ATK.find(a => a.id === 'bas')));
  const S = /** @type {Match} */({
    T, atks, P: Object.assign({ name: C.name, dorsal: C.dorsal }, C.attr), home,
    y: 0, r: 0, q: 1, yLeft: 0, rLeft: 0, usos: Object.fromEntries(atks.map(a => [a.id, a.id === 'bas' ? a.usos : usesFor(C, a.id) + (on('warm') ? 1 : 0)])),
    firma: T.star.usos, tm: 2 + (shop(C).tm ? 1 : 0) + (on('tmx') ? 1 : 0),
    plan: 'ind', rp: 'ind', heat: {}, bonus: false, presUsed: 0, boost: 0, fast: 0, rivalFast: 0, cut: 0, yourFast: 0, dreb: 0,
    lastCat: null, lastBg: [0, 0],
    st: { pts: 0, m2: 0, a2: 0, m3: 0, a3: 0, ftm: 0, fta: 0, ast: 0, reb: 0, to: 0 }, starPts: 0, log: [],
    xp: { tiro: 0, pase: 0, fin: 0, fis: 0, def: 0 }, busy: false, over: false, fx: null,
    maxUsos: {}, boosts: used, noFatigue: on('iso'), firmaPen: on('video') ? 12 : 0, clutch: on('talk') ? 6 : 0,
    early: on('warm') ? 5 : 0, teamEarly: on('warm') ? 2 : 0, teamLate: (on('iso') ? 3 : 0) + (on('talk') ? 4 : 0), oppPen: on('video') ? 1 : 0,
  });
  S.maxUsos = { ...S.usos };
  return S;
}

/** @param {Match} S @param {string} t */
export function say(S, t) { S.log.unshift(t); S.log = S.log.slice(0, 4); }
/** @param {Match} S */
const me = S => '#' + S.P.dorsal + ' ' + S.P.name;
/** @param {number} q */
export const qName = q => q <= 4 ? q + 'C' : 'Prórroga' + (q > 5 ? ' ' + (q - 4) : '');
/** @param {Match} S @param {Attack} a */
const attrVal = (S, a) => a.attr === 'pf' ? (S.P.pase + S.P.fin) / 2 : a.attr === 'ff' ? (S.P.fin + S.P.fis) / 2 : a.attr === 'tf' ? (S.P.tiro + S.P.fin) / 2 : S.P[a.attr];
/** Multiplicador de experiencia: más contra rivales buenos y en finales apretados. @param {Match} S */
const kXP = S => ((S.T.tiro + S.T.fin + S.T.def + S.T.fis) / 4 / 55) * (S.q >= 4 && Math.abs(S.y - S.r) <= 5 ? 1.5 : 1);
/** @param {Match} S @param {import('../types').AttrKey} k @param {number} v */
function addXP(S, k, v) { S.xp[k] = Math.min(15, S.xp[k] + v * kXP(S)); }
/** @param {Match} S */
const fatigue = S => S.q >= 4 && !S.noFatigue ? Math.max(0, 60 - S.P.fis) * 0.3 + S.presUsed * 1.5 : 0;

/** @param {Attack} a @returns {'in'|'out'|null} */
export const catOf = a => (a.sz || 0) < 0 ? 'in' : (a.sz || 0) > 0 ? 'out' : null;
/** Bonus de versatilidad (el alero, desde su papel). @param {Match} S @param {Career} C @param {Attack} a */
export const versB = (S, C, a) => { const c = catOf(a); return S.lastCat && c && c !== S.lastCat ? roleOf(C).vers : 0; };
/** Racha (v7, sobre todo el escolta): + % por cada canasta tuya seguida. @param {Match} S @param {Career} C */
export const hotB = (S, C) => roleOf(C).hot * Math.min(3, S.hot || 0);
/** Penalización por repetir: la defensa te lo espera. @param {Match} S @param {Attack} a */
export const readPen = (S, a) => Math.round(7 * ((S.heat || {})[a.mm || a.id] || 0));
/** Nombres de familia que no son el nombre de un movimiento. */
const FAMILY_TXT = /** @type {Record<string, string>} */({ post: 'juego de poste', sbk3: 'step back', pasp: 'cambio de ritmo', blkfb: 'robo y contraataque', semi: 'semigancho', fade4: 'fade away de espaldas', fadea: 'fade away' });
/** Qué tipo de jugada te leen con este movimiento (los de la misma familia se penalizan juntos). @param {Attack} a */
export const familyName = a => { const f = a.mm || a.id; return FAMILY_TXT[f] || (ATK.find(x => x.id === f)?.name || a.name).toLowerCase(); };
/** @param {Match} S @param {Career} C @param {Attack} a */
const myTO = (S, C, a) => { let t = a.to; if (S.rp === 'pres') t += Math.max(2, 10 - (S.P.pase - 50) * .2) * (1 - roleOf(C).pressRes); return t; };

/** Etiqueta de cada rasgo para la interfaz. */
export const TRAIT_TXT = { big: 'tamaño', small: 'tamaño', fis: 'Físico', def: 'Defensa' };

/** Cuánto pesa un rasgo de la estrella rival (0 si no se da). Positivo siempre: el signo lo pone good/bad.
 * @param {Career} C @param {import('../types').Star} star @param {import('../types').Trait} t */
export function traitAmount(C, star, t) {
  const dz = sizeD(C, star.pos);
  if (t === 'big') return DIFF.sizeW * Math.max(0, dz);
  if (t === 'small') return DIFF.sizeW * Math.max(0, -dz);
  const v = t === 'fis' ? (star.fis ?? 50) : star.def;
  return Math.min(DIFF.traitCap, DIFF.traitW * Math.max(0, v - starMean(C, t)));
}

/** Ventaja y debilidad de un movimiento contra esta estrella: [{t, v}] con v > 0 bueno y v < 0 malo.
 * Los ataques sin good/bad (posiciones ocultas) siguen con la regla antigua del tamaño.
 * @param {Career} C @param {import('../types').Star} star @param {Attack} a @returns {{t: string, v: number}[]} */
export function traitParts(C, star, a) {
  if (!a.good && !a.bad) {
    const dz = sizeD(C, star.pos); let mm = DIFF.sizeW * dz * (a.sz || 0); if (a.big && dz >= 3) mm += a.big;
    const v = Math.round(mm) || 0;
    return v ? [{ t: 'tamaño', v }] : [];
  }
  const out = [];
  // El tamaño pesa según el movimiento (un triple ±12 % contra un pívot, un tiro de media ±6 %), como antes de la v2.
  const k = /** @param {import('../types').Trait} t */ t => (t === 'big' || t === 'small') ? (Math.abs(a.sz || 0) || .5) : 1;
  if (a.good) { const v = Math.round(traitAmount(C, star, a.good) * k(a.good)); if (v) out.push({ t: TRAIT_TXT[a.good], v }); }
  if (a.bad) { const v = Math.round(traitAmount(C, star, a.bad) * k(a.bad)); if (v) out.push({ t: TRAIT_TXT[a.bad], v: -v }); }
  return out;
}
/** Suma de ventaja y debilidad contra la estrella del partido. @param {Match} S @param {Career} C @param {Attack} a */
export const traitB = (S, C, a) => traitParts(C, S.T.star, a).reduce((n, x) => n + x.v, 0);

/** Tu probabilidad de acierto con un ataque (8–88 %). @param {Match} S @param {Career} C @param {Attack} a */
export function myProb(S, C, a) {
  const oppDef = S.T.def * .6 + S.T.star.def * .4;
  let p = a.p + (attrVal(S, a) - 50) * DIFF.attrW - (oppDef - 50) * DIFF.defW;
  if (S.rp === 'zona') p += a.zona; if (S.rp === 'pres') p += a.pres;
  p -= readPen(S, a);
  p += traitB(S, C, a) + masteryB(C, a) + (S.home ? 2.5 : 0) + S.boost + S.yourFast + (S.dreb || 0) + versB(S, C, a) + hotB(S, C) + (S.q >= 4 ? S.clutch : S.q <= 2 ? S.early : 0) - fatigue(S);
  return Math.round(clamp(p, 8, 88));
}

/** Empieza el cuarto: defensa rival y posesiones clave. Los minutos simulados de los dos equipos se calculan
 * pero no se suman hasta settleBg, cuando ya has elegido tu defensa para este cuarto (v9).
 * @param {Match} S @param {Career} C @returns {{n:number}} */
export function startQuarter(S, C) {
  const T = S.T;
  const w = T.plan; let x = rnd(), acc = 0; S.rp = 'ind';
  for (const k of /** @type {Plan[]} */(['ind', 'zona', 'pres'])) { acc += w[k]; if (x < acc) { S.rp = k; break; } }
  S.bonus = S.q >= 3 && rnd() < .5;
  const n = S.q <= 4 ? (T.ritmo >= 5 ? 3 : 2) : 1; S.yLeft = n; S.rLeft = n;
  S.lastBg = [0, 0];
  if (S.q <= 4) {
    const teamBoost = S.q >= 4 ? S.teamLate : S.q <= 2 ? S.teamEarly : 0;
    const k = 14 + (T.ritmo - 4) * 2 - (T.ritmo >= 5 ? 1 : 0), avg = (T.tiro + T.pase + T.fin + T.fis + T.def) / 5; let by = 0, br = 0;
    const py = 42 + (seseStr(C) - 55) * .6 + (S.home ? 2 : 0) + teamBoost, pr = 42 + (avg - 55) * .6 + (S.home ? 0 : 2) - S.oppPen;
    for (let i = 0; i < k; i++) {
      if (R() < py) by += R() < 25 ? 3 : 2;
      if (R() < pr) br += R() < 30 ? 3 : 2;
    }
    // Menos lotería: cada equipo anota cerca de lo que le toca por su nivel (DIFF.bgLuck = parte del azar que queda).
    const ey = k * py / 100 * 2.25, er = k * pr / 100 * 2.3;
    by = Math.max(0, Math.round(ey + (by - ey) * DIFF.bgLuck));
    S.bgPend = { by, k, pr, luck: (br - er) * DIFF.bgLuck, share: share(C) };
  }
  if (S.q > 1) {
    adaptFoco(S);
    const c = [`${qName(S.q)} · ${S.y}–${S.r}`];
    c.push({ ind: 'el rival defiende individual', zona: 'el rival defiende en zona', pres: 'el rival presiona a toda pista' }[S.rp]);
    if (S.bonus) c.push('bonus'); if (S.q >= 4) c.push('cansancio');
    say(S, c.join(' · ') + '.');
  }
  return { n };
}

/** Cuánto frena cada defensa el ataque del rival (v9): la individual cierra a los tiradores, la zona cierra dentro
 * y la presión castiga a los que pasan mal. Positivo = le frena. @param {import('../types').Team} T */
export function defFit(T) {
  const lean = T.tiro - T.fin + (T.star.near ? -DIFF.foco.starLean : DIFF.foco.starLean);
  return { ind: lean, zona: -lean, pres: (T.tiro + T.fin) / 2 - T.pase };
}
/** Las defensas de la que más le frena a la que menos. @param {import('../types').Team} T @returns {Plan[]} */
const fitOrder = T => { const F = defFit(T); return /** @type {Plan[]} */(['ind', 'zona', 'pres']).sort((a, b) => F[b] - F[a]); };
/** Etiqueta del ataque rival que se ve en la previa: la defensa que más le frena (v9). @param {import('../types').Team} T */
export const rivalTag = T => fitOrder(T)[0];
/** Cómo se lee cada etiqueta en pantalla. */
export const TAG_TXT = { ind: 'tira mucho de fuera', zona: 'juega dentro', pres: 'pierde balones' };
/** Lo que se ve al acabar un cuarto en que no frenaste su foco. */
export const SEEN_TXT = { ind: 'Os están haciendo daño desde fuera.', zona: 'Os están haciendo daño por dentro.', pres: 'Mueven el balón a placer: no les forzáis pérdidas.' };
/** Foco oculto del rival en este partido: el de su etiqueta en DIFF.foco.tag % de los partidos. @param {import('../types').Team} T @returns {Plan} */
function pickFoco(T) {
  const o = fitOrder(T), x = rnd(), t = DIFF.foco.tag;
  return x < t ? o[0] : x < t + (100 - t) * .7 ? o[1] : o[2];
}
/** Suma los minutos simulados del cuarto con tu defensa ya elegida. Si no frenas su foco, el rival acierta
 * DIFF.foco.miss puntos más. Deja en S.seen lo que verás al acabar el cuarto. @param {Match} S */
export function settleBg(S) {
  const b = S.bgPend; if (!b) return; S.bgPend = null;
  if (!S.foco) S.foco = pickFoco(S.T);
  const hit = S.plan === S.foco, pr = b.pr + (hit ? 0 : DIFF.foco.miss);
  const br = Math.max(0, Math.round(b.k * pr / 100 * 2.3 + b.luck));
  if (S.plan === 'pres') S.presUsed++;
  S.y += b.by; S.r += br; S.lastBg = [b.by, br]; S.st.bg = (S.st.bg || 0) + Math.round(b.by * b.share);
  S.seen = hit ? 'ok' : S.foco; S.held = hit ? (S.held || 0) + 1 : 0;
  say(S, `Primeros minutos: SESE +${b.by}, ${S.T.name} +${br}.`);
}
/** Al empezar un cuarto: si llevas frenado su foco, el rival puede cambiarlo, sin avisar (DIFF.foco.adapt). @param {Match} S */
function adaptFoco(S) {
  if (!S.foco || !S.held || rnd() >= DIFF.foco.adapt) return;
  S.foco = fitOrder(S.T).filter(k => k !== S.foco)[0]; S.held = 0;
}
/** Defensa para el cuarto que empieza (gratis, antes de sus minutos simulados). @param {Match} S @param {Plan} k */
export function quarterPlan(S, k) {
  if (!S.bgPend || S.over) return false;
  if (k !== S.plan) say(S, `Cambiáis a defensa ${PLANS[k].toLowerCase()}.`);
  S.plan = k; return true;
}
/** Defensa elegida al empezar. @param {Match} S @param {Plan} k */
export function choosePlan(S, k) { S.plan = k; S.planSet = true; say(S, `Empezáis defendiendo en ${PLANS[k].toLowerCase()}.`); }

/** ¿Puedes atacar ahora? @param {Match} S */
export const canAct = S => !S.busy && !S.over && S.yLeft > 0;
/** Usos con los que empezó el partido (incluye mejoras). @param {Match} S @param {Attack} a */
export const maxUses = (S, a) => S.maxUsos[a.id];
/** Usos restantes (Infinity para el tiro básico). @param {Match} S @param {Attack} a */
export const usesLeft = (S, a) => a.id === 'bas' ? Infinity : S.usos[a.id];

/** Tu ataque. mode = 'pass' | 'self' para los ataques con lectura. Devuelve false si no se puede.
 * Después hay que llamar a rivalTurn. @param {Match} S @param {Career} C @param {Attack} a @param {string} [mode] */
export function shoot(S, C, a, mode) {
  if (!canAct(S)) return false;
  settleBg(S);
  if (a.id !== 'bas' && S.usos[a.id] <= 0) return false;
  if (a.id !== 'bas') { S.usos[a.id]--; S.used = S.used || {}; S.used[a.id] = (S.used[a.id] || 0) + 1; }
  S.busy = true; S.yLeft--; S.fx = { s: 'y', v0: S.y, to: false };
  const p = myProb(S, C, a), usedBoost = S.boost > 0;
  const fam = a.mm || a.id; for (const k in S.heat) S.heat[k] = Math.max(0, S.heat[k] - .5); S.heat[fam] = (S.heat[fam] || 0) + 1;
  S.boost = 0; S.yourFast = 0; S.dreb = 0; const cat = catOf(a); if (cat) S.lastCat = cat;
  const nm = a.name.toLowerCase();
  if (R() < myTO(S, C, a)) { S.hot = 0; S.fx.to = true; S.st.to++; S.rivalFast = 15; say(S, `${me(S)} intenta ${nm}… ¡pérdida! Contraataque rival.`); return true; }
  const made = R() < p + (a.read && mode === 'pass' ? 4 : 0);
  const passMode = a.pass || (a.read ? mode === 'pass' : a.split && R() < 50);
  if (passMode) {
    if (made) { const b = roleOf(C).astB; S.y += 2; S.st.ast++; S.boost = b; addXP(S, 'pase', 3); say(S, `${me(S)} — ${nm}: ¡canasta y asistencia! Tu próximo ataque, +${b} %.`); }
    else { addXP(S, 'pase', 1); say(S, `${me(S)} — ${nm}: buen pase, pero falla el compañero.`); offReb(S, C); }
    return true;
  }
  const xk = a.attr === 'pf' || a.attr === 'ff' || a.attr === 'tf' ? 'fin' : a.attr;
  if (a.pts === 3) S.st.a3++; else S.st.a2++;
  if (made) {
    if (a.pts === 3) S.st.m3++; else S.st.m2++;
    S.hot = Math.min(3, (S.hot || 0) + 1);
    const hb = hotB(S, C);
    S.y += a.pts; S.st.pts += a.pts; addXP(S, xk, 3);
    let t = `${me(S)} — ${nm}: ¡${a.pts === 3 ? 'triple' : 'canasta'}!` + (usedBoost ? ' (con ventaja de base)' : '') + (S.hot >= 2 && hb ? ` ¡En racha! +${hb} % en la siguiente.` : '');
    if (R() < a.foul) { addXP(S, 'fis', 2); const m = ft(S, 1); t += m ? ' ¡2+1!' : ' Falla el adicional.'; }
    say(S, t);
  } else {
    S.hot = 0; addXP(S, xk, 1);
    if (S.bonus && a.pts === 2 && R() < 25) { addXP(S, 'fis', 2); const m = ft(S, 2); say(S, `${me(S)} recibe falta en ${nm}: ${m} de 2 tiros libres.`); }
    else { say(S, `${me(S)} — ${nm}: falla.`); offReb(S, C); }
  }
  return true;
}
/** Tiros libres. @param {Match} S @param {number} n */
function ft(S, n) {
  let m = 0;
  for (let i = 0; i < n; i++) { S.st.fta++; if (R() < clamp(60 + (S.P.tiro - 50) * .5, 30, 92)) { m++; S.st.ftm++; } }
  if (m) { S.y += m; S.st.pts += m; }
  return m;
}
/** Rebote ofensivo tras tu fallo. @param {Match} S @param {Career} C */
function offReb(S, C) {
  const role = roleOf(C);
  if (R() < 13 + (S.P.fis - 50) * .2 + role.oreb) {
    const mine = R() < role.orebMine; if (mine) { S.st.reb++; addXP(S, 'fis', 2); }
    const ok = R() < 45; if (ok) S.y += 2;
    say(S, `Rebote ofensivo ${mine ? 'de ' + me(S) : 'del SESE'}: ${ok ? '¡segunda oportunidad anotada!' : 'pero no entra.'}`);
  }
}

/** Turno del rival: elige ataque (triple, penetración, poste, tiro o su firma) y lo resuelve.
 * @param {Match} S @param {Career} C */
export function rivalTurn(S, C) {
  if (S.over) return;
  settleBg(S);
  const T = S.T, late = S.q >= 4 && S.rLeft <= 2, diff = S.r - S.y;
  /** @type {Record<string, number>} */
  const w = { triple: T.tiro, pen: T.fin, poste: T.fis * .6 + T.fin * .4, bas: 20, firma: S.firma > 0 ? 38 : 0 };
  if (late && diff < -2) { w.triple *= 2.5; w.firma *= 1.5; }
  if (late && diff > 0) { w.triple *= .5; w.bas *= 2; }
  const tot = Object.values(w).reduce((s, v) => s + v, 0); let x = rnd() * tot, type = 'bas';
  for (const k in w) { x -= w[k]; if (x <= 0) { type = k; break; } }
  S.rLeft--; S.fx = { s: 'r', v0: S.r, to: false };
  /** @type {Record<string, number>} */ const base = { triple: 34, pen: 50, poste: 48, bas: 40 };
  /** @type {Record<string, import('../types').AttrKey>} */ const attrOf = { triple: 'tiro', pen: 'fin', poste: 'fin', bas: 'tiro' };
  const firma = type === 'firma', star = T.star, role = roleOf(C);
  let pts = type === 'triple' ? 3 : 2, p, near, label;
  if (firma) {
    S.firma--; near = star.near; pts = star.pts; p = star.p; label = `${star.name} — ${star.firma}`;
    if (star.creator && rnd() < .5) { pts = 3; p = 42; near = false; label = `${star.name} saca el balón desde el poste para un triple`; }
  } else {
    p = base[type] + (T[attrOf[type]] - 50) * .4; near = type === 'pen' || type === 'poste';
    label = { triple: 'triple', pen: 'penetración', poste: 'juego al poste', bas: 'tiro de media' }[type];
  }
  const d = (S.P.def - 50) * (firma ? .5 : S.plan === 'ind' ? .3 : .15);
  let eff = 0, to = clamp(6 + (55 - T.pase) * .15, 2, 15);
  if (S.plan === 'zona') eff = near ? -10 : 7;
  if (S.plan === 'pres') { to += 10; eff = 4; }
  if (firma && star.hard) eff *= .4;
  if (firma) {
    const dz = sizeD(C, star.pos); if (near) eff += DIFF.sizeW * dz; else if (dz < 0) eff -= DIFF.sizeW * dz;
    eff -= S.firmaPen;
    eff -= role.sigCut;
  } else if (type === 'triple' || type === 'pen') eff -= role.perim;
  if (near) eff -= role.rimCut;
  to += role.steal;
  p = clamp(p - d + eff + (S.home ? 0 : 2.5) + S.rivalFast - S.cut - S.oppPen, 8, 88);
  S.rivalFast = 0; S.cut = 0;
  const who = firma ? '' : T.name + ': ';
  if (R() < to) { S.fx.to = true; S.yourFast = 10; say(S, `${who}${label}… ¡pérdida! Robo para el SESE (+10 % en tu próximo ataque).`); addXP(S, 'def', 1.5); }
  else if (R() < p) { S.r += pts; if (firma) S.starPts += pts; say(S, `${who}${label}: ${pts === 3 ? '¡triple!' : 'canasta.'}`); }
  else {
    addXP(S, 'def', 1.5);
    const orc = 22 + (T.fis - 50) * .3 + (star.reb || 0) - role.orcCut;
    if (R() < orc) { const ok = R() < 45; if (ok) S.r += 2; say(S, `${who}${label}: falla, pero ${star.reb ? star.name + ' coge' : 'cogen'} el rebote ofensivo${ok ? ' y anotan.' : '. No entra.'}`); }
    else {
      const mine = R() < role.dreb + (S.P.fis - 50) * .2;
      if (mine) { S.st.reb++; addXP(S, 'fis', 2); if (role.drebB) S.dreb = role.drebB; }
      say(S, `${who}${label}: falla. Rebote ${mine ? 'de ' + me(S) : 'del SESE'}.${mine && role.drebB ? ` Sales corriendo: +${role.drebB} % en tu ataque.` : ''}`);
    }
  }
  S.busy = false;
}

/** ¿Se han jugado todas las posesiones del cuarto? @param {Match} S */
export const quarterDone = S => S.yLeft <= 0 && S.rLeft <= 0;
/** Cierra el cuarto. Devuelve 'over' si el partido ha terminado; si no, empieza el siguiente.
 * @param {Match} S @param {Career} C @returns {'over'|'next'} */
export function endQuarter(S, C) {
  settleBg(S);
  if (S.q >= 4 && S.y !== S.r) { S.over = true; return 'over'; }
  S.q++; startQuarter(S, C); return 'next';
}

/** Tiempo muerto: 'uso' recupera un uso, 'cut' corta la racha. @param {Match} S @param {'uso'|'cut'} kind */
export function timeout(S, kind) {
  if (S.tm <= 0 || S.busy || S.over) return false;
  S.tm--;
  if (kind === 'uso') {
    const a = S.atks.filter(a => a.id !== 'bas').sort((a, b) => S.usos[a.id] / maxUses(S, a) - S.usos[b.id] / maxUses(S, b))[0];
    S.usos[a.id] = Math.min(maxUses(S, a), S.usos[a.id] + 1); say(S, `Tiempo muerto: recuperas 1 uso de ${a.name.toLowerCase()}.`);
  } else { S.cut = 12; say(S, 'Tiempo muerto para cortar la racha: el próximo ataque rival, −12 %.'); }
  return true;
}
/** Tiempo muerto para cambiar de defensa. @param {Match} S @param {Plan} k */
export function changePlan(S, k) {
  if (S.tm <= 0) return false;
  S.tm--; S.plan = k; say(S, `Tiempo muerto: cambiáis a defensa ${PLANS[k].toLowerCase()}.`);
  return true;
}

/** Aplica el partido terminado a la carrera (experiencia, puntos libres, estadísticas y jornada).
 * @param {Match} S @param {Career} C */
export function finishMatch(S, C) {
  S.over = true; C.live = null;
  const win = S.y > S.r, opp = S.T.id;
  const pr = applyXP(C, S.xp), free = freeFor(C, win, S.y - S.r, opp); C.free += free;
  const pts = addCareerStats(C, S.st, win, opp);
  // v5: récord de puntos en un partido (solo jugados: los simulados son una estimación).
  if (C.sea && pts > 0 && (!C.best || pts > C.best.pts)) C.best = { pts, opp: S.T.name, lg: C.lg, n: C.sea.n };
  const rec = recordMine(C, S.y, S.r, { starPts: S.starPts });
  // Maestría: los usos de este partido se suman a la carrera (los simulados no pasan por aquí).
  const uses = (C.moves = C.moves || { owned: [] }).uses = C.moves.uses || {};
  /** @type {{a: Attack, lvl: number}[]} */ const mastery = [];
  for (const [id, n] of Object.entries(S.used || {})) {
    const before = masteryOf(C, id); uses[id] = (uses[id] || 0) + n;
    const after = masteryOf(C, id), a = ATK.find(x => x.id === id);
    if (after > before && a) mastery.push({ a, lvl: after });
  }
  return { win, pts, pr, free, rec, mastery };
}

/** Elección automática (mejor valor esperado). La usan las pruebas y la simulación de equilibrio.
 * @param {Match} S @param {Career} C */
export function autoPick(S, C) {
  return S.atks.filter(a => usesLeft(S, a) > 0).sort((x, y) => myProb(S, C, y) * y.pts - myProb(S, C, x) * x.pts)[0];
}
/** Juega un partido entero sin interfaz (pruebas y equilibrio). Sin plan, defiende como un jugador atento (v9):
 * empieza con la defensa que pide la etiqueta del rival y, si el resumen del cuarto dice qué os hace daño, cambia.
 * Con plan, mantiene esa defensa todo el partido. @param {Match} S @param {Career} C @param {Plan} [plan] */
export function autoplay(S, C, plan) {
  startQuarter(S, C); choosePlan(S, plan || rivalTag(S.T));
  for (let it = 0; it < 400 && !S.over; it++) {
    if (canAct(S)) { shoot(S, C, autoPick(S, C), 'pass'); rivalTurn(S, C); }
    else if (quarterDone(S)) { if (endQuarter(S, C) === 'next' && !plan && S.seen && S.seen !== 'ok') quarterPlan(S, S.seen); }
    else if (S.rLeft > 0) rivalTurn(S, C);
  }
  return S;
}
