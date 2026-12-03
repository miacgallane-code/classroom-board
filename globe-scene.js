/* Snow Globe Spelling: the picture. A frosted snow globe with 20 charms around it, and a little
   Christmas town hidden inside. The words are in globe-words.js, the rules are in globe-logic.js and
   the steps of a turn are in app.js. `create` puts the globe on the page and plays the ending. */
(() => {
'use strict';
let seed = 7;
const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const range = n => Array.from({ length: n }, (_, i) => i);
const f = v => +v.toFixed(1);
const stops = s => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const lin = (id, s, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
const rad = (id, s, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(s)}</radialGradient>`;
/* the animals are the ones from Quiet Critters's North Pole, each kept as its own little picture */
const friends = {};
const friend = name => friends[name] ||= (art => art ? 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 60 60" width="240" height="240">${art}</svg>`) : '')(window.HUSH?.scenes?.northpole?.critters?.[name]?.art);
const pic = (name, x, y, s) => `<image href="${friend(name)}" x="${x - s / 2}" y="${y - s}" width="${s}" height="${s}"/>`;
const spark = (x, y, r, c, o = 1) => { const k = r * .16; return `<path d="M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z" fill="${c}" opacity="${o}"/>`; };
const star5 = (r, inner = .52) => 'M' + range(10).map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * inner : r; return `${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`; }).join('L') + 'Z';
const stars = (n, yMax) => range(n).map(i => i % 9 ? `<circle cx="${f(R(1600))}" cy="${f(R(yMax))}" r="${f(R(.8, 2.6))}" fill="#fff" opacity="${f(R(.4, 1))}"/>` : spark(f(R(1600)), f(R(yMax)), f(R(8, 15)), '#FFF3C4')).join('');
const pine = (x, base, h, fill, snow) => {
  let s = `<rect x="${x - h * .03}" y="${base - h * .12}" width="${h * .06}" height="${h * .14}" fill="#3a2350"/>`;
  for (let i = 3; i >= 0; i--) {
    const top = base - h + i * h * .19, hh = h * (.3 + i * .025), w = h * (.14 + i * .07), b = top + hh;
    s += `<path d="M${x} ${f(top)}Q${f(x + w * .35)} ${f(b - hh * .3)} ${f(x + w)} ${f(b)}Q${f(x + w * .6)} ${f(b + 12)} ${f(x + w * .33)} ${f(b)}Q${x} ${f(b + 18)} ${f(x - w * .33)} ${f(b)}Q${f(x - w * .6)} ${f(b + 12)} ${f(x - w)} ${f(b)}Q${f(x - w * .35)} ${f(b - hh * .3)} ${x} ${f(top)}Z" fill="${fill}"/>`;
    if (snow) s += `<path d="M${x} ${f(top)}Q${f(x + w * .25)} ${f(top + hh * .45)} ${f(x + w * .55)} ${f(top + hh * .68)}Q${f(x + w * .3)} ${f(top + hh * .62)} ${f(x + w * .16)} ${f(top + hh * .8)}Q${x} ${f(top + hh * .55)} ${f(x - w * .2)} ${f(top + hh * .74)}Q${f(x - w * .3)} ${f(top + hh * .58)} ${f(x - w * .5)} ${f(top + hh * .64)}Q${f(x - w * .25)} ${f(top + hh * .4)} ${x} ${f(top)}Z" fill="${snow}" opacity=".88"/>`;
  }
  return s;
};
const spot = (n, x, y, inner, r = 66) => `<g class="spot" data-n="${n}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${n}"><circle r="${r}" fill="#fff" opacity="0"/>${inner}<circle class="ring" r="${r}"/></g>`;
const num = (n, y = 0, cls = '') => `<text class="num ${cls}" y="${y}">${n}</text>`;
const HUES = [['#FFC2DF', '#FF5FA2', '#A01D6B'], ['#C6FFF0', '#3ED9BC', '#0C7C7C'], ['#FFEFB0', '#FFC043', '#B96A0B'], ['#DDC8FF', '#9B6BFF', '#4B2AA8'], ['#C2EBFF', '#45B4FF', '#1B5BB5']];
const hueDefs = '<filter id="soft" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>' + HUES.map((h, i) => rad('h' + i, [[0, '#fff'], [.18, h[0]], [.6, h[1]], [1, h[2]]], .34, .28, .78) + rad('g' + i, [[0, h[1], .75], [1, h[1], 0]])).join('') + rad('gold', [[0, '#FFFBE0'], [.45, '#FFD96B'], [1, '#D98A1E']], .38, .3, .8) + rad('halo', [[0, '#FFF2B0', .95], [.5, '#FFCF5C', .4], [1, '#FFCF5C', 0]]);
let clipN = 0;

/* ---------- the 20 charms ---------- */
const charm = (n, k, c) => {
  const body = [
    `<circle r="50" fill="url(#h${c})"/><path d="M-46 14Q0 42 46 14M-49 0Q0 28 49 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5"/>`,
    `<path d="${star5(62, .58)}" fill="url(#h${c})" stroke="${HUES[c][1]}" stroke-width="14" stroke-linejoin="round"/><path d="${star5(48, .58)}" fill="url(#h${c})"/>`,
    `<path d="M0 -58L42 -20L30 40L0 64L-30 40L-42 -20Z" fill="url(#h${c})"/><path d="M0 -58L14 -14L0 64L-16 -14ZM-42 -20L-16 -14L14 -14L42 -20" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`,
    `<path d="M0 56C-74 8 -62 -46 -30 -48C-12 -49 0 -32 0 -24C0 -32 12 -49 30 -48C62 -46 74 8 0 56Z" fill="url(#h${c})"/>`,
  ][k];
  const cap = k === 1 ? '' : `<rect x="-13" y="${k === 3 ? -42 : -66}" width="26" height="17" rx="5" fill="url(#gold)"/><circle cy="${k === 3 ? -50 : -74}" r="9" fill="none" stroke="#FFD96B" stroke-width="5"/>`;
  return `<g class="float" style="--d:${f(-R(5))}s"><circle class="aura" r="98" fill="url(#g${c})"/><g class="obj">${cap}${body}<ellipse cx="-19" cy="-25" rx="15" ry="8" fill="#fff" opacity=".85" transform="rotate(-35 -19 -25)"/>${spark(45, -44, 15, '#fff')}${num(n, 4)}</g></g>`;
};

/* ---------- Santa, his sleigh and three galloping reindeer (facing right, about 800 wide) ---------- */
const deer = (x, y, rudolph, i) => `<g transform="translate(${x} ${y})"><g class="gallop" style="animation-delay:${-i * .13}s">
  <g class="legs back"><path d="M-24 12L-50 34L-74 34M-16 14L-36 46L-58 56" fill="none" stroke="#6E4128" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-72 34h-9M-56 56h-9" stroke="#3B2118" stroke-width="10" stroke-linecap="round"/></g>
  <g class="legs front"><path d="M24 12L56 30L78 20M16 14L46 46L68 42" fill="none" stroke="#6E4128" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 20h9M68 42h9" stroke="#3B2118" stroke-width="10" stroke-linecap="round"/></g>
  <ellipse cx="-47" cy="-12" rx="13" ry="10" fill="#FFF1DD"/><ellipse rx="48" ry="26" fill="url(#deerG)"/><ellipse cx="4" cy="14" rx="30" ry="10" fill="#F3CFA4" opacity=".75"/>
  <path d="M18 -16Q42 -32 44 -62L68 -52Q66 -18 40 10Z" fill="url(#deerG)"/>
  <path d="M52 -74Q42 -98 54 -122M49 -92Q34 -98 30 -114M52 -104Q66 -108 70 -122" fill="none" stroke="#F2C879" stroke-width="6" stroke-linecap="round"/><path d="M62 -76Q62 -98 78 -114M65 -94Q80 -96 90 -106" fill="none" stroke="#C9944A" stroke-width="6" stroke-linecap="round"/>
  <path d="M50 -72Q28 -86 20 -70Q34 -58 52 -62Z" fill="#9A623A"/><ellipse cx="66" cy="-62" rx="25" ry="18" transform="rotate(14 66 -62)" fill="url(#deerG)"/><ellipse cx="84" cy="-54" rx="14" ry="11" fill="#F3CFA4"/>
  ${rudolph ? '<circle cx="96" cy="-58" r="34" fill="url(#nose)"/>' : ''}<circle cx="96" cy="-58" r="${rudolph ? 9 : 6}" fill="${rudolph ? '#FF3150' : '#3B2118'}"/><circle cx="93" cy="-61" r="2.5" fill="#fff"/>
  <circle cx="68" cy="-68" r="5.5" fill="#2A1620"/><circle cx="70" cy="-70" r="2" fill="#fff"/><circle cx="60" cy="-56" r="5" fill="#FF9FA8" opacity=".8"/>
  <path d="M36 -38Q52 -22 68 -28" fill="none" stroke="#E5324F" stroke-width="10" stroke-linecap="round"/><circle cx="54" cy="-24" r="8" fill="url(#gold)"/><path d="M-6 -26Q6 0 -4 26" fill="none" stroke="#E5324F" stroke-width="9"/><circle cx="1" cy="-4" r="5" fill="url(#gold)"/></g></g>`;
const sleighTeam = () => `<g class="team">
  <path d="M-110 -72Q40 -110 70 -8M70 -8Q160 -40 222 -18T372 -28" fill="none" stroke="#F6BE4A" stroke-width="5"/>
  ${deer(48, 4, false, 0)}${deer(204, -10, false, 1)}${deer(360, -22, true, 2)}
  <g transform="translate(-250 6)"><path d="M-128 82H120Q172 78 168 34" fill="none" stroke="url(#trim)" stroke-width="11" stroke-linecap="round"/><path d="M-70 44V80M54 44V80" stroke="#E0A030" stroke-width="9"/>
    <circle cx="-76" cy="-84" r="66" fill="#A86A3C"/><path d="M-118 -120Q-76 -96 -34 -120L-42 -146H-110Z" fill="#C98D55"/><circle cx="-84" cy="-78" r="48" fill="#C98D55" opacity=".7"/><path d="M-114 -121Q-76 -101 -38 -121" fill="none" stroke="#FFD96B" stroke-width="8" stroke-linecap="round"/><path d="${star5(22)}" transform="translate(-80 -66)" fill="#FFE27A"/>
    <g transform="translate(-98 -160) rotate(-12)"><rect x="-18" y="-20" width="36" height="38" rx="4" fill="url(#h1)"/><path d="M0 -20V18M-18 -2H18" stroke="#fff" stroke-width="6"/><path d="M0 -20Q-18 -36 -14 -20ZM0 -20Q18 -36 14 -20Z" fill="#fff"/></g><g transform="translate(-54 -162) rotate(14)"><rect x="-17" y="-22" width="34" height="40" rx="4" fill="url(#h0)"/><path d="M0 -22V18M-17 -2H17" stroke="#FFE27A" stroke-width="6"/></g>
    <g class="wave"><path d="M52 -82Q84 -104 92 -142" fill="none" stroke="#E5324F" stroke-width="25" stroke-linecap="round"/><path d="M82 -134L104 -128" stroke="#fff" stroke-width="13" stroke-linecap="round"/><circle cx="97" cy="-152" r="14" fill="#1F8A5B"/></g>
    <path d="M-18 -6Q-14 -110 34 -112Q80 -108 82 -6Z" fill="url(#santaR)"/><path d="M32 -70V-8" stroke="#fff" stroke-width="12"/>
    <circle cx="36" cy="-136" r="31" fill="#FFD9BF"/><path d="M4 -140Q-2 -82 38 -72Q80 -80 70 -140Q58 -118 38 -122Q18 -118 4 -140Z" fill="#fff"/><path d="M22 -121Q32 -131 40 -122Q50 -131 60 -121Q50 -111 40 -117Q30 -111 22 -121Z" fill="#EFE7F5"/><circle cx="41" cy="-130" r="6.5" fill="#FF9C8E"/><circle cx="29" cy="-141" r="4" fill="#2A1620"/><circle cx="53" cy="-141" r="4" fill="#2A1620"/><circle cx="20" cy="-131" r="6" fill="#FF9FA8" opacity=".8"/><circle cx="61" cy="-131" r="6" fill="#FF9FA8" opacity=".8"/>
    <path d="M4 -156Q18 -206 -44 -190Q-22 -202 8 -206Q58 -208 70 -156Z" fill="url(#santaR)"/><rect x="0" y="-166" width="74" height="18" rx="9" fill="#fff"/><circle cx="-48" cy="-187" r="13" fill="#fff"/>
    <path d="M-134 -72Q-100 -24 -44 -20H58Q92 -22 106 -56Q116 -84 140 -76Q160 -66 148 -46Q138 -56 130 -42Q126 44 62 50H-62Q-128 46 -134 -72Z" fill="url(#santaR)"/><path d="M-134 -72Q-100 -24 -44 -20H58Q92 -22 106 -56Q116 -84 140 -76Q160 -66 148 -46" fill="none" stroke="url(#trim)" stroke-width="10" stroke-linecap="round"/><path d="M-88 10q18 -20 32 0t-20 12M78 8q-18 -20 -32 0t20 12" fill="none" stroke="#FFD96B" stroke-width="5" stroke-linecap="round"/><path d="${star5(20)}" transform="translate(-4 16)" fill="url(#gold)"/></g></g>`;

/* ---------- the town, drawn in a 1000 x 1000 square that sits inside the globe ---------- */
let wk = 0;
const pane = (x, y, w, h, round) => {
  const shape = (pad, c, cls = '') => round
    ? `<path class="${cls}" d="M${x - w / 2 - pad} ${y + h + pad}V${y + w / 2}A${w / 2 + pad} ${w / 2 + pad} 0 0 1 ${x + w / 2 + pad} ${y + w / 2}V${y + h + pad}Z" fill="${c}"/>`
    : `<rect class="${cls}" x="${x - w / 2 - pad}" y="${y - pad}" width="${w + pad * 2}" height="${h + pad * 2}" rx="3" fill="${c}"/>`;
  return `<g style="--w:${(wk++ * 7) % 23}"><ellipse class="wlit" cx="${x}" cy="${y + h / 2}" rx="${w * 1.5}" ry="${h * 1.25}" fill="url(#halo)" opacity=".6"/>${shape(3, '#FFF8F0')}${shape(0, '#34286F')}${shape(0, 'url(#warm)', 'wlit')}<path d="M${x} ${y + 1}V${y + h}M${x - w / 2} ${y + h * .55}H${x + w / 2}" stroke="#FFF8F0" stroke-width="2.4"/><path d="M${x - w / 2 - 6} ${y + h + 6}Q${x} ${y + h - 3} ${x + w / 2 + 6} ${y + h + 6}Z" fill="#fff"/></g>`;
};
const wreath = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#1F8A5B" stroke-width="${r * .62}"/>${range(6).map(i => `<circle cx="${f(x + Math.cos(i * 1.05) * r)}" cy="${f(y + Math.sin(i * 1.05) * r)}" r="${f(r * .2)}" fill="#FF4668"/>`).join('')}<path d="M${x} ${y + r}l${-r * .7} ${r * .6}v${-r * .9}zM${x} ${y + r}l${r * .7} ${r * .6}v${-r * .9}z" fill="#FF4668"/>`;
const bulbs = (x1, y1, x2, y2, n, sag) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="#3A2A6E" stroke-width="2"/>${range(n).map(i => { const t = (i + .5) / n, u = 1 - t, x = u * u * x1 + 2 * u * t * (x1 + x2) / 2 + t * t * x2, y = u * u * y1 + 2 * u * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2; return `<circle class="bulb b${i % 2}" cx="${f(x)}" cy="${f(y + 4)}" r="4.6" fill="${HUES[i % 5][1]}"/>`; }).join('')}`;
const smoke = (x, y) => range(3).map(i => `<circle class="smoke" style="animation-delay:${-i * 1.4}s" cx="${x}" cy="${y}" r="11" fill="#fff"/>`).join('');
const house = (x, base, w, h, o) => {
  const L = x - w / 2, T = base - h, id = 'ho' + (++clipN), rh = o.rh || w * .62, e = 13;
  const tri = `M${L - e} ${T}L${x} ${T - rh}L${L + w + e} ${T}Z`;
  const brick = o.brick ? range(Math.floor(h / 12)).map(r => `<path d="M${L} ${T + r * 12}H${L + w}" stroke="${o.dark}" stroke-width="1.3" opacity=".35"/>${range(Math.floor(w / 20) + 1).map(c => `<path d="M${L + c * 20 + (r % 2) * 10} ${T + r * 12}v12" stroke="${o.dark}" stroke-width="1.3" opacity=".35"/>`).join('')}`).join('') : '';
  const beams = o.beams ? `<path d="M${L + 3} ${T}V${base}M${L + w - 3} ${T}V${base}M${L} ${T + h * .44}H${L + w}M${L} ${T + 3}H${L + w}M${L + 3} ${T + 3}L${L + w * .2} ${T + h * .44}M${L + w - 3} ${T + 3}L${L + w * .8} ${T + h * .44}" stroke="${o.dark}" stroke-width="5.5" fill="none"/>` : '';
  const ch = L + w * (o.chim || .2), cy = T - rh * .42;
  const icicles = range(Math.round(w / 13)).map(i => { const ix = L - 5 + i * 13; return `<path d="M${ix} ${T + 3}h9l-4.5 ${f(R(8, 20))}z" fill="#E9F8FF" opacity=".95"/>`; }).join('');
  const shop = o.sign ? (() => {
    const sy = T + h * .5, sw = w * .5, sx = L + w * .34, n = 6, aw = (w * .62) / n, ax = L + w * .03;
    const goods = { cake: `<g transform="translate(${sx} ${base - 17})"><rect x="-24" y="-15" width="48" height="16" rx="4" fill="#FFE2EC"/><rect x="-16" y="-29" width="32" height="15" rx="4" fill="#FF8DB8"/><path d="M0 -30v-10" stroke="#FFF" stroke-width="3"/><circle cy="-42" r="3.5" fill="#FF9E3D"/></g>`,
      toy: `<g transform="translate(${sx} ${base - 16})"><circle cx="-13" cy="-12" r="12" fill="#A9673A"/><circle cx="-13" cy="-29" r="9" fill="#C08552"/><circle cx="-20" cy="-36" r="4" fill="#A9673A"/><circle cx="-6" cy="-36" r="4" fill="#A9673A"/><rect x="5" y="-18" width="20" height="18" fill="url(#h4)"/><rect x="8" y="-34" width="15" height="15" fill="url(#h0)"/></g>`,
      sweet: `<g transform="translate(${sx} ${base - 16})">${[-18, 0, 18].map((q, i) => `<path d="M${q} 0v-18" stroke="#fff" stroke-width="3"/><circle cx="${q}" cy="${-25 - (i % 2) * 6}" r="10" fill="url(#h${i + 1})"/>`).join('')}</g>`,
      post: `<g transform="translate(${sx} ${base - 18})"><rect x="-22" y="-24" width="44" height="26" rx="3" fill="#fff"/><path d="M-22 -24L0 -8L22 -24" fill="none" stroke="#D9476A" stroke-width="3"/><circle cy="-8" r="5" fill="#FF4668"/></g>` }[o.sign];
    const badge = { cake: `<path d="M-9 7H9L6 -2H-6ZM-8 -2Q-9 -11 0 -11Q9 -11 8 -2Z" fill="#E0558A"/>`, toy: `<path d="${star5(12)}" fill="#E39A1C"/>`, sweet: `<circle r="8" fill="#E0558A"/><path d="M-7 0L-15 -6V6ZM7 0L15 -6V6Z" fill="#8F5BEA"/>`, post: `<path d="M0 10C-16 -1 -10 -11 -4 -9Q0 -8 0 -4Q0 -8 4 -9C10 -11 16 -1 0 10Z" fill="#E5324F"/>` }[o.sign];
    return `${pane(sx, sy + 14, sw, base - sy - 26)}${goods}${range(n).map(i => `<path d="M${f(ax + i * aw)} ${f(sy - 6)}h${f(aw)}v15q${f(-aw / 2)} 14 ${f(-aw)} 0z" fill="${i % 2 ? '#fff' : o.trim}"/>`).join('')}<path d="M${ax - 2} ${sy - 5}Q${ax + w * .3} ${sy - 18} ${ax + w * .64} ${sy - 5}Z" fill="#fff"/>
      <g transform="translate(${L + w * .83} ${sy - 3})"><circle r="18" fill="#FFF8EC" stroke="${o.dark}" stroke-width="3"/>${badge}</g>`;
  })() : pane(L + w * .3, T + h * .56, w * .24, h * .26);
  const dx = L + w * (o.sign ? .82 : .7);
  return `<path d="M${ch - 11} ${cy + 46}V${cy - 14}h22V${cy + 46}Z" fill="${o.dark}"/><path d="M${ch - 15} ${cy - 11}q15 -17 30 0z" fill="#fff"/>${smoke(ch, cy - 22)}
    <rect x="${L}" y="${T}" width="${w}" height="${h}" fill="${o.wall}"/>${brick}${beams}<rect x="${L}" y="${T}" width="${w * .14}" height="${h}" fill="#fff" opacity=".16"/><rect x="${L + w * .84}" y="${T}" width="${w * .16}" height="${h}" fill="#2A1458" opacity=".2"/><rect x="${L}" y="${T}" width="${w}" height="13" fill="#2A1458" opacity=".28"/>
    ${o.sign ? pane(L + w * .27, T + 18, w * .18, h * .24, true) + pane(L + w * .73, T + 18, w * .18, h * .24, true) : pane(x, T + 14, w * .24, h * .26, true)}${shop}
    <path d="M${dx - 12} ${base}V${base - 34}a12 12 0 0 1 24 0V${base}Z" fill="${o.trim}" stroke="#FFF8F0" stroke-width="3"/><circle cx="${dx + 6}" cy="${base - 20}" r="2" fill="#FFD96B"/>${wreath(dx, base - 32, 6)}
    <clipPath id="${id}"><path d="${tri}"/></clipPath><path d="${tri}" fill="${o.roof}"/><g clip-path="url(#${id})">${range(Math.ceil(rh / 13)).map(r => range(Math.ceil((w + 30) / 15)).map(c => `<path d="M${f(L - e + c * 15 - (r % 2) * 7.5)} ${f(T - r * 13 - 13)}q7.5 15 15 0" fill="none" stroke="#fff" stroke-width="1.8" opacity=".3"/>`).join('')).join('')}</g>
    <circle cx="${x}" cy="${f(T - rh * .33)}" r="13" fill="#FFF8F0"/><g style="--w:${(wk++ * 7) % 23}"><circle cx="${x}" cy="${f(T - rh * .33)}" r="9.5" fill="#34286F"/><circle class="wlit" cx="${x}" cy="${f(T - rh * .33)}" r="9.5" fill="url(#warm)"/></g>
    <path d="M${L - e - 6} ${T + 4}Q${L - e - 6} ${T - 11} ${L - e + 8} ${T - 16}L${x - 10} ${T - rh - 4}Q${x} ${T - rh - 15} ${x + 10} ${T - rh - 4}L${L + w + e - 8} ${T - 16}Q${L + w + e + 6} ${T - 11} ${L + w + e + 6} ${T + 4}Q${L + w + 2} ${T + 6} ${L + w - 8} ${T - 13}Q${x + w * .2} ${f(T - rh * .5)} ${x} ${f(T - rh * .76)}Q${x - w * .22} ${f(T - rh * .46)} ${L + 8} ${T - 13}Q${L - 2} ${T + 6} ${L - e - 6} ${T + 4}Z" fill="url(#snowR)"/>${icicles}${bulbs(L - 8, T + 5, L + w + 8, T + 5, Math.round(w / 15), 6)}`;
};
const cottage = (x, base, s, c) => { const w = 54 * s, h = 46 * s; return `<rect x="${f(x - w / 2)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}" fill="${HUES[c][2]}"/><rect x="${f(x - w / 2)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}" fill="#7A63CF" opacity=".35"/>${pane(f(x - w * .22), f(base - h * .7), f(w * .2), f(h * .36))}${pane(f(x + w * .22), f(base - h * .7), f(w * .2), f(h * .36))}<path d="M${f(x - w * .66)} ${f(base - h + 3)}L${x} ${f(base - h * 2)}L${f(x + w * .66)} ${f(base - h + 3)}Q${f(x + w * .4)} ${f(base - h - 6)} ${f(x + w * .18)} ${f(base - h + 2)}Q${x} ${f(base - h - 8)} ${f(x - w * .2)} ${f(base - h + 2)}Q${f(x - w * .42)} ${f(base - h - 6)} ${f(x - w * .66)} ${f(base - h + 3)}Z" fill="#E9E2FF"/>`; };
const lamp = (x, base) => `<ellipse class="wlit" cx="${x}" cy="${base + 2}" rx="48" ry="11" fill="url(#halo)"/><path d="M${x} ${base}V${base - 78}" stroke="#2C1F5E" stroke-width="6" stroke-linecap="round"/><path d="M${x - 10} ${base}h20" stroke="#2C1F5E" stroke-width="7" stroke-linecap="round"/><circle class="wlit" cx="${x}" cy="${base - 91}" r="48" fill="url(#halo)"/><path d="M${x - 10} ${base - 78}h20l5 -24h-30z" fill="#FFE9A3"/><path d="M${x - 18} ${base - 101}q18 -20 36 0z" fill="#fff"/><path d="M${x - 9} ${base - 70}q9 10 18 0" fill="none" stroke="#E5324F" stroke-width="5"/>`;
const ferris = (x, y, r) => `<path d="M${x} ${y}L${x - r * .62} ${y + r * 1.4}M${x} ${y}L${x + r * .62} ${y + r * 1.4}" stroke="#F4ECFF" stroke-width="8" stroke-linecap="round"/><g class="wheel" style="transform-origin:${x}px ${y}px">
  <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#FF8FCB" stroke-width="8"/><circle cx="${x}" cy="${y}" r="${r * .8}" fill="none" stroke="#FFE27A" stroke-width="4"/>${range(10).map(i => { const a = i * Math.PI / 5; return `<path d="M${x} ${y}L${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)}" stroke="#E9DDFF" stroke-width="4"/>`; }).join('')}${range(30).map(i => { const a = i * Math.PI / 15; return `<circle class="bulb b${i % 2}" cx="${f(x + Math.cos(a) * r)}" cy="${f(y + Math.sin(a) * r)}" r="4.5" fill="#FFF6CC"/>`; }).join('')}
  ${range(10).map(i => { const a = i * Math.PI / 5, gx = f(x + Math.cos(a) * r), gy = f(y + Math.sin(a) * r); return `<g class="gondola" style="transform-origin:${gx}px ${gy}px"><path d="M${gx - 14} ${gy + 14}Q${gx - 14} ${gy + 31} ${gx} ${gy + 31}Q${gx + 14} ${gy + 31} ${gx + 14} ${gy + 14}Z" fill="url(#h${i % 5})"/><path d="M${gx - 17} ${gy + 4}Q${gx} ${gy - 13} ${gx + 17} ${gy + 4}Z" fill="#fff"/><path d="M${gx - 12} ${gy + 4}v10M${gx + 12} ${gy + 4}v10" stroke="#fff" stroke-width="2.5"/></g>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="16" fill="url(#gold)"/><path d="${star5(10)}" transform="translate(${x} ${y})" fill="#fff"/>`;
const tower = () => `<path d="M632 620V392H724V620Z" fill="url(#stone)"/>${range(17).map(r => `<path d="M632 ${402 + r * 13}H724${range(4).map(c => `M${646 + c * 22 + (r % 2) * 9} ${402 + r * 13}v13`).join('')}" stroke="#4E3E9C" stroke-width="1.2" opacity=".35" fill="none"/>`).join('')}<rect x="622" y="384" width="112" height="15" rx="5" fill="#fff"/>
  <path d="M640 384V316H716V384Z" fill="url(#stone)"/><path d="M657 384V350a21 21 0 0 1 42 0V384Z" fill="#32246E"/><g class="bell" style="transform-origin:678px 340px"><path d="M664 372Q667 344 678 342Q689 344 692 372Z" fill="url(#gold)"/><circle cx="678" cy="374" r="4.5" fill="#B9701B"/></g>
  <path d="M628 320L678 204L728 320Z" fill="url(#h3)"/><path d="M622 324L668 220Q678 194 688 220L734 324Q716 326 706 306Q692 320 678 306Q664 322 650 306Q638 328 622 324Z" fill="url(#snowR)"/><circle cx="678" cy="198" r="46" fill="url(#halo)"/><path d="${star5(20)}" transform="translate(678 196)" fill="url(#gold)"/>
  <circle cx="678" cy="442" r="36" fill="url(#trim)"/><circle cx="678" cy="442" r="29" fill="#FFFBEF"/>${range(12).map(i => { const a = i * Math.PI / 6; return `<circle cx="${f(678 + Math.cos(a) * 23)}" cy="${f(442 + Math.sin(a) * 23)}" r="2" fill="#5B3A9E"/>`; }).join('')}<path d="M678 442V424M678 442L667 431" stroke="#5B3A9E" stroke-width="4" stroke-linecap="round"/>${pane(678, 500, 24, 34, true)}${pane(678, 556, 24, 34, true)}`;
const wheelT = (x, r) => `<g class="roll" style="transform-origin:${x}px 0px"><circle cx="${x}" r="${r}" fill="#3A1F56" stroke="#FFD96B" stroke-width="4"/><path d="M${x - r} 0H${x + r}M${x} ${-r}V${r}" stroke="#FFD96B" stroke-width="2.5"/></g>`;
const wagon = (x, c, load) => `<g transform="translate(${x} 0)"><path d="M28 -14h20" stroke="#3A1F56" stroke-width="6"/>${load}<path d="M-34 -46H34L28 -12H-28Z" fill="url(#h${c})"/><path d="M-36 -46H36" stroke="#FFE27A" stroke-width="6" stroke-linecap="round"/><path d="${star5(9)}" transform="translate(0 -29)" fill="#fff"/>${wheelT(-19, 10)}${wheelT(19, 10)}</g>`;
const gift = (x, y, s, c) => `<g transform="translate(${x} ${y})"><rect x="${-s / 2}" y="${-s}" width="${s}" height="${s}" rx="3" fill="url(#h${c})"/><path d="M0 ${-s}V0M${-s / 2} ${-s / 2}H${s / 2}" stroke="#fff" stroke-width="${s * .16}"/><path d="M0 ${-s}Q${-s * .6} ${-s * 1.5} ${-s * .4} ${-s}ZM0 ${-s}Q${s * .6} ${-s * 1.5} ${s * .4} ${-s}Z" fill="#fff"/></g>`;
const train = () => `<g id="train">${wagon(-262, 4, pine(0, -44, 62, '#23986C', '#F5FFFC'))}${wagon(-178, 0, `<image href="${friend('cub')}" x="-28" y="-92" width="56" height="56"/>`)}${wagon(-94, 1, gift(-14, -44, 24, 3) + gift(13, -44, 28, 2) + gift(-2, -66, 20, 0))}
  ${range(4).map(i => `<circle class="puff" style="animation-delay:${-i * .7}s" cx="48" cy="-90" r="10" fill="#fff"/>`).join('')}
  <path d="M-40 -16H-28" stroke="#3A1F56" stroke-width="6"/><rect x="-34" y="-76" width="46" height="64" rx="5" fill="url(#h0)"/><rect x="-25" y="-67" width="27" height="25" rx="4" fill="url(#warm)"/><image href="${friend('elf')}" x="-28" y="-72" width="33" height="33"/><path d="M-42 -74Q-12 -96 20 -74Z" fill="#fff"/><rect x="8" y="-52" width="62" height="36" rx="16" fill="url(#h1)"/><path d="M28 -52v36M50 -52v36" stroke="#FFD96B" stroke-width="5"/><path d="M40 -50V-76H35L31 -88H65L61 -76H56V-50Z" fill="#3A1F56"/><path d="M29 -87h38" stroke="#FFD96B" stroke-width="6" stroke-linecap="round"/><circle cx="72" cy="-34" r="30" fill="url(#halo)"/><circle cx="70" cy="-34" r="8" fill="#FFF6CC"/><path d="M66 -12H92L70 -28Z" fill="#E5324F"/>${wreath(58, -34, 8)}${wheelT(-18, 14)}${wheelT(18, 12)}${wheelT(48, 12)}</g>`;
const faller = (i, c) => `<g class="faller" data-i="${i}" opacity="0"><path d="M-30 -62Q0 -106 30 -62Q15 -71 0 -62Q-15 -71 -30 -62Z" fill="url(#h${(c + 2) % 5})"/><path d="M-30 -62L-5 -26M0 -62V-26M30 -62L5 -26" stroke="#fff" stroke-width="2" fill="none"/>${gift(0, 0, 26, c)}</g>`;
const town = () => `<rect width="1000" height="1000" fill="url(#tSky)"/>${range(70).map(i => i % 8 ? `<circle cx="${f(R(1000))}" cy="${f(R(20, 430))}" r="${f(R(1, 3))}" fill="#fff" opacity="${f(R(.5, 1))}"/>` : spark(f(R(1000)), f(R(40, 380)), f(R(7, 13)), '#FFF6CC')).join('')}
  <circle cx="835" cy="222" r="135" fill="url(#halo)" opacity=".8"/><circle cx="835" cy="222" r="56" fill="#FFF8DC"/><circle cx="818" cy="208" r="9" fill="#F3DFA6" opacity=".7"/><circle cx="850" cy="238" r="13" fill="#F3DFA6" opacity=".7"/>
  <path d="M-20 600L150 372L258 500L388 330L520 490L640 352L790 510L880 400L1020 600Z" fill="#7160CF"/><path d="M150 372L108 428L140 418L158 440L182 410ZM388 330L338 394L370 384L394 412L420 372ZM640 352L594 406L624 398L646 420L676 388ZM880 400L842 450L870 440L888 458L912 438Z" fill="#F0E9FF"/>
  <g id="far">${sleighTeam()}</g>
  <path d="M0 560Q180 496 380 546T760 532T1000 560V1000H0Z" fill="#A996EC"/>${[60, 118, 372, 425, 566, 772, 892, 952].map((x, i) => pine(x, 582, 84 + (i * 37) % 40, '#3D55B0', '#D9E4FF')).join('')}
  ${[[88, 590, 1, 3], [330, 582, .9, 0], [398, 590, 1, 4], [470, 582, .8, 1], [560, 586, 1, 2], [770, 584, .95, 0], [838, 594, 1.1, 4], [915, 586, .9, 1]].map(a => cottage(...a)).join('')}
  ${ferris(212, 468, 112)}<g id="near">${sleighTeam()}</g>${tower()}
  <path d="M0 640Q260 584 500 618T1000 628V1000H0Z" fill="#D9CDFB"/>
  ${house(146, 762, 124, 128, { wall: '#F2A65C', dark: '#8E421F', roof: 'url(#h0)', trim: '#23A083', sign: 'toy', brick: true, chim: .76 })}
  ${house(292, 752, 128, 148, { wall: '#FFE7C7', dark: '#8A5230', roof: 'url(#h1)', trim: '#FF5FA2', sign: 'cake', beams: true, rh: 96 })}
  ${house(728, 752, 126, 146, { wall: '#FFC9DE', dark: '#A83B70', roof: 'url(#h4)', trim: '#8F5BEA', sign: 'sweet', beams: true, rh: 100, chim: .78 })}
  ${house(870, 762, 120, 126, { wall: '#AEE3DC', dark: '#2A7C80', roof: 'url(#h3)', trim: '#E5324F', sign: 'post', brick: true })}
  ${bulbs(356, 604, 496, 560, 9, 22)}${bulbs(504, 560, 664, 606, 9, 22)}
  <path d="M0 758Q250 742 500 752T1000 758V1000H0Z" fill="url(#tSnow)"/><ellipse cx="500" cy="766" rx="118" ry="20" fill="#B9A5F0" opacity=".6"/>
  <circle class="wlit" cx="500" cy="620" r="190" fill="url(#halo)" opacity=".85"/>${pine(500, 768, 268, 'url(#tr1)', '#F5FFFC')}<circle cx="500" cy="502" r="56" fill="url(#halo)"/><path d="${star5(27)}" transform="translate(500 500)" fill="url(#gold)"/>
  ${range(5).map(r => { const y = 558 + r * 41, w = 22 + r * 15; return `<path d="M${500 - w} ${y}Q500 ${y + 23} ${500 + w} ${y - 6}" fill="none" stroke="#FFE27A" stroke-width="4"/>${range(r + 2).map(i => { const t = (i + .5) / (r + 2); return `<circle class="bulb b${i % 2}" cx="${f(500 - w + t * w * 2)}" cy="${f(y + 13 - Math.abs(t - .5) * 10)}" r="7" fill="url(#h${(i + r) % 5})"/>`; }).join('')}`; }).join('')}${gift(446, 776, 28, 0)}${gift(474, 784, 22, 4)}${gift(526, 784, 26, 2)}${gift(556, 776, 32, 3)}
  ${lamp(394, 780)}${lamp(612, 780)}${pic('gingerbread', 356, 796, 56)}${pic('elf', 232, 800, 66)}${pic('hare', 646, 800, 54)}${pic('fox', 782, 806, 74)}${pic('owl', 292, 520, 44)}
  <path d="M0 812H1000" stroke="#7E63C8" stroke-width="20"/>${range(42).map(i => `<path d="M${i * 24 + 8} 805v15" stroke="#4A2E86" stroke-width="7"/>`).join('')}<path d="M0 807H1000M0 818H1000" stroke="#FFE27A" stroke-width="3"/>${train()}
  <path d="M0 828Q240 812 500 824T1000 826V1000H0Z" fill="#fff"/><ellipse cx="500" cy="898" rx="232" ry="50" fill="#EDE6FF"/><ellipse cx="500" cy="900" rx="220" ry="43" fill="url(#pond)"/><path d="M350 886q60 -18 120 -4M520 920q60 8 130 -12M420 908h44" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>
  <g id="sk0">${pic('puffin', 0, 0, 64)}</g><g id="sk1">${pic('seal', 0, 0, 66)}</g>${pic('snowman', 252, 906, 96)}${pic('reindeer', 748, 900, 92)}${pine(176, 880, 110, 'url(#tr1)', '#F5FFFC')}${pine(826, 882, 118, 'url(#tr1)', '#F5FFFC')}
  ${range(6).map(i => faller(i, i % 5)).join('')}`;

/* ---------- the globe, with the town inside ---------- */
const GC = [800, 366], GR = 300, K = GR / 500, ZOOM = 1.28, DROP = 44;

const SPOTS = range(20).map(i => { const side = i < 10 ? -1 : 1, j = i % 10, row = Math.floor(j / 2), col = j % 2; return [800 + side * (700 - col * 200 - (row % 2 ? 75 : 0) + (row === 2 ? 5 : 0)), 110 + row * 168 + col * 26]; });
const DEFS = () => {
  const [gx, gy] = GC;
  return `<defs>${hueDefs}${rad('s1', [[0, '#7B4FD6'], [.45, '#4227A0'], [1, '#170E48']], .5, .42, .75)}${lin('au1', [[0, '#5CFFD2', 0], [.6, '#5CFFD2', .6], [1, '#A77BFF', 0]])}${lin('au2', [[0, '#FF8FD8', 0], [.6, '#FF8FD8', .5], [1, '#7BB8FF', 0]])}${lin('snow1', [[0, '#F3ECFF'], [1, '#A594EA']])}${rad('fr', [[0, '#F6FEFF'], [.6, '#CDEBFF'], [1, '#A5BFFA']], .4, .35, .75)}${rad('rim', [[.84, '#fff', 0], [.96, '#BDEBFF', .4], [1, '#fff', .95]])}${lin('base1', [[0, '#3B1A78'], [.3, '#9A5BE0'], [.65, '#6A35B8'], [1, '#2C125E']], 1, 0)}${lin('trim', [[0, '#B9701B'], [.3, '#FFF0A8'], [.6, '#F6BE4A'], [1, '#A85F14']], 1, 0)}${lin('tr1', [[0, '#3FD6A4'], [1, '#0E6B6B']])}
      ${lin('tSky', [[0, '#1B1464'], [.28, '#5B35B5'], [.46, '#DE6FBE'], [.6, '#FFC08F']])}${lin('tSnow', [[0, '#FFFFFF'], [1, '#CFC1F7']])}${lin('snowR', [[0, '#FFFFFF'], [1, '#DCD4FB']])}${lin('stone', [[0, '#CFC0FA'], [.35, '#A993E8'], [1, '#6550B8']], 1, 0)}${lin('pond', [[0, '#C8F6FF'], [1, '#63B7EA']])}${rad('warm', [[0, '#FFFBD9'], [.6, '#FFD75E'], [1, '#FFA63D']])}${rad('nose', [[0, '#FFD0D0'], [.3, '#FF4D67', .9], [1, '#FF2D55', 0]])}${rad('deerG', [[0, '#E0A468'], [.6, '#BD7C48'], [1, '#8A522E']], .4, .25, .85)}${lin('santaR', [[0, '#FF5A6E'], [.5, '#DE2F49'], [1, '#97173A']])}
      <clipPath id="gc"><circle cx="${gx}" cy="${gy}" r="${GR - 3}"/></clipPath></defs>`;
};
/* every name gets its own prefix, so nothing here can mix with another tool on the board */
const own = (art, p) => art.replace(/\bid="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#/g, `url(#${p}`)
  .replace(/\bclass="([^"]+)"/g, (_, c) => `class="${c.split(' ').filter(Boolean).map(k => 'sg-' + k).join(' ')}"`);
/* the same drawing every time */
const reset = () => { seed = 7; clipN = 0; wk = 0; };
/* the sky and forest are drawn once and never move */
const back = () => { reset(); return own(`${DEFS()}<rect width="1600" height="900" fill="url(#s1)"/>${stars(130, 700)}
      <g><path d="M-80 330Q250 60 620 230T1180 170T1700 260V40Q1300 -60 900 60T-80 60Z" fill="url(#au1)" filter="url(#soft)"/></g><g><path d="M-80 470Q330 240 760 370T1700 360V170Q1200 110 800 210T-80 220Z" fill="url(#au2)" filter="url(#soft)"/></g>
      ${[60, 190, 330, 1260, 1400, 1545].map((x, i) => pine(x, 835, 250 + (i * 67) % 150, '#33218A', '#8F7BE0')).join('')}
      <path d="M0 790Q300 700 620 780T1180 770T1600 770V900H0Z" fill="#8E7BDF"/><path d="M0 850Q380 760 800 830T1600 815V900H0Z" fill="url(#snow1)"/>`, 'sgb-'); };
/* everything that moves: the globe, the town, the charms and Santa */
const front = () => {
  reset();
    const [gx, gy] = GC;
    const arcs = range(34).map(i => { const r = 30 + i * 8, a = R(6.28), b = a + R(.8, 2); return `<path d="M${f(gx + r * Math.cos(a))} ${f(gy + r * Math.sin(a))}A${r} ${r} 0 0 1 ${f(gx + r * Math.cos(b))} ${f(gy + r * Math.sin(b))}" fill="none" stroke="#fff" stroke-opacity="${f(R(.35, .9))}" stroke-width="${f(R(3, 10))}" stroke-linecap="round"/>`; }).join('');
    const crystals = range(16).map(i => { const a = i * Math.PI / 8 + .2, r = R(205, 262); return `<g transform="translate(${f(gx + Math.cos(a) * r)} ${f(gy + Math.sin(a) * r)}) rotate(${f(R(360))}) scale(${f(R(.5, 1.1))})" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85">${range(6).map(k => `<path transform="rotate(${k * 60})" d="M0 0V-34M0 -20l-9 -9M0 -20l9 -9" fill="none"/>`).join('')}</g>`; }).join('');
  return own(`${DEFS()}<g class="cam"><circle cx="${gx}" cy="${gy}" r="440" fill="url(#g1)" opacity=".8"/>
        <path d="M590 625H1010L1070 828Q800 884 530 828Z" fill="url(#base1)"/><path d="M572 612Q800 672 1028 612L1040 656Q800 718 560 656Z" fill="url(#trim)"/><path d="M528 806Q800 868 1072 806L1082 842Q800 906 518 842Z" fill="url(#trim)"/>
        ${[[630, 742, 0], [700, 758, 1], [900, 758, 3], [970, 742, 2]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="23" fill="url(#trim)"/><circle cx="${x}" cy="${y}" r="16" fill="url(#h${c})"/>`).join('')}
        <g clip-path="url(#gc)"><g class="town" transform="translate(${gx - GR} ${gy - GR}) scale(${K})">${town()}</g></g>
        <g class="frost"><circle cx="${gx}" cy="${gy}" r="${GR - 2}" fill="url(#fr)"/><g class="swirl a" clip-path="url(#gc)">${arcs}</g>${crystals}</g>
        <circle cx="${gx}" cy="${gy}" r="${GR + 6}" fill="url(#rim)"/><path d="M572 290Q612 152 742 106" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".42"/><circle cx="560" cy="340" r="10" fill="#fff" opacity=".7"/><path d="M1058 430Q1030 530 944 592" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".45"/>
        <g class="mid" transform="translate(800 762)" tabindex="0" role="button"><circle class="ring" r="76"/><circle r="100" fill="url(#halo)"/><g class="lock"><path d="${star5(62, .56)}" fill="url(#gold)" stroke="#F6BE4A" stroke-width="10" stroke-linejoin="round"/><circle cy="-5" r="10" fill="#6B2E8F"/><path d="M0 -5L10 24H-10Z" fill="#6B2E8F"/></g></g></g>
      ${SPOTS.map(([x, y], i) => spot(i + 1, x, y, charm(i + 1, (i * 3 + Math.floor(i / 10)) % 4, i % 5), 74)).join('')}
      <g id="big">${sleighTeam()}</g>`, 'sg-');
};

/* ---------- the moving parts. opts: sound() says if sound is on; onCharm(n), onStar() and onEnd() tell the game ---------- */
const COLOURS = ['#FFF6CC', '#FFD96B', '#FF8FCB', '#8FF5E0', '#BFA6FF'];
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, prog = (T, a, d) => (T - a) / d;
/* when each part of the ending starts and how long it lasts, in seconds */
const PASS = { far: [2.6, 4], near: [6.4, 4.2], out: [10.1, 2.5], big: [13, 3.9] }, END = 17.4;
const DROPS = [[250, 784], [330, 790], [418, 792], [590, 794], [690, 790], [830, 792]];
const toStage = (x, y) => [800 + (x - 500) * K * ZOOM, GC[1] + DROP + (y - 500) * K * ZOOM];

function create(host, opts) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  host.innerHTML = `<svg class="sg-art" viewBox="0 0 1600 900" aria-hidden="true">${back()}</svg>`
    + `<svg class="sg-art sg-front" viewBox="0 0 1600 900" role="group" aria-label="Snow globe and charms">${front()}</svg>`
    + '<canvas class="sg-fx" width="1600" height="900" aria-hidden="true"></canvas>';
  const svg = host.querySelector('.sg-front'), cv = host.querySelector('canvas'), cx = cv.getContext('2d');
  const part = id => svg.querySelector('#sg-' + id), star = svg.querySelector('.sg-mid');
  const far = part('far'), near = part('near'), big = part('big'), train = part('train'), sk0 = part('sk0'), sk1 = part('sk1');
  const fallers = [...svg.querySelectorAll('.sg-faller')];
  let bits = [], comets = [], startAt = null, popped = false, ended = false, raf = 0, dead = false, paused = false, ac = null;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) fn(); }, ms); timers.add(t); };
  const clock = () => performance.now() / 1000;

  /* chimes are made on the spot, so there's nothing to download */
  const note = (hz, at, len = 0.5, vol = 0.08) => {
    if (!opts.sound()) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = 'triangle'; o.frequency.value = hz; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.start(t); o.stop(t + len + 0.05);
    } catch {}
  };
  const quiet = () => { ac?.close().catch(() => {}); ac = null; };

  /* sparkles, shooting stars and snow, all on one light canvas */
  const flakes = range(46).map(() => ({ x: Math.random() * 1600, y: Math.random() * 900, r: 1.5 + Math.random() * 3.5, v: 0.4 + Math.random() }));
  const inner = range(90).map(() => ({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()), y: Math.random(), v: 0.3 + Math.random() * 0.7, s: 1.2 + Math.random() * 2.8 }));
  const twinkle = (x, y, r, c, a) => {
    const k = r * 0.18;
    cx.globalAlpha = a; cx.fillStyle = c; cx.beginPath(); cx.moveTo(x, y - r);
    cx.quadraticCurveTo(x + k, y - k, x + r, y); cx.quadraticCurveTo(x + k, y + k, x, y + r);
    cx.quadraticCurveTo(x - k, y + k, x - r, y); cx.quadraticCurveTo(x - k, y - k, x, y - r); cx.fill();
  };
  const burst = (x, y, n = 34, p = 9) => {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = Math.random() * p + 1;
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 6 + Math.random() * 15, c: COLOURS[i % 5], life: 1, d: 0.012 + Math.random() * 0.016 });
    }
  };
  const trail = (x, y, n, size) => {
    if (calm) return;
    for (let i = 0; i < n; i++) bits.push({ x: x + Math.random() * 16 - 8, y: y + Math.random() * 16 - 8, vx: -Math.random() * 1.4, vy: Math.random() * 0.8, r: size * (0.4 + Math.random()), c: COLOURS[Math.floor(Math.random() * 5)], life: 1, d: 0.012 + Math.random() * 0.014 });
  };
  const paint = () => {
    cx.clearRect(0, 0, 1600, 900);
    cx.globalAlpha = 0.8; cx.fillStyle = '#fff';
    for (const s of flakes) {
      s.y += s.v; s.x += Math.sin(s.y / 60) * 0.4;
      if (s.y > 910) { s.y = -10; s.x = Math.random() * 1600; }
      cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill();
    }
    comets = comets.filter(c => {
      c.t = Math.min(1, c.t + 0.022);
      const t = c.t, u = 1 - t, x = u * u * c.a[0] + 2 * u * t * c.m[0] + t * t * c.b[0], y = u * u * c.a[1] + 2 * u * t * c.m[1] + t * t * c.b[1];
      twinkle(x, y, 34, '#fff', 1);
      trail(x, y, 3, 11);
      if (t === 1) burst(x, y, 30, 8);
      return t < 1;
    });
    bits = bits.filter(b => {
      b.x += b.vx; b.y += b.vy; b.vy += 0.07; b.vx *= 0.985; b.life -= b.d;
      if (b.life <= 0) return false;
      twinkle(b.x, b.y, b.r * b.life, b.c, b.life);
      return true;
    });
    cx.globalAlpha = 1;
  };
  /* snow inside the globe whirls up when it wakes, then settles */
  const innerSnow = (T, now) => {
    if (T < 0.6) return;
    const k = ease(Math.min(1, T / 2.4)), R0 = GR * mix(1, ZOOM, k) - 10, cy = GC[1] + DROP * k, wild = Math.max(0, 1 - T / 6);
    cx.save(); cx.beginPath(); cx.arc(800, cy, R0, 0, 7); cx.clip(); cx.fillStyle = '#fff'; cx.globalAlpha = 0.9;
    for (const p of inner) {
      const a = p.a + now * p.v * (0.15 + wild * 3.4), yy = ((p.y + now * p.v * 0.07) % 1) * 2 - 1;
      const x = 800 + Math.cos(a) * p.r * R0 * (wild * 0.9 + 0.1) + (1 - wild) * Math.cos(p.a) * p.r * R0 * 0.9;
      cx.beginPath(); cx.arc(x, cy + mix(yy * R0, Math.sin(a) * p.r * R0, wild), p.s, 0, 7); cx.fill();
    }
    cx.restore(); cx.globalAlpha = 1;
  };

  /* the ending. Everything is worked out from T, the seconds since the globe woke up */
  const put = (n, x, y, s, rot = 0, flip = 1) => {
    n.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${(s * flip).toFixed(3)} ${s.toFixed(3)})`);
    n.style.visibility = 'visible';
  };
  const hide = n => { n.style.visibility = 'hidden'; };
  const nearAt = t => [mix(-190, 1130, t), 424 - Math.sin(t * Math.PI) * 118 + Math.sin(t * 15) * 7];
  const tick = (T, now) => {
    /* the train and the skaters never stop */
    put(train, ((now * 78 + 620) % 1560) - 200, 798, 1);
    const a = now * 0.9, b = now * 0.7 + 2;
    put(sk0, 500 + Math.cos(a) * 135, 906 + Math.sin(a) * 18, 1, Math.cos(a) * -8, Math.sin(a) > 0 ? -1 : 1);
    put(sk1, 500 + Math.cos(b) * 85, 920 - Math.sin(b) * 14, 1, Math.sin(b) * 6);

    /* 1. a tiny sleigh crosses the sky, far away, and later keeps coming back */
    const again = T > 19 ? (T - 19) % 13 : -1;
    const tf = again >= 0 && again < 5 ? again / 5 : prog(T, ...PASS.far);
    if (tf > 0 && tf < 1) {
      const x = mix(1090, -90, tf), y = 292 - Math.sin(tf * Math.PI) * 92;
      put(far, x, y, 0.17, Math.cos(tf * Math.PI) * 9, -1); trail(...toStage(x + 62, y), 1, 4);
    } else hide(far);

    /* 2. closer: over the Ferris wheel and behind the clock tower, dropping presents */
    const tn = prog(T, ...PASS.near);
    if (tn > 0 && tn < 1) {
      const [x, y] = nearAt(tn), [x2, y2] = nearAt(tn + 0.01), [sx, sy] = toStage(x - 150, y + 16);
      put(near, x, y, 0.4, Math.atan2(y2 - y, x2 - x) * 57.3);
      if (Math.hypot(sx - 800, sy - GC[1] - DROP) < GR * ZOOM - 8) trail(sx, sy, 2, 7);
    } else hide(near);
    fallers.forEach((g, i) => {
      const [gx, gy] = DROPS[i], t = prog(T, PASS.near[0] + PASS.near[1] * ((gx + 190) / 1320) + 0.35, 3.6), q = Math.min(1, t);
      g.setAttribute('opacity', t > 0 ? 1 : 0);
      if (t <= 0) return;
      g.setAttribute('transform', `translate(${f(gx + Math.sin(q * 9 + i) * 15 * (1 - q))} ${f(mix(390, gy, q))}) rotate(${f(Math.sin(q * 9 + i) * 11 * (1 - q))})`);
      g.children[0].setAttribute('opacity', q < 1 ? 1 : 0); g.children[1].setAttribute('opacity', q < 1 ? 1 : 0);
    });

    /* 3. out through the glass, then 4. one huge dash right across the board */
    const to = prog(T, ...PASS.out), tb = prog(T, ...PASS.big);
    if (to > 0 && to < 1) {
      if (!popped) { popped = true; burst(1180, 350, 70, 14); [1568, 1976, 2349].forEach((h, i) => note(h, i * 0.07, 0.5, 0.06)); }
      const t = to * to * 0.75 + to * 0.25, x = mix(1150, 2050, t), y = mix(365, 110, t), s = mix(0.32, 0.95, t);
      put(big, x, y, s, -16); trail(x - 330 * s, y + 80 * s, 4, 12);
    } else if (tb > 0 && tb < 1) {
      const x = mix(-620, 2280, tb), y = 620 - ease(tb) * 340 + Math.sin(tb * 13) * 22, s = mix(0.95, 1.22, tb);
      put(big, x, y, s, -9 + Math.cos(tb * 13) * 5); trail(x - 360 * s, y + 70 * s, 7, 19);
    } else hide(big);
  };
  const loop = () => {
    raf = 0;
    if (dead || paused) return;
    const now = clock(), T = startAt === null ? -1 : now - startAt;
    if (T >= 0) tick(T, now);
    paint(); innerSnow(T, now);
    if (T >= END && !ended) { ended = true; opts.onEnd(); }
    if (!dead) raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf && !calm && !paused && !dead) raf = requestAnimationFrame(loop); };

  const act = e => {
    const charm = e.target.closest('.sg-spot'), mid = e.target.closest('.sg-mid');
    if (charm && !charm.classList.contains('open')) opts.onCharm(+charm.dataset.n);
    else if (mid && startAt === null) opts.onStar();
  };
  const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } };
  svg.addEventListener('click', act);
  svg.addEventListener('keydown', key);

  const api = {
    /* used: the charms already spent. canPick: a child can choose a charm now. done: the globe is already awake */
    /* charms: the ones in this game, numbered 1, 2, 3… in that order. The others are put away. */
    sync({ used, charms = range(20).map(i => i + 1), canPick = false, done = false }) {
      svg.querySelectorAll('.sg-spot').forEach(s => {
        const place = charms.indexOf(+s.dataset.n), gone = place < 0 || used.includes(+s.dataset.n);
        s.classList.toggle('away', place < 0);
        if (place >= 0) s.querySelector('.sg-num').textContent = String(place + 1);
        s.classList.toggle('open', gone);
        s.setAttribute('tabindex', gone || done ? '-1' : '0');
        s.setAttribute('aria-hidden', String(gone || done));
        s.setAttribute('aria-label', `Charm ${place + 1}`);
      });
      const spent = used.filter(n => charms.includes(n)).length, ready = spent >= charms.length;
      svg.style.setProperty('--frost', (1 - Math.pow(Math.min(1, spent / charms.length), 7) * 0.3).toFixed(3));
      host.classList.toggle('picking', canPick);
      star.classList.toggle('ready', ready && !done);
      star.setAttribute('aria-label', done ? 'Gold star' : ready ? 'Gold star, ready to tap' : `Gold star, locked until all ${charms.length} charms are used`);
      if (done && startAt === null) {   // opened again after the ending: show the town straight away
        startAt = clock() - END - 0.1; popped = ended = true;
        host.classList.add('done');
        if (calm) tick(END + 0.1, 2);
      }
    },
    /* the charm turns into a shooting star and flies into the globe */
    fly(n) {
      const p = SPOTS[n - 1];
      burst(...p);
      if (!calm) comets.push({ a: p, b: GC, m: [(p[0] + GC[0]) / 2, Math.min(p[1], GC[1]) - 130], t: 0 });
      [784, 988, 1175, 1568].forEach((h, i) => note(h, i * 0.09, 0.6, 0.06));
    },
    locked() { star.classList.remove('no'); void star.getBoundingClientRect(); star.classList.add('no'); note(330, 0, 0.2, 0.05); },
    found() { [1047, 1319, 1568].forEach((h, i) => note(h, i * 0.12)); },
    wake() {
      if (startAt !== null) return;
      startAt = clock(); popped = ended = false;
      host.classList.add('done'); host.classList.remove('picking'); star.classList.remove('ready');
      if (calm) { tick(END + 0.1, 2); later(() => { ended = true; opts.onEnd(); }, 600); return; }
      burst(800, 768, 90, 17);
      [523, 659, 784, 1047, 1319, 1568].forEach((h, i) => note(h, i * 0.13, 0.8));
      /* sleigh bells for the big dash */
      later(() => range(26).forEach(i => note(i % 2 ? 2637 : 2349, i * 0.13, 0.16, 0.035)), PASS.big[0] * 1000);
      run();
    },
    again() {
      if (!ended || startAt === null) return;
      host.classList.remove('done');
      startAt = null; ended = false;
      [far, near, big].forEach(hide); fallers.forEach(g => g.setAttribute('opacity', 0));
      later(() => api.wake(), calm ? 0 : 1300);
    },
    pause(on) { paused = on; host.classList.toggle('paused', on); if (!on) run(); },
    quiet,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers.clear(); quiet();
      svg.removeEventListener('click', act); svg.removeEventListener('keydown', key);
      host.replaceChildren();
    },
  };
  tick(-1, 2);
  paint(); run();
  return api;
}
window.SNOW_GLOBE = { create };
})();
