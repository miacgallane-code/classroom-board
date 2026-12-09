const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../timer-logic.js');

test('fmt shows minutes and two-digit seconds', () => {
  assert.equal(T.fmt(300), '5:00');
  assert.equal(T.fmt(9), '0:09');
  assert.equal(T.fmt(5999), '99:59');
  assert.equal(T.fmt(0), '0:00');
});

test('countdown sand runs from full to empty', () => {
  assert.equal(T.sandFraction('down', 0, 60000), 1);
  assert.equal(T.sandFraction('down', 30000, 60000), 0.5);
  assert.equal(T.sandFraction('down', 90000, 60000), 0);
});

test('stopwatch sand runs through once a minute and starts again', () => {
  assert.equal(T.sandFraction('up', 0, 0), 1);
  assert.equal(T.sandFraction('up', 15000, 0), 0.75);
  assert.equal(T.sandFraction('up', 60000, 0), 1);
  assert.equal(T.sandFraction('up', 75000, 0), 0.75);
});

test('a full timer has sand in the top and none in the bottom', () => {
  const s = T.sandShape(1);
  assert.equal(s.level, T.GEOM.top);
  assert.equal(s.dip, 0);
  assert.equal(s.mound, 0);
});

test('an empty timer has no sand in the top and a full mound', () => {
  const s = T.sandShape(0);
  assert.equal(s.level, null);
  assert.equal(s.mound, T.GEOM.moundMax);
});

test('the top drops and the mound rises evenly', () => {
  const a = T.sandShape(0.75), b = T.sandShape(0.25);
  assert.ok(b.level > a.level, 'level moves down toward the neck');
  assert.ok(b.mound > a.mound, 'mound grows');
  assert.ok(Math.abs(T.sandShape(0.5).mound - T.GEOM.moundMax / 2) < 1e-9);
});

test('there are four sounds, in menu order', () => {
  assert.deepEqual(T.SOUNDS.map(s => s.id), ['chimes', 'marimba', 'bells', 'gentle']);
  assert.deepEqual(T.SOUNDS.map(s => s.name), ['Chimes', 'Marimba', 'Bells', 'Gentle']);
});

test('each sound lasts about six seconds', () => {
  for (const { id } of T.SOUNDS) {
    const len = T.length(id);
    assert.ok(len >= 5 && len <= 7, `${id} is ${len}s`);
  }
});

test('every note is playable', () => {
  for (const { id } of T.SOUNDS) for (const n of T.notes(id)) {
    assert.ok(n.t >= 0 && n.f > 20 && n.f < 8000 && n.dur > 0, `${id} note ${JSON.stringify(n)}`);
    assert.ok(n.gain > 0 && n.gain <= 1);
    assert.ok(Array.isArray(n.partials) && n.partials.length > 0);
  }
});

test('Gentle is softer than the others', () => {
  const peak = id => Math.max(...T.notes(id).map(n => n.gain));
  for (const id of ['chimes', 'marimba', 'bells']) assert.ok(peak('gentle') < peak(id), id);
});

test('an unknown sound falls back to Chimes', () => {
  assert.deepEqual(T.notes('nope'), T.notes('chimes'));
});
