// Honeycrumb Nook v2: Garden Patio, Starlight Attic Loft, Sky Views,
// Wallpaper & Flooring Surfaces, Swatches, and Extra Spot Thumbnails.
// Hand-inked storybook gouache aesthetic with warm #4A352A espresso outlines.
// Strict Rules: Pure printable ASCII only (zero em-dashes, en-dashes, or emojis).

import { WALLPAPERS, FLOORINGS, SKY_VIEWS, CLAW_PLUSHIES } from './catalog.js';
import { renderPlushieShelfItemSVG } from './minigames-extra.js';
import { renderCounterGiftParcelSVG } from './rewards.js';
import { getEffectivePlotGrowth } from './state.js';
import { renderFlowerSvg, renderLivingBouquetSvg, ensureHouseRoomStyles } from './art-house-rooms.js';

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
       data-action="open-question-jar"
       role="button"
       tabindex="0"
       aria-label="Open Daily Question Jar"
       style="cursor:pointer"
       transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      <rect x="-22" y="-26" width="44" height="46" fill="transparent"/>
      ${
        showShelf
          ? `<rect x="-15" y="9" width="30" height="5.5" rx="2.5" fill="#D9A16C" stroke="${INK}" stroke-width="1.9"/>
             <path d="M-11 14.5 L-11 19 L-6 14.5 Z M11 14.5 L11 19 L6 14.5 Z" fill="#BC824E" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
          : `<ellipse cx="0" cy="10" rx="11" ry="3" fill="${SHADOW}"/>`
      }
      <!-- Cork lid & twine ribbon -->
      <rect x="-6.5" y="-14" width="13" height="5.5" rx="2" fill="#D59A62" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-8" y="-9.5" width="16" height="3.2" rx="1.4" fill="#F29AA6" stroke="${INK}" stroke-width="1.5"/>
      <!-- Glass apothecary jar body -->
      <path d="M-8 -6 L8 -6 C10.5 -3 11 2 10 8 C9.5 9.8 7.5 10.5 0 10.5 C-7.5 10.5 -9.5 9.8 -10 8 C-11 2 -10.5 -3 -8 -6 Z"
            fill="#FFF7E2" fill-opacity="0.88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Folded pastel question slips inside jar -->
      <rect x="-6.5" y="1" width="6.5" height="6" rx="1.2" transform="rotate(-14 -3 4)" fill="#F9C5CC" stroke="${INK}" stroke-width="1.1"/>
      <rect x="0.5" y="1.5" width="6.5" height="5.8" rx="1.2" transform="rotate(11 4 4)" fill="#C6E0B1" stroke="${INK}" stroke-width="1.1"/>
      <rect x="-3" y="-2.5" width="6.5" height="5.5" rx="1.2" transform="rotate(4 0 0)" fill="#FFE79E" stroke="${INK}" stroke-width="1.1"/>
      <!-- Tiny glass glint -->
      <path d="M-6 -2 L-6 5" stroke="${CREAM_HI}" stroke-width="1.9" stroke-linecap="round" opacity="0.82"/>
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
       data-action="open-calendar"
       role="button"
       tabindex="0"
       aria-label="Open Couple Calendar, Day ${dayNum}"
       style="cursor:pointer"
       transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      <rect x="-22" y="-24" width="44" height="48" fill="transparent"/>
      <!-- Hanging string & brass nail -->
      <path d="M-11 -13 L0 -21 L11 -13" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="0" cy="-21" r="2.2" fill="#E5B25D" stroke="${INK}" stroke-width="1.2"/>
      <!-- Contact shadow -->
      <rect x="-15" y="-12" width="32" height="33" rx="4" fill="${SHADOW}" transform="translate(1.5, 2)"/>
      <!-- Cream tear-off calendar card -->
      <rect x="-16" y="-14" width="32" height="34" rx="4" fill="#FFF9EE" stroke="${INK}" stroke-width="2"/>
      <!-- Berry-rose top header band -->
      <path d="M-16 -10 C-16 -12.5 -14.2 -14 -12 -14 L12 -14 C14.2 -14 16 -12.5 16 -10 L16 -4 L-16 -4 Z"
            fill="#E87A88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Binding rings -->
      <circle cx="-8" cy="-14" r="2.1" fill="#FFF4E2" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="8" cy="-14" r="2.1" fill="#FFF4E2" stroke="${INK}" stroke-width="1.3"/>
      <!-- Tiny heart pin on header -->
      <path d="M0 -6.4 C-1.8 -7.8 -3.4 -9 -3.4 -10.3 C-3.4 -11.4 -2.5 -12 -1.6 -11.8 C-0.8 -11.6 -0.3 -11.1 0 -10.5 C0.3 -11.1 0.8 -11.6 1.6 -11.8 C2.5 -12 3.4 -11.4 3.4 -10.3 C3.4 -9 1.8 -7.8 0 -6.4 Z" fill="#FFF8EC"/>
      <!-- Day X label -->
      <text x="0" y="10.5" text-anchor="middle" font-family="'Fredoka', 'Quicksand', ui-rounded, system-ui, sans-serif" font-size="9.5" font-weight="700" fill="${INK}">Day ${dayNum}</text>
      <!-- Tiny baseline accent -->
      <line x1="-8" y1="14.5" x2="8" y2="14.5" stroke="#E5C8AC" stroke-width="1.4" stroke-linecap="round"/>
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

function normLighting(lighting) {
  if (lighting === 'golden' || lighting === 'dusk') return lighting;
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

function embedCounterGiftParcel(gift, x, y, scale = 0.44, depthY = null) {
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
    <g class="counter-gift-parcel" data-action="tap-counter-gift"${depthAttr} style="cursor:pointer" transform="translate(${f1(x)}, ${f1(y)}) scale(${scale})">
      ${sized}
    </g>
  `;
}

// ============================================================================
// 0. UNIFIED Y-DEPTH STAGE HELPERS (Shared by Bakery, Garden & Loft)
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

// Balanced <g ...> / </g> scanner so nested groups inside chibis/pets stay intact.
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
        // Keep an empty metadata carrier for #room-pet-stage while promoting #room-pet-actor into #room-depth-stage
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
// 1. SKY VIEW SCENES (sky_meadow, sky_sakura, sky_harbor, sky_rainy)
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
  const [c0, c1, c2] = SKY_PALETTES[safeSky][mode];
  const px = (t) => f1(x + w * t);
  const py = (t) => f1(y + h * t);
  const sc = Math.max(0.55, Math.min(1.25, Math.min(w / 145, h / 115)));
  const transparentBg = Boolean(opts?.transparentBg);

  let sceneBody = '';

  if (safeSky === 'sky_meadow') {
    const hillFar = mode === 'dusk' ? '#4F5A96' : mode === 'golden' ? '#E4A8C2' : '#B6CDF5';
    const hillBack = mode === 'dusk' ? '#3E5576' : mode === 'golden' ? '#A8CC74' : '#88D970';
    const hillFore = mode === 'dusk' ? '#2E4760' : mode === 'golden' ? '#7CB55C' : '#56B254';
    const cloudFill = mode === 'golden' ? '#FFF0DF' : '#FFFFFF';
    const cloudUnder = mode === 'golden' ? '#FFC4A6' : '#D4EFFF';
    const cloudStroke = mode === 'golden' ? '#E4987E' : '#7BC4EC';
    const winLit = mode === 'dusk' ? '#FFE46E' : mode === 'golden' ? '#FFEE94' : '#FFF8CC';
    const millX = x + w * 0.73;
    const millY = y + h * 0.76;

    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 6)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.25, y + h * 0.29, sc * 0.98, cloudFill, cloudStroke, 'hcr-cloud-a', cloudUnder) : ''}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.69, y + h * 0.39, sc * 0.82, cloudFill, cloudStroke, 'hcr-cloud-b', cloudUnder) : ''}
      <!-- Far pastel periwinkle hills for airy Ghibli depth -->
      <path d="M${px(0)} ${py(0.75)} Q${px(0.26)} ${py(0.57)} ${px(0.54)} ${py(0.7)} Q${px(0.8)} ${py(0.59)} ${px(1)} ${py(0.72)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillFar}"/>
      <!-- Rolling sunlit spring-emerald hills -->
      <path d="M${px(0)} ${py(0.8)} Q${px(0.28)} ${py(0.64)} ${px(0.56)} ${py(0.76)} Q${px(0.8)} ${py(0.66)} ${px(1)} ${py(0.78)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillBack}" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.28"/>
      <!-- Cute red-roofed storybook windmill -->
      <g transform="translate(${f1(millX)}, ${f1(millY)}) scale(${f1(sc * 0.8)})">
        <path d="M-9 2 L-6 -20 L6 -20 L9 2 Z" fill="${mode === 'dusk' ? '#6D76A8' : '#FFFDF5'}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M-8.5 -19 L0 -28.5 L8.5 -19 Z" fill="${mode === 'dusk' ? '#8A5A88' : '#F26258'}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="-2.5" y="-12" width="5" height="6" rx="2" fill="${winLit}" stroke="${INK}" stroke-width="1.2"/>
        <g transform="translate(0, -19)">
          <line x1="-14" y1="-12" x2="14" y2="12" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <line x1="14" y1="-12" x2="-14" y2="12" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="2.6" fill="#FFD95A" stroke="${INK}" stroke-width="1.4"/>
        </g>
      </g>
      <!-- Tiny sunlit meadow fence posts along left slope -->
      <g stroke="${mode === 'dusk' ? '#707AA6' : '#E2AE76'}" stroke-width="${f1(1.8 * sc)}" stroke-linecap="round">
        <line x1="${px(0.1)}" y1="${py(0.84)}" x2="${px(0.36)}" y2="${py(0.81)}"/>
        <line x1="${px(0.14)}" y1="${py(0.79)}" x2="${px(0.14)}" y2="${py(0.89)}"/>
        <line x1="${px(0.24)}" y1="${py(0.78)}" x2="${px(0.24)}" y2="${py(0.88)}"/>
        <line x1="${px(0.34)}" y1="${py(0.77)}" x2="${px(0.34)}" y2="${py(0.87)}"/>
      </g>
      <!-- Foreground lush clover hill -->
      <path d="M${px(0)} ${py(0.88)} Q${px(0.34)} ${py(0.78)} ${px(0.68)} ${py(0.87)} Q${px(0.86)} ${py(0.82)} ${px(1)} ${py(0.89)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillFore}"/>
      ${
        mode === 'dusk'
          ? `
        <g class="hcr-firefly-a"><circle cx="${px(0.24)}" cy="${py(0.76)}" r="4.5" fill="#FFE46E" fill-opacity="0.38"/><circle cx="${px(0.24)}" cy="${py(0.76)}" r="1.7" fill="#FFF8CC"/></g>
        <g class="hcr-firefly-b"><circle cx="${px(0.56)}" cy="${py(0.72)}" r="5" fill="#FFE46E" fill-opacity="0.38"/><circle cx="${px(0.56)}" cy="${py(0.72)}" r="1.8" fill="#FFF8CC"/></g>
        <g class="hcr-firefly-c"><circle cx="${px(0.82)}" cy="${py(0.82)}" r="4.2" fill="#FFE46E" fill-opacity="0.34"/><circle cx="${px(0.82)}" cy="${py(0.82)}" r="1.5" fill="#FFF8CC"/></g>
      `
          : `
        <circle cx="${px(0.18)}" cy="${py(0.92)}" r="2.2" fill="#FF9CB5"/>
        <circle cx="${px(0.31)}" cy="${py(0.88)}" r="2.0" fill="#FFFFFF"/>
        <circle cx="${px(0.45)}" cy="${py(0.9)}" r="2.1" fill="#FFE26B"/>
        <circle cx="${px(0.66)}" cy="${py(0.93)}" r="2.2" fill="#FF9CB5"/>
        <circle cx="${px(0.82)}" cy="${py(0.89)}" r="2.0" fill="#FFE26B"/>
        <circle cx="${px(0.91)}" cy="${py(0.93)}" r="1.9" fill="#FFFFFF"/>
      `
      }
    `;
  } else if (safeSky === 'sky_sakura') {
    const ridgeBack = mode === 'dusk' ? '#584B8C' : mode === 'golden' ? '#E4A8C0' : '#C6C4F4';
    const ridgeFore = mode === 'dusk' ? '#3F4B74' : mode === 'golden' ? '#9CC874' : '#84D674';
    const bark = mode === 'dusk' ? '#5A3E4E' : '#85584A';
    const petalA = mode === 'dusk' ? '#F2A4C2' : '#FF9DC0';
    const petalB = mode === 'dusk' ? '#FAC8DC' : '#FFC8DE';
    const petalC = mode === 'dusk' ? '#FFF0F6' : '#FFF6FA';

    const blossom = (bx, by, r) => `
      <g transform="translate(${f1(bx)}, ${f1(by)})">
        <circle cx="${f1(-r * 0.55)}" cy="${f1(-r * 0.25)}" r="${f1(r * 0.55)}" fill="${petalA}"/>
        <circle cx="${f1(r * 0.55)}" cy="${f1(-r * 0.25)}" r="${f1(r * 0.55)}" fill="${petalB}"/>
        <circle cx="${f1(-r * 0.35)}" cy="${f1(r * 0.45)}" r="${f1(r * 0.52)}" fill="${petalB}"/>
        <circle cx="${f1(r * 0.35)}" cy="${f1(r * 0.45)}" r="${f1(r * 0.52)}" fill="${petalA}"/>
        <circle cx="0" cy="${f1(-r * 0.58)}" r="${f1(r * 0.52)}" fill="${petalC}"/>
        <circle cx="0" cy="0" r="${f1(r * 0.26)}" fill="#FFE46E"/>
      </g>
    `;

    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.5, y + h * 0.32, sc * 0.85, '#FFFFFF', '#A8C8EE', 'hcr-cloud-a', '#E2F0FF') : ''}
      <!-- Distant pastel sakura park ridges -->
      <path d="M${px(0)} ${py(0.76)} Q${px(0.32)} ${py(0.62)} ${px(0.64)} ${py(0.74)} Q${px(0.84)} ${py(0.66)} ${px(1)} ${py(0.75)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${ridgeBack}"/>
      <path d="M${px(0)} ${py(0.86)} Q${px(0.35)} ${py(0.76)} ${px(0.7)} ${py(0.86)} Q${px(0.88)} ${py(0.81)} ${px(1)} ${py(0.87)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${ridgeFore}"/>
      <!-- Left cherry blossom branch -->
      <path d="M${px(-0.02)} ${py(0.28)} Q${px(0.18)} ${py(0.24)} ${px(0.36)} ${py(0.38)} M${px(0.15)} ${py(0.27)} Q${px(0.22)} ${py(0.15)} ${px(0.31)} ${py(0.14)}" fill="none" stroke="${bark}" stroke-width="${f1(3.8 * sc)}" stroke-linecap="round"/>
      <path d="M${px(-0.02)} ${py(0.28)} Q${px(0.18)} ${py(0.24)} ${px(0.36)} ${py(0.38)}" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Right cherry blossom branch -->
      <path d="M${px(1.02)} ${py(0.22)} Q${px(0.82)} ${py(0.26)} ${px(0.66)} ${py(0.36)} M${px(0.86)} ${py(0.24)} Q${px(0.78)} ${py(0.14)} ${px(0.7)} ${py(0.15)}" fill="none" stroke="${bark}" stroke-width="${f1(3.6 * sc)}" stroke-linecap="round"/>
      <!-- Crisp sakura blossom puffs -->
      ${blossom(x + w * 0.1, y + h * 0.25, 10 * sc)}
      ${blossom(x + w * 0.22, y + h * 0.29, 11 * sc)}
      ${blossom(x + w * 0.31, y + h * 0.17, 8.5 * sc)}
      ${blossom(x + w * 0.35, y + h * 0.37, 8 * sc)}
      ${blossom(x + w * 0.9, y + h * 0.21, 10.5 * sc)}
      ${blossom(x + w * 0.77, y + h * 0.29, 10 * sc)}
      ${blossom(x + w * 0.69, y + h * 0.17, 8 * sc)}
      ${blossom(x + w * 0.65, y + h * 0.36, 7.5 * sc)}
      <!-- Drifting sakura petals -->
      <g transform="translate(${px(0.44)}, ${py(0.48)}) rotate(-24)">
        <g class="hcr-mote-a"><ellipse cx="0" cy="0" rx="${f1(3.6 * sc)}" ry="${f1(2.1 * sc)}" fill="${petalA}" stroke="${INK}" stroke-width="0.9"/></g>
      </g>
      <g transform="translate(${px(0.58)}, ${py(0.58)}) rotate(28)">
        <g class="hcr-mote-b"><ellipse cx="0" cy="0" rx="${f1(3.2 * sc)}" ry="${f1(1.9 * sc)}" fill="${petalB}" stroke="${INK}" stroke-width="0.8"/></g>
      </g>
      <g transform="translate(${px(0.28)}, ${py(0.62)}) rotate(16)">
        <g class="hcr-mote-c"><ellipse cx="0" cy="0" rx="${f1(3 * sc)}" ry="${f1(1.8 * sc)}" fill="${petalC}" stroke="${INK}" stroke-width="0.8"/></g>
      </g>
      <g transform="translate(${px(0.72)}, ${py(0.54)}) rotate(-32)">
        <g class="hcr-mote-a"><ellipse cx="0" cy="0" rx="${f1(3.3 * sc)}" ry="${f1(1.9 * sc)}" fill="${petalA}" stroke="${INK}" stroke-width="0.8"/></g>
      </g>
      <g transform="translate(${px(0.49)}, ${py(0.73)}) rotate(20)">
        <g class="hcr-mote-b"><ellipse cx="0" cy="0" rx="${f1(2.9 * sc)}" ry="${f1(1.7 * sc)}" fill="${petalB}"/></g>
      </g>
    `;
  } else if (safeSky === 'sky_harbor') {
    const seaTop = mode === 'dusk' ? '#364A88' : mode === 'golden' ? '#6CAEC8' : '#4EC0F4';
    const seaBot = mode === 'dusk' ? '#26386D' : mode === 'golden' ? '#5290AE' : '#3CA6DF';
    const landFill = mode === 'dusk' ? '#405672' : mode === 'golden' ? '#8AC06A' : '#6FD16A';
    const waveCol = mode === 'dusk' ? '#B2C8F0' : mode === 'golden' ? '#FFF0B4' : '#FFFFFF';
    const lhX = x + w * 0.8;
    const lhY = y + h * 0.69;
    const boatX = x + w * 0.32;
    const boatY = y + h * 0.78;

    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.24, y + h * 0.24, sc * 0.88, mode === 'golden' ? '#FFF0DF' : '#FFFFFF', mode === 'golden' ? '#E4987E' : '#7BC4EC', 'hcr-cloud-a', mode === 'golden' ? '#FFC4A6' : '#D4EFFF') : ''}
      <!-- Sparkling sea horizon band -->
      <rect x="${f1(x)}" y="${py(0.68)}" width="${f1(w)}" height="${f1(h * 0.34)}" fill="${seaTop}"/>
      <rect x="${f1(x)}" y="${py(0.84)}" width="${f1(w)}" height="${f1(h * 0.18)}" fill="${seaBot}"/>
      <line x1="${f1(x)}" y1="${py(0.68)}" x2="${f1(x + w)}" y2="${py(0.68)}" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.38"/>
      <!-- Shimmering sea wave glints -->
      <g stroke="${waveCol}" stroke-width="${f1(1.7 * sc)}" stroke-linecap="round" opacity="0.82">
        <line x1="${px(0.12)}" y1="${py(0.75)}" x2="${px(0.24)}" y2="${py(0.75)}"/>
        <line x1="${px(0.46)}" y1="${py(0.73)}" x2="${px(0.62)}" y2="${py(0.73)}"/>
        <line x1="${px(0.18)}" y1="${py(0.87)}" x2="${px(0.36)}" y2="${py(0.87)}"/>
        <line x1="${px(0.52)}" y1="${py(0.91)}" x2="${px(0.72)}" y2="${py(0.91)}"/>
      </g>
      <!-- Sunny emerald coastal headland on right -->
      <path d="M${px(0.64)} ${py(0.75)} Q${px(0.76)} ${py(0.63)} ${px(1)} ${py(0.68)} L${px(1)} ${py(0.8)} Q${px(0.8)} ${py(0.82)} ${px(0.64)} ${py(0.75)} Z" fill="${landFill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <!-- Crisp red-and-white striped coastal lighthouse -->
      <g transform="translate(${f1(lhX)}, ${f1(lhY)}) scale(${f1(sc * 0.88)})">
        ${
          mode === 'dusk' || mode === 'golden'
            ? `<polygon points="0,-24 -68,-38 -68,-8" fill="#FFE680" fill-opacity="${mode === 'dusk' ? '0.36' : '0.24'}"/>
               <circle cx="0" cy="-24" r="12" fill="#FFE680" fill-opacity="${mode === 'dusk' ? '0.54' : '0.3'}"/>`
            : ''
        }
        <path d="M-7 2 L-5 -20 L5 -20 L7 2 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M-6 -6 L6 -6 L5.5 -12 L-5.5 -12 Z" fill="#F4635C"/>
        <path d="M-7 2 L-5 -20 L5 -20 L7 2 Z" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="-6.5" y="-22" width="13" height="2.8" rx="1" fill="${INK}"/>
        <rect x="-4" y="-28" width="8" height="6" rx="1.5" fill="#FFE67A" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-6 -28 L0 -34 L6 -28 Z" fill="#F4635C" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      </g>
      <!-- Tiny bobbing sailboat -->
      <g transform="translate(${f1(boatX)}, ${f1(boatY)}) scale(${f1(sc * 0.85)})">
        <g class="hcr-cloud-b">
          <path d="M-11 0 L11 0 L7 6 L-7 6 Z" fill="#F08A62" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
          <line x1="0" y1="0" x2="0" y2="-18" stroke="${INK}" stroke-width="1.6"/>
          <path d="M0 -17 L10 -3 L0 -3 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M-1 -14 L-8 -3 L-1 -3 Z" fill="#FFF0C4" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
          ${mode === 'dusk' ? '<circle cx="0" cy="-2" r="2.2" fill="#FFE46E"/>' : ''}
        </g>
      </g>
      ${
        mode !== 'dusk'
          ? `
        <g fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity="0.65">
          <path d="M${px(0.45)} ${py(0.36)} Q${px(0.48)} ${py(0.32)} ${px(0.51)} ${py(0.36)} Q${px(0.54)} ${py(0.32)} ${px(0.57)} ${py(0.36)}"/>
          <path d="M${px(0.56)} ${py(0.45)} Q${px(0.58)} ${py(0.42)} ${px(0.6)} ${py(0.45)} Q${px(0.62)} ${py(0.42)} ${px(0.64)} ${py(0.45)}"/>
        </g>`
          : ''
      }
    `;
  } else if (safeSky === 'sky_aurora_glow') {
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 7)}
      <path d="M${px(0)} ${py(0.42)} Q${px(0.28)} ${py(0.18)} ${px(0.56)} ${py(0.38)} T${px(1)} ${py(0.24)} L${px(1)} ${py(0.44)} Q${px(0.72)} ${py(0.6)} ${px(0.42)} ${py(0.48)} T${px(0)} ${py(0.6)} Z" fill="#8CF0CE" fill-opacity="0.52"/>
      <path d="M${px(0)} ${py(0.56)} Q${px(0.3)} ${py(0.36)} ${px(0.6)} ${py(0.52)} T${px(1)} ${py(0.38)} L${px(1)} ${py(0.58)} Q${px(0.68)} ${py(0.72)} ${px(0.36)} ${py(0.6)} T${px(0)} ${py(0.7)} Z" fill="#CDB4F8" fill-opacity="0.46"/>
      <path d="M${px(0)} ${py(0.84)} Q${px(0.25)} ${py(0.66)} ${px(0.5)} ${py(0.78)} Q${px(0.76)} ${py(0.62)} ${px(1)} ${py(0.8)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${mode === 'dusk' ? '#2A3A6A' : '#394B82'}"/>
    `;
  } else if (safeSky === 'sky_paris_twilight') {
    const pRoof = mode === 'dusk' ? '#515D8C' : mode === 'golden' ? '#927B9B' : '#8898BC';
    const pTower = mode === 'dusk' ? '#D694AA' : mode === 'golden' ? '#F2B49E' : '#E8A6B8';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.24, y + h * 0.26, sc * 0.85, '#FFE8EC', '#D698AA', 'hcr-cloud-a', '#F4C6D2') : ''}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.78, y + h * 0.22, sc * 0.78, '#FFEBD6', '#D698AA', 'hcr-cloud-b', '#F6C8B8') : ''}
      <path d="M${px(0)} ${py(0.82)} L${px(0.28)} ${py(0.72)} L${px(0.34)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${pRoof}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0.66)} ${py(0.82)} L${px(0.88)} ${py(0.7)} L${px(1)} ${py(0.8)} L${px(1)} ${py(1)} L${px(0.66)} ${py(1)} Z" fill="${pRoof}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0.5)} ${py(0.22)} L${px(0.53)} ${py(0.58)} L${px(0.62)} ${py(0.96)} L${px(0.54)} ${py(0.96)} Q${px(0.5)} ${py(0.76)} ${px(0.46)} ${py(0.96)} L${px(0.38)} ${py(0.96)} L${px(0.47)} ${py(0.58)} Z" fill="${pTower}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="${px(0.5)}" cy="${py(0.21)}" r="${f1(2.8 * sc)}" fill="#FFE67A" stroke="${INK}" stroke-width="1"/>
      ${mode === 'dusk' ? `<circle cx="${px(0.5)}" cy="${py(0.45)}" r="${f1(2 * sc)}" fill="#FFF6B8"/><circle cx="${px(0.5)}" cy="${py(0.65)}" r="${f1(2.2 * sc)}" fill="#FFF6B8"/>` : ''}
    `;
  } else if (safeSky === 'sky_coral_cove') {
    const seaFill = mode === 'dusk' ? '#2A5C88' : mode === 'golden' ? '#3CA8BC' : '#4CC2DA';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 4)}
      ${mode !== 'dusk' ? `<circle cx="${px(0.74)}" cy="${py(0.26)}" r="${f1(12 * sc)}" fill="${mode === 'golden' ? '#FFC27A' : '#FFE67A'}" stroke="${INK}" stroke-width="1.5"/>` : ''}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.28, y + h * 0.24, sc * 0.9, '#FFFFFF', '#76CCE4', 'hcr-cloud-a', '#CEF2FC') : ''}
      <rect x="${px(0)}" y="${py(0.62)}" width="${f1(w)}" height="${f1(h * 0.38)}" fill="${seaFill}"/>
      <path d="M${px(0)} ${py(0.74)} Q${px(0.25)} ${py(0.68)} ${px(0.5)} ${py(0.74)} T${px(1)} ${py(0.72)}" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
      <path d="M${px(0)} ${py(0.86)} Q${px(0.3)} ${py(0.8)} ${px(0.6)} ${py(0.86)} T${px(1)} ${py(0.84)}" fill="none" stroke="#D8F8FC" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
    `;
  } else if (safeSky === 'sky_kyoto_lanterns') {
    const hillCol = mode === 'dusk' ? '#585A8C' : mode === 'golden' ? '#CE9FB8' : '#C4C9EA';
    const lanternGlow = mode === 'dusk' ? '0.45' : '0.2';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      <path d="M${px(0)} ${py(0.78)} Q${px(0.3)} ${py(0.54)} ${px(0.6)} ${py(0.74)} Q${px(0.82)} ${py(0.58)} ${px(1)} ${py(0.76)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillCol}"/>
      <path d="M${px(0.56)} ${py(0.52)} L${px(0.78)} ${py(0.64)} L${px(0.34)} ${py(0.64)} Z" fill="#70728E" stroke="${INK}" stroke-width="1.2"/>
      <rect x="${px(0.42)}" y="${py(0.64)}" width="${f1(w * 0.28)}" height="${f1(h * 0.36)}" fill="#A86854" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="${px(0.14)}" cy="${py(0.16)}" r="${f1(18 * sc)}" fill="#FFB8CE" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="${px(0.88)}" cy="${py(0.18)}" r="${f1(16 * sc)}" fill="#FFD2E0" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="${px(0.24)}" cy="${py(0.36)}" r="${f1(11 * sc)}" fill="#FFE488" fill-opacity="${lanternGlow}"/>
      <circle cx="${px(0.24)}" cy="${py(0.36)}" r="${f1(6.5 * sc)}" fill="#FFE488" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="${px(0.78)}" cy="${py(0.34)}" r="${f1(11 * sc)}" fill="#FFE488" fill-opacity="${lanternGlow}"/>
      <circle cx="${px(0.78)}" cy="${py(0.34)}" r="${f1(6.5 * sc)}" fill="#FFE488" stroke="${INK}" stroke-width="1.3"/>
    `;
  } else if (safeSky === 'sky_alpine_peaks') {
    const peakA = mode === 'dusk' ? '#5872A8' : '#98C0EA';
    const peakB = mode === 'dusk' ? '#6F88BE' : '#B2D4F4';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.28, y + h * 0.22, sc * 0.85, '#FFFFFF', '#8CC2EC', 'hcr-cloud-a', '#D8EEFA') : ''}
      <path d="M${px(0)} ${py(0.92)} L${px(0.28)} ${py(0.42)} L${px(0.58)} ${py(0.92)} Z" fill="${peakA}" stroke="${INK}" stroke-width="1.3"/>
      <path d="M${px(0.28)} ${py(0.42)} L${px(0.4)} ${py(0.62)} L${px(0.28)} ${py(0.58)} L${px(0.16)} ${py(0.62)} Z" fill="#FFFFFF"/>
      <path d="M${px(0.42)} ${py(0.96)} L${px(0.72)} ${py(0.34)} L${px(1)} ${py(0.94)} Z" fill="${peakB}" stroke="${INK}" stroke-width="1.4"/>
      <path d="M${px(0.72)} ${py(0.34)} L${px(0.86)} ${py(0.58)} L${px(0.72)} ${py(0.53)} L${px(0.58)} ${py(0.58)} Z" fill="#FFFFFF"/>
      <circle cx="${px(0.2)}" cy="${py(0.32)}" r="${f1(2.2 * sc)}" fill="#FFFFFF"/>
      <circle cx="${px(0.52)}" cy="${py(0.26)}" r="${f1(2.4 * sc)}" fill="#FFFFFF"/>
      <circle cx="${px(0.84)}" cy="${py(0.38)}" r="${f1(2 * sc)}" fill="#FFFFFF"/>
    `;
  } else if (safeSky === 'sky_aegean_sunset') {
    const seaFill = mode === 'dusk' ? '#2A4E8E' : '#408EE0';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 4)}
      ${mode !== 'dusk' ? `<circle cx="${px(0.5)}" cy="${py(0.58)}" r="${f1(16 * sc)}" fill="#FFD68A" stroke="${INK}" stroke-width="1.4"/>` : ''}
      <rect x="${px(0)}" y="${py(0.66)}" width="${f1(w)}" height="${f1(h * 0.34)}" fill="${seaFill}"/>
      <path d="M${px(0)} ${py(0.86)} L${px(0.12)} ${py(0.62)} L${px(0.32)} ${py(0.68)} L${px(0.32)} ${py(1)} L${px(0)} ${py(1)} Z" fill="#FFFDF9" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0.12)} ${py(0.64)} A${f1(12 * sc)} ${f1(10 * sc)} 0 0 1 ${px(0.3)} ${py(0.64)} Z" fill="#3B78C8" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0.68)} ${py(0.7)} L${px(0.86)} ${py(0.58)} L${px(1)} ${py(0.66)} L${px(1)} ${py(1)} L${px(0.68)} ${py(1)} Z" fill="#FFFDF9" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0.74)} ${py(0.6)} A${f1(11 * sc)} ${f1(9 * sc)} 0 0 1 ${px(0.92)} ${py(0.6)} Z" fill="#3B78C8" stroke="${INK}" stroke-width="1.2"/>
    `;
  } else if (safeSky === 'sky_aurora_fjord') {
    sceneBody = `
      ${renderSkyCelestials(mode === 'day' ? 'dusk' : mode, x, y, w, h, 7)}
      <path d="M${px(0)} ${py(0.46)} Q${px(0.28)} ${py(0.16)} ${px(0.58)} ${py(0.4)} T${px(1)} ${py(0.22)} L${px(1)} ${py(0.44)} Q${px(0.7)} ${py(0.62)} ${px(0.36)} ${py(0.46)} T${px(0)} ${py(0.62)} Z" fill="#76F2CA" fill-opacity="0.58"/>
      <path d="M${px(0)} ${py(0.58)} Q${px(0.3)} ${py(0.38)} ${px(0.62)} ${py(0.54)} T${px(1)} ${py(0.36)} L${px(1)} ${py(0.54)} Q${px(0.66)} ${py(0.7)} ${px(0.34)} ${py(0.58)} T${px(0)} ${py(0.7)} Z" fill="#B99FF6" fill-opacity="0.46"/>
      <path d="M${px(0)} ${py(0.86)} L${px(0.22)} ${py(0.6)} L${px(0.44)} ${py(0.84)} L${px(0.68)} ${py(0.56)} L${px(0.88)} ${py(0.78)} L${px(1)} ${py(0.66)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="#233860"/>
      <rect x="${px(0)}" y="${py(0.86)}" width="${f1(w)}" height="${f1(h * 0.14)}" fill="#2B5B78"/>
    `;
  } else if (safeSky === 'sky_venice_canal') {
    const waterCol = mode === 'dusk' ? '#2A5E70' : '#4EABA6';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 4)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.3, y + h * 0.22, sc * 0.85, '#FFF8EE', '#D8B49C', 'hcr-cloud-a', '#F8DFC8') : ''}
      <rect x="${px(0)}" y="${py(0.68)}" width="${f1(w)}" height="${f1(h * 0.32)}" fill="${waterCol}"/>
      <path d="M${px(0)} ${py(0.7)} L${px(0.2)} ${py(0.46)} L${px(0.34)} ${py(0.46)} L${px(0.34)} ${py(0.7)} Z" fill="#E8A284" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0.66)} ${py(0.7)} L${px(0.74)} ${py(0.3)} L${px(0.8)} ${py(0.18)} L${px(0.86)} ${py(0.3)} L${px(0.92)} ${py(0.7)} Z" fill="#D98A6C" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0.28)} ${py(0.74)} Q${px(0.5)} ${py(0.56)} ${px(0.72)} ${py(0.74)} L${px(0.72)} ${py(0.8)} Q${px(0.5)} ${py(0.66)} ${px(0.28)} ${py(0.8)} Z" fill="#F8EBDC" stroke="${INK}" stroke-width="1.3"/>
      <path d="M${px(0.1)} ${py(0.86)} Q${px(0.4)} ${py(0.82)} ${px(0.7)} ${py(0.86)}" fill="none" stroke="#E8FCF8" stroke-width="1.5" opacity="0.78"/>
    `;
  } else if (safeSky === 'sky_seoul_lantern') {
    const hillCol = mode === 'dusk' ? '#2A345C' : '#64769E';
    sceneBody = `
      ${renderSkyCelestials(mode === 'day' ? 'dusk' : mode, x, y, w, h, 6)}
      <path d="M${px(0)} ${py(0.82)} Q${px(0.28)} ${py(0.58)} ${px(0.56)} ${py(0.76)} Q${px(0.82)} ${py(0.62)} ${px(1)} ${py(0.78)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillCol}"/>
      <path d="M${px(0.1)} ${py(0.74)} L${px(0.34)} ${py(0.62)} L${px(0.58)} ${py(0.74)} Z" fill="#3B4258" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${px(0)} ${py(0.28)} Q${px(0.5)} ${py(0.44)} ${px(1)} ${py(0.26)}" fill="none" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="${px(0.24)}" cy="${py(0.37)}" r="${f1(6.5 * sc)}" fill="#FFD684" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="${px(0.52)}" cy="${py(0.41)}" r="${f1(7 * sc)}" fill="#FFA898" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="${px(0.78)}" cy="${py(0.36)}" r="${f1(6.5 * sc)}" fill="#FFE69E" stroke="${INK}" stroke-width="1.2"/>
    `;
  } else if (safeSky === 'sky_tuscany_hills') {
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 4)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.65, y + h * 0.24, sc * 0.85, '#FFFDF6', '#A8C8E0', 'hcr-cloud-a', '#E2F0FA') : ''}
      <path d="M${px(0)} ${py(0.74)} Q${px(0.26)} ${py(0.52)} ${px(0.54)} ${py(0.72)} Q${px(0.8)} ${py(0.56)} ${px(1)} ${py(0.74)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${mode === 'dusk' ? '#4C6458' : '#8EB462'}"/>
      <path d="M${px(0)} ${py(0.84)} Q${px(0.34)} ${py(0.68)} ${px(0.72)} ${py(0.84)} Q${px(0.88)} ${py(0.78)} ${px(1)} ${py(0.84)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${mode === 'dusk' ? '#3B5046' : '#E8C258'}"/>
      <path d="M${px(0.22)} ${py(0.76)} L${px(0.24)} ${py(0.48)} L${px(0.26)} ${py(0.76)} Z" fill="#3B6244"/>
      <path d="M${px(0.74)} ${py(0.74)} L${px(0.76)} ${py(0.44)} L${px(0.78)} ${py(0.74)} Z" fill="#3B6244"/>
      <circle cx="${px(0.48)}" cy="${py(0.86)}" r="${f1(4.2 * sc)}" fill="#FFD648" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="${px(0.6)}" cy="${py(0.9)}" r="${f1(4 * sc)}" fill="#FFD648" stroke="${INK}" stroke-width="0.9"/>
    `;
  } else if (safeSky === 'sky_maldives_reef') {
    const seaCol = mode === 'dusk' ? '#24667E' : '#3EC8CC';
    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.25, y + h * 0.24, sc * 0.9, '#FFFFFF', '#88D4E6', 'hcr-cloud-a', '#D8F6FA') : ''}
      <rect x="${px(0)}" y="${py(0.64)}" width="${f1(w)}" height="${f1(h * 0.36)}" fill="${seaCol}"/>
      <ellipse cx="${px(0.5)}" cy="${py(0.78)}" rx="${f1(w * 0.36)}" ry="${f1(h * 0.08)}" fill="#7EECE0" opacity="0.62"/>
      <path d="M${px(0.72)} ${py(0.64)} L${px(0.78)} ${py(0.54)} L${px(0.88)} ${py(0.54)} L${px(0.94)} ${py(0.64)} Z" fill="#D8B686" stroke="${INK}" stroke-width="1.1"/>
      <rect x="${px(0.76)}" y="${py(0.64)}" width="${f1(w * 0.14)}" height="${f1(h * 0.08)}" fill="#F6E6CE" stroke="${INK}" stroke-width="1"/>
      <path d="M${px(0.14)} ${py(0.84)} Q${px(0.32)} ${py(0.8)} ${px(0.5)} ${py(0.84)}" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.82"/>
    `;
  } else {
    // sky_rainy: Crisp Rainy Lantern Town (luminous pastel sky-blue mist & glowing butter-gold cottages)
    const cloudA = mode === 'dusk' ? '#4C5696' : mode === 'golden' ? '#B89EC2' : '#D8F0FC';
    const cloudB = mode === 'dusk' ? '#3B4580' : mode === 'golden' ? '#A088B2' : '#C0E2F4';
    const cloudUnder = mode === 'dusk' ? '#323B72' : mode === 'golden' ? '#927BA6' : '#9ECBE6';
    const pineFill = mode === 'dusk' ? '#2C3F72' : mode === 'golden' ? '#5A6088' : '#588EA0';
    const roofFill = mode === 'dusk' ? '#3B497D' : mode === 'golden' ? '#7B6480' : '#6485A2';
    const rainCol = mode === 'dusk' ? '#DCE8FF' : '#FFFFFF';
    const lampAlpha = mode === 'dusk' ? '0.68' : mode === 'golden' ? '0.46' : '0.36';

    sceneBody = `
      <!-- Layered crisp rainclouds -->
      ${renderCloud(x + w * 0.24, y + h * 0.22, sc * 1.12, cloudA, '#5E7C9C', 'hcr-cloud-a', cloudUnder)}
      ${renderCloud(x + w * 0.7, y + h * 0.26, sc * 1.06, cloudB, '#5E7C9C', 'hcr-cloud-b', cloudUnder)}
      <!-- Misty storybook pine ridge -->
      <path d="M${px(0)} ${py(0.76)} L${px(0.1)} ${py(0.6)} L${px(0.2)} ${py(0.74)} L${px(0.32)} ${py(0.58)} L${px(0.44)} ${py(0.74)} L${px(0.58)} ${py(0.6)} L${px(0.72)} ${py(0.74)} L${px(0.86)} ${py(0.57)} L${px(1)} ${py(0.74)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${pineFill}"/>
      <!-- Cozy lantern town rooftops along lower silhouette -->
      <path d="M${px(0)} ${py(0.84)} L${px(0.16)} ${py(0.74)} L${px(0.34)} ${py(0.84)} L${px(0.34)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${roofFill}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M${px(0.46)} ${py(0.86)} L${px(0.64)} ${py(0.72)} L${px(0.84)} ${py(0.86)} L${px(0.84)} ${py(1)} L${px(0.46)} ${py(1)} Z" fill="${roofFill}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <!-- Warm glowing butter-gold town windows & hanging lanterns -->
      <circle cx="${px(0.16)}" cy="${py(0.89)}" r="${f1(11 * sc)}" fill="#FFE46E" fill-opacity="${lampAlpha}"/>
      <rect x="${px(0.13)}" y="${py(0.85)}" width="${f1(w * 0.06)}" height="${f1(h * 0.08)}" rx="1.5" fill="#FFE46E" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="${px(0.64)}" cy="${py(0.88)}" r="${f1(12 * sc)}" fill="#FFE46E" fill-opacity="${lampAlpha}"/>
      <rect x="${px(0.6)}" y="${py(0.84)}" width="${f1(w * 0.08)}" height="${f1(h * 0.08)}" rx="1.5" fill="#FFE46E" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="${px(0.38)}" cy="${py(0.88)}" r="${f1(8 * sc)}" fill="#FFE46E" fill-opacity="${lampAlpha}"/>
      <circle cx="${px(0.38)}" cy="${py(0.88)}" r="${f1(3 * sc)}" fill="#FFF5B0" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="${px(0.89)}" cy="${py(0.87)}" r="${f1(8 * sc)}" fill="#FFE46E" fill-opacity="${lampAlpha}"/>
      <circle cx="${px(0.89)}" cy="${py(0.87)}" r="${f1(3 * sc)}" fill="#FFF5B0" stroke="${INK}" stroke-width="1.1"/>
      <!-- Crisp diagonal sparkling rain streaks -->
      <g stroke="${rainCol}" stroke-width="1.35" stroke-linecap="round" opacity="0.72">
        <line x1="${px(0.14)}" y1="${py(0.24)}" x2="${px(0.08)}" y2="${py(0.42)}"/>
        <line x1="${px(0.32)}" y1="${py(0.18)}" x2="${px(0.25)}" y2="${py(0.38)}"/>
        <line x1="${px(0.52)}" y1="${py(0.26)}" x2="${px(0.45)}" y2="${py(0.46)}"/>
        <line x1="${px(0.74)}" y1="${py(0.2)}" x2="${px(0.67)}" y2="${py(0.4)}"/>
        <line x1="${px(0.9)}" y1="${py(0.28)}" x2="${px(0.84)}" y2="${py(0.48)}"/>
        <line x1="${px(0.22)}" y1="${py(0.54)}" x2="${px(0.16)}" y2="${py(0.72)}"/>
        <line x1="${px(0.44)}" y1="${py(0.52)}" x2="${px(0.38)}" y2="${py(0.7)}"/>
        <line x1="${px(0.66)}" y1="${py(0.56)}" x2="${px(0.6)}" y2="${py(0.74)}"/>
        <line x1="${px(0.84)}" y1="${py(0.52)}" x2="${px(0.78)}" y2="${py(0.68)}"/>
      </g>
      <!-- Cozy raindrop glass glints -->
      <ellipse cx="${px(0.29)}" cy="${py(0.46)}" rx="1.6" ry="2.6" fill="${CREAM_HI}" opacity="0.8" class="hcr-mote-a"/>
      <ellipse cx="${px(0.61)}" cy="${py(0.38)}" rx="1.5" ry="2.4" fill="${CREAM_HI}" opacity="0.76" class="hcr-mote-b"/>
      <ellipse cx="${px(0.79)}" cy="${py(0.62)}" rx="1.4" ry="2.2" fill="#FFE8A3" opacity="0.72" class="hcr-mote-c"/>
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

// ============================================================================
// 2. WALLPAPER & FLOORING SURFACES
// ============================================================================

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
  const { cfg, requestedId } = resolveWall(wallId);
  const { x, y, w, h } = normBounds(bounds, { x: 0, y: 0, w: 400, h: 178 });
  const id = nextUid('wall');
  const p = cfg.primary;
  const s = cfg.secondary;
  const t = cfg.trim;
  const isShiplapAlias = requestedId === 'wall_honey_shiplap';
  const patternKind = isShiplapAlias ? 'shiplap' : cfg.pattern;

  let patternDef = '';
  let overlay = '';

  if (patternKind === 'gingham') {
    patternDef = `
      <pattern id="${id}-pat" width="32" height="32" patternUnits="userSpaceOnUse">
        <rect width="32" height="32" fill="${p}"/>
        <rect x="0" y="0" width="16" height="32" fill="${s}" fill-opacity="0.45"/>
        <rect x="0" y="0" width="32" height="16" fill="${s}" fill-opacity="0.45"/>
        <line x1="16" y1="0" x2="16" y2="32" stroke="${t}" stroke-width="0.6" stroke-opacity="0.28"/>
        <line x1="0" y1="16" x2="32" y2="16" stroke="${t}" stroke-width="0.6" stroke-opacity="0.28"/>
      </pattern>
    `;
  } else if (patternKind === 'botanical') {
    const stemCol = mixHex(s, INK, 0.34);
    const leafAlt = mixHex(s, '#FFFFFF', 0.25);
    const centerDot = cfg.id === 'wall_lavender_toile' ? '#FFE69C' : '#F2C864';
    patternDef = `
      <pattern id="${id}-pat" width="44" height="44" patternUnits="userSpaceOnUse">
        <rect width="44" height="44" fill="${p}"/>
        <path d="M12 34 Q18 22 28 11" fill="none" stroke="${stemCol}" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="16" cy="24" rx="5" ry="2.6" transform="rotate(-38 16 24)" fill="${s}" stroke="${stemCol}" stroke-width="0.9"/>
        <ellipse cx="23" cy="23" rx="5" ry="2.6" transform="rotate(28 23 23)" fill="${s}" stroke="${stemCol}" stroke-width="0.9"/>
        <ellipse cx="24" cy="14" rx="4.5" ry="2.4" transform="rotate(-35 24 14)" fill="${leafAlt}" stroke="${stemCol}" stroke-width="0.9"/>
        <circle cx="34" cy="31" r="2.8" fill="${CREAM_HI}" stroke="${stemCol}" stroke-width="0.9"/>
        <circle cx="34" cy="31" r="1.1" fill="${centerDot}"/>
        <circle cx="8" cy="12" r="2.1" fill="${CREAM_HI}" stroke="${stemCol}" stroke-width="0.8"/>
        <circle cx="8" cy="12" r="0.9" fill="${centerDot}"/>
      </pattern>
    `;
  } else if (patternKind === 'berry') {
    patternDef = `
      <pattern id="${id}-pat" width="38" height="38" patternUnits="userSpaceOnUse">
        <rect width="38" height="38" fill="${p}"/>
        <rect x="0" y="0" width="9" height="38" fill="#FDE6EA" fill-opacity="0.65"/>
        <rect x="19" y="0" width="9" height="38" fill="#FDE6EA" fill-opacity="0.65"/>
        <g transform="translate(14, 16)">
          <path d="M0 -4 C3.5 -4 5 -0.5 3.6 3 C2.4 5.5 0.8 6.5 0 6.5 C-0.8 6.5 -2.4 5.5 -3.6 3 C-5 -0.5 -3.5 -4 0 -4 Z" fill="${s}" stroke="${INK}" stroke-width="1.1"/>
          <path d="M-3.5 -4 Q0 -1 3.5 -4 L0 -6.5 Z" fill="#8EBC73" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
          <circle cx="-1.3" cy="0.5" r="0.65" fill="#FFF7E8"/>
          <circle cx="1.4" cy="2" r="0.65" fill="#FFF7E8"/>
        </g>
        <circle cx="32" cy="31" r="2.4" fill="${CREAM_HI}" stroke="${s}" stroke-width="1"/>
        <circle cx="32" cy="31" r="0.9" fill="#F5CA5C"/>
      </pattern>
    `;
  } else if (patternKind === 'brick') {
    if (cfg.id === 'wall_chalet_timber') {
      const logHi = mixHex(p, '#FFFFFF', 0.22);
      const logMid = mixHex(s, p, 0.35);
      patternDef = `
        <pattern id="${id}-pat" width="72" height="24" patternUnits="userSpaceOnUse">
          <rect width="72" height="24" fill="${s}"/>
          <rect x="0" y="0" width="72" height="11" fill="${logMid}"/>
          <rect x="0" y="1" width="72" height="3" fill="${logHi}" fill-opacity="0.55"/>
          <line x1="0" y1="11.5" x2="72" y2="11.5" stroke="${t}" stroke-width="1.6"/>
          <rect x="0" y="12.5" width="72" height="10.5" fill="${s}"/>
          <rect x="0" y="13.5" width="72" height="2.6" fill="${logHi}" fill-opacity="0.45"/>
          <line x1="0" y1="23.2" x2="72" y2="23.2" stroke="${t}" stroke-width="1.6"/>
          <path d="M12 6 Q26 4.5 40 6 M34 18 Q48 16.5 64 18.5" fill="none" stroke="${t}" stroke-width="0.9" stroke-opacity="0.42"/>
        </pattern>
      `;
    } else {
      patternDef = `
        <pattern id="${id}-pat" width="44" height="24" patternUnits="userSpaceOnUse">
          <rect width="44" height="24" fill="${p}"/>
          <rect x="2" y="2" width="19" height="9" rx="2.5" fill="${s}" fill-opacity="0.72" stroke="${t}" stroke-width="0.9" stroke-opacity="0.45"/>
          <rect x="23" y="2" width="19" height="9" rx="2.5" fill="#EDD0BA" fill-opacity="0.76" stroke="${t}" stroke-width="0.9" stroke-opacity="0.45"/>
          <rect x="-8" y="13" width="19" height="9" rx="2.5" fill="#EDD0BA" fill-opacity="0.7" stroke="${t}" stroke-width="0.9" stroke-opacity="0.45"/>
          <rect x="13" y="13" width="19" height="9" rx="2.5" fill="${s}" fill-opacity="0.68" stroke="${t}" stroke-width="0.9" stroke-opacity="0.45"/>
          <rect x="34" y="13" width="19" height="9" rx="2.5" fill="${s}" fill-opacity="0.74" stroke="${t}" stroke-width="0.9" stroke-opacity="0.45"/>
        </pattern>
      `;
    }
  } else if (patternKind === 'stripe') {
    const divCol = mixHex(s, t, 0.35);
    patternDef = `
      <pattern id="${id}-pat" width="28" height="28" patternUnits="userSpaceOnUse">
        <rect width="28" height="28" fill="${p}"/>
        <rect x="0" y="0" width="14" height="28" fill="${s}" fill-opacity="0.72"/>
        <line x1="14" y1="0" x2="14" y2="28" stroke="${divCol}" stroke-width="0.9" stroke-opacity="0.62"/>
        <line x1="21" y1="0" x2="21" y2="28" stroke="${s}" stroke-width="1.2" stroke-dasharray="3 4" stroke-opacity="0.6"/>
      </pattern>
    `;
  } else if (patternKind === 'shiplap') {
    patternDef = `
      <pattern id="${id}-pat" width="64" height="22" patternUnits="userSpaceOnUse">
        <rect width="64" height="22" fill="#F2DCBE"/>
        <rect x="0" y="0" width="64" height="10" fill="#F8E6CE"/>
        <line x1="0" y1="11" x2="64" y2="11" stroke="${GRAIN}" stroke-width="1.1" stroke-opacity="0.45"/>
        <line x1="0" y1="21.5" x2="64" y2="21.5" stroke="${GRAIN}" stroke-width="1.1" stroke-opacity="0.45"/>
        <path d="M10 6 Q24 4.5 38 6 M28 16 Q44 15 56 16.5" fill="none" stroke="${GRAIN}" stroke-width="0.9" stroke-opacity="0.35"/>
      </pattern>
    `;
  } else if (patternKind === 'shoji') {
    const dotCol = cfg.id === 'wall_kyoto_shoji' ? '#F59CB6' : mixHex(s, '#FFFFFF', 0.15);
    patternDef = `
      <pattern id="${id}-pat" width="36" height="36" patternUnits="userSpaceOnUse">
        <rect width="36" height="36" fill="${p}"/>
        <rect x="3" y="3" width="30" height="30" fill="${s}" fill-opacity="0.22"/>
        <line x1="0" y1="0" x2="36" y2="0" stroke="${t}" stroke-width="2.4"/>
        <line x1="0" y1="18" x2="36" y2="18" stroke="${t}" stroke-width="1.4" stroke-opacity="0.72"/>
        <line x1="0" y1="0" x2="0" y2="36" stroke="${t}" stroke-width="2.4"/>
        <line x1="18" y1="0" x2="18" y2="36" stroke="${t}" stroke-width="1.4" stroke-opacity="0.72"/>
        <circle cx="9" cy="9" r="2.1" fill="${dotCol}" fill-opacity="0.72"/>
      </pattern>
    `;
  } else if (patternKind === 'starry') {
    const topStop = cfg.id === 'wall_nordic_spruce' ? mixHex(p, '#1B2D44', 0.25) : '#7464A6';
    const midStop = cfg.id === 'wall_nordic_spruce' ? p : '#8675B6';
    const botStop = cfg.id === 'wall_nordic_spruce' ? mixHex(p, s, 0.22) : '#9685C4';
    const starCol = cfg.id === 'wall_nordic_spruce' ? s : '#FFE896';
    patternDef = `
      <linearGradient id="${id}-lav" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${topStop}"/>
        <stop offset="55%" stop-color="${midStop}"/>
        <stop offset="100%" stop-color="${botStop}"/>
      </linearGradient>
      <pattern id="${id}-pat" width="56" height="56" patternUnits="userSpaceOnUse">
        <path d="M12 16 L30 11 L42 25" fill="none" stroke="${starCol}" stroke-width="0.85" stroke-dasharray="2.2 3.2" stroke-opacity="0.5"/>
        <path d="M12 11.5 C12.6 14.3 13.7 15.4 16.5 16 C13.7 16.6 12.6 17.7 12 20.5 C11.4 17.7 10.3 16.6 7.5 16 C10.3 15.4 11.4 14.3 12 11.5 Z" fill="${starCol}"/>
        <circle cx="30" cy="11" r="1.5" fill="#FFF9D6"/>
        <circle cx="42" cy="25" r="1.7" fill="${starCol}"/>
        <path d="M26 38 A4.8 4.8 0 0 1 20.5 31.5 A5.4 5.4 0 1 0 28 38 Z" fill="${starCol}" fill-opacity="0.95"/>
        <circle cx="46" cy="44" r="1.35" fill="#FFF9D6" fill-opacity="0.9"/>
        <circle cx="9" cy="44" r="1.25" fill="${starCol}" fill-opacity="0.82"/>
      </pattern>
    `;
    overlay = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-lav)"/>
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-pat)"/>
    `;
  } else {
    // Parameterized wainscot (keeps honey buttercream defaults + respects Paris blush & Santorini cobalt!)
    const isDefaultHoney = cfg.id === 'wall_honey_plaster';
    const plasterTop = isDefaultHoney ? '#FFFDF5' : mixHex(p, '#FFFFFF', 0.45);
    const plasterMid = isDefaultHoney ? '#FFF2D8' : p;
    const plasterBot = isDefaultHoney ? '#FDE5C0' : mixHex(p, s, 0.22);
    const beadFill = isDefaultHoney ? '#CBEAD0' : s;
    const beadGroove = isDefaultHoney ? '#9DCBA4' : mixHex(s, t, 0.45);
    const railFill = isDefaultHoney ? '#FFFDF8' : mixHex(p, '#FFFFFF', 0.72);
    const showBand = h <= 96;
    const railY = y + h * 0.66;
    const panelH = Math.max(8, h * 0.34);
    const slats = [];
    if (showBand) {
      for (let sx = x + 16; sx < x + w; sx += 18) {
        slats.push(`<line x1="${f1(sx)}" y1="${f1(railY)}" x2="${f1(sx)}" y2="${f1(y + h)}"/>`);
      }
    }
    patternDef = `
      <linearGradient id="${id}-plaster" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${plasterTop}"/>
        <stop offset="56%" stop-color="${plasterMid}"/>
        <stop offset="100%" stop-color="${plasterBot}"/>
      </linearGradient>
    `;
    overlay = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-plaster)"/>
      ${
        showBand
          ? `
        <rect x="${f1(x)}" y="${f1(railY)}" width="${f1(w)}" height="${f1(panelH)}" fill="${beadFill}"/>
        <g stroke="${beadGroove}" stroke-width="1.45">${slats.join('')}</g>
        <rect x="${f1(x)}" y="${f1(railY - 3)}" width="${f1(w)}" height="5" fill="${railFill}" stroke="${INK}" stroke-width="1.5"/>`
          : ''
      }
    `;
  }

  return `
    <defs>
      <clipPath id="${id}-clip">
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>
      </clipPath>
      ${patternDef}
    </defs>
    <g class="wall-surface wall-${cfg.id}" clip-path="url(#${id}-clip)">
      ${
        overlay
          ? overlay
          : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-pat)"/>`
      }
      <rect x="${f1(x)}" y="${f1(y + h - 4)}" width="${f1(w)}" height="4" fill="${t}" fill-opacity="0.32"/>
    </g>
  `;
}

export function renderFloorSurface(
  floorId = 'floor_warm_oak',
  bounds = { x: 0, y: 238, w: 400, h: 202 }
) {
  const { cfg, requestedId } = resolveFloor(floorId);
  const { x, y, w, h } = normBounds(bounds, { x: 0, y: 238, w: 400, h: 202 });
  const id = nextUid('flr');
  const p = cfg.primary;
  const s = cfg.secondary;
  const px = (t) => f1(x + w * t);
  const py = (t) => f1(y + h * t);

  let floorBody = '';

  if (cfg.pattern === 'terracotta') {
    const isBerry = requestedId === 'floor_berry_checker';
    const tileA = isBerry ? '#E58E9B' : p;
    const tileB = isBerry ? '#FFF6EC' : s;
    const rows = 5;
    const cols = 6;
    const quads = [];
    for (let r = 0; r < rows; r += 1) {
      const t0 = r / rows;
      const t1 = (r + 1) / rows;
      const y0 = y + h * Math.pow(t0, 1.12);
      const y1 = y + h * Math.pow(t1, 1.12);
      const spread0 = 1 + t0 * 0.34;
      const spread1 = 1 + t1 * 0.34;
      for (let c = -1; c <= cols; c += 1) {
        const u0 = (c / cols - 0.5) * spread0 + 0.5;
        const u1 = ((c + 1) / cols - 0.5) * spread0 + 0.5;
        const v0 = (c / cols - 0.5) * spread1 + 0.5;
        const v1 = ((c + 1) / cols - 0.5) * spread1 + 0.5;
        const fill = (r + c + 4) % 2 === 0 ? tileA : tileB;
        quads.push(
          `<polygon points="${px(u0)},${f1(y0)} ${px(u1)},${f1(y0)} ${px(v1)},${f1(y1)} ${px(v0)},${f1(y1)}" fill="${fill}" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.32"/>`
        );
      }
    }
    floorBody = quads.join('');
  } else if (cfg.pattern === 'birch') {
    const isTatami = requestedId === 'floor_cream_tatami';
    if (isTatami) {
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#EFE3C2"/>
        <g stroke="#D9C89B" stroke-width="1.2" opacity="0.65">
          ${[0.14, 0.28, 0.42, 0.56, 0.7, 0.84]
            .map((t) => `<line x1="${f1(x)}" y1="${py(t)}" x2="${f1(x + w)}" y2="${py(t)}"/>`)
            .join('')}
        </g>
        <rect x="${px(0.03)}" y="${py(0.06)}" width="${f1(w * 0.44)}" height="${f1(h * 0.42)}" fill="none" stroke="#85A576" stroke-width="4"/>
        <rect x="${px(0.51)}" y="${py(0.06)}" width="${f1(w * 0.46)}" height="${f1(h * 0.42)}" fill="none" stroke="#85A576" stroke-width="4"/>
        <rect x="${px(0.03)}" y="${py(0.54)}" width="${f1(w * 0.94)}" height="${f1(h * 0.4)}" fill="none" stroke="#85A576" stroke-width="4"/>
      `;
    } else {
      // Parameterized birch planks (keeps luminous honey-birch defaults + respects beach deck & frost cedar!)
      const isDefaultBirch = cfg.id === 'floor_white_birch';
      const bHi = isDefaultBirch ? '#F4D8AE' : mixHex(cfg.primary, '#FFFFFF', 0.25);
      const bMid = isDefaultBirch ? '#EECA96' : cfg.primary;
      const bLo = isDefaultBirch ? '#E6BE84' : cfg.secondary;
      const bSeam = isDefaultBirch ? '#C7945A' : mixHex(cfg.secondary, INK, 0.34);
      const bBevel = isDefaultBirch ? '#FFF5DE' : mixHex(cfg.primary, '#FFFFFF', 0.58);
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${bMid}"/>
        <polygon points="${px(0)},${py(0)} ${px(0.14)},${py(0)} ${px(0.02)},${py(1)} ${px(0)},${py(1)}" fill="${bHi}" opacity="0.82"/>
        <polygon points="${px(0.28)},${py(0)} ${px(0.42)},${py(0)} ${px(0.36)},${py(1)} ${px(0.18)},${py(1)}" fill="${bHi}" opacity="0.82"/>
        <polygon points="${px(0.56)},${py(0)} ${px(0.7)},${py(0)} ${px(0.76)},${py(1)} ${px(0.58)},${py(1)}" fill="${bLo}" opacity="0.72"/>
        <polygon points="${px(0.84)},${py(0)} ${px(1)},${py(0)} ${px(1)},${py(1)} ${px(0.92)},${py(1)}" fill="${bHi}" opacity="0.82"/>
        <g stroke="${bBevel}" stroke-width="1.2" opacity="0.78" stroke-linecap="round">
          ${[0.145, 0.285, 0.425, 0.565, 0.705, 0.845]
            .map((u) => `<line x1="${px(u)}" y1="${py(0)}" x2="${px((u - 0.5) * 1.28 + 0.5)}" y2="${py(1)}"/>`)
            .join('')}
        </g>
        <g stroke="${bSeam}" stroke-width="1.4" stroke-linecap="round" opacity="0.68">
          ${[0.14, 0.28, 0.42, 0.56, 0.7, 0.84]
            .map(
              (u) =>
                `<line x1="${px(u)}" y1="${py(0)}" x2="${px((u - 0.5) * 1.28 + 0.5)}" y2="${py(1)}"/>`
            )
            .join('')}
          <line x1="${px(0.1)}" y1="${py(0.38)}" x2="${px(0.24)}" y2="${py(0.38)}"/>
          <line x1="${px(0.42)}" y1="${py(0.26)}" x2="${px(0.56)}" y2="${py(0.26)}"/>
          <line x1="${px(0.68)}" y1="${py(0.64)}" x2="${px(0.86)}" y2="${py(0.64)}"/>
        </g>
      `;
    }
  } else if (cfg.pattern === 'cobble') {
    const stones = [
      [0.11, 0.14, 0.09, 0.08, '#FCF5E5'],
      [0.31, 0.13, 0.1, 0.08, '#F3E7CE'],
      [0.52, 0.15, 0.1, 0.08, '#FCF5E5'],
      [0.73, 0.13, 0.1, 0.08, '#F3E7CE'],
      [0.91, 0.15, 0.08, 0.08, '#FCF5E5'],
      [0.06, 0.37, 0.09, 0.09, '#F3E7CE'],
      [0.23, 0.39, 0.11, 0.09, '#FCF5E5'],
      [0.45, 0.38, 0.11, 0.09, '#F3E7CE'],
      [0.67, 0.4, 0.11, 0.09, '#FCF5E5'],
      [0.88, 0.38, 0.1, 0.09, '#F3E7CE'],
      [0.14, 0.65, 0.12, 0.1, '#FCF5E5'],
      [0.37, 0.67, 0.12, 0.1, '#F3E7CE'],
      [0.6, 0.66, 0.12, 0.1, '#FCF5E5'],
      [0.83, 0.68, 0.12, 0.1, '#F3E7CE'],
      [0.08, 0.91, 0.12, 0.09, '#F3E7CE'],
      [0.31, 0.92, 0.13, 0.09, '#FCF5E5'],
      [0.56, 0.91, 0.13, 0.09, '#F3E7CE'],
      [0.81, 0.92, 0.14, 0.09, '#FCF5E5'],
    ];
    floorBody = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#85D472"/>
      ${stones
        .map(
          ([ux, uy, rx, ry, col]) => `
          <rect x="${px(ux - rx)}" y="${py(uy - ry + 0.012)}" width="${f1(w * rx * 2)}" height="${f1(h * ry * 2)}" rx="${f1(Math.min(w, h) * 0.08)}" fill="#D6C5A4"/>
          <rect x="${px(ux - rx)}" y="${py(uy - ry)}" width="${f1(w * rx * 2)}" height="${f1(h * ry * 2)}" rx="${f1(Math.min(w, h) * 0.08)}" fill="${col}" stroke="#8B735B" stroke-width="1.4" stroke-opacity="0.72"/>
          <path d="M${px(ux - rx * 0.55)} ${py(uy - ry * 0.35)} L${px(ux + rx * 0.35)} ${py(uy - ry * 0.35)}" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>`
        )
        .join('')}
      <!-- Fresh sunlit clover tufts tucked in lawn seams -->
      <circle cx="${px(0.2)}" cy="${py(0.26)}" r="3.2" fill="#63BE5A"/>
      <circle cx="${px(0.62)}" cy="${py(0.27)}" r="3.5" fill="#9EE38A"/>
      <circle cx="${px(0.49)}" cy="${py(0.54)}" r="3.6" fill="#63BE5A"/>
      <circle cx="${px(0.76)}" cy="${py(0.81)}" r="3.4" fill="#9EE38A"/>
    `;
  } else if (cfg.pattern === 'clover') {
    const tufts = [
      [0.14, 0.22],
      [0.38, 0.18],
      [0.68, 0.25],
      [0.88, 0.2],
      [0.24, 0.48],
      [0.56, 0.52],
      [0.82, 0.56],
      [0.16, 0.78],
      [0.46, 0.82],
      [0.74, 0.84],
    ];
    floorBody = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#85D472"/>
      <ellipse cx="${px(0.25)}" cy="${py(0.32)}" rx="${f1(w * 0.24)}" ry="${f1(h * 0.18)}" fill="#A6E690" opacity="0.52"/>
      <ellipse cx="${px(0.76)}" cy="${py(0.68)}" rx="${f1(w * 0.26)}" ry="${f1(h * 0.2)}" fill="#64BF5B" opacity="0.34"/>
      ${tufts
        .map(
          ([tx, ty], i) => `
          <g transform="translate(${px(tx)}, ${py(ty)})">
            <circle cx="-3" cy="-2" r="2.7" fill="#5CB556"/>
            <circle cx="3" cy="-2" r="2.7" fill="#5CB556"/>
            <circle cx="0" cy="-5.2" r="2.7" fill="#77CE6C"/>
            ${
              i % 3 === 0
                ? `<circle cx="7" cy="2" r="2.5" fill="#FFFFFF" stroke="${INK}" stroke-width="0.9"/><circle cx="7" cy="2" r="1.1" fill="#FFE26B"/>`
                : ''
            }
          </g>`
        )
        .join('')}
    `;
  } else if (cfg.pattern === 'slate') {
    const isStarlit = cfg.id === 'floor_starlit_slate';
    const isTerrazzo = cfg.id === 'floor_rose_terrazzo';
    const isMosaic = cfg.id === 'floor_aegean_mosaic';
    if (isTerrazzo) {
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${cfg.primary}"/>
        <g fill="${cfg.secondary}" opacity="0.72">
          <polygon points="${px(0.12)},${py(0.18)} ${px(0.19)},${py(0.14)} ${px(0.18)},${py(0.27)}"/>
          <polygon points="${px(0.42)},${py(0.32)} ${px(0.48)},${py(0.26)} ${px(0.5)},${py(0.4)}"/>
          <polygon points="${px(0.76)},${py(0.2)} ${px(0.84)},${py(0.24)} ${px(0.78)},${py(0.35)}"/>
          <polygon points="${px(0.28)},${py(0.68)} ${px(0.36)},${py(0.62)} ${px(0.35)},${py(0.77)}"/>
          <polygon points="${px(0.66)},${py(0.72)} ${px(0.73)},${py(0.64)} ${px(0.76)},${py(0.79)}"/>
        </g>
        <g fill="#EFC38C" opacity="0.75">
          <circle cx="${px(0.3)}" cy="${py(0.22)}" r="3.2"/>
          <circle cx="${px(0.62)}" cy="${py(0.36)}" r="2.8"/>
          <circle cx="${px(0.16)}" cy="${py(0.72)}" r="3.4"/>
          <circle cx="${px(0.86)}" cy="${py(0.58)}" r="3"/>
          <circle cx="${px(0.5)}" cy="${py(0.84)}" r="2.8"/>
        </g>
        <g fill="#B9C8D8" opacity="0.62">
          <rect x="${px(0.56)}" y="${py(0.16)}" width="6" height="5" rx="1.5" transform="rotate(18 ${px(0.56)} ${py(0.16)})"/>
          <rect x="${px(0.36)}" y="${py(0.5)}" width="5" height="5" rx="1.5" transform="rotate(-14 ${px(0.36)} ${py(0.5)})"/>
          <rect x="${px(0.82)}" y="${py(0.8)}" width="6" height="4.5" rx="1.5" transform="rotate(10 ${px(0.82)} ${py(0.8)})"/>
        </g>
      `;
    } else if (isMosaic) {
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${cfg.primary}"/>
        <g fill="${cfg.secondary}" opacity="0.86">
          ${[0, 0.25, 0.5, 0.75].map((u) => `<polygon points="${px(u + 0.125)},${py(0.08)} ${px(u + 0.21)},${py(0.25)} ${px(u + 0.125)},${py(0.42)} ${px(u + 0.04)},${py(0.25)}"/>`).join('')}
          ${[0, 0.25, 0.5, 0.75].map((u) => `<polygon points="${px(u + 0.125)},${py(0.56)} ${px(u + 0.21)},${py(0.73)} ${px(u + 0.125)},${py(0.9)} ${px(u + 0.04)},${py(0.73)}"/>`).join('')}
        </g>
        <g stroke="${mixHex(cfg.secondary, '#FFFFFF', 0.48)}" stroke-width="1.4" opacity="0.72">
          <line x1="${f1(x)}" y1="${py(0.5)}" x2="${f1(x + w)}" y2="${py(0.5)}"/>
          <line x1="${px(0.25)}" y1="${f1(y)}" x2="${px(0.25)}" y2="${f1(y + h)}"/>
          <line x1="${px(0.5)}" y1="${f1(y)}" x2="${px(0.5)}" y2="${f1(y + h)}"/>
          <line x1="${px(0.75)}" y1="${f1(y)}" x2="${px(0.75)}" y2="${f1(y + h)}"/>
        </g>
      `;
    } else {
      const baseCol = isStarlit ? '#6572A6' : cfg.primary;
      const altA = isStarlit ? '#576396' : mixHex(cfg.primary, cfg.secondary, 0.35);
      const altB = isStarlit ? '#7684BA' : mixHex(cfg.primary, '#FFFFFF', 0.18);
      const grout = isStarlit ? '#444E7C' : mixHex(cfg.secondary, INK, 0.35);
      const rows = [0, 0.24, 0.5, 0.78, 1];
      const lines = [];
      for (let i = 1; i < rows.length - 1; i += 1) {
        lines.push(`<line x1="${f1(x)}" y1="${py(rows[i])}" x2="${f1(x + w)}" y2="${py(rows[i])}"/>`);
      }
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${baseCol}"/>
        <polygon points="${px(0)},${py(0.24)} ${px(0.34)},${py(0.24)} ${px(0.28)},${py(0.5)} ${px(0)},${py(0.5)}" fill="${altA}"/>
        <polygon points="${px(0.54)},${py(0.5)} ${px(0.86)},${py(0.5)} ${px(0.92)},${py(0.78)} ${px(0.56)},${py(0.78)}" fill="${altB}"/>
        <g stroke="${grout}" stroke-width="2">
          ${lines.join('')}
          <line x1="${px(0.28)}" y1="${py(0)}" x2="${px(0.22)}" y2="${py(0.24)}"/>
          <line x1="${px(0.68)}" y1="${py(0)}" x2="${px(0.72)}" y2="${py(0.24)}"/>
          <line x1="${px(0.44)}" y1="${py(0.24)}" x2="${px(0.42)}" y2="${py(0.5)}"/>
          <line x1="${px(0.82)}" y1="${py(0.24)}" x2="${px(0.88)}" y2="${py(0.5)}"/>
          <line x1="${px(0.24)}" y1="${py(0.5)}" x2="${px(0.16)}" y2="${py(0.78)}"/>
          <line x1="${px(0.56)}" y1="${py(0.5)}" x2="${px(0.58)}" y2="${py(0.78)}"/>
          <line x1="${px(0.36)}" y1="${py(0.78)}" x2="${px(0.32)}" y2="${py(1)}"/>
          <line x1="${px(0.74)}" y1="${py(0.78)}" x2="${px(0.8)}" y2="${py(1)}"/>
        </g>
        <circle cx="${px(0.2)}" cy="${py(0.36)}" r="1.5" fill="#FFE79B" opacity="0.82"/>
        <circle cx="${px(0.68)}" cy="${py(0.62)}" r="1.7" fill="#FFE79B" opacity="0.86"/>
        <circle cx="${px(0.48)}" cy="${py(0.16)}" r="1.3" fill="#FFF7D4" opacity="0.78"/>
        <circle cx="${px(0.84)}" cy="${py(0.88)}" r="1.5" fill="#FFE79B" opacity="0.8"/>
      `;
    }
  } else {
    // Parameterized oak (keeps honey-oak default + unique Paris herringbone & Alps dark pine!)
    const isDefaultOak = cfg.id === 'floor_warm_oak';
    const isHerringbone = cfg.id === 'floor_paris_parquet';
    const oHi = isDefaultOak ? '#F5C88B' : mixHex(cfg.primary, '#FFFFFF', 0.2);
    const oMid = isDefaultOak ? '#EDB672' : cfg.primary;
    const oLo = isDefaultOak ? '#E4A65E' : cfg.secondary;
    const oSeam = isDefaultOak ? '#C88340' : mixHex(cfg.secondary, INK, 0.42);
    const oBevel = isDefaultOak ? '#FFEBC0' : mixHex(cfg.primary, '#FFFFFF', 0.46);
    if (isHerringbone) {
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${oMid}"/>
        <g stroke="${oSeam}" stroke-width="1.4" opacity="0.65">
          ${[0, 0.16, 0.32, 0.48, 0.64, 0.8].map((t) => `<polyline points="${px(0)},${py(t + 0.14)} ${px(0.16)},${py(t)} ${px(0.32)},${py(t + 0.14)} ${px(0.48)},${py(t)} ${px(0.64)},${py(t + 0.14)} ${px(0.8)},${py(t)} ${px(1)},${py(t + 0.14)}" fill="none"/>`).join('')}
        </g>
        <g fill="${oHi}" opacity="0.46">
          <polygon points="${px(0.16)},${py(0)} ${px(0.32)},${py(0.14)} ${px(0.32)},${py(0.3)} ${px(0.16)},${py(0.16)}"/>
          <polygon points="${px(0.48)},${py(0.32)} ${px(0.64)},${py(0.46)} ${px(0.64)},${py(0.62)} ${px(0.48)},${py(0.48)}"/>
        </g>
      `;
    } else {
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${oMid}"/>
        <polygon points="${px(0)},${py(0)} ${px(0.12)},${py(0)} ${px(0)},${py(0.52)}" fill="${oLo}" opacity="0.82"/>
        <polygon points="${px(0.24)},${py(0)} ${px(0.37)},${py(0)} ${px(0.28)},${py(1)} ${px(0.08)},${py(1)}" fill="${oHi}" opacity="0.82"/>
        <polygon points="${px(0.5)},${py(0)} ${px(0.63)},${py(0)} ${px(0.72)},${py(1)} ${px(0.5)},${py(1)}" fill="${oLo}" opacity="0.76"/>
        <polygon points="${px(0.76)},${py(0)} ${px(0.89)},${py(0)} ${px(1)},${py(0.64)} ${px(1)},${py(1)} ${px(0.93)},${py(1)}" fill="${oHi}" opacity="0.78"/>
        <g stroke="${oBevel}" stroke-width="1.35" opacity="0.72" stroke-linecap="round">
          <line x1="${px(0.126)}" y1="${py(0)}" x2="${px(-0.052)}" y2="${py(1)}"/>
          <line x1="${px(0.246)}" y1="${py(0)}" x2="${px(0.088)}" y2="${py(1)}"/>
          <line x1="${px(0.376)}" y1="${py(0)}" x2="${px(0.288)}" y2="${py(1)}"/>
          <line x1="${px(0.506)}" y1="${py(0)}" x2="${px(0.508)}" y2="${py(1)}"/>
          <line x1="${px(0.636)}" y1="${py(0)}" x2="${px(0.728)}" y2="${py(1)}"/>
          <line x1="${px(0.766)}" y1="${py(0)}" x2="${px(0.938)}" y2="${py(1)}"/>
        </g>
        <g stroke="${oSeam}" stroke-width="1.5" opacity="0.68" stroke-linecap="round">
          <line x1="${px(0.12)}" y1="${py(0)}" x2="${px(-0.06)}" y2="${py(1)}"/>
          <line x1="${px(0.24)}" y1="${py(0)}" x2="${px(0.08)}" y2="${py(1)}"/>
          <line x1="${px(0.37)}" y1="${py(0)}" x2="${px(0.28)}" y2="${py(1)}"/>
          <line x1="${px(0.5)}" y1="${py(0)}" x2="${px(0.5)}" y2="${py(1)}"/>
          <line x1="${px(0.63)}" y1="${py(0)}" x2="${px(0.72)}" y2="${py(1)}"/>
          <line x1="${px(0.76)}" y1="${py(0)}" x2="${px(0.93)}" y2="${py(1)}"/>
          <line x1="${px(0.89)}" y1="${py(0)}" x2="${px(1.06)}" y2="${py(1)}"/>
          <line x1="${px(0.18)}" y1="${py(0.32)}" x2="${px(0.33)}" y2="${py(0.32)}"/>
          <line x1="${px(0.5)}" y1="${py(0.24)}" x2="${px(0.65)}" y2="${py(0.24)}"/>
          <line x1="${px(0.32)}" y1="${py(0.62)}" x2="${px(0.5)}" y2="${py(0.62)}"/>
          <line x1="${px(0.68)}" y1="${py(0.74)}" x2="${px(0.88)}" y2="${py(0.74)}"/>
        </g>
      `;
    }
  }

  return `
    <defs>
      <clipPath id="${id}-clip">
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>
      </clipPath>
      <linearGradient id="${id}-oak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#EDB672"/>
        <stop offset="48%" stop-color="#F5C88B"/>
        <stop offset="100%" stop-color="#EDB672"/>
      </linearGradient>
      <linearGradient id="${id}-birch" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F4D8AE"/>
        <stop offset="52%" stop-color="#EECA96"/>
        <stop offset="100%" stop-color="#E6BE84"/>
      </linearGradient>
    </defs>
    <g class="floor-surface floor-${cfg.id}" clip-path="url(#${id}-clip)">
      ${floorBody}
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(Math.min(10, h * 0.08))}" fill="#3B2820" fill-opacity="0.08"/>
    </g>
  `;
}

// ============================================================================
// 2b. FULL-BLEED OVERSCAN FLOOR SURFACE (1:1 tile density across x:-440..840, y:238..840)
// Keeps renderFloorSurface untouched for 120x75 catalog swatches.
// ============================================================================

export function renderOverscanFloorSurface(
  floorId = 'floor_warm_oak',
  bounds = {
    x: WORLD_BLEED.x,
    y: WORLD_BLEED.horizonY,
    w: WORLD_BLEED.w,
    h: WORLD_BLEED.botY - WORLD_BLEED.horizonY,
  }
) {
  const { cfg, requestedId } = resolveFloor(floorId);
  const { x, y, w, h } = normBounds(bounds, {
    x: WORLD_BLEED.x,
    y: WORLD_BLEED.horizonY,
    w: WORLD_BLEED.w,
    h: WORLD_BLEED.botY - WORLD_BLEED.horizonY,
  });
  const id = nextUid('oflr');
  const p = cfg.primary;
  const s = cfg.secondary;
  const maxX = x + w;
  const maxY = y + h;
  const horizonY = y;
  const cx = 200;

  let floorBody = '';
  let extraDefs = '';

  if (cfg.pattern === 'terracotta') {
    const isBerry = requestedId === 'floor_berry_checker';
    const tileA = isBerry ? '#E58E9B' : p;
    const tileB = isBerry ? '#FFF6EC' : s;
    const baseRowH = 40.4;
    const baseTileW = 400 / 6;
    const rowYs = [horizonY];
    let r = 0;
    while (rowYs[rowYs.length - 1] < maxY + 4 && r < 24) {
      r += 1;
      const t = r / 5;
      rowYs.push(horizonY + 202 * Math.pow(t, 1.12));
    }
    const quads = [];
    for (let ri = 0; ri < rowYs.length - 1; ri += 1) {
      const y0 = rowYs[ri];
      const y1 = rowYs[ri + 1];
      const s0 = 1 + ((y0 - horizonY) / 202) * 0.34;
      const s1 = 1 + ((y1 - horizonY) / 202) * 0.34;
      const minC = Math.floor((x - cx) / (baseTileW * s0)) - 2;
      const maxC = Math.ceil((maxX - cx) / (baseTileW * s0)) + 2;
      for (let c = minC; c <= maxC; c += 1) {
        const x0l = cx + c * baseTileW * s0;
        const x0r = cx + (c + 1) * baseTileW * s0;
        const x1l = cx + c * baseTileW * s1;
        const x1r = cx + (c + 1) * baseTileW * s1;
        const fill = ((ri + c) % 2 + 2) % 2 === 0 ? tileA : tileB;
        quads.push(
          `<polygon points="${f1(x0l)},${f1(y0)} ${f1(x0r)},${f1(y0)} ${f1(x1r)},${f1(y1)} ${f1(x1l)},${f1(y1)}" fill="${fill}" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.3"/>`
        );
      }
    }
    floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${tileB}"/>${quads.join('')}`;
  } else if (cfg.pattern === 'birch') {
    const isTatami = requestedId === 'floor_cream_tatami';
    if (isTatami) {
      extraDefs = `
        <pattern id="${id}-tatami" width="192" height="96" patternUnits="userSpaceOnUse">
          <rect width="192" height="96" fill="#EFE3C2"/>
          <g stroke="#D9C89B" stroke-width="1.2" opacity="0.65">
            <line x1="0" y1="16" x2="192" y2="16"/>
            <line x1="0" y1="32" x2="192" y2="32"/>
            <line x1="0" y1="48" x2="192" y2="48"/>
            <line x1="0" y1="64" x2="192" y2="64"/>
            <line x1="0" y1="80" x2="192" y2="80"/>
          </g>
          <rect x="4" y="4" width="184" height="88" fill="none" stroke="#85A576" stroke-width="4"/>
        </pattern>
      `;
      floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-tatami)"/>`;
    } else {
      // Parameterized birch overscan planks (beach deck, frost cedar, and default birch)
      const isDefaultBirch = cfg.id === 'floor_white_birch';
      const plankStep = 56;
      const flare = (pyVal) => 1 + (pyVal - horizonY) / 310;
      const botFlare = flare(maxY);
      const birchPalette = isDefaultBirch
        ? ['#F4D8AE', '#EECA96', '#E6BE84']
        : [mixHex(cfg.primary, '#FFFFFF', 0.24), cfg.primary, cfg.secondary];
      const strips = [];
      const bevels = [];
      const lines = [];
      const joints = [];
      for (let k = -13; k <= 13; k += 1) {
        const topL = cx + k * plankStep;
        const topR = topL + plankStep;
        const botL = cx + (topL - cx) * botFlare;
        const botR = cx + (topR - cx) * botFlare;
        const col = birchPalette[((k % 3) + 3) % 3];
        strips.push(
          `<polygon points="${f1(topL)},${f1(horizonY)} ${f1(topR)},${f1(horizonY)} ${f1(botR)},${f1(maxY)} ${f1(botL)},${f1(maxY)}" fill="${col}"/>`
        );
        bevels.push(
          `<line x1="${f1(topL + 1.8)}" y1="${f1(horizonY)}" x2="${f1(botL + 2.4)}" y2="${f1(maxY)}"/>`
        );
        lines.push(
          `<line x1="${f1(topL)}" y1="${f1(horizonY)}" x2="${f1(botL)}" y2="${f1(maxY)}"/>`
        );
        for (let j = 0; j < 4; j += 1) {
          const jy = horizonY + 48 + ((Math.abs(k * 67 + j * 131) % 108) + j * 145);
          if (jy < maxY - 12) {
            const jf = flare(jy);
            const jl = cx + (topL - cx) * jf;
            const jr = cx + (topR - cx) * jf;
            joints.push(`<line x1="${f1(jl)}" y1="${f1(jy)}" x2="${f1(jr)}" y2="${f1(jy)}"/>`);
          }
        }
      }
      const birchFill = isDefaultBirch ? '#EECA96' : cfg.primary;
      const birchBevel = isDefaultBirch ? '#FFF6E2' : mixHex(cfg.primary, '#FFFFFF', 0.55);
      const birchSeam = isDefaultBirch ? '#C7945A' : mixHex(cfg.secondary, '#3B2820', 0.25);
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${birchFill}"/>
        ${strips.join('')}
        <g stroke="${birchBevel}" stroke-width="1.3" opacity="0.72" stroke-linecap="round">
          ${bevels.join('')}
        </g>
        <g stroke="${birchSeam}" stroke-width="1.35" opacity="0.62" stroke-linecap="round">
          ${lines.join('')}
          ${joints.join('')}
        </g>
      `;
    }
  } else if (cfg.pattern === 'cobble') {
    // Crisp warm-cream beveled flagstones (#FCF5E5 / #F3E7CE with #D6C5A4 bevels) on vibrant meadow clover-mint lawn (#85D472)
    extraDefs = `
      <pattern id="${id}-cobble" width="200" height="100" patternUnits="userSpaceOnUse">
        <rect width="200" height="100" fill="#85D472"/>
        <ellipse cx="48" cy="28" rx="34" ry="18" fill="#9AE286" opacity="0.5"/>
        <ellipse cx="152" cy="76" rx="38" ry="18" fill="#9AE286" opacity="0.46"/>
        <!-- Row 1 flagstones with clean bottom bevels -->
        <rect x="6" y="9" width="54" height="36" rx="13" fill="#D6C5A4"/>
        <rect x="6" y="6" width="54" height="36" rx="13" fill="#FCF5E5" stroke="#8C745C" stroke-width="1.5" stroke-opacity="0.72"/>
        <path d="M18 14 L46 14" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.82"/>
        <rect x="68" y="7" width="60" height="38" rx="14" fill="#D6C5A4"/>
        <rect x="68" y="4" width="60" height="38" rx="14" fill="#F3E7CE" stroke="#8C745C" stroke-width="1.5" stroke-opacity="0.72"/>
        <path d="M82 12 L112 12" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.76"/>
        <rect x="136" y="10" width="58" height="35" rx="13" fill="#D6C5A4"/>
        <rect x="136" y="7" width="58" height="35" rx="13" fill="#FCF5E5" stroke="#8C745C" stroke-width="1.5" stroke-opacity="0.72"/>
        <path d="M148 15 L178 15" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
        <!-- Row 2 flagstones with clean bottom bevels -->
        <rect x="-24" y="53" width="56" height="40" rx="14" fill="#D6C5A4"/>
        <rect x="-24" y="50" width="56" height="40" rx="14" fill="#F3E7CE" stroke="#8C745C" stroke-width="1.5" stroke-opacity="0.72"/>
        <rect x="38" y="53" width="62" height="42" rx="15" fill="#D6C5A4"/>
        <rect x="38" y="50" width="62" height="42" rx="15" fill="#FCF5E5" stroke="#8C745C" stroke-width="1.5" stroke-opacity="0.72"/>
        <path d="M52 59 L84 59" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.82"/>
        <rect x="108" y="52" width="60" height="42" rx="14" fill="#D6C5A4"/>
        <rect x="108" y="49" width="60" height="42" rx="14" fill="#F3E7CE" stroke="#8C745C" stroke-width="1.5" stroke-opacity="0.72"/>
        <path d="M122 58 L152 58" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.76"/>
        <rect x="176" y="53" width="56" height="40" rx="14" fill="#D6C5A4"/>
        <rect x="176" y="50" width="56" height="40" rx="14" fill="#F3E7CE" stroke="#8C745C" stroke-width="1.5" stroke-opacity="0.72"/>
        <!-- Vibrant clover-mint tufts & tiny meadow blossoms -->
        <circle cx="64" cy="46" r="3.4" fill="#5DB858"/>
        <circle cx="132" cy="47" r="3.2" fill="#63C25D"/>
        <circle cx="104" cy="95" r="3.5" fill="#5DB858"/>
        <circle cx="33" cy="93" r="2.2" fill="#FFFFFF"/>
        <circle cx="33" cy="93" r="0.95" fill="#FFE26B"/>
        <circle cx="172" cy="46" r="2.1" fill="#FFADBF"/>
      </pattern>
    `;
    floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-cobble)"/>`;
  } else if (cfg.pattern === 'clover') {
    extraDefs = `
      <pattern id="${id}-clover" width="200" height="100" patternUnits="userSpaceOnUse">
        <rect width="200" height="100" fill="#85D472"/>
        <ellipse cx="52" cy="36" rx="44" ry="22" fill="#A6E690" opacity="0.5"/>
        <ellipse cx="154" cy="74" rx="48" ry="24" fill="#62BC58" opacity="0.34"/>
        <g transform="translate(28, 26)">
          <circle cx="-3" cy="-2" r="2.7" fill="#58B252"/>
          <circle cx="3" cy="-2" r="2.7" fill="#58B252"/>
          <circle cx="0" cy="-5.2" r="2.7" fill="#77CE6C"/>
          <circle cx="8" cy="2" r="2.5" fill="#FFFFFF" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="8" cy="2" r="1.1" fill="#FFE26B"/>
        </g>
        <g transform="translate(96, 18)">
          <circle cx="-3" cy="-2" r="2.5" fill="#58B252"/>
          <circle cx="3" cy="-2" r="2.5" fill="#58B252"/>
          <circle cx="0" cy="-5" r="2.5" fill="#77CE6C"/>
        </g>
        <g transform="translate(158, 30)">
          <circle cx="-3" cy="-2" r="2.7" fill="#58B252"/>
          <circle cx="3" cy="-2" r="2.7" fill="#58B252"/>
          <circle cx="0" cy="-5.2" r="2.7" fill="#77CE6C"/>
        </g>
        <g transform="translate(56, 72)">
          <circle cx="-3" cy="-2" r="2.7" fill="#58B252"/>
          <circle cx="3" cy="-2" r="2.7" fill="#58B252"/>
          <circle cx="0" cy="-5.2" r="2.7" fill="#77CE6C"/>
        </g>
        <g transform="translate(132, 78)">
          <circle cx="-3" cy="-2" r="2.6" fill="#58B252"/>
          <circle cx="3" cy="-2" r="2.6" fill="#58B252"/>
          <circle cx="0" cy="-5.1" r="2.6" fill="#77CE6C"/>
          <circle cx="7" cy="2" r="2.4" fill="#FFADBF" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="7" cy="2" r="0.95" fill="#FFE26B"/>
        </g>
      </pattern>
    `;
    floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-clover)"/>`;
  } else if (cfg.pattern === 'slate') {
    if (cfg.id === 'floor_rose_terrazzo') {
      extraDefs = `
        <pattern id="${id}-terrazzo" width="128" height="96" patternUnits="userSpaceOnUse">
          <rect width="128" height="96" fill="${cfg.primary}"/>
          <polygon points="16,18 32,12 28,30" fill="${cfg.secondary}" opacity="0.72"/>
          <polygon points="82,26 98,18 92,38" fill="${cfg.secondary}" opacity="0.68"/>
          <polygon points="48,66 64,56 62,76" fill="${cfg.secondary}" opacity="0.7"/>
          <polygon points="104,72 118,62 116,84" fill="#EFC38C" opacity="0.72"/>
          <circle cx="52" cy="24" r="4" fill="#EFC38C" opacity="0.78"/>
          <circle cx="24" cy="70" r="3.5" fill="#B9C8D8" opacity="0.65"/>
          <rect x="78" y="64" width="8" height="6" rx="1.5" transform="rotate(20 78 64)" fill="#B9C8D8" opacity="0.62"/>
        </pattern>
      `;
      floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-terrazzo)"/>`;
    } else if (cfg.id === 'floor_aegean_mosaic') {
      extraDefs = `
        <pattern id="${id}-mosaic" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="${cfg.primary}"/>
          <g stroke="${mixHex(cfg.secondary, '#FFFFFF', 0.45)}" stroke-width="1.5">
            <rect x="0" y="0" width="48" height="48" fill="none"/>
            <rect x="48" y="0" width="48" height="48" fill="none"/>
            <rect x="0" y="48" width="48" height="48" fill="none"/>
            <rect x="48" y="48" width="48" height="48" fill="none"/>
          </g>
          <polygon points="24,8 40,24 24,40 8,24" fill="${cfg.secondary}" opacity="0.88"/>
          <polygon points="72,56 88,72 72,88 56,72" fill="${cfg.secondary}" opacity="0.88"/>
          <circle cx="72" cy="24" r="6" fill="${mixHex(cfg.secondary, '#FFFFFF', 0.42)}"/>
          <circle cx="24" cy="72" r="6" fill="${mixHex(cfg.secondary, '#FFFFFF', 0.42)}"/>
        </pattern>
      `;
      floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-mosaic)"/>`;
    } else {
      extraDefs = `
        <pattern id="${id}-slate" width="240" height="120" patternUnits="userSpaceOnUse">
          <rect width="240" height="120" fill="#6572A6"/>
          <rect x="0" y="0" width="110" height="58" fill="#576396" opacity="0.72"/>
          <rect x="112" y="60" width="126" height="58" fill="#7684BA" opacity="0.65"/>
          <g stroke="#444E7C" stroke-width="2">
            <line x1="0" y1="60" x2="240" y2="60"/>
            <line x1="0" y1="120" x2="240" y2="120"/>
            <line x1="110" y1="0" x2="104" y2="60"/>
            <line x1="210" y1="0" x2="216" y2="60"/>
            <line x1="56" y1="60" x2="50" y2="120"/>
            <line x1="168" y1="60" x2="174" y2="120"/>
          </g>
          <circle cx="48" cy="28" r="1.5" fill="#FFE79B" opacity="0.82"/>
          <circle cx="176" cy="88" r="1.7" fill="#FFE79B" opacity="0.86"/>
          <circle cx="152" cy="24" r="1.3" fill="#FFF7D4" opacity="0.78"/>
          <circle cx="88" cy="96" r="1.5" fill="#FFE79B" opacity="0.8"/>
        </pattern>
      `;
      floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-slate)"/>`;
    }
  } else if (cfg.id === 'floor_paris_parquet') {
    const pHi = mixHex(cfg.primary, '#FFFFFF', 0.22);
    const pMid = cfg.primary;
    const pLo = cfg.secondary;
    const pSeam = mixHex(cfg.secondary, INK, 0.42);
    extraDefs = `
      <pattern id="${id}-parquet" width="96" height="48" patternUnits="userSpaceOnUse">
        <rect width="96" height="48" fill="${pMid}"/>
        <polygon points="0,24 48,0 48,24 0,48" fill="${pHi}" opacity="0.6"/>
        <polygon points="48,0 96,24 96,48 48,24" fill="${pLo}" opacity="0.68"/>
        <polyline points="0,24 48,0 96,24" fill="none" stroke="${pSeam}" stroke-width="1.5"/>
        <polyline points="0,48 48,24 96,48" fill="none" stroke="${pSeam}" stroke-width="1.5"/>
        <line x1="48" y1="0" x2="48" y2="48" stroke="${pSeam}" stroke-width="1.3"/>
      </pattern>
    `;
    floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-parquet)"/>`;
  } else {
    // Parameterized oak overscan planks (warm oak default + Alps dark pine)
    const isDefaultOak = cfg.id === 'floor_warm_oak';
    const plankStep = 50;
    const flare = (pyVal) => 1 + (pyVal - horizonY) / 300;
    const botFlare = flare(maxY);
    const oakPalette = isDefaultOak
      ? ['#F5C88B', '#EDB672', '#E4A65E']
      : [mixHex(cfg.primary, '#FFFFFF', 0.16), cfg.primary, cfg.secondary];
    const oakSeam = isDefaultOak ? '#C88340' : mixHex(cfg.secondary, INK, 0.44);
    const oakBevel = isDefaultOak ? '#FFEBC0' : mixHex(cfg.primary, '#FFFFFF', 0.42);
    const strips = [];
    const bevels = [];
    const lines = [];
    const joints = [];
    for (let k = -14; k <= 14; k += 1) {
      const topL = cx + k * plankStep;
      const topR = topL + plankStep;
      const botL = cx + (topL - cx) * botFlare;
      const botR = cx + (topR - cx) * botFlare;
      const col = oakPalette[((k % 3) + 3) % 3];
      strips.push(
        `<polygon points="${f1(topL)},${f1(horizonY)} ${f1(topR)},${f1(horizonY)} ${f1(botR)},${f1(maxY)} ${f1(botL)},${f1(maxY)}" fill="${col}"/>`
      );
      bevels.push(
        `<line x1="${f1(topL + 1.8)}" y1="${f1(horizonY)}" x2="${f1(botL + 2.5)}" y2="${f1(maxY)}"/>`
      );
      lines.push(
        `<line x1="${f1(topL)}" y1="${f1(horizonY)}" x2="${f1(botL)}" y2="${f1(maxY)}"/>`
      );
      // Staggered horizontal plank butt-joints at 1:1 spacing
      for (let j = 0; j < 4; j += 1) {
        const jy = horizonY + 52 + ((Math.abs(k * 73 + j * 137) % 110) + j * 145);
        if (jy < maxY - 12) {
          const jf = flare(jy);
          const jl = cx + (topL - cx) * jf;
          const jr = cx + (topR - cx) * jf;
          joints.push(`<line x1="${f1(jl)}" y1="${f1(jy)}" x2="${f1(jr)}" y2="${f1(jy)}"/>`);
        }
      }
    }
    floorBody = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${oakPalette[1]}"/>
      ${strips.join('')}
      <g stroke="${oakBevel}" stroke-width="1.4" opacity="0.72" stroke-linecap="round">
        ${bevels.join('')}
      </g>
      <g stroke="${oakSeam}" stroke-width="1.5" opacity="0.66" stroke-linecap="round">
        ${lines.join('')}
        ${joints.join('')}
      </g>
      <g fill="none" stroke="${oakSeam}" stroke-width="1.2" stroke-linecap="round" opacity="0.42">
        <path d="M56 372 Q80 368 100 373"/>
        <path d="M224 335 Q248 331 268 336"/>
        <path d="M-120 412 Q-92 408 -72 414"/>
        <path d="M476 392 Q504 388 524 394"/>
        <ellipse cx="84" cy="404" rx="4.5" ry="1.8"/>
        <ellipse cx="336" cy="323" rx="4.2" ry="1.7"/>
      </g>
    `;
  }

  return `
    <defs>
      <clipPath id="${id}-clip">
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>
      </clipPath>
      <linearGradient id="${id}-oak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#EDB672"/>
        <stop offset="45%" stop-color="#F5C88B"/>
        <stop offset="100%" stop-color="#E4A65E"/>
      </linearGradient>
      <linearGradient id="${id}-base-ao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3B2820" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#3B2820" stop-opacity="0"/>
      </linearGradient>
      ${extraDefs}
    </defs>
    <g class="floor-surface floor-${cfg.id}" clip-path="url(#${id}-clip)">
      ${floorBody}
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="20" fill="url(#${id}-base-ao)"/>
    </g>
  `;
}

// ============================================================================
// 3. BACKGROUND SWATCH PREVIEW SVG (120x75)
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
// 4. SUNLIT GARDEN PATIO SPOTS & DIORAMA BODY (garden)
// ============================================================================

export function renderGardenSpotArt(spotId, tier = 0, lighting = 'day', uid = 'hcg') {
  const t = clampTier(tier);
  const mode = normLighting(lighting);
  const glowOp = mode === 'dusk' ? '0.68' : mode === 'golden' ? '0.38' : '0.16';

  if (spotId === 'patio_pergola') {
    // Anchored overhead around (204, 68), framing the open garden sky
    const posts = `
      <rect x="36" y="34" width="13" height="142" rx="4" fill="#C98F5A" stroke="${INK}" stroke-width="2.4"/>
      <rect x="351" y="34" width="13" height="142" rx="4" fill="#C98F5A" stroke="${INK}" stroke-width="2.4"/>
      <line x1="41" y1="46" x2="41" y2="164" stroke="${GRAIN}" stroke-width="1.3" opacity="0.55"/>
      <line x1="356" y1="46" x2="356" y2="164" stroke="${GRAIN}" stroke-width="1.3" opacity="0.55"/>
      <!-- Corner braces -->
      <path d="M49 74 L74 48 L84 48 L49 84 Z" fill="#BC824E" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M351 74 L326 48 L316 48 L351 84 Z" fill="#BC824E" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
    `;
    const cedarTop = `
      <!-- Slatted cedar pergola rafters -->
      <rect x="24" y="20" width="352" height="13" rx="4.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.5"/>
      <rect x="32" y="35" width="336" height="13" rx="4" fill="#D29861" stroke="${INK}" stroke-width="2.4"/>
      <g stroke="${INK}" stroke-width="2">
        <line x1="88" y1="20" x2="84" y2="33"/>
        <line x1="136" y1="20" x2="134" y2="33"/>
        <line x1="184" y1="20" x2="184" y2="33"/>
        <line x1="232" y1="20" x2="232" y2="33"/>
        <line x1="280" y1="20" x2="282" y2="33"/>
        <line x1="324" y1="20" x2="328" y2="33"/>
      </g>
      <line x1="42" y1="25" x2="166" y2="25" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
    `;

    if (t === 0) {
      return `${posts}${cedarTop}`;
    }

    if (t === 1) {
      // Climbing Berry Vine & Edison Bulb Arbor
      const bulbs = [
        [76, 60],
        [124, 68],
        [176, 62],
        [228, 62],
        [280, 68],
        [326, 59],
      ];
      return `
        ${posts}${cedarTop}
        <!-- Lush climbing berry vines along beam & posts -->
        <path d="M40 132 C34 94 42 58 68 42 Q146 28 214 40 Q288 26 346 46 C362 72 362 110 356 140" fill="none" stroke="#5B8950" stroke-width="3.2" stroke-linecap="round"/>
        ${[
          [42, 108], [46, 76], [70, 38], [108, 34], [154, 38], [202, 34], [250, 37], [298, 34], [336, 40], [358, 76], [355, 112],
        ]
          .map(
            ([lx, ly], i) => `
            <ellipse cx="${lx}" cy="${ly}" rx="10" ry="6.5" transform="rotate(${i % 2 === 0 ? -18 : 18} ${lx} ${ly})" fill="${i % 2 === 0 ? '#84B66A' : '#9CC97E'}" stroke="${INK}" stroke-width="1.7"/>`
          )
          .join('')}
        <!-- Plump red strawberries hanging from vines -->
        ${[
          [92, 47], [164, 46], [240, 45], [312, 47],
        ]
          .map(
            ([sx, sy]) => `
            <circle cx="${sx}" cy="${sy}" r="4.2" fill="#E66E79" stroke="${INK}" stroke-width="1.5"/>
            <circle cx="${sx - 1}" cy="${sy - 1}" r="1" fill="#FFF7E8"/>`
          )
          .join('')}
        <!-- Draped Edison bulb string -->
        <path d="M48 48 Q126 78 202 58 Q278 78 352 48" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
        ${bulbs
          .map(
            ([bx, by]) => `
            <circle cx="${bx}" cy="${by + 4}" r="12" fill="#FFE494" fill-opacity="${glowOp}"/>
            <circle cx="${bx}" cy="${by + 4}" r="4" fill="#FFF3B2" stroke="${INK}" stroke-width="1.6"/>`
          )
          .join('')}
      `;
    }

    if (t === 2) {
      // Wisteria & Windchime Pergola
      const wisteria = [66, 104, 148, 256, 300, 336];
      return `
        ${posts}
        <!-- Cream-painted garden pergola beams -->
        <rect x="22" y="18" width="356" height="14" rx="5" fill="#F8EBD8" stroke="${INK}" stroke-width="2.5"/>
        <rect x="30" y="34" width="340" height="13" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="2.4"/>
        <!-- Leafy crown -->
        <path d="M40 34 Q108 12 184 26 Q262 10 360 32" fill="none" stroke="#6F9F5E" stroke-width="9" stroke-linecap="round"/>
        <path d="M40 34 Q108 12 184 26 Q262 10 360 32" fill="none" stroke="#9AC87C" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Hanging lavender wisteria blossom clusters -->
        ${wisteria
          .map(
            (wx, i) => `
            <g class="${i % 2 === 0 ? 'hcr-mote-a' : 'hcr-mote-b'}">
              <ellipse cx="${wx}" cy="52" rx="9" ry="7" fill="#BEA0E3" stroke="${INK}" stroke-width="1.7"/>
              <ellipse cx="${wx - 3}" cy="64" rx="7.5" ry="6.5" fill="#D2B8F0" stroke="${INK}" stroke-width="1.6"/>
              <ellipse cx="${wx + 2}" cy="76" rx="6" ry="5.5" fill="#E3D2F8" stroke="${INK}" stroke-width="1.5"/>
              <circle cx="${wx}" cy="86" r="4" fill="#F3E9FF" stroke="${INK}" stroke-width="1.4"/>
            </g>`
          )
          .join('')}
        <!-- Center sea-glass windchime -->
        <g transform="translate(204, 48)">
          <line x1="0" y1="0" x2="0" y2="11" stroke="${INK}" stroke-width="1.8"/>
          <ellipse cx="0" cy="13" rx="14" ry="4" fill="#D59A62" stroke="${INK}" stroke-width="1.8"/>
          <line x1="-8" y1="16" x2="-8" y2="34" stroke="#85C7CF" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="0" y1="16" x2="0" y2="41" stroke="#A8DCE2" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="8" y1="16" x2="8" y2="32" stroke="#85C7CF" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M-4 40 L4 40 L0 48 Z" fill="#F5B2BE" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        </g>
      `;
    }

    // Tier 3: Honey-Lantern Glass Arbor with climbing blush roses & glowing brass lanterns
    return `
      <!-- Curved sage-and-brass conservatory arbor posts & glass arch -->
      <rect x="34" y="38" width="14" height="138" rx="4" fill="#7D9F78" stroke="${INK}" stroke-width="2.5"/>
      <rect x="352" y="38" width="14" height="138" rx="4" fill="#7D9F78" stroke="${INK}" stroke-width="2.5"/>
      <path d="M36 44 Q200 -4 364 44 L364 56 Q200 12 36 56 Z" fill="#E6F5FA" fill-opacity="0.58" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M36 44 Q200 -4 364 44" fill="none" stroke="#C9A052" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M36 44 Q200 -4 364 44" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Conservatory glass ribs -->
      <path d="M104 28 L104 42 M154 20 L154 34 M200 17 L200 32 M246 20 L246 34 M296 28 L296 42" stroke="#C9A052" stroke-width="2.4"/>
      <!-- Lush climbing blush rose garland -->
      <path d="M40 126 C38 82 48 54 88 38 Q200 12 312 38 C352 54 362 82 360 126" fill="none" stroke="#5A8B50" stroke-width="3.6" stroke-linecap="round"/>
      ${[
        [68, 44], [122, 32], [176, 26], [228, 26], [282, 32], [334, 44],
      ]
        .map(
          ([rx, ry]) => `
          <ellipse cx="${rx - 8}" cy="${ry + 3}" rx="7" ry="4.5" transform="rotate(-24 ${rx - 8} ${ry + 3})" fill="#82B66A" stroke="${INK}" stroke-width="1.4"/>
          <ellipse cx="${rx + 8}" cy="${ry + 3}" rx="7" ry="4.5" transform="rotate(24 ${rx + 8} ${ry + 3})" fill="#96C67C" stroke="${INK}" stroke-width="1.4"/>
          <circle cx="${rx}" cy="${ry}" r="6.5" fill="#F4A0AE" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="${rx}" cy="${ry}" r="3" fill="#FFD3DC"/>`
        )
        .join('')}
      <!-- Five glowing brass honey lanterns -->
      ${[
        [92, 56], [148, 48], [202, 44], [256, 48], [312, 56],
      ]
        .map(
          ([lx, ly]) => `
          <line x1="${lx}" y1="${ly - 16}" x2="${lx}" y2="${ly}" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="${lx}" cy="${ly + 9}" r="18" fill="#FFE494" fill-opacity="${glowOp}"/>
          <path d="M${lx - 6} ${ly + 3} L${lx} ${ly - 3} L${lx + 6} ${ly + 3} Z" fill="#D59D49" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
          <rect x="${lx - 5.5}" y="${ly + 3}" width="11" height="13" rx="3.5" fill="#FFF2AE" stroke="${INK}" stroke-width="1.7"/>
          <ellipse cx="${lx}" cy="${ly + 9.5}" rx="2.4" ry="3.4" fill="#FFC857"/>
          <line x1="${lx - 6.5}" y1="${ly + 16}" x2="${lx + 6.5}" y2="${ly + 16}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`
        )
        .join('')}
    `;
  }

  if (spotId === 'patio_swing') {
    // Anchored left terrace around (114, 214)
    if (t === 0) {
      // Pine A-Frame Garden Bench Swing
      return `
        <ellipse cx="114" cy="264" rx="64" ry="9" fill="${SHADOW}"/>
        <!-- Sturdy pine A-frame legs & top bar -->
        <path d="M62 162 L46 262 M62 162 L78 262 M166 162 L150 262 M166 162 L182 262" stroke="#C98F59" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M62 162 L46 262 M62 162 L78 262 M166 162 L150 262 M166 162 L182 262" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="48" y="154" width="132" height="11" rx="4.5" fill="#E3B17C" stroke="${INK}" stroke-width="2.5"/>
        <!-- Braided hemp ropes -->
        <line x1="76" y1="165" x2="76" y2="228" stroke="#A67E53" stroke-width="3.2"/>
        <line x1="152" y1="165" x2="152" y2="228" stroke="#A67E53" stroke-width="3.2"/>
        <!-- Hanging pine bench seat & slatted backrest -->
        <rect x="70" y="196" width="88" height="24" rx="5" fill="#DFAA74" stroke="${INK}" stroke-width="2.4"/>
        <line x1="74" y1="204" x2="154" y2="204" stroke="${GRAIN}" stroke-width="1.5"/>
        <line x1="74" y1="212" x2="154" y2="212" stroke="${GRAIN}" stroke-width="1.5"/>
        <rect x="66" y="220" width="96" height="14" rx="5" fill="#E8BA88" stroke="${INK}" stroke-width="2.5"/>
        <path d="M68 206 L68 228 M160 206 L160 228" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      `;
    }

    if (t === 1) {
      // Gingham Cushion Porch Swing
      return `
        <ellipse cx="114" cy="265" rx="68" ry="9.5" fill="${SHADOW}"/>
        <!-- Whitewashed oak frame -->
        <path d="M58 158 L42 262 M58 158 L74 262 M170 158 L154 262 M170 158 L186 262" stroke="#EFE1CA" stroke-width="8" stroke-linecap="round"/>
        <path d="M58 158 L42 262 M58 158 L74 262 M170 158 L154 262 M170 158 L186 262" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="44" y="149" width="140" height="12" rx="5" fill="#F8EEDB" stroke="${INK}" stroke-width="2.5"/>
        <!-- Chains -->
        <line x1="74" y1="161" x2="74" y2="224" stroke="${INK}" stroke-width="2.1" stroke-dasharray="4 2.5"/>
        <line x1="154" y1="161" x2="154" y2="224" stroke="${INK}" stroke-width="2.1" stroke-dasharray="4 2.5"/>
        <!-- Whitewashed slatted swing back -->
        <rect x="68" y="191" width="92" height="30" rx="6" fill="#FFF5E4" stroke="${INK}" stroke-width="2.4"/>
        <!-- Plush butter-gingham seat cushion -->
        <rect x="66" y="216" width="96" height="19" rx="8" fill="#FFF3C8" stroke="${INK}" stroke-width="2.5"/>
        <path d="M84 217 L84 234 M104 217 L104 234 M124 217 L124 234 M144 217 L144 234 M68 225 L160 225" stroke="#EBC46B" stroke-width="2" opacity="0.55"/>
        <rect x="66" y="216" width="96" height="19" rx="8" fill="none" stroke="${INK}" stroke-width="2.5"/>
        <!-- Plush bolster pillows & knit throw -->
        <ellipse cx="82" cy="211" rx="13" ry="10" fill="#F4A8B2" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="146" cy="211" rx="13" ry="10" fill="#A5CA8C" stroke="${INK}" stroke-width="2.2"/>
        <path d="M104 218 C114 216 126 218 130 224 C132 234 128 246 124 251 C116 253 108 252 103 248 C105 238 104 226 104 218 Z" fill="#E39273" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      `;
    }

    if (t === 2) {
      // Rattan Egg Lounger & Amber Coach Lantern
      return `
        <ellipse cx="114" cy="266" rx="64" ry="9.5" fill="${SHADOW}"/>
        <!-- Curved iron C-stand & amber coach lantern hook -->
        <path d="M114 146 C64 146 50 184 54 256" fill="none" stroke="#5B4D46" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M114 146 C64 146 50 184 54 256" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="112" cy="261" rx="46" ry="8.5" fill="none" stroke="#5B4D46" stroke-width="6"/>
        <ellipse cx="112" cy="261" rx="46" ry="8.5" fill="none" stroke="${INK}" stroke-width="2"/>
        <!-- Shepherd lantern post on right -->
        <path d="M174 260 L174 168 Q174 156 164 162" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="164" cy="176" r="16" fill="#FFE494" fill-opacity="${glowOp}"/>
        <rect x="159" y="168" width="10" height="14" rx="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1.8"/>
        <!-- Hanging chain -->
        <line x1="114" y1="148" x2="114" y2="168" stroke="${INK}" stroke-width="2.4" stroke-dasharray="3.5 2"/>
        <!-- Woven honey-rattan egg basket -->
        <ellipse cx="114" cy="208" rx="46" ry="42" fill="#DFAA71" stroke="${INK}" stroke-width="2.6"/>
        <ellipse cx="114" cy="211" rx="38" ry="34" fill="#B87E49" stroke="${INK}" stroke-width="2"/>
        <!-- Rattan weave cross lines -->
        <path d="M84 184 Q114 200 144 184 M78 202 Q114 218 150 202 M82 220 Q114 234 146 220" fill="none" stroke="${GRAIN}" stroke-width="1.5" opacity="0.65"/>
        <!-- Cloud-cream tufted cushion inside egg -->
        <path d="M82 214 C82 198 146 198 146 214 C146 234 134 242 114 242 C94 242 82 234 82 214 Z" fill="#FFF8EB" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="98" cy="216" rx="11" ry="8.5" fill="#F6C3CA" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="130" cy="216" rx="11" ry="8.5" fill="#FFE69D" stroke="${INK}" stroke-width="2"/>
      `;
    }

    // Tier 3: Rose-Canopy Daybed Swing with striped awning & firefly jars
    return `
      <ellipse cx="114" cy="268" rx="76" ry="10" fill="${SHADOW}"/>
      <!-- Grand whitewashed swing frame -->
      <path d="M50 156 L38 264 M178 156 L190 264" stroke="#F4E7D3" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M50 156 L38 264 M178 156 L190 264" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Striped blush-and-cream scalloped awning canopy -->
      <path d="M40 154 L54 132 L174 132 L188 154 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M68 132 L60 154 L84 154 L90 132 Z M114 132 L112 154 L136 154 L136 132 Z M158 132 L162 154 L182 154 L172 132 Z" fill="#F29AA6"/>
      <path d="M40 154 L54 132 L174 132 L188 154 Z" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M40 154 Q52 164 64 154 Q76 164 88 154 Q100 164 112 154 Q124 164 136 154 Q148 164 160 154 Q174 164 188 154" fill="#F29AA6" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
      <!-- Climbing blush roses along both frame posts -->
      ${[
        [45, 174], [42, 206], [182, 176], [186, 208],
      ]
        .map(
          ([rx, ry]) => `
          <ellipse cx="${rx - 5}" cy="${ry + 4}" rx="6" ry="3.8" fill="#82B66A" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="${rx}" cy="${ry}" r="5.5" fill="#F496A5" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="${rx}" cy="${ry}" r="2.2" fill="#FFD8DF"/>`
        )
        .join('')}
      <!-- Hanging firefly mason jars -->
      ${[
        [60, 174], [168, 174],
      ]
        .map(
          ([jx, jy]) => `
          <line x1="${jx}" y1="158" x2="${jx}" y2="${jy}" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="${jx}" cy="${jy + 7}" r="13" fill="#FFE494" fill-opacity="${glowOp}"/>
          <rect x="${jx - 4.5}" y="${jy}" width="9" height="12" rx="3" fill="#FFF7C8" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="${jx - 1}" cy="${jy + 5}" r="1.4" fill="#FFCA4B"/>
          <circle cx="${jx + 1.5}" cy="${jy + 8}" r="1.2" fill="#FFCA4B"/>`
        )
        .join('')}
      <!-- Plush rose-canopy couple daybed seat -->
      <line x1="72" y1="158" x2="72" y2="226" stroke="#C9A052" stroke-width="2.4"/>
      <line x1="156" y1="158" x2="156" y2="226" stroke="#C9A052" stroke-width="2.4"/>
      <rect x="64" y="196" width="100" height="28" rx="8" fill="#FFF6E9" stroke="${INK}" stroke-width="2.4"/>
      <rect x="60" y="218" width="108" height="22" rx="9" fill="#FFFDF7" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="82" cy="213" rx="13" ry="10" fill="#F4A0AE" stroke="${INK}" stroke-width="2.1"/>
      <ellipse cx="114" cy="214" rx="12" ry="9" fill="#FFE8A3" stroke="${INK}" stroke-width="2.1"/>
      <ellipse cx="146" cy="213" rx="13" ry="10" fill="#B2D39C" stroke="${INK}" stroke-width="2.1"/>
    `;
  }

  if (spotId === 'patio_pond') {
    // Anchored right patio around (318, 282)
    if (t === 0) {
      // Sparkling sky-turquoise half-barrel water basin
      return `
        <ellipse cx="318" cy="316" rx="46" ry="10" fill="${SHADOW}"/>
        <!-- Coopered warm honey-cedar half-barrel tub -->
        <path d="M276 266 L282 308 C288 318 348 318 354 308 L360 266 Z" fill="#E6A564" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Barrel staves & bronze hoops -->
        <path d="M296 274 L298 313 M318 275 L318 315 M340 274 L338 313" stroke="${GRAIN}" stroke-width="1.5"/>
        <path d="M278 282 Q318 292 358 282 M280 299 Q318 309 356 299" fill="none" stroke="#6E5548" stroke-width="3.6"/>
        <!-- Rim & sparkling sky-turquoise water surface -->
        <ellipse cx="318" cy="266" rx="42" ry="14" fill="#F2BE7E" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="318" cy="266" rx="35" ry="10.5" fill="#5ACCF5" stroke="${INK}" stroke-width="2"/>
        <!-- Crisp white ripples & bright lime-emerald lily pad -->
        <path d="M295 265 Q306 261.5 317 265 M323 270 Q334 267.5 343 270" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity="0.9"/>
        <path d="M332 263 A8 5 0 1 1 328 260 L324 263 Z" fill="#7AD966" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="332" cy="261.5" r="2.6" fill="#FFADBF" stroke="${INK}" stroke-width="1"/>
        <!-- Warm cream pebbles at base -->
        <ellipse cx="278" cy="312" rx="8" ry="4.5" fill="#F5EBDA" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="358" cy="311" rx="7" ry="4" fill="#E9DEC8" stroke="${INK}" stroke-width="1.7"/>
      `;
    }

    if (t === 1) {
      // Sunlit Stone Lily Pond with sparkling turquoise water & calico koi
      return `
        <ellipse cx="318" cy="296" rx="64" ry="30" fill="${SHADOW}"/>
        <!-- Sparkling sky-turquoise pond water -->
        <ellipse cx="318" cy="288" rx="56" ry="26" fill="#5ACCF5" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="318" cy="291" rx="44" ry="18" fill="#42B8EB" opacity="0.58"/>
        <!-- Calico coral-orange-and-white koi gliding -->
        <g transform="translate(306, 290) rotate(-14)">
          <path d="M-14 0 C-10 -6 4 -6 12 0 C4 6 -10 6 -14 0 Z" fill="#FF8955" stroke="${INK}" stroke-width="1.6"/>
          <path d="M12 0 L19 -5 L17 0 L19 5 Z" fill="#FFAE7E" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
          <ellipse cx="-2" cy="-1" rx="4.5" ry="2.6" fill="#FFFFFF"/>
          <circle cx="-9" cy="-1.5" r="1.1" fill="${INK}"/>
        </g>
        <!-- Crisp white water ripples -->
        <path d="M328 282 Q340 278 350 282 M288 298 Q304 302 320 298" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.86"/>
        <!-- Blooming sakura-pink water lily & bright lime-emerald lily pads -->
        <path d="M342 293 A11 6.5 0 1 1 336 289 L331 293 Z" fill="#7AD966" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <g transform="translate(337, 290)">
          <ellipse cx="-4" cy="0" rx="4.5" ry="3" fill="#FF9CB8" stroke="${INK}" stroke-width="1.3"/>
          <ellipse cx="4" cy="0" rx="4.5" ry="3" fill="#FF9CB8" stroke="${INK}" stroke-width="1.3"/>
          <ellipse cx="0" cy="-3" rx="4" ry="3.2" fill="#FFD4E2" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="0" cy="-1" r="2" fill="#FFE26B"/>
        </g>
        <!-- Rounded warm-cream river stones & fresh clover-emerald moss rim -->
        ${[
          [266, 286, 13, 8, '#F3E7CE'],
          [282, 268, 14, 8, '#FCF5E5'],
          [308, 261, 15, 7.5, '#EBE0C8'],
          [336, 263, 14, 8, '#FCF5E5'],
          [362, 274, 13, 8, '#F3E7CE'],
          [366, 295, 13, 8, '#FCF5E5'],
          [344, 310, 14, 7.5, '#EBE0C8'],
          [314, 314, 15, 7.5, '#FCF5E5'],
          [284, 307, 13, 7.5, '#F3E7CE'],
        ]
          .map(
            ([sx, sy, rx, ry, col]) =>
              `<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${INK}" stroke-width="2"/>`
          )
          .join('')}
        <ellipse cx="274" cy="274" rx="7" ry="4" fill="#7AD966" stroke="${INK}" stroke-width="1.4"/>
        <ellipse cx="354" cy="267" rx="7" ry="4" fill="#7AD966" stroke="${INK}" stroke-width="1.4"/>
      `;
    }

    if (t === 2) {
      // Bamboo Water Spout, Koi & Two Tiny Ducklings Pond
      return `
        <ellipse cx="318" cy="297" rx="68" ry="31" fill="${SHADOW}"/>
        <ellipse cx="318" cy="288" rx="60" ry="27" fill="#7AC0E0" stroke="${INK}" stroke-width="2.5"/>
        <!-- Trickling bamboo shishi-odoshi spout on back-right -->
        <g transform="translate(352, 250)">
          <rect x="6" y="-8" width="9" height="36" rx="3" fill="#88B668" stroke="${INK}" stroke-width="2"/>
          <path d="M12 -2 L-16 14 L-12 20 L15 5 Z" fill="#9EC97E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <!-- Water arc splashing into pond -->
          <path d="M-15 17 Q-22 25 -20 35" fill="none" stroke="#E4F6FF" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="-20" cy="36" r="4.5" fill="none" stroke="${CREAM_HI}" stroke-width="1.4" opacity="0.8"/>
        </g>
        <!-- Orange koi -->
        <g transform="translate(292, 294) rotate(12)">
          <path d="M-11 0 C-7 -5 4 -5 10 0 C4 5 -7 5 -11 0 Z" fill="#F28952" stroke="${INK}" stroke-width="1.5"/>
          <path d="M10 0 L15 -4 L14 0 L15 4 Z" fill="#F7A778" stroke="${INK}" stroke-width="1.3"/>
        </g>
        <!-- Two cute buttercup ducklings floating -->
        ${[
          [318, 282, 1],
          [339, 294, 0.85],
        ]
          .map(
            ([dx, dy, ds]) => `
            <g transform="translate(${dx}, ${dy}) scale(${ds})">
              <ellipse cx="0" cy="4" rx="9" ry="5.5" fill="#FFE37A" stroke="${INK}" stroke-width="1.8"/>
              <circle cx="-5" cy="-2" r="5" fill="#FFE37A" stroke="${INK}" stroke-width="1.8"/>
              <path d="M-10 -2 L-14 -0.5 L-10 1 Z" fill="#F29849" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
              <circle cx="-6.5" cy="-2.8" r="1.1" fill="${INK}"/>
            </g>`
          )
          .join('')}
        <!-- Stone border & blooming lotus -->
        ${[
          [262, 286, 13, 8, '#D7D0C2'],
          [282, 266, 14, 8, '#E4DDD0'],
          [314, 260, 15, 7.5, '#CEC7B8'],
          [366, 286, 13, 8, '#E3DCCF'],
          [348, 310, 14, 7.5, '#CFC8B9'],
          [314, 315, 16, 7.5, '#E4DDD0'],
          [282, 308, 13, 7.5, '#D3CCC0'],
        ]
          .map(
            ([sx, sy, rx, ry, col]) =>
              `<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${INK}" stroke-width="2"/>`
          )
          .join('')}
        <path d="M278 286 A10 6 0 1 1 273 282 L269 286 Z" fill="#82B66A" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="276" cy="283" r="4" fill="#F8B0C0" stroke="${INK}" stroke-width="1.3"/>
      `;
    }

    // Tier 3: Footbridge, Waterfall & Glowing Yukimi Stone Lantern Pond
    return `
      <ellipse cx="318" cy="298" rx="70" ry="33" fill="${SHADOW}"/>
      <!-- Back stacked waterfall boulder -->
      <path d="M278 262 C278 238 302 232 318 242 C330 234 348 242 348 262 Z" fill="#CFC7B8" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M306 244 L302 272 M314 244 L314 274 M322 246 L325 272" stroke="#D8F2FF" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Pond basin -->
      <ellipse cx="318" cy="290" rx="62" ry="28" fill="#70B9DC" stroke="${INK}" stroke-width="2.5"/>
      <!-- Glowing orange koi & pink lotus -->
      <g transform="translate(288, 298) rotate(-10)">
        <path d="M-11 0 C-7 -5 4 -5 10 0 C4 5 -7 5 -11 0 Z" fill="#F28952" stroke="${INK}" stroke-width="1.5"/>
        <path d="M10 0 L15 -4 L14 0 L15 4 Z" fill="#F7A778" stroke="${INK}" stroke-width="1.3"/>
      </g>
      <circle cx="348" cy="298" r="5" fill="#F8AEC0" stroke="${INK}" stroke-width="1.4"/>
      <!-- Mini arched cedar garden footbridge crossing center -->
      <path d="M262 292 Q318 266 374 292 L370 302 Q318 278 266 302 Z" fill="#D59A62" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M268 282 Q318 256 368 282" fill="none" stroke="#B97B48" stroke-width="4" stroke-linecap="round"/>
      <path d="M268 282 Q318 256 368 282" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <line x1="286" y1="274" x2="286" y2="288" stroke="${INK}" stroke-width="2"/>
      <line x1="318" y1="268" x2="318" y2="281" stroke="${INK}" stroke-width="2"/>
      <line x1="350" y1="274" x2="350" y2="288" stroke="${INK}" stroke-width="2"/>
      <!-- Glowing Yukimi stone lantern on upper-right rim -->
      <g transform="translate(362, 254)">
        <circle cx="0" cy="0" r="20" fill="#FFE494" fill-opacity="${glowOp}"/>
        <path d="M-6 18 L6 18 L4 8 L-4 8 Z" fill="#D7D0C2" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-7" y="-5" width="14" height="13" rx="2.5" fill="#FFF3B2" stroke="${INK}" stroke-width="1.8"/>
        <path d="M-14 -4 Q0 -16 14 -4 Z" fill="#CFC7B8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="0" cy="-12" r="2.6" fill="#D7D0C2" stroke="${INK}" stroke-width="1.5"/>
      </g>
      <!-- Stone rim highlights -->
      <ellipse cx="272" cy="306" rx="12" ry="7" fill="#DED7C8" stroke="${INK}" stroke-width="1.9"/>
      <ellipse cx="318" cy="316" rx="15" ry="7.5" fill="#E6DFD2" stroke="${INK}" stroke-width="1.9"/>
      <ellipse cx="360" cy="308" rx="12" ry="7" fill="#D5CEBF" stroke="${INK}" stroke-width="1.9"/>
    `;
  }

  if (spotId === 'patio_picnic') {
    // Anchored foreground around (158, 368)
    if (t === 0) {
      // Juicy Strawberry-Gingham Picnic Cloth & Honey Wicker Basket
      return `
        <ellipse cx="158" cy="378" rx="86" ry="30" fill="${SHADOW}"/>
        <!-- Perspective crisp strawberry-gingham picnic blanket -->
        <polygon points="94,344 222,344 244,404 72,404" fill="#FFFDF8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Strawberry-pink gingham stripes -->
        <polygon points="118,344 140,344 134,404 106,404" fill="#FFA2BB" fill-opacity="0.72"/>
        <polygon points="164,344 186,344 196,404 168,404" fill="#FFA2BB" fill-opacity="0.72"/>
        <polygon points="86,364 230,364 236,382 80,382" fill="#FFA2BB" fill-opacity="0.62"/>
        <polygon points="94,344 222,344 244,404 72,404" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Warm honey wicker picnic basket -->
        <g transform="translate(114, 358)">
          <path d="M-16 -4 C-16 -20 16 -20 16 -4" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="-20" y="-4" width="40" height="24" rx="5" fill="#EBB472" stroke="${INK}" stroke-width="2.3"/>
          <path d="M-18 4 L18 4 M-18 12 L18 12 M-8 -3 L-8 19 M8 -3 L8 19" stroke="${GRAIN}" stroke-width="1.3"/>
          <rect x="-22" y="-8" width="44" height="8" rx="3" fill="#F7CB92" stroke="${INK}" stroke-width="2.2"/>
        </g>
        <!-- Ceramic plate with glossy ruby strawberries & vibrant mint mug -->
        <ellipse cx="176" cy="378" rx="18" ry="8" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        <circle cx="170" cy="376" r="4" fill="#FF607C" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="180" cy="375" r="4" fill="#FF607C" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="175" cy="380" r="3.8" fill="#FF92AE" stroke="${INK}" stroke-width="1.3"/>
        <rect x="196" y="366" width="13" height="13" rx="3.5" fill="#5ECBBF" stroke="${INK}" stroke-width="2"/>
      `;
    }

    if (t === 1) {
      // Low Oak Tea Table & Floor Poufs
      return `
        <ellipse cx="158" cy="390" rx="86" ry="20" fill="${SHADOW}"/>
        <!-- Woven floor poufs on left & right -->
        <ellipse cx="90" cy="382" rx="22" ry="12" fill="#F3B898" stroke="${INK}" stroke-width="2.3"/>
        <ellipse cx="90" cy="378" rx="17" ry="8" fill="#F9CEB5" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="226" cy="382" rx="22" ry="12" fill="#B6D39D" stroke="${INK}" stroke-width="2.3"/>
        <ellipse cx="226" cy="378" rx="17" ry="8" fill="#CEE5B8" stroke="${INK}" stroke-width="1.6"/>
        <!-- Low honey-oak folding table legs & tabletop -->
        <path d="M116 368 L112 396 M200 368 L204 396" stroke="#BA824E" stroke-width="7" stroke-linecap="round"/>
        <path d="M116 368 L112 396 M200 368 L204 396" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="104" y="352" width="108" height="22" rx="9" fill="#E5B582" stroke="${INK}" stroke-width="2.6"/>
        <line x1="116" y1="358" x2="170" y2="358" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
        <!-- Ceramic teapot & berry tart platter -->
        <circle cx="136" cy="350" r="10.5" fill="#FFF7EA" stroke="${INK}" stroke-width="2.1"/>
        <path d="M146 347 Q153 347 151 353 M126 350 L120 344" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="136" cy="339" r="3" fill="#E87A88" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="176" cy="357" rx="16" ry="6.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="176" cy="355" rx="11" ry="4.5" fill="#E5A256" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="173" cy="354" r="2.4" fill="#E66E79"/>
        <circle cx="179" cy="354" r="2.4" fill="#E66E79"/>
      `;
    }

    if (t === 2) {
      // Parasol Mosaic Bistro & Strawberry Tea Spread
      return `
        <ellipse cx="158" cy="396" rx="76" ry="18" fill="${SHADOW}"/>
        <!-- Bistro stools -->
        <ellipse cx="94" cy="382" rx="16" ry="8" fill="#DFAA74" stroke="${INK}" stroke-width="2.2"/>
        <path d="M84 388 L82 404 M104 388 L106 404" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="222" cy="382" rx="16" ry="8" fill="#DFAA74" stroke="${INK}" stroke-width="2.2"/>
        <path d="M212 388 L210 404 M232 388 L234 404" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Bistro iron pedestal & mosaic tabletop -->
        <path d="M158 366 L158 400 M138 402 Q158 394 178 402" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
        <ellipse cx="158" cy="360" rx="48" ry="18" fill="#F8EBD6" stroke="${INK}" stroke-width="2.6"/>
        <ellipse cx="158" cy="360" rx="38" ry="13" fill="#E59876" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="158" cy="360" rx="22" ry="7.5" fill="#FFF7E8" stroke="${INK}" stroke-width="1.4"/>
        <!-- Parasol pole rising behind center & scalloped cream umbrella -->
        <line x1="158" y1="296" x2="158" y2="358" stroke="#C98F59" stroke-width="4.5"/>
        <line x1="158" y1="296" x2="158" y2="358" stroke="${INK}" stroke-width="1.8"/>
        <path d="M84 316 Q158 274 232 316 Z" fill="#FFF8EB" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M120 316 Q158 280 196 316" fill="#F5C0C6" opacity="0.58"/>
        <path d="M84 316 Q99 326 114 316 Q129 326 144 316 Q158 326 173 316 Q188 326 203 316 Q218 326 232 316" fill="#FFF8EB" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <circle cx="158" cy="288" r="4" fill="#D59A62" stroke="${INK}" stroke-width="1.8"/>
        <!-- Shortcake slice & two matcha glasses on bistro -->
        <rect x="134" y="346" width="9" height="14" rx="2.5" fill="#A6CE86" stroke="${INK}" stroke-width="1.8"/>
        <rect x="174" y="346" width="9" height="14" rx="2.5" fill="#A6CE86" stroke="${INK}" stroke-width="1.8"/>
        <path d="M150 361 L166 361 L162 350 L150 354 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="158" cy="349" r="3" fill="#E66E79" stroke="${INK}" stroke-width="1.3"/>
      `;
    }

    // Tier 3: High-Tea Sunset Harvest Feast Table
    return `
      <ellipse cx="158" cy="398" rx="90" ry="20" fill="${SHADOW}"/>
      <!-- Cushioned garden armchairs left & right -->
      <rect x="66" y="362" width="28" height="28" rx="7" fill="#DFAA74" stroke="${INK}" stroke-width="2.3"/>
      <ellipse cx="80" cy="372" rx="11" ry="7" fill="#F6B2BC" stroke="${INK}" stroke-width="1.8"/>
      <rect x="222" y="362" width="28" height="28" rx="7" fill="#DFAA74" stroke="${INK}" stroke-width="2.3"/>
      <ellipse cx="236" cy="372" rx="11" ry="7" fill="#B2D39C" stroke="${INK}" stroke-width="1.8"/>
      <!-- Harvest table draped in cream lace cloth -->
      <path d="M98 352 L218 352 L222 396 Q204 404 188 396 Q173 404 158 396 Q143 404 128 396 Q112 404 94 396 Z" fill="#FFF8EB" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Rose satin table runner -->
      <path d="M138 352 L178 352 L180 398 Q158 405 136 398 Z" fill="#F4A8B2" stroke="${INK}" stroke-width="2"/>
      <!-- Two-tier shortcake pastry stand centerpiece -->
      <line x1="158" y1="322" x2="158" y2="358" stroke="#C9A052" stroke-width="3"/>
      <ellipse cx="158" cy="358" rx="14" ry="4.5" fill="#C9A052" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="158" cy="344" rx="22" ry="6.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2"/>
      <circle cx="148" cy="340" r="4.5" fill="#FCE0A6" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="168" cy="340" r="4.5" fill="#F6B2BC" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="158" cy="330" rx="14" ry="4.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.9"/>
      <path d="M150 329 C150 320 166 320 166 329 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="158" cy="320" r="3.4" fill="#E66E79" stroke="${INK}" stroke-width="1.4"/>
      <!-- Glowing tea lights & teapot -->
      <circle cx="118" cy="350" r="10" fill="#FFE494" fill-opacity="${glowOp}"/>
      <rect x="114" y="346" width="8" height="8" rx="2" fill="#FFF3B2" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="198" cy="350" r="10" fill="#FFE494" fill-opacity="${glowOp}"/>
      <rect x="194" y="346" width="8" height="8" rx="2" fill="#FFF3B2" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="204" cy="364" r="7.5" fill="#A6CE86" stroke="${INK}" stroke-width="1.8"/>
    `;
  }

  return '';
}

const GARDEN_PLOT_COORDS = [
  { id: 'plot_0', x: 290, y: 362 },
  { id: 'plot_1', x: 324, y: 362 },
  { id: 'plot_2', x: 358, y: 362 },
  { id: 'plot_3', x: 290, y: 396 },
  { id: 'plot_4', x: 324, y: 396 },
  { id: 'plot_5', x: 358, y: 396 },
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
    const soilFill = hasSeed && eff.isWatered ? '#5E3B2B' : '#8A5D46';
    const needsWater = hasSeed && eff.stage < 3 && !eff.isWatered;
    const labelText = !hasSeed
      ? `Plant Seed in Garden Plot ${idx + 1}`
      : eff.stage >= 3
        ? `Harvest Blooming Flower in Plot ${idx + 1}`
        : `Tend Garden Plot ${idx + 1}`;
    const interactiveAttrs = showInteractive
      ? ` data-action="tap-garden-plot" data-plot-id="${coord.id}" role="button" tabindex="0" aria-label="${labelText}" style="cursor:pointer"`
      : ' pointer-events="none"';

    return `
      <g class="room-prop garden-nursery-plot" transform="translate(${coord.x}, ${coord.y})"${interactiveAttrs}>
        ${showInteractive ? '<rect x="-16" y="-28" width="32" height="42" fill="transparent"/>' : ''}
        <ellipse cx="0" cy="9" rx="15" ry="4.5" fill="${SHADOW}"/>
        <!-- Raised Cedar & Terracotta Planter Box -->
        <rect x="-13.5" y="-4" width="27" height="12" rx="3" fill="#DF8F65" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-15" y="-6.5" width="30" height="4" rx="1.8" fill="#E8B278" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="0" cy="-4.5" rx="11.5" ry="3.4" fill="${soilFill}" stroke="${INK}" stroke-width="1.2"/>
        ${
          hasSeed
            ? renderFlowerSvg(plot.seedId, eff.stage, 0, -4.5, { showHarvestSparkle: eff.stage >= 3 })
            : `<!-- Empty tilled soil wooden plant marker stake -->
               <g pointer-events="none">
                 <line x1="0" y1="-5" x2="0" y2="-11" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
                 <rect x="-5.5" y="-17" width="11" height="7" rx="1.8" fill="#FFF7E4" stroke="${INK}" stroke-width="1.3"/>
                 <path d="M-2 -13.5 L2 -13.5 M0 -15.5 L0 -11.5" stroke="#78B868" stroke-width="1.3" stroke-linecap="round"/>
               </g>`
        }
        ${
          needsWater
            ? `<!-- Dry-soil pastel sky droplet indicator -->
               <g transform="translate(11, -15)" pointer-events="none">
                 <circle cx="0" cy="0" r="5.6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
                 <path d="M0 -3.2 C1.8 -0.8 2.4 0.5 2.4 1.6 C2.4 2.9 1.3 3.8 0 3.8 C-1.3 3.8 -2.4 2.9 -2.4 1.6 C-2.4 0.5 -1.8 -0.8 0 -3.2 Z" fill="#6EC6FA" stroke="${INK}" stroke-width="0.9"/>
               </g>`
            : ''
        }
      </g>
    `;
  }).join('');

  return `
    <g class="garden-nursery-bed">
      <!-- Cedar Potting Border Edging matching ROOM_OBSTACLES.garden nursery rect (272..376, 348..412) -->
      <rect x="271" y="348" width="106" height="64" rx="10" fill="#E8D8BE" fill-opacity="0.62" stroke="#C98E56" stroke-width="2" pointer-events="none"/>
      ${plotsMarkup}
    </g>
  `;
}

export function renderGardenDioramaBody({
  state,
  lighting,
  uid = 'hcg',
  roomStyle,
  avatarStageMarkup = '',
  petStageMarkup = '',
  chalkAnchorsMarkup = '',
  spotGroup,
} = {}) {
  const mode = normLighting(lighting || state?.lighting || 'day');
  const style = roomStyle || state?.roomStyles?.garden || {};
  const skyId = style.skyId || 'sky_sakura';
  const wallId = style.wallId || 'wall_sage_botanical';
  const floorId = style.floorId || 'floor_mossy_cobble';

  const wrapSpot =
    typeof spotGroup === 'function'
      ? spotGroup
      : (id, inner, extraAttrs = '') =>
          `<g class="room-spot spot-${id}" data-action="tap-spot" data-spot-id="${id}"${extraAttrs ? ` ${extraAttrs}` : ''} style="cursor:pointer">${inner}</g>`;

  const tiers = {
    patio_pergola: getActiveTier(state, 'patio_pergola'),
    patio_swing: getActiveTier(state, 'patio_swing'),
    patio_pond: getActiveTier(state, 'patio_pond'),
    patio_picnic: getActiveTier(state, 'patio_picnic'),
  };

  const safeSky = SKY_VIEWS.some((s) => s.id === skyId) ? skyId : 'sky_sakura';
  const [sk0, sk1, sk2] = SKY_PALETTES[safeSky][mode];
  const wingInk = '#3B2820';

  const farHillFill = mode === 'dusk' ? '#585F9E' : mode === 'golden' ? '#E4A8C6' : '#B6CDF5';
  const midHillTop = mode === 'dusk' ? '#3E5E76' : mode === 'golden' ? '#9FD074' : '#8CD975';
  const midHillBot = mode === 'dusk' ? '#2B465E' : mode === 'golden' ? '#70B05B' : '#60BA5E';
  const treeDark = mode === 'dusk' ? '#2A4A52' : mode === 'golden' ? '#5EA656' : '#4EA952';
  const treeLit = mode === 'dusk' ? '#426B70' : mode === 'golden' ? '#92D472' : '#8CE076';
  const hedgeBase = mode === 'dusk' ? '#2F5B4F' : mode === 'golden' ? '#5DA858' : '#57B359';
  const hedgeCrown = mode === 'dusk' ? '#467D6B' : mode === 'golden' ? '#8BD070' : '#82D46E';
  const cloudFill = mode === 'golden' ? '#FFF1DF' : '#FFFFFF';
  const cloudUnder = mode === 'golden' ? '#FFC4A6' : '#D4EFFF';
  const cloudStroke = mode === 'golden' ? '#E4987E' : '#7BC4EC';

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrack && activeTrack !== 'track_none');
  const gardenGramophone = `
    <g class="room-jukebox-prop garden-gramophone" data-action="tap-jukebox" transform="translate(58, 358)" role="button" tabindex="0" aria-label="Garden Gramophone" style="cursor:pointer">
      <rect x="-24" y="-64" width="48" height="72" fill="transparent"/>
      <ellipse cx="0" cy="4" rx="22" ry="6.5" fill="${SHADOW}"/>
      <!-- Turned honey-oak garden pedestal -->
      <path d="M-16 3 L-12 -32 L12 -32 L16 3 Z" fill="#E3A566" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-15" y="-34" width="30" height="7" rx="2.5" fill="#F2BE80" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-18" y="-3" width="36" height="7" rx="3" fill="#CE8E52" stroke="${INK}" stroke-width="1.8"/>
      <!-- Spinning vinyl platter & sunny brass horn -->
      <ellipse cx="0" cy="-35" rx="14" ry="4.6" fill="#322B30" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="0" cy="-35" rx="5" ry="1.8" fill="${isPlayingMusic ? '#FF94B2' : '#FFE06B'}"/>
      <path d="M8 -35 C12 -46 8 -57 -4 -60 C-14 -63 -21 -54 -15 -45 C-9 -42 0 -44 6 -41" fill="#F5C758" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="-14" cy="-52" rx="5.5" ry="9.5" transform="rotate(-18 -14 -52)" fill="#FFE588" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="0" cy="-42" r="${isPlayingMusic ? 16 : 9}" fill="#FFE680" fill-opacity="${isPlayingMusic ? '0.28' : '0.1'}" style="pointer-events:none"/>
      ${
        isPlayingMusic
          ? `<g transform="translate(-8, -74)" pointer-events="none">
               <g class="hcr-music-a">
                 <path d="M0 9 L0 -2 L8 -4 L8 7" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                 <circle cx="-2" cy="9.5" r="2.2" fill="#FF92AE" stroke="${INK}" stroke-width="1.1"/>
                 <circle cx="6" cy="7.5" r="2.2" fill="#FFE46E" stroke="${INK}" stroke-width="1.1"/>
               </g>
             </g>
             <g transform="translate(8, -66)" pointer-events="none">
               <g class="hcr-music-b">
                 <path d="M0 8 L0 -1 Q5 0 6 3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
                 <circle cx="-1.8" cy="8.4" r="2" fill="#7AD966" stroke="${INK}" stroke-width="1.1"/>
               </g>
             </g>`
          : ''
      }
    </g>
  `;
  const showInteractiveOverlays = state?.ui?.activeDrawer !== 'decor';
  const giftParcelY = tiers.patio_picnic === 0 ? 344 : 328;
  const gardenGiftParcel = embedCounterGiftParcel(state?.counterGift, 130, giftParcelY, 0.42);
  const gSkyGradId = `${uid}-ovsky`;

  // Helper for vibrant pastel lavender wisteria & sakura-pink blossom racemes
  const wisteriaCluster = (wx, wy, len, swayCls, isSakura = false) => `
    <g transform="translate(${wx}, ${wy})">
      <g class="${swayCls}">
        <path d="M0 0 Q-2 ${(len * 0.5).toFixed(1)} 1 ${len}" fill="none" stroke="#53A854" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="-3" cy="${(len * 0.16).toFixed(1)}" rx="8.5" ry="6" fill="${isSakura ? '#FF9EBA' : '#B590F5'}" stroke="${wingInk}" stroke-width="1.1"/>
        <ellipse cx="4" cy="${(len * 0.24).toFixed(1)}" rx="7.5" ry="5.5" fill="${isSakura ? '#FFB8CD' : '#CAAAF9'}" stroke="${wingInk}" stroke-width="1.1"/>
        <ellipse cx="-2" cy="${(len * 0.44).toFixed(1)}" rx="7" ry="5.5" fill="${isSakura ? '#FFD0DF' : '#DAC2FC'}" stroke="${wingInk}" stroke-width="1.1"/>
        <ellipse cx="3" cy="${(len * 0.62).toFixed(1)}" rx="5.8" ry="4.8" fill="${isSakura ? '#FFE2EC' : '#E8D8FE'}" stroke="${wingInk}" stroke-width="1"/>
        <ellipse cx="-1" cy="${(len * 0.8).toFixed(1)}" rx="4.5" ry="3.8" fill="${isSakura ? '#FFF0F5' : '#F3EBFF'}" stroke="${wingInk}" stroke-width="0.9"/>
        <circle cx="1" cy="${len}" r="2.8" fill="#FFFFFF" stroke="${wingInk}" stroke-width="0.85"/>
      </g>
    </g>
  `;

  // Helper for cute puffy storybook hilltop trees on the mid spring-green hills
  const hilltopTree = (tx, ty, sc = 1) => `
    <g transform="translate(${tx}, ${ty}) scale(${sc})">
      <rect x="-2.2" y="2" width="4.4" height="12" rx="1.5" fill="#9E6E4E"/>
      <circle cx="-7" cy="0" r="8.5" fill="${treeDark}"/>
      <circle cx="7" cy="0" r="8.5" fill="${treeDark}"/>
      <circle cx="0" cy="-7" r="10.5" fill="${treeLit}"/>
      <circle cx="-5" cy="-3" r="6.5" fill="${treeLit}"/>
    </g>
  `;

  // GPU-composited Garden living atmosphere layer (drifting sakura/wisteria petals + dusk/golden fireflies)
  const gardenPetals = [
    [76, 86, '#FFADBF', 'ghibli-petal-1'],
    [164, 62, '#CDB5F7', 'ghibli-petal-2'],
    [258, 78, '#FFD4E0', 'ghibli-petal-3'],
    [336, 94, '#CDB5F7', 'ghibli-petal-1'],
    [118, 214, '#FFADBF', 'ghibli-petal-2'],
    [292, 198, '#E0CCFF', 'ghibli-petal-3'],
    [452, 118, '#FFD4E0', 'ghibli-petal-1'],
  ];
  const gardenFireflies =
    mode === 'dusk' || mode === 'golden'
      ? [
          [78, 178, 'ghibli-firefly-1'],
          [144, 152, 'ghibli-firefly-2'],
          [232, 146, 'ghibli-firefly-1'],
          [322, 174, 'ghibli-firefly-2'],
          [194, 272, 'ghibli-firefly-1'],
          [348, 248, 'ghibli-firefly-2'],
          [-48, 168, 'ghibli-firefly-1'],
        ]
      : [
          [146, 134, 'ghibli-mote-1'],
          [224, 118, 'ghibli-mote-2'],
          [284, 168, 'ghibli-mote-3'],
          [188, 258, 'ghibli-mote-1'],
        ];

  const gardenSpotTiersKey = `${tiers.patio_pergola},${tiers.patio_swing},${tiers.patio_pond},${tiers.patio_picnic}`;
  const gardenStaticShell = getCachedRoomShell(
    `garden|${uid}|${wallId}|${floorId}|${safeSky}|${mode}|${gardenSpotTiersKey}`,
    () => `
    <defs>
      <linearGradient id="${gSkyGradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sk0}"/>
        <stop offset="56%" stop-color="${sk1}"/>
        <stop offset="100%" stop-color="${sk2}"/>
      </linearGradient>
      <linearGradient id="${uid}-garden-midhill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${midHillTop}"/>
        <stop offset="100%" stop-color="${midHillBot}"/>
      </linearGradient>
      <linearGradient id="${uid}-garden-terra" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFB088"/>
        <stop offset="48%" stop-color="#F08A62"/>
        <stop offset="100%" stop-color="#CA6742"/>
      </linearGradient>
      <linearGradient id="${uid}-garden-copper" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFD0A6"/>
        <stop offset="48%" stop-color="#EC8858"/>
        <stop offset="100%" stop-color="#B85934"/>
      </linearGradient>
      <linearGradient id="${uid}-garden-lemon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF79E"/>
        <stop offset="52%" stop-color="#FFE048"/>
        <stop offset="100%" stop-color="#F0AC22"/>
      </linearGradient>
      <linearGradient id="${uid}-garden-canopy" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9BE87E"/>
        <stop offset="52%" stop-color="#65C262"/>
        <stop offset="100%" stop-color="#449D4A"/>
      </linearGradient>
      <linearGradient id="${uid}-garden-ao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3B2820" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#3B2820" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <!-- 1. Crystal-clear 3-Plane Atmospheric Perspective Garden Sky & Rolling Hills (ZERO raster smudges!) -->
    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="520" fill="url(#${gSkyGradId})"/>
    <!-- Full-bleed layered fluffy white Ghibli cumulus clouds with sky-blue undersides -->
    <g pointer-events="none">
      ${mode === 'dusk' ? renderSkyCelestials('dusk', -80, -24, 560, 148, 6) : ''}
      ${mode !== 'dusk' ? renderCloud(-120, 48, 1.35, cloudFill, cloudStroke, 'hcr-cloud-a', cloudUnder) : ''}
      ${mode !== 'dusk' ? renderCloud(64, 56, 1.12, cloudFill, cloudStroke, 'hcr-cloud-b', cloudUnder) : ''}
      ${mode !== 'dusk' ? renderCloud(212, 36, 1.28, cloudFill, cloudStroke, 'hcr-cloud-a', cloudUnder) : ''}
      ${mode !== 'dusk' ? renderCloud(342, 62, 1.06, cloudFill, cloudStroke, 'hcr-cloud-b', cloudUnder) : ''}
      ${mode !== 'dusk' ? renderCloud(510, 44, 1.38, cloudFill, cloudStroke, 'hcr-cloud-a', cloudUnder) : ''}
    </g>
    <!-- Full-bleed sky scene (eliminates hard vertical seams at x=0 and x=400 & shows sakura blossoms!) -->
    <g pointer-events="none">${renderSkyViewScene(safeSky, mode, { x: WORLD_BLEED.x, y: 0, w: WORLD_BLEED.w, h: 168 }, { transparentBg: true })}</g>

    <!-- Plane 1: Far soft pastel periwinkle-sky rolling hills (#B6CDF5) for airy atmospheric depth -->
    <path d="M${WORLD_BLEED.x} 138 Q-280 74 -120 112 Q24 62 174 108 Q298 66 446 112 Q620 68 840 124 L840 176 L${WORLD_BLEED.x} 176 Z" fill="${farHillFill}" pointer-events="none"/>

    <!-- Plane 2: Mid sunlit vibrant spring-green rolling hills (#8CD975 -> #60BA5E) with puffy storybook trees -->
    <g pointer-events="none">
      <path d="M${WORLD_BLEED.x} 152 Q-260 100 -94 134 Q68 92 214 128 Q352 96 508 136 Q676 96 840 144 L840 176 L${WORLD_BLEED.x} 176 Z" fill="url(#${uid}-garden-midhill)"/>
      <!-- Crisp sunlit hill ridge highlight -->
      <path d="M-260 114 Q-176 114 -94 134 M-18 114 Q68 92 146 112 M276 114 Q352 96 436 116" fill="none" stroke="#B6F09A" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>
      <!-- Cute puffy storybook hilltop trees -->
      ${hilltopTree(-164, 118, 0.92)}
      ${hilltopTree(-22, 114, 0.85)}
      ${hilltopTree(114, 108, 0.82)}
      ${hilltopTree(248, 118, 0.78)}
      ${hilltopTree(362, 110, 0.88)}
      ${hilltopTree(520, 122, 0.92)}
    </g>

    <!-- Plane 3: Foreground crisp vibrant emerald-mint garden hedge (#57B359 + #82D46E crowns) dotted with blossoms -->
    <g class="garden-hedge" pointer-events="none">
      <path d="M${WORLD_BLEED.x} 168 C-380 124 -300 132 -236 148 C-188 122 -118 118 -64 142 C-18 122 34 124 74 142 C106 130 144 132 178 148 C214 136 254 138 288 148 C322 128 378 122 434 142 C486 118 564 120 634 146 C704 124 786 128 840 150 L840 170 L${WORLD_BLEED.x} 170 Z" fill="${hedgeBase}" stroke="${wingInk}" stroke-width="1.6" stroke-opacity="0.45"/>
      <!-- Sunlit scalloped emerald leafy crowns -->
      <path d="M-320 154 C-270 134 -212 138 -164 152 C-122 132 -66 132 -24 148 C14 134 54 136 86 152 C116 142 152 144 184 156 C220 146 256 146 292 156 C332 136 388 134 436 150 C486 132 552 134 612 154 C676 136 764 138 840 156 L840 170 L-320 170 Z" fill="${hedgeCrown}"/>
      <path d="M-196 146 Q-154 134 -116 144 M-28 144 Q14 130 58 142 M116 148 Q154 138 188 148 M296 148 Q342 132 394 144 M488 144 Q536 132 586 144" fill="none" stroke="#B6F09A" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
      <!-- Cheerful sakura-pink (#FFADBF), butter-yellow (#FFE26B), and lavender (#CDB5F7) hedge blossoms -->
      ${[
        [-112, 146, '#FFADBF'], [-72, 152, '#FFE26B'], [-26, 142, '#CDB5F7'],
        [24, 148, '#FFADBF'], [56, 140, '#FFE26B'], [92, 150, '#CDB5F7'],
        [136, 151, '#FFADBF'], [172, 154, '#FFE26B'], [228, 152, '#CDB5F7'],
        [272, 150, '#FFADBF'], [318, 146, '#FFE26B'], [354, 141, '#FFADBF'],
        [394, 148, '#CDB5F7'], [446, 145, '#FFE26B'], [504, 148, '#FFADBF'],
      ]
        .map(
          ([bx, by, col]) => `
          <circle cx="${bx}" cy="${by}" r="3.8" fill="${col}" stroke="${wingInk}" stroke-width="0.95"/>
          <circle cx="${bx}" cy="${by}" r="1.2" fill="#FFFDF7"/>`
        )
        .join('')}
    </g>

    <!-- 3. Full-bleed crisp full-opacity cottage garden terrace wall & bright cream coping stone -->
    ${renderWallSurface(wallId, { x: WORLD_BLEED.x, y: 164, w: WORLD_BLEED.w, h: 74 })}
    <rect x="${WORLD_BLEED.x}" y="159" width="${WORLD_BLEED.w}" height="8.5" fill="#FFF8E8" stroke="${INK}" stroke-width="1.9"/>
    <line x1="${WORLD_BLEED.x}" y1="161.5" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="161.5" stroke="#FFFFFF" stroke-width="1.4" opacity="0.82"/>
    <rect x="${WORLD_BLEED.x}" y="167.5" width="${WORLD_BLEED.w}" height="10" fill="url(#${uid}-garden-ao)" style="pointer-events:none"/>
    <line x1="${WORLD_BLEED.x}" y1="238" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="238" stroke="${INK}" stroke-width="2"/>

    <!-- 4. Full-bleed crystal-clear sunlit flagstone terrace resting on vibrant clover-mint lawn -->
    ${renderOverscanFloorSurface(floorId)}
    <rect x="${WORLD_BLEED.x}" y="238" width="${WORLD_BLEED.w}" height="18" fill="url(#${uid}-garden-ao)" style="pointer-events:none"/>

    <!-- 4b. Studio Ghibli Illustrated Garden Side Wings (Wisteria, Sakura, Citrus Tree, Copper Can, Rose Trellis) -->
    <g class="garden-side-wings" pointer-events="none">
      <!-- Cascading Overhead Lavender Wisteria & Sakura-Pink Pergola Blossoms (Left & Right) -->
      <path d="M-156 -4 C-112 18 -56 14 -8 28 M404 24 C456 12 510 18 552 -2" fill="none" stroke="#7A5640" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M-148 4 C-102 22 -52 18 -14 30 M410 26 C460 16 508 22 546 4" fill="none" stroke="#57B359" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Vivid emerald foliage sprays -->
      ${[
        [-132, 12], [-96, 18], [-58, 16], [-22, 24], [422, 22], [462, 16], [502, 18], [534, 10],
      ]
        .map(
          ([lx, ly], idx) => `
          <ellipse cx="${lx}" cy="${ly}" rx="10" ry="4.6" transform="rotate(${idx % 2 === 0 ? -18 : 18} ${lx} ${ly})" fill="${idx % 2 === 0 ? '#65C262' : '#8FDB7B'}" stroke="${wingInk}" stroke-width="1.1"/>`
        )
        .join('')}
      ${wisteriaCluster(-132, 16, 62, 'hcr-mote-a', false)}
      ${wisteriaCluster(-92, 22, 74, 'hcr-mote-b', true)}
      ${wisteriaCluster(-48, 20, 58, 'hcr-mote-a', false)}
      ${wisteriaCluster(-16, 28, 46, 'hcr-mote-b', true)}
      ${wisteriaCluster(424, 24, 54, 'hcr-mote-b', true)}
      ${wisteriaCluster(464, 18, 72, 'hcr-mote-a', false)}
      ${wisteriaCluster(506, 20, 64, 'hcr-mote-b', true)}
      ${wisteriaCluster(538, 12, 50, 'hcr-mote-a', false)}

      <!-- LEFT WING: Lush Layered Citrus Lemon Tree in Ribbed Terracotta Pot -->
      <g class="ghibli-citrus-tree" transform="translate(-38, 284)">
        <ellipse cx="0" cy="4" rx="34" ry="8" fill="${SHADOW}"/>
        <!-- Ribbed terracotta saucer & flared pot -->
        <ellipse cx="0" cy="1" rx="26" ry="6" fill="#B25D3D" stroke="${wingInk}" stroke-width="1.8"/>
        <path d="M-24 -44 L-18 0 C-17 3 17 3 18 0 L24 -44 Z" fill="url(#${uid}-garden-terra)" stroke="${wingInk}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-22 -30 Q0 -25 22 -30 M-20 -16 Q0 -11 20 -16" fill="none" stroke="#8C4227" stroke-width="1.4" opacity="0.58"/>
        <path d="M-16 -38 L-12 -8" stroke="#F8C4A4" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
        <rect x="-28" y="-50" width="56" height="9" rx="4.5" fill="url(#${uid}-garden-terra)" stroke="${wingInk}" stroke-width="2"/>
        <!-- Gnarled woody trunk & forks -->
        <path d="M0 -48 C-2 -68 -4 -82 -10 -96 M0 -68 C8 -78 14 -88 18 -96 M-2 -74 L2 -106" fill="none" stroke="#6E4731" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M0 -48 C-2 -68 -4 -82 -10 -96 M0 -68 C8 -78 14 -88 18 -96" fill="none" stroke="${wingInk}" stroke-width="1.9" stroke-linecap="round"/>
        <!-- Deep underside foliage silhouette -->
        <circle cx="-18" cy="-102" r="24" fill="#4E7E43" stroke="${wingInk}" stroke-width="1.8"/>
        <circle cx="18" cy="-100" r="23" fill="#4E7E43" stroke="${wingInk}" stroke-width="1.8"/>
        <!-- Mid lush emerald crown & sunlit top puffs -->
        <circle cx="-16" cy="-112" r="24" fill="url(#${uid}-garden-canopy)" stroke="${wingInk}" stroke-width="1.8"/>
        <circle cx="16" cy="-110" r="23" fill="url(#${uid}-garden-canopy)" stroke="${wingInk}" stroke-width="1.8"/>
        <circle cx="0" cy="-126" r="26" fill="url(#${uid}-garden-canopy)" stroke="${wingInk}" stroke-width="1.8"/>
        <!-- Glossy leaf highlight accents -->
        <path d="M-12 -140 Q0 -146 12 -139 M-26 -118 Q-18 -126 -10 -120 M12 -118 Q22 -124 28 -114" fill="none" stroke="#CBE99A" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
        <!-- Shaded golden lemons with calyxes & tiny white citrus blossoms -->
        ${[
          [-18, -108, -18],
          [16, -104, 16],
          [-2, -122, -8],
          [8, -134, 22],
          [-24, -124, -24],
        ]
          .map(
            ([lx, ly, rot]) => `
            <g transform="translate(${lx}, ${ly}) rotate(${rot})">
              <ellipse cx="0" cy="0" rx="5.2" ry="6.8" fill="url(#${uid}-garden-lemon)" stroke="${wingInk}" stroke-width="1.4"/>
              <path d="M-2 -3 A3.5 4.5 0 0 1 1 -4.5" fill="none" stroke="${CREAM_HI}" stroke-width="1.3" stroke-linecap="round" opacity="0.78"/>
              <ellipse cx="0" cy="-7" rx="3" ry="1.6" fill="#5D9249" stroke="${wingInk}" stroke-width="0.9"/>
            </g>`
          )
          .join('')}
        <circle cx="4" cy="-108" r="3" fill="${CREAM_HI}" stroke="${wingInk}" stroke-width="0.9"/>
        <circle cx="4" cy="-108" r="1.1" fill="#F2BE49"/>
        <circle cx="-11" cy="-134" r="2.8" fill="${CREAM_HI}" stroke="${wingInk}" stroke-width="0.9"/>
        <circle cx="-11" cy="-134" r="1" fill="#F2BE49"/>
      </g>

      <!-- LEFT WING FOREGROUND: Vintage Copper Watering Can & Small Terracotta Herb Pots -->
      <g class="ghibli-copper-can-and-herbs" transform="translate(-100, 286)">
        <ellipse cx="0" cy="4" rx="28" ry="6.5" fill="${SHADOW}"/>
        <!-- Small rosemary herb pot tucked behind -->
        <g transform="translate(-26, -4)">
          <path d="M-11 -16 L-8 0 L8 0 L11 -16 Z" fill="url(#${uid}-garden-terra)" stroke="${wingInk}" stroke-width="1.6" stroke-linejoin="round"/>
          <rect x="-12.5" y="-19" width="25" height="4.5" rx="2" fill="#E3926D" stroke="${wingInk}" stroke-width="1.5"/>
          <path d="M-4 -19 C-8 -28 -10 -34 -8 -40 M0 -19 C0 -30 2 -38 1 -44 M5 -19 C9 -27 12 -32 10 -38" fill="none" stroke="#5E9150" stroke-width="2" stroke-linecap="round"/>
          <circle cx="-8" cy="-34" r="2.4" fill="#9BC97C"/>
          <circle cx="1" cy="-39" r="2.5" fill="#A9D48A"/>
          <circle cx="10" cy="-33" r="2.3" fill="#89BA6A"/>
        </g>
        <!-- Tiny blooming thyme pot -->
        <g transform="translate(26, 2)">
          <path d="M-9 -13 L-7 0 L7 0 L9 -13 Z" fill="url(#${uid}-garden-terra)" stroke="${wingInk}" stroke-width="1.5" stroke-linejoin="round"/>
          <rect x="-10.5" y="-16" width="21" height="4" rx="1.8" fill="#E3926D" stroke="${wingInk}" stroke-width="1.4"/>
          <circle cx="-4" cy="-18" r="5" fill="#7AB05E" stroke="${wingInk}" stroke-width="1.2"/>
          <circle cx="4" cy="-19" r="5.5" fill="#90C372" stroke="${wingInk}" stroke-width="1.2"/>
          <circle cx="-1" cy="-23" r="2.2" fill="#D2A8F0" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="5" cy="-22" r="2" fill="#F8C2CE" stroke="${wingInk}" stroke-width="0.9"/>
        </g>
        <!-- Vintage hammered copper watering can -->
        <g transform="translate(0, 0)">
          <!-- Long angled spout & flared perforated brass rose sprinkler -->
          <path d="M12 -10 L32 -28 L35 -24 L14 -3 Z" fill="url(#${uid}-garden-copper)" stroke="${wingInk}" stroke-width="1.7" stroke-linejoin="round"/>
          <ellipse cx="35" cy="-27" rx="4.5" ry="6.8" transform="rotate(-42 35 -27)" fill="#EFC26E" stroke="${wingInk}" stroke-width="1.5"/>
          <!-- Curved rear & top carrying handles -->
          <path d="M-14 -24 C-26 -24 -26 -4 -14 -4" fill="none" stroke="#B66039" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M-14 -24 C-26 -24 -26 -4 -14 -4" fill="none" stroke="${wingInk}" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-12 -28 C-10 -41 8 -41 11 -28" fill="none" stroke="#B66039" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M-12 -28 C-10 -41 8 -41 11 -28" fill="none" stroke="${wingInk}" stroke-width="1.6" stroke-linecap="round"/>
          <!-- Tapered copper body -->
          <path d="M-14 -28 L14 -28 L17 0 C17 3 -17 3 -17 0 Z" fill="url(#${uid}-garden-copper)" stroke="${wingInk}" stroke-width="1.9" stroke-linejoin="round"/>
          <ellipse cx="0" cy="-28" rx="14" ry="4" fill="#9A4E2E" stroke="${wingInk}" stroke-width="1.6"/>
          <path d="M-14 -28 C-4 -24 4 -24 14 -28" fill="none" stroke="#F8C8A2" stroke-width="1.5"/>
          <path d="M-9 -22 L-11 -6" stroke="#FCE0C4" stroke-width="2.2" stroke-linecap="round" opacity="0.62"/>
        </g>
      </g>

      <!-- RIGHT WING: Arched Climbing Pink Garden Rose Trellis & Sunlit Butterflies -->
      <g class="ghibli-rose-trellis">
        <ellipse cx="466" cy="272" rx="48" ry="8" fill="${SHADOW}"/>
        <!-- Arched cottage-cream weathered wooden trellis frame -->
        <path d="M424 270 L424 136 C424 104 508 104 508 136 L508 270" fill="none" stroke="#EFE1C9" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M424 270 L424 136 C424 104 508 104 508 136 L508 270" fill="none" stroke="${wingInk}" stroke-width="2.1" stroke-linecap="round"/>
        <!-- Diagonal diamond lattice slats -->
        <g stroke="#E6D2B2" stroke-width="3.4" stroke-linecap="round">
          <line x1="426" y1="154" x2="506" y2="154"/>
          <line x1="426" y1="194" x2="506" y2="194"/>
          <line x1="426" y1="234" x2="506" y2="234"/>
          <line x1="426" y1="156" x2="496" y2="226"/>
          <line x1="448" y1="126" x2="506" y2="184"/>
          <line x1="506" y1="156" x2="436" y2="226"/>
          <line x1="484" y1="126" x2="426" y2="184"/>
        </g>
        <g stroke="${wingInk}" stroke-width="1.1" stroke-opacity="0.55" stroke-linecap="round">
          <line x1="426" y1="154" x2="506" y2="154"/>
          <line x1="426" y1="194" x2="506" y2="194"/>
          <line x1="426" y1="234" x2="506" y2="234"/>
        </g>
        <!-- Wooden trellis planter box at foot -->
        <rect x="416" y="250" width="100" height="22" rx="4.5" fill="#C98D57" stroke="${wingInk}" stroke-width="2"/>
        <line x1="420" y1="261" x2="512" y2="261" stroke="${GRAIN}" stroke-width="1.3"/>
        <!-- Climbing thorny rose canes & layered toothed leaves -->
        <path d="M442 250 C432 214 452 178 440 144 C434 126 456 112 478 118 M488 250 C498 210 474 184 494 148" fill="none" stroke="#4D7E42" stroke-width="3.2" stroke-linecap="round"/>
        ${[
          [432, 224, -28], [452, 206, 22], [434, 174, -20], [454, 146, 24],
          [474, 124, -14], [496, 152, 26], [482, 186, -24], [498, 214, 18], [468, 232, -16],
        ]
          .map(
            ([lx, ly, rot], i) => `
            <ellipse cx="${lx}" cy="${ly}" rx="10" ry="6" transform="rotate(${rot} ${lx} ${ly})" fill="${i % 2 === 0 ? '#6DA256' : '#8CC16E'}" stroke="${wingInk}" stroke-width="1.4"/>`
          )
          .join('')}
        <!-- Spiral-layered blush & coral garden roses -->
        ${[
          [438, 162, 8, '#F48C9D', '#FFD6DF'],
          [464, 134, 8.5, '#F69EAC', '#FFE2E8'],
          [492, 166, 8, '#EA7B8F', '#FFC8D4'],
          [452, 198, 7.5, '#F8B0BC', '#FFE8EE'],
          [486, 208, 8.2, '#F48C9D', '#FFD6DF'],
          [436, 224, 6.8, '#F69EAC', '#FFE2E8'],
          [476, 234, 6.5, '#EA7B8F', '#FFC8D4'],
        ]
          .map(
            ([rx, ry, r, outer, inner]) => `
            <g transform="translate(${rx}, ${ry})">
              <circle cx="0" cy="0" r="${r}" fill="${outer}" stroke="${wingInk}" stroke-width="1.5"/>
              <path d="M${(-r * 0.52).toFixed(1)} 0 A${(r * 0.52).toFixed(1)} ${(r * 0.52).toFixed(1)} 0 1 1 ${(r * 0.45).toFixed(1)} ${(r * 0.25).toFixed(1)}" fill="${inner}" stroke="${wingInk}" stroke-width="1.1" stroke-linecap="round"/>
              <circle cx="0" cy="0" r="${(r * 0.24).toFixed(1)}" fill="#F06D82"/>
            </g>`
          )
          .join('')}
      </g>

      <!-- Fluttering sunlit watercolor butterflies -->
      <g transform="translate(-78, 126)">
        <g class="hcr-mote-a">
          <ellipse cx="-4" cy="-1" rx="4.5" ry="3.2" transform="rotate(-18 -4 -1)" fill="#FFE68C" stroke="${wingInk}" stroke-width="1"/>
          <ellipse cx="4" cy="-1" rx="4.5" ry="3.2" transform="rotate(18 4 -1)" fill="#FFE68C" stroke="${wingInk}" stroke-width="1"/>
          <line x1="0" y1="-3" x2="0" y2="3" stroke="${wingInk}" stroke-width="1.2" stroke-linecap="round"/>
        </g>
      </g>
      <g transform="translate(454, 102)">
        <g class="hcr-mote-b">
          <ellipse cx="-4" cy="-1" rx="4.4" ry="3" transform="rotate(-18 -4 -1)" fill="#F9C1CE" stroke="${wingInk}" stroke-width="1"/>
          <ellipse cx="4" cy="-1" rx="4.4" ry="3" transform="rotate(18 4 -1)" fill="#F9C1CE" stroke="${wingInk}" stroke-width="1"/>
          <line x1="0" y1="-3" x2="0" y2="3" stroke="${wingInk}" stroke-width="1.2" stroke-linecap="round"/>
        </g>
      </g>
    </g>
  `
  );

  return `
    ${gardenStaticShell}

    <!-- 5. Back & mid-plane garden spots -->
    ${wrapSpot('patio_pergola', renderGardenSpotArt('patio_pergola', tiers.patio_pergola, mode, uid))}
    ${wrapSpot('patio_swing', renderGardenSpotArt('patio_swing', tiers.patio_swing, mode, uid))}
    ${wrapSpot('patio_pond', renderGardenSpotArt('patio_pond', tiers.patio_pond, mode, uid))}
    ${renderQuestionJarProp(state, 222, 152, { shelf: false, scale: 0.88 })}
    ${renderWallCalendarProp(state, 218, 202, { scale: 0.80 })}

    <!-- 5a. Interactive Garden back-plane props & furniture mini-games (active outside Decor mode) -->
    ${showInteractiveOverlays ? `
      <g class="room-interactive-zones">
        <rect x="74" y="18" width="256" height="84" rx="18" fill="transparent" data-action="room-prop" data-prop-id="garden_pergola" role="button" tabindex="0" aria-label="Shake Pergola Petals" style="cursor:pointer"/>
        <ellipse cx="318" cy="288" rx="64" ry="30" fill="transparent" data-action="furniture-game" data-game-id="lanternFish" data-prop-id="garden_pond" role="button" tabindex="0" aria-label="Fish in Koi Pond: Lantern Pond Fishing" style="cursor:pointer"/>
        <rect x="58" y="186" width="114" height="68" rx="18" fill="transparent" data-action="sit-seat" data-seat-id="seat_garden_swing" role="button" tabindex="0" aria-label="Sit on Garden Swing" style="cursor:pointer"/>
        <g transform="translate(338, 260)" pointer-events="none">
          <circle cx="0" cy="0" r="8" fill="#A8E6F0" stroke="${INK}" stroke-width="1.5"/>
          <path d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z" fill="#FFFDF7"/>
        </g>
        <!-- Honeycomb Peg Drop Wall Board (garden_peg -> pegDrop) -->
        <g class="room-game-prop garden-peg-prop" transform="translate(286, 198)" data-action="furniture-game" data-game-id="pegDrop" data-prop-id="garden_peg" role="button" tabindex="0" aria-label="Honeycomb Peg Board: Play Honeycomb Peg Drop" style="cursor:pointer">
          <rect x="-22" y="-24" width="44" height="48" fill="transparent"/>
          <rect x="-15" y="-17" width="32" height="36" rx="7" fill="${SHADOW}" transform="translate(1.5, 2)"/>
          <path d="M-16 18 L-16 -7 C-16 -17 16 -17 16 -7 L16 18 Z" fill="#DFAA74" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M-12 14 L-12 -6 C-12 -13 12 -13 12 -6 L12 14 Z" fill="#FFF6DC" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
          <circle cx="-5" cy="-4" r="2.1" fill="#F4C24D" stroke="${INK}" stroke-width="1"/>
          <circle cx="5" cy="-4" r="2.1" fill="#F4C24D" stroke="${INK}" stroke-width="1"/>
          <circle cx="0" cy="2" r="2.2" fill="#FFE06B" stroke="${INK}" stroke-width="1"/>
          <circle cx="-6" cy="7" r="2" fill="#F4C24D" stroke="${INK}" stroke-width="1"/>
          <circle cx="6" cy="7" r="2" fill="#F4C24D" stroke="${INK}" stroke-width="1"/>
          <rect x="-11" y="10.5" width="6.5" height="4.5" rx="1.2" fill="#FF9AB4" stroke="${INK}" stroke-width="1"/>
          <rect x="-3.2" y="10.5" width="6.4" height="4.5" rx="1.2" fill="#FFE27A" stroke="${INK}" stroke-width="1"/>
          <rect x="4.5" y="10.5" width="6.5" height="4.5" rx="1.2" fill="#9CE0A6" stroke="${INK}" stroke-width="1"/>
          <g transform="translate(14, -14)" pointer-events="none">
            <circle cx="0" cy="0" r="6.8" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
            <path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="#FFFDF7"/>
          </g>
        </g>
      </g>
    ` : ''}

    ${petStageShell}

    <!-- 6. Flat floor decals, stepping stones & hotspots strictly BEFORE #room-depth-stage -->
    <g id="room-furniture-stage" class="room-furniture-stage">
      <!--Stepping-stone garden path & glowing lantern accents-->
      <g class="garden-cozy-details" pointer-events="none">
        <ellipse cx="204" cy="300" rx="11" ry="5" fill="#E8DFD2" stroke="${INK}" stroke-width="1.3"/>
        <ellipse cx="222" cy="316" rx="12" ry="5.5" fill="#EFE7DC" stroke="${INK}" stroke-width="1.3"/>
        <ellipse cx="238" cy="336" rx="11" ry="5" fill="#E8DFD2" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="170" cy="288" r="3.5" fill="#FFE69A" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="242" cy="296" r="2.8" fill="#FFB8D0" stroke="${INK}" stroke-width="1.1"/>
      </g>
      ${tiers.patio_picnic === 0 ? wrapSpot('patio_picnic', renderGardenSpotArt('patio_picnic', 0, mode, uid)) : ''}
      ${showInteractiveOverlays ? `
        ${tiers.patio_picnic === 0 ? `<ellipse cx="158" cy="368" rx="82" ry="34" fill="transparent" data-action="sit-seat" data-seat-id="seat_garden_picnic" role="button" tabindex="0" aria-label="Sit on Picnic Spot" style="cursor:pointer"/>
        <g data-action="furniture-game" data-game-id="bentoPack" data-prop-id="garden_bento" role="button" tabindex="0" aria-label="Picnic Basket: Pack Bento" style="cursor:pointer">
          <circle cx="114" cy="362" r="20" fill="transparent"/>
          <circle cx="102" cy="348" r="7.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.5" pointer-events="none"/>
          <path d="M102 344.5 L103 347 L105.5 348 L103 349 L102 351.5 L101 349 L98.5 348 L101 347 Z" fill="#FFFDF7" pointer-events="none"/>
        </g>` : ''}
        <!--Cottage Love Mailbox (opens Daily Question Jar)-->
        <g class="room-prop garden-mailbox-prop" transform="translate(26, 260)" data-action="open-question-jar" role="button" tabindex="0" aria-label="Love Mailbox: Open Question Jar" style="cursor:pointer">
          <rect x="-3" y="0" width="6" height="18" rx="2" fill="#9A6842" stroke="${INK}" stroke-width="1.5"/>
          <rect x="-11" y="-12" width="22" height="14" rx="5" fill="#F6B8C8" stroke="${INK}" stroke-width="1.7"/>
          <rect x="8" y="-16" width="3" height="9" rx="1" fill="#E87A88"/>
        </g>
        <!--Solar Fairy Lantern (toggles room dim)-->
        <g class="room-prop garden-lanterns-prop" transform="translate(248, 336)" data-action="toggle-room-dim" role="button" tabindex="0" aria-label="Fairy Lantern: Toggle Evening Dim" style="cursor:pointer">
          <circle cx="0" cy="-6" r="10" fill="#FFE488" fill-opacity="0.28"/>
          <rect x="-5" y="-11" width="10" height="11" rx="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1.4"/>
        </g>
        <g transform="translate(46, 302)" data-action="furniture-game" data-game-id="durian" data-prop-id="garden_fruit" role="button" tabindex="0" aria-label="Garden Fruit Crate: Play Durian Drop" style="cursor:pointer">
          <rect x="-18" y="-12" width="36" height="24" rx="5" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="-6" cy="-12" r="6" fill="#E87A88" stroke="${INK}" stroke-width="1.4"/>
          <circle cx="7" cy="-13" r="6.5" fill="#BCC855" stroke="${INK}" stroke-width="1.4"/>
        </g>
        <!-- Acorn Slingshot Stump (garden_sling -> acornSling) -->
        <g class="room-game-prop garden-sling-prop" transform="translate(48, 396)" data-action="furniture-game" data-game-id="acornSling" data-prop-id="garden_sling" role="button" tabindex="0" aria-label="Acorn Slingshot Stump: Play Picnic Acorn Slingshot" style="cursor:pointer">
          <rect x="-24" y="-26" width="48" height="44" fill="transparent"/>
          <ellipse cx="0" cy="11" rx="22" ry="6.5" fill="${SHADOW}"/>
          <path d="M-16 10 L-13 -4 L13 -4 L16 10 C10 13 -10 13 -16 10 Z" fill="#C48854" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
          <ellipse cx="0" cy="-4" rx="13.5" ry="5" fill="#F2D2A2" stroke="${INK}" stroke-width="1.8"/>
          <ellipse cx="0" cy="-4" rx="7.5" ry="2.6" fill="none" stroke="#C8935E" stroke-width="1.1"/>
          <path d="M-2 -4 L-2 -14 L-9 -24 M-2 -14 L6 -24" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M-2 -4 L-2 -14 L-9 -24 M-2 -14 L6 -24" fill="none" stroke="#DF9D62" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M-9 -23 Q-1 -19 6 -23" fill="none" stroke="#F07D8F" stroke-width="2" stroke-linecap="round"/>
          <circle cx="10" cy="8" r="4.2" fill="#D59256" stroke="${INK}" stroke-width="1.4"/>
          <path d="M6.5 6.5 Q10 3.5 13.5 6.5 Z" fill="#8C593B" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="16" cy="10" r="3.6" fill="#E3A566" stroke="${INK}" stroke-width="1.3"/>
          <g transform="translate(15, -18)" pointer-events="none">
            <circle cx="0" cy="0" r="7" fill="#F8B4BA" stroke="${INK}" stroke-width="1.4"/>
            <path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="#FFFDF7"/>
          </g>
        </g>
      ` : ''}
      <!-- Lower foreground garden stepping stones, watering can & flower basket -->
      <g class="garden-lower-fg" transform="translate(0, 12)">
        <ellipse cx="144" cy="444" rx="44" ry="13" fill="#EFE9DB" stroke="${INK}" stroke-width="1.8" pointer-events="none"/>
        <ellipse cx="256" cy="448" rx="48" ry="14" fill="#EFE9DB" stroke="${INK}" stroke-width="1.8" pointer-events="none"/>
        <g data-action="room-prop" data-prop-id="garden_watering_can" role="button" tabindex="0" aria-label="Brass Watering Can" style="cursor:pointer">
          <rect x="34" y="426" width="32" height="22" rx="6" fill="#89C4B8" stroke="${INK}" stroke-width="1.8"/>
          <path d="M66 432 L82 422" stroke="#89C4B8" stroke-width="4" stroke-linecap="round"/>
        </g>
        <rect x="316" y="426" width="44" height="24" rx="8" fill="#D9A16C" stroke="${INK}" stroke-width="1.8" pointer-events="none"/>
        <circle cx="328" cy="422" r="7" fill="#F8A8B8" stroke="${INK}" stroke-width="1.3" pointer-events="none"/>
        <circle cx="342" cy="419" r="8" fill="#FFE680" stroke="${INK}" stroke-width="1.3" pointer-events="none"/>
      </g>
      ${gardenGiftParcel}
    </g>

    <!-- 6a. Chalk anchors (Decor mode only, above furniture and below avatars) -->
    ${chalkAnchorsMarkup}

    <!-- 7. Y-SORTED DEPTH STAGE: Avatars smoothly pass behind & in front of garden props! -->
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 318,
        markup: `<g class="depth-furniture-prop room-game-prop garden-birdbath-prop" data-depth-y="318" transform="translate(222, 304)" ${showInteractiveOverlays ? 'data-action="furniture-game" data-game-id="creekHop" data-prop-id="garden_birdbath" role="button" tabindex="0" aria-label="Stone Birdbath: Play Creek Hop" style="cursor:pointer"' : 'pointer-events="none"'}>
          <ellipse cx="0" cy="14" rx="14" ry="4" fill="${SHADOW}"/>
          <rect x="-3.5" y="0" width="7" height="14" rx="2" fill="#DED7C8" stroke="${INK}" stroke-width="1.5"/>
          <ellipse cx="0" cy="-1" rx="14" ry="5.5" fill="#ECE6D8" stroke="${INK}" stroke-width="1.6"/>
          <ellipse cx="0" cy="-1" rx="10" ry="3" fill="#9CE0F2"/>
          <circle cx="-4" cy="-6" r="3.4" fill="#82C4F2" stroke="${INK}" stroke-width="1.2"/>
        </g>`,
      },
      {
        depthY: 364,
        markup: `<g class="depth-furniture-prop" data-depth-y="364">${gardenGramophone}</g>`,
      },
      ...(tiers.patio_picnic >= 1
        ? [
            {
              depthY: 382,
              markup: `<g class="depth-furniture-prop" data-depth-y="382">
                ${wrapSpot('patio_picnic', renderGardenSpotArt('patio_picnic', tiers.patio_picnic, mode, uid))}
                ${showInteractiveOverlays ? `<ellipse cx="158" cy="368" rx="82" ry="34" fill="transparent" data-action="sit-seat" data-seat-id="seat_garden_picnic" role="button" tabindex="0" aria-label="Sit on Picnic Spot" style="cursor:pointer"/>
                <g data-action="furniture-game" data-game-id="bentoPack" data-prop-id="garden_bento" role="button" tabindex="0" aria-label="Picnic Basket: Pack Bento" style="cursor:pointer">
                  <circle cx="114" cy="362" r="20" fill="transparent"/>
                  <circle cx="102" cy="348" r="7.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.5" pointer-events="none"/>
                  <path d="M102 344.5 L103 347 L105.5 348 L103 349 L102 351.5 L101 349 L98.5 348 L101 347 Z" fill="#FFFDF7" pointer-events="none"/>
                </g>` : ''}
                ${renderLivingBouquetSvg(state?.house?.garden?.bouquets?.garden, 196, 354, { roomId: 'garden', interactive: showInteractiveOverlays })}
                ${showInteractiveOverlays ? `<g class="room-game-prop garden-chess-prop" transform="translate(158, 350)" data-action="furniture-game" data-game-id="cozyChess" data-prop-id="garden_chess" role="button" tabindex="0" aria-label="Garden Chess Set: Play Pastry Chess" style="cursor:pointer">
                  <rect x="-9" y="-4" width="18" height="7" rx="1.2" fill="#FFF8EC" stroke="${INK}" stroke-width="1.1"/>
                  <rect x="-9" y="-4" width="4.5" height="3.5" fill="#8C5B3E"/><rect x="0" y="-4" width="4.5" height="3.5" fill="#8C5B3E"/>
                  <rect x="-4.5" y="-0.5" width="4.5" height="3.5" fill="#8C5B3E"/><rect x="4.5" y="-0.5" width="4.5" height="3.5" fill="#8C5B3E"/>
                </g>` : ''}
              </g>`,
            },
          ]
        : []),
      {
        depthY: 394,
        markup: `<g class="depth-furniture-prop" data-depth-y="394">${renderGardenNurseryPlots(state, showInteractiveOverlays)}</g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- 8. GPU-composited Studio Ghibli Garden living atmosphere layer -->
    <g class="room-atmosphere-fx garden-atmosphere-fx" pointer-events="none">
      ${gardenPetals
        .map(
          ([px, py, col, cls]) => `
          <g transform="translate(${px}, ${py})">
            <g class="${cls}">
              <ellipse cx="0" cy="0" rx="4.2" ry="2.4" fill="${col}" stroke="${wingInk}" stroke-width="0.7" stroke-opacity="0.45"/>
            </g>
          </g>`
        )
        .join('')}
      ${gardenFireflies
        .map(
          ([fx, fy, cls]) => `
          <g transform="translate(${fx}, ${fy})">
            <g class="${cls}">
              <circle cx="0" cy="0" r="${mode === 'day' ? '4.4' : '6.5'}" fill="#FFE488" fill-opacity="${mode === 'day' ? '0.24' : '0.36'}"/>
              <circle cx="0" cy="0" r="${mode === 'day' ? '1.7' : '2.2'}" fill="#FFF9C4"/>
            </g>
          </g>`
        )
        .join('')}
    </g>
  `;
}

// ============================================================================
// 5. STARLIGHT ATTIC LOFT SPOTS & DIORAMA BODY (loft)
// ============================================================================

const LOFT_SHELF_SLOTS = [
  // Row 1 (top crate/bookcase shelf)
  { x: 26, y: 140 },
  { x: 48, y: 140 },
  { x: 70, y: 140 },
  { x: 92, y: 140 },
  // Row 2 (middle shelf)
  { x: 26, y: 172 },
  { x: 48, y: 172 },
  { x: 70, y: 172 },
  { x: 92, y: 172 },
  // Row 3 (lower display shelf)
  { x: 26, y: 204 },
  { x: 48, y: 204 },
  { x: 70, y: 204 },
  { x: 92, y: 204 },
];

const LOFT_SHELF_SLOTS_ARCHED = [
  // Row 1 (illuminated top shelf)
  { x: 26, y: 139 },
  { x: 48, y: 139 },
  { x: 70, y: 139 },
  { x: 92, y: 139 },
  // Row 2 (middle display shelf)
  { x: 26, y: 167 },
  { x: 48, y: 167 },
  { x: 70, y: 167 },
  { x: 92, y: 167 },
  // Row 3 (bottom display shelf)
  { x: 26, y: 195 },
  { x: 48, y: 195 },
  { x: 70, y: 195 },
  { x: 92, y: 195 },
];

const VALID_CLAW_PLUSHIE_IDS = new Set(CLAW_PLUSHIES.map((p) => p.id));

function renderLoftShelfPlushies(state, tier = 0) {
  const rawList = Array.isArray(state?.ownedPlushies) ? state.ownedPlushies : [];
  const won = [];
  const seen = new Set();
  for (const id of rawList) {
    if (!seen.has(id) && (VALID_CLAW_PLUSHIE_IDS.has(id) || CLAW_PLUSHIES.some((p) => p.id === id))) {
      seen.add(id);
      won.push(id);
      if (won.length >= 12) break;
    }
  }
  const slots = tier >= 2 ? LOFT_SHELF_SLOTS_ARCHED : LOFT_SHELF_SLOTS;

  return slots.map((slot, idx) => {
    const plushId = won[idx];
    if (plushId) {
      return `
        <g class="loft-shelf-plushie" data-plushie-id="${plushId}" transform="translate(${slot.x}, ${slot.y}) scale(0.30)">
          ${renderPlushieShelfItemSVG(plushId, { size: 64 })}
        </g>
      `;
    }
    // Cozy miniature books / yarn / star trinket placeholders on select unoccupied cubby slots
    if (idx % 3 === 0) {
      return `
        <g transform="translate(${slot.x + 2}, ${slot.y + 6})">
          <rect x="0" y="0" width="4.5" height="12" rx="1" fill="#E69A86" stroke="${INK}" stroke-width="1.2"/>
          <rect x="4.5" y="1.5" width="4.5" height="10.5" rx="1" fill="#9BC383" stroke="${INK}" stroke-width="1.2"/>
          <rect x="9" y="0.8" width="4.5" height="11.2" rx="1" fill="#9BB9D6" stroke="${INK}" stroke-width="1.2"/>
        </g>
      `;
    }
    if (idx % 3 === 1) {
      return `
        <g transform="translate(${slot.x + 9.5}, ${slot.y + 12.5})">
          <circle cx="0" cy="0" r="5" fill="#F5C3C9" stroke="${INK}" stroke-width="1.2"/>
          <path d="M-3 -1.5 Q0 1.5 3 -1.5 M-2.5 1.5 Q0.5 -1 3 2.2" fill="none" stroke="${INK}" stroke-width="0.9" opacity="0.55"/>
        </g>
      `;
    }
    return `
      <g transform="translate(${slot.x + 9.5}, ${slot.y + 12})">
        <path d="M0 -5 L1.5 -1.5 L5 -1 L2.4 1.5 L3.1 5 L0 3.2 L-3.1 5 L-2.4 1.5 L-5 -1 L-1.5 -1.5 Z" fill="#FFE68C" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" opacity="0.82"/>
      </g>
    `;
  }).join('');
}

export function renderLoftSpotArt(
  spotId,
  tier = 0,
  lighting = 'day',
  uid = 'hcl',
  state = null
) {
  const t = clampTier(tier);
  const mode = normLighting(lighting);
  const glowOp = mode === 'dusk' ? '0.68' : mode === 'golden' ? '0.38' : '0.16';
  const skyId =
    state?._previewSkyId ||
    state?.roomStyle?.skyId ||
    state?.roomStyles?.loft?.skyId ||
    'sky_rainy';

  if (spotId === 'loft_skylight') {
    // Anchored at (200, 112), clipping crisp magical pastel twilight sky inside sloped attic roof glass
    const clipId = nextUid(`${uid}-skyclip`);
    const twGradId = nextUid(`${uid}-lofttw`);
    const skyBounds = { x: 132, y: 34, w: 144, h: 122 };
    const skyClipShape =
      t === 3
        ? '<path d="M138 148 L146 66 C152 44 176 34 204 34 C232 34 256 44 262 66 L270 148 Z"/>'
        : '<polygon points="150,42 258,42 270,148 138,148"/>';

    const useTwilightVista = skyId === 'sky_rainy' || mode === 'dusk';
    const loftTwilightVista = `
      <defs>
        <linearGradient id="${twGradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2F3B88"/>
          <stop offset="36%" stop-color="#6458B0"/>
          <stop offset="72%" stop-color="#D986BC"/>
          <stop offset="100%" stop-color="#FFC4A2"/>
        </linearGradient>
      </defs>
      <rect x="132" y="34" width="144" height="122" fill="url(#${twGradId})"/>
      <!-- Crisp golden crescent moon & soft halo -->
      <circle cx="234" cy="66" r="17" fill="#FFE46E" fill-opacity="0.24"/>
      <g transform="translate(234, 66)">
        <path d="M5 7 A9 9 0 0 1 -3 -7 A10 10 0 1 0 10 6 A8.5 8.5 0 0 1 5 7 Z" fill="#FFE46E" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
      </g>
      <!-- Sparkling four-point pastel twilight stars -->
      <g fill="#FFF9D6">
        <path d="M166 56 L167.3 59.3 L170.6 60.6 L167.3 61.9 L166 65.2 L164.7 61.9 L161.4 60.6 L164.7 59.3 Z" class="hcr-star-a"/>
        <path d="M194 49 L195 51.6 L197.6 52.6 L195 53.6 L194 56.2 L193 53.6 L190.4 52.6 L193 51.6 Z" class="hcr-star-b"/>
        <path d="M214 78 L215.1 80.9 L218 82 L215.1 83.1 L214 86 L212.9 83.1 L210 82 L212.9 80.9 Z" class="hcr-star-c"/>
        <path d="M178 86 L179 88.4 L181.4 89.4 L179 90.4 L178 92.8 L177 90.4 L174.6 89.4 L177 88.4 Z" class="hcr-star-a"/>
        <circle cx="252" cy="84" r="1.4" class="hcr-star-b"/>
        <circle cx="158" cy="78" r="1.2" class="hcr-star-c"/>
      </g>
      <!-- Deep indigo-teal storybook mountain range -->
      <path d="M132 132 L158 104 L184 124 L214 98 L244 122 L268 106 L278 124 L278 156 L132 156 Z" fill="#3B4E8A"/>
      <path d="M132 140 L166 118 L198 134 L232 114 L264 136 L278 130 L278 156 L132 156 Z" fill="#2A3E6E"/>
      <!-- Glowing butter-gold cottage rooftops & windows nestled along valley -->
      <path d="M158 148 L158 137 L168 130 L178 137 L178 148 Z" fill="#3D4C7F" stroke="${INK}" stroke-width="1.2"/>
      <rect x="164" y="138" width="5.5" height="6" rx="1" fill="#FFE46E"/>
      <rect x="171" y="139" width="4" height="5" rx="0.8" fill="#FFF3B2"/>
      <path d="M222 148 L222 135 L234 127 L246 135 L246 148 Z" fill="#3D4C7F" stroke="${INK}" stroke-width="1.2"/>
      <rect x="228" y="137" width="6" height="6.5" rx="1" fill="#FFE46E"/>
      <rect x="236" y="138" width="4.5" height="5.5" rx="0.8" fill="#FFF3B2"/>
      <circle cx="198" cy="142" r="2.2" fill="#FFE46E"/>
      <circle cx="208" cy="144" r="1.8" fill="#FFF3B2"/>
    `;

    const clippedSky = `
      <defs><clipPath id="${clipId}">${skyClipShape}</clipPath></defs>
      <g clip-path="url(#${clipId})">
        ${renderSkyViewScene(skyId, mode, skyBounds)}
        <path d="M156 76 L186 48 M224 128 L256 96" stroke="${CREAM_HI}" stroke-width="3.2" stroke-linecap="round" opacity="0.24"/>
      </g>
    `;

    if (t === 0) {
      // Pine Attic Casement Roof Hatch
      return `
        ${clippedSky}
        <polygon points="150,42 258,42 270,148 138,148" fill="none" stroke="#D59E69" stroke-width="8" stroke-linejoin="round"/>
        <polygon points="147,38 261,38 274,151 134,151" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <polygon points="154,46 254,46 266,144 142,144" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <!-- Center pine mullion & iron prop latch -->
        <line x1="204" y1="44" x2="204" y2="146" stroke="#D59E69" stroke-width="5"/>
        <line x1="204" y1="44" x2="204" y2="146" stroke="${INK}" stroke-width="2"/>
        <line x1="146" y1="96" x2="262" y2="96" stroke="#D59E69" stroke-width="4.5"/>
        <line x1="146" y1="96" x2="262" y2="96" stroke="${INK}" stroke-width="1.9"/>
        <rect x="130" y="148" width="148" height="10" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="2.4"/>
      `;
    }

    if (t === 1) {
      // Brass Stargazer Window & Hanging Air-Plant Crystal Prisms
      return `
        ${clippedSky}
        <polygon points="150,42 258,42 270,148 138,148" fill="none" stroke="#C99852" stroke-width="7.5" stroke-linejoin="round"/>
        <polygon points="146,38 262,38 274,151 134,151" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="204" y1="44" x2="204" y2="146" stroke="#C99852" stroke-width="4"/>
        <line x1="204" y1="44" x2="204" y2="146" stroke="${INK}" stroke-width="1.8"/>
        <!-- Rolled cream linen shade at top -->
        <rect x="144" y="34" width="120" height="14" rx="7" fill="#FFF5E4" stroke="${INK}" stroke-width="2.3"/>
        <line x1="168" y1="35" x2="168" y2="48" stroke="#E5A27B" stroke-width="2.4"/>
        <line x1="240" y1="35" x2="240" y2="48" stroke="#E5A27B" stroke-width="2.4"/>
        <!-- Hanging geometric brass crystal prisms -->
        ${[
          [172, 74], [204, 82], [236, 72],
        ]
          .map(
            ([px, py], i) => `
            <line x1="${px}" y1="48" x2="${px}" y2="${py - 8}" stroke="${INK}" stroke-width="1.4"/>
            <g class="${i % 2 === 0 ? 'hcr-mote-a' : 'hcr-mote-b'}">
              <polygon points="${px},${py - 9} ${px + 9},${py + 2} ${px},${py + 12} ${px - 9},${py + 2}" fill="#E6F5FF" fill-opacity="0.72" stroke="#C99852" stroke-width="1.8"/>
              <polygon points="${px},${py - 9} ${px + 9},${py + 2} ${px},${py + 12} ${px - 9},${py + 2}" fill="none" stroke="${INK}" stroke-width="1.2"/>
              <circle cx="${px}" cy="${py + 3}" r="3.2" fill="#8CC072" stroke="${INK}" stroke-width="1.1"/>
            </g>`
          )
          .join('')}
        <rect x="130" y="148" width="148" height="11" rx="4.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.4"/>
      `;
    }

    if (t === 2) {
      // Stained-Glass Trim Skylight & Brass Telescope Perch
      return `
        ${clippedSky}
        <!-- Colored stained-glass corner triangles -->
        <polygon points="150,42 182,42 146,74" fill="#F4B2B8" fill-opacity="0.72" stroke="${INK}" stroke-width="1.5"/>
        <polygon points="258,42 226,42 262,74" fill="#FFE288" fill-opacity="0.72" stroke="${INK}" stroke-width="1.5"/>
        <polygon points="150,42 258,42 270,148 138,148" fill="none" stroke="#C99852" stroke-width="8" stroke-linejoin="round"/>
        <polygon points="146,38 262,38 274,151 134,151" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <line x1="204" y1="42" x2="204" y2="148" stroke="#C99852" stroke-width="4"/>
        <line x1="204" y1="42" x2="204" y2="148" stroke="${INK}" stroke-width="1.8"/>
        <rect x="128" y="148" width="152" height="12" rx="4.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.5"/>
        <!-- Gleaming brass tabletop telescope on tripod -->
        <g transform="translate(226, 148)">
          <line x1="0" y1="-16" x2="-10" y2="0" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="0" y1="-16" x2="0" y2="0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="0" y1="-16" x2="10" y2="0" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <g transform="translate(0, -20) rotate(-28)">
            <rect x="-18" y="-4" width="34" height="8" rx="3" fill="#E3B155" stroke="${INK}" stroke-width="2"/>
            <rect x="12" y="-5.5" width="8" height="11" rx="2" fill="#F4CC72" stroke="${INK}" stroke-width="1.8"/>
            <line x1="-10" y1="-1.5" x2="8" y2="-1.5" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
          </g>
        </g>
      `;
    }

    // Tier 3: Astral Conservatory Dome, Brass Telescope, Star Garlands & Sill Cushion
    return `
      ${clippedSky}
      <!-- Stained-glass arch spandrels -->
      <path d="M138 148 L146 66 C152 44 176 34 204 34 C232 34 256 44 262 66 L270 148 Z" fill="none" stroke="#C99852" stroke-width="8"/>
      <path d="M135 150 L143 65 C150 41 175 30 204 30 C233 30 258 41 265 65 L273 150 Z" fill="none" stroke="${INK}" stroke-width="2.6"/>
      <path d="M204 34 L204 148 M146 86 L262 86" stroke="#C99852" stroke-width="3.6"/>
      <path d="M204 34 L204 148 M146 86 L262 86" stroke="${INK}" stroke-width="1.6"/>
      <!-- Hanging gold moon-and-star garland -->
      <path d="M148 64 Q204 82 260 64" fill="none" stroke="#E5B756" stroke-width="1.8"/>
      <circle cx="176" cy="74" r="9" fill="#FFE494" fill-opacity="${glowOp}"/>
      <path d="M176 68 L177.5 72 L181.5 73.5 L177.5 75 L176 79 L174.5 75 L170.5 73.5 L174.5 72 Z" fill="#FFE68C" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="204" cy="78" r="10" fill="#FFE494" fill-opacity="${glowOp}"/>
      <path d="M207 82 A5.5 5.5 0 0 1 202 72 A6 6 0 1 0 210 81 Z" fill="#FFE68C" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="232" cy="74" r="9" fill="#FFE494" fill-opacity="${glowOp}"/>
      <path d="M232 68 L233.5 72 L237.5 73.5 L233.5 75 L232 79 L230.5 75 L226.5 73.5 L230.5 72 Z" fill="#FFE68C" stroke="${INK}" stroke-width="1.2"/>
      <!-- Brass telescope on right sill & plush tufted sill bench -->
      <g transform="translate(242, 146)">
        <line x1="0" y1="-15" x2="-9" y2="0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="0" y1="-15" x2="9" y2="0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <g transform="translate(0, -19) rotate(-30)">
          <rect x="-16" y="-4" width="32" height="8" rx="3" fill="#E6B658" stroke="${INK}" stroke-width="1.9"/>
          <rect x="12" y="-5" width="7" height="10" rx="2" fill="#F8D27C" stroke="${INK}" stroke-width="1.7"/>
        </g>
      </g>
      <rect x="126" y="148" width="156" height="14" rx="6" fill="#7D72A6" stroke="${INK}" stroke-width="2.5"/>
      <rect x="124" y="158" width="160" height="10" rx="4" fill="#DFAA74" stroke="${INK}" stroke-width="2.4"/>
    `;
  }

  if (spotId === 'loft_shelf') {
    // Anchored at (70, 192), spanning x: 18..122, y: 120..248
    const plushieMarkup = renderLoftShelfPlushies(state, t);

    if (t === 0) {
      // Stacked Caramel-Honey Wooden Apple Crates (3 display rows for 12 plushies)
      return `
        <ellipse cx="70" cy="244" rx="54" ry="8" fill="${SHADOW}"/>
        <!-- Three rows of warm honey-caramel wooden display crates -->
        <rect x="20" y="132" width="98" height="32" rx="4" fill="#E3A564" stroke="${INK}" stroke-width="2.4"/>
        <rect x="20" y="164" width="98" height="32" rx="4" fill="#E3A564" stroke="${INK}" stroke-width="2.4"/>
        <rect x="20" y="196" width="98" height="32" rx="4" fill="#EEB676" stroke="${INK}" stroke-width="2.4"/>
        <rect x="22" y="228" width="94" height="12" rx="3" fill="#D59A60" stroke="${INK}" stroke-width="2.1"/>
        <!-- Wide recessed plushie cubbies across 3 rows -->
        <rect x="24" y="136" width="90" height="24" rx="2.5" fill="#B57B4A" stroke="${INK}" stroke-width="1.5"/>
        <rect x="24" y="168" width="90" height="24" rx="2.5" fill="#B57B4A" stroke="${INK}" stroke-width="1.5"/>
        <rect x="24" y="200" width="90" height="24" rx="2.5" fill="#B57B4A" stroke="${INK}" stroke-width="1.5"/>
        <line x1="69" y1="136" x2="69" y2="160" stroke="${GRAIN}" stroke-width="1.2" opacity="0.6"/>
        <line x1="69" y1="168" x2="69" y2="192" stroke="${GRAIN}" stroke-width="1.2" opacity="0.6"/>
        <line x1="69" y1="200" x2="69" y2="224" stroke="${GRAIN}" stroke-width="1.2" opacity="0.6"/>
        <!-- Lower plinth slat -->
        <line x1="25" y1="234" x2="113" y2="234" stroke="${GRAIN}" stroke-width="1.5"/>
        ${plushieMarkup}
      `;
    }

    if (t === 1) {
      // Stepped Gable Oak Bookcase with cream gingham backing (3 rows for 12 plushies)
      return `
        <ellipse cx="70" cy="245" rx="56" ry="8.5" fill="${SHADOW}"/>
        <path d="M18 130 L108 118 L120 130 L120 242 L18 242 Z" fill="#DFAA74" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Three wide cream gingham display shelves -->
        ${[135, 167, 199]
          .map(
            (cy) => `
            <rect x="23" y="${cy}" width="92" height="25" rx="3" fill="#FFF7E8" stroke="${INK}" stroke-width="1.6"/>
            <line x1="46" y1="${cy}" x2="46" y2="${cy + 25}" stroke="#F3D9B5" stroke-width="4.5" opacity="0.45"/>
            <line x1="69" y1="${cy}" x2="69" y2="${cy + 25}" stroke="#F3D9B5" stroke-width="4.5" opacity="0.45"/>
            <line x1="92" y1="${cy}" x2="92" y2="${cy + 25}" stroke="#F3D9B5" stroke-width="4.5" opacity="0.45"/>`
          )
          .join('')}
        <!-- Slim lower woven basket drawer strip -->
        <rect x="25" y="227" width="42" height="12" rx="3.5" fill="#CE935A" stroke="${INK}" stroke-width="1.8"/>
        <rect x="71" y="227" width="42" height="12" rx="3.5" fill="#CE935A" stroke="${INK}" stroke-width="1.8"/>
        <path d="M40 232 Q46 229.5 52 232 M86 232 Q92 229.5 98 232" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
        ${plushieMarkup}
      `;
    }

    if (t === 2) {
      // Arched Curio Plush Cabinet with warm puck lights (3 display tiers for 12 plushies)
      return `
        <ellipse cx="70" cy="245" rx="58" ry="8.5" fill="${SHADOW}"/>
        <path d="M18 140 C18 114 120 114 120 140 L120 242 L18 242 Z" fill="#9E6C48" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Illuminated arched cream display interior -->
        <path d="M24 140 C24 121 114 121 114 140 L114 217 L24 217 Z" fill="#FBEEDB" stroke="${INK}" stroke-width="2"/>
        <!-- Warm puck light glow cones -->
        <circle cx="42" cy="142" r="14" fill="#FFE494" fill-opacity="${glowOp}"/>
        <circle cx="70" cy="138" r="16" fill="#FFE494" fill-opacity="${glowOp}"/>
        <circle cx="98" cy="142" r="14" fill="#FFE494" fill-opacity="${glowOp}"/>
        <!-- Three oak display shelves -->
        <rect x="24" y="157" width="90" height="4.5" fill="#BA8254" stroke="${INK}" stroke-width="1.4"/>
        <rect x="24" y="185" width="90" height="4.5" fill="#BA8254" stroke="${INK}" stroke-width="1.4"/>
        <rect x="24" y="213" width="90" height="4.5" fill="#BA8254" stroke="${INK}" stroke-width="1.4"/>
        <!-- Lower paneled cabinet doors with brass knobs -->
        <rect x="26" y="221" width="41" height="17" rx="3" fill="#B57D53" stroke="${INK}" stroke-width="1.7"/>
        <rect x="71" y="221" width="41" height="17" rx="3" fill="#B57D53" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="61" cy="229.5" r="2" fill="#FFE285" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="77" cy="229.5" r="2" fill="#FFE285" stroke="${INK}" stroke-width="1.1"/>
        ${plushieMarkup}
      `;
    }

    // Tier 3: Illuminated Heirloom Velvet Trophy Display with Brass Rolling Ladder (3 tiers for 12 plushies)
    return `
      <ellipse cx="72" cy="246" rx="60" ry="9" fill="${SHADOW}"/>
      <!-- Grand scalloped walnut heirloom hutch -->
      <path d="M16 132 Q70 110 124 132 L122 243 L18 243 Z" fill="#7D5440" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Deep starlight velvet display backing -->
      <rect x="23" y="131" width="92" height="86" rx="5" fill="#3D3E63" stroke="${INK}" stroke-width="2"/>
      <!-- Warm gold shelf lighting -->
      <rect x="25" y="133" width="88" height="12" fill="#FFE494" fill-opacity="${glowOp}"/>
      <rect x="25" y="162" width="88" height="12" fill="#FFE494" fill-opacity="${glowOp}"/>
      <rect x="25" y="190" width="88" height="12" fill="#FFE494" fill-opacity="${glowOp}"/>
      <rect x="23" y="157" width="92" height="4.5" fill="#D59F52" stroke="${INK}" stroke-width="1.4"/>
      <rect x="23" y="185" width="92" height="4.5" fill="#D59F52" stroke="${INK}" stroke-width="1.4"/>
      <rect x="23" y="213" width="92" height="4.5" fill="#D59F52" stroke="${INK}" stroke-width="1.4"/>
      <!-- Lower gilded drawer -->
      <rect x="25" y="221" width="88" height="17" rx="3.5" fill="#9A6B50" stroke="${INK}" stroke-width="1.8"/>
      <rect x="61" y="227.5" width="16" height="3.5" rx="1.5" fill="#FFE285" stroke="${INK}" stroke-width="1.1"/>
      ${plushieMarkup}
      <!-- Brass rolling library ladder on right edge -->
      <g stroke="#E3B155" stroke-width="2.8" stroke-linecap="round">
        <line x1="114" y1="130" x2="122" y2="244"/>
        <line x1="125" y1="130" x2="133" y2="244"/>
      </g>
      <g stroke="${INK}" stroke-width="1.4" stroke-linecap="round">
        <line x1="114" y1="130" x2="122" y2="244"/>
        <line x1="125" y1="130" x2="133" y2="244"/>
        <line x1="116" y1="154" x2="126" y2="154"/>
        <line x1="117" y1="176" x2="128" y2="176"/>
        <line x1="119" y1="198" x2="130" y2="198"/>
        <line x1="120" y1="220" x2="131" y2="220"/>
      </g>
    `;
  }

  if (spotId === 'loft_vinyl') {
    // Anchored right wall around (334, 214)
    const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
    const isPlaying = Boolean(activeTrack && activeTrack !== 'track_none');
    const musicNotes = isPlaying
      ? `
        <g transform="translate(310, 152)"><g class="hcr-music-a">
          <path d="M0 10 L0 -4 L10 -7 L10 7" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <ellipse cx="-2.5" cy="10" rx="3.4" ry="2.4" fill="#F49AA8" stroke="${INK}" stroke-width="1.4"/>
          <ellipse cx="7.5" cy="7" rx="3.4" ry="2.4" fill="#FFE285" stroke="${INK}" stroke-width="1.4"/>
        </g></g>
        <g transform="translate(348, 138)"><g class="hcr-music-b">
          <path d="M0 10 L0 -4 Q6 -3 7 1" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="-2.5" cy="10" rx="3.2" ry="2.2" fill="#9BC383" stroke="${INK}" stroke-width="1.4"/>
        </g></g>
      `
      : '';

    if (t === 0) {
      // Vibrant Mint-Teal Suitcase Vinyl Turntable Crate + Cocoa Mug
      return `
        <ellipse cx="334" cy="248" rx="48" ry="8" fill="${SHADOW}"/>
        <!-- Warm caramel-honey crate stand -->
        <rect x="294" y="204" width="76" height="42" rx="4" fill="#E6A968" stroke="${INK}" stroke-width="2.5"/>
        <line x1="296" y1="218" x2="368" y2="218" stroke="${GRAIN}" stroke-width="1.6"/>
        <line x1="296" y1="232" x2="368" y2="232" stroke="${GRAIN}" stroke-width="1.6"/>
        <!-- Vibrant mint-teal suitcase turntable (#62D4C4) -->
        <rect x="298" y="182" width="54" height="22" rx="4.5" fill="#62D4C4" stroke="${INK}" stroke-width="2.3"/>
        <polygon points="300,182 306,158 348,158 350,182" fill="#85E6D8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Spinning vinyl record -->
        <ellipse cx="324" cy="186" rx="16" ry="5.5" fill="#3B3538" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="324" cy="186" rx="5.5" ry="2.2" fill="#FF92AE"/>
        <!-- Warm cocoa mug beside player -->
        <rect x="356" y="191" width="12" height="13" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9"/>
        <path d="M368 194 Q373 194 372 200 L368 201" fill="none" stroke="${INK}" stroke-width="1.7"/>
        <path d="M360 187 C359 183 363 181 361 177" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" class="hcr-steam"/>
        ${musicNotes}
      `;
    }

    if (t === 1) {
      // Walnut Hi-Fi Console & Brass Star Lamp
      return `
        <ellipse cx="334" cy="249" rx="54" ry="8.5" fill="${SHADOW}"/>
        <!-- Mid-century splayed walnut legs -->
        <path d="M294 234 L288 250 M374 234 L380 250" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Walnut record cabinet with vinyl sleeves -->
        <rect x="286" y="196" width="94" height="40" rx="5" fill="#A56F49" stroke="${INK}" stroke-width="2.5"/>
        <rect x="292" y="203" width="44" height="27" rx="3" fill="#7D5136" stroke="${INK}" stroke-width="1.8"/>
        <!-- Colorful vinyl spines -->
        <line x1="298" y1="205" x2="298" y2="228" stroke="#F4A0AE" stroke-width="3.2"/>
        <line x1="305" y1="205" x2="305" y2="228" stroke="#FFE285" stroke-width="3.2"/>
        <line x1="312" y1="205" x2="312" y2="228" stroke="#9BC383" stroke-width="3.2"/>
        <line x1="319" y1="205" x2="319" y2="228" stroke="#9BB9D6" stroke-width="3.2"/>
        <!-- Speaker grille -->
        <rect x="342" y="203" width="32" height="27" rx="3" fill="#F2DEC1" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="358" cy="216.5" r="8.5" fill="#C9986B" stroke="${INK}" stroke-width="1.5"/>
        <!-- Turntable platter -->
        <rect x="292" y="182" width="48" height="14" rx="3" fill="#DFAA74" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="314" cy="182" rx="16" ry="5" fill="#3B3538" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="314" cy="182" rx="5" ry="2" fill="#FFE285"/>
        <!-- Brass star-projection lamp on right -->
        <circle cx="362" cy="176" r="18" fill="#FFE494" fill-opacity="${glowOp}"/>
        <path d="M356 196 L368 196 L365 186 L359 186 Z" fill="#D9A34E" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="362" cy="178" r="9.5" fill="#FFF3B2" stroke="${INK}" stroke-width="2"/>
        <circle cx="360" cy="176" r="1.4" fill="#D99B3E"/>
        <circle cx="365" cy="180" r="1.2" fill="#D99B3E"/>
        ${musicNotes}
      `;
    }

    if (t === 2) {
      // Brass Horn Gramophone, Vinyl Rack & Planetarium Orb
      return `
        <ellipse cx="334" cy="250" rx="56" ry="8.5" fill="${SHADOW}"/>
        <!-- Projected starlight glow cone up into rafters -->
        <polygon points="358,176 314,126 394,126" fill="#FFE494" fill-opacity="${mode === 'dusk' ? '0.26' : '0.12'}"/>
        <circle cx="338" cy="144" r="1.6" fill="#FFF7D4"/>
        <circle cx="364" cy="138" r="1.8" fill="#FFE494"/>
        <!-- Mahogany console -->
        <rect x="284" y="196" width="96" height="48" rx="6" fill="#8C593D" stroke="${INK}" stroke-width="2.5"/>
        <rect x="292" y="204" width="44" height="32" rx="3" fill="#633D29" stroke="${INK}" stroke-width="1.8"/>
        <line x1="299" y1="206" x2="299" y2="234" stroke="#F4A0AE" stroke-width="3.5"/>
        <line x1="307" y1="206" x2="307" y2="234" stroke="#FFE285" stroke-width="3.5"/>
        <line x1="315" y1="206" x2="315" y2="234" stroke="#9BC383" stroke-width="3.5"/>
        <line x1="323" y1="206" x2="323" y2="234" stroke="#A6C8E8" stroke-width="3.5"/>
        <!-- Glowing tube-amp window -->
        <rect x="342" y="206" width="31" height="16" rx="3" fill="#3B3138" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="350" cy="215" r="3" fill="#FFBE55"/>
        <circle cx="358" cy="215" r="3" fill="#FFBE55"/>
        <circle cx="366" cy="215" r="3" fill="#FFBE55"/>
        <!-- Brass horn gramophone -->
        <rect x="292" y="182" width="40" height="14" rx="3" fill="#C98F59" stroke="${INK}" stroke-width="2.2"/>
        <path d="M324 182 C328 172 324 160 310 156 C300 152 292 162 298 172 C304 176 314 174 320 176" fill="#E8B85C" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <ellipse cx="298" cy="164" rx="6" ry="11" transform="rotate(-18 298 164)" fill="#F7D586" stroke="${INK}" stroke-width="2"/>
        <!-- Crystal planetarium orb -->
        <circle cx="358" cy="180" r="14" fill="#FFE494" fill-opacity="${glowOp}"/>
        <circle cx="358" cy="181" r="10.5" fill="#9BC3E8" fill-opacity="0.82" stroke="${INK}" stroke-width="2"/>
        <circle cx="355" cy="178" r="2.2" fill="#FFF7D4"/>
        <path d="M348 192 L368 192 L365 196 L351 196 Z" fill="#D59D49" stroke="${INK}" stroke-width="1.6"/>
        ${musicNotes}
      `;
    }

    // Tier 3: Warm Tube-Amp Jukebox Bar & Brass Horn Observatory
    return `
      <ellipse cx="334" cy="251" rx="58" ry="9" fill="${SHADOW}"/>
      <!-- Glowing Wurlitzer-style cottage arch jukebox -->
      <path d="M292 246 L292 178 C292 148 376 148 376 178 L376 246 Z" fill="#C9735B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M299 242 L299 180 C299 156 369 156 369 180 L369 242 Z" fill="#FFF3C4" stroke="${INK}" stroke-width="2"/>
      <!-- Warm glowing arch aura -->
      <circle cx="334" cy="184" r="38" fill="#FFE494" fill-opacity="${glowOp}"/>
      <!-- Inner spinning golden record showcase -->
      <path d="M308 196 L308 180 C308 164 360 164 360 180 L360 196 Z" fill="#3B3548" stroke="${INK}" stroke-width="2"/>
      <circle cx="334" cy="182" r="12" fill="#292434" stroke="#E8B85C" stroke-width="1.8"/>
      <circle cx="334" cy="182" r="4.5" fill="#F4A0AE"/>
      <!-- Speaker grille bars -->
      <rect x="308" y="202" width="52" height="34" rx="5" fill="#DFAA74" stroke="${INK}" stroke-width="2"/>
      <path d="M316 204 L316 234 M325 204 L325 234 M334 204 L334 234 M343 204 L343 234 M352 204 L352 234" stroke="#FFF4D6" stroke-width="2.2"/>
      <!-- Twin cocoa mugs on mini brass shelf -->
      <rect x="278" y="220" width="11" height="12" rx="3" fill="#FFF7EA" stroke="${INK}" stroke-width="1.8"/>
      ${musicNotes}
    `;
  }

  if (spotId === 'loft_bed') {
    // Anchored foreground-center-right around (244, 352)
    if (t === 0) {
      // Pastel Rose, Sage & Butter Quilted Cloud Floor Futon Nest
      return `
        <ellipse cx="244" cy="390" rx="88" ry="20" fill="${SHADOW}"/>
        <!-- Warm woven straw tatami mat with fresh sage-mint trim -->
        <rect x="160" y="346" width="168" height="52" rx="7" fill="#F5E8C4" stroke="${INK}" stroke-width="2.5"/>
        <rect x="165" y="351" width="158" height="42" rx="4" fill="none" stroke="#85D48E" stroke-width="4"/>
        <!-- Quilted puffy cream, sage & rose Cloud Bed quilt -->
        <rect x="174" y="330" width="140" height="58" rx="14" fill="#FFFDF6" stroke="${INK}" stroke-width="2.6"/>
        <path d="M178 360 Q244 352 310 360 L310 382 Q244 388 178 382 Z" fill="#A4E0AE" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <rect x="220" y="357" width="48" height="27" fill="#FFA8BC" stroke="${INK}" stroke-width="1.5"/>
        <path d="M210 358 L208 384 M244 356 L244 385 M278 358 L280 384" stroke="#7AC286" stroke-width="1.4"/>
        <!-- Twin plump pastel rose & sunny butter pillows -->
        <ellipse cx="212" cy="342" rx="22" ry="11" fill="#FFB2C6" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="276" cy="342" rx="22" ry="11" fill="#FFE67C" stroke="${INK}" stroke-width="2.2"/>
      `;
    }

    if (t === 1) {
      // Marshmallow Cloud Linen Daybed
      return `
        <ellipse cx="244" cy="396" rx="94" ry="18" fill="${SHADOW}"/>
        <!-- Scalloped boucle cloud headboard -->
        <path d="M164 342 C160 318 184 306 204 316 C220 302 268 302 284 316 C304 306 328 318 324 342 Z" fill="#FFF9F0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Wooden legs & tufted mattress base -->
        <rect x="174" y="384" width="10" height="14" rx="3" fill="#C98F59" stroke="${INK}" stroke-width="2.2"/>
        <rect x="304" y="384" width="10" height="14" rx="3" fill="#C98F59" stroke="${INK}" stroke-width="2.2"/>
        <rect x="158" y="338" width="172" height="50" rx="15" fill="#FFF6E8" stroke="${INK}" stroke-width="2.6"/>
        <!-- Folded blush-and-butter patchwork throw -->
        <path d="M162 362 Q244 355 326 362 L324 386 Q244 392 164 386 Z" fill="#F4B2BC" stroke="${INK}" stroke-width="2.3"/>
        <rect x="218" y="362" width="52" height="26" fill="#FFE7A0" stroke="${INK}" stroke-width="1.6"/>
        <!-- Heart pillows -->
        <ellipse cx="196" cy="342" rx="18" ry="11" fill="#FFFDF7" stroke="${INK}" stroke-width="2.1"/>
        <ellipse cx="292" cy="342" rx="18" ry="11" fill="#B8D5A6" stroke="${INK}" stroke-width="2.1"/>
        <path d="M244 353 C237 347 232 343 232 338 C232 334 235.5 331.5 239 332.5 C241.5 333.2 243 335 244 337 C245 335 246.5 333.2 249 332.5 C252.5 331.5 256 334 256 338 C256 343 251 347 244 353 Z" fill="#E87A88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      `;
    }

    if (t === 2) {
      // Draped Fairy-Light Pillow Fort & Brass Reading Lamp Daybed
      return `
        <ellipse cx="244" cy="398" rx="96" ry="18" fill="${SHADOW}"/>
        <!-- Curved oak headboard & arched brass reading lamp -->
        <path d="M154 350 L154 300 Q154 282 174 284" fill="none" stroke="#C99852" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="176" cy="296" r="22" fill="#FFE494" fill-opacity="${glowOp}"/>
        <path d="M167 294 L185 294 L181 284 L171 284 Z" fill="#F4C56A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <!-- Draped canopy curtain poles & glowing fairy wire -->
        <path d="M162 344 Q202 288 244 294 Q286 288 326 344" fill="#FFF7EA" fill-opacity="0.65" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M174 316 Q244 330 314 316" fill="none" stroke="${INK}" stroke-width="1.5"/>
        ${[
          [194, 321], [220, 325], [244, 326], [268, 325], [294, 321],
        ]
          .map(
            ([bx, by]) => `
            <circle cx="${bx}" cy="${by + 3}" r="9" fill="#FFE494" fill-opacity="${glowOp}"/>
            <circle cx="${bx}" cy="${by + 3}" r="3.2" fill="#FFF3B2" stroke="${INK}" stroke-width="1.4"/>`
          )
          .join('')}
        <!-- Curved oak daybed & moon pillow -->
        <rect x="158" y="340" width="172" height="52" rx="14" fill="#DFAA74" stroke="${INK}" stroke-width="2.6"/>
        <rect x="164" y="346" width="160" height="40" rx="11" fill="#FFF9EE" stroke="${INK}" stroke-width="2.2"/>
        <path d="M166 368 Q244 362 322 368 L322 384 Q244 390 166 384 Z" fill="#9BB6D6" stroke="${INK}" stroke-width="2.2"/>
        <!-- Crescent moon pillow & open storybook -->
        <path d="M214 358 A14 14 0 0 1 200 338 A15 15 0 1 0 220 356 Z" fill="#FFE488" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="282" cy="348" rx="18" ry="11" fill="#F5B2BE" stroke="${INK}" stroke-width="2.1"/>
        <path d="M238 370 L250 366 L262 370 L262 379 L250 375 L238 379 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      `;
    }

    // Tier 3: Starlight Four-Poster Cloud Nest with Sheer Voile Canopy & Moon Bulbs
    return `
      <ellipse cx="244" cy="400" rx="100" ry="19" fill="${SHADOW}"/>
      <!-- Four honey-oak canopy posts -->
      <rect x="154" y="276" width="9" height="122" rx="3.5" fill="#C98F59" stroke="${INK}" stroke-width="2.4"/>
      <rect x="325" y="276" width="9" height="122" rx="3.5" fill="#C98F59" stroke="${INK}" stroke-width="2.4"/>
      <rect x="150" y="272" width="188" height="10" rx="4.5" fill="#DFAA74" stroke="${INK}" stroke-width="2.5"/>
      <!-- Sheer draped voile canopy curtains -->
      <path d="M160 282 L212 282 C198 310 182 332 164 348 L160 348 Z" fill="#FFF9F0" fill-opacity="0.82" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M328 282 L276 282 C290 310 306 332 324 348 L328 348 Z" fill="#FFF9F0" fill-opacity="0.82" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Glowing moon-and-star canopy lights -->
      <path d="M162 284 Q244 306 326 284" fill="none" stroke="#E5B756" stroke-width="1.8"/>
      ${[
        [190, 294], [218, 298], [244, 300], [270, 298], [298, 294],
      ]
        .map(
          ([bx, by], i) => `
          <circle cx="${bx}" cy="${by + 4}" r="12" fill="#FFE494" fill-opacity="${glowOp}"/>
          ${
            i === 2
              ? `<path d="M${bx + 3} ${by + 8} A5 5 0 0 1 ${bx - 2} ${by - 1} A5.5 5.5 0 1 0 ${bx + 6} ${by + 7} Z" fill="#FFE68C" stroke="${INK}" stroke-width="1.4"/>`
              : `<circle cx="${bx}" cy="${by + 4}" r="3.6" fill="#FFF3B2" stroke="${INK}" stroke-width="1.5"/>`
          }`
        )
        .join('')}
      <!-- Cloud-plush mattress & starlight indigo quilt -->
      <rect x="156" y="340" width="176" height="54" rx="16" fill="#FFF9F0" stroke="${INK}" stroke-width="2.6"/>
      <path d="M158 366 Q244 358 330 366 L328 390 Q244 397 160 390 Z" fill="#525686" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="198" cy="378" r="2" fill="#FFE79B"/>
      <circle cx="244" cy="374" r="2.3" fill="#FFF7D4"/>
      <circle cx="290" cy="379" r="2" fill="#FFE79B"/>
      <!-- Plush cloud bolsters & moon cushion -->
      <ellipse cx="192" cy="346" rx="20" ry="12" fill="#F8D2DC" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="244" cy="345" rx="20" ry="12" fill="#FFE8A3" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="296" cy="346" rx="20" ry="12" fill="#C4B6E6" stroke="${INK}" stroke-width="2.2"/>
    `;
  }

  return '';
}

export function renderLoftDioramaBody({
  state,
  lighting,
  uid = 'hcl',
  roomStyle,
  avatarStageMarkup = '',
  petStageMarkup = '',
  chalkAnchorsMarkup = '',
  spotGroup,
} = {}) {
  const mode = normLighting(lighting || state?.lighting || 'day');
  const style = roomStyle || state?.roomStyles?.loft || {};
  const wallId = style.wallId || 'wall_starry_midnight';
  const floorId = style.floorId || 'floor_white_birch';

  const wrapSpot =
    typeof spotGroup === 'function'
      ? spotGroup
      : (id, inner, extraAttrs = '') =>
          `<g class="room-spot spot-${id}" data-action="tap-spot" data-spot-id="${id}"${extraAttrs ? ` ${extraAttrs}` : ''} style="cursor:pointer">${inner}</g>`;

  const tiers = {
    loft_skylight: getActiveTier(state, 'loft_skylight'),
    loft_shelf: getActiveTier(state, 'loft_shelf'),
    loft_vinyl: getActiveTier(state, 'loft_vinyl'),
    loft_bed: getActiveTier(state, 'loft_bed'),
  };

  const skyId = style.skyId || 'sky_rainy';
  const loftState = state ? { ...state, _previewSkyId: skyId } : { _previewSkyId: skyId };
  const wingInk = '#3B2820';

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const showInteractiveOverlays = state?.ui?.activeDrawer !== 'decor';

  // GPU-composited Loft living atmosphere layer (pulsing starlight sparkles + cozy drifting golden motes)
  const loftStars = [
    [154, 108, 1.0, 'ghibli-star-1'],
    [232, 92, 0.85, 'ghibli-star-2'],
    [186, 174, 0.9, 'ghibli-star-1'],
    [258, 158, 0.78, 'ghibli-star-2'],
    [-68, 96, 0.92, 'ghibli-star-1'],
    [474, 88, 0.95, 'ghibli-star-2'],
    [324, 134, 0.82, 'ghibli-star-1'],
  ];
  const loftAmberMotes = [
    [118, 224, 2.0, 'ghibli-mote-1'],
    [206, 248, 2.2, 'ghibli-mote-2'],
    [276, 276, 1.9, 'ghibli-mote-3'],
    [152, 312, 2.1, 'ghibli-mote-1'],
    [336, 294, 1.8, 'ghibli-mote-2'],
    [452, 206, 2.0, 'ghibli-mote-3'],
  ];

  const loftSpotTiersKey = `${tiers.loft_skylight},${tiers.loft_shelf},${tiers.loft_vinyl},${tiers.loft_bed}`;
  const loftStaticShell = getCachedRoomShell(
    `loft|${uid}|${wallId}|${floorId}|${skyId}|${mode}|${loftSpotTiersKey}`,
    () => {
      const gableClipId = nextUid(`${uid}-gable`);
      // Extended sloped attic plank seam lines across outer eaves (slope ~0.90)
      const plankSeams = [];
      for (let i = 0; i < 16; i += 1) {
        const oy = -260 + i * 32;
        plankSeams.push(`<line x1="${WORLD_BLEED.x}" y1="${f1(oy + 396)}" x2="200" y2="${f1(oy - 180)}"/>`);
        plankSeams.push(`<line x1="${WORLD_BLEED.x + WORLD_BLEED.w}" y1="${f1(oy + 396)}" x2="200" y2="${f1(oy - 180)}"/>`);
      }
      return `
    <!-- 1. Crisp Magical Pastel Twilight Attic Shell (ZERO raster smudges!) -->
    <defs>
      <clipPath id="${gableClipId}">
        <polygon points="-136,240 200,-58 536,240"/>
      </clipPath>
      <linearGradient id="${uid}-loft-eaves" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#524682"/>
        <stop offset="100%" stop-color="#6B5C9E"/>
      </linearGradient>
      <linearGradient id="${uid}-loft-rafter" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#F2B876"/>
        <stop offset="52%" stop-color="#E09A58"/>
        <stop offset="100%" stop-color="#C67D3E"/>
      </linearGradient>
      <linearGradient id="${uid}-loft-moonbeam" x1="0.45" y1="0" x2="0.25" y2="1">
        <stop offset="0%" stop-color="#EEF3FF" stop-opacity="${mode === 'dusk' ? '0.28' : '0.22'}"/>
        <stop offset="55%" stop-color="#DCE6FF" stop-opacity="${mode === 'dusk' ? '0.16' : '0.12'}"/>
        <stop offset="100%" stop-color="#DCE6FF" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${uid}-loft-moonpool" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#EEF3FF" stop-opacity="0.46"/>
        <stop offset="60%" stop-color="#DCE6FF" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#DCE6FF" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}-loft-trunk-dark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#D48B58"/>
        <stop offset="52%" stop-color="#B66E3E"/>
        <stop offset="100%" stop-color="#8A4E2A"/>
      </linearGradient>
      <linearGradient id="${uid}-loft-trunk-warm" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F7C286"/>
        <stop offset="55%" stop-color="#E09A58"/>
        <stop offset="100%" stop-color="#BE783C"/>
      </linearGradient>
      <linearGradient id="${uid}-loft-dormer-wood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#EEB472"/>
        <stop offset="50%" stop-color="#D89252"/>
        <stop offset="100%" stop-color="#B5713B"/>
      </linearGradient>
      <linearGradient id="${uid}-loft-recess" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6A4A64"/>
        <stop offset="100%" stop-color="#876382"/>
      </linearGradient>
      <linearGradient id="${uid}-loft-quilt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFB0C4"/>
        <stop offset="55%" stop-color="#FF88A4"/>
        <stop offset="100%" stop-color="#E06282"/>
      </linearGradient>
      <linearGradient id="${uid}-loft-ao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3B2820" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#3B2820" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <!-- Clean pastel twilight-indigo outer sloped roof eaves -->
    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="540" fill="url(#${uid}-loft-eaves)"/>
    <!-- Crisp sloped attic roof plank seams extending seamlessly across wide screens -->
    <g stroke="#3F346B" stroke-width="1.8" opacity="0.52">
      ${plankSeams.join('')}
    </g>

    <!-- 2. Crisp full-opacity pastel lavender-twilight gable wall & luminous honey-birch attic floorboards -->
    <g clip-path="url(#${gableClipId})">
      ${renderWallSurface(wallId, { x: WORLD_BLEED.x, y: WORLD_BLEED.topY, w: WORLD_BLEED.w, h: 540 })}
    </g>
    ${renderOverscanFloorSurface(floorId)}

    <!-- Crisp pale-periwinkle skylight moonlight pool cast across center floorboards & soft diagonal moonbeam -->
    <ellipse cx="196" cy="316" rx="134" ry="62" fill="url(#${uid}-loft-moonpool)" style="pointer-events:none"/>
    <polygon points="154,56 254,56 272,390 88,390" fill="url(#${uid}-loft-moonbeam)" style="pointer-events:none"/>

    <!-- 3. Warm sunlit caramel-honey A-frame rafters (#E09A58) with crisp amber rim highlights -->
    <polygon points="-136,238 200,-58 200,-40 -114,238" fill="url(#${uid}-loft-rafter)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="-122" y1="234" x2="198" y2="-48" stroke="#FFE4AD" stroke-width="2.2" stroke-linecap="round" opacity="0.72" style="pointer-events:none"/>
    <polygon points="536,238 200,-58 200,-40 514,238" fill="url(#${uid}-loft-rafter)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="522" y1="234" x2="202" y2="-48" stroke="#FFE4AD" stroke-width="2.2" stroke-linecap="round" opacity="0.72" style="pointer-events:none"/>
    <rect x="112" y="0" width="176" height="16" fill="#E09A58" stroke="${INK}" stroke-width="2.3"/>
    <line x1="116" y1="3.5" x2="284" y2="3.5" stroke="#FFE4AD" stroke-width="1.8" opacity="0.68"/>
    <!-- Subtle ridge fairy string & glowing mini amber origami bulbs on center beam -->
    <path d="M126 16 Q200 32 274 16" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.6" style="pointer-events:none"/>
    <circle cx="160" cy="22" r="3" fill="#FFE46E" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="200" cy="26" r="3.2" fill="#FFE46E" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="240" cy="22" r="3" fill="#FFE46E" stroke="${INK}" stroke-width="1.1"/>
    <!-- Full-bleed honey-caramel baseboard trim & crisp floor contact shadow -->
    <rect x="${WORLD_BLEED.x}" y="229" width="${WORLD_BLEED.w}" height="10" fill="#E09A58" stroke="${INK}" stroke-width="2"/>
    <line x1="${WORLD_BLEED.x}" y1="231.5" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="231.5" stroke="#FFE4AD" stroke-width="1.4" opacity="0.58"/>
    <rect x="${WORLD_BLEED.x}" y="238" width="${WORLD_BLEED.w}" height="20" fill="url(#${uid}-loft-ao)" style="pointer-events:none"/>

    <!-- 4. Studio Ghibli Illustrated Attic Side Wings (Steamer Trunks, Knitted Quilt, Origami Star Lanterns, Dormer Reading Alcove) -->
    <g class="loft-side-wings" pointer-events="none">
      <!-- LEFT WING: Hanging Glowing Golden-Butter Origami Star Lantern (#FFE46E) -->
      <line x1="-70" y1="-20" x2="-70" y2="84" stroke="${wingInk}" stroke-width="1.4" opacity="0.72"/>
      <circle cx="-70" cy="99" r="34" fill="url(#${uid}-lamp-halo)" opacity="0.86"/>
      <path d="M-70 81 L-64 94 L-50 96 L-60 105 L-58 119 L-70 112 L-82 119 L-80 105 L-90 96 L-76 94 Z"
            fill="#FFE46E" stroke="${wingInk}" stroke-width="1.7" stroke-linejoin="round"/>
      <!-- Faceted origami fold ridges -->
      <path d="M-70 81 L-70 102 M-50 96 L-70 102 M-58 119 L-70 102 M-82 119 L-70 102 M-90 96 L-70 102"
            stroke="#E5A22E" stroke-width="1.15" opacity="0.82"/>
      <circle cx="-70" cy="102" r="3.4" fill="#FFFDF0"/>

      <!-- LEFT WING: Vintage Buckled Leather Steamer Trunks & Folded Knitted Berry-Rose Quilt -->
      <g class="ghibli-steamer-trunks">
        <ellipse cx="-80" cy="279" rx="58" ry="9.5" fill="${SHADOW}"/>
        <!-- Lower large chestnut leather steamer trunk -->
        <rect x="-132" y="232" width="104" height="44" rx="7" fill="url(#${uid}-loft-trunk-dark)" stroke="${wingInk}" stroke-width="2.1"/>
        <line x1="-130" y1="246" x2="-30" y2="246" stroke="${wingInk}" stroke-width="1.6"/>
        <!-- Brass corner protectors with rivets -->
        <path d="M-132 242 L-132 232 L-121 232 M-28 242 L-28 232 L-39 232 M-132 266 L-132 276 L-121 276 M-28 266 L-28 276 L-39 276"
              fill="none" stroke="#E8BA5D" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Stitched leather cinch straps & gleaming brass buckles -->
        <rect x="-112" y="232" width="8" height="44" fill="#B87A46" stroke="${wingInk}" stroke-width="1.3"/>
        <rect x="-56" y="232" width="8" height="44" fill="#B87A46" stroke="${wingInk}" stroke-width="1.3"/>
        <rect x="-113.5" y="248" width="11" height="8" rx="1.6" fill="#F2C864" stroke="${wingInk}" stroke-width="1.2"/>
        <rect x="-57.5" y="248" width="11" height="8" rx="1.6" fill="#F2C864" stroke="${wingInk}" stroke-width="1.2"/>
        <!-- Center brass latch & vintage travel stickers -->
        <rect x="-85" y="242" width="10" height="9" rx="2" fill="#F2C864" stroke="${wingInk}" stroke-width="1.3"/>
        <g transform="translate(-96, 260) rotate(-10)">
          <rect x="-7" y="-5" width="14" height="10" rx="1.5" fill="#FFF4DE" stroke="${wingInk}" stroke-width="0.9"/>
          <path d="M-5 3 L0 -2 L5 3 Z" fill="#7CA865"/>
        </g>
        <g transform="translate(-68, 262) rotate(12)">
          <circle cx="0" cy="0" r="5" fill="#F5B2BE" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="0" cy="0" r="2.2" fill="#FFE79B"/>
        </g>

        <!-- Upper honey-cognac steamer case -->
        <g transform="translate(-82, 217) rotate(-2)">
          <rect x="-38" y="-15" width="76" height="30" rx="6" fill="url(#${uid}-loft-trunk-warm)" stroke="${wingInk}" stroke-width="2"/>
          <line x1="-36" y1="-4" x2="36" y2="-4" stroke="${wingInk}" stroke-width="1.5"/>
          <rect x="-24" y="-15" width="6.5" height="30" fill="#7D4C2D" stroke="${wingInk}" stroke-width="1.2"/>
          <rect x="17.5" y="-15" width="6.5" height="30" fill="#7D4C2D" stroke="${wingInk}" stroke-width="1.2"/>
          <rect x="-25.5" y="-4" width="9.5" height="7" rx="1.5" fill="#F2C864" stroke="${wingInk}" stroke-width="1.1"/>
          <rect x="16" y="-4" width="9.5" height="7" rx="1.5" fill="#F2C864" stroke="${wingInk}" stroke-width="1.1"/>
          <path d="M-9 -15 C-9 -21 9 -21 9 -15" fill="none" stroke="${wingInk}" stroke-width="2.2" stroke-linecap="round"/>
        </g>

        <!-- Folded knitted berry-rose quilt blanket draped cozily over the top trunk -->
        <g transform="translate(-76, 198)">
          <path d="M-30 6 C-32 -2 -20 -6 0 -5 C20 -6 30 -1 30 6 C28 13 14 14 0 13 C-16 14 -28 13 -30 6 Z"
                fill="url(#${uid}-loft-quilt)" stroke="${wingInk}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M-24 2 C-12 6 12 6 24 2 M-22 8 C-10 11 10 11 22 8" fill="none" stroke="#FCD4DC" stroke-width="1.3" stroke-dasharray="3.5 2.5" stroke-linecap="round" opacity="0.82"/>
          <!-- Draped knitted corner & fringe tassels -->
          <path d="M18 5 C26 7 32 16 28 28 C23 30 16 29 14 24 C17 17 16 11 18 5 Z"
                fill="#DA7486" stroke="${wingInk}" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M16 27 L15 32 M21 29 L21 34 M26 28 L27 33" stroke="#FFF4E2" stroke-width="1.5" stroke-linecap="round"/>
        </g>
      </g>

      <!-- RIGHT WING: Hanging Glowing Golden-Butter Origami Star Lantern (#FFE46E) -->
      <line x1="472" y1="-20" x2="472" y2="76" stroke="${wingInk}" stroke-width="1.4" opacity="0.72"/>
      <circle cx="472" cy="92" r="34" fill="url(#${uid}-lamp-halo)" opacity="0.88"/>
      <path d="M472 72 L478 86 L493 88 L482 98 L485 113 L472 105 L459 113 L462 98 L451 88 L466 86 Z"
            fill="#FFE46E" stroke="${wingInk}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M472 72 L472 95 M493 88 L472 95 M485 113 L472 95 M459 113 L472 95 M451 88 L472 95"
            stroke="#E5A22E" stroke-width="1.15" opacity="0.8"/>
      <circle cx="472" cy="95" r="3.4" fill="#FFFDF0"/>

      <!-- RIGHT WING: Ghibli Dormer Reading Alcove (Sloped Timber Bookshelf, Telescope, Snow Globe, Journals, Mugs) -->
      <g class="ghibli-dormer-alcove">
        <ellipse cx="484" cy="272" rx="60" ry="9" fill="${SHADOW}"/>
        <!-- Carved sloped-top dormer timber bookcase echoing attic roof pitch -->
        <path d="M428 268 L428 144 L452 132 L540 162 L540 268 Z"
              fill="url(#${uid}-loft-dormer-wood)" stroke="${wingInk}" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Sloped wooden crown cornice -->
        <path d="M424 146 L451 129 L544 161 L541 167 L452 136 L427 151 Z"
              fill="#DFAA74" stroke="${wingInk}" stroke-width="1.8" stroke-linejoin="round"/>

        <!-- Tiny Brass Tripod Telescope perched on left dormer roof ledge -->
        <g transform="translate(454, 130)">
          <line x1="0" y1="-10" x2="-9" y2="5" stroke="${wingInk}" stroke-width="1.9" stroke-linecap="round"/>
          <line x1="0" y1="-10" x2="0" y2="6" stroke="${wingInk}" stroke-width="1.7" stroke-linecap="round"/>
          <line x1="0" y1="-10" x2="9" y2="5" stroke="${wingInk}" stroke-width="1.9" stroke-linecap="round"/>
          <g transform="translate(0, -14) rotate(-26)">
            <rect x="-15" y="-3.5" width="30" height="7" rx="2.8" fill="#E8B85C" stroke="${wingInk}" stroke-width="1.6"/>
            <rect x="11" y="-4.5" width="6.5" height="9" rx="1.8" fill="#F8D882" stroke="${wingInk}" stroke-width="1.5"/>
            <line x1="-10" y1="-1.5" x2="8" y2="-1.5" stroke="${CREAM_HI}" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
          </g>
        </g>

        <!-- Glowing Glass Snow Globe perched beside telescope -->
        <g transform="translate(500, 146)">
          <circle cx="0" cy="-12" r="16" fill="#FFE696" fill-opacity="0.28"/>
          <circle cx="0" cy="-12" r="11" fill="#DDEFFB" fill-opacity="0.88" stroke="${wingInk}" stroke-width="1.6"/>
          <!-- Tiny golden snow-dusted cottage inside snow globe -->
          <path d="M-6 -6 L-6 -11 L0 -15 L6 -11 L6 -6 Z" fill="#FFF3D4" stroke="${wingInk}" stroke-width="1"/>
          <path d="M-7 -11 L0 -16 L7 -11 Z" fill="#D9695B" stroke="${wingInk}" stroke-width="0.9"/>
          <circle cx="-4" cy="-16" r="1.1" fill="${CREAM_HI}"/>
          <circle cx="4" cy="-17" r="1.2" fill="#FFE696"/>
          <circle cx="0" cy="-19" r="1" fill="${CREAM_HI}"/>
          <path d="M-6 -16 A7 7 0 0 1 -1 -20" fill="none" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round" opacity="0.85"/>
          <path d="M-9 -2 L9 -2 L7 -6 L-7 -6 Z" fill="#7D4C2F" stroke="${wingInk}" stroke-width="1.5" stroke-linejoin="round"/>
        </g>

        <!-- Upper Recessed Shelf: Cheerful Coral, Butter, Sky & Mint Books with Brass Clasps -->
        <rect x="436" y="164" width="96" height="36" rx="3.5" fill="url(#${uid}-loft-recess)" stroke="${wingInk}" stroke-width="1.7"/>
        <rect x="441" y="169" width="11" height="29" rx="1.8" fill="#6FD68A" stroke="${wingInk}" stroke-width="1.4"/>
        <line x1="442" y1="176" x2="451" y2="176" stroke="#FFF29C" stroke-width="1.6"/>
        <line x1="442" y1="191" x2="451" y2="191" stroke="#FFF29C" stroke-width="1.6"/>
        <rect x="452" y="167" width="12" height="31" rx="1.8" fill="#FF7F9A" stroke="${wingInk}" stroke-width="1.4"/>
        <rect x="456" y="179" width="4" height="6" rx="1" fill="#FFE46E" stroke="${wingInk}" stroke-width="0.8"/>
        <rect x="464" y="172" width="10" height="26" rx="1.8" fill="#6CC0FA" stroke="${wingInk}" stroke-width="1.4"/>
        <line x1="465" y1="179" x2="473" y2="179" stroke="#FFF29C" stroke-width="1.4"/>
        <!-- Leaning butter-gold journal -->
        <g transform="translate(485, 184) rotate(16)">
          <rect x="-5" y="-14" width="10" height="28" rx="1.8" fill="#FFE06B" stroke="${wingInk}" stroke-width="1.4"/>
          <line x1="-4" y1="-6" x2="4" y2="-6" stroke="#FFFDF6" stroke-width="1.3"/>
          <line x1="-4" y1="6" x2="4" y2="6" stroke="#FFFDF6" stroke-width="1.3"/>
        </g>
        <!-- Wax-sealed keepsake letter & tiny brass candle -->
        <g transform="translate(514, 187) rotate(-8)">
          <rect x="-11" y="-8" width="22" height="15" rx="2" fill="#FFF7E6" stroke="${wingInk}" stroke-width="1.3"/>
          <path d="M-10 -7 L0 1 L10 -7" fill="none" stroke="${wingInk}" stroke-width="1"/>
          <circle cx="0" cy="1" r="2.6" fill="#D95D6D" stroke="${wingInk}" stroke-width="0.9"/>
        </g>

        <!-- Middle Recessed Shelf: Stacked Ceramic Mugs & Antique Sketchbooks -->
        <rect x="436" y="206" width="96" height="32" rx="3.5" fill="url(#${uid}-loft-recess)" stroke="${wingInk}" stroke-width="1.7"/>
        <!-- Stacked handmade stoneware mugs -->
        <g transform="translate(454, 229)">
          <rect x="-9" y="-6" width="17" height="13" rx="3.5" fill="#FFF6E6" stroke="${wingInk}" stroke-width="1.5"/>
          <path d="M8 -3 C13 -3 13 4 8 4" fill="none" stroke="${wingInk}" stroke-width="1.6"/>
          <circle cx="-3" cy="0" r="1.1" fill="#C98F59"/>
          <circle cx="2" cy="2" r="1" fill="#C98F59"/>
          <!-- Second mug tilted cozily atop first -->
          <g transform="translate(1, -13) rotate(-6)">
            <rect x="-8" y="-5" width="15" height="11" rx="3" fill="#A6C892" stroke="${wingInk}" stroke-width="1.5"/>
            <path d="M7 -2 C11 -2 11 3 7 3" fill="none" stroke="${wingInk}" stroke-width="1.5"/>
          </g>
        </g>
        <!-- Horizontal parchment sketchbooks & rolled star-chart scroll -->
        <rect x="478" y="227" width="46" height="9" rx="2" fill="#E69B7B" stroke="${wingInk}" stroke-width="1.4"/>
        <rect x="482" y="218" width="40" height="9" rx="2" fill="#FFF3DC" stroke="${wingInk}" stroke-width="1.4"/>
        <rect x="488" y="211" width="32" height="7" rx="3.5" fill="#F5E4C3" stroke="${wingInk}" stroke-width="1.3"/>
        <line x1="504" y1="211" x2="504" y2="218" stroke="#D96A7A" stroke-width="2.2"/>

        <!-- Lower Recessed Cubby with Woven Wicker Storage Basket -->
        <rect x="436" y="244" width="96" height="18" rx="3" fill="#B87E4E" stroke="${wingInk}" stroke-width="1.6"/>
        <path d="M442 250 L526 250 M442 256 L526 256 M464 245 L464 261 M484 245 L484 261 M504 245 L504 261" stroke="${wingInk}" stroke-width="1" opacity="0.45"/>
      </g>
    </g>
  `;
    }
  );

  return `
    ${loftStaticShell}

    <!-- 5. Back & mid-plane loft spots + skylight-sill gift parcel + compact Question Jar & Calendar -->
    ${wrapSpot('loft_skylight', renderLoftSpotArt('loft_skylight', tiers.loft_skylight, mode, uid, loftState))}
    ${wrapSpot('loft_shelf', renderLoftSpotArt('loft_shelf', tiers.loft_shelf, mode, uid, loftState))}
    ${wrapSpot('loft_vinyl', renderLoftSpotArt('loft_vinyl', tiers.loft_vinyl, mode, uid, loftState))}
    ${renderQuestionJarProp(state, 102, 100, { shelf: true, scale: 0.84 })}
    ${renderWallCalendarProp(state, 298, 104, { scale: 0.82 })}

    <!-- 5a. Interactive Loft back-plane props & furniture mini-games (active outside Decor mode) -->
    ${showInteractiveOverlays ? `
      <g class="room-interactive-zones">
        <rect x="142" y="38" width="124" height="96" rx="12" fill="transparent" data-action="room-prop" data-prop-id="loft_skylight" role="button" tabindex="0" aria-label="Wish on a Shooting Star" style="cursor:pointer"/>
        <rect x="134" y="138" width="140" height="32" rx="8" fill="transparent" data-action="sit-seat" data-seat-id="seat_loft_window" role="button" tabindex="0" aria-label="Sit by Skylight Window" style="cursor:pointer"/>
        <rect x="18" y="126" width="104" height="118" rx="10" fill="transparent" data-action="furniture-game" data-game-id="plushieClaw" data-prop-id="loft_claw" role="button" tabindex="0" aria-label="Plushie Shelf: Play Plushie Claw" style="cursor:pointer"/>
        <rect x="282" y="154" width="96" height="98" rx="12" fill="transparent" data-action="furniture-game" data-game-id="bobaPop" data-prop-id="loft_boba" role="button" tabindex="0" aria-label="Boba Snack Bar: Play Boba Pearl Pop" style="cursor:pointer"/>
        <g transform="translate(110, 140)" pointer-events="none">
          <circle cx="0" cy="0" r="7.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
          <path d="M0 -3.5 L1 -1 L3.5 0 L1 1 L0 3.5 L-1 1 L-3.5 0 L-1 -1 Z" fill="#FFFDF7"/>
        </g>
        <g transform="translate(292, 166)" pointer-events="none">
          <circle cx="0" cy="0" r="7.5" fill="#F2B8D8" stroke="${INK}" stroke-width="1.4"/>
          <path d="M0 -3.5 L1 -1 L3.5 0 L1 1 L0 3.5 L-1 1 L-3.5 0 L-1 -1 Z" fill="#FFFDF7"/>
        </g>
        <!-- Origami Paper Plane Hanging Mobile (loft_plane -> paperGlide) -->
        <g class="room-game-prop loft-plane-prop" transform="translate(204, 200)" data-action="furniture-game" data-game-id="paperGlide" data-prop-id="loft_plane" role="button" tabindex="0" aria-label="Origami Paper Plane: Play Paper Plane Breeze" style="cursor:pointer">
          <rect x="-28" y="-22" width="56" height="40" fill="transparent"/>
          <!-- Dotted flight loop trail & brass pin -->
          <path d="M-24 10 Q-14 -4 -4 3 Q4 8 10 -2" fill="none" stroke="#FFF4D6" stroke-width="1.5" stroke-dasharray="3 3" stroke-linecap="round" opacity="0.85"/>
          <circle cx="-24" cy="10" r="2.2" fill="#FFE27A" stroke="${INK}" stroke-width="1.1"/>
          <!-- Crisp hand-inked cream & rose origami paper plane -->
          <g transform="translate(6, -3) rotate(-14)">
            <polygon points="-15,4 16,-4 -10,11" fill="#FCE0E6" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
            <polygon points="-15,4 16,-4 -4,-6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
            <path d="M-10 11 L-5 5 L16 -4" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
          </g>
          <g transform="translate(22, -13)" pointer-events="none">
            <circle cx="0" cy="0" r="6.8" fill="#B6E6CE" stroke="${INK}" stroke-width="1.4"/>
            <path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="#FFFDF7"/>
          </g>
        </g>
      </g>
    ` : ''}
    ${embedCounterGiftParcel(state?.counterGift, 174, 114, 0.38)}

    ${petStageShell}

    <!-- 6. Flat rugs & back details strictly BEFORE #room-depth-stage -->
    <g id="room-furniture-stage" class="room-furniture-stage">
      <!--Loft fairy-light canopy & stargazing map detail-->
      <g class="loft-cozy-details" pointer-events="none">
        <path d="M24 62 Q128 84 200 58 Q272 84 376 62" fill="none" stroke="${INK}" stroke-width="1.2" opacity="0.45"/>
        <circle cx="72" cy="70" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1"/>
        <circle cx="128" cy="74" r="3" fill="#FFD2DC" stroke="${INK}" stroke-width="1"/>
        <circle cx="272" cy="74" r="3" fill="#FFF3B2" stroke="${INK}" stroke-width="1"/>
        <circle cx="328" cy="70" r="3" fill="#BCE8FA" stroke="${INK}" stroke-width="1"/>
        <rect x="26" y="102" width="44" height="32" rx="4" fill="#323E66" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="38" cy="114" r="1.8" fill="#FFE680"/>
        <circle cx="52" cy="122" r="2.1" fill="#FFFDF7"/>
        <circle cx="58" cy="111" r="1.5" fill="#FF9EB2"/>
      </g>
      ${renderLivingBouquetSvg(state?.house?.garden?.bouquets?.loft, 146, 146, { roomId: 'loft', interactive: showInteractiveOverlays })}
      ${showInteractiveOverlays ? `
        <!--Brass Stargazing Telescope (loft_telescope)-->
        <g class="room-prop loft-telescope-prop" transform="translate(262, 162)" data-action="room-prop" data-prop-id="loft_telescope" role="button" tabindex="0" aria-label="Stargazing Telescope" style="cursor:pointer">
          <line x1="0" y1="-2" x2="-8" y2="12" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="0" y1="-2" x2="8" y2="12" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
          <g transform="translate(0, -6) rotate(-28)">
            <rect x="-12" y="-3" width="24" height="6" rx="2" fill="#E8B85C" stroke="${INK}" stroke-width="1.5"/>
          </g>
        </g>
        <!--Bedside Crescent Moon Lamp (toggles room dim)-->
        <g class="room-prop loft-moon-lamp-prop" transform="translate(362, 344)" data-action="toggle-room-dim" role="button" tabindex="0" aria-label="Moon Lamp: Toggle Room Dim" style="cursor:pointer">
          <circle cx="0" cy="-6" r="12" fill="#FFE8A3" fill-opacity="0.34"/>
          <circle cx="0" cy="-6" r="7" fill="${state?.roomDim ? '#FFE08A' : '#FFF8D6'}" stroke="${INK}" stroke-width="1.6"/>
        </g>
        <!--Starry Candy Jar (loft_candy -> candySwap)-->
        <g class="room-game-prop loft-candy-prop" transform="translate(114, 294)" data-action="furniture-game" data-game-id="candySwap" data-prop-id="loft_candy" role="button" tabindex="0" aria-label="Starry Candy Jar: Play Candy Swap" style="cursor:pointer">
          <rect x="-8" y="-10" width="16" height="14" rx="4" fill="#FCE0EC" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="-3" cy="-2" r="2.2" fill="#FFE27A"/><circle cx="3" cy="-1" r="2.2" fill="#9CE0B4"/>
        </g>
      ` : ''}
      <!-- Lower foreground cozy runner rug, glowing floor lantern & vinyl crate -->
      <g class="loft-lower-fg" transform="translate(0, 12)">
        <ellipse cx="200" cy="448" rx="116" ry="15" fill="#E8D8F2" stroke="${INK}" stroke-width="2" stroke-dasharray="6 4" pointer-events="none"/>
        <circle cx="52" cy="438" r="15" fill="#FFE8A3" stroke="${INK}" stroke-width="1.8" pointer-events="none"/>
        <circle cx="52" cy="438" r="24" fill="#FFE88A" fill-opacity="0.22" pointer-events="none"/>
        <g data-action="tap-jukebox" role="button" tabindex="0" aria-label="Vinyl Record Crate: Open Jukebox" style="cursor:pointer">
          <rect x="316" y="424" width="48" height="28" rx="6" fill="#B87E52" stroke="${INK}" stroke-width="1.8"/>
          <line x1="326" y1="424" x2="326" y2="412" stroke="#F4A8B8" stroke-width="4" stroke-linecap="round"/>
          <line x1="338" y1="424" x2="338" y2="410" stroke="#9CE3E6" stroke-width="4" stroke-linecap="round"/>
          <line x1="350" y1="424" x2="350" y2="414" stroke="#FFE680" stroke-width="4" stroke-linecap="round"/>
        </g>
      </g>
    </g>

    <!-- 6a. Chalk anchors (Decor mode only, above furniture and below avatars) -->
    ${chalkAnchorsMarkup}

    <!-- 7. Y-SORTED DEPTH STAGE: Avatars smoothly pass behind & in front of cloud cushion & bed! -->
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 354,
        markup: `<g class="depth-furniture-prop room-game-prop loft-cloud-prop" data-depth-y="354" transform="translate(68, 344)" ${showInteractiveOverlays ? 'data-action="furniture-game" data-game-id="cloudHop" data-prop-id="loft_cloud" role="button" tabindex="0" aria-label="Cloud Pillow Stack: Play Cloud Hop Bunny" style="cursor:pointer"' : 'pointer-events="none"'}>
          <rect x="-28" y="-28" width="56" height="48" fill="transparent"/>
          <ellipse cx="0" cy="12" rx="25" ry="7.5" fill="${SHADOW}"/>
          <path d="M-22 8 C-25 0 -17 -6 -8 -5 C-2 -11 10 -11 15 -4 C23 -4 26 4 21 10 C15 14 -15 14 -22 8 Z" fill="#BCE4FA" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M-16 0 C-18 -7 -10 -12 -3 -10 C2 -16 12 -15 15 -9 C21 -8 21 -1 16 2 C9 5 -9 5 -16 0 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
          <ellipse cx="-4" cy="-16" rx="2.6" ry="5.5" transform="rotate(-16 -4 -16)" fill="#FFF4E8" stroke="${INK}" stroke-width="1.4"/>
          <ellipse cx="4" cy="-16" rx="2.6" ry="5.5" transform="rotate(16 4 -16)" fill="#FFF4E8" stroke="${INK}" stroke-width="1.4"/>
          <circle cx="0" cy="-10" r="6" fill="#FFF9F0" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="-2.1" cy="-10.2" r="0.95" fill="${INK}"/>
          <circle cx="2.1" cy="-10.2" r="0.95" fill="${INK}"/>
          <circle cx="-3.6" cy="-8.8" r="1.2" fill="#FF9EB2" opacity="0.8"/>
          <circle cx="3.6" cy="-8.8" r="1.2" fill="#FF9EB2" opacity="0.8"/>
          ${showInteractiveOverlays ? `<g transform="translate(18, -15)" pointer-events="none"><circle cx="0" cy="0" r="7" fill="#A8E0FA" stroke="${INK}" stroke-width="1.4"/><path d="M0 -3.2 L0.9 -0.9 L3.2 0 L0.9 0.9 L0 3.2 L-0.9 0.9 L-3.2 0 L-0.9 -0.9 Z" fill="#FFFDF7"/></g>` : ''}
        </g>`,
      },
      {
        depthY: 372,
        markup: `<g class="depth-furniture-prop" data-depth-y="372">
          ${wrapSpot('loft_bed', renderLoftSpotArt('loft_bed', tiers.loft_bed, mode, uid, loftState))}
          ${showInteractiveOverlays ? `<rect x="156" y="330" width="176" height="62" rx="16" fill="transparent" data-action="sit-seat" data-seat-id="seat_loft_bed" role="button" tabindex="0" aria-label="Sit on Loft Bed" style="cursor:pointer"/>` : ''}
          ${showInteractiveOverlays ? `<g class="room-game-prop loft-chess-prop" transform="translate(122, 392)" data-action="furniture-game" data-game-id="cozyChess" data-prop-id="loft_chess" role="button" tabindex="0" aria-label="Loft Game Trunk: Play Pastry Chess" style="cursor:pointer">
            <rect x="-15" y="-6" width="30" height="14" rx="3" fill="#DFAA74" stroke="${INK}" stroke-width="1.6"/>
            <rect x="-9" y="-9" width="18" height="6" rx="1.2" fill="#FFF8EC" stroke="${INK}" stroke-width="1.1"/>
            <rect x="-9" y="-9" width="4.5" height="3" fill="#8C5B3E"/><rect x="0" y="-9" width="4.5" height="3" fill="#8C5B3E"/>
          </g>` : ''}
        </g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- 8. GPU-composited Studio Ghibli Loft living atmosphere layer -->
    <g class="room-atmosphere-fx loft-atmosphere-fx" pointer-events="none">
      ${loftStars
        .map(
          ([sx, sy, sc, cls]) => `
          <g transform="translate(${sx}, ${sy}) scale(${sc})">
            <g class="${cls}">
              <path d="M0 -6 C0.9 -2 2 -0.9 6 0 C2 0.9 0.9 2 0 6 C-0.9 2 -2 0.9 -6 0 C-2 -0.9 -0.9 -2 0 -6 Z" fill="#FFF8D2"/>
            </g>
          </g>`
        )
        .join('')}
      ${loftAmberMotes
        .map(
          ([mx, my, r, cls]) => `
          <g transform="translate(${mx}, ${my})">
            <g class="${cls}">
              <circle cx="0" cy="0" r="${(r * 2.5).toFixed(1)}" fill="#FFE084" fill-opacity="0.24"/>
              <circle cx="0" cy="0" r="${r}" fill="#FFF1B8"/>
            </g>
          </g>`
        )
        .join('')}
    </g>
  `;
}

// ============================================================================
// 6. EXTRA SPOT THUMBNAILS (110x86 Sticker Cards for patio_* & loft_*)
// ============================================================================

const EXTRA_THUMB_FRAMING = {
  patio_pergola: { cx: 200, cy: 76, scale: 0.27 },
  patio_swing: { cx: 114, cy: 206, scale: 0.43 },
  patio_pond: { cx: 318, cy: 282, scale: 0.49 },
  patio_picnic: { cx: 158, cy: 360, scale: 0.43 },
  loft_skylight: { cx: 204, cy: 98, scale: 0.43 },
  loft_shelf: { cx: 70, cy: 186, scale: 0.48 },
  loft_vinyl: { cx: 334, cy: 202, scale: 0.51 },
  loft_bed: { cx: 244, cy: 346, scale: 0.39 },
};

export function renderExtraSpotThumbnail(spotId, tier = 0) {
  const safeTier = clampTier(tier);
  const uid = nextUid(`th-${spotId}`);
  const frame = EXTRA_THUMB_FRAMING[spotId] || EXTRA_THUMB_FRAMING.patio_swing;
  const tx = (55 - frame.cx * frame.scale).toFixed(2);
  const ty = (43 - frame.cy * frame.scale).toFixed(2);

  let art = '';
  if (String(spotId).startsWith('patio_')) {
    art = renderGardenSpotArt(spotId, safeTier, 'day', uid);
  } else if (String(spotId).startsWith('loft_')) {
    const sampleState = {
      roomStyles: { loft: { skyId: 'sky_meadow' } },
      ownedPlushies:
        safeTier >= 2
          ? ['plush_toast_bunny', 'plush_matcha_frog', 'plush_sleepy_duck', 'plush_croissant_cat']
          : ['plush_toast_bunny', 'plush_matcha_frog'],
      activeTrackId: safeTier >= 1 ? 'track_lullaby' : 'track_none',
    };
    art = renderLoftSpotArt(spotId, safeTier, 'day', uid, sampleState);
  }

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
