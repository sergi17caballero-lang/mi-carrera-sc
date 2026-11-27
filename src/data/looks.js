// @ts-check
// v6 · Personalización: opciones del aspecto del jugador y precios de los detalles de la equipación.
// Piel, pelo y barba son gratis y se cambian cuando quieras. Los detalles cuestan ★ una sola vez.
// La camiseta es siempre la del SESE (azul y blanca, con tu dorsal): no se elige.

/** @typedef {import('../types').Look} Look */
/** @typedef {'band'|'wrist'|'sleeve'|'shoes'} DetailId */

/** Aspecto de partida: el muñeco de siempre (igual que DEFAULT_LOOK de src/ui/scene.js). @type {Look} */
export const LOOK_DEFAULT = { skin: '#f1c9a5', hair: 'short', hairColor: '#2a1d14', beard: false, band: false, wrist: false, sleeve: false, shoes: '#f4f1ea' };

/** Tonos de piel, de claro a oscuro. @type {{id:string, name:string}[]} */
export const SKINS = [
  { id: '#f1c9a5', name: 'Clara' },
  { id: '#e0ac85', name: 'Media clara' },
  { id: '#c98e62', name: 'Media' },
  { id: '#8d5a3b', name: 'Morena' },
  { id: '#5f3b26', name: 'Oscura' },
];

/** Peinados (los valores que entiende drawPlayer). @type {{id:string, name:string}[]} */
export const HAIRS = [
  { id: 'buzz', name: 'Rapado' },
  { id: 'short', name: 'Corto' },
  { id: 'curly', name: 'Rizado' },
  { id: 'braids', name: 'Trenzas' },
  { id: 'bun', name: 'Moño' },
  { id: 'bald', name: 'Sin pelo' },
];

/** Colores de pelo (también el de la barba). @type {{id:string, name:string}[]} */
export const HAIR_COLORS = [
  { id: '#15100c', name: 'Negro' },
  { id: '#2a1d14', name: 'Castaño oscuro' },
  { id: '#6b4326', name: 'Castaño' },
  { id: '#c9a15a', name: 'Rubio' },
  { id: '#a4471f', name: 'Pelirrojo' },
  { id: '#d9d4cc', name: 'Platino' },
];

/** Colores de zapatillas (el blanco es el de serie; los demás, con «Zapatillas de color»). @type {{id:string, name:string}[]} */
export const SHOE_COLORS = [
  { id: '#f4f1ea', name: 'Blancas' },
  { id: '#15171c', name: 'Negras' },
  { id: '#1f4fa3', name: 'Azules' },
  { id: '#ff6a1a', name: 'Naranjas' },
  { id: '#e8452c', name: 'Rojas' },
  { id: '#f5c518', name: 'Amarillas' },
  { id: '#1fae6a', name: 'Verdes' },
];

/** Detalles de la equipación: se compran una vez con ★ y luego se ponen o se quitan gratis.
 * @type {{id: DetailId, name:string, desc:string, cost:number}[]} */
export const DETAILS = [
  { id: 'band', name: 'Cinta en la cabeza', desc: 'Blanca, con una raya azul.', cost: 3 },
  { id: 'wrist', name: 'Muñequeras', desc: 'En las dos muñecas.', cost: 3 },
  { id: 'sleeve', name: 'Manga de compresión', desc: 'Negra, en el brazo izquierdo.', cost: 4 },
  { id: 'shoes', name: 'Zapatillas de color', desc: 'Elige el color que quieras.', cost: 5 },
];
