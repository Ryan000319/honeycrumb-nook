// Honeycrumb Nook: 60fps Free-Walk Avatar, Emotes, Overhead Chat, Co-Op Duets & Companion Bot
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

import {
  EMOTES,
  COOP_ACTIONS,
  ROOMS_CATALOG,
  HUMAN_GREETINGS,
  ECONOMY_CONFIG,
  getRoomConfig,
} from './catalog.js';

const INK = '#4A352A';
const WALK_SPEED = 115; // px per second in 400x440 room space
const BOT_STROLL_SPEED = 74;
const BOT_HUG_SPEED = 104;
const PROXIMITY_RADIUS = 78;
const COOP_COIN_COOLDOWN_MS = 12000;
const MOVE_SEND_INTERVAL_MS = 55;
const FLOOR_CLICK_MIN_Y = 244;

const DEFAULT_WALK_BOUNDS = {
  minX: 46,
  maxX: 356,
  minY: 256,
  maxY: 404,
};

// Soft elliptical obstacles per room so diagonal walking slides smoothly around corners
const ROOM_OBSTACLES = {
  bakery: [
    // Foreground-left cafe counter corner
    { cx: 68, cy: 272, rx: 46, ry: 22 },
    // Back-right baking hearth lip
    { cx: 342, cy: 260, rx: 34, ry: 16 },
  ],
  garden: [
    // Right-side lily & duckling pond rim
    { cx: 326, cy: 284, rx: 46, ry: 30 },
    // Back-left porch swing legs
    { cx: 92, cy: 258, rx: 36, ry: 14 },
  ],
  loft: [
    // Left plushie bookcase base
    { cx: 62, cy: 264, rx: 28, ry: 15 },
    // Right vinyl & projector crate
    { cx: 338, cy: 264, rx: 28, ry: 15 },
  ],
};

// Cozy default spawn spots per room
const ROOM_SPAWNS = {
  bakery: {
    you: { x: 164, y: 346, facing: 1 },
    her: { x: 244, y: 346, facing: -1 },
  },
  garden: {
    you: { x: 146, y: 356, facing: 1 },
    her: { x: 230, y: 352, facing: -1 },
  },
  loft: {
    you: { x: 162, y: 352, facing: 1 },
    her: { x: 242, y: 350, facing: -1 },
  },
};

// Gentle stroll waypoints per room for the solo Partner Companion Bot
const BOT_WAYPOINTS = {
  bakery: [
    { x: 156, y: 274 },
    { x: 224, y: 276 },
    { x: 298, y: 292 },
    { x: 248, y: 348 },
    { x: 184, y: 368 },
    { x: 118, y: 342 },
    { x: 278, y: 378 },
  ],
  garden: [
    { x: 122, y: 284 },
    { x: 204, y: 276 },
    { x: 256, y: 312 },
    { x: 164, y: 366 },
    { x: 238, y: 376 },
    { x: 96, y: 348 },
    { x: 292, y: 356 },
  ],
  loft: [
    { x: 136, y: 282 },
    { x: 204, y: 278 },
    { x: 278, y: 286 },
    { x: 242, y: 352 },
    { x: 168, y: 364 },
    { x: 112, y: 334 },
    { x: 292, y: 364 },
  ],
};

const EMOTE_META = {
  heart_bloom: { expression: 'happy',     pose: 'hop',   duration: 2400, sound: 'heart' },
  wave:        { expression: 'happy',     pose: 'wave',  duration: 2400, sound: 'wave' },
  sparkle_yay: { expression: 'celebrate', pose: 'hop',   duration: 2500, sound: 'yay' },
  shy_blush:   { expression: 'blush',     pose: 'blush', duration: 2600, sound: 'blush' },
  cozy_giggle: { expression: 'happy',     pose: 'hop',   duration: 2300, sound: 'giggle' },
  sleepy_moon: { expression: 'sleepy',    pose: 'sway',  duration: 2800, sound: 'sleepy' },
  curious:     { expression: 'curious',   pose: 'tilt',  duration: 2300, sound: 'curious' },
  blow_kiss:   { expression: 'blush',     pose: 'kiss',  duration: 2500, sound: 'kiss' },
};

const DUET_CONFIG = {
  hug:         { spacing: 26, duration: 2400, expression: 'blush',     burst: 'hearts' },
  boop:        { spacing: 32, duration: 2100, expression: 'happy',     burst: 'sparkles' },
  high_five:   { spacing: 36, duration: 2000, expression: 'celebrate', burst: 'sparkles' },
  happy_dance: { spacing: 46, duration: 2600, expression: 'celebrate', burst: 'music' },
  share_tea:   { spacing: 42, duration: 2500, expression: 'happy',     burst: 'tea' },
};

const BOT_CONTEXT_REPLIES = {
  greeting: [
    ...HUMAN_GREETINGS,
    'Hey you! Good timing, the kettle just warmed up.',
    'Hi! Come walk over, I found the sunniest plank.',
  ],
  affection: [
    'Wait, now I am smiling at the floorboards.',
    'Right back at you. Come steal a hug anytime!',
    'Okay, that made my whole afternoon brighter.',
    'You always know how to make this place feel warm.',
  ],
  hugPrompt: [
    'On my way! Arms open already.',
    'Walking right over for that hug!',
    'Say less, coming straight to you!',
  ],
  food: [
    'I vote warm matcha and a slightly crispy croissant.',
    'Fresh pancakes sound dangerously good right now.',
    'Save me a corner bite if we bake shortcake!',
    'Tea is steeping. Two mugs, zero crumbs dropped so far.',
  ],
  game: [
    'Let us play a quick round! I am chasing King Durian today.',
    'Ooh yes, mini-game break! Winner picks the next song.',
    'I am warming up my tile-matching thumbs right now.',
  ],
  pet: [
    'I swear our little buddy runs this whole bakery.',
    'Give them extra chin scratches from me too!',
    'Look at those paws. Zero rent paid, maximum charm.',
  ],
  sleepy: [
    'Same here. Blanket fort and slow music kind of vibe.',
    'Pull up a pillow, we can stargaze in quiet socks.',
    'Warm tea and a shoulder nap sounds like a solid plan.',
  ],
  general: [
    'Haha honestly, I love hanging out in here with you.',
    'Noted! Also, our nook looks extra cozy right now.',
    'Tell me more while we stroll around the room.',
    'Wait, that is actually such a good idea.',
    'Fair point! Want to grab tea or decorate a spot next?',
    'You make even a quiet Tuesday feel like a holiday.',
  ],
};

const BOT_EMOTE_MIRROR = {
  heart_bloom: 'shy_blush',
  wave: 'wave',
  sparkle_yay: 'sparkle_yay',
  shy_blush: 'heart_bloom',
  cozy_giggle: 'cozy_giggle',
  sleepy_moon: 'sleepy_moon',
  curious: 'cozy_giggle',
  blow_kiss: 'blow_kiss',
};

const NON_WALK_FLOOR_ACTIONS = new Set([
  'open-note',
  'tap-treat',
  'select-spot',
  'tap-pet',
  'pet-animal',
  'tap-gift',
  'open-gift',
  'coop-action',
  'emote',
]);

const MOVE_KEY_MAP = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

/* ==========================================================================
   Walk Mesh Clamping (400x440 Room Floor + Soft Elliptical Obstacle Sliding)
   ========================================================================== */

function getClampedRoomBounds(roomId) {
  const room = getRoomConfig(roomId);
  const b = room?.walkBounds || DEFAULT_WALK_BOUNDS;
  return {
    minX: Math.max(DEFAULT_WALK_BOUNDS.minX, Number.isFinite(b.minX) ? b.minX : DEFAULT_WALK_BOUNDS.minX),
    maxX: Math.min(DEFAULT_WALK_BOUNDS.maxX, Number.isFinite(b.maxX) ? b.maxX : DEFAULT_WALK_BOUNDS.maxX),
    minY: Math.max(DEFAULT_WALK_BOUNDS.minY, Number.isFinite(b.minY) ? b.minY : DEFAULT_WALK_BOUNDS.minY),
    maxY: Math.min(DEFAULT_WALK_BOUNDS.maxY, Number.isFinite(b.maxY) ? b.maxY : DEFAULT_WALK_BOUNDS.maxY),
  };
}

export function clampToWalkMesh(roomId, x, y) {
  const validRoomId = ROOMS_CATALOG.some((r) => r.id === roomId) ? roomId : 'bakery';
  const bounds = getClampedRoomBounds(validRoomId);
  const obstacles = ROOM_OBSTACLES[validRoomId] || ROOM_OBSTACLES.bakery;

  let px = Number.isFinite(Number(x)) ? Number(x) : 200;
  let py = Number.isFinite(Number(y)) ? Number(y) : 340;

  // Initial floor clamp
  px = Math.max(bounds.minX, Math.min(bounds.maxX, px));
  py = Math.max(bounds.minY, Math.min(bounds.maxY, py));

  // Two soft radial ellipse-projection passes prevent diagonal corner snagging
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < obstacles.length; i += 1) {
      const obs = obstacles[i];
      const dx = px - obs.cx;
      const dy = py - obs.cy;
      const nx = dx / obs.rx;
      const ny = dy / obs.ry;
      const distSq = nx * nx + ny * ny;

      if (distSq < 1) {
        const dist = Math.sqrt(distSq);
        if (dist < 0.0005) {
          // Point sits near obstacle center: slide gently toward open room center
          const toCx = 200 - obs.cx;
          const toCy = 342 - obs.cy;
          const len = Math.hypot(toCx, toCy) || 1;
          px = obs.cx + (toCx / len) * obs.rx;
          py = obs.cy + (toCy / len) * obs.ry;
        } else {
          const inv = 1 / dist;
          px = obs.cx + nx * inv * obs.rx;
          py = obs.cy + ny * inv * obs.ry;
        }
      }
    }

    px = Math.max(bounds.minX, Math.min(bounds.maxX, px));
    py = Math.max(bounds.minY, Math.min(bounds.maxY, py));
  }

  return { x: px, y: py };
}

/* ==========================================================================
   Hand-Inked Inline SVG Helpers (Zero Raw Unicode Emojis)
   ========================================================================== */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildHeartSvg(size = 20, fill = '#F07D8F') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 20 C8.8 17.4 3.8 13.7 3.8 8.9 C3.8 6 6.1 4.1 8.7 4.1 C10.3 4.1 11.4 5 12 6.2 C12.6 5 13.7 4.1 15.3 4.1 C17.9 4.1 20.2 6 20.2 8.9 C20.2 13.7 15.2 17.4 12 20 Z" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.8 8.5 C6.8 6.9 7.9 6.1 9.2 6.1" stroke="#FFFDF7" stroke-width="1.7" stroke-linecap="round" opacity="0.72"/>
  </svg>`;
}

function buildSparkleSvg(size = 16, fill = '#FFE27A') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3.2 C12.9 8.2 15.8 11.1 20.8 12 C15.8 12.9 12.9 15.8 12 20.8 C11.1 15.8 8.2 12.9 3.2 12 C8.2 11.1 11.1 8.2 12 3.2 Z" fill="${fill}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`;
}

function buildNoteSvg(size = 16, fill = '#F28B99') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 17.5 V6.2 L18.5 4.2 V15.2" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="6.8" cy="17.8" rx="3.1" ry="2.2" transform="rotate(-18 6.8 17.8)" fill="${fill}" stroke="${INK}" stroke-width="1.7"/>
    <ellipse cx="16.3" cy="15.5" rx="3.1" ry="2.2" transform="rotate(-18 16.3 15.5)" fill="${fill}" stroke="${INK}" stroke-width="1.7"/>
  </svg>`;
}

function buildSteamSvg(size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M8.5 18 C6.5 14.8 10.5 12.2 8.5 8.5" stroke="#FFFDF7" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M8.5 18 C6.5 14.8 10.5 12.2 8.5 8.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
    <path d="M15.5 17 C13.5 13.8 17.5 11.2 15.5 7.5" stroke="#FFFDF7" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M15.5 17 C13.5 13.8 17.5 11.2 15.5 7.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
  </svg>`;
}

function buildFloorRippleSvg() {
  return `<svg width="58" height="32" viewBox="0 0 58 32" fill="none" aria-hidden="true">
    <ellipse class="coop-ripple-ring-outer" cx="29" cy="21" rx="22" ry="8.5" fill="#FFFDF8" fill-opacity="0.46" stroke="${INK}" stroke-width="1.7" stroke-dasharray="5 3"/>
    <ellipse class="coop-ripple-ring-inner" cx="29" cy="21" rx="13" ry="5" fill="#FCE7EA" fill-opacity="0.65" stroke="#E87A88" stroke-width="1.6"/>
    <path class="coop-ripple-heart" d="M29 18.2 C26.6 16.2 23.2 13.7 23.2 10.7 C23.2 8.8 24.7 7.5 26.5 7.5 C27.6 7.5 28.5 8.1 29 9 C29.5 8.1 30.4 7.5 31.5 7.5 C33.3 7.5 34.8 8.8 34.8 10.7 C34.8 13.7 31.4 16.2 29 18.2 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`;
}

function safeRenderIcon(renderIconFn, name, size = 16) {
  if (typeof renderIconFn === 'function') {
    try {
      const markup = renderIconFn(name, size);
      if (typeof markup === 'string' && markup.includes('<svg')) {
        return markup;
      }
    } catch {
      // Fallback below
    }
  }
  if (name === 'heart' || name === 'hug' || name === 'boop') {
    return buildHeartSvg(size);
  }
  if (name === 'musicNote' || name === 'dance') {
    return buildNoteSvg(size);
  }
  return buildSparkleSvg(size);
}

/* ==========================================================================
   Injected Stylesheet (Low-Specificity Cozy Defaults for Overlay & Avatars)
   ========================================================================== */

function ensureCoopStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('hc-coop-style')) return;

  const style = document.createElement('style');
  style.id = 'hc-coop-style';
  style.textContent = `
    @keyframes hc-coop-walk-bob {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(-3.4px) rotate(-2.2deg); }
      50% { transform: translateY(0px) rotate(0deg); }
      75% { transform: translateY(-3.4px) rotate(2.2deg); }
    }
    @keyframes hc-coop-duet-hug {
      0%, 100% { transform: translateY(0px) scale(1); }
      35% { transform: translateY(-2.5px) scale(1.04, 0.97); }
      65% { transform: translateY(-1.5px) scale(1.03, 0.98); }
    }
    @keyframes hc-coop-duet-dance {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(-6px) rotate(-5.5deg); }
      50% { transform: translateY(-1px) rotate(0deg); }
      75% { transform: translateY(-6px) rotate(5.5deg); }
    }
    @keyframes hc-coop-duet-hop {
      0% { transform: translateY(0px) scale(1); }
      35% { transform: translateY(-9px) scale(1.04, 0.96); }
      70% { transform: translateY(0px) scale(0.97, 1.03); }
      100% { transform: translateY(0px) scale(1); }
    }
    @keyframes hc-coop-ripple-pop {
      0% { transform: translate(-50%, -66%) scale(0.42); opacity: 0.98; }
      45% { transform: translate(-50%, -66%) scale(1.04); opacity: 0.9; }
      100% { transform: translate(-50%, -66%) scale(1.36); opacity: 0; }
    }
    @keyframes hc-coop-bubble-in {
      0% { opacity: 0; scale: 0.78; }
      100% { opacity: 1; scale: 1; }
    }
    @keyframes hc-coop-dot-bounce {
      0%, 80%, 100% { transform: translateY(0px); opacity: 0.45; }
      40% { transform: translateY(-3.5px); opacity: 1; }
    }
    @keyframes hc-coop-emote-rise {
      0% { opacity: 0; scale: 0.48; margin-top: 8px; }
      18% { opacity: 1; scale: 1.08; margin-top: -2px; }
      32% { opacity: 1; scale: 1; margin-top: -4px; }
      82% { opacity: 1; scale: 1; margin-top: -8px; }
      100% { opacity: 0; scale: 0.88; margin-top: -16px; }
    }
    @keyframes hc-coop-burst-out {
      0% { opacity: 1; transform: translate(-50%, -50%) translate(0px, 0px) scale(0.55); }
      30% { opacity: 1; transform: translate(-50%, -50%) translate(var(--bx), var(--by)) scale(1.08); }
      100% { opacity: 0; transform: translate(-50%, -50%) translate(calc(var(--bx) * 1.35), calc(var(--by) * 1.35 - 12px)) scale(0.75); }
    }
    @keyframes hc-coop-coin-rise {
      0% { opacity: 0; transform: translate(-50%, -50%) translateY(6px) scale(0.75); }
      22% { opacity: 1; transform: translate(-50%, -50%) translateY(-8px) scale(1.06); }
      100% { opacity: 0; transform: translate(-50%, -50%) translateY(-32px) scale(0.96); }
    }

    [data-avatar-actor].is-other-room {
      opacity: 0;
      pointer-events: none;
    }
    [data-avatar-actor].is-walking > g:not(:has(.chibi-walk-rig)) {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hc-coop-walk-bob 0.34s ease-in-out infinite;
    }
    [data-avatar-actor].is-pose-hug > g {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hc-coop-duet-hug 0.85s ease-in-out infinite;
    }
    [data-avatar-actor].is-pose-dance > g {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hc-coop-duet-dance 0.54s ease-in-out infinite;
    }
    [data-avatar-actor].is-pose-hop > g,
    [data-avatar-actor].is-pose-boop > g,
    [data-avatar-actor].is-pose-highfive > g,
    [data-avatar-actor].is-pose-blush_pop > g {
      transform-box: fill-box;
      transform-origin: center bottom;
      animation: hc-coop-duet-hop 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
    }

    :where(#coop-overlay-layer) {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: visible;
      z-index: 18;
    }

    :where(.coop-floor-ripple) {
      position: absolute;
      left: 0;
      top: 0;
      pointer-events: none;
      animation: hc-coop-ripple-pop 0.62s cubic-bezier(0.22, 0.88, 0.36, 1) forwards;
      will-change: transform, opacity;
    }

    :where(.coop-speech-bubble) {
      position: absolute;
      left: 0;
      top: 0;
      max-width: 196px;
      padding: 5px 10px 6px;
      border-radius: 14px;
      border: 2px solid var(--ink, #4A352A);
      background: var(--cream-hi, #FFFDF8);
      color: var(--ink, #4A352A);
      font-family: var(--font-body, 'Nunito', system-ui, sans-serif);
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.25;
      text-align: center;
      word-wrap: break-word;
      box-shadow: 0 3px 0 rgba(74, 53, 42, 0.2);
      pointer-events: none;
      transform-origin: center bottom;
      animation: hc-coop-bubble-in 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) both;
      z-index: 22;
    }
    :where(.coop-speech-bubble)::after {
      content: '';
      position: absolute;
      left: calc(50% + var(--tail-shift, 0px));
      bottom: -6px;
      width: 9px;
      height: 9px;
      background: var(--cream-hi, #FFFDF8);
      border-right: 2px solid var(--ink, #4A352A);
      border-bottom: 2px solid var(--ink, #4A352A);
      transform: translateX(-50%) rotate(45deg);
    }

    :where(.coop-typing-bubble) {
      position: absolute;
      left: 0;
      top: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px;
      border-radius: 999px;
      border: 2px solid var(--ink, #4A352A);
      background: var(--cream-hi, #FFFDF8);
      box-shadow: 0 3px 0 rgba(74, 53, 42, 0.18);
      pointer-events: none;
      z-index: 21;
    }
    :where(.coop-typing-dot) {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--ink, #4A352A);
      display: block;
      animation: hc-coop-dot-bounce 1.05s ease-in-out infinite;
    }
    :where(.coop-typing-dot:nth-child(2)) { animation-delay: 0.15s; }
    :where(.coop-typing-dot:nth-child(3)) { animation-delay: 0.3s; }

    :where(.coop-emote-sticker) {
      position: absolute;
      left: 0;
      top: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px 4px 6px;
      border-radius: 999px;
      border: 2px solid var(--ink, #4A352A);
      background: var(--cream-hi, #FFFDF8);
      color: var(--ink, #4A352A);
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
      box-shadow: 0 3px 0 rgba(74, 53, 42, 0.22);
      pointer-events: none;
      animation: hc-coop-emote-rise 2.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      z-index: 24;
    }

    :where(.coop-action-pill) {
      position: absolute;
      left: 50%;
      bottom: 8px;
      top: auto;
      transform: translate3d(-50%, 0, 0);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 4px;
      width: max-content;
      max-width: min(376px, calc(100% - 14px));
      padding: 4px 7px;
      border-radius: 16px;
      border: 2.2px solid var(--ink, #4A352A);
      background: rgba(255, 249, 240, 0.96);
      box-shadow: 0 3px 0 rgba(74, 53, 42, 0.22), 0 6px 14px rgba(74, 53, 42, 0.14);
      pointer-events: auto;
      z-index: 26;
      transition: opacity 0.18s ease;
    }
    :where(.coop-action-btn) {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      border-radius: 999px;
      border: 1.8px solid var(--ink, #4A352A);
      background: var(--cream-hi, #FFFDF8);
      color: var(--ink, #4A352A);
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1.1;
      white-space: nowrap;
      cursor: pointer;
      box-shadow: 0 2px 0 rgba(74, 53, 42, 0.18);
      transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.14s ease;
    }
    :where(.coop-action-btn:hover) {
      background: var(--rose-soft, #FDE7EC);
      transform: translateY(-1px);
    }
    :where(.coop-action-btn:active) {
      transform: translateY(1px) scale(0.96);
    }
    :where(.coop-pill-bonus) {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 2px 6px;
      border-radius: 999px;
      border: 1.5px solid var(--ink, #4A352A);
      background: var(--butter-soft, #FEF5DA);
      color: var(--ink, #4A352A);
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 10px;
      font-weight: 700;
      line-height: 1;
    }

    :where(.coop-kiss-projectile) {
      position: absolute;
      left: 0;
      top: 0;
      pointer-events: none;
      z-index: 28;
      will-change: transform;
      filter: drop-shadow(0 2px 2px rgba(74, 53, 42, 0.2));
    }

    :where(.coop-burst-particle) {
      position: absolute;
      left: 0;
      top: 0;
      pointer-events: none;
      z-index: 27;
      animation: hc-coop-burst-out 0.85s cubic-bezier(0.22, 0.9, 0.36, 1) forwards;
    }

    :where(.coop-coin-pop) {
      position: absolute;
      left: 0;
      top: 0;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px 8px;
      border-radius: 999px;
      border: 2px solid var(--ink, #4A352A);
      background: var(--butter-hi, #FBE09B);
      color: var(--ink, #4A352A);
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 11px;
      font-weight: 700;
      box-shadow: 0 2px 0 rgba(74, 53, 42, 0.22);
      pointer-events: none;
      z-index: 29;
      animation: hc-coop-coin-rise 1.15s cubic-bezier(0.22, 0.9, 0.36, 1) forwards;
    }

    @media (prefers-reduced-motion: reduce) {
      [data-avatar-actor].is-walking > g,
      [data-avatar-actor].is-pose-hug > g,
      [data-avatar-actor].is-pose-dance > g,
      [data-avatar-actor].is-pose-hop > g,
      [data-avatar-actor].is-pose-boop > g,
      [data-avatar-actor].is-pose-highfive > g,
      [data-avatar-actor].is-pose-blush_pop > g,
      .coop-typing-dot {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

/* ==========================================================================
   Coordinate Transforms (SVG 400x440 <-> Client / Overlay CSS Pixels)
   ========================================================================== */

function clientToRoomCoords(svg, clientX, clientY) {
  if (!svg) return null;
  try {
    const ctm = typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null;
    if (ctm && typeof svg.createSVGPoint === 'function') {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const local = pt.matrixTransform(ctm.inverse());
      if (Number.isFinite(local.x) && Number.isFinite(local.y)) {
        return { x: local.x, y: local.y };
      }
    }
  } catch {
    // Fallback below
  }
  const rect = svg.getBoundingClientRect?.();
  if (!rect || rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: ((clientX - rect.left) / rect.width) * 400,
    y: ((clientY - rect.top) / rect.height) * 440,
  };
}

function roomToOverlayPx(svg, overlayEl, rx, ry) {
  if (!overlayEl) return null;
  const overlayRect = overlayEl.getBoundingClientRect?.();
  if (!overlayRect || overlayRect.width <= 0 || overlayRect.height <= 0) return null;

  const width = overlayEl.offsetWidth || overlayRect.width;
  const height = overlayEl.offsetHeight || overlayRect.height;

  if (svg) {
    try {
      const ctm = typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null;
      if (ctm && typeof svg.createSVGPoint === 'function') {
        const pt = svg.createSVGPoint();
        pt.x = rx;
        pt.y = ry;
        const screenPt = pt.matrixTransform(ctm);
        const scaleX = width > 0 ? overlayRect.width / width : 1;
        const scaleY = height > 0 ? overlayRect.height / height : 1;
        return {
          x: (screenPt.x - overlayRect.left) / (scaleX || 1),
          y: (screenPt.y - overlayRect.top) / (scaleY || 1),
          width,
          height,
        };
      }
    } catch {
      // Fallback below
    }
  }

  return {
    x: (rx / 400) * width,
    y: (ry / 440) * height,
    width,
    height,
  };
}

function normalizeFacing(val, fallback = 1) {
  if (val === -1 || val === 'left' || val === false) return -1;
  if (val === 1 || val === 'right' || val === true) return 1;
  if (typeof val === 'number' && Number.isFinite(val) && val !== 0) {
    return val < 0 ? -1 : 1;
  }
  return fallback;
}

function pickRandom(list, lastIndex = -1) {
  if (!Array.isArray(list) || list.length === 0) return { item: '', index: -1 };
  if (list.length === 1) return { item: list[0], index: 0 };
  let idx = Math.floor(Math.random() * list.length);
  if (idx === lastIndex) {
    idx = (idx + 1) % list.length;
  }
  return { item: list[idx], index: idx };
}

function chooseBotReply(userText, lastReplyIdxRef) {
  const clean = String(userText || '').toLowerCase();
  let pool = BOT_CONTEXT_REPLIES.general;
  let wantsApproach = false;

  if (/\b(hug|cuddle|snuggle|come here|boop|kiss|hold)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.hugPrompt;
    wantsApproach = true;
  } else if (/\b(hi|hey|hello|morning|evening|hiya|yo|sup|miss you|missed)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.greeting;
  } else if (/\b(love|cute|sweet|adore|best|pretty|handsome|heart|cozy)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.affection;
  } else if (/\b(tea|matcha|coffee|boba|cake|pancake|croissant|bake|hungry|snack|eat|food)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.food;
  } else if (/\b(game|play|durian|tile|pantry|claw|plush|plushie|coin|win)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.game;
  } else if (/\b(cat|miso|duck|pudding|corgi|brioche|bunny|mochi|capy|yuzu|pet)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.pet;
  } else if (/\b(sleep|sleepy|tired|nap|bed|night|stars|rain)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.sleepy;
  }

  const picked = pickRandom(pool, lastReplyIdxRef.value);
  lastReplyIdxRef.value = picked.index;
  return { text: picked.item, wantsApproach };
}

/* ==========================================================================
   Main Controller Factory: createCoopController(config)
   ========================================================================== */

export function createCoopController(config = {}) {
  const {
    getState = () => ({}),
    net = null,
    sound = null,
    renderIcon = null,
    onPoseUpdate = null,
    onAwardCoins = null,
    onChatReceived = null,
    onToast = null,
    onRequestRoomRender = null,
  } = config || {};

  ensureCoopStyles();

  function safeGetState() {
    try {
      return getState() || {};
    } catch {
      return {};
    }
  }

  function getActiveRoomId() {
    const st = safeGetState();
    const id = st.activeRoomId || 'bakery';
    return ROOMS_CATALOG.some((r) => r.id === id) ? id : 'bakery';
  }

  function getMyWho() {
    return safeGetState().activePov === 'her' ? 'her' : 'you';
  }

  function getPartnerWho() {
    return getMyWho() === 'you' ? 'her' : 'you';
  }

  function getDisplayName(who) {
    const st = safeGetState();
    return who === 'her' ? (st.partnerName || 'Maya') : 'You';
  }

  const initialRoom = getActiveRoomId();
  const initSpawn = ROOM_SPAWNS[initialRoom] || ROOM_SPAWNS.bakery;

  const actors = {
    you: {
      x: initSpawn.you.x,
      y: initSpawn.you.y,
      facing: initSpawn.you.facing,
      moving: false,
      pose: 'idle',
      expression: 'idle',
      bubbleText: '',
      emoteId: null,
      typing: false,
      roomId: initialRoom,
    },
    her: {
      x: initSpawn.her.x,
      y: initSpawn.her.y,
      facing: initSpawn.her.facing,
      moving: false,
      pose: 'idle',
      expression: 'idle',
      bubbleText: '',
      emoteId: null,
      typing: false,
      roomId: initialRoom,
    },
  };

  // Internal timing and interaction state
  let running = false;
  let destroyed = false;
  let rafId = null;
  let lastFrameMs = 0;
  let currentRoomId = initialRoom;
  let lastMyWho = getMyWho();

  // Local input state
  const pressedKeys = new Set();
  let walkTarget = null; // { x, y }
  let draggingWalk = false;
  let activePointerId = null;
  let lastDragRippleMs = 0;
  let lastDragRipplePos = null;
  let lastFootstepMs = 0;

  // Remote partner state & peer detection
  let livePeerFlag = false;
  let remoteTarget = null; // { x, y, facing, moving, roomId, receivedAt }
  let lastMoveSentMs = 0;
  let lastSentMoving = false;
  let lastSentX = actors.you.x;
  let lastSentY = actors.you.y;
  let localTypingActive = false;
  let localTypingTimer = null;

  // Timed actor metadata (bubbles, poses, emotes, typing expiry)
  const actorTimers = {
    you: { bubbleUntil: 0, emoteUntil: 0, poseUntil: 0, typingUntil: 0 },
    her: { bubbleUntil: 0, emoteUntil: 0, poseUntil: 0, typingUntil: 0 },
  };

  // Co-op duets & alignment
  let lastCoopCoinAwardAt = 0;
  let pendingDuet = null; // { actionId, targetX, targetY, startedAt }
  let duetAlign = null;   // { you: {x,y,facing}, her: {x,y,facing}, until }

  // Active Bezier blow-kiss projectiles
  const activeProjectiles = [];
  let projectileSeq = 0;

  // Companion bot state
  const bot = {
    nextStrollAt: performance.now() + 4200,
    nextIdleWaveAt: performance.now() + 26000,
    walkTarget: null, // { x, y, speed }
    lastReplyIdx: { value: -1 },
    lastEmoteReplyAt: 0,
    replyTimer: null,
    typingTimer: null,
    emoteTimer: null,
    greeted: false,
  };

  // Cached DOM references (updated cleanly without innerHTML thrashing)
  let stageEl = null;
  let stageObserver = null;
  let overlayEl = null;
  let cachedSvg = null;
  const actorDom = {
    you: { el: null, flipEl: null, baseScaleSuffix: '', lastTransform: '', lastFacing: null, lastMoving: null, lastPose: '', lastExpr: '', lastOtherRoom: null },
    her: { el: null, flipEl: null, baseScaleSuffix: '', lastTransform: '', lastFacing: null, lastMoving: null, lastPose: '', lastExpr: '', lastOtherRoom: null },
  };
  const overlayDom = {
    bubbles: { you: null, her: null },
    bubbleTextCache: { you: '', her: '' },
    typing: { you: null, her: null },
    pill: null,
    pillBonusEl: null,
    pillVisible: false,
    pillBonusReady: null,
  };

  const netUnsubs = [];
  const managedTimeouts = new Set();

  function scheduleTimeout(fn, delayMs) {
    const id = setTimeout(() => {
      managedTimeouts.delete(id);
      if (!destroyed) fn();
    }, delayMs);
    managedTimeouts.add(id);
    return id;
  }

  function clearManagedTimeout(id) {
    if (id != null) {
      clearTimeout(id);
      managedTimeouts.delete(id);
    }
  }

  /* ------------------------------------------------------------------------
     State / Net / Input Guards
     ------------------------------------------------------------------------ */

  function isLiveHumanPeerConnected() {
    if (livePeerFlag) return true;
    const st = safeGetState();
    if (st.ui?.netStatus?.partnerOnline) return true;
    if (Number(st.ui?.netStatus?.peerCount) > 1) return true;
    if (!net) return false;
    try {
      if (net.partnerOnline === true) return true;
      if (typeof net.isPeerConnected === 'function' && net.isPeerConnected()) return true;
      if (typeof net.hasPeer === 'function' && net.hasPeer()) return true;
      if (net.peerConnected === true) return true;
      if (typeof net.getStatus === 'function') {
        const status = net.getStatus();
        if (status?.partnerOnline || status?.peerConnected || Number(status?.peerCount) > 1 || Number(status?.peers) > 0) {
          return true;
        }
      }
      if (typeof net.isConnected === 'function' && net.isConnected() && Number(net.peerCount || 0) > 1) {
        return true;
      }
    } catch {
      // Ignore net probe errors
    }
    return false;
  }

  function isBotActive() {
    if (isLiveHumanPeerConnected()) return false;
    const st = safeGetState();
    const pref = st.partnerBotEnabled !== undefined ? st.partnerBotEnabled : st.botEnabled;
    return Boolean(pref);
  }

  function isModalOrGameOpen() {
    const st = safeGetState();
    if (st.ui?.activeGameId) return true;
    if (st.ui?.activeDrawer === 'play' && st.ui?.playPhase === 'playing') return true;
    if (st.ui?.polaroidModal) return true;
    if (st.ui?.roomUnlockModal) return true;

    if (typeof document === 'undefined') return false;
    const playOverlay = document.getElementById('play-overlay');
    if (playOverlay && !playOverlay.hidden) return true;
    const celebOverlay = document.getElementById('celebration-overlay');
    if (celebOverlay && !celebOverlay.hidden) return true;
    const unlockPop = document.getElementById('room-unlock-popover');
    if (unlockPop && !unlockPop.hidden) return true;
    if (document.querySelector('[role="dialog"]:not([hidden]), dialog[open]')) return true;
    return false;
  }

  function isTextInputFocused() {
    if (typeof document === 'undefined') return false;
    const active = document.activeElement;
    if (!active) return false;
    const tag = active.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (active.isContentEditable) return true;
    return false;
  }

  function isKeyboardBlocked() {
    return isTextInputFocused() || isModalOrGameOpen();
  }

  function clearPressedKeys() {
    pressedKeys.clear();
  }

  function syncStateActorsMirror() {
    const st = safeGetState();
    if (st && st.actors && typeof st.actors === 'object') {
      for (const who of ['you', 'her']) {
        if (st.actors[who] && typeof st.actors[who] === 'object') {
          Object.assign(st.actors[who], actors[who]);
        } else {
          st.actors[who] = { ...actors[who] };
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     DOM Binding & Overlay Construction (#coop-overlay-layer)
     ------------------------------------------------------------------------ */

  function resolveStageEl() {
    if (typeof document === 'undefined') return null;
    if (stageEl && stageEl.isConnected) return stageEl;
    stageEl = document.getElementById('diorama-stage');
    return stageEl;
  }

  function resolveRoomSvg() {
    if (cachedSvg && cachedSvg.isConnected) return cachedSvg;
    const stage = resolveStageEl();
    cachedSvg = stage ? stage.querySelector('svg') : null;
    return cachedSvg;
  }

  function ensureOverlayLayer() {
    if (typeof document === 'undefined') return null;
    if (overlayEl && overlayEl.isConnected) return overlayEl;

    let existing = document.getElementById('coop-overlay-layer');
    if (!existing) {
      const stage = resolveStageEl();
      const host =
        document.getElementById('diorama-camera') ||
        stage?.parentElement ||
        stage;
      if (!host) return null;
      existing = document.createElement('div');
      existing.id = 'coop-overlay-layer';
      existing.className = 'coop-overlay-layer';
      host.appendChild(existing);
    }

    overlayEl = existing;
    ensurePersistentOverlayNodes();
    return overlayEl;
  }

  function ensurePersistentOverlayNodes() {
    if (!overlayEl) return;

    for (const who of ['you', 'her']) {
      if (!overlayDom.bubbles[who] || !overlayDom.bubbles[who].isConnected) {
        const bubble = document.createElement('div');
        bubble.className = `coop-speech-bubble coop-speech-bubble--${who}`;
        bubble.dataset.bubbleWho = who;
        bubble.hidden = true;
        overlayEl.appendChild(bubble);
        overlayDom.bubbles[who] = bubble;
        overlayDom.bubbleTextCache[who] = '';
      }

      if (!overlayDom.typing[who] || !overlayDom.typing[who].isConnected) {
        const typing = document.createElement('div');
        typing.className = `coop-typing-bubble coop-typing-bubble--${who}`;
        typing.dataset.typingWho = who;
        typing.setAttribute('aria-label', `${getDisplayName(who)} is typing`);
        typing.innerHTML = '<span class="coop-typing-dot"></span><span class="coop-typing-dot"></span><span class="coop-typing-dot"></span>';
        typing.hidden = true;
        overlayEl.appendChild(typing);
        overlayDom.typing[who] = typing;
      }
    }

    if (!overlayDom.pill || !overlayDom.pill.isConnected) {
      const pill = document.createElement('div');
      pill.className = 'coop-action-pill';
      pill.dataset.coopPill = 'true';
      pill.setAttribute('role', 'toolbar');
      pill.setAttribute('aria-label', 'Couple Duet Actions');
      pill.hidden = true;

      const btnsHtml = COOP_ACTIONS.map((action) => `
        <button
          type="button"
          class="coop-action-btn"
          data-action="coop-action"
          data-coop-action="${escapeHtml(action.id)}"
          aria-label="${escapeHtml(action.label)}"
          title="${escapeHtml(action.label)}"
        >
          <span class="icon-wrap">${safeRenderIcon(renderIcon, action.icon, 15)}</span>
          <span>${escapeHtml(action.label)}</span>
        </button>
      `).join('');

      pill.innerHTML = `${btnsHtml}<span class="coop-pill-bonus" data-coop-bonus="true">+${ECONOMY_CONFIG.coopActionBonusCoins || 5}</span>`;

      pill.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      pill.addEventListener('click', (e) => {
        const btn = e.target?.closest?.('[data-coop-action]');
        if (!btn) return;
        e.stopPropagation();
        const actionId = btn.getAttribute('data-coop-action');
        if (actionId) {
          triggerCoopAction(actionId);
        }
      });

      overlayEl.appendChild(pill);
      overlayDom.pill = pill;
      overlayDom.pillBonusEl = pill.querySelector('[data-coop-bonus="true"]');
      overlayDom.pillVisible = false;
      overlayDom.pillBonusReady = null;
    }
  }

  function extractBaseScaleSuffix(el) {
    const raw = el.getAttribute('transform') || '';
    const match = raw.match(/scale\([^)]+\)/);
    return match ? ` ${match[0]}` : '';
  }

  function resolveActorSvgNode(who) {
    const cache = actorDom[who];
    if (cache.el && cache.el.isConnected) return cache;

    const svg = resolveRoomSvg();
    if (!svg) return cache;

    const el = svg.querySelector(`[data-avatar-actor="${who}"]`);
    if (el) {
      cache.el = el;
      cache.flipEl = el.querySelector('[data-avatar-flip], .avatar-flip, .avatar-flip-wrap');
      cache.baseScaleSuffix = el.dataset.coopScaleSuffix ?? extractBaseScaleSuffix(el);
      el.dataset.coopScaleSuffix = cache.baseScaleSuffix;
      cache.lastTransform = '';
      cache.lastFacing = null;
      cache.lastMoving = null;
      cache.lastPose = '';
      cache.lastExpr = '';
      cache.lastOtherRoom = null;
    } else {
      cache.el = null;
      cache.flipEl = null;
    }
    return cache;
  }

  function syncSvgActors(force = false) {
    const svg = resolveRoomSvg();
    if (!svg) return;

    const activeRoom = getActiveRoomId();
    const peerLive = isLiveHumanPeerConnected();
    const partnerWho = getPartnerWho();

    for (const who of ['you', 'her']) {
      const cache = resolveActorSvgNode(who);
      const el = cache.el;
      if (!el) continue;

      const actor = actors[who];
      const otherRoom = Boolean(peerLive && who === partnerWho && actor.roomId && actor.roomId !== activeRoom);

      const tx = `translate(${actor.x.toFixed(1)}, ${actor.y.toFixed(1)})${cache.baseScaleSuffix}`;
      if (force || cache.lastTransform !== tx) {
        el.setAttribute('transform', tx);
        cache.lastTransform = tx;
      }

      const dir = normalizeFacing(actor.facing, who === 'you' ? 1 : -1);
      if (force || cache.lastFacing !== dir) {
        const label = dir < 0 ? 'left' : 'right';
        el.dataset.facing = label;
        el.classList.toggle('is-facing-left', dir < 0);
        el.classList.toggle('is-facing-right', dir >= 0);
        if (cache.flipEl && cache.flipEl.isConnected) {
          cache.flipEl.setAttribute('transform', `scale(${dir}, 1)`);
        }
        cache.lastFacing = dir;
      }

      const moving = Boolean(actor.moving);
      if (force || cache.lastMoving !== moving) {
        el.classList.toggle('is-walking', moving);
        cache.lastMoving = moving;
      }

      const pose = actor.pose || 'idle';
      if (force || cache.lastPose !== pose) {
        if (cache.lastPose && cache.lastPose !== 'idle') {
          el.classList.remove(`is-pose-${cache.lastPose}`);
        }
        if (pose !== 'idle') {
          el.classList.add(`is-pose-${pose}`);
        }
        el.dataset.pose = pose;
        cache.lastPose = pose;
      }

      const expr = actor.expression || 'idle';
      if (force || cache.lastExpr !== expr) {
        el.dataset.expression = expr;
        cache.lastExpr = expr;
      }

      if (force || cache.lastOtherRoom !== otherRoom) {
        el.classList.toggle('is-other-room', otherRoom);
        cache.lastOtherRoom = otherRoom;
      }
    }

    // Y-depth sort so whichever avatar stands further down renders in front
    const youEl = actorDom.you.el;
    const herEl = actorDom.her.el;
    if (youEl && herEl && youEl.parentNode && youEl.parentNode === herEl.parentNode) {
      const parent = youEl.parentNode;
      if (actors.you.y > actors.her.y) {
        // you should come after her
        if (youEl.compareDocumentPosition(herEl) & Node.DOCUMENT_POSITION_FOLLOWING) {
          parent.insertBefore(herEl, youEl);
        }
      } else if (actors.her.y > actors.you.y) {
        // her should come after you
        if (herEl.compareDocumentPosition(youEl) & Node.DOCUMENT_POSITION_FOLLOWING) {
          parent.insertBefore(youEl, herEl);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Visual FX Spawners (Floor Ripples, Emote Stickers, Bursts, Kisses)
     ------------------------------------------------------------------------ */

  function spawnFloorRipple(rx, ry) {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const pos = roomToOverlayPx(svg, layer, rx, ry);
    if (!layer || !pos) return;

    const ripple = document.createElement('div');
    ripple.className = 'coop-floor-ripple';
    ripple.style.left = `${pos.x.toFixed(1)}px`;
    ripple.style.top = `${pos.y.toFixed(1)}px`;
    ripple.innerHTML = buildFloorRippleSvg();
    layer.appendChild(ripple);

    scheduleTimeout(() => {
      ripple.remove();
    }, 660);
  }

  function spawnEmoteSticker(who, emote) {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const actor = actors[who];
    if (!layer || !actor) return;

    const pos = roomToOverlayPx(svg, layer, actor.x, actor.y - 84);
    if (!pos) return;

    const sticker = document.createElement('div');
    sticker.className = 'coop-emote-sticker';
    const clampedX = Math.max(46, Math.min(pos.width - 46, pos.x));
    const clampedY = Math.max(44, pos.y);
    sticker.style.left = `${clampedX.toFixed(1)}px`;
    sticker.style.top = `${clampedY.toFixed(1)}px`;
    sticker.style.transform = 'translate(-50%, -100%)';
    sticker.innerHTML = `<span class="icon-wrap">${safeRenderIcon(renderIcon, emote.icon, 16)}</span><span>${escapeHtml(emote.label)}</span>`;
    layer.appendChild(sticker);

    scheduleTimeout(() => {
      sticker.remove();
    }, 2450);
  }

  function spawnBurstAtRoomPoint(rx, ry, kind = 'hearts') {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const pos = roomToOverlayPx(svg, layer, rx, ry);
    if (!layer || !pos) return;

    const count = kind === 'hearts' ? 7 : 6;
    for (let i = 0; i < count; i += 1) {
      const angle = (-Math.PI * 0.92) + (i / Math.max(1, count - 1)) * (Math.PI * 0.84) + (Math.random() - 0.5) * 0.25;
      const radius = 22 + Math.random() * 24;
      const bx = Math.cos(angle) * radius;
      const by = Math.sin(angle) * radius - 8;

      const node = document.createElement('div');
      node.className = 'coop-burst-particle';
      node.style.left = `${pos.x.toFixed(1)}px`;
      node.style.top = `${pos.y.toFixed(1)}px`;
      node.style.setProperty('--bx', `${bx.toFixed(1)}px`);
      node.style.setProperty('--by', `${by.toFixed(1)}px`);
      node.style.animationDelay = `${(i * 28).toFixed(0)}ms`;

      if (kind === 'music') {
        node.innerHTML = i % 2 === 0 ? buildNoteSvg(16, '#F28B99') : buildSparkleSvg(14, '#FFE27A');
      } else if (kind === 'tea') {
        node.innerHTML = i % 2 === 0 ? buildSteamSvg(17) : buildHeartSvg(15, '#98C379');
      } else if (kind === 'sparkles') {
        node.innerHTML = i % 2 === 0 ? buildSparkleSvg(16, '#FFE27A') : buildHeartSvg(15, '#F597A5');
      } else {
        const fills = ['#F07D8F', '#FF9EB0', '#E86F7A', '#FFE27A'];
        node.innerHTML = i % 3 === 2 ? buildSparkleSvg(14, '#FFE27A') : buildHeartSvg(16, fills[i % fills.length]);
      }

      layer.appendChild(node);
      scheduleTimeout(() => {
        node.remove();
      }, 950);
    }
  }

  function spawnCoinPop(rx, ry, amount) {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const pos = roomToOverlayPx(svg, layer, rx, ry);
    if (!layer || !pos) return;

    const pop = document.createElement('div');
    pop.className = 'coop-coin-pop';
    pop.style.left = `${pos.x.toFixed(1)}px`;
    pop.style.top = `${Math.max(46, pos.y).toFixed(1)}px`;
    pop.innerHTML = `<span class="icon-wrap">${safeRenderIcon(renderIcon, 'coin', 14)}</span><span>+${amount}</span>`;
    layer.appendChild(pop);

    scheduleTimeout(() => {
      pop.remove();
    }, 1200);
  }

  function launchBlowKissProjectile(fromWho) {
    const targetWho = fromWho === 'you' ? 'her' : 'you';
    const sender = actors[fromWho];
    const target = actors[targetWho];
    const layer = ensureOverlayLayer();
    if (!sender || !target || !layer) return;

    const senderDir = normalizeFacing(sender.facing, fromWho === 'you' ? 1 : -1);
    const startX = sender.x + senderDir * 12;
    const startY = sender.y - 54;
    const dist = Math.hypot(target.x - startX, (target.y - 54) - startY);
    const duration = Math.max(0.62, Math.min(1.05, 0.45 + dist / 320));

    const el = document.createElement('div');
    el.className = 'coop-kiss-projectile';
    el.innerHTML = buildHeartSvg(24, '#F07D8F');
    layer.appendChild(el);

    projectileSeq += 1;
    activeProjectiles.push({
      id: projectileSeq,
      fromWho,
      targetWho,
      startX,
      startY,
      elapsed: 0,
      duration,
      lastTrailAt: 0,
      el,
    });
  }

  function updateProjectiles(dt, now) {
    if (activeProjectiles.length === 0) return;
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();

    for (let i = activeProjectiles.length - 1; i >= 0; i -= 1) {
      const p = activeProjectiles[i];
      p.elapsed += dt;
      const rawT = Math.min(1, p.elapsed / p.duration);
      // Smooth S-curve easing
      const t = rawT < 0.5
        ? 2 * rawT * rawT
        : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

      const target = actors[p.targetWho];
      const endX = target ? target.x : p.startX + 60;
      const endY = target ? target.y - 54 : p.startY;
      const dist = Math.hypot(endX - p.startX, endY - p.startY);
      const ctrlX = (p.startX + endX) * 0.5;
      const ctrlY = Math.min(p.startY, endY) - Math.max(48, dist * 0.36);

      // Quadratic Bezier B(t)
      const inv = 1 - t;
      const rx = inv * inv * p.startX + 2 * inv * t * ctrlX + t * t * endX;
      const ry = inv * inv * p.startY + 2 * inv * t * ctrlY + t * t * endY;

      // Tangent angle for playful heart tilt
      const tx = 2 * inv * (ctrlX - p.startX) + 2 * t * (endX - ctrlX);
      const ty = 2 * inv * (ctrlY - p.startY) + 2 * t * (endY - ctrlY);
      const tilt = Math.max(-28, Math.min(28, (Math.atan2(ty, tx) * 180) / Math.PI * 0.32));
      const pulse = 0.88 + Math.sin(rawT * Math.PI) * 0.32;

      const pos = roomToOverlayPx(svg, layer, rx, ry);
      if (pos && p.el.isConnected) {
        p.el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg) scale(${pulse.toFixed(2)})`;
      }

      // Drop tiny trailing heart/sparkle crumbs along the arc
      if (rawT < 0.9 && p.elapsed - p.lastTrailAt >= 0.14 && layer && pos) {
        p.lastTrailAt = p.elapsed;
        const crumb = document.createElement('div');
        crumb.className = 'coop-burst-particle';
        crumb.style.left = `${pos.x.toFixed(1)}px`;
        crumb.style.top = `${pos.y.toFixed(1)}px`;
        crumb.style.setProperty('--bx', `${((Math.random() - 0.5) * 14).toFixed(1)}px`);
        crumb.style.setProperty('--by', `${(-8 - Math.random() * 10).toFixed(1)}px`);
        crumb.innerHTML = Math.random() > 0.45 ? buildSparkleSvg(11, '#FFE68A') : buildHeartSvg(11, '#FFAEBC');
        layer.appendChild(crumb);
        scheduleTimeout(() => crumb.remove(), 700);
      }

      if (rawT >= 1) {
        p.el.remove();
        activeProjectiles.splice(i, 1);

        // Impact burst & rosy blush reaction on receiver
        if (target) {
          target.expression = 'blush';
          target.pose = 'blush_pop';
          target.emoteId = 'shy_blush';
          actorTimers[p.targetWho].poseUntil = now + 1350;
          actorTimers[p.targetWho].emoteUntil = now + 2200;
          syncStateActorsMirror();
          onPoseUpdate?.(p.targetWho, { ...target });
          spawnBurstAtRoomPoint(endX, endY - 6, 'hearts');
          playSoundCue('kissImpact');
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Sound Cue Routing (Safe Against Missing Audio Methods)
     ------------------------------------------------------------------------ */

  function playSoundCue(cue, who = 'you') {
    if (!sound) return;
    try {
      switch (cue) {
        case 'heart':
          sound.chime?.(4);
          break;
        case 'wave':
          sound.chime?.(2);
          break;
        case 'yay':
          sound.chime?.(3);
          scheduleTimeout(() => sound.chime?.(5), 95);
          break;
        case 'blush':
          sound.chime?.(1);
          break;
        case 'giggle':
          sound.chime?.(4);
          scheduleTimeout(() => sound.chime?.(6), 90);
          break;
        case 'sleepy':
          sound.chime?.(0);
          break;
        case 'curious':
          sound.pop?.();
          break;
        case 'kiss':
          sound.chime?.(5);
          break;
        case 'kissImpact':
          sound.pop?.();
          scheduleTimeout(() => sound.chime?.(7), 70);
          break;
        case 'hug':
          sound.chime?.(2);
          scheduleTimeout(() => sound.chime?.(4), 100);
          scheduleTimeout(() => sound.pop?.(), 210);
          break;
        case 'boop':
          if (typeof sound.boop === 'function') {
            sound.boop();
          } else {
            sound.pop?.();
          }
          scheduleTimeout(() => sound.chime?.(5), 80);
          break;
        case 'high_five':
          sound.woodClick?.();
          scheduleTimeout(() => sound.chime?.(4), 60);
          scheduleTimeout(() => sound.chime?.(6), 140);
          break;
        case 'happy_dance':
          sound.chime?.(0);
          scheduleTimeout(() => sound.chime?.(2), 110);
          scheduleTimeout(() => sound.chime?.(4), 220);
          scheduleTimeout(() => sound.chime?.(5), 330);
          break;
        case 'share_tea':
          sound.chime?.(6);
          scheduleTimeout(() => sound.chime?.(7), 90);
          break;
        case 'chat':
          if (typeof sound.chatPip === 'function') {
            sound.chatPip(who);
          } else {
            sound.pop?.();
          }
          break;
        case 'footTap':
          sound.footTap?.();
          break;
        default:
          sound.pop?.();
      }
    } catch {
      // Never block interaction on audio errors
    }
  }

  /* ------------------------------------------------------------------------
     Net Broadcast Helpers (Aligned with RoomNet in js/net.js)
     ------------------------------------------------------------------------ */

  function emitNetMove(who, force = false) {
    if (!net || typeof net.sendMove !== 'function') return;
    const now = performance.now();
    const actor = actors[who];
    if (!actor) return;

    const movedEnough = Math.hypot(actor.x - lastSentX, actor.y - lastSentY) >= 0.8;
    const stateChanged = Boolean(actor.moving) !== lastSentMoving;
    if (!force && !stateChanged && (!movedEnough || now - lastMoveSentMs < MOVE_SEND_INTERVAL_MS)) {
      return;
    }

    lastMoveSentMs = now;
    lastSentMoving = Boolean(actor.moving);
    lastSentX = actor.x;
    lastSentY = actor.y;

    const rx = Math.round(actor.x * 10) / 10;
    const ry = Math.round(actor.y * 10) / 10;
    const roomId = getActiveRoomId();

    try {
      if (net.sendMove.length >= 2) {
        net.sendMove(rx, ry, actor.facing, actor.moving, roomId);
      } else {
        net.sendMove({
          who,
          x: rx,
          y: ry,
          facing: actor.facing,
          moving: actor.moving,
          stopped: !actor.moving,
          roomId,
          pose: actor.pose,
          force: Boolean(force),
        });
      }
    } catch {
      // Ignore net errors when offline
    }
  }

  function emitNetEmote(emoteId, who) {
    if (!net || typeof net.sendEmote !== 'function') return;
    try {
      net.sendEmote({ emoteId, who, roomId: getActiveRoomId() });
    } catch {
      // Ignore offline net errors
    }
  }

  function emitNetCoopAction(actionId, who, x, y) {
    if (!net || typeof net.sendCoopAction !== 'function') return;
    try {
      net.sendCoopAction({
        action: actionId,
        actionId,
        who,
        roomId: getActiveRoomId(),
        x,
        y,
      });
    } catch {
      // Ignore offline net errors
    }
  }

  function emitNetChat(text, who) {
    if (!net || typeof net.sendChat !== 'function') return;
    try {
      net.sendChat({
        text,
        who,
        name: getDisplayName(who),
        roomId: getActiveRoomId(),
      });
    } catch {
      // Ignore offline net errors
    }
  }

  function emitNetTyping(isTyping) {
    if (!net) return;
    try {
      if (typeof net.setTyping === 'function') {
        net.setTyping(Boolean(isTyping));
      } else if (typeof net.sendTyping === 'function') {
        net.sendTyping(Boolean(isTyping), { who: getMyWho(), roomId: getActiveRoomId() });
      }
    } catch {
      // Ignore offline net errors
    }
  }

  /* ------------------------------------------------------------------------
     Speech Bubbles, Typing Indicator, Emotes & Co-Op Duets
     ------------------------------------------------------------------------ */

  function showSpeechBubble(who, text, durationMs) {
    const actor = actors[who];
    const clean = String(text || '').trim().slice(0, 140);
    if (!actor || !clean) return;

    const hold = Number.isFinite(durationMs)
      ? Math.max(1500, Math.min(8000, durationMs))
      : Math.max(3500, Math.min(6500, 3200 + clean.length * 48));

    const now = performance.now();
    actor.bubbleText = clean;
    actor.typing = false;
    actorTimers[who].bubbleUntil = now + hold;
    actorTimers[who].typingUntil = 0;

    syncStateActorsMirror();
    updateOverlayPositions(now);
  }

  function setTyping(who, isTyping) {
    const actor = actors[who];
    if (!actor) return;
    const active = Boolean(isTyping);
    actor.typing = active;
    actorTimers[who].typingUntil = active ? performance.now() + 4500 : 0;
    syncStateActorsMirror();
  }

  function notifyLocalTyping(isTyping) {
    const active = Boolean(isTyping);
    clearManagedTimeout(localTypingTimer);
    localTypingTimer = null;

    if (active) {
      if (!localTypingActive) {
        localTypingActive = true;
        emitNetTyping(true);
      }
      localTypingTimer = scheduleTimeout(() => {
        localTypingActive = false;
        emitNetTyping(false);
      }, 2800);
    } else if (localTypingActive) {
      localTypingActive = false;
      emitNetTyping(false);
    }
  }

  function sendChat(rawText) {
    const text = String(rawText || '').trim().slice(0, 140);
    if (!text) return false;

    const myWho = getMyWho();
    notifyLocalTyping(false);
    showSpeechBubble(myWho, text);
    playSoundCue('chat', myWho);
    emitNetChat(text, myWho);

    const entry = {
      from: myWho,
      who: myWho,
      name: getDisplayName(myWho),
      kind: 'chat',
      text,
      isLocal: true,
      isBot: false,
      ts: Date.now(),
    };
    onChatReceived?.(entry);

    // Trigger warm companion bot reply 1.2s later when solo
    if (isBotActive()) {
      scheduleBotChatReply(text);
    }
    return true;
  }

  function triggerEmote(emoteId, whoArg, opts = {}) {
    const emote = EMOTES.find((e) => e.id === emoteId) || EMOTES[0];
    if (!emote) return;

    const who = whoArg === 'you' || whoArg === 'her' ? whoArg : getMyWho();
    const actor = actors[who];
    if (!actor) return;

    const meta = EMOTE_META[emote.id] || EMOTE_META.heart_bloom;
    const now = performance.now();

    actor.emoteId = emote.id;
    actor.expression = meta.expression;
    actor.pose = meta.pose;
    actorTimers[who].emoteUntil = now + meta.duration;
    actorTimers[who].poseUntil = now + Math.min(1800, meta.duration);

    // Face partner playfully when blowing a kiss or waving
    const otherWho = who === 'you' ? 'her' : 'you';
    const other = actors[otherWho];
    if (other && (emote.id === 'blow_kiss' || emote.id === 'wave')) {
      actor.facing = other.x >= actor.x ? 1 : -1;
    }

    syncStateActorsMirror();
    syncSvgActors();
    onPoseUpdate?.(who, { ...actor });
    playSoundCue(meta.sound);
    spawnEmoteSticker(who, emote);

    if (emote.id === 'blow_kiss') {
      launchBlowKissProjectile(who);
    } else if (emote.id === 'heart_bloom') {
      spawnBurstAtRoomPoint(actor.x, actor.y - 68, 'hearts');
    } else if (emote.id === 'sparkle_yay') {
      spawnBurstAtRoomPoint(actor.x, actor.y - 68, 'sparkles');
    }

    if (!opts.fromRemote && !opts.fromBot && who === getMyWho()) {
      emitNetEmote(emote.id, who);
      if (isBotActive()) {
        scheduleBotEmoteMirror(emote.id);
      }
    }
  }

  function isSameRoom() {
    const activeRoom = getActiveRoomId();
    if (!isLiveHumanPeerConnected()) return true;
    const partnerWho = getPartnerWho();
    const partnerRoom = actors[partnerWho]?.roomId || activeRoom;
    return partnerRoom === activeRoom;
  }

  function getDistance() {
    return Math.hypot(actors.you.x - actors.her.x, actors.you.y - actors.her.y);
  }

  function isInProximity() {
    if (!isSameRoom()) return false;
    return getDistance() <= PROXIMITY_RADIUS;
  }

  function triggerCoopAction(actionId, opts = {}) {
    const action = COOP_ACTIONS.find((a) => a.id === actionId) || COOP_ACTIONS[0];
    if (!action) return false;

    const duet = DUET_CONFIG[action.id] || DUET_CONFIG.hug;
    const roomId = getActiveRoomId();
    const now = performance.now();

    // Cancel active walking so both avatars settle cleanly into the duet
    walkTarget = null;
    pendingDuet = null;
    bot.walkTarget = null;

    const midRawX = Number.isFinite(opts.x) ? opts.x : (actors.you.x + actors.her.x) * 0.5;
    const midRawY = Number.isFinite(opts.y) ? opts.y : (actors.you.y + actors.her.y) * 0.5;
    const mid = clampToWalkMesh(roomId, midRawX, midRawY);

    // Keep left-most actor on left facing right, right-most on right facing left
    const youOnLeft = actors.you.x <= actors.her.x;
    const halfGap = duet.spacing * 0.5;
    const leftPt = clampToWalkMesh(roomId, mid.x - halfGap, mid.y);
    const rightPt = clampToWalkMesh(roomId, mid.x + halfGap, mid.y);

    duetAlign = {
      you: youOnLeft
        ? { x: leftPt.x, y: leftPt.y, facing: 1 }
        : { x: rightPt.x, y: rightPt.y, facing: -1 },
      her: youOnLeft
        ? { x: rightPt.x, y: rightPt.y, facing: -1 }
        : { x: leftPt.x, y: leftPt.y, facing: 1 },
      until: now + 260,
    };

    for (const who of ['you', 'her']) {
      actors[who].moving = false;
      actors[who].pose = action.poseId;
      actors[who].expression = duet.expression;
      actors[who].facing = duetAlign[who].facing;
      actorTimers[who].poseUntil = now + duet.duration;
    }

    syncStateActorsMirror();
    syncSvgActors();
    onPoseUpdate?.('you', { ...actors.you });
    onPoseUpdate?.('her', { ...actors.her });

    playSoundCue(action.id);
    spawnBurstAtRoomPoint(mid.x, mid.y - 68, duet.burst);

    if (!opts.fromRemote) {
      emitNetCoopAction(action.id, getMyWho(), Math.round(mid.x), Math.round(mid.y));
    }

    // Cozy Coins bonus (+5 with 12s recharge; unlimited free hugs/boops anytime!)
    const bonusCoins = action.bonusCoins || ECONOMY_CONFIG.coopActionBonusCoins || 5;
    const coinReady = now - lastCoopCoinAwardAt >= COOP_COIN_COOLDOWN_MS;
    if (coinReady) {
      lastCoopCoinAwardAt = now;
      onAwardCoins?.(bonusCoins, {
        reason: 'coop_action',
        actionId: action.id,
        x: mid.x,
        y: mid.y,
      });
      spawnCoinPop(mid.x, mid.y - 98, bonusCoins);
      onToast?.(`${action.toast} +${bonusCoins} Coins`, { icon: action.icon, tone: 'rose' });
    } else {
      onToast?.(action.toast, { icon: action.icon, tone: 'rose' });
    }

    return true;
  }

  function comeHereAndHug(actionId = 'hug') {
    const action = COOP_ACTIONS.find((a) => a.id === actionId) || COOP_ACTIONS[0];
    const roomId = getActiveRoomId();
    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    const myActor = actors[myWho];
    const partnerActor = actors[partnerWho];

    if (!myActor || !partnerActor) return;

    // Already within cozy hug reach: trigger right away
    if (isInProximity()) {
      triggerCoopAction(action.id);
      return;
    }

    const peerLive = isLiveHumanPeerConnected();
    const now = performance.now();

    if (peerLive) {
      // Walk toward live partner and wave so they see you coming
      const side = myActor.x <= partnerActor.x ? -28 : 28;
      const dest = clampToWalkMesh(roomId, partnerActor.x + side, partnerActor.y);
      walkTarget = dest;
      pendingDuet = {
        actionId: action.id,
        targetX: partnerActor.x,
        targetY: partnerActor.y,
        homingPartner: true,
        startedAt: now,
      };
      spawnFloorRipple(dest.x, dest.y);
      triggerEmote('wave', myWho);
    } else {
      // Walk BOTH avatars together toward a shared meeting spot in the room
      const mid = clampToWalkMesh(
        roomId,
        myActor.x * 0.56 + partnerActor.x * 0.44,
        myActor.y * 0.56 + partnerActor.y * 0.44,
      );
      const myOnLeft = myActor.x <= partnerActor.x;
      const myDest = clampToWalkMesh(roomId, mid.x + (myOnLeft ? -16 : 16), mid.y);
      const partnerDest = clampToWalkMesh(roomId, mid.x + (myOnLeft ? 16 : -16), mid.y);

      walkTarget = myDest;
      bot.walkTarget = { x: partnerDest.x, y: partnerDest.y, speed: BOT_HUG_SPEED };
      bot.nextStrollAt = now + 9000;
      pendingDuet = {
        actionId: action.id,
        targetX: mid.x,
        targetY: mid.y,
        homingPartner: false,
        startedAt: now,
      };
      spawnFloorRipple(mid.x, mid.y);
      if (isBotActive() && !partnerActor.bubbleText) {
        showSpeechBubble(partnerWho, 'Coming right over!', 2400);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Partner Companion Bot (Auto-Pauses When Real Human Peer Connects)
     ------------------------------------------------------------------------ */

  function pauseBotImmediately() {
    bot.walkTarget = null;
    clearManagedTimeout(bot.replyTimer);
    clearManagedTimeout(bot.typingTimer);
    clearManagedTimeout(bot.emoteTimer);
    bot.replyTimer = null;
    bot.typingTimer = null;
    bot.emoteTimer = null;
  }

  function scheduleBotChatReply(userText) {
    if (!isBotActive()) return;
    const partnerWho = getPartnerWho();

    clearManagedTimeout(bot.replyTimer);
    clearManagedTimeout(bot.typingTimer);

    const { text, wantsApproach } = chooseBotReply(userText, bot.lastReplyIdx);

    // Show "..." typing indicator briefly before replying at 1.2s
    bot.typingTimer = scheduleTimeout(() => {
      if (!isBotActive()) return;
      setTyping(partnerWho, true);
    }, 280);

    bot.replyTimer = scheduleTimeout(() => {
      if (!isBotActive()) return;
      setTyping(partnerWho, false);
      showSpeechBubble(partnerWho, text);
      playSoundCue('chat', partnerWho);
      onChatReceived?.({
        from: partnerWho,
        who: partnerWho,
        name: getDisplayName(partnerWho),
        kind: 'chat',
        text,
        isLocal: false,
        isBot: true,
        ts: Date.now(),
      });

      if (wantsApproach) {
        const myActor = actors[getMyWho()];
        const partnerActor = actors[partnerWho];
        const side = partnerActor.x >= myActor.x ? 42 : -42;
        const dest = clampToWalkMesh(getActiveRoomId(), myActor.x + side, myActor.y);
        bot.walkTarget = { x: dest.x, y: dest.y, speed: BOT_HUG_SPEED };
      }
    }, 1200);
  }

  function scheduleBotEmoteMirror(playerEmoteId) {
    if (!isBotActive()) return;
    const now = performance.now();
    if (now - bot.lastEmoteReplyAt < 1800) return;
    bot.lastEmoteReplyAt = now;

    clearManagedTimeout(bot.emoteTimer);
    const delay = playerEmoteId === 'blow_kiss' ? 1250 : 900;
    const mirrorId = BOT_EMOTE_MIRROR[playerEmoteId] || 'heart_bloom';

    bot.emoteTimer = scheduleTimeout(() => {
      if (!isBotActive()) return;
      triggerEmote(mirrorId, getPartnerWho(), { fromBot: true });
    }, delay);
  }

  function updateCompanionBot(dt, now) {
    if (!isBotActive()) {
      if (bot.walkTarget) pauseBotImmediately();
      return;
    }

    const partnerWho = getPartnerWho();
    const myWho = getMyWho();
    const partner = actors[partnerWho];
    const myActor = actors[myWho];
    const roomId = getActiveRoomId();

    partner.roomId = roomId;

    // Gentle greeting wave once shortly after solo room boot
    if (!bot.greeted && now > 2200 && !isModalOrGameOpen()) {
      bot.greeted = true;
      if (Math.random() < 0.7) {
        triggerEmote('wave', partnerWho, { fromBot: true });
      }
    }

    // Don't wander off mid-duet
    if (duetAlign && now < duetAlign.until) return;
    if (actorTimers[partnerWho].poseUntil > now && ['hug', 'boop', 'highfive', 'dance', 'tea'].includes(partner.pose)) {
      partner.moving = false;
      return;
    }

    if (bot.walkTarget) {
      const dx = bot.walkTarget.x - partner.x;
      const dy = bot.walkTarget.y - partner.y;
      const dist = Math.hypot(dx, dy);
      const speed = bot.walkTarget.speed || BOT_STROLL_SPEED;

      if (dist <= 2.4) {
        partner.x = bot.walkTarget.x;
        partner.y = bot.walkTarget.y;
        partner.moving = false;
        partner.facing = myActor.x >= partner.x ? 1 : -1;
        bot.walkTarget = null;
        bot.nextStrollAt = now + 5200 + Math.random() * 5200;
      } else {
        const step = Math.min(dist, speed * dt);
        const next = clampToWalkMesh(
          roomId,
          partner.x + (dx / dist) * step,
          partner.y + (dy / dist) * step,
        );
        if (Math.abs(next.x - partner.x) > 0.15) {
          partner.facing = next.x >= partner.x ? 1 : -1;
        }
        partner.x = next.x;
        partner.y = next.y;
        partner.moving = true;
      }
      return;
    }

    partner.moving = false;

    // Pick a cozy stroll destination every 5.5s..10.5s
    if (now >= bot.nextStrollAt && !pendingDuet && !isModalOrGameOpen()) {
      const points = BOT_WAYPOINTS[roomId] || BOT_WAYPOINTS.bakery;
      let chosen;
      // 35% chance to stroll casually near the player for warm company
      if (Math.random() < 0.35 && getDistance() > 96) {
        const offsetAngle = Math.random() * Math.PI * 2;
        chosen = clampToWalkMesh(
          roomId,
          myActor.x + Math.cos(offsetAngle) * 58,
          myActor.y + Math.sin(offsetAngle) * 28,
        );
      } else {
        const picked = points[Math.floor(Math.random() * points.length)];
        chosen = clampToWalkMesh(
          roomId,
          picked.x + (Math.random() - 0.5) * 24,
          picked.y + (Math.random() - 0.5) * 16,
        );
      }
      bot.walkTarget = { x: chosen.x, y: chosen.y, speed: BOT_STROLL_SPEED };
      bot.nextStrollAt = now + 7000 + Math.random() * 5000;
    }

    // Occasional friendly wave across the room
    if (now >= bot.nextIdleWaveAt && !pendingDuet && !isModalOrGameOpen()) {
      bot.nextIdleWaveAt = now + 34000 + Math.random() * 20000;
      if (getDistance() > 95) {
        triggerEmote('wave', partnerWho, { fromBot: true });
      }
    }
  }

  /* ------------------------------------------------------------------------
     Overlay Layout Update (Speech Bubbles, Typing Dots & Proximity Pill)
     ------------------------------------------------------------------------ */

  function updateOverlayPositions(now) {
    const layer = ensureOverlayLayer();
    if (!layer) return;

    const svg = resolveRoomSvg();
    const activeRoom = getActiveRoomId();
    const peerLive = isLiveHumanPeerConnected();
    const partnerWho = getPartnerWho();
    const modalOpen = isModalOrGameOpen();

    for (const who of ['you', 'her']) {
      const actor = actors[who];
      const timers = actorTimers[who];
      const hiddenByRoom = Boolean(peerLive && who === partnerWho && actor.roomId && actor.roomId !== activeRoom);

      // Expire timed bubble / typing / emote / pose
      if (actor.bubbleText && timers.bubbleUntil > 0 && now >= timers.bubbleUntil) {
        actor.bubbleText = '';
        timers.bubbleUntil = 0;
      }
      if (actor.typing && timers.typingUntil > 0 && now >= timers.typingUntil) {
        actor.typing = false;
        timers.typingUntil = 0;
      }
      if (actor.emoteId && timers.emoteUntil > 0 && now >= timers.emoteUntil) {
        actor.emoteId = null;
        timers.emoteUntil = 0;
      }
      if (actor.pose !== 'idle' && timers.poseUntil > 0 && now >= timers.poseUntil) {
        actor.pose = 'idle';
        actor.expression = 'idle';
        timers.poseUntil = 0;
        onPoseUpdate?.(who, { ...actor });
      }

      const bubbleEl = overlayDom.bubbles[who];
      const typingEl = overlayDom.typing[who];

      const headPos = roomToOverlayPx(svg, layer, actor.x, actor.y - 86);

      if (bubbleEl) {
        const showBubble = Boolean(actor.bubbleText) && !hiddenByRoom && !modalOpen && Boolean(headPos);
        if (showBubble) {
          if (overlayDom.bubbleTextCache[who] !== actor.bubbleText) {
            bubbleEl.textContent = actor.bubbleText;
            overlayDom.bubbleTextCache[who] = actor.bubbleText;
          }
          if (bubbleEl.hidden) bubbleEl.hidden = false;

          const bw = bubbleEl.offsetWidth || 120;
          const halfW = bw * 0.5;
          const clampedX = Math.max(halfW + 10, Math.min(headPos.width - halfW - 10, headPos.x));
          const clampedY = Math.max(54, headPos.y);
          const maxShift = Math.max(0, halfW - 16);
          const tailShift = Math.max(-maxShift, Math.min(maxShift, headPos.x - clampedX));

          bubbleEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
          bubbleEl.style.setProperty('--tail-shift', `${tailShift.toFixed(1)}px`);
        } else if (!bubbleEl.hidden) {
          bubbleEl.hidden = true;
        }
      }

      if (typingEl) {
        const showTyping = Boolean(actor.typing) && !actor.bubbleText && !hiddenByRoom && !modalOpen && Boolean(headPos);
        if (showTyping) {
          if (typingEl.hidden) typingEl.hidden = false;
          const clampedX = Math.max(30, Math.min(headPos.width - 30, headPos.x));
          const clampedY = Math.max(54, headPos.y);
          typingEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
        } else if (!typingEl.hidden) {
          typingEl.hidden = true;
        }
      }
    }

    // Proximity Couple Action Pill (shown when within 78px in the same room; docked neatly along bottom foreground margin so room art and speech bubbles stay completely clear)
    const pillEl = overlayDom.pill;
    if (pillEl) {
      const anyBubbleOpen = Boolean(
        actors.you.bubbleText ||
        actors.her.bubbleText ||
        actors.you.typing ||
        actors.her.typing
      );
      const showPill = isInProximity() && !modalOpen && !anyBubbleOpen;
      if (showPill) {
        if (!overlayDom.pillVisible) {
          pillEl.hidden = false;
          overlayDom.pillVisible = true;
        }
        const bonusReady = now - lastCoopCoinAwardAt >= COOP_COIN_COOLDOWN_MS;
        if (overlayDom.pillBonusEl && overlayDom.pillBonusReady !== bonusReady) {
          overlayDom.pillBonusEl.hidden = !bonusReady;
          overlayDom.pillBonusReady = bonusReady;
        }
        pillEl.style.transform = 'translate3d(-50%, 0, 0)';
      } else if (overlayDom.pillVisible) {
        pillEl.hidden = true;
        overlayDom.pillVisible = false;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Main 60fps Loop
     ------------------------------------------------------------------------ */

  function stepFrame(now) {
    if (!running || destroyed) return;
    rafId = requestAnimationFrame(stepFrame);

    const dt = lastFrameMs ? Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000)) : 0.016;
    lastFrameMs = now;

    // Detect room switch or POV switch from state
    const activeRoom = getActiveRoomId();
    if (activeRoom !== currentRoomId) {
      applyRoomTransition(activeRoom);
    }

    const myWho = getMyWho();
    if (myWho !== lastMyWho) {
      lastMyWho = myWho;
      walkTarget = null;
      pendingDuet = null;
      bot.walkTarget = null;
    }

    const partnerWho = getPartnerWho();
    const myActor = actors[myWho];
    const partnerActor = actors[partnerWho];
    myActor.roomId = activeRoom;

    // Clear keys immediately if user opens a modal/game or focuses an input
    if (pressedKeys.size > 0 && isKeyboardBlocked()) {
      clearPressedKeys();
    }

    // 1. Short smooth alignment glide during duet start
    if (duetAlign && now < duetAlign.until) {
      const alignAlpha = 1 - Math.exp(-16 * dt);
      for (const who of ['you', 'her']) {
        actors[who].x += (duetAlign[who].x - actors[who].x) * alignAlpha;
        actors[who].y += (duetAlign[who].y - actors[who].y) * alignAlpha;
        actors[who].facing = duetAlign[who].facing;
        actors[who].moving = false;
      }
    } else {
      duetAlign = null;

      // 2. Local Player Movement (Keyboard WASD/Arrows takes priority over Tap-to-Walk)
      let kx = 0;
      let ky = 0;
      if (pressedKeys.has('left')) kx -= 1;
      if (pressedKeys.has('right')) kx += 1;
      if (pressedKeys.has('up')) ky -= 1;
      if (pressedKeys.has('down')) ky += 1;

      if (kx !== 0 || ky !== 0) {
        walkTarget = null;
        pendingDuet = null;
        if (kx !== 0 && ky !== 0) {
          kx *= Math.SQRT1_2;
          ky *= Math.SQRT1_2;
        }
        const next = clampToWalkMesh(
          activeRoom,
          myActor.x + kx * WALK_SPEED * dt,
          myActor.y + ky * WALK_SPEED * dt,
        );
        if (kx !== 0) {
          myActor.facing = kx > 0 ? 1 : -1;
        }
        myActor.x = next.x;
        myActor.y = next.y;
        myActor.moving = true;
        if (now - lastFootstepMs >= 320) {
          lastFootstepMs = now;
          playSoundCue('footTap');
        }
        emitNetMove(myWho);
      } else if (walkTarget) {
        // Keep homing if walking toward a live partner for a hug
        if (pendingDuet && pendingDuet.homingPartner) {
          const side = myActor.x <= partnerActor.x ? -28 : 28;
          walkTarget = clampToWalkMesh(activeRoom, partnerActor.x + side, partnerActor.y);
        }

        const dx = walkTarget.x - myActor.x;
        const dy = walkTarget.y - myActor.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 2.2) {
          myActor.x = walkTarget.x;
          myActor.y = walkTarget.y;
          myActor.moving = false;
          walkTarget = null;
          emitNetMove(myWho, true);
        } else {
          const step = Math.min(dist, WALK_SPEED * dt);
          const next = clampToWalkMesh(
            activeRoom,
            myActor.x + (dx / dist) * step,
            myActor.y + (dy / dist) * step,
          );
          if (Math.abs(dx) > 1.2) {
            myActor.facing = dx >= 0 ? 1 : -1;
          }
          myActor.x = next.x;
          myActor.y = next.y;
          myActor.moving = true;
          if (now - lastFootstepMs >= 320) {
            lastFootstepMs = now;
            playSoundCue('footTap');
          }
          emitNetMove(myWho);
        }
      } else if (myActor.moving) {
        myActor.moving = false;
        emitNetMove(myWho, true);
      }

      // 3. Remote Partner Exponential Interpolation OR Solo Companion Bot
      if (isLiveHumanPeerConnected()) {
        if (bot.walkTarget) pauseBotImmediately();
        if (remoteTarget) {
          partnerActor.roomId = remoteTarget.roomId || activeRoom;
          const alpha = 1 - Math.exp(-12 * dt);
          const dx = remoteTarget.x - partnerActor.x;
          const dy = remoteTarget.y - partnerActor.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 0.35) {
            partnerActor.x = remoteTarget.x;
            partnerActor.y = remoteTarget.y;
            partnerActor.moving = Boolean(remoteTarget.moving);
          } else {
            partnerActor.x += dx * alpha;
            partnerActor.y += dy * alpha;
            partnerActor.moving = Boolean(remoteTarget.moving) || dist > 1.3;
          }

          if (remoteTarget.facing != null) {
            partnerActor.facing = normalizeFacing(remoteTarget.facing, partnerActor.facing);
          } else if (Math.abs(dx) > 1) {
            partnerActor.facing = dx >= 0 ? 1 : -1;
          }
        }
      } else {
        updateCompanionBot(dt, now);
      }

      // 4. Complete pending comeHereAndHug once both avatars meet
      if (pendingDuet) {
        if (getDistance() <= 64) {
          const actionToRun = pendingDuet.actionId;
          pendingDuet = null;
          triggerCoopAction(actionToRun);
        } else if (now - pendingDuet.startedAt > 7000) {
          pendingDuet = null;
        }
      }
    }

    // 5. Update Bezier projectiles, SVG transforms & HTML overlay nodes at 60fps
    updateProjectiles(dt, now);
    syncStateActorsMirror();
    syncSvgActors(false);
    updateOverlayPositions(now);
  }

  /* ------------------------------------------------------------------------
     Room Transition & Direct Movement Helpers
     ------------------------------------------------------------------------ */

  function applyRoomTransition(nextRoomId) {
    const valid = ROOMS_CATALOG.some((r) => r.id === nextRoomId) ? nextRoomId : 'bakery';
    currentRoomId = valid;
    walkTarget = null;
    pendingDuet = null;
    duetAlign = null;
    bot.walkTarget = null;

    const spawn = ROOM_SPAWNS[valid] || ROOM_SPAWNS.bakery;
    const youPos = clampToWalkMesh(valid, spawn.you.x, spawn.you.y);
    const herPos = clampToWalkMesh(valid, spawn.her.x, spawn.her.y);

    actors.you.x = youPos.x;
    actors.you.y = youPos.y;
    actors.you.facing = spawn.you.facing;
    actors.you.moving = false;
    actors.you.roomId = valid;

    if (!isLiveHumanPeerConnected()) {
      actors.her.x = herPos.x;
      actors.her.y = herPos.y;
      actors.her.facing = spawn.her.facing;
      actors.her.moving = false;
      actors.her.roomId = valid;
    }

    syncStateActorsMirror();
    syncSvgActors(true);
    emitNetMove(getMyWho(), true);
  }

  function walkTo(x, y, whoArg) {
    const who = whoArg === 'you' || whoArg === 'her' ? whoArg : getMyWho();
    const roomId = getActiveRoomId();
    const dest = clampToWalkMesh(roomId, x, y);

    if (who === getMyWho()) {
      walkTarget = dest;
      pendingDuet = null;
      spawnFloorRipple(dest.x, dest.y);
    } else if (!isLiveHumanPeerConnected()) {
      bot.walkTarget = { x: dest.x, y: dest.y, speed: BOT_HUG_SPEED };
    }
    return dest;
  }

  /* ------------------------------------------------------------------------
     DOM Event Handlers (Tap-to-Walk, Drag, WASD/Arrows, Enter, 1..8)
     ------------------------------------------------------------------------ */

  function handleStagePointerDown(e) {
    if (destroyed || isModalOrGameOpen()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const svg = resolveRoomSvg();
    if (!svg) return;

    const rawPt = clientToRoomCoords(svg, e.clientX, e.clientY);
    if (!rawPt) return;

    const myWho = getMyWho();
    const partnerWho = getPartnerWho();

    const avatarEl = e.target?.closest?.('[data-avatar-actor], [data-action="tap-avatar"]');
    const tappedWho = avatarEl?.getAttribute?.('data-avatar-actor') || avatarEl?.getAttribute?.('data-who') || null;
    const isPartnerAvatar = Boolean(tappedWho && tappedWho === partnerWho);
    const isSelfAvatar = Boolean(tappedWho && tappedWho === myWho);

    const actionEl = e.target?.closest?.('[data-action]');
    const actionName = actionEl?.getAttribute?.('data-action') || '';

    // Never hijack explicit floor props (notes, pets, gifts, decor chalk anchors)
    if (actionName && NON_WALK_FLOOR_ACTIONS.has(actionName) && !isPartnerAvatar) {
      return;
    }

    // Ignore clicks on [data-action] props/anchors unless tapping floor (y >= 244) or partner avatar
    if (actionEl && rawPt.y < FLOOR_CLICK_MIN_Y && !isPartnerAvatar) {
      return;
    }

    // Ignore wall/sky clicks above floor unless tapping partner avatar
    if (rawPt.y < FLOOR_CLICK_MIN_Y && !isPartnerAvatar) {
      return;
    }

    // Tapping your own avatar without dragging should leave tap-avatar reactions alone
    if (isSelfAvatar) {
      return;
    }

    const roomId = getActiveRoomId();
    let dest;
    if (isPartnerAvatar) {
      const myActor = actors[myWho];
      const partnerActor = actors[partnerWho];
      const side = myActor.x <= partnerActor.x ? -42 : 42;
      dest = clampToWalkMesh(roomId, partnerActor.x + side, partnerActor.y);
    } else {
      dest = clampToWalkMesh(roomId, rawPt.x, rawPt.y);
    }

    pendingDuet = null;
    walkTarget = dest;
    draggingWalk = !isPartnerAvatar;
    activePointerId = e.pointerId;
    lastDragRippleMs = performance.now();
    lastDragRipplePos = { x: dest.x, y: dest.y };

    spawnFloorRipple(dest.x, dest.y);
    playSoundCue('footTap');
  }

  function handleWindowPointerMove(e) {
    if (!draggingWalk || e.pointerId !== activePointerId || destroyed) return;
    if (isModalOrGameOpen()) {
      draggingWalk = false;
      activePointerId = null;
      return;
    }

    const svg = resolveRoomSvg();
    if (!svg) return;
    const rawPt = clientToRoomCoords(svg, e.clientX, e.clientY);
    if (!rawPt) return;

    const dest = clampToWalkMesh(getActiveRoomId(), rawPt.x, rawPt.y);
    walkTarget = dest;

    const now = performance.now();
    const moved = lastDragRipplePos
      ? Math.hypot(dest.x - lastDragRipplePos.x, dest.y - lastDragRipplePos.y)
      : 999;
    if (now - lastDragRippleMs >= 240 && moved >= 22) {
      lastDragRippleMs = now;
      lastDragRipplePos = { x: dest.x, y: dest.y };
      spawnFloorRipple(dest.x, dest.y);
    }
  }

  function handleWindowPointerUp(e) {
    if (e.pointerId === activePointerId) {
      draggingWalk = false;
      activePointerId = null;
    }
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isKeyboardBlocked()) return;

    // 1. Directional walking (WASD + Arrow Keys)
    const dir = MOVE_KEY_MAP[e.code];
    if (dir) {
      if (e.code.startsWith('Arrow')) {
        e.preventDefault();
      }
      pressedKeys.add(dir);
      walkTarget = null;
      pendingDuet = null;
      return;
    }

    // 2. Global Desktop Hotkey: Enter focuses #chat-input
    if (e.key === 'Enter' && !e.repeat) {
      const chatInput = typeof document !== 'undefined' ? document.getElementById('chat-input') : null;
      if (chatInput && !chatInput.disabled && !chatInput.hidden && chatInput.getClientRects().length > 0) {
        e.preventDefault();
        chatInput.focus();
      }
      return;
    }

    // 3. Global Desktop Hotkeys: 1..8 trigger the 8 EMOTES
    if (!e.repeat && /^[1-8]$/.test(e.key)) {
      const emote = EMOTES.find((item) => item.key === e.key) || EMOTES[Number(e.key) - 1];
      if (emote) {
        e.preventDefault();
        triggerEmote(emote.id, getMyWho());
      }
    }
  }

  function handleKeyUp(e) {
    const dir = MOVE_KEY_MAP[e.code];
    if (dir) {
      pressedKeys.delete(dir);
    }
  }

  function handleWindowBlur() {
    clearPressedKeys();
    draggingWalk = false;
    activePointerId = null;
  }

  function handleVisibilityChange() {
    if (typeof document !== 'undefined' && document.hidden) {
      clearPressedKeys();
      draggingWalk = false;
      activePointerId = null;
    }
  }

  function handleDocumentInput(e) {
    if (e.target && e.target.id === 'chat-input') {
      const val = String(e.target.value || '');
      notifyLocalTyping(val.trim().length > 0);
    }
  }

  /* ------------------------------------------------------------------------
     RoomNet Event Subscriptions
     ------------------------------------------------------------------------ */

  function subscribeNet() {
    if (!net || typeof net.on !== 'function') return;

    const addSub = (eventName, handler) => {
      try {
        const unsub = net.on(eventName, handler);
        if (typeof unsub === 'function') {
          netUnsubs.push(unsub);
        } else if (typeof net.off === 'function') {
          netUnsubs.push(() => net.off(eventName, handler));
        }
      } catch {
        // Ignore unsupported event names
      }
    };

    const markPeerOnline = (online) => {
      livePeerFlag = Boolean(online);
      if (livePeerFlag) {
        pauseBotImmediately();
      }
    };

    addSub('move', (msg) => {
      if (!msg || typeof msg !== 'object') return;
      markPeerOnline(true);
      const partnerWho = getPartnerWho();
      const rawX = msg.x ?? msg.pose?.x;
      const rawY = msg.y ?? msg.pose?.y;
      if (!Number.isFinite(Number(rawX)) || !Number.isFinite(Number(rawY))) return;
      const rawRoom = msg.roomId ?? msg.pose?.roomId;
      const targetRoom = ROOMS_CATALOG.some((r) => r.id === rawRoom) ? rawRoom : getActiveRoomId();
      const clamped = clampToWalkMesh(targetRoom, rawX, rawY);
      const prevRoom = remoteTarget?.roomId;
      const rawFacing = msg.facing ?? msg.pose?.facing;

      const wasMissing = !remoteTarget;
      remoteTarget = {
        x: clamped.x,
        y: clamped.y,
        facing: rawFacing != null ? normalizeFacing(rawFacing, actors[partnerWho].facing) : null,
        moving: Boolean(msg.moving ?? msg.pose?.moving),
        roomId: targetRoom,
        receivedAt: performance.now(),
      };

      // Snap immediately on first sync or room change to prevent cross-room sliding
      if (wasMissing || (prevRoom && prevRoom !== targetRoom)) {
        actors[partnerWho].x = clamped.x;
        actors[partnerWho].y = clamped.y;
        actors[partnerWho].roomId = targetRoom;
        if (remoteTarget.facing != null) {
          actors[partnerWho].facing = remoteTarget.facing;
        }
      }
    });

    addSub('emote', (msg) => {
      markPeerOnline(true);
      const emoteId = typeof msg === 'string' ? msg : (msg?.emoteId || msg?.id || msg?.emote);
      if (!emoteId) return;
      const rawWho = msg?.who || msg?.role;
      const who = rawWho === 'you' || rawWho === 'her' ? rawWho : getPartnerWho();
      triggerEmote(emoteId, who, { fromRemote: true });
    });

    let lastRemoteCoopStamp = 0;
    const handleRemoteCoop = (msg) => {
      const now = performance.now();
      if (now - lastRemoteCoopStamp < 120) return;
      lastRemoteCoopStamp = now;
      markPeerOnline(true);
      const actionId = typeof msg === 'string'
        ? msg
        : (msg?.actionId || msg?.action || msg?.id || msg?.payload?.actionId || msg?.payload?.action);
      if (!actionId) return;
      triggerCoopAction(actionId, {
        fromRemote: true,
        x: msg?.x ?? msg?.payload?.x,
        y: msg?.y ?? msg?.payload?.y,
      });
    };
    addSub('coop', handleRemoteCoop);
    addSub('coop_action', handleRemoteCoop);
    addSub('coopAction', handleRemoteCoop);

    addSub('chat', (msg) => {
      markPeerOnline(true);
      const text = typeof msg === 'string' ? msg : (msg?.text || msg?.message || '');
      const clean = String(text || '').trim().slice(0, 140);
      if (!clean) return;
      const partnerWho = getPartnerWho();
      showSpeechBubble(partnerWho, clean);
      playSoundCue('chat', partnerWho);
      onChatReceived?.({
        from: partnerWho,
        who: partnerWho,
        name: msg?.name || getDisplayName(partnerWho),
        kind: 'chat',
        text: clean,
        isLocal: false,
        isBot: false,
        ts: msg?.ts || Date.now(),
      });
    });

    addSub('typing', (msg) => {
      markPeerOnline(true);
      const isTyping = typeof msg === 'boolean'
        ? msg
        : Boolean(msg?.typing ?? msg?.isTyping ?? msg?.active);
      setTyping(getPartnerWho(), isTyping);
    });

    const handlePresence = (msg) => {
      if (!msg || typeof msg !== 'object') return;
      const wasOnline = livePeerFlag;
      if (typeof msg.partnerOnline === 'boolean') {
        markPeerOnline(msg.partnerOnline);
      } else if (typeof msg.peerConnected === 'boolean') {
        markPeerOnline(msg.peerConnected);
      } else if (typeof msg.online === 'boolean') {
        markPeerOnline(msg.online);
      } else if (Number.isFinite(msg.peerCount)) {
        markPeerOnline(msg.peerCount > 1);
      } else if (Number.isFinite(msg.peers)) {
        markPeerOnline(msg.peers > 0);
      }
      if (livePeerFlag) {
        const partnerWho = getPartnerWho();
        actors[partnerWho].roomId = msg.roomId || actors[partnerWho].roomId || getActiveRoomId();
        syncSvgActors(true);
        if (!wasOnline) {
          emitNetMove(getMyWho(), true);
        }
      } else if (wasOnline) {
        remoteTarget = null;
      }
    };
    addSub('presence', handlePresence);
    addSub('status', handlePresence);
    addSub('peer_join', () => {
      markPeerOnline(true);
      emitNetMove(getMyWho(), true);
    });
    addSub('peer-join', () => {
      markPeerOnline(true);
      emitNetMove(getMyWho(), true);
    });
    addSub('peer_leave', () => {
      markPeerOnline(false);
      remoteTarget = null;
    });
    addSub('peer-leave', () => {
      markPeerOnline(false);
      remoteTarget = null;
    });
    addSub('disconnected', () => {
      markPeerOnline(false);
      remoteTarget = null;
    });
  }

  /* ------------------------------------------------------------------------
     Lifecycle (Start / Sync / Destroy)
     ------------------------------------------------------------------------ */

  let stageListenersBound = false;

  function bindStageListeners() {
    const stage = resolveStageEl();
    if (!stage || stageListenersBound) return;
    stageListenersBound = true;
    stage.addEventListener('pointerdown', handleStagePointerDown);

    // Observe SVG swaps from renderRoomDiorama so transforms apply immediately with zero jump
    if (typeof MutationObserver !== 'undefined') {
      stageObserver = new MutationObserver(() => {
        cachedSvg = null;
        actorDom.you.el = null;
        actorDom.her.el = null;
        syncSvgActors(true);
      });
      stageObserver.observe(stage, { childList: true });
    }
  }

  function start() {
    if (running || destroyed) return;
    running = true;
    lastFrameMs = performance.now();

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      bindStageListeners();
      ensureOverlayLayer();
      window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
      window.addEventListener('pointerup', handleWindowPointerUp, { passive: true });
      window.addEventListener('pointercancel', handleWindowPointerUp, { passive: true });
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      window.addEventListener('blur', handleWindowBlur);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      document.addEventListener('input', handleDocumentInput);
    }

    subscribeNet();
    syncStateActorsMirror();
    syncSvgActors(true);

    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(stepFrame);
    }
  }

  function syncRoomDom() {
    bindStageListeners();
    ensureOverlayLayer();
    cachedSvg = null;
    actorDom.you.el = null;
    actorDom.her.el = null;
    syncSvgActors(true);
    updateOverlayPositions(performance.now());
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;

    if (rafId != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    pauseBotImmediately();
    clearPressedKeys();

    for (const id of managedTimeouts) {
      clearTimeout(id);
    }
    managedTimeouts.clear();

    for (const unsub of netUnsubs) {
      try {
        unsub();
      } catch {
        // Ignore teardown errors
      }
    }
    netUnsubs.length = 0;

    for (const p of activeProjectiles) {
      p.el?.remove?.();
    }
    activeProjectiles.length = 0;

    if (stageObserver) {
      stageObserver.disconnect();
      stageObserver = null;
    }

    if (stageEl && stageListenersBound) {
      stageEl.removeEventListener('pointerdown', handleStagePointerDown);
      stageListenersBound = false;
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('input', handleDocumentInput);
    }
  }

  // Auto-start cleanly on creation; calling start() again is a safe no-op
  start();

  return {
    actors,
    getActors() {
      return actors;
    },
    start,
    stop: destroy,
    destroy,
    syncRoomDom,
    onRoomRendered: syncRoomDom,
    setRoom(roomId) {
      applyRoomTransition(roomId);
      onRequestRoomRender?.();
    },
    walkTo,
    triggerEmote,
    triggerCoopAction,
    comeHereAndHug,
    sendChat,
    showSpeechBubble,
    setTyping,
    notifyLocalTyping,
    setPeerConnected(connected) {
      livePeerFlag = Boolean(connected);
      if (livePeerFlag) {
        pauseBotImmediately();
      }
    },
    setPartnerBotEnabled(enabled) {
      const st = safeGetState();
      if (st && typeof st === 'object') {
        st.partnerBotEnabled = Boolean(enabled);
        st.botEnabled = Boolean(enabled);
      }
      if (!enabled) {
        pauseBotImmediately();
      }
    },
    isInProximity,
    getDistance,
    clampToWalkMesh,
  };
}
