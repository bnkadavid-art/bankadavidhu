// Draws every SVG diagram of the fascia series into "<volume>/abrak/".
//   node abrak.mjs "<repo>/ebook"
// One script on purpose: the body figure, pictograms and icons share one visual language.
// Text inside the SVGs uses Inter/Lora: build.mjs inlines the SVGs into the page, so the
// page's web fonts apply. No transparency (PDF viewers handle soft masks inconsistently).
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(process.argv[2] ?? fail('usage: node abrak.mjs <ebook dir>'));
const C = {
  ink: '#242422', accent: '#6E5D4F', olive: '#5C5B45', warm: '#A0623F',
  body: '#E6DED2', outline: '#C9BDAC', box: '#EDE8DF', faint: '#B9AC9A', prop: '#D3C2A6', paper: '#F8F6F2',
};
const FONT = `font-family="Inter, sans-serif"`;
let uid = 0;

// ---------- helpers ----------
const svg = (w, h, body, vb = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${body}</svg>\n`;
const r1 = n => Math.round(n * 10) / 10;

// Capsule (thick rounded segment) as a closed path, so it can also be used in a clipPath.
function capsule([x1, y1], [x2, y2], w) {
  const r = w / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L * r, ny = dx / L * r;
  return `M${r1(x1 + nx)},${r1(y1 + ny)} L${r1(x2 + nx)},${r1(y2 + ny)} A${r},${r} 0 0 0 ${r1(x2 - nx)},${r1(y2 - ny)} L${r1(x1 - nx)},${r1(y1 - ny)} A${r},${r} 0 0 0 ${r1(x1 + nx)},${r1(y1 + ny)} Z`;
}
const ellipse = (cx, cy, rx, ry) => `M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0 Z`;

// ---------- body figure (front/back), 200 x 440 units ----------
function bodyPaths() {
  const p = [];
  p.push(ellipse(100, 40, 21, 26));
  p.push(capsule([100, 60], [100, 84], 20));
  p.push('M62,88 Q100,79 138,88 L137,150 Q131,190 129,212 L133,240 Q100,254 67,240 L71,212 Q69,190 63,150 Z');
  for (const s of [-1, 1]) {
    const X = x => 100 + s * (x - 100);
    p.push(ellipse(X(62), 98, 15, 14));
    p.push(capsule([X(60), 100], [X(48), 176], 22));
    p.push(capsule([X(48), 176], [X(40), 248], 17));
    p.push(ellipse(X(38), 262, 8, 13));
    p.push(capsule([X(82), 236], [X(81), 330], 32));
    p.push(capsule([X(81), 330], [X(81), 406], 22));
    p.push(ellipse(X(81), 418, 11, 8));
  }
  return p;
}
function figure({ x = 0, y = 0, label, back = false, inner = '' } = {}) {
  const parts = bodyPaths();
  const id = 'b' + ++uid;
  let s = `<g transform="translate(${x},${y})">`;
  s += parts.map(d => `<path d="${d}" fill="${C.outline}" stroke="${C.outline}" stroke-width="3.2" stroke-linejoin="round"/>`).join('');
  s += parts.map(d => `<path d="${d}" fill="${C.body}"/>`).join('');
  s += `<clipPath id="${id}">${parts.map(d => `<path d="${d}"/>`).join('')}</clipPath>`;
  if (back) s += `<path d="M100,86 L100,232" stroke="${C.outline}" stroke-width="1.4" stroke-dasharray="3 4" fill="none"/>`;
  if (inner) s += `<g clip-path="url(#${id})">${inner}</g>`;
  if (label) s += `<text x="100" y="452" text-anchor="middle" ${FONT} font-size="12" font-weight="600" letter-spacing="1.6" fill="${C.accent}">${label}</text>`;
  return s + '</g>';
}
const spot = (x, y, c, k = 1) => `<circle cx="${x}" cy="${y}" r="${15 * k}" fill="none" stroke="${c}" stroke-width="${1.3 * k}"/><circle cx="${x}" cy="${y}" r="${8 * k}" fill="${c}"/>`;
const chain = d => `<path d="${d}" fill="none" stroke="${C.olive}" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round"/>`;

// Front + back pair, 440 x 470
function pair({ front = '', back = '' }) {
  return svg(440, 470, figure({ x: 10, y: 4, label: 'ELÖL', inner: '', back: false }) + `<g transform="translate(10,4)">${front}</g>`
    + figure({ x: 230, y: 4, label: 'HÁTUL', back: true }) + `<g transform="translate(230,4)">${back}</g>`);
}

// ---------- pictograms (pose-based stick figures), 200 x 160 ----------
// pose: { head:[x,y], torso:[[x,y]...], limbs:[{pts:[[x,y]...], back:true}], props:'svg', floor:true }
function pict(p) {
  let s = '';
  if (p.floor !== false) s += `<line x1="8" y1="149" x2="192" y2="149" stroke="${C.outline}" stroke-width="3" stroke-linecap="round"/>`;
  s += p.under ?? '';
  const line = (pts, col, w) => `<polyline points="${pts.map(q => q.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const l of p.limbs.filter(l => l.back)) s += line(l.pts, C.faint, 8);
  s += line(p.torso, C.accent, 10);
  for (const l of p.limbs.filter(l => !l.back)) s += line(l.pts, C.accent, 8);
  s += `<circle cx="${p.head[0]}" cy="${p.head[1]}" r="11.5" fill="${C.accent}"/>`;
  s += p.props ?? '';
  return svg(200, 160, s);
}
const ball = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.warm}"/>`;
const roller = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.prop}" stroke="${C.olive}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="${C.olive}"/>`;
const wall = x => `<rect x="${x}" y="10" width="7" height="139" rx="2" fill="${C.prop}"/>`;
const mat = (x1, x2) => `<rect x="${x1}" y="144" width="${x2 - x1}" height="5" rx="2" fill="${C.prop}"/>`;
const chair = (x, seatY = 102) => `<path d="M${x},${seatY} h26 M${x + 4},${seatY} v46 M${x + 22},${seatY} v46 M${x},${seatY} v-44" stroke="${C.olive}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
const table = (x1, x2, y) => `<path d="M${x1},${y} H${x2} M${x2 - 6},${y} V149" stroke="${C.olive}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;

const L = (pts, back) => ({ pts, back });
const POSES = {
  // Volume 2: 7 days
  'nap1-labda-fal': { head: [96, 32], torso: [[93, 46], [93, 96]], limbs: [L([[93, 96], [101, 122], [97, 147]], true), L([[93, 96], [106, 121], [103, 147]]), L([[93, 52], [96, 76], [100, 96]], true), L([[93, 52], [98, 76], [104, 94]])], props: wall(66) + ball(82, 62, 8) },
  'nap2-mellkas': { head: [138, 34], torso: [[132, 48], [124, 96]], limbs: [L([[124, 96], [112, 122], [104, 147]], true), L([[124, 96], [142, 120], [150, 147]]), L([[130, 54], [106, 54], [102, 30]], true), L([[130, 54], [138, 76], [142, 96]])], under: `<rect x="92" y="10" width="9" height="139" rx="2" fill="${C.prop}"/>` },
  'nap3-legzes': { head: [32, 128], torso: [[46, 131], [104, 135]], limbs: [L([[104, 135], [126, 106], [146, 141]], true), L([[104, 135], [131, 104], [152, 141]]), L([[52, 132], [72, 141], [92, 142]], true), L([[52, 131], [66, 114], [84, 121]])], props: mat(16, 170) },
  'nap4-csipo': { head: [96, 32], torso: [[96, 46], [96, 94]], limbs: [L([[96, 94], [80, 141], [48, 144]], true), L([[96, 94], [130, 98], [130, 147]]), L([[96, 52], [84, 72], [92, 90]], true), L([[96, 52], [108, 72], [100, 90]])], props: mat(30, 150) },
  'nap5-nyak': { head: [108, 32], torso: [[100, 50], [100, 100]], limbs: [L([[100, 100], [86, 112], [86, 147]], true), L([[100, 100], [114, 112], [114, 147]]), L([[100, 54], [82, 78], [84, 100]], true), L([[100, 54], [124, 44], [114, 26]])], under: `<path d="M74,104 h52" stroke="${C.olive}" stroke-width="4" stroke-linecap="round"/><path d="M78,104 v44 M122,104 v44" stroke="${C.olive}" stroke-width="3" stroke-linecap="round"/>` + `<path d="M88,28 q-6,4 -4,12 M128,28 q6,4 4,12" stroke="${C.warm}" stroke-width="2" fill="none" stroke-linecap="round"/>` },
  'nap6-talp': { head: [86, 34], torso: [[86, 48], [86, 98]], limbs: [L([[86, 98], [118, 100], [120, 136]], true), L([[86, 98], [122, 102], [126, 134]]), L([[86, 54], [100, 76], [128, 74]])], under: chair(64) + table(112, 192, 78), props: ball(128, 142, 7) },
  'nap7-seta': { head: [100, 28], torso: [[100, 42], [100, 92]], limbs: [L([[100, 92], [92, 120], [78, 146]], true), L([[100, 92], [114, 118], [124, 146]]), L([[100, 50], [90, 70], [84, 90]]), L([[100, 50], [110, 70], [120, 86]], true)] },
  // Volume 4: 10 techniques
  'tech01-talp': { head: [86, 28], torso: [[86, 42], [88, 92]], limbs: [L([[88, 92], [88, 120], [88, 147]], true), L([[88, 92], [100, 116], [110, 133]]), L([[86, 50], [110, 60], [146, 58]])], under: wall(150), props: ball(114, 141, 7) },
  'tech02-vadli': { head: [52, 68], torso: [[58, 82], [72, 126]], limbs: [L([[72, 126], [110, 116], [150, 122]], true), L([[72, 126], [112, 121], [156, 124]]), L([[60, 90], [50, 112], [44, 146]])], props: roller(128, 136, 11) },
  'tech03-comb-kulso': { head: [38, 100], torso: [[48, 112], [100, 124]], limbs: [L([[100, 124], [122, 110], [112, 146]], true), L([[100, 124], [140, 128], [178, 134]]), L([[50, 114], [42, 140], [64, 143]])], props: roller(122, 137, 11) },
  'tech04-comb-hatso': { head: [62, 66], torso: [[66, 80], [80, 122]], limbs: [L([[80, 122], [118, 118], [156, 124]], true), L([[80, 122], [120, 124], [160, 128]]), L([[68, 88], [56, 110], [50, 146]])], props: roller(100, 136, 11) },
  'tech05-farizom': { head: [70, 64], torso: [[74, 78], [88, 122]], limbs: [L([[88, 122], [120, 110], [128, 147]], true), L([[88, 122], [112, 100], [124, 110]]), L([[76, 86], [62, 110], [56, 146]])], props: roller(88, 136, 11) },
  'tech06-hat-felso': { head: [34, 110], torso: [[48, 118], [98, 140]], limbs: [L([[98, 140], [122, 108], [140, 147]], true), L([[98, 140], [128, 106], [146, 147]]), L([[50, 116], [40, 96], [30, 106]])], props: roller(62, 128, 11) },
  'tech07-lapockak': { head: [32, 126], torso: [[46, 128], [104, 136]], limbs: [L([[104, 136], [126, 106], [142, 147]], true), L([[104, 136], [132, 104], [148, 147]]), L([[52, 128], [66, 114], [56, 120]])], props: `<circle cx="56" cy="140" r="6" fill="${C.warm}"/><circle cx="67" cy="140" r="6" fill="${C.warm}"/>` },
  'tech08-mellkas': { head: [114, 30], torso: [[112, 44], [108, 94]], limbs: [L([[108, 94], [104, 120], [100, 147]], true), L([[108, 94], [112, 120], [110, 147]]), L([[112, 52], [126, 72], [142, 84]])], under: wall(146), props: ball(132, 60, 8) },
  'tech09-alkar': { head: [66, 38], torso: [[68, 52], [72, 100]], limbs: [L([[72, 100], [104, 102], [106, 147]], true), L([[72, 100], [108, 104], [110, 147]]), L([[70, 58], [94, 70], [120, 74]], true), L([[70, 58], [104, 86], [150, 86]])], under: chair(52) + table(96, 192, 98), props: ball(128, 92, 6) },
  'tech10-nyak': { head: [36, 124], torso: [[50, 130], [104, 136]], limbs: [L([[104, 136], [126, 106], [142, 147]], true), L([[104, 136], [132, 104], [148, 147]]), L([[54, 132], [74, 141], [94, 143]])], props: ball(40, 140, 6) + mat(16, 170) },
};

// ---------- line icons, 64 x 64 ----------
const ic = body => svg(64, 64, `<g fill="none" stroke="${C.accent}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
const ICONS = {
  // Volume 7: myths
  'mitosz01': ic(`<path d="M34 8 L20 34 H32 L28 56 L44 26 H32 Z"/><circle cx="32" cy="32" r="27" stroke="${C.warm}"/><path d="M13 51 L51 13" stroke="${C.warm}"/>`),
  'mitosz02': ic(`<rect x="10" y="14" width="44" height="40" rx="5"/><path d="M10 25 H54 M22 9 V18 M42 9 V18"/><path d="M22 38 l7 7 13 -13" stroke="${C.warm}"/>`),
  'mitosz03': ic(`<path d="M50 24 A20 20 0 0 0 14 28"/><path d="M14 40 A20 20 0 0 0 50 36"/><path d="M50 12 V24 H38 M14 52 V40 H26"/>`),
  'mitosz04': ic(`<rect x="6" y="24" width="24" height="14" rx="7"/><path d="M36 27 H42 M36 35 H42" stroke="${C.warm}"/><path d="M48 46 V30 q0 -4 3 -4 t3 4 V40 M48 32 V22 q0 -4 -3 -4 t-3 4 V40 q-6 -6 -8 -2 l8 12 q2 4 8 4 h2 q6 0 7 -8"/>`),
  'mitosz05': ic(`<path d="M18 34 H46 V40 H18 Z M22 40 L18 56 M42 40 L46 56 M20 34 V12 Q20 8 24 8 H40 Q44 8 44 12 V34"/>`),
  'mitosz06': ic(`<circle cx="32" cy="10" r="5"/><path d="M32 16 V38 M32 38 L22 56 M32 38 L42 56 M32 22 L16 10 M32 22 L48 10"/>`),
  'mitosz07': ic(`<circle cx="44" cy="20" r="11"/><circle cx="44" cy="20" r="4" fill="${C.accent}"/><circle cx="16" cy="48" r="5" stroke="${C.warm}" fill="${C.warm}"/><path d="M20 44 L36 28" stroke-dasharray="4 4"/>`),
  'mitosz08': ic(`<path d="M8 44 A24 24 0 0 1 56 44"/><path d="M32 44 L42 26" stroke="${C.warm}"/><circle cx="32" cy="44" r="3" fill="${C.accent}"/><path d="M14 44 H18 M46 44 H50 M32 20 V24"/>`),
  'mitosz09': ic(`<path d="M14 6 L24 28 M24 38 L14 58" stroke-width="5"/><circle cx="25" cy="33" r="6"/><path d="M42 20 q6 6 0 12 M48 14 q12 12 0 24" stroke="${C.warm}"/>`),
  'mitosz10': ic(`<path d="M32 56 V30"/><path d="M32 36 Q18 36 14 22 Q28 20 32 34"/><path d="M32 30 Q34 14 50 12 Q50 28 32 30"/><path d="M18 56 H46"/>`),
  // Volume 4: when not to self-massage
  'nem-laz': ic(`<path d="M28 10 a5 5 0 0 1 10 0 V38 a10 10 0 1 1 -10 0 Z"/><path d="M33 22 V44" stroke="${C.warm}"/><circle cx="33" cy="46" r="4" fill="${C.warm}" stroke="${C.warm}"/>`),
  'nem-serules': ic(`<rect x="8" y="22" width="48" height="20" rx="10" transform="rotate(-35 32 32)"/><rect x="22" y="25" width="20" height="14" transform="rotate(-35 32 32)"/><path d="M29 30 h0.1 M35 34 h0.1 M29 34 h0.1 M35 30 h0.1" stroke-width="3"/>`),
  'nem-gyulladas': ic(`<path d="M32 56 C16 56 12 42 18 32 C20 40 26 40 26 40 C22 26 30 16 36 8 C36 20 50 26 50 40 C50 50 42 56 32 56 Z" stroke="${C.warm}"/>`),
  'nem-visszer': ic(`<path d="M24 8 V56 M40 8 V56" stroke="${C.outline}"/><path d="M32 8 q-6 8 0 14 t0 14 t0 14 t-2 8" stroke="${C.warm}"/>`),
  'nem-betegseg': ic(`<path d="M32 54 C10 40 6 26 14 18 C20 12 28 14 32 22 C36 14 44 12 50 18 C58 26 54 40 32 54 Z"/><path d="M12 34 H24 L28 26 L34 40 L38 32 H52" stroke="${C.warm}"/>`),
  'nem-zsibbadas': ic(`<path d="M30 6 L18 32 H30 L26 58 L44 26 H32 L36 6 Z" stroke="${C.warm}"/>`),
};

// ---------- volume-specific diagrams ----------
function halo() {
  // Fascia as one continuous web: fine crossing curves clipped to the silhouette.
  let net = '';
  // Two families of gently curved diagonals crossing each other: a web, not bandages.
  for (let i = -16; i < 34; i++) {
    const y = i * 14;
    net += `<path d="M-10,${y} C50,${y + 50} 120,${y + 80} 210,${y + 150}" stroke="${C.faint}" stroke-width="0.8" fill="none"/>`;
    net += `<path d="M210,${y} C150,${y + 60} 80,${y + 80} -10,${y + 150}" stroke="${C.faint}" stroke-width="0.8" fill="none"/>`;
  }
  net += `<path d="M100,84 C92,140 112,190 100,240 C92,300 84,340 82,410" stroke="${C.olive}" stroke-width="2" fill="none"/>`;
  net += `<path d="M58,100 C80,140 120,170 140,230 M142,100 C120,140 80,170 60,230" stroke="${C.olive}" stroke-width="1.6" fill="none"/>`;
  return svg(220, 470, figure({ x: 10, y: 4, inner: net }));
}
function lancok() {
  const back = chain('M62,100 C80,150 110,190 118,238 C122,280 119,330 119,380 L119,414')
    + chain('M138,100 C125,130 108,150 100,210')
    + spot(62, 100, C.warm) + spot(118, 238, C.olive) + spot(119, 412, C.olive)
    + `<g ${FONT} font-size="13" font-weight="600" fill="#fff" text-anchor="middle"><text x="62" y="104.5">1</text><text x="118" y="242.5">2</text><text x="119" y="416.5">3</text></g>`;
  return svg(220, 470, figure({ x: 10, y: 4, label: 'HÁTUL', back: true }) + `<g transform="translate(10,4)">${back}</g>`);
}
const MAPS = {
  'terkep-1-nyak': { front: chain('M82,112 C90,98 96,90 100,82 M118,112 C110,98 104,90 100,82') + spot(82, 112, C.olive) + spot(118, 112, C.olive),
    back: chain('M100,72 C90,90 84,105 80,124 M100,72 C110,90 116,105 120,124') + spot(100, 72, C.warm) + spot(80, 126, C.olive) + spot(120, 126, C.olive) },
  'terkep-2-derek': { front: chain('M84,232 C90,218 96,212 100,206') + spot(84, 232, C.olive) + spot(116, 232, C.olive),
    back: chain('M100,206 C92,222 86,236 86,248 C84,270 83,290 82,310') + spot(100, 204, C.warm) + spot(86, 248, C.olive) + spot(82, 304, C.olive) },
  'terkep-3-vall': { front: chain('M138,98 C146,130 150,160 152,180 C156,210 158,230 160,250 M138,98 C130,104 124,108 118,112') + spot(140, 98, C.warm) + spot(118, 114, C.olive) + spot(158, 232, C.olive),
    back: chain('M138,98 C130,110 124,118 120,126') + spot(120, 126, C.olive) },
  'terkep-4-terd': { front: chain('M70,236 C66,262 66,290 72,318 L78,330') + spot(80, 330, C.warm) + spot(70, 238, C.olive) + spot(80, 282, C.olive),
    back: chain('M86,248 C78,262 72,276 70,290') + spot(86, 248, C.olive) },
  'terkep-5-talp': { front: '',
    back: chain('M100,206 C88,230 84,260 82,300 C81,330 81,350 81,370 L81,414') + spot(81, 416, C.warm) + spot(81, 362, C.olive) + spot(82, 300, C.olive) + spot(100, 206, C.olive) },
  'terkep-6-allkapocs': { front: chain('M88,56 C90,66 92,72 92,80 C84,86 76,90 68,94 M112,56 C110,66 108,72 108,80 C116,86 124,90 132,94') + spot(88, 56, C.warm) + spot(112, 56, C.warm) + spot(92, 80, C.olive) + spot(108, 80, C.olive),
    back: chain('M100,64 C90,72 82,80 72,92 M100,64 C110,72 118,80 128,92') + spot(72, 92, C.olive) + spot(128, 92, C.olive) },
};
function ciklus() {
  const cx = 250, cy = 160, R = 108;
  const nodes = [['Terhelés', -90, C.accent], ['Fáradás', 0, C.accent], ['Regeneráció', 90, C.warm], ['Alkalmazkodás', 180, C.olive]];
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.outline}" stroke-width="2"/>`;
  const id = 'a' + ++uid;
  s += `<defs><marker id="${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="${C.accent}"/></marker></defs>`;
  for (let i = 0; i < 4; i++) {
    const a1 = (nodes[i][1] + 22) * Math.PI / 180, a2 = (nodes[i][1] + 68) * Math.PI / 180;
    s += `<path d="M${r1(cx + R * Math.cos(a1))},${r1(cy + R * Math.sin(a1))} A${R},${R} 0 0 1 ${r1(cx + R * Math.cos(a2))},${r1(cy + R * Math.sin(a2))}" fill="none" stroke="${C.accent}" stroke-width="2.4" marker-end="url(#${id})"/>`;
  }
  for (const [t, a, col] of nodes) {
    const x = cx + R * Math.cos(a * Math.PI / 180), y = cy + R * Math.sin(a * Math.PI / 180);
    s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="9" fill="${col}"/>`;
    const dx = a === 0 ? 16 : a === 180 ? -16 : 0, dy = a === -90 ? -18 : a === 90 ? 30 : 5;
    const anchor = a === 0 ? 'start' : a === 180 ? 'end' : 'middle';
    s += `<text x="${r1(x + dx)}" y="${r1(y + dy)}" text-anchor="${anchor}" ${FONT} font-size="14" font-weight="600" fill="${col}">${t}</text>`;
  }
  s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-family="Lora, serif" font-style="italic" font-size="15" fill="${C.ink}">erősebb, rugalmasabb</text>`;
  s += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="Lora, serif" font-style="italic" font-size="15" fill="${C.ink}">alap a következőhöz</text>`;
  return svg(500, 310, s, '0 0 500 310');
}
function rekeszizom() {
  const torso = (x, dome, col, dash, label, arrow) => {
    let s = `<g transform="translate(${x},0)">`;
    s += `<path d="M30,20 Q90,4 150,20 L156,120 Q150,200 140,230 L40,230 Q30,200 24,120 Z" fill="${C.body}" stroke="${C.outline}" stroke-width="2.5"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${40 - i},${44 + i * 18} Q90,${60 + i * 18} ${140 + i},${44 + i * 18}" fill="none" stroke="${C.outline}" stroke-width="1.6"/>`;
    s += `<path d="M28,${dome + 30} Q90,${dome - 30} 152,${dome + 30}" fill="none" stroke="${col}" stroke-width="4" ${dash ? 'stroke-dasharray="7 5"' : ''} stroke-linecap="round"/>`;
    s += `<path d="M90,${arrow[0]} L90,${arrow[1]}" stroke="${col}" stroke-width="2.4"/><path d="M84,${arrow[1] - Math.sign(arrow[1] - arrow[0]) * 8} L90,${arrow[1]} L96,${arrow[1] - Math.sign(arrow[1] - arrow[0]) * 8}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<text x="90" y="256" text-anchor="middle" ${FONT} font-size="13" font-weight="600" letter-spacing="1.4" fill="${col}">${label}</text>`;
    return s + '</g>';
  };
  return svg(380, 266, torso(0, 150, C.olive, false, 'BELÉGZÉS', [160, 190]) + torso(200, 100, C.warm, true, 'KILÉGZÉS', [120, 86]));
}
function allkapocs() {
  const inner = '';
  const k = 0.62;
  const marks = spot(86, 56, C.warm, k) + spot(114, 56, C.warm, k) + spot(91, 77, C.olive, k) + spot(109, 77, C.olive, k) + spot(70, 92, C.olive, k) + spot(130, 92, C.olive, k)
    + `<g ${FONT} font-size="6.5" font-weight="600" fill="#fff" text-anchor="middle"><text x="86" y="58.3">1</text><text x="114" y="58.3">1</text><text x="91" y="79.3">2</text><text x="109" y="79.3">2</text><text x="70" y="94.3">3</text><text x="130" y="94.3">3</text></g>`;
  return svg(300, 200, figure({ inner }) + marks, '30 8 140 120');
}

// ---------- write ----------
const out = (vol, name, s) => { const d = path.join(ROOT, vol, 'abrak'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, name + '.svg'), s); };
const V = ['01 Mi az a fascia', '02 Ulomunka es a fascia', '03 Fascia-terkep', '04 Onmasszazs labdaval es hengerrel', '05 Sportolok es a fascia', '06 Stressz a testben', '07 Fascia-mitoszok'];
out(V[0], '03-halo', halo());
out(V[0], '05-lancok', lancok());
// Volume 1's three home steps reuse volume 2 pictograms.
for (const k of ['nap7-seta', 'nap2-mellkas', 'nap1-labda-fal']) out(V[0], k, pict(POSES[k]));
// Volume 5 routines reuse the walk and the calf/roller pictograms.
for (const k of ['nap7-seta', 'tech02-vadli', 'nap4-csipo']) out(V[4], k, pict(POSES[k]));
for (const [k, p] of Object.entries(POSES)) out(k.startsWith('nap') ? V[1] : V[3], k, pict(p));
for (const [k, m] of Object.entries(MAPS)) out(V[2], k, pair(m));
for (const [k, s] of Object.entries(ICONS)) out(k.startsWith('mitosz') ? V[6] : V[3], k, s);
out(V[4], '04-ciklus', ciklus());
out(V[5], '03-rekeszizom', rekeszizom());
out(V[5], '04-allkapocs', allkapocs());
console.log('svg written');

function fail(m) { console.error(m); process.exit(1); }
