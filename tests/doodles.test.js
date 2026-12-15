// Run with: node --test "tests/*.test.*"
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../doodles.js');

test('eight palette swatches, each with background, pattern colour and number colour', () => {
  assert.equal(D.SWATCHES.length, 8);
  D.SWATCHES.forEach(s => { assert.equal(s.length, 3); s.forEach(c => assert.match(c, /^#[0-9a-f]{6}$/i)); });
});

test('every pattern kind makes a CSS url with the colour encoded', () => {
  for (const k of D.KINDS) {
    const css = D.pattern(k, '#f08cba');
    assert.ok(css.startsWith('url("data:image/svg+xml,'), k);
    assert.ok(css.includes('%23f08cba'), k);
    assert.ok(!css.includes('#'), k);
  }
});

test('a number picks a pattern kind, wrapping round', () => {
  assert.equal(D.pattern(0, '#000'), D.pattern('dots', '#000'));
  assert.equal(D.pattern(D.KINDS.length, '#000'), D.pattern(0, '#000'));
});

test('six critters, each drawn the same way every time', () => {
  assert.equal(D.CRITTERS.length, 6);
  for (const k of D.CRITTERS) {
    const a = D.critter(k, 3);
    assert.equal(a, D.critter(k, 3), k);
    assert.ok(a.startsWith('<svg viewBox="0 0 200 160"'), k);
    assert.ok(!/undefined|NaN/.test(a), k);
  }
});

test('the picture background has its own patterns and no stray values', () => {
  const s = D.scene(700, 300, 'zz');
  assert.ok(s.includes('id="zz0"') && s.includes('url(#zz0)'));
  assert.ok(!/undefined|NaN/.test(s));
});

test('a softened pattern wraps the shapes in an opacity group', () => {
  assert.ok(D.pattern('dots', '#000', 0.2).includes(encodeURIComponent('<g opacity="0.2">')));
  assert.ok(!D.pattern('dots', '#000').includes('opacity'));
});
