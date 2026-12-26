// Auto-ported pure-SVG botanical artwork (keep defs IDs prefixed to avoid collisions).
// Dine Dura — Page 3: Areca Palm Leaf Material Journey Arc
// Bespoke pure-SVG editorial botanical artwork (Aesop × Monocle × Kinfolk aesthetic)
// Every <defs> ID is prefixed with `ar_` to guarantee zero collisions when inlined.

const INK = '#5a2b12';
const TERRA = '#93532e';
const BRASS = '#b57540';
const HONEY = '#d4a86e';
const GOLD_LIGHT = '#e8cfa2';
const CREAM_HI = '#f9f1e1';
const SAND_SOFT = '#f3e8d5';
const SAND_MID = '#e8d5b6';
const GROUND = '#ceb695';
const PAPER = '#fbf9f1';
const PINE = '#123f30';
const SAGE = '#4a6741';
const WATER_FILL = '#dfeae8';
const WATER_STROKE = '#6c9390';
const BOX_LT = '#e6cda1';
const BOX_MD = '#d2ab73';
const BOX_DK = '#b48750';

const n = (v) => Number(v.toFixed(2));

// Deterministic pseudo-random helper so organic textures stay consistent across renders
function rand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Soft cream radial halo behind each stage vignette — melts invisibly onto #fbf9f1
function haloDef(id, cx = '50%', cy = '50%', r = '50%') {
  return `<radialGradient id="ar_${id}_halo" cx="${cx}" cy="${cy}" r="${r}">
    <stop offset="0%" stop-color="${SAND_SOFT}" stop-opacity="0.98"/>
    <stop offset="56%" stop-color="${SAND_MID}" stop-opacity="0.38"/>
    <stop offset="100%" stop-color="${PAPER}" stop-opacity="0"/>
  </radialGradient>`;
}

function halo(id, cx = 90, cy = 74, r = 54) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#ar_${id}_halo)"/>`;
}

// Whisper-thin editorial ground line with delicate broken accents & pebbles
function groundLine(y = 130, x1 = 28, x2 = 152, seed = 7) {
  const rng = rand(seed);
  const pebbles = [];
  const pCount = 5;
  for (let i = 0; i < pCount; i++) {
    const px = x1 + 12 + (x2 - x1 - 24) * ((i + rng() * 0.45) / pCount);
    const py = y + 1.5 + rng() * 2.8;
    const rx = 1 + rng() * 1.4;
    const ry = 0.55 + rng() * 0.4;
    pebbles.push(`<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(rx)}" ry="${n(ry)}" fill="${GROUND}" fill-opacity="${n(0.42 + rng() * 0.35)}"/>`);
  }
  return `<g opacity="0.9">
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${GROUND}" stroke-width="0.95" stroke-linecap="round" stroke-dasharray="28 5 18 4 46 6 12 4"/>
    <line x1="${x1 + 10}" y1="${y + 3.2}" x2="${x2 - 22}" y2="${y + 3.2}" stroke="${GROUND}" stroke-width="0.65" stroke-opacity="0.45" stroke-linecap="round" stroke-dasharray="14 14 22 18"/>
    ${pebbles.join('')}
  </g>`;
}

// Mathematically smooth pinnate areca palm frond with gracefully curving paired leaflets
function pinnateFrond({
  x = 0,
  y = 0,
  endX = 60,
  endY = -20,
  ctrlX = 30,
  ctrlY = -36,
  pairs = 11,
  maxLen = 18,
  leafWidth = 3.2,
  stemColor = INK,
  colorA = SAGE,
  colorB = BRASS,
  highlight = HONEY,
  stemWidth = 1.25,
  sideBias = 1,
  strokeLeaf = true,
  opacity = 1,
  startT = 0.14,
  endT = 0.96,
}) {
  const qPt = (t) => {
    const u = 1 - t;
    return [
      u * u * x + 2 * u * t * ctrlX + t * t * endX,
      u * u * y + 2 * u * t * ctrlY + t * t * endY,
    ];
  };
  const qTan = (t) => {
    const u = 1 - t;
    const dx = 2 * u * (ctrlX - x) + 2 * t * (endX - ctrlX);
    const dy = 2 * u * (ctrlY - y) + 2 * t * (endY - ctrlY);
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  };

  let leaflets = '';
  for (let i = 0; i < pairs; i++) {
    const f = pairs === 1 ? 0.5 : i / (pairs - 1);
    const t = startT + (endT - startT) * f;
    const [px, py] = qPt(t);
    const [tx, ty] = qTan(t);
    // Perpendicular normals
    const nx1 = -ty, ny1 = tx;
    const nx2 = ty, ny2 = -tx;

    // Arch envelope: longest in the middle-lower third, gracefully tapering to tip
    const env = Math.sin(Math.pow(f, 0.72) * Math.PI) * 0.85 + (1 - f) * 0.22;
    const lenA = maxLen * env * (0.94 + 0.08 * Math.sin(i * 1.9));
    const lenB = maxLen * env * (0.86 + 0.08 * Math.cos(i * 1.7));
    const w = Math.max(1.2, leafWidth * (0.55 + 0.5 * env));

    // Droop bias so leaflets sweep gracefully outward & slightly downward like real areca fronds
    const sweepFwd = 0.42 + f * 0.48;
    const droop = sideBias * 0.34;

    const drawOne = (nx, ny, l, fillCol, isUpper) => {
      // Base direction blends outward normal + forward tangent + soft gravity
      let vx = nx * 0.88 + tx * sweepFwd;
      let vy = ny * 0.88 + ty * sweepFwd + droop;
      const vl = Math.hypot(vx, vy) || 1;
      vx /= vl; vy /= vl;

      const tipX = px + vx * l;
      const tipY = py + vy * l + (isUpper ? l * 0.06 : l * 0.16);

      // Smooth curved blade using quadratic midpoint offsets
      const ox = -vy * w;
      const oy = vx * w;
      const c1x = px + vx * l * 0.38 + ox * 0.92;
      const c1y = py + vy * l * 0.38 + oy * 0.92;
      const c2x = px + vx * l * 0.36 - ox * 0.65;
      const c2y = py + vy * l * 0.36 - oy * 0.65;

      const strokeAttr = strokeLeaf ? `stroke="${stemColor}" stroke-width="0.65" stroke-linejoin="round"` : '';
      return `<path d="M${n(px)} ${n(py)} Q${n(c1x)} ${n(c1y)} ${n(tipX)} ${n(tipY)} Q${n(c2x)} ${n(c2y)} ${n(px)} ${n(py)} Z" fill="${fillCol}" ${strokeAttr}/>`;
    };

    const fill1 = i % 3 === 0 ? highlight : i % 2 === 0 ? colorA : colorB;
    const fill2 = i % 3 === 1 ? colorB : i % 2 === 0 ? colorA : highlight;
    // Draw lower drooping leaflets first for natural depth
    leaflets += drawOne(nx1, ny1, lenA, fill1, ny1 < 0);
    leaflets += drawOne(nx2, ny2, lenB, fill2, ny2 < 0);
  }

  return `<g opacity="${opacity}">
    ${leaflets}
    <path d="M${n(x)} ${n(y)} Q${n(ctrlX)} ${n(ctrlY)} ${n(endX)} ${n(endY)}" fill="none" stroke="${stemColor}" stroke-width="${stemWidth}" stroke-linecap="round"/>
  </g>`;
}

// Organic curved Bezier grain striations for pressed areca palm-leaf surfaces
function bezierGrain({
  x0 = 0,
  x1 = 100,
  yTop = 0,
  yBot = 50,
  count = 16,
  amp = 3.2,
  seed = 11,
  colors = [INK, TERRA, BRASS, HONEY, CREAM_HI],
  strokeRange = [0.65, 1.35],
  opacityRange = [0.14, 0.38],
  bend = 0,
  vertical = false,
}) {
  const rng = rand(seed);
  const paths = [];
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : (i + (rng() - 0.5) * 0.42) / (count - 1);
    const col = colors[Math.floor(rng() * colors.length)];
    const sw = strokeRange[0] + rng() * (strokeRange[1] - strokeRange[0]);
    const op = opacityRange[0] + rng() * (opacityRange[1] - opacityRange[0]);

    if (vertical) {
      const x = x0 + (x1 - x0) * f;
      const w1 = (rng() - 0.5) * amp * 2 + bend * Math.sin(f * Math.PI);
      const w2 = (rng() - 0.5) * amp * 2 - bend * 0.4 * Math.sin(f * Math.PI);
      const y1 = yTop + (yBot - yTop) * (0.28 + rng() * 0.14);
      const y2 = yTop + (yBot - yTop) * (0.64 + rng() * 0.14);
      const xe = x + (f - 0.5) * bend * 0.35;
      paths.push(`<path d="M${n(x)} ${n(yTop)} C${n(x + w1)} ${n(y1)} ${n(x + w2)} ${n(y2)} ${n(xe)} ${n(yBot)}" fill="none" stroke="${col}" stroke-width="${n(sw)}" stroke-opacity="${n(op)}" stroke-linecap="round"/>`);
    } else {
      const y = yTop + (yBot - yTop) * f;
      const edgeSwell = Math.sin(f * Math.PI);
      const d1 = (rng() - 0.5) * amp * 2 + bend * edgeSwell;
      const d2 = (rng() - 0.5) * amp * 2 + bend * 0.85 * edgeSwell;
      const xMid1 = x0 + (x1 - x0) * (0.26 + rng() * 0.14);
      const xMid2 = x0 + (x1 - x0) * (0.62 + rng() * 0.14);
      const ye = y + (rng() - 0.5) * amp * 1.1;
      paths.push(`<path d="M${n(x0)} ${n(y)} C${n(xMid1)} ${n(y + d1)} ${n(xMid2)} ${n(y + d2)} ${n(x1)} ${n(ye)}" fill="none" stroke="${col}" stroke-width="${n(sw)}" stroke-opacity="${n(op)}" stroke-linecap="round"/>`);
    }
  }
  return paths.join('');
}

// Reusable smooth organic cupped areca sheath SVG shape centered at (0,0) pointing up (-y)
// Authentic profile: broad rounded shield base (+y) with gently flaring curved side wings,
// subtly tapering inward to a flat-rounded fibrous petiole collar at the top (-y).
function sheathOuterPath(w = 28, h = 50, asym = 1.4) {
  const hw = w / 2;
  const hh = h / 2;
  return `M${n(-hw * 0.24)} ${n(-hh)}
    Q0 ${n(-hh * 0.94)} ${n(hw * 0.26)} ${n(-hh * 0.99)}
    C${n(hw * 0.56)} ${n(-hh * 0.7)} ${n(hw * 1.12)} ${n(-hh * 0.22)} ${n(hw * 1.0 + asym * 0.28)} ${n(hh * 0.28)}
    C${n(hw * 0.9)} ${n(hh * 0.76)} ${n(hw * 0.52)} ${n(hh * 1.02)} ${n(asym * 0.15)} ${n(hh)}
    C${n(-hw * 0.52)} ${n(hh * 1.02)} ${n(-hw * 0.92)} ${n(hh * 0.74)} ${n(-hw)} ${n(hh * 0.26)}
    C${n(-hw * 1.1)} ${n(-hh * 0.22)} ${n(-hw * 0.56)} ${n(-hh * 0.68)} ${n(-hw * 0.24)} ${n(-hh)} Z`;
}

// Real Dine Dura D-leaf emblem (viewBox="0 0 242 250") placed at (x,y) with uniform scale
function dineDuraMark(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M213 44C168 3 104 7 59 47C-5 103 6 195 83 226C23 191 14 125 51 82C7 170 77 246 165 237C62 272-36 165 25 62C66-7 163-18 213 44Z" fill="${PINE}"/>
    <path d="M79 51H144V58C130 58 130 61 130 72V185Q130 197 137 201L134 206H82V201Q101 201 101 187V72Q101 57 79 58Z" fill="${PINE}"/>
    <path d="M144 51H156C255 51 266 210 148 210L157 202C227 191 229 58 153 58H144Z" fill="${INK}"/>
    <path d="M99 220Q125 231 140 205Q150 184 180 162Q150 181 139 200C132 171 160 146 198 143Q190 195 151 204Q131 238 99 220Z" fill="${SAGE}"/>
  </g>`;
}

// =============================================================================
// STAGE 01 — Palm Sheds Sheath
// =============================================================================
const s1 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
  <defs>
    ${haloDef('s1')}
    <linearGradient id="ar_s1_trunk" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="32%" stop-color="${HONEY}"/>
      <stop offset="68%" stop-color="${BRASS}"/>
      <stop offset="100%" stop-color="${TERRA}"/>
    </linearGradient>
    <linearGradient id="ar_s1_shaft" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6c8559"/>
      <stop offset="55%" stop-color="${SAGE}"/>
      <stop offset="100%" stop-color="${PINE}"/>
    </linearGradient>
    <linearGradient id="ar_s1_sheath" x1="15%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="40%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="76%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <linearGradient id="ar_s1_groundsheath" x1="0%" y1="10%" x2="100%" y2="90%">
      <stop offset="0%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="55%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <linearGradient id="ar_s1_trail" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${TERRA}" stop-opacity="0.1"/>
      <stop offset="55%" stop-color="${TERRA}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${BRASS}" stop-opacity="0.22"/>
    </linearGradient>
    <clipPath id="ar_s1_fallclip">
      <path d="${sheathOuterPath(31, 45, 1.4)}"/>
    </clipPath>
    <clipPath id="ar_s1_restclip">
      <path d="M-24 2 C-17 -6 8 -8 24 -1 C17 6 -8 8 -24 2 Z"/>
    </clipPath>
  </defs>

  ${halo('s1', 90, 74, 54)}
  ${groundLine(130, 26, 154, 101)}

  <!-- Subtle distant low palm hill contour -->
  <path d="M24 129 Q48 122 76 128 Q106 132 146 127" fill="none" stroke="${SAND_MID}" stroke-width="1.2" stroke-linecap="round"/>

  <!-- Fallen sheath already resting peacefully beside the trunk -->
  <g transform="translate(107 125.5)">
    <ellipse cx="1" cy="5.2" rx="24" ry="3.2" fill="${INK}" fill-opacity="0.12"/>
    <path d="M-24 2 C-17 -6 8 -8 24 -1 C17 6 -8 8 -24 2 Z" fill="url(#ar_s1_groundsheath)" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s1_restclip)">
      ${bezierGrain({ x0: -24, x1: 24, yTop: -5, yBot: 5, count: 8, amp: 1.4, bend: -2.2, seed: 109, colors: [INK, TERRA, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.42] })}
    </g>
    <path d="M-21 1.2 C-12 -3.8 10 -4.8 21 -0.6" fill="none" stroke="${CREAM_HI}" stroke-width="0.95" stroke-opacity="0.7" stroke-linecap="round"/>
  </g>

  <!-- Base grass & small botanical root tuft -->
  <g fill="none" stroke="${SAGE}" stroke-width="1.2" stroke-linecap="round">
    <path d="M46 129 Q41 121 37 118"/>
    <path d="M49 129 Q46 119 44 115"/>
    <path d="M62 129 Q66 122 71 119"/>
    <path d="M59 129 Q62 123 64 118"/>
  </g>

  <!-- Slender curving ringed areca palm trunk -->
  <ellipse cx="54" cy="130.5" rx="13" ry="3" fill="${INK}" fill-opacity="0.14"/>
  <path d="M46.5 130 C48.2 108 52.8 84 61 56 L67.8 57.5 C59.8 84 57 108 61.5 130 Z" fill="url(#ar_s1_trunk)" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
  <!-- Highlight spine along sunlit left trunk face -->
  <path d="M49.5 127 C51.2 106 55.4 83 62.6 58" fill="none" stroke="${CREAM_HI}" stroke-width="1.05" stroke-opacity="0.65" stroke-linecap="round"/>
  <!-- Characteristic horizontal node rings -->
  <g fill="none" stroke="${INK}" stroke-width="0.95" stroke-opacity="0.65" stroke-linecap="round">
    <path d="M47.8 122 Q54 123.8 60.2 122"/>
    <path d="M48.8 114.5 Q54.5 116.2 59.8 114.8"/>
    <path d="M50.1 107 Q55 108.6 59.5 107.2"/>
    <path d="M51.4 99.5 Q55.8 101 59.6 99.8"/>
    <path d="M52.8 92 Q56.8 93.4 60.3 92.2"/>
    <path d="M54.3 84.5 Q58 85.9 61.2 84.8"/>
    <path d="M55.9 77.2 Q59.4 78.6 62.5 77.4"/>
    <path d="M57.6 70 Q61 71.3 63.9 70.1"/>
    <path d="M59.4 63 Q62.6 64.2 65.5 63.2"/>
  </g>

  <!-- Subtle clustered areca nuts nestled beneath the crownshaft -->
  <g>
    <path d="M67 51 Q73 53 76 58" fill="none" stroke="${INK}" stroke-width="1.0" stroke-linecap="round"/>
    <ellipse cx="75.5" cy="59.2" rx="2.5" ry="3" fill="${HONEY}" stroke="${INK}" stroke-width="0.95"/>
    <ellipse cx="71.8" cy="58.6" rx="2.3" ry="2.8" fill="${BRASS}" stroke="${INK}" stroke-width="0.95"/>
    <ellipse cx="73.8" cy="61.6" rx="2.1" ry="2.5" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="0.9"/>
  </g>

  <!-- Olive-pine green crownshaft (where mature leaf sheaths clasp and shed naturally) -->
  <path d="M61 56 C61.2 49 62.6 43.2 64.5 39 L70.2 39.6 C69.8 45.2 69 51 67.8 57.5 Z" fill="url(#ar_s1_shaft)" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
  <path d="M63.5 54 Q64.2 47 65.8 41.2" fill="none" stroke="#9ab088" stroke-width="0.9" stroke-opacity="0.7" stroke-linecap="round"/>

  <!-- 6 gracefully arching pinnate palm fronds (layered back to front) -->
  <!-- Rear-left lower arching frond -->
  ${pinnateFrond({ x: 66, y: 40, ctrlX: 41, ctrlY: 34, endX: 19, endY: 61, pairs: 10, maxLen: 14, leafWidth: 2.5, colorA: '#647953', colorB: TERRA, highlight: BRASS, stemWidth: 1.05, sideBias: 1, opacity: 0.92 })}
  <!-- Rear-right sweeping frond -->
  ${pinnateFrond({ x: 68.5, y: 40, ctrlX: 94, ctrlY: 29, endX: 118, endY: 50, pairs: 10, maxLen: 14.5, leafWidth: 2.5, colorA: '#5f7750', colorB: TERRA, highlight: HONEY, stemWidth: 1.05, sideBias: 1, opacity: 0.92 })}
  <!-- Mid-left arching frond -->
  ${pinnateFrond({ x: 66.5, y: 39.5, ctrlX: 43, ctrlY: 19, endX: 22, endY: 35, pairs: 10, maxLen: 15, leafWidth: 2.6, colorA: SAGE, colorB: BRASS, highlight: HONEY, stemWidth: 1.15, sideBias: 0.6 })}
  <!-- Top-left upright crown frond -->
  ${pinnateFrond({ x: 67, y: 39, ctrlX: 55, ctrlY: 17, endX: 37, endY: 17, pairs: 9, maxLen: 12.5, leafWidth: 2.4, colorA: SAGE, colorB: HONEY, highlight: GOLD_LIGHT, stemWidth: 1.1, sideBias: 0.25 })}
  <!-- Top-right tall graceful frond -->
  ${pinnateFrond({ x: 68.5, y: 39, ctrlX: 85, ctrlY: 14, endX: 107, endY: 20, pairs: 10, maxLen: 13.5, leafWidth: 2.5, colorA: SAGE, colorB: BRASS, highlight: GOLD_LIGHT, stemWidth: 1.1, sideBias: 0.35 })}
  <!-- Front-right sunlit frond -->
  ${pinnateFrond({ x: 68, y: 40.5, ctrlX: 88, ctrlY: 38, endX: 106, endY: 63, pairs: 9, maxLen: 12.5, leafWidth: 2.3, colorA: '#57734b', colorB: HONEY, highlight: GOLD_LIGHT, stemWidth: 1.05, sideBias: 1 })}

  <!-- Soft curved natural-shedding descent lines (zero cutting!) -->
  <path d="M74 51 C96 49 114 58 124 72" fill="none" stroke="url(#ar_s1_trail)" stroke-width="1.0" stroke-linecap="round" stroke-dasharray="3 3.5"/>
  <path d="M78 58 C95 57 109 66 116 79" fill="none" stroke="url(#ar_s1_trail)" stroke-width="0.85" stroke-linecap="round" stroke-dasharray="2.5 4"/>

  <!-- Falling cupped broad areca leaf sheath gliding softly downward -->
  <g transform="translate(131 85) rotate(22)">
    <path d="${sheathOuterPath(31, 45, 1.4)}" fill="url(#ar_s1_sheath)" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s1_fallclip)">
      ${bezierGrain({ x0: -13, x1: 13, yTop: -22, yBot: 22, count: 12, amp: 1.8, bend: 2.2, vertical: true, seed: 123, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.65, 1.0], opacityRange: [0.22, 0.44] })}
      <!-- Inner cupped concavity shadow along right curled wall -->
      <path d="M7 -19 C15 -6 15 12 6 22 L18 22 L18 -22 Z" fill="${TERRA}" fill-opacity="0.18"/>
      <!-- Inner sunlit cupped highlight -->
      <path d="M-9 -12 C-12 -2 -10 12 -3 19" fill="none" stroke="${CREAM_HI}" stroke-width="1.4" stroke-opacity="0.76" stroke-linecap="round"/>
    </g>
    <!-- Delicate central fold rib & curved lip edge -->
    <path d="M0.5 -19 C2 -6 2.5 9 1 19" fill="none" stroke="${TERRA}" stroke-width="0.95" stroke-opacity="0.45" stroke-linecap="round"/>
    <path d="M-3.4 -21.5 Q0 -19.2 3.8 -21.5" fill="none" stroke="${INK}" stroke-width="0.85" stroke-opacity="0.4" stroke-linecap="round"/>
    <!-- Two whisper-thin air drift curls -->
    <path d="M19 -9 Q24 -1 20 9" fill="none" stroke="${BRASS}" stroke-width="0.85" stroke-opacity="0.55" stroke-linecap="round"/>
    <path d="M23 -4 Q27 2 24 9" fill="none" stroke="${BRASS}" stroke-width="0.75" stroke-opacity="0.4" stroke-linecap="round"/>
  </g>
</svg>`;

// =============================================================================
// STAGE 02 — Gather by Hand
// =============================================================================
const s2 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
  <defs>
    ${haloDef('s2')}
    <linearGradient id="ar_s2_basket" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="48%" stop-color="${HONEY}"/>
      <stop offset="85%" stop-color="${BRASS}"/>
      <stop offset="100%" stop-color="${TERRA}"/>
    </linearGradient>
    <linearGradient id="ar_s2_inner" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${BOX_DK}"/>
      <stop offset="100%" stop-color="#6b3e1f"/>
    </linearGradient>
    <linearGradient id="ar_s2_sh1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="46%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <linearGradient id="ar_s2_sh2" x1="0%" y1="0%" x2="100%" y2="85%">
      <stop offset="0%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="55%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${TERRA}"/>
    </linearGradient>
    <clipPath id="ar_s2_bodyclip">
      <path d="M40 97 C43 116 55 129 90 129 C125 129 137 116 140 97 C124 103 108 105.5 90 105.5 C72 105.5 56 103 40 97 Z"/>
    </clipPath>
    <clipPath id="ar_s2_floatclip">
      <path d="${sheathOuterPath(38, 56, 2.0)}"/>
    </clipPath>
    <clipPath id="ar_s2_stackA">
      <path d="M-24 -7 C-16 -14 14 -14 25 -4 C21 5 -13 8 -24 -7 Z"/>
    </clipPath>
    <clipPath id="ar_s2_stackB">
      <path d="M-25 -5 C-15 -14 17 -13 26 -3 C20 7 -15 8 -25 -5 Z"/>
    </clipPath>
    <clipPath id="ar_s2_stackC">
      <path d="M-26 -4 C-14 -12 16 -12 26 -3 C21 7 -16 9 -26 -4 Z"/>
    </clipPath>
  </defs>

  ${halo('s2', 90, 74, 54)}
  ${groundLine(130, 26, 154, 202)}

  <!-- Delicate fallen frond silhouettes resting low behind on the grove floor -->
  <g opacity="0.62">
    ${pinnateFrond({ x: 52, y: 125, ctrlX: 35, ctrlY: 117, endX: 18, endY: 120, pairs: 7, maxLen: 9.5, leafWidth: 2.0, stemColor: GROUND, colorA: SAND_MID, colorB: GOLD_LIGHT, highlight: SAND_SOFT, stemWidth: 0.95, sideBias: 0.2, strokeLeaf: false })}
    ${pinnateFrond({ x: 128, y: 125, ctrlX: 145, ctrlY: 117, endX: 162, endY: 120, pairs: 7, maxLen: 9.5, leafWidth: 2.0, stemColor: GROUND, colorA: SAND_MID, colorB: GOLD_LIGHT, highlight: SAND_SOFT, stemWidth: 0.95, sideBias: 0.2, strokeLeaf: false })}
  </g>

  <!-- Basket cast shadow -->
  <ellipse cx="90" cy="130" rx="46" ry="4.5" fill="${INK}" fill-opacity="0.14"/>

  <!-- Basket rear rim interior -->
  <ellipse cx="90" cy="96" rx="50" ry="11.5" fill="url(#ar_s2_inner)" stroke="${INK}" stroke-width="1.65"/>

  <!-- Small braided ear handles on left & right -->
  <path d="M40.5 96 C32.5 94 31.5 104 41.5 106" fill="none" stroke="${INK}" stroke-width="2.0" stroke-linecap="round"/>
  <path d="M40.5 96 C32.5 94 31.5 104 41.5 106" fill="none" stroke="${HONEY}" stroke-width="0.9" stroke-linecap="round"/>
  <path d="M139.5 96 C147.5 94 148.5 104 138.5 106" fill="none" stroke="${INK}" stroke-width="2.0" stroke-linecap="round"/>
  <path d="M139.5 96 C147.5 94 148.5 104 138.5 106" fill="none" stroke="${HONEY}" stroke-width="0.9" stroke-linecap="round"/>

  <!-- 3 cleanly stacked broad curved areca leaf sheaths resting inside basket -->
  <!-- Rear-left sheath -->
  <g transform="translate(72 86.5) rotate(-13)">
    <path d="M-25 -7 C-16 -15 15 -15 26 -4 C21 6 -14 9 -25 -7 Z" fill="url(#ar_s2_sh2)" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s2_stackA)">
      ${bezierGrain({ x0: -25, x1: 25, yTop: -12, yBot: 5, count: 9, amp: 1.5, bend: -2.2, seed: 211, colors: [INK, TERRA, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.4] })}
    </g>
  </g>
  <!-- Rear-right sheath -->
  <g transform="translate(109 86) rotate(12)">
    <path d="M-26 -5 C-15 -15 18 -14 27 -3 C21 7 -15 9 -26 -5 Z" fill="url(#ar_s2_sh1)" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s2_stackB)">
      ${bezierGrain({ x0: -25, x1: 26, yTop: -11, yBot: 6, count: 9, amp: 1.5, bend: -2.0, seed: 219, colors: [INK, TERRA, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.4] })}
    </g>
  </g>
  <!-- Front center sheath neatly nested above the other two -->
  <g transform="translate(90 92.5) rotate(-1.5)">
    <path d="M-27 -5 C-15 -13 17 -13 27 -3 C22 8 -17 10 -27 -5 Z" fill="url(#ar_s2_sh1)" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s2_stackC)">
      ${bezierGrain({ x0: -26, x1: 26, yTop: -11, yBot: 7, count: 10, amp: 1.5, bend: -2.3, seed: 229, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.65, 0.95], opacityRange: [0.2, 0.42] })}
      <path d="M-20 -4 Q0 -10 21 -3" fill="none" stroke="${CREAM_HI}" stroke-width="1.1" stroke-opacity="0.72" stroke-linecap="round"/>
    </g>
  </g>

  <!-- Basket woven belly (front shell cleanly cradles stacked sheaths) -->
  <path d="M40 97 C43 116 55 129 90 129 C125 129 137 116 140 97 C124 103 108 105.5 90 105.5 C72 105.5 56 103 40 97 Z" fill="url(#ar_s2_basket)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

  <!-- Silky bamboo/cane woven lattice clipped neatly inside basket belly -->
  <g clip-path="url(#ar_s2_bodyclip)" fill="none" stroke-linecap="round">
    <!-- Horizontal woven cane bands -->
    <path d="M36 106 Q90 115 144 106" stroke="${INK}" stroke-width="0.95" stroke-opacity="0.45"/>
    <path d="M36 113 Q90 122 144 113" stroke="${INK}" stroke-width="0.95" stroke-opacity="0.48"/>
    <path d="M38 120 Q90 128 142 120" stroke="${INK}" stroke-width="0.95" stroke-opacity="0.5"/>
    <!-- Diagonal crisscross weave ribs -->
    <path d="M44 96 L64 130 M58 96 L78 130 M72 96 L92 130 M86 96 L106 130 M100 96 L120 130 M114 96 L134 130 M128 96 L142 120" stroke="${TERRA}" stroke-width="0.9" stroke-opacity="0.55"/>
    <path d="M136 96 L116 130 M122 96 L102 130 M108 96 L88 130 M94 96 L74 130 M80 96 L60 130 M66 96 L46 130 M52 96 L38 120" stroke="${CREAM_HI}" stroke-width="0.95" stroke-opacity="0.42"/>
    <path d="M136 96 L116 130 M122 96 L102 130 M108 96 L88 130 M94 96 L74 130 M80 96 L60 130 M66 96 L46 130" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.28"/>
    <!-- Right side ambient belly shadow -->
    <path d="M104 102 C122 103 136 101 142 97 L142 132 L106 132 C118 122 119 110 104 102 Z" fill="${INK}" fill-opacity="0.1"/>
  </g>

  <!-- Braided front basket rim lip -->
  <path d="M40 97 C56 103.5 72 106 90 106 C108 106 124 103.5 140 97" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M40 97 C56 103.5 72 106 90 106 C108 106 124 103.5 140 97" fill="none" stroke="${GOLD_LIGHT}" stroke-width="2.3" stroke-linecap="round"/>
  <g stroke="${TERRA}" stroke-width="0.9" stroke-linecap="round" opacity="0.65">
    <line x1="50" y1="98.4" x2="52" y2="101.6"/>
    <line x1="62" y1="101" x2="64" y2="104.2"/>
    <line x1="74" y1="102.6" x2="76" y2="105.8"/>
    <line x1="86" y1="103.4" x2="88" y2="106.5"/>
    <line x1="98" y1="103.2" x2="100" y2="106.2"/>
    <line x1="110" y1="102.1" x2="112" y2="105.2"/>
    <line x1="122" y1="100.4" x2="124" y2="103.4"/>
    <line x1="132" y1="98.2" x2="134" y2="101.1"/>
  </g>

  <!-- Whisper-thin curved lift guide lines rising gently from basket -->
  <path d="M74 74 C72 67 74 61 76 57" fill="none" stroke="${BRASS}" stroke-width="0.95" stroke-opacity="0.55" stroke-linecap="round" stroke-dasharray="2.5 3.2"/>
  <path d="M108 75 C110 68 109 61 106 57" fill="none" stroke="${BRASS}" stroke-width="0.95" stroke-opacity="0.55" stroke-linecap="round" stroke-dasharray="2.5 3.2"/>

  <!-- Larger pristine freshly gathered sheath floating serenely above -->
  <g transform="translate(91 44) rotate(72)">
    <!-- Soft depth aura under sheath -->
    <ellipse cx="4" cy="2" rx="18" ry="26" fill="${SAND_MID}" fill-opacity="0.38"/>
    <path d="${sheathOuterPath(38, 56, 2.0)}" fill="url(#ar_s2_sh1)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s2_floatclip)">
      ${bezierGrain({ x0: -16, x1: 16, yTop: -28, yBot: 28, count: 16, amp: 2.0, bend: 3.0, vertical: true, seed: 241, colors: [INK, TERRA, BRASS, HONEY, CREAM_HI], strokeRange: [0.65, 1.05], opacityRange: [0.22, 0.44] })}
      <!-- Cupped upper sheen -->
      <path d="M-12 -15 C-15 -2 -14 14 -6 23" fill="none" stroke="${CREAM_HI}" stroke-width="1.9" stroke-opacity="0.72" stroke-linecap="round"/>
    </g>
    <!-- Soft center crease & edge curl -->
    <path d="M0 -24 C3 -6 3.5 11 0.5 24" fill="none" stroke="${TERRA}" stroke-width="1.05" stroke-opacity="0.45" stroke-linecap="round"/>
  </g>
</svg>`;

// =============================================================================
// STAGE 03 — Wash & Sun-Dry
// =============================================================================
const s3 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
  <defs>
    ${haloDef('s3')}
    <radialGradient id="ar_s3_sunglow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${GOLD_LIGHT}" stop-opacity="0.8"/>
      <stop offset="55%" stop-color="${SAND_SOFT}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${PAPER}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ar_s3_sun" cx="38%" cy="35%" r="65%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="55%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="100%" stop-color="${HONEY}"/>
    </radialGradient>
    <linearGradient id="ar_s3_post" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${BRASS}"/>
      <stop offset="55%" stop-color="${TERRA}"/>
      <stop offset="100%" stop-color="${INK}"/>
    </linearGradient>
    <linearGradient id="ar_s3_sh" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="48%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <clipPath id="ar_s3_hangA">
      <path d="${sheathOuterPath(19, 36, 0.9)}"/>
    </clipPath>
    <clipPath id="ar_s3_hangB">
      <path d="${sheathOuterPath(21, 39, -0.8)}"/>
    </clipPath>
    <clipPath id="ar_s3_hangC">
      <path d="${sheathOuterPath(19, 35, 1.0)}"/>
    </clipPath>
    <clipPath id="ar_s3_rinseclip">
      <path d="${sheathOuterPath(33, 38, 1.1)}"/>
    </clipPath>
    <clipPath id="ar_s3_submerge">
      <rect x="12" y="84" width="64" height="37.2"/>
    </clipPath>
  </defs>

  ${halo('s3', 90, 74, 54)}
  ${groundLine(130, 22, 158, 303)}

  <!-- Minimalist golden sun with alternating crisp tapered rays -->
  <circle cx="141" cy="30" r="24" fill="url(#ar_s3_sunglow)"/>
  <g stroke="${BRASS}" stroke-linecap="round">
    ${Array.from({ length: 12 }, (_, i) => {
      const ang = (i * 30 * Math.PI) / 180;
      const isLong = i % 2 === 0;
      const r1 = 12.2;
      const r2 = isLong ? 17.8 : 15.2;
      return `<line x1="${n(141 + Math.cos(ang) * r1)}" y1="${n(30 + Math.sin(ang) * r1)}" x2="${n(141 + Math.cos(ang) * r2)}" y2="${n(30 + Math.sin(ang) * r2)}" stroke-width="${isLong ? 1.35 : 1.0}" stroke-opacity="${isLong ? 0.9 : 0.72}"/>`;
    }).join('')}
  </g>
  <circle cx="141" cy="30" r="9.4" fill="url(#ar_s3_sun)" stroke="${INK}" stroke-width="1.35"/>

  <!-- Airy subtle warm sun-breeze rays drifting toward hanging sheaths -->
  <g stroke="${HONEY}" stroke-width="0.85" stroke-dasharray="3 4" stroke-linecap="round" opacity="0.45">
    <line x1="124" y1="42" x2="108" y2="54"/>
    <line x1="130" y1="47" x2="119" y2="56"/>
  </g>

  <!-- Two slender timber posts spanning the outdoor drying line -->
  <!-- Left post -->
  <g>
    <ellipse cx="75" cy="130" rx="5.5" ry="1.8" fill="${INK}" fill-opacity="0.14"/>
    <path d="M72.6 55 C72.6 53.6 74.6 53 75.8 53.6 L76.6 55 L76.8 129.5 L72.4 129.5 Z" fill="url(#ar_s3_post)" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
    <line x1="74" y1="58" x2="74" y2="124" stroke="${CREAM_HI}" stroke-width="0.7" stroke-opacity="0.4"/>
  </g>
  <!-- Right post -->
  <g>
    <ellipse cx="155" cy="130" rx="5.5" ry="1.8" fill="${INK}" fill-opacity="0.14"/>
    <path d="M152.6 54 C152.6 52.6 154.6 52 155.8 52.6 L156.6 54 L156.8 129.5 L152.4 129.5 Z" fill="url(#ar_s3_post)" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
    <line x1="154" y1="57" x2="154" y2="124" stroke="${CREAM_HI}" stroke-width="0.7" stroke-opacity="0.4"/>
  </g>

  <!-- Gently sagging twine drying line tied neatly around both posts -->
  <!-- Exact quadratic curve from (76.5, 60.5) via ctrl (115, 69.5) to (153, 59.2):
       t=0.19 -> (91.2, 63.3), t=0.50 -> (114.9, 64.7), t=0.82 -> (139.2, 62.3) -->
  <path d="M70 59.5 C74 58.2 76 59.8 76.5 60.5 Q115 69.5 153 59.2 C154 58.8 157 58.2 159.5 59.2" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>

  <!-- Three washed areca sheaths clipped neatly by tiny wooden pegs, swaying softly -->
  <!-- Sheath 1 (clamped directly onto twine at 91.2, 63.3) -->
  <g transform="translate(91.2 81.3) rotate(-4)">
    <path d="${sheathOuterPath(19, 36, 0.9)}" fill="url(#ar_s3_sh)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s3_hangA)">
      ${bezierGrain({ x0: -8, x1: 8, yTop: -18, yBot: 18, count: 8, amp: 1.3, bend: 1.6, vertical: true, seed: 311, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.42] })}
      <path d="M-5.5 -10 Q-7 2 -3 14" fill="none" stroke="${CREAM_HI}" stroke-width="1.1" stroke-opacity="0.65" stroke-linecap="round"/>
    </g>
    <!-- Wooden peg directly centered on twine -->
    <rect x="-1.9" y="-21.6" width="3.8" height="8.5" rx="0.9" fill="${HONEY}" stroke="${INK}" stroke-width="1.1"/>
    <line x1="-1.5" y1="-17.6" x2="1.5" y2="-17.6" stroke="${TERRA}" stroke-width="0.7"/>
  </g>

  <!-- Sheath 2 (clamped directly onto twine at 114.9, 64.7) -->
  <g transform="translate(114.9 84.2) rotate(-5)">
    <path d="${sheathOuterPath(21, 39, -0.8)}" fill="url(#ar_s3_sh)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s3_hangB)">
      ${bezierGrain({ x0: -9, x1: 9, yTop: -20, yBot: 20, count: 9, amp: 1.4, bend: -1.8, vertical: true, seed: 321, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.6, 0.95], opacityRange: [0.22, 0.44] })}
      <path d="M-6 -11 Q-7 2 -3.5 16" fill="none" stroke="${CREAM_HI}" stroke-width="1.1" stroke-opacity="0.65" stroke-linecap="round"/>
    </g>
    <rect x="-1.9" y="-23.1" width="3.8" height="8.5" rx="0.9" fill="${HONEY}" stroke="${INK}" stroke-width="1.1"/>
    <line x1="-1.5" y1="-19.1" x2="1.5" y2="-19.1" stroke="${TERRA}" stroke-width="0.7"/>
  </g>

  <!-- Sheath 3 (clamped directly onto twine at 139.2, 62.3) -->
  <g transform="translate(139.2 79.8) rotate(-3)">
    <path d="${sheathOuterPath(19, 35, 1.0)}" fill="url(#ar_s3_sh)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s3_hangC)">
      ${bezierGrain({ x0: -8, x1: 8, yTop: -18, yBot: 18, count: 8, amp: 1.3, bend: 1.6, vertical: true, seed: 331, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.42] })}
      <path d="M-5.5 -10 Q-6.5 2 -3 13" fill="none" stroke="${CREAM_HI}" stroke-width="1.1" stroke-opacity="0.65" stroke-linecap="round"/>
    </g>
    <rect x="-1.9" y="-21.1" width="3.8" height="8.5" rx="0.9" fill="${HONEY}" stroke="${INK}" stroke-width="1.1"/>
    <line x1="-1.5" y1="-17.1" x2="1.5" y2="-17.1" stroke="${TERRA}" stroke-width="0.7"/>
  </g>

  <!-- Bottom-left clean water rinsing pool (#dfeae8 wash + #6c9390 strokes ONLY) -->
  <g>
    <!-- Soft outer water pool wash -->
    <ellipse cx="42" cy="121.8" rx="26.5" ry="7.8" fill="${WATER_FILL}" stroke="${WATER_STROKE}" stroke-width="1.1" stroke-opacity="0.82"/>
    <ellipse cx="42" cy="121.5" rx="19.5" ry="5.2" fill="none" stroke="${WATER_STROKE}" stroke-width="0.85" stroke-dasharray="10 4 12 3"/>

    <!-- Broad curved areca sheath tilted gracefully as it rinses in clean water -->
    <g clip-path="url(#ar_s3_submerge)">
      <g transform="translate(41 114.5) rotate(-32) scale(0.96)">
        <path d="${sheathOuterPath(33, 38, 1.1)}" fill="url(#ar_s3_sh)" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
        <g clip-path="url(#ar_s3_rinseclip)">
          ${bezierGrain({ x0: -15, x1: 15, yTop: -19, yBot: 19, count: 10, amp: 1.4, bend: 2.0, vertical: true, seed: 347, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.42] })}
        </g>
        <path d="M-9 -9 Q-11 2 -6 14" fill="none" stroke="${CREAM_HI}" stroke-width="1.15" stroke-opacity="0.72" stroke-linecap="round"/>
      </g>
    </g>

    <!-- Front gentle overlapping ripple curves cleanly seating sheath inside water -->
    <path d="M18.5 121.3 Q30 118.4 42 121.6 Q53.5 124.2 66.5 120.7" fill="none" stroke="${WATER_STROKE}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M24 125.4 Q42 128.6 60 124.8" fill="none" stroke="${WATER_STROKE}" stroke-width="0.85" stroke-opacity="0.72" stroke-linecap="round"/>

    <!-- Crisp glistening water droplets -->
    <path d="M25 89.5 C22.5 93 22.5 95.7 25 95.7 C27.5 95.7 27.5 93 25 89.5 Z" fill="${WATER_FILL}" stroke="${WATER_STROKE}" stroke-width="1.05" stroke-linejoin="round"/>
    <path d="M37 82 C35 84.9 35 87.1 37 87.1 C39 87.1 39 84.9 37 82 Z" fill="${WATER_FILL}" stroke="${WATER_STROKE}" stroke-width="1.0" stroke-linejoin="round"/>
    <path d="M51 87.5 C49.2 90 49.2 92 51 92 C52.8 92 52.8 90 51 87.5 Z" fill="${WATER_FILL}" stroke="${WATER_STROKE}" stroke-width="0.95" stroke-linejoin="round"/>
    <circle cx="62" cy="95.5" r="1.5" fill="${WATER_FILL}" stroke="${WATER_STROKE}" stroke-width="0.85"/>
    <!-- Gentle wash motion line over rinse water -->
    <path d="M17.5 111 Q20.5 104 19.5 98" fill="none" stroke="${WATER_STROKE}" stroke-width="0.8" stroke-opacity="0.65" stroke-linecap="round"/>
  </g>
</svg>`;

// =============================================================================
// STAGE 04 — Heated Mould Press
// (Clean architectural hydraulic platen press: twin polished columns, solid top
//  beam, convex upper die, recessed curved lower cavity, warm brass/terracotta)
// =============================================================================
const s4 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
  <defs>
    ${haloDef('s4')}
    <linearGradient id="ar_s4_beam" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${BRASS}"/>
      <stop offset="48%" stop-color="${TERRA}"/>
      <stop offset="100%" stop-color="${INK}"/>
    </linearGradient>
    <linearGradient id="ar_s4_col" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${TERRA}"/>
      <stop offset="30%" stop-color="${CREAM_HI}"/>
      <stop offset="56%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="86%" stop-color="${BRASS}"/>
      <stop offset="100%" stop-color="${INK}"/>
    </linearGradient>
    <linearGradient id="ar_s4_die" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="52%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${TERRA}"/>
    </linearGradient>
    <linearGradient id="ar_s4_cavity" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${TERRA}"/>
      <stop offset="55%" stop-color="${BRASS}"/>
      <stop offset="100%" stop-color="${INK}"/>
    </linearGradient>
    <linearGradient id="ar_s4_plate" x1="12%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="42%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="78%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <clipPath id="ar_s4_plateclip">
      <path d="M55 88.5 Q56 86 60 86.2 L120 86.2 Q124 86 125 88.5 C121 97 109 101 90 101 C71 101 59 97 55 88.5 Z"/>
    </clipPath>
  </defs>

  ${halo('s4', 90, 74, 54)}
  ${groundLine(130, 26, 154, 404)}

  <!-- Subtle downward pressure chevron above the hydraulic ram -->
  <g fill="none" stroke="${TERRA}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
    <line x1="90" y1="14" x2="90" y2="23.5"/>
    <path d="M84.5 19 L90 24.5 L95.5 19"/>
  </g>

  <!-- Soft cast shadow under press plinth -->
  <ellipse cx="90" cy="130.5" rx="58" ry="3.5" fill="${INK}" fill-opacity="0.14"/>

  <!-- Twin vertical polished brass columns -->
  <rect x="43" y="42" width="7.2" height="75" fill="url(#ar_s4_col)" stroke="${INK}" stroke-width="1.6"/>
  <rect x="129.8" y="42" width="7.2" height="75" fill="url(#ar_s4_col)" stroke="${INK}" stroke-width="1.6"/>

  <!-- Hydraulic ram shaft & actuator collar projecting through top beam -->
  <rect x="81" y="27.5" width="18" height="7.5" rx="2.5" fill="url(#ar_s4_col)" stroke="${INK}" stroke-width="1.55"/>
  <rect x="85.5" y="44" width="9" height="17" fill="url(#ar_s4_col)" stroke="${INK}" stroke-width="1.5"/>

  <!-- Solid top crosshead beam -->
  <rect x="36" y="34" width="108" height="12.5" rx="3.2" fill="url(#ar_s4_beam)" stroke="${INK}" stroke-width="1.8"/>
  <line x1="40" y1="37" x2="140" y2="37" stroke="${GOLD_LIGHT}" stroke-width="0.95" stroke-opacity="0.65" stroke-linecap="round"/>
  <circle cx="46.6" cy="40.2" r="1.4" fill="${GOLD_LIGHT}"/>
  <circle cx="133.4" cy="40.2" r="1.4" fill="${GOLD_LIGHT}"/>

  <!-- Upper heated convex die platen -->
  <g>
    <rect x="61" y="60.5" width="58" height="8" rx="1.8" fill="url(#ar_s4_beam)" stroke="${INK}" stroke-width="1.6"/>
    <!-- Machined thermal groove -->
    <line x1="65" y1="64.5" x2="115" y2="64.5" stroke="${GOLD_LIGHT}" stroke-width="0.85" stroke-opacity="0.6"/>
    <!-- Convex rounded male die dome -->
    <path d="M62 68.5 L118 68.5 C115.5 79.5 105 83.2 90 83.2 C75 83.2 64.5 79.5 62 68.5 Z" fill="url(#ar_s4_die)" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <path d="M70 72 C76 78 88 80 103 77.5" fill="none" stroke="${CREAM_HI}" stroke-width="1.05" stroke-opacity="0.62" stroke-linecap="round"/>
  </g>

  <!-- Freshly heat-pressed curved areca palm-leaf plate resting smoothly above matching cavity -->
  <g>
    <path d="M55 88 Q56 85.5 60 85.7 L120 85.7 Q124 85.5 125 88 C121 96.8 109 101 90 101 C71 101 59 96.8 55 88 Z" fill="url(#ar_s4_plate)" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <g clip-path="url(#ar_s4_plateclip)">
      ${bezierGrain({ x0: 54, x1: 126, yTop: 88, yBot: 100, count: 9, amp: 1.1, bend: 3.2, seed: 419, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.44] })}
    </g>
    <path d="M58 87.8 L122 87.8" fill="none" stroke="${CREAM_HI}" stroke-width="1.05" stroke-opacity="0.72" stroke-linecap="round"/>
  </g>

  <!-- Lower recessed curved mould cavity resting flush on base plinth -->
  <g>
    <path d="M52 94.5 L57 94.5 C61.5 102.5 72.5 105.8 90 105.8 C107.5 105.8 118.5 102.5 123 94.5 L128 94.5 L128 115.5 L52 115.5 Z" fill="url(#ar_s4_die)" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <path d="M56 101.2 Q90 111.8 124 101.2" fill="none" stroke="${TERRA}" stroke-width="1.05" stroke-opacity="0.45" stroke-linecap="round"/>
    <!-- Subtle machined front vent slot -->
    <rect x="74" y="109.5" width="32" height="3" rx="1.2" fill="url(#ar_s4_cavity)" stroke="${INK}" stroke-width="0.9"/>
  </g>

  <!-- Solid base plinth resting cleanly on ground line -->
  <rect x="34" y="115.5" width="112" height="13.5" rx="3" fill="url(#ar_s4_beam)" stroke="${INK}" stroke-width="1.8"/>
  <line x1="38" y1="118.5" x2="142" y2="118.5" stroke="${GOLD_LIGHT}" stroke-width="0.95" stroke-opacity="0.58" stroke-linecap="round"/>
  <circle cx="46.6" cy="122.2" r="1.4" fill="${GOLD_LIGHT}"/>
  <circle cx="133.4" cy="122.2" r="1.4" fill="${GOLD_LIGHT}"/>

  <!-- Delicate heat-radiance S-curls rising gracefully on both sides of the mould -->
  <g fill="none" stroke-linecap="round">
    <path d="M29 102 C25 96 33 91 29 84 C27 80 28 76 30 73" stroke="${BRASS}" stroke-width="1.15" stroke-opacity="0.78"/>
    <path d="M35.5 104 C32.5 99 38.5 94 35.5 89 C34 86 35 83 36.5 80" stroke="${HONEY}" stroke-width="0.95" stroke-opacity="0.75"/>
    <path d="M151 102 C155 96 147 91 151 84 C153 80 152 76 150 73" stroke="${BRASS}" stroke-width="1.15" stroke-opacity="0.78"/>
    <path d="M144.5 104 C147.5 99 141.5 94 144.5 89 C146 86 145 83 143.5 80" stroke="${HONEY}" stroke-width="0.95" stroke-opacity="0.75"/>
  </g>
</svg>`;

// =============================================================================
// STAGE 05 — Counted & Packed
// =============================================================================
const s5 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
  <defs>
    ${haloDef('s5')}
    <linearGradient id="ar_s5_front" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${BOX_LT}"/>
      <stop offset="100%" stop-color="${BOX_MD}"/>
    </linearGradient>
    <linearGradient id="ar_s5_side" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${BOX_MD}"/>
      <stop offset="100%" stop-color="${BOX_DK}"/>
    </linearGradient>
    <linearGradient id="ar_s5_flap" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ebd5ae"/>
      <stop offset="100%" stop-color="${BOX_MD}"/>
    </linearGradient>
    <linearGradient id="ar_s5_inside" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7c5230"/>
      <stop offset="100%" stop-color="${INK}"/>
    </linearGradient>
    <linearGradient id="ar_s5_cup" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="38%" stop-color="${BOX_LT}"/>
      <stop offset="80%" stop-color="${BOX_MD}"/>
      <stop offset="100%" stop-color="${BOX_DK}"/>
    </linearGradient>
    <linearGradient id="ar_s5_plate" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="50%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <clipPath id="ar_s5_openclip">
      <polygon points="18,14 162,14 162,67 122,78 34,78 18,74"/>
    </clipPath>
    <clipPath id="ar_s5_topplate">
      <ellipse cx="77" cy="54" rx="18" ry="8.5" transform="rotate(-12 77 54)"/>
    </clipPath>
  </defs>

  ${halo('s5', 90, 74, 54)}
  ${groundLine(130, 22, 158, 505)}

  <!-- Ground shadow under box -->
  <polygon points="32,128 122,128 152,118 62,118" fill="${INK}" fill-opacity="0.14"/>

  <!-- Rear open angled kraft flap -->
  <polygon points="34,78 58,64 146,56 122,78" fill="url(#ar_s5_inside)"/>
  <polygon points="58,64 52,44 139,36 146,56" fill="url(#ar_s5_flap)" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
  <!-- Left open side flap tilted outward -->
  <polygon points="34,78 58,64 38,54 16,66" fill="${BOX_LT}" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
  <line x1="25" y1="67" x2="45" y2="57" stroke="${BOX_DK}" stroke-width="0.7" stroke-opacity="0.5"/>

  <!-- Items peeking neatly out of open top (clipped cleanly at box front rim) -->
  <g clip-path="url(#ar_s5_openclip)">
    <!-- Far-left tall pair of kraft ripple cups -->
    <g transform="translate(50 48)">
      <!-- Rear cup slightly higher -->
      <path d="M-8 -8 L8 -8 L6.2 28 L-6.2 28 Z" fill="url(#ar_s5_cup)" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-8" rx="8.3" ry="2.6" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.25"/>
      <!-- Ripple lines -->
      <path d="M-7.2 0 Q0 2 7.2 0 M-6.8 6 Q0 8 6.8 6 M-6.5 12 Q0 14 6.5 12" fill="none" stroke="${TERRA}" stroke-width="0.75" stroke-opacity="0.55"/>
    </g>
    <g transform="translate(57 56)">
      <path d="M-8 -8 L8 -8 L6.4 24 L-6.4 24 Z" fill="url(#ar_s5_cup)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-8" rx="8.4" ry="2.7" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.25"/>
      <path d="M-7.4 -1 Q0 1 7.4 -1 M-7 5 Q0 7 7 5 M-6.7 11 Q0 13 6.7 11 M-6.4 17 Q0 19 6.4 17" fill="none" stroke="${TERRA}" stroke-width="0.8" stroke-opacity="0.6"/>
    </g>

    <!-- Center-left crisp stack of grained warm-honey areca plates -->
    <g>
      <ellipse cx="79" cy="69" rx="18" ry="8.5" transform="rotate(-12 79 69)" fill="${BRASS}" stroke="${INK}" stroke-width="1.35"/>
      <ellipse cx="78.3" cy="64" rx="18" ry="8.5" transform="rotate(-12 78.3 64)" fill="${HONEY}" stroke="${INK}" stroke-width="1.35"/>
      <ellipse cx="77.6" cy="59" rx="18" ry="8.5" transform="rotate(-12 77.6 59)" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="1.35"/>
      <ellipse cx="77" cy="54" rx="18" ry="8.5" transform="rotate(-12 77 54)" fill="url(#ar_s5_plate)" stroke="${INK}" stroke-width="1.5"/>
      <g clip-path="url(#ar_s5_topplate)">
        ${bezierGrain({ x0: 58, x1: 96, yTop: 46, yBot: 62, count: 6, amp: 1.2, bend: -1.8, seed: 521, colors: [INK, TERRA, BRASS], strokeRange: [0.6, 0.85], opacityRange: [0.28, 0.48] })}
      </g>
    </g>

    <!-- Neatly folded cream 2-ply napkins -->
    <g transform="translate(106 60) rotate(8)">
      <path d="M-12 -2 L4 -14 L18 0 L2 12 Z" fill="${SAND_SOFT}" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M-12 2 L4 -10 L18 4 L2 16 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M-12 6 L4 -6 L18 8 L2 20 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
      <path d="M-5 1 L10 -1" fill="none" stroke="${GROUND}" stroke-width="0.7" stroke-opacity="0.7"/>
    </g>

    <!-- Sleek 140mm wooden spoon & fork peeking diagonally right -->
    <g transform="translate(115 58) rotate(28)">
      <!-- Spoon -->
      <rect x="-1.4" y="0" width="2.8" height="24" rx="1" fill="${HONEY}" stroke="${INK}" stroke-width="1.15"/>
      <ellipse cx="0" cy="-5.5" rx="4.2" ry="6.2" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="-1" cy="-6.2" rx="1.6" ry="3.2" fill="${CREAM_HI}" fill-opacity="0.75"/>
    </g>
    <g transform="translate(127 56) rotate(38)">
      <!-- Fork -->
      <path d="M-1.2 2 L1.2 2 L1.6 25 L-1.6 25 Z" fill="${HONEY}" stroke="${INK}" stroke-width="1.15"/>
      <path d="M-3.5 -2 C-3.5 1.5 -1.4 2.5 -1.2 3 L1.2 3 C1.4 2.5 3.5 1.5 3.5 -2 L3.5 -9.5 L2.1 -9.5 L2.1 -3 L0.8 -3 L0.8 -9.5 L-0.8 -9.5 L-0.8 -3 L-2.1 -3 L-2.1 -9.5 L-3.5 -9.5 Z" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    </g>
  </g>

  <!-- Box front kraft face -->
  <polygon points="34,78 122,78 122,128 34,128" fill="url(#ar_s5_front)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <line x1="36" y1="80" x2="120" y2="80" stroke="${CREAM_HI}" stroke-width="0.9" stroke-opacity="0.6"/>

  <!-- Box shaded right side face with subtle corrugated lines -->
  <polygon points="122,78 146,66 146,115 122,128" fill="url(#ar_s5_side)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <g stroke="${INK}" stroke-width="0.75" stroke-opacity="0.26" stroke-linecap="round">
    <line x1="125" y1="90" x2="143" y2="80"/>
    <line x1="125" y1="99" x2="143" y2="89"/>
    <line x1="125" y1="108" x2="143" y2="98"/>
    <line x1="125" y1="117" x2="143" y2="107"/>
  </g>

  <!-- Right open angled flap -->
  <polygon points="122,78 146,66 161,74 137,86" fill="${BOX_LT}" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
  <line x1="131" y1="80" x2="152" y2="70" stroke="${BOX_DK}" stroke-width="0.75" stroke-opacity="0.5"/>

  <!-- REAL Dine Dura D-leaf emblem printed neatly on left of front kraft face -->
  ${dineDuraMark(43, 87.5, 0.122)}

  <!-- Pine-green checklist tag on right of front kraft face (every piece counted!) -->
  <g transform="translate(80 86.5)">
    <rect x="0" y="0" width="34" height="32" rx="3.2" fill="${PINE}" stroke="${INK}" stroke-width="1.25"/>
    <rect x="2.2" y="2.2" width="29.6" height="27.6" rx="1.8" fill="none" stroke="${SAGE}" stroke-width="0.7"/>
    <!-- 4 crisp tiny cream checkmarks + horizontal count bars -->
    ${[7.6, 13.4, 19.2, 25.0].map((yy, idx) => `
      <path d="M6 ${yy} L7.6 ${yy + 1.8} L10.8 ${yy - 2}" fill="none" stroke="${CREAM_HI}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="14" y1="${yy + 0.1}" x2="${idx === 2 ? 25.5 : 28.5}" y2="${yy + 0.1}" stroke="${CREAM_HI}" stroke-width="1.2" stroke-opacity="0.85" stroke-linecap="round"/>
    `).join('')}
  </g>
</svg>`;

// =============================================================================
// STAGE 06 — Serve & Return
// =============================================================================
const s6 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
  <defs>
    ${haloDef('s6')}
    <linearGradient id="ar_s6_plate" x1="15%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="44%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="82%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <linearGradient id="ar_s6_well" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${SAND_SOFT}"/>
      <stop offset="55%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="100%" stop-color="${HONEY}"/>
    </linearGradient>
    <linearGradient id="ar_s6_bag" x1="10%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="${SAGE}"/>
      <stop offset="42%" stop-color="${PINE}"/>
      <stop offset="100%" stop-color="#0b2a20"/>
    </linearGradient>
    <clipPath id="ar_s6_plateclip">
      <ellipse cx="64" cy="108" rx="34" ry="12.5"/>
    </clipPath>
    <clipPath id="ar_s6_bowlclip">
      <ellipse cx="42" cy="97" rx="14.5" ry="5.2"/>
    </clipPath>
  </defs>

  ${halo('s6', 90, 74, 54)}
  ${groundLine(130, 20, 160, 606)}

  <!-- Soft woven pale-sand table mat edge -->
  <path d="M18 117 Q24 110 38 110 L98 110 Q111 110 115 117 L111 129 L22 129 Z" fill="${SAND_SOFT}" stroke="${GROUND}" stroke-width="0.95" stroke-dasharray="3 2.5"/>

  <!-- Delicate curved arrow arching from table setting toward pine-green bag -->
  <path d="M84 74 C98 52 120 49 134 61" fill="none" stroke="${PINE}" stroke-width="1.25" stroke-dasharray="3.5 3" stroke-linecap="round"/>
  <path d="M128.5 61.5 L135 62 L133.2 55.8" fill="none" stroke="${PINE}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Pine-green tidy collection waste bag on the right -->
  <g>
    <ellipse cx="140" cy="129.5" rx="19" ry="3.2" fill="${INK}" fill-opacity="0.14"/>
    <!-- Flared ruffled top collar above tie -->
    <path d="M133 76 L128.5 66.5 Q134 68.5 139.5 65.5 Q145 68.5 151.5 66.5 L147 76 Z" fill="${SAGE}" stroke="${PINE}" stroke-width="1.45" stroke-linejoin="round"/>
    <!-- Main organic gathered sack -->
    <path d="M132.5 76 C125 83 121 97 121.5 117 C121.8 125 126.5 129 140 129 C153.5 129 158.2 125 158.5 117 C159 97 155 83 147.5 76 Z" fill="url(#ar_s6_bag)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <!-- Drawstring knot tie -->
    <path d="M131 76.5 Q140 79.5 149 76.5" fill="none" stroke="${GOLD_LIGHT}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M140 78 Q137 83 135 87 M140 78 Q143 82 145 86" fill="none" stroke="${GOLD_LIGHT}" stroke-width="1.1" stroke-linecap="round"/>
    <!-- Vertical sack pleat folds -->
    <path d="M134 83 C130 96 129 110 130.5 123" fill="none" stroke="#6f8d5f" stroke-width="0.9" stroke-opacity="0.55" stroke-linecap="round"/>
    <path d="M146 83 C149 96 150 110 148.5 123" fill="none" stroke="#0b2a20" stroke-width="0.95" stroke-opacity="0.65" stroke-linecap="round"/>
    <!-- Subtle sack crease fold (keeps waste bag clearly non-leaf/honest) -->
    <path d="M140 84 C139.2 97 139.4 111 140 123" fill="none" stroke="${CREAM_HI}" stroke-width="0.9" stroke-opacity="0.24" stroke-linecap="round"/>
  </g>

  <!-- Grained round areca palm-leaf plate -->
  <g>
    <ellipse cx="64" cy="116.5" rx="33" ry="5.5" fill="${INK}" fill-opacity="0.14"/>
    <!-- Underside bevel wall -->
    <path d="M30 109 C32 117.5 46 123 64 123 C82 123 96 117.5 98 109 Z" fill="${BRASS}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- Upper rim surface -->
    <ellipse cx="64" cy="108" rx="34" ry="12.5" fill="url(#ar_s6_plate)" stroke="${INK}" stroke-width="1.75"/>
    <ellipse cx="64" cy="108.5" rx="25.5" ry="8.5" fill="url(#ar_s6_well)" stroke="${TERRA}" stroke-width="0.95" stroke-opacity="0.55"/>
    <g clip-path="url(#ar_s6_plateclip)">
      ${bezierGrain({ x0: 30, x1: 98, yTop: 98, yBot: 118, count: 10, amp: 1.5, bend: -2.0, seed: 617, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.6, 0.9], opacityRange: [0.22, 0.42] })}
    </g>
    <path d="M36 105 Q64 95 91 104" fill="none" stroke="${CREAM_HI}" stroke-width="1.0" stroke-opacity="0.65" stroke-linecap="round"/>
  </g>

  <!-- Festive marigold & jasmine floral accent nestled cleanly above-right of plate -->
  <g transform="translate(92 86.5) scale(1.12)">
    <!-- Soft tiny green leaf base -->
    <path d="M-2 3 Q-9 6 -10 1 Q-5 -2 -2 3 Z" fill="${SAGE}" stroke="${INK}" stroke-width="0.78"/>
    <path d="M3 4 Q9 8 10 2 Q5 -1 3 4 Z" fill="${SAGE}" stroke="${INK}" stroke-width="0.78"/>
    <!-- 8-petal marigold bloom -->
    ${Array.from({ length: 8 }, (_, i) => {
      const a = (i * 45 * Math.PI) / 180;
      const px = Math.cos(a) * 4.4;
      const py = Math.sin(a) * 4.4;
      return `<circle cx="${n(px)}" cy="${n(py)}" r="2.7" fill="${i % 2 === 0 ? HONEY : BRASS}" stroke="${INK}" stroke-width="0.72"/>`;
    }).join('')}
    <circle cx="0" cy="0" r="2.6" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="0.72"/>
    <!-- Tiny cream jasmine bud beside marigold -->
    <circle cx="8.6" cy="-3.4" r="2.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.82"/>
    <circle cx="8.6" cy="-3.4" r="0.85" fill="${HONEY}"/>
  </g>

  <!-- Small 4" grained areca bowl sitting cleanly beside/overlapping upper-left setting -->
  <g>
    <ellipse cx="42" cy="110.5" rx="11.5" ry="2.6" fill="${INK}" fill-opacity="0.16"/>
    <path d="M27.5 97.5 C28 106.5 32.5 111 42 111 C51.5 111 56 106.5 56.5 97.5 Z" fill="url(#ar_s6_plate)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="42" cy="97" rx="14.5" ry="5.2" fill="url(#ar_s6_well)" stroke="${INK}" stroke-width="1.5"/>
    <g clip-path="url(#ar_s6_bowlclip)">
      ${bezierGrain({ x0: 28, x1: 56, yTop: 93, yBot: 101, count: 6, amp: 1.0, bend: -1.4, seed: 629, colors: [INK, TERRA, BRASS], strokeRange: [0.55, 0.85], opacityRange: [0.28, 0.48] })}
    </g>
    <path d="M31 103 Q42 108.5 52 103" fill="none" stroke="${TERRA}" stroke-width="0.75" stroke-opacity="0.4" stroke-linecap="round"/>
  </g>

  <!-- Folded cream napkin holding a slender wooden spoon -->
  <g>
    <path d="M74 119 L98 112 L114 119.5 L89 127 Z" fill="${SAND_SOFT}" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>
    <path d="M74 116.5 L98 109.5 L114 117 L89 124.5 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <line x1="82" y1="118.5" x2="104" y2="112" stroke="${GROUND}" stroke-width="0.7" stroke-opacity="0.7"/>
    <!-- Wooden spoon resting gracefully diagonally -->
    <g transform="translate(94 115) rotate(68)">
      <path d="M-1.1 0 L1.1 0 L1.4 17 L-1.4 17 Z" fill="${HONEY}" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-4.5" rx="3.5" ry="5.2" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="1.15"/>
      <ellipse cx="-0.8" cy="-5.2" rx="1.2" ry="2.6" fill="${CREAM_HI}" fill-opacity="0.7"/>
    </g>
  </g>
</svg>`;

// =============================================================================
// SHOWSTOPPER CENTERPIECE HERO (viewBox="0 0 380 250")
// 12" Round Areca Palm-Leaf Plate + overlapping 4" Bowl + Raw Curled Sheath
// + Flanking Pinnate Palm Fronds over Concentric Pale-Sand Editorial Arcs
// =============================================================================
const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 250">
  <defs>
    ${haloDef('hero', '50%', '52%', '52%')}
    <linearGradient id="ar_hero_plate_rim" x1="12%" y1="6%" x2="88%" y2="94%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="28%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="64%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <linearGradient id="ar_hero_plate_well" x1="20%" y1="10%" x2="84%" y2="90%">
      <stop offset="0%" stop-color="#f6ebd7"/>
      <stop offset="38%" stop-color="#e9d2aa"/>
      <stop offset="72%" stop-color="#cfa066"/>
      <stop offset="100%" stop-color="#b2743f"/>
    </linearGradient>
    <linearGradient id="ar_hero_plate_side" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${BRASS}"/>
      <stop offset="36%" stop-color="${HONEY}"/>
      <stop offset="72%" stop-color="#a86535"/>
      <stop offset="100%" stop-color="#7e4422"/>
    </linearGradient>
    <linearGradient id="ar_hero_bowl_ext" x1="10%" y1="0%" x2="92%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="34%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="70%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="#a86839"/>
    </linearGradient>
    <linearGradient id="ar_hero_bowl_in" x1="10%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#a86839"/>
      <stop offset="46%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${CREAM_HI}"/>
    </linearGradient>
    <linearGradient id="ar_hero_sheath" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CREAM_HI}"/>
      <stop offset="42%" stop-color="${GOLD_LIGHT}"/>
      <stop offset="78%" stop-color="${HONEY}"/>
      <stop offset="100%" stop-color="${BRASS}"/>
    </linearGradient>
    <radialGradient id="ar_hero_shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${INK}" stop-opacity="0.22"/>
      <stop offset="65%" stop-color="${INK}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${INK}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ar_hero_well_ao" cx="44%" cy="38%" r="58%">
      <stop offset="0%" stop-color="${CREAM_HI}" stop-opacity="0.24"/>
      <stop offset="62%" stop-color="${TERRA}" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="${INK}" stop-opacity="0.16"/>
    </radialGradient>
    <clipPath id="ar_hero_sheathclip">
      <path d="M-22 -64 Q0 -58 20 -63 C38 -36 48 8 40 42 C32 66 8 76 -12 68 C-34 58 -46 28 -44 -8 C-42 -36 -34 -52 -22 -64 Z"/>
    </clipPath>
    <clipPath id="ar_hero_plateclip">
      <ellipse cx="216" cy="140" rx="112" ry="54"/>
    </clipPath>
    <clipPath id="ar_hero_wellclip">
      <ellipse cx="216" cy="142" rx="82" ry="37"/>
    </clipPath>
    <clipPath id="ar_hero_bowl_ext_clip">
      <path d="M74 162 C76 198 92 214 126 214 C160 214 176 198 178 162 Z"/>
    </clipPath>
    <clipPath id="ar_hero_bowl_in_clip">
      <ellipse cx="126" cy="161" rx="46.5" ry="15.8"/>
    </clipPath>
  </defs>

  <!-- Soft ambient paper glow halo -->
  <ellipse cx="190" cy="132" rx="168" ry="110" fill="url(#ar_hero_halo)"/>

  <!-- Delicate concentric pale-sand editorial arcs framing the centerpiece -->
  <g fill="none" stroke-linecap="round">
    <path d="M56 178 A150 112 0 0 1 324 178" stroke="${SAND_MID}" stroke-width="1.15" stroke-opacity="0.8"/>
    <path d="M78 192 A128 96 0 0 1 302 192" stroke="${GROUND}" stroke-width="0.85" stroke-opacity="0.55" stroke-dasharray="3 6"/>
    <ellipse cx="194" cy="146" rx="162" ry="82" stroke="${SAND_MID}" stroke-width="0.7" stroke-opacity="0.45"/>
  </g>

  <!-- Flanking pinnate areca palm fronds (back botanical rhythm, calm outer margins) -->
  <!-- Left sweeping lower frond -->
  ${pinnateFrond({ x: 108, y: 164, ctrlX: 54, ctrlY: 118, endX: 28, endY: 64, pairs: 13, maxLen: 26, leafWidth: 3.7, stemColor: INK, colorA: '#647953', colorB: TERRA, highlight: HONEY, stemWidth: 1.4, sideBias: 0.4, opacity: 0.88 })}
  <!-- Left secondary delicate olive-gold frond -->
  ${pinnateFrond({ x: 112, y: 170, ctrlX: 62, ctrlY: 158, endX: 30, endY: 128, pairs: 10, maxLen: 18, leafWidth: 2.9, stemColor: TERRA, colorA: SAGE, colorB: HONEY, highlight: GOLD_LIGHT, stemWidth: 1.1, sideBias: 0.8, opacity: 0.78 })}
  <!-- Right graceful tall arching frond -->
  ${pinnateFrond({ x: 264, y: 112, ctrlX: 300, ctrlY: 56, endX: 344, endY: 28, pairs: 12, maxLen: 22, leafWidth: 3.4, stemColor: INK, colorA: '#5f7750', colorB: BRASS, highlight: GOLD_LIGHT, stemWidth: 1.35, sideBias: 0.5, opacity: 0.86 })}
  <!-- Right delicate sweeping warm frond -->
  ${pinnateFrond({ x: 274, y: 124, ctrlX: 318, ctrlY: 98, endX: 350, endY: 102, pairs: 9, maxLen: 15.5, leafWidth: 2.5, stemColor: TERRA, colorA: BRASS, colorB: HONEY, highlight: GOLD_LIGHT, stemWidth: 1.05, sideBias: 0.8, opacity: 0.74 })}

  <!-- Gently curled raw dried palm sheath resting behind the plate (authentic sheath → plate story!) -->
  <g transform="translate(152 88) rotate(-23) scale(0.89)">
    <!-- Soft rear cast shadow -->
    <path d="M-22 -64 Q0 -58 20 -63 C38 -36 48 8 40 42 C32 66 8 76 -12 68 C-34 58 -46 28 -44 -8 C-42 -36 -34 -52 -22 -64 Z" transform="translate(5 7)" fill="${INK}" fill-opacity="0.09"/>
    <path d="M-22 -64 Q0 -58 20 -63 C38 -36 48 8 40 42 C32 66 8 76 -12 68 C-34 58 -46 28 -44 -8 C-42 -36 -34 -52 -22 -64 Z" fill="url(#ar_hero_sheath)" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
    <g clip-path="url(#ar_hero_sheathclip)">
      ${bezierGrain({ x0: -44, x1: 42, yTop: -66, yBot: 72, count: 24, amp: 2.6, bend: 6.2, vertical: true, seed: 709, colors: [INK, TERRA, BRASS, HONEY, CREAM_HI], strokeRange: [0.65, 1.2], opacityRange: [0.16, 0.36] })}
      <!-- Sunlit upper-left cupped sheen -->
      <path d="M-32 -48 C-41 -14 -36 22 -18 52" fill="none" stroke="${CREAM_HI}" stroke-width="3.2" stroke-opacity="0.68" stroke-linecap="round"/>
      <!-- Curled right rim interior shadow -->
      <path d="M22 -58 C44 -20 44 32 18 66 L50 68 L50 -68 Z" fill="${TERRA}" fill-opacity="0.18"/>
    </g>
    <!-- Delicate curved lip edge & central longitudinal fold ridge -->
    <path d="M-20 -61 Q0 -53 18 -60" fill="none" stroke="${TERRA}" stroke-width="0.9" stroke-opacity="0.48" stroke-linecap="round"/>
    <path d="M-4 -57 C4 -20 8 22 4 62" fill="none" stroke="${TERRA}" stroke-width="1.05" stroke-opacity="0.38" stroke-linecap="round"/>
  </g>

  <!-- Soft directional cast shadow under the hero 12" plate -->
  <ellipse cx="220" cy="172" rx="116" ry="38" fill="url(#ar_hero_shadow)"/>

  <!-- 12" ROUND ARECA PALM-LEAF PLATE (Hero Center-Right) -->
  <g>
    <!-- Thick sculpted outer rim side / underside wall -->
    <path d="M104 142 C108 182 156 205 216 205 C276 205 324 182 328 142 Z" fill="url(#ar_hero_plate_side)" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <!-- Highlight reflection along lower-left curve wall -->
    <path d="M118 164 C138 188 174 199 214 199" fill="none" stroke="${GOLD_LIGHT}" stroke-width="1.35" stroke-opacity="0.58" stroke-linecap="round"/>

    <!-- Top wide plate rim ellipse -->
    <ellipse cx="216" cy="140" rx="112" ry="54" fill="url(#ar_hero_plate_rim)" stroke="${INK}" stroke-width="1.95"/>

    <!-- Multi-layered organic palm-leaf grain striations across rim & flange -->
    <g clip-path="url(#ar_hero_plateclip)">
      <!-- Subtle broad natural pigment washes resembling pressed sheath variation -->
      <ellipse cx="166" cy="126" rx="74" ry="26" transform="rotate(-8 166 126)" fill="${CREAM_HI}" fill-opacity="0.36"/>
      <ellipse cx="256" cy="164" rx="68" ry="24" transform="rotate(-6 256 164)" fill="${TERRA}" fill-opacity="0.16"/>
      ${bezierGrain({ x0: 98, x1: 334, yTop: 84, yBot: 196, count: 34, amp: 3.4, bend: 6.5, seed: 733, colors: [INK, TERRA, BRASS, HONEY, CREAM_HI], strokeRange: [0.6, 1.35], opacityRange: [0.14, 0.34] })}
      <!-- Tiny organic sheath pith flecks -->
      <g fill="${INK}" fill-opacity="0.16">
        <ellipse cx="144" cy="134" rx="3.2" ry="0.8" transform="rotate(-4 144 134)"/>
        <ellipse cx="192" cy="108" rx="4.0" ry="0.9" transform="rotate(2 192 108)"/>
        <ellipse cx="268" cy="118" rx="3.5" ry="0.85" transform="rotate(-3 268 118)"/>
        <ellipse cx="294" cy="152" rx="4.2" ry="0.9" transform="rotate(5 294 152)"/>
        <ellipse cx="234" cy="176" rx="3.0" ry="0.75" transform="rotate(-2 234 176)"/>
      </g>
    </g>

    <!-- Recessed curved inner plate well -->
    <ellipse cx="216" cy="142.5" rx="82.5" ry="37.5" fill="url(#ar_hero_plate_well)" stroke="${TERRA}" stroke-width="1.2" stroke-opacity="0.48"/>
    <g clip-path="url(#ar_hero_wellclip)">
      <!-- Well grain deflects subtly upward/downward as proof of 3D heat pressing! -->
      ${bezierGrain({ x0: 126, x1: 306, yTop: 102, yBot: 184, count: 28, amp: 2.8, bend: -5.2, seed: 751, colors: [INK, TERRA, BRASS, HONEY, CREAM_HI], strokeRange: [0.6, 1.25], opacityRange: [0.15, 0.35] })}
      <!-- Inner well ambient rim lighting -->
      <ellipse cx="216" cy="142.5" rx="82.5" ry="37.5" fill="url(#ar_hero_well_ao)"/>
      <!-- Crisp recessed shadow arc along top inner lip -->
      <path d="M137 137 A80 35 0 0 1 295 137" fill="none" stroke="${INK}" stroke-width="1.9" stroke-opacity="0.16"/>
    </g>

    <!-- Fine bright rim specular highlight kissing upper-left edge -->
    <path d="M114 134 A106 50 0 0 1 284 103" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-opacity="0.76" stroke-linecap="round"/>
    <!-- Subtle inner lip highlight on lower right rim edge -->
    <path d="M148 164 A78 33 0 0 0 288 158" fill="none" stroke="${CREAM_HI}" stroke-width="1.15" stroke-opacity="0.58" stroke-linecap="round"/>
    <!-- Crisp outer plate outline on top for razor-clean print fidelity -->
    <ellipse cx="216" cy="140" rx="112" ry="54" fill="none" stroke="${INK}" stroke-width="1.8"/>
  </g>

  <!-- Soft cast shadow under the overlapping 4" bowl (casts naturally onto plate & ground!) -->
  <ellipse cx="134" cy="212" rx="48" ry="12.5" fill="url(#ar_hero_shadow)"/>

  <!-- 4" ARECA PALM-LEAF BOWL (Front-Left Foreground) -->
  <g>
    <!-- Rounded sculpted bowl exterior -->
    <path d="M74 162 C76 198 92 214 126 214 C160 214 176 198 178 162 Z" fill="url(#ar_hero_bowl_ext)" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <g clip-path="url(#ar_hero_bowl_ext_clip)">
      ${bezierGrain({ x0: 74, x1: 178, yTop: 162, yBot: 214, count: 14, amp: 2.2, bend: 14.5, seed: 773, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.65, 1.15], opacityRange: [0.16, 0.36] })}
      <!-- Ambient curved bounce shadow along lower right wall -->
      <path d="M142 162 C158 182 146 208 118 216 L184 216 L184 160 Z" fill="${INK}" fill-opacity="0.13"/>
      <!-- Sunlit highlight belly crescent left -->
      <path d="M84 172 C86 190 96 203 112 208" fill="none" stroke="${CREAM_HI}" stroke-width="2.6" stroke-opacity="0.64" stroke-linecap="round"/>
    </g>

    <!-- Flat tactile foot-ring edge -->
    <path d="M106 212.5 Q126 217 146 212.5" fill="none" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.55" stroke-linecap="round"/>

    <!-- Thick rounded bowl rim lip -->
    <ellipse cx="126" cy="161" rx="52" ry="18.2" fill="url(#ar_hero_plate_rim)" stroke="${INK}" stroke-width="1.85"/>
    <!-- Deep warm curved bowl interior well -->
    <ellipse cx="126" cy="161.2" rx="46.5" ry="15.8" fill="url(#ar_hero_bowl_in)" stroke="${TERRA}" stroke-width="1.05" stroke-opacity="0.65"/>
    <g clip-path="url(#ar_hero_bowl_in_clip)">
      ${bezierGrain({ x0: 78, x1: 174, yTop: 144, yBot: 178, count: 14, amp: 1.9, bend: -3.2, seed: 787, colors: [INK, TERRA, BRASS, CREAM_HI], strokeRange: [0.6, 1.05], opacityRange: [0.2, 0.42] })}
      <!-- Inner depth shadow curve near the far lip -->
      <path d="M81 160 A45 14 0 0 1 171 160" fill="none" stroke="${INK}" stroke-width="3.0" stroke-opacity="0.14"/>
    </g>
    <!-- Crisp rim highlight kiss -->
    <path d="M80 156 A49 16.5 0 0 1 162 150" fill="none" stroke="${CREAM_HI}" stroke-width="1.45" stroke-opacity="0.78" stroke-linecap="round"/>
    <ellipse cx="126" cy="161" rx="52" ry="18.2" fill="none" stroke="${INK}" stroke-width="1.75"/>
  </g>

  <!-- Airy floating botanical accents around outer perimeter for quiet movement -->
  <g stroke-linecap="round">
    <path d="M298 206 C306 202 315 204 319 210 C312 213 303 211 298 206 Z" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="0.9" opacity="0.88"/>
    <path d="M58 56 C62 49 69 47 75 50 C70 56 63 58 58 56 Z" fill="${HONEY}" stroke="${INK}" stroke-width="0.85" opacity="0.78"/>
    <circle cx="338" cy="184" r="2.1" fill="${HONEY}" opacity="0.7"/>
    <circle cx="46" cy="196" r="1.8" fill="${BRASS}" opacity="0.6"/>
    <circle cx="242" cy="36" r="2.0" fill="${GOLD_LIGHT}" stroke="${BRASS}" stroke-width="0.7" opacity="0.78"/>
    <path d="M312 198 Q326 196 334 190" fill="none" stroke="${GROUND}" stroke-width="0.85" stroke-dasharray="2 3.5"/>
  </g>
</svg>`;

// =============================================================================
// RETURN-TO-EARTH MEDALLION (viewBox="0 0 100 100")
// =============================================================================
const returnMedallion = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="ar_med_bg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${PAPER}"/>
      <stop offset="68%" stop-color="${SAND_SOFT}"/>
      <stop offset="100%" stop-color="${SAND_MID}"/>
    </linearGradient>
    <linearGradient id="ar_med_soil1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7c563a"/>
      <stop offset="100%" stop-color="#6b4b32"/>
    </linearGradient>
    <linearGradient id="ar_med_soil2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#5c3e28"/>
      <stop offset="100%" stop-color="#4f3522"/>
    </linearGradient>
    <clipPath id="ar_med_clip">
      <circle cx="50" cy="50" r="40"/>
    </clipPath>
  </defs>

  <!-- Double-ring editorial circular emblem -->
  <circle cx="50" cy="50" r="46" fill="url(#ar_med_bg)" stroke="${TERRA}" stroke-width="1.6"/>
  <circle cx="50" cy="50" r="41" fill="none" stroke="${BRASS}" stroke-width="0.95" stroke-dasharray="2.5 3.5"/>

  <g clip-path="url(#ar_med_clip)">
    <!-- Soft subtle golden sun aura behind sprout -->
    <circle cx="50" cy="40" r="24" fill="${SAND_MID}" fill-opacity="0.45"/>

    <!-- Layered earthy soil mound -->
    <path d="M6 68 Q28 54 50 56 Q72 54 94 68 L94 96 L6 96 Z" fill="url(#ar_med_soil1)" stroke="${INK}" stroke-width="1.2"/>
    <path d="M8 76 Q32 66 52 70 Q72 74 92 68 L94 96 L6 96 Z" fill="url(#ar_med_soil2)"/>
    <!-- Delicate earth pebbles & humus flecks -->
    <circle cx="28" cy="73" r="1.4" fill="${HONEY}" opacity="0.65"/>
    <circle cx="64" cy="76" r="1.6" fill="#3c2515" opacity="0.7"/>
    <circle cx="42" cy="80" r="1.2" fill="${GOLD_LIGHT}" opacity="0.5"/>
    <circle cx="74" cy="70" r="1.3" fill="${BRASS}" opacity="0.55"/>
    <circle cx="54" cy="64" r="1.1" fill="#3c2515" opacity="0.6"/>

    <!-- Tiny dried curled areca sheath piece nestled gently into the soil -->
    <g transform="translate(36 60) rotate(-18) scale(1.12)">
      <path d="M-11 2 C-6 -5 6 -5 12 1 C6 6 -5 6 -11 2 Z" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M-8 1 Q0 -2.5 8 1 M-7 3 Q0 0 7 2.5" fill="none" stroke="${TERRA}" stroke-width="0.65" stroke-opacity="0.68" stroke-linecap="round"/>
    </g>

    <!-- Graceful baby palm sprout fanning cleanly upward -->
    <!-- Center curved stem -->
    <path d="M51 60 C50.5 48 51.5 38 54 28" fill="none" stroke="${PINE}" stroke-width="1.8" stroke-linecap="round"/>
    <!-- Left fanning sage-olive blades -->
    <path d="M51.5 52 C42 46 33 43 26 45 C32 51 42 54 51.5 52 Z" fill="#6f8d5f" stroke="${PINE}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M52 44 C44 35 37 29 31 28 C34 36 42 42 52 44 Z" fill="${SAGE}" stroke="${PINE}" stroke-width="1.1" stroke-linejoin="round"/>
    <!-- Right fanning sage-olive & warm bronze blades -->
    <path d="M51.5 50 C61 45 69 43 76 46 C69 52 60 54 51.5 50 Z" fill="${SAGE}" stroke="${PINE}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M52.5 42 C60 33 67 28 73 28 C69 36 62 41 52.5 42 Z" fill="#7c9668" stroke="${PINE}" stroke-width="1.1" stroke-linejoin="round"/>
    <!-- Delicate warm bronze-gold emerging central spear shoot -->
    <path d="M53 38 C51 30 53 23 57 18 C59 25 57 32 53 38 Z" fill="${HONEY}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M54 34 Q55 27 56.5 21" fill="none" stroke="${CREAM_HI}" stroke-width="0.7" stroke-opacity="0.7" stroke-linecap="round"/>
  </g>
</svg>`;

// =============================================================================
// MINI PIECES (viewBox="0 0 72 52") — Bottom "What it becomes" strip
// =============================================================================
const plate = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 52">
  <defs>
    <clipPath id="ar_mp_plateclip">
      <ellipse cx="36" cy="25" rx="28" ry="12.5"/>
    </clipPath>
  </defs>
  <ellipse cx="36" cy="34.5" rx="24" ry="4" fill="${INK}" fill-opacity="0.1"/>
  <path d="M8.5 26 C11 33.5 22 38 36 38 C50 38 61 33.5 63.5 26 Z" fill="#e6c89c" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  <ellipse cx="36" cy="25" rx="28" ry="12.5" fill="#f2e2c6" stroke="${INK}" stroke-width="1.55"/>
  <ellipse cx="36" cy="25.5" rx="20.5" ry="8.4" fill="#ecd5ae" stroke="${TERRA}" stroke-width="0.85" stroke-opacity="0.48"/>
  <g clip-path="url(#ar_mp_plateclip)">
    ${bezierGrain({ x0: 8, x1: 64, yTop: 14, yBot: 36, count: 7, amp: 1.2, bend: -1.8, seed: 911, colors: [TERRA, BRASS, INK], strokeRange: [0.55, 0.8], opacityRange: [0.22, 0.42] })}
  </g>
  <path d="M12 22.5 A25 10.5 0 0 1 56 17" fill="none" stroke="${CREAM_HI}" stroke-width="1.0" stroke-opacity="0.72" stroke-linecap="round"/>
</svg>`;

const bowl = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 52">
  <defs>
    <clipPath id="ar_mp_bowlclip">
      <ellipse cx="36" cy="18" rx="21.5" ry="7.2"/>
    </clipPath>
    <clipPath id="ar_mp_bowlext">
      <path d="M12 18.5 C13.5 34 21 42 36 42 C51 42 58.5 34 60 18.5 Z"/>
    </clipPath>
  </defs>
  <ellipse cx="36" cy="42.5" rx="18" ry="3.2" fill="${INK}" fill-opacity="0.12"/>
  <path d="M12 18.5 C13.5 34 21 42 36 42 C51 42 58.5 34 60 18.5 Z" fill="#f2e2c6" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
  <g clip-path="url(#ar_mp_bowlext)">
    <path d="M44 18 C52 28 45 39 34 43 L62 43 L62 18 Z" fill="#dfb984" fill-opacity="0.55"/>
    ${bezierGrain({ x0: 14, x1: 58, yTop: 22, yBot: 39, count: 5, amp: 1.0, bend: 3.2, seed: 929, colors: [TERRA, BRASS], strokeRange: [0.55, 0.75], opacityRange: [0.24, 0.4] })}
  </g>
  <ellipse cx="36" cy="18" rx="24" ry="8.4" fill="#f2e2c6" stroke="${INK}" stroke-width="1.55"/>
  <ellipse cx="36" cy="18.2" rx="21.5" ry="7.2" fill="#e2c499" stroke="${TERRA}" stroke-width="0.8" stroke-opacity="0.48"/>
  <g clip-path="url(#ar_mp_bowlclip)">
    ${bezierGrain({ x0: 15, x1: 57, yTop: 12, yBot: 24, count: 5, amp: 0.9, bend: -1.4, seed: 937, colors: [TERRA, INK, BRASS], strokeRange: [0.5, 0.75], opacityRange: [0.24, 0.42] })}
  </g>
  <path d="M15 16 A22 7 0 0 1 54 14" fill="none" stroke="${CREAM_HI}" stroke-width="1.0" stroke-opacity="0.72" stroke-linecap="round"/>
</svg>`;

export const miniPieces = { plate, bowl };

// =============================================================================
// EDITORIAL KEY HIGHLIGHT ICONS (viewBox="0 0 32 32")
// Single-weight stroke-width="1.6", round caps/joins, #5a2b12 + subtle warm accent
// =============================================================================
const leaf = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <path d="M23.5 6.5 C16 6.5 9.5 11.5 8 20.5 C7.5 23.2 8.5 25 10.5 25.5 C18.5 25.5 24 19.5 24.5 10.5 C24.6 8.2 24.3 7 23.5 6.5 Z" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M6.5 27.5 C9.5 23.5 14.5 17 21.5 9.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M14 17.5 L13.5 12.5 M16.5 15 L21.5 15.5 M11.5 20.5 L17 21.5" fill="none" stroke="${BRASS}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M6 12 Q8 8 11 6.5" fill="none" stroke="${BRASS}" stroke-width="1.2" stroke-dasharray="2 2.2" stroke-linecap="round"/>
</svg>`;

const noTree = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="12.5" fill="${GOLD_LIGHT}" fill-opacity="0.48" stroke="${INK}" stroke-width="1.6"/>
  <!-- Minimalist palm tree centered inside -->
  <path d="M16.2 25 C15.6 20 15.8 16.5 16.4 13.5" fill="none" stroke="${INK}" stroke-width="1.65" stroke-linecap="round"/>
  <path d="M16.4 13.5 C13.5 11.2 10.5 11.5 9 13.8 M16.4 13.5 C19.2 11.2 22.2 11.5 23.6 13.8 M16.4 13.5 C13.8 9.8 11 9.2 9.8 10 M16.4 13.5 C19 9.8 21.8 9.2 23 10 M16.4 13.5 C16.2 9.5 16.6 8 17.8 7.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  <!-- Crisp editorial diagonal strike-free? Clean subtle diagonal slash with cream halo so "no trees cut" reads instantly -->
  <line x1="7.2" y1="7.2" x2="24.8" y2="24.8" stroke="${PAPER}" stroke-width="3.6" stroke-linecap="round"/>
  <line x1="7.2" y1="7.2" x2="24.8" y2="24.8" stroke="${TERRA}" stroke-width="1.75" stroke-linecap="round"/>
</svg>`;

const grain = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="12.5" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="1.6"/>
  <path d="M6 12 C11 8.5 21 15 26 11" fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round"/>
  <path d="M4.8 16 C10.5 12 21.5 19.5 27.2 15.5" fill="none" stroke="${BRASS}" stroke-width="1.45" stroke-linecap="round"/>
  <path d="M5.5 20.5 C11.5 17 20.5 24 26.5 20" fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round"/>
  <path d="M8.5 8.5 C13 6.5 19 10 23.2 8" fill="none" stroke="${BRASS}" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M9.5 24.5 C14 22.5 19 26 23 24" fill="none" stroke="${BRASS}" stroke-width="1.15" stroke-linecap="round"/>
</svg>`;

const festive = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <!-- Minimalist 8-petal marigold/lotus blossom above delicate prasad arc -->
  ${Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180;
    const x = 16 + Math.cos(a) * 6.2;
    const y = 13.5 + Math.sin(a) * 6.2;
    return `<circle cx="${n(x)}" cy="${n(y)}" r="3.4" fill="${i % 2 === 0 ? GOLD_LIGHT : HONEY}" stroke="${INK}" stroke-width="1.35"/>`;
  }).join('')}
  <circle cx="16" cy="13.5" r="3.1" fill="${BRASS}" stroke="${INK}" stroke-width="1.35"/>
  <path d="M7 24 Q16 28.5 25 24" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  <line x1="12" y1="27.2" x2="20" y2="27.2" stroke="${BRASS}" stroke-width="1.3" stroke-linecap="round"/>
</svg>`;

export const icons = { leaf, noTree, grain, festive };

export const stages = { s1, s2, s3, s4, s5, s6 };

export { hero, returnMedallion };
