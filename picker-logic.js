/* Student picker rules: which painted pattern a child gets, who is picked next, the count line,
   and how big a name can be on the card. Plain logic with no page code, so it runs in the board
   and in `node --test`. */
(function (root) {
  'use strict';

  const PATTERNS = 24;

  /* class-list order, repeating after 24; -1 for a name that isn't in the class */
  const patternIndex = (students, name) => {
    const i = students.indexOf(name);
    return i < 0 ? -1 : i % PATTERNS;
  };

  /* With no repeats, only children not yet picked; once everyone has had a turn a fresh round starts. */
  const pickFrom = (here, done, noRepeat, rnd = Math.random) => {
    if (!here.length) return { winner: null, done };
    const left = noRepeat ? here.filter(n => !done.includes(n)) : here;
    const fresh = noRepeat && !left.length;
    const pool = fresh ? here : left;
    const winner = pool[Math.floor(rnd() * pool.length)];
    if (!noRepeat) return { winner, done };
    return { winner, done: fresh ? [winner] : [...done, winner] };
  };

  const countText = (hereCount, doneCount, noRepeat, picked) => {
    if (!picked) return `${hereCount} here · tap to pick`;
    return noRepeat ? `${hereCount - doneCount} of ${hereCount} left` : `${hereCount} here`;
  };

  /* font size in card units (the card is 200 x 74) */
  const nameSize = name => (name ? Math.min(30, 112 / (Math.max(name.length, 3) * 0.5)) : 30);

  const api = { patternIndex, pickFrom, countText, nameSize };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PickerLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
