// Honeycrumb Nook v24: Dynamic 5-Layer Room Engine
// Layer 0: Live Sky (#room-layer-sky), Layer 1: Masked Empty Shell + Live Wallpaper & Flooring
// (#room-layer-shell), Layer 3: Volumetric God Rays, Light Scattering & Dust Motes (#room-layer-light).
// Strict Rules: Pure printable ASCII only (zero em-dashes, en-dashes, or raw Unicode emojis).
// GPU Rule: CSS animations ONLY target inner <g class="..."> nodes (or plain <rect> nodes) that NEVER
// carry an inline transform attribute. Every static placement lives on an outer wrapper <g>.
// Zero backdrop-filter, zero filter blur, zero drop-shadow, zero mix-blend-mode.

import { WALLPAPERS, FLOORINGS, SKY_VIEWS, ROOMS_CATALOG } from './catalog.js';
import { getRoomLayout } from './room-layout.js';

const INK = '#3B2820';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';

export const DYNAMIC_BLEED = Object.freeze({
  x: -440,
  y: -300,
  w: 1280,
  h: 1140,
  right: 840,
  bottom: 840,
});

const BX = DYNAMIC_BLEED.x;
const BY = DYNAMIC_BLEED.y;
const BW = DYNAMIC_BLEED.w;
const BBOT = DYNAMIC_BLEED.bottom;

// ============================================================================
// 0. SMALL HELPERS
// ============================================================================

function f1(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
}

function f2(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  return String(Math.round(v * 100) / 100);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function num(v, fallback) {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function escAttr(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function mixHex(hexA, hexB, t) {
  const parse = (h) => {
    const clean = String(h || '#FFFFFF').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [255, 255, 255];
  };
  const a = parse(hexA);
  const b = parse(hexB);
  const k = clamp(t, 0, 1);
  const ch = (i) => Math.round(a[i] + (b[i] - a[i]) * k).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

function luminance(hex) {
  const clean = String(hex || '#FFFFFF').replace('#', '').padEnd(6, '0').slice(0, 6);
  const n = parseInt(clean, 16);
  if (!Number.isFinite(n)) return 1;
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
}

function hashStr(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ptsAttr(points) {
  return points.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');
}

function convexHull(points) {
  const pts = points.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i -= 1) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

export function normalizeRoomLighting(lighting) {
  const v = String(lighting || '').toLowerCase();
  if (v === 'golden' || v === 'sunset' || v === 'golden_hour') return 'golden';
  if (v === 'dusk' || v === 'evening' || v === 'twilight') return 'dusk';
  if (v === 'night' || v === 'midnight') return 'night';
  return 'day';
}

// ============================================================================
// 1. GPU STYLE INJECTION (self-contained keyframes + pause rules)
// ============================================================================

const ROOM_DYNAMIC_STYLE_CSS = `
.room-layer .hcd-cloud-drift{animation:hcd-cloud-drift 48s ease-in-out infinite alternate}
@keyframes hcd-cloud-drift{0%{transform:translate3d(-28px,0,0)}100%{transform:translate3d(28px,0,0)}}
.room-layer .hcd-twinkle{transform-box:view-box;transform-origin:0 0;animation:hcd-twinkle 3.6s ease-in-out infinite alternate}
@keyframes hcd-twinkle{0%{opacity:1;transform:scale(1)}100%{opacity:.3;transform:scale(.72)}}
.room-layer .hcd-shooting-star{opacity:0;animation:hcd-shoot 12s linear infinite}
.room-layer .hcd-shooting-star-sm{opacity:0;animation:hcd-shoot-sm 14s linear infinite}
@keyframes hcd-shoot{0%,62%{opacity:0;transform:translate3d(0,0,0)}63%{opacity:1}69%{opacity:0;transform:translate3d(-150px,75px,0)}100%{opacity:0;transform:translate3d(-150px,75px,0)}}
@keyframes hcd-shoot-sm{0%,70%{opacity:0;transform:translate3d(0,0,0)}71%{opacity:1}76%{opacity:0;transform:translate3d(-72px,36px,0)}100%{opacity:0;transform:translate3d(-72px,36px,0)}}
.room-layer .hcd-rain-near{animation:hcd-rain-near .62s linear infinite}
.room-layer .hcd-rain-far{animation:hcd-rain-far 1.05s linear infinite}
@keyframes hcd-rain-near{from{transform:translate3d(0,0,0)}to{transform:translate3d(-16px,40px,0)}}
@keyframes hcd-rain-far{from{transform:translate3d(0,0,0)}to{transform:translate3d(-12px,30px,0)}}
.room-layer .hcd-sway{transform-box:view-box;transform-origin:0 0;animation:hcd-sway 6.5s ease-in-out infinite alternate}
@keyframes hcd-sway{0%{transform:rotate(-2deg)}100%{transform:rotate(2.6deg)}}
.room-layer .hcd-aurora{animation:hcd-aurora 14s ease-in-out infinite alternate}
@keyframes hcd-aurora{0%{opacity:.5;transform:translate3d(-16px,0,0)}100%{opacity:.9;transform:translate3d(16px,-5px,0)}}
.room-layer .hcd-shimmer{animation:hcd-shimmer 3.2s ease-in-out infinite alternate}
@keyframes hcd-shimmer{0%{opacity:.2}100%{opacity:.9}}
.room-layer .hcd-bob{animation:hcd-bob 3.4s ease-in-out infinite alternate}
@keyframes hcd-bob{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(0,-1.8px,0)}}
.room-layer .hcd-float{animation:hcd-float 5.5s ease-in-out infinite alternate}
@keyframes hcd-float{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(0,-6px,0)}}
.room-layer .hcd-sky-petal,.room-layer .hcd-ambient-petal{transform-box:view-box;transform-origin:0 0;animation:hcd-sky-petal 9s linear infinite}
@keyframes hcd-sky-petal{0%{opacity:0;transform:translate3d(0,0,0) rotate(0deg)}12%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate3d(46px,96px,0) rotate(260deg)}}
.room-layer-light .god-ray-group{opacity:.58;transition:opacity .38s ease}
svg[data-fx-window-open="true"] .room-layer-light .god-ray-group{opacity:.94}
svg[data-fx-curtains-open="false"] .room-layer-light .god-ray-group{opacity:.22}
svg[data-fx-window-open="true"][data-fx-curtains-open="false"] .room-layer-light .god-ray-group{opacity:.42}
.room-layer-light .godray-shaft{animation:godray-shaft 7s ease-in-out infinite alternate}
@keyframes godray-shaft{0%{opacity:.78}100%{opacity:1}}
.room-layer .godray-mote{animation:godray-mote-a 11s ease-in-out infinite}
.room-layer .godray-mote.godray-mote-b{animation-name:godray-mote-b;animation-duration:9s}
.room-layer .godray-mote.godray-mote-c{animation-name:godray-mote-c;animation-duration:13s}
@keyframes godray-mote-a{0%,100%{transform:translate3d(0,0,0);opacity:.55}50%{transform:translate3d(10px,-14px,0);opacity:1}}
@keyframes godray-mote-b{0%,100%{transform:translate3d(0,0,0);opacity:.6}50%{transform:translate3d(-10px,-12px,0);opacity:1}}
@keyframes godray-mote-c{0%,100%{transform:translate3d(0,0,0);opacity:.5}50%{transform:translate3d(6px,-16px,0);opacity:.95}}
.room-layer-light .breeze-petal-emitter{opacity:0;transition:opacity .5s ease}
svg[data-fx-window-open="true"] .room-layer-light .breeze-petal-emitter{opacity:1}
.room-layer-light .breeze-petal{transform-box:view-box;transform-origin:0 0;animation:breeze-drift-r 8s linear infinite;animation-play-state:paused}
.room-layer-light .breeze-petal.breeze-petal-l{animation-name:breeze-drift-l}
svg[data-fx-window-open="true"] .room-layer-light .breeze-petal{animation-play-state:running}
@keyframes breeze-drift-r{0%{opacity:0;transform:translate3d(0,0,0) rotate(0deg)}10%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate3d(230px,180px,0) rotate(320deg)}}
@keyframes breeze-drift-l{0%{opacity:0;transform:translate3d(0,0,0) rotate(0deg)}10%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate3d(-230px,180px,0) rotate(-320deg)}}
.room-layer-light .hcd-glow{opacity:0;transition:opacity .45s ease}
svg[data-fx-lamp-on="true"] .room-layer-light .hcd-glow-lamp-on,
svg[data-fx-fireplace-on="true"] .room-layer-light .hcd-glow-fireplace-on,
svg[data-fx-oven-open="true"] .room-layer-light .hcd-glow-oven-open,
svg[data-fx-fridge-open="true"] .room-layer-light .hcd-glow-fridge-open,
svg[data-fx-candles-on="true"] .room-layer-light .hcd-glow-candles-on,
svg[data-fx-lantern-on="true"] .room-layer-light .hcd-glow-lantern-on{opacity:1}
.room-layer-light .hcd-flicker{animation:hcd-flicker 2.4s ease-in-out infinite alternate}
@keyframes hcd-flicker{0%{opacity:.72}35%{opacity:1}70%{opacity:.84}100%{opacity:.96}}
.room-layer-light .hcd-firefly{animation:hcd-firefly 7s ease-in-out infinite}
@keyframes hcd-firefly{0%,100%{transform:translate3d(0,0,0);opacity:.25}30%{opacity:1}50%{transform:translate3d(12px,-10px,0);opacity:.9}75%{transform:translate3d(-6px,-18px,0);opacity:.35}}
.room-layer-light .hcd-projector{animation:hcd-projector 22s ease-in-out infinite alternate}
@keyframes hcd-projector{0%{transform:translate3d(-14px,3px,0)}100%{transform:translate3d(14px,-3px,0)}}
#game-screen[data-scene-paused="true"] .room-layer *,
html[data-power-mode="cool"] .room-layer *,
html[data-power-mode="saver"] .room-layer *{animation-play-state:paused !important}
@media (prefers-reduced-motion: reduce){.room-layer *{animation:none !important;transition:none !important}}
`;

export function ensureRoomDynamicStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('sh-room-dynamic-styles')) return;
  const style = document.createElement('style');
  style.id = 'sh-room-dynamic-styles';
  style.textContent = ROOM_DYNAMIC_STYLE_CSS;
  document.head.appendChild(style);
}

// ============================================================================
// 2. SHELL SPEC RESOLUTION (layout.shell with safe per-room fallbacks)
// ============================================================================

const DEFAULT_SHELLS = {
  bakery: {
    horizonY: 250,
    ceilingY: 24,
    isOutdoor: false,
    windowCutouts: [
      { id: 'bay', type: 'arch', x: 120, y: 52, w: 160, h: 130 },
      { id: 'wall_roundel', type: 'circle', cx: 66, cy: 92, r: 28, minTier: { spotId: 'spot_wall', tier: 3 } },
    ],
  },
  living: {
    horizonY: 250,
    ceilingY: 24,
    isOutdoor: false,
    windowCutouts: [{ id: 'left_win', type: 'rect', x: 16, y: 58, w: 56, h: 110 }],
  },
  kitchen: {
    horizonY: 250,
    ceilingY: 24,
    isOutdoor: false,
    windowCutouts: [{ id: 'herb_win', type: 'rect', x: 272, y: 62, w: 96, h: 104 }],
  },
  office: {
    horizonY: 250,
    ceilingY: 24,
    isOutdoor: false,
    windowCutouts: [{ id: 'studio_win', type: 'arch', x: 146, y: 48, w: 108, h: 116 }],
  },
  garden: {
    horizonY: 252,
    ceilingY: 0,
    isOutdoor: true,
    parapetTopY: 216,
    windowCutouts: [],
  },
  loft: {
    horizonY: 250,
    ceilingY: 24,
    isOutdoor: false,
    windowCutouts: [{ id: 'skylight', type: 'rect', x: 126, y: 48, w: 148, h: 124 }],
  },
  bath: {
    horizonY: 250,
    ceilingY: 24,
    isOutdoor: false,
    windowCutouts: [{ id: 'spa_win', type: 'arch', x: 204, y: 56, w: 140, h: 132 }],
  },
};

function catalogRoomDefault(roomId, key) {
  const room = Array.isArray(ROOMS_CATALOG) ? ROOMS_CATALOG.find((r) => r && r.id === roomId) : null;
  if (key === 'wall') return room?.defaultWallId || 'wall_honey_plaster';
  if (key === 'floor') return room?.defaultFloorId || 'floor_warm_oak';
  return room?.defaultSkyId || 'sky_meadow';
}

function parsePolygonPoints(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((p) => (Array.isArray(p) ? [Number(p[0]), Number(p[1])] : [Number(p?.x), Number(p?.y)]))
      .filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  }
  if (typeof raw === 'string') {
    const nums = raw.split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n));
    const out = [];
    for (let i = 0; i + 1 < nums.length; i += 2) out.push([nums[i], nums[i + 1]]);
    return out;
  }
  return [];
}

function normCutout(c, idx) {
  if (!c || typeof c !== 'object') return null;
  const type = c.type === 'arch' || c.type === 'circle' || c.type === 'polygon' ? c.type : 'rect';
  const id = c.id || `cutout_${idx}`;
  if (type === 'circle') {
    const r = num(c.r, num(c.w, 0) / 2);
    if (!(r > 0)) return null;
    const cx = num(c.cx, num(c.x, 0) + r);
    const cy = num(c.cy, num(c.y, 0) + r);
    return { ...c, id, type, cx, cy, r, x: cx - r, y: cy - r, w: r * 2, h: r * 2 };
  }
  if (type === 'polygon') {
    const points = parsePolygonPoints(c.points);
    if (points.length < 3) return null;
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { ...c, id, type, points, x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }
  const x = num(c.x, NaN);
  const y = num(c.y, NaN);
  const w = num(c.w, num(c.width, NaN));
  const h = num(c.h, num(c.height, NaN));
  if (!Number.isFinite(x) || !Number.isFinite(y) || !(w > 0) || !(h > 0)) return null;
  return { ...c, id, type, x, y, w, h, rx: num(c.rx, 0) };
}

export function resolveRoomShellSpec(roomId, layout = null) {
  const rid = DEFAULT_SHELLS[roomId] ? roomId : 'bakery';
  const def = DEFAULT_SHELLS[rid];
  let src = layout;
  if (!src) {
    try {
      src = getRoomLayout(rid);
    } catch {
      src = null;
    }
  }
  const sh = (src && (src.shell || (Array.isArray(src.windowCutouts) ? src : null))) || {};
  const isOutdoor = sh.isOutdoor != null ? Boolean(sh.isOutdoor) : def.isOutdoor;
  const horizonY = num(sh.horizonY, def.horizonY);
  const rawCutouts = Array.isArray(sh.windowCutouts) ? sh.windowCutouts : def.windowCutouts;
  return {
    roomId: rid,
    isOutdoor,
    horizonY,
    ceilingY: num(sh.ceilingY, def.ceilingY),
    parapetTopY: num(sh.parapetTopY, num(def.parapetTopY, horizonY - 36)),
    windowCutouts: rawCutouts.map(normCutout).filter(Boolean),
    shellHref: typeof sh.shellHref === 'string' ? sh.shellHref : typeof sh.href === 'string' ? sh.href : '',
    defaultWallId: sh.defaultWallId || catalogRoomDefault(rid, 'wall'),
    defaultFloorId: sh.defaultFloorId || catalogRoomDefault(rid, 'floor'),
    defaultSkyId: sh.defaultSkyId || catalogRoomDefault(rid, 'sky'),
  };
}

function tierOf(src, spotId) {
  if (!src || !spotId) return null;
  const v = src[spotId] ?? src?.spots?.[spotId];
  if (v === null || v === undefined) return null;
  if (typeof v === 'object') {
    const n = Number(v.previewTier ?? v.effectiveTier ?? v.activeTier ?? v.tier);
    return Number.isFinite(n) ? n : null;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function isCutoutActive(c, spotTiers) {
  let spotId = c.spotId || null;
  let minT = null;
  let maxT = null;
  if (c.minTier && typeof c.minTier === 'object') {
    spotId = c.minTier.spotId || spotId;
    minT = num(c.minTier.tier, null);
  } else {
    minT = num(c.minTier, null);
  }
  if (c.maxTier && typeof c.maxTier === 'object') {
    spotId = c.maxTier.spotId || spotId;
    maxT = num(c.maxTier.tier, null);
  } else {
    maxT = num(c.maxTier, null);
  }
  if (minT === null && maxT === null) return true;
  const t = tierOf(spotTiers, spotId) ?? 0;
  if (minT !== null && t < minT) return false;
  if (maxT !== null && t > maxT) return false;
  return true;
}

export function getActiveWindowCutouts(roomId, layout = null, spotTiers = null) {
  const shell = resolveRoomShellSpec(roomId, layout);
  return shell.windowCutouts.filter((c) => isCutoutActive(c, spotTiers)).map((c) => ({ ...c }));
}

function archPath(x, y, w, h) {
  const rx = w / 2;
  const ry = Math.min(rx, h * 0.62);
  return `M${f1(x)} ${f1(y + h)} L${f1(x)} ${f1(y + ry)} A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(x + w)} ${f1(y + ry)} L${f1(x + w)} ${f1(y + h)} Z`;
}

function cutoutShape(c, pad = 0, attrs = '') {
  if (c.type === 'circle') {
    return `<circle cx="${f1(c.cx)}" cy="${f1(c.cy)}" r="${f1(c.r + pad)}" ${attrs}/>`;
  }
  if (c.type === 'polygon') {
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2;
    const k = 1 + (pad * 2) / Math.max(4, Math.min(c.w, c.h));
    const pts = c.points.map((p) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
    return `<polygon points="${ptsAttr(pts)}" ${attrs}/>`;
  }
  const x = c.x - pad;
  const y = c.y - pad;
  const w = c.w + pad * 2;
  const h = c.h + pad * 2;
  if (c.type === 'arch') return `<path d="${archPath(x, y, w, h)}" ${attrs}/>`;
  const rx = c.rx ? ` rx="${f1(c.rx + pad)}"` : '';
  return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"${rx} ${attrs}/>`;
}

function unionBox(cutouts, pad = 0) {
  if (!cutouts.length) return null;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const c of cutouts) {
    x0 = Math.min(x0, c.x);
    y0 = Math.min(y0, c.y);
    x1 = Math.max(x1, c.x + c.w);
    y1 = Math.max(y1, c.y + c.h);
  }
  return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
}

function largestCutout(cutouts) {
  let best = null;
  for (const c of cutouts) {
    if (!best || c.w * c.h > best.w * best.h) best = c;
  }
  return best;
}

// ============================================================================
// 3. LAYER 0: LIVE ANIMATED SKY (#room-layer-sky)
// ============================================================================

const SKY_PALETTES = {
  sky_meadow: { day: ['#5DC6FF', '#BCEEFF', '#FFF9DC'], golden: ['#F28D77', '#FFC37B', '#FFF2B2'], dusk: ['#2F3B88', '#6458B0', '#D986BC'] },
  sky_sakura: { day: ['#78CCFF', '#FFDCEE', '#FFF7EC'], golden: ['#F49496', '#FFC4A2', '#FFF0C2'], dusk: ['#34367F', '#6B52A3', '#D986BC'] },
  sky_harbor: { day: ['#4CC0FF', '#AEEAFF', '#F4FCFF'], golden: ['#EE8974', '#FFC07C', '#FFF0B0'], dusk: ['#243578', '#4A5CA0', '#8F7FB8'] },
  sky_rainy: { day: ['#7BB9DE', '#B6E0F5', '#EAF7FD'], golden: ['#7B7EB0', '#C4A0C4', '#FFD2A6'], dusk: ['#2F3B88', '#6458B0', '#D986BC'] },
  sky_aurora_glow: { day: ['#5B7CD4', '#8CDCE8', '#E2FAF0'], golden: ['#4F5CA8', '#9B89D4', '#F4C6DF'], dusk: ['#1E2A5C', '#3E6899', '#7EDEC0'] },
  sky_paris_twilight: { day: ['#88C8FA', '#FCDCE8', '#FFF2D6'], golden: ['#F29894', '#FFC4A8', '#FFF0C4'], dusk: ['#424C84', '#9E7CB6', '#F4B8CA'] },
  sky_coral_cove: { day: ['#46C5EB', '#B8F2FA', '#FFF7D6'], golden: ['#F29B7E', '#FFD2A2', '#FFF2C0'], dusk: ['#38569C', '#8990C8', '#F2C0BA'] },
  sky_kyoto_lanterns: { day: ['#94CEF8', '#FCE0EC', '#FFF6E8'], golden: ['#EB9EA2', '#FFD0AA', '#FFF2CA'], dusk: ['#3E4278', '#8B6BA6', '#F2B4C8'] },
  sky_alpine_peaks: { day: ['#6ABBF2', '#C2E4FC', '#F7FCFF'], golden: ['#EE9F94', '#F8D4BC', '#EEF6FC'], dusk: ['#2F4278', '#6882B8', '#DCE9FA'] },
  sky_aegean_sunset: { day: ['#5CB4FA', '#B8E4FF', '#FFF5E2'], golden: ['#F79680', '#FFCBA0', '#FFF2C8'], dusk: ['#354A8C', '#7F78B8', '#F2B8B0'] },
  sky_aurora_fjord: { day: ['#3F67A8', '#79B4DC', '#DFF8F0'], golden: ['#324A8A', '#6D76B8', '#C6DCE8'], dusk: ['#172348', '#294B76', '#6BE4BF'] },
  sky_venice_canal: { day: ['#8ECBF0', '#F8DEC4', '#B8E8E2'], golden: ['#F2A486', '#FAD0A2', '#9ED6D2'], dusk: ['#354A78', '#8D7CA8', '#528A96'] },
  sky_seoul_lantern: { day: ['#789BD4', '#D8C8EA', '#FDE2BA'], golden: ['#4D5B94', '#BA8AA4', '#F8CE90'], dusk: ['#24305E', '#585890', '#E8AE74'] },
  sky_tuscany_hills: { day: ['#76C2F0', '#CCEAF8', '#FCECA8'], golden: ['#EE9E78', '#F8CC8E', '#FDEEB8'], dusk: ['#3B4C7C', '#8C7EA6', '#E4BA90'] },
  sky_maldives_reef: { day: ['#58C8F0', '#AEEBF4', '#E6FCF6'], golden: ['#F4A28E', '#FCD8AE', '#8EE4DC'], dusk: ['#2A4878', '#5E8CA8', '#4EA8AE'] },
};

const SKY_THEMES = {
  sky_meadow: { key: 'meadow', land: 'hills', trees: 'round', branch: 'leaf' },
  sky_sakura: { key: 'sakura', land: 'hills', trees: 'sakura', branch: 'blossom', petals: true },
  sky_harbor: { key: 'harbor', land: 'sea', extras: ['lighthouse', 'sailboat'] },
  sky_rainy: { key: 'rain', land: 'city', rain: true },
  sky_aurora_glow: { key: 'aurora', land: 'fjord', trees: 'pine', aurora: true },
  sky_paris_twilight: { key: 'paris', land: 'city', extras: ['tower'] },
  sky_coral_cove: { key: 'coral', land: 'sea', extras: ['palm', 'sailboat'] },
  sky_kyoto_lanterns: { key: 'kyoto', land: 'hills', trees: 'sakura', branch: 'blossom', petals: true, lanterns: true },
  sky_alpine_peaks: { key: 'alpine', land: 'alpine', trees: 'pine' },
  sky_aegean_sunset: { key: 'aegean', land: 'sea', extras: ['domes', 'sailboat'] },
  sky_aurora_fjord: { key: 'fjord', land: 'fjord', trees: 'pine', aurora: true },
  sky_venice_canal: { key: 'venice', land: 'city', extras: ['canal'] },
  sky_seoul_lantern: { key: 'seoul', land: 'city', lanterns: true },
  sky_tuscany_hills: { key: 'tuscany', land: 'hills', trees: 'cypress', branch: 'leaf' },
  sky_maldives_reef: { key: 'maldives', land: 'sea', extras: ['palm'] },
};

function resolveSkyId(skyId) {
  const id = String(skyId || '');
  if (SKY_PALETTES[id]) return id;
  const alias = { meadow: 'sky_meadow', sakura: 'sky_sakura', beach: 'sky_coral_cove', rain: 'sky_rainy', rainy: 'sky_rainy', stars: 'sky_aurora_glow', city: 'sky_seoul_lantern', harbor: 'sky_harbor' };
  if (alias[id]) return alias[id];
  if (Array.isArray(SKY_VIEWS) && SKY_VIEWS.some((s) => s.id === id) && SKY_PALETTES[id]) return id;
  return 'sky_meadow';
}

function skyColors(sky, mode) {
  const pal = SKY_PALETTES[sky] || SKY_PALETTES.sky_meadow;
  if (mode === 'night') {
    const deep = ['#0E1330', '#1A2250', '#33366A'];
    return pal.dusk.map((c, i) => mixHex(c, deep[i], 0.62));
  }
  return pal[mode] || pal.day;
}

function landColors(theme, mode) {
  const sets = {
    day: { far: '#B6CDF5', back: '#88D970', fore: '#56B254', tree: '#5FB45A', treeHi: '#8AD27A', trunk: '#7A5238', rock: '#A9BCE0', snow: '#FFFFFF' },
    golden: { far: '#E4A8C2', back: '#A8CC74', fore: '#7CB55C', tree: '#6FA851', treeHi: '#B5D67E', trunk: '#7A5238', rock: '#D8A6B6', snow: '#FFF1E2' },
    dusk: { far: '#4F5A96', back: '#3E5576', fore: '#2E4760', tree: '#34506A', treeHi: '#4B6A86', trunk: '#3A3550', rock: '#56609A', snow: '#DCE4FA' },
    night: { far: '#2E3766', back: '#27395A', fore: '#1C2E46', tree: '#22384F', treeHi: '#334C66', trunk: '#262438', rock: '#38406E', snow: '#B9C4E6' },
  };
  const c = { ...(sets[mode] || sets.day) };
  const bright = mode === 'day' || mode === 'golden';
  if (theme.key === 'tuscany') {
    c.back = mixHex(c.back, '#E6C35E', bright ? 0.62 : 0.22);
    c.fore = mixHex(c.fore, '#C9B65A', bright ? 0.5 : 0.18);
    c.tree = mixHex('#46703F', c.tree, bright ? 0.1 : 0.6);
  }
  if (theme.trees === 'sakura') {
    c.tree = bright ? '#FFB7CB' : mixHex('#FFB7CB', '#2A2F5C', mode === 'night' ? 0.6 : 0.42);
    c.treeHi = bright ? '#FFDCE6' : mixHex('#FFDCE6', '#2A2F5C', mode === 'night' ? 0.6 : 0.42);
  }
  return c;
}

function cloudPalette(theme, mode) {
  if (theme.rain) {
    if (mode === 'night') return { fill: '#3E4670', under: '#2F3660', inkOp: 0.35 };
    if (mode === 'dusk') return { fill: '#7C7BA8', under: '#5F5E8E', inkOp: 0.45 };
    return { fill: '#E2E9F1', under: '#B9C7D6', inkOp: 0.55 };
  }
  if (mode === 'golden') return { fill: '#FFF0DF', under: '#FFC4A6', inkOp: 0.55 };
  if (mode === 'dusk') return { fill: '#EBC9E2', under: '#B898CC', inkOp: 0.5 };
  if (mode === 'night') return { fill: '#4C5384', under: '#3A4070', inkOp: 0.32 };
  return { fill: '#FFFFFF', under: '#D4EFFF', inkOp: 0.55 };
}

const CLOUD_PATHS = [
  ['M-23 6 C-27 6 -28 0.5 -21.5 -1.5 C-19.5 -9 -10 -12 -3 -7.5 C3.5 -14 16 -13 19 -3.5 C25 -2.5 26 5 20 6 Z', 'M-19.5 4.4 C-12 6.2 11 6.2 18.5 4.2 C16 2 8 2.2 0 3 C-8 2.2 -16 2 -19.5 4.4 Z'],
  ['M-34 5 C-38 5 -38 0 -32 -1 C-30 -7 -21 -9 -15 -5 C-11 -11 -1 -12 3 -6 C8 -10 18 -9 21 -3 C27 -4 33 0 31 5 Z', 'M-31 3.6 C-20 5.4 18 5.4 29 3.4 C24 1.6 12 1.8 0 2.4 C-12 1.8 -24 1.6 -31 3.6 Z'],
];

const SPARK_D = 'M0 -4.5 C0.6 -1.5 1.5 -0.6 4.5 0 C1.5 0.6 0.6 1.5 0 4.5 C-0.6 1.5 -1.5 0.6 -4.5 0 C-1.5 -0.6 -0.6 -1.5 0 -4.5 Z';
const PETAL_D = 'M0 -3 C2.4 -2.4 2.6 1.6 0 3 C-2.6 1.6 -2.4 -2.4 0 -3 Z';

function cloudMarkup(x, y, s, pal, variant, dur, delay) {
  const [d, under] = CLOUD_PATHS[variant % CLOUD_PATHS.length];
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><g class="hcd-cloud-drift" style="animation-duration:${f1(dur)}s;animation-delay:-${f1(delay)}s"><path d="${d}" fill="${pal.fill}" stroke="${INK}" stroke-width="${f2(1.25 / s)}" stroke-opacity="${pal.inkOp}" stroke-linejoin="round"/><path d="${under}" fill="${pal.under}" opacity="0.9"/></g></g>`;
}

function starMarkup(x, y, s, fill, animated, delay, dur) {
  if (!animated) {
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f2(0.9 * s)}" fill="${fill}" opacity="0.85"/>`;
  }
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><g class="hcd-twinkle" style="animation-delay:-${f1(delay)}s;animation-duration:${f1(dur)}s"><path d="${SPARK_D}" fill="${fill}"/></g></g>`;
}

function moonMarkup(x, y, s) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><circle cx="2" cy="0" r="20" fill="#FFF1B8" fill-opacity="0.16"/><circle cx="2" cy="0" r="13" fill="#FFF1B8" fill-opacity="0.18"/><path d="M5 7 A9 9 0 0 1 -3 -7 A10 10 0 1 0 10 6 A8.5 8.5 0 0 1 5 7 Z" fill="#FFE9A6" stroke="${INK}" stroke-width="${f2(1.4 / s)}" stroke-linejoin="round"/></g>`;
}

function sunMarkup(x, y, s, mode) {
  if (mode === 'golden') {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><circle r="42" fill="#FFE7A8" fill-opacity="0.22"/><circle r="27" fill="#FFF0B8" fill-opacity="0.32"/><circle r="16" fill="#FFF3C6" stroke="#E9A25E" stroke-width="${f2(1.5 / s)}"/></g>`;
  }
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><circle r="22" fill="#FFF6C2" fill-opacity="0.34"/><circle r="11" fill="#FFF7CF" stroke="#F0C064" stroke-width="${f2(1.4 / s)}"/></g>`;
}

function hillsPath(x0, x1, baseY, amp, period, rng, bottomY) {
  let x = x0;
  let up = rng() > 0.5;
  let y = baseY + (up ? -amp * 0.4 : amp * 0.25);
  let d = `M${f1(x0)} ${f1(bottomY)} L${f1(x0)} ${f1(y)}`;
  while (x < x1) {
    const seg = period * (0.7 + rng() * 0.6);
    up = !up;
    const ny = baseY + (up ? -amp * (0.55 + rng() * 0.6) : amp * (0.15 + rng() * 0.3));
    const mx = x + seg / 2;
    d += ` C${f1(mx)} ${f1(y)} ${f1(mx)} ${f1(ny)} ${f1(x + seg)} ${f1(ny)}`;
    x += seg;
    y = ny;
  }
  d += ` L${f1(x)} ${f1(bottomY)} Z`;
  return d;
}

function treeMarkup(kind, x, y, s, lc) {
  const sw = f2(1.1 / s);
  let body = '';
  if (kind === 'cypress') {
    body = `<path d="M0 -26 C4.5 -17 5.5 -7 3.2 2 L-3.2 2 C-5.5 -7 -4.5 -17 0 -26 Z" fill="${lc.tree}" stroke="${INK}" stroke-width="${sw}" stroke-opacity="0.7"/><path d="M-1 -18 C0 -12 0.4 -6 -0.4 -1" stroke="${lc.treeHi}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  } else if (kind === 'pine') {
    body = `<path d="M0 -20 L6.5 -8 L3.2 -8 L8.5 2 L-8.5 2 L-3.2 -8 L-6.5 -8 Z" fill="${lc.tree}" stroke="${INK}" stroke-width="${sw}" stroke-opacity="0.7" stroke-linejoin="round"/><path d="M-0.8 2 L-0.8 5 L0.8 5 L0.8 2" fill="${lc.trunk}"/>`;
  } else if (kind === 'palm') {
    body = `<path d="M0 2 C1 -8 3 -16 6 -22" stroke="${lc.trunk}" stroke-width="${f2(2.6)}" fill="none" stroke-linecap="round"/><path d="M6 -22 C0 -25 -6 -23 -9 -18 M6 -22 C12 -26 17 -23 19 -18 M6 -22 C4 -28 8 -31 12 -30 M6 -22 C2 -20 -2 -15 -2 -11 M6 -22 C11 -19 13 -14 13 -10" stroke="${lc.tree}" stroke-width="${f2(2.4)}" fill="none" stroke-linecap="round"/>`;
  } else {
    body = `<path d="M0 2 L0 -7" stroke="${lc.trunk}" stroke-width="${f2(2.2)}" stroke-linecap="round"/><path d="M-9 -7 C-13 -14 -7 -23 0 -22 C7 -23 13 -14 9 -7 C7 -3 -7 -3 -9 -7 Z" fill="${lc.tree}" stroke="${INK}" stroke-width="${sw}" stroke-opacity="0.72" stroke-linejoin="round"/><path d="M-5 -14 C-4 -18 0 -19.5 3 -18" stroke="${lc.treeHi}" stroke-width="${f2(1.6)}" fill="none" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">${body}</g>`;
}

function cityRowMarkup(x0, x1, baseY, sc, rng, mode, rainy) {
  const bright = mode === 'day' || mode === 'golden';
  const wallC = bright ? (rainy ? '#CFC8C4' : '#F3E2C8') : mode === 'dusk' ? '#6B6A92' : '#3C4068';
  const roofC = bright ? (rainy ? '#8F7E8A' : '#D9826A') : mode === 'dusk' ? '#4E4A78' : '#2E3258';
  const lit = !bright || rainy;
  const winC = lit ? '#FFE285' : '#BFE3F5';
  let out = '';
  let x = x0;
  while (x < x1) {
    const w = (22 + rng() * 20) * sc;
    const h = (14 + rng() * 18) * sc;
    const roofH = (7 + rng() * 6) * sc;
    const top = baseY - h;
    out += `<rect x="${f1(x)}" y="${f1(top)}" width="${f1(w)}" height="${f1(h + 4)}" fill="${wallC}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.55"/>`;
    if (rng() < 0.62) {
      out += `<polygon points="${ptsAttr([[x - 1.5, top], [x + w / 2, top - roofH], [x + w + 1.5, top]])}" fill="${roofC}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.6" stroke-linejoin="round"/>`;
    } else {
      out += `<rect x="${f1(x - 1.2)}" y="${f1(top - 3)}" width="${f1(w + 2.4)}" height="3.4" fill="${roofC}" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.55"/>`;
    }
    if (rng() < 0.35) {
      out += `<rect x="${f1(x + w * 0.7)}" y="${f1(top - roofH * 0.9)}" width="${f1(3.4 * sc)}" height="${f1(roofH * 0.8)}" fill="${roofC}" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.5"/>`;
    }
    const wins = w > 30 * sc ? 2 : 1;
    for (let i = 0; i < wins; i += 1) {
      const wx = x + (w * (i + 1)) / (wins + 1) - 2 * sc;
      const wy = baseY - h * 0.64;
      if (lit) out += `<circle cx="${f1(wx + 2 * sc)}" cy="${f1(wy + 2.5 * sc)}" r="${f1(5.5 * sc)}" fill="#FFE285" fill-opacity="0.22"/>`;
      out += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(4 * sc)}" height="${f1(5 * sc)}" rx="0.6" fill="${winC}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.5"/>`;
    }
    x += w + (2 + rng() * 5) * sc;
  }
  return out;
}

function seaMarkup(region, landY, mode, rng, sc) {
  const bottom = region.y + region.h + 6;
  const seaC = { day: '#46B6E8', golden: '#E8A88A', dusk: '#2A4E84', night: '#18294F' }[mode];
  const seaFar = mixHex(seaC, '#FFFFFF', mode === 'day' ? 0.3 : 0.12);
  let out = `<rect x="${f1(region.x)}" y="${f1(landY)}" width="${f1(region.w)}" height="${f1(bottom - landY)}" fill="${seaC}"/>`;
  out += `<rect x="${f1(region.x)}" y="${f1(landY)}" width="${f1(region.w)}" height="${f1(Math.min(10, bottom - landY))}" fill="${seaFar}" fill-opacity="0.7"/>`;
  out += `<line x1="${f1(region.x)}" y1="${f1(landY)}" x2="${f1(region.x + region.w)}" y2="${f1(landY)}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.32"/>`;
  const count = clamp(Math.round(region.w / 60), 3, 18);
  for (let i = 0; i < count; i += 1) {
    const x = region.x + ((i + rng()) / count) * region.w;
    const y = landY + 6 + rng() * Math.max(6, bottom - landY - 12);
    const len = (8 + rng() * 14) * sc;
    out += `<g class="hcd-shimmer" style="animation-delay:-${f1(rng() * 3)}s"><line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + len)}" y2="${f1(y)}" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round" stroke-opacity="0.8"/></g>`;
  }
  return out;
}

function lighthouseMarkup(x, y, s, mode) {
  const glow = mode === 'dusk' || mode === 'night';
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">
    <path d="M-16 2 C-12 -5 12 -5 16 2 Z" fill="#8C8F9E" stroke="${INK}" stroke-width="1" stroke-opacity="0.7"/>
    <path d="M-5 -3 L-3.4 -30 L3.4 -30 L5 -3 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1.1"/>
    <path d="M-4.4 -12 L4.4 -12 L4.1 -17 L-4.1 -17 Z M-3.8 -22 L3.8 -22 L3.6 -26 L-3.6 -26 Z" fill="#E8707A"/>
    <rect x="-3.6" y="-35" width="7.2" height="5" fill="${glow ? '#FFE285' : '#FFF4C8'}" stroke="${INK}" stroke-width="1"/>
    <path d="M-4.6 -35 L0 -39 L4.6 -35 Z" fill="#E8707A" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    ${glow ? '<g class="hcd-shimmer"><circle cx="0" cy="-32.5" r="9" fill="#FFE285" fill-opacity="0.35"/></g>' : ''}
  </g>`;
}

function sailboatMarkup(x, y, s) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><g class="hcd-bob">
    <path d="M-9 0 L9 0 L6 4 L-6 4 Z" fill="#E8707A" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M0 -1 L0 -16 L8 -2 Z" fill="${CREAM_HI}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-1 -2 L-1 -12 L-7 -2 Z" fill="#FFF0C2" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
  </g></g>`;
}

function domesMarkup(x, y, s, mode) {
  const wall = mode === 'night' ? '#9AA4C8' : mode === 'dusk' ? '#D8D2EA' : CREAM_HI;
  const dome = mode === 'night' ? '#2C4A8A' : '#3B78C8';
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">
    <path d="M-40 4 C-34 -8 30 -10 40 4 Z" fill="#C9B79A" stroke="${INK}" stroke-width="1" stroke-opacity="0.6"/>
    <rect x="-26" y="-14" width="14" height="12" fill="${wall}" stroke="${INK}" stroke-width="0.9"/>
    <rect x="-10" y="-20" width="16" height="18" fill="${wall}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M-10 -20 A8 8 0 0 1 6 -20 Z" fill="${dome}" stroke="${INK}" stroke-width="0.9"/>
    <rect x="8" y="-11" width="13" height="10" fill="${wall}" stroke="${INK}" stroke-width="0.9"/>
    <rect x="-5" y="-12" width="3" height="5" fill="${dome}"/><rect x="12" y="-7" width="3" height="4" fill="${dome}"/>
  </g>`;
}

function towerMarkup(x, y, s, mode) {
  const col = mode === 'day' ? '#8F7A88' : mode === 'golden' ? '#9E6E78' : '#2C2F55';
  const lights = mode === 'dusk' || mode === 'night';
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">
    <path d="M-11 0 L-3 -46 L3 -46 L11 0 M-7 -17 L7 -17 M-4.6 -31 L4.6 -31 M0 -46 L0 -55 M-11 0 C-6 -8 6 -8 11 0" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>
    ${lights ? '<g class="hcd-shimmer"><circle cx="0" cy="-30" r="5" fill="#FFE285" fill-opacity="0.35"/><circle cx="0" cy="-54" r="2" fill="#FFE285"/></g>' : ''}
  </g>`;
}

function canalMarkup(region, landY, mode, rng) {
  const bottom = region.y + region.h + 6;
  const top = landY + (bottom - landY) * 0.45;
  const water = { day: '#7AC4BC', golden: '#9ED6D2', dusk: '#41707E', night: '#22424F' }[mode];
  let out = `<rect x="${f1(region.x)}" y="${f1(top)}" width="${f1(region.w)}" height="${f1(bottom - top)}" fill="${water}"/>`;
  out += `<line x1="${f1(region.x)}" y1="${f1(top)}" x2="${f1(region.x + region.w)}" y2="${f1(top)}" stroke="${INK}" stroke-width="1" stroke-opacity="0.4"/>`;
  for (let i = 0; i < 6; i += 1) {
    const x = region.x + rng() * region.w;
    const y = top + 4 + rng() * Math.max(4, bottom - top - 8);
    out += `<g class="hcd-shimmer" style="animation-delay:-${f1(rng() * 3)}s"><line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + 10)}" y2="${f1(y)}" stroke="${CREAM_HI}" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.7"/></g>`;
  }
  const bx = region.x + region.w * 0.5;
  out += `<path d="M${f1(bx - 34)} ${f1(top + 2)} Q${f1(bx)} ${f1(top - 20)} ${f1(bx + 34)} ${f1(top + 2)}" fill="none" stroke="${mode === 'night' ? '#8E8AB0' : '#E9D5BC'}" stroke-width="5"/>`;
  out += `<path d="M${f1(bx - 34)} ${f1(top + 2)} Q${f1(bx)} ${f1(top - 20)} ${f1(bx + 34)} ${f1(top + 2)}" fill="none" stroke="${INK}" stroke-width="1" stroke-opacity="0.6"/>`;
  return out;
}

function lanternMarkup(x, y, s, delay) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><g class="hcd-float" style="animation-delay:-${f1(delay)}s">
    <circle cx="0" cy="-1" r="10" fill="#FFD58A" fill-opacity="0.26"/>
    <path d="M0 -11 L0 -7" stroke="${INK}" stroke-width="0.9"/>
    <rect x="-4.6" y="-7" width="9.2" height="11.5" rx="4.2" fill="#F0745C" stroke="${INK}" stroke-width="1"/>
    <path d="M-4.2 -2.6 L4.2 -2.6 M-4.2 0.6 L4.2 0.6" stroke="#FFD58A" stroke-width="0.8" stroke-opacity="0.8"/>
    <rect x="-2.4" y="4.2" width="4.8" height="1.6" fill="#E5B25D" stroke="${INK}" stroke-width="0.6"/>
  </g></g>`;
}

function branchMarkup(bx, by, dir, len, kind, mode, delay) {
  const bright = mode === 'day' || mode === 'golden';
  const wood = bright ? '#7A5238' : '#3A3550';
  const blossom = kind === 'blossom' ? (bright ? '#FFB7CB' : '#B98AB0') : bright ? '#7FC266' : '#3F5E62';
  const blossomHi = kind === 'blossom' ? (bright ? '#FFE0EA' : '#D2A9C8') : bright ? '#A7DA86' : '#557A7C';
  const L = len;
  let clusters = '';
  const spots = [
    [L * 0.38, 2, 1.0],
    [L * 0.62, 6, 0.9],
    [L * 0.86, 12, 1.05],
    [L * 0.5, 16, 0.75],
  ];
  for (const [cx, cy, k] of spots) {
    if (kind === 'blossom') {
      clusters += `<g transform="translate(${f1(cx)} ${f1(cy)}) scale(${f2(k)})"><circle cx="-4" cy="-1" r="4.6" fill="${blossom}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.65"/><circle cx="3.5" cy="-3" r="4.2" fill="${blossom}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.65"/><circle cx="1" cy="3" r="4" fill="${blossomHi}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.65"/><circle cx="1" cy="3" r="0.9" fill="#E8707A"/><circle cx="-4" cy="-1" r="0.9" fill="#E8707A"/></g>`;
    } else {
      clusters += `<g transform="translate(${f1(cx)} ${f1(cy)}) scale(${f2(k)})"><path d="M-7 0 C-4 -5 3 -6 7 -1 C3 4 -4 4 -7 0 Z" fill="${blossom}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.65"/><path d="M-1 3 C2 0 7 1 9 5 C5 8 1 7 -1 3 Z" fill="${blossomHi}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.65"/></g>`;
    }
  }
  return `<g transform="translate(${f1(bx)} ${f1(by)}) scale(${dir < 0 ? -1 : 1} 1)"><g class="hcd-sway" style="animation-delay:-${f1(delay)}s">
    <path d="M0 0 C${f1(L * 0.3)} -6 ${f1(L * 0.6)} 10 ${f1(L)} 16" fill="none" stroke="${wood}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M${f1(L * 0.45)} 4 C${f1(L * 0.52)} 10 ${f1(L * 0.5)} 14 ${f1(L * 0.46)} 18" fill="none" stroke="${wood}" stroke-width="1.8" stroke-linecap="round"/>
    ${clusters}
  </g></g>`;
}

function rainMarkup(pid, region) {
  const x = region.x - 24;
  const y = region.y - 48;
  const w = region.w + 48;
  const h = region.h + 60;
  const defs = `<pattern id="${pid}-rain-n" width="16" height="40" patternUnits="userSpaceOnUse"><line x1="11" y1="6" x2="7" y2="16" stroke="#EAF4FB" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.62"/></pattern><pattern id="${pid}-rain-f" width="12" height="30" patternUnits="userSpaceOnUse"><line x1="8" y1="4" x2="5" y2="11.5" stroke="#DCE9F4" stroke-width="0.8" stroke-linecap="round" stroke-opacity="0.4"/></pattern>`;
  const body = `<g class="hcd-rain-layer"><rect class="hcd-rain-far" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${pid}-rain-f)"/><rect class="hcd-rain-near" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="url(#${pid}-rain-n)"/></g>`;
  return { defs, body };
}

function auroraMarkup(region, landY, mode) {
  const op = mode === 'day' ? 0.22 : mode === 'golden' ? 0.32 : 0.6;
  const top = region.y + (landY - region.y) * 0.12;
  const mid = region.y + (landY - region.y) * 0.4;
  const x0 = region.x - 20;
  const x1 = region.x + region.w + 20;
  const w = x1 - x0;
  const p = (t) => f1(x0 + w * t);
  const ribbon = (y, amp, col, delay) =>
    `<g class="hcd-aurora" style="animation-delay:-${delay}s"><path d="M${p(0)} ${f1(y)} Q${p(0.18)} ${f1(y - amp)} ${p(0.36)} ${f1(y)} T${p(0.72)} ${f1(y)} T${p(1)} ${f1(y - amp * 0.3)} L${p(1)} ${f1(y + amp * 1.1)} Q${p(0.8)} ${f1(y + amp * 1.6)} ${p(0.6)} ${f1(y + amp)} T${p(0.2)} ${f1(y + amp * 1.2)} T${p(0)} ${f1(y + amp * 0.9)} Z" fill="${col}" fill-opacity="${op}"/></g>`;
  return ribbon(top + 10, 14, '#7CF0CA', 0) + ribbon(mid, 10, '#C8A8F4', 5);
}

function mountainsMarkup(region, landY, sc, rng, lc, snowy) {
  const step = 90 * sc;
  let x = region.x - step * 0.5;
  let pts = [[x, landY + 4]];
  const caps = [];
  while (x < region.x + region.w + step) {
    const peakX = x + step * (0.4 + rng() * 0.2);
    const peakH = (44 + rng() * 34) * sc;
    pts.push([peakX, landY - peakH]);
    caps.push([peakX, landY - peakH, peakH]);
    x += step;
    pts.push([x, landY - peakH * (0.25 + rng() * 0.2)]);
  }
  pts.push([x, landY + 4]);
  let out = `<polygon points="${ptsAttr(pts)}" fill="${lc.rock}" stroke="${INK}" stroke-width="1" stroke-opacity="0.5" stroke-linejoin="round"/>`;
  if (snowy) {
    for (const [px, py, ph] of caps) {
      const k = ph * 0.32;
      out += `<polygon points="${ptsAttr([[px, py], [px + k * 0.62, py + k], [px + k * 0.2, py + k * 0.78], [px - k * 0.18, py + k * 0.95], [px - k * 0.62, py + k]])}" fill="${lc.snow}" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.4" stroke-linejoin="round"/>`;
    }
  }
  return out;
}

function buildOutdoorScene(o) {
  const { pid, region, landY, mode, sky, theme, sc, rng, primary, roomId, outdoor, cutouts } = o;
  const lc = landColors(theme, mode);
  const cpal = cloudPalette(theme, mode);
  const bottom = region.y + region.h + 8;
  const x0 = region.x - 12;
  const x1 = region.x + region.w + 12;
  let defs = '';
  let body = '';

  // Sky gradient (gentle 3-stop matte wash, padded beyond stops).
  const [c0, c1, c2] = skyColors(sky, mode);
  const gTop = outdoor ? Math.max(region.y, landY - 430) : region.y;
  const gBot = landY + 8;
  defs += `<linearGradient id="${pid}-grad" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(gTop)}" x2="0" y2="${f1(gBot)}"><stop offset="0" stop-color="${c0}"/><stop offset="0.58" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  body += `<rect class="hcd-sky-wash" x="${f1(region.x)}" y="${f1(region.y)}" width="${f1(region.w)}" height="${f1(region.h + 8)}" fill="url(#${pid}-grad)"/>`;

  // Stars (dusk/night, always faint for aurora themes after dusk).
  const starry = mode === 'night' || mode === 'dusk' || (theme.aurora && mode !== 'day');
  if (starry) {
    const base = outdoor ? (mode === 'night' ? 44 : 20) : mode === 'night' ? 12 : 6;
    const count = roomId === 'loft' ? base + 6 : base;
    let stars = '';
    for (let i = 0; i < count; i += 1) {
      const sx = region.x + rng() * region.w;
      const sy = region.y + rng() * Math.max(10, landY - region.y - 22);
      const animated = i % 2 === 0;
      const s = 0.55 + rng() * 0.55;
      stars += starMarkup(sx, sy, s, i % 3 === 0 ? '#FFE699' : '#FFF7D4', animated, rng() * 4, 2.6 + rng() * 2.6);
    }
    body += `<g class="hcd-stars">${stars}</g>`;
  }

  // Sun / moon.
  if (!theme.rain || mode === 'night' || mode === 'dusk') {
    if (mode === 'day') {
      body += sunMarkup(primary.x + primary.w * 0.76, primary.y + primary.h * 0.2, sc, mode);
    } else if (mode === 'golden') {
      body += sunMarkup(primary.x + primary.w * 0.36, landY - 6, sc, mode);
    } else {
      body += moonMarkup(primary.x + primary.w * 0.74, primary.y + primary.h * 0.24, sc * 0.95);
    }
  }

  if (theme.aurora) body += auroraMarkup(region, landY, mode);

  // Clouds (drifting slowly on inner fx groups).
  const cloudBase = clamp(Math.round(region.w / 110), 2, 10);
  const cloudCount = theme.rain ? cloudBase + 2 : mode === 'night' ? Math.ceil(cloudBase / 2) : cloudBase;
  let clouds = '';
  for (let i = 0; i < cloudCount; i += 1) {
    const cx = region.x + ((i + 0.2 + rng() * 0.6) / cloudCount) * region.w;
    const span = Math.max(12, landY - region.y);
    const cy = region.y + span * (theme.rain ? 0.06 + rng() * 0.3 : 0.08 + rng() * 0.38);
    const s = sc * (theme.rain ? 1.05 + rng() * 0.5 : 0.7 + rng() * 0.6);
    clouds += cloudMarkup(cx, cy, s, cpal, Math.floor(rng() * 2), 38 + rng() * 28, rng() * 40);
  }
  body += `<g class="hcd-clouds">${clouds}</g>`;

  // Land layers by theme.
  if (theme.land === 'sea') {
    body += `<path d="${hillsPath(x0, region.x + region.w * 0.42, landY + 1, 8 * sc, 90 * sc, rng, landY + 3)}" fill="${lc.far}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.35"/>`;
    body += seaMarkup(region, landY, mode, rng, sc);
    const extras = theme.extras || [];
    if (extras.includes('lighthouse')) body += lighthouseMarkup(primary.x + primary.w * 0.8, landY + 6 * sc, sc * 0.9, mode);
    if (extras.includes('domes')) body += domesMarkup(primary.x + primary.w * 0.2, landY + 4 * sc, sc * 0.9, mode);
    if (extras.includes('palm')) {
      const px = primary.x + primary.w * 0.16;
      body += `<path d="M${f1(px - 22 * sc)} ${f1(landY + 12 * sc)} C${f1(px - 10 * sc)} ${f1(landY + 2 * sc)} ${f1(px + 14 * sc)} ${f1(landY + 2 * sc)} ${f1(px + 26 * sc)} ${f1(landY + 12 * sc)} Z" fill="#F2DDB0" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.6"/>`;
      body += treeMarkup('palm', px, landY + 8 * sc, sc * 0.95, lc);
    }
    if (extras.includes('sailboat')) body += sailboatMarkup(primary.x + primary.w * 0.52, landY + Math.max(8, (bottom - landY) * 0.32), sc * 0.95);
  } else if (theme.land === 'alpine' || theme.land === 'fjord') {
    const snowy = true;
    const mlc = theme.land === 'fjord' ? { ...lc, rock: mixHex(lc.rock, '#2A3F6E', 0.55) } : lc;
    body += mountainsMarkup(region, landY - 2, sc, rng, mlc, snowy);
    const ground = theme.land === 'fjord' ? mixHex(lc.snow, '#9FB2D8', 0.3) : lc.back;
    body += `<path d="${hillsPath(x0, x1, landY + 6 * sc, 8 * sc, 140 * sc, rng, bottom)}" fill="${ground}" stroke="${INK}" stroke-width="1" stroke-opacity="0.45"/>`;
    const tcount = clamp(Math.round(region.w / (outdoor ? 34 : 26)), 3, 36);
    let trees = '';
    for (let i = 0; i < tcount; i += 1) {
      if (rng() < 0.35) continue;
      const tx = region.x + ((i + rng()) / tcount) * region.w;
      trees += treeMarkup('pine', tx, landY + 8 * sc + rng() * 4, sc * (0.8 + rng() * 0.45), lc);
    }
    body += trees;
  } else if (theme.land === 'city') {
    body += `<path d="${hillsPath(x0, x1, landY - 6 * sc, 10 * sc, 150 * sc, rng, bottom)}" fill="${lc.far}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.35"/>`;
    if ((theme.extras || []).includes('tower')) body += towerMarkup(primary.x + primary.w * 0.68, landY + 2, sc, mode);
    body += cityRowMarkup(x0, x1, landY + 8 * sc, sc, rng, mode, Boolean(theme.rain));
    body += `<rect x="${f1(x0)}" y="${f1(landY + 8 * sc)}" width="${f1(x1 - x0)}" height="${f1(Math.max(2, bottom - landY - 8 * sc))}" fill="${lc.fore}"/>`;
    body += `<line x1="${f1(x0)}" y1="${f1(landY + 8 * sc)}" x2="${f1(x1)}" y2="${f1(landY + 8 * sc)}" stroke="${INK}" stroke-width="1" stroke-opacity="0.45"/>`;
    if ((theme.extras || []).includes('canal')) body += canalMarkup(region, landY + 8 * sc, mode, rng);
  } else {
    body += `<path d="${hillsPath(x0, x1, landY - 4 * sc, 14 * sc, 150 * sc, rng, bottom)}" fill="${lc.far}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.35"/>`;
    body += `<path d="${hillsPath(x0, x1, landY + 6 * sc, 11 * sc, 120 * sc, rng, bottom)}" fill="${lc.back}" stroke="${INK}" stroke-width="1.1" stroke-opacity="0.55"/>`;
    const tkind = theme.trees || 'round';
    const tcount = clamp(Math.round(region.w / (outdoor ? 46 : 34)), 2, 30);
    let trees = '';
    for (let i = 0; i < tcount; i += 1) {
      if (rng() < 0.3) continue;
      const tx = region.x + ((i + rng()) / tcount) * region.w;
      trees += treeMarkup(tkind, tx, landY + 10 * sc + rng() * 3, sc * (0.75 + rng() * 0.45), lc);
    }
    body += trees;
    body += `<path d="${hillsPath(x0, x1, landY + 16 * sc, 8 * sc, 100 * sc, rng, bottom)}" fill="${lc.fore}" stroke="${INK}" stroke-width="1.2" stroke-opacity="0.6"/>`;
  }

  // Floating lanterns.
  if (theme.lanterns) {
    const n = outdoor ? 7 : clamp(cutouts.length * 2, 2, 5);
    let lanterns = '';
    for (let i = 0; i < n; i += 1) {
      const lx = outdoor ? region.x + 360 + rng() * 560 : primary.x + primary.w * (0.15 + 0.7 * ((i + rng() * 0.5) / n));
      const ly = landY - (14 + rng() * (outdoor ? 120 : Math.max(18, primary.h * 0.32))) * (outdoor ? 1 : 1);
      lanterns += lanternMarkup(lx, ly, sc * (0.75 + rng() * 0.35), rng() * 5);
    }
    body += lanterns;
  }

  // Branches peeking into frame (behind window cutouts, or garden corners).
  if (theme.branch && mode !== 'night') {
    if (outdoor) {
      body += branchMarkup(-16, -40, 1, 120, theme.branch, mode, 0);
      body += branchMarkup(416, -24, -1, 110, theme.branch, mode, 2.5);
    } else {
      cutouts.forEach((c, i) => {
        if (c.w < 50) return;
        const len = clamp(c.w * 0.5, 34, 74);
        body += branchMarkup(c.x - 8, c.y + c.h * 0.12, 1, len, theme.branch, mode, i * 1.7);
        if (c.w >= 130) body += branchMarkup(c.x + c.w + 8, c.y + c.h * 0.3, -1, len * 0.8, theme.branch, mode, i * 1.7 + 2.2);
      });
    }
  }

  // Falling sky petals.
  if (theme.petals && mode !== 'night') {
    const n = outdoor ? 9 : clamp(cutouts.length * 3, 3, 6);
    let petals = '';
    for (let i = 0; i < n; i += 1) {
      const px = outdoor ? region.x + 300 + rng() * 620 : primary.x + rng() * primary.w * 0.8;
      const py = outdoor ? -120 + rng() * 260 : primary.y + rng() * primary.h * 0.4;
      petals += `<g transform="translate(${f1(px)} ${f1(py)})"><g class="hcd-sky-petal" style="animation-delay:-${f1(rng() * 9)}s;animation-duration:${f1(8 + rng() * 4)}s"><path d="${PETAL_D}" fill="#FFC2D2" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.5"/></g></g>`;
    }
    body += petals;
  }

  // Rain streaks.
  if (theme.rain) {
    const rain = rainMarkup(pid, region);
    defs += rain.defs;
    body += rain.body;
  }

  // Periodic shooting star (loft after dusk, or any night sky).
  if (mode === 'night' || (roomId === 'loft' && mode === 'dusk')) {
    const sx = primary.x + primary.w * 0.86;
    const sy = primary.y + primary.h * 0.14;
    const cls = outdoor ? 'hcd-shooting-star' : 'hcd-shooting-star-sm';
    body += `<g transform="translate(${f1(sx)} ${f1(sy)})"><g class="${cls}"><path d="M0 0 L26 -13" stroke="#FFF7D4" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.85"/><path d="M8 -4 L26 -13" stroke="#FFFFFF" stroke-width="0.8" stroke-linecap="round"/><path d="${SPARK_D}" fill="#FFF7D4" transform="scale(0.7)"/></g></g>`;
  }

  return { defs, body };
}

export function renderRoomSkyLayer(roomId, skyId, lighting = 'day', uid = 'hcd', layout = null, opts = {}) {
  ensureRoomDynamicStyles();
  const shell = resolveRoomShellSpec(roomId, layout);
  const rid = shell.roomId;
  const mode = normalizeRoomLighting(lighting);
  const sky = resolveSkyId(skyId || shell.defaultSkyId);
  const theme = SKY_THEMES[sky] || SKY_THEMES.sky_meadow;
  const pid = `${uid}-${rid}-sky`;
  const rng = makeRng(hashStr(`${rid}|${sky}|${mode}`));
  const wrapOpen = `<g id="room-layer-sky" class="room-layer room-layer-sky sky-${sky} sky-theme-${theme.key}" data-sky-id="${escAttr(sky)}" data-lighting="${mode}" pointer-events="none">`;

  if (shell.isOutdoor) {
    const region = { x: BX, y: BY, w: BW, h: shell.horizonY + 4 - BY };
    const landY = Math.max(120, shell.parapetTopY - 20);
    const primary = { x: 40, y: -40, w: 320, h: 230 };
    const scene = buildOutdoorScene({ pid, region, landY, mode, sky, theme, sc: 1.15, rng, primary, roomId: rid, outdoor: true, cutouts: [] });
    return `${wrapOpen}<defs>${scene.defs}</defs>${scene.body}</g>`;
  }

  // Indoor: render the outdoor world only behind window cutouts (all candidate cutouts, so tier
  // upgrades that open new apertures never reveal an empty hole). The shell wall mask hides the rest.
  const spotTiers = opts?.spotTiers || null;
  const cutouts = spotTiers ? shell.windowCutouts.filter((c) => isCutoutActive(c, spotTiers)) : shell.windowCutouts;
  if (!cutouts.length) return `${wrapOpen}</g>`;
  const region = unionBox(cutouts, 14);
  const primary = largestCutout(cutouts);
  const landRatio = rid === 'loft' ? 0.9 : 0.7;
  const landY = region.y + 14 + (region.h - 28) * landRatio;
  const scene = buildOutdoorScene({ pid, region, landY, mode, sky, theme, sc: 0.8, rng, primary, roomId: rid, outdoor: false, cutouts });
  const clip = `<clipPath id="${pid}-clip">${cutouts.map((c) => cutoutShape(c, 10)).join('')}</clipPath>`;
  return `${wrapOpen}<defs>${clip}${scene.defs}</defs><g clip-path="url(#${pid}-clip)">${scene.body}</g></g>`;
}

// ============================================================================
// 4. LAYER 1: MASKED EMPTY SHELL + LIVE WALLPAPER & FLOORING (#room-layer-shell)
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
  return WALLPAPERS.find((w) => w.id === mapped) || WALLPAPERS[0];
}

function resolveFloor(floorId) {
  const mapped = FLOOR_ALIASES[floorId] || floorId;
  return FLOORINGS.find((f) => f.id === mapped) || FLOORINGS[0];
}

// All 20 wallpapers resolve to a distinct hand-painted surface style.
const WALL_STYLE_BY_ID = {
  wall_honey_plaster: 'wainscot-groove',
  wall_butter_gingham: 'gingham',
  wall_sage_botanical: 'botanical',
  wall_strawberry_cream: 'berry',
  wall_cottage_brick: 'brick',
  wall_matcha_stripe: 'stripe',
  wall_peach_shoji: 'shoji',
  wall_starry_midnight: 'starry',
  wall_lavender_toile: 'toile',
  wall_sunflower_tile: 'tile',
  wall_paris_bistro: 'wainscot-panel',
  wall_coastal_beadboard: 'beadboard',
  wall_kyoto_shoji: 'shoji-sakura',
  wall_chalet_timber: 'logs',
  wall_santorini_lime: 'wainscot-limewash',
  wall_nordic_spruce: 'spruce',
  wall_venice_stucco: 'wainscot-stucco',
  wall_seoul_hanok: 'hanok',
  wall_tuscany_lime: 'olive',
  wall_maldives_bamboo: 'bamboo',
};

const WALL_STYLE_BY_PATTERN = {
  wainscot: 'wainscot-groove',
  gingham: 'gingham',
  botanical: 'botanical',
  berry: 'berry',
  brick: 'brick',
  stripe: 'stripe',
  shoji: 'shoji',
  starry: 'starry',
};

// All 17 floorings resolve to a distinct small-scale surface style (18px plank pitch, 28x18 tiles).
const FLOOR_STYLE_BY_ID = {
  floor_warm_oak: 'oak',
  floor_terracotta_check: 'terracotta',
  floor_white_birch: 'birch',
  floor_mossy_cobble: 'cobble',
  floor_clover_lawn: 'clover',
  floor_starlit_slate: 'slate-glint',
  floor_rose_terrazzo: 'terrazzo',
  floor_paris_parquet: 'chevron',
  floor_beach_deck: 'deck',
  floor_tatami_weave: 'tatami',
  floor_chalet_pine: 'oak-wide',
  floor_aegean_mosaic: 'mosaic',
  floor_frost_cedar: 'birch-cool',
  floor_venice_brick: 'basketweave',
  floor_seoul_pavers: 'slate',
  floor_tuscany_terra: 'tuscan',
  floor_maldives_teak: 'deck-teak',
};

const FLOOR_STYLE_BY_PATTERN = {
  oak: 'oak',
  terracotta: 'terracotta',
  birch: 'birch',
  cobble: 'cobble',
  clover: 'clover',
  slate: 'slate',
};

function wallStyleOf(cfg) {
  return WALL_STYLE_BY_ID[cfg.id] || WALL_STYLE_BY_PATTERN[cfg.pattern] || 'wainscot-groove';
}

function floorStyleOf(cfg) {
  return FLOOR_STYLE_BY_ID[cfg.id] || FLOOR_STYLE_BY_PATTERN[cfg.pattern] || 'oak';
}

function pat(id, w, h, body, extra = '') {
  return `<pattern id="${id}" width="${f1(w)}" height="${f1(h)}" patternUnits="userSpaceOnUse"${extra}>${body}</pattern>`;
}

function plasterTile(p, s, dark) {
  const dot = dark ? CREAM_HI : GRAIN;
  const op = dark ? 0.07 : 0.1;
  return `<rect width="64" height="64" fill="${p}"/>
    <circle cx="9" cy="12" r="0.7" fill="${dot}" fill-opacity="${op}"/><circle cx="37" cy="7" r="0.6" fill="${dot}" fill-opacity="${op}"/>
    <circle cx="52" cy="29" r="0.75" fill="${dot}" fill-opacity="${op}"/><circle cx="21" cy="41" r="0.6" fill="${dot}" fill-opacity="${op}"/>
    <circle cx="45" cy="55" r="0.7" fill="${dot}" fill-opacity="${op}"/><circle cx="6" cy="58" r="0.55" fill="${dot}" fill-opacity="${op}"/>
    <path d="M14 26 q6 -1.4 12 0 M40 44 q5 1.2 10 0" stroke="${s}" stroke-width="1.2" stroke-opacity="0.18" fill="none" stroke-linecap="round"/>`;
}

function sprigMarkup(x, y, leaf, stem, flip) {
  const sx = flip ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${sx} 1)">
    <path d="M0 12 C1 5 2.5 -1 1.5 -11" stroke="${stem}" stroke-width="1" fill="none" stroke-linecap="round"/>
    <ellipse cx="-3.2" cy="4" rx="3.6" ry="1.7" transform="rotate(-28 -3.2 4)" fill="${leaf}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.4"/>
    <ellipse cx="4.6" cy="-0.5" rx="3.6" ry="1.7" transform="rotate(26 4.6 -0.5)" fill="${leaf}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.4"/>
    <ellipse cx="-2.2" cy="-5.5" rx="3.2" ry="1.5" transform="rotate(-36 -2.2 -5.5)" fill="${leaf}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.4"/>
  </g>`;
}

function buildWallpaperDefs(cfg, style, patId, dadoId, dadoTop = 180) {
  const dadoAnchor = ` x="0" y="${f1(dadoTop)}"`;
  const p = cfg.primary;
  const s = cfg.secondary;
  const t = cfg.trim;
  const dark = luminance(p) < 0.42;
  let tile = '';
  let dado = null;

  switch (style) {
    case 'wainscot-groove':
    case 'wainscot-panel':
    case 'wainscot-limewash':
    case 'wainscot-stucco': {
      if (style === 'wainscot-limewash') {
        tile = pat(patId, 120, 80, `<rect width="120" height="80" fill="${p}"/><ellipse cx="30" cy="22" rx="26" ry="7" fill="${s}" fill-opacity="0.1"/><ellipse cx="88" cy="58" rx="30" ry="8" fill="${s}" fill-opacity="0.08"/><path d="M8 46 q18 -3 36 0 M66 18 q16 2 32 0" stroke="${CREAM_HI}" stroke-width="2" stroke-opacity="0.5" fill="none" stroke-linecap="round"/>`);
      } else if (style === 'wainscot-stucco') {
        tile = pat(patId, 96, 96, `<rect width="96" height="96" fill="${p}"/><ellipse cx="22" cy="26" rx="18" ry="11" fill="${s}" fill-opacity="0.16"/><ellipse cx="70" cy="64" rx="22" ry="13" fill="${s}" fill-opacity="0.13"/><ellipse cx="74" cy="18" rx="9" ry="6" fill="${mixHex(p, '#FFFFFF', 0.5)}" fill-opacity="0.5"/><circle cx="40" cy="80" r="0.8" fill="${GRAIN}" fill-opacity="0.12"/>`);
      } else if (style === 'wainscot-panel') {
        tile = pat(patId, 40, 64, `<rect width="40" height="64" fill="${p}"/><line x1="0.5" y1="0" x2="0.5" y2="64" stroke="${s}" stroke-width="1" stroke-opacity="0.35"/><circle cx="20" cy="32" r="0.7" fill="${GRAIN}" fill-opacity="0.1"/>`);
      } else {
        tile = pat(patId, 64, 64, plasterTile(p, s, dark));
      }
      if (style === 'wainscot-panel' || style === 'wainscot-stucco') {
        dado = {
          style: 'panel',
          defs: pat(dadoId, 64, 70, `<rect width="64" height="70" fill="${s}"/><rect x="7" y="12" width="50" height="46" rx="2" fill="${mixHex(s, CREAM_HI, 0.18)}" stroke="${t}" stroke-width="1.4"/><rect x="7" y="12" width="50" height="46" rx="2" fill="none" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.35"/><path d="M8 13 L56 13" stroke="${CREAM_HI}" stroke-width="1" stroke-opacity="0.6"/>`, dadoAnchor),
        };
      } else if (style === 'wainscot-limewash') {
        dado = {
          style: 'plain',
          defs: pat(dadoId, 80, 70, `<rect width="80" height="70" fill="${s}"/><path d="M6 24 q20 -3 40 0 M30 50 q18 2 36 0" stroke="${CREAM_HI}" stroke-width="1.6" stroke-opacity="0.3" fill="none" stroke-linecap="round"/>`, dadoAnchor),
        };
      } else {
        dado = {
          style: 'groove',
          defs: pat(dadoId, 14, 70, `<rect width="14" height="70" fill="${s}"/><rect x="0" y="0" width="1.6" height="70" fill="${CREAM_HI}" fill-opacity="0.45"/><line x1="13.4" y1="0" x2="13.4" y2="70" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.32"/><path d="M5 18 q1.5 10 0 20" stroke="${GRAIN}" stroke-width="0.9" stroke-opacity="0.25" fill="none"/>`, dadoAnchor),
        };
      }
      break;
    }
    case 'gingham':
      tile = pat(patId, 28, 28, `<rect width="28" height="28" fill="${p}"/><rect x="0" y="0" width="14" height="28" fill="${s}" fill-opacity="0.42"/><rect x="0" y="0" width="28" height="14" fill="${s}" fill-opacity="0.42"/><line x1="7" y1="0" x2="7" y2="28" stroke="${GRAIN}" stroke-width="0.6" stroke-opacity="0.1"/><line x1="0" y1="21" x2="28" y2="21" stroke="${GRAIN}" stroke-width="0.6" stroke-opacity="0.1"/>`);
      break;
    case 'botanical':
    case 'olive': {
      const leaf = style === 'olive' ? mixHex('#9BAF7A', s, 0.15) : s;
      const stem = mixHex(style === 'olive' ? '#8FA06A' : s, INK, 0.35);
      const accent = style === 'olive'
        ? `<ellipse cx="60" cy="22" rx="2.6" ry="3.4" fill="${s}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.45"/><ellipse cx="18" cy="62" rx="2.6" ry="3.4" fill="${s}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.45"/>`
        : `<circle cx="60" cy="22" r="2.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.4"/><circle cx="60" cy="22" r="1.1" fill="#F3D27A"/><circle cx="18" cy="62" r="2.8" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.4"/><circle cx="18" cy="62" r="1.1" fill="#F3D27A"/>`;
      tile = pat(patId, 80, 80, `<rect width="80" height="80" fill="${p}"/>${sprigMarkup(20, 24, leaf, stem, false)}${sprigMarkup(60, 64, leaf, stem, true)}${accent}`);
      break;
    }
    case 'toile': {
      const stem = mixHex(s, INK, 0.3);
      const bloom = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 12 C0.6 4 0.6 -4 0 -12" stroke="${stem}" stroke-width="0.9" fill="none"/>${[-9, -5, -1, 3].map((yy, i) => `<ellipse cx="${i % 2 ? 1.6 : -1.6}" cy="${yy}" rx="2" ry="2.6" fill="${s}" stroke="${INK}" stroke-width="0.5" stroke-opacity="0.35"/>`).join('')}<ellipse cx="-3.5" cy="7" rx="3.2" ry="1.3" transform="rotate(-30 -3.5 7)" fill="${mixHex('#A9C79A', s, 0.2)}"/></g>`;
      tile = pat(patId, 96, 96, `<rect width="96" height="96" fill="${p}"/>${bloom(24, 30)}${bloom(72, 78)}<circle cx="70" cy="26" r="1.2" fill="${s}" fill-opacity="0.6"/><circle cx="26" cy="74" r="1.2" fill="${s}" fill-opacity="0.6"/>`);
      break;
    }
    case 'berry': {
      const berry = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 5 C-5 3 -5.5 -3 -3 -4 C-1.5 -4.8 1.5 -4.8 3 -4 C5.5 -3 5 3 0 5 Z" fill="${s}" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.55"/><path d="M-3 -4 L0 -6.5 L3 -4 L0 -3 Z" fill="#7FB26A" stroke="${INK}" stroke-width="0.5" stroke-opacity="0.45"/><circle cx="-1.4" cy="-0.6" r="0.45" fill="${CREAM_HI}"/><circle cx="1.5" cy="0.8" r="0.45" fill="${CREAM_HI}"/><circle cx="-0.2" cy="2.6" r="0.45" fill="${CREAM_HI}"/></g>`;
      tile = pat(patId, 48, 56, `<rect width="48" height="56" fill="${p}"/><rect x="11" y="0" width="1.5" height="56" fill="${s}" fill-opacity="0.32"/><rect x="35" y="0" width="1.5" height="56" fill="${s}" fill-opacity="0.32"/>${berry(24, 16)}${berry(0, 44)}${berry(48, 44)}`);
      break;
    }
    case 'brick':
      tile = pat(patId, 48, 24, `<rect width="48" height="24" fill="${p}"/>${[[1, 1, 22], [25, 1, 22], [-11, 13, 22], [13, 13, 22], [37, 13, 22]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="2" fill="${s}" fill-opacity="0.5" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.16"/><rect x="${x + 2}" y="${y + 1.2}" width="${w - 6}" height="1.2" rx="0.6" fill="${CREAM_HI}" fill-opacity="0.35"/>`).join('')}`);
      break;
    case 'logs':
      tile = pat(patId, 160, 22, `<rect width="160" height="22" fill="${mixHex(s, INK, 0.25)}"/><rect x="2" y="1.2" width="94" height="19.6" rx="9" fill="${s}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.45"/><rect x="98" y="1.2" width="60" height="19.6" rx="9" fill="${mixHex(s, p, 0.18)}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.45"/><path d="M8 4.5 L90 4.5 M104 4.5 L152 4.5" stroke="${CREAM_HI}" stroke-width="1.2" stroke-opacity="0.4" stroke-linecap="round"/><path d="M20 12 q20 -2 40 0 M112 14 q14 2 28 0" stroke="${GRAIN}" stroke-width="0.9" stroke-opacity="0.32" fill="none"/>`);
      break;
    case 'stripe':
      tile = pat(patId, 24, 24, `<rect width="24" height="24" fill="${p}"/><rect x="0" y="0" width="12" height="24" fill="${s}" fill-opacity="0.62"/><line x1="12.3" y1="0" x2="12.3" y2="24" stroke="${GRAIN}" stroke-width="0.6" stroke-opacity="0.12"/><line x1="18" y1="0" x2="18" y2="24" stroke="${s}" stroke-width="0.8" stroke-opacity="0.35"/>`);
      break;
    case 'beadboard':
      tile = pat(patId, 16, 16, `<rect width="16" height="16" fill="${p}"/><rect x="0" y="0" width="8" height="16" fill="${s}" fill-opacity="0.28"/><line x1="0.45" y1="0" x2="0.45" y2="16" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.22"/><line x1="1.6" y1="0" x2="1.6" y2="16" stroke="${CREAM_HI}" stroke-width="0.9" stroke-opacity="0.55"/><circle cx="8" cy="8" r="0.5" fill="${GRAIN}" fill-opacity="0.12"/>`);
      break;
    case 'bamboo': {
      const hz = (x, y) => `<rect x="${x}" y="${y}" width="16" height="16" fill="${p}"/><path d="M${x} ${y + 5.3} L${x + 16} ${y + 5.3} M${x} ${y + 10.7} L${x + 16} ${y + 10.7}" stroke="${t}" stroke-width="0.9" stroke-opacity="0.55"/><path d="M${x} ${y + 2.6} L${x + 16} ${y + 2.6}" stroke="${CREAM_HI}" stroke-width="0.8" stroke-opacity="0.5"/>`;
      const vt = (x, y) => `<rect x="${x}" y="${y}" width="16" height="16" fill="${mixHex(p, t, 0.16)}"/><path d="M${x + 5.3} ${y} L${x + 5.3} ${y + 16} M${x + 10.7} ${y} L${x + 10.7} ${y + 16}" stroke="${t}" stroke-width="0.9" stroke-opacity="0.55"/><line x1="${x + 8}" y1="${y}" x2="${x + 8}" y2="${y + 16}" stroke="${s}" stroke-width="1" stroke-opacity="0.45"/>`;
      tile = pat(patId, 32, 32, `${hz(0, 0)}${vt(16, 0)}${vt(0, 16)}${hz(16, 16)}<rect width="32" height="32" fill="none" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.18"/>`);
      break;
    }
    case 'shoji':
    case 'shoji-sakura': {
      const blossom = style === 'shoji-sakura'
        ? `<g transform="translate(36 46)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-2.4" rx="1.6" ry="2.4" transform="rotate(${a})" fill="${s}" stroke="${INK}" stroke-width="0.45" stroke-opacity="0.4"/>`).join('')}<circle r="0.9" fill="#E8707A"/></g>`
        : '';
      tile = pat(patId, 48, 64, `<rect width="48" height="64" fill="${p}"/><rect x="25" y="1" width="22" height="30" fill="${s}" fill-opacity="0.2"/><rect x="1" y="33" width="22" height="30" fill="${s}" fill-opacity="0.12"/>${blossom}<path d="M0 0 L48 0 M0 0 L0 64" stroke="${t}" stroke-width="2.2"/><path d="M24 0 L24 64 M0 32 L48 32" stroke="${t}" stroke-width="1.15"/><path d="M0 0.8 L48 0.8" stroke="${CREAM_HI}" stroke-width="0.6" stroke-opacity="0.5"/>`);
      break;
    }
    case 'hanok':
      tile = pat(patId, 36, 36, `<rect width="36" height="36" fill="${p}"/><rect x="1" y="1" width="16" height="16" fill="${s}" fill-opacity="0.16"/><rect x="19" y="19" width="16" height="16" fill="${s}" fill-opacity="0.16"/><path d="M0 0 L36 0 M0 0 L0 36" stroke="${t}" stroke-width="2.2"/><path d="M18 0 L18 36 M0 18 L36 18" stroke="${t}" stroke-width="1.1"/><path d="M9 18 L9 36 M27 0 L27 18" stroke="${t}" stroke-width="0.8" stroke-opacity="0.7"/>`);
      break;
    case 'starry': {
      const neb = mixHex(p, '#5A6496', 0.4);
      tile = pat(patId, 110, 110, `<rect width="110" height="110" fill="${p}"/><ellipse cx="72" cy="40" rx="34" ry="14" fill="${neb}" fill-opacity="0.25"/>${[[18, 22, 1], [62, 14, 0.7], [90, 66, 1.1], [34, 78, 0.8], [76, 96, 0.6]].map(([x, y, k]) => `<path d="${SPARK_D}" transform="translate(${x} ${y}) scale(${k})" fill="${s}"/>`).join('')}<circle cx="44" cy="40" r="0.8" fill="${CREAM_HI}" fill-opacity="0.75"/><circle cx="10" cy="56" r="0.7" fill="${CREAM_HI}" fill-opacity="0.6"/><circle cx="100" cy="24" r="0.8" fill="${CREAM_HI}" fill-opacity="0.7"/><circle cx="56" cy="102" r="0.7" fill="${CREAM_HI}" fill-opacity="0.6"/>`);
      break;
    }
    case 'spruce':
      tile = pat(patId, 36, 110, `<rect width="36" height="110" fill="${p}"/><rect x="18" y="0" width="18" height="110" fill="${mixHex(p, '#FFFFFF', 0.05)}"/><line x1="0.5" y1="0" x2="0.5" y2="110" stroke="${mixHex(p, INK, 0.5)}" stroke-width="1.1"/><line x1="1.7" y1="0" x2="1.7" y2="110" stroke="${mixHex(p, '#FFFFFF', 0.18)}" stroke-width="0.8"/><path d="${SPARK_D}" transform="translate(12 30) scale(0.55)" fill="${s}"/><path d="${SPARK_D}" transform="translate(27 82) scale(0.45)" fill="${s}"/><circle cx="26" cy="12" r="0.7" fill="${CREAM_HI}" fill-opacity="0.6"/>`);
      break;
    case 'tile': {
      const sun = (x, y) => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-3.4" rx="1.4" ry="2.2" transform="rotate(${a})" fill="#F7B733"/>`).join('')}<circle r="1.8" fill="#8A5A34"/></g>`;
      tile = pat(patId, 56, 56, `<rect width="56" height="56" fill="${t}" fill-opacity="0.35"/><rect x="1" y="1" width="26" height="26" rx="2" fill="${s}" fill-opacity="0.7"/><rect x="29" y="1" width="26" height="26" rx="2" fill="${p}"/><rect x="1" y="29" width="26" height="26" rx="2" fill="${p}"/><rect x="29" y="29" width="26" height="26" rx="2" fill="${s}" fill-opacity="0.7"/>${sun(14, 14)}${sun(42, 42)}<path d="M2 2.4 L26 2.4 M30 30.4 L54 30.4" stroke="${CREAM_HI}" stroke-width="1" stroke-opacity="0.55"/>`);
      break;
    }
    default:
      tile = pat(patId, 64, 64, plasterTile(p, s, dark));
  }
  return { defs: tile, dado, dark };
}

function floorPlanksTile(id, H, p, s, opts) {
  const rowH = 18;
  const boardW = opts.boardW;
  const tileW = boardW * 2;
  const tileH = rowH * 3;
  const shades = [p, s, mixHex(p, s, 0.5)];
  const offsets = [0, boardW * 0.5, boardW * 1.25];
  let body = '';
  for (let r = 0; r < 3; r += 1) {
    const y = r * rowH;
    body += `<rect x="0" y="${y}" width="${tileW}" height="${rowH}" fill="${shades[r]}"/>`;
    body += `<rect x="0" y="${y}" width="${tileW}" height="1.4" fill="${CREAM_HI}" fill-opacity="${opts.hiOp}"/>`;
    body += `<line x1="0" y1="${y + rowH - 0.6}" x2="${tileW}" y2="${y + rowH - 0.6}" stroke="${INK}" stroke-width="${opts.gapW}" stroke-opacity="${opts.seamOp}"/>`;
    for (const jx of [offsets[r] % tileW, (offsets[r] + boardW) % tileW]) {
      body += `<line x1="${f1(jx)}" y1="${y + 1}" x2="${f1(jx)}" y2="${y + rowH - 1}" stroke="${INK}" stroke-width="0.9" stroke-opacity="${f2(opts.seamOp * 0.9)}"/>`;
    }
    const gx = (offsets[r] + boardW * 0.3) % tileW;
    body += `<path d="M${f1(gx)} ${y + rowH * 0.55} q10 -2 22 0 M${f1((gx + boardW * 0.9) % tileW)} ${y + rowH * 0.4} q8 1.6 16 0" stroke="${GRAIN}" stroke-width="0.9" stroke-opacity="${opts.grainOp}" fill="none" stroke-linecap="round"/>`;
  }
  return pat(id, tileW, tileH, body, ` x="0" y="${f1(H)}"`);
}

function buildFloorDefs(cfg, style, id, H) {
  const p = cfg.primary;
  const s = cfg.secondary;
  const anchor = ` x="0" y="${f1(H)}"`;
  switch (style) {
    case 'oak':
      return floorPlanksTile(id, H, p, s, { boardW: 96, hiOp: 0.28, seamOp: 0.34, gapW: 0.9, grainOp: 0.3 });
    case 'oak-wide':
      return floorPlanksTile(id, H, p, s, { boardW: 120, hiOp: 0.22, seamOp: 0.4, gapW: 1, grainOp: 0.34 });
    case 'birch':
      return floorPlanksTile(id, H, p, s, { boardW: 72, hiOp: 0.4, seamOp: 0.18, gapW: 0.9, grainOp: 0.18 });
    case 'birch-cool':
      return floorPlanksTile(id, H, p, s, { boardW: 84, hiOp: 0.34, seamOp: 0.26, gapW: 0.9, grainOp: 0.22 });
    case 'deck':
      return floorPlanksTile(id, H, p, s, { boardW: 110, hiOp: 0.34, seamOp: 0.42, gapW: 1.6, grainOp: 0.22 });
    case 'deck-teak':
      return floorPlanksTile(id, H, p, s, { boardW: 132, hiOp: 0.3, seamOp: 0.46, gapW: 1.8, grainOp: 0.3 });
    case 'chevron':
      return pat(id, 36, 18, `<rect x="0" y="0" width="18" height="18" fill="${p}"/><rect x="18" y="0" width="18" height="18" fill="${s}"/><path d="M0 0 L18 9 L36 0 M0 9 L18 18 L36 9 M18 0 L18 18" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.32" fill="none"/><path d="M0 1.2 L18 10.2 L36 1.2" stroke="${CREAM_HI}" stroke-width="0.8" stroke-opacity="0.3" fill="none"/><path d="M6 6 q3 1 6 2.4 M24 13 q3 -1 6 -2.4" stroke="${GRAIN}" stroke-width="0.8" stroke-opacity="0.28" fill="none"/>`, anchor);
    case 'terracotta':
      return pat(id, 56, 36, `<rect width="56" height="36" fill="${mixHex(p, INK, 0.12)}"/><rect x="0.6" y="0.6" width="26.8" height="16.8" rx="1.2" fill="${p}"/><rect x="28.6" y="0.6" width="26.8" height="16.8" rx="1.2" fill="${s}"/><rect x="0.6" y="18.6" width="26.8" height="16.8" rx="1.2" fill="${s}"/><rect x="28.6" y="18.6" width="26.8" height="16.8" rx="1.2" fill="${p}"/><path d="M1.5 1.6 L27 1.6 M29.5 19.6 L55 19.6 M29.5 1.6 L55 1.6 M1.5 19.6 L27 19.6" stroke="${CREAM_HI}" stroke-width="0.9" stroke-opacity="0.35"/><path d="M0 18 L56 18 M28 0 L28 36" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.22"/>`, anchor);
    case 'tuscan':
      return pat(id, 56, 36, `<rect width="56" height="36" fill="${s}"/>${[[1, 1, 0], [29, 1, 0.12], [1, 19, 0.08], [29, 19, 0]].map(([x, y, k]) => `<rect x="${x}" y="${y}" width="26" height="16" rx="1.6" fill="${mixHex(p, INK, k)}" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.3"/><path d="M${x + 1.5} ${y + 1.4} L${x + 24} ${y + 1.4}" stroke="${CREAM_HI}" stroke-width="0.8" stroke-opacity="0.35"/>`).join('')}<circle cx="28" cy="18" r="1.4" fill="#8FB070" fill-opacity="0.75"/><circle cx="0" cy="0" r="1.2" fill="#8FB070" fill-opacity="0.7"/><circle cx="56" cy="36" r="1.2" fill="#8FB070" fill-opacity="0.7"/>`, anchor);
    case 'tatami': {
      const mat = (x, y) => {
        let weave = '';
        for (let wx = x + 3; wx < x + 72; wx += 3.6) weave += `M${f1(wx)} ${y + 3} L${f1(wx)} ${y + 33} `;
        return `<rect x="${x}" y="${y}" width="72" height="36" fill="${p}"/><path d="${weave}" stroke="${s}" stroke-width="0.8" stroke-opacity="0.55"/><rect x="${x}" y="${y}" width="72" height="2.6" fill="#4E3A2B"/><rect x="${x}" y="${y + 33.4}" width="72" height="2.6" fill="#4E3A2B"/><rect x="${x}" y="${y}" width="72" height="36" fill="none" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.35"/>`;
      };
      return pat(id, 144, 72, `${mat(0, 0)}${mat(72, 0)}${mat(-36, 36)}${mat(36, 36)}${mat(108, 36)}`, anchor);
    }
    case 'cobble':
      return pat(id, 56, 36, `<rect width="56" height="36" fill="${s}"/>${[[14, 9, 12, 7, 0], [42, 9, 11, 7.5, 0.06], [0, 27, 12, 7, 0.04], [56, 27, 12, 7, 0.04], [28, 27, 12, 7.5, 0]].map(([cx, cy, rx, ry, k]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${mixHex(p, INK, k)}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.38"/><path d="M${cx - rx * 0.6} ${cy - ry * 0.35} Q${cx} ${cy - ry * 0.9} ${cx + rx * 0.5} ${cy - ry * 0.45}" stroke="${CREAM_HI}" stroke-width="1" stroke-opacity="0.5" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="28" cy="2" r="1.2" fill="${mixHex(s, '#FFFFFF', 0.25)}"/>`, anchor);
    case 'clover': {
      const clover = (x, y) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="-2" r="2.2" fill="${s}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.45"/><circle cx="-2" cy="1" r="2.2" fill="${s}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.45"/><circle cx="2" cy="1" r="2.2" fill="${s}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.45"/></g>`;
      return pat(id, 48, 30, `<rect width="48" height="30" fill="${p}"/><path d="M4 8 l1 -4 M20 20 l-1 -4 M30 6 l1.2 -4 M42 22 l-1 -4 M8 26 l1 -3" stroke="${s}" stroke-width="1.1" stroke-linecap="round"/><path d="M14 4 l0.6 -3 M36 14 l0.8 -3" stroke="${mixHex(p, '#FFFFFF', 0.3)}" stroke-width="1" stroke-linecap="round"/>${clover(12, 12)}${clover(36, 25)}<circle cx="26" cy="27" r="1.3" fill="${CREAM_HI}"/><circle cx="26" cy="27" r="0.5" fill="#F3D27A"/>`, anchor);
    }
    case 'slate':
    case 'slate-glint': {
      const stones = [[1, 1, 26], [29, 1, 26], [-13, 19, 26], [15, 19, 26], [43, 19, 26]];
      const glint = style === 'slate-glint'
        ? `<path d="${SPARK_D}" transform="translate(12 8) scale(0.4)" fill="#FFE08A"/><path d="${SPARK_D}" transform="translate(40 27) scale(0.32)" fill="#FFE08A"/><circle cx="46" cy="7" r="0.6" fill="#FFE08A"/>`
        : '';
      return pat(id, 56, 36, `<rect width="56" height="36" fill="${s}"/>${stones.map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="16" rx="2.6" fill="${mixHex(p, i % 2 ? '#FFFFFF' : INK, 0.06)}" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.3"/><path d="M${x + 2} ${y + 1.5} L${x + w - 3} ${y + 1.5}" stroke="${CREAM_HI}" stroke-width="0.8" stroke-opacity="0.22"/>`).join('')}${glint}`, anchor);
    }
    case 'terrazzo': {
      const rng = makeRng(hashStr(cfg.id));
      let chips = '';
      const cols = [s, '#F2C58A', CREAM_HI, mixHex(s, INK, 0.2)];
      for (let i = 0; i < 26; i += 1) {
        const x = rng() * 84;
        const y = rng() * 54;
        const r = 0.8 + rng() * 1.6;
        chips += `<polygon points="${ptsAttr([[x - r, y], [x + r * 0.2, y - r * 0.9], [x + r, y + r * 0.2], [x - r * 0.1, y + r * 0.8]])}" fill="${cols[i % cols.length]}" fill-opacity="0.85"/>`;
      }
      return pat(id, 84, 54, `<rect width="84" height="54" fill="${p}"/>${chips}<path d="M0 0 L84 0 M0 18 L84 18 M0 36 L84 36 M0 0 L0 54 M28 0 L28 54 M56 0 L56 54" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.12"/>`, anchor);
    }
    case 'mosaic':
      return pat(id, 28, 18, `<rect width="28" height="18" fill="${CREAM_HI}"/><rect x="0.6" y="0.6" width="12.8" height="7.8" rx="0.8" fill="${p}"/><rect x="14.6" y="0.6" width="12.8" height="7.8" rx="0.8" fill="${s}"/><rect x="0.6" y="9.6" width="12.8" height="7.8" rx="0.8" fill="${s}"/><rect x="14.6" y="9.6" width="12.8" height="7.8" rx="0.8" fill="${p}"/><path d="M7 2.2 L10 4.5 L7 6.8 L4 4.5 Z M21 11.2 L24 13.5 L21 15.8 L18 13.5 Z" fill="${s}" fill-opacity="0.55"/><path d="M0 0 L28 0 M0 0 L0 18" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.2"/>`, anchor);
    case 'basketweave': {
      const hq = (x, y) => `<rect x="${x + 0.6}" y="${y + 0.6}" width="25.8" height="7.8" rx="1" fill="${p}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.3"/><rect x="${x + 0.6}" y="${y + 9.6}" width="25.8" height="7.8" rx="1" fill="${mixHex(p, INK, 0.07)}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.3"/>`;
      const vq = (x, y) => [0, 9, 18].map((dx, i) => `<rect x="${x + dx + 0.6}" y="${y + 0.6}" width="7.8" height="16.8" rx="1" fill="${mixHex(p, INK, i === 1 ? 0.08 : 0.02)}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.3"/>`).join('');
      return pat(id, 54, 36, `<rect width="54" height="36" fill="${s}"/>${hq(0, 0)}${vq(27, 0)}${vq(0, 18)}${hq(27, 18)}`, anchor);
    }
    default:
      return floorPlanksTile(id, H, p, s, { boardW: 96, hiOp: 0.28, seamOp: 0.34, gapW: 0.9, grainOp: 0.3 });
  }
}

function ceilingFramingMarkup(rid, shell, wall, pid) {
  const H = shell.horizonY;
  const C = shell.ceilingY;
  const soffitH = C - BY;
  let defs = '';
  let out = '';

  if (rid === 'loft') {
    const peakX = 200;
    const peakY = -60;
    const slope = 0.775;
    const footL = peakX - (H - peakY) / slope;
    const footR = peakX + (H - peakY) / slope;
    const ang = (Math.atan2(H - peakY, footL - peakX) * 180) / Math.PI;
    const pine = '#D7A86E';
    const pineDk = mixHex(pine, INK, 0.16);
    defs += pat(`${pid}-pine-l`, 400, 14, `<rect width="400" height="14" fill="${pine}"/><rect width="400" height="1.2" fill="${CREAM_HI}" fill-opacity="0.28"/><line x1="0" y1="13.4" x2="400" y2="13.4" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.3"/><line x1="140" y1="1" x2="140" y2="13" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.22"/><path d="M40 7 q14 -1.6 28 0 M220 6 q12 1.4 24 0" stroke="${GRAIN}" stroke-width="0.8" stroke-opacity="0.3" fill="none"/>`, ` patternTransform="rotate(${f2(ang - 180)})"`);
    defs += pat(`${pid}-pine-r`, 400, 14, `<rect width="400" height="14" fill="${mixHex(pine, INK, 0.06)}"/><rect width="400" height="1.2" fill="${CREAM_HI}" fill-opacity="0.22"/><line x1="0" y1="13.4" x2="400" y2="13.4" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.3"/><line x1="260" y1="1" x2="260" y2="13" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.22"/>`, ` patternTransform="rotate(${f2(180 - ang)})"`);
    out += `<polygon points="${ptsAttr([[BX, BY], [peakX, BY], [peakX, peakY], [footL, H], [BX, H]])}" fill="url(#${pid}-pine-l)"/>`;
    out += `<polygon points="${ptsAttr([[peakX, BY], [BX + BW, BY], [BX + BW, H], [footR, H], [peakX, peakY]])}" fill="url(#${pid}-pine-r)"/>`;
    // Collar tie + king post (drawn before rafters so rafters cap their ends).
    out += `<rect x="60" y="8" width="280" height="14" fill="${pineDk}" stroke="${INK}" stroke-width="1.6"/><rect x="60" y="8" width="280" height="2" fill="${CREAM_HI}" fill-opacity="0.32"/>`;
    out += `<rect x="194" y="${peakY}" width="12" height="${8 - peakY}" fill="${pineDk}" stroke="${INK}" stroke-width="1.6"/>`;
    const len = Math.hypot(footL - peakX, H - peakY);
    const nL = [(H - peakY) / len, (peakX - footL) / len];
    const t = 15;
    const rafter = (fx, nx, ny) => `<polygon points="${ptsAttr([[peakX, peakY], [fx, H], [fx + nx * t, H + ny * t], [peakX + nx * t, peakY + ny * t]])}" fill="${pineDk}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><line x1="${f1(peakX + nx * 2.5)}" y1="${f1(peakY + ny * 2.5)}" x2="${f1(fx + nx * 2.5)}" y2="${f1(H + ny * 2.5)}" stroke="${CREAM_HI}" stroke-width="1.1" stroke-opacity="0.32"/>`;
    out += rafter(footL, nL[0], nL[1]);
    out += rafter(footR, -nL[0], nL[1]);
    out += `<circle cx="${peakX}" cy="${peakY + 8}" r="3.4" fill="#B98656" stroke="${INK}" stroke-width="1.15"/>`;
    return { defs, markup: out };
  }

  const soffitBase = {
    bakery: mixHex(wall.primary, '#D9B48A', 0.45),
    living: mixHex(wall.primary, '#EAD7BE', 0.5),
    kitchen: mixHex(wall.primary, '#F4E6C8', 0.5),
    office: mixHex(wall.primary, '#F4F1E6', 0.55),
    bath: '#EBCB9C',
  }[rid] || mixHex(wall.primary, wall.trim, 0.3);
  const soffit = mixHex(soffitBase, INK, 0.06);
  out += `<rect x="${BX}" y="${BY}" width="${BW}" height="${f1(soffitH)}" fill="${soffit}"/>`;

  if (rid === 'bath') {
    let slats = '';
    for (let y = C - 8, i = 0; y > BY; y -= 8, i += 1) {
      slats += `<rect x="${BX}" y="${f1(y)}" width="${BW}" height="8" fill="${i % 2 ? '#E2BD8A' : '#F0D3A6'}"/><line x1="${BX}" y1="${f1(y + 7.6)}" x2="${BX + BW}" y2="${f1(y + 7.6)}" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.22"/>`;
    }
    out += slats;
    out += `<rect x="${BX}" y="${C - 7}" width="${BW}" height="10" fill="#E8C08C" stroke="${INK}" stroke-width="1.6"/><rect x="${BX}" y="${C - 7}" width="${BW}" height="1.6" fill="${CREAM_HI}" fill-opacity="0.45"/>`;
    return { defs, markup: out };
  }

  // Receding ceiling joist bands (perspective spacing widens upward for tall phones).
  const bandCol = rid === 'bakery' ? '#B98656' : rid === 'living' ? '#C9955E' : mixHex(soffit, INK, 0.1);
  const bandOp = rid === 'bakery' || rid === 'living' ? 1 : 0.55;
  [[C - 36, 8], [C - 86, 7], [C - 156, 6], [C - 248, 5]].forEach(([y, h]) => {
    if (y < BY) return;
    out += `<rect x="${BX}" y="${y}" width="${BW}" height="${h}" fill="${bandCol}" fill-opacity="${bandOp}"/><line x1="${BX}" y1="${y + h}" x2="${BX + BW}" y2="${y + h}" stroke="${INK}" stroke-width="0.9" stroke-opacity="${f2(0.35 * bandOp)}"/>`;
  });

  if (rid === 'bakery') {
    for (let x = -400; x <= 800; x += 100) {
      out += `<rect x="${x - 9}" y="${C - 30}" width="18" height="20" fill="#B07A4C" stroke="${INK}" stroke-width="1.15"/><circle cx="${x}" cy="${C - 20}" r="3.4" fill="none" stroke="${GRAIN}" stroke-width="0.8" stroke-opacity="0.45"/>`;
    }
    out += `<rect x="${BX}" y="${C - 12}" width="${BW}" height="16" fill="#C98F5A" stroke="${INK}" stroke-width="1.6"/><rect x="${BX}" y="${C - 12}" width="${BW}" height="2.2" fill="${CREAM_HI}" fill-opacity="0.35"/>`;
    out += `<path d="M-300 ${C - 4} q30 -2 60 0 M60 ${C - 5} q40 2 80 0 M300 ${C - 4} q36 -2 72 0 M620 ${C - 5} q30 2 60 0" stroke="${GRAIN}" stroke-width="0.9" stroke-opacity="0.35" fill="none"/>`;
    for (const x of [0, 400]) {
      out += `<path d="M${x - 10} ${C + 4} L${x + 10} ${C + 4} L${x} ${C + 18} Z" fill="#B07A4C" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
    }
  } else if (rid === 'living') {
    out += `<rect x="${BX}" y="${C - 6}" width="${BW}" height="10" fill="#C9955E" stroke="${INK}" stroke-width="1.6"/><rect x="${BX}" y="${C - 6}" width="${BW}" height="1.6" fill="${CREAM_HI}" fill-opacity="0.35"/>`;
  } else {
    const mold = rid === 'office' ? CREAM_HI : mixHex(wall.primary, '#FFFFFF', 0.4);
    out += `<rect x="${BX}" y="${C - 7}" width="${BW}" height="5" fill="${mixHex(mold, INK, 0.06)}"/><rect x="${BX}" y="${C - 2}" width="${BW}" height="5" fill="${mold}"/><line x1="${BX}" y1="${C - 7}" x2="${BX + BW}" y2="${C - 7}" stroke="${INK}" stroke-width="1.15"/><line x1="${BX}" y1="${C - 2}" x2="${BX + BW}" y2="${C - 2}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.45"/><line x1="${BX}" y1="${C + 3}" x2="${BX + BW}" y2="${C + 3}" stroke="${INK}" stroke-width="1.15"/>`;
  }
  return { defs, markup: out };
}

function gardenParapetMarkup(shell, patId) {
  const H = shell.horizonY;
  const P = shell.parapetTopY;
  const stone = '#E8DCC6';
  const stoneDk = mixHex(stone, INK, 0.12);
  let out = `<rect x="${BX}" y="${P}" width="${BW}" height="${H - P}" fill="url(#${patId})"/>`;
  out += `<rect x="${BX}" y="${P}" width="${BW}" height="${H - P}" fill="${INK}" fill-opacity="0.05"/>`;
  out += `<rect x="${BX}" y="${P - 7}" width="${BW}" height="9" fill="${stone}"/><rect x="${BX}" y="${P - 7}" width="${BW}" height="1.8" fill="${CREAM_HI}" fill-opacity="0.55"/>`;
  let joints = '';
  for (let x = BX + 22; x < BX + BW; x += 44) joints += `M${x} ${P - 6} L${x} ${P + 1} `;
  out += `<path d="${joints}" stroke="${INK}" stroke-width="0.9" stroke-opacity="0.35"/>`;
  out += `<line x1="${BX}" y1="${P - 7}" x2="${BX + BW}" y2="${P - 7}" stroke="${INK}" stroke-width="1.6"/><line x1="${BX}" y1="${P + 2}" x2="${BX + BW}" y2="${P + 2}" stroke="${INK}" stroke-width="1.15"/>`;
  for (const x of [-200, 0, 400, 600]) {
    out += `<rect x="${x - 10}" y="${P - 30}" width="20" height="${H - P + 30}" fill="${stone}" stroke="${INK}" stroke-width="1.6"/><rect x="${x + 2}" y="${P - 29}" width="7" height="${H - P + 28}" fill="${stoneDk}" fill-opacity="0.6"/><rect x="${x - 13}" y="${P - 37}" width="26" height="8" rx="1.5" fill="${stone}" stroke="${INK}" stroke-width="1.6"/><rect x="${x - 12}" y="${P - 36}" width="24" height="1.6" fill="${CREAM_HI}" fill-opacity="0.55"/><path d="M${x - 10} ${P - 6} L${x + 10} ${P - 6} M${x - 10} ${P + 14} L${x + 10} ${P + 14}" stroke="${INK}" stroke-width="0.8" stroke-opacity="0.3"/>`;
  }
  out += `<line x1="${BX}" y1="${H}" x2="${BX + BW}" y2="${H}" stroke="${INK}" stroke-width="1.6"/>`;
  return out;
}

export function renderRoomShellLayer(roomId, roomStyle = {}, lighting = 'day', uid = 'hcd', layout = null) {
  ensureRoomDynamicStyles();
  const shell = resolveRoomShellSpec(roomId, layout);
  const rid = shell.roomId;
  const mode = normalizeRoomLighting(lighting);
  const pid = `${uid}-${rid}`;
  const H = shell.horizonY;
  const style = roomStyle || {};

  const wall = resolveWall(style.previewWallId || style.wallId || shell.defaultWallId);
  const floor = resolveFloor(style.previewFloorId || style.floorId || shell.defaultFloorId);
  const isDefaultWall = wall.id === resolveWall(shell.defaultWallId).id;
  const isDefaultFloor = floor.id === resolveFloor(shell.defaultFloorId).id;
  const spotTiers = style.spotTiers || style.tiers || null;
  const active = shell.windowCutouts.filter((c) => isCutoutActive(c, spotTiers));

  const maskId = `${uid}-${rid}-wall-mask`;
  const wallPatId = `${pid}-wp`;
  const dadoPatId = `${pid}-wp-dado`;
  const floorPatId = `${pid}-fp`;
  const wallStyle = wallStyleOf(wall);
  const floorStyle = floorStyleOf(floor);
  const wp = buildWallpaperDefs(wall, wallStyle, wallPatId, dadoPatId, H - 70);
  const fpDefs = buildFloorDefs(floor, floorStyle, floorPatId, H);

  let defs = '';
  defs += wp.defs;
  if (wp.dado) defs += wp.dado.defs;
  defs += fpDefs;
  defs += pat(`${pid}-paper`, 46, 46, `<circle cx="6" cy="9" r="0.55" fill="${wp.dark ? CREAM_HI : GRAIN}" fill-opacity="${wp.dark ? 0.06 : 0.09}"/><circle cx="31" cy="4" r="0.5" fill="${wp.dark ? CREAM_HI : GRAIN}" fill-opacity="${wp.dark ? 0.06 : 0.08}"/><circle cx="40" cy="30" r="0.6" fill="${wp.dark ? CREAM_HI : GRAIN}" fill-opacity="${wp.dark ? 0.06 : 0.09}"/><circle cx="17" cy="38" r="0.5" fill="${wp.dark ? CREAM_HI : GRAIN}" fill-opacity="${wp.dark ? 0.05 : 0.08}"/>`);
  defs += `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="${BX}" y="${BY}" width="${BW}" height="${f1(H + 300)}"><rect x="${BX}" y="${BY}" width="${BW}" height="${f1(H + 300)}" fill="#FFFFFF"/>${active.map((c) => cutoutShape(c, 0, 'fill="#000000"')).join('')}</mask>`;
  defs += `<linearGradient id="${pid}-ao" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${INK}" stop-opacity="0"/><stop offset="0.5" stop-color="${INK}" stop-opacity="0.13"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient>`;
  defs += `<linearGradient id="${pid}-contact" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0.16"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient>`;
  defs += `<linearGradient id="${pid}-ceilshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0.1"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient>`;
  defs += `<linearGradient id="${pid}-floordepth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity="0.09"/></linearGradient>`;

  // Floor plane (single uninterrupted pattern anchored at (0, horizonY)).
  const floorH = BBOT - H;
  let floorMarkup = `<g class="room-shell-floor floor-${floor.id}" data-floor-style="${floorStyle}">
    <rect x="${BX}" y="${f1(H)}" width="${BW}" height="${f1(floorH)}" fill="url(#${floorPatId})"/>
    <rect x="${BX}" y="${f1(H + 60)}" width="${BW}" height="${f1(floorH - 60)}" fill="url(#${pid}-floordepth)"/>
  </g>`;

  // Wall plane (masked so window cutouts reveal Layer 0 live sky).
  let wallMarkup = '';
  let framingMarkup = '';
  if (shell.isOutdoor) {
    wallMarkup = `<g class="room-shell-wall wall-${wall.id}" data-wall-style="${wallStyle}" mask="url(#${maskId})">${gardenParapetMarkup(shell, wallPatId)}<rect x="${BX}" y="${f1(shell.parapetTopY)}" width="${BW}" height="${f1(H - shell.parapetTopY)}" fill="url(#${pid}-paper)"/></g>`;
  } else {
    const dadoTop = H - 70;
    let dado = '';
    if (wp.dado) {
      dado = `<rect x="${BX}" y="${f1(dadoTop)}" width="${BW}" height="70" fill="url(#${dadoPatId})"/><rect x="${BX}" y="${f1(dadoTop - 4)}" width="${BW}" height="6" fill="${mixHex(wall.trim, CREAM_HI, 0.35)}"/><rect x="${BX}" y="${f1(dadoTop - 4)}" width="${BW}" height="1.3" fill="${CREAM_HI}" fill-opacity="0.6"/><line x1="${BX}" y1="${f1(dadoTop - 4)}" x2="${BX + BW}" y2="${f1(dadoTop - 4)}" stroke="${INK}" stroke-width="1.15"/><line x1="${BX}" y1="${f1(dadoTop + 2)}" x2="${BX + BW}" y2="${f1(dadoTop + 2)}" stroke="${INK}" stroke-width="1.15"/>`;
    }
    const C = shell.ceilingY;
    wallMarkup = `<g class="room-shell-wall wall-${wall.id}" data-wall-style="${wallStyle}" mask="url(#${maskId})">
      <rect x="${BX}" y="${BY}" width="${BW}" height="${f1(H - BY)}" fill="url(#${wallPatId})"/>
      ${dado}
      <rect x="${BX}" y="${BY}" width="${BW}" height="${f1(H - BY)}" fill="url(#${pid}-paper)"/>
      <rect x="${BX}" y="${BY}" width="440" height="${f1(H - BY)}" fill="${INK}" fill-opacity="0.045"/>
      <rect x="400" y="${BY}" width="440" height="${f1(H - BY)}" fill="${INK}" fill-opacity="0.045"/>
      <rect x="-36" y="${f1(C)}" width="72" height="${f1(H - C)}" fill="url(#${pid}-ao)"/>
      <rect x="364" y="${f1(C)}" width="72" height="${f1(H - C)}" fill="url(#${pid}-ao)"/>
      <rect x="${BX}" y="${f1(C)}" width="${BW}" height="18" fill="url(#${pid}-ceilshade)"/>
    </g>`;
    const frame = ceilingFramingMarkup(rid, shell, wall, pid);
    defs += frame.defs;
    framingMarkup = `<g class="room-shell-framing framing-${rid}" mask="url(#${maskId})">${frame.markup}</g>`;
  }

  // Optional edge-feathered painted shell, only while BOTH surfaces are the room defaults.
  let shellArt = '';
  if (isDefaultWall && isDefaultFloor && shell.shellHref) {
    const imgMask = `${pid}-shell-art-mask`;
    defs += `<linearGradient id="${pid}-fx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.04" stop-color="#FFFFFF" stop-opacity="1"/><stop offset="0.96" stop-color="#FFFFFF" stop-opacity="1"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`;
    defs += `<linearGradient id="${pid}-fy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000000" stop-opacity="1"/><stop offset="0.07" stop-color="#000000" stop-opacity="0"/><stop offset="0.86" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="1"/></linearGradient>`;
    defs += `<mask id="${imgMask}" maskUnits="userSpaceOnUse" x="${BX}" y="${BY}" width="${BW}" height="${DYNAMIC_BLEED.h}"><rect x="-320" y="-126" width="1040" height="585" fill="url(#${pid}-fx)"/><rect x="-320" y="-126" width="1040" height="585" fill="url(#${pid}-fy)"/>${active.map((c) => cutoutShape(c, 2, 'fill="#000000"')).join('')}</mask>`;
    shellArt = `<image class="room-shell-art" href="${escAttr(shell.shellHref)}" x="-320" y="-126" width="1040" height="585" preserveAspectRatio="xMidYMid slice" opacity="0.45" mask="url(#${imgMask})"/>`;
  }

  // Baseboard (indoor) + floor contact shadow.
  const trim = wall.trim;
  const baseboard = shell.isOutdoor
    ? ''
    : `<g class="room-shell-baseboard">
        <rect x="${BX}" y="${f1(H - 8)}" width="${BW}" height="10" fill="${trim}"/>
        <rect x="${BX}" y="${f1(H - 8)}" width="${BW}" height="1.8" fill="${CREAM_HI}" fill-opacity="0.4"/>
        <line x1="${BX}" y1="${f1(H - 8)}" x2="${BX + BW}" y2="${f1(H - 8)}" stroke="${INK}" stroke-width="1.15"/>
        <line x1="${BX}" y1="${f1(H + 2)}" x2="${BX + BW}" y2="${f1(H + 2)}" stroke="${INK}" stroke-width="1.6"/>
      </g>`;
  const contact = `<rect class="room-shell-contact" x="${BX}" y="${f1(H + 2)}" width="${BW}" height="20" fill="url(#${pid}-contact)"/>`;

  return `<g id="room-layer-shell" class="room-layer room-layer-shell shell-${rid}" data-wall-id="${escAttr(wall.id)}" data-floor-id="${escAttr(floor.id)}" data-shell-art="${shellArt ? 'on' : 'off'}" data-lighting="${mode}" pointer-events="none">
    <defs>${defs}</defs>
    ${floorMarkup}
    ${wallMarkup}
    ${shellArt}
    ${framingMarkup}
    ${baseboard}
    ${contact}
  </g>`;
}

// ============================================================================
// 5. LAYER 3: VOLUMETRIC GOD RAYS, LIGHT SCATTERING & DUST MOTES (#room-layer-light)
// ============================================================================

const RAY_MODES = {
  day: { core: '#FFF9D2', patch: '#FFF7C2', scatter: 0.22, shaft: 0.42, patchOp: 0.16, slope: 0.6, glowK: 0.6 },
  golden: { core: '#FFD89A', patch: '#FFD08A', scatter: 0.3, shaft: 0.5, patchOp: 0.22, slope: 1.05, glowK: 0.85 },
  dusk: { core: '#FFE6C8', patch: '#F8DCC8', scatter: 0.12, shaft: 0.22, patchOp: 0.1, slope: 0.45, glowK: 1 },
  night: { core: '#F4E6D2', patch: '#EADCD0', scatter: 0.1, shaft: 0.2, patchOp: 0.09, slope: 0.35, glowK: 1 },
};

const LIGHT_SOURCES = {
  bakery: [
    { key: 'lamp-on', kind: 'lamp', x: 66, y: 98, r: 46 },
    { key: 'oven-open', kind: 'hearth', x: 341, y: 214, r: 54 },
  ],
  living: [
    { key: 'fireplace-on', kind: 'hearth', x: 354, y: 222, r: 66 },
    { key: 'lamp-on', kind: 'lamp', x: 98, y: 96, r: 42 },
  ],
  kitchen: [
    { key: 'oven-open', kind: 'hearth', x: 189, y: 226, r: 52 },
    { key: 'fridge-open', kind: 'cool', x: 63, y: 214, r: 46 },
  ],
  office: [
    { key: 'lamp-on', kind: 'lamp', x: 126, y: 104, r: 40 },
    { key: 'lamp-on', kind: 'lamp', x: 274, y: 104, r: 40 },
    { key: 'lamp-on', kind: 'amber', x: 50, y: 330, r: 34, noCone: true },
  ],
  garden: [{ key: 'lantern-on', kind: 'lantern', x: 352, y: 262, r: 28, noCone: true }],
  loft: [{ key: 'lamp-on', kind: 'projector', x: 333, y: 206, r: 58 }],
  bath: [
    { key: 'lamp-on', kind: 'lamp', x: 93, y: 150, r: 48 },
    { key: 'candles-on', kind: 'candle', x: 370, y: 128, r: 30 },
  ],
};

const GLOW_COLORS = {
  lamp: ['#FFE898', '#FFD27A'],
  hearth: ['#FFB347', '#FF9A4C'],
  cool: ['#E4F8FF', '#B9E6FF'],
  amber: ['#FFC873', '#FFB347'],
  lantern: ['#FFE08A', '#FFC86A'],
  projector: ['#FFF0B0', '#C9B8FF'],
  candle: ['#FFE6A0', '#FFC56E'],
};

function beamGeometry(c, H, sign, slope) {
  const ax = c.x + 3;
  const aw = Math.max(8, c.w - 6);
  const ay = c.y + 4;
  const ah = Math.max(8, c.h - 6);
  const y1 = H + 6;
  const depth = clamp(ah * 0.8, 54, 108);
  const y2 = y1 + depth;
  const sn = sign * slope * 16;
  const sf = sign * slope * (16 + depth * 1.3);
  const spread = aw * 0.1;
  const cx = ax + aw / 2;
  const farX = (x) => x + sf + ((x - cx) / (aw / 2)) * spread;
  const win = (x0, x1, pad = 0) => [[x0, ay - pad], [x1, ay - pad], [x1, ay + ah], [x0, ay + ah]];
  const patchQuad = (x0, x1) => [[x0 + sn, y1], [x1 + sn, y1], [farX(x1), y2], [farX(x0), y2]];
  const single = c.type === 'circle' || aw < 40;
  const shafts = single
    ? [convexHull([...win(ax + aw * 0.2, ax + aw * 0.8), ...patchQuad(ax + aw * 0.2, ax + aw * 0.8)])]
    : [
        convexHull([...win(ax + aw * 0.06, cx - 3), ...patchQuad(ax + aw * 0.06, cx - 3)]),
        convexHull([...win(cx + 3, ax + aw * 0.94), ...patchQuad(cx + 3, ax + aw * 0.94)]),
      ];
  const tMid = 0.48;
  const nl = [ax + sn, y1];
  const nr = [ax + aw + sn, y1];
  const fl = [farX(ax), y2];
  const fr = [farX(ax + aw), y2];
  const at = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const ml = at(nl, fl, tMid);
  const mr = at(nr, fr, tMid);
  const ml2 = at(nl, fl, tMid + 0.05);
  const mr2 = at(nr, fr, tMid + 0.05);
  return {
    ax,
    aw,
    ay,
    ah,
    cx,
    y1,
    y2,
    sn,
    sf,
    single,
    outer: convexHull([...win(ax - 4, ax + aw + 4, 4), ...patchQuad(ax - 6, ax + aw + 6)]),
    shafts,
    patch: patchQuad(ax, ax + aw),
    mullionBar: single ? null : [[cx - 2 + sn, y1], [cx + 2 + sn, y1], [farX(cx + 2), y2], [farX(cx - 2), y2]],
    transomBar: [ml, mr, mr2, ml2],
  };
}

function moteMarkup(x, y, cls, delay) {
  return `<g transform="translate(${f1(x)} ${f1(y)})"><g class="godray-mote ${cls}" style="animation-delay:-${f1(delay)}s"><circle r="4" fill="#FFE694" fill-opacity="0.22"/><circle r="1.7" fill="#FFFBE4"/></g></g>`;
}

function petalMarkup(x, y, dir, color, delay, dur) {
  return `<g transform="translate(${f1(x)} ${f1(y)})"><g class="breeze-petal${dir < 0 ? ' breeze-petal-l' : ''}" style="animation-delay:-${f1(delay)}s;animation-duration:${f1(dur)}s"><path d="M0 -3.4 C2.8 -2.6 3 1.8 0 3.4 C-3 1.8 -2.8 -2.6 0 -3.4 Z" fill="${color}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.45"/><path d="M0 -2.4 L0 2" stroke="${CREAM_HI}" stroke-width="0.6" stroke-opacity="0.6"/></g></g>`;
}

function glowSourceMarkup(src, pid, H, mode) {
  const rm = RAY_MODES[mode] || RAY_MODES.day;
  const k = rm.glowK;
  const [c0, c1] = GLOW_COLORS[src.kind] || GLOW_COLORS.lamp;
  const gid = `${pid}-glow-${src.kind}`;
  const flicker = src.kind === 'hearth' || src.kind === 'candle' || src.kind === 'lantern';
  let inner = `<circle cx="${f1(src.x)}" cy="${f1(src.y)}" r="${f1(src.r)}" fill="url(#${gid})" opacity="${f2(clamp(0.85 * k + 0.15, 0, 1))}"/>`;
  if (!src.noCone) {
    const fy = H + 20;
    const halfTop = src.r * 0.22;
    const halfBot = src.r * 0.95;
    inner += `<polygon points="${ptsAttr([[src.x - halfTop, src.y + src.r * 0.2], [src.x + halfTop, src.y + src.r * 0.2], [src.x + halfBot, fy], [src.x - halfBot, fy]])}" fill="${c0}" fill-opacity="${f2(0.09 * k + 0.03)}"/>`;
    inner += `<ellipse cx="${f1(src.x)}" cy="${f1(fy)}" rx="${f1(src.r * 1.1)}" ry="12" fill="${c1}" fill-opacity="${f2(0.12 * k + 0.04)}"/>`;
  }
  if (src.kind === 'projector') {
    let stars = '';
    const rng = makeRng(hashStr(`${pid}-projector`));
    for (let i = 0; i < 16; i += 1) {
      const sx = 60 + rng() * 280;
      const sy = -30 + rng() * 170;
      stars += `<path d="${SPARK_D}" transform="translate(${f1(sx)} ${f1(sy)}) scale(${f2(0.35 + rng() * 0.4)})" fill="${i % 3 ? '#FFF0B0' : '#D9CCFF'}" fill-opacity="0.85"/>`;
    }
    inner += `<g class="hcd-projector">${stars}</g>`;
  }
  const body = flicker ? `<g class="hcd-flicker">${inner}</g>` : inner;
  return `<g class="hcd-glow hcd-glow-${src.key} glow-kind-${src.kind}">${body}</g>`;
}

function glowDefs(pid, kinds) {
  return [...kinds]
    .map((kind) => {
      const [c0, c1] = GLOW_COLORS[kind] || GLOW_COLORS.lamp;
      return `<radialGradient id="${pid}-glow-${kind}"><stop offset="0" stop-color="${c0}" stop-opacity="0.55"/><stop offset="0.45" stop-color="${c1}" stop-opacity="0.22"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>`;
    })
    .join('');
}

export function renderVolumetricLightLayer(roomId, lighting = 'day', uid = 'hcd', layout = null, opts = {}) {
  ensureRoomDynamicStyles();
  const shell = resolveRoomShellSpec(roomId, layout);
  const rid = shell.roomId;
  const mode = normalizeRoomLighting(lighting);
  const rm = RAY_MODES[mode];
  const pid = `${uid}-${rid}-light`;
  const H = shell.horizonY;
  const rng = makeRng(hashStr(`${rid}|light|${mode}`));
  const spotTiers = opts?.spotTiers || opts?.roomStyle?.spotTiers || null;
  const cutouts = shell.windowCutouts.filter((c) => isCutoutActive(c, spotTiers));

  let defs = '';
  let rays = '';
  let motes = '';
  let petals = '';
  let extra = '';
  const corridors = [];

  if (shell.isOutdoor) {
    // Broad diagonal sun shafts from the open sky + dappled pergola sunbars on the terrace.
    if (mode !== 'night') {
      defs += `<linearGradient id="${pid}-shaft" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="160" y2="330"><stop offset="0" stop-color="${rm.core}" stop-opacity="0.55"/><stop offset="0.6" stop-color="${rm.core}" stop-opacity="0.22"/><stop offset="1" stop-color="${rm.core}" stop-opacity="0"/></linearGradient>`;
      const shaftOp = mode === 'dusk' ? 0.08 : mode === 'golden' ? 0.2 : 0.14;
      for (let i = 0; i < 4; i += 1) {
        const x0 = -280 + i * 170;
        const w = 46 + (i % 2) * 22;
        const poly = [[x0, -300], [x0 + w, -300], [x0 + w + 300, 330], [x0 + 300, 330]];
        rays += `<g class="godray-shaft" style="animation-delay:-${f1(i * 1.7)}s"><polygon points="${ptsAttr(poly)}" fill="url(#${pid}-shaft)" fill-opacity="${f2(shaftOp)}"/></g>`;
        corridors.push({ a: [x0 + w / 2 + 150, 40], b: [x0 + w / 2 + 260, 270], half: w * 0.4 });
      }
      const barOp = mode === 'golden' ? 0.14 : mode === 'dusk' ? 0.05 : 0.1;
      let bars = '';
      for (let i = 0; i < 8; i += 1) {
        const bx = -90 + i * 84;
        bars += `<polygon points="${ptsAttr([[bx, H + 14], [bx + 34, H + 14], [bx + 98, H + 172], [bx + 58, H + 172]])}" fill="${rm.patch}" fill-opacity="${f2(barOp)}"/>`;
      }
      rays += `<g class="garden-pergola-sunbars">${bars}</g>`;
    } else {
      corridors.push({ a: [120, 120], b: [300, 300], half: 60 });
    }
    // Pergola festoon bulb halos (lanternOn).
    let bulbs = '';
    for (let x = 40, i = 0; x <= 360; x += 46, i += 1) {
      const y = 74 + Math.sin(i * 1.3) * 5;
      bulbs += `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#FFE08A" fill-opacity="0.22"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.4" fill="#FFE9A0" stroke="${INK}" stroke-width="0.8"/>`;
    }
    extra += `<g class="hcd-glow hcd-glow-lantern-on glow-kind-festoon"><g class="hcd-flicker">${bulbs}</g></g>`;
    // Fireflies at golden / dusk / night.
    if (mode !== 'day') {
      let flies = '';
      for (let i = 0; i < 8; i += 1) {
        const fx = 30 + rng() * 340;
        const fy = 150 + rng() * 180;
        flies += `<g transform="translate(${f1(fx)} ${f1(fy)})"><g class="hcd-firefly" style="animation-delay:-${f1(rng() * 7)}s;animation-duration:${f1(6 + rng() * 3)}s"><circle r="6" fill="#FFE488" fill-opacity="0.32"/><circle r="2.1" fill="#FFF9C4"/></g></g>`;
      }
      extra += `<g class="garden-fireflies">${flies}</g>`;
    }
    // Ambient drifting garden petals (always on, gentle) + denser breeze emitter.
    let ambient = '';
    for (let i = 0; i < 5; i += 1) {
      const px = 40 + rng() * 320;
      const py = 40 + rng() * 140;
      ambient += `<g transform="translate(${f1(px)} ${f1(py)})"><g class="hcd-ambient-petal" style="animation-delay:-${f1(rng() * 9)}s;animation-duration:${f1(9 + rng() * 4)}s"><path d="${PETAL_D}" fill="${i % 2 ? '#CDB5F7' : '#FFADBF'}" stroke="${INK}" stroke-width="0.6" stroke-opacity="0.4"/></g></g>`;
    }
    extra += `<g class="garden-ambient-petals">${ambient}</g>`;
    for (let i = 0; i < 10; i += 1) {
      petals += petalMarkup(-60 + rng() * 260, -20 + rng() * 140, 1, ['#FFB7C9', '#FFD3DF', '#CDB5F7', '#F7A1B5'][i % 4], rng() * 8, 7 + rng() * 3);
    }
  } else if (cutouts.length) {
    const primary = largestCutout(cutouts);
    const sign = primary.x + primary.w / 2 > 220 ? -1 : 1;
    const slope = rid === 'loft' ? rm.slope * 0.45 : rm.slope;
    cutouts.forEach((c, i) => {
      const g = beamGeometry(c, H, sign, slope);
      const gid = `${pid}-g${i}`;
      defs += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(g.cx)}" y1="${f1(g.ay)}" x2="${f1(g.cx + g.sf)}" y2="${f1(g.y2)}"><stop offset="0" stop-color="${rm.core}" stop-opacity="0.9"/><stop offset="0.55" stop-color="${rm.core}" stop-opacity="0.5"/><stop offset="1" stop-color="${rm.core}" stop-opacity="0.12"/></linearGradient>`;
      const sizeK = clamp((c.w * c.h) / (primary.w * primary.h), 0.45, 1);
      rays += `<g class="god-ray-beam beam-${escAttr(c.id)}">`;
      rays += `<polygon class="god-ray-scatter" points="${ptsAttr(g.outer)}" fill="url(#${gid})" fill-opacity="${f2(rm.scatter * sizeK)}"/>`;
      g.shafts.forEach((shaft, si) => {
        rays += `<g class="godray-shaft" style="animation-delay:-${f1(si * 2.3 + i)}s"><polygon points="${ptsAttr(shaft)}" fill="url(#${gid})" fill-opacity="${f2(rm.shaft * sizeK)}"/></g>`;
      });
      rays += `<polygon class="god-ray-patch" points="${ptsAttr(g.patch)}" fill="${rm.patch}" fill-opacity="${f2(rm.patchOp * (0.6 + sizeK * 0.4))}"/>`;
      if (g.mullionBar) rays += `<polygon points="${ptsAttr(g.mullionBar)}" fill="${GRAIN}" fill-opacity="0.07"/>`;
      rays += `<polygon points="${ptsAttr(g.transomBar)}" fill="${GRAIN}" fill-opacity="0.06"/>`;
      rays += `</g>`;
      corridors.push({ a: [g.cx, g.ay + g.ah * 0.5], b: [g.cx + (g.sn + g.sf) / 2, (g.y1 + g.y2) / 2], half: g.aw * 0.32, weight: sizeK });
    });
    // Breeze petals launch from the primary window toward room center.
    const pc = { x: primary.x + primary.w * 0.5, y: primary.y + primary.h * 0.55 };
    const petalCols = ['#FFB7C9', '#FFD3DF', '#F7A1B5', '#CDE8A6'];
    for (let i = 0; i < 8; i += 1) {
      petals += petalMarkup(pc.x + (rng() - 0.5) * primary.w * 0.7, pc.y + (rng() - 0.5) * primary.h * 0.5, sign, petalCols[i % 4], rng() * 8, 7 + rng() * 3);
    }
  }

  // Light-scattering dust motes placed inside beam corridors (6 to 8, zero blur).
  if (!corridors.length) corridors.push({ a: [200, 120], b: [200, 300], half: 50 });
  const moteCount = 6 + Math.floor(rng() * 3);
  const moteCls = ['godray-mote-a', 'godray-mote-b', 'godray-mote-c'];
  for (let i = 0; i < moteCount; i += 1) {
    const cor = corridors[i % corridors.length];
    const t = 0.18 + rng() * 0.66;
    const px = lerp(cor.a[0], cor.b[0], t) + (rng() - 0.5) * cor.half * 2 * (1 - t * 0.3);
    const py = lerp(cor.a[1], cor.b[1], t) + (rng() - 0.5) * 10;
    motes += moteMarkup(px, py, moteCls[i % 3], rng() * 12);
  }

  // Lamp / hearth / oven / fridge / candle bounce cones (driven by svg[data-fx-*]).
  const sources = LIGHT_SOURCES[rid] || [];
  const kinds = new Set(sources.map((s) => s.kind));
  defs += glowDefs(pid, kinds);
  let glows = sources.map((src) => glowSourceMarkup(src, pid, H, mode)).join('');
  if (rid === 'loft') {
    // Eave fairy-bulb halos along both rafters (lampOn).
    let bulbs = '';
    const peakX = 200;
    const peakY = -60;
    const footL = peakX - (H - peakY) / 0.775;
    for (let i = 1; i <= 7; i += 1) {
      const t = i / 8;
      const lx = lerp(peakX, footL, t);
      const ly = lerp(peakY, H, t) + 20;
      const rx = 400 - lx;
      bulbs += `<circle cx="${f1(lx)}" cy="${f1(ly)}" r="8" fill="#FFE08A" fill-opacity="0.24"/><circle cx="${f1(lx)}" cy="${f1(ly)}" r="2" fill="#FFF1B8" stroke="${INK}" stroke-width="0.7"/><circle cx="${f1(rx)}" cy="${f1(ly)}" r="8" fill="#FFE08A" fill-opacity="0.24"/><circle cx="${f1(rx)}" cy="${f1(ly)}" r="2" fill="#FFF1B8" stroke="${INK}" stroke-width="0.7"/>`;
    }
    glows += `<g class="hcd-glow hcd-glow-lamp-on glow-kind-fairy">${bulbs}</g>`;
  }

  return `<g id="room-layer-light" class="room-layer room-layer-light light-${rid}" data-lighting="${mode}" pointer-events="none">
    <defs>${defs}</defs>
    <g class="god-ray-group">${rays}</g>
    <g class="godray-motes">${motes}</g>
    <g class="room-light-sources">${glows}</g>
    ${extra}
    <g class="breeze-petal-emitter">${petals}</g>
  </g>`;
}
