// Run with: node --test "tests/*.test.*"
const test = require('node:test');
const assert = require('node:assert/strict');
const PT = require('../patterns.js');

test('24 patterns, one per child', () => {
  assert.equal(PT.COUNT, 24);
  assert.equal(PT.TABLE.length, 24);
});

test('markup has 24 pattern elements with prefixed ids', () => {
  const m = PT.markup('pp');
  assert.equal((m.match(/<pattern /g) || []).length, 24);
  assert.ok(m.includes('id="pp0"') && m.includes('id="pp23"'));
});

test('table is the approved one from picker-v9 (first and last entries)', () => {
  assert.deepEqual(PT.TABLE[0], ['hs', '#ef6aa0', '#2f9a5a']);
  assert.deepEqual(PT.TABLE[23], ['wave', '#e6e0f7', '#7c6bd0']);
});
