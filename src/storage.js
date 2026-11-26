// @ts-check
// Guardado en el navegador: 3 ranuras en localStorage bajo la clave 'mcsc-slots'.
// Si el navegador no deja guardar, el juego sigue funcionando y avisa.

const KEY = 'mcsc-slots';
/** @typedef {import('./types').Career} Career */

export const store = {
  /** @type {(Career|null)[]} */ slots: [null, null, null],
  canSave: true,
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(v)) this.slots = [0, 1, 2].map(i => v[i] || null);
    } catch { this.canSave = false; }
    return this.slots;
  },
  write() {
    try { localStorage.setItem(KEY, JSON.stringify(this.slots)); } catch { this.canSave = false; }
  },
  /** @param {number} i @param {Career|null} C */
  put(i, C) { if (i >= 0) { this.slots[i] = C; this.write(); } },
};
