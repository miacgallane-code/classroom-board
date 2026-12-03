/* The 24 painted patterns, one per child (stripes, pinstripe, gingham, dots, check, waves) in soft
   colour pairs. markup() gives SVG <pattern> elements to drop into a <defs>. Runs in the board and
   in `node --test`. */
(function (root) {
  'use strict';

  const TABLE = Object.freeze([
    ['hs', '#ef6aa0', '#2f9a5a'], ['vs', '#0e9e8e', '#efc29c'], ['hs', '#2f7fc6', '#a9d8ef'], ['vs', '#f2806f', '#fcd0c8'],
    ['hs', '#f49625', '#cdeef0'], ['vs', '#7c6bd0', '#e6e0f7'], ['gingham', '#2f9a7a', '#b6d36f', '#f3ead2'], ['dots', '#0e7a68', '#f29cc3', '#e8566b'],
    ['check', '#f6c3d9', '#ee6a3a'], ['wave', '#ffd3d6', '#d9363a'], ['vs', '#f4c51f', '#fbeab0'], ['hs', '#8a6ad8', '#ffe08a'],
    ['vs', '#cf2b2b', '#f8b6cf'], ['pin', '#c9e3f2', '#d54a3a'], ['wave2', '#f0d9cf', '#5b3a2e'], ['hs', '#ef6545', '#fbe2b2'],
    ['gingham', '#e86f9a', '#f7b9cc', '#fff4ea'], ['vs', '#898e46', '#dfe2b8'], ['dots', '#f7d27a', '#ef6545', '#c9473a'], ['check', '#cfe9e0', '#3fa28c'],
    ['pin', '#fde3c7', '#f08a2e'], ['hs', '#57b1a8', '#ddf2e4'], ['gingham', '#4f84c4', '#9cc3ea', '#f6f1e4'], ['wave', '#e6e0f7', '#7c6bd0'],
  ].map(Object.freeze));

  const one = ([k, a, b, c], id) => {
    const P = (w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
    switch (k) {
      case 'hs': return P(20, 20, `<rect width="20" height="20" fill="${a}"/><rect y="10" width="20" height="10" fill="${b}"/>`);
      case 'vs': return P(22, 20, `<rect width="22" height="20" fill="${a}"/><rect x="11" width="11" height="20" fill="${b}"/>`);
      case 'pin': return P(18, 20, `<rect width="18" height="20" fill="${a}"/><rect x="6" width="5" height="20" fill="${b}"/>`);
      case 'gingham': return P(24, 24, `<rect width="24" height="24" fill="${c}"/><rect width="12" height="24" fill="${b}" opacity=".85"/><rect width="24" height="12" fill="${a}" opacity=".7"/>`);
      case 'dots': return P(26, 26, `<rect width="26" height="26" fill="${a}"/><circle cx="15" cy="14" r="7.5" fill="${c}"/><circle cx="13" cy="12" r="7.5" fill="${b}"/>`);
      case 'check': return P(24, 24, `<rect width="24" height="24" fill="${a}"/><rect width="12" height="12" fill="${b}"/><rect x="12" y="12" width="12" height="12" fill="${b}"/>`);
      case 'wave': return P(40, 22, `<rect width="40" height="22" fill="${a}"/><path d="M0 6 Q10 0 20 6 T40 6 V13 Q30 7 20 13 T0 13Z" fill="${b}"/>`);
      case 'wave2': return P(22, 40, `<rect width="22" height="40" fill="${a}"/><path d="M6 0 Q0 10 6 20 T6 40 H13 Q7 30 13 20 T13 0Z" fill="${b}"/>`);
    }
    return '';
  };

  const markup = (prefix = 'pp') => TABLE.map((row, i) => one(row, prefix + i)).join('');

  const api = { COUNT: TABLE.length, TABLE, markup };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Patterns = api;
})(typeof window !== 'undefined' ? window : globalThis);
