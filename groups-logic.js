/* Group maker rules: the nine palette cards (card colour + its partner colour for the heading,
   names and nothing else), how many groups a setting makes, and the set-up summary line.
   Plain logic with no page code, so it runs in the board and in `node --test`. */
(function (root) {
  'use strict';

  /* the teacher's palette, in its order: card colour, then the matching text colour */
  const PALETTE = Object.freeze([
    { bg: '#80b0e8', fg: '#f4d242' },   // Airplane View + Pure Sun
    { bg: '#ffc0c0', fg: '#c45f3f' },   // Peony Bundle + Tomato Jam
    { bg: '#008471', fg: '#d6d35f' },   // Tropical Rain + Limeade
    { bg: '#d1caea', fg: '#c45f3f' },   // Autumn Lavender + Tomato Jam
    { bg: '#d6d35f', fg: '#008471' },   // Limeade + Tropical Rain
    { bg: '#c45f3f', fg: '#ffc0c0' },   // Tomato Jam + Peony Bundle
    { bg: '#f4d242', fg: '#008471' },   // Pure Sun + Tropical Rain
    { bg: '#898e46', fg: '#ffc0c0' },   // Monet Ponds + Peony Bundle
    { bg: '#f29cc3', fg: '#c45f3f' },   // Bubble Gum + Tomato Jam
  ].map(Object.freeze));
  const colour = i => PALETTE[i % PALETTE.length];

  /* by: 'groups' = this many groups; 'size' = this many in each (leftovers join groups, never a group short) */
  const groupCount = (here, by, count) => {
    if (here <= 0) return 0;
    const n = by === 'size' ? Math.floor(here / count) : count;
    return Math.max(1, Math.min(here, n));
  };

  const summary = (here, away, by, count) => {
    const head = `${here} here` + (away ? ` · ${away} away` : '');
    const g = groupCount(here, by, count);
    if (!g) return head;
    const lo = Math.floor(here / g), hi = Math.ceil(here / g);
    return `${head} → ${g} group${g === 1 ? '' : 's'} of ${lo === hi ? lo : `${lo} or ${hi}`}`;
  };

  /* saved groups are shown again only on the day they were made, and only while everyone in them is still here */
  const stillGood = (groups, here, madeOn, today) => {
    if (!groups || madeOn !== today) return false;
    const present = new Set(here);
    return groups.every(g => g.every(n => present.has(n)));
  };

  const api = { PALETTE, colour, groupCount, summary, stillGood };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GroupsLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
