/* Side bar groups: which tools are every day, which are only for K–2 classes, and what to
   hide or bring back when the class changes. Plain logic with no page code, so it runs in
   the board and in `node --test`. */
(function (root) {
  'use strict';

  const EVERYDAY = Object.freeze(['picker', 'groups', 'timer', 'gbg', 'dice', 'hush', 'note']);
  const K2_TILES = Object.freeze(['whiteboard', 'pip']);
  const K2_MENUS = Object.freeze({ maths: Object.freeze(['jewels', 'mixup']), english: Object.freeze(['sleigh', 'globe']) });
  const K2_IDS = Object.freeze([...K2_TILES, ...K2_MENUS.maths, ...K2_MENUS.english]);
  const REMOVED = Object.freeze(['counter']);
  const LABELS = Object.freeze({
    picker: 'Picker', groups: 'Groups', timer: 'Timer', gbg: 'Cham­pions', dice: 'Dice', hush: 'Quiet Critters', note: 'Note',
    whiteboard: 'White­boards', pip: 'Pip', jewels: 'Magic Jewels', mixup: 'Mr MixUp', sleigh: "Santa's Sleigh", globe: 'Snow Globe',
    maths: 'Maths', english: 'English',
  });

  /* only the teacher's tick counts; a class name never does */
  const isK2 = cls => !!cls && cls.k2 === true;

  /* openIds: windows open now. away: K–2 windows hidden earlier, to bring back for a K–2 class. */
  const classSwitch = (cls, openIds, away) => {
    if (isK2(cls)) return { close: [], open: away.filter(id => !openIds.includes(id)), away: [] };
    const close = openIds.filter(id => K2_IDS.includes(id));
    return { close, open: [], away: [...new Set([...away, ...close])] };
  };

  const dropRemoved = widgets => { REMOVED.forEach(id => delete widgets[id]); return widgets; };

  const api = { EVERYDAY, K2_TILES, K2_MENUS, K2_IDS, REMOVED, LABELS, isK2, classSwitch, dropRemoved };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RailGroups = api;
})(typeof window !== 'undefined' ? window : globalThis);
