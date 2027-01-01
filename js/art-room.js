// Honeycrumb Nook v22: Studio Ghibli Painted Room Diorama Router & Bakery Interior
// Strict Rules: Pure printable ASCII only (zero em-dashes, en-dashes, or raw Unicode emojis).
// Strict Z-Order: Single #room-furniture-stage ALWAYS immediately precedes #room-depth-stage.

import { ROOM_SPOTS, WALLPAPERS, FLOORINGS, SKY_VIEWS, isDestinationId } from './catalog.js';
import { renderCounterGiftParcelSVG } from './rewards.js';
import { renderTravelDioramaBody } from './art-travel.js';
import {
  getRoomLayout,
  getRoomShell,
  getWallSpotsForRoom,
  getPreStagePropsForRoom,
  getDepthPropsForRoom,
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
import { ensureWallSpotStyles } from './art-spots-wall.js';
import {
  renderWallSpotTier,
  renderSpotThumbnailSvg,
} from './art-spots-tiers.js';
import {
  WORLD_BLEED,
  renderLayoutHitBoxRect,
  renderLayoutPropSprite,
  renderFloatingMusicNotes,
  renderBackgroundSwatchSVG,
  renderGardenDioramaBody,
  renderLoftDioramaBody,
  renderQuestionJarProp,
  renderWallCalendarProp,
  buildSortedDepthStage,
  extractDepthActors,
  resolveEffectiveRoomFx,
  resolveEffectiveRoomWeather,
  resolveEffectiveLocalHour,
  getRoomFxAttrs,
  buildSpotTiersMap,
  getEffectiveSpotTier,
  resolveEffectiveRoomStyle,
} from './art-room-scenes.js';
import {
  renderHouseRoomDiorama,
  renderHouseSpotThumbnail,
  renderLivingBouquetSvg,
  ensureHouseRoomStyles,
} from './art-house-rooms.js';

const BLEED_H = WORLD_BLEED.botY - WORLD_BLEED.topY;

export { renderBackgroundSwatchSVG };

const INK = '#4A352A';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';
const SHADOW = 'rgba(74,53,42,0.14)';

function clampTier(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

const VALID_HOUSE_ROOMS = new Set(['bakery', 'living', 'kitchen', 'office', 'garden', 'loft', 'bath']);

const ROOM_STYLE_DEFAULTS = {
  bakery: { wall: 'wall_honey_plaster', floor: 'floor_warm_oak', sky: 'sky_meadow' },
  living: { wall: 'wall_cottage_brick', floor: 'floor_warm_oak', sky: 'sky_meadow' },
  kitchen: { wall: 'wall_butter_gingham', floor: 'floor_terracotta_check', sky: 'sky_meadow' },
  office: { wall: 'wall_sage_botanical', floor: 'floor_white_birch', sky: 'sky_rainy' },
  garden: { wall: 'wall_sage_botanical', floor: 'floor_mossy_cobble', sky: 'sky_sakura' },
  loft: { wall: 'wall_starry_midnight', floor: 'floor_white_birch', sky: 'sky_rainy' },
  bath: { wall: 'wall_honey_plaster', floor: 'floor_white_birch', sky: 'sky_sakura' },
};

function resolveActiveRoomId(state) {
  const id = state?.activeRoomId || state?.roomId || 'bakery';
  if (VALID_HOUSE_ROOMS.has(id)) return id;
  return 'bakery';
}

function resolveRoomStyle(state, activeRoomId) {
  return resolveEffectiveRoomStyle(state, activeRoomId);
}

// ============================================================================
// BAKERY COUNTER DYNAMIC OVERLAYS: PARTNER TREAT, STICKY NOTE & GIFT PARCEL
// ============================================================================

function renderBakeryCounterPartnerTreat(treatId, showInteractive) {
  let dish = '';
  if (treatId === 'honey_pancakes') {
    dish = `
      <ellipse cx="0" cy="4" rx="11" ry="3.6" fill="#FFF7EB" stroke="${INK}" stroke-width="1.5"/>
      <rect x="-8" y="-2" width="16" height="4.5" rx="2.2" fill="#E29E54" stroke="${INK}" stroke-width="1.3"/>
      <rect x="-7" y="-5.5" width="14" height="4.2" rx="2.1" fill="#F5C47D" stroke="${INK}" stroke-width="1.3"/>
      <rect x="-3" y="-8.5" width="6" height="3.2" rx="1" fill="#FFE785" stroke="${INK}" stroke-width="1.1"/>
    `;
  } else if (treatId === 'shortcake_slice') {
    dish = `
      <ellipse cx="0" cy="4" rx="11" ry="3.6" fill="#FFF7EB" stroke="${INK}" stroke-width="1.5"/>
      <rect x="-8" y="-4" width="16" height="7" rx="1.5" fill="#FCE2AC" stroke="${INK}" stroke-width="1.4"/>
      <line x1="-7.5" y1="-0.5" x2="7.5" y2="-0.5" stroke="#E87A88" stroke-width="2"/>
      <circle cx="0" cy="-6" r="2.6" fill="#E86F7A" stroke="${INK}" stroke-width="1.1"/>
    `;
  } else if (treatId === 'butter_croissant') {
    dish = `
      <ellipse cx="0" cy="4" rx="11" ry="3.6" fill="#DFAA74" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-9 1 C-10 -4 -6 -8 0 -8 C6 -8 10 -4 9 1 C8 3.5 4 3.5 2 2 C0.5 0.8 -0.5 0.8 -2 2 C-4 3.5 -8 3.5 -9 1 Z" fill="#E6A358" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    `;
  } else {
    dish = `
      <ellipse cx="0" cy="4" rx="9.5" ry="3.2" fill="#E6C39A" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-6.5 -6 L6.5 -6 L5.6 2 C5.3 4.2 3 5 0 5 C-3 5 -5.3 4.2 -5.6 2 Z" fill="#FFF7EA" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="0" cy="-6" rx="6.5" ry="2.4" fill="#95C175" stroke="${INK}" stroke-width="1.3"/>
    `;
  }

  return `
    <g class="counter-treat" transform="translate(116, 264)">
      <g pointer-events="none">
        <g transform="translate(-2, -12)"><g class="hcr-steam"><path d="M0 4 C-2 0 2 -4 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.5" stroke-linecap="round"/></g></g>
        <g transform="translate(3, -13)"><g class="hcr-steam-b"><path d="M0 4 C2 0 -2 -4 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round"/></g></g>
        ${dish}
      </g>
      ${
        showInteractive
          ? `<rect class="room-hitbox-rect" x="-16" y="-18" width="32" height="28" rx="6" fill="transparent"
                   data-action="open-note" role="button" tabindex="0" aria-label="Read Partner Note and Treat" style="cursor:pointer"/>`
          : ''
      }
    </g>
  `;
}

function renderBakeryCounterStickyNote(isUnread, showInteractive) {
  return `
    <g class="counter-note${isUnread ? ' is-unread' : ''}" transform="translate(138, 294)">
      <g pointer-events="none" transform="rotate(-7) scale(0.76)">
        <g class="hcr-note-pad">
          <rect x="-12" y="-12" width="24" height="24" rx="2.5" fill="${SHADOW}" transform="translate(2, 2.5)"/>
          <path d="M-12 -12 L12 -12 L12 6 L5 12 L-12 12 Z" fill="#FFF1A8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M5 12 L5 6 L12 6 Z" fill="#EBD071" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
          <rect x="-5.5" y="-15" width="11" height="4.5" rx="1.2" fill="#A6CE8C" stroke="${INK}" stroke-width="1.3"/>
          <path d="M-7 -4.5 L6 -4.5 M-7 0 L5 0 M-7 4.5 L2 4.5" stroke="${GRAIN}" stroke-width="1.5" stroke-linecap="round"/>
        </g>
      </g>
      ${
        isUnread
          ? `<g transform="translate(11, -12)" pointer-events="none">
               <g class="hcr-unread-badge">
                 <circle cx="0" cy="0" r="8.5" fill="#E87A88" fill-opacity="0.26"/>
                 <path d="M0 5.4 C-3.3 2.8 -6.2 0.8 -6.2 -1.7 C-6.2 -3.8 -4.5 -5.1 -2.7 -4.8 C-1.4 -4.6 -0.5 -3.8 0 -2.7 C0.5 -3.8 1.4 -4.6 2.7 -4.8 C4.5 -5.1 6.2 -3.8 6.2 -1.7 C6.2 0.8 3.3 2.8 0 5.4 Z" fill="#E86F7A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
               </g>
             </g>`
          : ''
      }
      ${
        showInteractive
          ? `<rect class="room-hitbox-rect" x="-15" y="-16" width="30" height="30" rx="6" fill="transparent"
                   data-action="open-note" role="button" tabindex="0" aria-label="Open Partner Sticky Note" style="cursor:pointer"/>`
          : ''
      }
    </g>
  `;
}

function renderCounterGiftLayer(counterGift) {
  if (!counterGift || counterGift.opened || !(counterGift.wrapped || counterGift.itemId || counterGift.kind)) {
    return '';
  }
  let rawSvg = '';
  try {
    rawSvg = renderCounterGiftParcelSVG(counterGift, { compact: true });
  } catch {
    return '';
  }
  if (!rawSvg) return '';
  const sizedSvg = rawSvg.replace('<svg ', '<svg width="120" height="112" ');
  return `
    <g class="room-counter-gift" transform="translate(18, 224) scale(0.34)">
      <g pointer-events="none">${sizedSvg}</g>
      <rect class="room-hitbox-rect" x="6" y="8" width="108" height="98" rx="14" fill="transparent"
            data-action="tap-counter-gift" role="button" tabindex="0" aria-label="Open Wrapped Counter Gift" style="cursor:pointer"/>
    </g>
  `;
}

// ============================================================================
// GPU-COMPOSITED DIORAMA STYLES & ATMOSPHERE
// ============================================================================

const DIORAMA_STYLE_CSS = `
    .room-diorama-svg { contain: layout style; }
    .room-diorama-svg .hcr-cloud-a { animation: hcr-cloud 16s ease-in-out infinite alternate; }
    .room-diorama-svg .hcr-cloud-b { animation: hcr-cloud 22s ease-in-out infinite alternate-reverse; }
    .room-diorama-svg .hcr-mote-a  { animation: hcr-mote 7s ease-in-out infinite; }
    .room-diorama-svg .hcr-mote-b  { animation: hcr-mote 9s ease-in-out 1.4s infinite; }
    .room-diorama-svg .hcr-mote-c  { animation: hcr-mote 8s ease-in-out 2.8s infinite; }
    .room-diorama-svg .hcr-star-a  { animation: hcr-twinkle 3.2s ease-in-out infinite; }
    .room-diorama-svg .hcr-star-b  { animation: hcr-twinkle 4.1s ease-in-out 1s infinite; }
    .room-diorama-svg .hcr-star-c  { animation: hcr-twinkle 3.6s ease-in-out 2s infinite; }
    .room-diorama-svg .hcr-firefly-a { animation: hcr-firefly 4.4s ease-in-out infinite; }
    .room-diorama-svg .hcr-firefly-b { animation: hcr-firefly 5.2s ease-in-out 1.2s infinite; }
    .room-diorama-svg .hcr-firefly-c { animation: hcr-firefly 4.8s ease-in-out 2.3s infinite; }
    .room-diorama-svg .hcr-steam   { animation: hcr-steam 3.2s ease-in-out infinite; }
    .room-diorama-svg .hcr-steam-b { animation: hcr-steam 3.2s ease-in-out 1.5s infinite; }
    .room-diorama-svg .hcr-music-a { animation: hcr-mote 4.5s ease-in-out infinite; }
    .room-diorama-svg .hcr-music-b { animation: hcr-mote 5.2s ease-in-out 1.6s infinite; }
    .room-diorama-svg .counter-note.is-unread .hcr-note-pad {
      transform-box: fill-box;
      transform-origin: center;
      animation: hcr-wiggle 2.4s ease-in-out infinite;
    }
    .room-diorama-svg .counter-note.is-unread .hcr-unread-badge,
    .room-diorama-svg .question-jar-prop.is-unread .hcr-unread-badge,
    .room-diorama-svg .prop-office_photo_booth .hcr-unread-badge,
    .room-diorama-svg .fg-prop-office-photo-booth .hcr-unread-badge {
      transform-box: fill-box;
      transform-origin: center;
      animation: hcr-badge-bob 1.8s ease-in-out infinite;
    }
    .room-diorama-svg .chalk-anchor .hcr-chalk-ring {
      transform-box: fill-box;
      transform-origin: center;
      animation: hcr-chalk-pulse 2.2s ease-in-out infinite;
    }
    .room-diorama-svg .room-spot.just-upgraded {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hcr-upgrade-pop 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    }
    .room-diorama-svg .ghibli-mote-1    { animation: ghibli-drift-a 9.4s ease-in-out infinite; }
    .room-diorama-svg .ghibli-mote-2    { animation: ghibli-drift-b 11.6s ease-in-out 1.8s infinite; }
    .room-diorama-svg .ghibli-mote-3    { animation: ghibli-drift-a 13.2s ease-in-out 3.6s infinite; }
    .room-diorama-svg .ghibli-steam-1   { animation: ghibli-steam-rise 4.4s ease-in-out infinite; }
    .room-diorama-svg .ghibli-steam-2   { animation: ghibli-steam-rise 4.8s ease-in-out 2.1s infinite; }
    .room-diorama-svg .ghibli-petal-1   { animation: ghibli-petal-fall 11.2s ease-in-out infinite; }
    .room-diorama-svg .ghibli-petal-2   { animation: ghibli-petal-fall 13.8s ease-in-out 2.9s infinite; }
    .room-diorama-svg .ghibli-petal-3   { animation: ghibli-petal-fall 12.4s ease-in-out 6.1s infinite; }
    .room-diorama-svg .ghibli-firefly-1 { animation: ghibli-firefly-glow 5.2s ease-in-out infinite; }
    .room-diorama-svg .ghibli-firefly-2 { animation: ghibli-firefly-glow 6.4s ease-in-out 2.1s infinite; }
    .room-diorama-svg .ghibli-star-1    { animation: ghibli-star-pulse 3.8s ease-in-out infinite; }
    .room-diorama-svg .ghibli-star-2    { animation: ghibli-star-pulse 4.6s ease-in-out 1.5s infinite; }
    @keyframes hcr-cloud {
      from { transform: translateX(-6px); }
      to   { transform: translateX(8px); }
    }
    @keyframes hcr-mote {
      0%, 100% { transform: translate(0, 0); opacity: 0.35; }
      50%      { transform: translate(4px, -7px); opacity: 0.9; }
    }
    @keyframes hcr-twinkle {
      0%, 100% { opacity: 0.45; }
      50%      { opacity: 1; }
    }
    @keyframes hcr-firefly {
      0%, 100% { transform: translate(0, 0); opacity: 0.4; }
      50%      { transform: translate(5px, -6px); opacity: 1; }
    }
    @keyframes hcr-steam {
      0%   { transform: translateY(3px); opacity: 0; }
      35%  { opacity: 0.72; }
      100% { transform: translateY(-9px); opacity: 0; }
    }
    @keyframes hcr-wiggle {
      0%, 100% { transform: rotate(-2deg); }
      50%      { transform: rotate(3deg); }
    }
    @keyframes hcr-badge-bob {
      0%, 100% { transform: translateY(0); }
      50%      { transform: translateY(-3px); }
    }
    @keyframes hcr-chalk-pulse {
      0%, 100% { transform: scale(0.96); opacity: 0.72; }
      50%      { transform: scale(1.04); opacity: 1; }
    }
    @keyframes hcr-upgrade-pop {
      0%   { transform: scale(0.9); }
      60%  { transform: scale(1.05); }
      100% { transform: scale(1); }
    }
    @keyframes ghibli-drift-a {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.92); opacity: 0.28; }
      50%      { transform: translate3d(10px, -14px, 0) scale(1.12); opacity: 0.88; }
    }
    @keyframes ghibli-drift-b {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.9); opacity: 0.24; }
      50%      { transform: translate3d(-9px, -15px, 0) scale(1.1); opacity: 0.82; }
    }
    @keyframes ghibli-steam-rise {
      0%   { transform: translate3d(0px, 5px, 0) scale(0.88); opacity: 0; }
      30%  { opacity: 0.62; }
      75%  { opacity: 0.34; }
      100% { transform: translate3d(3px, -18px, 0) scale(1.08); opacity: 0; }
    }
    @keyframes ghibli-petal-fall {
      0%   { transform: translate3d(-14px, -16px, 0) rotate(-18deg); opacity: 0; }
      16%  { opacity: 0.86; }
      52%  { transform: translate3d(10px, 14px, 0) rotate(22deg); opacity: 0.8; }
      84%  { opacity: 0.66; }
      100% { transform: translate3d(-4px, 40px, 0) rotate(52deg); opacity: 0; }
    }
    @keyframes ghibli-firefly-glow {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.76); opacity: 0.22; }
      45%      { transform: translate3d(8px, -10px, 0) scale(1.18); opacity: 0.96; }
      75%      { transform: translate3d(-4px, -14px, 0) scale(0.95); opacity: 0.64; }
    }
    @keyframes ghibli-star-pulse {
      0%, 100% { transform: scale(0.82); opacity: 0.34; }
      50%      { transform: scale(1.18); opacity: 0.94; }
    }
    @media (prefers-reduced-motion: reduce) {
      .room-diorama-svg * { animation: none !important; }
    }
`;

export function ensureDioramaStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('sh-diorama-styles')) return;
  const style = document.createElement('style');
  style.id = 'sh-diorama-styles';
  style.textContent = DIORAMA_STYLE_CSS;
  document.head.appendChild(style);
}

ensureDioramaStyles();

function renderBakeryAtmosphereFx(lighting) {
  const isDusk = lighting === 'dusk';
  const moteCore = isDusk ? '#FFE8A0' : lighting === 'golden' ? '#FFF1AD' : '#FFFBE0';
  const moteHalo = isDusk ? '#FFD670' : '#FFE79A';
  const motes = [
    [138, 128, 2.1, 'ghibli-mote-1'],
    [206, 110, 1.9, 'ghibli-mote-2'],
    [252, 162, 2.2, 'ghibli-mote-3'],
    [172, 206, 1.9, 'ghibli-mote-1'],
    [296, 232, 1.8, 'ghibli-mote-2'],
    [118, 294, 2.0, 'ghibli-mote-3'],
    [234, 316, 1.9, 'ghibli-mote-1'],
  ];
  return `
    <g class="room-atmosphere-fx bakery-atmosphere-fx" pointer-events="none">
      ${motes
        .map(
          ([mx, my, r, cls]) => `
          <g transform="translate(${mx}, ${my})">
            <g class="${cls}">
              <circle cx="0" cy="0" r="${(r * 2.3).toFixed(1)}" fill="${moteHalo}" fill-opacity="0.22"/>
              <circle cx="0" cy="0" r="${r}" fill="${moteCore}"/>
            </g>
          </g>`
        )
        .join('')}
      <!-- Rising subtle espresso & brick hearth copper kettle steam wisps -->
      <g transform="translate(46, 248)">
        <g class="ghibli-steam-1">
          <path d="M0 9 C-3 3 3 -2 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.64"/>
        </g>
      </g>
      <g transform="translate(412, 128)">
        <g class="ghibli-steam-1">
          <path d="M0 10 C-4 3 4 -3 0 -10" fill="none" stroke="${CREAM_HI}" stroke-width="1.9" stroke-linecap="round" opacity="0.62"/>
        </g>
      </g>
      <g transform="translate(420, 132)">
        <g class="ghibli-steam-2">
          <path d="M0 8 C3 2 -3 -3 1 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.5" stroke-linecap="round" opacity="0.52"/>
        </g>
      </g>
    </g>
  `;
}

function renderLightingAtmosphere(lighting, uid) {
  if (lighting === 'dusk') {
    return `
      <g class="room-lighting-overlay" pointer-events="none">
        <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#262044" fill-opacity="0.16"/>
        <circle cx="388" cy="148" r="78" fill="url(#${uid}-lamp-halo)" opacity="0.72"/>
        <circle cx="88" cy="272" r="66" fill="url(#${uid}-lamp-halo)" opacity="0.58"/>
        <circle cx="256" cy="336" r="74" fill="url(#${uid}-lamp-halo)" opacity="0.56"/>
      </g>
    `;
  }

  const isGolden = lighting === 'golden';
  const beamId = isGolden ? `${uid}-beam-golden` : `${uid}-beam-day`;

  return `
    <g class="room-lighting-overlay" pointer-events="none">
      ${isGolden ? `<rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#FFD59E" fill-opacity="0.08"/>` : ''}
      <polygon points="122,44 276,44 204,432 54,432" fill="url(#${beamId})" opacity="0.6"/>
    </g>
  `;
}

function renderExtraRoomLighting(lighting, roomId, uid) {
  if (lighting === 'dusk') {
    const halos =
      roomId === 'garden'
        ? `<circle cx="106" cy="224" r="70" fill="url(#${uid}-lamp-halo)" opacity="0.64"/>
           <circle cx="318" cy="272" r="62" fill="url(#${uid}-lamp-halo)" opacity="0.58"/>`
        : `<circle cx="200" cy="112" r="76" fill="url(#${uid}-lamp-halo)" opacity="0.62"/>
           <circle cx="332" cy="224" r="68" fill="url(#${uid}-lamp-halo)" opacity="0.66"/>
           <circle cx="230" cy="364" r="80" fill="url(#${uid}-lamp-halo)" opacity="0.6"/>`;

    return `
      <g class="room-lighting-overlay" pointer-events="none">
        <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#262044" fill-opacity="0.16"/>
        ${halos}
      </g>
    `;
  }

  const isGolden = lighting === 'golden';
  const beamId = isGolden ? `${uid}-beam-golden` : `${uid}-beam-day`;

  return `
    <g class="room-lighting-overlay" pointer-events="none">
      ${isGolden ? `<rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" fill="#FFD59E" fill-opacity="0.08"/>` : ''}
      <polygon points="136,40 264,40 216,432 62,432" fill="url(#${beamId})" opacity="0.58"/>
    </g>
  `;
}

function renderUpgradeSparkles(spotId, roomId = 'bakery') {
  const spot = ROOM_SPOTS.find((s) => s.id === spotId && (s.roomId || 'bakery') === roomId);
  if (!spot) return '';
  const { x, y } = spot.anchor;
  return `
    <g class="hcr-upgrade-burst" pointer-events="none" transform="translate(${x}, ${y})">
      <path d="M-38 -26 C-37 -21 -34 -18 -29 -17 C-34 -16 -37 -13 -38 -8 C-39 -13 -42 -16 -47 -17 C-42 -18 -39 -21 -38 -26 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
      <path d="M36 -30 C37 -26 39 -24 43 -23 C39 -22 37 -20 36 -16 C35 -20 33 -22 29 -23 C33 -24 35 -26 36 -30 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
      <path d="M24 22 C24.8 25.2 26.8 27.2 30 28 C26.8 28.8 24.8 30.8 24 34 C23.2 30.8 21.2 28.8 18 28 C21.2 27.2 23.2 25.2 24 22 Z" fill="#F6AEB6" stroke="${INK}" stroke-width="1.3"/>
    </g>
  `;
}

function renderChalkAnchors(decorFilter, roomId = 'bakery') {
  const spots = ROOM_SPOTS.filter((s) => (s.roomId || 'bakery') === roomId);
  return `
    <g class="room-chalk-anchors">
      ${spots
        .map((spot) => {
          const isActive = decorFilter === spot.id;
          const pillW = Math.max(54, Math.min(78, Math.round(spot.shortLabel.length * 6.2 + 12)));
          const halfW = pillW / 2;
          return `
            <g class="chalk-anchor ${isActive ? 'is-active' : ''}" transform="translate(${spot.anchor.x}, ${spot.anchor.y})">
              <circle class="room-hitbox-rect" cx="0" cy="0" r="27" fill="transparent"
                      data-action="select-spot" data-spot-id="${spot.id}" role="button" tabindex="0" aria-label="Select ${spot.shortLabel}" style="cursor:pointer"/>
              <g pointer-events="none">
                <circle class="hcr-chalk-ring" cx="0" cy="0" r="${isActive ? 23 : 20}" fill="${isActive ? '#FFE494' : CREAM_HI}" fill-opacity="${isActive ? '0.36' : '0.2'}" stroke="${isActive ? '#FFE494' : CREAM_HI}" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>
                <circle cx="0" cy="0" r="${isActive ? 15.5 : 13.5}" fill="${isActive ? '#FFF3C4' : '#FFFDF7'}" fill-opacity="0.92" stroke="${INK}" stroke-width="2" stroke-dasharray="${isActive ? 'none' : '4 3'}" stroke-linecap="round"/>
                <path d="M0 -6.2 C0.9 -2 2 -0.9 6.2 0 C2 0.9 0.9 2 0 6.2 C-0.9 2 -2 0.9 -6.2 0 C-2 -0.9 -0.9 -2 0 -6.2 Z" fill="${isActive ? '#E87A88' : '#F5C451'}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
                <g transform="translate(0, 24)">
                  <rect x="${-halfW}" y="-8.5" width="${pillW}" height="17" rx="8.5" fill="${isActive ? INK : '#FFF9EE'}" stroke="${INK}" stroke-width="1.8"/>
                  <text x="0" y="3.4" text-anchor="middle" font-family="'Quicksand', 'Nunito', ui-rounded, system-ui, sans-serif" font-size="9.5" font-weight="700" fill="${isActive ? '#FFF9EE' : INK}">${spot.shortLabel}</text>
                </g>
              </g>
            </g>
          `;
        })
        .join('')}
    </g>
  `;
}

// ============================================================================
// EXPORT 1: renderRoomDiorama(state, avatarStageMarkup = '', petStageMarkup = '')
// ============================================================================

export function renderRoomDiorama(state, avatarStageMarkup = '', petStageMarkup = '') {
  ensureDioramaStyles();
  ensureHouseRoomStyles();
  ensureRoomDynamicStyles();
  ensureRoomRichStyles();
  ensureWallSpotStyles();
  const lighting = state?.lighting || 'day';
  const uid = 'hcr';
  const activeRoomId = resolveActiveRoomId(state);
  const roomStyle = resolveRoomStyle(state, activeRoomId);
  const weather = resolveEffectiveRoomWeather(state);
  const localHour = resolveEffectiveLocalHour(state);
  const shellStyle = { ...roomStyle, weather, localHour };
  const livingHome = state?.livingHome || null;
  const scrapbook = Array.isArray(state?.scrapbook) ? state.scrapbook : [];

  const activeDrawer = state?.ui?.activeDrawer || null;
  const decorMode = activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const decorSubTab = state?.ui?.decorSubTab || 'spots';
  const showChalkAnchors = decorMode && decorSubTab === 'spots';
  const decorFilter = state?.ui?.decorFilter || null;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;

  const activeDestId =
    state?.travel?.activeDestId && isDestinationId(state.travel.activeDestId)
      ? state.travel.activeDestId
      : null;
  if (activeDestId) {
    return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-weather="${weather}" data-room="${activeDestId}">
      ${renderTravelDioramaBody({
        destId: activeDestId,
        state,
        lighting,
        uid,
        avatarStageMarkup,
        petStageMarkup,
      })}
    </svg>`;
  }

  const lightingDefs = `
      <linearGradient id="${uid}-beam-day" x1="0.5" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#FFF7C4" stop-opacity="0.22"/>
        <stop offset="62%" stop-color="#FFF7C4" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#FFF7C4" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}-beam-golden" x1="0.5" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#FFE69A" stop-opacity="0.28"/>
        <stop offset="65%" stop-color="#FFCA7A" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#FFCA7A" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${uid}-lamp-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFE898" stop-opacity="0.46"/>
        <stop offset="55%" stop-color="#FFE898" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#FFE898" stop-opacity="0"/>
      </radialGradient>
  `;

  if (
    activeRoomId === 'living' ||
    activeRoomId === 'kitchen' ||
    activeRoomId === 'office' ||
    activeRoomId === 'bath'
  ) {
    return renderHouseRoomDiorama(state, {
      roomId: activeRoomId,
      lighting,
      uid,
      roomStyle: shellStyle,
      weather,
      localHour,
      livingHome,
      scrapbook,
      avatarStageMarkup,
      petStageMarkup,
      showChalkAnchors,
      decorFilter,
      justUpgradedSpot,
      lightingDefs,
    });
  }

  if (activeRoomId === 'garden') {
    const gardenShell = getRoomShell('garden');
    const gardenFx = resolveEffectiveRoomFx(state, 'garden');
    const gardenChalk = showChalkAnchors ? renderChalkAnchors(decorFilter, 'garden') : '';
    return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-weather="${weather}" data-room="garden" data-floor-fill="${gardenShell?.floorFill || '#DFC7A0'}" ${getRoomFxAttrs(gardenFx)}>
      <defs>${lightingDefs}</defs>
      ${renderGardenDioramaBody({
        state,
        lighting,
        uid,
        roomStyle: shellStyle,
        weather,
        localHour,
        livingHome,
        scrapbook,
        avatarStageMarkup,
        petStageMarkup,
        chalkAnchorsMarkup: gardenChalk,
      })}
      ${justUpgradedSpot ? renderUpgradeSparkles(justUpgradedSpot, 'garden') : ''}
    </svg>`;
  }

  if (activeRoomId === 'loft') {
    const loftShell = getRoomShell('loft');
    const loftFx = resolveEffectiveRoomFx(state, 'loft');
    const loftChalk = showChalkAnchors ? renderChalkAnchors(decorFilter, 'loft') : '';
    return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-weather="${weather}" data-room="loft" data-floor-fill="${loftShell?.floorFill || '#D4B48E'}" ${getRoomFxAttrs(loftFx)}>
      <defs>${lightingDefs}</defs>
      ${renderLoftDioramaBody({
        state,
        lighting,
        uid,
        roomStyle: shellStyle,
        weather,
        localHour,
        livingHome,
        scrapbook,
        avatarStageMarkup,
        petStageMarkup,
        chalkAnchorsMarkup: loftChalk,
      })}
      ${justUpgradedSpot ? renderUpgradeSparkles(justUpgradedSpot, 'loft') : ''}
    </svg>`;
  }

  // BAKERY ROOM (v24 5-Layer Dynamic Modular Room Engine)
  const bakeryLayout = getRoomLayout('bakery');
  const bakeryShell = getRoomShell('bakery');
  const bakeryFx = resolveEffectiveRoomFx(state, 'bakery');
  const spotTiers = buildSpotTiersMap(state);
  const treatId = state?.partnerTrace?.treatId || 'warm_matcha';
  const isUnread = Boolean(state?.partnerTrace?.unread);
  const activeTrackId = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrackId && activeTrackId !== 'track_none');
  const bakeryChalk = showChalkAnchors ? renderChalkAnchors(decorFilter, 'bakery') : '';

  const wallCtx = {
    ...bakeryFx,
    roomFx: bakeryFx,
    state,
    decorMode,
    showInteractive,
    interactive: showInteractive,
  };
  const wallSpotsMarkup = getWallSpotsForRoom('bakery')
    .map((spot) => {
      const sid = spot.spotId || spot.id;
      const tier = clampTier(spotTiers[sid] ?? getEffectiveSpotTier(state, sid));
      return renderWallSpotTier(sid, tier, {
        ...wallCtx,
        justUpgraded: justUpgradedSpot === sid,
        isPreview: Boolean(
          state?.spots?.[sid]?.isPreview ||
            (state?.ui?.preview?.type === 'decor' && state.ui.preview.spotId === sid)
        ),
      });
    })
    .join('\n');

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const preProps = getPreStagePropsForRoom('bakery');
  const rawDepthProps = getDepthPropsForRoom('bakery');

  const prePropsMarkup = preProps
    .map((prop) =>
      renderLayoutPropSprite(prop, {
        state,
        roomFx: bakeryFx,
        spotTiers,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        isPlayingMusic,
      })
    )
    .join('\n');

  const depthItems = rawDepthProps.map((prop) => {
    let overlayMarkup = '';
    if (prop.id === 'bakery_counter') {
      const subHits = showInteractive
        ? [
            renderLayoutHitBoxRect(
              { x: prop.x + 50, y: prop.y + 2, w: 66, h: 36, rx: 6 },
              {
                type: 'furniture-game',
                gameId: 'blockBake',
                propId: 'bakery_display',
                label: 'Glass Pastry Showcase: Play Block Bake',
              }
            ),
            renderLayoutHitBoxRect(
              { x: prop.x + 50, y: prop.y + 42, w: 66, h: 38, rx: 6 },
              {
                type: 'furniture-game',
                gameId: 'pancake',
                propId: 'bakery_pancake',
                label: 'Pastry Counter: Play Pancake Stack',
              }
            ),
            renderLayoutHitBoxRect(
              { x: prop.x + 126, y: prop.y + 20, w: 22, h: 20, rx: 6 },
              {
                type: 'room-prop',
                propId: 'bakery_bell',
                label: 'Ring Brass Service Bell',
              }
            ),
          ].join('\n')
        : '';
      const bouquet = renderLivingBouquetSvg(
        state?.house?.garden?.bouquets?.bakery,
        prop.x + 128,
        prop.y + 10,
        { roomId: 'bakery', interactive: showInteractive, scale: 0.78 }
      );
      overlayMarkup = `
        ${subHits}
        ${renderBakeryCounterPartnerTreat(treatId, showInteractive)}
        ${renderBakeryCounterStickyNote(isUnread, showInteractive)}
        ${renderCounterGiftLayer(state?.counterGift)}
        ${bouquet}
      `;
    } else if (prop.id === 'bakery_jukebox' && isPlayingMusic) {
      overlayMarkup = `
        <circle cx="${prop.x + 28}" cy="${prop.y + 36}" r="34" fill="url(#${uid}-lamp-halo)" opacity="0.62" pointer-events="none"/>
        ${renderFloatingMusicNotes(prop.x + 18, prop.y - 6)}
      `;
    } else if (prop.id === 'office_photo_booth' && Number(livingHome?.photobooth?.pendingCount || 0) > 0) {
      overlayMarkup = `
        <g transform="translate(365, 261)" pointer-events="none">
          <g class="hcr-unread-badge">
            <circle cx="0" cy="0" r="10.5" fill="#FFFDF7" stroke="#3B2820" stroke-width="1.8"/>
            <path d="M0 4.6 C-3.2 2.2 -5.5 0.4 -5.5 -1.6 C-5.5 -3.4 -4 -4.5 -2.4 -4.2 C-1.2 -4 -0.4 -3.2 0 -2.2 C0.4 -3.2 1.2 -4 2.4 -4.2 C4 -4.5 5.5 -3.4 5.5 -1.6 C5.5 0.4 3.2 2.2 0 4.6 Z" fill="#E86F7A" stroke="#3B2820" stroke-width="1.2" stroke-linejoin="round"/>
          </g>
        </g>
      `;
    }

    return {
      depthY: prop.depthY,
      markup: renderLayoutPropSprite(prop, {
        state,
        roomFx: bakeryFx,
        spotTiers,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        isPlayingMusic,
        overlayMarkup,
      }),
    };
  });

  const skyAndShellMarkup = renderCachedSkyAndShell('bakery', shellStyle, lighting, uid, bakeryLayout, spotTiers);
  const richCtx = {
    lighting,
    uid,
    roomStyle: shellStyle,
    roomFx: bakeryFx,
    showInteractive,
    decorMode,
    livingHome,
    scrapbook,
    weather,
    localHour,
  };
  const richWallMarkup = renderRoomRichWallAndWings('bakery', { ...richCtx, skipWallHits: true });
  const richRugsMarkup = renderRoomRichFloorRugs('bakery', richCtx);
  const richDepthProps = getRoomRichDepthProps('bakery', richCtx);
  const lightLayerMarkup = renderVolumetricLightLayer('bakery', lighting, uid, bakeryLayout, {
    spotTiers,
    roomFx: bakeryFx,
    weather,
    localHour,
  });
  const atmoGradeMarkup = renderRoomAtmosphereGrade('bakery', lighting, uid, { weather, localHour });
  const richHitsMarkup = showInteractive ? renderRoomRichInteractiveHits('bakery', richCtx) : '';

  return `<svg class="room-diorama-svg" viewBox="0 0 400 440" preserveAspectRatio="xMidYMid meet" overflow="visible" data-lighting="${lighting}" data-weather="${weather}" data-room="bakery" data-floor-fill="${bakeryShell?.floorFill || '#D4A16A'}" ${getRoomFxAttrs(bakeryFx)}>
    <defs>${lightingDefs}</defs>

    <!-- Layer 0+1: Zero-Mask Shell, Live Wallpaper/Flooring & Window-Clipped Sky -->
    ${skyAndShellMarkup}

    <!-- Layer 1b: Rich Side-Wing Extensions, Core Built-Ins & Ceiling Chandelier -->
    ${richWallMarkup}

    <!-- Layer 2: Upgradeable Back-Wall Spots (Window, Memory Wall, Hearth) + Couple Wall Widgets -->
    <g id="room-layer-wall-spots" class="room-layer room-layer-wall-spots">
      ${wallSpotsMarkup}
      ${renderWallCalendarProp(state, 364, 70, { scale: 0.82 })}
      ${renderQuestionJarProp(state, 314, 78, { shelf: true, scale: 0.82 })}
    </g>

    ${petStageShell}

    <!-- Layer 3: Base Furniture Stage & Heirloom Rugs strictly BEFORE #room-depth-stage -->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${richRugsMarkup}
      ${prePropsMarkup}
    </g>

    <!-- Layer 4: 2.5D Y-Sorted Depth Stage -->
    ${buildSortedDepthStage([...actors, ...depthItems, ...richDepthProps])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- Layer 5: 4-Stop Volumetric Light Cones, Bounce Pools & Split Atmospheric Grade -->
    ${lightLayerMarkup}
    ${atmoGradeMarkup}

    <!-- Layer 6: Chalk Anchor Badges, Upgrade Sparkles & Rich Interactive Hitboxes -->
    ${bakeryChalk}
    ${justUpgradedSpot ? renderUpgradeSparkles(justUpgradedSpot, 'bakery') : ''}
    ${richHitsMarkup}
  </svg>`;
}

// ============================================================================
// EXPORT 2: renderSpotThumbnail(spotId, tier)
// Crisp 110x86 Studio Ghibli Previews for All 25 Decor Cards
// ============================================================================

export function renderSpotThumbnail(spotId, tier) {
  return renderSpotThumbnailSvg(spotId, clampTier(tier));
}
