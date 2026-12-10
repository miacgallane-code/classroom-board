const test = require('node:test');
const assert = require('node:assert');
const GL = require('../groups-logic.js');

test('nine palette cards, each a card colour and its partner text colour', () => {
  assert.strictEqual(GL.PALETTE.length, 9);
  assert.deepStrictEqual(GL.PALETTE[0], { bg: '#80b0e8', fg: '#f4d242' });   // Airplane View + Pure Sun
  assert.deepStrictEqual(GL.PALETTE[2], { bg: '#008471', fg: '#d6d35f' });   // Tropical Rain + Limeade
  assert.deepStrictEqual(GL.PALETTE[8], { bg: '#f29cc3', fg: '#c45f3f' });   // Bubble Gum + Tomato Jam
});

test('colours start again after nine groups', () => {
  assert.deepStrictEqual(GL.colour(9), GL.PALETTE[0]);
  assert.deepStrictEqual(GL.colour(11), GL.PALETTE[2]);
});

test('"groups" makes exactly that many groups', () => {
  assert.strictEqual(GL.groupCount(26, 'groups', 6), 6);
});

test('"people in each group" makes as many full groups as fit; leftovers join them', () => {
  assert.strictEqual(GL.groupCount(26, 'size', 4), 6);
  assert.strictEqual(GL.groupCount(27, 'size', 3), 9);
});

test('never fewer than one group, never more groups than children', () => {
  assert.strictEqual(GL.groupCount(3, 'size', 5), 1);
  assert.strictEqual(GL.groupCount(4, 'groups', 6), 4);
  assert.strictEqual(GL.groupCount(0, 'groups', 6), 0);
});

test('summary line tells the teacher what they will get', () => {
  assert.strictEqual(GL.summary(26, 1, 'groups', 6), '26 here · 1 away → 6 groups of 4 or 5');
  assert.strictEqual(GL.summary(24, 0, 'size', 4), '24 here → 6 groups of 4');
  assert.strictEqual(GL.summary(1, 0, 'groups', 6), '1 here → 1 group of 1');
  assert.strictEqual(GL.summary(0, 3, 'groups', 6), '0 here · 3 away');
});
