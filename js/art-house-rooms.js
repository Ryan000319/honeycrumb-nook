// Second Home v17.5: 4 Full House Interior Rooms (Cinema Living Room, Home Kitchen,
// Dual-Desk Couple Studio Office, Sunlit Hinoki Spa Bath) + Garden Nursery Flowers & Bouquets.
// Aesthetic: Vibrant sunlit pastel cel-art with crisp #3B2820 warm espresso comic outlines.
// Strict Rules: Pure printable ASCII only (zero em-dashes, en-dashes, or raw Unicode emojis).
// Strict Z-Order: #room-furniture-stage ALWAYS immediately precedes #room-depth-stage.
// Strict Motion: 100% GPU transform/opacity keyframes; ZERO inline transform on animated <g>.

import { ROOM_SPOTS } from './catalog.js';
import { renderCounterGiftParcelSVG } from './rewards.js';
import {
  WORLD_BLEED,
  renderSkyViewScene,
  renderWallSurface,
  renderOverscanFloorSurface,
  renderQuestionJarProp,
  renderWallCalendarProp,
  buildSortedDepthStage,
  extractDepthActors,
  getCachedRoomShell,
} from './art-room-scenes.js';

const INK = '#3B2820';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';
const SHADOW = 'rgba(59,40,32,0.14)';

const LOCAL_BLEED = {
  x: -440,
  w: 1280,
  topY: -300,
  horizonY: 238,
  botY: 840,
};

const HOUSE_SPOT_ANCHORS = {
  living_tv: { x: 204, y: 132, shortLabel: 'Cinema TV', roomId: 'living' },
  living_fireplace: { x: 336, y: 184, shortLabel: 'Fireplace', roomId: 'living' },
  living_sofa: { x: 204, y: 342, shortLabel: 'Cuddle Sofa', roomId: 'living' },
  kitchen_fridge: { x: 64, y: 174, shortLabel: 'Fridge', roomId: 'kitchen' },
  kitchen_range: { x: 202, y: 174, shortLabel: 'Chef Range', roomId: 'kitchen' },
  kitchen_island: { x: 156, y: 326, shortLabel: 'Prep Island', roomId: 'kitchen' },
  office_window: { x: 200, y: 112, shortLabel: 'Studio View', roomId: 'office' },
  office_bookcase: { x: 58, y: 342, shortLabel: 'Bookcase', roomId: 'office' },
  office_nook: { x: 308, y: 354, shortLabel: 'Reading Nook', roomId: 'office' },
  bath_vanity: { x: 96, y: 174, shortLabel: 'Twin Vanity', roomId: 'bath' },
  bath_window: { x: 262, y: 118, shortLabel: 'Onsen Arch', roomId: 'bath' },
  bath_tub: { x: 262, y: 334, shortLabel: 'Soaking Tub', roomId: 'bath' },
};

const HOUSE_DEFAULT_STYLES = {
  living: { wallId: 'wall_cottage_brick', floorId: 'floor_warm_oak', skyId: 'sky_meadow' },
  kitchen: { wallId: 'wall_butter_gingham', floorId: 'floor_terracotta_check', skyId: 'sky_meadow' },
  office: { wallId: 'wall_sage_botanical', floorId: 'floor_white_birch', skyId: 'sky_rainy' },
  bath: { wallId: 'wall_honey_plaster', floorId: 'floor_white_birch', skyId: 'sky_sakura' },
};

let houseUidSeq = 0;
function nextHouseUid(prefix = 'hch') {
  houseUidSeq = (houseUidSeq + 1) % 999999;
  return `${prefix}-${houseUidSeq}`;
}

function f1(n) {
  return Number(n || 0).toFixed(1);
}

function clampTier(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

function clampStage(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

function normLighting(lighting) {
  if (lighting === 'golden' || lighting === 'dusk') return lighting;
  return 'day';
}

function escSvgText(val, maxLen = 40) {
  const raw = String(val == null ? '' : val).trim();
  const clipped = raw.length > maxLen ? `${raw.slice(0, Math.max(1, maxLen - 2))}..` : raw;
  return clipped
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getActiveTier(state, spotId) {
  if (!state) return 0;
  const entry =
    state.spots?.[spotId] ??
    state.room?.[spotId] ??
    state.roomSpots?.[spotId] ??
    state.furniture?.[spotId] ??
    state.activeTiers?.[spotId];
  if (typeof entry === 'number') return clampTier(entry);
  if (entry && typeof entry === 'object') {
    return clampTier(entry.activeTier ?? entry.tier ?? entry.equippedTier ?? entry.level ?? 0);
  }
  return 0;
}

function resolveHouseRoomStyle(state, roomId) {
  const defs = HOUSE_DEFAULT_STYLES[roomId] || HOUSE_DEFAULT_STYLES.living;
  const styleSrc = state?.roomStyle || state?.roomStyles?.[roomId] || null;
  return {
    wallId: styleSrc?.wallId || state?.wallId || defs.wallId,
    floorId: styleSrc?.floorId || state?.floorId || defs.floorId,
    skyId: styleSrc?.skyId || state?.skyId || defs.skyId,
  };
}

function renderGameSparkleBadge(x, y, fill = '#FFE27A') {
  return `
    <g transform="translate(${f1(x)}, ${f1(y)})" pointer-events="none">
      <circle cx="0" cy="0" r="6.8" fill="${fill}" stroke="${INK}" stroke-width="1.4"/>
      <path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="${CREAM_HI}"/>
    </g>
  `;
}

function embedHouseGiftParcel(gift, x, y, scale = 0.42) {
  if (!gift || gift.opened || !(gift.wrapped || gift.itemId || gift.kind)) return '';
  let raw = '';
  try {
    raw = renderCounterGiftParcelSVG(gift, { compact: true });
  } catch {
    return '';
  }
  if (!raw) return '';
  const sized = raw.replace('<svg ', '<svg width="120" height="112" ');
  return `
    <g class="counter-gift-parcel" data-action="tap-counter-gift" style="cursor:pointer" transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      ${sized}
    </g>
  `;
}

// ============================================================================
// 0. IDEMPOTENT GPU-ONLY HOUSE ROOM ANIMATION STYLES
// ============================================================================

const HOUSE_ROOM_STYLE_CSS = `
  .room-diorama-svg .hcr-flame-dance {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-house-flame 1.6s ease-in-out infinite alternate;
  }
  .room-diorama-svg .hcr-tv-eq {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-house-eq 0.85s ease-in-out infinite alternate;
  }
  .room-diorama-svg .hcr-tv-eq-b {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-house-eq 0.68s ease-in-out 0.22s infinite alternate;
  }
  .room-diorama-svg .hcr-tv-eq-c {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-house-eq 0.96s ease-in-out 0.41s infinite alternate;
  }
  .room-diorama-svg .hcr-bloom-sway {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-house-bloom 4.6s ease-in-out infinite;
  }
  .room-diorama-svg .hcr-steam-drift {
    animation: hcr-house-steam 3.6s ease-in-out infinite;
  }
  .room-diorama-svg .hcr-steam-drift-b {
    animation: hcr-house-steam 4.1s ease-in-out 1.7s infinite;
  }
  .room-diorama-svg .hcr-bubble-rise {
    animation: hcr-house-bubble 3.8s ease-in-out infinite;
  }
  .room-diorama-svg .hcr-bubble-rise-b {
    animation: hcr-house-bubble 4.4s ease-in-out 1.9s infinite;
  }
  .room-diorama-svg .hcr-focus-pulse {
    transform-box: fill-box;
    transform-origin: center;
    animation: hcr-house-focus 2.2s ease-in-out infinite;
  }
  @keyframes hcr-house-flame {
    0%   { transform: scale3d(0.94, 0.92, 1) rotate(-2deg); opacity: 0.88; }
    50%  { transform: scale3d(1.04, 1.07, 1) rotate(1.5deg); opacity: 1; }
    100% { transform: scale3d(0.97, 1.02, 1) rotate(-1deg); opacity: 0.93; }
  }
  @keyframes hcr-house-eq {
    0%   { transform: scaleY(0.32); opacity: 0.72; }
    100% { transform: scaleY(1); opacity: 1; }
  }
  @keyframes hcr-house-bloom {
    0%, 100% { transform: rotate(-2.1deg); }
    50%      { transform: rotate(2.3deg); }
  }
  @keyframes hcr-house-steam {
    0%   { transform: translate3d(0px, 4px, 0) scale(0.9); opacity: 0; }
    35%  { opacity: 0.78; }
    100% { transform: translate3d(2px, -11px, 0) scale(1.06); opacity: 0; }
  }
  @keyframes hcr-house-bubble {
    0%   { transform: translate3d(0px, 3px, 0) scale(0.82); opacity: 0; }
    30%  { opacity: 0.86; }
    100% { transform: translate3d(-2px, -12px, 0) scale(1.1); opacity: 0; }
  }
  @keyframes hcr-house-focus {
    0%, 100% { transform: scale(0.96); opacity: 0.65; }
    50%      { transform: scale(1.08); opacity: 1; }
  }
  html[data-power-mode="saver"] .hcr-flame-dance,
  html[data-power-mode="saver"] .hcr-tv-eq,
  html[data-power-mode="saver"] .hcr-tv-eq-b,
  html[data-power-mode="saver"] .hcr-tv-eq-c,
  html[data-power-mode="saver"] .hcr-bloom-sway,
  html[data-power-mode="saver"] .hcr-steam-drift,
  html[data-power-mode="saver"] .hcr-steam-drift-b,
  html[data-power-mode="saver"] .hcr-bubble-rise,
  html[data-power-mode="saver"] .hcr-bubble-rise-b,
  html[data-power-mode="saver"] .hcr-focus-pulse,
  html[data-power-mode="cool"] .hcr-flame-dance,
  html[data-power-mode="cool"] .hcr-tv-eq,
  html[data-power-mode="cool"] .hcr-tv-eq-b,
  html[data-power-mode="cool"] .hcr-tv-eq-c,
  html[data-power-mode="cool"] .hcr-bloom-sway,
  html[data-power-mode="cool"] .hcr-steam-drift,
  html[data-power-mode="cool"] .hcr-steam-drift-b,
  html[data-power-mode="cool"] .hcr-bubble-rise,
  html[data-power-mode="cool"] .hcr-bubble-rise-b,
  html[data-power-mode="cool"] .hcr-focus-pulse,
  #game-screen[data-scene-paused="true"] .hcr-flame-dance,
  #game-screen[data-scene-paused="true"] .hcr-tv-eq,
  #game-screen[data-scene-paused="true"] .hcr-tv-eq-b,
  #game-screen[data-scene-paused="true"] .hcr-tv-eq-c,
  #game-screen[data-scene-paused="true"] .hcr-bloom-sway,
  #game-screen[data-scene-paused="true"] .hcr-steam-drift,
  #game-screen[data-scene-paused="true"] .hcr-steam-drift-b,
  #game-screen[data-scene-paused="true"] .hcr-bubble-rise,
  #game-screen[data-scene-paused="true"] .hcr-bubble-rise-b,
  #game-screen[data-scene-paused="true"] .hcr-focus-pulse {
    animation-play-state: paused !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .room-diorama-svg .hcr-flame-dance,
    .room-diorama-svg .hcr-tv-eq,
    .room-diorama-svg .hcr-tv-eq-b,
    .room-diorama-svg .hcr-tv-eq-c,
    .room-diorama-svg .hcr-bloom-sway,
    .room-diorama-svg .hcr-steam-drift,
    .room-diorama-svg .hcr-steam-drift-b,
    .room-diorama-svg .hcr-bubble-rise,
    .room-diorama-svg .hcr-bubble-rise-b,
    .room-diorama-svg .hcr-focus-pulse {
      animation: none !important;
    }
  }
`;

export function ensureHouseRoomStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('sh-house-room-styles')) return;
  const style = document.createElement('style');
  style.id = 'sh-house-room-styles';
  style.textContent = HOUSE_ROOM_STYLE_CSS;
  document.head.appendChild(style);
}

// ============================================================================
// 1. GARDEN FLOWERS (12 SPECIES x 4 STAGES) & LIVING BOUQUETS (ALL 7 ROOMS)
// ============================================================================

const FLOWER_THEMES = {
  flower_tulip: {
    name: 'Blush Tulip',
    petal: '#FF8FA8',
    petalAlt: '#FFC4D2',
    center: '#FFE27A',
    leaf: '#6AC26B',
    vase: '#FFF5E8',
    ribbon: '#FF8FA8',
    kind: 'tulip',
  },
  flower_sunflower: {
    name: 'Honey Sunflower',
    petal: '#FFD24C',
    petalAlt: '#FFE788',
    center: '#6B442E',
    leaf: '#62B85E',
    vase: '#F8E6C8',
    ribbon: '#F29B4C',
    kind: 'sunflower',
  },
  flower_lavender: {
    name: 'Provence Lavender',
    petal: '#B58CF2',
    petalAlt: '#D9C2FC',
    center: '#9265D9',
    leaf: '#75B878',
    vase: '#F3EEFC',
    ribbon: '#B58CF2',
    kind: 'spike',
  },
  flower_strawberry: {
    name: 'Sweet Strawberry',
    petal: '#F25C70',
    petalAlt: '#FFFDF7',
    center: '#FFE066',
    leaf: '#5DB85C',
    vase: '#FFEAEF',
    ribbon: '#F25C70',
    kind: 'berry',
  },
  flower_sakura_bonsai: {
    name: 'Sakura Bonsai',
    petal: '#FFB2C8',
    petalAlt: '#FFE2EC',
    center: '#E86A88',
    leaf: '#7CC976',
    vase: '#E8F2E4',
    ribbon: '#FF9AB5',
    kind: 'bonsai',
  },
  flower_matcha_tea: {
    name: 'Matcha Camellia',
    petal: '#FFFDF5',
    petalAlt: '#BCE6A8',
    center: '#FFD85E',
    leaf: '#4FA852',
    vase: '#E2F2DA',
    ribbon: '#68B862',
    kind: 'camellia',
  },
  flower_hydrangea: {
    name: 'Cloud Hydrangea',
    petal: '#8EC5FC',
    petalAlt: '#C9B8FA',
    center: '#FFFDF7',
    leaf: '#63B86C',
    vase: '#EAF4FE',
    ribbon: '#8EC5FC',
    kind: 'cluster',
  },
  flower_peach_rose: {
    name: 'Apricot Rose',
    petal: '#FFA686',
    petalAlt: '#FFD6C4',
    center: '#E87A5D',
    leaf: '#5EB262',
    vase: '#FFF3EC',
    ribbon: '#FFA686',
    kind: 'rose',
  },
  flower_jasmine: {
    name: 'Starlight Jasmine',
    petal: '#FFFDF7',
    petalAlt: '#FFF3C4',
    center: '#FFD95A',
    leaf: '#57AD5E',
    vase: '#EFF8F0',
    ribbon: '#F2C955',
    kind: 'star',
  },
  flower_marigold: {
    name: 'Sunny Marigold',
    petal: '#FF9E44',
    petalAlt: '#FFD066',
    center: '#E06D22',
    leaf: '#65BA5E',
    vase: '#FFF4DE',
    ribbon: '#FF9E44',
    kind: 'pom',
  },
  flower_clover: {
    name: 'Lucky Clover',
    petal: '#7BD672',
    petalAlt: '#FFA8C4',
    center: '#FFE680',
    leaf: '#52AD52',
    vase: '#EAF8E6',
    ribbon: '#7BD672',
    kind: 'clover',
  },
  flower_rainbow_orchid: {
    name: 'Prism Orchid',
    petal: '#F49AC8',
    petalAlt: '#A6E3E9',
    center: '#FFE278',
    leaf: '#5AB568',
    vase: '#F8EEFA',
    ribbon: '#D98CE8',
    kind: 'orchid',
  },
};

function renderSingleBloomHead(theme, scale = 1) {
  const { petal, petalAlt, center, kind } = theme;
  const s = scale === 1 ? '' : ` transform="scale(${scale})"`;
  if (kind === 'tulip') {
    return `<g${s}>
      <path d="M-6 2 C-7 -6 -3 -10 -3 -10 L0 -5 L3 -10 C3 -10 7 -6 6 2 C4 6 -4 6 -6 2 Z" fill="${petal}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-2.5 1 C-2.5 -5 0 -9 0 -9 C0 -9 2.5 -5 2.5 1 Z" fill="${petalAlt}"/>
    </g>`;
  }
  if (kind === 'sunflower') {
    return `<g${s}>
      <circle cx="0" cy="-6" r="7.5" fill="${petal}" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="0" cy="-6" r="5.6" fill="${petalAlt}" stroke="${petal}" stroke-width="1.2" stroke-dasharray="2.4 1.6"/>
      <circle cx="0" cy="-6" r="3.6" fill="${center}" stroke="${INK}" stroke-width="1.2"/>
    </g>`;
  }
  if (kind === 'spike') {
    return `<g${s}>
      <ellipse cx="0" cy="-3" rx="3.4" ry="2.2" fill="${petal}" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="-1.5" cy="-6.5" rx="3.1" ry="2.1" fill="${petalAlt}" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="1.4" cy="-9.5" rx="2.9" ry="2" fill="${petal}" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="0" cy="-12.8" rx="2.3" ry="1.8" fill="${petalAlt}" stroke="${INK}" stroke-width="1.1"/>
    </g>`;
  }
  if (kind === 'berry') {
    return `<g${s}>
      <path d="M-4.5 -5 C-5 -9 5 -9 4.5 -5 C4 -1 1.5 2 0 2.5 C-1.5 2 -4 -1 -4.5 -5 Z" fill="${petal}" stroke="${INK}" stroke-width="1.3"/>
      <path d="M-3 -8 L0 -6 L3 -8" fill="none" stroke="#5DB85C" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="-1.4" cy="-4.5" r="0.7" fill="${center}"/>
      <circle cx="1.4" cy="-4" r="0.7" fill="${center}"/>
      <circle cx="0" cy="-2" r="0.7" fill="${center}"/>
    </g>`;
  }
  if (kind === 'cluster') {
    return `<g${s}>
      <circle cx="-3.4" cy="-4.5" r="4" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="3.4" cy="-4.5" r="4" fill="${petalAlt}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="0" cy="-8.2" r="4.2" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-2" cy="-5.2" r="1.1" fill="${center}"/>
      <circle cx="2.2" cy="-5" r="1.1" fill="${center}"/>
      <circle cx="0" cy="-8.4" r="1.1" fill="${center}"/>
    </g>`;
  }
  if (kind === 'rose' || kind === 'pom') {
    return `<g${s}>
      <circle cx="0" cy="-5.5" r="6.2" fill="${petal}" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-3.2 -5.5 A3.2 3.2 0 1 1 2.8 -3.8" fill="${petalAlt}" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="0" cy="-5.5" r="1.6" fill="${center}"/>
    </g>`;
  }
  if (kind === 'clover') {
    return `<g${s}>
      <circle cx="-3.2" cy="-7.2" r="3.2" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="3.2" cy="-7.2" r="3.2" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-3.2" cy="-1.8" r="3.2" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="3.2" cy="-1.8" r="3.2" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="0" cy="-4.5" r="2" fill="${petalAlt}" stroke="${INK}" stroke-width="1"/>
    </g>`;
  }
  if (kind === 'orchid') {
    return `<g${s}>
      <ellipse cx="-4.2" cy="-6" rx="4.2" ry="3" transform="rotate(-18 -4.2 -6)" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="4.2" cy="-6" rx="4.2" ry="3" transform="rotate(18 4.2 -6)" fill="${petalAlt}" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="0" cy="-9.5" rx="3" ry="3.8" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="0" cy="-5.2" r="2.3" fill="${center}" stroke="${INK}" stroke-width="1.1"/>
    </g>`;
  }
  // Default 5-petal blossom (bonsai, camellia, star jasmine)
  return `<g${s}>
    <circle cx="-3.4" cy="-7.2" r="3.1" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="3.4" cy="-7.2" r="3.1" fill="${petalAlt}" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="-4" cy="-2.8" r="3.1" fill="${petalAlt}" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="4" cy="-2.8" r="3.1" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="0" cy="-9.2" r="3.1" fill="${petal}" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="0" cy="-5.4" r="2.1" fill="${center}" stroke="${INK}" stroke-width="1.1"/>
  </g>`;
}

export function renderFlowerSvg(flowerId, stage = 3, x = 0, y = 0, opts = {}) {
  const theme = FLOWER_THEMES[flowerId] || FLOWER_THEMES.flower_tulip;
  const st = clampStage(stage);
  const hasPos = Number(x) !== 0 || Number(y) !== 0 || Boolean(opts.wrapTranslate);
  const outerOpen = hasPos
    ? `<g class="garden-flower-art stage-${st}" data-flower-id="${escSvgText(flowerId || 'flower_tulip')}" transform="translate(${f1(x)}, ${f1(y)})">`
    : `<g class="garden-flower-art stage-${st}" data-flower-id="${escSvgText(flowerId || 'flower_tulip')}">`;

  let body = '';
  if (st === 0) {
    // Stage 0: Seed Mound
    body = `
      <ellipse cx="0" cy="0" rx="9.5" ry="3.8" fill="#7D523C" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-6 0 C-4 -3.5 4 -3.5 6 0" fill="#96654B" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="0.5" cy="-2.2" rx="2.1" ry="1.3" fill="#F2C878" stroke="${INK}" stroke-width="1"/>
    `;
  } else if (st === 1) {
    // Stage 1: Twin-Leaf Sprout
    body = `
      <ellipse cx="0" cy="0" rx="8" ry="3" fill="#7D523C" stroke="${INK}" stroke-width="1.3"/>
      <path d="M0 0 Q-0.5 -7 0 -12" fill="none" stroke="#4D9E4A" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M0 -9 C-7 -10 -9 -15 -3 -16 C0 -15 1 -12 0 -9 Z" fill="${theme.leaf}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0 -10 C7 -11 9 -16 3 -17 C0 -16 -1 -13 0 -10 Z" fill="#8AE07E" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    `;
  } else if (st === 2) {
    // Stage 2: Leafy Stems + Tinted Plump Buds
    body = `
      <ellipse cx="0" cy="0" rx="8.5" ry="3.2" fill="#7D523C" stroke="${INK}" stroke-width="1.3"/>
      <path d="M0 0 C-2 -8 -6 -14 -7 -19 M0 0 L0 -22 M0 0 C2 -8 6 -13 7 -18" fill="none" stroke="#4B9948" stroke-width="2.1" stroke-linecap="round"/>
      <ellipse cx="-6" cy="-8" rx="5.2" ry="2.8" transform="rotate(-26 -6 -8)" fill="${theme.leaf}" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="6" cy="-9" rx="5.2" ry="2.8" transform="rotate(26 6 -9)" fill="#86DB7A" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="-7" cy="-20" rx="3.2" ry="4.2" transform="rotate(-14 -7 -20)" fill="${theme.petal}" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="0" cy="-23.5" rx="3.6" ry="4.8" fill="${theme.petalAlt}" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="7" cy="-19" rx="3.1" ry="4.1" transform="rotate(14 7 -19)" fill="${theme.petal}" stroke="${INK}" stroke-width="1.3"/>
    `;
  } else {
    // Stage 3: Full Hand-Inked Species Bloom with GPU sway + harvest sparkle
    const trunkOrStems =
      theme.kind === 'bonsai'
        ? `<path d="M-2 0 C-3 -7 3 -11 -1 -18 M0 -11 C5 -13 8 -16 9 -19 M-1 -13 C-6 -15 -8 -17 -9 -20" fill="none" stroke="#8C593D" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M0 0 C-3 -8 -7 -15 -9 -21 M0 0 L0 -25 M0 0 C3 -8 7 -14 9 -20" fill="none" stroke="#479646" stroke-width="2.2" stroke-linecap="round"/>`;
    const sparkle =
      opts.showHarvestSparkle === false
        ? ''
        : `<g transform="translate(12, -28)" pointer-events="none">
             <path d="M0 -4.5 L1.1 -1.1 L4.5 0 L1.1 1.1 L0 4.5 L-1.1 1.1 L-4.5 0 L-1.1 -1.1 Z" fill="#FFE46E" stroke="${INK}" stroke-width="0.9"/>
           </g>`;
    body = `
      <ellipse cx="0" cy="0" rx="9" ry="3.2" fill="#7D523C" stroke="${INK}" stroke-width="1.3"/>
      <g class="hcr-bloom-sway">
        ${trunkOrStems}
        <ellipse cx="-7" cy="-8" rx="5.8" ry="3.1" transform="rotate(-28 -7 -8)" fill="${theme.leaf}" stroke="${INK}" stroke-width="1.3"/>
        <ellipse cx="7" cy="-9" rx="5.8" ry="3.1" transform="rotate(28 7 -9)" fill="#88DE7C" stroke="${INK}" stroke-width="1.3"/>
        <g transform="translate(-9, -19)">${renderSingleBloomHead(theme, 0.82)}</g>
        <g transform="translate(9, -18)">${renderSingleBloomHead(theme, 0.82)}</g>
        <g transform="translate(0, -23)">${renderSingleBloomHead(theme, 1)}</g>
      </g>
      ${sparkle}
    `;
  }

  const groupMarkup = `${outerOpen}${body}</g>`;
  if (opts.standalone) {
    return `<svg class="garden-flower-preview-svg" viewBox="-26 -38 52 46" fill="none" aria-hidden="true">${groupMarkup}</svg>`;
  }
  return groupMarkup;
}

export function renderLivingBouquetSvg(flowerId, x = 0, y = 0, opts = {}) {
  if (!flowerId || typeof flowerId !== 'string') return '';
  const theme = FLOWER_THEMES[flowerId] || FLOWER_THEMES.flower_tulip;
  const interactive = opts.interactive !== false;
  const roomAttr = opts.roomId ? ` data-room-id="${escSvgText(opts.roomId)}"` : '';
  const scale = Number.isFinite(Number(opts.scale)) ? Number(opts.scale) : 0.92;
  const hitAttrs = interactive
    ? ` data-action="tap-room-bouquet" data-flower-id="${escSvgText(flowerId)}"${roomAttr} role="button" tabindex="0" aria-label="Fresh ${escSvgText(theme.name)} Bouquet" style="cursor:pointer"`
    : ' pointer-events="none"';

  return `
    <g class="room-prop living-bouquet-prop"${hitAttrs} transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      ${interactive ? '<rect x="-16" y="-34" width="32" height="40" fill="transparent"/>' : ''}
      <ellipse cx="0" cy="2" rx="10" ry="3.2" fill="${SHADOW}"/>
      <!--Arranged stems & blooms inside inner untransformed sway wrapper-->
      <g class="hcr-bloom-sway">
        <path d="M-2 -11 L-7 -21 M0 -11 L0 -24 M2 -11 L7 -20" fill="none" stroke="#479646" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="-6" cy="-14" rx="4.5" ry="2.4" transform="rotate(-28 -6 -14)" fill="${theme.leaf}" stroke="${INK}" stroke-width="1.2"/>
        <ellipse cx="6" cy="-14" rx="4.5" ry="2.4" transform="rotate(28 6 -14)" fill="#88DE7C" stroke="${INK}" stroke-width="1.2"/>
        <g transform="translate(-7, -19)">${renderSingleBloomHead(theme, 0.76)}</g>
        <g transform="translate(7, -18)">${renderSingleBloomHead(theme, 0.76)}</g>
        <g transform="translate(0, -22)">${renderSingleBloomHead(theme, 0.92)}</g>
      </g>
      <!--Glazed ceramic pitcher vase & pastel bow-->
      <path d="M-6 -12 L6 -12 L8 -2 C8 1.5 5 3 0 3 C-5 3 -8 1.5 -8 -2 Z" fill="${theme.vase}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <rect x="-7" y="-14" width="14" height="3" rx="1.4" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.4"/>
      <line x1="-5.5" y1="-8" x2="5.5" y2="-8" stroke="${theme.ribbon}" stroke-width="2"/>
      <circle cx="0" cy="-8" r="1.8" fill="${theme.ribbon}" stroke="${INK}" stroke-width="1"/>
      <path d="M-4.5 -6 L-4.5 0" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
    </g>
  `;
}

// ============================================================================
// 2. ROOM A: CINEMA LIVING ROOM (living)
// ============================================================================

const BLANKET_PALETTE = {
  cream: { main: '#FFF6E6', fold: '#EAD9BE', stripe: '#E5B98A' },
  rose: { main: '#FFB6C8', fold: '#E88CA4', stripe: '#FFF5F8' },
  sage: { main: '#B8DFB0', fold: '#8BB882', stripe: '#F4FBEF' },
  butter: { main: '#FFE588', fold: '#E8C258', stripe: '#FFFDF2' },
  lavender: { main: '#D4C2FA', fold: '#AE96E0', stripe: '#F8F4FF' },
};

function renderLivingChannelScreenArt(videoId, playing, title) {
  const vid = String(videoId || '').trim();
  if (!vid) {
    return `
      <rect x="148" y="76" width="112" height="68" rx="4" fill="#323854"/>
      <path d="M148 124 Q182 112 212 122 Q238 130 260 118 L260 144 L148 144 Z" fill="#4E5882"/>
      <circle cx="234" cy="96" r="10" fill="#FFE484" fill-opacity="0.9"/>
      <g transform="translate(204, 108)">
        <circle cx="0" cy="0" r="11" fill="#FFFDF7" fill-opacity="0.94" stroke="${INK}" stroke-width="1.6"/>
        <polygon points="-3,-5 6,0 -3,5" fill="#E87A88" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      </g>
      <text x="204" y="136" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="7.2" font-weight="700" fill="#FFF9EE">Tap to Watch Together</text>
    `;
  }
  const safeTitle = escSvgText(title || 'Cozy Cinema Stream', 22);
  const isFire = vid === 'L_LUpnjgPso';
  const isCat = vid === 'tpiyEe_CqB4';
  const bgTop = isFire ? '#4A2520' : isCat ? '#FCE4EC' : '#3A4A7A';
  const bgHills = isFire ? '#8C3B2B' : isCat ? '#F5B8C8' : '#6A82BA';
  const eqMarkup =
    playing !== false
      ? `
        <g transform="translate(155, 136)">
          <g class="hcr-tv-eq"><rect x="0" y="-8" width="2.6" height="8" rx="1" fill="#7AE582"/></g>
        </g>
        <g transform="translate(159, 136)">
          <g class="hcr-tv-eq-b"><rect x="0" y="-11" width="2.6" height="11" rx="1" fill="#FFE27A"/></g>
        </g>
        <g transform="translate(163, 136)">
          <g class="hcr-tv-eq-c"><rect x="0" y="-9" width="2.6" height="9" rx="1" fill="#FF94B2"/></g>
        </g>
      `
      : `<rect x="155" y="129" width="2.5" height="6" rx="0.8" fill="#FFE27A"/><rect x="159.5" y="129" width="2.5" height="6" rx="0.8" fill="#FFE27A"/>`;

  return `
    <rect x="148" y="76" width="112" height="68" rx="4" fill="${bgTop}"/>
    <path d="M148 118 Q178 102 208 114 Q236 124 260 108 L260 144 L148 144 Z" fill="${bgHills}"/>
    <circle cx="238" cy="92" r="8.5" fill="#FFE588"/>
    <!--Cute cozy chibi silhouettes / cat ears watching on screen-->
    <circle cx="196" cy="112" r="7" fill="#FFE0C8" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="212" cy="113" r="6.6" fill="#FFD2DC" stroke="${INK}" stroke-width="1.3"/>
    <path d="M204 99 C202 97 199 95 199 93 C199 91.5 200.5 90.8 201.8 91.4 C202.8 91.9 203.5 92.6 204 93.4 C204.5 92.6 205.2 91.9 206.2 91.4 C207.5 90.8 209 91.5 209 93 C209 95 206 97 204 99 Z" fill="#FF8AA4"/>
    <!--Now Playing bar-->
    <rect x="151" y="125" width="106" height="15" rx="4.5" fill="#231B24" fill-opacity="0.84"/>
    ${eqMarkup}
    <text x="170" y="135" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="6.8" font-weight="700" fill="#FFFDF7">${safeTitle}</text>
  `;
}

function renderLivingSpotArt(spotId, tier = 0, lighting = 'day', uid = 'hclv', state = null) {
  const t = clampTier(tier);
  const mode = normLighting(lighting);
  const houseLiving = state?.house?.living || {};

  if (spotId === 'living_tv') {
    const tv = houseLiving.tv || {};
    const hasVideo = Boolean(tv.videoId);
    const haloOp = hasVideo ? '0.62' : mode === 'dusk' ? '0.34' : '0.16';
    const safeTitle = String(tv.title || 'Browse YouTube').slice(0, 26);

    const theaterCurtains =
      t >= 3
        ? `
          <!--Grand Home Theater draped berry-velvet curtains & fairy valance-->
          <path d="M52 28 L348 28 L348 39 Q310 46 274 39 Q238 46 200 39 Q162 46 126 39 Q90 46 52 39 Z" fill="#D95F76" stroke="${INK}" stroke-width="2"/>
          <path d="M54 39 L64 39 L62 198 L50 198 Z" fill="#C84E66" stroke="${INK}" stroke-width="1.9"/>
          <path d="M336 39 L346 39 L350 198 L338 198 Z" fill="#C84E66" stroke="${INK}" stroke-width="1.9"/>
          ${[74, 110, 146, 182, 218, 254, 290, 326]
            .map((bx) => `<circle cx="${bx}" cy="33" r="2.6" fill="#FFF2A6" stroke="${INK}" stroke-width="1"/>`)
            .join('')}
        `
        : '';

    const frameColor = t === 0 ? '#32282B' : t === 1 ? '#261E24' : t === 2 ? '#44322B' : '#1F181C';
    const credenzaFill = t === 0 ? '#E3AA72' : t === 1 ? '#C98C58' : t === 2 ? '#9E6846' : '#7D4E38';
    const eqBars = tv.playing
      ? `<rect x="44" y="182" width="4" height="10" rx="1.5" fill="#FF92AE"/>
         <rect x="51" y="177" width="4" height="15" rx="1.5" fill="#FFE27A"/>
         <rect x="58" y="180" width="4" height="12" rx="1.5" fill="#9AE088"/>`
      : `<circle cx="52" cy="187" r="3.5" fill="#9AE088"/>`;

    return `
      <!--Ambient Cinema Backlight Halo behind GIANT 372x208 Wall-Wide Plasma TV-->
      <ellipse cx="200" cy="118" rx="196" ry="118" fill="${hasVideo ? '#A8D8FF' : '#FFE28A'}" fill-opacity="${haloOp}" pointer-events="none"/>
      ${
        t >= 3
          ? `<path d="M4 10 L396 10 L396 20 Q340 26 280 20 Q200 26 120 20 Q60 26 4 20 Z" fill="#D95F76" stroke="${INK}" stroke-width="2"/>
             <path d="M4 18 L14 18 L12 224 L2 224 Z" fill="#C84E66" stroke="${INK}" stroke-width="1.8"/>
             <path d="M386 18 L396 18 L398 224 L388 224 Z" fill="#C84E66" stroke="${INK}" stroke-width="1.8"/>`
          : ''
      }
      <!--GIANT Wall-Wide 16:9 Cinema Plasma TV (Bezel: 14,14,372,208 | Screen: 20,20,360,196)-->
      <rect x="14" y="14" width="372" height="208" rx="11" fill="${frameColor}" stroke="${INK}" stroke-width="2.8"/>
      <rect x="20" y="20" width="360" height="196" rx="6" fill="#231D2B" stroke="#18121B" stroke-width="1.6"/>
      <!--Crisp Fallback Screen (live YouTube iframe mounts directly on top via #living-tv-stage-overlay)-->
      <g class="living-tv-svg-fallback">
        <rect x="20" y="20" width="360" height="196" rx="6" fill="${hasVideo ? '#2A2338' : '#322942'}"/>
        <circle cx="116" cy="96" r="64" fill="#FF9EB2" opacity="0.16"/>
        <circle cx="288" cy="116" r="72" fill="#8CD4F8" opacity="0.16"/>
        <!--Cozy Play Pill graphic-->
        <rect x="166" y="84" width="68" height="46" rx="13" fill="#F07D8F" stroke="#FFFDF7" stroke-width="2.5"/>
        <polygon points="191,95 191,119 213,107" fill="#FFFDF7"/>
        <rect x="34" y="172" width="332" height="28" rx="7" fill="#181320" fill-opacity="0.82"/>
        ${eqBars}
        <text x="72" y="191" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="11.5" font-weight="700" fill="#FFFDF7">${escSvgText(safeTitle, 32)}</text>
        <text x="200" y="152" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="10.5" font-weight="700" fill="#FFE7A8">Tap to Browse Real YouTube Together</text>
      </g>
      <!--Status LED-->
      <circle cx="372" cy="218.5" r="2" fill="${hasVideo && tv.playing ? '#7CE08A' : '#FF92AE'}"/>
      <!--Full-Width Low-Profile Media Console Shelf directly under the Giant TV (x=24..376, y=224..258)-->
      <ellipse cx="200" cy="259" rx="182" ry="8" fill="${SHADOW}"/>
      <path d="M40 250 L36 259 M360 250 L364 259" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="24" y="224" width="352" height="34" rx="6" fill="${credenzaFill}" stroke="${INK}" stroke-width="2.4"/>
      <rect x="32" y="230" width="104" height="22" rx="4" fill="#5A3E32" stroke="${INK}" stroke-width="1.5"/>
      <!--Left Cubby: Retro Console & Twin Pastel Controllers-->
      <rect x="44" y="236" width="30" height="12" rx="3" fill="#FFF6E8" stroke="${INK}" stroke-width="1.4"/>
      <rect x="50" y="233" width="18" height="4" rx="1.2" fill="#FF8CA4" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="51" cy="242" r="1.5" fill="#6FD68A"/>
      <ellipse cx="94" cy="243" rx="6.5" ry="4" fill="#9BD8F4" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="110" cy="241" rx="6.5" ry="4" fill="#FFB2C6" stroke="${INK}" stroke-width="1.3"/>
      <!--Right Cubby: Vinyl Stack & Cute Plushie Display-->
      <rect x="264" y="230" width="104" height="22" rx="4" fill="#F6E3C6" stroke="${INK}" stroke-width="1.5"/>
      <rect x="272" y="236" width="22" height="12" rx="2" fill="#FF9EB2" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="283" cy="242" r="3.6" fill="#2F262A"/>
      <rect x="299" y="234" width="12" height="14" rx="3" fill="#9CE0B4" stroke="${INK}" stroke-width="1.2"/>
      <rect x="315" y="235" width="12" height="13" rx="3" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
      <!--Tiny Plushie Bunny peeking from right cubby-->
      <circle cx="348" cy="242" r="6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="345" cy="235" rx="2" ry="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="351" cy="235" rx="2" ry="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
    `;
  }

  if (spotId === 'living_fireplace') {
    const fireplaceOn = houseLiving.fireplaceOn !== false;
    const hearthBg = t === 0 ? '#362624' : t === 1 ? '#4A2B26' : t === 2 ? '#2F3830' : '#2E2228';
    const trimCol = t === 0 ? '#E5C4A0' : t === 1 ? '#E69D7E' : t === 2 ? '#A6C8A0' : '#C99B58';

    const flameArt = fireplaceOn
      ? `
        <ellipse cx="200" cy="252" rx="46" ry="9" fill="#FFE494" fill-opacity="0.48" pointer-events="none"/>
        <g transform="translate(200, 249)">
          <g class="hcr-flame-dance">
            <path d="M-24 0 C-26 -8 -18 -14 -14 -18 C-11 -12 -6 -16 -2 -20 C2 -14 8 -18 12 -14 C16 -18 22 -11 22 0 Z" fill="#FF7F50" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M-14 0 C-15 -6 -8 -11 -4 -14 C0 -9 6 -13 11 -8 C14 -5 14 0 12 0 Z" fill="#FFC247"/>
            <path d="M-6 0 C-5 -4 -2 -7 0 -9 C2 -7 5 -4 6 0 Z" fill="#FFF7C2"/>
          </g>
        </g>
      `
      : `<circle cx="186" cy="248" r="2.2" fill="#FF9258" opacity="0.55"/><circle cx="212" cy="249" r="2" fill="#FF9258" opacity="0.45"/>`;

    return `
      <!--Built-in Wide Glass Electric Fireplace Recessed into Media Console Center (x=144..256, y=227..256)-->
      <rect x="144" y="227" width="112" height="29" rx="4" fill="${trimCol}" stroke="${INK}" stroke-width="2"/>
      <rect x="149" y="231" width="102" height="21" rx="3" fill="${hearthBg}" stroke="${INK}" stroke-width="1.6"/>
      <rect x="166" y="247" width="68" height="4.5" rx="2" fill="#B57B4C" stroke="${INK}" stroke-width="1.2"/>
      ${flameArt}
    `;
  }

  if (spotId === 'living_sofa_base') {
    const sofaFill = t === 0 ? '#F7EFE2' : t === 1 ? '#FAD4DC' : t === 2 ? '#E8B584' : '#FFFDF9';
    const sofaShade = t === 0 ? '#E5D6C0' : t === 1 ? '#EEB4C2' : t === 2 ? '#CF9660' : '#EAE4F2';
    const rugFill = t === 0 ? '#F2DFC4' : t === 1 ? '#F9E4EA' : t === 2 ? '#DCEAD6' : '#E6E0F8';

    return `
      <!--Plush Living Room Area Rug & Grounding Shadow (flat on floor behind avatars)-->
      <ellipse cx="204" cy="360" rx="108" ry="38" fill="${rugFill}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="204" cy="360" rx="92" ry="29" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-dasharray="5 4"/>
      <ellipse cx="204" cy="360" rx="92" ry="22" fill="${SHADOW}"/>
      ${t >= 3 ? `<ellipse cx="204" cy="356" rx="96" ry="24" fill="#FFE494" fill-opacity="0.34"/>` : ''}
      <!--Deep Interior Seat Cushions facing AWAY toward the Giant Plasma TV (behind seated avatars)-->
      <rect x="122" y="310" width="164" height="36" rx="11" fill="${sofaFill}" stroke="${INK}" stroke-width="2.3"/>
      <line x1="176" y1="312" x2="176" y2="344" stroke="${sofaShade}" stroke-width="2"/>
      <line x1="232" y1="312" x2="232" y2="344" stroke="${sofaShade}" stroke-width="2"/>
      <!--Corner Throw Pillows tucked forward against sofa corners-->
      <rect x="128" y="312" width="19" height="13" rx="5" transform="rotate(-10 137 318)" fill="#FFB4C4" stroke="${INK}" stroke-width="1.6"/>
      <rect x="260" y="312" width="19" height="13" rx="5" transform="rotate(10 269 318)" fill="#B8DFB0" stroke="${INK}" stroke-width="1.6"/>
    `;
  }

  if (spotId === 'living_sofa_back') {
    const bKey = BLANKET_PALETTE[houseLiving.blanketColor] ? houseLiving.blanketColor : 'cream';
    const bl = BLANKET_PALETTE[bKey];
    const sofaFill = t === 0 ? '#EFE4D2' : t === 1 ? '#F2BDCB' : t === 2 ? '#D9A06C' : '#F3EEF9';
    const sofaBack = t === 0 ? '#E0D0B8' : t === 1 ? '#E6A8B8' : t === 2 ? '#C48A56' : '#E3DBEE';

    return `
      <!--TRUE REAR-FACING EXTERIOR SOFA BACKREST (renders IN FRONT of seated watch_tv avatars at data-depth-y="366"!)-->
      <!--Tapered wooden legs underneath rear sofa panel-->
      <rect x="124" y="370" width="9" height="11" rx="2" fill="#9E6A42" stroke="${INK}" stroke-width="1.8"/>
      <rect x="275" y="370" width="9" height="11" rx="2" fill="#9E6A42" stroke="${INK}" stroke-width="1.8"/>
      <!--Flanking Armrests framing left & right-->
      <rect x="112" y="320" width="19" height="54" rx="8" fill="${sofaBack}" stroke="${INK}" stroke-width="2.3"/>
      <rect x="277" y="320" width="19" height="54" rx="8" fill="${sofaBack}" stroke="${INK}" stroke-width="2.3"/>
      <!--Tall Exterior Back Panel facing camera so you clearly see the BACK of the sofa-->
      <rect x="120" y="336" width="168" height="38" rx="10" fill="${sofaBack}" stroke="${INK}" stroke-width="2.4"/>
      <!--Rounded Top Backrest Cushion Roll catching TV rim light-->
      <rect x="119" y="332" width="170" height="12" rx="6" fill="${sofaFill}" stroke="${INK}" stroke-width="2"/>
      <line x1="134" y1="336" x2="274" y2="336" stroke="${CREAM_HI}" stroke-width="1.7" stroke-linecap="round" opacity="0.6"/>
      <!--Tailored rear vertical seam & subtle stitching-->
      <line x1="204" y1="344" x2="204" y2="371" stroke="${INK}" stroke-width="1.3" opacity="0.22"/>
      <circle cx="164" cy="357" r="2.2" fill="${INK}" opacity="0.22"/>
      <circle cx="244" cy="357" r="2.2" fill="${INK}" opacity="0.22"/>
      <!--Customizable Knitted Throw Blanket draped OVER the top-right backrest hanging toward viewer-->
      <g data-action="cycle-blanket-color" role="button" tabindex="0" aria-label="Change Throw Blanket Color" style="cursor:pointer">
        <path d="M242 330 C254 327 272 328 278 336 L276 374 C266 378 252 377 242 372 Z" fill="${bl.main}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M245 346 L275 346 M245 358 L275 358" stroke="${bl.stripe}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M246 375 L245 380 M254 377 L254 382 M262 377 L263 382 M270 375 L271 380" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    `;
  }

  if (spotId === 'living_sofa') {
    return `${renderLivingSpotArt('living_sofa_base', t, mode, uid, state)}${renderLivingSpotArt('living_sofa_back', t, mode, uid, state)}`;
  }

  return '';
}

function renderLivingRoomBody({ state, lighting, uid, roomStyle, avatarStageMarkup, petStageMarkup, chalkAnchorsMarkup, spotGroup }) {
  const mode = normLighting(lighting);
  const { wallId, floorId, skyId } = roomStyle;
  const tiers = {
    living_tv: getActiveTier(state, 'living_tv'),
    living_fireplace: getActiveTier(state, 'living_fireplace'),
    living_sofa: getActiveTier(state, 'living_sofa'),
  };
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrack && activeTrack !== 'track_none');
  const houseLiving = state?.house?.living || {};
  const showInteractive = state?.ui?.activeDrawer !== 'decor';
  const bouquetFlowerId = state?.house?.garden?.bouquets?.living || '';
  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);

  const staticShell = getCachedRoomShell(`living|${uid}|${wallId}|${floorId}|${skyId}|${mode}`, () => {
    const winClipId = `${uid}-liv-win`;
    return `
      <defs>
        <clipPath id="${winClipId}">
          <rect x="24" y="50" width="70" height="116" rx="6"/>
        </clipPath>
      </defs>
      ${renderWallSurface(wallId, { x: LOCAL_BLEED.x, y: LOCAL_BLEED.topY, w: LOCAL_BLEED.w, h: LOCAL_BLEED.horizonY - LOCAL_BLEED.topY })}
      ${renderOverscanFloorSurface(floorId)}
      <!--Ceiling beam, upper fairy garland & warm cream wainscot trim-->
      <g pointer-events="none">
        <path d="M-220 -46 Q0 -16 200 -48 Q400 -16 620 -46" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.5"/>
        <circle cx="-80" cy="-32" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1"/>
        <circle cx="110" cy="-34" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1"/>
        <circle cx="290" cy="-34" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1"/>
        <circle cx="480" cy="-32" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1"/>
        <rect x="${LOCAL_BLEED.x}" y="-6" width="${LOCAL_BLEED.w}" height="15" fill="#C98E58" stroke="${INK}" stroke-width="2"/>
        <rect x="${LOCAL_BLEED.x}" y="176" width="${LOCAL_BLEED.w}" height="54" fill="#F8EFE2" stroke="${INK}" stroke-width="1.8"/>
        <rect x="${LOCAL_BLEED.x}" y="171" width="${LOCAL_BLEED.w}" height="7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8"/>
        <rect x="${LOCAL_BLEED.x}" y="228" width="${LOCAL_BLEED.w}" height="10" fill="#D59A62" stroke="${INK}" stroke-width="2"/>
        <rect x="${LOCAL_BLEED.x}" y="238" width="${LOCAL_BLEED.w}" height="18" fill="${SHADOW}"/>
      </g>
      <!--Wide-screen Living Room Side Wings-->
      <g class="living-side-wings" pointer-events="none">
        <!--Left Wing: Framed Cinema Poster & Potted Fiddle Fig-->
        <g transform="translate(-96, 68)">
          <rect x="0" y="0" width="56" height="76" rx="5" fill="#D99B62" stroke="${INK}" stroke-width="2"/>
          <rect x="6" y="6" width="44" height="64" rx="3" fill="#3C4C7A" stroke="${INK}" stroke-width="1.4"/>
          <circle cx="28" cy="28" r="11" fill="#FFE27A"/>
          <path d="M8 58 Q28 44 48 56 L48 68 L8 68 Z" fill="#F294A8"/>
        </g>
        <g transform="translate(-58, 256)">
          <ellipse cx="0" cy="4" rx="22" ry="6" fill="${SHADOW}"/>
          <path d="M-15 -28 L-11 2 L11 2 L15 -28 Z" fill="#E68F68" stroke="${INK}" stroke-width="2"/>
          <path d="M0 -28 L0 -68" stroke="#6E5041" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse cx="-11" cy="-44" rx="10" ry="5.5" transform="rotate(-24 -11 -44)" fill="#6AC46A" stroke="${INK}" stroke-width="1.5"/>
          <ellipse cx="11" cy="-52" rx="10" ry="5.5" transform="rotate(24 11 -52)" fill="#88DC7C" stroke="${INK}" stroke-width="1.5"/>
          <ellipse cx="0" cy="-68" rx="9" ry="5.5" fill="#76CF70" stroke="${INK}" stroke-width="1.5"/>
        </g>
        <!--Right Wing: Stacked Board Games Credenza & Pleated Floor Lamp-->
        <g transform="translate(432, 194)">
          <ellipse cx="36" cy="64" rx="44" ry="7" fill="${SHADOW}"/>
          <rect x="0" y="16" width="72" height="46" rx="5" fill="#C98E58" stroke="${INK}" stroke-width="2"/>
          <rect x="8" y="4" width="38" height="12" rx="2.5" fill="#FF9EB2" stroke="${INK}" stroke-width="1.5"/>
          <rect x="12" y="-6" width="32" height="10" rx="2.5" fill="#9BD6F4" stroke="${INK}" stroke-width="1.5"/>
        </g>
      </g>
      <!--Left Wing: Warm Wall Sconce, Cozy Plant & Framed Cinema Strip (keeps center wall clear for huge Plasma TV)-->
      <g class="living-left-wall-decor" pointer-events="none">
        <rect x="10" y="54" width="38" height="50" rx="5" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
        <rect x="14" y="58" width="30" height="22" rx="2" fill="#FAD2DC"/>
        <circle cx="29" cy="69" r="6" fill="#FFE27A"/>
        <rect x="14" y="84" width="30" height="16" rx="2" fill="#BCE6F8"/>
        <!--Trailing potted ivy shelf on left edge-->
        <rect x="6" y="138" width="46" height="8" rx="3" fill="#D59A62" stroke="${INK}" stroke-width="1.8"/>
        <path d="M18 138 L16 125 L28 125 L26 138 Z" fill="#E68F68" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="22" cy="121" r="6" fill="#70C66B" stroke="${INK}" stroke-width="1.5"/>
        <path d="M22 126 Q14 146 18 164 M26 126 Q34 148 30 162" fill="none" stroke="#5EAE5C" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <!--Left Bay Window tucked gracefully onto left side wing so Plasma TV gets center stage-->
      <g class="living-bay-window" transform="translate(-82, 0)">
        <g clip-path="url(#${winClipId})">
          ${renderSkyViewScene(skyId, mode, { x: 22, y: 48, w: 74, h: 120 })}
          <path d="M32 76 L52 56 M66 132 L86 112" stroke="${CREAM_HI}" stroke-width="3" stroke-linecap="round" opacity="0.28"/>
        </g>
        <rect x="22" y="48" width="74" height="120" rx="7" fill="none" stroke="#D9A16C" stroke-width="6"/>
        <rect x="19" y="45" width="80" height="126" rx="8" fill="none" stroke="${INK}" stroke-width="2.4"/>
        <line x1="59" y1="50" x2="59" y2="166" stroke="${INK}" stroke-width="2"/>
        <line x1="24" y1="108" x2="94" y2="108" stroke="${INK}" stroke-width="2"/>
        <rect x="16" y="166" width="86" height="9" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="2.2"/>
      </g>
      <!--Compact left corner photo strip-->
      <g class="living-scrapbook-wall">
        <rect x="8" y="182" width="42" height="36" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9"/>
        <rect x="12" y="186" width="34" height="22" rx="2" fill="#CBEAC2"/>
        <circle cx="29" cy="197" r="4" fill="#E87A88"/>
      </g>
    `;
  });

  const speakerNotes = isPlayingMusic
    ? `
      <g transform="translate(46, 304)" pointer-events="none">
        <g class="hcr-music-a">
          <path d="M0 8 L0 -2 L7 -4 L7 6" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
          <circle cx="-1.8" cy="8.5" r="2.2" fill="#FF92AE" stroke="${INK}" stroke-width="1.1"/>
          <circle cx="5.2" cy="6.5" r="2.2" fill="#FFE27A" stroke="${INK}" stroke-width="1.1"/>
        </g>
      </g>
    `
    : '';

  return `
    ${staticShell}

    <!--Back-wall upgradeable spots & couple props (TV spans 14..386; fireplace recessed in console center)-->
    ${spotGroup('living_tv', renderLivingSpotArt('living_tv', tiers.living_tv, mode, uid, state))}
    ${spotGroup('living_fireplace', renderLivingSpotArt('living_fireplace', tiers.living_fireplace, mode, uid, state))}
    ${renderQuestionJarProp(state, 366, 222, { shelf: false, scale: 0.72 })}
    ${renderWallCalendarProp(state, 36, 222, { scale: 0.7 })}

    ${
      showInteractive
        ? `<g class="room-interactive-zones">
             <rect x="14" y="14" width="372" height="208" rx="10" fill="transparent" data-action="open-living-tv" role="button" tabindex="0" aria-label="Open Synced Watch-Together Plasma TV" style="cursor:pointer"/>
             <rect x="144" y="226" width="112" height="32" rx="6" fill="transparent" data-action="toggle-fireplace" role="button" tabindex="0" aria-label="Toggle Cozy Fireplace" style="cursor:pointer"/>
             <g data-action="furniture-game" data-game-id="teaMerge" data-game="teaMerge" data-prop-id="living_console" role="button" tabindex="0" aria-label="Console Dock: Play Teacup Merge" style="cursor:pointer">
               <rect x="34" y="228" width="98" height="28" rx="6" fill="transparent"/>
               ${renderGameSparkleBadge(86, 225, '#A8E0FA')}
             </g>
             <g data-action="room-prop" data-prop-id="living_vinyl" role="button" tabindex="0" aria-label="Vinyl Record Stack: Spin Cozy Tunes" style="cursor:pointer">
               <rect x="266" y="228" width="44" height="26" rx="5" fill="transparent"/>
             </g>
             <g data-action="furniture-game" data-game-id="plushieClaw" data-game="plushieClaw" data-prop-id="living_plushies" role="button" tabindex="0" aria-label="Plushie Shelf: Play Plushie Claw" style="cursor:pointer">
               <rect x="314" y="228" width="52" height="26" rx="5" fill="transparent"/>
               ${renderGameSparkleBadge(348, 225, '#FFE27A')}
             </g>
             <rect x="6" y="180" width="46" height="44" rx="8" fill="transparent" data-action="open-scrapbook" role="button" tabindex="0" aria-label="Open Couple Photo Scrapbook" style="cursor:pointer"/>
           </g>`
        : ''
    }

    ${petStageShell}

    <!--Flat rugs, ground shadows & sofa base cushion strictly BEFORE #room-depth-stage-->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${spotGroup('living_sofa', renderLivingSpotArt('living_sofa_base', tiers.living_sofa, mode, uid, state))}
      <!--Living Bouquet perched on console left end-->
      ${renderLivingBouquetSvg(bouquetFlowerId, 130, 224, { roomId: 'living', interactive: showInteractive, scale: 0.78 })}
      <!--Cozy Floor Pet Bed (lower-left corner)-->
      <g class="living-petbed-prop" transform="translate(54, 412)" ${showInteractive ? 'data-action="room-prop" data-prop-id="living_petbed" role="button" tabindex="0" aria-label="Pet Bed: Cozy Snuggle Spot" style="cursor:pointer"' : 'pointer-events="none"'}>
        <ellipse cx="0" cy="4" rx="28" ry="11" fill="#F8CCD8" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="0" cy="2" rx="19" ry="7" fill="#FFF7EC" stroke="${INK}" stroke-width="1.3"/>
      </g>
      ${
        showInteractive
          ? `<rect x="116" y="308" width="176" height="40" rx="14" fill="transparent" data-action="sit-seat" data-seat-id="seat_living_sofa" role="button" tabindex="0" aria-label="Cuddle Together on Cinema Sofa" style="cursor:pointer"/>`
          : ''
      }
      ${embedHouseGiftParcel(state?.counterGift, 146, 352, 0.4)}
      <!--Lower foreground grounding welcome mat-->
      <g class="living-lower-fg" pointer-events="none">
        <ellipse cx="204" cy="452" rx="84" ry="15" fill="#F6E2C8" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="204" cy="452" rx="68" ry="10" fill="none" stroke="#E88A98" stroke-width="1.8" stroke-dasharray="6 4"/>
      </g>
    </g>

    ${chalkAnchorsMarkup}

    <!--Y-SORTED DEPTH STAGE: Avatars smoothly pass BEHIND and IN FRONT of 3D Living Room furniture!-->
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 360,
        markup: `<g class="depth-furniture-prop living-lamp-prop" data-depth-y="360" ${showInteractive ? 'data-action="toggle-cinema-dim" role="button" tabindex="0" aria-label="Floor Lamp: Dim Cinema Lights" style="cursor:pointer"' : 'pointer-events="none"'}>
          <ellipse cx="96" cy="360" rx="14" ry="4.5" fill="${SHADOW}"/>
          <line x1="96" y1="358" x2="96" y2="300" stroke="#9A6842" stroke-width="4" stroke-linecap="round"/>
          <line x1="96" y1="358" x2="96" y2="300" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
          ${houseLiving.cinemaDim ? '<circle cx="96" cy="296" r="24" fill="#FFE488" fill-opacity="0.28" pointer-events="none"/>' : ''}
          <path d="M84 302 L89 284 L103 284 L108 302 Z" fill="${houseLiving.cinemaDim ? '#FFE08A' : '#FFF6DE'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        </g>`,
      },
      {
        depthY: 366,
        markup: `<g class="depth-furniture-prop living-sofa-back-prop" data-depth-y="366" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_living_sofa" role="button" tabindex="0" aria-label="Cuddle Together on Cinema Sofa" style="cursor:pointer"' : ''}>
          ${renderLivingSpotArt('living_sofa_back', tiers.living_sofa, mode, uid, state)}
        </g>`,
      },
      {
        depthY: 364,
        markup: `<g class="depth-furniture-prop living-ottoman-prop" data-depth-y="364">
          <ellipse cx="322" cy="368" rx="24" ry="6.5" fill="${SHADOW}"/>
          <ellipse cx="322" cy="358" rx="22" ry="9" fill="${tiers.living_sofa >= 2 ? '#B5794A' : '#E3AA72'}" stroke="${INK}" stroke-width="2.1"/>
          <g class="room-game-prop living-popcorn-prop" transform="translate(322, 351)" ${showInteractive ? 'data-action="furniture-game" data-game-id="candySwap" data-game="candySwap" data-prop-id="living_popcorn" role="button" tabindex="0" aria-label="Popcorn Bowl: Play Sweet Candy Swap" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-18" y="-18" width="36" height="28" fill="transparent"/>
            <circle cx="-5" cy="-8" r="4.2" fill="#FFF7C4" stroke="${INK}" stroke-width="1.3"/>
            <circle cx="5" cy="-8" r="4.2" fill="#FFE898" stroke="${INK}" stroke-width="1.3"/>
            <circle cx="0" cy="-11" r="4.6" fill="#FFFDF2" stroke="${INK}" stroke-width="1.3"/>
            <path d="M-11 -6 L11 -6 L8 5 C8 7 -8 7 -8 5 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
            <line x1="-5" y1="-5" x2="-4" y2="5" stroke="#E86A7A" stroke-width="2.4"/>
            <line x1="0" y1="-5" x2="0" y2="5" stroke="#E86A7A" stroke-width="2.4"/>
            <line x1="5" y1="-5" x2="4" y2="5" stroke="#E86A7A" stroke-width="2.4"/>
            ${showInteractive ? renderGameSparkleBadge(-12, -12, '#FFE27A') : ''}
          </g>
        </g>`,
      },
      {
        depthY: 376,
        markup: `<g class="depth-furniture-prop room-jukebox-prop living-hifi-speaker" data-depth-y="376" data-action="tap-jukebox" role="button" tabindex="0" aria-label="Toggle Hi-Fi Jukebox Speaker" style="cursor:pointer">
          <ellipse cx="57" cy="388" rx="28" ry="7" fill="${SHADOW}"/>
          <rect x="34" y="326" width="46" height="60" rx="8" fill="#9A6242" stroke="${INK}" stroke-width="2.3"/>
          <rect x="40" y="334" width="34" height="44" rx="5" fill="#F5E4CA" stroke="${INK}" stroke-width="1.7"/>
          <circle cx="57" cy="347" r="7.5" fill="#4A3832" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="57" cy="347" r="2.8" fill="${isPlayingMusic ? '#FF8EA6' : '#D9A362'}"/>
          <circle cx="57" cy="366" r="10" fill="#4A3832" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="57" cy="366" r="4" fill="#FFE285"/>
          ${speakerNotes}
        </g>`,
      },
      {
        depthY: 378,
        markup: `<g class="depth-furniture-prop room-game-prop living-cushion-prop" data-depth-y="378" transform="translate(306, 392)" ${showInteractive ? 'data-action="furniture-game" data-game-id="cloudHop" data-game="cloudHop" data-prop-id="living_cushion" role="button" tabindex="0" aria-label="Plush Floor Pouf: Play Cloud Hop" style="cursor:pointer"' : 'pointer-events="none"'}>
          <rect x="-24" y="-18" width="48" height="34" fill="transparent"/>
          <ellipse cx="0" cy="7" rx="22" ry="6.5" fill="${SHADOW}"/>
          <ellipse cx="0" cy="0" rx="20" ry="10.5" fill="#F9C4D2" stroke="${INK}" stroke-width="2"/>
          <circle cx="0" cy="-1" r="3" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.3"/>
          ${showInteractive ? renderGameSparkleBadge(15, -10, '#F8B4BA') : ''}
        </g>`,
      },
      {
        depthY: 390,
        markup: `<g class="depth-furniture-prop room-game-prop living-wordle-prop" data-depth-y="390" transform="translate(278, 398)" ${showInteractive ? 'data-action="furniture-game" data-game-id="cozyWordle" data-game="cozyWordle" data-prop-id="living_wordle" role="button" tabindex="0" aria-label="Wordle Magazine: Play Cozy Wordle" style="cursor:pointer"' : 'pointer-events="none"'}>
          <ellipse cx="0" cy="8" rx="18" ry="4.5" fill="${SHADOW}"/>
          <rect x="-16" y="-6" width="32" height="14" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
          <rect x="-12" y="-3" width="6" height="6" rx="1" fill="#6AAA64" stroke="${INK}" stroke-width="0.9"/>
          <rect x="-3" y="-3" width="6" height="6" rx="1" fill="#E4B444" stroke="${INK}" stroke-width="0.9"/>
          <rect x="6" y="-3" width="6" height="6" rx="1" fill="#6AAA64" stroke="${INK}" stroke-width="0.9"/>
          ${showInteractive ? renderGameSparkleBadge(13, -10, '#C9E3B6') : ''}
        </g>`,
      },
      {
        depthY: 394,
        markup: `<g class="depth-furniture-prop room-game-prop living-chess-prop" data-depth-y="394" transform="translate(358, 396)" ${showInteractive ? 'data-action="furniture-game" data-game-id="cozyChess" data-game="cozyChess" data-prop-id="living_chess" role="button" tabindex="0" aria-label="Cozy Chess Table: Play Cozy Chess" style="cursor:pointer"' : 'pointer-events="none"'}>
          <ellipse cx="0" cy="14" rx="24" ry="6" fill="${SHADOW}"/>
          <rect x="-4" y="-2" width="8" height="16" rx="2" fill="#9A6842" stroke="${INK}" stroke-width="1.6"/>
          <ellipse cx="0" cy="-4" rx="22" ry="9" fill="#E3B27E" stroke="${INK}" stroke-width="2"/>
          <rect x="-12" y="-9" width="24" height="10" rx="2" fill="#FFF8EC" stroke="${INK}" stroke-width="1.2"/>
          <rect x="-12" y="-9" width="6" height="5" fill="#8C5B3E"/><rect x="0" y="-9" width="6" height="5" fill="#8C5B3E"/>
          <rect x="-6" y="-4" width="6" height="5" fill="#8C5B3E"/><rect x="6" y="-4" width="6" height="5" fill="#8C5B3E"/>
          ${showInteractive ? renderGameSparkleBadge(16, -12, '#C9E3B6') : ''}
        </g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

// ============================================================================
// 3. ROOM B: HOME KITCHEN (kitchen)
// ============================================================================

const STICKY_COLORS = {
  butter: '#FFE885',
  rose: '#FFB8C9',
  mint: '#BCEAC2',
  sky: '#B4E2FA',
  lavender: '#D8C4FA',
};

function renderKitchenPlatedDishSvg(counterDish, showInteractive) {
  if (!counterDish || !(Number(counterDish.servingsLeft) > 0)) {
    return `
      <g class="kitchen-prep-board" transform="translate(156, 310)" ${showInteractive ? 'data-action="open-cooking" role="button" tabindex="0" aria-label="Prep Board: Open Couple Cookbook" style="cursor:pointer"' : 'pointer-events="none"'}>
        <rect x="-24" y="-14" width="48" height="26" fill="transparent"/>
        <rect x="-18" y="-7" width="36" height="15" rx="4" fill="#E3AA72" stroke="${INK}" stroke-width="1.7"/>
        <line x1="-22" y1="-2" x2="-4" y2="5" stroke="#F5D5A8" stroke-width="4" stroke-linecap="round"/>
        <line x1="-22" y1="-2" x2="-4" y2="5" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      </g>
    `;
  }

  const recipeId = String(counterDish.recipeId || 'recipe_strawberry_stack');
  const servings = Math.max(1, Math.min(4, Math.floor(Number(counterDish.servingsLeft) || 4)));

  let foodArt = '';
  if (recipeId === 'recipe_cozy_ramen') {
    foodArt = `
      <path d="M-13 -3 L13 -3 L10 6 C8 9 -8 9 -10 6 Z" fill="#E87461" stroke="${INK}" stroke-width="1.7"/>
      <ellipse cx="0" cy="-3" rx="13" ry="4.5" fill="#F6C87A" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="-4" cy="-3.5" rx="4" ry="2.6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="-4" cy="-3.5" r="1.6" fill="#FF9E3D"/>
      <circle cx="4.5" cy="-3" r="3" fill="#FAD2DC" stroke="${INK}" stroke-width="1.1"/>
      <line x1="4" y1="-9" x2="16" y2="-4" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    `;
  } else if (recipeId === 'recipe_matcha_tiramisu') {
    foodArt = `
      <ellipse cx="0" cy="3" rx="15" ry="5.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <rect x="-9" y="-8" width="18" height="10" rx="2.5" fill="#FFF5E0" stroke="${INK}" stroke-width="1.5"/>
      <rect x="-9" y="-8" width="18" height="4" rx="1.8" fill="#7AC46A" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="0" cy="-10" r="2.4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
    `;
  } else if (recipeId === 'recipe_honey_bento') {
    foodArt = `
      <rect x="-14" y="-7" width="28" height="14" rx="3" fill="#E87A88" stroke="${INK}" stroke-width="1.7"/>
      <rect x="-11.5" y="-4.5" width="11" height="9" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="-6" cy="0" r="1.8" fill="#E85D6E"/>
      <rect x="1" y="-4.5" width="10.5" height="9" rx="1.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="8" cy="1" r="2.2" fill="#7AC46A"/>
    `;
  } else if (recipeId === 'recipe_sunday_pasta') {
    foodArt = `
      <ellipse cx="0" cy="2" rx="16" ry="6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
      <ellipse cx="0" cy="0" rx="11" ry="4.5" fill="#FFD678" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="-3" cy="-2" r="2.8" fill="#E86452" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="3.5" cy="-1.5" r="2.8" fill="#E86452" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="0" cy="-4.5" rx="3.2" ry="1.6" fill="#68C266" stroke="${INK}" stroke-width="1"/>
    `;
  } else if (recipeId === 'recipe_kaya_toast') {
    foodArt = `
      <ellipse cx="0" cy="3" rx="15" ry="5.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <polygon points="-10,2 -3,-6 5,-2 -2,4" fill="#E5A25D" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="-2,3 5,-5 12,-1 5,5" fill="#EEB26E" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="1" y="-3" width="5" height="3.2" rx="0.8" fill="#FFE87C" stroke="${INK}" stroke-width="1"/>
    `;
  } else if (recipeId === 'recipe_berry_tart') {
    foodArt = `
      <ellipse cx="0" cy="3" rx="15" ry="5.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-11 0 L-9 4 L9 4 L11 0 Z" fill="#E3A460" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="0" cy="-0.5" rx="10.5" ry="3.8" fill="#FFF8E8" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="-4" cy="-2.5" r="2.6" fill="#F26378" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="0.5" cy="-3.5" r="2.8" fill="#F26378" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="4.8" cy="-2.2" r="2.4" fill="#6B7CE0" stroke="${INK}" stroke-width="1.1"/>
    `;
  } else if (recipeId === 'recipe_warm_dumplings') {
    foodArt = `
      <ellipse cx="0" cy="2" rx="15" ry="6" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="0" cy="1" rx="12.5" ry="4.5" fill="#C48B54" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-4.5" cy="-0.5" r="3.4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="4.5" cy="-0.5" r="3.4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="0" cy="-3" r="3.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
    `;
  } else {
    // Default: recipe_strawberry_stack
    foodArt = `
      <ellipse cx="0" cy="3" rx="15" ry="5.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="0" cy="0.5" rx="10" ry="3.4" fill="#E6A358" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="0" cy="-3" rx="9.5" ry="3.3" fill="#EEB066" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="0" cy="-6.5" rx="9" ry="3.2" fill="#F4BE76" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="0" cy="-9.5" r="3" fill="#F25C70" stroke="${INK}" stroke-width="1.2"/>
    `;
  }

  return `
    <g class="room-prop kitchen-counter-dish" transform="translate(156, 308)" ${showInteractive ? `data-action="eat-dish" role="button" tabindex="0" aria-label="Share Home-Cooked Dish (${servings} servings left)" style="cursor:pointer"` : 'pointer-events="none"'}>
      <rect x="-24" y="-26" width="48" height="38" fill="transparent"/>
      <ellipse cx="0" cy="6" rx="17" ry="5" fill="${SHADOW}"/>
      ${foodArt}
      <!--Rising GPU steam curls-->
      <g transform="translate(-4, -14)">
        <g class="hcr-steam-drift">
          <path d="M0 4 C-3 0 3 -4 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      </g>
      <g transform="translate(5, -13)">
        <g class="hcr-steam-drift-b">
          <path d="M0 4 C3 0 -3 -4 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>
      <!--Servings badge-->
      <g transform="translate(15, -13)" pointer-events="none">
        <rect x="-9" y="-6" width="18" height="11" rx="5.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
        <text x="0" y="2.2" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="7" font-weight="700" fill="${INK}">${servings}/4</text>
      </g>
    </g>
  `;
}

function renderKitchenSpotArt(spotId, tier = 0, lighting = 'day', uid = 'hckt', state = null) {
  const t = clampTier(tier);
  const houseKitchen = state?.house?.kitchen || {};

  if (spotId === 'kitchen_fridge') {
    const notes = Array.isArray(houseKitchen.fridgeNotes) ? houseKitchen.fridgeNotes.slice(0, 6) : [];
    const bodyFill = t === 0 ? '#BCE8D4' : t === 1 ? '#FFF0B8' : t === 2 ? '#FAD0DC' : '#C6DFBE';
    const trimFill = t === 0 ? '#E8F6F0' : t === 1 ? '#E5B258' : t === 2 ? '#E895A8' : '#8C6242';
    const noteCoords = [
      [34, 128, -6],
      [58, 124, 5],
      [78, 134, -4],
      [38, 174, 6],
      [62, 178, -5],
      [80, 170, 4],
    ];
    const notesMarkup = notes
      .map((n, idx) => {
        const [nx, ny, rot] = noteCoords[idx];
        const col = STICKY_COLORS[n?.color] || STICKY_COLORS.butter;
        return `
          <g transform="translate(${nx}, ${ny}) rotate(${rot})">
            <rect x="-6.5" y="-6.5" width="13" height="13" rx="1.8" fill="${col}" stroke="${INK}" stroke-width="1.2"/>
            <circle cx="0" cy="-5" r="1.5" fill="#E86A7C"/>
            ${
              n?.done
                ? `<path d="M-3 1 L-0.8 3.2 L3.5 -1.5" fill="none" stroke="#3F8E44" stroke-width="1.5" stroke-linecap="round"/>`
                : `<line x1="-3.8" y1="0" x2="3.8" y2="0" stroke="${INK}" stroke-width="1" opacity="0.55"/>
                   <line x1="-3.8" y1="3" x2="2" y2="3" stroke="${INK}" stroke-width="1" opacity="0.55"/>`
            }
          </g>
        `;
      })
      .join('');

    return `
      <ellipse cx="64" cy="254" rx="46" ry="8" fill="${SHADOW}"/>
      <!--Pastel SMEG Retro Fridge (x=20..108, y=96..256)-->
      <rect x="24" y="98" width="80" height="154" rx="14" fill="${bodyFill}" stroke="${INK}" stroke-width="2.5"/>
      ${
        t === 2
          ? `<!--French-door vertical split-->
             <line x1="64" y1="100" x2="64" y2="196" stroke="${INK}" stroke-width="2"/>
             <line x1="26" y1="196" x2="102" y2="196" stroke="${INK}" stroke-width="2.1"/>`
          : `<line x1="26" y1="156" x2="102" y2="156" stroke="${INK}" stroke-width="2.1"/>`
      }
      ${
        t === 3
          ? `<!--Illuminated glass pantry showcase panel-->
             <rect x="66" y="108" width="30" height="42" rx="4" fill="#FFF8DC" stroke="${INK}" stroke-width="1.6"/>
             <rect x="72" y="132" width="7" height="15" rx="2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
             <rect x="83" y="134" width="7" height="13" rx="2" fill="#FFB2C4" stroke="${INK}" stroke-width="1.1"/>`
          : ''
      }
      <!--Chrome/Brass handles & retro crest-->
      <rect x="88" y="122" width="5" height="22" rx="2.5" fill="${trimFill}" stroke="${INK}" stroke-width="1.4"/>
      <rect x="88" y="168" width="5" height="28" rx="2.5" fill="${trimFill}" stroke="${INK}" stroke-width="1.4"/>
      <rect x="48" y="108" width="24" height="5" rx="2.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.2"/>
      ${
        t >= 1
          ? `<!--Woven berry basket & trailing pothos atop fridge-->
             <rect x="38" y="86" width="26" height="12" rx="3" fill="#DFAA74" stroke="${INK}" stroke-width="1.7"/>
             <circle cx="78" cy="91" r="7" fill="#72C86E" stroke="${INK}" stroke-width="1.5"/>`
          : ''
      }
      <!--Live Couple Sticky-Note Magnet Board-->
      ${notesMarkup}
    `;
  }

  if (spotId === 'kitchen_range') {
    const hoodFill = t === 0 ? '#FFF6E6' : t === 1 ? '#E8B85C' : t === 2 ? '#D98254' : '#C97248';
    const stoveFill = t === 0 ? '#FFF8EC' : t === 1 ? '#3D4856' : t === 2 ? '#F6E8D8' : '#2F3640';

    return `
      <ellipse cx="202" cy="254" rx="82" ry="8" fill="${SHADOW}"/>
      <!--Tiled Backsplash (x=122..282, y=104..192)-->
      <rect x="124" y="106" width="156" height="88" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
      <path d="M126 128 L278 128 M126 150 L278 150 M126 172 L278 172 M156 108 L156 192 M188 108 L188 192 M220 108 L220 192 M252 108 L252 192" stroke="#E5D5C0" stroke-width="1.2"/>
      <!--Range Hood (x=140..264, y=64..116)-->
      <path d="M174 64 L230 64 L256 108 L148 108 Z" fill="${hoodFill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="144" y="106" width="116" height="10" rx="3" fill="${hoodFill}" stroke="${INK}" stroke-width="2.1"/>
      ${
        t >= 2
          ? `<!--Hanging copper pans rail-->
             <line x1="142" y1="134" x2="262" y2="134" stroke="${INK}" stroke-width="2"/>
             <circle cx="160" cy="148" r="8" fill="#E08858" stroke="${INK}" stroke-width="1.5"/>
             <line x1="160" y1="134" x2="160" y2="140" stroke="${INK}" stroke-width="1.6"/>`
          : ''
      }
      <!--Lower Counter Wings & Stove Range Body (x=122..282, y=192..252)-->
      <rect x="122" y="192" width="160" height="58" rx="5" fill="${stoveFill}" stroke="${INK}" stroke-width="2.4"/>
      <rect x="120" y="187" width="164" height="9" rx="3.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.2"/>
      <!--Control knobs-->
      ${[146, 164, 182, 222, 240, 258]
        .map((kx) => `<circle cx="${kx}" cy="204" r="3.2" fill="#E8B85C" stroke="${INK}" stroke-width="1.3"/>`)
        .join('')}
      <!--Warm Glowing Pastry Oven Window(s)-->
      <rect x="148" y="214" width="${t === 3 ? '48' : '108'}" height="28" rx="4" fill="#4A3228" stroke="${INK}" stroke-width="1.9"/>
      <rect x="154" y="219" width="${t === 3 ? '36' : '96'}" height="18" rx="2.5" fill="#FFE084" fill-opacity="0.72"/>
      ${
        t === 3
          ? `<rect x="206" y="214" width="50" height="28" rx="4" fill="#4A3228" stroke="${INK}" stroke-width="1.9"/>
             <rect x="212" y="219" width="38" height="18" rx="2.5" fill="#FFE084" fill-opacity="0.72"/>`
          : ''
      }
      <!--Left Burner Sizzling Pancake Griddle (154, 184)-->
      <ellipse cx="154" cy="186" rx="13" ry="4.5" fill="#463E42" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="154" cy="185" rx="7.5" ry="2.8" fill="#F2B862" stroke="${INK}" stroke-width="1.1"/>
      <!--Center Simmering Copper Dutch-Oven Pot + GPU Steam-->
      <g transform="translate(202, 183)">
        <rect x="-13" y="-12" width="26" height="14" rx="4" fill="#E38258" stroke="${INK}" stroke-width="1.8"/>
        <path d="M-16 -8 L-13 -8 M13 -8 L16 -8" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="0" cy="-12" rx="13" ry="3.5" fill="#F4A278" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="0" cy="-15" r="2.2" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
        <g transform="translate(-3, -19)">
          <g class="hcr-steam-drift">
            <path d="M0 4 C-3 -1 3 -5 0 -10" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </g>
        <g transform="translate(4, -18)">
          <g class="hcr-steam-drift-b">
            <path d="M0 4 C3 -1 -3 -5 0 -10" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </g>
      </g>
      <!--Right Counter Retro Pastel 2-Slice Toaster (244, 183) & Wooden Cookbook Stand (268, 184)-->
      <g transform="translate(242, 184)">
        <path d="M-7 -12 C-7 -15 -1 -15 -1 -12 L5 -12 C5 -15 7 -15 7 -12" fill="#EEB066" stroke="${INK}" stroke-width="1.2"/>
        <rect x="-10" y="-10" width="20" height="12" rx="4.5" fill="#FFB4C6" stroke="${INK}" stroke-width="1.7"/>
        <line x1="-6" y1="-4" x2="2" y2="-4" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round"/>
      </g>
      <g transform="translate(268, 184)">
        <polygon points="-10,2 -7,-13 9,-13 11,2" fill="#D59A62" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="-7" y="-11" width="14" height="10" rx="1.2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
        <line x1="0" y1="-11" x2="0" y2="-1" stroke="#E5C8A8" stroke-width="1.1"/>
      </g>
    `;
  }

  if (spotId === 'kitchen_island') {
    const baseFill = t === 0 ? '#FFF5E4' : t === 1 ? '#C6DFBE' : t === 2 ? '#9E6B48' : '#E8B882';
    const topFill = t === 0 ? '#DFAA74' : t === 1 ? '#FFFDF9' : t === 2 ? '#E3A466' : '#FFFDF9';
    const stoolFill = t === 0 ? '#D99E66' : t === 1 ? '#FFB6C8' : t === 2 ? '#8EC5B8' : '#FFE285';

    return `
      <ellipse cx="156" cy="356" rx="84" ry="12" fill="${SHADOW}"/>
      ${
        t >= 2
          ? `<!--Overhead suspended brass pot & herb rack-->
             <line x1="112" y1="246" x2="200" y2="246" stroke="#C99648" stroke-width="3.5" stroke-linecap="round"/>
             <line x1="112" y1="246" x2="200" y2="246" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
             <circle cx="134" cy="256" r="6.5" fill="#E08658" stroke="${INK}" stroke-width="1.4"/>
             <circle cx="178" cy="256" r="6.5" fill="#E08658" stroke="${INK}" stroke-width="1.4"/>`
          : ''
      }
      <!--Butcher-Block / Marble Center Island Base (x=78..234, y=296..358)-->
      <rect x="82" y="308" width="148" height="44" rx="6" fill="${baseFill}" stroke="${INK}" stroke-width="2.4"/>
      <rect x="90" y="315" width="62" height="30" rx="3.5" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.55"/>
      <rect x="160" y="315" width="62" height="30" rx="3.5" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.55"/>
      <rect x="78" y="298" width="156" height="14" rx="5" fill="${topFill}" stroke="${INK}" stroke-width="2.5"/>
      ${t === 1 || t === 3 ? `<path d="M96 303 Q118 308 138 302 M176 304 Q196 309 214 303" fill="none" stroke="#D8CFC4" stroke-width="1.4"/>` : ''}
      <!--Twin Island Barstools aligned to seat_kitchen_island slots (122, 336) & (190, 336)-->
      <g transform="translate(122, 344)">
        <ellipse cx="0" cy="15" rx="14" ry="4" fill="${SHADOW}"/>
        <path d="M-8 3 L-11 15 M8 3 L11 15 M-9 10 L9 10" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        <ellipse cx="0" cy="0" rx="14" ry="5.5" fill="${stoolFill}" stroke="${INK}" stroke-width="2"/>
      </g>
      <g transform="translate(190, 344)">
        <ellipse cx="0" cy="15" rx="14" ry="4" fill="${SHADOW}"/>
        <path d="M-8 3 L-11 15 M8 3 L11 15 M-9 10 L9 10" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        <ellipse cx="0" cy="0" rx="14" ry="5.5" fill="${stoolFill}" stroke="${INK}" stroke-width="2"/>
      </g>
    `;
  }

  return '';
}

function renderKitchenRoomBody({ state, lighting, uid, roomStyle, avatarStageMarkup, petStageMarkup, chalkAnchorsMarkup, spotGroup }) {
  const mode = normLighting(lighting);
  const { wallId, floorId, skyId } = roomStyle;
  const tiers = {
    kitchen_fridge: getActiveTier(state, 'kitchen_fridge'),
    kitchen_range: getActiveTier(state, 'kitchen_range'),
    kitchen_island: getActiveTier(state, 'kitchen_island'),
  };
  const showInteractive = state?.ui?.activeDrawer !== 'decor';
  const bouquetFlowerId = state?.house?.garden?.bouquets?.kitchen || '';
  const counterDish = state?.house?.kitchen?.counterDish || null;
  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);

  const staticShell = getCachedRoomShell(`kitchen|${uid}|${wallId}|${floorId}|${skyId}|${mode}`, () => {
    const winClipId = `${uid}-kit-win`;
    return `
      <defs>
        <clipPath id="${winClipId}">
          <rect x="296" y="62" width="78" height="106" rx="6"/>
        </clipPath>
      </defs>
      ${renderWallSurface(wallId, { x: LOCAL_BLEED.x, y: LOCAL_BLEED.topY, w: LOCAL_BLEED.w, h: LOCAL_BLEED.horizonY - LOCAL_BLEED.topY })}
      ${renderOverscanFloorSurface(floorId)}
      <!--Ceiling timber, upper kitchen pendants & subway-tile lower wall-->
      <g pointer-events="none">
        <line x1="156" y1="-180" x2="156" y2="-36" stroke="${INK}" stroke-width="1.6"/>
        <path d="M138 -24 C138 -38 174 -38 174 -24 Z" fill="#FFE699" stroke="${INK}" stroke-width="1.9"/>
        <rect x="${LOCAL_BLEED.x}" y="-6" width="${LOCAL_BLEED.w}" height="15" fill="#D59A62" stroke="${INK}" stroke-width="2"/>
        <rect x="${LOCAL_BLEED.x}" y="176" width="${LOCAL_BLEED.w}" height="54" fill="#FFFDF8" stroke="${INK}" stroke-width="1.8"/>
        <rect x="${LOCAL_BLEED.x}" y="171" width="${LOCAL_BLEED.w}" height="7" fill="#E6B47C" stroke="${INK}" stroke-width="1.8"/>
        <rect x="${LOCAL_BLEED.x}" y="228" width="${LOCAL_BLEED.w}" height="10" fill="#C98F58" stroke="${INK}" stroke-width="2"/>
        <rect x="${LOCAL_BLEED.x}" y="238" width="${LOCAL_BLEED.w}" height="18" fill="${SHADOW}"/>
      </g>
      <!--Wide-screen Kitchen Side Wings-->
      <g class="kitchen-side-wings" pointer-events="none">
        <g transform="translate(-116, 108)">
          <ellipse cx="38" cy="150" rx="44" ry="7" fill="${SHADOW}"/>
          <rect x="0" y="0" width="76" height="146" rx="6" fill="#E8B67E" stroke="${INK}" stroke-width="2.1"/>
          <rect x="8" y="12" width="60" height="34" rx="3" fill="#8C5E3E" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="24" cy="34" r="9" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
          <circle cx="48" cy="34" r="9" fill="#FFB8C8" stroke="${INK}" stroke-width="1.4"/>
          <rect x="8" y="56" width="60" height="34" rx="3" fill="#8C5E3E" stroke="${INK}" stroke-width="1.5"/>
          <rect x="16" y="68" width="12" height="18" rx="3" fill="#FFE285" stroke="${INK}" stroke-width="1.3"/>
          <rect x="34" y="68" width="12" height="18" rx="3" fill="#9AE088" stroke="${INK}" stroke-width="1.3"/>
        </g>
        <g transform="translate(432, 96)">
          <rect x="0" y="0" width="58" height="72" rx="5" fill="#46524A" stroke="#D59A62" stroke-width="4"/>
          <rect x="0" y="0" width="58" height="72" rx="5" fill="none" stroke="${INK}" stroke-width="1.8"/>
          <line x1="12" y1="20" x2="44" y2="20" stroke="#FFF9EE" stroke-width="2" stroke-linecap="round"/>
          <line x1="12" y1="34" x2="38" y2="34" stroke="#FFE285" stroke-width="2" stroke-linecap="round"/>
        </g>
      </g>
      <!--Sunlit Herb Windowsill (x=292..378, y=58..174) & Right Tea Counter-->
      <g class="kitchen-herb-window">
        <g clip-path="url(#${winClipId})">
          ${renderSkyViewScene(skyId, mode, { x: 296, y: 62, w: 78, h: 106 })}
        </g>
        <rect x="294" y="60" width="82" height="110" rx="7" fill="none" stroke="#DFAA74" stroke-width="6"/>
        <rect x="291" y="57" width="88" height="116" rx="8" fill="none" stroke="${INK}" stroke-width="2.3"/>
        <line x1="335" y1="62" x2="335" y2="168" stroke="${INK}" stroke-width="1.9"/>
        <!--Gingham valance-->
        <path d="M290 56 L380 56 L382 74 Q366 80 350 74 Q335 80 320 74 Q305 80 288 74 Z" fill="#FFE89E" stroke="${INK}" stroke-width="2"/>
        <rect x="288" y="168" width="94" height="8" rx="3.5" fill="#D59A62" stroke="${INK}" stroke-width="2.1"/>
        <!--Three terracotta herb pots on sunny sill (basil, rosemary, mint)-->
        ${[310, 335, 360]
          .map(
            (hx, i) => `
            <path d="M${hx - 6} 168 L${hx - 8} 156 L${hx + 8} 156 L${hx + 6} 168 Z" fill="#E68A62" stroke="${INK}" stroke-width="1.6"/>
            <circle cx="${hx}" cy="151" r="${i === 1 ? '6.5' : '5.8'}" fill="${i % 2 === 0 ? '#68C466' : '#86DB7A'}" stroke="${INK}" stroke-width="1.4"/>`
          )
          .join('')}
        <!--Right Tea Prep Counter under herb window (x=286..382, y=188..250)-->
        <!--Hanging Copper Pan Rack & Herb Jars for rich kitchen depth-->
        <g pointer-events="none">
          <line x1="202" y1="68" x2="278" y2="68" stroke="#8C5B3E" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="216" cy="79" r="7.5" fill="#E39A6C" stroke="${INK}" stroke-width="1.6"/>
          <line x1="216" y1="68" x2="216" y2="72" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="240" cy="83" r="9" fill="#D58454" stroke="${INK}" stroke-width="1.7"/>
          <line x1="240" y1="68" x2="240" y2="74" stroke="${INK}" stroke-width="1.5"/>
          <rect x="258" y="72" width="11" height="15" rx="3" fill="#B6E6CE" stroke="${INK}" stroke-width="1.5"/>
          <line x1="263.5" y1="68" x2="263.5" y2="72" stroke="${INK}" stroke-width="1.4"/>
        </g>
        <rect x="288" y="192" width="92" height="58" rx="5" fill="#FFF6E6" stroke="${INK}" stroke-width="2.3"/>
        <rect x="286" y="187" width="96" height="8" rx="3.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.1"/>
        <!--Matcha Kettle on right counter (334, 184)-->
        <g transform="translate(334, 184)">
          <path d="M-8 0 L-6 -12 L6 -12 L8 0 Z" fill="#8CC884" stroke="${INK}" stroke-width="1.7"/>
          <path d="M8 -5 C14 -6 14 -13 17 -14" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M-8 -10 C-13 -10 -13 -3 -8 -3" fill="none" stroke="${INK}" stroke-width="1.7"/>
          <circle cx="0" cy="-14" r="2" fill="#DFAA74" stroke="${INK}" stroke-width="1.2"/>
        </g>
      </g>
    `;
  });

  return `
    ${staticShell}

    <!--Back-wall upgradeable spots & couple props-->
    ${spotGroup('kitchen_fridge', renderKitchenSpotArt('kitchen_fridge', tiers.kitchen_fridge, mode, uid, state))}
    ${spotGroup('kitchen_range', renderKitchenSpotArt('kitchen_range', tiers.kitchen_range, mode, uid, state))}
    ${renderWallCalendarProp(state, 46, 52, { scale: 0.88 })}
    ${renderQuestionJarProp(state, 94, 54, { shelf: true, scale: 0.88 })}

    ${
      showInteractive
        ? `<g class="room-interactive-zones">
             <rect x="20" y="96" width="88" height="160" rx="12" fill="transparent" data-action="open-fridge" role="button" tabindex="0" aria-label="Open Couple Fridge Sticky-Note Board" style="cursor:pointer"/>
             <rect x="136" y="64" width="132" height="104" rx="10" fill="transparent" data-action="open-cooking" role="button" tabindex="0" aria-label="Open Stove and Couple Cookbook" style="cursor:pointer"/>
             <rect x="256" y="168" width="28" height="26" rx="6" fill="transparent" data-action="open-cooking" role="button" tabindex="0" aria-label="Read Wooden Cookbook Stand" style="cursor:pointer"/>
             <g data-action="furniture-game" data-game-id="pancake" data-game="pancake" data-prop-id="kitchen_griddle" role="button" tabindex="0" aria-label="Stove Griddle: Play Pancake Stack" style="cursor:pointer">
               <rect x="134" y="170" width="38" height="28" rx="6" fill="transparent"/>
               ${renderGameSparkleBadge(142, 174, '#FFE27A')}
             </g>
             <g data-action="furniture-game" data-game-id="blockBake" data-game="blockBake" data-prop-id="kitchen_oven" role="button" tabindex="0" aria-label="Pastry Oven: Play Block Bake" style="cursor:pointer">
               <rect x="176" y="210" width="52" height="36" rx="6" fill="transparent"/>
               ${renderGameSparkleBadge(202, 212, '#FFB896')}
             </g>
             <g data-action="furniture-game" data-game-id="kayaToast" data-game="kayaToast" data-prop-id="kitchen_toaster" role="button" tabindex="0" aria-label="Retro Toaster: Play Kaya Toast Flip" style="cursor:pointer">
               <rect x="226" y="168" width="30" height="28" rx="6" fill="transparent"/>
               ${renderGameSparkleBadge(248, 170, '#F8B4BA')}
             </g>
             <g data-action="furniture-game" data-game-id="matchaPour" data-game="matchaPour" data-prop-id="kitchen_kettle" role="button" tabindex="0" aria-label="Matcha Kettle: Play Matcha Pour" style="cursor:pointer">
               <rect x="312" y="164" width="44" height="32" rx="8" fill="transparent"/>
               ${renderGameSparkleBadge(348, 168, '#C9E3B6')}
             </g>
           </g>`
        : ''
    }

    ${petStageShell}

    <!--Foreground furniture stage strictly BEFORE #room-depth-stage-->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${
        showInteractive
          ? `<!--Pastel Stand Mixer on left counter edge (kitchen_mixer -> candySwap)-->
             <g class="room-game-prop kitchen-mixer-prop" transform="translate(298, 182)" data-action="furniture-game" data-game-id="candySwap" data-prop-id="kitchen_mixer" role="button" tabindex="0" aria-label="Stand Mixer: Whip Sweet Candy Swap" style="cursor:pointer">
               <rect x="-14" y="-16" width="28" height="22" rx="4" fill="transparent"/>
               <rect x="-9" y="0" width="18" height="5" rx="2" fill="#FAD2DC" stroke="${INK}" stroke-width="1.4"/>
               <path d="M-6 0 L-6 -10 Q0 -14 8 -10 L8 -5" fill="none" stroke="#F49CB0" stroke-width="4" stroke-linecap="round"/>
               <rect x="2" y="-5" width="7" height="5" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
             </g>
             <!--Tropical Fruit Crate lower-left (kitchen_durian -> durian)-->
             <g class="room-game-prop kitchen-durian-prop" transform="translate(46, 392)" data-action="furniture-game" data-game-id="durian" data-prop-id="kitchen_durian" role="button" tabindex="0" aria-label="Fruit Crate: Play Tropical Durian Drop" style="cursor:pointer">
               <ellipse cx="0" cy="11" rx="20" ry="5" fill="${SHADOW}"/>
               <rect x="-17" y="-5" width="34" height="16" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
               <circle cx="-6" cy="-6" r="5" fill="#E87A88" stroke="${INK}" stroke-width="1.3"/>
               <circle cx="6" cy="-7" r="5.5" fill="#BCC855" stroke="${INK}" stroke-width="1.3"/>
               ${renderGameSparkleBadge(13, -12, '#FFE27A')}
             </g>`
          : ''
      }
      ${embedHouseGiftParcel(state?.counterGift, 286, 316, 0.38)}
      <!--Lower foreground kitchen woven runner mat-->
      <g class="kitchen-lower-fg" pointer-events="none">
        <rect x="116" y="440" width="168" height="22" rx="11" fill="#FFF3DC" stroke="${INK}" stroke-width="2"/>
        <line x1="130" y1="451" x2="270" y2="451" stroke="#E68A62" stroke-width="2" stroke-dasharray="6 4"/>
      </g>
    </g>

    ${chalkAnchorsMarkup}

    <!--Y-SORTED DEPTH STAGE: Avatars smoothly pass behind & in front of island and breakfast table!-->
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 344,
        markup: `<g class="depth-furniture-prop" data-depth-y="344">
          ${spotGroup('kitchen_island', renderKitchenSpotArt('kitchen_island', tiers.kitchen_island, mode, uid, state))}
          ${showInteractive ? `<rect x="102" y="328" width="108" height="34" rx="12" fill="transparent" data-action="sit-seat" data-seat-id="seat_kitchen_island" role="button" tabindex="0" aria-label="Sit at Kitchen Island Barstools" style="cursor:pointer"/>` : ''}
          <g class="room-game-prop kitchen-bento-prop" transform="translate(98, 304)" ${showInteractive ? 'data-action="furniture-game" data-game-id="bentoPack" data-game="bentoPack" data-prop-id="kitchen_bento" role="button" tabindex="0" aria-label="Bento Prep Box: Play Bento Pack" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-18" y="-14" width="36" height="24" fill="transparent"/>
            <rect x="-12" y="-6" width="24" height="12" rx="3" fill="#FF92A8" stroke="${INK}" stroke-width="1.6"/>
            <rect x="-3" y="-6" width="6" height="12" fill="#FFF7E6" stroke="${INK}" stroke-width="1.2"/>
            ${showInteractive ? renderGameSparkleBadge(-12, -10, '#FFE27A') : ''}
          </g>
          ${renderKitchenPlatedDishSvg(counterDish, showInteractive)}
          ${renderLivingBouquetSvg(bouquetFlowerId, 214, 304, { roomId: 'kitchen', interactive: showInteractive })}
        </g>`,
      },
      {
        depthY: 372,
        markup: `<g class="depth-furniture-prop kitchen-breakfast-table" data-depth-y="372">
          <ellipse cx="322" cy="384" rx="52" ry="10" fill="${SHADOW}"/>
          <g transform="translate(286, 360)">
            <path d="M-12 0 L-12 -22 C-12 -28 6 -28 6 -22 L6 0" fill="none" stroke="#C98E58" stroke-width="3.6"/>
            <path d="M-12 0 L-12 -22 C-12 -28 6 -28 6 -22 L6 0" fill="none" stroke="${INK}" stroke-width="1.6"/>
            <ellipse cx="-2" cy="2" rx="13" ry="5.5" fill="#FFF6E6" stroke="${INK}" stroke-width="1.9"/>
            <path d="M-10 6 L-12 20 M6 6 L8 20" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
          </g>
          <g transform="translate(352, 360)">
            <path d="M-6 0 L-6 -22 C-6 -28 12 -28 12 -22 L12 0" fill="none" stroke="#C98E58" stroke-width="3.6"/>
            <path d="M-6 0 L-6 -22 C-6 -28 12 -28 12 -22 L12 0" fill="none" stroke="${INK}" stroke-width="1.6"/>
            <ellipse cx="2" cy="2" rx="13" ry="5.5" fill="#FFF6E6" stroke="${INK}" stroke-width="1.9"/>
            <path d="M-6 6 L-8 20 M10 6 L12 20" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
          </g>
          <path d="M322 350 L322 382 M308 382 L336 382" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
          <ellipse cx="322" cy="346" rx="34" ry="13" fill="#FFF9EE" stroke="${INK}" stroke-width="2.3"/>
          <path d="M294 346 Q322 354 350 346" fill="none" stroke="#FF9EB2" stroke-width="2" stroke-dasharray="4 3"/>
          ${showInteractive ? `<rect x="272" y="352" width="100" height="36" rx="12" fill="transparent" data-action="sit-seat" data-seat-id="seat_kitchen_table" role="button" tabindex="0" aria-label="Sit at Breakfast Table" style="cursor:pointer"/>` : ''}
          <g class="room-game-prop kitchen-boba-prop" transform="translate(322, 340)" ${showInteractive ? 'data-action="furniture-game" data-game-id="bobaPop" data-game="bobaPop" data-prop-id="kitchen_boba" role="button" tabindex="0" aria-label="Boba Tea Tray: Play Boba Pearl Pop" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-18" y="-18" width="36" height="28" fill="transparent"/>
            <path d="M-8 -8 L-6 3 L0 3 L2 -8 Z" fill="#F2C89B" stroke="${INK}" stroke-width="1.4"/>
            <line x1="-3" y1="-13" x2="-3" y2="-7" stroke="#E87A88" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M3 -7 L5 4 L11 4 L13 -7 Z" fill="#F6B8C8" stroke="${INK}" stroke-width="1.4"/>
            <line x1="8" y1="-12" x2="8" y2="-6" stroke="#7AC46A" stroke-width="1.8" stroke-linecap="round"/>
            ${showInteractive ? renderGameSparkleBadge(14, -10, '#F2B8D8') : ''}
          </g>
          <g class="room-game-prop kitchen-fruit-prop" transform="translate(302, 345)" ${showInteractive ? 'data-action="furniture-game" data-game-id="citrusSlice" data-prop-id="kitchen_fruit" role="button" tabindex="0" aria-label="Citrus Fruit Bowl: Play Citrus Slice" style="cursor:pointer"' : 'pointer-events="none"'}>
            <circle cx="-2" cy="-2" r="3.6" fill="#FFA448" stroke="${INK}" stroke-width="1.1"/>
            <circle cx="3" cy="-2" r="3.2" fill="#FFE066" stroke="${INK}" stroke-width="1.1"/>
          </g>
        </g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

// ============================================================================
// 4. ROOM C: DUAL-DESK COUPLE STUDIO OFFICE (office) - ALL 39 DESK ITEMS LIVE
// ============================================================================

const DESK_FINISHES = {
  oak: { top: '#E3AA72', front: '#C98E56', leg: '#B57B46' },
  cream: { top: '#FFFDF7', front: '#EFE4D2', leg: '#D9AE7E' },
  walnut: { top: '#8C5B3E', front: '#6E452E', leg: '#543322' },
  blush: { top: '#FAD4DC', front: '#EAACB8', leg: '#D99E74' },
  sage: { top: '#CBE2C0', front: '#A6C49A', leg: '#C9925E' },
};

const MAT_STYLES = {
  linen: { fill: '#F3E8D6', border: '#C9B396', accent: 'none' },
  matcha_grid: { fill: '#BFE0B4', border: '#7AA86E', accent: 'grid' },
  starry: { fill: '#353E66', border: '#FFE285', accent: 'stars' },
  peach_check: { fill: '#FFD5BC', border: '#E89672', accent: 'check' },
  sakura: { fill: '#FFD6E4', border: '#E88CA6', accent: 'petal' },
};

const KEYBOARD_STYLES = {
  cream_mech: { body: '#FFF9EE', keys: '#E5C69E', mouse: '#FFF9EE', glow: '' },
  mint_keys: { body: '#CBEED8', keys: '#68B884', mouse: '#CBEED8', glow: '' },
  berry_keys: { body: '#FAD0DC', keys: '#E86E88', mouse: '#FAD0DC', glow: '' },
  midnight_glow: { body: '#363A48', keys: '#7AD8F8', mouse: '#464C5E', glow: '#A688FA' },
};

function renderCustomDeskPegboard(wallItem, cx, cy) {
  const item = wallItem || 'headphones_polaroids';
  let inner = '';
  if (item === 'notes_calendar') {
    inner = `
      <rect x="-40" y="-18" width="14" height="14" rx="2" fill="#FFE680" stroke="${INK}" stroke-width="1.2"/>
      <rect x="-23" y="-18" width="14" height="14" rx="2" fill="#FFB6C8" stroke="${INK}" stroke-width="1.2"/>
      <rect x="-40" y="-1" width="14" height="14" rx="2" fill="#BCE8C2" stroke="${INK}" stroke-width="1.2"/>
      <rect x="10" y="-18" width="28" height="30" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
      <rect x="10" y="-18" width="28" height="8" rx="2" fill="#E87A88" stroke="${INK}" stroke-width="1.2"/>
      <line x1="15" y1="-3" x2="33" y2="-3" stroke="#C8B8A6" stroke-width="1.4"/>
      <line x1="15" y1="4" x2="29" y2="4" stroke="#C8B8A6" stroke-width="1.4"/>
    `;
  } else if (item === 'mini_vinyls') {
    inner = `
      <rect x="-42" y="-16" width="22" height="22" rx="2.5" fill="#FF9EB2" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="-31" cy="-5" r="6" fill="#2E2A32"/>
      <rect x="-14" y="-18" width="22" height="22" rx="2.5" fill="#9BD6F4" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="-3" cy="-7" r="6" fill="#2E2A32"/>
      <rect x="14" y="-15" width="22" height="22" rx="2.5" fill="#FFE285" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="25" cy="-4" r="6" fill="#2E2A32"/>
    `;
  } else if (item === 'fairy_postcards') {
    inner = `
      <path d="M-44 -14 Q0 0 44 -14" fill="none" stroke="${INK}" stroke-width="1.3"/>
      ${[-32, -16, 0, 16, 32].map((bx) => `<circle cx="${bx}" cy="${bx === 0 ? -7 : -10}" r="2.6" fill="#FFE47A" stroke="${INK}" stroke-width="1"/>`).join('')}
      <rect x="-34" y="-2" width="18" height="14" rx="2" transform="rotate(-6 -25 5)" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <rect x="-6" y="0" width="18" height="14" rx="2" transform="rotate(5 3 7)" fill="#FAD4DC" stroke="${INK}" stroke-width="1.2"/>
      <rect x="20" y="-2" width="18" height="14" rx="2" transform="rotate(-4 29 5)" fill="#CBEAC2" stroke="${INK}" stroke-width="1.2"/>
    `;
  } else {
    // headphones_polaroids
    inner = `
      <path d="M-36 0 A10 10 0 0 1 -16 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="-36" cy="3" rx="3.2" ry="5" fill="#FF9EB2" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="-16" cy="3" rx="3.2" ry="5" fill="#FF9EB2" stroke="${INK}" stroke-width="1.3"/>
      <rect x="-2" y="-16" width="18" height="21" rx="2" transform="rotate(-5 7 -5)" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
      <rect x="1" y="-13" width="12" height="11" fill="#BCE4FA"/>
      <rect x="21" y="-15" width="18" height="21" rx="2" transform="rotate(6 30 -4)" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
      <rect x="24" y="-12" width="12" height="11" fill="#FAD2DC"/>
    `;
  }

  return `
    <g class="office-desk-pegboard" transform="translate(${f1(cx)}, ${f1(cy)})">
      <rect x="-50" y="-28" width="100" height="54" rx="6" fill="#F8EFE2" stroke="${INK}" stroke-width="2"/>
      <circle cx="-42" cy="-20" r="1.3" fill="#C4AE94"/>
      <circle cx="42" cy="-20" r="1.3" fill="#C4AE94"/>
      <circle cx="-42" cy="18" r="1.3" fill="#C4AE94"/>
      <circle cx="42" cy="18" r="1.3" fill="#C4AE94"/>
      ${inner}
    </g>
  `;
}

function renderCustomDeskTech(techId) {
  if (techId === 'dual_monitors') {
    return `
      <rect x="-6" y="-8" width="12" height="8" fill="#D5C8B8" stroke="${INK}" stroke-width="1.4"/>
      <rect x="-34" y="-30" width="32" height="22" rx="3" transform="rotate(3 -18 -19)" fill="#FFF9EE" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-31" y="-27" width="26" height="16" rx="1.5" transform="rotate(3 -18 -19)" fill="#3F4D72"/>
      <rect x="0" y="-30" width="34" height="22" rx="3" transform="rotate(-3 17 -19)" fill="#FFF9EE" stroke="${INK}" stroke-width="1.8"/>
      <rect x="3" y="-27" width="28" height="16" rx="1.5" transform="rotate(-3 17 -19)" fill="#5874A8"/>
      <line x1="-26" y1="-21" x2="-12" y2="-21" stroke="#9AE088" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="8" y1="-19" x2="24" y2="-19" stroke="#FFE285" stroke-width="1.8" stroke-linecap="round"/>
    `;
  }
  if (techId === 'cozy_laptop') {
    return `
      <rect x="-18" y="-4" width="36" height="4" rx="1.5" fill="#D9A16C" stroke="${INK}" stroke-width="1.4"/>
      <polygon points="-15,-4 15,-4 18,-23 -12,-23" fill="#FAD4DC" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="-12,-6 13,-6 15,-20 -10,-20" fill="#465884"/>
      <circle cx="2" cy="-13" r="3.2" fill="#FFE488"/>
    `;
  }
  if (techId === 'retro_mac') {
    return `
      <rect x="-15" y="-30" width="30" height="28" rx="4" fill="#F5EAD6" stroke="${INK}" stroke-width="1.9"/>
      <rect x="-11" y="-26" width="22" height="15" rx="2.5" fill="#5A8C78" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="-4" cy="-20" r="1.2" fill="#FFFDF7"/>
      <circle cx="4" cy="-20" r="1.2" fill="#FFFDF7"/>
      <path d="M-3 -16 Q0 -13 3 -16" fill="none" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round"/>
      <line x1="1" y1="-6" x2="9" y2="-6" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }
  if (techId === 'art_tablet') {
    return `
      <polygon points="-20,-2 20,-2 16,-22 -16,-22" fill="#3B3E4C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="-16,-4 16,-4 13,-19 -13,-19" fill="#FFF6EE"/>
      <circle cx="-4" cy="-11" r="4.5" fill="#FFB2C6"/>
      <circle cx="3" cy="-12" r="3.5" fill="#9BD8F6"/>
      <line x1="14" y1="-16" x2="23" y2="-4" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    `;
  }
  // pastel_monitor
  return `
    <rect x="-5" y="-8" width="10" height="8" rx="1.5" fill="#E6D8C8" stroke="${INK}" stroke-width="1.4"/>
    <ellipse cx="0" cy="0" rx="10" ry="2.6" fill="#FFF9EE" stroke="${INK}" stroke-width="1.3"/>
    <rect x="-22" y="-31" width="44" height="25" rx="4" fill="#FFF9EE" stroke="${INK}" stroke-width="1.9"/>
    <rect x="-19" y="-28" width="38" height="19" rx="2" fill="#4E6294"/>
    <circle cx="9" cy="-21" r="4" fill="#FFE488"/>
    <path d="M-19 -13 Q-6 -19 6 -14 Q14 -11 19 -15 L19 -9 L-19 -9 Z" fill="#88C8B8"/>
  `;
}

function renderCustomDeskLamp(lampId) {
  if (lampId === 'mushroom_glow') {
    return `
      <circle cx="0" cy="-12" r="16" fill="#FFE294" fill-opacity="0.35"/>
      <path d="M-5 0 L-3 -10 L3 -10 L5 0 Z" fill="#FAD2DC" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-12 -10 C-12 -21 12 -21 12 -10 Z" fill="#FF9EB4" stroke="${INK}" stroke-width="1.7"/>
    `;
  }
  if (lampId === 'lightbar') {
    return `
      <polygon points="-14,-24 14,-24 22,0 -22,0" fill="#FFE89E" fill-opacity="0.22"/>
      <line x1="0" y1="0" x2="0" y2="-24" stroke="#464A56" stroke-width="2.2"/>
      <rect x="-15" y="-26" width="30" height="3.5" rx="1.6" fill="#464A56" stroke="${INK}" stroke-width="1.3"/>
    `;
  }
  if (lampId === 'sunset_lamp') {
    return `
      <circle cx="0" cy="-18" r="18" fill="#FF9E7D" fill-opacity="0.38"/>
      <circle cx="0" cy="-18" r="11" fill="#FFE078" fill-opacity="0.45"/>
      <rect x="-5" y="-2" width="10" height="3" rx="1.2" fill="#463E42" stroke="${INK}" stroke-width="1.3"/>
      <line x1="0" y1="-2" x2="0" y2="-11" stroke="${INK}" stroke-width="2"/>
      <circle cx="0" cy="-15" r="5.5" fill="#FF8466" stroke="${INK}" stroke-width="1.5"/>
    `;
  }
  // brass_banker
  return `
    <circle cx="0" cy="-11" r="15" fill="#FFE494" fill-opacity="0.34"/>
    <ellipse cx="0" cy="0" rx="6.5" ry="2.2" fill="#D9A34E" stroke="${INK}" stroke-width="1.3"/>
    <path d="M0 0 L0 -14 L-3 -17" fill="none" stroke="#D9A34E" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M-10 -13 L6 -13 L3 -19 L-7 -19 Z" fill="#4FA866" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  `;
}

function renderCustomDeskDrink(drinkId) {
  if (drinkId === 'iced_coffee') {
    return `
      <path d="M-4.5 -10 L4.5 -10 L3.5 1 L-3.5 1 Z" fill="#E6C29C" stroke="${INK}" stroke-width="1.3"/>
      <line x1="1" y1="-15" x2="-1" y2="-9" stroke="#7AC46A" stroke-width="1.5" stroke-linecap="round"/>
    `;
  }
  if (drinkId === 'boba_cup') {
    return `
      <path d="M-5 -9 L5 -9 L3.8 1 L-3.8 1 Z" fill="#F2C8A0" stroke="${INK}" stroke-width="1.3"/>
      <path d="M-5 -9 C-5 -13 5 -13 5 -9 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-1.5" cy="-1" r="1" fill="${INK}"/>
      <circle cx="1.5" cy="-1" r="1" fill="${INK}"/>
      <line x1="0" y1="-15" x2="0" y2="-9" stroke="#FF8CA4" stroke-width="1.8" stroke-linecap="round"/>
    `;
  }
  if (drinkId === 'cat_teacup') {
    return `
      <ellipse cx="0" cy="1" rx="6.5" ry="2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-5 -7 L-4 -10 L-1.5 -7 L1.5 -7 L4 -10 L5 -7 L4 0 L-4 0 Z" fill="#FAD4DC" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    `;
  }
  if (drinkId === 'berry_smoothie') {
    return `
      <rect x="-4.5" y="-10" width="9" height="11" rx="2.5" fill="#FF9EB6" stroke="${INK}" stroke-width="1.3"/>
      <line x1="1.5" y1="-15" x2="0" y2="-10" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="-2" cy="-10" r="1.8" fill="#E85268"/>
    `;
  }
  // matcha_mug
  return `
    <rect x="-5" y="-8" width="9.5" height="9" rx="2.2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
    <path d="M4.5 -6 C7.5 -6 7.5 -2 4.5 -2" fill="none" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="-0.2" cy="-7.2" rx="3.5" ry="1.2" fill="#7AC46A"/>
    <g transform="translate(0, -11)">
      <g class="hcr-steam-drift">
        <path d="M0 2 C-2 -1 2 -3 0 -6" fill="none" stroke="${CREAM_HI}" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

function renderCustomDeskBuddy(buddyId) {
  if (buddyId === 'monstera') {
    return `
      <circle cx="0" cy="-3.5" r="4.5" fill="#DCEFF8" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="-3.5" cy="-10" rx="4" ry="2.6" transform="rotate(-24 -3.5 -10)" fill="#58B85C" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="3.5" cy="-11" rx="4" ry="2.6" transform="rotate(22 3.5 -11)" fill="#7AD676" stroke="${INK}" stroke-width="1.2"/>
    `;
  }
  if (buddyId === 'mini_plush') {
    return `
      <ellipse cx="-2.5" cy="-12" rx="1.8" ry="3.8" transform="rotate(-12 -2.5 -12)" fill="#FAD4DC" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="2.5" cy="-12" rx="1.8" ry="3.8" transform="rotate(12 2.5 -12)" fill="#FAD4DC" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="0" cy="-5.5" r="5.5" fill="#FFF6EC" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="-1.8" cy="-6" r="0.9" fill="${INK}"/>
      <circle cx="1.8" cy="-6" r="0.9" fill="${INK}"/>
    `;
  }
  if (buddyId === 'lucky_cat') {
    return `
      <path d="M-5 0 L-5 -8 L-3 -12 L0 -9 L3 -12 L5 -8 L5 0 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <line x1="-4.5" y1="-3" x2="4.5" y2="-3" stroke="#E85D6E" stroke-width="1.8"/>
      <circle cx="0" cy="-2" r="1.5" fill="#FFE066" stroke="${INK}" stroke-width="0.9"/>
    `;
  }
  if (buddyId === 'couple_frame') {
    return `
      <rect x="-6.5" y="-12" width="13" height="12" rx="2" transform="rotate(-4 0 -6)" fill="#DFAA74" stroke="${INK}" stroke-width="1.4"/>
      <rect x="-4.5" y="-10" width="9" height="8" rx="1" transform="rotate(-4 0 -6)" fill="#FFF6EE"/>
      <circle cx="0" cy="-6" r="2.3" fill="#FF8AA4"/>
    `;
  }
  // succulent
  return `
    <path d="M-5 -6 L5 -6 L4 0 L-4 0 Z" fill="#E68A62" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="-2.5" cy="-8" r="3" fill="#6AC46A" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="2.5" cy="-8" r="3" fill="#88DE7C" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="0" cy="-10" r="3.2" fill="#78D272" stroke="${INK}" stroke-width="1.2"/>
  `;
}

function renderOfficePersonalDesk(ownerRole, deskCfg, ownerName, showInteractive) {
  const isHer = ownerRole === 'her';
  const cx = isHer ? 290 : 110;
  const pegCx = isHer ? 307 : 93;
  const cfg = deskCfg || {};
  const finish = DESK_FINISHES[cfg.desk] || (isHer ? DESK_FINISHES.cream : DESK_FINISHES.oak);
  const mat = MAT_STYLES[cfg.mat] || (isHer ? MAT_STYLES.sakura : MAT_STYLES.linen);
  const kb = KEYBOARD_STYLES[cfg.keyboard] || (isHer ? KEYBOARD_STYLES.berry_keys : KEYBOARD_STYLES.cream_mech);
  const pillFill = isHer ? '#FFD2DF' : '#FFE89E';
  const safeName = escSvgText(ownerName || (isHer ? 'Partner' : 'Host'), 12);

  return `
    <g class="office-personal-desk office-desk-${ownerRole}">
      <!--1. Wall Pegboard Accent above Desk-->
      ${renderCustomDeskPegboard(cfg.wall || (isHer ? 'fairy_postcards' : 'headphones_polaroids'), pegCx, 118)}

      <!--2. Desk Frame & Surface (x=34..186 or x=214..366, y=198..252)-->
      <g transform="translate(${cx}, 214)">
        <ellipse cx="0" cy="40" rx="74" ry="7.5" fill="${SHADOW}"/>
        <!--Desk Legs & Side Drawer Unit-->
        <rect x="-70" y="6" width="8" height="34" rx="2.5" fill="${finish.leg}" stroke="${INK}" stroke-width="2"/>
        <rect x="40" y="6" width="30" height="32" rx="3" fill="${finish.front}" stroke="${INK}" stroke-width="2"/>
        <line x1="42" y1="17" x2="68" y2="17" stroke="${INK}" stroke-width="1.4"/>
        <line x1="42" y1="27" x2="68" y2="27" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="55" cy="12" r="1.5" fill="#FFE285"/>
        <circle cx="55" cy="22" r="1.5" fill="#FFE285"/>
        <!--Tabletop & Apron-->
        <rect x="-76" y="-8" width="152" height="16" rx="5" fill="${finish.top}" stroke="${INK}" stroke-width="2.3"/>
        <rect x="-72" y="6" width="114" height="7" rx="2" fill="${finish.front}" stroke="${INK}" stroke-width="1.7"/>

        <!--3. Desk Mat-->
        <rect x="-38" y="-5" width="76" height="11" rx="3" fill="${mat.fill}" stroke="${mat.border}" stroke-width="1.3"/>
        ${mat.accent === 'stars' ? `<circle cx="-26" cy="0" r="1" fill="#FFE285"/><circle cx="24" cy="-1" r="1.1" fill="#FFE285"/>` : ''}
        ${mat.accent === 'grid' ? `<line x1="-20" y1="-4" x2="-20" y2="5" stroke="#8CC280" stroke-width="0.9"/><line x1="20" y1="-4" x2="20" y2="5" stroke="#8CC280" stroke-width="0.9"/>` : ''}

        <!--4. Main Tech Setup-->
        <g transform="translate(0, -6)">
          ${renderCustomDeskTech(cfg.tech || (isHer ? 'cozy_laptop' : 'pastel_monitor'))}
        </g>

        <!--5. Keyboard & Mouse-->
        ${kb.glow ? `<rect x="-17" y="-2" width="28" height="6" rx="2" fill="${kb.glow}" fill-opacity="0.45"/>` : ''}
        <rect x="-16" y="-2.5" width="26" height="5" rx="1.6" fill="${kb.body}" stroke="${INK}" stroke-width="1.2"/>
        <line x1="-13" y1="0" x2="7" y2="0" stroke="${kb.keys}" stroke-width="1.8" stroke-dasharray="2.2 1.2"/>
        <ellipse cx="18" cy="0" rx="3.4" ry="2.2" fill="${kb.mouse}" stroke="${INK}" stroke-width="1.2"/>

        <!--6. Lamp (outer corner)-->
        <g transform="translate(${isHer ? 56 : -56}, -6)">
          ${renderCustomDeskLamp(cfg.lamp || (isHer ? 'mushroom_glow' : 'brass_banker'))}
        </g>

        <!--7. Drink (inner corner)-->
        <g transform="translate(${isHer ? -54 : 54}, -4)">
          ${renderCustomDeskDrink(cfg.drink || (isHer ? 'boba_cup' : 'matcha_mug'))}
        </g>

        <!--8. Desk Buddy-->
        <g transform="translate(${isHer ? 36 : -38}, -6)">
          ${renderCustomDeskBuddy(cfg.buddy || (isHer ? 'mini_plush' : 'succulent'))}
        </g>

        <!--Owner Nameplate Tag-->
        <g transform="translate(${isHer ? 55 : -44}, 15)">
          <rect x="-24" y="-6.5" width="48" height="13" rx="6.5" fill="${pillFill}" stroke="${INK}" stroke-width="1.5"/>
          <text x="0" y="2.8" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="7.2" font-weight="700" fill="${INK}">${safeName}</text>
        </g>
      </g>

      <!--Ergonomic Swivel Studio Chair at (110, 246) or (290, 246)-->
      <g class="office-desk-chair" transform="translate(${cx}, 248)">
        <ellipse cx="0" cy="15" rx="18" ry="4.5" fill="${SHADOW}"/>
        <path d="M0 4 L0 13 M-11 14 L11 14 M-7 13 L-11 16 M7 13 L11 16" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <ellipse cx="0" cy="3" rx="16" ry="5.5" fill="${isHer ? '#FAD0DC' : '#F5E4CA'}" stroke="${INK}" stroke-width="1.9"/>
        <rect x="-13" y="-14" width="26" height="16" rx="7" fill="${isHer ? '#FFB8CA' : '#E8C69B'}" stroke="${INK}" stroke-width="2"/>
      </g>

      ${
        showInteractive
          ? `<rect x="${cx - 76}" y="86" width="152" height="142" rx="10" fill="transparent" data-action="open-desk-designer" data-desk-owner="${ownerRole}" role="button" tabindex="0" aria-label="Customize ${safeName} Desk Setup" style="cursor:pointer"/>
             <rect x="${cx - 24}" y="232" width="48" height="36" rx="10" fill="transparent" data-action="sit-seat" data-seat-id="seat_office_desks" role="button" tabindex="0" aria-label="Sit at ${safeName} Studio Desk" style="cursor:pointer"/>`
          : ''
      }
    </g>
  `;
}

function renderOfficeSpotArt(spotId, tier = 0, lighting = 'day', uid = 'hcof', state = null) {
  const t = clampTier(tier);
  const mode = normLighting(lighting);
  const skyId = state?._previewSkyId || state?.roomStyle?.skyId || state?.roomStyles?.office?.skyId || 'sky_rainy';

  if (spotId === 'office_window') {
    const clipId = nextHouseUid(`${uid}-ofw`);
    const isArch = t >= 2;
    const clipShape = isArch
      ? '<path d="M160 170 L160 92 C160 66 178 56 200 56 C222 56 240 66 240 92 L240 170 Z"/>'
      : '<rect x="160" y="58" width="80" height="112" rx="5"/>';
    const frameStroke = t === 0 ? '#DFAA74' : t === 1 ? '#C98E58' : t === 2 ? '#C99B52' : '#8C5E3E';

    return `
      <defs><clipPath id="${clipId}">${clipShape}</clipPath></defs>
      <g clip-path="url(#${clipId})">
        ${renderSkyViewScene(skyId, mode, { x: 156, y: 54, w: 88, h: 120 })}
        <path d="M168 82 L188 62 M212 136 L232 116" stroke="${CREAM_HI}" stroke-width="2.8" stroke-linecap="round" opacity="0.26"/>
      </g>
      ${
        isArch
          ? `<path d="M160 170 L160 92 C160 66 178 56 200 56 C222 56 240 66 240 92 L240 170 Z" fill="none" stroke="${frameStroke}" stroke-width="6"/>
             <path d="M157 172 L157 92 C157 63 176 53 200 53 C224 53 243 63 243 92 L243 172 Z" fill="none" stroke="${INK}" stroke-width="2.3"/>`
          : `<rect x="158" y="56" width="84" height="116" rx="7" fill="none" stroke="${frameStroke}" stroke-width="6"/>
             <rect x="155" y="53" width="90" height="122" rx="8" fill="none" stroke="${INK}" stroke-width="2.3"/>`
      }
      <line x1="200" y1="58" x2="200" y2="170" stroke="${INK}" stroke-width="1.9"/>
      <line x1="160" y1="114" x2="240" y2="114" stroke="${INK}" stroke-width="1.9"/>
      ${
        t >= 1
          ? `<!--Striped studio shade or hanging glass terrariums-->
             <path d="M156 54 L244 54 L246 68 Q224 73 200 68 Q176 73 154 68 Z" fill="#CBE2C0" stroke="${INK}" stroke-width="1.9"/>`
          : ''
      }
      ${
        t === 3
          ? `${[172, 200, 228].map((bx) => `<circle cx="${bx}" cy="76" r="3" fill="#FFE47A" stroke="${INK}" stroke-width="1.1"/>`).join('')}`
          : ''
      }
      <rect x="152" y="169" width="96" height="8" rx="3.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.1"/>
    `;
  }

  if (spotId === 'office_bookcase') {
    const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
    const isPlaying = Boolean(activeTrack && activeTrack !== 'track_none');
    const wood = t === 0 ? '#E8C69B' : t === 1 ? '#D59A62' : t === 2 ? '#9E6846' : '#7D4E38';

    return `
      <ellipse cx="58" cy="380" rx="42" ry="7.5" fill="${SHADOW}"/>
      <!--Left Studio Bookshelf & Lo-Fi Speaker (x=20..96, y=300..378)-->
      <rect x="22" y="300" width="72" height="78" rx="6" fill="${wood}" stroke="${INK}" stroke-width="2.4"/>
      <rect x="28" y="308" width="60" height="28" rx="3" fill="#6E4E3A" stroke="${INK}" stroke-width="1.6"/>
      <rect x="28" y="342" width="60" height="28" rx="3" fill="#6E4E3A" stroke="${INK}" stroke-width="1.6"/>
      <!--Colorful art books & vinyls-->
      <rect x="31" y="313" width="7" height="22" rx="1.2" fill="#FF94A8" stroke="${INK}" stroke-width="1.2"/>
      <rect x="39" y="315" width="7" height="20" rx="1.2" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
      <rect x="47" y="312" width="7" height="23" rx="1.2" fill="#9BD6F4" stroke="${INK}" stroke-width="1.2"/>
      <!--Built-in Lo-Fi Studio Speaker-->
      <rect x="60" y="311" width="24" height="24" rx="4" fill="#F5E4CA" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="72" cy="323" r="7" fill="#3F3532" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="72" cy="323" r="2.6" fill="${isPlaying ? '#7AE582' : '#FFE285'}"/>
      <!--Lower shelf woven bins-->
      <rect x="32" y="348" width="24" height="20" rx="3" fill="#DFAA74" stroke="${INK}" stroke-width="1.4"/>
      <rect x="60" y="348" width="24" height="20" rx="3" fill="#CBE2C0" stroke="${INK}" stroke-width="1.4"/>
      ${
        isPlaying
          ? `<g transform="translate(76, 290)" pointer-events="none">
               <g class="hcr-music-a">
                 <path d="M0 7 L0 -2 L6 -4 L6 5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
                 <circle cx="-1.5" cy="7.5" r="2" fill="#FFE27A" stroke="${INK}" stroke-width="1"/>
               </g>
             </g>`
          : ''
      }
    `;
  }

  if (spotId === 'office_nook') {
    const rugFill = t === 0 ? '#E8F2E2' : t === 1 ? '#FFF0D8' : t === 2 ? '#FADCE6' : '#E6E0FA';
    const poufA = t === 0 ? '#F6EAD8' : t === 1 ? '#E8A882' : t === 2 ? '#FFFDF7' : '#FFB8CA';
    const poufB = t === 0 ? '#CBE2C0' : t === 1 ? '#FFE488' : t === 2 ? '#BCE4FA' : '#C9B8FA';

    return `
      <!--Reading Beanbag Lounge & Studio Rug (x=244..374, y=322..386; seat slots 276,348 & 342,348)-->
      <ellipse cx="309" cy="360" rx="68" ry="26" fill="${rugFill}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="309" cy="358" rx="60" ry="18" fill="${SHADOW}"/>
      ${
        t === 3
          ? `<path d="M254 344 Q309 304 364 344" fill="#FFFDF7" fill-opacity="0.72" stroke="${INK}" stroke-width="2"/>
             <circle cx="284" cy="322" r="2.8" fill="#FFE27A" stroke="${INK}" stroke-width="1"/>
             <circle cx="309" cy="318" r="2.8" fill="#FFE27A" stroke="${INK}" stroke-width="1"/>
             <circle cx="334" cy="322" r="2.8" fill="#FFE27A" stroke="${INK}" stroke-width="1"/>`
          : ''
      }
      <!--Left Twin Beanbag Pouf (276, 348)-->
      <path d="M250 356 C248 334 264 324 278 326 C292 328 302 340 298 358 C294 368 254 368 250 356 Z" fill="${poufA}" stroke="${INK}" stroke-width="2.3"/>
      <!--Right Twin Beanbag Pouf (342, 348)-->
      <path d="M318 358 C314 340 324 328 338 326 C352 324 368 334 366 356 C362 368 322 368 318 358 Z" fill="${poufB}" stroke="${INK}" stroke-width="2.3"/>
      <!--Center Tiny Birch Tea Stool-->
      <ellipse cx="309" cy="364" rx="12" ry="5" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
    `;
  }

  return '';
}

function renderOfficeFocusClockProp(focusTimer, showInteractive) {
  const active = Boolean(focusTimer?.active);
  const modeLabel = focusTimer?.mode === 'break' ? 'BREAK' : active ? 'FOCUS' : '25:00';
  const badgeFill = active ? (focusTimer?.mode === 'break' ? '#BCEAC2' : '#FFE27A') : '#FFF9EE';

  return `
    <g class="room-prop office-focus-clock" transform="translate(200, 194)" ${showInteractive ? 'data-action="open-focus-timer" role="button" tabindex="0" aria-label="Open Shared Co-Op Pomodoro Focus Timer" style="cursor:pointer"' : 'pointer-events="none"'}>
      <rect x="-22" y="-17" width="44" height="40" rx="8" fill="transparent"/>
      ${
        active
          ? `<g class="hcr-focus-pulse">
               <circle cx="0" cy="0" r="18.5" fill="#FFE27A" fill-opacity="0.45"/>
             </g>`
          : ''
      }
      <circle cx="0" cy="0" r="14.5" fill="${ active ? '#6FD68A' : '#D99E66' }" stroke="${INK}" stroke-width="2.1"/>
      <circle cx="0" cy="0" r="11" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
      <line x1="0" y1="0" x2="0" y2="-6.5" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="4.8" y2="2" stroke="#E87A88" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="1.5" fill="${INK}"/>
      <g transform="translate(0, 15)">
        <rect x="-17" y="-5.5" width="34" height="11" rx="5.5" fill="${badgeFill}" stroke="${INK}" stroke-width="1.4"/>
        <text x="0" y="2.3" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="6.6" font-weight="700" fill="${INK}">${modeLabel}</text>
      </g>
    </g>
  `;
}

function renderOfficeRoomBody({ state, lighting, uid, roomStyle, avatarStageMarkup, petStageMarkup, chalkAnchorsMarkup, spotGroup }) {
  const mode = normLighting(lighting);
  const { wallId, floorId, skyId } = roomStyle;
  const tiers = {
    office_window: getActiveTier(state, 'office_window'),
    office_bookcase: getActiveTier(state, 'office_bookcase'),
    office_nook: getActiveTier(state, 'office_nook'),
  };
  const showInteractive = state?.ui?.activeDrawer !== 'decor';
  const officeState = state ? { ...state, _previewSkyId: skyId } : { _previewSkyId: skyId };
  const houseOffice = state?.house?.office || {};
  const hostName = state?.roleNames?.you || state?.playerName || 'Host';
  const partnerName = state?.roleNames?.her || state?.partnerName || 'Partner';
  const bouquetFlowerId = state?.house?.garden?.bouquets?.office || '';
  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);

  const staticShell = getCachedRoomShell(`office|${uid}|${wallId}|${floorId}|${skyId}|${mode}`, () => `
    ${renderWallSurface(wallId, { x: LOCAL_BLEED.x, y: LOCAL_BLEED.topY, w: LOCAL_BLEED.w, h: LOCAL_BLEED.horizonY - LOCAL_BLEED.topY })}
    ${renderOverscanFloorSurface(floorId)}
    <g pointer-events="none">
      <rect x="${LOCAL_BLEED.x}" y="-6" width="${LOCAL_BLEED.w}" height="15" fill="#DFB07C" stroke="${INK}" stroke-width="2"/>
      <rect x="${LOCAL_BLEED.x}" y="176" width="${LOCAL_BLEED.w}" height="54" fill="#F4EDE0" stroke="${INK}" stroke-width="1.8"/>
      <rect x="${LOCAL_BLEED.x}" y="171" width="${LOCAL_BLEED.w}" height="7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8"/>
      <rect x="${LOCAL_BLEED.x}" y="228" width="${LOCAL_BLEED.w}" height="10" fill="#D9A674" stroke="${INK}" stroke-width="2"/>
      <rect x="${LOCAL_BLEED.x}" y="238" width="${LOCAL_BLEED.w}" height="18" fill="${SHADOW}"/>
    </g>
    <!--Wide-screen Studio Side Wings (Watercolor Easel & Acoustic Guitar Stand)-->
    <g class="office-side-wings" pointer-events="none">
      <g transform="translate(-76, 178)">
        <ellipse cx="0" cy="84" rx="28" ry="6" fill="${SHADOW}"/>
        <path d="M0 -18 L-22 82 M0 -18 L22 82 M0 -18 L0 78" stroke="#C98E58" stroke-width="4" stroke-linecap="round"/>
        <path d="M0 -18 L-22 82 M0 -18 L22 82 M0 -18 L0 78" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="-24" y="-8" width="48" height="38" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9"/>
        <path d="M-20 22 Q-6 8 8 18 Q16 12 20 18 L20 26 L-20 26 Z" fill="#88D298"/>
        <circle cx="10" cy="4" r="5" fill="#FFE27A"/>
      </g>
      <g transform="translate(464, 212)">
        <ellipse cx="0" cy="48" rx="24" ry="6" fill="${SHADOW}"/>
        <rect x="-3" y="-32" width="6" height="44" rx="2" fill="#7D5136" stroke="${INK}" stroke-width="1.6"/>
        <path d="M-14 14 C-18 0 -10 -8 0 -8 C10 -8 18 0 14 14 C19 26 14 42 0 42 C-14 42 -19 26 -14 14 Z" fill="#E39E5C" stroke="${INK}" stroke-width="2"/>
        <circle cx="0" cy="14" r="5.5" fill="#4A3224" stroke="${INK}" stroke-width="1.3"/>
      </g>
    </g>
  `);

  return `
    ${staticShell}

    <!--Center Studio Window + Couple Jar/Calendar + Cozy Pinboard & Book Stack-->
    ${spotGroup('office_window', renderOfficeSpotArt('office_window', tiers.office_window, mode, uid, officeState))}
    <g class="office-cozy-details" pointer-events="none">
      <rect x="24" y="88" width="52" height="36" rx="4" fill="#E5BA8C" stroke="${INK}" stroke-width="1.8"/>
      <rect x="30" y="94" width="15" height="14" rx="1.5" fill="#FFE69A" stroke="${INK}" stroke-width="1.1"/>
      <rect x="49" y="96" width="19" height="12" rx="1.5" fill="#FAD2DC" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="37.5" cy="94" r="1.8" fill="#E87A88"/>
      <rect x="324" y="88" width="52" height="36" rx="4" fill="#FFF7E8" stroke="${INK}" stroke-width="1.8"/>
      <rect x="331" y="96" width="38" height="5" rx="2" fill="#A8CFA0"/>
      <rect x="331" y="105" width="28" height="5" rx="2" fill="#9EC4E8"/>
      <rect x="331" y="114" width="32" height="4" rx="2" fill="#F8B8C8"/>
    </g>
    ${renderQuestionJarProp(state, 93, 50, { shelf: true, scale: 0.84 })}
    ${renderWallCalendarProp(state, 307, 50, { scale: 0.84 })}

    <!--Left Host Desk (you) & Right Partner Desk (her) with ALL 8 customizable slots LIVE-->
    ${renderOfficePersonalDesk('you', houseOffice.desks?.you, hostName, showInteractive)}
    ${renderOfficePersonalDesk('her', houseOffice.desks?.her, partnerName, showInteractive)}

    <!--Shared Focus Wall Clock cleanly below center window sill between both desks (unoccluded by top room tabs)-->
    ${renderOfficeFocusClockProp(houseOffice.focusTimer, showInteractive)}

    ${
      showInteractive
        ? `<g class="room-interactive-zones">
             <!--Origami Plane on Left Studio Window Sill (160, 174) -> paperGlide-->
             <g class="room-game-prop office-plane-prop" transform="translate(160, 174)" data-action="furniture-game" data-game-id="paperGlide" data-game="paperGlide" data-prop-id="office_plane" role="button" tabindex="0" aria-label="Paper Plane Mobile: Play Paper Plane Breeze" style="cursor:pointer">
               <rect x="-16" y="-12" width="32" height="24" fill="transparent"/>
               <polygon points="-11,3 12,-3 -7,8" fill="#FAD2DC" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
               <polygon points="-11,3 12,-3 -3,-5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
               ${renderGameSparkleBadge(13, -8, '#B6E6CE')}
             </g>
             <!--Bell Chime beside Window (238, 178) -> teacupChime-->
             <g class="room-game-prop office-chime-prop" transform="translate(238, 178)" data-action="furniture-game" data-game-id="teacupChime" data-game="teacupChime" data-prop-id="office_chime" role="button" tabindex="0" aria-label="Studio Bell Chime: Play Teacup Wind Chime" style="cursor:pointer">
               <rect x="-14" y="-12" width="28" height="28" fill="transparent"/>
               <line x1="0" y1="-8" x2="0" y2="0" stroke="${INK}" stroke-width="1.4"/>
               <circle cx="0" cy="3" r="5.5" fill="#BCE8FA" stroke="${INK}" stroke-width="1.5"/>
               <rect x="-2" y="9" width="4" height="7" rx="1" fill="#FFB6C8" stroke="${INK}" stroke-width="1.1"/>
               ${renderGameSparkleBadge(9, -5, '#A8E0FA')}
             </g>
             <!--Sketch Memory Cards by Left Desk (162, 256) -> memoryPair-->
             <g class="room-game-prop office-memory-prop" transform="translate(162, 256)" data-action="furniture-game" data-game-id="memoryPair" data-game="memoryPair" data-prop-id="office_memory" role="button" tabindex="0" aria-label="Studio Sketch Cards: Play Memory Pair" style="cursor:pointer">
               <rect x="-18" y="-14" width="36" height="26" fill="transparent"/>
               <rect x="-11" y="-6" width="14" height="10" rx="2" transform="rotate(-8 -4 -1)" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
               <rect x="-2" y="-5" width="14" height="10" rx="2" transform="rotate(8 5 0)" fill="#FFE688" stroke="${INK}" stroke-width="1.4"/>
               ${renderGameSparkleBadge(12, -8, '#B6DDF7')}
             </g>
           </g>`
        : ''
    }

    ${petStageShell}

    <!--Foreground furniture stage strictly BEFORE #room-depth-stage-->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${spotGroup('office_bookcase', renderOfficeSpotArt('office_bookcase', tiers.office_bookcase, mode, uid, officeState))}

      <!--Living Bouquet atop Studio Bookcase (58, 294)-->
      ${renderLivingBouquetSvg(bouquetFlowerId, 58, 294, { roomId: 'office', interactive: showInteractive })}

      <!--Tile Tray beside Bookcase (112, 354) -> tiles-->
      <g class="room-game-prop office-tiles-prop" transform="translate(112, 354)" ${showInteractive ? 'data-action="furniture-game" data-game-id="tiles" data-game="tiles" data-prop-id="office_tiles" role="button" tabindex="0" aria-label="Wooden Tile Tray: Play 3-Tile Match" style="cursor:pointer"' : 'pointer-events="none"'}>
        <rect x="-20" y="-14" width="40" height="28" fill="transparent"/>
        <ellipse cx="0" cy="7" rx="17" ry="5" fill="${SHADOW}"/>
        <rect x="-15" y="-5" width="30" height="13" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="1.7"/>
        <rect x="-11" y="-2.5" width="7" height="8" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
        <rect x="-2.5" y="-2.5" width="7" height="8" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
        <rect x="6" y="-2.5" width="7" height="8" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
        ${showInteractive ? renderGameSparkleBadge(14, -8, '#F8B4BA') : ''}
      </g>

    <!--Foreground furniture stage strictly BEFORE #room-depth-stage-->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${
        showInteractive
          ? `<rect x="24" y="88" width="52" height="36" rx="4" fill="transparent" data-action="room-prop" data-prop-id="office_board" role="button" tabindex="0" aria-label="Corkboard: Read Couple Note" style="cursor:pointer"/>
             <!--Warm Studio Lamp toggles Room Dim-->
             <g class="room-prop office-lamp-prop" transform="translate(342, 168)" data-action="toggle-room-dim" role="button" tabindex="0" aria-label="Studio Lamp: Toggle Room Dim" style="cursor:pointer">
               <rect x="-12" y="-16" width="24" height="26" fill="transparent"/>
               <line x1="0" y1="4" x2="0" y2="-6" stroke="${INK}" stroke-width="2"/>
               <path d="M-8 -6 L-4 -14 L4 -14 L8 -6 Z" fill="${state?.roomDim ? '#FFE08A' : '#FFF8E2'}" stroke="${INK}" stroke-width="1.5"/>
             </g>
             <!--Snack Fruit Bowl (office_durian -> durian)-->
             <g class="room-game-prop office-durian-prop" transform="translate(198, 256)" data-action="furniture-game" data-game-id="durian" data-prop-id="office_durian" role="button" tabindex="0" aria-label="Snack Fruit Bowl: Play Durian Drop" style="cursor:pointer">
               <circle cx="-4" cy="-2" r="3.6" fill="#E87A88" stroke="${INK}" stroke-width="1.1"/>
               <circle cx="4" cy="-2" r="3.8" fill="#BCC855" stroke="${INK}" stroke-width="1.1"/>
             </g>`
          : ''
      }
      ${embedHouseGiftParcel(state?.counterGift, 200, 366, 0.38)}
      <g class="office-lower-fg" pointer-events="none">
        <ellipse cx="200" cy="450" rx="88" ry="14" fill="#E8EFE2" stroke="${INK}" stroke-width="2"/>
      </g>
    </g>

    ${chalkAnchorsMarkup}

    <!--Y-SORTED DEPTH STAGE: Avatars smoothly pass behind & in front of bookcase and beanbag lounge!-->
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 364,
        markup: `<g class="depth-furniture-prop" data-depth-y="364">
          ${spotGroup('office_bookcase', renderOfficeSpotArt('office_bookcase', tiers.office_bookcase, mode, uid, officeState))}
          ${showInteractive ? `<rect x="56" y="304" width="36" height="36" rx="8" fill="transparent" data-action="tap-jukebox" role="button" tabindex="0" aria-label="Toggle Studio Speaker Jukebox" style="cursor:pointer"/>` : ''}
          ${renderLivingBouquetSvg(bouquetFlowerId, 58, 294, { roomId: 'office', interactive: showInteractive })}
          <g class="room-game-prop office-tiles-prop" transform="translate(112, 354)" ${showInteractive ? 'data-action="furniture-game" data-game-id="tiles" data-game="tiles" data-prop-id="office_tiles" role="button" tabindex="0" aria-label="Wooden Tile Tray: Play 3-Tile Match" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-20" y="-14" width="40" height="28" fill="transparent"/>
            <ellipse cx="0" cy="7" rx="17" ry="5" fill="${SHADOW}"/>
            <rect x="-15" y="-5" width="30" height="13" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="1.7"/>
            <rect x="-11" y="-2.5" width="7" height="8" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
            <rect x="-2.5" y="-2.5" width="7" height="8" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
            <rect x="6" y="-2.5" width="7" height="8" rx="1.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
            ${showInteractive ? renderGameSparkleBadge(14, -8, '#F8B4BA') : ''}
          </g>
        </g>`,
      },
      {
        depthY: 366,
        markup: `<g class="depth-furniture-prop" data-depth-y="366">
          ${spotGroup('office_nook', renderOfficeSpotArt('office_nook', tiers.office_nook, mode, uid, officeState))}
          ${showInteractive ? `<rect x="246" y="324" width="126" height="58" rx="14" fill="transparent" data-action="sit-seat" data-seat-id="seat_office_beanbag" role="button" tabindex="0" aria-label="Relax Together in Beanbag Reading Nook" style="cursor:pointer"/>` : ''}
          <g class="room-game-prop office-chess-prop" transform="translate(309, 362)" ${showInteractive ? 'data-action="furniture-game" data-game-id="cozyChess" data-prop-id="office_chess" role="button" tabindex="0" aria-label="Study Chess Stool: Play Cozy Chess" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-10" y="-5" width="20" height="8" rx="1.5" fill="#FFF8EC" stroke="${INK}" stroke-width="1.2"/>
            <rect x="-10" y="-5" width="5" height="4" fill="#8C5B3E"/><rect x="0" y="-5" width="5" height="4" fill="#8C5B3E"/>
            <rect x="-5" y="-1" width="5" height="4" fill="#8C5B3E"/><rect x="5" y="-1" width="5" height="4" fill="#8C5B3E"/>
            ${showInteractive ? renderGameSparkleBadge(12, -10, '#C9E3B6') : ''}
          </g>
          <g class="room-game-prop office-wordlinks-prop" transform="translate(152, 274)" ${showInteractive ? 'data-action="furniture-game" data-game-id="wordLinks" data-game="wordLinks" data-prop-id="office_wordlinks" role="button" tabindex="0" aria-label="Word Links Pad: Play Word Links" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-12" y="-7" width="24" height="14" rx="2.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
            <rect x="-9" y="-4.5" width="18" height="3" rx="0.8" fill="#F7D868"/>
            <rect x="-9" y="-0.5" width="8.2" height="3" rx="0.8" fill="#9BD488"/>
            <rect x="0.8" y="-0.5" width="8.2" height="3" rx="0.8" fill="#98CEF6"/>
            <rect x="-9" y="3.3" width="18" height="2.4" rx="0.8" fill="#CCA8F4"/>
            ${showInteractive ? renderGameSparkleBadge(12, -10, '#E1D5F8') : ''}
          </g>
        </g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

// ============================================================================
// 5. ROOM D: SUNLIT HINOKI SPA BATH (bath)
// ============================================================================

const BATH_BOMB_STYLES = {
  bomb_sakura: { water: '#FFD6E4', rim: '#FFB6CE', steam: '#FFE8F0', accent: '#FF88AC', kind: 'petals' },
  bomb_yuzu: { water: '#FFEBA8', rim: '#FFD56B', steam: '#FFF7D6', accent: '#FFA630', kind: 'yuzu' },
  bomb_lavender: { water: '#DFD0FA', rim: '#C4AEF2', steam: '#F3ECFF', accent: '#9B78E6', kind: 'lavender' },
  bomb_matcha: { water: '#CBEAC2', rim: '#A3D696', steam: '#ECFAEA', accent: '#5EB25C', kind: 'leaves' },
  bomb_ocean: { water: '#B4ECF4', rim: '#82D8E6', steam: '#E6FCFF', accent: '#FFFDF7', kind: 'bubbles' },
  bomb_starlight: { water: '#F5C6E8', rim: '#E2A4D4', steam: '#FFF0FA', accent: '#FFE46E', kind: 'stars' },
};

const DUCKY_COLORS = {
  butter: '#FFE055',
  rose: '#FFA8C2',
  mint: '#9AE6B8',
  sky: '#96D8FA',
  lavender: '#CBB6FA',
};

function renderBathTubToppings(bomb) {
  if (bomb.kind === 'yuzu') {
    return `
      <circle cx="234" cy="322" r="5" fill="#FFD24C" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="234" cy="322" r="2.2" fill="#FFF7C2"/>
      <circle cx="286" cy="325" r="4.8" fill="#FFD24C" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="262" cy="319" rx="4" ry="2" fill="#6AC46A" stroke="${INK}" stroke-width="1"/>
    `;
  }
  if (bomb.kind === 'stars') {
    return `
      <path d="M232 318 L233.2 321 L236.2 322.2 L233.2 323.4 L232 326.4 L230.8 323.4 L227.8 322.2 L230.8 321 Z" fill="#FFE46E" stroke="${INK}" stroke-width="0.9"/>
      <path d="M290 320 L291 322.5 L293.5 323.5 L291 324.5 L290 327 L289 324.5 L286.5 323.5 L289 322.5 Z" fill="#FFE46E" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="260" cy="324" r="3.5" fill="#FFFDF7" fill-opacity="0.85"/>
    `;
  }
  // petals / lavender / leaves / bubbles
  return `
    <ellipse cx="230" cy="322" rx="4.2" ry="2.4" transform="rotate(-16 230 322)" fill="${bomb.accent}" stroke="${INK}" stroke-width="1"/>
    <ellipse cx="262" cy="325" rx="4" ry="2.3" transform="rotate(14 262 325)" fill="${bomb.accent}" stroke="${INK}" stroke-width="1"/>
    <ellipse cx="294" cy="321" rx="4.2" ry="2.4" transform="rotate(-12 294 321)" fill="${bomb.accent}" stroke="${INK}" stroke-width="1"/>
    <circle cx="246" cy="319" r="3.4" fill="#FFFDF7" fill-opacity="0.82"/>
    <circle cx="278" cy="324" r="2.8" fill="#FFFDF7" fill-opacity="0.82"/>
  `;
}

function renderBathSpotArt(spotId, tier = 0, lighting = 'day', uid = 'hcba', state = null) {
  const t = clampTier(tier);
  const mode = normLighting(lighting);
  const houseBath = state?.house?.bath || {};
  const skyId = state?._previewSkyId || state?.roomStyle?.skyId || state?.roomStyles?.bath?.skyId || 'sky_sakura';

  if (spotId === 'bath_vanity') {
    const cabFill = t === 0 ? '#E3AA72' : t === 1 ? '#D59A62' : t === 2 ? '#B8D4B2' : '#DFB27E';
    const topFill = t >= 2 ? '#FFF9F5' : '#FFFDF7';

    return `
      <ellipse cx="96" cy="252" rx="76" ry="8" fill="${SHADOW}"/>
      <!--Twin Vanity Mirrors (x=28..164, y=76..168)-->
      ${
        t === 0
          ? `<rect x="30" y="82" width="132" height="80" rx="8" fill="#D99E66" stroke="${INK}" stroke-width="2.4"/>
             <rect x="36" y="88" width="120" height="68" rx="5" fill="#DCEFF8" stroke="${INK}" stroke-width="1.6"/>`
          : `<!--Twin Arched / Backlit Spa Halo Mirrors-->
             ${t === 3 ? `<ellipse cx="62" cy="122" rx="31" ry="44" fill="#FFE694" fill-opacity="0.52"/><ellipse cx="130" cy="122" rx="31" ry="44" fill="#FFE694" fill-opacity="0.52"/>` : ''}
             <rect x="36" y="82" width="52" height="78" rx="26" fill="#DCEFF8" stroke="#D9A34E" stroke-width="4"/>
             <rect x="36" y="82" width="52" height="78" rx="26" fill="none" stroke="${INK}" stroke-width="2"/>
             <rect x="104" y="82" width="52" height="78" rx="26" fill="#DCEFF8" stroke="#D9A34E" stroke-width="4"/>
             <rect x="104" y="82" width="52" height="78" rx="26" fill="none" stroke="${INK}" stroke-width="2"/>`
      }
      <path d="M46 108 L60 94 M114 108 L128 94" stroke="${CREAM_HI}" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>
      <!--Double Vanity Counter & Cabinetry (x=20..172, y=194..250)-->
      <rect x="22" y="198" width="148" height="50" rx="6" fill="${cabFill}" stroke="${INK}" stroke-width="2.4"/>
      <line x1="96" y1="200" x2="96" y2="246" stroke="${INK}" stroke-width="1.8"/>
      <rect x="20" y="192" width="152" height="9" rx="4" fill="${topFill}" stroke="${INK}" stroke-width="2.3"/>
      <!--Twin Porcelain Vessel Sinks & Brass Faucets-->
      <path d="M40 192 C40 182 80 182 80 192 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
      <path d="M60 183 L60 175 C60 171 66 171 66 176" fill="none" stroke="#D9A34E" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M112 192 C112 182 152 182 152 192 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
      <path d="M132 183 L132 175 C132 171 138 171 138 176" fill="none" stroke="#D9A34E" stroke-width="2.4" stroke-linecap="round"/>
      <!--Color-Matched Twin Toothbrushes (Terracotta Host + Berry-Rose Partner) & Skincare-->
      <g transform="translate(30, 191)">
        <rect x="-4" y="-9" width="8" height="9" rx="2" fill="#FFF6E8" stroke="${INK}" stroke-width="1.3"/>
        <line x1="-1.5" y1="-9" x2="-3.5" y2="-16" stroke="#E07A58" stroke-width="2" stroke-linecap="round"/>
        <line x1="1.5" y1="-9" x2="3.5" y2="-16" stroke="#E86E88" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g transform="translate(160, 191)">
        <rect x="-4.5" y="-11" width="9" height="11" rx="2.5" fill="#FAD2DC" stroke="${INK}" stroke-width="1.3"/>
        <path d="M0 -11 L0 -14 L3 -14" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    `;
  }

  if (spotId === 'bath_window') {
    const clipId = nextHouseUid(`${uid}-baw`);
    return `
      <defs>
        <clipPath id="${clipId}">
          <path d="M202 176 L202 94 C202 58 226 46 252 46 C278 46 302 58 302 94 L302 176 Z"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${clipId})">
        ${renderSkyViewScene(skyId, mode, { x: 198, y: 44, w: 108, h: 134 })}
        <!--Soft frosted lower spa privacy mist-->
        <rect x="198" y="136" width="108" height="42" fill="#FFFDF9" fill-opacity="0.34"/>
      </g>
      ${
        t === 2
          ? `<!--Lotus stained-glass spandrel accents-->
             <circle cx="252" cy="58" r="8" fill="#FFB6CE" fill-opacity="0.8" stroke="${INK}" stroke-width="1.3"/>`
          : ''
      }
      <path d="M202 176 L202 94 C202 58 226 46 252 46 C278 46 302 58 302 94 L302 176 Z" fill="none" stroke="${t === 3 ? '#B57B4A' : '#DFAA74'}" stroke-width="6.5"/>
      <path d="M199 178 L199 94 C199 55 224 43 252 43 C280 43 305 55 305 94 L305 178 Z" fill="none" stroke="${INK}" stroke-width="2.4"/>
      ${
        t === 3
          ? `<line x1="234" y1="48" x2="234" y2="176" stroke="${INK}" stroke-width="1.6"/>
             <line x1="270" y1="48" x2="270" y2="176" stroke="${INK}" stroke-width="1.6"/>
             <line x1="202" y1="112" x2="302" y2="112" stroke="${INK}" stroke-width="1.6"/>`
          : `<line x1="252" y1="46" x2="252" y2="176" stroke="${INK}" stroke-width="1.8"/>`
      }
      <!--Hanging fragrant eucalyptus sprigs-->
      <g transform="translate(232, 52)">
        <path d="M0 0 Q-2 16 1 30 M16 -2 Q18 14 15 26" fill="none" stroke="#4D8C5A" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="-2" cy="10" r="3.6" fill="#88C896" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="2" cy="19" r="3.6" fill="#9ED8AA" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="28" r="3.2" fill="#88C896" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="17" cy="11" r="3.5" fill="#9ED8AA" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="15" cy="22" r="3.3" fill="#88C896" stroke="${INK}" stroke-width="1.1"/>
      </g>
      <rect x="194" y="175" width="116" height="8" rx="3.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.1"/>
    `;
  }

  if (spotId === 'bath_tub_back') {
    const bomb = BATH_BOMB_STYLES[houseBath.activeBombId] || BATH_BOMB_STYLES.bomb_sakura;
    const isHinoki = t === 1 || t === 3;
    const isStone = t === 2;
    const rimFill = isStone ? '#F4DFDC' : isHinoki ? '#F2BE86' : '#FFF6EC';
    return `
      <ellipse cx="262" cy="374" rx="96" ry="14" fill="${SHADOW}"/>
      ${
        t === 3
          ? `<rect x="178" y="262" width="7" height="96" rx="3" fill="#C98E56" stroke="${INK}" stroke-width="2"/>
             <rect x="339" y="262" width="7" height="96" rx="3" fill="#C98E56" stroke="${INK}" stroke-width="2"/>
             <rect x="172" y="256" width="180" height="9" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="2.2"/>
             <circle cx="212" cy="276" r="14" fill="#FFE494" fill-opacity="0.45"/>
             <circle cx="212" cy="276" r="6.5" fill="#FFF3B8" stroke="${INK}" stroke-width="1.5"/>
             <circle cx="312" cy="276" r="14" fill="#FFE494" fill-opacity="0.45"/>
             <circle cx="312" cy="276" r="6.5" fill="#FFF3B8" stroke="${INK}" stroke-width="1.5"/>`
          : ''
      }
      <!--Tub Back Rim & Warm Aromatic Water (stays BEHIND soaking avatars)-->
      <ellipse cx="262" cy="320" rx="88" ry="18" fill="${rimFill}" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="262" cy="321" rx="78" ry="13.5" fill="${bomb.water}" stroke="${bomb.rim}" stroke-width="1.8"/>
      <path d="M184 316 L184 302 C184 296 194 296 194 303" fill="none" stroke="${isStone ? '#98C478' : '#D9A34E'}" stroke-width="4" stroke-linecap="round"/>
      <path d="M184 316 L184 302 C184 296 194 296 194 303" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }

  if (spotId === 'bath_tub_front') {
    const bomb = BATH_BOMB_STYLES[houseBath.activeBombId] || BATH_BOMB_STYLES.bomb_sakura;
    const isHinoki = t === 1 || t === 3;
    const isStone = t === 2;
    const outerFill = isStone ? '#E6C8C4' : isHinoki ? '#E3A86E' : '#FFFDF9';
    const rimFill = isStone ? '#F4DFDC' : isHinoki ? '#F2BE86' : '#FFF6EC';
    return `
      <!--Tub Front Wall & Lip (renders IN FRONT of soaking avatars at data-depth-y="362"!)-->
      ${
        isHinoki
          ? `<rect x="176" y="324" width="172" height="46" rx="10" fill="${outerFill}" stroke="${INK}" stroke-width="2.5"/>
             <rect x="176" y="338" width="172" height="5" fill="#6E4E3A" stroke="${INK}" stroke-width="1.4"/>
             <rect x="176" y="354" width="172" height="5" fill="#6E4E3A" stroke="${INK}" stroke-width="1.4"/>`
          : `<path d="M176 326 L348 326 L340 364 C336 373 188 373 184 364 Z" fill="${outerFill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
             ${t === 0 ? `<circle cx="196" cy="371" r="5" fill="#E5B258" stroke="${INK}" stroke-width="1.6"/><circle cx="328" cy="371" r="5" fill="#E5B258" stroke="${INK}" stroke-width="1.6"/>` : ''}`
      }
      <path d="M174 322 Q262 340 350 322" fill="none" stroke="${rimFill}" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M174 322 Q262 340 350 322" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
      <!--Floating Bath Bomb Petals / Yuzu / Stars on front water edge-->
      ${renderBathTubToppings(bomb)}
      <!--Rising GPU Scented Steam & Fizz Bubbles-->
      <g transform="translate(226, 308)"><g class="hcr-steam-drift"><path d="M0 6 C-4 0 4 -6 0 -13" fill="none" stroke="${bomb.steam}" stroke-width="2.2" stroke-linecap="round"/></g></g>
      <g transform="translate(264, 304)"><g class="hcr-steam-drift-b"><path d="M0 6 C4 0 -4 -6 0 -13" fill="none" stroke="${bomb.steam}" stroke-width="2.2" stroke-linecap="round"/></g></g>
      <g transform="translate(298, 308)"><g class="hcr-bubble-rise"><circle cx="0" cy="0" r="3" fill="#FFFDF7" stroke="${bomb.rim}" stroke-width="1"/></g></g>
      <g transform="translate(244, 310)"><g class="hcr-bubble-rise-b"><circle cx="0" cy="0" r="2.4" fill="#FFFDF7" stroke="${bomb.rim}" stroke-width="1"/></g></g>
    `;
  }

  if (spotId === 'bath_tub') {
    return `${renderBathSpotArt('bath_tub_back', t, mode, uid, state)}${renderBathSpotArt('bath_tub_front', t, mode, uid, state)}`;
  }

  return '';
}

function renderBathRoomBody({ state, lighting, uid, roomStyle, avatarStageMarkup, petStageMarkup, chalkAnchorsMarkup, spotGroup }) {
  const mode = normLighting(lighting);
  const { wallId, floorId, skyId } = roomStyle;
  const tiers = {
    bath_vanity: getActiveTier(state, 'bath_vanity'),
    bath_window: getActiveTier(state, 'bath_window'),
    bath_tub: getActiveTier(state, 'bath_tub'),
  };
  const showInteractive = state?.ui?.activeDrawer !== 'decor';
  const bathState = state ? { ...state, _previewSkyId: skyId } : { _previewSkyId: skyId };
  const houseBath = state?.house?.bath || {};
  const candlesOn = houseBath.candlesOn !== false;
  const duckFill = DUCKY_COLORS[houseBath.rubberDuckColor] || DUCKY_COLORS.butter;
  const bouquetFlowerId = state?.house?.garden?.bouquets?.bath || '';
  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);

  const staticShell = getCachedRoomShell(`bath|${uid}|${wallId}|${floorId}|${skyId}|${mode}`, () => {
    const mosaicSquares = [];
    const tileCols = ['#D4F2EC', '#FCE2EA', '#FFF8E6', '#DCEEF8'];
    for (let i = 0; i < 32; i += 1) {
      const tx = -120 + i * 20;
      mosaicSquares.push(`<rect x="${tx}" y="180" width="18" height="22" rx="2" fill="${tileCols[i % 4]}" opacity="0.85"/>`);
      mosaicSquares.push(`<rect x="${tx}" y="204" width="18" height="22" rx="2" fill="${tileCols[(i + 2) % 4]}" opacity="0.85"/>`);
    }
    return `
      ${renderWallSurface(wallId, { x: LOCAL_BLEED.x, y: LOCAL_BLEED.topY, w: LOCAL_BLEED.w, h: LOCAL_BLEED.horizonY - LOCAL_BLEED.topY })}
      ${renderOverscanFloorSurface(floorId)}
      <!--Fragrant Hinoki beam & Pastel Mosaic Tile Lower Wall Wainscot-->
      <g pointer-events="none">
        <rect x="${LOCAL_BLEED.x}" y="-6" width="${LOCAL_BLEED.w}" height="15" fill="#DFAA74" stroke="${INK}" stroke-width="2"/>
        <rect x="${LOCAL_BLEED.x}" y="176" width="${LOCAL_BLEED.w}" height="54" fill="#EFF8F5" stroke="${INK}" stroke-width="1.8"/>
        ${mosaicSquares.join('')}
        <rect x="${LOCAL_BLEED.x}" y="171" width="${LOCAL_BLEED.w}" height="7" fill="#E6B680" stroke="${INK}" stroke-width="1.8"/>
        <rect x="${LOCAL_BLEED.x}" y="228" width="${LOCAL_BLEED.w}" height="10" fill="#D59A62" stroke="${INK}" stroke-width="2"/>
        <rect x="${LOCAL_BLEED.x}" y="238" width="${LOCAL_BLEED.w}" height="18" fill="${SHADOW}"/>
      </g>
      <!--Wide-screen Spa Side Wings (Shoji Privacy Screen & Bamboo Onsen Basin)-->
      <g class="bath-side-wings" pointer-events="none">
        <g transform="translate(-112, 92)">
          <rect x="0" y="0" width="38" height="156" rx="3" fill="#FFF9EE" stroke="#C98E56" stroke-width="4"/>
          <rect x="0" y="0" width="38" height="156" rx="3" fill="none" stroke="${INK}" stroke-width="1.8"/>
          <rect x="38" y="4" width="38" height="156" rx="3" fill="#FFF5E4" stroke="#C98E56" stroke-width="4"/>
          <rect x="38" y="4" width="38" height="156" rx="3" fill="none" stroke="${INK}" stroke-width="1.8"/>
        </g>
        <g transform="translate(446, 214)">
          <ellipse cx="16" cy="46" rx="28" ry="6" fill="${SHADOW}"/>
          <ellipse cx="16" cy="28" rx="22" ry="14" fill="#C8C4BE" stroke="${INK}" stroke-width="2"/>
          <ellipse cx="16" cy="24" rx="16" ry="8" fill="#A6E4F0" stroke="${INK}" stroke-width="1.4"/>
          <line x1="36" y1="-28" x2="36" y2="42" stroke="#7EBA68" stroke-width="5" stroke-linecap="round"/>
          <line x1="36" y1="6" x2="18" y2="16" stroke="#9AD282" stroke-width="4" stroke-linecap="round"/>
        </g>
      </g>
      <!--Hinoki Cedar Dressing Bench (x=200..312, y=214..248; seat slots 226,228 & 286,228)-->
      <g class="bath-cozy-details" pointer-events="none">
        <rect x="326" y="110" width="52" height="8" rx="3" fill="#D59A62" stroke="${INK}" stroke-width="1.7"/>
        <rect x="334" y="94" width="13" height="16" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
        <rect x="351" y="98" width="12" height="12" rx="3" fill="#FAD2DC" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="370" cy="103" r="5.5" fill="#C9E3B6" stroke="${INK}" stroke-width="1.4"/>
        <!--Warm glowing spa wall lantern-->
        <rect x="184" y="96" width="14" height="22" rx="6" fill="#FFE8A6" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="191" cy="107" rx="18" ry="18" fill="#FFE8A6" fill-opacity="0.22"/>
      </g>
      <g class="bath-hinoki-bench">
        <ellipse cx="256" cy="250" rx="58" ry="6.5" fill="${SHADOW}"/>
        <rect x="210" y="232" width="8" height="16" rx="2" fill="#C98E56" stroke="${INK}" stroke-width="1.9"/>
        <rect x="294" y="232" width="8" height="16" rx="2" fill="#C98E56" stroke="${INK}" stroke-width="1.9"/>
        <rect x="200" y="222" width="112" height="11" rx="4.5" fill="#EEB87E" stroke="${INK}" stroke-width="2.2"/>
        <!--Folded blush spa towel on bench center-->
        <rect x="244" y="216" width="24" height="8" rx="3" fill="#FAD2DC" stroke="${INK}" stroke-width="1.5"/>
      </g>
    `;
  });

  return `
    ${staticShell}

    <!--Back-plane spots: Twin Vanity & Frosted Onsen Arch Window-->
    ${spotGroup('bath_vanity', renderBathSpotArt('bath_vanity', tiers.bath_vanity, mode, uid, bathState))}
    ${renderLivingBouquetSvg(bouquetFlowerId, 96, 198, { roomId: 'bath', interactive: showInteractive, scale: 0.86 })}
    ${spotGroup('bath_window', renderBathSpotArt('bath_window', tiers.bath_window, mode, uid, bathState))}

    <!--Scented Candle Shelf (x=316..378, y=122..176)-->
    <g class="room-prop bath-candle-shelf" ${showInteractive ? 'data-action="toggle-candles" role="button" tabindex="0" aria-label="Toggle Scented Spa Candles" style="cursor:pointer"' : ''}>
      <rect x="314" y="116" width="68" height="58" fill="transparent"/>
      <rect x="318" y="156" width="60" height="7" rx="3" fill="#DFAA74" stroke="${INK}" stroke-width="2"/>
      <rect x="326" y="140" width="11" height="16" rx="2.5" fill="#FAD2DC" stroke="${INK}" stroke-width="1.6"/>
      <rect x="342" y="136" width="12" height="20" rx="2.5" fill="#FFF7E2" stroke="${INK}" stroke-width="1.6"/>
      <rect x="359" y="143" width="10" height="13" rx="2.5" fill="#DFD0FA" stroke="${INK}" stroke-width="1.6"/>
      ${
        candlesOn
          ? `${[
               [331.5, 138],
               [348, 134],
               [364, 141],
             ]
               .map(
                 ([fx, fy]) => `
                 <circle cx="${fx}" cy="${fy - 3}" r="11" fill="#FFE494" fill-opacity="0.44" pointer-events="none"/>
                 <g transform="translate(${fx}, ${fy})">
                   <g class="hcr-flame-dance">
                     <path d="M0 0 C-2.5 -3 -2 -7 0 -9 C2 -7 2.5 -3 0 0 Z" fill="#FFC845" stroke="${INK}" stroke-width="0.9"/>
                   </g>
                 </g>`
               )
               .join('')}`
          : ''
      }
    </g>

    ${renderQuestionJarProp(state, 182, 56, { shelf: true, scale: 0.84 })}
    ${renderWallCalendarProp(state, 350, 62, { scale: 0.84 })}

    ${
      showInteractive
        ? `<g class="room-interactive-zones">
             <rect x="22" y="76" width="148" height="106" rx="10" fill="transparent" data-action="open-closet" role="button" tabindex="0" aria-label="Vanity Mirror: Open Wardrobe Closet" style="cursor:pointer"/>
             <rect x="198" y="212" width="116" height="40" rx="10" fill="transparent" data-action="sit-seat" data-seat-id="seat_bath_bench" role="button" tabindex="0" aria-label="Sit on Hinoki Dressing Bench" style="cursor:pointer"/>
             <!--Glass Furin Wind Chime (332, 192) -> teacupChime-->
             <g class="room-game-prop bath-chime-prop" transform="translate(332, 192)" data-action="furniture-game" data-game-id="teacupChime" data-game="teacupChime" data-prop-id="bath_chime" role="button" tabindex="0" aria-label="Onsen Glass Wind Chime: Play Wind Chime" style="cursor:pointer">
               <rect x="-16" y="-14" width="32" height="34" fill="transparent"/>
               <line x1="0" y1="-12" x2="0" y2="-3" stroke="${INK}" stroke-width="1.4"/>
               <path d="M-7 4 C-7 -4 7 -4 7 4 Z" fill="#C4F0FA" stroke="${INK}" stroke-width="1.5"/>
               <rect x="-2.2" y="8" width="4.4" height="9" rx="1" fill="#FFB2C6" stroke="${INK}" stroke-width="1.1"/>
               ${renderGameSparkleBadge(11, -6, '#A8E6F0')}
             </g>
           </g>`
        : ''
    }

    ${petStageShell}

    <!--Tub back wall & water strictly BEFORE #room-depth-stage-->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${spotGroup('bath_tub', renderBathSpotArt('bath_tub_back', tiers.bath_tub, mode, uid, bathState))}
      <!--Hanging Fluffy Robes on right wall hook (opens Closet)-->
      ${
        showInteractive
          ? `<g class="bath-robes-prop" transform="translate(366, 200)" data-action="open-closet" role="button" tabindex="0" aria-label="Fluffy Robes: Open Wardrobe Closet" style="cursor:pointer">
               <rect x="-12" y="-12" width="24" height="36" fill="transparent"/>
               <path d="M-8 -4 L8 -4 L10 18 L-10 18 Z" fill="#FAD2DC" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
               <line x1="0" y1="-4" x2="0" y2="18" stroke="${INK}" stroke-width="1.2"/>
             </g>
             <!--Aroma Reed Diffuser (bath_diffuser)-->
             <g class="bath-diffuser-prop" transform="translate(342, 174)" data-action="room-prop" data-prop-id="bath_diffuser" role="button" tabindex="0" aria-label="Aroma Reed Diffuser" style="cursor:pointer">
               <line x1="-2" y1="-8" x2="-6" y2="-16" stroke="#8C5B3E" stroke-width="1.1"/>
               <line x1="2" y1="-8" x2="5" y2="-17" stroke="#8C5B3E" stroke-width="1.1"/>
               <rect x="-5" y="-8" width="10" height="10" rx="3" fill="#FFF6E6" stroke="${INK}" stroke-width="1.3"/>
             </g>`
          : ''
      }
      <!--Hinoki tub step-stool for direct sit-seat trigger + tub open-spa-tub trigger-->
      <g class="bath-step-stool" transform="translate(204, 376)" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_bath_tub" role="button" tabindex="0" aria-label="Step into Soaking Tub Together" style="cursor:pointer"' : 'pointer-events="none"'}>
        <rect x="-18" y="-10" width="36" height="20" fill="transparent"/>
        <rect x="-14" y="-4" width="28" height="8" rx="3" fill="#E3AA72" stroke="${INK}" stroke-width="1.7"/>
      </g>
      ${embedHouseGiftParcel(state?.counterGift, 118, 356, 0.38)}
      <g class="bath-lower-fg" pointer-events="none">
        <rect x="152" y="440" width="124" height="20" rx="6" fill="#E8BA82" stroke="${INK}" stroke-width="2"/>
        <line x1="160" y1="447" x2="268" y2="447" stroke="#B57B48" stroke-width="1.5"/>
        <line x1="160" y1="453" x2="268" y2="453" stroke="#B57B48" stroke-width="1.5"/>
      </g>
    </g>

    ${chalkAnchorsMarkup}

    <!--Y-SORTED DEPTH STAGE: Soaking avatars sit INSIDE the Hinoki tub behind the front wooden wall (352 < 362)! -->
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 362,
        markup: `<g class="depth-furniture-prop" data-depth-y="362">
          ${renderBathSpotArt('bath_tub_front', tiers.bath_tub, mode, uid, bathState)}
          ${showInteractive ? `<rect x="172" y="294" width="182" height="82" rx="18" fill="transparent" data-action="sit-seat" data-seat-id="seat_bath_tub" role="button" tabindex="0" aria-label="Soak Together in Hinoki Tub" style="cursor:pointer"/>` : ''}
          <!--Floating Wooden Herbal Tea Tray (bath_tea -> matchaPour)-->
          <g class="room-game-prop bath-tea-prop" transform="translate(306, 326)" ${showInteractive ? 'data-action="furniture-game" data-game-id="matchaPour" data-prop-id="bath_tea" role="button" tabindex="0" aria-label="Tub Tea Tray: Play Matcha Pour" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-15" y="-6" width="30" height="8" rx="2.5" fill="#DFAA74" stroke="${INK}" stroke-width="1.4"/>
            <rect x="-8" y="-11" width="7" height="6" rx="1.5" fill="#9CE0B4" stroke="${INK}" stroke-width="1.1"/>
            <rect x="2" y="-11" width="7" height="6" rx="1.5" fill="#FFE285" stroke="${INK}" stroke-width="1.1"/>
          </g>
          ${
            showInteractive
              ? `<g data-action="open-spa-tub" role="button" tabindex="0" aria-label="Customize Bath Bomb" style="cursor:pointer">
                   <circle cx="332" cy="306" r="14" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
                   <circle cx="332" cy="306" r="6" fill="#F8A8BE" stroke="${INK}" stroke-width="1.3"/>
                 </g>`
              : ''
          }
          <g class="room-game-prop bath-ducky-prop" transform="translate(152, 350)" ${showInteractive ? 'data-action="furniture-game" data-game-id="creekHop" data-game="creekHop" data-prop-id="bath_ducky" role="button" tabindex="0" aria-label="Rubber Ducky: Play Creek Hop" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-18" y="-18" width="36" height="30" fill="transparent"/>
            <ellipse cx="0" cy="7" rx="14" ry="4.5" fill="#BCECF6" stroke="${INK}" stroke-width="1.3"/>
            <ellipse cx="1" cy="1" rx="9" ry="6.2" fill="${duckFill}" stroke="${INK}" stroke-width="1.7"/>
            <circle cx="-4" cy="-5.5" r="5.2" fill="${duckFill}" stroke="${INK}" stroke-width="1.7"/>
            <polygon points="-9,-6 -13,-4.5 -9,-3" fill="#FF8C42" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
            <circle cx="-5.5" cy="-6.5" r="1.1" fill="${INK}"/>
            ${showInteractive ? renderGameSparkleBadge(12, -11, '#FFE27A') : ''}
          </g>
          <g class="room-game-prop bath-yuzu-prop" transform="translate(258, 386)" ${showInteractive ? 'data-action="furniture-game" data-game-id="citrusSlice" data-game="citrusSlice" data-prop-id="bath_yuzu" role="button" tabindex="0" aria-label="Yuzu Basket: Play Citrus Slice" style="cursor:pointer"' : 'pointer-events="none"'}>
            <rect x="-20" y="-16" width="40" height="28" fill="transparent"/>
            <ellipse cx="0" cy="8" rx="17" ry="5" fill="${SHADOW}"/>
            <circle cx="-5" cy="-3" r="5" fill="#FFD44C" stroke="${INK}" stroke-width="1.4"/>
            <circle cx="5" cy="-3" r="5" fill="#FFE066" stroke="${INK}" stroke-width="1.4"/>
            <circle cx="0" cy="-6" r="5" fill="#FFC83B" stroke="${INK}" stroke-width="1.4"/>
            <path d="M-13 -1 L13 -1 L10 7 L-10 7 Z" fill="#D99E62" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
            ${showInteractive ? renderGameSparkleBadge(14, -9, '#FFE27A') : ''}
          </g>
        </g>`,
      },
      {
        depthY: 366,
        markup: `<g class="depth-furniture-prop bath-towel-ladder" data-depth-y="366">
          <ellipse cx="60" cy="378" rx="38" ry="7" fill="${SHADOW}"/>
          <line x1="32" y1="294" x2="26" y2="376" stroke="#D9A86C" stroke-width="5" stroke-linecap="round"/>
          <line x1="32" y1="294" x2="26" y2="376" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="78" y1="294" x2="72" y2="376" stroke="#D9A86C" stroke-width="5" stroke-linecap="round"/>
          <line x1="78" y1="294" x2="72" y2="376" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
          <rect x="34" y="308" width="38" height="20" rx="4" fill="#FFF9EE" stroke="${INK}" stroke-width="1.8"/>
          <rect x="32" y="336" width="38" height="22" rx="4" fill="#FAD2DC" stroke="${INK}" stroke-width="1.8"/>
          <path d="M74 352 L98 352 L95 376 L77 376 Z" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="86" cy="349" r="6" fill="#CBEAC2" stroke="${INK}" stroke-width="1.4"/>
          <g class="room-game-prop bath-boba-prop" transform="translate(86, 336)" ${showInteractive ? 'data-action="furniture-game" data-game-id="bobaPop" data-prop-id="bath_boba" role="button" tabindex="0" aria-label="Bubble Fizz Jar: Play Boba Pop" style="cursor:pointer"' : 'pointer-events="none"'}>
            <circle cx="0" cy="0" r="6" fill="#C4F0FA" stroke="${INK}" stroke-width="1.3"/>
            <circle cx="-2" cy="-1" r="1.4" fill="#FFFDF7"/><circle cx="2" cy="1" r="1.4" fill="#FFFDF7"/>
          </g>
        </g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

// ============================================================================
// 6. ATMOSPHERE, LIGHTING, CHALK ANCHORS & SPOT THUMBNAILS
// ============================================================================

function renderHouseAtmosphereAndLighting(roomId, lighting, uid) {
  const mode = normLighting(lighting);
  const bleedH = (WORLD_BLEED?.botY || LOCAL_BLEED.botY) - (WORLD_BLEED?.topY || LOCAL_BLEED.topY);
  const bx = WORLD_BLEED?.x ?? LOCAL_BLEED.x;
  const by = WORLD_BLEED?.topY ?? LOCAL_BLEED.topY;
  const bw = WORLD_BLEED?.w ?? LOCAL_BLEED.w;

  const motes = [
    [124, 138, 'ghibli-mote-1'],
    [214, 122, 'ghibli-mote-2'],
    [286, 176, 'ghibli-mote-3'],
    [164, 286, 'ghibli-mote-1'],
    [262, 304, 'ghibli-mote-2'],
  ];

  const moteMarkup = motes
    .map(
      ([mx, my, cls]) => `
      <g transform="translate(${mx}, ${my})">
        <g class="${cls}">
          <circle cx="0" cy="0" r="4.2" fill="#FFE694" fill-opacity="0.22"/>
          <circle cx="0" cy="0" r="1.8" fill="#FFF8D2"/>
        </g>
      </g>`
    )
    .join('');

  if (mode === 'dusk') {
    return `
      <g class="room-atmosphere-fx house-atmosphere-fx" pointer-events="none">${moteMarkup}</g>
      <g class="room-lighting-overlay" pointer-events="none">
        <rect x="${bx}" y="${by}" width="${bw}" height="${bleedH}" fill="#2A2146" fill-opacity="0.2"/>
        <circle cx="204" cy="132" r="78" fill="url(#${uid}-lamp-halo)" opacity="0.76"/>
        <circle cx="${roomId === 'living' ? '336' : '96'}" cy="204" r="72" fill="url(#${uid}-lamp-halo)" opacity="0.72"/>
        <circle cx="242" cy="332" r="82" fill="url(#${uid}-lamp-halo)" opacity="0.68"/>
      </g>
    `;
  }

  const isGolden = mode === 'golden';
  const beamId = isGolden ? `${uid}-beam-golden` : `${uid}-beam-day`;
  const beamPoly =
    roomId === 'living'
      ? '24,52 96,52 178,430 34,430'
      : roomId === 'kitchen'
        ? '296,62 372,62 292,430 184,430'
        : '162,56 246,56 218,430 78,430';

  return `
    <g class="room-atmosphere-fx house-atmosphere-fx" pointer-events="none">${moteMarkup}</g>
    <g class="room-lighting-overlay" pointer-events="none">
      ${isGolden ? `<rect x="${bx}" y="${by}" width="${bw}" height="${bleedH}" fill="#F29B56" fill-opacity="0.11"/>` : ''}
      <polygon points="${beamPoly}" fill="url(#${beamId})" opacity="0.72"/>
    </g>
  `;
}

function renderHouseChalkAnchors(decorFilter, roomId) {
  const catalogSpots = Array.isArray(ROOM_SPOTS)
    ? ROOM_SPOTS.filter((s) => s.roomId === roomId)
    : [];
  const spots =
    catalogSpots.length > 0
      ? catalogSpots
      : Object.entries(HOUSE_SPOT_ANCHORS)
          .filter(([, v]) => v.roomId === roomId)
          .map(([id, v]) => ({ id, anchor: { x: v.x, y: v.y }, shortLabel: v.shortLabel }));

  return `
    <g class="room-chalk-anchors">
      ${spots
        .map((spot) => {
          const isActive = decorFilter === spot.id;
          const label = escSvgText(spot.shortLabel || spot.id, 14);
          const pillW = Math.max(54, Math.min(82, Math.round(label.length * 6.2 + 12)));
          const halfW = pillW / 2;
          return `
            <g class="chalk-anchor ${isActive ? 'is-active' : ''}" data-action="select-spot" data-spot-id="${spot.id}" transform="translate(${spot.anchor.x}, ${spot.anchor.y})" style="cursor:pointer">
              <circle cx="0" cy="0" r="27" fill="transparent"/>
              <circle class="hcr-chalk-ring" cx="0" cy="0" r="${isActive ? 23 : 20}" fill="${isActive ? '#FFE494' : CREAM_HI}" fill-opacity="${isActive ? '0.36' : '0.2'}" stroke="${isActive ? '#FFE494' : CREAM_HI}" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>
              <circle cx="0" cy="0" r="${isActive ? 15.5 : 13.5}" fill="${isActive ? '#FFF3C4' : CREAM_HI}" fill-opacity="0.92" stroke="${INK}" stroke-width="2" stroke-dasharray="${isActive ? 'none' : '4 3'}" stroke-linecap="round"/>
              <path d="M0 -6.2 C0.9 -2 2 -0.9 6.2 0 C2 0.9 0.9 2 0 6.2 C-0.9 2 -2 0.9 -6.2 0 C-2 -0.9 -0.9 -2 0 -6.2 Z" fill="${isActive ? '#E87A88' : '#F5C451'}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
              <g transform="translate(0, 24)">
                <rect x="${-halfW}" y="-8.5" width="${pillW}" height="17" rx="8.5" fill="${isActive ? INK : '#FFF9EE'}" stroke="${INK}" stroke-width="1.8"/>
                <text x="0" y="3.4" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, system-ui, sans-serif" font-size="9.5" font-weight="700" fill="${isActive ? '#FFF9EE' : INK}">${label}</text>
              </g>
            </g>
          `;
        })
        .join('')}
    </g>
  `;
}

function renderHouseUpgradeSparkles(spotId, roomId) {
  const catSpot = Array.isArray(ROOM_SPOTS)
    ? ROOM_SPOTS.find((s) => s.id === spotId && s.roomId === roomId)
    : null;
  const anchor = catSpot?.anchor || HOUSE_SPOT_ANCHORS[spotId];
  if (!anchor) return '';
  return `
    <g class="hcr-upgrade-burst" pointer-events="none" transform="translate(${anchor.x}, ${anchor.y})">
      <path d="M-38 -26 C-37 -21 -34 -18 -29 -17 C-34 -16 -37 -13 -38 -8 C-39 -13 -42 -16 -47 -17 C-42 -18 -39 -21 -38 -26 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
      <path d="M36 -30 C37 -26 39 -24 43 -23 C39 -22 37 -20 36 -16 C35 -20 33 -22 29 -23 C33 -24 35 -26 36 -30 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.3"/>
      <path d="M24 22 C24.8 25.2 26.8 27.2 30 28 C26.8 28.8 24.8 30.8 24 34 C23.2 30.8 21.2 28.8 18 28 C21.2 27.2 23.2 25.2 24 22 Z" fill="#F6AEB6" stroke="${INK}" stroke-width="1.3"/>
    </g>
  `;
}

export function renderHouseSpotArt(spotId, tier = 0, lighting = 'day', uid = 'hch', state = null) {
  if (typeof spotId !== 'string') return '';
  if (spotId.startsWith('living_')) return renderLivingSpotArt(spotId, tier, lighting, uid, state);
  if (spotId.startsWith('kitchen_')) return renderKitchenSpotArt(spotId, tier, lighting, uid, state);
  if (spotId.startsWith('office_')) return renderOfficeSpotArt(spotId, tier, lighting, uid, state);
  if (spotId.startsWith('bath_')) return renderBathSpotArt(spotId, tier, lighting, uid, state);
  return '';
}

const HOUSE_THUMB_FRAMING = {
  living_tv: { cx: 204, cy: 154, scale: 0.41 },
  living_fireplace: { cx: 336, cy: 176, scale: 0.46 },
  living_sofa: { cx: 206, cy: 344, scale: 0.43 },
  kitchen_fridge: { cx: 64, cy: 172, scale: 0.42 },
  kitchen_range: { cx: 202, cy: 162, scale: 0.38 },
  kitchen_island: { cx: 156, cy: 326, scale: 0.47 },
  office_window: { cx: 200, cy: 112, scale: 0.52 },
  office_bookcase: { cx: 58, cy: 338, scale: 0.68 },
  office_nook: { cx: 309, cy: 350, scale: 0.56 },
  bath_vanity: { cx: 96, cy: 164, scale: 0.41 },
  bath_window: { cx: 252, cy: 112, scale: 0.47 },
  bath_tub: { cx: 262, cy: 332, scale: 0.44 },
};

export function renderHouseSpotThumbnail(spotId, tier = 0) {
  const safeTier = clampTier(tier);
  const uid = nextHouseUid(`hth-${spotId}`);
  const frame = HOUSE_THUMB_FRAMING[spotId] || HOUSE_THUMB_FRAMING.living_sofa;
  const tx = (55 - frame.cx * frame.scale).toFixed(2);
  const ty = (43 - frame.cy * frame.scale).toFixed(2);
  const sampleState = {
    house: {
      living: { fireplaceOn: true, blanketColor: 'rose', tv: { videoId: 'jfKfPfyJRdk', title: 'Lo-Fi Beats', playing: true } },
      kitchen: { fridgeNotes: [{ color: 'butter' }, { color: 'rose', done: true }] },
      bath: { activeBombId: 'bomb_sakura' },
    },
  };
  const art = renderHouseSpotArt(spotId, safeTier, 'day', uid, sampleState);
  const tierSparkles =
    safeTier === 3
      ? `
        <path d="M96 14 C96.7 17 98 18.3 101 19 C98 19.7 96.7 21 96 24 C95.3 21 94 19.7 91 19 C94 18.3 95.3 17 96 14 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="15" cy="18" r="2.2" fill="#F6AEB6" stroke="${INK}" stroke-width="1"/>
      `
      : '';

  return `<svg class="spot-thumb-svg" viewBox="0 0 110 86" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="104" height="80" rx="14" fill="#FFF9EE"/>
    <ellipse cx="55" cy="73" rx="36" ry="6.5" fill="${SHADOW}"/>
    <g transform="translate(${tx}, ${ty}) scale(${frame.scale})">
      ${art}
    </g>
    ${tierSparkles}
  </svg>`;
}

// ============================================================================
// 7. MAIN EXPORT: renderHouseRoomDiorama(state, opts)
// ============================================================================

export function renderHouseRoomDiorama(state, opts = {}, maybePetMarkup = '') {
  ensureHouseRoomStyles();

  const normalizedOpts =
    typeof opts === 'string'
      ? { avatarStageMarkup: opts, petStageMarkup: typeof maybePetMarkup === 'string' ? maybePetMarkup : '' }
      : opts || {};

  const rawRoomId = normalizedOpts.roomId || state?.activeRoomId || state?.roomId || 'living';
  const roomId = ['living', 'kitchen', 'office', 'bath'].includes(rawRoomId) ? rawRoomId : 'living';
  const lighting = normLighting(normalizedOpts.lighting || state?.lighting || 'day');
  const uid = normalizedOpts.uid || 'hcr';
  const roomStyle = normalizedOpts.roomStyle || resolveHouseRoomStyle(state, roomId);
  const avatarStageMarkup = normalizedOpts.avatarStageMarkup || '';
  const petStageMarkup = normalizedOpts.petStageMarkup || '';

  const activeDrawer = state?.ui?.activeDrawer || null;
  const decorSubTab = state?.ui?.decorSubTab || 'spots';
  const showChalk =
    normalizedOpts.showChalkAnchors !== undefined
      ? Boolean(normalizedOpts.showChalkAnchors)
      : activeDrawer === 'decor' && decorSubTab === 'spots';
  const decorFilter = normalizedOpts.decorFilter ?? state?.ui?.decorFilter ?? null;
  const justUpgradedSpot = normalizedOpts.justUpgradedSpot ?? state?.ui?.justUpgradedSpot ?? null;

  const chalkAnchorsMarkup =
    normalizedOpts.chalkAnchorsMarkup !== undefined
      ? normalizedOpts.chalkAnchorsMarkup
      : showChalk
        ? renderHouseChalkAnchors(decorFilter, roomId)
        : '';

  const spotGroup =
    typeof normalizedOpts.spotGroup === 'function'
      ? normalizedOpts.spotGroup
      : (spotId, inner, extraAttrs = '') => {
          const upgradedCls = justUpgradedSpot === spotId ? ' just-upgraded' : '';
          const previewCls = state?.spots?.[spotId]?.isPreview ? ' is-previewing' : '';
          const attrStr = extraAttrs ? ` ${extraAttrs.trim()}` : '';
          return `<g class="room-spot spot-${spotId}${upgradedCls}${previewCls}" data-action="tap-spot" data-spot-id="${spotId}"${attrStr} style="cursor:pointer">${inner}</g>`;
        };

  const lightingDefs =
    normalizedOpts.lightingDefs ||
    `
      <linearGradient id="${uid}-beam-day" x1="0.5" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#FFF5B8" stop-opacity="0.26"/>
        <stop offset="62%" stop-color="#FFF5B8" stop-opacity="0.11"/>
        <stop offset="100%" stop-color="#FFF5B8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}-beam-golden" x1="0.5" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#FFE08C" stop-opacity="0.34"/>
        <stop offset="65%" stop-color="#FFBC6B" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#FFBC6B" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${uid}-lamp-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFE68C" stop-opacity="0.52"/>
        <stop offset="55%" stop-color="#FFE68C" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#FFE68C" stop-opacity="0"/>
      </radialGradient>
    `;

  const bodyCtx = {
    state,
    lighting,
    uid,
    roomStyle,
    avatarStageMarkup,
    petStageMarkup,
    chalkAnchorsMarkup,
    spotGroup,
  };

  let bodyMarkup = '';
  if (roomId === 'living') {
    bodyMarkup = renderLivingRoomBody(bodyCtx);
  } else if (roomId === 'kitchen') {
    bodyMarkup = renderKitchenRoomBody(bodyCtx);
  } else if (roomId === 'office') {
    bodyMarkup = renderOfficeRoomBody(bodyCtx);
  } else {
    bodyMarkup = renderBathRoomBody(bodyCtx);
  }

  return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-room="${roomId}">
    <defs>${lightingDefs}</defs>
    ${bodyMarkup}
    ${renderHouseAtmosphereAndLighting(roomId, lighting, uid)}
    ${justUpgradedSpot ? renderHouseUpgradeSparkles(justUpgradedSpot, roomId) : ''}
  </svg>`;
}
