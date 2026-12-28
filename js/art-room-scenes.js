// Honeycrumb Nook v2: Garden Patio, Starlight Attic Loft, Sky Views,
// Wallpaper & Flooring Surfaces, Swatches, and Extra Spot Thumbnails.
// Hand-inked storybook gouache aesthetic with warm #4A352A espresso outlines.
// Strict Rules: Pure printable ASCII only (zero em-dashes, en-dashes, or emojis).

import { WALLPAPERS, FLOORINGS, SKY_VIEWS, CLAW_PLUSHIES } from './catalog.js';
import { renderPlushieShelfItemSVG } from './minigames-extra.js';
import { renderCounterGiftParcelSVG } from './rewards.js';

const INK = '#4A352A';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';
const SHADOW = 'rgba(74,53,42,0.15)';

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
          ? `<g class="hcr-unread-badge" pointer-events="none" transform="translate(9, -12)">
               <circle cx="0" cy="0" r="7.5" fill="#FFE494" fill-opacity="0.45"/>
               <circle cx="0" cy="0" r="4.2" fill="#FFE072" stroke="${INK}" stroke-width="1.5"/>
               <circle cx="-1.1" cy="-1.2" r="1.1" fill="${CREAM_HI}"/>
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
    day: ['#B4DDF6', '#DCF1FC', '#FFF7E0'],
    golden: ['#E8967B', '#F7C182', '#FEE8A9'],
    dusk: ['#242F52', '#464373', '#7A5E83'],
  },
  sky_sakura: {
    day: ['#F7DCE9', '#FBEAF2', '#FFF5EC'],
    golden: ['#EC9992', '#F8C1A2', '#FFE8BE'],
    dusk: ['#29294F', '#524071', '#886189'],
  },
  sky_harbor: {
    day: ['#9DD0F4', '#CEEAFB', '#F4FAFF'],
    golden: ['#E38D76', '#F6BE82', '#FDE7AA'],
    dusk: ['#1E294A', '#37446E', '#596488'],
  },
  sky_rainy: {
    day: ['#88A3B8', '#AFC5D4', '#D7E3EA'],
    golden: ['#7A7B96', '#B79C9A', '#E5C09B'],
    dusk: ['#222B43', '#364361', '#4E5F7B'],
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
          <g class="hcr-star-${cls}" transform="translate(${px(sx)}, ${py(sy)}) scale(${f1(s * (i % 2 === 0 ? 0.9 : 0.7))})">
            <path d="M0 -4.5 C0.6 -1.5 1.5 -0.6 4.5 0 C1.5 0.6 0.6 1.5 0 4.5 C-0.6 1.5 -1.5 0.6 -4.5 0 C-1.5 -0.6 -0.6 -1.5 0 -4.5 Z" fill="${i % 2 === 0 ? '#FFF7D4' : '#FFE699'}"/>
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

function renderCloud(cx, cy, scale, fill, stroke, cls) {
  return `
    <g transform="translate(${f1(cx)}, ${f1(cy)}) scale(${f1(scale)})">
      <g class="${cls}">
        <path d="M-22 6 C-26 6 -27 1 -21 -1 C-19 -8 -10 -11 -3 -7 C3 -13 15 -12 18 -3 C24 -2 25 5 19 6 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round"/>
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
  const skyFile = safeSky.replace('_', '-');
  const mode = normLighting(lighting);
  const { x, y, w, h } = normBounds(bounds, { x: 148, y: 32, w: 136, h: 148 });
  const id = nextUid('sky');
  const [c0, c1, c2] = SKY_PALETTES[safeSky][mode];
  const px = (t) => f1(x + w * t);
  const py = (t) => f1(y + h * t);
  const sc = Math.max(0.55, Math.min(1.25, Math.min(w / 145, h / 115)));
  const transparentBg = Boolean(opts?.transparentBg);
  const imageOpacity = Number.isFinite(Number(opts?.imageOpacity)) ? Number(opts.imageOpacity) : 0.88;

  let sceneBody = '';

  if (safeSky === 'sky_meadow') {
    const hillBack = mode === 'dusk' ? '#3B4D5F' : mode === 'golden' ? '#C4BA7B' : '#BED9A8';
    const hillFore = mode === 'dusk' ? '#2C3D4D' : mode === 'golden' ? '#A59E62' : '#9BC383';
    const cloudFill = mode === 'golden' ? '#FFD3B6' : CREAM_HI;
    const cloudStroke = mode === 'golden' ? '#D68B72' : '#A8C6D6';
    const winLit = mode === 'dusk' ? '#FFE494' : mode === 'golden' ? '#FFE9A3' : '#FFF7DC';
    const millX = x + w * 0.73;
    const millY = y + h * 0.76;

    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 6)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.25, y + h * 0.3, sc * 0.95, cloudFill, cloudStroke, 'hcr-cloud-a') : ''}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.68, y + h * 0.4, sc * 0.78, cloudFill, cloudStroke, 'hcr-cloud-b') : ''}
      <!-- Rolling clover hills -->
      <path d="M${px(0)} ${py(0.8)} Q${px(0.28)} ${py(0.64)} ${px(0.56)} ${py(0.76)} Q${px(0.8)} ${py(0.66)} ${px(1)} ${py(0.78)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillBack}" stroke="${INK}" stroke-width="1.3" stroke-opacity="0.35"/>
      <!-- Distant cottage windmill & wooden rail fence -->
      <g transform="translate(${f1(millX)}, ${f1(millY)}) scale(${f1(sc * 0.78)})">
        <path d="M-9 2 L-6 -20 L6 -20 L9 2 Z" fill="${mode === 'dusk' ? '#525E76' : '#F6E7D1'}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M-8 -19 L0 -28 L8 -19 Z" fill="${mode === 'dusk' ? '#6D546A' : '#D97C67'}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="-2.5" y="-12" width="5" height="6" rx="2" fill="${winLit}" stroke="${INK}" stroke-width="1.2"/>
        <g transform="translate(0, -19)">
          <line x1="-14" y1="-12" x2="14" y2="12" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <line x1="14" y1="-12" x2="-14" y2="12" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="2.6" fill="#E6B26B" stroke="${INK}" stroke-width="1.4"/>
        </g>
      </g>
      <!-- Tiny meadow fence posts along left slope -->
      <g stroke="${mode === 'dusk' ? '#5C657C' : '#C89B6E'}" stroke-width="${f1(1.8 * sc)}" stroke-linecap="round">
        <line x1="${px(0.1)}" y1="${py(0.84)}" x2="${px(0.36)}" y2="${py(0.81)}"/>
        <line x1="${px(0.14)}" y1="${py(0.79)}" x2="${px(0.14)}" y2="${py(0.89)}"/>
        <line x1="${px(0.24)}" y1="${py(0.78)}" x2="${px(0.24)}" y2="${py(0.88)}"/>
        <line x1="${px(0.34)}" y1="${py(0.77)}" x2="${px(0.34)}" y2="${py(0.87)}"/>
      </g>
      <!-- Foreground clover hill -->
      <path d="M${px(0)} ${py(0.88)} Q${px(0.34)} ${py(0.78)} ${px(0.68)} ${py(0.87)} Q${px(0.86)} ${py(0.82)} ${px(1)} ${py(0.89)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${hillFore}"/>
      ${
        mode === 'dusk'
          ? `
        <g class="hcr-firefly-a"><circle cx="${px(0.24)}" cy="${py(0.76)}" r="4.5" fill="#FFE494" fill-opacity="0.34"/><circle cx="${px(0.24)}" cy="${py(0.76)}" r="1.7" fill="#FFF6BF"/></g>
        <g class="hcr-firefly-b"><circle cx="${px(0.56)}" cy="${py(0.72)}" r="5" fill="#FFE494" fill-opacity="0.34"/><circle cx="${px(0.56)}" cy="${py(0.72)}" r="1.8" fill="#FFF6BF"/></g>
        <g class="hcr-firefly-c"><circle cx="${px(0.82)}" cy="${py(0.82)}" r="4.2" fill="#FFE494" fill-opacity="0.32"/><circle cx="${px(0.82)}" cy="${py(0.82)}" r="1.5" fill="#FFF6BF"/></g>
      `
          : `
        <circle cx="${px(0.18)}" cy="${py(0.92)}" r="2" fill="${CREAM_HI}"/>
        <circle cx="${px(0.42)}" cy="${py(0.89)}" r="1.8" fill="#FFF0A6"/>
        <circle cx="${px(0.66)}" cy="${py(0.93)}" r="1.9" fill="#F8BEC6"/>
        <circle cx="${px(0.86)}" cy="${py(0.9)}" r="1.7" fill="${CREAM_HI}"/>
      `
      }
    `;
  } else if (safeSky === 'sky_sakura') {
    const ridgeBack = mode === 'dusk' ? '#493D64' : mode === 'golden' ? '#CFA0A8' : '#E2C3D4';
    const ridgeFore = mode === 'dusk' ? '#363653' : mode === 'golden' ? '#B39B7E' : '#C1D4B0';
    const bark = mode === 'dusk' ? '#46333D' : '#6F4C42';
    const petalA = mode === 'dusk' ? '#EBA9BE' : '#FFB7C5';
    const petalB = mode === 'dusk' ? '#F6CAD8' : '#FFD9E3';
    const petalC = mode === 'dusk' ? '#FFF0F5' : '#FFF3F6';

    const blossom = (bx, by, r) => `
      <g transform="translate(${f1(bx)}, ${f1(by)})">
        <circle cx="${f1(-r * 0.55)}" cy="${f1(-r * 0.25)}" r="${f1(r * 0.55)}" fill="${petalA}"/>
        <circle cx="${f1(r * 0.55)}" cy="${f1(-r * 0.25)}" r="${f1(r * 0.55)}" fill="${petalB}"/>
        <circle cx="${f1(-r * 0.35)}" cy="${f1(r * 0.45)}" r="${f1(r * 0.52)}" fill="${petalB}"/>
        <circle cx="${f1(r * 0.35)}" cy="${f1(r * 0.45)}" r="${f1(r * 0.52)}" fill="${petalA}"/>
        <circle cx="0" cy="${f1(-r * 0.58)}" r="${f1(r * 0.52)}" fill="${petalC}"/>
        <circle cx="0" cy="0" r="${f1(r * 0.26)}" fill="#FFE38A"/>
      </g>
    `;

    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      <!-- Distant misty sakura park ridges -->
      <path d="M${px(0)} ${py(0.76)} Q${px(0.32)} ${py(0.62)} ${px(0.64)} ${py(0.74)} Q${px(0.84)} ${py(0.66)} ${px(1)} ${py(0.75)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${ridgeBack}"/>
      <path d="M${px(0)} ${py(0.86)} Q${px(0.35)} ${py(0.76)} ${px(0.7)} ${py(0.86)} Q${px(0.88)} ${py(0.81)} ${px(1)} ${py(0.87)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${ridgeFore}"/>
      <!-- Left cherry blossom branch -->
      <path d="M${px(-0.02)} ${py(0.28)} Q${px(0.18)} ${py(0.24)} ${px(0.36)} ${py(0.38)} M${px(0.15)} ${py(0.27)} Q${px(0.22)} ${py(0.15)} ${px(0.31)} ${py(0.14)}" fill="none" stroke="${bark}" stroke-width="${f1(3.8 * sc)}" stroke-linecap="round"/>
      <path d="M${px(-0.02)} ${py(0.28)} Q${px(0.18)} ${py(0.24)} ${px(0.36)} ${py(0.38)}" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Right cherry blossom branch -->
      <path d="M${px(1.02)} ${py(0.22)} Q${px(0.82)} ${py(0.26)} ${px(0.66)} ${py(0.36)} M${px(0.86)} ${py(0.24)} Q${px(0.78)} ${py(0.14)} ${px(0.7)} ${py(0.15)}" fill="none" stroke="${bark}" stroke-width="${f1(3.6 * sc)}" stroke-linecap="round"/>
      <!-- Gouache blossom puffs -->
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
    const seaTop = mode === 'dusk' ? '#2A3B5E' : mode === 'golden' ? '#7D9AA9' : '#73B6DD';
    const seaBot = mode === 'dusk' ? '#1E2B47' : mode === 'golden' ? '#607F91' : '#589CC6';
    const landFill = mode === 'dusk' ? '#384659' : mode === 'golden' ? '#9E9364' : '#9BC182';
    const waveCol = mode === 'dusk' ? '#8CA4C9' : mode === 'golden' ? '#FDE4A6' : '#EBF7FF';
    const lhX = x + w * 0.8;
    const lhY = y + h * 0.69;
    const boatX = x + w * 0.32;
    const boatY = y + h * 0.78;

    sceneBody = `
      ${renderSkyCelestials(mode, x, y, w, h, 5)}
      ${mode !== 'dusk' ? renderCloud(x + w * 0.24, y + h * 0.24, sc * 0.85, mode === 'golden' ? '#FFD6B8' : CREAM_HI, mode === 'golden' ? '#D68D73' : '#9EC3DB', 'hcr-cloud-a') : ''}
      <!-- Sea horizon band -->
      <rect x="${f1(x)}" y="${py(0.68)}" width="${f1(w)}" height="${f1(h * 0.34)}" fill="${seaTop}"/>
      <rect x="${f1(x)}" y="${py(0.84)}" width="${f1(w)}" height="${f1(h * 0.18)}" fill="${seaBot}"/>
      <line x1="${f1(x)}" y1="${py(0.68)}" x2="${f1(x + w)}" y2="${py(0.68)}" stroke="${INK}" stroke-width="1.3" stroke-opacity="0.45"/>
      <!-- Shimmering sea wave glints -->
      <g stroke="${waveCol}" stroke-width="${f1(1.6 * sc)}" stroke-linecap="round" opacity="0.72">
        <line x1="${px(0.12)}" y1="${py(0.75)}" x2="${px(0.24)}" y2="${py(0.75)}"/>
        <line x1="${px(0.46)}" y1="${py(0.73)}" x2="${px(0.62)}" y2="${py(0.73)}"/>
        <line x1="${px(0.18)}" y1="${py(0.87)}" x2="${px(0.36)}" y2="${py(0.87)}"/>
        <line x1="${px(0.52)}" y1="${py(0.91)}" x2="${px(0.72)}" y2="${py(0.91)}"/>
      </g>
      <!-- Rocky coastal headland on right -->
      <path d="M${px(0.64)} ${py(0.75)} Q${px(0.76)} ${py(0.63)} ${px(1)} ${py(0.68)} L${px(1)} ${py(0.8)} Q${px(0.8)} ${py(0.82)} ${px(0.64)} ${py(0.75)} Z" fill="${landFill}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Striped coastal lighthouse -->
      <g transform="translate(${f1(lhX)}, ${f1(lhY)}) scale(${f1(sc * 0.88)})">
        ${
          mode === 'dusk' || mode === 'golden'
            ? `<polygon points="0,-24 -68,-38 -68,-8" fill="#FFE494" fill-opacity="${mode === 'dusk' ? '0.32' : '0.2'}"/>
               <circle cx="0" cy="-24" r="12" fill="#FFE494" fill-opacity="${mode === 'dusk' ? '0.5' : '0.28'}"/>`
            : ''
        }
        <path d="M-7 2 L-5 -20 L5 -20 L7 2 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M-6 -6 L6 -6 L5.5 -12 L-5.5 -12 Z" fill="#E36F63"/>
        <path d="M-7 2 L-5 -20 L5 -20 L7 2 Z" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="-6.5" y="-22" width="13" height="2.8" rx="1" fill="${INK}"/>
        <rect x="-4" y="-28" width="8" height="6" rx="1.5" fill="#FFE68E" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-6 -28 L0 -34 L6 -28 Z" fill="#E36F63" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      </g>
      <!-- Tiny bobbing sailboat -->
      <g transform="translate(${f1(boatX)}, ${f1(boatY)}) scale(${f1(sc * 0.85)})">
        <g class="hcr-cloud-b">
          <path d="M-11 0 L11 0 L7 6 L-7 6 Z" fill="#D58663" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
          <line x1="0" y1="0" x2="0" y2="-18" stroke="${INK}" stroke-width="1.6"/>
          <path d="M0 -17 L10 -3 L0 -3 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M-1 -14 L-8 -3 L-1 -3 Z" fill="#FDE9C4" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
          ${mode === 'dusk' ? '<circle cx="0" cy="-2" r="2.2" fill="#FFE494"/>' : ''}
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
  } else {
    // sky_rainy: Rainy Lantern Town
    const cloudA = mode === 'dusk' ? '#3A4663' : mode === 'golden' ? '#958B9E' : '#9CB1C2';
    const cloudB = mode === 'dusk' ? '#2E3A54' : mode === 'golden' ? '#847B91' : '#859DB0';
    const pineFill = mode === 'dusk' ? '#243045' : mode === 'golden' ? '#585A6C' : '#657F8B';
    const roofFill = mode === 'dusk' ? '#323A52' : mode === 'golden' ? '#6D5B65' : '#6D7E8F';
    const rainCol = mode === 'dusk' ? '#C7DAF2' : '#EEF6FC';
    const lampAlpha = mode === 'dusk' ? '0.6' : mode === 'golden' ? '0.42' : '0.3';

    sceneBody = `
      <!-- Layered cozy rainclouds -->
      ${renderCloud(x + w * 0.24, y + h * 0.22, sc * 1.15, cloudA, INK, 'hcr-cloud-a')}
      ${renderCloud(x + w * 0.7, y + h * 0.26, sc * 1.1, cloudB, INK, 'hcr-cloud-b')}
      <!-- Misty pine ridge -->
      <path d="M${px(0)} ${py(0.76)} L${px(0.1)} ${py(0.6)} L${px(0.2)} ${py(0.74)} L${px(0.32)} ${py(0.58)} L${px(0.44)} ${py(0.74)} L${px(0.58)} ${py(0.6)} L${px(0.72)} ${py(0.74)} L${px(0.86)} ${py(0.57)} L${px(1)} ${py(0.74)} L${px(1)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${pineFill}"/>
      <!-- Cozy lantern town rooftops along lower silhouette -->
      <path d="M${px(0)} ${py(0.84)} L${px(0.16)} ${py(0.74)} L${px(0.34)} ${py(0.84)} L${px(0.34)} ${py(1)} L${px(0)} ${py(1)} Z" fill="${roofFill}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M${px(0.46)} ${py(0.86)} L${px(0.64)} ${py(0.72)} L${px(0.84)} ${py(0.86)} L${px(0.84)} ${py(1)} L${px(0.46)} ${py(1)} Z" fill="${roofFill}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <!-- Warm glowing amber town windows & hanging lanterns -->
      <circle cx="${px(0.16)}" cy="${py(0.89)}" r="${f1(11 * sc)}" fill="#FFE494" fill-opacity="${lampAlpha}"/>
      <rect x="${px(0.13)}" y="${py(0.85)}" width="${f1(w * 0.06)}" height="${f1(h * 0.08)}" rx="1.5" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="${px(0.64)}" cy="${py(0.88)}" r="${f1(12 * sc)}" fill="#FFE494" fill-opacity="${lampAlpha}"/>
      <rect x="${px(0.6)}" y="${py(0.84)}" width="${f1(w * 0.08)}" height="${f1(h * 0.08)}" rx="1.5" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="${px(0.38)}" cy="${py(0.88)}" r="${f1(8 * sc)}" fill="#FFE494" fill-opacity="${lampAlpha}"/>
      <circle cx="${px(0.38)}" cy="${py(0.88)}" r="${f1(3 * sc)}" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="${px(0.89)}" cy="${py(0.87)}" r="${f1(8 * sc)}" fill="#FFE494" fill-opacity="${lampAlpha}"/>
      <circle cx="${px(0.89)}" cy="${py(0.87)}" r="${f1(3 * sc)}" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
      <!-- Soft diagonal silver rain streaks -->
      <g stroke="${rainCol}" stroke-width="1.3" stroke-linecap="round" opacity="0.62">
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
      <ellipse cx="${px(0.29)}" cy="${py(0.46)}" rx="1.6" ry="2.6" fill="${CREAM_HI}" opacity="0.72" class="hcr-mote-a"/>
      <ellipse cx="${px(0.61)}" cy="${py(0.38)}" rx="1.5" ry="2.4" fill="${CREAM_HI}" opacity="0.68" class="hcr-mote-b"/>
      <ellipse cx="${px(0.79)}" cy="${py(0.62)}" rx="1.4" ry="2.2" fill="#FFE8A3" opacity="0.62" class="hcr-mote-c"/>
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
      ${imageOpacity > 0 ? `<image href="./assets/skies/${skyFile}.webp" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" preserveAspectRatio="xMidYMid slice" opacity="${imageOpacity}" style="pointer-events:none"/>` : ''}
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
    patternDef = `
      <pattern id="${id}-pat" width="44" height="44" patternUnits="userSpaceOnUse">
        <rect width="44" height="44" fill="${p}"/>
        <path d="M12 34 Q18 22 28 11" fill="none" stroke="#7BA66A" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="16" cy="24" rx="5" ry="2.6" transform="rotate(-38 16 24)" fill="${s}" stroke="#6B935B" stroke-width="0.9"/>
        <ellipse cx="23" cy="23" rx="5" ry="2.6" transform="rotate(28 23 23)" fill="${s}" stroke="#6B935B" stroke-width="0.9"/>
        <ellipse cx="24" cy="14" rx="4.5" ry="2.4" transform="rotate(-35 24 14)" fill="#A8C698" stroke="#6B935B" stroke-width="0.9"/>
        <circle cx="34" cy="31" r="2.8" fill="${CREAM_HI}" stroke="#8CB07A" stroke-width="0.9"/>
        <circle cx="34" cy="31" r="1.1" fill="#F2C864"/>
        <circle cx="8" cy="12" r="2.1" fill="${CREAM_HI}" stroke="#8CB07A" stroke-width="0.8"/>
        <circle cx="8" cy="12" r="0.9" fill="#F2C864"/>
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
  } else if (patternKind === 'stripe') {
    patternDef = `
      <pattern id="${id}-pat" width="28" height="28" patternUnits="userSpaceOnUse">
        <rect width="28" height="28" fill="${p}"/>
        <rect x="0" y="0" width="14" height="28" fill="${s}" fill-opacity="0.72"/>
        <line x1="14" y1="0" x2="14" y2="28" stroke="#A6C18F" stroke-width="0.9" stroke-opacity="0.6"/>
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
    patternDef = `
      <pattern id="${id}-pat" width="36" height="36" patternUnits="userSpaceOnUse">
        <rect width="36" height="36" fill="${p}"/>
        <rect x="3" y="3" width="30" height="30" fill="${s}" fill-opacity="0.22"/>
        <line x1="0" y1="0" x2="36" y2="0" stroke="${t}" stroke-width="2.4"/>
        <line x1="0" y1="18" x2="36" y2="18" stroke="${t}" stroke-width="1.4" stroke-opacity="0.72"/>
        <line x1="0" y1="0" x2="0" y2="36" stroke="${t}" stroke-width="2.4"/>
        <line x1="18" y1="0" x2="18" y2="36" stroke="${t}" stroke-width="1.4" stroke-opacity="0.72"/>
        <circle cx="9" cy="9" r="2.1" fill="#F5B4C2" fill-opacity="0.68"/>
      </pattern>
    `;
  } else if (patternKind === 'starry') {
    patternDef = `
      <pattern id="${id}-pat" width="54" height="54" patternUnits="userSpaceOnUse">
        <rect width="54" height="54" fill="${p}"/>
        <path d="M12 16 L28 11 L40 24" fill="none" stroke="${s}" stroke-width="0.8" stroke-dasharray="2 3" stroke-opacity="0.45"/>
        <path d="M12 12 C12.5 14.5 13.5 15.5 16 16 C13.5 16.5 12.5 17.5 12 20 C11.5 17.5 10.5 16.5 8 16 C10.5 15.5 11.5 14.5 12 12 Z" fill="${s}"/>
        <circle cx="28" cy="11" r="1.4" fill="#FFF7D4"/>
        <circle cx="40" cy="24" r="1.6" fill="${s}"/>
        <path d="M25 36 A4.5 4.5 0 0 1 20 30 A5 5 0 1 0 27 36 Z" fill="${s}" fill-opacity="0.9"/>
        <circle cx="44" cy="43" r="1.2" fill="#FFF7D4" fill-opacity="0.85"/>
        <circle cx="9" cy="42" r="1.1" fill="${s}" fill-opacity="0.75"/>
      </pattern>
    `;
  } else {
    // wainscot (wall_honey_plaster): warm sunlit cottage plaster
    // Show sage wainscot preview band on compact swatches (h <= 96); full rooms draw their own lower molding.
    const showBand = h <= 96;
    const railY = y + h * 0.66;
    const panelH = Math.max(8, h * 0.34);
    const slats = [];
    if (showBand) {
      for (let sx = x + 16; sx < x + w; sx += 18) {
        slats.push(`<line x1="${f1(sx)}" y1="${f1(railY)}" x2="${f1(sx)}" y2="${f1(y + h)}"/>`);
      }
    }
    overlay = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${p}"/>
      <rect x="${f1(x)}" y="${f1(y + h * 0.55)}" width="${f1(w)}" height="${f1(h * 0.45)}" fill="#F9EBD2" fill-opacity="0.48"/>
      <circle cx="${f1(x + w * 0.14)}" cy="${f1(y + h * 0.28)}" r="1.4" fill="#E6D2B8" opacity="0.55"/>
      <circle cx="${f1(x + w * 0.44)}" cy="${f1(y + h * 0.22)}" r="1.5" fill="#E6D2B8" opacity="0.48"/>
      <circle cx="${f1(x + w * 0.78)}" cy="${f1(y + h * 0.34)}" r="1.3" fill="#E6D2B8" opacity="0.52"/>
      ${
        showBand
          ? `
        <rect x="${f1(x)}" y="${f1(railY)}" width="${f1(w)}" height="${f1(panelH)}" fill="${s}"/>
        <g stroke="#AEC3A1" stroke-width="1.5">${slats.join('')}</g>
        <rect x="${f1(x)}" y="${f1(railY - 3)}" width="${f1(w)}" height="5" fill="#FFF4E2" stroke="${INK}" stroke-width="1.5"/>`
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
      // Nordic cream birch herringbone parquet
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${p}"/>
        <polygon points="${px(0.14)},${py(0)} ${px(0.32)},${py(0)} ${px(0.24)},${py(1)} ${px(0.02)},${py(1)}" fill="${s}" opacity="0.45"/>
        <polygon points="${px(0.52)},${py(0)} ${px(0.7)},${py(0)} ${px(0.78)},${py(1)} ${px(0.54)},${py(1)}" fill="${s}" opacity="0.42"/>
        <g stroke="#CBB99E" stroke-width="1.35" stroke-linecap="round" opacity="0.72">
          ${[0.12, 0.28, 0.44, 0.6, 0.76, 0.92]
            .map(
              (u) =>
                `<line x1="${px(u)}" y1="${py(0)}" x2="${px((u - 0.5) * 1.28 + 0.5)}" y2="${py(1)}"/>`
            )
            .join('')}
          ${[0.18, 0.36, 0.56, 0.78]
            .map(
              (v) =>
                `<path d="M${px(0)} ${py(v)} L${px(0.16)} ${py(v + 0.07)} L${px(0.34)} ${py(v)} L${px(0.5)} ${py(v + 0.07)} L${px(0.68)} ${py(v)} L${px(0.84)} ${py(v + 0.07)} L${px(1)} ${py(v)}" fill="none"/>`
            )
            .join('')}
        </g>
      `;
    }
  } else if (cfg.pattern === 'cobble') {
    const stones = [
      [0.11, 0.14, 0.09, 0.08, '#EAE3D5'],
      [0.31, 0.13, 0.1, 0.08, '#DFD8CA'],
      [0.52, 0.15, 0.1, 0.08, '#E7E0D1'],
      [0.73, 0.13, 0.1, 0.08, '#D5CEBE'],
      [0.91, 0.15, 0.08, 0.08, '#E5DEC9'],
      [0.06, 0.37, 0.09, 0.09, '#D8D1C2'],
      [0.23, 0.39, 0.11, 0.09, '#EBE4D6'],
      [0.45, 0.38, 0.11, 0.09, '#DCD5C7'],
      [0.67, 0.4, 0.11, 0.09, '#EAE3D5'],
      [0.88, 0.38, 0.1, 0.09, '#D6CEBE'],
      [0.14, 0.65, 0.12, 0.1, '#E7E0D1'],
      [0.37, 0.67, 0.12, 0.1, '#DAD2C3'],
      [0.6, 0.66, 0.12, 0.1, '#EBE4D6'],
      [0.83, 0.68, 0.12, 0.1, '#DED7C8'],
      [0.08, 0.91, 0.12, 0.09, '#DCD5C7'],
      [0.31, 0.92, 0.13, 0.09, '#EAE3D5'],
      [0.56, 0.91, 0.13, 0.09, '#D8D0C0'],
      [0.81, 0.92, 0.14, 0.09, '#E8E1D3'],
    ];
    floorBody = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${s}"/>
      ${stones
        .map(
          ([ux, uy, rx, ry, col]) => `
          <rect x="${px(ux - rx)}" y="${py(uy - ry)}" width="${f1(w * rx * 2)}" height="${f1(h * ry * 2)}" rx="${f1(Math.min(w, h) * 0.08)}" fill="${col}" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
          <path d="M${px(ux - rx * 0.55)} ${py(uy - ry * 0.35)} L${px(ux + rx * 0.35)} ${py(uy - ry * 0.35)}" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>`
        )
        .join('')}
      <!-- Soft velvet moss tufts tucked in seams -->
      <circle cx="${px(0.2)}" cy="${py(0.26)}" r="3.2" fill="#77A35E"/>
      <circle cx="${px(0.62)}" cy="${py(0.27)}" r="3.5" fill="#6F9A56"/>
      <circle cx="${px(0.49)}" cy="${py(0.54)}" r="3.6" fill="#77A35E"/>
      <circle cx="${px(0.76)}" cy="${py(0.81)}" r="3.4" fill="#6F9A56"/>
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
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${p}"/>
      <ellipse cx="${px(0.25)}" cy="${py(0.32)}" rx="${f1(w * 0.24)}" ry="${f1(h * 0.18)}" fill="#AED38E" opacity="0.45"/>
      <ellipse cx="${px(0.76)}" cy="${py(0.68)}" rx="${f1(w * 0.26)}" ry="${f1(h * 0.2)}" fill="${s}" opacity="0.3"/>
      ${tufts
        .map(
          ([tx, ty], i) => `
          <g transform="translate(${px(tx)}, ${py(ty)})">
            <circle cx="-3" cy="-2" r="2.7" fill="${s}"/>
            <circle cx="3" cy="-2" r="2.7" fill="${s}"/>
            <circle cx="0" cy="-5.2" r="2.7" fill="#89B86B"/>
            ${
              i % 3 === 0
                ? `<circle cx="7" cy="2" r="2.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.9"/><circle cx="7" cy="2" r="1" fill="#F5CA5C"/>`
                : ''
            }
          </g>`
        )
        .join('')}
    `;
  } else if (cfg.pattern === 'slate') {
    const rows = [0, 0.24, 0.5, 0.78, 1];
    const lines = [];
    for (let i = 1; i < rows.length - 1; i += 1) {
      lines.push(`<line x1="${f1(x)}" y1="${py(rows[i])}" x2="${f1(x + w)}" y2="${py(rows[i])}"/>`);
    }
    floorBody = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${p}"/>
      <polygon points="${px(0)},${py(0.24)} ${px(0.34)},${py(0.24)} ${px(0.28)},${py(0.5)} ${px(0)},${py(0.5)}" fill="#485170"/>
      <polygon points="${px(0.54)},${py(0.5)} ${px(0.86)},${py(0.5)} ${px(0.92)},${py(0.78)} ${px(0.56)},${py(0.78)}" fill="#5E6889"/>
      <g stroke="${s}" stroke-width="2">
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
      <circle cx="${px(0.2)}" cy="${py(0.36)}" r="1.4" fill="#FFE79B" opacity="0.72"/>
      <circle cx="${px(0.68)}" cy="${py(0.62)}" r="1.6" fill="#FFE79B" opacity="0.78"/>
      <circle cx="${px(0.48)}" cy="${py(0.16)}" r="1.2" fill="#FFF7D4" opacity="0.65"/>
      <circle cx="${px(0.84)}" cy="${py(0.88)}" r="1.4" fill="#FFE79B" opacity="0.7"/>
    `;
  } else {
    // oak (floor_warm_oak): honey-oak perspective planks
    floorBody = `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-oak)"/>
      <polygon points="${px(0)},${py(0)} ${px(0.12)},${py(0)} ${px(0)},${py(0.52)}" fill="${s}" opacity="0.34"/>
      <polygon points="${px(0.24)},${py(0)} ${px(0.37)},${py(0)} ${px(0.28)},${py(1)} ${px(0.08)},${py(1)}" fill="#E5B480" opacity="0.34"/>
      <polygon points="${px(0.5)},${py(0)} ${px(0.63)},${py(0)} ${px(0.72)},${py(1)} ${px(0.5)},${py(1)}" fill="${s}" opacity="0.28"/>
      <polygon points="${px(0.76)},${py(0)} ${px(0.89)},${py(0)} ${px(1)},${py(0.64)} ${px(1)},${py(1)} ${px(0.93)},${py(1)}" fill="#E5B480" opacity="0.3"/>
      <g stroke="${GRAIN}" stroke-width="1.45" opacity="0.48" stroke-linecap="round">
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
      <g fill="none" stroke="${GRAIN}" stroke-width="1.25" stroke-linecap="round" opacity="0.44">
        <path d="M${px(0.14)} ${py(0.66)} Q${px(0.2)} ${py(0.64)} ${px(0.25)} ${py(0.66)}"/>
        <path d="M${px(0.56)} ${py(0.48)} Q${px(0.62)} ${py(0.46)} ${px(0.67)} ${py(0.49)}"/>
        <ellipse cx="${px(0.21)}" cy="${py(0.82)}" rx="4.5" ry="1.8"/>
        <ellipse cx="${px(0.84)}" cy="${py(0.42)}" rx="4.2" ry="1.7"/>
      </g>
    `;
  }

  return `
    <defs>
      <clipPath id="${id}-clip">
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>
      </clipPath>
      <linearGradient id="${id}-oak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s}"/>
        <stop offset="45%" stop-color="${p}"/>
        <stop offset="100%" stop-color="#E3B17E"/>
      </linearGradient>
    </defs>
    <g class="floor-surface floor-${cfg.id}" clip-path="url(#${id}-clip)">
      ${floorBody}
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(Math.min(10, h * 0.08))}" fill="${INK}" fill-opacity="0.08"/>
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
      const seams = [];
      const topStep = 64;
      for (let k = -11; k <= 11; k += 1) {
        const tx = cx + k * topStep;
        const bx = cx + (tx - cx) * (1 + (maxY - horizonY) / 360);
        if (k % 2 === 0) {
          const tx2 = tx + topStep;
          const bx2 = cx + (tx2 - cx) * (1 + (maxY - horizonY) / 360);
          seams.push(
            `<polygon points="${f1(tx)},${f1(horizonY)} ${f1(tx2)},${f1(horizonY)} ${f1(bx2)},${f1(maxY)} ${f1(bx)},${f1(maxY)}" fill="${s}" opacity="0.34"/>`
          );
        }
        seams.push(
          `<line x1="${f1(tx)}" y1="${f1(horizonY)}" x2="${f1(bx)}" y2="${f1(maxY)}" stroke="#CBB99E" stroke-width="1.35" opacity="0.7"/>`
        );
      }
      extraDefs = `
        <pattern id="${id}-chev" width="128" height="44" patternUnits="userSpaceOnUse">
          <path d="M0 14 L32 0 L64 14 L96 0 L128 14" fill="none" stroke="#CBB99E" stroke-width="1.3" opacity="0.62"/>
          <path d="M0 36 L32 22 L64 36 L96 22 L128 36" fill="none" stroke="#CBB99E" stroke-width="1.2" opacity="0.5"/>
        </pattern>
      `;
      floorBody = `
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${p}"/>
        ${seams.join('')}
        <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-chev)"/>
      `;
    }
  } else if (cfg.pattern === 'cobble') {
    extraDefs = `
      <pattern id="${id}-cobble" width="200" height="100" patternUnits="userSpaceOnUse">
        <rect width="200" height="100" fill="${s}"/>
        <rect x="6" y="6" width="54" height="36" rx="14" fill="#EAE3D5" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
        <path d="M18 16 L46 16" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
        <rect x="68" y="4" width="60" height="38" rx="15" fill="#DFD8CA" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
        <path d="M82 14 L112 14" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.52"/>
        <rect x="136" y="7" width="58" height="35" rx="14" fill="#E7E0D1" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
        <rect x="-24" y="50" width="56" height="40" rx="15" fill="#D8D1C2" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
        <rect x="38" y="50" width="62" height="42" rx="16" fill="#EBE4D6" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
        <path d="M52 62 L84 62" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
        <rect x="108" y="49" width="60" height="42" rx="15" fill="#DCD5C7" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
        <rect x="176" y="50" width="56" height="40" rx="15" fill="#D8D1C2" stroke="${INK}" stroke-width="1.6" stroke-opacity="0.55"/>
        <circle cx="64" cy="45" r="3.4" fill="#77A35E"/>
        <circle cx="132" cy="46" r="3.1" fill="#6F9A56"/>
        <circle cx="104" cy="94" r="3.5" fill="#77A35E"/>
        <circle cx="32" cy="92" r="2.8" fill="#6F9A56"/>
      </pattern>
    `;
    floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-cobble)"/>`;
  } else if (cfg.pattern === 'clover') {
    extraDefs = `
      <pattern id="${id}-clover" width="200" height="100" patternUnits="userSpaceOnUse">
        <rect width="200" height="100" fill="${p}"/>
        <ellipse cx="52" cy="36" rx="44" ry="22" fill="#AED38E" opacity="0.42"/>
        <ellipse cx="154" cy="74" rx="48" ry="24" fill="${s}" opacity="0.28"/>
        <g transform="translate(28, 26)">
          <circle cx="-3" cy="-2" r="2.7" fill="${s}"/>
          <circle cx="3" cy="-2" r="2.7" fill="${s}"/>
          <circle cx="0" cy="-5.2" r="2.7" fill="#89B86B"/>
          <circle cx="8" cy="2" r="2.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="8" cy="2" r="1" fill="#F5CA5C"/>
        </g>
        <g transform="translate(96, 18)">
          <circle cx="-3" cy="-2" r="2.5" fill="${s}"/>
          <circle cx="3" cy="-2" r="2.5" fill="${s}"/>
          <circle cx="0" cy="-5" r="2.5" fill="#89B86B"/>
        </g>
        <g transform="translate(158, 30)">
          <circle cx="-3" cy="-2" r="2.7" fill="${s}"/>
          <circle cx="3" cy="-2" r="2.7" fill="${s}"/>
          <circle cx="0" cy="-5.2" r="2.7" fill="#89B86B"/>
        </g>
        <g transform="translate(56, 72)">
          <circle cx="-3" cy="-2" r="2.7" fill="${s}"/>
          <circle cx="3" cy="-2" r="2.7" fill="${s}"/>
          <circle cx="0" cy="-5.2" r="2.7" fill="#89B86B"/>
        </g>
        <g transform="translate(132, 78)">
          <circle cx="-3" cy="-2" r="2.6" fill="${s}"/>
          <circle cx="3" cy="-2" r="2.6" fill="${s}"/>
          <circle cx="0" cy="-5.1" r="2.6" fill="#89B86B"/>
          <circle cx="7" cy="2" r="2.4" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="7" cy="2" r="0.95" fill="#F5CA5C"/>
        </g>
      </pattern>
    `;
    floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-clover)"/>`;
  } else if (cfg.pattern === 'slate') {
    extraDefs = `
      <pattern id="${id}-slate" width="240" height="120" patternUnits="userSpaceOnUse">
        <rect width="240" height="120" fill="${p}"/>
        <rect x="0" y="0" width="110" height="58" fill="#485170" opacity="0.65"/>
        <rect x="112" y="60" width="126" height="58" fill="#5E6889" opacity="0.58"/>
        <g stroke="${s}" stroke-width="2">
          <line x1="0" y1="60" x2="240" y2="60"/>
          <line x1="0" y1="120" x2="240" y2="120"/>
          <line x1="110" y1="0" x2="104" y2="60"/>
          <line x1="210" y1="0" x2="216" y2="60"/>
          <line x1="56" y1="60" x2="50" y2="120"/>
          <line x1="168" y1="60" x2="174" y2="120"/>
        </g>
        <circle cx="48" cy="28" r="1.4" fill="#FFE79B" opacity="0.72"/>
        <circle cx="176" cy="88" r="1.6" fill="#FFE79B" opacity="0.78"/>
        <circle cx="152" cy="24" r="1.2" fill="#FFF7D4" opacity="0.65"/>
        <circle cx="88" cy="96" r="1.4" fill="#FFE79B" opacity="0.7"/>
      </pattern>
    `;
    floorBody = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-slate)"/>`;
  } else {
    // oak (floor_warm_oak): true 1:1 perspective honey-oak floorboards across -440..840, 238..840
    const plankStep = 50;
    const flare = (pyVal) => 1 + (pyVal - horizonY) / 300;
    const botFlare = flare(maxY);
    const strips = [];
    const lines = [];
    const joints = [];
    for (let k = -14; k <= 14; k += 1) {
      const topL = cx + k * plankStep;
      const topR = topL + plankStep;
      const botL = cx + (topL - cx) * botFlare;
      const botR = cx + (topR - cx) * botFlare;
      if (Math.abs(k) % 2 === 1) {
        strips.push(
          `<polygon points="${f1(topL)},${f1(horizonY)} ${f1(topR)},${f1(horizonY)} ${f1(botR)},${f1(maxY)} ${f1(botL)},${f1(maxY)}" fill="${k % 4 === 0 ? s : '#E5B480'}" opacity="0.32"/>`
        );
      }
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
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${id}-oak)"/>
      ${strips.join('')}
      <g stroke="${GRAIN}" stroke-width="1.45" opacity="0.46" stroke-linecap="round">
        ${lines.join('')}
        ${joints.join('')}
      </g>
      <g fill="none" stroke="${GRAIN}" stroke-width="1.25" stroke-linecap="round" opacity="0.4">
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
        <stop offset="0%" stop-color="${s}"/>
        <stop offset="30%" stop-color="${p}"/>
        <stop offset="100%" stop-color="#E3B17E"/>
      </linearGradient>
      ${extraDefs}
    </defs>
    <g class="floor-surface floor-${cfg.id}" clip-path="url(#${id}-clip)">
      ${floorBody}
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="10" fill="${INK}" fill-opacity="0.08"/>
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
      // Half-Barrel Water Basin / Terracotta Birdbath
      return `
        <ellipse cx="318" cy="316" rx="46" ry="10" fill="${SHADOW}"/>
        <!-- Coopered oak half-barrel tub -->
        <path d="M276 266 L282 308 C288 318 348 318 354 308 L360 266 Z" fill="#C98D57" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Barrel staves & iron hoops -->
        <path d="M296 274 L298 313 M318 275 L318 315 M340 274 L338 313" stroke="${GRAIN}" stroke-width="1.5"/>
        <path d="M278 282 Q318 292 358 282 M280 299 Q318 309 356 299" fill="none" stroke="#5A4B44" stroke-width="3.6"/>
        <!-- Rim & sparkling water surface -->
        <ellipse cx="318" cy="266" rx="42" ry="14" fill="#DFAA74" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="318" cy="266" rx="35" ry="10.5" fill="#8CCAE8" stroke="${INK}" stroke-width="2"/>
        <!-- Ripples & tiny lily pad -->
        <path d="M296 265 Q306 262 316 265 M324 270 Q334 268 342 270" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
        <path d="M332 263 A8 5 0 1 1 328 260 L324 263 Z" fill="#82B66A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- River pebbles at base -->
        <ellipse cx="278" cy="312" rx="8" ry="4.5" fill="#CFC7B8" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="358" cy="311" rx="7" ry="4" fill="#DFD7C8" stroke="${INK}" stroke-width="1.7"/>
      `;
    }

    if (t === 1) {
      // Mossy Stone Lily Pond with calico koi
      return `
        <ellipse cx="318" cy="296" rx="64" ry="30" fill="${SHADOW}"/>
        <!-- Pond water -->
        <ellipse cx="318" cy="288" rx="56" ry="26" fill="#7CC2E2" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="318" cy="291" rx="44" ry="18" fill="#63AED2" opacity="0.55"/>
        <!-- Calico orange-and-white koi gliding -->
        <g transform="translate(306, 290) rotate(-14)">
          <path d="M-14 0 C-10 -6 4 -6 12 0 C4 6 -10 6 -14 0 Z" fill="#F28952" stroke="${INK}" stroke-width="1.6"/>
          <path d="M12 0 L19 -5 L17 0 L19 5 Z" fill="#F7A778" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
          <ellipse cx="-2" cy="-1" rx="4.5" ry="2.6" fill="${CREAM_HI}"/>
          <circle cx="-9" cy="-1.5" r="1.1" fill="${INK}"/>
        </g>
        <!-- Water ripples -->
        <path d="M328 282 Q340 278 350 282 M288 298 Q304 302 320 298" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.68"/>
        <!-- Blooming pink water lily & lily pads -->
        <path d="M342 293 A11 6.5 0 1 1 336 289 L331 293 Z" fill="#82B66A" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <g transform="translate(337, 290)">
          <ellipse cx="-4" cy="0" rx="4.5" ry="3" fill="#F7A6B8" stroke="${INK}" stroke-width="1.3"/>
          <ellipse cx="4" cy="0" rx="4.5" ry="3" fill="#F7A6B8" stroke="${INK}" stroke-width="1.3"/>
          <ellipse cx="0" cy="-3" rx="4" ry="3.2" fill="#FFD3DE" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="0" cy="-1" r="2" fill="#FFE066"/>
        </g>
        <!-- Rounded river stones & velvet moss rim -->
        ${[
          [266, 286, 13, 8, '#D7D0C2'],
          [282, 268, 14, 8, '#E4DDD0'],
          [308, 261, 15, 7.5, '#CEC7B8'],
          [336, 263, 14, 8, '#E5DEC9'],
          [362, 274, 13, 8, '#D4CDBF'],
          [366, 295, 13, 8, '#E3DCCF'],
          [344, 310, 14, 7.5, '#CFC8B9'],
          [314, 314, 15, 7.5, '#E4DDD0'],
          [284, 307, 13, 7.5, '#D3CCC0'],
        ]
          .map(
            ([sx, sy, rx, ry, col]) =>
              `<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${INK}" stroke-width="2"/>`
          )
          .join('')}
        <ellipse cx="274" cy="274" rx="7" ry="4" fill="#86B66C" stroke="${INK}" stroke-width="1.4"/>
        <ellipse cx="354" cy="267" rx="7" ry="4" fill="#86B66C" stroke="${INK}" stroke-width="1.4"/>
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
      // Checkered Gingham Picnic Cloth & Wicker Basket
      return `
        <ellipse cx="158" cy="378" rx="86" ry="30" fill="${SHADOW}"/>
        <!-- Perspective gingham picnic blanket -->
        <polygon points="94,344 222,344 244,404 72,404" fill="#FFF8EC" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Rose gingham stripes -->
        <polygon points="118,344 140,344 134,404 106,404" fill="#F29AA6" fill-opacity="0.5"/>
        <polygon points="164,344 186,344 196,404 168,404" fill="#F29AA6" fill-opacity="0.5"/>
        <polygon points="86,364 230,364 236,382 80,382" fill="#F29AA6" fill-opacity="0.45"/>
        <polygon points="94,344 222,344 244,404 72,404" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Wicker picnic basket -->
        <g transform="translate(114, 358)">
          <path d="M-16 -4 C-16 -20 16 -20 16 -4" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="-20" y="-4" width="40" height="24" rx="5" fill="#D9A066" stroke="${INK}" stroke-width="2.3"/>
          <path d="M-18 4 L18 4 M-18 12 L18 12 M-8 -3 L-8 19 M8 -3 L8 19" stroke="${GRAIN}" stroke-width="1.3"/>
          <rect x="-22" y="-8" width="44" height="8" rx="3" fill="#E6B680" stroke="${INK}" stroke-width="2.2"/>
        </g>
        <!-- Ceramic plate with fresh strawberries & warm mug -->
        <ellipse cx="176" cy="378" rx="18" ry="8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="2"/>
        <circle cx="170" cy="376" r="4" fill="#E66E79" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="180" cy="375" r="4" fill="#E66E79" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="175" cy="380" r="3.8" fill="#F4A0AE" stroke="${INK}" stroke-width="1.3"/>
        <rect x="196" y="366" width="13" height="13" rx="3.5" fill="#A9CF8E" stroke="${INK}" stroke-width="2"/>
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
  const skyFile = safeSky.replace('_', '-');
  const [sk0, sk1, sk2] = SKY_PALETTES[safeSky][mode];
  const hedgeCol = mode === 'dusk' ? '#3B5647' : mode === 'golden' ? '#79995A' : '#7CB064';
  const hedgeHi = mode === 'dusk' ? '#4C6B59' : mode === 'golden' ? '#95B56E' : '#96C77A';

  const hedgeSegments = [];
  for (let hx = WORLD_BLEED.x; hx < WORLD_BLEED.x + WORLD_BLEED.w; hx += 160) {
    hedgeSegments.push(`
      <path d="M${hx} 166 C${hx + 14} 140 ${hx + 48} 136 ${hx + 66} 152 C${hx + 82} 132 ${hx + 124} 134 ${hx + 140} 152 C${hx + 150} 140 ${hx + 156} 146 ${hx + 160} 166 L${hx + 160} 174 L${hx} 174 Z" fill="${hedgeCol}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M${hx + 24} 154 C${hx + 38} 143 ${hx + 56} 144 ${hx + 66} 154 M${hx + 94} 152 C${hx + 112} 142 ${hx + 132} 143 ${hx + 142} 154" fill="none" stroke="${hedgeHi}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${hx + 52}" cy="150" r="2.6" fill="#FFF7E2"/>
      <circle cx="${hx + 122}" cy="149" r="2.6" fill="#F8BEC6"/>
    `);
  }

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlayingMusic = Boolean(activeTrack && activeTrack !== 'track_none');
  const gardenGramophone = `
    <g class="room-jukebox-prop garden-gramophone" data-action="tap-jukebox" data-depth-y="358" transform="translate(36, 358)" role="button" tabindex="0" aria-label="Garden Gramophone" style="cursor:pointer">
      <rect x="-24" y="-64" width="48" height="72" fill="transparent"/>
      <ellipse cx="0" cy="4" rx="22" ry="6.5" fill="${SHADOW}"/>
      <!-- Turned oak garden pedestal -->
      <path d="M-16 3 L-12 -32 L12 -32 L16 3 Z" fill="#C98F59" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-15" y="-34" width="30" height="7" rx="2.5" fill="#DFAA74" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-18" y="-3" width="36" height="7" rx="3" fill="#B57A48" stroke="${INK}" stroke-width="1.8"/>
      <!-- Spinning vinyl platter & brass horn -->
      <ellipse cx="0" cy="-35" rx="14" ry="4.6" fill="#322B30" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="0" cy="-35" rx="5" ry="1.8" fill="${isPlayingMusic ? '#F29AA6' : '#E5B25D'}"/>
      <path d="M8 -35 C12 -46 8 -57 -4 -60 C-14 -63 -21 -54 -15 -45 C-9 -42 0 -44 6 -41" fill="#E8B85C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="-14" cy="-52" rx="5.5" ry="9.5" transform="rotate(-18 -14 -52)" fill="#F7D586" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="0" cy="-42" r="${isPlayingMusic ? 16 : 9}" fill="#FFE494" fill-opacity="${isPlayingMusic ? '0.26' : '0.1'}" style="pointer-events:none"/>
      ${
        isPlayingMusic
          ? `<g class="hcr-music-a" transform="translate(-8, -74)" pointer-events="none">
               <path d="M0 9 L0 -2 L8 -4 L8 7" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
               <circle cx="-2" cy="9.5" r="2.2" fill="#F295A3" stroke="${INK}" stroke-width="1.1"/>
               <circle cx="6" cy="7.5" r="2.2" fill="#FFE27A" stroke="${INK}" stroke-width="1.1"/>
             </g>
             <g class="hcr-music-b" transform="translate(8, -66)" pointer-events="none">
               <path d="M0 8 L0 -1 Q5 0 6 3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
               <circle cx="-1.8" cy="8.4" r="2" fill="#98C379" stroke="${INK}" stroke-width="1.1"/>
             </g>`
          : ''
      }
    </g>
  `;
  const showInteractiveOverlays = state?.ui?.activeDrawer !== 'decor';
  const depthItems = [
    { depthY: 358, markup: gardenGramophone },
    ...actors,
  ];

  if (tiers.patio_picnic === 0) {
    const giftOnCloth = embedCounterGiftParcel(state?.counterGift, 130, 344, 0.42, 340);
    if (giftOnCloth) {
      depthItems.push({ depthY: 340, markup: giftOnCloth });
    }
  } else {
    const picnicAndGift = `${renderGardenSpotArt('patio_picnic', tiers.patio_picnic, mode, uid)}${embedCounterGiftParcel(state?.counterGift, 130, 328, 0.42)}`;
    depthItems.push({
      depthY: 396,
      markup: wrapSpot('patio_picnic', picnicAndGift, 'data-depth-y="396"'),
    });
  }

  const gSkyGradId = `${uid}-ovsky`;

  return `
    <defs>
      <linearGradient id="${gSkyGradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sk0}"/>
        <stop offset="56%" stop-color="${sk1}"/>
        <stop offset="100%" stop-color="${sk2}"/>
      </linearGradient>
    </defs>

    <!-- 1. Full-bleed open-air garden sky backdrop + focal animated sky view -->
    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="500" fill="url(#${gSkyGradId})"/>
    <image href="./assets/skies/${skyFile}.webp" x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="500" preserveAspectRatio="xMidYMid slice" opacity="0.78" style="pointer-events:none"/>
    <image href="./assets/rooms/garden-backdrop.webp" x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" preserveAspectRatio="xMidYMid slice" opacity="0.22" style="pointer-events:none"/>
    ${renderSkyViewScene(skyId, mode, { x: 0, y: 0, w: 400, h: 185 }, { transparentBg: true, imageOpacity: 0 })}

    <!-- 2. Repeating lush cottage garden hedge peeking over the low terrace wall -->
    <g class="garden-hedge">
      ${hedgeSegments.join('')}
    </g>

    <!-- 3. Full-bleed low cottage garden terrace wall styled by active wallpaper + coping stone -->
    ${renderWallSurface(wallId, { x: WORLD_BLEED.x, y: 164, w: WORLD_BLEED.w, h: 74 })}
    <rect x="${WORLD_BLEED.x}" y="158" width="${WORLD_BLEED.w}" height="9" fill="#EFE4D2" stroke="${INK}" stroke-width="2.1"/>
    <rect x="${WORLD_BLEED.x}" y="226" width="${WORLD_BLEED.w}" height="12" fill="${INK}" fill-opacity="0.09" style="pointer-events:none"/>
    <line x1="${WORLD_BLEED.x}" y1="238" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="238" stroke="${INK}" stroke-width="2.3"/>

    <!-- 4. Full-bleed patio terrace ground styled by active flooring (1:1 tile density) -->
    ${renderOverscanFloorSurface(floorId)}
    <rect x="${WORLD_BLEED.x}" y="238" width="${WORLD_BLEED.w}" height="24" fill="${INK}" fill-opacity="0.07" style="pointer-events:none"/>

    <!-- 4b. Wide-screen garden patio side wings grounded in front of wall/floor -->
    <g class="garden-side-wings" pointer-events="none" opacity="0.98">
      <!-- Left wing terracotta citrus tree -->
      <ellipse cx="-24" cy="284" rx="34" ry="8" fill="${SHADOW}"/>
      <path d="M-44 236 L-38 282 L-10 282 L-4 236 Z" fill="#D58262" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-48" y="230" width="48" height="10" rx="4" fill="#E39576" stroke="${INK}" stroke-width="2"/>
      <path d="M-24 230 L-24 190" stroke="#855A3E" stroke-width="6" stroke-linecap="round"/>
      <circle cx="-36" cy="178" r="24" fill="#7FB264" stroke="${INK}" stroke-width="2"/>
      <circle cx="-12" cy="174" r="22" fill="#90C273" stroke="${INK}" stroke-width="2"/>
      <circle cx="-24" cy="158" r="24" fill="#9AD07A" stroke="${INK}" stroke-width="2"/>
      <circle cx="-32" cy="170" r="4.8" fill="#F6B948" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-14" cy="166" r="4.5" fill="#F6B948" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-22" cy="184" r="4.4" fill="#F6B948" stroke="${INK}" stroke-width="1.2"/>
      <!-- Right wing blooming rose trellis -->
      <g stroke="#DFC7A8" stroke-width="4" stroke-linecap="round">
        <line x1="420" y1="126" x2="420" y2="268"/>
        <line x1="476" y1="126" x2="476" y2="268"/>
        <line x1="414" y1="152" x2="482" y2="152"/>
        <line x1="414" y1="190" x2="482" y2="190"/>
        <line x1="414" y1="228" x2="482" y2="228"/>
      </g>
      <circle cx="430" cy="158" r="14" fill="#78AB5E" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="464" cy="174" r="16" fill="#88BA6D" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="438" cy="198" r="14" fill="#78AB5E" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="434" cy="156" r="5.5" fill="#F69EA9" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="466" cy="170" r="6" fill="#FFD1D8" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="450" cy="192" r="5.5" fill="#F69EA9" stroke="${INK}" stroke-width="1.2"/>
      <!-- Fluttering sunlit butterflies -->
      <g class="hcr-mote-a" transform="translate(-76, 128)">
        <ellipse cx="-3" cy="0" rx="4" ry="3" fill="#FFE68C" stroke="${INK}" stroke-width="1"/>
        <ellipse cx="3" cy="0" rx="4" ry="3" fill="#FFE68C" stroke="${INK}" stroke-width="1"/>
      </g>
      <g class="hcr-mote-b" transform="translate(446, 110)">
        <ellipse cx="-3" cy="0" rx="4" ry="2.8" fill="#F9C1CE" stroke="${INK}" stroke-width="1"/>
        <ellipse cx="3" cy="0" rx="4" ry="2.8" fill="#F9C1CE" stroke="${INK}" stroke-width="1"/>
      </g>
    </g>

    <!-- 5. Back & mid-plane garden spots (flat T0 picnic blanket stays on floor layer) -->
    ${wrapSpot('patio_pergola', renderGardenSpotArt('patio_pergola', tiers.patio_pergola, mode, uid))}
    ${wrapSpot('patio_swing', renderGardenSpotArt('patio_swing', tiers.patio_swing, mode, uid))}
    ${wrapSpot('patio_pond', renderGardenSpotArt('patio_pond', tiers.patio_pond, mode, uid))}
    ${renderQuestionJarProp(state, 222, 152, { shelf: false, scale: 0.88 })}
    ${tiers.patio_picnic === 0 ? wrapSpot('patio_picnic', renderGardenSpotArt('patio_picnic', 0, mode, uid)) : ''}

    <!-- 5a. Interactive Garden props & Sit Together seat zones (active outside Decor mode) -->
    ${showInteractiveOverlays ? `
      <g class="room-interactive-zones">
        <rect x="74" y="18" width="256" height="84" rx="18" fill="transparent" data-action="room-prop" data-prop-id="garden_pergola" role="button" tabindex="0" aria-label="Shake Pergola Petals" style="cursor:pointer"/>
        <ellipse cx="318" cy="288" rx="64" ry="30" fill="transparent" data-action="room-prop" data-prop-id="garden_pond" role="button" tabindex="0" aria-label="Toss Pebble in Duckling Pond" style="cursor:pointer"/>
        <rect x="58" y="186" width="114" height="68" rx="18" fill="transparent" data-action="sit-seat" data-seat-id="seat_garden_swing" role="button" tabindex="0" aria-label="Sit on Garden Swing" style="cursor:pointer"/>
      </g>
    ` : ''}

    <!-- 5b. Chalk anchors below #room-depth-stage so avatars always win clicks -->
    ${chalkAnchorsMarkup}
    ${petStageShell}

    <!-- 6. Unified dynamic Y-depth stage (gramophone, picnic T1-3, avatars, pets) -->
    ${buildSortedDepthStage(depthItems)}
    ${showInteractiveOverlays ? `
      <ellipse cx="158" cy="368" rx="82" ry="34" fill="transparent" data-action="sit-seat" data-seat-id="seat_garden_picnic" role="button" tabindex="0" aria-label="Sit on Picnic Spot" style="cursor:pointer"/>
    ` : ''}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

// ============================================================================
// 5. STARLIGHT ATTIC LOFT SPOTS & DIORAMA BODY (loft)
// ============================================================================

const LOFT_SHELF_SLOTS = [
  { x: 28, y: 137 },
  { x: 58, y: 137 },
  { x: 88, y: 137 },
  { x: 28, y: 171 },
  { x: 58, y: 171 },
  { x: 88, y: 171 },
];

const LOFT_SHELF_SLOTS_ARCHED = [
  { x: 28, y: 143 },
  { x: 58, y: 143 },
  { x: 88, y: 143 },
  { x: 28, y: 177 },
  { x: 58, y: 177 },
  { x: 88, y: 177 },
];

function renderLoftShelfPlushies(state, tier = 0) {
  const validIds = new Set(CLAW_PLUSHIES.map((p) => p.id));
  const rawList = Array.isArray(state?.ownedPlushies) ? state.ownedPlushies : [];
  const won = rawList.filter((id) => validIds.has(id)).slice(0, 6);
  const slots = tier >= 2 ? LOFT_SHELF_SLOTS_ARCHED : LOFT_SHELF_SLOTS;

  return slots.map((slot, idx) => {
    const plushId = won[idx];
    if (plushId) {
      return `
        <g class="loft-shelf-plushie" data-plushie-id="${plushId}" transform="translate(${slot.x}, ${slot.y}) scale(0.36)">
          ${renderPlushieShelfItemSVG(plushId, { size: 64 })}
        </g>
      `;
    }
    // Cozy miniature books / yarn placeholder on unoccupied cubby slots
    if (idx % 2 === 0) {
      return `
        <g transform="translate(${slot.x + 3}, ${slot.y + 8})">
          <rect x="0" y="0" width="5" height="14" rx="1.2" fill="#E69A86" stroke="${INK}" stroke-width="1.3"/>
          <rect x="5" y="2" width="5" height="12" rx="1.2" fill="#9BC383" stroke="${INK}" stroke-width="1.3"/>
          <rect x="10" y="1" width="5" height="13" rx="1.2" fill="#9BB9D6" stroke="${INK}" stroke-width="1.3"/>
        </g>
      `;
    }
    return `
      <g transform="translate(${slot.x + 11}, ${slot.y + 15})">
        <circle cx="0" cy="0" r="6" fill="#F5C3C9" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-4 -2 Q0 2 4 -2 M-3 2 Q1 -1 4 3" fill="none" stroke="${INK}" stroke-width="1" opacity="0.55"/>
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
    // Anchored at (200, 112), clipping renderSkyViewScene inside sloped attic roof glass
    const clipId = nextUid(`${uid}-skyclip`);
    const skyBounds = { x: 132, y: 34, w: 144, h: 122 };
    const skyClipShape =
      t === 3
        ? '<path d="M138 148 L146 66 C152 44 176 34 204 34 C232 34 256 44 262 66 L270 148 Z"/>'
        : '<polygon points="150,42 258,42 270,148 138,148"/>';

    const clippedSky = `
      <defs><clipPath id="${clipId}">${skyClipShape}</clipPath></defs>
      <g clip-path="url(#${clipId})">
        ${renderSkyViewScene(skyId, mode, skyBounds)}
        <path d="M156 76 L186 48 M224 128 L256 96" stroke="${CREAM_HI}" stroke-width="3.2" stroke-linecap="round" opacity="0.26"/>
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
      // Stacked Wooden Apple Crates
      return `
        <ellipse cx="70" cy="244" rx="54" ry="8" fill="${SHADOW}"/>
        <!-- Two rows of rustic wooden crate cubbies -->
        <rect x="20" y="132" width="98" height="36" rx="4" fill="#B88250" stroke="${INK}" stroke-width="2.4"/>
        <rect x="20" y="168" width="98" height="36" rx="4" fill="#B88250" stroke="${INK}" stroke-width="2.4"/>
        <rect x="20" y="204" width="98" height="36" rx="4" fill="#C9925D" stroke="${INK}" stroke-width="2.4"/>
        <!-- Inner cubby recesses -->
        <rect x="25" y="136" width="28" height="27" rx="2.5" fill="#8C5D38" stroke="${INK}" stroke-width="1.6"/>
        <rect x="55" y="136" width="28" height="27" rx="2.5" fill="#8C5D38" stroke="${INK}" stroke-width="1.6"/>
        <rect x="85" y="136" width="28" height="27" rx="2.5" fill="#8C5D38" stroke="${INK}" stroke-width="1.6"/>
        <rect x="25" y="172" width="28" height="27" rx="2.5" fill="#8C5D38" stroke="${INK}" stroke-width="1.6"/>
        <rect x="55" y="172" width="28" height="27" rx="2.5" fill="#8C5D38" stroke="${INK}" stroke-width="1.6"/>
        <rect x="85" y="172" width="28" height="27" rx="2.5" fill="#8C5D38" stroke="${INK}" stroke-width="1.6"/>
        <!-- Lower crate slats -->
        <line x1="22" y1="216" x2="116" y2="216" stroke="${GRAIN}" stroke-width="1.8"/>
        <line x1="22" y1="228" x2="116" y2="228" stroke="${GRAIN}" stroke-width="1.8"/>
        ${plushieMarkup}
      `;
    }

    if (t === 1) {
      // Stepped Gable Oak Bookcase with cream gingham backing
      return `
        <ellipse cx="70" cy="245" rx="56" ry="8.5" fill="${SHADOW}"/>
        <path d="M18 130 L108 118 L120 130 L120 242 L18 242 Z" fill="#DFAA74" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Six gingham-backed cubbies -->
        ${[
          [24, 135], [54, 135], [84, 135],
          [24, 170], [54, 170], [84, 170],
        ]
          .map(
            ([cx, cy]) => `
            <rect x="${cx}" y="${cy}" width="29" height="29" rx="3" fill="#FFF7E8" stroke="${INK}" stroke-width="1.7"/>
            <line x1="${cx + 14.5}" y1="${cy}" x2="${cx + 14.5}" y2="${cy + 29}" stroke="#F3D9B5" stroke-width="6" opacity="0.45"/>`
          )
          .join('')}
        <!-- Lower woven basket drawer -->
        <rect x="26" y="208" width="42" height="26" rx="5" fill="#CE935A" stroke="${INK}" stroke-width="2"/>
        <rect x="72" y="208" width="40" height="26" rx="5" fill="#CE935A" stroke="${INK}" stroke-width="2"/>
        <path d="M40 218 Q47 214 54 218 M85 218 Q92 214 99 218" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        ${plushieMarkup}
      `;
    }

    if (t === 2) {
      // Arched Curio Plush Cabinet with warm puck lights
      return `
        <ellipse cx="70" cy="245" rx="58" ry="8.5" fill="${SHADOW}"/>
        <path d="M18 140 C18 114 120 114 120 140 L120 242 L18 242 Z" fill="#9E6C48" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Illuminated arched cream display interior -->
        <path d="M24 142 C24 122 114 122 114 142 L114 204 L24 204 Z" fill="#FBEEDB" stroke="${INK}" stroke-width="2"/>
        <!-- Warm puck light glow cones -->
        <circle cx="42" cy="144" r="14" fill="#FFE494" fill-opacity="${glowOp}"/>
        <circle cx="70" cy="140" r="16" fill="#FFE494" fill-opacity="${glowOp}"/>
        <circle cx="98" cy="144" r="14" fill="#FFE494" fill-opacity="${glowOp}"/>
        <!-- Shelves -->
        <rect x="24" y="164" width="90" height="6" fill="#BA8254" stroke="${INK}" stroke-width="1.6"/>
        <rect x="24" y="198" width="90" height="6" fill="#BA8254" stroke="${INK}" stroke-width="1.6"/>
        <!-- Lower paneled cabinet doors with brass knobs -->
        <rect x="26" y="210" width="41" height="26" rx="3" fill="#B57D53" stroke="${INK}" stroke-width="1.8"/>
        <rect x="71" y="210" width="41" height="26" rx="3" fill="#B57D53" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="61" cy="223" r="2.2" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="77" cy="223" r="2.2" fill="#FFE285" stroke="${INK}" stroke-width="1.2"/>
        ${plushieMarkup}
      `;
    }

    // Tier 3: Illuminated Heirloom Velvet Trophy Display with Brass Rolling Ladder
    return `
      <ellipse cx="72" cy="246" rx="60" ry="9" fill="${SHADOW}"/>
      <!-- Grand scalloped walnut heirloom hutch -->
      <path d="M16 132 Q70 110 124 132 L122 243 L18 243 Z" fill="#7D5440" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Deep starlight velvet display backing -->
      <rect x="23" y="133" width="92" height="71" rx="5" fill="#3D3E63" stroke="${INK}" stroke-width="2"/>
      <!-- Warm gold shelf lighting -->
      <rect x="25" y="135" width="88" height="14" fill="#FFE494" fill-opacity="${glowOp}"/>
      <rect x="25" y="170" width="88" height="14" fill="#FFE494" fill-opacity="${glowOp}"/>
      <rect x="23" y="164" width="92" height="5.5" fill="#D59F52" stroke="${INK}" stroke-width="1.6"/>
      <rect x="23" y="198" width="92" height="5.5" fill="#D59F52" stroke="${INK}" stroke-width="1.6"/>
      <!-- Lower gilded drawers -->
      <rect x="25" y="210" width="88" height="26" rx="4" fill="#9A6B50" stroke="${INK}" stroke-width="1.9"/>
      <line x1="27" y1="223" x2="111" y2="223" stroke="${INK}" stroke-width="1.6"/>
      <rect x="61" y="215" width="16" height="3.5" rx="1.5" fill="#FFE285" stroke="${INK}" stroke-width="1.1"/>
      <rect x="61" y="228" width="16" height="3.5" rx="1.5" fill="#FFE285" stroke="${INK}" stroke-width="1.1"/>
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
      // Suitcase Turntable / Portable Cassette Crate + Cocoa Mug
      return `
        <ellipse cx="334" cy="248" rx="48" ry="8" fill="${SHADOW}"/>
        <!-- Apple crate stand -->
        <rect x="294" y="204" width="76" height="42" rx="4" fill="#C9925D" stroke="${INK}" stroke-width="2.5"/>
        <line x1="296" y1="218" x2="368" y2="218" stroke="${GRAIN}" stroke-width="1.6"/>
        <line x1="296" y1="232" x2="368" y2="232" stroke="${GRAIN}" stroke-width="1.6"/>
        <!-- Portable mint suitcase turntable -->
        <rect x="298" y="182" width="54" height="22" rx="4.5" fill="#A6CFBC" stroke="${INK}" stroke-width="2.3"/>
        <polygon points="300,182 306,158 348,158 350,182" fill="#89B8A3" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Spinning vinyl record -->
        <ellipse cx="324" cy="186" rx="16" ry="5.5" fill="#3B3538" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="324" cy="186" rx="5.5" ry="2.2" fill="#F29AA6"/>
        <!-- Warm cocoa mug beside player -->
        <rect x="356" y="191" width="12" height="13" rx="3" fill="#FFF6E8" stroke="${INK}" stroke-width="1.9"/>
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
      // Tatami Quilted Floor Futon Nest
      return `
        <ellipse cx="244" cy="390" rx="88" ry="20" fill="${SHADOW}"/>
        <!-- Woven straw tatami mat -->
        <rect x="160" y="346" width="168" height="52" rx="7" fill="#E6D7AD" stroke="${INK}" stroke-width="2.5"/>
        <rect x="165" y="351" width="158" height="42" rx="4" fill="none" stroke="#85A576" stroke-width="4"/>
        <!-- Quilted puffy cream-and-sage cotton futon -->
        <rect x="174" y="330" width="140" height="58" rx="14" fill="#FFF9EE" stroke="${INK}" stroke-width="2.6"/>
        <path d="M178 360 Q244 352 310 360 L310 382 Q244 388 178 382 Z" fill="#B5D3A0" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M210 358 L208 384 M244 356 L244 385 M278 358 L280 384" stroke="#89AD74" stroke-width="1.5"/>
        <!-- Twin plump pillows -->
        <ellipse cx="212" cy="342" rx="22" ry="11" fill="#F8D2D8" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="276" cy="342" rx="22" ry="11" fill="#FFEAA5" stroke="${INK}" stroke-width="2.2"/>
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
  const gableClipId = nextUid(`${uid}-gable`);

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
  const skyFile = (SKY_VIEWS.some((s) => s.id === skyId) ? skyId : 'sky_rainy').replace('_', '-');
  const loftState = state ? { ...state, _previewSkyId: skyId } : { _previewSkyId: skyId };

  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const showInteractiveOverlays = state?.ui?.activeDrawer !== 'decor';
  const bedDepthY = tiers.loft_bed === 0 ? 350 : 394;
  const depthItems = [
    {
      depthY: bedDepthY,
      markup: wrapSpot(
        'loft_bed',
        renderLoftSpotArt('loft_bed', tiers.loft_bed, mode, uid, loftState),
        `data-depth-y="${bedDepthY}"`
      ),
    },
    ...actors,
  ];

  // Extended sloped attic plank seam lines across outer eaves (slope ~0.90)
  const plankSeams = [];
  for (let i = 0; i < 16; i += 1) {
    const oy = -260 + i * 32;
    plankSeams.push(`<line x1="${WORLD_BLEED.x}" y1="${f1(oy + 396)}" x2="200" y2="${f1(oy - 180)}"/>`);
    plankSeams.push(`<line x1="${WORLD_BLEED.x + WORLD_BLEED.w}" y1="${f1(oy + 396)}" x2="200" y2="${f1(oy - 180)}"/>`);
  }

  return `
    <!-- 1. Full-bleed twilight sky wash & attic timber roof eaves planking -->
    <defs>
      <clipPath id="${gableClipId}">
        <polygon points="-136,240 200,-58 536,240"/>
      </clipPath>
    </defs>
    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="540" fill="#7C553D"/>
    <image href="./assets/skies/${skyFile}.webp" x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="320" preserveAspectRatio="xMidYMid slice" opacity="0.24" style="pointer-events:none"/>
    <!-- Sloped attic roof plank seams extending seamlessly across wide screens -->
    <g stroke="#5F3F2C" stroke-width="2" opacity="0.62">
      ${plankSeams.join('')}
    </g>

    <!-- 2. Pitched gable upper wall styled by active wallpaper (extends cleanly to rafters) -->
    <g clip-path="url(#${gableClipId})">
      ${renderWallSurface(wallId, { x: WORLD_BLEED.x, y: WORLD_BLEED.topY, w: WORLD_BLEED.w, h: 540 })}
    </g>

    <!-- 3. Exposed A-frame honey-timber rafters extended along exact slopes (-0.881 / +0.881) -->
    <polygon points="-136,238 200,-58 200,-40 -114,238" fill="#C98F59" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="536,238 200,-58 200,-40 514,238" fill="#C98F59" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="112" y="0" width="176" height="16" fill="#B87E4B" stroke="${INK}" stroke-width="2.4"/>
    <!-- Subtle ridge fairy string for tall viewports -->
    <path d="M126 16 Q200 32 274 16" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.55" style="pointer-events:none"/>
    <circle cx="160" cy="22" r="2.6" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="200" cy="26" r="2.8" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="240" cy="22" r="2.6" fill="#FFF3B2" stroke="${INK}" stroke-width="1.1"/>
    <!-- Full-bleed baseboard trim -->
    <rect x="${WORLD_BLEED.x}" y="229" width="${WORLD_BLEED.w}" height="10" fill="#CE9764" stroke="${INK}" stroke-width="2.2"/>

    <!-- 4. Full-bleed attic floorboards styled by active flooring (1:1 tile density) -->
    ${renderOverscanFloorSurface(floorId)}
    <rect x="${WORLD_BLEED.x}" y="238" width="${WORLD_BLEED.w}" height="24" fill="${INK}" fill-opacity="0.1" style="pointer-events:none"/>

    <!-- 4b. Painterly attic backdrop wash (upgraded when loft-backdrop.webp loads) -->
    <image href="./assets/rooms/loft-backdrop.webp" x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${BLEED_H}" preserveAspectRatio="xMidYMid slice" opacity="0.24" style="pointer-events:none"/>

    <!-- 4c. Wide-screen attic side-wings (vintage trunks, star lanterns, stacked books) -->
    <g class="loft-side-wings" pointer-events="none" opacity="0.94">
      <ellipse cx="-80" cy="276" rx="44" ry="8" fill="${SHADOW}"/>
      <rect x="-118" y="236" width="76" height="38" rx="6" fill="#9E6A46" stroke="${INK}" stroke-width="2"/>
      <rect x="-108" y="210" width="56" height="28" rx="5" fill="#C98D57" stroke="${INK}" stroke-width="1.9"/>
      <line x1="-102" y1="236" x2="-102" y2="274" stroke="#E5B25D" stroke-width="3"/>
      <line x1="-58" y1="236" x2="-58" y2="274" stroke="#E5B25D" stroke-width="3"/>
      <!-- Hanging amber paper star lanterns -->
      <line x1="-68" y1="-20" x2="-68" y2="92" stroke="${INK}" stroke-width="1.3" opacity="0.6"/>
      <circle cx="-68" cy="100" r="20" fill="#FFE494" fill-opacity="0.22"/>
      <path d="M-68 86 L-63 96 L-52 98 L-60 105 L-58 116 L-68 110 L-78 116 L-76 105 L-84 98 L-73 96 Z" fill="#FFE8A3" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <line x1="472" y1="-20" x2="472" y2="86" stroke="${INK}" stroke-width="1.3" opacity="0.6"/>
      <circle cx="472" cy="96" r="22" fill="#FFE494" fill-opacity="0.22"/>
      <path d="M472 80 L477 92 L490 94 L481 102 L483 114 L472 108 L461 114 L463 102 L454 94 L467 92 Z" fill="#F8D2D8" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Right wing dormer bookshelf -->
      <rect x="448" y="156" width="84" height="106" rx="5" fill="#8C593D" stroke="${INK}" stroke-width="2"/>
      <rect x="456" y="164" width="68" height="24" rx="2" fill="#5D3A28"/>
      <rect x="456" y="196" width="68" height="24" rx="2" fill="#5D3A28"/>
      <rect x="462" y="168" width="9" height="20" rx="1.5" fill="#F29EA8"/>
      <rect x="473" y="170" width="8" height="18" rx="1.5" fill="#FFE285"/>
      <rect x="483" y="166" width="9" height="22" rx="1.5" fill="#A5CC8F"/>
      <rect x="498" y="200" width="10" height="20" rx="1.5" fill="#9BB9D6"/>
    </g>

    <!-- 5. Back & mid-plane loft spots + skylight-sill gift parcel + compact Question Jar -->
    ${wrapSpot('loft_skylight', renderLoftSpotArt('loft_skylight', tiers.loft_skylight, mode, uid, loftState))}
    ${wrapSpot('loft_shelf', renderLoftSpotArt('loft_shelf', tiers.loft_shelf, mode, uid, loftState))}
    ${wrapSpot('loft_vinyl', renderLoftSpotArt('loft_vinyl', tiers.loft_vinyl, mode, uid, loftState))}
    ${renderQuestionJarProp(state, 102, 100, { shelf: true, scale: 0.84 })}
    ${embedCounterGiftParcel(state?.counterGift, 174, 114, 0.38)}

    <!-- 5a. Interactive Loft props & Sit Together seat zones (active outside Decor mode) -->
    ${showInteractiveOverlays ? `
      <g class="room-interactive-zones">
        <rect x="142" y="38" width="124" height="96" rx="12" fill="transparent" data-action="room-prop" data-prop-id="loft_skylight" role="button" tabindex="0" aria-label="Wish on a Shooting Star" style="cursor:pointer"/>
        <rect x="134" y="138" width="140" height="32" rx="8" fill="transparent" data-action="sit-seat" data-seat-id="seat_loft_window" role="button" tabindex="0" aria-label="Sit by Skylight Window" style="cursor:pointer"/>
        <rect x="18" y="126" width="104" height="118" rx="10" fill="transparent" data-action="room-prop" data-prop-id="loft_shelf" role="button" tabindex="0" aria-label="Squeak a Plushie" style="cursor:pointer"/>
        <rect x="282" y="154" width="96" height="98" rx="12" fill="transparent" data-action="tap-jukebox" role="button" tabindex="0" aria-label="Play Vinyl Jukebox" style="cursor:pointer"/>
      </g>
    ` : ''}

    <!-- 5b. Chalk anchors below #room-depth-stage so avatars always win clicks -->
    ${chalkAnchorsMarkup}
    ${petStageShell}

    <!-- 6. Unified dynamic Y-depth stage (loft bed, avatars, pets) -->
    ${buildSortedDepthStage(depthItems)}
    ${showInteractiveOverlays ? `
      <rect x="156" y="330" width="176" height="62" rx="16" fill="transparent" data-action="sit-seat" data-seat-id="seat_loft_bed" role="button" tabindex="0" aria-label="Sit on Loft Bed" style="cursor:pointer"/>
    ` : ''}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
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
