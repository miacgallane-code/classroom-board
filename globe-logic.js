/* Snow Globe Spelling: how words split into sounds, which words each game gets, and the order of a turn.
   Plain logic with no page code, so it runs in the board and in `node --test`.
   Every step returns a new game. A step tried at the wrong time changes nothing. */
(function (root) {
  'use strict';

  const CHARMS = 20;

  /* gave -> g a v e, shape -> sh a p e. The last sound is always the bossy e. */
  const sounds = word => {
    const parts = word.match(/sh|wh|ch|th|ph|./g) || [];
    const v = parts.length - 3;
    return parts.map((text, i) => ({
      text,
      kind: i === parts.length - 1 && text === 'e' ? 'e' : i === v && /^[aeiou]$/.test(text) ? 'vowel' : 'consonant',
    }));
  };
  const vowelOf = word => (sounds(word).find(s => s.kind === 'vowel') || {}).text;

  const shuffle = (list, random = Math.random) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  /* n words, with a_e and i_e in the same proportion as the list they come from */
  const mixed = (list, n, random) => {
    if (list.length <= n) return shuffle(list, random);
    const a = shuffle(list.filter(w => vowelOf(w) === 'a'), random), rest = shuffle(list.filter(w => vowelOf(w) !== 'a'), random);
    const k = Math.round(n * a.length / list.length);
    return shuffle([...a.slice(0, k), ...rest.slice(0, n - k)], random);
  };

  /* words still waiting for a turn come first; only then do earlier words fill the gaps */
  const newGame = (words, seen, random = Math.random) => {
    const waiting = mixed(words.filter(w => !seen.includes(w)), CHARMS, random);
    const again = mixed(words.filter(w => !waiting.includes(w)), CHARMS - waiting.length, random);
    return { queue: [...waiting, ...again], used: [], spelled: [], turn: null, done: false };
  };
  /* remember a spelled word. Once every word has had a turn, the list starts again. */
  const mark = (words, seen, word) => {
    const now = [...new Set([...seen, word])].filter(w => words.includes(w));
    return now.length >= words.length ? [] : now;
  };

  const nextName = (pool, names, random = Math.random) => {
    if (!names.length) return { name: null, pool: [] };
    let left = pool.filter(n => names.includes(n));
    if (!left.length) left = names.slice();
    const name = left[Math.floor(random() * left.length)];
    return { name, pool: left.filter(n => n !== name) };
  };

  const inPhase = (g, phase) => !g.done && !!g.turn && g.turn.phase === phase;
  const turnTo = (g, changes) => ({ ...g, turn: { ...g.turn, ...changes } });

  const pick = (g, child) => (g.done || g.turn || ready(g) ? g : { ...g, turn: { child, phase: 'choose' } });
  const choose = (g, charm) => (inPhase(g, 'choose') && charm >= 1 && charm <= CHARMS && !g.used.includes(charm)
    ? turnTo(g, { charm, word: g.queue[0], phase: 'write' }) : g);
  const putBack = g => (inPhase(g, 'write') ? { ...g, turn: { child: g.turn.child, phase: 'choose' } } : g);
  const show = g => (inPhase(g, 'write') ? turnTo(g, { phase: 'check' }) : g);
  const checked = g => (inPhase(g, 'check') ? turnTo(g, { phase: 'find' }) : g);
  const tap = (g, i) => (inPhase(g, 'find') && (sounds(g.turn.word)[i] || {}).kind === 'e' ? turnTo(g, { phase: 'found' }) : g);
  const unlock = g => (inPhase(g, 'found')
    ? { ...g, used: [...g.used, g.turn.charm], spelled: [...g.spelled, g.turn.word], queue: g.queue.slice(1), turn: null } : g);
  const skip = g => (inPhase(g, 'choose') ? { ...g, turn: null } : g);
  function ready(g) { return g.used.length >= CHARMS; }
  const wake = g => (ready(g) && !g.turn ? { ...g, done: true } : g);

  const api = { CHARMS, sounds, vowelOf, newGame, mark, nextName, pick, choose, putBack, show, checked, tap, unlock, skip, ready, wake };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GLOBE_LOGIC = api;
})(typeof window !== 'undefined' ? window : globalThis);
