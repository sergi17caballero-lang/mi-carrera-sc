// @ts-check
// Utilidades de interfaz: buscar elementos, escapar texto y la ventana modal.

/** @param {string} id @returns {HTMLElement} */
export const $ = id => /** @type {HTMLElement} */(document.getElementById(id));
/** Escapa texto para meterlo en HTML. @param {unknown} t */
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => /** @type {Record<string,string>} */({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Abre la ventana modal con este HTML. @param {string} html @param {{keepScroll?: boolean}} [o] */
export function modal(html, o = {}) {
  const m = $('modal'), sc = o.keepScroll && !$('ov').hidden ? m.scrollTop : 0;
  m.innerHTML = html; $('ov').hidden = false; m.scrollTop = sc;
  if (!o.keepScroll) { const f = /** @type {HTMLElement|null} */(m.querySelector('button,input')); if (f) f.focus({ preventScroll: true }); }
}
export function closeModal() { $('ov').hidden = true; }
export const isModalOpen = () => !$('ov').hidden;

/** Botón de ancho completo. @param {string} text @param {string} attrs @param {boolean} [main] */
export const wideBtn = (text, attrs, main = false) => `<button class="btn ${main ? 'main ' : ''}wide full" ${attrs}>${text}</button>`;
