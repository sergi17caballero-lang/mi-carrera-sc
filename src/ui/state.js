// @ts-check
// Estado de la interfaz: qué carrera está abierta, el partido en curso y los formularios.

/** @typedef {'inicio'|'mapa'|'jugador'|'arbol'|'tienda'|'liga'|'opciones'|'ayuda'|'guia'} Tab */

export const app = {
  /** carrera abierta @type {import('../types').Career|null} */ C: null,
  /** ranura de la carrera abierta */ cur: -1,
  /** partido en curso @type {import('../types').Match|null} */ S: null,
  /** formulario de carrera nueva: ranura abierta o false */ newForm: /** @type {number|false} */(false),
  newPos: /** @type {import('../types').PosName} */('Base'),
  /** perfil elegido al crear la carrera (v7) */ newArch: 'eq',
  /** posición abierta en la Guía (v7; '' = la tuya) */ gPos: /** @type {import('../types').PosName|''} */(''),
  /** aspecto elegido rápido al crear la carrera (v6) */ newLook: { skin: '#f1c9a5', hair: 'short', hairColor: '#2a1d14' },
  /** confirmaciones de dos toques (borrar / sobrescribir) */ delAsk: -1, bkAsk: -1,
  /** retirarse: primer toque dado, y si falló el guardado (v8) */ retireAsk: false, retireErr: false,
  /** aviso para la ficha */ hubMsg: '',
  /** sección de la ficha (v5: se abre en el Inicio) */ tab: /** @type {Tab} */('inicio'),
  /** mejoras elegidas para el próximo partido @type {string[]} */ boosts: [],
  /** nodo del mapa seleccionado ('' = el que toca) */ mapSel: '',
  /** apartado de Mi jugador */ pSub: /** @type {import('./playerView.js').PlayerSub} */('ficha'),
  /** movimiento del árbol con la ficha abierta ('' = el primero que puedes desbloquear) */ treeSel: '',
  /** partido recién jugado: el muñeco avanza desde ahí */ moveFrom: '',
  /** partido elegido en el plan de partido, antes de empezar */ plan: /** @type {{team: string, home: boolean}|null} */(null),
  /** no recentrar el mapa al repintar (al tocar un nodo) */ keepMapScroll: false,
};

/** Carrera abierta (error si no hay). */
export function career() { if (!app.C) throw new Error('No hay carrera abierta'); return app.C; }
/** Partido en curso (error si no hay). */
export function match() { if (!app.S) throw new Error('No hay partido'); return app.S; }
