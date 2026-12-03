// Run with: node --test "tests/*.test.*"
const test = require('node:test');
const assert = require('node:assert/strict');
const CL = require('../champions-logic.js');

test('team colours follow team order; third is lilac', () => {
  assert.deepEqual(CL.colour(0), { c: '#f4c51f', soft: '#ffe9a3' });
  assert.equal(CL.colour(2).c, '#a98bdc');
  assert.deepEqual(CL.colour(6), CL.colour(0));
});

test('blob shapes differ by team and repeat every 4', () => {
  assert.notEqual(CL.blob(0).radius, CL.blob(1).radius);
  assert.equal(CL.blob(4).radius, CL.blob(0).radius);
  assert.equal(CL.blob(1).rot, 2);
  assert.equal(CL.blob(2).angle, 95);
});

test('up to 5 stars then +n', () => {
  assert.deepEqual(CL.starRow(0), { shown: 0, more: 0 });
  assert.deepEqual(CL.starRow(5), { shown: 5, more: 0 });
  assert.deepEqual(CL.starRow(12), { shown: 5, more: 7 });
});

test('classic marks: on the limit is not over', () => {
  assert.deepEqual(CL.markRow(4, 4), { shown: 4, more: 0, over: false });
  assert.equal(CL.markRow(5, 4).over, true);
});

test('winner headline', () => {
  assert.equal(CL.headline([], 4), 'Not this time!');
  assert.equal(CL.headline(['Team 2'], 4), 'Team 2 wins!');
  assert.equal(CL.headline(['Team 1', 'Team 3'], 4), 'Team 1 & Team 3 win!');
  assert.equal(CL.headline(['A', 'B'], 2), 'Every team wins!');
});
