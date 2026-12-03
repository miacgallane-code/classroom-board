// Run with: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const RG = require('../rail-groups.js');

test('every day tools are the same for every class, in side bar order', () => {
  assert.deepEqual(RG.EVERYDAY, ['picker', 'groups', 'timer', 'gbg', 'dice', 'hush', 'note']);
  assert.ok(!RG.EVERYDAY.includes('counter'));
});

test('K–2 ids are the two tiles plus the Maths and English games', () => {
  assert.deepEqual(RG.K2_IDS, ['whiteboard', 'pip', 'jewels', 'mixup', 'sleigh', 'globe']);
});

test('only a class with k2 === true is K–2; old classes and new ones are not', () => {
  assert.equal(RG.isK2({ name: 'Kinder K', students: [] }), false); // name alone never counts
  assert.equal(RG.isK2({ k2: true }), true);
  assert.equal(RG.isK2({ k2: 'yes' }), false);
  assert.equal(RG.isK2(undefined), false);
});

test('switching to a 3–6 class closes open K–2 windows and remembers them', () => {
  const r = RG.classSwitch({ k2: false }, ['picker', 'jewels', 'pip'], []);
  assert.deepEqual(r, { close: ['jewels', 'pip'], open: [], away: ['jewels', 'pip'] });
});

test('switching back to a K–2 class reopens exactly the remembered windows', () => {
  const r = RG.classSwitch({ k2: true }, ['picker'], ['jewels', 'pip']);
  assert.deepEqual(r, { close: [], open: ['jewels', 'pip'], away: [] });
});

test('round trip K–2 → 3–6 → K–2 gives back the same windows', () => {
  const a = RG.classSwitch({ k2: false }, ['timer', 'sleigh'], []);
  const b = RG.classSwitch({ k2: false }, ['timer'], a.away); // another 3–6 class: nothing changes
  assert.deepEqual(b, { close: [], open: [], away: ['sleigh'] });
  const c = RG.classSwitch({ k2: true }, ['timer'], b.away);
  assert.deepEqual(c.open, ['sleigh']);
});

test('a 3–6 class with a remembered window already open keeps it once only', () => {
  const r = RG.classSwitch({ k2: false }, ['globe'], ['globe']);
  assert.deepEqual(r.away, ['globe']);
});

test('a K–2 class does not reopen a window that is already open', () => {
  const r = RG.classSwitch({ k2: true }, ['pip'], ['pip', 'mixup']);
  assert.deepEqual(r.open, ['mixup']);
});

test('saved Counter state is dropped and everything else is kept', () => {
  const w = { counter: { open: true, data: {} }, timer: { open: true } };
  assert.deepEqual(Object.keys(RG.dropRemoved(w)), ['timer']);
});
