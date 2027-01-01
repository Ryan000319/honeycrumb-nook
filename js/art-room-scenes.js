// Honeycrumb Nook v22: Studio Ghibli Layout Helpers, Garden Patio, Starlight Attic Loft,
// Sky Views, Wallpaper & Flooring Surfaces, Swatches, and Extra Spot Thumbnails.
// Strict Rules: Pure printable ASCII only (zero em-dashes, en-dashes, or emojis).

import { WALLPAPERS, FLOORINGS, SKY_VIEWS, CLAW_PLUSHIES } from './catalog.js';
import { renderPlushieShelfItemSVG } from './minigames-extra.js';
import { renderCounterGiftParcelSVG } from './rewards.js';
import { getEffectivePlotGrowth } from './state.js';
import { renderFlowerSvg, renderLivingBouquetSvg, ensureHouseRoomStyles } from './art-house-rooms.js';
import {
  getRoomLayout,
  getRoomShell,
  getWallSpotsForRoom,
  getPreStagePropsForRoom,
  getDepthPropsForRoom,
  getActiveWindowCutouts,
} from './room-layout.js';
import {
  ensureRoomDynamicStyles,
  normalizeRoomWeather,
  normalizeLocalHour,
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
import { ensureWallSpotStyles, LOFT_SHELF_CUBBY_SLOTS } from './art-spots-wall.js';
import {
  renderWallSpotTier,
  renderForegroundSpotTier,
  renderFixedAccentPropSvg,
  renderSpotThumbnailSvg,
} from './art-spots-tiers.js';

const INK = '#4A352A';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';
const SHADOW = 'rgba(74,53,42,0.15)';

function mixHex(hexA, hexB, t) {
  const parse = (h) => {
    const clean = String(h || '#FFFFFF').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [255, 255, 255];
  };
  const a = parse(hexA);
  const b = parse(hexB);
  const k = Math.max(0, Math.min(1, t));
  const ch = (i) => Math.round(a[i] + (b[i] - a[i]) * k).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

function escAttr(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const WORLD_BLEED = {
  x: -440,
  w: 1280,
  topY: -300,
  horizonY: 238,
  botY: 840,
};

const BLEED_H = WORLD_BLEED.botY - WORLD_BLEED.topY;

export function getTogetherDayNumber(state) {
  const startRaw =
    state?.calendar?.startDate ||
    state?.calendar?.anniversaryDate ||
    state?.startedAt ||
    state?.anniversaryDate ||
    state?.streak?.startedAt;
  if (startRaw) {
    const t = typeof startRaw === 'number' ? startRaw : Date.parse(startRaw);
    if (Number.isFinite(t) && t > 0) {
      return Math.max(1, Math.floor((Date.now() - t) / 86400000) + 1);
    }
  }
  const streak = Number(state?.cozyDays ?? state?.arcadeMeta?.cozyDays ?? state?.streak?.count ?? state?.streakDays ?? state?.dayCount ?? 1);
  return Number.isFinite(streak) && streak > 0 ? Math.floor(streak) : 1;
}

export function renderQuestionJarProp(state, x, y, opts = {}) {
  const scale = Number.isFinite(Number(opts.scale)) ? Number(opts.scale) : 1;
  const pov = state?.activePov || 'you';
  const unanswered = !state?.questionJar?.answers?.[pov];
  const showShelf = opts.shelf !== false;

  return `
    <g class="couple-prop question-jar-prop${unanswered ? ' is-unread' : ''}"
       transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      <rect class="room-hitbox-rect" x="-22" y="-26" width="44" height="46" rx="8" fill="transparent"
            data-action="open-question-jar" role="button" tabindex="0" aria-label="Open Daily Question Jar" style="cursor:pointer"/>
      <g pointer-events="none">
        ${
          showShelf
            ? `<rect x="-15" y="9" width="30" height="5.5" rx="2.5" fill="#D9A16C" stroke="${INK}" stroke-width="1.9"/>
               <path d="M-11 14.5 L-11 19 L-6 14.5 Z M11 14.5 L11 19 L6 14.5 Z" fill="#BC824E" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
            : `<ellipse cx="0" cy="10" rx="11" ry="3" fill="${SHADOW}"/>`
        }
        <rect x="-6.5" y="-14" width="13" height="5.5" rx="2" fill="#D59A62" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-8" y="-9.5" width="16" height="3.2" rx="1.4" fill="#F29AA6" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-8 -6 L8 -6 C10.5 -3 11 2 10 8 C9.5 9.8 7.5 10.5 0 10.5 C-7.5 10.5 -9.5 9.8 -10 8 C-11 2 -10.5 -3 -8 -6 Z"
              fill="#FFF7E2" fill-opacity="0.88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="-6.5" y="1" width="6.5" height="6" rx="1.2" transform="rotate(-14 -3 4)" fill="#F9C5CC" stroke="${INK}" stroke-width="1.1"/>
        <rect x="0.5" y="1.5" width="6.5" height="5.8" rx="1.2" transform="rotate(11 4 4)" fill="#C6E0B1" stroke="${INK}" stroke-width="1.1"/>
        <rect x="-3" y="-2.5" width="6.5" height="5.5" rx="1.2" transform="rotate(4 0 0)" fill="#FFE79E" stroke="${INK}" stroke-width="1.1"/>
        <path d="M-6 -2 L-6 5" stroke="${CREAM_HI}" stroke-width="1.9" stroke-linecap="round" opacity="0.82"/>
      </g>
      ${
        unanswered
          ? `<g transform="translate(9, -12)" pointer-events="none">
               <g class="hcr-unread-badge">
                 <circle cx="0" cy="0" r="7.5" fill="#FFE494" fill-opacity="0.45"/>
                 <circle cx="0" cy="0" r="4.2" fill="#FFE072" stroke="${INK}" stroke-width="1.5"/>
                 <circle cx="-1.1" cy="-1.2" r="1.1" fill="${CREAM_HI}"/>
               </g>
             </g>`
          : ''
      }
    </g>
  `;
}

export function renderWallCalendarProp(state, x, y, opts = {}) {
  const scale = Number.isFinite(Number(opts.scale)) ? Number(opts.scale) : 1;
  const dayNum = getTogetherDayNumber(state);

  return `
    <g class="couple-prop wall-calendar-prop"
       transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      <rect class="room-hitbox-rect" x="-22" y="-24" width="44" height="48" rx="8" fill="transparent"
            data-action="open-calendar" role="button" tabindex="0" aria-label="Open Couple Calendar, Day ${dayNum}" style="cursor:pointer"/>
      <g pointer-events="none">
        <path d="M-11 -13 L0 -21 L11 -13" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="0" cy="-21" r="2.2" fill="#E5B25D" stroke="${INK}" stroke-width="1.2"/>
        <rect x="-15" y="-12" width="32" height="33" rx="4" fill="${SHADOW}" transform="translate(1.5, 2)"/>
        <rect x="-16" y="-14" width="32" height="34" rx="4" fill="#FFF9EE" stroke="${INK}" stroke-width="2"/>
        <path d="M-16 -10 C-16 -12.5 -14.2 -14 -12 -14 L12 -14 C14.2 -14 16 -12.5 16 -10 L16 -4 L-16 -4 Z"
              fill="#E87A88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="-8" cy="-14" r="2.1" fill="#FFF4E2" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="8" cy="-14" r="2.1" fill="#FFF4E2" stroke="${INK}" stroke-width="1.3"/>
        <path d="M0 -6.4 C-1.8 -7.8 -3.4 -9 -3.4 -10.3 C-3.4 -11.4 -2.5 -12 -1.6 -11.8 C-0.8 -11.6 -0.3 -11.1 0 -10.5 C0.3 -11.1 0.8 -11.6 1.6 -11.8 C2.5 -12 3.4 -11.4 3.4 -10.3 C3.4 -9 1.8 -7.8 0 -6.4 Z" fill="#FFF8EC"/>
        <text x="0" y="10.5" text-anchor="middle" font-family="'Fredoka', 'Quicksand', ui-rounded, system-ui, sans-serif" font-size="9.5" font-weight="700" fill="${INK}">Day ${dayNum}</text>
        <line x1="-8" y1="14.5" x2="8" y2="14.5" stroke="#E5C8AC" stroke-width="1.4" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

const STATIC_SHELL_CACHE = new Map();
const MAX_STATIC_SHELL_CACHE = 24;

export function getCachedRoomShell(cacheKey, buildFn) {
  const key = String(cacheKey || '');
  if (STATIC_SHELL_CACHE.has(key)) {
    const hit = STATIC_SHELL_CACHE.get(key);
    STATIC_SHELL_CACHE.delete(key);
    STATIC_SHELL_CACHE.set(key, hit);
    return hit;
  }
  const built = buildFn();
  if (STATIC_SHELL_CACHE.size >= MAX_STATIC_SHELL_CACHE) {
    const oldest = STATIC_SHELL_CACHE.keys().next().value;
    if (oldest !== undefined) STATIC_SHELL_CACHE.delete(oldest);
  }
  STATIC_SHELL_CACHE.set(key, built);
  return built;
}

let uidCounter = 0;
function nextUid(prefix = 'hcs') {
  uidCounter = (uidCounter + 1) % 999999;
  return `${prefix}-${uidCounter}`;
}

function clampTier(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

const DEFAULT_SCENE_ROOM_FX = {
  bakery: { windowOpen: false, curtainsOpen: true, ovenOpen: false, lampOn: true, ceilingOn: true, kettleSteam: true },
  living: { windowOpen: false, curtainsOpen: true, drawerOpen: false, lampOn: true, ceilingOn: true, floorLampOn: true, vinylCrateFlip: false },
  kitchen: { windowOpen: false, fridgeOpen: false, ovenOpen: false, drawerOpen: false, ceilingOn: true, underCabOn: true, sinkTapOn: false },
  office: { windowOpen: false, curtainsOpen: true, drawerOpen: false, lampOn: true, ceilingOn: true, easelCanvasCycle: false },
  garden: { windowOpen: false, lanternOn: true, spoutOn: true, basketOpen: false, firepitOn: true },
  loft: { windowOpen: false, curtainsOpen: true, drawerOpen: false, lampOn: true, ceilingOn: true, nightstandOn: true, dreamCatcherSway: true },
  bath: { windowOpen: false, cabinetOpen: false, steamBoost: false, lampOn: true, ceilingOn: true, diffuserOn: true },
};

export function toKebabFx(key) {
  return String(key || '').replace(/([A-Z])/g, '-$1').toLowerCase();
}

export function resolveEffectiveRoomFx(state, roomId) {
  const base = DEFAULT_SCENE_ROOM_FX[roomId] || {};
  const src = state?.ui?.roomFx?.[roomId];
  if (!src || typeof src !== 'object') return { ...base };
  const merged = { ...base };
  for (const [k, v] of Object.entries(src)) {
    if (typeof v === 'boolean') merged[k] = v;
  }
  return merged;
}

export function resolveEffectiveRoomWeather(state) {
  const prev = state?.ui?.preview;
  if (prev && prev.type === 'weather' && (prev.condition || prev.itemId)) {
    return normalizeRoomWeather(prev.condition || prev.itemId);
  }
  const w = state?.livingHome?.weather;
  if (w && typeof w === 'object') {
    if (w.mode === 'manual') {
      return normalizeRoomWeather(w.manual || 'clear');
    }
    const cached = w.cache?.you?.condition || w.cache?.her?.condition;
    if (cached) return normalizeRoomWeather(cached);
    if (w.manual) return normalizeRoomWeather(w.manual);
  }
  return normalizeRoomWeather(state?.weather || 'clear');
}

export function resolveEffectiveLocalHour(state) {
  const raw = state?.ui?.localHour;
  if (raw !== null && raw !== undefined && raw !== '' && typeof raw !== 'boolean') {
    const n = Number(raw);
    if (Number.isFinite(n)) return normalizeLocalHour(n);
  }
  return normalizeLocalHour(new Date().getHours());
}

export function getRoomFxAttrs(roomFx = {}) {
  if (!roomFx || typeof roomFx !== 'object') return '';
  return Object.entries(roomFx)
    .filter(([, v]) => typeof v === 'boolean')
    .map(([k, v]) => `data-fx-${toKebabFx(k)}="${v ? 'true' : 'false'}"`)
    .join(' ');
}

export function buildSpotTiersMap(state) {
  const out = {};
  const spots = state?.spots;
  if (spots && typeof spots === 'object') {
    for (const [id, val] of Object.entries(spots)) {
      if (val && typeof val === 'object') {
        out[id] = clampTier(val.activeTier ?? val.tier ?? 0);
      } else if (Number.isFinite(Number(val))) {
        out[id] = clampTier(val);
      }
    }
  }
  const prev = state?.ui?.preview;
  if (prev && prev.type === 'decor' && prev.spotId && prev.tier !== undefined) {
    out[prev.spotId] = clampTier(prev.tier);
  }
  return out;
}

export function getEffectiveSpotTier(state, spotId) {
  if (!spotId) return 0;
  const prev = state?.ui?.preview;
  if (prev && prev.type === 'decor' && prev.spotId === spotId && prev.tier !== undefined) {
    return clampTier(prev.tier);
  }
  const s = state?.spots?.[spotId];
  if (s && typeof s === 'object') return clampTier(s.activeTier ?? s.tier ?? 0);
  if (Number.isFinite(Number(s))) return clampTier(s);
  return 0;
}

export function resolveEffectiveRoomStyle(state, roomId, fallbackStyle = null) {
  const shell = getRoomShell(roomId);
  const src = state?.roomStyle || state?.roomStyles?.[roomId] || state?.roomBackgrounds?.[roomId] || {};
  const prev = state?.ui?.preview || null;
  let wallId =
    fallbackStyle?.wallId ||
    src.wallId ||
    src.wall ||
    src.wallpaperId ||
    src.wallpaper ||
    state?.wallId ||
    shell?.defaultWallId ||
    WALLPAPERS[0]?.id ||
    'wall_honey_plaster';
  let floorId =
    fallbackStyle?.floorId ||
    src.floorId ||
    src.floor ||
    src.flooringId ||
    src.flooring ||
    state?.floorId ||
    shell?.defaultFloorId ||
    FLOORINGS[0]?.id ||
    'floor_warm_oak';
  let skyId =
    fallbackStyle?.skyId ||
    src.skyId ||
    src.sky ||
    src.skyViewId ||
    src.skyView ||
    state?.skyId ||
    shell?.defaultSkyId ||
    SKY_VIEWS[0]?.id ||
    'sky_meadow';
  if (prev?.type === 'wall' && prev.itemId) wallId = prev.itemId;
  if (prev?.type === 'floor' && prev.itemId) floorId = prev.itemId;
  if (prev?.type === 'sky' && prev.itemId) skyId = prev.itemId;
  return { wallId, floorId, skyId };
}

export { renderCachedSkyAndShell };

function hoistToggleFxHitRects(markup) {
  const hoisted = [];
  const stripped = String(markup || '').replace(
    /<rect\b[^>]*\bdata-action="toggle-room-fx"[^>]*\/>/g,
    (match) => {
      hoisted.push(match);
      return '';
    }
  );
  return { markup: stripped, hoistedMarkup: hoisted.join('\n') };
}

function normLighting(lighting) {
  if (lighting === 'golden' || lighting === 'dusk' || lighting === 'night') return lighting;
  return 'day';
}

function normBounds(bounds, fallback) {
  const x = Number.isFinite(Number(bounds?.x)) ? Number(bounds.x) : fallback.x;
  const y = Number.isFinite(Number(bounds?.y)) ? Number(bounds.y) : fallback.y;
  const w = Number.isFinite(Number(bounds?.w)) && Number(bounds.w) > 0 ? Number(bounds.w) : fallback.w;
  const h = Number.isFinite(Number(bounds?.h)) && Number(bounds.h) > 0 ? Number(bounds.h) : fallback.h;
  return { x, y, w, h };
}

function f1(n) {
  return Number(n).toFixed(1);
}

function embedCounterGiftParcel(gift, x, y, scale = 0.42, depthY = null) {
  if (!gift || gift.opened || !(gift.wrapped || gift.itemId || gift.kind)) return '';
  let raw = '';
  try {
    raw = renderCounterGiftParcelSVG(gift, { compact: true });
  } catch {
    return '';
  }
  if (!raw) return '';
  const sized = raw.replace('<svg ', '<svg width="120" height="112" ');
  const depthAttr = depthY !== null && Number.isFinite(Number(depthY)) ? ` data-depth-y="${Number(depthY)}"` : '';
  return `
    <g class="counter-gift-parcel"${depthAttr} transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      <g pointer-events="none">${sized}</g>
      <rect class="room-hitbox-rect" x="6" y="8" width="108" height="98" rx="14" fill="transparent"
            data-action="tap-counter-gift" role="button" tabindex="0" aria-label="Open Wrapped Counter Gift" style="cursor:pointer"/>
    </g>
  `;
}

// ============================================================================
// 0. STUDIO GHIBLI LAYOUT HITBOX & SPRITE PROP HELPERS (Shared by All 7 Rooms)
// ============================================================================

export function renderLayoutHitBoxRect(hb, actionObj = null, extraClass = '') {
  if (!hb || !(Number(hb.w) > 0) || !(Number(hb.h) > 0)) return '';
  const act = actionObj || hb;
  const actionType = act?.type || act?.action || '';
  if (!actionType) return '';

  const attrs = [`data-action="${escAttr(actionType)}"`];
  if (act.seatId) attrs.push(`data-seat-id="${escAttr(act.seatId)}"`);
  if (act.gameId) {
    attrs.push(`data-game-id="${escAttr(act.gameId)}"`);
    attrs.push(`data-game="${escAttr(act.gameId)}"`);
  }
  if (act.propId) attrs.push(`data-prop-id="${escAttr(act.propId)}"`);
  if (act.spotId) attrs.push(`data-spot-id="${escAttr(act.spotId)}"`);
  if (act.deskOwner) attrs.push(`data-desk-owner="${escAttr(act.deskOwner)}"`);
  if (act.plotId) attrs.push(`data-plot-id="${escAttr(act.plotId)}"`);

  const label = escAttr(act.label || actionType);
  const rx = Number.isFinite(Number(hb.rx)) ? Number(hb.rx) : 8;
  const cls = extraClass ? `room-hitbox-rect ${extraClass}` : 'room-hitbox-rect';

  return `<rect class="${cls}" x="${f1(hb.x)}" y="${f1(hb.y)}" width="${f1(hb.w)}" height="${f1(hb.h)}" rx="${rx}" fill="transparent" ${attrs.join(' ')} role="button" tabindex="0" aria-label="${label}" style="cursor:pointer"/>`;
}

export function renderLayoutPropSprite(prop, opts = {}) {
  if (!prop) return '';

  const showInteractive = opts.showInteractive !== false;
  const decorMode = Boolean(opts.decorMode);
  const justUpgradedSpot = opts.justUpgradedSpot || null;
  const isPreview = Boolean(
    opts.isPreview ||
      (prop.spotId &&
        (opts.state?.spots?.[prop.spotId]?.isPreview ||
          (opts.state?.ui?.preview?.type === 'decor' &&
            opts.state.ui.preview.spotId === prop.spotId)))
  );
  const href = prop.sprite || prop.href;
  const isLegacyWebp = typeof href === 'string' && /\.webp(?:$|\?)/i.test(href);
  const useSvg = prop.renderMode === 'svg' || !href || isLegacyWebp;

  let imageMarkup = '';
  let hoistedFxHits = '';

  if (useSvg) {
    const roomFx = opts.roomFx || {};
    const fgCtx = {
      ...roomFx,
      roomFx,
      state: opts.state,
      part: prop.part,
      interactive: showInteractive && !decorMode,
      showInteractive: showInteractive && !decorMode,
      decorMode,
      playing: Boolean(opts.playing ?? opts.isPlayingMusic),
      blanketColor: opts.blanketColor ?? opts.state?.house?.living?.blanketColor,
      bathColor: opts.bathColor ?? opts.state?.house?.bath?.bathColor,
    };
    const rawSvg = prop.spotId
      ? renderForegroundSpotTier(
          prop.spotId,
          clampTier(
            opts.tier ??
              opts.spotTiers?.[prop.spotId] ??
              getEffectiveSpotTier(opts.state, prop.spotId)
          ),
          fgCtx
        )
      : renderFixedAccentPropSvg(prop.id, fgCtx);

    if (showInteractive && !decorMode) {
      const split = hoistToggleFxHitRects(rawSvg);
      imageMarkup = split.markup;
      hoistedFxHits = split.hoistedMarkup;
    } else {
      imageMarkup = rawSvg;
    }
  } else {
    const href = prop.sprite || prop.href;
    if (!href) return '';
    imageMarkup = `<image href="${escAttr(href)}" x="${f1(prop.x)}" y="${f1(prop.y)}" width="${f1(prop.w)}" height="${f1(prop.h)}" pointer-events="none"/>`;
    if (Number.isFinite(Number(prop.clipSplitY))) {
      const clipId = nextUid(`clip-${prop.id || 'prop'}`);
      const splitY = Number(prop.clipSplitY);
      const clipRect =
        prop.clipPart === 'top'
          ? `<rect x="${f1(prop.x - 6)}" y="${f1(prop.y - 12)}" width="${f1(prop.w + 12)}" height="${f1(Math.max(1, splitY - (prop.y - 12)))}"/>`
          : `<rect x="${f1(prop.x - 6)}" y="${f1(splitY)}" width="${f1(prop.w + 12)}" height="${f1(Math.max(1, prop.y + prop.h + 12 - splitY))}"/>`;
      imageMarkup = `
        <defs><clipPath id="${clipId}">${clipRect}</clipPath></defs>
        <g clip-path="url(#${clipId})" pointer-events="none">${imageMarkup}</g>
      `;
    }
  }

  let hitMarkup = '';
  if (decorMode && prop.spotId && opts.skipDecorHitBox !== true) {
    const hb = prop.hitBox || { x: prop.x, y: prop.y, w: prop.w, h: prop.h };
    hitMarkup = renderLayoutHitBoxRect(hb, {
      type: 'tap-spot',
      spotId: prop.spotId,
      label: `Customize ${prop.spotId}`,
    });
  } else if (showInteractive && opts.skipDefaultHitBoxes !== true) {
    if (Array.isArray(prop.hitBoxes) && prop.hitBoxes.length > 0) {
      hitMarkup = prop.hitBoxes.map((hb) => renderLayoutHitBoxRect(hb)).join('\n');
    } else if (prop.hitBox && prop.action) {
      hitMarkup = renderLayoutHitBoxRect(prop.hitBox, prop.action);
    }
  }

  const spotClasses = prop.spotId
    ? ` room-spot spot-${prop.spotId}${justUpgradedSpot === prop.spotId ? ' just-upgraded' : ''}${isPreview ? ' is-previewing' : ''}`
    : '';
  const isDepth = prop.layer === 'depth' && Number.isFinite(Number(prop.depthY));
  const outerClass = isDepth
    ? `depth-furniture-prop prop-${prop.id}${spotClasses}`
    : `base-furniture-prop prop-${prop.id}${spotClasses}`;
  const depthAttr = isDepth ? ` data-depth-y="${Number(prop.depthY)}"` : '';

  return `<g class="${outerClass}"${depthAttr}>
    ${imageMarkup}
    ${opts.beforeHitMarkup || ''}
    ${hitMarkup}
    ${opts.overlayMarkup || ''}
    ${hoistedFxHits}
  </g>`;
}

export function renderFloatingMusicNotes(x, y) {
  return `
    <g transform="translate(${f1(x)}, ${f1(y)})" pointer-events="none">
      <g class="hcr-music-a">
        <path d="M0 9 L0 -2 L8 -4 L8 7" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="-2" cy="9.5" r="2.3" fill="#FF92AE" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="6" cy="7.5" r="2.3" fill="#FFE27A" stroke="${INK}" stroke-width="1.1"/>
      </g>
    </g>
    <g transform="translate(${f1(x + 15)}, ${f1(y - 8)})" pointer-events="none">
      <g class="hcr-music-b">
        <path d="M0 8 L0 -1 Q5 0 6 3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="-1.8" cy="8.4" r="2.1" fill="#8CD97E" stroke="${INK}" stroke-width="1.1"/>
      </g>
    </g>
  `;
}

// ============================================================================
// 0b. UNIFIED Y-DEPTH STAGE HELPERS (Shared by All 7 Rooms & Travel)
// ============================================================================

function parseSvgAttr(openTag, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = openTag.match(re);
  if (!m) return null;
  return m[1] !== undefined ? m[1] : m[2];
}

function parseDepthYFromOpenTag(openTag, fallbackY = 340) {
  const explicit = parseSvgAttr(openTag, 'data-depth-y');
  if (explicit !== null) {
    const n = Number(explicit);
    if (Number.isFinite(n)) return n;
  }
  const tf = parseSvgAttr(openTag, 'transform');
  if (tf) {
    const m = tf.match(/translate\(\s*[-+]?[\d.]+(?:e[-+]?\d+)?[\s,]+([-+]?[\d.]+(?:e[-+]?\d+)?)/i);
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n)) return n;
    }
  }
  return fallbackY;
}

function ensureDepthAttr(markup, depthY) {
  const gt = markup.indexOf('>');
  if (gt === -1) return markup;
  const openTag = markup.slice(0, gt);
  const val = Number.isFinite(Number(depthY)) ? String(Number(depthY)) : '340';
  if (/\bdata-depth-y\s*=/i.test(openTag)) {
    const updated = openTag.replace(
      /\bdata-depth-y\s*=\s*(?:"[^"]*"|'[^']*')/i,
      `data-depth-y="${val}"`
    );
    return updated + markup.slice(gt);
  }
  if (openTag.endsWith('/')) {
    return `${openTag.slice(0, -1)} data-depth-y="${val}"/>${markup.slice(gt + 1)}`;
  }
  return `${openTag} data-depth-y="${val}"${markup.slice(gt)}`;
}

function scanTopLevelSvgGroups(markup) {
  const str = String(markup || '');
  const len = str.length;
  const groups = [];
  const leftovers = [];
  let cursor = 0;

  while (cursor < len) {
    const openIdx = str.indexOf('<g', cursor);
    if (openIdx === -1) {
      const tail = str.slice(cursor);
      if (tail.trim()) leftovers.push(tail);
      break;
    }
    const nextCh = str[openIdx + 2];
    if (nextCh && !/[\s>/]/.test(nextCh)) {
      const skip = str.slice(cursor, openIdx + 2);
      if (skip.trim()) leftovers.push(skip);
      cursor = openIdx + 2;
      continue;
    }
    if (openIdx > cursor) {
      const between = str.slice(cursor, openIdx);
      if (between.trim()) leftovers.push(between);
    }

    let i = openIdx + 2;
    let quote = null;
    while (i < len) {
      const ch = str[i];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      i += 1;
    }
    if (i >= len) break;
    const openTagEnd = i + 1;
    const openTag = str.slice(openIdx, openTagEnd);
    const selfClosing = str[i - 1] === '/';

    if (selfClosing) {
      groups.push({ full: openTag, openTag, inner: '' });
      cursor = openTagEnd;
      continue;
    }

    let depth = 1;
    let pos = openTagEnd;
    let innerEndPos = len;
    let endPos = len;

    while (pos < len && depth > 0) {
      const nextLt = str.indexOf('<', pos);
      if (nextLt === -1) break;

      if (str.startsWith('<!--', nextLt)) {
        const cEnd = str.indexOf('-->', nextLt + 4);
        pos = cEnd === -1 ? len : cEnd + 3;
        continue;
      }
      if (str.startsWith('</g', nextLt)) {
        const afterClose = str[nextLt + 3];
        if (afterClose && /[\s>]/.test(afterClose)) {
          const closeGt = str.indexOf('>', nextLt + 3);
          if (closeGt === -1) break;
          depth -= 1;
          if (depth === 0) {
            innerEndPos = nextLt;
            endPos = closeGt + 1;
          }
          pos = closeGt + 1;
          continue;
        }
      }
      if (str.startsWith('<g', nextLt)) {
        const afterOpen = str[nextLt + 2];
        if (afterOpen && /[\s>/]/.test(afterOpen)) {
          let j = nextLt + 2;
          let q = null;
          while (j < len) {
            const c = str[j];
            if (q) {
              if (c === q) q = null;
            } else if (c === '"' || c === "'") {
              q = c;
            } else if (c === '>') {
              break;
            }
            j += 1;
          }
          if (j >= len) break;
          if (str[j - 1] !== '/') {
            depth += 1;
          }
          pos = j + 1;
          continue;
        }
      }
      pos = nextLt + 1;
    }

    groups.push({
      full: str.slice(openIdx, endPos),
      openTag,
      inner: str.slice(openTagEnd, innerEndPos),
    });
    cursor = endPos;
  }

  return { groups, leftovers };
}

function classifyActorGroup(openTag) {
  const id = parseSvgAttr(openTag, 'id') || '';
  const dataActor = parseSvgAttr(openTag, 'data-avatar-actor') || '';
  const dataWho = parseSvgAttr(openTag, 'data-who') || '';
  const cls = parseSvgAttr(openTag, 'class') || '';

  if (id === 'room-pet-actor' || id.startsWith('room-pet-actor-') || /\broom-pet-actor\b/.test(cls)) return 'pet';
  if (id === 'coop-actor-you' || dataActor === 'you') return 'you';
  if (id === 'coop-actor-her' || dataActor === 'her') return 'her';
  if (/\bcoop-actor\b/.test(cls) && (dataWho === 'you' || dataWho === 'her')) {
    return dataWho;
  }
  return null;
}

export function extractDepthActors(avatarStageMarkup = '', petStageMarkup = '') {
  const actors = [];
  const leftovers = [];
  let petStageShell = '';

  const processAvatarGroups = (markup) => {
    const { groups, leftovers: textRest } = scanTopLevelSvgGroups(markup);
    for (const piece of textRest) {
      if (piece.replace(/<!--[\s\S]*?-->/g, '').trim()) {
        leftovers.push(piece);
      }
    }
    for (const g of groups) {
      const cls = parseSvgAttr(g.openTag, 'class') || '';
      if (/\bduo-stage\b/.test(cls) && !classifyActorGroup(g.openTag)) {
        processAvatarGroups(g.inner);
        continue;
      }
      const kind = classifyActorGroup(g.openTag);
      if (kind === 'you' || kind === 'her') {
        const depthY = parseDepthYFromOpenTag(g.openTag, 346);
        actors.push({ kind, depthY, markup: ensureDepthAttr(g.full, depthY) });
      } else if (kind === 'pet') {
        const depthY = parseDepthYFromOpenTag(g.openTag, 372);
        actors.push({ kind, depthY, markup: ensureDepthAttr(g.full, depthY) });
      } else if (g.full.trim()) {
        leftovers.push(g.full);
      }
    }
  };

  const processPetGroups = (markup) => {
    const { groups, leftovers: textRest } = scanTopLevelSvgGroups(markup);
    for (const piece of textRest) {
      if (piece.replace(/<!--[\s\S]*?-->/g, '').trim()) {
        leftovers.push(piece);
      }
    }
    for (const g of groups) {
      const id = parseSvgAttr(g.openTag, 'id') || '';
      if (id === 'room-pet-stage') {
        petStageShell = `${g.openTag}</g>`;
        processPetGroups(g.inner);
        continue;
      }
      const kind = classifyActorGroup(g.openTag);
      if (kind === 'pet') {
        const depthY = parseDepthYFromOpenTag(g.openTag, 372);
        actors.push({ kind, depthY, markup: ensureDepthAttr(g.full, depthY) });
      } else if (g.full.trim()) {
        leftovers.push(g.full);
      }
    }
  };

  if (avatarStageMarkup) processAvatarGroups(avatarStageMarkup);
  if (petStageMarkup) processPetGroups(petStageMarkup);

  return {
    actors,
    petStageShell,
    leftoverMarkup: leftovers.join('\n'),
  };
}

export function buildSortedDepthStage(items = []) {
  const valid = items
    .filter((item) => item && typeof item.markup === 'string' && item.markup.trim().length > 0)
    .map((item, idx) => ({
      depthY: Number.isFinite(Number(item.depthY)) ? Number(item.depthY) : 0,
      idx,
      markup: item.markup,
    }))
    .sort((a, b) => (a.depthY !== b.depthY ? a.depthY - b.depthY : a.idx - b.idx));

  return `<g id="room-depth-stage" class="room-depth-stage">\n${valid.map((it) => it.markup).join('\n')}\n</g>`;
}

// ============================================================================
// 1. SKY VIEW SCENES & WALL/FLOOR SURFACES (Preserved for Catalog Swatches)
// ============================================================================

const SKY_PALETTES = {
  sky_meadow: {
    day: ['#5DC6FF', '#BCEEFF', '#FFF9DC'],
    golden: ['#F28D77', '#FFC37B', '#FFF2B2'],
    dusk: ['#2F3B88', '#6458B0', '#D986BC'],
  },
  sky_sakura: {
    day: ['#78CCFF', '#FFDCEE', '#FFF7EC'],
    golden: ['#F49496', '#FFC4A2', '#FFF0C2'],
    dusk: ['#34367F', '#6B52A3', '#D986BC'],
  },
  sky_harbor: {
    day: ['#4CC0FF', '#AEEAFF', '#F4FCFF'],
    golden: ['#EE8974', '#FFC07C', '#FFF0B0'],
    dusk: ['#243578', '#4A5CA0', '#8F7FB8'],
  },
  sky_rainy: {
    day: ['#7BB9DE', '#B6E0F5', '#EAF7FD'],
    golden: ['#7B7EB0', '#C4A0C4', '#FFD2A6'],
    dusk: ['#2F3B88', '#6458B0', '#D986BC'],
  },
  sky_aurora_glow: {
    day: ['#5B7CD4', '#8CDCE8', '#E2FAF0'],
    golden: ['#4F5CA8', '#9B89D4', '#F4C6DF'],
    dusk: ['#1E2A5C', '#3E6899', '#7EDEC0'],
  },
  sky_paris_twilight: {
    day: ['#88C8FA', '#FCDCE8', '#FFF2D6'],
    golden: ['#F29894', '#FFC4A8', '#FFF0C4'],
    dusk: ['#424C84', '#9E7CB6', '#F4B8CA'],
  },
  sky_coral_cove: {
    day: ['#46C5EB', '#B8F2FA', '#FFF7D6'],
    golden: ['#F29B7E', '#FFD2A2', '#FFF2C0'],
    dusk: ['#38569C', '#8990C8', '#F2C0BA'],
  },
  sky_kyoto_lanterns: {
    day: ['#94CEF8', '#FCE0EC', '#FFF6E8'],
    golden: ['#EB9EA2', '#FFD0AA', '#FFF2CA'],
    dusk: ['#3E4278', '#8B6BA6', '#F2B4C8'],
  },
  sky_alpine_peaks: {
    day: ['#6ABBF2', '#C2E4FC', '#F7FCFF'],
    golden: ['#EE9F94', '#F8D4BC', '#EEF6FC'],
    dusk: ['#2F4278', '#6882B8', '#DCE9FA'],
  },
  sky_aegean_sunset: {
    day: ['#5CB4FA', '#B8E4FF', '#FFF5E2'],
    golden: ['#F79680', '#FFCBA0', '#FFF2C8'],
    dusk: ['#354A8C', '#7F78B8', '#F2B8B0'],
  },
  sky_aurora_fjord: {
    day: ['#3F67A8', '#79B4DC', '#DFF8F0'],
    golden: ['#324A8A', '#6D76B8', '#C6DCE8'],
    dusk: ['#172348', '#294B76', '#6BE4BF'],
  },
  sky_venice_canal: {
    day: ['#8ECBF0', '#F8DEC4', '#B8E8E2'],
    golden: ['#F2A486', '#FAD0A2', '#9ED6D2'],
    dusk: ['#354A78', '#8D7CA8', '#528A96'],
  },
  sky_seoul_lantern: {
    day: ['#789BD4', '#D8C8EA', '#FDE2BA'],
    golden: ['#4D5B94', '#BA8AA4', '#F8CE90'],
    dusk: ['#24305E', '#585890', '#E8AE74'],
  },
  sky_tuscany_hills: {
    day: ['#76C2F0', '#CCEAF8', '#FCECA8'],
    golden: ['#EE9E78', '#F8CC8E', '#FDEEB8'],
    dusk: ['#3B4C7C', '#8C7EA6', '#E4BA90'],
  },
  sky_maldives_reef: {
    day: ['#58C8F0', '#AEEBF4', '#E6FCF6'],
    golden: ['#F4A28E', '#FCD8AE', '#8EE4DC'],
    dusk: ['#2A4878', '#5E8CA8', '#4EA8AE'],
  },
};

function renderSkyCelestials(lighting, x, y, w, h, starCount = 5) {
  const px = (t) => f1(x + w * t);
  const py = (t) => f1(y + h * t);
  const s = Math.max(0.55, Math.min(1.25, Math.min(w, h) / 120));

  if (lighting === 'dusk') {
    const mx = x + w * 0.78;
    const my = y + h * 0.25;
    const stars = [
      [0.18, 0.22, 'a'],
      [0.36, 0.16, 'b'],
      [0.54, 0.28, 'c'],
      [0.64, 0.14, 'a'],
      [0.88, 0.34, 'b'],
      [0.28, 0.38, 'c'],
    ].slice(0, starCount);
    return `
      <circle cx="${f1(mx)}" cy="${f1(my)}" r="${f1(15 * s)}" fill="#FFE79B" fill-opacity="0.18"/>
      <g transform="translate(${f1(mx)}, ${f1(my)}) scale(${f1(s)})">
        <path d="M5 7 A9 9 0 0 1 -3 -7 A10 10 0 1 0 10 6 A8.5 8.5 0 0 1 5 7 Z" fill="#FFE79B" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      </g>
      ${stars
        .map(
          ([sx, sy, cls], i) => `
          <g transform="translate(${px(sx)}, ${py(sy)}) scale(${f1(s * (i % 2 === 0 ? 0.9 : 0.7))})">
            <g class="hcr-star-${cls}">
              <path d="M0 -4.5 C0.6 -1.5 1.5 -0.6 4.5 0 C1.5 0.6 0.6 1.5 0 4.5 C-0.6 1.5 -1.5 0.6 -4.5 0 C-1.5 -0.6 -0.6 -1.5 0 -4.5 Z" fill="${i % 2 === 0 ? '#FFF7D4' : '#FFE699'}"/>
            </g>
          </g>`
        )
        .join('')}
    `;
  }

  if (lighting === 'golden') {
    const sx = x + w * 0.52;
    const sy = y + h * 0.66;
    return `
      <circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(28 * s)}" fill="#FFF0AE" fill-opacity="0.34"/>
      <circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(15 * s)}" fill="#FFF5C4" stroke="#F4BE6A" stroke-width="1.4"/>
    `;
  }

  return '';
}

function renderCloud(cx, cy, scale, fill, stroke, cls, underside = '#D4EFFF') {
  return `
    <g transform="translate(${f1(cx)}, ${f1(cy)}) scale(${f1(scale)})">
      <g class="${cls}">
        <path d="M-23 6 C-27 6 -28 0.5 -21.5 -1.5 C-19.5 -9 -10 -12 -3 -7.5 C3.5 -14 16 -13 19 -3.5 C25 -2.5 26 5 20 6 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="M-19.5 4.4 C-12 6.2 11 6.2 18.5 4.2 C16 2 8 2.2 0 3 C-8 2.2 -16 2 -19.5 4.4 Z" fill="${underside}" opacity="0.88"/>
      </g>
    </g>
  `;
}

export function renderSkyViewScene(
  skyId = 'sky_meadow',
  lighting = 'day',
  bounds = { x: 148, y: 32, w: 136, h: 148 },
  opts = {}
) {
  const safeSky = SKY_VIEWS.some((s) => s.id === skyId) ? skyId : 'sky_meadow';
  const mode = normLighting(lighting);
  const { x, y, w, h } = normBounds(bounds, { x: 148, y: 32, w: 136, h: 148 });
  const id = nextUid('sky');
  const [c0, c1, c2] = (SKY_PALETTES[safeSky] || SKY_PALETTES.sky_meadow)[mode];
  const px = (t) => f1(x + w * t);
  const py = (t) => f1(y + h * t);
  const sc = Math.max(0.55, Math.min(1.25, Math.min(w / 145, h / 115)));
  const transparentBg = Boolean(opts?.transparentBg);

  const hillFar = mode === 'dusk' ? '#4F5A96' : mode === 'golden' ? '#E4A8C2' : '#B6CDF5';
  const hillBack = mode === 'dusk' ? '#3E5576' : mode === 'golden' ? '#A8CC74' : '#88D970';
  const hillFore = mode === 'dusk' ? '#2E4760' : mode === 'golden' ? '#7CB55C' : '#56B254';
  const cloudFill = mode === 'golden' ? '#FFF0DF' : '#FFFFFF';
  const cloudUnder = mode === 'golden' ? '#FFC4A6' : '#D4EFFF';
  const cloudStroke = mode === 'golden' ? '#E4987E' : '#7BC4EC';

  let sceneBody = '';
  if (safeSky === 'sky_sakura' || safeSky === 'sky_kyoto_lanterns') {
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.52, y + h * 0.3, sc * 0.86, '#FFFFFF', '#A8C8EE', 'hcr-cloud-a', '#E2F0FF') : ''}
      <path d="M${px(0)} ${py(0.78)} Q${px(0.32)} ${py(0.62)} ${px(0.64)} ${py(0.75)} Q${px(0.84)} ${py(0.66)} ${px(1)} ${py(0.76)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillFar}"/>
      <path d="M${px(0)} ${py(0.88)} Q${px(0.35)} ${py(0.78)} ${px(0.7)} ${py(0.87)} Q${px(0.88)} ${py(0.82)} ${px(1)} ${py(0.88)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillBack}"/>
      <circle cx="${px(0.16)}" cy="${py(0.24)}" r="${f1(12 * sc)}" fill="#FFB4CC" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="${px(0.86)}" cy="${py(0.22)}" r="${f1(11 * sc)}" fill="#FFD0E0" stroke="${INK}" stroke-width="1.1"/>
    `;
  } else if (
    safeSky === 'sky_harbor' ||
    safeSky === 'sky_coral_cove' ||
    safeSky === 'sky_aegean_sunset' ||
    safeSky === 'sky_venice_canal' ||
    safeSky === 'sky_maldives_reef'
  ) {
    const seaCol = mode === 'dusk' ? '#2A4E84' : '#46B6E8';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.28, y + h * 0.26, sc * 0.88, cloudFill, cloudStroke, 'hcr-cloud-a', cloudUnder) : ''}
      <rect x="${f1(x)}" y="${py(0.66)}" width="${f1(w)}" height="${f1(h * 0.34)}" fill="${seaCol}"/>
      <path d="M${px(0.12)} ${py(0.76)} L${px(0.34)} ${py(0.76)} M${px(0.54)} ${py(0.84)} L${px(0.78)} ${py(0.84)}" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
    `;
  } else if (safeSky === 'sky_aurora_glow' || safeSky === 'sky_aurora_fjord') {
    sceneBody = `
      ${renderSkyCelestials('dusk', x, y, w, h, 6)}
      <path d="M${px(0)} ${py(0.46)} Q${px(0.3)} ${py(0.18)} ${px(0.6)} ${py(0.4)} T${px(1)} ${py(0.24)} L${px(1)} ${py(0.46)} Q${px(0.68)} ${py(0.62)} ${px(0.36)} ${py(0.48)} T${px(0)} ${py(0.62)} Z" fill="#7CF0CA" fill-opacity="0.56"/>
      <path d="M${px(0)} ${py(0.86)} L${px(0.24)} ${py(0.62)} L${px(0.48)} ${py(0.84)} L${px(0.74)} ${py(0.58)} L${px(1)} ${py(0.82)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="#2A3F6E"/>
    `;
  } else {
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 6)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.26, y + h * 0.28, sc * 0.94, cloudFill, cloudStroke, 'hcr-cloud-a', cloudUnder) : ''}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.7, y + h * 0.36, sc * 0.8, cloudFill, cloudStroke, 'hcr-cloud-b', cloudUnder) : ''}
      <path d="M${px(0)} ${py(0.76)} Q${px(0.26)} ${py(0.58)} ${px(0.54)} ${py(0.72)} Q${px(0.8)} ${py(0.6)} ${px(1)} ${py(0.74)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillFar}"/>
      <path d="M${px(0)} ${py(0.82)} Q${px(0.28)} ${py(0.66)} ${px(0.56)} ${py(0.78)} Q${px(0.8)} ${py(0.68)} ${px(1)} ${py(0.8)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillBack}"/>
      <path d="M${px(0)} ${py(0.9)} Q${px(0.34)} ${py(0.8)} ${px(0.68)} ${py(0.89)} Q${px(0.86)} ${py(0.84)} ${px(1)} ${py(0.9)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillFore}"/>
    `;
  }

  return `
    <defs>
      <linearGradient id="${id}-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c0}"/>
        <stop offset="56%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <clipPath id="${id}-clip">
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>
      </clipPath>
    </defs>
    <g class="sky-view-scene sky-${safeSky}" clip-path="url(#${id}-clip)">
      ${transparentBg ? '' : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-grad)"/>`}
      ${sceneBody}
    </g>
  `;
}

const WALL_ALIASES = {
  wall_cream_plaster: 'wall_honey_plaster',
  wall_rose_toile: 'wall_strawberry_cream',
  wall_warm_brick: 'wall_cottage_brick',
  wall_honey_shiplap: 'wall_matcha_stripe',
  wall_starry_indigo: 'wall_starry_midnight',
  wall_sakura_trellis: 'wall_peach_shoji',
};

const FLOOR_ALIASES = {
  floor_honey_oak: 'floor_warm_oak',
  floor_terracotta: 'floor_terracotta_check',
  floor_berry_checker: 'floor_terracotta_check',
  floor_herringbone: 'floor_white_birch',
  floor_cream_tatami: 'floor_white_birch',
  floor_garden_stone: 'floor_mossy_cobble',
};

function resolveWall(wallId) {
  const mapped = WALL_ALIASES[wallId] || wallId;
  const cfg = WALLPAPERS.find((w) => w.id === mapped) || WALLPAPERS[0];
  return { cfg, requestedId: wallId };
}

function resolveFloor(floorId) {
  const mapped = FLOOR_ALIASES[floorId] || floorId;
  const cfg = FLOORINGS.find((f) => f.id === mapped) || FLOORINGS[0];
  return { cfg, requestedId: floorId };
}

export function renderWallSurface(
  wallId = 'wall_honey_plaster',
  bounds = { x: 0, y: 0, w: 400, h: 178 }
) {
  const { cfg } = resolveWall(wallId);
  const { x, y, w, h } = normBounds(bounds, { x: 0, y: 0, w: 400, h: 178 });
  const id = nextUid('wall');
  const p = cfg.primary;
  const s = cfg.secondary;
  const t = cfg.trim;

  let body = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${p}"/>`;
  if (cfg.pattern === 'gingham') {
    body += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w * 0.5)}" height="${f1(h)}" fill="${s}" fill-opacity="0.35"/>
             <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h * 0.5)}" fill="${s}" fill-opacity="0.35"/>`;
  } else if (cfg.pattern === 'stripe') {
    for (let sx = x; sx < x + w; sx += 24) {
      body += `<rect x="${f1(sx)}" y="${f1(y)}" width="12" height="${f1(h)}" fill="${s}" fill-opacity="0.65"/>`;
    }
  } else if (cfg.pattern === 'starry') {
    body += `<circle cx="${f1(x + w * 0.25)}" cy="${f1(y + h * 0.35)}" r="2.2" fill="${s}"/>
             <circle cx="${f1(x + w * 0.68)}" cy="${f1(y + h * 0.28)}" r="2.6" fill="${s}"/>
             <circle cx="${f1(x + w * 0.52)}" cy="${f1(y + h * 0.62)}" r="1.8" fill="#FFFDF7"/>`;
  } else {
    const railY = y + h * 0.66;
    body += `<rect x="${f1(x)}" y="${f1(railY)}" width="${f1(w)}" height="${f1(h * 0.34)}" fill="${s}"/>
             <rect x="${f1(x)}" y="${f1(railY - 2)}" width="${f1(w)}" height="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>`;
  }

  return `
    <defs><clipPath id="${id}-clip"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/></clipPath></defs>
    <g class="wall-surface wall-${cfg.id}" clip-path="url(#${id}-clip)">
      ${body}
      <rect x="${f1(x)}" y="${f1(y + h - 4)}" width="${f1(w)}" height="4" fill="${t}" fill-opacity="0.35"/>
    </g>
  `;
}

export function renderFloorSurface(
  floorId = 'floor_warm_oak',
  bounds = { x: 0, y: 238, w: 400, h: 202 }
) {
  const { cfg } = resolveFloor(floorId);
  const { x, y, w, h } = normBounds(bounds, { x: 0, y: 238, w: 400, h: 202 });
  const id = nextUid('flr');
  const p = cfg.primary;
  const s = cfg.secondary;

  let body = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${p}"/>`;
  if (cfg.pattern === 'terracotta') {
    const cw = w / 4;
    const rh = h / 3;
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if ((r + c) % 2 === 1) {
          body += `<rect x="${f1(x + c * cw)}" y="${f1(y + r * rh)}" width="${f1(cw)}" height="${f1(rh)}" fill="${s}"/>`;
        }
      }
    }
  } else {
    const seam = mixHex(s, INK, 0.35);
    for (let i = 1; i <= 5; i += 1) {
      const lx = x + (w * i) / 6;
      body += `<line x1="${f1(lx)}" y1="${f1(y)}" x2="${f1(lx)}" y2="${f1(y + h)}" stroke="${seam}" stroke-width="1.3" opacity="0.62"/>`;
    }
  }

  return `
    <defs><clipPath id="${id}-clip"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/></clipPath></defs>
    <g class="floor-surface floor-${cfg.id}" clip-path="url(#${id}-clip)">${body}</g>
  `;
}

export function renderOverscanFloorSurface(
  floorId = 'floor_warm_oak',
  bounds = {
    x: WORLD_BLEED.x,
    y: WORLD_BLEED.horizonY,
    w: WORLD_BLEED.w,
    h: WORLD_BLEED.botY - WORLD_BLEED.horizonY,
  }
) {
  return renderFloorSurface(floorId, bounds);
}

// ============================================================================
// 2. BACKGROUND SWATCH PREVIEW SVG (120x75)
// ============================================================================

export function renderBackgroundSwatchSVG(category, id, lighting = 'day') {
  const cat = String(category || '').toLowerCase();
  const bounds = { x: 0, y: 0, w: 120, h: 75 };
  let inner = '';

  if (cat === 'floor' || cat === 'flooring' || cat === 'floors') {
    inner = `
      ${renderFloorSurface(id, bounds)}
      <rect x="0" y="0" width="120" height="7" fill="#CE9764" stroke="${INK}" stroke-width="1.4"/>
    `;
  } else if (cat === 'sky' || cat === 'skyview' || cat === 'skies') {
    inner = `
      ${renderSkyViewScene(id, lighting, bounds)}
      <rect x="3" y="3" width="114" height="69" rx="6" fill="none" stroke="#D9A16C" stroke-width="4.5"/>
      <rect x="1.5" y="1.5" width="117" height="72" rx="7" fill="none" stroke="${INK}" stroke-width="1.8"/>
      <line x1="60" y1="3" x2="60" y2="72" stroke="#D9A16C" stroke-width="2.6"/>
      <line x1="60" y1="3" x2="60" y2="72" stroke="${INK}" stroke-width="1.2"/>
      <path d="M12 18 L24 8 M90 60 L108 44" stroke="${CREAM_HI}" stroke-width="2.2" stroke-linecap="round" opacity="0.28"/>
    `;
  } else {
    inner = `
      ${renderWallSurface(id, bounds)}
      <rect x="0" y="68" width="120" height="7" fill="#D59E69" stroke="${INK}" stroke-width="1.5"/>
    `;
  }

  return `<svg viewBox="0 0 120 75" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

// ============================================================================
// 3. SUNLIT GARDEN PATIO (garden) - Studio Ghibli Backdrop & 2.5D Sprites
// ============================================================================

// Exact centers of the 6 soil mounds inside fgProp_garden_nursery_frame (x: 264..380, y: 348..408)
const GARDEN_PLOT_COORDS = [
  { id: 'plot_0', x: 288.5, y: 360.4 },
  { id: 'plot_1', x: 322, y: 360.4 },
  { id: 'plot_2', x: 355.5, y: 360.4 },
  { id: 'plot_3', x: 288.5, y: 373.4 },
  { id: 'plot_4', x: 322, y: 373.4 },
  { id: 'plot_5', x: 355.5, y: 373.4 },
];

function renderGardenNurseryPlots(state, showInteractive = true) {
  ensureHouseRoomStyles();
  const rawPlots = Array.isArray(state?.house?.garden?.plots) ? state.house.garden.plots : [];
  const now = Date.now();

  const plotsMarkup = GARDEN_PLOT_COORDS.map((coord, idx) => {
    const plot = rawPlots.find((p) => p && p.id === coord.id) || rawPlots[idx] || null;
    const hasSeed = Boolean(plot && plot.seedId);
    const eff = hasSeed
      ? getEffectivePlotGrowth(plot, now)
      : { growthPts: 0, stage: 0, moisturePct: 0, isWatered: false, isReadyToHarvest: false };
    const needsWater = hasSeed && eff.stage < 3 && !eff.isWatered;
    const labelText = !hasSeed
      ? `Plant Seed in Garden Plot ${idx + 1}`
      : eff.stage >= 3
        ? `Harvest Blooming Flower in Plot ${idx + 1}`
        : `Tend Garden Plot ${idx + 1}`;

    return `
      <g class="room-prop garden-nursery-plot" transform="translate(${coord.x}, ${coord.y})">
        ${
          hasSeed
            ? `<g pointer-events="none" transform="scale(0.84)">
                 ${eff.isWatered ? '<ellipse cx="0" cy="0" rx="11" ry="3.2" fill="#462B1E" fill-opacity="0.58"/>' : ''}
                 ${renderFlowerSvg(plot.seedId, eff.stage, 0, 0, { showHarvestSparkle: eff.stage >= 3 })}
               </g>`
            : ''
        }
        ${
          needsWater
            ? `<g transform="translate(10, -13)" pointer-events="none">
                 <circle cx="0" cy="0" r="4.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
                 <path d="M0 -2.6 C1.5 -0.6 2 0.4 2 1.3 C2 2.4 1.1 3.1 0 3.1 C-1.1 3.1 -2 2.4 -2 1.3 C-2 0.4 -1.5 -0.6 0 -2.6 Z" fill="#6EC6FA" stroke="${INK}" stroke-width="0.8"/>
               </g>`
            : ''
        }
        ${
          showInteractive
            ? `<rect class="room-hitbox-rect" x="-15" y="${hasSeed ? '-24' : '-8'}" width="30" height="${hasSeed ? '32' : '16'}" rx="5" fill="transparent" data-action="tap-garden-plot" data-plot-id="${coord.id}" role="button" tabindex="0" aria-label="${escAttr(labelText)}" style="cursor:pointer"/>`
            : ''
        }
      </g>
    `;
  }).join('');

  return `<g class="garden-nursery-bed">${plotsMarkup}</g>`;
}

export function renderGardenSpotArt(spotId, tier = 0) {
  const t = clampTier(tier);
  if (spotId === 'patio_swing' || spotId === 'patio_picnic') {
    return renderForegroundSpotTier(spotId, t, { interactive: false });
  }
  if (spotId === 'patio_pond' || spotId === 'patio_pergola') {
    return renderWallSpotTier(spotId, t, { showInteractive: false });
  }
  return '';
}

export function renderGardenDioramaBody({
  state,
  lighting,
  uid = 'hcg',
  roomStyle = null,
  weather = null,
  localHour = null,
  livingHome = null,
  scrapbook = null,
  avatarStageMarkup = '',
  petStageMarkup = '',
  chalkAnchorsMarkup = '',
} = {}) {
  ensureRoomDynamicStyles();
  ensureRoomRichStyles();
  ensureWallSpotStyles();
  const mode = normLighting(lighting || state?.lighting || 'day');
  const decorMode = state?.ui?.activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrack && activeTrack !== 'track_none');

  const layout = getRoomLayout('garden');
  const effStyle = resolveEffectiveRoomStyle(state, 'garden', roomStyle);
  const effWeather = weather != null ? normalizeRoomWeather(weather) : resolveEffectiveRoomWeather(state);
  const effLocalHour = localHour != null ? normalizeLocalHour(localHour) : resolveEffectiveLocalHour(state);
  const shellStyle = { ...effStyle, weather: effWeather, localHour: effLocalHour };
  const effLivingHome = livingHome ?? state?.livingHome ?? null;
  const effScrapbook = Array.isArray(scrapbook) ? scrapbook : (Array.isArray(state?.scrapbook) ? state.scrapbook : []);
  const spotTiers = buildSpotTiersMap(state);
  const roomFx = resolveEffectiveRoomFx(state, 'garden');
  const wallSpots = getWallSpotsForRoom('garden');

  const wallCtx = {
    ...roomFx,
    roomFx,
    state,
    decorMode,
    showInteractive,
    interactive: showInteractive,
  };
  const wallSpotsMarkup = wallSpots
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
  const preProps = getPreStagePropsForRoom('garden');
  const rawDepthProps = getDepthPropsForRoom('garden');

  const prePropsMarkup = preProps
    .map((prop) => {
      if (prop.id === 'garden_nursery_frame') {
        return renderLayoutPropSprite(prop, {
          state,
          roomFx,
          spotTiers,
          showInteractive,
          decorMode,
          justUpgradedSpot,
          skipDefaultHitBoxes: true,
          overlayMarkup: renderGardenNurseryPlots(state, showInteractive),
        });
      }
      return renderLayoutPropSprite(prop, {
        state,
        roomFx,
        spotTiers,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        isPlayingMusic,
      });
    })
    .join('\n');

  const depthItems = rawDepthProps.map((prop) => {
    let overlayMarkup = '';
    if (prop.id === 'garden_gramophone' && isPlayingMusic) {
      overlayMarkup = renderFloatingMusicNotes(prop.x + 20, prop.y - 6);
    } else if (prop.id === 'garden_picnic_table') {
      const basketHit = showInteractive
        ? renderLayoutHitBoxRect(
            { x: prop.x + 12, y: prop.y + 4, w: 38, h: 28, rx: 8 },
            {
              type: 'furniture-game',
              gameId: 'bentoPack',
              propId: 'garden_bento',
              label: 'Picnic Treats: Play Bento Pack',
            }
          )
        : '';
      const bouquet = renderLivingBouquetSvg(state?.house?.garden?.bouquets?.garden, prop.x + 126, prop.y + 22, {
        roomId: 'garden',
        interactive: showInteractive,
        scale: 0.78,
      });
      overlayMarkup = `${basketHit}${bouquet}`;
    }

    return {
      depthY: prop.depthY,
      markup: renderLayoutPropSprite(prop, {
        state,
        roomFx,
        spotTiers,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        isPlayingMusic,
        overlayMarkup,
      }),
    };
  });

  const skyAndShellMarkup = renderCachedSkyAndShell('garden', shellStyle, mode, uid, layout, spotTiers);
  const richCtx = {
    lighting: mode,
    uid,
    roomStyle: shellStyle,
    roomFx,
    showInteractive,
    decorMode,
    livingHome: effLivingHome,
    scrapbook: effScrapbook,
    weather: effWeather,
    localHour: effLocalHour,
  };
  const richWallMarkup = renderRoomRichWallAndWings('garden', { ...richCtx, skipWallHits: true });
  const richRugsMarkup = renderRoomRichFloorRugs('garden', richCtx);
  const richDepthProps = getRoomRichDepthProps('garden', richCtx);
  const lightLayerMarkup = renderVolumetricLightLayer('garden', mode, uid, layout, {
    spotTiers,
    roomFx,
    weather: effWeather,
    localHour: effLocalHour,
  });
  const atmoGradeMarkup = renderRoomAtmosphereGrade('garden', mode, uid, {
    weather: effWeather,
    localHour: effLocalHour,
  });
  const richHitsMarkup = showInteractive ? renderRoomRichInteractiveHits('garden', richCtx) : '';

  return `
    <!-- Layer 0+1: Zero-Mask Shell & Live Sky -->
    ${skyAndShellMarkup}

    <!-- Layer 1b: Rich Side-Wing Extensions & Core Built-Ins -->
    ${richWallMarkup}

    <!-- Layer 2: Upgradeable Wall/Overhead Spots (Pergola & Pond) + Couple Props -->
    <g id="room-layer-wall-spots" class="room-layer room-layer-wall-spots">
      ${wallSpotsMarkup}
      ${renderQuestionJarProp(state, 206, 212, { shelf: false, scale: 0.72 })}
      ${renderWallCalendarProp(state, 260, 224, { scale: 0.68 })}
    </g>

    ${petStageShell}

    <!-- Layer 3: Base Furniture Stage & Heirloom Rugs strictly BEFORE #room-depth-stage -->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${richRugsMarkup}
      ${prePropsMarkup}
      ${embedCounterGiftParcel(state?.counterGift, 214, 304, 0.38)}
    </g>

    <!-- Layer 4: 2.5D Y-Sorted Depth Stage -->
    ${buildSortedDepthStage([...actors, ...depthItems, ...richDepthProps])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- Layer 5: 4-Stop Volumetric Light Cones, Bounce Pools & Split Atmospheric Grade -->
    ${lightLayerMarkup}
    ${atmoGradeMarkup}

    <!-- Layer 6: Chalk Anchors & Top-Layer Rich Interactive Hitboxes -->
    ${chalkAnchorsMarkup}
    ${richHitsMarkup}
  `;
}

// ============================================================================
// 4. STARLIGHT ATTIC LOFT (loft) - Studio Ghibli Backdrop & 2.5D Sprites
// ============================================================================

const VALID_CLAW_PLUSHIE_IDS = new Set(CLAW_PLUSHIES.map((p) => p.id));

function renderLoftShelfPlushies(state) {
  const rawList = Array.isArray(state?.ownedPlushies) ? state.ownedPlushies : [];
  const won = [];
  const seen = new Set();
  for (const id of rawList) {
    if (!seen.has(id) && (VALID_CLAW_PLUSHIE_IDS.has(id) || CLAW_PLUSHIES.some((p) => p.id === id))) {
      seen.add(id);
      won.push(id);
      if (won.length >= LOFT_SHELF_CUBBY_SLOTS.length) break;
    }
  }
  if (!won.length) return '';

  return `<g class="loft-plushie-display" pointer-events="none">
    ${won
      .map((plushId, idx) => {
        const slot = LOFT_SHELF_CUBBY_SLOTS[idx];
        if (!slot) return '';
        return `<g class="loft-shelf-plushie" data-plushie-id="${escAttr(plushId)}" transform="translate(${slot.x}, ${slot.y}) scale(0.28)">
          ${renderPlushieShelfItemSVG(plushId, { size: 64 })}
        </g>`;
      })
      .join('')}
  </g>`;
}

export function renderLoftSpotArt(spotId, tier = 0) {
  const t = clampTier(tier);
  if (spotId === 'loft_vinyl' || spotId === 'loft_bed') {
    return renderForegroundSpotTier(spotId, t, { interactive: false });
  }
  if (spotId === 'loft_skylight' || spotId === 'loft_shelf') {
    return renderWallSpotTier(spotId, t, { showInteractive: false });
  }
  return '';
}

export function renderLoftDioramaBody({
  state,
  lighting,
  uid = 'hcl',
  roomStyle = null,
  weather = null,
  localHour = null,
  livingHome = null,
  scrapbook = null,
  avatarStageMarkup = '',
  petStageMarkup = '',
  chalkAnchorsMarkup = '',
} = {}) {
  ensureRoomDynamicStyles();
  ensureRoomRichStyles();
  ensureWallSpotStyles();
  const mode = normLighting(lighting || state?.lighting || 'day');
  const decorMode = state?.ui?.activeDrawer === 'decor';
  const showInteractive = !decorMode;
  const justUpgradedSpot = state?.ui?.justUpgradedSpot || null;
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrack && activeTrack !== 'track_none');

  const layout = getRoomLayout('loft');
  const effStyle = resolveEffectiveRoomStyle(state, 'loft', roomStyle);
  const effWeather = weather != null ? normalizeRoomWeather(weather) : resolveEffectiveRoomWeather(state);
  const effLocalHour = localHour != null ? normalizeLocalHour(localHour) : resolveEffectiveLocalHour(state);
  const shellStyle = { ...effStyle, weather: effWeather, localHour: effLocalHour };
  const effLivingHome = livingHome ?? state?.livingHome ?? null;
  const effScrapbook = Array.isArray(scrapbook) ? scrapbook : (Array.isArray(state?.scrapbook) ? state.scrapbook : []);
  const spotTiers = buildSpotTiersMap(state);
  const roomFx = resolveEffectiveRoomFx(state, 'loft');
  const wallSpots = getWallSpotsForRoom('loft');

  const wallCtx = {
    ...roomFx,
    roomFx,
    state,
    decorMode,
    showInteractive,
    interactive: showInteractive,
  };
  const wallSpotsMarkup = wallSpots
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
  const preProps = getPreStagePropsForRoom('loft');
  const rawDepthProps = getDepthPropsForRoom('loft');

  const prePropsMarkup = preProps
    .map((prop) => {
      let overlayMarkup = '';
      if (prop.id === 'loft_vinyl_console') {
        const notes = isPlayingMusic ? renderFloatingMusicNotes(prop.x + 22, prop.y - 8) : '';
        const bouquet = renderLivingBouquetSvg(state?.house?.garden?.bouquets?.loft, prop.x + 76, prop.y + 12, {
          roomId: 'loft',
          interactive: showInteractive,
          scale: 0.76,
        });
        overlayMarkup = `${notes}${bouquet}`;
      }
      return renderLayoutPropSprite(prop, {
        state,
        roomFx,
        spotTiers,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        isPlayingMusic,
        overlayMarkup,
      });
    })
    .join('\n');

  const depthItems = rawDepthProps.map((prop) => {
    let overlayMarkup = '';
    if (prop.id === 'loft_cloud_bed' && showInteractive) {
      overlayMarkup = renderLayoutHitBoxRect(
        { x: prop.x, y: prop.y + 36, w: 36, h: 44, rx: 6 },
        {
          type: 'furniture-game',
          gameId: 'cozyChess',
          propId: 'loft_chess',
          label: 'Bedside Game Trunk: Play Cozy Chess',
        }
      );
    }
    return {
      depthY: prop.depthY,
      markup: renderLayoutPropSprite(prop, {
        state,
        roomFx,
        spotTiers,
        showInteractive,
        decorMode,
        justUpgradedSpot,
        isPlayingMusic,
        overlayMarkup,
      }),
    };
  });

  const skyAndShellMarkup = renderCachedSkyAndShell('loft', shellStyle, mode, uid, layout, spotTiers);
  const richCtx = {
    lighting: mode,
    uid,
    roomStyle: shellStyle,
    roomFx,
    showInteractive,
    decorMode,
    livingHome: effLivingHome,
    scrapbook: effScrapbook,
    weather: effWeather,
    localHour: effLocalHour,
  };
  const richWallMarkup = renderRoomRichWallAndWings('loft', { ...richCtx, skipWallHits: true });
  const richRugsMarkup = renderRoomRichFloorRugs('loft', richCtx);
  const richDepthProps = getRoomRichDepthProps('loft', richCtx);
  const lightLayerMarkup = renderVolumetricLightLayer('loft', mode, uid, layout, {
    spotTiers,
    roomFx,
    weather: effWeather,
    localHour: effLocalHour,
  });
  const atmoGradeMarkup = renderRoomAtmosphereGrade('loft', mode, uid, {
    weather: effWeather,
    localHour: effLocalHour,
  });
  const richHitsMarkup = showInteractive ? renderRoomRichInteractiveHits('loft', richCtx) : '';

  return `
    <!-- Layer 0+1: Zero-Mask Attic Loft Shell & Window-Clipped Sky -->
    ${skyAndShellMarkup}

    <!-- Layer 1b: Rich Side-Wing Extensions, Eaves Wardrobe & Canopy -->
    ${richWallMarkup}

    <!-- Layer 2: Upgradeable Wall Spots (Skylight & Plushie Shelf) + Live Plushies & Couple Props -->
    <g id="room-layer-wall-spots" class="room-layer room-layer-wall-spots">
      ${wallSpotsMarkup}
      ${renderLoftShelfPlushies(state)}
      ${renderWallCalendarProp(state, 62, 66, { scale: 0.78 })}
      ${renderQuestionJarProp(state, 336, 124, { shelf: true, scale: 0.8 })}
    </g>

    ${petStageShell}

    <!-- Layer 3: Base Furniture Stage & Heirloom Rugs strictly BEFORE #room-depth-stage -->
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${richRugsMarkup}
      ${prePropsMarkup}
      ${embedCounterGiftParcel(state?.counterGift, 18, 258, 0.36)}
    </g>

    <!-- Layer 4: 2.5D Y-Sorted Depth Stage -->
    ${buildSortedDepthStage([...actors, ...depthItems, ...richDepthProps])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- Layer 5: 4-Stop Volumetric Light Cones, Bounce Pools & Split Atmospheric Grade -->
    ${lightLayerMarkup}
    ${atmoGradeMarkup}

    <!-- Layer 6: Chalk Anchors & Top-Layer Rich Interactive Hitboxes -->
    ${chalkAnchorsMarkup}
    ${richHitsMarkup}
  `;
}

// ============================================================================
// 5. EXTRA SPOT THUMBNAILS (110x86 Studio Ghibli Previews for patio_* & loft_*)
// ============================================================================

export function renderExtraSpotThumbnail(spotId, tier = 0) {
  return renderSpotThumbnailSvg(spotId, clampTier(tier));
}
