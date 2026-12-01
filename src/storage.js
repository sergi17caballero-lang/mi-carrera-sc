// @ts-check
// Guardado en el navegador: 3 ranuras en localStorage bajo la clave 'mcsc-slots'.
// Si el navegador no deja guardar, el juego sigue funcionando y avisa.

const KEY = 'mcsc-slots', HALL = 'mcsc-hall';
/** @typedef {import('./types').Career} Career */
/** @typedef {import('./types').HallEntry} HallEntry */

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
  /** Salón de la fama (v8), el más reciente primero. @returns {HallEntry[]} */
  loadHall() {
    try {
      const v = JSON.parse(localStorage.getItem(HALL) || '[]');
      return Array.isArray(v) ? v.filter(e => e && typeof e.name === 'string' && Array.isArray(e.titles)) : [];
    } catch { return []; }
  },
  /** Retira la carrera de una ranura: guarda primero su cuadro y solo después libera la ranura. Si algo falla,
   * lo deja todo como estaba y devuelve false. @param {number} i @param {HallEntry} e */
  retire(i, e) {
    const old = this.loadHall(), slots = this.slots.slice();
    try { localStorage.setItem(HALL, JSON.stringify([e, ...old])); } catch { return false; }
    slots[i] = null;
    try { localStorage.setItem(KEY, JSON.stringify(slots)); }
    catch { try { localStorage.setItem(HALL, JSON.stringify(old)); } catch { /* no se pudo deshacer */ } return false; }
    this.slots = slots;
    return true;
  },
  /** @param {number} i @param {Career|null} C */
  put(i, C) { if (i >= 0) { this.slots[i] = C; this.write(); } },
};
