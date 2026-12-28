// Honeycrumb Nook: 60fps Free-Walk Avatar, Emotes, Overhead Chat, Co-Op Duets & Companion Bot
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

import {
  EMOTES,
  COOP_ACTIONS,
  ROOMS_CATALOG,
  TRAVEL_DESTINATIONS,
  FURNITURE_GAME_LINKS,
  HUMAN_GREETINGS,
  ECONOMY_CONFIG,
  getRoomConfig,
  getDestinationConfig,
  isDestinationId,
} from './catalog.js';
import { renderAvatarFaceInner, renderChibiAvatar } from './art-avatars.js';

const INK = '#4A352A';
const WALK_SPEED = 115; // px per second in 400x440 room space
const BOT_STROLL_SPEED = 74;
const BOT_HUG_SPEED = 104;
const PROXIMITY_RADIUS = 78;
const COOP_COIN_COOLDOWN_MS = 12000;
const MOVE_SEND_INTERVAL_MS = 33;
const FLOOR_CLICK_MIN_Y = 244;

const DEFAULT_WALK_BOUNDS = {
  minX: 46,
  maxX: 356,
  minY: 256,
  maxY: 426,
};

const DUET_POSE_IDS = new Set([
  'hug',
  'boop',
  'highfive',
  'dance',
  'tea',
  'kiss',
  'sway',
  'celebrate',
]);

// Wall-safe rectangular and tier-aware elliptical obstacles per room
const ROOM_OBSTACLES = {
  bakery: [
    // Cafe counter
    { type: 'rect', x1: 0, y1: 230, x2: 176, y2: 332 },
    // Baking hearth
    { type: 'rect', x1: 278, y1: 230, x2: 400, y2: 276 },
    // Grounded Floor-Standing Vintage Jukebox
    { type: 'rect', x1: 24, y1: 326, x2: 92, y2: 402 },
    // Center lounge furniture (when spot_lounge tier >= 1)
    { type: 'rect', x1: 174, y1: 318, x2: 356, y2: 374, spotId: 'spot_lounge', minTier: 1 },
    // Center lounge floor pouf & tray (when spot_lounge tier === 0)
    { cx: 256, cy: 356, rx: 34, ry: 18, spotId: 'spot_lounge', maxTier: 0 },
  ],
  garden: [
    // Back-left porch swing
    { type: 'rect', x1: 0, y1: 230, x2: 192, y2: 274 },
    // Right-side lily & duckling pond
    { type: 'rect', x1: 246, y1: 238, x2: 400, y2: 328 },
    // Grounded Vintage Garden Gramophone
    { type: 'rect', x1: 24, y1: 314, x2: 88, y2: 374 },
    // Patio picnic area (when patio_picnic tier >= 1)
    { type: 'rect', x1: 66, y1: 342, x2: 250, y2: 410, spotId: 'patio_picnic', minTier: 1 },
    // Picnic basket (when patio_picnic tier === 0)
    { cx: 114, cy: 368, rx: 24, ry: 14, spotId: 'patio_picnic', maxTier: 0 },
  ],
  loft: [
    // Left plushie bookcase
    { type: 'rect', x1: 0, y1: 230, x2: 134, y2: 262 },
    // Right vinyl & projector crate
    { type: 'rect', x1: 278, y1: 230, x2: 400, y2: 264 },
    // Foreground bed
    { type: 'rect', x1: 150, y1: 336, x2: 340, y2: 406 },
  ],
  dest_paris: [
    { type: 'rect', x1: 24, y1: 242, x2: 146, y2: 326 },
    { type: 'rect', x1: 204, y1: 300, x2: 352, y2: 358 },
  ],
  dest_beach: [
    { type: 'rect', x1: 24, y1: 242, x2: 146, y2: 326 },
    { type: 'rect', x1: 204, y1: 300, x2: 352, y2: 358 },
    { cx: 200, cy: 274, rx: 32, ry: 18 },
  ],
  dest_kyoto: [
    { type: 'rect', x1: 24, y1: 242, x2: 146, y2: 326 },
    { type: 'rect', x1: 204, y1: 300, x2: 352, y2: 358 },
  ],
  dest_alps: [
    { type: 'rect', x1: 248, y1: 242, x2: 368, y2: 326 },
    { type: 'rect', x1: 54, y1: 300, x2: 196, y2: 358 },
    { cx: 200, cy: 272, rx: 24, ry: 16 },
  ],
  dest_santorini: [
    { type: 'rect', x1: 24, y1: 242, x2: 146, y2: 326 },
    { type: 'rect', x1: 204, y1: 300, x2: 352, y2: 358 },
    { cx: 200, cy: 268, rx: 28, ry: 16 },
  ],
  dest_aurora: [
    { type: 'rect', x1: 248, y1: 242, x2: 368, y2: 326 },
    { type: 'rect', x1: 54, y1: 300, x2: 196, y2: 358 },
    { cx: 200, cy: 272, rx: 24, ry: 16 },
  ],
  dest_venice: [
    { type: 'rect', x1: 24, y1: 242, x2: 146, y2: 326 },
    { type: 'rect', x1: 204, y1: 300, x2: 352, y2: 358 },
    { cx: 200, cy: 270, rx: 24, ry: 16 },
  ],
  dest_seoul: [
    { type: 'rect', x1: 24, y1: 242, x2: 146, y2: 326 },
    { type: 'rect', x1: 204, y1: 300, x2: 352, y2: 358 },
    { cx: 200, cy: 270, rx: 24, ry: 16 },
  ],
  dest_tuscany: [
    { type: 'rect', x1: 248, y1: 242, x2: 368, y2: 326 },
    { type: 'rect', x1: 54, y1: 300, x2: 196, y2: 358 },
    { cx: 200, cy: 272, rx: 26, ry: 16 },
  ],
  dest_maldives: [
    { type: 'rect', x1: 24, y1: 242, x2: 146, y2: 326 },
    { type: 'rect', x1: 204, y1: 300, x2: 352, y2: 358 },
    { cx: 200, cy: 270, rx: 24, ry: 16 },
  ],
};

export function getRoomSeats(roomId, state) {
  const tier = (spotId) => Number(state?.spots?.[spotId]?.activeTier ?? state?.spots?.[spotId]?.tier ?? 0);
  if (roomId === 'dest_paris') {
    return {
      seat_paris_bistro: {
        id: 'seat_paris_bistro', label: 'Paris Bistro Loveseat', roomId: 'dest_paris', depthY: 364, scale: 0.6,
        approach: { x: 236, y: 394 },
        slots: [{ x: 250, y: 332, facing: 1 }, { x: 306, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_beach') {
    return {
      seat_beach_cabana: {
        id: 'seat_beach_cabana', label: 'Beach Cabana Lounger', roomId: 'dest_beach', depthY: 364, scale: 0.6,
        approach: { x: 236, y: 394 },
        slots: [{ x: 250, y: 332, facing: 1 }, { x: 306, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_kyoto') {
    return {
      seat_kyoto_teahouse: {
        id: 'seat_kyoto_teahouse', label: 'Kyoto Tea Bench', roomId: 'dest_kyoto', depthY: 364, scale: 0.6,
        approach: { x: 236, y: 394 },
        slots: [{ x: 250, y: 332, facing: 1 }, { x: 306, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_alps') {
    return {
      seat_alps_hearth: {
        id: 'seat_alps_hearth', label: 'Alps Hearth Bench', roomId: 'dest_alps', depthY: 364, scale: 0.6,
        approach: { x: 164, y: 394 },
        slots: [{ x: 96, y: 332, facing: 1 }, { x: 152, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_santorini') {
    return {
      seat_santorini_terrace: {
        id: 'seat_santorini_terrace', label: 'Santorini Sunset Bench', roomId: 'dest_santorini', depthY: 364, scale: 0.6,
        approach: { x: 236, y: 394 },
        slots: [{ x: 250, y: 332, facing: 1 }, { x: 306, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_aurora') {
    return {
      seat_aurora_igloo: {
        id: 'seat_aurora_igloo', label: 'Aurora Stargazer Lounger', roomId: 'dest_aurora', depthY: 364, scale: 0.6,
        approach: { x: 164, y: 394 },
        slots: [{ x: 96, y: 332, facing: 1 }, { x: 152, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_venice') {
    return {
      seat_venice_pier: {
        id: 'seat_venice_pier', label: 'Velvet Pier Bench', roomId: 'dest_venice', depthY: 364, scale: 0.6,
        approach: { x: 236, y: 394 },
        slots: [{ x: 250, y: 332, facing: 1 }, { x: 306, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_seoul') {
    return {
      seat_seoul_pocha: {
        id: 'seat_seoul_pocha', label: 'Wood Pocha Bench', roomId: 'dest_seoul', depthY: 364, scale: 0.6,
        approach: { x: 236, y: 394 },
        slots: [{ x: 250, y: 332, facing: 1 }, { x: 306, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_tuscany') {
    return {
      seat_tuscany_vine: {
        id: 'seat_tuscany_vine', label: 'Olive-Wood Settee', roomId: 'dest_tuscany', depthY: 364, scale: 0.6,
        approach: { x: 164, y: 394 },
        slots: [{ x: 96, y: 332, facing: 1 }, { x: 152, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_maldives') {
    return {
      seat_maldives_net: {
        id: 'seat_maldives_net', label: 'Overwater Net Daybed', roomId: 'dest_maldives', depthY: 364, scale: 0.6,
        approach: { x: 236, y: 394 },
        slots: [{ x: 250, y: 332, facing: 1 }, { x: 306, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'garden') {
    const picTier = tier('patio_picnic');
    return {
      seat_garden_swing: {
        id: 'seat_garden_swing',
        label: 'Garden Swing',
        roomId: 'garden',
        depthY: 272,
        scale: 0.56,
        approach: { x: 116, y: 288 },
        slots: [
          { x: 86, y: 238, facing: 1 },
          { x: 142, y: 238, facing: -1 },
        ],
      },
      seat_garden_picnic: {
        id: 'seat_garden_picnic',
        label: picTier === 0 ? 'Picnic Blanket' : 'Garden Tea Table',
        roomId: 'garden',
        depthY: picTier === 0 ? 378 : 400,
        scale: 0.59,
        approach: { x: 158, y: 332 },
        slots: picTier === 0
          ? [{ x: 146, y: 374, facing: 1 }, { x: 204, y: 374, facing: -1 }]
          : [{ x: 92, y: 376, facing: 1 }, { x: 224, y: 376, facing: -1 }],
      },
    };
  }
  if (roomId === 'loft') {
    const bedTier = tier('loft_bed');
    return {
      seat_loft_bed: {
        id: 'seat_loft_bed',
        label: 'Cloud Bed',
        roomId: 'loft',
        depthY: bedTier === 0 ? 360 : 398,
        scale: 0.60,
        approach: { x: 134, y: 372 },
        slots: [
          { x: 210, y: 356, facing: 1 },
          { x: 278, y: 356, facing: -1 },
        ],
      },
      seat_loft_window: {
        id: 'seat_loft_window',
        label: 'Skylight Sill',
        roomId: 'loft',
        depthY: 170,
        scale: 0.54,
        approach: { x: 204, y: 266 },
        slots: [
          { x: 172, y: 168, facing: 1 },
          { x: 236, y: 168, facing: -1 },
        ],
      },
    };
  }
  const lngTier = tier('spot_lounge');
  const lngDepth = lngTier === 0 ? 360 : lngTier === 1 ? 369 : lngTier === 2 ? 373 : 377;
  return {
    seat_bakery_window: {
      id: 'seat_bakery_window',
      label: 'Window Bench',
      roomId: 'bakery',
      depthY: 236,
      scale: 0.56,
      approach: { x: 214, y: 262 },
      slots: [
        { x: 184, y: 212, facing: 1 },
        { x: 244, y: 212, facing: -1 },
      ],
    },
    seat_bakery_lounge: {
      id: 'seat_bakery_lounge',
      label: lngTier === 0 ? 'Floor Poufs' : 'Cozy Lounge',
      roomId: 'bakery',
      depthY: lngDepth,
      scale: 0.60,
      approach: { x: 234, y: 392 },
      slots: lngTier === 0
        ? [{ x: 211, y: 344, facing: 1 }, { x: 299, y: 346, facing: -1 }]
        : [{ x: 208, y: 344, facing: 1 }, { x: 286, y: 344, facing: -1 }],
    },
  };
}

// Cozy default spawn spots per room
const ROOM_SPAWNS = {
  bakery: {
    you: { x: 116, y: 374, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
  garden: {
    you: { x: 270, y: 358, facing: 1 },
    her: { x: 334, y: 374, facing: -1 },
  },
  loft: {
    you: { x: 76, y: 324, facing: 1 },
    her: { x: 120, y: 374, facing: -1 },
  },
  dest_paris: {
    you: { x: 148, y: 382, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
  dest_beach: {
    you: { x: 148, y: 382, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
  dest_kyoto: {
    you: { x: 148, y: 382, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
  dest_alps: {
    you: { x: 214, y: 382, facing: -1 },
    her: { x: 270, y: 386, facing: -1 },
  },
  dest_santorini: {
    you: { x: 148, y: 382, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
  dest_aurora: {
    you: { x: 214, y: 382, facing: -1 },
    her: { x: 270, y: 386, facing: -1 },
  },
  dest_venice: {
    you: { x: 148, y: 382, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
  dest_seoul: {
    you: { x: 148, y: 382, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
  dest_tuscany: {
    you: { x: 214, y: 382, facing: -1 },
    her: { x: 270, y: 386, facing: -1 },
  },
  dest_maldives: {
    you: { x: 148, y: 382, facing: 1 },
    her: { x: 204, y: 386, facing: -1 },
  },
};

// Gentle stroll waypoints per room for the solo Partner Companion Bot
const BOT_WAYPOINTS = {
  bakery: [
    { x: 196, y: 290 },
    { x: 254, y: 292 },
    { x: 96, y: 356 },
    { x: 148, y: 384 },
    { x: 232, y: 388 },
    { x: 312, y: 390 },
    { x: 102, y: 386 },
  ],
  garden: [
    { x: 96, y: 296 },
    { x: 166, y: 298 },
    { x: 224, y: 312 },
    { x: 274, y: 346 },
    { x: 328, y: 360 },
    { x: 286, y: 388 },
    { x: 338, y: 392 },
  ],
  loft: [
    { x: 78, y: 286 },
    { x: 120, y: 304 },
    { x: 76, y: 350 },
    { x: 116, y: 384 },
    { x: 206, y: 296 },
    { x: 286, y: 296 },
    { x: 344, y: 308 },
  ],
  dest_paris: [{ x: 162, y: 368 }, { x: 206, y: 392 }, { x: 148, y: 404 }, { x: 256, y: 396 }],
  dest_beach: [{ x: 162, y: 368 }, { x: 206, y: 392 }, { x: 148, y: 404 }, { x: 256, y: 396 }],
  dest_kyoto: [{ x: 162, y: 368 }, { x: 206, y: 392 }, { x: 148, y: 404 }, { x: 256, y: 396 }],
  dest_alps:  [{ x: 218, y: 368 }, { x: 266, y: 392 }, { x: 196, y: 404 }, { x: 152, y: 396 }],
  dest_santorini: [{ x: 162, y: 368 }, { x: 206, y: 392 }, { x: 148, y: 404 }, { x: 256, y: 396 }],
  dest_aurora:    [{ x: 218, y: 368 }, { x: 266, y: 392 }, { x: 196, y: 404 }, { x: 152, y: 396 }],
  dest_venice:    [{ x: 162, y: 368 }, { x: 206, y: 392 }, { x: 148, y: 404 }, { x: 256, y: 396 }],
  dest_seoul:     [{ x: 162, y: 368 }, { x: 206, y: 392 }, { x: 148, y: 404 }, { x: 256, y: 396 }],
  dest_tuscany:   [{ x: 218, y: 368 }, { x: 266, y: 392 }, { x: 196, y: 404 }, { x: 152, y: 396 }],
  dest_maldives:  [{ x: 162, y: 368 }, { x: 206, y: 392 }, { x: 148, y: 404 }, { x: 256, y: 396 }],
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
  hug:           { spacing: 42, duration: 2400, expression: 'blush',     burst: 'hearts' },
  hold_hands:    { spacing: 36, duration: 1600, expression: 'blush',     burst: 'hearts' },
  cheek_kiss:    { spacing: 38, duration: 2500, expression: 'blush',     burst: 'hearts' },
  forehead_boop: { spacing: 36, duration: 2400, expression: 'blush',     burst: 'sparkles' },
  cuddle_sit:    { spacing: 40, duration: 2800, expression: 'blush',     burst: 'hearts' },
  slow_dance:    { spacing: 46, duration: 3200, expression: 'happy',     burst: 'music' },
  couple_selfie: { spacing: 44, duration: 2200, expression: 'celebrate', burst: 'sparkles' },
  boop:          { spacing: 44, duration: 2100, expression: 'happy',     burst: 'sparkles' },
  high_five:     { spacing: 48, duration: 2000, expression: 'celebrate', burst: 'sparkles' },
  happy_dance:   { spacing: 58, duration: 2600, expression: 'celebrate', burst: 'music' },
  share_tea:     { spacing: 54, duration: 2500, expression: 'happy',     burst: 'tea' },
};

const SELF_STROLL_QUIPS = [
  'Ooh, let us peek over here!',
  'Stretching my paws for a quick stroll.',
  'This corner feels extra sunny!',
  'Taking the cozy scenic route!',
  'Just checking the floorboards.',
];

const PARTNER_GREET_QUIPS = [
  'Hey you! Walking right over?',
  'Good to see you close by!',
  'Come grab a cozy spot with me!',
  'My favorite human just tapped!',
  'Hi hi! Want to share tea?',
];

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

const FUNNY_FACE_BOT_REPLIES = {
  face_smug_gremlin: 'face_dramatic_shock',
  face_cool_shades: 'face_shy_swirl',
  face_derpy_blep: 'face_cheeky_cat',
  face_dramatic_shock: 'face_smug_gremlin',
  face_shy_swirl: 'face_cool_shades',
  face_cheeky_cat: 'face_derpy_blep',
  face_tiny_uwu: 'face_shy_swirl',
  face_sleepy_drool: 'face_dramatic_shock',
  face_grumpy_pout: 'face_derpy_blep',
  face_kissy_blush: 'face_heart_eyes',
  face_heart_eyes: 'face_kissy_blush',
  face_sun_grin: 'face_cool_shades',
};

const NON_WALK_FLOOR_ACTIONS = new Set([
  'open-note',
  'tap-treat',
  'select-spot',
  'tap-pet',
  'pet-animal',
  'tap-gift',
  'tap-counter-gift',
  'open-gift',
  'open-drawer',
  'coop-action',
  'emote',
  'sit-seat',
  'stand-up',
  'room-prop',
  'tap-jukebox',
  'open-question-jar',
  'open-calendar',
  'furniture-game',
  'snap-travel-polaroid',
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
  const dest = isDestinationId(roomId) ? getDestinationConfig(roomId) : null;
  const room = dest || getRoomConfig(roomId);
  const b = room?.walkBounds || DEFAULT_WALK_BOUNDS;
  return {
    minX: Math.max(DEFAULT_WALK_BOUNDS.minX, Number.isFinite(b.minX) ? b.minX : DEFAULT_WALK_BOUNDS.minX),
    maxX: Math.min(DEFAULT_WALK_BOUNDS.maxX, Number.isFinite(b.maxX) ? b.maxX : DEFAULT_WALK_BOUNDS.maxX),
    minY: Math.max(DEFAULT_WALK_BOUNDS.minY, Number.isFinite(b.minY) ? b.minY : DEFAULT_WALK_BOUNDS.minY),
    maxY: Math.min(DEFAULT_WALK_BOUNDS.maxY, Number.isFinite(b.maxY) ? b.maxY : DEFAULT_WALK_BOUNDS.maxY),
  };
}

function resolveSpotTier(stateOrTiers, spotId) {
  if (!spotId) return 0;
  if (stateOrTiers == null) {
    // Default to safe tier 1 so avatars never spawn inside upgraded furniture
    return 1;
  }
  const tier =
    stateOrTiers?.spots?.[spotId]?.activeTier ??
    stateOrTiers?.spots?.[spotId]?.tier ??
    stateOrTiers?.[spotId];
  return Number.isFinite(Number(tier)) ? Number(tier) : 0;
}

function isObstacleActive(obs, stateOrTiers) {
  if (!obs || !obs.spotId) return true;
  const tier = resolveSpotTier(stateOrTiers, obs.spotId);
  if (Number.isFinite(obs.minTier) && tier < obs.minTier) return false;
  if (Number.isFinite(obs.maxTier) && tier > obs.maxTier) return false;
  return true;
}

export function clampToWalkMesh(roomId, x, y, stateOrTiers = null) {
  const validRoomId = (ROOMS_CATALOG.some((r) => r.id === roomId) || isDestinationId(roomId)) ? roomId : 'bakery';
  const bounds = getClampedRoomBounds(validRoomId);
  const obstacles = ROOM_OBSTACLES[validRoomId] || ROOM_OBSTACLES.bakery;

  let px = Number.isFinite(Number(x)) ? Number(x) : 200;
  let py = Number.isFinite(Number(y)) ? Number(y) : 340;

  // Initial floor clamp
  px = Math.max(bounds.minX, Math.min(bounds.maxX, px));
  py = Math.max(bounds.minY, Math.min(bounds.maxY, py));

  // Two projection passes handle overlapping obstacles without corner traps
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < obstacles.length; i += 1) {
      const obs = obstacles[i];
      if (!isObstacleActive(obs, stateOrTiers)) continue;

      if (obs.type === 'rect') {
        if (px > obs.x1 && px < obs.x2 && py > obs.y1 && py < obs.y2) {
          const candidates = [];
          if (obs.x1 >= bounds.minX) candidates.push({ x: obs.x1, y: py, d: px - obs.x1 });
          if (obs.x2 <= bounds.maxX) candidates.push({ x: obs.x2, y: py, d: obs.x2 - px });
          if (obs.y1 >= bounds.minY) candidates.push({ x: px, y: obs.y1, d: py - obs.y1 });
          if (obs.y2 <= bounds.maxY) candidates.push({ x: px, y: obs.y2, d: obs.y2 - py });
          if (candidates.length > 0) {
            candidates.sort((a, b) => a.d - b.d);
            px = candidates[0].x;
            py = candidates[0].y;
          }
        }
      } else {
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
    }

    px = Math.max(bounds.minX, Math.min(bounds.maxX, px));
    py = Math.max(bounds.minY, Math.min(bounds.maxY, py));
  }

  return { x: px, y: py };
}

export function sortDepthStage(svg) {
  if (!svg) return;
  let container = svg.querySelector('#room-depth-stage');
  if (!container) {
    const firstActor = svg.querySelector('[data-avatar-actor]');
    container = firstActor ? firstActor.parentNode : null;
  }
  if (!container || !container.children) return;

  const items = [];
  for (let i = 0; i < container.children.length; i += 1) {
    const child = container.children[i];
    const rawY = child.getAttribute?.('data-depth-y');
    if (rawY != null && rawY !== '') {
      items.push({ el: child, y: Number(rawY) || 0, origIdx: i });
    }
  }
  if (items.length < 2) return;

  let inOrder = true;
  for (let i = 1; i < items.length; i += 1) {
    if (items[i].y < items[i - 1].y) {
      inOrder = false;
      break;
    }
  }
  if (inOrder) return;

  const sorted = items.slice().sort((a, b) => (a.y - b.y) || (a.origIdx - b.origIdx));
  const anchor = items[items.length - 1].el.nextSibling;

  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const node = sorted[i].el;
    const ref = i === sorted.length - 1 ? anchor : sorted[i + 1].el;
    if (node.nextSibling === ref) continue;
    if (typeof container.moveBefore === 'function') {
      try {
        container.moveBefore(node, ref);
        continue;
      } catch {
        // Fallback to insertBefore below
      }
    }
    container.insertBefore(node, ref);
  }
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
      0% { opacity: 0; transform: translate3d(-50%, calc(-100% + 8px), 0) scale(0.48); }
      18% { opacity: 1; transform: translate3d(-50%, calc(-100% - 2px), 0) scale(1.08); }
      32% { opacity: 1; transform: translate3d(-50%, calc(-100% - 4px), 0) scale(1); }
      82% { opacity: 1; transform: translate3d(-50%, calc(-100% - 8px), 0) scale(1); }
      100% { opacity: 0; transform: translate3d(-50%, calc(-100% - 14px), 0) scale(0.88); }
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
    @keyframes hc-coop-foot-dust {
      0% { opacity: 0.72; transform: translate(-50%, -50%) scale(0.55); }
      45% { opacity: 0.62; transform: translate(-50%, -50%) translate(var(--dx, 0px), -5px) scale(1.05); }
      100% { opacity: 0; transform: translate(-50%, -50%) translate(calc(var(--dx, 0px) * 1.6), -11px) scale(1.45); }
    }
    @keyframes hc-coop-nudge-ring {
      0% { opacity: 0.92; transform: translate(-50%, -50%) scale(0.28); }
      55% { opacity: 0.58; transform: translate(-50%, -50%) scale(1.08); }
      100% { opacity: 0; transform: translate(-50%, -50%) scale(1.62); }
    }
    @keyframes hc-coop-nudge-label {
      0% { opacity: 0; transform: translate(-50%, -50%) translateY(6px) scale(0.75); }
      20% { opacity: 1; transform: translate(-50%, -50%) translateY(-4px) scale(1.04); }
      78% { opacity: 1; transform: translate(-50%, -50%) translateY(-10px) scale(1); }
      100% { opacity: 0; transform: translate(-50%, -50%) translateY(-20px) scale(0.92); }
    }
    @keyframes hc-coop-pose-hug {
      0%, 100% { transform: translateY(0px) scale(1); }
      35% { transform: translateY(-2.5px) scale(1.04, 0.97); }
      65% { transform: translateY(-1.5px) scale(1.03, 0.98); }
    }
    @keyframes hc-coop-pose-dance {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      25% { transform: translateY(-6px) rotate(-5.5deg); }
      50% { transform: translateY(-1px) rotate(0deg); }
      75% { transform: translateY(-6px) rotate(5.5deg); }
    }
    @keyframes hc-coop-pose-hop {
      0% { transform: translateY(0px) scale(1); }
      35% { transform: translateY(-9px) scale(1.04, 0.96); }
      70% { transform: translateY(0px) scale(0.97, 1.03); }
      100% { transform: translateY(0px) scale(1); }
    }
    @keyframes hc-coop-pose-boop {
      0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
      35% { transform: translateY(-3px) rotate(6deg) scale(1.04, 0.97); }
      68% { transform: translateY(0px) rotate(-3deg) scale(0.99, 1.01); }
    }
    @keyframes hc-coop-pose-highfive {
      0%, 100% { transform: translateY(0px) scale(1, 1); }
      28% { transform: translateY(2px) scale(1.05, 0.94); }
      56% { transform: translateY(-11px) scale(0.96, 1.05); }
      82% { transform: translateY(1px) scale(1.02, 0.98); }
    }
    @keyframes hc-coop-pose-blush-pop {
      0% { transform: translateY(0px) scale(1); }
      30% { transform: translateY(-6px) scale(1.06, 0.96); }
      65% { transform: translateY(0px) scale(0.98, 1.02); }
      100% { transform: translateY(0px) scale(1); }
    }
    @keyframes hc-coop-pose-wave {
      0%, 100% { transform: rotate(0deg) translateY(0px); }
      25% { transform: rotate(-4.5deg) translateY(-2.5px); }
      50% { transform: rotate(4.5deg) translateY(-1px); }
      75% { transform: rotate(-3.5deg) translateY(-2.5px); }
    }
    @keyframes hc-coop-pose-blush {
      0%, 100% { transform: translateY(0px) scale(1); }
      45% { transform: translateY(-2px) scale(1.03, 0.97); }
      75% { transform: translateY(0px) rotate(2deg); }
    }
    @keyframes hc-coop-pose-sway {
      0%, 100% { transform: rotate(0deg) translateY(0px); }
      25% { transform: rotate(-3.5deg) translateY(0.5px); }
      75% { transform: rotate(3.5deg) translateY(0.5px); }
    }
    @keyframes hc-coop-pose-tilt {
      0%, 100% { transform: rotate(0deg) translateY(0px); }
      30%, 70% { transform: rotate(7deg) translateY(-2px); }
    }
    @keyframes hc-coop-pose-kiss {
      0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
      38% { transform: translateY(-4px) rotate(5deg) scale(1.04, 0.97); }
      72% { transform: translateY(-1px) rotate(2deg) scale(1.01, 0.99); }
    }
    @keyframes hc-coop-pose-tea {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-2.2px) rotate(3.4deg); }
    }
    @keyframes hc-coop-pose-celebrate {
      0%, 100% { transform: translateY(0px) scale(1, 1) rotate(0deg); }
      25% { transform: translateY(-10px) scale(0.95, 1.06) rotate(-5deg); }
      50% { transform: translateY(0px) scale(1.04, 0.96) rotate(0deg); }
      75% { transform: translateY(-10px) scale(0.95, 1.06) rotate(5deg); }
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
    .coop-actor.is-pose-hug .coop-actor-motion {
      animation: hc-coop-pose-hug 0.85s ease-in-out infinite;
    }
    .coop-actor.is-pose-dance .coop-actor-motion {
      animation: hc-coop-pose-dance 0.54s ease-in-out infinite;
    }
    .coop-actor.is-pose-hop .coop-actor-motion {
      animation: hc-coop-pose-hop 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
    }
    .coop-actor.is-pose-boop .coop-actor-motion {
      animation: hc-coop-pose-boop 0.62s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
    }
    .coop-actor.is-pose-highfive .coop-actor-motion {
      animation: hc-coop-pose-highfive 0.72s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
    }
    .coop-actor.is-pose-blush_pop .coop-actor-motion {
      animation: hc-coop-pose-blush-pop 0.68s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
    }
    .coop-actor.is-pose-wave .coop-actor-motion {
      animation: hc-coop-pose-wave 0.68s ease-in-out 2;
    }
    .coop-actor.is-pose-blush .coop-actor-motion {
      animation: hc-coop-pose-blush 0.9s ease-in-out 2;
    }
    .coop-actor.is-pose-sway .coop-actor-motion {
      animation: hc-coop-pose-sway 1.4s ease-in-out infinite;
    }
    .coop-actor.is-pose-tilt .coop-actor-motion {
      animation: hc-coop-pose-tilt 0.9s ease-in-out 1;
    }
    .coop-actor.is-pose-kiss .coop-actor-motion {
      animation: hc-coop-pose-kiss 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 1;
    }
    .coop-actor.is-pose-tea .coop-actor-motion {
      animation: hc-coop-pose-tea 1.5s ease-in-out infinite;
    }
    .coop-actor.is-pose-celebrate .coop-actor-motion {
      animation: hc-coop-pose-celebrate 0.72s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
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
      max-width: min(198px, calc(100vw - 32px));
      padding: 6px 12px 7px;
      border-radius: 16px;
      border: 2.5px solid #3B2820;
      background: #FFF9EE;
      color: #3B2820;
      font-family: var(--font-body, 'Nunito', system-ui, sans-serif);
      font-size: 11.5px;
      font-weight: 800;
      line-height: 1.26;
      text-align: center;
      word-wrap: break-word;
      box-shadow: 3px 3px 0 #3B2820;
      pointer-events: none;
      transform-origin: center bottom;
      animation: hc-coop-bubble-in 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) both;
      z-index: 22;
    }
    :where(.coop-speech-bubble)::before {
      content: '';
      position: absolute;
      left: calc(50% + var(--tail-shift, 0px));
      bottom: -11px;
      width: 0;
      height: 0;
      border-left: 7px solid transparent;
      border-right: 7px solid transparent;
      border-top: 11px solid #3B2820;
      transform: translateX(-50%);
      pointer-events: none;
    }
    :where(.coop-speech-bubble)::after {
      content: '';
      position: absolute;
      left: calc(50% + var(--tail-shift, 0px));
      bottom: -7px;
      width: 0;
      height: 0;
      border-left: 5px solid transparent;
      border-right: 5px solid transparent;
      border-top: 8.5px solid #FFF9EE;
      transform: translateX(-50%);
      pointer-events: none;
    }

    :where(.coop-typing-bubble) {
      position: absolute;
      left: 0;
      top: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      max-width: min(198px, calc(100vw - 32px));
      padding: 7px 11px;
      border-radius: 16px;
      border: 2.5px solid #3B2820;
      background: #FFF9EE;
      box-shadow: 3px 3px 0 #3B2820;
      pointer-events: none;
      z-index: 21;
    }
    :where(.coop-typing-bubble)::before {
      content: '';
      position: absolute;
      left: 50%;
      bottom: -10px;
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 10px solid #3B2820;
      transform: translateX(-50%);
      pointer-events: none;
    }
    :where(.coop-typing-bubble)::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: -6.5px;
      width: 0;
      height: 0;
      border-left: 4.2px solid transparent;
      border-right: 4.2px solid transparent;
      border-top: 7.5px solid #FFF9EE;
      transform: translateX(-50%);
      pointer-events: none;
    }
    :where(.coop-typing-dot) {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
      background: #3B2820;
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
      gap: 5px;
      max-width: min(198px, calc(100vw - 32px));
      padding: 5px 10px 5px 8px;
      border-radius: 16px;
      border: 2.5px solid #3B2820;
      background: #FFF9EE;
      color: #3B2820;
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 11.5px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 3px 3px 0 #3B2820;
      pointer-events: none;
      animation: hc-coop-emote-rise 2.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      z-index: 24;
    }
    :where(.coop-emote-sticker)::before {
      content: '';
      position: absolute;
      left: 50%;
      bottom: -10px;
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 10px solid #3B2820;
      transform: translateX(-50%);
      pointer-events: none;
    }
    :where(.coop-emote-sticker)::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: -6.5px;
      width: 0;
      height: 0;
      border-left: 4.2px solid transparent;
      border-right: 4.2px solid transparent;
      border-top: 7.5px solid #FFF9EE;
      transform: translateX(-50%);
      pointer-events: none;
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

    :where(.coop-foot-dust) {
      position: absolute;
      left: 0;
      top: 0;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #FFF6E6;
      border: 1px solid rgba(74, 53, 42, 0.18);
      pointer-events: none;
      z-index: 17;
      animation: hc-coop-foot-dust 0.48s ease-out forwards;
    }

    :where(.coop-nudge-wave) {
      position: absolute;
      left: 0;
      top: 0;
      width: 1px;
      height: 1px;
      pointer-events: none;
      z-index: 25;
    }
    :where(.coop-nudge-ring) {
      position: absolute;
      left: 0;
      top: 0;
      width: 140px;
      height: 140px;
      border-radius: 50%;
      border: 3px solid #F497A6;
      background: radial-gradient(circle, rgba(255, 224, 232, 0.42) 0%, rgba(255, 244, 220, 0.16) 55%, rgba(255, 244, 220, 0) 72%);
      animation: hc-coop-nudge-ring 1.25s cubic-bezier(0.22, 0.85, 0.36, 1) forwards;
    }
    :where(.coop-nudge-ring--inner) {
      width: 96px;
      height: 96px;
      border-color: #FFE082;
      animation-delay: 0.12s;
    }
    :where(.coop-nudge-pill) {
      position: absolute;
      left: 0;
      top: 0;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 2px solid var(--ink, #4A352A);
      background: #FFF8EC;
      color: var(--ink, #4A352A);
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 0 3px 0 rgba(74, 53, 42, 0.18);
      animation: hc-coop-nudge-label 1.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }

    [data-view="iphone"] .coop-action-pill {
      display: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
      [data-avatar-actor].is-walking > g,
      .coop-actor[class*="is-pose-"] .coop-actor-motion,
      .coop-foot-dust,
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
  if (typeof svg.getScreenCTM === 'function') {
    try {
      const ctm = svg.getScreenCTM();
      if (ctm && typeof ctm.inverse === 'function') {
        const inv = ctm.inverse();
        let pt = null;
        if (typeof DOMPoint === 'function') {
          pt = new DOMPoint(clientX, clientY).matrixTransform(inv);
        } else if (typeof svg.createSVGPoint === 'function') {
          const raw = svg.createSVGPoint();
          raw.x = clientX;
          raw.y = clientY;
          pt = raw.matrixTransform(inv);
        }
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          return { x: pt.x, y: pt.y };
        }
      }
    } catch {
      // Fallback to getBoundingClientRect math below
    }
  }
  const rect = svg.getBoundingClientRect?.();
  if (!rect || rect.width <= 0 || rect.height <= 0) return null;
  const scale = Math.min(rect.width / 400, rect.height / 440) || 1;
  const offsetX = rect.left + (rect.width - 400 * scale) * 0.5;
  const offsetY = rect.top + (rect.height - 440 * scale) * 0.5;
  return {
    x: (clientX - offsetX) / scale,
    y: (clientY - offsetY) / scale,
  };
}

function roomToOverlayPx(svg, overlayEl, rx, ry) {
  if (!overlayEl) return null;
  const overlayRect = overlayEl.getBoundingClientRect?.();
  if (!overlayRect || overlayRect.width <= 0 || overlayRect.height <= 0) return null;

  const width = overlayEl.offsetWidth || overlayRect.width;
  const height = overlayEl.offsetHeight || overlayRect.height;
  const cssScaleX = width > 0 ? overlayRect.width / width : 1;
  const cssScaleY = height > 0 ? overlayRect.height / height : 1;

  if (svg && typeof svg.getScreenCTM === 'function') {
    try {
      const ctm = svg.getScreenCTM();
      if (ctm) {
        let screenPt = null;
        if (typeof DOMPoint === 'function') {
          screenPt = new DOMPoint(rx, ry).matrixTransform(ctm);
        } else if (typeof svg.createSVGPoint === 'function') {
          const raw = svg.createSVGPoint();
          raw.x = rx;
          raw.y = ry;
          screenPt = raw.matrixTransform(ctm);
        }
        if (screenPt && Number.isFinite(screenPt.x) && Number.isFinite(screenPt.y)) {
          return {
            x: (screenPt.x - overlayRect.left) / (cssScaleX || 1),
            y: (screenPt.y - overlayRect.top) / (cssScaleY || 1),
            width,
            height,
          };
        }
      }
    } catch {
      // Fallback to getBoundingClientRect math below
    }
  }

  if (svg) {
    const rect = svg.getBoundingClientRect?.();
    if (rect && rect.width > 0 && rect.height > 0) {
      const scale = Math.min(rect.width / 400, rect.height / 440) || 1;
      const offsetX = rect.left + (rect.width - 400 * scale) * 0.5;
      const offsetY = rect.top + (rect.height - 440 * scale) * 0.5;
      const screenX = offsetX + rx * scale;
      const screenY = offsetY + ry * scale;
      return {
        x: (screenX - overlayRect.left) / (cssScaleX || 1),
        y: (screenY - overlayRect.top) / (cssScaleY || 1),
        width,
        height,
      };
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
    onProximityChange = null,
    onCoupleSelfie = null,
    onHoldHandsChange = null,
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
    const t = st?.travel;
    const destId = t?.activeDestId;
    if (destId && isDestinationId(destId) && !(Number(t?.expiresAt) > 0 && Number(t.expiresAt) <= Date.now())) {
      return destId;
    }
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
      poseSeq: 0,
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
      poseSeq: 0,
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
  let externallyPaused = false;
  let rafId = null;
  let lastFrameMs = 0;
  let lastRenderMs = 0;
  let lastIdleCheckMs = 0;
  let currentRoomId = initialRoom;
  let lastMyWho = getMyWho();
  let lastInProximity = null;

  // Local input state
  const pressedKeys = new Set();
  let walkTarget = null; // { x, y }
  let walkQueue = [];    // array of { x, y }
  let draggingWalk = false;
  let activePointerId = null;
  let pendingAvatarTap = null; // { who, pointerId, startX, startY }
  let lastConsumedStageClickAt = 0;
  let lastDragRippleMs = 0;
  let lastDragRipplePos = null;
  let lastFootstepMs = 0;
  const lastDustMs = { you: 0, her: 0 };
  let localStallMs = 0;
  let botStallMs = 0;
  let strollAngleIdx = 0;
  const lastSelfQuipIdx = { value: -1 };
  const lastPartnerQuipIdx = { value: -1 };

  // Remote partner state & peer detection
  let livePeerFlag = false;
  let remoteTarget = null; // { x, y, vx, vy, tx, ty, seq, facing, moving, roomId, receivedAt }
  let lastRemoteMoveSeq = -1;
  let localMoveSeq = 0;
  let lastMoveSentMs = 0;
  let lastSentMoving = false;
  let lastSentX = actors.you.x;
  let lastSentY = actors.you.y;
  let localTypingActive = false;
  let localTypingTimer = null;

  // Timed actor metadata (bubbles, poses, emotes, expressions, typing expiry)
  const actorTimers = {
    you: { bubbleUntil: 0, emoteUntil: 0, poseUntil: 0, exprUntil: 0, typingUntil: 0 },
    her: { bubbleUntil: 0, emoteUntil: 0, poseUntil: 0, exprUntil: 0, typingUntil: 0 },
  };

  // Co-op duets, alignment, hold hands & voice speaking indicators
  let lastCoopCoinAwardAt = 0;
  let pendingDuet = null; // { actionId, targetX, targetY, startedAt }
  let duetAlign = null;   // { you: {x,y,facing}, her: {x,y,facing}, until }
  let holdingHands = false;
  let handLeader = null;
  let handLinkEl = null;
  const voiceSpeaking = { you: false, her: false };
  const voiceBadgeEls = { you: null, her: null };
  let furnitureWalkTimer = null;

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
  let overlayEl = null;
  let cachedSvg = null;
  const actorDom = {
    you: { el: null, flipEl: null, poseRigEl: null, faceEl: null, walkRigEl: null, baseScaleSuffix: '', lastTransform: '', lastFacing: null, lastMoving: null, lastPose: '', lastPoseSeq: -1, lastExpr: '', lastOtherRoom: null, lastPerspScale: '', lastDepthY: null },
    her: { el: null, flipEl: null, poseRigEl: null, faceEl: null, walkRigEl: null, baseScaleSuffix: '', lastTransform: '', lastFacing: null, lastMoving: null, lastPose: '', lastPoseSeq: -1, lastExpr: '', lastOtherRoom: null, lastPerspScale: '', lastDepthY: null },
  };
  const overlayDom = {
    bubbles: { you: null, her: null },
    bubbleTextCache: { you: '', her: '' },
    bubbleWidthCache: { you: 0, her: 0 },
    bubbleTransformCache: { you: '', her: '' },
    typing: { you: null, her: null },
    typingWidthCache: { you: 0, her: 0 },
    typingTransformCache: { you: '', her: '' },
    pill: null,
    pillBonusEl: null,
    pillVisible: false,
    pillBonusReady: null,
    onPillPointerDown: null,
    onPillClick: null,
  };

  // Cached projection metrics (invalidated on resize, camera transition, or syncRoomDom)
  const projectionCache = {
    valid: false,
    svg: null,
    layer: null,
    viewportEl: null,
    overlayRect: null,
    ctm: null,
    width: 0,
    height: 0,
    cssScaleX: 1,
    cssScaleY: 1,
    visMinX: 0,
    visMaxX: 0,
    visMinY: 0,
    visMaxY: 0,
  };

  // Cached modal element references (avoids 8x getElementById per frame)
  const modalDomCache = {};
  let resizeRafId = null;
  let cameraElBound = null;
  let actorVisualDirty = false;
  const poseRestartRaf = { you: 0, her: 0 };
  let propBounceRaf = 0;

  function invalidateProjection() {
    projectionCache.valid = false;
    overlayDom.bubbleWidthCache.you = 0;
    overlayDom.bubbleWidthCache.her = 0;
    overlayDom.bubbleTransformCache.you = '';
    overlayDom.bubbleTransformCache.her = '';
    overlayDom.typingWidthCache.you = 0;
    overlayDom.typingWidthCache.her = 0;
    overlayDom.typingTransformCache.you = '';
    overlayDom.typingTransformCache.her = '';
  }

  function ensureProjectionCache(svg, layer) {
    if (!layer) return false;
    if (projectionCache.valid && projectionCache.svg === svg && projectionCache.layer === layer) {
      return Boolean(projectionCache.overlayRect && projectionCache.overlayRect.width > 0 && projectionCache.overlayRect.height > 0);
    }
    projectionCache.valid = true;
    projectionCache.svg = svg;
    projectionCache.layer = layer;
    const rect = layer.getBoundingClientRect?.() || null;
    projectionCache.overlayRect = rect;
    projectionCache.width = rect ? (layer.offsetWidth || rect.width) : 0;
    projectionCache.height = rect ? (layer.offsetHeight || rect.height) : 0;
    projectionCache.cssScaleX = (rect && projectionCache.width > 0) ? (rect.width / projectionCache.width) : 1;
    projectionCache.cssScaleY = (rect && projectionCache.height > 0) ? (rect.height / projectionCache.height) : 1;
    projectionCache.ctm = null;
    if (svg && typeof svg.getScreenCTM === 'function') {
      try {
        projectionCache.ctm = svg.getScreenCTM();
      } catch {
        projectionCache.ctm = null;
      }
    }

    // Visible viewport rect from #diorama-viewport converted into #coop-overlay-layer local coords
    let visMinX = 0;
    let visMaxX = projectionCache.width;
    let visMinY = 0;
    let visMaxY = projectionCache.height;
    if (rect && rect.width > 0 && rect.height > 0 && typeof document !== 'undefined') {
      let vpEl = projectionCache.viewportEl;
      if (!vpEl || !vpEl.isConnected) {
        vpEl = document.getElementById('diorama-viewport');
        projectionCache.viewportEl = vpEl || null;
      }
      const vpRect = vpEl?.getBoundingClientRect?.() || null;
      if (vpRect && vpRect.width > 0 && vpRect.height > 0) {
        const sx = projectionCache.cssScaleX || 1;
        const sy = projectionCache.cssScaleY || 1;
        visMinX = (vpRect.left - rect.left) / sx;
        visMaxX = (vpRect.right - rect.left) / sx;
        visMinY = (vpRect.top - rect.top) / sy;
        visMaxY = (vpRect.bottom - rect.top) / sy;
      }
    }
    projectionCache.visMinX = visMinX;
    projectionCache.visMaxX = visMaxX;
    projectionCache.visMinY = visMinY;
    projectionCache.visMaxY = visMaxY;

    return Boolean(rect && rect.width > 0 && rect.height > 0);
  }

  function projectRoomPointCached(svg, layer, rx, ry) {
    if (!ensureProjectionCache(svg, layer)) return null;
    const rect = projectionCache.overlayRect;
    const width = projectionCache.width;
    const height = projectionCache.height;
    const cssScaleX = projectionCache.cssScaleX || 1;
    const cssScaleY = projectionCache.cssScaleY || 1;
    const ctm = projectionCache.ctm;
    const visMinX = projectionCache.visMinX;
    const visMaxX = projectionCache.visMaxX;
    const visMinY = projectionCache.visMinY;
    const visMaxY = projectionCache.visMaxY;

    if (ctm) {
      try {
        let pt = null;
        if (typeof DOMPoint === 'function') {
          pt = new DOMPoint(rx, ry).matrixTransform(ctm);
        } else if (typeof svg.createSVGPoint === 'function') {
          const raw = svg.createSVGPoint();
          raw.x = rx;
          raw.y = ry;
          pt = raw.matrixTransform(ctm);
        }
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          return {
            x: (pt.x - rect.left) / cssScaleX,
            y: (pt.y - rect.top) / cssScaleY,
            width,
            height,
            visMinX,
            visMaxX,
            visMinY,
            visMaxY,
          };
        }
      } catch {
        // Fall through to roomToOverlayPx
      }
    }
    const fallback = roomToOverlayPx(svg, layer, rx, ry);
    if (!fallback) return null;
    return {
      ...fallback,
      visMinX,
      visMaxX,
      visMinY,
      visMaxY,
    };
  }

  function clampToVisibleViewport(rawX, rawY, halfW, proj) {
    const minX = proj.visMinX + halfW + 12;
    const maxX = proj.visMaxX - halfW - 12;
    const x = minX <= maxX
      ? Math.max(minX, Math.min(maxX, rawX))
      : (proj.visMinX + proj.visMaxX) * 0.5;
    const minY = proj.visMinY + 68;
    const maxY = proj.visMaxY - 18;
    const y = minY <= maxY
      ? Math.max(minY, Math.min(maxY, rawY))
      : (proj.visMinY + proj.visMaxY) * 0.5;
    return { x, y };
  }

  function getActorBubbleAnchor(who) {
    const actor = actors[who];
    const otherWho = who === 'you' ? 'her' : 'you';
    const otherActor = actors[otherWho];
    let rx = actor.x;
    const ry = actor.y - 98;
    if (actor.seatId && otherActor && otherActor.seatId === actor.seatId) {
      const slot = actor.seatSlot === 0 ? 0 : 1;
      rx += slot === 0 ? -18 : 18;
    }
    return { x: rx, y: ry };
  }

  function getCachedModalEl(id) {
    let el = modalDomCache[id];
    if (el && el.isConnected) return el;
    el = document.getElementById(id);
    modalDomCache[id] = el || null;
    return el;
  }

  function handleWindowResize() {
    if (resizeRafId != null) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = null;
      if (destroyed) return;
      invalidateProjection();
    });
  }

  function handleCameraTransitionEnd(e) {
    if (e && e.propertyName && e.propertyName !== 'transform') return;
    invalidateProjection();
  }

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

  function isSingleColumnView() {
    if (typeof document === 'undefined') return false;
    const view =
      document.documentElement?.getAttribute?.('data-view') ||
      document.body?.getAttribute?.('data-view') ||
      '';
    return view === 'iphone' || view === 'ipad-portrait';
  }

  function isElOpenAndVisible(el) {
    if (!el || el.hidden) return false;
    if (el.classList?.contains('is-closed')) return false;
    if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
    if (typeof getComputedStyle === 'function') {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    }
    return true;
  }

  function isModalOrGameOpen() {
    const st = safeGetState();
    if (!st.onboarding?.completed) return true;
    if (st.ui?.activeGameId) return true;
    if (st.ui?.activeDrawer === 'play' && st.ui?.playPhase === 'playing') return true;
    if (st.ui?.polaroidModal) return true;
    if (st.ui?.roomUnlockModal) return true;
    if (st.ui?.guidebookOpen) return true;
    if (st.ui?.settingsOpen) return true;

    if (typeof document === 'undefined') return false;
    const welcomeOverlay = getCachedModalEl('welcome-overlay');
    if (welcomeOverlay && !welcomeOverlay.hidden) return true;
    const guidebookOverlay = getCachedModalEl('guidebook-overlay');
    if (guidebookOverlay && !guidebookOverlay.hidden) return true;
    const qolOverlay = getCachedModalEl('qol-modal-overlay');
    if (qolOverlay && !qolOverlay.hidden) return true;
    const celebOverlay = getCachedModalEl('celebration-overlay');
    if (celebOverlay && !celebOverlay.hidden) return true;
    const unlockPop = getCachedModalEl('room-unlock-popover');
    if (unlockPop && !unlockPop.hidden) return true;
    if (isSingleColumnView()) {
      const playOverlay = getCachedModalEl('play-overlay');
      if (playOverlay && !playOverlay.hidden) return true;
      const drawerSheet = getCachedModalEl('drawer-sheet');
      if (drawerSheet && !drawerSheet.hidden) return true;
      const jarPop = getCachedModalEl('jar-popover');
      if (jarPop && !jarPop.hidden) return true;
    }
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
        const src = actors[who];
        let dst = st.actors[who];
        if (!dst || typeof dst !== 'object') {
          dst = {};
          st.actors[who] = dst;
        }
        dst.x = src.x;
        dst.y = src.y;
        dst.facing = src.facing;
        dst.moving = src.moving;
        dst.pose = src.pose;
        dst.poseSeq = src.poseSeq;
        dst.expression = src.expression;
        dst.bubbleText = src.bubbleText;
        dst.emoteId = src.emoteId;
        dst.typing = src.typing;
        dst.roomId = src.roomId;
        dst.seatId = src.seatId;
        dst.seatSlot = src.seatSlot;
        dst.seatDepthY = src.seatDepthY;
        dst.seatScale = src.seatScale;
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

      const onPillPointerDown = (e) => {
        e.stopPropagation();
      };
      const onPillClick = (e) => {
        const btn = e.target?.closest?.('[data-coop-action]');
        if (!btn) return;
        e.stopPropagation();
        const actionId = btn.getAttribute('data-coop-action');
        if (actionId) {
          triggerCoopAction(actionId);
        }
      };
      pill.addEventListener('pointerdown', onPillPointerDown);
      pill.addEventListener('click', onPillClick);

      overlayEl.appendChild(pill);
      overlayDom.pill = pill;
      overlayDom.pillBonusEl = pill.querySelector('[data-coop-bonus="true"]');
      overlayDom.pillVisible = false;
      overlayDom.pillBonusReady = null;
      overlayDom.onPillPointerDown = onPillPointerDown;
      overlayDom.onPillClick = onPillClick;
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
      cache.flipEl = el.querySelector('.coop-actor-flip-box, [data-flip-layer], [data-avatar-flip]');
      cache.poseRigEl = el.querySelector('.coop-actor-pose-rig');
      cache.faceEl = el.querySelector('.chibi-face');
      cache.walkRigEl = el.querySelector('.chibi-walk-rig');
      cache.baseScaleSuffix = el.dataset.coopScaleSuffix ?? extractBaseScaleSuffix(el);
      el.dataset.coopScaleSuffix = cache.baseScaleSuffix;
      cache.lastTransform = '';
      cache.lastFacing = null;
      cache.lastMoving = null;
      cache.lastPose = '';
      cache.lastPoseSeq = -1;
      cache.lastExpr = '';
      cache.lastOtherRoom = null;
      cache.lastPerspScale = '';
      cache.lastDepthY = null;
    } else {
      cache.el = null;
      cache.flipEl = null;
      cache.poseRigEl = null;
      cache.faceEl = null;
      cache.walkRigEl = null;
    }
    return cache;
  }

  function applyFace(who, exprOverride = null) {
    const cache = resolveActorSvgNode(who);
    const el = cache.el;
    if (!el) return;
    const st = safeGetState();
    const actor = actors[who];
    const expr = exprOverride != null ? String(exprOverride) : (actor?.expression || 'idle');
    el.dataset.expression = expr;
    if (cache.faceEl && cache.faceEl.isConnected && typeof renderAvatarFaceInner === 'function') {
      const look = st.avatars?.[who];
      if (look) {
        const mappedExpr = expr === 'idle' ? 'normal' : expr;
        try {
          cache.faceEl.innerHTML = renderAvatarFaceInner(look, mappedExpr);
        } catch {
          // Ignore face re-render errors if look data is incomplete
        }
      }
    }
    cache.lastExpr = expr;
  }

  function syncSvgActors(force = false) {
    const svg = resolveRoomSvg();
    if (!svg) return;

    const activeRoom = getActiveRoomId();
    const peerLive = isLiveHumanPeerConnected();
    const partnerWho = getPartnerWho();
    const st = safeGetState();
    let depthChanged = false;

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

      const depthY = Number.isFinite(actor.seatDepthY) ? Math.round(actor.seatDepthY) : Math.round(actor.y);
      if (force || cache.lastDepthY !== depthY) {
        el.setAttribute('data-depth-y', String(depthY));
        cache.lastDepthY = depthY;
        depthChanged = true;
      }

      const isSeated = Boolean(actor.seatId);
      const otherWho = who === 'you' ? 'her' : 'you';
      const cuddlingTogether = isSeated && actors[otherWho]?.seatId === actor.seatId;
      el.classList.toggle('is-seated', isSeated);
      el.classList.toggle('is-cuddling-left', cuddlingTogether && actor.seatSlot === 0);
      el.classList.toggle('is-cuddling-right', cuddlingTogether && actor.seatSlot === 1);

      const dir = normalizeFacing(actor.facing, who === 'you' ? 1 : -1);
      if (force || cache.lastFacing !== dir) {
        const label = dir < 0 ? 'left' : 'right';
        el.dataset.facing = label;
        el.classList.toggle('facing-left', dir < 0);
        el.classList.toggle('facing-right', dir >= 0);
        el.classList.remove('is-facing-left', 'is-facing-right');
        if (cache.flipEl && cache.flipEl.isConnected) {
          cache.flipEl.setAttribute('transform', `scale(${dir}, 1)`);
        }
        cache.lastFacing = dir;
      }

      const persp = Number.isFinite(actor.seatScale)
        ? Number(actor.seatScale).toFixed(3)
        : (0.56 + Math.max(0, Math.min(1, (actor.y - 254) / 150)) * 0.06).toFixed(3);
      if (cache.poseRigEl && cache.poseRigEl.isConnected && (force || cache.lastPerspScale !== persp)) {
        cache.poseRigEl.setAttribute('transform', `scale(${persp})`);
        cache.lastPerspScale = persp;
      }

      const moving = Boolean(actor.moving);
      if (force || cache.lastMoving !== moving) {
        el.classList.toggle('is-walking', moving);
        if (!moving && cache.walkRigEl && cache.walkRigEl.isConnected) {
          cache.walkRigEl.classList.remove('is-walking');
        }
        cache.lastMoving = moving;
      }

      const pose = actor.pose || 'idle';
      const poseSeq = actor.poseSeq || 0;
      if (force || cache.lastPose !== pose || cache.lastPoseSeq !== poseSeq) {
        const prevPose = cache.lastPose;
        if (prevPose && prevPose !== 'idle') {
          el.classList.remove(`is-pose-${prevPose}`);
        }
        if (pose === 'idle') {
          for (const cls of Array.from(el.classList)) {
            if (cls.startsWith('is-pose-') || cls.startsWith('duet-')) {
              el.classList.remove(cls);
            }
          }
          const duetFx = svg.querySelector('.duo-duet-fx');
          if (duetFx && (actors.you.pose === 'idle' && actors.her.pose === 'idle')) {
            duetFx.remove();
          }
        } else {
          if (prevPose === pose && cache.lastPoseSeq !== poseSeq) {
            const poseCls = `is-pose-${pose}`;
            if (poseRestartRaf[who]) cancelAnimationFrame(poseRestartRaf[who]);
            el.classList.remove(poseCls);
            poseRestartRaf[who] = requestAnimationFrame(() => {
              poseRestartRaf[who] = 0;
              if (!destroyed && el.isConnected && actors[who].pose === pose) {
                el.classList.add(poseCls);
              }
            });
          } else {
            el.classList.add(`is-pose-${pose}`);
          }
        }
        el.dataset.pose = pose;
        cache.lastPose = pose;
        cache.lastPoseSeq = poseSeq;
      }

      const expr = actor.expression || 'idle';
      if (force || cache.lastExpr !== expr) {
        applyFace(who, expr);
      }

      if (force || cache.lastOtherRoom !== otherRoom) {
        el.classList.toggle('is-other-room', otherRoom);
        cache.lastOtherRoom = otherRoom;
      }
    }

    if (force || depthChanged) {
      sortDepthStage(svg);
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

  function spawnFootDust(who) {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const actor = actors[who];
    if (!layer || !actor) return;

    const dir = normalizeFacing(actor.facing, who === 'you' ? 1 : -1);
    const dustX = actor.x - dir * 6 + (Math.random() - 0.5) * 6;
    const dustY = actor.y + 1;
    const pos = roomToOverlayPx(svg, layer, dustX, dustY);
    if (!pos) return;

    const puff = document.createElement('div');
    puff.className = 'coop-foot-dust';
    puff.style.left = `${pos.x.toFixed(1)}px`;
    puff.style.top = `${pos.y.toFixed(1)}px`;
    puff.style.setProperty('--dx', `${(-dir * (4 + Math.random() * 4)).toFixed(1)}px`);
    layer.appendChild(puff);

    scheduleTimeout(() => {
      puff.remove();
    }, 520);
  }

  function spawnEmoteSticker(who, emote) {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const actor = actors[who];
    if (!layer || !actor) return;

    const anchor = getActorBubbleAnchor(who);
    const pos = projectRoomPointCached(svg, layer, anchor.x, anchor.y);
    if (!pos) return;

    const sticker = document.createElement('div');
    sticker.className = 'coop-emote-sticker';
    sticker.innerHTML = `<span class="icon-wrap">${safeRenderIcon(renderIcon, emote.icon, 16)}</span><span>${escapeHtml(emote.label)}</span>`;
    layer.appendChild(sticker);

    const halfW = (sticker.offsetWidth || 88) * 0.5;
    const clamped = clampToVisibleViewport(pos.x, pos.y, halfW, pos);
    sticker.style.left = `${clamped.x.toFixed(1)}px`;
    sticker.style.top = `${clamped.y.toFixed(1)}px`;
    sticker.style.transform = 'translate3d(-50%, -100%, 0)';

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
          target.poseSeq = (target.poseSeq || 0) + 1;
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
        case 'cheek_kiss':
          sound.pop?.();
          scheduleTimeout(() => sound.chime?.(6), 75);
          break;
        case 'forehead_boop':
          if (typeof sound.boop === 'function') sound.boop();
          else sound.pop?.();
          scheduleTimeout(() => sound.chime?.(4), 90);
          break;
        case 'slow_dance':
          sound.chime?.(1);
          scheduleTimeout(() => sound.chime?.(3), 180);
          scheduleTimeout(() => sound.chime?.(5), 360);
          break;
        case 'couple_selfie':
          sound.bell?.();
          scheduleTimeout(() => sound.shutter?.(), 80);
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

    const prevMs = lastMoveSentMs;
    const prevX = lastSentX;
    const prevY = lastSentY;
    lastMoveSentMs = now;
    lastSentMoving = Boolean(actor.moving);
    lastSentX = actor.x;
    lastSentY = actor.y;

    const rx = Math.round(actor.x * 10) / 10;
    const ry = Math.round(actor.y * 10) / 10;
    const roomId = getActiveRoomId();
    const dtMove = prevMs > 0 ? Math.max(0.02, Math.min(0.25, (now - prevMs) / 1000)) : 0.033;
    const vx = actor.moving ? Math.round(((rx - prevX) / dtMove) * 10) / 10 : 0;
    const vy = actor.moving ? Math.round(((ry - prevY) / dtMove) * 10) / 10 : 0;
    const tx = actor.moving && walkTarget ? Math.round(walkTarget.x * 10) / 10 : null;
    const ty = actor.moving && walkTarget ? Math.round(walkTarget.y * 10) / 10 : null;
    localMoveSeq += 1;

    try {
      if (net.sendMove.length >= 2) {
        net.sendMove(rx, ry, actor.facing, actor.moving, roomId);
      } else {
        net.sendMove({
          who,
          x: rx,
          y: ry,
          vx,
          vy,
          tx,
          ty,
          seq: localMoveSeq,
          facing: actor.facing,
          moving: actor.moving,
          stopped: !actor.moving,
          roomId,
          pose: actor.pose,
          seatId: actor.seatId || null,
          seatSlot: Number.isInteger(actor.seatSlot) ? actor.seatSlot : null,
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

  function triggerNudgeWave(fromName) {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const partner = actors[getPartnerWho()] || actors.her;
    const rx = partner ? partner.x : 200;
    const ry = partner ? partner.y - 46 : 290;
    const pos = roomToOverlayPx(svg, layer, rx, ry);
    if (!layer || !pos) return;

    const wrap = document.createElement('div');
    wrap.className = 'coop-nudge-wave';
    wrap.style.left = `${pos.x.toFixed(1)}px`;
    wrap.style.top = `${pos.y.toFixed(1)}px`;

    const cleanName = String(fromName || '').trim().slice(0, 24);
    const pillMarkup = cleanName
      ? `<div class="coop-nudge-pill">${buildHeartSvg(14, '#F07D8F')}<span>${escapeHtml(cleanName)} sent a nudge!</span></div>`
      : `<div class="coop-nudge-pill">${buildHeartSvg(16, '#F07D8F')}</div>`;

    wrap.innerHTML = `
      <div class="coop-nudge-ring"></div>
      <div class="coop-nudge-ring coop-nudge-ring--inner"></div>
      ${pillMarkup}
    `;
    layer.appendChild(wrap);
    playSoundCue('heart');
    spawnBurstAtRoomPoint(rx, ry - 12, 'hearts');

    scheduleTimeout(() => {
      wrap.remove();
    }, 1520);
  }

  function triggerFunnyFace(faceId, opts = {}) {
    const cleanId = String(faceId || '').trim();
    if (!cleanId) return false;
    const {
      broadcast = true,
      fromRemote = false,
      fromBot = false,
      who: whoArg = null,
    } = opts;

    const who = whoArg === 'you' || whoArg === 'her' ? whoArg : getMyWho();
    const actor = actors[who];
    if (!actor) return false;

    const now = performance.now();
    actor.expression = cleanId;
    actor.pose = 'hop';
    actor.poseSeq = (actor.poseSeq || 0) + 1;
    actorTimers[who].poseUntil = now + 900;
    actorTimers[who].exprUntil = now + 3800;

    syncStateActorsMirror();
    syncSvgActors(true);
    applyFace(who, cleanId);
    onPoseUpdate?.(who, { ...actor });
    spawnBurstAtRoomPoint(actor.x, actor.y - 68, 'sparkles');
    if (sound && typeof sound.funnyFace === 'function') {
      try {
        sound.funnyFace(cleanId);
      } catch {
        playSoundCue('giggle', who);
      }
    } else {
      playSoundCue('giggle', who);
    }

    if (broadcast && !fromRemote && !fromBot && who === getMyWho()) {
      try {
        net?.sendFaceReact?.(cleanId);
      } catch {
        // Ignore offline net errors
      }
      if (isBotActive()) {
        const replyFace = FUNNY_FACE_BOT_REPLIES[cleanId] || 'face_cheeky_cat';
        const partnerWho = getPartnerWho();
        scheduleTimeout(() => {
          if (!isBotActive()) return;
          triggerFunnyFace(replyFace, {
            broadcast: false,
            fromBot: true,
            who: partnerWho,
          });
        }, 600);
      }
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
    actor.poseSeq = (actor.poseSeq || 0) + 1;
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
    if (actionId === 'hold_hands') {
      return toggleHoldHands({ fromRemote: opts.fromRemote });
    }
    if (actionId === 'cuddle_sit') {
      sitTogetherNearest({ immediateBotJoin: true });
      const now = performance.now();
      const coinReady = now - lastCoopCoinAwardAt >= COOP_COIN_COOLDOWN_MS;
      if (coinReady && !opts.fromRemote) {
        lastCoopCoinAwardAt = now;
        onAwardCoins?.(5, { reason: 'coop_action', actionId: 'cuddle_sit' });
      }
      onToast?.('Cuddled up together on the comfiest spot!', { icon: 'cuddle', tone: 'rose' });
      return true;
    }
    const action = COOP_ACTIONS.find((a) => a.id === actionId) || COOP_ACTIONS[0];
    if (!action) return false;

    const duet = DUET_CONFIG[action.id] || DUET_CONFIG.hug;
    const roomId = getActiveRoomId();
    const now = performance.now();

    // Cancel active walking & seating so both avatars settle cleanly into the duet
    walkTarget = null;
    walkQueue = [];
    localStallMs = 0;
    pendingDuet = null;
    bot.walkTarget = null;
    botStallMs = 0;
    actors.you.seatId = null;
    actors.you.seatSlot = null;
    actors.her.seatId = null;
    actors.her.seatSlot = null;

    const st = safeGetState();
    const bounds = getClampedRoomBounds(roomId);
    const halfGap = duet.spacing * 0.5;
    const midRawX = Number.isFinite(opts.x) ? opts.x : (actors.you.x + actors.her.x) * 0.5;
    const midRawY = Number.isFinite(opts.y) ? opts.y : (actors.you.y + actors.her.y) * 0.5;
    const clampedMidX = Math.max(bounds.minX + halfGap, Math.min(bounds.maxX - halfGap, midRawX));
    const mid = clampToWalkMesh(roomId, clampedMidX, midRawY, st);
    const safeMidX = Math.max(bounds.minX + halfGap, Math.min(bounds.maxX - halfGap, mid.x));

    // Keep left-most actor on left facing right, right-most on right facing left
    const youOnLeft = actors.you.x <= actors.her.x;
    const leftPt = clampToWalkMesh(roomId, safeMidX - halfGap, mid.y, st);
    const rightPt = clampToWalkMesh(roomId, safeMidX + halfGap, mid.y, st);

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
      actors[who].poseSeq = (actors[who].poseSeq || 0) + 1;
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
    if (action.id === 'couple_selfie' && !opts.fromRemote) {
      onCoupleSelfie?.({ roomId, x: mid.x, y: mid.y });
    }
    if (action.id === 'cheek_kiss') {
      showSpeechBubble(getPartnerWho(), 'Mwah! Now I am blushing.', 2200);
    }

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
    if (!isSameRoom()) {
      onToast?.('Walk to the same room to share a duet!', { icon: 'heart', tone: 'rose' });
      return;
    }

    const action = COOP_ACTIONS.find((a) => a.id === actionId) || COOP_ACTIONS[0];
    const roomId = getActiveRoomId();
    const st = safeGetState();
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
    walkQueue = [];
    localStallMs = 0;

    if (peerLive) {
      // Walk toward live partner and wave so they see you coming
      const side = myActor.x <= partnerActor.x ? -44 : 44;
      const dest = clampToWalkMesh(roomId, partnerActor.x + side, partnerActor.y, st);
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
    } else if (!isBotActive()) {
      // Bot paused: walk player right beside the stationary partner
      const side = myActor.x <= partnerActor.x ? -44 : 44;
      const dest = clampToWalkMesh(roomId, partnerActor.x + side, partnerActor.y, st);
      walkTarget = dest;
      pendingDuet = {
        actionId: action.id,
        targetX: partnerActor.x,
        targetY: partnerActor.y,
        homingPartner: false,
        startedAt: now,
      };
      spawnFloorRipple(dest.x, dest.y);
    } else {
      // Walk BOTH avatars together toward a shared meeting spot in the room
      const mid = clampToWalkMesh(
        roomId,
        myActor.x * 0.56 + partnerActor.x * 0.44,
        myActor.y * 0.56 + partnerActor.y * 0.44,
        st,
      );
      const myOnLeft = myActor.x <= partnerActor.x;
      const myDest = clampToWalkMesh(roomId, mid.x + (myOnLeft ? -22 : 22), mid.y, st);
      const partnerDest = clampToWalkMesh(roomId, mid.x + (myOnLeft ? 22 : -22), mid.y, st);

      walkTarget = myDest;
      bot.walkTarget = { x: partnerDest.x, y: partnerDest.y, speed: BOT_HUG_SPEED };
      botStallMs = 0;
      bot.nextStrollAt = now + 9000;
      pendingDuet = {
        actionId: action.id,
        targetX: mid.x,
        targetY: mid.y,
        homingPartner: false,
        startedAt: now,
      };
      spawnFloorRipple(mid.x, mid.y);
      if (!partnerActor.bubbleText) {
        showSpeechBubble(partnerWho, 'Coming right over!', 2400);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Avatar Separation, Tangential Slide & Playful Avatar Tap Handlers
     ------------------------------------------------------------------------ */

  function resolveAvatarSeparation(movingWho) {
    if (duetAlign || !isSameRoom()) return;
    const moverKey = movingWho === 'her' ? 'her' : 'you';
    const otherKey = moverKey === 'you' ? 'her' : 'you';
    const mover = actors[moverKey];
    const other = actors[otherKey];
    if (!mover || !other) return;

    const sepRx = 46;
    const sepRy = 18;
    const dx = mover.x - other.x;
    const dy = mover.y - other.y;
    const nx = dx / sepRx;
    const ny = dy / sepRy;
    const distSq = nx * nx + ny * ny;
    if (distSq >= 1) return;

    const activeRoom = getActiveRoomId();
    const st = safeGetState();
    let pushX;
    let pushY;
    if (distSq < 0.0004) {
      const dir = moverKey === 'you' ? -1 : 1;
      pushX = other.x + dir * sepRx;
      pushY = other.y;
    } else {
      const inv = 1 / Math.sqrt(distSq);
      pushX = other.x + nx * inv * sepRx;
      pushY = other.y + ny * inv * sepRy;
    }
    const clamped = clampToWalkMesh(activeRoom, pushX, pushY, st);
    mover.x = clamped.x;
    mover.y = clamped.y;
  }

  function advanceWithSlide(roomId, st, curX, curY, targetX, targetY, step, dt, prevStallMs) {
    const dx = targetX - curX;
    const dy = targetY - curY;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    let next = clampToWalkMesh(roomId, curX + ux * step, curY + uy * step, st);
    let moved = Math.hypot(next.x - curX, next.y - curY);
    let stallMs = prevStallMs;

    if (moved < step * 0.32) {
      // Try tangential perpendicular nudges so avatars slide smoothly around obstacles
      const t1 = clampToWalkMesh(roomId, curX - uy * step, curY + ux * step, st);
      const t2 = clampToWalkMesh(roomId, curX + uy * step, curY - ux * step, st);
      const m1 = Math.hypot(t1.x - curX, t1.y - curY);
      const m2 = Math.hypot(t2.x - curX, t2.y - curY);
      const d1 = Math.hypot(targetX - t1.x, targetY - t1.y);
      const d2 = Math.hypot(targetX - t2.x, targetY - t2.y);

      let chosen = null;
      if (m1 >= step * 0.32 && m2 >= step * 0.32) {
        chosen = d1 <= d2 ? t1 : t2;
      } else if (m1 >= step * 0.32) {
        chosen = t1;
      } else if (m2 >= step * 0.32) {
        chosen = t2;
      }

      if (chosen) {
        next = chosen;
        moved = Math.hypot(next.x - curX, next.y - curY);
        stallMs = Math.max(0, stallMs - dt * 500);
      } else {
        stallMs += dt * 1000;
      }
    } else {
      stallMs = 0;
    }

    return { next, moved, stallMs };
  }

  function strollSelfPlayfully() {
    const roomId = getActiveRoomId();
    const st = safeGetState();
    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    const myActor = actors[myWho];
    const partnerActor = actors[partnerWho];
    if (!myActor) return null;

    duetAlign = null;
    pendingDuet = null;
    localStallMs = 0;

    if (DUET_POSE_IDS.has(myActor.pose)) {
      myActor.pose = 'idle';
      myActor.expression = 'idle';
      actorTimers[myWho].poseUntil = 0;
      onPoseUpdate?.(myWho, { ...myActor });
    }

    const baseAngles = [0.25, 2.35, -0.55, 1.35, 3.05, -2.25];
    const pickSafeSpot = (anchorX, anchorY, radius, angle) => {
      const raw = clampToWalkMesh(
        roomId,
        anchorX + Math.cos(angle) * radius,
        anchorY + Math.sin(angle) * (radius * 0.62),
        st,
      );
      if (partnerActor && Math.hypot(raw.x - partnerActor.x, raw.y - partnerActor.y) < 54) {
        return null;
      }
      return raw;
    };

    let wp1 = null;
    for (let tries = 0; tries < baseAngles.length; tries += 1) {
      const angle = baseAngles[(strollAngleIdx + tries) % baseAngles.length];
      const cand = pickSafeSpot(myActor.x, myActor.y, 58, angle);
      if (cand && Math.hypot(cand.x - myActor.x, cand.y - myActor.y) >= 24) {
        wp1 = cand;
        strollAngleIdx = (strollAngleIdx + tries + 1) % baseAngles.length;
        break;
      }
    }

    const fallbackList = BOT_WAYPOINTS[roomId] || BOT_WAYPOINTS.bakery;
    if (!wp1) {
      const safeFallbacks = fallbackList.filter(
        (pt) => (!partnerActor || Math.hypot(pt.x - partnerActor.x, pt.y - partnerActor.y) >= 54)
          && Math.hypot(pt.x - myActor.x, pt.y - myActor.y) >= 22,
      );
      const picked = safeFallbacks.length > 0
        ? safeFallbacks[strollAngleIdx % safeFallbacks.length]
        : fallbackList[strollAngleIdx % fallbackList.length];
      strollAngleIdx = (strollAngleIdx + 1) % baseAngles.length;
      wp1 = clampToWalkMesh(roomId, picked.x, picked.y, st);
    }

    let wp2 = pickSafeSpot(wp1.x, wp1.y, 52, baseAngles[strollAngleIdx % baseAngles.length]);
    if (!wp2 || Math.hypot(wp2.x - wp1.x, wp2.y - wp1.y) < 20) {
      const farFallback = fallbackList.find(
        (pt) => Math.hypot(pt.x - wp1.x, pt.y - wp1.y) >= 34
          && (!partnerActor || Math.hypot(pt.x - partnerActor.x, pt.y - partnerActor.y) >= 54),
      );
      wp2 = farFallback ? clampToWalkMesh(roomId, farFallback.x, farFallback.y, st) : wp1;
    }

    walkTarget = wp1;
    walkQueue = wp2 && Math.hypot(wp2.x - wp1.x, wp2.y - wp1.y) >= 18 ? [wp2] : [];

    const quip = pickRandom(SELF_STROLL_QUIPS, lastSelfQuipIdx.value);
    lastSelfQuipIdx.value = quip.index;
    showSpeechBubble(myWho, quip.item, 2800);
    spawnFloorRipple(wp1.x, wp1.y);
    spawnBurstAtRoomPoint(myActor.x, myActor.y - 68, 'sparkles');
    sound?.pop?.();
    syncSvgActors(false);
    return [wp1, ...walkQueue];
  }

  function handleTapAvatar(whoArg) {
    lastConsumedStageClickAt = performance.now();
    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    const tapped = whoArg === 'you' || whoArg === 'her' ? whoArg : myWho;

    if (tapped === myWho) {
      strollSelfPlayfully();
      return;
    }

    const myActor = actors[myWho];
    const partnerActor = actors[partnerWho];
    if (!myActor || !partnerActor) return;

    const roomId = getActiveRoomId();
    const st = safeGetState();
    const dist = getDistance();
    const quip = pickRandom(PARTNER_GREET_QUIPS, lastPartnerQuipIdx.value);
    lastPartnerQuipIdx.value = quip.index;

    // Face each other warmly
    partnerActor.facing = myActor.x >= partnerActor.x ? 1 : -1;

    if (dist > 58) {
      const side = myActor.x <= partnerActor.x ? -46 : 46;
      const dest = clampToWalkMesh(roomId, partnerActor.x + side, partnerActor.y, st);
      duetAlign = null;
      pendingDuet = null;
      walkQueue = [];
      localStallMs = 0;
      walkTarget = dest;
      partnerActor.expression = 'happy';
      partnerActor.pose = 'wave';
      partnerActor.poseSeq = (partnerActor.poseSeq || 0) + 1;
      actorTimers[partnerWho].poseUntil = performance.now() + 1600;
      showSpeechBubble(partnerWho, quip.item, 3000);
      spawnFloorRipple(dest.x, dest.y);
      spawnBurstAtRoomPoint(partnerActor.x, partnerActor.y - 68, 'hearts');
      playSoundCue('wave');
    } else {
      myActor.facing = partnerActor.x >= myActor.x ? 1 : -1;
      partnerActor.expression = 'blush';
      partnerActor.pose = 'wave';
      partnerActor.poseSeq = (partnerActor.poseSeq || 0) + 1;
      actorTimers[partnerWho].poseUntil = performance.now() + 1800;
      showSpeechBubble(partnerWho, quip.item, 3000);
      spawnBurstAtRoomPoint(partnerActor.x, partnerActor.y - 68, 'hearts');
      playSoundCue('blush');
    }

    syncStateActorsMirror();
    syncSvgActors(false);
    onPoseUpdate?.(partnerWho, { ...partnerActor });
  }

  function didConsumeStageClick() {
    return performance.now() - lastConsumedStageClickAt < 450;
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
        const side = partnerActor.x >= myActor.x ? 46 : -46;
        const dest = clampToWalkMesh(getActiveRoomId(), myActor.x + side, myActor.y, safeGetState());
        bot.walkTarget = { x: dest.x, y: dest.y, speed: BOT_HUG_SPEED };
        botStallMs = 0;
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

    // Stay cozily seated while sitting together on furniture
    if (partner.seatId) {
      bot.walkTarget = null;
      botStallMs = 0;
      partner.moving = false;
      return;
    }

    // Don't wander off mid-duet
    if (duetAlign && now < duetAlign.until) return;
    if (actorTimers[partnerWho].poseUntil > now && DUET_POSE_IDS.has(partner.pose)) {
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
        resolveAvatarSeparation(partnerWho);
        partner.moving = false;
        partner.facing = myActor.x >= partner.x ? 1 : -1;
        bot.walkTarget = null;
        botStallMs = 0;
        bot.nextStrollAt = now + 5200 + Math.random() * 5200;
      } else {
        const step = Math.min(dist, speed * dt);
        const st = safeGetState();
        const result = advanceWithSlide(
          roomId,
          st,
          partner.x,
          partner.y,
          bot.walkTarget.x,
          bot.walkTarget.y,
          step,
          dt,
          botStallMs,
        );
        botStallMs = result.stallMs;

        if (botStallMs >= 260) {
          bot.walkTarget = null;
          botStallMs = 0;
          partner.moving = false;
          bot.nextStrollAt = now + 2600 + Math.random() * 2400;
        } else {
          if (Math.abs(result.next.x - partner.x) > 0.15) {
            partner.facing = result.next.x >= partner.x ? 1 : -1;
          }
          partner.x = result.next.x;
          partner.y = result.next.y;
          resolveAvatarSeparation(partnerWho);
          partner.moving = true;
        }
      }
      return;
    }

    partner.moving = false;
    botStallMs = 0;

    // Pick a cozy stroll destination every 5.5s..10.5s
    if (now >= bot.nextStrollAt && !pendingDuet && !isModalOrGameOpen()) {
      const points = BOT_WAYPOINTS[roomId] || BOT_WAYPOINTS.bakery;
      const st = safeGetState();
      let chosen;
      // 35% chance to stroll casually near the player with horizontal separation (|dx| >= 46)
      if (Math.random() < 0.35 && getDistance() > 96) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const spread = (Math.random() - 0.5) * 0.7;
        const offsetAngle = (side < 0 ? Math.PI : 0) + spread;
        const distR = 54 + Math.random() * 14;
        let dx = Math.cos(offsetAngle) * distR;
        if (Math.abs(dx) < 46) dx = side * 46;
        chosen = clampToWalkMesh(
          roomId,
          myActor.x + dx,
          myActor.y + Math.sin(offsetAngle) * 24,
          st,
        );
      } else {
        const picked = points[Math.floor(Math.random() * points.length)];
        chosen = clampToWalkMesh(
          roomId,
          picked.x + (Math.random() - 0.5) * 24,
          picked.y + (Math.random() - 0.5) * 16,
          st,
        );
      }
      bot.walkTarget = { x: chosen.x, y: chosen.y, speed: BOT_STROLL_SPEED };
      botStallMs = 0;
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

  function updateOverlayPositions(now, modalOpenArg = null) {
    const layer = ensureOverlayLayer();
    if (!layer) return;

    const svg = resolveRoomSvg();
    const activeRoom = getActiveRoomId();
    const peerLive = isLiveHumanPeerConnected();
    const partnerWho = getPartnerWho();
    const modalOpen = modalOpenArg === null ? isModalOrGameOpen() : Boolean(modalOpenArg);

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
      if (timers.exprUntil > 0 && now >= timers.exprUntil) {
        timers.exprUntil = 0;
        actor.expression = 'idle';
        actorVisualDirty = true;
        onPoseUpdate?.(who, { ...actor });
      }
      if (actor.pose !== 'idle' && timers.poseUntil > 0 && now >= timers.poseUntil) {
        actor.pose = 'idle';
        if (!(timers.exprUntil > now)) {
          actor.expression = 'idle';
        }
        timers.poseUntil = 0;
        actorVisualDirty = true;
        onPoseUpdate?.(who, { ...actor });
      }

      const bubbleEl = overlayDom.bubbles[who];
      const typingEl = overlayDom.typing[who];

      const needsBubble = Boolean(actor.bubbleText) && !hiddenByRoom && !modalOpen;
      const needsTyping = Boolean(actor.typing) && !actor.bubbleText && !hiddenByRoom && !modalOpen;

      if (!needsBubble && !needsTyping) {
        if (bubbleEl && !bubbleEl.hidden) bubbleEl.hidden = true;
        if (typingEl && !typingEl.hidden) typingEl.hidden = true;
        continue;
      }

      const anchor = getActorBubbleAnchor(who);
      const headPos = projectRoomPointCached(svg, layer, anchor.x, anchor.y);

      if (bubbleEl) {
        const showBubble = needsBubble && Boolean(headPos);
        if (showBubble) {
          let textChanged = false;
          if (overlayDom.bubbleTextCache[who] !== actor.bubbleText) {
            bubbleEl.textContent = actor.bubbleText;
            overlayDom.bubbleTextCache[who] = actor.bubbleText;
            overlayDom.bubbleWidthCache[who] = 0;
            textChanged = true;
          }
          if (bubbleEl.hidden) {
            bubbleEl.hidden = false;
            overlayDom.bubbleWidthCache[who] = 0;
          }

          if (textChanged || !overlayDom.bubbleWidthCache[who]) {
            overlayDom.bubbleWidthCache[who] = bubbleEl.offsetWidth || 120;
          }
          const bw = overlayDom.bubbleWidthCache[who] || 120;
          const halfW = bw * 0.5;
          const clamped = clampToVisibleViewport(headPos.x, headPos.y, halfW, headPos);
          const maxShift = Math.max(0, halfW - 18);
          const tailShift = Math.max(-maxShift, Math.min(maxShift, headPos.x - clamped.x));

          const txKey = `${clamped.x.toFixed(1)}|${clamped.y.toFixed(1)}|${tailShift.toFixed(1)}`;
          if (overlayDom.bubbleTransformCache[who] !== txKey) {
            overlayDom.bubbleTransformCache[who] = txKey;
            bubbleEl.style.transform = `translate3d(${clamped.x.toFixed(1)}px, ${clamped.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
            bubbleEl.style.setProperty('--tail-shift', `${tailShift.toFixed(1)}px`);
          }
        } else if (!bubbleEl.hidden) {
          bubbleEl.hidden = true;
          overlayDom.bubbleTransformCache[who] = '';
        }
      }

      if (typingEl) {
        const showTyping = needsTyping && Boolean(headPos);
        if (showTyping) {
          if (typingEl.hidden) {
            typingEl.hidden = false;
            overlayDom.typingWidthCache[who] = 0;
          }
          if (!overlayDom.typingWidthCache[who]) {
            overlayDom.typingWidthCache[who] = typingEl.offsetWidth || 48;
          }
          const halfW = (overlayDom.typingWidthCache[who] || 48) * 0.5;
          const clamped = clampToVisibleViewport(headPos.x, headPos.y, halfW, headPos);
          const txKey = `${clamped.x.toFixed(1)}|${clamped.y.toFixed(1)}`;
          if (overlayDom.typingTransformCache[who] !== txKey) {
            overlayDom.typingTransformCache[who] = txKey;
            typingEl.style.transform = `translate3d(${clamped.x.toFixed(1)}px, ${clamped.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
          }
        } else if (!typingEl.hidden) {
          typingEl.hidden = true;
          overlayDom.typingTransformCache[who] = '';
        }
      }
    }

    // Legacy mid-room proximity pill stays hidden in v3 (replaced by lower-left duet cloud)
    if (overlayDom.pill && overlayDom.pillVisible) {
      overlayDom.pill.hidden = true;
      overlayDom.pillVisible = false;
    }

    // Hold Hands pastel heart-ribbon link between clasped partners
    if (!handLinkEl || !handLinkEl.isConnected) {
      const existingLink = document.getElementById('coop-hand-link');
      if (existingLink) {
        handLinkEl = existingLink;
      } else {
        const el = document.createElement('div');
        el.id = 'coop-hand-link';
        el.className = 'coop-hand-link';
        el.hidden = true;
        el.innerHTML = buildHeartSvg(16, '#F48FA3');
        layer.appendChild(el);
        handLinkEl = el;
      }
    }
    const showHandLink = holdingHands && isSameRoom() && !modalOpen && !actors.you.seatId && !actors.her.seatId;
    if (showHandLink) {
      const midPt = projectRoomPointCached(svg, layer, (actors.you.x + actors.her.x) * 0.5, (actors.you.y + actors.her.y) * 0.5 - 26);
      if (midPt) {
        handLinkEl.hidden = false;
        handLinkEl.style.left = `${midPt.x.toFixed(1)}px`;
        handLinkEl.style.top = `${midPt.y.toFixed(1)}px`;
        handLinkEl.style.transform = '';
      } else {
        handLinkEl.hidden = true;
      }
    } else if (handLinkEl && !handLinkEl.hidden) {
      handLinkEl.hidden = true;
    }

    // Room Voice live speaking wave badge above active talkers
    for (const who of ['you', 'her']) {
      if (!voiceBadgeEls[who] || !voiceBadgeEls[who].isConnected) {
        const el = document.createElement('div');
        el.className = `coop-voice-badge coop-voice-badge--${who}`;
        el.hidden = true;
        el.innerHTML = `<span class="voice-eq"><i></i><i></i><i></i></span>`;
        layer.appendChild(el);
        voiceBadgeEls[who] = el;
      }
      const badge = voiceBadgeEls[who];
      const showVoice = Boolean(voiceSpeaking[who]) && !modalOpen;
      if (showVoice) {
        const anchor = getActorBubbleAnchor(who);
        const yLift = actors[who]?.bubbleText ? 34 : actors[who]?.typing ? 26 : 6;
        const pt = projectRoomPointCached(svg, layer, anchor.x + (who === 'you' ? -22 : 22), anchor.y - yLift);
        if (pt) {
          const clamped = clampToVisibleViewport(pt.x, pt.y, 24, pt);
          badge.hidden = false;
          badge.style.transform = `translate3d(${clamped.x.toFixed(1)}px, ${clamped.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        } else {
          badge.hidden = true;
        }
      } else if (!badge.hidden) {
        badge.hidden = true;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Main 60fps Loop
     ------------------------------------------------------------------------ */

  function stepFrame(now) {
    if (!running || destroyed || externallyPaused) {
      rafId = null;
      return;
    }
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    const powerProfile = power?.getProfile?.();
    if ((typeof document !== 'undefined' && document.hidden) || powerProfile?.mode === 'paused') {
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(stepFrame);

    const st = safeGetState();
    const modalOpenNow = isModalOrGameOpen();
    const sceneBlocked =
      !st.onboarding?.completed ||
      (st.ui?.activeDrawer === 'play' && st.ui?.playPhase === 'playing') ||
      modalOpenNow;
    if (sceneBlocked) {
      if (lastIdleCheckMs > 0 && now - lastIdleCheckMs < 250) {
        return;
      }
      lastIdleCheckMs = now;
      if (!st.onboarding?.completed || (st.ui?.activeDrawer === 'play' && st.ui?.playPhase === 'playing')) {
        return;
      }
    }

    if (power && !power.shouldRenderFrame(now, lastRenderMs)) {
      return;
    }

    const isActiveMotion = Boolean(
      pressedKeys.size > 0 ||
      walkTarget ||
      walkQueue.length > 0 ||
      duetAlign ||
      remoteTarget ||
      bot.walkTarget ||
      actors.you.moving ||
      actors.her.moving ||
      activeProjectiles.length > 0 ||
      actorVisualDirty ||
      pendingDuet
    );
    if (!isActiveMotion && lastRenderMs > 0 && now - lastRenderMs < 100) {
      return;
    }

    const dt = lastFrameMs ? Math.min(0.055, Math.max(0.001, (now - lastFrameMs) / 1000)) : 0.016;
    lastFrameMs = now;
    lastRenderMs = now;

    // Detect room switch or POV switch from state
    const activeRoom = getActiveRoomId();
    if (activeRoom !== currentRoomId) {
      applyRoomTransition(activeRoom);
    }

    const myWho = getMyWho();
    if (myWho !== lastMyWho) {
      lastMyWho = myWho;
      walkTarget = null;
      walkQueue = [];
      localStallMs = 0;
      pendingDuet = null;
      bot.walkTarget = null;
      botStallMs = 0;
    }

    const partnerWho = getPartnerWho();
    const myActor = actors[myWho];
    const partnerActor = actors[partnerWho];
    myActor.roomId = activeRoom;

    // Clear keys immediately if user opens a modal/game or focuses an input
    if (pressedKeys.size > 0 && (modalOpenNow || isTextInputFocused())) {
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
        if (myActor.seatId) {
          standUp(myWho, { silent: true });
        }
        walkTarget = null;
        walkQueue = [];
        localStallMs = 0;
        pendingDuet = null;
        if (kx !== 0 && ky !== 0) {
          kx *= Math.SQRT1_2;
          ky *= Math.SQRT1_2;
        }
        const next = clampToWalkMesh(
          activeRoom,
          myActor.x + kx * WALK_SPEED * dt,
          myActor.y + ky * WALK_SPEED * dt,
          st,
        );
        if (kx !== 0) {
          myActor.facing = kx > 0 ? 1 : -1;
        }
        myActor.x = next.x;
        myActor.y = next.y;
        resolveAvatarSeparation(myWho);
        myActor.moving = true;
        if (now - lastFootstepMs >= 320) {
          lastFootstepMs = now;
          playSoundCue('footTap');
        }
        emitNetMove(myWho);
      } else if (walkTarget) {
        // Keep homing if walking toward a live partner for a hug
        if (pendingDuet && pendingDuet.homingPartner) {
          const side = myActor.x <= partnerActor.x ? -44 : 44;
          walkTarget = clampToWalkMesh(activeRoom, partnerActor.x + side, partnerActor.y, st);
        }

        const dx = walkTarget.x - myActor.x;
        const dy = walkTarget.y - myActor.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 2.2) {
          myActor.x = walkTarget.x;
          myActor.y = walkTarget.y;
          resolveAvatarSeparation(myWho);
          if (walkQueue.length > 0) {
            walkTarget = walkQueue.shift();
            localStallMs = 0;
            myActor.moving = true;
          } else {
            myActor.moving = false;
            walkTarget = null;
            localStallMs = 0;
            emitNetMove(myWho, true);
          }
        } else {
          const step = Math.min(dist, WALK_SPEED * dt);
          const result = advanceWithSlide(
            activeRoom,
            st,
            myActor.x,
            myActor.y,
            walkTarget.x,
            walkTarget.y,
            step,
            dt,
            localStallMs,
          );
          localStallMs = result.stallMs;

          if (localStallMs >= 260) {
            localStallMs = 0;
            if (walkQueue.length > 0) {
              walkTarget = walkQueue.shift();
            } else {
              walkTarget = null;
              myActor.moving = false;
              emitNetMove(myWho, true);
            }
          } else {
            if (Math.abs(result.next.x - myActor.x) > 0.25) {
              myActor.facing = result.next.x >= myActor.x ? 1 : -1;
            } else if (Math.abs(dx) > 1.2) {
              myActor.facing = dx >= 0 ? 1 : -1;
            }
            myActor.x = result.next.x;
            myActor.y = result.next.y;
            resolveAvatarSeparation(myWho);
            myActor.moving = true;
            if (now - lastFootstepMs >= 320) {
              lastFootstepMs = now;
              playSoundCue('footTap');
            }
            emitNetMove(myWho);
          }
        }
      } else if (myActor.moving) {
        myActor.moving = false;
        localStallMs = 0;
        emitNetMove(myWho, true);
      }

      // 3. Remote Partner Exponential Interpolation, Hold Hands Follow, OR Solo Companion Bot
      if (holdingHands && isSameRoom() && !actors.you.seatId && !actors.her.seatId) {
        const leaderWho = handLeader === 'you' || handLeader === 'her' ? handLeader : myWho;
        const followerWho = leaderWho === 'you' ? 'her' : 'you';
        const leaderActor = actors[leaderWho];
        const followerActor = actors[followerWho];
        if (!isLiveHumanPeerConnected() || leaderWho === myWho) {
          const side = leaderActor.facing >= 0 ? -34 : 34;
          const desired = clampToWalkMesh(activeRoom, leaderActor.x + side, leaderActor.y + 2, st);
          const fdx = desired.x - followerActor.x;
          const fdy = desired.y - followerActor.y;
          const fdist = Math.hypot(fdx, fdy);
          if (fdist > 2.5) {
            const followAlpha = 1 - Math.exp(-9 * dt);
            followerActor.x += fdx * followAlpha;
            followerActor.y += fdy * followAlpha;
            followerActor.moving = leaderActor.moving || fdist > 5;
            followerActor.facing = leaderActor.facing;
          } else {
            followerActor.moving = false;
            followerActor.facing = leaderActor.facing;
          }
          actorVisualDirty = true;
        }
      } else if (isLiveHumanPeerConnected()) {
        if (bot.walkTarget) pauseBotImmediately();
        if (remoteTarget) {
          partnerActor.roomId = remoteTarget.roomId || activeRoom;
          const ageSec = Math.max(0, (now - (remoteTarget.receivedAt || now)) / 1000);
          const fresh = ageSec < 0.45;
          let targetX = remoteTarget.x;
          let targetY = remoteTarget.y;

          // Velocity / target dead-reckoning (capped at 180ms to avoid overshoot)
          if (remoteTarget.moving && fresh) {
            const predT = Math.min(0.18, ageSec);
            if (Number.isFinite(remoteTarget.tx) && Number.isFinite(remoteTarget.ty)) {
              const tdx = remoteTarget.tx - remoteTarget.x;
              const tdy = remoteTarget.ty - remoteTarget.y;
              const tdist = Math.hypot(tdx, tdy);
              if (tdist > 1) {
                const travel = Math.min(tdist, WALK_SPEED * predT);
                targetX = remoteTarget.x + (tdx / tdist) * travel;
                targetY = remoteTarget.y + (tdy / tdist) * travel;
              }
            } else if (Math.abs(remoteTarget.vx || 0) > 1 || Math.abs(remoteTarget.vy || 0) > 1) {
              targetX = remoteTarget.x + (remoteTarget.vx || 0) * predT;
              targetY = remoteTarget.y + (remoteTarget.vy || 0) * predT;
            }
            const clampedPred = clampToWalkMesh(partnerActor.roomId, targetX, targetY, st);
            targetX = clampedPred.x;
            targetY = clampedPred.y;
          }

          const alpha = 1 - Math.exp(-18 * dt);
          const dx = targetX - partnerActor.x;
          const dy = targetY - partnerActor.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 0.35) {
            partnerActor.x = targetX;
            partnerActor.y = targetY;
            partnerActor.moving = Boolean(remoteTarget.moving) && fresh;
          } else {
            partnerActor.x += dx * alpha;
            partnerActor.y += dy * alpha;
            partnerActor.moving = (Boolean(remoteTarget.moving) && fresh) || dist > 1.3;
          }

          if (remoteTarget.facing != null) {
            partnerActor.facing = normalizeFacing(remoteTarget.facing, partnerActor.facing);
          } else if (Math.abs(dx) > 1) {
            partnerActor.facing = dx >= 0 ? 1 : -1;
          }
          actorVisualDirty = true;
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

    // 4b. Spawn subtle warm-cream footstep dust puffs while either actor moves
    if (!modalOpenNow) {
      for (const who of ['you', 'her']) {
        if (actors[who].moving && now - lastDustMs[who] >= 210) {
          lastDustMs[who] = now;
          spawnFootDust(who);
        }
      }
    }

    // 4c. Notify host when proximity changes
    const proxNow = isInProximity();
    if (proxNow !== lastInProximity) {
      lastInProximity = proxNow;
      onProximityChange?.(proxNow, getDistance());
    }

    // 5. Update Bezier projectiles, SVG transforms & HTML overlay nodes at 60fps
    if (activeProjectiles.length > 0) {
      updateProjectiles(dt, now);
    }
    const anyMoving = Boolean(
      actors.you.moving ||
      actors.her.moving ||
      duetAlign ||
      walkTarget ||
      bot.walkTarget ||
      remoteTarget
    );
    syncStateActorsMirror();
    if (anyMoving || actorVisualDirty) {
      actorVisualDirty = false;
      syncSvgActors(false);
    }
    updateOverlayPositions(now, modalOpenNow);
  }

  /* ------------------------------------------------------------------------
     Room Transition & Direct Movement Helpers
     ------------------------------------------------------------------------ */

  function applyRoomTransition(nextRoomId) {
    const valid = (ROOMS_CATALOG.some((r) => r.id === nextRoomId) || isDestinationId(nextRoomId)) ? nextRoomId : 'bakery';
    const st = safeGetState();
    currentRoomId = valid;
    walkTarget = null;
    walkQueue = [];
    localStallMs = 0;
    botStallMs = 0;
    pendingDuet = null;
    duetAlign = null;
    bot.walkTarget = null;

    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    const spawn = ROOM_SPAWNS[valid] || ROOM_SPAWNS.bakery;
    const myPos = clampToWalkMesh(valid, spawn[myWho].x, spawn[myWho].y, st);
    const partnerPos = clampToWalkMesh(valid, spawn[partnerWho].x, spawn[partnerWho].y, st);

    actors[myWho].x = myPos.x;
    actors[myWho].y = myPos.y;
    actors[myWho].facing = spawn[myWho].facing;
    actors[myWho].moving = false;
    actors[myWho].seatId = null;
    actors[myWho].seatSlot = null;
    actors[myWho].roomId = valid;

    if (!isLiveHumanPeerConnected()) {
      actors[partnerWho].x = partnerPos.x;
      actors[partnerWho].y = partnerPos.y;
      actors[partnerWho].facing = spawn[partnerWho].facing;
      actors[partnerWho].moving = false;
      actors[partnerWho].seatId = null;
      actors[partnerWho].seatSlot = null;
      actors[partnerWho].roomId = valid;
      resolveAvatarSeparation(partnerWho);
    }

    syncStateActorsMirror();
    syncSvgActors(true);
    emitNetMove(getMyWho(), true);
  }

  function walkTo(x, y, whoArg) {
    const who = whoArg === 'you' || whoArg === 'her' ? whoArg : getMyWho();
    const roomId = getActiveRoomId();
    const dest = clampToWalkMesh(roomId, x, y, safeGetState());

    if (who === getMyWho()) {
      duetAlign = null;
      pendingDuet = null;
      walkQueue = [];
      localStallMs = 0;
      if (DUET_POSE_IDS.has(actors[who].pose)) {
        actors[who].pose = 'idle';
        actors[who].expression = 'idle';
        actorTimers[who].poseUntil = 0;
        onPoseUpdate?.(who, { ...actors[who] });
      }
      walkTarget = dest;
      spawnFloorRipple(dest.x, dest.y);
      syncSvgActors(false);
    } else if (!isLiveHumanPeerConnected()) {
      bot.walkTarget = { x: dest.x, y: dest.y, speed: BOT_HUG_SPEED };
      botStallMs = 0;
    }
    return dest;
  }

  /* ------------------------------------------------------------------------
     DOM Event Handlers (Tap-to-Walk, Drag, WASD/Arrows, Enter, 1..8)
     ------------------------------------------------------------------------ */

  function handleStagePointerDown(e) {
    if (destroyed || isModalOrGameOpen()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    lastRenderMs = 0;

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
    const isAnyAvatar = isPartnerAvatar || isSelfAvatar;

    const actionEl = e.target?.closest?.('[data-action]');
    const actionName = actionEl?.getAttribute?.('data-action') || '';

    // Never hijack explicit floor props (notes, pets, gifts, decor chalk anchors, drawers)
    if (actionName && NON_WALK_FLOOR_ACTIONS.has(actionName) && !isAnyAvatar) {
      return;
    }

    // In Decor mode, let clicks on room spots select them instead of walking
    if (actionName === 'tap-spot' && safeGetState()?.ui?.activeDrawer === 'decor' && !isAnyAvatar) {
      return;
    }

    // Ignore clicks on [data-action] props/anchors unless tapping floor (y >= 244) or an avatar
    if (actionEl && rawPt.y < FLOOR_CLICK_MIN_Y && !isAnyAvatar) {
      return;
    }

    // Ignore wall/sky clicks above floor unless tapping an avatar (head/hat anywhere works!)
    if (rawPt.y < FLOOR_CLICK_MIN_Y && !isAnyAvatar) {
      return;
    }

    // Avatar click vs drag: defer handleTapAvatar to pointerup if not dragged > 10px
    if (isAnyAvatar) {
      lastConsumedStageClickAt = performance.now();
      pendingAvatarTap = {
        who: tappedWho,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
      };
      return;
    }

    const roomId = getActiveRoomId();
    const dest = clampToWalkMesh(roomId, rawPt.x, rawPt.y, safeGetState());

    if (actors[myWho]?.seatId) {
      standUp(myWho, { silent: true });
    }
    duetAlign = null;
    pendingDuet = null;
    walkQueue = [];
    localStallMs = 0;
    walkTarget = dest;
    draggingWalk = true;
    activePointerId = e.pointerId;
    lastDragRippleMs = performance.now();
    lastDragRipplePos = { x: dest.x, y: dest.y };
    lastConsumedStageClickAt = performance.now();

    spawnFloorRipple(dest.x, dest.y);
    playSoundCue('footTap');
  }

  function handleWindowPointerMove(e) {
    if (destroyed) return;

    if (pendingAvatarTap && e.pointerId === pendingAvatarTap.pointerId) {
      const dragDist = Math.hypot(e.clientX - pendingAvatarTap.startX, e.clientY - pendingAvatarTap.startY);
      if (dragDist > 10) {
        pendingAvatarTap = null;
      }
    }

    if (!draggingWalk || e.pointerId !== activePointerId) return;
    if (isModalOrGameOpen()) {
      draggingWalk = false;
      activePointerId = null;
      return;
    }

    const svg = resolveRoomSvg();
    if (!svg) return;
    const rawPt = clientToRoomCoords(svg, e.clientX, e.clientY);
    if (!rawPt) return;

    const dest = clampToWalkMesh(getActiveRoomId(), rawPt.x, rawPt.y, safeGetState());
    walkQueue = [];
    localStallMs = 0;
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
    if (pendingAvatarTap && e.pointerId === pendingAvatarTap.pointerId) {
      const tap = pendingAvatarTap;
      pendingAvatarTap = null;
      const dragDist = Math.hypot(e.clientX - tap.startX, e.clientY - tap.startY);
      if (dragDist <= 10 && !destroyed && !isModalOrGameOpen()) {
        handleTapAvatar(tap.who);
      }
    }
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
      lastRenderMs = 0;
      walkTarget = null;
      walkQueue = [];
      localStallMs = 0;
      pendingDuet = null;
      return;
    }

    // 2. Global Desktop Hotkey: Enter focuses #chat-input (unless activating a button/link)
    if (e.key === 'Enter' && !e.repeat) {
      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      if (activeEl && typeof activeEl.matches === 'function' && activeEl.matches('button, a, [role="button"], input, textarea, select')) {
        return;
      }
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
    pendingAvatarTap = null;
  }

  function handleVisibilityChange() {
    if (typeof document !== 'undefined' && document.hidden) {
      clearPressedKeys();
      draggingWalk = false;
      activePointerId = null;
      pendingAvatarTap = null;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (running && !destroyed && !externallyPaused && rafId === null && typeof requestAnimationFrame === 'function') {
      lastFrameMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      lastRenderMs = 0;
      rafId = requestAnimationFrame(stepFrame);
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
      const targetRoom = (ROOMS_CATALOG.some((r) => r.id === rawRoom) || isDestinationId(rawRoom)) ? rawRoom : getActiveRoomId();
      const clamped = clampToWalkMesh(targetRoom, rawX, rawY, safeGetState());
      const prevRoom = remoteTarget?.roomId;
      const rawFacing = msg.facing ?? msg.pose?.facing;
      const remoteSeatId = msg.seatId ?? msg.pose?.seatId ?? null;
      const remoteSeatSlot = Number.isInteger(msg.seatSlot ?? msg.pose?.seatSlot) ? (msg.seatSlot ?? msg.pose?.seatSlot) : null;

      if (remoteSeatId !== actors[partnerWho].seatId || remoteSeatSlot !== actors[partnerWho].seatSlot) {
        if (remoteSeatId) {
          applySeatPoseInPlace(partnerWho, remoteSeatId, remoteSeatSlot ?? 1);
          remoteTarget = null;
          return;
        } else {
          clearSeatPoseInPlace(partnerWho);
        }
      } else if (remoteSeatId) {
        remoteTarget = null;
        return;
      }

      const rawSeq = msg.seq ?? msg.pose?.seq;
      const incomingSeq = Number.isFinite(Number(rawSeq)) ? Math.floor(Number(rawSeq)) : null;
      if (incomingSeq !== null && incomingSeq < lastRemoteMoveSeq) {
        return;
      }
      if (incomingSeq !== null) {
        lastRemoteMoveSeq = incomingSeq;
      }

      const wasMissing = !remoteTarget;
      const rawVx = Number(msg.vx ?? msg.pose?.vx);
      const rawVy = Number(msg.vy ?? msg.pose?.vy);
      const rawTx = msg.tx ?? msg.pose?.tx;
      const rawTy = msg.ty ?? msg.pose?.ty;
      remoteTarget = {
        x: clamped.x,
        y: clamped.y,
        vx: Number.isFinite(rawVx) ? rawVx : 0,
        vy: Number.isFinite(rawVy) ? rawVy : 0,
        tx: Number.isFinite(Number(rawTx)) ? Number(rawTx) : null,
        ty: Number.isFinite(Number(rawTy)) ? Number(rawTy) : null,
        seq: incomingSeq,
        facing: rawFacing != null ? normalizeFacing(rawFacing, actors[partnerWho].facing) : null,
        moving: Boolean(msg.moving ?? msg.pose?.moving),
        roomId: targetRoom,
        receivedAt: performance.now(),
      };
      // Wake frame loop immediately so idle throttle never slows partner motion
      lastRenderMs = 0;
      if (running && !destroyed && !externallyPaused && !rafId) {
        rafId = requestAnimationFrame(stepFrame);
      }

      // Snap only when idle on first sync or on cross-room change to prevent sliding
      if ((wasMissing && !remoteTarget.moving) || (prevRoom && prevRoom !== targetRoom)) {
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
      if (actionId === 'hold_hands') {
        const active = Boolean(msg?.active ?? msg?.payload?.active);
        const leader = msg?.leader || msg?.payload?.leader || getPartnerWho();
        setHoldingHands(active, { leader, fromRemote: true });
        return;
      }
      triggerCoopAction(actionId, {
        fromRemote: true,
        x: msg?.x ?? msg?.payload?.x,
        y: msg?.y ?? msg?.payload?.y,
      });
    };
    addSub('coop', handleRemoteCoop);
    addSub('coop_action', handleRemoteCoop);
    addSub('coopAction', handleRemoteCoop);

    addSub('room_interact', (msg) => {
      markPeerOnline(true);
      const propId = msg?.propId || msg?.payload?.propId;
      if (propId) {
        triggerRoomProp(propId, { fromRemote: true });
      }
    });

    addSub('face_react', (msg) => {
      markPeerOnline(true);
      const faceId = typeof msg === 'string'
        ? msg
        : (msg?.faceId || msg?.face || msg?.id || msg?.payload?.faceId || msg?.payload?.face);
      if (!faceId) return;
      const rawWho = msg?.who || msg?.role;
      const who = rawWho === 'you' || rawWho === 'her' ? rawWho : getPartnerWho();
      triggerFunnyFace(faceId, { broadcast: false, fromRemote: true, who });
    });

    addSub('nudge', (msg) => {
      markPeerOnline(true);
      const fromName = typeof msg === 'string'
        ? msg
        : (msg?.name || msg?.fromName || msg?.payload?.name || getDisplayName(getPartnerWho()));
      triggerNudgeWave(fromName);
    });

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
      window.addEventListener('resize', handleWindowResize, { passive: true });
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      window.addEventListener('blur', handleWindowBlur);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      cameraElBound = document.getElementById('diorama-camera');
      if (cameraElBound) {
        cameraElBound.addEventListener('transitionend', handleCameraTransitionEnd);
      }
    }

    subscribeNet();
    syncStateActorsMirror();
    syncSvgActors(true);
    lastInProximity = isInProximity();

    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(stepFrame);
    }
  }

  function syncRoomDom() {
    bindStageListeners();
    ensureOverlayLayer();
    cachedSvg = null;
    invalidateProjection();
    actorDom.you.el = null;
    actorDom.her.el = null;
    for (const who of ['you', 'her']) {
      if (actors[who]?.seatId) {
        swapActorSvgSeated(who, true);
      }
    }
    syncSvgActors(true);
    updateOverlayPositions(performance.now());
  }

  function reset() {
    pauseBotImmediately();
    clearPressedKeys();
    walkTarget = null;
    walkQueue = [];
    pendingDuet = null;
    duetAlign = null;
    draggingWalk = false;
    activePointerId = null;
    pendingAvatarTap = null;
    localStallMs = 0;
    botStallMs = 0;

    for (const p of activeProjectiles) {
      p.el?.remove?.();
    }
    activeProjectiles.length = 0;

    const roomId = getActiveRoomId();
    const st = safeGetState();
    const spawn = ROOM_SPAWNS[roomId] || ROOM_SPAWNS.bakery;
    for (const who of ['you', 'her']) {
      const pos = clampToWalkMesh(roomId, spawn[who].x, spawn[who].y, st);
      actors[who].x = pos.x;
      actors[who].y = pos.y;
      actors[who].facing = spawn[who].facing;
      actors[who].moving = false;
      actors[who].pose = 'idle';
      actors[who].expression = 'idle';
      actors[who].bubbleText = '';
      actors[who].emoteId = null;
      actors[who].typing = false;
      actors[who].roomId = roomId;
      actorTimers[who].bubbleUntil = 0;
      actorTimers[who].emoteUntil = 0;
      actorTimers[who].poseUntil = 0;
      actorTimers[who].exprUntil = 0;
      actorTimers[who].typingUntil = 0;
    }

    syncStateActorsMirror();
    syncSvgActors(true);
    updateOverlayPositions(performance.now());
    lastInProximity = isInProximity();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;

    if (rafId != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (resizeRafId != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = null;
    }
    for (const who of ['you', 'her']) {
      if (poseRestartRaf[who]) {
        cancelAnimationFrame(poseRestartRaf[who]);
        poseRestartRaf[who] = 0;
      }
    }
    if (propBounceRaf) {
      cancelAnimationFrame(propBounceRaf);
      propBounceRaf = 0;
    }
    if (furnitureWalkTimer) {
      clearTimeout(furnitureWalkTimer);
      furnitureWalkTimer = null;
    }
    lastRemoteMoveSeq = -1;

    pauseBotImmediately();
    clearPressedKeys();
    walkQueue = [];
    pendingAvatarTap = null;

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

    if (stageEl && stageListenersBound) {
      stageEl.removeEventListener('pointerdown', handleStagePointerDown);
      stageListenersBound = false;
    }

    if (overlayDom.pill) {
      if (overlayDom.onPillPointerDown) {
        overlayDom.pill.removeEventListener('pointerdown', overlayDom.onPillPointerDown);
        overlayDom.onPillPointerDown = null;
      }
      if (overlayDom.onPillClick) {
        overlayDom.pill.removeEventListener('click', overlayDom.onPillClick);
        overlayDom.onPillClick = null;
      }
    }

    if (cameraElBound) {
      cameraElBound.removeEventListener('transitionend', handleCameraTransitionEnd);
      cameraElBound = null;
    }
    projectionCache.valid = false;
    projectionCache.svg = null;
    projectionCache.layer = null;
    projectionCache.viewportEl = null;
    projectionCache.overlayRect = null;
    projectionCache.ctm = null;

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
  }

  function swapActorSvgSeated(who, seatedFlag) {
    const cache = resolveActorSvgNode(who);
    const el = cache.el;
    if (!el) return;
    const st = safeGetState();
    const look = st?.avatars?.[who];
    const actor = actors[who];
    if (!look || !actor || typeof renderChibiAvatar !== 'function') return;
    const slotWrap = el.querySelector('.coop-actor-flip-box > g');
    if (slotWrap) {
      slotWrap.innerHTML = renderChibiAvatar(look, {
        who,
        expression: actor.expression === 'idle' ? 'normal' : actor.expression,
        seated: Boolean(seatedFlag),
        flipX: false,
        standalone: false,
        speechText: '',
        moving: false,
      });
      cache.faceEl = el.querySelector('.chibi-face');
      cache.walkRigEl = el.querySelector('.chibi-walk-rig');
      cache.lastExpr = null;
    }
  }

  let lastSeatBonusAt = 0;

  function resolveOccupiedSeatSlot(actor, seat) {
    if (actor.seatSlot === 0 || actor.seatSlot === 1) return actor.seatSlot;
    const s0 = seat?.slots?.[0];
    const s1 = seat?.slots?.[1];
    if (s0 && s1) {
      return Math.abs(actor.x - s0.x) <= Math.abs(actor.x - s1.x) ? 0 : 1;
    }
    return 0;
  }

  function applySeatPoseInPlace(who, seatId, slotIndex) {
    const st = safeGetState();
    const roomId = getActiveRoomId();
    const seats = getRoomSeats(roomId, st);
    const seat = seats[seatId];
    const actor = actors[who];
    if (!seat || !actor) return false;
    let safeSlot = slotIndex === 0 ? 0 : 1;

    // Guarantee two actors on the same seat ALWAYS occupy opposite slots (never stack at the same x)
    const otherWho = who === 'you' ? 'her' : 'you';
    const otherActor = actors[otherWho];
    if (otherActor && otherActor.seatId === seatId) {
      const otherSlot = resolveOccupiedSeatSlot(otherActor, seat);
      otherActor.seatSlot = otherSlot;
      if (safeSlot === otherSlot) {
        safeSlot = otherSlot === 0 ? 1 : 0;
      }
    }

    const slot = seat.slots[safeSlot] || seat.slots[0];

    actor.seatId = seatId;
    actor.seatSlot = safeSlot;
    actor.seatDepthY = seat.depthY;
    actor.seatScale = seat.scale;
    actor.x = slot.x;
    actor.y = slot.y;
    actor.facing = slot.facing;
    actor.moving = false;
    actor.pose = 'seated';
    actor.expression = 'happy';

    if (who === getPartnerWho()) {
      bot.walkTarget = null;
      botStallMs = 0;
    }

    swapActorSvgSeated(who, true);
    syncStateActorsMirror();
    syncSvgActors(true);
    return true;
  }

  function clearSeatPoseInPlace(who) {
    const actor = actors[who];
    if (!actor || !actor.seatId) return false;
    const st = safeGetState();
    const roomId = getActiveRoomId();
    const seats = getRoomSeats(roomId, st);
    const seat = seats[actor.seatId];
    actor.seatId = null;
    actor.seatSlot = null;
    actor.seatDepthY = null;
    actor.seatScale = null;
    actor.pose = 'idle';
    if (seat?.approach) {
      const safe = clampToWalkMesh(roomId, seat.approach.x, seat.approach.y, st);
      actor.x = safe.x;
      actor.y = safe.y;
    }
    swapActorSvgSeated(who, false);
    syncStateActorsMirror();
    syncSvgActors(true);
    return true;
  }

  function sitOnSeat(seatId, opts = {}) {
    const st = safeGetState();
    const roomId = getActiveRoomId();
    const seats = getRoomSeats(roomId, st);
    const seat = seats[seatId];
    if (!seat) return false;
    const myWho = getMyWho();
    const partnerWho = getPartnerWho();

    if (actors[myWho].seatId === seatId) {
      standUp(myWho);
      return false;
    }

    const partnerActor = actors[partnerWho];
    const partnerAlreadyHere = Boolean(partnerActor && partnerActor.seatId === seatId);
    let slotIdx = 0;
    if (partnerAlreadyHere) {
      const occupiedSlot = resolveOccupiedSeatSlot(partnerActor, seat);
      partnerActor.seatSlot = occupiedSlot;
      slotIdx = occupiedSlot === 0 ? 1 : 0;
    }

    walkTarget = null;
    walkQueue = [];
    duetAlign = null;
    pendingDuet = null;
    applySeatPoseInPlace(myWho, seatId, slotIdx);
    playSoundCue('hug');
    spawnBurstAtRoomPoint(actors[myWho].x, actors[myWho].y - 36, 'hearts');
    emitNetMove(myWho, true);

    if (!opts.silent) {
      onToast?.(`Cozy seat on ${seat.label}! Tap floor to stand up.`, { icon: 'heart', tone: 'rose', duration: 2200 });
    }

    // If partner is already sitting here (e.g., after a POV switch or co-op), celebrate immediately
    if (partnerAlreadyHere) {
      spawnBurstAtRoomPoint((actors.you.x + actors.her.x) / 2, actors[myWho].y - 46, 'hearts');
      const now = Date.now();
      if (now - lastSeatBonusAt > COOP_COIN_COOLDOWN_MS) {
        lastSeatBonusAt = now;
        onAwardCoins?.(5);
        spawnCoinPop((actors.you.x + actors.her.x) / 2, actors[myWho].y - 54, 5);
      }
      return true;
    }

    // Solo Partner Companion Bot happily joins you in the unoccupied opposite slot!
    if ((isBotActive() && !opts.noBotJoin) || holdingHands || opts.immediateBotJoin) {
      const joinDelay = holdingHands || opts.immediateBotJoin ? 120 : 650;
      scheduleTimeout(() => {
        if (destroyed || actors[myWho].seatId !== seatId) return;
        if (actors[partnerWho]?.seatId === seatId) return;
        const myCurrentSlot = resolveOccupiedSeatSlot(actors[myWho], seat);
        const otherSlot = myCurrentSlot === 0 ? 1 : 0;
        applySeatPoseInPlace(partnerWho, seatId, otherSlot);
        showSpeechBubble(partnerWho, holdingHands ? 'Sitting right beside you!' : 'Saving the best seat next to you!');
        spawnBurstAtRoomPoint((actors.you.x + actors.her.x) / 2, actors[myWho].y - 46, 'hearts');
        playSoundCue('heart');
        const now = Date.now();
        if (now - lastSeatBonusAt > COOP_COIN_COOLDOWN_MS) {
          lastSeatBonusAt = now;
          onAwardCoins?.(5);
          spawnCoinPop((actors.you.x + actors.her.x) / 2, actors[myWho].y - 54, 5);
        }
      }, joinDelay);
    }
    return true;
  }

  function standUp(whoArg = null, opts = {}) {
    const who = whoArg === 'you' || whoArg === 'her' ? whoArg : getMyWho();
    if (!actors[who]?.seatId) return false;
    clearSeatPoseInPlace(who);
    if (who === getMyWho()) {
      emitNetMove(who, true);
      if (isBotActive() && actors[getPartnerWho()]?.seatId) {
        scheduleTimeout(() => {
          if (!destroyed && actors[getPartnerWho()]?.seatId) {
            clearSeatPoseInPlace(getPartnerWho());
          }
        }, 420);
      }
      if (!opts.silent) {
        playSoundCue('footTap');
      }
    }
    return true;
  }

  function sitTogetherNearest(opts = {}) {
    const myWho = getMyWho();
    if (actors[myWho]?.seatId && !opts.immediateBotJoin) {
      return standUp(myWho);
    }
    const st = safeGetState();
    const seats = Object.values(getRoomSeats(getActiveRoomId(), st));
    if (seats.length === 0) return false;
    seats.sort((a, b) => {
      const da = Math.hypot(a.approach.x - actors[myWho].x, a.approach.y - actors[myWho].y);
      const db = Math.hypot(b.approach.x - actors[myWho].x, b.approach.y - actors[myWho].y);
      return da - db;
    });
    return sitOnSeat(seats[0].id, opts);
  }

  function setHoldingHands(active, opts = {}) {
    const next = Boolean(active);
    const myWho = getMyWho();
    if (next) {
      if (actors.you?.seatId) clearSeatPoseInPlace('you');
      if (actors.her?.seatId) clearSeatPoseInPlace('her');
      holdingHands = true;
      handLeader = opts.leader === 'you' || opts.leader === 'her' ? opts.leader : myWho;
      actors.you.expression = 'blush';
      actors.her.expression = 'blush';
      actorTimers.you.exprUntil = performance.now() + 2600;
      actorTimers.her.exprUntil = performance.now() + 2600;
      playSoundCue('heart');
      spawnBurstAtRoomPoint((actors.you.x + actors.her.x) * 0.5, (actors.you.y + actors.her.y) * 0.5 - 32, 'hearts');
      if (!opts.fromRemote) {
        try {
          net?.sendCoopAction?.({ action: 'hold_hands', active: true, leader: handLeader });
        } catch {
          // Ignore offline errors
        }
        onToast?.('Holding hands! Tap anywhere to stroll together.', { icon: 'holdHands', tone: 'rose', duration: 2400 });
      }
    } else {
      holdingHands = false;
      handLeader = null;
      if (!opts.fromRemote) {
        try {
          net?.sendCoopAction?.({ action: 'hold_hands', active: false });
        } catch {
          // Ignore offline errors
        }
        playSoundCue('wave');
        onToast?.('Let go of hands.', { icon: 'wave', tone: 'oat', duration: 1600 });
      }
    }
    onHoldHandsChange?.(holdingHands);
    actorVisualDirty = true;
    return holdingHands;
  }

  function toggleHoldHands(opts = {}) {
    return setHoldingHands(!holdingHands, opts);
  }

  function setVoiceSpeaking(who, active) {
    if (who !== 'you' && who !== 'her') return;
    voiceSpeaking[who] = Boolean(active);
    actorVisualDirty = true;
  }

  function walkToFurnitureAndPlay(propId, gameId, onArrive) {
    const link = FURNITURE_GAME_LINKS?.[propId];
    const targetGameId = gameId || link?.gameId;
    if (!targetGameId) return false;
    const myWho = getMyWho();
    if (actors[myWho]?.seatId) standUp(myWho, { silent: true });
    if (link) {
      walkTo(link.walkX, link.walkY, myWho);
      showSpeechBubble(myWho, link.quip, 2200);
      spawnBurstAtRoomPoint(link.walkX, link.walkY - 26, 'sparkles');
    }
    playSoundCue('curious');
    if (furnitureWalkTimer) clearTimeout(furnitureWalkTimer);
    furnitureWalkTimer = setTimeout(() => {
      furnitureWalkTimer = null;
      if (!destroyed && typeof onArrive === 'function') {
        onArrive(targetGameId);
      }
    }, 460);
    return true;
  }

  const PROP_REACTIONS = {
    bakery_plant:    { x: 28,  y: 52,  burst: 'sparkles', sound: 'curious', line: 'Soft leaves rustled gently in the breeze.', sel: '.bakery-hanging-plant' },
    bakery_clock:    { x: 132, y: 52,  burst: 'music',    sound: 'wave',    line: () => `Tick-tock! Cozy hour is ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`, sel: '.bakery-wall-clock' },
    bakery_bell:     { x: 24,  y: 232, burst: 'sparkles', sound: 'high_five', line: 'Ding! Fresh warmth served for two.', sel: '.bakery-service-bell' },
    bakery_fig:      { x: 388, y: 286, burst: 'sparkles', sound: 'curious', line: 'The fiddle-leaf fig gave a happy wiggle!', sel: '.bakery-floor-fig' },
    bakery_wall:     { x: 82,  y: 102, burst: 'hearts',   sound: 'heart',   line: 'Our favorite Polaroid memories swayed softly.', sel: '.spot-spot_wall' },
    bakery_window:   { x: 214, y: 102, burst: 'sparkles', sound: 'share_tea', line: 'A gentle morning breeze drifted through the window!', sel: '.spot-spot_window' },
    bakery_bowls:    { x: 62,  y: 444, burst: 'hearts',   sound: 'pop',     line: 'Refilled fresh water and crunchy treats for the pets!', sel: '[data-prop-id="bakery_bowls"]' },
    garden_pergola:  { x: 204, y: 66,  burst: 'hearts',   sound: 'yay',     line: 'Blossom petals floated lazily down from the pergola!', sel: '.spot-patio_pergola' },
    loft_skylight:   { x: 204, y: 76,  burst: 'sparkles', sound: 'yay',     line: 'A shooting star blinked overhead! Make a quiet wish.', sel: '.spot-loft_skylight' },
    paris_eiffel:    { x: 200, y: 158, burst: 'sparkles', sound: 'yay',     line: 'The Eiffel lights twinkled just for us!', sel: '.paris-eiffel-prop' },
    beach_sandcastle:{ x: 200, y: 274, burst: 'sparkles', sound: 'share_tea', line: 'A tiny wave splashed our sandcastle moat!', sel: '.beach-sandcastle-prop' },
    kyoto_shrine:    { x: 200, y: 186, burst: 'hearts',   sound: 'high_five', line: 'Ding! Our wish echoed gently over the cherry trees.', sel: '.kyoto-shrine-prop' },
    alps_snowman:    { x: 200, y: 272, burst: 'sparkles', sound: 'giggle',  line: 'Poof! A soft snowball shimmer drifted past.', sel: '.alps-snowman-prop' },
    santorini_bell:  { x: 200, y: 268, burst: 'sparkles', sound: 'high_five', line: 'Bong! Our cliffside wish echoed across the Aegean sea.', sel: '.santorini-bell-prop' },
    aurora_scope:    { x: 200, y: 272, burst: 'sparkles', sound: 'yay',     line: 'Emerald light ribbons shimmered right through the lens!', sel: '.aurora-scope-prop' },
    venice_bell:     { x: 200, y: 270, burst: 'hearts',   sound: 'wave',    line: 'Ring! A friendly gondola glided gently beneath the arch.', sel: '.venice-bell-prop' },
    seoul_lantern:   { x: 200, y: 270, burst: 'sparkles', sound: 'yay',     line: 'Our moon-rabbit lantern glowed golden against the alley sky!', sel: '.seoul-lantern-prop' },
    tuscany_fountain:{ x: 200, y: 272, burst: 'sparkles', sound: 'share_tea', line: 'Plish! Cool courtyard sparkles danced among the sunflowers.', sel: '.tuscany-fountain-prop' },
    maldives_chime:  { x: 200, y: 270, burst: 'music',    sound: 'heart',   line: 'Chime! Sea-glass bells sang with the turquoise breeze.', sel: '.maldives-chime-prop' },
  };

  function triggerRoomProp(propId, opts = {}) {
    const cfg = PROP_REACTIONS[propId];
    if (!cfg) return false;
    spawnBurstAtRoomPoint(cfg.x, cfg.y, cfg.burst);
    playSoundCue(cfg.sound);

    const svg = resolveRoomSvg();
    if (svg && cfg.sel) {
      const targetEl = svg.querySelector(cfg.sel);
      if (targetEl) {
        if (propBounceRaf) cancelAnimationFrame(propBounceRaf);
        targetEl.classList.remove('is-prop-bounced');
        propBounceRaf = requestAnimationFrame(() => {
          propBounceRaf = 0;
          if (!destroyed && targetEl.isConnected) {
            targetEl.classList.add('is-prop-bounced');
            scheduleTimeout(() => targetEl.classList.remove('is-prop-bounced'), 480);
          }
        });
      }
    }

    const line = typeof cfg.line === 'function' ? cfg.line() : cfg.line;
    if (!opts.fromRemote) {
      showSpeechBubble(getMyWho(), line, 2900);
      try {
        net?.sendRoomInteract?.({ propId, roomId: getActiveRoomId() });
      } catch {
        // Ignore offline errors
      }
    } else {
      showSpeechBubble(getPartnerWho(), line, 2900);
    }
    return true;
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
    reset,
    setPaused(paused) {
      const next = Boolean(paused);
      if (externallyPaused === next) return;
      externallyPaused = next;
      if (externallyPaused) {
        clearPressedKeys();
        draggingWalk = false;
        activePointerId = null;
        pendingAvatarTap = null;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (running && !destroyed && rafId === null && typeof requestAnimationFrame === 'function') {
        lastFrameMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
        lastRenderMs = 0;
        rafId = requestAnimationFrame(stepFrame);
      }
    },
    syncRoomDom,
    onRoomRendered: syncRoomDom,
    invalidateProjection,
    setRoom(roomId) {
      if (actors.you?.seatId) clearSeatPoseInPlace('you');
      if (actors.her?.seatId) clearSeatPoseInPlace('her');
      applyRoomTransition(roomId);
    },
    walkTo,
    sitOnSeat,
    standUp,
    sitTogetherNearest,
    triggerRoomProp,
    toggleHoldHands,
    setHoldingHands,
    isHoldingHands: () => holdingHands,
    setVoiceSpeaking,
    walkToFurnitureAndPlay,
    getRoomSeats(roomId) {
      return getRoomSeats(roomId || getActiveRoomId(), safeGetState());
    },
    strollSelfPlayfully,
    handleTapAvatar,
    didConsumeStageClick,
    triggerEmote,
    triggerFunnyFace,
    triggerNudgeWave,
    applyFace,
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
    sortDepthStage,
  };
}
