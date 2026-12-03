// Run with: node --test "tests/*.test.*"
const test = require('node:test');
const assert = require('node:assert/strict');
const PL = require('../picker-logic.js');

test('pattern follows class-list order and repeats after 24', () => {
  const kids = Array.from({ length: 26 }, (_, i) => 'K' + i);
  assert.equal(PL.patternIndex(kids, 'K0'), 0);
  assert.equal(PL.patternIndex(kids, 'K23'), 23);
  assert.equal(PL.patternIndex(kids, 'K25'), 1);
});

test('a name not in the class gets no pattern', () => {
  assert.equal(PL.patternIndex(['Ava'], 'Zed'), -1);
});

test('no repeats: never picks someone already done', () => {
  for (let i = 0; i < 50; i++) {
    const r = PL.pickFrom(['Ava', 'Ben', 'Cy'], ['Ava', 'Ben'], true);
    assert.equal(r.winner, 'Cy');
    assert.deepEqual(r.done, ['Ava', 'Ben', 'Cy']);
  }
});

test('no repeats: when everyone is done a fresh round starts', () => {
  const r = PL.pickFrom(['Ava', 'Ben'], ['Ava', 'Ben'], true, () => 0);
  assert.equal(r.winner, 'Ava');
  assert.deepEqual(r.done, ['Ava']);
});

test('repeats allowed: done list is left alone', () => {
  const r = PL.pickFrom(['Ava', 'Ben'], ['Ava'], false, () => 0);
  assert.equal(r.winner, 'Ava');
  assert.deepEqual(r.done, ['Ava']);
});

test('nobody here: no winner', () => {
  assert.equal(PL.pickFrom([], [], true).winner, null);
});

test('count text before and after a pick', () => {
  assert.equal(PL.countText(24, 0, true, false), '24 here · tap to pick');
  assert.equal(PL.countText(24, 12, true, true), '12 of 24 left');
  assert.equal(PL.countText(22, 3, false, true), '22 here'); // two away today
});

test('long names get smaller, short names cap at 30', () => {
  assert.equal(PL.nameSize('Ava'), 30);
  assert.equal(PL.nameSize(''), 30);
  assert.ok(PL.nameSize('Maximilian-Alexander') < 12);
});
