// Honeycrumb Nook v26: Rich Semi-Realistic Cel-Vector Furnishings, Side-Wing Architectural
// Extensions, Ceiling Chandeliers, Heirloom Woven Rugs & Living-Home Storytelling Props (All 7 Rooms).
// Strict Rules: Pure printable ASCII only (ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis).
// Thermal Rule: 100% static SVG gradients + GPU opacity/transform only (zero blur/raster churn).
// GPU Rule: Never animate CSS transform on an SVG <g> that has an inline transform="..." attribute.

const INK = '#3B2820';
const GRAIN = '#6E5041';
const CREAM_HI = '#FFFDF7';

const SW_OUT = '1.55';
const SW_IN = '1.1';
const SW_FINE = '0.85';

const VALID_ROOMS = new Set(['bakery', 'living', 'kitchen', 'office', 'garden', 'loft', 'bath']);

// 8-color cozy pastel/ink gouache palette for the 16x16 shared Office easel (indices '0'..'7').
export const SHARED_EASEL_PALETTE = [
  '#FFFDF5', // 0: Warm Cream Gouache Paper
  '#3B2820', // 1: Warm Espresso Ink
  '#F27D92', // 2: Blush Rose Petal
  '#FFB464', // 3: Honey Apricot
  '#FFE272', // 4: Buttercup Sun
  '#7BC67E', // 5: Meadow Sage Green
  '#7CC4F2', // 6: Ghibli Sky Blue
  '#B89AF4', // 7: Twilight Lavender
];

const MAIL_SEAL_COLORS = {
  rose: '#E85A72',
  gold: '#E8B23C',
  sage: '#66AE78',
  lavender: '#9B7AE0',
  berry: '#C84E68',
};

const RICH_DEFAULT_FX = {
  bakery: { ceilingOn: true, kettleSteam: true, lampOn: true },
  living: { ceilingOn: true, floorLampOn: true, vinylCrateFlip: false, lampOn: true },
  kitchen: { ceilingOn: true, underCabOn: true, sinkTapOn: false },
  office: { ceilingOn: true, easelCanvasCycle: false, lampOn: true },
  garden: { lanternOn: true, firepitOn: true },
  loft: { ceilingOn: true, nightstandOn: true, dreamCatcherSway: true, lampOn: true },
  bath: { ceilingOn: true, diffuserOn: true, lampOn: true },
};

function f1(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
}

function escAttr(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escText(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function localTodayStr(ms = Date.now()) {
  const d = new Date(ms);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function resolveRichCtx(roomId, ctx = {}) {
  const safeRoom = VALID_ROOMS.has(roomId) ? roomId : 'bakery';
  const decorMode = Boolean(ctx?.decorMode ?? (ctx?.state?.ui?.activeDrawer === 'decor'));
  const rawInteractive =
    ctx?.showInteractive !== undefined
      ? ctx.showInteractive
      : ctx?.interactive !== undefined
        ? ctx.interactive
        : !decorMode;
  const showInteractive = !decorMode && Boolean(rawInteractive);
  const skipWallHits = Boolean(ctx?.skipWallHits);

  const fx = { ...(RICH_DEFAULT_FX[safeRoom] || {}) };
  const stored = ctx?.state?.roomFx?.[safeRoom] || ctx?.state?.ui?.roomFx?.[safeRoom];
  if (stored && typeof stored === 'object') {
    for (const [k, v] of Object.entries(stored)) {
      if (typeof v === 'boolean') fx[k] = v;
    }
  }
  if (ctx?.roomFx && typeof ctx.roomFx === 'object') {
    for (const [k, v] of Object.entries(ctx.roomFx)) {
      if (typeof v === 'boolean') fx[k] = v;
    }
  }
  for (const k of Object.keys(fx)) {
    if (typeof ctx?.[k] === 'boolean') fx[k] = ctx[k];
  }

  const livingHome =
    ctx?.livingHome && typeof ctx.livingHome === 'object'
      ? ctx.livingHome
      : ctx?.state?.livingHome && typeof ctx.state.livingHome === 'object'
        ? ctx.state.livingHome
        : null;
  const scrapbook = Array.isArray(ctx?.scrapbook)
    ? ctx.scrapbook
    : Array.isArray(ctx?.state?.scrapbook)
      ? ctx.state.scrapbook
      : [];
  const lighting =
    typeof ctx?.lighting === 'string' && ctx.lighting
      ? ctx.lighting
      : typeof ctx?.state?.lighting === 'string' && ctx.state.lighting
        ? ctx.state.lighting
        : 'day';
  const isDuskOrNight = lighting === 'dusk' || lighting === 'night';
  const swingOccupied = Boolean(ctx?.swingOccupied ?? ctx?.state?.ui?.swingOccupied);
  const nowMs = Number.isFinite(Number(ctx?.nowMs)) ? Number(ctx.nowMs) : Date.now();
  const todayStr =
    typeof ctx?.todayStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ctx.todayStr)
      ? ctx.todayStr
      : localTodayStr(nowMs);

  return {
    roomId: safeRoom,
    decorMode,
    showInteractive,
    skipWallHits,
    fx,
    livingHome,
    scrapbook,
    lighting,
    isDuskOrNight,
    swingOccupied,
    nowMs,
    todayStr,
    p: `rw-${safeRoom}`,
    rp: `rr-${safeRoom}`,
  };
}

// ============================================================================
// 1. GPU-ONLY INTERACTIVE FX & AMBIENT MOTION STYLES (Zero filter/blur/mask)
// ============================================================================

const ROOM_RICH_STYLE_CSS = `
  .room-diorama-svg .fx-rich-hit {
    outline: none;
    cursor: pointer;
    transition: stroke-opacity 0.16s ease, fill-opacity 0.16s ease;
  }
  /* Gentle one-time entry discovery shimmer for touch/mobile & desktop discoverability (1 run -> 0 idle cost) */
  .room-diorama-svg .fx-discover-glint {
    stroke: #FFF6C8;
    stroke-width: 1.1px;
    stroke-opacity: 0;
    animation: hcr-discover-glint 1.05s ease-out 0.15s 1 forwards;
  }
  .room-diorama-svg .fx-rich-hit:hover,
  .room-diorama-svg .fx-discover-glint:hover {
    stroke: #FFF7D6;
    stroke-width: 1.5px;
    stroke-opacity: 0.48;
  }
  .room-diorama-svg .fx-rich-hit:focus-visible,
  .room-diorama-svg .fx-discover-glint:focus-visible {
    stroke: #FFE27A;
    stroke-width: 2.2px;
    stroke-opacity: 0.94;
  }
  @keyframes hcr-discover-glint {
    0%   { stroke-opacity: 0; fill-opacity: 0; }
    36%  { stroke-opacity: 0.40; fill: #FFF8D8; fill-opacity: 0.07; }
    100% { stroke-opacity: 0; fill-opacity: 0; }
  }

  /* Celebratory bounce for room-prop click targets (always inner <g> with zero inline transform) */
  .room-diorama-svg .is-prop-bounced {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-rich-prop-bounce 0.46s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes hcr-rich-prop-bounce {
    0%   { transform: scale3d(1, 1, 1) rotate(0deg); }
    32%  { transform: scale3d(1.09, 0.93, 1) rotate(-3deg); }
    64%  { transform: scale3d(0.96, 1.06, 1) rotate(2.4deg); }
    100% { transform: scale3d(1, 1, 1) rotate(0deg); }
  }

  /* Subtle ceiling chandelier / pendant / botanical sway */
  .room-diorama-svg .rich-chandelier-sway {
    transform-box: fill-box;
    transform-origin: center top;
    animation: hcr-rich-pendulum 7.6s ease-in-out infinite alternate;
  }
  .room-diorama-svg .rich-lantern-sway {
    transform-box: fill-box;
    transform-origin: center top;
    animation: hcr-rich-pendulum 6.4s ease-in-out 1.1s infinite alternate;
  }
  .room-diorama-svg .rich-leaf-breath {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-rich-leaf 5.4s ease-in-out infinite alternate;
  }
  @keyframes hcr-rich-pendulum {
    0%   { transform: rotate(-1.1deg); }
    100% { transform: rotate(1.1deg); }
  }
  @keyframes hcr-rich-leaf {
    0%   { transform: rotate(-1.2deg) scale3d(1, 1, 1); }
    100% { transform: rotate(1.4deg) scale3d(1.01, 0.99, 1); }
  }

  /* Fixture emissive glow states (ceilingOn, floorLampOn, underCabOn, nightstandOn, lanternOn) */
  .room-diorama-svg .rich-fx-emissive {
    opacity: 0.18;
    transition: opacity 0.34s ease;
  }
  .room-diorama-svg .rich-fx-emissive.is-fx-open,
  svg[data-fx-ceiling-on="true"] .rich-emissive-ceiling,
  svg[data-fx-floor-lamp-on="true"] .rich-emissive-floor-lamp,
  svg[data-fx-under-cab-on="true"] .rich-emissive-under-cab,
  svg[data-fx-nightstand-on="true"] .rich-emissive-nightstand,
  svg[data-fx-lantern-on="true"] .rich-emissive-lantern,
  svg[data-fx-lamp-on="true"] .rich-emissive-lamp {
    opacity: 1;
  }
  svg[data-fx-ceiling-on="false"] .rich-emissive-ceiling,
  svg[data-fx-floor-lamp-on="false"] .rich-emissive-floor-lamp,
  svg[data-fx-under-cab-on="false"] .rich-emissive-under-cab,
  svg[data-fx-nightstand-on="false"] .rich-emissive-nightstand,
  svg[data-fx-lantern-on="false"] .rich-emissive-lantern {
    opacity: 0.14;
  }

  /* 1. Bakery kettleSteam */
  .room-diorama-svg .rich-kettle-vis {
    opacity: 0;
    transition: opacity 0.32s ease;
  }
  .room-diorama-svg .rich-kettle-vis.is-fx-open,
  svg[data-fx-kettle-steam="true"] .rich-kettle-vis {
    opacity: 1;
  }
  svg[data-fx-kettle-steam="false"] .rich-kettle-vis {
    opacity: 0;
  }
  .room-diorama-svg .rich-steam-a {
    animation: hcr-rich-steam 3.1s ease-in-out infinite;
  }
  .room-diorama-svg .rich-steam-b {
    animation: hcr-rich-steam 3.5s ease-in-out 1.3s infinite;
  }
  .room-diorama-svg .rich-steam-c {
    animation: hcr-rich-steam 3.8s ease-in-out 2.2s infinite;
  }
  @keyframes hcr-rich-steam {
    0%   { transform: translate3d(0, 3px, 0) scale3d(0.9, 0.9, 1); opacity: 0; }
    32%  { opacity: 0.82; }
    100% { transform: translate3d(-2px, -13px, 0) scale3d(1.12, 1.15, 1); opacity: 0; }
  }

  /* 2. Living vinylCrateFlip */
  .room-diorama-svg .rich-vinyl-sleeve {
    transform-box: fill-box;
    transform-origin: left bottom;
    transform: translate3d(0, 0, 0) rotate(0deg);
    transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .room-diorama-svg .rich-vinyl-sleeve.is-fx-open,
  svg[data-fx-vinyl-crate-flip="true"] .rich-vinyl-sleeve {
    transform: translate3d(2px, -8px, 0) rotate(-11deg);
  }
  svg[data-fx-vinyl-crate-flip="false"] .rich-vinyl-sleeve {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }

  /* 3. Kitchen sinkTapOn */
  .room-diorama-svg .rich-sink-vis {
    opacity: 0;
    transition: opacity 0.24s ease;
  }
  .room-diorama-svg .rich-sink-vis.is-fx-open,
  svg[data-fx-sink-tap-on="true"] .rich-sink-vis {
    opacity: 1;
  }
  svg[data-fx-sink-tap-on="false"] .rich-sink-vis {
    opacity: 0;
  }
  .room-diorama-svg .rich-water-stream {
    transform-box: fill-box;
    transform-origin: center top;
    animation: hcr-rich-water 0.58s ease-in-out infinite alternate;
  }
  .room-diorama-svg .rich-soap-bubble-a {
    animation: hcr-rich-bubble 2.4s ease-in-out infinite;
  }
  .room-diorama-svg .rich-soap-bubble-b {
    animation: hcr-rich-bubble 2.8s ease-in-out 1.1s infinite;
  }
  @keyframes hcr-rich-water {
    0%   { transform: scale3d(0.92, 1, 1); opacity: 0.82; }
    100% { transform: scale3d(1.08, 1.03, 1); opacity: 0.98; }
  }
  @keyframes hcr-rich-bubble {
    0%   { transform: translate3d(0, 2px, 0) scale(0.75); opacity: 0; }
    30%  { opacity: 0.88; }
    100% { transform: translate3d(3px, -11px, 0) scale(1.12); opacity: 0; }
  }

  /* 4. Office easelCanvasCycle */
  .room-diorama-svg .rich-easel-alt {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center center;
    transform: scale3d(0.96, 1, 1);
    transition: opacity 0.34s ease, transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .room-diorama-svg .rich-easel-alt.is-fx-open,
  svg[data-fx-easel-canvas-cycle="true"] .rich-easel-alt {
    opacity: 1;
    transform: scale3d(1, 1, 1);
  }
  svg[data-fx-easel-canvas-cycle="false"] .rich-easel-alt {
    opacity: 0;
    transform: scale3d(0.96, 1, 1);
  }

  /* 5. Garden firepitOn */
  .room-diorama-svg .rich-firepit-vis {
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .room-diorama-svg .rich-firepit-vis.is-fx-open,
  svg[data-fx-firepit-on="true"] .rich-firepit-vis {
    opacity: 1;
  }
  svg[data-fx-firepit-on="false"] .rich-firepit-vis {
    opacity: 0;
  }
  .room-diorama-svg .rich-fire-dance {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: hcr-rich-flame 1.35s ease-in-out infinite alternate;
  }
  .room-diorama-svg .rich-fire-spark {
    animation: hcr-rich-spark 2.3s ease-out infinite;
  }
  @keyframes hcr-rich-flame {
    0%   { transform: scale3d(0.94, 0.91, 1) rotate(-2.2deg); opacity: 0.88; }
    55%  { transform: scale3d(1.05, 1.08, 1) rotate(1.8deg); opacity: 1; }
    100% { transform: scale3d(0.98, 1.02, 1) rotate(-1.2deg); opacity: 0.93; }
  }
  @keyframes hcr-rich-spark {
    0%   { transform: translate3d(0, 0, 0) scale(1); opacity: 0; }
    20%  { opacity: 0.95; }
    100% { transform: translate3d(4px, -16px, 0) scale(0.5); opacity: 0; }
  }

  /* 6. Loft dreamCatcherSway */
  .room-diorama-svg .rich-suncatcher-mobile {
    transform-box: fill-box;
    transform-origin: center top;
  }
  .room-diorama-svg .rich-suncatcher-mobile.is-fx-open,
  svg[data-fx-dream-catcher-sway="true"] .rich-suncatcher-mobile {
    animation: hcr-rich-suncatcher 4.4s ease-in-out infinite alternate;
  }
  svg[data-fx-dream-catcher-sway="false"] .rich-suncatcher-mobile {
    animation: none;
  }
  .room-diorama-svg .rich-prism-glints {
    opacity: 0;
    transition: opacity 0.35s ease;
  }
  .room-diorama-svg .rich-prism-glints.is-fx-open,
  svg[data-fx-dream-catcher-sway="true"] .rich-prism-glints {
    opacity: 1;
    animation: hcr-rich-prism-twinkle 3.2s ease-in-out infinite alternate;
  }
  svg[data-fx-dream-catcher-sway="false"] .rich-prism-glints {
    opacity: 0;
    animation: none;
  }
  @keyframes hcr-rich-suncatcher {
    0%   { transform: rotate(-4.2deg); }
    100% { transform: rotate(4.6deg); }
  }
  @keyframes hcr-rich-prism-twinkle {
    0%   { opacity: 0.45; transform: translate3d(-1.5px, 0, 0); }
    100% { opacity: 0.95; transform: translate3d(2px, -1.5px, 0); }
  }

  /* 7. Bath diffuserOn */
  .room-diorama-svg .rich-diffuser-vis {
    opacity: 0;
    transition: opacity 0.34s ease;
  }
  .room-diorama-svg .rich-diffuser-vis.is-fx-open,
  svg[data-fx-diffuser-on="true"] .rich-diffuser-vis {
    opacity: 1;
  }
  svg[data-fx-diffuser-on="false"] .rich-diffuser-vis {
    opacity: 0;
  }
  .room-diorama-svg .rich-mist-plume-a {
    animation: hcr-rich-mist 3.2s ease-in-out infinite;
  }
  .room-diorama-svg .rich-mist-plume-b {
    animation: hcr-rich-mist 3.7s ease-in-out 1.4s infinite;
  }
  @keyframes hcr-rich-mist {
    0%   { transform: translate3d(0, 3px, 0) scale3d(0.85, 0.85, 1); opacity: 0; }
    35%  { opacity: 0.78; }
    100% { transform: translate3d(2.5px, -16px, 0) scale3d(1.22, 1.25, 1); opacity: 0; }
  }

  /* 8. Living-Home v26 GPU Accents: Mail/Bed Sparkle, Hinoki Tub Ripples & Occupied Garden Swing */
  .room-diorama-svg .rich-mail-sparkle,
  .room-diorama-svg .rich-bed-made-sparkle {
    transform-box: fill-box;
    transform-origin: center center;
    animation: hcr-rich-sparkle-pulse 2.2s ease-in-out infinite alternate;
  }
  @keyframes hcr-rich-sparkle-pulse {
    0%   { transform: scale3d(0.84, 0.84, 1); opacity: 0.52; }
    100% { transform: scale3d(1.16, 1.16, 1); opacity: 1; }
  }

  .room-diorama-svg .rich-water-ripple-a {
    transform-box: fill-box;
    transform-origin: center center;
    animation: hcr-rich-water-ripple 3.8s ease-out infinite;
  }
  .room-diorama-svg .rich-water-ripple-b {
    transform-box: fill-box;
    transform-origin: center center;
    animation: hcr-rich-water-ripple 3.8s ease-out 1.9s infinite;
  }
  @keyframes hcr-rich-water-ripple {
    0%   { transform: scale3d(0.72, 0.72, 1); opacity: 0; }
    24%  { opacity: 0.58; }
    100% { transform: scale3d(1.18, 1.18, 1); opacity: 0; }
  }

  .room-diorama-svg .rich-swing-pendulum-rock,
  .room-diorama-svg .prop-garden_swing.is-swing-occupied,
  svg[data-swing-occupied="true"] .prop-garden_swing,
  .room-diorama-svg:has(.rich-swing-occupied-anchor) .prop-garden_swing {
    transform-box: fill-box;
    transform-origin: center top;
    animation: hcr-rich-swing-rock 3.6s ease-in-out infinite alternate;
  }
  @keyframes hcr-rich-swing-rock {
    0%   { transform: rotate(-1.6deg); }
    100% { transform: rotate(1.6deg); }
  }

  /* Thermal, Power Saver, Scene Pause & Reduced Motion Respect */
  #game-screen[data-scene-paused="true"] .room-layer-rich-wall *,
  #game-screen[data-scene-paused="true"] .room-layer-rich-rugs *,
  #game-screen[data-scene-paused="true"] .room-layer-rich-hits *,
  #game-screen[data-scene-paused="true"] .rich-depth-prop *,
  #game-screen[data-scene-paused="true"] .prop-garden_swing,
  html[data-power-mode="saver"] .room-layer-rich-wall *,
  html[data-power-mode="saver"] .room-layer-rich-rugs *,
  html[data-power-mode="saver"] .room-layer-rich-hits *,
  html[data-power-mode="saver"] .rich-depth-prop *,
  html[data-power-mode="saver"] .prop-garden_swing,
  html[data-power-mode="cool"] .room-layer-rich-wall *,
  html[data-power-mode="cool"] .room-layer-rich-rugs *,
  html[data-power-mode="cool"] .room-layer-rich-hits *,
  html[data-power-mode="cool"] .rich-depth-prop *,
  html[data-power-mode="cool"] .prop-garden_swing,
  html[data-idle-cool="true"] .room-layer-rich-wall *,
  html[data-idle-cool="true"] .room-layer-rich-rugs *,
  html[data-idle-cool="true"] .room-layer-rich-hits *,
  html[data-idle-cool="true"] .rich-depth-prop *,
  html[data-idle-cool="true"] .prop-garden_swing {
    animation-play-state: paused !important;
  }

  @media (prefers-reduced-motion: reduce) {
    .room-layer-rich-wall *,
    .room-layer-rich-rugs *,
    .room-layer-rich-hits *,
    .rich-depth-prop *,
    .prop-garden_swing {
      animation: none !important;
      transition: none !important;
    }
  }
`;

export function ensureRoomRichStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('second-home-room-rich-styles')) return;
  const style = document.createElement('style');
  style.id = 'second-home-room-rich-styles';
  style.textContent = ROOM_RICH_STYLE_CSS;
  document.head.appendChild(style);
}

// ============================================================================
// 2. GROUNDED 2-STEP CONTACT SHADOW & PAINTERLY VECTOR PRIMITIVES
// ============================================================================

export function shadowGrounded(cx, cy, rx, ry) {
  return (
    `<g class="rich-grounded-shadow" pointer-events="none">` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx * 1.08)}" ry="${f1(ry * 1.15)}" fill="#3B2820" fill-opacity="0.09"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx * 0.82)}" ry="${f1(ry * 0.72)}" fill="#2A1812" fill-opacity="0.22"/>` +
    `</g>`
  );
}

function renderRichSharedDefs(p) {
  return `<defs>
    <linearGradient id="${p}-oak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F1C38B"/>
      <stop offset="52%" stop-color="#D99E60"/>
      <stop offset="100%" stop-color="#B5793F"/>
    </linearGradient>
    <linearGradient id="${p}-oak-h" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#EBB97E"/>
      <stop offset="68%" stop-color="#D29556"/>
      <stop offset="100%" stop-color="#AE7239"/>
    </linearGradient>
    <linearGradient id="${p}-walnut" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#A6724C"/>
      <stop offset="54%" stop-color="#7F4F30"/>
      <stop offset="100%" stop-color="#5B361F"/>
    </linearGradient>
    <linearGradient id="${p}-hinoki" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FAE3BF"/>
      <stop offset="55%" stop-color="#E5BF89"/>
      <stop offset="100%" stop-color="#C89B61"/>
    </linearGradient>
    <linearGradient id="${p}-birch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FBF2E3"/>
      <stop offset="58%" stop-color="#EBD7BA"/>
      <stop offset="100%" stop-color="#CFAF86"/>
    </linearGradient>
    <linearGradient id="${p}-brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFF5C0"/>
      <stop offset="36%" stop-color="#E8B858"/>
      <stop offset="74%" stop-color="#C48B30"/>
      <stop offset="100%" stop-color="#F2CA6E"/>
    </linearGradient>
    <linearGradient id="${p}-copper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFDCC4"/>
      <stop offset="40%" stop-color="#E28B5E"/>
      <stop offset="78%" stop-color="#B35A34"/>
      <stop offset="100%" stop-color="#EEA278"/>
    </linearGradient>
    <radialGradient id="${p}-opal" cx="46%" cy="38%" r="62%">
      <stop offset="0%" stop-color="#FFFDF7"/>
      <stop offset="55%" stop-color="#FFF0C6"/>
      <stop offset="100%" stop-color="#E7C483"/>
    </radialGradient>
    <radialGradient id="${p}-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFFDF2" stop-opacity="0.72"/>
      <stop offset="34%" stop-color="#FFE696" stop-opacity="0.40"/>
      <stop offset="72%" stop-color="#FFBC62" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#FF9E44" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${p}-glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.46"/>
      <stop offset="45%" stop-color="#DCF0FF" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#B9E0FA" stop-opacity="0.08"/>
    </linearGradient>
    <linearGradient id="${p}-ceramic" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFDF9"/>
      <stop offset="58%" stop-color="#F1E3CD"/>
      <stop offset="100%" stop-color="#D5BFA0"/>
    </linearGradient>
    <linearGradient id="${p}-terra" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F4A07A"/>
      <stop offset="56%" stop-color="#D97650"/>
      <stop offset="100%" stop-color="#AE5132"/>
    </linearGradient>
    <linearGradient id="${p}-velvet-rose" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F8BCC9"/>
      <stop offset="58%" stop-color="#E28B9E"/>
      <stop offset="100%" stop-color="#B96478"/>
    </linearGradient>
    <linearGradient id="${p}-velvet-caramel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ECA96E"/>
      <stop offset="56%" stop-color="#C97E46"/>
      <stop offset="100%" stop-color="#9A592C"/>
    </linearGradient>
    <linearGradient id="${p}-velvet-sage" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#C6DFC0"/>
      <stop offset="58%" stop-color="#8FB78A"/>
      <stop offset="100%" stop-color="#668D63"/>
    </linearGradient>
    <linearGradient id="${p}-leaf" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#96E486"/>
      <stop offset="54%" stop-color="#56AD58"/>
      <stop offset="100%" stop-color="#34763B"/>
    </linearGradient>
    <linearGradient id="${p}-ao-l" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#2A1812" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#2A1812" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${p}-ao-r" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0%" stop-color="#2A1812" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#2A1812" stop-opacity="0"/>
    </linearGradient>
  </defs>`;
}

function richFxHit({
  x,
  y,
  w,
  h,
  rx = 7,
  roomId,
  fxKey,
  sound = 'pop',
  burst = 'sparkles',
  toastOn = '',
  toastOff = '',
  label,
  isOpen = false,
}) {
  const tOn = toastOn ? ` data-fx-toast-on="${escAttr(toastOn)}"` : '';
  const tOff = toastOff ? ` data-fx-toast-off="${escAttr(toastOff)}"` : '';
  const bAttr = burst ? ` data-fx-burst="${escAttr(burst)}"` : '';
  return `<rect class="room-hitbox-rect fx-rich-hit fx-discover-glint" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(rx)}" fill="transparent" data-action="toggle-room-fx" data-fx-room="${escAttr(roomId)}" data-fx-key="${escAttr(fxKey)}" data-fx-sound="${escAttr(sound)}"${bAttr}${tOn}${tOff} role="button" tabindex="0" aria-pressed="${isOpen ? 'true' : 'false'}" aria-label="${escAttr(label)}" style="cursor:pointer"><title>${escText(label)}</title></rect>`;
}

function richPropHit({ x, y, w, h, rx = 7, propId, label }) {
  return `<rect class="room-hitbox-rect fx-rich-hit fx-discover-glint" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(rx)}" fill="transparent" data-action="room-prop" data-prop-id="${escAttr(propId)}" role="button" tabindex="0" aria-label="${escAttr(label)}" style="cursor:pointer"><title>${escText(label)}</title></rect>`;
}

function richActionHit({ x, y, w, h, rx = 7, action, label, extraAttrs = '' }) {
  const extra = extraAttrs ? ` ${extraAttrs}` : '';
  return `<rect class="room-hitbox-rect fx-rich-hit fx-discover-glint" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(rx)}" fill="transparent" data-action="${escAttr(action)}"${extra} role="button" tabindex="0" aria-label="${escAttr(label)}" style="cursor:pointer"><title>${escText(label)}</title></rect>`;
}

const POLAROID_ROOM_THEMES = {
  bakery:  { sky: '#FCE0B6', hill: '#E89B5C', accent: '#E85A72' },
  living:  { sky: '#FAD2BE', hill: '#C96E58', accent: '#FFE07A' },
  kitchen: { sky: '#FFF2B8', hill: '#8BC284', accent: '#E86E7F' },
  office:  { sky: '#CFE8FA', hill: '#7BB68A', accent: '#FFB464' },
  garden:  { sky: '#BDE8FA', hill: '#6EBD72', accent: '#FF9EC2' },
  loft:    { sky: '#38427C', hill: '#6E60A8', accent: '#FFE68A' },
  bath:    { sky: '#FFDCE8', hill: '#A4D4BA', accent: '#FFFDF7' },
};

const FALLBACK_MINI_POLAROIDS = [
  { id: '', roomId: 'bakery', lighting: 'golden', pinned: false },
  { id: '', roomId: 'garden', lighting: 'day', pinned: false },
  { id: '', roomId: 'loft', lighting: 'night', pinned: false },
];

function resolvePinnedPolaroidCards(rc) {
  const pinnedIds = Array.isArray(rc?.livingHome?.polaroids?.pinnedIds)
    ? rc.livingHome.polaroids.pinnedIds
    : [];
  const scrapbook = Array.isArray(rc?.scrapbook) ? rc.scrapbook : [];
  const cards = [];
  for (const rawId of pinnedIds) {
    if (!rawId || cards.length >= 3) continue;
    const found = scrapbook.find((entry) => entry && entry.id === rawId);
    if (found) {
      cards.push({
        id: String(found.id),
        roomId: VALID_ROOMS.has(found.roomId) ? found.roomId : 'bakery',
        lighting: typeof found.lighting === 'string' ? found.lighting : 'day',
        title: typeof found.title === 'string' ? found.title : '',
        pinned: true,
      });
    }
  }
  let fbIdx = 0;
  while (cards.length < 3) {
    cards.push(FALLBACK_MINI_POLAROIDS[fbIdx % FALLBACK_MINI_POLAROIDS.length]);
    fbIdx += 1;
  }
  return cards;
}

function renderMiniPolaroidCard(cx, cy, rotDeg, scale, card, pinKind = 'clip') {
  const theme = POLAROID_ROOM_THEMES[card.roomId] || POLAROID_ROOM_THEMES.bakery;
  const isNightCard = card.lighting === 'night' || card.lighting === 'dusk' || card.roomId === 'loft';
  const skyFill = isNightCard && card.roomId !== 'loft' ? '#3E4A84' : theme.sky;
  const sunFill = isNightCard ? '#FFE892' : theme.accent;
  const dataId = card.pinned && card.id ? ` data-polaroid-id="${escAttr(card.id)}"` : '';
  const cls = card.pinned ? 'rich-mini-polaroid is-pinned-polaroid' : 'rich-mini-polaroid is-fallback-polaroid';
  const pinMarkup =
    pinKind === 'clip'
      ? `<rect x="-1.1" y="-10.8" width="2.2" height="3.6" rx="0.7" fill="#D89E60" stroke="${INK}" stroke-width="0.75"/>`
      : `<circle cx="0" cy="-7.6" r="1.35" fill="${card.pinned ? '#E85A72' : '#E8B858'}" stroke="${INK}" stroke-width="0.65"/>`;

  return (
    `<g class="${cls}"${dataId} transform="translate(${f1(cx)}, ${f1(cy)}) rotate(${f1(rotDeg)}) scale(${f1(scale)})" pointer-events="none">` +
    `<rect x="-7.5" y="-8.5" width="15" height="17.5" rx="1.4" fill="${CREAM_HI}" stroke="${INK}" stroke-width="0.95"/>` +
    `<rect x="-5.8" y="-6.6" width="11.6" height="10.2" rx="0.7" fill="${skyFill}" stroke="${INK}" stroke-width="0.7"/>` +
    `<path d="M-5.6 1.2 Q-1.5 -1.8 2.2 0.8 L5.6 -0.8 L5.6 3.5 L-5.6 3.5 Z" fill="${theme.hill}"/>` +
    `<circle cx="2.5" cy="-3.4" r="1.8" fill="${sunFill}"/>` +
    (card.pinned
      ? `<path d="M0 7.2 C-1.8 5.9 -2.2 4.7 -1.1 4.4 C-0.5 4.2 0 4.7 0 5.1 C0 4.7 0.5 4.2 1.1 4.4 C2.2 4.7 1.8 5.9 0 7.2 Z" fill="#E85A72"/>`
      : `<line x1="-3.6" y1="6" x2="3.6" y2="6" stroke="#C8B49A" stroke-width="0.9" stroke-linecap="round"/>`) +
    pinMarkup +
    `</g>`
  );
}

function renderPinnedWallPolaroids(rc, variant) {
  const cards = resolvePinnedPolaroidCards(rc);
  const { p } = rc;
  if (variant === 'bakery') {
    // Twine line across Bakery spot_wall memory zone (x:24..108, y:106..128)
    return (
      `<g class="rich-wall-polaroids rich-wall-polaroids-bakery" pointer-events="none">` +
      `<circle cx="26" cy="109" r="1.9" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>` +
      `<circle cx="106" cy="109" r="1.9" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>` +
      `<path d="M26 109 Q66 116 106 109" fill="none" stroke="#8C6444" stroke-width="1.15" stroke-linecap="round"/>` +
      renderMiniPolaroidCard(41, 118, -5, 0.88, cards[0], 'clip') +
      renderMiniPolaroidCard(66, 120, 3, 0.88, cards[1], 'clip') +
      renderMiniPolaroidCard(91, 118, -4, 0.88, cards[2], 'clip') +
      `</g>`
    );
  }
  if (variant === 'living') {
    // Walnut & brass 3-Polaroid gallery frame on Living left wall (x:20..76, y:175..210; 0.0px overlap with TV x:82..318, y:28..172!)
    return (
      `<g class="rich-wall-polaroids rich-wall-polaroids-living" pointer-events="none">` +
      woodBox(20, 175, 56, 35, `url(#${p}-walnut)`, '#3E2313', 3) +
      `<rect x="23" y="178" width="50" height="29" rx="1.8" fill="#F6EBDC" stroke="${INK}" stroke-width="0.85"/>` +
      renderMiniPolaroidCard(32, 193, -4, 0.82, cards[0], 'pin') +
      renderMiniPolaroidCard(48, 192.5, 2, 0.82, cards[1], 'pin') +
      renderMiniPolaroidCard(64, 193, -3, 0.82, cards[2], 'pin') +
      `</g>`
    );
  }
  // Office shared desk corner hinged birch triptych Polaroid frame (x:176..224, y:203..227)
  return (
    `<g class="rich-wall-polaroids rich-wall-polaroids-office" pointer-events="none">` +
    `<ellipse cx="200" cy="227" rx="23" ry="3.2" fill="#2A1812" fill-opacity="0.16"/>` +
    woodBox(176, 203, 48, 23.5, `url(#${p}-birch)`, '#9E7E58', 2.6) +
    `<rect x="178.5" y="205.5" width="43" height="18.5" rx="1.4" fill="#FAF2E4" stroke="${INK}" stroke-width="0.8"/>` +
    renderMiniPolaroidCard(186, 215, -3, 0.72, cards[0], 'pin') +
    renderMiniPolaroidCard(200, 214.5, 0, 0.74, cards[1], 'pin') +
    renderMiniPolaroidCard(214, 215, 3, 0.72, cards[2], 'pin') +
    `</g>`
  );
}

function renderSharedEaselCanvasMarkup(canvasPixels) {
  if (typeof canvasPixels !== 'string' || canvasPixels.length === 0) return '';
  const rects = [];
  for (let r = 0; r < 16; r += 1) {
    let c = 0;
    while (c < 16) {
      const idx = r * 16 + c;
      const ch = idx < canvasPixels.length ? canvasPixels[idx] : '0';
      const parsed = ch === '.' ? 0 : parseInt(ch, 16);
      const palIdx = Number.isFinite(parsed) && parsed >= 0 ? parsed % SHARED_EASEL_PALETTE.length : 0;
      let end = c + 1;
      while (end < 16) {
        const nextIdx = r * 16 + end;
        const nextCh = nextIdx < canvasPixels.length ? canvasPixels[nextIdx] : '0';
        const nextParsed = nextCh === '.' ? 0 : parseInt(nextCh, 16);
        const nextPalIdx = Number.isFinite(nextParsed) && nextParsed >= 0 ? nextParsed % SHARED_EASEL_PALETTE.length : 0;
        if (nextPalIdx !== palIdx) break;
        end += 1;
      }
      if (palIdx !== 0) {
        const runW = end - c + (end < 16 ? 0.05 : 0);
        const runH = r < 15 ? 1.05 : 1;
        rects.push(`<rect x="${c}" y="${r}" width="${f1(runW)}" height="${f1(runH)}" fill="${SHARED_EASEL_PALETTE[palIdx]}"/>`);
      }
      c = end;
    }
  }
  return (
    `<g class="rich-shared-easel-canvas" pointer-events="none">` +
    `<rect x="-132" y="288" width="48" height="36" fill="${SHARED_EASEL_PALETTE[0]}"/>` +
    `<g transform="translate(-132, 288) scale(3, 2.25)">${rects.join('')}</g>` +
    `</g>`
  );
}

function woodBox(x, y, w, h, fillUrl, shadeHex, rx = 3, sw = SW_OUT) {
  const shW = Math.max(2, Math.min(7, w * 0.1));
  const shH = Math.max(2, Math.min(6, h * 0.11));
  return (
    `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(rx)}" fill="${fillUrl}"/>` +
    `<path d="M${f1(x + w - shW)} ${f1(y + 1)} L${f1(x + w - 1)} ${f1(y + 1)} L${f1(x + w - 1)} ${f1(y + h - 1)} L${f1(x + 1)} ${f1(y + h - 1)} L${f1(x + 1)} ${f1(y + h - shH)} L${f1(x + w - shW)} ${f1(y + h - shH)} Z" fill="${shadeHex}" fill-opacity="0.32"/>` +
    `<line x1="${f1(x + rx + 1)}" y1="${f1(y + 1.5)}" x2="${f1(x + w - rx - 1.5)}" y2="${f1(y + 1.5)}" stroke="${CREAM_HI}" stroke-width="1.2" stroke-linecap="round" opacity="0.72"/>` +
    `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(rx)}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`
  );
}

function bevelSlab(x, y, w, depth, lipH, topFill, lipFill) {
  const ins = Math.min(5, Math.max(2, depth * 0.42));
  return (
    `<polygon points="${f1(x + ins)},${f1(y - depth)} ${f1(x + w - ins)},${f1(y - depth)} ${f1(x + w)},${f1(y)} ${f1(x)},${f1(y)}" fill="${topFill}" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>` +
    `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(lipH)}" rx="1.4" fill="${lipFill}" stroke="${INK}" stroke-width="${SW_IN}"/>` +
    `<line x1="${f1(x + 2)}" y1="${f1(y + 1.1)}" x2="${f1(x + w - 2)}" y2="${f1(y + 1.1)}" stroke="${CREAM_HI}" stroke-width="1" opacity="0.65"/>`
  );
}

function dropRod(cx, attachY, rodFill, canopyY = 16) {
  return (
    `<g class="rich-drop-rod" pointer-events="none">` +
    `<line x1="${f1(cx)}" y1="-50" x2="${f1(cx)}" y2="${f1(attachY)}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>` +
    `<line x1="${f1(cx)}" y1="-50" x2="${f1(cx)}" y2="${f1(attachY)}" stroke="${rodFill}" stroke-width="1.5" stroke-linecap="round"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(canopyY)}" rx="7.5" ry="2.6" fill="${rodFill}" stroke="${INK}" stroke-width="${SW_IN}"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(canopyY + 2.4)}" r="2" fill="${rodFill}" stroke="${INK}" stroke-width="0.9"/>` +
    `</g>`
  );
}

function wingPilasters(p, woodUrl, shadeHex, horizonY = 250) {
  return (
    `<g class="rich-wing-pilasters" pointer-events="none">` +
    `<rect x="-214" y="20" width="12" height="${f1(horizonY - 20)}" fill="${woodUrl}" stroke="${INK}" stroke-width="${SW_OUT}"/>` +
    `<rect x="-202" y="24" width="32" height="${f1(horizonY - 24)}" fill="url(#${p}-ao-l)"/>` +
    `<rect x="-8" y="20" width="9" height="${f1(horizonY - 20)}" fill="${woodUrl}" stroke="${INK}" stroke-width="${SW_IN}"/>` +
    `<line x1="-6" y1="24" x2="-6" y2="${f1(horizonY - 4)}" stroke="${CREAM_HI}" stroke-width="1" opacity="0.55"/>` +
    `<rect x="399" y="20" width="9" height="${f1(horizonY - 20)}" fill="${woodUrl}" stroke="${INK}" stroke-width="${SW_IN}"/>` +
    `<line x1="401" y1="24" x2="401" y2="${f1(horizonY - 4)}" stroke="${CREAM_HI}" stroke-width="1" opacity="0.55"/>` +
    `<rect x="570" y="24" width="32" height="${f1(horizonY - 24)}" fill="url(#${p}-ao-r)"/>` +
    `<rect x="602" y="20" width="12" height="${f1(horizonY - 20)}" fill="${woodUrl}" stroke="${INK}" stroke-width="${SW_OUT}"/>` +
    `<rect x="-216" y="14" width="224" height="8" rx="1.5" fill="${shadeHex}" fill-opacity="0.22"/>` +
    `<rect x="392" y="14" width="224" height="8" rx="1.5" fill="${shadeHex}" fill-opacity="0.22"/>` +
    `</g>`
  );
}

function ceramicJar(cx, by, w, h, bodyFill, lidFill, labelCol = '#FFF8EC') {
  const hw = w * 0.5;
  return (
    `<path d="M${f1(cx - hw * 0.78)} ${f1(by - h)} L${f1(cx + hw * 0.78)} ${f1(by - h)} C${f1(cx + hw * 1.05)} ${f1(by - h * 0.72)} ${f1(cx + hw * 1.04)} ${f1(by - h * 0.2)} ${f1(cx + hw * 0.82)} ${f1(by)} L${f1(cx - hw * 0.82)} ${f1(by)} C${f1(cx - hw * 1.04)} ${f1(by - h * 0.2)} ${f1(cx - hw * 1.05)} ${f1(by - h * 0.72)} ${f1(cx - hw * 0.78)} ${f1(by - h)} Z" fill="${bodyFill}" stroke="${INK}" stroke-width="${SW_IN}"/>` +
    `<rect x="${f1(cx - hw * 0.55)}" y="${f1(by - h * 0.64)}" width="${f1(w * 0.55)}" height="${f1(h * 0.34)}" rx="1.5" fill="${labelCol}" stroke="${INK}" stroke-width="0.75"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(by - h)}" rx="${f1(hw * 0.82)}" ry="2.1" fill="${lidFill}" stroke="${INK}" stroke-width="0.95"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(by - h - 2.2)}" r="1.8" fill="${lidFill}" stroke="${INK}" stroke-width="0.85"/>` +
    `<path d="M${f1(cx - hw * 0.66)} ${f1(by - h * 0.82)} L${f1(cx - hw * 0.66)} ${f1(by - h * 0.24)}" stroke="${CREAM_HI}" stroke-width="1.2" stroke-linecap="round" opacity="0.78"/>`
  );
}

function wovenBasket(x, y, w, h, baseHex = '#D79E62', rimHex = '#ECC089') {
  return (
    `<path d="M${f1(x + 2.5)} ${f1(y + h)} L${f1(x)} ${f1(y + 3)} L${f1(x + w)} ${f1(y + 3)} L${f1(x + w - 2.5)} ${f1(y + h)} Z" fill="${baseHex}" stroke="${INK}" stroke-width="${SW_IN}" stroke-linejoin="round"/>` +
    `<line x1="${f1(x + 2)}" y1="${f1(y + h * 0.45)}" x2="${f1(x + w - 2)}" y2="${f1(y + h * 0.45)}" stroke="${GRAIN}" stroke-width="0.9" opacity="0.55"/>` +
    `<line x1="${f1(x + 3)}" y1="${f1(y + h * 0.72)}" x2="${f1(x + w - 3)}" y2="${f1(y + h * 0.72)}" stroke="${GRAIN}" stroke-width="0.9" opacity="0.55"/>` +
    `<line x1="${f1(x + w * 0.33)}" y1="${f1(y + 4)}" x2="${f1(x + w * 0.35)}" y2="${f1(y + h - 1)}" stroke="${GRAIN}" stroke-width="0.85" opacity="0.48"/>` +
    `<line x1="${f1(x + w * 0.66)}" y1="${f1(y + 4)}" x2="${f1(x + w * 0.65)}" y2="${f1(y + h - 1)}" stroke="${GRAIN}" stroke-width="0.85" opacity="0.48"/>` +
    `<rect x="${f1(x - 1)}" y="${f1(y)}" width="${f1(w + 2)}" height="4" rx="2" fill="${rimHex}" stroke="${INK}" stroke-width="1"/>`
  );
}

function lushPottedTree(cx, baseY, scale, p, kind = 'fig') {
  const potW = 24 * scale;
  const potH = 22 * scale;
  const py = baseY - potH;
  const leaves =
    kind === 'citrus' || kind === 'lemon'
      ? `<ellipse cx="${f1(cx - 11 * scale)}" cy="${f1(py - 28 * scale)}" rx="${f1(12 * scale)}" ry="${f1(9 * scale)}" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_IN}"/>` +
        `<ellipse cx="${f1(cx + 11 * scale)}" cy="${f1(py - 30 * scale)}" rx="${f1(12 * scale)}" ry="${f1(9 * scale)}" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_IN}"/>` +
        `<circle cx="${f1(cx)}" cy="${f1(py - 40 * scale)}" r="${f1(14 * scale)}" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_OUT}"/>` +
        `<circle cx="${f1(cx - 6 * scale)}" cy="${f1(py - 34 * scale)}" r="${f1(3.3 * scale)}" fill="${kind === 'lemon' ? '#FFE25A' : '#FF9636'}" stroke="${INK}" stroke-width="0.9"/>` +
        `<circle cx="${f1(cx + 7 * scale)}" cy="${f1(py - 38 * scale)}" r="${f1(3.4 * scale)}" fill="${kind === 'lemon' ? '#FFE875' : '#FFA447'}" stroke="${INK}" stroke-width="0.9"/>` +
        `<circle cx="${f1(cx + 1 * scale)}" cy="${f1(py - 47 * scale)}" r="${f1(3.1 * scale)}" fill="${kind === 'lemon' ? '#FFD94A' : '#FF8A2B'}" stroke="${INK}" stroke-width="0.9"/>`
      : kind === 'palm'
        ? `<path d="M${f1(cx)} ${f1(py - 18 * scale)} C${f1(cx - 10 * scale)} ${f1(py - 48 * scale)} ${f1(cx - 26 * scale)} ${f1(py - 56 * scale)} ${f1(cx - 30 * scale)} ${f1(py - 42 * scale)} C${f1(cx - 18 * scale)} ${f1(py - 44 * scale)} ${f1(cx - 8 * scale)} ${f1(py - 34 * scale)} ${f1(cx)} ${f1(py - 18 * scale)} Z" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_IN}"/>` +
          `<path d="M${f1(cx)} ${f1(py - 22 * scale)} C${f1(cx + 10 * scale)} ${f1(py - 52 * scale)} ${f1(cx + 26 * scale)} ${f1(py - 58 * scale)} ${f1(cx + 30 * scale)} ${f1(py - 44 * scale)} C${f1(cx + 18 * scale)} ${f1(py - 46 * scale)} ${f1(cx + 8 * scale)} ${f1(py - 36 * scale)} ${f1(cx)} ${f1(py - 22 * scale)} Z" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_IN}"/>` +
          `<path d="M${f1(cx)} ${f1(py - 26 * scale)} C${f1(cx - 5 * scale)} ${f1(py - 64 * scale)} ${f1(cx - 16 * scale)} ${f1(py - 76 * scale)} ${f1(cx - 2 * scale)} ${f1(py - 80 * scale)} C${f1(cx + 10 * scale)} ${f1(py - 72 * scale)} ${f1(cx + 6 * scale)} ${f1(py - 48 * scale)} ${f1(cx)} ${f1(py - 26 * scale)} Z" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_OUT}"/>`
        : `<ellipse cx="${f1(cx - 12 * scale)}" cy="${f1(py - 34 * scale)}" rx="${f1(10 * scale)}" ry="${f1(14 * scale)}" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_IN}"/>` +
          `<ellipse cx="${f1(cx + 12 * scale)}" cy="${f1(py - 38 * scale)}" rx="${f1(10 * scale)}" ry="${f1(14 * scale)}" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_IN}"/>` +
          `<ellipse cx="${f1(cx)}" cy="${f1(py - 54 * scale)}" rx="${f1(13 * scale)}" ry="${f1(17 * scale)}" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_OUT}"/>` +
          `<path d="M${f1(cx)} ${f1(py - 40 * scale)} L${f1(cx)} ${f1(py - 66 * scale)}" stroke="#B7F49E" stroke-width="1.1" stroke-linecap="round"/>`;

  return (
    shadowGrounded(cx, baseY + 1, potW * 0.68, 5.2 * scale) +
    `<g pointer-events="none">` +
    `<path d="M${f1(cx)} ${f1(py + 2)} L${f1(cx)} ${f1(py - 30 * scale)}" stroke="#7B5238" stroke-width="${f1(3.2 * scale)}" stroke-linecap="round"/>` +
    `<g class="rich-leaf-breath">${leaves}</g>` +
    `<path d="M${f1(cx - potW * 0.52)} ${f1(py)} L${f1(cx + potW * 0.52)} ${f1(py)} L${f1(cx + potW * 0.4)} ${f1(baseY)} L${f1(cx - potW * 0.4)} ${f1(baseY)} Z" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>` +
    `<rect x="${f1(cx - potW * 0.58)}" y="${f1(py - 3.5 * scale)}" width="${f1(potW * 1.16)}" height="${f1(4.5 * scale)}" rx="2" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="${SW_IN}"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(py + 0.5)}" rx="${f1(potW * 0.44)}" ry="${f1(2.2 * scale)}" fill="#6A4531"/>` +
    `</g>`
  );
}

function bistroPendant(cx, botY, p, fxOn, shadeKind = 'rattan') {
  const topY = botY - 22;
  const openCls = fxOn ? ' is-fx-open' : '';
  const shadeBody =
    shadeKind === 'copper'
      ? `<path d="M-15 ${f1(botY)} C-15 ${f1(topY + 4)} 15 ${f1(topY + 4)} 15 ${f1(botY)} Z" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>` +
        `<rect x="-4" y="${f1(topY + 2)}" width="8" height="4.5" rx="1.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>`
      : shadeKind === 'shoji'
        ? `<rect x="-15" y="${f1(topY + 4)}" width="30" height="19" rx="2.5" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_OUT}"/>` +
          `<rect x="-17" y="${f1(topY + 2)}" width="34" height="3.5" rx="1.2" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="1"/>` +
          `<rect x="-17" y="${f1(botY + 1)}" width="34" height="3" rx="1.2" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="1"/>` +
          `<line x1="-5" y1="${f1(topY + 5.5)}" x2="-5" y2="${f1(botY + 1)}" stroke="#C89B61" stroke-width="1"/>` +
          `<line x1="5" y1="${f1(topY + 5.5)}" x2="5" y2="${f1(botY + 1)}" stroke="#C89B61" stroke-width="1"/>`
        : `<path d="M-16 ${f1(botY)} L-11 ${f1(topY + 5)} L11 ${f1(topY + 5)} L16 ${f1(botY)} Z" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>` +
          `<line x1="-13" y1="${f1(topY + 12)}" x2="13" y2="${f1(topY + 12)}" stroke="${GRAIN}" stroke-width="0.9" opacity="0.55"/>` +
          `<line x1="-14.5" y1="${f1(topY + 17)}" x2="14.5" y2="${f1(topY + 17)}" stroke="${GRAIN}" stroke-width="0.9" opacity="0.55"/>`;

  return (
    dropRod(cx, topY + 4, `url(#${p}-brass)`, 15) +
    `<g transform="translate(${f1(cx)}, 0)" pointer-events="none">` +
    `<g class="rich-lantern-sway">` +
    `<g class="fx-part rich-fx-emissive rich-emissive-ceiling${openCls}" data-fx-target="ceilingOn">` +
    `<circle cx="0" cy="${f1(botY + 2)}" r="24" fill="url(#${p}-halo)"/>` +
    `<ellipse cx="0" cy="${f1(botY)}" rx="8" ry="4" fill="#FFFDF2" stroke="${INK}" stroke-width="0.85"/>` +
    `</g>` +
    shadeBody +
    `</g></g>`
  );
}

// ============================================================================
// 3. PER-ROOM WALLS, WIDE SIDE WINGS & CEILING CHANDELIERS
// ============================================================================

function renderBakeryWallAndWings(rc) {
  const { p, fx, showInteractive, skipWallHits } = rc;
  const ceilCls = fx.ceilingOn ? ' is-fx-open' : '';
  const ketCls = fx.kettleSteam ? ' is-fx-open' : '';
  const mailList = Array.isArray(rc.livingHome?.mail) ? rc.livingHome.mail : [];
  const unopenedArrivedMail = mailList.filter(
    (m) => m && !m.openedAt && (Number(m.deliverAt) || 0) <= rc.nowMs
  );
  const hasNewMail = unopenedArrivedMail.length > 0;
  const sealHex =
    MAIL_SEAL_COLORS[unopenedArrivedMail[0]?.sealColor] || MAIL_SEAL_COLORS.rose;

  const ceilingMarkup = `
    <!-- Center 3-Globe Milk-Glass & Brass Patisserie Chandelier (cx=200, y=14..46, clears bay y=52) -->
    ${dropRod(200, 26, `url(#${p}-brass)`, 15)}
    <g transform="translate(200, 0)" pointer-events="none">
      <g class="rich-chandelier-sway">
        <g class="fx-part rich-fx-emissive rich-emissive-ceiling${ceilCls}" data-fx-target="ceilingOn">
          <ellipse cx="0" cy="36" rx="44" ry="20" fill="url(#${p}-halo)"/>
        </g>
        <path d="M-24 31 C-16 26 -8 26 0 28 C8 26 16 26 24 31" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-24 31 C-16 26 -8 26 0 28 C8 26 16 26 24 31" fill="none" stroke="url(#${p}-brass)" stroke-width="1.5" stroke-linecap="round"/>
        <rect x="-5" y="23" width="10" height="6" rx="2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
        <circle cx="-24" cy="37" r="7.4" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_IN}"/>
        <circle cx="0" cy="38.5" r="8.2" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_OUT}"/>
        <circle cx="24" cy="37" r="7.4" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_IN}"/>
        <circle cx="-26" cy="34.5" r="2" fill="${CREAM_HI}" opacity="0.82"/>
        <circle cx="-2" cy="35.5" r="2.3" fill="${CREAM_HI}" opacity="0.85"/>
        <circle cx="22" cy="34.5" r="2" fill="${CREAM_HI}" opacity="0.82"/>
      </g>
    </g>
    <!-- Counter Copper Dome Pendant (cx=88, y=14..50) & Wing Bistro Pendants (cx=-98, 498) -->
    ${bistroPendant(88, 47, p, fx.ceilingOn, 'copper')}
    ${bistroPendant(-98, 49, p, fx.ceilingOn, 'rattan')}
    ${bistroPendant(498, 49, p, fx.ceilingOn, 'rattan')}
  `;

  const coreHutchMarkup = `
    <!-- Core Back-Wall Honey-Oak Boulangerie Bread & Coffee Hutch (x:22, y:176, w:88, h:74) -->
    <g class="rich-bakery-hutch" pointer-events="none">
      ${woodBox(22, 176, 88, 74, `url(#${p}-oak)`, '#8A5629', 3.5)}
      <rect x="26" y="180" width="80" height="46" rx="2" fill="#F8EBD4" stroke="${INK}" stroke-width="1"/>
      <line x1="42" y1="180" x2="42" y2="226" stroke="#DFC4A0" stroke-width="0.9"/>
      <line x1="58" y1="180" x2="58" y2="226" stroke="#DFC4A0" stroke-width="0.9"/>
      <line x1="74" y1="180" x2="74" y2="226" stroke="#DFC4A0" stroke-width="0.9"/>
      <line x1="90" y1="180" x2="90" y2="226" stroke="#DFC4A0" stroke-width="0.9"/>
      <!-- Warm Under-Shelf Amber Glow Strip (x:24..108, y:194..228) -->
      <g class="fx-part rich-kettle-vis${ketCls}" data-fx-target="kettleSteam">
        <rect x="26" y="197" width="80" height="28" fill="#FFD484" fill-opacity="0.26"/>
      </g>
      <!-- Upper Ceramic Flour/Sugar Canisters, Espresso Mugs & Sourdough Pastry Bar -->
      ${ceramicJar(35, 195, 10, 13, `url(#${p}-ceramic)`, `url(#${p}-oak)`)}
      <rect x="46" y="189" width="6.5" height="6" rx="1.5" fill="#FAD2DC" stroke="${INK}" stroke-width="0.9"/>
      <rect x="54.5" y="189" width="6.5" height="6" rx="1.5" fill="#CBE6C4" stroke="${INK}" stroke-width="0.9"/>
      <ellipse cx="74" cy="192" rx="11" ry="4.5" fill="#DF9B52" stroke="${INK}" stroke-width="1.1"/>
      <path d="M68 190 Q74 188 80 190" fill="none" stroke="#FFF2D6" stroke-width="1" stroke-linecap="round"/>
      ${ceramicJar(96, 195, 10, 13, '#DCEAD6', `url(#${p}-brass)`)}
      ${bevelSlab(24, 196, 84, 3, 3.5, '#F6CE98', `url(#${p}-oak)`)}
      <!-- Middle Coffee Bar Deck: Burr Grinder, Copper Pour-Over Kettle & Croissant Music Box -->
      <rect x="29" y="213" width="11" height="12" rx="1.8" fill="url(#${p}-walnut)" stroke="${INK}" stroke-width="1.1"/>
      <path d="M29 213 L32 208 L37 208 L40 213 Z" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
      <path d="M34.5 208 L34.5 205 L39 205" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
      <!-- Copper Gooseneck Pour-Over Kettle -->
      <path d="M46 225 L48 212 L57 212 L59 225 Z" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M58 221 C63 220 63 213 66 212" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M58 221 C63 220 63 213 66 212" fill="none" stroke="url(#${p}-copper)" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M47 214 C43 214 43 222 47 223" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="52.5" cy="212" rx="4.5" ry="1.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9"/>
      <!-- Animated Rising Kettle Steam -->
      <g class="fx-part rich-kettle-vis${ketCls}" data-fx-target="kettleSteam" data-fx-vis="kettle-on">
        <g transform="translate(54, 206)"><g class="rich-steam-a"><path d="M0 3 C-2.5 -1 2.5 -4 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.6" stroke-linecap="round"/></g></g>
        <g transform="translate(64, 208)"><g class="rich-steam-b"><path d="M0 3 C2 -1 -2 -4 0 -7" fill="none" stroke="${CREAM_HI}" stroke-width="1.4" stroke-linecap="round"/></g></g>
      </g>
      <!-- Wind-Up Ceramic Croissant Music Box (x:76..102, y:208..225) -->
      <g transform="translate(89, 225)">
        <g class="rich-prop-bounce prop-bakery_music_box bakery-music-box-prop" data-prop-id="bakery_music_box">
          <ellipse cx="0" cy="-4.5" rx="10.5" ry="4.5" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1.2"/>
          <rect x="-10.5" y="-6.5" width="21" height="4" rx="1.8" fill="#F6C8D4" stroke="${INK}" stroke-width="1.05"/>
          <path d="M-6.5 -8.5 C-7 -12.5 -3.5 -15 0 -15 C3.5 -15 7 -12.5 6.5 -8.5 C5.5 -6.8 2.8 -7 1.2 -8.2 C0.3 -8.9 -0.3 -8.9 -1.2 -8.2 C-2.8 -7 -5.5 -6.8 -6.5 -8.5 Z" fill="#E8A250" stroke="${INK}" stroke-width="1.15"/>
          <line x1="10.5" y1="-4.5" x2="14" y2="-4.5" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="14.8" cy="-6" r="1.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>
          <circle cx="14.8" cy="-3" r="1.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>
        </g>
      </g>
      ${bevelSlab(24, 226, 84, 3.2, 3.6, '#F6CE98', `url(#${p}-oak)`)}
      <!-- Lower Wicker Sourdough & Brioche Baskets -->
      ${wovenBasket(28, 232, 35, 14)}
      <ellipse cx="39" cy="232" rx="6" ry="3" fill="#E59F52" stroke="${INK}" stroke-width="0.95"/>
      <ellipse cx="51" cy="232" rx="6.5" ry="3.2" fill="#DDA059" stroke="${INK}" stroke-width="0.95"/>
      ${wovenBasket(69, 232, 35, 14)}
      <ellipse cx="80" cy="232" rx="6" ry="3" fill="#E7A65E" stroke="${INK}" stroke-width="0.95"/>
      <ellipse cx="92" cy="232" rx="6" ry="3" fill="#D89248" stroke="${INK}" stroke-width="0.95"/>
    </g>
  `;

  const leftWingMarkup = `
    <!-- Left Wing: French Patisserie Shopfront Window, Rose-Striped Awning & Dutch Half-Door (x:-196, y:46, w:174, h:204) -->
    <g class="rich-bakery-left-wing" pointer-events="none">
      <!-- Dutch Half-Door (x:-76..-22, y:56..250) -->
      ${woodBox(-76, 56, 54, 194, `url(#${p}-oak)`, '#885428', 4)}
      <rect x="-69" y="64" width="40" height="72" rx="3" fill="#D8F0FF" stroke="${INK}" stroke-width="${SW_IN}"/>
      <rect x="-69" y="64" width="40" height="72" rx="3" fill="url(#${p}-glass)"/>
      <line x1="-49" y1="64" x2="-49" y2="136" stroke="url(#${p}-oak)" stroke-width="2.4"/>
      <line x1="-49" y1="64" x2="-49" y2="136" stroke="${INK}" stroke-width="0.95"/>
      <line x1="-69" y1="100" x2="-29" y2="100" stroke="url(#${p}-oak)" stroke-width="2.4"/>
      <line x1="-69" y1="100" x2="-29" y2="100" stroke="${INK}" stroke-width="0.95"/>
      <!-- Hanging OUVERT Sign & Brass Shopkeeper Bell -->
      <path d="M-57 86 L-49 78 L-41 86" fill="none" stroke="${INK}" stroke-width="1"/>
      <rect x="-61" y="86" width="24" height="10" rx="2.5" fill="#FFFDF6" stroke="${INK}" stroke-width="1.1"/>
      <line x1="-57" y1="91" x2="-41" y2="91" stroke="#E27D8E" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M-32 58 L-27 58 L-25 65 L-31 65 Z" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
      ${bevelSlab(-78, 146, 58, 3, 4, '#F5CB94', `url(#${p}-oak)`)}
      <rect x="-68" y="158" width="38" height="76" rx="2.5" fill="#C98A4E" stroke="${INK}" stroke-width="1.1"/>
      <!-- Dutch Half-Door Brass Mail Slot & Peeking Wax-Sealed Envelope -->
      <rect x="-63" y="172" width="28" height="9.5" rx="2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.05"/>
      <rect x="-59.5" y="175.2" width="21" height="3.2" rx="1" fill="#3B2318"/>
      ${
        hasNewMail
          ? `<g class="rich-mail-slot-envelope">
               <polygon points="-58,177 -40,177 -38,191 -56,192" fill="#FFFDF5" stroke="${INK}" stroke-width="1.05" stroke-linejoin="round"/>
               <polyline points="-58,177 -48,185 -40,177" fill="none" stroke="#C8AE8E" stroke-width="0.9" stroke-linejoin="round"/>
               <circle cx="-48" cy="185" r="2.4" fill="${sealHex}" stroke="${INK}" stroke-width="0.75"/>
               <g transform="translate(-35, 173)">
                 <g class="rich-mail-sparkle">
                   <circle cx="0" cy="0" r="3.4" fill="#FFE680" fill-opacity="0.45"/>
                   <circle cx="0" cy="0" r="1.7" fill="#FFFDF4" stroke="#E8A234" stroke-width="0.7"/>
                 </g>
               </g>
             </g>`
          : ''
      }
      <circle cx="-32" cy="140" r="2.4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9"/>
      <!-- Mullioned French Patisserie Display Window (x:-196..-84, y:52..214) -->
      ${woodBox(-196, 52, 112, 198, `url(#${p}-oak)`, '#8A5629', 4)}
      <rect x="-188" y="60" width="96" height="122" rx="3" fill="#E6F5FF" stroke="${INK}" stroke-width="${SW_IN}"/>
      <path d="M-188 152 Q-155 142 -124 150 Q-106 145 -92 151 L-92 182 L-188 182 Z" fill="#D5E6C8"/>
      <rect x="-188" y="60" width="96" height="122" rx="3" fill="url(#${p}-glass)"/>
      <!-- Rose-Striped Scalloped Exterior Awning visible at Window Top -->
      <path d="M-192 56 L-88 56 L-84 82 L-196 82 Z" fill="#FFF8EE" stroke="${INK}" stroke-width="${SW_IN}"/>
      ${[-182, -158, -134, -110].map((sx) => `<polygon points="${sx},56 ${sx + 12},56 ${sx + 11},82 ${sx - 2},82" fill="#E88496"/>`).join('')}
      <path d="M-196 82 C-190 89 -182 89 -176 82 C-170 89 -162 89 -156 82 C-150 89 -142 89 -136 82 C-130 89 -122 89 -116 82 C-110 89 -102 89 -96 82 C-92 87 -87 87 -84 82" fill="#FFF8EE" stroke="${INK}" stroke-width="1.2"/>
      <!-- Tiered Brass Cake & Macaron Display Stand on Window Sill -->
      <line x1="-140" y1="132" x2="-140" y2="178" stroke="url(#${p}-brass)" stroke-width="2.4"/>
      <ellipse cx="-140" cy="176" rx="18" ry="3.5" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1"/>
      <ellipse cx="-140" cy="158" rx="15" ry="3.2" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1"/>
      <ellipse cx="-140" cy="142" rx="11" ry="2.6" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1"/>
      <circle cx="-145" cy="155" r="3" fill="#FF9EB4" stroke="${INK}" stroke-width="0.8"/>
      <circle cx="-135" cy="155" r="3" fill="#9ED8A0" stroke="${INK}" stroke-width="0.8"/>
      <circle cx="-140" cy="139" r="3.4" fill="#FFE07D" stroke="${INK}" stroke-width="0.8"/>
      ${bevelSlab(-192, 182, 104, 4, 4.5, '#F8D39E', `url(#${p}-oak)`)}
      <!-- Brass Coat & Baker-Apron Peg Rack + Umbrella Stand (x:-18..4, y:112..250) -->
      <rect x="-18" y="114" width="14" height="5" rx="2" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="-14" cy="116.5" r="1.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>
      <circle cx="-8" cy="116.5" r="1.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>
      <!-- Hanging Cream Linen Baker Apron & Straw Hat -->
      <path d="M-16 121 L-11 121 L-8 168 L-19 168 Z" fill="#FFF9EE" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <line x1="-17" y1="142" x2="-9" y2="142" stroke="#E88496" stroke-width="1.6"/>
      <ellipse cx="-8" cy="126" rx="7.5" ry="4.5" fill="#F2CE88" stroke="${INK}" stroke-width="1.05"/>
      <ellipse cx="-8" cy="126" rx="4" ry="2.4" fill="#E3B566" stroke="#D96B7E" stroke-width="1.1"/>
      <!-- Ceramic Umbrella Stand -->
      <rect x="-18" y="218" width="13" height="32" rx="3" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-12 218 L-14 202 C-14 198 -9 198 -9 201" fill="none" stroke="#D96B7E" stroke-width="2" stroke-linecap="round"/>
    </g>
  `;

  const rightWingMarkup = `
    <!-- Right Wing: Arched Honey & Flour Apothecary Pantry Wall (x:398, y:52, w:188, h:198) -->
    <g class="rich-bakery-right-wing" pointer-events="none">
      <path d="M402 250 L402 104 A90 54 0 0 1 582 104 L582 250 Z" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <path d="M410 246 L410 108 A82 48 0 0 1 574 108 L574 246 Z" fill="#FBF0DC" stroke="${INK}" stroke-width="1.1"/>
      <!-- Hanging Dried Wheat & Lavender Bundles from Brass Rail -->
      <line x1="426" y1="98" x2="558" y2="98" stroke="url(#${p}-brass)" stroke-width="2.2" stroke-linecap="round"/>
      ${[442, 474, 510, 542]
        .map(
          (hx, i) =>
            `<path d="M${hx} 98 L${hx - 4} 118 L${hx + 4} 118 Z" fill="${i % 2 === 0 ? '#E8C068' : '#A992D4'}" stroke="${INK}" stroke-width="0.9"/>`
        )
        .join('')}
      <!-- Shelf 1 (y=138): Golden Honeycomb Jars & Copper Mixing Bowls -->
      ${ceramicJar(430, 138, 14, 17, '#FFD56B', `url(#${p}-oak)`)}
      ${ceramicJar(450, 138, 14, 17, '#FFC94D', `url(#${p}-oak)`)}
      <path d="M476 128 L506 128 C504 136 498 138 491 138 C484 138 478 136 476 128 Z" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="1.15"/>
      ${ceramicJar(526, 138, 15, 18, `url(#${p}-ceramic)`, `url(#${p}-brass)`)}
      ${ceramicJar(548, 138, 13, 16, '#F4C6D2', `url(#${p}-oak)`)}
      ${bevelSlab(412, 138, 160, 3, 4, '#F5CB94', `url(#${p}-oak)`)}
      <!-- Shelf 2 (y=180): Apothecary Spice Bottles, Berry Jam & Scale -->
      ${[426, 444, 462].map((jx, idx) => ceramicJar(jx, 180, 12, 16, idx === 1 ? '#E86E7F' : '#F2D6A2', `url(#${p}-brass)`)).join('')}
      <ellipse cx="500" cy="176" rx="13" ry="4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.1"/>
      <rect x="494" y="166" width="12" height="10" rx="2" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1"/>
      <circle cx="500" cy="171" r="3" fill="#FFFDF6" stroke="${INK}" stroke-width="0.8"/>
      ${ceramicJar(536, 180, 16, 20, `url(#${p}-ceramic)`, `url(#${p}-oak)`)}
      ${ceramicJar(556, 180, 14, 17, '#CFE3C6', `url(#${p}-oak)`)}
      ${bevelSlab(412, 180, 160, 3, 4, '#F5CB94', `url(#${p}-oak)`)}
      <!-- Lower Flour Sacks & Wicker Drawers (y=186..246) -->
      ${wovenBasket(418, 208, 44, 34)}
      ${wovenBasket(470, 208, 44, 34)}
      <path d="M524 242 C522 222 526 206 534 204 L558 204 C566 206 570 222 568 242 Z" fill="#F7EFE0" stroke="${INK}" stroke-width="1.2"/>
      <line x1="532" y1="222" x2="560" y2="222" stroke="#D98B5F" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  `;

  const hits =
    showInteractive && !skipWallHits ? renderBakeryWallHits(rc) : '';

  return (
    wingPilasters(p, `url(#${p}-oak-h)`, '#8A5629', 250) +
    leftWingMarkup +
    rightWingMarkup +
    coreHutchMarkup +
    ceilingMarkup +
    hits
  );
}

function renderBakeryWallHits(rc) {
  const { fx } = rc;
  const mailList = Array.isArray(rc.livingHome?.mail) ? rc.livingHome.mail : [];
  const hasNewMail = mailList.some(
    (m) => m && !m.openedAt && (Number(m.deliverAt) || 0) <= rc.nowMs
  );
  return [
    richFxHit({
      x: 164,
      y: 14,
      w: 72,
      h: 34,
      roomId: 'bakery',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Patisserie chandelier glowing warm golden!',
      toastOff: 'Patisserie chandelier dimmed softly.',
      label: 'Toggle Patisserie Brass Chandelier',
      isOpen: fx.ceilingOn,
    }),
    richFxHit({
      x: 68,
      y: 14,
      w: 40,
      h: 38,
      roomId: 'bakery',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Patisserie chandelier glowing warm golden!',
      toastOff: 'Patisserie chandelier dimmed softly.',
      label: 'Toggle Copper Counter Pendant',
      isOpen: fx.ceilingOn,
    }),
    richActionHit({
      x: -72,
      y: 164,
      w: 46,
      h: 34,
      rx: 7,
      action: 'open-mail-slot',
      label: hasNewMail
        ? 'Open Brass Mail Slot (New Wax-Sealed Letter Waiting)'
        : 'Check Dutch Door Brass Mail Slot',
    }),
    richActionHit({
      x: 24,
      y: 105,
      w: 84,
      h: 24,
      rx: 6,
      action: 'open-wall-polaroids',
      label: 'View Pinned Memory Wall Polaroids',
    }),
    richActionHit({
      x: 22,
      y: 173,
      w: 88,
      h: 24,
      rx: 6,
      action: 'open-bakery-bar',
      label: 'Espresso and Pastry Bar: Pour Two Warm Mugs',
    }),
    richFxHit({
      x: 26,
      y: 198,
      w: 42,
      h: 38,
      roomId: 'bakery',
      fxKey: 'kettleSteam',
      sound: 'sizzle',
      burst: 'tea',
      toastOn: 'Fresh honey-cinnamon pour-over brewing!',
      toastOff: 'Pour-over kettle resting warm.',
      label: 'Brew Copper Pour-Over Kettle',
      isOpen: fx.kettleSteam,
    }),
    richPropHit({
      x: 74,
      y: 200,
      w: 34,
      h: 34,
      propId: 'bakery_music_box',
      label: 'Wind Up Ceramic Croissant Music Box',
    }),
  ].join('\n');
}

function renderLivingWallAndWings(rc) {
  // SACRED GUARANTEE: ZERO pixels in x:82..318, y:28..172 (tvScreenRect {x:84, y:32, w:232, h:135})
  const { p, fx, showInteractive, skipWallHits } = rc;
  const flCls = fx.floorLampOn ? ' is-fx-open' : '';

  const ceilingMarkup = `
    <!-- Right Flanking Pleated-Linen & Brass Ceiling Pendant (cx=344, y=14..54, strictly right of x=318!) -->
    ${dropRod(344, 28, `url(#${p}-brass)`, 15)}
    <g transform="translate(344, 0)" pointer-events="none">
      <g class="rich-lantern-sway">
        <g class="fx-part rich-fx-emissive rich-emissive-floor-lamp${flCls}" data-fx-target="floorLampOn">
          <circle cx="0" cy="46" r="24" fill="url(#${p}-halo)"/>
        </g>
        <polygon points="-14,50 14,50 9,30 -9,30" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <line x1="-8" y1="31" x2="-11" y2="49" stroke="#D9B97E" stroke-width="0.9"/>
        <line x1="0" y1="31" x2="0" y2="49" stroke="#D9B97E" stroke-width="0.9"/>
        <line x1="8" y1="31" x2="11" y2="49" stroke="#D9B97E" stroke-width="0.9"/>
        <rect x="-4" y="26" width="8" height="4" rx="1.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
      </g>
    </g>
    <!-- Side-Wing Brass Library Pendants (cx=-104 & cx=504) -->
    ${bistroPendant(-104, 52, p, fx.ceilingOn, 'copper')}
    ${bistroPendant(504, 52, p, fx.ceilingOn, 'copper')}
  `;

  const leftWingMarkup = `
    <!-- Left Wing: Floor-to-Ceiling Walnut Cinema Library & Lit Curio Wall (x:-198, y:40, w:184, h:210) -->
    <g class="rich-living-left-wing" pointer-events="none">
      ${woodBox(-198, 40, 184, 210, `url(#${p}-walnut)`, '#3E2313', 4)}
      <rect x="-190" y="48" width="168" height="148" rx="3" fill="#5E3922" stroke="${INK}" stroke-width="1.1"/>
      <!-- Warm Lit Curio Backlight -->
      <rect x="-188" y="50" width="164" height="144" fill="#FFD98E" fill-opacity="0.16"/>
      <!-- Shelf dividers -->
      ${[86, 124, 162].map((sy) => bevelSlab(-190, sy, 168, 2.5, 4, '#B67F56', `url(#${p}-walnut)`)).join('')}
      <rect x="-136" y="48" width="5" height="148" fill="url(#${p}-walnut)" stroke="${INK}" stroke-width="1"/>
      <rect x="-78" y="48" width="5" height="148" fill="url(#${p}-walnut)" stroke="${INK}" stroke-width="1"/>
      <!-- Row 1: Hardcover Books & Brass 16mm Film Reel -->
      ${[
        [-184, '#D96B6B', 24],
        [-177, '#E6B45A', 26],
        [-170, '#5E9888', 23],
        [-163, '#7C6BA8', 25],
        [-155, '#E28A6E', 22],
      ]
        .map(([bx, col, bh]) => `<rect x="${bx}" y="${86 - bh}" width="6.2" height="${bh}" rx="1" fill="${col}" stroke="${INK}" stroke-width="0.9"/>`)
        .join('')}
      <circle cx="-106" cy="72" r="11" fill="#C9A26B" stroke="${INK}" stroke-width="1.15"/>
      <circle cx="-106" cy="72" r="3.2" fill="#5E3922" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="-111" cy="68" r="1.8" fill="#5E3922"/>
      <circle cx="-101" cy="68" r="1.8" fill="#5E3922"/>
      <circle cx="-106" cy="78" r="1.8" fill="#5E3922"/>
      ${ceramicJar(-50, 86, 14, 19, '#9DC6B8', `url(#${p}-brass)`)}
      <!-- Row 2: Art Folios, Globe Curio & Stacked Novels -->
      ${[
        [-126, '#E59F66', 25],
        [-119, '#6C8EB8', 27],
        [-112, '#D87A8C', 23],
        [-105, '#8AB87A', 25],
        [-68, '#F2C97D', 26],
        [-61, '#C46D5E', 24],
        [-54, '#6B7EA8', 27],
      ]
        .map(([bx, col, bh]) => `<rect x="${bx}" y="${124 - bh}" width="6.2" height="${bh}" rx="1" fill="${col}" stroke="${INK}" stroke-width="0.9"/>`)
        .join('')}
      <rect x="-182" y="102" width="34" height="20" rx="2" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1"/>
      <circle cx="-165" cy="112" r="5.5" fill="#E8927C"/>
      <!-- Row 3: Vinyl Box Sets & Vintage Camera -->
      <rect x="-180" y="144" width="24" height="16" rx="2" fill="#3C3538" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="-168" cy="152" r="5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.95"/>
      ${[
        [-124, '#88B49E', 27],
        [-117, '#E8B86B', 28],
        [-110, '#D4726A', 26],
        [-66, '#A68AC8', 26],
        [-59, '#E29E72', 28],
      ]
        .map(([bx, col, bh]) => `<rect x="${bx}" y="${162 - bh}" width="6.2" height="${bh}" rx="1" fill="${col}" stroke="${INK}" stroke-width="0.9"/>`)
        .join('')}
      <!-- Rolling Brass Library Ladder Rail & Diagonal Ladder -->
      <line x1="-194" y1="50" x2="-18" y2="50" stroke="url(#${p}-brass)" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="-88" y1="50" x2="-112" y2="248" stroke="#B87E4E" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="-74" y1="50" x2="-98" y2="248" stroke="#B87E4E" stroke-width="3.4" stroke-linecap="round"/>
      ${[80, 112, 144, 176, 208, 236]
        .map((ry, idx) => {
          const lx = -88 - idx * 3.8;
          return `<line x1="${f1(lx)}" y1="${ry}" x2="${f1(lx + 14)}" y2="${ry}" stroke="${INK}" stroke-width="1.5"/>`;
        })
        .join('')}
      <!-- Lower Paneled Cabinet Doors (y:198..248) -->
      ${[-186, -130, -72].map((dx) => `<rect x="${dx}" y="202" width="48" height="40" rx="2" fill="#6D4126" stroke="${INK}" stroke-width="1.1"/><circle cx="${dx + 41}" cy="222" r="1.9" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>`).join('')}
    </g>
  `;

  const rightWingMarkup = `
    <!-- Right Wing: Mullioned Conservatory Bay Alcove (x:402, y:48, w:188, h:202) & Cocoa Bar Credenza -->
    <g class="rich-living-right-wing" pointer-events="none">
      ${woodBox(402, 48, 188, 166, `url(#${p}-oak)`, '#8A5629', 4)}
      <rect x="412" y="58" width="168" height="122" rx="3" fill="#CFE8F8" stroke="${INK}" stroke-width="${SW_IN}"/>
      <!-- Garden Foliage Silhouette Outside Bay Window -->
      <path d="M412 148 Q452 128 496 144 Q538 126 580 146 L580 180 L412 180 Z" fill="#7FB882"/>
      <rect x="412" y="58" width="168" height="122" rx="3" fill="url(#${p}-glass)"/>
      <!-- Mullion Grid -->
      <line x1="468" y1="58" x2="468" y2="180" stroke="url(#${p}-oak)" stroke-width="3.2"/>
      <line x1="468" y1="58" x2="468" y2="180" stroke="${INK}" stroke-width="1.1"/>
      <line x1="524" y1="58" x2="524" y2="180" stroke="url(#${p}-oak)" stroke-width="3.2"/>
      <line x1="524" y1="58" x2="524" y2="180" stroke="${INK}" stroke-width="1.1"/>
      <line x1="412" y1="114" x2="580" y2="114" stroke="url(#${p}-oak)" stroke-width="2.6"/>
      <line x1="412" y1="114" x2="580" y2="114" stroke="${INK}" stroke-width="1"/>
      <!-- Velvet Window Seat Cushion & Bolsters -->
      <rect x="410" y="182" width="172" height="14" rx="5" fill="url(#${p}-velvet-sage)" stroke="${INK}" stroke-width="1.2"/>
      <rect x="418" y="168" width="22" height="16" rx="4" transform="rotate(-8 429 176)" fill="url(#${p}-velvet-rose)" stroke="${INK}" stroke-width="1.1"/>
      <rect x="550" y="168" width="22" height="16" rx="4" transform="rotate(8 561 176)" fill="url(#${p}-velvet-caramel)" stroke="${INK}" stroke-width="1.1"/>
      <!-- Fluted Oak Cocoa & Popcorn Bar Credenza (x:412, y:212, w:134, h:56) -->
      ${shadowGrounded(479, 268, 66, 7)}
      ${bevelSlab(410, 214, 138, 4, 4, '#F4CA92', `url(#${p}-oak)`)}
      ${woodBox(412, 218, 134, 48, `url(#${p}-oak)`, '#8A5629', 3)}
      ${[424, 436, 448, 460, 472, 484, 496, 508, 520, 532].map((fxX) => `<line x1="${fxX}" y1="222" x2="${fxX}" y2="262" stroke="#9C6635" stroke-width="1" opacity="0.55"/>`).join('')}
      <!-- Retro Striped Popcorn Tub & Cocoa Carafe on Bar -->
      <polygon points="428,212 446,212 443,194 431,194" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
      <line x1="434" y1="195" x2="432" y2="211" stroke="#E2646E" stroke-width="2.2"/>
      <line x1="440" y1="195" x2="441" y2="211" stroke="#E2646E" stroke-width="2.2"/>
      <circle cx="434" cy="192" r="3.2" fill="#FFE694" stroke="${INK}" stroke-width="0.8"/>
      <circle cx="440" cy="191.5" r="3.4" fill="#FFF0B2" stroke="${INK}" stroke-width="0.8"/>
      ${ceramicJar(468, 212, 13, 16, '#F8C4D0', `url(#${p}-brass)`)}
      ${ceramicJar(486, 212, 12, 14, '#BFE2D6', `url(#${p}-brass)`)}
      <path d="M512 212 L515 196 L525 196 L528 212 Z" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="1.15"/>
    </g>
  `;

  const corePolaroidsMarkup = renderPinnedWallPolaroids(rc, 'living');

  const hits =
    showInteractive && !skipWallHits ? renderLivingWallHits(rc) : '';

  return (
    wingPilasters(p, `url(#${p}-walnut)`, '#4A2B18', 250) +
    leftWingMarkup +
    rightWingMarkup +
    corePolaroidsMarkup +
    ceilingMarkup +
    hits
  );
}

function renderLivingWallHits(rc) {
  const { fx } = rc;
  return [
    richActionHit({
      x: 18,
      y: 174,
      w: 58,
      h: 37,
      rx: 6,
      action: 'open-wall-polaroids',
      label: 'View Framed Living Room Polaroids',
    }),
    richFxHit({
      x: 324,
      y: 14,
      w: 40,
      h: 42,
      roomId: 'living',
      fxKey: 'floorLampOn',
      sound: 'woodClick',
      burst: 'sparkles',
      toastOn: 'Warm reading lamp pool toggled!',
      toastOff: 'Reading lamp dimmed for movie night.',
      label: 'Toggle Pleated Linen Reading Pendant',
      isOpen: fx.floorLampOn,
    }),
    richFxHit({
      x: -124,
      y: 14,
      w: 40,
      h: 42,
      roomId: 'living',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Cinema library pendants glowing!',
      toastOff: 'Library pendants dimmed.',
      label: 'Toggle Left Library Pendant',
      isOpen: fx.ceilingOn,
    }),
    richFxHit({
      x: 484,
      y: 14,
      w: 40,
      h: 42,
      roomId: 'living',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Cinema library pendants glowing!',
      toastOff: 'Library pendants dimmed.',
      label: 'Toggle Conservatory Pendant',
      isOpen: fx.ceilingOn,
    }),
  ].join('\n');
}

function renderKitchenWallAndWings(rc) {
  const { p, fx, showInteractive, skipWallHits } = rc;
  const cabCls = fx.underCabOn ? ' is-fx-open' : '';
  const ceilCls = fx.ceilingOn ? ' is-fx-open' : '';
  const tapCls = fx.sinkTapOn ? ' is-fx-open' : '';

  const islandPendant = (cx) => `
    ${dropRod(cx, 32, `url(#${p}-brass)`, 16)}
    <g transform="translate(${cx}, 0)" pointer-events="none">
      <g class="rich-chandelier-sway">
        <g class="fx-part rich-fx-emissive rich-emissive-under-cab${cabCls}" data-fx-target="underCabOn">
          <circle cx="0" cy="52" r="24" fill="url(#${p}-halo)"/>
          <ellipse cx="0" cy="52" rx="7" ry="3.2" fill="#FFFDF4" stroke="${INK}" stroke-width="0.8"/>
        </g>
        <path d="M-16 52 C-15 35 15 35 16 52 Z" fill="#9AC4A6" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <line x1="-15" y1="51" x2="15" y2="51" stroke="${CREAM_HI}" stroke-width="1.2"/>
        <rect x="-4" y="31" width="8" height="4.5" rx="1.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
      </g>
    </g>
  `;

  const ceilingMarkup = `
    <!-- Twin Enamel & Brass Bistro Dome Pendants over Island (cx=114 & cx=172, y=16..56) -->
    ${islandPendant(114)}
    ${islandPendant(172)}
    <!-- Pleated Milk-Glass Breakfast Pendant (cx=318, y=16..50) -->
    ${dropRod(318, 28, `url(#${p}-brass)`, 16)}
    <g transform="translate(318, 0)" pointer-events="none">
      <g class="rich-lantern-sway">
        <g class="fx-part rich-fx-emissive rich-emissive-ceiling${ceilCls}" data-fx-target="ceilingOn">
          <circle cx="0" cy="46" r="22" fill="url(#${p}-halo)"/>
        </g>
        <path d="M-14 48 C-12 31 12 31 14 48 C8 50 -8 50 -14 48 Z" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_OUT}"/>
        <rect x="-3.5" y="27" width="7" height="4" rx="1.4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
      </g>
    </g>
    <!-- Side-Wing Copper Lantern Pendants (cx=-98 & cx=498) -->
    ${bistroPendant(-98, 50, p, fx.ceilingOn, 'copper')}
    ${bistroPendant(498, 50, p, fx.ceilingOn, 'copper')}
  `;

  const coreBuiltInsMarkup = `
    <!-- 1. Narrow Oak Spice & Olive-Oil Pull-Out Cabinet + Upper Mug Shelf (x:99, y:122, w:30, h:128) -->
    <g class="rich-kitchen-spice-nook" pointer-events="none">
      <g class="fx-part rich-fx-emissive rich-emissive-under-cab${cabCls}" data-fx-target="underCabOn">
        <rect x="99" y="148" width="30" height="54" fill="#FFE294" fill-opacity="0.32"/>
      </g>
      <!-- Upper Oak Mug Shelf (y:122..150) -->
      ${woodBox(99, 122, 30, 26, `url(#${p}-oak)`, '#8A5629', 2.5)}
      <rect x="103" y="135" width="8" height="9" rx="2" fill="#FAD2DC" stroke="${INK}" stroke-width="1"/>
      <rect x="116" y="135" width="8" height="9" rx="2" fill="#CBE6C4" stroke="${INK}" stroke-width="1"/>
      ${bevelSlab(99, 148, 30, 2.5, 3, '#F6CE98', `url(#${p}-oak)`)}
      <!-- Stone Mortar & Herb Spice Rack (y:168..200) -->
      <g transform="translate(114, 198)">
        <g class="rich-prop-bounce prop-kitchen_spice_grind kitchen-spice-grind-prop" data-prop-id="kitchen_spice_grind">
          <line x1="2" y1="-10" x2="7" y2="-18" stroke="#E2B986" stroke-width="3" stroke-linecap="round"/>
          <line x1="2" y1="-10" x2="7" y2="-18" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M-8 -10 L8 -10 L6 -1 C4 1 -4 1 -6 -1 Z" fill="#A9A29A" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>
          <ellipse cx="0" cy="-10" rx="8" ry="2.2" fill="#C9C3BA" stroke="${INK}" stroke-width="1"/>
          <circle cx="-2" cy="-10.2" r="1.4" fill="#63AD5E"/>
          <circle cx="2" cy="-10" r="1.2" fill="#7DCE72"/>
        </g>
      </g>
      <rect x="101" y="168" width="26" height="3" rx="1.2" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="0.95"/>
      <rect x="103" y="159" width="6" height="9" rx="1.5" fill="#DCEFD8" stroke="${INK}" stroke-width="0.9"/>
      <rect x="111" y="158" width="6" height="10" rx="1.5" fill="#F8D5A8" stroke="${INK}" stroke-width="0.9"/>
      <rect x="119" y="160" width="6" height="8" rx="1.5" fill="#F5B4A8" stroke="${INK}" stroke-width="0.9"/>
      <!-- Lower Pull-Out Oak Spice & Olive-Oil Cabinet (y:200..250) -->
      ${bevelSlab(99, 200, 30, 3, 3.5, '#F6CE98', `url(#${p}-oak)`)}
      ${woodBox(99, 203.5, 30, 46.5, `url(#${p}-oak)`, '#8A5629', 2.5)}
      <rect x="103" y="209" width="22" height="35" rx="1.8" fill="none" stroke="#9B6635" stroke-width="1"/>
      <line x1="114" y1="220" x2="114" y2="232" stroke="url(#${p}-brass)" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- 2. Porcelain Apron-Front Farmhouse Sink & Brass Gooseneck Faucet (x:250, y:190, w:54, h:60) -->
    <g class="rich-kitchen-farmhouse-sink" pointer-events="none">
      <g class="fx-part rich-fx-emissive rich-emissive-under-cab${cabCls}" data-fx-target="underCabOn">
        <rect x="252" y="174" width="50" height="30" fill="#FFE39A" fill-opacity="0.24"/>
      </g>
      ${bevelSlab(250, 204, 54, 4, 4, '#F5CB94', `url(#${p}-oak)`)}
      ${woodBox(250, 208, 54, 42, `url(#${p}-oak)`, '#8A5629', 2.5)}
      <!-- Glazed Porcelain Fluted Apron Front -->
      <rect x="254" y="206" width="46" height="20" rx="3" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${[262, 270, 278, 286, 294].map((fxX) => `<line x1="${fxX}" y1="209" x2="${fxX}" y2="223" stroke="#D5C4AC" stroke-width="1"/>`).join('')}
      <!-- Lower Twin Under-Sink Doors -->
      <line x1="277" y1="227" x2="277" y2="248" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="273" cy="237" r="1.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>
      <circle cx="281" cy="237" r="1.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>
      <!-- Berry Colander on Left Rim -->
      <path d="M254 201 L266 201 L264 205 L256 205 Z" fill="#9ED6C8" stroke="${INK}" stroke-width="1"/>
      <circle cx="258" cy="200" r="2" fill="#E85A6B"/>
      <circle cx="262" cy="199.5" r="2.1" fill="#F26D7D"/>
      <!-- Brass Gooseneck Faucet (cx=274, clears Matcha shelf x>=280) -->
      <path d="M272 204 L272 193 C272 188 280 188 280 194" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M272 204 L272 193 C272 188 280 188 280 194" fill="none" stroke="url(#${p}-brass)" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="267" cy="202" r="2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
      <circle cx="277" cy="202" r="2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
      <!-- Animated Water Stream + Rising Soap Bubbles -->
      <g class="fx-part rich-sink-vis${tapCls}" data-fx-target="sinkTapOn" data-fx-vis="sink-tap-on">
        <g transform="translate(280, 194)">
          <g class="rich-water-stream">
            <rect x="-1.6" y="0" width="3.2" height="12" rx="1.5" fill="#9BE0FF"/>
            <line x1="-0.4" y1="1" x2="-0.4" y2="11" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round"/>
          </g>
        </g>
        <ellipse cx="280" cy="205.5" rx="6" ry="2" fill="#C9F0FF" stroke="#7AC8EE" stroke-width="0.8"/>
        <g transform="translate(275, 203)"><g class="rich-soap-bubble-a"><circle cx="0" cy="0" r="2.2" fill="#FFFFFF" fill-opacity="0.85" stroke="#8AD2F4" stroke-width="0.8"/></g></g>
        <g transform="translate(284, 204)"><g class="rich-soap-bubble-b"><circle cx="0" cy="0" r="1.9" fill="#FFFFFF" fill-opacity="0.85" stroke="#8AD2F4" stroke-width="0.8"/></g></g>
      </g>
    </g>

    <!-- 3. Oak Dish-Drying & Berry Basket Side Cabinet (x:340, y:206, w:48, h:44; clears QuestionJar at (320,224)) -->
    <g class="rich-kitchen-side-cabinet" pointer-events="none">
      ${bevelSlab(340, 210, 48, 3.5, 3.5, '#F5CB94', `url(#${p}-oak)`)}
      ${woodBox(340, 213.5, 48, 36.5, `url(#${p}-oak)`, '#8A5629', 2.5)}
      <!-- Gingham Tea Towel Drape -->
      <path d="M346 213 L358 213 L357 232 C353 234 349 233 345 232 Z" fill="#FFE699" stroke="${INK}" stroke-width="1"/>
      <line x1="346" y1="220" x2="357" y2="220" stroke="#E89A6C" stroke-width="1.2"/>
      <line x1="346" y1="226" x2="357" y2="226" stroke="#E89A6C" stroke-width="1.2"/>
      <!-- Beechwood Plate Drying Rack & Pastel Plates on Top -->
      <ellipse cx="354" cy="202" rx="3" ry="7" fill="#FAD2DC" stroke="${INK}" stroke-width="1"/>
      <ellipse cx="360" cy="202" rx="3" ry="7" fill="#FFFDF7" stroke="${INK}" stroke-width="1"/>
      <ellipse cx="366" cy="202" rx="3" ry="7" fill="#CBE8C4" stroke="${INK}" stroke-width="1"/>
      <rect x="348" y="205" width="24" height="3" rx="1" fill="url(#${p}-birch)" stroke="${INK}" stroke-width="0.95"/>
      <!-- Punnet of Blueberries -->
      <rect x="374" y="202" width="11" height="6" rx="1.4" fill="#A6D4E8" stroke="${INK}" stroke-width="0.95"/>
      <circle cx="377" cy="201.5" r="1.7" fill="#5A6EC8"/>
      <circle cx="380" cy="201" r="1.8" fill="#4A5CB8"/>
      <circle cx="382.5" cy="201.8" r="1.6" fill="#6B7EE0"/>
    </g>
  `;

  const leftWingMarkup = `
    <!-- Left Wing: Walk-In French Glass Butler's Larder Hutch (x:-196, y:46, w:184, h:204) -->
    <g class="rich-kitchen-left-wing" pointer-events="none">
      ${woodBox(-196, 46, 184, 204, `url(#${p}-birch)`, '#B2926A', 4)}
      <!-- Upper Mullioned Glass Doors (y:56..168) -->
      ${[-188, -128, -68]
        .map(
          (gx, idx) =>
            `<rect x="${gx}" y="56" width="52" height="112" rx="2.5" fill="#FBF5E8" stroke="${INK}" stroke-width="1.15"/>` +
            `<line x1="${gx + 4}" y1="94" x2="${gx + 48}" y2="94" stroke="#C9A87C" stroke-width="2.5"/>` +
            `<line x1="${gx + 4}" y1="132" x2="${gx + 48}" y2="132" stroke="#C9A87C" stroke-width="2.5"/>` +
            ceramicJar(gx + 16, 93, 12, 17, idx === 1 ? '#F2C678' : '#E8D5B0', `url(#${p}-oak)`) +
            ceramicJar(gx + 36, 93, 13, 19, '#DFB888', `url(#${p}-oak)`) +
            ceramicJar(gx + 18, 131, 14, 18, idx === 0 ? '#D96D5E' : '#9CC49A', `url(#${p}-brass)`) +
            ceramicJar(gx + 37, 131, 12, 16, `url(#${p}-ceramic)`, `url(#${p}-oak)`) +
            `<rect x="${gx}" y="56" width="52" height="112" rx="2.5" fill="url(#${p}-glass)" stroke="${INK}" stroke-width="1.1"/>`
        )
        .join('')}
      <!-- Hanging Copper Skillets & Braided Garlic -->
      <circle cx="-162" cy="152" r="8.5" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="1.1"/>
      <line x1="-162" y1="136" x2="-162" y2="144" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="-102" cy="153" r="9.5" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="1.1"/>
      <line x1="-102" y1="136" x2="-102" y2="144" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="-42" cy="146" r="3.4" fill="#FFF9EE" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="-40" cy="152" r="3.4" fill="#FFF9EE" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="-44" cy="157" r="3.2" fill="#FFF9EE" stroke="${INK}" stroke-width="0.9"/>
      ${bevelSlab(-198, 172, 188, 4, 4.5, '#F6CE98', `url(#${p}-oak)`)}
      <!-- Lower Wicker Root-Vegetable Drawers -->
      ${wovenBasket(-186, 186, 50, 26)}
      ${wovenBasket(-128, 186, 50, 26)}
      ${wovenBasket(-70, 186, 50, 26)}
      ${wovenBasket(-186, 218, 50, 26)}
      ${wovenBasket(-128, 218, 50, 26)}
      ${wovenBasket(-70, 218, 50, 26)}
    </g>
  `;

  const rightWingMarkup = `
    <!-- Right Wing: Pastel Sage Plate-Rack Welsh Dresser & Garden Dutch Doorway (x:402, y:48, w:186, h:202) -->
    <g class="rich-kitchen-right-wing" pointer-events="none">
      <!-- Pastel Sage Welsh Dresser (x:402..514, y:52..250) -->
      ${woodBox(402, 52, 112, 198, `url(#${p}-velvet-sage)`, '#4F704D', 4)}
      <rect x="410" y="62" width="96" height="108" rx="3" fill="#FFF9EE" stroke="${INK}" stroke-width="1.1"/>
      ${[98, 134].map((sy) => bevelSlab(410, sy, 96, 2.5, 3.5, '#CBE2C6', `url(#${p}-velvet-sage)`)).join('')}
      <!-- Bone-China Floral Plates & Pastel Teapots -->
      ${[426, 456, 486]
        .map(
          (px, idx) =>
            `<circle cx="${px}" cy="82" r="11.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.1"/>` +
            `<circle cx="${px}" cy="82" r="7.5" fill="none" stroke="${idx === 1 ? '#E88496' : '#7AA8D6'}" stroke-width="1.2" stroke-dasharray="3 2"/>`
        )
        .join('')}
      ${[428, 458, 488]
        .map(
          (px, idx) =>
            `<circle cx="${px}" cy="118" r="10.5" fill="${idx === 0 ? '#FAD4DC' : idx === 1 ? '#FFF4C4' : '#D4ECFA'}" stroke="${INK}" stroke-width="1.1"/>`
        )
        .join('')}
      <ellipse cx="442" cy="158" rx="11" ry="8" fill="#F8C2CC" stroke="${INK}" stroke-width="1.15"/>
      <path d="M453 156 L459 152" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      ${ceramicJar(482, 166, 14, 18, `url(#${p}-ceramic)`, `url(#${p}-brass)`)}
      ${bevelSlab(400, 172, 116, 4, 4.5, '#F6CE98', `url(#${p}-oak)`)}
      <rect x="410" y="184" width="44" height="56" rx="2" fill="#7DA678" stroke="${INK}" stroke-width="1.1"/>
      <rect x="460" y="184" width="44" height="56" rx="2" fill="#7DA678" stroke="${INK}" stroke-width="1.1"/>
      <!-- Sunlit Garden Dutch Doorway (x:524..588, y:56..250) -->
      ${woodBox(524, 56, 64, 194, `url(#${p}-birch)`, '#B2926A', 4)}
      <rect x="532" y="64" width="48" height="82" rx="3" fill="#D8F2FF" stroke="${INK}" stroke-width="1.1"/>
      <path d="M532 124 Q554 112 580 122 L580 146 L532 146 Z" fill="#92CF88"/>
      <rect x="532" y="64" width="48" height="82" rx="3" fill="url(#${p}-glass)"/>
      <!-- Hanging Rosemary Wreath on Garden Door -->
      <circle cx="556" cy="104" r="12" fill="none" stroke="#4F9E54" stroke-width="4"/>
      <circle cx="556" cy="104" r="12" fill="none" stroke="${INK}" stroke-width="1"/>
      <circle cx="556" cy="92" r="3" fill="#E86E7F" stroke="${INK}" stroke-width="0.8"/>
    </g>
  `;

  const hits =
    showInteractive && !skipWallHits ? renderKitchenWallHits(rc) : '';

  return (
    wingPilasters(p, `url(#${p}-oak-h)`, '#8A5629', 250) +
    leftWingMarkup +
    rightWingMarkup +
    coreBuiltInsMarkup +
    ceilingMarkup +
    hits
  );
}

function renderKitchenWallHits(rc) {
  const { fx } = rc;
  return [
    richFxHit({
      x: 94,
      y: 16,
      w: 98,
      h: 42,
      roomId: 'kitchen',
      fxKey: 'underCabOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Island pendants & under-cabinet task glow lit!',
      toastOff: 'Kitchen task lights softened.',
      label: 'Toggle Twin Island Pendants and Task Lights',
      isOpen: fx.underCabOn,
    }),
    richFxHit({
      x: 298,
      y: 16,
      w: 40,
      h: 36,
      roomId: 'kitchen',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Breakfast nook pendant glowing!',
      toastOff: 'Breakfast pendant dimmed.',
      label: 'Toggle Milk-Glass Breakfast Pendant',
      isOpen: fx.ceilingOn,
    }),
    richFxHit({
      x: 250,
      y: 192,
      w: 44,
      h: 38,
      roomId: 'kitchen',
      fxKey: 'sinkTapOn',
      sound: 'waterSplash',
      burst: 'waves',
      toastOn: 'Rinsing fresh garden berries in the farmhouse sink!',
      toastOff: 'Turned off the brass farmhouse faucet.',
      label: 'Toggle Brass Farmhouse Sink Faucet',
      isOpen: fx.sinkTapOn,
    }),
    richPropHit({
      x: 99,
      y: 166,
      w: 30,
      h: 42,
      propId: 'kitchen_spice_grind',
      label: 'Grind Fresh Herbs in Stone Mortar',
    }),
  ].join('\n');
}

function renderOfficeWallAndWings(rc) {
  const { p, fx, showInteractive, skipWallHits } = rc;
  const ceilCls = fx.ceilingOn ? ' is-fx-open' : '';

  const ceilingMarkup = `
    <!-- Woven Rattan & Frosted-Opal Atelier Drum Pendant (cx=200, y=14..42, clears studio_win y=48) -->
    ${dropRod(200, 22, `url(#${p}-brass)`, 14)}
    <g transform="translate(200, 0)" pointer-events="none">
      <g class="rich-chandelier-sway">
        <g class="fx-part rich-fx-emissive rich-emissive-ceiling${ceilCls}" data-fx-target="ceilingOn">
          <ellipse cx="0" cy="36" rx="38" ry="18" fill="url(#${p}-halo)"/>
        </g>
        <rect x="-24" y="22" width="48" height="17" rx="5" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}"/>
        <line x1="-22" y1="28" x2="22" y2="28" stroke="${GRAIN}" stroke-width="0.9" opacity="0.55"/>
        <line x1="-22" y1="33" x2="22" y2="33" stroke="${GRAIN}" stroke-width="0.9" opacity="0.55"/>
        <ellipse cx="0" cy="39" rx="20" ry="3.4" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="1.1"/>
      </g>
    </g>
    <!-- Side-Wing Atelier Pendants (cx=-98 & cx=498) -->
    ${bistroPendant(-98, 49, p, fx.ceilingOn, 'rattan')}
    ${bistroPendant(498, 49, p, fx.ceilingOn, 'rattan')}
  `;

  const leftWingMarkup = `
    <!-- Left Wing: Cork Inspiration Pinboard & Gouache Swatch Wall (x:-196, y:44, w:186, h:206) -->
    <g class="rich-office-left-wing" pointer-events="none">
      <!-- Large Birch-Framed Cork Storyboard Pinboard (x:-192..-20, y:48..174) -->
      ${woodBox(-192, 48, 172, 126, `url(#${p}-birch)`, '#B2926A', 4)}
      <rect x="-184" y="56" width="156" height="110" rx="2.5" fill="#D5A26E" stroke="${INK}" stroke-width="1.1"/>
      <!-- Pinned Ghibli Landscape Storyboard Cards & Swatch Strips -->
      <g transform="translate(-156, 84) rotate(-4)">
        <rect x="-20" y="-16" width="40" height="30" rx="2" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
        <rect x="-17" y="-13" width="34" height="19" fill="#9ED6F4"/>
        <path d="M-17 2 Q-4 -6 8 1 L17 -3 L17 6 L-17 6 Z" fill="#7AC278"/>
        <circle cx="0" cy="-14" r="1.8" fill="#E85D6E"/>
      </g>
      <g transform="translate(-102, 82) rotate(3)">
        <rect x="-18" y="-16" width="36" height="30" rx="2" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
        <rect x="-15" y="-13" width="30" height="19" fill="#FFD2B4"/>
        <circle cx="4" cy="-5" r="4.5" fill="#FF8C66"/>
        <circle cx="0" cy="-14" r="1.8" fill="#5D9CE8"/>
      </g>
      <!-- Gouache Pantone Swatch Strip -->
      <g transform="translate(-54, 88) rotate(-2)">
        <rect x="-12" y="-22" width="24" height="44" rx="2" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
        <rect x="-9" y="-19" width="18" height="8" fill="#F28A9E"/>
        <rect x="-9" y="-9" width="18" height="8" fill="#FFD97D"/>
        <rect x="-9" y="1" width="18" height="8" fill="#8ED09C"/>
        <rect x="-9" y="11" width="18" height="8" fill="#7FB8E6"/>
      </g>
      <!-- Lower Storyboard Polaroids & String Connection -->
      <path d="M-156 126 Q-108 138 -56 124" fill="none" stroke="#FFF6E2" stroke-width="1.1" stroke-dasharray="3 2"/>
      <rect x="-172" y="122" width="28" height="32" rx="2" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
      <rect x="-169" y="125" width="22" height="20" fill="#CBE6C4"/>
      <rect x="-128" y="126" width="34" height="28" rx="2" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
      <rect x="-125" y="129" width="28" height="18" fill="#DFCEFA"/>
      <!-- Floating Gouache & Brush Shelf (y:194) -->
      ${bevelSlab(-188, 198, 164, 3.5, 4, '#FBF0DE', `url(#${p}-birch)`)}
      ${ceramicJar(-166, 198, 12, 15, `url(#${p}-ceramic)`, `url(#${p}-brass)`)}
      <line x1="-168" y1="183" x2="-172" y2="173" stroke="#C87A4B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="-164" y1="183" x2="-162" y2="171" stroke="#5B84B2" stroke-width="1.8" stroke-linecap="round"/>
      ${[-140, -126, -112, -98].map((tx, idx) => `<rect x="${tx}" y="186" width="10" height="12" rx="1.6" fill="${['#FF92A8', '#FFE07A', '#88D49E', '#84C2F4'][idx]}" stroke="${INK}" stroke-width="0.95"/>`).join('')}
      <!-- Wooden Artist Posable Mannequin -->
      <circle cx="-54" cy="176" r="3.5" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1"/>
      <rect x="-57" y="180" width="6" height="10" rx="2" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1"/>
      <line x1="-55" y1="190" x2="-57" y2="198" stroke="${INK}" stroke-width="1.4"/>
      <line x1="-53" y1="190" x2="-51" y2="198" stroke="${INK}" stroke-width="1.4"/>
    </g>
  `;

  const rightWingMarkup = `
    <!-- Right Wing: Slatted Acoustic Oak Archive & Gold-Vinyl Wall (x:400, y:44, w:190, h:206) -->
    <g class="rich-office-right-wing" pointer-events="none">
      ${woodBox(402, 46, 186, 204, `url(#${p}-oak)`, '#8A5629', 4)}
      ${Array.from({ length: 17 }, (_, i) => 410 + i * 10.5)
        .map((sx) => `<line x1="${f1(sx)}" y1="50" x2="${f1(sx)}" y2="246" stroke="#7A4B24" stroke-width="1.8" opacity="0.58"/>`)
        .join('')}
      <!-- Framed Gold & Pastel Vinyl Record Plaques -->
      ${[
        [424, '#F5C452', '#2E2A32'],
        [480, '#FF9EB4', '#2E2A32'],
        [536, '#8ACCF0', '#2E2A32'],
      ]
        .map(
          ([vx, discCol, rimCol]) =>
            `<rect x="${vx}" y="64" width="42" height="50" rx="3" fill="#FFFDF8" stroke="${INK}" stroke-width="1.2"/>` +
            `<circle cx="${vx + 21}" cy="86" r="14" fill="${rimCol}" stroke="${INK}" stroke-width="1"/>` +
            `<circle cx="${vx + 21}" cy="86" r="6" fill="${discCol}" stroke="${INK}" stroke-width="0.8"/>` +
            `<rect x="${vx + 10}" y="105" width="22" height="4" rx="1" fill="${discCol}"/>`
        )
        .join('')}
      <!-- Pour-Over Coffee Fuel Credenza (x:412, y:212, w:124, h:56) -->
      ${shadowGrounded(474, 268, 62, 7)}
      ${bevelSlab(410, 214, 128, 4, 4, '#FBF0DE', `url(#${p}-birch)`)}
      ${woodBox(412, 218, 124, 48, `url(#${p}-birch)`, '#B2926A', 3)}
      <line x1="474" y1="220" x2="474" y2="264" stroke="${INK}" stroke-width="1.1"/>
      <!-- Chemex Glass Carafe, Gooseneck Kettle & Stacked Art Monographs -->
      <polygon points="428,212 440,212 436,202 440,194 428,194 432,202" fill="#E4F6FF" stroke="${INK}" stroke-width="1.1"/>
      <rect x="430" y="200" width="8" height="4" rx="1" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="0.85"/>
      <path d="M452 212 L454 200 L462 200 L464 212 Z" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="1.1"/>
      <rect x="484" y="206" width="34" height="6" rx="1.2" fill="#8FB78A" stroke="${INK}" stroke-width="1"/>
      <rect x="487" y="200" width="28" height="6" rx="1.2" fill="#E8927C" stroke="${INK}" stroke-width="1"/>
    </g>
  `;

  const hits =
    showInteractive && !skipWallHits ? renderOfficeWallHits(rc) : '';

  return (
    wingPilasters(p, `url(#${p}-birch)`, '#9E7E58', 250) +
    leftWingMarkup +
    rightWingMarkup +
    ceilingMarkup +
    hits
  );
}

function renderOfficeWallHits(rc) {
  const { fx } = rc;
  return [
    richFxHit({
      x: 168,
      y: 14,
      w: 64,
      h: 30,
      roomId: 'office',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Studio overhead & reading-nook lamps glowing!',
      toastOff: 'Studio overhead lamps dimmed.',
      label: 'Toggle Woven Rattan Drum Pendant',
      isOpen: fx.ceilingOn,
    }),
    richActionHit({
      x: 175,
      y: 201,
      w: 50,
      h: 29,
      rx: 6,
      action: 'open-wall-polaroids',
      label: 'View Studio Desk Polaroid Frame',
    }),
  ].join('\n');
}

function renderGardenWallAndWings(rc) {
  const { p, fx, showInteractive, skipWallHits } = rc;
  const lanCls = fx.lanternOn ? ' is-fx-open' : '';
  const fireCls = fx.firepitOn ? ' is-fx-open' : '';

  const renderWingPergola = (x0, x1) => {
    const w = x1 - x0;
    const bulbs = [];
    for (let bx = x0 + 24; bx <= x1 - 20; bx += 42) {
      bulbs.push(bx);
    }
    return `
      <g class="rich-garden-wing-pergola" pointer-events="none">
        <rect x="${x0}" y="12" width="${w}" height="9" rx="2" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}"/>
        ${Array.from({ length: Math.floor(w / 32) }, (_, i) => x0 + 14 + i * 32)
          .map((rx) => `<rect x="${rx}" y="6" width="8" height="20" rx="1.5" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.1"/>`)
          .join('')}
        <!-- Cascading Wisteria Racemes & Climbing Blush Roses -->
        ${bulbs
          .map(
            (bx, idx) =>
              `<ellipse cx="${bx - 12}" cy="24" rx="12" ry="6" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="1"/>` +
              `<path d="M${bx - 14} 28 C${bx - 17} 38 ${bx - 11} 44 ${bx - 13} 50 C${bx - 9} 44 ${bx - 8} 36 ${bx - 10} 28 Z" fill="${idx % 2 === 0 ? '#C7A8F2' : '#FFB2C8'}" stroke="${INK}" stroke-width="0.95"/>`
          )
          .join('')}
        <!-- Festoon Cord & Glass-Bell Fairy Lanterns -->
        <path d="M${x0} 22 Q${f1((x0 + x1) * 0.5)} 38 ${x1} 22" fill="none" stroke="${INK}" stroke-width="1.3"/>
        ${bulbs
          .map(
            (bx) =>
              `<g class="fx-part rich-fx-emissive rich-emissive-lantern${lanCls}" data-fx-target="lanternOn">` +
              `<circle cx="${bx}" cy="34" r="14" fill="url(#${p}-halo)"/>` +
              `</g>` +
              `<line x1="${bx}" y1="27" x2="${bx}" y2="31" stroke="${INK}" stroke-width="1.1"/>` +
              `<circle cx="${bx}" cy="34" r="3.6" fill="#FFF6C4" stroke="${INK}" stroke-width="1"/>`
          )
          .join('')}
      </g>
    `;
  };

  const stoneLantern = (cx, by) => `
    <g transform="translate(${cx}, ${by})" pointer-events="none">
      <rect x="-5" y="-6" width="10" height="6" rx="1.5" fill="#9E9A90" stroke="${INK}" stroke-width="1"/>
      <rect x="-3" y="-14" width="6" height="8" fill="#B5B0A4" stroke="${INK}" stroke-width="1"/>
      <rect x="-6" y="-22" width="12" height="8" rx="1.5" fill="#C6C1B5" stroke="${INK}" stroke-width="1.05"/>
      <rect x="-3.5" y="-20" width="7" height="4.5" rx="1" fill="#FFE69A" stroke="${INK}" stroke-width="0.8"/>
      <polygon points="-9,-22 9,-22 0,-29" fill="#9A968B" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    </g>
  `;

  const coreFirepitMarkup = `
    <!-- Carved Stone Terrace Firepit Bowl with Cedar Logs (x:182, y:238, w:52, h:28; above walkBounds.minY=264) -->
    <g class="rich-garden-firepit" pointer-events="none">
      ${shadowGrounded(208, 263, 27, 7)}
      <g class="fx-part rich-firepit-vis${fireCls}" data-fx-target="firepitOn">
        <ellipse cx="208" cy="260" rx="42" ry="13" fill="#FF9E44" fill-opacity="0.28"/>
      </g>
      <!-- Carved River-Stone Basin -->
      <path d="M184 251 L232 251 L227 263 C221 266 195 266 189 263 Z" fill="#9F998E" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
      <ellipse cx="208" cy="251" rx="24" ry="6.5" fill="#6F675E" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <ellipse cx="208" cy="251.5" rx="19" ry="4.5" fill="#463730"/>
      <!-- Iron Ring Handles -->
      <circle cx="184" cy="256" r="2.6" fill="none" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="232" cy="256" r="2.6" fill="none" stroke="${INK}" stroke-width="1.3"/>
      <!-- Crisscrossed Split Cedar Logs -->
      <line x1="196" y1="252" x2="218" y2="246" stroke="#8C5838" stroke-width="4.2" stroke-linecap="round"/>
      <line x1="196" y1="252" x2="218" y2="246" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
      <line x1="219" y1="252" x2="198" y2="245" stroke="#A66B44" stroke-width="4.2" stroke-linecap="round"/>
      <line x1="219" y1="252" x2="198" y2="245" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
      <!-- Animated Multi-Tongue Cel Flame & Glowing Embers -->
      <g class="fx-part rich-firepit-vis${fireCls}" data-fx-target="firepitOn" data-fx-vis="firepit-on">
        <ellipse cx="208" cy="251" rx="12" ry="3" fill="#FF7B2E" fill-opacity="0.78"/>
        <g transform="translate(208, 250)">
          <g class="rich-fire-dance">
            <path d="M-9 0 C-10 -8 -4 -14 0 -19 C5 -13 10 -8 9 0 C5 3 -5 3 -9 0 Z" fill="#FF8C32" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
            <path d="M-5 0 C-5 -5 -2 -10 0 -13 C3 -9 5 -5 5 0 Z" fill="#FFD95E"/>
            <path d="M-2 0 C-2 -3 0 -6 0 -7 C1 -5 2 -3 2 0 Z" fill="#FFFDF2"/>
          </g>
        </g>
        <g transform="translate(203, 236)"><g class="rich-fire-spark"><circle cx="0" cy="0" r="1.3" fill="#FFE47A"/></g></g>
        <g transform="translate(214, 238)"><g class="rich-fire-spark"><circle cx="0" cy="0" r="1.1" fill="#FFB254"/></g></g>
      </g>
    </g>
    <!-- 4 Moss-Stone Path Lanterns along Terrace Edge -->
    ${stoneLantern(22, 256)}
    ${stoneLantern(386, 256)}
    ${stoneLantern(-74, 256)}
    ${stoneLantern(468, 256)}
  `;

  const leftWingMarkup = `
    <!-- Left Wing: Victorian Mint-Iron Glasshouse Conservatory (x:-202, y:54, w:194, h:198) -->
    <g class="rich-garden-left-wing" pointer-events="none">
      <!-- Curved Mint-Iron Conservatory Vault & Warm Interior Glow -->
      <path d="M-198 252 L-198 112 C-198 68 -156 54 -105 54 C-54 54 -12 68 -12 112 L-12 252 Z" fill="#E8F8F4" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <path d="M-192 248 L-192 114 C-192 74 -152 60 -105 60 C-58 60 -18 74 -18 114 L-18 248 Z" fill="#FFE8A6" fill-opacity="0.32"/>
      <!-- Tiered Orchids, Hanging Boston Ferns & Palm Silhouettes Inside Glass -->
      <ellipse cx="-148" cy="112" rx="18" ry="10" fill="url(#${p}-leaf)" opacity="0.82"/>
      <ellipse cx="-64" cy="112" rx="18" ry="10" fill="url(#${p}-leaf)" opacity="0.82"/>
      <rect x="-176" y="182" width="142" height="5" rx="1.5" fill="#78A89A" stroke="${INK}" stroke-width="0.9"/>
      ${[-162, -134, -105, -76, -48]
        .map(
          (ox, i) =>
            `<ellipse cx="${ox}" cy="170" rx="10" ry="12" fill="url(#${p}-leaf)"/>` +
            `<circle cx="${ox}" cy="162" r="4" fill="${i % 2 === 0 ? '#FF9EC2' : '#FFF6C8'}" stroke="${INK}" stroke-width="0.8"/>` +
            `<rect x="${ox - 6}" y="174" width="12" height="8" rx="1.5" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="0.85"/>`
        )
        .join('')}
      <!-- Diagonal Glass Sheen & Mint-Iron Mullion Ribs -->
      <path d="M-192 248 L-192 114 C-192 74 -152 60 -105 60 C-58 60 -18 74 -18 114 L-18 248 Z" fill="url(#${p}-glass)"/>
      ${[-156, -122, -88, -54].map((mx) => `<line x1="${mx}" y1="64" x2="${mx}" y2="248" stroke="#8CC2B2" stroke-width="2.6"/><line x1="${mx}" y1="64" x2="${mx}" y2="248" stroke="${INK}" stroke-width="0.95"/>`).join('')}
      <line x1="-196" y1="116" x2="-14" y2="116" stroke="#8CC2B2" stroke-width="3"/>
      <line x1="-196" y1="116" x2="-14" y2="116" stroke="${INK}" stroke-width="1.05"/>
      <!-- Stone Plinth Base & Roof Finial Crest -->
      <rect x="-198" y="218" width="186" height="34" fill="#B7C4B8" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="-105" cy="49" r="3.6" fill="#8CC2B2" stroke="${INK}" stroke-width="1.1"/>
    </g>
  `;

  const rightWingMarkup = `
    <!-- Right Wing: Bamboo Jasmine Tea Arbor & Arched Wooden Garden Gate (x:396, y:58, w:198, h:194) -->
    <g class="rich-garden-right-wing" pointer-events="none">
      <!-- Dry-Stone Garden Wall Extension -->
      <rect x="396" y="168" width="198" height="84" rx="3" fill="#C4B8A2" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${[414, 446, 542, 570].map((sx) => `<rect x="${sx}" y="182" width="22" height="12" rx="4" fill="#B0A38C" stroke="${INK}" stroke-width="0.85"/>`).join('')}
      <!-- Arched Cedar Moon-Gate & Trellis Arbor -->
      <path d="M446 252 L446 126 A48 48 0 0 1 542 126 L542 252 Z" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <path d="M456 252 L456 130 A38 38 0 0 1 532 130 L532 252 Z" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="1.2"/>
      <line x1="494" y1="94" x2="494" y2="252" stroke="${INK}" stroke-width="1.2"/>
      <!-- Iron Ring Latch & Bamboo Lattice Bars -->
      <circle cx="486" cy="184" r="3.5" fill="none" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="502" cy="184" r="3.5" fill="none" stroke="${INK}" stroke-width="1.5"/>
      <!-- Lush Climbing Jasmine Vines & Starry White Blossoms Over Arbor -->
      <ellipse cx="452" cy="108" rx="22" ry="12" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="494" cy="90" rx="28" ry="12" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="536" cy="108" rx="22" ry="12" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="1.1"/>
      ${[
        [446, 106],
        [462, 102],
        [484, 88],
        [504, 86],
        [528, 104],
        [542, 112],
      ]
        .map(([jx, jy]) => `<circle cx="${jx}" cy="${jy}" r="3.2" fill="#FFFDF7" stroke="${INK}" stroke-width="0.8"/><circle cx="${jx}" cy="${jy}" r="1.1" fill="#FFE27A"/>`)
        .join('')}
      <!-- Swaying Bamboo Culms Flanking Gate -->
      ${[414, 426, 560, 574]
        .map(
          (bx) =>
            `<line x1="${bx}" y1="250" x2="${bx}" y2="74" stroke="#6EAB62" stroke-width="4.2" stroke-linecap="round"/>` +
            `<line x1="${bx}" y1="250" x2="${bx}" y2="74" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity="0.55"/>` +
            `<line x1="${bx - 2.5}" y1="126" x2="${bx + 2.5}" y2="126" stroke="${INK}" stroke-width="1.1"/>` +
            `<line x1="${bx - 2.5}" y1="176" x2="${bx + 2.5}" y2="176" stroke="${INK}" stroke-width="1.1"/>`
        )
        .join('')}
    </g>
  `;

  const hits =
    showInteractive && !skipWallHits ? renderGardenWallHits(rc) : '';

  return (
    renderWingPergola(-210, 12) +
    renderWingPergola(388, 610) +
    leftWingMarkup +
    rightWingMarkup +
    coreFirepitMarkup +
    hits
  );
}

function renderGardenWallHits(rc) {
  const { fx } = rc;
  return [
    richFxHit({
      x: 180,
      y: 234,
      w: 56,
      h: 34,
      roomId: 'garden',
      fxKey: 'firepitOn',
      sound: 'sizzle',
      burst: 'lantern',
      toastOn: 'Crackling cedar firepit lit under the garden sky!',
      toastOff: 'Firepit banked down to warm glowing coals.',
      label: 'Toggle Carved Stone Terrace Firepit',
      isOpen: fx.firepitOn,
    }),
  ].join('\n');
}

function renderLoftWallAndWings(rc) {
  const { p, fx, showInteractive, skipWallHits } = rc;
  const ceilCls = fx.ceilingOn ? ' is-fx-open' : '';
  const lampCls = fx.lampOn ? ' is-fx-open' : '';
  const swayCls = fx.dreamCatcherSway ? ' is-fx-open' : '';

  const ceilingMarkup = `
    <!-- Woven Washi Crescent-Moon & Star Chandelier (cx=200, y=14..44, clears skylight y=48) -->
    ${dropRod(200, 20, `url(#${p}-brass)`, 14)}
    <g transform="translate(200, 0)" pointer-events="none">
      <g class="rich-chandelier-sway">
        <g class="fx-part rich-fx-emissive rich-emissive-ceiling${ceilCls}" data-fx-target="ceilingOn">
          <circle cx="0" cy="31" r="28" fill="url(#${p}-halo)"/>
        </g>
        <path d="M4 42 A13 13 0 1 1 6 18 A10 10 0 1 0 4 42 Z" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
        <line x1="2" y1="26" x2="2" y2="33" stroke="url(#${p}-brass)" stroke-width="1.1"/>
        <path d="M2 31 L3.3 34 L6.5 34.4 L4 36.6 L4.7 39.8 L2 38.1 L-0.7 39.8 L0 36.6 L-2.5 34.4 L0.7 34 Z" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
      </g>
    </g>
    <!-- Draped Sheer Voile Fairy-Bulb Canopy Swags (curving from (96,22) and (304,22) clear of skylight x:126..274) -->
    <g class="rich-loft-voile-canopy" pointer-events="none">
      <path d="M98 20 Q52 46 6 34 L6 46 Q54 58 104 28 Z" fill="#FFFDF8" fill-opacity="0.48" stroke="#E5D8C8" stroke-width="0.9"/>
      <path d="M302 20 Q348 46 394 34 L394 46 Q346 58 296 28 Z" fill="#FFFDF8" fill-opacity="0.48" stroke="#E5D8C8" stroke-width="0.9"/>
      <g class="fx-part rich-fx-emissive rich-emissive-lamp${lampCls}" data-fx-target="lampOn">
        ${[
          [24, 39],
          [52, 43],
          [80, 34],
          [320, 34],
          [348, 43],
          [376, 39],
        ]
          .map(
            ([bx, by]) =>
              `<circle cx="${bx}" cy="${by}" r="9" fill="url(#${p}-halo)"/>` +
              `<circle cx="${bx}" cy="${by}" r="2.2" fill="#FFF5C0" stroke="${INK}" stroke-width="0.75"/>`
          )
          .join('')}
      </g>
    </g>
    <!-- Crystal Moon Suncatcher Mobile (x:276, y:72, w:28, h:48; between skylight x=274 & QuestionJar x=318) -->
    <g class="rich-loft-suncatcher" pointer-events="none">
      <!-- Cel Rainbow Wall Glints scattered when swaying -->
      <g class="fx-part rich-prism-glints${swayCls}" data-fx-target="dreamCatcherSway">
        <polygon points="266,86 271,84 269,90 264,92" fill="#FFB8D4" fill-opacity="0.72"/>
        <polygon points="306,92 312,90 310,96 304,98" fill="#A6E8FA" fill-opacity="0.72"/>
        <polygon points="298,118 304,116 302,121 296,123" fill="#FFE68A" fill-opacity="0.76"/>
        <polygon points="274,120 279,118 277,123 272,125" fill="#C9B6FA" fill-opacity="0.72"/>
      </g>
      <g transform="translate(290, 72)">
        <g class="fx-part rich-suncatcher-mobile${swayCls}" data-fx-target="dreamCatcherSway" data-fx-vis="suncatcher-sway">
          <circle cx="0" cy="2" r="2.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9"/>
          <line x1="0" y1="4" x2="0" y2="14" stroke="url(#${p}-brass)" stroke-width="1.2"/>
          <path d="M3 28 A8 8 0 1 1 4 13 A6.2 6.2 0 1 0 3 28 Z" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.1"/>
          <line x1="-6" y1="24" x2="-6" y2="38" stroke="url(#${p}-brass)" stroke-width="0.9"/>
          <polygon points="-6,36 -3,41 -6,46 -9,41" fill="#C7B2FA" stroke="${INK}" stroke-width="0.9"/>
          <line x1="0" y1="28" x2="0" y2="42" stroke="url(#${p}-brass)" stroke-width="0.9"/>
          <polygon points="0,40 3.4,45 0,50 -3.4,45" fill="#A8E8FA" stroke="${INK}" stroke-width="0.9"/>
          <line x1="6" y1="24" x2="6" y2="37" stroke="url(#${p}-brass)" stroke-width="0.9"/>
          <polygon points="6,35 9,40 6,45 3,40" fill="#FFE69A" stroke="${INK}" stroke-width="0.9"/>
        </g>
      </g>
    </g>
    <!-- Side-Wing Paper Star Lanterns -->
    ${bistroPendant(-98, 49, p, fx.ceilingOn, 'shoji')}
    ${bistroPendant(498, 49, p, fx.ceilingOn, 'shoji')}
  `;

  const leftWingMarkup = `
    <!-- Left Wing: Under-Eave Sloped Timber Rafter & Louvered Pine Wardrobe (x:-188, y:116, w:176, h:134) -->
    <g class="rich-loft-left-wing" pointer-events="none">
      <polygon points="-210,126 -4,22 -4,34 -210,138" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${woodBox(-188, 116, 176, 134, `url(#${p}-birch)`, '#B2926A', 4)}
      <!-- Louvered Bi-Fold Closet Doors (x:-180..-78) -->
      ${[-180, -128]
        .map(
          (dx) =>
            `<rect x="${dx}" y="124" width="46" height="118" rx="2.5" fill="#F5E6CE" stroke="${INK}" stroke-width="1.15"/>` +
            Array.from({ length: 10 }, (_, i) => 134 + i * 9)
              .map((ly) => `<line x1="${dx + 5}" y1="${ly}" x2="${dx + 41}" y2="${ly}" stroke="#B8966C" stroke-width="1.2"/>`)
              .join('') +
            `<circle cx="${dx + 39}" cy="184" r="2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>`
        )
        .join('')}
      <!-- Open Pastel Cardigan Rack & Hat Cubby (x:-74..-20) -->
      <rect x="-74" y="124" width="54" height="118" rx="2.5" fill="#5D4E6D" fill-opacity="0.24" stroke="${INK}" stroke-width="1.1"/>
      <line x1="-70" y1="138" x2="-24" y2="138" stroke="url(#${p}-brass)" stroke-width="2.2"/>
      ${[
        [-64, '#FAD2DC'],
        [-52, '#D8C8FA'],
        [-40, '#CBEAC4'],
        [-29, '#FFE69E'],
      ]
        .map(([cx, col]) => `<path d="M${cx - 4} 140 L${cx + 4} 140 L${cx + 5} 188 L${cx - 5} 188 Z" fill="${col}" stroke="${INK}" stroke-width="1"/>`)
        .join('')}
      ${bevelSlab(-73, 204, 52, 2.5, 3, '#FBF0DE', `url(#${p}-birch)`)}
      ${wovenBasket(-68, 212, 42, 26)}
    </g>
  `;

  const rightWingMarkup = `
    <!-- Right Wing: Under-Eave Rafter, Low Dormer Stargazer Window Bench & Brass Astrolabe Shelf (x:398, y:118, w:186, h:132) -->
    <g class="rich-loft-right-wing" pointer-events="none">
      <polygon points="404,22 610,126 610,138 404,34" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${woodBox(398, 118, 186, 132, `url(#${p}-birch)`, '#B2926A', 4)}
      <!-- Starry Dormer Window & Quilted Stargazer Cushion -->
      <rect x="412" y="126" width="96" height="68" rx="3" fill="#28305E" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="436" cy="146" r="1.6" fill="#FFF7D4"/>
      <circle cx="468" cy="138" r="1.8" fill="#FFE699"/>
      <circle cx="488" cy="156" r="1.4" fill="#FFF7D4"/>
      <path d="M482 146 A6 6 0 1 1 483 136 A4.6 4.6 0 1 0 482 146 Z" fill="#FFE79B"/>
      <rect x="412" y="126" width="96" height="68" rx="3" fill="url(#${p}-glass)"/>
      <line x1="460" y1="126" x2="460" y2="194" stroke="url(#${p}-birch)" stroke-width="2.6"/>
      <line x1="460" y1="126" x2="460" y2="194" stroke="${INK}" stroke-width="1"/>
      <rect x="408" y="196" width="104" height="12" rx="4" fill="#D5C6FA" stroke="${INK}" stroke-width="1.1"/>
      <!-- Brass Astrolabe & Star Atlas Cubby (x:518..576) -->
      <rect x="518" y="126" width="58" height="116" rx="2.5" fill="#F2E2C8" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="547" cy="152" r="12" fill="none" stroke="url(#${p}-brass)" stroke-width="2.2"/>
      <circle cx="547" cy="152" r="12" fill="none" stroke="${INK}" stroke-width="0.9"/>
      <ellipse cx="547" cy="152" rx="12" ry="5" transform="rotate(-24 547 152)" fill="none" stroke="url(#${p}-brass)" stroke-width="1.6"/>
      <circle cx="547" cy="152" r="3" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9"/>
      <line x1="547" y1="164" x2="547" y2="172" stroke="${INK}" stroke-width="1.8"/>
      <rect x="540" y="172" width="14" height="3" rx="1" fill="url(#${p}-walnut)" stroke="${INK}" stroke-width="0.9"/>
      ${bevelSlab(519, 176, 56, 2, 3, '#FBF0DE', `url(#${p}-birch)`)}
      ${[526, 534, 542, 550].map((bx, i) => `<rect x="${bx}" y="192" width="6.5" height="24" rx="1" fill="${['#6C7EB8', '#A688D4', '#E89EB4', '#E5B868'][i]}" stroke="${INK}" stroke-width="0.9"/>`).join('')}
    </g>
  `;

  const hits =
    showInteractive && !skipWallHits ? renderLoftWallHits(rc) : '';

  return (
    wingPilasters(p, `url(#${p}-oak-h)`, '#8A5629', 250) +
    leftWingMarkup +
    rightWingMarkup +
    ceilingMarkup +
    hits
  );
}

function renderLoftWallHits(rc) {
  const { fx, isDuskOrNight } = rc;
  const hits = [
    richFxHit({
      x: 170,
      y: 14,
      w: 60,
      h: 32,
      roomId: 'loft',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Cozy bedtime lantern glow toggled!',
      toastOff: 'Moon chandelier dimmed to starlight.',
      label: 'Toggle Washi Moon Chandelier',
      isOpen: fx.ceilingOn,
    }),
    richFxHit({
      x: 276,
      y: 72,
      w: 28,
      h: 48,
      roomId: 'loft',
      fxKey: 'dreamCatcherSway',
      sound: 'bell',
      burst: 'aurora',
      toastOn: 'Prism suncatcher scattered tiny starlight rainbows!',
      toastOff: 'Crystal suncatcher settled still.',
      label: 'Sway Crystal Moon Suncatcher Mobile',
      isOpen: fx.dreamCatcherSway,
    }),
  ];
  if (isDuskOrNight) {
    hits.push(
      richActionHit({
        x: 240,
        y: 72,
        w: 35,
        h: 96,
        rx: 7,
        action: 'open-loft-sleep',
        extraAttrs: 'data-loft-mode="wish"',
        label: 'Make a Bedtime Wish on the Starry Skylight',
      })
    );
  }
  return hits.join('\n');
}

function renderBathWallAndWings(rc) {
  const { p, fx, showInteractive, skipWallHits } = rc;
  const ceilCls = fx.ceilingOn ? ' is-fx-open' : '';

  const ceilingMarkup = `
    <!-- Hinoki Cedar & Frosted Shoji Box Ceiling Lantern (cx=146, y=16..52; between vanity & QuestionJar (182,74)) -->
    ${bistroPendant(146, 48, p, fx.ceilingOn, 'shoji')}
    <!-- Side-Wing Frosted Onsen Ceiling Lanterns (cx=-98 & cx=498) -->
    ${bistroPendant(-98, 48, p, fx.ceilingOn, 'shoji')}
    ${bistroPendant(498, 48, p, fx.ceilingOn, 'shoji')}
    <!-- Frosted Ryokan Wall Sconce Lantern (cx=368, cy=168; between candle ledge y=140 & floor) -->
    <g class="rich-bath-ryokan-sconce" pointer-events="none">
      <g class="fx-part rich-fx-emissive rich-emissive-ceiling${ceilCls}" data-fx-target="ceilingOn">
        <circle cx="368" cy="168" r="26" fill="url(#${p}-halo)"/>
      </g>
      <rect x="358" y="156" width="20" height="24" rx="2.5" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_OUT}"/>
      <rect x="356" y="154" width="24" height="3" rx="1" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="1"/>
      <rect x="356" y="179" width="24" height="3" rx="1" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="1"/>
      <line x1="368" y1="157" x2="368" y2="179" stroke="#C89B61" stroke-width="1"/>
      <line x1="358" y1="168" x2="378" y2="168" stroke="#C89B61" stroke-width="1"/>
    </g>
  `;

  const coreSingingBowlMarkup = `
    <!-- Hammered Brass Zen Singing Bowl on Cedar Peg Shelf (x:168, y:218, w:28, h:28; between vanity x=162 & arch window x=204) -->
    <g class="rich-bath-singing-bowl" pointer-events="none">
      ${bevelSlab(168, 238, 28, 3, 3.5, '#FAE3BF', `url(#${p}-hinoki)`)}
      <path d="M172 241.5 L172 246 L177 241.5 Z M192 241.5 L192 246 L187 241.5 Z" fill="#C89B61" stroke="${INK}" stroke-width="1"/>
      <g transform="translate(182, 236)">
        <g class="rich-prop-bounce prop-bath_singing_bowl bath-singing-bowl-prop" data-prop-id="bath_singing_bowl">
          <!-- Brocade Ring Cushion -->
          <rect x="-8.5" y="-3" width="17" height="3.6" rx="1.8" fill="#D96474" stroke="${INK}" stroke-width="1"/>
          <!-- Hammered Gold-Brass Bowl & Wooden Striker Mallet -->
          <line x1="4" y1="-9" x2="10" y2="-16" stroke="#7A4C2F" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="4" y1="-9" x2="10" y2="-16" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>
          <path d="M-9.5 -10 L9.5 -10 C9.5 -4.5 5.5 -2.5 0 -2.5 C-5.5 -2.5 -9.5 -4.5 -9.5 -10 Z" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>
          <ellipse cx="0" cy="-10" rx="9.5" ry="2.1" fill="#FFF2B2" stroke="${INK}" stroke-width="1"/>
        </g>
      </g>
    </g>
  `;

  const leftWingMarkup = `
    <!-- Left Wing: Walk-In Brass Rainfall Wet-Room Shower (x:-196, y:44, w:132, h:206) & Hinoki Linen Tower (x:-58, y:86, w:52, h:164) -->
    <g class="rich-bath-left-wing" pointer-events="none">
      <!-- Warm Travertine Stone Wet-Room Wall -->
      <rect x="-196" y="44" width="130" height="206" rx="3" fill="#EFE4D2" stroke="${INK}" stroke-width="${SW_OUT}"/>
      ${[86, 128, 170, 212].map((ty) => `<line x1="-195" y1="${ty}" x2="-67" y2="${ty}" stroke="#D6C5AC" stroke-width="1"/>`).join('')}
      <line x1="-132" y1="45" x2="-132" y2="249" stroke="#D6C5AC" stroke-width="1"/>
      <!-- Backlit Travertine Shampoo Niche (x:-176..-112, y:122..162) -->
      <rect x="-176" y="122" width="64" height="40" rx="3" fill="#DFCEB4" stroke="${INK}" stroke-width="1.15"/>
      <rect x="-174" y="124" width="60" height="16" fill="#FFE6A2" fill-opacity="0.38"/>
      ${[-162, -148, -134].map((bx, i) => `<rect x="${bx}" y="144" width="8.5" height="16" rx="2" fill="${i === 1 ? '#8BB49A' : '#C9824C'}" stroke="${INK}" stroke-width="0.95"/><rect x="${bx + 2.5}" y="140" width="3.5" height="4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>`).join('')}
      <!-- Overhead Brushed-Brass Rainfall Showerhead & Handheld Wand -->
      <path d="M-136 46 L-136 62 L-108 62 L-108 68" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-136 46 L-136 62 L-108 62 L-108 68" fill="none" stroke="url(#${p}-brass)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="-108" cy="70" rx="16" ry="3.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.15"/>
      <circle cx="-136" cy="150" r="4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
      <path d="M-136 154 C-136 176 -122 178 -122 156" fill="none" stroke="url(#${p}-brass)" stroke-width="1.6"/>
      <!-- Frameless Glass Partition Upper Panel -->
      <rect x="-86" y="50" width="20" height="200" fill="url(#${p}-glass)" stroke="#9EC8D8" stroke-width="1.1"/>
      <!-- Tall Hinoki Linen Tower & Hanging Waffle Bathrobes (x:-58..-8, y:86..250) -->
      ${woodBox(-58, 86, 50, 164, `url(#${p}-hinoki)`, '#A87C44', 3.5)}
      <rect x="-52" y="94" width="38" height="72" rx="2" fill="#FBF0DC" stroke="${INK}" stroke-width="1"/>
      ${[118, 142].map((sy) => bevelSlab(-52, sy, 38, 2, 2.8, '#FAE3BF', `url(#${p}-hinoki)`)).join('')}
      <!-- Stacked Rolled Spa Towels & Pink Salt Jar -->
      <rect x="-48" y="106" width="14" height="10" rx="3" fill="#FFFDF8" stroke="${INK}" stroke-width="0.95"/>
      <rect x="-32" y="106" width="14" height="10" rx="3" fill="#D5E8D0" stroke="${INK}" stroke-width="0.95"/>
      ${ceramicJar(-33, 141, 13, 16, '#FAD2DC', `url(#${p}-hinoki)`)}
      <rect x="-48" y="152" width="30" height="11" rx="3" fill="#FFFDF8" stroke="${INK}" stroke-width="0.95"/>
      <!-- Twin Hanging Cream Waffle Bathrobes -->
      <path d="M-46 176 L-36 176 L-33 238 L-49 238 Z" fill="#FFFBF2" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <line x1="-47" y1="202" x2="-35" y2="202" stroke="#E5C9A4" stroke-width="2"/>
      <path d="M-28 176 L-18 176 L-15 238 L-31 238 Z" fill="#F5EDE0" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <line x1="-29" y1="202" x2="-17" y2="202" stroke="#C9D8C2" stroke-width="2"/>
    </g>
  `;

  const rightWingMarkup = `
    <!-- Right Wing: Ryokan Shoji Engawa Veranda Screen with Bamboo Stalks & Stone Yukimi Lantern (x:398, y:48, w:194, h:202) -->
    <g class="rich-bath-right-wing" pointer-events="none">
      ${woodBox(398, 48, 194, 202, `url(#${p}-hinoki)`, '#A87C44', 4)}
      <!-- Open Center Veranda View: Twilight Bamboo Courtyard & Stone Yukimi Lantern -->
      <rect x="444" y="58" width="102" height="184" fill="#DDF0EC" stroke="${INK}" stroke-width="1.1"/>
      <rect x="444" y="206" width="102" height="36" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1"/>
      ${[462, 476, 516, 530]
        .map(
          (bx) =>
            `<line x1="${bx}" y1="206" x2="${bx}" y2="60" stroke="#64A85E" stroke-width="4" stroke-linecap="round"/>` +
            `<line x1="${bx}" y1="206" x2="${bx}" y2="60" stroke="${INK}" stroke-width="0.95" opacity="0.5"/>` +
            `<ellipse cx="${bx + 6}" cy="96" rx="7" ry="2.6" transform="rotate(-22 ${bx + 6} 96)" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="0.8"/>` +
            `<ellipse cx="${bx - 6}" cy="134" rx="7" ry="2.6" transform="rotate(22 ${bx - 6} 134)" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="0.8"/>`
        )
        .join('')}
      <!-- Stone Yukimi Snow-Viewing Lantern on Courtyard Moss -->
      <ellipse cx="495" cy="204" rx="20" ry="6" fill="#7AB86E" stroke="${INK}" stroke-width="0.95"/>
      <path d="M487 202 L490 192 L500 192 L503 202" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="488" y="180" width="14" height="12" rx="1.5" fill="#C6C1B5" stroke="${INK}" stroke-width="1.05"/>
      <rect x="491" y="183" width="8" height="6" rx="1" fill="#FFE69A" stroke="${INK}" stroke-width="0.8"/>
      <path d="M480 180 Q495 168 510 180 Z" fill="#9E9A90" stroke="${INK}" stroke-width="1.15"/>
      <!-- Left & Right Parted Kumiko Shoji Sliding Doors -->
      ${[404, 542]
        .map(
          (sx) =>
            `<rect x="${sx}" y="56" width="44" height="186" fill="#FFFDF6" stroke="${INK}" stroke-width="1.2"/>` +
            `<rect x="${sx + 3}" y="198" width="38" height="40" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="0.95"/>` +
            `<line x1="${sx + 22}" y1="58" x2="${sx + 22}" y2="198" stroke="#C89B61" stroke-width="1.1"/>` +
            [86, 114, 142, 170].map((gy) => `<line x1="${sx + 3}" y1="${gy}" x2="${sx + 41}" y2="${gy}" stroke="#C89B61" stroke-width="1.1"/>`).join('')
        )
        .join('')}
    </g>
  `;

  const hits =
    showInteractive && !skipWallHits ? renderBathWallHits(rc) : '';

  return (
    wingPilasters(p, `url(#${p}-hinoki)`, '#9E733E', 250) +
    leftWingMarkup +
    rightWingMarkup +
    coreSingingBowlMarkup +
    ceilingMarkup +
    hits
  );
}

function renderBathWallHits(rc) {
  const { fx } = rc;
  return [
    richFxHit({
      x: 118,
      y: 16,
      w: 56,
      h: 38,
      roomId: 'bath',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Soft hinoki spa lanterns glowing!',
      toastOff: 'Spa lanterns dimmed to candlelit calm.',
      label: 'Toggle Hinoki Shoji Ceiling Lantern',
      isOpen: fx.ceilingOn,
    }),
    richFxHit({
      x: 352,
      y: 152,
      w: 32,
      h: 34,
      roomId: 'bath',
      fxKey: 'ceilingOn',
      sound: 'pop',
      burst: 'sparkles',
      toastOn: 'Soft hinoki spa lanterns glowing!',
      toastOff: 'Spa lanterns dimmed to candlelit calm.',
      label: 'Toggle Frosted Ryokan Wall Sconce',
      isOpen: fx.ceilingOn,
    }),
    richActionHit({
      x: 38,
      y: 120,
      w: 110,
      h: 78,
      rx: 7,
      action: 'start-bath-vanity',
      label: 'Start Twin Vanity Couple Spa Routine',
    }),
    richPropHit({
      x: 166,
      y: 216,
      w: 32,
      h: 32,
      propId: 'bath_singing_bowl',
      label: 'Strike Hammered Brass Zen Singing Bowl',
    }),
  ].join('\n');
}

export function renderRoomRichWallAndWings(roomId, ctx = {}) {
  ensureRoomRichStyles();
  const rc = resolveRichCtx(roomId, ctx);
  const defs = renderRichSharedDefs(rc.p);
  let body = '';
  switch (rc.roomId) {
    case 'living':
      body = renderLivingWallAndWings(rc);
      break;
    case 'kitchen':
      body = renderKitchenWallAndWings(rc);
      break;
    case 'office':
      body = renderOfficeWallAndWings(rc);
      break;
    case 'garden':
      body = renderGardenWallAndWings(rc);
      break;
    case 'loft':
      body = renderLoftWallAndWings(rc);
      break;
    case 'bath':
      body = renderBathWallAndWings(rc);
      break;
    case 'bakery':
    default:
      body = renderBakeryWallAndWings(rc);
      break;
  }
  return `<g id="room-layer-rich-wall" class="room-layer room-layer-rich-wall rich-wall-${rc.roomId}">\n${defs}\n${body}\n</g>`;
}

// ============================================================================
// 4. HEIRLOOM WOVEN RUGS, WING RUNNERS & TALL-PORTRAIT THRESHOLD MATS
// ============================================================================

function thresholdWelcomeMat(cx, cy, rx, ry, baseFill, borderFill, accentFill) {
  return (
    `<g class="rich-threshold-mat" pointer-events="none">` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy + 2)}" rx="${f1(rx + 2)}" ry="${f1(ry + 1.5)}" fill="#2A1812" fill-opacity="0.14"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${borderFill}" stroke="${INK}" stroke-width="1.35"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx - 7)}" ry="${f1(Math.max(4, ry - 4.2))}" fill="${baseFill}" stroke="${INK}" stroke-width="0.95"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx - 15)}" ry="${f1(Math.max(2, ry - 7.5))}" fill="none" stroke="${accentFill}" stroke-width="1.2" stroke-dasharray="4 3"/>` +
    `</g>`
  );
}

export function renderRoomRichFloorRugs(roomId, ctx = {}) {
  ensureRoomRichStyles();
  const rc = resolveRichCtx(roomId, ctx);
  let rugs = '';

  if (rc.roomId === 'bakery') {
    rugs = `
      <!-- Core Oval Gingham-Border Tufted Bakery Rug (cx=152, cy=366, rx=70, ry=30) -->
      <ellipse cx="152" cy="368" rx="72" ry="31.5" fill="#2A1812" fill-opacity="0.12"/>
      <ellipse cx="152" cy="366" rx="70" ry="30" fill="#E89A96" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="152" cy="366" rx="64" ry="26.5" fill="none" stroke="#FFF9EE" stroke-width="3" stroke-dasharray="6 5"/>
      <ellipse cx="152" cy="366" rx="58" ry="23" fill="#FFF6E6" stroke="${INK}" stroke-width="1"/>
      <ellipse cx="152" cy="366" rx="34" ry="12" fill="#FCE4BE" stroke="#DFAC72" stroke-width="1.1"/>
      <!-- Left-Wing Checkered Cafe Bistro Floor Inlay & Right-Wing Braided Jute Runner -->
      <rect x="-184" y="324" width="148" height="72" rx="8" fill="#FBF2E2" stroke="${INK}" stroke-width="1.2"/>
      <rect x="-178" y="329" width="136" height="62" rx="5" fill="#E5B992" fill-opacity="0.38" stroke="#C98D5B" stroke-width="1" stroke-dasharray="8 6"/>
      <ellipse cx="482" cy="346" rx="70" ry="25" fill="#DFB884" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="482" cy="346" rx="58" ry="19" fill="#F3DCBA" stroke="#B98A54" stroke-width="1"/>
      ${thresholdWelcomeMat(200, 454, 64, 16, '#F4DEC0', '#D98E88', '#C67846')}
    `;
  } else if (rc.roomId === 'living') {
    rugs = `
      <!-- Core Heirloom Persian-Ghibli Woven Area Rug (x:84, y:280, w:230, h:136, rx:12) -->
      <rect x="82" y="282" width="234" height="138" rx="13" fill="#2A1812" fill-opacity="0.13"/>
      <rect x="84" y="280" width="230" height="136" rx="12" fill="#B8564B" stroke="${INK}" stroke-width="1.45"/>
      <rect x="92" y="287" width="214" height="122" rx="8" fill="#F5E4C8" stroke="#823A32" stroke-width="1.2"/>
      <rect x="100" y="294" width="198" height="108" rx="6" fill="#C96A5A" stroke="#5A7A68" stroke-width="1.4"/>
      <polygon points="199,312 246,348 199,384 152,348" fill="#F6E8CF" stroke="#4D6E5D" stroke-width="1.3"/>
      <polygon points="199,326 226,348 199,370 172,348" fill="#6F9480" stroke="#823A32" stroke-width="1.1"/>
      <!-- Woven Fringe Tassels -->
      ${Array.from({ length: 12 }, (_, i) => 288 + i * 11)
        .map((fy) => `<line x1="79" y1="${fy}" x2="84" y2="${fy}" stroke="#F5E4C8" stroke-width="1.6" stroke-linecap="round"/><line x1="314" y1="${fy}" x2="319" y2="${fy}" stroke="#F5E4C8" stroke-width="1.6" stroke-linecap="round"/>`)
        .join('')}
      <!-- Left-Wing Kilim Runner (x:-186, y:316, w:170, h:92) & Right-Wing Boucle Rug -->
      <rect x="-186" y="316" width="170" height="92" rx="8" fill="#C97458" stroke="${INK}" stroke-width="1.3"/>
      <rect x="-178" y="323" width="154" height="78" rx="5" fill="#F3DFC2" stroke="#8C4834" stroke-width="1.1"/>
      <polygon points="-136,362 -114,344 -92,362 -114,380" fill="#6F9480" stroke="#8C4834" stroke-width="1"/>
      <polygon points="-80,362 -58,344 -36,362 -58,380" fill="#E2A45B" stroke="#8C4834" stroke-width="1"/>
      <ellipse cx="496" cy="368" rx="76" ry="29" fill="#F6ECDC" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="496" cy="368" rx="64" ry="22" fill="#E8D8BE" stroke="#C4AA84" stroke-width="1"/>
      ${thresholdWelcomeMat(200, 456, 72, 16, '#F5E4C8', '#B8564B', '#6F9480')}
    `;
  } else if (rc.roomId === 'kitchen') {
    rugs = `
      <!-- Striped Cotton Chef Runner (x:44, y:264, w:204, h:28, rx:8) -->
      <rect x="43" y="266" width="206" height="29" rx="8.5" fill="#2A1812" fill-opacity="0.11"/>
      <rect x="44" y="264" width="204" height="28" rx="8" fill="#FAF0DE" stroke="${INK}" stroke-width="1.35"/>
      <line x1="52" y1="272" x2="240" y2="272" stroke="#8BB48E" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="52" y1="278" x2="240" y2="278" stroke="#E59A7C" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="52" y1="284" x2="240" y2="284" stroke="#8BB48E" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Braided Round Jute Breakfast Rug (cx=316, cy=382, rx=66, ry=26) -->
      <ellipse cx="316" cy="384" rx="68" ry="27" fill="#2A1812" fill-opacity="0.11"/>
      <ellipse cx="316" cy="382" rx="66" ry="26" fill="#D9AB73" stroke="${INK}" stroke-width="1.35"/>
      <ellipse cx="316" cy="382" rx="54" ry="20.5" fill="#EBC896" stroke="#B6864E" stroke-width="1.1"/>
      <ellipse cx="316" cy="382" rx="38" ry="14" fill="#F5DFB9" stroke="#B6864E" stroke-width="1" stroke-dasharray="5 3"/>
      <!-- Wing Runners & Threshold Mat -->
      <rect x="-174" y="326" width="144" height="68" rx="8" fill="#F7EAD6" stroke="${INK}" stroke-width="1.25"/>
      <rect x="-166" y="332" width="128" height="56" rx="5" fill="none" stroke="#8BB48E" stroke-width="2"/>
      <ellipse cx="476" cy="346" rx="68" ry="25" fill="#DFECCE" stroke="${INK}" stroke-width="1.25"/>
      <ellipse cx="476" cy="346" rx="56" ry="19" fill="#F7F2E2" stroke="#8BB48E" stroke-width="1.1"/>
      ${thresholdWelcomeMat(200, 456, 66, 16, '#FAF0DE', '#8BB48E', '#E59A7C')}
    `;
  } else if (rc.roomId === 'office') {
    rugs = `
      <!-- Sage-and-Oat Geometric Tufted Studio Rug (x:92, y:298, w:222, h:106, rx:10) -->
      <rect x="90" y="300" width="226" height="108" rx="11" fill="#2A1812" fill-opacity="0.11"/>
      <rect x="92" y="298" width="222" height="106" rx="10" fill="#9CBFA0" stroke="${INK}" stroke-width="1.4"/>
      <rect x="100" y="305" width="206" height="92" rx="7" fill="#F6EFE2" stroke="#6E9472" stroke-width="1.15"/>
      <circle cx="158" cy="351" r="24" fill="#DCEAD8" stroke="#7EA482" stroke-width="1.2"/>
      <rect x="210" y="326" width="64" height="50" rx="8" fill="#EADAC2" stroke="#C4A47C" stroke-width="1.2"/>
      <!-- Wing Studio Mats & Threshold Runner -->
      <ellipse cx="-96" cy="352" rx="72" ry="27" fill="#F2E4CE" stroke="${INK}" stroke-width="1.25"/>
      <ellipse cx="-96" cy="352" rx="58" ry="20" fill="#DCEAD8" stroke="#7EA482" stroke-width="1"/>
      <rect x="412" y="330" width="160" height="74" rx="12" fill="#F8F1E4" stroke="${INK}" stroke-width="1.25"/>
      <rect x="422" y="338" width="140" height="58" rx="8" fill="#E6EFE2" stroke="#8FB494" stroke-width="1"/>
      ${thresholdWelcomeMat(200, 456, 68, 16, '#F6EFE2', '#9CBFA0', '#C4A47C')}
    `;
  } else if (rc.roomId === 'garden') {
    rugs = `
      <!-- Mossy Flagstone Stepping-Stone Path Inlay (x:98, y:286, w:196, h:58) -->
      ${[
        [118, 306, 22, 11],
        [162, 318, 25, 12],
        [208, 308, 24, 11],
        [252, 322, 22, 11],
        [282, 304, 18, 9],
      ]
        .map(
          ([sx, sy, srx, sry]) =>
            `<ellipse cx="${sx}" cy="${sy + 1.5}" rx="${srx + 2}" ry="${sry + 1.5}" fill="#5F9E54" fill-opacity="0.46"/>` +
            `<ellipse cx="${sx}" cy="${sy}" rx="${srx}" ry="${sry}" fill="#C9C1B2" stroke="${INK}" stroke-width="1.2"/>` +
            `<ellipse cx="${sx - 3}" cy="${sy - 2}" rx="${f1(srx * 0.55)}" ry="${f1(sry * 0.45)}" fill="#DFD9CC"/>`
        )
        .join('')}
      <!-- Wing Terracotta Mosaic Apron & River-Pebble Stepping Stones -->
      <rect x="-184" y="274" width="156" height="136" rx="12" fill="#E5B994" fill-opacity="0.42" stroke="#B67C52" stroke-width="1.2" stroke-dasharray="10 5"/>
      ${[
        [434, 372, 20, 10],
        [478, 384, 22, 10],
        [520, 376, 20, 10],
      ]
        .map(([sx, sy, srx, sry]) => `<ellipse cx="${sx}" cy="${sy}" rx="${srx}" ry="${sry}" fill="#C8C0B0" stroke="${INK}" stroke-width="1.15"/>`)
        .join('')}
      ${thresholdWelcomeMat(200, 458, 74, 17, '#DFD7C6', '#7AB46E', '#A89F8E')}
    `;
  } else if (rc.roomId === 'loft') {
    rugs = `
      <!-- Scalloped Cloud-Shag Cream Area Rug (x:94, y:318, w:262, h:104, rx:28) -->
      <rect x="92" y="321" width="266" height="105" rx="30" fill="#2A1812" fill-opacity="0.12"/>
      <rect x="94" y="318" width="262" height="104" rx="28" fill="#FFFDF8" stroke="${INK}" stroke-width="1.4"/>
      <rect x="104" y="326" width="242" height="88" rx="22" fill="#F4ECFA" stroke="#C8B8EA" stroke-width="1.2" stroke-dasharray="7 4"/>
      <!-- Wing Braided Pastel Rag Rug & Starry Floor Mat -->
      <ellipse cx="-90" cy="362" rx="68" ry="26" fill="#FAD8E4" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="-90" cy="362" rx="54" ry="19" fill="#E6DCFA" stroke="#B6A2E2" stroke-width="1.1"/>
      <ellipse cx="-90" cy="362" rx="36" ry="12" fill="#FFF6DC" stroke="#DFC07C" stroke-width="1"/>
      <ellipse cx="492" cy="362" rx="74" ry="28" fill="#3C4678" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="492" cy="362" rx="62" ry="22" fill="#4E5B94" stroke="#FFE48F" stroke-width="1.1" stroke-dasharray="5 4"/>
      ${thresholdWelcomeMat(200, 456, 68, 16, '#FFFDF8', '#C8B8EA', '#FFE28A')}
    `;
  } else if (rc.roomId === 'bath') {
    rugs = `
      <!-- Plush Waffle-Weave Vanity Runner (x:38, y:260, w:118, h:24, rx:6) -->
      <rect x="37" y="261.5" width="120" height="25" rx="6.5" fill="#2A1812" fill-opacity="0.1"/>
      <rect x="38" y="260" width="118" height="24" rx="6" fill="#FFFDF8" stroke="${INK}" stroke-width="1.3"/>
      <rect x="44" y="264" width="106" height="16" rx="4" fill="#F2ECE0" stroke="#D5C8B4" stroke-width="0.95" stroke-dasharray="4 3"/>
      <!-- Slatted Hinoki Duckboard Mat & Smooth River-Pebble Border (x:154, y:368, w:192, h:46, rx:8) -->
      <rect x="150" y="366" width="200" height="50" rx="10" fill="#B5B2A8" stroke="${INK}" stroke-width="1.2"/>
      <rect x="156" y="370" width="188" height="42" rx="6" fill="url(#${rc.rp}-hinoki)" stroke="${INK}" stroke-width="1.35"/>
      ${[377, 385, 393, 401, 406].map((sy) => `<line x1="160" y1="${sy}" x2="340" y2="${sy}" stroke="#9E733E" stroke-width="1.3"/>`).join('')}
      <!-- Wing Pebble Drain Deck & Tatami Lounge Mat -->
      <rect x="-192" y="260" width="126" height="136" rx="6" fill="#C4C0B5" stroke="${INK}" stroke-width="1.2"/>
      <rect x="-182" y="270" width="106" height="116" rx="4" fill="#E8CA96" stroke="${INK}" stroke-width="1.1"/>
      <rect x="408" y="308" width="164" height="86" rx="6" fill="#DCE4B8" stroke="${INK}" stroke-width="1.3"/>
      <rect x="408" y="308" width="164" height="6" fill="#5A7A58" stroke="${INK}" stroke-width="1"/>
      <rect x="408" y="388" width="164" height="6" fill="#5A7A58" stroke="${INK}" stroke-width="1"/>
      ${thresholdWelcomeMat(200, 456, 66, 15, '#FAE3BF', '#C89B61', '#8FB494')}
    `;
  }

  return (
    `<g id="room-layer-rich-rugs" class="room-layer room-layer-rich-rugs rich-rugs-${rc.roomId}" pointer-events="none">\n` +
    `<defs><linearGradient id="${rc.rp}-hinoki" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FAE3BF"/><stop offset="55%" stop-color="#E5BF89"/><stop offset="100%" stop-color="#C89B61"/></linearGradient></defs>\n` +
    `${rugs}\n` +
    `</g>`
  );
}

// ============================================================================
// 5. PERIMETER & SIDE-WING DEPTH-SORTED FURNITURE (Zero Walk-Corridor Overlap)
// ============================================================================

function wrapDepthProp(id, depthY, innerSvg) {
  const dy = Number(depthY);
  const svg = `<g class="depth-furniture-prop rich-depth-prop prop-${id}" data-depth-y="${f1(dy)}">\n${innerSvg}\n</g>`;
  return { id, depthY: dy, svg, markup: svg };
}

function getBakeryDepthProps(rc) {
  const { p, showInteractive } = rc;
  const rawFood = rc.livingHome?.pets?.bowlFood;
  const rawWater = rc.livingHome?.pets?.bowlWater;
  const bowlFood = Number.isFinite(Number(rawFood))
    ? Math.max(0, Math.min(100, Number(rawFood)))
    : 100;
  const bowlWater = Number.isFinite(Number(rawWater))
    ? Math.max(0, Math.min(100, Number(rawWater)))
    : 100;

  const kibbleMarkup =
    bowlFood >= 55
      ? `<ellipse cx="348" cy="313" rx="6.6" ry="2.6" fill="#B86B35" stroke="${INK}" stroke-width="0.75"/>` +
        `<circle cx="345.5" cy="312" r="1.4" fill="#D58548"/>` +
        `<circle cx="348.2" cy="311.5" r="1.5" fill="#C9783D"/>` +
        `<circle cx="350.8" cy="312.1" r="1.4" fill="#DDA05E"/>` +
        `<circle cx="347" cy="313.2" r="1.3" fill="#A65E2E"/>`
      : bowlFood >= 15
        ? `<circle cx="346.8" cy="314.2" r="1.15" fill="#B86B35"/>` +
          `<circle cx="349.5" cy="314.4" r="1.1" fill="#C9783D"/>`
        : '';

  const waterMarkup =
    bowlWater >= 55
      ? `<ellipse cx="367" cy="313.2" rx="6.6" ry="2.5" fill="#78D4FA" stroke="#4DA6D4" stroke-width="0.7"/>` +
        `<path d="M362.5 312.6 Q367 311.2 371.2 312.6" fill="none" stroke="${CREAM_HI}" stroke-width="0.95" stroke-linecap="round"/>` +
        `<circle cx="369.5" cy="313.5" r="0.9" fill="${CREAM_HI}"/>`
      : bowlWater >= 15
        ? `<ellipse cx="367" cy="314.4" rx="4.2" ry="1.4" fill="#8CD8F8"/>`
        : '';

  return [
    // 0. Pinned Memory Wall Mini Polaroids over spot_wall twine area (depthY:248 so it layers above wallSpots & behind all actors)
    wrapDepthProp('bakery_wall_polaroids', 248, renderPinnedWallPolaroids(rc, 'bakery')),
    // 1. Terracotta Hearthstone Mat & Woven Baguette/Birch Basket (x:286..322, y:248..284; clear of photo booth)
    wrapDepthProp(
      'bakery_baguette_basket',
      284,
      `<g transform="translate(-71, -2)">
       ${shadowGrounded(375, 286, 19, 5.5)}
       <g pointer-events="none">
         <ellipse cx="375" cy="283" rx="18" ry="5" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="1.1"/>
         <ellipse cx="371" cy="260" rx="4.2" ry="12" transform="rotate(-10 371 260)" fill="#E8A252" stroke="${INK}" stroke-width="1.15"/>
         <ellipse cx="379" cy="259" rx="4.2" ry="13" transform="rotate(8 379 259)" fill="#DF9646" stroke="${INK}" stroke-width="1.15"/>
         <line x1="369" y1="256" x2="372" y2="259" stroke="#FFF3D6" stroke-width="1" stroke-linecap="round"/>
         <line x1="378" y1="255" x2="381" y2="258" stroke="#FFF3D6" stroke-width="1" stroke-linecap="round"/>
         ${wovenBasket(361, 263, 28, 21)}
       </g>
       </g>`
    ),
    // 1b. Ceramic Pet Food & Water Bowls on front-left oak corner mat (x:78..123, y:400..422)
    wrapDepthProp(
      'bakery_pet_bowls',
      422,
      `<g transform="translate(-257, 94)">
       ${shadowGrounded(357.5, 321, 22, 5.5)}
       <g class="rich-pet-bowl-station" data-food-level="${f1(bowlFood)}" data-water-level="${f1(bowlWater)}" pointer-events="none">
         <!-- Rounded Honey-Oak Placemat -->
         <ellipse cx="357.5" cy="317.5" rx="21.5" ry="6.4" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.15"/>
         <!-- Left Ceramic Kibble Bowl (cx=348, cy=314) -->
         <path d="M340 313.5 L356 313.5 L354.5 319.5 C351 321 345 321 341.5 319.5 Z" fill="#FAD4DC" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
         <ellipse cx="348" cy="313.5" rx="8" ry="3.1" fill="#F2E4D4" stroke="${INK}" stroke-width="1"/>
         ${kibbleMarkup}
         <!-- Right Ceramic Water Bowl (cx=367, cy=314) -->
         <path d="M359 313.5 L375 313.5 L373.5 319.5 C370 321 364 321 360.5 319.5 Z" fill="#CBE8FA" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
         <ellipse cx="367" cy="313.5" rx="8" ry="3.1" fill="#E8E2D8" stroke="${INK}" stroke-width="1"/>
         ${waterMarkup}
       </g>
       </g>
       ${
         showInteractive
           ? richActionHit({
               x: 76,
               y: 396,
               w: 48,
               h: 26,
               rx: 7,
               action: 'refill-pet-bowl',
               label:
                 bowlFood < 40 || bowlWater < 40
                   ? 'Refill Ceramic Pet Food and Water Bowls (Low)'
                   : 'Refill Ceramic Pet Food and Water Bowls',
             })
           : ''
       }`
    ),
    // 2. Glazed Cream Planter with Olive Topiary (left pilaster foyer x:-18..10, y:386..428)
    wrapDepthProp('bakery_olive_topiary', 428, lushPottedTree(-4, 428, 0.72, p, 'fig')),
    // 3. Left Wing: 2-Seat Marble Bistro Booth (x:-182, y:286, w:142, h:104)
    wrapDepthProp(
      'bakery_wing_bistro_booth',
      390,
      `${shadowGrounded(-111, 386, 68, 13)}
       <g pointer-events="none">
         <!-- Tufted Rose-Velvet Banquette Left -->
         <rect x="-180" y="298" width="46" height="80" rx="8" fill="url(#${p}-velvet-rose)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <rect x="-166" y="334" width="38" height="44" rx="5" fill="#F8CCD6" stroke="${INK}" stroke-width="1.2"/>
         <!-- Carrara Marble & Brass Bistro Table -->
         <ellipse cx="-104" cy="382" rx="16" ry="4.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.15"/>
         <rect x="-106.5" y="338" width="5" height="44" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.1"/>
         <ellipse cx="-104" cy="336" rx="30" ry="11" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <ellipse cx="-104" cy="335" rx="26" ry="8.5" fill="#FFFDF9" stroke="url(#${p}-brass)" stroke-width="1"/>
         <!-- Strawberry Mille-Feuille & Espresso Cups -->
         <ellipse cx="-104" cy="334" rx="8.5" ry="3.4" fill="#FFFDF8" stroke="${INK}" stroke-width="0.95"/>
         <rect x="-108" y="328" width="8" height="5" rx="1" fill="#F5CA82" stroke="${INK}" stroke-width="0.9"/>
         <circle cx="-104" cy="327" r="2" fill="#E85A6E"/>
         <rect x="-121" y="331" width="6" height="5" rx="1.4" fill="#FFFDF8" stroke="${INK}" stroke-width="0.9"/>
         <rect x="-91" y="331" width="6" height="5" rx="1.4" fill="#FFFDF8" stroke="${INK}" stroke-width="0.9"/>
         <!-- Bentwood Cafe Chair Right -->
         <path d="M-66 348 L-66 314 C-66 302 -44 302 -44 314 L-44 348" fill="none" stroke="url(#${p}-walnut)" stroke-width="3.6" stroke-linecap="round"/>
         <path d="M-66 348 L-66 314 C-66 302 -44 302 -44 314 L-44 348" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
         <ellipse cx="-55" cy="348" rx="15" ry="6" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.25"/>
         <line x1="-66" y1="351" x2="-68" y2="380" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
         <line x1="-44" y1="351" x2="-42" y2="380" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
       </g>`
    ),
    // 4. Right Wing: Marble Pastry Rolling Table & Wooden Cooling Rack (nudged up 30px to clear bakery_chess_bistro)
    wrapDepthProp(
      'bakery_wing_pastry_table',
      346,
      `<g transform="translate(0, -30)">
       ${shadowGrounded(482, 373, 68, 12)}
       <g pointer-events="none">
         ${woodBox(416, 312, 132, 58, `url(#${p}-oak)`, '#8A5629', 3.5)}
         <rect x="422" y="346" width="120" height="5" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1"/>
         ${wovenBasket(430, 326, 34, 20)}
         ${wovenBasket(474, 326, 34, 20)}
         <!-- Carrara Marble Pastry Slab -->
         ${bevelSlab(412, 308, 140, 12, 5, '#FFFDF9', '#E2D8C8')}
         <!-- Wooden Rolling Pin, Flour Dusting & Croissant Tray -->
         <ellipse cx="446" cy="303" rx="16" ry="5" fill="#FFF9EE" fill-opacity="0.85"/>
         <rect x="434" y="297" width="24" height="4.5" rx="2" transform="rotate(-12 446 299)" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1"/>
         <rect x="486" y="296" width="46" height="11" rx="2" fill="#D5B892" stroke="${INK}" stroke-width="1.05"/>
         ${[495, 508, 521].map((cx) => `<ellipse cx="${cx}" cy="301" rx="4.8" ry="2.8" fill="#E8A252" stroke="${INK}" stroke-width="0.9"/>`).join('')}
       </g>
       </g>`
    ),
    // 5. Right Wing: Tall Fiddle-Leaf Fig in Seagrass Basket (x:560, y:224, w:44, h:172)
    wrapDepthProp('bakery_wing_fiddle_fig', 396, lushPottedTree(582, 394, 1.15, p, 'fig')),
  ];
}

function getLivingDepthProps(rc) {
  const { p, fx, showInteractive } = rc;
  const flCls = fx.floorLampOn ? ' is-fx-open' : '';
  const vinCls = fx.vinylCrateFlip ? ' is-fx-open' : '';

  const renderVinylCrate = (x, y, w, h, hitRect) => {
    const hit = showInteractive
      ? richFxHit({
          ...hitRect,
          roomId: 'living',
          fxKey: 'vinylCrateFlip',
          sound: 'paper',
          burst: 'music',
          toastOn: 'Pulled out a cozy rainy-day soundtrack LP!',
          toastOff: 'Tucked the soundtrack LP back into the crate.',
          label: 'Flip Through Collectible Vinyl Record Crate',
          isOpen: fx.vinylCrateFlip,
        })
      : '';
    return `
      ${shadowGrounded(x + w * 0.5, y + h, w * 0.56, 5.5)}
      <g pointer-events="none">
        <!-- Rear Album Sleeves -->
        <rect x="${f1(x + 3)}" y="${f1(y + 4)}" width="${f1(w - 6)}" height="${f1(h * 0.58)}" rx="2" fill="#88C8E8" stroke="${INK}" stroke-width="1"/>
        <rect x="${f1(x + 5)}" y="${f1(y + 7)}" width="${f1(w - 10)}" height="${f1(h * 0.58)}" rx="2" fill="#FFE082" stroke="${INK}" stroke-width="1"/>
        <!-- Interactive Tilting Front LP Sleeve & Vinyl Disc Peek -->
        <g class="fx-part rich-vinyl-sleeve${vinCls}" data-fx-target="vinylCrateFlip" data-fx-vis="vinyl-flip">
          <circle cx="${f1(x + w * 0.56)}" cy="${f1(y + 9)}" r="${f1(w * 0.28)}" fill="#2B262C" stroke="${INK}" stroke-width="1"/>
          <circle cx="${f1(x + w * 0.56)}" cy="${f1(y + 9)}" r="${f1(w * 0.1)}" fill="#FF9EB4"/>
          <rect x="${f1(x + 3)}" y="${f1(y + 9)}" width="${f1(w - 7)}" height="${f1(h * 0.58)}" rx="2" fill="#F6A6B8" stroke="${INK}" stroke-width="1.15"/>
          <circle cx="${f1(x + w * 0.45)}" cy="${f1(y + 9 + h * 0.24)}" r="${f1(w * 0.14)}" fill="#FFF6DC"/>
        </g>
        <!-- Slatted Honey-Pine Crate Front -->
        ${woodBox(x, y + h * 0.44, w, h * 0.56, `url(#${p}-oak)`, '#8A5629', 2.5)}
        <line x1="${f1(x + 3)}" y1="${f1(y + h * 0.72)}" x2="${f1(x + w - 3)}" y2="${f1(y + h * 0.72)}" stroke="#7A4B24" stroke-width="1.2"/>
        <rect x="${f1(x + w * 0.34)}" y="${f1(y + h * 0.54)}" width="${f1(w * 0.32)}" height="3.5" rx="1.6" fill="#5E3922" stroke="${INK}" stroke-width="0.85"/>
      </g>
      ${hit}
    `;
  };

  return [
    // 1. Wrought-Iron Birch Log Rack & Brass Hearth Tools (x:372, y:244, w:24, h:38; outside maxX:364)
    wrapDepthProp(
      'living_birch_log_rack',
      282,
      `${shadowGrounded(384, 281, 13, 4.5)}
       <g pointer-events="none">
         <path d="M374 252 L374 280 L394 280 L394 252" fill="none" stroke="#3C3538" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
         ${[
           [379, 275],
           [387, 275],
           [383, 269],
           [379, 263],
           [388, 263],
         ]
           .map(([lx, ly]) => `<circle cx="${lx}" cy="${ly}" r="3.6" fill="#F7F1E6" stroke="${INK}" stroke-width="1.05"/><circle cx="${lx}" cy="${ly}" r="1.4" fill="#D5B28A"/>`)
           .join('')}
         <line x1="396" y1="246" x2="396" y2="279" stroke="url(#${p}-brass)" stroke-width="1.8" stroke-linecap="round"/>
         <circle cx="396" cy="245" r="2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
       </g>`
    ),
    // 2. Left Arched Brass Floor Reading Lamp (x:8..38, y:214..312) & Terracotta Monstera (x:4, y:248, w:28, h:58)
    wrapDepthProp(
      'living_floor_lamp_monstera',
      306,
      `${shadowGrounded(18, 305, 16, 5)}
       <g pointer-events="none">
         <!-- Arched Mid-Century Brass Reading Lamp (shade at cx=32, cy=224, strictly left of x=82) -->
         <ellipse cx="14" cy="303" rx="8" ry="2.6" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.1"/>
         <path d="M14 303 L14 236 C14 218 32 214 33 222" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
         <path d="M14 303 L14 236 C14 218 32 214 33 222" fill="none" stroke="url(#${p}-brass)" stroke-width="1.6" stroke-linecap="round"/>
         <g class="fx-part rich-fx-emissive rich-emissive-floor-lamp${flCls}" data-fx-target="floorLampOn">
           <circle cx="33" cy="230" r="22" fill="url(#${p}-halo)"/>
         </g>
         <path d="M24 229 C25 219 41 219 42 229 Z" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>
       </g>
       ${lushPottedTree(18, 305, 0.78, p, 'fig')}
       ${
         showInteractive
           ? richFxHit({
               x: 8,
               y: 212,
               w: 34,
               h: 56,
               roomId: 'living',
               fxKey: 'floorLampOn',
               sound: 'woodClick',
               burst: 'sparkles',
               toastOn: 'Warm reading lamp pool toggled!',
               toastOff: 'Reading lamp dimmed for movie night.',
               label: 'Toggle Arched Brass Floor Reading Lamp',
               isOpen: fx.floorLampOn,
             })
           : ''
       }`
    ),
    // 3. Low Walnut Oval Coffee Table & Twin Marshmallow Cocoa Mugs (x:144, y:308, w:52, h:24; ahead of seat deck y=338)
    wrapDepthProp(
      'living_coffee_table',
      332,
      `${shadowGrounded(170, 329, 27, 6.5)}
       <g pointer-events="none">
         <!-- Tapered Mid-Century Walnut Legs -->
         <line x1="153" y1="319" x2="150" y2="330" stroke="#5B361F" stroke-width="2.6" stroke-linecap="round"/>
         <line x1="187" y1="319" x2="190" y2="330" stroke="#5B361F" stroke-width="2.6" stroke-linecap="round"/>
         <line x1="160" y1="318" x2="159" y2="327" stroke="#462816" stroke-width="2.1" stroke-linecap="round"/>
         <line x1="180" y1="318" x2="181" y2="327" stroke="#462816" stroke-width="2.1" stroke-linecap="round"/>
         <!-- Oval Beveled Walnut Top -->
         <ellipse cx="170" cy="317.5" rx="26" ry="8.2" fill="#5B361F" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <ellipse cx="170" cy="315.8" rx="25.5" ry="7.6" fill="url(#${p}-walnut)" stroke="${INK}" stroke-width="1.1"/>
         <path d="M152 314 Q170 310.5 188 314" fill="none" stroke="${CREAM_HI}" stroke-width="1" opacity="0.45" stroke-linecap="round"/>
         <!-- Wooden TV Remote & Brass Tea-Light -->
         <rect x="149" y="314" width="8" height="3.5" rx="1" transform="rotate(-14 153 315)" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="0.85"/>
         <circle cx="187" cy="315.5" r="3" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
         <circle cx="187" cy="314.2" r="1.4" fill="#FFE688"/>
         <!-- Twin Marshmallow Hot-Cocoa Mugs -->
         <g transform="translate(170, 315)">
           <g class="rich-prop-bounce prop-living_cocoa_clink living-cocoa-clink-prop" data-prop-id="living_cocoa_clink">
             <!-- Left Rose Mug -->
             <rect x="-10" y="-7.5" width="7.5" height="7.5" rx="1.8" fill="#FAD2DC" stroke="${INK}" stroke-width="1.05"/>
             <path d="M-10 -5.5 C-12.2 -5.5 -12.2 -2.2 -10 -2.2" fill="none" stroke="${INK}" stroke-width="1"/>
             <ellipse cx="-6.2" cy="-7" rx="2.8" ry="1" fill="#6D4126"/>
             <circle cx="-7" cy="-7.3" r="1.1" fill="#FFFDF8"/>
             <circle cx="-5.2" cy="-7.2" r="1" fill="#FFFDF8"/>
             <!-- Right Sage Mug -->
             <rect x="1.5" y="-7.5" width="7.5" height="7.5" rx="1.8" fill="#CBE6C4" stroke="${INK}" stroke-width="1.05"/>
             <path d="M9 -5.5 C11.2 -5.5 11.2 -2.2 9 -2.2" fill="none" stroke="${INK}" stroke-width="1"/>
             <ellipse cx="5.2" cy="-7" rx="2.8" ry="1" fill="#6D4126"/>
             <circle cx="4.5" cy="-7.3" r="1.1" fill="#FFFDF8"/>
             <circle cx="6.2" cy="-7.2" r="1" fill="#FFFDF8"/>
           </g>
         </g>
       </g>
       ${
         showInteractive
           ? richPropHit({
               x: 146,
               y: 302,
               w: 48,
               h: 28,
               propId: 'living_cocoa_clink',
               label: 'Clink Twin Marshmallow Hot-Cocoa Mugs',
             })
           : ''
       }`
    ),
    // 4. Core-Edge Collectible Vinyl Record Crate (x:2, y:352, w:26, h:28; outside minX:36)
    wrapDepthProp('living_core_vinyl_crate', 380, renderVinylCrate(2, 352, 26, 28, { x: 2, y: 352, w: 26, h: 28 })),
    // 5. Left Wing: Caramel Velvet Wingback Reading Armchair & Brass Side Table (x:-164, y:292, w:96, h:94; depthY:362 < seat_living_armchair 368)
    wrapDepthProp(
      'living_wing_armchair',
      362,
      `${shadowGrounded(-124, 382, 38, 11)}
       ${shadowGrounded(-76, 380, 15, 5)}
       <g pointer-events="none">
         <!-- Wingback Armchair -->
         <path d="M-158 352 L-162 308 C-162 296 -148 292 -124 292 C-100 292 -86 296 -86 308 L-90 352 Z" fill="url(#${p}-velvet-caramel)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
         <rect x="-158" y="336" width="68" height="34" rx="8" fill="url(#${p}-velvet-caramel)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <rect x="-146" y="340" width="44" height="18" rx="6" fill="#F2BA82" stroke="${INK}" stroke-width="1.15"/>
         <!-- Plaid Throw Pillow -->
         <rect x="-136" y="318" width="22" height="18" rx="4" transform="rotate(-6 -125 327)" fill="#F6E6CC" stroke="${INK}" stroke-width="1.05"/>
         <line x1="-134" y1="327" x2="-116" y2="325" stroke="#C96458" stroke-width="1.4"/>
         <line x1="-152" y1="370" x2="-155" y2="383" stroke="#5B361F" stroke-width="3" stroke-linecap="round"/>
         <line x1="-96" y1="370" x2="-93" y2="383" stroke="#5B361F" stroke-width="3" stroke-linecap="round"/>
         <!-- Brass Martini Side Table with Open Novel -->
         <ellipse cx="-76" cy="379" rx="11" ry="3.4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.05"/>
         <line x1="-76" y1="348" x2="-76" y2="379" stroke="url(#${p}-brass)" stroke-width="2.4"/>
         <ellipse cx="-76" cy="347" rx="16" ry="5.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.2"/>
         <rect x="-83" y="343" width="13" height="5" rx="1" fill="#FFFDF8" stroke="${INK}" stroke-width="0.9"/>
       </g>
       ${
         showInteractive
           ? richActionHit({
               x: -162,
               y: 292,
               w: 76,
               h: 90,
               rx: 8,
               action: 'sit-seat',
               extraAttrs: 'data-seat-id="seat_living_armchair"',
               label: 'Relax in Caramel Velvet Wingback Armchair',
             })
           : ''
       }`
    ),
    // 6. Left Wing: Collectible Vinyl LP Crate (x:-58, y:342, w:46, h:44)
    wrapDepthProp('living_wing_vinyl_crate', 386, renderVinylCrate(-58, 342, 46, 44, { x: -58, y: 342, w: 46, h: 44 })),
    // 7. Right Wing: Tufted Velvet Pouf, Knit Blanket Basket & Bird-of-Paradise Palm (x:434..600)
    wrapDepthProp(
      'living_wing_pouf_palm',
      402,
      `${shadowGrounded(468, 396, 30, 8)}
       ${shadowGrounded(524, 392, 22, 6)}
       <g pointer-events="none">
         <!-- Tufted Sage Velvet Pouf -->
         <ellipse cx="468" cy="378" rx="28" ry="16" fill="url(#${p}-velvet-sage)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <ellipse cx="468" cy="372" rx="22" ry="10" fill="#D5EAC8" stroke="#668D63" stroke-width="1"/>
         <circle cx="468" cy="372" r="2.4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
         <!-- Woven Blanket Basket with Chunky Cream & Rose Knit Throws -->
         <ellipse cx="520" cy="356" rx="11" ry="7" fill="#FFF9EE" stroke="${INK}" stroke-width="1"/>
         <ellipse cx="530" cy="357" rx="10" ry="6.5" fill="#FAD2DC" stroke="${INK}" stroke-width="1"/>
         ${wovenBasket(506, 358, 36, 32)}
       </g>
       ${lushPottedTree(578, 390, 1.18, p, 'palm')}`
    ),
  ];
}

function getKitchenDepthProps(rc) {
  const { p, showInteractive } = rc;
  const tablePlates = rc.livingHome?.kitchen?.tablePlates;
  const servingsLeft = Number(tablePlates?.servingsLeft) || 0;
  const dishLabel =
    typeof tablePlates?.label === 'string' && tablePlates.label.trim()
      ? tablePlates.label.trim()
      : 'Homemade Plated Meal';

  const props = [
    // 1. Potted Calamondin Citrus Tree (x:6, y:368, w:28, h:56; outside minX:38)
    wrapDepthProp('kitchen_citrus_tree', 424, lushPottedTree(20, 422, 0.82, p, 'citrus')),
    // 2. Left Wing: Rolling Butcher-Block Baker's Cart with Pastel Stand Mixer (x:-158, y:298, w:114, h:86)
    wrapDepthProp(
      'kitchen_wing_bakers_cart',
      384,
      `${shadowGrounded(-101, 381, 56, 10)}
       <g pointer-events="none">
         <!-- Birch Frame & Slatted Lower Shelf -->
         <rect x="-152" y="322" width="102" height="50" rx="3" fill="none" stroke="${INK}" stroke-width="2.6"/>
         <rect x="-152" y="322" width="102" height="50" rx="3" fill="none" stroke="url(#${p}-birch)" stroke-width="1.4"/>
         <rect x="-152" y="354" width="102" height="6" rx="1.5" fill="url(#${p}-birch)" stroke="${INK}" stroke-width="1.1"/>
         <!-- Brass Casters -->
         <circle cx="-148" cy="377" r="3.4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
         <circle cx="-54" cy="377" r="3.4" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
         <!-- Stacked Linen Towels & Ceramic Mixing Bowl Below -->
         <rect x="-140" y="343" width="28" height="11" rx="2.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
         <path d="M-98 342 L-68 342 C-70 352 -76 354 -83 354 C-90 354 -96 352 -98 342 Z" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1.15"/>
         <!-- Butcher-Block Slab -->
         ${bevelSlab(-158, 318, 114, 9, 5.5, '#F6CE98', `url(#${p}-oak)`)}
         <!-- Retro Pistachio Stand Mixer & Utensil Crock -->
         <rect x="-142" y="311" width="26" height="4" rx="1.5" fill="#A6D8B4" stroke="${INK}" stroke-width="1.1"/>
         <path d="M-124 311 L-120 293 L-138 293 C-143 293 -143 301 -138 301 L-126 301" fill="#A6D8B4" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
         <path d="M-141 302 L-129 302 L-131 311 L-139 311 Z" fill="#E6EEF2" stroke="${INK}" stroke-width="1.05"/>
         ${ceramicJar(-76, 314, 14, 17, `url(#${p}-ceramic)`, `url(#${p}-oak)`)}
       </g>`
    ),
    // 3. Right Wing: Morning Espresso & Scone Bar Cart (x:416, y:286, w:116, h:88)
    wrapDepthProp(
      'kitchen_wing_espresso_cart',
      374,
      `${shadowGrounded(474, 371, 56, 10)}
       <g pointer-events="none">
         ${woodBox(420, 314, 108, 52, `url(#${p}-birch)`, '#B2926A', 3.5)}
         <circle cx="426" cy="370" r="3.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
         <circle cx="522" cy="370" r="3.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1"/>
         ${bevelSlab(416, 310, 116, 8, 5, '#F6CE98', `url(#${p}-oak)`)}
         <!-- Brass-and-Cream Espresso Machine & Glass Scone Cloche -->
         <rect x="428" y="286" width="28" height="22" rx="3" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1.25"/>
         <rect x="431" y="289" width="22" height="6" rx="1.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.95"/>
         <circle cx="442" cy="292" r="2.2" fill="#FFFDF8" stroke="${INK}" stroke-width="0.8"/>
         <ellipse cx="496" cy="306" rx="18" ry="4" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.05"/>
         <polygon points="488,305 496,298 504,305" fill="#E6A65C" stroke="${INK}" stroke-width="0.95"/>
         <path d="M480 305 C480 288 512 288 512 305 Z" fill="url(#${p}-glass)" stroke="${INK}" stroke-width="1.05"/>
         <circle cx="496" cy="291" r="2" fill="url(#${p}-glass)" stroke="${INK}" stroke-width="0.9"/>
       </g>`
    ),
    // 4. Right Wing: Potted Meyer Lemon Tree (x:548, y:214, w:48, h:180)
    wrapDepthProp('kitchen_wing_lemon_tree', 394, lushPottedTree(572, 392, 1.12, p, 'lemon')),
  ];

  if (servingsLeft > 0) {
    // 5. Two Steaming Plated Ceramic Dishes on kitchen_breakfast_table (depthY:399 between table 398 & seated avatars 400)
    props.push(
      wrapDepthProp(
        'kitchen_plated_meal',
        399,
        `<g class="rich-kitchen-table-plates" data-servings="${f1(servingsLeft)}" pointer-events="none">
           <!-- Left Plated Ceramic Dish (cx=306, cy=345) -->
           <ellipse cx="306" cy="346" rx="10" ry="3.8" fill="#FFFDF8" stroke="${INK}" stroke-width="1.05"/>
           <ellipse cx="306" cy="345.6" rx="7.4" ry="2.6" fill="#F8EAD4" stroke="#D5BC98" stroke-width="0.7"/>
           <ellipse cx="306" cy="344.2" rx="5.4" ry="2.2" fill="#EFA856" stroke="${INK}" stroke-width="0.85"/>
           <circle cx="304.8" cy="343.3" r="1.2" fill="#E85A6E"/>
           <circle cx="307.4" cy="343.6" r="1.1" fill="#72BC68"/>
           <!-- Right Plated Ceramic Dish (cx=334, cy=345) -->
           <ellipse cx="334" cy="346" rx="10" ry="3.8" fill="#FFFDF8" stroke="${INK}" stroke-width="1.05"/>
           <ellipse cx="334" cy="345.6" rx="7.4" ry="2.6" fill="#F8EAD4" stroke="#D5BC98" stroke-width="0.7"/>
           <ellipse cx="334" cy="344.2" rx="5.4" ry="2.2" fill="#EFA856" stroke="${INK}" stroke-width="0.85"/>
           <circle cx="332.8" cy="343.3" r="1.2" fill="#E85A6E"/>
           <circle cx="335.4" cy="343.6" r="1.1" fill="#72BC68"/>
           <!-- GPU Rising Steam Wisps -->
           <g transform="translate(306, 338)"><g class="rich-steam-a"><path d="M0 3 C-2.5 -1 2.5 -4 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.45" stroke-linecap="round"/></g></g>
           <g transform="translate(334, 338)"><g class="rich-steam-b"><path d="M0 3 C2.5 -1 -2.5 -4 0 -8" fill="none" stroke="${CREAM_HI}" stroke-width="1.45" stroke-linecap="round"/></g></g>
         </g>
         ${
           showInteractive
             ? richActionHit({
                 x: 292,
                 y: 332,
                 w: 56,
                 h: 22,
                 rx: 7,
                 action: 'eat-plated-meal',
                 label: `Enjoy ${dishLabel} Together (${servingsLeft} Left)`,
               })
             : ''
         }`
      )
    );
  }

  return props;
}

function getOfficeDepthProps(rc) {
  const { p, fx, showInteractive } = rc;
  const easCls = fx.easelCanvasCycle ? ' is-fx-open' : '';
  const ceilCls = fx.ceilingOn ? ' is-fx-open' : '';
  const sharedEaselMarkup = renderSharedEaselCanvasMarkup(rc.livingHome?.office?.canvasPixels || '');

  return [
    // 0. Desk Corner Hinged Triptych Polaroid Frame on Shared Studio Bridge (depthY:258 above base office_desks & behind seated avatars 272)
    wrapDepthProp('office_desk_polaroids', 258, renderPinnedWallPolaroids(rc, 'office')),
    // 1. Vintage Brass Travel Globe & Rubber-Leaf Ficus (x:360, y:218, w:34, h:56; outside maxX:364)
    wrapDepthProp(
      'office_brass_globe',
      274,
      `${shadowGrounded(377, 272, 16, 4.8)}
       <g pointer-events="none">
         <!-- Walnut Pedestal Stand -->
         <ellipse cx="377" cy="270" rx="10" ry="3.2" fill="url(#${p}-walnut)" stroke="${INK}" stroke-width="1.1"/>
         <rect x="374.5" y="250" width="5" height="20" fill="url(#${p}-walnut)" stroke="${INK}" stroke-width="1.05"/>
         <!-- Interactive Spinning Brass Meridian & Ocean Globe -->
         <g transform="translate(377, 237)">
           <g class="rich-prop-bounce prop-office_globe_spin office-globe-spin-prop" data-prop-id="office_globe_spin">
             <path d="M0 -14 A14 14 0 0 1 0 14" fill="none" stroke="url(#${p}-brass)" stroke-width="2.4"/>
             <path d="M0 -14 A14 14 0 0 1 0 14" fill="none" stroke="${INK}" stroke-width="0.9"/>
             <circle cx="0" cy="0" r="11" fill="#8CCAE8" stroke="${INK}" stroke-width="1.2"/>
             <path d="M-6 -4 C-3 -7 2 -5 4 -2 C5 2 1 6 -3 5 C-6 4 -8 -1 -6 -4 Z" fill="#88C87E" stroke="#4D7E4A" stroke-width="0.7"/>
             <path d="M4 -7 C7 -6 9 -2 7 1 C5 2 3 -2 4 -7 Z" fill="#A6D892"/>
             <line x1="-11" y1="2" x2="11" y2="-2" stroke="url(#${p}-brass)" stroke-width="1.2"/>
           </g>
         </g>
       </g>
       ${
         showInteractive
           ? richPropHit({
               x: 360,
               y: 218,
               w: 34,
               h: 40,
               propId: 'office_globe_spin',
               label: 'Spin Vintage Brass Travel Globe',
             })
           : ''
       }`
    ),
    // 2. Rolling Birch Art-Supply & Watercolour Sketch Trolley (x:6, y:236, w:30, h:54; outside minX:38)
    wrapDepthProp(
      'office_art_trolley',
      290,
      `${shadowGrounded(21, 288, 16, 4.8)}
       <g pointer-events="none">
         ${woodBox(8, 250, 26, 36, `url(#${p}-birch)`, '#B2926A', 2.5)}
         <circle cx="12" cy="288" r="2.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
         <circle cx="30" cy="288" r="2.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
         <line x1="10" y1="268" x2="32" y2="268" stroke="${INK}" stroke-width="1"/>
         <!-- Tilted Watercolour Sketchpad on Trolley Top -->
         <rect x="9" y="238" width="24" height="14" rx="1.6" fill="#FFFDF8" stroke="${INK}" stroke-width="1.1"/>
         <rect x="12" y="241" width="18" height="8" fill="#B8E4FA"/>
         <path d="M12 247 Q18 243 24 246 L30 244 L30 249 L12 249 Z" fill="#88CE84"/>
         <!-- Alternate Starry Sketch Page when easelCanvasCycle is active -->
         <g class="fx-part rich-easel-alt${easCls}" data-fx-target="easelCanvasCycle">
           <rect x="12" y="241" width="18" height="8" fill="#3B4478"/>
           <circle cx="24" cy="244" r="1.8" fill="#FFE688"/>
           <path d="M12 247 L17 244 L22 247 L26 245 L30 248 L30 249 L12 249 Z" fill="#5D8A9E"/>
         </g>
       </g>
       ${
         showInteractive
           ? richFxHit({
               x: 6,
               y: 236,
               w: 30,
               h: 46,
               roomId: 'office',
               fxKey: 'easelCanvasCycle',
               sound: 'paper',
               burst: 'hearts',
               toastOn: 'Added a fresh brushstroke to our studio painting!',
               toastOff: 'Flipped back to our sunny meadow painting!',
               label: 'Flip Studio Watercolour Sketchpad',
               isOpen: fx.easelCanvasCycle,
             })
           : ''
       }`
    ),
    // 3. Reading Nook Arched Brass Floor Lamp (x:368..396, y:248..342; outside maxX:364)
    wrapDepthProp(
      'office_nook_floor_lamp',
      342,
      `${shadowGrounded(388, 340, 10, 3.4)}
       <g pointer-events="none">
         <ellipse cx="388" cy="339" rx="7.5" ry="2.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.05"/>
         <path d="M388 339 L388 266 C388 251 372 249 371 258" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
         <path d="M388 339 L388 266 C388 251 372 249 371 258" fill="none" stroke="url(#${p}-brass)" stroke-width="1.6" stroke-linecap="round"/>
         <g class="fx-part rich-fx-emissive rich-emissive-ceiling${ceilCls}" data-fx-target="ceilingOn">
           <circle cx="371" cy="264" r="20" fill="url(#${p}-halo)"/>
         </g>
         <polygon points="363,265 379,265 376,256 366,256" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
       </g>
       ${
         showInteractive
           ? richFxHit({
               x: 366,
               y: 260,
               w: 30,
               h: 48,
               roomId: 'office',
               fxKey: 'ceilingOn',
               sound: 'pop',
               burst: 'sparkles',
               toastOn: 'Studio overhead & reading-nook lamps glowing!',
               toastOff: 'Studio overhead lamps dimmed.',
               label: 'Toggle Reading Nook Brass Floor Lamp',
               isOpen: fx.ceilingOn,
             })
           : ''
       }`
    ),
    // 4. Left Wing: Beechwood Artist Easel with Ghibli Landscape Canvas & Palette Trolley (x:-148, y:272, w:106, h:114)
    wrapDepthProp(
      'office_wing_easel',
      386,
      `${shadowGrounded(-106, 383, 34, 8)}
       ${shadowGrounded(-54, 378, 18, 5)}
       <g pointer-events="none">
         <!-- A-Frame Beechwood Easel Legs & Mast -->
         <line x1="-108" y1="270" x2="-108" y2="380" stroke="#A67444" stroke-width="3.6" stroke-linecap="round"/>
         <line x1="-108" y1="272" x2="-134" y2="383" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
         <line x1="-108" y1="272" x2="-134" y2="383" stroke="url(#${p}-oak)" stroke-width="2" stroke-linecap="round"/>
         <line x1="-108" y1="272" x2="-82" y2="383" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
         <line x1="-108" y1="272" x2="-82" y2="383" stroke="url(#${p}-oak)" stroke-width="2" stroke-linecap="round"/>
         <!-- Framed Ghibli Landscape Canvas or Live 16x16 Shared Gouache Canvas -->
         <rect x="-136" y="284" width="56" height="44" rx="2.5" fill="#FFFDF8" stroke="${INK}" stroke-width="${SW_OUT}"/>
         ${
           sharedEaselMarkup
             ? sharedEaselMarkup
             : `<rect x="-132" y="288" width="48" height="36" fill="#94D2F6"/>
                <circle cx="-98" cy="297" r="6" fill="#FFF4B8"/>
                <path d="M-132 314 Q-116 302 -102 312 Q-92 306 -84 313 L-84 324 L-132 324 Z" fill="#7AC476"/>
                <rect x="-118" y="302" width="5" height="11" fill="#FFF9EE" stroke="${INK}" stroke-width="0.8"/>
                <line x1="-119" y1="300" x2="-112" y2="307" stroke="${INK}" stroke-width="0.9"/>
                <line x1="-112" y1="300" x2="-119" y2="307" stroke="${INK}" stroke-width="0.9"/>
                <!-- Alternate Painting when easelCanvasCycle is active: Starry Twilight Harbor -->
                <g class="fx-part rich-easel-alt${easCls}" data-fx-target="easelCanvasCycle" data-fx-vis="easel-cycle">
                  <rect x="-132" y="288" width="48" height="36" fill="#2F3B78"/>
                  <path d="M-95 301 A5 5 0 1 1 -94 292 A3.8 3.8 0 1 0 -95 301 Z" fill="#FFE898"/>
                  <circle cx="-122" cy="295" r="1.2" fill="#FFFDF6"/>
                  <circle cx="-110" cy="293" r="1.4" fill="#FFE488"/>
                  <rect x="-132" y="313" width="48" height="11" fill="#3B6E9C"/>
                  <line x1="-102" y1="316" x2="-92" y2="316" stroke="#FFE898" stroke-width="1.3" stroke-linecap="round"/>
                </g>`
         }
         <rect x="-132" y="288" width="48" height="36" fill="none" stroke="${INK}" stroke-width="0.8"/>
         ${bevelSlab(-140, 328, 64, 3, 4, '#F6CE98', `url(#${p}-oak)`)}
         <!-- Side Palette Stool & Wooden Thumb-Hole Palette -->
         <ellipse cx="-54" cy="350" rx="16" ry="5.5" fill="url(#${p}-birch)" stroke="${INK}" stroke-width="1.15"/>
         <line x1="-62" y1="354" x2="-65" y2="378" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
         <line x1="-46" y1="354" x2="-43" y2="378" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
         <ellipse cx="-56" cy="349" rx="9" ry="4" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="0.9"/>
         <circle cx="-59" cy="349" r="1.4" fill="#E86274"/>
         <circle cx="-55" cy="348" r="1.4" fill="#FFE066"/>
         <circle cx="-52" cy="349.5" r="1.4" fill="#5D9CE8"/>
       </g>
       ${
         showInteractive
           ? richActionHit({
               x: -144,
               y: 272,
               w: 74,
               h: 96,
               rx: 7,
               action: 'open-shared-easel',
               label: 'Paint Together on Shared 16x16 Gouache Studio Easel',
             })
           : ''
       }`
    ),
    // 5. Right Wing: Tufted Boucle Nap Chaise & Tall Bamboo Palm (x:422..600)
    wrapDepthProp(
      'office_wing_chaise_palm',
      396,
      `${shadowGrounded(492, 391, 66, 11)}
       <g pointer-events="none">
         <!-- Tufted Cream Boucle Nap Chaise -->
         <path d="M424 374 L424 330 C424 318 440 316 450 328 L462 350 L554 350 C562 350 564 360 562 374 Z" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
         <rect x="434" y="336" width="22" height="14" rx="5" transform="rotate(-18 445 343)" fill="url(#${p}-velvet-sage)" stroke="${INK}" stroke-width="1.05"/>
         <path d="M506 350 L534 350 L532 376 L504 376 Z" fill="url(#${p}-velvet-sage)" stroke="${INK}" stroke-width="1"/>
         <line x1="434" y1="374" x2="432" y2="388" stroke="#8A5629" stroke-width="2.8" stroke-linecap="round"/>
         <line x1="550" y1="374" x2="552" y2="388" stroke="#8A5629" stroke-width="2.8" stroke-linecap="round"/>
       </g>
       ${lushPottedTree(579, 386, 1.12, p, 'palm')}`
    ),
  ];
}

function getGardenDepthProps(rc) {
  const { p, showInteractive, swingOccupied } = rc;
  const props = [
    // 1. Carved Stone Birdbath & Perched Sparrow (x:4, y:234, w:30, h:44; outside minX:38)
    wrapDepthProp(
      'garden_stone_birdbath',
      276,
      `${shadowGrounded(19, 275, 14, 4.5)}
       <g pointer-events="none">
         <!-- Fluted Carved Stone Pedestal & Water Basin -->
         <ellipse cx="19" cy="273" rx="10.5" ry="3.5" fill="#B2ACA0" stroke="${INK}" stroke-width="1.15"/>
         <path d="M15 272 L16.5 251 L21.5 251 L23 272 Z" fill="#C4BEB2" stroke="${INK}" stroke-width="1.15"/>
         <path d="M6 246 L32 246 C30 253 25 255 19 255 C13 255 8 253 6 246 Z" fill="#B8B2A5" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <ellipse cx="19" cy="246" rx="13" ry="4" fill="#8CD4F5" stroke="${INK}" stroke-width="1.15"/>
         <ellipse cx="18" cy="246" rx="7" ry="1.8" fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.78"/>
         <!-- Perched Plump Garden Sparrow -->
         <g transform="translate(26, 243)">
           <g class="rich-prop-bounce prop-garden_birdbath garden-birdbath-prop" data-prop-id="garden_birdbath">
             <line x1="-1.5" y1="0" x2="-1.5" y2="2.5" stroke="${INK}" stroke-width="1"/>
             <line x1="1.5" y1="0" x2="1.5" y2="2.5" stroke="${INK}" stroke-width="1"/>
             <ellipse cx="0" cy="-3.2" rx="4.6" ry="3.6" fill="#C98F62" stroke="${INK}" stroke-width="1.05"/>
             <ellipse cx="-1" cy="-2.5" rx="2.8" ry="2" fill="#F5E6D0"/>
             <circle cx="-2.8" cy="-5.8" r="2.8" fill="#B67B4E" stroke="${INK}" stroke-width="1"/>
             <polygon points="-5.5,-5.8 -7.8,-5 -5.5,-4.4" fill="#F5B248" stroke="${INK}" stroke-width="0.7"/>
             <circle cx="-3.4" cy="-6.1" r="0.7" fill="${INK}"/>
             <path d="M3.8 -4 L7.5 -6.5 L6.2 -2.8 Z" fill="#9E663C" stroke="${INK}" stroke-width="0.85"/>
           </g>
         </g>
       </g>
       ${
         showInteractive
           ? richPropHit({
               x: 2,
               y: 232,
               w: 34,
               h: 46,
               propId: 'garden_birdbath',
               label: 'Splash Stone Birdbath with Perched Sparrow',
             })
           : ''
       }`
    ),
    // 2. Painted Wooden Koi Food Tin on Pond Rim (x:252, y:284, w:28, h:26; on pond front-left rim)
    wrapDepthProp(
      'garden_koi_food_tin',
      310,
      `${shadowGrounded(266, 307, 12, 3.8)}
       <g pointer-events="none">
         <g transform="translate(266, 305)">
           <g class="rich-prop-bounce prop-garden_koi_feed garden-koi-feed-prop" data-prop-id="garden_koi_feed">
             <path d="M-7 -14 L7 -14 L6.5 -1 C4 1 -4 1 -6.5 -1 Z" fill="#E2645A" stroke="${INK}" stroke-width="1.2"/>
             <rect x="-5.5" y="-10" width="11" height="6" rx="1.2" fill="#FFF8E6" stroke="${INK}" stroke-width="0.8"/>
             <ellipse cx="0" cy="-7" rx="3.2" ry="1.5" fill="#FF8C3B"/>
             <ellipse cx="0" cy="-14" rx="7.4" ry="2.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="1.05"/>
             <circle cx="0" cy="-15.8" r="1.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
             <!-- Tiny Wooden Feed Scoop -->
             <line x1="7" y1="-3" x2="12" y2="-8" stroke="url(#${p}-oak)" stroke-width="2.2" stroke-linecap="round"/>
             <line x1="7" y1="-3" x2="12" y2="-8" stroke="${INK}" stroke-width="0.85" stroke-linecap="round"/>
           </g>
         </g>
       </g>
       ${
         showInteractive
           ? richPropHit({
               x: 252,
               y: 284,
               w: 28,
               h: 26,
               propId: 'garden_koi_feed',
               label: 'Toss Koi Treats from Pond Rim Tin',
             })
           : ''
       }`
    ),
    // 3. Hammered Copper Watering Can & Stacked Terracotta Pots (x:8, y:394, w:28, h:32; outside minX:38)
    wrapDepthProp(
      'garden_copper_watering_can',
      424,
      `${shadowGrounded(22, 423, 15, 4.5)}
       <g pointer-events="none">
         <!-- Stacked Mini Terracotta Pots -->
         <polygon points="9,409 18,409 16.5,421 10.5,421" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="1.05"/>
         <rect x="8" y="407" width="11" height="3" rx="1" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="0.95"/>
         <!-- Hammered Copper Watering Can -->
         <path d="M18 408 C14 405 14 418 19 419" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
         <path d="M19 405 C19 398 29 398 29 405" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
         <path d="M29 415 L36 403" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
         <path d="M29 415 L36 403" stroke="url(#${p}-copper)" stroke-width="1.4" stroke-linecap="round"/>
         <ellipse cx="36.5" cy="402.5" rx="2.5" ry="1.6" transform="rotate(-35 36.5 402.5)" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9"/>
         <rect x="18" y="405" width="12" height="16" rx="2.5" fill="url(#${p}-copper)" stroke="${INK}" stroke-width="1.2"/>
       </g>`
    ),
    // 4. Left Wing: Cedar Potting Workbench & Copper Trowels (x:-164, y:268, w:118, h:78)
    wrapDepthProp(
      'garden_wing_potting_bench',
      346,
      `${shadowGrounded(-105, 343, 58, 10)}
       <g pointer-events="none">
         ${woodBox(-160, 296, 110, 44, `url(#${p}-oak)`, '#8A5629', 3)}
         <!-- Burlap Potting Soil Sack & Stacked Pots Below -->
         <path d="M-148 338 C-150 322 -146 314 -138 313 L-120 313 C-112 314 -108 322 -110 338 Z" fill="#D8BC94" stroke="${INK}" stroke-width="1.1"/>
         ${wovenBasket(-98, 316, 38, 22)}
         ${bevelSlab(-164, 293, 118, 8, 4.5, '#F5CB94', `url(#${p}-oak)`)}
         <!-- Seedling Tray, Terracotta Pots & Seed Packets on Bench -->
         <rect x="-152" y="282" width="38" height="9" rx="1.5" fill="#7D563C" stroke="${INK}" stroke-width="1.05"/>
         ${[-144, -133, -122].map((sx) => `<circle cx="${sx}" cy="280" r="3.4" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="0.85"/>`).join('')}
         <polygon points="-96,277 -82,277 -84,291 -94,291" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="1.05"/>
         <circle cx="-89" cy="273" r="5" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="0.95"/>
         <rect x="-72" y="281" width="9" height="10" rx="1.2" transform="rotate(8 -67 286)" fill="#FAD2DC" stroke="${INK}" stroke-width="0.9"/>
         <rect x="-61" y="281" width="9" height="10" rx="1.2" transform="rotate(-6 -56 286)" fill="#FFE694" stroke="${INK}" stroke-width="0.9"/>
       </g>`
    ),
    // 5. Left Wing: Slatted Cedar Adirondack Chair & Citrus Barrel (x:-146, y:352, w:110, h:64)
    wrapDepthProp(
      'garden_wing_adirondack',
      416,
      `${shadowGrounded(-108, 412, 36, 9)}
       <g pointer-events="none">
         <!-- Slatted Cedar Fan-Back Adirondack Chair -->
         <path d="M-134 388 L-138 358 C-132 350 -96 350 -90 358 L-94 388 Z" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <line x1="-124" y1="353" x2="-122" y2="386" stroke="#8A5629" stroke-width="1.1"/>
         <line x1="-114" y1="352" x2="-114" y2="386" stroke="#8A5629" stroke-width="1.1"/>
         <line x1="-104" y1="353" x2="-106" y2="386" stroke="#8A5629" stroke-width="1.1"/>
         <rect x="-138" y="384" width="48" height="14" rx="4" fill="#FAF0DE" stroke="${INK}" stroke-width="1.15"/>
         <rect x="-144" y="380" width="11" height="5" rx="2" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.1"/>
         <rect x="-95" y="380" width="11" height="5" rx="2" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.1"/>
         <line x1="-136" y1="398" x2="-140" y2="412" stroke="#8A5629" stroke-width="3" stroke-linecap="round"/>
         <line x1="-92" y1="398" x2="-88" y2="412" stroke="#8A5629" stroke-width="3" stroke-linecap="round"/>
       </g>
       ${lushPottedTree(-54, 412, 0.78, p, 'citrus')}`
    ),
    // 6. Right Wing: Brick Artisan Garden Pizza Oven & Bistro Barrel Table (x:416, y:264, w:130, h:102)
    wrapDepthProp(
      'garden_wing_brick_oven',
      366,
      `${shadowGrounded(460, 360, 42, 10)}
       ${shadowGrounded(524, 363, 22, 6)}
       <g pointer-events="none">
         <!-- Stone Plinth & Terracotta Brick Dome Pizza Oven -->
         <rect x="420" y="314" width="76" height="44" rx="3" fill="#C8BFA8" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <path d="M438 358 L438 334 A20 18 0 0 1 478 334 L478 358 Z" fill="#6D4B34" stroke="${INK}" stroke-width="1.1"/>
         <path d="M418 314 C418 270 498 270 498 314 Z" fill="url(#${p}-terra)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <rect x="450" y="256" width="16" height="22" rx="2" fill="#8C857B" stroke="${INK}" stroke-width="1.2"/>
         <path d="M440 314 L440 296 A18 16 0 0 1 476 296 L476 314 Z" fill="#3B2318" stroke="${INK}" stroke-width="1.3"/>
         <ellipse cx="458" cy="309" rx="11" ry="4" fill="#FF9838"/>
         <path d="M453 309 C453 302 458 298 461 304 C463 301 465 305 464 309 Z" fill="#FFE272"/>
         <!-- Oak Wine-Barrel Bistro Table -->
         <path d="M510 326 C505 338 505 352 510 362 L538 362 C543 352 543 338 538 326 Z" fill="url(#${p}-oak)" stroke="${INK}" stroke-width="1.3"/>
         <line x1="507" y1="336" x2="541" y2="336" stroke="#4D4642" stroke-width="2"/>
         <line x1="507" y1="351" x2="541" y2="351" stroke="#4D4642" stroke-width="2"/>
         <ellipse cx="524" cy="325" rx="20" ry="6" fill="#F6CE98" stroke="${INK}" stroke-width="1.2"/>
         <ellipse cx="524" cy="324" rx="9" ry="3.2" fill="#FFFDF8" stroke="${INK}" stroke-width="0.9"/>
         <ellipse cx="524" cy="323.5" rx="6" ry="2" fill="#E6A358"/>
       </g>
       ${
         showInteractive
           ? richActionHit({
               x: 416,
               y: 256,
               w: 86,
               h: 104,
               rx: 8,
               action: 'garden-pizza-bake',
               label: 'Bake Wood-Fired Pizza in Brick Artisan Garden Oven',
             })
           : ''
       }`
    ),
    // 7. Right Wing: Mossy Stone Tanuki Statue & Blue Hydrangea Bush (x:546, y:312, w:54, h:94)
    wrapDepthProp(
      'garden_wing_tanuki_hydrangea',
      406,
      `${shadowGrounded(573, 402, 26, 7)}
       <g pointer-events="none">
         <!-- Lush Blue & Periwinkle Hydrangea Bush -->
         <ellipse cx="574" cy="374" rx="24" ry="18" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         ${[
           [562, 366, '#8EC4F8'],
           [578, 360, '#B2B8FA'],
           [588, 372, '#86B8F2'],
           [568, 378, '#A6CAFA'],
         ]
           .map(([hx, hy, hcol]) => `<circle cx="${hx}" cy="${hy}" r="7.5" fill="${hcol}" stroke="${INK}" stroke-width="1"/><circle cx="${hx - 2}" cy="${hy - 2}" r="2" fill="#E8F4FF"/>`)
           .join('')}
         <!-- Carved Mossy Stone Garden Statuette with Straw Hat -->
         <ellipse cx="556" cy="400" rx="10" ry="3.5" fill="#9E9A8E" stroke="${INK}" stroke-width="1.05"/>
         <ellipse cx="556" cy="389" rx="8.5" ry="10" fill="#B5B0A2" stroke="${INK}" stroke-width="1.15"/>
         <ellipse cx="556" cy="391" rx="5" ry="6" fill="#D5D0C2"/>
         <circle cx="556" cy="377" r="6.5" fill="#B5B0A2" stroke="${INK}" stroke-width="1.15"/>
         <circle cx="553.8" cy="376.5" r="1" fill="${INK}"/>
         <circle cx="558.2" cy="376.5" r="1" fill="${INK}"/>
         <path d="M546 374 Q556 366 566 374 Z" fill="#DFB874" stroke="${INK}" stroke-width="1.05"/>
       </g>`
    ),
  ];

  if (swingOccupied) {
    props.push(
      wrapDepthProp(
        'seat_garden_swing_rock',
        284,
        `<g transform="translate(104, 184)" pointer-events="none">
           <g class="seat_garden_swing rich-swing-pendulum-rock rich-swing-occupied-anchor">
             <circle cx="-36" cy="14" r="3" fill="#FFB2C8" stroke="${INK}" stroke-width="0.8"/>
             <circle cx="36" cy="14" r="3" fill="#FFB2C8" stroke="${INK}" stroke-width="0.8"/>
           </g>
         </g>`
      )
    );
  }

  return props;
}

function getLoftDepthProps(rc) {
  const { p, fx, showInteractive, todayStr } = rc;
  const nsCls = fx.nightstandOn ? ' is-fx-open' : '';
  const loftState = rc.livingHome?.loft || null;
  const sleepingYou = Boolean(loftState?.sleeping?.you);
  const sleepingHer = Boolean(loftState?.sleeping?.her);
  const anySleeping = sleepingYou || sleepingHer;
  const isBedMade = Boolean(loftState?.bedMadeDate && loftState.bedMadeDate === todayStr);
  const hasWakeupNote = Boolean(
    (typeof loftState?.wakeupNotes?.you === 'string' && loftState.wakeupNotes.you.trim()) ||
      (typeof loftState?.wakeupNotes?.her === 'string' && loftState.wakeupNotes.her.trim())
  );

  const bedOverlayDepthY = anySleeping ? 406 : 403;
  const bedOverlaySvg = anySleeping
    ? `<g class="rich-loft-bed-quilt is-bed-sleeping" pointer-events="none">
         <!-- Plush Tucked-In Bedtime Cloud Duvet over loft_cloud_bed (x:148..312, y:362..397) -->
         <path d="M148 368 C162 362 298 362 312 368 L314 393 C296 398 164 398 146 393 Z" fill="#DDD2FA" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>
         <path d="M150 368 C164 363 296 363 310 368 L308 374 C292 370 168 370 152 374 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
         <path d="M180 381 Q230 377 280 381" fill="none" stroke="#B7A4E6" stroke-width="1" stroke-dasharray="5 4"/>
         <path d="M232 387 A4 4 0 1 1 233 379 A3.1 3.1 0 1 0 232 387 Z" fill="#FFE68E" stroke="${INK}" stroke-width="0.75"/>
       </g>`
    : isBedMade
      ? `<g class="rich-loft-bed-quilt is-bed-made" pointer-events="none">
           <!-- Crisp Plump Neatly Made Quilt + Turn-Down Collar + Heart Sparkle -->
           <rect x="150" y="360" width="160" height="33" rx="9" fill="#EAE2FC" stroke="${INK}" stroke-width="1.15"/>
           <rect x="154" y="357" width="152" height="8" rx="4" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
           <line x1="184" y1="367" x2="178" y2="390" stroke="#C7B6EC" stroke-width="0.95"/>
           <line x1="230" y1="367" x2="230" y2="391" stroke="#C7B6EC" stroke-width="0.95"/>
           <line x1="276" y1="367" x2="282" y2="390" stroke="#C7B6EC" stroke-width="0.95"/>
           <g transform="translate(298, 353)">
             <g class="rich-bed-made-sparkle">
               <path d="M0 3.4 C-3.2 1.1 -3.8 -1.4 -1.8 -2 C-0.8 -2.3 0 -1.4 0 -0.7 C0 -1.4 0.8 -2.3 1.8 -2 C3.8 -1.4 3.2 1.1 0 3.4 Z" fill="#FF8AA4" stroke="${INK}" stroke-width="0.75"/>
             </g>
           </g>
         </g>`
      : `<g class="rich-loft-bed-quilt is-bed-rumpled" pointer-events="none">
           <!-- Rumpled Morning Quilt Wrinkle Overlay -->
           <path d="M150 366 C168 359 194 371 218 363 C244 356 278 369 308 362 L311 391 C282 397 244 389 216 394 C188 398 164 391 148 393 Z" fill="#E8DFFA" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
           <path d="M156 367 C174 362 192 373 208 367 L196 376 C180 379 165 374 156 367 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="0.95"/>
           <path d="M174 379 Q198 373 220 382 M242 375 Q268 384 292 376" fill="none" stroke="#B5A2E2" stroke-width="1.1" stroke-linecap="round"/>
         </g>`;

  return [
    // 1. Carved Oak Bedside Nightstand, Mushroom Lamp, Wake-Up Note & Dream Journal (x:94, y:334, w:36, h:50; flush left of loft_cloud_bed x=132)
    wrapDepthProp(
      'loft_bedside_nightstand',
      384,
      `${shadowGrounded(112, 382, 19, 5.5)}
       <g pointer-events="none">
         ${woodBox(96, 352, 32, 28, `url(#${p}-oak)`, '#8A5629', 3)}
         <rect x="100" y="357" width="24" height="10" rx="1.8" fill="#C98A4E" stroke="${INK}" stroke-width="1"/>
         <circle cx="112" cy="362" r="1.7" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.8"/>
         ${bevelSlab(94, 350, 36, 4.5, 3.5, '#F6CE98', `url(#${p}-oak)`)}
         <!-- Dream Journal with Ribbon Bookmark -->
         <rect x="97" y="343" width="12" height="5" rx="1" fill="#A68CD4" stroke="${INK}" stroke-width="0.95"/>
         ${
           hasWakeupNote
             ? `<!-- Tiny Folded Cream Wake-Up Note Card on Nightstand -->
                <g class="rich-loft-wakeup-note">
                  <polygon points="97,345 106,338 111,345" fill="#FFFDF6" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
                  <polygon points="106,338 113,343 111,345" fill="#F2E4CE" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>
                  <circle cx="105" cy="342.4" r="1.35" fill="#E85A72"/>
                </g>`
             : ''
         }
         <!-- Pleated Mushroom Touch-Lamp (cx=116, cy=338) -->
         <g class="fx-part rich-fx-emissive rich-emissive-nightstand${nsCls}" data-fx-target="nightstandOn" data-fx-vis="nightstand-on">
           <circle cx="117" cy="336" r="18" fill="url(#${p}-halo)"/>
         </g>
         <path d="M113 347 L115 338 L119 338 L121 347 Z" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1.05"/>
         <path d="M108 338 C108 327 126 327 126 338 Z" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="1.2"/>
         <line x1="114" y1="330" x2="112" y2="338" stroke="#D8B678" stroke-width="0.85"/>
         <line x1="120" y1="330" x2="122" y2="338" stroke="#D8B678" stroke-width="0.85"/>
       </g>
       ${
         showInteractive
           ? [
               richFxHit({
                 x: 105,
                 y: 324,
                 w: 25,
                 h: 24,
                 roomId: 'loft',
                 fxKey: 'nightstandOn',
                 sound: 'pop',
                 burst: 'sparkles',
                 toastOn: 'Cozy bedtime lantern glow toggled!',
                 toastOff: 'Bedside mushroom lamp switched off.',
                 label: 'Toggle Pleated Mushroom Nightstand Lamp',
                 isOpen: fx.nightstandOn,
               }),
               richActionHit({
                 x: 92,
                 y: 348,
                 w: 40,
                 h: 36,
                 rx: 6,
                 action: 'open-loft-sleep',
                 label: hasWakeupNote
                   ? 'Read Morning Wake-Up Note and Bedtime Rituals'
                   : 'Open Loft Bedtime, Wake-Up Note and Quilt Rituals',
               }),
             ].join('\n')
           : ''
       }`
    ),
    // 1b. Cloud Bed Morning/Made/Sleeping Quilt Overlay + Bedtime Action Corner
    wrapDepthProp(
      'loft_cloud_bed_quilt',
      bedOverlayDepthY,
      `${bedOverlaySvg}
       ${
         showInteractive
           ? richActionHit({
               x: 280,
               y: 356,
               w: 48,
               h: 42,
               rx: 7,
               action: 'open-loft-sleep',
               label: anySleeping
                 ? 'Wake Up Gently or Leave a Bedside Note'
                 : isBedMade
                   ? 'Tuck In for Sleep on Cloud Bed'
                   : 'Make Cloud Bed or Tuck In for Sleep',
             })
           : ''
       }`
    ),
    // 2. Eaves Arch Vanity Mirror, Knit Blanket Trunk & Acoustic Guitar on Stand (x:12, y:286, w:66, h:110; leaves walk lane open)
    wrapDepthProp(
      'loft_vanity_guitar',
      396,
      `${shadowGrounded(45, 393, 33, 8)}
       <g pointer-events="none">
         <!-- Standing Brass-Trimmed Eaves Arch Mirror (x:38..74, y:294..376) -->
         <path d="M40 374 L40 314 A16 16 0 0 1 72 314 L72 374 Z" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <path d="M43.5 370 L43.5 315 A12.5 12.5 0 0 1 68.5 315 L68.5 370 Z" fill="#DCEEF8" stroke="${INK}" stroke-width="0.95"/>
         <path d="M43.5 370 L43.5 315 A12.5 12.5 0 0 1 68.5 315 L68.5 370 Z" fill="url(#${p}-glass)"/>
         <!-- Cedar Hope Trunk & Folded Lavender Throw (x:28..76, y:362..394) -->
         ${woodBox(28, 364, 48, 28, `url(#${p}-oak)`, '#8A5629', 3)}
         <rect x="49" y="370" width="6" height="7" rx="1.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9"/>
         <path d="M32 364 C32 358 58 358 60 364 L58 375 L34 375 Z" fill="#D4C2F6" stroke="${INK}" stroke-width="1.05"/>
         <!-- Acoustic Parlor Guitar on Wooden A-Stand (x:12..36, y:286..348) -->
         <line x1="23" y1="328" x2="15" y2="348" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
         <line x1="23" y1="328" x2="31" y2="348" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
         <g transform="translate(23, 322)">
           <g class="rich-prop-bounce prop-loft_guitar_strum loft-guitar-strum-prop" data-prop-id="loft_guitar_strum">
             <!-- Guitar Headstock & Rosewood Fretboard -->
             <rect x="-2.2" y="-35" width="4.4" height="8" rx="1.2" fill="#6E4427" stroke="${INK}" stroke-width="1"/>
             <rect x="-1.8" y="-27" width="3.6" height="20" fill="#4D2E1B" stroke="${INK}" stroke-width="1"/>
             <!-- Figure-8 Spruce Parlor Guitar Body -->
             <path d="M0 -8 C6 -8 8 -2 5.5 2.5 C9.5 5 10.5 14 7.5 19 C4.5 22.5 -4.5 22.5 -7.5 19 C-10.5 14 -9.5 5 -5.5 2.5 C-8 -2 -6 -8 0 -8 Z" fill="#ECA85C" stroke="${INK}" stroke-width="1.35"/>
             <circle cx="0" cy="4.5" r="3.4" fill="#4D2E1B" stroke="#FFF3D2" stroke-width="0.9"/>
             <rect x="-3.5" y="13" width="7" height="2.2" rx="0.8" fill="#4D2E1B"/>
             <line x1="0" y1="-27" x2="0" y2="13" stroke="#FFFDF6" stroke-width="0.7" opacity="0.85"/>
           </g>
         </g>
       </g>
       ${
         showInteractive
           ? richPropHit({
               x: 10,
               y: 284,
               w: 28,
               h: 54,
               propId: 'loft_guitar_strum',
               label: 'Strum Acoustic Parlor Guitar on Stand',
             })
           : ''
       }`
    ),
    // 3. Woven Rattan Pet Slumber Basket & Trailing Pothos Stand (x:336, y:346, w:50, h:56)
    wrapDepthProp(
      'loft_pet_slumber_basket',
      402,
      `${shadowGrounded(356, 398, 20, 6)}
       ${shadowGrounded(376, 384, 10, 3.5)}
       <g pointer-events="none">
         <!-- Trailing Golden Pothos on Birch Tripod Plant Stand -->
         <line x1="373" y1="364" x2="370" y2="384" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
         <line x1="379" y1="364" x2="382" y2="384" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
         <rect x="369" y="348" width="14" height="15" rx="3" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1.1"/>
         <circle cx="372" cy="347" r="4.5" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="0.95"/>
         <circle cx="379" cy="346" r="5" fill="url(#${p}-leaf)" stroke="${INK}" stroke-width="0.95"/>
         <path d="M370 353 C366 360 368 368 365 374" fill="none" stroke="#4D9E50" stroke-width="2" stroke-linecap="round"/>
         <!-- Woven Rattan Pet Slumber Basket -->
         <ellipse cx="355" cy="390" rx="18" ry="9" fill="#D79E62" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <ellipse cx="355" cy="388" rx="14.5" ry="6.2" fill="#F4ECFA" stroke="${INK}" stroke-width="1"/>
         <circle cx="351" cy="388" r="1.4" fill="#FFE07A"/>
         <circle cx="359" cy="387" r="1.2" fill="#FFB2C8"/>
       </g>`
    ),
    // 4. Left Wing: Hanging Macrame Swing Chair (x:-146, y:256, w:112, h:136)
    wrapDepthProp(
      'loft_wing_macrame_swing',
      392,
      `${shadowGrounded(-90, 384, 34, 9)}
       <g pointer-events="none">
         <!-- Suspension Rope from Attic Eave Rafter -->
         <line x1="-90" y1="88" x2="-90" y2="256" stroke="#E5D5BC" stroke-width="3.2"/>
         <line x1="-90" y1="88" x2="-90" y2="256" stroke="${INK}" stroke-width="1" opacity="0.5"/>
         <line x1="-90" y1="256" x2="-122" y2="306" stroke="#E5D5BC" stroke-width="2.2"/>
         <line x1="-90" y1="256" x2="-58" y2="306" stroke="#E5D5BC" stroke-width="2.2"/>
         <!-- Woven Cotton Hoop Backrest, Plush Cushion & Fringe Tassels -->
         <ellipse cx="-90" cy="316" rx="34" ry="38" fill="#FAF2E4" fill-opacity="0.72" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <ellipse cx="-90" cy="316" rx="26" ry="29" fill="none" stroke="#D5BC98" stroke-width="1.3" stroke-dasharray="4 3"/>
         <ellipse cx="-90" cy="336" rx="28" ry="11" fill="#FAD2DC" stroke="${INK}" stroke-width="1.2"/>
         <path d="M-86 330 A7 7 0 1 1 -85 318 A5.4 5.4 0 1 0 -86 330 Z" fill="#FFE694" stroke="${INK}" stroke-width="0.95"/>
         ${[-112, -104, -96, -88, -80, -72, -64]
           .map((tx) => `<line x1="${tx}" y1="348" x2="${tx}" y2="364" stroke="#F5E8D2" stroke-width="2.2" stroke-linecap="round"/><line x1="${tx}" y1="348" x2="${tx}" y2="364" stroke="${INK}" stroke-width="0.7" opacity="0.5"/>`)
           .join('')}
       </g>`
    ),
    // 5. Right Wing: Stacked Vintage Travel Trunks, Paper Moon Floor Lantern & Cushion Fort (x:416, y:284, w:152, h:112)
    wrapDepthProp(
      'loft_wing_trunks_lantern',
      396,
      `${shadowGrounded(464, 391, 44, 10)}
       ${shadowGrounded(540, 386, 22, 6)}
       <g pointer-events="none">
         <!-- Bottom Navy Leather-Strap Steamer Trunk & Top Rose Trunk -->
         ${woodBox(420, 352, 78, 36, '#4E5E8C', '#2B3554', 4)}
         <rect x="434" y="352" width="6" height="36" fill="#C98A4E" stroke="${INK}" stroke-width="0.95"/>
         <rect x="478" y="352" width="6" height="36" fill="#C98A4E" stroke="${INK}" stroke-width="0.95"/>
         <rect x="455" y="365" width="8" height="8" rx="1.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.9"/>
         ${woodBox(428, 326, 62, 26, `url(#${p}-velvet-rose)`, '#8C4456', 3.5)}
         <rect x="456" y="336" width="6" height="6" rx="1.2" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
         <!-- Glowing Washi Paper Sphere Floor Lantern on Tripod -->
         <circle cx="540" cy="348" r="26" fill="url(#${p}-halo)"/>
         <line x1="533" y1="366" x2="529" y2="384" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
         <line x1="547" y1="366" x2="551" y2="384" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
         <line x1="540" y1="368" x2="540" y2="385" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
         <circle cx="540" cy="348" r="20" fill="url(#${p}-opal)" stroke="${INK}" stroke-width="${SW_OUT}"/>
         <ellipse cx="540" cy="348" rx="20" ry="6" fill="none" stroke="#D8B678" stroke-width="0.9"/>
         <ellipse cx="540" cy="348" rx="20" ry="13" fill="none" stroke="#D8B678" stroke-width="0.9"/>
       </g>`
    ),
  ];
}

function getBathDepthProps(rc) {
  const { p, fx, showInteractive } = rc;
  const difCls = fx.diffuserOn ? ' is-fx-open' : '';

  return [
    // 0. Subtle Concentric GPU Water Ripple Rings on Hinoki Soaking Tub (depthY:365 above bath_tub_back & behind bath_tub_front 384)
    wrapDepthProp(
      'bath_tub_water_ripples',
      365,
      `<g class="rich-bath-tub-ripples" pointer-events="none">
         <g transform="translate(250, 332)">
           <g class="rich-water-ripple-a"><ellipse cx="0" cy="0" rx="34" ry="6.2" fill="none" stroke="${CREAM_HI}" stroke-width="1.1"/></g>
           <g class="rich-water-ripple-b"><ellipse cx="0" cy="0" rx="22" ry="4.1" fill="none" stroke="${CREAM_HI}" stroke-width="0.95"/></g>
         </g>
         <g transform="translate(218, 331)">
           <g class="rich-water-ripple-b"><ellipse cx="0" cy="0" rx="14" ry="2.8" fill="none" stroke="${CREAM_HI}" stroke-width="0.85"/></g>
         </g>
         <g transform="translate(282, 332)">
           <g class="rich-water-ripple-a"><ellipse cx="0" cy="0" rx="14" ry="2.8" fill="none" stroke="${CREAM_HI}" stroke-width="0.85"/></g>
         </g>
       </g>`
    ),
    // 1. Hinoki Rolling Spa Cart with Ceramic Ultrasonic Diffuser & Rolled Eucalyptus Towels (x:342, y:312, w:46, h:70)
    wrapDepthProp(
      'bath_rolling_spa_cart',
      382,
      `${shadowGrounded(365, 380, 24, 6)}
       <g pointer-events="none">
         <!-- 2-Tier Hinoki Rolling Cart -->
         <rect x="345" y="330" width="40" height="44" rx="2.5" fill="none" stroke="${INK}" stroke-width="2.6"/>
         <rect x="345" y="330" width="40" height="44" rx="2.5" fill="none" stroke="url(#${p}-hinoki)" stroke-width="1.4"/>
         ${bevelSlab(343, 356, 44, 3, 3.5, '#FAE3BF', `url(#${p}-hinoki)`)}
         <circle cx="348" cy="378" r="2.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
         <circle cx="382" cy="378" r="2.5" fill="url(#${p}-brass)" stroke="${INK}" stroke-width="0.85"/>
         <!-- Rolled White & Sage Eucalyptus Spa Towels on Lower Shelf -->
         <ellipse cx="356" cy="350" rx="7" ry="4.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
         <ellipse cx="371" cy="350" rx="7" ry="4.5" fill="#D5E8D0" stroke="${INK}" stroke-width="1"/>
         ${bevelSlab(342, 329, 46, 4, 3.8, '#FAE3BF', `url(#${p}-hinoki)`)}
         <!-- Silver-Dollar Eucalyptus Sprig & Amber Essential Oil Dropper -->
         <path d="M348 326 Q352 318 356 315" fill="none" stroke="#4F8E68" stroke-width="1.3" stroke-linecap="round"/>
         <circle cx="351" cy="321" r="2.3" fill="#8CC49E" stroke="${INK}" stroke-width="0.75"/>
         <circle cx="355" cy="316" r="2.3" fill="#9ED4AE" stroke="${INK}" stroke-width="0.75"/>
         <rect x="377" y="319" width="5" height="7" rx="1.2" fill="#B86B35" stroke="${INK}" stroke-width="0.85"/>
         <!-- Ribbed Matte-Cream Ceramic Ultrasonic Aroma Diffuser (cx=366, y:311..326) -->
         <path d="M359 326 C358 317 362 312 366 311 C370 312 374 317 373 326 Z" fill="url(#${p}-ceramic)" stroke="${INK}" stroke-width="1.2"/>
         <!-- Continuous Rising Mist Plume + Warm Amber Ring when diffuserOn -->
         <g class="fx-part rich-diffuser-vis${difCls}" data-fx-target="diffuserOn" data-fx-vis="diffuser-on">
           <circle cx="366" cy="319" r="14" fill="url(#${p}-halo)"/>
           <line x1="359.5" y1="321" x2="372.5" y2="321" stroke="#FFBE4F" stroke-width="1.6" stroke-linecap="round"/>
           <g transform="translate(365, 308)"><g class="rich-mist-plume-a"><path d="M0 3 C-3 -2 3 -6 0 -12" fill="none" stroke="#FFFDF8" stroke-width="2" stroke-linecap="round"/></g></g>
           <g transform="translate(368, 309)"><g class="rich-mist-plume-b"><path d="M0 3 C2.5 -2 -2.5 -6 0 -11" fill="none" stroke="#E8F8F4" stroke-width="1.7" stroke-linecap="round"/></g></g>
         </g>
       </g>
       ${
         showInteractive
           ? richFxHit({
               x: 342,
               y: 304,
               w: 46,
               h: 38,
               roomId: 'bath',
               fxKey: 'diffuserOn',
               sound: 'bubbleFizz',
               burst: 'petals',
               toastOn: 'Ultrasonic diffuser misting yuzu & hinoki cedar!',
               toastOff: 'Ultrasonic diffuser mist paused.',
               label: 'Toggle Ceramic Ultrasonic Aroma Diffuser',
               isOpen: fx.diffuserOn,
             })
           : ''
       }`
    ),
    // 2. Woven Bamboo Laundry Hamper & Fluffy Spa Slippers (x:16, y:386, w:56, h:40; below bath_towel_ladder)
    wrapDepthProp(
      'bath_laundry_hamper',
      424,
      `${shadowGrounded(35, 421, 18, 5)}
       ${shadowGrounded(62, 422, 11, 3.5)}
       <g pointer-events="none">
         <!-- Lidded Woven Bamboo Laundry Hamper with Cream Linen Liner -->
         ${wovenBasket(18, 391, 34, 30, '#D9AB72', '#F2CE98')}
         <path d="M18 393 L52 393 L50 399 C42 401 28 401 20 399 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1"/>
         <ellipse cx="35" cy="390" rx="18" ry="3.5" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="1.15"/>
         <rect x="31" y="386.5" width="8" height="2.6" rx="1.2" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="0.9"/>
         <!-- Pair of Fluffy Terry Spa Slippers -->
         <ellipse cx="58" cy="419" rx="4.5" ry="6.5" transform="rotate(-10 58 419)" fill="#FFFDF8" stroke="${INK}" stroke-width="1.05"/>
         <path d="M54.5 418 Q58 415 61.5 418" fill="none" stroke="#E5D8C4" stroke-width="1.2"/>
         <ellipse cx="67" cy="419.5" rx="4.5" ry="6.5" transform="rotate(8 67 419.5)" fill="#FFFDF8" stroke="${INK}" stroke-width="1.05"/>
         <path d="M63.5 418.5 Q67 415.5 70.5 418.5" fill="none" stroke="#E5D8C4" stroke-width="1.2"/>
       </g>`
    ),
    // 3. Left Wing: Hinoki Onsen Washing Stool & Brass-Bound Cedar Oke Bucket on Pebble Deck (x:-186, y:262, w:116, h:134)
    wrapDepthProp(
      'bath_wing_shower_screen',
      396,
      `${shadowGrounded(-132, 368, 28, 7)}
       <g pointer-events="none">
         <!-- Low Hinoki Washing Stool -->
         ${woodBox(-154, 348, 28, 16, `url(#${p}-hinoki)`, '#A87C44', 2.5)}
         <rect x="-149" y="354" width="18" height="10" fill="#8C6232"/>
         <!-- Brass-Bound Cedar Oke Water Bucket -->
         <polygon points="-118,346 -98,346 -100,365 -116,365" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="1.2"/>
         <line x1="-117" y1="352" x2="-99" y2="352" stroke="url(#${p}-brass)" stroke-width="1.8"/>
         <line x1="-116.5" y1="360" x2="-99.5" y2="360" stroke="url(#${p}-brass)" stroke-width="1.8"/>
         <ellipse cx="-108" cy="346" rx="10" ry="2.8" fill="#B6ECF8" stroke="${INK}" stroke-width="1.05"/>
         <!-- Frameless Wet-Room Glass Partition Foreground Edge -->
         <polygon points="-86,250 -66,250 -66,386 -86,368" fill="url(#${p}-glass)" stroke="#98C4D4" stroke-width="1.15"/>
       </g>`
    ),
    // 4. Right Wing: Reclining Rattan Spa Chaise, Cucumber-Mint Water Carafe & Potted Parlour Palm (x:416..600)
    wrapDepthProp(
      'bath_wing_spa_chaise',
      390,
      `${shadowGrounded(486, 384, 64, 10)}
       <g pointer-events="none">
         <!-- Reclining Hinoki & Woven Rattan Spa Lounger -->
         <path d="M420 366 L444 316 C447 310 455 310 458 318 L472 350 L548 350 L548 366 Z" fill="url(#${p}-hinoki)" stroke="${INK}" stroke-width="${SW_OUT}" stroke-linejoin="round"/>
         <path d="M426 360 L447 318 L470 347 L544 347 L544 356 L466 356 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="1.1"/>
         <ellipse cx="449" cy="324" rx="8" ry="4.5" transform="rotate(-24 449 324)" fill="#D5E8D0" stroke="${INK}" stroke-width="0.95"/>
         <line x1="432" y1="366" x2="430" y2="382" stroke="#9E733E" stroke-width="2.8" stroke-linecap="round"/>
         <line x1="538" y1="366" x2="540" y2="382" stroke="#9E733E" stroke-width="2.8" stroke-linecap="round"/>
         <!-- Hinoki Side Table with Glass Carafe of Cucumber-Mint Spa Water -->
         ${woodBox(492, 360, 26, 22, `url(#${p}-hinoki)`, '#9E733E', 2.5)}
         <path d="M501 359 L503 343 L509 343 L511 359 Z" fill="#D4F4FA" stroke="${INK}" stroke-width="1.05"/>
         <circle cx="506" cy="353" r="2.2" fill="#82CC7E"/>
         <circle cx="505" cy="349" r="1.8" fill="#FFE46B"/>
       </g>
       ${lushPottedTree(578, 386, 1.12, p, 'palm')}`
    ),
  ];
}

export function getRoomRichDepthProps(roomId, ctx = {}) {
  ensureRoomRichStyles();
  const rc = resolveRichCtx(roomId, ctx);
  switch (rc.roomId) {
    case 'living':
      return getLivingDepthProps(rc);
    case 'kitchen':
      return getKitchenDepthProps(rc);
    case 'office':
      return getOfficeDepthProps(rc);
    case 'garden':
      return getGardenDepthProps(rc);
    case 'loft':
      return getLoftDepthProps(rc);
    case 'bath':
      return getBathDepthProps(rc);
    case 'bakery':
    default:
      return getBakeryDepthProps(rc);
  }
}

// ============================================================================
// 6. OPTIONAL TOP-LAYER INTERACTIVE HITBOX HELPER (Wall/Ceiling Click Overlay)
// ============================================================================

export function renderRoomRichInteractiveHits(roomId, ctx = {}) {
  ensureRoomRichStyles();
  const rc = resolveRichCtx(roomId, ctx);
  if (!rc.showInteractive) {
    return `<g id="room-layer-rich-hits" class="room-layer room-layer-rich-hits rich-hits-${rc.roomId}"></g>`;
  }
  let hits = '';
  switch (rc.roomId) {
    case 'living':
      hits = renderLivingWallHits(rc);
      break;
    case 'kitchen':
      hits = renderKitchenWallHits(rc);
      break;
    case 'office':
      hits = renderOfficeWallHits(rc);
      break;
    case 'garden':
      hits = renderGardenWallHits(rc);
      break;
    case 'loft':
      hits = renderLoftWallHits(rc);
      break;
    case 'bath':
      hits = renderBathWallHits(rc);
      break;
    case 'bakery':
    default:
      hits = renderBakeryWallHits(rc);
      break;
  }
  return `<g id="room-layer-rich-hits" class="room-layer room-layer-rich-hits rich-hits-${rc.roomId}">\n${hits}\n</g>`;
}
