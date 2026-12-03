// @ts-check
// v6 · Arte de pista: el muñeco (drawPlayer), la pista en perspectiva con público y luces, y las animaciones de cada jugada.
// Solo pinta: lee el estado del partido (S) y el efecto pendiente (S.fx), nunca decide reglas.
import { SIZE } from '../data/positions.js';
import { $, esc } from './dom.js';

/** @typedef {import('../types').Match} Match */
/** @typedef {import('../types').Career} Career */
/** @typedef {import('../types').Team} Team */
/** @typedef {import('../types').Attack} Attack */
/** @typedef {'stand'|'dribble'|'shoot'|'dunk'|'defend'} Pose */
/** @typedef {[number, number]} Pt */

export const SESE_KIT = /** @type {[string,string]} */(['#1f4fa3', '#fff']);
/** Tonos de piel (de claro a oscuro). */
const SKIN = ['#f1c9a5', '#e0ac85', '#c98e62', '#a86f48', '#8d5a3b', '#5f3b26'];

/* ---------- Colores ---------- */

/** '#abc' o '#aabbcc' → [r,g,b]. @param {string} c @returns {number[]} */
function rgb(c) {
  let h = String(c || '#000').replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0);
}
/** Mezcla a con b (t = 0 → a, 1 → b). @param {string} a @param {string} b @param {number} t */
function mix(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
/** Luminosidad aproximada (0 oscuro … 1 claro). @param {string} c */
const lum = c => { const [r, g, b] = rgb(c); return (r * .3 + g * .59 + b * .11) / 255; };
/** Distancia entre dos colores (para no repetir el azul del SESE). @param {string} a @param {string} b */
function colorDist(a, b) { const A = rgb(a), B = rgb(b); return Math.hypot(...A.map((v, i) => v - B[i])); }

/* ---------- El muñeco ---------- */

/** Aspecto por defecto del jugador (contrato con la personalización; ver docs/historia/v6-videojuego.md). */
export const DEFAULT_LOOK = { skin: '#f1c9a5', hair: 'short', hairColor: '#2a1d14', beard: false, band: false, wrist: false, sleeve: false, shoes: '#f4f1ea' };

/** Proporciones del muñeco (v9 · «cabezón»): K = alto del cuerpo, HEAD = tamaño de la cabeza, W = grosor de brazos y piernas.
 * La cabeza grande hace que se lea bien en el móvil; el cuerpo se dibuja en coordenadas de la tabla y se encoge con K. */
const K = .8, HEAD = 1.62, W = 1.16;

/** Brazos de cada postura (hombro, codo, mano), en coordenadas del tronco; c = cuánto se agacha; lift = salto.
 * Al tirar y al machacar las manos suben más, para no taparle la cara a la cabeza grande.
 * @type {Record<Pose, {c:number, lift:number, lean:number, R:Pt[], L:Pt[], ball:Pt, hold:boolean, legs:Pt[][]}>} */
const POSE = {
  stand: { c: 3, lift: 0, lean: -1, R: [[13, -68], [17.5, -57], [17, -46]], L: [[-13, -68], [-17, -57.5], [-15.8, -46.5]], ball: [17.5, -42], hold: true,
    legs: [[[-6, -37], [-9.5, -21.5], [-10.5, -6]], [[6, -37], [10, -22], [13, -6]]] },
  dribble: { c: 5, lift: 0, lean: 3, R: [[13, -68], [20, -56], [23, -43]], L: [[-13, -68], [-20, -60], [-25, -51]], ball: [24, -13], hold: false,
    legs: [[[-6, -35], [-12, -21], [-11, -6]], [[6, -35], [11, -22], [12, -6]]] },
  defend: { c: 7, lift: 0, lean: 0, R: [[13, -68], [23, -63], [26, -81]], L: [[-13, -68], [-23, -60], [-31, -55]], ball: [0, 0], hold: false,
    legs: [[[-6, -33], [-14, -21], [-15, -6]], [[6, -33], [14, -21], [15, -6]]] },
  shoot: { c: 1, lift: 0, lean: 0, R: [[12.5, -68], [16, -90], [6.5, -110]], L: [[-12.5, -68], [-12, -89], [-2, -110.5]], ball: [3, -124], hold: true,
    legs: [[[-6, -39], [-7, -22], [-7, -7]], [[6, -39], [7.5, -22], [7.5, -7]]] },
  dunk: { c: 0, lift: 4, lean: 0, R: [[12.5, -68], [14, -90], [11, -109]], L: [[-12.5, -68], [-19, -59], [-22, -50]], ball: [11.5, -122], hold: true,
    legs: [[[-6, -44], [-10, -28], [-12.5, -14]], [[6, -44], [8, -31], [4.5, -18]]] },
};

/** Redondea a 2 decimales (SVG más corto). @param {number} n */
const f = n => +n.toFixed(2);

/** Dónde queda el balón en cada postura (coordenadas del muñeco a tamaño 1). @param {Pose} p @returns {Pt} */
export function ballAt(p) {
  const P = POSE[p] || POSE.stand;
  return p === 'dribble' ? [P.ball[0], f(P.ball[1] * K)] : [P.ball[0], f((P.ball[1] + P.c - P.lift) * K)];
}

const OL = '#0b0f17'; // contorno de los dibujos

/** Punto a una fracción t entre a y b. @param {Pt} a @param {Pt} b @param {number} t @returns {Pt} */
const lerp = (a, b, t) => [f(a[0] + (b[0] - a[0]) * t), f(a[1] + (b[1] - a[1]) * t)];

/** Tramo del cuerpo con músculo: de a (radio ra) a b (radio rb), abultado rm a la fracción t.
 * l y r escalan cada lado; con uno negativo queda solo la otra mitad (sirve para las sombras).
 * @param {Pt} a @param {Pt} b @param {number} ra @param {number} rm @param {number} rb */
function muscle(a, b, ra, rm, rb, t = .4, l = 1, r = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln;
  const m = [a[0] + dx * t, a[1] + dy * t];
  /** Un lado: inicio, final y el punto de control que hace pasar la curva por el músculo. @param {number} s */
  const side = s => {
    const A = [a[0] + nx * ra * s, a[1] + ny * ra * s], B = [b[0] + nx * rb * s, b[1] + ny * rb * s], M = [m[0] + nx * rm * s, m[1] + ny * rm * s];
    return { A, B, C: [2 * M[0] - (A[0] + B[0]) / 2, 2 * M[1] - (A[1] + B[1]) / 2] };
  };
  const p = side(l), q = side(-r), full = l > 0 && r > 0;
  return `M${f(p.A[0])},${f(p.A[1])}Q${f(p.C[0])},${f(p.C[1])} ${f(p.B[0])},${f(p.B[1])}` +
    (full ? `A${f(rb)},${f(rb)} 0 0 0 ${f(q.B[0])},${f(q.B[1])}` : `L${f(q.B[0])},${f(q.B[1])}`) +
    `Q${f(q.C[0])},${f(q.C[1])} ${f(q.A[0])},${f(q.A[1])}` +
    (full ? `A${f(ra)},${f(ra)} 0 0 0 ${f(p.A[0])},${f(p.A[1])}` : '') + 'Z';
}
/** Mitad en sombra de un tramo (la de la derecha: la luz viene de arriba a la izquierda).
 * @param {Pt} a @param {Pt} b @param {number} ra @param {number} rm @param {number} rb */
const shadeSide = (a, b, ra, rm, rb, t = .4) => (a[1] - b[1] > 0 ? muscle(a, b, ra, rm, rb, t, 1, -.1) : muscle(a, b, ra, rm, rb, t, -.1, 1));

/** Balón de baloncesto. @param {number} x @param {number} y @param {number} r */
export function ballSVG(x, y, r) {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#f06a1c" stroke="${OL}" stroke-width="${r * .18}"/>
  <path d="M${-r},0H${r}M0,${-r}V${r}M${-r * .7},${-r * .7}Q0,0 ${-r * .7},${r * .7}M${r * .7},${-r * .7}Q0,0 ${r * .7},${r * .7}" stroke="${OL}" stroke-width="${r * .11}" fill="none" opacity=".75"/>
  <circle cx="${-r * .35}" cy="${-r * .4}" r="${r * .38}" fill="#fff" opacity=".28"/></g>`;
}

/** Pelo según el estilo (sobre la cabeza). @param {string} st @param {string} hc */
function hairSVG(st, hc) {
  const hi = mix(hc, '#ffffff', .35), cap = 'M-6.4,-81.5Q-6.9,-89 0,-89.3Q6.9,-89 6.4,-81.5Q5.6,-86.2 0,-86.6Q-5.6,-86.2 -6.4,-81.5Z';
  const shortP = 'M-6.6,-80.5Q-7.5,-89.8 0,-90.4Q7.5,-89.8 6.6,-80.5Q6,-85.6 2.6,-86.1Q0,-84.9 -2.6,-86.1Q-6,-85.6 -6.6,-80.5Z';
  const o = `stroke="${OL}" stroke-opacity=".5" stroke-width=".6"`;
  switch (st) {
    case 'bald': return `<ellipse cx="-2.2" cy="-86.4" rx="2.2" ry="1.2" fill="#fff" opacity=".3"/>`;
    case 'buzz': return `<path d="${cap}" fill="${hc}" opacity=".78"/>`;
    case 'curly': {
      let c = `<path d="${shortP}" fill="${hc}" ${o}/>`;
      for (const [x, y, r] of [[-5.6, -88, 2.5], [-3.2, -89.6, 2.6], [-.4, -90.2, 2.7], [2.5, -89.7, 2.6], [5.2, -88.1, 2.4], [-4.2, -91.5, 2.2], [-1.4, -92.4, 2.3], [1.6, -92.3, 2.3], [4.1, -91, 2.1]])
        c += `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}" ${o}/>`;
      return c + `<circle cx="-1.6" cy="-92.6" r=".9" fill="${hi}" opacity=".5"/><circle cx="2.8" cy="-90.4" r=".8" fill="${hi}" opacity=".45"/>`;
    }
    case 'braids': {
      let c = `<path d="${cap}" fill="${hc}" ${o}/>`;
      for (const x of [-4.2, -1.4, 1.4, 4.2]) c += `<path d="M${x},-86.3Q${(x * .95).toFixed(2)},-88.6 ${(x * .7).toFixed(2)},-89.1" stroke="${hi}" stroke-width=".55" fill="none"/>`;
      return c;
    }
    case 'bun': return `<path d="${cap}" fill="${hc}" ${o}/><circle cx="0" cy="-91.4" r="3.3" fill="${hc}" ${o}/><path d="M-2.6,-89.2Q0,-88.3 2.6,-89.2" stroke="${hi}" stroke-width=".6" fill="none"/>`;
    default: return `<path d="${shortP}" fill="${hc}" ${o}/><path d="M-4.5,-88.5Q-1,-90 3,-89.2" stroke="${hi}" stroke-width=".7" fill="none" opacity=".6"/>`;
  }
}

/** Jugador en SVG (contenido de un <g>, con los pies en 0,0 y unos 90 de alto a tamaño 1).
 * Estilo «cabezón» (v9): cabeza grande con ojos expresivos, cuerpo compacto con músculo y contornos del color de cada pieza.
 * o = { kit: [fondo, número], num, look, ball, pose, size }; todo opcional.
 * @param {{kit?: [string,string], num?: number|string, look?: Partial<typeof DEFAULT_LOOK> | null, ball?: boolean, pose?: Pose, size?: number}} o */
export function drawPlayer(o) {
  const L = { ...DEFAULT_LOOK, ...(o.look || {}) }, kit = o.kit || SESE_KIT, pose = POSE[o.pose || 'stand'] ? (o.pose || 'stand') : 'stand';
  const P = POSE[pose];
  /** @param {number} y */ const Y = y => f(y * K);
  /** @param {Pt} p @returns {Pt} */ const T = p => [p[0], Y(p[1])];
  /** Punto del tronco en texto. @param {number} x @param {number} y */ const J = (x, y) => `${f(x)},${Y(y)}`;
  const up = Y(P.c - P.lift); // desplazamiento vertical del tronco
  const sk = L.skin, skD = mix(sk, '#3a1a10', .26), k0 = kit[0], k1 = kit[1], k0D = mix(k0, '#000', .32);
  const lnS = mix(sk, OL, .74), lnK = mix(k0, OL, .72); // contornos: la misma pieza, oscurecida
  /** Silueta con contorno: primero todos los contornos y luego los rellenos, para que no se vean las juntas.
   * @param {string[]} ds @param {string} fill @param {string} line */
  const body = (ds, fill, line) => ds.map(d => `<path d="${d}" fill="${line}" stroke="${line}" stroke-width="2.7" stroke-linejoin="round"/>`).join('') +
    ds.map(d => `<path d="${d}" fill="${fill}"/>`).join('');
  /** @param {string} d */ const shade = d => `<path d="${d}" fill="${skD}" opacity=".55"/>`;
  /** Brillo fino por el lado izquierdo. @param {Pt} a @param {Pt} b @param {number} r */
  const gloss = (a, b, r) => `<path d="M${f(a[0] - r * .45)},${a[1]}L${f(b[0] - r * .45)},${b[1]}" stroke="#fff" stroke-opacity=".2" stroke-width="${f(r * .45)}" stroke-linecap="round"/>`;
  let s = '';
  // Sombra en el suelo (no salta con el jugador)
  s += `<ellipse cx="0" cy="0" rx="${pose === 'dunk' ? 14 : 19}" ry="3.8" fill="#000" opacity="${pose === 'dunk' ? .25 : .36}"/><ellipse cx="0" cy="0" rx="9" ry="2" fill="#000" opacity=".22"/>`;

  // Piernas: muslo y gemelo con volumen
  const legs = P.legs.map(g => g.map(T));
  /** @type {string[]} */ const legD = [];
  for (const [hip, knee, ank] of legs) legD.push(muscle(hip, knee, 4.5 * W, 4.6 * W, 3.3 * W, .35), muscle(knee, ank, 3.2 * W, 3.85 * W, 2.25 * W, .3));
  s += body(legD, sk, lnS);
  for (const [, knee, ank] of legs) s += shade(shadeSide(knee, ank, 3.2 * W, 3.85 * W, 2.25 * W, .3)) + gloss(lerp(knee, ank, .15), lerp(knee, ank, .55), 2.6 * W);
  // Calcetines y zapatillas
  const sock = '#f4f1ea', sh = L.shoes, sole = lum(sh) > .6 ? '#c9c3b8' : '#f1eee8', ssc = f(W * 1.2);
  for (const [, knee, ank] of legs) {
    s += body([muscle(lerp(ank, knee, .32), ank, 2.75 * W, 2.6 * W, 2.4 * W, .5)], sock, mix(sock, OL, .6));
    s += `<path d="M${lerp(ank, knee, .26)}L${lerp(ank, knee, .3)}" stroke="${k0}" stroke-width="${f(5.3 * W)}"/>`;
    const dir = ank[0] < 0 ? -1 : 1;
    s += `<g transform="translate(${ank[0]} ${f(ank[1] + 6 * K)}) scale(${f(dir * ssc)} ${ssc})">
    <path d="M-5,0L-5.1,-5.4Q-5.2,-8.7 -2.2,-8.9L1.3,-8.7Q2.3,-6.4 4.3,-5.7Q8.5,-4.6 9.1,-2Q9.3,-.5 8.6,0Z" fill="${sh}" stroke="${mix(sh, OL, .7)}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M-5.1,-1.8H9.2V0H-5.1Z" fill="${sole}"/>
    <path d="M-3.4,-4.6Q1.4,-2.4 6.6,-3.6" stroke="${lum(sh) > .6 ? k0 : '#f4f1ea'}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M-5,-7.6Q-1.8,-8.3 1.4,-7.7" stroke="${mix(sh, '#000', .25)}" stroke-width=".9" fill="none"/></g>`;
  }
  // Pantalón ancho: cintura más una pernera por pierna (con raya lateral y ribete abajo)
  const W0 = Y(-47) + up;
  const shortsD = [`M-14.4,${f(W0)}L14.4,${f(W0)}L${f(legs[1][0][0] + 8.4 * W)},${f(legs[1][0][1] + 1)}L${f(legs[0][0][0] - 8.4 * W)},${f(legs[0][0][1] + 1)}Z`];
  let trims = '';
  legs.forEach(([hip, knee], i) => {
    const hem = lerp(hip, knee, .62), dx = knee[0] - hip[0], dy = knee[1] - hip[1], Ln = Math.hypot(dx, dy) || 1;
    let nx = dy / Ln, ny = -dx / Ln; // normal hacia fuera (hacia el lado de la cadera)
    if (Math.sign(nx) !== Math.sign(hip[0])) { nx = -nx; ny = -ny; }
    const top = [hip[0] + Math.sign(hip[0]) * 2, hip[1] - 3], ro = 8.4 * W * .9, rh = 7.4 * W, ri = 6.2 * W;
    const O1 = [top[0] + nx * ro, top[1] + ny * ro], O2 = [hem[0] + nx * rh, hem[1] + ny * rh];
    const I1 = [f(hip[0] * .05), top[1] + 1], I2 = [hem[0] - nx * ri, hem[1] - ny * ri];
    shortsD.push(`M${f(O1[0])},${f(O1[1])}L${f(O2[0])},${f(O2[1])}Q${f(hem[0])},${f(hem[1] + 1.2)} ${f(I2[0])},${f(I2[1])}L${I1[0]},${f(I1[1])}Z`);
    trims += `<path d="M${f(O1[0] - nx * .9)},${f(O1[1] - ny * .9 + 2)}L${f(O2[0] - nx * .9)},${f(O2[1] - ny * .9 - .6)}" stroke="${k1}" stroke-width="${f(1.7 * W)}" stroke-linecap="round"/>
    <path d="M${f(O2[0])},${f(O2[1] - 1.4)}Q${f(hem[0])},${f(hem[1] - .3)} ${f(I2[0])},${f(I2[1] - 1.4)}" stroke="${k1}" stroke-width=".8" fill="none" opacity=".85"/>`;
    if (i === 1) trims += `<path d="M${I1[0]},${f(I1[1])}L${f(I2[0])},${f(I2[1])}L${f((I2[0] + O2[0]) / 2 + 1.5)},${f((I2[1] + O2[1]) / 2)}L${f((I1[0] + top[0]) / 2)},${f(I1[1])}Z" fill="${k0D}" opacity=".55"/>`;
  });
  s += body(shortsD, k0, lnK) + trims + `<path d="M-14.4,${f(W0)}H14.4V${f(W0 + 2.6)}H-14.4Z" fill="${k0D}"/>`;

  // Tronco (se agacha o salta con up)
  let t = '';
  // Trapecios y hombros
  t += body([`M${J(-15.2, -61)}Q${J(-16.6, -71)} ${J(-9, -75.4)}L${J(9, -75.4)}Q${J(16.6, -71)} ${J(15.2, -61)}Z`], sk, lnS);
  t += `<path d="M${J(9, -75.2)}Q${J(16.2, -71)} ${J(15, -61.5)}L${J(10, -63)}Z" fill="${skD}" opacity=".45"/>`;
  // Brazos: el brazo va detrás de la camiseta; el antebrazo, delante (así las manos pueden ir por delante del cuerpo)
  const arm = /** @param {Pt[]} a0 @param {boolean} sleeve @returns {[string, string, Pt[]]} */ (a0, sleeve) => {
    const a = a0.map(T);
    let u = body([muscle(a[0], a[1], 4.5 * W, 4.1 * W, 2.9 * W, .38)], sk, lnS) + shade(shadeSide(a[0], a[1], 4.5 * W, 4.1 * W, 2.9 * W, .38)) + gloss(lerp(a[0], a[1], .2), lerp(a[0], a[1], .7), 3.4 * W);
    let fo = body([muscle(a[1], a[2], 3 * W, 3.2 * W, 2.2 * W, .3)], sk, lnS) + shade(shadeSide(a[1], a[2], 3 * W, 3.2 * W, 2.2 * W, .3)) + gloss(lerp(a[1], a[2], .15), lerp(a[1], a[2], .6), 2.6 * W);
    if (sleeve) {
      u += body([muscle(lerp(a[0], a[1], .3), a[1], 4.3 * W, 4 * W, 3 * W, .3)], '#161a23', '#05070b');
      fo += body([muscle(a[1], lerp(a[1], a[2], .8), 3.1 * W, 3.3 * W, 2.5 * W, .3)], '#161a23', '#05070b') +
        `<path d="M${lerp(a[1], a[2], .1)}L${lerp(a[1], a[2], .65)}" stroke="#fff" stroke-opacity=".14" stroke-width="1.1" transform="translate(-.9 0)"/>`;
    }
    if (L.wrist) fo += body([muscle(lerp(a[1], a[2], .64), lerp(a[1], a[2], .86), 2.95 * W, 2.9 * W, 2.75 * W, .5)], '#f4f1ea', '#8a867f') +
      `<path d="M${lerp(a[1], a[2], .74)}L${lerp(a[1], a[2], .77)}" stroke="${k0}" stroke-width="${f(5.6 * W)}"/>`;
    return [u, fo, a];
  };
  const [uL, fL, aL] = arm(P.L, !!L.sleeve), [uR, fR, aR] = arm(P.R, false);
  t += uL + uR;
  // Trenzas largas (por detrás de la cabeza, sobre los hombros)
  if (L.hair === 'braids') for (const x of [-5.6, -3.4, 3.4, 5.6]) t += `<path d="M${f(x * HEAD)},${Y(-79)}Q${f(x * 1.25 * HEAD)},${Y(-73)} ${f(x * 1.4 * HEAD)},${Y(-65.5)}" stroke="${L.hairColor}" stroke-width="${f(1.9 * HEAD)}" fill="none" stroke-linecap="round" stroke-dasharray="1.5 .5"/>`;
  // Camiseta de tirantes: en V (más ancha de hombros que de cintura) y suelta por abajo, con dorsal y ribetes
  t += body([`M${J(-6.2, -74.6)}Q${J(0, -66.6)} ${J(6.2, -74.6)}L${J(9.8, -74.8)}Q${J(10.3, -64.6)} ${J(15.6, -61)}L${J(13.4, -44.6)}Q${J(7, -42.4)} ${J(0, -42.8)}Q${J(-7, -42.4)} ${J(-13.4, -44.6)}L${J(-15.6, -61)}Q${J(-10.3, -64.6)} ${J(-9.8, -74.8)}Z`], k0, lnK);
  t += `<path d="M${J(4.6, -70.4)}Q${J(7.4, -72)} ${J(9.6, -73.6)}Q${J(10.4, -63.8)} ${J(15.3, -60.6)}L${J(13.3, -44.8)}Q${J(9.4, -43.3)} ${J(5.6, -42.9)}Q${J(7.2, -56)} ${J(4.6, -70.4)}Z" fill="${k0D}" opacity=".55"/>
  <path d="M${J(-14.9, -60)}Q${J(-11, -61)} ${J(-9.6, -56)}Q${J(-9.8, -50)} ${J(-10.2, -43.6)}L${J(-13.2, -44.6)}Z" fill="#fff" opacity=".1"/>
  <path d="M${J(-6.2, -74.6)}Q${J(0, -66.6)} ${J(6.2, -74.6)}" stroke="${k1}" stroke-width="1.6" fill="none"/>
  <path d="M${J(9.8, -74.8)}Q${J(10.3, -64.6)} ${J(15.6, -61)}M${J(-9.8, -74.8)}Q${J(-10.3, -64.6)} ${J(-15.6, -61)}" stroke="${k1}" stroke-width="1.4" fill="none"/>
  <path d="M${J(15.2, -60)}L${J(13.4, -45.6)}M${J(-15.2, -60)}L${J(-13.4, -45.6)}" stroke="${k1}" stroke-width="1.6" opacity=".9"/>`;
  // Dorsal: escapado (puede venir de una copia de seguridad importada)
  const num = esc(o.num ?? '');
  t += `<text x="0" y="${Y(-50)}" text-anchor="middle" font-family="Saira Condensed,sans-serif" font-weight="800" font-size="${String(o.num ?? '').length > 1 ? 10.9 : 11.9}" fill="${k1}" stroke="${k0D}" stroke-width=".7" paint-order="stroke" transform="translate(0 ${Y(-55)}) scale(1 ${K}) translate(0 ${-Y(-55)})">${num}</text>`;
  t += fL + fR;

  // Cuello y cabeza (la cabeza, a escala HEAD sobre el cuello)
  const HP = Y(-75);
  t += body([`M${J(-4.1, -71.6)}L-3.8,${f(HP - 3)}L3.8,${f(HP - 3)}L${J(4.1, -71.6)}Q${J(0, -69.4)} ${J(-4.1, -71.6)}Z`], sk, lnS);
  t += `<path d="M-3.9,${f(HP - .4)}Q0,${f(HP + 2.2)} 3.9,${f(HP - .4)}L4,${f(HP + 1.5)}Q0,${f(HP + 3.6)} -4,${f(HP + 1.5)}Z" fill="${skD}" opacity=".7"/>`;
  const hl = `stroke="${lnS}" stroke-width="${f(1 / HEAD + .1)}"`;
  let hd = `<ellipse cx="-6.1" cy="-81.4" rx="1.4" ry="2.1" fill="${sk}" ${hl}/><ellipse cx="6.1" cy="-81.4" rx="1.4" ry="2.1" fill="${skD}" ${hl}/>
  <path d="M-6.2,-83.6Q-6.6,-89.4 0,-89.6Q6.6,-89.4 6.2,-83.6L6,-79.2Q5.2,-74.4 0,-73.6Q-5.2,-74.4 -6,-79.2Z" fill="${sk}" ${hl}/>
  <path d="M1.6,-89.2Q6.5,-88.4 6.1,-83.6L5.9,-79.2Q5.1,-74.6 1.2,-73.8Q5,-80.5 1.6,-89.2Z" fill="${skD}" opacity=".4"/>`;
  if (L.beard) hd += `<path d="M-6,-80Q-5.7,-74.4 0,-73.4Q5.7,-74.4 6,-80L5,-79.6Q4.2,-76.4 0,-76.1Q-4.2,-76.4 -5,-79.6Z" fill="${L.hairColor}" opacity=".92"/><path d="M-2.4,-78.2Q0,-79.1 2.4,-78.2Q0,-77.5 -2.4,-78.2Z" fill="${L.hairColor}"/>`;
  // Cara: ojos grandes con brillo, cejas, mofletes y una sonrisa (se lee también en pequeño)
  const brow = mix(L.hairColor, sk, .15), mouth = L.beard ? mix(L.hairColor, '#000', .4) : mix(sk, '#5a2a1a', .5);
  hd += `<path d="M-4.3,-85.3Q-2.8,-86 -1.2,-85.4M1.2,-85.4Q2.8,-86 4.3,-85.3" stroke="${brow}" stroke-width=".85" fill="none" stroke-linecap="round"/>
  <ellipse cx="-2.55" cy="-82" rx="1.45" ry="1.85" fill="#fff"/><ellipse cx="2.55" cy="-82" rx="1.45" ry="1.85" fill="#fff"/>
  <ellipse cx="-2.3" cy="-81.8" rx="1.05" ry="1.4" fill="#1b130e"/><ellipse cx="2.3" cy="-81.8" rx="1.05" ry="1.4" fill="#1b130e"/>
  <circle cx="-2.7" cy="-82.4" r=".42" fill="#fff"/><circle cx="1.9" cy="-82.4" r=".42" fill="#fff"/>
  <ellipse cx="-4.2" cy="-78.9" rx="1.2" ry=".6" fill="#e8574a" opacity=".22"/><ellipse cx="4.2" cy="-78.9" rx="1.2" ry=".6" fill="#e8574a" opacity=".22"/>
  <path d="M-1.4,-77.6Q0,-76.6 1.4,-77.6" stroke="${mouth}" stroke-width=".65" fill="none" stroke-linecap="round"/>`;
  hd += hairSVG(L.hair, L.hairColor);
  if (L.band) hd += `<path d="M-6.6,-85.3Q0,-87.7 6.6,-85.3L6.7,-83.3Q0,-85.7 -6.7,-83.3Z" fill="#f4f1ea" stroke="${OL}" stroke-opacity=".35" stroke-width=".4"/><path d="M-6.6,-84.4Q0,-86.7 6.6,-84.4" stroke="${k0}" stroke-width=".6" fill="none"/>`;
  t += `<g transform="translate(0 ${HP}) scale(${HEAD}) translate(0 75)">${hd}</g>`;

  // Balón y manos (las manos encima del balón cuando lo sujeta)
  const hand = /** @param {Pt[]} a */ a => {
    const h = a[2], e = a[1], ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
    /** @param {number} d @param {number} r @returns {Pt} */ const at = (d, r) => [f(h[0] + Math.cos(ang + d) * r), f(h[1] + Math.sin(ang + d) * r)];
    let r = '';
    if (pose === 'defend') for (const d of [-.6, -.2, .2, .6]) r += body([muscle(h, at(d, 5.4 * W), 1.1, 1, .8, .5)], sk, lnS); // mano abierta
    const tip = at(0, 4 * W);
    return r + body([muscle(h, tip, 2.3 * W, 2.55 * W, 1.9 * W, .45), muscle(lerp(h, tip, .2), at(-1.1, 2.6 * W), 1.1 * W, 1.1 * W, .9 * W, .5)], sk, lnS);
  };
  let top = '';
  const BP = T(P.ball);
  if (o.ball && pose !== 'dribble' && pose !== 'defend') top += ballSVG(BP[0], BP[1], 5);
  top += hand(aL) + hand(aR);
  s += `<g transform="translate(0 ${up})${P.lean ? ` rotate(${P.lean} 0 ${Y(-44)})` : ''}">${t}${top}</g>`;
  if (o.ball && pose === 'dribble') s += `<path d="M${BP[0] - 1},${BP[1] - 7}l-1.5,-5M${BP[0] + 1.5},${BP[1] - 7}l1,-5" stroke="#fff" stroke-opacity=".35" stroke-width=".8" stroke-linecap="round"/>` + ballSVG(BP[0], BP[1], 5);
  return o.size && o.size !== 1 ? `<g transform="scale(${o.size})">${s}</g>` : s;
}

/** Compatibilidad (v1–v5): camiseta c=[fondo, número], dorsal, piel y si lleva balón.
 * @param {[string,string]} c @param {number|string} num @param {string} skin @param {boolean} ball */
export function spr(c, num, skin, ball) {
  return drawPlayer({ kit: c, num, look: { skin }, ball, pose: ball ? 'dribble' : 'stand' });
}

/* ---------- El rival: camiseta y aspecto fijos por equipo ---------- */

/** Camiseta del rival: si se parece al azul del SESE, juega con la segunda equipación (blanca). @param {Team} T @returns {[string,string]} */
export const rivalKit = T => colorDist(T.col[0], SESE_KIT[0]) < 120 ? [/** @type {string} */('#f4f1ea'), T.col[0]] : T.col;

/** Número estable a partir de un texto. @param {string} s */
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

/** Aspecto de la estrella rival (siempre el mismo para el mismo jugador). @param {Team} T */
export function rivalLook(T) {
  const h = hash(T.id + T.star.name), pick = /** @template X @param {X[]} a @param {number} k @returns {X} */ (a, k) => a[(h >>> k) % a.length];
  const skin = T.id === 'inc' ? SKIN[2] : pick(SKIN, 0), dark = lum(skin) < .45;
  return {
    skin, hair: pick(['short', 'buzz', 'curly', 'braids', 'bun', 'bald', 'short', 'buzz'], 3),
    hairColor: dark ? pick(['#140d09', '#1d130d', '#2a1d14'], 6) : pick(['#2a1d14', '#4a3020', '#1a120c', '#7a5230', '#c9a15a'], 6),
    beard: !!((h >>> 9) & 1), band: (h >>> 11) % 4 === 0, wrist: !!((h >>> 13) & 1), sleeve: (h >>> 15) % 3 === 0,
    shoes: pick(['#f4f1ea', '#15171c', T.col[0], '#f4f1ea', '#e8452c'], 17),
  };
}

/* ---------- La pista ---------- */

// Cámara: perspectiva de una canasta con la línea de fondo al fondo. u = metros a lo ancho (0 = aro), d = metros desde la línea de fondo, y = altura.
const CAM = { cx: 180, hy: 38.6, f: 364, h: 3.44, D: 14, u: -2.4 };
/** Proyecta un punto de la pista a la pantalla. @param {number} u @param {number} d @param {number} [y] @returns {Pt} */
function pr(u, d, y = 0) {
  const Z = CAM.D - d;
  return [+(CAM.cx + CAM.f * (u - CAM.u) / Z).toFixed(1), +(CAM.hy + CAM.f * (CAM.h - y) / Z).toFixed(1)];
}
/** Línea poligonal proyectada. @param {[number, number][]} pts */
const pline = pts => 'M' + pts.map(([u, d]) => pr(u, d).join(',')).join('L');
/** Arco de circunferencia en el suelo (centro u0,d0, radio r, de a0 a a1 en radianes; 0 = hacia la cámara).
 * @param {number} u0 @param {number} d0 @param {number} r @param {number} a0 @param {number} a1 */
function parc(u0, d0, r, a0, a1, n = 28) {
  /** @type {[number, number][]} */ const p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([u0 + r * Math.sin(a), d0 + r * Math.cos(a)]); }
  return pline(p);
}

/** Posición en pantalla y escala de cada jugador. */
const SPOT = { you: /** @type {Pt} */([100, 228]), riv: /** @type {Pt} */([298, 166]) };
const RIM = /** @type {Pt} */(pr(0, 1.575, 3.05));
/** Escala de cada muñeco según su posición (1 base … 5 pívot). @param {string} pos @param {boolean} you */
const scaleOf = (pos, you) => you ? 1.2 + (SIZE[pos] || 1) * .05 : .92 + (SIZE[pos] || 1) * .04;

/** Público por gradas: cabezas y hombros con los colores de los dos equipos. @param {string} home @param {string} away @param {boolean} isHome */
function crowdSVG(home, away, isHome) {
  let s = '';
  const neutral = ['#2b303b', '#353b48', '#3f3a3a', '#262a33', '#4a4541', '#303a4a'];
  const fans = isHome ? [home, home, home, '#e9e6df', away] : [away, away, away, '#e9e6df', home];
  for (let row = 0; row < 9; row++) {
    const y = 6 + row * 10.6, r = 2.3 + row * .24, gap = r * 2.55, dim = .38 + row * .06;
    s += `<rect x="0" y="${(y + r * 1.2).toFixed(1)}" width="360" height="${(r * 1.6).toFixed(1)}" fill="#0c1018" opacity=".55"/>`;
    for (let i = 0, x = (row % 2) * gap / 2 - 2; x < 364; i++, x += gap) {
      const h = hash(row + ':' + i), jx = ((h & 7) - 3.5) * .3, jy = (((h >>> 3) & 7) - 3.5) * .35;
      const shirt = (h >>> 6) % 10 < 5 ? fans[(h >>> 10) % fans.length] : neutral[(h >>> 10) % neutral.length];
      const skin = SKIN[(h >>> 14) % SKIN.length], up = (h >>> 18) % 23 === 0; // alguno se levanta
      const cx = (x + jx).toFixed(1), cy = (y + jy - (up ? r * 1.2 : 0)).toFixed(1);
      s += `<g opacity="${dim.toFixed(2)}"><path d="M${(+cx - r * 1.25).toFixed(1)},${(+cy + r * 2.6).toFixed(1)}Q${(+cx - r * 1.2).toFixed(1)},${(+cy + r * .9).toFixed(1)} ${cx},${(+cy + r * .9).toFixed(1)}Q${(+cx + r * 1.2).toFixed(1)},${(+cy + r * .9).toFixed(1)} ${(+cx + r * 1.25).toFixed(1)},${(+cy + r * 2.6).toFixed(1)}Z" fill="${shirt}"/><circle cx="${cx}" cy="${cy}" r="${(r * .62).toFixed(2)}" fill="${skin}"/>`;
      if (up) s += `<path d="M${(+cx + r * .9).toFixed(1)},${(+cy + r).toFixed(1)}l${(r * .6).toFixed(1)},${(-r * 1.6).toFixed(1)}" stroke="${shirt}" stroke-width="${(r * .5).toFixed(2)}" stroke-linecap="round"/>`;
      s += '</g>';
      if ((h >>> 21) % 37 === 0) s += `<circle class="flashbulb" cx="${cx}" cy="${cy}" r="${(r * .5).toFixed(1)}" fill="#fff" style="animation-delay:${(h % 4000) / 1000}s"/>`;
    }
  }
  return s;
}

/** Abreviatura de marcador: el nombre si es corto; si no, 3 letras («Real Madrid» → RMA, «Esparreguera» → ESP). @param {string} n */
export function abbr(n) {
  if (n.length <= 7) return n;
  const w = n.split(/\s+/);
  return (w.length > 1 ? w[0][0] + w[w.length - 1].slice(0, 2) : n.slice(0, 3)).toUpperCase();
}

/** Pinta la pista, el público, la canasta y los dos jugadores al empezar (o retomar) un partido.
 * @param {Match} S @param {Career} C */
export function buildScene(S, C) {
  const T = S.T, kit = rivalKit(T), paint = S.home ? SESE_KIT[0] : (lum(T.col[0]) > .75 ? T.col[1] : T.col[0]);
  const sy = scaleOf(C.pos, true), sr = scaleOf(T.star.pos, false);
  const floorTop = pr(0, -3)[1], base = pr(0, 0)[1];
  // Tablas del parqué: franjas que se juntan en el punto de fuga
  let wood = '';
  for (let u = -14, i = 0; u < 16; u += .45, i++) {
    const a = pr(u, -3), b = pr(u + .45, -3), c = pr(u + .45, 8.4), d = pr(u, 8.4), h = hash('w' + i);
    wood += `<path d="M${a}L${b}L${c}L${d}Z" fill="${(h & 3) === 0 ? '#000' : '#fff'}" opacity="${(h & 3) === 0 ? .07 : ((h >>> 2) % 4) * .018}"/>`;
  }
  for (let d = -2.5; d < 8.4; d += 1.4) wood += `<path d="${pline([[-14, d], [16, d]])}" stroke="#000" stroke-opacity=".05" stroke-width=".6"/>`;
  // Líneas de la pista
  const L = 'stroke="#f6f1e6" stroke-width="1.5" fill="none" stroke-linejoin="round"';
  const three = Math.asin(6.6 / 6.75), d3 = 1.575 + Math.sqrt(6.75 ** 2 - 6.6 ** 2);
  const lines = `<path d="${pline([[-7.5, 8.4], [-7.5, 0], [16, 0]])}" ${L} stroke-width="1.8"/>
    <path d="${pline([[-2.45, 0], [-2.45, 5.8], [2.45, 5.8], [2.45, 0]])}" ${L}/>
    <path d="${parc(0, 5.8, 1.8, -Math.PI / 2, Math.PI / 2)}" ${L}/>
    <path d="${parc(0, 5.8, 1.8, Math.PI / 2, Math.PI * 1.5)}" ${L} stroke-dasharray="3 3" opacity=".7"/>
    <path d="${pline([[-6.6, 0], [-6.6, d3]])}${parc(0, 1.575, 6.75, -three, three, 40).replace('M', 'L')}${pline([[6.6, d3], [6.6, 0]]).replace('M', 'L')}" ${L}/>
    <path d="${parc(0, 1.575, 1.25, -Math.PI / 2, Math.PI / 2, 16)}" ${L} stroke-width="1.1"/>
    ${[1.75, 2.85, 3.95, 4.85].map(d => `<path d="${pline([[-2.45, d], [-2.75, d]])}M${pr(2.45, d)}L${pr(2.75, d)}" ${L} stroke-width="1.2"/>`).join('')}`;
  const key = `M${pr(-2.45, 0)}L${pr(-2.45, 5.8)}L${pr(2.45, 5.8)}L${pr(2.45, 0)}Z`;
  const ftc = parc(0, 5.8, 1.8, -Math.PI / 2, Math.PI / 2) + 'Z';
  // Canasta: soporte, tablero, aro y red
  const bb = [pr(-.9, 1.2, 3.95), pr(.9, 1.2, 3.95), pr(.9, 1.2, 2.9), pr(-.9, 1.2, 2.9)];
  const tg = [pr(-.3, 1.2, 3.4), pr(.3, 1.2, 3.4), pr(.3, 1.2, 2.95), pr(-.3, 1.2, 2.95)];
  const post = pr(0, -1.2), postTop = pr(0, -1.2, 3.3), rx = 8.2, ry = 2.6, [rimX, rimY] = RIM;
  const poly = /** @param {Pt[]} p */ p => 'M' + p.join('L') + 'Z';
  const hoop = `<g class="hoop">
    <path d="M${post[0] - 9},${post[1] + 2}h18l-2,-12h-14Z" fill="#1d2433" stroke="#0007"/><rect x="${post[0] - 7}" y="${post[1] - 13}" width="14" height="4" rx="1" fill="${SESE_KIT[0]}"/>
    <path d="M${post[0]},${post[1] - 10}V${postTop[1]}L${bb[3][0] + 22},${bb[3][1] - 4}" stroke="#2a3346" stroke-width="4.5" fill="none" stroke-linejoin="round"/>
    <path d="M${post[0]},${post[1] - 10}V${postTop[1]}" stroke="#fff" stroke-opacity=".12" stroke-width="1.2" transform="translate(-1.2 0)"/>
    <path d="${poly(bb)}" fill="#cfe3ff" fill-opacity=".22" stroke="#f6f9ff" stroke-width="1.6"/>
    <path d="${poly(bb)}" fill="url(#gGlass)"/>
    <path d="${poly(tg)}" fill="none" stroke="#ff6a1a" stroke-width="1.2"/>
    <g id="net" style="transform-box:fill-box;transform-origin:50% 0"><path d="M${rimX - rx},${rimY}L${rimX - 5},${rimY + 13}L${rimX + 5},${rimY + 13}L${rimX + rx},${rimY}M${rimX - 4},${rimY + 1.6}L${rimX - 2},${rimY + 13}M${rimX},${rimY + 2.4}V${rimY + 13}M${rimX + 4},${rimY + 1.6}L${rimX + 2},${rimY + 13}M${rimX - 7},${rimY + 5}Q${rimX},${rimY + 8} ${rimX + 7},${rimY + 5}M${rimX - 5.6},${rimY + 9.5}Q${rimX},${rimY + 11.6} ${rimX + 5.6},${rimY + 9.5}" stroke="#f4f4f4" stroke-width=".8" fill="none" opacity=".9"/></g>
    <g id="rim"><path d="M${rimX},${rimY - ry - 2}V${bb[3][1]}" stroke="#d94e10" stroke-width="2"/><ellipse cx="${rimX}" cy="${rimY}" rx="${rx}" ry="${ry}" fill="none" stroke="#ff5a12" stroke-width="1.8"/><path d="M${rimX - rx},${rimY}A${rx},${ry} 0 0 0 ${rimX + rx},${rimY}" fill="none" stroke="#ffb07a" stroke-width=".7"/></g>
  </g>`;
  // Rótulo luminoso tras la línea de fondo
  const led = `<rect x="0" y="${floorTop - 17}" width="360" height="17" fill="#060a12"/>
    <rect x="0" y="${floorTop - 15.5}" width="360" height="14" fill="url(#gLed)"/>
    <text class="ledtxt" x="8" y="${floorTop - 4.6}" font-family="Saira Condensed,sans-serif" font-weight="800" font-style="italic" font-size="10.5" letter-spacing="1.2" fill="#fff">${('SESE · MI CARRERA SC · ' + esc(T.short.toUpperCase()) + ' · ').repeat(3)}</text>`;
  const svg = $('sc');
  svg.setAttribute('viewBox', '0 0 360 240');
  svg.innerHTML = `<defs>
    <linearGradient id="gArena" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070c"/><stop offset="1" stop-color="#121a2a"/></linearGradient>
    <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a2e"/><stop offset=".45" stop-color="#c58a4f"/><stop offset="1" stop-color="#d9a066"/></linearGradient>
    <linearGradient id="gLed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${SESE_KIT[0]}"/><stop offset=".5" stop-color="#2f6bff"/><stop offset="1" stop-color="${kit[0] === '#f4f1ea' ? T.col[0] : kit[0]}"/></linearGradient>
    <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="gPool"><stop offset="0" stop-color="#fff6e0" stop-opacity=".35"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient>
    <radialGradient id="gLamp"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff6d8" stop-opacity=".8"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
    <radialGradient id="gVig" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>
    <linearGradient id="gRefl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6bff" stop-opacity=".35"/><stop offset="1" stop-color="#2f6bff" stop-opacity="0"/></linearGradient>
    <clipPath id="cFloor"><rect x="0" y="${floorTop}" width="360" height="${240 - floorTop}"/></clipPath>
  </defs>
  <rect width="360" height="240" fill="url(#gArena)"/>
  <g class="crowd">${crowdSVG(SESE_KIT[0], kit[0] === '#f4f1ea' ? T.col[0] : kit[0], S.home)}</g>
  <g class="beams">${[[70, 0], [180, 0], [292, 0]].map(([x], i) => `<path d="M${x - 6},-4L${x + 6},-4L${[140, 205, 318][i] + 46},240L${[140, 205, 318][i] - 46},240Z" fill="url(#gBeam)"/>`).join('')}</g>
  ${led}
  <g clip-path="url(#cFloor)">
    <rect x="0" y="${floorTop}" width="360" height="${240 - floorTop}" fill="url(#gWood)"/>
    ${wood}
    <path d="M${pr(-7.5, -3)}L${pr(-7.5, 8.4)}L${pr(-30, 8.4)}L${pr(-30, -3)}Z" fill="#14213d" opacity=".93"/>
    <path d="M${pr(-30, -3)}L${pr(16, -3)}L${pr(16, 0)}L${pr(-30, 0)}Z" fill="#14213d" opacity=".93"/>
    <text x="${pr(-1, -1.6)[0]}" y="${pr(0, -1.6)[1] + 3.5}" font-family="Saira Condensed,sans-serif" font-weight="800" font-style="italic" font-size="9" fill="#fff" opacity=".55" letter-spacing="2">SESE</text>
    <rect x="0" y="${floorTop}" width="360" height="14" fill="url(#gRefl)"/>
    <path d="${key}" fill="${paint}" opacity=".82"/>
    <path d="${ftc}" fill="${paint}" opacity=".55"/>
    ${lines}
    <ellipse cx="200" cy="200" rx="150" ry="40" fill="url(#gPool)"/>
    <ellipse cx="${SPOT.riv[0]}" cy="${SPOT.riv[1]}" rx="60" ry="15" fill="url(#gPool)"/>
    <ellipse cx="${SPOT.you[0]}" cy="${SPOT.you[1]}" rx="80" ry="18" fill="url(#gPool)"/>
  </g>
  ${hoop}
  <g transform="translate(${SPOT.riv[0]} ${SPOT.riv[1]}) scale(${sr})"><g id="gR"></g></g>
  <g transform="translate(${SPOT.you[0]} ${SPOT.you[1]}) scale(${sy})"><g id="gY"></g></g>
  <g id="trail">${[0, 1, 2, 3].map(i => `<circle r="${4 - i * .5}" fill="#ff8a3d" opacity="0"/>`).join('')}</g>
  <g id="ball" opacity="0">${ballSVG(0, 0, 4.2)}</g>
  ${[[70, 2], [180, 0], [292, 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="url(#gLamp)"/>`).join('')}
  <rect width="360" height="240" fill="url(#gVig)" pointer-events="none"/>`;
  scn = { S, C, kit, look: rivalLook(T), sy, sr, gen: 0, base };
  poses('dribble', 'defend');
  const box = $('scene');
  box.style.setProperty('--rc', kit[0] === '#f4f1ea' ? T.col[0] : kit[0]);
  box.style.setProperty('--yc', SESE_KIT[0]);
  $('ybN').textContent = S.P.name;
  $('rbN').textContent = T.star.name;
  const sh = T.short || T.name;
  $('nR').innerHTML = `<span class="nfull">${esc(sh)}</span><span class="nabbr">${esc(abbr(sh))}</span>`;
  $('nR').title = T.name;
  const cR = document.getElementById('cR'), cY = document.getElementById('cY');
  if (cR) cR.style.background = T.col[0];
  if (cY) cY.style.background = SESE_KIT[0];
}

/** Estado de la escena actual (para las animaciones). */
let scn = /** @type {{S: Match, C: Career, kit: [string,string], look: ReturnType<typeof rivalLook>, sy: number, sr: number, gen: number, base: number} | null} */(null);

/** Pone a los dos jugadores en una postura. @param {Pose} you @param {Pose} riv @param {boolean} [youBall] @param {boolean} [rivBall] */
function poses(you, riv, youBall = you === 'dribble', rivBall = false) {
  if (!scn) return;
  const C = /** @type {Career & {look?: any}} */(scn.C);
  $('gY').innerHTML = drawPlayer({ kit: SESE_KIT, num: scn.S.P.dorsal, look: C.look, ball: youBall, pose: you });
  $('gR').innerHTML = drawPlayer({ kit: scn.kit, num: scn.S.T.sn, look: scn.look, ball: rivBall, pose: riv });
}

/* ---------- Animaciones ---------- */

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Texto grande de impacto (con una línea pequeña opcional). Cada uno es un elemento nuevo: no se pisan.
 * @param {string} txt @param {string} sub @param {number} x @param {number} y @param {string} tone */
function pop(txt, sub, x, y, tone) {
  const box = $('scene'), e = document.createElement('div');
  e.className = 'ipop ' + tone; e.style.left = x + '%'; e.style.top = y + '%';
  e.innerHTML = `<b>${txt}</b>${sub ? `<small>${sub}</small>` : ''}`;
  box.appendChild(e);
  if (reducedMotion()) { e.style.opacity = '1'; setTimeout(() => e.remove(), 1100); return; }
  e.animate([{ opacity: 0, transform: 'translate(-50%,-50%) skewX(-8deg) scale(1.9)' }, { opacity: 1, transform: 'translate(-50%,-50%) skewX(-8deg) scale(.95)', offset: .16 },
    { opacity: 1, transform: 'translate(-50%,-50%) skewX(-8deg) scale(1)', offset: .7 }, { opacity: 0, transform: 'translate(-50%,-80%) skewX(-8deg) scale(1)' }], { duration: 1300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' })
    .finished.then(() => e.remove(), () => e.remove());
}

/** Fotogramas de un arco (parábola) del balón, que cambia de tamaño con la distancia.
 * @param {Pt} a @param {Pt} b @param {number} lift @param {number} k0 @param {number} k1 */
function arcFrames(a, b, lift, k0, k1, n = 18) {
  const c = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - lift * 2];
  /** @type {Keyframe[]} */ const f = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1];
    f.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(k0 + (k1 - k0) * t).toFixed(2)}) rotate(${i * 40}deg)`, opacity: 1 });
  }
  return f;
}
/** El último fotograma, invisible. @param {Keyframe[]} f */
const fade = f => { f[f.length - 1] = { ...f[f.length - 1], opacity: 0 }; return f; };
/** Lanza el balón (con su estela) por unos fotogramas. @param {Keyframe[]} f @param {number} dur @param {number} delay */
function fly(f, dur, delay) {
  const b = $('ball');
  b.animate(f, { duration: dur, delay, fill: 'forwards' });
  $('trail').querySelectorAll('circle').forEach((c, i) => c.animate(f.map(k => ({ ...k, opacity: .42 - i * .09 })), { duration: dur, delay: delay + 28 * (i + 1) }));
}
/** Sacudida de cámara y destello en las jugadas grandes. */
function shake() {
  $('sc').animate([{ transform: 'none' }, { transform: 'translate(-4px,3px) scale(1.012)' }, { transform: 'translate(4px,-2px) scale(1.012)' }, { transform: 'translate(-2px,1px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  const fl = document.getElementById('cflash');
  if (fl) fl.animate([{ opacity: .55 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
}
/** Mueve un grupo (en sus unidades) y lo devuelve a su sitio. @param {string} id @param {Keyframe[]} f @param {number} dur @param {number} [delay] */
const move = (id, f, dur, delay = 0) => $(id).animate(f, { duration: dur, delay, easing: 'ease-in-out' });

/** Anima la última jugada (S.fx) y la consume. a = el ataque que has elegido tú (para saber si es triple o al aro).
 * @param {Match} S @param {Attack} [a] */
export function playFx(S, a) {
  const f = S.fx; if (!f || !scn) { S.fx = null; return; } S.fx = null;
  const you = f.s === 'y', pts = (you ? S.y : S.r) - f.v0, made = pts > 0 && !f.to;
  const gen = ++scn.gen;
  const last = (S.log[0] || '').toLowerCase();
  const three = you ? !!a && a.pts === 3 : /triple/.test(last);
  const rim = you && !!a && (a.sz ?? 0) <= -.5 && !a.pass;
  // Texto de impacto
  let txt = '', sub = '', tone = '';
  if (f.to) { txt = you ? '¡PÉRDIDA!' : '¡ROBO!'; tone = you ? 'warn' : 'good'; sub = you ? 'Contraataque rival' : 'Balón para el SESE'; }
  else if (made) { txt = '+' + pts; tone = you ? 'you' : 'bad'; sub = three ? '¡TRIPLE!' : pts === 3 ? '¡2+1!' : rim && /mate/i.test(a ? a.name : '') ? '¡MATE!' : pts === 1 ? 'Tiro libre' : ''; }
  else { txt = 'FALLO'; tone = 'miss'; sub = you ? '' : '¡Buena defensa!'; }
  const popAt = you ? (f.to ? [32, 50] : [66, 32]) : [36, 42];
  const reset = () => { if (scn && scn.gen === gen) poses('dribble', 'defend'); };
  if (reducedMotion()) { setTimeout(() => pop(txt, sub, popAt[0], popAt[1], tone), 200); return; }
  const sy = scn.sy, sr = scn.sr, Y = SPOT.you, Rv = SPOT.riv;
  if (you) {
    const pose = /** @type {Pose} */(rim ? 'dunk' : 'shoot');
    // Arranque: el atacante se lanza (al aro) o salta (tiro)
    const lunge = rim ? [52, -26] : f.to ? [14, -4] : [3, -9];
    move('gY', [{ transform: 'none' }, { transform: `translate(${lunge[0] / sy}px,${lunge[1] / sy}px)`, offset: .45 }, { transform: `translate(${lunge[0] / sy}px,${lunge[1] / sy}px)`, offset: .7 }, { transform: 'none' }], 1050);
    if (f.to) {
      poses('dribble', 'defend', false);
      const s0 = /** @type {Pt} */([Y[0] + 23 * sy + 14, Y[1] - 13 * sy - 4]);
      fly([{ transform: `translate(${s0[0]}px,${s0[1]}px) scale(1.5)`, opacity: 1 }, { transform: `translate(${s0[0] + 40}px,${Y[1] - 4}px) scale(1.4) rotate(160deg)`, opacity: 1, offset: .35 },
        { transform: `translate(${s0[0] + 80}px,${Y[1] - 18}px) scale(1.3) rotate(300deg)`, opacity: 1, offset: .6 }, { transform: `translate(${s0[0] + 130}px,${Y[1] - 6}px) scale(1.2) rotate(420deg)`, opacity: 0 }], 800, 220);
      move('gR', [{ transform: 'none' }, { transform: `translate(${-22 / sr}px,${10 / sr}px)` }, { transform: 'none' }], 600, 200);
    } else {
      setTimeout(() => { if (scn && scn.gen === gen) poses(pose, 'defend', false); }, 260);
      const hb = ballAt(pose), from = /** @type {Pt} */([Y[0] + lunge[0] + hb[0] * sy, Y[1] + lunge[1] + hb[1] * sy]);
      const to = /** @type {Pt} */([RIM[0], RIM[1] - 3]), lift = rim ? 14 : three ? 62 : 40, dur = rim ? 420 : three ? 760 : 640;
      fly(arcFrames(from, to, lift, 1.5, 1.0), dur, 280);
      const t1 = 280 + dur;
      if (made) {
        // Entra: atraviesa la red, la red se estira y el defensor se tambalea
        $('ball').animate([{ transform: `translate(${to[0]}px,${to[1]}px) scale(1)`, opacity: 1 }, { transform: `translate(${to[0]}px,${to[1] + 16}px) scale(.95)`, opacity: 1, offset: .5 }, { transform: `translate(${to[0] + 2}px,${scn.base - 10}px) scale(.95)`, opacity: 0 }], { duration: 520, delay: t1, fill: 'forwards' });
        $('net').animate([{ transform: 'none' }, { transform: 'scale(.86,1.35)' }, { transform: 'scale(1.06,.9)' }, { transform: 'none' }], { duration: 520, delay: t1, easing: 'ease-out' });
        if (rim) $('rim').animate([{ transform: 'none' }, { transform: 'translateY(2.5px)' }, { transform: 'none' }], { duration: 260, delay: t1 });
        move('gR', [{ transform: 'none' }, { transform: `translate(${-8 / sr}px,0) rotate(-4deg)`, opacity: .55 }, { transform: `translate(${6 / sr}px,0)` }, { transform: 'none', opacity: 1 }], 480, t1 - 120);
        if (three || sub === '¡MATE!') setTimeout(shake, t1);
      } else {
        // Fallo: el balón escupe en el aro y sale rebotado; el aro tiembla y el defensor salta
        const off = /** @type {Pt} */([to[0] + 26, to[1] - 18]), end = /** @type {Pt} */([to[0] + 58, Rv[1] - 30]);
        $('ball').animate([{ transform: `translate(${to[0]}px,${to[1]}px) scale(1)`, opacity: 1 }, { transform: `translate(${off[0]}px,${off[1]}px) scale(1.05) rotate(120deg)`, opacity: 1, offset: .4 },
          { transform: `translate(${end[0]}px,${end[1]}px) scale(1.2) rotate(260deg)`, opacity: 0 }], { duration: 560, delay: t1, fill: 'forwards' });
        $('rim').animate([{ transform: 'none' }, { transform: 'translate(1px,-1.5px)' }, { transform: 'translate(-1px,1px)' }, { transform: 'none' }], { duration: 300, delay: t1 });
        move('gR', [{ transform: 'none' }, { transform: `translate(0,${-12 / sr}px)` }, { transform: 'none' }], 420, 240);
      }
    }
    setTimeout(() => pop(txt, sub, popAt[0], popAt[1], tone), f.to ? 380 : 780);
    setTimeout(reset, 1300);
  } else {
    // Ataca la estrella rival: se lanza y el balón vuela hacia la cámara (la otra canasta)
    poses('defend', f.to ? 'dribble' : 'shoot', false, !f.to);
    move('gR', [{ transform: 'none' }, { transform: `translate(${-26 / sr}px,${12 / sr}px)`, offset: .45 }, { transform: 'none' }], 900);
    if (f.to) {
      const from = /** @type {Pt} */([Rv[0] - 12 + 23 * sr, Rv[1] - 13 * sr]), to = /** @type {Pt} */([Y[0] + 22 * sy, Y[1] - 42 * sy]);
      fly(fade(arcFrames(from, to, 16, 1.1, 1.5)), 520, 260);
      setTimeout(() => { if (scn && scn.gen === gen) poses('dribble', 'stand'); }, 780);
      move('gY', [{ transform: 'none' }, { transform: `translate(${10 / sy}px,${-6 / sy}px)` }, { transform: 'none' }], 420, 300);
    } else {
      const hb = ballAt('shoot'), from = /** @type {Pt} */([Rv[0] - 12 + hb[0] * sr, Rv[1] + 5 + hb[1] * sr]);
      setTimeout(() => { if (scn && scn.gen === gen) poses('defend', 'shoot', false, false); }, 240);
      fly(fade(arcFrames(from, [392, 120], 46, 1.2, 1.7)), 700, 260); // sale por la derecha, hacia su canasta
      if (made) {
        move('gY', [{ transform: 'none' }, { transform: `translateX(${-7 / sy}px)`, opacity: .55 }, { transform: `translateX(${5 / sy}px)` }, { transform: 'none', opacity: 1 }], 420, 700);
        if (three) setTimeout(shake, 760);
      } else move('gY', [{ transform: 'none' }, { transform: `translate(0,${-14 / sy}px)` }, { transform: 'none' }], 380, 240);
    }
    setTimeout(() => pop(txt, sub, popAt[0], popAt[1], tone), 760);
    setTimeout(reset, 1250);
  }
}
