/* Timer rules: the clock text, how much sand is left, the sand's shape inside the glass, and the
   alarm sounds as lists of notes. Plain logic with no page code, so it runs in the board and in
   `node --test`. */
(function (root) {
  'use strict';

  /* the sand timer is drawn in a 120 × 200 box: full sand sits at `top`, the neck is at `neck`,
     the bottom mound can rise `moundMax` above the floor */
  const GEOM = { neck: 100, top: 30, floor: 175, moundMax: 53 };

  const fmt = secs => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;

  /* 1 = all the sand in the top, 0 = all run through. A stopwatch runs the sand once a minute. */
  const sandFraction = (mode, ms, totalMs) => {
    if (mode === 'up') return 1 - (ms % 60000) / 60000;
    return Math.max(0, Math.min(1, 1 - ms / totalMs));
  };

  /* level: the top sand's surface (null when empty); dip: how far its middle sinks;
     mound: the bottom pile's height; peak: how pointed the pile is */
  const sandShape = f => {
    const { neck, top, moundMax } = GEOM;
    const level = f > 0.003 ? neck - 3 - (neck - 3 - top) * f : null;
    const dip = level === null ? 0 : Math.min(9, (1 - f) * 30);
    const mound = moundMax * (1 - f);
    return { level, dip, mound, peak: Math.min(12, mound * 0.7) };
  };

  /* ---- alarm sounds: each note is a start time, a pitch, a length, a loudness and its overtones ---- */
  const SOUNDS = [
    { id: 'chimes', name: 'Chimes' },
    { id: 'marimba', name: 'Marimba' },
    { id: 'bells', name: 'Bells' },
    { id: 'gentle', name: 'Gentle' },
  ];
  const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392, A4 = 440, B4 = 493.88;
  const C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, C6 = 1046.5, D6 = 1174.66, E6 = 1318.51, G6 = 1567.98, A6 = 1760, C7 = 2093;
  const CHIME = [[1, 1], [2.76, 0.35], [5.4, 0.12]];
  const WOOD = [[1, 1], [4, 0.25], [10, 0.05]];
  const BELL = [[0.5, 0.35], [1, 1], [1.19, 0.45], [1.56, 0.3], [2, 0.4], [2.51, 0.2]];
  const SOFT = [[1, 1], [2, 0.15]];
  const note = (t, f, dur, gain, partials, attack = 0.005) => ({ t, f, dur, gain, partials, attack });

  const BUILD = {
    /* three bright rising runs, then a ringing pair */
    chimes: () => [
      ...[0, 1.7, 3.4].flatMap(s => [C6, D6, E6, G6, A6, C7].map((f, i) => note(s + i * 0.16, f, 1.6, 0.7, CHIME))),
      note(5.1, G6, 1.4, 0.7, CHIME), note(5.1, C7, 1.4, 0.7, CHIME),
    ],
    /* a short wooden tune, twice, then a chord */
    marimba: () => {
      const tune = [G4, C5, E5, G5, E5, C5, D5, G4];
      return [
        ...[0, 2.1].flatMap(s => tune.map((f, i) => note(s + i * 0.25, f, 0.6, 0.8, WOOD))),
        ...[C5, E5, G5].map(f => note(4.3, f, 1.4, 0.8, WOOD)),
      ];
    },
    /* four slow strikes of a big bell */
    bells: () => [0, 1.4, 2.8, 4.2].map((t, i) => note(t, i % 2 ? C5 : E5, 2.2, 0.75, BELL)),
    /* soft swelling chords */
    gentle: () => [[C4, E4, G4], [F4, A4, C5], [G4, B4, D5], [C5, E5, G5]]
      .flatMap((chord, i) => chord.map(f => note(i * 1.5, f, i === 3 ? 2 : 1.7, 0.35, SOFT, 0.35))),
  };

  const notes = id => (BUILD[id] || BUILD.chimes)();
  const length = id => Math.max(...notes(id).map(n => n.t + n.dur));

  const TimerLogic = { GEOM, fmt, sandFraction, sandShape, SOUNDS, notes, length };
  if (typeof module === 'object' && module.exports) module.exports = TimerLogic;
  else root.TimerLogic = TimerLogic;
})(typeof self !== 'undefined' ? self : this);
