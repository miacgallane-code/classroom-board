/* Class Champions rules: team colours in team order, each team's hand-cut bubble shape, how many
   stars or marks show on the name line, and the winner line. Plain logic with no page code, so it
   runs in the board and in `node --test`. */
(function (root) {
  'use strict';

  /* main colour and soft colour (for the striped bubble rim), in team order */
  const COLOURS = Object.freeze([
    { c: '#f4c51f', soft: '#ffe9a3' },   // butter yellow
    { c: '#57b1a8', soft: '#cfeae5' },   // sea green
    { c: '#a98bdc', soft: '#e7ddf7' },   // lilac purple
    { c: '#80b0e8', soft: '#d6e6f8' },   // cornflower blue
    { c: '#f2806f', soft: '#fcd0c8' },   // coral
    { c: '#ef8fb6', soft: '#fbdbe8' },   // soft pink
  ].map(Object.freeze));
  const colour = i => COLOURS[i % COLOURS.length];

  const RADII = ['62% 38% 55% 45% / 58% 52% 48% 42%', '45% 58% 40% 60% / 52% 40% 60% 48%',
    '55% 45% 62% 38% / 44% 58% 42% 56%', '40% 60% 48% 52% / 60% 46% 54% 40%'];
  const TILTS = [-3, 2, -2, 3];
  const blob = i => ({ radius: RADII[i % 4], rot: TILTS[i % 4], angle: 35 + i * 30 });

  const starRow = (score, max = 5) => ({ shown: Math.min(score, max), more: Math.max(0, score - max) });
  const markRow = (score, limit) => ({ ...starRow(score), over: score > limit });

  const headline = (names, teamCount) => {
    if (!names.length) return 'Not this time!';
    if (names.length === teamCount && names.length > 1) return 'Every team wins!';
    if (names.length === 1) return `${names[0]} wins!`;
    return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]} win!`;
  };

  const api = { COLOURS, colour, blob, starRow, markRow, headline };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ChampionsLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
