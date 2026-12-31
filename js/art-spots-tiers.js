// Second Home v24: Unified Spot Tier Barrel (14 back-wall spots + 11 foreground spots = 25 DECOR_SPOTS x 4 tiers)
// Routes any DECOR_SPOT id to the correct hand-inked cel-SVG module by spot id set.
// Strict Rules: Pure printable ASCII only (zero em-dashes, zero en-dashes, zero raw Unicode emojis).

import { renderWallSpotTier, renderWallSpotThumb, renderRoomFixedWallWindows } from './art-spots-wall.js';
import {
  renderForegroundSpotTier,
  renderForegroundSpotThumb,
  renderFixedAccentPropSvg,
  renderFixedAccentPropThumb,
  ensureForegroundSpotStyles,
  getForegroundSpotRect,
  getForegroundSpotBounds,
  getFixedAccentPropRect,
  FOREGROUND_SPOT_IDS,
  FIXED_ACCENT_PROP_IDS,
} from './art-spots-fg.js';

export {
  renderWallSpotTier,
  renderWallSpotThumb,
  renderRoomFixedWallWindows,
  renderForegroundSpotTier,
  renderForegroundSpotThumb,
  renderFixedAccentPropSvg,
  renderFixedAccentPropThumb,
  ensureForegroundSpotStyles,
  getForegroundSpotRect,
  getForegroundSpotBounds,
  getFixedAccentPropRect,
  FOREGROUND_SPOT_IDS,
  FIXED_ACCENT_PROP_IDS,
};

export const WALL_SPOT_IDS = [
  'spot_window',
  'spot_wall',
  'spot_hearth',
  'living_tv',
  'living_fireplace',
  'kitchen_fridge',
  'kitchen_range',
  'office_window',
  'patio_pergola',
  'patio_pond',
  'loft_skylight',
  'loft_shelf',
  'bath_vanity',
  'bath_window',
];

export const ALL_TIERED_SPOT_IDS = [...WALL_SPOT_IDS, ...FOREGROUND_SPOT_IDS];

const WALL_SPOT_SET = new Set(WALL_SPOT_IDS);
const FG_SPOT_SET = new Set(FOREGROUND_SPOT_IDS);

const FG_LAYOUT_ALIASES = {
  bakery_counter: 'spot_counter',
  bakery_lounge: 'spot_lounge',
  living_sofa_base: 'living_sofa',
  living_sofa_back: 'living_sofa',
  office_reading_nook: 'office_nook',
  garden_swing: 'patio_swing',
  garden_picnic_table: 'patio_picnic',
  loft_vinyl_console: 'loft_vinyl',
  loft_cloud_bed: 'loft_bed',
  bath_tub_back: 'bath_tub',
  bath_tub_front: 'bath_tub',
};

function clampTierValue(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

export function isWallSpotId(spotId) {
  return WALL_SPOT_SET.has(String(spotId || ''));
}

export function isForegroundSpotId(spotId) {
  const id = String(spotId || '');
  return FG_SPOT_SET.has(id) || Boolean(FG_LAYOUT_ALIASES[id]);
}

export function getSpotRenderLayer(spotId) {
  if (isWallSpotId(spotId)) return 'wall';
  if (isForegroundSpotId(spotId)) return 'foreground';
  return null;
}

export function renderSpotTier(spotId, tier, ctx = {}) {
  const id = String(spotId || '');
  const t = clampTierValue(tier);
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  try {
    if (isForegroundSpotId(id)) return renderForegroundSpotTier(id, t, safeCtx) || '';
    if (WALL_SPOT_SET.has(id)) return renderWallSpotTier(id, t, safeCtx) || '';
  } catch (err) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[art-spots-tiers] renderSpotTier failed', id, t, err);
  }
  return '';
}

function renderFallbackSpotThumb(tier) {
  const t = clampTierValue(tier);
  const pips = [0, 1, 2, 3]
    .map((i) => `<circle cx="${84 + i * 6}" cy="77" r="1.9" fill="${i <= t ? '#F2B84B' : '#EADCC6'}" stroke="#3B2820" stroke-width="0.8"/>`)
    .join('');
  return `<svg class="spot-thumb-svg" viewBox="0 0 110 86" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="104" height="80" rx="14" fill="#FFF9EE" stroke="#EADCC6" stroke-width="1.2"/>
    <path d="M55 30 C51 26 44 27 44 34 C44 40 51 44 55 48 C59 44 66 40 66 34 C66 27 59 26 55 30 Z" fill="#F6AEB6" stroke="#3B2820" stroke-width="1.6" stroke-linejoin="round"/>
    ${pips}
  </svg>`;
}

export function renderSpotThumbnailSvg(spotId, tier = 0) {
  const id = String(spotId || '');
  const t = clampTierValue(tier);
  try {
    if (isForegroundSpotId(id)) {
      const svg = renderForegroundSpotThumb(id, t);
      if (svg) return svg;
    } else if (WALL_SPOT_SET.has(id)) {
      const svg = renderWallSpotThumb(id, t);
      if (svg) return svg;
    }
  } catch (err) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[art-spots-tiers] renderSpotThumbnailSvg failed', id, t, err);
  }
  return renderFallbackSpotThumb(t);
}
