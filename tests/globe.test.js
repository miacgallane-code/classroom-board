// Run with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../globe-logic.js');
const { words: WORDS } = require('../globe-words.js');

const LIST = ('name game make bake cake lake came gate late hate made gave cape tape shape save cave shade whale take safe lane same mate wake pale fake tame maze '
  + 'like mine bike hike line nine hide side kite five hive drive time pile while smile white dive slime life slide bite ride prize wipe').split(' ');
const ALL = WORDS.map(w => w.word);
const play = (g, charm, child = 'Ava') => {
  g = G.choose(G.pick(g, child), charm);
  g = G.checked(G.show(g));
  return G.unlock(G.tap(g, G.sounds(g.turn.word).length - 1));
};

test('all 54 words are there, once each', () => {
  assert.equal(LIST.length, 54);
  assert.deepEqual([...ALL].sort(), [...LIST].sort());
});

test('every word has a picture and a sentence with one gap that never gives the word away', () => {
  for (const w of WORDS) {
    assert.ok(w.pic && w.pic.length > 200, `${w.word} needs a proper picture`);
    assert.doesNotMatch(w.pic, /NaN|undefined|<text/, `${w.word}'s picture is broken or has writing in it`);
    assert.equal(w.say.split('___').length, 2, `${w.word} needs exactly one gap`);
    assert.doesNotMatch(w.say, new RegExp(`\\b${w.word}`, 'i'), `${w.word}'s sentence gives it away`);
  }
});

test('words split into sounds, with sh and wh kept together and the bossy e last', () => {
  const split = w => G.sounds(w).map(s => s.text).join(' ');
  assert.equal(split('gave'), 'g a v e');
  assert.equal(split('shape'), 'sh a p e');
  assert.equal(split('whale'), 'wh a l e');
  assert.equal(split('white'), 'wh i t e');
  assert.equal(split('slide'), 's l i d e');
  assert.equal(split('prize'), 'p r i z e');
});

test('every word has one bossy e, at the end, and one vowel it bosses', () => {
  for (const w of LIST) {
    const s = G.sounds(w);
    assert.equal(s.map(x => x.text).join(''), w);
    assert.equal(s.at(-1).kind, 'e', w);
    assert.equal(s.filter(x => x.kind === 'e').length, 1, w);
    assert.equal(s.filter(x => x.kind === 'vowel').length, 1, w);
    assert.match(s.at(-3).text, /^[ai]$/, w);
    assert.equal(s.at(-3).kind, 'vowel', w);
  }
});

test('a game has 20 different words, mixing a_e and i_e', () => {
  for (let k = 0; k < 50; k++) {
    const q = G.newGame(ALL, []).queue;
    assert.equal(q.length, 20);
    assert.equal(new Set(q).size, 20);
    const a = q.filter(w => G.sounds(w).at(-3).text === 'a').length;
    assert.ok(a >= 9 && a <= 12, `${a} a_e words`);
  }
});

test('three games cover all 54 words, and no word repeats until every word has had a turn', () => {
  let seen = [];
  const order = [];
  for (let k = 0; k < 3; k++) {
    let g = G.newGame(ALL, seen);
    for (let c = 1; c <= 20; c++) { const w = g.queue[0]; g = play(g, c); seen = G.mark(ALL, seen, w); order.push(w); }
  }
  assert.equal(new Set(order.slice(0, 54)).size, 54);
  assert.equal(seen.length, 6);
});

test('words from a game that ends early come back if they weren’t spelled', () => {
  let g = G.newGame(ALL, []);
  const first = g.queue[0];
  g = play(g, 4);
  const seen = G.mark(ALL, [], first);
  assert.deepEqual(seen, [first]);
  const used = new Set();
  let s = seen;
  for (let k = 0; k < 2; k++) G.newGame(ALL, s).queue.forEach(w => { used.add(w); s = G.mark(ALL, s, w); });
  assert.ok(!used.has(first));
});

test('a child has to be picked before a charm opens, and a used charm stays used', () => {
  let g = G.newGame(ALL, []);
  assert.equal(G.choose(g, 3).turn, null);
  g = play(g, 3);
  assert.deepEqual(g.used, [3]);
  g = G.pick(g, 'Ben');
  assert.equal(G.choose(g, 3).turn.phase, 'choose');
  assert.equal(G.choose(g, 17).turn.phase, 'write');
});

test('the steps only happen in order: write, check, find the e, then unlock', () => {
  let g = G.choose(G.pick(G.newGame(ALL, []), 'Ava'), 12);
  const e = G.sounds(g.turn.word).length - 1;
  assert.equal(g.turn.phase, 'write');
  assert.equal(G.tap(g, e).turn.phase, 'write');
  assert.equal(G.checked(g).turn.phase, 'write');
  g = G.show(g);
  assert.equal(g.turn.phase, 'check');
  assert.equal(G.tap(g, e).turn.phase, 'check');
  assert.equal(G.unlock(g).used.length, 0);
  g = G.checked(g);
  assert.equal(g.turn.phase, 'find');
  assert.equal(G.tap(g, 0).turn.phase, 'find');
  g = G.tap(g, e);
  assert.equal(g.turn.phase, 'found');
  g = G.unlock(g);
  assert.deepEqual([g.used, g.turn, g.queue.length, g.spelled.length], [[12], null, 19, 1]);
});

test('a charm can be put back while writing, and keeps the same child and word', () => {
  let g = G.choose(G.pick(G.newGame(ALL, []), 'Ava'), 5);
  const word = g.turn.word;
  g = G.putBack(g);
  assert.deepEqual([g.turn.child, g.turn.phase, g.used.length], ['Ava', 'choose', 0]);
  assert.equal(G.choose(g, 6).turn.word, word);
  assert.equal(G.putBack(G.show(G.choose(g, 6))).turn.phase, 'check');
});

test('the middle star stays locked until all 20 charms are used', () => {
  let g = G.newGame(ALL, []);
  for (let c = 1; c <= 19; c++) g = play(g, c);
  assert.equal(G.ready(g), false);
  assert.equal(G.wake(g).done, false);
  g = play(g, 20);
  assert.equal(G.ready(g), true);
  assert.equal(G.wake(g).done, true);
});

test('a game can have any number of words from 1 to 20, with that many charms', () => {
  for (const n of [1, 3, 5, 8, 10, 13, 20]) {
    const g = G.newGame(ALL, [], n);
    assert.equal(g.queue.length, n);
    assert.equal(new Set(g.queue).size, n);
    assert.equal(g.charms.length, n);
    assert.equal(new Set(g.charms).size, n);
    assert.ok(g.charms.every(c => c >= 1 && c <= 20));
    const left = g.charms.filter(c => c <= 10).length;
    assert.ok(Math.abs(left - (n - left)) <= 1, `${n} charms split ${left} and ${n - left}`);
  }
  assert.equal(G.newGame(ALL, [], 0).queue.length, 1);
  assert.equal(G.newGame(ALL, [], 99).queue.length, 20);
});

test('in a short game the star opens after the last charm, and hidden charms can’t be picked', () => {
  let g = G.newGame(ALL, [], 5);
  const hidden = [...Array(20).keys()].map(i => i + 1).find(c => !g.charms.includes(c));
  assert.equal(G.choose(G.pick(g, 'Ava'), hidden).turn.phase, 'choose');
  g.charms.slice(0, 4).forEach(c => { g = play(g, c); });
  assert.equal(G.ready(g), false);
  g = play(g, g.charms[4]);
  assert.equal(G.ready(g), true);
  assert.equal(G.wake(g).done, true);
  assert.equal(G.pick(g, 'Ben').turn, null);
});

test('short games still give every word a turn before any repeats', () => {
  let seen = [];
  const order = [];
  for (let k = 0; k < 11; k++) {
    let g = G.newGame(ALL, seen, 5);
    g.charms.forEach(c => { const w = g.queue[0]; g = play(g, c); seen = G.mark(ALL, seen, w); order.push(w); });
  }
  assert.equal(new Set(order.slice(0, 54)).size, 54);
});

test('a game saved before you could choose how many still has 20 charms', () => {
  const old = { queue: ALL.slice(0, 20), used: [], spelled: [], turn: null, done: false };
  assert.equal(G.charmsOf(old).length, 20);
  assert.equal(G.ready({ ...old, used: [1, 2, 3] }), false);
});

test('names come up once each before anyone repeats, and skip anyone away', () => {
  let pool = [];
  const names = ['Ava', 'Ben', 'Cy'], got = [];
  for (let k = 0; k < 3; k++) { const r = G.nextName(pool, names); got.push(r.name); pool = r.pool; }
  assert.equal(new Set(got).size, 3);
  for (let k = 0; k < 20; k++) assert.notEqual(G.nextName(['Ava', 'Ben'], ['Ben', 'Cy']).name, 'Ava');
  assert.equal(G.nextName([], []).name, null);
});
