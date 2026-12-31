// Second Home v24: Hand-Inked Japanese Picture-Book Matte-Gouache Back-Wall Spots (14 Spots x 4 Tiers)
// + Fixed Openable Side Windows & Sconces + Crisp 110x86 Tier-Accurate Decor Thumbnails.
// Strict Rules: Pure printable ASCII only (ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis).
// Ink Hierarchy: #3B2820 (1.6px outer silhouette, 1.15px inner seams), #6E5041 @ 0.38 (0.9px grain).
// Shading & GPU: 3-value matte gouache cel shading, flat rgba(59,40,32,0.14) contact shadow,
// pure #3B2820 warm espresso ink, GPU transform/opacity only, inner fx-part wrappers.

const INK = '#3B2820';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';
const SHADOW = 'rgba(59,40,32,0.14)';

const SW_OUT = '1.6';
const SW_IN = '1.15';
const SW_GR = '0.9';

export const WALL_SPOT_META = {
  spot_window:      { roomId: 'bakery',  label: 'Bay Window Nook',      x: 120, y: 52,  w: 160, h: 198, kind: 'window' },
  spot_wall:        { roomId: 'bakery',  label: 'Memory Wall',          x: 20,  y: 56,  w: 92,  h: 112, kind: 'wall' },
  spot_hearth:      { roomId: 'bakery',  label: 'Baking Hearth',        x: 296, y: 116, w: 90,  h: 134, kind: 'floorWall' },
  living_tv:        { roomId: 'living',  label: 'Cinema TV & Credenza', x: 82,  y: 28,  w: 236, h: 222, kind: 'floorWall' },
  living_fireplace: { roomId: 'living',  label: 'Mantel Fireplace',     x: 320, y: 144, w: 68,  h: 106, kind: 'floorWall' },
  kitchen_fridge:   { roomId: 'kitchen', label: 'Pastel Fridge',        x: 28,  y: 150, w: 70,  h: 102, kind: 'floorWall' },
  kitchen_range:    { roomId: 'kitchen', label: 'Chef Range',           x: 130, y: 106, w: 118, h: 146, kind: 'floorWall' },
  office_window:    { roomId: 'office',  label: 'Studio Window',        x: 146, y: 48,  w: 108, h: 116, kind: 'window' },
  patio_pergola:    { roomId: 'garden',  label: 'Garden Pergola',       x: 12,  y: 0,   w: 376, h: 86,  kind: 'skyArbor' },
  patio_pond:       { roomId: 'garden',  label: 'Lily & Koi Pond',      x: 252, y: 246, w: 136, h: 66,  kind: 'gardenFloor' },
  loft_skylight:    { roomId: 'loft',    label: 'Attic Skylight',       x: 126, y: 48,  w: 148, h: 202, kind: 'window' },
  loft_shelf:       { roomId: 'loft',    label: 'Plushie Cubbies',      x: 12,  y: 104, w: 100, h: 146, kind: 'floorWall' },
  bath_vanity:      { roomId: 'bath',    label: 'Twin Spa Vanity',      x: 24,  y: 114, w: 138, h: 136, kind: 'floorWall' },
  bath_window:      { roomId: 'bath',    label: 'Onsen Arch Window',    x: 204, y: 56,  w: 140, h: 194, kind: 'window' },
};

export const WALL_SPOT_IDS = Object.keys(WALL_SPOT_META);

export function isWallSpotId(spotId) {
  return Boolean(spotId && Object.prototype.hasOwnProperty.call(WALL_SPOT_META, spotId));
}

// Exact 12 cubby coordinates for live ownedPlushies in loft_shelf (18x18 scaled plushie top-left)
export const LOFT_SHELF_CUBBY_SLOTS = [
  { x: 41, y: 117 },
  { x: 65, y: 117 },
  { x: 89, y: 117 },
  { x: 17, y: 151 },
  { x: 41, y: 151 },
  { x: 65, y: 151 },
  { x: 89, y: 151 },
  { x: 17, y: 185 },
  { x: 41, y: 185 },
  { x: 65, y: 185 },
  { x: 89, y: 185 },
  { x: 89, y: 86 },
];

// Exact 6 sticky-note coordinates on the 1.45H human-scale kitchen_fridge (28..98, 150..252)
export const KITCHEN_FRIDGE_NOTE_SLOTS = [
  [43, 163, -5],
  [63, 161, 4],
  [82, 164, -4],
  [45, 177, 5],
  [64, 178, -4],
  [81, 176, 4],
];

const DEFAULT_ROOM_FX = {
  bakery:  { windowOpen: false, curtainsOpen: true,  ovenOpen: false, lampOn: true },
  living:  { windowOpen: false, curtainsOpen: true,  drawerOpen: false, lampOn: true },
  kitchen: { windowOpen: false, fridgeOpen: false,   ovenOpen: false, drawerOpen: false },
  office:  { windowOpen: false, curtainsOpen: true,  drawerOpen: false, lampOn: true },
  garden:  { windowOpen: false, lanternOn: true,     spoutOn: true,   basketOpen: false },
  loft:    { windowOpen: false, curtainsOpen: true,  drawerOpen: false, lampOn: true },
  bath:    { windowOpen: false, cabinetOpen: false,  steamBoost: false, lampOn: true },
};

// ============================================================================
// IDEMPOTENT GPU-ONLY INTERACTIVE FX STYLES (transform & opacity ONLY)
// ============================================================================

const WALL_SPOTS_STYLE_CSS = `
  .room-diorama-svg .fx-part,
  .wall-spot-thumb-svg .fx-part {
    transform-box: fill-box;
    transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease;
  }
  .room-diorama-svg .fx-part.fx-hinge-left,
  .wall-spot-thumb-svg .fx-part.fx-hinge-left {
    transform-origin: left center;
    transform: scaleX(1);
  }
  .room-diorama-svg .fx-part.fx-hinge-left.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-hinge-left.is-fx-open {
    transform: scaleX(0.36);
  }
  .room-diorama-svg .fx-part.fx-hinge-right,
  .wall-spot-thumb-svg .fx-part.fx-hinge-right {
    transform-origin: right center;
    transform: scaleX(1);
  }
  .room-diorama-svg .fx-part.fx-hinge-right.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-hinge-right.is-fx-open {
    transform: scaleX(0.36);
  }
  .room-diorama-svg .fx-part.fx-slide-up,
  .wall-spot-thumb-svg .fx-part.fx-slide-up {
    transform-origin: center top;
    transform: translate3d(0, 0, 0);
  }
  .room-diorama-svg .fx-part.fx-slide-up.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-slide-up.is-fx-open {
    transform: translate3d(0, -24px, 0);
  }
  .room-diorama-svg .fx-part.fx-slide-left,
  .wall-spot-thumb-svg .fx-part.fx-slide-left {
    transform-origin: left center;
    transform: translate3d(0, 0, 0);
  }
  .room-diorama-svg .fx-part.fx-slide-left.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-slide-left.is-fx-open {
    transform: translate3d(-26px, 0, 0);
  }
  .room-diorama-svg .fx-part.fx-drawer-slide,
  .wall-spot-thumb-svg .fx-part.fx-drawer-slide {
    transform-origin: center top;
    transform: translate3d(0, 0, 0);
  }
  .room-diorama-svg .fx-part.fx-drawer-slide.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-drawer-slide.is-fx-open {
    transform: translate3d(0, 8px, 0);
  }
  .room-diorama-svg .fx-part.fx-tilt-up,
  .wall-spot-thumb-svg .fx-part.fx-tilt-up {
    transform-origin: center top;
    transform: scaleY(1);
  }
  .room-diorama-svg .fx-part.fx-tilt-up.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-tilt-up.is-fx-open {
    transform: scaleY(0.78);
  }
  .room-diorama-svg .fx-part.fx-oven-door,
  .wall-spot-thumb-svg .fx-part.fx-oven-door {
    transform-origin: center bottom;
    transform: scaleY(1);
  }
  .room-diorama-svg .fx-part.fx-oven-door.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-oven-door.is-fx-open {
    transform: scaleY(0.46);
  }
  .room-diorama-svg .fx-part.fx-curtain-left,
  .wall-spot-thumb-svg .fx-part.fx-curtain-left {
    transform-origin: left top;
    transform: scaleX(1);
  }
  .room-diorama-svg .fx-part.fx-curtain-left.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-curtain-left.is-fx-open {
    transform: scaleX(0.38);
  }
  .room-diorama-svg .fx-part.fx-curtain-right,
  .wall-spot-thumb-svg .fx-part.fx-curtain-right {
    transform-origin: right top;
    transform: scaleX(1);
  }
  .room-diorama-svg .fx-part.fx-curtain-right.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-curtain-right.is-fx-open {
    transform: scaleX(0.38);
  }
  .room-diorama-svg .fx-part.fx-shade-roll,
  .wall-spot-thumb-svg .fx-part.fx-shade-roll {
    transform-origin: center top;
    transform: scaleY(1);
  }
  .room-diorama-svg .fx-part.fx-shade-roll.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-shade-roll.is-fx-open {
    transform: scaleY(0.18);
  }
  .room-diorama-svg .fx-part.fx-secret,
  .wall-spot-thumb-svg .fx-part.fx-secret {
    opacity: 0;
    pointer-events: none;
  }
  .room-diorama-svg .fx-part.fx-secret.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-secret.is-fx-open {
    opacity: 1;
  }
  .room-diorama-svg .fx-part.fx-lamp-glow,
  .wall-spot-thumb-svg .fx-part.fx-lamp-glow {
    opacity: 0;
    pointer-events: none;
  }
  .room-diorama-svg .fx-part.fx-lamp-glow.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-lamp-glow.is-fx-open {
    opacity: 1;
  }
  .room-diorama-svg .fx-part.fx-spout-flow,
  .wall-spot-thumb-svg .fx-part.fx-spout-flow {
    opacity: 0;
    pointer-events: none;
  }
  .room-diorama-svg .fx-part.fx-spout-flow.is-fx-open,
  .wall-spot-thumb-svg .fx-part.fx-spout-flow.is-fx-open {
    opacity: 1;
  }
  .room-diorama-svg .fx-part.fx-breeze-sway {
    transform-origin: center bottom;
  }
  .room-diorama-svg .fx-part.fx-breeze-sway.is-fx-open {
    animation: hcw-breeze-pot 2.8s ease-in-out infinite;
  }
  .room-diorama-svg .fx-part.fx-breeze-hang {
    transform-origin: center top;
  }
  .room-diorama-svg .fx-part.fx-breeze-hang.is-fx-open {
    animation: hcw-breeze-chime 2.6s ease-in-out infinite;
  }
  .room-diorama-svg .hcw-ripple-ring {
    transform-box: fill-box;
    transform-origin: center;
    animation: hcw-pond-ripple 3.2s ease-out infinite;
  }
  .room-diorama-svg .hcw-ripple-ring-b {
    transform-box: fill-box;
    transform-origin: center;
    animation: hcw-pond-ripple 3.2s ease-out 1.6s infinite;
  }
  .room-diorama-svg .hcw-pendulum {
    transform-box: fill-box;
    transform-origin: center top;
    animation: hcw-clock-swing 2.2s ease-in-out infinite;
  }
  .room-diorama-svg .hcw-koi-bob {
    transform-box: fill-box;
    transform-origin: center;
    animation: hcw-water-bob 4.2s ease-in-out infinite;
  }
  @keyframes hcw-breeze-pot {
    0%, 100% { transform: rotate(-3.5deg); }
    50%      { transform: rotate(3.8deg); }
  }
  @keyframes hcw-breeze-chime {
    0%, 100% { transform: rotate(-6.2deg); }
    50%      { transform: rotate(6.4deg); }
  }
  @keyframes hcw-pond-ripple {
    0%   { transform: scale(0.38); opacity: 0.78; }
    100% { transform: scale(1.32); opacity: 0; }
  }
  @keyframes hcw-clock-swing {
    0%, 100% { transform: rotate(-8deg); }
    50%      { transform: rotate(8deg); }
  }
  @keyframes hcw-water-bob {
    0%, 100% { transform: translate3d(-2px, 0, 0); }
    50%      { transform: translate3d(2.5px, -1.2px, 0); }
  }
  html[data-power-mode="saver"] .room-diorama-svg .fx-part,
  html[data-power-mode="saver"] .room-diorama-svg .hcw-ripple-ring,
  html[data-power-mode="saver"] .room-diorama-svg .hcw-ripple-ring-b,
  html[data-power-mode="saver"] .room-diorama-svg .hcw-pendulum,
  html[data-power-mode="saver"] .room-diorama-svg .hcw-koi-bob,
  html[data-power-mode="cool"] .room-diorama-svg .fx-part,
  html[data-power-mode="cool"] .room-diorama-svg .hcw-ripple-ring,
  html[data-power-mode="cool"] .room-diorama-svg .hcw-ripple-ring-b,
  html[data-power-mode="cool"] .room-diorama-svg .hcw-pendulum,
  html[data-power-mode="cool"] .room-diorama-svg .hcw-koi-bob,
  #game-screen[data-scene-paused="true"] .room-diorama-svg .fx-part,
  #game-screen[data-scene-paused="true"] .room-diorama-svg .hcw-ripple-ring,
  #game-screen[data-scene-paused="true"] .room-diorama-svg .hcw-ripple-ring-b,
  #game-screen[data-scene-paused="true"] .room-diorama-svg .hcw-pendulum,
  #game-screen[data-scene-paused="true"] .room-diorama-svg .hcw-koi-bob {
    animation-play-state: paused !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .room-diorama-svg .fx-part,
    .room-diorama-svg .hcw-ripple-ring,
    .room-diorama-svg .hcw-ripple-ring-b,
    .room-diorama-svg .hcw-pendulum,
    .room-diorama-svg .hcw-koi-bob {
      animation: none !important;
      transition: none !important;
    }
  }
`;

export function ensureWallSpotStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('sh-wall-spots-styles')) return;
  const style = document.createElement('style');
  style.id = 'sh-wall-spots-styles';
  style.textContent = WALL_SPOTS_STYLE_CSS;
  document.head.appendChild(style);
}

ensureWallSpotStyles();

// ============================================================================
// CORE VECTOR & HITBOX PRIMITIVES
// ============================================================================

function clampTier(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

function f1(n) {
  return Number(n || 0).toFixed(1);
}

function escAttr(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolveFx(ctx, roomId, key) {
  const fallback = DEFAULT_ROOM_FX[roomId]?.[key] ?? false;
  if (ctx?.isThumb || ctx?.thumb) return fallback;
  if (typeof ctx?.[key] === 'boolean') return ctx[key];
  if (ctx?.roomFx && typeof ctx.roomFx[key] === 'boolean') return ctx.roomFx[key];
  const stVal = ctx?.state?.ui?.roomFx?.[roomId]?.[key];
  if (typeof stVal === 'boolean') return stVal;
  return fallback;
}

function fxOpenTag(fxKey, modClass, isOpen) {
  const cls = `fx-part ${modClass}${isOpen ? ' is-fx-open' : ''}`;
  const stateVal = isOpen ? 'open' : 'closed';
  const presOpacity =
    !isOpen && (modClass === 'fx-secret' || modClass === 'fx-lamp-glow' || modClass === 'fx-spout-flow')
      ? ' opacity="0"'
      : '';
  return `<g class="${cls}" data-fx-target="${escAttr(fxKey)}" data-fx-state="${stateVal}"${presOpacity}>`;
}

function fxHitRect({ x, y, w, h, rx = 7, roomId, fxKey, sound = 'woodClick', burst = '', label, isOpen = false }) {
  const burstAttr = burst ? ` data-fx-burst="${escAttr(burst)}"` : '';
  return `<rect class="room-hitbox-rect" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="transparent" data-action="toggle-room-fx" data-fx-room="${escAttr(roomId)}" data-fx-key="${escAttr(fxKey)}" data-fx-sound="${escAttr(sound)}"${burstAttr} role="button" tabindex="0" aria-pressed="${isOpen ? 'true' : 'false'}" aria-label="${escAttr(label)}" style="cursor:pointer"/>`;
}

function actHitRect({ x, y, w, h, rx = 7, action, label, extra = '' }) {
  const extraPart = extra ? ` ${extra}` : '';
  return `<rect class="room-hitbox-rect" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="transparent" data-action="${escAttr(action)}"${extraPart} role="button" tabindex="0" aria-label="${escAttr(label)}" style="cursor:pointer"/>`;
}

// 3-value matte gouache cel box (base + right/bottom cel shadow + top/left cream rim + #3B2820 ink)
function celRect(x, y, w, h, base, shade, rx = 2.5, sw = SW_OUT) {
  const shW = Math.max(2, Math.min(8, w * 0.12));
  const shH = Math.max(2, Math.min(7, h * 0.14));
  return `
    <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${base}"/>
    <path d="M${f1(x + w - shW)} ${f1(y + 1)} L${f1(x + w - 1)} ${f1(y + 1)} L${f1(x + w - 1)} ${f1(y + h - 1)} L${f1(x + 1)} ${f1(y + h - 1)} L${f1(x + 1)} ${f1(y + h - shH)} L${f1(x + w - shW)} ${f1(y + h - shH)} Z" fill="${shade}" opacity="0.88"/>
    <line x1="${f1(x + rx + 1)}" y1="${f1(y + 1.5)}" x2="${f1(x + w - rx - 2)}" y2="${f1(y + 1.5)}" stroke="${CREAM_HI}" stroke-width="1.25" stroke-linecap="round" opacity="0.76"/>
    <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
  `;
}

// 20-deg orthographic foreshortened top slab + front lip
function celDeck25D(x, y, w, topDepth, lipH, topFill, lipFill, shadeFill) {
  const inset = Math.min(6, Math.max(2.5, topDepth * 0.36));
  const x0 = f1(x);
  const x1 = f1(x + w);
  const xi0 = f1(x + inset);
  const xi1 = f1(x + w - inset);
  const y0 = f1(y);
  const yMid = f1(y + topDepth);
  const yBot = f1(y + topDepth + lipH);
  return `
    <polygon points="${xi0},${y0} ${xi1},${y0} ${x1},${yMid} ${x0},${yMid}" fill="${topFill}" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
    <line x1="${f1(x + inset + 3)}" y1="${f1(y + 1.6)}" x2="${f1(x + w - inset - 3)}" y2="${f1(y + 1.6)}" stroke="${CREAM_HI}" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
    <rect x="${x0}" y="${yMid}" width="${f1(w)}" height="${f1(lipH)}" rx="1.4" fill="${lipFill}" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
    <rect x="${f1(x + 2)}" y="${f1(y + topDepth + lipH - 2.2)}" width="${f1(w - 4)}" height="1.8" fill="${shadeFill}" opacity="0.75"/>
  `;
}

function grainLines(lines) {
  return lines
    .map(
      ([x1, y1, x2, y2]) =>
        `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${GRAIN}" stroke-width="${SW_GR}" stroke-opacity="0.38" stroke-linecap="round"/>`
    )
    .join('');
}

function drawGlassGlint(x, y, len = 14) {
  return `
    <line x1="${f1(x)}" y1="${f1(y + len)}" x2="${f1(x + len * 0.72)}" y2="${f1(y)}" stroke="${CREAM_HI}" stroke-width="1.8" stroke-linecap="round" opacity="0.52"/>
    <line x1="${f1(x + 5)}" y1="${f1(y + len + 2)}" x2="${f1(x + 5 + len * 0.45)}" y2="${f1(y + len * 0.4)}" stroke="${CREAM_HI}" stroke-width="1.2" stroke-linecap="round" opacity="0.38"/>
  `;
}

function drawFairyBulb(cx, cy, r = 2.6, bulbFill = '#FFF19E') {
  return `
    <rect x="${f1(cx - 1.1)}" y="${f1(cy - r - 1.8)}" width="2.2" height="2.2" rx="0.6" fill="#8C6B4E" stroke="${INK}" stroke-width="0.9"/>
    <circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${bulbFill}" stroke="${INK}" stroke-width="1.05"/>
    <circle cx="${f1(cx - r * 0.28)}" cy="${f1(cy - r * 0.28)}" r="${f1(r * 0.32)}" fill="${CREAM_HI}"/>
  `;
}

function drawCelHalo(cx, cy, rOuter = 16, rInner = 8, opOuter = 0.2, opInner = 0.34) {
  return `
    <circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rOuter)}" fill="#FFE894" fill-opacity="${opOuter}"/>
    <circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rInner)}" fill="#FFF6C4" fill-opacity="${opInner}"/>
  `;
}

function drawJamJar(cx, baseY, w, h, jamFill, lidFill = '#F6B4C0') {
  const x = cx - w / 2;
  const y = baseY - h;
  return `
    <rect x="${f1(x)}" y="${f1(y + 2.5)}" width="${f1(w)}" height="${f1(h - 2.5)}" rx="2.4" fill="#FFF9EE" stroke="${INK}" stroke-width="${SW_IN}"/>
    <rect x="${f1(x + 1.2)}" y="${f1(y + 5)}" width="${f1(w - 2.4)}" height="${f1(h - 6.2)}" rx="1.6" fill="${jamFill}"/>
    <rect x="${f1(x + w * 0.2)}" y="${f1(y + h * 0.44)}" width="${f1(w * 0.6)}" height="${f1(Math.max(3, h * 0.26))}" rx="1" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.85"/>
    <rect x="${f1(x - 0.8)}" y="${f1(y)}" width="${f1(w + 1.6)}" height="3.2" rx="1.3" fill="${lidFill}" stroke="${INK}" stroke-width="${SW_IN}"/>
    <line x1="${f1(x + 2)}" y1="${f1(y + 5.5)}" x2="${f1(x + 2)}" y2="${f1(baseY - 2.2)}" stroke="${CREAM_HI}" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
  `;
}

function drawSteamWisp(x, y, h = 10, cls = 'hcr-steam-drift') {
  return `
    <g transform="translate(${f1(x)}, ${f1(y)})">
      <g class="${cls}">
        <path d="M0 0 C-2.6 ${f1(-h * 0.35)} 2.6 ${f1(-h * 0.68)} 0 ${f1(-h)}" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
      </g>
    </g>
  `;
}

// ============================================================================
// 1. BAKERY: spot_window (120, 52, 160, 198 -> x:120..280, y:52..250)
// Cutout: { type:'arch', x:120, y:52, w:160, h:130 } -> x:120..280, y:52..182
// ============================================================================

function renderBakeryWindowTier(tier, ctx) {
  const winOpen = resolveFx(ctx, 'bakery', 'windowOpen');
  const curOpen = resolveFx(ctx, 'bakery', 'curtainsOpen');

  const frameCol = tier === 0 ? '#DDA66E' : tier === 1 ? '#F5EAD8' : tier === 2 ? '#BBD8C0' : '#F8F1E4';
  const frameSh  = tier === 0 ? '#C08850' : tier === 1 ? '#DCCBB2' : tier === 2 ? '#94B89B' : '#DFD2BC';
  const trimBrass = tier === 3 ? '#D9A44E' : frameCol;

  // Outer arch window surround inset inside r=80 semicircular cutout (center 200,132) so zero wallpaper corners show!
  const spandrelOuter = `
    <path d="M116 48 L284 48 L284 186 L116 186 Z
             M126 178 L274 178 L274 132 A74 74 0 0 0 126 132 Z"
          fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
    <path d="M126 178 L126 132 A74 74 0 0 1 274 132 L274 178 Z"
          fill="none" stroke="${trimBrass}" stroke-width="2.4"/>
    <path d="M126 178 L126 132 A74 74 0 0 1 274 132 L274 178 Z"
          fill="none" stroke="${INK}" stroke-width="${SW_IN}"/>
  `;

  // Fixed transom bar at y=112 + fanlight muntins inside upper arch
  const transomMarkup =
    tier === 3
      ? `
        <rect x="129" y="110" width="142" height="4.5" fill="${trimBrass}" stroke="${INK}" stroke-width="${SW_IN}"/>
        <path d="M200 58 L200 110 M152 76 Q200 108 248 76 M136 96 Q168 110 200 110 Q232 110 264 96"
              fill="none" stroke="${trimBrass}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M200 58 L200 110 M152 76 Q200 108 248 76 M136 96 Q168 110 200 110 Q232 110 264 96"
              fill="none" stroke="${INK}" stroke-width="${SW_IN}" stroke-linecap="round"/>
      `
      : `
        <rect x="129" y="110" width="142" height="4.5" fill="${frameCol}" stroke="${INK}" stroke-width="${SW_IN}"/>
        <line x1="200" y1="58" x2="200" y2="110" stroke="${frameCol}" stroke-width="3.2"/>
        <line x1="200" y1="58" x2="200" y2="110" stroke="${INK}" stroke-width="${SW_IN}"/>
        <line x1="154" y1="74" x2="184" y2="110" stroke="${frameCol}" stroke-width="2.8"/>
        <line x1="154" y1="74" x2="184" y2="110" stroke="${INK}" stroke-width="1"/>
        <line x1="246" y1="74" x2="216" y2="110" stroke="${frameCol}" stroke-width="2.8"/>
        <line x1="246" y1="74" x2="216" y2="110" stroke="${INK}" stroke-width="1"/>
      `;

  // Tier 2 exterior striped cafe awning clipped cleanly inside upper arch glass
  const tier2Awning =
    tier === 2
      ? `<g pointer-events="none">
           ${[0, 1, 2, 3, 4, 5]
             .map((i) => {
               const ax = 146 + i * 18;
               const col = i % 2 === 0 ? '#F28292' : '#FFF9EE';
               return `<path d="M${ax} 66 L${ax + 18} 66 L${ax + 18} 86 C${ax + 18} 91 ${ax} 91 ${ax} 86 Z" fill="${col}" stroke="${INK}" stroke-width="${SW_IN}"/>`;
             })
             .join('')}
         </g>`
      : '';

  // Openable left & right casement sashes (y:114.5..177, transparent panes!)
  const leftSash = `
    ${fxOpenTag('windowOpen', 'fx-hinge-left', winOpen)}
      <path d="M127 114.5 L199 114.5 L199 177 L127 177 Z M133 120 L193 120 L193 171.5 L133 171.5 Z"
            fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="133" y1="146" x2="193" y2="146" stroke="${frameCol}" stroke-width="2.8"/>
      <line x1="133" y1="146" x2="193" y2="146" stroke="${INK}" stroke-width="1"/>
      <line x1="163" y1="120" x2="163" y2="171.5" stroke="${frameCol}" stroke-width="2.6"/>
      <line x1="163" y1="120" x2="163" y2="171.5" stroke="${INK}" stroke-width="1"/>
      <rect x="194" y="142" width="3" height="8" rx="1.2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
      ${drawGlassGlint(138, 124, 14)}
    </g>
  `;

  const rightSash = `
    ${fxOpenTag('windowOpen', 'fx-hinge-right', winOpen)}
      <path d="M201 114.5 L273 114.5 L273 177 L201 177 Z M207 120 L267 120 L267 171.5 L207 171.5 Z"
            fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="207" y1="146" x2="267" y2="146" stroke="${frameCol}" stroke-width="2.8"/>
      <line x1="207" y1="146" x2="267" y2="146" stroke="${INK}" stroke-width="1"/>
      <line x1="237" y1="120" x2="237" y2="171.5" stroke="${frameCol}" stroke-width="2.6"/>
      <line x1="237" y1="120" x2="237" y2="171.5" stroke="${INK}" stroke-width="1"/>
      <rect x="203" y="142" width="3" height="8" rx="1.2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
      ${drawGlassGlint(242, 150, 13)}
    </g>
  `;

  // Cafe curtains below transom bar (y:113..177; pre-gathered in static thumb mode so sky/mullions shine!)
  const curFill = tier === 3 ? '#F4CED8' : tier === 2 ? '#FFF5E6' : '#FAF0E1';
  const curTrim = tier === 3 ? '#D9A44E' : tier === 2 ? '#F28A98' : '#D5B895';
  const curLeftEnd = ctx.isThumb ? 154 : 198;
  const curRightStart = ctx.isThumb ? 246 : 202;
  const curtainsMarkup = `
    <line x1="124" y1="113" x2="276" y2="113" stroke="#9C704C" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="124" cy="113" r="2.5" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
    <circle cx="276" cy="113" r="2.5" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
    ${fxOpenTag('curtainsOpen', 'fx-curtain-left', curOpen)}
      <path d="M127 114 L${curLeftEnd} 114 L${curLeftEnd - 2} 175 C${curLeftEnd - 10} 178 136 174 127 176 Z"
            fill="${curFill}" fill-opacity="0.94" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>
      <line x1="129" y1="170" x2="${curLeftEnd - 3}" y2="170" stroke="${curTrim}" stroke-width="2.2"/>
      ${grainLines([[138, 118, 137, 168], ...(ctx.isThumb ? [] : [[158, 118, 156, 168], [180, 118, 178, 168]])])}
    </g>
    ${fxOpenTag('curtainsOpen', 'fx-curtain-right', curOpen)}
      <path d="M${curRightStart} 114 L273 114 L273 176 C264 174 ${curRightStart + 10} 178 ${curRightStart + 2} 175 Z"
            fill="${curFill}" fill-opacity="0.94" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>
      <line x1="${curRightStart + 3}" y1="170" x2="271" y2="170" stroke="${curTrim}" stroke-width="2.2"/>
      ${grainLines([[262, 118, 263, 168], ...(ctx.isThumb ? [] : [[242, 118, 244, 168], [220, 118, 222, 168]])])}
    </g>
  `;

  // Tier 1 valance below transom bar / Tier 3 trailing ivy & twin hanging brass Edison lanterns
  let upperDecor = '';
  if (tier === 1) {
    upperDecor = `
      <path d="M126 110 L274 110 L274 122 C262 127 250 127 238 122 C226 127 212 127 200 122 C188 127 174 127 162 122 C150 127 138 127 126 122 Z"
            fill="#F7EFE0" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <path d="M130 119 Q146 124 162 119 Q180 124 200 119 Q220 124 238 119 Q254 124 270 119"
            fill="none" stroke="#9EB894" stroke-width="1.3" stroke-dasharray="3 2"/>
    `;
  } else if (tier === 3) {
    const lampOn = resolveFx(ctx, 'bakery', 'lampOn');
    upperDecor = `
      <g pointer-events="none">
        <!-- Trailing conservatory ivy along left & right jambs -->
        <path d="M122 62 C116 86 125 112 119 144 M278 62 C284 88 275 114 281 146" fill="none" stroke="#4D8F52" stroke-width="1.8" stroke-linecap="round"/>
        ${[
          [121, 72, -24], [126, 88, 18], [119, 106, -20], [124, 124, 22], [119, 140, -16],
          [279, 74, 24], [274, 90, -18], [281, 108, 20], [276, 126, -22], [281, 142, 16],
        ]
          .map(([lx, ly, rot]) => `<ellipse cx="${lx}" cy="${ly}" rx="4.6" ry="2.6" transform="rotate(${rot} ${lx} ${ly})" fill="#74BC72" stroke="${INK}" stroke-width="1"/>`)
          .join('')}
        <!-- Twin hanging brass lanterns cleanly suspended inside arch glass -->
        ${[168, 232]
          .map(
            (lx) => `
            <line x1="${lx}" y1="65" x2="${lx}" y2="75" stroke="${INK}" stroke-width="1.3"/>
            ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
              ${drawCelHalo(lx, 84, 16, 8.5, 0.24, 0.38)}
            </g>
            <polygon points="${lx - 5.5},77 ${lx + 5.5},77 ${lx + 4.5},90 ${lx - 4.5},90" fill="#FFF4BC" fill-opacity="0.9" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>
            <path d="M${lx - 6.5} 77 L${lx} 72.5 L${lx + 6.5} 77 Z" fill="#D9A44E" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>
            <rect x="${lx - 5}" y="90" width="10" height="2.2" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
            <circle cx="${lx}" cy="83.5" r="2" fill="#FFFDF7"/>`
          )
          .join('')}
      </g>
    `;
  }

  // Sill & Tier 2 flower-box + cooling pie + bluebird
  let sillProps = `
    ${celDeck25D(114, 178, 172, 7, 5, frameCol, frameCol, frameSh)}
  `;
  if (tier === 2) {
    sillProps += `
      <!-- Blooming strawberry flower box -->
      ${celRect(126, 170, 96, 15, '#D5935A', '#B5743E', 2.5, SW_OUT)}
      ${[134, 148, 162, 176, 190, 204, 214]
        .map((bx, i) => `<circle cx="${bx}" cy="${169 - (i % 2) * 2}" r="5.2" fill="${i % 2 === 0 ? '#67B868' : '#84CE7E'}" stroke="${INK}" stroke-width="1.1"/>`)
        .join('')}
      ${[140, 168, 196]
        .map((fx) => `<circle cx="${fx}" cy="167" r="2.6" fill="#FFFDF7" stroke="${INK}" stroke-width="0.9"/><circle cx="${fx}" cy="167" r="1" fill="#FFE066"/>`)
        .join('')}
      ${[154, 182, 208]
        .map((sx) => `<path d="M${sx - 2.4} 173 C${sx - 2.8} 170 ${sx + 2.8} 170 ${sx + 2.4} 173 C${sx + 1.8} 176 ${sx} 177.5 ${sx} 177.5 C${sx} 177.5 ${sx - 1.8} 176 ${sx - 2.4} 173 Z" fill="#F05A6E" stroke="${INK}" stroke-width="0.95"/>`)
        .join('')}
      <!-- Cooling lattice berry pie on sill -->
      <ellipse cx="240" cy="181" rx="12" ry="3.8" fill="#E8A65D" stroke="${INK}" stroke-width="${SW_IN}"/>
      <ellipse cx="240" cy="179.5" rx="10" ry="3" fill="#F6C886" stroke="${INK}" stroke-width="1"/>
      <line x1="233" y1="179.5" x2="247" y2="179.5" stroke="#D4586A" stroke-width="1.3"/>
      <line x1="240" y1="177" x2="240" y2="182" stroke="#D4586A" stroke-width="1.3"/>
      ${drawSteamWisp(238, 174, 8, 'hcr-steam-drift')}
      ${drawSteamWisp(243, 175, 7, 'hcr-steam-drift-b')}
      <!-- Perched pastel bluebird -->
      <g pointer-events="none">
        <ellipse cx="264" cy="176" rx="5.2" ry="4.1" fill="#7EC2F2" stroke="${INK}" stroke-width="1.15"/>
        <circle cx="260.5" cy="172.5" r="3.4" fill="#96D2FA" stroke="${INK}" stroke-width="1.15"/>
        <polygon points="257,172.5 254.2,173.4 257,174.3" fill="#FFB84D" stroke="${INK}" stroke-width="0.85"/>
        <circle cx="259.6" cy="172" r="0.8" fill="${INK}"/>
        <path d="M268 175 L273 172.5 L271.5 176.5 Z" fill="#5CA4DC" stroke="${INK}" stroke-width="1"/>
      </g>
    `;
  }

  // Built-in window bench / daybed (y:190..250)
  let benchMarkup = `<ellipse cx="200" cy="250" rx="84" ry="5" fill="${SHADOW}"/>`;
  if (tier === 0) {
    // T0: Bare honey-pine cottage bench
    benchMarkup += `
      ${celRect(124, 190, 152, 32, '#F3E6D0', '#DFCEB2', 2, SW_IN)}
      ${celDeck25D(118, 220, 164, 8, 5, '#E8B67E', '#DDA66E', '#BF8850')}
      ${celRect(126, 233, 10, 17, '#D39A62', '#B57D48', 1.5, SW_OUT)}
      ${celRect(264, 233, 10, 17, '#D39A62', '#B57D48', 1.5, SW_OUT)}
      <rect x="136" y="233" width="128" height="8" fill="#C9905A" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${grainLines([[136, 224, 188, 224], [208, 224, 262, 224]])}
    `;
  } else if (tier === 1) {
    // T1: Sunlit Window Daybed + cream mattress + 3 gingham bolsters + knit throw
    benchMarkup += `
      ${celRect(120, 222, 160, 28, '#EAD9C0', '#D2BEA0', 2.5, SW_OUT)}
      ${celRect(128, 227, 68, 18, '#F6ECDC', '#DFD0BA', 2, SW_IN)}
      ${celRect(204, 227, 68, 18, '#F6ECDC', '#DFD0BA', 2, SW_IN)}
      <!-- Plush tufted cream mattress -->
      <rect x="118" y="208" width="164" height="15" rx="6" fill="#FFF9EE" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <path d="M122 218 L278 218" stroke="#E5D5BE" stroke-width="2" stroke-linecap="round"/>
      <!-- 3 gingham bolsters -->
      <rect x="126" y="193" width="26" height="17" rx="5" transform="rotate(-6 139 201)" fill="#FAD0D8" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="131" y1="201" x2="149" y2="199" stroke="#E88A9A" stroke-width="1.3" stroke-dasharray="3 2"/>
      <rect x="156" y="195" width="28" height="16" rx="5" fill="#CFE6C8" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="160" y1="203" x2="180" y2="203" stroke="#8CB884" stroke-width="1.3" stroke-dasharray="3 2"/>
      <rect x="246" y="193" width="26" height="17" rx="5" transform="rotate(6 259 201)" fill="#FFEAB0" stroke="${INK}" stroke-width="${SW_IN}"/>
      <!-- Draped terracotta knit throw -->
      <path d="M222 208 L252 208 L256 238 C246 241 232 241 220 237 Z" fill="#E69574" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>
      <line x1="224" y1="228" x2="253" y2="228" stroke="#FFF4E4" stroke-width="1.6" stroke-dasharray="2.5 2"/>
    `;
  } else if (tier === 2) {
    // T2: Sage beadboard storage bench + berry-piped cushion
    benchMarkup += `
      ${celRect(120, 220, 160, 30, '#BBD8C0', '#96B89C', 2.5, SW_OUT)}
      ${grainLines([[140, 222, 140, 248], [160, 222, 160, 248], [180, 222, 180, 248], [200, 222, 200, 248], [220, 222, 220, 248], [240, 222, 240, 248], [260, 222, 260, 248]])}
      <rect x="118" y="208" width="164" height="13" rx="5.5" fill="#FFF7EA" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <line x1="123" y1="214.5" x2="277" y2="214.5" stroke="#F08090" stroke-width="1.5" stroke-dasharray="4 3"/>
      <ellipse cx="140" cy="202" rx="13" ry="7.5" fill="#F6B8C4" stroke="${INK}" stroke-width="${SW_IN}"/>
      <ellipse cx="260" cy="202" rx="13" ry="7.5" fill="#F6B8C4" stroke="${INK}" stroke-width="${SW_IN}"/>
    `;
  } else {
    // T3: Victorian velvet conservatory daybed + brass trim + croissant bolsters
    benchMarkup += `
      ${celRect(118, 220, 164, 30, '#F5ECE0', '#DBD0BE', 3, SW_OUT)}
      <rect x="126" y="226" width="68" height="18" rx="2" fill="#FFF9F0" stroke="#D9A44E" stroke-width="1.3"/>
      <rect x="206" y="226" width="68" height="18" rx="2" fill="#FFF9F0" stroke="#D9A44E" stroke-width="1.3"/>
      <rect x="116" y="205" width="168" height="16" rx="7" fill="#D97C90" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <path d="M124 213 L276 213" stroke="#B95D72" stroke-width="1.3" stroke-dasharray="10 8"/>
      <!-- Croissant & star bolsters -->
      <path d="M126 204 C124 194 134 189 144 193 C152 196 154 203 147 205 Z" fill="#F2B872" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M274 204 C276 194 266 189 256 193 C248 196 246 203 253 205 Z" fill="#F2B872" stroke="${INK}" stroke-width="${SW_IN}"/>
      <rect x="214" y="205" width="32" height="29" rx="3" fill="#FFF4DC" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="217" y1="227" x2="243" y2="227" stroke="#D9A44E" stroke-width="1.8"/>
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 116, y: 48, w: 168, h: 202, rx: 10, action: 'tap-spot', label: 'Customize Bay Window', extra: 'data-spot-id="spot_window"' });
    } else if (ctx.showInteractive) {
      hits = [
        fxHitRect({ x: 148, y: 58, w: 104, h: 114, roomId: 'bakery', fxKey: 'windowOpen', sound: 'woodClick', burst: 'petals', label: 'Open or Close Bakery Bay Window', isOpen: winOpen }),
        fxHitRect({ x: 118, y: 64, w: 28, h: 108, roomId: 'bakery', fxKey: 'curtainsOpen', sound: 'paper', label: 'Draw or Open Left Cafe Curtain', isOpen: curOpen }),
        fxHitRect({ x: 254, y: 64, w: 28, h: 108, roomId: 'bakery', fxKey: 'curtainsOpen', sound: 'paper', label: 'Draw or Open Right Cafe Curtain', isOpen: curOpen }),
        actHitRect({ x: 148, y: 173, w: 104, h: 21, rx: 6, action: 'room-prop', label: 'Breeze Sunny Bay Window Sill', extra: 'data-prop-id="bakery_window"' }),
        actHitRect({ x: 118, y: 196, w: 164, h: 54, rx: 10, action: 'sit-seat', label: 'Sit on Sunny Window Bench', extra: 'data-seat-id="seat_bakery_window"' }),
      ].join('\n');
    }
  }

  return `
    <g pointer-events="none">
      ${tier2Awning}
      ${spandrelOuter}
      ${transomMarkup}
      ${leftSash}
      ${rightSash}
      ${curtainsMarkup}
      ${sillProps}
      ${upperDecor}
      ${benchMarkup}
    </g>
    ${hits}
  `;
}

// ============================================================================
// 2. BAKERY: spot_wall (20, 56, 92, 112 -> x:20..112, y:56..168)
// T3 stained-glass roundel centered at (66, 92), r=28 matching shell cutout!
// ============================================================================

function drawPolaroid(cx, cy, rot, picCol, accentCol) {
  return `
    <g transform="translate(${f1(cx)}, ${f1(cy)}) rotate(${rot})">
      <rect x="-8.5" y="-9.5" width="17" height="20" rx="1.6" fill="${CREAM_HI}" stroke="${INK}" stroke-width="${SW_IN}"/>
      <rect x="-6.3" y="-7.3" width="12.6" height="11.2" rx="0.8" fill="${picCol}" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="0" cy="-1.6" r="2.8" fill="${accentCol}"/>
      <rect x="-1.2" y="-12" width="2.4" height="4.4" rx="0.8" fill="#D9A26B" stroke="${INK}" stroke-width="0.85"/>
    </g>
  `;
}

function renderBakeryWallTier(tier, ctx) {
  const lampOn = resolveFx(ctx, 'bakery', 'lampOn');
  let art = '';

  if (tier === 0) {
    // T0: Twine Photo Line (4 Polaroids + lower mini herb/jam ledge)
    art = `
      <circle cx="24" cy="70" r="2.8" fill="#C98E58" stroke="${INK}" stroke-width="${SW_IN}"/>
      <circle cx="108" cy="70" r="2.8" fill="#C98E58" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M24 70 Q66 83 108 70" fill="none" stroke="#8C6848" stroke-width="1.4" stroke-linecap="round"/>
      ${drawPolaroid(37, 84, -6, '#BDE3FA', '#FFE07A')}
      ${drawPolaroid(56, 87, 4, '#FAD2DC', '#E86E82')}
      ${drawPolaroid(76, 87, -4, '#CFE8C2', '#7CB868')}
      ${drawPolaroid(95, 83, 6, '#FFE8B6', '#E59A54')}
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${drawCelHalo(46, 74, 10, 5, 0.18, 0.3)}
        ${drawCelHalo(86, 74, 10, 5, 0.18, 0.3)}
      </g>
      ${drawFairyBulb(46, 75, 2.1)}
      ${drawFairyBulb(86, 75, 2.1)}
      <!-- Simple pine mini spice ledge at bottom for Pantry game -->
      ${celRect(28, 144, 76, 5.5, '#DDA66E', '#BE864E', 2, SW_OUT)}
      ${drawJamJar(46, 144, 9.5, 13, '#E86A7C', '#FAD0D8')}
      ${drawJamJar(66, 144, 9.5, 13, '#F2B84B', '#FFF0B8')}
      ${drawJamJar(85, 144, 9.5, 13, '#8AC278', '#D8F0CE')}
    `;
  } else if (tier === 1) {
    // T1: Fairy-Light Zakka Shelf + trailing pothos + glass tea/jam jars
    const bulbXs = [30, 48, 66, 84, 102];
    art = `
      <path d="M24 62 Q66 74 108 62" fill="none" stroke="${INK}" stroke-width="1.2"/>
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${bulbXs.map((bx, i) => drawCelHalo(bx, 66 + (i % 2) * 3, 12, 6, 0.22, 0.36)).join('')}
      </g>
      ${bulbXs.map((bx, i) => drawFairyBulb(bx, 67 + (i % 2) * 3, 2.4)).join('')}
      <!-- Upper honey-oak shelf -->
      ${celRect(24, 102, 84, 6, '#DDA46A', '#BD834C', 2, SW_OUT)}
      <polygon points="30,108 35,108 30,115" fill="#BD834C" stroke="${INK}" stroke-width="1.1"/>
      <polygon points="102,108 97,108 102,115" fill="#BD834C" stroke="${INK}" stroke-width="1.1"/>
      <!-- Trailing pothos pot on left -->
      <polygon points="29,90 41,90 39,102 31,102" fill="#E28862" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M32 94 C24 108 29 126 24 148 M36 93 C34 110 38 126 34 142" fill="none" stroke="#4D9452" stroke-width="1.6" stroke-linecap="round"/>
      ${[[33, 88], [39, 89], [27, 104], [28, 118], [25, 132], [24, 145], [35, 114], [35, 129]]
        .map(([lx, ly], idx) => `<ellipse cx="${lx}" cy="${ly}" rx="4.2" ry="2.6" transform="rotate(${idx % 2 ? 22 : -22} ${lx} ${ly})" fill="${idx % 2 ? '#7ED278' : '#5EB45E'}" stroke="${INK}" stroke-width="1"/>`)
        .join('')}
      ${drawPolaroid(58, 91, -4, '#FAD2DC', '#E86E82')}
      <!-- Enamel creamer pitcher + tea tin -->
      <rect x="76" y="88" width="11" height="14" rx="2" fill="#B8DEC4" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M92 91 L101 91 L102 102 L91 102 Z" fill="#FFF9EE" stroke="${INK}" stroke-width="${SW_IN}"/>
      <!-- Lower honey-oak jam shelf -->
      ${celRect(38, 146, 70, 6, '#DDA46A', '#BD834C', 2, SW_OUT)}
      ${drawJamJar(52, 146, 10.5, 15, '#E86478', '#FFB8C6')}
      ${drawJamJar(72, 146, 10.5, 15, '#F2B248', '#FFE8A0')}
      ${drawJamJar(92, 146, 10.5, 15, '#8E6BC8', '#DFCEFA')}
    `;
  } else if (tier === 2) {
    // T2: Carved Alpine Heart Cuckoo Clock + 3 pressed-wildflower frames + jam shelf
    art = `
      <!-- Fairy sconce bulbs flanking clock -->
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${drawCelHalo(30, 66, 13, 6.5, 0.22, 0.36)}
        ${drawCelHalo(102, 66, 13, 6.5, 0.22, 0.36)}
      </g>
      ${drawFairyBulb(30, 67, 2.5)}
      ${drawFairyBulb(102, 67, 2.5)}
      <!-- Pendulum behind clock base (outer static translate, inner animated class!) -->
      <g transform="translate(66, 106)">
        <g class="hcw-pendulum">
          <line x1="0" y1="0" x2="0" y2="17" stroke="#D9A44E" stroke-width="1.5"/>
          <path d="M0 21 C-3 18.5 -5 16.8 -5 15 C-5 13.4 -3.5 12.6 -2.1 13 C-1 13.3 -0.3 14 0 14.8 C0.3 14 1 13.3 2.1 13 C3.5 12.6 5 13.4 5 15 C5 16.8 3 18.5 0 21 Z" fill="#E86E7E" stroke="${INK}" stroke-width="1.1"/>
        </g>
      </g>
      <line x1="61" y1="106" x2="61" y2="122" stroke="${GRAIN}" stroke-width="1"/>
      <ellipse cx="61" cy="124" rx="2.1" ry="3.6" fill="#9E6E46" stroke="${INK}" stroke-width="0.95"/>
      <line x1="71" y1="106" x2="71" y2="119" stroke="${GRAIN}" stroke-width="1"/>
      <ellipse cx="71" cy="121" rx="2.1" ry="3.6" fill="#9E6E46" stroke="${INK}" stroke-width="0.95"/>
      <!-- Chalet cuckoo clock body -->
      <polygon points="51,74 66,59 81,74 81,106 51,106" fill="#A66D46" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <polyline points="47,76 66,57 85,76" fill="none" stroke="#6E442A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="47,76 66,57 85,76" fill="none" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="62.5" y="67" width="7" height="7" rx="3.5" fill="#5A3924" stroke="${INK}" stroke-width="1"/>
      <circle cx="66" cy="71" r="2.2" fill="#82CAFA" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="66" cy="89" r="9.5" fill="#FFF9EE" stroke="${INK}" stroke-width="${SW_IN}"/>
      <polyline points="66,83 66,89 70,91" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M66 102 C64 100.3 62.6 99.1 62.6 97.8 C62.6 96.8 63.5 96.2 64.4 96.4 C65.2 96.6 65.7 97.1 66 97.7 C66.3 97.1 66.8 96.6 67.6 96.4 C68.5 96.2 69.4 96.8 69.4 97.8 C69.4 99.1 68 100.3 66 102 Z" fill="#F28292" stroke="${INK}" stroke-width="0.9"/>
      <!-- 2 flanking botanical frames + 1 lower left frame -->
      ${[
        [24, 78, 19, 24, '#B58CF2', '#6AC26B'],
        [89, 78, 19, 24, '#FFB07A', '#6AC26B'],
        [24, 110, 19, 22, '#F27C90', '#5EB262'],
      ]
        .map(
          ([fx, fy, fw, fh, flCol, lfCol]) => `
          ${celRect(fx, fy, fw, fh, '#DDA66E', '#BD864E', 2, SW_IN)}
          <rect x="${fx + 3}" y="${fy + 3}" width="${fw - 6}" height="${fh - 6}" fill="#FFF9F0" stroke="${INK}" stroke-width="0.85"/>
          <line x1="${fx + fw / 2}" y1="${fy + fh - 5}" x2="${fx + fw / 2}" y2="${fy + 8}" stroke="${lfCol}" stroke-width="1.3" stroke-linecap="round"/>
          <circle cx="${fx + fw / 2}" cy="${fy + 8.5}" r="3" fill="${flCol}" stroke="${INK}" stroke-width="0.85"/>`
        )
        .join('')}
      <!-- Lower jam shelf -->
      ${celRect(46, 148, 62, 6, '#B87E52', '#96623C', 2, SW_OUT)}
      ${drawJamJar(58, 148, 10, 14, '#E86478', '#FAD0D8')}
      ${drawJamJar(77, 148, 10, 14, '#F2B248', '#FFE8A0')}
      ${drawJamJar(95, 148, 10, 14, '#76BA6B', '#D6F0CE')}
    `;
  } else {
    // T3: Sunburst Stained-Glass Roundel (cx=66, cy=92, r=28 real sky light cutout!) + gilded frames + keepsake shelf
    const rays = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
    art = `
      <!-- Outer carved walnut & brass ring around (66, 92, r=28) -->
      <circle cx="66" cy="92" r="31.5" fill="#D9A44E" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <circle cx="66" cy="92" r="28" fill="#FFF3C8" fill-opacity="0.22" stroke="${INK}" stroke-width="${SW_IN}"/>
      <!-- Stained-glass sunburst petals (translucent so Layer 0 sky shines right through!) -->
      ${rays
        .map((deg, idx) => {
          const rad1 = (deg * Math.PI) / 180;
          const rad2 = ((deg + 30) * Math.PI) / 180;
          const x1 = 66 + Math.cos(rad1) * 28;
          const y1 = 92 + Math.sin(rad1) * 28;
          const x2 = 66 + Math.cos(rad2) * 28;
          const y2 = 92 + Math.sin(rad2) * 28;
          const col = idx % 3 === 0 ? '#FFB8C8' : idx % 3 === 1 ? '#FFE082' : '#FCE4B6';
          return `<path d="M66 92 L${f1(x1)} ${f1(y1)} A28 28 0 0 1 ${f1(x2)} ${f1(y2)} Z" fill="${col}" fill-opacity="0.54" stroke="${INK}" stroke-width="1"/>`;
        })
        .join('')}
      <!-- Clear sunlit center jewel -->
      <circle cx="66" cy="92" r="10.5" fill="#FFFDF7" fill-opacity="0.28" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${drawGlassGlint(54, 78, 12)}
      <!-- Flanking gilded mini-frames & fairy garland -->
      ${celRect(20, 78, 13, 28, '#E5B45C', '#C4923C', 2, SW_IN)}
      <rect x="22.5" y="81" width="8" height="22" fill="#FFF8EC"/>
      <circle cx="26.5" cy="90" r="2.6" fill="#F27C90"/>
      ${celRect(99, 78, 13, 28, '#E5B45C', '#C4923C', 2, SW_IN)}
      <rect x="101.5" y="81" width="8" height="22" fill="#FFF8EC"/>
      <circle cx="105.5" cy="90" r="2.6" fill="#88C882"/>
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${drawCelHalo(28, 64, 13, 6.5, 0.25, 0.4)}
        ${drawCelHalo(66, 92, 34, 18, 0.14, 0.2)}
        ${drawCelHalo(104, 64, 13, 6.5, 0.25, 0.4)}
      </g>
      ${drawFairyBulb(28, 65, 2.5)}
      ${drawFairyBulb(104, 65, 2.5)}
      <!-- Scalloped walnut & brass keepsake shelf -->
      ${celRect(22, 146, 88, 6.5, '#8E5A3B', '#6E4228', 2.2, SW_OUT)}
      <!-- Ribbon-tied couple album + 3 jewel jam jars -->
      <rect x="26" y="131" width="14" height="15" rx="1.8" fill="#F2889A" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="30" y1="131" x2="30" y2="146" stroke="#FFE27A" stroke-width="1.6"/>
      ${drawJamJar(54, 146, 10.5, 15, '#E85D72', '#D9A44E')}
      ${drawJamJar(74, 146, 10.5, 15, '#F5B841', '#D9A44E')}
      ${drawJamJar(94, 146, 10.5, 15, '#8B68CC', '#D9A44E')}
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 18, y: 54, w: 96, h: 114, rx: 10, action: 'tap-spot', label: 'Customize Memory Wall', extra: 'data-spot-id="spot_wall"' });
    } else if (ctx.showInteractive) {
      hits = [
        fxHitRect({ x: 20, y: 56, w: 92, h: 24, roomId: 'bakery', fxKey: 'lampOn', sound: 'pop', burst: 'sparkles', label: 'Toggle Memory Wall Fairy Lights', isOpen: lampOn }),
        actHitRect({ x: 20, y: 82, w: 92, h: 46, rx: 7, action: 'room-prop', label: 'Sway Memory Wall Keepsakes', extra: 'data-prop-id="bakery_wall"' }),
        actHitRect({ x: 22, y: 130, w: 88, h: 36, rx: 7, action: 'furniture-game', label: 'Jam Pantry Shelf: Play Pantry Shelf Sort', extra: 'data-game-id="pantry" data-game="pantry" data-prop-id="bakery_pantry"' }),
      ].join('\n');
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 3. BAKERY: spot_hearth (296, 116, 90, 134 -> x:296..386, y:116..250)
// ============================================================================

function renderBakeryOvenSecretAndDoor(cx, doorY, doorW, doorH, doorFill, doorShade, winFill, ovenOpen) {
  const dx = cx - doorW / 2;
  return `
    <!-- Recessed baking cavity (always solid dark warm frame; golden brioche + spill reveal on ovenOpen) -->
    <rect x="${f1(dx + 2)}" y="${f1(doorY + 2)}" width="${f1(doorW - 4)}" height="${f1(doorH - 4)}" rx="4" fill="#46281C" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${fxOpenTag('ovenOpen', 'fx-secret', ovenOpen)}
      <ellipse cx="${f1(cx)}" cy="251" rx="34" ry="8" fill="#FFC864" fill-opacity="0.34"/>
      <rect x="${f1(dx + 3)}" y="${f1(doorY + 3)}" width="${f1(doorW - 6)}" height="${f1(doorH - 6)}" rx="3" fill="#FFB347"/>
      <ellipse cx="${f1(cx)}" cy="${f1(doorY + doorH * 0.56)}" rx="${f1(doorW * 0.36)}" ry="${f1(doorH * 0.28)}" fill="#FFF2A6"/>
      <!-- Rising golden braided brioche loaf in pan -->
      <rect x="${f1(cx - 12)}" y="${f1(doorY + doorH - 12)}" width="24" height="7" rx="1.6" fill="#7A5A48" stroke="${INK}" stroke-width="1"/>
      <path d="M${f1(cx - 11)} ${f1(doorY + doorH - 11)} C${f1(cx - 13)} ${f1(doorY + doorH - 21)} ${f1(cx - 4)} ${f1(doorY + doorH - 23)} ${f1(cx)} ${f1(doorY + doorH - 19)} C${f1(cx + 4)} ${f1(doorY + doorH - 23)} ${f1(cx + 13)} ${f1(doorY + doorH - 21)} ${f1(cx + 11)} ${f1(doorY + doorH - 11)} Z"
            fill="#E59844" stroke="${INK}" stroke-width="1.15"/>
      <ellipse cx="${f1(cx - 4)}" cy="${f1(doorY + doorH - 17)}" rx="3.2" ry="1.6" fill="#FFE08C"/>
      ${drawSteamWisp(cx - 4, doorY + 4, 11, 'hcr-steam-drift')}
      ${drawSteamWisp(cx + 5, doorY + 5, 10, 'hcr-steam-drift-b')}
    </g>
    ${fxOpenTag('ovenOpen', 'fx-oven-door', ovenOpen)}
      ${celRect(dx, doorY, doorW, doorH, doorFill, doorShade, 4, SW_OUT)}
      <rect x="${f1(dx + 6)}" y="${f1(doorY + 7)}" width="${f1(doorW - 12)}" height="${f1(doorH * 0.44)}" rx="2.5" fill="${winFill}" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="${f1(dx + 8)}" y1="${f1(doorY + 4)}" x2="${f1(dx + doorW - 8)}" y2="${f1(doorY + 4)}" stroke="#D9A44E" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  `;
}

function renderBakeryHearthTier(tier, ctx) {
  const ovenOpen = resolveFx(ctx, 'bakery', 'ovenOpen');
  let art = `<ellipse cx="341" cy="250" rx="44" ry="5.5" fill="${SHADOW}"/>`;

  if (tier === 0) {
    // T0: Compact Cream 2-Burner Cast-Iron Stove + Stovepipe + Pancake Skillet
    art += `
      <!-- Matte stovepipe -->
      ${celRect(335, 116, 12, 82, '#6A5B56', '#524440', 1.5, SW_OUT)}
      <line x1="335" y1="146" x2="347" y2="146" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="347" y1="160" x2="353" y2="160" stroke="#D9A44E" stroke-width="2" stroke-linecap="round"/>
      <!-- Stove body -->
      ${celDeck25D(302, 196, 78, 7, 5, '#6A5B56', '#FFF5E4', '#DFCEB4')}
      ${celRect(304, 208, 74, 36, '#FFF5E4', '#E4D2B8', 3.5, SW_OUT)}
      <!-- Cabriole legs -->
      <path d="M308 244 L306 250 L314 250 L315 244 Z M374 244 L376 250 L368 250 L367 244 Z" fill="#5A4B46" stroke="${INK}" stroke-width="${SW_IN}"/>
      <!-- Dials -->
      <circle cx="316" cy="213" r="2.2" fill="#E87461" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="326" cy="213" r="2.2" fill="#E87461" stroke="${INK}" stroke-width="0.95"/>
      <!-- Cast-iron pancake skillet on left burner -->
      <ellipse cx="323" cy="197" rx="13" ry="4" fill="#564844" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="310" y1="196" x2="300" y2="193" stroke="#564844" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="323" cy="196.2" rx="8.5" ry="2.5" fill="#EEB258" stroke="${INK}" stroke-width="0.95"/>
      <rect x="321" y="194.5" width="4" height="2.2" rx="0.6" fill="#FFF196"/>
      ${drawSteamWisp(323, 191, 9, 'hcr-steam-drift')}
      <!-- Right kettle -->
      <path d="M352 197 C352 187 366 187 366 197 Z" fill="#E88D72" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M354 189 C354 184 364 184 364 189" fill="none" stroke="${INK}" stroke-width="1.4"/>
      ${renderBakeryOvenSecretAndDoor(341, 217, 46, 24, '#F7E8D0', '#DEC8AA', '#FFB85C', ovenOpen)}
    `;
  } else if (tier === 1) {
    // T1: Whitewashed Brick Dome Bread Oven + stacked oak logs + wooden peel
    art += `
      <!-- Chimney flue -->
      ${celRect(333, 116, 16, 22, '#EFE3D2', '#D8C7B0', 2, SW_OUT)}
      <!-- Rounded whitewashed brick dome -->
      <path d="M300 250 L300 176 C300 140 320 130 341 130 C362 130 382 140 382 176 L382 250 Z"
            fill="#FAF1E4" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <path d="M372 152 C378 164 380 180 380 248 L368 248 C368 184 366 164 360 150 Z" fill="#E4D4BE" opacity="0.8"/>
      <!-- Terracotta brick arch surround -->
      <path d="M313 206 L313 180 C313 163 369 163 369 180 L369 206 Z" fill="#DF8B68" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${grainLines([[308, 152, 326, 152], [352, 146, 370, 146], [304, 194, 312, 194], [370, 190, 379, 190]])}
      <!-- Brick hearth deck -->
      ${celDeck25D(297, 204, 88, 6, 4.5, '#E59B78', '#D68460', '#B86948')}
      <!-- Stacked honey-oak logs in lower arch niche -->
      <path d="M316 250 L316 228 C316 216 366 216 366 228 L366 250 Z" fill="#523628" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${[
        [325, 244, 5.5], [336, 244, 5.5], [347, 244, 5.5], [357, 244, 5.2],
        [330, 235, 5.2], [341, 235, 5.4], [352, 235, 5.2],
      ]
        .map(([lx, ly, r]) => `<circle cx="${lx}" cy="${ly}" r="${r}" fill="#D99B60" stroke="${INK}" stroke-width="1.1"/><circle cx="${lx}" cy="${ly}" r="${f1(r * 0.45)}" fill="#F6D4A4"/>`)
        .join('')}
      <!-- Oven door inside upper brick arch -->
      ${renderBakeryOvenSecretAndDoor(341, 174, 42, 30, '#6A5852', '#50403C', '#FFC46B', ovenOpen)}
      <!-- Leaning wooden baker's peel -->
      <line x1="382" y1="146" x2="376" y2="220" stroke="#C98A50" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="370" y="218" width="12" height="26" rx="3" transform="rotate(4 376 231)" fill="#DDA066" stroke="${INK}" stroke-width="${SW_IN}"/>
    `;
  } else if (tier === 2) {
    // T2: Mint Country Baker Range + copper pots + tile hood
    art += `
      <!-- Scalloped cream-and-mint tile range hood -->
      <polygon points="306,116 376,116 385,148 297,148" fill="#B8DEC4" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <rect x="297" y="146" width="88" height="6" rx="2" fill="#D9A44E" stroke="${INK}" stroke-width="${SW_IN}"/>
      <!-- Cream subway tile splashback + hanging copper ladle & whisk -->
      <rect x="301" y="152" width="80" height="44" fill="#FFF9F0" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${grainLines([[301, 166, 381, 166], [301, 180, 381, 180], [327, 152, 327, 196], [354, 152, 354, 196]])}
      <line x1="308" y1="159" x2="374" y2="159" stroke="#D9A44E" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="320" y1="159" x2="320" y2="174" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="320" cy="176.5" r="3.4" fill="#DF8856" stroke="${INK}" stroke-width="1"/>
      <line x1="362" y1="159" x2="362" y2="173" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="362" cy="176" rx="2.6" ry="4" fill="none" stroke="${INK}" stroke-width="1"/>
      <!-- Mint range carcass -->
      ${celDeck25D(297, 194, 88, 7, 5, '#584B46', '#B8DEC4', '#94BC9E')}
      ${celRect(299, 206, 84, 44, '#B8DEC4', '#94BC9E', 3.5, SW_OUT)}
      <!-- Simmering copper jam pot & saucepan -->
      ${celRect(308, 182, 22, 14, '#E48B58', '#C66D3E', 2.2, SW_IN)}
      <rect x="306" y="180" width="26" height="3" rx="1.2" fill="#F2A472" stroke="${INK}" stroke-width="1"/>
      ${drawSteamWisp(319, 177, 10, 'hcr-steam-drift')}
      ${celRect(350, 186, 18, 10, '#E48B58', '#C66D3E', 2, SW_IN)}
      <!-- Brass towel bar & gingham potholder -->
      <line x1="305" y1="212" x2="377" y2="212" stroke="#D9A44E" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="364" y="212" width="11" height="14" rx="2" fill="#FAD0D8" stroke="${INK}" stroke-width="1"/>
      ${renderBakeryOvenSecretAndDoor(334, 217, 46, 28, '#FFF9EE', '#E4D8C4', '#FFC468', ovenOpen)}
    `;
  } else {
    // T3: Honey-Tile Jam Hearth + side jam niche + gleaming brass kettle
    art += `
      <!-- Grand arched honey-tile surround -->
      <path d="M296 250 L296 144 C296 122 316 116 341 116 C366 116 386 122 386 144 L386 250 Z"
            fill="#FFEAB4" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <!-- Carved honey-oak crown shelf -->
      ${celRect(294, 140, 94, 7, '#D89A5B', '#B67B40', 2.2, SW_OUT)}
      <!-- Honeybee & honeycomb medallion in arch crown -->
      <polygon points="341,121 348,125 348,133 341,137 334,133 334,125" fill="#F5BD42" stroke="${INK}" stroke-width="${SW_IN}"/>
      <ellipse cx="341" cy="129" rx="3.4" ry="2.4" fill="#FFE885" stroke="${INK}" stroke-width="0.95"/>
      ${grainLines([[304, 162, 356, 162], [304, 178, 356, 178], [322, 148, 322, 194], [340, 148, 340, 194]])}
      <!-- Side arched berry-jam niche (x:360..382, y:152..196) -->
      <path d="M360 196 L360 162 C360 153 382 153 382 162 L382 196 Z" fill="#FFF8EC" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="360" y1="175" x2="382" y2="175" stroke="#D89A5B" stroke-width="2"/>
      ${drawJamJar(366.5, 175, 7.5, 11, '#E85D72', '#FAD0D8')}
      ${drawJamJar(375.5, 175, 7.5, 11, '#F2B242', '#FFE8A0')}
      ${drawJamJar(366.5, 196, 7.5, 12, '#8E68CC', '#E0CEFA')}
      ${drawJamJar(375.5, 196, 7.5, 12, '#E85D72', '#FAD0D8')}
      <!-- Hearth range deck + gleaming brass kettle -->
      ${celDeck25D(295, 196, 92, 6.5, 5, '#7A543E', '#F8E6BA', '#DEC48C')}
      <path d="M312 197 C312 184 330 184 330 197 Z" fill="#F2BE54" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M315 186 C315 180 327 180 327 186" fill="none" stroke="${INK}" stroke-width="1.5"/>
      <path d="M330 191 L336 186" stroke="#F2BE54" stroke-width="2.4" stroke-linecap="round"/>
      ${drawSteamWisp(338, 184, 11, 'hcr-steam-drift')}
      ${celRect(298, 207.5, 86, 42.5, '#FFF5DC', '#E5D2AA', 3, SW_OUT)}
      ${renderBakeryOvenSecretAndDoor(330, 214, 48, 31, '#F5C96B', '#D9A44E', '#FFE694', ovenOpen)}
      <!-- Brass spice drawer right of oven -->
      ${celRect(359, 214, 19, 31, '#F5E4BE', '#DBC496', 2, SW_IN)}
      <circle cx="368.5" cy="229.5" r="2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 294, y: 114, w: 94, h: 138, rx: 10, action: 'tap-spot', label: 'Customize Brick Hearth', extra: 'data-spot-id="spot_hearth"' });
    } else if (ctx.showInteractive) {
      const ovenHitY = tier === 1 ? 172 : 212;
      const stoveHitY = tier === 1 ? 118 : 118;
      const stoveHitH = tier === 1 ? 52 : 92;
      hits = [
        actHitRect({ x: 296, y: stoveHitY, w: 90, h: stoveHitH, rx: 8, action: 'furniture-game', label: 'Brick Bread Oven: Play Kaya Toast Flip', extra: 'data-game-id="kayaToast" data-game="kayaToast" data-prop-id="bakery_stove"' }),
        fxHitRect({ x: 306, y: ovenHitY, w: 62, h: 36, roomId: 'bakery', fxKey: 'ovenOpen', sound: 'woodClick', burst: 'steam', label: 'Open or Close Bakery Hearth Oven', isOpen: ovenOpen }),
      ].join('\n');
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 4. LIVING: living_tv (82, 28, 236, 222 -> x:82..318, y:28..250)
// CRITICAL PORTAL LOCK: Screen aperture { x:84, y:32, w:232, h:135 }
// (x: 84..316, y: 32..167) MUST have ZERO encroaching frame/drapes/valance/props!
// ============================================================================

function renderLivingTvTier(tier, ctx) {
  const drawerOpen = resolveFx(ctx, 'living', 'drawerOpen');
  const tv = ctx?.tv || ctx?.state?.house?.living?.tv || {};
  const hasVideo = Boolean(tv?.videoId);

  const bezelFill = tier === 0 ? '#DDA770' : tier === 1 ? '#C68C56' : tier === 2 ? '#784E37' : '#D9A44E';
  const bezelSh   = tier === 0 ? '#BD8650' : tier === 1 ? '#A36D3C' : tier === 2 ? '#5B3926' : '#B68232';

  // Ambient bias glow strictly behind outer bezel (outside 84..316, 32..167)
  let backDecor = '';
  if (tier === 1) {
    backDecor = `
      <rect x="68" y="18" width="264" height="164" rx="14" fill="#FFB85C" fill-opacity="0.18"/>
      <rect x="73" y="22" width="254" height="156" rx="11" fill="#9ED4FF" fill-opacity="0.22"/>
    `;
  } else if (tier === 2) {
    backDecor = `
      <rect x="72" y="21" width="256" height="158" rx="10" fill="#FFE094" fill-opacity="0.16"/>
    `;
  } else if (tier === 3) {
    const lampOn = resolveFx(ctx, 'living', 'lampOn');
    const valanceBulbs = [92, 118, 146, 174, 200, 226, 254, 282, 308];
    backDecor = `
      <rect x="64" y="14" width="272" height="168" rx="14" fill="#FFE28A" fill-opacity="0.18"/>
      <!-- Velvet cinema side-drapes STRICTLY outside x:84..316 (left x:60..79, right x:321..340) -->
      <path d="M60 16 L79 16 L79 175 C73 178 65 176 60 174 Z" fill="#C9526A" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <path d="M60 112 Q70 118 79 110" fill="none" stroke="#F2C45A" stroke-width="2.4" stroke-linecap="round"/>
      ${grainLines([[66, 22, 65, 170], [73, 22, 72, 170]])}
      <path d="M321 16 L340 16 L340 174 C335 176 327 178 321 175 Z" fill="#C9526A" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <path d="M321 110 Q330 118 340 112" fill="none" stroke="#F2C45A" stroke-width="2.4" stroke-linecap="round"/>
      ${grainLines([[327, 22, 328, 170], [334, 22, 335, 170]])}
      <!-- Scalloped velvet top header valance STRICTLY y <= 27 (above bezel top y=26..32!) -->
      <path d="M58 12 L342 12 L342 23 C330 27 318 27 306 23 C294 27 282 27 270 23 C258 27 246 27 234 23 C222 27 210 27 200 23 C190 27 178 27 166 23 C154 27 142 27 130 23 C118 27 106 27 94 23 C82 27 70 27 58 23 Z"
            fill="#B24259" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${valanceBulbs.map((bx) => drawCelHalo(bx, 22, 8.5, 4.2, 0.2, 0.34)).join('')}
      </g>
      ${valanceBulbs.map((bx) => `<circle cx="${bx}" cy="22" r="2.1" fill="#FFF3A8" stroke="${INK}" stroke-width="0.9"/>`).join('')}
    `;
  }

  // Outer bezel picture-frame ring (outer: 78..322, 26..173; inner aperture cutout: EXACT 84..316, 32..167!)
  const bezelFrame = `
    <path d="M78 26 L322 26 L322 173 L78 173 Z
             M84 32 L84 167 L316 167 L316 32 Z"
          fill="${bezelFill}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
    <line x1="80" y1="28" x2="320" y2="28" stroke="${CREAM_HI}" stroke-width="1.15" stroke-linecap="round" opacity="0.68"/>
    <line x1="80" y1="171.5" x2="320" y2="171.5" stroke="${bezelSh}" stroke-width="1.5"/>
    <circle cx="200" cy="170" r="1.4" fill="#8CE28A"/>
  `;

  // Idle / standby screen inside exact {84, 32, 232, 135} (covered cleanly when #sh-tv-portal video mounts)
  const screenInside = `
    <rect x="84" y="32" width="232" height="135" fill="#23283D"/>
    <polygon points="84,32 186,32 118,167 84,167" fill="#2E3550" opacity="0.55"/>
    ${
      hasVideo
        ? ''
        : `<circle cx="176" cy="88" r="14" fill="#FFE699" fill-opacity="0.22"/>
           <path d="M174 79 C168 80 165 86 168 92 C171 97 177 99 183 96 C177 96 173 91 174 85 C174 82 175 80 174 79 Z" fill="#FFE89C"/>
           <circle cx="212" cy="78" r="1.6" fill="#FFF8D6"/>
           <circle cx="232" cy="92" r="1.3" fill="#FFF8D6"/>
           <circle cx="200" cy="100" r="15" fill="#FFF9EE" fill-opacity="0.14" stroke="#FFF9EE" stroke-width="1.1" stroke-opacity="0.45"/>
           <polygon points="197,94 207,100 197,106" fill="#FFF9EE" fill-opacity="0.82"/>`
    }
  `;

  // Soundbar for T2 & T3 (strictly at y:177..186, well below y=167!)
  const soundbar =
    tier >= 2
      ? `
        ${celRect(126, 177, 148, 8.5, tier === 3 ? '#D9A44E' : '#5E3C28', tier === 3 ? '#B68232' : '#462B1C', 3, SW_IN)}
        <line x1="136" y1="181.2" x2="264" y2="181.2" stroke="#F4D58D" stroke-width="1.8" stroke-dasharray="2.5 2"/>
      `
      : '';

  // Credenza below screen (y:194..250) + interactive center secret drawer
  const credCol = tier === 0 ? '#E3AE76' : tier === 1 ? '#CF9158' : tier === 2 ? '#7A5038' : '#6D4330';
  const credSh  = tier === 0 ? '#C58E56' : tier === 1 ? '#B0743E' : tier === 2 ? '#5D3B27' : '#513021';
  const credTop = tier === 0 ? '#EFC08C' : tier === 1 ? '#DDA26A' : tier === 2 ? '#8E6044' : '#85553E';

  let topProps = '';
  if (tier >= 1) {
    // Left mini potted ivy on credenza deck (y:178..195, strictly below y=167!)
    topProps += `
      <polygon points="90,185 102,185 100,195 92,195" fill="#E48864" stroke="${INK}" stroke-width="${SW_IN}"/>
      <circle cx="93" cy="183" r="4" fill="#67B868" stroke="${INK}" stroke-width="1"/>
      <circle cx="99" cy="183" r="4" fill="#82CF7E" stroke="${INK}" stroke-width="1"/>
    `;
  }
  if (tier === 3) {
    // Right striped popcorn cloche on credenza deck (y:176..195, strictly below y=167!)
    topProps += `
      <polygon points="292,183 306,183 304,195 294,195" fill="#FFF9EE" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="296" y1="184" x2="296.5" y2="194" stroke="#E86274" stroke-width="1.8"/>
      <line x1="302" y1="184" x2="301.5" y2="194" stroke="#E86274" stroke-width="1.8"/>
      <circle cx="296" cy="181.5" r="2.6" fill="#FFE694" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="300" cy="180.5" r="2.8" fill="#FFF3BD" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="303.5" cy="181.8" r="2.4" fill="#FFE694" stroke="${INK}" stroke-width="0.9"/>
    `;
  }

  // Left cubby (retro console dock) & right cubby (vinyl record sleeves)
  const leftCubby = `
    <rect x="94" y="206" width="64" height="30" rx="2.5" fill="#4C3326" stroke="${INK}" stroke-width="${SW_IN}"/>
    <!-- Pastel retro console dock -->
    <rect x="104" y="223" width="24" height="11" rx="2" fill="#FFF5E6" stroke="${INK}" stroke-width="1"/>
    <rect x="101" y="218" width="6" height="13" rx="2.2" fill="#7AD4E8" stroke="${INK}" stroke-width="0.95"/>
    <rect x="125" y="218" width="6" height="13" rx="2.2" fill="#FF8CA2" stroke="${INK}" stroke-width="0.95"/>
    <circle cx="144" cy="229" r="5" fill="#FFE282" stroke="${INK}" stroke-width="1"/>
  `;

  const rightCubby = `
    <rect x="242" y="206" width="64" height="30" rx="2.5" fill="#4C3326" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${[
      [248, '#FF9EB2'], [253, '#8ED2F6'], [258, '#FFE27A'], [263, '#A8DF9E'], [268, '#D2B4FA'], [273, '#FFB884'],
    ]
      .map(([vx, vc]) => `<rect x="${vx}" y="211" width="3.8" height="24" rx="0.8" fill="${vc}" stroke="${INK}" stroke-width="0.8"/>`)
      .join('')}
    <circle cx="292" cy="223" r="9.5" fill="#2B2630" stroke="${INK}" stroke-width="1"/>
    <circle cx="292" cy="223" r="3.4" fill="#F28292"/>
  `;

  // Center credenza drawer (x:164..236, y:206..236) + sliding secret tray
  const centerDrawer = `
    <rect x="164" y="206" width="72" height="30" rx="2.5" fill="#432C20" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${fxOpenTag('drawerOpen', 'fx-drawer-slide', drawerOpen)}
      ${fxOpenTag('drawerOpen', 'fx-secret', drawerOpen)}
        <rect x="166" y="204" width="68" height="14" rx="2" fill="#F3E2C8" stroke="${INK}" stroke-width="1"/>
        <!-- Golden cinema ticket stubs -->
        <rect x="171" y="206" width="14" height="8" rx="1.2" transform="rotate(-7 178 210)" fill="#FFE072" stroke="${INK}" stroke-width="0.85"/>
        <rect x="176" y="207" width="14" height="8" rx="1.2" transform="rotate(6 183 211)" fill="#FFD05B" stroke="${INK}" stroke-width="0.85"/>
        <!-- Hidden strawberry candy box -->
        <rect x="195" y="206" width="14" height="9" rx="1.6" fill="#FF92AA" stroke="${INK}" stroke-width="0.85"/>
        <circle cx="202" cy="210.5" r="2" fill="#FFFDF7"/>
        <!-- Extra mint controller -->
        <rect x="213" y="207" width="16" height="8" rx="3.5" fill="#9EE6CA" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="217" cy="211" r="1.1" fill="${INK}"/>
        <circle cx="225" cy="211" r="1.1" fill="#FF7C94"/>
      </g>
      ${celRect(164, 206, 72, 30, tier >= 2 ? '#8E5E42' : credTop, credCol, 2.5, SW_IN)}
      ${tier >= 2 ? grainLines([[172, 208, 172, 234], [180, 208, 180, 234], [188, 208, 188, 234], [212, 208, 212, 234], [220, 208, 220, 234], [228, 208, 228, 234]]) : ''}
      <rect x="192" y="219" width="16" height="3.6" rx="1.8" fill="#D9A44E" stroke="${INK}" stroke-width="0.95"/>
    </g>
  `;

  const credenza = `
    <ellipse cx="200" cy="250" rx="118" ry="5.5" fill="${SHADOW}"/>
    ${celDeck25D(84, 194, 232, 6, 4, credTop, credCol, credSh)}
    ${celRect(86, 204, 228, 36, credCol, credSh, 3, SW_OUT)}
    ${tier === 3 ? `<rect x="88" y="206" width="224" height="32" rx="2" fill="none" stroke="#D9A44E" stroke-width="1.1"/>` : ''}
    <!-- Splayed/turned legs -->
    <polygon points="96,240 104,240 101,250 93,250" fill="${credSh}" stroke="${INK}" stroke-width="${SW_IN}"/>
    <polygon points="304,240 296,240 299,250 307,250" fill="${credSh}" stroke="${INK}" stroke-width="${SW_IN}"/>
    <rect x="196" y="240" width="8" height="10" fill="${credSh}" stroke="${INK}" stroke-width="1"/>
    ${leftCubby}
    ${rightCubby}
    ${centerDrawer}
  `;

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 78, y: 26, w: 244, h: 224, rx: 10, action: 'tap-spot', label: 'Customize Cinema TV', extra: 'data-spot-id="living_tv"' });
    } else if (ctx.showInteractive) {
      hits = [
        actHitRect({ x: 84, y: 32, w: 232, h: 135, rx: 4, action: 'open-living-tv', label: 'Open Synced Watch-Together Cinema TV' }),
        actHitRect({ x: 86, y: 196, w: 74, h: 50, rx: 6, action: 'furniture-game', label: 'Retro Console Dock: Play Teacup Merge', extra: 'data-game-id="teaMerge" data-game="teaMerge" data-prop-id="living_console"' }),
        fxHitRect({ x: 163, y: 196, w: 74, h: 50, roomId: 'living', fxKey: 'drawerOpen', sound: 'woodClick', burst: 'sparkles', label: 'Open Cinema Credenza Secret Drawer', isOpen: drawerOpen }),
        actHitRect({ x: 240, y: 196, w: 74, h: 50, rx: 6, action: 'room-prop', label: 'Vinyl Record Stack: Spin Cozy Tunes', extra: 'data-prop-id="living_vinyl"' }),
      ].join('\n');
    }
  }

  return `
    <g pointer-events="none">
      ${backDecor}
      ${screenInside}
      ${bezelFrame}
      ${soundbar}
      ${topProps}
      ${credenza}
    </g>
    ${hits}
  `;
}

// ============================================================================
// 5. LIVING: living_fireplace (320, 144, 68, 106 -> x:320..388, y:144..250)
// ============================================================================

function renderCelFireFlames(cx, baseY, fireplaceOn) {
  if (!fireplaceOn) {
    return `
      <ellipse cx="${f1(cx - 5)}" cy="${f1(baseY - 2)}" rx="4" ry="1.6" fill="#B8563A" opacity="0.55"/>
      <ellipse cx="${f1(cx + 5)}" cy="${f1(baseY - 2)}" rx="3.5" ry="1.4" fill="#D46E46" opacity="0.45"/>
    `;
  }
  return `
    <g class="fx-part is-fx-open" data-fx-target="fireplaceOn" data-fx-state="open">
      <ellipse cx="${f1(cx)}" cy="252" rx="34" ry="9" fill="#FFCE6E" fill-opacity="0.32"/>
      <g transform="translate(${f1(cx)}, ${f1(baseY)})">
        <g class="hcr-flame-dance">
          <path d="M-12 0 C-14 -10 -7 -17 -5 -21 C-3 -16 0 -13 0 -24 C4 -16 7 -14 8 -20 C12 -14 14 -8 11 0 Z"
                fill="#FF8C42" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
          <path d="M-7 0 C-8 -7 -3 -12 0 -17 C3 -12 8 -7 7 0 Z" fill="#FFD15C"/>
          <path d="M-3.5 0 C-4 -4 -1.5 -8 0 -11 C1.5 -8 4 -4 3.5 0 Z" fill="#FFF8C8"/>
          <circle cx="-6" cy="-22" r="1.2" fill="#FFE484"/>
          <circle cx="5" cy="-24" r="1.1" fill="#FFB84D"/>
        </g>
      </g>
    </g>
  `;
}

function renderLivingFireplaceTier(tier, ctx) {
  const fireplaceOn =
    ctx?.fireplaceOn !== undefined
      ? Boolean(ctx.fireplaceOn)
      : ctx?.state?.house?.living?.fireplaceOn !== false;

  let art = `<ellipse cx="354" cy="250" rx="36" ry="5" fill="${SHADOW}"/>`;

  const logsAndGrate = (cx, by) => `
    <ellipse cx="${cx}" cy="${by}" rx="13" ry="3.5" fill="#7D5238" stroke="${INK}" stroke-width="1.05"/>
    <rect x="${cx - 12}" y="${by - 5}" width="24" height="5" rx="2.2" transform="rotate(-7 ${cx} ${by - 2})" fill="#B87A4B" stroke="${INK}" stroke-width="1.05"/>
    <rect x="${cx - 11}" y="${by - 5}" width="22" height="5" rx="2.2" transform="rotate(8 ${cx} ${by - 2})" fill="#CF8F5C" stroke="${INK}" stroke-width="1.05"/>
    <line x1="${cx - 13}" y1="${by + 1}" x2="${cx + 13}" y2="${by + 1}" stroke="#4E423E" stroke-width="2" stroke-linecap="round"/>
  `;

  if (tier === 0) {
    // T0: Cream Brick Hearth
    art += `
      ${celRect(322, 172, 64, 78, '#F6EBE0', '#DFCEBC', 2.5, SW_OUT)}
      ${celDeck25D(319, 166, 70, 5, 4.5, '#DDA46C', '#CE925A', '#B07640')}
      ${grainLines([[324, 184, 344, 184], [360, 184, 384, 184], [324, 196, 336, 196], [372, 196, 384, 196], [344, 174, 344, 184], [366, 184, 366, 196]])}
      <path d="M333 246 L333 206 C333 196 375 196 375 206 L375 246 Z" fill="#3D271E" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${renderCelFireFlames(354, 240, fireplaceOn)}
      ${logsAndGrate(354, 242)}
      ${celRect(319, 245, 70, 5, '#E5D4C0', '#CBB8A2', 1.5, SW_OUT)}
    `;
  } else if (tier === 1) {
    // T1: Terracotta Diamond Tile Mantel + twin cocoa mugs
    art += `
      ${celRect(320, 162, 68, 88, '#E6926C', '#C97550', 2.5, SW_OUT)}
      <!-- Glazed cream diamond tile inlays -->
      ${[[329, 176], [354, 172], [379, 176], [327, 198], [381, 198], [327, 222], [381, 222]]
        .map(([dx, dy]) => `<polygon points="${dx},${dy - 4.5} ${dx + 4.5},${dy} ${dx},${dy + 4.5} ${dx - 4.5},${dy}" fill="#FFF5E6" stroke="${INK}" stroke-width="0.9"/>`)
        .join('')}
      ${celDeck25D(317, 153, 74, 6, 5, '#DDA266', '#C98C52', '#AA6F3A')}
      <!-- Twin steaming cocoa mugs on mantel -->
      <rect x="330" y="145" width="9" height="9" rx="2" fill="#FAD0D8" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M339 147 C342 147 342 152 339 152" fill="none" stroke="${INK}" stroke-width="1.1"/>
      <rect x="364" y="145" width="9" height="9" rx="2" fill="#BCE4FA" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M373 147 C376 147 376 152 373 152" fill="none" stroke="${INK}" stroke-width="1.1"/>
      ${drawSteamWisp(334.5, 143, 6, 'hcr-steam-drift')}
      ${drawSteamWisp(368.5, 143, 6, 'hcr-steam-drift-b')}
      <path d="M333 245 L333 202 C333 191 375 191 375 202 L375 245 Z" fill="#3D271E" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${renderCelFireFlames(354, 239, fireplaceOn)}
      ${logsAndGrate(354, 241)}
      ${celRect(318, 245, 72, 5, '#D8805C', '#B86442', 1.5, SW_OUT)}
    `;
  } else if (tier === 2) {
    // T2: Sage Arch Stove Hearth + birch basket + brass poker
    art += `
      <!-- Arched cream tile alcove -->
      <path d="M320 250 L320 172 C320 150 336 145 354 145 C372 145 388 150 388 172 L388 250 Z"
            fill="#FAF2E4" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${celRect(349, 146, 10, 32, '#80A88C', '#668C72', 1.5, SW_IN)}
      <!-- Pastel sage cast-iron arched parlor stove -->
      <path d="M332 243 L332 190 C332 176 376 176 376 190 L376 243 Z" fill="#A6CCB0" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <circle cx="354" cy="174" r="3" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
      <path d="M339 235 L339 198 C339 188 369 188 369 198 L369 235 Z" fill="#3D271E" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${renderCelFireFlames(354, 231, fireplaceOn)}
      ${logsAndGrate(354, 233)}
      <path d="M335 243 L333 250 M373 243 L375 250" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Birch log basket left + brass poker stand right -->
      <ellipse cx="326" cy="235" rx="6" ry="2.4" fill="#FFFDF7" stroke="${INK}" stroke-width="1"/>
      <polygon points="319,236 333,236 331,249 321,249" fill="#D69C63" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="383" y1="216" x2="383" y2="248" stroke="#D9A44E" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="383" cy="249" rx="4" ry="1.6" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
    `;
  } else {
    // T3: Heirloom Honey-Limestone Mantel + pillar candles + trailing ivy
    art += `
      ${celRect(320, 158, 68, 92, '#F7ECD8', '#DFCEB2', 3, SW_OUT)}
      <!-- Fluted limestone pilasters -->
      ${celRect(322, 162, 9, 83, '#FFF8EA', '#E5D5BA', 1.5, SW_IN)}
      ${celRect(377, 162, 9, 83, '#FFF8EA', '#E5D5BA', 1.5, SW_IN)}
      ${celDeck25D(316, 149, 76, 6, 5, '#FFF9EE', '#F3E4CA', '#D8C5A6')}
      <!-- Beeswax pillar candles + trailing ivy -->
      ${[
        [332, 138, 6, 11], [341, 141, 5.5, 8], [372, 139, 6, 10],
      ]
        .map(
          ([cx, cy, cw, ch]) => `
          <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="1.3" fill="#FFE8A8" stroke="${INK}" stroke-width="1"/>
          <circle cx="${f1(cx + cw / 2)}" cy="${cy - 3}" r="5.5" fill="#FFE68C" fill-opacity="0.32"/>
          <path d="M${f1(cx + cw / 2)} ${cy - 0.5} C${f1(cx + cw / 2 - 1.8)} ${cy - 3} ${f1(cx + cw / 2 - 1.2)} ${cy - 5.5} ${f1(cx + cw / 2)} ${cy - 6.8} C${f1(cx + cw / 2 + 1.2)} ${cy - 5.5} ${f1(cx + cw / 2 + 1.8)} ${cy - 3} ${f1(cx + cw / 2)} ${cy - 0.5} Z" fill="#FFC247"/>`
        )
        .join('')}
      <path d="M319 156 C315 166 321 176 317 186 M389 156 C393 166 387 176 391 186" fill="none" stroke="#529656" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="318" cy="166" r="3" fill="#74C272" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="318" cy="179" r="2.8" fill="#74C272" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="390" cy="167" r="3" fill="#74C272" stroke="${INK}" stroke-width="0.9"/>
      <!-- Brass-trimmed arched hearth opening -->
      <path d="M333 245 L333 196 C333 182 375 182 375 196 L375 245 Z" fill="#3B251C" stroke="#D9A44E" stroke-width="2.4"/>
      <path d="M333 245 L333 196 C333 182 375 182 375 196 L375 245 Z" fill="none" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${renderCelFireFlames(354, 239, fireplaceOn)}
      ${logsAndGrate(354, 241)}
      ${celRect(317, 245, 74, 5, '#EFE0C6', '#D4C0A0', 1.8, SW_OUT)}
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 318, y: 142, w: 72, h: 110, rx: 8, action: 'tap-spot', label: 'Customize Fireplace', extra: 'data-spot-id="living_fireplace"' });
    } else if (ctx.showInteractive) {
      hits = actHitRect({ x: 318, y: 144, w: 72, h: 106, rx: 7, action: 'toggle-fireplace', label: 'Toggle Cozy Fireplace' });
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 6. KITCHEN: kitchen_fridge (28, 150, 70, 102 -> x:28..98, y:150..252)
// Realistic 1.45H human height! Upper sticky-note badge + openable chiller door!
// ============================================================================

function renderFridgeStockedInterior(x, y, w, h) {
  const s1 = y + Math.round(h * 0.34);
  const s2 = y + Math.round(h * 0.68);
  return `
    <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="4" fill="#E4F8FF" stroke="${INK}" stroke-width="${SW_IN}"/>
    <rect x="${f1(x + 2)}" y="${f1(y + 2)}" width="${f1(w - 4)}" height="5" rx="2" fill="#FFFDF7" opacity="0.85"/>
    <line x1="${f1(x + 2)}" y1="${s1}" x2="${f1(x + w - 2)}" y2="${s1}" stroke="#8CC4DC" stroke-width="1.8"/>
    <line x1="${f1(x + 2)}" y1="${s2}" x2="${f1(x + w - 2)}" y2="${s2}" stroke="#8CC4DC" stroke-width="1.8"/>
    <!-- Top shelf: 2 pink strawberry milk bottles + butter dish -->
    <path d="M${f1(x + 8)} ${s1} L${f1(x + 8)} ${s1 - 11} L${f1(x + 10)} ${s1 - 15} L${f1(x + 14)} ${s1 - 15} L${f1(x + 16)} ${s1 - 11} L${f1(x + 16)} ${s1} Z" fill="#FFB8CA" stroke="${INK}" stroke-width="0.95"/>
    <rect x="${f1(x + 9.5)}" y="${s1 - 17}" width="5" height="2.4" rx="0.8" fill="#E85D75" stroke="${INK}" stroke-width="0.8"/>
    <path d="M${f1(x + 20)} ${s1} L${f1(x + 20)} ${s1 - 11} L${f1(x + 22)} ${s1 - 15} L${f1(x + 26)} ${s1 - 15} L${f1(x + 28)} ${s1 - 11} L${f1(x + 28)} ${s1} Z" fill="#FFF9EE" stroke="${INK}" stroke-width="0.95"/>
    <rect x="${f1(x + 21.5)}" y="${s1 - 17}" width="5" height="2.4" rx="0.8" fill="#70B6E8" stroke="${INK}" stroke-width="0.8"/>
    <rect x="${f1(x + 34)}" y="${s1 - 7}" width="14" height="7" rx="1.6" fill="#FFE484" stroke="${INK}" stroke-width="0.9"/>
    <!-- Middle shelf: 2 layered berry parfaits + jam jar -->
    <polygon points="${f1(x + 9)},${s2 - 11} ${f1(x + 19)},${s2 - 11} ${f1(x + 17)},${s2} ${f1(x + 11)},${s2}" fill="#FFF6EC" stroke="${INK}" stroke-width="0.95"/>
    <line x1="${f1(x + 10)}" y1="${s2 - 6}" x2="${f1(x + 18)}" y2="${s2 - 6}" stroke="#F06A80" stroke-width="2.2"/>
    <circle cx="${f1(x + 14)}" cy="${s2 - 12.2}" r="2.1" fill="#E85268" stroke="${INK}" stroke-width="0.8"/>
    <polygon points="${f1(x + 23)},${s2 - 11} ${f1(x + 33)},${s2 - 11} ${f1(x + 31)},${s2} ${f1(x + 25)},${s2}" fill="#FFF6EC" stroke="${INK}" stroke-width="0.95"/>
    <line x1="${f1(x + 24)}" y1="${s2 - 6}" x2="${f1(x + 32)}" y2="${s2 - 6}" stroke="#F06A80" stroke-width="2.2"/>
    <circle cx="${f1(x + 28)}" cy="${s2 - 12.2}" r="2.1" fill="#E85268" stroke="${INK}" stroke-width="0.8"/>
    ${drawJamJar(x + 43, s2, 9, 12, '#F2B248', '#FAD0D8')}
    <!-- Crisper bottom shelf: fresh greens & berries -->
    <rect x="${f1(x + 7)}" y="${s2 + 3}" width="${f1(w - 14)}" height="${f1(y + h - s2 - 6)}" rx="2.5" fill="#CBEFD8" stroke="${INK}" stroke-width="0.9"/>
    <circle cx="${f1(x + 16)}" cy="${s2 + 9}" r="3.2" fill="#7AC872"/>
    <circle cx="${f1(x + 27)}" cy="${s2 + 9}" r="3" fill="#F2667A"/>
    <circle cx="${f1(x + 38)}" cy="${s2 + 9}" r="3.2" fill="#FFB85C"/>
  `;
}

function renderMiniMagnetStickyBadges() {
  return `
    <rect x="39" y="160" width="9" height="9" rx="1.2" transform="rotate(-5 43.5 164.5)" fill="#FFE885" stroke="${INK}" stroke-width="0.95"/>
    <circle cx="43.5" cy="161.2" r="1.2" fill="#E85D72"/>
    <rect x="53" y="159" width="9" height="9" rx="1.2" transform="rotate(4 57.5 163.5)" fill="#FFB8C9" stroke="${INK}" stroke-width="0.95"/>
    <circle cx="57.5" cy="160.2" r="1.2" fill="#5CB270"/>
    <rect x="67" y="160" width="9" height="9" rx="1.2" transform="rotate(-3 71.5 164.5)" fill="#BCEAC2" stroke="${INK}" stroke-width="0.95"/>
    <circle cx="71.5" cy="161.2" r="1.2" fill="#E85D72"/>
  `;
}

function renderKitchenFridgeTier(tier, ctx) {
  const fridgeOpen = resolveFx(ctx, 'kitchen', 'fridgeOpen');
  let art = `<ellipse cx="63" cy="252" rx="37" ry="5" fill="${SHADOW}"/>`;

  // Cool floor light spill when fridgeOpen
  const coolSpill = `
    ${fxOpenTag('fridgeOpen', 'fx-secret', fridgeOpen)}
      <ellipse cx="66" cy="254" rx="34" ry="7" fill="#BCEEFF" fill-opacity="0.45"/>
    </g>
  `;

  if (tier === 0) {
    // T0: Mint Retro Single-Door Chiller
    art += `
      ${coolSpill}
      ${celRect(29, 150, 68, 98, '#95CCB2', '#7AB298', 9, SW_OUT)}
      <rect x="35" y="248" width="8" height="4" rx="1.5" fill="#D5DEE2" stroke="${INK}" stroke-width="1"/>
      <rect x="83" y="248" width="8" height="4" rx="1.5" fill="#D5DEE2" stroke="${INK}" stroke-width="1"/>
      <!-- Upper magnet header band (stays clickable for open-fridge!) -->
      ${celRect(31, 152, 64, 30, '#BEEBD4', '#9BD0B6', 7, SW_IN)}
      ${renderMiniMagnetStickyBadges()}
      <!-- Lower stocked chiller cavity + left-hinged retro door -->
      ${renderFridgeStockedInterior(34, 185, 58, 59)}
      ${fxOpenTag('fridgeOpen', 'fx-hinge-left', fridgeOpen)}
        ${celRect(31, 184, 64, 62, '#BEEBD4', '#9BD0B6', 6, SW_OUT)}
        <rect x="83" y="206" width="5" height="16" rx="2.4" fill="#F2F7FA" stroke="${INK}" stroke-width="${SW_IN}"/>
        <rect x="52" y="191" width="22" height="3.5" rx="1.7" fill="#F2F7FA" stroke="${INK}" stroke-width="0.9"/>
      </g>
    `;
  } else if (tier === 1) {
    // T1: Buttercream Double SMEG + berry basket on top + fruit magnets
    art += `
      ${coolSpill}
      <!-- Top wicker berry basket -->
      <polygon points="46,141 80,141 77,150 49,150" fill="#D89A60" stroke="${INK}" stroke-width="${SW_IN}"/>
      <circle cx="55" cy="139.5" r="3.4" fill="#F05A6E" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="63" cy="138.8" r="3.6" fill="#F05A6E" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="71" cy="139.5" r="3.4" fill="#68B868" stroke="${INK}" stroke-width="0.95"/>
      <!-- Buttercream SMEG carcass -->
      ${celRect(28, 150, 70, 98, '#EAD088', '#CFAF64', 10, SW_OUT)}
      <rect x="34" y="248" width="8" height="4" rx="1.5" fill="#E8EEF2" stroke="${INK}" stroke-width="1"/>
      <rect x="84" y="248" width="8" height="4" rx="1.5" fill="#E8EEF2" stroke="${INK}" stroke-width="1"/>
      <!-- Upper freezer door with sticky notes & chrome SMEG handle -->
      ${celRect(30, 152, 66, 32, '#FFF1B8', '#EBD48B', 7, SW_OUT)}
      ${renderMiniMagnetStickyBadges()}
      <rect x="80" y="164" width="10" height="3.6" rx="1.8" fill="#F4F8FA" stroke="${INK}" stroke-width="1"/>
      <circle cx="85" cy="158" r="2.5" fill="#F05A6E" stroke="${INK}" stroke-width="0.85"/>
      <!-- Lower stocked chiller + left-hinged SMEG door -->
      ${renderFridgeStockedInterior(34, 187, 58, 57)}
      ${fxOpenTag('fridgeOpen', 'fx-hinge-left', fridgeOpen)}
        ${celRect(30, 186, 66, 60, '#FFF1B8', '#EBD48B', 7, SW_OUT)}
        <rect x="78" y="200" width="12" height="4" rx="2" fill="#F4F8FA" stroke="${INK}" stroke-width="1.05"/>
        <!-- Cute croissant magnet -->
        <path d="M44 204 C43 199 51 199 50 204 Z" fill="#E69E52" stroke="${INK}" stroke-width="0.9"/>
      </g>
    `;
  } else if (tier === 2) {
    // T2: Blush French-Door Fridge + brass handles + chilled iced-tea tap + oak herb crate top
    art += `
      ${coolSpill}
      <!-- Top oak herb crate -->
      ${celRect(42, 140, 42, 10, '#DDA268', '#BC824A', 1.8, SW_IN)}
      <circle cx="52" cy="138" r="4" fill="#68BC6A" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="63" cy="137" r="4.4" fill="#84D47E" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="73" cy="138.5" r="3.8" fill="#68BC6A" stroke="${INK}" stroke-width="0.95"/>
      <!-- Blush French-door carcass (w:74 centered at 63 -> x:26..100) -->
      ${celRect(26, 150, 74, 99, '#DFA6B6', '#C28898', 6, SW_OUT)}
      <rect x="32" y="249" width="8" height="3" rx="1.2" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
      <rect x="86" y="249" width="8" height="3" rx="1.2" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
      <!-- Upper magnet frieze badge -->
      ${celRect(28, 152, 70, 28, '#FAD4E0', '#E6B6C6', 4, SW_IN)}
      ${renderMiniMagnetStickyBadges()}
      <!-- Stocked interior behind twin French doors -->
      ${renderFridgeStockedInterior(31, 182, 64, 46)}
      <!-- Left French door with iced-tea tap dispenser -->
      ${fxOpenTag('fridgeOpen', 'fx-hinge-left', fridgeOpen)}
        ${celRect(28, 181, 34.5, 48, '#FAD4E0', '#E6B6C6', 3, SW_OUT)}
        <rect x="35" y="195" width="14" height="17" rx="2" fill="#58434A" stroke="${INK}" stroke-width="1"/>
        <rect x="40" y="197" width="4" height="5" rx="1" fill="#D9A44E"/>
        <rect x="39" y="204" width="6" height="7" rx="1" fill="#FFE285" stroke="${INK}" stroke-width="0.8"/>
        <rect x="57.5" y="191" width="3" height="24" rx="1.5" fill="#E5B254" stroke="${INK}" stroke-width="0.95"/>
      </g>
      <!-- Right French door -->
      ${fxOpenTag('fridgeOpen', 'fx-hinge-right', fridgeOpen)}
        ${celRect(63.5, 181, 34.5, 48, '#FAD4E0', '#E6B6C6', 3, SW_OUT)}
        <rect x="65.5" y="191" width="3" height="24" rx="1.5" fill="#E5B254" stroke="${INK}" stroke-width="0.95"/>
      </g>
      <!-- Bottom pull-out freezer drawer -->
      ${celRect(28, 231, 70, 16, '#F5C4D2', '#DDA2B4', 3, SW_OUT)}
      <rect x="51" y="237" width="24" height="3.2" rx="1.6" fill="#E5B254" stroke="${INK}" stroke-width="0.95"/>
    `;
  } else {
    // T3: Illuminated Sage Glass-Pantry Chef Larder + brass frame + copper canisters
    art += `
      ${coolSpill}
      <!-- Copper canisters on top -->
      ${celRect(40, 139, 12, 11, '#E5905E', '#C47040', 2, SW_IN)}
      ${celRect(56, 141, 11, 9, '#E5905E', '#C47040', 2, SW_IN)}
      ${celRect(71, 137, 13, 13, '#F0B856', '#CE9638', 2, SW_IN)}
      <!-- Sage chef larder carcass -->
      ${celRect(26, 150, 74, 99, '#88B498', '#6B967A', 5, SW_OUT)}
      <!-- Upper brass-framed sticky-note magnet header -->
      ${celRect(28, 152, 70, 27, '#B4DEC0', '#92BE9F', 3.5, SW_IN)}
      <rect x="30" y="154" width="66" height="23" rx="2.5" fill="none" stroke="#D9A44E" stroke-width="1.1"/>
      ${renderMiniMagnetStickyBadges()}
      <!-- Illuminated #E4F8FF / warm chef larder interior visible through glass pane AND full-open! -->
      ${renderFridgeStockedInterior(31, 181, 64, 49)}
      <!-- Left-hinged sage & brass glass-display door (semi-transparent glass window!) -->
      ${fxOpenTag('fridgeOpen', 'fx-hinge-left', fridgeOpen)}
        <path d="M28 180 L98 180 L98 231 L28 231 Z M35 186 L91 186 L91 225 L35 225 Z"
              fill="#A8D4B6" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <rect x="35" y="186" width="56" height="39" rx="2" fill="#FFF8DC" fill-opacity="0.18" stroke="#D9A44E" stroke-width="1.2"/>
        ${drawGlassGlint(39, 190, 15)}
        <rect x="92.5" y="196" width="3.4" height="20" rx="1.7" fill="#E5B254" stroke="${INK}" stroke-width="0.95"/>
      </g>
      <!-- Lower brass-trimmed chiller drawer -->
      ${celRect(28, 232, 70, 15, '#A8D4B6', '#88B498', 3, SW_OUT)}
      <rect x="50" y="238" width="26" height="3.2" rx="1.6" fill="#E5B254" stroke="${INK}" stroke-width="0.95"/>
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 25, y: 138, w: 76, h: 114, rx: 9, action: 'tap-spot', label: 'Customize Fridge', extra: 'data-spot-id="kitchen_fridge"' });
    } else if (ctx.showInteractive) {
      hits = [
        actHitRect({ x: 26, y: 144, w: 74, h: 36, rx: 7, action: 'open-fridge', label: 'Open Couple Fridge Sticky-Note Board' }),
        fxHitRect({ x: 26, y: 182, w: 74, h: 70, roomId: 'kitchen', fxKey: 'fridgeOpen', sound: 'woodClick', burst: 'sparkles', label: 'Open or Close Pastel Fridge Door', isOpen: fridgeOpen }),
      ].join('\n');
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 7. KITCHEN: kitchen_range (130, 106, 118, 146 -> x:130..248, y:106..252)
// ============================================================================

function renderKitchenOvenDoorAndSecret(dx, dy, dw, dh, doorCol, doorSh, ovenOpen) {
  const cx = dx + dw / 2;
  return `
    <rect x="${f1(dx + 2)}" y="${f1(dy + 2)}" width="${f1(dw - 4)}" height="${f1(dh - 4)}" rx="3" fill="#43281D" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${fxOpenTag('ovenOpen', 'fx-secret', ovenOpen)}
      <ellipse cx="${f1(cx)}" cy="253" rx="34" ry="7" fill="#FFC864" fill-opacity="0.34"/>
      <rect x="${f1(dx + 3)}" y="${f1(dy + 3)}" width="${f1(dw - 6)}" height="${f1(dh - 6)}" rx="2.5" fill="#FFB84D"/>
      <!-- Baking sheet with 4 golden honeycomb biscuits -->
      <rect x="${f1(dx + 6)}" y="${f1(dy + dh - 12)}" width="${f1(dw - 12)}" height="5" rx="1.2" fill="#8C7468" stroke="${INK}" stroke-width="0.9"/>
      ${[-12, -4, 4, 12]
        .map((ox) => `<ellipse cx="${f1(cx + ox)}" cy="${f1(dy + dh - 12.5)}" rx="3.5" ry="2.2" fill="#F2B248" stroke="${INK}" stroke-width="0.85"/>`)
        .join('')}
      ${drawSteamWisp(cx - 5, dy + 4, 10, 'hcr-steam-drift')}
      ${drawSteamWisp(cx + 6, dy + 5, 9, 'hcr-steam-drift-b')}
    </g>
    ${fxOpenTag('ovenOpen', 'fx-oven-door', ovenOpen)}
      ${celRect(dx, dy, dw, dh, doorCol, doorSh, 3, SW_OUT)}
      <rect x="${f1(dx + 5)}" y="${f1(dy + 7)}" width="${f1(dw - 10)}" height="${f1(dh * 0.45)}" rx="2" fill="#6E4B3A" stroke="${INK}" stroke-width="1.05"/>
      <rect x="${f1(dx + 7)}" y="${f1(dy + 8.5)}" width="${f1(dw - 14)}" height="${f1(dh * 0.36)}" rx="1.5" fill="#FFCA72" fill-opacity="0.48"/>
      <line x1="${f1(dx + 6)}" y1="${f1(dy + 4)}" x2="${f1(dx + dw - 6)}" y2="${f1(dy + 4)}" stroke="#D9A44E" stroke-width="2" stroke-linecap="round"/>
    </g>
  `;
}

function drawRetroPinkToaster(x, baseY) {
  return `
    <!-- Toast slices peeking -->
    <rect x="${f1(x + 4)}" y="${f1(baseY - 16)}" width="6" height="5" rx="1.5" fill="#E8A254" stroke="${INK}" stroke-width="0.9"/>
    <rect x="${f1(x + 11)}" y="${f1(baseY - 16)}" width="6" height="5" rx="1.5" fill="#E8A254" stroke="${INK}" stroke-width="0.9"/>
    <path d="M${f1(x)} ${f1(baseY)} L${f1(x)} ${f1(baseY - 9)} C${f1(x)} ${f1(baseY - 13)} ${f1(x + 21)} ${f1(baseY - 13)} ${f1(x + 21)} ${f1(baseY - 9)} L${f1(x + 21)} ${f1(baseY)} Z"
          fill="#FFB6C8" stroke="${INK}" stroke-width="${SW_IN}"/>
    <line x1="${f1(x + 19)}" y1="${f1(baseY - 8)}" x2="${f1(x + 23)}" y2="${f1(baseY - 8)}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  `;
}

function renderKitchenRangeTier(tier, ctx) {
  const ovenOpen = resolveFx(ctx, 'kitchen', 'ovenOpen');
  let art = `<ellipse cx="189" cy="252" rx="60" ry="5.5" fill="${SHADOW}"/>`;

  if (tier === 0) {
    // T0: Cream Enamel 4-Burner + bubbling tomato pot + sunny gingham splashback
    art += `
      <!-- Sunny butter-gingham splashback (y:148..204) + oak spice shelf -->
      ${celRect(134, 148, 110, 56, '#FFF7DC', '#EFE0B4', 2.5, SW_IN)}
      ${[148, 166, 184, 202, 220]
        .map((gx) => `<rect x="${gx}" y="150" width="9" height="52" fill="#FFE59E" fill-opacity="0.46"/>`)
        .join('')}
      ${[158, 174, 190]
        .map((gy) => `<rect x="136" y="${gy}" width="106" height="8" fill="#FFE59E" fill-opacity="0.46"/>`)
        .join('')}
      ${celRect(132, 144, 114, 5.5, '#DDA46A', '#BD834C', 2, SW_OUT)}
      ${drawJamJar(148, 144, 8.5, 12, '#E86458', '#FAD0D8')}
      ${drawJamJar(162, 144, 8.5, 12, '#86BE72', '#D8F0CE')}
      <!-- Cream 4-burner stove + side toaster ledge -->
      ${celDeck25D(132, 202, 114, 6, 4.5, '#63544E', '#FFF8EA', '#E4D6BE')}
      ${celRect(134, 212.5, 110, 39.5, '#FFF8EA', '#E4D6BE', 3, SW_OUT)}
      <!-- Bubbling terracotta pot + pancake griddle + side toaster -->
      ${celRect(142, 190, 22, 13, '#E4725E', '#C45542', 2.5, SW_IN)}
      <rect x="140" y="188" width="26" height="3" rx="1.2" fill="#F28B78" stroke="${INK}" stroke-width="1"/>
      ${drawSteamWisp(153, 185, 10, 'hcr-steam-drift')}
      <ellipse cx="192" cy="203" rx="13" ry="3.5" fill="#524642" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="192" cy="202.3" rx="7.5" ry="2.1" fill="#F0B45A"/>
      ${drawRetroPinkToaster(222, 203)}
      <!-- Dials & oven door + side pan drawer -->
      ${[142, 152, 162, 172].map((kx) => `<circle cx="${kx}" cy="216.5" r="1.9" fill="#E86A5C" stroke="${INK}" stroke-width="0.85"/>`).join('')}
      ${renderKitchenOvenDoorAndSecret(139, 221, 56, 27, '#FFF4DF', '#DFCEB2', ovenOpen)}
      ${celRect(199, 221, 40, 27, '#F7EAD2', '#DECBA8', 2.5, SW_IN)}
      <rect x="212" y="233" width="14" height="3" rx="1.5" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
    `;
  } else if (tier === 1) {
    // T1: Brass-Hood Bistro Range + cream metro tile + hanging brass ladles + pink toaster
    art += `
      <!-- Brushed-brass trapezoid range hood (y:106..146) -->
      <polygon points="148,106 206,106 222,144 132,144" fill="#E6B85C" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <polygon points="196,107 205,107 220,143 206,143" fill="#C9983E" opacity="0.8"/>
      <rect x="131" y="142" width="92" height="5.5" rx="1.8" fill="#F2CA74" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <!-- Cream metro tile splashback + brass utensil bar -->
      <rect x="134" y="148" width="112" height="55" fill="#FFFDF7" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${grainLines([[134, 162, 246, 162], [134, 176, 246, 176], [134, 190, 246, 190], [162, 148, 162, 203], [190, 148, 190, 203], [218, 148, 218, 203]])}
      <line x1="140" y1="156" x2="214" y2="156" stroke="#D9A44E" stroke-width="2" stroke-linecap="round"/>
      <line x1="154" y1="156" x2="154" y2="171" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="154" cy="173.5" r="3.4" fill="#E6B85C" stroke="${INK}" stroke-width="1"/>
      <line x1="182" y1="156" x2="182" y2="170" stroke="${INK}" stroke-width="1.2"/>
      <rect x="179" y="170" width="6" height="6" rx="1" fill="#E6B85C" stroke="${INK}" stroke-width="1"/>
      <!-- Bistro range + butcher-block toaster side nook -->
      ${celDeck25D(130, 201, 92, 6, 4.5, '#554844', '#F8EEDB', '#DFCEB2')}
      ${celDeck25D(222, 201, 26, 6, 4.5, '#DDA268', '#C88B52', '#AA703A')}
      ${celRect(132, 211.5, 88, 40.5, '#F8EEDB', '#DFCEB2', 3, SW_OUT)}
      ${celRect(220, 211.5, 27, 40.5, '#FFF5E4', '#E2D0B4', 2.5, SW_OUT)}
      <!-- Simmering cream bistro pot + griddle + pink toaster -->
      ${celRect(140, 188, 23, 14, '#FAD0D8', '#E2A8B4', 2.5, SW_IN)}
      <rect x="138" y="186" width="27" height="3" rx="1.2" fill="#E6B85C" stroke="${INK}" stroke-width="1"/>
      ${drawSteamWisp(151, 183, 10, 'hcr-steam-drift')}
      <ellipse cx="194" cy="202" rx="13" ry="3.5" fill="#4E4340" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="194" cy="201.3" rx="7.5" ry="2.2" fill="#F0B45A"/>
      ${drawRetroPinkToaster(224, 202)}
      ${renderKitchenOvenDoorAndSecret(137, 219, 54, 28, '#FFF9EE', '#E4D6BE', ovenOpen)}
      ${celRect(195, 219, 21, 28, '#F3E5CC', '#D8C5A4', 2, SW_IN)}
    `;
  } else if (tier === 2) {
    // T2: 6-Burner Copper Dutch-Oven Chef Range
    art += `
      <!-- Deep charcoal & brass pro canopy hood (y:106..144) -->
      <polygon points="142,106 236,106 247,142 131,142" fill="#5A4D4A" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <rect x="130" y="140" width="118" height="5.5" rx="1.8" fill="#D9A44E" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <!-- Herringbone cream splashback + magnetic walnut knife/utensil strip -->
      <rect x="133" y="146" width="112" height="55" fill="#FAF3E6" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${grainLines([[142, 154, 152, 164], [152, 164, 162, 154], [174, 154, 184, 164], [184, 164, 194, 154], [206, 154, 216, 164], [216, 164, 226, 154]])}
      ${celRect(144, 167, 68, 5, '#7E5038', '#5E3A26', 1.5, SW_IN)}
      <rect x="154" y="162" width="3" height="14" rx="1" fill="#E6EEF2" stroke="${INK}" stroke-width="0.85"/>
      <rect x="168" y="163" width="3" height="12" rx="1" fill="#E6EEF2" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="196" cy="176" r="3.5" fill="#E48854" stroke="${INK}" stroke-width="0.95"/>
      <!-- 6-burner chef range -->
      ${celDeck25D(130, 199, 118, 6.5, 5, '#4A3F3C', '#F6E8CF', '#DCC7A4')}
      ${celRect(131, 210.5, 116, 41.5, '#F6E8CF', '#DCC7A4', 3, SW_OUT)}
      <!-- Gleaming copper Dutch oven + copper saute pan + toaster on right ledge -->
      ${celRect(138, 185, 25, 15, '#E48550', '#C46836', 3, SW_OUT)}
      <path d="M136 185 Q150.5 180 165 185 Z" fill="#F29E6B" stroke="${INK}" stroke-width="${SW_IN}"/>
      <circle cx="150.5" cy="181" r="2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
      ${drawSteamWisp(148, 178, 10, 'hcr-steam-drift')}
      ${drawSteamWisp(154, 179, 9, 'hcr-steam-drift-b')}
      <ellipse cx="196" cy="200" rx="14" ry="3.8" fill="#E48550" stroke="${INK}" stroke-width="${SW_IN}"/>
      <ellipse cx="196" cy="199.4" rx="9" ry="2.3" fill="#F2B45A"/>
      ${drawRetroPinkToaster(225, 200)}
      <!-- 6 brass burner knobs -->
      ${[139, 151, 163, 183, 195, 207].map((kx) => `<circle cx="${kx}" cy="215" r="2" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>`).join('')}
      ${renderKitchenOvenDoorAndSecret(136, 219, 56, 29, '#FFF7E8', '#E2D0B0', ovenOpen)}
      ${celRect(196, 219, 46, 29, '#FFF7E8', '#E2D0B0', 3, SW_OUT)}
      <rect x="202" y="226" width="34" height="12" rx="2" fill="#6E4B3A" stroke="${INK}" stroke-width="1"/>
      <line x1="203" y1="223" x2="235" y2="223" stroke="#D9A44E" stroke-width="2" stroke-linecap="round"/>
    `;
  } else {
    // T3: Grand Patisserie Double Stove + botanical tile mosaic + flanking warm copper shelves
    art += `
      <!-- Sculpted cream & brushed-gold patisserie hood + flanking spice shelves -->
      <path d="M156 106 L222 106 C226 122 234 134 244 140 L134 140 C144 134 152 122 156 106 Z"
            fill="#FFF7E6" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <rect x="132" y="138" width="114" height="5.5" rx="2" fill="#D9A44E" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${celRect(130, 122, 20, 4, '#DDA266', '#BC8248', 1.5, SW_IN)}
      ${drawJamJar(139, 122, 8, 11, '#E86274', '#D9A44E')}
      ${celRect(228, 122, 20, 4, '#DDA266', '#BC8248', 1.5, SW_IN)}
      ${celRect(232, 111, 12, 11, '#E48550', '#C46836', 2, SW_IN)}
      <!-- Botanical tile mosaic splashback -->
      <rect x="133" y="144" width="112" height="55" fill="#F2F7EC" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M148 188 C156 168 176 156 190 172 C204 156 222 168 230 188" fill="none" stroke="#6EB470" stroke-width="1.8" stroke-linecap="round"/>
      ${[[162, 166, '#FFA488'], [190, 162, '#F27C90'], [216, 166, '#FFE07A']]
        .map(([fx, fy, fc]) => `<circle cx="${fx}" cy="${fy}" r="4" fill="${fc}" stroke="${INK}" stroke-width="0.95"/><circle cx="${fx}" cy="${fy}" r="1.4" fill="#FFFDF7"/>`)
        .join('')}
      <!-- Grand double pastry range -->
      ${celDeck25D(129, 198, 120, 6.5, 5, '#544540', '#FFF8EC', '#E5D6BA')}
      ${celRect(130, 209.5, 118, 42.5, '#FFF8EC', '#E5D6BA', 3, SW_OUT)}
      <!-- Copper confiture pot + pancake griddle + rose-gold toaster -->
      ${celRect(138, 184, 24, 15, '#E58A56', '#C66D3C', 3, SW_OUT)}
      <circle cx="150" cy="182" r="2.2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
      ${drawSteamWisp(150, 178, 10, 'hcr-steam-drift')}
      <ellipse cx="195" cy="199" rx="14" ry="3.8" fill="#4D403C" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="195" cy="198.4" rx="8.5" ry="2.3" fill="#F2B65C"/>
      ${drawRetroPinkToaster(225, 199)}
      <!-- Twin arched brass-trimmed pastry ovens -->
      ${renderKitchenOvenDoorAndSecret(135, 217, 54, 30, '#FFF4DC', '#E2CEAA', ovenOpen)}
      ${celRect(193, 217, 50, 30, '#FFF4DC', '#E2CEAA', 3, SW_OUT)}
      <path d="M200 240 L200 229 C200 222 236 222 236 229 L236 240 Z" fill="#6E4B3A" stroke="#D9A44E" stroke-width="1.5"/>
      <path d="M200 240 L200 229 C200 222 236 222 236 229 L236 240 Z" fill="#FFCA72" fill-opacity="0.38" stroke="${INK}" stroke-width="1"/>
      <line x1="200" y1="221" x2="236" y2="221" stroke="#D9A44E" stroke-width="2" stroke-linecap="round"/>
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 128, y: 104, w: 122, h: 148, rx: 10, action: 'tap-spot', label: 'Customize Chef Range', extra: 'data-spot-id="kitchen_range"' });
    } else if (ctx.showInteractive) {
      hits = [
        actHitRect({ x: 130, y: 106, w: 54, h: 102, rx: 8, action: 'open-cooking', label: 'Open Stove and Couple Cookbook' }),
        actHitRect({ x: 185, y: 182, w: 34, h: 26, rx: 6, action: 'furniture-game', label: 'Stove Griddle: Play Pancake Stack', extra: 'data-game-id="pancake" data-game="pancake" data-prop-id="kitchen_griddle"' }),
        actHitRect({ x: 221, y: 180, w: 29, h: 28, rx: 6, action: 'furniture-game', label: 'Retro Pink Toaster: Play Kaya Toast Flip', extra: 'data-game-id="kayaToast" data-game="kayaToast" data-prop-id="kitchen_toaster"' }),
        fxHitRect({ x: 132, y: 212, w: 60, h: 40, roomId: 'kitchen', fxKey: 'ovenOpen', sound: 'woodClick', burst: 'steam', label: 'Peek Inside Chef Range Oven', isOpen: ovenOpen }),
        actHitRect({ x: 194, y: 212, w: 54, h: 40, rx: 7, action: 'furniture-game', label: 'Pastry Oven: Play Block Bake', extra: 'data-game-id="blockBake" data-game="blockBake" data-prop-id="kitchen_oven"' }),
      ].join('\n');
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 8. OFFICE: office_window (146, 48, 108, 116 -> x:146..254, y:48..164)
// Cutout: { type:'arch', x:146, y:48, w:108, h:116 } (Pomodoro clock at 200,178)
// ============================================================================

function renderOfficeWindowTier(tier, ctx) {
  const winOpen = resolveFx(ctx, 'office', 'windowOpen');
  const curOpen = resolveFx(ctx, 'office', 'curtainsOpen');
  const lampOn = resolveFx(ctx, 'office', 'lampOn');

  const frameCol = tier === 0 ? '#F2E0C6' : tier === 1 ? '#E6CAA4' : tier === 2 ? '#D9985E' : '#4E464A';
  const frameSh  = tier === 0 ? '#D8C2A2' : tier === 1 ? '#C8A880' : tier === 2 ? '#B87842' : '#3B3438';

  // Spandrel & outer arch frame inset inside r=54 semicircular cutout (center 200,102) so zero wallpaper corners show!
  const outerFrame =
    tier <= 1
      ? `
        <rect x="142" y="45" width="116" height="54" rx="2.5" fill="${frameCol}" stroke="${INK}" stroke-width="${SW_OUT}"/>
        <path d="M151 96 A49 49 0 0 1 249 96 Z" fill="${tier === 0 ? '#E8D2B2' : '#DFC29B'}" stroke="${INK}" stroke-width="${SW_IN}"/>
        <path d="M143 96 L257 96 L257 164 L143 164 Z M151 101 L151 158 L249 158 L249 101 Z"
              fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      `
      : `
        <path d="M142 45 L258 45 L258 164 L142 164 Z
                 M151 158 L249 158 L249 102 A49 49 0 0 0 151 102 Z"
              fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <rect x="151" y="99" width="98" height="4" fill="${frameCol}" stroke="${INK}" stroke-width="${SW_IN}"/>
        <!-- Radial fanlight muntins in open r=49 arch -->
        <line x1="200" y1="53" x2="200" y2="99" stroke="${frameCol}" stroke-width="2.4"/>
        <line x1="200" y1="53" x2="200" y2="99" stroke="${INK}" stroke-width="1"/>
        <line x1="166" y1="67" x2="200" y2="99" stroke="${INK}" stroke-width="1"/>
        <line x1="234" y1="67" x2="200" y2="99" stroke="${INK}" stroke-width="1"/>
      `;

  // Openable left & right casement sashes (y:102..158)
  const sy = 102;
  const sh = 56;
  const midY = 130;

  const sashes = `
    ${fxOpenTag('windowOpen', 'fx-hinge-left', winOpen)}
      <path d="M150 ${sy} L199 ${sy} L199 158 L150 158 Z M155 ${sy + 5} L155 153 L194 153 L194 ${sy + 5} Z"
            fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="155" y1="${midY}" x2="194" y2="${midY}" stroke="${frameCol}" stroke-width="2.6"/>
      <line x1="155" y1="${midY}" x2="194" y2="${midY}" stroke="${INK}" stroke-width="1"/>
      <rect x="195" y="${midY - 4}" width="2.6" height="8" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
      ${drawGlassGlint(160, sy + 10, 14)}
    </g>
    ${fxOpenTag('windowOpen', 'fx-hinge-right', winOpen)}
      <path d="M201 ${sy} L250 ${sy} L250 158 L201 158 Z M206 ${sy + 5} L206 153 L245 153 L245 ${sy + 5} Z"
            fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="206" y1="${midY}" x2="245" y2="${midY}" stroke="${frameCol}" stroke-width="2.6"/>
      <line x1="206" y1="${midY}" x2="245" y2="${midY}" stroke="${INK}" stroke-width="1"/>
      <rect x="202.4" y="${midY - 4}" width="2.6" height="8" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
      ${drawGlassGlint(214, midY + 8, 13)}
    </g>
  `;

  // Pleated oat-linen Roman shade (rolls up to top 18% when curtainsOpen: true; T0 is crisp bare casement in thumb!)
  const shadeFill = tier === 3 ? '#FFF8EE' : '#F4EAD8';
  const shadeTrim = tier === 3 ? '#D9A44E' : '#B5C4A6';
  const shadeH = ctx.isThumb ? (tier === 0 ? 0 : 12) : sh - 2;
  const romanShade =
    shadeH <= 0
      ? ''
      : `
    ${fxOpenTag('curtainsOpen', 'fx-shade-roll', curOpen)}
      <rect x="151" y="${sy}" width="98" height="${shadeH}" rx="2" fill="${shadeFill}" fill-opacity="0.95" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${
        ctx.isThumb
          ? `<line x1="153" y1="${sy + 5}" x2="247" y2="${sy + 5}" stroke="${GRAIN}" stroke-width="0.95" stroke-opacity="0.45"/>`
          : [0.25, 0.5, 0.75]
              .map((t) => `<line x1="153" y1="${f1(sy + sh * t)}" x2="247" y2="${f1(sy + sh * t)}" stroke="${GRAIN}" stroke-width="0.95" stroke-opacity="0.45"/>`)
              .join('')
      }
      <rect x="153" y="${sy + shadeH - 4.5}" width="94" height="3" rx="1.2" fill="${shadeTrim}"/>
      <line x1="243" y1="${sy + 3}" x2="243" y2="${sy + shadeH + 5}" stroke="#8C6D4E" stroke-width="1.1"/>
      <circle cx="243" cy="${sy + shadeH + 6}" r="2" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
    </g>
  `;

  // Sill & tier-specific plants / lights / paper airplane
  let sillAndDecor = `
    ${celDeck25D(140, 158, 120, 5, 4, frameCol, frameCol, frameSh)}
    <!-- Folded white paper airplane on right sill for Paper Plane Breeze -->
    <polygon points="235,159 252,154 244,162 240,159.5" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
    <line x1="240" y1="159.5" x2="252" y2="154" stroke="${GRAIN}" stroke-width="0.85"/>
  `;

  if (tier === 1) {
    // T1: Trailing pothos pot on left sill (x:152..168, clear of clock at 200,178!)
    sillAndDecor += `
      ${fxOpenTag('windowOpen', 'fx-breeze-sway', winOpen)}
        <polygon points="152,150 164,150 162,160 154,160" fill="#E2855E" stroke="${INK}" stroke-width="${SW_IN}"/>
        <path d="M155 153 C149 162 153 171 149 178" fill="none" stroke="#4F9654" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="155" cy="148" rx="4.2" ry="2.5" transform="rotate(-18 155 148)" fill="#6EC26E" stroke="${INK}" stroke-width="0.95"/>
        <ellipse cx="161" cy="148" rx="4.2" ry="2.5" transform="rotate(18 161 148)" fill="#88D880" stroke="${INK}" stroke-width="0.95"/>
        <ellipse cx="151" cy="166" rx="3.8" ry="2.2" transform="rotate(-24 151 166)" fill="#6EC26E" stroke="${INK}" stroke-width="0.95"/>
        <ellipse cx="150" cy="175" rx="3.6" ry="2.1" transform="rotate(16 150 175)" fill="#88D880" stroke="${INK}" stroke-width="0.95"/>
      </g>
    `;
  } else if (tier === 2) {
    // T2: 4 miniature terracotta succulent pots + twin brass library stile sconces
    const pots = [
      [154, '#6EC26E', 'round'],
      [172, '#86CE9C', 'rosette'],
      [212, '#74BE68', 'cactus'],
      [226, '#92D684', 'round'],
    ];
    sillAndDecor += `
      ${fxOpenTag('windowOpen', 'fx-breeze-sway', winOpen)}
        ${pots
          .map(
            ([px, pc, kind]) => `
            <polygon points="${px - 4.5},152 ${px + 4.5},152 ${px + 3.5},160 ${px - 3.5},160" fill="#E48860" stroke="${INK}" stroke-width="1"/>
            ${
              kind === 'cactus'
                ? `<ellipse cx="${px}" cy="148" rx="2.8" ry="4.6" fill="${pc}" stroke="${INK}" stroke-width="0.95"/>
                   <ellipse cx="${px - 2.6}" cy="145" rx="1.6" ry="2.4" transform="rotate(-20 ${px - 2.6} 145)" fill="${pc}" stroke="${INK}" stroke-width="0.85"/>`
                : `<circle cx="${px - 1.8}" cy="150" r="2.8" fill="${pc}" stroke="${INK}" stroke-width="0.9"/>
                   <circle cx="${px + 1.8}" cy="150" r="2.8" fill="#8EE088" stroke="${INK}" stroke-width="0.9"/>
                   <circle cx="${px}" cy="147.8" r="2.8" fill="${pc}" stroke="${INK}" stroke-width="0.9"/>`
            }`
          )
          .join('')}
      </g>
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${drawCelHalo(144, 96, 13, 6.5, 0.22, 0.36)}
        ${drawCelHalo(256, 96, 13, 6.5, 0.22, 0.36)}
      </g>
      ${drawFairyBulb(144, 97, 2.5)}
      ${drawFairyBulb(256, 97, 2.5)}
    `;
  } else if (tier === 3) {
    // T3: Edison bulb garland around atelier arch + climbing ivy tendrils
    const archBulbs = [
      [145, 118], [146, 88], [158, 60], [180, 49], [200, 47], [220, 49], [242, 60], [254, 88], [255, 118],
    ];
    sillAndDecor += `
      <path d="M144 138 C139 112 145 84 156 58 M256 138 C261 112 255 84 244 58" fill="none" stroke="#4F9254" stroke-width="1.6" stroke-linecap="round"/>
      ${[[142, 128, -22], [142, 102, 18], [149, 72, -16], [258, 128, 22], [258, 102, -18], [251, 72, 16]]
        .map(([lx, ly, rot]) => `<ellipse cx="${lx}" cy="${ly}" rx="4.2" ry="2.4" transform="rotate(${rot} ${lx} ${ly})" fill="#72C070" stroke="${INK}" stroke-width="0.95"/>`)
        .join('')}
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${archBulbs.map(([bx, by]) => drawCelHalo(bx, by, 10, 5, 0.2, 0.34)).join('')}
      </g>
      ${archBulbs.map(([bx, by]) => `<circle cx="${bx}" cy="${by}" r="2.2" fill="#FFF2A2" stroke="${INK}" stroke-width="0.9"/>`).join('')}
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 140, y: 45, w: 120, h: 123, rx: 10, action: 'tap-spot', label: 'Customize Studio View', extra: 'data-spot-id="office_window"' });
    } else if (ctx.showInteractive) {
      hits = [
        fxHitRect({ x: 144, y: 46, w: 112, h: 26, roomId: 'office', fxKey: 'curtainsOpen', sound: 'paper', label: 'Roll Studio Roman Shade Up or Down', isOpen: curOpen }),
        fxHitRect({ x: 146, y: 74, w: 82, h: 86, roomId: 'office', fxKey: 'windowOpen', sound: 'woodClick', burst: 'petals', label: 'Open or Close Studio Casement Window', isOpen: winOpen }),
        actHitRect({ x: 230, y: 130, w: 28, h: 36, rx: 6, action: 'furniture-game', label: 'Studio Arched Window: Play Paper Plane Breeze', extra: 'data-game-id="paperGlide" data-game="paperGlide" data-prop-id="office_plane"' }),
      ].join('\n');
    }
  }

  return `
    <g pointer-events="none">
      ${outerFrame}
      ${sashes}
      ${romanShade}
      ${sillAndDecor}
    </g>
    ${hits}
  `;
}

// ============================================================================
// 9. GARDEN: patio_pergola (12, 0, 376, 86 -> x:12..388, y:0..86)
// ============================================================================

function drawSeaGlassWindchime(cx, topY, winOpen) {
  return `
    <g transform="translate(${f1(cx)}, ${f1(topY)})">
      ${fxOpenTag('windowOpen', 'fx-breeze-hang', winOpen)}
        <line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-width="1.1"/>
        <rect x="-11" y="8" width="22" height="3.5" rx="1.6" fill="#C9925B" stroke="${INK}" stroke-width="1"/>
        <line x1="-7" y1="11.5" x2="-7" y2="25" stroke="${GRAIN}" stroke-width="0.9"/>
        <line x1="0" y1="11.5" x2="0" y2="30" stroke="${GRAIN}" stroke-width="0.9"/>
        <line x1="7" y1="11.5" x2="7" y2="23" stroke="${GRAIN}" stroke-width="0.9"/>
        <circle cx="-7" cy="27.5" r="3.2" fill="#8EE0D8" fill-opacity="0.88" stroke="${INK}" stroke-width="0.95"/>
        <ellipse cx="0" cy="33.5" rx="3.4" ry="4.4" fill="#A6DCFA" fill-opacity="0.88" stroke="${INK}" stroke-width="0.95"/>
        <circle cx="7" cy="25.5" r="3" fill="#BFEAC4" fill-opacity="0.88" stroke="${INK}" stroke-width="0.95"/>
      </g>
    </g>
  `;
}

function renderGardenPergolaTier(tier, ctx) {
  const winOpen = resolveFx(ctx, 'garden', 'windowOpen');
  const lanternOn = resolveFx(ctx, 'garden', 'lanternOn');

  const woodCol = tier === 2 ? '#EFE4D2' : tier === 3 ? '#C98E54' : '#D6945A';
  const woodSh  = tier === 2 ? '#D4C5AC' : tier === 3 ? '#A8703A' : '#B5743E';

  // Side support post tops & angled knee braces + main crossbeam
  let art = `
    ${celRect(12, 0, 14, 84, woodCol, woodSh, 1.5, SW_OUT)}
    ${celRect(374, 0, 14, 84, woodCol, woodSh, 1.5, SW_OUT)}
    <polygon points="26,26 52,26 26,52" fill="${woodSh}" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
    <polygon points="374,26 348,26 374,52" fill="${woodSh}" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
  `;

  if (tier === 3) {
    // T3: Conservatory glass skylight panes between carved cedar ribs
    art += `
      <rect x="20" y="0" width="360" height="22" fill="#DDF4FF" fill-opacity="0.46" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${[68, 112, 156, 200, 244, 288, 332]
        .map((rx) => `<line x1="${rx}" y1="0" x2="${rx}" y2="22" stroke="${woodCol}" stroke-width="4"/><line x1="${rx}" y1="0" x2="${rx}" y2="22" stroke="${INK}" stroke-width="1"/>${drawGlassGlint(rx - 18, 3, 12)}`)
        .join('')}
    `;
  }

  // Main overhead pergola beam + notched rafter tails
  art += `
    ${celRect(10, 16, 380, 11, woodCol, woodSh, 2, SW_OUT)}
    ${[34, 66, 98, 130, 162, 194, 226, 258, 290, 322, 354]
      .map((rx) => celRect(rx, 5, 11, 15, woodCol, woodSh, 1.5, SW_IN))
      .join('')}
  `;

  if (tier === 0) {
    // T0: Clean sun-warmed cedar trellis + small hanging wooden wind-tag
    art += `
      ${grainLines([[40, 21.5, 120, 21.5], [160, 21.5, 250, 21.5], [280, 21.5, 360, 21.5]])}
      <g transform="translate(86, 27)">
        ${fxOpenTag('windowOpen', 'fx-breeze-hang', winOpen)}
          <line x1="0" y1="0" x2="0" y2="10" stroke="${INK}" stroke-width="1"/>
          <circle cx="0" cy="12" r="2.8" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
          <rect x="-3.5" y="16" width="7" height="15" rx="1.5" fill="#FFF4DE" stroke="${INK}" stroke-width="1"/>
        </g>
      </g>
    `;
  } else if (tier === 1) {
    // T1: Trailing green strawberry vine + ripe berries + 7 Edison festoon bulbs
    const bulbPts = [[64, 38], [108, 43], [154, 37], [200, 44], [246, 37], [292, 43], [336, 38]];
    art += `
      <path d="M26 27 Q64 44 108 32 Q154 45 200 32 Q246 45 292 32 Q336 44 374 27" fill="none" stroke="#4D9652" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M26 29 Q108 50 200 36 Q292 50 374 29" fill="none" stroke="${INK}" stroke-width="1.2"/>
      ${[50, 84, 128, 174, 222, 268, 314, 352]
        .map((lx, i) => `<ellipse cx="${lx}" cy="${29 + (i % 2) * 5}" rx="5.5" ry="3" transform="rotate(${i % 2 ? 20 : -20} ${lx} 31)" fill="${i % 2 ? '#80D07A' : '#5EB45E'}" stroke="${INK}" stroke-width="1"/>`)
        .join('')}
      ${[76, 142, 212, 280, 344]
        .map((sx) => `<path d="M${sx - 2.6} 36 C${sx - 3} 33 ${sx + 3} 33 ${sx + 2.6} 36 C${sx + 2} 39.5 ${sx} 41 ${sx} 41 C${sx} 41 ${sx - 2} 39.5 ${sx - 2.6} 36 Z" fill="#F05A6E" stroke="${INK}" stroke-width="0.95"/>`)
        .join('')}
      ${fxOpenTag('lanternOn', 'fx-lamp-glow', lanternOn)}
        ${bulbPts.map(([bx, by]) => drawCelHalo(bx, by + 3, 14, 7, 0.22, 0.36)).join('')}
      </g>
      ${bulbPts.map(([bx, by]) => drawFairyBulb(bx, by + 3, 2.8)).join('')}
    `;
  } else if (tier === 2) {
    // T2: Cascading lavender/blush wisteria blossom clusters + 2 sea-glass windchimes
    const clusters = [
      [54, 26, '#CBB4F6'], [82, 22, '#FAD0E0'], [128, 25, '#B8C8FA'],
      [166, 20, '#CBB4F6'], [202, 27, '#FAD0E0'], [238, 21, '#CBB4F6'],
      [276, 25, '#B8C8FA'], [322, 22, '#FAD0E0'], [348, 26, '#CBB4F6'],
    ];
    art += `
      ${clusters
        .map(
          ([cx, h, col]) => `
          <g transform="translate(${cx}, 27)">
            ${fxOpenTag('windowOpen', 'fx-breeze-hang', winOpen)}
              <ellipse cx="-4" cy="3" rx="4.5" ry="2.4" fill="#6EC06E" stroke="${INK}" stroke-width="0.95"/>
              <ellipse cx="4" cy="3" rx="4.5" ry="2.4" fill="#88D682" stroke="${INK}" stroke-width="0.95"/>
              <circle cx="0" cy="7" r="4.6" fill="${col}" stroke="${INK}" stroke-width="1"/>
              <circle cx="-2.4" cy="13" r="4.1" fill="#E6D8FC" stroke="${INK}" stroke-width="1"/>
              <circle cx="2.4" cy="14" r="4" fill="${col}" stroke="${INK}" stroke-width="1"/>
              <circle cx="0" cy="${f1(h - 3)}" r="3.5" fill="${col}" stroke="${INK}" stroke-width="1"/>
              <circle cx="0" cy="${f1(h + 2)}" r="2.5" fill="#FFF2F8" stroke="${INK}" stroke-width="0.9"/>
            </g>
          </g>`
        )
        .join('')}
      ${drawSeaGlassWindchime(104, 27, winOpen)}
      ${drawSeaGlassWindchime(296, 27, winOpen)}
      ${fxOpenTag('lanternOn', 'fx-lamp-glow', lanternOn)}
        ${[70, 150, 250, 330].map((bx) => drawCelHalo(bx, 33, 13, 6.5, 0.2, 0.34)).join('')}
      </g>
      ${[70, 150, 250, 330].map((bx) => drawFairyBulb(bx, 33, 2.5)).join('')}
    `;
  } else {
    // T3: Honey-Lantern Glass Arbor + climbing cream/blush roses + 4 brass honeybee lanterns + chime
    const lanterns = [74, 158, 242, 326];
    art += `
      ${[[46, 28, '#FFB8C8'], [116, 27, '#FFF3D6'], [200, 28, '#FFB8C8'], [284, 27, '#FFF3D6'], [354, 28, '#FFB8C8']]
        .map(
          ([rx, ry, rc]) => `
          <ellipse cx="${rx - 6}" cy="${ry}" rx="4.6" ry="2.4" fill="#62B264" stroke="${INK}" stroke-width="0.95"/>
          <ellipse cx="${rx + 6}" cy="${ry}" rx="4.6" ry="2.4" fill="#7ECE7A" stroke="${INK}" stroke-width="0.95"/>
          <circle cx="${rx}" cy="${ry + 1}" r="4.8" fill="${rc}" stroke="${INK}" stroke-width="1.05"/>
          <circle cx="${rx}" cy="${ry + 1}" r="1.8" fill="#FFE07A"/>`
        )
        .join('')}
      ${drawSeaGlassWindchime(200, 29, winOpen)}
      ${lanterns
        .map(
          (lx) => `
          <g transform="translate(${lx}, 27)">
            ${fxOpenTag('windowOpen', 'fx-breeze-hang', winOpen)}
              <line x1="0" y1="0" x2="0" y2="9" stroke="${INK}" stroke-width="1.2"/>
              ${fxOpenTag('lanternOn', 'fx-lamp-glow', lanternOn)}
                ${drawCelHalo(0, 19, 18, 9.5, 0.24, 0.4)}
              </g>
              <polygon points="-7,12 0,8 7,12" fill="#D9A44E" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
              <polygon points="-6.5,12 6.5,12 5,25 -5,25" fill="#FFE89C" fill-opacity="0.9" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
              <rect x="-5.5" y="25" width="11" height="2.4" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.95"/>
              <circle cx="0" cy="18.5" r="2.2" fill="${CREAM_HI}"/>
            </g>
          </g>`
        )
        .join('')}
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 12, y: 0, w: 376, h: 74, rx: 12, action: 'tap-spot', label: 'Customize Pergola', extra: 'data-spot-id="patio_pergola"' });
    } else if (ctx.showInteractive) {
      hits = [
        fxHitRect({ x: 24, y: 2, w: 212, h: 66, roomId: 'garden', fxKey: 'windowOpen', sound: 'bell', burst: 'petals', label: 'Sway Pergola Windchimes and Blossom Breeze', isOpen: winOpen }),
        fxHitRect({ x: 242, y: 2, w: 136, h: 66, roomId: 'garden', fxKey: 'lanternOn', sound: 'pop', burst: 'sparkles', label: 'Toggle Garden Pergola Lanterns', isOpen: lanternOn }),
      ].join('\n');
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 10. GARDEN: patio_pond (252, 246, 136, 66 -> x:252..388, y:246..312)
// ============================================================================

function drawLilyPad(cx, cy, rx = 8, ry = 4.2, withLotus = false) {
  return `
    <path d="M${f1(cx)} ${f1(cy)} L${f1(cx + rx * 0.85)} ${f1(cy - ry * 0.35)} A${rx} ${ry} 0 1 1 ${f1(cx + rx * 0.6)} ${f1(cy - ry * 0.72)} Z"
          fill="#78C672" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
    ${
      withLotus
        ? `<ellipse cx="${f1(cx - 3.2)}" cy="${f1(cy - 2.5)}" rx="3.4" ry="2" transform="rotate(-18 ${f1(cx - 3.2)} ${f1(cy - 2.5)})" fill="#FFA6C2" stroke="${INK}" stroke-width="0.9"/>
           <ellipse cx="${f1(cx + 3.2)}" cy="${f1(cy - 2.5)}" rx="3.4" ry="2" transform="rotate(18 ${f1(cx + 3.2)} ${f1(cy - 2.5)})" fill="#FFA6C2" stroke="${INK}" stroke-width="0.9"/>
           <ellipse cx="${f1(cx)}" cy="${f1(cy - 3.8)}" rx="2.8" ry="3.2" fill="#FFD2E2" stroke="${INK}" stroke-width="0.95"/>
           <circle cx="${f1(cx)}" cy="${f1(cy - 2.2)}" r="1.3" fill="#FFE272"/>`
        : ''
    }
  `;
}

function drawPondRippleAndStream(spoutX, spoutY, dropX, dropY, spoutOn) {
  return `
    ${fxOpenTag('spoutOn', 'fx-spout-flow', spoutOn)}
      <!-- Concentric expanding water ripples (outer static translate, inner animated ring!) -->
      <g transform="translate(${f1(dropX)}, ${f1(dropY)})">
        <g class="hcw-ripple-ring">
          <ellipse cx="0" cy="0" rx="13" ry="6" fill="none" stroke="${CREAM_HI}" stroke-width="1.3"/>
        </g>
      </g>
      <g transform="translate(${f1(dropX)}, ${f1(dropY)})">
        <g class="hcw-ripple-ring-b">
          <ellipse cx="0" cy="0" rx="13" ry="6" fill="none" stroke="#DDF7FF" stroke-width="1.15"/>
        </g>
      </g>
      <!-- Arching sparkling cel water stream -->
      <path d="M${f1(spoutX)} ${f1(spoutY)} Q${f1((spoutX + dropX) * 0.5 - 3)} ${f1(spoutY + 2)} ${f1(dropX)} ${f1(dropY)}"
            fill="none" stroke="#C8F2FF" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M${f1(spoutX)} ${f1(spoutY)} Q${f1((spoutX + dropX) * 0.5 - 3)} ${f1(spoutY + 2)} ${f1(dropX)} ${f1(dropY)}"
            fill="none" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="${f1(dropX - 3)}" cy="${f1(dropY - 2)}" r="1.3" fill="${CREAM_HI}"/>
      <circle cx="${f1(dropX + 3.5)}" cy="${f1(dropY - 1.5)}" r="1.1" fill="${CREAM_HI}"/>
    </g>
  `;
}

function renderGardenPondTier(tier, ctx) {
  const spoutOn = resolveFx(ctx, 'garden', 'spoutOn');
  const lanternOn = resolveFx(ctx, 'garden', 'lanternOn');
  let art = `<ellipse cx="320" cy="284" rx="66" ry="26" fill="${SHADOW}"/>`;

  if (tier === 0) {
    // T0: Coopered Oak Half-Barrel Water Basin + 2 lily pads + river pebbles + copper rim spout
    art += `
      ${[[266, 294, 6, 3.5], [276, 300, 5, 3], [364, 298, 6.5, 3.6], [374, 291, 5, 3]]
        .map(([px, py, rx, ry]) => `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="#C8C0B4" stroke="${INK}" stroke-width="1"/>`)
        .join('')}
      <!-- Half-barrel oak wall -->
      <path d="M270 272 L270 292 C270 305 370 305 370 292 L370 272 Z" fill="#C98A52" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      ${grainLines([[286, 276, 286, 300], [304, 278, 304, 302], [320, 279, 320, 303], [336, 278, 336, 302], [354, 276, 354, 300]])}
      <!-- Twin iron barrel hoops -->
      <path d="M270 281 C270 293 370 293 370 281" fill="none" stroke="#544844" stroke-width="2.6"/>
      <path d="M270 290 C270 302 370 302 370 290" fill="none" stroke="#544844" stroke-width="2.6"/>
      <!-- Top rim + cel cerulean water -->
      <ellipse cx="320" cy="272" rx="50" ry="18" fill="#DDA26A" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <ellipse cx="320" cy="273" rx="44" ry="14.5" fill="#6EC6E6" stroke="${INK}" stroke-width="${SW_IN}"/>
      <ellipse cx="316" cy="270" rx="28" ry="7.5" fill="#92DCF4" opacity="0.65"/>
      ${drawLilyPad(298, 273, 8.5, 4.2, false)}
      ${drawLilyPad(324, 278, 7.2, 3.6, false)}
      <!-- Small copper rim spout on right -->
      <rect x="357" y="261" width="14" height="5" rx="2" transform="rotate(-14 364 263.5)" fill="#E48854" stroke="${INK}" stroke-width="1.1"/>
      ${drawPondRippleAndStream(357, 265, 344, 273, spoutOn)}
    `;
  } else {
    // T1..T3: In-ground mossy river-stone pond basin
    const stones = [
      [262, 278, 9, 5.5, '#C8C2B6'], [272, 264, 11, 6, '#D8D2C6'], [292, 256, 13, 6, '#C4BEB2'],
      [318, 254, 14, 5.8, '#D8D2C6'], [344, 256, 12, 6, '#C8C2B6'], [366, 264, 11, 6, '#D4CEC2'],
      [378, 278, 9, 6, '#C2BCB0'], [370, 294, 11, 6, '#D8D2C6'], [348, 303, 13, 5.8, '#C8C2B6'],
      [320, 306, 15, 5.8, '#D6D0C4'], [292, 303, 13, 5.8, '#C4BEB2'], [270, 293, 11, 6, '#D6D0C4'],
    ];

    art += `
      <!-- Cel pond water surface -->
      <ellipse cx="320" cy="280" rx="58" ry="23" fill="#5CB8DA" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <ellipse cx="318" cy="278" rx="46" ry="16" fill="#82D4F0" opacity="0.72"/>
      <!-- Ring of rounded river cobbles & cushion moss -->
      ${stones
        .map(([sx, sy, rx, ry, col]) => `<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${INK}" stroke-width="${SW_IN}"/>`)
        .join('')}
      ${[[278, 260], [356, 259], [280, 299], [360, 299]]
        .map(([mx, my]) => `<ellipse cx="${mx}" cy="${my}" rx="5.5" ry="2.8" fill="#7CC46E" stroke="${INK}" stroke-width="0.95"/>`)
        .join('')}
      ${drawLilyPad(288, 278, 9, 4.5, true)}
      ${drawLilyPad(332, 288, 8, 4, tier >= 3)}
    `;

    if (tier === 1 || tier === 3) {
      // 2 graceful swimming calico koi
      art += `
        <g transform="translate(308, 284)">
          <g class="hcw-koi-bob">
            <path d="M-8 0 C-4 -3.6 4 -3.4 8 0 C4 3.4 -4 3.6 -8 0 Z" fill="#FFF9F0" stroke="${INK}" stroke-width="0.95"/>
            <circle cx="-1" cy="-0.5" r="2.1" fill="#F06848"/>
            <circle cx="3" cy="0.6" r="1.4" fill="#F06848"/>
            <polygon points="-8,0 -12,-3 -11,0 -12,3" fill="#FFB088" stroke="${INK}" stroke-width="0.8"/>
          </g>
        </g>
        <g transform="translate(324, 273)">
          <g class="hcw-koi-bob">
            <path d="M7 0 C3 -3 -3 -3 -7 0 C-3 3 3 3 7 0 Z" fill="#FF9458" stroke="${INK}" stroke-width="0.95"/>
            <circle cx="-1" cy="0" r="1.8" fill="#FFF9F0"/>
            <polygon points="7,0 10.5,-2.5 9.8,0 10.5,2.5" fill="#FFF9F0" stroke="${INK}" stroke-width="0.8"/>
          </g>
        </g>
      `;
    }

    if (tier === 1) {
      // Trickling stone cleft spring on right bank
      art += drawPondRippleAndStream(362, 267, 346, 277, spoutOn);
    } else if (tier === 2) {
      // T2: Green bamboo shishi-odoshi tipping water spout + 2 bobbing yellow ducklings!
      art += `
        <!-- 2 plump yellow ducklings -->
        <g transform="translate(304, 281)">
          <g class="hcw-koi-bob">
            <ellipse cx="0" cy="1.5" rx="5.4" ry="3.6" fill="#FFE066" stroke="${INK}" stroke-width="1"/>
            <circle cx="-3.2" cy="-2" r="3.2" fill="#FFE87C" stroke="${INK}" stroke-width="1"/>
            <ellipse cx="-6.4" cy="-1.6" rx="1.8" ry="1" fill="#FF9A44" stroke="${INK}" stroke-width="0.85"/>
            <circle cx="-3.8" cy="-2.5" r="0.7" fill="${INK}"/>
          </g>
        </g>
        <g transform="translate(321, 274)">
          <g class="hcw-koi-bob">
            <ellipse cx="0" cy="1.5" rx="4.6" ry="3.1" fill="#FFE066" stroke="${INK}" stroke-width="1"/>
            <circle cx="-2.8" cy="-1.6" r="2.8" fill="#FFE87C" stroke="${INK}" stroke-width="1"/>
            <ellipse cx="-5.5" cy="-1.3" rx="1.6" ry="0.9" fill="#FF9A44" stroke="${INK}" stroke-width="0.85"/>
            <circle cx="-3.3" cy="-2" r="0.65" fill="${INK}"/>
          </g>
        </g>
        <!-- Bamboo shishi-odoshi spout -->
        <line x1="370" y1="248" x2="370" y2="270" stroke="#78B45E" stroke-width="3.6" stroke-linecap="round"/>
        <line x1="370" y1="248" x2="370" y2="270" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
        <g transform="translate(368, 258) rotate(-18)">
          <rect x="-15" y="-2.6" width="26" height="5.2" rx="2.2" fill="#92CE72" stroke="${INK}" stroke-width="${SW_IN}"/>
          <line x1="-4" y1="-2.6" x2="-4" y2="2.6" stroke="${INK}" stroke-width="1"/>
        </g>
        ${drawPondRippleAndStream(354, 263, 340, 277, spoutOn)}
      `;
    } else if (tier === 3) {
      // T3: Arched vermilion-cedar miniature footbridge edge + glowing Yukimi stone lantern + bamboo spout
      art += `
        <!-- Arched red-cedar garden footbridge edge on left bank -->
        <path d="M254 274 Q282 252 312 268 L312 275 Q282 260 254 281 Z" fill="#D96254" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <path d="M256 263 Q283 242 310 258" fill="none" stroke="#E87464" stroke-width="3" stroke-linecap="round"/>
        <path d="M256 263 Q283 242 310 258" fill="none" stroke="${INK}" stroke-width="${SW_IN}" stroke-linecap="round"/>
        ${[258, 283, 308]
          .map((px, i) => {
            const py = i === 1 ? 248 : 258;
            return `<rect x="${px - 2}" y="${py}" width="4" height="16" rx="1" fill="#C95044" stroke="${INK}" stroke-width="1"/><circle cx="${px}" cy="${py - 1.5}" r="2.2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>`;
          })
          .join('')}
        <!-- Carved Yukimi-doro snow-viewing stone lantern on right rock -->
        <g pointer-events="none">
          ${fxOpenTag('lanternOn', 'fx-lamp-glow', lanternOn)}
            ${drawCelHalo(368, 254, 18, 9, 0.26, 0.42)}
            <ellipse cx="348" cy="282" rx="12" ry="4.5" fill="#FFE68C" fill-opacity="0.34"/>
          </g>
          <path d="M361 268 L363 261 L373 261 L375 268" fill="#CFC9BE" stroke="${INK}" stroke-width="${SW_IN}"/>
          <rect x="362" y="250" width="12" height="11" rx="1.5" fill="#E4DFD5" stroke="${INK}" stroke-width="${SW_IN}"/>
          <rect x="364.5" y="252.5" width="7" height="6" rx="1" fill="${lanternOn ? '#FFE684' : '#FFF9EE'}" stroke="${INK}" stroke-width="0.9"/>
          <path d="M355 250 Q368 240 381 250 Z" fill="#D8D2C6" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
          <circle cx="368" cy="242.5" r="2.2" fill="#E4DFD5" stroke="${INK}" stroke-width="1"/>
        </g>
        <!-- Hidden bamboo spout under lantern rock -->
        <rect x="351" y="264" width="12" height="4" rx="1.8" transform="rotate(-12 357 266)" fill="#8AC86C" stroke="${INK}" stroke-width="1"/>
        ${drawPondRippleAndStream(351, 267, 338, 278, spoutOn)}
      `;
    }
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 250, y: 242, w: 140, h: 70, rx: 22, action: 'tap-spot', label: 'Customize Koi Pond', extra: 'data-spot-id="patio_pond"' });
    } else if (ctx.showInteractive) {
      hits = [
        actHitRect({ x: 252, y: 250, w: 92, h: 62, rx: 20, action: 'furniture-game', label: 'Koi Pond: Play Lantern Pond Fishing', extra: 'data-game-id="lanternFish" data-game="lanternFish" data-prop-id="garden_pond"' }),
        fxHitRect({ x: 346, y: 240, w: 42, h: 48, roomId: 'garden', fxKey: 'spoutOn', sound: 'pop', burst: 'sparkles', label: 'Toggle Pond Bamboo Water Spout', isOpen: spoutOn }),
      ].join('\n');
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 11. LOFT: loft_skylight (126, 48, 148, 202 -> x:126..274, y:48..250)
// Cutout: { type:'rect', x:126, y:48, w:148, h:124 } -> x:126..274, y:48..172
// ============================================================================

function renderLoftSkylightTier(tier, ctx) {
  const winOpen = resolveFx(ctx, 'loft', 'windowOpen');
  const curOpen = resolveFx(ctx, 'loft', 'curtainsOpen');
  const lampOn = resolveFx(ctx, 'loft', 'lampOn');

  const frameCol = tier === 0 ? '#DDA46A' : tier === 1 ? '#E8BA84' : tier === 2 ? '#8B5A3C' : '#6A4D6E';
  const frameSh  = tier === 0 ? '#BC834B' : tier === 1 ? '#C89862' : tier === 2 ? '#6B422A' : '#4E3652';

  // Outer skylight curb casing around 126..274, 48..172 (keeps glass transparent!)
  const outerCasing = `
    <path d="M121 44 L279 44 L279 176 L121 176 Z
             M129 52 L129 168 L271 168 L271 52 Z"
          fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
  `;

  // Tier 3 stained-glass astral corner spandrels (leaves center stargazing vista wide open!)
  const astralSpandrels =
    tier === 3
      ? `
        <path d="M129 52 L176 52 C154 56 135 74 129 98 Z" fill="#8E7AD6" fill-opacity="0.62" stroke="${INK}" stroke-width="${SW_IN}"/>
        <path d="M129 52 L154 52 C142 58 134 68 129 80 Z" fill="#F49CB8" fill-opacity="0.62" stroke="${INK}" stroke-width="1"/>
        <path d="M271 52 L224 52 C246 56 265 74 271 98 Z" fill="#8E7AD6" fill-opacity="0.62" stroke="${INK}" stroke-width="${SW_IN}"/>
        <path d="M271 52 L246 52 C258 58 266 68 271 80 Z" fill="#FFE07D" fill-opacity="0.62" stroke="${INK}" stroke-width="1"/>
      `
      : '';

  // Tilting 6-pane skylight sash + open prop-stay bar
  const tiltingSash = `
    ${fxOpenTag('windowOpen', 'fx-secret', winOpen)}
      <line x1="200" y1="168" x2="200" y2="144" stroke="#D9A44E" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="200" cy="167" r="2.2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
    </g>
    ${fxOpenTag('windowOpen', 'fx-tilt-up', winOpen)}
      <path d="M129 52 L271 52 L271 168 L129 168 Z M135 58 L135 162 L265 162 L265 58 Z"
            fill="${frameCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="178" y1="58" x2="178" y2="162" stroke="${frameCol}" stroke-width="3.2"/>
      <line x1="178" y1="58" x2="178" y2="162" stroke="${INK}" stroke-width="1.05"/>
      <line x1="222" y1="58" x2="222" y2="162" stroke="${frameCol}" stroke-width="3.2"/>
      <line x1="222" y1="58" x2="222" y2="162" stroke="${INK}" stroke-width="1.05"/>
      <line x1="135" y1="110" x2="265" y2="110" stroke="${frameCol}" stroke-width="3.2"/>
      <line x1="135" y1="110" x2="265" y2="110" stroke="${INK}" stroke-width="1.05"/>
      <rect x="193" y="162" width="14" height="3.5" rx="1.5" fill="#D9A44E" stroke="${INK}" stroke-width="0.95"/>
      ${drawGlassGlint(142, 66, 16)}
      ${drawGlassGlint(232, 118, 15)}
    </g>
  `;

  // Star-printed skylight roll blind (curtainsOpen: true -> rolled up to top 18%!)
  const blindFill = tier >= 2 ? '#3F4878' : '#E8DFCF';
  const starCol = tier >= 2 ? '#FFE694' : '#D9A44E';
  const blindH = ctx.isThumb ? (tier === 0 ? 0 : 16) : 113;
  const starBlind =
    blindH <= 0
      ? ''
      : `
    ${fxOpenTag('curtainsOpen', 'fx-shade-roll', curOpen)}
      <rect x="131" y="53" width="138" height="${blindH}" rx="2" fill="${blindFill}" fill-opacity="0.94" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${
        ctx.isThumb
          ? `<circle cx="168" cy="60" r="1.8" fill="${starCol}"/><circle cx="200" cy="60" r="2.1" fill="${starCol}"/><circle cx="232" cy="60" r="1.8" fill="${starCol}"/>`
          : `<circle cx="164" cy="86" r="2.2" fill="${starCol}"/>
             <circle cx="200" cy="106" r="2.6" fill="${starCol}"/>
             <circle cx="236" cy="84" r="2.2" fill="${starCol}"/>
             <circle cx="182" cy="134" r="1.9" fill="${starCol}"/>
             <circle cx="222" cy="138" r="2.1" fill="${starCol}"/>`
      }
      <rect x="133" y="${53 + blindH - 4.5}" width="134" height="3.2" rx="1.5" fill="#D9A44E"/>
    </g>
  `;

  // Tier-specific hanging prisms, brass telescope, moon garland, and skylight sill seat (y:172..250)
  let tierProps = '';
  if (tier === 1) {
    // 3 hanging crystal suncatcher prisms & air-plant terrariums
    tierProps += [158, 200, 242]
      .map(
        (px, idx) => `
        <line x1="${px}" y1="53" x2="${px}" y2="${74 + (idx % 2) * 8}" stroke="#D9A44E" stroke-width="1.15"/>
        <polygon points="${px},${74 + (idx % 2) * 8} ${px + 6},${83 + (idx % 2) * 8} ${px},${92 + (idx % 2) * 8} ${px - 6},${83 + (idx % 2) * 8}"
                 fill="${idx === 1 ? '#BCEEFF' : '#FFD6EA'}" fill-opacity="0.82" stroke="${INK}" stroke-width="1"/>
        <circle cx="${px}" cy="${83 + (idx % 2) * 8}" r="2" fill="${CREAM_HI}"/>`
      )
      .join('');
  } else if (tier >= 2) {
    // Gleaming articulated brass stargazer telescope on mahogany tripod at right (x:236..268, y:126..188)
    tierProps += `
      <g pointer-events="none">
        <line x1="250" y1="152" x2="239" y2="184" stroke="#7A4B32" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="250" y1="152" x2="251" y2="186" stroke="#7A4B32" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="250" y1="152" x2="262" y2="184" stroke="#7A4B32" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="250" cy="151" r="3.2" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
        <g transform="translate(248, 146) rotate(-32)">
          <rect x="-18" y="-4" width="32" height="8" rx="2" fill="#F0C25E" stroke="${INK}" stroke-width="${SW_IN}"/>
          <rect x="12" y="-5" width="6" height="10" rx="1.5" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
          <rect x="-24" y="-2.5" width="7" height="5" rx="1.2" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
        </g>
        <!-- Unrolled parchment constellation scroll on left sill -->
        <rect x="132" y="168" width="28" height="9" rx="2" fill="#FFF5DC" stroke="${INK}" stroke-width="1"/>
        <polyline points="137,173 143,170 149,174 155,171" fill="none" stroke="#6B78B4" stroke-width="1"/>
      </g>
    `;
  }
  if (tier === 3) {
    // Glowing moon & star fairy garland draped across top arch
    const garlandPts = [[138, 66], [162, 74], [186, 78], [214, 78], [238, 74], [262, 66]];
    tierProps += `
      <path d="M130 60 Q200 88 270 60" fill="none" stroke="#D9A44E" stroke-width="1.2"/>
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${garlandPts.map(([gx, gy]) => drawCelHalo(gx, gy + 4, 11, 5.5, 0.22, 0.38)).join('')}
      </g>
      ${garlandPts
        .map(([gx, gy], idx) =>
          idx % 2 === 0
            ? `<circle cx="${gx}" cy="${gy + 4}" r="2.8" fill="#FFF19E" stroke="${INK}" stroke-width="0.9"/>`
            : `<path d="M${gx} ${gy + 1} L${gx + 1.2} ${gy + 3.5} L${gx + 3.8} ${gy + 4.2} L${gx + 1.2} ${gy + 5} L${gx} ${gy + 7.5} L${gx - 1.2} ${gy + 5} L${gx - 3.8} ${gy + 4.2} L${gx - 1.2} ${gy + 3.5} Z" fill="#FFE27A" stroke="${INK}" stroke-width="0.85"/>`
        )
        .join('')}
    `;
  }

  // Skylight sill ledge & stargazing bench (y:172..250, seat deck at y~218 matching seat_loft_window slots y=246!)
  const benchBaseCol = tier === 0 ? '#DDA46A' : tier === 1 ? '#EAD8BE' : tier === 2 ? '#8B5A3C' : '#584468';
  const benchBaseSh  = tier === 0 ? '#BC834B' : tier === 1 ? '#D0BA9A' : tier === 2 ? '#6B422A' : '#40304E';
  const benchMarkup = `
    <ellipse cx="200" cy="250" rx="80" ry="5" fill="${SHADOW}"/>
    ${celDeck25D(118, 172, 164, 6, 4.5, frameCol, frameCol, frameSh)}
    <!-- Paneled backrest wainscot under sill (y:182.5..220) + seat base (y:220..250) -->
    ${celRect(124, 182.5, 152, 67.5, benchBaseCol, benchBaseSh, 2.5, SW_OUT)}
    ${celRect(132, 187, 64, 26, tier === 3 ? '#6E5682' : '#F5EAD8', tier === 3 ? '#523E63' : '#DCD0BA', 2, SW_IN)}
    ${celRect(204, 187, 64, 26, tier === 3 ? '#6E5682' : '#F5EAD8', tier === 3 ? '#523E63' : '#DCD0BA', 2, SW_IN)}
    ${celRect(132, 229, 64, 16, tier === 3 ? '#6E5682' : '#F5EAD8', tier === 3 ? '#523E63' : '#DCD0BA', 2, SW_IN)}
    ${celRect(204, 229, 64, 16, tier === 3 ? '#6E5682' : '#F5EAD8', tier === 3 ? '#523E63' : '#DCD0BA', 2, SW_IN)}
    ${
      tier === 0
        ? celDeck25D(120, 217, 160, 7, 5, '#EAB67E', '#DDA46A', '#BC834B')
        : `<rect x="120" y="213" width="160" height="14" rx="6" fill="${tier === 3 ? '#9A82C8' : tier === 2 ? '#6B78A8' : '#FFF8EC'}" stroke="${INK}" stroke-width="${SW_OUT}"/>
           <ellipse cx="142" cy="208" rx="13" ry="6.5" fill="${tier === 3 ? '#FFE48E' : '#FAD0DC'}" stroke="${INK}" stroke-width="${SW_IN}"/>
           <ellipse cx="258" cy="208" rx="13" ry="6.5" fill="${tier === 3 ? '#F6B8D0' : '#CBE4FA'}" stroke="${INK}" stroke-width="${SW_IN}"/>`
    }
  `;

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 118, y: 44, w: 164, h: 206, rx: 10, action: 'tap-spot', label: 'Customize Skylight', extra: 'data-spot-id="loft_skylight"' });
    } else if (ctx.showInteractive) {
      hits = [
        fxHitRect({ x: 124, y: 46, w: 152, h: 24, roomId: 'loft', fxKey: 'curtainsOpen', sound: 'paper', label: 'Roll Skylight Star Blind Up or Down', isOpen: curOpen }),
        fxHitRect({ x: 126, y: 72, w: 112, h: 96, roomId: 'loft', fxKey: 'windowOpen', sound: 'woodClick', burst: 'sparkles', label: 'Tilt Attic Skylight Open or Closed', isOpen: winOpen }),
        actHitRect({ x: 240, y: 72, w: 36, h: 96, rx: 7, action: 'room-prop', label: 'Wish on a Shooting Star', extra: 'data-prop-id="loft_skylight"' }),
        actHitRect({ x: 120, y: 176, w: 160, h: 74, rx: 10, action: 'sit-seat', label: 'Sit Together on Skylight Bench', extra: 'data-seat-id="seat_loft_window"' }),
      ].join('\n');
    }
  }

  return `
    <g pointer-events="none">
      ${outerCasing}
      ${astralSpandrels}
      ${tiltingSash}
      ${starBlind}
      ${benchMarkup}
      ${tierProps}
    </g>
    ${hits}
  `;
}

// ============================================================================
// 12. LOFT: loft_shelf (12, 104, 100, 146 -> x:12..112, y:104..250)
// Aligned to 12 LOFT_SHELF_CUBBY_SLOTS (planks at y=136, y=170, y=204)
// ============================================================================

function renderLoftShelfTier(tier, ctx) {
  const drawerOpen = resolveFx(ctx, 'loft', 'drawerOpen');
  const lampOn = resolveFx(ctx, 'loft', 'lampOn');

  const woodCol = tier === 0 ? '#E0AE78' : tier === 1 ? '#D89C62' : tier === 2 ? '#7A4E36' : '#FAF1E2';
  const woodSh  = tier === 0 ? '#C28E58' : tier === 1 ? '#B87C44' : tier === 2 ? '#5C3926' : '#DFD2BC';
  const backA   = tier === 0 ? '#F3DEC2' : tier === 1 ? '#FFE6EA' : tier === 2 ? '#5E3D2B' : '#3C4270';
  const backB   = tier === 0 ? '#EBD2B0' : tier === 1 ? '#E2F2DC' : tier === 2 ? '#684532' : '#485084';

  // Stepped gable bookcase carcass (row 1: x:38..110, y:104..136; rows 2-3: x:14..110, y:136..204; cabinet: y:204..250)
  const cubbyRows = [
    // Top row (3 cubbies, x:38..110, y:104..136)
    [38, 104, 24, 32, backA], [62, 104, 24, 32, backB], [86, 104, 24, 32, backA],
    // Mid row (4 cubbies, x:14..110, y:136..170)
    [14, 136, 24, 34, backB], [38, 136, 24, 34, backA], [62, 136, 24, 34, backB], [86, 136, 24, 34, backA],
    // Third row (4 cubbies, x:14..110, y:170..204)
    [14, 170, 24, 34, backA], [38, 170, 24, 34, backB], [62, 170, 24, 34, backA], [86, 170, 24, 34, backB],
  ];

  let art = `
    <ellipse cx="62" cy="250" rx="52" ry="5" fill="${SHADOW}"/>
    <!-- Cubby backing cells -->
    ${cubbyRows
      .map(
        ([cx, cy, cw, ch, bg], idx) => `
        <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="${bg}" stroke="${INK}" stroke-width="${SW_IN}"/>
        ${tier === 0 ? `<line x1="${cx + 2}" y1="${cy + 11}" x2="${cx + cw - 2}" y2="${cy + 11}" stroke="${GRAIN}" stroke-width="0.85" stroke-opacity="0.4"/><line x1="${cx + 2}" y1="${cy + 22}" x2="${cx + cw - 2}" y2="${cy + 22}" stroke="${GRAIN}" stroke-width="0.85" stroke-opacity="0.4"/>` : ''}
        ${tier === 3 ? `<circle cx="${cx + 7}" cy="${cy + 8}" r="0.9" fill="#FFE694"/><circle cx="${cx + 18}" cy="${cy + 12}" r="0.8" fill="#FFE694"/>` : ''}
        ${idx % 3 === 1 ? `<rect x="${cx + 4}" y="${cy + ch - 13}" width="3.2" height="11" rx="0.7" fill="#F28A9A" stroke="${INK}" stroke-width="0.8"/><rect x="${cx + 7.5}" y="${cy + ch - 12}" width="3.2" height="10" rx="0.7" fill="#88C8E8" stroke="${INK}" stroke-width="0.8"/>` : ''}`
      )
      .join('')}
    <!-- Warm brass puck lights in cubbies for T2 & T3 -->
    ${
      tier >= 2
        ? `${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
             ${cubbyRows.map(([cx, cy, cw]) => `<polygon points="${cx + cw / 2 - 4},${cy + 2} ${cx + cw / 2 + 4},${cy + 2} ${cx + cw - 2},${cy + 24} ${cx + 2},${cy + 24}" fill="#FFE898" fill-opacity="0.22"/>`).join('')}
           </g>
           ${cubbyRows.map(([cx, cy, cw]) => `<ellipse cx="${cx + cw / 2}" cy="${cy + 2.5}" rx="3.5" ry="1.4" fill="#F2C864" stroke="${INK}" stroke-width="0.8"/>`).join('')}`
        : ''
    }
    <!-- Crisp structural shelf planks & dividers -->
    ${celRect(36, 102, 76, 4, woodCol, woodSh, 1.5, SW_OUT)}
    ${celRect(12, 134, 100, 4, woodCol, woodSh, 1.5, SW_OUT)}
    ${celRect(12, 168, 100, 4, woodCol, woodSh, 1.5, SW_OUT)}
    ${celRect(12, 202, 100, 4.5, woodCol, woodSh, 1.5, SW_OUT)}
    <!-- Outer frame stiles -->
    <rect x="36" y="104" width="3.5" height="32" fill="${woodCol}" stroke="${INK}" stroke-width="${SW_IN}"/>
    <rect x="12" y="136" width="3.5" height="114" fill="${woodCol}" stroke="${INK}" stroke-width="${SW_OUT}"/>
    <rect x="108.5" y="104" width="3.5" height="146" fill="${woodCol}" stroke="${INK}" stroke-width="${SW_OUT}"/>
  `;

  if (tier === 3) {
    // T3: Carved golden star finials on stepped gables
    art += `
      <path d="M38 95 L39.5 98.5 L43 100 L39.5 101.5 L38 105 L36.5 101.5 L33 100 L36.5 98.5 Z" fill="#F2C456" stroke="${INK}" stroke-width="0.95"/>
      <path d="M14 127 L15.5 130.5 L19 132 L15.5 133.5 L14 137 L12.5 133.5 L9 132 L12.5 130.5 Z" fill="#F2C456" stroke="${INK}" stroke-width="0.95"/>
    `;
  }

  // Lower keepsake cabinet (y:206.5..249) + secret glowing firefly jar, star charts & blanket!
  art += `
    <rect x="16" y="207" width="92" height="41" rx="2" fill="#3D2B24" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${fxOpenTag('drawerOpen', 'fx-secret', drawerOpen)}
      <line x1="17" y1="229" x2="107" y2="229" stroke="#8C684C" stroke-width="1.8"/>
      <!-- Glowing golden firefly jar -->
      <circle cx="34" cy="220" r="9" fill="#FFE684" fill-opacity="0.32"/>
      <rect x="29" y="213" width="10" height="15" rx="2.5" fill="#FFF7C8" fill-opacity="0.88" stroke="${INK}" stroke-width="1"/>
      <rect x="30" y="211" width="8" height="2.6" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="32.5" cy="218" r="1.4" fill="#FFFDF7"/>
      <circle cx="36" cy="222" r="1.3" fill="#FFE066"/>
      <circle cx="33" cy="224.5" r="1.1" fill="#FFFDF7"/>
      <!-- Rolled parchment star charts -->
      <rect x="46" y="221" width="22" height="5" rx="2.2" fill="#FFF4DC" stroke="${INK}" stroke-width="0.95"/>
      <line x1="56" y1="221" x2="56" y2="226" stroke="#E86E82" stroke-width="1.4"/>
      <rect x="48" y="216" width="20" height="4.8" rx="2.2" fill="#F6E6C6" stroke="${INK}" stroke-width="0.95"/>
      <!-- Folded pastel lavender plush blanket on bottom shelf -->
      <rect x="26" y="233" width="52" height="12" rx="3.5" fill="#C9B6F2" stroke="${INK}" stroke-width="1"/>
      <line x1="29" y1="239" x2="75" y2="239" stroke="#EFE8FF" stroke-width="1.4" stroke-dasharray="3 2"/>
      <circle cx="90" cy="239" r="5.5" fill="#FFE282" stroke="${INK}" stroke-width="0.95"/>
    </g>
    <!-- Hinged left & right cabinet doors -->
    ${fxOpenTag('drawerOpen', 'fx-hinge-left', drawerOpen)}
      ${celRect(16, 207, 45.5, 41, woodCol, woodSh, 2, SW_OUT)}
      <rect x="21" y="212" width="35.5" height="31" rx="1.5" fill="none" stroke="${tier === 3 ? '#D9A44E' : GRAIN}" stroke-width="1" stroke-opacity="${tier === 3 ? '0.85' : '0.45'}"/>
      <circle cx="56.5" cy="227" r="2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
    </g>
    ${fxOpenTag('drawerOpen', 'fx-hinge-right', drawerOpen)}
      ${celRect(62.5, 207, 45.5, 41, woodCol, woodSh, 2, SW_OUT)}
      <rect x="67.5" y="212" width="35.5" height="31" rx="1.5" fill="none" stroke="${tier === 3 ? '#D9A44E' : GRAIN}" stroke-width="1" stroke-opacity="${tier === 3 ? '0.85' : '0.45'}"/>
      <circle cx="67.5" cy="227" r="2" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
    </g>
  `;

  if (tier === 3) {
    // T3: Miniature sliding brass library rail & ladder on right side
    art += `
      <line x1="36" y1="106" x2="110" y2="106" stroke="#D9A44E" stroke-width="2" stroke-linecap="round"/>
      <line x1="90" y1="106" x2="84" y2="249" stroke="#E5B454" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="103" y1="106" x2="97" y2="249" stroke="#E5B454" stroke-width="2.4" stroke-linecap="round"/>
      ${[126, 146, 166, 186, 206, 226, 242]
        .map((ry, i) => `<line x1="${f1(89.2 - i * 0.7)}" y1="${ry}" x2="${f1(102.2 - i * 0.7)}" y2="${ry}" stroke="#D9A44E" stroke-width="1.6"/>`)
        .join('')}
    `;
  }

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 10, y: 100, w: 104, h: 150, rx: 8, action: 'tap-spot', label: 'Customize Plushie Shelf', extra: 'data-spot-id="loft_shelf"' });
    } else if (ctx.showInteractive) {
      hits = [
        actHitRect({ x: 12, y: 102, w: 100, h: 102, rx: 8, action: 'furniture-game', label: 'Plushie Cubbies: Play Plushie Claw', extra: 'data-game-id="plushieClaw" data-game="plushieClaw" data-prop-id="loft_claw"' }),
        fxHitRect({ x: 14, y: 206, w: 96, h: 44, roomId: 'loft', fxKey: 'drawerOpen', sound: 'woodClick', burst: 'sparkles', label: 'Open Loft Keepsake Under-Cabinet', isOpen: drawerOpen }),
      ].join('\n');
    }
  }

  return `<g pointer-events="none">${art}</g>${hits}`;
}

// ============================================================================
// 13. BATH: bath_vanity (24, 114, 138, 136 -> x:24..162, y:114..250)
// Secret under-cabinet reveals fluffy towels, bath bombs & 3 tiny rubber duckies!
// ============================================================================

function drawTinyRubberDucky(cx, baseY, sc = 1) {
  return `
    <g transform="translate(${f1(cx)}, ${f1(baseY)}) scale(${sc})">
      <ellipse cx="0" cy="-2.8" rx="4.4" ry="3.1" fill="#FFE05C" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="-2.4" cy="-6" r="2.7" fill="#FFE97D" stroke="${INK}" stroke-width="0.95"/>
      <ellipse cx="-5.1" cy="-5.7" rx="1.5" ry="0.85" fill="#FF943D" stroke="${INK}" stroke-width="0.8"/>
      <circle cx="-3" cy="-6.4" r="0.65" fill="${INK}"/>
    </g>
  `;
}

function renderBathVanityTier(tier, ctx) {
  const cabinetOpen = resolveFx(ctx, 'bath', 'cabinetOpen');
  const lampOn = resolveFx(ctx, 'bath', 'lampOn');

  let mirrorsAndSconces = '';
  if (tier === 0) {
    // T0: Wide horizontal honey-oak framed mirror
    mirrorsAndSconces = `
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${drawCelHalo(93, 120, 26, 12, 0.16, 0.28)}
      </g>
      ${celRect(34, 122, 118, 64, '#DDA46A', '#BC834B', 4, SW_OUT)}
      <rect x="40" y="128" width="106" height="52" rx="2" fill="#E4F4FA" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${drawGlassGlint(48, 136, 22)}
      ${drawGlassGlint(116, 146, 18)}
    `;
  } else if (tier === 1) {
    // T1: Twin pill-arched brushed brass mirrors + center sconce
    mirrorsAndSconces = `
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${drawCelHalo(93, 142, 20, 10, 0.22, 0.36)}
      </g>
      ${[36, 102]
        .map(
          (mx) => `
          <rect x="${mx}" y="118" width="48" height="68" rx="24" fill="#E6B658" stroke="${INK}" stroke-width="${SW_OUT}"/>
          <rect x="${mx + 4}" y="122" width="40" height="60" rx="20" fill="#E8F6FC" stroke="${INK}" stroke-width="${SW_IN}"/>
          ${drawGlassGlint(mx + 12, 136, 16)}`
        )
        .join('')}
      ${drawFairyBulb(93, 143, 3)}
    `;
  } else if (tier === 2) {
    // T2: Twin arched walnut-brass mirrors + 3 warm milk-glass globe sconces
    const sconceXs = [30, 93, 156];
    mirrorsAndSconces = `
      ${[40, 102]
        .map(
          (mx) => `
          <path d="M${mx} 186 L${mx} 140 C${mx} 118 ${mx + 44} 118 ${mx + 44} 140 L${mx + 44} 186 Z" fill="#8C5C3E" stroke="${INK}" stroke-width="${SW_OUT}"/>
          <path d="M${mx + 4} 182 L${mx + 4} 141 C${mx + 4} 123 ${mx + 40} 123 ${mx + 40} 141 L${mx + 40} 182 Z" fill="#EAF7FC" stroke="#D9A44E" stroke-width="1.3"/>
          ${drawGlassGlint(mx + 11, 138, 16)}`
        )
        .join('')}
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        ${sconceXs.map((sx) => drawCelHalo(sx, 138, 15, 7.5, 0.24, 0.4)).join('')}
      </g>
      ${sconceXs
        .map(
          (sx) => `
          <rect x="${sx - 2}" y="141" width="4" height="6" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="${sx}" cy="138" r="4.6" fill="#FFF9EA" stroke="${INK}" stroke-width="1.05"/>`
        )
        .join('')}
    `;
  } else {
    // T3: Twin circular backlit spa halo mirrors + blooming white phalaenopsis orchid
    mirrorsAndSconces = `
      ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
        <circle cx="60" cy="152" r="33" fill="#FFE694" fill-opacity="0.32"/>
        <circle cx="60" cy="152" r="29" fill="#FFF7D2" fill-opacity="0.55"/>
        <circle cx="126" cy="152" r="33" fill="#FFE694" fill-opacity="0.32"/>
        <circle cx="126" cy="152" r="29" fill="#FFF7D2" fill-opacity="0.55"/>
        <ellipse cx="93" cy="247" rx="62" ry="6" fill="#FFE694" fill-opacity="0.32"/>
      </g>
      ${[60, 126]
        .map(
          (cx) => `
          <circle cx="${cx}" cy="152" r="26" fill="#ECF8FD" stroke="#E5B85C" stroke-width="2.4"/>
          <circle cx="${cx}" cy="152" r="26" fill="none" stroke="${INK}" stroke-width="${SW_OUT}"/>
          ${drawGlassGlint(cx - 12, 140, 17)}`
        )
        .join('')}
      <!-- Porcelain vase + arching white orchid stem between mirrors -->
      <path d="M90 198 L96 198 L97 188 L89 188 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.05"/>
      <path d="M93 188 C92 174 97 164 102 158" fill="none" stroke="#5EA862" stroke-width="1.5" stroke-linecap="round"/>
      ${[[95, 173], [98, 165], [102, 158]]
        .map(([ox, oy]) => `<circle cx="${ox}" cy="${oy}" r="3.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.9"/><circle cx="${ox}" cy="${oy}" r="1.3" fill="#F294B2"/>`)
        .join('')}
    `;
  }

  // Countertop slab + twin basins + toiletries (y:190..208)
  const cabCol = tier === 0 ? '#DDA46A' : tier === 1 ? '#EFE3CE' : tier === 2 ? '#9C6B49' : '#E8BA82';
  const cabSh  = tier === 0 ? '#BC834B' : tier === 1 ? '#D5C4A8' : tier === 2 ? '#7C5134' : '#C89860';
  const topCol = tier >= 2 ? '#FFFDF8' : '#FAF3E8';

  const counterAndSinks = `
    <!-- Twin ceramic vessel sinks & brass/chrome faucets -->
    <path d="M46 198 C46 191 74 191 74 198 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="${SW_IN}"/>
    <path d="M60 192 L60 186 C60 183 64 183 64 186" fill="none" stroke="${tier >= 1 ? '#D9A44E' : '#B8C6CE'}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M112 198 C112 191 140 191 140 198 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="${SW_IN}"/>
    <path d="M126 192 L126 186 C126 183 130 183 130 186" fill="none" stroke="${tier >= 1 ? '#D9A44E' : '#B8C6CE'}" stroke-width="1.8" stroke-linecap="round"/>
    ${
      tier === 0
        ? `<!-- Terracotta & rose toothbrush cups -->
           <rect x="35" y="191" width="6" height="7" rx="1.2" fill="#E48462" stroke="${INK}" stroke-width="0.95"/>
           <line x1="36.5" y1="191" x2="35" y2="186" stroke="#7CC4E8" stroke-width="1.3" stroke-linecap="round"/>
           <line x1="39.5" y1="191" x2="41" y2="186" stroke="#FF94B2" stroke-width="1.3" stroke-linecap="round"/>
           <rect x="145" y="191" width="6" height="7" rx="1.2" fill="#F29EB0" stroke="${INK}" stroke-width="0.95"/>`
        : `<!-- Amber apothecary & ceramic pump bottles -->
           <rect x="82" y="189" width="6.5" height="9" rx="1.6" fill="${tier >= 2 ? '#D68A46' : '#FAD0DC'}" stroke="${INK}" stroke-width="0.95"/>
           <line x1="85.2" y1="189" x2="85.2" y2="186.5" stroke="#D9A44E" stroke-width="1.2"/>
           <rect x="98" y="191" width="6" height="7" rx="1.5" fill="${tier >= 2 ? '#D68A46' : '#CBE8D4'}" stroke="${INK}" stroke-width="0.95"/>`
    }
    ${celDeck25D(24, 197, 138, 6, 4.5, topCol, tier === 2 ? '#F3EEE6' : cabCol, cabSh)}
    ${tier === 2 ? grainLines([[38, 200, 56, 202], [92, 199, 114, 202], [132, 199, 148, 201]]) : ''}
  `;

  // Vanity cabinet (y:207.5..250; T3 floats at y:207.5..242!) + secret fluffy towels, bath bombs & 3 tiny rubber duckies!
  const cabH = tier === 3 ? 34 : 38;
  const legsMarkup =
    tier === 3
      ? ''
      : `<rect x="30" y="245" width="7" height="5" rx="1" fill="${cabSh}" stroke="${INK}" stroke-width="1"/>
         <rect x="149" y="245" width="7" height="5" rx="1" fill="${cabSh}" stroke="${INK}" stroke-width="1"/>`;

  const cabinetMarkup = `
    <ellipse cx="93" cy="250" rx="68" ry="5" fill="${SHADOW}"/>
    ${celRect(26, 207.5, 134, cabH, cabCol, cabSh, 2.5, SW_OUT)}
    ${legsMarkup}
    <!-- Secret apothecary cabinet interior -->
    <rect x="31" y="211" width="124" height="${cabH - 7}" rx="2" fill="#523B2E" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${fxOpenTag('cabinetOpen', 'fx-secret', cabinetOpen)}
      <line x1="32" y1="227" x2="154" y2="227" stroke="#A67E5E" stroke-width="1.6"/>
      <!-- Stacked fluffy cream & blush spa towels -->
      <rect x="36" y="219" width="26" height="7" rx="3" fill="#FFF9F0" stroke="${INK}" stroke-width="0.95"/>
      <rect x="37" y="213" width="24" height="6.5" rx="3" fill="#FAD0DC" stroke="${INK}" stroke-width="0.95"/>
      <rect x="36" y="231" width="26" height="8" rx="3" fill="#CBEBD6" stroke="${INK}" stroke-width="0.95"/>
      <!-- Pastel bath-bomb jars -->
      ${drawJamJar(76, 227, 10, 13, '#DFC4FA', '#D9A44E')}
      ${drawJamJar(90, 227, 10, 13, '#FFB8CC', '#D9A44E')}
      <!-- Hidden family of 3 tiny yellow rubber duckies! -->
      ${drawTinyRubberDucky(112, 239, 1)}
      ${drawTinyRubberDucky(126, 239, 0.78)}
      ${drawTinyRubberDucky(137, 239, 0.74)}
    </g>
    <!-- Hinged left & right vanity doors -->
    ${fxOpenTag('cabinetOpen', 'fx-hinge-left', cabinetOpen)}
      ${celRect(30, 210.5, 62, cabH - 6, cabCol, cabSh, 2, SW_OUT)}
      ${
        tier >= 2
          ? grainLines([[38, 213, 38, 210 + cabH - 8], [46, 213, 46, 210 + cabH - 8], [54, 213, 54, 210 + cabH - 8], [62, 213, 62, 210 + cabH - 8], [70, 213, 70, 210 + cabH - 8], [78, 213, 78, 210 + cabH - 8]])
          : `<rect x="36" y="215" width="50" height="${cabH - 15}" rx="1.5" fill="none" stroke="${GRAIN}" stroke-width="0.95" stroke-opacity="0.45"/>`
      }
      <circle cx="86" cy="${f1(210.5 + (cabH - 6) * 0.5)}" r="2.1" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
    </g>
    ${fxOpenTag('cabinetOpen', 'fx-hinge-right', cabinetOpen)}
      ${celRect(94, 210.5, 62, cabH - 6, cabCol, cabSh, 2, SW_OUT)}
      ${
        tier >= 2
          ? grainLines([[102, 213, 102, 210 + cabH - 8], [110, 213, 110, 210 + cabH - 8], [118, 213, 118, 210 + cabH - 8], [126, 213, 126, 210 + cabH - 8], [134, 213, 134, 210 + cabH - 8], [142, 213, 142, 210 + cabH - 8]])
          : `<rect x="100" y="215" width="50" height="${cabH - 15}" rx="1.5" fill="none" stroke="${GRAIN}" stroke-width="0.95" stroke-opacity="0.45"/>`
      }
      <circle cx="100" cy="${f1(210.5 + (cabH - 6) * 0.5)}" r="2.1" fill="#D9A44E" stroke="${INK}" stroke-width="0.9"/>
    </g>
  `;

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 22, y: 114, w: 142, h: 138, rx: 10, action: 'tap-spot', label: 'Customize Twin Vanity', extra: 'data-spot-id="bath_vanity"' });
    } else if (ctx.showInteractive) {
      hits = [
        actHitRect({ x: 30, y: 116, w: 114, h: 78, rx: 10, action: 'open-closet', label: 'Twin Vanity Mirrors: Open Wardrobe Closet' }),
        fxHitRect({ x: 145, y: 116, w: 22, h: 52, roomId: 'bath', fxKey: 'lampOn', sound: 'pop', burst: 'sparkles', label: 'Toggle Spa Vanity Mirror Halos', isOpen: lampOn }),
        fxHitRect({ x: 26, y: 204, w: 134, h: 46, roomId: 'bath', fxKey: 'cabinetOpen', sound: 'woodClick', burst: 'sparkles', label: 'Open Spa Vanity Under-Cabinet', isOpen: cabinetOpen }),
      ].join('\n');
    }
  }

  return `
    <g pointer-events="none">
      ${mirrorsAndSconces}
      ${cabinetMarkup}
      ${counterAndSinks}
    </g>
    ${hits}
  `;
}

// ============================================================================
// 14. BATH: bath_window (204, 56, 140, 194 -> x:204..344, y:56..250)
// Cutout: { type:'arch', x:204, y:56, w:140, h:132 } + Bench + Spa Candle Ledge
// ============================================================================

function renderBathWindowTier(tier, ctx) {
  const winOpen = resolveFx(ctx, 'bath', 'windowOpen');
  const candlesOn =
    ctx?.candlesOn !== undefined
      ? Boolean(ctx.candlesOn)
      : ctx?.state?.house?.bath?.candlesOn !== false;

  const woodCol = tier === 2 ? '#C98C58' : '#E2AD74';
  const woodSh  = tier === 2 ? '#A86E3E' : '#C48E54';

  // Outer arched hinoki cedar surround inset inside r=70 semicircular cutout (center 274,126) so zero wallpaper corners show!
  const archFrame = `
    <path d="M200 52 L348 52 L348 192 L200 192 Z
             M210 184 L338 184 L338 126 A64 64 0 0 0 210 126 Z"
          fill="${woodCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
    <rect x="210" y="122" width="128" height="4.5" fill="${woodCol}" stroke="${INK}" stroke-width="${SW_IN}"/>
  `;

  // Tier-specific upper arch art (T0 cedar muntins, T1 eucalyptus/lavender bundles, T2 lotus stained-glass, T3 sakura silhouettes)
  let archTopArt = '';
  if (tier === 0) {
    archTopArt = `
      <line x1="274" y1="62" x2="274" y2="122" stroke="${woodCol}" stroke-width="3.4"/>
      <line x1="274" y1="62" x2="274" y2="122" stroke="${INK}" stroke-width="${SW_IN}"/>
      <line x1="230" y1="80" x2="274" y2="122" stroke="${INK}" stroke-width="1.05"/>
      <line x1="318" y1="80" x2="274" y2="122" stroke="${INK}" stroke-width="1.05"/>
    `;
  } else if (tier === 1) {
    // Hanging fresh eucalyptus & lavender herb bundles across arch crown
    const bundles = [
      [238, '#7BC488', '#9AD8A4', 24],
      [262, '#B492EE', '#D4BEF8', 22],
      [286, '#7BC488', '#9AD8A4', 25],
      [310, '#B492EE', '#D4BEF8', 21],
    ];
    archTopArt = `
      <line x1="224" y1="82" x2="324" y2="82" stroke="#9C6E48" stroke-width="2" stroke-linecap="round"/>
      ${bundles
        .map(
          ([bx, c1, c2, bh]) => `
          <line x1="${bx}" y1="82" x2="${bx}" y2="${82 + bh}" stroke="#528E58" stroke-width="1.5"/>
          <circle cx="${bx - 3}" cy="90" r="3.4" fill="${c1}" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="${bx + 3}" cy="92" r="3.4" fill="${c2}" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="${bx - 2.5}" cy="98" r="3.2" fill="${c2}" stroke="${INK}" stroke-width="0.9"/>
          <circle cx="${bx + 2.5}" cy="100" r="3.2" fill="${c1}" stroke="${INK}" stroke-width="0.9"/>`
        )
        .join('')}
    `;
  } else if (tier === 2) {
    // Pastel blush-and-jade lotus stained-glass transom arch (translucent cel glass!)
    archTopArt = `
      <path d="M210 122 A64 64 0 0 1 338 122 Z"
            fill="#BCE8D6" fill-opacity="0.48" stroke="${INK}" stroke-width="${SW_IN}"/>
      <!-- Stained-glass blooming lotus petals -->
      <path d="M274 122 C254 108 250 82 274 68 C298 82 294 108 274 122 Z" fill="#FFB8CE" fill-opacity="0.68" stroke="${INK}" stroke-width="1.1"/>
      <path d="M274 122 C240 116 228 96 246 80 C260 88 264 106 274 122 Z" fill="#FFD6E4" fill-opacity="0.64" stroke="${INK}" stroke-width="1.05"/>
      <path d="M274 122 C308 116 320 96 302 80 C288 88 284 106 274 122 Z" fill="#FFD6E4" fill-opacity="0.64" stroke="${INK}" stroke-width="1.05"/>
      <circle cx="274" cy="110" r="5.5" fill="#FFE484" fill-opacity="0.78" stroke="${INK}" stroke-width="0.95"/>
    `;
  } else {
    // T3: Sakura blossom branch & bamboo silhouettes peeking through clear ryokan arch
    archTopArt = `
      <path d="M216 108 Q242 90 266 96 M246 92 Q254 80 264 76" fill="none" stroke="#6E4B3E" stroke-width="1.8" stroke-linecap="round"/>
      ${[[234, 98], [250, 91], [264, 96], [261, 78]]
        .map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r="4.2" fill="#FFB8CC" stroke="${INK}" stroke-width="0.9"/><circle cx="${sx}" cy="${sy}" r="1.3" fill="#FFE27A"/>`)
        .join('')}
      <line x1="316" y1="78" x2="312" y2="122" stroke="#6EB46E" stroke-width="2.2"/>
      <line x1="324" y1="84" x2="321" y2="122" stroke="#86CE80" stroke-width="1.8"/>
      <ellipse cx="309" cy="96" rx="5" ry="2" transform="rotate(-24 309 96)" fill="#78C272" stroke="${INK}" stroke-width="0.85"/>
    `;
  }

  // Lower casement / shoji panels (y:126.5..184): right panel slides left via fx-slide-left on windowOpen!
  const isShoji = tier === 3;
  const paneFill = isShoji ? '#FFFBF2' : '#EBF8FC';
  const paneOp = isShoji ? '0.88' : '0.42';

  const slidingPanels = `
    <!-- Fixed left shoji/frosted panel (x:210..274) -->
    <rect x="210" y="126.5" width="64" height="57.5" fill="${paneFill}" fill-opacity="${paneOp}" stroke="${INK}" stroke-width="${SW_IN}"/>
    <path d="M210 126.5 L274 126.5 L274 184 L210 184 Z M215 131.5 L215 179 L269 179 L269 131.5 Z"
          fill="${woodCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${
      isShoji
        ? grainLines([[233, 132, 233, 179], [251, 132, 251, 179], [215, 148, 269, 148], [215, 164, 269, 164]])
        : `<line x1="215" y1="155" x2="269" y2="155" stroke="${woodCol}" stroke-width="2.6"/><line x1="215" y1="155" x2="269" y2="155" stroke="${INK}" stroke-width="1"/>${drawGlassGlint(222, 136, 14)}`
    }
    <!-- Sliding right shoji/casement panel (x:274..338 -> slides -26px left when windowOpen!) -->
    ${fxOpenTag('windowOpen', 'fx-slide-left', winOpen)}
      <rect x="274" y="126.5" width="64" height="57.5" fill="${paneFill}" fill-opacity="${paneOp}" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M274 126.5 L338 126.5 L338 184 L274 184 Z M279 131.5 L279 179 L333 179 L333 131.5 Z"
            fill="${woodCol}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${
        isShoji
          ? grainLines([[297, 132, 297, 179], [315, 132, 315, 179], [279, 148, 333, 148], [279, 164, 333, 164]])
          : `<line x1="279" y1="155" x2="333" y2="155" stroke="${woodCol}" stroke-width="2.6"/><line x1="279" y1="155" x2="333" y2="155" stroke="${INK}" stroke-width="1"/>${drawGlassGlint(288, 158, 13)}`
      }
      <rect x="276" y="151" width="2.5" height="9" rx="1" fill="#5A4234"/>
    </g>
    ${celDeck25D(198, 184, 152, 5.5, 4, woodCol, woodCol, woodSh)}
  `;

  // Hinoki cedar dressing bench centered at x=274 (x:210..338, y:218..250) matching seat_bath_bench (246, 302) + oke basin at right
  const benchMarkup = `
    <ellipse cx="274" cy="250" rx="68" ry="4.8" fill="${SHADOW}"/>
    ${celDeck25D(210, 218, 128, 6.5, 4.5, '#ECC08A', '#DDA870', '#BE8850')}
    ${celRect(218, 229, 9, 21, '#D59C62', '#B57D46', 1.5, SW_OUT)}
    ${celRect(321, 229, 9, 21, '#D59C62', '#B57D46', 1.5, SW_OUT)}
    <rect x="227" y="236" width="94" height="4.5" fill="#C99058" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${
      tier >= 1
        ? `<rect x="222" y="212" width="32" height="7" rx="3" fill="${tier === 3 ? '#FAD0DC' : '#CBE6CC'}" stroke="${INK}" stroke-width="${SW_IN}"/>`
        : ''
    }
    ${
      tier >= 2
        ? `<rect x="258" y="213" width="66" height="6" rx="3" fill="#FFF8EC" stroke="${INK}" stroke-width="1"/>`
        : ''
    }
    <!-- Hinoki & bamboo onsen oke wash-basin + floating mini ducky at right (for Creek Hop!) -->
    <ellipse cx="368" cy="250" rx="19" ry="4" fill="${SHADOW}"/>
    <path d="M352 232 L384 232 L381 248 C381 250 355 250 355 248 Z" fill="#E6B27A" stroke="${INK}" stroke-width="${SW_OUT}"/>
    <line x1="353.5" y1="239" x2="382.5" y2="239" stroke="#5C4A42" stroke-width="1.8"/>
    <ellipse cx="368" cy="232" rx="16" ry="4.5" fill="#9EDFF6" stroke="${INK}" stroke-width="${SW_IN}"/>
    ${drawTinyRubberDucky(369, 233, 0.72)}
  `;

  // Floating right-wall Spa Candle Ledge (x:350..390, y:116..140)
  const candleShelf = `
    ${celRect(350, 134, 40, 5, woodCol, woodSh, 1.8, SW_OUT)}
    ${
      tier === 3
        ? `<rect x="354" y="121" width="11" height="13" rx="1.5" fill="#D8D2C6" stroke="${INK}" stroke-width="1"/>
           <polygon points="352,121 359.5,115 367,121" fill="#C6C0B4" stroke="${INK}" stroke-width="1"/>
           <rect x="357" y="124" width="5" height="5" fill="${candlesOn ? '#FFE484' : '#FFF9EE'}"/>
           <rect x="370" y="123" width="7" height="11" rx="1.5" fill="#FFF3D6" stroke="${INK}" stroke-width="1"/>
           <rect x="379" y="126" width="6.5" height="8" rx="1.5" fill="#FAD0DC" stroke="${INK}" stroke-width="1"/>`
        : [
            [356, 124, 7, 10, tier === 1 ? '#D88B48' : '#FFF4D8'],
            [367, 126, 7, 8, tier === 1 ? '#D88B48' : '#FAD0DC'],
            ...(tier >= 1 ? [[378, 123, 7, 11, tier === 2 ? '#E5B454' : '#D88B48']] : []),
          ]
            .map(([cx, cy, cw, ch, cc]) => `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="1.5" fill="${cc}" stroke="${INK}" stroke-width="1"/>`)
            .join('')
    }
    ${
      candlesOn
        ? `<g class="fx-part is-fx-open" data-fx-target="candlesOn" data-fx-state="open">
             ${drawCelHalo(370, 119, 17, 8.5, 0.24, 0.38)}
             <g transform="translate(360, 123)"><g class="hcr-flame-dance"><path d="M0 0 C-1.8 -2.4 -1.4 -5.4 0 -6.8 C1.4 -5.4 1.8 -2.4 0 0 Z" fill="#FFC845"/></g></g>
             <g transform="translate(371, 124)"><g class="hcr-flame-dance"><path d="M0 0 C-1.8 -2.4 -1.4 -5.4 0 -6.8 C1.4 -5.4 1.8 -2.4 0 0 Z" fill="#FFE072"/></g></g>
             ${tier >= 1 ? `<g transform="translate(382, 122)"><g class="hcr-flame-dance"><path d="M0 0 C-1.8 -2.4 -1.4 -5.4 0 -6.8 C1.4 -5.4 1.8 -2.4 0 0 Z" fill="#FFC845"/></g></g>` : ''}
           </g>`
        : ''
    }
  `;

  let hits = '';
  if (ctx.includeHitboxes) {
    if (ctx.decorMode) {
      hits = actHitRect({ x: 198, y: 52, w: 152, h: 198, rx: 10, action: 'tap-spot', label: 'Customize Onsen Arch', extra: 'data-spot-id="bath_window"' });
    } else if (ctx.showInteractive) {
      hits = [
        fxHitRect({ x: 202, y: 54, w: 144, h: 138, roomId: 'bath', fxKey: 'windowOpen', sound: 'woodClick', burst: 'petals', label: 'Slide Open Onsen Window', isOpen: winOpen }),
        actHitRect({ x: 204, y: 206, w: 132, h: 44, rx: 9, action: 'sit-seat', label: 'Sit on Hinoki Cedar Dressing Bench', extra: 'data-seat-id="seat_bath_bench"' }),
        actHitRect({ x: 348, y: 108, w: 46, h: 38, rx: 7, action: 'toggle-candles', label: 'Toggle Scented Spa Candles' }),
        actHitRect({ x: 342, y: 218, w: 48, h: 34, rx: 10, action: 'furniture-game', label: 'Bamboo Onsen Basin: Play Creek Hop', extra: 'data-game-id="creekHop" data-game="creekHop" data-prop-id="bath_ducky"' }),
      ].join('\n');
    }
  }

  return `
    <g pointer-events="none">
      ${archFrame}
      ${archTopArt}
      ${slidingPanels}
      ${benchMarkup}
      ${candleShelf}
    </g>
    ${hits}
  `;
}

// ============================================================================
// EXPORT 1: renderWallSpotTier(spotId, tier, ctx = {})
// ============================================================================

const SPOT_RENDERERS = {
  spot_window:      renderBakeryWindowTier,
  spot_wall:        renderBakeryWallTier,
  spot_hearth:      renderBakeryHearthTier,
  living_tv:        renderLivingTvTier,
  living_fireplace: renderLivingFireplaceTier,
  kitchen_fridge:   renderKitchenFridgeTier,
  kitchen_range:    renderKitchenRangeTier,
  office_window:    renderOfficeWindowTier,
  patio_pergola:    renderGardenPergolaTier,
  patio_pond:       renderGardenPondTier,
  loft_skylight:    renderLoftSkylightTier,
  loft_shelf:       renderLoftShelfTier,
  bath_vanity:      renderBathVanityTier,
  bath_window:      renderBathWindowTier,
};

export function renderWallSpotTier(spotId, tier, ctx = {}) {
  ensureWallSpotStyles();
  const fn = SPOT_RENDERERS[spotId];
  if (!fn) return '';

  const safeTier = clampTier(tier);
  const meta = WALL_SPOT_META[spotId];
  const isThumb = Boolean(ctx?.isThumb || ctx?.thumb);
  const decorMode = !isThumb && Boolean(ctx?.decorMode ?? (ctx?.state?.ui?.activeDrawer === 'decor'));
  const rawInteractive = ctx?.showInteractive !== undefined ? ctx.showInteractive : ctx?.interactive;
  const showInteractive =
    !isThumb && (rawInteractive !== undefined ? Boolean(rawInteractive) : !decorMode);
  const includeHitboxes = !isThumb && ctx?.includeHitboxes !== false && !(decorMode && ctx?.skipDecorHitBox);

  const normCtx = {
    ...ctx,
    roomId: meta.roomId,
    isThumb,
    decorMode,
    showInteractive,
    includeHitboxes,
  };

  const inner = fn(safeTier, normCtx);
  if (isThumb) {
    return `<g class="wall-spot-thumb-art spot-${spotId} tier-${safeTier}">${inner}</g>`;
  }

  const justUpgraded = Boolean(ctx?.justUpgraded ?? (ctx?.state?.ui?.justUpgradedSpot === spotId));
  const isPreview = Boolean(ctx?.isPreview ?? ctx?.state?.spots?.[spotId]?.isPreview);
  const cls = [
    'wall-spot-prop',
    'room-spot',
    `spot-${spotId}`,
    `tier-${safeTier}`,
    justUpgraded ? 'just-upgraded' : '',
    isPreview ? 'is-previewing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Zero inline transform on .room-spot so .just-upgraded pop animation has zero SVG transform conflict!
  return `<g class="${cls}" data-spot-id="${spotId}" data-spot-tier="${safeTier}">${inner}</g>`;
}

// ============================================================================
// EXPORT 2: renderRoomFixedWallWindows(roomId, ctx = {})
// - living: left-wall sunny window (16,58,56,110) + drapes + mini scrapbook art + right sconce
// - kitchen: right-wall herb casement (272,62,96,104) + swaying sill herbs + matcha shelf
// - office: twin brass picture sconces flanking window (lampOn / toggle-room-dim)
// ============================================================================

export function renderRoomFixedWallWindows(roomId, ctx = {}) {
  ensureWallSpotStyles();
  const isThumb = Boolean(ctx?.isThumb || ctx?.thumb);
  const decorMode = !isThumb && Boolean(ctx?.decorMode ?? (ctx?.state?.ui?.activeDrawer === 'decor'));
  const rawInteractive = ctx?.showInteractive !== undefined ? ctx.showInteractive : ctx?.interactive;
  const showInteractive =
    !isThumb && (rawInteractive !== undefined ? Boolean(rawInteractive) : !decorMode);
  const includeHitboxes = !isThumb && ctx?.includeHitboxes !== false && showInteractive;

  if (roomId === 'living') {
    const winOpen = resolveFx(ctx, 'living', 'windowOpen');
    const curOpen = resolveFx(ctx, 'living', 'curtainsOpen');
    const lampOn = resolveFx(ctx, 'living', 'lampOn');

    // Left-wall sunny cottage window (cutout x:16, y:58, w:56, h:110 -> x:16..72, y:58..168)
    const art = `
      <g class="fixed-wall-window living-left-window" pointer-events="none">
        <!-- Outer oak frame leaving interior sky aperture transparent -->
        <path d="M12 54 L76 54 L76 172 L12 172 Z M19 61 L19 165 L69 165 L69 61 Z"
              fill="#DDA66E" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <!-- Upper fixed 2-pane sash (y:61..113) -->
        <rect x="19" y="111" width="50" height="4" fill="#DDA66E" stroke="${INK}" stroke-width="${SW_IN}"/>
        <line x1="44" y1="61" x2="44" y2="111" stroke="#DDA66E" stroke-width="2.6"/>
        <line x1="44" y1="61" x2="44" y2="111" stroke="${INK}" stroke-width="1"/>
        ${drawGlassGlint(24, 68, 13)}
        <!-- Lower sliding sash (y:115..165 -> slides up -24px when windowOpen!) -->
        ${fxOpenTag('windowOpen', 'fx-slide-up', winOpen)}
          <path d="M19 115 L69 115 L69 165 L19 165 Z M23 119 L23 161 L65 161 L65 119 Z"
                fill="#E8B67E" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
          <line x1="44" y1="119" x2="44" y2="161" stroke="#E8B67E" stroke-width="2.4"/>
          <line x1="44" y1="119" x2="44" y2="161" stroke="${INK}" stroke-width="1"/>
          <rect x="40" y="158" width="8" height="2.4" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
          ${drawGlassGlint(49, 126, 12)}
        </g>
        <!-- Linen drapes on brass curtain rod -->
        <line x1="8" y1="53" x2="80" y2="53" stroke="#9C704C" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="8" cy="53" r="2.4" fill="#D9A44E" stroke="${INK}" stroke-width="0.95"/>
        <circle cx="80" cy="53" r="2.4" fill="#D9A44E" stroke="${INK}" stroke-width="0.95"/>
        ${fxOpenTag('curtainsOpen', 'fx-curtain-left', curOpen)}
          <path d="M12 55 L43 55 L42 170 C34 173 22 169 12 172 Z" fill="#FAF0E2" fill-opacity="0.95" stroke="${INK}" stroke-width="${SW_IN}"/>
          ${grainLines([[22, 59, 21, 166], [32, 59, 31, 166]])}
        </g>
        ${fxOpenTag('curtainsOpen', 'fx-curtain-right', curOpen)}
          <path d="M45 55 L76 55 L76 172 C66 169 54 173 46 170 Z" fill="#FAF0E2" fill-opacity="0.95" stroke="${INK}" stroke-width="${SW_IN}"/>
          ${grainLines([[56, 59, 57, 166], [66, 59, 67, 166]])}
        </g>
        ${celDeck25D(10, 168, 68, 5, 4, '#E8B67E', '#DDA66E', '#BC844C')}
        <!-- Mini framed sunset picture below sill for Couple Photo Scrapbook -->
        ${celRect(24, 184, 40, 28, '#DDA46A', '#BC834B', 2.5, SW_IN)}
        <rect x="28" y="188" width="32" height="20" rx="1" fill="#FFD6B8" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="44" cy="197" r="4.5" fill="#FF9472"/>
        <path d="M28 203 Q38 198 46 202 Q54 199 60 203 L60 208 L28 208 Z" fill="#88B894"/>
      </g>
      <!-- Right-wall pleated brass cinema sconce (x:360..388, y:68..112) -->
      <g class="fixed-wall-sconce living-right-sconce" pointer-events="none">
        ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
          ${drawCelHalo(374, 82, 24, 12, 0.24, 0.4)}
        </g>
        <circle cx="374" cy="95" r="5" fill="#D9A44E" stroke="${INK}" stroke-width="${SW_IN}"/>
        <path d="M374 95 L374 86" stroke="#D9A44E" stroke-width="2.4"/>
        <polygon points="365,86 383,86 379,73 369,73" fill="#FFF5D6" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>
        <line x1="374" y1="100" x2="374" y2="109" stroke="#D9A44E" stroke-width="1.2"/>
        <circle cx="374" cy="110" r="1.8" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
      </g>
    `;

    const hits = includeHitboxes
      ? [
          fxHitRect({ x: 24, y: 58, w: 40, h: 108, roomId: 'living', fxKey: 'windowOpen', sound: 'woodClick', burst: 'petals', label: 'Slide Open Sunny Living Room Window', isOpen: winOpen }),
          fxHitRect({ x: 8, y: 54, w: 15, h: 118, roomId: 'living', fxKey: 'curtainsOpen', sound: 'paper', label: 'Open or Draw Left Window Drape', isOpen: curOpen }),
          fxHitRect({ x: 65, y: 54, w: 15, h: 118, roomId: 'living', fxKey: 'curtainsOpen', sound: 'paper', label: 'Open or Draw Right Window Drape', isOpen: curOpen }),
          actHitRect({ x: 22, y: 182, w: 44, h: 32, rx: 6, action: 'open-scrapbook', label: 'Framed Sunset Art: Open Couple Photo Scrapbook' }),
          fxHitRect({ x: 358, y: 66, w: 30, h: 24, roomId: 'living', fxKey: 'lampOn', sound: 'pop', burst: 'sparkles', label: 'Toggle Wall Sconce Glow', isOpen: lampOn }),
          actHitRect({ x: 358, y: 92, w: 30, h: 24, rx: 6, action: 'toggle-cinema-dim', label: 'Wall Sconce Pull-Chain: Toggle Cinema Lights' }),
        ].join('\n')
      : '';

    return `<g class="room-fixed-wall-windows fixed-windows-living">${art}${hits}</g>`;
  }

  if (roomId === 'kitchen') {
    const winOpen = resolveFx(ctx, 'kitchen', 'windowOpen');

    // Right-wall herb casement window (cutout x:272, y:62, w:96, h:104 -> x:272..368, y:62..166)
    const art = `
      <g class="fixed-wall-window kitchen-herb-window" pointer-events="none">
        <path d="M268 58 L372 58 L372 170 L268 170 Z M275 65 L275 163 L365 163 L365 65 Z"
              fill="#F6EAD6" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <!-- Butter-gingham fabric top valance -->
        <path d="M270 59 L370 59 L370 72 C360 76 350 76 340 72 C330 76 310 76 300 72 C290 76 280 76 270 72 Z"
              fill="#FFE89E" stroke="${INK}" stroke-width="${SW_IN}"/>
        <!-- Dual outward-swinging casement sashes -->
        ${fxOpenTag('windowOpen', 'fx-hinge-left', winOpen)}
          <path d="M275 73 L319 73 L319 163 L275 163 Z M280 78 L280 158 L314 158 L314 78 Z"
                fill="#F6EAD6" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
          <line x1="280" y1="118" x2="314" y2="118" stroke="#F6EAD6" stroke-width="2.6"/>
          <line x1="280" y1="118" x2="314" y2="118" stroke="${INK}" stroke-width="1"/>
          <rect x="315" y="114" width="2.5" height="8" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
          ${drawGlassGlint(285, 85, 13)}
        </g>
        ${fxOpenTag('windowOpen', 'fx-hinge-right', winOpen)}
          <path d="M321 73 L365 73 L365 163 L321 163 Z M326 78 L326 158 L360 158 L360 78 Z"
                fill="#F6EAD6" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW_IN}"/>
          <line x1="326" y1="118" x2="360" y2="118" stroke="#F6EAD6" stroke-width="2.6"/>
          <line x1="326" y1="118" x2="360" y2="118" stroke="${INK}" stroke-width="1"/>
          <rect x="322.5" y="114" width="2.5" height="8" rx="1" fill="#D9A44E" stroke="${INK}" stroke-width="0.85"/>
          ${drawGlassGlint(334, 124, 13)}
        </g>
        ${celDeck25D(264, 164, 112, 5.5, 4, '#E5AC72', '#DDA266', '#BC8248')}
        <!-- Swaying terracotta basil, rosemary & mint pots on sill -->
        ${fxOpenTag('windowOpen', 'fx-breeze-sway', winOpen)}
          ${[
            [288, '#66B866', 'basil'],
            [320, '#58A26A', 'rosemary'],
            [350, '#78CE76', 'basil'],
          ]
            .map(
              ([px, col, kind]) => `
              <polygon points="${px - 6},155 ${px + 6},155 ${px + 4.5},165 ${px - 4.5},165" fill="#E4865E" stroke="${INK}" stroke-width="1.05"/>
              ${
                kind === 'rosemary'
                  ? `<path d="M${px} 155 L${px - 4} 144 M${px} 155 L${px} 142 M${px} 155 L${px + 4} 144" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`
                  : `<circle cx="${px - 3}" cy="152" r="3.6" fill="${col}" stroke="${INK}" stroke-width="0.95"/>
                     <circle cx="${px + 3}" cy="152" r="3.6" fill="#88DA82" stroke="${INK}" stroke-width="0.95"/>
                     <circle cx="${px}" cy="148.5" r="3.8" fill="${col}" stroke="${INK}" stroke-width="0.95"/>`
              }`
            )
            .join('')}
        </g>
        <!-- Floating honey-oak matcha tea shelf below sill (preserves Matcha Pour minigame cleanly!) -->
        ${celRect(280, 196, 80, 5, '#DDA266', '#BC8248', 1.8, SW_OUT)}
        <path d="M300 196 C298 186 314 186 312 196 Z" fill="#88C478" stroke="${INK}" stroke-width="${SW_IN}"/>
        <path d="M312 191 L317 188" stroke="#88C478" stroke-width="2" stroke-linecap="round"/>
        <circle cx="306" cy="186.5" r="1.8" fill="#DDA266" stroke="${INK}" stroke-width="0.85"/>
        <rect x="325" y="190" width="8" height="6" rx="1.8" fill="#FFF9EE" stroke="${INK}" stroke-width="1"/>
        <rect x="339" y="188" width="9" height="8" rx="1.6" fill="#D8B688" stroke="${INK}" stroke-width="1"/>
      </g>
    `;

    const hits = includeHitboxes
      ? [
          fxHitRect({ x: 268, y: 58, w: 104, h: 112, roomId: 'kitchen', fxKey: 'windowOpen', sound: 'woodClick', burst: 'petals', label: 'Open or Close Kitchen Herb Casement Window', isOpen: winOpen }),
          actHitRect({ x: 278, y: 178, w: 84, h: 28, rx: 7, action: 'furniture-game', label: 'Herb Window and Matcha Teapot: Play Matcha Pour', extra: 'data-game-id="matchaPour" data-game="matchaPour" data-prop-id="kitchen_kettle"' }),
        ].join('\n')
      : '';

    return `<g class="room-fixed-wall-windows fixed-windows-kitchen">${art}${hits}</g>`;
  }

  if (roomId === 'office') {
    const lampOn = resolveFx(ctx, 'office', 'lampOn');

    // Twin brushed-brass gallery picture sconces mounted above the two personal pegboards (cx=70 & cx=330, y=82)
    const art = `
      <g class="fixed-wall-sconces office-brass-sconces" pointer-events="none">
        ${[70, 330]
          .map(
            (cx) => `
            ${fxOpenTag('lampOn', 'fx-lamp-glow', lampOn)}
              <polygon points="${cx - 18},88 ${cx + 18},88 ${cx + 38},136 ${cx - 38},136" fill="#FFE898" fill-opacity="0.22"/>
              ${drawCelHalo(cx, 88, 16, 8, 0.2, 0.34)}
            </g>
            <rect x="${cx - 5}" y="78" width="10" height="4" rx="1.4" fill="#D9A44E" stroke="${INK}" stroke-width="1"/>
            <path d="M${cx} 82 L${cx} 85" stroke="#D9A44E" stroke-width="2"/>
            <rect x="${cx - 19}" y="85" width="38" height="4.2" rx="2" fill="#E8B85C" stroke="${INK}" stroke-width="${SW_IN}"/>`
          )
          .join('')}
      </g>
    `;

    const hits = includeHitboxes
      ? [
          fxHitRect({ x: 46, y: 74, w: 48, h: 22, roomId: 'office', fxKey: 'lampOn', sound: 'pop', burst: 'sparkles', label: 'Toggle Brass Picture Sconce Halos', isOpen: lampOn }),
          actHitRect({ x: 306, y: 74, w: 48, h: 22, rx: 6, action: 'toggle-room-dim', label: 'Brass Picture Light: Toggle Studio Dim' }),
        ].join('\n')
      : '';

    return `<g class="room-fixed-wall-windows fixed-windows-office">${art}${hits}</g>`;
  }

  return '';
}

// ============================================================================
// EXPORT 3: renderWallSpotThumb(spotId, tier)
// Crisp 110x86 Tier-Accurate SVG Preview Card for Decor Drawer
// ============================================================================

const THUMB_CAMERAS = {
  spot_window:      { x: 114, y: 48,  w: 172, h: 204, bg: '#FFF7E8', sky: '#AEDFFA', floor: '#DDA872', horizonY: 250 },
  spot_wall:        { x: 18,  y: 54,  w: 96,  h: 114, bg: '#FFF6E6', sky: '#BBE6FC', floor: '' },
  spot_hearth:      { x: 292, y: 114, w: 98,  h: 140, bg: '#FFF6E6', sky: '',        floor: '#DDA872', horizonY: 250 },
  living_tv:        { x: 58,  y: 12,  w: 284, h: 242, bg: '#FBF0E2', sky: '',        floor: '#CFA06E', horizonY: 250 },
  living_fireplace: { x: 314, y: 136, w: 80,  h: 118, bg: '#FBF0E2', sky: '',        floor: '#CFA06E', horizonY: 250 },
  kitchen_fridge:   { x: 22,  y: 135, w: 82,  h: 120, bg: '#FFFBE8', sky: '',        floor: '#E5B890', horizonY: 252 },
  kitchen_range:    { x: 126, y: 103, w: 126, h: 152, bg: '#FFFBE8', sky: '',        floor: '#E5B890', horizonY: 252 },
  office_window:    { x: 138, y: 44,  w: 124, h: 136, bg: '#F2F7EC', sky: '#B9E2FA', floor: '' },
  patio_pergola:    { x: 8,   y: -6,  w: 384, h: 112, bg: '#C8ECFF', sky: '#A4DCFA', floor: '#8BD276', horizonY: 96 },
  patio_pond:       { x: 250, y: 238, w: 140, h: 74,  bg: '#E8DFCC', sky: '',        floor: '#D9CEB8', horizonY: 246 },
  loft_skylight:    { x: 118, y: 44,  w: 164, h: 208, bg: '#3B4168', sky: '#262C50', floor: '#EDE0CE', horizonY: 250 },
  loft_shelf:       { x: 8,   y: 96,  w: 108, h: 156, bg: '#3B4168', sky: '',        floor: '#EDE0CE', horizonY: 250 },
  bath_vanity:      { x: 22,  y: 114, w: 142, h: 138, bg: '#FAF3EA', sky: '',        floor: '#EFE4D4', horizonY: 250 },
  bath_window:      { x: 196, y: 52,  w: 196, h: 200, bg: '#FAF3EA', sky: '#FFDCE8', floor: '#EFE4D4', horizonY: 250 },
};

export function renderWallSpotThumb(spotId, tier = 0) {
  const safeTier = clampTier(tier);
  if (!isWallSpotId(spotId)) return '';

  const cam = THUMB_CAMERAS[spotId];
  const clipId = `hcwt-${spotId}-${safeTier}`;
  const padW = 90;
  const padH = 68;
  const sc = Math.min(padW / cam.w, padH / cam.h);
  const tx = 55 - (cam.x + cam.w * 0.5) * sc;
  const ty = 43 - (cam.y + cam.h * 0.5) * sc;

  const spotArt = renderWallSpotTier(spotId, safeTier, { isThumb: true });
  const floorBandY = cam.horizonY ? tx * 0 + (cam.horizonY * sc + ty) : 80;

  const skyBackdrop = cam.sky
    ? `<rect x="6" y="6" width="98" height="${f1(Math.max(36, Math.min(74, floorBandY - 6)))}" fill="${cam.sky}" fill-opacity="0.55"/>
       <circle cx="84" cy="20" r="6" fill="${spotId === 'loft_skylight' ? '#FFE89A' : '#FFFDF7'}" fill-opacity="0.78"/>`
    : '';

  const floorBackdrop = cam.floor
    ? `<rect x="6" y="${f1(Math.max(12, Math.min(76, floorBandY - 2)))}" width="98" height="30" fill="${cam.floor}"/>
       <line x1="6" y1="${f1(Math.max(12, Math.min(76, floorBandY - 2)))}" x2="104" y2="${f1(Math.max(12, Math.min(76, floorBandY - 2)))}" stroke="${INK}" stroke-width="1.1"/>`
    : '';

  const tierSparkles =
    safeTier >= 2
      ? `<path d="M96 13 C96.7 16 98 17.3 101 18 C98 18.7 96.7 20 96 23 C95.3 20 94 18.7 91 18 C94 17.3 95.3 16 96 13 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.05" pointer-events="none"/>
         ${safeTier === 3 ? `<circle cx="15" cy="17" r="2.2" fill="#F6AEB6" stroke="${INK}" stroke-width="1" pointer-events="none"/>` : ''}`
      : '';

  return `<svg class="spot-thumb-svg wall-spot-thumb-svg" viewBox="0 0 110 86" fill="none" aria-hidden="true" data-spot-id="${spotId}" data-spot-tier="${safeTier}">
    <defs>
      <clipPath id="${clipId}">
        <rect x="6" y="6" width="98" height="74" rx="11"/>
      </clipPath>
    </defs>
    <rect x="3" y="3" width="104" height="80" rx="14" fill="#FFF9EE" pointer-events="none"/>
    <g clip-path="url(#${clipId})" pointer-events="none">
      <rect x="6" y="6" width="98" height="74" fill="${cam.bg}"/>
      ${skyBackdrop}
      ${floorBackdrop}
      <g transform="translate(${f1(tx)}, ${f1(ty)}) scale(${sc.toFixed(4)})">
        ${spotArt}
      </g>
    </g>
    ${tierSparkles}
  </svg>`;
}
