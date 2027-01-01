// Second Home v22: 4 Studio Ghibli House Interior Rooms (Cinema Living Room, Home Kitchen,
// Dual-Desk Couple Studio Office, Sunlit Hinoki Spa Bath) + Garden Nursery Flowers & Bouquets.
// Strict Rules: Pure printable ASCII only (zero em-dashes, en-dashes, or raw Unicode emojis).
// Strict Z-Order: Single #room-furniture-stage ALWAYS immediately precedes #room-depth-stage.
// Strict Motion: 100% GPU transform/opacity keyframes; ZERO inline transform on animated <g>.

import { ROOM_SPOTS } from './catalog.js';
import { renderCounterGiftParcelSVG } from './rewards.js';
import {
  getRoomShell,
  getWallSpotsForRoom,
  getPreStagePropsForRoom,
  getDepthPropsForRoom,
  getRoomLayout,
  getLivingTvScreenRectFromLayout,
} from './room-layout.js';
import {
  ensureRoomDynamicStyles,
  renderCachedSkyAndShell,
  renderVolumetricLightLayer,
  renderRoomAtmosphereGrade,
} from './art-room-dynamic.js';
import {
  ensureRoomRichStyles,
  renderRoomRichWallAndWings,
  renderRoomRichFloorRugs,
  getRoomRichDepthProps,
  renderRoomRichInteractiveHits,
} from './art-room-rich.js';
import {
  ensureWallSpotStyles,
  KITCHEN_FRIDGE_NOTE_SLOTS,
  renderRoomFixedWallWindows,
} from './art-spots-wall.js';
import {
  renderWallSpotTier,
  renderForegroundSpotTier,
  renderFixedAccentPropSvg,
  renderSpotThumbnailSvg,
} from './art-spots-tiers.js';
import {
  renderLayoutHitBoxRect,
  renderFloatingMusicNotes,
  renderQuestionJarProp,
  renderWallCalendarProp,
  buildSortedDepthStage,
  extractDepthActors,
  resolveEffectiveRoomWeather,
  resolveEffectiveLocalHour,
} from './art-room-scenes.js';

const INK = '#3B2820';
const CREAM_HI = '#FFFDF7';
const SHADOW = 'rgba(59,40,32,0.14)';

const HOUSE_SPOT_ANCHORS = {
  living_tv: { x: 200, y: 100, shortLabel: 'Cinema TV', roomId: 'living' },
  living_fireplace: { x: 200, y: 238, shortLabel: 'Fireplace', roomId: 'living' },
  living_sofa: { x: 200, y: 368, shortLabel: 'Cuddle Sofa', roomId: 'living' },
  kitchen_fridge: { x: 24, y: 138, shortLabel: 'Fridge', roomId: 'kitchen' },
  kitchen_range: { x: 180, y: 148, shortLabel: 'Chef Range', roomId: 'kitchen' },
  kitchen_island: { x: 143, y: 334, shortLabel: 'Prep Island', roomId: 'kitchen' },
  office_window: { x: 200, y: 92, shortLabel: 'Studio View', roomId: 'office' },
  office_bookcase: { x: 51, y: 348, shortLabel: 'Bookcase', roomId: 'office' },
  office_nook: { x: 309, y: 356, shortLabel: 'Reading Nook', roomId: 'office' },
  bath_vanity: { x: 64, y: 162, shortLabel: 'Twin Vanity', roomId: 'bath' },
  bath_window: { x: 274, y: 108, shortLabel: 'Onsen Arch', roomId: 'bath' },
  bath_tub: { x: 250, y: 332, shortLabel: 'Soaking Tub', roomId: 'bath' },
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
  if (lighting === 'golden' || lighting === 'dusk' || lighting === 'night') return lighting;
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

function camelToKebab(key) {
  return String(key || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

function getEffectiveSpotTier(state, spotId) {
  if (!spotId) return 0;
  const prev = state?.ui?.preview;
  if (prev && prev.type === 'decor' && prev.spotId === spotId && prev.tier !== undefined) {
    return clampTier(prev.tier);
  }
  const entry = state?.spots?.[spotId];
  if (entry == null) return 0;
  if (typeof entry === 'number') return clampTier(entry);
  if (entry.previewTier !== undefined && entry.previewTier !== null) return clampTier(entry.previewTier);
  if (entry.effectiveTier !== undefined && entry.effectiveTier !== null) return clampTier(entry.effectiveTier);
  if (entry.activeTier !== undefined && entry.activeTier !== null) return clampTier(entry.activeTier);
  return clampTier(entry.tier);
}

function buildSpotTiersMap(state) {
  const out = {};
  const spots = state?.spots;
  if (!spots || typeof spots !== 'object') return out;
  for (const spotId of Object.keys(spots)) {
    out[spotId] = getEffectiveSpotTier(state, spotId);
  }
  return out;
}

function resolveRoomFxState(state, roomId, layout) {
  const resolved = {};
  const defs = Array.isArray(layout?.interactiveFx) ? layout.interactiveFx : [];
  for (const item of defs) {
    if (item?.fxKey) resolved[item.fxKey] = Boolean(item.defaultValue);
  }
  const stored = state?.ui?.roomFx?.[roomId];
  if (stored && typeof stored === 'object') {
    for (const [key, val] of Object.entries(stored)) {
      if (typeof val === 'boolean') resolved[key] = val;
    }
  }
  return resolved;
}

function buildRootFxAttrs(roomId, state, roomFx) {
  const seen = new Map();
  for (const [key, val] of Object.entries(roomFx || {})) {
    if (typeof val === 'boolean') {
      seen.set(`data-fx-${camelToKebab(key)}`, val ? 'true' : 'false');
    }
  }
  if (roomId === 'living' && !seen.has('data-fx-fireplace-on')) {
    const fireplaceOn = state?.house?.living?.fireplaceOn !== false;
    seen.set('data-fx-fireplace-on', fireplaceOn ? 'true' : 'false');
  } else if (roomId === 'bath' && !seen.has('data-fx-candles-on')) {
    const candlesOn = state?.house?.bath?.candlesOn !== false;
    seen.set('data-fx-candles-on', candlesOn ? 'true' : 'false');
  }
  return [...seen.entries()].map(([k, v]) => `${k}="${v}"`).join(' ');
}

function resolveHouseRoomStyle(state, roomId) {
  const shell = getRoomShell(roomId);
  const defs = HOUSE_DEFAULT_STYLES[roomId] || HOUSE_DEFAULT_STYLES.living;
  const styleSrc = state?.roomStyle || state?.roomStyles?.[roomId] || null;
  const prev = state?.ui?.preview || null;
  let wallId = styleSrc?.previewWallId || styleSrc?.wallId || state?.wallId || shell?.defaultWallId || defs.wallId;
  let floorId = styleSrc?.previewFloorId || styleSrc?.floorId || state?.floorId || shell?.defaultFloorId || defs.floorId;
  let skyId = styleSrc?.previewSkyId || styleSrc?.skyId || state?.skyId || shell?.defaultSkyId || defs.skyId;
  if (prev?.type === 'wall' && prev.itemId) wallId = prev.itemId;
  if (prev?.type === 'floor' && prev.itemId) floorId = prev.itemId;
  if (prev?.type === 'sky' && prev.itemId) skyId = prev.itemId;
  return { wallId, floorId, skyId };
}

function renderHouseForegroundProp(prop, ctx = {}) {
  if (!prop) return '';
  const {
    state,
    showInteractive = true,
    decorMode = false,
    justUpgradedSpot = null,
    roomFx = {},
    blanketColor,
    bathColor,
    playing = false,
    beforeHitMarkup = '',
    overlayMarkup = '',
    skipDefaultHitBoxes = false,
    omitHitBoxIds = null,
    skipDecorHitBox = false,
  } = ctx;

  const isSpot = Boolean(prop.spotId);
  const effectiveTier = isSpot ? getEffectiveSpotTier(state, prop.spotId) : 0;
  const isPreview = Boolean(
    isSpot &&
      (state?.spots?.[prop.spotId]?.isPreview ||
        (state?.ui?.preview?.type === 'decor' && state.ui.preview.spotId === prop.spotId))
  );
  const fgCtx = {
    state,
    roomFx,
    ...roomFx,
    decorMode,
    showInteractive,
    interactive: showInteractive,
    isPreview,
    part: prop.part,
    blanketColor,
    bathColor,
    playing,
  };

  let artMarkup = isSpot
    ? renderForegroundSpotTier(prop.spotId, effectiveTier, fgCtx)
    : renderFixedAccentPropSvg(prop.id, fgCtx);

  let hoistedFxHits = '';
  if (showInteractive && typeof artMarkup === 'string' && artMarkup.includes('toggle-room-fx')) {
    const fxMatches = [];
    artMarkup = artMarkup.replace(/<rect\b[^>]*data-action="toggle-room-fx"[^>]*\/>/g, (m) => {
      fxMatches.push(m);
      return '';
    });
    hoistedFxHits = fxMatches.join('\n');
  }

  let hitMarkup = '';
  if (decorMode && isSpot && !skipDecorHitBox) {
    const hb = prop.hitBox || { x: prop.x, y: prop.y, w: prop.w, h: prop.h };
    hitMarkup = renderLayoutHitBoxRect(hb, {
      type: 'tap-spot',
      spotId: prop.spotId,
      label: `Customize ${prop.spotId}`,
    });
  } else if (showInteractive && !skipDefaultHitBoxes) {
    if (Array.isArray(prop.hitBoxes) && prop.hitBoxes.length > 0) {
      const omitSet =
        omitHitBoxIds instanceof Set
          ? omitHitBoxIds
          : Array.isArray(omitHitBoxIds) && omitHitBoxIds.length > 0
            ? new Set(omitHitBoxIds)
            : null;
      hitMarkup = prop.hitBoxes
        .filter((hb) => !(omitSet && hb?.id && omitSet.has(hb.id)))
        .map((hb) => renderLayoutHitBoxRect(hb))
        .join('\n');
    } else if (prop.hitBox && prop.action) {
      hitMarkup = renderLayoutHitBoxRect(prop.hitBox, prop.action);
    }
  }

  const spotClasses = isSpot
    ? ` room-spot spot-${prop.spotId}${justUpgradedSpot === prop.spotId ? ' just-upgraded' : ''}${isPreview ? ' is-previewing' : ''}`
    : '';
  const isDepth = prop.layer === 'depth' && Number.isFinite(Number(prop.depthY));
  const outerClass = isDepth
    ? `depth-furniture-prop prop-${prop.id}${spotClasses}`
    : `base-furniture-prop prop-${prop.id}${spotClasses}`;
  const depthAttr = isDepth ? ` data-depth-y="${f1(prop.depthY)}"` : '';
  const spotAttr = isSpot ? ` data-spot-id="${prop.spotId}"` : '';
  const rawTitle =
    prop.action?.label ||
    (isSpot ? HOUSE_SPOT_ANCHORS[prop.spotId]?.shortLabel : '') ||
    (Array.isArray(prop.hitBoxes) && prop.hitBoxes[0]?.label) ||
    '';
  const titleMarkup =
    rawTitle && !(typeof artMarkup === 'string' && artMarkup.includes('<title>'))
      ? `<title>${escSvgText(rawTitle, 64)}</title>`
      : '';

  return `<g class="${outerClass}"${depthAttr}${spotAttr}>
    ${titleMarkup}
    ${artMarkup}
    ${beforeHitMarkup}
    ${hitMarkup}
    ${overlayMarkup}
    ${hoistedFxHits}
  </g>`;
}

function embedHouseGiftParcel(gift, x, y, scale = 0.38) {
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
    <g class="counter-gift-parcel" transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      <g pointer-events="none">${sized}</g>
      <rect class="room-hitbox-rect" x="6" y="8" width="108" height="98" rx="14" fill="transparent"
            data-action="tap-counter-gift" role="button" tabindex="0" aria-label="Open Wrapped Gift Parcel" style="cursor:pointer"/>
    </g>
  `;
}

// ============================================================================
// 0. IDEMPOTENT GPU-ONLY HOUSE ROOM ANIMATION & ACCESSIBILITY STYLES
// ============================================================================

const HOUSE_ROOM_STYLE_CSS = `
  .room-diorama-svg {
    contain: layout style;
  }
  .room-diorama-svg .room-hitbox-rect {
    outline: none;
    transition: stroke-opacity 0.16s ease, fill-opacity 0.16s ease;
  }
  .room-diorama-svg .room-hitbox-rect:hover {
    stroke: #FFF7D6;
    stroke-width: 1.5px;
    stroke-opacity: 0.42;
  }
  .room-diorama-svg .room-hitbox-rect:focus-visible {
    stroke: #FFE27A;
    stroke-width: 2.2px;
    stroke-opacity: 0.92;
  }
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
    0%   { transform: scale3d(0.94, 0.92, 1) rotate(-2deg); opacity: 0.85; }
    50%  { transform: scale3d(1.04, 1.07, 1) rotate(1.5deg); opacity: 1; }
    100% { transform: scale3d(0.97, 1.02, 1) rotate(-1deg); opacity: 0.92; }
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
    35%  { opacity: 0.76; }
    100% { transform: translate3d(2px, -11px, 0) scale(1.06); opacity: 0; }
  }
  @keyframes hcr-house-bubble {
    0%   { transform: translate3d(0px, 3px, 0) scale(0.82); opacity: 0; }
    30%  { opacity: 0.84; }
    100% { transform: translate3d(-2px, -12px, 0) scale(1.1); opacity: 0; }
  }
  @keyframes hcr-house-focus {
    0%, 100% { transform: scale(0.96); opacity: 0.62; }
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
    body = `
      <ellipse cx="0" cy="0" rx="9.5" ry="3.8" fill="#7D523C" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-6 0 C-4 -3.5 4 -3.5 6 0" fill="#96654B" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="0.5" cy="-2.2" rx="2.1" ry="1.3" fill="#F2C878" stroke="${INK}" stroke-width="1"/>
    `;
  } else if (st === 1) {
    body = `
      <ellipse cx="0" cy="0" rx="8" ry="3" fill="#7D523C" stroke="${INK}" stroke-width="1.3"/>
      <path d="M0 0 Q-0.5 -7 0 -12" fill="none" stroke="#4D9E4A" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M0 -9 C-7 -10 -9 -15 -3 -16 C0 -15 1 -12 0 -9 Z" fill="${theme.leaf}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0 -10 C7 -11 9 -16 3 -17 C0 -16 -1 -13 0 -10 Z" fill="#8AE07E" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    `;
  } else if (st === 2) {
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
    const trunkOrStems =
      theme.kind === 'bonsai'
        ? `<path d="M-2 0 C-3 -7 3 -11 -1 -18 M0 -11 C5 -13 8 -16 9 -19 M-1 -13 C-6 -15 -8 -17 -9 -20" fill="none" stroke="#8C593D" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M0 0 C-3 -8 -7 -15 -9 -21 M0 0 L0 -25 M0 0 C3 -8 7 -14 9 -20" fill="none" stroke="#479646" stroke-width="2.2" stroke-linecap="round"/>`;
    const sparkle =
      opts.showHarvestSparkle === false
        ? ''
        : `<g transform="translate(12, -28)" pointer-events="none">
             <path d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z" fill="#FFE46E" stroke="${INK}" stroke-width="0.8"/>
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
  const scale = Number.isFinite(Number(opts.scale)) ? Number(opts.scale) : 0.88;

  return `
    <g class="room-prop living-bouquet-prop" transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      <g pointer-events="none">
        <ellipse cx="0" cy="2" rx="10" ry="3.2" fill="${SHADOW}"/>
        <g class="hcr-bloom-sway">
          <path d="M-2 -11 L-7 -21 M0 -11 L0 -24 M2 -11 L7 -20" fill="none" stroke="#479646" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="-6" cy="-14" rx="4.5" ry="2.4" transform="rotate(-28 -6 -14)" fill="${theme.leaf}" stroke="${INK}" stroke-width="1.2"/>
          <ellipse cx="6" cy="-14" rx="4.5" ry="2.4" transform="rotate(28 6 -14)" fill="#88DE7C" stroke="${INK}" stroke-width="1.2"/>
          <g transform="translate(-7, -19)">${renderSingleBloomHead(theme, 0.76)}</g>
          <g transform="translate(7, -18)">${renderSingleBloomHead(theme, 0.76)}</g>
          <g transform="translate(0, -22)">${renderSingleBloomHead(theme, 0.92)}</g>
        </g>
        <path d="M-6 -12 L6 -12 L8 -2 C8 1.5 5 3 0 3 C-5 3 -8 1.5 -8 -2 Z" fill="${theme.vase}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="-7" y="-14" width="14" height="3" rx="1.4" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.4"/>
        <line x1="-5.5" y1="-8" x2="5.5" y2="-8" stroke="${theme.ribbon}" stroke-width="2"/>
        <circle cx="0" cy="-8" r="1.8" fill="${theme.ribbon}" stroke="${INK}" stroke-width="1"/>
        <path d="M-4.5 -6 L-4.5 0" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
      </g>
      ${
        interactive
          ? `<rect class="room-hitbox-rect" x="-16" y="-32" width="32" height="38" rx="6" fill="transparent"
                   data-action="tap-room-bouquet" data-flower-id="${escSvgText(flowerId)}"${roomAttr}
                   role="button" tabindex="0" aria-label="Fresh ${escSvgText(theme.name)} Bouquet" style="cursor:pointer"/>`
          : ''
      }
    </g>
  `;
}

// ============================================================================
// 2. ROOM A: CINEMA LIVING ROOM (living)
// ============================================================================

const BLANKET_TINTS = {
  rose: { tint: '#FF94B2', stripe: '#FFD9E5' },
  sage: { tint: '#92D492', stripe: '#E4F7E2' },
  butter: { tint: '#FFD658', stripe: '#FFF6CC' },
  lavender: { tint: '#B89AF6', stripe: '#EFE6FF' },
};

function renderWallSpotsLayer(roomId, wallSpots, wallCtx, state, extraWallMarkup = '') {
  const fixedWindows = renderRoomFixedWallWindows(roomId, wallCtx);
  const spotsMarkup = (Array.isArray(wallSpots) ? wallSpots : [])
    .map((spot) => {
      const effectiveTier = getEffectiveSpotTier(state, spot.id);
      return renderWallSpotTier(spot.id, effectiveTier, {
        ...wallCtx,
        isPreview: Boolean(
          state?.spots?.[spot.id]?.isPreview ||
            (state?.ui?.preview?.type === 'decor' && state.ui.preview.spotId === spot.id)
        ),
        justUpgraded: state?.ui?.justUpgradedSpot === spot.id,
      });
    })
    .join('\n');
  return `<g id="room-layer-wall-spots" class="room-layer room-layer-wall-spots" aria-label="${escSvgText(`${roomId} wall decor`, 40)}">
    ${fixedWindows}
    ${spotsMarkup}
    ${extraWallMarkup}
  </g>`;
}

function renderLivingRoomBody({
  state,
  lighting,
  uid,
  layout,
  roomStyle,
  spotTiers,
  roomFx,
  weather,
  localHour,
  livingHome,
  scrapbook,
  avatarStageMarkup,
  petStageMarkup,
}) {
  const decorMode = state?.ui?.activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrack && activeTrack !== 'track_none');
  const houseLiving = state?.house?.living || {};
  const tv = houseLiving.tv || {};
  const hasVideo = Boolean(tv.videoId);
  const fireplaceOn = houseLiving.fireplaceOn !== false;
  const blanketKey = String(houseLiving.blanketColor || 'cream');
  const blanketTint =
    blanketKey !== 'cream' && blanketKey !== 'blush' ? BLANKET_TINTS[blanketKey] || null : null;
  const bouquetFlowerId = state?.house?.garden?.bouquets?.living || '';

  const tvRect = getLivingTvScreenRectFromLayout();
  const wallSpots = getWallSpotsForRoom('living');
  const wallCtx = {
    state,
    roomFx,
    ...roomFx,
    decorMode,
    showInteractive,
    interactive: showInteractive,
    fireplaceOn,
    tv,
  };

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const preProps = getPreStagePropsForRoom('living');
  const rawDepthProps = getDepthPropsForRoom('living');

  const prePropsMarkup = preProps
    .map((prop) =>
      renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        blanketColor: blanketKey,
        omitHitBoxIds: prop.id === 'living_sofa_base' ? ['living_popcorn', 'living_wordle'] : null,
      })
    )
    .join('\n');

  const depthItems = rawDepthProps.map((prop) => {
    let overlayMarkup = '';
    if (prop.id === 'living_sofa_back') {
      const tintStrip = blanketTint
        ? `<g class="living-blanket-tint" pointer-events="none">
             <path d="M225 350 C235 348 251 348 259 354 L261 395 C249 398 234 398 225 394 Z"
                   fill="${blanketTint.tint}" fill-opacity="0.34"/>
             <line x1="227" y1="364" x2="258" y2="364" stroke="${blanketTint.stripe}" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.62"/>
             <line x1="227" y1="378" x2="258" y2="378" stroke="${blanketTint.stripe}" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.62"/>
           </g>`
        : '';
      const blanketHit = showInteractive
        ? `<rect class="room-hitbox-rect" x="222" y="350" width="42" height="50" rx="6" fill="transparent"
                 data-action="cycle-blanket-color" role="button" tabindex="0" aria-label="Change Throw Blanket Color" style="cursor:pointer"/>`
        : '';
      const sofaBaseProp = preProps.find((p) => p.id === 'living_sofa_base');
      const hoistedSofaGameHits = showInteractive && Array.isArray(sofaBaseProp?.hitBoxes)
        ? sofaBaseProp.hitBoxes
            .filter((hb) => hb.id === 'living_popcorn' || hb.id === 'living_wordle')
            .map((hb) => renderLayoutHitBoxRect(hb))
            .join('\n')
        : '';
      overlayMarkup = `${tintStrip}${blanketHit}${hoistedSofaGameHits}`;
    } else if (prop.id === 'living_hifi_jukebox' && isPlayingMusic) {
      overlayMarkup = renderFloatingMusicNotes(prop.x + 24, prop.y - 6);
    }

    return {
      depthY: prop.depthY,
      markup: renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        blanketColor: blanketKey,
        playing: isPlayingMusic,
        overlayMarkup,
      }),
    };
  });

  const safeTitle = escSvgText(tv.title || 'Watch Together', 26);
  const tvScreenOverlay = hasVideo
    ? `<g class="living-tv-svg-fallback" pointer-events="none">
         <rect x="${f1(tvRect.x + 6)}" y="${f1(tvRect.y + tvRect.h - 24)}" width="${f1(tvRect.w - 12)}" height="18" rx="5" fill="#181320" fill-opacity="0.72"/>
         ${
           tv.playing !== false
             ? `<g transform="translate(${f1(tvRect.x + 14)}, ${f1(tvRect.y + tvRect.h - 10)})"><g class="hcr-tv-eq"><rect x="0" y="-8" width="2.6" height="8" rx="1" fill="#8CE28A"/></g></g>
                <g transform="translate(${f1(tvRect.x + 18.5)}, ${f1(tvRect.y + tvRect.h - 10)})"><g class="hcr-tv-eq-b"><rect x="0" y="-11" width="2.6" height="11" rx="1" fill="#FFE27A"/></g></g>
                <g transform="translate(${f1(tvRect.x + 23)}, ${f1(tvRect.y + tvRect.h - 10)})"><g class="hcr-tv-eq-c"><rect x="0" y="-9" width="2.6" height="9" rx="1" fill="#FF94B2"/></g></g>`
             : `<circle cx="${f1(tvRect.x + 17)}" cy="${f1(tvRect.y + tvRect.h - 15)}" r="3" fill="#FFE27A"/>`
         }
         <text x="${f1(tvRect.x + 32)}" y="${f1(tvRect.y + tvRect.h - 12)}" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="8.5" font-weight="700" fill="#FFFDF7">${safeTitle}</text>
       </g>`
    : `<g class="living-tv-svg-fallback" pointer-events="none"></g>`;

  const extraWallMarkup = `
    ${tvScreenOverlay}
    ${renderWallCalendarProp(state, 44, 34, { scale: 0.62 })}
    ${renderQuestionJarProp(state, 340, 130, { shelf: false, scale: 0.72 })}
    ${renderLivingBouquetSvg(bouquetFlowerId, 368, 141, { roomId: 'living', interactive: showInteractive, scale: 0.72 })}
  `;

  const effWeather = weather ?? resolveEffectiveRoomWeather(state);
  const effLocalHour = localHour ?? resolveEffectiveLocalHour(state);
  const shellStyle = { ...roomStyle, weather: effWeather, localHour: effLocalHour };
  const richCtx = {
    lighting,
    uid,
    roomStyle: shellStyle,
    roomFx,
    showInteractive,
    decorMode,
    livingHome: livingHome ?? state?.livingHome ?? null,
    scrapbook: Array.isArray(scrapbook) ? scrapbook : (Array.isArray(state?.scrapbook) ? state.scrapbook : []),
    weather: effWeather,
    localHour: effLocalHour,
  };
  return `
    ${renderCachedSkyAndShell('living', shellStyle, lighting, uid, layout, spotTiers)}
    ${renderRoomRichWallAndWings('living', { ...richCtx, skipWallHits: true })}
    ${renderWallSpotsLayer('living', wallSpots, wallCtx, state, extraWallMarkup)}

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      ${renderRoomRichFloorRugs('living', richCtx)}
      ${prePropsMarkup}
      ${embedHouseGiftParcel(state?.counterGift, 142, 396, 0.38)}
    </g>
    ${buildSortedDepthStage([...actors, ...depthItems, ...getRoomRichDepthProps('living', richCtx)])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
    ${renderVolumetricLightLayer('living', lighting, uid, layout, { spotTiers, roomFx, weather: effWeather, localHour: effLocalHour })}
    ${renderRoomAtmosphereGrade('living', lighting, uid, { weather: effWeather, localHour: effLocalHour })}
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

function renderKitchenFridgeNotesOverlay(fridgeNotes) {
  const notes = Array.isArray(fridgeNotes) ? fridgeNotes.slice(0, KITCHEN_FRIDGE_NOTE_SLOTS.length) : [];
  if (!notes.length) return '';
  return `<g class="kitchen-fridge-notes-overlay" pointer-events="none">
    ${notes
      .map((n, idx) => {
        const [nx, ny, rot] = KITCHEN_FRIDGE_NOTE_SLOTS[idx];
        const col = STICKY_COLORS[n?.color] || STICKY_COLORS.butter;
        return `<g transform="translate(${nx}, ${ny}) rotate(${rot})">
          <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.5" fill="${col}" stroke="${INK}" stroke-width="1"/>
          <circle cx="0" cy="-4.2" r="1.2" fill="#E86A7C"/>
          ${
            n?.done
              ? `<path d="M-2.5 0.6 L-0.6 2.5 L2.9 -1.2" fill="none" stroke="#3F8E44" stroke-width="1.3" stroke-linecap="round"/>`
              : `<line x1="-3" y1="0" x2="3" y2="0" stroke="${INK}" stroke-width="0.9" opacity="0.55"/>
                 <line x1="-3" y1="2.4" x2="1.6" y2="2.4" stroke="${INK}" stroke-width="0.9" opacity="0.55"/>`
          }
        </g>`;
      })
      .join('')}
  </g>`;
}

function renderKitchenPlatedDishSvg(counterDish, showInteractive) {
  if (!counterDish || !(Number(counterDish.servingsLeft) > 0)) {
    return showInteractive
      ? `<rect class="room-hitbox-rect" x="120" y="298" width="44" height="24" rx="6" fill="transparent"
               data-action="open-cooking" role="button" tabindex="0" aria-label="Cutting Board: Open Couple Cookbook" style="cursor:pointer"/>`
      : '';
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
    foodArt = `
      <ellipse cx="0" cy="3" rx="15" ry="5.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="0" cy="0.5" rx="10" ry="3.4" fill="#E6A358" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="0" cy="-3" rx="9.5" ry="3.3" fill="#EEB066" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="0" cy="-6.5" rx="9" ry="3.2" fill="#F4BE76" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="0" cy="-9.5" r="3" fill="#F25C70" stroke="${INK}" stroke-width="1.2"/>
    `;
  }

  return `
    <g class="room-prop kitchen-counter-dish" transform="translate(142, 312)">
      <g pointer-events="none">
        <ellipse cx="0" cy="6" rx="17" ry="5" fill="${SHADOW}"/>
        ${foodArt}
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
        <g transform="translate(15, -13)">
          <rect x="-9" y="-6" width="18" height="11" rx="5.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
          <text x="0" y="2.2" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="7" font-weight="700" fill="${INK}">${servings}/4</text>
        </g>
      </g>
      ${
        showInteractive
          ? `<rect class="room-hitbox-rect" x="-22" y="-22" width="46" height="34" rx="6" fill="transparent"
                   data-action="eat-dish" role="button" tabindex="0" aria-label="Share Home-Cooked Dish (${servings} servings left)" style="cursor:pointer"/>`
          : ''
      }
    </g>
  `;
}

function renderKitchenRoomBody({
  state,
  lighting,
  uid,
  layout,
  roomStyle,
  spotTiers,
  roomFx,
  weather,
  localHour,
  livingHome,
  scrapbook,
  avatarStageMarkup,
  petStageMarkup,
}) {
  const decorMode = state?.ui?.activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;
  const bouquetFlowerId = state?.house?.garden?.bouquets?.kitchen || '';
  const houseKitchen = state?.house?.kitchen || {};
  const counterDish = houseKitchen.counterDish || null;

  const wallSpots = getWallSpotsForRoom('kitchen');
  const wallCtx = {
    state,
    roomFx,
    ...roomFx,
    decorMode,
    showInteractive,
    interactive: showInteractive,
  };

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const preProps = getPreStagePropsForRoom('kitchen');
  const rawDepthProps = getDepthPropsForRoom('kitchen');

  const prePropsMarkup = preProps
    .map((prop) =>
      renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
      })
    )
    .join('\n');

  const depthItems = rawDepthProps.map((prop) => {
    let overlayMarkup = '';
    if (prop.id === 'kitchen_island') {
      const bentoHit = showInteractive
        ? renderLayoutHitBoxRect(
            { x: prop.x + 6, y: prop.y, w: 38, h: 24, rx: 6 },
            {
              type: 'furniture-game',
              gameId: 'bentoPack',
              propId: 'kitchen_bento',
              label: 'Island Prep Corner: Play Bento Pack',
            }
          )
        : '';
      const dishMarkup = renderKitchenPlatedDishSvg(counterDish, showInteractive);
      const bouquetMarkup = renderLivingBouquetSvg(bouquetFlowerId, 198, 310, {
        roomId: 'kitchen',
        interactive: showInteractive,
        scale: 0.78,
      });
      overlayMarkup = `${bentoHit}${dishMarkup}${bouquetMarkup}`;
    } else if (prop.id === 'kitchen_breakfast_table' && showInteractive) {
      overlayMarkup = renderLayoutHitBoxRect(
        { x: prop.x + 34, y: prop.y + 2, w: 50, h: 26, rx: 6 },
        {
          type: 'furniture-game',
          gameId: 'bobaPop',
          propId: 'kitchen_boba',
          label: 'Boba Tea & Scones: Play Boba Pearl Pop',
        }
      );
    }

    return {
      depthY: prop.depthY,
      markup: renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        overlayMarkup,
      }),
    };
  });

  const extraWallMarkup = `
    ${renderKitchenFridgeNotesOverlay(houseKitchen.fridgeNotes)}
    ${renderWallCalendarProp(state, 63, 78, { scale: 0.76 })}
    ${renderQuestionJarProp(state, 320, 224, { shelf: true, scale: 0.72 })}
    <g class="kitchen-stove-steam" pointer-events="none">
      <g transform="translate(174, 174)">
        <g class="hcr-steam-drift"><path d="M0 5 C-3 0 3 -5 0 -11" fill="none" stroke="${CREAM_HI}" stroke-width="1.9" stroke-linecap="round" opacity="0.72"/></g>
      </g>
      <g transform="translate(192, 176)">
        <g class="hcr-steam-drift-b"><path d="M0 5 C3 0 -3 -5 0 -10" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.62"/></g>
      </g>
    </g>
  `;

  const effWeather = weather ?? resolveEffectiveRoomWeather(state);
  const effLocalHour = localHour ?? resolveEffectiveLocalHour(state);
  const shellStyle = { ...roomStyle, weather: effWeather, localHour: effLocalHour };
  const richCtx = {
    lighting,
    uid,
    roomStyle: shellStyle,
    roomFx,
    showInteractive,
    decorMode,
    livingHome: livingHome ?? state?.livingHome ?? null,
    scrapbook: Array.isArray(scrapbook) ? scrapbook : (Array.isArray(state?.scrapbook) ? state.scrapbook : []),
    weather: effWeather,
    localHour: effLocalHour,
  };
  return `
    ${renderCachedSkyAndShell('kitchen', shellStyle, lighting, uid, layout, spotTiers)}
    ${renderRoomRichWallAndWings('kitchen', { ...richCtx, skipWallHits: true })}
    ${renderWallSpotsLayer('kitchen', wallSpots, wallCtx, state, extraWallMarkup)}

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      ${renderRoomRichFloorRugs('kitchen', richCtx)}
      ${prePropsMarkup}
      ${embedHouseGiftParcel(state?.counterGift, 222, 356, 0.36)}
    </g>
    ${buildSortedDepthStage([...actors, ...depthItems, ...getRoomRichDepthProps('kitchen', richCtx)])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
    ${renderVolumetricLightLayer('kitchen', lighting, uid, layout, { spotTiers, roomFx, weather: effWeather, localHour: effLocalHour })}
    ${renderRoomAtmosphereGrade('kitchen', lighting, uid, { weather: effWeather, localHour: effLocalHour })}
  `;
}

// ============================================================================
// 4. ROOM C: DUAL-DESK COUPLE STUDIO OFFICE (office)
// ============================================================================

const DESK_FINISHES = {
  oak: { tint: '' },
  cream: { tint: '#FFFDF7' },
  walnut: { tint: '#6E452E' },
  blush: { tint: '#F6B8C8' },
  sage: { tint: '#A8CFA0' },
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
      <rect x="-32" y="-14" width="11" height="11" rx="1.8" fill="#FFE680" stroke="${INK}" stroke-width="1.1"/>
      <rect x="-18" y="-14" width="11" height="11" rx="1.8" fill="#FFB6C8" stroke="${INK}" stroke-width="1.1"/>
      <rect x="-32" y="0" width="11" height="11" rx="1.8" fill="#BCE8C2" stroke="${INK}" stroke-width="1.1"/>
      <rect x="6" y="-14" width="22" height="24" rx="2.5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
      <rect x="6" y="-14" width="22" height="6.5" rx="1.8" fill="#E87A88" stroke="${INK}" stroke-width="1.1"/>
    `;
  } else if (item === 'mini_vinyls') {
    inner = `
      <rect x="-33" y="-12" width="18" height="18" rx="2" fill="#FF9EB2" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-24" cy="-3" r="4.8" fill="#2E2A32"/>
      <rect x="-10" y="-14" width="18" height="18" rx="2" fill="#9BD6F4" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-1" cy="-5" r="4.8" fill="#2E2A32"/>
      <rect x="13" y="-11" width="18" height="18" rx="2" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="22" cy="-2" r="4.8" fill="#2E2A32"/>
    `;
  } else if (item === 'fairy_postcards') {
    inner = `
      <path d="M-34 -11 Q0 -1 34 -11" fill="none" stroke="${INK}" stroke-width="1.2"/>
      ${[-24, -12, 0, 12, 24].map((bx) => `<circle cx="${bx}" cy="${bx === 0 ? -5 : -8}" r="2.2" fill="#FFE47A" stroke="${INK}" stroke-width="0.9"/>`).join('')}
      <rect x="-26" y="-1" width="14" height="11" rx="1.6" transform="rotate(-5 -19 4)" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
      <rect x="-5" y="0" width="14" height="11" rx="1.6" transform="rotate(5 2 5)" fill="#FAD4DC" stroke="${INK}" stroke-width="1.1"/>
      <rect x="15" y="-1" width="14" height="11" rx="1.6" transform="rotate(-4 22 4)" fill="#CBEAC2" stroke="${INK}" stroke-width="1.1"/>
    `;
  } else {
    inner = `
      <path d="M-28 0 A8 8 0 0 1 -12 0" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
      <ellipse cx="-28" cy="2.5" rx="2.6" ry="4.2" fill="#FF9EB2" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="-12" cy="2.5" rx="2.6" ry="4.2" fill="#FF9EB2" stroke="${INK}" stroke-width="1.2"/>
      <rect x="-1" y="-13" width="14" height="17" rx="1.8" transform="rotate(-5 6 -4)" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <rect x="1.5" y="-10.5" width="9" height="8.5" fill="#BCE4FA"/>
      <rect x="16" y="-12" width="14" height="17" rx="1.8" transform="rotate(6 23 -3)" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <rect x="18.5" y="-9.5" width="9" height="8.5" fill="#FAD2DC"/>
    `;
  }

  return `
    <g class="office-desk-pegboard" transform="translate(${f1(cx)}, ${f1(cy)})" pointer-events="none">
      <rect x="-39" y="-21" width="78" height="40" rx="5" fill="#F8EFE2" fill-opacity="0.94" stroke="${INK}" stroke-width="1.7"/>
      ${inner}
    </g>
  `;
}

function renderCustomDeskTech(techId) {
  if (techId === 'dual_monitors') {
    return `
      <rect x="-5" y="-7" width="10" height="7" fill="#D5C8B8" stroke="${INK}" stroke-width="1.3"/>
      <rect x="-30" y="-26" width="28" height="19" rx="2.8" transform="rotate(3 -16 -16)" fill="#FFF9EE" stroke="${INK}" stroke-width="1.6"/>
      <rect x="-27.5" y="-23.5" width="23" height="14" rx="1.4" transform="rotate(3 -16 -16)" fill="#3F4D72"/>
      <rect x="0" y="-26" width="30" height="19" rx="2.8" transform="rotate(-3 15 -16)" fill="#FFF9EE" stroke="${INK}" stroke-width="1.6"/>
      <rect x="2.5" y="-23.5" width="25" height="14" rx="1.4" transform="rotate(-3 15 -16)" fill="#5874A8"/>
    `;
  }
  if (techId === 'cozy_laptop') {
    return `
      <rect x="-16" y="-3.5" width="32" height="3.5" rx="1.4" fill="#D9A16C" stroke="${INK}" stroke-width="1.3"/>
      <polygon points="-13,-3.5 13,-3.5 16,-20 -10,-20" fill="#FAD4DC" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="-10.5,-5.5 11.5,-5.5 13.5,-17.5 -8.5,-17.5" fill="#465884"/>
      <circle cx="2" cy="-11.5" r="2.8" fill="#FFE488"/>
    `;
  }
  if (techId === 'retro_mac') {
    return `
      <rect x="-13" y="-26" width="26" height="24" rx="3.5" fill="#F5EAD6" stroke="${INK}" stroke-width="1.7"/>
      <rect x="-9.5" y="-22.5" width="19" height="13" rx="2" fill="#5A8C78" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="-3.5" cy="-17" r="1.1" fill="#FFFDF7"/>
      <circle cx="3.5" cy="-17" r="1.1" fill="#FFFDF7"/>
      <path d="M-2.5 -14 Q0 -11.5 2.5 -14" fill="none" stroke="#FFFDF7" stroke-width="1.2" stroke-linecap="round"/>
    `;
  }
  if (techId === 'art_tablet') {
    return `
      <polygon points="-18,-2 18,-2 14,-19 -14,-19" fill="#3B3E4C" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="-14.5,-4 14.5,-4 11.5,-16.5 -11.5,-16.5" fill="#FFF6EE"/>
      <circle cx="-3.5" cy="-10" r="4" fill="#FFB2C6"/>
      <circle cx="3" cy="-10.5" r="3" fill="#9BD8F6"/>
      <line x1="12" y1="-14" x2="20" y2="-3" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  return `
    <rect x="-4.5" y="-7" width="9" height="7" rx="1.4" fill="#E6D8C8" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="0" cy="0" rx="9" ry="2.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.2"/>
    <rect x="-20" y="-27" width="40" height="22" rx="3.5" fill="#FFF9EE" stroke="${INK}" stroke-width="1.7"/>
    <rect x="-17" y="-24" width="34" height="16" rx="1.8" fill="#4E6294"/>
    <circle cx="8" cy="-18" r="3.4" fill="#FFE488"/>
    <path d="M-17 -12 Q-5 -17 5 -13 Q12 -10 17 -13.5 L17 -8 L-17 -8 Z" fill="#88C8B8"/>
  `;
}

function renderCustomDeskLamp(lampId) {
  if (lampId === 'mushroom_glow') {
    return `
      <circle cx="0" cy="-11" r="14" fill="#FFE294" fill-opacity="0.34"/>
      <path d="M-4.5 0 L-2.6 -9 L2.6 -9 L4.5 0 Z" fill="#FAD2DC" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-10.5 -9 C-10.5 -18.5 10.5 -18.5 10.5 -9 Z" fill="#FF9EB4" stroke="${INK}" stroke-width="1.5"/>
    `;
  }
  if (lampId === 'lightbar') {
    return `
      <polygon points="-12,-21 12,-21 19,0 -19,0" fill="#FFE89E" fill-opacity="0.22"/>
      <line x1="0" y1="0" x2="0" y2="-21" stroke="#464A56" stroke-width="2"/>
      <rect x="-13" y="-23" width="26" height="3" rx="1.5" fill="#464A56" stroke="${INK}" stroke-width="1.2"/>
    `;
  }
  if (lampId === 'sunset_lamp') {
    return `
      <circle cx="0" cy="-16" r="15" fill="#FF9E7D" fill-opacity="0.36"/>
      <rect x="-4.5" y="-2" width="9" height="2.8" rx="1.1" fill="#463E42" stroke="${INK}" stroke-width="1.2"/>
      <line x1="0" y1="-2" x2="0" y2="-10" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="0" cy="-13.5" r="4.8" fill="#FF8466" stroke="${INK}" stroke-width="1.4"/>
    `;
  }
  return `
    <circle cx="0" cy="-10" r="13" fill="#FFE494" fill-opacity="0.32"/>
    <ellipse cx="0" cy="0" rx="5.8" ry="2" fill="#D9A34E" stroke="${INK}" stroke-width="1.2"/>
    <path d="M0 0 L0 -12.5 L-2.5 -15" fill="none" stroke="#D9A34E" stroke-width="2" stroke-linecap="round"/>
    <path d="M-9 -11.5 L5 -11.5 L2.5 -17 L-6.5 -17 Z" fill="#4FA866" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  `;
}

function renderCustomDeskDrink(drinkId) {
  if (drinkId === 'iced_coffee') {
    return `
      <path d="M-4 -9 L4 -9 L3 1 L-3 1 Z" fill="#E6C29C" stroke="${INK}" stroke-width="1.2"/>
      <line x1="1" y1="-13.5" x2="-1" y2="-8" stroke="#7AC46A" stroke-width="1.4" stroke-linecap="round"/>
    `;
  }
  if (drinkId === 'boba_cup') {
    return `
      <path d="M-4.5 -8 L4.5 -8 L3.4 1 L-3.4 1 Z" fill="#F2C8A0" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-4.5 -8 C-4.5 -11.5 4.5 -11.5 4.5 -8 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="-1.3" cy="-1" r="0.9" fill="${INK}"/>
      <circle cx="1.3" cy="-1" r="0.9" fill="${INK}"/>
      <line x1="0" y1="-13.5" x2="0" y2="-8" stroke="#FF8CA4" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }
  if (drinkId === 'cat_teacup') {
    return `
      <ellipse cx="0" cy="1" rx="5.8" ry="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
      <path d="M-4.5 -6.5 L-3.5 -9 L-1.2 -6.5 L1.2 -6.5 L3.5 -9 L4.5 -6.5 L3.5 0 L-3.5 0 Z" fill="#FAD4DC" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    `;
  }
  if (drinkId === 'berry_smoothie') {
    return `
      <rect x="-4" y="-9" width="8" height="10" rx="2.2" fill="#FF9EB6" stroke="${INK}" stroke-width="1.2"/>
      <line x1="1.3" y1="-13.5" x2="0" y2="-9" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="-1.8" cy="-9" r="1.6" fill="#E85268"/>
    `;
  }
  return `
    <rect x="-4.5" y="-7.5" width="8.5" height="8" rx="2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
    <path d="M4 -5.5 C6.5 -5.5 6.5 -2 4 -2" fill="none" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="-0.2" cy="-6.8" rx="3.1" ry="1.1" fill="#7AC46A"/>
    <g transform="translate(0, -10)">
      <g class="hcr-steam-drift">
        <path d="M0 2 C-1.8 -1 1.8 -3 0 -5.5" fill="none" stroke="${CREAM_HI}" stroke-width="1.2" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

function renderCustomDeskBuddy(buddyId) {
  if (buddyId === 'monstera') {
    return `
      <circle cx="0" cy="-3.2" r="4" fill="#DCEFF8" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="-3" cy="-9" rx="3.5" ry="2.3" transform="rotate(-24 -3 -9)" fill="#58B85C" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="3" cy="-9.8" rx="3.5" ry="2.3" transform="rotate(22 3 -9.8)" fill="#7AD676" stroke="${INK}" stroke-width="1.1"/>
    `;
  }
  if (buddyId === 'mini_plush') {
    return `
      <ellipse cx="-2.2" cy="-10.5" rx="1.6" ry="3.4" transform="rotate(-12 -2.2 -10.5)" fill="#FAD4DC" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="2.2" cy="-10.5" rx="1.6" ry="3.4" transform="rotate(12 2.2 -10.5)" fill="#FAD4DC" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="0" cy="-5" r="4.8" fill="#FFF6EC" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="-1.6" cy="-5.4" r="0.8" fill="${INK}"/>
      <circle cx="1.6" cy="-5.4" r="0.8" fill="${INK}"/>
    `;
  }
  if (buddyId === 'lucky_cat') {
    return `
      <path d="M-4.5 0 L-4.5 -7 L-2.6 -10.5 L0 -8 L2.6 -10.5 L4.5 -7 L4.5 0 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <line x1="-4" y1="-2.8" x2="4" y2="-2.8" stroke="#E85D6E" stroke-width="1.6"/>
      <circle cx="0" cy="-1.8" r="1.3" fill="#FFE066" stroke="${INK}" stroke-width="0.8"/>
    `;
  }
  if (buddyId === 'couple_frame') {
    return `
      <rect x="-5.8" y="-10.5" width="11.6" height="10.5" rx="1.8" transform="rotate(-4 0 -5)" fill="#DFAA74" stroke="${INK}" stroke-width="1.3"/>
      <rect x="-4" y="-8.8" width="8" height="7" rx="1" transform="rotate(-4 0 -5)" fill="#FFF6EE"/>
      <circle cx="0" cy="-5.2" r="2" fill="#FF8AA4"/>
    `;
  }
  return `
    <path d="M-4.5 -5.5 L4.5 -5.5 L3.6 0 L-3.6 0 Z" fill="#E68A62" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="-2.2" cy="-7.2" r="2.6" fill="#6AC46A" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="2.2" cy="-7.2" r="2.6" fill="#88DE7C" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="0" cy="-9" r="2.8" fill="#78D272" stroke="${INK}" stroke-width="1.1"/>
  `;
}

function renderOfficeDeskTopOverlay(ownerRole, deskCfg, ownerName, showInteractive) {
  const isHer = ownerRole === 'her';
  const cx = isHer ? 286 : 114;
  const pegCx = isHer ? 330 : 70;
  const cfg = deskCfg || {};
  const finish = DESK_FINISHES[cfg.desk] || DESK_FINISHES.oak;
  const mat = MAT_STYLES[cfg.mat] || (isHer ? MAT_STYLES.sakura : MAT_STYLES.linen);
  const kb = KEYBOARD_STYLES[cfg.keyboard] || (isHer ? KEYBOARD_STYLES.berry_keys : KEYBOARD_STYLES.cream_mech);
  const pillFill = isHer ? '#FFD2DF' : '#FFE89E';
  const safeName = escSvgText(ownerName || (isHer ? 'Partner' : 'Host'), 12);

  return `
    <g class="office-personal-desk-overlay office-desk-${ownerRole}">
      ${renderCustomDeskPegboard(cfg.wall || (isHer ? 'fairy_postcards' : 'headphones_polaroids'), pegCx, 122)}
      <g transform="translate(${cx}, 212)" pointer-events="none">
        ${finish.tint ? `<rect x="-66" y="-5" width="132" height="10" rx="3" fill="${finish.tint}" fill-opacity="0.28"/>` : ''}
        <rect x="-34" y="-4" width="68" height="9" rx="2.5" fill="${mat.fill}" stroke="${mat.border}" stroke-width="1.2"/>
        ${mat.accent === 'stars' ? `<circle cx="-24" cy="0.5" r="1" fill="#FFE285"/><circle cx="22" cy="-0.5" r="1" fill="#FFE285"/>` : ''}
        ${mat.accent === 'grid' ? `<line x1="-18" y1="-3.5" x2="-18" y2="4.5" stroke="#8CC280" stroke-width="0.9"/><line x1="18" y1="-3.5" x2="18" y2="4.5" stroke="#8CC280" stroke-width="0.9"/>` : ''}
        <g transform="translate(0, -5)">
          ${renderCustomDeskTech(cfg.tech || (isHer ? 'cozy_laptop' : 'pastel_monitor'))}
        </g>
        ${kb.glow ? `<rect x="-15" y="-1.8" width="25" height="5" rx="1.8" fill="${kb.glow}" fill-opacity="0.45"/>` : ''}
        <rect x="-14" y="-2.2" width="23" height="4.4" rx="1.4" fill="${kb.body}" stroke="${INK}" stroke-width="1.1"/>
        <line x1="-11.5" y1="0" x2="6.5" y2="0" stroke="${kb.keys}" stroke-width="1.6" stroke-dasharray="2 1.1"/>
        <ellipse cx="15.5" cy="0" rx="3" ry="2" fill="${kb.mouse}" stroke="${INK}" stroke-width="1.1"/>
        <g transform="translate(${isHer ? 54 : -54}, -4)">
          ${renderCustomDeskLamp(cfg.lamp || (isHer ? 'mushroom_glow' : 'brass_banker'))}
        </g>
        <g transform="translate(${isHer ? -50 : 50}, -3)">
          ${renderCustomDeskDrink(cfg.drink || (isHer ? 'boba_cup' : 'matcha_mug'))}
        </g>
        <g transform="translate(${isHer ? 38 : -38}, -4)">
          ${renderCustomDeskBuddy(cfg.buddy || (isHer ? 'mini_plush' : 'succulent'))}
        </g>
        <g transform="translate(${isHer ? 44 : -44}, 15)">
          <rect x="-22" y="-5.8" width="44" height="11.6" rx="5.8" fill="${pillFill}" stroke="${INK}" stroke-width="1.3"/>
          <text x="0" y="2.5" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="6.8" font-weight="700" fill="${INK}">${safeName}</text>
        </g>
      </g>
      ${
        showInteractive
          ? `<rect class="room-hitbox-rect" x="${isHer ? 226 : 48}" y="100" width="126" height="122" rx="10" fill="transparent"
                   data-action="open-desk-designer" data-desk-owner="${ownerRole}" role="button" tabindex="0" aria-label="Customize ${safeName} Desk Setup" style="cursor:pointer"/>
             <rect class="room-hitbox-rect" x="${cx - 34}" y="222" width="68" height="66" rx="10" fill="transparent"
                   data-action="sit-seat" data-seat-id="seat_office_desks" role="button" tabindex="0" aria-label="Sit at ${safeName} Studio Desk" style="cursor:pointer"/>`
          : ''
      }
    </g>
  `;
}

function renderOfficeFocusClockProp(focusTimer, showInteractive, cx = 200, cy = 178) {
  const active = Boolean(focusTimer?.active);
  const modeLabel = focusTimer?.mode === 'break' ? 'BREAK' : active ? 'FOCUS' : '25:00';
  const badgeFill = active ? (focusTimer?.mode === 'break' ? '#BCEAC2' : '#FFE27A') : '#FFF9EE';

  return `
    <g class="room-prop office-focus-clock" transform="translate(${f1(cx)}, ${f1(cy)})">
      <g pointer-events="none">
        ${
          active
            ? `<g class="hcr-focus-pulse">
                 <circle cx="0" cy="0" r="18" fill="#FFE27A" fill-opacity="0.46"/>
               </g>
               <circle cx="0" cy="0" r="13.5" fill="none" stroke="#6FD68A" stroke-width="2.2"/>`
            : ''
        }
        <g transform="translate(0, 15)">
          <rect x="-16" y="-5" width="32" height="10" rx="5" fill="${badgeFill}" stroke="${INK}" stroke-width="1.3"/>
          <text x="0" y="2.2" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, sans-serif" font-size="6.4" font-weight="700" fill="${INK}">${modeLabel}</text>
        </g>
      </g>
      ${
        showInteractive
          ? `<rect class="room-hitbox-rect" x="-20" y="-18" width="40" height="40" rx="10" fill="transparent"
                   data-action="open-focus-timer" role="button" tabindex="0" aria-label="Open Shared Co-Op Pomodoro Focus Timer" style="cursor:pointer"/>`
          : ''
      }
    </g>
  `;
}

function renderOfficeRoomBody({
  state,
  lighting,
  uid,
  layout,
  roomStyle,
  spotTiers,
  roomFx,
  weather,
  localHour,
  livingHome,
  scrapbook,
  avatarStageMarkup,
  petStageMarkup,
}) {
  const decorMode = state?.ui?.activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrack && activeTrack !== 'track_none');
  const houseOffice = state?.house?.office || {};
  const hostName = state?.roleNames?.you || state?.playerName || 'Host';
  const partnerName = state?.roleNames?.her || state?.partnerName || 'Partner';
  const bouquetFlowerId = state?.house?.garden?.bouquets?.office || '';

  const wallSpots = getWallSpotsForRoom('office');
  const focusClock = wallSpots.find((s) => s.id === 'office_window')?.focusClock || { cx: 200, cy: 178 };
  const wallCtx = {
    state,
    roomFx,
    ...roomFx,
    decorMode,
    showInteractive,
    interactive: showInteractive,
  };

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const preProps = getPreStagePropsForRoom('office');
  const rawDepthProps = getDepthPropsForRoom('office');

  const prePropsMarkup = preProps
    .map((prop) => {
      if (prop.id === 'office_desks') {
        const desksOverlay = `
          ${renderOfficeDeskTopOverlay('you', houseOffice.desks?.you, hostName, showInteractive)}
          ${renderOfficeDeskTopOverlay('her', houseOffice.desks?.her, partnerName, showInteractive)}
        `;
        return renderHouseForegroundProp(prop, {
          state,
          roomFx,
          showInteractive,
          decorMode,
          justUpgradedSpot,
          skipDefaultHitBoxes: true,
          overlayMarkup: desksOverlay,
        });
      }
      return renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
      });
    })
    .join('\n');

  const depthItems = rawDepthProps.map((prop) => {
    let overlayMarkup = '';
    if (prop.id === 'office_bookcase') {
      const speakerHit = showInteractive
        ? renderLayoutHitBoxRect(
            { x: prop.x + 4, y: prop.y + 66, w: 34, h: 28, rx: 6 },
            { type: 'tap-jukebox', label: 'Toggle Studio Bookshelf Lo-Fi Speaker' }
          )
        : '';
      const notes = isPlayingMusic ? renderFloatingMusicNotes(prop.x + 22, prop.y + 56) : '';
      const bouquet = renderLivingBouquetSvg(bouquetFlowerId, prop.x + 50, prop.y + 4, {
        roomId: 'office',
        interactive: showInteractive,
        scale: 0.74,
      });
      overlayMarkup = `${speakerHit}${notes}${bouquet}`;
    } else if (prop.id === 'office_reading_nook' && showInteractive) {
      overlayMarkup = renderLayoutHitBoxRect(
        { x: prop.x + 58, y: prop.y + 18, w: 30, h: 36, rx: 6 },
        {
          type: 'furniture-game',
          gameId: 'cozyChess',
          propId: 'office_chess',
          label: 'Reading Nook Chess Stool: Play Cozy Chess',
        }
      );
    }

    return {
      depthY: prop.depthY,
      markup: renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        overlayMarkup,
      }),
    };
  });

  const extraWallMarkup = `
    ${renderQuestionJarProp(state, 70, 44, { shelf: true, scale: 0.72 })}
    ${renderWallCalendarProp(state, 330, 44, { scale: 0.72 })}
    ${renderOfficeFocusClockProp(houseOffice.focusTimer, showInteractive, focusClock.cx, focusClock.cy)}
  `;

  const effWeather = weather ?? resolveEffectiveRoomWeather(state);
  const effLocalHour = localHour ?? resolveEffectiveLocalHour(state);
  const shellStyle = { ...roomStyle, weather: effWeather, localHour: effLocalHour };
  const richCtx = {
    lighting,
    uid,
    roomStyle: shellStyle,
    roomFx,
    showInteractive,
    decorMode,
    livingHome: livingHome ?? state?.livingHome ?? null,
    scrapbook: Array.isArray(scrapbook) ? scrapbook : (Array.isArray(state?.scrapbook) ? state.scrapbook : []),
    weather: effWeather,
    localHour: effLocalHour,
  };
  return `
    ${renderCachedSkyAndShell('office', shellStyle, lighting, uid, layout, spotTiers)}
    ${renderRoomRichWallAndWings('office', { ...richCtx, skipWallHits: true })}
    ${renderWallSpotsLayer('office', wallSpots, wallCtx, state, extraWallMarkup)}

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      ${renderRoomRichFloorRugs('office', richCtx)}
      ${prePropsMarkup}
      ${embedHouseGiftParcel(state?.counterGift, 184, 348, 0.38)}
    </g>
    ${buildSortedDepthStage([...actors, ...depthItems, ...getRoomRichDepthProps('office', richCtx)])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
    ${renderVolumetricLightLayer('office', lighting, uid, layout, { spotTiers, roomFx, weather: effWeather, localHour: effLocalHour })}
    ${renderRoomAtmosphereGrade('office', lighting, uid, { weather: effWeather, localHour: effLocalHour })}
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

function renderBathTubToppingsAndSteam(bomb) {
  let toppings = '';
  if (bomb.kind === 'yuzu') {
    toppings = `
      <circle cx="218" cy="332" r="4.8" fill="#FFD24C" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="218" cy="332" r="2.1" fill="#FFF7C2"/>
      <circle cx="278" cy="334" r="4.6" fill="#FFD24C" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="250" cy="329" rx="3.8" ry="1.9" fill="#6AC46A" stroke="${INK}" stroke-width="0.9"/>
    `;
  } else if (bomb.kind === 'stars') {
    toppings = `
      <path d="M216 328 L217.2 331 L220.2 332.2 L217.2 333.4 L216 336.4 L214.8 333.4 L211.8 332.2 L214.8 331 Z" fill="#FFE46E" stroke="${INK}" stroke-width="0.85"/>
      <path d="M282 330 L283 332.5 L285.5 333.5 L283 334.5 L282 337 L281 334.5 L278.5 333.5 L281 332.5 Z" fill="#FFE46E" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="250" cy="334" r="3.2" fill="#FFFDF7" fill-opacity="0.85"/>
    `;
  } else {
    toppings = `
      <ellipse cx="216" cy="332" rx="4" ry="2.2" transform="rotate(-16 216 332)" fill="${bomb.accent}" stroke="${INK}" stroke-width="0.95"/>
      <ellipse cx="250" cy="335" rx="3.8" ry="2.1" transform="rotate(14 250 335)" fill="${bomb.accent}" stroke="${INK}" stroke-width="0.95"/>
      <ellipse cx="284" cy="331" rx="4" ry="2.2" transform="rotate(-12 284 331)" fill="${bomb.accent}" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="234" cy="329" r="3.2" fill="#FFFDF7" fill-opacity="0.82"/>
      <circle cx="268" cy="334" r="2.6" fill="#FFFDF7" fill-opacity="0.82"/>
    `;
  }

  return `
    <g class="bath-front-water-fx" pointer-events="none">
      ${toppings}
      <g transform="translate(214, 314)"><g class="hcr-steam-drift"><path d="M0 6 C-4 0 4 -6 0 -13" fill="none" stroke="${bomb.steam}" stroke-width="2.1" stroke-linecap="round"/></g></g>
      <g transform="translate(252, 310)"><g class="hcr-steam-drift-b"><path d="M0 6 C4 0 -4 -6 0 -13" fill="none" stroke="${bomb.steam}" stroke-width="2.1" stroke-linecap="round"/></g></g>
      <g transform="translate(286, 314)"><g class="hcr-bubble-rise"><circle cx="0" cy="0" r="2.9" fill="#FFFDF7" stroke="${bomb.rim}" stroke-width="0.95"/></g></g>
      <g transform="translate(234, 316)"><g class="hcr-bubble-rise-b"><circle cx="0" cy="0" r="2.3" fill="#FFFDF7" stroke="${bomb.rim}" stroke-width="0.95"/></g></g>
    </g>
  `;
}

function renderBathRoomBody({
  state,
  lighting,
  uid,
  layout,
  roomStyle,
  spotTiers,
  roomFx,
  weather,
  localHour,
  livingHome,
  scrapbook,
  avatarStageMarkup,
  petStageMarkup,
}) {
  const decorMode = state?.ui?.activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;
  const houseBath = state?.house?.bath || {};
  const candlesOn = houseBath.candlesOn !== false;
  const bomb = BATH_BOMB_STYLES[houseBath.activeBombId] || BATH_BOMB_STYLES.bomb_sakura;
  const bouquetFlowerId = state?.house?.garden?.bouquets?.bath || '';

  const wallSpots = getWallSpotsForRoom('bath');
  const candleLedge = wallSpots.find((s) => s.id === 'bath_window')?.candleLedge || { x: 348, y: 112, w: 44, h: 28 };
  const wallCtx = {
    state,
    roomFx,
    ...roomFx,
    decorMode,
    showInteractive,
    interactive: showInteractive,
    candlesOn,
  };

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const preProps = getPreStagePropsForRoom('bath');
  const rawDepthProps = getDepthPropsForRoom('bath');

  const prePropsMarkup = preProps
    .map((prop) => {
      if (prop.id === 'bath_tub_back') {
        const waterEllipse = `
          <ellipse class="bath-water-ellipse" cx="250" cy="332" rx="72" ry="14" fill="${bomb.water}" fill-opacity="0.72" stroke="${bomb.rim}" stroke-width="1.4" stroke-opacity="0.68" pointer-events="none"/>
        `;
        return renderHouseForegroundProp(prop, {
          state,
          roomFx,
          showInteractive,
          decorMode,
          justUpgradedSpot,
          bathColor: bomb.water,
          skipDecorHitBox: true,
          overlayMarkup: waterEllipse,
        });
      }
      return renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        bathColor: bomb.water,
      });
    })
    .join('\n');

  const depthItems = rawDepthProps.map((prop) => {
    let beforeHitMarkup = '';
    let overlayMarkup = '';
    if (prop.id === 'bath_tub_front') {
      beforeHitMarkup = renderBathTubToppingsAndSteam(bomb);
      if (showInteractive) {
        overlayMarkup = `<rect class="room-hitbox-rect" x="196" y="344" width="108" height="30" rx="8" fill="transparent"
                               data-action="open-spa-tub" role="button" tabindex="0" aria-label="Customize Aromatic Bath Bomb" style="cursor:pointer"/>`;
      }
    }
    return {
      depthY: prop.depthY,
      markup: renderHouseForegroundProp(prop, {
        state,
        roomFx,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        bathColor: bomb.water,
        beforeHitMarkup,
        overlayMarkup,
      }),
    };
  });

  const cx = candleLedge.x + candleLedge.w * 0.5;
  const cy = candleLedge.y + candleLedge.h * 0.4;
  const candleGlowMarkup = candlesOn
    ? `<g class="bath-candle-flames" pointer-events="none">
         <circle cx="${f1(cx)}" cy="${f1(cy)}" r="16" fill="#FFE494" fill-opacity="0.32"/>
         <g transform="translate(${f1(cx - 8)}, ${f1(cy + 2)})"><g class="hcr-flame-dance"><path d="M0 0 C-2 -2.6 -1.6 -6 0 -7.6 C1.6 -6 2 -2.6 0 0 Z" fill="#FFC845"/></g></g>
         <g transform="translate(${f1(cx + 8)}, ${f1(cy)})"><g class="hcr-flame-dance"><path d="M0 0 C-2 -2.6 -1.6 -6 0 -7.6 C1.6 -6 2 -2.6 0 0 Z" fill="#FFE072"/></g></g>
       </g>`
    : '';

  const extraWallMarkup = `
    ${candleGlowMarkup}
    ${renderLivingBouquetSvg(bouquetFlowerId, 46, 178, { roomId: 'bath', interactive: showInteractive, scale: 0.72 })}
    ${renderQuestionJarProp(state, 182, 74, { shelf: true, scale: 0.72 })}
    ${renderWallCalendarProp(state, 370, 70, { scale: 0.72 })}
  `;

  const effWeather = weather ?? resolveEffectiveRoomWeather(state);
  const effLocalHour = localHour ?? resolveEffectiveLocalHour(state);
  const shellStyle = { ...roomStyle, weather: effWeather, localHour: effLocalHour };
  const richCtx = {
    lighting,
    uid,
    roomStyle: shellStyle,
    roomFx,
    showInteractive,
    decorMode,
    livingHome: livingHome ?? state?.livingHome ?? null,
    scrapbook: Array.isArray(scrapbook) ? scrapbook : (Array.isArray(state?.scrapbook) ? state.scrapbook : []),
    weather: effWeather,
    localHour: effLocalHour,
  };
  return `
    ${renderCachedSkyAndShell('bath', shellStyle, lighting, uid, layout, spotTiers)}
    ${renderRoomRichWallAndWings('bath', { ...richCtx, skipWallHits: true })}
    ${renderWallSpotsLayer('bath', wallSpots, wallCtx, state, extraWallMarkup)}

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      ${renderRoomRichFloorRugs('bath', richCtx)}
      ${prePropsMarkup}
      ${embedHouseGiftParcel(state?.counterGift, 102, 356, 0.38)}
    </g>
    ${buildSortedDepthStage([...actors, ...depthItems, ...getRoomRichDepthProps('bath', richCtx)])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
    ${renderVolumetricLightLayer('bath', lighting, uid, layout, { spotTiers, roomFx, weather: effWeather, localHour: effLocalHour })}
    ${renderRoomAtmosphereGrade('bath', lighting, uid, { weather: effWeather, localHour: effLocalHour })}
  `;
}

// ============================================================================
// 6. CHALK ANCHORS, UPGRADE SPARKLES & SPOT THUMBNAILS
// ============================================================================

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
            <g class="chalk-anchor ${isActive ? 'is-active' : ''}" transform="translate(${spot.anchor.x}, ${spot.anchor.y})">
              <circle class="room-hitbox-rect" cx="0" cy="0" r="27" fill="transparent"
                      data-action="select-spot" data-spot-id="${spot.id}" role="button" tabindex="0" aria-label="Select ${label}" style="cursor:pointer"/>
              <g pointer-events="none">
                <circle class="hcr-chalk-ring" cx="0" cy="0" r="${isActive ? 23 : 20}" fill="${isActive ? '#FFE494' : CREAM_HI}" fill-opacity="${isActive ? '0.36' : '0.2'}" stroke="${isActive ? '#FFE494' : CREAM_HI}" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>
                <circle cx="0" cy="0" r="${isActive ? 15.5 : 13.5}" fill="${isActive ? '#FFF3C4' : CREAM_HI}" fill-opacity="0.92" stroke="${INK}" stroke-width="2" stroke-dasharray="${isActive ? 'none' : '4 3'}" stroke-linecap="round"/>
                <path d="M0 -6.2 C0.9 -2 2 -0.9 6.2 0 C2 0.9 0.9 2 0 6.2 C-0.9 2 -2 0.9 -6.2 0 C-2 -0.9 -0.9 -2 0 -6.2 Z" fill="${isActive ? '#E87A88' : '#F5C451'}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
                <g transform="translate(0, 24)">
                  <rect x="${-halfW}" y="-8.5" width="${pillW}" height="17" rx="8.5" fill="${isActive ? INK : '#FFF9EE'}" stroke="${INK}" stroke-width="1.8"/>
                  <text x="0" y="3.4" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, system-ui, sans-serif" font-size="9.5" font-weight="700" fill="${isActive ? '#FFF9EE' : INK}">${label}</text>
                </g>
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

export function renderHouseSpotArt(spotId, tier = 0) {
  return renderSpotThumbnailSvg(spotId, clampTier(tier));
}

export function renderHouseSpotThumbnail(spotId, tier = 0) {
  return renderSpotThumbnailSvg(spotId, clampTier(tier));
}

// ============================================================================
// 7. MAIN EXPORT: renderHouseRoomDiorama(state, opts)
// ============================================================================

export function renderHouseRoomDiorama(state, opts = {}, maybePetMarkup = '') {
  ensureHouseRoomStyles();
  ensureRoomDynamicStyles();
  ensureRoomRichStyles();
  ensureWallSpotStyles();

  const normalizedOpts =
    typeof opts === 'string'
      ? { avatarStageMarkup: opts, petStageMarkup: typeof maybePetMarkup === 'string' ? maybePetMarkup : '' }
      : opts || {};

  const rawRoomId = normalizedOpts.roomId || state?.activeRoomId || state?.roomId || 'living';
  const roomId = ['living', 'kitchen', 'office', 'bath'].includes(rawRoomId) ? rawRoomId : 'living';
  const lighting = normLighting(normalizedOpts.lighting || state?.lighting || 'day');
  const uid = normalizedOpts.uid || 'hcr';
  const layout = getRoomLayout(roomId);
  const weather = normalizedOpts.weather ?? resolveEffectiveRoomWeather(state);
  const localHour = normalizedOpts.localHour ?? resolveEffectiveLocalHour(state);
  const baseRoomStyle = normalizedOpts.roomStyle || resolveHouseRoomStyle(state, roomId);
  const roomStyle = { ...baseRoomStyle, weather, localHour };
  const livingHome = normalizedOpts.livingHome ?? state?.livingHome ?? null;
  const scrapbook = Array.isArray(normalizedOpts.scrapbook)
    ? normalizedOpts.scrapbook
    : (Array.isArray(state?.scrapbook) ? state.scrapbook : []);
  const spotTiers = normalizedOpts.spotTiers || buildSpotTiersMap(state);
  const roomFx = normalizedOpts.roomFx || resolveRoomFxState(state, roomId, layout);
  const fxAttrs = buildRootFxAttrs(roomId, state, roomFx);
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

  const bodyCtx = {
    state,
    lighting,
    uid,
    layout,
    roomStyle,
    spotTiers,
    roomFx,
    weather,
    localHour,
    livingHome,
    scrapbook,
    avatarStageMarkup,
    petStageMarkup,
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

  const shell = getRoomShell(roomId);
  const decorMode = activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const richHitsMarkup = showInteractive
    ? renderRoomRichInteractiveHits(roomId, {
        lighting,
        uid,
        roomStyle,
        roomFx,
        showInteractive,
        decorMode,
        livingHome,
        scrapbook,
        weather,
        localHour,
      })
    : '';

  return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-weather="${weather}" data-room="${roomId}" data-floor-fill="${shell?.floorFill || '#CFA06E'}"${fxAttrs ? ` ${fxAttrs}` : ''}>
    ${bodyMarkup}
    ${chalkAnchorsMarkup}
    ${justUpgradedSpot ? renderHouseUpgradeSparkles(justUpgradedSpot, roomId) : ''}
    ${richHitsMarkup}
  </svg>`;
}
