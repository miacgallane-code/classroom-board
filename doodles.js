/* Doodles: the hand-made bits from the design inspo, shared by Magic Jewels, Class Champions and
   the group maker.
   - SWATCHES: the palette cards (background, pattern colour, number colour).
   - pattern(): a small repeating pattern (dots, dashes, stripes, arches, stars, scallops, crosses)
     as a CSS url() for background-image.
   - DOODLE_STAR / star(): the wobbly hand-drawn star and a plain pointed star.
   - critter(): cut-paper bugs covered in little stars, drawn on a 200 x 160 box.
   - scene(): Magic Jewels' picture background, layered patterned clouds.
   Plain functions with no page code, so they run in the board and in `node --test`. */
(function (root) {
  'use strict';

  const COCOA = '#3e2a1e', CREAM = '#fffaf0';

  const SWATCHES = Object.freeze([
    ['#ffc0c0', '#f08cba', COCOA],   // peony with bubble gum
    ['#008471', '#2fa58f', CREAM],   // tropical rain
    ['#f4d242', '#f49625', COCOA],   // pure sun with iced tang
    ['#d1caea', '#9b8fdc', COCOA],   // autumn lavender
    ['#c45f3f', '#e2805e', CREAM],   // tomato jam
    ['#d6d35f', '#7f9a4a', COCOA],   // limeade with olive
    ['#80b0e8', '#c4dbf6', COCOA],   // airplane view
    ['#f29cc3', '#ffd0e3', COCOA],   // bubble gum
  ].map(Object.freeze));

  /* a pointed star centred on x, y */
  const starD = (x, y, r, inner = 0.45, pts = 5, rot = -90) => {
    const out = [];
    for (let i = 0; i < pts * 2; i++) {
      const rr = i % 2 ? r * inner : r, a = (rot + i * 180 / pts) * Math.PI / 180;
      out.push(`${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`);
    }
    return 'M' + out.join('L') + 'Z';
  };
  /* the wobbly hand-drawn star, on a 40 x 40 box */
  const DOODLE_STAR = 'M20 2c2 6 4 11 6 12 5 1 11 1 13 2-3 3-9 6-9 8 0 4 3 10 3 13-4-1-9-6-12-6s-8 5-12 6c0-3 3-9 3-13 0-2-6-5-9-8 2-1 8-1 13-2 2-1 4-6 5-12z';
  const doodleStar = (fill, stroke = COCOA) =>
    `<svg viewBox="-2 -2 44 44" aria-hidden="true"><path d="${DOODLE_STAR}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

  /* ---- patterns on a 28 x 28 tile ---- */
  const KINDS = Object.freeze(['dots', 'dashes', 'stripes', 'arches', 'stars', 'scallop', 'cross']);
  const tile = (kind, c) => {
    switch (kind) {
      case 'dots': return `<circle cx="14" cy="14" r="3.6" fill="${c}"/>` + [[0, 0], [28, 0], [0, 28], [28, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/>`).join('');
      case 'dashes': return `<rect x="5" y="3" width="4" height="11" rx="2" fill="${c}" transform="rotate(18 7 8)"/><rect x="19" y="16" width="4" height="11" rx="2" fill="${c}" transform="rotate(18 21 21)"/>`;
      case 'stripes': return `<path d="M-4 32L32 -4M-18 18L18 -18M10 46L46 10" stroke="${c}" stroke-width="6"/>`;
      case 'arches': return `<path d="M5 13a6 6 0 0 1 12 0M19 27a6 6 0 0 1 12 0M-9 27a6 6 0 0 1 12 0" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
      case 'stars': return `<path d="${starD(8, 9, 5.5)}" fill="${c}"/><path d="${starD(21, 22, 4.5)}" fill="${c}"/>`;
      case 'scallop': return `<path d="M0 22a7 7 0 0 1 14 0a7 7 0 0 1 14 0" stroke="${c}" stroke-width="3.2" fill="none"/><path d="M-7 8a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0" stroke="${c}" stroke-width="3.2" fill="none"/>`;
      case 'cross': return `<path d="M7 3v8M3 7h8M21 17v8M17 21h8" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    }
    return '';
  };
  const kindOf = k => typeof k === 'number' ? KINDS[((k % KINDS.length) + KINDS.length) % KINDS.length] : k;
  /* CSS value for background-image; alpha softens it, for patterns behind words */
  const pattern = (kind, colour, alpha = 1) => {
    const t = tile(kindOf(kind), colour);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">${alpha < 1 ? `<g opacity="${alpha}">${t}</g>` : t}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
  /* SVG <pattern> element, for patterns inside an SVG picture */
  const svgPattern = (id, kind, bg, colour) =>
    `<pattern id="${id}" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="${bg}"/>${tile(kindOf(kind), colour)}</pattern>`;

  /* ---- a small repeatable random, so a critter always looks the same ---- */
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const SPECK = ['#f4d242', '#f08cba', '#80b0e8', '#ffffff', '#9b8fdc', '#7fd4b8', '#f49625'];
  const speckles = (cx, cy, rx, ry, n, seed, lo = 5, hi = 9) => {
    const r = rng(seed), out = [];
    for (let t = 0; out.length < n && t < 400; t++) {
      const x = r() * 2 - 1, y = r() * 2 - 1;
      if (x * x + y * y > 0.78) continue;
      out.push(`<path d="${starD(cx + x * rx, cy + y * ry, lo + r() * (hi - lo), 0.42, 5, -90 + r() * 50)}" fill="${SPECK[Math.floor(r() * SPECK.length)]}"/>`);
    }
    return out.join('');
  };
  const face = (x, y, s = 1, ink = COCOA) =>
    `<circle cx="${x - 9 * s}" cy="${y}" r="${3.4 * s}" fill="${ink}"/><circle cx="${x + 9 * s}" cy="${y}" r="${3.4 * s}" fill="${ink}"/>`
    + `<path d="M${x - 6 * s} ${y + 8 * s}q${6 * s} ${6 * s} ${12 * s} 0" stroke="${ink}" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/>`
    + `<circle cx="${x - 16 * s}" cy="${y + 7 * s}" r="${4 * s}" fill="#f08cba" opacity=".6"/><circle cx="${x + 16 * s}" cy="${y + 7 * s}" r="${4 * s}" fill="#f08cba" opacity=".6"/>`;

  /* ---- the critters, each on a 200 x 160 box ---- */
  const ART = {
    ladybug: s =>
      `<path d="M40 128l-14 14M70 140l-4 16M130 140l4 16M160 128l14 14" stroke="${COCOA}" stroke-width="7" stroke-linecap="round"/>`
      + `<ellipse cx="100" cy="98" rx="78" ry="56" fill="#e0533a"/>${speckles(100, 98, 70, 48, 16, s)}`
      + `<path d="M100 44v110" stroke="${COCOA}" stroke-width="5"/>`
      + `<circle cx="100" cy="46" r="34" fill="${COCOA}"/><path d="M84 18c-6-12-16-14-22-10M116 18c6-12 16-14 22-10" stroke="${COCOA}" stroke-width="6" fill="none" stroke-linecap="round"/>`
      + face(100, 46, 0.95, CREAM),
    bee: s =>
      `<ellipse cx="80" cy="44" rx="30" ry="40" fill="#fff" opacity=".92" transform="rotate(-25 80 44)"/><ellipse cx="124" cy="40" rx="28" ry="38" fill="#fff" opacity=".92" transform="rotate(20 124 40)"/>`
      + `<ellipse cx="104" cy="100" rx="80" ry="50" fill="#f4d242"/>`
      + `<path d="M70 54q-10 46 0 92M104 50q-10 50 0 100M138 54q-10 46 0 92" stroke="${COCOA}" stroke-width="16" fill="none"/>`
      + speckles(104, 100, 70, 40, 12, s, 4, 7) + `<path d="M184 100h14" stroke="${COCOA}" stroke-width="6" stroke-linecap="round"/>`
      + `<circle cx="46" cy="96" r="30" fill="#f4d242"/>${face(46, 92, 0.85)}`
      + `<path d="M36 68c-6-12-4-22 2-26M56 68c4-12 10-18 16-18" stroke="${COCOA}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    snail: s =>
      `<path d="M14 140c0-14 10-22 26-22h130c14 0 22 8 22 22z" fill="#f6b48f"/>`
      + `<circle cx="112" cy="80" r="58" fill="#008471"/>${speckles(112, 80, 52, 52, 16, s)}`
      + `<path d="M112 80m-12 0a12 12 0 1 1 24 0a24 24 0 1 1-46 0a36 36 0 1 1 70 0" stroke="#7fd4b8" stroke-width="6" fill="none" stroke-linecap="round"/>`
      + `<circle cx="40" cy="102" r="26" fill="#f6b48f"/>${face(40, 100, 0.8)}`
      + `<path d="M30 78l-8-30M48 78l6-30" stroke="#f6b48f" stroke-width="6" stroke-linecap="round"/><circle cx="22" cy="46" r="7" fill="${COCOA}"/><circle cx="54" cy="46" r="7" fill="${COCOA}"/>`,
    caterpillar: s => {
      const xs = [164, 128, 92], y = i => 104 + (i % 2 ? 6 : -4);
      return [80, 104, 120, 140, 156, 176].map(x => `<path d="M${x} 132v14" stroke="#7f9a4a" stroke-width="6" stroke-linecap="round"/>`).join('')
        + xs.map((x, i) => `<circle cx="${x}" cy="${y(i)}" r="30" fill="#c6d84a"/>`).join('')
        + xs.map((x, i) => speckles(x, y(i), 24, 24, 5, s + i, 4, 7)).join('')
        + `<circle cx="52" cy="88" r="36" fill="#c6d84a"/>${face(52, 86, 0.95)}`
        + `<path d="M38 56c-4-14 0-24 6-28M64 56c2-14 8-22 16-24" stroke="#7f9a4a" stroke-width="6" fill="none" stroke-linecap="round"/>`
        + `<circle cx="44" cy="28" r="7" fill="#f08cba"/><circle cx="80" cy="32" r="7" fill="#f08cba"/>`;
    },
    butterfly: s =>
      `<path d="M100 78C70 20 14 18 18 62c3 30 40 34 82 22z" fill="#80b0e8"/>${speckles(58, 58, 34, 26, 8, s, 4, 7)}`
      + `<path d="M100 78c30-58 86-60 82-16-3 30-40 34-82 22z" fill="#80b0e8"/>${speckles(142, 58, 34, 26, 8, s + 1, 4, 7)}`
      + `<path d="M100 88c-24 10-60 22-56 46 4 20 36 12 56-20z" fill="#f29cc3"/><path d="M100 88c24 10 60 22 56 46-4 20-36 12-56-20z" fill="#f29cc3"/>`
      + `<rect x="88" y="54" width="24" height="88" rx="12" fill="#d1caea"/>`
      + `<circle cx="100" cy="50" r="22" fill="#d1caea"/>${face(100, 50, 0.7)}`
      + `<path d="M92 30c-6-14-18-16-22-8M108 30c6-14 18-16 22-8" stroke="#9b8fdc" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    beetle: s =>
      `<path d="M44 76l-20-8M44 104l-24 4M44 128l-18 14M156 76l20-8M156 104l24 4M156 128l18 14" stroke="${COCOA}" stroke-width="6" stroke-linecap="round"/>`
      + `<ellipse cx="100" cy="104" rx="62" ry="52" fill="#4f84c4"/>${speckles(100, 104, 54, 44, 14, s)}`
      + `<path d="M100 56v100" stroke="${COCOA}" stroke-width="4"/>`
      + `<ellipse cx="100" cy="46" rx="36" ry="28" fill="#57b1a8"/>${face(100, 44, 0.85)}`
      + `<path d="M84 22c-4-12-14-14-20-10M116 22c4-12 14-14 20-10" stroke="${COCOA}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  };
  const CRITTERS = Object.freeze(Object.keys(ART));
  const NAMES = Object.freeze({ ladybug: 'ladybug', bee: 'bee', snail: 'snail', caterpillar: 'caterpillar', butterfly: 'butterfly', beetle: 'beetle' });
  /* the inside of an <svg viewBox="0 0 200 160">; cut="" leaves the paper-cut wobble off */
  const critterArt = (kind, seed = 1, cut = 'url(#cut)') => {
    const f = ART[kind] || ART.ladybug;
    return `<g${cut ? ` filter="${cut}"` : ''}>${f(seed)}</g>`;
  };
  const critter = (kind, seed = 1) => `<svg viewBox="0 0 200 160" aria-hidden="true">${critterArt(kind, seed)}</svg>`;

  /* ---- Magic Jewels' picture background: layered patterned clouds and a soft middle ---- */
  const cloud = (cx, cy, w, h, fill) => {
    const n = Math.max(3, Math.floor(w / 46)), r = w / n / 1.6;
    let bumps = '';
    for (let i = 0; i < n; i++) bumps += `<circle cx="${(cx - w / 2 + r + i * (w - 2 * r) / (n - 1)).toFixed(1)}" cy="${(cy - h / 2 + r * 0.7).toFixed(1)}" r="${r.toFixed(1)}"/>`;
    return `<g fill="${fill}"><rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2 + r * 0.7).toFixed(1)}" width="${w}" height="${h}" rx="${r.toFixed(1)}"/>${bumps}</g>`;
  };
  const scene = (W = 700, H = 300, prefix = 'mjc') => {
    const r = rng(7);
    const defs = SWATCHES.map(([bg, c], i) => svgPattern(prefix + i, i, bg, c)).join('');
    let g = `<rect width="${W}" height="${H}" fill="#ffe3e3"/>`, k = 0;
    for (const [cy, h] of [[H - 10, H * 0.34], [H * 0.78, H * 0.32], [H * 0.27, H * 0.3], [H * 0.06, H * 0.28]]) {
      let x = -30;
      while (x < W + 30) {
        const w = 110 + Math.floor(r() * 60);
        g += cloud(x + w / 2, cy, w, h, `url(#${prefix}${k % SWATCHES.length})`);
        k += 3; x += w - 22;
      }
    }
    g += `<rect width="${W}" height="${H}" fill="${CREAM}" opacity=".4"/>`;   // softer than the tiles, so an uncovered tile looks uncovered
    g += `<ellipse cx="${W / 2}" cy="${H / 2 + 6}" rx="${W * 0.27}" ry="${H * 0.46}" fill="${CREAM}" opacity=".9"/>`;
    return `<defs>${defs}</defs>${g}`;
  };

  const api = { COCOA, CREAM, SWATCHES, KINDS, DOODLE_STAR, starD, doodleStar, pattern, svgPattern, CRITTERS, NAMES, critter, critterArt, scene };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Doodles = api;
})(typeof window !== 'undefined' ? window : globalThis);
