// Honeycrumb Nook: Cozy 1-Thumb HTML5 Canvas Mini-Games
// Strict Rule: ZERO raw system Unicode emojis anywhere in labels, canvas text, or sprites.
// All visuals use hand-inked 2px-2.5px #4A352A espresso SVG sprites & crisp vector shapes.

import {
  createJuiceState,
  triggerHitstop,
  consumeHitstop,
  playCozyHaptic,
  createFeverState,
  addFeverCharge,
  updateFeverState,
  getFeverMultiplier,
  drawFeverRim,
  createParticlePool,
  spawnPopup,
  drawFloatingPopups,
} from './minigames-juice.js';

const LOGICAL_W = 340;
const LOGICAL_H = 400;
const INK = '#4A352A';
const FONT_STACK =
  "'Fredoka', 'Nunito', 'Quicksand', 'Trebuchet MS', 'Hiragino Maru Gothic ProN', system-ui, sans-serif";

// ============================================================================
// 10-Tier SEA Tropical Fruit Progression (Tuned to 1.17x-1.24x Area-Relief Law)
// ============================================================================

const DURIAN_TIERS = [
  { tier: 1,  id: 'fruit_1',  name: 'Calamansi',          short: 'Calamansi',  r: 13, pad: 7,  score: 2,   fill: '#86C948' },
  { tier: 2,  id: 'fruit_2',  name: 'Lychee',             short: 'Lychee',     r: 16, pad: 7,  score: 6,   fill: '#F0758B' },
  { tier: 3,  id: 'fruit_3',  name: 'Starfruit',          short: 'Starfruit',  r: 20, pad: 7,  score: 12,  fill: '#F9CF4A' },
  { tier: 4,  id: 'fruit_4',  name: 'Rambutan',           short: 'Rambutan',   r: 25, pad: 9,  score: 22,  fill: '#E24C5A' },
  { tier: 5,  id: 'fruit_5',  name: 'Mangosteen',         short: 'Mangosteen', r: 31, pad: 9,  score: 38,  fill: '#753D78' },
  { tier: 6,  id: 'fruit_6',  name: 'Pink Guava',         short: 'Guava',      r: 37, pad: 8,  score: 60,  fill: '#9FD372' },
  { tier: 7,  id: 'fruit_7',  name: 'Dragonfruit',        short: 'Dragonfruit',r: 44, pad: 10, score: 90,  fill: '#E04288' },
  { tier: 8,  id: 'fruit_8',  name: 'Honey Mango',        short: 'Mango',      r: 52, pad: 10, score: 130, fill: '#F9B23B' },
  { tier: 9,  id: 'fruit_9',  name: 'Young Coconut',      short: 'Coconut',    r: 61, pad: 11, score: 185, fill: '#B5DAA0' },
  { tier: 10, id: 'fruit_10', name: 'Musang King Durian', short: 'Durian',     r: 71, pad: 13, score: 280, fill: '#A9BA4B' },
];

const TILE_TYPES = [
  { id: 'tile_durian',     name: 'King Durian', fill: '#B6C655', tint: '#F6F4DC' },
  { id: 'tile_mangosteen', name: 'Mangosteen',  fill: '#7B427E', tint: '#F4EAF5' },
  { id: 'tile_strawberry', name: 'Strawberry',  fill: '#EA5E70', tint: '#FDECEF' },
  { id: 'tile_croissant',  name: 'Croissant',   fill: '#ECA652', tint: '#FDF2E2' },
  { id: 'tile_matcha',     name: 'Matcha Mug',  fill: '#89BF76', tint: '#EEF6E9' },
  { id: 'tile_frogbun',    name: 'Frog Bun',    fill: '#9AC96E', tint: '#F0F7E6' },
];

const PANTRY_TYPES = [
  { id: 'pantry_honey',  name: 'Honey Jar',   fill: '#F4B844' },
  { id: 'pantry_matcha', name: 'Matcha Tin',  fill: '#86B873' },
  { id: 'pantry_jam',    name: 'Berry Jam',   fill: '#E56478' },
  { id: 'pantry_milk',   name: 'Oat Milk',    fill: '#99C8E4' },
  { id: 'pantry_pocky',  name: 'Durian Pocky',fill: '#D8C54E' },
  { id: 'pantry_mochi',  name: 'Mochi Pack',  fill: '#F2A7B5' },
];

// ============================================================================
// Hand-Inked SVG Sprite Bank (Pre-rendered to 3x Offscreen Canvases)
// ============================================================================

function makePancakeSvg(mood) {
  let face = '';
  if (mood === 'fall') {
    face = `
      <circle cx="51" cy="36" r="2.7" fill="${INK}"/>
      <circle cx="50.1" cy="35" r="0.9" fill="#FFFFFF"/>
      <circle cx="73" cy="36" r="2.7" fill="${INK}"/>
      <circle cx="72.1" cy="35" r="0.9" fill="#FFFFFF"/>
      <ellipse cx="62" cy="40.5" rx="3.1" ry="3.6" fill="#C9646A" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="42" cy="39.5" rx="5.2" ry="2.7" fill="#F29CA3" opacity="0.8"/>
      <ellipse cx="82" cy="39.5" rx="5.2" ry="2.7" fill="#F29CA3" opacity="0.8"/>
    `;
  } else if (mood === 'bliss') {
    face = `
      <path d="M46.5 37.5 Q50.5 32.5 54.5 37.5" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M69.5 37.5 Q73.5 32.5 77.5 37.5" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M58.5 40.5 Q62 44.2 65.5 40.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="42" cy="40" rx="5.5" ry="2.8" fill="#F29CA3" opacity="0.85"/>
      <ellipse cx="82" cy="40" rx="5.5" ry="2.8" fill="#F29CA3" opacity="0.85"/>
    `;
  } else {
    face = `
      <circle cx="51" cy="36.5" r="2.5" fill="${INK}"/>
      <circle cx="50.1" cy="35.6" r="0.85" fill="#FFFFFF"/>
      <circle cx="73" cy="36.5" r="2.5" fill="${INK}"/>
      <circle cx="72.1" cy="35.6" r="0.85" fill="#FFFFFF"/>
      <path d="M58.5 39.8 Q62 43.2 65.5 39.8" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="42" cy="39.8" rx="5.2" ry="2.7" fill="#F29CA3" opacity="0.8"/>
      <ellipse cx="82" cy="39.8" rx="5.2" ry="2.7" fill="#F29CA3" opacity="0.8"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="124" height="58" viewBox="0 0 124 58">
    <path d="M12 24 C10 38 18 52 62 52 C106 52 114 38 112 24 Z" fill="#F7D794" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M16 39 C26 48 98 48 108 39 C104 48 86 51 62 51 C38 51 20 48 16 39 Z" fill="#E8BE70" opacity="0.72"/>
    <ellipse cx="62" cy="22" rx="50" ry="15" fill="#D98A3C" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="57" cy="18.5" rx="34" ry="7.8" fill="#EAA554" opacity="0.72"/>
    <path d="M29 18 Q44 12.5 64 13.5" fill="none" stroke="#FFF1CE" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
    <circle cx="74" cy="14.5" r="2.1" fill="#FFF1CE" opacity="0.85"/>
    ${face}
  </svg>`;
}

function makePartnerSvg(pose) {
  const isRescue = pose === 'rescue';
  const isCheer = pose === 'cheer';
  const w = isRescue ? 124 : 104;
  const h = 124;
  const ox = isRescue ? 20 : 0;

  let arms = '';
  if (isRescue) {
    arms = `
      <g transform="translate(${ox}, 0)">
        <path d="M26 76 L2 56" stroke="#C98A52" stroke-width="5" stroke-linecap="round"/>
        <path d="M26 76 L2 56" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M-8 44 L10 53 L3 63 L-12 52 Z" fill="#E2AE73" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M31 86 L4 76" stroke="#C98A52" stroke-width="5" stroke-linecap="round"/>
        <path d="M31 86 L4 76" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M-9 69 L8 72 L5 83 L-11 78 Z" fill="#E2AE73" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="24" cy="76" r="6.5" fill="#FAD2B4" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="30" cy="87" r="6.5" fill="#FAD2B4" stroke="${INK}" stroke-width="2.5"/>
      </g>
    `;
  } else if (isCheer) {
    arms = `
      <g>
        <path d="M27 80 Q14 66 15 52" fill="none" stroke="#FFF3DF" stroke-width="11" stroke-linecap="round"/>
        <path d="M27 80 Q14 66 15 52" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M12 48 L7 28" stroke="#C98A52" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="2" y="16" width="11" height="14" rx="3" transform="rotate(-12 7 23)" fill="#E2AE73" stroke="${INK}" stroke-width="2.4"/>
        <circle cx="15" cy="51" r="6.5" fill="#FAD2B4" stroke="${INK}" stroke-width="2.5"/>

        <path d="M77 80 Q90 66 89 52" fill="none" stroke="#FFF3DF" stroke-width="11" stroke-linecap="round"/>
        <path d="M77 80 Q90 66 89 52" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M91 48 L95 30" stroke="#C98A52" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="96" cy="23" rx="6" ry="8.5" fill="none" stroke="${INK}" stroke-width="2.1"/>
        <path d="M96 15 L96 31" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="89" cy="51" r="6.5" fill="#FAD2B4" stroke="${INK}" stroke-width="2.5"/>
      </g>
    `;
  } else {
    arms = `
      <g>
        <path d="M27 82 Q16 88 21 97" fill="none" stroke="#FFF3DF" stroke-width="10" stroke-linecap="round"/>
        <path d="M27 82 Q16 88 21 97" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M19 95 L12 72" stroke="#C98A52" stroke-width="4.2" stroke-linecap="round"/>
        <rect x="6" y="58" width="11" height="14" rx="3" transform="rotate(-14 11 65)" fill="#E2AE73" stroke="${INK}" stroke-width="2.3"/>
        <circle cx="21" cy="96" r="6.2" fill="#FAD2B4" stroke="${INK}" stroke-width="2.5"/>

        <path d="M77 82 Q87 89 82 98" fill="none" stroke="#FFF3DF" stroke-width="10" stroke-linecap="round"/>
        <path d="M77 82 Q87 89 82 98" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="82" cy="97" r="6.2" fill="#FAD2B4" stroke="${INK}" stroke-width="2.5"/>
      </g>
    `;
  }

  let face = '';
  if (isCheer) {
    face = `
      <path d="M39 58 Q43 53 47 58" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M57 58 Q61 53 65 58" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M47.5 63 Q52 69 56.5 63 Z" fill="#DF7882" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="35.5" cy="63" rx="5.2" ry="3" fill="#F29CA3" opacity="0.88"/>
      <ellipse cx="68.5" cy="63" rx="5.2" ry="3" fill="#F29CA3" opacity="0.88"/>
    `;
  } else if (isRescue) {
    face = `
      <circle cx="42.5" cy="57.5" r="2.8" fill="${INK}"/>
      <circle cx="41.6" cy="56.5" r="1" fill="#FFFFFF"/>
      <circle cx="60.5" cy="57.5" r="2.8" fill="${INK}"/>
      <circle cx="59.6" cy="56.5" r="1" fill="#FFFFFF"/>
      <path d="M48 64.5 Q51.5 62 55 64.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="35" cy="62.5" rx="6" ry="3.4" fill="#F28F99" opacity="0.92"/>
      <ellipse cx="68" cy="62.5" rx="6" ry="3.4" fill="#F28F99" opacity="0.92"/>
    `;
  } else {
    face = `
      <circle cx="43" cy="58" r="2.6" fill="${INK}"/>
      <circle cx="42.1" cy="57" r="0.9" fill="#FFFFFF"/>
      <circle cx="61" cy="58" r="2.6" fill="${INK}"/>
      <circle cx="60.1" cy="57" r="0.9" fill="#FFFFFF"/>
      <path d="M48 63.2 Q52 66.8 56 63.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="36" cy="62.5" rx="5" ry="2.8" fill="#F29CA3" opacity="0.82"/>
      <ellipse cx="68" cy="62.5" rx="5" ry="2.8" fill="#F29CA3" opacity="0.82"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <g transform="translate(${ox}, 0)">
      <path d="M23 50 C20 68 22 86 30 92 L74 92 C82 86 84 68 81 50 Z" fill="#A96846" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M26 78 C24 94 24 114 31 118 L73 118 C80 114 80 94 78 78 C72 72 32 72 26 78 Z" fill="#FFF3DF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M35 80 L69 80 L73 118 L31 118 Z" fill="#98C379" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M39 74 L39 81 M65 74 L65 81" stroke="#98C379" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M39 74 L39 81 M65 74 L65 81" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M43 96 L61 96 L61 106 Q52 111 43 106 Z" fill="#FFF8EE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="52" cy="56" rx="24.5" ry="22.5" fill="#FAD2B4" stroke="${INK}" stroke-width="2.5"/>
      <path d="M27 52 C28 34 76 34 77 52 C71 45 64 43 58 47 C53 42 46 42 40 47 C34 44 30 47 27 52 Z" fill="#A96846" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M36 40 Q50 35 66 40" fill="none" stroke="#C98763" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M31 35 C22 25 27 11 40 13 C44 4 60 4 64 13 C77 11 82 25 73 35 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M43 17 Q44 26 42 33 M52 13 L52 33 M61 17 Q60 26 62 33" fill="none" stroke="#E8DAC6" stroke-width="2" stroke-linecap="round"/>
      <rect x="31" y="31" width="42" height="9" rx="4" fill="#FFF6E6" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="65" cy="35.5" r="3.4" fill="#E87280" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="64" cy="34.5" r="1" fill="#FFE6EA"/>
      ${face}
    </g>
    ${arms}
  </svg>`;
}

// Helper to build procedural spiky ring paths for Rambutan & Durian SVGs
function makeRingTufts(cx, cy, rInner, rOuter, count, phase = 0) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const a = phase + (Math.PI * 2 * i) / count;
    const x1 = cx + Math.cos(a) * rInner;
    const y1 = cy + Math.sin(a) * rInner;
    const cx1 = cx + Math.cos(a + 0.14) * (rInner + (rOuter - rInner) * 0.55);
    const cy1 = cy + Math.sin(a + 0.14) * (rInner + (rOuter - rInner) * 0.55);
    const x2 = cx + Math.cos(a + 0.22) * rOuter;
    const y2 = cy + Math.sin(a + 0.22) * rOuter;
    parts.push(`M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx1.toFixed(1)} ${cy1.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }
  return parts.join(' ');
}

function makeStarPoints(cx, cy, rOuter, rInner, spikes = 5, startAngle = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = startAngle + (Math.PI * i) / spikes;
    const rad = i % 2 === 0 ? rOuter : rInner;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return pts.join(' ');
}

function makeDurianSpikesPath(cx, cy, rBase, rTip, count) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a0 = (Math.PI * 2 * i) / count;
    const aMid = (Math.PI * 2 * (i + 0.5)) / count;
    const x0 = cx + Math.cos(a0) * rBase;
    const y0 = cy + Math.sin(a0) * rBase;
    const xm = cx + Math.cos(aMid) * rTip;
    const ym = cy + Math.sin(aMid) * rTip;
    d += (i === 0 ? `M${x0.toFixed(1)} ${y0.toFixed(1)}` : ` L${x0.toFixed(1)} ${y0.toFixed(1)}`) +
         ` L${xm.toFixed(1)} ${ym.toFixed(1)}`;
  }
  return `${d} Z`;
}

function buildSpriteDefinitions() {
  const durianHuskOuter = makeDurianSpikesPath(84, 84, 64.5, 73.5, 22);
  const durianHuskInner = makeDurianSpikesPath(84, 84, 56, 63, 18);
  const miniDurianOuter = makeDurianSpikesPath(26, 27, 17, 21.5, 14);
  const starInnerPts = makeStarPoints(27, 27, 17.8, 10.6, 5);

  return {
    // ---- Shared Pancake & Partner Sprites ----
    pancake_idle: { w: 124, h: 58, svg: makePancakeSvg('idle') },
    pancake_fall: { w: 124, h: 58, svg: makePancakeSvg('fall') },
    pancake_bliss: { w: 124, h: 58, svg: makePancakeSvg('bliss') },

    stoneware_plate: {
      w: 184,
      h: 48,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="184" height="48" viewBox="0 0 184 48">
        <ellipse cx="92" cy="36" rx="68" ry="9" fill="#C99C6B" opacity="0.35"/>
        <path d="M12 22 C12 36 42 44 92 44 C142 44 172 36 172 22 Z" fill="#EAE0CE" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="92" cy="21" rx="81" ry="15.5" fill="#FFF8EE" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="92" cy="21.5" rx="62" ry="9.5" fill="#F7EEDF" stroke="#E3A198" stroke-width="2" stroke-dasharray="6 4"/>
        <path d="M35 15 Q62 9 94 10" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
        <circle cx="145" cy="23" r="1.4" fill="#C7B29B"/>
        <circle cx="152" cy="19" r="1.1" fill="#C7B29B"/>
        <circle cx="34" cy="24" r="1.3" fill="#C7B29B"/>
      </svg>`,
    },

    partner_idle: { w: 104, h: 124, svg: makePartnerSvg('idle') },
    partner_rescue: { w: 124, h: 124, svg: makePartnerSvg('rescue') },
    partner_cheer: { w: 104, h: 124, svg: makePartnerSvg('cheer') },

    syrup_pitcher: {
      w: 90,
      h: 88,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="88" viewBox="0 0 90 88">
        <path d="M62 29 C81 27 83 58 63 62" fill="none" stroke="#FFF9F0" stroke-width="8" stroke-linecap="round"/>
        <path d="M62 29 C81 27 83 58 63 62" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M12 22 C18 24 22 29 22 36 C16 50 18 76 42 78 C64 78 69 52 62 34 L63 22 Z" fill="#FFF7EA" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M22 44 C30 41 53 41 62 44 C65 58 60 75 42 76 C24 75 19 58 22 44 Z" fill="#E69634" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="42" cy="44" rx="19" ry="4.5" fill="#F8C257" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="42" cy="22" rx="22" ry="5.5" fill="#FFFDF8" stroke="${INK}" stroke-width="2.5"/>
        <path d="M27 50 Q26 62 33 70" fill="none" stroke="#FFE7A8" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
        <circle cx="29" cy="40" r="2" fill="#FFFFFF" opacity="0.9"/>
      </svg>`,
    },

    butter_pat: {
      w: 48,
      h: 36,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="36" viewBox="0 0 48 36">
        <path d="M6 25 C4 31 15 33 24 33 C34 33 44 30 42 25 C40 21 36 20 35 18 L13 18 C12 20 8 21 6 25 Z" fill="#F4C54C" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M11 12 L24 6 L37 12 L37 22 L24 27 L11 22 Z" fill="#FFE680" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M11 12 L24 17 L37 12" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M24 17 L24 27" stroke="${INK}" stroke-width="2.1"/>
        <path d="M17 11 L24 8.5 L30 11" fill="none" stroke="#FFFCE0" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,
    },

    strawberry_crown: {
      w: 50,
      h: 52,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="52" viewBox="0 0 50 52">
        <path d="M25 47 C13 44 8 30 11 20 C14 13 36 13 39 20 C42 30 37 44 25 47 Z" fill="#E85A6B" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M16 23 Q15 31 20 38" fill="none" stroke="#F79CA6" stroke-width="3.2" stroke-linecap="round" opacity="0.8"/>
        <circle cx="23" cy="26" r="1.4" fill="#FFF0C2"/>
        <circle cx="31" cy="25" r="1.4" fill="#FFF0C2"/>
        <circle cx="27" cy="33" r="1.4" fill="#FFF0C2"/>
        <circle cx="20" cy="34" r="1.4" fill="#FFF0C2"/>
        <circle cx="32" cy="34" r="1.4" fill="#FFF0C2"/>
        <circle cx="25" cy="40" r="1.3" fill="#FFF0C2"/>
        <path d="M25 14 L15 9 L19 17 L11 18 L21 20 L25 17 L29 20 L39 18 L31 17 L35 9 Z" fill="#7EB36A" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M25 14 Q26 7 29 5" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`,
    },

    partner_badge: {
      w: 56,
      h: 56,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r="25" fill="#FFF6E5" stroke="${INK}" stroke-width="2.5"/>
        <path d="M12 28 C12 16 44 16 44 28 C44 38 40 44 28 45 C16 44 12 38 12 28 Z" fill="#A96846" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="28" cy="31" r="13.5" fill="#FAD2B4" stroke="${INK}" stroke-width="2.2"/>
        <path d="M15 28 C16 18 40 18 41 28 C36 24 32 23 28 26 C24 23 20 24 15 28 Z" fill="#A96846" stroke="${INK}" stroke-width="2"/>
        <path d="M18 19 C15 12 20 7 25 9 C27 5 31 5 33 9 C38 7 42 12 38 19 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M21 31 Q23.5 28 26 31" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <path d="M30 31 Q32.5 28 35 31" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <path d="M25.5 35 Q28 37.8 30.5 35" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="19" cy="34" rx="2.8" ry="1.6" fill="#F29CA3"/>
        <ellipse cx="37" cy="34" rx="2.8" ry="1.6" fill="#F29CA3"/>
      </svg>`,
    },

    satin_bow: {
      w: 120,
      h: 72,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="72" viewBox="0 0 120 72">
        <path d="M54 32 C42 46 30 56 20 65 L35 61 L38 68 C47 56 54 45 58 34 Z" fill="#DF7D8F" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M66 32 C78 46 90 56 100 65 L85 61 L82 68 C73 56 66 45 62 34 Z" fill="#DF7D8F" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M56 28 C34 8 10 10 12 29 C14 45 36 44 56 32 Z" fill="#F29CAA" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M64 28 C86 8 110 10 108 29 C106 45 84 44 64 32 Z" fill="#F29CAA" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M22 22 Q34 16 48 25" fill="none" stroke="#FFDCE2" stroke-width="3" stroke-linecap="round"/>
        <path d="M98 22 Q86 16 72 25" fill="none" stroke="#FFDCE2" stroke-width="3" stroke-linecap="round"/>
        <path d="M36 33 Q46 31 54 30 M84 33 Q74 31 66 30" fill="none" stroke="#CE697C" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="51" y="20" width="18" height="19" rx="7" fill="#F7B2BE" stroke="${INK}" stroke-width="2.5"/>
        <path d="M56 25 Q60 23 64 25" fill="none" stroke="#FFE5EA" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`,
    },

    // ========================================================================
    // 10-Tier SEA Tropical Fruits (Exact collision radius + crisp pad)
    // ========================================================================

    // T1: Calamansi (r=13, pad=7 -> 40x40, center 20,20)
    fruit_1: {
      w: 40,
      h: 40,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="12.5" fill="#82C946" stroke="${INK}" stroke-width="2.3"/>
        <path d="M10 24 C12 31 28 31 30 24 C27 30 24 32 20 32 C16 32 13 30 10 24 Z" fill="#63A832" opacity="0.55"/>
        <path d="M12.5 15 Q14.5 10.5 21 10.5" fill="none" stroke="#D8F79B" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M20 8 Q25 3 28.5 7 Q24 10 20 8 Z" fill="#5FA33A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="13" cy="24" r="0.9" fill="#5D9A2F"/>
        <circle cx="27.5" cy="17" r="0.9" fill="#5D9A2F"/>
        <circle cx="16.2" cy="20.6" r="1.7" fill="${INK}"/>
        <circle cx="23.8" cy="20.6" r="1.7" fill="${INK}"/>
        <path d="M18.4 23.2 Q20 25 21.6 23.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="13.4" cy="22.2" rx="2.1" ry="1.2" fill="#F7A7A9" opacity="0.82"/>
        <ellipse cx="26.6" cy="22.2" rx="2.1" ry="1.2" fill="#F7A7A9" opacity="0.82"/>
      </svg>`,
    },

    // T2: Lychee (r=16, pad=7 -> 46x46, center 23,23)
    fruit_2: {
      w: 46,
      h: 46,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="46" height="46" viewBox="0 0 46 46">
        <circle cx="23" cy="23" r="15.5" fill="#F0738A" stroke="${INK}" stroke-width="2.3"/>
        <path d="M10 28 C13 36 33 36 36 28 C32 35 28 38 23 38 C18 38 14 35 10 28 Z" fill="#D4506B" opacity="0.5"/>
        <path d="M13 17 Q16 11 24 10.5" fill="none" stroke="#FFC3CF" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M14 29 Q16 27.5 18 29 M28 16 Q30 14.5 32 16 M31 28 Q33 26.5 34.5 28 M11.5 22 Q13 20.5 14.5 22" fill="none" stroke="#C94B65" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M23 7.5 L23 4.5" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M23 7.5 Q29 4 32 8 Q27.5 10.5 23 7.5 Z" fill="#82B95F" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="18.2" cy="23.4" r="1.9" fill="${INK}"/>
        <circle cx="17.6" cy="22.7" r="0.65" fill="#FFFFFF"/>
        <circle cx="27.8" cy="23.4" r="1.9" fill="${INK}"/>
        <circle cx="27.2" cy="22.7" r="0.65" fill="#FFFFFF"/>
        <path d="M21 26.2 Q23 28.4 25 26.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="14.6" cy="25.4" rx="2.4" ry="1.4" fill="#FFB5C1" opacity="0.88"/>
        <ellipse cx="31.4" cy="25.4" rx="2.4" ry="1.4" fill="#FFB5C1" opacity="0.88"/>
      </svg>`,
    },

    // T3: Starfruit (r=20, pad=7 -> 54x54, center 27,27)
    fruit_3: {
      w: 54,
      h: 54,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54" viewBox="0 0 54 54">
        <circle cx="27" cy="27" r="19.5" fill="#F9CE48" stroke="${INK}" stroke-width="2.4"/>
        <polygon points="${starInnerPts}" fill="#FFF0A0" stroke="#9AC24C" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M14 20 Q18 11.5 28 11" fill="none" stroke="#FFFBE0" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="21.5" cy="27.5" r="2.1" fill="${INK}"/>
        <circle cx="20.8" cy="26.7" r="0.7" fill="#FFFFFF"/>
        <circle cx="32.5" cy="27.5" r="2.1" fill="${INK}"/>
        <circle cx="31.8" cy="26.7" r="0.7" fill="#FFFFFF"/>
        <path d="M24.8 30.6 Q27 33 29.2 30.6" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="17.5" cy="29.6" rx="2.8" ry="1.6" fill="#F49A9A" opacity="0.78"/>
        <ellipse cx="36.5" cy="29.6" rx="2.8" ry="1.6" fill="#F49A9A" opacity="0.78"/>
      </svg>`,
    },

    // T4: Rambutan (r=25, pad=9 -> 68x68? Wait pad=9 -> 2*25+18=68; keep 64x64 with pad=7 -> no, match exact r+pad!)
    // T4: r=25, pad=9 -> 68x68, center (34,34). Let's compute tufts at (34,34)!
    fruit_4: {
      w: 68,
      h: 68,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="68" height="68" viewBox="0 0 68 68">
        <path d="${makeRingTufts(34, 34, 23, 31.8, 18, 0.1)}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="${makeRingTufts(34, 34, 23, 31.5, 18, 0.1)}" fill="none" stroke="#98CE5B" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="34" cy="34" r="24.4" fill="#DF4452" stroke="${INK}" stroke-width="2.4"/>
        <path d="M14 42 C18 55 50 55 54 42 C48 53 41 58 34 58 C27 58 20 53 14 42 Z" fill="#BD2E3D" opacity="0.5"/>
        <path d="M18 23 Q23 14 36 13.5" fill="none" stroke="#FFA5AE" stroke-width="3" stroke-linecap="round"/>
        <circle cx="27" cy="34.5" r="2.4" fill="${INK}"/>
        <circle cx="26.2" cy="33.6" r="0.8" fill="#FFFFFF"/>
        <circle cx="41" cy="34.5" r="2.4" fill="${INK}"/>
        <circle cx="40.2" cy="33.6" r="0.8" fill="#FFFFFF"/>
        <path d="M31.2 38 Q34 41 36.8 38" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <ellipse cx="21.5" cy="37.2" rx="3.5" ry="2" fill="#FFADB6" opacity="0.85"/>
        <ellipse cx="46.5" cy="37.2" rx="3.5" ry="2" fill="#FFADB6" opacity="0.85"/>
      </svg>`,
    },

    // T5: Mangosteen (r=31, pad=9 -> 80x80, center 40,40)
    fruit_5: {
      w: 80,
      h: 80,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="30.5" fill="#733A78" stroke="${INK}" stroke-width="2.5"/>
        <path d="M14 50 C20 67 60 67 66 50 C59 64 50 70 40 70 C30 70 21 64 14 50 Z" fill="#532557" opacity="0.62"/>
        <path d="M20 29 Q25 18 39 17" fill="none" stroke="#B778BE" stroke-width="3.4" stroke-linecap="round"/>
        <!-- 4-leaf green calyx crown -->
        <path d="M40 15 C32 9 23 12 24 19 C28 21 34 20 40 17 C46 20 52 21 56 19 C57 12 48 9 40 15 Z" fill="#82BA5B" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M40 15 C35 6 45 6 40 15 Z" fill="#6AA148" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M40 12 L40 4.5" stroke="#85583B" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M40 12 L40 4.5" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="31.5" cy="42" r="2.7" fill="${INK}"/>
        <circle cx="30.5" cy="41" r="0.95" fill="#FFFFFF"/>
        <circle cx="48.5" cy="42" r="2.7" fill="${INK}"/>
        <circle cx="47.5" cy="41" r="0.95" fill="#FFFFFF"/>
        <path d="M36.5 46 Q40 49.5 43.5 46" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="25" cy="45" rx="4.2" ry="2.3" fill="#F29CB0" opacity="0.72"/>
        <ellipse cx="55" cy="45" rx="4.2" ry="2.3" fill="#F29CB0" opacity="0.72"/>
      </svg>`,
    },

    // T6: Pink Guava (r=37, pad=8 -> 90x90, center 45,45)
    fruit_6: {
      w: 90,
      h: 90,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r="36.5" fill="#9ED372" stroke="${INK}" stroke-width="2.5"/>
        <!-- Soft coral-pink inner guava blush medallion -->
        <circle cx="45" cy="48" r="26.5" fill="#F69CA4" stroke="#E47A86" stroke-width="2" opacity="0.92"/>
        <path d="M22 30 Q29 16 46 15" fill="none" stroke="#D9F5B8" stroke-width="3.6" stroke-linecap="round"/>
        <!-- Tiny creamy guava seed freckles -->
        <circle cx="30" cy="36" r="1.4" fill="#FFF2C6"/>
        <circle cx="60" cy="36" r="1.4" fill="#FFF2C6"/>
        <circle cx="29" cy="59" r="1.4" fill="#FFF2C6"/>
        <circle cx="61" cy="59" r="1.4" fill="#FFF2C6"/>
        <circle cx="45" cy="67" r="1.4" fill="#FFF2C6"/>
        <!-- Tropical leaf sprig -->
        <path d="M45 9 Q54 3 60 11 Q51 14 45 9 Z" fill="#6EAD4C" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M45 9 L44 4" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        <!-- Kawaii face -->
        <circle cx="35.5" cy="47.5" r="2.9" fill="${INK}"/>
        <circle cx="34.5" cy="46.4" r="1" fill="#FFFFFF"/>
        <circle cx="54.5" cy="47.5" r="2.9" fill="${INK}"/>
        <circle cx="53.5" cy="46.4" r="1" fill="#FFFFFF"/>
        <path d="M41.2 51.8 Q45 55.6 48.8 51.8" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        <ellipse cx="28.5" cy="51" rx="4.5" ry="2.4" fill="#E96D7E" opacity="0.5"/>
        <ellipse cx="61.5" cy="51" rx="4.5" ry="2.4" fill="#E96D7E" opacity="0.5"/>
      </svg>`,
    },

    // T7: Dragonfruit (r=44, pad=10 -> 108x108, center 54,54)
    fruit_7: {
      w: 108,
      h: 108,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="0 0 108 108">
        <!-- Lime-tipped dragon flame scales around sides -->
        <path d="M16 42 Q6 24 22 20 Q23 32 24 40 Z" fill="#9ED359" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M92 42 Q102 24 86 20 Q85 32 84 40 Z" fill="#9ED359" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M36 16 Q38 4 54 6 Q68 4 72 16 Z" fill="#9ED359" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="54" cy="54" r="43.5" fill="#E04288" stroke="${INK}" stroke-width="2.5"/>
        <path d="M16 68 C24 91 84 91 92 68 C83 87 70 97 54 97 C38 97 25 87 16 68 Z" fill="#BC2A6C" opacity="0.48"/>
        <!-- Inner scale arcs -->
        <path d="M21 56 Q27 45 34 54" fill="#A6D95E" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M74 54 Q81 45 87 56" fill="#A6D95E" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M46 22 Q54 13 62 22" fill="#A6D95E" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M26 34 Q35 20 53 19" fill="none" stroke="#FF9BC7" stroke-width="3.8" stroke-linecap="round"/>
        <!-- Kawaii face -->
        <circle cx="42.5" cy="57" r="3.2" fill="${INK}"/>
        <circle cx="41.4" cy="55.8" r="1.1" fill="#FFFFFF"/>
        <circle cx="65.5" cy="57" r="3.2" fill="${INK}"/>
        <circle cx="64.4" cy="55.8" r="1.1" fill="#FFFFFF"/>
        <path d="M49.5 62 Q54 66.8 58.5 62" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="34" cy="61" rx="5.2" ry="2.8" fill="#FFB2D1" opacity="0.84"/>
        <ellipse cx="74" cy="61" rx="5.2" ry="2.8" fill="#FFB2D1" opacity="0.84"/>
      </svg>`,
    },

    // T8: Honey Mango (r=52, pad=10 -> 124x124, center 62,62)
    fruit_8: {
      w: 124,
      h: 124,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="124" height="124" viewBox="0 0 124 124">
        <defs>
          <linearGradient id="mangoGrad" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
            <stop offset="0%" stop-color="#FFE06E"/>
            <stop offset="55%" stop-color="#F8AE3A"/>
            <stop offset="100%" stop-color="#EE7A4E"/>
          </linearGradient>
        </defs>
        <circle cx="62" cy="62" r="51.5" fill="url(#mangoGrad)" stroke="${INK}" stroke-width="2.5"/>
        <!-- Warm rosy mango cheek blush -->
        <ellipse cx="83" cy="50" rx="22" ry="28" fill="#F27762" opacity="0.28"/>
        <path d="M27 42 Q37 22 61 19" fill="none" stroke="#FFF6C4" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="71" cy="21" r="2.6" fill="#FFF6C4"/>
        <!-- Lush tropical mango leaf -->
        <path d="M62 11 C74 2 90 7 88 18 C79 21 69 17 62 11 Z" fill="#73B352" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M63 11 Q74 11 84 15" fill="none" stroke="#B7E48A" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M62 11 Q60 5 57 4" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Dreamy blissful face -->
        <path d="M44 63 Q49 56 54 63" fill="none" stroke="${INK}" stroke-width="2.9" stroke-linecap="round"/>
        <path d="M70 63 Q75 56 80 63" fill="none" stroke="${INK}" stroke-width="2.9" stroke-linecap="round"/>
        <path d="M56.5 68.5 Q62 74.5 67.5 68.5" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="38" cy="68.5" rx="6.2" ry="3.4" fill="#F2858B" opacity="0.72"/>
        <ellipse cx="86" cy="68.5" rx="6.2" ry="3.4" fill="#F2858B" opacity="0.72"/>
      </svg>`,
    },

    // T9: Young Coconut (r=61, pad=11 -> 144x144, center 72,72)
    fruit_9: {
      w: 144,
      h: 144,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">
        <!-- Striped sipping straw peeking out top-right -->
        <path d="M84 31 L101 8 L113 13 L109 19 L101 16 L90 34 Z" fill="#FFF8EE" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M89 24 L95 27 M95 16 L101 19" stroke="#F07B8E" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Pale jade coconut outer husk -->
        <circle cx="72" cy="72" r="60.5" fill="#B5DDA0" stroke="${INK}" stroke-width="2.5"/>
        <path d="M16 90 C28 124 116 124 128 90 C115 117 96 132 72 132 C48 132 29 117 16 90 Z" fill="#8BBF74" opacity="0.52"/>
        <!-- Carved creamy top cap -->
        <path d="M23 48 C34 22 110 22 121 48 C108 58 92 61 72 61 C52 61 36 58 23 48 Z" fill="#FFF9EC" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="72" cy="37" rx="31" ry="11" fill="#EEF8F4" stroke="${INK}" stroke-width="2.2"/>
        <path d="M51 37 Q72 44 93 37" fill="none" stroke="#C6E4DA" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Mini hibiscus blossom garnish -->
        <circle cx="44" cy="40" r="6.5" fill="#F493A3" stroke="${INK}" stroke-width="2"/>
        <circle cx="44" cy="40" r="2.2" fill="#FFE680"/>
        <!-- Glossy jade highlight -->
        <path d="M24 72 Q25 94 37 108" fill="none" stroke="#E0F6CE" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Cozy happy face -->
        <circle cx="56" cy="84" r="3.8" fill="${INK}"/>
        <circle cx="54.7" cy="82.6" r="1.3" fill="#FFFFFF"/>
        <circle cx="88" cy="84" r="3.8" fill="${INK}"/>
        <circle cx="86.7" cy="82.6" r="1.3" fill="#FFFFFF"/>
        <path d="M66 90 Q72 96.5 78 90" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="45" cy="89" rx="7.2" ry="3.8" fill="#F29CA3" opacity="0.82"/>
        <ellipse cx="99" cy="89" rx="7.2" ry="3.8" fill="#F29CA3" opacity="0.82"/>
      </svg>`,
    },

    // T10: Musang King Durian (r=71, pad=13 -> 168x168, center 84,84)
    fruit_10: {
      w: 168,
      h: 168,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" viewBox="0 0 168 168">
        <!-- Golden aura glow -->
        <circle cx="84" cy="84" r="76" fill="#FFE67C" opacity="0.24"/>
        <!-- Iconic spiky golden-olive husk silhouette -->
        <path d="${durianHuskOuter}" fill="#9FB548" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="${durianHuskInner}" fill="#B8C852" stroke="#7E9134" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Glowing Musang King golden buttery inner seam -->
        <path d="M84 30 C76 58 76 112 84 138 C92 112 92 58 84 30 Z" fill="#FFE266" stroke="${INK}" stroke-width="2" opacity="0.88"/>
        <path d="M50 48 Q84 34 118 48" fill="none" stroke="#E4EE88" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
        <!-- Pyramidal thorn diamond accents -->
        <path d="M40 76 L46 68 L52 76 Z M116 76 L122 68 L128 76 Z M50 116 L56 108 L62 116 Z M106 116 L112 108 L118 116 Z" fill="#859A38" opacity="0.65"/>
        <!-- Tiny royal golden Musang King crown on top -->
        <path d="M66 25 L70 9 L78 18 L84 6 L90 18 L98 9 L102 25 Z" fill="#FFD854" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="84" cy="18" r="2.4" fill="#EE6276"/>
        <circle cx="74" cy="20" r="1.8" fill="#89D282"/>
        <circle cx="94" cy="20" r="1.8" fill="#89D282"/>
        <!-- Starry-eyed ecstatic kawaii face -->
        <circle cx="64" cy="86" r="5.6" fill="${INK}"/>
        <polygon points="${makeStarPoints(64, 85.2, 3.6, 1.5, 4)}" fill="#FFF49E"/>
        <circle cx="104" cy="86" r="5.6" fill="${INK}"/>
        <polygon points="${makeStarPoints(104, 85.2, 3.6, 1.5, 4)}" fill="#FFF49E"/>
        <path d="M75 95 Q84 106 93 95 Z" fill="#E86E7E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="50" cy="94" rx="8.2" ry="4.4" fill="#F596A0" opacity="0.88"/>
        <ellipse cx="118" cy="94" rx="8.2" ry="4.4" fill="#F596A0" opacity="0.88"/>
      </svg>`,
    },

    // Rainbow Dew Wildcard Orb (r=16, pad=7 -> 46x46)
    rainbow_dew: {
      w: 46,
      h: 46,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="46" height="46" viewBox="0 0 46 46">
        <defs>
          <linearGradient id="rbGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFA6C1"/>
            <stop offset="30%" stop-color="#FFE680"/>
            <stop offset="62%" stop-color="#9BE5A5"/>
            <stop offset="100%" stop-color="#9BD4FA"/>
          </linearGradient>
        </defs>
        <circle cx="23" cy="23" r="15.5" fill="url(#rbGrad)" stroke="${INK}" stroke-width="2.4"/>
        <path d="M13 18 Q16 11 25 11" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
        <polygon points="${makeStarPoints(23, 21.5, 6.2, 2.3, 4)}" fill="#FFFDF5" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="18" cy="25.5" r="1.6" fill="${INK}"/>
        <circle cx="28" cy="25.5" r="1.6" fill="${INK}"/>
        <path d="M21 28.2 Q23 30.2 25 28.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,
    },

    // Tiny Wooden Spoon Booster Icon
    tiny_spoon: {
      w: 44,
      h: 44,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
        <g transform="rotate(-32 22 22)">
          <rect x="19" y="19" width="6" height="20" rx="3" fill="#D9A066" stroke="${INK}" stroke-width="2.2"/>
          <ellipse cx="22" cy="12.5" rx="8.5" ry="10.5" fill="#EAC08A" stroke="${INK}" stroke-width="2.2"/>
          <ellipse cx="21" cy="11.5" rx="4.2" ry="6" fill="#FFF3D8" opacity="0.72"/>
        </g>
      </svg>`,
    },

    // ========================================================================
    // Bakery 3-Tile Tray Icons (52x52 each)
    // ========================================================================

    tile_durian: {
      w: 52,
      h: 52,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
        <path d="${miniDurianOuter}" fill="#A7B94B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M26 11 C23 20 23 35 26 42 C29 35 29 20 26 11 Z" fill="#FFE46C" opacity="0.88"/>
        <path d="M20 11 L22 4 L26 8 L30 4 L32 11 Z" fill="#FFD752" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="21" cy="27" r="2" fill="${INK}"/>
        <circle cx="31" cy="27" r="2" fill="${INK}"/>
        <path d="M23.5 30.5 Q26 33.2 28.5 30.5" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="17.2" cy="29.5" rx="2.5" ry="1.4" fill="#F496A0"/>
        <ellipse cx="34.8" cy="29.5" rx="2.5" ry="1.4" fill="#F496A0"/>
      </svg>`,
    },

    tile_mangosteen: {
      w: 52,
      h: 52,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="29" r="16.5" fill="#763D7B" stroke="${INK}" stroke-width="2.3"/>
        <path d="M15 23 Q19 16 27 16" fill="none" stroke="#B778BE" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M26 14 C20 10 15 12 16 17 C20 18 23 17 26 15 C29 17 32 18 36 17 C37 12 32 10 26 14 Z" fill="#82BA5B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M26 12 L26 7" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="21" cy="29.5" r="2" fill="${INK}"/>
        <circle cx="31" cy="29.5" r="2" fill="${INK}"/>
        <path d="M23.8 32.5 Q26 34.8 28.2 32.5" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="17" cy="31.5" rx="2.6" ry="1.5" fill="#F29CB0" opacity="0.8"/>
        <ellipse cx="35" cy="31.5" rx="2.6" ry="1.5" fill="#F29CB0" opacity="0.8"/>
      </svg>`,
    },

    tile_strawberry: {
      w: 52,
      h: 52,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
        <path d="M26 45 C13 42 9 27 12 19 C15 12 37 12 40 19 C43 27 39 42 26 45 Z" fill="#EA5C6E" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M16 23 Q16 30 20 35" fill="none" stroke="#FFA6B0" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M26 14 L16 9 L20 17 L13 18 L22 20 L26 17 L30 20 L39 18 L32 17 L36 9 Z" fill="#7EB562" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="17" cy="33" r="1.2" fill="#FFF0BC"/>
        <circle cx="35" cy="33" r="1.2" fill="#FFF0BC"/>
        <circle cx="26" cy="39" r="1.2" fill="#FFF0BC"/>
        <circle cx="21.2" cy="27.5" r="1.9" fill="${INK}"/>
        <circle cx="30.8" cy="27.5" r="1.9" fill="${INK}"/>
        <path d="M24 30.5 Q26 32.8 28 30.5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    },

    tile_croissant: {
      w: 52,
      h: 52,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
        <path d="M8 33 C7 22 15 14 26 14 C37 14 45 22 44 33 C42 38 35 37 33 32 C30 35 22 35 19 32 C17 37 10 38 8 33 Z" fill="#EDA652" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M18 17 C22 11 30 11 34 17 L32 33 L20 33 Z" fill="#F6C373" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M21 17 Q26 14 31 17" fill="none" stroke="#FFF2C8" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="22.2" cy="24.5" r="1.8" fill="${INK}"/>
        <circle cx="29.8" cy="24.5" r="1.8" fill="${INK}"/>
        <path d="M24.2 27.3 Q26 29.2 27.8 27.3" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="19" cy="26.5" rx="2.2" ry="1.2" fill="#F29CA3" opacity="0.8"/>
        <ellipse cx="33" cy="26.5" rx="2.2" ry="1.2" fill="#F29CA3" opacity="0.8"/>
      </svg>`,
    },

    tile_matcha: {
      w: 52,
      h: 52,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
        <path d="M36 22 C44 22 44 35 36 35" fill="none" stroke="#FFF8EC" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M36 22 C44 22 44 35 36 35" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M11 18 L37 18 L35 39 C34 43 14 43 13 39 Z" fill="#FFF7EA" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <ellipse cx="24" cy="18" rx="13" ry="4.8" fill="#89C070" stroke="${INK}" stroke-width="2.2"/>
        <path d="M24 20 C24 20 20.5 17.5 21 16 C21.5 14.8 23.2 15.2 24 16.2 C24.8 15.2 26.5 14.8 27 16 C27.5 17.5 24 20 24 20 Z" fill="#FFFDF7"/>
        <circle cx="19.5" cy="29.5" r="1.9" fill="${INK}"/>
        <circle cx="28.5" cy="29.5" r="1.9" fill="${INK}"/>
        <path d="M22.2 32.5 Q24 34.4 25.8 32.5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="16" cy="31.5" rx="2.3" ry="1.3" fill="#F49EA8"/>
        <ellipse cx="32" cy="31.5" rx="2.3" ry="1.3" fill="#F49EA8"/>
      </svg>`,
    },

    tile_frogbun: {
      w: 52,
      h: 52,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
        <circle cx="17" cy="17" r="6.5" fill="#9BC96B" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="35" cy="17" r="6.5" fill="#9BC96B" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="26" cy="30" rx="18" ry="14" fill="#A6D474" stroke="${INK}" stroke-width="2.3"/>
        <ellipse cx="26" cy="35" rx="12" ry="7" fill="#FFF4D8" opacity="0.72"/>
        <circle cx="17" cy="17" r="2.2" fill="${INK}"/>
        <circle cx="16.3" cy="16.3" r="0.75" fill="#FFFFFF"/>
        <circle cx="35" cy="17" r="2.2" fill="${INK}"/>
        <circle cx="34.3" cy="16.3" r="0.75" fill="#FFFFFF"/>
        <path d="M21 29.5 Q26 33.8 31 29.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <ellipse cx="14.5" cy="29" rx="3.2" ry="1.8" fill="#F49AA4" opacity="0.88"/>
        <ellipse cx="37.5" cy="29" rx="3.2" ry="1.8" fill="#F49AA4" opacity="0.88"/>
      </svg>`,
    },

    // ========================================================================
    // Pantry Shelf Sort Treats (54x66 each)
    // ========================================================================

    pantry_honey: {
      w: 54,
      h: 66,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="66" viewBox="0 0 54 66">
        <rect x="11" y="21" width="32" height="38" rx="10" fill="#F4B63E" stroke="${INK}" stroke-width="2.4"/>
        <path d="M16 28 L16 51" stroke="#FFE89C" stroke-width="3.2" stroke-linecap="round" opacity="0.8"/>
        <!-- Gingham cloth lid -->
        <path d="M9 17 C9 10 45 10 45 17 L43 24 Q35 20 27 24 Q19 20 11 24 Z" fill="#FFF3D8" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M13 22 L41 22" stroke="#E88692" stroke-width="3" stroke-linecap="round"/>
        <!-- Cream label + cute face -->
        <rect x="16" y="31" width="22" height="19" rx="5" fill="#FFFDF6" stroke="${INK}" stroke-width="1.9"/>
        <circle cx="22.5" cy="39" r="1.7" fill="${INK}"/>
        <circle cx="31.5" cy="39" r="1.7" fill="${INK}"/>
        <path d="M25 42.2 Q27 44.2 29 42.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="19.5" cy="41.2" rx="2" ry="1.1" fill="#F49BA4"/>
        <ellipse cx="34.5" cy="41.2" rx="2" ry="1.1" fill="#F49BA4"/>
      </svg>`,
    },

    pantry_matcha: {
      w: 54,
      h: 66,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="66" viewBox="0 0 54 66">
        <rect x="12" y="18" width="30" height="41" rx="6" fill="#82B66E" stroke="${INK}" stroke-width="2.4"/>
        <rect x="10" y="13" width="34" height="9" rx="4" fill="#6D9E5B" stroke="${INK}" stroke-width="2.3"/>
        <rect x="12" y="29" width="30" height="20" fill="#FFF9EC" stroke="${INK}" stroke-width="2"/>
        <path d="M27 33 Q33 30 33 36 Q28 38 27 33 Z" fill="#7EB368" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="22" cy="40.5" r="1.7" fill="${INK}"/>
        <circle cx="32" cy="40.5" r="1.7" fill="${INK}"/>
        <path d="M25 43.2 Q27 45 29 43.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="18.5" cy="42.5" rx="2.1" ry="1.1" fill="#F49BA4"/>
        <ellipse cx="35.5" cy="42.5" rx="2.1" ry="1.1" fill="#F49BA4"/>
      </svg>`,
    },

    pantry_jam: {
      w: 54,
      h: 66,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="66" viewBox="0 0 54 66">
        <rect x="10" y="24" width="34" height="35" rx="11" fill="#E35C72" stroke="${INK}" stroke-width="2.4"/>
        <path d="M15 31 L15 51" stroke="#FFAAB8" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
        <!-- Rosy gingham cap -->
        <path d="M9 20 C9 13 45 13 45 20 L43 26 Q35 23 27 26 Q19 23 11 26 Z" fill="#F7B3BE" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M18 15 L18 24 M27 14 L27 24 M36 15 L36 24" stroke="#FFF4F6" stroke-width="2" opacity="0.65"/>
        <circle cx="27" cy="42" r="9.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9"/>
        <circle cx="23.5" cy="41.5" r="1.6" fill="${INK}"/>
        <circle cx="30.5" cy="41.5" r="1.6" fill="${INK}"/>
        <path d="M25.2 44.3 Q27 46 28.8 44.3" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,
    },

    pantry_milk: {
      w: 54,
      h: 66,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="66" viewBox="0 0 54 66">
        <!-- Gable-top Oat Milk carton -->
        <path d="M13 22 L20 11 L34 11 L41 22 L41 59 L13 59 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M13 22 L41 22" stroke="${INK}" stroke-width="2.1"/>
        <path d="M18 11 L36 11 L36 15 L18 15 Z" fill="#9BC9E4" stroke="${INK}" stroke-width="1.8"/>
        <rect x="13" y="34" width="28" height="25" fill="#A6D1E8" stroke="${INK}" stroke-width="2.1"/>
        <!-- Cute face on carton -->
        <circle cx="22" cy="44" r="1.8" fill="${INK}"/>
        <circle cx="32" cy="44" r="1.8" fill="${INK}"/>
        <path d="M24.8 47.2 Q27 49.4 29.2 47.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="18.2" cy="46.2" rx="2.3" ry="1.3" fill="#F49FA8"/>
        <ellipse cx="35.8" cy="46.2" rx="2.3" ry="1.3" fill="#F49FA8"/>
        <!-- Tiny golden oat icon -->
        <ellipse cx="27" cy="28" rx="4.5" ry="2.6" fill="#E8B968" stroke="${INK}" stroke-width="1.5"/>
      </svg>`,
    },

    pantry_pocky: {
      w: 54,
      h: 66,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="66" viewBox="0 0 54 66">
        <!-- Biscuit sticks peeking out top -->
        <path d="M18 22 L15 8" stroke="#E5B675" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M18 22 L15 8" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M16.5 14 L15 8" stroke="#F8D958" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M27 22 L27 6" stroke="#E5B675" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M27 22 L27 6" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M27 13 L27 6" stroke="#F8D958" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M36 22 L39 9" stroke="#E5B675" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M36 22 L39 9" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M37.5 15 L39 9" stroke="#F8D958" stroke-width="3.6" stroke-linecap="round"/>
        <!-- Sunny Durian Pocky box -->
        <rect x="11" y="19" width="32" height="40" rx="5" fill="#D5C84A" stroke="${INK}" stroke-width="2.4"/>
        <rect x="15" y="25" width="24" height="24" rx="4" fill="#FFF9DE" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="22.5" cy="36" r="1.8" fill="${INK}"/>
        <circle cx="31.5" cy="36" r="1.8" fill="${INK}"/>
        <path d="M25 39.2 Q27 41.2 29 39.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="19" cy="38.2" rx="2.1" ry="1.2" fill="#F298A0"/>
        <ellipse cx="35" cy="38.2" rx="2.1" ry="1.2" fill="#F298A0"/>
      </svg>`,
    },

    pantry_mochi: {
      w: 54,
      h: 66,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="66" viewBox="0 0 54 66">
        <!-- Ribboned pastel mochi box -->
        <rect x="9" y="22" width="36" height="37" rx="7" fill="#F4A8B6" stroke="${INK}" stroke-width="2.4"/>
        <!-- Cute bow on top -->
        <path d="M27 22 C20 12 12 16 17 22 Z M27 22 C34 12 42 16 37 22 Z" fill="#F8C6D0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <!-- Peek window showing plump mochi -->
        <rect x="13" y="29" width="28" height="23" rx="6" fill="#FFFDF8" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="21" cy="43" rx="6.5" ry="5.5" fill="#FBE0E6" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="33" cy="43" rx="6.5" ry="5.5" fill="#C7E6B0" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="27" cy="37" rx="6.5" ry="5.5" fill="#FFF3C8" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="25" cy="36.8" r="1.2" fill="${INK}"/>
        <circle cx="29" cy="36.8" r="1.2" fill="${INK}"/>
      </svg>`,
    },

    pantry_giftbox: {
      w: 84,
      h: 84,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84">
        <rect x="13" y="34" width="58" height="38" rx="7" fill="#FFF5DF" stroke="${INK}" stroke-width="2.5"/>
        <rect x="9" y="24" width="66" height="14" rx="5" fill="#F8CB64" stroke="${INK}" stroke-width="2.5"/>
        <rect x="36" y="24" width="12" height="48" fill="#EB8596" stroke="${INK}" stroke-width="2.3"/>
        <path d="M42 24 C31 9 18 14 23 23 C27 27 36 25 42 24 Z" fill="#F4A0AE" stroke="${INK}" stroke-width="2.3"/>
        <path d="M42 24 C53 9 66 14 61 23 C57 27 48 25 42 24 Z" fill="#F4A0AE" stroke="${INK}" stroke-width="2.3"/>
        <circle cx="42" cy="24" r="4.5" fill="#F9B8C4" stroke="${INK}" stroke-width="2.2"/>
      </svg>`,
    },
  };
}

const SPRITE_CACHE = new Map();
let spritesInitialized = false;

function initSprites() {
  if (spritesInitialized) return;
  spritesInitialized = true;
  if (typeof Image === 'undefined' || typeof document === 'undefined') return;

  const defs = buildSpriteDefinitions();
  const scale = 3;

  for (const [key, def] of Object.entries(defs)) {
    const entry = {
      w: def.w,
      h: def.h,
      canvas: null,
      img: null,
      ready: false,
    };
    SPRITE_CACHE.set(key, entry);

    try {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        try {
          const off = document.createElement('canvas');
          off.width = Math.round(def.w * scale);
          off.height = Math.round(def.h * scale);
          const octx = off.getContext('2d');
          if (octx) {
            octx.imageSmoothingEnabled = true;
            octx.imageSmoothingQuality = 'high';
            octx.drawImage(img, 0, 0, off.width, off.height);
            entry.canvas = off;
          }
          entry.img = img;
          entry.ready = true;
        } catch {
          entry.img = img;
          entry.ready = true;
        }
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(def.svg)}`;
    } catch {
      // Vector fallbacks remain active
    }
  }
}

function getSprite(key) {
  initSprites();
  const entry = SPRITE_CACHE.get(key);
  if (!entry || !entry.ready) return null;
  return entry.canvas || entry.img;
}

// ============================================================================
// Shared Canvas Math & Vector Drawing Helpers (Zero Unicode Emojis)
// ============================================================================

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t) {
  const c = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function mulberry32(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function nextRand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray(arr, rng = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function setupHighDpiCanvas(canvas) {
  const dpr =
    typeof window !== 'undefined' && typeof window.__shPower?.getCanvasDpr === 'function'
      ? window.__shPower.getCanvasDpr()
      : Math.min(
          typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1,
          2
        );
  const targetW = Math.round(LOGICAL_W * dpr);
  const targetH = Math.round(LOGICAL_H * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;
  canvas.style.touchAction = 'none';
  canvas.style.userSelect = 'none';
  canvas.style.webkitUserSelect = 'none';
  return dpr;
}

function getLogicalPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const sx = rect.width > 0 ? LOGICAL_W / rect.width : 1;
  const sy = rect.height > 0 ? LOGICAL_H / rect.height : 1;
  return {
    x: (event.clientX - rect.left) * sx,
    y: (event.clientY - rect.top) * sy,
  };
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSparkle(ctx, x, y, size, fill = '#FFE37A') {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const inner = size * 0.28;
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(inner, -inner, size, 0);
  ctx.quadraticCurveTo(inner, inner, 0, size);
  ctx.quadraticCurveTo(-inner, inner, -size, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -size);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function drawHeart(ctx, x, y, size, fill = '#F08898') {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.bezierCurveTo(-s * 1.15, s * 0.05, -s * 1.0, -s * 0.85, 0, -s * 0.3);
  ctx.bezierCurveTo(s * 1.0, -s * 0.85, s * 1.15, s * 0.05, 0, s * 0.72);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function drawHoneyDrop(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.82, -size * 0.1, size * 0.85, size * 0.85, 0, size * 0.85);
  ctx.bezierCurveTo(-size * 0.85, size * 0.85, -size * 0.82, -size * 0.1, 0, -size);
  ctx.closePath();
  ctx.fillStyle = '#E89B35';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-size * 0.22, size * 0.22, size * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF0B8';
  ctx.fill();
  ctx.restore();
}

function drawMiniCrown(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(-6, -4);
  ctx.lineTo(-2, 0);
  ctx.lineTo(0, -6);
  ctx.lineTo(2, 0);
  ctx.lineTo(6, -4);
  ctx.lineTo(8, 4);
  ctx.closePath();
  ctx.fillStyle = '#FFD954';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function drawSpeechSticker(ctx, x, y, text, pointerSide = 'bottom-right') {
  ctx.save();
  ctx.font = `700 12.5px ${FONT_STACK}`;
  const padX = 11;
  const tw = ctx.measureText(text).width;
  const bw = tw + padX * 2;
  const bh = 27;
  const bx = clamp(x - bw / 2, 10, LOGICAL_W - bw - 10);
  const by = clamp(y - bh / 2, 42, LOGICAL_H - bh - 10);

  traceRoundedRect(ctx, bx + 2, by + 3, bw, bh, 12);
  ctx.fillStyle = 'rgba(74, 53, 42, 0.14)';
  ctx.fill();

  traceRoundedRect(ctx, bx, by, bw, bh, 12);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  if (pointerSide === 'bottom-right') {
    ctx.beginPath();
    ctx.moveTo(bx + bw - 18, by + bh - 1);
    ctx.lineTo(bx + bw - 10, by + bh + 8);
    ctx.lineTo(bx + bw - 7, by + bh - 1);
    ctx.closePath();
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx + bw - 18, by + bh);
    ctx.lineTo(bx + bw - 10, by + bh + 8);
    ctx.lineTo(bx + bw - 7, by + bh);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}

function drawFloatingBadge(ctx, badge) {
  const progress = badge.age / badge.life;
  const alpha = progress < 0.15 ? progress / 0.15 : progress > 0.72 ? (1 - progress) / 0.28 : 1;
  const scale = progress < 0.2 ? lerp(0.72, 1.06, easeOutBack(progress / 0.2)) : 1;
  const yOff = -progress * 32;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(badge.x, badge.y + yOff);
  ctx.scale(scale, scale);
  ctx.font = `700 ${badge.fontSize || 12.5}px ${FONT_STACK}`;
  const tw = ctx.measureText(badge.text).width;
  const bw = tw + 18;
  const bh = 23;

  traceRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 11.5);
  ctx.fillStyle = badge.bg || '#FFF8E3';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = badge.color || INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.text, 0, 0.5);
  ctx.restore();
}

function drawPartnerBanner(ctx, banner, yPos = 104) {
  if (!banner) return;
  const u = banner.age / banner.life;
  const alpha = u < 0.12 ? u / 0.12 : u > 0.8 ? (1 - u) / 0.2 : 1;
  const pop = u < 0.18 ? easeOutBack(u / 0.18) : 1;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(LOGICAL_W / 2, yPos);
  ctx.scale(pop, pop);

  ctx.font = `700 12px ${FONT_STACK}`;
  const tw = ctx.measureText(banner.text).width;
  const bw = Math.min(LOGICAL_W - 22, tw + 52);
  const bh = 34;
  traceRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 17);
  ctx.fillStyle = banner.bg || '#FFF9E2';
  ctx.fill();
  ctx.lineWidth = 2.3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const badge = getSprite('partner_badge');
  if (badge) {
    ctx.drawImage(badge, -bw / 2 - 3, -20, 40, 40);
  } else {
    ctx.beginPath();
    ctx.arc(-bw / 2 + 17, 0, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FAD2B4';
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = banner.color || '#7D471B';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(banner.text, -bw / 2 + 40, 0.5);
  ctx.restore();
}

function drawVectorButton(ctx, rect, { label, countText, bg, active, disabled, iconDrawer }) {
  ctx.save();
  ctx.globalAlpha = disabled ? 0.48 : 1;

  // Tactile shadow
  traceRoundedRect(ctx, rect.x, rect.y + 2.5, rect.w, rect.h, 13);
  ctx.fillStyle = 'rgba(74, 53, 42, 0.22)';
  ctx.fill();

  traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 13);
  ctx.fillStyle = active ? '#FFE78A' : bg || '#FFFBF2';
  ctx.fill();
  ctx.lineWidth = active ? 2.5 : 2.1;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Inner soft highlight
  traceRoundedRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h * 0.44, 10);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fill();

  if (typeof iconDrawer === 'function') {
    iconDrawer(ctx, rect.x + 17, rect.y + rect.h / 2);
  }

  ctx.font = `700 11.5px ${FONT_STACK}`;
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const textX = typeof iconDrawer === 'function' ? rect.x + 31 : rect.x + 12;
  ctx.fillText(label, textX, rect.y + rect.h / 2 + 0.5);

  if (countText != null) {
    const cx = rect.x + rect.w - 13;
    const cy = rect.y + rect.h / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = disabled ? '#D8CCBD' : active ? '#EE6C80' : '#F4B859';
    ctx.fill();
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = active ? '#FFFFFF' : INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(countText), cx, cy + 0.5);
  }
  ctx.restore();
}

// ============================================================================
// Shared Live 2-Player Co-Op Sync, Ghost Cursor, Cheer Pills & Harmony Meter
// ============================================================================

const COOP_COLORS = {
  you: '#F3A257', // Warm apricot
  her: '#F28492', // Cozy rose
};

const COOP_CHEER_DEFS = [
  { id: 'heart',  label: 'Heart',  text: 'Heart!',  bg: '#FFF0F3', accent: '#F28492' },
  { id: 'nice',   label: 'Nice!',  text: 'Nice!',   bg: '#FFF8DE', accent: '#F3A257' },
  { id: 'here',   label: 'Here!',  text: 'Here!',   bg: '#EFF9EE', accent: '#7DBB68' },
  { id: 'giggle', label: 'Giggle', text: 'Heehee!', bg: '#F7F1FF', accent: '#C48CE0' },
];

const COOP_CHEER_RECTS = [
  { id: 'heart',  x: 10,  y: 373, w: 77, h: 22 },
  { id: 'nice',   x: 91,  y: 373, w: 77, h: 22 },
  { id: 'here',   x: 172, y: 373, w: 77, h: 22 },
  { id: 'giggle', x: 253, y: 373, w: 77, h: 22 },
];

function computeHarmony(hostCount, guestCount) {
  const a = Math.max(0, Number(hostCount) || 0);
  const b = Math.max(0, Number(guestCount) || 0);
  if (a === 0 || b === 0) {
    return {
      active: false,
      fill: Math.min(0.24, (a + b) * 0.045),
      bonusPct: 0,
      multiplier: 1,
      label: 'Harmony: Team Up!',
      shortLabel: 'Team Up!',
    };
  }
  const total = a + b;
  const balance = (2 * Math.min(a, b)) / total;
  const ramp = clamp(Math.min(a, b) / 2, 0.4, 1);
  const score = clamp((balance * ramp) / 0.74, 0, 1);
  const bonusPct = Math.round(50 + score * 50); // +50% to +100% (2x Harmony!)
  const multiplier = 1 + bonusPct / 100;
  return {
    active: true,
    fill: 0.48 + score * 0.52,
    bonusPct,
    multiplier,
    label: bonusPct >= 100 ? '2x Harmony!' : `Harmony +${bonusPct}%`,
    shortLabel: bonusPct >= 100 ? '2x Harmony!' : `+${bonusPct}% Coins`,
  };
}

function drawInitialPill(ctx, x, y, initial, bgColor, radius = 9, cooldownRatio = 0) {
  ctx.save();
  ctx.translate(x, y);

  ctx.beginPath();
  ctx.arc(0, 1.5, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(74, 53, 42, 0.2)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();

  if (cooldownRatio > 0.01) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(
      0,
      0,
      radius - 1,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * clamp(cooldownRatio, 0, 1),
      false
    );
    ctx.closePath();
    ctx.fillStyle = 'rgba(74, 53, 42, 0.38)';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(-radius * 0.3, -radius * 0.32, radius * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.fill();

  ctx.font = `700 ${Math.max(8.5, Math.round(radius * 1.05))}px ${FONT_STACK}`;
  ctx.fillStyle = '#FFFDF9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(initial || 'P').slice(0, 1), 0, 0.6);
  ctx.restore();
}

function drawCheerIcon(ctx, kind, x, y, accent) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'heart') {
    drawHeart(ctx, 0, 0.5, 5.2, accent || '#F28492');
  } else if (kind === 'nice') {
    drawSparkle(ctx, 0, 0, 5.8, '#FFE06E');
  } else if (kind === 'here') {
    ctx.beginPath();
    ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = accent || '#7DBB68';
    ctx.fill();
  } else {
    // Giggle: joyful curved eyes + blush cheeks
    ctx.beginPath();
    ctx.arc(0, 0, 5.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF5DC';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3.4, -0.4);
    ctx.quadraticCurveTo(-2.1, -2.5, -0.8, -0.4);
    ctx.moveTo(0.8, -0.4);
    ctx.quadraticCurveTo(2.1, -2.5, 3.4, -0.4);
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-2.6, 1.8, 1.1, 0, Math.PI * 2);
    ctx.arc(2.6, 1.8, 1.1, 0, Math.PI * 2);
    ctx.fillStyle = '#F28492';
    ctx.fill();
  }
  ctx.restore();
}

function drawHarmonyMeter(ctx, rect, harmony, animFill, elapsed, compact = false) {
  ctx.save();
  const r = Math.min(rect.h / 2, 11);

  traceRoundedRect(ctx, rect.x, rect.y + 1.5, rect.w, rect.h, r);
  ctx.fillStyle = 'rgba(74, 53, 42, 0.14)';
  ctx.fill();

  traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, r);
  ctx.fillStyle = harmony.bonusPct >= 100 ? '#FFF6CE' : 'rgba(255, 252, 245, 0.95)';
  ctx.fill();
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Dual overlapping hearts badge on left
  const iconX = rect.x + 12;
  const iconY = rect.y + rect.h / 2;
  drawHeart(ctx, iconX - 2.5, iconY, 4.2, COOP_COLORS.you);
  drawHeart(ctx, iconX + 3.2, iconY + 0.5, 4.2, COOP_COLORS.her);

  // Label text
  const label = compact ? harmony.shortLabel : harmony.label;
  ctx.font = `700 ${compact ? 9.5 : 10.5}px ${FONT_STACK}`;
  const labelW = ctx.measureText(label).width;

  // Progress bar track between hearts and label
  const barX = rect.x + 23;
  const barRight = rect.x + rect.w - labelW - 14;
  const barW = Math.max(18, barRight - barX);
  const barH = Math.min(8, Math.max(5.5, rect.h - 10));
  const barY = rect.y + (rect.h - barH) / 2;

  traceRoundedRect(ctx, barX, barY, barW, barH, barH / 2);
  ctx.fillStyle = '#EFE1CC';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(74, 53, 42, 0.45)';
  ctx.stroke();

  const fillW = Math.max(barH, barW * clamp(animFill, 0, 1));
  if (animFill > 0.02) {
    const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    grad.addColorStop(0, COOP_COLORS.you);
    grad.addColorStop(0.55, COOP_COLORS.her);
    grad.addColorStop(1, '#FFD65C');
    traceRoundedRect(ctx, barX, barY, Math.min(barW, fillW), barH, barH / 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // Right status pill text
  ctx.fillStyle = harmony.bonusPct >= 100 ? '#9C4D10' : harmony.active ? '#824628' : '#7D5C48';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w - 8, rect.y + rect.h / 2 + 0.5);

  if (harmony.bonusPct >= 100) {
    const pulse = 0.8 + Math.sin(elapsed * 7) * 0.25;
    drawSparkle(ctx, rect.x + rect.w - 3, rect.y + 2, 4.2 * pulse, '#FFE06E');
  }
  ctx.restore();
}

function createCoopSession(options, { sound = null, onPacket = null, getFocusPoint = null } = {}) {
  const raw = options && options.coop && typeof options.coop === 'object' ? options.coop : null;
  const enabled = Boolean(raw && raw.enabled);
  const role = raw && raw.role === 'guest' ? 'guest' : 'host';
  const isHost = role === 'host';
  const isGuest = role === 'guest';
  const myWho =
    raw && (raw.myWho === 'her' || raw.myWho === 'you')
      ? raw.myWho
      : isGuest
        ? 'her'
        : 'you';
  const partnerWho = myWho === 'you' ? 'her' : 'you';
  const partnerName =
    (raw && typeof raw.partnerName === 'string' && raw.partnerName.trim()) ||
    (typeof options?.partnerName === 'string' && options.partnerName.trim()) ||
    'Maya';
  const myName =
    (raw && typeof raw.myName === 'string' && raw.myName.trim()) ||
    (typeof options?.myName === 'string' && options.myName.trim()) ||
    (myWho === 'her' ? 'Her' : 'You');

  const partnerInitial = partnerName.trim().charAt(0).toUpperCase() || (partnerWho === 'her' ? 'M' : 'Y');
  let myInitial = myName.trim().charAt(0).toUpperCase() || (myWho === 'her' ? 'H' : 'Y');
  if (myInitial === partnerInitial) {
    myInitial = myWho === 'you' ? 'Y' : 'H';
  }

  const myColor = COOP_COLORS[myWho] || COOP_COLORS.you;
  const partnerColor = COOP_COLORS[partnerWho] || COOP_COLORS.her;
  const seed =
    raw && Number.isFinite(Number(raw.seed))
      ? (Number(raw.seed) >>> 0) || 1
      : (((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;

  const instanceId = `c_${Math.floor(Math.random() * 0x7fffffff).toString(36)}`;
  let destroyed = false;
  let elapsed = 0;

  // Local 20Hz cursor broadcast throttle
  let lastCursorSend = -1;
  let lastSentX = -999;
  let lastSentY = -999;
  let lastSentDown = false;
  let localFocus = { x: LOGICAL_W / 2, y: 180 };

  // Remote 60fps exponentially-smoothed Ghost Cursor
  const remoteCursor = {
    visible: false,
    x: LOGICAL_W / 2,
    y: 180,
    targetX: LOGICAL_W / 2,
    targetY: 180,
    down: false,
    lastHeard: -10,
  };

  const tapRipples = [];
  const cheerBursts = [];
  const cheerPulse = { heart: 0, nice: 0, here: 0, giggle: 0 };
  let harmonyFill = 0;

  function send(pkt) {
    if (!enabled || destroyed || !raw || typeof raw.send !== 'function' || !pkt) return;
    try {
      raw.send({ ...pkt, _cid: instanceId });
    } catch {
      // Ignore transport errors
    }
  }

  function spawnCheerBurst(kind, x, y, senderWho) {
    const def = COOP_CHEER_DEFS.find((c) => c.id === kind) || COOP_CHEER_DEFS[0];
    const isPartner = senderWho === partnerWho;
    const accent = senderWho === 'her' ? COOP_COLORS.her : senderWho === 'you' ? COOP_COLORS.you : def.accent;
    const fx = clamp(Number(x) || LOGICAL_W / 2, 46, LOGICAL_W - 46);
    const fy = clamp(Number(y) || 175, 72, 326);
    const tag = isPartner ? `${partnerInitial}: ${def.text}` : def.text;

    cheerPulse[def.id] = 0.28;

    const pieces = [];
    const count = def.id === 'here' ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (i % 2 === 0 ? 0.14 : -0.14);
      const spd = def.id === 'here' ? 32 + (i % 3) * 14 : 42 + (i % 4) * 18;
      pieces.push({
        kind: def.id,
        x: fx,
        y: fy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (def.id === 'heart' ? 36 : 24),
        size: 5 + (i % 3) * 1.4,
        color: i % 2 === 0 ? accent : def.id === 'nice' ? '#FFE270' : '#FFF4C8',
      });
    }

    cheerBursts.push({
      kind: def.id,
      x: fx,
      y: fy,
      text: tag,
      bg: def.bg,
      accent,
      age: 0,
      life: 1.25,
      pieces,
    });

    if (sound) {
      if (def.id === 'heart') sound.chime?.(5);
      else if (def.id === 'nice') sound.chime?.(6);
      else if (def.id === 'here') sound.pop?.();
      else sound.chime?.(4);
    }
  }

  function receive(pkt) {
    if (!enabled || destroyed || !pkt || typeof pkt !== 'object') return;
    if (pkt._cid && pkt._cid === instanceId) return;

    if (pkt.type === 'cursor') {
      const tx = clamp(Number(pkt.x) || 0, 0, LOGICAL_W);
      const ty = clamp(Number(pkt.y) || 0, 0, LOGICAL_H);
      const isDown = Boolean(pkt.down);
      if (!remoteCursor.visible) {
        remoteCursor.x = tx;
        remoteCursor.y = ty;
        remoteCursor.visible = true;
      }
      if (isDown && !remoteCursor.down) {
        tapRipples.push({
          x: tx,
          y: ty,
          age: 0,
          life: 0.46,
          color: partnerColor,
        });
      }
      remoteCursor.targetX = tx;
      remoteCursor.targetY = ty;
      remoteCursor.down = isDown;
      remoteCursor.lastHeard = elapsed;
      return;
    }

    if (pkt.type === 'cheer') {
      spawnCheerBurst(pkt.kind || 'heart', pkt.x, pkt.y, pkt.who || partnerWho);
      return;
    }

    if (typeof onPacket === 'function') {
      try {
        onPacket(pkt);
      } catch {
        // Ignore handler errors
      }
    }
  }

  let unsubOnEvent = null;
  if (enabled && raw && typeof raw.onEvent === 'function') {
    try {
      const maybeUnsub = raw.onEvent(receive);
      if (typeof maybeUnsub === 'function') {
        unsubOnEvent = maybeUnsub;
      }
    } catch {
      // Ignore subscription error
    }
  }

  function onLocalPointer(x, y, down = false) {
    if (!enabled || destroyed) return;
    const cx = clamp(Number(x) || 0, 0, LOGICAL_W);
    const cy = clamp(Number(y) || 0, 0, LOGICAL_H);
    if (cy < 368) {
      localFocus = { x: cx, y: cy };
    }
    const downChanged = Boolean(down) !== lastSentDown;
    const movedEnough = Math.hypot(cx - lastSentX, cy - lastSentY) >= 1.2;
    if (downChanged || (movedEnough && elapsed - lastCursorSend >= 0.05)) {
      lastCursorSend = elapsed;
      lastSentX = cx;
      lastSentY = cy;
      lastSentDown = Boolean(down);
      send({
        type: 'cursor',
        x: Math.round(cx * 10) / 10,
        y: Math.round(cy * 10) / 10,
        down: Boolean(down),
      });
    }
  }

  function hitCheerButton(pt) {
    if (!enabled || !pt) return null;
    for (const r of COOP_CHEER_RECTS) {
      if (pointInRect(pt.x, pt.y, r)) return r.id;
    }
    return null;
  }

  function handlePointerDown(pt) {
    if (!enabled || destroyed || !pt) return false;
    const cheerId = hitCheerButton(pt);
    if (!cheerId) return false;

    const focus =
      typeof getFocusPoint === 'function'
        ? getFocusPoint(localFocus) || localFocus
        : localFocus;
    const fx = Math.round(clamp(focus.x, 46, LOGICAL_W - 46) * 10) / 10;
    const fy = Math.round(clamp(focus.y, 76, 320) * 10) / 10;

    spawnCheerBurst(cheerId, fx, fy, myWho);
    send({
      type: 'cheer',
      kind: cheerId,
      x: fx,
      y: fy,
      who: myWho,
    });
    return true;
  }

  function update(dt, targetHarmonyFill = 0) {
    if (!enabled) return;
    elapsed += dt;

    // 60fps frame-rate-independent exponential smoothing for Ghost Cursor
    if (remoteCursor.visible) {
      const k = 1 - Math.exp(-18 * dt);
      remoteCursor.x = lerp(remoteCursor.x, remoteCursor.targetX, k);
      remoteCursor.y = lerp(remoteCursor.y, remoteCursor.targetY, k);
    }

    harmonyFill = lerp(harmonyFill, clamp(targetHarmonyFill, 0, 1), Math.min(1, dt * 8));

    for (const key of Object.keys(cheerPulse)) {
      if (cheerPulse[key] > 0) cheerPulse[key] = Math.max(0, cheerPulse[key] - dt);
    }

    for (let i = tapRipples.length - 1; i >= 0; i--) {
      tapRipples[i].age += dt;
      if (tapRipples[i].age >= tapRipples[i].life) tapRipples.splice(i, 1);
    }

    for (let i = cheerBursts.length - 1; i >= 0; i--) {
      const b = cheerBursts[i];
      b.age += dt;
      if (b.age >= b.life) {
        cheerBursts.splice(i, 1);
      } else {
        for (const p of b.pieces) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.94;
          p.vy += (p.kind === 'heart' ? -14 : 38) * dt;
        }
      }
    }
  }

  function renderOverlay(ctx) {
    if (!enabled) return;

    // 1. Floating Cheer Vector Sticker Bursts
    for (const b of cheerBursts) {
      const u = clamp(b.age / b.life, 0, 1);
      const alpha = u < 0.14 ? u / 0.14 : u > 0.72 ? (1 - u) / 0.28 : 1;

      if (b.kind === 'here') {
        // Expanding concentric beacon rings at focus point
        ctx.save();
        for (let ring = 0; ring < 2; ring++) {
          const ru = clamp((b.age - ring * 0.12) / 0.72, 0, 1);
          if (ru <= 0 || ru >= 1) continue;
          ctx.globalAlpha = (1 - ru) * 0.85;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 10 + easeOutCubic(ru) * 34, 0, Math.PI * 2);
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = b.accent;
          ctx.stroke();
        }
        ctx.restore();
      }

      for (const p of b.pieces) {
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        if (p.kind === 'heart') {
          drawHeart(ctx, p.x, p.y, p.size, p.color);
        } else if (p.kind === 'giggle') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.62, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = INK;
          ctx.stroke();
        } else {
          drawSparkle(ctx, p.x, p.y, p.size, p.color);
        }
        ctx.restore();
      }

      const scale = u < 0.18 ? lerp(0.65, 1.08, easeOutBack(u / 0.18)) : 1;
      const floatY = b.y - 16 - easeOutCubic(u) * 26;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(b.x, floatY);
      ctx.scale(scale, scale);
      ctx.font = `700 11.5px ${FONT_STACK}`;
      const tw = ctx.measureText(b.text).width;
      const bw = tw + 30;
      const bh = 23;
      traceRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 11.5);
      ctx.fillStyle = b.bg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawCheerIcon(ctx, b.kind, -bw / 2 + 12, 0, b.accent);
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.text, -bw / 2 + 22, 0.5);
      ctx.restore();
    }

    // 2. Partner Tap Ripples
    for (const r of tapRipples) {
      const u = clamp(r.age / r.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.85;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 9 + easeOutCubic(u) * 24, 0, Math.PI * 2);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = r.color;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r.x, r.y, 5 + easeOutCubic(u) * 14, 0, Math.PI * 2);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#FFFDF7';
      ctx.stroke();
      ctx.restore();
    }

    // 3. Partner 60fps Exponentially-Smoothed Ghost Cursor
    if (remoteCursor.visible) {
      const idleSec = elapsed - remoteCursor.lastHeard;
      const ghostAlpha = idleSec > 5 ? clamp(1 - (idleSec - 5) * 0.14, 0.35, 1) : 1;
      const ringR = remoteCursor.down ? 9.5 : 12.2;
      ctx.save();
      ctx.globalAlpha = ghostAlpha;

      // Soft translucent glow ring
      ctx.beginPath();
      ctx.arc(remoteCursor.x, remoteCursor.y, ringR + 4, 0, Math.PI * 2);
      ctx.fillStyle = partnerWho === 'her' ? 'rgba(242, 132, 146, 0.24)' : 'rgba(243, 162, 87, 0.24)';
      ctx.fill();

      // Main colored ring with espresso ink outline
      ctx.beginPath();
      ctx.arc(remoteCursor.x, remoteCursor.y, ringR, 0, Math.PI * 2);
      ctx.lineWidth = 4.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = partnerColor;
      ctx.stroke();

      // Crisp center focus dot
      ctx.beginPath();
      ctx.arc(remoteCursor.x, remoteCursor.y, remoteCursor.down ? 3.2 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = partnerColor;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Partner initial pill tag beside cursor (clamped inside canvas)
      const tagX = remoteCursor.x > LOGICAL_W - 34 ? remoteCursor.x - 16 : remoteCursor.x + 16;
      const tagY = remoteCursor.y < 30 ? remoteCursor.y + 14 : remoteCursor.y - 14;
      drawInitialPill(ctx, tagX, tagY, partnerInitial, partnerColor, 8.5, 0);
      ctx.restore();
    }

    // 4. Four Compact Hand-Inked Vector Cheer Pills (Bottom Co-Op Dock y: 373..395)
    for (const r of COOP_CHEER_RECTS) {
      const def = COOP_CHEER_DEFS.find((c) => c.id === r.id);
      const pulse = cheerPulse[r.id] > 0 ? 1 + Math.sin((cheerPulse[r.id] / 0.28) * Math.PI) * 0.08 : 1;
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.scale(pulse, pulse);
      ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));

      traceRoundedRect(ctx, r.x, r.y + 1.8, r.w, r.h, 11);
      ctx.fillStyle = 'rgba(74, 53, 42, 0.2)';
      ctx.fill();

      traceRoundedRect(ctx, r.x, r.y, r.w, r.h, 11);
      ctx.fillStyle = cheerPulse[r.id] > 0 ? '#FFE89B' : def.bg;
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = INK;
      ctx.stroke();

      traceRoundedRect(ctx, r.x + 2, r.y + 1.5, r.w - 4, r.h * 0.42, 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.fill();

      drawCheerIcon(ctx, def.id, r.x + 13.5, r.y + r.h / 2, def.accent);

      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.label, r.x + 24, r.y + r.h / 2 + 0.5);
      ctx.restore();
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (typeof unsubOnEvent === 'function') {
      try {
        unsubOnEvent();
      } catch {
        // Ignore unsubscribe error
      }
      unsubOnEvent = null;
    }
  }

  return {
    enabled,
    role,
    isHost,
    isGuest,
    myWho,
    partnerWho,
    partnerName,
    myInitial,
    partnerInitial,
    myColor,
    partnerColor,
    seed,
    get harmonyFill() {
      return harmonyFill;
    },
    send,
    receive,
    onLocalPointer,
    hitCheerButton,
    handlePointerDown,
    update,
    renderOverlay,
    destroy,
  };
}

// ============================================================================
// GAME 1 (HERO): TROPICAL DURIAN DROP (startDurianGame + startPastryJarGame)
// ============================================================================

export function startDurianGame(canvas, options = {}) {
  initSprites();

  const sound = options.sound || null;
  const coopOpt = options && options.coop && typeof options.coop === 'object' ? options.coop : null;
  const coopEnabled = Boolean(coopOpt && coopOpt.enabled);
  const coopIsGuest = coopEnabled && coopOpt.role === 'guest';
  const partnerName =
    (coopOpt && typeof coopOpt.partnerName === 'string' && coopOpt.partnerName.trim()) ||
    options.partnerName ||
    'Maya';
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;

  const ctx = canvas.getContext('2d');
  let dpr = setupHighDpiCanvas(canvas);

  // 296px wide woven-rim glass/rattan basket on 340x400 canvas
  const BASKET_LEFT = 22;
  const BASKET_RIGHT = 318; // 296px interior width
  const BASKET_RIM_Y = 74;
  const DANGER_Y = 82;
  const BASKET_BOTTOM = coopEnabled ? 334 : 350;
  const CORNER_R = 24;

  // Physics constants (6 substeps per 1/60s fixed step)
  const FIXED_DT = 1 / 60;
  const SUBSTEPS = 6;
  const GRAVITY = 780;
  const MU_FRUIT = 0.18;
  const MU_FLOOR = 0.21;
  const MU_WALL = 0.14;
  const DROP_IMMUNITY = 0.9;
  const OVERFLOW_LIMIT = 2.0;
  const RIBBON_DURATION = 0.95;
  const PERSONAL_COOLDOWN = coopEnabled ? 0.85 : 0.34;
  const SNAP_INTERVAL = 1 / 15; // 15Hz Host snapshots

  // Clickable canvas booster buttons (bottom rattan counter strip)
  const BOOSTER_RECTS = coopEnabled
    ? {
        shake:   { x: 10,  y: 342, w: 102, h: 26 },
        spoon:   { x: 119, y: 342, w: 102, h: 26 },
        rainbow: { x: 228, y: 342, w: 102, h: 26 },
      }
    : {
        shake:   { x: 10,  y: 362, w: 102, h: 31 },
        spoon:   { x: 119, y: 362, w: 102, h: 31 },
        rainbow: { x: 228, y: 362, w: 102, h: 31 },
      };

  const HARMONY_RECT = { x: 196, y: 39, w: 136, h: 19 };
  const NEXT_BUBBLE_RECT = { x: 259, y: 4, w: 73, h: 32 };

  const durianJuice = createJuiceState();
  const durianFever = createFeverState();
  const durianParticles = createParticlePool();
  const durianPopups = [];

  let destroyed = false;
  let completed = false;
  let rafId = 0;
  let lastTime = 0;
  let accumulator = 0;
  let elapsed = 0;

  let phase = 'play'; // 'play' | 'tying' | 'done'
  let bodies = [];
  let nextBodyId = 1;

  let score = 0;
  let drops = 0;
  let hostDrops = 0;
  let guestDrops = 0;
  let highestTier = 1;
  let reachedDurian = false;
  let jackpotCount = 0;

  // Chain reaction combo tracker
  let chainCombo = 0;
  let chainTimer = 0;

  // Shared Co-Op Booster charges
  let shakeCharges = 2;
  let spoonCharges = 1;
  let rainbowCharges = 1;
  let spoonMode = false;

  // Basket shake animation state
  let shakeTimer = 0;
  let shakeDuration = 0.55;
  let shakeOffsetX = 0;

  // Forgiving top twine overflow state
  let overflowTimer = 0;
  let autoRescueUsed = false;
  let ribbonTimer = 0;

  // Co-Op sync timers & counters
  let snapTimer = 0;
  let snapSeq = 0;
  let lastSnapSeq = 0;
  let lastAimSendTime = -1;
  let lastAimSentX = -999;
  let guestDropPendingTimer = 0;
  let guestFinishFallback = -1;
  let pressedCoopUi = false;

  // Held & next fruit drop pool (T1..T5)
  function pickSpawnTier(dropIndex) {
    const r = Math.random();
    if (dropIndex < 2) return r < 0.62 ? 1 : 2;
    if (dropIndex < 4) {
      if (r < 0.44) return 1;
      if (r < 0.80) return 2;
      return 3;
    }
    if (dropIndex < 8 && highestTier < 5) {
      if (r < 0.34) return 1;
      if (r < 0.64) return 2;
      if (r < 0.86) return 3;
      return 4;
    }
    if (r < 0.28) return 1;
    if (r < 0.54) return 2;
    if (r < 0.75) return 3;
    if (r < 0.90) return 4;
    return 5;
  }

  function makePlayerSlot(initialX) {
    return {
      aimX: initialX,
      targetAimX: initialX,
      heldTier: pickSpawnTier(0),
      nextTier: pickSpawnTier(1),
      holdingRainbow: false,
      savedTierBeforeRainbow: 1,
      swapUsed: false,
      cooldown: 0,
      popAnim: 1,
    };
  }

  const hostSlot = makePlayerSlot(coopEnabled ? 132 : LOGICAL_W / 2);
  const guestSlot = makePlayerSlot(208);
  const mySlot = coopIsGuest ? guestSlot : hostSlot;
  const partnerSlot = coopIsGuest ? hostSlot : guestSlot;

  let pointerHover = { x: LOGICAL_W / 2, y: 200, active: false };
  let isAiming = false;
  let pressedBooster = null;

  // Visual effects
  const clouds = [];
  const particles = [];
  const badges = [];
  const confetti = [];
  const scoopFx = [];
  let partnerBanner = null; // { text, age, life, bg, color }

  const abortCtrl = new AbortController();
  let coop = null;

  function getTierDef(tier) {
    return DURIAN_TIERS[clamp(tier - 1, 0, DURIAN_TIERS.length - 1)];
  }

  function getSlotRadius(slot) {
    return slot.holdingRainbow ? 16 : getTierDef(slot.heldTier).r;
  }

  function getSlotDropY(slot) {
    const r = getSlotRadius(slot);
    return clamp(60 + Math.max(0, r - 22) * 0.45, 56, 68);
  }

  function clampAimXForSlot(slot, x) {
    const r = getSlotRadius(slot);
    return clamp(x, BASKET_LEFT + r + 5, BASKET_RIGHT - r - 5);
  }

  function emitProgress() {
    if (destroyed || !onProgress) return;
    const bestName = getTierDef(highestTier).name;
    const harmony = coopEnabled ? computeHarmony(hostDrops, guestDrops) : null;
    try {
      onProgress({
        score,
        drops,
        highestTier,
        canCollectEarly: drops >= 5,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        statusText: harmony && harmony.active
          ? `Best: ${bestName}, Score: ${score} (${harmony.shortLabel})`
          : `Best: ${bestName}, Score: ${score}`,
      });
    } catch {
      // Ignore host callback error
    }
  }

  function recordTier(tier) {
    if (tier > highestTier) {
      highestTier = tier;
    }
    if (tier >= 10) {
      reachedDurian = true;
    }
  }

  function spawnCloudBurst(x, y, baseR, tint = '#FFFDF6') {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 28 + Math.random() * 48;
      clouds.push({
        x: x + Math.cos(ang) * baseR * 0.28,
        y: y + Math.sin(ang) * baseR * 0.28,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 10,
        r: 6 + Math.random() * 7,
        color: tint,
        age: 0,
        life: 0.44 + Math.random() * 0.18,
      });
    }
  }

  function spawnSparkles(x, y, count = 8, palette = ['#FFE37A', '#FFF6C8', '#F498A8']) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 44 + Math.random() * 88;
      particles.push({
        type: i % 3 === 0 ? 'heart' : 'sparkle',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 42,
        size: 5 + Math.random() * 4.5,
        age: 0,
        life: 0.62 + Math.random() * 0.34,
        color: palette[i % palette.length],
      });
    }
  }

  function spawnGoldConfetti(x, y, count = 26) {
    const colors = ['#FFD854', '#A6CA56', '#F48A9E', '#FFF6C4', '#8FD4E8'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 75 + Math.random() * 145;
      confetti.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 85,
        w: 5 + Math.random() * 5,
        h: 3.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        age: 0,
        life: 1.15 + Math.random() * 0.55,
      });
    }
  }

  function applyRadialMergeImpulse(mx, my, newR, newTier, excludeId) {
    const reach = newR * 2.1 + 14;
    for (const other of bodies) {
      if (other.id === excludeId) continue;
      const dx = other.x - mx;
      const dy = other.y - my;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01 && dist < reach) {
        const falloff = 1 - dist / reach;
        const nx = dx / dist;
        const ny = dy / dist;
        const mag = Math.min(185, (112 + newTier * 7) * falloff);
        other.vx += nx * mag;
        other.vy += ny * mag * 0.65 - 16 * falloff;
        other.omega += nx * (2.6 * falloff);
      }
    }
  }

  function broadcastDurianSnap() {
    if (!coop || !coop.enabled || !coop.isHost || destroyed) return;
    snapSeq += 1;
    coop.send({
      type: 'durian_snap',
      seq: snapSeq,
      phase,
      score,
      drops,
      hostDrops,
      guestDrops,
      highestTier,
      reachedDurian,
      overflowTimer: Math.round(overflowTimer * 100) / 100,
      autoRescueUsed,
      shakeCharges,
      spoonCharges,
      rainbowCharges,
      host: {
        aimX: Math.round(hostSlot.aimX * 10) / 10,
        heldTier: hostSlot.heldTier,
        nextTier: hostSlot.nextTier,
        holdingRainbow: hostSlot.holdingRainbow,
        cooldown: Math.round(hostSlot.cooldown * 100) / 100,
      },
      guest: {
        aimX: Math.round(guestSlot.aimX * 10) / 10,
        heldTier: guestSlot.heldTier,
        nextTier: guestSlot.nextTier,
        holdingRainbow: guestSlot.holdingRainbow,
        cooldown: Math.round(guestSlot.cooldown * 100) / 100,
      },
      bodies: bodies.map((b) => [
        b.id,
        b.tier,
        b.isRainbow ? 1 : 0,
        Math.round(b.x * 10) / 10,
        Math.round(b.y * 10) / 10,
        Math.round(b.angle * 100) / 100,
        Math.round(b.vx),
        Math.round(b.vy),
      ]),
    });
  }

  function sendDurianCue(payload) {
    if (!coop || !coop.enabled || !coop.isHost || destroyed) return;
    coop.send({ type: 'durian_cue', ...payload });
  }

  function sendLocalAim(force = false) {
    if (!coop || !coop.enabled || destroyed) return;
    const ax = Math.round(clampAimXForSlot(mySlot, mySlot.aimX) * 10) / 10;
    if (!force && (elapsed - lastAimSendTime < 0.05 || Math.abs(ax - lastAimSentX) < 1.2)) return;
    lastAimSendTime = elapsed;
    lastAimSentX = ax;
    coop.send({ type: 'durian_aim', x: ax });
  }

  function applyDurianSnap(pkt) {
    if (!coop || !coop.isGuest || !pkt) return;
    const seq = Number(pkt.seq) || 0;
    if (seq > 0 && seq <= lastSnapSeq) return;
    lastSnapSeq = seq;

    if (typeof pkt.score === 'number') score = pkt.score;
    if (typeof pkt.drops === 'number') drops = pkt.drops;
    if (typeof pkt.hostDrops === 'number') hostDrops = pkt.hostDrops;
    if (typeof pkt.guestDrops === 'number') guestDrops = pkt.guestDrops;
    if (typeof pkt.highestTier === 'number') highestTier = pkt.highestTier;
    if (typeof pkt.reachedDurian === 'boolean') reachedDurian = pkt.reachedDurian;
    if (typeof pkt.overflowTimer === 'number') overflowTimer = pkt.overflowTimer;
    if (typeof pkt.autoRescueUsed === 'boolean') autoRescueUsed = pkt.autoRescueUsed;
    if (typeof pkt.shakeCharges === 'number') shakeCharges = pkt.shakeCharges;
    if (typeof pkt.spoonCharges === 'number') spoonCharges = pkt.spoonCharges;
    if (typeof pkt.rainbowCharges === 'number') rainbowCharges = pkt.rainbowCharges;

    if (pkt.host && typeof pkt.host === 'object') {
      if (typeof pkt.host.aimX === 'number') hostSlot.targetAimX = pkt.host.aimX;
      if (typeof pkt.host.heldTier === 'number') hostSlot.heldTier = pkt.host.heldTier;
      if (typeof pkt.host.nextTier === 'number') hostSlot.nextTier = pkt.host.nextTier;
      hostSlot.holdingRainbow = Boolean(pkt.host.holdingRainbow);
      if (typeof pkt.host.cooldown === 'number') hostSlot.cooldown = pkt.host.cooldown;
    }

    if (pkt.guest && typeof pkt.guest === 'object') {
      const prevHeld = guestSlot.heldTier;
      const prevRainbow = guestSlot.holdingRainbow;
      if (typeof pkt.guest.heldTier === 'number') guestSlot.heldTier = pkt.guest.heldTier;
      if (typeof pkt.guest.nextTier === 'number') guestSlot.nextTier = pkt.guest.nextTier;
      guestSlot.holdingRainbow = Boolean(pkt.guest.holdingRainbow);
      if (typeof pkt.guest.cooldown === 'number') {
        if (pkt.guest.cooldown > 0) {
          guestDropPendingTimer = 0;
          guestSlot.cooldown = pkt.guest.cooldown;
        } else if (guestDropPendingTimer <= 0) {
          guestSlot.cooldown = 0;
        }
      }
      if (guestSlot.heldTier !== prevHeld || guestSlot.holdingRainbow !== prevRainbow) {
        guestSlot.popAnim = 0;
        guestSlot.aimX = clampAimXForSlot(guestSlot, guestSlot.aimX);
      }
    }

    if (Array.isArray(pkt.bodies)) {
      const existing = new Map();
      for (const b of bodies) existing.set(b.id, b);
      const nextBodies = [];
      for (const row of pkt.bodies) {
        if (!Array.isArray(row) || row.length < 6) continue;
        const id = row[0];
        const tier = row[1];
        const isRainbow = Boolean(row[2]);
        const x = row[3];
        const y = row[4];
        const angle = row[5];
        const vx = row[6] || 0;
        const vy = row[7] || 0;
        const r = isRainbow ? 16 : getTierDef(tier).r;

        const prev = existing.get(id);
        if (prev) {
          prev.tier = tier;
          prev.isRainbow = isRainbow;
          prev.r = r;
          prev.targetX = x;
          prev.targetY = y;
          prev.targetAngle = angle;
          prev.vx = vx;
          prev.vy = vy;
          nextBodies.push(prev);
        } else {
          nextBodies.push({
            id,
            tier,
            isRainbow,
            r,
            x,
            y,
            targetX: x,
            targetY: y,
            angle,
            targetAngle: angle,
            vx,
            vy,
            omega: 0,
            age: 0.4,
            mergeLock: 0,
            popTimer: tier > 1 ? 0.0001 : 0,
            popDuration: tier > 1 ? 0.24 : 0,
          });
        }
      }
      bodies = nextBodies;
    }

    if (pkt.phase === 'tying' && phase === 'play') {
      beginHarvestWrap(true);
    }
    emitProgress();
  }

  function handleDurianCue(pkt) {
    if (!coop || !coop.isGuest || !pkt) return;
    const cue = pkt.cue;
    if (cue === 'drop') {
      if (pkt.isRainbow) sound?.chime?.(5);
      else sound?.woodClick?.();
      return;
    }
    if (cue === 'merge') {
      const mx = Number(pkt.x) || LOGICAL_W / 2;
      const my = Number(pkt.y) || 200;
      const mr = Number(pkt.r) || 26;
      const newTier = Number(pkt.tier) || 2;
      const combo = Number(pkt.chainCombo) || 1;
      if (pkt.isJackpot) {
        sound?.celebrate?.();
        spawnCloudBurst(mx, my, 64, '#FFF8D4');
        spawnSparkles(mx, my, 18, ['#FFD854', '#FFF6C8', '#A6CA56']);
        spawnGoldConfetti(mx, my, 42);
        badges.push({
          text: 'TWIN DURIAN JACKPOT! +800',
          x: LOGICAL_W / 2,
          y: clamp(my - 20, 120, 260),
          bg: '#FFF1B8',
          color: '#854508',
          age: 0,
          life: 1.8,
          fontSize: 13,
        });
        partnerBanner = {
          text: `${partnerName}: Twin Durian Jackpot!`,
          age: 0,
          life: 2.8,
          bg: '#FFF4C4',
          color: '#824B0E',
        };
      } else if (pkt.isRainbowKing) {
        sound?.celebrate?.();
        spawnGoldConfetti(mx, my, 26);
        badges.push({
          text: 'Royal Glow! +400',
          x: clamp(mx, 82, LOGICAL_W - 82),
          y: my - 36,
          bg: '#FFF4C4',
          color: '#8C4D10',
          age: 0,
          life: 1.3,
        });
      } else if (pkt.isRainbowMerge) {
        sound?.chime?.(Math.min(7, combo + 1));
        spawnCloudBurst(mx, my, mr, '#FFF4FA');
        spawnSparkles(mx, my, 12, ['#FFA6C1', '#FFE680', '#9BE5A5', '#9BD4FA']);
        badges.push({
          text: pkt.label || `Rainbow +${pkt.pts || 0}`,
          x: clamp(mx, 76, LOGICAL_W - 76),
          y: my - mr * 0.65,
          bg: '#FFF3FA',
          color: '#823D6E',
          age: 0,
          life: 1.15,
        });
        if (newTier === 10) {
          sound?.celebrate?.();
          spawnGoldConfetti(mx, my, 32);
          partnerBanner = {
            text: 'MUSANG KING DURIAN CROWNED!',
            age: 0,
            life: 2.8,
            bg: '#FFF4C4',
            color: '#824B0E',
          };
        }
      } else {
        sound?.chime?.(Math.min(7, Math.max(0, combo - 1)));
        spawnCloudBurst(mx, my, mr);
        spawnSparkles(mx, my, newTier >= 7 ? 11 : 7);
        badges.push({
          text: pkt.label || `+${pkt.pts || 0}`,
          x: clamp(mx, 80, LOGICAL_W - 80),
          y: my - mr * 0.6,
          bg: newTier === 10 || combo >= 2 ? '#FFF4C8' : '#FFFDF6',
          color: newTier === 10 || combo >= 2 ? '#8E4E10' : INK,
          age: 0,
          life: newTier === 10 ? 1.5 : 1.0,
          fontSize: newTier === 10 ? 13 : 12,
        });
        if (newTier === 10) {
          sound?.celebrate?.();
          spawnGoldConfetti(mx, my, 34);
          partnerBanner = {
            text: 'MUSANG KING DURIAN CROWNED!',
            age: 0,
            life: 3.0,
            bg: '#FFF4C4',
            color: '#824B0E',
          };
        }
      }
      return;
    }
    if (cue === 'shake') {
      const isAuto = Boolean(pkt.isAutoRescue);
      shakeDuration = isAuto ? 0.65 : 0.55;
      shakeTimer = shakeDuration;
      spoonMode = false;
      sound?.paper?.();
      sound?.pop?.();
      if (isAuto) sound?.bell?.();
      if (Array.isArray(pkt.popped)) {
        for (const p of pkt.popped) {
          spawnCloudBurst(p.x, p.y, p.r || 15);
          spawnSparkles(p.x, p.y, 7, ['#FFE37A', '#A8DC66', '#FFF8DC']);
          badges.push({
            text: '+22 Coins Pop!',
            x: clamp(p.x, 70, LOGICAL_W - 70),
            y: p.y - 10,
            bg: '#FFF6D4',
            color: '#945212',
            age: 0,
            life: 1.0,
            fontSize: 11.5,
          });
        }
      }
      const actor = pkt.byWho === coop.myWho ? 'You' : partnerName;
      partnerBanner = {
        text: isAuto
          ? `${partnerName} shook the basket to make room!`
          : `${actor} shook the shared basket!`,
        age: 0,
        life: 2.3,
        bg: '#FFF8DF',
        color: '#804917',
      };
      return;
    }
    if (cue === 'spoon') {
      const sx = Number(pkt.x) || LOGICAL_W / 2;
      const sy = Number(pkt.y) || 200;
      const sr = Number(pkt.r) || 20;
      spoonMode = false;
      sound?.pop?.();
      sound?.chime?.(4);
      spawnCloudBurst(sx, sy, sr);
      spawnSparkles(sx, sy, 10, ['#FFE37A', '#FFFFFF', '#F6A8B8']);
      scoopFx.push({ x: sx, y: sy, age: 0, life: 0.55 });
      badges.push({
        text: 'Scooped! +18',
        x: clamp(sx, 70, LOGICAL_W - 70),
        y: sy - 14,
        bg: '#FFF9E8',
        color: '#7E4A1D',
        age: 0,
        life: 1.0,
      });
      return;
    }
    if (cue === 'rainbow') {
      const rx = Number(pkt.x) || LOGICAL_W / 2;
      const ry = Number(pkt.y) || 60;
      sound?.chime?.(6);
      spawnSparkles(rx, ry, 10, ['#FFA6C1', '#FFE680', '#9BE5A5', '#9BD4FA']);
      const actor = pkt.byWho === coop.myWho ? 'Your' : `${partnerName}'s`;
      partnerBanner = {
        text: `${actor} Rainbow Dew ready!`,
        age: 0,
        life: 2.0,
        bg: '#FFF6FB',
        color: '#7C3E68',
      };
      return;
    }
    if (cue === 'wrap') {
      if (typeof pkt.reachedDurian === 'boolean') reachedDurian = pkt.reachedDurian;
      beginHarvestWrap(true);
      return;
    }
    if (cue === 'complete') {
      if (typeof pkt.score === 'number') score = pkt.score;
      if (typeof pkt.highestTier === 'number') highestTier = pkt.highestTier;
      if (typeof pkt.reachedDurian === 'boolean') reachedDurian = pkt.reachedDurian;
      if (typeof pkt.hostDrops === 'number') hostDrops = pkt.hostDrops;
      if (typeof pkt.guestDrops === 'number') guestDrops = pkt.guestDrops;
      completeGame(true);
    }
  }

  function handleDurianPacket(pkt) {
    if (!coop || !coop.enabled || destroyed || !pkt) return;
    if (pkt.type === 'durian_aim') {
      if (typeof pkt.x === 'number') {
        partnerSlot.targetAimX = clampAimXForSlot(partnerSlot, pkt.x);
      }
      return;
    }
    if (coop.isGuest) {
      if (pkt.type === 'durian_snap') applyDurianSnap(pkt);
      else if (pkt.type === 'durian_cue') handleDurianCue(pkt);
      return;
    }
    // Host handles Guest requests authoritatively
    if (pkt.type === 'durian_sync_req') {
      broadcastDurianSnap();
      return;
    }
    if (pkt.type === 'durian_drop') {
      if (phase !== 'play' || guestSlot.cooldown > 0) return;
      if (typeof pkt.x === 'number') {
        guestSlot.aimX = clampAimXForSlot(guestSlot, pkt.x);
        guestSlot.targetAimX = guestSlot.aimX;
      }
      dropFruitForSlot(guestSlot, 'guest');
      return;
    }
    if (pkt.type === 'durian_booster') {
      if (phase !== 'play') return;
      if (pkt.booster === 'shake') {
        triggerBasketShake(false, 'guest');
      } else if (pkt.booster === 'spoon') {
        tryScoopAuthoritative(pkt.bodyId, pkt.x, pkt.y, 'guest');
      } else if (pkt.booster === 'rainbow') {
        activateRainbowForSlot(guestSlot, 'guest');
      } else if (pkt.booster === 'swap') {
        swapHeldAndNext(guestSlot);
      }
      return;
    }
    if (pkt.type === 'durian_finish') {
      beginHarvestWrap(false);
    }
  }

  function beginHarvestWrap(fromRemote = false) {
    if (destroyed || completed || phase !== 'play') return;
    phase = 'tying';
    ribbonTimer = 0;
    isAiming = false;
    spoonMode = false;
    sound?.syrup?.();
    sound?.chime?.(7);
    spawnSparkles(LOGICAL_W / 2, DANGER_Y + 4, 14);
    if (coop && coop.enabled && coop.isHost && !fromRemote) {
      sendDurianCue({ cue: 'wrap', reachedDurian });
      broadcastDurianSnap();
    }
  }

  function completeGame(fromRemote = false) {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';
    const bestName = getTierDef(highestTier).name;
    const baseCoins = Math.min(60, 26 + Math.floor(score / 45));
    const harmony = coopEnabled ? computeHarmony(hostDrops, guestDrops) : null;
    const coins = harmony ? Math.round(baseCoins * harmony.multiplier) : baseCoins;
    if (coop && coop.enabled && coop.isHost && !fromRemote) {
      sendDurianCue({
        cue: 'complete',
        score,
        highestTier,
        reachedDurian,
        hostDrops,
        guestDrops,
      });
    }
    try {
      onComplete?.({
        gameId: 'durian',
        title: reachedDurian ? 'MUSANG KING DURIAN!' : 'Tropical Basket Packed!',
        coins,
        baseCoins,
        coop: coopEnabled,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        harmonyMultiplier: harmony ? harmony.multiplier : 1,
        berries: highestTier >= 6 ? 3 : 2,
        yarn: highestTier >= 8 ? 1 : 0,
        oak: 1,
        score,
        highestTier,
        highestFruit: bestName,
        unlockedDurianCrown: highestTier >= 10,
        hadFever: durianFever.triggeredCount > 0,
        summary: harmony && harmony.active
          ? `Biggest Fruit: ${bestName}, Score ${score}, ${harmony.label}`
          : `Biggest Fruit: ${bestName}, Score ${score}`,
      });
    } catch {
      // Ignore host callback error
    }
  }

  // ---- Boosters ----

  function triggerBasketShake(isAutoRescue = false, actorRole = 'host') {
    if (phase !== 'play') return;
    if (coopEnabled && coopIsGuest && !isAutoRescue) {
      if (shakeCharges <= 0 || shakeTimer > 0.08) return;
      coop.send({ type: 'durian_booster', booster: 'shake' });
      return;
    }
    if (!isAutoRescue) {
      if (shakeCharges <= 0 || shakeTimer > 0.08) return;
      shakeCharges -= 1;
      if (coopEnabled) {
        if (actorRole === 'guest') guestDrops += 1;
        else hostDrops += 1;
      }
    }

    shakeDuration = isAutoRescue ? 0.65 : 0.55;
    shakeTimer = shakeDuration;
    spoonMode = false;
    sound?.paper?.();
    sound?.pop?.();

    // Jostle every fruit inside to unlock stuck pockets & trigger merges
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const dir = i % 2 === 0 ? 1 : -1;
      b.vx += dir * (85 + Math.random() * 65);
      b.vy -= isAutoRescue ? 70 + Math.random() * 65 : 55 + Math.random() * 60;
      b.omega += dir * (3.5 + Math.random() * 3.5);
    }

    // Pop up to 2 smallest T1-T2 berries (or up to 3 T1-T3 on auto-rescue) into bonus coins/score!
    const maxTierPop = isAutoRescue ? 3 : 2;
    const maxPopCount = isAutoRescue ? 3 : 2;
    const smallCandidates = bodies
      .filter((b) => !b.isRainbow && b.tier <= maxTierPop)
      .sort((a, b) => (isAutoRescue ? a.y - b.y : a.tier - b.tier || a.y - b.y));

    const toPop = smallCandidates.slice(0, maxPopCount);
    const poppedMeta = [];
    if (toPop.length > 0) {
      const popIds = new Set(toPop.map((b) => b.id));
      bodies = bodies.filter((b) => !popIds.has(b.id));
      for (const popped of toPop) {
        score += 22;
        poppedMeta.push({ x: Math.round(popped.x), y: Math.round(popped.y), r: popped.r });
        spawnCloudBurst(popped.x, popped.y, popped.r);
        spawnSparkles(popped.x, popped.y, 7, ['#FFE37A', '#A8DC66', '#FFF8DC']);
        badges.push({
          text: '+22 Coins Pop!',
          x: clamp(popped.x, 70, LOGICAL_W - 70),
          y: popped.y - 10,
          bg: '#FFF6D4',
          color: '#945212',
          age: 0,
          life: 1.0,
          fontSize: 11.5,
        });
      }
    }

    if (isAutoRescue) {
      // Gently nudge any still-high fruits down a hair so stack settles clearly below twine
      for (const b of bodies) {
        if (b.y - b.r < DANGER_Y + 8) {
          b.vy = Math.max(b.vy, 30);
        }
      }
      overflowTimer = 0;
      sound?.bell?.();
    }

    const byWho = coopEnabled
      ? actorRole === 'guest'
        ? coop.partnerWho
        : coop.myWho
      : 'her';
    const actorLabel = coopEnabled && actorRole === 'host' ? 'You' : partnerName;
    partnerBanner = {
      text: isAutoRescue
        ? `${partnerName} shook the basket to make room!`
        : coopEnabled
          ? `${actorLabel} shook the shared basket!`
          : `${partnerName}'s Shake! Jostled the fruit!`,
      age: 0,
      life: 2.3,
      bg: '#FFF8DF',
      color: '#804917',
    };
    if (coopEnabled && !coopIsGuest) {
      sendDurianCue({ cue: 'shake', isAutoRescue, popped: poppedMeta, byWho });
      broadcastDurianSnap();
    }
    emitProgress();
  }

  function toggleSpoonBooster() {
    if (phase !== 'play') return;
    if (spoonMode) {
      spoonMode = false;
      sound?.woodClick?.();
      return;
    }
    if (spoonCharges <= 0 || bodies.length === 0) return;
    spoonMode = true;
    sound?.woodClick?.();
  }

  function tryScoopAuthoritative(bodyId, px, py, actorRole = 'host') {
    if (spoonCharges <= 0) return false;
    let target = null;
    if (bodyId != null) {
      target = bodies.find((b) => b.id === bodyId) || null;
    }
    if (!target && typeof px === 'number' && typeof py === 'number') {
      let bestDist = Infinity;
      for (const b of bodies) {
        const d = Math.hypot(b.x - px, b.y - py);
        if (d <= b.r + 14 && d < bestDist) {
          bestDist = d;
          target = b;
        }
      }
    }
    if (!target) return false;

    bodies = bodies.filter((b) => b.id !== target.id);
    spoonCharges -= 1;
    if (actorRole === 'host') spoonMode = false;
    if (coopEnabled) {
      if (actorRole === 'guest') guestDrops += 1;
      else hostDrops += 1;
    }
    score += 18;
    sound?.pop?.();
    sound?.chime?.(4);
    spawnCloudBurst(target.x, target.y, target.r);
    spawnSparkles(target.x, target.y, 10, ['#FFE37A', '#FFFFFF', '#F6A8B8']);
    scoopFx.push({ x: target.x, y: target.y, age: 0, life: 0.55 });
    badges.push({
      text: 'Scooped! +18',
      x: clamp(target.x, 70, LOGICAL_W - 70),
      y: target.y - 14,
      bg: '#FFF9E8',
      color: '#7E4A1D',
      age: 0,
      life: 1.0,
    });
    if (coopEnabled && !coopIsGuest) {
      const byWho = actorRole === 'guest' ? coop.partnerWho : coop.myWho;
      sendDurianCue({ cue: 'spoon', x: Math.round(target.x), y: Math.round(target.y), r: target.r, byWho });
      broadcastDurianSnap();
    }
    emitProgress();
    return true;
  }

  function tryScoopAt(px, py) {
    if (!spoonMode || spoonCharges <= 0) return false;
    let target = null;
    let bestDist = Infinity;
    for (const b of bodies) {
      const d = Math.hypot(b.x - px, b.y - py);
      if (d <= b.r + 12 && d < bestDist) {
        bestDist = d;
        target = b;
      }
    }
    if (!target) return false;
    if (coopEnabled && coopIsGuest) {
      spoonMode = false;
      coop.send({
        type: 'durian_booster',
        booster: 'spoon',
        bodyId: target.id,
        x: Math.round(px),
        y: Math.round(py),
      });
      return true;
    }
    return tryScoopAuthoritative(target.id, px, py, 'host');
  }

  function activateRainbowForSlot(slot, actorRole = 'host') {
    if (phase !== 'play') return;
    if (rainbowCharges <= 0 || slot.holdingRainbow) return;
    rainbowCharges -= 1;
    slot.savedTierBeforeRainbow = slot.heldTier;
    slot.holdingRainbow = true;
    if (actorRole === 'host') spoonMode = false;
    slot.popAnim = 0;
    slot.aimX = clampAimXForSlot(slot, slot.aimX);
    if (coopEnabled) {
      if (actorRole === 'guest') guestDrops += 1;
      else hostDrops += 1;
    }
    const ry = getSlotDropY(slot);
    sound?.chime?.(6);
    spawnSparkles(slot.aimX, ry, 10, ['#FFA6C1', '#FFE680', '#9BE5A5', '#9BD4FA']);
    partnerBanner = {
      text: coopEnabled && actorRole === 'guest'
        ? `${partnerName}'s Rainbow Dew ready!`
        : 'Rainbow Dew ready! Promotes any fruit!',
      age: 0,
      life: 2.0,
      bg: '#FFF6FB',
      color: '#7C3E68',
    };
    if (coopEnabled && !coopIsGuest) {
      const byWho = actorRole === 'guest' ? coop.partnerWho : coop.myWho;
      sendDurianCue({ cue: 'rainbow', slotRole: actorRole, x: Math.round(slot.aimX), y: Math.round(ry), byWho });
      broadcastDurianSnap();
    }
  }

  function activateRainbowBooster() {
    if (phase !== 'play') return;
    if (rainbowCharges <= 0 || mySlot.holdingRainbow) return;
    if (coopEnabled && coopIsGuest) {
      spoonMode = false;
      coop.send({ type: 'durian_booster', booster: 'rainbow' });
      return;
    }
    activateRainbowForSlot(hostSlot, 'host');
  }

  function swapHeldAndNext(slot) {
    if (!slot || phase !== 'play' || slot.holdingRainbow || slot.swapUsed || slot.cooldown > 0.14) return false;
    const prevHeld = slot.heldTier;
    slot.heldTier = slot.nextTier;
    slot.nextTier = prevHeld;
    slot.swapUsed = true;
    slot.popAnim = 0;
    slot.aimX = clampAimXForSlot(slot, slot.aimX);
    sound?.woodClick?.();
    playCozyHaptic('soft');
    spawnPopup(durianPopups, 294, 48, 'Swapped!', '#7D5C48', { bg: '#FFF7E0', fontSize: 10.5, life: 0.72 });
    if (coopEnabled && !coopIsGuest) {
      broadcastDurianSnap();
    }
    return true;
  }

  function dropFruitForSlot(slot, actorRole = 'host') {
    if (destroyed || phase !== 'play' || slot.cooldown > 0) return;

    const dropX = clampAimXForSlot(slot, slot.aimX);
    const dropY = getSlotDropY(slot);
    const byWho = coopEnabled
      ? actorRole === 'guest'
        ? coop.partnerWho
        : coop.myWho
      : 'you';

    if (slot.holdingRainbow) {
      bodies.push({
        id: nextBodyId++,
        tier: 0,
        isRainbow: true,
        r: 16,
        x: dropX,
        y: dropY,
        vx: (Math.random() - 0.5) * 10,
        vy: 55,
        angle: 0,
        omega: (Math.random() - 0.5) * 1.4,
        age: 0,
        mergeLock: 0.03,
        popTimer: 0,
        popDuration: 0,
      });
      slot.holdingRainbow = false;
      slot.heldTier = slot.savedTierBeforeRainbow;
      drops += 1;
      if (coopEnabled) {
        if (actorRole === 'guest') guestDrops += 1;
        else hostDrops += 1;
      }
      slot.cooldown = PERSONAL_COOLDOWN;
      slot.popAnim = 0;
      slot.aimX = clampAimXForSlot(slot, slot.aimX);
      sound?.chime?.(5);
      if (coopEnabled && !coopIsGuest) {
        sendDurianCue({ cue: 'drop', who: byWho, isRainbow: true });
        broadcastDurianSnap();
      }
      emitProgress();
      return;
    }

    const def = getTierDef(slot.heldTier);
    bodies.push({
      id: nextBodyId++,
      tier: slot.heldTier,
      isRainbow: false,
      r: def.r,
      x: dropX,
      y: dropY,
      vx: (Math.random() - 0.5) * 12,
      vy: 52,
      angle: 0,
      omega: (Math.random() - 0.5) * 0.9,
      age: 0,
      mergeLock: 0.04,
      popTimer: 0,
      popDuration: 0,
    });

    recordTier(slot.heldTier);
    drops += 1;
    if (coopEnabled) {
      if (actorRole === 'guest') guestDrops += 1;
      else hostDrops += 1;
    }
    slot.cooldown = PERSONAL_COOLDOWN;
    slot.swapUsed = false;
    if (chainTimer <= 0) chainCombo = 0;
    sound?.woodClick?.();

    slot.heldTier = slot.nextTier;
    slot.nextTier = pickSpawnTier(drops + 1);
    slot.aimX = clampAimXForSlot(slot, slot.aimX);
    slot.popAnim = 0;
    if (coopEnabled && !coopIsGuest) {
      sendDurianCue({ cue: 'drop', who: byWho, isRainbow: false });
      broadcastDurianSnap();
    }
    emitProgress();
  }

  function dropHeldFruit() {
    if (destroyed || phase !== 'play' || mySlot.cooldown > 0 || spoonMode) return;
    if (coopEnabled && coopIsGuest) {
      const dropX = clampAimXForSlot(mySlot, mySlot.aimX);
      mySlot.cooldown = PERSONAL_COOLDOWN;
      guestDropPendingTimer = 0.28;
      sound?.woodClick?.();
      coop.send({ type: 'durian_drop', x: Math.round(dropX * 10) / 10 });
      return;
    }
    dropFruitForSlot(hostSlot, 'host');
  }

  // ---- Authentic Suika Rolling Circle Physics ----

  function containBodyInBasket(b) {
    const minX = BASKET_LEFT + b.r;
    const maxX = BASKET_RIGHT - b.r;
    const maxY = BASKET_BOTTOM - b.r;
    const mass = b.r * b.r;
    const invM = 1 / mass;
    const invI = 2 / (mass * b.r * b.r);

    // Left wall
    if (b.x < minX) {
      b.x = minX;
      if (b.vx < 0) {
        const e = Math.abs(b.vx) < 55 ? 0 : 0.15;
        const jn = (1 + e) * (-b.vx) / invM;
        b.vx = -b.vx * e;
        // Vertical wall friction (contact vector (-r, 0), tangent (0, 1))
        const vContactY = b.vy - b.omega * b.r;
        let jt = -vContactY / (3 * invM);
        jt = clamp(jt, -MU_WALL * jn, MU_WALL * jn);
        b.vy += jt * invM;
        b.omega -= (b.r * jt) * invI;
      }
    } else if (b.x > maxX) {
      b.x = maxX;
      if (b.vx > 0) {
        const e = Math.abs(b.vx) < 55 ? 0 : 0.15;
        const jn = (1 + e) * b.vx / invM;
        b.vx = -b.vx * e;
        // Right wall contact vector (+r, 0)
        const vContactY = b.vy + b.omega * b.r;
        let jt = -vContactY / (3 * invM);
        jt = clamp(jt, -MU_WALL * jn, MU_WALL * jn);
        b.vy += jt * invM;
        b.omega += (b.r * jt) * invI;
      }
    }

    // Floor with true rolling torque
    if (b.y > maxY) {
      b.y = maxY;
      if (b.vy > 0) {
        const e = b.vy < 55 ? 0 : 0.16;
        const jn = (1 + e) * b.vy / invM;
        b.vy = -b.vy * e;
        const vContactX = b.vx - b.omega * b.r;
        let jt = -vContactX / (3 * invM);
        jt = clamp(jt, -MU_FLOOR * jn, MU_FLOOR * jn);
        b.vx += jt * invM;
        b.omega -= (b.r * jt) * invI;
      }
      // Subtle floor rolling resistance so fruits settle calmly
      b.vx *= 0.994;
      b.omega *= 0.992;
    }

    // Gently rounded bottom corners
    if (b.r < CORNER_R) {
      const innerR = Math.max(2, CORNER_R - b.r);
      const cy = BASKET_BOTTOM - CORNER_R;
      const corners = [BASKET_LEFT + CORNER_R, BASKET_RIGHT - CORNER_R];
      for (const cx of corners) {
        const isLeft = cx < LOGICAL_W / 2;
        if ((isLeft && b.x < cx && b.y > cy) || (!isLeft && b.x > cx && b.y > cy)) {
          const dx = b.x - cx;
          const dy = b.y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > innerR && dist > 0.001) {
            const nx = dx / dist;
            const ny = dy / dist;
            b.x = cx + nx * innerR;
            b.y = cy + ny * innerR;
            const vn = b.vx * nx + b.vy * ny;
            if (vn > 0) {
              const e = vn < 55 ? 0 : 0.14;
              b.vx -= (1 + e) * vn * nx;
              b.vy -= (1 + e) * vn * ny;
            }
          }
        }
      }
    }
  }

  function stepPhysicsFixed() {
    const subDt = FIXED_DT / SUBSTEPS;

    for (let step = 0; step < SUBSTEPS; step++) {
      // 1. Integrate linear & angular motion
      for (const b of bodies) {
        b.age += subDt;
        if (b.mergeLock > 0) b.mergeLock = Math.max(0, b.mergeLock - subDt);
        if (b.popDuration > 0 && b.popTimer > 0) {
          b.popTimer += subDt;
          if (b.popTimer >= b.popDuration) {
            b.popTimer = 0;
            b.popDuration = 0;
          }
        }

        b.vy += GRAVITY * subDt;
        b.vx *= 0.9992;
        b.vy *= 0.9994;
        b.omega *= 0.9965;
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
        b.angle += b.omega * subDt;

        containBodyInBasket(b);
      }

      // 2. Pairwise rolling collisions & merges
      const mergeEvents = [];
      const claimed = new Set();

      for (let iter = 0; iter < 2; iter++) {
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          if (claimed.has(a.id)) continue;
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            if (claimed.has(b.id)) continue;

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distSq = dx * dx + dy * dy;
            const minDist = a.r + b.r;
            const touchDist = minDist + 1.1;

            if (distSq < touchDist * touchDist) {
              // Check merge or Rainbow wildcard promotion on first solver pass
              if (iter === 0 && phase === 'play' && a.mergeLock <= 0 && b.mergeLock <= 0) {
                const sameTier = !a.isRainbow && !b.isRainbow && a.tier === b.tier;
                const rainbowTouch = (a.isRainbow && !b.isRainbow) || (!a.isRainbow && b.isRainbow);
                if (sameTier || rainbowTouch) {
                  claimed.add(a.id);
                  claimed.add(b.id);
                  mergeEvents.push({ a, b, isRainbowMerge: rainbowTouch });
                  break;
                }
              }

              if (distSq < minDist * minDist) {
                const dist = Math.sqrt(distSq) || 0.001;
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;

                // Tiny dead-center anti-balance nudge so stacked spheres roll off shoulders naturally
                if (iter === 0 && Math.abs(dx) < 1.2 && Math.abs(dy) > minDist * 0.65) {
                  const upper = a.y < b.y ? a : b;
                  if (Math.abs(upper.vx) < 8) {
                    const nudgeDir = (a.id + b.id) % 2 === 0 ? 1 : -1;
                    upper.vx = nudgeDir * 12;
                  }
                }

                const massA = a.r * a.r;
                const massB = b.r * b.r;
                const invMa = 1 / massA;
                const invMb = 1 / massB;
                const invIa = 2 / (massA * a.r * a.r);
                const invIb = 2 / (massB * b.r * b.r);
                const invSum = invMa + invMb;

                // Positional correction
                const corr = Math.max(overlap - 0.1, 0) * 0.78;
                a.x -= nx * corr * (invMa / invSum);
                a.y -= ny * corr * (invMa / invSum);
                b.x += nx * corr * (invMb / invSum);
                b.y += ny * corr * (invMb / invSum);

                // Contact velocity including angular spin
                const vax = a.vx - a.omega * (ny * a.r);
                const vay = a.vy + a.omega * (nx * a.r);
                const vbx = b.vx - b.omega * (-ny * b.r);
                const vby = b.vy + b.omega * (-nx * b.r);
                const rvx = vbx - vax;
                const rvy = vby - vay;

                const vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  const e = Math.abs(vn) < 62 ? 0 : 0.18;
                  const jn = (-(1 + e) * vn) / invSum;
                  a.vx -= jn * nx * invMa;
                  a.vy -= jn * ny * invMa;
                  b.vx += jn * nx * invMb;
                  b.vy += jn * ny * invMb;

                  // Tangential Coulomb rolling friction + angular torque
                  const tx = -ny;
                  const ty = nx;
                  const vt = rvx * tx + rvy * ty;
                  const invMassT = invSum + a.r * a.r * invIa + b.r * b.r * invIb;
                  let jt = -vt / invMassT;
                  jt = clamp(jt, -MU_FRUIT * jn, MU_FRUIT * jn);

                  a.vx -= jt * tx * invMa;
                  a.vy -= jt * ty * invMa;
                  b.vx += jt * tx * invMb;
                  b.vy += jt * ty * invMb;

                  a.omega -= jt * a.r * invIa;
                  b.omega -= jt * b.r * invIb;
                }
              }
            }
          }
        }

        for (const b of bodies) {
          containBodyInBasket(b);
        }
      }

      // 3. Process merges & cascades
      if (mergeEvents.length > 0) {
        const removeIds = new Set();
        for (const ev of mergeEvents) {
          removeIds.add(ev.a.id);
          removeIds.add(ev.b.id);
        }
        bodies = bodies.filter((body) => !removeIds.has(body.id));

        for (const ev of mergeEvents) {
          const { a, b, isRainbowMerge } = ev;
          chainCombo = chainTimer > 0 ? chainCombo + 1 : 1;
          chainTimer = 1.3;

          if (isRainbowMerge) {
            const target = a.isRainbow ? b : a;
            if (target.tier < 10) {
              const newTier = target.tier + 1;
              const newDef = getTierDef(newTier);
              const isNewBest = newTier > highestTier;
              recordTier(newTier);
              const pts = newDef.score + (chainCombo > 1 ? chainCombo * 8 : 0);
              score += pts;

              const promoted = {
                id: nextBodyId++,
                tier: newTier,
                isRainbow: false,
                r: newDef.r,
                x: clamp(target.x, BASKET_LEFT + newDef.r, BASKET_RIGHT - newDef.r),
                y: clamp(target.y, BASKET_RIM_Y + 6, BASKET_BOTTOM - newDef.r),
                vx: target.vx * 0.4,
                vy: -58,
                angle: target.angle * 0.3,
                omega: 0,
                age: 0.4,
                mergeLock: 0.08,
                popTimer: 0.0001,
                popDuration: 0.34,
              };
              bodies.push(promoted);
              applyRadialMergeImpulse(promoted.x, promoted.y, promoted.r, newTier, promoted.id);

              sound?.chime?.(Math.min(7, chainCombo + 1));
              spawnCloudBurst(promoted.x, promoted.y, promoted.r, '#FFF4FA');
              spawnSparkles(promoted.x, promoted.y, 12, ['#FFA6C1', '#FFE680', '#9BE5A5', '#9BD4FA']);
              const rLabel = isNewBest ? `${newDef.name}!` : `Rainbow +${pts}`;
              badges.push({
                text: rLabel,
                x: clamp(promoted.x, 76, LOGICAL_W - 76),
                y: promoted.y - promoted.r * 0.65,
                bg: '#FFF3FA',
                color: '#823D6E',
                age: 0,
                life: 1.15,
              });
              if (newTier === 10) {
                sound?.celebrate?.();
                spawnGoldConfetti(promoted.x, promoted.y, 32);
                partnerBanner = {
                  text: 'MUSANG KING DURIAN CROWNED!',
                  age: 0,
                  life: 2.8,
                  bg: '#FFF4C4',
                  color: '#824B0E',
                };
              }
              sendDurianCue({
                cue: 'merge',
                x: Math.round(promoted.x),
                y: Math.round(promoted.y),
                r: promoted.r,
                tier: newTier,
                pts,
                chainCombo,
                isNewBest,
                isRainbowMerge: true,
                label: rLabel,
              });
            } else {
              // Rainbow Dew kissed a T10 Durian! Keep the King Durian & celebrate!
              score += 400;
              bodies.push({
                ...target,
                id: nextBodyId++,
                mergeLock: 0.14,
                popTimer: 0.0001,
                popDuration: 0.36,
              });
              sound?.celebrate?.();
              spawnGoldConfetti(target.x, target.y, 26);
              badges.push({
                text: 'Royal Glow! +400',
                x: clamp(target.x, 82, LOGICAL_W - 82),
                y: target.y - 36,
                bg: '#FFF4C4',
                color: '#8C4D10',
                age: 0,
                life: 1.3,
              });
              sendDurianCue({
                cue: 'merge',
                x: Math.round(target.x),
                y: Math.round(target.y),
                r: target.r,
                tier: 10,
                pts: 400,
                chainCombo,
                isRainbowKing: true,
              });
            }
            continue;
          }

          // Standard Tier N + Tier N merge
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;

          if (a.tier < 10) {
            const newTier = a.tier + 1;
            const newDef = getTierDef(newTier);
            const isNewBest = newTier > highestTier;
            recordTier(newTier);
            const comboBonus = chainCombo > 1 ? (chainCombo - 1) * 10 : 0;
            const rawPts = newDef.score + comboBonus;
            const pts = Math.round(rawPts * getFeverMultiplier(durianFever));
            score += pts;
            const triggeredFever = addFeverCharge(durianFever, newTier >= 6 ? 28 : 15);
            if (newTier >= 6) {
              triggerHitstop(durianJuice, 40);
            }
            playCozyHaptic(triggeredFever ? 'fever' : 'merge');
            durianParticles.spawnBurst(mx, my, newTier >= 6 ? 16 : 10, ['#FFE37A', newDef.fill, '#FFF6DC', '#F7A8B2']);
            if (triggeredFever) {
              spawnPopup(durianPopups, LOGICAL_W / 2, 118, 'OVEN GLOW x1.5!', '#8C4D10', { bg: '#FFE58A', fontSize: 12.5, life: 1.3 });
            }

            const merged = {
              id: nextBodyId++,
              tier: newTier,
              isRainbow: false,
              r: newDef.r,
              x: clamp(mx, BASKET_LEFT + newDef.r, BASKET_RIGHT - newDef.r),
              y: clamp(my, BASKET_RIM_Y + 6, BASKET_BOTTOM - newDef.r),
              vx: (a.vx + b.vx) * 0.25,
              vy: -56,
              angle: (a.angle + b.angle) * 0.25,
              omega: (a.omega + b.omega) * 0.2,
              age: 0.45,
              mergeLock: 0.08,
              popTimer: 0.0001,
              popDuration: 0.32,
            };
            bodies.push(merged);
            applyRadialMergeImpulse(merged.x, merged.y, merged.r, newTier, merged.id);

            sound?.chime?.(Math.min(7, chainCombo - 1));
            spawnCloudBurst(merged.x, merged.y, merged.r);
            spawnSparkles(merged.x, merged.y, newTier >= 7 ? 11 : 7);

            const label =
              newTier === 10
                ? 'MUSANG KING DURIAN!'
                : chainCombo >= 2
                  ? `${chainCombo}x Chain! +${pts}`
                  : isNewBest
                    ? `${newDef.name}!`
                    : `+${pts}`;
            badges.push({
              text: label,
              x: clamp(merged.x, 80, LOGICAL_W - 80),
              y: merged.y - merged.r * 0.6,
              bg: newTier === 10 || chainCombo >= 2 ? '#FFF4C8' : '#FFFDF6',
              color: newTier === 10 || chainCombo >= 2 ? '#8E4E10' : INK,
              age: 0,
              life: newTier === 10 ? 1.5 : 1.0,
              fontSize: newTier === 10 ? 13 : 12,
            });

            if (newTier === 10) {
              sound?.celebrate?.();
              spawnGoldConfetti(merged.x, merged.y, 34);
              partnerBanner = {
                text: 'MUSANG KING DURIAN CROWNED!',
                age: 0,
                life: 3.0,
                bg: '#FFF4C4',
                color: '#824B0E',
              };
            }
            sendDurianCue({
              cue: 'merge',
              x: Math.round(merged.x),
              y: Math.round(merged.y),
              r: merged.r,
              tier: newTier,
              pts,
              chainCombo,
              isNewBest,
              isRainbowMerge: false,
              label,
            });
          } else {
            // Twin King Durian Golden Jackpot Burst! +350 bonus + clears nearby tiny fruits for endless fun!
            jackpotCount += 1;
            const jackpotBonus = Math.round(350 * getFeverMultiplier(durianFever));
            const clearedIds = new Set();
            let clearedTiny = 0;
            for (const other of bodies) {
              if (!other.isRainbow && other.tier <= 3 && Math.hypot(other.x - mx, other.y - my) < 135) {
                clearedIds.add(other.id);
                clearedTiny += 1;
                durianParticles.spawnBurst(other.x, other.y, 6, ['#FFE37A', '#FFF6C8', '#A6CA56']);
              }
            }
            if (clearedIds.size > 0) {
              bodies = bodies.filter((b) => !clearedIds.has(b.id));
            }
            const totalJackpotPts = 800 + jackpotBonus + clearedTiny * 15;
            score += totalJackpotPts;
            triggerHitstop(durianJuice, 45);
            addFeverCharge(durianFever, 100);
            playCozyHaptic('win');
            sound?.celebrate?.();
            spawnCloudBurst(mx, my, 68, '#FFF8D4');
            spawnSparkles(mx, my, 20, ['#FFD854', '#FFF6C8', '#A6CA56']);
            spawnGoldConfetti(mx, my, 44);
            durianParticles.spawnBurst(mx, my, 24, ['#FFD854', '#FFF4A8', '#F7A8B2', '#A6CA56'], { speed: 110 });
            applyRadialMergeImpulse(mx, my, 82, 10, -1);
            badges.push({
              text: clearedTiny > 0 ? `GOLDEN JACKPOT! +350 (+${clearedTiny} cleared)` : 'GOLDEN JACKPOT! +350 Bonus!',
              x: LOGICAL_W / 2,
              y: clamp(my - 20, 120, 260),
              bg: '#FFF1B8',
              color: '#854508',
              age: 0,
              life: 1.9,
              fontSize: 12.2,
            });
            partnerBanner = {
              text: `${partnerName}: Golden Durian Jackpot!`,
              age: 0,
              life: 2.8,
              bg: '#FFF4C4',
              color: '#824B0E',
            };
            sendDurianCue({
              cue: 'merge',
              x: Math.round(mx),
              y: Math.round(my),
              r: 71,
              tier: 10,
              pts: totalJackpotPts,
              chainCombo,
              isJackpot: true,
            });
          }
        }
        emitProgress();
        if (coopEnabled && !coopIsGuest) {
          broadcastDurianSnap();
        }
      }
    }
  }

  function update(dt) {
    elapsed += dt;
    updateFeverState(durianFever, dt);
    durianParticles.update(dt);
    if (consumeHitstop(durianJuice, dt)) {
      return;
    }

    if (hostSlot.cooldown > 0) hostSlot.cooldown = Math.max(0, hostSlot.cooldown - dt);
    if (guestSlot.cooldown > 0) guestSlot.cooldown = Math.max(0, guestSlot.cooldown - dt);
    if (guestDropPendingTimer > 0) guestDropPendingTimer = Math.max(0, guestDropPendingTimer - dt);
    if (hostSlot.popAnim < 1) hostSlot.popAnim = Math.min(1, hostSlot.popAnim + dt * 5.0);
    if (guestSlot.popAnim < 1) guestSlot.popAnim = Math.min(1, guestSlot.popAnim + dt * 5.0);
    if (chainTimer > 0) {
      chainTimer = Math.max(0, chainTimer - dt);
      if (chainTimer <= 0) chainCombo = 0;
    }

    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
      const u = 1 - shakeTimer / shakeDuration;
      shakeOffsetX = Math.sin(u * Math.PI * 10) * 9 * (1 - u);
    } else {
      shakeOffsetX = 0;
    }

    if (coopEnabled) {
      // Smoothly interpolate partner's held fruit X at 60fps
      const aimAlpha = 1 - Math.exp(-20 * dt);
      partnerSlot.aimX = lerp(partnerSlot.aimX, clampAimXForSlot(partnerSlot, partnerSlot.targetAimX), aimAlpha);
    }

    if (!coopEnabled || !coopIsGuest) {
      // Host (or Solo) runs the 6-substep fixed-timestep physics solver
      accumulator = Math.min(accumulator + dt, FIXED_DT * 3);
      while (accumulator >= FIXED_DT) {
        stepPhysicsFixed();
        accumulator -= FIXED_DT;
      }

      if (coopEnabled) {
        snapTimer += dt;
        if (snapTimer >= SNAP_INTERVAL) {
          snapTimer = 0;
          broadcastDurianSnap();
        }
      }
    } else {
      // Guest smoothly interpolates fruit bodies at 60fps
      const posAlpha = 1 - Math.exp(-22 * dt);
      const rotAlpha = 1 - Math.exp(-20 * dt);
      for (const b of bodies) {
        b.age += dt;
        if (b.popDuration > 0 && b.popTimer > 0) {
          b.popTimer += dt;
          if (b.popTimer >= b.popDuration) {
            b.popTimer = 0;
            b.popDuration = 0;
          }
        }
        const tx = typeof b.targetX === 'number' ? b.targetX : b.x;
        const ty = typeof b.targetY === 'number' ? b.targetY : b.y;
        const dist = Math.hypot(tx - b.x, ty - b.y);
        if (dist > 95) {
          b.x = tx;
          b.y = ty;
        } else {
          const predX = clamp(tx + (b.vx || 0) * Math.min(dt, 0.025), BASKET_LEFT + b.r, BASKET_RIGHT - b.r);
          const predY = clamp(ty + (b.vy || 0) * Math.min(dt, 0.025), BASKET_RIM_Y - 12, BASKET_BOTTOM - b.r);
          b.x = lerp(b.x, predX, posAlpha);
          b.y = lerp(b.y, predY, posAlpha);
        }
        if (typeof b.targetAngle === 'number') {
          let da = b.targetAngle - b.angle;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          b.angle += da * rotAlpha;
        }
      }
      if (guestFinishFallback >= 0) {
        guestFinishFallback -= dt;
        if (guestFinishFallback <= 0) {
          guestFinishFallback = -1;
          beginHarvestWrap(true);
        }
      }
    }

    // Visual lifetimes
    if (partnerBanner) {
      partnerBanner.age += dt;
      if (partnerBanner.age >= partnerBanner.life) partnerBanner = null;
    }
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i];
      c.age += dt;
      if (c.age >= c.life) {
        clouds.splice(i, 1);
      } else {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vx *= 0.92;
        c.vy *= 0.92;
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      if (pt.age >= pt.life) {
        particles.splice(i, 1);
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.type === 'heart' ? -18 * dt : 62 * dt;
      }
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const cf = confetti[i];
      cf.age += dt;
      if (cf.age >= cf.life) {
        confetti.splice(i, 1);
      } else {
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        cf.vy += 260 * dt;
        cf.vx *= 0.985;
        cf.rot += cf.vrot * dt;
      }
    }
    for (let i = scoopFx.length - 1; i >= 0; i--) {
      scoopFx[i].age += dt;
      if (scoopFx[i].age >= scoopFx[i].life) scoopFx.splice(i, 1);
    }
    for (let i = badges.length - 1; i >= 0; i--) {
      badges[i].age += dt;
      if (badges[i].age >= badges[i].life) badges.splice(i, 1);
    }

    // Forgiving Top Twine Overflow Rule (Host / Solo authoritative)
    if (phase === 'play' && (!coopEnabled || !coopIsGuest)) {
      let overLine = false;
      for (const b of bodies) {
        if (b.age >= DROP_IMMUNITY && b.y - b.r < DANGER_Y) {
          overLine = true;
          break;
        }
      }
      if (overLine && shakeTimer <= 0) {
        overflowTimer += dt;
        if (overflowTimer >= OVERFLOW_LIMIT) {
          if (!autoRescueUsed) {
            autoRescueUsed = true;
            triggerBasketShake(true, 'host');
          } else {
            beginHarvestWrap(false);
          }
        }
      } else {
        overflowTimer = Math.max(0, overflowTimer - dt * 1.8);
      }
    } else if (phase === 'tying') {
      ribbonTimer += dt;
      if (ribbonTimer >= RIBBON_DURATION) {
        completeGame(coopIsGuest);
      }
    }

    if (coop && coop.enabled) {
      const harmony = computeHarmony(hostDrops, guestDrops);
      coop.update(dt, harmony.fill);
    }
  }

  // ---- Pointer & Keyboard Input ----

  function hitBooster(pt) {
    if (pointInRect(pt.x, pt.y, BOOSTER_RECTS.shake)) return 'shake';
    if (pointInRect(pt.x, pt.y, BOOSTER_RECTS.spoon)) return 'spoon';
    if (pointInRect(pt.x, pt.y, BOOSTER_RECTS.rainbow)) return 'rainbow';
    return null;
  }

  function handlePointerDown(e) {
    if (destroyed) return;
    try {
      e.preventDefault();
    } catch {
      // Ignore
    }
    const pt = getLogicalPoint(canvas, e);
    pointerHover = { x: pt.x, y: pt.y, active: true };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, true);
      // Cheer buttons NEVER accidentally drop a fruit!
      if (coop.handlePointerDown(pt)) {
        pressedCoopUi = true;
        isAiming = false;
        return;
      }
    }
    if (phase !== 'play') return;

    // Next fruit bubble tap swaps held <-> next (1 swap per drop)
    if (pointInRect(pt.x, pt.y, NEXT_BUBBLE_RECT)) {
      isAiming = false;
      if (coopEnabled && coopIsGuest) {
        if (!mySlot.swapUsed && !mySlot.holdingRainbow) {
          coop.send({ type: 'durian_booster', booster: 'swap' });
          mySlot.swapUsed = true;
        }
      } else {
        swapHeldAndNext(mySlot);
      }
      return;
    }

    // Booster pills take priority and NEVER drop a fruit
    const bHit = hitBooster(pt);
    if (bHit) {
      pressedBooster = bHit;
      isAiming = false;
      if (bHit === 'shake') triggerBasketShake(false, coopIsGuest ? 'guest' : 'host');
      else if (bHit === 'spoon') toggleSpoonBooster();
      else if (bHit === 'rainbow') activateRainbowBooster();
      return;
    }

    // Spoon scoop mode: tap any fruit inside basket!
    if (spoonMode) {
      if (!tryScoopAt(pt.x, pt.y)) {
        // Soft tap outside fruits keeps spoon mode active until user scoops or taps Spoon again
        sound?.woodClick?.();
      }
      return;
    }

    pressedBooster = null;
    pressedCoopUi = false;
    mySlot.aimX = clampAimXForSlot(mySlot, pt.x);
    sendLocalAim();
    isAiming = true;
    try {
      if (typeof canvas.setPointerCapture === 'function') {
        canvas.setPointerCapture(e.pointerId);
      }
    } catch {
      // Safe fallback
    }
  }

  function handlePointerMove(e) {
    if (destroyed) return;
    const pt = getLogicalPoint(canvas, e);
    pointerHover = { x: pt.x, y: pt.y, active: true };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, isAiming);
    }
    if (phase !== 'play') return;
    if ((e.pointerType === 'mouse' || isAiming) && !spoonMode && !pressedBooster && !pressedCoopUi) {
      mySlot.aimX = clampAimXForSlot(mySlot, pt.x);
      sendLocalAim();
    }
  }

  function handlePointerUp(e) {
    if (destroyed) return;
    const pt = getLogicalPoint(canvas, e);
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, false);
    }
    if (pressedCoopUi) {
      pressedCoopUi = false;
      isAiming = false;
      return;
    }
    if (phase !== 'play') return;
    if (pressedBooster) {
      pressedBooster = null;
      return;
    }
    if (!isAiming) return;
    isAiming = false;
    try {
      if (typeof canvas.hasPointerCapture === 'function' && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    // Drag-up cancel zone: releasing above rim cancels without wasting a fruit
    if (pt.y < BASKET_RIM_Y - 18) {
      sound?.woodClick?.();
      playCozyHaptic('soft');
      spawnPopup(durianPopups, clamp(pt.x, 76, LOGICAL_W - 76), BASKET_RIM_Y + 14, 'Drop cancelled', '#7D5C48', { bg: '#FFF7E4', fontSize: 10.5, life: 0.72 });
      return;
    }
    mySlot.aimX = clampAimXForSlot(mySlot, pt.x);
    sendLocalAim(true);
    dropHeldFruit();
  }

  function handlePointerCancel() {
    isAiming = false;
    pressedBooster = null;
    pressedCoopUi = false;
    if (coop && coop.enabled) {
      coop.onLocalPointer(pointerHover.x, pointerHover.y, false);
    }
  }

  function handleKeyDown(e) {
    if (destroyed || phase !== 'play') return;
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.code === 'ArrowLeft') {
      e.preventDefault();
      mySlot.aimX = clampAimXForSlot(mySlot, mySlot.aimX - 15);
      sendLocalAim();
    } else if (e.code === 'ArrowRight') {
      e.preventDefault();
      mySlot.aimX = clampAimXForSlot(mySlot, mySlot.aimX + 15);
      sendLocalAim();
    } else if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      dropHeldFruit();
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (isAiming) handlePointerMove(e);
    },
    { signal: abortCtrl.signal }
  );
  window.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
  window.addEventListener('pointercancel', handlePointerCancel, { signal: abortCtrl.signal });
  window.addEventListener('keydown', handleKeyDown, { signal: abortCtrl.signal });

  // ---- Rendering ----

  function drawTropicalBackdrop() {
    // Sunlit tropical veranda plaster & soft banana-leaf tint
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 355);
    bgGrad.addColorStop(0, '#FFF9EA');
    bgGrad.addColorStop(0.55, '#FBF3DF');
    bgGrad.addColorStop(1, '#F5E7CC');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Soft pastel tropical palm-leaf shadows in corners
    ctx.save();
    ctx.fillStyle = 'rgba(154, 198, 122, 0.14)';
    ctx.beginPath();
    ctx.ellipse(24, 96, 52, 22, 0.45, 0, Math.PI * 2);
    ctx.ellipse(318, 114, 52, 22, -0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Warm tropical teak table counter at bottom
    const counterY = coopEnabled ? 328 : 344;
    ctx.fillStyle = '#DFB17E';
    ctx.fillRect(0, counterY, LOGICAL_W, LOGICAL_H - counterY);
    ctx.fillStyle = '#CFA06B';
    ctx.fillRect(0, counterY + 14, LOGICAL_W, LOGICAL_H - counterY - 14);
    ctx.beginPath();
    ctx.moveTo(0, counterY);
    ctx.lineTo(LOGICAL_W, counterY);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Soft shadow under basket
    ctx.beginPath();
    ctx.ellipse(LOGICAL_W / 2 + shakeOffsetX * 0.5, BASKET_BOTTOM + 6, 142, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.16)';
    ctx.fill();
  }

  function traceBasketPath(ox) {
    const l = BASKET_LEFT + ox;
    const r = BASKET_RIGHT + ox;
    const t = BASKET_RIM_Y;
    const b = BASKET_BOTTOM;
    const cr = CORNER_R;

    ctx.beginPath();
    ctx.moveTo(l, t);
    ctx.lineTo(l, b - cr);
    ctx.quadraticCurveTo(l, b, l + cr, b);
    ctx.lineTo(r - cr, b);
    ctx.quadraticCurveTo(r, b, r, b - cr);
    ctx.lineTo(r, t);
  }

  function drawBasketBack() {
    const ox = shakeOffsetX;
    ctx.save();
    traceBasketPath(ox);
    ctx.closePath();

    // Translucent glass-sided woven market basket
    const grad = ctx.createLinearGradient(BASKET_LEFT + ox, BASKET_RIM_Y, BASKET_RIGHT + ox, BASKET_BOTTOM);
    grad.addColorStop(0, 'rgba(255, 253, 247, 0.76)');
    grad.addColorStop(0.5, 'rgba(252, 246, 232, 0.52)');
    grad.addColorStop(1, 'rgba(246, 235, 214, 0.72)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle woven rattan lower band texture inside back wall
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(218, 173, 118, 0.24)';
    ctx.fillRect(BASKET_LEFT + ox, BASKET_BOTTOM - 34, BASKET_RIGHT - BASKET_LEFT, 36);
    ctx.strokeStyle = 'rgba(176, 128, 76, 0.28)';
    ctx.lineWidth = 1.6;
    for (let x = BASKET_LEFT + ox - 20; x < BASKET_RIGHT + ox + 20; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, BASKET_BOTTOM - 34);
      ctx.lineTo(x + 14, BASKET_BOTTOM);
      ctx.moveTo(x + 14, BASKET_BOTTOM - 34);
      ctx.lineTo(x, BASKET_BOTTOM);
      ctx.stroke();
    }
    ctx.restore();

    // Braided natural twine overflow rope at DANGER_Y
    const warnRatio = clamp(overflowTimer / OVERFLOW_LIMIT, 0, 1);
    const shimmer = warnRatio > 0.08 ? 0.55 + Math.sin(elapsed * 12) * 0.35 : 0.6;
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(BASKET_LEFT + ox + 4, DANGER_Y);
    ctx.lineTo(BASKET_RIGHT + ox - 4, DANGER_Y);
    ctx.lineWidth = warnRatio > 0.08 ? 2.8 : 2;
    ctx.strokeStyle =
      warnRatio > 0.08
        ? `rgba(229, 102, 118, ${shimmer})`
        : 'rgba(184, 134, 86, 0.62)';
    ctx.stroke();
    ctx.setLineDash([]);

    // Gentle countdown shimmer bar along twine when approaching overflow
    if (warnRatio > 0.12) {
      const barW = (BASKET_RIGHT - BASKET_LEFT - 24) * warnRatio;
      traceRoundedRect(ctx, LOGICAL_W / 2 + ox - barW / 2, DANGER_Y - 2, barW, 4, 2);
      ctx.fillStyle = autoRescueUsed ? '#E87686' : '#F3B652';
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawBasketFront() {
    const ox = shakeOffsetX;
    ctx.save();

    // Basket glass + rattan espresso outline
    traceBasketPath(ox);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Woven rattan upper rim collars (left & right corners + subtle side weave)
    const rimL = BASKET_LEFT + ox - 5;
    const rimR = BASKET_RIGHT + ox + 5;
    traceRoundedRect(ctx, rimL, BASKET_RIM_Y - 5, 14, 14, 6);
    ctx.fillStyle = '#E4B579';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    traceRoundedRect(ctx, rimR - 14, BASKET_RIM_Y - 5, 14, 14, 6);
    ctx.fillStyle = '#E4B579';
    ctx.fill();
    ctx.stroke();

    // Woven rattan bottom cradle band
    traceRoundedRect(ctx, BASKET_LEFT + ox + 8, BASKET_BOTTOM - 5, BASKET_RIGHT - BASKET_LEFT - 16, 10, 5);
    ctx.fillStyle = '#DFAD70';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Diagonal rattan weave stitches on bottom bar
    ctx.strokeStyle = '#9C6C3C';
    ctx.lineWidth = 1.6;
    for (let x = BASKET_LEFT + ox + 20; x < BASKET_RIGHT + ox - 16; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x - 3, BASKET_BOTTOM - 4);
      ctx.lineTo(x + 3, BASKET_BOTTOM + 4);
      ctx.stroke();
    }

    // Soft glass shine reflections along vertical sides
    ctx.beginPath();
    ctx.moveTo(BASKET_LEFT + ox + 8, BASKET_RIM_Y + 26);
    ctx.lineTo(BASKET_LEFT + ox + 8, BASKET_BOTTOM - 46);
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(BASKET_RIGHT + ox - 8, BASKET_RIM_Y + 32);
    ctx.lineTo(BASKET_RIGHT + ox - 8, BASKET_RIM_Y + 104);
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.stroke();

    ctx.restore();
  }

  function drawFruitBody(x, y, tier, angle, sx = 1, sy = 1, isRainbow = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(sx, sy);

    if (isRainbow) {
      const sp = getSprite('rainbow_dew');
      const drawSize = 46;
      if (sp) {
        ctx.drawImage(sp, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE4A0';
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const def = getTierDef(tier);
    const sp = getSprite(def.id);
    const drawSize = def.r * 2 + def.pad * 2;
    if (sp) {
      ctx.drawImage(sp, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, def.r, 0, Math.PI * 2);
      ctx.fillStyle = def.fill;
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.restore();
  }

  function getMergePopScale(b) {
    if (!b.popDuration || b.popTimer <= 0) return 1;
    const u = clamp(b.popTimer / b.popDuration, 0, 1);
    if (u < 0.45) {
      return lerp(0.68, 1.16, easeOutCubic(u / 0.45));
    }
    return lerp(1.16, 1.0, easeOutCubic((u - 0.45) / 0.55));
  }

  function drawHeldSlot(slot, isLocal) {
    const hx = clampAimXForSlot(slot, slot.aimX);
    const hy = getSlotDropY(slot) - (isLocal ? 0 : 2.5);
    const hr = getSlotRadius(slot);
    const slotColor = coop && coop.enabled ? (isLocal ? coop.myColor : coop.partnerColor) : null;
    const slotInitial = coop && coop.enabled ? (isLocal ? coop.myInitial : coop.partnerInitial) : null;

    // Predict vertical contact point & matching fruit merge preview
    let targetY = BASKET_BOTTOM - hr;
    let landingFruit = null;
    for (const b of bodies) {
      const dx = Math.abs(b.x - hx);
      const sumR = b.r + hr;
      if (dx < sumR) {
        const contactY = b.y - Math.sqrt(sumR * sumR - dx * dx);
        if (contactY < targetY && contactY > hy + hr * 0.5) {
          targetY = contactY;
          landingFruit = b;
        }
      }
    }
    const willMergeOnDrop = Boolean(
      landingFruit && (slot.holdingRainbow || (!landingFruit.isRainbow && landingFruit.tier === slot.heldTier))
    );

    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(hx, hy + hr + 3);
    ctx.lineTo(hx, Math.max(hy + hr + 3, targetY - hr));
    ctx.lineWidth = isLocal ? 2 : 1.7;
    if (slot.holdingRainbow) {
      ctx.strokeStyle = 'rgba(218, 118, 178, 0.58)';
    } else if (willMergeOnDrop) {
      ctx.strokeStyle = 'rgba(236, 168, 38, 0.78)';
    } else if (coopEnabled && slotColor) {
      ctx.globalAlpha = isLocal ? 0.52 : 0.36;
      ctx.strokeStyle = slotColor;
    } else {
      ctx.strokeStyle = 'rgba(138, 102, 74, 0.42)';
    }
    ctx.stroke();
    ctx.setLineDash([]);

    if (isLocal) {
      ctx.beginPath();
      ctx.arc(hx, targetY, hr, 0, Math.PI * 2);
      ctx.fillStyle = willMergeOnDrop
        ? 'rgba(255, 224, 104, 0.28)'
        : slot.holdingRainbow
          ? 'rgba(244, 168, 212, 0.22)'
          : 'rgba(255, 246, 220, 0.26)';
      ctx.fill();
      ctx.lineWidth = willMergeOnDrop ? 2.2 : 1.7;
      ctx.setLineDash(willMergeOnDrop ? [] : [5, 4]);
      ctx.strokeStyle = willMergeOnDrop
        ? 'rgba(228, 152, 24, 0.88)'
        : 'rgba(138, 102, 74, 0.48)';
      ctx.stroke();
      ctx.setLineDash([]);

      const matchPulse = 0.5 + 0.5 * Math.sin(elapsed * 7.5);
      for (const b of bodies) {
        if (slot.holdingRainbow ? !b.isRainbow : (!b.isRainbow && b.tier === slot.heldTier)) {
          const isDirect = landingFruit && landingFruit.id === b.id;
          ctx.beginPath();
          ctx.arc(b.x + shakeOffsetX, b.y, b.r + 3.5 + matchPulse * (isDirect ? 3.5 : 2), 0, Math.PI * 2);
          ctx.lineWidth = isDirect ? 2.8 : 1.9;
          ctx.strokeStyle = `rgba(246, 184, 48, ${isDirect ? 0.72 + matchPulse * 0.26 : 0.34 + matchPulse * 0.26})`;
          ctx.stroke();
        }
      }
    } else {
      ctx.beginPath();
      ctx.arc(hx, targetY, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = slotColor || 'rgba(232, 148, 146, 0.55)';
      ctx.fill();
    }
    ctx.restore();

    const showFruit = coopEnabled ? true : slot.cooldown <= 0.14;
    if (showFruit) {
      const ready = slot.cooldown <= 0.08;
      const pop = lerp(0.45, 1, easeOutBack(slot.popAnim));
      const bobY = Math.sin(elapsed * 4.5 + (isLocal ? 0 : 1.7)) * 1.6;
      ctx.save();
      ctx.globalAlpha = ready ? (isLocal ? 1 : 0.86) : 0.42;
      if (slot.holdingRainbow) {
        ctx.save();
        ctx.globalAlpha *= 0.42 + Math.sin(elapsed * 7) * 0.15;
        ctx.beginPath();
        ctx.arc(hx, hy + bobY, 22 + Math.sin(elapsed * 7) * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE8A6';
        ctx.fill();
        ctx.restore();
      }
      drawFruitBody(hx, hy + bobY, slot.heldTier, 0, pop, pop, slot.holdingRainbow);
      ctx.restore();

      if (coopEnabled && slotInitial && slotColor) {
        const bx = clamp(hx + Math.min(hr, 22) * 0.72, BASKET_LEFT + 10, BASKET_RIGHT - 10);
        const by = hy + bobY - Math.min(hr, 20) * 0.65;
        drawInitialPill(ctx, bx, by, slotInitial, slotColor, 8.2, slot.cooldown / PERSONAL_COOLDOWN);
      }
    }
  }

  function drawAimGuideAndHeld() {
    if (phase !== 'play' || spoonMode) return;
    if (coopEnabled) {
      drawHeldSlot(partnerSlot, false);
    }
    drawHeldSlot(mySlot, true);
  }

  function drawSpoonOverlay() {
    if (!spoonMode) return;
    // Highlight nearest fruit under hover or gently glow all fruits
    ctx.save();
    for (const b of bodies) {
      const pulse = 1 + Math.sin(elapsed * 7 + b.id) * 0.04;
      ctx.beginPath();
      ctx.arc(b.x + shakeOffsetX, b.y, (b.r + 3.5) * pulse, 0, Math.PI * 2);
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(236, 140, 86, 0.85)';
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Top spoon mode prompt pill
    const txt = 'Tap any fruit to scoop!';
    ctx.font = `700 12px ${FONT_STACK}`;
    const bw = ctx.measureText(txt).width + 38;
    traceRoundedRect(ctx, LOGICAL_W / 2 - bw / 2, 46, bw, 26, 13);
    ctx.fillStyle = '#FFF4CC';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const spoonSp = getSprite('tiny_spoon');
    if (spoonSp) {
      ctx.drawImage(spoonSp, LOGICAL_W / 2 - bw / 2 + 5, 48, 22, 22);
    }
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, LOGICAL_W / 2 - bw / 2 + 30, 59.5);

    // Floating spoon following cursor if hovering inside basket
    if (pointerHover.active && pointerHover.y > 68 && pointerHover.y < BASKET_BOTTOM + 4 && spoonSp) {
      ctx.drawImage(spoonSp, pointerHover.x - 14, pointerHover.y - 26, 34, 34);
    }
    ctx.restore();
  }

  function drawTopEvolutionHud() {
    ctx.save();

    // 1. Compact 10-Fruit Evolution Bar (top-left x: 8..252, y: 5..35)
    traceRoundedRect(ctx, 8, 5, 246, 30, 15);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.95)';
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const targetPulseTier = !mySlot.holdingRainbow && mySlot.heldTier < 10 ? mySlot.heldTier + 1 : -1;

    for (let i = 0; i < DURIAN_TIERS.length; i++) {
      const def = DURIAN_TIERS[i];
      const cx = 21 + i * 24.4;
      const cy = 20;
      const discovered = def.tier <= highestTier;
      const isPulseTarget = def.tier === targetPulseTier;

      if (isPulseTarget) {
        const pr = 11.2 + Math.sin(elapsed * 6.5) * 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, pr, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 222, 108, 0.72)';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#D98A2B';
        ctx.stroke();
      }

      const sp = getSprite(def.id);
      const iconScale = isPulseTarget ? 1 + Math.sin(elapsed * 6.5) * 0.1 : 1;
      const iconSize = (def.tier >= 9 ? 21 : 19) * iconScale;
      ctx.save();
      ctx.globalAlpha = discovered || isPulseTarget ? 1 : 0.34;
      if (sp) {
        ctx.drawImage(sp, cx - iconSize / 2, cy - iconSize / 2, iconSize, iconSize);
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, 7.5 * iconScale, 0, Math.PI * 2);
        ctx.fillStyle = def.fill;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      ctx.restore();

      // Tiny progression dot between icons
      if (i < DURIAN_TIERS.length - 1) {
        ctx.beginPath();
        ctx.arc(cx + 12.2, cy, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(130, 96, 72, 0.45)';
        ctx.fill();
      }
    }

    // 2. Top-Right "Next" Bubble (tap to swap held <-> next once per drop!)
    traceRoundedRect(ctx, 259, 4, 73, 32, 16);
    ctx.fillStyle = mySlot.swapUsed ? 'rgba(244, 236, 222, 0.92)' : 'rgba(255, 252, 244, 0.96)';
    ctx.fill();
    ctx.lineWidth = mySlot.swapUsed ? 1.8 : 2.2;
    ctx.strokeStyle = mySlot.swapUsed ? '#9E826E' : INK;
    ctx.stroke();

    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillStyle = '#7D5C48';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(mySlot.swapUsed ? 'Next' : 'Swap', 267, 20.5);

    const nextDef = getTierDef(mySlot.nextTier);
    const nextSp = getSprite(nextDef.id);
    if (nextSp) {
      ctx.drawImage(nextSp, 297, 7, 26, 26);
    } else {
      ctx.beginPath();
      ctx.arc(310, 20, 9, 0, Math.PI * 2);
      ctx.fillStyle = nextDef.fill;
      ctx.fill();
      ctx.stroke();
    }

    // 3. Compact live score tag tucked cleanly at top-left below bar
    const scoreTxt = `Score ${score}`;
    ctx.font = `700 10.5px ${FONT_STACK}`;
    const sw = ctx.measureText(scoreTxt).width + (reachedDurian ? 32 : 16);
    traceRoundedRect(ctx, 10, 39, sw, 19, 9.5);
    ctx.fillStyle = reachedDurian ? '#FFF5CC' : 'rgba(255, 252, 244, 0.9)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(74, 53, 42, 0.72)';
    ctx.stroke();
    if (reachedDurian) {
      drawMiniCrown(ctx, 21, 48.5, 0.65);
    }
    ctx.fillStyle = INK;
    ctx.textAlign = reachedDurian ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(scoreTxt, reachedDurian ? 31 : 10 + sw / 2, 49);

    ctx.restore();

    if (coop && coop.enabled) {
      const harmony = computeHarmony(hostDrops, guestDrops);
      drawHarmonyMeter(ctx, HARMONY_RECT, harmony, coop.harmonyFill, elapsed, true);
    }
  }

  function drawBoosterBar() {
    // 1. Shake Booster (gently pulses when overflow threatens!)
    const shakeThreat = overflowTimer > 0.05 && shakeCharges > 0;
    if (shakeThreat) {
      const p = 0.5 + 0.5 * Math.sin(elapsed * 10);
      ctx.save();
      traceRoundedRect(ctx, BOOSTER_RECTS.shake.x - 2, BOOSTER_RECTS.shake.y - 2, BOOSTER_RECTS.shake.w + 4, BOOSTER_RECTS.shake.h + 4, 15);
      ctx.strokeStyle = `rgba(232, 92, 74, ${0.45 + p * 0.45})`;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();
    }
    drawVectorButton(ctx, BOOSTER_RECTS.shake, {
      label: 'Shake',
      countText: shakeCharges,
      bg: shakeThreat ? '#FFEAD8' : '#FFF8E6',
      active: shakeTimer > 0 || shakeThreat,
      disabled: shakeCharges <= 0,
      iconDrawer(c, ix, iy) {
        c.save();
        c.translate(ix, iy);
        // Cute mini rattan basket with motion arcs
        c.beginPath();
        c.moveTo(-6, -3);
        c.lineTo(-4.5, 5);
        c.lineTo(4.5, 5);
        c.lineTo(6, -3);
        c.closePath();
        c.fillStyle = '#E5B474';
        c.fill();
        c.lineWidth = 1.8;
        c.strokeStyle = INK;
        c.stroke();
        c.beginPath();
        c.moveTo(-9, -2);
        c.quadraticCurveTo(-10.5, 1, -9, 4);
        c.moveTo(9, -2);
        c.quadraticCurveTo(10.5, 1, 9, 4);
        c.lineWidth = 1.6;
        c.lineCap = 'round';
        c.strokeStyle = '#C66A4B';
        c.stroke();
        c.restore();
      },
    });

    // 2. Spoon Booster
    drawVectorButton(ctx, BOOSTER_RECTS.spoon, {
      label: 'Spoon',
      countText: spoonCharges,
      bg: '#FFF6EB',
      active: spoonMode,
      disabled: spoonCharges <= 0 || bodies.length === 0,
      iconDrawer(c, ix, iy) {
        const sp = getSprite('tiny_spoon');
        if (sp) {
          c.drawImage(sp, ix - 11, iy - 11, 22, 22);
        } else {
          c.beginPath();
          c.arc(ix, iy, 6, 0, Math.PI * 2);
          c.fillStyle = '#E4B578';
          c.fill();
          c.stroke();
        }
      },
    });

    // 3. Rainbow Dew Booster
    drawVectorButton(ctx, BOOSTER_RECTS.rainbow, {
      label: 'Rainbow',
      countText: rainbowCharges,
      bg: '#FFF4FA',
      active: mySlot.holdingRainbow,
      disabled: rainbowCharges <= 0 && !mySlot.holdingRainbow,
      iconDrawer(c, ix, iy) {
        const sp = getSprite('rainbow_dew');
        if (sp) {
          c.drawImage(sp, ix - 10, iy - 10, 20, 20);
        } else {
          c.beginPath();
          c.arc(ix, iy, 6.5, 0, Math.PI * 2);
          c.fillStyle = '#FFA8C4';
          c.fill();
          c.stroke();
        }
      },
    });
  }

  function drawHarvestWrapRibbon() {
    if (phase !== 'tying' && phase !== 'done') return;
    const t = phase === 'done' ? RIBBON_DURATION : ribbonTimer;
    const bandP = easeOutCubic(clamp(t / 0.42, 0, 1));
    const bowP = clamp((t - 0.25) / 0.45, 0, 1);

    const ribbonY = DANGER_Y - 4;
    const fullW = BASKET_RIGHT - BASKET_LEFT + 6;
    const curW = fullW * bandP;

    ctx.save();
    traceRoundedRect(ctx, LOGICAL_W / 2 - curW / 2, ribbonY, curW, 13, 6);
    ctx.fillStyle = '#EA8C9C';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (curW > 22) {
      ctx.beginPath();
      ctx.moveTo(LOGICAL_W / 2 - curW / 2 + 8, ribbonY + 4);
      ctx.lineTo(LOGICAL_W / 2 + curW / 2 - 8, ribbonY + 4);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#FFD7DF';
      ctx.stroke();
    }

    if (bowP > 0) {
      const s = easeOutBack(bowP);
      const bow = getSprite('satin_bow');
      ctx.translate(LOGICAL_W / 2, ribbonY + 14);
      ctx.scale(s, s);
      if (bow) ctx.drawImage(bow, -56, -24, 112, 68);
    }
    ctx.restore();

    if (t > 0.3) {
      const ba = clamp((t - 0.3) / 0.25, 0, 1);
      ctx.save();
      ctx.globalAlpha = ba;
      const text = reachedDurian ? 'MUSANG KING DURIAN!' : 'Tropical Harvest Packed!';
      ctx.font = `700 13.5px ${FONT_STACK}`;
      const bw = ctx.measureText(text).width + 30;
      traceRoundedRect(ctx, LOGICAL_W / 2 - bw / 2, 46, bw, 28, 14);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = 2.3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, LOGICAL_W / 2, 60.5);
      ctx.restore();
    }
  }

  function render() {
    dpr = setupHighDpiCanvas(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawTropicalBackdrop();
    drawBasketBack();
    drawAimGuideAndHeld();

    // Fruits inside basket (vertical fall stretch + radial overflow countdown arc)
    const overflowRatio = clamp(overflowTimer / OVERFLOW_LIMIT, 0, 1);
    for (const b of bodies) {
      const popS = getMergePopScale(b);
      const isFallingFast = b.age < 0.72 && (b.vy || 0) > 130 && !b.popDuration;
      const sx = popS * (isFallingFast ? 0.92 : 1);
      const sy = popS * (isFallingFast ? 1.08 : 1);
      drawFruitBody(b.x + shakeOffsetX, b.y, b.tier, b.angle, sx, sy, b.isRainbow);

      if (phase === 'play' && overflowRatio > 0.04 && b.age >= DROP_IMMUNITY && b.y - b.r < DANGER_Y) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x + shakeOffsetX, b.y, b.r + 4.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * overflowRatio);
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.strokeStyle = overflowRatio > 0.65 ? '#DF4B4B' : '#EB9A3B';
        ctx.stroke();
        ctx.restore();
      }
    }

    // Soft merge cloud puffs
    for (const c of clouds) {
      const alpha = clamp(1 - c.age / c.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha * 0.88;
      ctx.beginPath();
      ctx.arc(c.x + shakeOffsetX, c.y, c.r * (0.85 + (1 - alpha) * 0.55), 0, Math.PI * 2);
      ctx.fillStyle = c.color || '#FFFDF8';
      ctx.fill();
      ctx.restore();
    }

    // Spoon scoop rising fx
    for (const fx of scoopFx) {
      const u = fx.age / fx.life;
      const sp = getSprite('tiny_spoon');
      if (sp) {
        ctx.save();
        ctx.globalAlpha = clamp(1 - u, 0, 1);
        ctx.translate(fx.x, fx.y - u * 44);
        ctx.rotate(-0.4 + u * 0.8);
        ctx.drawImage(sp, -20, -20, 40, 40);
        ctx.restore();
      }
    }

    drawBasketFront();
    drawSpoonOverlay();
    drawPartnerBanner(ctx, partnerBanner, 108);
    drawHarvestWrapRibbon();

    // Confetti & Sparkles
    for (const cf of confetti) {
      const alpha = clamp(1 - cf.age / cf.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = INK;
      ctx.strokeRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      ctx.restore();
    }
    for (const pt of particles) {
      const alpha = clamp(1 - pt.age / pt.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.type === 'heart') drawHeart(ctx, pt.x, pt.y, pt.size, pt.color);
      else drawSparkle(ctx, pt.x, pt.y, pt.size, pt.color);
      ctx.restore();
    }

    durianParticles.draw(ctx);
    for (const b of badges) {
      drawFloatingBadge(ctx, b);
    }
    drawFloatingPopups(ctx, durianPopups, 1 / 60);

    drawTopEvolutionHud();
    drawBoosterBar();
    drawFeverRim(ctx, durianFever, LOGICAL_W, LOGICAL_H);
    if (coop && coop.enabled) {
      coop.renderOverlay(ctx);
    }
  }

  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTime && power && !power.shouldRenderFrame(ts, lastTime)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTime) lastTime = ts;
    const dt = Math.min((ts - lastTime) / 1000, 0.055);
    lastTime = ts;

    update(dt);
    if (destroyed || completed) { rafId = 0; return; }
    render();
    rafId = requestAnimationFrame(loop);
  }

  coop = createCoopSession(options, {
    sound,
    onPacket: handleDurianPacket,
    getFocusPoint: () => ({
      x: mySlot.aimX,
      y: clamp(pointerHover.y, 110, 290),
    }),
  });

  if (coop.enabled) {
    if (coop.isHost) {
      broadcastDurianSnap();
    } else {
      coop.send({ type: 'durian_sync_req' });
    }
  }

  emitProgress();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      abortCtrl.abort();
      coop.destroy();
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    finishEarly() {
      if (destroyed || completed) return;
      if (coop.enabled && coop.isGuest) {
        coop.send({ type: 'durian_finish' });
        guestFinishFallback = 0.35;
        return;
      }
      beginHarvestWrap(false);
    },
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}

// Backward-compatible alias for Cozy Pastry Jar entry point
export const startPastryJarGame = startDurianGame;

// ============================================================================
// GAME 2: BAKERY 3-TILE TRAY (startTileMatchGame: Fair Shopee Tile Match!)
// ============================================================================

export function startTileMatchGame(canvas, options = {}) {
  initSprites();

  const sound = options.sound || null;
  const coopOpt = options && options.coop && typeof options.coop === 'object' ? options.coop : null;
  const coopEnabled = Boolean(coopOpt && coopOpt.enabled);
  const coopIsGuest = coopEnabled && coopOpt.role === 'guest';
  const partnerName =
    (coopOpt && typeof coopOpt.partnerName === 'string' && coopOpt.partnerName.trim()) ||
    options.partnerName ||
    'Maya';
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;

  const ctx = canvas.getContext('2d');
  let dpr = setupHighDpiCanvas(canvas);

  const TOTAL_TRIOS = 12;
  const TILE_W = 40;
  const TILE_H = 42;
  const TRAY_CAPACITY = 7;
  const TRAY_Y = 318;
  const TRAY_H = 48;
  const TRAY_SLOT_STEP = 43;
  const TRAY_START_X = (LOGICAL_W - TRAY_SLOT_STEP * TRAY_CAPACITY) / 2 + TRAY_SLOT_STEP / 2;

  const NAPKIN_Y = 236;
  const NAPKIN_H = 38;
  const NAPKIN_SLOTS_X = [126, 170, 214];

  const HELPER_RECTS = {
    napkin:  { x: 10,  y: 278, w: 128, h: 30 },
    undo:    { x: 143, y: 278, w: 94,  h: 30 },
    shuffle: { x: 242, y: 278, w: 88,  h: 30 },
  };
  const HARMONY_RECT = { x: 20, y: 39, w: 300, h: 16 };

  const tileJuice = createJuiceState();
  const tileFever = createFeverState();
  const tileParticles = createParticlePool();
  const tilePopups = [];

  let destroyed = false;
  let completed = false;
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;

  let phase = 'play'; // 'play' | 'celebrate' | 'done'
  let celebrateTimer = 0;

  let triosCleared = 0;
  let comboStreak = 0;
  let warmStreak = 0;
  let lastTrioClearTime = -99;
  let idleHintTimer = 0;
  let undoCharges = 2;
  let lastPickUndo = null;
  let napkinCharges = 2;
  let autoNapkinUsed = false;
  let shuffleCharges = 2;

  // Co-Op deterministic seed, sequence & harmony tracking
  let boardSeed =
    coopOpt && Number.isFinite(Number(coopOpt.seed))
      ? (Number(coopOpt.seed) >>> 0) || 1
      : (((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
  let actionRng = mulberry32(boardSeed ^ 0x9e3779b9);
  let actionSeq = 0;
  let hostActions = 0;
  let guestActions = 0;
  let guestFinishFallback = -1;
  let lastBoardFocus = { x: LOGICAL_W / 2, y: 146 };
  let pressedCoopUi = false;

  // Build 36 cozy Heart-Pyramid 3-layer coordinates (18 bottom, 12 mid, 6 top)
  const BOARD_CENTER_X = LOGICAL_W / 2;
  const BOARD_CENTER_Y = 140;
  const GX_STEP = 23;
  const GY_STEP = 21;

  function buildBoardSlots() {
    const raw = [];
    // Layer 0 (18 tiles, Cozy Heart Silhouette)
    const layer0 = [
      [-4, -3], [-2, -3], [2, -3], [4, -3],
      [-5, -1], [-3, -1], [-1, -1], [1, -1], [3, -1], [5, -1],
      [-4, 1],  [-2, 1],  [0, 1],  [2, 1],  [4, 1],
      [-2, 3],  [0, 3],   [2, 3],
    ];
    for (const [gx, gy] of layer0) raw.push({ gx, gy, layer: 0 });

    // Layer 1 (12 tiles, Straddling Layer 0)
    const layer1 = [
      [-3, -2], [-1, -2], [1, -2], [3, -2],
      [-4, 0],  [-2, 0],  [0, 0],  [2, 0],  [4, 0],
      [-2, 2],  [0, 2],   [2, 2],
    ];
    for (const [gx, gy] of layer1) raw.push({ gx, gy, layer: 1 });

    // Layer 2 (6 tiles, Heart Crown)
    const layer2 = [
      [-2, -1], [0, -1], [2, -1],
      [-2, 1],  [0, 1],  [2, 1],
    ];
    for (const [gx, gy] of layer2) raw.push({ gx, gy, layer: 2 });

    return raw.map((s, idx) => ({
      id: idx + 1,
      gx: s.gx,
      gy: s.gy,
      layer: s.layer,
      x: BOARD_CENTER_X + s.gx * GX_STEP,
      y: BOARD_CENTER_Y + s.gy * GY_STEP - s.layer * 3.5,
      typeIndex: 0,
      wiggleTimer: 0,
      popAnim: 1,
    }));
  }

  function isSlotCoveredBy(slot, allActive) {
    for (const other of allActive) {
      if (other.id === slot.id || other.layer <= slot.layer) continue;
      if (Math.abs(other.x - slot.x) < TILE_W * 0.86 && Math.abs(other.y - slot.y) < TILE_H * 0.86) {
        return true;
      }
    }
    return false;
  }

  // Peelable Top-Down Triplet Assignment -> Guarantees 100% fair & solvable layout!
  function generateSolvableBoard(seedVal = null) {
    const rng = seedVal != null ? mulberry32(seedVal) : Math.random;
    const slots = buildBoardSlots();
    const tripletTypes = [];
    for (let t = 0; t < TILE_TYPES.length; t++) {
      tripletTypes.push(t, t); // 6 icons x 2 triplets each = 12 triplets (36 tiles)
    }
    shuffleArray(tripletTypes, rng);

    const remaining = slots.slice();
    for (let k = 0; k < TOTAL_TRIOS; k++) {
      const iconIdx = tripletTypes[k];
      const chosen = [];
      while (chosen.length < 3 && remaining.length > 0) {
        let free = remaining.filter((s) => !isSlotCoveredBy(s, remaining));
        if (free.length === 0) free = remaining.slice();
        // Pick slightly favoring higher layers first so upper trios flow crisply
        shuffleArray(free, rng);
        const jitter = new Map();
        for (const f of free) jitter.set(f.id, (rng() - 0.5) * 1.4);
        free.sort((a, b) => b.layer - a.layer + ((jitter.get(a.id) || 0) - (jitter.get(b.id) || 0)));
        const pick = free[0];
        pick.typeIndex = iconIdx;
        chosen.push(pick);
        const remIdx = remaining.indexOf(pick);
        if (remIdx >= 0) remaining.splice(remIdx, 1);
      }
    }
    return slots;
  }

  let boardTiles = generateSolvableBoard(coopEnabled ? boardSeed : null);
  let napkinTiles = []; // up to 3 rescued tiles { id, typeIndex, x, y, targetX, targetY, scale }
  let trayTiles = [];   // up to 7 tiles { id, typeIndex, x, y, targetX, targetY, scale, matching, matchTimer }
  let flyingTiles = []; // { id, typeIndex, sx, sy, ex, ey, t, duration, dest: 'tray'|'napkin', destRef }

  const particles = [];
  const badges = [];
  let partnerBanner = null;

  const abortCtrl = new AbortController();
  let coop = null;

  function getRemainingCount() {
    return boardTiles.length + napkinTiles.length + trayTiles.length + flyingTiles.length;
  }

  function recordContributor(who) {
    if (!coopEnabled || !coop) return;
    const hostWho = coop.isHost ? coop.myWho : coop.partnerWho;
    if (who === hostWho) hostActions += 1;
    else guestActions += 1;
  }

  function emitProgress() {
    if (destroyed || !onProgress) return;
    const remaining = getRemainingCount();
    const harmony = coopEnabled ? computeHarmony(hostActions, guestActions) : null;
    try {
      onProgress({
        triosCleared,
        totalTrios: TOTAL_TRIOS,
        remaining,
        score: triosCleared * 3,
        canCollectEarly: triosCleared >= 2,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        statusText: harmony && harmony.active
          ? `Trios: ${triosCleared}/${TOTAL_TRIOS}, ${remaining} Tiles Left (${harmony.shortLabel})`
          : `Trios: ${triosCleared}/${TOTAL_TRIOS}, ${remaining} Tiles Left`,
      });
    } catch {
      // Ignore host callback error
    }
  }

  function spawnSparkles(x, y, count = 8) {
    const palette = ['#FFE37A', '#FFF6C8', '#F293A3', '#A8D87B'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 40 + Math.random() * 78;
      particles.push({
        type: i % 3 === 0 ? 'heart' : 'sparkle',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 36,
        size: 4.5 + Math.random() * 4,
        age: 0,
        life: 0.58 + Math.random() * 0.3,
        color: palette[i % palette.length],
      });
    }
  }

  function finishAndReport(clearedAll) {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';
    const allDone = Boolean(clearedAll || triosCleared >= TOTAL_TRIOS);
    const baseCoins = 24 + triosCleared * 2;
    const harmony = coopEnabled ? computeHarmony(hostActions, guestActions) : null;
    const coins = harmony ? Math.round(baseCoins * harmony.multiplier) : baseCoins;
    try {
      onComplete?.({
        gameId: 'tiles',
        title: allDone ? 'Every Café Tile Cleared!' : 'Cozy Tile Tray Tidied!',
        coins,
        baseCoins,
        coop: coopEnabled,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        harmonyMultiplier: harmony ? harmony.multiplier : 1,
        berries: triosCleared >= 8 ? 2 : 1,
        yarn: 2 + (allDone ? 1 : 0),
        oak: 0,
        score: triosCleared * 3,
        tilesCleared: triosCleared * 3,
        hadFever: tileFever.triggeredCount > 0,
        summary: harmony && harmony.active
          ? `${triosCleared}/${TOTAL_TRIOS} Trios Matched, ${harmony.label}`
          : `${triosCleared}/${TOTAL_TRIOS} Trios Matched`,
      });
    } catch {
      // Ignore host callback error
    }
  }

  function captureBoardSnapshot() {
    return {
      triosCleared,
      comboStreak,
      napkinCharges,
      autoNapkinUsed,
      shuffleCharges,
      hostActions,
      guestActions,
      board: boardTiles.map((t) => ({ id: t.id, gx: t.gx, gy: t.gy, layer: t.layer, x: t.x, y: t.y, typeIndex: t.typeIndex })),
      napkin: napkinTiles.map((t) => ({ id: t.id, typeIndex: t.typeIndex })),
      tray: trayTiles.filter((t) => !t.matching).map((t) => ({ id: t.id, typeIndex: t.typeIndex })),
    };
  }

  function restoreBoardSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    triosCleared = Number(snap.triosCleared) || 0;
    comboStreak = Number(snap.comboStreak) || 0;
    napkinCharges = Number(snap.napkinCharges ?? 2);
    autoNapkinUsed = Boolean(snap.autoNapkinUsed);
    shuffleCharges = Number(snap.shuffleCharges ?? 2);
    hostActions = Number(snap.hostActions) || 0;
    guestActions = Number(snap.guestActions) || 0;
    flyingTiles = [];

    if (Array.isArray(snap.board)) {
      boardTiles = snap.board.map((t) => ({
        id: t.id,
        gx: t.gx,
        gy: t.gy,
        layer: t.layer,
        x: t.x,
        y: t.y,
        typeIndex: t.typeIndex,
        wiggleTimer: 0,
        popAnim: 1,
      }));
    }
    napkinTiles = Array.isArray(snap.napkin)
      ? snap.napkin.map((t, i) => ({
          id: t.id,
          typeIndex: t.typeIndex,
          x: NAPKIN_SLOTS_X[i] || NAPKIN_SLOTS_X[2],
          y: NAPKIN_Y + NAPKIN_H / 2,
          targetX: NAPKIN_SLOTS_X[i] || NAPKIN_SLOTS_X[2],
          targetY: NAPKIN_Y + NAPKIN_H / 2,
          inFlight: false,
        }))
      : [];
    trayTiles = Array.isArray(snap.tray)
      ? snap.tray.map((t, i) => ({
          id: t.id,
          typeIndex: t.typeIndex,
          x: TRAY_START_X + i * TRAY_SLOT_STEP,
          y: TRAY_Y + TRAY_H / 2,
          targetX: TRAY_START_X + i * TRAY_SLOT_STEP,
          targetY: TRAY_Y + TRAY_H / 2,
          scale: 1,
          inFlight: false,
          matching: false,
          matchTimer: 0,
        }))
      : [];
    layoutNapkinTargets();
    layoutTrayTargets();
    emitProgress();
  }

  function layoutTrayTargets() {
    let slotIdx = 0;
    for (let i = 0; i < trayTiles.length; i++) {
      if (trayTiles[i].matching) continue;
      trayTiles[i].targetX = TRAY_START_X + slotIdx * TRAY_SLOT_STEP;
      trayTiles[i].targetY = TRAY_Y + TRAY_H / 2;
      slotIdx += 1;
    }
    for (const ft of flyingTiles) {
      if (ft.dest === 'tray' && ft.destRef) {
        ft.ex = ft.destRef.targetX;
        ft.ey = ft.destRef.targetY;
      }
    }
  }

  function layoutNapkinTargets() {
    for (let i = 0; i < napkinTiles.length; i++) {
      napkinTiles[i].targetX = NAPKIN_SLOTS_X[i] || NAPKIN_SLOTS_X[2];
      napkinTiles[i].targetY = NAPKIN_Y + NAPKIN_H / 2;
    }
    for (const ft of flyingTiles) {
      if (ft.dest === 'napkin' && ft.destRef) {
        ft.ex = ft.destRef.targetX;
        ft.ey = ft.destRef.targetY;
      }
    }
  }

  function checkTrayTrios() {
    // Check for any 3 consecutive (or matching) settled tray tiles of the same type
    const counts = new Map();
    for (const t of trayTiles) {
      if (t.matching || t.inFlight) continue;
      const list = counts.get(t.typeIndex) || [];
      list.push(t);
      counts.set(t.typeIndex, list);
    }

    let foundMatch = false;
    for (const [, list] of counts.entries()) {
      if (list.length >= 3) {
        foundMatch = true;
        const trio = list.slice(0, 3);
        for (const t of trio) {
          t.matching = true;
          t.matchTimer = 0.0001;
        }
      }
    }

    // Check fair auto-rescue if tray reaches 7/7 settled with zero match!
    const settledCount = trayTiles.filter((t) => !t.matching && !t.inFlight).length;
    if (!foundMatch && settledCount >= TRAY_CAPACITY && flyingTiles.length === 0) {
      if (!autoNapkinUsed && napkinTiles.length < 3) {
        autoNapkinUsed = true;
        triggerNapkinRescue(true);
      } else if (napkinCharges > 0 && napkinTiles.length < 3) {
        triggerNapkinRescue(false);
      } else {
        // Ultra-forgiving last-resort: pop 2 tiles cleanly to napkin or gently finish with rewards
        if (napkinTiles.length < 3) {
          triggerNapkinRescue(true);
        } else {
          // Even if both tray and napkin are somehow full, auto-complete a trio from tray+napkin so it's NEVER frustrating!
          autoRescueFullTray();
        }
      }
    }
  }

  function autoRescueFullTray() {
    // Move 1 non-matching tile aside & pair up a match via Maya's tidy magic
    const allPool = [...trayTiles, ...napkinTiles, ...boardTiles];
    const byType = new Map();
    for (const item of allPool) {
      const arr = byType.get(item.typeIndex) || [];
      arr.push(item);
      byType.set(item.typeIndex, arr);
    }
    for (const [typeIdx, arr] of byType.entries()) {
      const inTray = trayTiles.filter((t) => t.typeIndex === typeIdx);
      if (inTray.length >= 2 && arr.length >= 3) {
        const extra = arr.find((x) => !trayTiles.includes(x));
        if (extra) {
          boardTiles = boardTiles.filter((b) => b.id !== extra.id);
          napkinTiles = napkinTiles.filter((n) => n.id !== extra.id);
          trayTiles = trayTiles.filter((t) => t.typeIndex !== typeIdx || t.id === inTray[0].id || t.id === inTray[1].id);
          // Pop the trio immediately
          const cx = inTray[0].x;
          trayTiles = trayTiles.filter((t) => t.id !== inTray[0].id && t.id !== inTray[1].id);
          triosCleared += 1;
          layoutTrayTargets();
          sound?.bell?.();
          sound?.chime?.(5);
          spawnSparkles(cx, TRAY_Y + 22, 12);
          partnerBanner = {
            text: `${partnerName} matched a cozy trio for you!`,
            age: 0,
            life: 2.2,
            bg: '#FFF6E2',
            color: '#7F4A1E',
          };
          emitProgress();
          checkWinCondition();
          return;
        }
      }
    }
    // Fallback finish peacefully with earned rewards
    finishAndReport(false);
  }

  function checkWinCondition() {
    if (phase !== 'play') return;
    if (boardTiles.length === 0 && napkinTiles.length === 0 && trayTiles.length === 0 && flyingTiles.length === 0) {
      phase = 'celebrate';
      celebrateTimer = 0;
      sound?.celebrate?.();
      spawnSparkles(LOGICAL_W / 2, 148, 22);
      partnerBanner = {
        text: 'Every Café Tile Cleared!',
        age: 0,
        life: 2.2,
        bg: '#FFF5CA',
        color: '#824B12',
      };
      emitProgress();
    }
  }

  function sendTileToTray(tile, fromNapkin, actorWho = null) {
    if (phase !== 'play') return false;
    const activeTraySlots = trayTiles.filter((t) => !t.matching).length;
    if (activeTraySlots >= TRAY_CAPACITY) {
      sound?.woodClick?.();
      return false;
    }

    if (fromNapkin) {
      napkinTiles = napkinTiles.filter((t) => t.id !== tile.id);
      layoutNapkinTargets();
    } else {
      boardTiles = boardTiles.filter((t) => t.id !== tile.id);
    }

    // Auto-insert right beside matching icons in tray!
    lastPickUndo = {
      tile: { ...tile, popAnim: 1, wiggleTimer: 0 },
      fromNapkin: Boolean(fromNapkin),
      trayId: tile.id,
    };
    idleHintTimer = 0;
    let insertIdx = trayTiles.length;
    for (let i = trayTiles.length - 1; i >= 0; i--) {
      if (!trayTiles[i].matching && trayTiles[i].typeIndex === tile.typeIndex) {
        insertIdx = i + 1;
        break;
      }
    }

    const trayEntry = {
      id: tile.id,
      typeIndex: tile.typeIndex,
      x: tile.x,
      y: tile.y,
      targetX: TRAY_START_X + insertIdx * TRAY_SLOT_STEP,
      targetY: TRAY_Y + TRAY_H / 2,
      scale: 1,
      inFlight: true,
      matching: false,
      matchTimer: 0,
    };

    trayTiles.splice(insertIdx, 0, trayEntry);
    layoutTrayTargets();

    flyingTiles.push({
      id: tile.id,
      typeIndex: tile.typeIndex,
      sx: tile.x,
      sy: tile.y,
      ex: trayEntry.targetX,
      ey: trayEntry.targetY,
      t: 0,
      duration: 0.22,
      dest: 'tray',
      destRef: trayEntry,
    });

    if (coopEnabled && actorWho) {
      recordContributor(actorWho);
      if (coop && actorWho === coop.partnerWho) {
        spawnSparkles(tile.x, tile.y, 5);
      }
    }

    sound?.woodClick?.();
    emitProgress();
    return true;
  }

  function triggerNapkinRescue(isAuto = false, actorWho = null) {
    if (phase !== 'play') return false;
    const availableSlots = 3 - napkinTiles.length;
    const movable = trayTiles.filter((t) => !t.matching && !t.inFlight);
    if (availableSlots <= 0 || movable.length === 0) {
      sound?.woodClick?.();
      return false;
    }
    if (!isAuto) {
      if (napkinCharges <= 0) return false;
      napkinCharges -= 1;
      if (coopEnabled && actorWho) recordContributor(actorWho);
    }

    // Move up to 3 tiles from right end of tray onto the folded side napkin
    const count = Math.min(availableSlots, 3, movable.length);
    const toMove = movable.slice(movable.length - count);
    const moveIds = new Set(toMove.map((t) => t.id));
    trayTiles = trayTiles.filter((t) => !moveIds.has(t.id));
    layoutTrayTargets();

    for (const t of toMove) {
      const napEntry = {
        id: t.id,
        typeIndex: t.typeIndex,
        x: t.x,
        y: t.y,
        targetX: NAPKIN_SLOTS_X[napkinTiles.length] || NAPKIN_SLOTS_X[2],
        targetY: NAPKIN_Y + NAPKIN_H / 2,
        inFlight: true,
      };
      napkinTiles.push(napEntry);
      layoutNapkinTargets();

      flyingTiles.push({
        id: t.id,
        typeIndex: t.typeIndex,
        sx: t.x,
        sy: t.y,
        ex: napEntry.targetX,
        ey: napEntry.targetY,
        t: 0,
        duration: 0.24,
        dest: 'napkin',
        destRef: napEntry,
      });
    }

    sound?.paper?.();
    if (isAuto) sound?.bell?.();
    partnerBanner = {
      text: isAuto
        ? `${partnerName} tucked ${count} onto her napkin!`
        : `${partnerName}'s Napkin saved ${count} tile${count > 1 ? 's' : ''}!`,
      age: 0,
      life: 2.2,
      bg: '#FFF6E6',
      color: '#7D481C',
    };
    emitProgress();
    return true;
  }

  function triggerBoardShuffle(forcedOrder = null, actorWho = null) {
    if (phase !== 'play' || shuffleCharges <= 0 || boardTiles.length < 2) return null;
    shuffleCharges -= 1;
    sound?.paper?.();
    if (coopEnabled && actorWho) recordContributor(actorWho);

    let icons;
    if (Array.isArray(forcedOrder) && forcedOrder.length === boardTiles.length) {
      icons = forcedOrder.slice();
    } else {
      icons = boardTiles.map((t) => t.typeIndex);
      shuffleArray(icons, coopEnabled ? actionRng : Math.random);
    }
    for (let i = 0; i < boardTiles.length; i++) {
      boardTiles[i].typeIndex = icons[i];
      boardTiles[i].popAnim = 0;
    }
    spawnSparkles(LOGICAL_W / 2, 145, 10);
    partnerBanner = {
      text: 'Gently swirled the café tiles!',
      age: 0,
      life: 1.8,
      bg: '#FFF9EC',
      color: '#6E4B39',
    };
    emitProgress();
    return icons;
  }

  function applySequencedTileAction(pkt) {
    if (!pkt || phase !== 'play') return false;
    const who = pkt.who || (coop ? coop.partnerWho : 'you');
    if (pkt.action === 'pick') {
      const fromNapkin = Boolean(pkt.fromNapkin);
      const pool = fromNapkin ? napkinTiles : boardTiles;
      const tile = pool.find((t) => t.id === pkt.tileId);
      if (!tile) return false;
      if (!fromNapkin && isSlotCoveredBy(tile, boardTiles)) return false;
      if (fromNapkin && tile.inFlight) return false;
      return sendTileToTray(tile, fromNapkin, who);
    }
    if (pkt.action === 'helper') {
      if (pkt.helper === 'napkin') {
        return triggerNapkinRescue(false, who);
      }
      if (pkt.helper === 'shuffle') {
        const order = triggerBoardShuffle(pkt.shuffleOrder || null, who);
        return order || false;
      }
    }
    if (pkt.action === 'finish') {
      finishAndReport(triosCleared >= TOTAL_TRIOS);
      return true;
    }
    return false;
  }

  function dispatchLocalTileAction(actionPayload) {
    if (!coop || !coop.enabled) {
      applySequencedTileAction({ ...actionPayload, who: 'you' });
      return;
    }
    if (coop.isGuest) {
      coop.send({
        type: 'board_req',
        game: 'tiles',
        ...actionPayload,
        who: coop.myWho,
      });
      return;
    }
    // Host validates, applies, and broadcasts sequenced board_action
    const res = applySequencedTileAction({ ...actionPayload, who: coop.myWho });
    if (!res) return;
    actionSeq += 1;
    const out = {
      type: 'board_action',
      game: 'tiles',
      ...actionPayload,
      who: coop.myWho,
      seq: actionSeq,
    };
    if (actionPayload.action === 'helper' && actionPayload.helper === 'shuffle' && Array.isArray(res)) {
      out.shuffleOrder = res;
    }
    coop.send(out);
  }

  function handleTilePacket(pkt) {
    if (!coop || !coop.enabled || destroyed || !pkt) return;
    if (pkt.game && pkt.game !== 'tiles') return;

    if (coop.isHost) {
      if (pkt.type === 'board_sync_req') {
        coop.send({
          type: 'board_init',
          game: 'tiles',
          seed: boardSeed,
          seq: actionSeq,
          snapshot: captureBoardSnapshot(),
        });
        return;
      }
      if (pkt.type === 'board_req') {
        const reqWho = pkt.who || coop.partnerWho;
        const res = applySequencedTileAction({ ...pkt, who: reqWho });
        if (!res) return;
        actionSeq += 1;
        const out = {
          type: 'board_action',
          game: 'tiles',
          action: pkt.action,
          tileId: pkt.tileId,
          fromNapkin: pkt.fromNapkin,
          helper: pkt.helper,
          who: reqWho,
          seq: actionSeq,
        };
        if (pkt.action === 'helper' && pkt.helper === 'shuffle' && Array.isArray(res)) {
          out.shuffleOrder = res;
        }
        coop.send(out);
      }
      return;
    }

    // Guest packet handling
    if (pkt.type === 'board_init') {
      const nextSeed = Number(pkt.seed) >>> 0;
      const nextSeq = Number(pkt.seq) || 0;
      if (pkt.snapshot) {
        boardSeed = nextSeed || boardSeed;
        actionRng = mulberry32(boardSeed ^ 0x9e3779b9);
        actionSeq = nextSeq;
        restoreBoardSnapshot(pkt.snapshot);
      } else if (nextSeed && nextSeed !== boardSeed && actionSeq === 0) {
        boardSeed = nextSeed;
        actionRng = mulberry32(boardSeed ^ 0x9e3779b9);
        boardTiles = generateSolvableBoard(boardSeed);
        napkinTiles = [];
        trayTiles = [];
        flyingTiles = [];
        emitProgress();
      }
      return;
    }
    if (pkt.type === 'board_action') {
      const seq = Number(pkt.seq) || 0;
      if (seq > 0 && seq <= actionSeq) return;
      if (seq > actionSeq + 1) {
        coop.send({ type: 'board_sync_req', game: 'tiles' });
        return;
      }
      actionSeq = seq || actionSeq + 1;
      applySequencedTileAction(pkt);
    }
  }

  function update(dt) {
    elapsed += dt;
    if (phase === 'play') idleHintTimer += dt;
    updateFeverState(tileFever, dt);
    tileParticles.update(dt);
    if (consumeHitstop(tileJuice, dt)) {
      return;
    }

    if (partnerBanner) {
      partnerBanner.age += dt;
      if (partnerBanner.age >= partnerBanner.life) partnerBanner = null;
    }

    for (const t of boardTiles) {
      if (t.wiggleTimer > 0) t.wiggleTimer = Math.max(0, t.wiggleTimer - dt);
      if (t.popAnim < 1) t.popAnim = Math.min(1, t.popAnim + dt * 4.5);
    }

    // Smoothly slide tray & napkin tiles toward their target slot positions
    for (const t of trayTiles) {
      if (!t.inFlight) {
        t.x = lerp(t.x, t.targetX, Math.min(1, dt * 16));
        t.y = lerp(t.y, t.targetY, Math.min(1, dt * 16));
      }
    }
    for (const n of napkinTiles) {
      if (!n.inFlight) {
        n.x = lerp(n.x, n.targetX, Math.min(1, dt * 16));
        n.y = lerp(n.y, n.targetY, Math.min(1, dt * 16));
      }
    }

    // Update Bezier arc flying tiles (220ms quadratic Bezier)
    let arrivedAny = false;
    for (let i = flyingTiles.length - 1; i >= 0; i--) {
      const ft = flyingTiles[i];
      ft.t += dt;
      if (ft.t >= ft.duration) {
        if (ft.destRef) {
          ft.destRef.x = ft.ex;
          ft.destRef.y = ft.ey;
          ft.destRef.inFlight = false;
        }
        flyingTiles.splice(i, 1);
        arrivedAny = true;
      }
    }
    if (arrivedAny) {
      checkTrayTrios();
    }

    // Animate matching 3-tile squeeze & pop
    const toRemoveIds = new Set();
    let poppedCenter = null;
    for (const t of trayTiles) {
      if (t.matching) {
        t.matchTimer += dt;
        if (t.matchTimer >= 0.24) {
          toRemoveIds.add(t.id);
          if (!poppedCenter) poppedCenter = { x: t.x, y: t.y };
        }
      }
    }
    if (toRemoveIds.size > 0) {
      lastPickUndo = null;
      const groupsPopped = Math.max(1, Math.round(toRemoveIds.size / 3));
      trayTiles = trayTiles.filter((t) => !toRemoveIds.has(t.id));
      layoutTrayTargets();
      triosCleared = Math.min(TOTAL_TRIOS, triosCleared + groupsPopped);
      comboStreak += 1;
      warmStreak = elapsed - lastTrioClearTime <= 4.0 ? Math.min(3, warmStreak + 1) : 1;
      lastTrioClearTime = elapsed;
      triggerHitstop(tileJuice, 30);
      const feverHit = addFeverCharge(tileFever, warmStreak >= 2 ? 32 : 22);
      playCozyHaptic(feverHit ? 'fever' : 'merge');
      sound?.chime?.(Math.min(7, comboStreak - 1));
      if (poppedCenter) {
        tileParticles.spawnBurst(poppedCenter.x, poppedCenter.y - 4, warmStreak >= 2 ? 16 : 11, ['#FFE37A', '#F7A8B2', '#9ED372', '#FFF6DC']);
        spawnSparkles(poppedCenter.x, poppedCenter.y - 4, 12);
        const coinsEarned = Math.round(4 * warmStreak * getFeverMultiplier(tileFever));
        badges.push({
          text: warmStreak >= 2 ? `x${warmStreak} Warm Streak! +${coinsEarned}` : `+${coinsEarned} Coins!`,
          x: clamp(poppedCenter.x, 70, LOGICAL_W - 70),
          y: poppedCenter.y - 24,
          bg: warmStreak >= 2 ? '#FFE9A3' : '#FFF6D4',
          color: '#8F5014',
          age: 0,
          life: 1.05,
        });
        if (feverHit) {
          spawnPopup(tilePopups, LOGICAL_W / 2, 118, 'OVEN GLOW x1.5!', '#8C4D10', { bg: '#FFE58A', fontSize: 12.5, life: 1.25 });
        }
      }
      emitProgress();
      checkWinCondition();
    }

    // Particles & badges
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      if (pt.age >= pt.life) particles.splice(i, 1);
      else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.type === 'heart' ? -18 * dt : 58 * dt;
      }
    }
    for (let i = badges.length - 1; i >= 0; i--) {
      badges[i].age += dt;
      if (badges[i].age >= badges[i].life) badges.splice(i, 1);
    }

    if (phase === 'celebrate') {
      celebrateTimer += dt;
      if (celebrateTimer >= 0.9) {
        finishAndReport(true);
      }
    }

    if (coopEnabled && coopIsGuest && guestFinishFallback >= 0) {
      guestFinishFallback -= dt;
      if (guestFinishFallback <= 0) {
        guestFinishFallback = -1;
        finishAndReport(triosCleared >= TOTAL_TRIOS);
      }
    }

    if (coop && coop.enabled) {
      const harmony = computeHarmony(hostActions, guestActions);
      coop.update(dt, harmony.fill);
    }
  }

  function handlePointerDown(e) {
    if (destroyed) return;
    try {
      e.preventDefault();
    } catch {
      // Ignore
    }
    const pt = getLogicalPoint(canvas, e);
    if (pt.y < 368) lastBoardFocus = { x: pt.x, y: pt.y };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, true);
      if (coop.handlePointerDown(pt)) {
        pressedCoopUi = true;
        return;
      }
    }
    if (phase !== 'play') return;

    // 1. Check helper pills (y: 278..308)
    idleHintTimer = 0;
    if (pointInRect(pt.x, pt.y, HELPER_RECTS.napkin)) {
      lastPickUndo = null;
      dispatchLocalTileAction({ action: 'helper', helper: 'napkin' });
      return;
    }
    if (pointInRect(pt.x, pt.y, HELPER_RECTS.undo)) {
      if (undoCharges > 0 && lastPickUndo && !coopEnabled) {
        const u = lastPickUndo;
        const inTrayIdx = trayTiles.findIndex((t) => t.id === u.trayId && !t.matching);
        if (inTrayIdx >= 0) {
          undoCharges -= 1;
          trayTiles.splice(inTrayIdx, 1);
          flyingTiles = flyingTiles.filter((ft) => ft.id !== u.trayId);
          layoutTrayTargets();
          if (u.fromNapkin) {
            napkinTiles.push({ ...u.tile, inFlight: false });
            layoutNapkinTargets();
          } else {
            boardTiles.push({ ...u.tile, popAnim: 0 });
          }
          lastPickUndo = null;
          sound?.paper?.();
          playCozyHaptic('soft');
          spawnPopup(tilePopups, LOGICAL_W / 2, 260, 'Tile Undone!', '#6E4B39', { bg: '#FFF8E3', fontSize: 11, life: 0.8 });
          emitProgress();
        }
      } else {
        sound?.woodClick?.();
      }
      return;
    }
    if (pointInRect(pt.x, pt.y, HELPER_RECTS.shuffle)) {
      lastPickUndo = null;
      dispatchLocalTileAction({ action: 'helper', helper: 'shuffle' });
      return;
    }

    // 2. Check clickable Napkin rescued tiles
    for (let i = napkinTiles.length - 1; i >= 0; i--) {
      const nt = napkinTiles[i];
      if (nt.inFlight) continue;
      if (Math.abs(pt.x - nt.x) <= 19 && Math.abs(pt.y - nt.y) <= 19) {
        dispatchLocalTileAction({ action: 'pick', tileId: nt.id, fromNapkin: true });
        return;
      }
    }

    // 3. Check board tiles (top-most layer first!)
    const sorted = boardTiles.slice().sort((a, b) => b.layer - a.layer || b.y - a.y);
    for (const tile of sorted) {
      if (Math.abs(pt.x - tile.x) <= TILE_W / 2 + 2 && Math.abs(pt.y - tile.y) <= TILE_H / 2 + 2) {
        if (isSlotCoveredBy(tile, boardTiles)) {
          // Blocked lower-layer tile: cute +-3px wiggle!
          tile.wiggleTimer = 0.28;
          sound?.woodClick?.();
        } else {
          dispatchLocalTileAction({ action: 'pick', tileId: tile.id, fromNapkin: false });
        }
        return;
      }
    }
  }

  function handlePointerMove(e) {
    if (destroyed) return;
    const pt = getLogicalPoint(canvas, e);
    if (pt.y < 368) lastBoardFocus = { x: pt.x, y: pt.y };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, false);
    }
  }

  function handlePointerUp(e) {
    if (destroyed) return;
    pressedCoopUi = false;
    if (coop && coop.enabled) {
      const pt = getLogicalPoint(canvas, e);
      coop.onLocalPointer(pt.x, pt.y, false);
    }
  }

  function handlePointerCancel() {
    pressedCoopUi = false;
    if (coop && coop.enabled) {
      coop.onLocalPointer(lastBoardFocus.x, lastBoardFocus.y, false);
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  canvas.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
  canvas.addEventListener('pointercancel', handlePointerCancel, { signal: abortCtrl.signal });

  // ---- Rendering ----

  function drawTileCard(x, y, typeIndex, { w = TILE_W, h = TILE_H, blocked = false, scale = 1, wiggle = 0 }) {
    const typeDef = TILE_TYPES[typeIndex] || TILE_TYPES[0];
    ctx.save();
    ctx.translate(x + wiggle, y);
    ctx.scale(scale, scale);

    const hw = w / 2;
    const hh = h / 2;

    // Soft cast shadow
    traceRoundedRect(ctx, -hw + 1, -hh + 5, w, h, 9);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.16)';
    ctx.fill();

    // Chunky honey-oak wooden cushion bevel
    traceRoundedRect(ctx, -hw, -hh + 3, w, h, 9);
    ctx.fillStyle = '#D6A46E';
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Warm cream cushion face
    traceRoundedRect(ctx, -hw, -hh - 1, w, h - 2, 8.5);
    ctx.fillStyle = blocked ? '#F2E7D8' : '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Subtle pastel inner tint pill
    traceRoundedRect(ctx, -hw + 3, -hh + 2, w - 6, h - 8, 6);
    ctx.fillStyle = typeDef.tint;
    ctx.fill();

    // Hand-inked vector sprite
    const sp = getSprite(typeDef.id);
    const iconSize = Math.min(w, h) - 6;
    if (sp) {
      ctx.drawImage(sp, -iconSize / 2, -iconSize / 2 - 1.5, iconSize, iconSize);
    } else {
      ctx.beginPath();
      ctx.arc(0, -1, iconSize * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = typeDef.fill;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Soft warm cocoa shade over overlapped lower-layer tiles
    if (blocked) {
      traceRoundedRect(ctx, -hw, -hh - 1, w, h + 2, 8.5);
      ctx.fillStyle = 'rgba(74, 53, 42, 0.32)';
      ctx.fill();
    }

    ctx.restore();
  }

  function drawCafeBackdrop() {
    // Cozy sunlit café gingham tablecloth backdrop
    ctx.fillStyle = '#FFF9EE';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle soft gingham check texture on table
    ctx.fillStyle = 'rgba(241, 219, 192, 0.34)';
    const cell = 24;
    for (let x = 0; x < LOGICAL_W; x += cell * 2) {
      ctx.fillRect(x, 0, cell, LOGICAL_H);
    }
    for (let y = 0; y < LOGICAL_H; y += cell * 2) {
      ctx.fillRect(0, y, LOGICAL_W, cell);
    }

    // Soft woven placemat oval behind board
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(LOGICAL_W / 2, 144, 152, 98, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 252, 245, 0.72)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(186, 138, 96, 0.52)';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawNapkinPocket() {
    const hasTiles = napkinTiles.length > 0;
    ctx.save();
    const matX = 96;
    const matW = 148;
    traceRoundedRect(ctx, matX, NAPKIN_Y, matW, NAPKIN_H, 10);
    ctx.fillStyle = hasTiles ? '#FFF9F0' : 'rgba(255, 250, 240, 0.65)';
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.setLineDash(hasTiles ? [] : [5, 4]);
    ctx.strokeStyle = hasTiles ? INK : 'rgba(176, 128, 94, 0.55)';
    ctx.stroke();
    ctx.setLineDash([]);

    // Rosy gingham corner stripe on napkin
    if (hasTiles) {
      ctx.fillStyle = 'rgba(242, 166, 178, 0.32)';
      ctx.fillRect(matX + 5, NAPKIN_Y + 4, matW - 10, 6);
    } else {
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = 'rgba(130, 96, 74, 0.68)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${partnerName}'s Side Napkin`, LOGICAL_W / 2, NAPKIN_Y + NAPKIN_H / 2 + 0.5);
    }
    ctx.restore();

    for (const nt of napkinTiles) {
      if (nt.inFlight) continue;
      drawTileCard(nt.x, nt.y, nt.typeIndex, { w: 34, h: 35, blocked: false, scale: 1 });
    }
  }

  function drawOakPickupTray() {
    ctx.save();
    // Outer honey-oak tray frame (y: 318..366)
    traceRoundedRect(ctx, 10, TRAY_Y - 2, LOGICAL_W - 20, TRAY_H + 6, 14);
    ctx.fillStyle = '#C9935B';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Inner recessed oak trough
    traceRoundedRect(ctx, 15, TRAY_Y + 3, LOGICAL_W - 30, TRAY_H - 4, 10);
    ctx.fillStyle = '#A87645';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#734C2A';
    ctx.stroke();

    // 7 inset slot guides
    for (let i = 0; i < TRAY_CAPACITY; i++) {
      const cx = TRAY_START_X + i * TRAY_SLOT_STEP;
      traceRoundedRect(ctx, cx - 18, TRAY_Y + 7, 36, 36, 7);
      ctx.fillStyle = 'rgba(255, 246, 228, 0.16)';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(255, 244, 224, 0.25)';
      ctx.stroke();
    }
    ctx.restore();

    // Settled tiles in tray
    for (const t of trayTiles) {
      if (t.inFlight) continue;
      let sc = 1;
      if (t.matching) {
        const u = clamp(t.matchTimer / 0.24, 0, 1);
        sc = u < 0.45 ? lerp(1, 1.16, easeOutCubic(u / 0.45)) : lerp(1.16, 0.1, (u - 0.45) / 0.55);
      }
      drawTileCard(t.x, t.y, t.typeIndex, { w: 38, h: 40, blocked: false, scale: sc });
    }
  }

  function drawHelperButtons() {
    drawVectorButton(ctx, HELPER_RECTS.napkin, {
      label: coopEnabled ? 'Napkin' : `${partnerName}'s Napkin`,
      countText: napkinCharges,
      bg: '#FFF3F6',
      active: false,
      disabled: napkinCharges <= 0 || napkinTiles.length >= 3 || trayTiles.length === 0,
      iconDrawer(c, ix, iy) {
        c.save();
        c.translate(ix, iy);
        // Cute folded gingham napkin icon
        c.beginPath();
        c.moveTo(-7, 5);
        c.lineTo(0, -6);
        c.lineTo(7, 5);
        c.closePath();
        c.fillStyle = '#FFFDF7';
        c.fill();
        c.lineWidth = 1.8;
        c.lineJoin = 'round';
        c.strokeStyle = INK;
        c.stroke();
        c.beginPath();
        c.moveTo(-4, 2);
        c.lineTo(4, 2);
        c.strokeStyle = '#EE8D9E';
        c.lineWidth = 2;
        c.stroke();
        c.restore();
      },
    });

    drawVectorButton(ctx, HELPER_RECTS.undo, {
      label: 'Undo',
      countText: undoCharges,
      bg: '#FFF7E8',
      active: false,
      disabled: coopEnabled || undoCharges <= 0 || !lastPickUndo,
      iconDrawer(c, ix, iy) {
        c.save();
        c.translate(ix, iy);
        c.beginPath();
        c.arc(1, 0, 6, -Math.PI * 0.85, Math.PI * 0.4);
        c.lineWidth = 2;
        c.lineCap = 'round';
        c.strokeStyle = INK;
        c.stroke();
        c.beginPath();
        c.moveTo(-5, -5.5);
        c.lineTo(-6.5, -1);
        c.lineTo(-2, -1.5);
        c.closePath();
        c.fillStyle = INK;
        c.fill();
        c.restore();
      },
    });

    drawVectorButton(ctx, HELPER_RECTS.shuffle, {
      label: 'Shuffle',
      countText: shuffleCharges,
      bg: '#FFF8E6',
      active: false,
      disabled: shuffleCharges <= 0 || boardTiles.length < 2,
      iconDrawer(c, ix, iy) {
        c.save();
        c.translate(ix, iy);
        c.beginPath();
        c.arc(0, 0, 6.5, 0.3, Math.PI * 1.75);
        c.lineWidth = 2;
        c.lineCap = 'round';
        c.strokeStyle = INK;
        c.stroke();
        c.beginPath();
        c.moveTo(4.5, -5.5);
        c.lineTo(7, -2);
        c.lineTo(3, -1.5);
        c.closePath();
        c.fillStyle = INK;
        c.fill();
        c.restore();
      },
    });
  }

  function drawTopAndBottomHud() {
    ctx.save();
    // Top HUD pill
    traceRoundedRect(ctx, 12, 8, LOGICAL_W - 24, 28, 14);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Trios ${triosCleared}/${TOTAL_TRIOS}`, 24, 22.5);

    // 12 tiny progress pips in center-right
    const pipStart = 122;
    const pipStep = 13.5;
    for (let i = 0; i < TOTAL_TRIOS; i++) {
      const px = pipStart + i * pipStep;
      ctx.beginPath();
      ctx.arc(px, 22, 4, 0, Math.PI * 2);
      ctx.fillStyle = i < triosCleared ? '#F4B64A' : '#EFE2CE';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = i < triosCleared ? INK : '#BEA48C';
      ctx.stroke();
    }

    // Coin pill on far right
    const baseCoins = 24 + triosCleared * 2;
    const harmony = coopEnabled ? computeHarmony(hostActions, guestActions) : null;
    const shownCoins = harmony ? Math.round(baseCoins * harmony.multiplier) : baseCoins;
    ctx.fillStyle = '#8F5416';
    ctx.textAlign = 'right';
    ctx.fillText(`+${shownCoins}`, LOGICAL_W - 22, 22.5);

    if (!coopEnabled) {
      // Gentle footer cue below tray (y: 374..394)
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#7D5C48';
      ctx.textAlign = 'center';
      ctx.fillText('Tap any bright tile, match 3 to clear!', LOGICAL_W / 2, 384);
    }
    ctx.restore();

    if (coop && coop.enabled) {
      drawHarmonyMeter(ctx, HARMONY_RECT, harmony, coop.harmonyFill, elapsed, false);
    }
  }

  function render() {
    dpr = setupHighDpiCanvas(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawCafeBackdrop();

    // Count tray tiles by type for 2-of-3 Match Halo!
    const trayTypeCounts = new Map();
    for (const tr of trayTiles) {
      if (tr.matching) continue;
      trayTypeCounts.set(tr.typeIndex, (trayTypeCounts.get(tr.typeIndex) || 0) + 1);
    }

    // Draw board tiles sorted bottom-to-top by layer then Y
    const ordered = boardTiles.slice().sort((a, b) => a.layer - b.layer || a.y - b.y);
    let hintTileId = null;
    if (idleHintTimer >= 6.0 && phase === 'play') {
      const preferred = ordered.find((t) => !isSlotCoveredBy(t, boardTiles) && trayTypeCounts.get(t.typeIndex) === 2)
        || ordered.find((t) => !isSlotCoveredBy(t, boardTiles));
      if (preferred) hintTileId = preferred.id;
    }

    for (const tile of ordered) {
      const blocked = isSlotCoveredBy(tile, boardTiles);
      const wiggle = tile.wiggleTimer > 0 ? Math.sin(tile.wiggleTimer * 62) * 3.2 : 0;
      const scale = tile.popAnim < 1 ? lerp(0.55, 1, easeOutBack(tile.popAnim)) : 1;
      drawTileCard(tile.x, tile.y, tile.typeIndex, { blocked, scale, wiggle });

      // 2-of-3 Match Halo on uncovered matching board tiles!
      if (!blocked && trayTypeCounts.get(tile.typeIndex) === 2) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 8.5);
        ctx.save();
        ctx.setLineDash([4, 3]);
        traceRoundedRect(ctx, tile.x - TILE_W / 2 - 3, tile.y - TILE_H / 2 - 3, TILE_W + 6, TILE_H + 6, 11);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = `rgba(242, 178, 42, ${0.65 + pulse * 0.35})`;
        ctx.stroke();
        ctx.restore();
      }

      // Gentle 6s idle shimmer on a valid playable tile
      if (tile.id === hintTileId) {
        const sh = 0.5 + 0.5 * Math.sin(elapsed * 5.2);
        ctx.save();
        traceRoundedRect(ctx, tile.x - TILE_W / 2 - 1, tile.y - TILE_H / 2 - 1, TILE_W + 2, TILE_H + 2, 9);
        ctx.fillStyle = `rgba(255, 236, 148, ${0.14 + sh * 0.24})`;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(232, 168, 44, ${0.45 + sh * 0.45})`;
        ctx.stroke();
        ctx.restore();
      }
    }

    drawNapkinPocket();
    drawHelperButtons();
    drawOakPickupTray();

    // Draw Bezier flying tiles on top of everything
    for (const ft of flyingTiles) {
      const u = easeOutCubic(clamp(ft.t / ft.duration, 0, 1));
      const mx = (ft.sx + ft.ex) / 2;
      const my = Math.min(ft.sy, ft.ey) - 38;
      const inv = 1 - u;
      const fx = inv * inv * ft.sx + 2 * inv * u * mx + u * u * ft.ex;
      const fy = inv * inv * ft.sy + 2 * inv * u * my + u * u * ft.ey;
      const sc = 1 + Math.sin(u * Math.PI) * 0.14;
      drawTileCard(fx, fy, ft.typeIndex, { w: 38, h: 40, blocked: false, scale: sc });
    }

    drawPartnerBanner(ctx, partnerBanner, 62);

    for (const pt of particles) {
      const alpha = clamp(1 - pt.age / pt.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.type === 'heart') drawHeart(ctx, pt.x, pt.y, pt.size, pt.color);
      else drawSparkle(ctx, pt.x, pt.y, pt.size, pt.color);
      ctx.restore();
    }
    tileParticles.draw(ctx);
    for (const b of badges) drawFloatingBadge(ctx, b);
    drawFloatingPopups(ctx, tilePopups, 1 / 60);

    drawTopAndBottomHud();
    drawFeverRim(ctx, tileFever, LOGICAL_W, LOGICAL_H);
    if (coop && coop.enabled) {
      coop.renderOverlay(ctx);
    }
  }

  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTime && power && !power.shouldRenderFrame(ts, lastTime)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTime) lastTime = ts;
    const dt = Math.min((ts - lastTime) / 1000, 0.055);
    lastTime = ts;

    update(dt);
    if (destroyed || completed) { rafId = 0; return; }
    render();
    rafId = requestAnimationFrame(loop);
  }

  coop = createCoopSession(options, {
    sound,
    onPacket: handleTilePacket,
    getFocusPoint: () => ({
      x: clamp(lastBoardFocus.x, 46, LOGICAL_W - 46),
      y: clamp(lastBoardFocus.y, 76, 260),
    }),
  });

  if (coop.enabled) {
    if (coop.isHost) {
      coop.send({
        type: 'board_init',
        game: 'tiles',
        seed: boardSeed,
        seq: actionSeq,
      });
    } else {
      coop.send({ type: 'board_sync_req', game: 'tiles' });
    }
  }

  emitProgress();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      abortCtrl.abort();
      coop.destroy();
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    finishEarly() {
      if (destroyed || completed) return;
      if (coop.enabled && coop.isGuest) {
        coop.send({ type: 'board_req', game: 'tiles', action: 'finish', who: coop.myWho });
        guestFinishFallback = 0.35;
        return;
      }
      dispatchLocalTileAction({ action: 'finish' });
    },
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}

// ============================================================================
// GAME 3: PANTRY SHELF SORT (startPantrySortGame: No-Timer Goods Sort!)
// ============================================================================

export function startPantrySortGame(canvas, options = {}) {
  initSprites();

  const sound = options.sound || null;
  const coopOpt = options && options.coop && typeof options.coop === 'object' ? options.coop : null;
  const coopEnabled = Boolean(coopOpt && coopOpt.enabled);
  const coopIsGuest = coopEnabled && coopOpt.role === 'guest';
  const partnerName =
    (coopOpt && typeof coopOpt.partnerName === 'string' && coopOpt.partnerName.trim()) ||
    options.partnerName ||
    'Maya';
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;

  const ctx = canvas.getContext('2d');
  let dpr = setupHighDpiCanvas(canvas);

  const TOTAL_BOXES = 6;
  const CUBBY_W = 138;
  const CUBBY_H = 80;
  const COL_X = [26, 176];
  const ROW_Y = [64, 152, 240];
  const SLOT_OFFSETS_X = [27, 69, 111];
  const ITEM_DRAW_W = 40;
  const ITEM_DRAW_H = 50;

  const TIDY_BTN_RECT = coopEnabled
    ? { x: 10, y: 340, w: 102, h: 28 }
    : { x: 18, y: 348, w: 170, h: 36 };
  const UNDO_BTN_RECT = coopEnabled
    ? { x: 117, y: 340, w: 72, h: 28 }
    : { x: 198, y: 348, w: 124, h: 36 };
  const HARMONY_RECT = { x: 194, y: 340, w: 136, h: 28 };

  const pantryJuice = createJuiceState();
  const pantryFever = createFeverState();
  const pantryParticles = createParticlePool();
  const pantryPopups = [];

  let destroyed = false;
  let completed = false;
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;

  let phase = 'play'; // 'play' | 'celebrate' | 'done'
  let celebrateTimer = 0;

  let boxesWrapped = 0;
  let tidyCharges = 2;
  let undoCharges = 2;
  let lastMoveUndo = null;
  let lastTapInfo = { itemId: null, time: -99 };
  let nextItemId = 1;

  // Co-Op deterministic seed, sequence & harmony tracking
  let boardSeed =
    coopOpt && Number.isFinite(Number(coopOpt.seed))
      ? (Number(coopOpt.seed) >>> 0) || 1
      : (((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
  let actionSeq = 0;
  let hostMoves = 0;
  let guestMoves = 0;
  let guestFinishFallback = -1;
  let lastBoardFocus = { x: LOGICAL_W / 2, y: 186 };
  let pressedCoopUi = false;

  // Build 6 cubbies (2 cols x 3 rows, 3 front slots each + back-row queue on top shelves)
  const cubbies = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      cubbies.push({
        idx: row * 2 + col,
        row,
        col,
        x: COL_X[col],
        y: ROW_Y[row],
        w: CUBBY_W,
        h: CUBBY_H,
        slots: [null, null, null], // front row items
        backRow: [],               // peeking waiting back-row wave (on top shelves)
        wrapping: null,            // { timer, duration, typeIndex }
      });
    }
  }

  function getSlotCenter(cubbyIdx, slotIdx) {
    const c = cubbies[cubbyIdx];
    return {
      x: c.x + SLOT_OFFSETS_X[slotIdx],
      y: c.y + c.h - 29,
    };
  }

  function makeItem(typeIndex, cubbyIdx, slotIdx) {
    const pos = getSlotCenter(cubbyIdx, slotIdx);
    return {
      id: nextItemId++,
      typeIndex,
      x: pos.x,
      y: pos.y,
      sx: pos.x,
      sy: pos.y,
      tx: pos.x,
      ty: pos.y,
      moveT: 1,
      moveDur: 0.2,
      popAnim: 1,
    };
  }

  // Populate 6 complete triplets (18 items): 15 on front slots (3 empty breathing slots) + 3 back-row wave on top shelves
  function populatePantry(seedVal = null) {
    nextItemId = 1;
    const rng = seedVal != null ? mulberry32(seedVal) : Math.random;
    const pool = [];
    for (let t = 0; t < PANTRY_TYPES.length; t++) {
      pool.push(t, t, t); // 6 treats x 3 = 18 items
    }

    // Retry shuffle if any front cubby starts pre-solved (all 3 identical)
    let frontItems = [];
    let backItems = [];
    for (let attempt = 0; attempt < 30; attempt++) {
      shuffleArray(pool, rng);
      frontItems = pool.slice(0, 15);
      backItems = pool.slice(15, 18);

      // Layout counts per cubby: [2, 2, 3, 2, 3, 3] = 15 front items, 3 empty slots (Cubbies 0, 1, 3)
      // Top shelves (Cubby 0 & Cubby 1) each start with 2 front items -> effortless 2-move reveal of back wave!
      const counts = [2, 2, 3, 2, 3, 3];
      let cursor = 0;
      let anySolved = false;
      for (let ci = 0; ci < 6; ci++) {
        const cnt = counts[ci];
        if (cnt === 3) {
          if (frontItems[cursor] === frontItems[cursor + 1] && frontItems[cursor] === frontItems[cursor + 2]) {
            anySolved = true;
            break;
          }
        }
        cursor += cnt;
      }
      if (!anySolved) break;
    }

    const counts = [2, 2, 3, 2, 3, 3];
    let cursor = 0;
    for (let ci = 0; ci < 6; ci++) {
      const cnt = counts[ci];
      cubbies[ci].slots = [null, null, null];
      cubbies[ci].backRow = [];
      cubbies[ci].wrapping = null;
      for (let si = 0; si < cnt; si++) {
        cubbies[ci].slots[si] = makeItem(frontItems[cursor++], ci, si);
      }
    }
    // 3 waiting back-row treats peeking on top shelves (2 behind Cubby 0, 1 behind Cubby 1)
    cubbies[0].backRow = [backItems[0], backItems[1]];
    cubbies[1].backRow = [backItems[2]];
  }

  populatePantry(coopEnabled ? boardSeed : null);

  // Selection & Drag state (supports BOTH Tap-Tap and Drag-Drop!)
  let selected = null; // { cubbyIdx, slotIdx, item }
  let dragState = null; // { cubbyIdx, slotIdx, item, startX, startY, curX, curY, isDragging }
  let partnerSwoop = null; // { x, y, sx, sy, ex, ey, t, duration, text }
  let partnerBanner = null;
  const particles = [];
  const badges = [];

  const abortCtrl = new AbortController();
  let coop = null;

  function recordContributor(who) {
    if (!coopEnabled || !coop) return;
    const hostWho = coop.isHost ? coop.myWho : coop.partnerWho;
    if (who === hostWho) hostMoves += 1;
    else guestMoves += 1;
  }

  function emitProgress() {
    if (destroyed || !onProgress) return;
    const harmony = coopEnabled ? computeHarmony(hostMoves, guestMoves) : null;
    try {
      onProgress({
        boxesWrapped,
        totalBoxes: TOTAL_BOXES,
        score: boxesWrapped,
        canCollectEarly: boxesWrapped >= 2,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        statusText: harmony && harmony.active
          ? `Gift Boxes Wrapped: ${boxesWrapped}/${TOTAL_BOXES} (${harmony.shortLabel})`
          : `Gift Boxes Wrapped: ${boxesWrapped}/${TOTAL_BOXES}`,
      });
    } catch {
      // Ignore host callback error
    }
  }

  function spawnSparkles(x, y, count = 10) {
    const palette = ['#FFE37A', '#FFF6CC', '#F293A3', '#A7D884'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 42 + Math.random() * 80;
      particles.push({
        type: i % 3 === 0 ? 'heart' : 'sparkle',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 36,
        size: 5 + Math.random() * 4,
        age: 0,
        life: 0.62 + Math.random() * 0.3,
        color: palette[i % palette.length],
      });
    }
  }

  function finishAndReport(allDone) {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';
    const isAll = Boolean(allDone || boxesWrapped >= TOTAL_BOXES);
    const baseCoins = 25 + boxesWrapped * 3;
    const harmony = coopEnabled ? computeHarmony(hostMoves, guestMoves) : null;
    const coins = harmony ? Math.round(baseCoins * harmony.multiplier) : baseCoins;
    try {
      onComplete?.({
        gameId: 'pantry',
        title: isAll ? 'Sparkling Tidy Pantry!' : 'Pantry Gift Boxes Wrapped!',
        coins,
        baseCoins,
        coop: coopEnabled,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        harmonyMultiplier: harmony ? harmony.multiplier : 1,
        berries: 0,
        yarn: boxesWrapped >= 4 ? 2 : 1,
        oak: 2 + (isAll ? 1 : 0),
        score: boxesWrapped,
        boxesWrapped,
        hadFever: pantryFever.triggeredCount > 0,
        summary: harmony && harmony.active
          ? `${boxesWrapped}/${TOTAL_BOXES} Gift Boxes Wrapped, ${harmony.label}`
          : `${boxesWrapped}/${TOTAL_BOXES} Gift Boxes Wrapped`,
      });
    } catch {
      // Ignore host callback error
    }
  }

  function capturePantrySnapshot() {
    return {
      boxesWrapped,
      tidyCharges,
      hostMoves,
      guestMoves,
      cubbies: cubbies.map((c) => ({
        slots: c.wrapping ? [null, null, null] : c.slots.map((it) => (it ? it.typeIndex : null)),
        backRow: c.backRow.slice(),
      })),
    };
  }

  function restorePantrySnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    boxesWrapped = Number(snap.boxesWrapped) || 0;
    tidyCharges = Number(snap.tidyCharges ?? 2);
    hostMoves = Number(snap.hostMoves) || 0;
    guestMoves = Number(snap.guestMoves) || 0;
    selected = null;
    dragState = null;
    nextItemId = 1;
    if (Array.isArray(snap.cubbies)) {
      for (let ci = 0; ci < Math.min(cubbies.length, snap.cubbies.length); ci++) {
        const src = snap.cubbies[ci];
        cubbies[ci].wrapping = null;
        cubbies[ci].backRow = Array.isArray(src.backRow) ? src.backRow.slice() : [];
        cubbies[ci].slots = [null, null, null];
        if (Array.isArray(src.slots)) {
          for (let si = 0; si < 3; si++) {
            const tIdx = src.slots[si];
            if (typeof tIdx === 'number') {
              cubbies[ci].slots[si] = makeItem(tIdx, ci, si);
            }
          }
        }
      }
    }
    emitProgress();
  }

  function revealBackRowIfEmpty(cubby) {
    if (cubby.wrapping || cubby.backRow.length === 0) return;
    const isEmpty = cubby.slots.every((s) => s === null);
    if (!isEmpty) return;

    const toReveal = cubby.backRow.splice(0, 3);
    for (let si = 0; si < toReveal.length; si++) {
      const it = makeItem(toReveal[si], cubby.idx, si);
      it.popAnim = 0;
      cubby.slots[si] = it;
    }
    sound?.pop?.();
    spawnSparkles(cubby.x + cubby.w / 2, cubby.y + cubby.h / 2, 6);
  }

  function checkCubbyMatch(cubby) {
    if (cubby.wrapping) return;
    const [a, b, c] = cubby.slots;
    if (!a || !b || !c) return;
    if (a.moveT < 1 || b.moveT < 1 || c.moveT < 1) return;
    if (a.typeIndex === b.typeIndex && b.typeIndex === c.typeIndex) {
      cubby.wrapping = { timer: 0, duration: 0.62, typeIndex: a.typeIndex };
      if (selected && selected.cubbyIdx === cubby.idx) selected = null;
      sound?.chime?.(Math.min(7, boxesWrapped));
      spawnSparkles(cubby.x + cubby.w / 2, cubby.y + cubby.h / 2, 12);
    }
  }

  function moveItemToSlot(fromCubbyIdx, fromSlotIdx, toCubbyIdx, toSlotIdx, actorWho = null) {
    const srcCubby = cubbies[fromCubbyIdx];
    const dstCubby = cubbies[toCubbyIdx];
    if (!srcCubby || !dstCubby || dstCubby.wrapping || srcCubby.wrapping) return false;
    const item = srcCubby.slots[fromSlotIdx];
    if (!item || dstCubby.slots[toSlotIdx] !== null) return false;

    srcCubby.slots[fromSlotIdx] = null;
    dstCubby.slots[toSlotIdx] = item;

    const dest = getSlotCenter(toCubbyIdx, toSlotIdx);
    item.sx = item.x;
    item.sy = item.y;
    item.tx = dest.x;
    item.ty = dest.y;
    item.moveT = 0;
    item.moveDur = 0.2;

    if (selected && (selected.item.id === item.id || (selected.cubbyIdx === fromCubbyIdx && selected.slotIdx === fromSlotIdx))) {
      selected = null;
    }
    if (!coopEnabled) {
      lastMoveUndo = { fromCubby: fromCubbyIdx, fromSlot: fromSlotIdx, toCubby: toCubbyIdx, toSlot: toSlotIdx };
    }
    if (coopEnabled && actorWho) {
      recordContributor(actorWho);
      if (coop && actorWho === coop.partnerWho) {
        spawnSparkles(dest.x, dest.y, 5);
      }
      emitProgress();
    }
    sound?.woodClick?.();
    revealBackRowIfEmpty(srcCubby);
    return true;
  }

  function findBestEmptySlotInCubby(cubbyIdx, nearX = null) {
    const c = cubbies[cubbyIdx];
    if (!c || c.wrapping) return -1;
    let bestSlot = -1;
    let bestDist = Infinity;
    for (let si = 0; si < 3; si++) {
      if (c.slots[si] !== null) continue;
      if (nearX === null) return si;
      const cx = c.x + SLOT_OFFSETS_X[si];
      const d = Math.abs(nearX - cx);
      if (d < bestDist) {
        bestDist = d;
        bestSlot = si;
      }
    }
    return bestSlot;
  }

  function triggerPartnerTidy(actorWho = null) {
    if (phase !== 'play' || tidyCharges <= 0) return false;

    // Collect every remaining treat (front first, then back-row)
    const frontByType = new Map();
    const allByType = new Map();
    for (const c of cubbies) {
      if (c.wrapping) continue;
      for (let si = 0; si < 3; si++) {
        const it = c.slots[si];
        if (!it) continue;
        const fList = frontByType.get(it.typeIndex) || [];
        fList.push({ source: 'front', cubbyIdx: c.idx, slotIdx: si, item: it });
        frontByType.set(it.typeIndex, fList);

        const aList = allByType.get(it.typeIndex) || [];
        aList.push({ source: 'front', cubbyIdx: c.idx, slotIdx: si, item: it });
        allByType.set(it.typeIndex, aList);
      }
      for (let bi = 0; bi < c.backRow.length; bi++) {
        const tIdx = c.backRow[bi];
        const aList = allByType.get(tIdx) || [];
        aList.push({ source: 'back', cubbyIdx: c.idx, backIdx: bi, typeIndex: tIdx });
        allByType.set(tIdx, aList);
      }
    }

    // Prefer a treat type that already has 3 visible on front shelves; otherwise pick any type with 3 left
    let chosenType = -1;
    let chosenRefs = null;
    for (const [tIdx, list] of frontByType.entries()) {
      if (list.length >= 3) {
        chosenType = tIdx;
        chosenRefs = list.slice(0, 3);
        break;
      }
    }
    if (chosenType < 0) {
      for (const [tIdx, list] of allByType.entries()) {
        if (list.length >= 3) {
          chosenType = tIdx;
          chosenRefs = list.slice(0, 3);
          break;
        }
      }
    }
    if (chosenType < 0 || !chosenRefs) return false;

    tidyCharges -= 1;
    selected = null;
    dragState = null;
    if (coopEnabled && actorWho) recordContributor(actorWho);

    // Pick a target cubby: prefer one already holding chosenType or an empty one
    let targetCubby = cubbies.find((c) => !c.wrapping && c.slots.every((s) => s === null));
    if (!targetCubby) {
      targetCubby = cubbies.find((c) => !c.wrapping && c.slots.some((s) => s && s.typeIndex === chosenType)) ||
                    cubbies.find((c) => !c.wrapping);
    }
    if (!targetCubby) return false;

    // Remove the 3 chosen items from their current locations (descending backIdx safe)
    const backRemovals = [];
    const gatheredItems = [];
    for (const ref of chosenRefs) {
      if (ref.source === 'front') {
        cubbies[ref.cubbyIdx].slots[ref.slotIdx] = null;
        gatheredItems.push(ref.item);
      } else {
        backRemovals.push({ cubbyIdx: ref.cubbyIdx, backIdx: ref.backIdx });
        const fresh = makeItem(chosenType, ref.cubbyIdx, 1);
        gatheredItems.push(fresh);
      }
    }
    backRemovals.sort((a, b) => b.backIdx - a.backIdx);
    for (const br of backRemovals) {
      cubbies[br.cubbyIdx].backRow.splice(br.backIdx, 1);
    }

    // Gently relocate any other unrelated items sitting in targetCubby to open slots elsewhere
    for (let si = 0; si < 3; si++) {
      const displaced = targetCubby.slots[si];
      if (!displaced) continue;
      targetCubby.slots[si] = null;
      let placed = false;
      for (const other of cubbies) {
        if (other.idx === targetCubby.idx || other.wrapping) continue;
        const freeSi = findBestEmptySlotInCubby(other.idx);
        if (freeSi >= 0) {
          other.slots[freeSi] = displaced;
          const pos = getSlotCenter(other.idx, freeSi);
          displaced.sx = displaced.x;
          displaced.sy = displaced.y;
          displaced.tx = pos.x;
          displaced.ty = pos.y;
          displaced.moveT = 0;
          displaced.moveDur = 0.22;
          placed = true;
          break;
        }
      }
      if (!placed) {
        // Put displaced safely into backRow so no item is ever lost
        cubbies[0].backRow.push(displaced.typeIndex);
      }
    }

    // Slide the 3 matching items smoothly into targetCubby -> triggers Gift Box wrap!
    for (let si = 0; si < 3; si++) {
      const it = gatheredItems[si];
      const pos = getSlotCenter(targetCubby.idx, si);
      it.sx = it.x;
      it.sy = it.y;
      it.tx = pos.x;
      it.ty = pos.y;
      it.moveT = 0;
      it.moveDur = 0.26;
      targetCubby.slots[si] = it;
    }

    // Reveal any emptied back rows on other cubbies
    for (const c of cubbies) {
      if (c.idx !== targetCubby.idx) revealBackRowIfEmpty(c);
    }

    const tcX = targetCubby.x + targetCubby.w / 2;
    const tcY = targetCubby.y + targetCubby.h / 2;
    partnerSwoop = {
      sx: LOGICAL_W / 2,
      sy: 355,
      ex: tcX,
      ey: tcY - 12,
      t: 0,
      duration: 0.72,
    };
    partnerBanner = {
      text: 'Wrapped one for us!',
      age: 0,
      life: 2.2,
      bg: '#FFF6E2',
      color: '#804A1A',
    };
    sound?.bell?.();
    emitProgress();
    return true;
  }

  function applySequencedPantryAction(pkt) {
    if (!pkt || phase !== 'play') return false;
    const who = pkt.who || (coop ? coop.partnerWho : 'you');
    if (pkt.action === 'move') {
      return moveItemToSlot(pkt.fromCubby, pkt.fromSlot, pkt.toCubby, pkt.toSlot, who);
    }
    if (pkt.action === 'helper' && pkt.helper === 'tidy') {
      return triggerPartnerTidy(who);
    }
    if (pkt.action === 'finish') {
      finishAndReport(boxesWrapped >= TOTAL_BOXES);
      return true;
    }
    return false;
  }

  function dispatchLocalPantryAction(actionPayload) {
    if (!coop || !coop.enabled) {
      return applySequencedPantryAction({ ...actionPayload, who: 'you' });
    }
    if (coop.isGuest) {
      coop.send({
        type: 'board_req',
        game: 'pantry',
        ...actionPayload,
        who: coop.myWho,
      });
      return true;
    }
    const ok = applySequencedPantryAction({ ...actionPayload, who: coop.myWho });
    if (!ok) return false;
    actionSeq += 1;
    coop.send({
      type: 'board_action',
      game: 'pantry',
      ...actionPayload,
      who: coop.myWho,
      seq: actionSeq,
    });
    return true;
  }

  function handlePantryPacket(pkt) {
    if (!coop || !coop.enabled || destroyed || !pkt) return;
    if (pkt.game && pkt.game !== 'pantry') return;

    if (coop.isHost) {
      if (pkt.type === 'board_sync_req') {
        coop.send({
          type: 'board_init',
          game: 'pantry',
          seed: boardSeed,
          seq: actionSeq,
          snapshot: capturePantrySnapshot(),
        });
        return;
      }
      if (pkt.type === 'board_req') {
        const reqWho = pkt.who || coop.partnerWho;
        const ok = applySequencedPantryAction({ ...pkt, who: reqWho });
        if (!ok) {
          coop.send({ type: 'board_reject', game: 'pantry' });
          return;
        }
        actionSeq += 1;
        coop.send({
          type: 'board_action',
          game: 'pantry',
          action: pkt.action,
          fromCubby: pkt.fromCubby,
          fromSlot: pkt.fromSlot,
          toCubby: pkt.toCubby,
          toSlot: pkt.toSlot,
          helper: pkt.helper,
          who: reqWho,
          seq: actionSeq,
        });
      }
      return;
    }

    // Guest handling
    if (pkt.type === 'board_init') {
      const nextSeed = Number(pkt.seed) >>> 0;
      const nextSeq = Number(pkt.seq) || 0;
      if (pkt.snapshot) {
        boardSeed = nextSeed || boardSeed;
        actionSeq = nextSeq;
        restorePantrySnapshot(pkt.snapshot);
      } else if (nextSeed && nextSeed !== boardSeed && actionSeq === 0) {
        boardSeed = nextSeed;
        populatePantry(boardSeed);
        selected = null;
        dragState = null;
        emitProgress();
      }
      return;
    }
    if (pkt.type === 'board_action') {
      const seq = Number(pkt.seq) || 0;
      if (seq > 0 && seq <= actionSeq) return;
      if (seq > actionSeq + 1) {
        coop.send({ type: 'board_sync_req', game: 'pantry' });
        return;
      }
      actionSeq = seq || actionSeq + 1;
      applySequencedPantryAction(pkt);
      return;
    }
    if (pkt.type === 'board_reject') {
      selected = null;
      dragState = null;
      for (const c of cubbies) {
        if (c.wrapping) continue;
        for (let si = 0; si < 3; si++) {
          const it = c.slots[si];
          if (!it) continue;
          const home = getSlotCenter(c.idx, si);
          if (Math.hypot(it.x - home.x, it.y - home.y) > 2) {
            it.sx = it.x;
            it.sy = it.y;
            it.tx = home.x;
            it.ty = home.y;
            it.moveT = 0;
            it.moveDur = 0.16;
          }
        }
      }
      sound?.woodClick?.();
    }
  }

  function update(dt) {
    elapsed += dt;
    updateFeverState(pantryFever, dt);
    pantryParticles.update(dt);
    if (consumeHitstop(pantryJuice, dt)) {
      return;
    }

    if (partnerBanner) {
      partnerBanner.age += dt;
      if (partnerBanner.age >= partnerBanner.life) partnerBanner = null;
    }
    if (partnerSwoop) {
      partnerSwoop.t += dt;
      if (partnerSwoop.t >= partnerSwoop.duration) partnerSwoop = null;
    }

    // Update sliding items & check shelf gift-box matches
    for (const c of cubbies) {
      let finishedSlide = false;
      for (let si = 0; si < 3; si++) {
        const it = c.slots[si];
        if (!it) continue;
        if (it.popAnim < 1) it.popAnim = Math.min(1, it.popAnim + dt * 4.5);
        if (it.moveT < 1) {
          it.moveT = Math.min(1, it.moveT + dt / it.moveDur);
          const u = easeOutCubic(it.moveT);
          it.x = lerp(it.sx, it.tx, u);
          it.y = lerp(it.sy, it.ty, u) - Math.sin(u * Math.PI) * 18;
          if (it.moveT >= 1) {
            it.x = it.tx;
            it.y = it.ty;
            finishedSlide = true;
          }
        }
      }
      if (finishedSlide || !c.wrapping) {
        checkCubbyMatch(c);
      }

      // Gift-box wrapping animation
      if (c.wrapping) {
        c.wrapping.timer += dt;
        if (c.wrapping.timer >= c.wrapping.duration) {
          const cx = c.x + c.w / 2;
          const cy = c.y + c.h / 2;
          c.slots = [null, null, null];
          c.wrapping = null;
          lastMoveUndo = null;
          boxesWrapped = Math.min(TOTAL_BOXES, boxesWrapped + 1);
          triggerHitstop(pantryJuice, 30);
          const feverHit = addFeverCharge(pantryFever, 34);
          playCozyHaptic(feverHit ? 'fever' : 'merge');
          pantryParticles.spawnBurst(cx, cy, 14, ['#FFE37A', '#F7CA63', '#F293A3', '#A7D884']);
          spawnSparkles(cx, cy, 14);
          const wrapCoins = Math.round(5 * getFeverMultiplier(pantryFever));
          badges.push({
            text: `+${wrapCoins} Coins!`,
            x: clamp(cx, 62, LOGICAL_W - 62),
            y: cy - 16,
            bg: '#FFF6D4',
            color: '#8E4E12',
            age: 0,
            life: 1.0,
          });
          if (feverHit) {
            spawnPopup(pantryPopups, LOGICAL_W / 2, 118, 'OVEN GLOW x1.5!', '#8C4D10', { bg: '#FFE58A', fontSize: 12.5, life: 1.25 });
          }
          revealBackRowIfEmpty(c);
          emitProgress();

          if (boxesWrapped >= TOTAL_BOXES && phase === 'play') {
            phase = 'celebrate';
            celebrateTimer = 0;
            sound?.celebrate?.();
            spawnSparkles(LOGICAL_W / 2, 178, 22);
            partnerBanner = {
              text: 'Sparkling Tidy Pantry!',
              age: 0,
              life: 2.2,
              bg: '#FFF5CA',
              color: '#824B12',
            };
          }
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      if (pt.age >= pt.life) particles.splice(i, 1);
      else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.type === 'heart' ? -18 * dt : 58 * dt;
      }
    }
    for (let i = badges.length - 1; i >= 0; i--) {
      badges[i].age += dt;
      if (badges[i].age >= badges[i].life) badges.splice(i, 1);
    }

    if (phase === 'celebrate') {
      celebrateTimer += dt;
      if (celebrateTimer >= 0.9) {
        finishAndReport(true);
      }
    }

    if (coopEnabled && coopIsGuest && guestFinishFallback >= 0) {
      guestFinishFallback -= dt;
      if (guestFinishFallback <= 0) {
        guestFinishFallback = -1;
        finishAndReport(boxesWrapped >= TOTAL_BOXES);
      }
    }

    if (coop && coop.enabled) {
      const harmony = computeHarmony(hostMoves, guestMoves);
      coop.update(dt, harmony.fill);
    }
  }

  // ---- Tap-Tap AND Drag-Drop Pointer Handling ----

  function findCubbyAt(px, py) {
    for (const c of cubbies) {
      if (px >= c.x - 4 && px <= c.x + c.w + 4 && py >= c.y - 4 && py <= c.y + c.h + 4) {
        return c.idx;
      }
    }
    return -1;
  }

  function findItemAt(px, py) {
    for (const c of cubbies) {
      if (c.wrapping) continue;
      for (let si = 0; si < 3; si++) {
        const it = c.slots[si];
        if (!it || it.moveT < 1) continue;
        if (Math.abs(px - it.x) <= 21 && Math.abs(py - it.y) <= 28) {
          return { cubbyIdx: c.idx, slotIdx: si, item: it };
        }
      }
    }
    return null;
  }

  function handlePointerDown(e) {
    if (destroyed) return;
    try {
      e.preventDefault();
    } catch {
      // Ignore
    }
    const pt = getLogicalPoint(canvas, e);
    if (pt.y < 368) lastBoardFocus = { x: pt.x, y: pt.y };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, true);
      if (coop.handlePointerDown(pt)) {
        pressedCoopUi = true;
        return;
      }
    }
    if (phase !== 'play') return;

    // 1. Check Maya's Tidy helper pill
    if (pointInRect(pt.x, pt.y, TIDY_BTN_RECT)) {
      lastMoveUndo = null;
      dispatchLocalPantryAction({ action: 'helper', helper: 'tidy' });
      return;
    }

    // 1b. Check 1-step Undo button
    if (pointInRect(pt.x, pt.y, UNDO_BTN_RECT)) {
      if (!coopEnabled && undoCharges > 0 && lastMoveUndo) {
        const u = lastMoveUndo;
        const src = cubbies[u.toCubby];
        const dst = cubbies[u.fromCubby];
        if (src && dst && !src.wrapping && !dst.wrapping && src.slots[u.toSlot] && dst.slots[u.fromSlot] === null) {
          undoCharges -= 1;
          lastMoveUndo = null;
          const item = src.slots[u.toSlot];
          src.slots[u.toSlot] = null;
          dst.slots[u.fromSlot] = item;
          const dest = getSlotCenter(u.fromCubby, u.fromSlot);
          item.sx = item.x;
          item.sy = item.y;
          item.tx = dest.x;
          item.ty = dest.y;
          item.moveT = 0;
          item.moveDur = 0.18;
          sound?.paper?.();
          playCozyHaptic('soft');
          spawnPopup(pantryPopups, LOGICAL_W / 2, 326, 'Move Undone!', '#6E4B39', { bg: '#FFF8E3', fontSize: 11, life: 0.8 });
        }
      } else {
        sound?.woodClick?.();
      }
      return;
    }

    // 2. Check if touching a front item (starts potential drag OR tap selection)
    const hitItem = findItemAt(pt.x, pt.y);
    if (hitItem) {
      dragState = {
        cubbyIdx: hitItem.cubbyIdx,
        slotIdx: hitItem.slotIdx,
        item: hitItem.item,
        startX: pt.x,
        startY: pt.y,
        curX: pt.x,
        curY: pt.y,
        isDragging: false,
      };
      try {
        if (typeof canvas.setPointerCapture === 'function') {
          canvas.setPointerCapture(e.pointerId);
        }
      } catch {
        // Safe fallback
      }
      return;
    }

    // 3. Tapped an empty slot / cubby while an item is selected -> move smoothly!
    if (selected) {
      const targetCubbyIdx = findCubbyAt(pt.x, pt.y);
      if (targetCubbyIdx >= 0) {
        const freeSlot = findBestEmptySlotInCubby(targetCubbyIdx, pt.x);
        if (freeSlot >= 0) {
          dispatchLocalPantryAction({
            action: 'move',
            fromCubby: selected.cubbyIdx,
            fromSlot: selected.slotIdx,
            toCubby: targetCubbyIdx,
            toSlot: freeSlot,
          });
          selected = null;
          return;
        }
      }
      // Tapped outside any open cubby -> gently deselect
      selected = null;
      sound?.woodClick?.();
    }
  }

  function handlePointerMove(e) {
    if (destroyed) return;
    const pt = getLogicalPoint(canvas, e);
    if (pt.y < 368) lastBoardFocus = { x: pt.x, y: pt.y };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, Boolean(dragState));
    }
    if (phase !== 'play' || !dragState) return;
    dragState.curX = pt.x;
    dragState.curY = pt.y;
    if (!dragState.isDragging && Math.hypot(pt.x - dragState.startX, pt.y - dragState.startY) > 7) {
      dragState.isDragging = true;
      selected = null;
    }
  }

  function handlePointerUp(e) {
    if (destroyed) return;
    const pt = getLogicalPoint(canvas, e);
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, false);
    }
    if (pressedCoopUi) {
      pressedCoopUi = false;
      return;
    }
    if (phase !== 'play' || !dragState) return;
    const ds = dragState;
    dragState = null;

    try {
      if (typeof canvas.hasPointerCapture === 'function' && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (ds.isDragging) {
      // Drop dragged item onto hovered cubby if it has an empty slot
      const targetCubbyIdx = findCubbyAt(pt.x, pt.y);
      if (targetCubbyIdx >= 0) {
        const freeSlot = findBestEmptySlotInCubby(targetCubbyIdx, pt.x);
        if (freeSlot >= 0) {
          ds.item.x = pt.x;
          ds.item.y = pt.y;
          dispatchLocalPantryAction({
            action: 'move',
            fromCubby: ds.cubbyIdx,
            fromSlot: ds.slotIdx,
            toCubby: targetCubbyIdx,
            toSlot: freeSlot,
          });
          return;
        }
      }
      // Otherwise glide gently back to home slot
      const home = getSlotCenter(ds.cubbyIdx, ds.slotIdx);
      ds.item.sx = pt.x;
      ds.item.sy = pt.y;
      ds.item.tx = home.x;
      ds.item.ty = home.y;
      ds.item.moveT = 0;
      ds.item.moveDur = 0.16;
      sound?.woodClick?.();
      return;
    }

    // It was a clean Tap on ds.item!
    const isDoubleTap = lastTapInfo.itemId === ds.item.id && (elapsed - lastTapInfo.time) <= 0.38;
    lastTapInfo = { itemId: ds.item.id, time: elapsed };

    if (isDoubleTap) {
      let bestCubby = -1;
      let bestScore = -1;
      for (const c of cubbies) {
        if (c.idx === ds.cubbyIdx || c.wrapping) continue;
        const openSlot = findBestEmptySlotInCubby(c.idx, null);
        if (openSlot < 0) continue;
        const matchCount = c.slots.filter((s) => s && s.typeIndex === ds.item.typeIndex).length;
        const emptyCount = c.slots.filter((s) => s === null).length;
        const candScore = matchCount === 2 ? 100 : matchCount === 1 ? 50 : emptyCount === 3 ? 20 : 1;
        if (candScore > bestScore) {
          bestScore = candScore;
          bestCubby = c.idx;
        }
      }
      if (bestCubby >= 0) {
        const freeSlot = findBestEmptySlotInCubby(bestCubby, null);
        if (freeSlot >= 0) {
          lastTapInfo = { itemId: null, time: -99 };
          dispatchLocalPantryAction({
            action: 'move',
            fromCubby: ds.cubbyIdx,
            fromSlot: ds.slotIdx,
            toCubby: bestCubby,
            toSlot: freeSlot,
          });
          selected = null;
          playCozyHaptic('pop');
          return;
        }
      }
    }

    if (selected && selected.item.id === ds.item.id) {
      // Tap same item -> set back down
      selected = null;
      sound?.woodClick?.();
    } else if (
      selected &&
      selected.cubbyIdx !== ds.cubbyIdx &&
      selected.item.typeIndex === ds.item.typeIndex
    ) {
      // Tapping a matching treat in another cubby with space slides the lifted treat right beside it!
      const freeSlot = findBestEmptySlotInCubby(ds.cubbyIdx, pt.x);
      if (freeSlot >= 0) {
        dispatchLocalPantryAction({
          action: 'move',
          fromCubby: selected.cubbyIdx,
          fromSlot: selected.slotIdx,
          toCubby: ds.cubbyIdx,
          toSlot: freeSlot,
        });
        selected = null;
      } else {
        selected = { cubbyIdx: ds.cubbyIdx, slotIdx: ds.slotIdx, item: ds.item };
        sound?.woodClick?.();
      }
    } else {
      selected = { cubbyIdx: ds.cubbyIdx, slotIdx: ds.slotIdx, item: ds.item };
      sound?.woodClick?.();
    }
  }

  function handlePointerCancel() {
    dragState = null;
    pressedCoopUi = false;
    if (coop && coop.enabled) {
      coop.onLocalPointer(lastBoardFocus.x, lastBoardFocus.y, false);
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (dragState) handlePointerMove(e);
    },
    { signal: abortCtrl.signal }
  );
  window.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
  window.addEventListener('pointercancel', handlePointerCancel, { signal: abortCtrl.signal });

  // ---- Rendering ----

  function drawPantryItem(x, y, typeIndex, { scale = 1, alpha = 1, tilt = 0, shadow = false, glow = false } = {}) {
    const def = PANTRY_TYPES[typeIndex] || PANTRY_TYPES[0];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    if (glow) {
      ctx.beginPath();
      ctx.ellipse(0, 2, 23, 27, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 230, 122, 0.58)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#E6A035';
      ctx.stroke();
    }

    if (shadow) {
      ctx.beginPath();
      ctx.ellipse(0, 23, 15, 4.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(74, 53, 42, 0.2)';
      ctx.fill();
    }

    const sp = getSprite(def.id);
    if (sp) {
      ctx.drawImage(sp, -ITEM_DRAW_W / 2, -ITEM_DRAW_H / 2, ITEM_DRAW_W, ITEM_DRAW_H);
    } else {
      traceRoundedRect(ctx, -15, -20, 30, 40, 6);
      ctx.fillStyle = def.fill;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPantryBackdropAndCabinet() {
    // Cozy cream cottage kitchen plaster wall
    ctx.fillStyle = '#FFF9EC';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Soft wallpaper stripe
    ctx.fillStyle = 'rgba(243, 224, 198, 0.42)';
    for (let x = 0; x < LOGICAL_W; x += 26) {
      ctx.fillRect(x, 0, 12, LOGICAL_H);
    }

    // Honey-Oak Cottage Pantry Cabinet Body
    traceRoundedRect(ctx, 16, 46, LOGICAL_W - 32, 290, 14);
    ctx.fillStyle = '#D9A66E';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Scalloped decorative cornice header on cabinet top
    traceRoundedRect(ctx, 12, 42, LOGICAL_W - 24, 16, 8);
    ctx.fillStyle = '#E7B982';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Highlight stripe along cornice
    ctx.beginPath();
    ctx.moveTo(22, 47);
    ctx.lineTo(LOGICAL_W - 22, 47);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 245, 224, 0.7)';
    ctx.stroke();

    const hoveredCubby =
      dragState && dragState.isDragging ? findCubbyAt(dragState.curX, dragState.curY) : -1;

    // 6 Cubby Shelves
    for (const c of cubbies) {
      const hasOpenSlot = !c.wrapping && c.slots.some((s) => s === null);
      const isHighlight =
        (hoveredCubby === c.idx && hasOpenSlot) ||
        (selected && selected.cubbyIdx !== c.idx && hasOpenSlot);

      // Recessed warm cocoa interior
      traceRoundedRect(ctx, c.x, c.y, c.w, c.h, 8);
      const recessGrad = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
      recessGrad.addColorStop(0, '#B98453');
      recessGrad.addColorStop(0.65, '#CFA06E');
      recessGrad.addColorStop(1, '#E3BA89');
      ctx.fillStyle = recessGrad;
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Warm shelf floor lip
      ctx.fillStyle = '#EAC392';
      ctx.fillRect(c.x + 2, c.y + c.h - 10, c.w - 4, 8);
      ctx.beginPath();
      ctx.moveTo(c.x + 2, c.y + c.h - 10);
      ctx.lineTo(c.x + c.w - 2, c.y + c.h - 10);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#9A693E';
      ctx.stroke();

      // Gentle glowing slot guide when player has a lifted/dragged treat ready to place
      if (isHighlight) {
        traceRoundedRect(ctx, c.x + 2, c.y + 2, c.w - 4, c.h - 4, 6);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = hoveredCubby === c.idx ? '#FFE26A' : 'rgba(255, 232, 138, 0.55)';
        ctx.stroke();
      }

      // Waiting back-row wave peeking softly in warm silhouette behind front row!
      if (c.backRow.length > 0) {
        for (let bi = 0; bi < Math.min(3, c.backRow.length); bi++) {
          const pos = getSlotCenter(c.idx, bi);
          drawPantryItem(pos.x, pos.y - 10, c.backRow[bi], {
            scale: 0.72,
            alpha: 0.36,
          });
        }
      }

      // Empty slot subtle oval resting markers
      for (let si = 0; si < 3; si++) {
        if (c.slots[si] === null && !c.wrapping) {
          const pos = getSlotCenter(c.idx, si);
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y + 21, 13, 3.6, 0, 0, Math.PI * 2);
          ctx.fillStyle = isHighlight ? 'rgba(255, 238, 158, 0.55)' : 'rgba(116, 77, 46, 0.2)';
          ctx.fill();
        }
      }
    }
  }

  function drawPantryItemsAndBoxes() {
    let draggedItemRef = dragState && dragState.isDragging ? dragState.item : null;

    for (const c of cubbies) {
      if (c.wrapping) {
        const u = clamp(c.wrapping.timer / c.wrapping.duration, 0, 1);
        const cx = c.x + c.w / 2;
        const cy = c.y + c.h / 2 + 2;

        if (u < 0.38) {
          // 3 matching treats bounce joyfully inward together
          const k = easeOutCubic(u / 0.38);
          for (let si = 0; si < 3; si++) {
            const it = c.slots[si];
            if (!it) continue;
            const ix = lerp(it.x, cx, k * 0.72);
            const iy = it.y - Math.sin(k * Math.PI) * 14;
            drawPantryItem(ix, iy, it.typeIndex, { scale: lerp(1, 0.72, k) });
          }
        } else {
          // Rosy ribbon-tied Gift Box pops into place & sparkles!
          const bu = (u - 0.38) / 0.62;
          const sc = bu < 0.45 ? easeOutBack(bu / 0.45) : lerp(1, 0.85, (bu - 0.45) / 0.55);
          const alpha = bu > 0.7 ? (1 - bu) / 0.3 : 1;
          const boxSp = getSprite('pantry_giftbox');
          ctx.save();
          ctx.globalAlpha = clamp(alpha, 0, 1);
          ctx.translate(cx, cy - bu * 12);
          ctx.scale(sc, sc);
          if (boxSp) {
            ctx.drawImage(boxSp, -34, -34, 68, 68);
          } else {
            traceRoundedRect(ctx, -22, -20, 44, 40, 6);
            ctx.fillStyle = '#F8CB64';
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
        continue;
      }

      // Draw resting & sliding items
      for (let si = 0; si < 3; si++) {
        const it = c.slots[si];
        if (!it || it === draggedItemRef) continue;
        const isSel = selected && selected.item.id === it.id;
        const bobY = isSel ? -10 + Math.sin(elapsed * 7) * 2.5 : 0;
        const popScale = it.popAnim < 1 ? lerp(0.5, 1, easeOutBack(it.popAnim)) : 1;
        drawPantryItem(it.x, it.y + bobY, it.typeIndex, {
          scale: isSel ? 1.09 : popScale,
          shadow: !isSel,
          glow: isSel,
        });
      }
    }

    // Draw actively dragged item on top with lively tilt + live ghost jar silhouette
    if (draggedItemRef && dragState) {
      const hoverIdx = findCubbyAt(dragState.curX, dragState.curY);
      if (hoverIdx >= 0 && hoverIdx !== dragState.cubbyIdx) {
        const hoverCubby = cubbies[hoverIdx];
        const ghostSlot = findBestEmptySlotInCubby(hoverIdx, dragState.curX);
        if (hoverCubby && !hoverCubby.wrapping && ghostSlot >= 0) {
          const gPos = getSlotCenter(hoverIdx, ghostSlot);
          const matchingInCubby = hoverCubby.slots.filter((s) => s && s.typeIndex === draggedItemRef.typeIndex).length;
          const willWrap = matchingInCubby === 2 && hoverCubby.slots.filter((s) => s === null).length === 1;
          if (willWrap) {
            ctx.save();
            traceRoundedRect(ctx, hoverCubby.x - 2, hoverCubby.y - 2, hoverCubby.w + 4, hoverCubby.h + 4, 10);
            ctx.fillStyle = 'rgba(255, 224, 96, 0.24)';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#F2B830';
            ctx.stroke();
            ctx.restore();
          }
          drawPantryItem(gPos.x, gPos.y, draggedItemRef.typeIndex, {
            scale: 0.96,
            alpha: willWrap ? 0.65 : 0.4,
            glow: willWrap,
          });
        }
      }
      const dx = clamp((dragState.curX - dragState.startX) * 0.004, -0.18, 0.18);
      drawPantryItem(dragState.curX, dragState.curY - 8, draggedItemRef.typeIndex, {
        scale: 1.14,
        tilt: dx,
        glow: true,
      });
    }

    // Partner badge swooping in during "Maya's Tidy"
    if (partnerSwoop) {
      const u = clamp(partnerSwoop.t / partnerSwoop.duration, 0, 1);
      const k = u < 0.55 ? easeOutCubic(u / 0.55) : 1 - easeOutCubic((u - 0.55) / 0.45);
      const px = lerp(partnerSwoop.sx, partnerSwoop.ex, k);
      const py = lerp(partnerSwoop.sy, partnerSwoop.ey, k) - Math.sin(k * Math.PI) * 24;
      const badge = getSprite('partner_badge');
      if (badge) {
        ctx.save();
        ctx.translate(px, py);
        ctx.drawImage(badge, -24, -24, 48, 48);
        ctx.restore();
      }
    }
  }

  function drawPantryHudAndHelper() {
    ctx.save();
    // Top HUD pill
    traceRoundedRect(ctx, 12, 8, LOGICAL_W - 24, 28, 14);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.95)';
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Gift Boxes ${boxesWrapped}/${TOTAL_BOXES}`, 24, 22.5);

    // 6 mini ribbon gift-box pips
    const startX = 160;
    const stepX = 24;
    for (let i = 0; i < TOTAL_BOXES; i++) {
      const bx = startX + i * stepX;
      const done = i < boxesWrapped;
      traceRoundedRect(ctx, bx - 7, 15, 14, 14, 3);
      ctx.fillStyle = done ? '#F7CA63' : '#EFE2CE';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = done ? INK : '#BEA48C';
      ctx.stroke();
      if (done) {
        ctx.beginPath();
        ctx.moveTo(bx, 15);
        ctx.lineTo(bx, 29);
        ctx.moveTo(bx - 7, 22);
        ctx.lineTo(bx + 7, 22);
        ctx.strokeStyle = '#E67D8E';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.restore();

    // Bottom Partner Helper Pill ("Maya's Tidy")
    drawVectorButton(ctx, TIDY_BTN_RECT, {
      label: coopEnabled ? 'Tidy' : `${partnerName}'s Tidy`,
      countText: tidyCharges,
      bg: '#FFF3F6',
      active: Boolean(partnerSwoop),
      disabled: tidyCharges <= 0 || boxesWrapped >= TOTAL_BOXES,
      iconDrawer(c, ix, iy) {
        const sp = getSprite('partner_badge');
        if (sp) {
          c.drawImage(sp, ix - 11, iy - 11, 22, 22);
        } else {
          c.beginPath();
          c.arc(ix, iy, 8, 0, Math.PI * 2);
          c.fillStyle = '#FAD2B4';
          c.fill();
          c.stroke();
        }
      },
    });

    drawVectorButton(ctx, UNDO_BTN_RECT, {
      label: 'Undo',
      countText: undoCharges,
      bg: '#FFF8E8',
      active: false,
      disabled: coopEnabled || undoCharges <= 0 || !lastMoveUndo,
      iconDrawer(c, ix, iy) {
        c.save();
        c.translate(ix, iy);
        c.beginPath();
        c.arc(1, 0, 5.5, -Math.PI * 0.85, Math.PI * 0.4);
        c.lineWidth = 2;
        c.lineCap = 'round';
        c.strokeStyle = INK;
        c.stroke();
        c.beginPath();
        c.moveTo(-4.5, -5);
        c.lineTo(-6, -0.8);
        c.lineTo(-1.8, -1.2);
        c.closePath();
        c.fillStyle = INK;
        c.fill();
        c.restore();
      },
    });

    if (coop && coop.enabled) {
      const harmony = computeHarmony(hostMoves, guestMoves);
      drawHarmonyMeter(ctx, HARMONY_RECT, harmony, coop.harmonyFill, elapsed, true);
    } else {
      // Subtle control cue at very bottom
      ctx.save();
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#7D5C48';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Tap or drag 3 matching treats onto one shelf!', LOGICAL_W / 2, 392);
      ctx.restore();
    }
  }

  function render() {
    dpr = setupHighDpiCanvas(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawPantryBackdropAndCabinet();
    drawPantryItemsAndBoxes();
    drawPartnerBanner(ctx, partnerBanner, 56);

    for (const pt of particles) {
      const alpha = clamp(1 - pt.age / pt.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.type === 'heart') drawHeart(ctx, pt.x, pt.y, pt.size, pt.color);
      else drawSparkle(ctx, pt.x, pt.y, pt.size, pt.color);
      ctx.restore();
    }
    pantryParticles.draw(ctx);
    for (const b of badges) drawFloatingBadge(ctx, b);
    drawFloatingPopups(ctx, pantryPopups, 1 / 60);

    drawPantryHudAndHelper();
    drawFeverRim(ctx, pantryFever, LOGICAL_W, LOGICAL_H);
    if (coop && coop.enabled) {
      coop.renderOverlay(ctx);
    }
  }

  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTime && power && !power.shouldRenderFrame(ts, lastTime)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTime) lastTime = ts;
    const dt = Math.min((ts - lastTime) / 1000, 0.055);
    lastTime = ts;

    update(dt);
    if (destroyed || completed) { rafId = 0; return; }
    render();
    rafId = requestAnimationFrame(loop);
  }

  coop = createCoopSession(options, {
    sound,
    onPacket: handlePantryPacket,
    getFocusPoint: () => ({
      x: clamp(lastBoardFocus.x, 46, LOGICAL_W - 46),
      y: clamp(lastBoardFocus.y, 76, 315),
    }),
  });

  if (coop.enabled) {
    if (coop.isHost) {
      coop.send({
        type: 'board_init',
        game: 'pantry',
        seed: boardSeed,
        seq: actionSeq,
      });
    } else {
      coop.send({ type: 'board_sync_req', game: 'pantry' });
    }
  }

  emitProgress();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      abortCtrl.abort();
      coop.destroy();
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    finishEarly() {
      if (destroyed || completed) return;
      if (coop.enabled && coop.isGuest) {
        coop.send({ type: 'board_req', game: 'pantry', action: 'finish', who: coop.myWho });
        guestFinishFallback = 0.35;
        return;
      }
      dispatchLocalPantryAction({ action: 'finish' });
    },
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}

// ============================================================================
// GAME 4: SUNLIT PANCAKE STACK (startPancakeGame)
// ============================================================================

export function startPancakeGame(canvas, options = {}) {
  initSprites();

  const sound = options.sound || null;
  const coopOpt = options && options.coop && typeof options.coop === 'object' ? options.coop : null;
  const coopEnabled = Boolean(coopOpt && coopOpt.enabled);
  const coopIsGuest = coopEnabled && coopOpt.role === 'guest';
  const herBest = clamp(Math.round(Number(options.herBest) || 8), 1, 8);
  const partnerName =
    (coopOpt && typeof coopOpt.partnerName === 'string' && coopOpt.partnerName.trim()) ||
    options.partnerName ||
    'Maya';
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;
  const onEndlessReady = typeof options.onEndlessReady === 'function' ? options.onEndlessReady : null;

  const pancakeJuice = createJuiceState();
  const pancakeFever = createFeverState();
  const pancakeParticles = createParticlePool();
  const pancakePopups = [];

  const ctx = canvas.getContext('2d');
  let dpr = setupHighDpiCanvas(canvas);

  const TARGET_LAYERS = 8;
  const PLATE_X = 152;
  const PLATE_TOP_Y = 342;
  const LAYER_STEP = 22;
  const PANCAKE_DRAW_W = 108;
  const PANCAKE_DRAW_H = 50;
  const GLIDE_MIN_X = 68;
  const GLIDE_MAX_X = 244;
  const GLIDE_CENTER_X = (GLIDE_MIN_X + GLIDE_MAX_X) / 2;
  const GLIDE_AMP = (GLIDE_MAX_X - GLIDE_MIN_X) / 2;
  const HARMONY_RECT = { x: 14, y: 46, w: 192, h: 19 };
  const TURN_RECT = { x: 212, y: 46, w: 114, h: 19 };
  const SNAP_INTERVAL = 1 / 15;

  let destroyed = false;
  let completed = false;
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;

  let phase = 'aim'; // 'aim' | 'drop' | 'rescue' | 'finale_wait' | 'finale_pour' | 'endless_choice' | 'done'
  let stack = [];
  let fluffyCount = 0;
  let perfectStreak = 0;
  let rescueCount = 0;
  let endlessMode = false;
  const ENDLESS_BTN_RECT = { x: 86, y: 204, w: 168, h: 40 };
  const FINISH_BTN_RECT = { x: 112, y: 254, w: 116, h: 32 };

  // Co-Op turn, sync & harmony tracking
  let hostDrops = 0;
  let guestDrops = 0;
  let actionSeq = 0;
  let snapTimer = 0;
  let pendingGuestDrop = false;
  let guestFinishFallback = -1;
  let pressedCoopUi = false;
  let lastBoardFocus = { x: PLATE_X, y: 190 };

  // Gliding pancake state
  let glidePhase = 0.25;
  let gliderX = GLIDE_CENTER_X;
  let gliderY = 82;
  let gliderAngle = 0;
  let falling = null;

  // Rescue animation state
  let rescue = null;

  // Partner Sous-Chef state
  let partnerMood = 'idle'; // 'idle' | 'cheer' | 'rescue'
  let partnerMoodTimer = 0;
  let partnerSpeech = null;

  // Syrup finale state
  let finaleWaitTimer = 0;
  let finalePourTimer = 0;
  let butterPlayed = false;
  let crownPlayed = false;
  const syrupDrips = [
    { offsetX: -34, maxLen: 26, speed: 1.05, delay: 0.28 },
    { offsetX: -19, maxLen: 40, speed: 1.15, delay: 0.22 },
    { offsetX: -4,  maxLen: 30, speed: 0.95, delay: 0.30 },
    { offsetX: 12,  maxLen: 44, speed: 1.2,  delay: 0.24 },
    { offsetX: 27,  maxLen: 28, speed: 1.0,  delay: 0.32 },
  ];

  // Visual particles & badges
  const particles = [];
  const badges = [];
  const sunMotes = Array.from({ length: 14 }, (_, i) => ({
    x: 20 + ((i * 29) % 300),
    y: 45 + ((i * 47) % 270),
    r: 1.4 + (i % 3) * 0.7,
    speed: 6 + (i % 4) * 3,
    phase: i * 0.9,
  }));

  const abortCtrl = new AbortController();
  let coop = null;

  function isMyTurn() {
    if (!coopEnabled) return true;
    const turnRole = stack.length % 2 === 0 ? 'host' : 'guest';
    return coopIsGuest ? turnRole === 'guest' : turnRole === 'host';
  }

  function recordDropContributor(who) {
    if (!coopEnabled || !coop) return;
    const hostWho = coop.isHost ? coop.myWho : coop.partnerWho;
    if (who === hostWho) hostDrops += 1;
    else guestDrops += 1;
  }

  function emitProgress(stateTag) {
    if (destroyed || !onProgress) return;
    const harmony = coopEnabled ? computeHarmony(hostDrops, guestDrops) : null;
    const statusText =
      phase === 'finale_wait'
        ? 'Tap to pour warm honey syrup!'
        : phase === 'finale_pour'
          ? 'Pouring honey syrup...'
          : harmony && harmony.active
            ? `Layers: ${stack.length}/${TARGET_LAYERS}, Perfect: ${fluffyCount} (${harmony.shortLabel})`
            : `Layers: ${stack.length}/${TARGET_LAYERS}, Perfect: ${fluffyCount}`;
    try {
      onProgress({
        count: stack.length,
        stack: stack.length,
        total: TARGET_LAYERS,
        fluffyCount,
        phase: stateTag || phase,
        canCollectEarly: false,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        statusText,
      });
    } catch {
      // Ignore host callback error
    }
  }

  function finishAndReport(early = false) {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';
    const finalLayers = early ? Math.max(stack.length, 1) : TARGET_LAYERS;
    const baseCoins =
      early && stack.length < TARGET_LAYERS
        ? Math.max(12, Math.round((26 + fluffyCount * 2) * (finalLayers / TARGET_LAYERS)))
        : 26 + fluffyCount * 2;
    const harmony = coopEnabled ? computeHarmony(hostDrops, guestDrops) : null;
    const coins = harmony ? Math.round(baseCoins * harmony.multiplier) : baseCoins;
    const berries = fluffyCount >= 4 ? 3 : 2;
    const summaryLayers = early && stack.length < TARGET_LAYERS ? stack.length : 8;

    try {
      onComplete?.({
        gameId: 'pancake_stack',
        title: 'Sunlit Tower Complete!',
        coins,
        baseCoins,
        coop: coopEnabled,
        harmonyPct: harmony ? harmony.bonusPct : 0,
        harmonyMultiplier: harmony ? harmony.multiplier : 1,
        berries,
        yarn: 0,
        oak: 1,
        score: summaryLayers,
        stack: summaryLayers,
        hadFever: pancakeFever.triggeredCount > 0,
        summary: harmony && harmony.active
          ? `${summaryLayers} Fluffy Layers, ${fluffyCount} Perfect Drops, ${harmony.label}`
          : `${summaryLayers} Fluffy Layers, ${fluffyCount} Perfect Drops`,
      });
    } catch {
      // Ignore host callback error
    }
  }

  function spawnParticles(x, y, type, count) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = type === 'puff' ? 28 + Math.random() * 44 : 45 + Math.random() * 82;
      particles.push({
        type,
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (type === 'heart' ? 42 : 24),
        size: type === 'puff' ? 6 + Math.random() * 6 : 5.5 + Math.random() * 4.5,
        age: 0,
        life: type === 'puff' ? 0.52 + Math.random() * 0.2 : 0.72 + Math.random() * 0.35,
        color:
          type === 'heart'
            ? i % 2 === 0
              ? '#F18696'
              : '#F7B3BE'
            : type === 'sparkle'
              ? i % 2 === 0
                ? '#FFE37A'
                : '#FFF7D1'
              : '#FFF8EB',
      });
    }
  }

  function triggerJellyWave(strength = 1) {
    const n = stack.length;
    for (let i = 0; i < n; i++) {
      const distFromTop = n - 1 - i;
      const falloff = Math.pow(0.84, distFromTop);
      const p = stack[i];
      p.wobbleDelay = distFromTop * 0.026;
      p.pendingSquash = 0.15 * strength * falloff;
    }
  }

  function continueEndless() {
    if (destroyed || completed) return;
    endlessMode = true;
    phase = 'aim';
    gliderY = 72;
    sound?.chime?.(4);
    playCozyHaptic('pop');
    spawnPopup(pancakePopups, LOGICAL_W / 2, 130, 'Endless Stack!', '#8C4D10', { bg: '#FFE68C', fontSize: 12.5, life: 1.1 });
    emitProgress('aim');
  }

  function advanceAfterLand() {
    if (!endlessMode && stack.length >= TARGET_LAYERS) {
      phase = 'finale_wait';
      finaleWaitTimer = 0;
      emitProgress('finale_wait');
    } else {
      phase = 'aim';
      gliderY = clamp(88 - Math.min(stack.length, TARGET_LAYERS) * 1.8, 72, 88);
    }
  }

  function executeDropAt(x, y, angle, actorWho = null) {
    if (destroyed || completed || phase !== 'aim') return false;
    pendingGuestDrop = false;
    sound?.woodClick?.();
    if (coopEnabled && actorWho) recordDropContributor(actorWho);
    falling = {
      x: clamp(Number(x) || gliderX, GLIDE_MIN_X - 6, GLIDE_MAX_X + 6),
      y: clamp(Number(y) || gliderY, 64, 100),
      vy: 120,
      angle: Number(angle) || 0,
    };
    phase = 'drop';
    emitProgress('drop');
    return true;
  }

  function startSyrupPour(fromRemote = false) {
    if (phase !== 'finale_wait') return;
    phase = 'finale_pour';
    finalePourTimer = 0;
    butterPlayed = false;
    crownPlayed = false;
    partnerMood = 'cheer';
    partnerMoodTimer = 2.6;
    sound?.syrup?.();
    if (coop && coop.enabled && coop.isHost && !fromRemote) {
      actionSeq += 1;
      coop.send({ type: 'pancake_action', action: 'pour', seq: actionSeq, who: coop.myWho });
    }
    emitProgress('finale_pour');
  }

  function triggerDrop() {
    if (destroyed || completed) return;
    if (phase === 'aim') {
      if (coopEnabled) {
        if (!isMyTurn()) return;
        if (coopIsGuest) {
          if (pendingGuestDrop) return;
          pendingGuestDrop = true;
          coop.send({
            type: 'pancake_req',
            action: 'drop',
            x: Math.round(gliderX * 10) / 10,
            y: Math.round(gliderY * 10) / 10,
            angle: Math.round(gliderAngle * 1000) / 1000,
            who: coop.myWho,
          });
          return;
        }
        const dx = Math.round(gliderX * 10) / 10;
        const dy = Math.round(gliderY * 10) / 10;
        const da = Math.round(gliderAngle * 1000) / 1000;
        if (executeDropAt(dx, dy, da, coop.myWho)) {
          actionSeq += 1;
          coop.send({
            type: 'pancake_action',
            action: 'drop',
            x: dx,
            y: dy,
            angle: da,
            who: coop.myWho,
            seq: actionSeq,
          });
        }
        return;
      }
      executeDropAt(gliderX, gliderY, gliderAngle, 'you');
    } else if (phase === 'finale_wait') {
      if (coopEnabled && coopIsGuest) {
        coop.send({ type: 'pancake_req', action: 'pour', who: coop.myWho });
        return;
      }
      startSyrupPour(false);
    }
  }

  function broadcastPancakeSnap() {
    if (!coop || !coop.enabled || !coop.isHost || destroyed) return;
    coop.send({
      type: 'pancake_snap',
      glidePhase: Math.round(glidePhase * 1000) / 1000,
      stackLen: stack.length,
      phase,
      hostDrops,
      guestDrops,
    });
  }

  function handlePancakePacket(pkt) {
    if (!coop || !coop.enabled || destroyed || !pkt) return;
    if (coop.isHost) {
      if (pkt.type === 'pancake_sync_req') {
        broadcastPancakeSnap();
        return;
      }
      if (pkt.type === 'pancake_req') {
        const reqWho = pkt.who || coop.partnerWho;
        if (pkt.action === 'drop' && phase === 'aim' && stack.length % 2 === 1) {
          const dx = clamp(Number(pkt.x) || gliderX, GLIDE_MIN_X - 6, GLIDE_MAX_X + 6);
          const dy = clamp(Number(pkt.y) || gliderY, 64, 100);
          const da = Number(pkt.angle) || 0;
          if (executeDropAt(dx, dy, da, reqWho)) {
            actionSeq += 1;
            coop.send({
              type: 'pancake_action',
              action: 'drop',
              x: dx,
              y: dy,
              angle: da,
              who: reqWho,
              seq: actionSeq,
            });
          }
        } else if (pkt.action === 'pour' && phase === 'finale_wait') {
          startSyrupPour(false);
        } else if (pkt.action === 'finish') {
          actionSeq += 1;
          coop.send({ type: 'pancake_action', action: 'finish', seq: actionSeq, who: reqWho });
          finishAndReport(true);
        }
      }
      return;
    }

    // Guest packet handling
    if (pkt.type === 'pancake_snap') {
      if (typeof pkt.hostDrops === 'number') hostDrops = pkt.hostDrops;
      if (typeof pkt.guestDrops === 'number') guestDrops = pkt.guestDrops;
      if (phase === 'aim' && typeof pkt.glidePhase === 'number') {
        const diff = pkt.glidePhase - glidePhase;
        if (Math.abs(diff) > 0.35) glidePhase = pkt.glidePhase;
        else glidePhase += diff * 0.35;
      }
      return;
    }
    if (pkt.type === 'pancake_action') {
      const seq = Number(pkt.seq) || 0;
      if (seq > 0 && seq <= actionSeq) return;
      actionSeq = seq || actionSeq + 1;
      if (pkt.action === 'drop') {
        if (phase === 'rescue' && rescue) {
          stack.push({
            x: rescue.endX,
            y: rescue.y,
            angle: 0,
            spriteKey: 'pancake_idle',
            isFluffy: false,
            scaleX: 1,
            scaleY: 1,
            vScaleX: 0,
            vScaleY: 0,
            wobbleDelay: 0,
            pendingSquash: 0,
          });
          rescue = null;
          phase = 'aim';
        }
        executeDropAt(pkt.x, pkt.y, pkt.angle, pkt.who || coop.partnerWho);
      } else if (pkt.action === 'pour') {
        startSyrupPour(true);
      } else if (pkt.action === 'finish') {
        finishAndReport(true);
      }
    }
  }

  function handlePointerDown(e) {
    if (destroyed) return;
    try {
      e.preventDefault();
    } catch {
      // Ignore
    }
    const pt = getLogicalPoint(canvas, e);
    if (pt.y < 368) lastBoardFocus = { x: pt.x, y: pt.y };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, true);
      if (coop.handlePointerDown(pt)) {
        pressedCoopUi = true;
        return;
      }
    }
    if (phase === 'endless_choice') {
      if (pointInRect(pt.x, pt.y, ENDLESS_BTN_RECT)) {
        continueEndless();
      } else if (pointInRect(pt.x, pt.y, FINISH_BTN_RECT)) {
        finishAndReport(false);
      }
      return;
    }
    triggerDrop();
  }

  function handlePointerMove(e) {
    if (destroyed) return;
    const pt = getLogicalPoint(canvas, e);
    if (pt.y < 368) lastBoardFocus = { x: pt.x, y: pt.y };
    if (coop && coop.enabled) {
      coop.onLocalPointer(pt.x, pt.y, false);
    }
  }

  function handlePointerUp(e) {
    if (destroyed) return;
    pressedCoopUi = false;
    if (coop && coop.enabled) {
      const pt = getLogicalPoint(canvas, e);
      coop.onLocalPointer(pt.x, pt.y, false);
    }
  }

  function handlePointerCancel() {
    pressedCoopUi = false;
    if (coop && coop.enabled) {
      coop.onLocalPointer(lastBoardFocus.x, lastBoardFocus.y, false);
    }
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      triggerDrop();
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  canvas.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
  canvas.addEventListener('pointercancel', handlePointerCancel, { signal: abortCtrl.signal });
  window.addEventListener('keydown', handleKeyDown, { signal: abortCtrl.signal });

  function update(dt) {
    elapsed += dt;
    updateFeverState(pancakeFever, dt);
    pancakeParticles.update(dt);
    if (consumeHitstop(pancakeJuice, dt)) {
      return;
    }

    for (const m of sunMotes) {
      m.y -= m.speed * dt;
      m.x += Math.sin(elapsed * 0.9 + m.phase) * 5 * dt;
      if (m.y < 36) {
        m.y = 325;
        m.x = 24 + Math.random() * 292;
      }
    }

    if (partnerMoodTimer > 0) {
      partnerMoodTimer -= dt;
      if (partnerMoodTimer <= 0 && phase !== 'rescue') {
        partnerMood = 'idle';
      }
    }

    if (partnerSpeech) {
      partnerSpeech.age += dt;
      if (partnerSpeech.age >= partnerSpeech.life) {
        partnerSpeech = null;
      }
    }

    const springK = 215;
    const springDamp = 11.5;
    for (const p of stack) {
      if (p.pendingSquash > 0) {
        p.wobbleDelay -= dt;
        if (p.wobbleDelay <= 0) {
          p.scaleX = 1 + p.pendingSquash;
          p.scaleY = 1 - p.pendingSquash;
          p.vScaleX = 0;
          p.vScaleY = 0;
          p.pendingSquash = 0;
        }
      }
      const ax = (1 - p.scaleX) * springK - p.vScaleX * springDamp;
      const ay = (1 - p.scaleY) * springK - p.vScaleY * springDamp;
      p.vScaleX += ax * dt;
      p.vScaleY += ay * dt;
      p.scaleX += p.vScaleX * dt;
      p.scaleY += p.vScaleY * dt;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      if (pt.age >= pt.life) {
        particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.type === 'puff') {
        pt.vx *= 0.94;
        pt.vy *= 0.94;
      } else if (pt.type === 'heart') {
        pt.vy -= 18 * dt;
        pt.vx *= 0.97;
      } else {
        pt.vy += 65 * dt;
      }
    }

    for (let i = badges.length - 1; i >= 0; i--) {
      badges[i].age += dt;
      if (badges[i].age >= badges[i].life) {
        badges.splice(i, 1);
      }
    }

    if (phase === 'aim') {
      // Gently tuned calm initial horizontal glide speed
      const speed = 1.38 + stack.length * 0.1;
      glidePhase += dt * speed;
      gliderX = GLIDE_CENTER_X + Math.sin(glidePhase) * GLIDE_AMP;
      gliderY = clamp(88 - stack.length * 1.8, 72, 88) + Math.sin(glidePhase * 2) * 2.8;
      gliderAngle = Math.cos(glidePhase) * 0.08;
    } else if (phase === 'drop' && falling) {
      falling.vy += 1260 * dt;
      falling.y += falling.vy * dt;
      falling.angle *= 0.92;

      const targetY = PLATE_TOP_Y - stack.length * LAYER_STEP - 10;
      if (falling.y >= targetY) {
        const refX = stack.length === 0 ? PLATE_X : stack[stack.length - 1].x;
        const dx = falling.x - refX;
        const absDx = Math.abs(dx);

        if (absDx <= 18) {
          fluffyCount += 1;
          perfectStreak += 1;
          const landX = clamp(refX + dx * 0.3, PLATE_X - 18, PLATE_X + 18);
          stack.push({
            x: landX,
            y: targetY,
            angle: 0,
            spriteKey: 'pancake_bliss',
            isFluffy: true,
            scaleX: 1.15,
            scaleY: 0.85,
            vScaleX: 0,
            vScaleY: 0,
            wobbleDelay: 0,
            pendingSquash: 0,
          });
          triggerJellyWave(1.08);
          triggerHitstop(pancakeJuice, 35);
          const feverHit = addFeverCharge(pancakeFever, perfectStreak >= 2 ? 32 : 24);
          playCozyHaptic(feverHit ? 'fever' : 'merge');
          pancakeParticles.spawnBurst(landX, targetY + 6, 14, ['#FFE37A', '#F4C54C', '#FFF7D4', '#E69634']);
          sound?.chime?.(Math.min(7, stack.length - 1));
          spawnParticles(landX, targetY + 6, 'sparkle', 9);
          spawnParticles(landX, targetY + 12, 'puff', 5);
          spawnParticles(landX, targetY - 2, 'heart', 2);
          badges.push({
            text: perfectStreak >= 2 ? `Fluffy x${perfectStreak}!` : 'Fluffy! +2',
            x: landX,
            y: targetY - 22,
            bg: perfectStreak >= 2 ? '#FFE796' : '#FFF6D8',
            color: '#9C5515',
            age: 0,
            life: 1.05,
          });
          if (feverHit) {
            spawnPopup(pancakePopups, LOGICAL_W / 2, 118, 'OVEN GLOW x1.5!', '#8C4D10', { bg: '#FFE58A', fontSize: 12.5, life: 1.25 });
          }
          partnerMood = 'cheer';
          partnerMoodTimer = 0.85;
          falling = null;
          emitProgress('fluffy');
          advanceAfterLand();
        } else if (absDx <= 32) {
          perfectStreak = 0;
          const landX = clamp(refX + dx * 0.52, PLATE_X - 23, PLATE_X + 23);
          stack.push({
            x: landX,
            y: targetY,
            angle: clamp(dx * 0.0022, -0.055, 0.055),
            spriteKey: 'pancake_idle',
            isFluffy: false,
            scaleX: 1.15,
            scaleY: 0.85,
            vScaleX: 0,
            vScaleY: 0,
            wobbleDelay: 0,
            pendingSquash: 0,
          });
          triggerJellyWave(0.95);
          sound?.pop?.();
          spawnParticles(landX, targetY + 10, 'puff', 5);
          spawnParticles(landX, targetY + 2, 'sparkle', 3);
          badges.push({
            text: 'Cozy!',
            x: landX,
            y: targetY - 20,
            bg: '#FFF9EE',
            color: '#6E4B39',
            age: 0,
            life: 0.9,
          });
          falling = null;
          emitProgress('landed');
          advanceAfterLand();
        } else {
          perfectStreak = 0;
          const startX = clamp(falling.x, 56, 282);
          const endX = clamp(refX + Math.sign(dx) * 8, PLATE_X - 18, PLATE_X + 18);
          const phrase = rescueCount % 2 === 0 ? 'Gotcha!' : 'Saved it!';
          rescueCount += 1;
          rescue = {
            t: 0,
            duration: 0.52,
            startX,
            endX,
            y: targetY,
            startAngle: Math.sign(dx) * 0.24,
          };
          partnerMood = 'rescue';
          partnerMoodTimer = 0.95;
          partnerSpeech = { text: phrase, age: 0, life: 1.2 };
          sound?.woodClick?.();
          spawnParticles(startX, targetY + 10, 'puff', 4);
          falling = null;
          phase = 'rescue';
        }
      }
    } else if (phase === 'rescue' && rescue) {
      rescue.t += dt;
      if (rescue.t >= rescue.duration) {
        stack.push({
          x: rescue.endX,
          y: rescue.y,
          angle: 0,
          spriteKey: 'pancake_idle',
          isFluffy: false,
          scaleX: 1.15,
          scaleY: 0.85,
          vScaleX: 0,
          vScaleY: 0,
          wobbleDelay: 0,
          pendingSquash: 0,
        });
        triggerJellyWave(1.0);
        sound?.pop?.();
        spawnParticles(rescue.endX, rescue.y + 8, 'puff', 6);
        spawnParticles(258, 260, 'heart', 3);
        rescue = null;
        emitProgress('rescued');
        advanceAfterLand();
      }
    } else if (phase === 'finale_wait') {
      finaleWaitTimer += dt;
      if (finaleWaitTimer >= 1.8 && (!coopEnabled || !coopIsGuest)) {
        startSyrupPour(false);
      }
    } else if (phase === 'finale_pour') {
      finalePourTimer += dt;
      const topLayer = stack[stack.length - 1];
      const topX = topLayer ? topLayer.x : PLATE_X;
      const topY = topLayer ? topLayer.y : PLATE_TOP_Y - TARGET_LAYERS * LAYER_STEP;

      if (!butterPlayed && finalePourTimer >= 0.85) {
        butterPlayed = true;
        sound?.pop?.();
        triggerJellyWave(0.65);
        spawnParticles(topX, topY - 12, 'sparkle', 6);
      }

      if (!crownPlayed && finalePourTimer >= 1.32) {
        crownPlayed = true;
        sound?.celebrate?.();
        triggerJellyWave(0.8);
        spawnParticles(topX, topY - 24, 'heart', 10);
        spawnParticles(topX, topY - 22, 'sparkle', 10);
        partnerSpeech = { text: 'So fluffy!', age: 0, life: 1.3 };
      }

      if (finalePourTimer >= 2.5) {
        if (onEndlessReady && !coopEnabled && !endlessMode) {
          phase = 'endless_choice';
          try {
            onEndlessReady({ stack: stack.length, fluffyCount, continueEndless });
          } catch {
            // Ignore callback error
          }
        } else {
          finishAndReport(false);
        }
      }
    }

    if (coopEnabled && !coopIsGuest && phase === 'aim') {
      snapTimer += dt;
      if (snapTimer >= SNAP_INTERVAL) {
        snapTimer = 0;
        broadcastPancakeSnap();
      }
    }

    if (coopEnabled && coopIsGuest && guestFinishFallback >= 0) {
      guestFinishFallback -= dt;
      if (guestFinishFallback <= 0) {
        guestFinishFallback = -1;
        finishAndReport(true);
      }
    }

    if (coop && coop.enabled) {
      const harmony = computeHarmony(hostDrops, guestDrops);
      coop.update(dt, harmony.fill);
    }
  }

  function drawKitchenBackdrop() {
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 332);
    wallGrad.addColorStop(0, '#FFF9ED');
    wallGrad.addColorStop(1, '#FBEFD9');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.save();
    traceRoundedRect(ctx, 16, 52, 92, 120, 14);
    ctx.fillStyle = '#E8F3F7';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#C9A57C';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(62, 52);
    ctx.lineTo(62, 172);
    ctx.moveTo(16, 112);
    ctx.lineTo(108, 112);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#D8B78E';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, 52);
    ctx.lineTo(110, 52);
    ctx.lineTo(110, 68);
    ctx.quadraticCurveTo(96, 76, 86, 68);
    ctx.quadraticCurveTo(74, 76, 62, 68);
    ctx.quadraticCurveTo(50, 76, 38, 68);
    ctx.quadraticCurveTo(26, 76, 14, 68);
    ctx.closePath();
    ctx.fillStyle = '#F5C4C0';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    const beamGrad = ctx.createLinearGradient(25, 55, 290, 325);
    beamGrad.addColorStop(0, 'rgba(255, 240, 186, 0.42)');
    beamGrad.addColorStop(1, 'rgba(255, 240, 186, 0.0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(22, 68);
    ctx.lineTo(106, 68);
    ctx.lineTo(295, 325);
    ctx.lineTo(150, 325);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    for (const m of sunMotes) {
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(elapsed * 2 + m.phase);
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#F3E3CA';
    ctx.fillRect(0, 294, LOGICAL_W, 38);
    ctx.beginPath();
    ctx.moveTo(0, 294);
    ctx.lineTo(LOGICAL_W, 294);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#DFC4A0';
    ctx.stroke();

    const tableY = 328;
    ctx.fillStyle = '#E2B887';
    ctx.fillRect(0, tableY, LOGICAL_W, LOGICAL_H - tableY);

    const runnerX = 36;
    const runnerW = 242;
    ctx.save();
    ctx.beginPath();
    ctx.rect(runnerX, tableY, runnerW, LOGICAL_H - tableY);
    ctx.clip();

    ctx.fillStyle = '#FFF6EA';
    ctx.fillRect(runnerX, tableY, runnerW, LOGICAL_H - tableY);

    const cell = 18;
    ctx.fillStyle = 'rgba(235, 160, 158, 0.36)';
    for (let x = runnerX; x < runnerX + runnerW; x += cell * 2) {
      ctx.fillRect(x, tableY, cell, LOGICAL_H - tableY);
    }
    for (let y = tableY; y < LOGICAL_H; y += cell * 2) {
      ctx.fillRect(runnerX, y, runnerW, cell);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(0, tableY);
    ctx.lineTo(LOGICAL_W, tableY);
    ctx.moveTo(runnerX, tableY);
    ctx.lineTo(runnerX, LOGICAL_H);
    ctx.moveTo(runnerX + runnerW, tableY);
    ctx.lineTo(runnerX + runnerW, LOGICAL_H);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  function drawHerBestLine() {
    const bestY = PLATE_TOP_Y - herBest * LAYER_STEP - 12;
    const label = partnerName === 'Her' ? 'Her Best' : `${partnerName}'s Best`;

    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(14, bestY);
    ctx.lineTo(256, bestY);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(181, 118, 88, 0.65)';
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = `700 11px ${FONT_STACK}`;
    const tw = ctx.measureText(label).width;
    const bw = tw + 14;
    const bh = 20;
    traceRoundedRect(ctx, 12, bestY - bh - 4, bw, bh, 10);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#B87B5B';
    ctx.stroke();

    ctx.fillStyle = '#8F573C';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 12 + bw / 2, bestY - bh / 2 - 3.5);
    ctx.restore();
  }

  function drawPancakeSprite(x, y, scaleX, scaleY, angle, spriteKey) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scaleX, scaleY);

    const sprite = getSprite(spriteKey);
    if (sprite) {
      ctx.drawImage(
        sprite,
        -PANCAKE_DRAW_W / 2,
        -PANCAKE_DRAW_H / 2,
        PANCAKE_DRAW_W,
        PANCAKE_DRAW_H
      );
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 4, 46, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F7D794';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -4, 44, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#D98A3C';
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPartnerSousChef() {
    let px = 286;
    let py = 286;
    let rot = Math.sin(elapsed * 3.1) * 0.03;
    let bob = Math.sin(elapsed * 4.2) * 2.6;
    let flipX = 1;
    let spriteKey = 'partner_idle';
    let drawW = 94;
    const drawH = 112;

    if (partnerMood === 'cheer') {
      spriteKey = 'partner_cheer';
      bob = -Math.abs(Math.sin(elapsed * 11)) * 9;
      rot = Math.sin(elapsed * 11) * 0.05;
    } else if (partnerMood === 'rescue' || phase === 'rescue') {
      spriteKey = 'partner_rescue';
      drawW = 112;
      if (rescue) {
        const u = clamp(rescue.t / rescue.duration, 0, 1);
        const lunge = Math.sin(u * Math.PI);
        const curPancakeX = lerp(rescue.startX, rescue.endX, easeOutBack(u));
        const fromLeft = rescue.startX < PLATE_X;
        flipX = fromLeft ? -1 : 1;
        const targetX = fromLeft
          ? clamp(curPancakeX - 58, 36, 150)
          : clamp(curPancakeX + 58, 185, 298);
        px = lerp(286, targetX, Math.min(1, lunge * 1.45));
        py = lerp(286, clamp(rescue.y + 8, 196, 290), lunge * 0.78);
        bob = -lunge * 6;
        rot = -lunge * 0.1 * flipX;
      } else {
        px = 266;
        bob = -3;
        rot = -0.05;
      }
    }

    ctx.save();
    ctx.translate(px, py + bob);
    ctx.scale(flipX, 1);
    ctx.rotate(rot * flipX);
    const sp = getSprite(spriteKey);
    if (sp) {
      ctx.drawImage(sp, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      ctx.beginPath();
      ctx.arc(0, -10, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#FAD2B4';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.restore();

    if (partnerSpeech) {
      const fade =
        partnerSpeech.age > partnerSpeech.life * 0.78
          ? (partnerSpeech.life - partnerSpeech.age) / (partnerSpeech.life * 0.22)
          : 1;
      ctx.save();
      ctx.globalAlpha = clamp(fade, 0, 1);
      drawSpeechSticker(
        ctx,
        clamp(px - 10 * flipX, 58, LOGICAL_W - 58),
        py - 66 + bob * 0.4,
        partnerSpeech.text,
        'bottom-right'
      );
      ctx.restore();
    }
  }

  function drawSyrupFinaleEffects() {
    const topLayer = stack[stack.length - 1];
    if (!topLayer) return;
    const topX = topLayer.x;
    const topY = topLayer.y - 6;

    if (phase === 'finale_wait') {
      const hoverY = 92 + Math.sin(elapsed * 4.5) * 4;
      const pitcher = getSprite('syrup_pitcher');
      if (pitcher) {
        ctx.save();
        ctx.translate(258, hoverY);
        ctx.rotate(-0.18 + Math.sin(elapsed * 3.2) * 0.06);
        ctx.drawImage(pitcher, -41, -40, 82, 80);
        ctx.restore();
      }

      const pulse = 1 + Math.sin(elapsed * 6) * 0.035;
      ctx.save();
      ctx.translate(152, 92);
      ctx.scale(pulse, pulse);
      const text = 'Tap to Pour Honey Syrup!';
      ctx.font = `700 13px ${FONT_STACK}`;
      const tw = ctx.measureText(text).width;
      const bw = tw + 38;
      const bh = 32;
      traceRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 16);
      ctx.fillStyle = '#FFF9E5';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      drawHoneyDrop(ctx, -bw / 2 + 16, 0, 7);
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, -bw / 2 + 28, 1);
      ctx.restore();
      return;
    }

    if (phase !== 'finale_pour' && phase !== 'done') return;

    const t = phase === 'done' ? 2.5 : finalePourTimer;

    const glazeAlpha = clamp((t - 0.16) / 0.35, 0, 1);
    if (glazeAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = glazeAlpha;
      ctx.beginPath();
      ctx.ellipse(topX, topY + 2, 40 * glazeAlpha, 11 * glazeAlpha, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#E08A28';
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = INK;
      ctx.stroke();

      for (const d of syrupDrips) {
        const dtNorm = clamp((t - d.delay) * d.speed, 0, 1);
        if (dtNorm <= 0) continue;
        const len = easeOutCubic(dtNorm) * d.maxLen;
        const dx = topX + d.offsetX;
        const dy = topY + 4;
        ctx.beginPath();
        ctx.moveTo(dx - 4.5, dy);
        ctx.lineTo(dx - 3.6, dy + len);
        ctx.arc(dx, dy + len, 3.6, Math.PI, 0, true);
        ctx.lineTo(dx + 4.5, dy);
        ctx.closePath();
        ctx.fillStyle = '#E4902C';
        ctx.fill();
        ctx.lineWidth = 1.9;
        ctx.strokeStyle = INK;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(dx - 1, dy + len - 0.5, 1.3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE39B';
        ctx.fill();
      }
      ctx.restore();
    }

    if (t < 1.85) {
      const pourIn = easeOutCubic(clamp(t / 0.25, 0, 1));
      const pourOut = t > 1.25 ? 1 - easeOutCubic((t - 1.25) / 0.55) : 1;
      const pitcherX = lerp(258, topX + 54, pourIn);
      const pitcherY = lerp(92, topY - 58, pourIn);
      const tilt = lerp(-0.18, -0.66, pourIn * pourOut);

      if (t > 0.12 && t < 1.3) {
        const streamReach = easeOutCubic(clamp((t - 0.12) / 0.2, 0, 1));
        const streamFade = t > 1.05 ? 1 - (t - 1.05) / 0.25 : 1;
        const localSpoutX = -30;
        const localSpoutY = -20;
        const spoutX = pitcherX + localSpoutX * Math.cos(tilt) - localSpoutY * Math.sin(tilt);
        const spoutY = pitcherY + localSpoutX * Math.sin(tilt) + localSpoutY * Math.cos(tilt);
        const endY = lerp(spoutY, topY + 2, streamReach);

        ctx.save();
        ctx.globalAlpha = clamp(streamFade, 0, 1);
        ctx.beginPath();
        ctx.moveTo(spoutX, spoutY);
        ctx.quadraticCurveTo(topX + 4, (spoutY + endY) / 2, topX, endY);
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.strokeStyle = INK;
        ctx.stroke();

        ctx.lineWidth = 6.2;
        ctx.strokeStyle = '#E6942E';
        ctx.stroke();

        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#FFDE8C';
        ctx.stroke();
        ctx.restore();
      }

      const pitcher = getSprite('syrup_pitcher');
      if (pitcher) {
        ctx.save();
        ctx.globalAlpha = clamp(pourOut, 0, 1);
        ctx.translate(pitcherX, pitcherY);
        ctx.rotate(tilt);
        ctx.drawImage(pitcher, -41, -40, 82, 80);
        ctx.restore();
      }
    }

    if (t >= 0.72) {
      const bt = clamp((t - 0.72) / 0.26, 0, 1);
      const by = lerp(topY - 56, topY - 8, easeOutCubic(bt));
      const bScaleX = bt >= 0.8 ? lerp(1.18, 1.0, (bt - 0.8) / 0.2) : 1;
      const bScaleY = bt >= 0.8 ? lerp(0.84, 1.0, (bt - 0.8) / 0.2) : 1;
      const butter = getSprite('butter_pat');
      ctx.save();
      ctx.translate(topX, by);
      ctx.scale(bScaleX, bScaleY);
      if (butter) {
        ctx.drawImage(butter, -22, -16, 44, 32);
      }
      ctx.restore();
    }

    if (t >= 1.18) {
      const st = clamp((t - 1.18) / 0.26, 0, 1);
      const sy = lerp(topY - 76, topY - 26, easeOutBack(st));
      const berry = getSprite('strawberry_crown');
      ctx.save();
      ctx.translate(topX, sy);
      if (berry) {
        ctx.drawImage(berry, -20, -22, 40, 42);
      }
      ctx.restore();
    }
  }

  function drawTopHud() {
    ctx.save();
    traceRoundedRect(ctx, 14, 10, LOGICAL_W - 28, 32, 16);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const startX = 36;
    const gap = 30;
    const cy = 26;
    for (let i = 0; i < TARGET_LAYERS; i++) {
      const dx = startX + i * gap;
      const placed = stack[i];
      ctx.beginPath();
      ctx.ellipse(dx, cy + 1, 9, 5.5, 0, 0, Math.PI * 2);
      if (placed) {
        ctx.fillStyle = placed.isFluffy ? '#F6B84C' : '#E7A352';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(dx, cy - 1.2, 4.5, 2, 0, 0, Math.PI * 2);
        ctx.fillStyle = placed.isFluffy ? '#FFF2A6' : '#F8D48C';
        ctx.fill();
      } else {
        ctx.fillStyle = '#F5E9D6';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#B7977C';
        ctx.stroke();
      }
    }

    ctx.font = `700 13px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${stack.length}/${TARGET_LAYERS}`, LOGICAL_W - 26, 26.5);
    ctx.restore();

    if (coop && coop.enabled) {
      const harmony = computeHarmony(hostDrops, guestDrops);
      drawHarmonyMeter(ctx, HARMONY_RECT, harmony, coop.harmonyFill, elapsed, true);

      const mine = isMyTurn();
      const turnText =
        phase === 'finale_wait'
          ? 'Pour Syrup!'
          : mine
            ? 'Your Drop!'
            : `${partnerName}'s Drop`;
      const turnColor = mine ? coop.myColor : coop.partnerColor;
      ctx.save();
      traceRoundedRect(ctx, TURN_RECT.x, TURN_RECT.y, TURN_RECT.w, TURN_RECT.h, 9.5);
      ctx.fillStyle = mine ? '#FFF8E2' : '#FFF2F5';
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(TURN_RECT.x + 11, TURN_RECT.y + TURN_RECT.h / 2, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = turnColor;
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(turnText, TURN_RECT.x + 19, TURN_RECT.y + TURN_RECT.h / 2 + 0.5);
      ctx.restore();
    }
  }

  function drawBottomHint() {
    if (coopEnabled || stack.length > 0 || phase !== 'aim') return;
    const pulse = 0.72 + Math.sin(elapsed * 4) * 0.25;
    ctx.save();
    ctx.globalAlpha = pulse;
    const text = 'Tap Anywhere or Space to Stack';
    ctx.font = `700 12px ${FONT_STACK}`;
    const tw = ctx.measureText(text).width;
    const bw = tw + 24;
    traceRoundedRect(ctx, LOGICAL_W / 2 - bw / 2, 366, bw, 24, 12);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, LOGICAL_W / 2, 378.5);
    ctx.restore();
  }

  function render() {
    dpr = setupHighDpiCanvas(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawKitchenBackdrop();
    drawHerBestLine();

    const plate = getSprite('stoneware_plate');
    if (plate) {
      ctx.drawImage(plate, PLATE_X - 84, PLATE_TOP_Y - 14, 168, 44);
    } else {
      ctx.beginPath();
      ctx.ellipse(PLATE_X, PLATE_TOP_Y + 6, 72, 13, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF8EE';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    if (phase !== 'rescue') {
      drawPartnerSousChef();
    }

    if (phase === 'aim') {
      const targetY = PLATE_TOP_Y - Math.min(stack.length, TARGET_LAYERS) * LAYER_STEP - 10;
      const refX = stack.length === 0 ? PLATE_X : stack[stack.length - 1].x;
      const bandY = stack.length === 0 ? PLATE_TOP_Y - 2 : stack[stack.length - 1].y - 10;
      const inSweet = Math.abs(gliderX - refX) <= 18;
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 8);
      traceRoundedRect(ctx, refX - 18, bandY - 4, 36, 8, 4);
      ctx.fillStyle = inSweet
        ? `rgba(255, 224, 92, ${0.55 + pulse * 0.3})`
        : `rgba(246, 186, 68, ${0.32 + pulse * 0.16})`;
      ctx.fill();
      ctx.lineWidth = inSweet ? 2 : 1.4;
      ctx.strokeStyle = inSweet ? '#E58A1E' : 'rgba(218, 146, 42, 0.72)';
      ctx.stroke();

      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(gliderX, gliderY + 22);
      ctx.lineTo(gliderX, targetY);
      ctx.lineWidth = inSweet ? 2.2 : 1.8;
      ctx.strokeStyle = inSweet ? 'rgba(232, 162, 34, 0.72)' : 'rgba(138, 97, 68, 0.34)';
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    for (const p of stack) {
      drawPancakeSprite(p.x, p.y, p.scaleX, p.scaleY, p.angle, p.spriteKey);
    }

    if (phase === 'aim') {
      drawPancakeSprite(gliderX, gliderY, 1, 1, gliderAngle, 'pancake_idle');
      if (coop && coop.enabled) {
        const mine = isMyTurn();
        drawInitialPill(
          ctx,
          gliderX + 44,
          gliderY - 12,
          mine ? coop.myInitial : coop.partnerInitial,
          mine ? coop.myColor : coop.partnerColor,
          8.5,
          0
        );
      }
    } else if (phase === 'drop' && falling) {
      drawPancakeSprite(falling.x, falling.y, 0.94, 1.07, falling.angle, 'pancake_fall');
    } else if (phase === 'rescue' && rescue) {
      const u = easeOutBack(clamp(rescue.t / rescue.duration, 0, 1));
      const rx = lerp(rescue.startX, rescue.endX, u);
      const rAngle = lerp(rescue.startAngle, 0, easeOutCubic(rescue.t / rescue.duration));
      drawPancakeSprite(rx, rescue.y, 1.05, 0.95, rAngle, 'pancake_fall');
      drawPartnerSousChef();
    }

    drawSyrupFinaleEffects();

    for (const pt of particles) {
      const alpha = clamp(1 - pt.age / pt.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.type === 'sparkle') {
        drawSparkle(ctx, pt.x, pt.y, pt.size * (0.6 + alpha * 0.5), pt.color);
      } else if (pt.type === 'heart') {
        drawHeart(ctx, pt.x, pt.y, pt.size, pt.color);
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.8 + (1 - alpha) * 0.6), 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.fill();
      }
      ctx.restore();
    }

    pancakeParticles.draw(ctx);
    for (const b of badges) {
      drawFloatingBadge(ctx, b);
    }
    drawFloatingPopups(ctx, pancakePopups, 1 / 60);

    drawTopHud();
    drawBottomHint();
    drawFeverRim(ctx, pancakeFever, LOGICAL_W, LOGICAL_H);

    if (phase === 'endless_choice') {
      ctx.save();
      traceRoundedRect(ctx, ENDLESS_BTN_RECT.x, ENDLESS_BTN_RECT.y, ENDLESS_BTN_RECT.w, ENDLESS_BTN_RECT.h, 20);
      ctx.fillStyle = '#FFE482';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Keep Stacking!', ENDLESS_BTN_RECT.x + ENDLESS_BTN_RECT.w / 2, ENDLESS_BTN_RECT.y + ENDLESS_BTN_RECT.h / 2);

      traceRoundedRect(ctx, FINISH_BTN_RECT.x, FINISH_BTN_RECT.y, FINISH_BTN_RECT.w, FINISH_BTN_RECT.h, 16);
      ctx.fillStyle = '#FFF7E4';
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillText('Collect Coins', FINISH_BTN_RECT.x + FINISH_BTN_RECT.w / 2, FINISH_BTN_RECT.y + FINISH_BTN_RECT.h / 2);
      ctx.restore();
    }
    if (coop && coop.enabled) {
      coop.renderOverlay(ctx);
    }
  }

  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTime && power && !power.shouldRenderFrame(ts, lastTime)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTime) lastTime = ts;
    const dt = Math.min((ts - lastTime) / 1000, 0.055);
    lastTime = ts;

    update(dt);
    if (destroyed || completed) { rafId = 0; return; }
    render();
    rafId = requestAnimationFrame(loop);
  }

  coop = createCoopSession(options, {
    sound,
    onPacket: handlePancakePacket,
    getFocusPoint: () => ({
      x: phase === 'aim' ? gliderX : clamp(lastBoardFocus.x, 56, LOGICAL_W - 56),
      y: clamp(PLATE_TOP_Y - stack.length * LAYER_STEP - 24, 108, 290),
    }),
  });

  if (coop.enabled) {
    if (coop.isHost) {
      broadcastPancakeSnap();
    } else {
      coop.send({ type: 'pancake_sync_req' });
    }
  }

  emitProgress('aim');
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      abortCtrl.abort();
      coop.destroy();
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    continueEndless,
    finishEarly() {
      if (destroyed || completed) return;
      if (coop.enabled && coop.isGuest) {
        coop.send({ type: 'pancake_req', action: 'finish', who: coop.myWho });
        guestFinishFallback = 0.35;
        return;
      }
      if (coop.enabled && coop.isHost) {
        actionSeq += 1;
        coop.send({ type: 'pancake_action', action: 'finish', seq: actionSeq, who: coop.myWho });
      }
      finishAndReport(true);
    },
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}
