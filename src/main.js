// @ts-check
// Punto de entrada: conecta los clics y el teclado con las pantallas y arranca el juego.
import * as SC from './ui/screens.js';
import * as MV from './ui/matchView.js';
import { closeModal, isModalOpen } from './ui/dom.js';
import { app } from './ui/state.js';
import { applyTheme, setTheme } from './ui/theme.js';

/** @typedef {import('./types').Plan} Plan */

/** Acciones de los botones con data-go="…". @type {Record<string, () => void>} */
const GO = {
  create: SC.createCareer,
  start: () => { closeModal(); if (MV.resumeMatch()) return; const n = SC.nextOpponent(); if (n) MV.showPlan(n.team, n.home); },
  kick: MV.kickOff,
  hub: SC.showHub,
  sim: SC.simulateMine,
  rest: SC.simulateRest,
  nextsea: SC.startNextSeason,
  retire: SC.retire,
  hall: SC.showHall,
  slots: () => { app.newForm = false; applyTheme();
SC.showSlots(); },
  backup: () => SC.showBackup(),
  bkcopy: SC.copyBackup,
  import: () => SC.showImport(),
  bkcheck: SC.checkImport,
};

document.addEventListener('click', e => {
  const b = /** @type {HTMLButtonElement|null} */(/** @type {HTMLElement} */(e.target).closest('button'));
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.go && GO[d.go]) return GO[d.go]();
  if (d.tab) return SC.setTab(/** @type {import('./ui/state.js').Tab} */(d.tab), d.psubGo);
  if (d.psub) return SC.setPSub(d.psub);
  if (d.look) return SC.changeLook(d.look);
  if (d.buylook) return SC.buyLook(d.buylook);
  if (d.nlook) return SC.pickNewLook(d.nlook);
  if (d.themeSet) { setTheme(d.themeSet); return SC.showHub(); }
  if (d.buy) return SC.buyBoost(d.buy);
  if (d.perm) return SC.buyPerm(d.perm);
  if (d.boost) return SC.toggleBoost(d.boost);
  if (d.node) return SC.selectNode(d.node);
  if (d.tnode) return SC.selectTreeNode(d.tnode);
  if (d.plan) return MV.choosePlan(/** @type {Plan} */(d.plan));
  if (d.plan2) return MV.changePlan(/** @type {Plan} */(d.plan2));
  if (d.qplan) return MV.quarterPlan(/** @type {Plan} */(d.qplan));
  if (d.atk) return MV.onAttack(d.atk);
  if (d.read) return MV.onRead(d.read);
  if (d.tm) return MV.timeoutMenu();
  if (d.tmk) return MV.onTimeout(d.tmk);
  if (d.up) return SC.addPoint(/** @type {import('./types').AttrKey} */(d.up));
  if (d.care) return SC.care(/** @type {import('./types').AttrKey} */(d.care));
  if (d.eq) return SC.equip(d.eq);
  if (d.pk) return MV.planToggle(d.pk);
  if (d.buymove) return SC.buyMoveAt(d.buymove);
  if (d.branch) return SC.pickBranch(d.branch);
  if (d.new !== undefined) return SC.newSlot(+d.new);
  if (d.del !== undefined) return SC.deleteSlot(+d.del);
  if (d.slot !== undefined) return SC.openSlot(+d.slot);
  if (d.bkslot !== undefined) return SC.importTo(+d.bkslot, b);
  if (d.npos) return SC.pickNewPos({ pos: /** @type {import('./types').PosName} */(d.npos) });
  if (d.narch) return SC.pickNewPos({ arch: d.narch });
  if (d.gpos) return SC.pickGuide(/** @type {import('./types').PosName} */(d.gpos));
});

// Teclado (ordenador): 1–9 atacan, T pide tiempo muerto, Esc cancela lecturas y tiempos muertos.
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = /** @type {HTMLElement} */(e.target).tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (isModalOpen()) {
    if (e.key === 'Escape') {
      const cancel = /** @type {HTMLButtonElement|null} */(document.querySelector('#modal [data-read="no"], #modal [data-tmk="no"]'));
      if (cancel) cancel.click();
    }
    return;
  }
  if (!app.S) return;
  if (/^[1-9]$/.test(e.key)) {
    const btn = /** @type {HTMLButtonElement|undefined} */(document.querySelectorAll('#acts [data-atk]')[+e.key - 1]);
    if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
  } else if (e.key === 't' || e.key === 'T') {
    const btn = /** @type {HTMLButtonElement|null} */(document.querySelector('#acts [data-tm]'));
    if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
  }
});

SC.showSlots();
