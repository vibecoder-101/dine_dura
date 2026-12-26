// Auto-ported pure-SVG botanical artwork (keep defs IDs prefixed to avoid collisions).
// Bespoke editorial botanical SVG artwork for Dine Dura Bleached Catalog — Page 2: White Sugarcane Bagasse
// Harmonized with #fbf9f1 cream paper, #123f30 deep forest pine ink, and Instrument Serif / DM Sans typography.
// All <defs> IDs are strictly prefixed with `wb_` to prevent inline SVG collisions.

const INK = '#123f30';
const MID_GREEN = '#2a5a50';
const LEAF_GREEN = '#46665d';
const SAGE = '#6a8e82';
const LIGHT_SAGE = '#a3bfb4';
const WASH = '#e8efed';
const WASH_DEEP = '#d0ddd9';
const PULP = '#f8faf8';
const PULP_SHADE = '#e1e7e4';
const PAPER = '#fbf9f1';
const AMBER = '#c99848';
const AMBER_SOFT = '#ecd5a2';
const SLATE_LIGHT = '#e0e8e6';
const SLATE_MID = '#97aba6';
const SLATE_DARK = '#566f69';
const GROUND = '#aec0ba';
const KRAFT_LIGHT = '#e6cda1';
const KRAFT_MID = '#d2ab73';
const KRAFT_DARK = '#b48750';
const KRAFT_INK = '#5a2b12';
const SOIL_MID = '#6b4b32';
const SOIL_DEEP = '#4f3522';

const f = (n) => Number(n.toFixed(2));

// Shared calm organic halo behind every 180×150 vignette — melts invisibly onto #fbf9f1 paper
function stageHalo(id, cx = 90, cy = 74, rx = 56, ry = 52) {
  return `<defs>
      <radialGradient id="wb_${id}_halo" cx="50%" cy="48%" r="52%">
        <stop offset="0%" stop-color="#e4ecea" stop-opacity="0.95"/>
        <stop offset="68%" stop-color="#ebf1ef" stop-opacity="0.62"/>
        <stop offset="100%" stop-color="${PAPER}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#wb_${id}_halo)"/>
    <path d="M${cx - rx * 0.72} ${cy - ry * 0.1} C${cx - rx * 0.74} ${cy - ry * 0.68} ${cx - rx * 0.16} ${cy - ry * 0.86} ${cx + rx * 0.34} ${cy - ry * 0.68} C${cx + rx * 0.82} ${cy - ry * 0.5} ${cx + rx * 0.82} ${cy + ry * 0.24} ${cx + rx * 0.42} ${cy + ry * 0.6} C${cx + rx * 0.04} ${cy + ry * 0.88} ${cx - rx * 0.68} ${cy + ry * 0.56} ${cx - rx * 0.72} ${cy - ry * 0.1} Z" fill="${WASH}" fill-opacity="0.48"/>`;
}

// Whisper-thin editorial ground line with broken end dashes & subtle pebbles
function groundLine(x1 = 28, x2 = 152, y = 130, extra = '') {
  return `<g fill="none" stroke="${GROUND}" stroke-linecap="round">
    <line x1="${x1 + 8}" y1="${y}" x2="${x2 - 8}" y2="${y}" stroke-width="1.15"/>
    <line x1="${x1}" y1="${y}" x2="${x1 + 4}" y2="${y}" stroke-width="1.0"/>
    <line x1="${x2 - 4}" y1="${y}" x2="${x2}" y2="${y}" stroke-width="1.0"/>
    ${extra}
  </g>`;
}

// Smooth jointed botanical sugarcane stalk builder (grows upward from y=0 to y=-totalH in local coords)
function buildCaneStalk({ x, y, rot, segments, width, fillId, tiltCurve = 0, topCut = true }) {
  const hw = width / 2;
  let curY = 0;
  let segs = '';
  let highlights = '';
  let shades = '';
  let nodes = '';

  const totalH = segments.reduce((a, b) => a + b, 0);
  const cxAt = (yy) => tiltCurve * Math.sin(((-yy) / totalH) * Math.PI * 0.85);

  segments.forEach((h, i) => {
    const yBot = curY;
    const yTop = curY - h;
    const xBot = cxAt(yBot);
    const xTop = cxAt(yTop);
    const yMid = (yBot + yTop) / 2;
    const xMid = cxAt(yMid);
    const pinch = width * 0.08;
    const flare = i === segments.length - 1 ? -width * 0.04 : 0;

    segs += `<path d="M${f(xBot - hw)} ${f(yBot)} C${f(xMid - hw + pinch)} ${f(yBot - h * 0.32)} ${f(xMid - hw + pinch)} ${f(yTop + h * 0.32)} ${f(xTop - hw - flare)} ${f(yTop)} L${f(xTop + hw + flare)} ${f(yTop)} C${f(xMid + hw - pinch)} ${f(yTop + h * 0.32)} ${f(xMid + hw - pinch)} ${f(yBot - h * 0.32)} ${f(xBot + hw)} ${f(yBot)} Z" fill="url(#${fillId})" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>`;

    highlights += `<path d="M${f(xBot - hw * 0.56)} ${f(yBot - 2.4)} C${f(xMid - hw * 0.52 + pinch * 0.5)} ${f(yMid)} ${f(xTop - hw * 0.56)} ${f(yTop + 2.8)} ${f(xTop - hw * 0.5)} ${f(yTop + 2.4)}" fill="none" stroke="${PULP}" stroke-width="1.05" stroke-opacity="0.78" stroke-linecap="round"/>`;

    shades += `<path d="M${f(xBot + hw * 0.54)} ${f(yBot - 2.4)} C${f(xMid + hw * 0.56 - pinch * 0.5)} ${f(yMid)} ${f(xTop + hw * 0.52)} ${f(yTop + 2.6)} ${f(xTop + hw * 0.48)} ${f(yTop + 2.2)}" fill="none" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.24" stroke-linecap="round"/>`;

    if (i < segments.length - 1) {
      const nw = hw + 1.15;
      nodes += `<g>
        <path d="M${f(xTop - nw)} ${f(yTop + 0.6)} Q${f(xTop)} ${f(yTop + 3.2)} ${f(xTop + nw)} ${f(yTop + 0.6)} Q${f(xTop)} ${f(yTop - 2.0)} ${f(xTop - nw)} ${f(yTop + 0.6)} Z" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.2"/>
        <path d="M${f(xTop - nw + 1.0)} ${f(yTop + 0.1)} Q${f(xTop)} ${f(yTop + 2.1)} ${f(xTop + nw - 1.0)} ${f(yTop + 0.1)}" fill="none" stroke="${MID_GREEN}" stroke-width="0.95" stroke-linecap="round"/>
      </g>`;
    } else if (topCut) {
      nodes += `<ellipse cx="${f(xTop)}" cy="${f(yTop)}" rx="${f(hw + flare)}" ry="${f(width * 0.25)}" fill="${PULP}" stroke="${INK}" stroke-width="1.35"/>
      <ellipse cx="${f(xTop)}" cy="${f(yTop)}" rx="${f(hw * 0.56)}" ry="${f(width * 0.12)}" fill="${AMBER_SOFT}" fill-opacity="0.72"/>`;
    }

    curY = yTop;
  });

  return `<g transform="translate(${x} ${y}) rotate(${rot})">${segs}${highlights}${shades}${nodes}</g>`;
}

// Smooth tapered arching sword-leaf helper
function caneLeaf({ d, midrib, fill, highlight = '', strokeW = 1.45 }) {
  return `<g>
    <path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round"/>
    ${midrib ? `<path d="${midrib}" fill="none" stroke="${PULP}" stroke-width="0.92" stroke-opacity="0.62" stroke-linecap="round"/>` : ''}
    ${highlight ? `<path d="${highlight}" fill="none" stroke="${LIGHT_SAGE}" stroke-width="0.85" stroke-opacity="0.55" stroke-linecap="round"/>` : ''}
  </g>`;
}

// ---------------------------------------------------------------------------
// Isometric 3-compartment meal tray builder (physically accurate clipped wells)
// ---------------------------------------------------------------------------
function roundedRectPts(hw, hd, r, segs = 7) {
  const pts = [];
  const corners = [
    { cx: hw - r, cy: -hd + r, a0: -Math.PI / 2, a1: 0 },
    { cx: hw - r, cy: hd - r, a0: 0, a1: Math.PI / 2 },
    { cx: -hw + r, cy: hd - r, a0: Math.PI / 2, a1: Math.PI },
    { cx: -hw + r, cy: -hd + r, a0: Math.PI, a1: (3 * Math.PI) / 2 },
  ];
  for (const c of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = c.a0 + ((c.a1 - c.a0) * i) / segs;
      pts.push([c.cx + r * Math.cos(a), c.cy + r * Math.sin(a)]);
    }
  }
  return pts;
}

function roundedRectOffsetPts(x0, y0, x1, y1, r, segs = 6) {
  const pts = [];
  const corners = [
    { cx: x1 - r, cy: y0 + r, a0: -Math.PI / 2, a1: 0 },
    { cx: x1 - r, cy: y1 - r, a0: 0, a1: Math.PI / 2 },
    { cx: x0 + r, cy: y1 - r, a0: Math.PI / 2, a1: Math.PI },
    { cx: x0 + r, cy: y0 + r, a0: Math.PI, a1: (3 * Math.PI) / 2 },
  ];
  for (const c of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = c.a0 + ((c.a1 - c.a0) * i) / segs;
      pts.push([c.cx + r * Math.cos(a), c.cy + r * Math.sin(a)]);
    }
  }
  return pts;
}

function ptsToPath(pts, close = true) {
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${f(p[0])} ${f(p[1])}`).join(' ') + (close ? ' Z' : '');
}

function makeTrayIso({ cx, cy, ux = 0.89, uy = -0.22, vx = 0.37, vy = 0.44 }) {
  return (x, y, z = 0) => [cx + x * ux + y * vx, cy + x * uy + y * vy - z];
}

// Builds a sculpted ¾ moulded-fibre 3-compartment sugarcane tray.
// IMPORTANT: Each compartment floor is clipped strictly inside its top opening polygon
// so the recessed side walls shade cleanly with ZERO protrusion outside the rim!
function buildTray3Comp({
  cx, cy, hw = 59, hd = 42, r = 11, h = 13,
  lipInset = 6.5, draftBottom = 0.85, zFloor = 4.2,
  ux = 0.89, uy = -0.22, vx = 0.37, vy = 0.44,
  idPrefix = 'wb_tray', outerStroke = 1.8, innerStroke = 1.15,
  detailed = true,
}) {
  const P = makeTrayIso({ cx, cy, ux, uy, vx, vy });
  const proj = (pts, z, s = 1) => pts.map(([x, y]) => P(x * s, y * s, z));

  const outerRimPts = roundedRectPts(hw, hd, r, 7);
  const outerRim = proj(outerRimPts, h, 1);
  const outerBot = proj(outerRimPts, 0, draftBottom);
  const outerLipPts = proj(roundedRectPts(hw + 2.1, hd + 2.1, r + 1.6, 7), h, 1);
  const outerLipUnder = proj(roundedRectPts(hw + 2.1, hd + 2.1, r + 1.6, 7), h - 2.3, 1);

  const sweepFront = (topArr, botArr) => {
    const minIdx = topArr.reduce((bi, p, i, a) => (p[0] < a[bi][0] ? i : bi), 0);
    const maxIdx = topArr.reduce((bi, p, i, a) => (p[0] > a[bi][0] ? i : bi), 0);
    const sTop = [];
    const sBot = [];
    let idx = maxIdx;
    while (true) {
      sTop.push(topArr[idx]);
      sBot.push(botArr[idx]);
      if (idx === minIdx) break;
      idx = (idx + 1) % topArr.length;
    }
    return { sTop, sBot };
  };

  const { sTop: skirtTop, sBot: skirtBot } = sweepFront(outerRim, outerBot);
  const skirtPath = ptsToPath([...skirtTop, ...skirtBot.slice().reverse()], true);
  const midBottom = Math.floor(skirtTop.length * 0.56);
  const rightShadePath = ptsToPath(
    [...skirtTop.slice(0, midBottom + 1), ...skirtBot.slice(0, midBottom + 1).reverse()],
    true
  );

  const { sTop: lipTop, sBot: lipBot } = sweepFront(outerLipPts, outerLipUnder);
  const lipSidePath = ptsToPath([...lipTop, ...lipBot.slice().reverse()], true);

  // Inner compartments inside recessed well boundary
  const iw = hw - lipInset;
  const idd = hd - lipInset;
  const ir = Math.max(3.6, r - 3.6);
  const divX = iw * 0.16;
  const divHalf = detailed ? 2.9 : 1.3;
  const divY = 0;

  const scaleXY = detailed ? 0.90 : 0.88;
  const insetBox = (x0, y0, x1, y1, cr) => {
    const midX = (x0 + x1) / 2;
    const midY = (y0 + y1) / 2;
    const w2 = ((x1 - x0) / 2) * scaleXY;
    const h2 = ((y1 - y0) / 2) * scaleXY;
    return roundedRectOffsetPts(midX - w2, midY - h2, midX + w2, midY + h2, cr * scaleXY, 5);
  };

  const comps = [
    {
      id: 'm',
      top: roundedRectOffsetPts(-iw, -idd, divX - divHalf, idd, ir * 0.86, 6),
      bot: insetBox(-iw, -idd, divX - divHalf, idd, ir * 0.86),
    },
    {
      id: 'tr',
      top: roundedRectOffsetPts(divX + divHalf, -idd, iw, divY - divHalf, ir * 0.72, 5),
      bot: insetBox(divX + divHalf, -idd, iw, divY - divHalf, ir * 0.72),
    },
    {
      id: 'br',
      top: roundedRectOffsetPts(divX + divHalf, divY + divHalf, iw, idd, ir * 0.72, 5),
      bot: insetBox(divX + divHalf, divY + divHalf, iw, idd, ir * 0.72),
    },
  ];

  // Emit clipped defs + physically accurate recessed cavity geometry
  const clipDefs = comps.map((c) => {
    const tPath = ptsToPath(proj(c.top, h - 0.15, 1));
    return `<clipPath id="${idPrefix}_clip_${c.id}"><path d="${tPath}"/></clipPath>`;
  }).join('');

  const compSvg = comps.map((c) => {
    const tPath = ptsToPath(proj(c.top, h - 0.15, 1));
    const bPath = ptsToPath(proj(c.bot, zFloor, 1));
    return `<g>
      <path d="${tPath}" fill="url(#${idPrefix}_well)"/>
      <g clip-path="url(#${idPrefix}_clip_${c.id})">
        <path d="${bPath}" fill="url(#${idPrefix}_floor)" stroke="${INK}" stroke-width="${innerStroke * 0.62}" stroke-opacity="0.28" stroke-linejoin="round"/>
      </g>
      <path d="${tPath}" fill="none" stroke="${INK}" stroke-width="${innerStroke * 0.94}" stroke-opacity="0.72" stroke-linejoin="round"/>
      ${detailed ? `<path d="${tPath}" fill="none" stroke="${PAPER}" stroke-width="0.9" stroke-opacity="0.58" transform="translate(0 0.75)"/>` : ''}
    </g>`;
  }).join('');

  const innerRimOuter = proj(roundedRectPts(hw - 1.5, hd - 1.5, r - 0.7, 7), h + 0.1, 1);
  const flecks = detailed
    ? [
        [-hw + 14, -hd + 3.1], [-8, -hd + 2.7], [hw - 20, -hd + 3.3],
        [-hw + 3.9, 12], [hw - 3.7, -14], [-hw + 22, hd - 3.0], [28, hd - 3.1],
      ].map(([x, y], i) => {
        const [px, py] = P(x, y, h);
        return `<line x1="${f(px - 2.1)}" y1="${f(py + 0.4)}" x2="${f(px + 2.1)}" y2="${f(py - 0.3)}" stroke="${SLATE_MID}" stroke-width="0.7" stroke-opacity="${i % 2 === 0 ? 0.5 : 0.35}" stroke-linecap="round"/>`;
      }).join('')
    : '';

  return {
    clipDefs,
    markup: `<g>
      <!-- Exterior tapered tray wall skirt -->
      <path d="${skirtPath}" fill="url(#${idPrefix}_skirt)" stroke="${INK}" stroke-width="${outerStroke}" stroke-linejoin="round"/>
      <path d="${rightShadePath}" fill="${SLATE_MID}" fill-opacity="0.22"/>
      <!-- Subtle underside rolled rim lip overhang -->
      <path d="${lipSidePath}" fill="url(#${idPrefix}_lip)" stroke="${INK}" stroke-width="${outerStroke * 0.76}" stroke-linejoin="round"/>
      <!-- Top moulded flange surface -->
      <path d="${ptsToPath(outerLipPts)}" fill="url(#${idPrefix}_top)" stroke="${INK}" stroke-width="${outerStroke}" stroke-linejoin="round"/>
      ${detailed ? `<path d="${ptsToPath(innerRimOuter)}" fill="none" stroke="${PAPER}" stroke-width="1.15" stroke-opacity="0.82"/>` : ''}
      <!-- 3 sculpted recessed compartments (clipped strictly inside top opening!) -->
      ${compSvg}
      ${detailed ? `
      <path d="M${f(P(divX, -idd + 3, h)[0])} ${f(P(divX, -idd + 3, h)[1])} L${f(P(divX, idd - 3, h)[0])} ${f(P(divX, idd - 3, h)[1])}" fill="none" stroke="${PAPER}" stroke-width="1.5" stroke-opacity="0.75" stroke-linecap="round"/>
      <path d="M${f(P(divX + 3, divY, h)[0])} ${f(P(divX + 3, divY, h)[1])} L${f(P(iw - 3, divY, h)[0])} ${f(P(iw - 3, divY, h)[1])}" fill="none" stroke="${PAPER}" stroke-width="1.4" stroke-opacity="0.75" stroke-linecap="round"/>` : ''}
      ${flecks}
    </g>`,
  };
}

// Real Dine Dura D-leaf emblem paths (viewBox="0 0 242 250")
function dineDuraMark({ x, y, scale, green = INK, brown = KRAFT_INK }) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M213 44C168 3 104 7 59 47C-5 103 6 195 83 226C23 191 14 125 51 82C7 170 77 246 165 237C62 272-36 165 25 62C66-7 163-18 213 44Z" fill="${green}"/>
    <path d="M79 51H144V58C130 58 130 61 130 72V185Q130 197 137 201L134 206H82V201Q101 201 101 187V72Q101 57 79 58Z" fill="${green}"/>
    <path d="M144 51H156C255 51 266 210 148 210L157 202C227 191 229 58 153 58H144Z" fill="${brown}"/>
    <path d="M99 220Q125 231 140 205Q150 184 180 162Q150 181 139 200C132 171 160 146 198 143Q190 195 151 204Q131 238 99 220Z" fill="${green}"/>
  </g>`;
}

// ===========================================================================
// STAGE 01 — Harvest & Cane
// ===========================================================================
const s1 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" role="img" aria-label="Harvested sugarcane stalks and arched leaves">
  <defs>
    <radialGradient id="wb_s1_sun" cx="46%" cy="44%" r="54%">
      <stop offset="0%" stop-color="#f7e8be"/>
      <stop offset="72%" stop-color="${AMBER_SOFT}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${AMBER_SOFT}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wb_s1_stalk_main" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#b9d09b"/>
      <stop offset="35%" stop-color="#88aa6e"/>
      <stop offset="76%" stop-color="#4e794a"/>
      <stop offset="100%" stop-color="#2c5838"/>
    </linearGradient>
    <linearGradient id="wb_s1_stalk_side" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cde0b1"/>
      <stop offset="42%" stop-color="#92b377"/>
      <stop offset="100%" stop-color="#3f6a43"/>
    </linearGradient>
    <linearGradient id="wb_s1_soil" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7c5d42"/>
      <stop offset="100%" stop-color="#563c27"/>
    </linearGradient>
  </defs>

  ${stageHalo('s1', 90, 72, 56, 52)}

  <!-- Morning sun disc peeking softly upper-right -->
  <circle cx="122" cy="40" r="23" fill="url(#wb_s1_sun)"/>
  <circle cx="122" cy="40" r="15" fill="${AMBER_SOFT}" fill-opacity="0.62"/>
  <path d="M111 26 A17.5 17.5 0 0 1 138.5 45.5" fill="none" stroke="${AMBER}" stroke-width="0.95" stroke-opacity="0.48" stroke-linecap="round" stroke-dasharray="2.5 4"/>

  <!-- Back arching leaves (sprouting cleanly from stalks) -->
  ${caneLeaf({
    d: 'M89 72 C68 54 45 44 24 49 C42 50 64 58 87 77 Z',
    midrib: 'M86 73.5 C66 57.5 46 49 29 49.5',
    fill: LEAF_GREEN,
    strokeW: 1.4,
  })}
  ${caneLeaf({
    d: 'M93 52 C110 35 130 27 151 31 C134 34 114 42 94 58 Z',
    midrib: 'M94 55 C111 39 128 32 145 31.5',
    fill: MID_GREEN,
    strokeW: 1.4,
  })}
  ${caneLeaf({
    d: 'M75 90 C57 77 37 73 20 82 C38 80 57 83 75 95 Z',
    midrib: 'M74 92 C57 81 40 77.5 25 81.5',
    fill: SAGE,
    strokeW: 1.35,
  })}

  <!-- Three slightly leaning jointed sugarcane stalks -->
  ${buildCaneStalk({ x: 74, y: 121, rot: -7.5, segments: [22, 21, 20, 17], width: 8.8, fillId: 'wb_s1_stalk_side', tiltCurve: -2.2 })}
  ${buildCaneStalk({ x: 108, y: 121, rot: 10.5, segments: [20, 19, 18, 13], width: 8.2, fillId: 'wb_s1_stalk_side', tiltCurve: 2.0 })}
  ${buildCaneStalk({ x: 91, y: 122, rot: 1.8, segments: [24, 24, 23, 21, 12], width: 10.6, fillId: 'wb_s1_stalk_main', tiltCurve: -1.4 })}

  <!-- Front arching ribbed cane leaves emerging neatly at node collars -->
  ${caneLeaf({
    d: 'M90.5 55 C70 35 46 25 27 28 C46 33 67 44 89.5 62 Z',
    midrib: 'M89 58.5 C70 40 50 31 32 29.5',
    fill: SAGE,
    highlight: 'M79 48 C62 35 47 30 35 29',
    strokeW: 1.5,
  })}
  ${caneLeaf({
    d: 'M95 75 C116 61 139 56 159 64 C140 64 118 69 96 81.5 Z',
    midrib: 'M96 78 C117 65 137 61 153 63.5',
    fill: LIGHT_SAGE,
    highlight: 'M107 71.5 C124 63 139 60 148 61.5',
    strokeW: 1.45,
  })}
  ${caneLeaf({
    d: 'M111.5 93 C128 83 145 82 158 92 C142 89 126 90 111 99 Z',
    midrib: 'M112 95.5 C128 87.5 142 86.5 153 90.5',
    fill: LEAF_GREEN,
    strokeW: 1.38,
  })}

  <!-- Ground line & soft curved earth hillock -->
  ${groundLine(28, 152, 130, `<ellipse cx="44" cy="130" rx="2.6" ry="1.2" fill="${WASH_DEEP}" stroke-width="0.9"/><ellipse cx="137" cy="130" rx="2.2" ry="1.1" fill="${WASH_DEEP}" stroke-width="0.9"/>`)}

  <path d="M46 130 C52 117 68 112 90 112 C112 112 129 117 135 130 Z" fill="url(#wb_s1_soil)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M58 123 C72 118.5 106 118.5 121 123" fill="none" stroke="${PULP_SHADE}" stroke-width="0.95" stroke-opacity="0.32" stroke-linecap="round"/>
  <circle cx="67" cy="126.2" r="1.2" fill="${PULP_SHADE}" fill-opacity="0.45"/>
  <circle cx="115" cy="125.6" r="1.1" fill="${PULP_SHADE}" fill-opacity="0.42"/>
  <circle cx="96" cy="127" r="1.35" fill="${PULP_SHADE}" fill-opacity="0.35"/>
  <path d="M56 123 C54 119 52 117 49 116 M57 122 C57 118 57 115.5 58 114" fill="none" stroke="${INK}" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M126 124 C128 120 131 118 134 117" fill="none" stroke="${INK}" stroke-width="1.15" stroke-linecap="round"/>

  <circle cx="38" cy="60" r="1.5" fill="${LIGHT_SAGE}"/>
  <circle cx="144" cy="48" r="1.3" fill="${AMBER}" fill-opacity="0.68"/>
  <circle cx="61" cy="24" r="1.2" fill="${AMBER_SOFT}"/>
</svg>`;

// ===========================================================================
// STAGE 02 — Juice & Bagasse
// ===========================================================================
const s2 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" role="img" aria-label="Twin-roller cane crusher extracting juice and bagasse fibre">
  <defs>
    <radialGradient id="wb_s2_roller" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#f2f5ee"/>
      <stop offset="52%" stop-color="${SLATE_LIGHT}"/>
      <stop offset="100%" stop-color="${SLATE_MID}"/>
    </radialGradient>
    <linearGradient id="wb_s2_frame" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e5ece2"/>
      <stop offset="55%" stop-color="#ccd7c7"/>
      <stop offset="100%" stop-color="#96a994"/>
    </linearGradient>
    <linearGradient id="wb_s2_cane" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#bdd39f"/>
      <stop offset="48%" stop-color="#86a86c"/>
      <stop offset="100%" stop-color="#3c6740"/>
    </linearGradient>
    <linearGradient id="wb_s2_juice" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${AMBER_SOFT}"/>
      <stop offset="55%" stop-color="#ddb667"/>
      <stop offset="100%" stop-color="${AMBER}"/>
    </linearGradient>
  </defs>

  ${stageHalo('s2', 90, 74, 57, 52)}

  <!-- Ground line -->
  ${groundLine(26, 154, 130, `<ellipse cx="132" cy="130" rx="2.4" ry="1.1" fill="${WASH_DEEP}" stroke-width="0.85"/>`)}

  <!-- Sleek rear architectural housing & stanchion legs (BEHIND rollers & stalk for clear nip sightline!) -->
  <path d="M62 31 L98 31 C102.5 31 106 34.5 106 39 L106 125 L54 125 L54 39 C54 34.5 57.5 31 62 31 Z" fill="url(#wb_s2_frame)" fill-opacity="0.62" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
  <!-- Corner housing bolts -->
  <circle cx="59" cy="36.5" r="1.15" fill="${INK}" fill-opacity="0.72"/>
  <circle cx="101" cy="36.5" r="1.15" fill="${INK}" fill-opacity="0.72"/>
  <circle cx="59" cy="96" r="1.15" fill="${INK}" fill-opacity="0.72"/>
  <circle cx="101" cy="96" r="1.15" fill="${INK}" fill-opacity="0.72"/>

  <!-- Wide solid base plinth split softly behind glass -->
  <rect x="49" y="125" width="62" height="5" rx="2" fill="url(#wb_s2_frame)" stroke="${INK}" stroke-width="1.45"/>

  <!-- Angled stainless/sage juice drip tray & spout directly below lower roller -->
  <path d="M60 93 L100 93 L93 99.5 L67 99.5 Z" fill="url(#wb_s2_frame)" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
  <path d="M76.5 99.5 L83.5 99.5 L81.8 103 L78.2 103 Z" fill="${SLATE_MID}" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>

  <!-- Horizontal jointed sugarcane stalk gliding cleanly RIGHT INTO the nip -->
  <g>
    <path d="M18 57.5 L76 57.5 L76 66.5 L18 66.5 Z" fill="url(#wb_s2_cane)" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
    <line x1="20" y1="59.8" x2="73" y2="59.8" stroke="${PULP}" stroke-width="1.0" stroke-opacity="0.78" stroke-linecap="round"/>
    <line x1="20" y1="64.5" x2="73" y2="64.5" stroke="${INK}" stroke-width="0.85" stroke-opacity="0.22" stroke-linecap="round"/>
    <ellipse cx="18" cy="62" rx="2.5" ry="4.5" fill="${PULP}" stroke="${INK}" stroke-width="1.35"/>
    <ellipse cx="34.5" cy="62" rx="2.1" ry="5.5" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="52.5" cy="62" rx="2.1" ry="5.5" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.2"/>
  </g>

  <!-- Loose silky cream-and-sage bagasse fibre strands fanning softly in graceful S-curves -->
  <g fill="none" stroke-linecap="round">
    <path d="M88 59 C104 54 120 42 136 41 C143 40.5 148 43 151 45" stroke="${INK}" stroke-width="3.0"/>
    <path d="M88 59 C104 54 120 42 136 41 C143 40.5 148 43 151 45" stroke="${PULP}" stroke-width="1.65"/>

    <path d="M89 61.5 C107 59 124 51 142 52.5 C148 53 153 55 157 57.5" stroke="${INK}" stroke-width="3.2"/>
    <path d="M89 61.5 C107 59 124 51 142 52.5 C148 53 153 55 157 57.5" stroke="${LIGHT_SAGE}" stroke-width="1.75"/>

    <path d="M89 63.5 C109 64 126 61 143 66 C149 67.5 153 70 156 72" stroke="${INK}" stroke-width="3.0"/>
    <path d="M89 63.5 C109 64 126 61 143 66 C149 67.5 153 70 156 72" stroke="${PULP_SHADE}" stroke-width="1.65"/>

    <path d="M88 65 C104 71 119 72 135 80 C140 82.5 144 85 147 88" stroke="${INK}" stroke-width="2.75"/>
    <path d="M88 65 C104 71 119 72 135 80 C140 82.5 144 85 147 88" stroke="${PULP}" stroke-width="1.45"/>

    <!-- Silky loose secondary wisps -->
    <path d="M113 49 C125 44 137 46 146 49" stroke="${SAGE}" stroke-width="0.95"/>
    <path d="M116 61 C130 57 143 60 155 64.5" stroke="${LEAF_GREEN}" stroke-width="0.95"/>
    <path d="M108 71 C122 76 133 75 142 79" stroke="${SAGE}" stroke-width="0.95"/>
    <path d="M142 38 C146 35.5 151 36 153.5 38" stroke="${AMBER}" stroke-width="0.9" stroke-opacity="0.72"/>
  </g>

  <!-- Sparkling amber-gold juice drops streaming into glass tumbler -->
  <path d="M80 104.5 C81.6 107 82.2 108.5 80 109.1 C77.8 108.5 78.4 107 80 104.5 Z" fill="url(#wb_s2_juice)" stroke="${INK}" stroke-width="1.0" stroke-linejoin="round"/>
  <circle cx="80" cy="111.8" r="1.45" fill="${AMBER_SOFT}" stroke="${INK}" stroke-width="0.85"/>
  <circle cx="75" cy="106.5" r="1.05" fill="${AMBER}"/>
  <circle cx="85" cy="107.6" r="1.0" fill="${LIGHT_SAGE}" stroke="${INK}" stroke-width="0.6"/>

  <!-- Crisp clear glass tumbler resting neatly on top of the plinth shelf (y=125) -->
  <g>
    <path d="M69 109 L91 109 L88.6 125.2 C88.4 126.1 87.7 126.6 86.8 126.6 L73.2 126.6 C72.3 126.6 71.6 126.1 71.4 125.2 Z" fill="${PAPER}" fill-opacity="0.88" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
    <path d="M70.6 115.6 L89.4 115.6 L87.8 124.4 L72.2 124.4 Z" fill="url(#wb_s2_juice)"/>
    <ellipse cx="80" cy="115.6" rx="9.4" ry="2.1" fill="#f3dfb4" stroke="${AMBER}" stroke-width="0.85"/>
    <ellipse cx="80" cy="115.6" rx="4.0" ry="0.9" fill="none" stroke="${PAPER}" stroke-width="0.85"/>
    <ellipse cx="80" cy="109" rx="11" ry="2.2" fill="${PAPER}" fill-opacity="0.48" stroke="${INK}" stroke-width="1.4"/>
    <line x1="72.4" y1="124.2" x2="87.6" y2="124.2" stroke="${SLATE_DARK}" stroke-width="0.85" stroke-opacity="0.4"/>
    <line x1="73.2" y1="112" x2="74.4" y2="122" stroke="${PAPER}" stroke-width="1.35" stroke-opacity="0.88" stroke-linecap="round"/>
  </g>

  <!-- Twin precision counter-rotating steel-sage rollers (clear sightline to nip!) -->
  <g>
    <circle cx="80" cy="46.5" r="14.6" fill="url(#wb_s2_roller)" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="80" cy="46.5" r="10.8" fill="none" stroke="${SLATE_DARK}" stroke-width="0.95" stroke-dasharray="3.2 2.8"/>
    <circle cx="80" cy="46.5" r="4.6" fill="${SLATE_MID}" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="80" cy="46.5" r="1.4" fill="${PAPER}"/>
    <path d="M74 39.8 A8.8 8.8 0 0 1 86 39.8" fill="none" stroke="${PAPER}" stroke-width="1.15" stroke-opacity="0.8" stroke-linecap="round"/>
    <!-- Clean clockwise rotation arc cleanly ABOVE housing -->
    <path d="M67 24.5 A21 21 0 0 1 92.5 24.5" fill="none" stroke="${MID_GREEN}" stroke-width="1.25" stroke-linecap="round"/>
    <path d="M90 21.5 L94 24.8 L89.5 26.2" fill="none" stroke="${MID_GREEN}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <g>
    <circle cx="80" cy="77.5" r="14.6" fill="url(#wb_s2_roller)" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="80" cy="77.5" r="10.8" fill="none" stroke="${SLATE_DARK}" stroke-width="0.95" stroke-dasharray="3.2 2.8"/>
    <circle cx="80" cy="77.5" r="4.6" fill="${SLATE_MID}" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="80" cy="77.5" r="1.4" fill="${PAPER}"/>
    <path d="M74 70.8 A8.8 8.8 0 0 1 86 70.8" fill="none" stroke="${PAPER}" stroke-width="1.15" stroke-opacity="0.72" stroke-linecap="round"/>
    <!-- Clean counter-clockwise rotation arc along lower-left curve -->
    <path d="M51 74 A22 22 0 0 0 58 89.5" fill="none" stroke="${MID_GREEN}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M49.2 77.2 L51.1 72.6 L54 76.5" fill="none" stroke="${MID_GREEN}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

// ===========================================================================
// STAGE 03 — Blend into Pulp
// ===========================================================================
const s3 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" role="img" aria-label="Curved hydro-pulping vat washing and whitening sugarcane fibres into bright pulp">
  <defs>
    <clipPath id="wb_s3_vat_clip">
      <ellipse cx="90" cy="60" rx="41" ry="12.6"/>
    </clipPath>
    <linearGradient id="wb_s3_vessel" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#edf3f2"/>
      <stop offset="28%" stop-color="#dee7e5"/>
      <stop offset="68%" stop-color="#b5c8c2"/>
      <stop offset="100%" stop-color="#89a19a"/>
    </linearGradient>
    <radialGradient id="wb_s3_pulp" cx="44%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="56%" stop-color="${PULP}"/>
      <stop offset="100%" stop-color="#d6e5e1"/>
    </radialGradient>
    <linearGradient id="wb_s3_paddle" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f2ecdc"/>
      <stop offset="55%" stop-color="#dfd4b7"/>
      <stop offset="100%" stop-color="#bfb18e"/>
    </linearGradient>
  </defs>

  ${stageHalo('s3', 90, 74, 57, 52)}

  <!-- Loose dry fibres drifting gracefully down-right from upper-left with gentle S-curves -->
  <g fill="none" stroke-linecap="round">
    <path d="M22 28 C33 25 40 34 51 40 C55 42 58 45 60 49" stroke="${INK}" stroke-width="2.55"/>
    <path d="M22 28 C33 25 40 34 51 40 C55 42 58 45 60 49" stroke="${PULP}" stroke-width="1.3"/>
    <path d="M36 18 C43 22 46 31 56 36 C60 38 63 42 64.5 46" stroke="${INK}" stroke-width="2.35"/>
    <path d="M36 18 C43 22 46 31 56 36 C60 38 63 42 64.5 46" stroke="${LIGHT_SAGE}" stroke-width="1.2"/>
    <path d="M20 42 C31 39 40 43 49 49" stroke="${SAGE}" stroke-width="1.15"/>
    <circle cx="52" cy="22" r="1.25" fill="${LIGHT_SAGE}"/>
    <circle cx="29" cy="49" r="1.15" fill="${PULP_SHADE}" stroke="${SAGE}" stroke-width="0.6"/>
  </g>

  <!-- Subtle clean-rinse droplets & clarity star evoking pulp washing and whitening -->
  <g fill="#e4f0ef" stroke="#5b8684" stroke-width="1.05" stroke-linejoin="round">
    <path d="M123 30 C123 30 126.2 34.4 126.2 36.8 A3.2 3.2 0 1 1 119.8 36.8 C119.8 34.4 123 30 123 30 Z"/>
    <path d="M136 42 C136 42 138.6 45.6 138.6 47.4 A2.6 2.6 0 1 1 133.4 47.4 C133.4 45.6 136 42 136 42 Z"/>
    <circle cx="115" cy="45" r="1.4" fill="#ffffff" stroke="#5b8684" stroke-width="0.9"/>
  </g>
  <g fill="#ffffff" stroke="#46665d" stroke-width="0.9" stroke-linejoin="round">
    <path d="M142 25 L143.1 28.1 L146.2 29.2 L143.1 30.3 L142 33.4 L140.9 30.3 L137.8 29.2 L140.9 28.1 Z"/>
  </g>
  <!-- Two delicate rising steam wisps breathing cleanly in open upper-right space -->
  <g fill="none" stroke="${SLATE_MID}" stroke-width="1.25" stroke-linecap="round">
    <path d="M84 42 C80.5 36.5 87 32 83 25.5"/>
    <path d="M93.5 41 C90.5 36 96.5 32.5 93.2 27.5" stroke-opacity="0.78"/>
  </g>

  <!-- Ground line -->
  ${groundLine(30, 150, 130, `<ellipse cx="42" cy="130" rx="2.4" ry="1.1" fill="${WASH_DEEP}" stroke-width="0.85"/><ellipse cx="139" cy="130" rx="2" ry="1" fill="${WASH_DEEP}" stroke-width="0.85"/>`)}

  <ellipse cx="90" cy="129.5" rx="34" ry="3.8" fill="${WASH_DEEP}" fill-opacity="0.75"/>

  <!-- Refined curved hydro-pulping vat body -->
  <path d="M44 60 C44 92 52 117 61 127 C66 130.5 114 130.5 119 127 C128 117 136 92 136 60 Z" fill="url(#wb_s3_vessel)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

  <g fill="none" stroke="${SLATE_DARK}" stroke-width="0.95" stroke-opacity="0.34" stroke-linecap="round">
    <path d="M58 73 C58 97 63 116 69 127.5"/>
    <path d="M74 75 C74 99 76 118 79.5 128.5"/>
    <path d="M90 75.5 L90 128.8"/>
    <path d="M106 75 C106 99 104 118 100.5 128.5"/>
    <path d="M122 73 C122 97 117 116 111 127.5"/>
  </g>

  <path d="M52 76 C52 94 56 110 62 120" fill="none" stroke="${PAPER}" stroke-width="2.2" stroke-opacity="0.58" stroke-linecap="round"/>

  <!-- Architectural pine-sage hoop bands -->
  <path d="M45.5 77 C68 84 112 84 134.5 77" fill="none" stroke="${INK}" stroke-width="4.4"/>
  <path d="M45.5 77 C68 84 112 84 134.5 77" fill="none" stroke="${SLATE_DARK}" stroke-width="1.8"/>
  <path d="M53.5 111.5 C72 117.5 108 117.5 126.5 111.5" fill="none" stroke="${INK}" stroke-width="3.8"/>
  <path d="M53.5 111.5 C72 117.5 108 117.5 126.5 111.5" fill="none" stroke="${MID_GREEN}" stroke-width="1.5"/>

  <!-- Wide ¾ elliptical rim collar -->
  <ellipse cx="90" cy="60" rx="46" ry="15.8" fill="${SLATE_LIGHT}" stroke="${INK}" stroke-width="1.8"/>
  <ellipse cx="90" cy="60" rx="41" ry="12.6" fill="url(#wb_s3_pulp)" stroke="${INK}" stroke-width="1.25"/>

  <!-- Clipped swirling creamy-ivory & sage fibrous pulp ribbons -->
  <g clip-path="url(#wb_s3_vat_clip)">
    <path d="M51 61 C65 53 79 52 94 58 C106 63 120 64 132 58" fill="none" stroke="${PULP_SHADE}" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M55 65 C71 57.5 88 56 103 62 C114 66 124 65 132 62" fill="none" stroke="${WASH_DEEP}" stroke-width="2.9" stroke-linecap="round"/>
    <path d="M61 55 C74 50 91 50 102 55 C112 59 122 58 128 55" fill="none" stroke="${PAPER}" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M63 63 C77 56.5 96 57.5 108 65" fill="none" stroke="${SAGE}" stroke-width="1.35" stroke-opacity="0.82" stroke-linecap="round"/>
    <path d="M74 56 C85 51.5 98 52.5 105 57.5" fill="none" stroke="${LEAF_GREEN}" stroke-width="1.2" stroke-opacity="0.68" stroke-linecap="round"/>
    <!-- Suspended tiny organic fibre flecks -->
    <line x1="60" y1="60.5" x2="65" y2="59.2" stroke="${SAGE}" stroke-width="1.05" stroke-linecap="round"/>
    <line x1="112" y1="59" x2="116.5" y2="60.5" stroke="${AMBER}" stroke-width="0.95" stroke-opacity="0.65" stroke-linecap="round"/>
    <line x1="80" y1="66.5" x2="85" y2="67.2" stroke="${MID_GREEN}" stroke-width="0.95" stroke-linecap="round"/>
    <circle cx="71" cy="57" r="1.05" fill="${LIGHT_SAGE}"/>
    <circle cx="109" cy="64" r="1.0" fill="${SAGE}"/>
    <circle cx="88" cy="53.5" r="0.9" fill="${PULP_SHADE}" stroke="${SAGE}" stroke-width="0.5"/>
    <ellipse cx="97" cy="61.5" rx="7.6" ry="2.7" fill="${PAPER}" stroke="${SAGE}" stroke-width="1.0"/>
  </g>

  <!-- Angled natural pine stirring paddle dipping cleanly inside right-center pulp -->
  <g>
    <path d="M95.5 61 L127 21.5 C128.6 19.5 131.5 19.3 133.1 20.6 C134.7 21.9 134.7 24.8 133.1 26.7 L101.2 62.6 Z" fill="url(#wb_s3_paddle)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <line x1="101" y1="57" x2="128.5" y2="23.5" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.24" stroke-linecap="round"/>
    <circle cx="128.9" cy="24.7" r="1.3" fill="${PAPER}" stroke="${INK}" stroke-width="0.85"/>
    <path d="M93.5 61.2 Q97.5 64 103 61.8" fill="none" stroke="${PAPER}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M93.5 61.2 Q97.5 64 103 61.8" fill="none" stroke="${SAGE}" stroke-width="0.95" stroke-linecap="round"/>
  </g>
</svg>`;

// ===========================================================================
// STAGE 04 — Mould with Heat
// ===========================================================================
const s4 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" role="img" aria-label="Hydraulic heated-die press forming an ivory sugarcane plate">
  <defs>
    <linearGradient id="wb_s4_steel" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#edf2e9"/>
      <stop offset="52%" stop-color="${SLATE_LIGHT}"/>
      <stop offset="100%" stop-color="${SLATE_MID}"/>
    </linearGradient>
    <linearGradient id="wb_s4_col" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#b4c3b0"/>
      <stop offset="32%" stop-color="${PAPER}"/>
      <stop offset="68%" stop-color="${SLATE_LIGHT}"/>
      <stop offset="100%" stop-color="${SLATE_DARK}"/>
    </linearGradient>
    <linearGradient id="wb_s4_plate" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="58%" stop-color="${PULP}"/>
      <stop offset="100%" stop-color="#d7dfcc"/>
    </linearGradient>
    <linearGradient id="wb_s4_die" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#eef3ea"/>
      <stop offset="50%" stop-color="#cdd8c7"/>
      <stop offset="100%" stop-color="#8b9f88"/>
    </linearGradient>
  </defs>

  ${stageHalo('s4', 90, 74, 57, 52)}

  <!-- Subtle downward pressure motion chevron cleanly above the hydraulic ram -->
  <g fill="none" stroke="${MID_GREEN}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M84.5 14.2 L90 19.2 L95.5 14.2"/>
    <path d="M86 19.8 L90 23.4 L94 19.8" stroke-opacity="0.65"/>
  </g>

  <!-- Ground line -->
  ${groundLine(26, 154, 130)}

  <!-- Twin polished vertical guide columns -->
  <rect x="36" y="34" width="7.2" height="86" rx="1" fill="url(#wb_s4_col)" stroke="${INK}" stroke-width="1.55"/>
  <rect x="136.8" y="34" width="7.2" height="86" rx="1" fill="url(#wb_s4_col)" stroke="${INK}" stroke-width="1.55"/>

  <!-- Architectural top hydraulic beam & actuator boss -->
  <rect x="78" y="26" width="24" height="6" rx="2" fill="url(#wb_s4_steel)" stroke="${INK}" stroke-width="1.5"/>
  <rect x="28" y="31" width="124" height="12" rx="3" fill="url(#wb_s4_steel)" stroke="${INK}" stroke-width="1.8"/>
  <line x1="33" y1="34.2" x2="147" y2="34.2" stroke="${PAPER}" stroke-width="1.15" stroke-opacity="0.82" stroke-linecap="round"/>
  <circle cx="39.6" cy="37" r="1.4" fill="${INK}"/>
  <circle cx="140.4" cy="37" r="1.4" fill="${INK}"/>

  <!-- Hydraulic ram piston -->
  <rect x="85.2" y="43" width="9.6" height="10" fill="url(#wb_s4_col)" stroke="${INK}" stroke-width="1.5"/>
  <rect x="81.5" y="49.5" width="17" height="4" rx="1" fill="${SLATE_MID}" stroke="${INK}" stroke-width="1.25"/>

  <!-- Upper convex heated die platen -->
  <path d="M56 54.5 C56 53.2 57 52.5 58.5 52.5 L121.5 52.5 C123 52.5 124 53.2 124 54.5 L124 61.5 C124 62.6 123 63.4 121.5 63.4 L110 63.4 C103 69.2 77 69.2 70 63.4 L58.5 63.4 C57 63.4 56 62.6 56 61.5 Z" fill="url(#wb_s4_die)" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
  <line x1="60" y1="58" x2="120" y2="58" stroke="${AMBER}" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.86"/>
  <line x1="60" y1="58" x2="120" y2="58" stroke="${AMBER_SOFT}" stroke-width="0.9" stroke-linecap="round"/>

  <!-- Graceful heat-radiance wave curls rising softly on BOTH sides of the lower platen -->
  <g fill="none" stroke-linecap="round">
    <path d="M47.8 101 C45 95 50.8 89 48 82.5 C46.8 79.8 47.4 77.6 48.8 76" stroke="${AMBER}" stroke-width="1.3" stroke-opacity="0.92"/>
    <path d="M52.8 97 C50.8 92 55 87.5 52.8 82" stroke="${SAGE}" stroke-width="1.05" stroke-opacity="0.84"/>
    <path d="M132.2 101 C135 95 129.2 89 132 82.5 C133.2 79.8 132.6 77.6 131.2 76" stroke="${AMBER}" stroke-width="1.3" stroke-opacity="0.92"/>
    <path d="M127.2 97 C129.2 92 125 87.5 127.2 82" stroke="${SAGE}" stroke-width="1.05" stroke-opacity="0.84"/>
  </g>

  <!-- Crisp freshly pressed ivory sugarcane plate suspended cleanly between the dies -->
  <g>
    <ellipse cx="90" cy="95.2" rx="29.5" ry="4.2" fill="${SLATE_DARK}" fill-opacity="0.24"/>
    <path d="M56 82.5 C56 89.2 71.2 92.8 90 92.8 C108.8 92.8 124 89.2 124 82.5 Z" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
    <ellipse cx="90" cy="82.5" rx="34" ry="8.8" fill="url(#wb_s4_plate)" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="90" cy="82.7" rx="24" ry="5.3" fill="${WASH_DEEP}" fill-opacity="0.42" stroke="${INK}" stroke-width="0.95" stroke-opacity="0.45"/>
    <path d="M63.5 79.6 C71 76.5 81 75.2 91.5 75.2" fill="none" stroke="${PAPER}" stroke-width="1.45" stroke-opacity="0.94" stroke-linecap="round"/>
  </g>

  <!-- Lower recessed heated die cavity cradling the plate -->
  <path d="M54 100.2 C54 98.8 55 98 56.8 98 L69 98 C76.5 105 103.5 105 111 98 L123.2 98 C125 98 126 98.8 126 100.2 L126 118.5 C126 119.5 125 120 123.5 120 L56.5 120 C55 120 54 119.5 54 118.5 Z" fill="url(#wb_s4_die)" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
  <line x1="60" y1="109.5" x2="120" y2="109.5" stroke="${AMBER}" stroke-width="2.25" stroke-linecap="round" stroke-opacity="0.86"/>
  <line x1="60" y1="109.5" x2="120" y2="109.5" stroke="${AMBER_SOFT}" stroke-width="0.9" stroke-linecap="round"/>
  <line x1="67" y1="115" x2="77" y2="115" stroke="${SLATE_DARK}" stroke-width="1.1" stroke-linecap="round"/>
  <line x1="85" y1="115" x2="95" y2="115" stroke="${SLATE_DARK}" stroke-width="1.1" stroke-linecap="round"/>
  <line x1="103" y1="115" x2="113" y2="115" stroke="${SLATE_DARK}" stroke-width="1.1" stroke-linecap="round"/>

  <!-- Solid architectural base plinth resting cleanly on y=130 -->
  <rect x="28" y="120" width="124" height="10" rx="2.5" fill="url(#wb_s4_steel)" stroke="${INK}" stroke-width="1.8"/>
  <line x1="33" y1="122.8" x2="147" y2="122.8" stroke="${PAPER}" stroke-width="1.1" stroke-opacity="0.78" stroke-linecap="round"/>
  <circle cx="39.6" cy="125" r="1.35" fill="${INK}"/>
  <circle cx="140.4" cy="125" r="1.35" fill="${INK}"/>
</svg>`;

// ===========================================================================
// STAGE 05 — Counted & Packed (Kraft shipping box — Dine Dura emblem & tag)
// ===========================================================================
const s5 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" role="img" aria-label="Counted and packed Dine Dura kraft shipping box with cups, plates, napkins and cutlery">
  <defs>
    <linearGradient id="wb_s5_front" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ecd5ac"/>
      <stop offset="56%" stop-color="${KRAFT_LIGHT}"/>
      <stop offset="100%" stop-color="${KRAFT_MID}"/>
    </linearGradient>
    <linearGradient id="wb_s5_side" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#cca068"/>
      <stop offset="100%" stop-color="${KRAFT_DARK}"/>
    </linearGradient>
    <linearGradient id="wb_s5_flap_in" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f2e2c2"/>
      <stop offset="100%" stop-color="${KRAFT_LIGHT}"/>
    </linearGradient>
    <linearGradient id="wb_s5_cup" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${KRAFT_LIGHT}"/>
      <stop offset="55%" stop-color="${KRAFT_MID}"/>
      <stop offset="100%" stop-color="${KRAFT_DARK}"/>
    </linearGradient>
  </defs>

  ${stageHalo('s5', 90, 74, 58, 52)}

  <!-- Ground line -->
  ${groundLine(24, 156, 130)}

  <polygon points="34,129 116,130.5 147,114.5 144,111" fill="${WASH_DEEP}" fill-opacity="0.72"/>

  <!-- Back-left open cardboard flap (behind contents) -->
  <polygon points="33,73 61,58 143,58 115,73" fill="${KRAFT_DARK}" stroke="${KRAFT_INK}" stroke-width="1.35" stroke-linejoin="round"/>
  <polygon points="61,58 55,44 137,44 143,58" fill="url(#wb_s5_flap_in)" stroke="${KRAFT_INK}" stroke-width="1.6" stroke-linejoin="round"/>

  <!-- Left narrow open flap angling up-left -->
  <polygon points="33,73 61,58 46,48 18,62" fill="${KRAFT_LIGHT}" stroke="${KRAFT_INK}" stroke-width="1.55" stroke-linejoin="round"/>

  <!-- ===== ITEMS PEEKING NEATLY OUT OF THE OPEN BOX ===== -->

  <!-- Far-left: Stacked pair of kraft ripple cups (raised slightly so both cups read distinctly) -->
  <g>
    <path d="M38.5 50 L56.5 50 L54 76 L41 76 Z" fill="url(#wb_s5_cup)" stroke="${KRAFT_INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <line x1="40.1" y1="55.2" x2="54.9" y2="55.2" stroke="${KRAFT_INK}" stroke-width="0.72" stroke-opacity="0.45"/>
    <line x1="40.5" y1="59.4" x2="54.5" y2="59.4" stroke="${KRAFT_INK}" stroke-width="0.72" stroke-opacity="0.45"/>
    <line x1="41" y1="63.6" x2="54" y2="63.6" stroke="${KRAFT_INK}" stroke-width="0.72" stroke-opacity="0.45"/>
    <!-- Distinct upper stacked cup rim -->
    <path d="M38 43 L57 43 L56 49.5 L39 49.5 Z" fill="${KRAFT_LIGHT}" stroke="${KRAFT_INK}" stroke-width="1.35" stroke-linejoin="round"/>
    <ellipse cx="47.5" cy="43" rx="9.5" ry="2.35" fill="${PULP}" stroke="${KRAFT_INK}" stroke-width="1.3"/>
    <ellipse cx="47.5" cy="43" rx="6.8" ry="1.35" fill="${KRAFT_DARK}" fill-opacity="0.32"/>
  </g>

  <!-- Left-center: Crisp vertical fanned stack of 3 ivory sugarcane plates -->
  <g transform="translate(72, 54) rotate(-6)">
    <ellipse cx="5.2" cy="2" rx="14" ry="24" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="2.6" cy="1" rx="14" ry="24" fill="${PULP}" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="0" cy="0" rx="14" ry="24" fill="${PAPER}" stroke="${INK}" stroke-width="1.55"/>
    <ellipse cx="0" cy="0" rx="9.2" ry="16.5" fill="${WASH_DEEP}" fill-opacity="0.44" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.45"/>
    <path d="M-8 -16 C-4 -21 2 -21 5 -18" fill="none" stroke="${PAPER}" stroke-width="1.2" stroke-linecap="round"/>
  </g>

  <!-- Center-right: Neatly folded cream 2-ply napkins -->
  <g transform="translate(88, 36) rotate(4)">
    <rect x="0" y="0" width="22" height="36" rx="1.8" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.35"/>
    <rect x="-2.5" y="3" width="22" height="36" rx="1.8" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
    <line x1="1" y1="7" x2="16" y2="7" stroke="${SLATE_MID}" stroke-width="0.85" stroke-dasharray="1.8 1.8"/>
    <line x1="1" y1="10" x2="1" y2="32" stroke="${SLATE_MID}" stroke-width="0.8" stroke-dasharray="1.8 1.8"/>
  </g>

  <!-- Far-right: Sleek 140 mm wooden spoon & fork peeking diagonally right -->
  <g>
    <g transform="translate(115, 32) rotate(24)">
      <path d="M-2.2 14 L-1.6 46 L1.6 46 L2.2 14 Z" fill="#dbc096" stroke="${KRAFT_INK}" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M-4.6 0 L-4.6 10.5 C-4.6 13.5 -2.2 14.5 0 14.5 C2.2 14.5 4.6 13.5 4.6 10.5 L4.6 0 L3.1 0 L3.1 7.6 L1.5 7.6 L1.5 0 L-0.1 0 L-0.1 7.6 L-1.7 7.6 L-1.7 0 L-3.2 0 L-3.2 7.6 L-4.6 7.6 Z" fill="#ebd5b1" stroke="${KRAFT_INK}" stroke-width="1.2" stroke-linejoin="round"/>
    </g>
    <g transform="translate(107, 36) rotate(13)">
      <path d="M-2 14 L-1.5 44 L1.5 44 L2 14 Z" fill="#d9bb8f" stroke="${KRAFT_INK}" stroke-width="1.25" stroke-linejoin="round"/>
      <ellipse cx="0" cy="6.8" rx="5.1" ry="7.8" fill="#efdcb9" stroke="${KRAFT_INK}" stroke-width="1.35"/>
      <ellipse cx="-0.4" cy="7.2" rx="2.9" ry="4.8" fill="#d5b383" fill-opacity="0.45"/>
    </g>
  </g>

  <!-- ===== FRONT & SIDE FACES OF THE KRAFT CORRUGATED BOX ===== -->
  <polygon points="33,73 115,73 115,129 33,129" fill="url(#wb_s5_front)" stroke="${KRAFT_INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <polygon points="115,73 143,58 143,113 115,129" fill="url(#wb_s5_side)" stroke="${KRAFT_INK}" stroke-width="1.8" stroke-linejoin="round"/>

  <!-- Open right side flap with crisp corrugated thickness bevel edge -->
  <polygon points="133,87 161,72 161,74.8 133,89.8" fill="${KRAFT_DARK}" stroke="${KRAFT_INK}" stroke-width="1.1" stroke-linejoin="round"/>
  <g stroke="${KRAFT_LIGHT}" stroke-width="0.65" stroke-opacity="0.8">
    <line x1="138" y1="84.8" x2="138" y2="86.8"/>
    <line x1="143" y1="82.1" x2="143" y2="84.1"/>
    <line x1="148" y1="79.4" x2="148" y2="81.4"/>
    <line x1="153" y1="76.7" x2="153" y2="78.7"/>
    <line x1="158" y1="74" x2="158" y2="76"/>
  </g>
  <polygon points="115,73 143,58 161,72 133,87" fill="${KRAFT_LIGHT}" stroke="${KRAFT_INK}" stroke-width="1.6" stroke-linejoin="round"/>

  <line x1="35" y1="75.2" x2="113" y2="75.2" stroke="${PAPER}" stroke-width="1.15" stroke-opacity="0.55" stroke-linecap="round"/>

  <line x1="129" y1="112" x2="139" y2="106.5" stroke="${KRAFT_INK}" stroke-width="0.95" stroke-opacity="0.45" stroke-linecap="round"/>
  <line x1="129" y1="115" x2="135" y2="111.5" stroke="${KRAFT_INK}" stroke-width="0.9" stroke-opacity="0.38" stroke-linecap="round"/>

  <!-- REAL Dine Dura D-leaf emblem scaled neatly on the left of the front kraft face -->
  ${dineDuraMark({ x: 39.5, y: 84, scale: 0.132, green: INK, brown: KRAFT_INK })}

  <!-- Crisp dark pine checklist tag on the right of the front kraft face -->
  <g>
    <rect x="78.5" y="83" width="29" height="36" rx="2.6" fill="${INK}" stroke="${KRAFT_INK}" stroke-width="0.9"/>
    <circle cx="93" cy="86.6" r="1.45" fill="${KRAFT_LIGHT}"/>
    <g fill="none" stroke="${PAPER}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M83 92.6 L84.5 94.1 L87.2 91.2" stroke-width="1.15"/>
      <line x1="90.5" y1="92.8" x2="102.5" y2="92.8" stroke-width="1.25"/>
      <path d="M83 99.1 L84.5 100.6 L87.2 97.7" stroke-width="1.15"/>
      <line x1="90.5" y1="99.3" x2="102.5" y2="99.3" stroke-width="1.25"/>
      <path d="M83 105.6 L84.5 107.1 L87.2 104.2" stroke-width="1.15"/>
      <line x1="90.5" y1="105.8" x2="102.5" y2="105.8" stroke-width="1.25"/>
      <path d="M83 112.1 L84.5 113.6 L87.2 110.7" stroke-width="1.15"/>
      <line x1="90.5" y1="112.3" x2="100" y2="112.3" stroke-width="1.25"/>
    </g>
  </g>
</svg>`;

// ===========================================================================
// STAGE 06 — Serve & Return
// ===========================================================================
const s6 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" role="img" aria-label="Table place setting with ivory sugarcane plate, bowl, spoon and mindful waste collection bag">
  <defs>
    <linearGradient id="wb_s6_plate" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="68%" stop-color="${PULP}"/>
      <stop offset="100%" stop-color="#dce4e0"/>
    </linearGradient>
    <linearGradient id="wb_s6_bag" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#285842"/>
      <stop offset="52%" stop-color="${INK}"/>
      <stop offset="100%" stop-color="#0b291f"/>
    </linearGradient>
    <linearGradient id="wb_s6_bowl" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="62%" stop-color="${PULP}"/>
      <stop offset="100%" stop-color="#d2dcc8"/>
    </linearGradient>
  </defs>

  ${stageHalo('s6', 90, 74, 58, 52)}

  <!-- Delicate curling return arrow sweeping smoothly from plate toward waste bag -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M84 56 C100 39 121 40 132 56" stroke="${LEAF_GREEN}" stroke-width="1.35" stroke-dasharray="3.5 3.6"/>
    <path d="M128.4 53 L132.6 57.2 L134.5 51.6" stroke="${LEAF_GREEN}" stroke-width="1.35"/>
  </g>

  <!-- Ground line -->
  ${groundLine(24, 156, 130)}

  <!-- Soft table shadows -->
  <ellipse cx="47" cy="74.5" rx="16" ry="3.8" fill="${WASH_DEEP}" fill-opacity="0.72"/>
  <ellipse cx="64" cy="100" rx="33" ry="9" fill="${WASH_DEEP}" fill-opacity="0.72"/>
  <ellipse cx="134" cy="128" rx="18" ry="3.6" fill="${WASH_DEEP}" fill-opacity="0.78"/>

  <!-- Side 180 ml sugarcane bowl -->
  <g>
    <path d="M43 44 C41 40 44.5 37.5 42.8 33.5" fill="none" stroke="${SLATE_MID}" stroke-width="1.0" stroke-linecap="round"/>
    <path d="M51 45 C49.2 41.5 52.5 39.5 50.8 36" fill="none" stroke="${SLATE_MID}" stroke-width="0.95" stroke-linecap="round" stroke-opacity="0.7"/>
    <path d="M30 56 C30 68 37.2 74.2 47 74.2 C56.8 74.2 64 68 64 56 Z" fill="url(#wb_s6_bowl)" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
    <path d="M40.5 73.8 C44 75 50 75 53.5 73.8" fill="none" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="47" cy="56" rx="17" ry="6.2" fill="${PAPER}" stroke="${INK}" stroke-width="1.65"/>
    <ellipse cx="47" cy="56.5" rx="13.2" ry="4" fill="${AMBER_SOFT}" fill-opacity="0.75" stroke="${AMBER}" stroke-width="0.85"/>
    <path d="M38 56.2 Q43 54.6 49 55.6" fill="none" stroke="${PAPER}" stroke-width="1.0" stroke-opacity="0.75" stroke-linecap="round"/>
  </g>

  <!-- Crisp pressed ivory sugarcane dinner plate -->
  <g>
    <path d="M27 89 C27 97.6 43.5 103 64 103 C84.5 103 101 97.6 101 89 Z" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
    <ellipse cx="64" cy="89" rx="37" ry="17.5" fill="url(#wb_s6_plate)" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="64" cy="89.5" rx="25.5" ry="11.2" fill="${WASH}" fill-opacity="0.46" stroke="${INK}" stroke-width="0.95" stroke-opacity="0.42"/>
    <ellipse cx="61" cy="89.5" rx="11.5" ry="5.5" fill="${AMBER_SOFT}" fill-opacity="0.62" stroke="${AMBER}" stroke-width="0.85"/>
    <path d="M64 89 C69 83.5 75.5 82.5 79.5 85 C75 88.5 69.5 90 64 89 Z" fill="${LIGHT_SAGE}" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M58 88 C53.5 84.5 49 85 47 88 C51 90.2 54.8 89.8 58 88 Z" fill="${SAGE}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M35 83 C43 76.8 55 74.2 68 74.2" fill="none" stroke="${PAPER}" stroke-width="1.4" stroke-opacity="0.9" stroke-linecap="round"/>
  </g>

  <!-- Folded cream 2-ply napkin & wooden spoon aligned calmly in foreground -->
  <g transform="translate(55, 118.5) rotate(-3.5)">
    <rect x="-26" y="-6.2" width="52" height="12.4" rx="1.6" fill="${PAPER}" stroke="${INK}" stroke-width="1.45"/>
    <line x1="-22.5" y1="-3.4" x2="22.5" y2="-3.4" stroke="${SLATE_MID}" stroke-width="0.8" stroke-dasharray="2 2"/>
    <path d="M-20 -1.2 L8 -1.8 L8 1.8 L-20 1.2 Z" fill="#dfc498" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>
    <ellipse cx="14" cy="0" rx="7.6" ry="4.0" fill="#f1dec0" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="14.2" cy="0" rx="4.4" ry="2.1" fill="#d9b988" fill-opacity="0.45"/>
  </g>

  <!-- Dark pine folded waste collection bag (refined soft gathered collar) -->
  <g>
    <path d="M126 78 C117 84 113 103 114.5 119 C115 124 120 127.5 134 127.5 C148 127.5 153 124 153.5 119 C155 103 151 84 142 78 Z" fill="url(#wb_s6_bag)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Soft natural 3-fold cinched fan collar -->
    <path d="M126 78 C121 71 123 64 128 66 C130.5 67 132 70 134 65.5 C136 62 140.5 63.5 141.5 67.5 C144 65 148 67.5 146 73 C144.8 75.6 143.5 77 142 78 Z" fill="${MID_GREEN}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M124 78.2 C130 80.8 138 80.8 144 78.2" fill="none" stroke="${LIGHT_SAGE}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M124 78.2 C130 80.8 138 80.8 144 78.2" fill="none" stroke="${INK}" stroke-width="0.95" stroke-linecap="round"/>
    <path d="M122.5 89 C119.5 99 119.5 111 121 120" fill="none" stroke="${LIGHT_SAGE}" stroke-width="1.3" stroke-opacity="0.48" stroke-linecap="round"/>
    <path d="M145.5 93 C147.5 102 147.5 111 146 118" fill="none" stroke="${PAPER}" stroke-width="0.9" stroke-opacity="0.22" stroke-linecap="round"/>
    <path d="M134 86 C133.4 98 133.5 110 134 121" fill="none" stroke="${PAPER}" stroke-width="0.95" stroke-opacity="0.22" stroke-linecap="round"/>
  </g>
</svg>`;

// ===========================================================================
// HERO CENTERPIECE — 11" Plate + 10" 3-Comp Tray + 180 ml Bowl (380×250)
// ===========================================================================
const heroTray = buildTray3Comp({
  cx: 237, cy: 162, hw: 60, hd: 41, r: 12, h: 13.5,
  lipInset: 6.2, draftBottom: 0.85, zFloor: 4.5,
  ux: 0.89, uy: -0.22, vx: 0.37, vy: 0.44,
  idPrefix: 'wb_hero_tray', outerStroke: 1.85, innerStroke: 1.2, detailed: true,
});

const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 250" role="img" aria-label="Dine Dura sugarcane bagasse collection: 11 inch round plate, 10 inch 3-compartment meal tray, and 180 ml bowl">
  <defs>
    <radialGradient id="wb_hero_glow" cx="50%" cy="52%" r="50%">
      <stop offset="0%" stop-color="#e4ecea" stop-opacity="0.88"/>
      <stop offset="65%" stop-color="#eef3f1" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${PAPER}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wb_hero_stalk" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cde0b2"/>
      <stop offset="50%" stop-color="#8eb074"/>
      <stop offset="100%" stop-color="#3c6740"/>
    </linearGradient>
    <linearGradient id="wb_hero_plate_top" x1="20%" y1="10%" x2="85%" y2="95%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="56%" stop-color="${PULP}"/>
      <stop offset="100%" stop-color="#e2e8e5"/>
    </linearGradient>
    <radialGradient id="wb_hero_plate_well" cx="44%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="70%" stop-color="#ece8da"/>
      <stop offset="100%" stop-color="#d4deca"/>
    </radialGradient>
    <linearGradient id="wb_hero_tray_top" x1="10%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="58%" stop-color="${PULP}"/>
      <stop offset="100%" stop-color="#dfe4d4"/>
    </linearGradient>
    <linearGradient id="wb_hero_tray_skirt" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ece7d9"/>
      <stop offset="58%" stop-color="#d9dfcf"/>
      <stop offset="100%" stop-color="#bec9b6"/>
    </linearGradient>
    <linearGradient id="wb_hero_tray_lip" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f2ede0"/>
      <stop offset="100%" stop-color="#cfd8c6"/>
    </linearGradient>
    <linearGradient id="wb_hero_tray_well" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#cdd8c2"/>
      <stop offset="52%" stop-color="#dfe5d5"/>
      <stop offset="100%" stop-color="#e9e6da"/>
    </linearGradient>
    <linearGradient id="wb_hero_tray_floor" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f1ecde"/>
      <stop offset="100%" stop-color="${PAPER}"/>
    </linearGradient>
    <linearGradient id="wb_hero_bowl_body" x1="0%" y1="0%" x2="100%" y2="25%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="48%" stop-color="${PULP}"/>
      <stop offset="86%" stop-color="#d9dfd0"/>
      <stop offset="100%" stop-color="#c3ceb9"/>
    </linearGradient>
    <radialGradient id="wb_hero_bowl_in" cx="46%" cy="34%" r="68%">
      <stop offset="0%" stop-color="#cfd9c5"/>
      <stop offset="58%" stop-color="#eae7d9"/>
      <stop offset="100%" stop-color="${PAPER}"/>
    </radialGradient>
    ${heroTray.clipDefs}
  </defs>

  <!-- Airy luminous radial backdrop & radiating pale-sage editorial arcs -->
  <ellipse cx="190" cy="134" rx="164" ry="112" fill="url(#wb_hero_glow)"/>
  <g fill="none" stroke="${GROUND}" stroke-linecap="round">
    <ellipse cx="190" cy="134" rx="146" ry="98" stroke-width="0.9" stroke-opacity="0.45" stroke-dasharray="3 6"/>
    <ellipse cx="190" cy="134" rx="126" ry="84" stroke-width="0.8" stroke-opacity="0.32"/>
    <path d="M58 182 A148 104 0 0 1 88 52" stroke-width="0.95" stroke-opacity="0.36"/>
    <path d="M322 182 A148 104 0 0 0 292 52" stroke-width="0.95" stroke-opacity="0.36"/>
  </g>

  <!-- Left cohesive botanical sugarcane stalk with leaves sprouting DIRECTLY from its node collars -->
  <g opacity="0.96">
    ${caneLeaf({
      d: 'M24 108 C22 72 34 42 62 20 C44 48 36 78 30 112 Z',
      midrib: 'M27 109 C28 74 39 46 58 25',
      fill: WASH_DEEP,
      strokeW: 1.28,
    })}
    ${caneLeaf({
      d: 'M32 146 C12 118 12 86 24 62 C20 90 23 118 37 146 Z',
      midrib: 'M34 144 C18 118 17 89 23.5 67',
      fill: LIGHT_SAGE,
      strokeW: 1.25,
    })}
    ${caneLeaf({
      d: 'M42 180 C18 166 10 148 12 128 C18 148 26 164 46 176 Z',
      midrib: 'M43 177.5 C24 164 16 148 13.5 133',
      fill: SAGE,
      strokeW: 1.25,
    })}
    ${buildCaneStalk({ x: 46, y: 214, rot: -10.5, segments: [34, 34, 33, 28], width: 8.2, fillId: 'wb_hero_stalk', tiltCurve: -3.2 })}
  </g>

  <!-- Right cohesive botanical sugarcane stalk with leaves sprouting DIRECTLY from its node collars -->
  <g opacity="0.96">
    ${caneLeaf({
      d: 'M356 108 C358 72 346 42 318 20 C336 48 344 78 350 112 Z',
      midrib: 'M353 109 C352 74 341 46 322 25',
      fill: WASH_DEEP,
      strokeW: 1.28,
    })}
    ${caneLeaf({
      d: 'M348 146 C368 118 368 86 356 62 C360 90 357 118 343 146 Z',
      midrib: 'M346 144 C362 118 363 89 356.5 67',
      fill: LIGHT_SAGE,
      strokeW: 1.25,
    })}
    ${caneLeaf({
      d: 'M338 180 C362 166 370 148 368 128 C362 148 354 164 334 176 Z',
      midrib: 'M337 177.5 C356 164 364 148 366.5 133',
      fill: SAGE,
      strokeW: 1.25,
    })}
    ${buildCaneStalk({ x: 334, y: 214, rot: 10.5, segments: [34, 34, 33, 26], width: 7.8, fillId: 'wb_hero_stalk', tiltCurve: 3.0 })}
  </g>

  <!-- Soft layered ground cast shadows beneath all three pieces (no blurry filters!) -->
  <g>
    <ellipse cx="144" cy="116" rx="84" ry="42" fill="#cdd6c4" fill-opacity="0.34"/>
    <ellipse cx="144" cy="113" rx="76" ry="37" fill="#bec9b5" fill-opacity="0.38"/>
    <polygon points="154,166 202,208 320,174 282,140" fill="#cdd6c4" fill-opacity="0.34"/>
    <polygon points="162,164 202,202 313,172 280,142" fill="#bac6b0" fill-opacity="0.4"/>
    <ellipse cx="106" cy="210" rx="34" ry="9.5" fill="#c7d2be" fill-opacity="0.44"/>
    <ellipse cx="105" cy="209" rx="25" ry="6.2" fill="#b4c2a9" fill-opacity="0.46"/>
  </g>

  <!-- 1. BACK-LEFT: 11" Round Sugarcane Plate -->
  <g>
    <path d="M62 103 C62 132 98.5 151.5 144 151.5 C189.5 151.5 226 132 226 103 Z" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M62 103 C62 132 98.5 151.5 144 151.5 L144 143 C103 143 68 126 68 103 Z" fill="${SLATE_MID}" fill-opacity="0.16"/>
    <ellipse cx="144" cy="101" rx="82" ry="43" fill="url(#wb_hero_plate_top)" stroke="${INK}" stroke-width="1.85"/>
    <ellipse cx="144" cy="101" rx="76.5" ry="39.5" fill="none" stroke="${PAPER}" stroke-width="1.45" stroke-opacity="0.88"/>
    <ellipse cx="144" cy="102.5" rx="56.5" ry="28.2" fill="url(#wb_hero_plate_well)" stroke="${INK}" stroke-width="1.15" stroke-opacity="0.46"/>
    <ellipse cx="144" cy="103.5" rx="48" ry="23.2" fill="none" stroke="${PAPER}" stroke-width="1.1" stroke-opacity="0.65"/>
    <path d="M74 88 C92 67 122 60 156 60.5" fill="none" stroke="${PAPER}" stroke-width="2.1" stroke-opacity="0.92" stroke-linecap="round"/>
    <g stroke="${SLATE_MID}" stroke-width="0.75" stroke-opacity="0.45" stroke-linecap="round">
      <line x1="89" y1="84" x2="93.5" y2="82.5"/>
      <line x1="176" y1="70" x2="180.5" y2="71"/>
      <line x1="201" y1="88" x2="205" y2="90"/>
      <line x1="103" y1="126" x2="108" y2="127.5"/>
      <line x1="138" y1="135" x2="143" y2="135"/>
      <line x1="118" y1="68" x2="122" y2="67"/>
    </g>
  </g>

  <!-- 2. CENTER-FRONT RIGHT: 10" 3-Compartment Sugarcane Meal Tray (clipped precision wells!) -->
  ${heroTray.markup}

  <!-- 3. FRONT-LEFT ACCENT: 180 ml Sugarcane Bowl -->
  <g>
    <ellipse cx="105" cy="205.5" rx="19.5" ry="5.6" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M64 172 C64 196.5 81 206.5 105 206.5 C129 206.5 146 196.5 146 172 Z" fill="url(#wb_hero_bowl_body)" stroke="${INK}" stroke-width="1.85" stroke-linejoin="round"/>
    <path d="M72.5 182 C75 192 82.5 199 92 202" fill="none" stroke="${PAPER}" stroke-width="2.1" stroke-opacity="0.72" stroke-linecap="round"/>
    <ellipse cx="105" cy="172" rx="41" ry="15.4" fill="${PAPER}" stroke="${INK}" stroke-width="1.85"/>
    <ellipse cx="105" cy="172.6" rx="35.6" ry="12.2" fill="url(#wb_hero_bowl_in)" stroke="${INK}" stroke-width="1.05" stroke-opacity="0.46"/>
    <path d="M75 174 C84 181 126 181 135 174" fill="none" stroke="${SLATE_DARK}" stroke-width="0.85" stroke-opacity="0.22" stroke-linecap="round"/>
    <path d="M72 167 C82 160.2 98 158 114 158.6" fill="none" stroke="${PAPER}" stroke-width="1.9" stroke-opacity="0.92" stroke-linecap="round"/>
    <line x1="118" y1="194" x2="122.5" y2="193" stroke="${SLATE_MID}" stroke-width="0.7" stroke-opacity="0.48" stroke-linecap="round"/>
    <line x1="94" y1="198" x2="98" y2="198.6" stroke="${SLATE_MID}" stroke-width="0.7" stroke-opacity="0.42" stroke-linecap="round"/>
  </g>

  <!-- Subtle airy floating organic fibre curls & botanical dots -->
  <g fill="none" stroke-linecap="round">
    <path d="M72 42 C78 39 85 41 90 36" stroke="${SAGE}" stroke-width="1.05" stroke-opacity="0.72"/>
    <path d="M294 74 C300 72 305 75 310 71" stroke="${LIGHT_SAGE}" stroke-width="1.05" stroke-opacity="0.8"/>
    <path d="M296 206 C303 204 308 206 312 202" stroke="${SAGE}" stroke-width="1.0" stroke-opacity="0.65"/>
  </g>
  <circle cx="96" cy="36" r="1.8" fill="${LIGHT_SAGE}"/>
  <circle cx="268" cy="54" r="1.6" fill="${AMBER_SOFT}" stroke="${AMBER}" stroke-width="0.55" stroke-opacity="0.7"/>
  <circle cx="66" cy="198" r="1.6" fill="${WASH_DEEP}" stroke="${SAGE}" stroke-width="0.6"/>
  <circle cx="310" cy="196" r="1.5" fill="${LIGHT_SAGE}"/>
  <!-- Delicate luminous porcelain-white sheen sparkles -->
  <g fill="#ffffff" stroke="#46665d" stroke-width="0.85" stroke-linejoin="round">
    <path d="M126 52 L127.4 55.8 L131.2 57.2 L127.4 58.6 L126 62.4 L124.6 58.6 L120.8 57.2 L124.6 55.8 Z"/>
    <path d="M279 112 L280.1 114.8 L282.9 115.9 L280.1 117 L279 119.8 L277.9 117 L275.1 115.9 L277.9 114.8 Z"/>
  </g>
</svg>`;

// ===========================================================================
// RETURN MEDALLION — Earth Soil & Tender Sugarcane Sprout (100×100)
// ===========================================================================
const returnMedallion = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Tender sugarcane sprout emerging from earth soil">
  <defs>
    <clipPath id="wb_ret_clip">
      <circle cx="50" cy="50" r="41.2"/>
    </clipPath>
    <radialGradient id="wb_ret_bg" cx="50%" cy="38%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="68%" stop-color="#eaf0e3"/>
      <stop offset="100%" stop-color="${WASH_DEEP}"/>
    </radialGradient>
    <linearGradient id="wb_ret_soil" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${SOIL_MID}"/>
      <stop offset="100%" stop-color="${SOIL_DEEP}"/>
    </linearGradient>
  </defs>

  <circle cx="50" cy="50" r="46.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.7"/>
  <circle cx="50" cy="50" r="41.2" fill="url(#wb_ret_bg)" stroke="${SAGE}" stroke-width="0.95" stroke-dasharray="3 2.5"/>

  <g clip-path="url(#wb_ret_clip)">
    <circle cx="50" cy="39" r="18.5" fill="${AMBER_SOFT}" fill-opacity="0.34"/>

    <path d="M4 70 C22 61 36 59 50 59.5 C64 60 79 62 96 71 L96 96 L4 96 Z" fill="url(#wb_ret_soil)" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
    <path d="M8 76 C28 70 68 70.5 92 77" fill="none" stroke="${SOIL_DEEP}" stroke-width="1.35" stroke-opacity="0.65"/>
    <path d="M16 83 C36 78 66 79 86 84" fill="none" stroke="${PULP_SHADE}" stroke-width="0.8" stroke-opacity="0.28" stroke-linecap="round"/>
    <circle cx="29" cy="71" r="1.2" fill="${PULP_SHADE}" fill-opacity="0.5"/>
    <circle cx="67" cy="69" r="1.4" fill="${PULP_SHADE}" fill-opacity="0.45"/>
    <circle cx="42" cy="79" r="1.3" fill="${PULP_SHADE}" fill-opacity="0.36"/>
    <circle cx="60" cy="81" r="1.0" fill="${PULP_SHADE}" fill-opacity="0.42"/>
    <ellipse cx="34" cy="65.5" rx="2.0" ry="1.0" fill="${SOIL_DEEP}" fill-opacity="0.6"/>

    <!-- Tender curved fresh green sugarcane sprout with 3 silky leaves -->
    <path d="M51 44 C60 34 71 32 78 38 C69 40 60 44 51.8 49.5 Z" fill="${MID_GREEN}" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M48.5 47.5 C37 40 26 41 21 48.5 C29.5 48 40 49 48.2 53.5 Z" fill="${SAGE}" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M46.5 50 C38.5 46 30.5 45.5 25 47.8" fill="none" stroke="${PAPER}" stroke-width="0.75" stroke-opacity="0.62" stroke-linecap="round"/>
    <path d="M47.8 63 C47.6 52 48.8 41 51.8 28 C53.8 41 52.8 52 52.6 63 Z" fill="${LIGHT_SAGE}" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M48 53 Q50.2 54.6 52.4 53" fill="none" stroke="${MID_GREEN}" stroke-width="1.0" stroke-linecap="round"/>
    <path d="M51 33 C46.8 25 48.5 17 54 13.5 C55.8 21 54.4 28 51.8 34.5 Z" fill="${LIGHT_SAGE}" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M51.4 30 C50.5 24 51.5 19.5 53.5 16" fill="none" stroke="${PAPER}" stroke-width="0.75" stroke-opacity="0.7" stroke-linecap="round"/>
  </g>
</svg>`;

// ===========================================================================
// MINI PIECES — Bottom "What it becomes" Strip (viewBox="0 0 72 52")
// ===========================================================================
const miniPlate = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 52" role="img" aria-label="Round sugarcane plate">
  <ellipse cx="36" cy="36" rx="26" ry="7.2" fill="${WASH}" fill-opacity="0.88"/>
  <path d="M8 26 C8 34.5 20.5 39 36 39 C51.5 39 64 34.5 64 26 Z" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  <ellipse cx="36" cy="25.5" rx="28" ry="12.2" fill="#f4f0e4" stroke="${INK}" stroke-width="1.6"/>
  <ellipse cx="36" cy="25.8" rx="19.5" ry="7.8" fill="${WASH}" fill-opacity="0.52" stroke="${INK}" stroke-width="0.95" stroke-opacity="0.45"/>
  <path d="M14 21.5 C20 17.5 28 15.8 36 15.8" fill="none" stroke="${PAPER}" stroke-width="1.2" stroke-linecap="round"/>
</svg>`;

const miniTrayGeom = buildTray3Comp({
  cx: 36, cy: 29.5, hw: 21.5, hd: 14.5, r: 4.5, h: 5.2,
  lipInset: 2.5, draftBottom: 0.86, zFloor: 2.1,
  ux: 0.90, uy: -0.22, vx: 0.37, vy: 0.43,
  idPrefix: 'wb_mt', outerStroke: 1.45, innerStroke: 0.9, detailed: false,
});

const miniTray = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 52" role="img" aria-label="3-compartment sugarcane meal tray">
  <defs>
    <linearGradient id="wb_mt_top" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e5e9db"/>
    </linearGradient>
    <linearGradient id="wb_mt_skirt" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ebe6d8"/>
      <stop offset="100%" stop-color="#c9d3c1"/>
    </linearGradient>
    <linearGradient id="wb_mt_lip" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f4f0e4"/>
      <stop offset="100%" stop-color="#d4deca"/>
    </linearGradient>
    <linearGradient id="wb_mt_well" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#d0dcc6"/>
      <stop offset="100%" stop-color="#e8e5d8"/>
    </linearGradient>
    <linearGradient id="wb_mt_floor" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f2ede0"/>
      <stop offset="100%" stop-color="${PAPER}"/>
    </linearGradient>
    ${miniTrayGeom.clipDefs}
  </defs>
  <polygon points="10,32 28,45 64,34 48,22" fill="${WASH}" fill-opacity="0.82"/>
  ${miniTrayGeom.markup}
</svg>`;

const miniBowl = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 52" role="img" aria-label="180 ml sugarcane bowl">
  <defs>
    <radialGradient id="wb_mb_in" cx="46%" cy="32%" r="70%">
      <stop offset="0%" stop-color="#d1dbc6"/>
      <stop offset="65%" stop-color="#ece9dc"/>
      <stop offset="100%" stop-color="${PAPER}"/>
    </radialGradient>
  </defs>
  <ellipse cx="36" cy="40.5" rx="16.5" ry="4.5" fill="${WASH}" fill-opacity="0.88"/>
  <ellipse cx="36" cy="39" rx="10.2" ry="2.8" fill="${PULP_SHADE}" stroke="${INK}" stroke-width="1.3"/>
  <path d="M16 19.5 C16 33 24.5 39.2 36 39.2 C47.5 39.2 56 33 56 19.5 Z" fill="#f4f0e4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M20.5 25 C22 31 26 35 30.5 36.6" fill="none" stroke="${PAPER}" stroke-width="1.3" stroke-linecap="round" stroke-opacity="0.85"/>
  <ellipse cx="36" cy="19.5" rx="20" ry="7.4" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/>
  <ellipse cx="36" cy="19.8" rx="16.8" ry="5.5" fill="url(#wb_mb_in)" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.45"/>
</svg>`;

// ===========================================================================
// EDITORIAL ICONS — 2×2 Key Highlights Grid (viewBox="0 0 32 32")
// ===========================================================================
const iconFiber = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="Upcycled plant fibre">
  <circle cx="21" cy="10" r="5" fill="#c8d9b8"/>
  <g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6 25 C9 16 14 10 24 7"/>
    <path d="M10 26 C14 18 19 14 26 13"/>
    <path d="M16 26 C19 22 22 19.5 27 19"/>
    <circle cx="8" cy="11" r="1.1" fill="${INK}" stroke="none"/>
  </g>
</svg>`;

const iconTree = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="Fast-regrowing sugarcane crop">
  <circle cx="22.5" cy="9.5" r="4.5" fill="#c8d9b8"/>
  <g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <line x1="16" y1="26.5" x2="16" y2="8.5"/>
    <line x1="13.5" y1="20.5" x2="18.5" y2="20.5"/>
    <line x1="13.5" y1="14.5" x2="18.5" y2="14.5"/>
    <path d="M16 15 C11.5 11.5 8 11.5 5.5 13.5 C8.5 15 12 16 16 16.5"/>
    <path d="M16 11 C20.5 7.5 24 7.5 26.5 9.5 C23.5 11 20 12 16 12.5"/>
    <line x1="9" y1="26.5" x2="23" y2="26.5"/>
  </g>
</svg>`;

const iconSturdy = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="Light and rigid raised-rim plate">
  <ellipse cx="16" cy="12.5" rx="8.5" ry="3.0" fill="#c8d9b8"/>
  <g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4.5 12.5 C4.5 16.1 9.6 18.5 16 18.5 C22.4 18.5 27.5 16.1 27.5 12.5"/>
    <ellipse cx="16" cy="12.5" rx="11.5" ry="4.4"/>
    <path d="M7.5 24.5 C10 22.8 13 22 16 22 C19 22 22 22.8 24.5 24.5"/>
    <line x1="6.5" y1="24.5" x2="6.5" y2="26.5"/>
    <line x1="25.5" y1="24.5" x2="25.5" y2="26.5"/>
    <path d="M16 21.5 L16 27.5 M13.8 25.2 L16 27.5 L18.2 25.2" stroke-width="1.4"/>
  </g>
</svg>`;

const iconBox = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="One counted box">
  <polygon points="16,15.5 25.5,11 25.5,21.5 16,26.5" fill="#c8d9b8"/>
  <g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="16,5.5 25.5,10.2 16,15.2 6.5,10.2"/>
    <path d="M6.5 10.2 L6.5 21.5 L16 26.5 L25.5 21.5 L25.5 10.2"/>
    <line x1="16" y1="15.2" x2="16" y2="26.5"/>
    <path d="M18.4 19.6 L20.1 21.3 L23.2 17.8" stroke-width="1.55"/>
  </g>
</svg>`;

export const stages = { s1, s2, s3, s4, s5, s6 };
export { hero, returnMedallion };
export const miniPieces = { plate: miniPlate, tray: miniTray, bowl: miniBowl };
export const icons = { fiber: iconFiber, tree: iconTree, sturdy: iconSturdy, box: iconBox };
