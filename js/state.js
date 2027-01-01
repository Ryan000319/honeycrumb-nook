// Second Home v3: Shared State, Persistence, Full 7-Room House & Co-Op Sync
// Safe localStorage persistence under key `second_home_v3` (with automatic v1/v2 migration).

import * as Catalog from './catalog.js';
import {
  ECONOMY_CONFIG,
  ROOMS_CATALOG,
  ROOM_SPOTS,
  CLOSET_CATALOG,
  WALLPAPERS,
  FLOORINGS,
  SKY_VIEWS,
  PETS_CATALOG,
  PET_ACCESSORIES,
  JUKEBOX_TRACKS,
  CLAW_PLUSHIES,
  MINIGAMES_CATALOG,
  getRoomConfig,
  getSpotConfig,
  getSpotTierConfig,
  TRAVEL_DESTINATIONS,
  TRAVEL_BUCKET_LIST,
  getDestinationConfig,
  isDestinationId,
  getDestinationExclusives,
} from './catalog.js';

export const STORAGE_KEY = 'second_home_v3';
export const LEGACY_STORAGE_KEYS = ['honeycrumb_nook_v2', 'honeycrumb_nook_v1'];
export const LEGACY_STORAGE_KEY = 'honeycrumb_nook_v2';

export const LIGHTING_CYCLE = ['day', 'golden', 'dusk', 'night'];
export const FORMAT_MODES = ['auto', 'desktop', 'steamdeck', 'ipad', 'iphone'];

export function resolveAutoLighting(date = new Date()) {
  let d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) {
    d = new Date();
  }
  const mins = d.getHours() * 60 + d.getMinutes();
  if (mins >= 360 && mins < 990) return 'day';      // 06:00 - 16:29
  if (mins >= 990 && mins < 1110) return 'golden';  // 16:30 - 18:29
  if (mins >= 1110 && mins < 1230) return 'dusk';   // 18:30 - 20:29
  return 'night';                                   // 20:30 - 05:59
}

export const ALL_HOUSE_ROOM_IDS = [
  'bakery',
  'living',
  'kitchen',
  'office',
  'garden',
  'loft',
  'bath',
];

const FALLBACK_ROOM_DEFAULTS = {
  living: {
    id: 'living',
    name: 'Living Room',
    defaultWallId: 'wall_cottage_brick',
    defaultFloorId: 'floor_warm_oak',
    defaultSkyId: 'sky_meadow',
    defaultSceneSpotId: 'living_sofa',
    spotIds: ['living_tv', 'living_fireplace', 'living_sofa'],
  },
  kitchen: {
    id: 'kitchen',
    name: 'Home Kitchen',
    defaultWallId: 'wall_butter_gingham',
    defaultFloorId: 'floor_terracotta_check',
    defaultSkyId: 'sky_meadow',
    defaultSceneSpotId: 'kitchen_island',
    spotIds: ['kitchen_fridge', 'kitchen_range', 'kitchen_island'],
  },
  office: {
    id: 'office',
    name: 'Couple Studio',
    defaultWallId: 'wall_sage_botanical',
    defaultFloorId: 'floor_white_birch',
    defaultSkyId: 'sky_rainy',
    defaultSceneSpotId: 'office_nook',
    spotIds: ['office_window', 'office_bookcase', 'office_nook'],
  },
  bath: {
    id: 'bath',
    name: 'Hinoki Spa Bath',
    defaultWallId: 'wall_honey_plaster',
    defaultFloorId: 'floor_white_birch',
    defaultSkyId: 'sky_sakura',
    defaultSceneSpotId: 'bath_tub',
    spotIds: ['bath_vanity', 'bath_window', 'bath_tub'],
  },
};

const FALLBACK_NEW_SPOT_IDS = [
  'living_tv', 'living_fireplace', 'living_sofa',
  'kitchen_fridge', 'kitchen_range', 'kitchen_island',
  'office_window', 'office_bookcase', 'office_nook',
  'bath_vanity', 'bath_window', 'bath_tub',
];

export const MATERIAL_META = {
  berries: { key: 'berries', label: 'Berries', icon: 'berries', gameId: 'durian', gameName: 'Play Durian Drop' },
  yarn:    { key: 'yarn',    label: 'Yarn',    icon: 'yarn',    gameId: 'tiles',  gameName: 'Play 3-Tile Tray' },
  oak:     { key: 'oak',     label: 'Oak',     icon: 'oak',     gameId: 'pantry', gameName: 'Play Pantry Sort' },
};

const FALLBACK_GAME_IDS = [
  'durian',
  'tiles',
  'pantry',
  'teaMerge',
  'plushieClaw',
  'pancake',
  'blockBake',
  'bobaPop',
  'bentoPack',
  'kayaToast',
  'matchaPour',
  'lanternFish',
  'candySwap',
  'paperGlide',
  'acornSling',
  'citrusSlice',
  'cloudHop',
  'mouseBoop',
  'memoryPair',
  'creekHop',
  'pegDrop',
  'teacupChime',
];

export const ALL_GAME_IDS = Array.isArray(MINIGAMES_CATALOG) && MINIGAMES_CATALOG.length > 0
  ? [...new Set([...MINIGAMES_CATALOG.map((g) => g.id), ...FALLBACK_GAME_IDS])]
  : [...FALLBACK_GAME_IDS];

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Precomputed module-level validation Sets and destination exclusives cache
const VALID_GAME_IDS = new Set(ALL_GAME_IDS);
const VALID_ROOM_IDS = new Set([...ALL_HOUSE_ROOM_IDS, ...ROOMS_CATALOG.map((r) => r.id)]);
const VALID_SPOT_IDS = new Set([...ROOM_SPOTS.map((s) => s.id), ...FALLBACK_NEW_SPOT_IDS]);
const VALID_WALL_IDS = new Set(WALLPAPERS.map((w) => w.id));
const VALID_FLOOR_IDS = new Set(FLOORINGS.map((f) => f.id));
const VALID_SKY_IDS = new Set(SKY_VIEWS.map((s) => s.id));
const VALID_PET_IDS = new Set(PETS_CATALOG.map((p) => p.id));
const VALID_PET_ACC_IDS = new Set(PET_ACCESSORIES.map((a) => a.id));
const VALID_TRACK_IDS = new Set(JUKEBOX_TRACKS.map((t) => t.id));
const VALID_PLUSH_IDS = new Set(CLAW_PLUSHIES.map((p) => p.id));
const VALID_DEST_IDS = new Set(TRAVEL_DESTINATIONS.map((d) => d.id));
const VALID_BUCKET_IDS = new Set((TRAVEL_BUCKET_LIST || []).map((b) => b.id));
const VALID_CLOSET_IDS = new Set([
  ...(CLOSET_CATALOG.faces || []),
  ...(CLOSET_CATALOG.hairs || []),
  ...(CLOSET_CATALOG.outfits || []),
  ...(CLOSET_CATALOG.hats || []),
  ...(CLOSET_CATALOG.props || []),
].map((i) => i.id));

const DEST_EXCLUSIVES_MAP = new Map(
  TRAVEL_DESTINATIONS.map((d) => [d.id, getDestinationExclusives(d.id)]),
);
const ALL_DEST_EXCLUSIVES = TRAVEL_DESTINATIONS.flatMap((d) => DEST_EXCLUSIVES_MAP.get(d.id) || []);

/* ==========================================================================
   Full 7-Room House Catalog Defaults & Helpers (Reconciled #44 / #46 / #47)
   ========================================================================== */

export const HOUSE_BLANKET_COLORS = ['cream', 'rose', 'sage', 'butter', 'lavender'];
export const HOUSE_NOTE_COLORS = ['butter', 'rose', 'matcha', 'sky', 'cream'];
export const HOUSE_DUCK_COLORS = ['butter', 'rose', 'mint', 'sky', 'lavender'];
export const OFFICE_DESK_SLOTS = ['desk', 'mat', 'tech', 'keyboard', 'lamp', 'drink', 'buddy', 'wall'];
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

const DEFAULT_DESK_LOOK = {
  you: {
    desk: 'oak',
    mat: 'linen',
    tech: 'pastel_monitor',
    keyboard: 'cream_mech',
    lamp: 'brass_banker',
    drink: 'matcha_mug',
    buddy: 'succulent',
    wall: 'headphones_polaroids',
    updatedAt: 0,
  },
  her: {
    desk: 'cream',
    mat: 'sakura',
    tech: 'cozy_laptop',
    keyboard: 'berry_keys',
    lamp: 'mushroom_glow',
    drink: 'boba_cup',
    buddy: 'mini_plush',
    wall: 'fairy_postcards',
    updatedAt: 0,
  },
};

const FREE_DESK_STARTER_IDS = [
  'oak', 'linen', 'pastel_monitor', 'cream_mech', 'brass_banker', 'matcha_mug', 'succulent', 'headphones_polaroids',
  'cream', 'sakura', 'cozy_laptop', 'berry_keys', 'mushroom_glow', 'boba_cup', 'mini_plush', 'fairy_postcards',
];

const FALLBACK_DESK_ITEMS_BY_SLOT = {
  desk: [
    { id: 'oak', name: 'Warm Oak Desk', coins: 0 },
    { id: 'cream', name: 'Cream Lacquer Desk', coins: 0 },
    { id: 'walnut', name: 'Walnut Studio Desk', coins: 40 },
    { id: 'blush', name: 'Blush Maple Desk', coins: 45 },
    { id: 'sage', name: 'Sage Cottage Desk', coins: 45 },
  ],
  mat: [
    { id: 'linen', name: 'Oat Linen Mat', coins: 0 },
    { id: 'sakura', name: 'Sakura Felt Mat', coins: 0 },
    { id: 'matcha_grid', name: 'Matcha Grid Mat', coins: 25 },
    { id: 'starry', name: 'Starlight Felt Mat', coins: 30 },
    { id: 'peach_check', name: 'Peach Check Mat', coins: 25 },
  ],
  tech: [
    { id: 'pastel_monitor', name: 'Pastel Monitor', coins: 0 },
    { id: 'cozy_laptop', name: 'Cozy Laptop', coins: 0 },
    { id: 'dual_monitors', name: 'Dual Studio Monitors', coins: 65 },
    { id: 'retro_mac', name: 'Retro Cream Desktop', coins: 55 },
    { id: 'art_tablet', name: 'Artist Pen Display', coins: 60 },
  ],
  keyboard: [
    { id: 'cream_mech', name: 'Cream Mechanical', coins: 0 },
    { id: 'berry_keys', name: 'Berry Keycaps', coins: 0 },
    { id: 'mint_keys', name: 'Mint Pastel Keys', coins: 30 },
    { id: 'midnight_glow', name: 'Starlight Glow Board', coins: 40 },
  ],
  lamp: [
    { id: 'brass_banker', name: 'Brass Banker Lamp', coins: 0 },
    { id: 'mushroom_glow', name: 'Mushroom Glow Lamp', coins: 0 },
    { id: 'lightbar', name: 'Warm Monitor Lightbar', coins: 35 },
    { id: 'sunset_lamp', name: 'Golden Sunset Lamp', coins: 45 },
  ],
  drink: [
    { id: 'matcha_mug', name: 'Warm Matcha Mug', coins: 0 },
    { id: 'boba_cup', name: 'Brown Sugar Boba', coins: 0 },
    { id: 'iced_coffee', name: 'Iced Oat Latte', coins: 25 },
    { id: 'cat_teacup', name: 'Calico Cat Teacup', coins: 30 },
    { id: 'berry_smoothie', name: 'Berry Smoothie', coins: 25 },
  ],
  buddy: [
    { id: 'succulent', name: 'Potted Succulent', coins: 0 },
    { id: 'mini_plush', name: 'Mini Toast Plush', coins: 0 },
    { id: 'monstera', name: 'Baby Monstera', coins: 30 },
    { id: 'lucky_cat', name: 'Lucky Bakery Cat', coins: 40 },
    { id: 'couple_frame', name: 'Framed Couple Photo', coins: 35 },
  ],
  wall: [
    { id: 'headphones_polaroids', name: 'Headphones & Polaroids', coins: 0 },
    { id: 'fairy_postcards', name: 'Fairy Light Postcards', coins: 0 },
    { id: 'notes_calendar', name: 'Pinboard & Calendar', coins: 35 },
    { id: 'mini_vinyls', name: 'Mini Vinyl Shelf', coins: 45 },
  ],
};

const FALLBACK_GARDEN_FLOWERS = [
  { id: 'flower_tulip',          name: 'Butter Tulip',      seedCoins: 15, harvestCoins: 34, material: 'berries', growthRate: 1.0 },
  { id: 'flower_sunflower',      name: 'Honey Sunflower',   seedCoins: 18, harvestCoins: 40, material: 'oak',     growthRate: 1.0 },
  { id: 'flower_lavender',       name: 'Cloud Lavender',    seedCoins: 20, harvestCoins: 42, material: 'yarn',    growthRate: 1.0 },
  { id: 'flower_strawberry',     name: 'Berry Blossom',     seedCoins: 22, harvestCoins: 45, material: 'berries', growthRate: 1.0 },
  { id: 'flower_sakura_bonsai',  name: 'Sakura Bonsai',     seedCoins: 30, harvestCoins: 60, material: 'oak',     growthRate: 0.9 },
  { id: 'flower_matcha_tea',     name: 'Matcha Tea Sprout', seedCoins: 24, harvestCoins: 50, material: 'berries', growthRate: 1.0 },
  { id: 'flower_hydrangea',      name: 'Blue Hydrangea',    seedCoins: 25, harvestCoins: 52, material: 'yarn',    growthRate: 0.95 },
  { id: 'flower_peach_rose',     name: 'Peach Cream Rose',  seedCoins: 26, harvestCoins: 55, material: 'yarn',    growthRate: 0.95 },
  { id: 'flower_jasmine',        name: 'Moonlit Jasmine',   seedCoins: 28, harvestCoins: 58, material: 'berries', growthRate: 0.9 },
  { id: 'flower_marigold',       name: 'Golden Marigold',   seedCoins: 16, harvestCoins: 36, material: 'oak',     growthRate: 1.1 },
  { id: 'flower_clover',         name: 'Lucky Four-Clover', seedCoins: 14, harvestCoins: 32, material: 'berries', growthRate: 1.15 },
  { id: 'flower_rainbow_orchid', name: 'Rainbow Orchid',    seedCoins: 38, harvestCoins: 76, material: 'yarn',    growthRate: 0.85 },
];

const FALLBACK_KITCHEN_RECIPES = [
  { id: 'recipe_strawberry_stack', name: 'Strawberry Pancake Stack', coins: 22, servings: 4 },
  { id: 'recipe_cozy_ramen',       name: 'Cozy Miso Ramen',          coins: 28, servings: 4 },
  { id: 'recipe_matcha_tiramisu',  name: 'Matcha Tiramisu',          coins: 26, servings: 4 },
  { id: 'recipe_honey_bento',      name: 'Honey Glaze Bento',        coins: 24, servings: 4 },
  { id: 'recipe_sunday_pasta',     name: 'Sunday Cream Pasta',       coins: 25, servings: 4 },
  { id: 'recipe_kaya_toast',       name: 'Kaya Toast Platter',       coins: 18, servings: 4 },
  { id: 'recipe_berry_tart',       name: 'Warm Berry Tart',          coins: 24, servings: 4 },
  { id: 'recipe_warm_dumplings',   name: 'Steaming Soup Dumplings',  coins: 26, servings: 4 },
];

const FALLBACK_BATH_BOMBS = [
  { id: 'bomb_sakura',    name: 'Sakura Petal Soak',  coins: 0 },
  { id: 'bomb_yuzu',      name: 'Yuzu Honey Soak',    coins: 0 },
  { id: 'bomb_lavender',  name: 'Lavender Mist Bomb', coins: 25 },
  { id: 'bomb_matcha',    name: 'Matcha Milk Soak',   coins: 25 },
  { id: 'bomb_ocean',     name: 'Ocean Mint Fizz',    coins: 30 },
  { id: 'bomb_starlight', name: 'Starlight Rose Bomb', coins: 35 },
];

function getDeskCatalogMap() {
  const live = Catalog.OFFICE_DESK_CATALOG;
  if (live && typeof live === 'object') return live;
  return FALLBACK_DESK_ITEMS_BY_SLOT;
}

function getAllValidDeskItemIds() {
  const map = getDeskCatalogMap();
  const ids = new Set(FREE_DESK_STARTER_IDS);
  for (const slot of OFFICE_DESK_SLOTS) {
    const arr = Array.isArray(map[slot]) ? map[slot] : (FALLBACK_DESK_ITEMS_BY_SLOT[slot] || []);
    for (const item of arr) {
      if (item && typeof item.id === 'string') ids.add(item.id);
    }
  }
  return ids;
}

function findDeskItem(slot, itemId) {
  if (!OFFICE_DESK_SLOTS.includes(slot)) return null;
  const map = getDeskCatalogMap();
  const list = Array.isArray(map[slot]) ? map[slot] : (FALLBACK_DESK_ITEMS_BY_SLOT[slot] || []);
  return list.find((i) => i && i.id === itemId) || null;
}

function getGardenFlowersList() {
  return Array.isArray(Catalog.GARDEN_FLOWERS) && Catalog.GARDEN_FLOWERS.length > 0
    ? Catalog.GARDEN_FLOWERS
    : FALLBACK_GARDEN_FLOWERS;
}

function findGardenFlower(flowerId) {
  return getGardenFlowersList().find((f) => f && f.id === flowerId) || null;
}

function getKitchenRecipesList() {
  return Array.isArray(Catalog.KITCHEN_RECIPES) && Catalog.KITCHEN_RECIPES.length > 0
    ? Catalog.KITCHEN_RECIPES
    : FALLBACK_KITCHEN_RECIPES;
}

function findKitchenRecipe(recipeId) {
  return getKitchenRecipesList().find((r) => r && r.id === recipeId) || null;
}

function getBathBombsList() {
  return Array.isArray(Catalog.BATH_BOMBS) && Catalog.BATH_BOMBS.length > 0
    ? Catalog.BATH_BOMBS
    : FALLBACK_BATH_BOMBS;
}

function findBathBomb(bombId) {
  return getBathBombsList().find((b) => b && b.id === bombId) || null;
}

function getAllKnownRoomDefaults() {
  const byId = new Map();
  for (const room of ROOMS_CATALOG) {
    byId.set(room.id, room);
  }
  for (const id of ALL_HOUSE_ROOM_IDS) {
    if (!byId.has(id) && FALLBACK_ROOM_DEFAULTS[id]) {
      byId.set(id, FALLBACK_ROOM_DEFAULTS[id]);
    }
  }
  return ALL_HOUSE_ROOM_IDS.map((id) => byId.get(id)).filter(Boolean);
}

function getAllKnownSpotIds() {
  return [...new Set([...ROOM_SPOTS.map((s) => s.id), ...FALLBACK_NEW_SPOT_IDS])];
}

export function computeGardenStage(pts) {
  const v = Math.max(0, Math.min(100, Math.floor(Number(pts) || 0)));
  if (v >= 100) return 3;
  if (v >= 66) return 2;
  if (v >= 33) return 1;
  return 0;
}

export function createDefaultHouseState() {
  const plots = Array.from({ length: 6 }, (_, idx) => ({
    id: `plot_${idx}`,
    seedId: idx === 0 ? 'flower_tulip' : null,
    plantedAt: idx === 0 ? 1 : 0,
    stage: idx === 0 ? 1 : 0,
    growthPts: idx === 0 ? 40 : 0,
    lastWateredAt: 0,
    lastWateredBy: '',
    partnerWateredAt: 0,
    bloomCount: 0,
    updatedAt: 0,
  }));

  return {
    living: {
      tv: {
        videoId: '',
        title: '',
        playing: false,
        positionSec: 0,
        updatedAt: 0,
        updatedBy: 'you',
        queue: [],
      },
      fireplaceOn: true,
      cinemaDim: false,
      blanketColor: 'cream',
      updatedAt: 0,
    },
    office: {
      desks: {
        you: { ...DEFAULT_DESK_LOOK.you },
        her: { ...DEFAULT_DESK_LOOK.her },
      },
      ownedDeskItems: [...new Set(FREE_DESK_STARTER_IDS)],
      focusTimer: {
        active: false,
        mode: 'focus',
        durationSec: 1500,
        endsAt: 0,
        startedBy: 'you',
        completedCount: 0,
        lastCompletedEndsAt: 0,
        updatedAt: 0,
      },
    },
    garden: {
      plots,
      seedInventory: {
        flower_tulip: 2,
        flower_sunflower: 1,
        flower_lavender: 1,
      },
      bouquets: {
        living: 'flower_tulip',
      },
      pressedFlowers: [],
      harvestedCount: 0,
    },
    kitchen: {
      counterDish: null,
      fridgeNotes: [
        {
          id: 'note_welcome',
          text: 'Pick up fresh strawberries for Sunday pancakes!',
          author: 'her',
          color: 'butter',
          done: false,
          ts: 1,
        },
      ],
      cookedRecipes: [],
      mealsShared: 0,
      buffUntil: 0,
      updatedAt: 0,
    },
    bath: {
      activeBombId: 'bomb_sakura',
      ownedBombs: ['bomb_sakura', 'bomb_yuzu'],
      candlesOn: true,
      rubberDuckColor: 'butter',
      spaBuffUntil: 0,
      soakCount: 0,
      updatedAt: 0,
    },
  };
}

function safeNonNegInt(val, fallback = 0) {
  return val !== null && val !== undefined && val !== '' && Number.isFinite(Number(val)) && Number(val) >= 0
    ? Math.floor(Number(val))
    : fallback;
}

function cleanHouseText(raw, maxLen = 80) {
  return String(raw ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeHouseState(rawHouse) {
  const base = createDefaultHouseState();
  if (!rawHouse || typeof rawHouse !== 'object') return base;

  const validDeskIds = getAllValidDeskItemIds();
  const validFlowerIds = new Set(getGardenFlowersList().map((f) => f.id));
  const validRecipeIds = new Set(getKitchenRecipesList().map((r) => r.id));
  const validBombIds = new Set(getBathBombsList().map((b) => b.id));
  const houseRoomSet = new Set(ALL_HOUSE_ROOM_IDS);

  // 1. Living Room
  const rl = rawHouse.living && typeof rawHouse.living === 'object' ? rawHouse.living : {};
  const rtv = rl.tv && typeof rl.tv === 'object' ? rl.tv : {};
  const rawVid = typeof rtv.videoId === 'string' ? rtv.videoId.trim() : '';
  const cleanQueue = Array.isArray(rtv.queue)
    ? rtv.queue
        .filter((q) => q && typeof q === 'object' && typeof q.videoId === 'string' && YOUTUBE_ID_RE.test(q.videoId.trim()))
        .slice(0, 12)
        .map((q, idx) => ({
          id: typeof q.id === 'string' && q.id.trim() ? q.id.trim().slice(0, 40) : `q_${idx}_${q.videoId.trim()}`,
          videoId: q.videoId.trim(),
          title: cleanHouseText(q.title, 80) || 'Cozy Video',
          addedBy: q.addedBy === 'her' ? 'her' : 'you',
          addedAt: safeNonNegInt(q.addedAt, 0),
        }))
    : [];
  const living = {
    tv: {
      videoId: YOUTUBE_ID_RE.test(rawVid) ? rawVid : '',
      title: cleanHouseText(rtv.title, 80),
      playing: Boolean(rtv.playing) && YOUTUBE_ID_RE.test(rawVid),
      positionSec: Number.isFinite(Number(rtv.positionSec)) && Number(rtv.positionSec) >= 0
        ? Math.min(86400, Number(rtv.positionSec))
        : 0,
      updatedAt: safeNonNegInt(rtv.updatedAt, 0),
      updatedBy: rtv.updatedBy === 'her' ? 'her' : 'you',
      queue: cleanQueue,
    },
    fireplaceOn: typeof rl.fireplaceOn === 'boolean' ? rl.fireplaceOn : true,
    cinemaDim: typeof rl.cinemaDim === 'boolean' ? rl.cinemaDim : false,
    blanketColor: HOUSE_BLANKET_COLORS.includes(rl.blanketColor) ? rl.blanketColor : 'cream',
    updatedAt: safeNonNegInt(rl.updatedAt, 0),
  };

  // 2. Office Studio
  const ro = rawHouse.office && typeof rawHouse.office === 'object' ? rawHouse.office : {};
  const sanitizeDesk = (rawDesk, role) => {
    const def = DEFAULT_DESK_LOOK[role];
    const src = rawDesk && typeof rawDesk === 'object' ? rawDesk : {};
    const out = { updatedAt: safeNonNegInt(src.updatedAt, 0) };
    for (const slot of OFFICE_DESK_SLOTS) {
      const candidate = typeof src[slot] === 'string' ? src[slot].trim() : '';
      out[slot] = candidate && findDeskItem(slot, candidate) ? candidate : def[slot];
    }
    return out;
  };
  const desks = {
    you: sanitizeDesk(ro.desks?.you, 'you'),
    her: sanitizeDesk(ro.desks?.her, 'her'),
  };
  const ownedDeskItems = [...new Set([
    ...FREE_DESK_STARTER_IDS,
    ...(Array.isArray(ro.ownedDeskItems) ? ro.ownedDeskItems.filter((id) => typeof id === 'string' && validDeskIds.has(id)) : []),
    ...OFFICE_DESK_SLOTS.map((s) => desks.you[s]),
    ...OFFICE_DESK_SLOTS.map((s) => desks.her[s]),
  ])];
  const rft = ro.focusTimer && typeof ro.focusTimer === 'object' ? ro.focusTimer : {};
  const durationSec = Math.max(60, Math.min(7200, safeNonNegInt(rft.durationSec, 1500)));
  const focusTimer = {
    active: Boolean(rft.active),
    mode: rft.mode === 'break' ? 'break' : 'focus',
    durationSec,
    endsAt: safeNonNegInt(rft.endsAt, 0),
    startedBy: rft.startedBy === 'her' ? 'her' : 'you',
    completedCount: safeNonNegInt(rft.completedCount, 0),
    lastCompletedEndsAt: safeNonNegInt(rft.lastCompletedEndsAt, 0),
    updatedAt: safeNonNegInt(rft.updatedAt, 0),
  };
  const office = { desks, ownedDeskItems, focusTimer };

  // 3. Garden Nursery
  const rg = rawHouse.garden && typeof rawHouse.garden === 'object' ? rawHouse.garden : {};
  const rawPlots = Array.isArray(rg.plots) ? rg.plots : [];
  const plotById = new Map();
  for (const p of rawPlots) {
    if (p && typeof p === 'object' && typeof p.id === 'string') plotById.set(p.id, p);
  }
  const plots = Array.from({ length: 6 }, (_, idx) => {
    const id = `plot_${idx}`;
    const src = plotById.get(id) || rawPlots[idx] || null;
    if (!src || typeof src !== 'object') {
      return rawPlots.length === 0 ? { ...base.garden.plots[idx] } : {
        id,
        seedId: null,
        plantedAt: 0,
        stage: 0,
        growthPts: 0,
        lastWateredAt: 0,
        lastWateredBy: '',
        partnerWateredAt: 0,
        bloomCount: 0,
        updatedAt: 0,
      };
    }
    const seedId = typeof src.seedId === 'string' && validFlowerIds.has(src.seedId) ? src.seedId : null;
    const growthPts = seedId ? Math.min(100, safeNonNegInt(src.growthPts, 0)) : 0;
    return {
      id,
      seedId,
      plantedAt: seedId ? safeNonNegInt(src.plantedAt, 1) : 0,
      stage: seedId ? computeGardenStage(growthPts) : 0,
      growthPts,
      lastWateredAt: seedId ? safeNonNegInt(src.lastWateredAt, 0) : 0,
      lastWateredBy: seedId && (src.lastWateredBy === 'you' || src.lastWateredBy === 'her') ? src.lastWateredBy : '',
      partnerWateredAt: seedId ? safeNonNegInt(src.partnerWateredAt, 0) : 0,
      bloomCount: safeNonNegInt(src.bloomCount, 0),
      updatedAt: safeNonNegInt(src.updatedAt, 0),
    };
  });
  const seedInventory = {};
  if (rg.seedInventory && typeof rg.seedInventory === 'object') {
    for (const [k, v] of Object.entries(rg.seedInventory)) {
      if (FORBIDDEN_KEYS.has(k) || !validFlowerIds.has(k)) continue;
      const qty = safeNonNegInt(v, 0);
      if (qty > 0) seedInventory[k] = Math.min(99, qty);
    }
  } else {
    Object.assign(seedInventory, base.garden.seedInventory);
  }
  const bouquets = {};
  if (rg.bouquets && typeof rg.bouquets === 'object') {
    for (const [roomId, flowerId] of Object.entries(rg.bouquets)) {
      if (FORBIDDEN_KEYS.has(roomId) || !houseRoomSet.has(roomId)) continue;
      if (typeof flowerId === 'string' && validFlowerIds.has(flowerId)) {
        bouquets[roomId] = flowerId;
      }
    }
  } else {
    Object.assign(bouquets, base.garden.bouquets);
  }
  const pressedFlowers = Array.isArray(rg.pressedFlowers)
    ? [...new Set(rg.pressedFlowers.filter((id) => typeof id === 'string' && validFlowerIds.has(id)))]
    : [];
  const garden = {
    plots,
    seedInventory,
    bouquets,
    pressedFlowers,
    harvestedCount: safeNonNegInt(rg.harvestedCount, 0),
  };

  // 4. Kitchen
  const rk = rawHouse.kitchen && typeof rawHouse.kitchen === 'object' ? rawHouse.kitchen : {};
  let counterDish = null;
  if (rk.counterDish && typeof rk.counterDish === 'object' && validRecipeIds.has(rk.counterDish.recipeId)) {
    const servingsLeft = Math.min(4, safeNonNegInt(rk.counterDish.servingsLeft, 0));
    if (servingsLeft > 0) {
      counterDish = {
        id: typeof rk.counterDish.id === 'string' && rk.counterDish.id ? rk.counterDish.id.slice(0, 48) : `dish_${safeNonNegInt(rk.counterDish.cookedAt, 1)}`,
        recipeId: rk.counterDish.recipeId,
        cookedBy: rk.counterDish.cookedBy === 'her' ? 'her' : 'you',
        cookedAt: safeNonNegInt(rk.counterDish.cookedAt, 0),
        servingsLeft,
        eatenBy: Array.isArray(rk.counterDish.eatenBy)
          ? [...new Set(rk.counterDish.eatenBy.filter((r) => r === 'you' || r === 'her'))]
          : [],
      };
    }
  }
  const fridgeNotes = Array.isArray(rk.fridgeNotes)
    ? rk.fridgeNotes
        .filter((n) => n && typeof n === 'object' && typeof n.text === 'string' && cleanHouseText(n.text, 90))
        .slice(0, 12)
        .map((n, idx) => ({
          id: typeof n.id === 'string' && n.id.trim() ? n.id.trim().slice(0, 40) : `note_${idx}_${safeNonNegInt(n.ts, 1)}`,
          text: cleanHouseText(n.text, 90),
          author: n.author === 'her' ? 'her' : 'you',
          color: HOUSE_NOTE_COLORS.includes(n.color) ? n.color : 'butter',
          done: Boolean(n.done),
          ts: safeNonNegInt(n.ts, 0),
        }))
    : [...base.kitchen.fridgeNotes];
  const cookedRecipes = Array.isArray(rk.cookedRecipes)
    ? [...new Set(rk.cookedRecipes.filter((id) => typeof id === 'string' && validRecipeIds.has(id)))]
    : [];
  const kitchen = {
    counterDish,
    fridgeNotes,
    cookedRecipes,
    mealsShared: safeNonNegInt(rk.mealsShared, 0),
    buffUntil: safeNonNegInt(rk.buffUntil, 0),
    updatedAt: safeNonNegInt(rk.updatedAt, 0),
  };

  // 5. Spa Bath
  const rb = rawHouse.bath && typeof rawHouse.bath === 'object' ? rawHouse.bath : {};
  const ownedBombs = [...new Set([
    'bomb_sakura',
    'bomb_yuzu',
    ...(Array.isArray(rb.ownedBombs) ? rb.ownedBombs.filter((id) => typeof id === 'string' && validBombIds.has(id)) : []),
  ])];
  const activeBombId = typeof rb.activeBombId === 'string' && validBombIds.has(rb.activeBombId) && ownedBombs.includes(rb.activeBombId)
    ? rb.activeBombId
    : 'bomb_sakura';
  const bath = {
    activeBombId,
    ownedBombs,
    candlesOn: typeof rb.candlesOn === 'boolean' ? rb.candlesOn : true,
    rubberDuckColor: HOUSE_DUCK_COLORS.includes(rb.rubberDuckColor) ? rb.rubberDuckColor : 'butter',
    spaBuffUntil: safeNonNegInt(rb.spaBuffUntil, 0),
    soakCount: safeNonNegInt(rb.soakCount, 0),
    updatedAt: safeNonNegInt(rb.updatedAt, 0),
  };

  return { living, office, garden, kitchen, bath };
}

export function mergeHouseState(localHouse, incomingHouse) {
  const a = sanitizeHouseState(localHouse);
  if (!incomingHouse || typeof incomingHouse !== 'object') return a;
  const b = sanitizeHouseState(incomingHouse);

  // 1. Living Room (TV LWW by tv.updatedAt; fireplace/blanket LWW by living.updatedAt)
  const useIncTv = b.living.tv.updatedAt >= a.living.tv.updatedAt;
  const useIncLiving = b.living.updatedAt >= a.living.updatedAt;
  const living = {
    tv: cloneValue(useIncTv ? b.living.tv : a.living.tv),
    fireplaceOn: useIncLiving ? b.living.fireplaceOn : a.living.fireplaceOn,
    cinemaDim: useIncLiving ? b.living.cinemaDim : a.living.cinemaDim,
    blanketColor: useIncLiving ? b.living.blanketColor : a.living.blanketColor,
    updatedAt: Math.max(a.living.updatedAt, b.living.updatedAt),
  };

  // 2. Office (desks.you and desks.her merged INDEPENDENTLY so partners NEVER clobber each other!)
  const deskYou = b.office.desks.you.updatedAt > a.office.desks.you.updatedAt
    ? { ...b.office.desks.you }
    : (b.office.desks.you.updatedAt === a.office.desks.you.updatedAt && a.office.desks.you.updatedAt === 0
      ? { ...b.office.desks.you }
      : { ...a.office.desks.you });
  const deskHer = b.office.desks.her.updatedAt > a.office.desks.her.updatedAt
    ? { ...b.office.desks.her }
    : (b.office.desks.her.updatedAt === a.office.desks.her.updatedAt && a.office.desks.her.updatedAt === 0
      ? { ...b.office.desks.her }
      : { ...a.office.desks.her });
  const useIncTimer = b.office.focusTimer.updatedAt >= a.office.focusTimer.updatedAt;
  const timerWin = useIncTimer ? b.office.focusTimer : a.office.focusTimer;
  const office = {
    desks: { you: deskYou, her: deskHer },
    ownedDeskItems: [...new Set([...a.office.ownedDeskItems, ...b.office.ownedDeskItems])],
    focusTimer: {
      ...timerWin,
      completedCount: Math.max(a.office.focusTimer.completedCount, b.office.focusTimer.completedCount),
      lastCompletedEndsAt: Math.max(a.office.focusTimer.lastCompletedEndsAt, b.office.focusTimer.lastCompletedEndsAt),
    },
  };

  // 3. Garden (per-plot merge by updatedAt, same-ts tie takes Math.max growth/water, always Math.max bloomCount)
  const plots = Array.from({ length: 6 }, (_, idx) => {
    const pa = a.garden.plots[idx];
    const pb = b.garden.plots[idx];
    const bloomCount = Math.max(pa.bloomCount, pb.bloomCount);
    if (pb.updatedAt > pa.updatedAt) {
      return { ...pb, bloomCount };
    }
    if (pa.updatedAt > pb.updatedAt) {
      return { ...pa, bloomCount };
    }
    // Equal updatedAt tie-breaker
    if (pa.seedId && pb.seedId && pa.seedId === pb.seedId) {
      const growthPts = Math.max(pa.growthPts, pb.growthPts);
      const lastWateredAt = Math.max(pa.lastWateredAt, pb.lastWateredAt);
      const lastWateredBy = pb.lastWateredAt >= pa.lastWateredAt ? (pb.lastWateredBy || pa.lastWateredBy) : (pa.lastWateredBy || pb.lastWateredBy);
      return {
        ...pa,
        growthPts,
        stage: computeGardenStage(growthPts),
        lastWateredAt,
        lastWateredBy,
        partnerWateredAt: Math.max(pa.partnerWateredAt, pb.partnerWateredAt),
        bloomCount,
      };
    }
    const win = pb.seedId ? pb : pa;
    return { ...win, bloomCount };
  });
  const garden = {
    plots,
    seedInventory: { ...a.garden.seedInventory, ...b.garden.seedInventory },
    bouquets: { ...a.garden.bouquets, ...b.garden.bouquets },
    pressedFlowers: [...new Set([...a.garden.pressedFlowers, ...b.garden.pressedFlowers])],
    harvestedCount: Math.max(a.garden.harvestedCount, b.garden.harvestedCount),
  };

  // 4. Kitchen (same-dish servings Math.min + union eatenBy; fridgeNotes LWW + 3s brand-new note preservation)
  const useIncKitchen = b.kitchen.updatedAt >= a.kitchen.updatedAt;
  let counterDish = null;
  if (a.kitchen.counterDish && b.kitchen.counterDish && a.kitchen.counterDish.id === b.kitchen.counterDish.id) {
    const servingsLeft = Math.min(a.kitchen.counterDish.servingsLeft, b.kitchen.counterDish.servingsLeft);
    if (servingsLeft > 0) {
      counterDish = {
        ...a.kitchen.counterDish,
        servingsLeft,
        eatenBy: [...new Set([...a.kitchen.counterDish.eatenBy, ...b.kitchen.counterDish.eatenBy])],
      };
    }
  } else {
    const winDish = useIncKitchen ? b.kitchen.counterDish : a.kitchen.counterDish;
    counterDish = winDish ? cloneValue(winDish) : null;
  }

  const primaryNotes = useIncKitchen ? b.kitchen.fridgeNotes : a.kitchen.fridgeNotes;
  const secondaryNotes = useIncKitchen ? a.kitchen.fridgeNotes : b.kitchen.fridgeNotes;
  const nowMs = Date.now();
  const noteById = new Map(primaryNotes.map((n) => [n.id, cloneValue(n)]));
  for (const n of secondaryNotes) {
    if (!noteById.has(n.id) && n.ts > 0 && nowMs - n.ts <= 3000) {
      noteById.set(n.id, cloneValue(n));
    }
  }
  const fridgeNotes = [...noteById.values()]
    .sort((x, y) => Number(y.ts || 0) - Number(x.ts || 0))
    .slice(0, 12);

  const kitchen = {
    counterDish,
    fridgeNotes,
    cookedRecipes: [...new Set([...a.kitchen.cookedRecipes, ...b.kitchen.cookedRecipes])],
    mealsShared: Math.max(a.kitchen.mealsShared, b.kitchen.mealsShared),
    buffUntil: Math.max(a.kitchen.buffUntil, b.kitchen.buffUntil),
    updatedAt: Math.max(a.kitchen.updatedAt, b.kitchen.updatedAt),
  };

  // 5. Spa Bath
  const useIncBath = b.bath.updatedAt >= a.bath.updatedAt;
  const bath = {
    activeBombId: useIncBath ? b.bath.activeBombId : a.bath.activeBombId,
    ownedBombs: [...new Set([...a.bath.ownedBombs, ...b.bath.ownedBombs])],
    candlesOn: useIncBath ? b.bath.candlesOn : a.bath.candlesOn,
    rubberDuckColor: useIncBath ? b.bath.rubberDuckColor : a.bath.rubberDuckColor,
    spaBuffUntil: Math.max(a.bath.spaBuffUntil, b.bath.spaBuffUntil),
    soakCount: Math.max(a.bath.soakCount, b.bath.soakCount),
    updatedAt: Math.max(a.bath.updatedAt, b.bath.updatedAt),
  };

  return { living, office, garden, kitchen, bath };
}

const FALLBACK_CREST_TRACK_BY_DEST = {
  dest_tuscany: 'track_bossa',
  dest_beach: 'track_bossa',
  dest_seoul: 'track_matcha_lofi',
  dest_kyoto: 'track_kyoto_koto',
  dest_aurora: 'track_starlight_waltz',
  dest_maldives: 'track_seaside_uke',
  dest_santorini: 'track_seaside_uke',
  dest_paris: 'track_paris_accordion',
  dest_venice: 'track_paris_accordion',
};

const HAS_CATALOG_CREST_TRACKS = JUKEBOX_TRACKS.some(
  (t) => Array.isArray(t?.crestDestIds) && t.crestDestIds.length > 0,
);

const DEST_CREST_TRACK_MAP = new Map();
for (const dest of TRAVEL_DESTINATIONS) {
  let track = null;
  if (HAS_CATALOG_CREST_TRACKS) {
    track = JUKEBOX_TRACKS.find(
      (t) => Array.isArray(t?.crestDestIds) && t.crestDestIds.includes(dest.id),
    ) || null;
  } else {
    const fallbackId = FALLBACK_CREST_TRACK_BY_DEST[dest.id];
    if (fallbackId && VALID_TRACK_IDS.has(fallbackId)) {
      track = JUKEBOX_TRACKS.find((t) => t.id === fallbackId) || null;
    }
  }
  if (track) DEST_CREST_TRACK_MAP.set(dest.id, track);
}

// Partner benchmark scores aligned with v17 numeric starThresholds across all 22 games
export const DEFAULT_PARTNER_BENCHMARKS = {
  durian:      { herBest: 680, herLabel: 'Coconut' },
  tiles:       { herBest: 620, herLabel: '36 tiles' },
  pantry:      { herBest: 720, herLabel: '6 boxes' },
  teaMerge:    { herBest: 720, herLabel: 'Berry Scone' },
  plushieClaw: { herBest: 460, herLabel: '2 plushies' },
  pancake:     { herBest: 760, herLabel: '7 stack' },
  blockBake:   { herBest: 420, herLabel: '' },
  bobaPop:     { herBest: 480, herLabel: '' },
  bentoPack:   { herBest: 520, herLabel: '' },
  kayaToast:   { herBest: 460, herLabel: '' },
  matchaPour:  { herBest: 380, herLabel: '' },
  lanternFish: { herBest: 300, herLabel: '' },
  candySwap:   { herBest: 620, herLabel: '' },
  paperGlide:  { herBest: 380, herLabel: '' },
  acornSling:  { herBest: 680, herLabel: '' },
  citrusSlice: { herBest: 480, herLabel: '' },
  cloudHop:    { herBest: 580, herLabel: '' },
  mouseBoop:   { herBest: 520, herLabel: '' },
  memoryPair:  { herBest: 480, herLabel: '' },
  creekHop:    { herBest: 420, herLabel: '' },
  pegDrop:     { herBest: 500, herLabel: '' },
  teacupChime: { herBest: 720, herLabel: '' },
};

const ALL_FREE_CLOSET_IDS = [
  ...CLOSET_CATALOG.faces.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.hairs.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.outfits.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.hats.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.props.filter((i) => i.coins === 0).map((i) => i.id),
  'out_baker_apron',
];

const KNOWN_ROOM_DEFAULTS = getAllKnownRoomDefaults();
const ALL_FREE_WALL_IDS = [
  ...new Set([
    ...WALLPAPERS.filter((w) => w.coins === 0).map((w) => w.id),
    ...KNOWN_ROOM_DEFAULTS.map((r) => r.defaultWallId).filter((id) => VALID_WALL_IDS.has(id)),
  ]),
];
const ALL_FREE_FLOOR_IDS = [
  ...new Set([
    ...FLOORINGS.filter((f) => f.coins === 0).map((f) => f.id),
    ...KNOWN_ROOM_DEFAULTS.map((r) => r.defaultFloorId).filter((id) => VALID_FLOOR_IDS.has(id)),
  ]),
];
const ALL_FREE_SKY_IDS = [
  ...new Set([
    ...SKY_VIEWS.filter((s) => s.coins === 0).map((s) => s.id),
    ...KNOWN_ROOM_DEFAULTS.map((r) => r.defaultSkyId).filter((id) => VALID_SKY_IDS.has(id)),
  ]),
];
const ALL_FREE_PET_IDS = PETS_CATALOG.filter((p) => p.coins === 0).map((p) => p.id);
const ALL_FREE_PET_ACC_IDS = PET_ACCESSORIES.filter((a) => a.coins === 0).map((a) => a.id);
const ALL_FREE_TRACK_IDS = JUKEBOX_TRACKS.filter((t) => t.coins === 0).map((t) => t.id);

function cloneValue(val) {
  if (val === null || typeof val !== 'object') return val;
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(val);
    } catch {
      // Fallback below
    }
  }
  return JSON.parse(JSON.stringify(val));
}

function createDefaultMinigameRecord(gameId) {
  const seed = DEFAULT_PARTNER_BENCHMARKS[gameId] || { herBest: 360, herLabel: '' };
  return {
    youBest: 0,
    herBest: seed.herBest,
    youLabel: gameId === 'durian' ? 'Mangosteen' : gameId === 'teaMerge' ? 'Warm Teacup' : '',
    herLabel: seed.herLabel || '',
    bestStars: 0,
    plays: 0,
    bestCombo: 0,
    lastPlayedAt: 0,
  };
}

function createDefaultMinigames() {
  const records = {};
  for (const gameId of ALL_GAME_IDS) {
    records[gameId] = createDefaultMinigameRecord(gameId);
  }
  return {
    records,
    durianHerBest: 'Coconut',
    durianYourBest: 'Mangosteen',
    durianHerScore: DEFAULT_PARTNER_BENCHMARKS.durian.herBest,
    durianYourScore: 0,
    tilesHerBest: DEFAULT_PARTNER_BENCHMARKS.tiles.herBest,
    tilesYourBest: 0,
    pantryHerBest: DEFAULT_PARTNER_BENCHMARKS.pantry.herBest,
    pantryYourBest: 0,
    teaMergeHerBest: 'Berry Scone',
    teaMergeYourBest: 'Warm Teacup',
    teaMergeHerScore: DEFAULT_PARTNER_BENCHMARKS.teaMerge.herBest,
    teaMergeYourScore: 0,
    plushieClawHerBest: DEFAULT_PARTNER_BENCHMARKS.plushieClaw.herBest,
    plushieClawYourBest: 0,
    pancakeHerBest: DEFAULT_PARTNER_BENCHMARKS.pancake.herBest,
    pancakeYourBest: 0,
  };
}

function computeDreamJarCoinCost(jar) {
  if (!jar || typeof jar !== 'object') return 0;
  if (jar.kind === 'room' && jar.roomId && VALID_ROOM_IDS.has(jar.roomId)) {
    return Number(getRoomConfig(jar.roomId)?.unlockCoins || 0);
  }
  const spotId = VALID_SPOT_IDS.has(jar.spotId) ? jar.spotId : 'spot_window';
  const tier = Number.isInteger(jar.targetTier) ? Math.max(1, jar.targetTier) : 1;
  const cfg = getSpotTierConfig(spotId, tier);
  return Number(cfg?.cost?.coins || 60);
}

function sortAndCapVouchers(list, cap = 40) {
  if (!Array.isArray(list)) return [];
  const active = [];
  const redeemed = [];
  for (const v of list) {
    if (!v || typeof v !== 'object') continue;
    if (v.redeemed) redeemed.push(v);
    else active.push(v);
  }
  active.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  redeemed.sort((a, b) => Number(b.redeemedAt || b.createdAt || 0) - Number(a.redeemedAt || a.createdAt || 0));
  return [...active, ...redeemed].slice(0, cap);
}

function createFallbackRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export const DEFAULT_ROOM_FX = {
  bakery:  { windowOpen: false, curtainsOpen: true,  ovenOpen: false, lampOn: true, ceilingOn: true, kettleSteam: false },
  living:  { windowOpen: false, curtainsOpen: true,  drawerOpen: false, lampOn: true, ceilingOn: true, floorLampOn: true, vinylCrateFlip: false },
  kitchen: { windowOpen: false, fridgeOpen: false,   ovenOpen: false, drawerOpen: false, ceilingOn: true, underCabOn: true, sinkTapOn: false },
  office:  { windowOpen: false, curtainsOpen: true,  drawerOpen: false, lampOn: true, ceilingOn: true, easelCanvasCycle: false },
  garden:  { windowOpen: false, lanternOn: true,     spoutOn: true,   basketOpen: false, firepitOn: false },
  loft:    { windowOpen: false, curtainsOpen: true,  drawerOpen: false, lampOn: true, ceilingOn: true, nightstandOn: true, dreamCatcherSway: false },
  bath:    { windowOpen: false, cabinetOpen: false,  steamBoost: false, lampOn: true, ceilingOn: true, diffuserOn: false },
};

export function createDefaultRoomFx() {
  const out = {};
  for (const [rid, defaults] of Object.entries(DEFAULT_ROOM_FX)) {
    out[rid] = { ...defaults };
  }
  return out;
}

function sanitizeRoomFx(rawRoomFx, fallbackRoomFx = null) {
  const out = createDefaultRoomFx();
  const applySource = (src) => {
    if (!src || typeof src !== 'object') return;
    for (const [rid, val] of Object.entries(src)) {
      if (FORBIDDEN_KEYS.has(rid) || !val || typeof val !== 'object') continue;
      if (!out[rid] || typeof out[rid] !== 'object') {
        out[rid] = { ...(DEFAULT_ROOM_FX[rid] || {}) };
      }
      for (const [k, v] of Object.entries(val)) {
        if (FORBIDDEN_KEYS.has(k) || typeof v !== 'boolean') continue;
        out[rid][k] = v;
      }
    }
  };
  applySource(fallbackRoomFx);
  applySource(rawRoomFx);
  return out;
}

function mergeRoomFx(localFx, incomingFx) {
  return sanitizeRoomFx(incomingFx, localFx);
}

export function ensureRoomFxState(s, roomId) {
  if (!s || typeof s !== 'object') {
    const all = createDefaultRoomFx();
    return roomId ? (all[roomId] || { ...DEFAULT_ROOM_FX.bakery }) : all;
  }
  if (!s.ui || typeof s.ui !== 'object') {
    s.ui = createInitialUI();
  }
  if (!s.roomFx || typeof s.roomFx !== 'object') {
    s.roomFx = (s.ui.roomFx && typeof s.ui.roomFx === 'object')
      ? s.ui.roomFx
      : createDefaultRoomFx();
  }
  for (const [rid, defaults] of Object.entries(DEFAULT_ROOM_FX)) {
    if (!s.roomFx[rid] || typeof s.roomFx[rid] !== 'object') {
      s.roomFx[rid] = { ...defaults };
    } else {
      for (const [k, defVal] of Object.entries(defaults)) {
        if (typeof s.roomFx[rid][k] !== 'boolean') {
          s.roomFx[rid][k] = defVal;
        }
      }
    }
  }
  // Keep state.ui.roomFx mirrored to the exact same object reference for 100% backward compatibility
  s.ui.roomFx = s.roomFx;

  if (roomId) {
    const fallbackDefaults = DEFAULT_ROOM_FX[roomId] || DEFAULT_ROOM_FX.bakery;
    if (!s.roomFx[roomId] || typeof s.roomFx[roomId] !== 'object') {
      s.roomFx[roomId] = { ...fallbackDefaults };
    } else {
      for (const [k, defVal] of Object.entries(fallbackDefaults)) {
        if (typeof s.roomFx[roomId][k] !== 'boolean') {
          s.roomFx[roomId][k] = defVal;
        }
      }
    }
    return s.roomFx[roomId];
  }
  return s.roomFx;
}

const VALID_WEATHER_CONDITIONS = new Set(['clear', 'rain', 'snow', 'autumn', 'breeze']);
const DEFAULT_LIVING_PANTRY = {
  berries: 3,
  honey: 2,
  matcha: 2,
  flour: 3,
  herbs: 2,
  cream: 2,
};

function cleanLivingStr(val, maxLen = 80) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\x00-\x1F\x7F]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanLivingInt(val, min = 0, max = Number.MAX_SAFE_INTEGER, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function sanitizeWeatherCacheEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const condition = VALID_WEATHER_CONDITIONS.has(raw.condition) ? raw.condition : 'clear';
  const tempRaw = Number(raw.tempC);
  return {
    condition,
    label: cleanLivingStr(raw.label, 48) || 'Clear Skies',
    tempC: Number.isFinite(tempRaw) ? Math.max(-60, Math.min(60, Math.round(tempRaw))) : 21,
    city: cleanLivingStr(raw.city, 64),
    fetchedAt: cleanLivingInt(raw.fetchedAt, 0, Number.MAX_SAFE_INTEGER, 0),
  };
}

function sanitizeCarriedDrink(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const kind = cleanLivingStr(raw.kind, 32);
  if (!kind) return null;
  return {
    kind,
    label: cleanLivingStr(raw.label, 48) || kind,
    expiresAt: cleanLivingInt(raw.expiresAt, 0, Number.MAX_SAFE_INTEGER, 0),
  };
}

function sanitizeMailItem(item) {
  if (!item || typeof item !== 'object') return null;
  const id = cleanLivingStr(item.id, 64);
  if (!id) return null;
  const from = item.from === 'her' ? 'her' : 'you';
  const to = item.to === 'you' || item.to === 'her' ? item.to : (from === 'you' ? 'her' : 'you');
  return {
    id,
    from,
    to,
    title: cleanLivingStr(item.title, 80),
    body: cleanLivingStr(item.body, 500),
    sealColor: cleanLivingStr(item.sealColor, 24) || 'rose',
    giftCoins: cleanLivingInt(item.giftCoins, 0, 5000, 0),
    deliverAt: cleanLivingInt(item.deliverAt, 0, Number.MAX_SAFE_INTEGER, 0),
    createdAt: cleanLivingInt(item.createdAt, 0, Number.MAX_SAFE_INTEGER, 0),
    openedAt: cleanLivingInt(item.openedAt, 0, Number.MAX_SAFE_INTEGER, 0),
  };
}

function sanitizeLoftWish(wish) {
  if (typeof wish === 'string') {
    const clean = cleanLivingStr(wish, 140);
    return clean || null;
  }
  if (!wish || typeof wish !== 'object') return null;
  const out = {};
  for (const [k, v] of Object.entries(wish)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (typeof v === 'string') out[k] = cleanLivingStr(v, 140);
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
  }
  return Object.keys(out).length > 0 ? out : null;
}

export function createDefaultLivingHome() {
  return {
    weather: {
      enabled: false,
      mode: 'auto',
      manual: 'clear',
      cities: { you: '', her: '' },
      cache: { you: null, her: null },
    },
    mail: [],
    loft: {
      bedMadeDate: '',
      sleeping: { you: false, her: false },
      tuckedBy: { you: '', her: '' },
      wakeupNotes: { you: '', her: '' },
      wishes: [],
    },
    kitchen: {
      pantry: { ...DEFAULT_LIVING_PANTRY },
      marketRestockDate: '',
      tablePlates: { dishId: '', label: '', servingsLeft: 0, platedAt: 0 },
    },
    bakery: {
      carriedDrink: { you: null, her: null },
      morningToastDate: '',
    },
    pets: {
      bowlFood: 100,
      bowlWater: 100,
      bowlUpdatedAt: 0,
    },
    office: {
      canvasPixels: '',
    },
    polaroids: {
      pinnedIds: [],
    },
    rituals: {
      lastPlantMistDate: '',
      lastLaundryFoldDate: '',
      ritualsDoneTotal: 0,
    },
    photobooth: {
      lastStripId: '',
      pendingFrom: '',
      pendingCount: 0,
      totalStrips: 0,
    },
  };
}

function sanitizeLivingHome(raw) {
  const base = createDefaultLivingHome();
  if (!raw || typeof raw !== 'object') return base;

  const rw = raw.weather && typeof raw.weather === 'object' ? raw.weather : {};
  base.weather = {
    enabled: Boolean(rw.enabled),
    mode: rw.mode === 'manual' ? 'manual' : 'auto',
    manual: VALID_WEATHER_CONDITIONS.has(rw.manual) ? rw.manual : 'clear',
    cities: {
      you: cleanLivingStr(rw.cities?.you, 64),
      her: cleanLivingStr(rw.cities?.her, 64),
    },
    cache: {
      you: sanitizeWeatherCacheEntry(rw.cache?.you),
      her: sanitizeWeatherCacheEntry(rw.cache?.her),
    },
  };

  if (Array.isArray(raw.mail)) {
    const byId = new Map();
    for (const item of raw.mail) {
      const clean = sanitizeMailItem(item);
      if (clean && !byId.has(clean.id)) {
        byId.set(clean.id, clean);
      }
    }
    base.mail = [...byId.values()].slice(0, 30);
  }

  const rl = raw.loft && typeof raw.loft === 'object' ? raw.loft : {};
  const cleanWishes = [];
  if (Array.isArray(rl.wishes)) {
    for (const w of rl.wishes) {
      const cw = sanitizeLoftWish(w);
      if (cw !== null) cleanWishes.push(cw);
      if (cleanWishes.length >= 30) break;
    }
  }
  base.loft = {
    bedMadeDate: cleanLivingStr(rl.bedMadeDate, 16),
    sleeping: {
      you: Boolean(rl.sleeping?.you),
      her: Boolean(rl.sleeping?.her),
    },
    tuckedBy: {
      you: cleanLivingStr(rl.tuckedBy?.you, 24),
      her: cleanLivingStr(rl.tuckedBy?.her, 24),
    },
    wakeupNotes: {
      you: cleanLivingStr(rl.wakeupNotes?.you, 160),
      her: cleanLivingStr(rl.wakeupNotes?.her, 160),
    },
    wishes: cleanWishes,
  };

  const rk = raw.kitchen && typeof raw.kitchen === 'object' ? raw.kitchen : {};
  const rawPantry = rk.pantry && typeof rk.pantry === 'object' ? rk.pantry : {};
  const cleanPantry = {};
  for (const [k, defVal] of Object.entries(DEFAULT_LIVING_PANTRY)) {
    cleanPantry[k] = cleanLivingInt(rawPantry[k], 0, 99, defVal);
  }
  const rtp = rk.tablePlates && typeof rk.tablePlates === 'object' ? rk.tablePlates : {};
  base.kitchen = {
    pantry: cleanPantry,
    marketRestockDate: cleanLivingStr(rk.marketRestockDate, 16),
    tablePlates: {
      dishId: cleanLivingStr(rtp.dishId, 48),
      label: cleanLivingStr(rtp.label, 64),
      servingsLeft: cleanLivingInt(rtp.servingsLeft, 0, 12, 0),
      platedAt: cleanLivingInt(rtp.platedAt, 0, Number.MAX_SAFE_INTEGER, 0),
    },
  };

  const rb = raw.bakery && typeof raw.bakery === 'object' ? raw.bakery : {};
  base.bakery = {
    carriedDrink: {
      you: sanitizeCarriedDrink(rb.carriedDrink?.you),
      her: sanitizeCarriedDrink(rb.carriedDrink?.her),
    },
    morningToastDate: cleanLivingStr(rb.morningToastDate, 16),
  };

  const rp = raw.pets && typeof raw.pets === 'object' ? raw.pets : {};
  base.pets = {
    bowlFood: cleanLivingInt(rp.bowlFood, 0, 100, 100),
    bowlWater: cleanLivingInt(rp.bowlWater, 0, 100, 100),
    bowlUpdatedAt: cleanLivingInt(rp.bowlUpdatedAt, 0, Number.MAX_SAFE_INTEGER, 0),
  };

  const ro = raw.office && typeof raw.office === 'object' ? raw.office : {};
  const rawPixels = typeof ro.canvasPixels === 'string'
    ? ro.canvasPixels.replace(/[^0-9a-fA-F.]/g, '').slice(0, 256)
    : '';
  base.office = {
    canvasPixels: rawPixels,
  };

  const rpol = raw.polaroids && typeof raw.polaroids === 'object' ? raw.polaroids : {};
  const pinnedIds = Array.isArray(rpol.pinnedIds)
    ? [...new Set(rpol.pinnedIds.map((id) => cleanLivingStr(id, 64)).filter(Boolean))].slice(0, 3)
    : [];
  base.polaroids = { pinnedIds };

  const rrit = raw.rituals && typeof raw.rituals === 'object' ? raw.rituals : {};
  base.rituals = {
    lastPlantMistDate: cleanLivingStr(rrit.lastPlantMistDate, 16),
    lastLaundryFoldDate: cleanLivingStr(rrit.lastLaundryFoldDate, 16),
    ritualsDoneTotal: cleanLivingInt(rrit.ritualsDoneTotal, 0, Number.MAX_SAFE_INTEGER, 0),
  };

  const rpb = raw.photobooth && typeof raw.photobooth === 'object' ? raw.photobooth : {};
  base.photobooth = {
    lastStripId: cleanLivingStr(rpb.lastStripId, 64),
    pendingFrom: rpb.pendingFrom === 'you' || rpb.pendingFrom === 'her' ? rpb.pendingFrom : '',
    pendingCount: cleanLivingInt(rpb.pendingCount, 0, 12, 0),
    totalStrips: cleanLivingInt(rpb.totalStrips, 0, 12, 0),
  };

  return base;
}

function maxDateKey(a, b) {
  const sa = typeof a === 'string' ? a : '';
  const sb = typeof b === 'string' ? b : '';
  return sb > sa ? sb : sa;
}

function mergeLivingHome(localRaw, incomingRaw) {
  const loc = sanitizeLivingHome(localRaw);
  if (!incomingRaw || typeof incomingRaw !== 'object') return loc;
  const inc = sanitizeLivingHome(incomingRaw);

  const hasW = incomingRaw.weather && typeof incomingRaw.weather === 'object';
  const mergeWeatherCache = (role) => {
    const lc = loc.weather.cache[role];
    const ic = inc.weather.cache[role];
    if (!lc && !ic) return null;
    if (!ic) return lc;
    if (!lc) return ic;
    return ic.fetchedAt >= lc.fetchedAt ? ic : lc;
  };
  const weather = {
    enabled: hasW && typeof incomingRaw.weather.enabled === 'boolean' ? inc.weather.enabled : loc.weather.enabled,
    mode: hasW && typeof incomingRaw.weather.mode === 'string' ? inc.weather.mode : loc.weather.mode,
    manual: hasW && VALID_WEATHER_CONDITIONS.has(incomingRaw.weather.manual) ? inc.weather.manual : loc.weather.manual,
    cities: {
      you: hasW && incomingRaw.weather.cities && Object.prototype.hasOwnProperty.call(incomingRaw.weather.cities, 'you')
        ? inc.weather.cities.you
        : loc.weather.cities.you,
      her: hasW && incomingRaw.weather.cities && Object.prototype.hasOwnProperty.call(incomingRaw.weather.cities, 'her')
        ? inc.weather.cities.her
        : loc.weather.cities.her,
    },
    cache: {
      you: mergeWeatherCache('you'),
      her: mergeWeatherCache('her'),
    },
  };

  // Merge mail by id, keeping openedAt monotonic and capping to 30
  const mailById = new Map();
  const ingestMail = (list) => {
    for (const item of list) {
      const prev = mailById.get(item.id);
      if (!prev) {
        mailById.set(item.id, { ...item });
      } else {
        mailById.set(item.id, {
          ...prev,
          ...item,
          openedAt: Math.max(prev.openedAt || 0, item.openedAt || 0),
        });
      }
    }
  };
  ingestMail(loc.mail);
  if (Array.isArray(incomingRaw.mail)) {
    ingestMail(inc.mail);
  }
  const mail = [...mailById.values()]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 30);

  // Merge loft
  const hasL = incomingRaw.loft && typeof incomingRaw.loft === 'object';
  const wishMap = new Map();
  const ingestWishes = (list) => {
    for (const w of list) {
      const key = typeof w === 'string'
        ? `s:${w}`
        : (w && typeof w.id === 'string' && w.id ? `o:${w.id}` : `j:${JSON.stringify(w)}`);
      wishMap.set(key, typeof w === 'string' ? w : { ...w });
    }
  };
  ingestWishes(loc.loft.wishes);
  if (hasL && Array.isArray(incomingRaw.loft.wishes)) {
    ingestWishes(inc.loft.wishes);
  }
  const loft = {
    bedMadeDate: maxDateKey(loc.loft.bedMadeDate, hasL ? inc.loft.bedMadeDate : ''),
    sleeping: {
      you: hasL && incomingRaw.loft.sleeping && typeof incomingRaw.loft.sleeping.you === 'boolean'
        ? inc.loft.sleeping.you
        : loc.loft.sleeping.you,
      her: hasL && incomingRaw.loft.sleeping && typeof incomingRaw.loft.sleeping.her === 'boolean'
        ? inc.loft.sleeping.her
        : loc.loft.sleeping.her,
    },
    tuckedBy: {
      you: hasL && incomingRaw.loft.tuckedBy && Object.prototype.hasOwnProperty.call(incomingRaw.loft.tuckedBy, 'you')
        ? inc.loft.tuckedBy.you
        : loc.loft.tuckedBy.you,
      her: hasL && incomingRaw.loft.tuckedBy && Object.prototype.hasOwnProperty.call(incomingRaw.loft.tuckedBy, 'her')
        ? inc.loft.tuckedBy.her
        : loc.loft.tuckedBy.her,
    },
    wakeupNotes: {
      you: hasL && incomingRaw.loft.wakeupNotes && Object.prototype.hasOwnProperty.call(incomingRaw.loft.wakeupNotes, 'you')
        ? inc.loft.wakeupNotes.you
        : loc.loft.wakeupNotes.you,
      her: hasL && incomingRaw.loft.wakeupNotes && Object.prototype.hasOwnProperty.call(incomingRaw.loft.wakeupNotes, 'her')
        ? inc.loft.wakeupNotes.her
        : loc.loft.wakeupNotes.her,
    },
    wishes: [...wishMap.values()].slice(0, 30),
  };

  // Merge kitchen
  const hasK = incomingRaw.kitchen && typeof incomingRaw.kitchen === 'object';
  const locTp = loc.kitchen.tablePlates;
  const incTp = inc.kitchen.tablePlates;
  let mergedPlates = locTp;
  if (hasK && incomingRaw.kitchen.tablePlates && typeof incomingRaw.kitchen.tablePlates === 'object') {
    if (incTp.platedAt > locTp.platedAt) {
      mergedPlates = incTp;
    } else if (incTp.platedAt === locTp.platedAt) {
      mergedPlates = incTp.dishId === locTp.dishId
        ? { ...incTp, servingsLeft: Math.min(locTp.servingsLeft, incTp.servingsLeft) }
        : incTp;
    } else if (incTp.platedAt === 0 && !incTp.dishId) {
      mergedPlates = incTp;
    }
  }
  const kitchen = {
    pantry: hasK && incomingRaw.kitchen.pantry && typeof incomingRaw.kitchen.pantry === 'object'
      ? { ...inc.kitchen.pantry }
      : { ...loc.kitchen.pantry },
    marketRestockDate: maxDateKey(loc.kitchen.marketRestockDate, hasK ? inc.kitchen.marketRestockDate : ''),
    tablePlates: { ...mergedPlates },
  };

  // Merge bakery
  const hasB = incomingRaw.bakery && typeof incomingRaw.bakery === 'object';
  const bakery = {
    carriedDrink: {
      you: hasB && incomingRaw.bakery.carriedDrink && Object.prototype.hasOwnProperty.call(incomingRaw.bakery.carriedDrink, 'you')
        ? inc.bakery.carriedDrink.you
        : loc.bakery.carriedDrink.you,
      her: hasB && incomingRaw.bakery.carriedDrink && Object.prototype.hasOwnProperty.call(incomingRaw.bakery.carriedDrink, 'her')
        ? inc.bakery.carriedDrink.her
        : loc.bakery.carriedDrink.her,
    },
    morningToastDate: maxDateKey(loc.bakery.morningToastDate, hasB ? inc.bakery.morningToastDate : ''),
  };

  // Merge pets bowls by bowlUpdatedAt
  const hasP = incomingRaw.pets && typeof incomingRaw.pets === 'object';
  let pets = { ...loc.pets };
  if (hasP) {
    if (inc.pets.bowlUpdatedAt > loc.pets.bowlUpdatedAt) {
      pets = { ...inc.pets };
    } else if (inc.pets.bowlUpdatedAt === loc.pets.bowlUpdatedAt) {
      pets = {
        bowlFood: Math.max(loc.pets.bowlFood, inc.pets.bowlFood),
        bowlWater: Math.max(loc.pets.bowlWater, inc.pets.bowlWater),
        bowlUpdatedAt: loc.pets.bowlUpdatedAt,
      };
    }
  }

  // Merge office gouache canvas
  const hasO = incomingRaw.office && typeof incomingRaw.office === 'object';
  const office = {
    canvasPixels: hasO && typeof incomingRaw.office.canvasPixels === 'string'
      ? inc.office.canvasPixels
      : loc.office.canvasPixels,
  };

  // Merge pinned polaroids
  const hasPol = incomingRaw.polaroids && typeof incomingRaw.polaroids === 'object';
  const polaroids = {
    pinnedIds: hasPol && Array.isArray(incomingRaw.polaroids.pinnedIds)
      ? [...inc.polaroids.pinnedIds]
      : [...loc.polaroids.pinnedIds],
  };

  // Merge rituals monotonically
  const hasR = incomingRaw.rituals && typeof incomingRaw.rituals === 'object';
  const rituals = {
    lastPlantMistDate: maxDateKey(loc.rituals.lastPlantMistDate, hasR ? inc.rituals.lastPlantMistDate : ''),
    lastLaundryFoldDate: maxDateKey(loc.rituals.lastLaundryFoldDate, hasR ? inc.rituals.lastLaundryFoldDate : ''),
    ritualsDoneTotal: Math.max(loc.rituals.ritualsDoneTotal, hasR ? inc.rituals.ritualsDoneTotal : 0),
  };

  const hasPb = incomingRaw.photobooth && typeof incomingRaw.photobooth === 'object';
  const photobooth = hasPb ? { ...inc.photobooth } : { ...loc.photobooth };

  return {
    weather,
    mail,
    loft,
    kitchen,
    bakery,
    pets,
    office,
    polaroids,
    rituals,
    photobooth,
  };
}

export function ensureLivingHomeState(state) {
  if (!state || typeof state !== 'object') {
    return createDefaultLivingHome();
  }
  const clean = sanitizeLivingHome(state.livingHome);
  if (!state.livingHome || typeof state.livingHome !== 'object') {
    state.livingHome = clean;
  } else {
    state.livingHome.weather = clean.weather;
    state.livingHome.mail = clean.mail;
    state.livingHome.loft = clean.loft;
    state.livingHome.kitchen = clean.kitchen;
    state.livingHome.bakery = clean.bakery;
    state.livingHome.pets = clean.pets;
    state.livingHome.office = clean.office;
    state.livingHome.polaroids = clean.polaroids;
    state.livingHome.rituals = clean.rituals;
    state.livingHome.photobooth = clean.photobooth;
  }
  return state.livingHome;
}

export function createInitialUI() {
  return {
    activeDrawer: null,      // null | 'play' | 'decor' | 'closet' | 'pets' | 'rewards' | 'coop'
    decorSubTab: 'spots',    // 'spots' | 'walls' | 'floors' | 'skies'
    decorFilter: 'all',      // 'all' | spotId
    selectedSpotId: null,
    closetWho: 'you',        // 'you' | 'her'
    closetCategory: 'hats',  // 'hats' | 'outfits' | 'props' | 'hairs'
    rewardsTab: 'coupons',   // 'coupons' | 'gifts' | 'jukebox' | 'scrapbook'
    selectedTreatId: 'warm_matcha',
    draftNote: '',
    draftChat: '',
    jarPopoverOpen: false,
    mobileStudioOpen: false,
    roomUnlockModal: null,   // null | roomId
    roomCodeEditing: false,
    playPhase: 'menu',       // 'menu' | 'playing' | 'reward'
    activeGameId: null,
    activeGameCoop: null,    // null | { enabled, role, seed, partnerName, gameId }
    pendingInvite: null,     // null | { inviteId, gameId, gameName, fromRole, fromName, seed }
    waitingInvite: null,     // null | { inviteId, gameId, gameName, seed }
    gameProgress: null,
    pendingReward: null,
    preview: null,           // null | { type: 'decor'|'wall'|'floor'|'sky'|'closet'|'pet'|'petAcc', ... }
    justUpgradedSpot: null,
    avatarReactions: {
      you: { expression: 'idle', speechText: '', anim: '' },
      her: { expression: 'idle', speechText: '', anim: '' },
    },
    polaroidModal: null,     // null | { polaroid, isNewMilestone: boolean }
    netStatus: {
      mode: 'local',
      partnerOnline: false,
      peerCount: 1,
      roomCode: '',
    },
    guidebookOpen: false,
    guidebookTab: 'walk',
    settingsOpen: false,
    welcomeStep: 1,
    tourStep: 0,
    expressionFanOpen: false,
    expressionFanTab: 'emotes',
    sketchbookCollapsed: true,
    hairStyleFilter: 'all',
    questionJarOpen: false,
    calendarOpen: false,
    spinnerOpen: false,
    travelModalOpen: false,
    travelTab: 'trips',
    roomFx: createDefaultRoomFx(),
  };
}

export function createDefaultState() {
  const spots = {};
  for (const spotId of getAllKnownSpotIds()) {
    spots[spotId] = { unlockedTier: 0, activeTier: 0, tier: 0 };
  }

  const roomStyles = {};
  for (const room of getAllKnownRoomDefaults()) {
    roomStyles[room.id] = {
      wallId: VALID_WALL_IDS.has(room.defaultWallId) ? room.defaultWallId : (ALL_FREE_WALL_IDS[0] || 'wall_warm_plaster'),
      floorId: VALID_FLOOR_IDS.has(room.defaultFloorId) ? room.defaultFloorId : (ALL_FREE_FLOOR_IDS[0] || 'floor_honey_oak'),
      skyId: VALID_SKY_IDS.has(room.defaultSkyId) ? room.defaultSkyId : (ALL_FREE_SKY_IDS[0] || 'sky_meadow'),
    };
  }

  const petNames = {};
  const petAccessories = {};
  for (const pet of PETS_CATALOG) {
    petNames[pet.id] = pet.defaultName;
    petAccessories[pet.id] = 'pacc_none';
  }

  const defaultRoomFx = createDefaultRoomFx();
  const initialUi = createInitialUI();
  initialUi.roomFx = defaultRoomFx;

  return {
    version: 3,
    activePov: 'you',
    playerName: '',
    partnerName: 'Maya',
    onboarding: {
      completed: false,
      tourCompleted: false,
      seenGameGuides: {},
    },
    roomCode: createFallbackRoomCode(),
    botEnabled: true,
    partnerBotEnabled: true,
    formatPref: 'auto',
    lighting: 'day',
    autoLighting: true,
    roomDim: false,
    roomFx: defaultRoomFx,
    livingHome: createDefaultLivingHome(),
    settings: {
      sfxVolume: 0.85,
      musicVolume: 0.7,
      sfxVol: 0.85,
      musicVol: 0.7,
      reducedMotion: false,
      powerMode: 'auto',
      hapticsEnabled: true,
      voiceNoiseCancel: true,
      deckUltra: 'auto',
      deckHints: true,
    },
    cozyDays: 1,
    restedBonusGames: 0,
    lastVisitDateKey: '',
    coins: ECONOMY_CONFIG.starterCoins,
    materials: {
      berries: ECONOMY_CONFIG.starterMaterials.berries,
      yarn: ECONOMY_CONFIG.starterMaterials.yarn,
      oak: ECONOMY_CONFIG.starterMaterials.oak,
    },
    activeRoomId: 'bakery',
    unlockedRooms: [...ALL_HOUSE_ROOM_IDS],
    house: createDefaultHouseState(),
    travel: {
      activeDestId: null,
      expiresAt: 0,
      startedAt: 0,
      startedBy: 'you',
      stamps: [],
      tripCount: 0,
      visits: {},
      claimedBucket: [],
      claimedCitySets: [],
      photoCount: 0,
      updatedAt: 0,
    },
    coupleRank: {
      xp: 0,
      claimedLevels: [],
    },
    favoriteGames: [],
    roomStyles,
    ownedWalls: [...new Set(ALL_FREE_WALL_IDS)],
    ownedFloors: [...new Set(ALL_FREE_FLOOR_IDS)],
    ownedSkies: [...new Set(ALL_FREE_SKY_IDS)],
    spots,
    activeSceneSpotId: 'spot_lounge',
    dreamJar: {
      kind: 'spot',
      roomId: null,
      spotId: 'spot_window',
      targetTier: 1,
      coinCost: computeDreamJarCoinCost({ kind: 'spot', spotId: 'spot_window', targetTier: 1 }),
      youCoins: 0,
      herCoins: 20,
      materialsAdded: { berries: 0, yarn: 0, oak: 0 },
    },
    avatars: {
      you: {
        style: 'masculine',
        skin: 'warm',
        hairColor: 'espresso',
        hair: 'hair_curtain_flow',
        face: 'face_cozy_smile',
        outfit: 'out_cream_knit',
        hat: 'hat_none',
        prop: 'prop_warm_matcha',
      },
      her: {
        style: 'feminine',
        skin: 'peach',
        hairColor: 'chestnut',
        hair: 'hair_wavy_bob',
        face: 'face_sparkle_eyes',
        outfit: 'out_baker_apron',
        hat: 'hat_strawberry_clip',
        prop: 'prop_croissant',
      },
    },
    ownedCloset: [...new Set(ALL_FREE_CLOSET_IDS)],
    moods: {
      you: { id: 'cozy', note: '', updatedAt: 0 },
      her: { id: 'cozy', note: '', updatedAt: 0 },
    },
    questionJar: {
      dateKey: '',
      dayKey: '',
      promptId: '',
      answers: { you: '', her: '' },
      botRepliedRole: null,
      revealed: false,
      rewardClaimed: false,
      history: [],
    },
    calendar: {
      startDate: '',
      anniversaryDate: '',
      label: 'Together Since',
      milestones: [{ id: 'ms_date', title: 'Next Date Night', date: '', recurring: false }],
    },
    spinnerWheel: {
      preset: 'food',
      slices: ['Ramen', 'Sushi', 'Korean BBQ', 'Hotpot', 'Cafe Pasta', 'Street Tacos'],
      rotation: 0,
      lastWinner: '',
    },
    spinner: {
      presetId: 'eat',
      slices: ['Ramen', 'Sushi', 'Korean BBQ', 'Hotpot', 'Cafe Pasta', 'Street Tacos'],
      lastWinner: '',
      spunBy: '',
    },
    arcadeMeta: {
      stars: {},
      bestScores: {},
      totalStars: 0,
      dailyQuests: {
        dateKey: '',
        dayKey: '',
        quests: [],
        counts: {},
        claimedParcel: false,
      },
      claimedStarMilestones: [],
      claimedMilestones: [],
      harmonyPoints: 0,
      cozyDays: 1,
      lastVisitDay: '',
      restedBonusGames: 0,
      pondLog: [],
      latteStamps: [],
      crumbStamps: 0,
      capsuleCranks: 0,
      weeklyStamps: {
        weekKey: '',
        days: [],
        claimedChest: false,
      },
      dailyDuets: {
        dateKey: '',
        ids: [],
      },
    },
    pets: {
      activeId: 'pet_cat',
      activeIds: ['pet_cat'],
      owned: [...new Set(ALL_FREE_PET_IDS)],
      names: { ...petNames },
      accessories: { ...petAccessories },
    },
    activePetId: 'pet_cat',
    ownedPets: [...new Set(ALL_FREE_PET_IDS)],
    petNames,
    petAccessories,
    ownedPetAccessories: [...new Set(ALL_FREE_PET_ACC_IDS)],
    petCare: {
      hunger: 82,
      affection: 78,
      lastFedAt: 0,
      lastPetAt: 0,
      mood: 'happy',
    },
    jukebox: {
      activeTrackId: 'track_lullaby',
      unlockedTracks: [...new Set(ALL_FREE_TRACK_IDS)],
      playedBy: 'her',
      explicitQuiet: false,
    },
    ownedTracks: [...new Set(ALL_FREE_TRACK_IDS)],
    activeTrackId: 'track_lullaby',
    vouchers: [],
    ownedPlushies: [],
    counterGift: null,
    partnerTrace: {
      from: 'her',
      treatId: 'warm_matcha',
      note: 'Saved you a warm matcha!',
      timestamp: 'Earlier today',
      unread: true,
    },
    scrapbook: [
      {
        id: 'pol_move_in',
        roomId: 'bakery',
        spotId: 'spot_window',
        tier: 0,
        title: 'Move-In Day!',
        caption: 'Morning sunbeams in our new nook',
        dateLabel: 'Day 1',
        lighting: 'day',
    roomDim: false,
      },
    ],
    chatLog: [
      {
        id: 'chat_welcome',
        from: 'her',
        name: 'Maya',
        kind: 'chat',
        text: 'Pull up a stool! Tap the floor or press WASD to walk around.',
        timeLabel: 'Now',
      },
    ],
    minigames: createDefaultMinigames(),
    demoScenarioIndex: 0,
    ui: initialUi,
  };
}

function sanitizeLoadedState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const rawPlayerName = (typeof raw.playerName === 'string' && raw.playerName.trim())
    ? raw.playerName
    : (typeof raw.youName === 'string' && raw.youName.trim() ? raw.youName : '');
  const cleanPlayerName = rawPlayerName ? rawPlayerName.trim().slice(0, 18) : '';
  const isLegacySave = !Number.isInteger(raw.version) || raw.version < 3;
  const onboardingCompleted = isLegacySave
    ? Boolean(raw.onboarding?.completed || cleanPlayerName)
    : Boolean(raw.onboarding?.completed);

  const merged = {
    ...base,
    version: 3,
    activePov: raw.activePov === 'her' ? 'her' : 'you',
    playerName: cleanPlayerName,
    partnerName: typeof raw.partnerName === 'string' && raw.partnerName.trim()
      ? raw.partnerName.trim().slice(0, 18)
      : base.partnerName,
    onboarding: {
      completed: onboardingCompleted,
      tourCompleted: Boolean(raw.onboarding?.tourCompleted),
      seenGameGuides: raw.onboarding?.seenGameGuides && typeof raw.onboarding.seenGameGuides === 'object'
        ? { ...raw.onboarding.seenGameGuides }
        : {},
    },
    roomCode: typeof raw.roomCode === 'string' && /^[A-Z0-9]{4,8}$/i.test(raw.roomCode.trim())
      ? raw.roomCode.trim().toUpperCase()
      : base.roomCode,
    botEnabled: typeof raw.partnerBotEnabled === 'boolean'
      ? raw.partnerBotEnabled
      : typeof raw.botEnabled === 'boolean'
        ? raw.botEnabled
        : base.botEnabled,
    partnerBotEnabled: typeof raw.partnerBotEnabled === 'boolean'
      ? raw.partnerBotEnabled
      : typeof raw.botEnabled === 'boolean'
        ? raw.botEnabled
        : base.partnerBotEnabled,
    formatPref: FORMAT_MODES.includes(raw.formatPref) ? raw.formatPref : 'auto',
    lighting: LIGHTING_CYCLE.includes(raw.lighting) ? raw.lighting : 'day',
    autoLighting: typeof raw.autoLighting === 'boolean' ? raw.autoLighting : true,
    roomDim: Boolean(raw.roomDim),
    roomFx: sanitizeRoomFx(raw.roomFx || raw.ui?.roomFx),
    livingHome: sanitizeLivingHome(raw.livingHome),
    settings: {
      sfxVolume: Number.isFinite(raw.settings?.sfxVolume ?? raw.settings?.sfxVol)
        ? Math.max(0, Math.min(1, raw.settings.sfxVolume ?? raw.settings.sfxVol))
        : base.settings.sfxVolume,
      musicVolume: Number.isFinite(raw.settings?.musicVolume ?? raw.settings?.musicVol)
        ? Math.max(0, Math.min(1, raw.settings.musicVolume ?? raw.settings.musicVol))
        : base.settings.musicVolume,
      sfxVol: Number.isFinite(raw.settings?.sfxVolume ?? raw.settings?.sfxVol)
        ? Math.max(0, Math.min(1, raw.settings.sfxVolume ?? raw.settings.sfxVol))
        : base.settings.sfxVol,
      musicVol: Number.isFinite(raw.settings?.musicVolume ?? raw.settings?.musicVol)
        ? Math.max(0, Math.min(1, raw.settings.musicVolume ?? raw.settings.musicVol))
        : base.settings.musicVol,
      reducedMotion: typeof raw.settings?.reducedMotion === 'boolean' ? raw.settings.reducedMotion : base.settings.reducedMotion,
      powerMode: ['auto', 'balanced', 'saver'].includes(raw.settings?.powerMode) ? raw.settings.powerMode : base.settings.powerMode,
      hapticsEnabled: typeof raw.settings?.hapticsEnabled === 'boolean' ? raw.settings.hapticsEnabled : base.settings.hapticsEnabled,
      voiceNoiseCancel: typeof raw.settings?.voiceNoiseCancel === 'boolean' ? raw.settings.voiceNoiseCancel : true,
      deckUltra: ['auto', 'on', 'off'].includes(raw.settings?.deckUltra) ? raw.settings.deckUltra : 'auto',
      deckHints: typeof raw.settings?.deckHints === 'boolean' ? raw.settings.deckHints : true,
    },
    cozyDays: Number.isFinite(raw.cozyDays) && raw.cozyDays >= 1 ? Math.floor(raw.cozyDays) : base.cozyDays,
    restedBonusGames: Number.isFinite(raw.restedBonusGames) && raw.restedBonusGames >= 0 ? Math.floor(raw.restedBonusGames) : base.restedBonusGames,
    lastVisitDateKey: typeof raw.lastVisitDateKey === 'string' ? raw.lastVisitDateKey : '',
    coins: Number.isFinite(raw.coins) && raw.coins >= 0 ? Math.floor(raw.coins) : base.coins,
    materials: {
      berries: Number.isFinite(raw.materials?.berries) ? Math.max(0, Math.floor(raw.materials.berries)) : base.materials.berries,
      yarn:    Number.isFinite(raw.materials?.yarn)    ? Math.max(0, Math.floor(raw.materials.yarn))    : base.materials.yarn,
      oak:     Number.isFinite(raw.materials?.oak)     ? Math.max(0, Math.floor(raw.materials.oak))     : base.materials.oak,
    },
    demoScenarioIndex: Number.isInteger(raw.demoScenarioIndex) ? ((raw.demoScenarioIndex % 4) + 4) % 4 : 0,
  };

  // Couple Cozy Rank & Favorite Mini-Games (preserved cleanly across load/import/sync)
  const rawRank = raw.coupleRank && typeof raw.coupleRank === 'object' ? raw.coupleRank : {};
  const rawClaimedLevels = Array.isArray(rawRank.claimedLevels) ? rawRank.claimedLevels : [];
  merged.coupleRank = {
    xp: Number.isFinite(Number(rawRank.xp)) && Number(rawRank.xp) >= 0 ? Math.floor(Number(rawRank.xp)) : 0,
    claimedLevels: [...new Set(
      rawClaimedLevels
        .map((lv) => Math.floor(Number(lv)))
        .filter((lv) => Number.isInteger(lv) && lv >= 2 && lv <= 20),
    )].sort((a, b) => a - b),
  };

  merged.favoriteGames = Array.isArray(raw.favoriteGames)
    ? [...new Set(raw.favoriteGames.filter((id) => typeof id === 'string' && VALID_GAME_IDS.has(id)))].slice(0, 12)
    : [];

  // All 7 house rooms are unlocked immediately for couples
  const unlockedRooms = Array.isArray(raw.unlockedRooms)
    ? [...new Set([...ALL_HOUSE_ROOM_IDS, ...raw.unlockedRooms.filter((id) => VALID_ROOM_IDS.has(id))])]
    : [...ALL_HOUSE_ROOM_IDS];
  merged.unlockedRooms = unlockedRooms;
  merged.activeRoomId = VALID_ROOM_IDS.has(raw.activeRoomId) && unlockedRooms.includes(raw.activeRoomId)
    ? raw.activeRoomId
    : 'bakery';

  // Full 7-room house interactive state
  merged.house = sanitizeHouseState(raw.house);

  // Room styles across all 7 rooms
  merged.roomStyles = { ...base.roomStyles };
  if (raw.roomStyles && typeof raw.roomStyles === 'object') {
    for (const room of getAllKnownRoomDefaults()) {
      const savedStyle = raw.roomStyles[room.id];
      const baseStyle = base.roomStyles[room.id];
      if (savedStyle && typeof savedStyle === 'object') {
        merged.roomStyles[room.id] = {
          wallId: VALID_WALL_IDS.has(savedStyle.wallId) ? savedStyle.wallId : baseStyle.wallId,
          floorId: VALID_FLOOR_IDS.has(savedStyle.floorId) ? savedStyle.floorId : baseStyle.floorId,
          skyId: VALID_SKY_IDS.has(savedStyle.skyId) ? savedStyle.skyId : baseStyle.skyId,
        };
      }
    }
  }

  merged.ownedWalls = Array.isArray(raw.ownedWalls)
    ? [...new Set([...ALL_FREE_WALL_IDS, ...raw.ownedWalls.filter((id) => VALID_WALL_IDS.has(id))])]
    : base.ownedWalls;
  merged.ownedFloors = Array.isArray(raw.ownedFloors)
    ? [...new Set([...ALL_FREE_FLOOR_IDS, ...raw.ownedFloors.filter((id) => VALID_FLOOR_IDS.has(id))])]
    : base.ownedFloors;
  merged.ownedSkies = Array.isArray(raw.ownedSkies)
    ? [...new Set([...ALL_FREE_SKY_IDS, ...raw.ownedSkies.filter((id) => VALID_SKY_IDS.has(id))])]
    : base.ownedSkies;

  // Spots across all 7 rooms (12 classic + 12 new house spots)
  const spotCatalogById = new Map(ROOM_SPOTS.map((s) => [s.id, s]));
  merged.spots = {};
  for (const spotId of getAllKnownSpotIds()) {
    const saved = raw.spots?.[spotId];
    const catalogSpot = spotCatalogById.get(spotId);
    const maxTier = catalogSpot && Array.isArray(catalogSpot.tiers) ? catalogSpot.tiers.length - 1 : 3;
    const unlockedTier = Number.isInteger(saved?.unlockedTier)
      ? Math.max(0, Math.min(maxTier, saved.unlockedTier))
      : 0;
    const activeTier = Number.isInteger(saved?.activeTier)
      ? Math.max(0, Math.min(unlockedTier, saved.activeTier))
      : unlockedTier;
    merged.spots[spotId] = { unlockedTier, activeTier, tier: activeTier };
  }

  const activeRoomMeta = ROOMS_CATALOG.find((r) => r.id === merged.activeRoomId)
    || FALLBACK_ROOM_DEFAULTS[merged.activeRoomId]
    || getRoomConfig('bakery');
  const activeRoomSpotIds = Array.isArray(activeRoomMeta.spots)
    ? activeRoomMeta.spots.map((s) => s.id)
    : (Array.isArray(activeRoomMeta.spotIds) ? activeRoomMeta.spotIds : []);
  merged.activeSceneSpotId = activeRoomSpotIds.includes(raw.activeSceneSpotId)
    ? raw.activeSceneSpotId
    : (activeRoomMeta.defaultSceneSpotId || 'spot_lounge');

  // Dream Jar (spot goals; legacy room jars auto-refund coins/materials and repin to next spot!)
  if (raw.dreamJar && typeof raw.dreamJar === 'object') {
    const isLegacyRoomJar = raw.dreamJar.kind === 'room';
    if (isLegacyRoomJar) {
      const refundYou = Number.isFinite(raw.dreamJar.youCoins) ? Math.max(0, Math.floor(raw.dreamJar.youCoins)) : 0;
      const refundHer = Number.isFinite(raw.dreamJar.herCoins) ? Math.max(0, Math.floor(raw.dreamJar.herCoins)) : 0;
      const totalRefund = refundYou + refundHer;
      if (totalRefund > 0) {
        merged.coins += totalRefund;
      }
      if (raw.dreamJar.materialsAdded && typeof raw.dreamJar.materialsAdded === 'object') {
        for (const key of ['berries', 'yarn', 'oak']) {
          const added = Number.isFinite(raw.dreamJar.materialsAdded[key]) ? Math.max(0, Math.floor(raw.dreamJar.materialsAdded[key])) : 0;
          if (added > 0) merged.materials[key] = (merged.materials[key] || 0) + added;
        }
      }
      const nextGoal = findNextPinnedGoal(merged);
      const repinned = nextGoal
        ? {
            kind: 'spot',
            roomId: null,
            spotId: nextGoal.spotId,
            targetTier: nextGoal.targetTier,
            youCoins: 0,
            herCoins: 0,
            materialsAdded: { berries: 0, yarn: 0, oak: 0 },
          }
        : {
            kind: 'spot',
            roomId: null,
            spotId: 'spot_window',
            targetTier: 1,
            youCoins: 0,
            herCoins: 0,
            materialsAdded: { berries: 0, yarn: 0, oak: 0 },
          };
      repinned.coinCost = computeDreamJarCoinCost(repinned);
      merged.dreamJar = repinned;
    } else if (VALID_SPOT_IDS.has(raw.dreamJar.spotId)) {
      const sp = spotCatalogById.get(raw.dreamJar.spotId);
      const maxTier = sp && Array.isArray(sp.tiers) ? sp.tiers.length - 1 : 3;
      const unlocked = merged.spots[raw.dreamJar.spotId]?.unlockedTier ?? 0;
      const targetTier = Math.max(
        1,
        Math.min(maxTier, Number.isInteger(raw.dreamJar.targetTier) ? raw.dreamJar.targetTier : unlocked + 1),
      );
      const nextJar = {
        kind: 'spot',
        roomId: null,
        spotId: raw.dreamJar.spotId,
        targetTier,
        youCoins: Number.isFinite(raw.dreamJar.youCoins) ? Math.max(0, Math.floor(raw.dreamJar.youCoins)) : 0,
        herCoins: Number.isFinite(raw.dreamJar.herCoins) ? Math.max(0, Math.floor(raw.dreamJar.herCoins)) : 0,
        materialsAdded: {
          berries: Number.isFinite(raw.dreamJar.materialsAdded?.berries) ? Math.max(0, Math.floor(raw.dreamJar.materialsAdded.berries)) : 0,
          yarn:    Number.isFinite(raw.dreamJar.materialsAdded?.yarn)    ? Math.max(0, Math.floor(raw.dreamJar.materialsAdded.yarn))    : 0,
          oak:     Number.isFinite(raw.dreamJar.materialsAdded?.oak)     ? Math.max(0, Math.floor(raw.dreamJar.materialsAdded.oak))     : 0,
        },
      };
      nextJar.coinCost = computeDreamJarCoinCost(nextJar);
      merged.dreamJar = nextJar;
    }
  }
  merged.dreamJar.coinCost = computeDreamJarCoinCost(merged.dreamJar);

  // Avatars & Closet
  for (const who of ['you', 'her']) {
    if (raw.avatars?.[who]) {
      merged.avatars[who] = { ...base.avatars[who], ...raw.avatars[who] };
    }
    if (!merged.avatars[who].style) {
      merged.avatars[who].style = base.avatars[who].style;
    }
    if (!merged.avatars[who].face) {
      merged.avatars[who].face = base.avatars[who].face;
    }
  }
  if (Array.isArray(raw.ownedCloset)) {
    merged.ownedCloset = [
      ...new Set([
        ...ALL_FREE_CLOSET_IDS,
        ...raw.ownedCloset.filter((x) => typeof x === 'string' && VALID_CLOSET_IDS.has(x)),
      ]),
    ];
  }

  // Moods
  if (raw.moods && typeof raw.moods === 'object') {
    for (const who of ['you', 'her']) {
      if (raw.moods[who] && typeof raw.moods[who] === 'object') {
        merged.moods[who] = {
          id: typeof raw.moods[who].id === 'string' && raw.moods[who].id.trim() ? raw.moods[who].id.trim() : 'cozy',
          note: typeof raw.moods[who].note === 'string' ? raw.moods[who].note.slice(0, 80) : '',
          updatedAt: Number.isFinite(raw.moods[who].updatedAt) ? raw.moods[who].updatedAt : 0,
        };
      }
    }
  }

  // Question Jar
  if (raw.questionJar && typeof raw.questionJar === 'object') {
    const dk = typeof raw.questionJar.dateKey === 'string'
      ? raw.questionJar.dateKey
      : (typeof raw.questionJar.dayKey === 'string' ? raw.questionJar.dayKey : '');
    const botRole = raw.questionJar.botRepliedRole === 'you' || raw.questionJar.botRepliedRole === 'her'
      ? raw.questionJar.botRepliedRole
      : null;
    merged.questionJar = {
      dateKey: dk,
      dayKey: dk,
      promptId: typeof raw.questionJar.promptId === 'string' ? raw.questionJar.promptId : '',
      answers: {
        you: typeof raw.questionJar.answers?.you === 'string' ? raw.questionJar.answers.you.slice(0, 240) : '',
        her: typeof raw.questionJar.answers?.her === 'string' ? raw.questionJar.answers.her.slice(0, 240) : '',
      },
      botRepliedRole: botRole,
      revealed: Boolean(raw.questionJar.revealed),
      rewardClaimed: Boolean(raw.questionJar.rewardClaimed),
      history: Array.isArray(raw.questionJar.history) ? raw.questionJar.history.slice(0, 60) : [],
    };
  }

  // Calendar
  if (raw.calendar && typeof raw.calendar === 'object') {
    const sd = typeof raw.calendar.startDate === 'string' && raw.calendar.startDate
      ? raw.calendar.startDate
      : (typeof raw.calendar.anniversaryDate === 'string' ? raw.calendar.anniversaryDate : '');
    merged.calendar = {
      startDate: sd,
      anniversaryDate: sd,
      label: typeof raw.calendar.label === 'string' && raw.calendar.label.trim()
        ? raw.calendar.label.trim().slice(0, 32)
        : base.calendar.label,
      milestones: Array.isArray(raw.calendar.milestones) && raw.calendar.milestones.length > 0
        ? raw.calendar.milestones.slice(0, 20).map((ms, idx) => ({
            id: typeof ms?.id === 'string' && ms.id ? ms.id : `ms_${idx}`,
            title: typeof ms?.title === 'string' ? ms.title.slice(0, 44) : 'Special Day',
            date: typeof ms?.date === 'string' ? ms.date : '',
            recurring: Boolean(ms?.recurring),
          }))
        : [...base.calendar.milestones],
    };
  }

  // Spinner & spinnerWheel
  const rawWheel = raw.spinnerWheel && typeof raw.spinnerWheel === 'object' ? raw.spinnerWheel : raw.spinner;
  if (rawWheel && typeof rawWheel === 'object') {
    const cleanSlices = Array.isArray(rawWheel.slices)
      ? rawWheel.slices.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim().slice(0, 24)).slice(0, 12)
      : [];
    const slices = cleanSlices.length >= 2 ? cleanSlices : [...base.spinnerWheel.slices];
    merged.spinnerWheel = {
      preset: typeof rawWheel.preset === 'string' && rawWheel.preset ? rawWheel.preset : 'food',
      slices,
      rotation: Number.isFinite(rawWheel.rotation) ? rawWheel.rotation : 0,
      lastWinner: typeof rawWheel.lastWinner === 'string' ? rawWheel.lastWinner.slice(0, 24) : '',
    };
    merged.spinner = {
      presetId: typeof raw.spinner?.presetId === 'string' && raw.spinner.presetId ? raw.spinner.presetId : 'eat',
      slices: [...slices],
      lastWinner: merged.spinnerWheel.lastWinner,
      spunBy: raw.spinner?.spunBy === 'you' || raw.spinner?.spunBy === 'her' ? raw.spinner.spunBy : '',
    };
  }

  // Arcade Meta (canonical claimedStarMilestones + mirrored claimedMilestones, dynamic dailyQuests, weeklyStamps, dailyDuets, capsuleCranks)
  if (raw.arcadeMeta && typeof raw.arcadeMeta === 'object') {
    const am = raw.arcadeMeta;
    const cleanStars = {};
    if (am.stars && typeof am.stars === 'object') {
      for (const [k, v] of Object.entries(am.stars)) {
        if (FORBIDDEN_KEYS.has(k) || !VALID_GAME_IDS.has(k)) continue;
        if (Number.isFinite(v) && v >= 0) cleanStars[k] = Math.min(3, Math.floor(v));
      }
    }
    const cleanBest = {};
    if (am.bestScores && typeof am.bestScores === 'object') {
      for (const [k, v] of Object.entries(am.bestScores)) {
        if (FORBIDDEN_KEYS.has(k) || !VALID_GAME_IDS.has(k)) continue;
        if (Number.isFinite(v) && v >= 0) cleanBest[k] = Math.floor(v);
      }
    }
    const dq = am.dailyQuests && typeof am.dailyQuests === 'object' ? am.dailyQuests : {};
    const dqDate = typeof dq.dateKey === 'string' ? dq.dateKey : (typeof dq.dayKey === 'string' ? dq.dayKey : '');
    const cleanDqCounts = {};
    if (dq.counts && typeof dq.counts === 'object') {
      for (const [k, v] of Object.entries(dq.counts)) {
        if (FORBIDDEN_KEYS.has(k)) continue;
        if (Number.isFinite(Number(v)) && Number(v) >= 0) {
          cleanDqCounts[k] = Math.floor(Number(v));
        }
      }
    }
    const rawClaimedStars = [
      ...(Array.isArray(am.claimedStarMilestones) ? am.claimedStarMilestones : []),
      ...(Array.isArray(am.claimedMilestones) ? am.claimedMilestones : []),
    ];
    const cleanClaimedStars = [...new Set(
      rawClaimedStars
        .map((x) => Number(x))
        .filter((x) => Number.isFinite(x) && x > 0),
    )].sort((a, b) => a - b);

    const ws = am.weeklyStamps && typeof am.weeklyStamps === 'object' ? am.weeklyStamps : {};
    const cleanWeeklyDays = Array.isArray(ws.days)
      ? [...new Set(ws.days.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-7)
      : [];

    const dd = am.dailyDuets && typeof am.dailyDuets === 'object' ? am.dailyDuets : {};
    const cleanDuetIds = Array.isArray(dd.ids)
      ? [...new Set(dd.ids.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim().slice(0, 32)))].slice(0, 20)
      : [];

    merged.arcadeMeta = {
      stars: cleanStars,
      bestScores: cleanBest,
      totalStars: Object.values(cleanStars).reduce((a, b) => a + b, 0),
      dailyQuests: {
        dateKey: dqDate,
        dayKey: dqDate,
        quests: Array.isArray(dq.quests) ? dq.quests : [],
        counts: cleanDqCounts,
        claimedParcel: Boolean(dq.claimedParcel),
      },
      claimedStarMilestones: [...cleanClaimedStars],
      claimedMilestones: [...cleanClaimedStars],
      harmonyPoints: Number.isFinite(am.harmonyPoints) && am.harmonyPoints >= 0 ? Math.floor(am.harmonyPoints) : 0,
      cozyDays: Number.isFinite(am.cozyDays) && am.cozyDays >= 1 ? Math.floor(am.cozyDays) : 1,
      lastVisitDay: typeof am.lastVisitDay === 'string' ? am.lastVisitDay : '',
      restedBonusGames: Number.isFinite(am.restedBonusGames) && am.restedBonusGames >= 0 ? Math.floor(am.restedBonusGames) : 0,
      pondLog: Array.isArray(am.pondLog) ? [...new Set(am.pondLog.filter((x) => typeof x === 'string' && x.trim()))] : [],
      latteStamps: Array.isArray(am.latteStamps) ? [...new Set(am.latteStamps.filter((x) => typeof x === 'string' && x.trim()))] : [],
      crumbStamps: Number.isFinite(am.crumbStamps) && am.crumbStamps >= 0 ? Math.floor(am.crumbStamps) : 0,
      capsuleCranks: Number.isFinite(Number(am.capsuleCranks)) && Number(am.capsuleCranks) >= 0 ? Math.floor(Number(am.capsuleCranks)) : 0,
      weeklyStamps: {
        weekKey: typeof ws.weekKey === 'string' ? ws.weekKey.slice(0, 12) : '',
        days: cleanWeeklyDays,
        claimedChest: Boolean(ws.claimedChest),
      },
      dailyDuets: {
        dateKey: typeof dd.dateKey === 'string' ? dd.dateKey.slice(0, 12) : '',
        ids: cleanDuetIds,
      },
    };
  }

  // Pets & Accessories (syncs both state.pets and flat aliases, including multi-pet activeIds)
  const rawOwnedPets = Array.isArray(raw.pets?.owned) ? raw.pets.owned : raw.ownedPets;
  merged.ownedPets = Array.isArray(rawOwnedPets)
    ? [...new Set([...ALL_FREE_PET_IDS, ...rawOwnedPets.filter((id) => VALID_PET_IDS.has(id))])]
    : base.ownedPets;
  const rawActiveIds = Array.isArray(raw.pets?.activeIds) ? raw.pets.activeIds : null;
  let activeIds = rawActiveIds
    ? [...new Set(rawActiveIds.filter((id) => VALID_PET_IDS.has(id) && merged.ownedPets.includes(id)))].slice(0, 5)
    : [];
  const rawActivePet = raw.pets?.activeId || raw.activePetId;
  if (activeIds.length === 0) {
    const fallbackId = VALID_PET_IDS.has(rawActivePet) && merged.ownedPets.includes(rawActivePet)
      ? rawActivePet
      : (merged.ownedPets[0] || 'pet_cat');
    activeIds = [fallbackId];
  }
  merged.activePetId = VALID_PET_IDS.has(rawActivePet) && merged.ownedPets.includes(rawActivePet)
    ? rawActivePet
    : activeIds[0];
  const rawNames = raw.pets?.names || raw.petNames;
  if (rawNames && typeof rawNames === 'object') {
    for (const pet of PETS_CATALOG) {
      if (typeof rawNames[pet.id] === 'string' && rawNames[pet.id].trim()) {
        merged.petNames[pet.id] = rawNames[pet.id].trim().slice(0, 18);
      }
    }
  }
  merged.ownedPetAccessories = Array.isArray(raw.ownedPetAccessories)
    ? [...new Set([...ALL_FREE_PET_ACC_IDS, ...raw.ownedPetAccessories.filter((id) => VALID_PET_ACC_IDS.has(id))])]
    : base.ownedPetAccessories;
  const rawAccs = raw.pets?.accessories || raw.petAccessories;
  if (rawAccs && typeof rawAccs === 'object') {
    for (const pet of PETS_CATALOG) {
      const acc = rawAccs[pet.id];
      if (VALID_PET_ACC_IDS.has(acc) && merged.ownedPetAccessories.includes(acc)) {
        merged.petAccessories[pet.id] = acc;
      }
    }
  }
  merged.pets = {
    activeId: merged.activePetId,
    activeIds: [...activeIds],
    owned: [...merged.ownedPets],
    names: { ...merged.petNames },
    accessories: { ...merged.petAccessories },
  };
  if (raw.petCare && typeof raw.petCare === 'object') {
    merged.petCare = {
      ...base.petCare,
      hunger: Number.isFinite(raw.petCare.hunger) ? Math.max(0, Math.min(100, Math.round(raw.petCare.hunger))) : base.petCare.hunger,
      affection: Number.isFinite(raw.petCare.affection) ? Math.max(0, Math.min(100, Math.round(raw.petCare.affection))) : base.petCare.affection,
      lastFedAt: Number.isFinite(raw.petCare.lastFedAt) ? raw.petCare.lastFedAt : 0,
      lastPetAt: Number.isFinite(raw.petCare.lastPetAt) ? raw.petCare.lastPetAt : 0,
      mood: typeof raw.petCare.mood === 'string' ? raw.petCare.mood : 'happy',
    };
  }

  // Jukebox, Vouchers, Plushies, Counter Gift, Partner Trace, Scrapbook, Chat
  const rawTracks = Array.isArray(raw.jukebox?.unlockedTracks) ? raw.jukebox.unlockedTracks : raw.ownedTracks;
  merged.ownedTracks = Array.isArray(rawTracks)
    ? [...new Set([...ALL_FREE_TRACK_IDS, ...rawTracks.filter((id) => VALID_TRACK_IDS.has(id))])]
    : base.ownedTracks;
  const explicitQuiet = Boolean(raw.jukebox?.explicitQuiet);
  const rawActiveTrack = raw.jukebox?.activeTrackId || raw.activeTrackId;
  const wantsStarter = !rawActiveTrack || (rawActiveTrack === 'track_none' && !explicitQuiet);
  merged.activeTrackId = wantsStarter
    ? 'track_lullaby'
    : (VALID_TRACK_IDS.has(rawActiveTrack) && merged.ownedTracks.includes(rawActiveTrack)
      ? rawActiveTrack
      : 'track_lullaby');
  merged.jukebox = {
    activeTrackId: merged.activeTrackId,
    unlockedTracks: [...merged.ownedTracks],
    playedBy: raw.jukebox?.playedBy === 'you' ? 'you' : 'her',
    explicitQuiet: merged.activeTrackId === 'track_none' ? explicitQuiet : false,
  };

  if (Array.isArray(raw.vouchers)) {
    merged.vouchers = sortAndCapVouchers(raw.vouchers, 40);
  }
  if (Array.isArray(raw.ownedPlushies)) {
    merged.ownedPlushies = [...new Set(raw.ownedPlushies.filter((id) => VALID_PLUSH_IDS.has(id)))];
  }
  if (raw.counterGift && typeof raw.counterGift === 'object') {
    merged.counterGift = { ...raw.counterGift };
  }
  if (raw.partnerTrace && typeof raw.partnerTrace === 'object') {
    merged.partnerTrace = {
      ...base.partnerTrace,
      ...raw.partnerTrace,
      unread: Boolean(raw.partnerTrace.unread),
    };
  }
  if (Array.isArray(raw.scrapbook) && raw.scrapbook.length > 0) {
    merged.scrapbook = raw.scrapbook.slice(0, 36);
  }
  if (Array.isArray(raw.chatLog) && raw.chatLog.length > 0) {
    merged.chatLog = raw.chatLog.slice(-40);
  }

  // Unified 22-game per-partner score store hydrated from records + legacy 6 fields + arcadeMeta
  const rawMg = raw.minigames && typeof raw.minigames === 'object' ? raw.minigames : {};
  const rawRecords = rawMg.records && typeof rawMg.records === 'object' ? rawMg.records : {};
  const cleanInt = (val, fallback = 0) =>
    val !== null && val !== undefined && val !== '' && Number.isFinite(Number(val)) && Number(val) >= 0
      ? Math.floor(Number(val))
      : fallback;
  const cleanLbl = (val, fallback = '') =>
    typeof val === 'string' && val.trim() ? val.trim().slice(0, 24) : fallback;

  const hydratedRecords = {};
  for (const gameId of ALL_GAME_IDS) {
    const seed = createDefaultMinigameRecord(gameId);
    const savedRec = rawRecords[gameId] && typeof rawRecords[gameId] === 'object' ? rawRecords[gameId] : null;
    const metaBest = cleanInt(merged.arcadeMeta.bestScores?.[gameId], 0);
    const metaStars = Math.min(3, cleanInt(merged.arcadeMeta.stars?.[gameId], 0));

    let legacyYou = 0;
    let legacyHer = 0;
    let legacyYouLabel = '';
    let legacyHerLabel = '';
    if (gameId === 'durian') {
      legacyYou = cleanInt(rawMg.durianYourScore, 0);
      legacyHer = cleanInt(rawMg.durianHerScore, 0);
      legacyYouLabel = cleanLbl(rawMg.durianYourBest, '');
      legacyHerLabel = cleanLbl(rawMg.durianHerBest, '');
    } else if (gameId === 'tiles') {
      legacyYou = cleanInt(rawMg.tilesYourBest, 0);
      legacyHer = cleanInt(rawMg.tilesHerBest, 0);
    } else if (gameId === 'pantry') {
      legacyYou = cleanInt(rawMg.pantryYourBest, 0);
      legacyHer = cleanInt(rawMg.pantryHerBest, 0);
    } else if (gameId === 'teaMerge') {
      legacyYou = cleanInt(rawMg.teaMergeYourScore, 0);
      legacyHer = cleanInt(rawMg.teaMergeHerScore, 0);
      legacyYouLabel = cleanLbl(rawMg.teaMergeYourBest, '');
      legacyHerLabel = cleanLbl(rawMg.teaMergeHerBest, '');
    } else if (gameId === 'plushieClaw') {
      legacyYou = cleanInt(rawMg.plushieClawYourBest, 0);
      legacyHer = cleanInt(rawMg.plushieClawHerBest, 0);
    } else if (gameId === 'pancake') {
      legacyYou = cleanInt(rawMg.pancakeYourBest, 0);
      legacyHer = cleanInt(rawMg.pancakeHerBest, 0);
    }

    let youBest = 0;
    let herBest = seed.herBest;
    if (savedRec) {
      youBest = cleanInt(savedRec.youBest, 0);
      herBest = savedRec.herBest !== undefined && Number.isFinite(Number(savedRec.herBest)) && Number(savedRec.herBest) > 0
        ? Math.floor(Number(savedRec.herBest))
        : seed.herBest;
    } else {
      youBest = Math.max(metaBest, legacyYou);
      if (gameId === 'durian' || gameId === 'teaMerge') {
        herBest = Math.max(seed.herBest, legacyHer);
      } else {
        // Legacy count-based games (tiles:36, pantry:6, plushieClaw:2, pancake:7) upgrade cleanly to v17 score benchmarks
        herBest = legacyHer >= 100 ? legacyHer : seed.herBest;
      }
    }

    const bestStars = Math.min(3, Math.max(cleanInt(savedRec?.bestStars, 0), metaStars));
    hydratedRecords[gameId] = {
      youBest,
      herBest,
      youLabel: cleanLbl(savedRec?.youLabel, legacyYouLabel || seed.youLabel),
      herLabel: cleanLbl(savedRec?.herLabel, legacyHerLabel || seed.herLabel),
      bestStars,
      plays: cleanInt(savedRec?.plays, youBest > 0 ? 1 : 0),
      bestCombo: cleanInt(savedRec?.bestCombo, 0),
      lastPlayedAt: cleanInt(savedRec?.lastPlayedAt, 0),
    };

    if (bestStars > (merged.arcadeMeta.stars[gameId] || 0)) {
      merged.arcadeMeta.stars[gameId] = bestStars;
    }
  }

  merged.arcadeMeta.totalStars = Object.values(merged.arcadeMeta.stars).reduce((a, b) => a + b, 0);

  merged.minigames = {
    records: hydratedRecords,
    durianHerBest: hydratedRecords.durian.herLabel || base.minigames.durianHerBest,
    durianYourBest: hydratedRecords.durian.youLabel || base.minigames.durianYourBest,
    durianHerScore: hydratedRecords.durian.herBest,
    durianYourScore: hydratedRecords.durian.youBest,
    tilesHerBest: hydratedRecords.tiles.herBest,
    tilesYourBest: hydratedRecords.tiles.youBest,
    pantryHerBest: hydratedRecords.pantry.herBest,
    pantryYourBest: hydratedRecords.pantry.youBest,
    teaMergeHerBest: hydratedRecords.teaMerge.herLabel || base.minigames.teaMergeHerBest,
    teaMergeYourBest: hydratedRecords.teaMerge.youLabel || base.minigames.teaMergeYourBest,
    teaMergeHerScore: hydratedRecords.teaMerge.herBest,
    teaMergeYourScore: hydratedRecords.teaMerge.youBest,
    plushieClawHerBest: hydratedRecords.plushieClaw.herBest,
    plushieClawYourBest: hydratedRecords.plushieClaw.youBest,
    pancakeHerBest: hydratedRecords.pancake.herBest,
    pancakeYourBest: hydratedRecords.pancake.youBest,
  };

  merged.ui = createInitialUI();
  merged.ui.closetWho = merged.activePov;
  merged.ui.roomFx = merged.roomFx;

  // Sanitize couple travel state & auto-clear expired trips (preserving claimedCitySets!)
  const rawTravel = raw.travel && typeof raw.travel === 'object' ? raw.travel : {};
  const expiresAt = Number.isFinite(rawTravel.expiresAt) ? Math.max(0, Math.floor(rawTravel.expiresAt)) : 0;
  const isExpired = expiresAt > 0 && expiresAt <= Date.now();
  const activeDestId = !isExpired && VALID_DEST_IDS.has(rawTravel.activeDestId) ? rawTravel.activeDestId : null;
  const rawVisits = rawTravel.visits && typeof rawTravel.visits === 'object' ? rawTravel.visits : {};
  const visits = {};
  for (const [k, v] of Object.entries(rawVisits)) {
    if (!FORBIDDEN_KEYS.has(k) && VALID_DEST_IDS.has(k) && Number.isFinite(v) && v > 0) {
      visits[k] = Math.floor(v);
    }
  }
  merged.travel = {
    activeDestId,
    expiresAt: activeDestId ? expiresAt : 0,
    startedAt: activeDestId && Number.isFinite(rawTravel.startedAt) ? Math.max(0, Math.floor(rawTravel.startedAt)) : 0,
    startedBy: rawTravel.startedBy === 'her' ? 'her' : 'you',
    stamps: Array.isArray(rawTravel.stamps)
      ? [...new Set(rawTravel.stamps.filter((id) => VALID_DEST_IDS.has(id)))]
      : [],
    tripCount: Number.isFinite(rawTravel.tripCount) && rawTravel.tripCount >= 0 ? Math.floor(rawTravel.tripCount) : 0,
    visits,
    claimedBucket: Array.isArray(rawTravel.claimedBucket)
      ? [...new Set(rawTravel.claimedBucket.filter((id) => VALID_BUCKET_IDS.has(id)))]
      : [],
    claimedCitySets: Array.isArray(rawTravel.claimedCitySets)
      ? [...new Set(rawTravel.claimedCitySets.filter((id) => VALID_DEST_IDS.has(id)))]
      : [],
    photoCount: Number.isFinite(rawTravel.photoCount) && rawTravel.photoCount >= 0 ? Math.floor(rawTravel.photoCount) : 0,
    updatedAt: Number.isFinite(rawTravel.updatedAt) && rawTravel.updatedAt >= 0 ? Math.floor(rawTravel.updatedAt) : 0,
  };

  return merged;
}

export function loadState() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      let text = window.localStorage.getItem(STORAGE_KEY);
      if (!text) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          text = window.localStorage.getItem(legacyKey);
          if (text) break;
        }
      }
      if (text) {
        return sanitizeLoadedState(JSON.parse(text));
      }
    }
  } catch {
    // Fallback to clean seeded state
  }
  return createDefaultState();
}

let lastRoomBackupCode = '';
let lastRoomBackupAt = 0;
const ROOM_BACKUP_THROTTLE_MS = 15000;

export function saveState(state, { forceRoomBackup = false } = {}) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      ensureRoomFxState(state);
      ensureLivingHomeState(state);
      const { ui: _ignoredUi, ...persistable } = state;
      const encoded = JSON.stringify(persistable);
      window.localStorage.setItem(STORAGE_KEY, encoded);
      const code = typeof state.roomCode === 'string' ? state.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
      const now = Date.now();
      if (
        code.length >= 4 &&
        (forceRoomBackup || code !== lastRoomBackupCode || now - lastRoomBackupAt >= ROOM_BACKUP_THROTTLE_MS)
      ) {
        window.localStorage.setItem(`second_home_room_${code}`, encoded);
        lastRoomBackupCode = code;
        lastRoomBackupAt = now;
      }
    }
  } catch {
    // Ignore quota or sandboxed iframe storage errors
  }
}

export function flushRoomBackup(state) {
  saveState(state, { forceRoomBackup: true });
}

export function loadRoomStateForCode(roomCode) {
  try {
    const code = typeof roomCode === 'string' ? roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
    if (code.length >= 4 && typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(`second_home_room_${code}`);
      if (raw) {
        const parsed = sanitizeLoadedState(JSON.parse(raw));
        parsed.roomCode = code;
        return parsed;
      }
    }
  } catch {
    // Fallback to null
  }
  return null;
}

export function createFreshRoomState(prevState, newRoomCode) {
  const fresh = createDefaultState();
  const code = typeof newRoomCode === 'string' ? newRoomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) : '';
  fresh.roomCode = code || fresh.roomCode;
  if (prevState && typeof prevState === 'object') {
    fresh.activePov = prevState.activePov === 'her' ? 'her' : 'you';
    fresh.playerName = prevState.playerName || '';
    fresh.partnerName = prevState.partnerName || 'Maya';
    if (prevState.avatars) {
      fresh.avatars = cloneValue(prevState.avatars);
    }
    fresh.onboarding = {
      ...(prevState.onboarding || {}),
      completed: true,
      tourCompleted: Boolean(prevState.onboarding?.tourCompleted),
      seenGameGuides: { ...(prevState.onboarding?.seenGameGuides || {}) },
    };
    if (prevState.settings) {
      fresh.settings = { ...prevState.settings };
    }
    fresh.formatPref = prevState.formatPref || 'auto';
    fresh.botEnabled = prevState.botEnabled !== false;
    fresh.partnerBotEnabled = prevState.partnerBotEnabled !== false;
    fresh.ui.closetWho = fresh.activePov;
  }
  return fresh;
}

export function clearSavedState() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        window.localStorage.removeItem(legacyKey);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

export function exportSavePayload(state) {
  ensureRoomFxState(state);
  ensureLivingHomeState(state);
  const { ui: _ignoredUi, ...persistable } = state;
  return JSON.stringify({
    app: 'second_home',
    version: 3,
    exportedAt: new Date().toISOString(),
    data: persistable,
  }, null, 2);
}

export function importSavePayload(jsonStr) {
  if (typeof jsonStr !== 'string' || !jsonStr.trim()) {
    return null;
  }
  try {
    const parsed = JSON.parse(jsonStr);
    const candidate = parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object'
      ? parsed.data
      : parsed;
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return null;
    }
    return sanitizeLoadedState(candidate);
  } catch {
    return null;
  }
}

/* ==========================================================================
   Unified 22-Game Per-Partner Records Helpers
   ========================================================================== */

export function getMinigameRecord(state, gameId) {
  if (!state || typeof state !== 'object') return createDefaultMinigameRecord(gameId);
  if (!state.minigames || typeof state.minigames !== 'object') {
    state.minigames = createDefaultMinigames();
  }
  if (!state.minigames.records || typeof state.minigames.records !== 'object') {
    state.minigames.records = {};
  }
  if (!state.minigames.records[gameId]) {
    state.minigames.records[gameId] = createDefaultMinigameRecord(gameId);
  }
  return state.minigames.records[gameId];
}

export function updateMinigameRecord(
  state,
  gameId,
  { who = null, score = 0, label = '', stars = null, bestCombo = 0, now = Date.now() } = {},
) {
  if (!state || typeof state !== 'object' || !gameId || !VALID_GAME_IDS.has(gameId)) {
    return null;
  }
  const rec = getMinigameRecord(state, gameId);
  const actor = who === 'her' ? 'her' : (who === 'you' ? 'you' : (state.activePov === 'her' ? 'her' : 'you'));
  const numericScore = Math.max(0, Math.floor(Number(score) || 0));
  const earnedStars = stars !== null && stars !== undefined && stars !== '' && Number.isFinite(Number(stars))
    ? Math.max(0, Math.min(3, Math.floor(Number(stars))))
    : 0;
  const comboVal = Math.max(0, Math.floor(Number(bestCombo) || 0));
  const cleanLabel = typeof label === 'string' && label.trim() ? label.trim().slice(0, 24) : '';
  const ts = now !== null && now !== undefined && Number.isFinite(Number(now)) && Number(now) > 0
    ? Math.floor(Number(now))
    : Date.now();

  const prevMyBest = actor === 'her' ? Number(rec.herBest || 0) : Number(rec.youBest || 0);
  const otherBest = actor === 'her' ? Number(rec.youBest || 0) : Number(rec.herBest || 0);
  const prevCoupleBest = Math.max(Number(rec.youBest || 0), Number(rec.herBest || 0));
  const prevStars = Number(rec.bestStars || 0);

  const isNewPersonalBest = numericScore > prevMyBest;
  const isNewCoupleBest = numericScore > prevCoupleBest;
  const beatPartner = numericScore > 0 && numericScore > otherBest;
  const beatPartnerDelta = beatPartner ? numericScore - otherBest : 0;

  if (actor === 'her') {
    if (numericScore > rec.herBest) rec.herBest = numericScore;
    if (cleanLabel && (numericScore >= prevMyBest || !rec.herLabel)) {
      rec.herLabel = cleanLabel;
    }
  } else {
    if (numericScore > rec.youBest) rec.youBest = numericScore;
    if (cleanLabel && (numericScore >= prevMyBest || !rec.youLabel)) {
      rec.youLabel = cleanLabel;
    }
  }

  if (earnedStars > rec.bestStars) rec.bestStars = earnedStars;
  rec.plays = Math.max(0, Math.floor(Number(rec.plays || 0))) + 1;
  if (comboVal > rec.bestCombo) rec.bestCombo = comboVal;
  rec.lastPlayedAt = ts;

  const newStars = Math.max(0, rec.bestStars - prevStars);

  // Mirror to arcadeMeta.bestScores & arcadeMeta.stars
  if (!state.arcadeMeta || typeof state.arcadeMeta !== 'object') {
    state.arcadeMeta = createDefaultState().arcadeMeta;
  }
  if (!state.arcadeMeta.bestScores || typeof state.arcadeMeta.bestScores !== 'object') {
    state.arcadeMeta.bestScores = {};
  }
  if (!state.arcadeMeta.stars || typeof state.arcadeMeta.stars !== 'object') {
    state.arcadeMeta.stars = {};
  }
  state.arcadeMeta.bestScores[gameId] = Math.max(
    Number(state.arcadeMeta.bestScores[gameId] || 0),
    rec.youBest,
    rec.herBest,
  );
  state.arcadeMeta.stars[gameId] = Math.max(
    Number(state.arcadeMeta.stars[gameId] || 0),
    rec.bestStars,
  );
  state.arcadeMeta.totalStars = Object.values(state.arcadeMeta.stars).reduce(
    (sum, val) => sum + Math.max(0, Math.min(3, Math.floor(Number(val) || 0))),
    0,
  );

  // Mirror legacy fields ONLY for the exact matching legacy 6 game IDs (zero fallback mutation!)
  const mg = state.minigames;
  if (gameId === 'durian') {
    mg.durianYourScore = rec.youBest;
    mg.durianHerScore = rec.herBest;
    if (rec.youLabel) mg.durianYourBest = rec.youLabel;
    if (rec.herLabel) mg.durianHerBest = rec.herLabel;
  } else if (gameId === 'tiles') {
    mg.tilesYourBest = rec.youBest;
    mg.tilesHerBest = rec.herBest;
  } else if (gameId === 'pantry') {
    mg.pantryYourBest = rec.youBest;
    mg.pantryHerBest = rec.herBest;
  } else if (gameId === 'teaMerge') {
    mg.teaMergeYourScore = rec.youBest;
    mg.teaMergeHerScore = rec.herBest;
    if (rec.youLabel) mg.teaMergeYourBest = rec.youLabel;
    if (rec.herLabel) mg.teaMergeHerBest = rec.herLabel;
  } else if (gameId === 'plushieClaw') {
    mg.plushieClawYourBest = rec.youBest;
    mg.plushieClawHerBest = rec.herBest;
  } else if (gameId === 'pancake') {
    mg.pancakeYourBest = rec.youBest;
    mg.pancakeHerBest = rec.herBest;
  }

  return {
    record: rec,
    isNewPersonalBest,
    isNewCoupleBest,
    beatPartner,
    beatPartnerDelta,
    prevMyBest,
    otherBest,
    newStars,
  };
}

/* ==========================================================================
   Co-Op Durable State Sync Extraction & Merging
   ========================================================================== */

export function extractSyncSnapshot(state) {
  const dreamJarClone = state.dreamJar ? cloneValue(state.dreamJar) : {
    kind: 'spot',
    roomId: null,
    spotId: 'spot_window',
    targetTier: 1,
    youCoins: 0,
    herCoins: 0,
    materialsAdded: { berries: 0, yarn: 0, oak: 0 },
  };
  dreamJarClone.coinCost = computeDreamJarCoinCost(dreamJarClone);

  return {
    lighting: state.lighting,
    autoLighting: typeof state.autoLighting === 'boolean' ? state.autoLighting : true,
    roomDim: Boolean(state.roomDim),
    roomFx: cloneValue(ensureRoomFxState(state)),
    livingHome: cloneValue(ensureLivingHomeState(state)),
    coins: state.coins,
    materials: { ...state.materials },
    unlockedRooms: [...new Set([...ALL_HOUSE_ROOM_IDS, ...(Array.isArray(state.unlockedRooms) ? state.unlockedRooms : [])])],
    house: state.house ? cloneValue(state.house) : createDefaultHouseState(),
    travel: state.travel ? cloneValue(state.travel) : {
      activeDestId: null,
      expiresAt: 0,
      startedAt: 0,
      startedBy: 'you',
      stamps: [],
      tripCount: 0,
      visits: {},
      claimedBucket: [],
      claimedCitySets: [],
      photoCount: 0,
      updatedAt: 0,
    },
    coupleRank: state.coupleRank ? cloneValue(state.coupleRank) : { xp: 0, claimedLevels: [] },
    favoriteGames: Array.isArray(state.favoriteGames) ? [...state.favoriteGames] : [],
    roomStyles: cloneValue(state.roomStyles),
    ownedWalls: [...state.ownedWalls],
    ownedFloors: [...state.ownedFloors],
    ownedSkies: [...state.ownedSkies],
    spots: cloneValue(state.spots),
    activeSceneSpotId: state.activeSceneSpotId,
    dreamJar: dreamJarClone,
    avatars: cloneValue(state.avatars),
    ownedCloset: [...state.ownedCloset],
    roleNames: {
      you: state.playerName || '',
      her: state.partnerName || '',
    },
    moods: cloneValue(state.moods || { you: { id: 'cozy', note: '', updatedAt: 0 }, her: { id: 'cozy', note: '', updatedAt: 0 } }),
    questionJar: cloneValue(state.questionJar || {}),
    calendar: cloneValue(state.calendar || {}),
    spinnerWheel: cloneValue(state.spinnerWheel || {}),
    spinner: cloneValue(state.spinner || {}),
    arcadeMeta: cloneValue(state.arcadeMeta || {}),
    minigames: cloneValue(state.minigames || createDefaultMinigames()),
    cozyDays: state.cozyDays || 1,
    pets: cloneValue(state.pets),
    activePetId: state.pets?.activeId || state.activePetId,
    ownedPets: [...(state.pets?.owned || state.ownedPets)],
    petNames: { ...(state.pets?.names || state.petNames) },
    petAccessories: { ...(state.pets?.accessories || state.petAccessories) },
    ownedPetAccessories: [...state.ownedPetAccessories],
    petCare: { ...state.petCare },
    jukebox: cloneValue(state.jukebox),
    ownedTracks: [...(state.jukebox?.unlockedTracks || state.ownedTracks)],
    activeTrackId: state.jukebox?.activeTrackId || state.activeTrackId,
    vouchers: cloneValue(state.vouchers),
    ownedPlushies: [...state.ownedPlushies],
    counterGift: state.counterGift ? cloneValue(state.counterGift) : null,
    partnerTrace: { ...state.partnerTrace },
    scrapbook: cloneValue(state.scrapbook),
  };
}

function unionStringArrays(a, b) {
  return [...new Set([
    ...(Array.isArray(a) ? a : []),
    ...(Array.isArray(b) ? b : []),
  ])];
}

function mergeArcadeMeta(localMeta, incomingMeta) {
  const local = localMeta || {};
  const incoming = incomingMeta || {};
  const stars = { ...(local.stars || {}) };
  if (incoming.stars && typeof incoming.stars === 'object') {
    for (const [k, v] of Object.entries(incoming.stars)) {
      if (FORBIDDEN_KEYS.has(k) || !VALID_GAME_IDS.has(k)) continue;
      if (Number.isFinite(v)) {
        stars[k] = Math.max(stars[k] || 0, Math.min(3, Math.floor(v)));
      }
    }
  }
  const bestScores = { ...(local.bestScores || {}) };
  if (incoming.bestScores && typeof incoming.bestScores === 'object') {
    for (const [k, v] of Object.entries(incoming.bestScores)) {
      if (FORBIDDEN_KEYS.has(k) || !VALID_GAME_IDS.has(k)) continue;
      if (Number.isFinite(v)) {
        bestScores[k] = Math.max(bestScores[k] || 0, Math.floor(v));
      }
    }
  }
  const pondLog = unionStringArrays(local.pondLog, incoming.pondLog);
  const latteStamps = unionStringArrays(local.latteStamps, incoming.latteStamps);
  const claimedStarMilestones = [...new Set([
    ...(Array.isArray(local.claimedStarMilestones) ? local.claimedStarMilestones : []),
    ...(Array.isArray(local.claimedMilestones) ? local.claimedMilestones : []),
    ...(Array.isArray(incoming.claimedStarMilestones) ? incoming.claimedStarMilestones : []),
    ...(Array.isArray(incoming.claimedMilestones) ? incoming.claimedMilestones : []),
  ].map((x) => Number(x)).filter((x) => Number.isFinite(x) && x > 0))].sort((a, b) => a - b);

  // Merge dailyQuests (union-max counts & OR claimedParcel on matching dateKey)
  const localDq = local.dailyQuests && typeof local.dailyQuests === 'object' ? local.dailyQuests : null;
  const incDq = incoming.dailyQuests && typeof incoming.dailyQuests === 'object' ? incoming.dailyQuests : null;
  const localDqDate = localDq?.dateKey || localDq?.dayKey || '';
  const incDqDate = incDq?.dateKey || incDq?.dayKey || '';
  let mergedDailyQuests = localDq ? cloneValue(localDq) : (incDq ? cloneValue(incDq) : { dateKey: '', dayKey: '', quests: [], counts: {}, claimedParcel: false });
  if (localDq && incDq) {
    if (localDqDate && incDqDate && localDqDate === incDqDate) {
      const mergedCounts = {};
      for (const src of [localDq.counts, incDq.counts]) {
        if (!src || typeof src !== 'object') continue;
        for (const [k, v] of Object.entries(src)) {
          if (FORBIDDEN_KEYS.has(k)) continue;
          if (Number.isFinite(Number(v)) && Number(v) >= 0) {
            mergedCounts[k] = Math.max(mergedCounts[k] || 0, Math.floor(Number(v)));
          }
        }
      }
      mergedDailyQuests = {
        dateKey: localDqDate,
        dayKey: localDqDate,
        quests: Array.isArray(localDq.quests) && localDq.quests.length > 0
          ? cloneValue(localDq.quests)
          : (Array.isArray(incDq.quests) ? cloneValue(incDq.quests) : []),
        counts: mergedCounts,
        claimedParcel: Boolean(localDq.claimedParcel || incDq.claimedParcel),
      };
    } else if (incDqDate > localDqDate) {
      mergedDailyQuests = cloneValue(incDq);
    }
  }

  // Merge weeklyStamps (union days & OR claimedChest on matching weekKey)
  const localWs = local.weeklyStamps && typeof local.weeklyStamps === 'object' ? local.weeklyStamps : null;
  const incWs = incoming.weeklyStamps && typeof incoming.weeklyStamps === 'object' ? incoming.weeklyStamps : null;
  const localWk = localWs?.weekKey || '';
  const incWk = incWs?.weekKey || '';
  let mergedWeeklyStamps = localWs ? cloneValue(localWs) : (incWs ? cloneValue(incWs) : { weekKey: '', days: [], claimedChest: false });
  if (localWs && incWs) {
    if (localWk && incWk && localWk === incWk) {
      mergedWeeklyStamps = {
        weekKey: localWk,
        days: unionStringArrays(localWs.days, incWs.days).sort().slice(-7),
        claimedChest: Boolean(localWs.claimedChest || incWs.claimedChest),
      };
    } else if (incWk > localWk) {
      mergedWeeklyStamps = cloneValue(incWs);
    }
  }

  // Merge dailyDuets (union ids on matching dateKey)
  const localDd = local.dailyDuets && typeof local.dailyDuets === 'object' ? local.dailyDuets : null;
  const incDd = incoming.dailyDuets && typeof incoming.dailyDuets === 'object' ? incoming.dailyDuets : null;
  const localDdDate = localDd?.dateKey || '';
  const incDdDate = incDd?.dateKey || '';
  let mergedDailyDuets = localDd ? cloneValue(localDd) : (incDd ? cloneValue(incDd) : { dateKey: '', ids: [] });
  if (localDd && incDd) {
    if (localDdDate && incDdDate && localDdDate === incDdDate) {
      mergedDailyDuets = {
        dateKey: localDdDate,
        ids: unionStringArrays(localDd.ids, incDd.ids).slice(0, 20),
      };
    } else if (incDdDate > localDdDate) {
      mergedDailyDuets = cloneValue(incDd);
    }
  }

  const totalStars = Object.values(stars).reduce((sum, val) => sum + Number(val || 0), 0);

  return {
    ...local,
    stars,
    bestScores,
    totalStars,
    harmonyPoints: Math.max(local.harmonyPoints || 0, incoming.harmonyPoints || 0),
    pondLog,
    latteStamps,
    claimedStarMilestones: [...claimedStarMilestones],
    claimedMilestones: [...claimedStarMilestones],
    crumbStamps: Math.max(local.crumbStamps || 0, incoming.crumbStamps || 0),
    capsuleCranks: Math.max(Number(local.capsuleCranks || 0), Number(incoming.capsuleCranks || 0)),
    dailyQuests: mergedDailyQuests,
    weeklyStamps: mergedWeeklyStamps,
    dailyDuets: mergedDailyDuets,
    cozyDays: Math.max(local.cozyDays || 1, incoming.cozyDays || 1),
    lastVisitDay: local.lastVisitDay || incoming.lastVisitDay || '',
    restedBonusGames: local.restedBonusGames ?? 0,
  };
}

function mergeVouchers(localList, incomingList) {
  const byId = new Map();
  const ingest = (list) => {
    if (!Array.isArray(list)) return;
    for (const v of list) {
      if (!v || typeof v !== 'object' || typeof v.id !== 'string' || !v.id) continue;
      const prev = byId.get(v.id);
      if (!prev) {
        byId.set(v.id, cloneValue(v));
      } else {
        const redeemed = Boolean(prev.redeemed || v.redeemed);
        const winner = v.redeemed && !prev.redeemed
          ? v
          : (prev.redeemed && !v.redeemed
            ? prev
            : (Number(v.redeemedAt || 0) >= Number(prev.redeemedAt || 0) ? v : prev));
        byId.set(v.id, {
          ...prev,
          ...v,
          redeemed,
          redeemedAt: redeemed ? (winner.redeemedAt || prev.redeemedAt || v.redeemedAt || null) : null,
          redeemedBy: redeemed ? (winner.redeemedBy || prev.redeemedBy || v.redeemedBy || null) : null,
          redeemedLabel: redeemed ? (winner.redeemedLabel || prev.redeemedLabel || v.redeemedLabel || 'REDEEMED TOGETHER') : '',
        });
      }
    }
  };
  ingest(localList);
  ingest(incomingList);
  return sortAndCapVouchers([...byId.values()], 40);
}

function mergeScrapbook(localList, incomingList) {
  const byId = new Map();
  const ingest = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const key = typeof item.id === 'string' && item.id
        ? item.id
        : `${item.title || ''}_${item.dateLabel || ''}`;
      if (!byId.has(key)) {
        byId.set(key, cloneValue(item));
      }
    }
  };
  ingest(incomingList);
  ingest(localList);
  return [...byId.values()].slice(0, 36);
}

function mergeQuestionJar(localQ, incomingQ) {
  if (!incomingQ || typeof incomingQ !== 'object') return localQ;
  if (!localQ || typeof localQ !== 'object') return cloneValue(incomingQ);

  // Union history by dateKey (cap 60)
  const histByDate = new Map();
  const ingestHist = (list) => {
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (!entry || typeof entry !== 'object') continue;
      const dk = typeof entry.dateKey === 'string' && entry.dateKey ? entry.dateKey : '';
      if (!dk) continue;
      const prev = histByDate.get(dk);
      if (!prev) {
        histByDate.set(dk, cloneValue(entry));
      } else {
        histByDate.set(dk, {
          ...prev,
          ...entry,
          you: (entry.you && String(entry.you).trim()) || prev.you || '',
          her: (entry.her && String(entry.her).trim()) || prev.her || '',
        });
      }
    }
  };
  ingestHist(localQ.history);
  ingestHist(incomingQ.history);
  const mergedHistory = [...histByDate.values()]
    .sort((a, b) => String(b.dateKey || '').localeCompare(String(a.dateKey || '')))
    .slice(0, 60);

  const localDate = localQ.dateKey || localQ.dayKey || '';
  const incDate = incomingQ.dateKey || incomingQ.dayKey || '';

  if (localDate && incDate && localDate !== incDate) {
    const winner = incDate > localDate ? cloneValue(incomingQ) : cloneValue(localQ);
    winner.history = mergedHistory;
    return winner;
  }

  const mergedAnswers = { you: '', her: '' };
  let botRepliedRole = null;
  for (const role of ['you', 'her']) {
    const lVal = typeof localQ.answers?.[role] === 'string' ? localQ.answers[role].trim() : '';
    const iVal = typeof incomingQ.answers?.[role] === 'string' ? incomingQ.answers[role].trim() : '';
    const lBot = localQ.botRepliedRole === role;
    const iBot = incomingQ.botRepliedRole === role;

    if (lVal && !lBot && iBot) {
      mergedAnswers[role] = lVal;
    } else if (iVal && !iBot && lBot) {
      mergedAnswers[role] = iVal;
    } else if (iVal) {
      mergedAnswers[role] = iVal;
      if (iBot && (!lVal || lBot)) botRepliedRole = role;
    } else if (lVal) {
      mergedAnswers[role] = lVal;
      if (lBot) botRepliedRole = role;
    }
  }

  const dk = incDate || localDate;
  return {
    dateKey: dk,
    dayKey: dk,
    promptId: incomingQ.promptId || localQ.promptId || '',
    answers: mergedAnswers,
    botRepliedRole,
    revealed: Boolean(localQ.revealed || incomingQ.revealed || (mergedAnswers.you && mergedAnswers.her)),
    rewardClaimed: Boolean(localQ.rewardClaimed || incomingQ.rewardClaimed),
    history: mergedHistory,
  };
}

function mergeDreamJar(localJar, incomingJar) {
  if (!incomingJar || typeof incomingJar !== 'object') return localJar;
  if (!localJar || typeof localJar !== 'object') {
    const next = cloneValue(incomingJar);
    next.coinCost = computeDreamJarCoinCost(next);
    return next;
  }
  const sameTarget =
    (localJar.kind || 'spot') === (incomingJar.kind || 'spot') &&
    ((localJar.kind === 'room' && localJar.roomId === incomingJar.roomId) ||
     (localJar.kind !== 'room' && localJar.spotId === incomingJar.spotId && Number(localJar.targetTier || 1) === Number(incomingJar.targetTier || 1)));
  if (!sameTarget) {
    const next = cloneValue(incomingJar);
    next.coinCost = computeDreamJarCoinCost(next);
    return next;
  }
  const next = {
    ...localJar,
    ...incomingJar,
    youCoins: Math.max(Number(localJar.youCoins || 0), Number(incomingJar.youCoins || 0)),
    herCoins: Math.max(Number(localJar.herCoins || 0), Number(incomingJar.herCoins || 0)),
    materialsAdded: {
      berries: Math.max(Number(localJar.materialsAdded?.berries || 0), Number(incomingJar.materialsAdded?.berries || 0)),
      yarn: Math.max(Number(localJar.materialsAdded?.yarn || 0), Number(incomingJar.materialsAdded?.yarn || 0)),
      oak: Math.max(Number(localJar.materialsAdded?.oak || 0), Number(incomingJar.materialsAdded?.oak || 0)),
    },
  };
  next.coinCost = computeDreamJarCoinCost(next);
  return next;
}

function mergePetCare(localCare, incomingCare) {
  if (!incomingCare || typeof incomingCare !== 'object') return localCare;
  if (!localCare || typeof localCare !== 'object') return { ...incomingCare };
  const localFed = Number(localCare.lastFedAt || 0);
  const incFed = Number(incomingCare.lastFedAt || 0);
  const localPet = Number(localCare.lastPetAt || 0);
  const incPet = Number(incomingCare.lastPetAt || 0);
  const localLatest = Math.max(localFed, localPet);
  const incLatest = Math.max(incFed, incPet);
  return {
    hunger: incFed > localFed
      ? incomingCare.hunger
      : (localFed > incFed ? localCare.hunger : Math.max(Number(localCare.hunger ?? 82), Number(incomingCare.hunger ?? 82))),
    affection: incPet > localPet
      ? incomingCare.affection
      : (localPet > incPet ? localCare.affection : Math.max(Number(localCare.affection ?? 78), Number(incomingCare.affection ?? 78))),
    lastFedAt: Math.max(localFed, incFed),
    lastPetAt: Math.max(localPet, incPet),
    mood: incLatest >= localLatest ? (incomingCare.mood || localCare.mood || 'happy') : (localCare.mood || incomingCare.mood || 'happy'),
  };
}

function mergeMinigames(localM, incomingM) {
  if (!incomingM || typeof incomingM !== 'object') return localM;
  if (!localM || typeof localM !== 'object') return cloneValue(incomingM);
  const localRecs = localM.records && typeof localM.records === 'object' ? localM.records : {};
  const incRecs = incomingM.records && typeof incomingM.records === 'object' ? incomingM.records : {};
  const records = {};
  for (const gameId of ALL_GAME_IDS) {
    const a = localRecs[gameId] || createDefaultMinigameRecord(gameId);
    const b = incRecs[gameId] && typeof incRecs[gameId] === 'object' ? incRecs[gameId] : null;
    if (!b) {
      records[gameId] = { ...a };
      continue;
    }
    const aYou = Math.max(0, Math.floor(Number(a.youBest || 0)));
    const bYou = Math.max(0, Math.floor(Number(b.youBest || 0)));
    const aHer = Math.max(0, Math.floor(Number(a.herBest || 0)));
    const bHer = Math.max(0, Math.floor(Number(b.herBest || 0)));
    records[gameId] = {
      youBest: Math.max(aYou, bYou),
      herBest: Math.max(aHer, bHer),
      youLabel: bYou > aYou ? (b.youLabel || a.youLabel || '') : (a.youLabel || b.youLabel || ''),
      herLabel: bHer > aHer ? (b.herLabel || a.herLabel || '') : (a.herLabel || b.herLabel || ''),
      bestStars: Math.max(Math.min(3, Number(a.bestStars || 0)), Math.min(3, Number(b.bestStars || 0))),
      plays: Math.max(Number(a.plays || 0), Number(b.plays || 0)),
      bestCombo: Math.max(Number(a.bestCombo || 0), Number(b.bestCombo || 0)),
      lastPlayedAt: Math.max(Number(a.lastPlayedAt || 0), Number(b.lastPlayedAt || 0)),
    };
  }
  return {
    ...localM,
    ...incomingM,
    records,
    durianYourScore: Math.max(Number(localM.durianYourScore || 0), Number(incomingM.durianYourScore || 0), records.durian.youBest),
    durianHerScore: Math.max(Number(localM.durianHerScore || 0), Number(incomingM.durianHerScore || 0), records.durian.herBest),
    durianYourBest: records.durian.youLabel || incomingM.durianYourBest || localM.durianYourBest || 'Mangosteen',
    durianHerBest: records.durian.herLabel || incomingM.durianHerBest || localM.durianHerBest || 'Coconut',
    tilesYourBest: Math.max(Number(localM.tilesYourBest || 0), Number(incomingM.tilesYourBest || 0), records.tiles.youBest),
    tilesHerBest: Math.max(Number(localM.tilesHerBest || 0), Number(incomingM.tilesHerBest || 0), records.tiles.herBest),
    pantryYourBest: Math.max(Number(localM.pantryYourBest || 0), Number(incomingM.pantryYourBest || 0), records.pantry.youBest),
    pantryHerBest: Math.max(Number(localM.pantryHerBest || 0), Number(incomingM.pantryHerBest || 0), records.pantry.herBest),
    teaMergeYourScore: Math.max(Number(localM.teaMergeYourScore || 0), Number(incomingM.teaMergeYourScore || 0), records.teaMerge.youBest),
    teaMergeHerScore: Math.max(Number(localM.teaMergeHerScore || 0), Number(incomingM.teaMergeHerScore || 0), records.teaMerge.herBest),
    teaMergeYourBest: records.teaMerge.youLabel || incomingM.teaMergeYourBest || localM.teaMergeYourBest || 'Warm Teacup',
    teaMergeHerBest: records.teaMerge.herLabel || incomingM.teaMergeHerBest || localM.teaMergeHerBest || 'Berry Scone',
    plushieClawYourBest: Math.max(Number(localM.plushieClawYourBest || 0), Number(incomingM.plushieClawYourBest || 0), records.plushieClaw.youBest),
    plushieClawHerBest: Math.max(Number(localM.plushieClawHerBest || 0), Number(incomingM.plushieClawHerBest || 0), records.plushieClaw.herBest),
    pancakeYourBest: Math.max(Number(localM.pancakeYourBest || 0), Number(incomingM.pancakeYourBest || 0), records.pancake.youBest),
    pancakeHerBest: Math.max(Number(localM.pancakeHerBest || 0), Number(incomingM.pancakeHerBest || 0), records.pancake.herBest),
  };
}

function mergeSpots(localSpots, incomingSpots) {
  if (!incomingSpots || typeof incomingSpots !== 'object') return localSpots;
  const result = {};
  for (const spotId of getAllKnownSpotIds()) {
    const a = localSpots?.[spotId] || { unlockedTier: 0, activeTier: 0, tier: 0 };
    const b = incomingSpots?.[spotId];
    if (!b || typeof b !== 'object') {
      result[spotId] = { ...a };
      continue;
    }
    const unlockedTier = Math.max(Number(a.unlockedTier || 0), Number(b.unlockedTier || 0));
    const rawActive = Number.isInteger(b.activeTier) ? b.activeTier : (Number.isInteger(a.activeTier) ? a.activeTier : unlockedTier);
    const activeTier = Math.max(0, Math.min(unlockedTier, rawActive));
    result[spotId] = { unlockedTier, activeTier, tier: activeTier };
  }
  return result;
}

function mergeCalendar(localCal, incomingCal) {
  if (!incomingCal || typeof incomingCal !== 'object') return localCal;
  if (!localCal || typeof localCal !== 'object') return cloneValue(incomingCal);
  const byId = new Map();
  const ingest = (list) => {
    if (!Array.isArray(list)) return;
    for (const ms of list) {
      if (!ms || typeof ms !== 'object' || typeof ms.id !== 'string' || !ms.id) continue;
      byId.set(ms.id, cloneValue(ms));
    }
  };
  ingest(localCal.milestones);
  ingest(incomingCal.milestones);
  return {
    ...localCal,
    ...incomingCal,
    startDate: incomingCal.startDate || localCal.startDate || '',
    anniversaryDate: incomingCal.anniversaryDate || incomingCal.startDate || localCal.anniversaryDate || '',
    milestones: [...byId.values()].slice(0, 20),
  };
}

export function applySyncSnapshot(state, incoming) {
  if (!incoming || typeof incoming !== 'object') return false;
  const keepPov = state.activePov;
  let nextPlayerName = state.playerName;
  let nextPartnerName = state.partnerName;
  if (incoming.roleNames && typeof incoming.roleNames === 'object') {
    if (keepPov === 'you' && typeof incoming.roleNames.her === 'string' && incoming.roleNames.her.trim()) {
      nextPartnerName = incoming.roleNames.her.trim().slice(0, 18);
    } else if (keepPov === 'her' && typeof incoming.roleNames.you === 'string' && incoming.roleNames.you.trim()) {
      nextPlayerName = incoming.roleNames.you.trim().slice(0, 18);
    }
  }
  const keepOnboarding = state.onboarding;
  const keepSettings = state.settings;
  const keepRoomCode = state.roomCode;
  const keepBotEnabled = state.botEnabled;
  const keepPartnerBotEnabled = state.partnerBotEnabled;
  const keepFormatPref = state.formatPref;
  const keepActiveRoomId = state.activeRoomId;
  const keepUi = state.ui;
  const keepChat = state.chatLog;
  const keepDemoIdx = state.demoScenarioIndex;

  const mergedArcadeMeta = incoming.arcadeMeta
    ? mergeArcadeMeta(state.arcadeMeta, incoming.arcadeMeta)
    : state.arcadeMeta;
  const mergedMinigames = incoming.minigames
    ? mergeMinigames(state.minigames, incoming.minigames)
    : state.minigames;

  const unionUnlockedRooms = unionStringArrays(
    ALL_HOUSE_ROOM_IDS,
    unionStringArrays(state.unlockedRooms, incoming.unlockedRooms),
  );
  const unionOwnedWalls = unionStringArrays(state.ownedWalls, incoming.ownedWalls);
  const unionOwnedFloors = unionStringArrays(state.ownedFloors, incoming.ownedFloors);
  const unionOwnedSkies = unionStringArrays(state.ownedSkies, incoming.ownedSkies);
  const unionOwnedCloset = unionStringArrays(state.ownedCloset, incoming.ownedCloset);
  const unionOwnedPetAcc = unionStringArrays(state.ownedPetAccessories, incoming.ownedPetAccessories);
  const unionOwnedPlushies = unionStringArrays(state.ownedPlushies, incoming.ownedPlushies);
  const unionOwnedPets = unionStringArrays(
    unionStringArrays(state.ownedPets, state.pets?.owned),
    unionStringArrays(incoming.ownedPets, incoming.pets?.owned),
  );
  const unionOwnedTracks = unionStringArrays(
    unionStringArrays(state.ownedTracks, state.jukebox?.unlockedTracks),
    unionStringArrays(incoming.ownedTracks, incoming.jukebox?.unlockedTracks),
  );

  const mergedPets = {
    ...(state.pets || {}),
    ...(incoming.pets && typeof incoming.pets === 'object' ? incoming.pets : {}),
    owned: unionOwnedPets,
    names: {
      ...(state.pets?.names || state.petNames || {}),
      ...(incoming.petNames || {}),
      ...(incoming.pets?.names || {}),
    },
    accessories: {
      ...(state.pets?.accessories || state.petAccessories || {}),
      ...(incoming.petAccessories || {}),
      ...(incoming.pets?.accessories || {}),
    },
  };

  const mergedJukebox = {
    ...(state.jukebox || {}),
    ...(incoming.jukebox && typeof incoming.jukebox === 'object' ? incoming.jukebox : {}),
    unlockedTracks: unionOwnedTracks,
  };

  const mergedHouse = mergeHouseState(state.house, incoming.house);
  const mergedRoomFx = mergeRoomFx(state.roomFx || state.ui?.roomFx, incoming.roomFx);
  const mergedLivingHome = mergeLivingHome(state.livingHome, incoming.livingHome);
  const nextAutoLighting = typeof incoming.autoLighting === 'boolean'
    ? incoming.autoLighting
    : (typeof state.autoLighting === 'boolean' ? state.autoLighting : true);
  const nextRoomDim = typeof incoming.roomDim === 'boolean'
    ? incoming.roomDim
    : Boolean(state.roomDim);

  const merged = sanitizeLoadedState({
    ...state,
    ...incoming,
    activeRoomId: keepActiveRoomId,
    autoLighting: nextAutoLighting,
    roomDim: nextRoomDim,
    roomFx: mergedRoomFx,
    livingHome: mergedLivingHome,
    unlockedRooms: unionUnlockedRooms,
    house: mergedHouse,
    ownedWalls: unionOwnedWalls,
    ownedFloors: unionOwnedFloors,
    ownedSkies: unionOwnedSkies,
    ownedCloset: unionOwnedCloset,
    ownedPetAccessories: unionOwnedPetAcc,
    ownedPlushies: unionOwnedPlushies,
    ownedPets: unionOwnedPets,
    pets: mergedPets,
    ownedTracks: unionOwnedTracks,
    jukebox: mergedJukebox,
    spots: mergeSpots(state.spots, incoming.spots),
    dreamJar: mergeDreamJar(state.dreamJar, incoming.dreamJar),
    petCare: mergePetCare(state.petCare, incoming.petCare),
    vouchers: incoming.vouchers ? mergeVouchers(state.vouchers, incoming.vouchers) : state.vouchers,
    scrapbook: incoming.scrapbook ? mergeScrapbook(state.scrapbook, incoming.scrapbook) : state.scrapbook,
    questionJar: mergeQuestionJar(state.questionJar, incoming.questionJar),
    calendar: mergeCalendar(state.calendar, incoming.calendar),
    minigames: mergedMinigames,
    travel: incoming.travel && typeof incoming.travel === 'object'
      ? (() => {
          const prevT = state.travel || {};
          const nextT = incoming.travel;
          const prevUpd = Number(prevT.updatedAt || 0);
          const nextUpd = Number(nextT.updatedAt || 0);
          const useIncomingTrip = nextUpd > prevUpd || (nextUpd === prevUpd && Number(nextT.expiresAt || 0) >= Number(prevT.expiresAt || 0));
          const tripWinner = useIncomingTrip ? nextT : prevT;
          const mergedVisits = { ...(prevT.visits && typeof prevT.visits === 'object' ? prevT.visits : {}) };
          if (nextT.visits && typeof nextT.visits === 'object') {
            for (const [k, v] of Object.entries(nextT.visits)) {
              if (!FORBIDDEN_KEYS.has(k) && Number.isFinite(v)) {
                mergedVisits[k] = Math.max(Number(mergedVisits[k] || 0), Math.floor(v));
              }
            }
          }
          return {
            ...prevT,
            ...nextT,
            activeDestId: tripWinner.activeDestId ?? null,
            startedAt: tripWinner.startedAt ?? 0,
            expiresAt: tripWinner.expiresAt ?? 0,
            startedBy: tripWinner.startedBy || 'you',
            stamps: unionStringArrays(prevT.stamps, nextT.stamps),
            claimedBucket: unionStringArrays(prevT.claimedBucket, nextT.claimedBucket),
            claimedCitySets: unionStringArrays(prevT.claimedCitySets, nextT.claimedCitySets),
            visits: mergedVisits,
            tripCount: Math.max(Number(prevT.tripCount || 0), Number(nextT.tripCount || 0)),
            photoCount: Math.max(Number(prevT.photoCount || 0), Number(nextT.photoCount || 0)),
            updatedAt: Math.max(prevUpd, nextUpd),
          };
        })()
      : state.travel,
    coupleRank: incoming.coupleRank && typeof incoming.coupleRank === 'object'
      ? {
          xp: Math.max(Number(state.coupleRank?.xp || 0), Number(incoming.coupleRank.xp || 0)),
          claimedLevels: [...new Set([
            ...(Array.isArray(state.coupleRank?.claimedLevels) ? state.coupleRank.claimedLevels : []),
            ...(Array.isArray(incoming.coupleRank.claimedLevels) ? incoming.coupleRank.claimedLevels : []),
          ])],
        }
      : (state.coupleRank || { xp: 0, claimedLevels: [] }),
    favoriteGames: Array.isArray(incoming.favoriteGames)
      ? [...new Set(incoming.favoriteGames.filter((id) => typeof id === 'string' && VALID_GAME_IDS.has(id)))].slice(0, 12)
      : (Array.isArray(state.favoriteGames) ? state.favoriteGames : []),
    version: 3,
    activePov: keepPov,
    playerName: nextPlayerName,
    partnerName: nextPartnerName,
    onboarding: keepOnboarding,
    settings: keepSettings,
    roomCode: keepRoomCode,
    botEnabled: keepBotEnabled,
    partnerBotEnabled: keepPartnerBotEnabled,
    formatPref: keepFormatPref,
    chatLog: keepChat,
    demoScenarioIndex: keepDemoIdx,
    arcadeMeta: mergedArcadeMeta,
  });

  Object.assign(state, merged);
  state.ui = keepUi;
  state.ui.roomFx = state.roomFx;
  ensureRoomFxState(state);
  ensureLivingHomeState(state);
  return true;
}

/* ==========================================================================
   Derived Selectors & Cozy Helpers
   ========================================================================== */

export function getPartnerDisplayName(state, who) {
  return who === 'her' ? (state.partnerName?.trim() || 'Maya') : (state.playerName?.trim() || 'You');
}

export function getActiveRoom(state) {
  return getRoomConfig(state.activeRoomId || 'bakery');
}

export function getActiveRoomSpots(state) {
  return getActiveRoom(state).spots;
}

export function isRoomUnlocked(state, roomId) {
  return ALL_HOUSE_ROOM_IDS.includes(roomId) || Boolean(state?.unlockedRooms?.includes(roomId));
}

export function getEffectiveRoomStyle(state, roomId = state.activeRoomId) {
  const targetId = VALID_ROOM_IDS.has(roomId) ? roomId : (state.activeRoomId || 'bakery');
  const room = ROOMS_CATALOG.find((r) => r.id === targetId) || FALLBACK_ROOM_DEFAULTS[targetId] || getRoomConfig(targetId);
  const base = state.roomStyles?.[targetId] || state.roomStyles?.[room.id] || {
    wallId: room.defaultWallId,
    floorId: room.defaultFloorId,
    skyId: room.defaultSkyId,
  };
  const prev = state.ui?.preview;
  if (!prev) return base;
  if (prev.type === 'wall' && (!prev.roomId || prev.roomId === targetId)) {
    return { ...base, wallId: prev.itemId };
  }
  if (prev.type === 'floor' && (!prev.roomId || prev.roomId === targetId)) {
    return { ...base, floorId: prev.itemId };
  }
  if (prev.type === 'sky' && (!prev.roomId || prev.roomId === targetId)) {
    return { ...base, skyId: prev.itemId };
  }
  return base;
}

export function getEffectiveSpotTier(state, spotId) {
  if (state.ui?.preview?.type === 'decor' && state.ui.preview.spotId === spotId) {
    return state.ui.preview.tier;
  }
  return state.spots[spotId]?.activeTier ?? 0;
}

export function getEffectiveLook(state, who) {
  const base = state.avatars[who];
  const prev = state.ui?.preview;
  if (prev && prev.type === 'closet' && prev.who === who) {
    const fieldMap = { hairs: 'hair', faces: 'face', outfits: 'outfit', hats: 'hat', props: 'prop' };
    const field = fieldMap[prev.category];
    if (field) {
      return { ...base, [field]: prev.itemId };
    }
  }
  return base;
}

export function getEffectivePetState(state) {
  const prev = state.ui?.preview;
  const currentActive = state.pets?.activeId || state.activePetId || 'pet_cat';
  const activePetId = prev?.type === 'pet' ? prev.petId : currentActive;
  const petCfg = PETS_CATALOG.find((p) => p.id === activePetId) || PETS_CATALOG[0];
  const baseAcc = state.pets?.accessories?.[petCfg.id] || state.petAccessories?.[petCfg.id] || 'pacc_none';
  const accessoryId = prev?.type === 'petAcc' ? prev.itemId : baseAcc;
  const name = state.pets?.names?.[petCfg.id] || state.petNames?.[petCfg.id] || petCfg.defaultName;
  return {
    petId: petCfg.id,
    name,
    species: petCfg.species,
    accessoryId,
    care: state.petCare,
  };
}

export function getClosetFieldForCategory(category) {
  const map = { hairs: 'hair', faces: 'face', outfits: 'outfit', hats: 'hat', props: 'prop' };
  return map[category] || 'hat';
}

export function isClosetOwned(state, itemId) {
  return state.ownedCloset.includes(itemId);
}

export function findNextPinnedGoal(state, preferredSpotId = null) {
  const unlockedSpots = ROOM_SPOTS.filter((s) => state.unlockedRooms.includes(s.roomId));
  const preferred = preferredSpotId ? unlockedSpots.find((s) => s.id === preferredSpotId) : null;
  const order = preferred
    ? [preferred, ...unlockedSpots.filter((s) => s.id !== preferredSpotId)]
    : unlockedSpots;

  for (let tier = 1; tier <= 3; tier += 1) {
    for (const spot of order) {
      if ((state.spots[spot.id]?.unlockedTier ?? 0) < tier && spot.tiers[tier]) {
        return { kind: 'spot', spotId: spot.id, targetTier: tier, roomId: null };
      }
    }
  }

  const nextLockedRoom = ROOMS_CATALOG.find((r) => !state.unlockedRooms.includes(r.id));
  if (nextLockedRoom) {
    return { kind: 'room', roomId: nextLockedRoom.id, spotId: 'spot_window', targetTier: 1 };
  }
  return null;
}

export function getDreamJarStatus(state) {
  const jar = state.dreamJar || { kind: 'spot', spotId: 'spot_window', targetTier: 1, youCoins: 0, herCoins: 0, materialsAdded: {} };

  if (jar.kind === 'room' && jar.roomId && !state.unlockedRooms.includes(jar.roomId)) {
    const room = getRoomConfig(jar.roomId);
    const coinCost = room.unlockCoins || 280;
    const youCoins = Math.min(coinCost, jar.youCoins || 0);
    const herCoins = Math.min(Math.max(0, coinCost - youCoins), jar.herCoins || 0);
    const totalCoins = Math.min(coinCost, youCoins + herCoins);
    const coinsRemaining = Math.max(0, coinCost - totalCoins);
    const youPercent = coinCost > 0 ? Math.min(100, (youCoins / coinCost) * 100) : 0;
    const herPercent = coinCost > 0 ? Math.min(100 - youPercent, (herCoins / coinCost) * 100) : 0;

    return {
      isAllMaxed: false,
      kind: 'room',
      room,
      spot: room.spots[0],
      tierCfg: { name: room.name, desc: room.desc, sceneTitle: `Welcome to ${room.name}!` },
      targetTier: 1,
      coinCost,
      youCoins,
      herCoins,
      totalCoins,
      coinsRemaining,
      youPercent,
      herPercent,
      materials: [],
      allMaterialsInJar: true,
      allMaterialsAvailable: true,
      isReadyToBuild: coinsRemaining === 0,
    };
  }

  const spot = getSpotConfig(jar.spotId);
  const unlocked = state.spots[spot.id]?.unlockedTier ?? 0;
  const isAlreadyUnlocked = unlocked >= jar.targetTier || (jar.kind === 'room' && jar.roomId && state.unlockedRooms.includes(jar.roomId));
  const nextGoal = isAlreadyUnlocked
    ? findNextPinnedGoal(state)
    : { kind: 'spot', spotId: spot.id, targetTier: jar.targetTier };

  if (!nextGoal) {
    return {
      isAllMaxed: true,
      kind: 'spot',
      room: getRoomConfig(spot.roomId),
      spot,
      tierCfg: spot.tiers[spot.tiers.length - 1],
      coinCost: 0,
      youCoins: 0,
      herCoins: 0,
      totalCoins: 0,
      coinsRemaining: 0,
      youPercent: 50,
      herPercent: 50,
      materials: [],
      allMaterialsInJar: true,
      allMaterialsAvailable: true,
      isReadyToBuild: false,
    };
  }

  // Never leak old jar balances onto an unpinned fallback preview when the pinned target is already unlocked
  const effectiveYouCoins = isAlreadyUnlocked ? 0 : (jar.youCoins || 0);
  const effectiveHerCoins = isAlreadyUnlocked ? 0 : (jar.herCoins || 0);
  const effectiveMats = isAlreadyUnlocked ? {} : (jar.materialsAdded || {});

  if (nextGoal.kind === 'room') {
    const room = getRoomConfig(nextGoal.roomId);
    const coinCost = room.unlockCoins || 280;
    const youCoins = Math.min(coinCost, effectiveYouCoins);
    const herCoins = Math.min(Math.max(0, coinCost - youCoins), effectiveHerCoins);
    const totalCoins = Math.min(coinCost, youCoins + herCoins);
    const coinsRemaining = Math.max(0, coinCost - totalCoins);
    const youPercent = coinCost > 0 ? Math.min(100, (youCoins / coinCost) * 100) : 0;
    const herPercent = coinCost > 0 ? Math.min(100 - youPercent, (herCoins / coinCost) * 100) : 0;
    return {
      isAllMaxed: false,
      kind: 'room',
      room,
      spot: room.spots[0],
      tierCfg: { name: room.name, desc: room.desc, sceneTitle: `Welcome to ${room.name}!` },
      targetTier: 1,
      coinCost,
      youCoins,
      herCoins,
      totalCoins,
      coinsRemaining,
      youPercent,
      herPercent,
      materials: [],
      allMaterialsInJar: true,
      allMaterialsAvailable: true,
      isReadyToBuild: coinsRemaining === 0,
    };
  }

  const activeSpot = getSpotConfig(nextGoal.spotId);
  const tierCfg = getSpotTierConfig(activeSpot.id, nextGoal.targetTier);
  const coinCost = tierCfg.cost.coins;
  const youCoins = Math.min(coinCost, effectiveYouCoins);
  const herCoins = Math.min(Math.max(0, coinCost - youCoins), effectiveHerCoins);
  const totalCoins = Math.min(coinCost, youCoins + herCoins);
  const coinsRemaining = Math.max(0, coinCost - totalCoins);

  const youPercent = coinCost > 0 ? Math.min(100, (youCoins / coinCost) * 100) : 0;
  const herPercent = coinCost > 0 ? Math.min(100 - youPercent, (herCoins / coinCost) * 100) : 0;

  const materials = [];
  for (const key of ['berries', 'yarn', 'oak']) {
    const needed = tierCfg.cost[key] || 0;
    if (needed > 0) {
      const inJar = Math.min(needed, effectiveMats[key] || 0);
      const inPantry = state.materials[key] || 0;
      const remainingNeeded = Math.max(0, needed - inJar);
      materials.push({
        key,
        ...MATERIAL_META[key],
        needed,
        inJar,
        inPantry,
        remainingNeeded,
        satisfiedInJar: inJar >= needed,
        satisfiedWithPantry: inJar + inPantry >= needed,
      });
    }
  }

  const allMaterialsInJar = materials.every((m) => m.satisfiedInJar);
  const allMaterialsAvailable = materials.every((m) => m.satisfiedWithPantry);
  const isReadyToBuild = coinsRemaining === 0 && allMaterialsAvailable;

  return {
    isAllMaxed: false,
    kind: 'spot',
    room: getRoomConfig(activeSpot.roomId),
    spot: activeSpot,
    tierCfg,
    targetTier: nextGoal.targetTier,
    coinCost,
    youCoins,
    herCoins,
    totalCoins,
    coinsRemaining,
    youPercent,
    herPercent,
    materials,
    allMaterialsInJar,
    allMaterialsAvailable,
    isReadyToBuild,
  };
}

export function getUpgradeCostBreakdown(state, spotId, targetTier) {
  const tierCfg = getSpotTierConfig(spotId, targetTier);
  const isPinned =
    state.dreamJar.kind !== 'room' &&
    state.dreamJar.spotId === spotId &&
    state.dreamJar.targetTier === targetTier;

  const jarCoins = isPinned ? (state.dreamJar.youCoins || 0) + (state.dreamJar.herCoins || 0) : 0;
  const coinsNeededFromWallet = Math.max(0, tierCfg.cost.coins - jarCoins);
  const coinsMissing = Math.max(0, coinsNeededFromWallet - state.coins);

  const matChecks = [];
  for (const key of ['berries', 'yarn', 'oak']) {
    const totalNeeded = tierCfg.cost[key] || 0;
    if (totalNeeded > 0) {
      const inJar = isPinned ? (state.dreamJar.materialsAdded?.[key] || 0) : 0;
      const stillNeeded = Math.max(0, totalNeeded - inJar);
      const owned = state.materials[key] || 0;
      const missing = Math.max(0, stillNeeded - owned);
      matChecks.push({
        key,
        ...MATERIAL_META[key],
        totalNeeded,
        inJar,
        stillNeeded,
        owned,
        missing,
        met: missing === 0,
      });
    }
  }

  const canAfford = coinsMissing === 0 && matChecks.every((m) => m.met);

  let shortcut = null;
  if (!canAfford) {
    const shortMat = matChecks.find((m) => !m.met);
    if (shortMat) {
      shortcut = {
        gameId: shortMat.gameId,
        label: `${shortMat.gameName} for ${shortMat.label}`,
        icon: shortMat.icon,
      };
    } else {
      shortcut = {
        gameId: 'durian',
        label: 'Play Durian Drop for Coins',
        icon: 'durian',
      };
    }
  }

  return {
    tierCfg,
    isPinned,
    jarCoins,
    coinsNeededFromWallet,
    coinsMissing,
    matChecks,
    canAfford,
    shortcut,
  };
}

function carryOverJarPool(state, newCap) {
  const prevYou = state.dreamJar.youCoins || 0;
  const prevHer = state.dreamJar.herCoins || 0;
  const prevMats = state.dreamJar.materialsAdded || { berries: 0, yarn: 0, oak: 0 };

  state.materials.berries += prevMats.berries || 0;
  state.materials.yarn += prevMats.yarn || 0;
  state.materials.oak += prevMats.oak || 0;

  const carriedHer = Math.min(newCap, prevHer);
  const carriedYou = Math.min(Math.max(0, newCap - carriedHer), prevYou);
  const overflow = Math.max(0, prevYou + prevHer - (carriedYou + carriedHer));
  if (overflow > 0) {
    state.coins += overflow;
  }
  return { carriedYou, carriedHer };
}

export function pinSpotToDreamJar(state, spotId, targetTier) {
  const newCfg = getSpotTierConfig(spotId, targetTier);
  const { carriedYou, carriedHer } = carryOverJarPool(state, newCfg.cost.coins);
  state.dreamJar = {
    kind: 'spot',
    roomId: null,
    spotId,
    targetTier,
    coinCost: Number(newCfg.cost.coins || 0),
    youCoins: carriedYou,
    herCoins: carriedHer,
    materialsAdded: { berries: 0, yarn: 0, oak: 0 },
  };
}

export function pinRoomToDreamJar(state, roomId) {
  const room = getRoomConfig(roomId);
  const coinCost = room.unlockCoins || 280;
  const { carriedYou, carriedHer } = carryOverJarPool(state, coinCost);
  state.dreamJar = {
    kind: 'room',
    roomId: room.id,
    spotId: room.spots[0]?.id || 'spot_window',
    targetTier: 1,
    coinCost,
    youCoins: carriedYou,
    herCoins: carriedHer,
    materialsAdded: { berries: 0, yarn: 0, oak: 0 },
  };
}

export function unlockRoomNow(state, roomId, { free = false } = {}) {
  const room = getRoomConfig(roomId);
  if (!room || state.unlockedRooms.includes(room.id)) return null;

  const roomCost = Number(room.unlockCoins || 0);
  const isPinned = state.dreamJar.kind === 'room' && state.dreamJar.roomId === room.id;
  const jarCoins = isPinned ? (state.dreamJar.youCoins || 0) + (state.dreamJar.herCoins || 0) : 0;
  const neededFromWallet = Math.max(0, roomCost - jarCoins);
  const overpayment = isPinned ? Math.max(0, free ? jarCoins : jarCoins - roomCost) : 0;

  if (!free) {
    if (state.coins < neededFromWallet) return null;
    state.coins -= neededFromWallet;
  }
  if (overpayment > 0) {
    state.coins += overpayment;
  }
  if (isPinned && state.dreamJar?.materialsAdded) {
    for (const key of ['berries', 'yarn', 'oak']) {
      const added = Number(state.dreamJar.materialsAdded[key] || 0);
      if (added > 0) state.materials[key] = (state.materials[key] || 0) + added;
    }
  }

  state.unlockedRooms.push(room.id);
  state.activeRoomId = room.id;
  state.activeSceneSpotId = room.defaultSceneSpotId;

  // Ensure the room's default styles are owned
  if (!state.ownedWalls.includes(room.defaultWallId)) state.ownedWalls.push(room.defaultWallId);
  if (!state.ownedFloors.includes(room.defaultFloorId)) state.ownedFloors.push(room.defaultFloorId);
  if (!state.ownedSkies.includes(room.defaultSkyId)) state.ownedSkies.push(room.defaultSkyId);

  if (isPinned) {
    const nextGoal = findNextPinnedGoal(state, room.defaultSceneSpotId);
    if (nextGoal) {
      const nextJar = {
        ...nextGoal,
        youCoins: 0,
        herCoins: 0,
        materialsAdded: { berries: 0, yarn: 0, oak: 0 },
      };
      nextJar.coinCost = computeDreamJarCoinCost(nextJar);
      state.dreamJar = nextJar;
    }
  }

  const photoNum = state.scrapbook.length + 1;
  const polaroid = {
    id: `pol_room_${room.id}_${Date.now()}`,
    roomId: room.id,
    spotId: room.defaultSceneSpotId,
    tier: 0,
    title: room.name,
    caption: `Unlocked our ${room.name}!`,
    dateLabel: `Memory #${photoNum}`,
    lighting: state.lighting,
  };
  state.scrapbook.unshift(polaroid);
  if (state.scrapbook.length > 36) {
    state.scrapbook = state.scrapbook.slice(0, 36);
  }

  return {
    room,
    spot: getSpotConfig(room.defaultSceneSpotId),
    tierCfg: { name: room.name, sceneTitle: `First Day in ${room.name}` },
    polaroid,
    refundedCoins: overpayment,
  };
}

export function applySpotUpgrade(state, spotId, targetTier, { free = false, captionPrefix = '' } = {}) {
  const spot = getSpotConfig(spotId);
  const breakdown = getUpgradeCostBreakdown(state, spotId, targetTier);
  const spotCost = Number(breakdown.tierCfg?.cost?.coins || 0);
  const overpayment = breakdown.isPinned
    ? Math.max(0, free ? breakdown.jarCoins : breakdown.jarCoins - spotCost)
    : 0;

  if (!free) {
    if (!breakdown.canAfford) return null;
    state.coins = Math.max(0, state.coins - breakdown.coinsNeededFromWallet);
    for (const m of breakdown.matChecks) {
      state.materials[m.key] = Math.max(0, state.materials[m.key] - m.stillNeeded);
    }
  }
  if (overpayment > 0) {
    state.coins += overpayment;
  }
  if (breakdown.isPinned && state.dreamJar?.materialsAdded) {
    for (const key of ['berries', 'yarn', 'oak']) {
      const inJar = Number(state.dreamJar.materialsAdded[key] || 0);
      const needed = free ? 0 : Number(breakdown.tierCfg?.cost?.[key] || 0);
      const matOverflow = Math.max(0, inJar - needed);
      if (matOverflow > 0) {
        state.materials[key] = (state.materials[key] || 0) + matOverflow;
      }
    }
  }

  state.spots[spotId].unlockedTier = Math.max(state.spots[spotId].unlockedTier, targetTier);
  state.spots[spotId].activeTier = targetTier;
  state.spots[spotId].tier = targetTier;
  state.activeRoomId = spot.roomId;
  state.activeSceneSpotId = spotId;

  if (state.ui.preview?.type === 'decor' && state.ui.preview.spotId === spotId) {
    state.ui.preview = null;
  }

  if (breakdown.isPinned) {
    const nextGoal = findNextPinnedGoal(state, spotId);
    if (nextGoal) {
      const nextJar = {
        ...nextGoal,
        youCoins: 0,
        herCoins: 0,
        materialsAdded: { berries: 0, yarn: 0, oak: 0 },
      };
      nextJar.coinCost = computeDreamJarCoinCost(nextJar);
      state.dreamJar = nextJar;
    } else {
      state.dreamJar = {
        kind: 'spot',
        roomId: null,
        spotId,
        targetTier,
        coinCost: 0,
        youCoins: 0,
        herCoins: 0,
        materialsAdded: { berries: 0, yarn: 0, oak: 0 },
      };
    }
  }

  const tierCfg = getSpotTierConfig(spotId, targetTier);
  const photoNum = state.scrapbook.length + 1;
  const polaroid = {
    id: `pol_${spotId}_t${targetTier}_${Date.now()}`,
    roomId: spot.roomId,
    spotId,
    tier: targetTier,
    title: tierCfg.name,
    caption: captionPrefix || tierCfg.sceneTitle,
    dateLabel: `Memory #${photoNum}`,
    lighting: state.lighting,
  };
  state.scrapbook.unshift(polaroid);
  if (state.scrapbook.length > 36) {
    state.scrapbook = state.scrapbook.slice(0, 36);
  }

  return { spot, tierCfg, polaroid, refundedCoins: overpayment };
}

export function appendChatMessage(state, entry) {
  const now = new Date();
  const hh = now.getHours();
  const mm = String(now.getMinutes()).padStart(2, '0');
  const h12 = ((hh + 11) % 12) + 1;
  const ampm = hh >= 12 ? 'pm' : 'am';

  const msg = {
    id: entry.id || `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    from: entry.from || 'you',
    name: entry.name || getPartnerDisplayName(state, entry.from || 'you'),
    kind: entry.kind || 'chat',
    text: String(entry.text || '').slice(0, 120),
    timeLabel: entry.timeLabel || `${h12}:${mm}${ampm}`,
  };
  state.chatLog.push(msg);
  if (state.chatLog.length > 40) {
    state.chatLog = state.chatLog.slice(-40);
  }
  return msg;
}

/* ==========================================================================
   Couple Travel & Limited Boutique Helpers
   ========================================================================== */

export function getActiveDestination(state) {
  const t = state?.travel;
  if (!t || !t.activeDestId || !isDestinationId(t.activeDestId)) return null;
  if (t.expiresAt > 0 && t.expiresAt <= Date.now()) {
    return null;
  }
  return getDestinationConfig(t.activeDestId);
}

export function startTravelTrip(state, destId, who = 'you') {
  const dest = getDestinationConfig(destId);
  if (!dest) return { ok: false, reason: 'invalid' };
  const cost = Number(dest.ticketCoins || 90);
  if ((state.coins || 0) < cost) return { ok: false, reason: 'coins', missing: cost - (state.coins || 0) };
  state.coins = Math.max(0, (state.coins || 0) - cost);
  const now = Date.now();
  const prevStamps = Array.isArray(state.travel?.stamps) ? state.travel.stamps : [];
  const nextStamps = [...new Set([...prevStamps, dest.id])];
  const prevVisits = state.travel?.visits && typeof state.travel.visits === 'object' ? { ...state.travel.visits } : {};
  prevVisits[dest.id] = Number(prevVisits[dest.id] || 0) + 1;
  state.travel = {
    activeDestId: dest.id,
    startedAt: now,
    expiresAt: now + Number(dest.durationMs || 20 * 60 * 1000),
    startedBy: who === 'her' ? 'her' : 'you',
    stamps: nextStamps,
    tripCount: Number(state.travel?.tripCount || 0) + 1,
    visits: prevVisits,
    claimedBucket: Array.isArray(state.travel?.claimedBucket) ? [...state.travel.claimedBucket] : [],
    claimedCitySets: Array.isArray(state.travel?.claimedCitySets) ? [...state.travel.claimedCitySets] : [],
    photoCount: Number(state.travel?.photoCount || 0),
    updatedAt: now,
  };
  const photoNum = (state.scrapbook?.length || 0) + 1;
  const polaroid = {
    id: `pol_travel_${dest.id}_${now}`,
    roomId: dest.id,
    spotId: dest.id,
    tier: 0,
    title: dest.name,
    caption: `Getaway stamp: ${dest.stampLabel}!`,
    dateLabel: `Trip #${state.travel.tripCount} (#${photoNum})`,
    lighting: state.lighting,
  };
  if (Array.isArray(state.scrapbook)) {
    state.scrapbook.unshift(polaroid);
    if (state.scrapbook.length > 36) state.scrapbook = state.scrapbook.slice(0, 36);
  }
  return { ok: true, destination: dest, polaroid, isNewStamp: !prevStamps.includes(dest.id) };
}

export function extendTravelTrip(state, destId) {
  const dest = getDestinationConfig(destId || state?.travel?.activeDestId);
  if (!dest || state?.travel?.activeDestId !== dest.id) return { ok: false, reason: 'not_here' };
  const cost = Number(dest.extendCoins || 45);
  if ((state.coins || 0) < cost) return { ok: false, reason: 'coins', missing: cost - (state.coins || 0) };
  state.coins = Math.max(0, (state.coins || 0) - cost);
  const now = Date.now();
  const base = Math.max(now, Number(state.travel.expiresAt || now));
  state.travel.expiresAt = base + Number(dest.extendDurationMs || 15 * 60 * 1000);
  state.travel.updatedAt = now;
  return { ok: true, destination: dest, expiresAt: state.travel.expiresAt };
}

export function returnHomeFromTravel(state) {
  const prev = getActiveDestination(state);
  if (!state.travel) {
    state.travel = {
      activeDestId: null,
      expiresAt: 0,
      startedAt: 0,
      startedBy: 'you',
      stamps: [],
      tripCount: 0,
      visits: {},
      claimedBucket: [],
      claimedCitySets: [],
      photoCount: 0,
      updatedAt: Date.now(),
    };
  } else if (!Array.isArray(state.travel.claimedCitySets)) {
    state.travel.claimedCitySets = [];
  }
  state.travel.activeDestId = null;
  state.travel.expiresAt = 0;
  state.travel.startedAt = 0;
  state.travel.updatedAt = Date.now();
  return prev;
}

function buildOwnedSouvenirSets(state) {
  return {
    closet: new Set(Array.isArray(state?.ownedCloset) ? state.ownedCloset : []),
    petAcc: new Set(Array.isArray(state?.ownedPetAccessories) ? state.ownedPetAccessories : []),
    wall: new Set(Array.isArray(state?.ownedWalls) ? state.ownedWalls : []),
    floor: new Set(Array.isArray(state?.ownedFloors) ? state.ownedFloors : []),
    sky: new Set(Array.isArray(state?.ownedSkies) ? state.ownedSkies : []),
  };
}

function isSouvenirOwned(ownedSets, item) {
  if (!item) return false;
  if (item.kind === 'closet') return ownedSets.closet.has(item.id);
  if (item.kind === 'petAcc') return ownedSets.petAcc.has(item.id);
  if (item.kind === 'wall') return ownedSets.wall.has(item.id);
  if (item.kind === 'floor') return ownedSets.floor.has(item.id);
  if (item.kind === 'sky') return ownedSets.sky.has(item.id);
  return false;
}

export function countOwnedDestinationSouvenirs(state) {
  const ownedSets = buildOwnedSouvenirSets(state);
  let count = 0;
  for (const it of ALL_DEST_EXCLUSIVES) {
    if (isSouvenirOwned(ownedSets, it)) count += 1;
  }
  return count;
}

export function getTravelBucketProgress(state, bucket) {
  if (!bucket) return 0;
  if (bucket.kind === 'stamps') return Array.isArray(state?.travel?.stamps) ? state.travel.stamps.length : 0;
  if (bucket.kind === 'photos') return Number(state?.travel?.photoCount || 0);
  if (bucket.kind === 'souvenirs') return countOwnedDestinationSouvenirs(state);
  if (bucket.kind === 'citySets') return Array.isArray(state?.travel?.claimedCitySets) ? state.travel.claimedCitySets.length : 0;
  return 0;
}

export function getDestinationCrestTrack(destId) {
  return DEST_CREST_TRACK_MAP.get(destId) || null;
}

export function getCitySetStatus(state, destId) {
  const items = DEST_EXCLUSIVES_MAP.get(destId) || [];
  const ownedSets = buildOwnedSouvenirSets(state);
  let owned = 0;
  for (const it of items) {
    if (isSouvenirOwned(ownedSets, it)) owned += 1;
  }
  const claimed = Array.isArray(state?.travel?.claimedCitySets) && state.travel.claimedCitySets.includes(destId);
  const needed = Math.min(3, items.length);
  const complete = items.length > 0 && owned >= needed;
  const crestTrack = getDestinationCrestTrack(destId);
  return {
    owned,
    total: items.length,
    needed,
    complete,
    claimed,
    rewardCoins: 50,
    crestTrackId: crestTrack?.id || null,
    crestTrackTitle: crestTrack?.title || crestTrack?.name || '',
  };
}

export function claimCitySetReward(state, destId) {
  const dest = getDestinationConfig(destId);
  if (!dest || !state?.travel) return { ok: false, reason: 'invalid' };
  const status = getCitySetStatus(state, destId);
  if (status.claimed) return { ok: false, reason: 'claimed' };
  if (!status.complete) return { ok: false, reason: 'incomplete', owned: status.owned, needed: status.needed };
  const prev = Array.isArray(state.travel.claimedCitySets) ? state.travel.claimedCitySets : [];
  state.travel.claimedCitySets = [...new Set([...prev, destId])];
  state.travel.updatedAt = Date.now();

  const coinBonus = applyCoupleRankCoinBonus(state, status.rewardCoins);
  const crestTrack = getDestinationCrestTrack(destId);
  let unlockedTrackId = null;
  let unlockedTrack = null;
  let duplicateTrackCashback = 0;

  if (crestTrack) {
    if (!Array.isArray(state.ownedTracks)) state.ownedTracks = [...new Set(ALL_FREE_TRACK_IDS)];
    const alreadyOwned =
      state.ownedTracks.includes(crestTrack.id) ||
      (Array.isArray(state.jukebox?.unlockedTracks) && state.jukebox.unlockedTracks.includes(crestTrack.id));
    if (alreadyOwned) {
      duplicateTrackCashback = 45;
    } else {
      state.ownedTracks.push(crestTrack.id);
      if (state.jukebox && Array.isArray(state.jukebox.unlockedTracks)) {
        if (!state.jukebox.unlockedTracks.includes(crestTrack.id)) {
          state.jukebox.unlockedTracks.push(crestTrack.id);
        }
      }
      unlockedTrackId = crestTrack.id;
      unlockedTrack = crestTrack;
    }
  }

  const totalCoins = coinBonus.totalCoins + duplicateTrackCashback;
  state.coins = Math.max(0, Number(state.coins || 0) + totalCoins);
  const xpRes = addCoupleXp(state, 40);

  return {
    ok: true,
    destination: dest,
    coins: totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    duplicateTrackCashback,
    unlockedTrackId,
    unlockedTrack,
    xpGained: xpRes?.gained || 40,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || getCoupleRankInfo(state),
  };
}

const RANK_TITLES = [
  'Sunbeam Newcomers', 'Warm Toast Pals', 'Bakery Sweethearts', 'Matcha Mornings',
  'Cozy Roommates', 'Sunlit Dreamers', 'Honey Jar Keepers', 'Garden Strollers',
  'Lantern Watchers', 'Vinyl Slow Dancers', 'Passport Explorers', 'Postcard Poets',
  'Picnic Champions', 'Cloud Pillow Duo', 'Tea-Table Legends', 'Starlight Builders',
  'City Stamp Collectors', 'Gouache Keepsakes', 'Forever Home Team', 'World-Tour Soulmates',
];

export function getCoupleRankInfo(state) {
  const xp = Math.max(0, Math.floor(Number(state?.coupleRank?.xp || 0)));
  let level = 1;
  let threshold = 0;
  let nextThreshold = 100;
  for (let lv = 1; lv <= 20; lv += 1) {
    const need = 100 + (lv - 1) * 50;
    if (xp >= threshold + need && lv < 20) {
      threshold += need;
      level = lv + 1;
    } else {
      nextThreshold = threshold + need;
      break;
    }
  }
  const claimed = Array.isArray(state?.coupleRank?.claimedLevels) ? state.coupleRank.claimedLevels : [];
  const claimableLevels = [];
  for (let lv = 2; lv <= level; lv += 1) {
    if (!claimed.includes(lv)) claimableLevels.push(lv);
  }
  const coinBonusPct = Math.min(25, Math.floor((level - 1) * 1.35));
  const curXp = Math.max(0, xp - threshold);
  const spanXp = Math.max(1, nextThreshold - threshold);
  return {
    level,
    title: RANK_TITLES[level - 1] || 'World-Tour Soulmates',
    xp,
    levelStartXp: threshold,
    nextLevelXp: nextThreshold,
    progressXp: level >= 20 ? spanXp : curXp,
    spanXp,
    pct: level >= 20 ? 100 : Math.min(100, Math.round((curXp / spanXp) * 100)),
    coinBonusPct,
    claimedLevels: claimed,
    claimableLevels,
  };
}

const HOUSE_COZY_LEVELS = [
  { level: 1, xp: 0, title: 'New Keys' },
  { level: 2, xp: 80, title: 'Fresh Paint' },
  { level: 3, xp: 180, title: 'Warm Hearth' },
  { level: 4, xp: 320, title: 'Tea & Sunbeams' },
  { level: 5, xp: 500, title: 'Sunlit Haven' },
  { level: 6, xp: 720, title: 'Garden Keepers' },
  { level: 7, xp: 980, title: 'Storybook Home' },
  { level: 8, xp: 1300, title: 'Starlight Cottage' },
  { level: 9, xp: 1680, title: 'Heirloom Nook' },
  { level: 10, xp: 2100, title: 'Golden Sanctuary' },
];

export function computeHouseCozyLevel(state) {
  let decorTiers = 0;
  if (state?.spots && typeof state.spots === 'object') {
    for (const spot of Object.values(state.spots)) {
      if (spot && Number.isFinite(Number(spot.unlockedTier))) {
        decorTiers += Math.max(0, Math.floor(Number(spot.unlockedTier)));
      }
    }
  }

  let rawStars = 0;
  if (state?.arcadeMeta?.stars && typeof state.arcadeMeta.stars === 'object') {
    for (const val of Object.values(state.arcadeMeta.stars)) {
      if (Number.isFinite(Number(val)) && Number(val) > 0) {
        rawStars += Math.min(3, Math.floor(Number(val)));
      }
    }
  }
  const gameStars = Math.min(81, rawStars);

  const livingRituals = Math.max(0, Math.floor(Number(state?.livingHome?.rituals?.ritualsDoneTotal || 0)));
  const sharedMeals = Math.max(0, Math.floor(Number(state?.house?.kitchen?.mealsShared || 0)));
  const spaSoaks = Math.max(0, Math.floor(Number(state?.house?.bath?.soakCount || 0)));
  const focusDone = Math.max(0, Math.floor(Number(state?.house?.office?.focusTimer?.completedCount || 0)));
  const totalRituals = livingRituals + sharedMeals + spaSoaks + focusDone;

  const gardenHarvests = Math.max(0, Math.floor(Number(state?.house?.garden?.harvestedCount || 0)));
  const travelStamps = Array.isArray(state?.travel?.stamps) ? state.travel.stamps.length : 0;

  const xp =
    decorTiers * 15 +
    gameStars * 10 +
    totalRituals * 12 +
    gardenHarvests * 12 +
    travelStamps * 35;

  let current = HOUSE_COZY_LEVELS[0];
  let next = HOUSE_COZY_LEVELS[1];
  for (let i = 0; i < HOUSE_COZY_LEVELS.length; i += 1) {
    if (xp >= HOUSE_COZY_LEVELS[i].xp) {
      current = HOUSE_COZY_LEVELS[i];
      next = HOUSE_COZY_LEVELS[i + 1] || null;
    } else {
      break;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      xp,
      nextXp: current.xp,
      pct: 100,
    };
  }

  const span = Math.max(1, next.xp - current.xp);
  const pct = Math.max(0, Math.min(100, Math.round(((xp - current.xp) / span) * 100)));
  return {
    level: current.level,
    title: current.title,
    xp,
    nextXp: next.xp,
    pct,
  };
}

export function applyCoupleRankCoinBonus(state, baseCoins) {
  const safeBase = Math.max(0, Math.round(Number(baseCoins) || 0));
  const info = getCoupleRankInfo(state);
  const rankBonusPct = Math.max(0, Math.min(25, Number(info?.coinBonusPct || 0)));
  const rankBonusCoins = safeBase > 0 && rankBonusPct > 0
    ? Math.max(1, Math.round((safeBase * rankBonusPct) / 100))
    : 0;
  return {
    baseCoins: safeBase,
    rankBonusPct,
    rankBonusCoins,
    totalCoins: safeBase + rankBonusCoins,
  };
}

export function addCoupleXp(state, amount, { ignoreSpaBuff = false, now = Date.now() } = {}) {
  if (!state) return null;
  if (!state.coupleRank || typeof state.coupleRank !== 'object') {
    state.coupleRank = { xp: 0, claimedLevels: [] };
  }
  const prevInfo = getCoupleRankInfo(state);
  const baseGain = Math.max(0, Math.round(Number(amount) || 0));
  const buffs = ignoreSpaBuff ? null : getActiveHouseBuffs(state, now);
  const spaBonusXp = buffs?.spaGlowActive && baseGain > 0
    ? Math.max(1, Math.round((baseGain * buffs.spaGlowXpPct) / 100))
    : 0;
  const gain = baseGain + spaBonusXp;
  state.coupleRank.xp = Math.max(0, Math.floor(Number(state.coupleRank.xp || 0)) + gain);
  const nextInfo = getCoupleRankInfo(state);
  return {
    gained: gain,
    baseGained: baseGain,
    spaBonusXp,
    leveledUp: nextInfo.level > prevInfo.level,
    prevLevel: prevInfo.level,
    newLevel: nextInfo.level,
    rank: nextInfo,
  };
}

export function claimCoupleRankReward(state, level) {
  const lv = Math.floor(Number(level));
  if (!Number.isFinite(lv) || lv < 2 || lv > 20) return { ok: false, reason: 'invalid' };
  const info = getCoupleRankInfo(state);
  if (lv > info.level) return { ok: false, reason: 'locked' };
  if (info.claimedLevels.includes(lv)) return { ok: false, reason: 'claimed' };
  if (!state.coupleRank) state.coupleRank = { xp: 0, claimedLevels: [] };
  state.coupleRank.claimedLevels = [...new Set([...info.claimedLevels, lv])];
  const coins = 30 + lv * 10;
  state.coins = Math.max(0, Number(state.coins || 0) + coins);
  if (state.materials && lv % 2 === 0) {
    state.materials.berries = (state.materials.berries || 0) + 1;
    state.materials.yarn = (state.materials.yarn || 0) + 1;
    state.materials.oak = (state.materials.oak || 0) + 1;
  }
  return { ok: true, level: lv, coins, gotMaterials: lv % 2 === 0 };
}

export function claimTravelBucketReward(state, bucketId) {
  const bucket = (TRAVEL_BUCKET_LIST || []).find((b) => b.id === bucketId);
  if (!bucket) return { ok: false, reason: 'invalid' };
  if (!state.travel) return { ok: false, reason: 'invalid' };
  const claimed = Array.isArray(state.travel.claimedBucket) ? state.travel.claimedBucket : [];
  if (claimed.includes(bucket.id)) return { ok: false, reason: 'claimed' };
  const progress = getTravelBucketProgress(state, bucket);
  if (progress < bucket.target) return { ok: false, reason: 'incomplete', progress, target: bucket.target };
  state.travel.claimedBucket = [...claimed, bucket.id];
  state.travel.updatedAt = Date.now();
  const baseCoins = Number(bucket.coins || 25);
  const coinBonus = applyCoupleRankCoinBonus(state, baseCoins);
  state.coins = Math.max(0, Number(state.coins || 0) + coinBonus.totalCoins);
  const xpAmount = Number(bucket.xp || 30);
  const xpRes = addCoupleXp(state, xpAmount);
  return {
    ok: true,
    bucket,
    coins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    xpGained: xpRes?.gained || xpAmount,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || getCoupleRankInfo(state),
  };
}

export function canBuyItemHere(state, item) {
  if (!item || !item.destinationId) return { allowed: true };
  const active = getActiveDestination(state);
  if (active && active.id === item.destinationId) return { allowed: true, destination: active };
  return { allowed: false, destination: getDestinationConfig(item.destinationId) };
}

/* ==========================================================================
   Full 7-Room House Buffs & Interactive Room Mutations (v17.5)
   ========================================================================== */

const HOUSE_BUFF_DURATION_MS = 30 * 60 * 1000;
const GARDEN_MOISTURE_MS = 4 * 60 * 60 * 1000;
const GARDEN_COOP_WATER_WINDOW_MS = 6 * 60 * 60 * 1000;

export function ensureHouseState(state) {
  if (!state || typeof state !== 'object') return createDefaultHouseState();
  if (!state.house || typeof state.house !== 'object') {
    state.house = createDefaultHouseState();
  } else {
    state.house = sanitizeHouseState(state.house);
  }
  return state.house;
}

export function getActiveHouseBuffs(state, now = Date.now()) {
  const ts = Number.isFinite(Number(now)) ? Number(now) : Date.now();
  const wellFedRemainingMs = Math.max(0, Number(state?.house?.kitchen?.buffUntil || 0) - ts);
  const spaGlowRemainingMs = Math.max(0, Number(state?.house?.bath?.spaBuffUntil || 0) - ts);
  const wellFedActive = wellFedRemainingMs > 0;
  const spaGlowActive = spaGlowRemainingMs > 0;
  return {
    wellFedActive,
    wellFedCoinPct: wellFedActive ? 15 : 0,
    wellFedRemainingMs,
    spaGlowActive,
    spaGlowXpPct: spaGlowActive ? 20 : 0,
    spaGlowRemainingMs,
  };
}

export function getEffectivePlotGrowth(plot, now = Date.now()) {
  if (!plot || typeof plot !== 'object' || !plot.seedId) {
    return {
      growthPts: 0,
      stage: 0,
      moisturePct: 0,
      isWatered: false,
      isReadyToHarvest: false,
    };
  }
  const ts = Number.isFinite(Number(now)) ? Number(now) : Date.now();
  const basePts = Math.max(0, Math.min(100, Math.floor(Number(plot.growthPts || 0))));
  const lastWater = Math.max(Number(plot.lastWateredAt || 0), Number(plot.partnerWateredAt || 0));

  let passivePts = 0;
  let moisturePct = 0;
  if (lastWater > 0 && ts > lastWater) {
    const elapsedMs = ts - lastWater;
    const wetElapsedMs = Math.min(elapsedMs, GARDEN_MOISTURE_MS);
    const flower = findGardenFlower(plot.seedId);
    const rate = Number(flower?.growthRate || 1);
    passivePts = Math.floor((wetElapsedMs / 120000) * rate); // +1 pt per ~2 min while moist
    moisturePct = Math.max(0, Math.min(100, Math.round(((GARDEN_MOISTURE_MS - wetElapsedMs) / GARDEN_MOISTURE_MS) * 100)));
  } else if (lastWater > 0 && ts <= lastWater) {
    moisturePct = 100;
  }

  const growthPts = Math.max(0, Math.min(100, basePts + passivePts));
  return {
    growthPts,
    stage: computeGardenStage(growthPts),
    moisturePct,
    isWatered: moisturePct > 0,
    isReadyToHarvest: growthPts >= 100,
  };
}

/* ---------- Garden Nursery Mutations ---------- */

export function buyGardenSeed(state, flowerId, qty = 1) {
  ensureHouseState(state);
  const flower = findGardenFlower(flowerId);
  if (!flower) return { ok: false, reason: 'invalid_flower' };
  const count = Math.max(1, Math.min(20, Math.floor(Number(qty) || 1)));
  const unitCost = Math.max(0, Math.floor(Number(flower.seedCoins ?? flower.coins ?? 15)));
  const totalCost = unitCost * count;
  if ((state.coins || 0) < totalCost) {
    return { ok: false, reason: 'insufficient_coins', cost: totalCost, missing: totalCost - (state.coins || 0) };
  }
  state.coins = Math.max(0, (state.coins || 0) - totalCost);
  const inv = state.house.garden.seedInventory;
  inv[flower.id] = Math.min(99, (Number(inv[flower.id]) || 0) + count);
  return {
    ok: true,
    flower,
    qty: count,
    cost: totalCost,
    inventoryCount: inv[flower.id],
    remainingCoins: state.coins,
  };
}

export function plantGardenSeed(state, plotId, flowerId, { autoBuy = true, who = null, now = Date.now() } = {}) {
  ensureHouseState(state);
  const plot = state.house.garden.plots.find((p) => p.id === plotId);
  if (!plot) return { ok: false, reason: 'invalid_plot' };
  if (plot.seedId) return { ok: false, reason: 'plot_occupied', plot };
  const flower = findGardenFlower(flowerId);
  if (!flower) return { ok: false, reason: 'invalid_flower' };

  const inv = state.house.garden.seedInventory;
  const owned = Number(inv[flower.id] || 0);
  let boughtSeed = false;
  let coinsSpent = 0;

  if (owned > 0) {
    inv[flower.id] = owned - 1;
    if (inv[flower.id] <= 0) delete inv[flower.id];
  } else if (autoBuy) {
    const cost = Math.max(0, Math.floor(Number(flower.seedCoins ?? flower.coins ?? 15)));
    if ((state.coins || 0) < cost) {
      return { ok: false, reason: 'insufficient_coins', cost, missing: cost - (state.coins || 0) };
    }
    state.coins = Math.max(0, (state.coins || 0) - cost);
    boughtSeed = true;
    coinsSpent = cost;
  } else {
    return { ok: false, reason: 'no_seeds', flower };
  }

  const actor = who === 'her' ? 'her' : (who === 'you' ? 'you' : (state.activePov === 'her' ? 'her' : 'you'));
  plot.seedId = flower.id;
  plot.plantedAt = now;
  plot.growthPts = 10;
  plot.stage = computeGardenStage(10);
  plot.lastWateredAt = now;
  plot.lastWateredBy = actor;
  plot.partnerWateredAt = 0;
  plot.updatedAt = now;

  return {
    ok: true,
    plot: { ...plot },
    flower,
    boughtSeed,
    coinsSpent,
    remainingCoins: state.coins,
  };
}

export function waterGardenPlot(state, plotId, { who = null, now = Date.now() } = {}) {
  ensureHouseState(state);
  const plot = state.house.garden.plots.find((p) => p.id === plotId);
  if (!plot) return { ok: false, reason: 'invalid_plot' };
  if (!plot.seedId) return { ok: false, reason: 'empty_plot', plot };

  const eff = getEffectivePlotGrowth(plot, now);
  if (eff.growthPts >= 100) {
    plot.growthPts = 100;
    plot.stage = 3;
    return { ok: false, reason: 'already_bloomed', plot: { ...plot } };
  }

  const actor = who === 'her' ? 'her' : (who === 'you' ? 'you' : (state.activePov === 'her' ? 'her' : 'you'));
  const prevWaterAt = Number(plot.lastWateredAt || 0);
  const prevWaterBy = plot.lastWateredBy || '';
  const prevPartnerWaterAt = Number(plot.partnerWateredAt || 0);

  const coopWaterBonus = Boolean(
    prevWaterBy &&
    prevWaterBy !== actor &&
    prevWaterAt > 0 &&
    (now - prevWaterAt) <= GARDEN_COOP_WATER_WINDOW_MS &&
    (now - prevPartnerWaterAt) > 60 * 1000,
  );

  const baseWaterGain = 24;
  const coopExtraGrowth = coopWaterBonus ? 20 : 0;
  const growthGain = baseWaterGain + coopExtraGrowth;

  plot.growthPts = Math.min(100, eff.growthPts + growthGain);
  plot.stage = computeGardenStage(plot.growthPts);
  plot.lastWateredAt = now;
  plot.lastWateredBy = actor;
  if (coopWaterBonus) {
    plot.partnerWateredAt = now;
  }
  plot.updatedAt = now;

  let coinBonus = { baseCoins: 0, rankBonusPct: 0, rankBonusCoins: 0, totalCoins: 0 };
  let xpRes = null;
  if (coopWaterBonus) {
    coinBonus = applyCoupleRankCoinBonus(state, 10);
    state.coins = Math.max(0, Number(state.coins || 0) + coinBonus.totalCoins);
    xpRes = addCoupleXp(state, 15, { now });
  } else {
    xpRes = addCoupleXp(state, 5, { now });
  }

  return {
    ok: true,
    plot: { ...plot },
    growthGain,
    coopWaterBonus,
    bonusCoins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    xpGained: xpRes?.gained || 0,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
    readyToHarvest: plot.growthPts >= 100,
  };
}

export function fertilizeGardenPlot(state, plotId, { cost = 12, now = Date.now() } = {}) {
  ensureHouseState(state);
  const plot = state.house.garden.plots.find((p) => p.id === plotId);
  if (!plot) return { ok: false, reason: 'invalid_plot' };
  if (!plot.seedId) return { ok: false, reason: 'empty_plot', plot };

  const eff = getEffectivePlotGrowth(plot, now);
  if (eff.growthPts >= 100) {
    plot.growthPts = 100;
    plot.stage = 3;
    return { ok: false, reason: 'already_bloomed', plot: { ...plot } };
  }

  const fee = Math.max(0, Math.floor(Number(cost) || 12));
  if ((state.coins || 0) < fee) {
    return { ok: false, reason: 'insufficient_coins', cost: fee, missing: fee - (state.coins || 0) };
  }

  state.coins = Math.max(0, (state.coins || 0) - fee);
  plot.growthPts = Math.min(100, eff.growthPts + 30);
  plot.stage = computeGardenStage(plot.growthPts);
  plot.lastWateredAt = now;
  plot.updatedAt = now;

  return {
    ok: true,
    plot: { ...plot },
    cost: fee,
    growthGain: 30,
    remainingCoins: state.coins,
    readyToHarvest: plot.growthPts >= 100,
  };
}

export function harvestGardenPlot(state, plotId, { bouquetRoomId = null, now = Date.now() } = {}) {
  ensureHouseState(state);
  const plot = state.house.garden.plots.find((p) => p.id === plotId);
  if (!plot) return { ok: false, reason: 'invalid_plot' };
  if (!plot.seedId) return { ok: false, reason: 'empty_plot', plot };

  const eff = getEffectivePlotGrowth(plot, now);
  if (eff.growthPts < 100) {
    return { ok: false, reason: 'not_bloomed', growthPts: eff.growthPts, stage: eff.stage };
  }

  const flower = findGardenFlower(plot.seedId) || FALLBACK_GARDEN_FLOWERS[0];
  const baseCoins = Math.max(10, Math.floor(Number(flower.harvestCoins || 36)));
  const coinBonus = applyCoupleRankCoinBonus(state, baseCoins);
  state.coins = Math.max(0, Number(state.coins || 0) + coinBonus.totalCoins);

  const materialKey = ['berries', 'yarn', 'oak'].includes(flower.material) ? flower.material : 'berries';
  if (!state.materials || typeof state.materials !== 'object') {
    state.materials = { berries: 0, yarn: 0, oak: 0 };
  }
  state.materials[materialKey] = (Number(state.materials[materialKey]) || 0) + 1;

  const pressed = state.house.garden.pressedFlowers;
  const isNewPressed = !pressed.includes(flower.id);
  if (isNewPressed) pressed.push(flower.id);

  state.house.garden.harvestedCount = Number(state.house.garden.harvestedCount || 0) + 1;
  plot.bloomCount = Number(plot.bloomCount || 0) + 1;

  if (bouquetRoomId && ALL_HOUSE_ROOM_IDS.includes(bouquetRoomId)) {
    state.house.garden.bouquets[bouquetRoomId] = flower.id;
  }

  plot.seedId = null;
  plot.plantedAt = 0;
  plot.stage = 0;
  plot.growthPts = 0;
  plot.lastWateredAt = 0;
  plot.lastWateredBy = '';
  plot.partnerWateredAt = 0;
  plot.updatedAt = now;

  const xpRes = addCoupleXp(state, 20, { now });

  return {
    ok: true,
    plot: { ...plot },
    flower,
    coins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    materialKey,
    isNewPressed,
    bouquetRoomId: bouquetRoomId && ALL_HOUSE_ROOM_IDS.includes(bouquetRoomId) ? bouquetRoomId : null,
    xpGained: xpRes?.gained || 20,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function placeRoomBouquet(state, roomId, flowerId) {
  ensureHouseState(state);
  if (!ALL_HOUSE_ROOM_IDS.includes(roomId)) {
    return { ok: false, reason: 'invalid_room' };
  }
  if (!flowerId) {
    delete state.house.garden.bouquets[roomId];
    return { ok: true, roomId, flowerId: null };
  }
  const flower = findGardenFlower(flowerId);
  if (!flower) return { ok: false, reason: 'invalid_flower' };
  state.house.garden.bouquets[roomId] = flower.id;
  return { ok: true, roomId, flowerId: flower.id, flower };
}

/* ---------- Office Dual-Desk & Focus Timer Mutations ---------- */

export function equipOrBuyDeskItem(state, { ownerRole = null, slot, itemId, now = Date.now() } = {}) {
  ensureHouseState(state);
  const myRole = state.activePov === 'her' ? 'her' : 'you';
  if (ownerRole && ownerRole !== myRole) {
    return { ok: false, reason: 'not_your_desk', myRole, ownerRole };
  }
  if (!OFFICE_DESK_SLOTS.includes(slot)) {
    return { ok: false, reason: 'invalid_slot' };
  }
  const item = findDeskItem(slot, itemId);
  if (!item) return { ok: false, reason: 'invalid_item' };

  const ownedList = state.house.office.ownedDeskItems;
  const cost = Math.max(0, Math.floor(Number(item.coins || 0)));
  const alreadyOwned = ownedList.includes(item.id) || cost <= 0;
  let purchased = false;

  if (!alreadyOwned) {
    if ((state.coins || 0) < cost) {
      return { ok: false, reason: 'insufficient_coins', cost, missing: cost - (state.coins || 0), item };
    }
    state.coins = Math.max(0, (state.coins || 0) - cost);
    ownedList.push(item.id);
    purchased = true;
  } else if (!ownedList.includes(item.id)) {
    ownedList.push(item.id);
  }

  state.house.office.desks[myRole][slot] = item.id;
  state.house.office.desks[myRole].updatedAt = now;

  return {
    ok: true,
    ownerRole: myRole,
    slot,
    item,
    purchased,
    cost: purchased ? cost : 0,
    remainingCoins: state.coins,
    desk: { ...state.house.office.desks[myRole] },
  };
}

export function startFocusTimer(state, { mode = 'focus', durationSec = 1500, startedBy = null, now = Date.now() } = {}) {
  ensureHouseState(state);
  const secs = Math.max(60, Math.min(7200, Math.floor(Number(durationSec) || 1500)));
  const actor = startedBy === 'her' ? 'her' : (startedBy === 'you' ? 'you' : (state.activePov === 'her' ? 'her' : 'you'));
  const ft = state.house.office.focusTimer;
  ft.active = true;
  ft.mode = mode === 'break' ? 'break' : 'focus';
  ft.durationSec = secs;
  ft.endsAt = now + secs * 1000;
  ft.startedBy = actor;
  ft.updatedAt = now;
  return { ok: true, focusTimer: { ...ft } };
}

export function pauseFocusTimer(state, { now = Date.now() } = {}) {
  ensureHouseState(state);
  const ft = state.house.office.focusTimer;
  if (ft.active && ft.endsAt > now) {
    ft.durationSec = Math.max(60, Math.ceil((ft.endsAt - now) / 1000));
  }
  ft.active = false;
  ft.endsAt = 0;
  ft.updatedAt = now;
  return { ok: true, focusTimer: { ...ft } };
}

export function resetFocusTimer(state, { mode = 'focus', durationSec = 1500, now = Date.now() } = {}) {
  ensureHouseState(state);
  const ft = state.house.office.focusTimer;
  ft.active = false;
  ft.mode = mode === 'break' ? 'break' : 'focus';
  ft.durationSec = Math.max(60, Math.min(7200, Math.floor(Number(durationSec) || 1500)));
  ft.endsAt = 0;
  ft.updatedAt = now;
  return { ok: true, focusTimer: { ...ft } };
}

export function completeFocusTimer(state, { endsAtToken = null, now = Date.now() } = {}) {
  ensureHouseState(state);
  const ft = state.house.office.focusTimer;
  const token = Math.max(0, Math.floor(Number(endsAtToken || ft.endsAt || 0)));
  if (token > 0 && ft.lastCompletedEndsAt === token) {
    return { ok: false, reason: 'already_completed', focusTimer: { ...ft } };
  }

  ft.active = false;
  ft.endsAt = 0;
  ft.completedCount = Number(ft.completedCount || 0) + 1;
  ft.lastCompletedEndsAt = token || now;
  ft.updatedAt = now;

  const coinBonus = applyCoupleRankCoinBonus(state, 30);
  state.coins = Math.max(0, Number(state.coins || 0) + coinBonus.totalCoins);
  const xpRes = addCoupleXp(state, 35, { now });

  return {
    ok: true,
    focusTimer: { ...ft },
    coins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    xpGained: xpRes?.gained || 35,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

/* ---------- Kitchen Cooking & Fridge Notes Mutations ---------- */

export function cookKitchenRecipe(state, recipeId, { who = null, now = Date.now() } = {}) {
  ensureHouseState(state);
  const recipe = findKitchenRecipe(recipeId);
  if (!recipe) return { ok: false, reason: 'invalid_recipe' };

  const cost = Math.max(0, Math.floor(Number(recipe.coins || 0)));
  if ((state.coins || 0) < cost) {
    return { ok: false, reason: 'insufficient_coins', cost, missing: cost - (state.coins || 0), recipe };
  }
  if (recipe.materials && typeof recipe.materials === 'object') {
    for (const key of ['berries', 'yarn', 'oak']) {
      const need = Math.max(0, Math.floor(Number(recipe.materials[key] || 0)));
      if (need > (state.materials?.[key] || 0)) {
        return { ok: false, reason: 'insufficient_materials', missingKey: key, needed: need, recipe };
      }
    }
    for (const key of ['berries', 'yarn', 'oak']) {
      const need = Math.max(0, Math.floor(Number(recipe.materials[key] || 0)));
      if (need > 0) state.materials[key] = Math.max(0, (state.materials[key] || 0) - need);
    }
  }

  state.coins = Math.max(0, (state.coins || 0) - cost);
  const actor = who === 'her' ? 'her' : (who === 'you' ? 'you' : (state.activePov === 'her' ? 'her' : 'you'));
  const servings = Math.max(1, Math.min(4, Math.floor(Number(recipe.servings || 4))));
  const dish = {
    id: `dish_${now}_${Math.random().toString(36).slice(2, 6)}`,
    recipeId: recipe.id,
    cookedBy: actor,
    cookedAt: now,
    servingsLeft: servings,
    eatenBy: [],
  };

  state.house.kitchen.counterDish = dish;
  if (!state.house.kitchen.cookedRecipes.includes(recipe.id)) {
    state.house.kitchen.cookedRecipes.push(recipe.id);
  }
  state.house.kitchen.updatedAt = now;

  const xpRes = addCoupleXp(state, 15, { now });

  return {
    ok: true,
    dish: { ...dish },
    recipe,
    cost,
    remainingCoins: state.coins,
    xpGained: xpRes?.gained || 15,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function eatCounterDish(state, { who = null, now = Date.now() } = {}) {
  ensureHouseState(state);
  const dish = state.house.kitchen.counterDish;
  if (!dish || dish.servingsLeft <= 0) {
    return { ok: false, reason: 'no_dish' };
  }

  const actor = who === 'her' ? 'her' : (who === 'you' ? 'you' : (state.activePov === 'her' ? 'her' : 'you'));
  const other = actor === 'her' ? 'you' : 'her';
  const prevEaten = Array.isArray(dish.eatenBy) ? dish.eatenBy : [];
  const sharedMealBonus = prevEaten.includes(other) && !prevEaten.includes(actor);

  const nextEaten = [...new Set([...prevEaten, actor])];
  const nextServings = Math.max(0, dish.servingsLeft - 1);
  const dishId = dish.id;
  const recipeId = dish.recipeId;

  dish.eatenBy = nextEaten;
  dish.servingsLeft = nextServings;
  if (nextServings <= 0) {
    state.house.kitchen.counterDish = null;
  }

  // Grant Well-Fed 30m buff (+15% mini-game coins) + treat nook pet
  state.house.kitchen.buffUntil = Math.max(Number(state.house.kitchen.buffUntil || 0), now + HOUSE_BUFF_DURATION_MS);
  state.house.kitchen.updatedAt = now;

  if (!state.petCare || typeof state.petCare !== 'object') {
    state.petCare = { hunger: 82, affection: 78, lastFedAt: 0, lastPetAt: 0, mood: 'happy' };
  }
  state.petCare.hunger = Math.min(100, Math.max(0, Number(state.petCare.hunger ?? 82) + 15));
  state.petCare.affection = Math.min(100, Math.max(0, Number(state.petCare.affection ?? 78) + 10));
  state.petCare.lastFedAt = now;
  state.petCare.mood = 'happy';

  let coinBonus = { baseCoins: 0, rankBonusPct: 0, rankBonusCoins: 0, totalCoins: 0 };
  if (sharedMealBonus) {
    state.house.kitchen.mealsShared = Number(state.house.kitchen.mealsShared || 0) + 1;
    coinBonus = applyCoupleRankCoinBonus(state, 15);
    state.coins = Math.max(0, Number(state.coins || 0) + coinBonus.totalCoins);
  }
  const xpAmount = sharedMealBonus ? 20 : 10;
  const xpRes = addCoupleXp(state, xpAmount, { now });

  return {
    ok: true,
    dishId,
    recipeId,
    servingsLeft: nextServings,
    sharedMealBonus,
    bonusCoins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    buffUntil: state.house.kitchen.buffUntil,
    xpGained: xpRes?.gained || xpAmount,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function addFridgeNote(state, { text, author = null, color = 'butter', now = Date.now() } = {}) {
  ensureHouseState(state);
  const clean = cleanHouseText(text, 90);
  if (!clean) return { ok: false, reason: 'empty' };

  const writer = author === 'her' ? 'her' : (author === 'you' ? 'you' : (state.activePov === 'her' ? 'her' : 'you'));
  const note = {
    id: `note_${now}_${Math.random().toString(36).slice(2, 6)}`,
    text: clean,
    author: writer,
    color: HOUSE_NOTE_COLORS.includes(color) ? color : 'butter',
    done: false,
    ts: now,
  };
  state.house.kitchen.fridgeNotes.unshift(note);
  if (state.house.kitchen.fridgeNotes.length > 12) {
    state.house.kitchen.fridgeNotes = state.house.kitchen.fridgeNotes.slice(0, 12);
  }
  state.house.kitchen.updatedAt = now;
  return { ok: true, note, notes: state.house.kitchen.fridgeNotes };
}

export function toggleFridgeNote(state, noteId, { now = Date.now() } = {}) {
  ensureHouseState(state);
  const note = state.house.kitchen.fridgeNotes.find((n) => n.id === noteId);
  if (!note) return { ok: false, reason: 'not_found' };
  note.done = !note.done;
  state.house.kitchen.updatedAt = now;
  return { ok: true, note: { ...note } };
}

export function deleteFridgeNote(state, noteId, { now = Date.now() } = {}) {
  ensureHouseState(state);
  const before = state.house.kitchen.fridgeNotes.length;
  state.house.kitchen.fridgeNotes = state.house.kitchen.fridgeNotes.filter((n) => n.id !== noteId);
  if (state.house.kitchen.fridgeNotes.length === before) {
    return { ok: false, reason: 'not_found' };
  }
  state.house.kitchen.updatedAt = now;
  return { ok: true, notes: state.house.kitchen.fridgeNotes };
}

/* ---------- Spa Bath & Living Room Mutations ---------- */

export function buyOrSelectBathBomb(state, bombId, { now = Date.now() } = {}) {
  ensureHouseState(state);
  const bomb = findBathBomb(bombId);
  if (!bomb) return { ok: false, reason: 'invalid_bomb' };

  const ownedBombs = state.house.bath.ownedBombs;
  const cost = Math.max(0, Math.floor(Number(bomb.coins || 0)));
  const alreadyOwned = ownedBombs.includes(bomb.id) || cost <= 0;
  let purchased = false;

  if (!alreadyOwned) {
    if ((state.coins || 0) < cost) {
      return { ok: false, reason: 'insufficient_coins', cost, missing: cost - (state.coins || 0), bomb };
    }
    state.coins = Math.max(0, (state.coins || 0) - cost);
    ownedBombs.push(bomb.id);
    purchased = true;
  } else if (!ownedBombs.includes(bomb.id)) {
    ownedBombs.push(bomb.id);
  }

  state.house.bath.activeBombId = bomb.id;
  state.house.bath.updatedAt = now;

  return {
    ok: true,
    bomb,
    purchased,
    cost: purchased ? cost : 0,
    remainingCoins: state.coins,
  };
}

export function soakInSpaTub(state, { now = Date.now() } = {}) {
  ensureHouseState(state);
  state.house.bath.spaBuffUntil = Math.max(Number(state.house.bath.spaBuffUntil || 0), now + HOUSE_BUFF_DURATION_MS);
  state.house.bath.soakCount = Number(state.house.bath.soakCount || 0) + 1;
  state.house.bath.updatedAt = now;

  const xpRes = addCoupleXp(state, 15, { now });

  return {
    ok: true,
    activeBombId: state.house.bath.activeBombId,
    spaBuffUntil: state.house.bath.spaBuffUntil,
    soakCount: state.house.bath.soakCount,
    xpGained: xpRes?.gained || 15,
    spaBonusXp: xpRes?.spaBonusXp || 0,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function toggleLivingFireplace(state, { now = Date.now() } = {}) {
  ensureHouseState(state);
  state.house.living.fireplaceOn = !state.house.living.fireplaceOn;
  state.house.living.updatedAt = now;
  return { ok: true, fireplaceOn: state.house.living.fireplaceOn };
}

export function toggleLivingCinemaDim(state, forceVal = null, { now = Date.now() } = {}) {
  ensureHouseState(state);
  state.house.living.cinemaDim = typeof forceVal === 'boolean' ? forceVal : !state.house.living.cinemaDim;
  state.house.living.updatedAt = now;
  return { ok: true, cinemaDim: state.house.living.cinemaDim, updatedAt: now };
}

export function cycleLivingBlanketColor(state, nextColor = null, { now = Date.now() } = {}) {
  ensureHouseState(state);
  const cur = state.house.living.blanketColor || 'cream';
  const resolved = nextColor && HOUSE_BLANKET_COLORS.includes(nextColor)
    ? nextColor
    : HOUSE_BLANKET_COLORS[(HOUSE_BLANKET_COLORS.indexOf(cur) + 1) % HOUSE_BLANKET_COLORS.length];
  state.house.living.blanketColor = resolved;
  state.house.living.updatedAt = now;
  return { ok: true, blanketColor: resolved };
}

export function toggleBathCandles(state, { now = Date.now() } = {}) {
  ensureHouseState(state);
  state.house.bath.candlesOn = !state.house.bath.candlesOn;
  state.house.bath.updatedAt = now;
  return { ok: true, candlesOn: state.house.bath.candlesOn };
}

export function cycleBathRubberDuck(state, nextColor = null, { now = Date.now() } = {}) {
  ensureHouseState(state);
  const cur = state.house.bath.rubberDuckColor || 'butter';
  const resolved = nextColor && HOUSE_DUCK_COLORS.includes(nextColor)
    ? nextColor
    : HOUSE_DUCK_COLORS[(HOUSE_DUCK_COLORS.indexOf(cur) + 1) % HOUSE_DUCK_COLORS.length];
  state.house.bath.rubberDuckColor = resolved;
  state.house.bath.updatedAt = now;
  return { ok: true, rubberDuckColor: resolved };
}
