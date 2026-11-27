// @ts-check
// v5 · Modo claro, oscuro o automático (el del móvil). Se guarda en este navegador; si no se puede, se usa el automático.
const KEY = 'mcsc-theme';

/** @returns {'auto'|'light'|'dark'} */
export function getTheme() {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'auto'; } catch { return 'auto'; }
}
/** Aplica el modo a la página. */
export function applyTheme() {
  const t = getTheme(), r = document.documentElement;
  if (t === 'auto') delete r.dataset.theme; else r.dataset.theme = t;
}
/** @param {string} t */
export function setTheme(t) {
  try { if (t === 'light' || t === 'dark') localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch { /* sin guardado: solo esta vez */ }
  applyTheme();
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
}
