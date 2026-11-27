// Construye dist/index.html: un único archivo con el CSS y todos los módulos dentro.
// Sirve para publicar el juego y para abrirlo con doble clic, sin servidor.
// Sin dependencias: cada módulo se envuelve en una función y sus exports se pasan por objetos.
// Uso: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IMPORT_RE = /^import\s+(?:\*\s+as\s+(\w+)|\{([^}]*)\})\s+from\s+'([^']+)';?\s*$/gm;
const EXPORT_RE = /^export\s+(?:async\s+)?(function\*?|const|let|class)\s+([\w$]+)/gm;

/** @type {Map<string, {id:string, code:string}>} */
const mods = new Map();
const order = [];
const visiting = new Set();

/** Versión ligera para publicar: sin comentarios ni sangrías (el código fuente no cambia).
 * Solo quita comentarios que empiezan una línea (de línea o de bloque), así no toca cadenas ni plantillas.
 * @param {string} src */
function slimJS(src) {
  const out = []; let inBlock = false;
  for (const line of src.split(/\r?\n/)) {
    let t = line.trimStart();
    if (inBlock) { const e = t.indexOf('*/'); if (e < 0) continue; inBlock = false; t = t.slice(e + 2).trimStart(); if (!t) continue; }
    else if (t.startsWith('//')) continue;
    else if (t.startsWith('/*')) { const e = t.indexOf('*/', 2); if (e < 0) { inBlock = true; continue; } t = t.slice(e + 2).trimStart(); if (!t) continue; }
    if (t) out.push(t);
  }
  return out.join('\n');
}
/** CSS sin comentarios ni líneas vacías. @param {string} css */
const slimCSS = css => css.replace(/\/\*[\s\S]*?\*\//g, '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).join('\n')
  // Espacios sobrantes junto a llaves, punto y coma y dos puntos de las declaraciones (no cambia el resultado).
  .replace(/\s*([{};])\s*/g, '$1').replace(/:\s+/g, ':').replace(/;}/g, '}');

function load(file) {
  if (mods.has(file)) return mods.get(file);
  if (visiting.has(file)) throw new Error(`Importación circular en ${relative(root, file)}`);
  visiting.add(file);
  let src = slimJS(readFileSync(file, 'utf8'));
  const id = '__m_' + relative(root, file).replace(/[^a-zA-Z0-9]/g, '_');
  src = src.replace(IMPORT_RE, (_, ns, names, spec) => {
    const dep = load(resolve(dirname(file), spec));
    if (ns) return `const ${ns} = ${dep.id};`;
    return `const { ${names.trim().replace(/\s+as\s+/g, ': ')} } = ${dep.id};`;
  });
  if (/^\s*import\s/m.test(src)) throw new Error(`Import no soportado en ${relative(root, file)}`);
  const names = [];
  src = src.replace(EXPORT_RE, (_, kind, name) => { names.push(name); return `${kind} ${name}`; });
  if (/^export\s/m.test(src)) throw new Error(`Export no soportado en ${relative(root, file)}`);
  const mod = { id, code: `const ${id} = (() => {\n${src}\nreturn { ${names.join(', ')} };\n})();` };
  visiting.delete(file); mods.set(file, mod); order.push(mod);
  return mod;
}

load(resolve(root, 'src/main.js'));
const js = `(() => {\n'use strict';\n${order.map(m => m.code).join('\n\n')}\n})();`;
if (/<\/script/i.test(js)) throw new Error('El código contiene </script>');
new Function(js); // comprobación de sintaxis

// Cada hoja de estilos local (<link rel="stylesheet" href="src/….css">) se mete dentro del HTML.
let html = readFileSync(resolve(root, 'index.html'), 'utf8')
  .replace(/<link rel="stylesheet" href="(src\/[^"]+\.css)">/g, (_, p) => `<style>\n${slimCSS(readFileSync(resolve(root, p), 'utf8'))}</style>`)
  .replace(/<!-- BUILD:SCRIPT -->[\s\S]*<!-- \/BUILD:SCRIPT -->/, () => `<script>\n${js}\n</script>`);

mkdirSync(resolve(root, 'dist'), { recursive: true });
writeFileSync(resolve(root, 'dist/index.html'), html);
console.log(`dist/index.html · ${order.length} módulos · ${(html.length / 1024).toFixed(0)} KB`);
