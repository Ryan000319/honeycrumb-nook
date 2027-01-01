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
import {
  renderAvatarFaceInner,
  renderChibiAvatar,
  renderDuoActorMarkupList,
} from './art-avatars.js';
import {
  getRoomLayout,
  getRoomObstacles,
  getRoomSeatsFromLayout,
  getRoomWalkBounds,
  getLivingTvScreenRectFromLayout,
} from './room-layout.js';
import { powerGovernor } from './ios-bridge.js';

const INK = '#4A352A';
const WALK_SPEED = 115; // px per second in 400x440 room space
const BOT_STROLL_SPEED = 74;
const BOT_HUG_SPEED = 104;
const PROXIMITY_RADIUS = 78;
const COOP_COIN_COOLDOWN_MS = 12000;
const MOVE_SEND_INTERVAL_MS = 33;
const FLOOR_CLICK_MIN_Y = 244;
const HOLD_HANDS_SIDE = 48; // strictly above resolveAvatarSeparation sepRx (46)
const HOLD_HANDS_BREAK_DIST = 75;
const REMOTE_TARGET_STALE_MS = 1200;
const DUET_VARIETY_COINS = [5, 8, 12];

const DEFAULT_PET_NAMES = {
  pet_cat: 'Miso',
  pet_duck: 'Pudding',
  pet_corgi: 'Brioche',
  pet_bunny: 'Mochi',
  pet_capy: 'Yuzu',
  pet_shiba: 'Kibo',
  pet_redpanda: 'Maple',
  pet_otter: 'Pebble',
  pet_fox: 'Pip',
  pet_seal: 'Boba',
};

const DEFAULT_WALK_BOUNDS = {
  minX: 46,
  maxX: 356,
  minY: 256,
  maxY: 426,
};

const ALL_HOUSE_ROOM_IDS = ['bakery', 'living', 'kitchen', 'office', 'garden', 'loft', 'bath'];

const HOUSE_ROOM_WALK_BOUNDS = {
  living:  { minX: 46, maxX: 356, minY: 258, maxY: 432 },
  kitchen: { minX: 46, maxX: 356, minY: 258, maxY: 424 },
  office:  { minX: 46, maxX: 356, minY: 262, maxY: 424 },
  bath:    { minX: 48, maxX: 352, minY: 260, maxY: 424 },
};

const HOUSE_ROOM_FALLBACK_META = {
  bakery:  { label: 'Bakery',   icon: 'roomBakery' },
  living:  { label: 'Living',   icon: 'roomLiving' },
  kitchen: { label: 'Kitchen',  icon: 'roomKitchen' },
  office:  { label: 'Office',   icon: 'roomOffice' },
  garden:  { label: 'Garden',   icon: 'roomGarden' },
  loft:    { label: 'Loft',     icon: 'roomLoft' },
  bath:    { label: 'Spa Bath', icon: 'roomBath' },
};

function isKnownHouseRoomId(id) {
  return Boolean(ALL_HOUSE_ROOM_IDS.includes(id) || ROOMS_CATALOG.some((r) => r.id === id));
}

function isKnownStageRoomId(id) {
  return Boolean(isKnownHouseRoomId(id) || isDestinationId(id));
}

const DUET_POSE_IDS = new Set([
  'hug',
  'boop',
  'highfive',
  'dance',
  'tea',
  'kiss',
  'sway',
  'celebrate',
  'sleep_tucked',
  'vanity_brush',
  'vanity_mask',
  'sofa_blanket',
  'popcorn_toss',
  'kitchen_taste',
  'office_shoulder_pat',
]);

const COUPLE_ACTIVITY_CONFIG = {
  sleep_tucked: {
    visualPose: 'sleep_tucked',
    poseCls: 'sleep_tucked',
    seated: true,
    expression: 'sleepy',
    partnerExpr: 'sleepy',
    duration: 6000,
    burst: 'aurora',
    sound: 'playFabricRustle',
    fallbackSound: 'sleepy',
    selfLine: 'Tucked in warm and cozy... sweet dreams!',
    partnerLine: 'Goodnight! Best pillow fort ever.',
    toast: 'Tucked in together for a cozy rest!',
    icon: 'heart',
  },
  vanity_brush: {
    visualPose: 'vanity_brush',
    poseCls: 'vanity_brush',
    seated: false,
    expression: 'happy',
    partnerExpr: 'happy',
    duration: 4200,
    burst: 'sparkles',
    sound: 'playBrushStroke',
    fallbackSound: 'giggle',
    selfLine: 'Minty fresh! Matching brush routine.',
    partnerLine: 'Sparkling smiles ready for the day!',
    toast: 'Twin vanity brush routine!',
    icon: 'sparkle',
  },
  vanity_mask: {
    visualPose: 'vanity_mask',
    poseCls: 'vanity_mask',
    seated: false,
    expression: 'happy',
    partnerExpr: 'blush',
    duration: 5000,
    burst: 'petals',
    sound: 'playFabricRustle',
    fallbackSound: 'blush',
    selfLine: 'Spa sheet masks and cool cucumber slices!',
    partnerLine: 'Five-star couple spa glow right at home.',
    toast: 'Relaxing spa sheet masks together!',
    icon: 'heart',
  },
  sofa_blanket: {
    visualPose: 'sofa_blanket',
    poseCls: 'sofa_blanket',
    seated: true,
    expression: 'blush',
    partnerExpr: 'blush',
    duration: 5000,
    burst: 'hearts',
    sound: 'playFabricRustle',
    fallbackSound: 'hug',
    selfLine: 'Pulled our warm knit blanket right over us!',
    partnerLine: 'Snuggest blanket burrito on the sofa.',
    toast: 'Wrapped up cozy under the sofa blanket!',
    icon: 'heart',
  },
  popcorn_toss: {
    visualPose: 'popcorn_toss',
    poseCls: 'popcorn_toss',
    seated: false,
    expression: 'happy',
    partnerExpr: 'celebrate',
    duration: 3200,
    burst: 'sparkles',
    sound: 'playCrunch',
    fallbackSound: 'boop',
    selfLine: 'Catch! Extra buttered movie popcorn!',
    partnerLine: 'Got it! Best cinema snack ever.',
    toast: 'Popcorn toss! Movie night snack time!',
    icon: 'sparkle',
  },
  kitchen_taste: {
    visualPose: 'kitchen_cook',
    poseCls: 'kitchen_taste',
    seated: false,
    expression: 'happy',
    partnerExpr: 'blush',
    duration: 3600,
    burst: 'tea',
    sound: 'share_tea',
    fallbackSound: 'share_tea',
    selfLine: 'Try a spoonful! Does it need a pinch more honey?',
    partnerLine: 'Mmm, tastes like pure cozy perfection!',
    toast: 'Kitchen taste test together!',
    icon: 'heart',
  },
  office_shoulder_pat: {
    visualPose: 'cuddle_lean',
    poseCls: 'office_shoulder_pat',
    seated: false,
    expression: 'happy',
    partnerExpr: 'blush',
    duration: 3000,
    burst: 'hearts',
    sound: 'heart',
    fallbackSound: 'heart',
    selfLine: 'You are doing amazing! Quick shoulder squeeze.',
    partnerLine: 'Needed that! Best studio teammate ever.',
    toast: 'Sweet shoulder pat boost!',
    icon: 'heart',
  },
};

// Travel destination obstacles (all 7 house rooms compile from js/room-layout.js)
const ROOM_OBSTACLES = {
  // Travel destinations (locked Travel Gramophone & landmarks strictly inside floor bounds)
  dest_paris: [
    // Boulangerie pastry cart
    { type: 'rect', x1: 28, y1: 256, x2: 144, y2: 326 },
    // Bistro loveseat
    { type: 'rect', x1: 208, y1: 302, x2: 344, y2: 356 },
    // Eiffel landmark pedestal
    { cx: 200, cy: 274, rx: 22, ry: 12 },
    // Portable Travel Gramophone (right-seat city)
    { cx: 42, cy: 384, rx: 22, ry: 13 },
  ],
  dest_beach: [
    // Tiki smoothie bar
    { type: 'rect', x1: 26, y1: 256, x2: 144, y2: 328 },
    // Beach cabana lounger
    { type: 'rect', x1: 206, y1: 300, x2: 344, y2: 358 },
    // Sandcastle moat landmark
    { cx: 200, cy: 278, rx: 28, ry: 14 },
    // Portable Travel Gramophone (right-seat city)
    { cx: 42, cy: 384, rx: 22, ry: 13 },
  ],
  dest_kyoto: [
    // Riverside matcha stand
    { type: 'rect', x1: 26, y1: 256, x2: 144, y2: 326 },
    // Kyoto tea bench
    { type: 'rect', x1: 206, y1: 300, x2: 344, y2: 358 },
    // Kyoto wishing shrine landmark
    { cx: 200, cy: 274, rx: 22, ry: 12 },
    // Portable Travel Gramophone (right-seat city)
    { cx: 42, cy: 384, rx: 22, ry: 13 },
  ],
  dest_alps: [
    // Chalet cocoa griddle bar
    { type: 'rect', x1: 252, y1: 256, x2: 364, y2: 326 },
    // Alps hearth bench
    { type: 'rect', x1: 58, y1: 300, x2: 196, y2: 358 },
    // Snowman landmark
    { cx: 200, cy: 276, rx: 22, ry: 13 },
    // Portable Travel Gramophone (left-seat city)
    { cx: 358, cy: 384, rx: 22, ry: 13 },
  ],
  dest_santorini: [
    // Cliffside gelato cart
    { type: 'rect', x1: 28, y1: 256, x2: 144, y2: 326 },
    // Santorini sunset terrace bench
    { type: 'rect', x1: 206, y1: 300, x2: 344, y2: 358 },
    // Wishing cliff bell arch
    { cx: 200, cy: 276, rx: 24, ry: 13 },
    // Portable Travel Gramophone (right-seat city)
    { cx: 42, cy: 384, rx: 22, ry: 13 },
  ],
  dest_aurora: [
    // Campfire waffle stand
    { type: 'rect', x1: 252, y1: 256, x2: 364, y2: 326 },
    // Aurora stargazer lounger
    { type: 'rect', x1: 58, y1: 300, x2: 196, y2: 358 },
    // Brass aurora telescope tripod
    { cx: 200, cy: 276, rx: 22, ry: 13 },
    // Portable Travel Gramophone (left-seat city)
    { cx: 358, cy: 384, rx: 22, ry: 13 },
  ],
  dest_venice: [
    // Tiramisu canal cart
    { type: 'rect', x1: 28, y1: 256, x2: 144, y2: 326 },
    // Velvet pier bench
    { type: 'rect', x1: 206, y1: 300, x2: 344, y2: 358 },
    // Brass gondola bell post
    { cx: 200, cy: 276, rx: 22, ry: 13 },
    // Portable Travel Gramophone (right-seat city)
    { cx: 42, cy: 384, rx: 22, ry: 13 },
  ],
  dest_seoul: [
    // Pojangmacha hotteok snack stall
    { type: 'rect', x1: 26, y1: 256, x2: 144, y2: 326 },
    // Wood pocha bench
    { type: 'rect', x1: 206, y1: 300, x2: 344, y2: 358 },
    // Moon-rabbit lantern post
    { cx: 200, cy: 276, rx: 22, ry: 13 },
    // Portable Travel Gramophone (right-seat city)
    { cx: 42, cy: 384, rx: 22, ry: 13 },
  ],
  dest_tuscany: [
    // Wood-fired Tuscan herb table
    { type: 'rect', x1: 252, y1: 256, x2: 364, y2: 326 },
    // Olive-wood courtyard settee
    { type: 'rect', x1: 58, y1: 300, x2: 196, y2: 358 },
    // Sunflower courtyard fountain
    { cx: 200, cy: 276, rx: 24, ry: 13 },
    // Portable Travel Gramophone (left-seat city)
    { cx: 358, cy: 384, rx: 22, ry: 13 },
  ],
  dest_maldives: [
    // Floating mango tiki bar
    { type: 'rect', x1: 26, y1: 256, x2: 144, y2: 326 },
    // Overwater net daybed
    { type: 'rect', x1: 204, y1: 298, x2: 344, y2: 358 },
    // Sea-glass wind chime frame
    { cx: 200, cy: 276, rx: 22, ry: 13 },
    // Portable Travel Gramophone (right-seat city)
    { cx: 42, cy: 384, rx: 22, ry: 13 },
  ],
};

export function getRoomSeats(roomId, state) {
  const layoutSeats = getRoomSeatsFromLayout(roomId, state);
  if (layoutSeats) return layoutSeats;
  if (roomId === 'dest_paris') {
    return {
      seat_paris_bistro: {
        id: 'seat_paris_bistro', label: 'Paris Bistro Loveseat', roomId: 'dest_paris', depthY: 364, scale: 0.6,
        approach: { x: 248, y: 388 },
        slots: [{ x: 246, y: 331, facing: 1 }, { x: 310, y: 331, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_beach') {
    return {
      seat_beach_cabana: {
        id: 'seat_beach_cabana', label: 'Beach Cabana Lounger', roomId: 'dest_beach', depthY: 364, scale: 0.6,
        approach: { x: 256, y: 392 },
        slots: [{ x: 242, y: 332, facing: 1 }, { x: 314, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_kyoto') {
    return {
      seat_kyoto_teahouse: {
        id: 'seat_kyoto_teahouse', label: 'Kyoto Tea Bench', roomId: 'dest_kyoto', depthY: 364, scale: 0.6,
        approach: { x: 244, y: 388 },
        slots: [{ x: 245, y: 330, facing: 1 }, { x: 311, y: 330, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_alps') {
    return {
      seat_alps_hearth: {
        id: 'seat_alps_hearth', label: 'Alps Hearth Bench', roomId: 'dest_alps', depthY: 364, scale: 0.6,
        approach: { x: 154, y: 390 },
        slots: [{ x: 90, y: 331, facing: 1 }, { x: 158, y: 331, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_santorini') {
    return {
      seat_santorini_terrace: {
        id: 'seat_santorini_terrace', label: 'Santorini Sunset Bench', roomId: 'dest_santorini', depthY: 364, scale: 0.6,
        approach: { x: 252, y: 392 },
        slots: [{ x: 244, y: 332, facing: 1 }, { x: 312, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_aurora') {
    return {
      seat_aurora_igloo: {
        id: 'seat_aurora_igloo', label: 'Aurora Stargazer Lounger', roomId: 'dest_aurora', depthY: 364, scale: 0.6,
        approach: { x: 160, y: 392 },
        slots: [{ x: 88, y: 332, facing: 1 }, { x: 160, y: 332, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_venice') {
    return {
      seat_venice_pier: {
        id: 'seat_venice_pier', label: 'Velvet Pier Bench', roomId: 'dest_venice', depthY: 364, scale: 0.6,
        approach: { x: 244, y: 390 },
        slots: [{ x: 247, y: 331, facing: 1 }, { x: 309, y: 331, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_seoul') {
    return {
      seat_seoul_pocha: {
        id: 'seat_seoul_pocha', label: 'Wood Pocha Bench', roomId: 'dest_seoul', depthY: 364, scale: 0.6,
        approach: { x: 240, y: 390 },
        slots: [{ x: 246, y: 331, facing: 1 }, { x: 310, y: 331, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_tuscany') {
    return {
      seat_tuscany_vine: {
        id: 'seat_tuscany_vine', label: 'Olive-Wood Settee', roomId: 'dest_tuscany', depthY: 364, scale: 0.6,
        approach: { x: 158, y: 392 },
        slots: [{ x: 91, y: 331, facing: 1 }, { x: 157, y: 331, facing: -1 }],
      },
    };
  }
  if (roomId === 'dest_maldives') {
    return {
      seat_maldives_net: {
        id: 'seat_maldives_net', label: 'Overwater Net Daybed', roomId: 'dest_maldives', depthY: 364, scale: 0.6,
        approach: { x: 250, y: 394 },
        slots: [{ x: 241, y: 332, facing: 1 }, { x: 315, y: 332, facing: -1 }],
      },
    };
  }
  return getRoomSeatsFromLayout('bakery', state) || {};
}

// Cozy default spawn spots per room and destination
const ROOM_SPAWNS = {
  bakery: {
    you: { x: 122, y: 368, facing: 1 },
    her: { x: 224, y: 398, facing: -1 },
  },
  living: {
    you: { x: 168, y: 426, facing: 1 },
    her: { x: 232, y: 426, facing: -1 },
  },
  kitchen: {
    you: { x: 116, y: 402, facing: 1 },
    her: { x: 218, y: 402, facing: -1 },
  },
  office: {
    you: { x: 136, y: 316, facing: 1 },
    her: { x: 216, y: 316, facing: -1 },
  },
  garden: {
    you: { x: 148, y: 322, facing: 1 },
    her: { x: 214, y: 326, facing: -1 },
  },
  loft: {
    you: { x: 76, y: 324, facing: 1 },
    her: { x: 102, y: 374, facing: -1 },
  },
  bath: {
    you: { x: 118, y: 356, facing: 1 },
    her: { x: 196, y: 406, facing: -1 },
  },
  dest_paris: {
    you: { x: 142, y: 376, facing: 1 },
    her: { x: 204, y: 384, facing: -1 },
  },
  dest_beach: {
    you: { x: 130, y: 374, facing: 1 },
    her: { x: 192, y: 394, facing: -1 },
  },
  dest_kyoto: {
    you: { x: 154, y: 358, facing: 1 },
    her: { x: 214, y: 378, facing: -1 },
  },
  dest_alps: {
    you: { x: 218, y: 374, facing: -1 },
    her: { x: 278, y: 382, facing: -1 },
  },
  dest_santorini: {
    you: { x: 144, y: 366, facing: 1 },
    her: { x: 208, y: 388, facing: -1 },
  },
  dest_aurora: {
    you: { x: 206, y: 366, facing: -1 },
    her: { x: 268, y: 390, facing: -1 },
  },
  dest_venice: {
    you: { x: 146, y: 378, facing: 1 },
    her: { x: 208, y: 390, facing: -1 },
  },
  dest_seoul: {
    you: { x: 152, y: 366, facing: 1 },
    her: { x: 210, y: 384, facing: -1 },
  },
  dest_tuscany: {
    you: { x: 214, y: 374, facing: -1 },
    her: { x: 274, y: 388, facing: -1 },
  },
  dest_maldives: {
    you: { x: 140, y: 372, facing: 1 },
    her: { x: 202, y: 390, facing: -1 },
  },
};

// Gentle scenic stroll waypoints per room & travel destination for the Partner Companion Bot
const BOT_WAYPOINTS = {
  bakery: [
    { x: 204, y: 288 },
    { x: 272, y: 292 },
    { x: 118, y: 354 },
    { x: 148, y: 398 },
    { x: 242, y: 400 },
    { x: 304, y: 414 },
    { x: 342, y: 314 },
  ],
  living: [
    { x: 108, y: 320 },
    { x: 200, y: 320 },
    { x: 316, y: 324 },
    { x: 342, y: 338 },
    { x: 176, y: 424 },
    { x: 222, y: 424 },
    { x: 316, y: 422 },
  ],
  kitchen: [
    { x: 76, y: 288 },
    { x: 184, y: 286 },
    { x: 296, y: 290 },
    { x: 240, y: 356 },
    { x: 120, y: 404 },
    { x: 224, y: 408 },
    { x: 318, y: 414 },
  ],
  office: [
    { x: 118, y: 298 },
    { x: 200, y: 298 },
    { x: 286, y: 300 },
    { x: 144, y: 356 },
    { x: 196, y: 404 },
    { x: 304, y: 408 },
  ],
  garden: [
    { x: 105, y: 308 },
    { x: 162, y: 326 },
    { x: 208, y: 294 },
    { x: 216, y: 336 },
    { x: 286, y: 334 },
    { x: 332, y: 334 },
    { x: 64, y: 326 },
  ],
  loft: [
    { x: 78, y: 286 },
    { x: 110, y: 312 },
    { x: 76, y: 356 },
    { x: 96, y: 394 },
    { x: 204, y: 296 },
    { x: 294, y: 300 },
    { x: 230, y: 420 },
  ],
  bath: [
    { x: 118, y: 284 },
    { x: 248, y: 280 },
    { x: 328, y: 284 },
    { x: 120, y: 352 },
    { x: 136, y: 406 },
    { x: 256, y: 408 },
  ],
  dest_paris: [
    { x: 158, y: 296 },
    { x: 200, y: 274 },
    { x: 108, y: 374 },
    { x: 200, y: 396 },
    { x: 298, y: 386 },
  ],
  dest_beach: [
    { x: 156, y: 312 },
    { x: 162, y: 272 },
    { x: 242, y: 276 },
    { x: 118, y: 392 },
    { x: 272, y: 394 },
  ],
  dest_kyoto: [
    { x: 156, y: 294 },
    { x: 200, y: 276 },
    { x: 178, y: 338 },
    { x: 112, y: 382 },
    { x: 286, y: 390 },
  ],
  dest_alps: [
    { x: 244, y: 306 },
    { x: 234, y: 274 },
    { x: 164, y: 274 },
    { x: 126, y: 394 },
    { x: 296, y: 374 },
  ],
  dest_santorini: [
    { x: 158, y: 296 },
    { x: 238, y: 274 },
    { x: 162, y: 342 },
    { x: 118, y: 396 },
    { x: 308, y: 388 },
  ],
  dest_aurora: [
    { x: 236, y: 276 },
    { x: 242, y: 322 },
    { x: 168, y: 280 },
    { x: 132, y: 392 },
    { x: 288, y: 386 },
  ],
  dest_venice: [
    { x: 158, y: 298 },
    { x: 234, y: 274 },
    { x: 168, y: 352 },
    { x: 122, y: 396 },
    { x: 292, y: 392 },
  ],
  dest_seoul: [
    { x: 158, y: 304 },
    { x: 168, y: 274 },
    { x: 234, y: 276 },
    { x: 116, y: 388 },
    { x: 282, y: 396 },
  ],
  dest_tuscany: [
    { x: 242, y: 306 },
    { x: 162, y: 276 },
    { x: 236, y: 276 },
    { x: 120, y: 394 },
    { x: 294, y: 378 },
  ],
  dest_maldives: [
    { x: 158, y: 298 },
    { x: 232, y: 274 },
    { x: 170, y: 344 },
    { x: 114, y: 392 },
    { x: 298, y: 394 },
  ],
};

// Contextual curiosity spots the solo Companion Bot occasionally walks over to inspect
const BOT_CURIOSITY_SPOTS = {
  bakery: [
    { x: 102, y: 386, face: -1, lines: ['Ooh, this vinyl on the jukebox is a classic!', 'Should we spin a cozy tune next?'] },
    { x: 214, y: 276, face: 1, lines: ['The window breeze smells like warm vanilla.', 'Love watching the sky from this bench!'] },
    { x: 112, y: 410, face: -1, lines: ['Making sure {pet} has extra crunchy treats!', '{pet} definitely approves of this snack corner.'] },
    { x: 298, y: 286, face: 1, lines: ['Warm hearth glow! Ready to bake something sweet?'] },
  ],
  living: [
    { x: 200, y: 318, face: 1, lines: ['What should we watch on our big Plasma TV tonight?', 'Browse YouTube and grab the popcorn!'] },
    { x: 340, y: 334, face: 1, lines: ['This corner fireplace glow makes movie night feel so cozy.'] },
    { x: 96, y: 320, face: -1, lines: ['Look how cute our scrapbook wall is right beside the cinema!'] },
    { x: 96, y: 356, face: -1, lines: ['Testing our living room Hi-Fi speaker! Want a chill track?'] },
  ],
  kitchen: [
    { x: 74, y: 284, face: -1, lines: ['Checking our sticky notes on the pastel fridge!', 'Should we leave a cute reminder note on the fridge?'] },
    { x: 202, y: 284, face: 1, lines: ['The stove is warmed up! Want to cook ramen or pancakes together?'] },
    { x: 144, y: 402, face: 1, lines: ['Saving the best barstool at the island for you and {pet}!'] },
  ],
  office: [
    { x: 200, y: 298, face: 1, lines: ['Ready for a cozy 25-minute Focus Timer session together?', 'Side-by-side studio desks are the best work-from-home setup!'] },
    { x: 286, y: 298, face: 1, lines: ['Admiring how cute our custom desk accessories look right now!'] },
    { x: 112, y: 368, face: -1, lines: ['Peeking at the studio bookshelf for a little inspiration!'] },
  ],
  garden: [
    { x: 224, y: 306, face: 1, lines: ['The koi are doing tiny loops by the lily pads!', 'Look at the pond ripples today.'] },
    { x: 310, y: 334, face: 1, lines: ['Checking our flower nursery plots! Let us water them together for bonus growth!', 'Ooh, those sprouts are getting ready to bloom!'] },
    { x: 86, y: 338, face: -1, lines: ['Garden gramophone sounds extra dreamy out here!'] },
    { x: 112, y: 304, face: -1, lines: ['This porch swing is calling our names!'] },
  ],
  loft: [
    { x: 96, y: 282, face: -1, lines: ['Our plushie shelf is looking dangerously cute!', 'Should we win another friend from the claw?'] },
    { x: 200, y: 280, face: 1, lines: ['That skylight view never gets old.', 'Best cozy attic in the whole world.'] },
    { x: 296, y: 290, face: 1, lines: ['Checking the vinyl crate for tonight movie vibes!'] },
  ],
  bath: [
    { x: 138, y: 356, face: 1, lines: ['Warm Hinoki steam and sakura fizz! Ready for a Spa Glow soak?'] },
    { x: 328, y: 282, face: 1, lines: ['Those scented spa candles make the whole room feel like an onsen!'] },
    { x: 118, y: 280, face: -1, lines: ['Our matching twin toothbrushes on the vanity are peak couple goals.'] },
  ],
  dest_paris: [
    { x: 200, y: 272, face: 1, lines: ['The Eiffel lights look straight out of a postcard!', 'Paris looks even better with you here.'] },
    { x: 154, y: 292, face: -1, lines: ['Warm butter croissants from the cart? Yes please!'] },
    { x: 86, y: 382, face: -1, lines: ['Little Paris accordion melodies on our travel gramophone!'] },
  ],
  dest_beach: [
    { x: 162, y: 274, face: 1, lines: ['Protecting our sandcastle moat from sneaky waves!'] },
    { x: 154, y: 300, face: -1, lines: ['Iced boba from the tiki bar sounds unbeatable right now.'] },
  ],
  dest_kyoto: [
    { x: 200, y: 274, face: 1, lines: ['Making a quiet wish under the Kyoto blossoms.'] },
    { x: 154, y: 294, face: -1, lines: ['Freshly whisked matcha by the sakura bridge!'] },
  ],
  dest_alps: [
    { x: 234, y: 274, face: -1, lines: ['Our tiny chalet snowman has top-tier scarf style!'] },
    { x: 244, y: 300, face: 1, lines: ['Smells like toasted kaya and hot cocoa over here!'] },
  ],
  dest_santorini: [
    { x: 236, y: 272, face: -1, lines: ['That Aegean breeze feels pure golden hour!'] },
    { x: 156, y: 294, face: -1, lines: ['Lemon gelato by the whitewashed terrace? Count me in!'] },
  ],
  dest_aurora: [
    { x: 234, y: 276, face: -1, lines: ['Emerald ribbons dancing right through the telescope!'] },
    { x: 244, y: 308, face: 1, lines: ['Warm campfire waffles under the northern lights!'] },
  ],
  dest_venice: [
    { x: 234, y: 274, face: -1, lines: ['Listening for the gentle splash of passing gondolas!'] },
    { x: 156, y: 296, face: -1, lines: ['Two spoons for the tiramisu cart? Deal!'] },
  ],
  dest_seoul: [
    { x: 234, y: 274, face: -1, lines: ['That moon-rabbit lantern makes the whole alley glow!'] },
    { x: 156, y: 298, face: -1, lines: ['Crispy hotteok and chime music in the night market!'] },
  ],
  dest_tuscany: [
    { x: 234, y: 274, face: -1, lines: ['Cool sunflower fountain sparkles in the courtyard!'] },
    { x: 244, y: 304, face: 1, lines: ['Fresh Tuscan citrus and herbs smell incredible!'] },
  ],
  dest_maldives: [
    { x: 232, y: 274, face: -1, lines: ['Hear those sea-glass bells over the turquoise water?'] },
    { x: 156, y: 296, face: -1, lines: ['Chilled mango drinks on the overwater deck!'] },
  ],
};

// Destination & room-flavored duet micro-reactions
const DUET_ROOM_FLAVORS = {
  'cuddle_sit|living':        { burst: 'hearts',  label: 'Movie night sofa snuggle!' },
  'hug|living':               { burst: 'hearts',  label: 'Fireside living room hug!' },
  'share_tea|kitchen':        { burst: 'tea',     label: 'Home kitchen warmth!' },
  'cheek_kiss|kitchen':       { burst: 'hearts',  label: 'Sweet kitchen counter kiss!' },
  'high_five|office':         { burst: 'sparkles',label: 'Studio focus teamwork!' },
  'forehead_boop|office':     { burst: 'sparkles',label: 'Study break boop!' },
  'slow_dance|bath':          { burst: 'petals',  label: 'Steamy Hinoki spa sway!' },
  'cuddle_sit|bath':          { burst: 'waves',   label: 'Warm bath-bomb soak together!' },
  'share_tea|dest_kyoto':     { burst: 'lantern', label: 'Kyoto lantern glow!' },
  'share_tea|dest_seoul':     { burst: 'lantern', label: 'Night market warmth!' },
  'slow_dance|dest_aurora':   { burst: 'aurora',  label: 'Aurora starlight sway!' },
  'slow_dance|loft':          { burst: 'aurora',  label: 'Skylight starlight sway!' },
  'slow_dance|dest_paris':    { burst: 'petals',  label: 'Parisian terrace waltz!' },
  'slow_dance|dest_venice':   { burst: 'petals',  label: 'Canal starlight waltz!' },
  'cheek_kiss|dest_paris':    { burst: 'petals',  label: 'Parisian blush!' },
  'cheek_kiss|dest_santorini':{ burst: 'waves',   label: 'Aegean sunset kiss!' },
  'happy_dance|dest_beach':   { burst: 'waves',   label: 'Coral Cove groove!' },
  'happy_dance|dest_maldives':{ burst: 'waves',   label: 'Lagoon breeze dance!' },
  'hug|dest_alps':            { burst: 'hearts',  label: 'Toasty chalet hug!' },
  'cuddle_sit|dest_tuscany':  { burst: 'petals',  label: 'Sunflower courtyard cuddle!' },
  'cuddle_sit|garden':        { burst: 'petals',  label: 'Blossom garden cuddle!' },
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
  hold_hands:    { spacing: 48, duration: 1600, expression: 'blush',     burst: 'hearts' },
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
  sitPrompt: [
    'Saving the warmest cushion right next to me!',
    'Let us kick our feet up and sit together.',
    'Best seat in the house is right beside you!',
  ],
  food: [
    'I vote warm matcha and a slightly crispy croissant.',
    'Fresh pancakes or steamy ramen sound dangerously good right now.',
    'Save me a corner bite if we bake shortcake or grab sushi!',
    'Tea is steeping. Two mugs, zero crumbs dropped so far.',
    'Sweet gelato, hotteok, or boba? Honestly yes to all three.',
  ],
  game: [
    'Let us play a quick round! I am chasing King Durian today.',
    'Ooh yes, mini-game break! Winner picks the next vinyl track.',
    'I am warming up my tile-matching and teacup-chime thumbs right now.',
  ],
  pet: [
    'I swear {pet} runs this whole place. Zero rent paid, maximum charm.',
    'Give {pet} extra chin scratches from me too!',
    'Look at {pet} being the cutest roommate ever.',
  ],
  travel: [
    'Pack our matching outfits! Where should our passport stamp go next?',
    'Window seats together and fresh snacks on arrival. Dream trip!',
    'Every destination feels like our own private postcard with you.',
  ],
  voice: [
    'I love spinning a jukebox vinyl while we hang out in Room Voice!',
    'Say the word and we can put on a cozy track or hop on a call.',
    'Best soundtrack is still chatting with you while the rain patters.',
  ],
  sleepy: [
    'Same here. Blanket fort and slow music kind of vibe.',
    'Pull up a pillow, we can stargaze in quiet socks.',
    'Warm tea and a shoulder nap sounds like a solid plan.',
  ],
  lighting: {
    day: [
      'Bright sunlit floorboards make this whole room sparkle!',
      'Love this crisp daytime light streaming in.',
    ],
    golden: [
      'Golden hour makes everything look painted in warm honey!',
      'This sunset glow is pure cozy cinema.',
    ],
    dusk: [
      'Fairy lamps and soft dusk glow are my favorite mood here.',
      'Lantern light at dusk makes every corner feel extra snug.',
    ],
  },
  cinema: [
    'Ooh, movie night in the Living Room! I will bring the popcorn bowl.',
    'Put a cozy YouTube channel on the TV and let us curl up by the fireplace!',
    'Watching videos together on the sectional sofa is undefeated.',
  ],
  office: [
    'Dual desks side by side! Want to start a 25-minute Focus Timer together?',
    'Let us upgrade our studio desk mats and get into cozy focus mode!',
    'Working or studying right next to you makes everything way better.',
  ],
  garden: [
    'Let us check the flower nursery! Watering together gives bonus bloom growth.',
    'Fresh flowers from our nursery look so cute as room bouquets!',
    'Our garden sprouts are thriving. Time to plant another packet?',
  ],
  spa: [
    'A warm Hinoki bath with sakura fizz and candles sounds like pure heaven.',
    'Let us drop a bath bomb in the tub and grab that Spa Glow XP buff!',
    'Warm steam, rubber ducky, and zero stress. Peak cozy evening.',
  ],
  roomFlavor: {
    bakery: 'The bakery smells like fresh butter and warm matcha right now.',
    living: 'The living room fireplace and cinema sofa are calling for movie night!',
    kitchen: 'Our home kitchen smells delicious! Want to cook a fresh dish or leave a fridge note?',
    office: 'Our side-by-side studio desks look so neat! Ready for a focus session?',
    garden: 'The garden breeze, koi pond, and flower nursery feel so peaceful.',
    loft: 'Our stargazer loft feels like the coziest treehouse ever.',
    bath: 'Warm Hinoki steam and candlelight make our spa bath pure bliss.',
    dest_paris: 'Watching the Eiffel Tower twinkle from our Paris terrace is unreal!',
    dest_beach: 'Turquoise waves and sunny Coral Cove breezes never miss.',
    dest_kyoto: 'Drifting sakura petals over Kyoto bridge feel straight out of a storybook.',
    dest_alps: 'Snowdrop Alps hearth warmth with hot cocoa is peak cozy.',
    dest_santorini: 'Those cobalt domes and Aegean sunset skies are glowing!',
    dest_aurora: 'Watching the emerald northern lights dance over the fjords with you!',
    dest_venice: 'Starlight reflecting on the Venice canal feels pure magic.',
    dest_seoul: 'The glowing lanterns and sizzling snacks in Seoul Night Market!',
    dest_tuscany: 'Golden sunflowers and warm stone courtyards in Tuscany!',
    dest_maldives: 'Glass-clear turquoise water right beneath our Maldives deck!',
  },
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
  // v17.5 Full 7-Room House & Identity interactive hotspots
  'open-living-tv',
  'toggle-fireplace',
  'cycle-blanket-color',
  'open-scrapbook',
  'open-play',
  'open-fridge',
  'open-cooking',
  'eat-dish',
  'open-desk-designer',
  'open-focus-timer',
  'open-spa-tub',
  'open-closet',
  'toggle-candles',
  'tap-garden-plot',
  'tap-room-bouquet',
  'open-house-map',
  'open-role-picker',
  'open-room-identity',
  'toggle-room-fx',
  'toggle-cinema-dim',
  // v26 Living-Home interactive room actions
  'open-mail-slot',
  'open-bakery-bar',
  'refill-pet-bowl',
  'open-wall-polaroids',
  'open-loft-sleep',
  'open-shared-easel',
  'eat-plated-meal',
  'start-bath-vanity',
  'garden-pizza-bake',
  'living-pass-popcorn',
  'living-blanket-wrap',
  'office-shoulder-pat',
  'kitchen-taste-test',
  'open-sky-weather',
  'open-guidebook',
  'open-photo-booth',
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
   Walk Mesh Clamping (400x440 Core & Wide Side-Wing Floor + Soft Sliding)
   ========================================================================== */

let wideWalkBoundsActive = false;

export function isWideWalkBoundsActive() {
  return wideWalkBoundsActive;
}

export function setWideWalkBoundsActive(active) {
  wideWalkBoundsActive = Boolean(active);
  return wideWalkBoundsActive;
}

export function resolveActiveCarriedDrink(state, who) {
  const cd = state?.livingHome?.bakery?.carriedDrink?.[who];
  if (!cd || typeof cd !== 'object' || !cd.kind) return null;
  if (Number(cd.expiresAt) > Date.now()) {
    return cd;
  }
  return null;
}

export function computeRoomAvatarLighting(roomId, state = null) {
  const validRoom = isKnownStageRoomId(roomId) ? roomId : 'bakery';
  const rawMode = String(state?.lighting || 'day').toLowerCase();
  const mode = rawMode === 'golden' || rawMode === 'dusk' || rawMode === 'night' ? rawMode : 'day';
  const fireplaceOn = state?.house?.living?.fireplaceOn !== false;
  const gardenFirepitOn = Boolean(state?.roomFx?.garden?.firepitOn ?? state?.ui?.roomFx?.garden?.firepitOn);

  let lightDirX = 0.35;
  let rimColor = '#FFF6D6';
  let rimOpacity = 0.34;

  if (mode === 'golden') {
    rimColor = '#FFD48A';
    rimOpacity = 0.50;
  } else if (mode === 'dusk') {
    rimColor = '#FFC68C';
    rimOpacity = 0.44;
  } else if (mode === 'night') {
    rimColor = '#C8DCFF';
    rimOpacity = 0.38;
  }

  if (validRoom === 'living') {
    if ((mode === 'dusk' || mode === 'night') && fireplaceOn) {
      // Corner fireplace sits on the right side (casts warm rim on right edge, shadow left)
      lightDirX = -0.75;
      rimColor = '#FFBA70';
      rimOpacity = mode === 'night' ? 0.60 : 0.54;
    } else {
      // Left bay window casts warm sunlit rim on left edge, shadow right
      lightDirX = mode === 'golden' ? 0.85 : mode === 'day' ? 0.70 : 0.40;
    }
  } else if (validRoom === 'kitchen') {
    // Herb window sits on the right wall
    lightDirX = mode === 'golden' ? -0.82 : mode === 'day' ? -0.68 : -0.45;
  } else if (validRoom === 'bath') {
    // Spa window and candle alcove sit on the right side
    lightDirX = mode === 'golden' ? -0.74 : mode === 'day' ? -0.58 : -0.62;
    if (mode === 'dusk' || mode === 'night') {
      rimColor = '#FFCE84';
      rimOpacity = 0.50;
    }
  } else if (validRoom === 'bakery') {
    // Center bay window + left roundel in daytime; warm right oven hearth at dusk/night
    if (mode === 'dusk' || mode === 'night') {
      lightDirX = -0.35;
      rimColor = '#FFC57E';
      rimOpacity = 0.48;
    } else {
      lightDirX = mode === 'golden' ? 0.65 : 0.35;
    }
  } else if (validRoom === 'office') {
    lightDirX = mode === 'golden' ? 0.55 : mode === 'day' ? 0.30 : 0;
  } else if (validRoom === 'loft') {
    lightDirX = mode === 'golden' ? 0.55 : mode === 'night' ? 0.35 : 0.25;
  } else if (validRoom === 'garden') {
    if ((mode === 'dusk' || mode === 'night') && gardenFirepitOn) {
      lightDirX = -0.50;
      rimColor = '#FFBC74';
      rimOpacity = 0.52;
    } else {
      lightDirX = mode === 'golden' ? 0.80 : mode === 'day' ? 0.45 : 0.30;
    }
  } else {
    // Travel outdoor terraces
    lightDirX = mode === 'golden' ? 0.75 : mode === 'day' ? 0.45 : 0.30;
  }

  return { lightDirX, rimColor, rimOpacity };
}

export function renderDuoActorsWithLighting(state, options = {}) {
  const roomId = options?.roomId || state?.activeRoomId || 'bakery';
  const lighting = computeRoomAvatarLighting(roomId, state);
  const blanketColor = options?.blanketColor ?? state?.house?.living?.blanketColor ?? '';
  return renderDuoActorMarkupList(state, {
    ...lighting,
    blanketColor,
    ...options,
  });
}

function getClampedRoomBounds(roomId, opts = null) {
  const layout = getRoomLayout(roomId);
  const layoutBounds = getRoomWalkBounds(roomId);
  const useWide = opts && typeof opts.wide === 'boolean'
    ? opts.wide
    : wideWalkBoundsActive;
  if (useWide && layout) {
    const wb = layout.wideWalkBounds || (layoutBounds ? {
      minX: -175,
      maxX: 575,
      minY: layoutBounds.minY,
      maxY: layoutBounds.maxY,
    } : null);
    if (wb && Number.isFinite(wb.minX) && Number.isFinite(wb.maxX)) {
      return {
        minX: wb.minX,
        maxX: wb.maxX,
        minY: Number.isFinite(wb.minY) ? wb.minY : (layoutBounds?.minY ?? DEFAULT_WALK_BOUNDS.minY),
        maxY: Number.isFinite(wb.maxY) ? wb.maxY : (layoutBounds?.maxY ?? DEFAULT_WALK_BOUNDS.maxY),
      };
    }
  }
  if (layoutBounds) {
    return {
      minX: layoutBounds.minX,
      maxX: layoutBounds.maxX,
      minY: layoutBounds.minY,
      maxY: layoutBounds.maxY,
    };
  }
  const dest = isDestinationId(roomId) ? getDestinationConfig(roomId) : null;
  const rawRoom = dest || getRoomConfig(roomId);
  const matchedRoom = rawRoom && rawRoom.id === roomId ? rawRoom : null;
  const b = matchedRoom?.walkBounds || HOUSE_ROOM_WALK_BOUNDS[roomId] || DEFAULT_WALK_BOUNDS;
  return {
    minX: Math.max(DEFAULT_WALK_BOUNDS.minX, Number.isFinite(b.minX) ? b.minX : DEFAULT_WALK_BOUNDS.minX),
    maxX: Math.min(DEFAULT_WALK_BOUNDS.maxX, Number.isFinite(b.maxX) ? b.maxX : DEFAULT_WALK_BOUNDS.maxX),
    minY: Math.max(DEFAULT_WALK_BOUNDS.minY, Number.isFinite(b.minY) ? b.minY : DEFAULT_WALK_BOUNDS.minY),
    maxY: Math.min(DEFAULT_WALK_BOUNDS.maxY, Number.isFinite(b.maxY) ? b.maxY : DEFAULT_WALK_BOUNDS.maxY),
  };
}

function resolveObstaclesForRoom(roomId, stateOrTiers = null) {
  if (getRoomLayout(roomId)) {
    return getRoomObstacles(roomId, stateOrTiers);
  }
  return ROOM_OBSTACLES[roomId] || getRoomObstacles('bakery', stateOrTiers);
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
  if (!Number.isFinite(obs.minTier) && !Number.isFinite(obs.maxTier)) return true;
  const tier = resolveSpotTier(stateOrTiers, obs.spotId);
  if (Number.isFinite(obs.minTier) && tier < obs.minTier) return false;
  if (Number.isFinite(obs.maxTier) && tier > obs.maxTier) return false;
  return true;
}

export function clampToWalkMesh(roomId, x, y, stateOrTiers = null, opts = null) {
  const validRoomId = isKnownStageRoomId(roomId) ? roomId : 'bakery';
  const bounds = getClampedRoomBounds(validRoomId, opts);
  const obstacles = resolveObstaclesForRoom(validRoomId, stateOrTiers);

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

export function isPointWalkable(roomId, px, py, stateOrTiers = null, pad = null) {
  const validRoomId = isKnownStageRoomId(roomId) ? roomId : 'bakery';
  const bounds = getClampedRoomBounds(validRoomId);
  if (px < bounds.minX || px > bounds.maxX || py < bounds.minY || py > bounds.maxY) return false;
  const effectivePad = pad !== null ? pad : (getRoomLayout(validRoomId) ? 0 : 2);
  const obstacles = resolveObstaclesForRoom(validRoomId, stateOrTiers);
  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    if (!isObstacleActive(obs, stateOrTiers)) continue;
    if (obs.type === 'rect') {
      if (
        px > obs.x1 - effectivePad &&
        px < obs.x2 + effectivePad &&
        py > obs.y1 - effectivePad &&
        py < obs.y2 + effectivePad
      ) {
        return false;
      }
    } else {
      const rx = obs.rx + effectivePad;
      const ry = obs.ry + effectivePad;
      const nx = (px - obs.cx) / rx;
      const ny = (py - obs.cy) / ry;
      if (nx * nx + ny * ny < 1) return false;
    }
  }
  return true;
}

export function moveWithCollision(roomId, curX, curY, nextX, nextY, stateOrTiers = null) {
  const validRoomId = isKnownStageRoomId(roomId) ? roomId : 'bakery';
  const bounds = getClampedRoomBounds(validRoomId);
  const clampX = (v) => Math.max(bounds.minX, Math.min(bounds.maxX, v));
  const clampY = (v) => Math.max(bounds.minY, Math.min(bounds.maxY, v));

  let x = Number.isFinite(Number(curX)) ? Number(curX) : 200;
  let y = Number.isFinite(Number(curY)) ? Number(curY) : 340;
  if (!isPointWalkable(validRoomId, x, y, stateOrTiers, 0)) {
    const safeStart = clampToWalkMesh(validRoomId, x, y, stateOrTiers);
    x = safeStart.x;
    y = safeStart.y;
  }

  const tx = Number.isFinite(Number(nextX)) ? Number(nextX) : x;
  const ty = Number.isFinite(Number(nextY)) ? Number(nextY) : y;
  const totalDx = tx - x;
  const totalDy = ty - y;
  const totalDist = Math.hypot(totalDx, totalDy);
  if (totalDist < 0.0001) {
    return clampToWalkMesh(validRoomId, x, y, stateOrTiers);
  }

  const steps = Math.max(1, Math.ceil(totalDist / 6));
  const stepDx = totalDx / steps;
  const stepDy = totalDy / steps;

  for (let s = 0; s < steps; s += 1) {
    const fullX = clampX(x + stepDx);
    const fullY = clampY(y + stepDy);
    if (isPointWalkable(validRoomId, fullX, fullY, stateOrTiers, 0)) {
      x = fullX;
      y = fullY;
      continue;
    }

    let movedAxis = false;

    // X-only axis slide
    if (Math.abs(stepDx) > 1e-4) {
      const tryX = clampX(x + stepDx);
      if (Math.abs(tryX - x) > 1e-4 && isPointWalkable(validRoomId, tryX, y, stateOrTiers, 0)) {
        x = tryX;
        movedAxis = true;
      } else {
        const clampedX = clampToWalkMesh(validRoomId, tryX, y, stateOrTiers);
        if (
          Math.abs(clampedX.y - y) < 0.01 &&
          Math.abs(clampedX.x - x) > 1e-4 &&
          Math.abs(clampedX.x - x) <= Math.abs(stepDx) + 0.01 &&
          isPointWalkable(validRoomId, clampedX.x, clampedX.y, stateOrTiers, 0)
        ) {
          x = clampedX.x;
          movedAxis = true;
        }
      }
    }

    // Y-only axis slide
    if (Math.abs(stepDy) > 1e-4) {
      const tryY = clampY(y + stepDy);
      if (Math.abs(tryY - y) > 1e-4 && isPointWalkable(validRoomId, x, tryY, stateOrTiers, 0)) {
        y = tryY;
        movedAxis = true;
      } else {
        const clampedY = clampToWalkMesh(validRoomId, x, tryY, stateOrTiers);
        if (
          Math.abs(clampedY.x - x) < 0.01 &&
          Math.abs(clampedY.y - y) > 1e-4 &&
          Math.abs(clampedY.y - y) <= Math.abs(stepDy) + 0.01 &&
          isPointWalkable(validRoomId, clampedY.x, clampedY.y, stateOrTiers, 0)
        ) {
          y = clampedY.y;
          movedAxis = true;
        }
      }
    }

    if (!movedAxis) {
      break;
    }
  }

  return clampToWalkMesh(validRoomId, x, y, stateOrTiers);
}

function isSegmentClear(roomId, ax, ay, bx, by, stateOrTiers = null) {
  const dist = Math.hypot(bx - ax, by - ay);
  if (dist < 4) return true;
  const segPad = getRoomLayout(roomId) ? 0 : 1.5;
  const steps = Math.max(2, Math.ceil(dist / 6));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    if (!isPointWalkable(roomId, ax + (bx - ax) * t, ay + (by - ay) * t, stateOrTiers, segPad)) {
      return false;
    }
  }
  return true;
}

export function findWalkPath(roomId, sx, sy, tx, ty, stateOrTiers = null) {
  const validRoomId = isKnownStageRoomId(roomId) ? roomId : 'bakery';
  const start = clampToWalkMesh(validRoomId, sx, sy, stateOrTiers);
  const goal = clampToWalkMesh(validRoomId, tx, ty, stateOrTiers);
  const totalDist = Math.hypot(goal.x - start.x, goal.y - start.y);
  if (totalDist < 6) return [goal];
  if (isSegmentClear(validRoomId, start.x, start.y, goal.x, goal.y, stateOrTiers)) {
    return [goal];
  }

  const bounds = getClampedRoomBounds(validRoomId);
  const cell = 8;
  const gridPad = getRoomLayout(validRoomId) ? 0 : 1.5;
  const cols = Math.max(1, Math.floor((bounds.maxX - bounds.minX) / cell) + 1);
  const rows = Math.max(1, Math.floor((bounds.maxY - bounds.minY) / cell) + 1);
  const toCol = (x) => Math.max(0, Math.min(cols - 1, Math.round((x - bounds.minX) / cell)));
  const toRow = (y) => Math.max(0, Math.min(rows - 1, Math.round((y - bounds.minY) / cell)));
  const toWorldX = (c) => Math.min(bounds.maxX, bounds.minX + c * cell);
  const toWorldY = (r) => Math.min(bounds.maxY, bounds.minY + r * cell);
  const idx = (c, r) => r * cols + c;

  const size = cols * rows;
  const walkable = new Uint8Array(size);
  for (let r = 0; r < rows; r += 1) {
    const wy = toWorldY(r);
    for (let c = 0; c < cols; c += 1) {
      walkable[idx(c, r)] = isPointWalkable(validRoomId, toWorldX(c), wy, stateOrTiers, gridPad) ? 1 : 0;
    }
  }

  const snapCell = (wx, wy) => {
    const bc = toCol(wx);
    const br = toRow(wy);
    if (walkable[idx(bc, br)]) return { c: bc, r: br };
    let best = null;
    let bestD = Infinity;
    for (let rad = 1; rad <= 6; rad += 1) {
      for (let dr = -rad; dr <= rad; dr += 1) {
        for (let dc = -rad; dc <= rad; dc += 1) {
          const nc = bc + dc;
          const nr = br + dr;
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
          if (!walkable[idx(nc, nr)]) continue;
          const d = Math.hypot(toWorldX(nc) - wx, toWorldY(nr) - wy);
          if (d < bestD) {
            bestD = d;
            best = { c: nc, r: nr };
          }
        }
      }
      if (best) return best;
    }
    return { c: bc, r: br };
  };

  const sCell = snapCell(start.x, start.y);
  const gCell = snapCell(goal.x, goal.y);
  const startId = idx(sCell.c, sCell.r);
  const goalId = idx(gCell.c, gCell.r);
  if (startId === goalId) {
    return isSegmentClear(validRoomId, start.x, start.y, goal.x, goal.y, stateOrTiers)
      ? [goal]
      : [{ x: toWorldX(sCell.c), y: toWorldY(sCell.r) }];
  }

  const gScore = new Float32Array(size);
  gScore.fill(1e9);
  const cameFrom = new Int32Array(size);
  cameFrom.fill(-1);
  const closed = new Uint8Array(size);
  const inOpen = new Uint8Array(size);
  const open = [startId];
  const fScore = new Float32Array(size);
  fScore.fill(1e9);

  gScore[startId] = 0;
  const startH = Math.hypot(gCell.c - sCell.c, gCell.r - sCell.r);
  fScore[startId] = startH;
  inOpen[startId] = 1;

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
  ];

  let found = false;
  let bestHNode = startId;
  let bestH = startH;
  let guard = 0;
  const maxGuard = Math.max(1800, size + 256);
  while (open.length > 0 && guard < maxGuard) {
    guard += 1;
    let bestI = 0;
    let bestF = fScore[open[0]];
    for (let i = 1; i < open.length; i += 1) {
      const f = fScore[open[i]];
      if (f < bestF) {
        bestF = f;
        bestI = i;
      }
    }
    const cur = open.splice(bestI, 1)[0];
    inOpen[cur] = 0;
    if (cur === goalId) {
      found = true;
      break;
    }
    closed[cur] = 1;
    const cc = cur % cols;
    const cr = (cur - cc) / cols;
    const curH = Math.hypot(gCell.c - cc, gCell.r - cr);
    if (curH < bestH) {
      bestH = curH;
      bestHNode = cur;
    }

    for (let d = 0; d < dirs.length; d += 1) {
      const [dc, dr, cost] = dirs[d];
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const nid = idx(nc, nr);
      if (closed[nid] || !walkable[nid]) continue;
      // Avoid squeezing diagonally across obstacle corners
      if (dc !== 0 && dr !== 0 && (!walkable[idx(cc + dc, cr)] || !walkable[idx(cc, cr + dr)])) continue;
      const tentativeG = gScore[cur] + cost;
      if (tentativeG < gScore[nid]) {
        cameFrom[nid] = cur;
        gScore[nid] = tentativeG;
        fScore[nid] = tentativeG + Math.hypot(gCell.c - nc, gCell.r - nr);
        if (!inOpen[nid]) {
          open.push(nid);
          inOpen[nid] = 1;
        }
      }
    }
  }

  const endNode = found ? goalId : bestHNode;
  if (!found && endNode === startId) {
    return [start];
  }

  const rawPts = [];
  let trace = endNode;
  while (trace !== -1 && trace !== startId) {
    const tc = trace % cols;
    const tr = (trace - tc) / cols;
    rawPts.push({ x: toWorldX(tc), y: toWorldY(tr) });
    trace = cameFrom[trace];
  }
  rawPts.reverse();
  if (found && isPointWalkable(validRoomId, goal.x, goal.y, stateOrTiers, gridPad)) {
    const lastPt = rawPts[rawPts.length - 1] || start;
    if (isSegmentClear(validRoomId, lastPt.x, lastPt.y, goal.x, goal.y, stateOrTiers)) {
      rawPts.push(goal);
    }
  }

  if (rawPts.length === 0) {
    return [start];
  }

  // String-pulling shortcut pass so avatars glide smoothly around corners
  const smooth = [];
  let anchor = start;
  let i = 0;
  while (i < rawPts.length) {
    let farthest = i;
    for (let j = rawPts.length - 1; j > i; j -= 1) {
      if (isSegmentClear(validRoomId, anchor.x, anchor.y, rawPts[j].x, rawPts[j].y, stateOrTiers)) {
        farthest = j;
        break;
      }
    }
    const nextPt = rawPts[farthest];
    if (
      smooth.length === 0 ||
      Math.hypot(nextPt.x - smooth[smooth.length - 1].x, nextPt.y - smooth[smooth.length - 1].y) >= 6
    ) {
      smooth.push(nextPt);
    }
    anchor = nextPt;
    i = farthest + 1;
  }
  return smooth.length > 0 ? smooth : [rawPts[rawPts.length - 1]];
}

let cachedDepthSvg = null;
let cachedDepthContainer = null;

export function sortDepthStage(svg) {
  if (!svg) return;
  let container = (cachedDepthSvg === svg && cachedDepthContainer?.isConnected) ? cachedDepthContainer : null;
  if (!container) {
    container = svg.querySelector('#room-depth-stage');
    if (!container) {
      const firstActor = svg.querySelector('[data-avatar-actor]');
      container = firstActor ? firstActor.parentNode : null;
    }
    cachedDepthSvg = svg;
    cachedDepthContainer = container || null;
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

function buildLanternSvg(size = 17) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <ellipse cx="12" cy="13" rx="6.2" ry="7.2" fill="#FFE08C" stroke="${INK}" stroke-width="1.8"/>
    <path d="M9.2 6.2 H14.8 M9.2 19.6 H14.8" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="12" cy="13" rx="2.6" ry="4.4" fill="#FFF7D4" opacity="0.8"/>
    <line x1="12" y1="20" x2="12" y2="23" stroke="#E06D75" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;
}

function buildPetalSvg(size = 15, fill = '#FBC2D4') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 4 C16.5 6.8 18.6 11.8 15.8 17 C14.1 19.8 12 20.6 12 20.6 C12 20.6 9.9 19.8 8.2 17 C5.4 11.8 7.5 6.8 12 4 Z" fill="${fill}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M12 7.4 C13.6 9.4 13.8 12.2 12.4 14.8" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
  </svg>`;
}

function buildHandClaspRibbonMarkup() {
  return `<svg class="coop-hand-ribbon-svg" width="92" height="36" viewBox="-46 -18 92 36" fill="none" aria-hidden="true">
    <path class="coop-hand-ribbon-outline" d="M-22 -2 Q0 10 22 -2" stroke="#3B2820" stroke-width="5.6" stroke-linecap="round"/>
    <path class="coop-hand-ribbon-fill" d="M-22 -2 Q0 10 22 -2" stroke="#F8B4C4" stroke-width="3" stroke-linecap="round"/>
    <circle class="coop-hand-dot-l" cx="-22" cy="-2" r="3.4" fill="#FFF7EA" stroke="#3B2820" stroke-width="1.6"/>
    <circle class="coop-hand-dot-r" cx="22" cy="-2" r="3.4" fill="#FFF7EA" stroke="#3B2820" stroke-width="1.6"/>
  </svg><span class="coop-hand-link-heart">${buildHeartSvg(15, '#F48FA3')}</span>`;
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
      0% { transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -66%) scale(0.42); opacity: 0.98; }
      45% { transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -66%) scale(1.04); opacity: 0.9; }
      100% { transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -66%) scale(1.36); opacity: 0; }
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
      0% { opacity: 0; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate3d(-50%, calc(-100% + 8px), 0) scale(0.48); }
      18% { opacity: 1; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate3d(-50%, calc(-100% - 2px), 0) scale(1.08); }
      32% { opacity: 1; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate3d(-50%, calc(-100% - 4px), 0) scale(1); }
      82% { opacity: 1; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate3d(-50%, calc(-100% - 8px), 0) scale(1); }
      100% { opacity: 0; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate3d(-50%, calc(-100% - 14px), 0) scale(0.88); }
    }
    @keyframes hc-coop-burst-out {
      0% { opacity: 1; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translate3d(0px, 0px, 0) scale(0.55); }
      30% { opacity: 1; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translate3d(var(--bx, 0px), var(--by, 0px), 0) scale(1.08); }
      100% { opacity: 0; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translate3d(calc(var(--bx, 0px) * 1.35), calc(var(--by, 0px) * 1.35 - 12px), 0) scale(0.75); }
    }
    @keyframes hc-coop-coin-rise {
      0% { opacity: 0; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translateY(6px) scale(0.75); }
      22% { opacity: 1; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translateY(-8px) scale(1.06); }
      100% { opacity: 0; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translateY(-32px) scale(0.96); }
    }
    @keyframes hc-coop-foot-dust {
      0% { opacity: 0.72; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) scale(0.55); }
      45% { opacity: 0.62; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translate3d(var(--dx, 0px), -5px, 0) scale(1.05); }
      100% { opacity: 0; transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%) translate3d(calc(var(--dx, 0px) * 1.6), -11px, 0) scale(1.45); }
    }
    @keyframes hc-coop-hand-heart-pulse {
      0%, 100% { transform: translate(-50%, -50%) scale(0.92); }
      50% { transform: translate(-50%, -50%) scale(1.12); }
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
    .coop-actor.is-pose-sleep_tucked .coop-actor-motion {
      animation: hc-coop-pose-sway 2.8s ease-in-out infinite;
    }
    .coop-actor.is-pose-vanity_brush .coop-actor-motion {
      animation: hc-coop-pose-wave 0.78s ease-in-out infinite;
    }
    .coop-actor.is-pose-vanity_mask .coop-actor-motion {
      animation: hc-coop-pose-sway 2.2s ease-in-out infinite;
    }
    .coop-actor.is-pose-sofa_blanket .coop-actor-motion {
      animation: hc-coop-pose-hug 1.8s ease-in-out infinite;
    }
    .coop-actor.is-pose-popcorn_toss .coop-actor-motion {
      animation: hc-coop-pose-hop 0.62s cubic-bezier(0.34, 1.56, 0.64, 1) 2;
    }
    .coop-actor.is-pose-kitchen_taste .coop-actor-motion {
      animation: hc-coop-pose-tea 1.2s ease-in-out infinite;
    }
    .coop-actor.is-pose-office_shoulder_pat .coop-actor-motion {
      animation: hc-coop-pose-hug 0.9s ease-in-out 2;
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
      transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -66%);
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
      transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate3d(-50%, -100%, 0);
      animation: hc-coop-emote-rise 2.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      will-change: transform, opacity;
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

    #coop-hand-link {
      position: absolute;
      left: 0;
      top: 0;
      width: 92px;
      height: 36px;
      pointer-events: none;
      z-index: 20;
      will-change: transform;
      animation: none;
      overflow: visible;
    }
    #coop-hand-link .coop-hand-ribbon-svg {
      display: block;
      width: 92px;
      height: 36px;
      overflow: visible;
    }
    #coop-hand-link .coop-hand-link-heart {
      position: absolute;
      left: 50%;
      top: 56%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transform: translate(-50%, -50%);
      animation: hc-coop-hand-heart-pulse 1.2s ease-in-out infinite;
      will-change: transform;
    }

    :where(.coop-join-partner-chip) {
      position: absolute;
      left: 0;
      top: 0;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      max-width: min(304px, calc(100vw - 28px));
      padding: 6px 10px 6px 9px;
      border-radius: 999px;
      border: 2.5px solid #3B2820;
      background: #FFF9EE;
      color: #3B2820;
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 12px;
      font-weight: 700;
      line-height: 1.15;
      white-space: nowrap;
      box-shadow: 3px 4px 0 #3B2820;
      pointer-events: auto;
      cursor: pointer;
      z-index: 26;
      contain: layout style;
      will-change: transform;
      transition: background-color 0.14s ease, opacity 0.16s ease;
    }
    :where(.coop-join-partner-chip:hover) {
      background: #FDE9EE;
    }
    :where(.coop-join-partner-chip:focus-visible) {
      outline: 2.5px solid #E86F82;
      outline-offset: 2px;
    }
    :where(.coop-join-partner-chip__icon) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    :where(.coop-join-partner-chip__text) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    :where(.coop-join-partner-chip__cta) {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      border: 2px solid #3B2820;
      background: #F8A5B6;
      color: #3B2820;
      font-size: 11px;
      font-weight: 700;
      flex-shrink: 0;
    }
    :where(.coop-join-partner-chip:active .coop-join-partner-chip__cta) {
      transform: scale(0.92);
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
      transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%);
      animation: hc-coop-burst-out 0.85s cubic-bezier(0.22, 0.9, 0.36, 1) forwards;
      will-change: transform, opacity;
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
      border: 2px solid #3B2820;
      background: var(--butter-hi, #FBE09B);
      color: #3B2820;
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 2px 2.5px 0 #3B2820;
      pointer-events: none;
      z-index: 29;
      transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%);
      animation: hc-coop-coin-rise 1.15s cubic-bezier(0.22, 0.9, 0.36, 1) forwards;
      will-change: transform, opacity;
    }

    :where(.coop-foot-dust) {
      position: absolute;
      left: 0;
      top: 0;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #FFF6E6;
      border: 1px solid rgba(59, 40, 32, 0.22);
      pointer-events: none;
      z-index: 17;
      transform: translate3d(var(--fx-x, 0px), var(--fx-y, 0px), 0) translate(-50%, -50%);
      animation: hc-coop-foot-dust 0.48s ease-out forwards;
      will-change: transform, opacity;
    }

    :where(.coop-prop-choice-pill) {
      position: absolute;
      left: 0;
      top: 0;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 6px;
      border-radius: 18px;
      border: 2.5px solid #3B2820;
      background: #FFF9EE;
      color: #3B2820;
      box-shadow: 3px 4px 0 #3B2820;
      pointer-events: auto;
      z-index: 32;
      contain: layout style;
      transform-origin: center bottom;
      animation: hc-coop-bubble-in 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    }
    :where(.coop-prop-choice-pill)::before {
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
    :where(.coop-prop-choice-pill)::after {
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
    :where(.coop-prop-choice-btn) {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 2px solid #3B2820;
      background: #FFFDF7;
      color: #3B2820;
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.15;
      white-space: nowrap;
      box-shadow: 1.5px 2px 0 #3B2820;
      cursor: pointer;
      transition: background-color 0.12s ease, transform 0.1s ease;
    }
    :where(.coop-prop-choice-btn:nth-child(2)) {
      background: #FDE9EE;
    }
    :where(.coop-prop-choice-btn:hover) {
      background: #FCE4CE;
    }
    :where(.coop-prop-choice-btn:active) {
      transform: translateY(1px) scale(0.95);
    }
    :where(.coop-prop-choice-btn:focus-visible) {
      outline: 2.5px solid #E86F82;
      outline-offset: 2px;
    }
    :where(.coop-prop-choice-icon) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    :where(.coop-nudge-wave) {
      position: absolute;
      left: 0;
      top: 0;
      width: 1px;
      height: 1px;
      pointer-events: none;
      z-index: 25;
      will-change: transform;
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
      border: 2px solid #3B2820;
      background: #FFF8EC;
      color: #3B2820;
      font-family: var(--font-display, 'Fredoka', system-ui, sans-serif);
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 2px 3px 0 #3B2820;
      animation: hc-coop-nudge-label 1.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }

    html.is-reduced-motion #coop-hand-link .coop-hand-link-heart,
    html[data-power-mode="cool"] #coop-hand-link .coop-hand-link-heart,
    html[data-power-mode="saver"] #coop-hand-link .coop-hand-link-heart,
    html[data-idle-cool="true"] #coop-hand-link .coop-hand-link-heart,
    #game-screen[data-scene-paused="true"] #coop-hand-link .coop-hand-link-heart {
      animation: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
      [data-avatar-actor].is-walking > g,
      .coop-actor[class*="is-pose-"] .coop-actor-motion,
      .coop-foot-dust,
      .coop-typing-dot,
      #coop-hand-link .coop-hand-link-heart {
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

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function chooseBotReply(userText, lastReplyIdxRef, ctx = {}) {
  const clean = String(userText || '').toLowerCase();
  const petName = String(ctx.petName || 'Miso').trim() || 'Miso';
  const roomId = ctx.roomId || 'bakery';
  const lighting = ctx.lighting === 'golden' || ctx.lighting === 'dusk' ? ctx.lighting : 'day';
  const roomLine = BOT_CONTEXT_REPLIES.roomFlavor[roomId] || '';
  const lightLines = BOT_CONTEXT_REPLIES.lighting[lighting] || BOT_CONTEXT_REPLIES.lighting.day;
  const petNeedle = petName.toLowerCase();

  const escapedPet = petNeedle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mentionsActivePet = petNeedle.length >= 2 && new RegExp(`\\b${escapedPet}\\b`).test(clean);

  let pool = BOT_CONTEXT_REPLIES.general;
  let wantsApproach = false;
  let wantsSit = false;

  if (/\b(hug|cuddle|snuggle|come here|boop|kiss|hold)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.hugPrompt;
    wantsApproach = true;
  } else if (/\b(sit|bench|couch|sofa|swing|loveseat|lounger|daybed|settee)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.sitPrompt;
    wantsSit = true;
  } else if (mentionsActivePet) {
    pool = BOT_CONTEXT_REPLIES.pet;
  } else if (/\b(hi|hey|hello|morning|evening|hiya|yo|sup|miss you|missed)\b/.test(clean)) {
    pool = roomLine
      ? [...BOT_CONTEXT_REPLIES.greeting, roomLine]
      : BOT_CONTEXT_REPLIES.greeting;
  } else if (/\b(love|cute|sweet|adore|best|pretty|handsome|heart|cozy)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.affection;
  } else if (/\b(paris|eiffel|beach|cove|kyoto|sakura|shrine|alps|snow|santorini|aurora|venice|canal|gondola|seoul|market|tuscany|sunflower|maldives|lagoon|travel|trip|flight|vacation|passport)\b/.test(clean)) {
    pool = isDestinationId(roomId) && roomLine
      ? [roomLine, ...BOT_CONTEXT_REPLIES.travel]
      : BOT_CONTEXT_REPLIES.travel;
  } else if (/\b(voice|call|mic|talk|sing|song|music|jukebox|vinyl|playlist|listen|track)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.voice;
  } else if (/\b(movie|watch|youtube|tv|cinema|fireplace|popcorn|blanket|show|video)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.cinema;
  } else if (/\b(desk|work|study|focus|pomodoro|office|studio|keyboard|monitor)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.office;
  } else if (/\b(flower|garden|plant|water|bloom|bouquet|seed|nursery|tulip|sunflower|lavender)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.garden;
  } else if (/\b(bath|spa|tub|soak|candle|bubbles|hinoki|bath bomb)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.spa;
  } else if (/\b(tea|matcha|coffee|boba|cake|pancake|croissant|bake|cook|cooking|recipe|fridge|kitchen|hungry|snack|eat|food|ramen|sushi|noodle|dumpling|toast|latte|cookie|waffle|gelato|tiramisu|hotteok|mango|pasta|pizza|burger|dinner|lunch|breakfast|dessert)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.food;
  } else if (/\b(game|play|durian|tile|pantry|claw|plush|plushie|coin|win|arcade|score|star|chime|bento)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.game;
  } else if (/\b(cat|miso|duck|pudding|corgi|brioche|bunny|mochi|capy|yuzu|shiba|kibo|redpanda|maple|otter|pebble|fox|pip|seal|paw|fluff|feed|brush|treat|pet)\b/.test(clean)) {
    pool = BOT_CONTEXT_REPLIES.pet;
  } else if (/\b(sleep|sleepy|tired|nap|bed|night|stars|rain|sunset|golden|dusk|lamp|lantern|light|lighting|sun)\b/.test(clean)) {
    pool = [...lightLines, ...BOT_CONTEXT_REPLIES.sleepy];
  } else {
    pool = [
      ...BOT_CONTEXT_REPLIES.general,
      ...(roomLine ? [roomLine] : []),
      ...lightLines,
      'Give {pet} a quick pat while we stroll!',
    ];
  }

  const picked = pickRandom(pool, lastReplyIdxRef.value);
  lastReplyIdxRef.value = picked.index;
  const text = String(picked.item || '').replace(/\{pet\}/g, petName);
  return { text, wantsApproach, wantsSit };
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
    onDuetBonus = null,
    onJoinPartnerRoom = null,
    onChatReceived = null,
    onToast = null,
    onRequestRoomRender = null,
    onProximityChange = null,
    onCoupleSelfie = null,
    onHoldHandsChange = null,
    onRoomPresenceChange = null,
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
    return isKnownHouseRoomId(id) ? id : 'bakery';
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

  function getActivePetName() {
    const st = safeGetState();
    const petId = st.pets?.activeId || st.activePetId || 'pet_cat';
    return (
      st.pets?.names?.[petId] ||
      st.petNames?.[petId] ||
      DEFAULT_PET_NAMES[petId] ||
      'Miso'
    );
  }

  function getBotContext() {
    const st = safeGetState();
    return {
      roomId: getActiveRoomId(),
      petName: getActivePetName(),
      lighting: st.lighting || 'day',
    };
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
      seatId: null,
      seatSlot: null,
      seatDepthY: null,
      seatScale: null,
      activityPose: null,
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
      seatId: null,
      seatSlot: null,
      seatDepthY: null,
      seatScale: null,
      activityPose: null,
    },
  };

  // Internal timing and interaction state
  let running = false;
  let destroyed = false;
  let externallyPaused = false;
  let sceneBlockedPaused = false;
  let rafId = null;
  let idleWakeTimer = null;
  let lastFrameMs = 0;
  let lastRafTickMs = 0;
  let lastRenderMs = 0;
  let currentRoomId = initialRoom;
  let lastMyWho = getMyWho();
  let lastInProximity = null;
  let wakeCheckQueued = false;
  let cameraSliding = false;
  let cameraSlideUntil = 0;
  let partnerSeatedByCoop = false;

  // Local input state
  const pressedKeys = new Set();
  const analogVel = { x: 0, y: 0 };
  let walkTarget = null; // { x, y }
  let walkQueue = [];    // array of { x, y }
  let draggingWalk = false;
  let activePointerId = null;
  let dragStartClientX = 0;
  let dragStartClientY = 0;
  let dragSteerEngaged = false;
  let lastDragPathMs = 0;
  let lastHomingPathMs = 0;
  let pendingAvatarTap = null; // { who, pointerId, startX, startY }
  let lastConsumedStageClickAt = 0;
  let lastDragRippleMs = 0;
  let lastDragRipplePos = null;
  let lastFootstepMs = 0;
  const lastDustMs = { you: 0, her: 0 };
  let localStallMs = 0;
  let botStallMs = 0;
  let localSlideDir = 0;
  let botSlideDir = 0;
  let botJoinTimer = null;
  let botStandTimer = null;
  let strollAngleIdx = 0;
  const lastSelfQuipIdx = { value: -1 };
  const lastPartnerQuipIdx = { value: -1 };

  // Remote partner state & peer detection
  let livePeerFlag = false;
  let lastWsConnected = Boolean(net?.wsConnected);
  let lastPartnerSenderId = null;
  let remoteTarget = null; // { x, y, vx, vy, tx, ty, seq, facing, moving, roomId, receivedAt }
  const remoteSnapBuffer = []; // up to 6 timestamped snapshots for 65ms 2-point interpolation
  const REMOTE_INTERP_DELAY_MS = 65;
  const REMOTE_MAX_COAST_MS = 45;
  const lastRemoteMoveSeqBySender = new Map();
  const lastRemoteCoopByAction = new Map();
  let localMoveSeq = 0;
  let lastMoveSentMs = 0;
  let lastSentMoving = false;
  let lastSentX = actors.you.x;
  let lastSentY = actors.you.y;
  let lastSentRoomId = null;
  let lastSentSeatId = undefined;
  let lastSentSeatSlot = undefined;
  let lastSentPose = null;
  let lastSentActivityPose = null;
  let localTypingActive = false;
  let localTypingTimer = null;

  // Timed actor metadata (bubbles, poses, emotes, expressions, typing expiry)
  const actorTimers = {
    you: { bubbleUntil: 0, emoteUntil: 0, poseUntil: 0, exprUntil: 0, typingUntil: 0 },
    her: { bubbleUntil: 0, emoteUntil: 0, poseUntil: 0, exprUntil: 0, typingUntil: 0 },
  };

  // Co-op duets, daily variety tracking, alignment, hold hands & voice speaking indicators
  let lastCoopCoinAwardAt = -COOP_COIN_COOLDOWN_MS;
  let localDailyDuets = { dateKey: '', ids: [] };
  let pendingDuet = null; // { actionId, targetX, targetY, startedAt }
  let duetAlign = null;   // { you: {x,y,facing}, her: {x,y,facing}, until }
  let holdingHands = false;
  let handLeader = null;
  let holdHandsStartedAt = 0;
  let handLinkEl = null;
  let handLinkRefs = null;
  let handLinkSpanCache = -1;
  let handLinkTransformCache = '';
  let joinChipEl = null;
  let joinChipKey = '';
  let joinChipTransformCache = '';
  let onJoinChipPointerDown = null;
  let onJoinChipClick = null;
  let propChoiceEl = null;
  let propChoiceCleanup = null;
  let lastRoomPresenceKey = null;
  const voiceSpeaking = { you: false, her: false };
  const voiceBadgeEls = { you: null, her: null };
  const voiceBadgeTransformCache = { you: '', her: '' };
  let furnitureWalkTimer = null;

  // Active Bezier blow-kiss projectiles
  const activeProjectiles = [];
  let projectileSeq = 0;

  // Companion bot state
  const bot = {
    nextStrollAt: performance.now() + 4200,
    nextIdleWaveAt: performance.now() + 26000,
    nextCuriosityAt: performance.now() + 18000,
    pendingCuriosity: null, // { face, lines }
    walkTarget: null, // { x, y, speed }
    walkQueue: [],    // array of { x, y, speed }
    lastReplyIdx: { value: -1 },
    lastEmoteReplyAt: 0,
    replyTimer: null,
    typingTimer: null,
    emoteTimer: null,
    greeted: false,
  };
  let followPathCache = { at: 0, goalX: 0, goalY: 0, wp: null };

  // Cached DOM references (updated cleanly without innerHTML thrashing)
  let stageEl = null;
  let overlayEl = null;
  let cachedSvg = null;
  const actorDom = {
    you: { el: null, flipEl: null, poseRigEl: null, faceEl: null, walkRigEl: null, baseScaleSuffix: '', lastTransform: '', lastFacing: null, lastMoving: null, lastPose: '', lastPoseSeq: -1, lastExpr: '', lastOtherRoom: null, lastPerspScale: '', lastDepthY: null, lastSeated: null, lastCuddleLeft: null, lastCuddleRight: null },
    her: { el: null, flipEl: null, poseRigEl: null, faceEl: null, walkRigEl: null, baseScaleSuffix: '', lastTransform: '', lastFacing: null, lastMoving: null, lastPose: '', lastPoseSeq: -1, lastExpr: '', lastOtherRoom: null, lastPerspScale: '', lastDepthY: null, lastSeated: null, lastCuddleLeft: null, lastCuddleRight: null },
  };
  const overlayDom = {
    bubbles: { you: null, her: null },
    bubbleTextCache: { you: '', her: '' },
    bubbleTransformCache: { you: '', her: '' },
    typing: { you: null, her: null },
    typingTransformCache: { you: '', her: '' },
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
  let modalObserver = null;
  let powerUnsub = null;
  let resizeRafId = null;
  let cameraElBound = null;
  let actorVisualDirty = false;
  const poseRestartRaf = { you: 0, her: 0 };
  let propBounceRaf = 0;

  function invalidateProjection() {
    projectionCache.valid = false;
    overlayDom.bubbleTransformCache.you = '';
    overlayDom.bubbleTransformCache.her = '';
    overlayDom.typingTransformCache.you = '';
    overlayDom.typingTransformCache.her = '';
    handLinkTransformCache = '';
    joinChipTransformCache = '';
    if (running && !destroyed && !externallyPaused) {
      requestMotionFrame();
    }
  }

  function computeRoomPresence(myRoomOverride = null) {
    const myRoomId = myRoomOverride || currentRoomId || getActiveRoomId();
    const partnerWho = getPartnerWho();
    const peerLive = isLiveHumanPeerConnected();
    const partnerRoomId = peerLive
      ? (actors[partnerWho]?.roomId || myRoomId)
      : myRoomId;
    const sameRoom = myRoomId === partnerRoomId;
    return { sameRoom, myRoomId, partnerRoomId };
  }

  function emitRoomPresenceIfChanged(myRoomOverride = null) {
    const next = computeRoomPresence(myRoomOverride);
    const key = `${next.sameRoom ? '1' : '0'}|${next.myRoomId}|${next.partnerRoomId}`;
    if (key === lastRoomPresenceKey) return false;
    lastRoomPresenceKey = key;
    if (typeof onRoomPresenceChange === 'function') {
      try {
        onRoomPresenceChange(next);
      } catch {
        // Never disrupt coop loop on presence callback errors
      }
    }
    return true;
  }

  function clampActorsToCoreBounds() {
    const activeRoom = currentRoomId || getActiveRoomId();
    const core = getClampedRoomBounds(activeRoom, { wide: false });
    const st = safeGetState();
    let changed = false;

    for (const who of ['you', 'her']) {
      const actor = actors[who];
      if (!actor || actor.roomId !== activeRoom) continue;
      if (actor.seatId) {
        if (actor.x < core.minX || actor.x > core.maxX || actor.y < core.minY || actor.y > core.maxY) {
          clearSeatPoseInPlace(who, activeRoom);
          changed = true;
        }
        continue;
      }
      if (actor.x < core.minX || actor.x > core.maxX || actor.y < core.minY || actor.y > core.maxY) {
        const clamped = clampToWalkMesh(activeRoom, actor.x, actor.y, st, { wide: false });
        actor.x = clamped.x;
        actor.y = clamped.y;
        changed = true;
      }
    }

    if (walkTarget && (walkTarget.x < core.minX || walkTarget.x > core.maxX)) {
      walkTarget = clampToWalkMesh(activeRoom, walkTarget.x, walkTarget.y, st, { wide: false });
      walkQueue = [];
    }
    if (bot.walkTarget && (bot.walkTarget.x < core.minX || bot.walkTarget.x > core.maxX)) {
      const clampedBot = clampToWalkMesh(activeRoom, bot.walkTarget.x, bot.walkTarget.y, st, { wide: false });
      bot.walkTarget = { x: clampedBot.x, y: clampedBot.y, speed: bot.walkTarget.speed || BOT_STROLL_SPEED };
      bot.walkQueue = [];
    }

    if (changed) {
      syncStateActorsMirror();
      syncSvgActors(true);
      actorVisualDirty = true;
    }
  }

  function updateViewportWideWalkBounds(svg) {
    if (!svg || typeof document === 'undefined') return wideWalkBoundsActive;
    let vpEl = projectionCache.viewportEl;
    if (!vpEl || !vpEl.isConnected) {
      vpEl = document.getElementById('diorama-viewport');
      projectionCache.viewportEl = vpEl || null;
    }
    const vpRect = vpEl?.getBoundingClientRect?.() || svg.getBoundingClientRect?.() || null;
    if (!vpRect || vpRect.width <= 0 || vpRect.height <= 0) {
      return wideWalkBoundsActive;
    }
    const midY = vpRect.top + vpRect.height * 0.5;
    const leftPt = clientToRoomCoords(svg, vpRect.left, midY);
    const rightPt = clientToRoomCoords(svg, vpRect.right, midY);
    if (!leftPt || !rightPt) return wideWalkBoundsActive;

    const minVisX = Math.min(leftPt.x, rightPt.x);
    const maxVisX = Math.max(leftPt.x, rightPt.x);
    const nextWide = Boolean(minVisX < -50 && maxVisX > 450);
    if (wideWalkBoundsActive !== nextWide) {
      wideWalkBoundsActive = nextWide;
      if (!nextWide) {
        clampActorsToCoreBounds();
      }
    }
    return wideWalkBoundsActive;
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

    if (svg) {
      updateViewportWideWalkBounds(svg);
    }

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
      updateViewportWideWalkBounds(resolveRoomSvg());
    });
  }

  function handleCameraTransitionStart(e) {
    if (e && e.propertyName && e.propertyName !== 'transform') return;
    cameraSliding = true;
    cameraSlideUntil = performance.now() + 600;
    invalidateProjection();
  }

  function handleCameraTransitionEnd(e) {
    if (e && e.propertyName && e.propertyName !== 'transform') return;
    cameraSliding = false;
    cameraSlideUntil = 0;
    invalidateProjection();
  }

  const netUnsubs = [];
  const managedTimeouts = new Set();
  const activeBurstParticles = [];
  const MAX_ACTIVE_BURST_PARTICLES = 36;
  const VALID_FX_BURST_KINDS = new Set([
    'sparkles',
    'hearts',
    'music',
    'tea',
    'petals',
    'waves',
    'lantern',
    'aurora',
  ]);

  function getPowerGovernor() {
    if (typeof window !== 'undefined' && window.__shPower) {
      return window.__shPower;
    }
    return powerGovernor;
  }

  function touchPowerActivity() {
    try {
      getPowerGovernor()?.touchActivity?.();
    } catch {
      // Ignore power governor errors
    }
  }

  function clearIdleWakeTimer() {
    if (idleWakeTimer !== null) {
      clearManagedTimeout(idleWakeTimer);
      idleWakeTimer = null;
    }
  }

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

  function isSceneBlocked(st = safeGetState(), modalOpenNow = isModalOrGameOpen()) {
    return Boolean(
      !st.onboarding?.completed ||
      (st.ui?.activeDrawer === 'play' && st.ui?.playPhase === 'playing') ||
      modalOpenNow
    );
  }

  function computeNextIdleWakeDelayMs(now) {
    let earliest = Infinity;
    for (const who of ['you', 'her']) {
      const t = actorTimers[who];
      if (t.bubbleUntil > 0) earliest = Math.min(earliest, t.bubbleUntil);
      if (t.typingUntil > 0) earliest = Math.min(earliest, t.typingUntil);
      if (t.emoteUntil > 0) earliest = Math.min(earliest, t.emoteUntil);
      if (t.poseUntil > 0) earliest = Math.min(earliest, t.poseUntil);
      if (t.exprUntil > 0) earliest = Math.min(earliest, t.exprUntil);
    }
    if (isBotActive()) {
      const partner = actors[getPartnerWho()];
      if (!bot.greeted) {
        earliest = Math.min(earliest, Math.max(now + 400, 2250));
      }
      if (partner && !partner.seatId) {
        if (bot.nextStrollAt > 0) earliest = Math.min(earliest, bot.nextStrollAt);
        if (bot.nextCuriosityAt > 0) earliest = Math.min(earliest, bot.nextCuriosityAt);
        if (bot.nextIdleWaveAt > 0) earliest = Math.min(earliest, bot.nextIdleWaveAt);
      }
    }
    if (!Number.isFinite(earliest)) {
      return 2500;
    }
    const delta = Math.ceil(earliest - now);
    return Math.max(400, Math.min(2500, delta));
  }

  function scheduleIdleWake(now) {
    clearIdleWakeTimer();
    if (!running || destroyed || externallyPaused) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const power = getPowerGovernor();
    if (power?.getProfile?.()?.mode === 'paused') return;
    if (isSceneBlocked()) {
      sceneBlockedPaused = true;
      return;
    }
    const delayMs = computeNextIdleWakeDelayMs(now);
    idleWakeTimer = scheduleTimeout(() => {
      idleWakeTimer = null;
      if (!rafId && !destroyed && !isSceneBlocked()) {
        requestMotionFrame();
      }
    }, delayMs);
  }

  function requestMotionFrame() {
    if (!running || destroyed || externallyPaused) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const power = getPowerGovernor();
    if (power?.getProfile?.()?.mode === 'paused') return;
    if (isSceneBlocked()) {
      sceneBlockedPaused = true;
      clearIdleWakeTimer();
      return;
    }
    sceneBlockedPaused = false;
    clearIdleWakeTimer();
    if (rafId === null && typeof requestAnimationFrame === 'function') {
      lastFrameMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      lastRafTickMs = 0;
      lastRenderMs = 0;
      rafId = requestAnimationFrame(stepFrame);
    }
  }

  function ensureRafRunning() {
    requestMotionFrame();
  }

  function scheduleWakeCheck() {
    if (!sceneBlockedPaused || wakeCheckQueued || destroyed) return;
    wakeCheckQueued = true;
    scheduleTimeout(() => {
      wakeCheckQueued = false;
      requestMotionFrame();
    }, 0);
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
    const activeRoom = currentRoomId || getActiveRoomId();
    const roomLighting = computeRoomAvatarLighting(activeRoom, st);
    const blanketColor = st?.house?.living?.blanketColor || '';

    if (st && st.ui && typeof st.ui === 'object') {
      st.ui.avatarLighting = roomLighting;
    }

    for (const who of ['you', 'her']) {
      const src = actors[who];
      const activeDrink = resolveActiveCarriedDrink(st, who);
      src.lightDirX = roomLighting.lightDirX;
      src.rimColor = roomLighting.rimColor;
      src.rimOpacity = roomLighting.rimOpacity;
      src.blanketColor = blanketColor;
      src.carriedDrink = activeDrink;

      if (st && st.actors && typeof st.actors === 'object') {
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
        dst.activityPose = src.activityPose || null;
        dst.lightDirX = roomLighting.lightDirX;
        dst.rimColor = roomLighting.rimColor;
        dst.rimOpacity = roomLighting.rimOpacity;
        dst.blanketColor = blanketColor;
        dst.carriedDrink = activeDrink;
      }
    }
  }

  function setLocalWalkPath(roomId, destX, destY, st = safeGetState()) {
    const myWho = getMyWho();
    const myActor = actors[myWho];
    const dest = clampToWalkMesh(roomId, destX, destY, st);
    if (!myActor) return dest;
    const path = findWalkPath(roomId, myActor.x, myActor.y, dest.x, dest.y, st);
    walkTarget = path.shift() || dest;
    walkQueue = path;
    localStallMs = 0;
    localSlideDir = 0;
    return dest;
  }

  function setBotWalkPath(roomId, destX, destY, speed = BOT_STROLL_SPEED, st = safeGetState()) {
    const partnerWho = getPartnerWho();
    const partner = actors[partnerWho];
    const dest = clampToWalkMesh(roomId, destX, destY, st);
    if (!partner) return dest;
    const path = findWalkPath(roomId, partner.x, partner.y, dest.x, dest.y, st);
    const first = path.shift() || dest;
    bot.walkTarget = { x: first.x, y: first.y, speed };
    bot.walkQueue = path.map((pt) => ({ x: pt.x, y: pt.y, speed }));
    botStallMs = 0;
    botSlideDir = 0;
    return dest;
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

    // Remove any stale legacy proximity pill left from earlier shells
    const legacyPill = overlayEl.querySelector('[data-coop-pill]');
    if (legacyPill) {
      legacyPill.remove();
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
      cache.lastSeated = null;
      cache.lastCuddleLeft = null;
      cache.lastCuddleRight = null;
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
      const seatPairClose = Math.abs(actor.x - (actors[otherWho]?.x ?? actor.x)) <= 105;
      const cuddlingTogether = isSeated && actors[otherWho]?.seatId === actor.seatId && !otherRoom && seatPairClose;
      const cuddleLeft = cuddlingTogether && actor.seatSlot === 0;
      const cuddleRight = cuddlingTogether && actor.seatSlot === 1;
      if (force || cache.lastSeated !== isSeated) {
        el.classList.toggle('is-seated', isSeated);
        cache.lastSeated = isSeated;
      }
      if (force || cache.lastCuddleLeft !== cuddleLeft) {
        el.classList.toggle('is-cuddling-left', cuddleLeft);
        cache.lastCuddleLeft = cuddleLeft;
      }
      if (force || cache.lastCuddleRight !== cuddleRight) {
        el.classList.toggle('is-cuddling-right', cuddleRight);
        cache.lastCuddleRight = cuddleRight;
      }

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
     Visual FX Spawners (100% GPU translate3d, Zero Forced Reflows)
     ------------------------------------------------------------------------ */

  function spawnFloorRipple(rx, ry) {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const pos = projectRoomPointCached(svg, layer, rx, ry);
    if (!layer || !pos) return;

    const ripple = document.createElement('div');
    ripple.className = 'coop-floor-ripple';
    ripple.style.setProperty('--fx-x', `${pos.x.toFixed(1)}px`);
    ripple.style.setProperty('--fx-y', `${pos.y.toFixed(1)}px`);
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
    const pos = projectRoomPointCached(svg, layer, dustX, dustY);
    if (!pos) return;

    const puff = document.createElement('div');
    puff.className = 'coop-foot-dust';
    puff.style.setProperty('--fx-x', `${pos.x.toFixed(1)}px`);
    puff.style.setProperty('--fx-y', `${pos.y.toFixed(1)}px`);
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

    // Zero offsetWidth forced reflow: estimate compact pill half-width from label length
    const labelStr = String(emote.label || '');
    const halfW = Math.min(96, Math.max(44, 24 + labelStr.length * 4.2));
    const clamped = clampToVisibleViewport(pos.x, pos.y, halfW, pos);

    const sticker = document.createElement('div');
    sticker.className = 'coop-emote-sticker';
    sticker.style.setProperty('--fx-x', `${clamped.x.toFixed(1)}px`);
    sticker.style.setProperty('--fx-y', `${clamped.y.toFixed(1)}px`);
    sticker.innerHTML = `<span class="icon-wrap">${safeRenderIcon(renderIcon, emote.icon, 16)}</span><span>${escapeHtml(labelStr)}</span>`;
    layer.appendChild(sticker);

    scheduleTimeout(() => {
      sticker.remove();
    }, 2450);
  }

  function renderBurstParticleSvg(safeKind, i) {
    if (safeKind === 'music') {
      return i % 2 === 0 ? buildNoteSvg(16, '#F28B99') : buildSparkleSvg(14, '#FFE27A');
    }
    if (safeKind === 'tea') {
      return i % 2 === 0 ? buildSteamSvg(17) : buildHeartSvg(15, '#98C379');
    }
    if (safeKind === 'lantern') {
      return i % 2 === 0 ? buildLanternSvg(17) : buildSparkleSvg(14, '#FFE27A');
    }
    if (safeKind === 'aurora') {
      const auroraCols = ['#8AE8CE', '#B8D4F4', '#FFE27A', '#C8A8F8'];
      return buildSparkleSvg(15, auroraCols[i % auroraCols.length]);
    }
    if (safeKind === 'petals') {
      const petalCols = ['#FBC2D4', '#FFD7E2', '#FFE6A0'];
      return i % 3 === 2 ? buildHeartSvg(14, '#F07D8F') : buildPetalSvg(15, petalCols[i % petalCols.length]);
    }
    if (safeKind === 'waves') {
      const waveCols = ['#7CDCF0', '#9EE8D0', '#FFE27A'];
      return i % 2 === 0 ? buildSparkleSvg(15, waveCols[i % waveCols.length]) : buildHeartSvg(14, '#F597A5');
    }
    if (safeKind === 'sparkles') {
      return i % 2 === 0 ? buildSparkleSvg(16, '#FFE27A') : buildHeartSvg(15, '#F597A5');
    }
    const fills = ['#F07D8F', '#FF9EB0', '#E86F7A', '#FFE27A'];
    return i % 3 === 2 ? buildSparkleSvg(14, '#FFE27A') : buildHeartSvg(16, fills[i % fills.length]);
  }

  function spawnOverlayBurstAtPos(layer, pos, kind = 'sparkles') {
    if (!layer || !pos) return false;
    const safeKind = VALID_FX_BURST_KINDS.has(kind) ? kind : 'sparkles';
    const isMobile = typeof document !== 'undefined' && document.documentElement?.dataset?.thermalTier === 'mobile';
    const count = safeKind === 'hearts' ? (isMobile ? 5 : 7) : (isMobile ? 4 : 6);

    // Enforce capped node pool so rapid prop taps never accumulate unbounded DOM nodes
    while (activeBurstParticles.length + count > MAX_ACTIVE_BURST_PARTICLES) {
      const oldest = activeBurstParticles.shift();
      if (oldest && oldest.isConnected) oldest.remove();
    }

    const frag = document.createDocumentFragment();
    const nodes = [];
    const fxX = `${pos.x.toFixed(1)}px`;
    const fxY = `${pos.y.toFixed(1)}px`;

    for (let i = 0; i < count; i += 1) {
      const angle = (-Math.PI * 0.92) + (i / Math.max(1, count - 1)) * (Math.PI * 0.84) + (Math.random() - 0.5) * 0.25;
      const radius = 22 + Math.random() * 24;
      const bx = Math.cos(angle) * radius;
      const by = Math.sin(angle) * radius - 8;

      const node = document.createElement('div');
      node.className = 'coop-burst-particle';
      node.style.setProperty('--fx-x', fxX);
      node.style.setProperty('--fx-y', fxY);
      node.style.setProperty('--bx', `${bx.toFixed(1)}px`);
      node.style.setProperty('--by', `${by.toFixed(1)}px`);
      node.style.animationDelay = `${(i * 28).toFixed(0)}ms`;
      node.innerHTML = renderBurstParticleSvg(safeKind, i);

      frag.appendChild(node);
      nodes.push(node);
      activeBurstParticles.push(node);
    }

    layer.appendChild(frag);
    scheduleTimeout(() => {
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        node.remove();
        const idx = activeBurstParticles.indexOf(node);
        if (idx !== -1) activeBurstParticles.splice(idx, 1);
      }
    }, 1020);
    return true;
  }

  function spawnFxAt(roomX, roomY, kind = 'sparkles') {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const rx = Number.isFinite(Number(roomX)) ? Number(roomX) : 200;
    const ry = Number.isFinite(Number(roomY)) ? Number(roomY) : 240;
    const pos = roomToOverlayPx(svg, layer, rx, ry);
    if (!layer || !pos) return false;
    return spawnOverlayBurstAtPos(layer, pos, kind);
  }

  function spawnBurstAtRoomPoint(rx, ry, kind = 'hearts') {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const pos = projectRoomPointCached(svg, layer, rx, ry);
    if (!layer || !pos) return;
    spawnOverlayBurstAtPos(layer, pos, kind);
  }

  function spawnCoinPop(rx, ry, amount, extraTag = '') {
    const layer = ensureOverlayLayer();
    const svg = resolveRoomSvg();
    const pos = projectRoomPointCached(svg, layer, rx, ry);
    if (!layer || !pos) return;

    const clamped = clampToVisibleViewport(pos.x, Math.max(46, pos.y), 46, pos);
    const pop = document.createElement('div');
    pop.className = 'coop-coin-pop';
    pop.style.setProperty('--fx-x', `${clamped.x.toFixed(1)}px`);
    pop.style.setProperty('--fx-y', `${clamped.y.toFixed(1)}px`);
    const tagMarkup = extraTag ? `<span>${escapeHtml(extraTag)}</span>` : '';
    pop.innerHTML = `<span class="icon-wrap">${safeRenderIcon(renderIcon, 'coin', 14)}</span><span>+${amount}</span>${tagMarkup}`;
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

    // Cross-room guard: never fire a projectile at hidden stale coordinates in another room
    if (!isSameRoom()) {
      spawnBurstAtRoomPoint(startX + senderDir * 8, startY - 4, 'hearts');
      return;
    }

    const dist = Math.hypot(target.x - startX, (target.y - 54) - startY);
    const duration = Math.max(0.62, Math.min(1.05, 0.45 + dist / 320));

    const el = document.createElement('div');
    el.className = 'coop-kiss-projectile';
    el.innerHTML = buildHeartSvg(24, '#F07D8F');
    const svg = resolveRoomSvg();
    const startPos = projectRoomPointCached(svg, layer, startX, startY);
    if (startPos) {
      el.style.transform = `translate3d(${startPos.x.toFixed(1)}px, ${startPos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(0.88)`;
    }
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
    const sameRoom = isSameRoom();

    for (let i = activeProjectiles.length - 1; i >= 0; i -= 1) {
      const p = activeProjectiles[i];
      if (!sameRoom) {
        p.el.remove();
        activeProjectiles.splice(i, 1);
        continue;
      }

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

      const pos = projectRoomPointCached(svg, layer, rx, ry);
      if (pos && p.el.isConnected) {
        p.el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg) scale(${pulse.toFixed(2)})`;
      }

      // Drop tiny trailing heart/sparkle crumbs along the arc (100% GPU translate3d)
      if (rawT < 0.9 && p.elapsed - p.lastTrailAt >= 0.14 && layer && pos) {
        p.lastTrailAt = p.elapsed;
        const crumb = document.createElement('div');
        crumb.className = 'coop-burst-particle';
        crumb.style.setProperty('--fx-x', `${pos.x.toFixed(1)}px`);
        crumb.style.setProperty('--fx-y', `${pos.y.toFixed(1)}px`);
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
        if (target && isSameRoom()) {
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
        case 'chime':
          sound.chime?.(3);
          break;
        case 'playFabricRustle':
          if (typeof sound.playFabricRustle === 'function') sound.playFabricRustle();
          else sound.chime?.(2);
          break;
        case 'playCrunch':
          if (typeof sound.playCrunch === 'function') sound.playCrunch();
          else sound.pop?.();
          break;
        case 'playBrushStroke':
          if (typeof sound.playBrushStroke === 'function') sound.playBrushStroke();
          else sound.paper?.();
          break;
        case 'playDoorBell':
          if (typeof sound.playDoorBell === 'function') sound.playDoorBell();
          else sound.bell?.();
          break;
        default:
          if (cue && typeof sound[cue] === 'function') {
            sound[cue]();
          } else {
            sound.pop?.();
          }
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

    const roomId = getActiveRoomId();
    const curSeatId = actor.seatId || null;
    const curSeatSlot = Number.isInteger(actor.seatSlot) ? actor.seatSlot : null;
    const curPose = actor.pose || 'idle';
    const curActivityPose = actor.activityPose || null;
    const movedEnough = Math.hypot(actor.x - lastSentX, actor.y - lastSentY) >= 0.8;
    const stateChanged = Boolean(actor.moving) !== lastSentMoving;
    const metaChanged =
      roomId !== lastSentRoomId ||
      curSeatId !== lastSentSeatId ||
      curSeatSlot !== lastSentSeatSlot ||
      curPose !== lastSentPose ||
      curActivityPose !== lastSentActivityPose;

    if (!force && !stateChanged && !metaChanged && (!movedEnough || now - lastMoveSentMs < MOVE_SEND_INTERVAL_MS)) {
      return;
    }

    const prevMs = lastMoveSentMs;
    const prevRx = Math.round(lastSentX * 10) / 10;
    const prevRy = Math.round(lastSentY * 10) / 10;
    lastMoveSentMs = now;
    lastSentMoving = Boolean(actor.moving);
    lastSentX = actor.x;
    lastSentY = actor.y;
    lastSentRoomId = roomId;
    lastSentSeatId = curSeatId;
    lastSentSeatSlot = curSeatSlot;
    lastSentPose = curPose;
    lastSentActivityPose = curActivityPose;

    const rx = Math.round(actor.x * 10) / 10;
    const ry = Math.round(actor.y * 10) / 10;
    const dtMove = prevMs > 0 ? Math.max(0.016, Math.min(0.08, (now - prevMs) / 1000)) : 0.033;
    const vx = actor.moving ? Math.round(((rx - prevRx) / dtMove) * 10) / 10 : 0;
    const vy = actor.moving ? Math.round(((ry - prevRy) / dtMove) * 10) / 10 : 0;
    const tx = actor.moving && walkTarget ? Math.round(walkTarget.x * 10) / 10 : null;
    const ty = actor.moving && walkTarget ? Math.round(walkTarget.y * 10) / 10 : null;
    localMoveSeq += 1;

    try {
      if (net.sendMove.length >= 2) {
        net.sendMove(rx, ry, actor.facing, actor.moving, roomId);
      } else {
        const payload = {
          who,
          x: rx,
          y: ry,
          vx,
          vy,
          seq: localMoveSeq,
          facing: actor.facing,
          moving: Boolean(actor.moving),
        };
        if (tx !== null && ty !== null) {
          payload.tx = tx;
          payload.ty = ty;
        }
        // Send structural metadata on force, stop, or change; omit redundant keys on steady walk ticks
        if (force || stateChanged || metaChanged || !actor.moving) {
          payload.roomId = roomId;
          payload.pose = curPose;
          payload.seatId = curSeatId;
          payload.seatSlot = curSeatSlot;
          payload.activityPose = curActivityPose;
          if (!actor.moving) payload.stopped = true;
          if (force) payload.force = true;
        }
        net.sendMove(payload);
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

  function emitNetCoopAction(actionId, who, x, y, extra = null) {
    if (!net || typeof net.sendCoopAction !== 'function') return;
    try {
      net.sendCoopAction({
        action: actionId,
        actionId,
        who,
        roomId: getActiveRoomId(),
        x,
        y,
        ...(extra && typeof extra === 'object' ? extra : {}),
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
    requestMotionFrame();
  }

  function setTyping(who, isTyping) {
    const actor = actors[who];
    if (!actor) return;
    const active = Boolean(isTyping);
    actor.typing = active;
    actorTimers[who].typingUntil = active ? performance.now() + 4500 : 0;
    syncStateActorsMirror();
    requestMotionFrame();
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
    const rx = partner && isSameRoom() ? partner.x : 200;
    const ry = partner && isSameRoom() ? partner.y - 46 : 290;
    const pos = projectRoomPointCached(svg, layer, rx, ry);
    if (!layer || !pos) return;

    const wrap = document.createElement('div');
    wrap.className = 'coop-nudge-wave';
    wrap.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;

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

    // Cross-room guard: do not trigger remote partner visuals on hidden stale coords
    if (opts.fromRemote && !isSameRoom()) return;

    const meta = EMOTE_META[emote.id] || EMOTE_META.heart_bloom;
    const now = performance.now();

    actor.emoteId = emote.id;
    actor.expression = meta.expression;
    actor.pose = meta.pose;
    actor.poseSeq = (actor.poseSeq || 0) + 1;
    actorTimers[who].emoteUntil = now + meta.duration;
    actorTimers[who].poseUntil = now + Math.min(1800, meta.duration);

    // Face partner playfully when blowing a kiss or waving in the same room
    const otherWho = who === 'you' ? 'her' : 'you';
    const other = actors[otherWho];
    if (other && isSameRoom() && (emote.id === 'blow_kiss' || emote.id === 'wave')) {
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
    if (!opts.fromBot) {
      touchPowerActivity();
    }
    requestMotionFrame();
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

  function getDailyDuetsBucket() {
    const today = getLocalDateKey();
    const st = safeGetState();
    if (st && st.arcadeMeta && typeof st.arcadeMeta === 'object') {
      const dd = st.arcadeMeta.dailyDuets;
      if (!dd || typeof dd !== 'object' || dd.dateKey !== today || !Array.isArray(dd.ids)) {
        st.arcadeMeta.dailyDuets = { dateKey: today, ids: [] };
      }
      return st.arcadeMeta.dailyDuets;
    }
    if (localDailyDuets.dateKey !== today) {
      localDailyDuets = { dateKey: today, ids: [] };
    }
    return localDailyDuets;
  }

  function awardDuetReward(actionId, rx, ry, opts = {}) {
    const now = performance.now();
    const action = COOP_ACTIONS.find((a) => a.id === actionId) || COOP_ACTIONS[0];
    const roomId = getActiveRoomId();
    const flavor = DUET_ROOM_FLAVORS[`${actionId}|${roomId}`] || null;
    const toastBase = opts.toastText || action?.toast || 'Cozy moment together!';
    const toastIcon = opts.icon || action?.icon || 'heart';
    const coinReady = now - lastCoopCoinAwardAt >= COOP_COIN_COOLDOWN_MS;

    if (!coinReady) {
      if (opts.showToast !== false) {
        onToast?.(flavor ? `${toastBase} ${flavor.label}` : toastBase, { icon: toastIcon, tone: 'rose' });
      }
      return { awarded: false, coins: 0, flavor };
    }

    lastCoopCoinAwardAt = now;
    const daily = getDailyDuetsBucket();
    const isNewDailyVariety = Boolean(actionId) && !daily.ids.includes(actionId);
    if (isNewDailyVariety) {
      daily.ids.push(actionId);
    }
    const varietyIdx = isNewDailyVariety
      ? Math.min(DUET_VARIETY_COINS.length - 1, Math.max(0, daily.ids.length - 1))
      : 0;
    const baseCoins = isNewDailyVariety
      ? DUET_VARIETY_COINS[varietyIdx]
      : (action?.bonusCoins || ECONOMY_CONFIG.coopActionBonusCoins || 5);

    const duetMeta = {
      reason: 'coop_action',
      actionId,
      roomId,
      x: rx,
      y: ry,
      baseCoins,
      isNewDailyVariety,
      dailyVarietyCount: daily.ids.length,
      varietyTier: isNewDailyVariety ? Math.min(3, daily.ids.length) : 0,
      roomFlavor: flavor?.label || '',
    };

    let shownCoins = baseCoins;
    if (typeof onDuetBonus === 'function') {
      const res = onDuetBonus(duetMeta);
      if (typeof res === 'number' && Number.isFinite(res) && res > 0) {
        shownCoins = Math.round(res);
      } else if (res && Number.isFinite(Number(res.totalCoins)) && Number(res.totalCoins) > 0) {
        shownCoins = Math.round(Number(res.totalCoins));
      }
    } else if (typeof onAwardCoins === 'function') {
      const res = onAwardCoins(baseCoins, duetMeta);
      if (typeof res === 'number' && Number.isFinite(res) && res > 0) {
        shownCoins = Math.round(res);
      } else if (res && Number.isFinite(Number(res.totalCoins)) && Number(res.totalCoins) > 0) {
        shownCoins = Math.round(Number(res.totalCoins));
      }
    }

    const popTag = isNewDailyVariety && daily.ids.length >= 2 ? `${daily.ids.length}x!` : '';
    spawnCoinPop(rx, ry - 98, shownCoins, popTag);

    if (opts.showToast !== false) {
      const varietySuffix = isNewDailyVariety && daily.ids.length >= 2
        ? ` (Daily Variety x${daily.ids.length}!)`
        : '';
      const flavorPart = flavor ? ` ${flavor.label}` : '';
      onToast?.(`${toastBase}${flavorPart} +${shownCoins} Coins${varietySuffix}`, { icon: toastIcon, tone: 'rose' });
    }

    return {
      awarded: true,
      coins: shownCoins,
      isNewDailyVariety,
      dailyVarietyCount: daily.ids.length,
      flavor,
    };
  }

  function hidePropChoicePill() {
    if (typeof propChoiceCleanup === 'function') {
      try {
        propChoiceCleanup();
      } catch {
        // Ignore cleanup errors
      }
      propChoiceCleanup = null;
    }
    if (propChoiceEl) {
      try {
        propChoiceEl.remove();
      } catch {
        // Ignore remove errors
      }
      propChoiceEl = null;
    }
  }

  function showPropChoicePill(roomX, roomY, choices = []) {
    hidePropChoicePill();
    if (destroyed || typeof document === 'undefined') return null;

    const validChoices = Array.isArray(choices)
      ? choices.filter((c) => c && String(c.label || '').trim())
      : [];
    if (validChoices.length === 0) return null;

    const layer = ensureOverlayLayer();
    if (!layer) return null;
    const svg = resolveRoomSvg();
    const rx = Number.isFinite(Number(roomX)) ? Number(roomX) : 200;
    const ry = Number.isFinite(Number(roomY)) ? Number(roomY) : 260;

    const rawPos = roomToOverlayPx(svg, layer, rx, ry);
    const layerRect = layer.getBoundingClientRect?.() || null;
    const width = rawPos?.width || layer.offsetWidth || layerRect?.width || 400;
    const height = rawPos?.height || layer.offsetHeight || layerRect?.height || 440;
    const pos = rawPos || { x: (rx / 400) * width, y: (ry / 440) * height, width, height };

    let visMinX = 0;
    let visMaxX = width;
    let visMinY = 0;
    let visMaxY = height;
    const vpEl = document.getElementById('diorama-viewport');
    const vpRect = vpEl?.getBoundingClientRect?.() || null;
    if (layerRect && layerRect.width > 0 && layerRect.height > 0 && vpRect && vpRect.width > 0 && vpRect.height > 0) {
      const sx = width > 0 ? (layerRect.width / width) : 1;
      const sy = height > 0 ? (layerRect.height / height) : 1;
      visMinX = (vpRect.left - layerRect.left) / (sx || 1);
      visMaxX = (vpRect.right - layerRect.left) / (sx || 1);
      visMinY = (vpRect.top - layerRect.top) / (sy || 1);
      visMaxY = (vpRect.bottom - layerRect.top) / (sy || 1);
    }

    const estW = Math.min(
      280,
      validChoices.reduce((sum, c) => sum + 42 + String(c.label).trim().length * 7, 18),
    );
    const halfW = estW * 0.5;
    const minX = visMinX + halfW + 10;
    const maxX = visMaxX - halfW - 10;
    const clampedX = minX <= maxX
      ? Math.max(minX, Math.min(maxX, pos.x))
      : (visMinX + visMaxX) * 0.5;
    const minY = visMinY + 58;
    const maxY = visMaxY - 14;
    const clampedY = minY <= maxY
      ? Math.max(minY, Math.min(maxY, pos.y - 10))
      : (visMinY + visMaxY) * 0.5;
    const maxShift = Math.max(0, halfW - 20);
    const tailShift = Math.max(-maxShift, Math.min(maxShift, pos.x - clampedX));

    const pill = document.createElement('div');
    pill.className = 'coop-prop-choice-pill';
    pill.dataset.propChoicePill = 'true';
    pill.setAttribute('role', 'menu');
    pill.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
    pill.style.setProperty('--tail-shift', `${tailShift.toFixed(1)}px`);

    const stopBubble = (e) => {
      e.stopPropagation();
    };
    pill.addEventListener('pointerdown', stopBubble);
    pill.addEventListener('click', stopBubble);

    validChoices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coop-prop-choice-btn';
      btn.setAttribute('role', 'menuitem');
      const labelText = String(choice.label || '').trim();
      const iconMarkup = choice.icon
        ? `<span class="coop-prop-choice-icon">${safeRenderIcon(renderIcon, choice.icon, 14)}</span>`
        : '';
      btn.innerHTML = `${iconMarkup}<span>${escapeHtml(labelText)}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        hidePropChoicePill();
        playSoundCue('pop');
        try {
          choice.onSelect?.(choice, idx);
        } catch {
          // Never throw out of UI click callback
        }
      });
      pill.appendChild(btn);
    });

    layer.appendChild(pill);
    propChoiceEl = pill;

    const openingEvent = typeof window !== 'undefined' ? window.event : null;
    const handleOutside = (e) => {
      if (!propChoiceEl) return;
      if (openingEvent && e === openingEvent) return;
      if (openingEvent && openingEvent.type === 'pointerdown' && e.type === 'click' && e.target === openingEvent.target) {
        return;
      }
      if (e.target && typeof propChoiceEl.contains === 'function' && propChoiceEl.contains(e.target)) {
        return;
      }
      hidePropChoicePill();
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        hidePropChoicePill();
      }
    };

    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('click', handleOutside, true);
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleEsc, true);
    }

    propChoiceCleanup = () => {
      pill.removeEventListener('pointerdown', stopBubble);
      pill.removeEventListener('click', stopBubble);
      document.removeEventListener('pointerdown', handleOutside, true);
      document.removeEventListener('click', handleOutside, true);
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', handleEsc, true);
      }
    };

    return pill;
  }

  function clearTempActivityPoseIfAny(who) {
    const actor = actors[who];
    if (!actor || actor.seatId) return;
    if (actor.activityPose || COUPLE_ACTIVITY_CONFIG[actor.pose]) {
      actor.activityPose = null;
      if (COUPLE_ACTIVITY_CONFIG[actor.pose]) {
        actor.pose = 'idle';
      }
      actorTimers[who].poseUntil = 0;
      swapActorSvgSeated(who, false, null);
    }
  }

  function triggerCoupleActivityPose(actionId, opts = {}) {
    const cfg = COUPLE_ACTIVITY_CONFIG[actionId];
    if (!cfg) return false;

    const now = performance.now();
    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    const peerLive = isLiveHumanPeerConnected();
    const sameRoom = isSameRoom();
    const targetWho = opts.who === 'you' || opts.who === 'her'
      ? opts.who
      : (opts.fromRemote ? partnerWho : myWho);
    const otherWho = targetWho === 'you' ? 'her' : 'you';
    const duration = Number.isFinite(Number(opts.duration))
      ? Math.max(0, Number(opts.duration))
      : (opts.persistent ? 0 : cfg.duration);

    if (targetWho === myWho) {
      walkTarget = null;
      walkQueue = [];
      localStallMs = 0;
      pendingDuet = null;
    }
    if (!peerLive && sameRoom) {
      bot.walkTarget = null;
      bot.walkQueue = [];
      bot.pendingCuriosity = null;
      botStallMs = 0;
    }

    const applyToActor = (who, isPrimary) => {
      const actor = actors[who];
      if (!actor) return;
      actor.moving = false;
      actor.pose = cfg.poseCls;
      actor.poseSeq = (actor.poseSeq || 0) + 1;
      actor.activityPose = cfg.visualPose;
      actor.expression = isPrimary ? cfg.expression : cfg.partnerExpr;
      actorTimers[who].poseUntil = duration > 0 ? (now + duration) : 0;
      actorTimers[who].exprUntil = duration > 0 ? (now + duration) : 0;
      swapActorSvgSeated(who, Boolean(actor.seatId || cfg.seated), cfg.visualPose);
      onPoseUpdate?.(who, { ...actor });
    };

    applyToActor(targetWho, true);

    const includePartner = Boolean(
      sameRoom &&
      opts.soloOnly !== true &&
      (!peerLive || opts.bothActors === true),
    );
    if (includePartner && actors[otherWho]) {
      if (actors[targetWho] && !actors[otherWho].seatId && !actors[targetWho].seatId) {
        actors[targetWho].facing = actors[otherWho].x >= actors[targetWho].x ? 1 : -1;
        actors[otherWho].facing = actors[targetWho].x >= actors[otherWho].x ? 1 : -1;
      }
      applyToActor(otherWho, false);
    }

    const primaryActor = actors[targetWho];
    const burstX = includePartner && actors[otherWho]
      ? (primaryActor.x + actors[otherWho].x) * 0.5
      : primaryActor.x;
    const burstY = primaryActor.y - 62;

    if (opts.silent !== true) {
      playSoundCue(cfg.sound || cfg.fallbackSound, targetWho);
      spawnBurstAtRoomPoint(burstX, burstY, cfg.burst);
      if (cfg.burst !== 'hearts') {
        spawnBurstAtRoomPoint(burstX, burstY - 6, 'hearts');
      }
      const line = opts.speechText || (opts.fromRemote ? cfg.partnerLine : cfg.selfLine);
      if (line) {
        showSpeechBubble(targetWho, line, 2800);
      }
      if (includePartner && !peerLive && cfg.partnerLine) {
        scheduleTimeout(() => {
          if (!destroyed && isSameRoom()) {
            showSpeechBubble(otherWho, cfg.partnerLine, 2600);
          }
        }, 550);
      }
      if (!opts.fromRemote && opts.showToast !== false && cfg.toast) {
        onToast?.(cfg.toast, { icon: cfg.icon || 'heart', tone: 'rose', duration: 2200 });
      }
    }

    syncStateActorsMirror();
    syncSvgActors(true);

    if (!opts.fromRemote && targetWho === myWho) {
      emitNetCoopAction(actionId, myWho, Math.round(primaryActor.x), Math.round(primaryActor.y));
      emitNetMove(myWho, true);
    }

    touchPowerActivity();
    requestMotionFrame();
    return true;
  }

  function triggerCoopAction(actionId, opts = {}) {
    if (COUPLE_ACTIVITY_CONFIG[actionId]) {
      return triggerCoupleActivityPose(actionId, opts);
    }

    if (actionId === 'hold_hands') {
      if (!isSameRoom()) {
        if (!opts.fromRemote) {
          onToast?.('Walk to the same room to hold hands!', { icon: 'heart', tone: 'rose' });
        }
        return false;
      }
      return toggleHoldHands({ fromRemote: opts.fromRemote });
    }

    if (!isSameRoom()) {
      if (!opts.fromRemote) {
        onToast?.('Walk to the same room to share a duet!', { icon: 'heart', tone: 'rose' });
      }
      return false;
    }

    if (actionId === 'cuddle_sit') {
      const peerLive = isLiveHumanPeerConnected();
      const myWho = getMyWho();
      const partnerWho = getPartnerWho();
      const roomId = getActiveRoomId();
      const seats = getRoomSeats(roomId, safeGetState());

      if (opts.fromRemote) {
        const targetSeatId =
          (opts.seatId && seats[opts.seatId] ? opts.seatId : null) ||
          (actors[partnerWho]?.seatId && seats[actors[partnerWho].seatId] ? actors[partnerWho].seatId : null) ||
          Object.keys(seats)[0] ||
          null;
        if (targetSeatId) {
          if (actors[myWho]?.seatId !== targetSeatId) {
            sitOnSeat(targetSeatId, { silent: true, noBotJoin: true, fromRemoteCuddle: true });
          } else {
            spawnBurstAtRoomPoint((actors.you.x + actors.her.x) * 0.5, actors[myWho].y - 46, 'hearts');
            playSoundCue('heart');
          }
        }
      } else {
        sitTogetherNearest({ immediateBotJoin: !peerLive, fromCuddleAction: true });
        emitNetCoopAction('cuddle_sit', myWho, Math.round(actors[myWho].x), Math.round(actors[myWho].y), {
          seatId: actors[myWho].seatId || null,
        });
      }

      const midX = (actors.you.x + actors.her.x) * 0.5;
      const midY = actors[myWho].y;
      const flavor = DUET_ROOM_FLAVORS[`cuddle_sit|${roomId}`];
      if (flavor?.burst) {
        spawnBurstAtRoomPoint(midX, midY - 58, flavor.burst);
      }
      awardDuetReward('cuddle_sit', midX, midY, {
        toastText: 'Cuddled up together on the comfiest spot!',
        icon: 'cuddle',
        showToast: true,
      });
      return true;
    }

    const action = COOP_ACTIONS.find((a) => a.id === actionId) || COOP_ACTIONS[0];
    if (!action) return false;

    const duet = DUET_CONFIG[action.id] || DUET_CONFIG.hug;
    const roomId = getActiveRoomId();
    const now = performance.now();

    // Cancel active walking & clear seated poses cleanly so seatDepthY/seatScale/SVG reset
    walkTarget = null;
    walkQueue = [];
    localStallMs = 0;
    pendingDuet = null;
    bot.walkTarget = null;
    bot.walkQueue = [];
    botStallMs = 0;
    if (actors.you.seatId) clearSeatPoseInPlace('you');
    if (actors.her.seatId) clearSeatPoseInPlace('her');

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
    const flavor = DUET_ROOM_FLAVORS[`${action.id}|${roomId}`] || null;
    spawnBurstAtRoomPoint(mid.x, mid.y - 68, flavor?.burst || duet.burst);
    if (action.id === 'couple_selfie' && !opts.fromRemote) {
      onCoupleSelfie?.({ roomId, x: mid.x, y: mid.y });
    }
    if (action.id === 'cheek_kiss') {
      if (!isLiveHumanPeerConnected()) {
        showSpeechBubble(getPartnerWho(), 'Mwah! Now I am blushing.', 2200);
      } else if (opts.fromRemote) {
        showSpeechBubble(getMyWho(), 'Mwah! Now I am blushing.', 2200);
      }
    }

    if (!opts.fromRemote) {
      emitNetCoopAction(action.id, getMyWho(), Math.round(mid.x), Math.round(mid.y));
    }

    // Escalating Daily Duet Variety bonus (+5 / +8 / +12 with 12s recharge)
    awardDuetReward(action.id, mid.x, mid.y, { showToast: true });
    touchPowerActivity();
    requestMotionFrame();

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

    touchPowerActivity();

    // Already within cozy hug reach: trigger right away
    if (isInProximity()) {
      triggerCoopAction(action.id);
      return;
    }

    const peerLive = isLiveHumanPeerConnected();
    const now = performance.now();
    walkQueue = [];
    localStallMs = 0;

    // Stand seated avatars up cleanly before setting walk targets (prevents seated gliding/bot freeze)
    if (myActor.seatId) {
      standUp(myWho, { silent: true });
    }
    if (!peerLive && partnerActor.seatId) {
      standUp(partnerWho, { silent: true });
    }

    if (peerLive) {
      // Walk toward live partner and wave so they see you coming
      const side = myActor.x <= partnerActor.x ? -44 : 44;
      const dest = setLocalWalkPath(roomId, partnerActor.x + side, partnerActor.y, st);
      lastHomingPathMs = now;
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
      const dest = setLocalWalkPath(roomId, partnerActor.x + side, partnerActor.y, st);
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
      setLocalWalkPath(roomId, mid.x + (myOnLeft ? -22 : 22), mid.y, st);
      setBotWalkPath(roomId, mid.x + (myOnLeft ? 22 : -22), mid.y, BOT_HUG_SPEED, st);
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
    requestMotionFrame();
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
    const pushed = moveWithCollision(activeRoom, mover.x, mover.y, pushX, pushY, st);
    mover.x = pushed.x;
    mover.y = pushed.y;

    // Gentle wall-squeeze tangent push if clamping pinned both avatars together
    const remDx = mover.x - other.x;
    const remDy = mover.y - other.y;
    const remSq = (remDx / sepRx) ** 2 + (remDy / sepRy) ** 2;
    if (remSq < 0.85) {
      const tangentY = mover.y <= 325 ? 12 : -12;
      const alt = moveWithCollision(
        activeRoom,
        mover.x,
        mover.y,
        mover.x + (moverKey === 'you' ? -8 : 8),
        mover.y + tangentY,
        st,
      );
      if ((alt.x - other.x) ** 2 + (alt.y - other.y) ** 2 > remDx * remDx + remDy * remDy + 4) {
        mover.x = alt.x;
        mover.y = alt.y;
      }
    }
  }

  function advanceWithSlide(roomId, st, curX, curY, targetX, targetY, step, dt, prevStallMs, isBot = false) {
    const dx = targetX - curX;
    const dy = targetY - curY;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    let next = moveWithCollision(roomId, curX, curY, curX + ux * step, curY + uy * step, st);
    let moved = Math.hypot(next.x - curX, next.y - curY);
    let stallMs = prevStallMs;
    const curSlide = isBot ? botSlideDir : localSlideDir;

    if (moved < step * 0.35) {
      // Sticky tangential nudges prevent frame-to-frame direction flipping on corners
      const t1 = moveWithCollision(roomId, curX, curY, curX - uy * step, curY + ux * step, st);
      const t2 = moveWithCollision(roomId, curX, curY, curX + uy * step, curY - ux * step, st);
      const m1 = Math.hypot(t1.x - curX, t1.y - curY);
      const m2 = Math.hypot(t2.x - curX, t2.y - curY);
      const d1 = Math.hypot(targetX - t1.x, targetY - t1.y);
      const d2 = Math.hypot(targetX - t2.x, targetY - t2.y);

      const ok1 = m1 >= step * 0.32;
      const ok2 = m2 >= step * 0.32;
      let chosen = null;
      let chosenDir = 0;

      if (curSlide === 1 && ok1) {
        chosen = t1;
        chosenDir = 1;
      } else if (curSlide === -1 && ok2) {
        chosen = t2;
        chosenDir = -1;
      } else if (ok1 && ok2) {
        chosenDir = d1 <= d2 ? 1 : -1;
        chosen = chosenDir === 1 ? t1 : t2;
      } else if (ok1) {
        chosen = t1;
        chosenDir = 1;
      } else if (ok2) {
        chosen = t2;
        chosenDir = -1;
      }

      if (isBot) botSlideDir = chosenDir;
      else localSlideDir = chosenDir;

      if (chosen) {
        next = chosen;
        moved = Math.hypot(next.x - curX, next.y - curY);
        const newDist = Math.hypot(targetX - next.x, targetY - next.y);
        if (newDist < dist - step * 0.15) {
          stallMs = Math.max(0, stallMs - dt * 400);
        } else {
          stallMs += dt * 650;
        }
      } else {
        stallMs += dt * 1000;
      }
    } else {
      if (isBot) botSlideDir = 0;
      else localSlideDir = 0;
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

    const leg1 = findWalkPath(roomId, myActor.x, myActor.y, wp1.x, wp1.y, st);
    const leg1End = leg1[leg1.length - 1] || wp1;
    const leg2 = wp2 && Math.hypot(wp2.x - leg1End.x, wp2.y - leg1End.y) >= 18
      ? findWalkPath(roomId, leg1End.x, leg1End.y, wp2.x, wp2.y, st)
      : [];
    const fullPath = [...leg1, ...leg2];
    walkTarget = fullPath.shift() || wp1;
    walkQueue = fullPath;

    const quip = pickRandom(SELF_STROLL_QUIPS, lastSelfQuipIdx.value);
    lastSelfQuipIdx.value = quip.index;
    showSpeechBubble(myWho, quip.item, 2800);
    spawnFloorRipple(wp1.x, wp1.y);
    spawnBurstAtRoomPoint(myActor.x, myActor.y - 68, 'sparkles');
    sound?.pop?.();
    syncSvgActors(false);
    touchPowerActivity();
    requestMotionFrame();
    return [walkTarget, ...walkQueue];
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
      duetAlign = null;
      pendingDuet = null;
      const dest = setLocalWalkPath(roomId, partnerActor.x + side, partnerActor.y, st);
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
    touchPowerActivity();
    requestMotionFrame();
  }

  function didConsumeStageClick() {
    return performance.now() - lastConsumedStageClickAt < 450;
  }

  /* ------------------------------------------------------------------------
     Partner Companion Bot (Auto-Pauses When Real Human Peer Connects)
     ------------------------------------------------------------------------ */

  function pauseBotImmediately() {
    bot.walkTarget = null;
    bot.walkQueue = [];
    bot.pendingCuriosity = null;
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

    const { text, wantsApproach, wantsSit } = chooseBotReply(userText, bot.lastReplyIdx, getBotContext());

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
        const side = partnerActor.x >= myActor.x ? HOLD_HANDS_SIDE : -HOLD_HANDS_SIDE;
        setBotWalkPath(getActiveRoomId(), myActor.x + side, myActor.y, BOT_HUG_SPEED, safeGetState());
        bot.pendingCuriosity = null;
      } else if (wantsSit && !actors[partnerWho]?.seatId) {
        const roomId = getActiveRoomId();
        const seats = Object.values(getRoomSeats(roomId, safeGetState()));
        if (seats.length > 0) {
          const myActor = actors[getMyWho()];
          seats.sort((a, b) =>
            Math.hypot(a.approach.x - myActor.x, a.approach.y - myActor.y) -
            Math.hypot(b.approach.x - myActor.x, b.approach.y - myActor.y),
          );
          applySeatPoseInPlace(partnerWho, seats[0].id, 1, roomId);
        }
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
      if (bot.walkTarget || bot.walkQueue.length > 0) pauseBotImmediately();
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
      bot.walkQueue = [];
      bot.pendingCuriosity = null;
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

      if (dist <= 2.8) {
        const st = safeGetState();
        const snapped = moveWithCollision(roomId, partner.x, partner.y, bot.walkTarget.x, bot.walkTarget.y, st);
        partner.x = snapped.x;
        partner.y = snapped.y;
        resolveAvatarSeparation(partnerWho);
        if (bot.walkQueue.length > 0) {
          bot.walkTarget = bot.walkQueue.shift();
          botStallMs = 0;
          botSlideDir = 0;
          partner.moving = true;
          return;
        }
        partner.moving = false;
        const curiosity = bot.pendingCuriosity;
        bot.walkTarget = null;
        bot.walkQueue = [];
        bot.pendingCuriosity = null;
        botStallMs = 0;
        bot.nextStrollAt = now + 5600 + Math.random() * 5200;

        if (curiosity) {
          partner.facing = curiosity.face || (myActor.x >= partner.x ? 1 : -1);
          partner.pose = 'tilt';
          partner.poseSeq = (partner.poseSeq || 0) + 1;
          partner.expression = 'curious';
          actorTimers[partnerWho].poseUntil = now + 1400;
          actorTimers[partnerWho].exprUntil = now + 2600;
          actorVisualDirty = true;
          spawnBurstAtRoomPoint(partner.x, partner.y - 64, 'sparkles');
          if (!partner.bubbleText && !myActor.bubbleText && Array.isArray(curiosity.lines) && curiosity.lines.length > 0) {
            const rawLine = curiosity.lines[Math.floor(Math.random() * curiosity.lines.length)];
            const line = String(rawLine).replace(/\{pet\}/g, getActivePetName());
            showSpeechBubble(partnerWho, line, 3400);
          }
        } else {
          partner.facing = myActor.x >= partner.x ? 1 : -1;
        }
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
          true,
        );
        botStallMs = result.stallMs;

        if (botStallMs >= 280) {
          botStallMs = 0;
          botSlideDir = 0;
          if (bot.walkQueue.length > 0) {
            bot.walkTarget = bot.walkQueue.shift();
          } else {
            bot.walkTarget = null;
            bot.walkQueue = [];
            bot.pendingCuriosity = null;
            partner.moving = false;
            bot.nextStrollAt = now + 2600 + Math.random() * 2400;
          }
        } else {
          const prevBx = partner.x;
          const prevBy = partner.y;
          partner.x = result.next.x;
          partner.y = result.next.y;
          resolveAvatarSeparation(partnerWho);
          const netMoved = Math.hypot(partner.x - prevBx, partner.y - prevBy);
          if (netMoved < step * 0.25) {
            botStallMs += dt * 900;
          }
          if (Math.abs(partner.x - prevBx) > 0.45) {
            partner.facing = partner.x >= prevBx ? 1 : -1;
          }
          partner.moving = true;
        }
      }
      return;
    }

    partner.moving = false;
    botStallMs = 0;

    // Occasional curious walk to inspect a room or travel prop
    if (now >= bot.nextCuriosityAt && !pendingDuet && !holdingHands && !isModalOrGameOpen()) {
      bot.nextCuriosityAt = now + 24000 + Math.random() * 14000;
      const spots = BOT_CURIOSITY_SPOTS[roomId] || BOT_CURIOSITY_SPOTS.bakery;
      if (Array.isArray(spots) && spots.length > 0) {
        const picked = spots[Math.floor(Math.random() * spots.length)];
        const st = safeGetState();
        const dest = clampToWalkMesh(roomId, picked.x, picked.y, st);
        if (Math.hypot(dest.x - partner.x, dest.y - partner.y) >= 18) {
          setBotWalkPath(roomId, dest.x, dest.y, BOT_STROLL_SPEED, st);
          bot.pendingCuriosity = picked;
          bot.nextStrollAt = now + 10000 + Math.random() * 4500;
          return;
        }
      }
    }

    // Pick a cozy stroll destination every 5.5s..10.5s
    if (now >= bot.nextStrollAt && !pendingDuet && !isModalOrGameOpen()) {
      const points = BOT_WAYPOINTS[roomId] || BOT_WAYPOINTS.bakery;
      const st = safeGetState();
      let chosen;
      // 35% chance to stroll casually near the player with horizontal separation (|dx| >= 48)
      if (Math.random() < 0.35 && getDistance() > 96) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const spread = (Math.random() - 0.5) * 0.7;
        const offsetAngle = (side < 0 ? Math.PI : 0) + spread;
        const distR = 54 + Math.random() * 14;
        let dx = Math.cos(offsetAngle) * distR;
        if (Math.abs(dx) < HOLD_HANDS_SIDE) dx = side * HOLD_HANDS_SIDE;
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
          picked.x + (Math.random() - 0.5) * 20,
          picked.y + (Math.random() - 0.5) * 14,
          st,
        );
      }
      setBotWalkPath(roomId, chosen.x, chosen.y, BOT_STROLL_SPEED, st);
      bot.pendingCuriosity = null;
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
     Overlay Layout Update (Bubbles, Hand-Clasp Ribbon, Join Partner & Voice)
     ------------------------------------------------------------------------ */

  function resolveRoomMeta(roomId) {
    if (isDestinationId(roomId)) {
      const dest = getDestinationConfig(roomId);
      return {
        label: dest?.shortLabel || dest?.name || 'Trip',
        icon: dest?.icon || 'sparkle',
        isTravel: true,
      };
    }
    const rawRoom = getRoomConfig(roomId);
    const matched = rawRoom && rawRoom.id === roomId ? rawRoom : null;
    const fallback = HOUSE_ROOM_FALLBACK_META[roomId] || HOUSE_ROOM_FALLBACK_META.bakery;
    return {
      label: matched?.shortLabel || matched?.name || fallback.label,
      icon: matched?.icon || fallback.icon,
      isTravel: false,
    };
  }

  function ensureJoinPartnerChip(layer) {
    if (joinChipEl && joinChipEl.isConnected) return joinChipEl;
    const existing = document.getElementById('coop-join-partner-chip');
    if (existing) {
      joinChipEl = existing;
      return joinChipEl;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'coop-join-partner-chip';
    btn.className = 'coop-join-partner-chip';
    btn.hidden = true;

    onJoinChipPointerDown = (e) => {
      e.stopPropagation();
    };
    onJoinChipClick = (e) => {
      e.stopPropagation();
      const targetRoomId = btn.dataset.partnerRoom || '';
      if (!targetRoomId) return;
      const partnerWho = getPartnerWho();
      const partnerName = getDisplayName(partnerWho);
      const meta = resolveRoomMeta(targetRoomId);
      playSoundCue('wave');
      if (typeof onJoinPartnerRoom === 'function') {
        onJoinPartnerRoom(targetRoomId, {
          roomLabel: meta.label,
          isTravel: meta.isTravel,
          partnerName,
        });
      } else {
        onToast?.(`${partnerName} is hanging out in ${meta.label}!`, { icon: meta.icon, tone: 'rose' });
      }
    };

    btn.addEventListener('pointerdown', onJoinChipPointerDown);
    btn.addEventListener('click', onJoinChipClick);
    layer.appendChild(btn);
    joinChipEl = btn;
    joinChipKey = '';
    joinChipTransformCache = '';
    return joinChipEl;
  }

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
        const hadTempActivity = Boolean(COUPLE_ACTIVITY_CONFIG[actor.pose] || (!actor.seatId && actor.activityPose));
        timers.poseUntil = 0;
        if (!(timers.exprUntil > now)) {
          actor.expression = actor.seatId ? 'happy' : 'idle';
        }
        if (actor.seatId) {
          const seats = getRoomSeats(actor.roomId || activeRoom, safeGetState());
          const seat = seats[actor.seatId];
          actor.pose = 'seated';
          actor.activityPose = seat?.activityPose || null;
          if (hadTempActivity) {
            swapActorSvgSeated(who, true, actor.activityPose);
          }
        } else {
          actor.pose = 'idle';
          actor.activityPose = null;
          if (hadTempActivity) {
            swapActorSvgSeated(who, false, null);
          }
        }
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
          if (overlayDom.bubbleTextCache[who] !== actor.bubbleText) {
            bubbleEl.textContent = actor.bubbleText;
            overlayDom.bubbleTextCache[who] = actor.bubbleText;
          }
          if (bubbleEl.hidden) {
            bubbleEl.hidden = false;
          }

          // Zero offsetWidth forced reflow: deterministic width estimate within max-width
          const visSpan = Math.max(140, (headPos.visMaxX - headPos.visMinX) || 260);
          const maxBubbleW = Math.min(198, visSpan - 32);
          const estW = Math.min(maxBubbleW, Math.max(66, 28 + actor.bubbleText.length * 6.2));
          const halfW = estW * 0.5;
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
          }
          const halfW = 24;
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

    // Hold Hands cute curved SVG hand-clasp ribbon & pulsing heart (100% GPU translate3d)
    if (!handLinkEl || !handLinkEl.isConnected) {
      const existingLink = document.getElementById('coop-hand-link');
      if (existingLink) {
        handLinkEl = existingLink;
        if (!handLinkEl.querySelector('.coop-hand-ribbon-svg')) {
          handLinkEl.innerHTML = buildHandClaspRibbonMarkup();
        }
      } else {
        const el = document.createElement('div');
        el.id = 'coop-hand-link';
        el.className = 'coop-hand-link';
        el.hidden = true;
        el.innerHTML = buildHandClaspRibbonMarkup();
        layer.appendChild(el);
        handLinkEl = el;
      }
      handLinkSpanCache = -1;
      handLinkTransformCache = '';
    }
    const showHandLink = holdingHands && isSameRoom() && !modalOpen && !actors.you.seatId && !actors.her.seatId;
    if (showHandLink) {
      const pYou = projectRoomPointCached(svg, layer, actors.you.x, actors.you.y - 26);
      const pHer = projectRoomPointCached(svg, layer, actors.her.x, actors.her.y - 26);
      if (pYou && pHer) {
        const leftPt = pYou.x <= pHer.x ? pYou : pHer;
        const rightPt = pYou.x <= pHer.x ? pHer : pYou;
        const dx = rightPt.x - leftPt.x;
        const dy = rightPt.y - leftPt.y;
        const mx = (leftPt.x + rightPt.x) * 0.5;
        const my = (leftPt.y + rightPt.y) * 0.5;
        const spanPx = Math.hypot(dx, dy);
        const halfSpan = Math.round(Math.max(10, Math.min(36, spanPx * 0.36)));
        const angleDeg = Math.max(-42, Math.min(42, (Math.atan2(dy, dx) * 180) / Math.PI));

        if (handLinkEl.hidden) {
          handLinkEl.hidden = false;
        }
        if (handLinkSpanCache !== halfSpan) {
          handLinkSpanCache = halfSpan;
          const sag = Math.round(6 + halfSpan * 0.22);
          const d = `M${-halfSpan} -2 Q0 ${sag} ${halfSpan} -2`;
          if (!handLinkRefs || handLinkRefs.el !== handLinkEl) {
            handLinkRefs = {
              el: handLinkEl,
              outPath: handLinkEl.querySelector('.coop-hand-ribbon-outline'),
              fillPath: handLinkEl.querySelector('.coop-hand-ribbon-fill'),
              dotL: handLinkEl.querySelector('.coop-hand-dot-l'),
              dotR: handLinkEl.querySelector('.coop-hand-dot-r'),
            };
          }
          if (handLinkRefs.outPath) handLinkRefs.outPath.setAttribute('d', d);
          if (handLinkRefs.fillPath) handLinkRefs.fillPath.setAttribute('d', d);
          if (handLinkRefs.dotL) handLinkRefs.dotL.setAttribute('cx', String(-halfSpan));
          if (handLinkRefs.dotR) handLinkRefs.dotR.setAttribute('cx', String(halfSpan));
        }

        const txKey = `${mx.toFixed(1)}|${my.toFixed(1)}|${angleDeg.toFixed(1)}`;
        if (handLinkTransformCache !== txKey) {
          handLinkTransformCache = txKey;
          handLinkEl.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg)`;
        }
      } else {
        handLinkEl.hidden = true;
      }
    } else if (handLinkEl && !handLinkEl.hidden) {
      handLinkEl.hidden = true;
      handLinkTransformCache = '';
    }

    // Floating comic "Join Partner" stage chip when live human partner is in another room/destination
    const partnerRoomId = actors[partnerWho]?.roomId || activeRoom;
    const showJoinChip = Boolean(peerLive && partnerRoomId && partnerRoomId !== activeRoom && !modalOpen);
    if (showJoinChip) {
      if (ensureProjectionCache(svg, layer)) {
        const chip = ensureJoinPartnerChip(layer);
        const partnerName = getDisplayName(partnerWho);
        const meta = resolveRoomMeta(partnerRoomId);
        const nextKey = `${partnerRoomId}|${partnerName}`;
        if (joinChipKey !== nextKey) {
          joinChipKey = nextKey;
          chip.dataset.partnerRoom = partnerRoomId;
          chip.setAttribute('aria-label', `Join ${partnerName} in ${meta.label}`);
          chip.innerHTML = `<span class="coop-join-partner-chip__icon">${safeRenderIcon(renderIcon, meta.icon, 16)}</span><span class="coop-join-partner-chip__text">${escapeHtml(partnerName)} is in ${escapeHtml(meta.label)}</span><span class="coop-join-partner-chip__cta">Join</span>`;
        }
        if (chip.hidden) {
          chip.hidden = false;
        }
        const cx = (projectionCache.visMinX + projectionCache.visMaxX) * 0.5;
        const singleCol = isSingleColumnView();
        const topOffset = isDestinationId(activeRoom)
          ? (singleCol ? 106 : 154)
          : (singleCol ? 68 : 114);
        const maxSafeY = Math.max(projectionCache.visMinY + 64, projectionCache.visMaxY - 148);
        const cy = Math.min(maxSafeY, projectionCache.visMinY + topOffset);
        const chipTxKey = `${cx.toFixed(1)}|${cy.toFixed(1)}`;
        if (joinChipTransformCache !== chipTxKey) {
          joinChipTransformCache = chipTxKey;
          chip.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, 0)`;
        }
      }
    } else if (joinChipEl && !joinChipEl.hidden) {
      joinChipEl.hidden = true;
      joinChipTransformCache = '';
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
      const hiddenByRoom = Boolean(peerLive && who === partnerWho && actors[who].roomId && actors[who].roomId !== activeRoom);
      const showVoice = Boolean(voiceSpeaking[who]) && !hiddenByRoom && !modalOpen;
      if (showVoice) {
        const anchor = getActorBubbleAnchor(who);
        const yLift = actors[who]?.bubbleText ? 34 : actors[who]?.typing ? 26 : 6;
        const pt = projectRoomPointCached(svg, layer, anchor.x + (who === 'you' ? -22 : 22), anchor.y - yLift);
        if (pt) {
          const clamped = clampToVisibleViewport(pt.x, pt.y, 24, pt);
          const vtx = `translate3d(${clamped.x.toFixed(1)}px, ${clamped.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
          if (badge.hidden) badge.hidden = false;
          if (voiceBadgeTransformCache[who] !== vtx) {
            voiceBadgeTransformCache[who] = vtx;
            badge.style.transform = vtx;
          }
        } else if (!badge.hidden) {
          badge.hidden = true;
          voiceBadgeTransformCache[who] = '';
        }
      } else if (!badge.hidden) {
        badge.hidden = true;
        voiceBadgeTransformCache[who] = '';
      }
    }
  }

  /* ------------------------------------------------------------------------
     Remote Partner Interpolation & Main 60fps Loop
     ------------------------------------------------------------------------ */

  function stepRemotePartnerInterpolation(dt, now, activeRoom, st) {
    if (!remoteTarget && remoteSnapBuffer.length === 0) return;
    const partnerWho = getPartnerWho();
    const partnerActor = actors[partnerWho];
    if (!partnerActor) {
      remoteTarget = null;
      remoteSnapBuffer.length = 0;
      return;
    }

    const latest = remoteSnapBuffer.length > 0 ? remoteSnapBuffer[remoteSnapBuffer.length - 1] : remoteTarget;
    if (!latest) return;
    partnerActor.roomId = latest.roomId || partnerActor.roomId || activeRoom;
    const ageMs = Math.max(0, now - (latest.receivedAt || now));

    // Clear stale target (> 1.2s without fresh packet) so idle throttle engages cleanly
    if (ageMs > REMOTE_TARGET_STALE_MS) {
      partnerActor.x = latest.x;
      partnerActor.y = latest.y;
      partnerActor.moving = false;
      remoteTarget = null;
      remoteSnapBuffer.length = 0;
      actorVisualDirty = true;
      return;
    }

    // 65ms 2-snapshot interpolation buffer removes sawtooth jitter from network arrival variance
    const renderTime = now - REMOTE_INTERP_DELAY_MS;
    let targetX = latest.x;
    let targetY = latest.y;
    let targetFacing = latest.facing;
    let movingState = Boolean(latest.moving);

    while (remoteSnapBuffer.length > 2 && remoteSnapBuffer[1].receivedAt <= renderTime) {
      remoteSnapBuffer.shift();
    }

    if (remoteSnapBuffer.length >= 2) {
      const s0 = remoteSnapBuffer[0];
      const s1 = remoteSnapBuffer[1];
      if (renderTime <= s1.receivedAt) {
        const span = Math.max(1, s1.receivedAt - s0.receivedAt);
        const t = Math.max(0, Math.min(1, (renderTime - s0.receivedAt) / span));
        targetX = s0.x + (s1.x - s0.x) * t;
        targetY = s0.y + (s1.y - s0.y) * t;
        targetFacing = t >= 0.5 ? s1.facing : s0.facing;
        movingState = Boolean(s1.moving || Math.hypot(s1.x - s0.x, s1.y - s0.y) > 0.6);
      } else if (s1.moving) {
        // Gentle velocity coast clamped strictly <= 45ms beyond the newest snapshot
        const coastSec = Math.min(REMOTE_MAX_COAST_MS, renderTime - s1.receivedAt) / 1000;
        targetX = s1.x + (s1.vx || 0) * coastSec;
        targetY = s1.y + (s1.vy || 0) * coastSec;
        movingState = true;
      }
    } else if (latest.moving && ageMs <= REMOTE_MAX_COAST_MS + REMOTE_INTERP_DELAY_MS) {
      const coastSec = Math.min(REMOTE_MAX_COAST_MS, ageMs) / 1000;
      targetX = latest.x + (latest.vx || 0) * coastSec;
      targetY = latest.y + (latest.vy || 0) * coastSec;
      movingState = true;
    }

    const clampedTarget = clampToWalkMesh(partnerActor.roomId, targetX, targetY, st);
    targetX = clampedTarget.x;
    targetY = clampedTarget.y;

    const dx = targetX - partnerActor.x;
    const dy = targetY - partnerActor.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 64) {
      // Teleport / reconnect jump
      const safeJump = clampToWalkMesh(partnerActor.roomId, targetX, targetY, st);
      partnerActor.x = safeJump.x;
      partnerActor.y = safeJump.y;
    } else {
      const alpha = 1 - Math.exp(-14 * dt);
      const stepDx = dx * alpha;
      const stepDy = dy * alpha;
      const desiredStep = Math.hypot(stepDx, stepDy);
      let moved = moveWithCollision(
        partnerActor.roomId,
        partnerActor.x,
        partnerActor.y,
        partnerActor.x + stepDx,
        partnerActor.y + stepDy,
        st,
      );
      const netMoved = Math.hypot(moved.x - partnerActor.x, moved.y - partnerActor.y);
      if (desiredStep > 0.6 && netMoved < desiredStep * 0.25 && dist > 10) {
        const detour = findWalkPath(partnerActor.roomId, partnerActor.x, partnerActor.y, targetX, targetY, st);
        const wp = detour[0];
        if (wp) {
          const wdx = wp.x - partnerActor.x;
          const wdy = wp.y - partnerActor.y;
          const wdist = Math.hypot(wdx, wdy) || 1;
          const stepLen = Math.min(wdist, Math.max(desiredStep, WALK_SPEED * dt));
          moved = moveWithCollision(
            partnerActor.roomId,
            partnerActor.x,
            partnerActor.y,
            partnerActor.x + (wdx / wdist) * stepLen,
            partnerActor.y + (wdy / wdist) * stepLen,
            st,
          );
        }
      }
      partnerActor.x = moved.x;
      partnerActor.y = moved.y;
    }

    if (targetFacing != null) {
      partnerActor.facing = normalizeFacing(targetFacing, partnerActor.facing);
    } else if (Math.abs(dx) > 1.2) {
      partnerActor.facing = dx >= 0 ? 1 : -1;
    }

    if (dist < 0.35 && !latest.moving && ageMs > 90) {
      partnerActor.x = latest.x;
      partnerActor.y = latest.y;
      partnerActor.moving = false;
      remoteTarget = null;
      remoteSnapBuffer.length = 0;
    } else {
      partnerActor.moving = (movingState && ageMs < 450) || dist > 1.3;
    }

    actorVisualDirty = true;
  }

  function computeIsActiveMotion(ts) {
    const handLinkNeedsMotion = Boolean(
      holdingHands &&
      isSameRoom() &&
      !actors.you.seatId &&
      !actors.her.seatId &&
      Math.abs(getDistance() - HOLD_HANDS_SIDE) > 5,
    );
    return Boolean(
      pressedKeys.size > 0 ||
      Math.abs(analogVel.x) > 0.01 ||
      Math.abs(analogVel.y) > 0.01 ||
      walkTarget ||
      walkQueue.length > 0 ||
      (duetAlign && ts < duetAlign.until) ||
      remoteTarget ||
      bot.walkTarget ||
      bot.walkQueue.length > 0 ||
      actors.you.moving ||
      actors.her.moving ||
      activeProjectiles.length > 0 ||
      actorVisualDirty ||
      pendingDuet ||
      handLinkNeedsMotion ||
      cameraSliding
    );
  }

  function stepFrame(now) {
    if (!running || destroyed || externallyPaused) {
      rafId = null;
      lastRafTickMs = 0;
      clearIdleWakeTimer();
      return;
    }
    const power = getPowerGovernor();
    const powerProfile = power?.getProfile?.();
    if ((typeof document !== 'undefined' && document.hidden) || powerProfile?.mode === 'paused') {
      rafId = null;
      lastRafTickMs = 0;
      clearIdleWakeTimer();
      return;
    }

    const st = safeGetState();
    const modalOpenNow = isModalOrGameOpen();
    if (isSceneBlocked(st, modalOpenNow)) {
      // Pause RAF completely while blocked; wakes via MutationObserver, powerGovernor, or user/DOM signals
      sceneBlockedPaused = true;
      clearPressedKeys();
      draggingWalk = false;
      activePointerId = null;
      pendingAvatarTap = null;
      updateOverlayPositions(now, true);
      rafId = null;
      lastRafTickMs = 0;
      clearIdleWakeTimer();
      return;
    }
    sceneBlockedPaused = false;

    if (cameraSliding) {
      if (now >= cameraSlideUntil) {
        cameraSliding = false;
        cameraSlideUntil = 0;
      } else {
        projectionCache.valid = false;
      }
    }

    const rawRafDeltaMs = lastRafTickMs > 0 ? (now - lastRafTickMs) : 0;
    lastRafTickMs = now;

    // Evaluate active motion BEFORE rescheduling RAF so idle scenes truly sleep at 0fps
    const isActiveMotion = computeIsActiveMotion(now);
    if (isActiveMotion) {
      if (rawRafDeltaMs > 0 && rawRafDeltaMs < 250) {
        power?.reportFrameDelta?.(rawRafDeltaMs);
      }
      if (power && !power.shouldRenderFrame(now, lastRenderMs)) {
        rafId = requestAnimationFrame(stepFrame);
        return;
      }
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
      bot.walkQueue = [];
      bot.pendingCuriosity = null;
      botStallMs = 0;
    }

    const partnerWho = getPartnerWho();
    const myActor = actors[myWho];
    const partnerActor = actors[partnerWho];
    const peerLive = isLiveHumanPeerConnected();
    myActor.roomId = activeRoom;

    // Clear keys immediately if user opens a modal/game or focuses an input
    if (pressedKeys.size > 0 && (modalOpenNow || isTextInputFocused())) {
      clearPressedKeys();
    }

    // 1. Short smooth alignment glide during duet start
    if (duetAlign && now < duetAlign.until) {
      const alignAlpha = 1 - Math.exp(-16 * dt);
      for (const who of ['you', 'her']) {
        const nextX = actors[who].x + (duetAlign[who].x - actors[who].x) * alignAlpha;
        const nextY = actors[who].y + (duetAlign[who].y - actors[who].y) * alignAlpha;
        const moved = moveWithCollision(activeRoom, actors[who].x, actors[who].y, nextX, nextY, st);
        actors[who].x = moved.x;
        actors[who].y = moved.y;
        actors[who].facing = duetAlign[who].facing;
        actors[who].moving = false;
      }
    } else {
      duetAlign = null;

      // 2. Local Player Movement (Keyboard WASD/Arrows & Analog Stick take priority over Tap-to-Walk)
      let kx = 0;
      let ky = 0;
      if (pressedKeys.has('left')) kx -= 1;
      if (pressedKeys.has('right')) kx += 1;
      if (pressedKeys.has('up')) ky -= 1;
      if (pressedKeys.has('down')) ky += 1;
      if (kx === 0 && ky === 0 && (Math.abs(analogVel.x) > 0.01 || Math.abs(analogVel.y) > 0.01)) {
        kx = analogVel.x;
        ky = analogVel.y;
      }

      const isAutoTrailingHand = Boolean(
        holdingHands &&
        peerLive &&
        isSameRoom() &&
        !actors.you.seatId &&
        !actors.her.seatId &&
        handLeader &&
        handLeader !== myWho,
      );

      if (kx !== 0 || ky !== 0) {
        if (myActor.seatId) {
          standUp(myWho, { silent: true });
        } else {
          clearTempActivityPoseIfAny(myWho);
        }
        walkTarget = null;
        walkQueue = [];
        localStallMs = 0;
        pendingDuet = null;
        const mag = Math.hypot(kx, ky);
        if (mag > 1) {
          kx /= mag;
          ky /= mag;
        }
        const next = moveWithCollision(
          activeRoom,
          myActor.x,
          myActor.y,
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
          const side = myActor.x <= partnerActor.x ? -HOLD_HANDS_SIDE : HOLD_HANDS_SIDE;
          const homingGoal = clampToWalkMesh(activeRoom, partnerActor.x + side, partnerActor.y, st);
          if (isSegmentClear(activeRoom, myActor.x, myActor.y, homingGoal.x, homingGoal.y, st)) {
            walkTarget = homingGoal;
            walkQueue = [];
          } else if (now - lastHomingPathMs >= 120) {
            lastHomingPathMs = now;
            setLocalWalkPath(activeRoom, homingGoal.x, homingGoal.y, st);
          }
        }

        const dx = walkTarget.x - myActor.x;
        const dy = walkTarget.y - myActor.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 3.2) {
          const snapped = moveWithCollision(activeRoom, myActor.x, myActor.y, walkTarget.x, walkTarget.y, st);
          myActor.x = snapped.x;
          myActor.y = snapped.y;
          resolveAvatarSeparation(myWho);
          if (walkQueue.length > 0) {
            walkTarget = walkQueue.shift();
            localStallMs = 0;
            localSlideDir = 0;
            myActor.moving = true;
          } else {
            myActor.moving = false;
            walkTarget = null;
            localStallMs = 0;
            localSlideDir = 0;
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
            false,
          );
          localStallMs = result.stallMs;

          if (localStallMs >= 300) {
            localStallMs = 0;
            localSlideDir = 0;
            if (walkQueue.length > 0) {
              walkTarget = walkQueue.shift();
            } else {
              walkTarget = null;
              myActor.moving = false;
              emitNetMove(myWho, true);
            }
          } else {
            const prevLx = myActor.x;
            const prevLy = myActor.y;
            myActor.x = result.next.x;
            myActor.y = result.next.y;
            resolveAvatarSeparation(myWho);
            const netMoved = Math.hypot(myActor.x - prevLx, myActor.y - prevLy);
            if (netMoved < step * 0.25) {
              localStallMs += dt * 900;
            }
            if (Math.abs(myActor.x - prevLx) > 0.6) {
              myActor.facing = myActor.x >= prevLx ? 1 : -1;
            } else if (Math.abs(dx) > 1.2) {
              myActor.facing = dx >= 0 ? 1 : -1;
            }
            myActor.moving = true;
            if (now - lastFootstepMs >= 320) {
              lastFootstepMs = now;
              playSoundCue('footTap');
            }
            emitNetMove(myWho);
          }
        }
      } else if (myActor.moving && !isAutoTrailingHand) {
        myActor.moving = false;
        localStallMs = 0;
        emitNetMove(myWho, true);
      }

      // 3. Remote Partner Exponential Interpolation (ALWAYS runs when live, including Hold Hands!)
      if (peerLive) {
        if (bot.walkTarget || bot.walkQueue.length > 0) pauseBotImmediately();
        stepRemotePartnerInterpolation(dt, now, activeRoom, st);
      }

      // 3b. Hold Hands Follow (side = +-48 > sepRx = 46; walking > 75px away unclasps cleanly) OR Solo Bot
      if (holdingHands && isSameRoom() && !actors.you.seatId && !actors.her.seatId) {
        const leaderWho = peerLive
          ? (handLeader === 'you' || handLeader === 'her' ? handLeader : myWho)
          : myWho;
        const followerWho = leaderWho === 'you' ? 'her' : 'you';
        const leaderActor = actors[leaderWho];
        const followerActor = actors[followerWho];
        const curDist = Math.hypot(leaderActor.x - followerActor.x, leaderActor.y - followerActor.y);
        const localSteering = Boolean(kx !== 0 || ky !== 0 || walkTarget || walkQueue.length > 0);
        const pastGrace = now - holdHandsStartedAt >= 1200;

        const resolveFollowStepGoal = (desiredPt) => {
          if (isSegmentClear(activeRoom, followerActor.x, followerActor.y, desiredPt.x, desiredPt.y, st)) {
            followPathCache.wp = null;
            return desiredPt;
          }
          const cacheStale =
            !followPathCache.wp ||
            now - followPathCache.at >= 100 ||
            Math.hypot(desiredPt.x - followPathCache.goalX, desiredPt.y - followPathCache.goalY) > 16 ||
            Math.hypot(followPathCache.wp.x - followerActor.x, followPathCache.wp.y - followerActor.y) < 4;
          if (cacheStale) {
            const path = findWalkPath(activeRoom, followerActor.x, followerActor.y, desiredPt.x, desiredPt.y, st);
            followPathCache = {
              at: now,
              goalX: desiredPt.x,
              goalY: desiredPt.y,
              wp: path[0] || desiredPt,
            };
          }
          return followPathCache.wp || desiredPt;
        };

        if (!peerLive) {
          // Solo mode: partner trails behind leader smoothly using A* + obstacle-sliding
          const side = leaderActor.facing >= 0 ? -HOLD_HANDS_SIDE : HOLD_HANDS_SIDE;
          const desired = clampToWalkMesh(activeRoom, leaderActor.x + side, leaderActor.y + 2, st);
          const fdist = Math.hypot(desired.x - followerActor.x, desired.y - followerActor.y);
          if (fdist > 3.0) {
            const stepGoal = resolveFollowStepGoal(desired);
            const sdx = stepGoal.x - followerActor.x;
            const sdist = Math.hypot(sdx, stepGoal.y - followerActor.y);
            const followStep = Math.min(Math.max(sdist, 1), Math.max(WALK_SPEED * 0.92, fdist * 5.2) * dt);
            const res = advanceWithSlide(activeRoom, st, followerActor.x, followerActor.y, stepGoal.x, stepGoal.y, followStep, dt, 0, true);
            followerActor.x = res.next.x;
            followerActor.y = res.next.y;
            resolveAvatarSeparation(followerWho);
            followerActor.moving = leaderActor.moving || fdist > 5;
            if (Math.abs(sdx) > 1.6) followerActor.facing = leaderActor.facing;
          } else {
            followerActor.moving = false;
            followerActor.facing = leaderActor.facing;
          }
          actorVisualDirty = true;
          if (pastGrace && curDist > HOLD_HANDS_BREAK_DIST + 20) {
            setHoldingHands(false, { reason: 'distance' });
          }
        } else if (followerWho === myWho) {
          // Live 2P Follower: remote leader already moved via stepRemotePartnerInterpolation!
          if (localSteering) {
            if (curDist > HOLD_HANDS_BREAK_DIST) {
              setHoldingHands(false, { reason: 'distance' });
            }
          } else {
            const side = leaderActor.facing >= 0 ? -HOLD_HANDS_SIDE : HOLD_HANDS_SIDE;
            const desired = clampToWalkMesh(activeRoom, leaderActor.x + side, leaderActor.y + 2, st);
            const fdist = Math.hypot(desired.x - followerActor.x, desired.y - followerActor.y);
            if (fdist > 3.0) {
              const stepGoal = resolveFollowStepGoal(desired);
              const sdx = stepGoal.x - followerActor.x;
              const sdist = Math.hypot(sdx, stepGoal.y - followerActor.y);
              const followStep = Math.min(Math.max(sdist, 1), Math.max(WALK_SPEED * 0.92, fdist * 5.2) * dt);
              const res = advanceWithSlide(activeRoom, st, followerActor.x, followerActor.y, stepGoal.x, stepGoal.y, followStep, dt, 0, false);
              followerActor.x = res.next.x;
              followerActor.y = res.next.y;
              resolveAvatarSeparation(followerWho);
              followerActor.moving = leaderActor.moving || fdist > 5;
              if (Math.abs(sdx) > 1.6) followerActor.facing = leaderActor.facing;
              emitNetMove(myWho);
            } else if (followerActor.moving) {
              followerActor.moving = false;
              followerActor.facing = leaderActor.facing;
              emitNetMove(myWho, true);
            } else {
              followerActor.facing = leaderActor.facing;
            }
            actorVisualDirty = true;
          }
        } else {
          // Live 2P Leader: remote follower already moved via stepRemotePartnerInterpolation!
          const partnerWalkingAway = Boolean(
            remoteTarget?.moving &&
            ((remoteTarget.vx || 0) * (followerActor.x - leaderActor.x) +
              (remoteTarget.vy || 0) * (followerActor.y - leaderActor.y)) > 8,
          );
          if (curDist > HOLD_HANDS_BREAK_DIST && (partnerWalkingAway || (pastGrace && !remoteTarget?.moving))) {
            setHoldingHands(false, { reason: 'distance' });
          }
        }
      } else if (!peerLive) {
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

    // 4c. Notify host when proximity or room presence changes
    const proxNow = isInProximity();
    if (proxNow !== lastInProximity) {
      lastInProximity = proxNow;
      onProximityChange?.(proxNow, getDistance());
    }
    emitRoomPresenceIfChanged();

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
    if (actorVisualDirty) {
      actorVisualDirty = false;
      syncSvgActors(false);
    }

    // Demand-driven RAF sleep: reschedule RAF only when motion/animation is active; otherwise sleep until next event
    if (computeIsActiveMotion(now)) {
      rafId = requestAnimationFrame(stepFrame);
    } else {
      rafId = null;
      lastRafTickMs = 0;
      scheduleIdleWake(now);
    }
  }

  /* ------------------------------------------------------------------------
     Room Transition & Direct Movement Helpers
     ------------------------------------------------------------------------ */

  function applyRoomTransition(nextRoomId) {
    hidePropChoicePill();
    const valid = isKnownStageRoomId(nextRoomId) ? nextRoomId : 'bakery';
    const st = safeGetState();
    currentRoomId = valid;
    walkTarget = null;
    walkQueue = [];
    localStallMs = 0;
    botStallMs = 0;
    localSlideDir = 0;
    botSlideDir = 0;
    pendingDuet = null;
    duetAlign = null;
    remoteTarget = null;
    remoteSnapBuffer.length = 0;
    bot.walkTarget = null;
    bot.walkQueue = [];
    bot.pendingCuriosity = null;
    partnerSeatedByCoop = false;
    followPathCache = { at: 0, goalX: 0, goalY: 0, wp: null };

    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    const spawn = ROOM_SPAWNS[valid] || ROOM_SPAWNS.bakery;
    const myPos = clampToWalkMesh(valid, spawn[myWho].x, spawn[myWho].y, st);
    const partnerPos = clampToWalkMesh(valid, spawn[partnerWho].x, spawn[partnerWho].y, st);

    const myHadCustomSvg = Boolean(actors[myWho].seatId || actors[myWho].activityPose);
    actors[myWho].x = myPos.x;
    actors[myWho].y = myPos.y;
    actors[myWho].facing = spawn[myWho].facing;
    actors[myWho].moving = false;
    actors[myWho].seatId = null;
    actors[myWho].seatSlot = null;
    actors[myWho].seatDepthY = null;
    actors[myWho].seatScale = null;
    actors[myWho].activityPose = null;
    actors[myWho].pose = 'idle';
    actors[myWho].roomId = valid;
    if (myHadCustomSvg) swapActorSvgSeated(myWho, false, null);

    if (!isLiveHumanPeerConnected()) {
      const partnerHadCustomSvg = Boolean(actors[partnerWho].seatId || actors[partnerWho].activityPose);
      actors[partnerWho].x = partnerPos.x;
      actors[partnerWho].y = partnerPos.y;
      actors[partnerWho].facing = spawn[partnerWho].facing;
      actors[partnerWho].moving = false;
      actors[partnerWho].seatId = null;
      actors[partnerWho].seatSlot = null;
      actors[partnerWho].seatDepthY = null;
      actors[partnerWho].seatScale = null;
      actors[partnerWho].activityPose = null;
      actors[partnerWho].pose = 'idle';
      actors[partnerWho].roomId = valid;
      if (partnerHadCustomSvg) swapActorSvgSeated(partnerWho, false, null);
      resolveAvatarSeparation(partnerWho);
    } else if (holdingHands && actors[partnerWho]?.roomId && actors[partnerWho].roomId !== valid) {
      holdingHands = false;
      handLeader = null;
      onHoldHandsChange?.(false);
    }

    syncStateActorsMirror();
    syncSvgActors(true);
    updateOverlayPositions(performance.now());
    emitRoomPresenceIfChanged(valid);
    emitNetMove(getMyWho(), true);
    ensureRafRunning();
  }

  function walkTo(x, y, whoArg) {
    const who = whoArg === 'you' || whoArg === 'her' ? whoArg : getMyWho();
    const roomId = getActiveRoomId();
    const st = safeGetState();
    const dest = clampToWalkMesh(roomId, x, y, st);

    if (actors[who]?.seatId) {
      standUp(who, { silent: true });
    } else {
      clearTempActivityPoseIfAny(who);
    }

    if (who === getMyWho()) {
      duetAlign = null;
      pendingDuet = null;
      if (DUET_POSE_IDS.has(actors[who].pose)) {
        actors[who].pose = 'idle';
        actors[who].expression = 'idle';
        actorTimers[who].poseUntil = 0;
        onPoseUpdate?.(who, { ...actors[who] });
      }
      setLocalWalkPath(roomId, dest.x, dest.y, st);
      spawnFloorRipple(dest.x, dest.y);
      syncSvgActors(false);
    } else if (!isLiveHumanPeerConnected()) {
      setBotWalkPath(roomId, dest.x, dest.y, BOT_HUG_SPEED, st);
    }
    touchPowerActivity();
    requestMotionFrame();
    return dest;
  }

  /* ------------------------------------------------------------------------
     DOM Event Handlers (Tap-to-Walk, Drag, WASD/Arrows, Enter, 1..8)
     ------------------------------------------------------------------------ */

  function handleStagePointerDown(e) {
    if (destroyed || isModalOrGameOpen()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    lastRenderMs = 0;
    touchPowerActivity();
    requestMotionFrame();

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
    const st = safeGetState();
    const dest = clampToWalkMesh(roomId, rawPt.x, rawPt.y, st);

    if (actors[myWho]?.seatId) {
      standUp(myWho, { silent: true });
    } else {
      clearTempActivityPoseIfAny(myWho);
    }
    duetAlign = null;
    pendingDuet = null;
    setLocalWalkPath(roomId, dest.x, dest.y, st);
    draggingWalk = true;
    activePointerId = e.pointerId;
    dragStartClientX = e.clientX;
    dragStartClientY = e.clientY;
    dragSteerEngaged = false;
    const nowMs = performance.now();
    lastDragPathMs = nowMs;
    lastDragRippleMs = nowMs;
    lastDragRipplePos = { x: dest.x, y: dest.y };
    lastConsumedStageClickAt = nowMs;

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
      dragSteerEngaged = false;
      return;
    }

    if (!dragSteerEngaged) {
      const moveFromDown = Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY);
      if (moveFromDown <= 12) {
        return;
      }
      dragSteerEngaged = true;
    }

    const svg = resolveRoomSvg();
    if (!svg) return;
    const rawPt = clientToRoomCoords(svg, e.clientX, e.clientY);
    if (!rawPt) return;

    const roomId = getActiveRoomId();
    const st = safeGetState();
    const myActor = actors[getMyWho()];
    const dest = clampToWalkMesh(roomId, rawPt.x, rawPt.y, st);
    const now = performance.now();

    if (myActor && !isSegmentClear(roomId, myActor.x, myActor.y, dest.x, dest.y, st)) {
      if (now - lastDragPathMs >= 120) {
        lastDragPathMs = now;
        setLocalWalkPath(roomId, dest.x, dest.y, st);
      }
    } else {
      walkQueue = [];
      localStallMs = 0;
      walkTarget = dest;
    }

    const moved = lastDragRipplePos
      ? Math.hypot(dest.x - lastDragRipplePos.x, dest.y - lastDragRipplePos.y)
      : 999;
    requestMotionFrame();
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
      dragSteerEngaged = false;
    }
  }

  function handleWindowClickWake() {
    if (sceneBlockedPaused) {
      scheduleWakeCheck();
    }
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isKeyboardBlocked()) {
      if (sceneBlockedPaused && e.key === 'Escape') {
        scheduleWakeCheck();
      }
      return;
    }
    touchPowerActivity();
    requestMotionFrame();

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
    if (sceneBlockedPaused) {
      scheduleWakeCheck();
    }
  }

  function handleWindowBlur() {
    clearPressedKeys();
    draggingWalk = false;
    activePointerId = null;
    dragSteerEngaged = false;
    pendingAvatarTap = null;
  }

  function handleVisibilityChange() {
    if (typeof document !== 'undefined' && document.hidden) {
      clearPressedKeys();
      draggingWalk = false;
      activePointerId = null;
      dragSteerEngaged = false;
      pendingAvatarTap = null;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastRafTickMs = 0;
      clearIdleWakeTimer();
    } else {
      requestMotionFrame();
    }
  }

  function bindSceneWakeObservers() {
    const power = getPowerGovernor();
    if (power?.subscribe && !powerUnsub) {
      powerUnsub = power.subscribe((profile) => {
        if (profile?.mode === 'paused') {
          if (rafId !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          lastRafTickMs = 0;
          clearIdleWakeTimer();
        } else {
          requestMotionFrame();
        }
      });
    }
    if (typeof MutationObserver === 'function' && typeof document !== 'undefined' && !modalObserver) {
      modalObserver = new MutationObserver(() => {
        if (sceneBlockedPaused) {
          ensureRafRunning();
        }
      });
      const watchedIds = [
        'game-screen',
        'welcome-overlay',
        'guidebook-overlay',
        'qol-modal-overlay',
        'celebration-overlay',
        'room-unlock-popover',
        'play-overlay',
        'drawer-sheet',
        'jar-popover',
        'settings-popover',
      ];
      for (const id of watchedIds) {
        const el = document.getElementById(id);
        if (el) {
          modalObserver.observe(el, {
            attributes: true,
            attributeFilter: ['hidden', 'class', 'data-scene-paused'],
          });
        }
      }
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

    const resetRemoteSeqTracking = () => {
      lastRemoteMoveSeqBySender.clear();
      lastPartnerSenderId = null;
    };

    const resolveValidRoomId = (rawRoom, fallbackRoom) =>
      isKnownStageRoomId(rawRoom) ? rawRoom : fallbackRoom;

    const hydratePartnerFromPeerInfo = (peerInfo) => {
      if (!peerInfo || typeof peerInfo !== 'object') return;
      const partnerWho = getPartnerWho();
      const nextRoom = resolveValidRoomId(peerInfo.roomId, actors[partnerWho].roomId || getActiveRoomId());
      actors[partnerWho].roomId = nextRoom;
      if (peerInfo.seatId) {
        const slot = Number.isInteger(peerInfo.seatSlot) ? peerInfo.seatSlot : 1;
        const remoteActivityPose = peerInfo.activityPose || null;
        applySeatPoseInPlace(partnerWho, peerInfo.seatId, slot, nextRoom, remoteActivityPose);
      } else if (Number.isFinite(Number(peerInfo.x)) && Number.isFinite(Number(peerInfo.y)) && !remoteTarget) {
        const clamped = clampToWalkMesh(nextRoom, peerInfo.x, peerInfo.y, safeGetState());
        actors[partnerWho].x = clamped.x;
        actors[partnerWho].y = clamped.y;
      }
    };

    addSub('move', (msg) => {
      if (!msg || typeof msg !== 'object') return;
      markPeerOnline(true);
      const partnerWho = getPartnerWho();

      // Seq guard keyed by senderId runs BEFORE seatId handling so stale packets never overwrite fresh seats
      const senderKey = String(msg.senderId || msg.clientId || msg.pose?.senderId || msg.role || partnerWho);
      if (lastPartnerSenderId && lastPartnerSenderId !== senderKey) {
        lastRemoteMoveSeqBySender.clear();
      }
      lastPartnerSenderId = senderKey;

      const rawSeq = msg.seq ?? msg.pose?.seq;
      const incomingSeq = Number.isFinite(Number(rawSeq)) ? Math.floor(Number(rawSeq)) : null;
      if (incomingSeq !== null) {
        const prevSeq = lastRemoteMoveSeqBySender.get(senderKey);
        if (prevSeq !== undefined && incomingSeq < prevSeq) {
          return;
        }
        lastRemoteMoveSeqBySender.set(senderKey, incomingSeq);
        if (lastRemoteMoveSeqBySender.size > 16) {
          const oldestKey = lastRemoteMoveSeqBySender.keys().next().value;
          if (oldestKey !== undefined) lastRemoteMoveSeqBySender.delete(oldestKey);
        }
      }

      const rawX = msg.x ?? msg.pose?.x;
      const rawY = msg.y ?? msg.pose?.y;
      if (!Number.isFinite(Number(rawX)) || !Number.isFinite(Number(rawY))) return;
      const rawRoom = msg.roomId ?? msg.pose?.roomId;
      const targetRoom = resolveValidRoomId(rawRoom, actors[partnerWho]?.roomId || getActiveRoomId());
      const clamped = clampToWalkMesh(targetRoom, rawX, rawY, safeGetState());
      const prevRoom = remoteTarget?.roomId || actors[partnerWho]?.roomId;
      const rawFacing = msg.facing ?? msg.pose?.facing;
      const hasSeatField = msg.seatId !== undefined || msg.pose?.seatId !== undefined;
      const remoteSeatId = hasSeatField ? (msg.seatId ?? msg.pose?.seatId ?? null) : null;
      const remoteSeatSlot = Number.isInteger(msg.seatSlot ?? msg.pose?.seatSlot)
        ? (msg.seatSlot ?? msg.pose?.seatSlot)
        : null;
      const remoteActivityPose = msg.activityPose ?? msg.pose?.activityPose ?? null;
      const isMovingFlag = Boolean(msg.moving ?? msg.pose?.moving);

      const prevActorRoom = actors[partnerWho]?.roomId || targetRoom;
      if (hasSeatField) {
        if (remoteSeatId) {
          if (
            remoteSeatId !== actors[partnerWho].seatId ||
            remoteSeatSlot !== actors[partnerWho].seatSlot ||
            targetRoom !== actors[partnerWho].roomId ||
            (remoteActivityPose && remoteActivityPose !== actors[partnerWho].activityPose)
          ) {
            applySeatPoseInPlace(partnerWho, remoteSeatId, remoteSeatSlot ?? 1, targetRoom, remoteActivityPose);
          } else {
            actors[partnerWho].roomId = targetRoom;
          }
          remoteTarget = null;
          remoteSnapBuffer.length = 0;
          actorVisualDirty = true;
          updateOverlayPositions(performance.now());
          emitRoomPresenceIfChanged();
          touchPowerActivity();
          requestMotionFrame();
          return;
        } else if (actors[partnerWho].seatId) {
          clearSeatPoseInPlace(partnerWho, prevActorRoom);
          actors[partnerWho].roomId = targetRoom;
        }
      } else if (actors[partnerWho].seatId) {
        if (isMovingFlag) {
          clearSeatPoseInPlace(partnerWho, prevActorRoom);
          actors[partnerWho].roomId = targetRoom;
        } else {
          actors[partnerWho].roomId = targetRoom;
          remoteTarget = null;
          remoteSnapBuffer.length = 0;
          return;
        }
      }

      const wasMissing = !remoteTarget;
      const nowMs = performance.now();
      const rawVx = Number(msg.vx ?? msg.pose?.vx);
      const rawVy = Number(msg.vy ?? msg.pose?.vy);
      const rawTx = msg.tx ?? msg.pose?.tx;
      const rawTy = msg.ty ?? msg.pose?.ty;
      const snap = {
        x: clamped.x,
        y: clamped.y,
        vx: Number.isFinite(rawVx) ? rawVx : 0,
        vy: Number.isFinite(rawVy) ? rawVy : 0,
        tx: Number.isFinite(Number(rawTx)) ? Number(rawTx) : null,
        ty: Number.isFinite(Number(rawTy)) ? Number(rawTy) : null,
        seq: incomingSeq,
        facing: rawFacing != null ? normalizeFacing(rawFacing, actors[partnerWho].facing) : null,
        moving: isMovingFlag,
        roomId: targetRoom,
        receivedAt: nowMs,
      };
      remoteTarget = snap;
      if (prevRoom && prevRoom !== targetRoom) {
        remoteSnapBuffer.length = 0;
      }
      remoteSnapBuffer.push(snap);
      if (remoteSnapBuffer.length > 6) {
        remoteSnapBuffer.shift();
      }

      // Snap only when idle on first sync or on cross-room change to prevent sliding
      if ((wasMissing && !remoteTarget.moving) || (prevRoom && prevRoom !== targetRoom)) {
        actors[partnerWho].x = clamped.x;
        actors[partnerWho].y = clamped.y;
        actors[partnerWho].roomId = targetRoom;
        if (remoteTarget.facing != null) {
          actors[partnerWho].facing = remoteTarget.facing;
        }
        actorVisualDirty = true;
      } else {
        actors[partnerWho].roomId = targetRoom;
      }
      emitRoomPresenceIfChanged();

      // Only reset frame cadence when RAF was idle so active frames never double-render
      touchPowerActivity();
      if (rafId === null) {
        lastRenderMs = 0;
        requestMotionFrame();
      }
    });

    addSub('emote', (msg) => {
      markPeerOnline(true);
      const emoteId = typeof msg === 'string' ? msg : (msg?.emoteId || msg?.id || msg?.emote);
      if (!emoteId) return;
      const rawWho = msg?.who || msg?.role;
      const who = rawWho === 'you' || rawWho === 'her' ? rawWho : getPartnerWho();
      triggerEmote(emoteId, who, { fromRemote: true });
      touchPowerActivity();
      requestMotionFrame();
    });

    const handleRemoteCoop = (msg) => {
      const actionId = typeof msg === 'string'
        ? msg
        : (msg?.actionId || msg?.action || msg?.id || msg?.payload?.actionId || msg?.payload?.action);
      if (!actionId) return;
      const now = performance.now();
      const prevStamp = lastRemoteCoopByAction.get(actionId) || 0;
      if (now - prevStamp < 120) return;
      lastRemoteCoopByAction.set(actionId, now);
      if (lastRemoteCoopByAction.size > 24) {
        for (const [k, ts] of lastRemoteCoopByAction.entries()) {
          if (now - ts > 5000) lastRemoteCoopByAction.delete(k);
        }
      }

      markPeerOnline(true);
      touchPowerActivity();
      if (actionId === 'hold_hands') {
        const active = Boolean(msg?.active ?? msg?.payload?.active);
        const leader = msg?.leader || msg?.payload?.leader || getPartnerWho();
        setHoldingHands(active, { leader, fromRemote: true });
        ensureRafRunning();
        return;
      }
      if (actionId === 'sofa_arm' || actionId === 'sofa_lean' || actionId === 'sofa_kiss' || actionId === 'sofa_normal') {
        const whoRole = msg?.who === 'you' || msg?.who === 'her' ? msg.who : getPartnerWho();
        triggerSofaCuddlePose(actionId.replace('sofa_', ''), { fromRemote: true, who: whoRole });
        ensureRafRunning();
        return;
      }
      triggerCoopAction(actionId, {
        fromRemote: true,
        who: msg?.who === 'you' || msg?.who === 'her' ? msg.who : undefined,
        x: msg?.x ?? msg?.payload?.x,
        y: msg?.y ?? msg?.payload?.y,
        seatId: msg?.seatId ?? msg?.payload?.seatId ?? null,
      });
      ensureRafRunning();
    };
    addSub('coop', handleRemoteCoop);
    addSub('coop_action', handleRemoteCoop);
    addSub('coopAction', handleRemoteCoop);

    addSub('room_interact', (msg) => {
      markPeerOnline(true);
      const propId = msg?.propId || msg?.payload?.propId;
      if (typeof propId === 'string' && propId.startsWith('fx:')) {
        return;
      }
      if (propId) {
        triggerRoomProp(propId, { fromRemote: true });
        touchPowerActivity();
        requestMotionFrame();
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
      touchPowerActivity();
      requestMotionFrame();
    });

    addSub('nudge', (msg) => {
      markPeerOnline(true);
      const fromName = typeof msg === 'string'
        ? msg
        : (msg?.name || msg?.fromName || msg?.payload?.name || getDisplayName(getPartnerWho()));
      triggerNudgeWave(fromName);
      touchPowerActivity();
      requestMotionFrame();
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
      touchPowerActivity();
      requestMotionFrame();
    });

    addSub('typing', (msg) => {
      markPeerOnline(true);
      const isTyping = typeof msg === 'boolean'
        ? msg
        : Boolean(msg?.typing ?? msg?.isTyping ?? msg?.active);
      setTyping(getPartnerWho(), isTyping);
      touchPowerActivity();
      requestMotionFrame();
    });

    const handlePresence = (msg) => {
      if (!msg || typeof msg !== 'object') return;
      const wasOnline = livePeerFlag;
      const wsNow = typeof msg.wsConnected === 'boolean' ? msg.wsConnected : lastWsConnected;
      const wsReconnected = wsNow && !lastWsConnected;
      lastWsConnected = wsNow;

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

      const partnerWho = getPartnerWho();
      if (livePeerFlag !== wasOnline) {
        resetRemoteSeqTracking();
      }
      if (livePeerFlag) {
        const peerObj = msg.peers && typeof msg.peers === 'object' ? msg.peers[partnerWho] : null;
        if (peerObj) {
          hydratePartnerFromPeerInfo(peerObj);
        } else if (msg.roomId) {
          actors[partnerWho].roomId = resolveValidRoomId(msg.roomId, actors[partnerWho].roomId || getActiveRoomId());
        }
        syncSvgActors(true);
        updateOverlayPositions(performance.now());
        if (!wasOnline || wsReconnected) {
          emitNetMove(getMyWho(), true);
        }
      } else {
        if (wasOnline) {
          remoteTarget = null;
          if (holdingHands) {
            holdingHands = false;
            handLeader = null;
            onHoldHandsChange?.(false);
          }
          syncSvgActors(true);
          updateOverlayPositions(performance.now());
        }
        if (wsReconnected) {
          emitNetMove(getMyWho(), true);
        }
      }
      emitRoomPresenceIfChanged();
      ensureRafRunning();
    };
    addSub('presence', handlePresence);
    addSub('status', handlePresence);

    addSub('snapshot', (msg) => {
      resetRemoteSeqTracking();
      const partnerWho = getPartnerWho();
      const peerObj = msg?.peers && typeof msg.peers === 'object' ? msg.peers[partnerWho] : null;
      if (peerObj) {
        if (peerObj.online) markPeerOnline(true);
        hydratePartnerFromPeerInfo(peerObj);
      }
      syncSvgActors(true);
      updateOverlayPositions(performance.now());
      emitRoomPresenceIfChanged();
      emitNetMove(getMyWho(), true);
      ensureRafRunning();
    });

    const handlePeerJoined = () => {
      resetRemoteSeqTracking();
      markPeerOnline(true);
      emitRoomPresenceIfChanged();
      emitNetMove(getMyWho(), true);
      ensureRafRunning();
    };
    const handlePeerLeft = () => {
      resetRemoteSeqTracking();
      markPeerOnline(false);
      remoteTarget = null;
      if (holdingHands) {
        holdingHands = false;
        handLeader = null;
        onHoldHandsChange?.(false);
      }
      syncSvgActors(true);
      updateOverlayPositions(performance.now());
      emitRoomPresenceIfChanged();
    };
    addSub('peer_join', handlePeerJoined);
    addSub('peer-join', handlePeerJoined);
    addSub('peer_joined', handlePeerJoined);
    addSub('peer_leave', handlePeerLeft);
    addSub('peer-leave', handlePeerLeft);
    addSub('peer_left', handlePeerLeft);
    addSub('bye', handlePeerLeft);
    addSub('disconnected', handlePeerLeft);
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
      bindSceneWakeObservers();
      window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
      window.addEventListener('pointerup', handleWindowPointerUp, { passive: true });
      window.addEventListener('pointercancel', handleWindowPointerUp, { passive: true });
      window.addEventListener('click', handleWindowClickWake, { passive: true });
      window.addEventListener('resize', handleWindowResize, { passive: true });
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      window.addEventListener('blur', handleWindowBlur);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      cameraElBound = document.getElementById('diorama-camera');
      if (cameraElBound) {
        cameraElBound.addEventListener('transitionstart', handleCameraTransitionStart);
        cameraElBound.addEventListener('transitionend', handleCameraTransitionEnd);
      }
    }

    subscribeNet();
    syncStateActorsMirror();
    syncSvgActors(true);
    updateViewportWideWalkBounds(resolveRoomSvg());
    lastInProximity = isInProximity();
    const initPresence = computeRoomPresence();
    lastRoomPresenceKey = `${initPresence.sameRoom ? '1' : '0'}|${initPresence.myRoomId}|${initPresence.partnerRoomId}`;

    ensureRafRunning();
  }

  function syncRoomDom() {
    bindStageListeners();
    ensureOverlayLayer();
    bindSceneWakeObservers();
    cachedSvg = null;
    invalidateProjection();
    updateViewportWideWalkBounds(resolveRoomSvg());
    actorDom.you.el = null;
    actorDom.her.el = null;
    const activeRoom = getActiveRoomId();
    if (activeRoom !== currentRoomId) {
      applyRoomTransition(activeRoom);
      return;
    }
    for (const who of ['you', 'her']) {
      if (actors[who]?.seatId || actors[who]?.activityPose) {
        swapActorSvgSeated(who, Boolean(actors[who]?.seatId), actors[who].activityPose || null);
      }
    }
    syncStateActorsMirror();
    syncSvgActors(true);
    updateOverlayPositions(performance.now());
    emitRoomPresenceIfChanged();
    ensureRafRunning();
  }

  function reset() {
    hidePropChoicePill();
    pauseBotImmediately();
    clearPressedKeys();
    walkTarget = null;
    walkQueue = [];
    pendingDuet = null;
    duetAlign = null;
    remoteTarget = null;
    lastRemoteMoveSeqBySender.clear();
    lastRemoteCoopByAction.clear();
    lastPartnerSenderId = null;
    draggingWalk = false;
    activePointerId = null;
    dragSteerEngaged = false;
    pendingAvatarTap = null;
    localStallMs = 0;
    botStallMs = 0;
    partnerSeatedByCoop = false;
    cameraSliding = false;
    cameraSlideUntil = 0;
    followPathCache = { at: 0, goalX: 0, goalY: 0, wp: null };

    if (holdingHands) {
      holdingHands = false;
      handLeader = null;
      onHoldHandsChange?.(false);
    }

    for (const p of activeProjectiles) {
      p.el?.remove?.();
    }
    activeProjectiles.length = 0;

    const roomId = getActiveRoomId();
    const st = safeGetState();
    const spawn = ROOM_SPAWNS[roomId] || ROOM_SPAWNS.bakery;
    for (const who of ['you', 'her']) {
      const wasSeated = Boolean(actors[who].seatId);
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
      actors[who].seatId = null;
      actors[who].seatSlot = null;
      actors[who].seatDepthY = null;
      actors[who].seatScale = null;
      actors[who].activityPose = null;
      actorTimers[who].bubbleUntil = 0;
      actorTimers[who].emoteUntil = 0;
      actorTimers[who].poseUntil = 0;
      actorTimers[who].exprUntil = 0;
      actorTimers[who].typingUntil = 0;
      if (wasSeated) swapActorSvgSeated(who, false);
    }

    syncStateActorsMirror();
    syncSvgActors(true);
    updateOverlayPositions(performance.now());
    lastInProximity = isInProximity();
    emitRoomPresenceIfChanged();
    ensureRafRunning();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;
    sceneBlockedPaused = false;
    wideWalkBoundsActive = false;
    lastRoomPresenceKey = null;
    hidePropChoicePill();

    if (rafId != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastRafTickMs = 0;
    clearIdleWakeTimer();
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
    if (sofaKissSettleTimer) {
      clearManagedTimeout(sofaKissSettleTimer);
      sofaKissSettleTimer = null;
    }
    if (botJoinTimer) {
      clearManagedTimeout(botJoinTimer);
      botJoinTimer = null;
    }
    if (botStandTimer) {
      clearManagedTimeout(botStandTimer);
      botStandTimer = null;
    }

    while (activeBurstParticles.length > 0) {
      const node = activeBurstParticles.pop();
      node?.remove?.();
    }

    remoteTarget = null;
    remoteSnapBuffer.length = 0;
    lastRemoteMoveSeqBySender.clear();
    lastRemoteCoopByAction.clear();
    lastPartnerSenderId = null;
    holdingHands = false;
    handLeader = null;

    pauseBotImmediately();
    clearPressedKeys();
    walkQueue = [];
    pendingAvatarTap = null;

    for (const id of managedTimeouts) {
      clearTimeout(id);
    }
    managedTimeouts.clear();

    if (modalObserver) {
      try {
        modalObserver.disconnect();
      } catch {
        // Ignore observer teardown errors
      }
      modalObserver = null;
    }
    if (typeof powerUnsub === 'function') {
      try {
        powerUnsub();
      } catch {
        // Ignore power teardown errors
      }
      powerUnsub = null;
    }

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

    // Clean up all persistent overlay nodes (handLinkEl, voiceBadgeEls, joinChipEl, bubbles, typing)
    if (handLinkEl) {
      handLinkEl.remove();
      handLinkEl = null;
    }
    if (joinChipEl) {
      if (onJoinChipPointerDown) {
        joinChipEl.removeEventListener('pointerdown', onJoinChipPointerDown);
        onJoinChipPointerDown = null;
      }
      if (onJoinChipClick) {
        joinChipEl.removeEventListener('click', onJoinChipClick);
        onJoinChipClick = null;
      }
      joinChipEl.remove();
      joinChipEl = null;
    }
    for (const who of ['you', 'her']) {
      if (voiceBadgeEls[who]) {
        voiceBadgeEls[who].remove();
        voiceBadgeEls[who] = null;
      }
      if (overlayDom.bubbles[who]) {
        overlayDom.bubbles[who].remove();
        overlayDom.bubbles[who] = null;
      }
      if (overlayDom.typing[who]) {
        overlayDom.typing[who].remove();
        overlayDom.typing[who] = null;
      }
    }

    if (cameraElBound) {
      cameraElBound.removeEventListener('transitionstart', handleCameraTransitionStart);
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
      window.removeEventListener('click', handleWindowClickWake);
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
  }

  function swapActorSvgSeated(who, seatedFlag, activityPose = null) {
    const cache = resolveActorSvgNode(who);
    const el = cache.el;
    if (!el) return;
    const st = safeGetState();
    const look = st?.avatars?.[who];
    const actor = actors[who];
    if (!look || !actor || typeof renderChibiAvatar !== 'function') return;
    const slotWrap = el.querySelector('.coop-actor-flip-box > g');
    if (slotWrap) {
      const roomId = actor.roomId || currentRoomId || getActiveRoomId();
      const lighting = computeRoomAvatarLighting(roomId, st);
      const dir = normalizeFacing(actor.facing, who === 'you' ? 1 : -1);
      const carriedDrink = resolveActiveCarriedDrink(st, who);
      const blanketColor = st?.house?.living?.blanketColor || '';
      slotWrap.innerHTML = renderChibiAvatar(look, {
        who,
        expression: actor.expression === 'idle' ? 'normal' : actor.expression,
        seated: Boolean(seatedFlag),
        activityPose: activityPose || null,
        blanketColor,
        carriedDrink,
        lightDirX: lighting.lightDirX * dir,
        rimColor: lighting.rimColor,
        rimOpacity: lighting.rimOpacity,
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

  function resolveOccupiedSeatSlot(actor, seat, who = null) {
    if (seat?.roleSlot && who && (seat.roleSlot[who] === 0 || seat.roleSlot[who] === 1)) {
      return seat.roleSlot[who];
    }
    if (actor.seatSlot === 0 || actor.seatSlot === 1) return actor.seatSlot;
    const s0 = seat?.slots?.[0];
    const s1 = seat?.slots?.[1];
    if (s0 && s1) {
      return Math.abs(actor.x - s0.x) <= Math.abs(actor.x - s1.x) ? 0 : 1;
    }
    return 0;
  }

  function applySeatPoseInPlace(who, seatId, slotIndex, roomIdOverride = null, activityPoseOverride = null) {
    const st = safeGetState();
    const actor = actors[who];
    if (!actor) return false;
    const roomId = roomIdOverride || actor.roomId || getActiveRoomId();
    const seats = getRoomSeats(roomId, st);
    const seat = seats[seatId];
    if (!seat) return false;
    const preferredRoleSlot = seat.roleSlot && (seat.roleSlot[who] === 0 || seat.roleSlot[who] === 1)
      ? seat.roleSlot[who]
      : null;
    const slotCount = Array.isArray(seat.slots) ? seat.slots.length : 0;
    let safeSlot = slotCount <= 1
      ? 0
      : (preferredRoleSlot !== null ? preferredRoleSlot : (slotIndex === 0 ? 0 : 1));

    // Guarantee two actors on the same multi-slot seat ALWAYS occupy opposite slots (never stack at the same x)
    const otherWho = who === 'you' ? 'her' : 'you';
    const otherActor = actors[otherWho];
    if (slotCount >= 2 && otherActor && otherActor.seatId === seatId && otherActor.roomId === roomId) {
      const otherSlot = resolveOccupiedSeatSlot(otherActor, seat, otherWho);
      otherActor.seatSlot = otherSlot;
      if (safeSlot === otherSlot) {
        safeSlot = otherSlot === 0 ? 1 : 0;
      }
    }

    const slot = seat.slots[safeSlot] || seat.slots[0];
    const resolvedActivityPose = activityPoseOverride || seat.activityPose || null;

    actor.roomId = roomId;
    actor.seatId = seatId;
    actor.seatSlot = safeSlot;
    actor.seatDepthY = seat.depthY;
    actor.seatScale = seat.scale;
    actor.x = slot.x;
    actor.y = slot.y;
    actor.facing = slot.facing;
    actor.moving = false;
    actor.pose = 'seated';
    actor.activityPose = resolvedActivityPose;
    actor.expression = 'happy';

    if (who === getPartnerWho()) {
      bot.walkTarget = null;
      bot.walkQueue = [];
      bot.pendingCuriosity = null;
      botStallMs = 0;
    }

    swapActorSvgSeated(who, true, resolvedActivityPose);
    syncStateActorsMirror();
    syncSvgActors(true);
    return true;
  }

  function clearSeatPoseInPlace(who, roomIdOverride = null) {
    const actor = actors[who];
    if (!actor || !actor.seatId) return false;
    const st = safeGetState();
    const roomId = roomIdOverride || actor.roomId || getActiveRoomId();
    const seats = getRoomSeats(roomId, st);
    const seat = seats[actor.seatId];
    actor.seatId = null;
    actor.seatSlot = null;
    actor.seatDepthY = null;
    actor.seatScale = null;
    actor.pose = 'idle';
    actor.activityPose = null;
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
    const peerLive = isLiveHumanPeerConnected();

    if (actors[myWho].seatId === seatId) {
      if (opts.fromRemoteCuddle || opts.forceSit === true) {
        const curPose = actors[myWho].activityPose || seat.activityPose || null;
        actors[myWho].activityPose = curPose;
        swapActorSvgSeated(myWho, true, curPose);
        syncStateActorsMirror();
        syncSvgActors(true);
        spawnBurstAtRoomPoint((actors.you.x + actors.her.x) / 2, actors[myWho].y - 46, 'hearts');
        playSoundCue('heart');
        if (
          !peerLive &&
          Array.isArray(seat.slots) &&
          seat.slots.length >= 2 &&
          actors[partnerWho]?.seatId !== seatId &&
          ((isBotActive() && !opts.noBotJoin) || holdingHands || opts.immediateBotJoin)
        ) {
          const myCurrentSlot = resolveOccupiedSeatSlot(actors[myWho], seat, myWho);
          const otherSlot = seat.roleSlot && (seat.roleSlot[partnerWho] === 0 || seat.roleSlot[partnerWho] === 1)
            ? seat.roleSlot[partnerWho]
            : (myCurrentSlot === 0 ? 1 : 0);
          applySeatPoseInPlace(partnerWho, seatId, otherSlot, roomId);
          if (holdingHands || opts.immediateBotJoin) {
            partnerSeatedByCoop = true;
          }
        }
        emitNetMove(myWho, true);
        touchPowerActivity();
        requestMotionFrame();
        return true;
      }
      standUp(myWho);
      return false;
    }

    const partnerActor = actors[partnerWho];
    const partnerAlreadyHere = Boolean(
      partnerActor &&
      partnerActor.seatId === seatId &&
      (!peerLive || partnerActor.roomId === roomId),
    );
    let slotIdx = seat.roleSlot && (seat.roleSlot[myWho] === 0 || seat.roleSlot[myWho] === 1)
      ? seat.roleSlot[myWho]
      : 0;
    if (partnerAlreadyHere) {
      const occupiedSlot = resolveOccupiedSeatSlot(partnerActor, seat, partnerWho);
      partnerActor.seatSlot = occupiedSlot;
      slotIdx = occupiedSlot === 0 ? 1 : 0;
    }

    walkTarget = null;
    walkQueue = [];
    duetAlign = null;
    pendingDuet = null;
    applySeatPoseInPlace(myWho, seatId, slotIdx, roomId);
    playSoundCue('hug');
    spawnBurstAtRoomPoint(actors[myWho].x, actors[myWho].y - 36, 'hearts');
    emitNetMove(myWho, true);

    if (!opts.silent) {
      onToast?.(`Cozy seat on ${seat.label}! Tap floor to stand up.`, { icon: 'heart', tone: 'rose', duration: 2200 });
    }

    // If partner is already sitting here (e.g., after a POV switch or live co-op), celebrate & emit cuddle_sit
    if (partnerAlreadyHere) {
      const midX = (actors.you.x + actors.her.x) * 0.5;
      spawnBurstAtRoomPoint(midX, actors[myWho].y - 46, 'hearts');
      if (peerLive && !opts.fromRemoteCuddle && !opts.fromCuddleAction) {
        emitNetCoopAction('cuddle_sit', myWho, Math.round(midX), Math.round(actors[myWho].y), { seatId });
      }
      if (!opts.fromCuddleAction) {
        awardDuetReward('cuddle_sit', midX, actors[myWho].y, { showToast: false });
      }
      return true;
    }

    // Solo Partner Companion Bot happily joins you in the unoccupied opposite slot (strictly gated on !peerLive!)
    if (botStandTimer) {
      clearManagedTimeout(botStandTimer);
      botStandTimer = null;
    }
    if (botJoinTimer) {
      clearManagedTimeout(botJoinTimer);
      botJoinTimer = null;
    }
    if (
      !peerLive &&
      Array.isArray(seat.slots) &&
      seat.slots.length >= 2 &&
      ((isBotActive() && !opts.noBotJoin) || holdingHands || opts.immediateBotJoin)
    ) {
      const joinedByCoop = Boolean(holdingHands || opts.immediateBotJoin);
      const joinDelay = joinedByCoop ? 120 : 650;
      botJoinTimer = scheduleTimeout(() => {
        botJoinTimer = null;
        if (destroyed || isLiveHumanPeerConnected() || actors[myWho].seatId !== seatId) return;
        if (actors[partnerWho]?.seatId === seatId) return;
        const myCurrentSlot = resolveOccupiedSeatSlot(actors[myWho], seat, myWho);
        const otherSlot = seat.roleSlot && (seat.roleSlot[partnerWho] === 0 || seat.roleSlot[partnerWho] === 1)
          ? seat.roleSlot[partnerWho]
          : (myCurrentSlot === 0 ? 1 : 0);
        applySeatPoseInPlace(partnerWho, seatId, otherSlot, roomId);
        if (joinedByCoop) {
          partnerSeatedByCoop = true;
        }
        showSpeechBubble(partnerWho, holdingHands ? 'Sitting right beside you!' : 'Saving the best seat next to you!');
        const midX = (actors.you.x + actors.her.x) * 0.5;
        spawnBurstAtRoomPoint(midX, actors[myWho].y - 46, 'hearts');
        playSoundCue('heart');
        if (!opts.fromCuddleAction) {
          awardDuetReward('cuddle_sit', midX, actors[myWho].y, { showToast: false });
        }
      }, joinDelay);
    }
    touchPowerActivity();
    requestMotionFrame();
    return true;
  }

  let sofaKissSettleTimer = null;

  function triggerSofaCuddlePose(kind = 'arm', opts = {}) {
    if (getActiveRoomId() !== 'living') return false;
    const fromRemote = Boolean(opts.fromRemote);
    const who = opts.who === 'you' || opts.who === 'her' ? opts.who : getMyWho();
    const otherWho = who === 'you' ? 'her' : 'you';
    const actor = actors[who];
    if (!actor) return false;

    if (actor.seatId !== 'seat_living_sofa') {
      if (fromRemote) {
        const seats = getRoomSeats('living', safeGetState());
        const seat = seats.seat_living_sofa;
        const mySlot = resolveOccupiedSeatSlot(actors[otherWho], seat, otherWho);
        applySeatPoseInPlace(who, 'seat_living_sofa', actors[otherWho]?.seatId === 'seat_living_sofa' ? (mySlot === 0 ? 1 : 0) : 1, 'living');
      } else {
        sitOnSeat('seat_living_sofa', { silent: true, immediateBotJoin: !isLiveHumanPeerConnected() });
      }
    }

    const norm = kind === 'kiss' || kind === 'lean' || kind === 'arm' ? kind : 'normal';
    const targetPose =
      norm === 'normal'
        ? 'watch_tv'
        : actor.activityPose === `watch_tv_${norm}` && !fromRemote && norm !== 'kiss'
          ? 'watch_tv'
          : `watch_tv_${norm}`;

    actor.activityPose = targetPose;
    swapActorSvgSeated(who, true, targetPose);
    syncStateActorsMirror();

    if (sofaKissSettleTimer) {
      clearManagedTimeout(sofaKissSettleTimer);
      sofaKissSettleTimer = null;
    }

    if (norm === 'kiss' && targetPose === 'watch_tv_kiss') {
      spawnBurstAtRoomPoint((actors.you.x + actors.her.x) * 0.5, actor.y - 44, 'hearts');
      playSoundCue('kiss');
      if (!fromRemote) {
        onToast?.('Sweet cheek kiss on the sofa!', { icon: 'heart', tone: 'rose', duration: 2000 });
      }
      if (!isLiveHumanPeerConnected() && actors[otherWho]?.seatId === 'seat_living_sofa') {
        actors[otherWho].activityPose = 'watch_tv_lean';
        swapActorSvgSeated(otherWho, true, 'watch_tv_lean');
        syncStateActorsMirror();
      }
      sofaKissSettleTimer = scheduleTimeout(() => {
        sofaKissSettleTimer = null;
        if (destroyed || actors[who]?.seatId !== 'seat_living_sofa') return;
        actors[who].activityPose = 'watch_tv_lean';
        swapActorSvgSeated(who, true, 'watch_tv_lean');
        syncStateActorsMirror();
      }, 3200);
    } else if (targetPose === 'watch_tv_arm') {
      spawnBurstAtRoomPoint((actors.you.x + actors.her.x) * 0.5, actor.y - 40, 'hearts');
      playSoundCue('hug');
      if (!fromRemote) onToast?.('Arm wrapped cozy around your partner!', { icon: 'heart', tone: 'rose', duration: 1900 });
      if (!isLiveHumanPeerConnected() && actors[otherWho]?.seatId === 'seat_living_sofa') {
        actors[otherWho].activityPose = 'watch_tv_lean';
        swapActorSvgSeated(otherWho, true, 'watch_tv_lean');
        syncStateActorsMirror();
      }
    } else if (targetPose === 'watch_tv_lean') {
      spawnBurstAtRoomPoint((actors.you.x + actors.her.x) * 0.5, actor.y - 42, 'hearts');
      playSoundCue('heart');
      if (!fromRemote) onToast?.('Leaning cozy on their shoulder!', { icon: 'heart', tone: 'butter', duration: 1900 });
    }

    syncStateActorsMirror();
    if (!fromRemote) {
      const actionKey = targetPose === 'watch_tv' ? 'sofa_normal' : `sofa_${norm}`;
      emitNetCoopAction(actionKey, who, Math.round(actor.x), Math.round(actor.y), { seatId: 'seat_living_sofa' });
      emitNetMove(who, true);
    }
    ensureRafRunning();
    return true;
  }

  function standUp(whoArg = null, opts = {}) {
    const who = whoArg === 'you' || whoArg === 'her' ? whoArg : getMyWho();
    if (!actors[who]?.seatId) return false;
    if (botJoinTimer) {
      clearManagedTimeout(botJoinTimer);
      botJoinTimer = null;
    }
    clearSeatPoseInPlace(who);
    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    if (who === partnerWho) {
      partnerSeatedByCoop = false;
    }
    if (who === myWho) {
      emitNetMove(who, true);
      const shouldStandPartner =
        !isLiveHumanPeerConnected() &&
        Boolean(actors[partnerWho]?.seatId) &&
        (isBotActive() || holdingHands || partnerSeatedByCoop);
      if (shouldStandPartner) {
        partnerSeatedByCoop = false;
        if (botStandTimer) {
          clearManagedTimeout(botStandTimer);
          botStandTimer = null;
        }
        botStandTimer = scheduleTimeout(() => {
          botStandTimer = null;
          if (!destroyed && !isLiveHumanPeerConnected() && actors[getPartnerWho()]?.seatId) {
            clearSeatPoseInPlace(getPartnerWho());
          }
        }, 420);
      }
      if (!opts.silent) {
        playSoundCue('footTap');
      }
    }
    touchPowerActivity();
    requestMotionFrame();
    return true;
  }

  function sitTogetherNearest(opts = {}) {
    const myWho = getMyWho();
    const partnerWho = getPartnerWho();
    const roomId = getActiveRoomId();
    const st = safeGetState();
    const seatMap = getRoomSeats(roomId, st);
    const seats = Object.values(seatMap);
    if (seats.length === 0) return false;

    if (actors[myWho]?.seatId) {
      if (!opts.immediateBotJoin && !opts.fromCuddleAction) {
        return standUp(myWho);
      }
      // Already seated during cuddle_sit: let solo bot join opposite slot if not seated yet
      const curSeatId = actors[myWho].seatId;
      const curSeat = seatMap[curSeatId];
      if (!isLiveHumanPeerConnected() && curSeat && actors[partnerWho]?.seatId !== curSeatId) {
        const mySlot = resolveOccupiedSeatSlot(actors[myWho], curSeat, myWho);
        const otherSlot = curSeat.roleSlot && (curSeat.roleSlot[partnerWho] === 0 || curSeat.roleSlot[partnerWho] === 1)
          ? curSeat.roleSlot[partnerWho]
          : (mySlot === 0 ? 1 : 0);
        applySeatPoseInPlace(partnerWho, curSeatId, otherSlot, roomId);
        if (holdingHands || opts.immediateBotJoin) {
          partnerSeatedByCoop = true;
        }
        showSpeechBubble(partnerWho, 'Saving the best seat next to you!');
        spawnBurstAtRoomPoint((actors.you.x + actors.her.x) * 0.5, actors[myWho].y - 46, 'hearts');
        playSoundCue('heart');
      }
      return true;
    }

    // Prefer the seat partner is already sitting on in this room!
    const partnerSeatId = actors[partnerWho]?.seatId;
    if (partnerSeatId && seatMap[partnerSeatId] && (!isLiveHumanPeerConnected() || actors[partnerWho]?.roomId === roomId)) {
      return sitOnSeat(partnerSeatId, opts);
    }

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
      partnerSeatedByCoop = false;
      emitNetMove(myWho, true);
      holdingHands = true;
      handLeader = opts.leader === 'you' || opts.leader === 'her' ? opts.leader : myWho;
      holdHandsStartedAt = performance.now();
      actors.you.expression = 'blush';
      actors.her.expression = 'blush';
      actorTimers.you.exprUntil = holdHandsStartedAt + 2600;
      actorTimers.her.exprUntil = holdHandsStartedAt + 2600;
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
      holdHandsStartedAt = 0;
      if (!opts.fromRemote) {
        try {
          net?.sendCoopAction?.({ action: 'hold_hands', active: false });
        } catch {
          // Ignore offline errors
        }
        playSoundCue('wave');
        const msg = opts.reason === 'distance' ? 'Stepped apart and let go of hands.' : 'Let go of hands.';
        onToast?.(msg, { icon: 'wave', tone: 'oat', duration: 1600 });
      }
    }
    onHoldHandsChange?.(holdingHands);
    actorVisualDirty = true;
    touchPowerActivity();
    requestMotionFrame();
    return holdingHands;
  }

  function toggleHoldHands(opts = {}) {
    return setHoldingHands(!holdingHands, opts);
  }

  function setVoiceSpeaking(who, active) {
    if (who !== 'you' && who !== 'her') return;
    voiceSpeaking[who] = Boolean(active);
    actorVisualDirty = true;
    ensureRafRunning();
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
    bakery_bowls:    { x: 62,  y: 396, burst: 'hearts',   sound: 'pop',     line: 'Refilled fresh water and crunchy treats for the pets!', sel: '[data-prop-id="bakery_bowls"]' },
    bakery_espresso: { x: 86,  y: 240, burst: 'tea',      sound: 'share_tea', line: 'Steamed velvety oat milk for a tiny heart latte!', sel: '.bakery-espresso-prop' },
    bakery_chalkboard: { x: 24, y: 152, burst: 'sparkles', sound: 'wave',   line: 'Today special: Fresh strawberry scones and warm hugs!', sel: '.bakery-chalkboard-prop' },
    living_tv:       { x: 204, y: 120, burst: 'sparkles', sound: 'curious', line: 'Cinema screen flickered to life! Popcorn ready?', sel: '.spot-living_tv' },
    living_fireplace:{ x: 200, y: 242, burst: 'lantern',  sound: 'pop',     line: 'Crackling embers warmed the whole living room!', sel: '.spot-living_fireplace' },
    living_vinyl:    { x: 283, y: 240, burst: 'music',    sound: 'wave',    line: 'Flipped through our favorite cozy lo-fi vinyl records!', sel: '[data-prop-id="living_vinyl"]' },
    living_petbed:   { x: 54,  y: 408, burst: 'hearts',   sound: 'heart',   line: 'Fluffed the soft pet cushion for cozy afternoon naps!', sel: '.living-petbed-prop' },
    living_window:   { x: 58,  y: 112, burst: 'sparkles', sound: 'share_tea', line: 'Soft daylight drifted across the bay window bench.', sel: '.living-window' },
    kitchen_fridge:  { x: 64,  y: 174, burst: 'hearts',   sound: 'pop',     line: 'Peeked at our cute sticky notes on the fridge!', sel: '.spot-kitchen_fridge' },
    kitchen_range:   { x: 202, y: 174, burst: 'tea',      sound: 'share_tea', line: 'Something delicious is simmering on the stove!', sel: '.spot-kitchen_range' },
    kitchen_window:  { x: 334, y: 116, burst: 'petals',   sound: 'curious', line: 'Fresh basil and rosemary swayed on the windowsill.', sel: '.kitchen-window' },
    office_clock:    { x: 200, y: 194, burst: 'sparkles', sound: 'high_five', line: 'Ready for a cozy focused work session together!', sel: '.office-focus-clock' },
    office_board:    { x: 50,  y: 106, burst: 'hearts',   sound: 'heart',   line: 'Pinned reminder: We make the sweetest team!', sel: '[data-prop-id="office_board"]' },
    office_window:   { x: 200, y: 116, burst: 'sparkles', sound: 'wave',    line: 'Peaceful studio sky right outside our window.', sel: '.spot-office_window' },
    bath_candles:    { x: 346, y: 148, burst: 'lantern',  sound: 'heart',   line: 'Scented spa candles filled the bath with warm light.', sel: '.bath-candles' },
    bath_diffuser:   { x: 342, y: 174, burst: 'petals',   sound: 'curious', line: () => ['Aroma diffuser: Warm Hinoki Cedar!', 'Aroma diffuser: Sweet Yuzu Citrus!', 'Aroma diffuser: Soft Sakura Mist!', 'Aroma diffuser: Calm Lavender Breeze!'][Math.floor(Math.random() * 4)], sel: '.bath-diffuser-prop' },
    bath_tub:        { x: 262, y: 326, burst: 'waves',    sound: 'share_tea', line: 'Fizzy fragrant ripples swirled across the Hinoki tub!', sel: '.spot-bath_tub' },
    bath_vanity:     { x: 96,  y: 174, burst: 'sparkles', sound: 'pop',     line: 'Matching twin toothbrushes lined up neat and cozy!', sel: '.spot-bath_vanity' },
    garden_pergola:  { x: 204, y: 66,  burst: 'petals',   sound: 'yay',     line: 'Blossom petals floated lazily down from the pergola!', sel: '.spot-patio_pergola' },
    garden_watering_can: { x: 54, y: 428, burst: 'waves', sound: 'share_tea', line: 'Misted the garden terrace with cool sunlit water!', sel: '[data-prop-id="garden_watering_can"]' },
    garden_nursery:  { x: 324, y: 374, burst: 'petals',   sound: 'yay',     line: 'Fresh dewdrops sparkled on our garden flower sprouts!', sel: '.garden-nursery' },
    loft_skylight:   { x: 204, y: 76,  burst: 'aurora',   sound: 'yay',     line: 'A shooting star blinked overhead! Make a quiet wish.', sel: '.spot-loft_skylight' },
    loft_telescope:  { x: 262, y: 162, burst: 'aurora',   sound: 'yay',     line: () => ['Spotted the Twin Hearts constellation!', 'A tiny shooting star zipped across the moon!', 'Stargazing together makes every night glow.'][Math.floor(Math.random() * 3)], sel: '.loft-telescope-prop' },
    paris_eiffel:    { x: 200, y: 238, burst: 'sparkles', sound: 'yay',     line: 'The Eiffel lights twinkled just for us!', sel: '.paris-eiffel-prop' },
    beach_sandcastle:{ x: 200, y: 274, burst: 'waves',    sound: 'share_tea', line: 'A tiny wave splashed our sandcastle moat!', sel: '.beach-sandcastle-prop' },
    kyoto_shrine:    { x: 200, y: 240, burst: 'petals',   sound: 'high_five', line: 'Ding! Our wish echoed gently over the cherry trees.', sel: '.kyoto-shrine-prop' },
    alps_snowman:    { x: 200, y: 272, burst: 'sparkles', sound: 'giggle',  line: 'Poof! A soft snowball shimmer drifted past.', sel: '.alps-snowman-prop' },
    santorini_bell:  { x: 200, y: 268, burst: 'waves',    sound: 'high_five', line: 'Bong! Our cliffside wish echoed across the Aegean sea.', sel: '.santorini-bell-prop' },
    aurora_scope:    { x: 200, y: 272, burst: 'aurora',   sound: 'yay',     line: 'Emerald light ribbons shimmered right through the lens!', sel: '.aurora-scope-prop' },
    venice_bell:     { x: 200, y: 270, burst: 'hearts',   sound: 'wave',    line: 'Ring! A friendly gondola glided gently beneath the arch.', sel: '.venice-bell-prop' },
    seoul_lantern:   { x: 200, y: 270, burst: 'lantern',  sound: 'yay',     line: 'Our moon-rabbit lantern glowed golden against the alley sky!', sel: '.seoul-lantern-prop' },
    tuscany_fountain:{ x: 200, y: 272, burst: 'sparkles', sound: 'share_tea', line: 'Plish! Cool courtyard sparkles danced among the sunflowers.', sel: '.tuscany-fountain-prop' },
    maldives_chime:  { x: 200, y: 270, burst: 'waves',    sound: 'heart',   line: 'Chime! Sea-glass bells sang with the turquoise breeze.', sel: '.maldives-chime-prop' },
    bakery_music_box:    { x: 91,  y: 217, burst: 'music',    sound: 'chime',       line: 'Wound the croissant music box: a sweet waltz filled the bakery!', sel: '[data-prop-id="bakery_music_box"]' },
    living_cocoa_clink:  { x: 170, y: 316, burst: 'hearts',   sound: 'chime',       line: 'Clink! Toasted marshmallow hot cocoa for movie night.', sel: '[data-prop-id="living_cocoa_clink"]' },
    kitchen_spice_grind: { x: 114, y: 187, burst: 'tea',      sound: 'woodClick',   line: 'Crushed fresh rosemary, sea salt, and sweet basil!', sel: '[data-prop-id="kitchen_spice_grind"]' },
    office_globe_spin:   { x: 377, y: 239, burst: 'sparkles', sound: 'woodClick',   line: 'Spun the brass globe: finger landed on our next dream trip!', sel: '[data-prop-id="office_globe_spin"]' },
    garden_koi_feed:     { x: 266, y: 297, burst: 'waves',    sound: 'waterSplash', line: 'Tossed treats into the lily pond: the calico koi did a happy splash!', sel: '[data-prop-id="garden_koi_feed"]' },
    garden_birdbath:     { x: 19,  y: 255, burst: 'petals',   sound: 'bell',        line: 'Tweet! A little garden sparrow splashed in the sunlit birdbath.', sel: '[data-prop-id="garden_birdbath"]' },
    loft_guitar_strum:   { x: 24,  y: 311, burst: 'music',    sound: 'chime',       line: 'Strummed a soft bedtime lullaby under the attic rafters.', sel: '[data-prop-id="loft_guitar_strum"]' },
    bath_singing_bowl:   { x: 182, y: 232, burst: 'sparkles', sound: 'focusBell',   line: 'Bong... a warm brass singing-bowl chime melted every worry away.', sel: '[data-prop-id="bath_singing_bowl"]' },
  };

  function triggerRoomProp(propId, opts = {}) {
    if (typeof propId === 'string' && propId.startsWith('fx:')) {
      return false;
    }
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

  function getActorRooms() {
    const activeRoom = getActiveRoomId();
    const st = safeGetState();
    const peerLive = isLiveHumanPeerConnected();
    const youRoom = actors.you?.roomId || activeRoom;
    const herRoom = peerLive ? (actors.her?.roomId || activeRoom) : activeRoom;
    const petRooms = {};
    const petsObj = st.pets && typeof st.pets === 'object' ? st.pets : {};
    const activePetIds = Array.isArray(petsObj.activeIds) && petsObj.activeIds.length > 0
      ? petsObj.activeIds
      : [petsObj.activeId || st.activePetId || 'pet_cat'];
    const petStates = st.ui?.petStates && typeof st.ui.petStates === 'object' ? st.ui.petStates : {};
    const primaryRoom = st.ui?.petState?.roomId || activeRoom;
    for (const sid of activePetIds) {
      if (!sid) continue;
      petRooms[sid] = petStates[sid]?.roomId || primaryRoom || activeRoom;
    }
    return { youRoom, herRoom, petRooms };
  }

  // Auto-start cleanly on creation; calling start() again is a safe no-op
  start();

  return {
    actors,
    getActors() {
      return actors;
    },
    getActorRooms,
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
        dragSteerEngaged = false;
        pendingAvatarTap = null;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastRafTickMs = 0;
        clearIdleWakeTimer();
      } else {
        requestMotionFrame();
      }
    },
    syncRoomDom,
    syncAfterRoomRender: syncRoomDom,
    onRoomRendered: syncRoomDom,
    invalidateProjection,
    spawnFxAt,
    showPropChoicePill,
    hidePropChoicePill,
    triggerCoupleActivityPose,
    getRoomAvatarLighting(roomId) {
      return computeRoomAvatarLighting(roomId || currentRoomId || getActiveRoomId(), safeGetState());
    },
    getRoomPresence() {
      return computeRoomPresence();
    },
    isWideWalkBoundsActive() {
      return wideWalkBoundsActive;
    },
    refreshActorVisuals() {
      for (const who of ['you', 'her']) {
        swapActorSvgSeated(who, Boolean(actors[who]?.seatId), actors[who]?.activityPose || null);
      }
      syncStateActorsMirror();
      syncSvgActors(true);
    },
    setRoom(roomId) {
      const myWho = getMyWho();
      if (actors[myWho]?.seatId) clearSeatPoseInPlace(myWho);
      if (!isLiveHumanPeerConnected()) {
        const partnerWho = getPartnerWho();
        if (actors[partnerWho]?.seatId) clearSeatPoseInPlace(partnerWho);
      }
      partnerSeatedByCoop = false;
      touchPowerActivity();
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
    getPartnerRoomId() {
      return actors[getPartnerWho()]?.roomId || getActiveRoomId();
    },
    getLivingTvScreenRect() {
      const svg = resolveRoomSvg();
      const layer = ensureOverlayLayer();
      if (!svg || !layer) return null;
      const rect = getLivingTvScreenRectFromLayout();
      const tl = projectRoomPointCached(svg, layer, rect.x, rect.y);
      const br = projectRoomPointCached(svg, layer, rect.x + rect.w, rect.y + rect.h);
      if (!tl || !br) return null;
      return {
        left: tl.x,
        top: tl.y,
        width: Math.max(0, br.x - tl.x),
        height: Math.max(0, br.y - tl.y),
      };
    },
    triggerSofaCuddlePose,
    findWalkPath,
    moveWithCollision,
    isPointWalkable,
    getDailyDuetStatus() {
      const dd = getDailyDuetsBucket();
      return { dateKey: dd.dateKey, ids: dd.ids.slice(), count: dd.ids.length };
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
      const prev = livePeerFlag;
      livePeerFlag = Boolean(connected);
      if (livePeerFlag !== prev) {
        lastRemoteMoveSeqBySender.clear();
        lastPartnerSenderId = null;
      }
      if (livePeerFlag) {
        pauseBotImmediately();
      } else {
        remoteTarget = null;
        remoteSnapBuffer.length = 0;
      }
      syncSvgActors(true);
      updateOverlayPositions(performance.now());
      emitRoomPresenceIfChanged();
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
    setAnalogVelocity(vx, vy) {
      const nx = Number.isFinite(Number(vx)) ? Math.max(-1, Math.min(1, Number(vx))) : 0;
      const ny = Number.isFinite(Number(vy)) ? Math.max(-1, Math.min(1, Number(vy))) : 0;
      analogVel.x = Math.abs(nx) < 0.02 ? 0 : nx;
      analogVel.y = Math.abs(ny) < 0.02 ? 0 : ny;
      if (analogVel.x !== 0 || analogVel.y !== 0) {
        ensureRafRunning();
      }
    },
    getLocalAvatarPos() {
      const myWho = getMyWho();
      const actor = actors[myWho] || actors.you;
      return {
        x: Number(actor?.x || 200),
        y: Number(actor?.y || 360),
        roomId: getActiveRoomId(),
        sitting: Boolean(actor?.seatId),
      };
    },
    getNearestInteractable(maxDist = 115) {
      const svg = resolveRoomSvg();
      const layer = ensureOverlayLayer();
      if (!svg || !layer) return null;
      const myWho = getMyWho();
      const actor = actors[myWho] || actors.you;
      if (!actor) return null;
      const els = svg.querySelectorAll('[data-action]');
      let best = null;
      let bestDist = Number(maxDist) || 115;
      for (const el of els) {
        const action = el.getAttribute('data-action') || '';
        if (!action || action === 'tap-spot' || action === 'select-spot') continue;
        if (el.getAttribute('aria-hidden') === 'true') continue;
        let cx = NaN;
        let cy = NaN;
        try {
          if (typeof el.getBBox === 'function') {
            const box = el.getBBox();
            if (box.width > 0 || box.height > 0) {
              cx = box.x + box.width * 0.5;
              cy = box.y + box.height * 0.5;
            }
          }
        } catch {
          continue;
        }
        if (!Number.isFinite(cx) || !Number.isFinite(cy)) continue;
        const d = Math.hypot(cx - actor.x, cy - actor.y);
        if (d < bestDist) {
          bestDist = d;
          const pt = projectRoomPointCached(svg, layer, cx, cy);
          const rawLabel = el.getAttribute('aria-label') || el.querySelector('title')?.textContent || action.replace(/-/g, ' ');
          best = {
            el,
            action,
            label: String(rawLabel || 'Interact').slice(0, 42),
            x: cx,
            y: cy,
            screenX: pt ? pt.x : 0,
            screenY: pt ? pt.y : 0,
            dist: d,
          };
        }
      }
      return best;
    },
  };
}
