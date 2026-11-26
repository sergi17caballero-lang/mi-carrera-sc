// @ts-check
// Copia de seguridad: la carrera entera como un código de texto (MCSC1: + JSON en base64).
// Usa TextEncoder, así funciona igual en el navegador y en Node (pruebas).

export const BACKUP_PREFIX = 'MCSC1:';

/** @param {import('../types').Career} C */
export function exportCode(C) {
  const bytes = new TextEncoder().encode(JSON.stringify(C));
  let bin = ''; for (const b of bytes) bin += String.fromCharCode(b);
  return BACKUP_PREFIX + btoa(bin);
}
/** Devuelve la carrera o null si el código no es válido. @param {string} text @returns {import('../types').Career|null} */
export function parseCode(text) {
  const t = (text || '').trim().replace(/\s+/g, '');
  if (!t.startsWith(BACKUP_PREFIX)) return null;
  try {
    const bin = atob(t.slice(BACKUP_PREFIX.length));
    const c = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))));
    return c && typeof c.name === 'string' && c.attr && c.st ? c : null;
  } catch { return null; }
}
