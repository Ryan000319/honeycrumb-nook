// Second Home v17.5: Full 7-Room House Interactive Features & Bulletproof Identity UI
// Modals & Overlays: Comic Role Picker, Room Identity Card, Synced YouTube Watch-Together Cinema,
// Dual-Desk Studio Designer, Co-Op Pomodoro Focus Timer, Garden Flower Nursery & Bouquets,
// Kitchen Stove & Couple's Fridge, Hinoki Spa Bath Bombs, and 2-Story Cutaway House Floorplan Map.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis, ZERO blur filters,
// ZERO shadow filters, 100% GPU-composited animations (transform/opacity only), #3B2820 comic style.

import * as Catalog from './catalog.js';
import { ICONS, renderIcon as rawRenderIcon } from './icons.js';
import { renderChibiAvatar } from './art-avatars.js';
import { renderFlowerSvg, renderLivingBouquetSvg } from './art-house-rooms.js';
import { sound as defaultSound } from './audio.js';
import {
  ALL_HOUSE_ROOM_IDS,
  HOUSE_BLANKET_COLORS,
  HOUSE_NOTE_COLORS,
  HOUSE_DUCK_COLORS,
  OFFICE_DESK_SLOTS,
  ensureHouseState,
  computeGardenStage,
  getEffectivePlotGrowth,
  getActiveHouseBuffs,
  buyGardenSeed,
  plantGardenSeed,
  waterGardenPlot,
  fertilizeGardenPlot,
  harvestGardenPlot,
  placeRoomBouquet,
  equipOrBuyDeskItem,
  startFocusTimer,
  pauseFocusTimer,
  resetFocusTimer,
  completeFocusTimer,
  cookKitchenRecipe,
  eatCounterDish,
  addFridgeNote,
  toggleFridgeNote,
  deleteFridgeNote,
  buyOrSelectBathBomb,
  soakInSpaTub,
  toggleLivingFireplace,
  toggleLivingCinemaDim,
  cycleLivingBlanketColor,
  toggleBathCandles,
  cycleBathRubberDuck,
  getPartnerDisplayName,
  getEffectiveLook,
} from './state.js';

const INK = '#3B2820';
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const TV_DRIFT_SEEK_SEC = 1.8;
const MAX_TV_QUEUE = 12;
const MAX_ACTIVE_REACTIONS = 18;
const GARDEN_COOP_WATER_WINDOW_MS = 6 * 60 * 60 * 1000;

/* ============================================================================
   1. Locked Fallback Catalogs (used cleanly if catalog.js hasn't loaded a slice)
   ============================================================================ */

const FALLBACK_ROOMS_META = {
  bakery:  { id: 'bakery',  name: 'Bakery Nook',      shortLabel: 'Bakery',   icon: 'roomBakery' },
  living:  { id: 'living',  name: 'Living Room',      shortLabel: 'Living',   icon: 'roomLiving' },
  kitchen: { id: 'kitchen', name: 'Home Kitchen',     shortLabel: 'Kitchen',  icon: 'roomKitchen' },
  office:  { id: 'office',  name: 'Couple Studio',    shortLabel: 'Office',   icon: 'roomOffice' },
  garden:  { id: 'garden',  name: 'Sunlit Garden',    shortLabel: 'Garden',   icon: 'roomGarden' },
  loft:    { id: 'loft',    name: 'Bedroom Loft',     shortLabel: 'Loft',     icon: 'roomLoft' },
  bath:    { id: 'bath',    name: 'Hinoki Spa Bath',  shortLabel: 'Spa Bath', icon: 'roomBath' },
};

const FALLBACK_TV_PRESETS = [
  { id: 'ch_lofi',      videoId: 'jfKfPfyJRdk', title: 'Lo-Fi Beats Radio',       tag: 'Chill',   color: '#FDE8ED' },
  { id: 'ch_fireplace', videoId: 'L_LUpnjgPso', title: 'Crackling Hearth Fire',   tag: 'Warm',    color: '#FDE9E0' },
  { id: 'ch_jazz',      videoId: 'Dx5qFachd3A', title: 'Rainy Coffeehouse Jazz',  tag: 'Jazz',    color: '#E8F0FA' },
  { id: 'ch_cooking',   videoId: '4xDzrJKXOOY', title: 'Cozy Synth & Cafe Vibes', tag: 'Cafe',    color: '#FEF5D8' },
  { id: 'ch_catcafe',   videoId: 'tpiyEe_CqB4', title: 'Sleepy Cat Cafe',         tag: 'Cute',    color: '#EAF4E2' },
  { id: 'ch_walks',     videoId: 'eZe4Q_58UTU', title: 'Rainy Tokyo Walk',        tag: 'Travel',  color: '#F2ECFA' },
];

const FALLBACK_TV_REACTIONS = [
  { id: 'heart',   label: 'Love',    icon: 'heart',      bg: '#FDE8ED' },
  { id: 'laugh',   label: 'Haha',    icon: 'laughComic', bg: '#FEF5D8' },
  { id: 'popcorn', label: 'Snack',   icon: 'popcorn',    bg: '#FDE9E0' },
  { id: 'blanket', label: 'Cozy',    icon: 'blanket',    bg: '#EAF4E2' },
  { id: 'music',   label: 'Vibe',    icon: 'music',      bg: '#F2ECFA' },
];

const DESK_SLOT_TABS = [
  { id: 'desk',     label: 'Desk' },
  { id: 'mat',      label: 'Mat' },
  { id: 'tech',     label: 'Tech' },
  { id: 'keyboard', label: 'Keyboard' },
  { id: 'lamp',     label: 'Lamp' },
  { id: 'drink',    label: 'Drink' },
  { id: 'buddy',    label: 'Buddy' },
  { id: 'wall',     label: 'Pegboard' },
];

const FALLBACK_DESK_CATALOG = {
  desk: [
    { id: 'oak',    name: 'Warm Oak Desk',       coins: 0,  color: '#DDA974', accent: '#B97E49', desc: 'Honey-grained oak studio desk' },
    { id: 'cream',  name: 'Cream Lacquer Desk',  coins: 0,  color: '#FFF6E5', accent: '#DECAA8', desc: 'Whipped-cream cottage desk' },
    { id: 'walnut', name: 'Walnut Studio Desk',  coins: 40, color: '#9D6A49', accent: '#6E452B', desc: 'Rich toasted walnut wood' },
    { id: 'blush',  name: 'Blush Maple Desk',    coins: 45, color: '#F7CFD7', accent: '#D999A8', desc: 'Soft strawberry-milk maple' },
    { id: 'sage',   name: 'Sage Cottage Desk',   coins: 45, color: '#C5DEB8', accent: '#8CB57B', desc: 'Calm botanical sage finish' },
  ],
  mat: [
    { id: 'linen',       name: 'Oat Linen Mat',      coins: 0,  color: '#F2E5CF', accent: '#DEC9A7' },
    { id: 'sakura',      name: 'Sakura Felt Mat',    coins: 0,  color: '#FBD6E0', accent: '#F2A8BD' },
    { id: 'matcha_grid', name: 'Matcha Grid Mat',    coins: 25, color: '#D3EBC4', accent: '#9FC988' },
    { id: 'starry',      name: 'Starlight Felt Mat', coins: 30, color: '#C7C6F0', accent: '#FFE68C' },
    { id: 'peach_check', name: 'Peach Check Mat',    coins: 25, color: '#FCDDC7', accent: '#F2B28B' },
  ],
  tech: [
    { id: 'pastel_monitor', name: 'Pastel Monitor',      coins: 0,  color: '#B8DCF2', accent: '#FFF7E8' },
    { id: 'cozy_laptop',    name: 'Cozy Laptop',         coins: 0,  color: '#F6DCE4', accent: '#FFF7E8' },
    { id: 'dual_monitors',  name: 'Dual Studio Monitors',coins: 65, color: '#A9D4EC', accent: '#F5E7D0' },
    { id: 'retro_mac',      name: 'Retro Cream Desktop', coins: 55, color: '#F5E7CC', accent: '#A8D4C2' },
    { id: 'art_tablet',     name: 'Artist Pen Display',  coins: 60, color: '#D9CDF2', accent: '#FFE0A3' },
  ],
  keyboard: [
    { id: 'cream_mech',    name: 'Cream Mechanical',    coins: 0,  color: '#FFF4DE', accent: '#E88765' },
    { id: 'berry_keys',    name: 'Berry Keycaps',       coins: 0,  color: '#F9C4D0', accent: '#E06884' },
    { id: 'mint_keys',     name: 'Mint Pastel Keys',    coins: 30, color: '#C9EBD8', accent: '#79B896' },
    { id: 'midnight_glow', name: 'Starlight Glow Board',coins: 40, color: '#585378', accent: '#FFE584' },
  ],
  lamp: [
    { id: 'brass_banker',  name: 'Brass Banker Lamp',    coins: 0,  color: '#73B282', accent: '#F2C96B' },
    { id: 'mushroom_glow', name: 'Mushroom Glow Lamp',   coins: 0,  color: '#F7A9B8', accent: '#FFF1B8' },
    { id: 'lightbar',      name: 'Warm Monitor Lightbar',coins: 35, color: '#5D524A', accent: '#FFE99D' },
    { id: 'sunset_lamp',   name: 'Golden Sunset Lamp',   coins: 45, color: '#F7A167', accent: '#FFD97A' },
  ],
  drink: [
    { id: 'matcha_mug',     name: 'Warm Matcha Mug',   coins: 0,  color: '#A5CE88', accent: '#FFF9EE' },
    { id: 'boba_cup',       name: 'Brown Sugar Boba',  coins: 0,  color: '#E8B884', accent: '#5A3A28' },
    { id: 'iced_coffee',    name: 'Iced Oat Latte',    coins: 25, color: '#D49F72', accent: '#FFF7E8' },
    { id: 'cat_teacup',     name: 'Calico Cat Teacup', coins: 30, color: '#FFF3DC', accent: '#E88F60' },
    { id: 'berry_smoothie', name: 'Berry Smoothie',    coins: 25, color: '#F499B0', accent: '#FFF5F8' },
  ],
  buddy: [
    { id: 'succulent',    name: 'Potted Succulent',   coins: 0,  color: '#8CC47C', accent: '#E08B67' },
    { id: 'mini_plush',   name: 'Mini Toast Plush',   coins: 0,  color: '#F2C88B', accent: '#E88B9A' },
    { id: 'monstera',     name: 'Baby Monstera',      coins: 30, color: '#6FB072', accent: '#FFF3DE' },
    { id: 'lucky_cat',    name: 'Lucky Bakery Cat',   coins: 40, color: '#FFF9EE', accent: '#F2C96B' },
    { id: 'couple_frame', name: 'Framed Couple Photo',coins: 35, color: '#E8B377', accent: '#F7B7C4' },
  ],
  wall: [
    { id: 'headphones_polaroids', name: 'Headphones & Polaroids', coins: 0,  color: '#F4A2B2', accent: '#FFF9EE' },
    { id: 'fairy_postcards',      name: 'Fairy Light Postcards',  coins: 0,  color: '#FFE68C', accent: '#BCE3F7' },
    { id: 'notes_calendar',       name: 'Pinboard & Calendar',    coins: 35, color: '#D9AF7E', accent: '#A9D697' },
    { id: 'mini_vinyls',          name: 'Mini Vinyl Shelf',       coins: 45, color: '#6D5464', accent: '#F5C451' },
  ],
};

const FALLBACK_GARDEN_FLOWERS = [
  { id: 'flower_tulip',          name: 'Butter Tulip',      seedCoins: 15, harvestCoins: 34, material: 'berries', color: '#F8D46B', accent: '#F49D52', desc: 'Sunny spring cup petals' },
  { id: 'flower_sunflower',      name: 'Honey Sunflower',   seedCoins: 18, harvestCoins: 40, material: 'oak',     color: '#F7C948', accent: '#7D4F32', desc: 'Cheerful golden crown' },
  { id: 'flower_lavender',       name: 'Cloud Lavender',    seedCoins: 20, harvestCoins: 42, material: 'yarn',    color: '#B99CE4', accent: '#E4D6FA', desc: 'Calming violet sprigs' },
  { id: 'flower_strawberry',     name: 'Berry Blossom',     seedCoins: 22, harvestCoins: 45, material: 'berries', color: '#F47A8A', accent: '#FFFDF7', desc: 'Sweet garden berries' },
  { id: 'flower_sakura_bonsai',  name: 'Sakura Bonsai',     seedCoins: 30, harvestCoins: 60, material: 'oak',     color: '#FBB7C9', accent: '#F47E9E', desc: 'Miniature cherry tree' },
  { id: 'flower_matcha_tea',     name: 'Matcha Tea Sprout', seedCoins: 24, harvestCoins: 50, material: 'berries', color: '#8DC673', accent: '#C6E7AE', desc: 'Velvety Uji tea leaves' },
  { id: 'flower_hydrangea',      name: 'Blue Hydrangea',    seedCoins: 25, harvestCoins: 52, material: 'yarn',    color: '#8CBCEB', accent: '#C4E0FA', desc: 'Raindrop cloud clusters' },
  { id: 'flower_peach_rose',     name: 'Peach Cream Rose',  seedCoins: 26, harvestCoins: 55, material: 'yarn',    color: '#F8B09A', accent: '#FFE0D4', desc: 'Velvet apricot petals' },
  { id: 'flower_jasmine',        name: 'Moonlit Jasmine',   seedCoins: 28, harvestCoins: 58, material: 'berries', color: '#FFF8E8', accent: '#F7DA7A', desc: 'Starry twilight scent' },
  { id: 'flower_marigold',       name: 'Golden Marigold',   seedCoins: 16, harvestCoins: 36, material: 'oak',     color: '#F69D48', accent: '#FFD466', desc: 'Warm autumn pom-poms' },
  { id: 'flower_clover',         name: 'Lucky Four-Clover', seedCoins: 14, harvestCoins: 32, material: 'berries', color: '#78C276', accent: '#B4E6A8', desc: 'Cozy luck charm leaves' },
  { id: 'flower_rainbow_orchid', name: 'Rainbow Orchid',    seedCoins: 38, harvestCoins: 76, material: 'yarn',    color: '#F29AD0', accent: '#8CD7F5', desc: 'Rare pastel prism bloom' },
];

const FALLBACK_KITCHEN_RECIPES = [
  { id: 'recipe_strawberry_stack', name: 'Strawberry Pancake Stack', coins: 22, servings: 4, color: '#F4B876', accent: '#EE6D7F', desc: 'Fluffy souffled pancakes with fresh berries & honey' },
  { id: 'recipe_cozy_ramen',       name: 'Cozy Miso Ramen',          coins: 28, servings: 4, color: '#F2B864', accent: '#79B66F', desc: 'Steaming miso broth, soft egg & spring onions' },
  { id: 'recipe_matcha_tiramisu',  name: 'Matcha Tiramisu',          coins: 26, servings: 4, color: '#9AC77E', accent: '#FFF7E8', desc: 'Layered mascarpone dusted in Uji matcha' },
  { id: 'recipe_honey_bento',      name: 'Honey Glaze Bento',        coins: 24, servings: 4, color: '#F7D27A', accent: '#E8836B', desc: 'Cute rice balls, glazed veggies & tamago' },
  { id: 'recipe_sunday_pasta',     name: 'Sunday Cream Pasta',       coins: 25, servings: 4, color: '#F9DC8C', accent: '#E36B5B', desc: 'Twirled butter-tomato ribbon pasta & basil' },
  { id: 'recipe_kaya_toast',       name: 'Kaya Toast Platter',       coins: 18, servings: 4, color: '#E0A868', accent: '#9EC97E', desc: 'Crisp toast with pandan kaya & cold butter' },
  { id: 'recipe_berry_tart',       name: 'Warm Berry Tart',          coins: 24, servings: 4, color: '#E87A8E', accent: '#F4C67A', desc: 'Golden pastry shell packed with custard & berries' },
  { id: 'recipe_warm_dumplings',   name: 'Steaming Soup Dumplings',  coins: 26, servings: 4, color: '#FFF3DF', accent: '#DF9B64', desc: 'Bamboo steamer of plump savory broth pockets' },
];

const FALLBACK_BATH_BOMBS = [
  { id: 'bomb_sakura',    name: 'Sakura Petal Soak',   coins: 0,  waterColor: '#FFD6E4', bubbleColor: '#FFF1F6', petalColor: '#F488A6', desc: 'Drifting cherry petals & sweet blossom steam' },
  { id: 'bomb_yuzu',      name: 'Yuzu Honey Soak',     coins: 0,  waterColor: '#FFEBA8', bubbleColor: '#FFFBE6', petalColor: '#F5B83D', desc: 'Floating winter yuzu slices & warm citrus mist' },
  { id: 'bomb_lavender',  name: 'Lavender Mist Bomb',  coins: 25, waterColor: '#DFD0FA', bubbleColor: '#F5F0FF', petalColor: '#9C7AD6', desc: 'Dreamy lavender fizz for sleepy evenings' },
  { id: 'bomb_matcha',    name: 'Matcha Milk Soak',    coins: 25, waterColor: '#CBEAC2', bubbleColor: '#F1FAEE', petalColor: '#6EA862', desc: 'Silky green-tea milk bath with herbal calm' },
  { id: 'bomb_ocean',     name: 'Ocean Mint Fizz',     coins: 30, waterColor: '#B4ECF4', bubbleColor: '#EAFBFF', petalColor: '#4BAAC0', desc: 'Sparkling sea-salt mint fizz & eucalyptus' },
  { id: 'bomb_starlight', name: 'Starlight Rose Bomb', coins: 35, waterColor: '#F5C6E8', bubbleColor: '#FFF2FB', petalColor: '#FFE27A', desc: 'Shimmering pastel twilight bath with gold stars' },
];

const BLANKET_SWATCHES = {
  cream:    { label: 'Cream',    hex: '#FFF3DC' },
  rose:     { label: 'Rose',     hex: '#F9B4C6' },
  sage:     { label: 'Sage',     hex: '#B5DBAA' },
  butter:   { label: 'Butter',   hex: '#FCE082' },
  lavender: { label: 'Lavender', hex: '#D4C2F7' },
};

const NOTE_SWATCHES = {
  butter: { label: 'Butter', bg: '#FEF1B8', border: '#D4A842' },
  rose:   { label: 'Rose',   bg: '#FDD8E2', border: '#D67B92' },
  matcha: { label: 'Matcha', bg: '#DCF0CE', border: '#75A65E' },
  sky:    { label: 'Sky',    bg: '#D8ECFC', border: '#6B99C9' },
  cream:  { label: 'Cream',  bg: '#FFF9EE', border: '#B99874' },
};

const DUCK_SWATCHES = {
  butter:   { label: 'Butter',   hex: '#F9D65C', wing: '#E8B838' },
  rose:     { label: 'Rose',     hex: '#F7A6BA', wing: '#DE7C96' },
  mint:     { label: 'Mint',     hex: '#A7DFBC', wing: '#76BE92' },
  sky:      { label: 'Sky',      hex: '#9ED4F4', wing: '#6CB1DC' },
  lavender: { label: 'Lavender', hex: '#CBB8F2', wing: '#A38CD6' },
};

const ICON_FALLBACK_MAP = {
  roomLiving: 'home',
  roomKitchen: 'utensils',
  roomOffice: 'star',
  roomBath: 'sparkle',
  houseMap: 'map',
  crownKey: 'crown',
  heartKey: 'heart',
  shieldKey: 'lock',
  switchRole: 'users',
  tvScreen: 'play',
  fireplace: 'flame',
  popcorn: 'star',
  laughComic: 'laugh',
  blanket: 'heart',
  stovePot: 'utensils',
  fridgeNote: 'notes',
  deskStudio: 'decor',
  focusClock: 'clock',
  wateringCan: 'sparkle',
  seedPacket: 'leaf',
  flowerBloom: 'flower',
  bathTub: 'sparkle',
  bathBomb: 'sparkle',
  rubberDuck: 'star',
};

/* ============================================================================
   2. Pure Utility Helpers
   ============================================================================ */

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function icon(name, size = 18, extraClass = '') {
  const key = name && Object.prototype.hasOwnProperty.call(ICONS, name)
    ? name
    : (ICON_FALLBACK_MAP[name] && Object.prototype.hasOwnProperty.call(ICONS, ICON_FALLBACK_MAP[name])
      ? ICON_FALLBACK_MAP[name]
      : 'sparkle');
  return rawRenderIcon(key, size, extraClass);
}

function getRoomsList() {
  const byId = new Map();
  if (Array.isArray(Catalog.ROOMS_CATALOG)) {
    for (const r of Catalog.ROOMS_CATALOG) {
      if (r && r.id) byId.set(r.id, r);
    }
  }
  return ALL_HOUSE_ROOM_IDS.map((id) => {
    const live = byId.get(id);
    const fb = FALLBACK_ROOMS_META[id];
    return live ? { ...fb, ...live } : fb;
  }).filter(Boolean);
}

function getRoomMeta(roomId) {
  return getRoomsList().find((r) => r.id === roomId) || FALLBACK_ROOMS_META[roomId] || FALLBACK_ROOMS_META.bakery;
}

function getTvPresets() {
  return Array.isArray(Catalog.LIVING_TV_PRESETS) && Catalog.LIVING_TV_PRESETS.length > 0
    ? Catalog.LIVING_TV_PRESETS
    : FALLBACK_TV_PRESETS;
}

function getTvReactions() {
  return Array.isArray(Catalog.TV_REACTIONS) && Catalog.TV_REACTIONS.length > 0
    ? Catalog.TV_REACTIONS
    : FALLBACK_TV_REACTIONS;
}

function getDeskCatalog() {
  const live = Catalog.OFFICE_DESK_CATALOG;
  if (live && typeof live === 'object') {
    const merged = {};
    for (const slot of OFFICE_DESK_SLOTS) {
      const fbList = FALLBACK_DESK_CATALOG[slot] || [];
      const liveList = Array.isArray(live[slot]) && live[slot].length > 0 ? live[slot] : fbList;
      merged[slot] = liveList.map((item) => {
        const fb = fbList.find((x) => x.id === item.id) || {};
        return { ...fb, ...item };
      });
    }
    return merged;
  }
  return FALLBACK_DESK_CATALOG;
}

function getFlowersList() {
  const live = Array.isArray(Catalog.GARDEN_FLOWERS) && Catalog.GARDEN_FLOWERS.length > 0
    ? Catalog.GARDEN_FLOWERS
    : null;
  if (!live) return FALLBACK_GARDEN_FLOWERS;
  return live.map((item) => {
    const fb = FALLBACK_GARDEN_FLOWERS.find((x) => x.id === item.id) || {};
    return { ...fb, ...item };
  });
}

function findFlower(flowerId) {
  return getFlowersList().find((f) => f.id === flowerId) || FALLBACK_GARDEN_FLOWERS[0];
}

function getRecipesList() {
  const live = Array.isArray(Catalog.KITCHEN_RECIPES) && Catalog.KITCHEN_RECIPES.length > 0
    ? Catalog.KITCHEN_RECIPES
    : null;
  if (!live) return FALLBACK_KITCHEN_RECIPES;
  return live.map((item) => {
    const fb = FALLBACK_KITCHEN_RECIPES.find((x) => x.id === item.id) || {};
    return { ...fb, ...item };
  });
}

function findRecipe(recipeId) {
  return getRecipesList().find((r) => r.id === recipeId) || FALLBACK_KITCHEN_RECIPES[0];
}

function getBathBombsList() {
  const live = Array.isArray(Catalog.BATH_BOMBS) && Catalog.BATH_BOMBS.length > 0
    ? Catalog.BATH_BOMBS
    : null;
  if (!live) return FALLBACK_BATH_BOMBS;
  return live.map((item) => {
    const fb = FALLBACK_BATH_BOMBS.find((x) => x.id === item.id) || {};
    return {
      ...fb,
      ...item,
      waterColor: item.waterColor || item.waterTint || fb.waterColor || '#FFD6E4',
      bubbleColor: item.bubbleColor || item.bubbleTint || fb.bubbleColor || '#FFF1F6',
      petalColor: item.petalColor || item.accent || fb.petalColor || '#F488A6',
    };
  });
}

function findBathBomb(bombId) {
  return getBathBombsList().find((b) => b.id === bombId) || getBathBombsList()[0];
}

export function parseYouTubeVideoId(rawInput) {
  const text = String(rawInput ?? '').trim();
  if (!text) return null;
  if (YOUTUBE_ID_RE.test(text)) return text;

  const withProto = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const parsed = new URL(withProto);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return YOUTUBE_ID_RE.test(seg) ? seg : null;
    }
    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YOUTUBE_ID_RE.test(vParam)) return vParam;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
        return YOUTUBE_ID_RE.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    // Fallback regex scan for pasted text snippets containing a YouTube URL
  }

  const m = text.match(/(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m && YOUTUBE_ID_RE.test(m[1]) ? m[1] : null;
}

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatRemainingMins(ms) {
  const mins = Math.max(1, Math.ceil(Math.max(0, Number(ms) || 0) / 60000));
  return `${mins}m left`;
}

function getStageLabel(stage, hasSeed) {
  if (!hasSeed) return 'Empty Plot';
  if (stage >= 3) return 'Full Bloom!';
  if (stage === 2) return 'Budding';
  if (stage === 1) return 'Sprout';
  return 'Seed';
}

function copyTextToClipboard(text) {
  const clean = String(text ?? '');
  if (!clean) return Promise.resolve(false);
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(clean).then(() => true).catch(() => false);
  }
  try {
    if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = clean;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Promise.resolve(Boolean(ok));
    }
  } catch {
    // ignore clipboard fallback errors
  }
  return Promise.resolve(false);
}

function getApiBaseUrl(net) {
  if (net && typeof net.getApiBaseUrl === 'function') {
    try {
      const res = net.getApiBaseUrl();
      if (typeof res === 'string') return res.replace(/\/+$/, '');
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && window.SecondHomeNative?.apiOrigin) {
    return String(window.SecondHomeNative.apiOrigin).replace(/\/+$/, '');
  }
  return '';
}

/* ============================================================================
   3. Hand-Inked Cute Cozy Comic SVG Previews (Desk, Recipes, Spa Tub, Floorplan)
   ============================================================================ */

function renderDeskPreviewSvg(deskConfig, ownerName = 'Studio') {
  const cat = getDeskCatalog();
  const findOpt = (slot, id) => (cat[slot] || []).find((x) => x.id === id) || (cat[slot] || [])[0] || { color: '#DDA974', accent: '#FFF6E5' };
  const d = deskConfig || {};
  const deskOpt = findOpt('desk', d.desk);
  const matOpt = findOpt('mat', d.mat);
  const techOpt = findOpt('tech', d.tech);
  const kbOpt = findOpt('keyboard', d.keyboard);
  const lampOpt = findOpt('lamp', d.lamp);
  const drinkOpt = findOpt('drink', d.drink);
  const buddyOpt = findOpt('buddy', d.buddy);
  const wallOpt = findOpt('wall', d.wall);

  // Wall pegboard art
  let wallArt = '';
  if (d.wall === 'notes_calendar') {
    wallArt = `
      <rect x="64" y="16" width="192" height="54" rx="10" fill="${wallOpt.color}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="76" y="24" width="38" height="36" rx="5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      <rect x="76" y="24" width="38" height="10" rx="4" fill="#F48A9E" stroke="${INK}" stroke-width="1.4"/>
      <line x1="84" y1="42" x2="106" y2="42" stroke="${INK}" stroke-width="1.3" opacity="0.5"/>
      <line x1="84" y1="50" x2="102" y2="50" stroke="${INK}" stroke-width="1.3" opacity="0.5"/>
      <rect x="128" y="24" width="32" height="28" rx="4" fill="#FEF1B8" stroke="${INK}" stroke-width="1.5"/>
      <rect x="172" y="26" width="32" height="28" rx="4" fill="${wallOpt.accent}" stroke="${INK}" stroke-width="1.5"/>
      <rect x="214" y="24" width="30" height="32" rx="4" fill="#FDE8ED" stroke="${INK}" stroke-width="1.5"/>
    `;
  } else if (d.wall === 'mini_vinyls') {
    wallArt = `
      <rect x="64" y="56" width="192" height="10" rx="4" fill="#DDA974" stroke="${INK}" stroke-width="2"/>
      <rect x="78" y="22" width="36" height="36" rx="5" fill="#F4A2B2" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="96" cy="40" r="11" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="96" cy="40" r="3.5" fill="${wallOpt.accent}"/>
      <rect x="126" y="22" width="36" height="36" rx="5" fill="#B5DFAA" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="144" cy="40" r="11" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="144" cy="40" r="3.5" fill="#FDE8ED"/>
      <rect x="174" y="22" width="36" height="36" rx="5" fill="#B7DCFA" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="192" cy="40" r="11" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="192" cy="40" r="3.5" fill="${wallOpt.accent}"/>
      <rect x="222" y="30" width="20" height="28" rx="4" fill="#FFF7E6" stroke="${INK}" stroke-width="1.6"/>
    `;
  } else if (d.wall === 'fairy_postcards') {
    wallArt = `
      <path d="M56 20 Q160 38 264 20" fill="none" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="84" cy="25" r="4.2" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="134" cy="29" r="4.2" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="186" cy="29" r="4.2" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="236" cy="25" r="4.2" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.3"/>
      <rect x="92" y="34" width="36" height="30" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
      <rect x="96" y="38" width="28" height="17" rx="2" fill="${wallOpt.accent}"/>
      <rect x="142" y="36" width="36" height="30" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
      <rect x="146" y="40" width="28" height="17" rx="2" fill="#FBD1DC"/>
      <rect x="192" y="34" width="36" height="30" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
      <rect x="196" y="38" width="28" height="17" rx="2" fill="#CBE7BD"/>
    `;
  } else {
    wallArt = `
      <rect x="64" y="16" width="192" height="52" rx="10" fill="#FFF7E8" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="80" cy="28" r="2" fill="${INK}" opacity="0.28"/>
      <circle cx="96" cy="28" r="2" fill="${INK}" opacity="0.28"/>
      <circle cx="224" cy="28" r="2" fill="${INK}" opacity="0.28"/>
      <circle cx="240" cy="28" r="2" fill="${INK}" opacity="0.28"/>
      <path d="M84 44 A14 14 0 0 1 112 44" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="78" y="42" width="10" height="16" rx="4" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.8"/>
      <rect x="108" y="42" width="10" height="16" rx="4" fill="${wallOpt.color}" stroke="${INK}" stroke-width="1.8"/>
      <rect x="144" y="24" width="34" height="36" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
      <rect x="148" y="28" width="26" height="22" rx="2" fill="#C7E4FA"/>
      <rect x="190" y="24" width="34" height="36" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7"/>
      <rect x="194" y="28" width="26" height="22" rx="2" fill="#FDE1B8"/>
    `;
  }

  // Tech centerpiece
  let techArt = '';
  if (d.tech === 'dual_monitors') {
    techArt = `
      <rect x="92" y="76" width="64" height="44" rx="7" fill="${techOpt.color}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="98" y="82" width="52" height="32" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
      <rect x="164" y="76" width="64" height="44" rx="7" fill="${techOpt.color}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="170" y="82" width="52" height="32" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
      <rect x="120" y="120" width="8" height="12" fill="#D5C4B2" stroke="${INK}" stroke-width="1.6"/>
      <rect x="192" y="120" width="8" height="12" fill="#D5C4B2" stroke="${INK}" stroke-width="1.6"/>
      <rect x="108" y="130" width="104" height="6" rx="3" fill="${techOpt.accent}" stroke="${INK}" stroke-width="1.7"/>
    `;
  } else if (d.tech === 'cozy_laptop') {
    techArt = `
      <rect x="116" y="82" width="88" height="50" rx="8" fill="${techOpt.color}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="123" y="88" width="74" height="38" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
      <path d="M104 132 L216 132 L222 139 L98 139 Z" fill="${techOpt.accent}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    `;
  } else if (d.tech === 'retro_mac') {
    techArt = `
      <rect x="124" y="70" width="72" height="66" rx="10" fill="${techOpt.color}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="133" y="79" width="54" height="36" rx="5" fill="${techOpt.accent}" stroke="${INK}" stroke-width="1.7"/>
      <line x1="168" y1="124" x2="184" y2="124" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="138" cy="124" r="3" fill="#F48A9E" stroke="${INK}" stroke-width="1.2"/>
    `;
  } else if (d.tech === 'art_tablet') {
    techArt = `
      <path d="M114 86 L206 86 L214 134 L106 134 Z" fill="${techOpt.color}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M122 93 L198 93 L204 126 L116 126 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M136 116 Q156 98 178 112" fill="none" stroke="#F48A9E" stroke-width="3" stroke-linecap="round"/>
      <line x1="204" y1="100" x2="220" y2="126" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    `;
  } else {
    techArt = `
      <rect x="112" y="74" width="96" height="54" rx="9" fill="${techOpt.color}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="119" y="81" width="82" height="40" rx="5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="160" cy="101" r="10" fill="#FEF1B8" stroke="${INK}" stroke-width="1.4"/>
      <rect x="154" y="128" width="12" height="8" fill="#D5C4B2" stroke="${INK}" stroke-width="1.6"/>
      <rect x="138" y="134" width="44" height="5" rx="2.5" fill="${techOpt.accent}" stroke="${INK}" stroke-width="1.6"/>
    `;
  }

  // Lamp on left
  let lampArt = '';
  if (d.lamp === 'lightbar') {
    lampArt = `
      <rect x="122" y="68" width="76" height="7" rx="3.5" fill="${lampOpt.color}" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="160" cy="79" rx="34" ry="4.5" fill="${lampOpt.accent}" opacity="0.55"/>
    `;
  } else if (d.lamp === 'mushroom_glow') {
    lampArt = `
      <circle cx="56" cy="104" r="24" fill="${lampOpt.accent}" opacity="0.4"/>
      <rect x="49" y="114" width="14" height="22" rx="5" fill="#FFF7E8" stroke="${INK}" stroke-width="2"/>
      <path d="M36 116 C36 96 76 96 76 116 Z" fill="${lampOpt.color}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="48" cy="107" r="3" fill="#FFFDF7"/>
      <circle cx="62" cy="105" r="2.6" fill="#FFFDF7"/>
    `;
  } else if (d.lamp === 'sunset_lamp') {
    lampArt = `
      <circle cx="58" cy="96" r="26" fill="${lampOpt.accent}" opacity="0.45"/>
      <circle cx="58" cy="96" r="14" fill="${lampOpt.color}" stroke="${INK}" stroke-width="2"/>
      <line x1="58" y1="110" x2="58" y2="136" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="58" cy="136" rx="12" ry="3.5" fill="#F2C96B" stroke="${INK}" stroke-width="1.8"/>
    `;
  } else {
    lampArt = `
      <ellipse cx="58" cy="122" rx="22" ry="11" fill="#FFE898" opacity="0.38"/>
      <path d="M56 134 L56 106 L70 100" fill="none" stroke="${lampOpt.accent}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M56 134 L56 106 L70 100" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M40 106 C42 94 74 94 76 106 Z" fill="${lampOpt.color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="56" cy="136" rx="12" ry="3.5" fill="${lampOpt.accent}" stroke="${INK}" stroke-width="1.8"/>
    `;
  }

  // Drink on right
  const drinkArt = `
    <rect x="242" y="114" width="18" height="22" rx="5" fill="${drinkOpt.color}" stroke="${INK}" stroke-width="2"/>
    <path d="M260 119 C266 119 266 130 260 130" fill="none" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="251" cy="115" rx="7" ry="2.2" fill="${drinkOpt.accent}"/>
    <line x1="252" y1="103" x2="256" y2="115" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `;

  // Buddy on far right
  const buddyArt = `
    <rect x="272" y="118" width="22" height="18" rx="5" fill="${buddyOpt.accent}" stroke="${INK}" stroke-width="2"/>
    <circle cx="283" cy="110" r="11" fill="${buddyOpt.color}" stroke="${INK}" stroke-width="2"/>
    <circle cx="279" cy="109" r="1.4" fill="${INK}"/>
    <circle cx="287" cy="109" r="1.4" fill="${INK}"/>
    <path d="M281 113 Q283 115 285 113" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  `;

  return `
    <svg class="hf-desk-preview-svg" viewBox="0 0 320 175" role="img" aria-label="${esc(ownerName)} custom desk preview">
      <rect x="0" y="0" width="320" height="175" rx="16" fill="#FAF2E3"/>
      <!-- Soft sunlit wall stripe -->
      <rect x="0" y="0" width="320" height="126" fill="#FFF8EC"/>
      ${wallArt}
      <!-- Desk surface & legs -->
      <rect x="22" y="130" width="276" height="22" rx="8" fill="${deskOpt.color}" stroke="${INK}" stroke-width="2.4"/>
      <rect x="34" y="152" width="16" height="23" fill="${deskOpt.accent}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="270" y="152" width="16" height="23" fill="${deskOpt.accent}" stroke="${INK}" stroke-width="2.2"/>
      <!-- Desk mat -->
      <rect x="86" y="133" width="148" height="16" rx="5" fill="${matOpt.color}" stroke="${INK}" stroke-width="1.8"/>
      <line x1="94" y1="141" x2="226" y2="141" stroke="${matOpt.accent}" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Props -->
      ${lampArt}
      ${techArt}
      <!-- Mechanical Keyboard -->
      <rect x="118" y="136" width="84" height="12" rx="4" fill="${kbOpt.color}" stroke="${INK}" stroke-width="1.8"/>
      <rect x="124" y="139" width="12" height="5" rx="1.5" fill="${kbOpt.accent}"/>
      <rect x="140" y="139" width="40" height="5" rx="1.5" fill="${INK}" opacity="0.22"/>
      <rect x="184" y="139" width="12" height="5" rx="1.5" fill="${kbOpt.accent}"/>
      ${drinkArt}
      ${buddyArt}
    </svg>
  `;
}

function renderRecipeThumbSvg(recipe) {
  const r = recipe || FALLBACK_KITCHEN_RECIPES[0];
  const main = r.color || '#F4B876';
  const acc = r.accent || '#EE6D7F';
  return `
    <svg class="hf-recipe-svg" width="56" height="46" viewBox="0 0 64 52" aria-hidden="true">
      <ellipse cx="32" cy="40" rx="26" ry="9" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="32" cy="39" rx="19" ry="5.8" fill="#F6E9D4"/>
      <ellipse cx="32" cy="34" rx="16" ry="9" fill="${main}" stroke="${INK}" stroke-width="2"/>
      <circle cx="25" cy="30" r="4.5" fill="${acc}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="35" cy="27" r="5" fill="${acc}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="40" cy="33" r="3.6" fill="#9CC97E" stroke="${INK}" stroke-width="1.4"/>
      <path d="M24 19 Q22 14 25 10 M33 17 Q31 12 34 8 M42 19 Q40 14 43 10" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
    </svg>
  `;
}

function renderSpaTubPreviewSvg(bomb, candlesOn, duckColorKey) {
  const b = bomb || findBathBomb('bomb_sakura');
  const duck = DUCK_SWATCHES[duckColorKey] || DUCK_SWATCHES.butter;
  return `
    <svg class="hf-spa-preview-svg" viewBox="0 0 300 138" role="img" aria-label="${esc(b.name)} soaking tub preview">
      <rect x="0" y="0" width="300" height="138" rx="16" fill="#FAF2E5"/>
      <!-- Tile backdrop -->
      <rect x="0" y="0" width="300" height="92" fill="#F3EFE8"/>
      <path d="M0 30 H300 M0 60 H300 M60 0 V92 M120 0 V92 M180 0 V92 M240 0 V92" stroke="#3B2820" stroke-opacity="0.08" stroke-width="1"/>
      <!-- Candle Shelf -->
      <rect x="218" y="34" width="66" height="9" rx="4" fill="#D9A874" stroke="${INK}" stroke-width="2"/>
      <rect x="228" y="18" width="12" height="16" rx="3" fill="#FFF7E6" stroke="${INK}" stroke-width="1.8"/>
      <rect x="246" y="14" width="14" height="20" rx="3" fill="#FDE8ED" stroke="${INK}" stroke-width="1.8"/>
      <rect x="266" y="21" width="11" height="13" rx="3" fill="#FEF5D8" stroke="${INK}" stroke-width="1.8"/>
      ${candlesOn ? `
        <g class="hf-candle-glow">
          <circle cx="234" cy="12" r="7" fill="#FFE68C" opacity="0.55"/>
          <path d="M234 7 C237 11 236 16 234 16 C232 16 231 11 234 7 Z" fill="#FFBE55" stroke="${INK}" stroke-width="1.1"/>
          <circle cx="253" cy="8" r="8" fill="#FFE68C" opacity="0.55"/>
          <path d="M253 3 C256 7 255 12 253 12 C251 12 250 7 253 3 Z" fill="#FFBE55" stroke="${INK}" stroke-width="1.1"/>
          <circle cx="271.5" cy="15" r="6.5" fill="#FFE68C" opacity="0.55"/>
          <path d="M271.5 11 C274 14 273.5 19 271.5 19 C269.5 19 269 14 271.5 11 Z" fill="#FFBE55" stroke="${INK}" stroke-width="1.1"/>
        </g>
      ` : ''}
      <!-- Rising steam curls -->
      <g class="hf-steam-float">
        <path d="M88 54 Q82 40 90 28 M136 50 Q144 36 134 22 M180 54 Q174 42 182 30" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.72"/>
      </g>
      <!-- Water & Toppings inside Hinoki Tub -->
      <ellipse cx="144" cy="74" rx="108" ry="22" fill="${b.waterColor}" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="116" cy="70" rx="22" ry="7" fill="${b.bubbleColor}" opacity="0.82"/>
      <ellipse cx="176" cy="76" rx="26" ry="7" fill="${b.bubbleColor}" opacity="0.76"/>
      <circle cx="88" cy="73" r="5" fill="${b.petalColor}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="152" cy="79" r="4.5" fill="${b.petalColor}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="196" cy="70" r="5.5" fill="${b.petalColor}" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="128" cy="67" r="3.5" fill="${b.bubbleColor}" stroke="${INK}" stroke-width="1.2"/>
      <!-- Floating Rubber Ducky -->
      <g transform="translate(106, 56)">
        <g class="hf-duck-bob">
          <ellipse cx="14" cy="14" rx="12" ry="7.5" fill="${duck.hex}" stroke="${INK}" stroke-width="1.9"/>
          <circle cx="20" cy="6" r="6.8" fill="${duck.hex}" stroke="${INK}" stroke-width="1.9"/>
          <path d="M25 6 L31 7.5 L25 9.5 Z" fill="#F2944B" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
          <circle cx="21.5" cy="4.8" r="1.3" fill="${INK}"/>
          <path d="M8 12 Q14 10 17 15" fill="none" stroke="${duck.wing}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      </g>
      <!-- Hinoki Cypress Tub Exterior -->
      <path d="M36 74 L46 116 C48 124 240 124 242 116 L252 74 C216 92 72 92 36 74 Z" fill="#DFAD76" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M40 94 C94 110 194 110 248 94" fill="none" stroke="#B98249" stroke-width="3.2"/>
      <path d="M40 94 C94 110 194 110 248 94" fill="none" stroke="${INK}" stroke-width="1.5"/>
      <line x1="92" y1="84" x2="96" y2="120" stroke="${INK}" stroke-width="1.3" opacity="0.32"/>
      <line x1="144" y1="88" x2="144" y2="122" stroke="${INK}" stroke-width="1.3" opacity="0.32"/>
      <line x1="196" y1="84" x2="192" y2="120" stroke="${INK}" stroke-width="1.3" opacity="0.32"/>
    </svg>
  `;
}

function renderHouseFloorplanSvg(state, net, actorRooms, now) {
  const house = ensureHouseState(state);
  const activeRoom = state.activeRoomId || 'bakery';
  const youRoom = actorRooms?.youRoom || activeRoom;
  const herRoom = actorRooms?.herRoom || (net?.partnerOnline ? activeRoom : null);
  const petRooms = actorRooms?.petRooms && typeof actorRooms.petRooms === 'object' ? actorRooms.petRooms : {};
  const petCounts = {};
  for (const rId of Object.values(petRooms)) {
    if (rId) petCounts[rId] = (petCounts[rId] || 0) + 1;
  }

  const hostInitial = esc((getPartnerDisplayName(state, 'you') || 'H').slice(0, 1).toUpperCase());
  const partnerInitial = esc((getPartnerDisplayName(state, 'her') || 'P').slice(0, 1).toUpperCase());

  // Compute live activity badges per room
  const tvLive = Boolean(house.living?.tv?.videoId && house.living?.tv?.playing);
  const dish = house.kitchen?.counterDish;
  const dishLive = Boolean(dish && dish.servingsLeft > 0);
  const ft = house.office?.focusTimer;
  const focusLive = Boolean(ft?.active && Number(ft.endsAt) > now);
  const focusRem = focusLive ? formatClock((ft.endsAt - now) / 1000) : '';
  const hasBloom = (house.garden?.plots || []).some((p) => p?.seedId && getEffectivePlotGrowth(p, now).stage >= 3);
  const spaLive = Number(house.bath?.spaBuffUntil || 0) > now;
  const activeBomb = findBathBomb(house.bath?.activeBombId);

  const activityByRoom = {
    living:  tvLive ? { label: 'TV LIVE', bg: '#F7B7C4' } : (house.living?.fireplaceOn ? { label: 'HEARTH', bg: '#FCE082' } : null),
    kitchen: dishLive ? { label: `DISH ${dish.servingsLeft}/4`, bg: '#F9C699' } : null,
    office:  focusLive ? { label: `FOCUS ${focusRem}`, bg: '#BFE4F7' } : null,
    garden:  hasBloom ? { label: 'BLOOM!', bg: '#B7DF9E' } : null,
    bath:    spaLive ? { label: 'SPA GLOW', bg: '#DFD0FA' } : null,
  };

  const roomsLayout = [
    // 2nd floor
    { id: 'office',  x: 28,  y: 80,  w: 184, h: 126, bg: '#EBF4E8', label: 'Couple Studio' },
    { id: 'loft',    x: 218, y: 80,  w: 184, h: 126, bg: '#F3ECFA', label: 'Bedroom Loft' },
    { id: 'bath',    x: 408, y: 80,  w: 184, h: 126, bg: '#EDF7F9', label: 'Spa Bath' },
    // 1st floor & terrace
    { id: 'bakery',  x: 28,  y: 214, w: 138, h: 134, bg: '#FEF3DF', label: 'Bakery Nook' },
    { id: 'living',  x: 172, y: 214, w: 140, h: 134, bg: '#FDECE4', label: 'Living Room' },
    { id: 'kitchen', x: 318, y: 214, w: 138, h: 134, bg: '#FFF7E0', label: 'Home Kitchen' },
    { id: 'garden',  x: 462, y: 214, w: 130, h: 134, bg: '#E7F5DC', label: 'Sunlit Garden' },
  ];

  const renderRoomInterior = (rm) => {
    const cx = rm.x + rm.w / 2;
    const by = rm.y + rm.h - 22;
    switch (rm.id) {
      case 'office':
        return `
          <rect x="${rm.x + 14}" y="${rm.y + 42}" width="54" height="32" rx="5" fill="#DDA974" stroke="${INK}" stroke-width="1.8"/>
          <rect x="${rm.x + 28}" y="${rm.y + 28}" width="26" height="16" rx="3" fill="#B8DCF2" stroke="${INK}" stroke-width="1.5"/>
          <rect x="${rm.x + 116}" y="${rm.y + 42}" width="54" height="32" rx="5" fill="#FFF6E5" stroke="${INK}" stroke-width="1.8"/>
          <rect x="${rm.x + 130}" y="${rm.y + 30}" width="26" height="14" rx="3" fill="#F6DCE4" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="${cx}" cy="${rm.y + 36}" r="12" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8"/>
          <path d="M${cx} ${rm.y + 36} L${cx} ${rm.y + 29} M${cx} ${rm.y + 36} L${cx + 5} ${rm.y + 39}" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
        `;
      case 'loft':
        return `
          <rect x="${cx - 34}" y="${rm.y + 20}" width="68" height="24" rx="6" fill="#2E375B" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="${cx - 14}" cy="${rm.y + 30}" r="2.2" fill="#FFE68C"/>
          <circle cx="${cx + 12}" cy="${rm.y + 27}" r="1.8" fill="#FFE68C"/>
          <circle cx="${cx + 22}" cy="${rm.y + 36}" r="1.6" fill="#FFFDF7"/>
          <rect x="${cx - 46}" y="${rm.y + 56}" width="92" height="38" rx="10" fill="#F9C5D2" stroke="${INK}" stroke-width="2"/>
          <rect x="${cx - 38}" y="${rm.y + 62}" width="32" height="14" rx="5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
          <rect x="${cx + 6}" y="${rm.y + 62}" width="32" height="14" rx="5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
        `;
      case 'bath':
        return `
          <path d="M${cx - 20} ${rm.y + 46} A20 20 0 0 1 ${cx + 20} ${rm.y + 46} Z" fill="#D4F0F7" stroke="${INK}" stroke-width="1.8"/>
          <rect x="${cx - 46}" y="${rm.y + 56}" width="92" height="38" rx="16" fill="#DFAD76" stroke="${INK}" stroke-width="2"/>
          <ellipse cx="${cx}" cy="${rm.y + 68}" rx="38" ry="11" fill="${activeBomb.waterColor}" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="${cx - 14}" cy="${rm.y + 66}" r="4" fill="#F9D65C" stroke="${INK}" stroke-width="1.2"/>
        `;
      case 'bakery':
        return `
          <path d="M${rm.x + 14} ${rm.y + 24} H${rm.x + rm.w - 14} V${rm.y + 40} H${rm.x + 14} Z" fill="#F4A2B2" stroke="${INK}" stroke-width="1.8"/>
          <rect x="${rm.x + 20}" y="${rm.y + 58}" width="${rm.w - 40}" height="38" rx="7" fill="#E6B882" stroke="${INK}" stroke-width="2"/>
          <rect x="${rm.x + 30}" y="${rm.y + 64}" width="${rm.w - 60}" height="16" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="${cx - 12}" cy="${rm.y + 72}" r="4" fill="#F5C451" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="${cx + 10}" cy="${rm.y + 72}" r="4" fill="#E87A88" stroke="${INK}" stroke-width="1.2"/>
        `;
      case 'living':
        return `
          <rect x="${rm.x + 16}" y="${rm.y + 28}" width="64" height="36" rx="6" fill="${tvLive ? '#4C5C96' : '#3C425E'}" stroke="${INK}" stroke-width="2"/>
          ${tvLive ? `<circle cx="${rm.x + 48}" cy="${rm.y + 46}" r="9" fill="#FFE488" opacity="0.88"/>` : ''}
          <rect x="${rm.x + 90}" y="${rm.y + 34}" width="34" height="36" rx="5" fill="#E69A7B" stroke="${INK}" stroke-width="1.8"/>
          ${house.living?.fireplaceOn ? `<path d="M${rm.x + 107} ${rm.y + 50} C${rm.x + 114} ${rm.y + 58} ${rm.x + 113} ${rm.y + 67} ${rm.x + 107} ${rm.y + 67} C${rm.x + 101} ${rm.y + 67} ${rm.x + 100} ${rm.y + 58} ${rm.x + 107} ${rm.y + 50} Z" fill="#FFB94E" stroke="${INK}" stroke-width="1.2"/>` : ''}
          <rect x="${rm.x + 22}" y="${rm.y + 78}" width="92" height="24" rx="9" fill="#F5D5BE" stroke="${INK}" stroke-width="2"/>
        `;
      case 'kitchen':
        return `
          <rect x="${rm.x + 14}" y="${rm.y + 28}" width="32" height="58" rx="6" fill="#C4E6D4" stroke="${INK}" stroke-width="1.8"/>
          <rect x="${rm.x + 20}" y="${rm.y + 38}" width="9" height="8" rx="1.5" fill="#FEF1B8" stroke="${INK}" stroke-width="1"/>
          <rect x="${rm.x + 56}" y="${rm.y + 44}" width="66" height="42" rx="6" fill="#FFF7E8" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="${rm.x + 78}" cy="${rm.y + 60}" r="8" fill="#E48864" stroke="${INK}" stroke-width="1.5"/>
          <rect x="${rm.x + 42}" y="${rm.y + 88}" width="72" height="16" rx="5" fill="#DDA974" stroke="${INK}" stroke-width="1.8"/>
          ${dishLive ? `<ellipse cx="${rm.x + 78}" cy="${rm.y + 86}" rx="12" ry="5" fill="#F48A9E" stroke="${INK}" stroke-width="1.4"/>` : ''}
        `;
      case 'garden':
      default: {
        const plotDots = (house.garden?.plots || []).slice(0, 6).map((p, idx) => {
          const px = rm.x + 22 + (idx % 3) * 38;
          const py = rm.y + 56 + Math.floor(idx / 3) * 28;
          const eff = getEffectivePlotGrowth(p, now);
          const fl = p?.seedId ? findFlower(p.seedId) : null;
          return `
            <rect x="${px}" y="${py}" width="26" height="16" rx="4" fill="#D5946B" stroke="${INK}" stroke-width="1.5"/>
            ${fl ? `<circle cx="${px + 13}" cy="${py + 5}" r="${eff.stage >= 3 ? 6 : 3.5}" fill="${eff.stage >= 3 ? fl.color : '#86C973'}" stroke="${INK}" stroke-width="1.3"/>` : ''}
          `;
        }).join('');
        return `
          <path d="M${rm.x + 12} ${rm.y + 30} H${rm.x + rm.w - 12}" stroke="#B87E4E" stroke-width="4" stroke-linecap="round"/>
          <path d="M${rm.x + 12} ${rm.y + 30} H${rm.x + rm.w - 12}" stroke="${INK}" stroke-width="1.5"/>
          ${plotDots}
        `;
      }
    }
  };

  const roomsSvg = roomsLayout.map((rm) => {
    const isHere = activeRoom === rm.id;
    const act = activityByRoom[rm.id];
    const hasYou = youRoom === rm.id;
    const hasHer = herRoom === rm.id;
    const petCount = petCounts[rm.id] || 0;

    const badges = [];
    let bx = rm.x + 8;
    const by = rm.y + rm.h - 24;
    if (hasYou) {
      badges.push(`
        <g transform="translate(${bx}, ${by})">
          <circle cx="9" cy="9" r="9" fill="#F6CE65" stroke="${INK}" stroke-width="1.8"/>
          <text x="9" y="12.5" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="9.5" font-weight="700" fill="${INK}">${hostInitial}</text>
        </g>
      `);
      bx += 22;
    }
    if (hasHer) {
      badges.push(`
        <g transform="translate(${bx}, ${by})">
          <circle cx="9" cy="9" r="9" fill="#F7B7C4" stroke="${INK}" stroke-width="1.8"/>
          <text x="9" y="12.5" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="9.5" font-weight="700" fill="${INK}">${partnerInitial}</text>
          ${net?.partnerOnline ? `<circle cx="16" cy="2.5" r="3.4" fill="#6CC47A" stroke="${INK}" stroke-width="1.2"/>` : ''}
        </g>
      `);
      bx += 22;
    }
    if (petCount > 0) {
      badges.push(`
        <g transform="translate(${bx}, ${by})">
          <rect x="0" y="1" width="28" height="16" rx="8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="8" cy="9" r="3" fill="#E89B6C" stroke="${INK}" stroke-width="1"/>
          <text x="19" y="12.5" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="8.5" font-weight="700" fill="${INK}">x${petCount}</text>
        </g>
      `);
    }

    return `
      <g class="hf-map-room ${isHere ? 'is-current' : ''}" data-hf-map-room="${rm.id}" role="button" tabindex="0" aria-label="Go to ${esc(rm.label)}${isHere ? ' (current room)' : ''}" style="cursor:pointer;">
        <rect x="${rm.x}" y="${rm.y}" width="${rm.w}" height="${rm.h}" rx="12" fill="${rm.bg}" stroke="${isHere ? '#E47A56' : INK}" stroke-width="${isHere ? 3.5 : 2.2}"/>
        ${renderRoomInterior(rm)}
        <!-- Room title plaque -->
        <rect x="${rm.x + 8}" y="${rm.y + 7}" width="${Math.min(rm.w - 16, 112)}" height="18" rx="9" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
        <text x="${rm.x + 16}" y="${rm.y + 19.5}" font-family="Fredoka, Nunito, sans-serif" font-size="10" font-weight="700" fill="${INK}">${esc(rm.label)}</text>
        ${isHere ? `
          <rect x="${rm.x + rm.w - 46}" y="${rm.y + 7}" width="38" height="17" rx="8.5" fill="#E88765" stroke="${INK}" stroke-width="1.6"/>
          <text x="${rm.x + rm.w - 27}" y="${rm.y + 19}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="8.5" font-weight="700" fill="#FFFDF7">HERE</text>
        ` : ''}
        ${act ? `
          <rect x="${rm.x + rm.w - 68}" y="${rm.y + rm.h - 24}" width="60" height="17" rx="8.5" fill="${act.bg}" stroke="${INK}" stroke-width="1.5"/>
          <text x="${rm.x + rm.w - 38}" y="${rm.y + rm.h - 12.2}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="8" font-weight="700" fill="${INK}">${esc(act.label)}</text>
        ` : ''}
        ${badges.join('')}
      </g>
    `;
  }).join('');

  return `
    <svg class="hf-floorplan-svg" viewBox="0 0 620 380" role="img" aria-label="Interactive 2-Story Second Home Floorplan">
      <!-- Sky & Grass backdrop -->
      <rect x="0" y="0" width="620" height="380" rx="18" fill="#EBF6FD"/>
      <rect x="0" y="340" width="620" height="40" fill="#C2E4AA"/>
      <!-- Chimney & Roof -->
      <rect x="488" y="18" width="28" height="42" rx="4" fill="#D98268" stroke="${INK}" stroke-width="2.4"/>
      <g class="hf-steam-float">
        <circle cx="502" cy="11" r="6" fill="#FFFDF7" opacity="0.85"/>
        <circle cx="511" cy="6" r="4.5" fill="#FFFDF7" opacity="0.72"/>
      </g>
      <path d="M10 74 L310 14 L610 74 Z" fill="#E5896B" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M36 68 L310 22 L584 68" fill="none" stroke="#F6B298" stroke-width="4" stroke-linecap="round"/>
      <!-- House Shell -->
      <rect x="20" y="72" width="580" height="284" rx="14" fill="#FFF9EE" stroke="${INK}" stroke-width="2.8"/>
      <!-- 2nd floor wood divider beam -->
      <rect x="22" y="207" width="576" height="6" fill="#D9A874" stroke="${INK}" stroke-width="1.6"/>
      <!-- Floor labels -->
      <rect x="266" y="42" width="88" height="20" rx="10" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
      <text x="310" y="55.5" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="10.5" font-weight="700" fill="${INK}">SECOND HOME</text>
      ${roomsSvg}
    </svg>
  `;
}

/* ============================================================================
   4. Idempotent Cute Cozy Comic CSS Injection (ZERO blur or shadow filters)
   ============================================================================ */

let houseFeaturesStylesInjected = false;

export function ensureHouseFeaturesStyles() {
  if (houseFeaturesStylesInjected) return;
  try {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('sh-house-features-styles')) {
      houseFeaturesStylesInjected = true;
      return;
    }
    const style = document.createElement('style');
    style.id = 'sh-house-features-styles';
    style.textContent = `
      @keyframes hf-modal-pop {
        0% { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.96); }
        100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
      }
      @keyframes hf-shake {
        0%, 100% { transform: translate3d(0, 0, 0); }
        20% { transform: translate3d(-7px, 0, 0); }
        40% { transform: translate3d(7px, 0, 0); }
        60% { transform: translate3d(-5px, 0, 0); }
        80% { transform: translate3d(4px, 0, 0); }
      }
      @keyframes hf-tv-react-float {
        0% { opacity: 0; transform: translate3d(0, 14px, 0) scale(0.65); }
        16% { opacity: 1; transform: translate3d(0, -14px, 0) scale(1.12); }
        78% { opacity: 0.96; transform: translate3d(0, -96px, 0) scale(1); }
        100% { opacity: 0; transform: translate3d(0, -138px, 0) scale(0.84); }
      }
      @keyframes hf-steam-float {
        0%, 100% { opacity: 0.65; transform: translate3d(0, 0, 0); }
        50% { opacity: 0.95; transform: translate3d(0, -4px, 0); }
      }
      @keyframes hf-duck-bob {
        0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
        50% { transform: translate3d(0, -2.6px, 0) rotate(2.5deg); }
      }
      @keyframes hf-candle-glow {
        0%, 100% { opacity: 0.85; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.06); }
      }
      @keyframes hf-pulse-soft {
        0%, 100% { opacity: 0.6; }
        50% { opacity: 1; }
      }

      .hf-steam-float {
        animation: hf-steam-float 3.2s ease-in-out infinite;
      }
      .hf-duck-bob {
        transform-box: fill-box;
        transform-origin: center;
        animation: hf-duck-bob 2.6s ease-in-out infinite;
      }
      .hf-candle-glow {
        transform-box: fill-box;
        transform-origin: center;
        animation: hf-candle-glow 1.8s ease-in-out infinite;
      }

      html[data-motion="reduced"] .hf-steam-float,
      html[data-motion="reduced"] .hf-duck-bob,
      html[data-motion="reduced"] .hf-candle-glow,
      html[data-scene-paused="true"] .hf-steam-float,
      html[data-scene-paused="true"] .hf-duck-bob,
      html[data-scene-paused="true"] .hf-candle-glow,
      html[data-thermal-tier="cool"] .hf-steam-float,
      html[data-thermal-tier="cool"] .hf-duck-bob,
      html[data-thermal-tier="cool"] .hf-candle-glow {
        animation: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        .hf-steam-float,
        .hf-duck-bob,
        .hf-candle-glow,
        .hf-modal-card {
          animation: none !important;
        }
      }

      /* Modal Backdrop Shells */
      .hf-overlay,
      #role-picker-overlay,
      #house-feature-overlay {
        position: absolute;
        inset: 0;
        z-index: 91;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: calc(14px + env(safe-area-inset-top, 0px)) 14px calc(14px + env(safe-area-inset-bottom, 0px) + var(--kb-offset, 0px));
        background: rgba(59, 40, 32, 0.44);
        contain: layout style;
      }
      #role-picker-overlay {
        z-index: 94;
      }
      .hf-overlay[hidden],
      #role-picker-overlay[hidden],
      #house-feature-overlay[hidden] {
        display: none !important;
      }

      .hf-modal-card {
        position: relative;
        width: min(560px, 100%);
        max-height: 100%;
        overflow-y: auto;
        overscroll-behavior: contain;
        background: #FFFBF2;
        border: 2.5px solid #3B2820;
        border-radius: 24px;
        box-shadow: 4px 5px 0 #3B2820;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        color: #3B2820;
        contain: layout style;
        animation: hf-modal-pop 0.22s cubic-bezier(0.28, 1.32, 0.58, 1) both;
      }
      .hf-modal-card--wide {
        width: min(680px, 100%);
      }
      .hf-modal-card--cinema {
        width: min(720px, 100%);
      }

      /* Halftone Comic Header Bar */
      .hf-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 16px;
        border: 2px solid #3B2820;
        background-color: #FEF5D8;
        background-image: radial-gradient(rgba(59, 40, 32, 0.08) 1.2px, transparent 1.2px);
        background-size: 8px 8px;
        flex-wrap: wrap;
      }
      .hf-head--rose { background-color: #FDE8ED; }
      .hf-head--matcha { background-color: #EAF4E2; }
      .hf-head--sky { background-color: #E8F0FA; }
      .hf-head--lavender { background-color: #F2ECFA; }
      .hf-head--peach { background-color: #FDE9E0; }

      .hf-head-title-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
      }
      .hf-title {
        margin: 0;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 16px;
        font-weight: 700;
        line-height: 1.2;
        color: #3B2820;
      }
      .hf-sub {
        margin: 2px 0 0;
        font-size: 12px;
        font-weight: 700;
        color: #6E4F40;
        line-height: 1.3;
      }
      .hf-head-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      /* Comic Buttons & Pills */
      .hf-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 36px;
        padding: 7px 13px;
        border-radius: 999px;
        border: 2px solid #3B2820;
        background: #FFF9EE;
        color: #3B2820;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 12.5px;
        font-weight: 700;
        box-shadow: 2px 3px 0 #3B2820;
        cursor: pointer;
        transition: transform 0.1s ease;
        white-space: nowrap;
      }
      .hf-btn:active:not(:disabled) {
        transform: translate3d(1.5px, 2px, 0);
        box-shadow: 0.5px 1px 0 #3B2820;
      }
      .hf-btn:disabled {
        opacity: 0.52;
        cursor: not-allowed;
      }
      .hf-btn--primary { background: #E88765; color: #FFFDF7; }
      .hf-btn--rose { background: #F49CB0; color: #3B2820; }
      .hf-btn--butter { background: #F6CE65; color: #3B2820; }
      .hf-btn--matcha { background: #A8CC92; color: #3B2820; }
      .hf-btn--sky { background: #B8DCF5; color: #3B2820; }
      .hf-btn--lavender { background: #D2C0F0; color: #3B2820; }
      .hf-btn--peach { background: #F8C4A4; color: #3B2820; }
      .hf-btn--sm { min-height: 30px; padding: 4px 10px; font-size: 11.5px; }
      .hf-btn--icon { width: 34px; height: 34px; padding: 0; border-radius: 50%; }

      .hf-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        color: #3B2820;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 11.5px;
        font-weight: 700;
        box-shadow: 2px 2px 0 #3B2820;
        white-space: nowrap;
      }
      .hf-pill--butter { background: #F6CE65; }
      .hf-pill--rose { background: #F7B7C4; }
      .hf-pill--matcha { background: #CBE5B8; }
      .hf-pill--sky { background: #CFE8FA; }
      .hf-pill--lavender { background: #E1D5F8; }

      .hf-sticker {
        position: absolute;
        top: -10px;
        right: 12px;
        padding: 3px 9px;
        border-radius: 999px;
        border: 2px solid #3B2820;
        background: #F6CE65;
        color: #3B2820;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 10.5px;
        font-weight: 700;
        box-shadow: 2px 2px 0 #3B2820;
        transform: rotate(3deg);
      }
      .hf-sticker--rose { background: #F49CB0; color: #3B2820; }

      .hf-input {
        width: 100%;
        min-width: 0;
        min-height: 38px;
        padding: 7px 11px;
        border-radius: 12px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        color: #3B2820;
        font-family: var(--font-body, 'Nunito', sans-serif);
        font-size: 15px;
        font-weight: 700;
      }
      .hf-input:focus {
        outline: 2.5px solid #E88765;
        outline-offset: 1px;
      }
      .hf-label {
        display: block;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 12px;
        font-weight: 700;
        color: #5C4134;
        margin-bottom: 4px;
      }
      .hf-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        padding: 9px 12px;
        border-radius: 14px;
        border: 2px solid #3B2820;
        background: #FEF5D8;
        box-shadow: 2px 3px 0 #3B2820;
        font-size: 12.5px;
        font-weight: 700;
      }
      .hf-banner--rose { background: #FDE8ED; }
      .hf-banner--matcha { background: #EAF4E2; }
      .hf-banner--sky { background: #E8F0FA; }
      .hf-banner--lavender { background: #F2ECFA; }

      /* Role Picker Cards */
      .hf-role-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .hf-role-card {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 14px;
        border-radius: 20px;
        border: 2.5px solid #3B2820;
        background: #FFF9EE;
        box-shadow: 4px 5px 0 #3B2820;
        contain: layout style;
      }
      .hf-role-card--host { background: #FFF7E2; }
      .hf-role-card--partner { background: #FFF0F4; }
      .hf-role-card.is-highlighted {
        border-color: #3B2820;
        box-shadow: 4px 5px 0 #3B2820, 0 0 0 3px #F49CB0;
      }
      .hf-role-card.is-shaking {
        animation: hf-shake 0.38s ease;
      }
      .hf-role-avatar-frame {
        width: 76px;
        height: 76px;
        margin: 2px auto 0;
        border-radius: 50%;
        border: 2.5px solid #3B2820;
        background: #FFFDF7;
        box-shadow: 2px 3px 0 #3B2820;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .hf-role-avatar-frame svg {
        width: 72px;
        height: 72px;
        display: block;
      }
      .hf-status-dot {
        display: inline-block;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        border: 1.5px solid #3B2820;
        background: #D9CCB8;
        flex-shrink: 0;
      }
      .hf-status-dot.is-online {
        background: #67C975;
      }
      .hf-pin-input {
        text-align: center;
        letter-spacing: 0.32em;
        font-family: var(--font-display, 'Fredoka', monospace);
        font-size: 18px;
      }
      .hf-role-error {
        min-height: 18px;
        font-size: 12px;
        font-weight: 800;
        color: #B4384E;
        line-height: 1.3;
      }
      .hf-role-loading {
        padding: 26px 14px;
        text-align: center;
        font-weight: 700;
        animation: hf-pulse-soft 1.4s ease-in-out infinite;
      }

      /* Room Identity Card (Together Drawer / Settings / Modal) */
      .hf-id-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px;
        border-radius: 18px;
        border: 2.5px solid #3B2820;
        background: #FFF9EE;
        box-shadow: 3px 4px 0 #3B2820;
        contain: layout style;
      }
      .hf-id-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .hf-id-code {
        font-family: var(--font-display, 'Fredoka', monospace);
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.14em;
        padding: 4px 10px;
        border-radius: 10px;
        border: 2px solid #3B2820;
        background: #FEF5D8;
      }
      .hf-id-pin-box {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px;
        border-radius: 14px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
      }
      .hf-role-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        min-height: 30px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 2px solid #3B2820;
        background: #F6CE65;
        color: #3B2820;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 11.5px;
        font-weight: 700;
        box-shadow: 2px 2.5px 0 #3B2820;
        cursor: pointer;
        white-space: nowrap;
      }
      .hf-role-pill--partner {
        background: #F7B7C4;
      }

      /* Cinema YouTube Stage */
      .hf-tv-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 16px;
        border: 2.5px solid #3B2820;
        background: #23263A;
        box-shadow: 3px 4px 0 #3B2820;
        overflow: hidden;
      }
      .hf-tv-stage iframe {
        width: 100%;
        height: 100%;
        border: 0;
        display: block;
      }
      .hf-tv-empty {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 18px;
        color: #FFF7E8;
        text-align: center;
      }
      .hf-tv-react-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
      }
      .hf-tv-react-float {
        position: absolute;
        bottom: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        box-shadow: 2px 3px 0 #3B2820;
        will-change: transform, opacity;
        animation: hf-tv-react-float 1.55s ease-out forwards;
      }
      .hf-tv-presets {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .hf-tv-controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .hf-tv-react-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .hf-tv-queue {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-height: 136px;
        overflow-y: auto;
      }
      .hf-tv-queue-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 10px;
        border-radius: 12px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        font-size: 12px;
        font-weight: 700;
      }
      .hf-tv-chat-box {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 9px 10px;
        border-radius: 14px;
        border: 2px solid #3B2820;
        background: #FFF9EE;
      }
      .hf-tv-chat-lines {
        display: flex;
        flex-direction: column;
        gap: 3px;
        font-size: 12px;
      }

      /* Tabs & Catalog Grids */
      .hf-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .hf-tab {
        padding: 6px 11px;
        border-radius: 999px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        color: #3B2820;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 2px 2px 0 #3B2820;
      }
      .hf-tab.is-active {
        background: #F6CE65;
      }

      .hf-item-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 9px;
      }
      .hf-item-card {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 7px;
        padding: 10px;
        border-radius: 16px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        box-shadow: 2px 3px 0 #3B2820;
        contain: layout style;
      }
      .hf-item-card.is-equipped {
        background: #EAF4E2;
      }
      .hf-swatch {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid #3B2820;
        flex-shrink: 0;
      }
      .hf-desk-preview-svg,
      .hf-spa-preview-svg,
      .hf-floorplan-svg {
        width: 100%;
        height: auto;
        display: block;
        border-radius: 16px;
        border: 2.5px solid #3B2820;
        box-shadow: 3px 4px 0 #3B2820;
        background: #FFFDF7;
      }

      /* Focus Timer Ring */
      .hf-focus-ring-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        flex-wrap: wrap;
        padding: 8px 4px;
      }
      .hf-focus-clock {
        position: relative;
        width: 156px;
        height: 156px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .hf-focus-readout {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
      .hf-focus-time {
        font-family: var(--font-display, 'Fredoka', monospace);
        font-size: 30px;
        font-weight: 700;
        line-height: 1;
      }

      /* Garden Nursery */
      .hf-plot-strip {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 6px;
      }
      .hf-plot-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        padding: 6px 4px;
        border-radius: 14px;
        border: 2px solid #3B2820;
        background: #FFF9EE;
        box-shadow: 2px 2px 0 #3B2820;
        cursor: pointer;
        font-family: var(--font-display, 'Fredoka', sans-serif);
        font-size: 10.5px;
        font-weight: 700;
      }
      .hf-plot-tile.is-selected {
        background: #FEF5D8;
        box-shadow: 2px 3px 0 #3B2820, 0 0 0 2.5px #E88765;
      }
      .hf-plot-tile.is-bloom {
        background: #EAF4E2;
      }
      .hf-plot-stage-card {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px;
        border-radius: 18px;
        border: 2.5px solid #3B2820;
        background: #FFF9EE;
        box-shadow: 3px 4px 0 #3B2820;
        flex-wrap: wrap;
      }
      .hf-plot-preview-box {
        width: 108px;
        height: 108px;
        border-radius: 16px;
        border: 2px solid #3B2820;
        background: #EAF4E2;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .hf-plot-preview-box svg {
        width: 86px;
        height: 86px;
      }
      .hf-meter-track {
        width: 100%;
        height: 12px;
        border-radius: 999px;
        border: 2px solid #3B2820;
        background: #F4E9D6;
        overflow: hidden;
      }
      .hf-meter-fill {
        width: 100%;
        height: 100%;
        background: #8CC47C;
        transform-origin: left center;
        transition: transform 0.24s ease;
      }
      .hf-meter-fill--water {
        background: #7EC3EB;
      }

      /* Fridge Sticky Notes */
      .hf-notes-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
        gap: 9px;
      }
      .hf-sticky-note {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
        padding: 10px;
        border-radius: 14px;
        border: 2px solid #3B2820;
        box-shadow: 2px 3px 0 #3B2820;
        min-height: 84px;
      }
      .hf-sticky-note.is-done .hf-sticky-text {
        text-decoration: line-through;
        opacity: 0.62;
      }
      .hf-sticky-text {
        font-size: 13px;
        font-weight: 700;
        line-height: 1.32;
        word-break: break-word;
      }

      /* House Map Quick Buttons */
      .hf-map-quick-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        justify-content: center;
      }

      @media (max-width: 560px) {
        .hf-modal-card {
          padding: 12px;
          border-radius: 20px;
        }
        .hf-role-grid {
          grid-template-columns: 1fr;
        }
        .hf-plot-strip {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .hf-item-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `;
    document.head.appendChild(style);
    houseFeaturesStylesInjected = true;
  } catch {
    // Non-DOM environments (Node tests) skip CSS injection cleanly
  }
}

/* ============================================================================
   5. Standalone Role Pill & Room Identity Card Renderers
   ============================================================================ */

export function renderRolePillHtml(state, net) {
  const myRole = (net?.role || state?.activePov) === 'her' ? 'her' : 'you';
  const isHost = myRole === 'you';
  const needsVerify = Boolean(isHost && net?.authRequired);
  const displayName = getPartnerDisplayName(state, myRole) || (isHost ? 'Host' : 'Partner');
  if (needsVerify) {
    return `
      <button
        type="button"
        class="hf-role-pill hf-role-pill--host"
        data-action="open-role-picker"
        aria-label="Pick your role in this room"
      >
        ${icon('shieldKey', 14)}
        <span>PICK ROLE</span>
      </button>
    `;
  }
  const roleLabel = isHost ? 'HOST' : 'PARTNER';
  const badgeIcon = isHost ? 'crownKey' : 'heartKey';
  return `
    <button
      type="button"
      class="hf-role-pill ${isHost ? 'hf-role-pill--host' : 'hf-role-pill--partner'}"
      data-action="open-room-identity"
      aria-label="Room identity: ${roleLabel} ${esc(displayName)}. Open identity settings."
    >
      ${icon(badgeIcon, 14)}
      <span>${roleLabel} &middot; ${esc(displayName)}</span>
    </button>
  `;
}

export function renderRoomIdentityCard(state, net, opts = {}) {
  ensureHouseFeaturesStyles();
  const myRole = (net?.role || state?.activePov) === 'her' ? 'her' : 'you';
  const isHost = myRole === 'you';
  const roleLabel = isHost ? 'HOST' : 'PARTNER';
  const displayName = getPartnerDisplayName(state, myRole) || (isHost ? 'Host' : 'Partner');
  const roomCode = String(net?.roomCode || state?.roomCode || 'COZY').trim().toUpperCase();
  const hostToken = isHost && typeof net?.getHostToken === 'function' ? net.getHostToken(roomCode) : '';
  const hostPin = isHost && typeof net?.getCachedHostPin === 'function'
    ? String(net.getCachedHostPin(roomCode) || '')
    : (isHost && typeof net?.hostPin === 'string' ? net.hostPin : '');
  const isHostVerified = Boolean(isHost && (net?.hostVerified || hostToken || hostPin));
  const pinRevealed = Boolean(opts.pinRevealed);
  const editingPin = Boolean(opts.editingPin);
  const pinStatusMsg = opts.pinStatusMsg ? String(opts.pinStatusMsg) : '';
  const pinErrorMsg = opts.pinErrorMsg ? String(opts.pinErrorMsg) : '';

  const pinDisplay = hostPin
    ? (pinRevealed ? hostPin.split('').join(' ') : '****')
    : 'Not synced yet';

  const hostPinSection = isHost && isHostVerified
    ? `
      <div class="hf-id-pin-box" data-hf-pin-box="1">
        <div class="hf-id-row">
          <div style="display:flex; align-items:center; gap:6px;">
            ${icon('shieldKey', 16)}
            <strong style="font-size:12.5px;">Host 4-Digit PIN</strong>
          </div>
          <span class="hf-id-code" data-hf-pin-display="1">${esc(pinDisplay)}</span>
        </div>
        <div class="hf-id-row" style="justify-content:flex-start;">
          ${hostPin ? `
            <button type="button" class="hf-btn hf-btn--sm" data-hf-id-action="toggle-pin-reveal" aria-pressed="${pinRevealed}">
              ${pinRevealed ? 'Hide PIN' : 'Show PIN'}
            </button>
            <button type="button" class="hf-btn hf-btn--sm hf-btn--butter" data-hf-id-action="copy-host-pin">
              Copy PIN
            </button>
          ` : ''}
          <button type="button" class="hf-btn hf-btn--sm" data-hf-id-action="toggle-pin-edit" aria-expanded="${editingPin}">
            ${editingPin ? 'Cancel' : 'Edit PIN'}
          </button>
        </div>
        ${editingPin ? `
          <form class="hf-pin-edit-form" data-hf-id-form="update-pin" style="display:flex; flex-direction:column; gap:7px; margin-top:2px;">
            <label class="hf-label" for="hf-edit-host-pin">New 4-Digit Host PIN</label>
            <div style="display:flex; gap:6px; align-items:center;">
              <input
                id="hf-edit-host-pin"
                name="newPin"
                class="hf-input hf-pin-input"
                type="text"
                inputmode="numeric"
                pattern="[0-9]{4}"
                maxlength="4"
                autocomplete="off"
                placeholder="1234"
                required
              >
              <button type="submit" class="hf-btn hf-btn--primary">Save PIN</button>
            </div>
            <label style="display:flex; align-items:center; gap:6px; font-size:11.5px; font-weight:700; cursor:pointer;">
              <input type="checkbox" name="revokeOtherDevices">
              <span>Sign out other Host devices</span>
            </label>
          </form>
        ` : ''}
        ${pinErrorMsg ? `<div class="hf-role-error" role="alert">${esc(pinErrorMsg)}</div>` : ''}
        ${pinStatusMsg ? `<div style="font-size:11.5px; font-weight:800; color:#4C7E3B;" role="status">${esc(pinStatusMsg)}</div>` : ''}
        <p class="hf-sub" style="margin:0;">Keep this PIN private. Enter it on your phone or iPad to sign in as Host.</p>
      </div>
    `
    : '';

  return `
    <div class="hf-id-card" data-hf-identity-card="1">
      <div class="hf-id-row">
        <span class="hf-pill ${isHost ? 'hf-pill--butter' : 'hf-pill--rose'}">
          ${icon(isHost ? 'crownKey' : 'heartKey', 15)}
          <span>Signed in as ${roleLabel} (${esc(displayName)})</span>
        </span>
        <span style="display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:800;">
          <span class="hf-status-dot ${net?.partnerOnline ? 'is-online' : ''}" aria-hidden="true"></span>
          <span>${net?.partnerOnline ? 'Partner online' : 'Partner offline'}</span>
        </span>
      </div>

      <div class="hf-id-row">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:12px; font-weight:800; color:#6E4F40;">Room Code</span>
          <span class="hf-id-code">${esc(roomCode)}</span>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="hf-btn hf-btn--sm" data-hf-id-action="copy-room-code">Copy Code</button>
          <button type="button" class="hf-btn hf-btn--sm hf-btn--rose" data-action="copy-invite">Invite Link</button>
        </div>
      </div>

      ${hostPinSection}

      <div class="hf-id-row" style="justify-content:flex-start;">
        <button type="button" class="hf-btn hf-btn--sm hf-btn--sky" data-action="open-role-picker">
          ${icon('switchRole', 14)}
          <span>Switch Role</span>
        </button>
      </div>
    </div>
  `;
}

/* ============================================================================
   6. Main Controller Factory: createHouseFeaturesController(ctx)
   ============================================================================ */

export function createHouseFeaturesController(ctx = {}) {
  ensureHouseFeaturesStyles();

  const getState = typeof ctx.getState === 'function' ? ctx.getState : () => ({});
  const getNet = typeof ctx.getNet === 'function' ? ctx.getNet : () => null;
  const getCoop = typeof ctx.getCoop === 'function' ? ctx.getCoop : () => null;
  const getPetCtrl = typeof ctx.getPetCtrl === 'function' ? ctx.getPetCtrl : () => null;
  const getSound = typeof ctx.getSound === 'function' ? ctx.getSound : () => defaultSound;
  const persist = typeof ctx.persist === 'function' ? ctx.persist : () => {};
  const renderAll = typeof ctx.renderAll === 'function' ? ctx.renderAll : () => {};
  const renderRoom = typeof ctx.renderRoom === 'function' ? ctx.renderRoom : () => renderAll();
  const renderHud = typeof ctx.renderHud === 'function' ? ctx.renderHud : () => renderAll();
  const switchRoom = typeof ctx.switchRoom === 'function' ? ctx.switchRoom : () => {};
  const showToast = typeof ctx.showToast === 'function' ? ctx.showToast : () => {};
  const popWord = typeof ctx.popWord === 'function' ? ctx.popWord : () => {};
  const sendChatMessage = typeof ctx.sendChatMessage === 'function' ? ctx.sendChatMessage : () => {};
  const onRoleClaimed = typeof ctx.onRoleClaimed === 'function' ? ctx.onRoleClaimed : () => {};
  const onModalStateChange = typeof ctx.onModalStateChange === 'function' ? ctx.onModalStateChange : () => {};

  let destroyed = false;
  let featureOverlayEl = null;
  let featureOverlayOwned = false;
  let roleOverlayEl = null;
  let roleOverlayOwned = false;

  let activeModal = null; // null | { kind, ...localUiState }
  let rolePickerState = null; // null | { code, identity, loading, ... }
  let previousFocusEl = null;
  let pointerDownOutsideFeature = false;
  let pointerDownOutsideRole = false;

  // Identity card UI state (pin reveal / inline edit)
  const idCardUi = {
    pinRevealed: false,
    editingPin: false,
    pinStatusMsg: '',
    pinErrorMsg: '',
  };

  // Living TV iframe & drift tracking (persists across minor UI updates while TV modal stays open)
  let tvMountedVideoId = '';
  let tvEmbedErrorCode = 0;
  let tvLastKnownPosSec = 0;
  let tvLastKnownPosAt = 0;
  let tvMediaDucked = false;
  let tvRecentChats = [];
  let ytMessageBound = false;

  // Tracked timers & focus completion deduplication
  const managedTimers = new Set();
  const completedFocusTokens = new Set();
  let focusTickInterval = null;
  let activeReactionCount = 0;

  function addTimer(fn, ms) {
    if (destroyed) return null;
    const id = setTimeout(() => {
      managedTimers.delete(id);
      if (!destroyed) fn();
    }, ms);
    managedTimers.add(id);
    return id;
  }

  function clearAllTimers() {
    for (const id of managedTimers) {
      clearTimeout(id);
    }
    managedTimers.clear();
    if (focusTickInterval) {
      clearInterval(focusTickInterval);
      focusTickInterval = null;
    }
  }

  function getHostContainer() {
    if (ctx.hostEl) return ctx.hostEl;
    if (typeof document === 'undefined') return null;
    return document.getElementById('game-screen') || document.body;
  }

  function getMyRole() {
    const net = getNet();
    const state = getState();
    const r = net?.role || state?.activePov;
    return r === 'her' ? 'her' : 'you';
  }

  function playSfx(methodName, fallbackName = 'pop') {
    const snd = getSound();
    if (!snd) return;
    if (typeof snd[methodName] === 'function') {
      try { snd[methodName](); } catch { /* ignore */ }
      return;
    }
    if (fallbackName && typeof snd[fallbackName] === 'function') {
      try { snd[fallbackName](); } catch { /* ignore */ }
    }
  }

  function setTvAudioDuck(active) {
    const next = Boolean(active);
    if (tvMediaDucked === next) return;
    tvMediaDucked = next;
    const snd = getSound();
    if (snd && typeof snd.setMediaDucking === 'function') {
      try { snd.setMediaDucking(next); } catch { /* ignore */ }
    }
  }

  function sendHouseEvent(type, payload) {
    const net = getNet();
    if (!net) return;
    const methodMap = {
      tv_sync: 'sendTvSync',
      tv_react: 'sendTvReact',
      focus_sync: 'sendFocusSync',
      desk_sync: 'sendDeskSync',
      garden_sync: 'sendGardenSync',
      house_fx: 'sendHouseFx',
    };
    const fnName = methodMap[type];
    if (fnName && typeof net[fnName] === 'function') {
      net[fnName](payload);
      return;
    }
    if (typeof net.sendHouseEvent === 'function') {
      net.sendHouseEvent(type, payload);
      return;
    }
    if (typeof net._send === 'function') {
      net._send(type, payload);
      return;
    }
    if (typeof net.send === 'function') {
      net.send(type, payload);
    }
  }

  function getEffectiveTvPosition(tv, now = Date.now()) {
    if (!tv || !tv.videoId) return 0;
    const base = Math.max(0, Number(tv.positionSec || 0));
    if (!tv.playing || !tv.updatedAt) return base;
    return base + Math.max(0, (now - Number(tv.updatedAt)) / 1000);
  }

  /* --------------------------------------------------------------------------
     Overlay Host Lifecycle & Accessibility Helpers
     -------------------------------------------------------------------------- */

  function ensureFeatureOverlay() {
    if (typeof document === 'undefined') return null;
    if (featureOverlayEl && featureOverlayEl.isConnected) return featureOverlayEl;
    const existing = document.getElementById('house-feature-overlay');
    if (existing) {
      featureOverlayEl = existing;
      featureOverlayOwned = false;
    } else {
      const host = getHostContainer();
      if (!host) return null;
      const el = document.createElement('section');
      el.id = 'house-feature-overlay';
      el.className = 'hf-overlay';
      el.hidden = true;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-labelledby', 'hf-modal-heading');
      host.appendChild(el);
      featureOverlayEl = el;
      featureOverlayOwned = true;
    }
    featureOverlayEl.addEventListener('click', onFeatureOverlayClick);
    featureOverlayEl.addEventListener('submit', onFeatureOverlaySubmit);
    featureOverlayEl.addEventListener('keydown', onFeatureOverlayKeydown);
    featureOverlayEl.addEventListener('pointerdown', onFeaturePointerDown);
    featureOverlayEl.addEventListener('pointerup', onFeaturePointerUp);
    return featureOverlayEl;
  }

  function ensureRoleOverlay() {
    if (typeof document === 'undefined') return null;
    if (roleOverlayEl && roleOverlayEl.isConnected) return roleOverlayEl;
    const existing = document.getElementById('role-picker-overlay');
    if (existing) {
      roleOverlayEl = existing;
      roleOverlayOwned = false;
    } else {
      const host = getHostContainer();
      if (!host) return null;
      const el = document.createElement('section');
      el.id = 'role-picker-overlay';
      el.className = 'hf-overlay';
      el.hidden = true;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-labelledby', 'hf-role-picker-heading');
      host.appendChild(el);
      roleOverlayEl = el;
      roleOverlayOwned = true;
    }
    roleOverlayEl.addEventListener('click', onRoleOverlayClick);
    roleOverlayEl.addEventListener('submit', onRoleOverlaySubmit);
    roleOverlayEl.addEventListener('pointerdown', onRolePointerDown);
    roleOverlayEl.addEventListener('pointerup', onRolePointerUp);
    return roleOverlayEl;
  }

  function captureFocusBeforeOpen() {
    if (typeof document === 'undefined') return;
    if (!previousFocusEl && document.activeElement && document.activeElement !== document.body) {
      previousFocusEl = document.activeElement;
    }
  }

  function restoreFocusIfClosed() {
    if (isModalOpen()) return;
    const target = previousFocusEl;
    previousFocusEl = null;
    if (target && typeof target.focus === 'function' && target.isConnected) {
      try { target.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
  }

  function focusInside(container) {
    if (!container) return;
    const preferred =
      container.querySelector('[autofocus]') ||
      container.querySelector('input:not([type="hidden"]):not(:disabled), button:not(:disabled)');
    if (preferred && typeof preferred.focus === 'function') {
      try { preferred.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
  }

  function onGlobalKeydown(e) {
    if (destroyed || e.key !== 'Escape') return;
    if (rolePickerState) {
      if (rolePickerState.dismissable !== false) {
        e.preventDefault();
        closeRolePicker();
      }
      return;
    }
    if (activeModal) {
      e.preventDefault();
      closeFeatureModal();
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onGlobalKeydown);
  }

  function onFeaturePointerDown(e) {
    pointerDownOutsideFeature = Boolean(featureOverlayEl && e.target === featureOverlayEl);
  }
  function onFeaturePointerUp(e) {
    if (pointerDownOutsideFeature && featureOverlayEl && e.target === featureOverlayEl) {
      closeFeatureModal();
    }
    pointerDownOutsideFeature = false;
  }
  function onRolePointerDown(e) {
    pointerDownOutsideRole = Boolean(roleOverlayEl && e.target === roleOverlayEl);
  }
  function onRolePointerUp(e) {
    if (
      pointerDownOutsideRole &&
      roleOverlayEl &&
      e.target === roleOverlayEl &&
      rolePickerState &&
      rolePickerState.dismissable !== false
    ) {
      closeRolePicker();
    }
    pointerDownOutsideRole = false;
  }

  function closeFeatureModal() {
    if (!activeModal) return;
    const prevKind = activeModal.kind;
    activeModal = null;
    tvMountedVideoId = '';
    tvEmbedErrorCode = 0;
    detachYoutubeMessageListener();
    setTvAudioDuck(false);
    if (livingTvStageEl) {
      livingTvStageEl.remove();
      livingTvStageEl = null;
    }
    if (cinemaDimVeilEl) {
      cinemaDimVeilEl.remove();
      cinemaDimVeilEl = null;
    }
    if (featureOverlayEl) {
      featureOverlayEl.hidden = true;
      featureOverlayEl.replaceChildren();
    }
    syncFocusTickLoop();
    onModalStateChange(isModalOpen(), getActiveModalKind());
    syncLivingTvStageOverlay();
    if (prevKind) restoreFocusIfClosed();
  }

  function closeRolePicker() {
    if (!rolePickerState) return;
    rolePickerState = null;
    if (roleOverlayEl) {
      roleOverlayEl.hidden = true;
      roleOverlayEl.replaceChildren();
    }
    onModalStateChange(isModalOpen(), getActiveModalKind());
    restoreFocusIfClosed();
  }

  function isModalOpen() {
    return Boolean(activeModal || rolePickerState);
  }

  function getActiveModalKind() {
    if (rolePickerState) return 'role_picker';
    return activeModal ? activeModal.kind : null;
  }

  /* --------------------------------------------------------------------------
     YouTube IFrame Bridge (Persistent Stage + postMessage + Drift Sync)
     -------------------------------------------------------------------------- */

  function attachYoutubeMessageListener() {
    if (ytMessageBound || typeof window === 'undefined') return;
    window.addEventListener('message', onYoutubeWindowMessage);
    ytMessageBound = true;
  }

  function detachYoutubeMessageListener() {
    if (!ytMessageBound || typeof window === 'undefined') return;
    window.removeEventListener('message', onYoutubeWindowMessage);
    ytMessageBound = false;
  }

  function getTvIframe() {
    return featureOverlayEl ? featureOverlayEl.querySelector('#hf-tv-iframe') : null;
  }

  function sendYoutubeCommand(func, args = []) {
    const iframe = getTvIframe() || livingTvStageEl?.querySelector('#sh-inline-tv-iframe');
    if (!iframe || !iframe.contentWindow) return;
    const host = tvUseStandardOrigin ? 'https://www.youtube.com' : 'https://www.youtube-nocookie.com';
    try {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        host,
      );
    } catch {
      // ignore cross-origin sandbox failures
    }
  }

  function buildYoutubeEmbedUrl(vid, { autoplay = 0, startSec = 0, standard = true } = {}) {
    const base = standard ? 'https://www.youtube.com' : 'https://www.youtube-nocookie.com';
    const hasHttpOrigin =
      typeof window !== 'undefined' &&
      window.location &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:');
    const originPart = hasHttpOrigin ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
    const startPart = startSec > 1 ? `&start=${Math.floor(startSec)}` : '';
    return `${base}/embed/${encodeURIComponent(vid)}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1&autoplay=${autoplay}${startPart}${originPart}`;
  }

  function onYoutubeWindowMessage(event) {
    if ((!activeModal || activeModal.kind !== 'living_tv') && !livingTvStageEl) return;
    if (!event.origin || !event.origin.includes('youtube')) return;
    let data = event.data;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch { return; }
    }
    if (!data || typeof data !== 'object') return;
    if (data.event === 'infoDelivery' && data.info && typeof data.info === 'object') {
      if (typeof data.info.currentTime === 'number' && Number.isFinite(data.info.currentTime)) {
        tvLastKnownPosSec = Math.max(0, data.info.currentTime);
        tvLastKnownPosAt = Date.now();
      }
      if (typeof data.info.playerState === 'number') {
        if (data.info.playerState === 1) {
          setTvAudioDuck(true);
        } else if (data.info.playerState === 2 || data.info.playerState === 0) {
          setTvAudioDuck(false);
        }
      }
    } else if (data.event === 'onError') {
      const code = Number(data.info || 150);
      if ([2, 5, 100, 101, 150, 152, 153].includes(code)) {
        if (!tvTriedAltOrigin) {
          // Automatic retry on alternate YouTube embed origin before showing error notice
          tvTriedAltOrigin = true;
          tvUseStandardOrigin = !tvUseStandardOrigin;
          tvMountedVideoId = '';
          inlineTvMountedVid = '';
          const tv = ensureHouseState(getState()).living.tv;
          applyTvSyncToIframe(tv);
          syncLivingTvStageOverlay();
          return;
        }
        const presetMatch = getTvPresets().find((p) => p.videoId === tvMountedVideoId);
        if (presetMatch?.fallbackVideoId && presetMatch.fallbackVideoId !== tvMountedVideoId) {
          loadLivingTvVideo(presetMatch.fallbackVideoId, presetMatch.title, { playing: true });
          return;
        }
        tvEmbedErrorCode = code;
        updateTvFallbackNoticeDom();
      }
    }
  }

  function updateTvFallbackNoticeDom() {
    if (!featureOverlayEl || !activeModal || activeModal.kind !== 'living_tv') return;
    const notice = featureOverlayEl.querySelector('#hf-tv-embed-notice');
    if (!notice) return;
    const house = ensureHouseState(getState());
    const videoId = house.living.tv.videoId;
    if (tvEmbedErrorCode && videoId) {
      notice.hidden = false;
      notice.innerHTML = `
        <div class="hf-banner hf-banner--rose" role="status">
          <span>This video's owner disabled embedded playback (code ${esc(tvEmbedErrorCode)}). Pick a Cozy Channel preset or open it on YouTube!</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="hf-btn hf-btn--sm hf-btn--butter" data-hf-action="tv-preset" data-video-id="jfKfPfyJRdk" data-title="Lo-Fi Beats Radio">Try Lo-Fi Radio</button>
            <a class="hf-btn hf-btn--sm" href="https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Open on YouTube</a>
          </div>
        </div>
      `;
    } else {
      notice.hidden = true;
      notice.replaceChildren();
    }
  }

  function spawnFloatingTvReaction(reactionId, xPct = 50) {
    const layer =
      (activeModal?.kind === 'living_tv' && featureOverlayEl?.querySelector('#hf-tv-react-layer')) ||
      livingTvStageEl?.querySelector('#sh-inline-tv-react-layer');
    if (!layer || activeReactionCount >= MAX_ACTIVE_REACTIONS) return;
    const list = getTvReactions();
    const rx = list.find((r) => r.id === reactionId) || list[0];
    const clampedX = Math.max(8, Math.min(92, Number(xPct) || 50));
    const el = document.createElement('span');
    el.className = 'hf-tv-react-float';
    el.style.left = `${clampedX}%`;
    el.style.background = rx.bg || '#FFFDF7';
    el.innerHTML = icon(rx.icon || 'heart', 20);
    layer.appendChild(el);
    activeReactionCount += 1;
    addTimer(() => {
      el.remove();
      activeReactionCount = Math.max(0, activeReactionCount - 1);
    }, 1620);
  }

  let livingTvStageEl = null;
  let cinemaDimVeilEl = null;
  let inlineTvTheater = false;
  let inlineTvMountedVid = '';
  let inlineTvStandard = true;
  let tvUseStandardOrigin = true;
  let tvTriedAltOrigin = false;
  let inlineTvMuted = false;
  let ytSearchResults = [];
  let ytSearchCategory = 'lofi';
  let ytSearchQuery = '';
  let ytSearchLoading = false;
  let ytSearchError = '';
  let ytSearchFetchedOnce = false;

  const YT_CATEGORIES = [
    { id: 'lofi', label: 'Lo-Fi' },
    { id: 'music', label: 'Music' },
    { id: 'pets', label: 'Pets' },
    { id: 'cooking', label: 'Cooking' },
    { id: 'travel', label: 'Travel' },
    { id: 'anime', label: 'Anime' },
    { id: 'comedy', label: 'Comedy' },
    { id: 'cozy', label: 'Cozy' },
  ];

  async function runYouTubeSearch({ q = '', category = '' } = {}) {
    const cleanQ = String(q || '').trim().slice(0, 80);
    const cleanCat = String(category || ytSearchCategory || 'lofi').trim().toLowerCase();
    ytSearchQuery = cleanQ;
    if (!cleanQ) ytSearchCategory = cleanCat;
    ytSearchLoading = true;
    ytSearchError = '';
    ytSearchFetchedOnce = true;
    renderYouTubeBrowserResults();
    try {
      const url = cleanQ
        ? `/api/youtube/search?q=${encodeURIComponent(cleanQ)}`
        : `/api/youtube/trending?category=${encodeURIComponent(cleanCat)}`;
      const net = getNet();
      const base = (typeof net?.getApiBase === 'function' ? net.getApiBase() : '') || '';
      const resp = await fetch(`${base}${url}`, { headers: { Accept: 'application/json' } });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      const list = Array.isArray(json?.videos) ? json.videos : (Array.isArray(json?.items) ? json.items : []);
      ytSearchResults = list
        .map((v) => {
          if (!v || typeof v !== 'object') return null;
          const videoId = String(v.videoId || v.id || '').trim();
          if (!videoId) return null;
          return {
            videoId,
            title: String(v.title || 'YouTube Video').trim(),
            channel: String(v.channel || v.author || 'YouTube').trim(),
            duration: String(v.duration || v.dur || '').trim(),
            thumbnail: String(v.thumbnail || v.thumb || `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`).trim(),
          };
        })
        .filter(Boolean);
    } catch {
      // Graceful fallback to built-in cozy channels when offline
      ytSearchResults = getTvPresets().map((p) => ({
        videoId: p.videoId,
        title: p.title,
        channel: 'Cozy Channel',
        thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(p.videoId)}/mqdefault.jpg`,
      }));
      ytSearchError = 'Showing cozy favorites while search reconnects.';
    } finally {
      ytSearchLoading = false;
      renderYouTubeBrowserResults();
    }
  }

  function renderYouTubeBrowserResults() {
    const wrap = featureOverlayEl?.querySelector('#hf-yt-results');
    if (!wrap) return;
    if (ytSearchLoading) {
      wrap.innerHTML = `<div class="hf-yt-empty">Searching YouTube for cozy videos...</div>`;
      return;
    }
    const errHtml = ytSearchError ? `<div class="hf-yt-note">${esc(ytSearchError)}</div>` : '';
    if (!ytSearchResults.length) {
      wrap.innerHTML = `${errHtml}<div class="hf-yt-empty">No videos found. Try another search or tap a category chip above!</div>`;
      return;
    }
    wrap.innerHTML = `${errHtml}<div class="hf-yt-grid">${ytSearchResults.slice(0, 12).map((v) => {
      const vid = esc(v.videoId);
      const title = esc(String(v.title || 'YouTube Video').slice(0, 64));
      const channel = esc(String(v.channel || v.author || 'YouTube').slice(0, 32));
      const thumb = esc(v.thumbnail || `https://i.ytimg.com/vi/${encodeURIComponent(v.videoId)}/mqdefault.jpg`);
      return `
        <div class="hf-yt-card">
          <div class="hf-yt-thumb-wrap" data-hf-action="tv-preset" data-video-id="${vid}" data-title="${title}" role="button" tabindex="0">
            <img class="hf-yt-thumb" src="${thumb}" alt="${title}" loading="lazy">
            ${v.duration ? `<span class="hf-yt-dur">${esc(v.duration)}</span>` : ''}
          </div>
          <div class="hf-yt-meta">
            <div class="hf-yt-title">${title}</div>
            <div class="hf-yt-chan">${channel}</div>
            <div class="hf-yt-actions">
              <button type="button" class="hf-btn hf-btn--sm hf-btn--primary" data-hf-action="tv-preset" data-video-id="${vid}" data-title="${title}">Watch</button>
              <button type="button" class="hf-btn hf-btn--sm hf-btn--butter" data-hf-action="tv-queue-video" data-video-id="${vid}" data-title="${title}">+ Queue</button>
            </div>
          </div>
        </div>`;
    }).join('')}</div>`;
  }

  function ensureCinemaDimVeil() {
    if (typeof document === 'undefined') return null;
    if (cinemaDimVeilEl && cinemaDimVeilEl.isConnected) return cinemaDimVeilEl;
    const host = document.getElementById('coop-overlay') || document.getElementById('diorama-viewport');
    if (!host) return null;
    let el = document.getElementById('living-cinema-dim-veil');
    if (!el) {
      el = document.createElement('div');
      el.id = 'living-cinema-dim-veil';
      el.className = 'living-cinema-dim-veil';
      el.setAttribute('aria-hidden', 'true');
      el.hidden = true;
      host.appendChild(el);
    }
    cinemaDimVeilEl = el;
    return el;
  }

  function syncCinemaDimVeil() {
    const state = getState();
    const houseLiving = ensureHouseState(state).living;
    const isLivingDim = state?.activeRoomId === 'living' && !state?.activeDestinationId && Boolean(houseLiving.cinemaDim);
    const isGeneralDim = Boolean(state?.roomDim);
    const active = !destroyed && (isLivingDim || isGeneralDim);
    const el = ensureCinemaDimVeil();
    if (!el) return;
    if (!active) {
      el.classList.remove('is-on');
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.classList.toggle('is-cinema', isLivingDim);
    el.classList.add('is-on');
  }

  function ensureLivingTvStageOverlay() {
    if (typeof document === 'undefined') return null;
    if (livingTvStageEl && livingTvStageEl.isConnected) return livingTvStageEl;
    const host = document.getElementById('coop-overlay') || document.getElementById('diorama-viewport');
    if (!host) return null;
    let el = document.getElementById('living-tv-stage-overlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'living-tv-stage-overlay';
      el.className = 'living-tv-stage-overlay';
      el.hidden = true;
      el.innerHTML = `
        <div class="sh-inline-tv-screen">
          <div id="sh-inline-tv-media" class="sh-inline-tv-media"></div>
          <div id="sh-inline-tv-react-layer" class="hf-tv-react-layer" aria-hidden="true"></div>
        </div>
        <div class="sh-inline-tv-bar" role="toolbar" aria-label="Living Room TV Controls">
          <button type="button" class="sh-tv-pill sh-tv-pill--primary" data-tv-inline="browse">Browse</button>
          <button type="button" class="sh-tv-pill" data-tv-inline="toggle">Play</button>
          <button type="button" class="sh-tv-pill" data-tv-inline="dim">Dim</button>
          <button type="button" class="sh-tv-pill" data-tv-inline="theater">Wide</button>
          <button type="button" class="sh-tv-pill" data-tv-inline="mute">Mute</button>
          <button type="button" class="sh-tv-pill sh-tv-pill--cuddle" data-tv-inline="sofa-arm" title="Put arm around partner">Arm</button>
          <button type="button" class="sh-tv-pill sh-tv-pill--cuddle" data-tv-inline="sofa-lean" title="Lean head on partner">Lean</button>
          <button type="button" class="sh-tv-pill sh-tv-pill--cuddle" data-tv-inline="sofa-kiss" title="Kiss partner on the cheek">Kiss</button>
          <button type="button" class="sh-tv-pill" data-tv-inline="react">Heart</button>
          <button type="button" class="sh-tv-pill" data-tv-inline="full">Big</button>
        </div>
      `;
      el.addEventListener('click', (ev) => {
        const actBtn = ev.target.closest('[data-tv-inline]');
        if (!actBtn) return;
        ev.stopPropagation();
        const act = actBtn.dataset.tvInline;
        const st = getState();
        const tv = ensureHouseState(st).living.tv;
        const now = Date.now();
        if (act === 'browse' || act === 'full') {
          openLivingTvModal();
          if (act === 'browse' && !ytSearchFetchedOnce) runYouTubeSearch({ category: ytSearchCategory });
        } else if (act === 'dim') {
          toggleLivingCinemaDimAction();
        } else if (act === 'theater') {
          inlineTvTheater = !inlineTvTheater;
          el.classList.toggle('is-theater', inlineTvTheater);
          actBtn.textContent = inlineTvTheater ? 'Fit' : 'Wide';
        } else if (act === 'sofa-arm' || act === 'sofa-lean' || act === 'sofa-kiss') {
          const kind = act.replace('sofa-', '');
          ctx.triggerSofaCuddle?.(kind);
        } else if (act === 'quick-cat') {
          ytSearchCategory = actBtn.dataset.cat || 'lofi';
          openLivingTvModal();
          runYouTubeSearch({ category: ytSearchCategory });
        } else if (act === 'toggle') {
          if (!tv.videoId) { openLivingTvModal(); return; }
          const curPos = tvLastKnownPosAt > 0
            ? tvLastKnownPosSec + (tv.playing ? Math.max(0, (now - tvLastKnownPosAt) / 1000) : 0)
            : getEffectiveTvPosition(tv, now);
          tv.playing = !tv.playing;
          tv.positionSec = Math.max(0, Math.round(curPos * 10) / 10);
          tv.updatedAt = now;
          sendHouseEvent('tv_sync', { action: tv.playing ? 'play' : 'pause', videoId: tv.videoId, title: tv.title, playing: tv.playing, positionSec: tv.positionSec, updatedAt: now });
          persist({ sync: true });
          syncLivingTvStageOverlay();
        } else if (act === 'sync') {
          if (!tv.videoId) return;
          const curPos = tvLastKnownPosAt > 0
            ? tvLastKnownPosSec + (tv.playing ? Math.max(0, (now - tvLastKnownPosAt) / 1000) : 0)
            : getEffectiveTvPosition(tv, now);
          sendHouseEvent('tv_sync', { action: 'seek', videoId: tv.videoId, title: tv.title, playing: tv.playing, positionSec: Math.round(curPos * 10) / 10, updatedAt: now });
          showToast('Synced TV timestamp with partner!', { icon: 'tvScreen', tone: 'sky', duration: 1600 });
        } else if (act === 'mute') {
          inlineTvMuted = !inlineTvMuted;
          sendYoutubeCommand(inlineTvMuted ? 'mute' : 'unMute');
          actBtn.textContent = inlineTvMuted ? 'Unmute' : 'Mute';
        } else if (act === 'react') {
          const xPct = Math.round(14 + Math.random() * 72);
          spawnFloatingTvReaction('heart', xPct);
          sendHouseEvent('tv_react', { reactionId: 'heart', xPct });
        }
      });
      host.appendChild(el);
    }
    livingTvStageEl = el;
    return el;
  }

  function syncLivingTvStageOverlay() {
    syncCinemaDimVeil();
    const state = getState();
    const shouldShow =
      !destroyed &&
      state?.activeRoomId === 'living' &&
      !state?.activeDestinationId &&
      !isModalOpen() &&
      state?.ui?.activeDrawer !== 'decor' &&
      !(typeof document !== 'undefined' && document.body.classList.contains('game-active'));

    if (!shouldShow) {
      if (livingTvStageEl) livingTvStageEl.hidden = true;
      return;
    }

    const rect = typeof ctx.getTvScreenRect === 'function' ? ctx.getTvScreenRect() : null;
    if (!rect || rect.width < 60 || rect.height < 36) {
      if (livingTvStageEl) livingTvStageEl.hidden = true;
      return;
    }

    const el = ensureLivingTvStageOverlay();
    if (!el) return;
    el.hidden = false;
    el.style.left = `${rect.left.toFixed(1)}px`;
    el.style.top = `${rect.top.toFixed(1)}px`;
    el.style.width = `${rect.width.toFixed(1)}px`;
    el.style.height = `${rect.height.toFixed(1)}px`;

    const houseLiving = ensureHouseState(state).living;
    const tv = houseLiving.tv;
    const media = el.querySelector('#sh-inline-tv-media');
    const toggleBtn = el.querySelector('[data-tv-inline="toggle"]');
    if (toggleBtn) toggleBtn.textContent = tv.playing ? 'Pause' : 'Play';
    const dimBtn = el.querySelector('[data-tv-inline="dim"]');
    if (dimBtn) {
      const isDim = Boolean(houseLiving.cinemaDim);
      dimBtn.textContent = isDim ? 'Lights' : 'Dim';
      dimBtn.classList.toggle('is-active', isDim);
    }
    if (!media) return;

    if (!tv.videoId) {
      if (inlineTvMountedVid !== '__idle__') {
        inlineTvMountedVid = '__idle__';
        media.innerHTML = `
          <div class="sh-inline-tv-idle">
            <button type="button" class="hf-btn hf-btn--sm hf-btn--rose" data-tv-inline="browse">${icon('play', 13)}<span>Browse YouTube</span></button>
            <div class="sh-inline-tv-chips">
              <button type="button" class="sh-tv-chip" data-tv-inline="quick-cat" data-cat="lofi">Lo-Fi</button>
              <button type="button" class="sh-tv-chip" data-tv-inline="quick-cat" data-cat="music">Music</button>
              <button type="button" class="sh-tv-chip" data-tv-inline="quick-cat" data-cat="cozy">Cozy</button>
            </div>
          </div>
        `;
      }
      return;
    }

    const targetSec = Math.max(0, Math.floor(getEffectiveTvPosition(tv)));
    if (inlineTvMountedVid !== tv.videoId || inlineTvStandard !== tvUseStandardOrigin) {
      inlineTvMountedVid = tv.videoId;
      inlineTvStandard = tvUseStandardOrigin;
      attachYoutubeMessageListener();
      const src = buildYoutubeEmbedUrl(tv.videoId, { autoplay: tv.playing ? 1 : 0, startSec: targetSec, standard: tvUseStandardOrigin });
      media.innerHTML = `<iframe id="sh-inline-tv-iframe" title="${esc(tv.title || 'Plasma TV')}" src="${src}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      const iframe = media.querySelector('#sh-inline-tv-iframe');
      if (iframe) {
        iframe.addEventListener('load', () => {
          try {
            iframe.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), tvUseStandardOrigin ? 'https://www.youtube.com' : 'https://www.youtube-nocookie.com');
          } catch { /* ignore */ }
        });
      }
      setTvAudioDuck(Boolean(tv.playing));
    } else {
      sendYoutubeCommand(tv.playing ? 'playVideo' : 'pauseVideo');
      setTvAudioDuck(Boolean(tv.playing));
    }
  }

  function applyTvSyncToIframe(tv, now = Date.now()) {
    const stage = featureOverlayEl?.querySelector('#hf-tv-stage-media');
    if (!stage) return;
    const vid = tv?.videoId || '';
    if (!vid) {
      tvMountedVideoId = '';
      tvEmbedErrorCode = 0;
      setTvAudioDuck(false);
      stage.innerHTML = `
        <div class="hf-tv-empty">
          ${icon('tvScreen', 36)}
          <div style="font-family:var(--font-display,sans-serif); font-size:15px; font-weight:700;">Pick a Cozy Channel or Paste a YouTube Link</div>
          <div style="font-size:12px; opacity:0.85; max-width:340px;">Watch together in sync with floating couple reactions and automatic Jukebox ducking!</div>
        </div>
      `;
      updateTvFallbackNoticeDom();
      return;
    }

    const targetSec = Math.max(0, Math.floor(getEffectiveTvPosition(tv, now)));
    if (tvMountedVideoId !== vid) {
      tvMountedVideoId = vid;
      tvEmbedErrorCode = 0;
      tvLastKnownPosSec = targetSec;
      tvLastKnownPosAt = now;
      const autoplay = tv.playing ? 1 : 0;
      const src = buildYoutubeEmbedUrl(vid, { autoplay, startSec: targetSec, standard: tvUseStandardOrigin });
      stage.innerHTML = `
        <iframe
          id="hf-tv-iframe"
          title="${esc(tv.title || 'Living Room Watch-Together Video')}"
          src="${src}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
          referrerpolicy="strict-origin-when-cross-origin"
        ></iframe>
      `;
      const iframe = stage.querySelector('#hf-tv-iframe');
      if (iframe) {
        iframe.addEventListener('load', () => {
          try {
            iframe.contentWindow?.postMessage(
              JSON.stringify({ event: 'listening', id: 1 }),
              tvUseStandardOrigin ? 'https://www.youtube.com' : 'https://www.youtube-nocookie.com',
            );
          } catch {
            // ignore
          }
        });
      }
      setTvAudioDuck(Boolean(tv.playing));
      updateTvFallbackNoticeDom();
      return;
    }

    // Same videoId already mounted: sync play/pause and drift-compensated seek (>1.8s)
    const localEst = tvLastKnownPosAt > 0
      ? tvLastKnownPosSec + (tv.playing ? Math.max(0, (now - tvLastKnownPosAt) / 1000) : 0)
      : targetSec;
    if (Math.abs(localEst - targetSec) > TV_DRIFT_SEEK_SEC) {
      sendYoutubeCommand('seekTo', [targetSec, true]);
      tvLastKnownPosSec = targetSec;
      tvLastKnownPosAt = now;
    }
    if (tv.playing) {
      sendYoutubeCommand('playVideo');
      setTvAudioDuck(true);
    } else {
      sendYoutubeCommand('pauseVideo');
      setTvAudioDuck(false);
    }
  }

  /* --------------------------------------------------------------------------
     Focus Timer Lightweight 1s Tick (ONLY active while timer running & visible)
     -------------------------------------------------------------------------- */

  function shouldRunFocusInterval() {
    if (destroyed) return false;
    const state = getState();
    const ft = state?.house?.office?.focusTimer;
    if (!ft || !ft.active || !(Number(ft.endsAt) > 0)) return false;
    const visible =
      activeModal?.kind === 'focus_timer' ||
      activeModal?.kind === 'house_map' ||
      state.activeRoomId === 'office';
    return Boolean(visible);
  }

  function syncFocusTickLoop() {
    if (shouldRunFocusInterval()) {
      if (!focusTickInterval && typeof setInterval === 'function') {
        focusTickInterval = setInterval(() => {
          tick(Date.now());
        }, 1000);
      }
    } else if (focusTickInterval) {
      clearInterval(focusTickInterval);
      focusTickInterval = null;
    }
  }

  function checkAndCompleteFocus(now = Date.now(), remoteToken = null) {
    const state = getState();
    const house = ensureHouseState(state);
    const ft = house.office.focusTimer;
    const token = Number(remoteToken || ft.endsAt || 0);
    if (!token) return false;
    if (!remoteToken && (!ft.active || now < token)) return false;
    if (completedFocusTokens.has(token) || ft.lastCompletedEndsAt === token) {
      if (ft.active) {
        ft.active = false;
        ft.endsAt = 0;
      }
      return false;
    }

    const res = completeFocusTimer(state, { endsAtToken: token, now });
    if (!res.ok) return false;

    completedFocusTokens.add(token);
    if (completedFocusTokens.size > 24) {
      const first = completedFocusTokens.values().next().value;
      if (first !== undefined) completedFocusTokens.delete(first);
    }

    playSfx('focusBell', 'chime');
    popWord('FOCUS!', { tone: 'butter' });
    showToast(`Focus Session Complete! +${res.coins}c & +${res.xpGained} XP!`, {
      icon: 'focusClock',
      tone: 'butter',
      duration: 3600,
    });
    if (!remoteToken) {
      sendHouseEvent('focus_sync', {
        action: 'complete',
        mode: res.focusTimer.mode,
        durationSec: res.focusTimer.durationSec,
        endsAt: token,
        startedBy: res.focusTimer.startedBy,
        completedCount: res.focusTimer.completedCount,
        updatedAt: res.focusTimer.updatedAt,
      });
    }
    persist({ sync: true });
    renderHud();
    if (state.activeRoomId === 'office') renderRoom();
    if (activeModal?.kind === 'focus_timer' || activeModal?.kind === 'house_map') {
      renderActiveFeatureModal();
    }
    syncFocusTickLoop();
    return true;
  }

  function updateFocusDomInPlace(now = Date.now()) {
    if (!featureOverlayEl || !activeModal || activeModal.kind !== 'focus_timer') return;
    const state = getState();
    const ft = ensureHouseState(state).office.focusTimer;
    const total = Math.max(60, Number(ft.durationSec || 1500));
    const remSec = ft.active && ft.endsAt > now ? Math.max(0, (ft.endsAt - now) / 1000) : total;
    const timeEl = featureOverlayEl.querySelector('#hf-focus-time-text');
    const ringEl = featureOverlayEl.querySelector('#hf-focus-ring-fg');
    if (timeEl) timeEl.textContent = formatClock(remSec);
    if (ringEl) {
      const circ = 2 * Math.PI * 62;
      const pct = Math.max(0, Math.min(1, 1 - remSec / total));
      ringEl.setAttribute('stroke-dashoffset', String((circ * (1 - pct)).toFixed(1)));
    }
  }

  /* --------------------------------------------------------------------------
     Feature Modal Renderers
     -------------------------------------------------------------------------- */

  function renderLivingTvModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const tv = house.living.tv;
    const presets = getTvPresets();
    const reactions = getTvReactions();
    const blanket = BLANKET_SWATCHES[house.living.blanketColor] || BLANKET_SWATCHES.cream;
    const recentChat = (Array.isArray(state.chatLog) && state.chatLog.length > 0
      ? state.chatLog.slice(-3)
      : tvRecentChats.slice(-3));

    return `
      <div class="hf-modal-card hf-modal-card--cinema">
        <div class="hf-head hf-head--rose">
          <div class="hf-head-title-wrap">
            ${icon('tvScreen', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Living Room Cinema</h2>
              <p class="hf-sub">${tv.videoId ? esc(tv.title || 'Watching Together') : 'Synced YouTube Watch-Together'}</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <button type="button" class="hf-btn hf-btn--sm ${house.living.cinemaDim ? 'hf-btn--lavender' : ''}" data-hf-action="tv-toggle-dim" aria-pressed="${Boolean(house.living.cinemaDim)}">
              ${icon('moon', 14)}
              <span>${house.living.cinemaDim ? 'Lights On' : 'Dim Lights'}</span>
            </button>
            <button type="button" class="hf-btn hf-btn--sm ${house.living.fireplaceOn ? 'hf-btn--butter' : ''}" data-hf-action="tv-toggle-fireplace" aria-pressed="${Boolean(house.living.fireplaceOn)}">
              ${icon('fireplace', 14)}
              <span>${house.living.fireplaceOn ? 'Hearth On' : 'Hearth Off'}</span>
            </button>
            <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-cycle-blanket" title="Change sofa throw blanket color">
              ${icon('blanket', 14)}
              <span>${esc(blanket.label)}</span>
            </button>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Cinema">${icon('close', 16)}</button>
          </div>
        </div>

        <!-- Persistent YouTube Stage + Floating Couple Reactions Layer -->
        <div class="hf-tv-stage">
          <div id="hf-tv-stage-media" style="width:100%; height:100%;"></div>
          <div id="hf-tv-react-layer" class="hf-tv-react-layer" aria-hidden="true"></div>
        </div>
        <div id="hf-tv-embed-notice" hidden></div>

        <!-- Playback Sync + Couple Reactions Row -->
        <div class="hf-tv-controls">
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="hf-btn hf-btn--sm ${tv.playing ? 'hf-btn--butter' : 'hf-btn--primary'}" data-hf-action="tv-toggle-play" ${tv.videoId ? '' : 'disabled'}>
              <span>${tv.playing ? 'Pause Both' : 'Play Both'}</span>
            </button>
            <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-seek" data-delta="-15" ${tv.videoId ? '' : 'disabled'}>-15s</button>
            <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-seek" data-delta="15" ${tv.videoId ? '' : 'disabled'}>+15s</button>
            <button type="button" class="hf-btn hf-btn--sm hf-btn--sky" data-hf-action="tv-resync" ${tv.videoId ? '' : 'disabled'}>Sync Partner</button>
            ${tv.videoId ? `<button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-embed-help">Won't play?</button>` : ''}
            ${tv.videoId ? `<button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-off">Off</button>` : ''}
          </div>
          <div class="hf-tv-react-bar" role="group" aria-label="Couple reactions">
            ${reactions.map((rx) => `
              <button type="button" class="hf-btn hf-btn--sm" style="background:${esc(rx.bg || '#FFFDF7')};" data-hf-action="tv-react" data-reaction-id="${esc(rx.id)}" aria-label="Send ${esc(rx.label)} reaction">
                ${icon(rx.icon || 'heart', 15)}
                <span>${esc(rx.label)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Discord-Style YouTube Search & Browser (Zero Link Pasting Required!) -->
        <div class="hf-yt-browser">
          <form data-hf-form="tv-search" style="display:flex; gap:6px; align-items:center;">
            <label class="sr-only" for="hf-yt-search-input">Search YouTube videos</label>
            <input
              id="hf-yt-search-input"
              name="query"
              class="hf-input"
              style="flex:1; min-width:160px;"
              type="search"
              value="${esc(ytSearchQuery)}"
              placeholder="Search YouTube (lo-fi, cats, cooking, anime...)"
              autocomplete="off"
            >
            <button type="submit" class="hf-btn hf-btn--primary">Search</button>
          </form>
          <div class="hf-tv-presets" role="group" aria-label="YouTube categories">
            ${YT_CATEGORIES.map((cat) => `
              <button
                type="button"
                class="hf-btn hf-btn--sm ${!ytSearchQuery && ytSearchCategory === cat.id ? 'hf-btn--butter' : ''}"
                data-hf-action="tv-search-cat"
                data-category="${esc(cat.id)}"
              >${esc(cat.label)}</button>
            `).join('')}
          </div>
          <div id="hf-yt-results" class="hf-yt-results">
            <div class="hf-yt-empty">Tap Search or a category above to browse real YouTube videos together!</div>
          </div>
        </div>

        <!-- Tucked-away optional link paste fallback -->
        <details class="hf-yt-link-details">
          <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#7A5C4B;">Have a YouTube link?</summary>
          <form data-hf-form="tv-load" style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <input
                id="hf-tv-url-input"
                name="url"
                class="hf-input"
                style="flex:1; min-width:180px;"
                type="text"
                placeholder="Paste youtube.com/watch?v=... or youtu.be/..."
                autocomplete="off"
              >
              <button type="submit" class="hf-btn hf-btn--sm hf-btn--primary" data-submit-mode="play">Watch</button>
              <button type="button" class="hf-btn hf-btn--sm hf-btn--butter" data-hf-action="tv-queue-from-input">+ Queue</button>
            </div>
            <div id="hf-tv-url-error" class="hf-role-error" role="alert" style="min-height:0;"></div>
          </form>
        </details>

        <!-- 6 Quick 1-Tap Cozy Channels -->
        <div>
          <div class="hf-label">Quick Cozy Channels</div>
          <div class="hf-tv-presets">
            ${presets.map((ch) => `
              <button
                type="button"
                class="hf-btn hf-btn--sm"
                style="background:${esc(tv.videoId === ch.videoId ? '#F6CE65' : (ch.color || '#FFF9EE'))};"
                data-hf-action="tv-preset"
                data-video-id="${esc(ch.videoId)}"
                data-title="${esc(ch.title)}"
              >
                ${icon('play', 12)}
                <span>${esc(ch.title)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Shared Up-Next Queue -->
        <div>
          <div class="hf-label">Shared Up-Next Queue (${(tv.queue || []).length}/${MAX_TV_QUEUE})</div>
          <div id="hf-tv-queue-list" class="hf-tv-queue">
            ${renderTvQueueItemsHtml(tv.queue || [])}
          </div>
        </div>

        <!-- Quick Inline Couple Chat Bar -->
        <div class="hf-tv-chat-box">
          <div id="hf-tv-chat-lines" class="hf-tv-chat-lines">
            ${recentChat.length > 0
              ? recentChat.map((m) => `<div><strong>${esc(m.name || getPartnerDisplayName(state, m.who || 'you'))}:</strong> ${esc(m.text)}</div>`).join('')
              : '<div style="opacity:0.7; font-weight:700;">Whisper a cozy comment while you watch...</div>'}
          </div>
          <form data-hf-form="tv-chat" style="display:flex; gap:6px;">
            <label class="sr-only" for="hf-tv-chat-input">Cinema couple chat</label>
            <input id="hf-tv-chat-input" name="chat" class="hf-input" maxlength="96" placeholder="Chat with your partner while watching..." autocomplete="off">
            <button type="submit" class="hf-btn hf-btn--rose">Send</button>
          </form>
        </div>
      </div>
    `;
  }

  function renderTvQueueItemsHtml(queue) {
    if (!Array.isArray(queue) || queue.length === 0) {
      return '<div style="font-size:12px; font-weight:700; color:#7A5C4B;">Queue is empty. Paste a link and tap "+ Queue" to line up your next watch!</div>';
    }
    return queue.map((item) => `
      <div class="hf-tv-queue-item">
        <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1;">${esc(item.title || item.videoId)}</span>
        <div style="display:flex; gap:5px; flex-shrink:0;">
          <button type="button" class="hf-btn hf-btn--sm hf-btn--matcha" data-hf-action="tv-queue-play" data-queue-id="${esc(item.id)}">Play</button>
          <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-queue-remove" data-queue-id="${esc(item.id)}" aria-label="Remove from queue">${icon('close', 12)}</button>
        </div>
      </div>
    `).join('');
  }

  function patchLivingTvModalDynamicDom() {
    if (!featureOverlayEl || !activeModal || activeModal.kind !== 'living_tv') return;
    const state = getState();
    const house = ensureHouseState(state);
    const tv = house.living.tv;
    applyTvSyncToIframe(tv);

    const qEl = featureOverlayEl.querySelector('#hf-tv-queue-list');
    if (qEl) qEl.innerHTML = renderTvQueueItemsHtml(tv.queue || []);

    const subEl = featureOverlayEl.querySelector('.hf-head .hf-sub');
    if (subEl) subEl.textContent = tv.videoId ? (tv.title || 'Watching Together') : 'Synced YouTube Watch-Together';

    const playBtn = featureOverlayEl.querySelector('[data-hf-action="tv-toggle-play"]');
    if (playBtn) {
      playBtn.disabled = !tv.videoId;
      playBtn.className = `hf-btn hf-btn--sm ${tv.playing ? 'hf-btn--butter' : 'hf-btn--primary'}`;
      playBtn.innerHTML = `<span>${tv.playing ? 'Pause Both' : 'Play Both'}</span>`;
    }
    for (const btn of featureOverlayEl.querySelectorAll('[data-hf-action="tv-seek"], [data-hf-action="tv-resync"]')) {
      btn.disabled = !tv.videoId;
    }
    const dimBtn = featureOverlayEl.querySelector('[data-hf-action="tv-toggle-dim"]');
    if (dimBtn) {
      const isDim = Boolean(house.living.cinemaDim);
      dimBtn.setAttribute('aria-pressed', String(isDim));
      dimBtn.className = `hf-btn hf-btn--sm ${isDim ? 'hf-btn--lavender' : ''}`;
      dimBtn.innerHTML = `${icon('moon', 14)}<span>${isDim ? 'Lights On' : 'Dim Lights'}</span>`;
    }
    const fireBtn = featureOverlayEl.querySelector('[data-hf-action="tv-toggle-fireplace"]');
    if (fireBtn) {
      fireBtn.setAttribute('aria-pressed', String(Boolean(house.living.fireplaceOn)));
      fireBtn.className = `hf-btn hf-btn--sm ${house.living.fireplaceOn ? 'hf-btn--butter' : ''}`;
      fireBtn.innerHTML = `${icon('fireplace', 14)}<span>${house.living.fireplaceOn ? 'Hearth On' : 'Hearth Off'}</span>`;
    }
    const blankBtn = featureOverlayEl.querySelector('[data-hf-action="tv-cycle-blanket"]');
    if (blankBtn) {
      const b = BLANKET_SWATCHES[house.living.blanketColor] || BLANKET_SWATCHES.cream;
      blankBtn.innerHTML = `${icon('blanket', 14)}<span>${esc(b.label)}</span>`;
    }
    const chatEl = featureOverlayEl.querySelector('#hf-tv-chat-lines');
    if (chatEl) {
      const lines = (Array.isArray(state.chatLog) && state.chatLog.length > 0 ? state.chatLog.slice(-3) : tvRecentChats.slice(-3));
      chatEl.innerHTML = lines.length > 0
        ? lines.map((m) => `<div><strong>${esc(m.name || getPartnerDisplayName(state, m.who || 'you'))}:</strong> ${esc(m.text)}</div>`).join('')
        : '<div style="opacity:0.7; font-weight:700;">Whisper a cozy comment while you watch...</div>';
    }
  }

  function renderDeskDesignerModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const myRole = getMyRole();
    const ownerRole = activeModal?.ownerRole === 'her' ? 'her' : 'you';
    const activeSlot = OFFICE_DESK_SLOTS.includes(activeModal?.slot) ? activeModal.slot : 'desk';
    const isMyDesk = ownerRole === myRole;
    const ownerName = getPartnerDisplayName(state, ownerRole) || (ownerRole === 'you' ? 'Host' : 'Partner');
    const hostName = getPartnerDisplayName(state, 'you') || 'Host';
    const partnerName = getPartnerDisplayName(state, 'her') || 'Partner';
    const deskCfg = house.office.desks[ownerRole] || house.office.desks.you;
    const owned = new Set(house.office.ownedDeskItems || []);
    const catalog = getDeskCatalog();
    const items = catalog[activeSlot] || [];

    return `
      <div class="hf-modal-card hf-modal-card--wide">
        <div class="hf-head hf-head--matcha">
          <div class="hf-head-title-wrap">
            ${icon('deskStudio', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Couple Studio Desk Designer</h2>
              <p class="hf-sub">Customize your own side of the dual desk live!</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <span class="hf-pill hf-pill--butter">${icon('coin', 14)}<span>${Number(state.coins || 0)}</span></span>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Desk Designer">${icon('close', 16)}</button>
          </div>
        </div>

        <!-- Desk Owner Switcher -->
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:space-between;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="hf-btn hf-btn--sm ${ownerRole === 'you' ? 'hf-btn--butter' : ''}" data-hf-action="desk-switch-owner" data-owner="you">
              ${icon('crownKey', 13)}
              <span>${esc(hostName)}'s Desk</span>
            </button>
            <button type="button" class="hf-btn hf-btn--sm ${ownerRole === 'her' ? 'hf-btn--rose' : ''}" data-hf-action="desk-switch-owner" data-owner="her">
              ${icon('heartKey', 13)}
              <span>${esc(partnerName)}'s Desk</span>
            </button>
          </div>
          <button type="button" class="hf-btn hf-btn--sm hf-btn--sky" data-hf-action="open-focus-from-desk">
            ${icon('focusClock', 13)}
            <span>Focus Timer</span>
          </button>
        </div>

        ${!isMyDesk ? `
          <div class="hf-banner hf-banner--rose">
            <span>Peeking at ${esc(ownerName)}'s Desk! Each partner customizes their own side.</span>
            <button type="button" class="hf-btn hf-btn--sm hf-btn--primary" data-hf-action="desk-switch-owner" data-owner="${myRole}">Jump to My Desk</button>
          </div>
        ` : ''}

        <!-- Live Desk SVG Preview -->
        ${renderDeskPreviewSvg(deskCfg, ownerName)}

        <!-- 8 Slot Tabs -->
        <div class="hf-tabs" role="tablist" aria-label="Desk slots">
          ${DESK_SLOT_TABS.map((t) => `
            <button
              type="button"
              role="tab"
              aria-selected="${activeSlot === t.id}"
              class="hf-tab ${activeSlot === t.id ? 'is-active' : ''}"
              data-hf-action="desk-select-slot"
              data-slot="${t.id}"
            >${esc(t.label)}</button>
          `).join('')}
        </div>

        <!-- Slot Items Grid -->
        <div class="hf-item-grid">
          ${items.map((item) => {
            const cost = Math.max(0, Number(item.coins || 0));
            const isOwned = owned.has(item.id) || cost <= 0;
            const isEquipped = deskCfg[activeSlot] === item.id;
            return `
              <div class="hf-item-card ${isEquipped ? 'is-equipped' : ''}">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span class="hf-swatch" style="background:${esc(item.color || '#F5E7D0')};" aria-hidden="true"></span>
                  <div style="min-width:0;">
                    <div style="font-family:var(--font-display,sans-serif); font-size:12.5px; font-weight:700; line-height:1.2;">${esc(item.name)}</div>
                    ${item.desc ? `<div style="font-size:11px; color:#6E4F40; font-weight:600;">${esc(item.desc)}</div>` : ''}
                  </div>
                </div>
                ${isEquipped ? `
                  <span class="hf-pill hf-pill--matcha" style="justify-content:center;">Equipped</span>
                ` : (isMyDesk ? `
                  <button
                    type="button"
                    class="hf-btn hf-btn--sm ${isOwned ? 'hf-btn--matcha' : 'hf-btn--butter'}"
                    data-hf-action="desk-equip-item"
                    data-slot="${activeSlot}"
                    data-item-id="${esc(item.id)}"
                  >
                    ${isOwned ? 'Equip' : `${icon('coin', 12)}<span>Buy ${cost}c</span>`}
                  </button>
                ` : `
                  <span class="hf-pill" style="justify-content:center; opacity:0.75;">${isOwned ? 'Owned' : `${cost}c`}</span>
                `)}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderFocusTimerModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const ft = house.office.focusTimer;
    const now = Date.now();
    const total = Math.max(60, Number(ft.durationSec || 1500));
    const remSec = ft.active && ft.endsAt > now ? Math.max(0, (ft.endsAt - now) / 1000) : total;
    const circ = 2 * Math.PI * 62;
    const pct = Math.max(0, Math.min(1, 1 - remSec / total));
    const starterName = getPartnerDisplayName(state, ft.startedBy || 'you');
    const youLook = getEffectiveLook(state, 'you');
    const herLook = getEffectiveLook(state, 'her');

    const presets = [
      { mode: 'focus', secs: 1500, label: '25m Focus' },
      { mode: 'focus', secs: 900,  label: '15m Quick Sprint' },
      { mode: 'break', secs: 300,  label: '5m Cozy Break' },
    ];

    return `
      <div class="hf-modal-card">
        <div class="hf-head hf-head--sky">
          <div class="hf-head-title-wrap">
            ${icon('focusClock', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Co-Op Study &amp; Focus Timer</h2>
              <p class="hf-sub">Finish together for +30c (plus Rank bonus) &amp; +35 XP!</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <span class="hf-pill hf-pill--butter">Done: ${Number(ft.completedCount || 0)}</span>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Focus Timer">${icon('close', 16)}</button>
          </div>
        </div>

        <!-- Presets -->
        <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">
          ${presets.map((p) => `
            <button
              type="button"
              class="hf-btn hf-btn--sm ${!ft.active && total === p.secs && ft.mode === p.mode ? 'hf-btn--butter' : ''}"
              data-hf-action="focus-preset"
              data-mode="${p.mode}"
              data-secs="${p.secs}"
            >${esc(p.label)}</button>
          `).join('')}
        </div>

        <!-- Live Circular Ring & Studying Chibis -->
        <div class="hf-focus-ring-wrap">
          <div class="hf-role-avatar-frame" title="${esc(getPartnerDisplayName(state, 'you'))}">
            ${renderChibiAvatar(youLook, { who: 'you', expression: ft.active ? 'happy' : 'normal', seated: true, standalone: true })}
          </div>

          <div class="hf-focus-clock">
            <svg width="156" height="156" viewBox="0 0 156 156" aria-hidden="true">
              <circle cx="78" cy="78" r="62" fill="#FFFDF7" stroke="#E8D8BE" stroke-width="12"/>
              <circle
                id="hf-focus-ring-fg"
                cx="78"
                cy="78"
                r="62"
                fill="none"
                stroke="${ft.mode === 'break' ? '#8CC47C' : '#E88765'}"
                stroke-width="12"
                stroke-linecap="round"
                stroke-dasharray="${circ.toFixed(1)}"
                stroke-dashoffset="${(circ * (1 - pct)).toFixed(1)}"
                transform="rotate(-90 78 78)"
              />
              <circle cx="78" cy="78" r="68" fill="none" stroke="${INK}" stroke-width="2.4"/>
              <circle cx="78" cy="78" r="56" fill="none" stroke="${INK}" stroke-width="2"/>
            </svg>
            <div class="hf-focus-readout">
              <div id="hf-focus-time-text" class="hf-focus-time">${formatClock(remSec)}</div>
              <div style="font-size:11px; font-weight:800; color:#6E4F40; margin-top:4px;">
                ${ft.active ? (ft.mode === 'break' ? 'Cozy Break' : 'Focusing!') : 'Ready'}
              </div>
            </div>
          </div>

          <div class="hf-role-avatar-frame" title="${esc(getPartnerDisplayName(state, 'her'))}">
            ${renderChibiAvatar(herLook, { who: 'her', expression: ft.active ? 'blush' : 'normal', seated: true, flipX: true, standalone: true })}
          </div>
        </div>

        ${ft.active ? `
          <div class="hf-banner hf-banner--matcha" style="justify-content:center;">
            <span>Started by ${esc(starterName)} &middot; Synced live for both partners!</span>
          </div>
        ` : ''}

        <!-- Timer Controls -->
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          ${ft.active ? `
            <button type="button" class="hf-btn hf-btn--butter" data-hf-action="focus-pause">Pause Timer</button>
          ` : `
            <button type="button" class="hf-btn hf-btn--primary" data-hf-action="focus-start">Start Together</button>
          `}
          <button type="button" class="hf-btn" data-hf-action="focus-reset">Reset</button>
        </div>
      </div>
    `;
  }

  function renderGardenPlotModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const now = Date.now();
    const plots = house.garden.plots || [];
    const selectedId = plots.some((p) => p.id === activeModal?.plotId) ? activeModal.plotId : (plots[0]?.id || 'plot_0');
    const plot = plots.find((p) => p.id === selectedId) || plots[0];
    const eff = getEffectivePlotGrowth(plot, now);
    const flower = plot?.seedId ? findFlower(plot.seedId) : null;
    const myRole = getMyRole();
    const partnerCanCoopWater = Boolean(
      plot?.seedId &&
      eff.growthPts < 100 &&
      plot.lastWateredBy &&
      plot.lastWateredBy !== myRole &&
      plot.lastWateredAt > 0 &&
      (now - plot.lastWateredAt) <= GARDEN_COOP_WATER_WINDOW_MS &&
      (now - Number(plot.partnerWateredAt || 0)) > 60 * 1000,
    );
    const allFlowers = getFlowersList();
    const inv = house.garden.seedInventory || {};
    const pressed = house.garden.pressedFlowers || [];
    const harvestBanner = activeModal?.justHarvested || null;

    const plotArtHtml = plot?.seedId
      ? renderFlowerSvg(plot.seedId, eff.stage, 0, 0, { standalone: true, showHarvestSparkle: eff.stage >= 3 })
      : `
        <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
          <ellipse cx="32" cy="46" rx="22" ry="8" fill="#B58563" stroke="${INK}" stroke-width="2"/>
          <path d="M22 44 Q32 36 42 44" fill="#8C5C42" stroke="${INK}" stroke-width="1.6"/>
        </svg>
      `;

    return `
      <div class="hf-modal-card hf-modal-card--wide">
        <div class="hf-head hf-head--matcha">
          <div class="hf-head-title-wrap">
            ${icon('flowerBloom', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Garden Flower Nursery</h2>
              <p class="hf-sub">Plant seeds, water together for Co-Op Bonus &amp; arrange Living Bouquets!</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <span class="hf-pill hf-pill--butter">${icon('coin', 14)}<span>${Number(state.coins || 0)}</span></span>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Garden Nursery">${icon('close', 16)}</button>
          </div>
        </div>

        <!-- 6-Plot Overview Strip -->
        <div class="hf-plot-strip" role="tablist" aria-label="Garden planter plots">
          ${plots.map((p, idx) => {
            const pe = getEffectivePlotGrowth(p, now);
            const fl = p.seedId ? findFlower(p.seedId) : null;
            const selected = p.id === selectedId;
            return `
              <button
                type="button"
                role="tab"
                aria-selected="${selected}"
                class="hf-plot-tile ${selected ? 'is-selected' : ''} ${pe.stage >= 3 ? 'is-bloom' : ''}"
                data-hf-action="garden-select-plot"
                data-plot-id="${p.id}"
              >
                <span style="width:28px; height:28px; display:flex; align-items:center; justify-content:center;">
                  ${fl ? renderFlowerSvg(fl.id, pe.stage, 0, 0, { standalone: true, showHarvestSparkle: false }) : icon('seedPacket', 18)}
                </span>
                <span>Plot ${idx + 1}</span>
                <span style="font-size:9.5px; color:#6E4F40;">${pe.stage >= 3 ? 'BLOOM!' : (fl ? `${pe.growthPts}%` : 'Empty')}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${harvestBanner ? `
          <div class="hf-banner hf-banner--matcha">
            <div>
              <strong>Harvested ${esc(harvestBanner.flowerName)}!</strong>
              <span> +${harvestBanner.coins}c &amp; +1 ${esc(harvestBanner.materialKey)}. Place a Living Bouquet?</span>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              ${getRoomsList().map((rm) => `
                <button
                  type="button"
                  class="hf-btn hf-btn--sm hf-btn--rose"
                  data-hf-action="garden-place-bouquet"
                  data-room-id="${rm.id}"
                  data-flower-id="${esc(harvestBanner.flowerId)}"
                >${esc(rm.shortLabel)}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Selected Plot Detail Card -->
        <div class="hf-plot-stage-card">
          <div class="hf-plot-preview-box">${plotArtHtml}</div>
          <div style="flex:1; min-width:200px; display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <strong style="font-family:var(--font-display,sans-serif); font-size:15px;">
                ${flower ? esc(flower.name) : 'Empty Terracotta Planter'}
              </strong>
              <span class="hf-pill ${eff.stage >= 3 ? 'hf-pill--matcha' : 'hf-pill--butter'}">
                ${esc(getStageLabel(eff.stage, Boolean(flower)))}
              </span>
            </div>

            ${flower ? `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:800; margin-bottom:3px;">
                  <span>Growth</span>
                  <span>${eff.growthPts}%</span>
                </div>
                <div class="hf-meter-track">
                  <div class="hf-meter-fill" style="transform:scaleX(${(eff.growthPts / 100).toFixed(3)});"></div>
                </div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:800; margin-bottom:3px;">
                  <span>Moisture</span>
                  <span>${eff.moisturePct > 0 ? `${eff.moisturePct}% Moist` : 'Needs Water'}</span>
                </div>
                <div class="hf-meter-track">
                  <div class="hf-meter-fill hf-meter-fill--water" style="transform:scaleX(${(eff.moisturePct / 100).toFixed(3)});"></div>
                </div>
              </div>
              ${partnerCanCoopWater ? `
                <div class="hf-banner hf-banner--sky" style="padding:6px 10px; font-size:11.5px;">
                  <span>Co-Op Water Bonus Ready! Water now for +20 extra growth, +10c &amp; +15 XP!</span>
                </div>
              ` : ''}
              <div style="display:flex; gap:7px; flex-wrap:wrap;">
                ${eff.stage >= 3 ? `
                  <button type="button" class="hf-btn hf-btn--matcha" data-hf-action="garden-harvest" data-plot-id="${plot.id}">
                    ${icon('flowerBloom', 16)}
                    <span>Harvest Bloom (+${Number(flower.harvestCoins || 36)}c)</span>
                  </button>
                ` : `
                  <button type="button" class="hf-btn hf-btn--sky" data-hf-action="garden-water" data-plot-id="${plot.id}">
                    ${icon('wateringCan', 16)}
                    <span>${partnerCanCoopWater ? 'Co-Op Water (+44%)' : 'Water Plot'}</span>
                  </button>
                  <button type="button" class="hf-btn hf-btn--butter" data-hf-action="garden-fertilize" data-plot-id="${plot.id}">
                    ${icon('sparkle', 15)}
                    <span>Fertilize (+30% · 12c)</span>
                  </button>
                `}
              </div>
            ` : `
              <p class="hf-sub" style="margin:0;">Choose any seed packet below to plant right in this plot!</p>
            `}
          </div>
        </div>

        <!-- Seed Packets & 12-Flower Shop -->
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px; gap:8px; flex-wrap:wrap;">
            <span class="hf-label" style="margin:0;">Seed Packets &amp; 12-Flower Nursery Shop</span>
            <span class="hf-pill hf-pill--lavender">Pressed: ${pressed.length}/${allFlowers.length}</span>
          </div>
          <div class="hf-item-grid">
            ${allFlowers.map((fl) => {
              const ownedQty = Number(inv[fl.id] || 0);
              const cost = Number(fl.seedCoins ?? fl.coins ?? 15);
              const canPlantHere = !plot?.seedId;
              return `
                <div class="hf-item-card">
                  <div style="display:flex; align-items:center; gap:7px;">
                    <span style="width:34px; height:34px; flex-shrink:0; display:flex; align-items:center; justify-content:center;">
                      ${renderFlowerSvg(fl.id, 3, 0, 0, { standalone: true, showHarvestSparkle: false })}
                    </span>
                    <div style="min-width:0;">
                      <div style="font-family:var(--font-display,sans-serif); font-size:12px; font-weight:700; line-height:1.2;">${esc(fl.name)}</div>
                      <div style="font-size:10.5px; color:#6E4F40; font-weight:700;">Harvest +${Number(fl.harvestCoins || 36)}c</div>
                    </div>
                  </div>
                  <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    ${canPlantHere ? `
                      <button
                        type="button"
                        class="hf-btn hf-btn--sm ${ownedQty > 0 ? 'hf-btn--matcha' : 'hf-btn--butter'}"
                        style="flex:1;"
                        data-hf-action="garden-plant"
                        data-plot-id="${plot.id}"
                        data-flower-id="${esc(fl.id)}"
                      >
                        ${ownedQty > 0 ? `Plant (${ownedQty} left)` : `Buy & Plant ${cost}c`}
                      </button>
                    ` : `
                      <button
                        type="button"
                        class="hf-btn hf-btn--sm hf-btn--butter"
                        style="flex:1;"
                        data-hf-action="garden-buy-seed"
                        data-flower-id="${esc(fl.id)}"
                      >
                        ${ownedQty > 0 ? `Own ${ownedQty} (+1 · ${cost}c)` : `Buy Seed ${cost}c`}
                      </button>
                    `}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${pressed.length > 0 ? `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding-top:4px;">
            <span class="hf-sub" style="margin:0;">Arrange your harvested flowers in any room vase!</span>
            <button type="button" class="hf-btn hf-btn--sm hf-btn--rose" data-hf-action="open-bouquet-picker" data-room-id="${esc(state.activeRoomId || 'garden')}">
              Arrange Room Bouquets
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderBouquetPickerModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const targetRoomId = ALL_HOUSE_ROOM_IDS.includes(activeModal?.roomId) ? activeModal.roomId : (state.activeRoomId || 'living');
    const targetRoom = getRoomMeta(targetRoomId);
    const pressed = house.garden.pressedFlowers || [];
    const availableIds = pressed.length > 0 ? pressed : ['flower_tulip'];
    const currentFlowerId = house.garden.bouquets?.[targetRoomId] || '';

    return `
      <div class="hf-modal-card">
        <div class="hf-head hf-head--rose">
          <div class="hf-head-title-wrap">
            ${icon('flowerBloom', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Living Bouquet Vase</h2>
              <p class="hf-sub">Pick a freshly pressed flower for ${esc(targetRoom.name)}</p>
            </div>
          </div>
          <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Bouquet Picker">${icon('close', 16)}</button>
        </div>

        <!-- Room Selector -->
        <div class="hf-tabs" role="tablist" aria-label="Choose room vase">
          ${getRoomsList().map((rm) => `
            <button
              type="button"
              role="tab"
              aria-selected="${rm.id === targetRoomId}"
              class="hf-tab ${rm.id === targetRoomId ? 'is-active' : ''}"
              data-hf-action="bouquet-select-room"
              data-room-id="${rm.id}"
            >${esc(rm.shortLabel)}</button>
          `).join('')}
        </div>

        <div class="hf-item-grid">
          ${availableIds.map((fid) => {
            const fl = findFlower(fid);
            const active = currentFlowerId === fid;
            return `
              <div class="hf-item-card ${active ? 'is-equipped' : ''}">
                <div style="display:flex; align-items:center; gap:8px;">
                  <svg width="38" height="42" viewBox="-18 -34 36 42" aria-hidden="true">
                    ${renderLivingBouquetSvg(fid, 0, 0, { interactive: false, scale: 0.9 })}
                  </svg>
                  <strong style="font-size:12.5px;">${esc(fl.name)}</strong>
                </div>
                <button
                  type="button"
                  class="hf-btn hf-btn--sm ${active ? 'hf-btn--matcha' : 'hf-btn--rose'}"
                  data-hf-action="garden-place-bouquet"
                  data-room-id="${targetRoomId}"
                  data-flower-id="${esc(fid)}"
                >${active ? 'Displayed' : 'Place in Vase'}</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderCookingModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const now = Date.now();
    const buffs = getActiveHouseBuffs(state, now);
    const dish = house.kitchen.counterDish;
    const dishRecipe = dish ? findRecipe(dish.recipeId) : null;
    const myRole = getMyRole();
    const otherRole = myRole === 'her' ? 'you' : 'her';
    const cookedSet = new Set(house.kitchen.cookedRecipes || []);
    const recipes = getRecipesList();
    const readyForHarmony = Boolean(
      dish &&
      dish.servingsLeft > 0 &&
      Array.isArray(dish.eatenBy) &&
      dish.eatenBy.includes(otherRole) &&
      !dish.eatenBy.includes(myRole),
    );

    return `
      <div class="hf-modal-card hf-modal-card--wide">
        <div class="hf-head hf-head--peach">
          <div class="hf-head-title-wrap">
            ${icon('stovePot', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Home Kitchen Stove &amp; Cookbook</h2>
              <p class="hf-sub">Cook 4-serving dishes for the island &amp; share for Well-Fed +15% coins!</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <span class="hf-pill hf-pill--butter">${icon('coin', 14)}<span>${Number(state.coins || 0)}</span></span>
            <button type="button" class="hf-btn hf-btn--sm hf-btn--sky" data-hf-action="open-fridge-from-cooking">
              ${icon('fridgeNote', 14)}
              <span>Fridge</span>
            </button>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Cookbook">${icon('close', 16)}</button>
          </div>
        </div>

        ${buffs.wellFedActive ? `
          <div class="hf-banner hf-banner--matcha">
            <span>Well-Fed Buff Active: +15% Mini-Game Coins (${formatRemainingMins(buffs.wellFedRemainingMs)})</span>
            <span class="hf-pill hf-pill--butter">Shared Meals: ${Number(house.kitchen.mealsShared || 0)}</span>
          </div>
        ` : ''}

        ${dish && dish.servingsLeft > 0 && dishRecipe ? `
          <div class="hf-banner hf-banner--rose">
            <div style="display:flex; align-items:center; gap:10px;">
              ${renderRecipeThumbSvg(dishRecipe)}
              <div>
                <div style="font-family:var(--font-display,sans-serif); font-size:14px;">On the Island: ${esc(dishRecipe.name)}</div>
                <div style="font-size:11.5px; color:#6E4F40;">
                  Cooked by ${esc(getPartnerDisplayName(state, dish.cookedBy))} &middot; ${dish.servingsLeft}/4 servings left
                </div>
              </div>
            </div>
            <button type="button" class="hf-btn hf-btn--primary" data-hf-action="kitchen-eat-dish">
              <span>${readyForHarmony ? 'Eat Together (+15c Bonus!)' : 'Take a Bite (Well-Fed 30m)'}</span>
            </button>
          </div>
        ` : ''}

        <div class="hf-item-grid">
          ${recipes.map((rc) => {
            const cookedBefore = cookedSet.has(rc.id);
            const cost = Math.max(0, Number(rc.coins || 20));
            return `
              <div class="hf-item-card">
                <div style="display:flex; align-items:center; gap:8px;">
                  ${renderRecipeThumbSvg(rc)}
                  <div style="min-width:0;">
                    <div style="font-family:var(--font-display,sans-serif); font-size:12.5px; font-weight:700; line-height:1.2;">${esc(rc.name)}</div>
                    ${cookedBefore ? '<span style="font-size:10.5px; font-weight:800; color:#5D8A46;">Cooked before</span>' : ''}
                  </div>
                </div>
                ${rc.desc ? `<div style="font-size:11px; color:#6E4F40; font-weight:600;">${esc(rc.desc)}</div>` : ''}
                <button type="button" class="hf-btn hf-btn--sm hf-btn--butter" data-hf-action="kitchen-cook" data-recipe-id="${esc(rc.id)}">
                  ${icon('coin', 12)}
                  <span>Cook (${cost}c)</span>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderFridgeModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const notes = house.kitchen.fridgeNotes || [];
    const selectedColor = HOUSE_NOTE_COLORS.includes(activeModal?.noteColor) ? activeModal.noteColor : 'butter';

    return `
      <div class="hf-modal-card hf-modal-card--wide">
        <div class="hf-head hf-head--sky">
          <div class="hf-head-title-wrap">
            ${icon('fridgeNote', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Couple's Fridge Magnet Board</h2>
              <p class="hf-sub">Pin grocery reminders, dinner wishes &amp; sweet morning notes (${notes.length}/12)</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <button type="button" class="hf-btn hf-btn--sm hf-btn--peach" data-hf-action="open-cooking-from-fridge">
              ${icon('stovePot', 14)}
              <span>Cookbook</span>
            </button>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Fridge Board">${icon('close', 16)}</button>
          </div>
        </div>

        <!-- Add Note Form -->
        <form data-hf-form="fridge-add" style="display:flex; flex-direction:column; gap:8px; padding:10px; border-radius:16px; border:2px solid #3B2820; background:#FFF9EE;">
          <label class="hf-label" for="hf-fridge-note-input">Pin a New Pastel Sticky Note</label>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <input
              id="hf-fridge-note-input"
              name="text"
              class="hf-input"
              style="flex:1; min-width:180px;"
              type="text"
              maxlength="72"
              placeholder="Strawberries for Sunday pancakes..."
              autocomplete="off"
              required
            >
            <button type="submit" class="hf-btn hf-btn--primary">Pin Note</button>
          </div>
          <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
            <span style="font-size:11.5px; font-weight:800; color:#6E4F40;">Paper Color:</span>
            ${HOUSE_NOTE_COLORS.map((c) => {
              const sw = NOTE_SWATCHES[c] || NOTE_SWATCHES.butter;
              return `
                <button
                  type="button"
                  class="hf-btn hf-btn--sm"
                  style="background:${sw.bg}; ${selectedColor === c ? 'box-shadow:2px 2px 0 #3B2820, 0 0 0 2.5px #E88765;' : ''}"
                  data-hf-action="fridge-pick-color"
                  data-color="${c}"
                  aria-pressed="${selectedColor === c}"
                >${esc(sw.label)}</button>
              `;
            }).join('')}
          </div>
        </form>

        <!-- Sticky Notes Grid -->
        ${notes.length > 0 ? `
          <div class="hf-notes-grid">
            ${notes.map((n) => {
              const sw = NOTE_SWATCHES[n.color] || NOTE_SWATCHES.butter;
              const authorName = getPartnerDisplayName(state, n.author || 'you');
              return `
                <div class="hf-sticky-note ${n.done ? 'is-done' : ''}" style="background:${sw.bg};">
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                    <span style="font-size:11px; font-weight:800; color:#5C4134;">From ${esc(authorName)}</span>
                    <button type="button" class="hf-btn hf-btn--sm" style="min-height:24px; padding:2px 6px;" data-hf-action="fridge-delete" data-note-id="${esc(n.id)}" aria-label="Delete sticky note">
                      ${icon('close', 11)}
                    </button>
                  </div>
                  <div class="hf-sticky-text">${esc(n.text)}</div>
                  <div>
                    <button
                      type="button"
                      class="hf-btn hf-btn--sm ${n.done ? 'hf-btn--matcha' : ''}"
                      data-hf-action="fridge-toggle"
                      data-note-id="${esc(n.id)}"
                      aria-pressed="${Boolean(n.done)}"
                    >${n.done ? 'Checked Off' : 'Check Off'}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="hf-banner" style="justify-content:center;">No sticky notes on the fridge yet. Pin your first sweet reminder above!</div>
        `}
      </div>
    `;
  }

  function renderSpaTubModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const now = Date.now();
    const buffs = getActiveHouseBuffs(state, now);
    const bombs = getBathBombsList();
    const activeBomb = findBathBomb(house.bath.activeBombId);
    const owned = new Set(house.bath.ownedBombs || ['bomb_sakura', 'bomb_yuzu']);

    return `
      <div class="hf-modal-card hf-modal-card--wide">
        <div class="hf-head hf-head--lavender">
          <div class="hf-head-title-wrap">
            ${icon('bathTub', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Hinoki Spa Soak &amp; Bath Bombs</h2>
              <p class="hf-sub">Fizz a fragrant bath bomb &amp; soak together for +20% Couple Rank XP!</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <span class="hf-pill hf-pill--butter">${icon('coin', 14)}<span>${Number(state.coins || 0)}</span></span>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Spa Bath">${icon('close', 16)}</button>
          </div>
        </div>

        ${buffs.spaGlowActive ? `
          <div class="hf-banner hf-banner--lavender">
            <span>Spa Glow Buff Active: +20% Couple Rank XP (${formatRemainingMins(buffs.spaGlowRemainingMs)})</span>
            <span class="hf-pill hf-pill--rose">Soaks: ${Number(house.bath.soakCount || 0)}</span>
          </div>
        ` : ''}

        <!-- Live Hinoki Tub Preview -->
        ${renderSpaTubPreviewSvg(activeBomb, house.bath.candlesOn, house.bath.rubberDuckColor)}

        <!-- Cozy Controls: Candles + Rubber Ducky + Soak Together CTA -->
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="hf-btn hf-btn--sm ${house.bath.candlesOn ? 'hf-btn--butter' : ''}" data-hf-action="spa-toggle-candles" aria-pressed="${Boolean(house.bath.candlesOn)}">
              ${icon('fireplace', 14)}
              <span>${house.bath.candlesOn ? 'Candles Lit' : 'Candles Off'}</span>
            </button>
            <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
              <span style="font-size:11.5px; font-weight:800; color:#6E4F40;">Ducky:</span>
              ${HOUSE_DUCK_COLORS.map((c) => {
                const sw = DUCK_SWATCHES[c] || DUCK_SWATCHES.butter;
                const active = house.bath.rubberDuckColor === c;
                return `
                  <button
                    type="button"
                    class="hf-swatch"
                    style="background:${sw.hex}; cursor:pointer; ${active ? 'box-shadow:0 0 0 2.5px #E88765;' : ''}"
                    data-hf-action="spa-pick-duck"
                    data-color="${c}"
                    aria-label="${esc(sw.label)} rubber ducky"
                    aria-pressed="${active}"
                  ></button>
                `;
              }).join('')}
            </div>
          </div>
          <button type="button" class="hf-btn hf-btn--primary" data-hf-action="spa-soak-together">
            ${icon('bathBomb', 16)}
            <span>Soak Together (30m Spa Glow)</span>
          </button>
        </div>

        <!-- 6 Bath Bombs Grid -->
        <div class="hf-item-grid">
          ${bombs.map((b) => {
            const cost = Math.max(0, Number(b.coins || 0));
            const isOwned = owned.has(b.id) || cost <= 0;
            const isSelected = house.bath.activeBombId === b.id;
            return `
              <div class="hf-item-card ${isSelected ? 'is-equipped' : ''}">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span class="hf-swatch" style="background:${esc(b.waterColor)};" aria-hidden="true"></span>
                  <div style="min-width:0;">
                    <div style="font-family:var(--font-display,sans-serif); font-size:12.5px; font-weight:700; line-height:1.2;">${esc(b.name)}</div>
                    ${b.desc ? `<div style="font-size:11px; color:#6E4F40; font-weight:600;">${esc(b.desc)}</div>` : ''}
                  </div>
                </div>
                ${isSelected ? `
                  <span class="hf-pill hf-pill--lavender" style="justify-content:center;">Fizzing Now</span>
                ` : `
                  <button type="button" class="hf-btn hf-btn--sm ${isOwned ? 'hf-btn--lavender' : 'hf-btn--butter'}" data-hf-action="spa-select-bomb" data-bomb-id="${esc(b.id)}">
                    ${isOwned ? 'Drop in Tub' : `${icon('coin', 12)}<span>Buy ${cost}c</span>`}
                  </button>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderHouseMapModalHtml() {
    const state = getState();
    const net = getNet();
    const coop = getCoop();
    const actorRooms = typeof coop?.getActorRooms === 'function'
      ? coop.getActorRooms()
      : { youRoom: state.activeRoomId || 'bakery', herRoom: net?.partnerOnline ? (state.activeRoomId || 'bakery') : null, petRooms: {} };
    const now = Date.now();
    const activeRoom = state.activeRoomId || 'bakery';

    return `
      <div class="hf-modal-card hf-modal-card--wide">
        <div class="hf-head">
          <div class="hf-head-title-wrap">
            ${icon('houseMap', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Second Home Floorplan</h2>
              <p class="hf-sub">Tap any of the 7 sunlit rooms to jump straight there!</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <span class="hf-pill hf-pill--butter">${esc(getPartnerDisplayName(state, 'you'))}</span>
            <span class="hf-pill hf-pill--rose">${esc(getPartnerDisplayName(state, 'her'))}</span>
            <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close House Map">${icon('close', 16)}</button>
          </div>
        </div>

        ${renderHouseFloorplanSvg(state, net, actorRooms, now)}

        <div class="hf-map-quick-grid" role="group" aria-label="Jump to room">
          ${getRoomsList().map((rm) => `
            <button
              type="button"
              class="hf-btn hf-btn--sm ${activeRoom === rm.id ? 'hf-btn--primary' : ''}"
              data-hf-map-room="${rm.id}"
            >
              ${icon(rm.icon, 14)}
              <span>${esc(rm.shortLabel)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderRoomIdentityModalHtml() {
    const state = getState();
    const net = getNet();
    return `
      <div class="hf-modal-card">
        <div class="hf-head">
          <div class="hf-head-title-wrap">
            ${icon('shieldKey', 22)}
            <div>
              <h2 id="hf-modal-heading" class="hf-title">Home Identity &amp; Host Key</h2>
              <p class="hf-sub">Your verified Host / Partner seat in this cozy home</p>
            </div>
          </div>
          <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Identity">${icon('close', 16)}</button>
        </div>
        ${renderRoomIdentityCard(state, net, idCardUi)}
      </div>
    `;
  }

  function renderActiveFeatureModal({ initialOpen = false } = {}) {
    if (!activeModal) return;
    const overlay = ensureFeatureOverlay();
    if (!overlay) return;

    // For Living TV, preserve mounted iframe when merely refreshing state!
    if (activeModal.kind === 'living_tv' && !initialOpen && overlay.querySelector('#hf-tv-stage-media')) {
      patchLivingTvModalDynamicDom();
      return;
    }

    let html = '';
    switch (activeModal.kind) {
      case 'living_tv':
        html = renderLivingTvModalHtml();
        break;
      case 'desk_designer':
        html = renderDeskDesignerModalHtml();
        break;
      case 'focus_timer':
        html = renderFocusTimerModalHtml();
        break;
      case 'garden_plot':
        html = renderGardenPlotModalHtml();
        break;
      case 'bouquet_picker':
        html = renderBouquetPickerModalHtml();
        break;
      case 'cooking':
        html = renderCookingModalHtml();
        break;
      case 'fridge':
        html = renderFridgeModalHtml();
        break;
      case 'spa_tub':
        html = renderSpaTubModalHtml();
        break;
      case 'house_map':
        html = renderHouseMapModalHtml();
        break;
      case 'room_identity':
        html = renderRoomIdentityModalHtml();
        break;
      default:
        return;
    }

    overlay.hidden = false;
    overlay.innerHTML = html;

    if (activeModal.kind === 'living_tv') {
      tvMountedVideoId = '';
      attachYoutubeMessageListener();
      applyTvSyncToIframe(ensureHouseState(getState()).living.tv);
    }

    if (initialOpen) {
      focusInside(overlay);
    }
    syncFocusTickLoop();
  }

  function openFeatureModal(kind, extra = {}) {
    if (destroyed) return;
    captureFocusBeforeOpen();
    if (activeModal && activeModal.kind === 'living_tv' && kind !== 'living_tv') {
      detachYoutubeMessageListener();
      setTvAudioDuck(false);
    }
    activeModal = { kind, ...extra };
    renderActiveFeatureModal({ initialOpen: true });
    onModalStateChange(true, kind);
  }

  /* --------------------------------------------------------------------------
     Comic Role Picker (#role-picker-overlay)
     -------------------------------------------------------------------------- */

  async function fetchIdentityForCode(code) {
    const net = getNet();
    if (net && typeof net.fetchRoomIdentity === 'function') {
      try {
        const res = await net.fetchRoomIdentity(code);
        if (res && typeof res === 'object') return res;
      } catch {
        // fall through to direct fetch
      }
    }
    if (typeof fetch !== 'function') return null;
    try {
      const base = getApiBaseUrl(net);
      const res = await fetch(`${base}/api/room/${encodeURIComponent(code)}/identity`, {
        method: 'GET',
        cache: 'no-store',
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async function submitRoleClaim(code, payload) {
    const net = getNet();
    if (net && typeof net.claimRoomRole === 'function') {
      return await net.claimRoomRole(code, payload);
    }
    if (typeof fetch !== 'function') {
      return { ok: false, error: 'network_unavailable' };
    }
    try {
      const base = getApiBaseUrl(net);
      const res = await fetch(`${base}/api/room/${encodeURIComponent(code)}/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({ ok: false, error: 'invalid_response' }));
      return data;
    } catch {
      return { ok: false, error: 'network_error' };
    }
  }

  function renderRolePickerModal({ initialOpen = false } = {}) {
    if (!rolePickerState) return;
    const overlay = ensureRoleOverlay();
    if (!overlay) return;

    const rp = rolePickerState;
    const state = getState();
    const net = getNet();
    const id = rp.identity || {};
    const exists = id.exists !== false;
    const hostName = id.hostName || getPartnerDisplayName(state, 'you') || 'Host';
    const partnerName = id.partnerName || getPartnerDisplayName(state, 'her') || 'Partner';
    const hostAvatar = id.hostAvatar || getEffectiveLook(state, 'you');
    const partnerAvatar = id.partnerAvatar || getEffectiveLook(state, 'her');
    const hostOnline = Boolean(id.hostOnline);
    const partnerOnline = Boolean(id.partnerOnline);
    const isLegacyUnclaimed = Boolean(id.isLegacyUnclaimed);
    const savedHostToken = typeof net?.getHostToken === 'function' ? String(net.getHostToken(rp.code) || '') : '';
    const hasTrustedDeviceToken = Boolean(savedHostToken && !rp.forcePinEntry);
    const highlightPartner = Boolean(rp.isInvite || rp.highlightRole === 'her');
    const dismissable = rp.dismissable !== false;

    const bodyHtml = rp.loading
      ? `<div class="hf-role-loading">Opening home ${esc(rp.code)}...</div>`
      : `
        ${rp.reason ? `<div class="hf-banner hf-banner--sky" style="justify-content:center;">${esc(rp.reason)}</div>` : ''}
        <div class="hf-role-grid">
          <!-- HOST CARD -->
          <div class="hf-role-card hf-role-card--host ${rp.shakeHost ? 'is-shaking' : ''}" id="hf-host-role-card">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
              <span class="hf-pill hf-pill--butter">${icon('crownKey', 14)}<span>HOST</span></span>
              <span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:800;">
                <span class="hf-status-dot ${hostOnline ? 'is-online' : ''}" aria-hidden="true"></span>
                <span>${hostOnline ? 'Online' : 'Offline'}</span>
              </span>
            </div>

            <div class="hf-role-avatar-frame">
              ${renderChibiAvatar(hostAvatar, { who: 'you', expression: 'happy', standalone: true })}
            </div>

            <div style="text-align:center;">
              <div style="font-family:var(--font-display,sans-serif); font-size:15px; font-weight:700;">${esc(hostName)}</div>
              <div style="font-size:11.5px; font-weight:700; color:#6E4F40;">Home Owner</div>
            </div>

            <form data-hf-role-form="host" style="display:flex; flex-direction:column; gap:8px; margin-top:auto;">
              ${!exists ? `
                <p class="hf-sub" style="text-align:center; margin:0;">Start this home as Host and pick a 4-digit PIN (or leave blank to generate one).</p>
                <div>
                  <label class="hf-label" for="hf-host-pin-input">Set 4-Digit Host PIN (optional)</label>
                  <input
                    id="hf-host-pin-input"
                    name="hostPin"
                    class="hf-input hf-pin-input"
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]{4}"
                    maxlength="4"
                    autocomplete="one-time-code"
                    placeholder="Optional PIN"
                    value="${esc(rp.pinDraft || '')}"
                  >
                </div>
                <button type="submit" class="hf-btn hf-btn--primary" ${rp.submitting ? 'disabled' : ''}>
                  ${icon('crownKey', 15)}
                  <span>${rp.submitting ? 'Creating...' : 'Create as Host'}</span>
                </button>
              ` : isLegacyUnclaimed ? `
                <p class="hf-sub" style="text-align:center; margin:0;">Existing home! Claim Host and pick your own 4-digit PIN (or leave blank to generate one).</p>
                <div>
                  <label class="hf-label" for="hf-host-pin-input">Set 4-Digit Host PIN (optional)</label>
                  <input
                    id="hf-host-pin-input"
                    name="hostPin"
                    class="hf-input hf-pin-input"
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]{4}"
                    maxlength="4"
                    autocomplete="one-time-code"
                    placeholder="Optional PIN"
                    value="${esc(rp.pinDraft || '')}"
                  >
                </div>
                <button type="submit" class="hf-btn hf-btn--primary" ${rp.submitting ? 'disabled' : ''}>
                  ${icon('crownKey', 15)}
                  <span>${rp.submitting ? 'Claiming...' : 'Claim Host Key'}</span>
                </button>
              ` : hasTrustedDeviceToken ? `
                <p class="hf-sub" style="text-align:center; margin:0;">This device already holds the Host Key!</p>
                <button type="submit" class="hf-btn hf-btn--primary" ${rp.submitting ? 'disabled' : ''}>
                  ${icon('crownKey', 15)}
                  <span>${rp.submitting ? 'Verifying...' : 'Enter as Host'}</span>
                </button>
              ` : `
                <div>
                  <label class="hf-label" for="hf-host-pin-input">4-Digit Host PIN</label>
                  <input
                    id="hf-host-pin-input"
                    name="hostPin"
                    class="hf-input hf-pin-input"
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]{4}"
                    maxlength="4"
                    autocomplete="one-time-code"
                    placeholder="0000"
                    value="${esc(rp.pinDraft || '')}"
                    ${!highlightPartner ? 'autofocus' : ''}
                  >
                </div>
                <button type="submit" class="hf-btn hf-btn--primary" ${rp.submitting ? 'disabled' : ''}>
                  ${icon('crownKey', 15)}
                  <span>${rp.submitting ? 'Checking PIN...' : 'Enter as Host'}</span>
                </button>
              `}
              <div class="hf-role-error" role="alert" aria-live="assertive">${esc(rp.hostError || '')}</div>
            </form>
          </div>

          <!-- PARTNER CARD -->
          <div class="hf-role-card hf-role-card--partner ${highlightPartner ? 'is-highlighted' : ''}" id="hf-partner-role-card">
            ${highlightPartner ? '<span class="hf-sticker hf-sticker--rose">Invited!</span>' : ''}
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
              <span class="hf-pill hf-pill--rose">${icon('heartKey', 14)}<span>PARTNER</span></span>
              <span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:800;">
                <span class="hf-status-dot ${partnerOnline ? 'is-online' : ''}" aria-hidden="true"></span>
                <span>${partnerOnline ? 'Online' : 'Waiting'}</span>
              </span>
            </div>

            <div class="hf-role-avatar-frame">
              ${renderChibiAvatar(partnerAvatar, { who: 'her', expression: 'blush', flipX: true, standalone: true })}
            </div>

            <div style="text-align:center;">
              <div style="font-family:var(--font-display,sans-serif); font-size:15px; font-weight:700;">${esc(partnerName)}</div>
              <div style="font-size:11.5px; font-weight:700; color:#6E4F40;">Cozy Co-Op Partner</div>
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; margin-top:auto;">
              ${!exists ? `
                <p class="hf-sub" style="text-align:center; margin:0;">Home ${esc(rp.code)} has not been created yet. Ask Host to create it first!</p>
                <button type="button" class="hf-btn hf-btn--rose" disabled>Join as Partner</button>
              ` : `
                <p class="hf-sub" style="text-align:center; margin:0;">
                  ${partnerOnline ? 'Partner is already open on another tab or device. Joining will take over smoothly.' : '1-tap entry, no PIN needed!'}
                </p>
                <button
                  type="button"
                  class="hf-btn hf-btn--rose"
                  data-hf-role-action="claim-partner"
                  ${highlightPartner ? 'autofocus' : ''}
                  ${rp.submitting ? 'disabled' : ''}
                >
                  ${icon('heartKey', 15)}
                  <span>${rp.submitting ? 'Joining...' : 'Join as Partner'}</span>
                </button>
              `}
              <div class="hf-role-error" role="alert" aria-live="assertive">${esc(rp.partnerError || '')}</div>
            </div>
          </div>
        </div>
      `;

    overlay.hidden = false;
    overlay.innerHTML = `
      <div class="hf-modal-card hf-modal-card--wide">
        <div class="hf-head">
          <div class="hf-head-title-wrap">
            ${icon('shieldKey', 22)}
            <div>
              <h2 id="hf-role-picker-heading" class="hf-title">Who are you in this home?</h2>
              <p class="hf-sub">Pick your seat so you never accidentally swap avatars!</p>
            </div>
          </div>
          <div class="hf-head-actions">
            <span class="hf-id-code">${esc(rp.code)}</span>
            ${dismissable ? `<button type="button" class="hf-btn hf-btn--icon" data-hf-role-action="close-role-picker" aria-label="Close role picker">${icon('close', 16)}</button>` : ''}
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;

    if (initialOpen) {
      focusInside(overlay);
    }
  }

  function openRolePicker(code, opts = {}) {
    if (destroyed) return;
    const cleanCode = String(code || getNet()?.roomCode || getState()?.roomCode || 'COZY').trim().toUpperCase();
    captureFocusBeforeOpen();
    rolePickerState = {
      code: cleanCode,
      identity: opts.identity || null,
      loading: !opts.identity,
      highlightRole: opts.highlightRole || (opts.isInvite ? 'her' : null),
      isInvite: Boolean(opts.isInvite),
      dismissable: opts.dismissable !== false,
      reason: opts.reason || '',
      hostError: opts.errorMessage || '',
      partnerError: '',
      pinDraft: '',
      forcePinEntry: Boolean(opts.forcePinEntry),
      shakeHost: false,
      submitting: false,
      onComplete: typeof opts.onComplete === 'function' ? opts.onComplete : null,
    };
    renderRolePickerModal({ initialOpen: true });
    onModalStateChange(true, 'role_picker');

    if (!opts.identity) {
      fetchIdentityForCode(cleanCode).then((identity) => {
        if (destroyed || !rolePickerState || rolePickerState.code !== cleanCode) return;
        rolePickerState.loading = false;
        rolePickerState.identity = identity || { exists: true, code: cleanCode };
        renderRolePickerModal({ initialOpen: true });
      });
    }
  }

  function triggerHostCardShake() {
    if (!rolePickerState) return;
    rolePickerState.shakeHost = true;
    const card = roleOverlayEl?.querySelector('#hf-host-role-card');
    if (card) {
      card.classList.remove('is-shaking');
      void card.offsetWidth;
      card.classList.add('is-shaking');
    }
    addTimer(() => {
      if (rolePickerState) rolePickerState.shakeHost = false;
      roleOverlayEl?.querySelector('#hf-host-role-card')?.classList.remove('is-shaking');
    }, 420);
  }

  async function handleClaimHost(pinInputValue) {
    if (!rolePickerState || rolePickerState.submitting) return;
    const rp = rolePickerState;
    const net = getNet();
    const state = getState();
    const exists = rp.identity?.exists !== false;
    const isLegacyUnclaimed = Boolean(rp.identity?.isLegacyUnclaimed);
    const savedHostToken = typeof net?.getHostToken === 'function' ? String(net.getHostToken(rp.code) || '') : '';
    const rawTrimmed = String(pinInputValue || '').trim();
    const cleanPin = rawTrimmed.replace(/\D/g, '').slice(0, 4);

    if (exists && !isLegacyUnclaimed && (!savedHostToken || rp.forcePinEntry) && cleanPin.length !== 4) {
      rp.hostError = 'Enter the 4-digit Host PIN to enter as Host.';
      rp.pinDraft = cleanPin;
      renderRolePickerModal();
      triggerHostCardShake();
      roleOverlayEl?.querySelector('#hf-host-pin-input')?.focus();
      return;
    }

    if ((!exists || isLegacyUnclaimed) && rawTrimmed.length > 0 && cleanPin.length !== 4) {
      rp.hostError = 'Enter a full 4-digit PIN, or leave it blank to generate one.';
      rp.pinDraft = cleanPin;
      renderRolePickerModal();
      triggerHostCardShake();
      roleOverlayEl?.querySelector('#hf-host-pin-input')?.focus();
      return;
    }

    rp.submitting = true;
    rp.hostError = '';
    rp.partnerError = '';
    rp.pinDraft = cleanPin;
    renderRolePickerModal();

    const deviceId = typeof net?.getDeviceId === 'function' ? net.getDeviceId() : 'dev_local';
    const res = await submitRoleClaim(rp.code, {
      action: exists ? 'claim' : 'create',
      requestedRole: 'you',
      hostToken: (!rp.forcePinEntry && savedHostToken) ? savedHostToken : undefined,
      hostPin: cleanPin || undefined,
      deviceId,
      displayName: getPartnerDisplayName(state, 'you'),
    });

    if (destroyed || !rolePickerState || rolePickerState.code !== rp.code) return;
    rp.submitting = false;

    if (res && res.ok) {
      if (res.hostToken && typeof net?.setHostToken === 'function') {
        net.setHostToken(rp.code, res.hostToken);
      }
      if (res.hostPin && typeof net?.setCachedHostPin === 'function') {
        net.setCachedHostPin(rp.code, res.hostPin);
      }
      playSfx('chime', 'pop');
      const doneCb = rp.onComplete;
      const resultObj = { ...res, code: rp.code, role: 'you', hostVerified: true, identity: rp.identity };
      closeRolePicker();
      onRoleClaimed(resultObj);
      if (doneCb) doneCb(resultObj);
      return;
    }

    // NEVER demote to Partner on wrong/missing PIN!
    const errCode = res?.error || 'invalid_host_pin';
    if (errCode === 'pin_rate_limited') {
      const waitSec = Number(res?.retryAfterSec || 60);
      rp.hostError = `Too many PIN attempts. Please wait ${waitSec}s and try again.`;
    } else if (errCode === 'host_pin_required') {
      rp.forcePinEntry = true;
      rp.hostError = 'This device needs the 4-digit Host PIN.';
    } else if (errCode === 'invalid_host_pin') {
      rp.forcePinEntry = true;
      rp.pinDraft = '';
      rp.hostError = 'Wrong Host PIN. Try again or ask Host to check Settings!';
    } else {
      rp.hostError = 'Could not verify Host right now. Please try again.';
    }
    playSfx('woodClick', 'pop');
    renderRolePickerModal();
    triggerHostCardShake();
    roleOverlayEl?.querySelector('#hf-host-pin-input')?.focus();
  }

  async function handleClaimPartner() {
    if (!rolePickerState || rolePickerState.submitting) return;
    const rp = rolePickerState;
    const net = getNet();
    const state = getState();
    rp.submitting = true;
    rp.hostError = '';
    rp.partnerError = '';
    renderRolePickerModal();

    const deviceId = typeof net?.getDeviceId === 'function' ? net.getDeviceId() : 'dev_local';
    const res = await submitRoleClaim(rp.code, {
      action: 'claim',
      requestedRole: 'her',
      deviceId,
      displayName: getPartnerDisplayName(state, 'her'),
      takeover: Boolean(rp.identity?.partnerOnline),
    });

    if (destroyed || !rolePickerState || rolePickerState.code !== rp.code) return;
    rp.submitting = false;

    if (res && res.ok) {
      playSfx('chime', 'pop');
      const doneCb = rp.onComplete;
      const resultObj = { ...res, code: rp.code, role: 'her', hostVerified: false, identity: rp.identity };
      closeRolePicker();
      onRoleClaimed(resultObj);
      if (doneCb) doneCb(resultObj);
      return;
    }

    rp.partnerError = res?.error === 'room_not_found'
      ? 'This home code does not exist yet.'
      : 'Could not join as Partner right now. Try again!';
    renderRolePickerModal();
  }

  function onRoleOverlayClick(e) {
    const btn = e.target.closest('[data-hf-role-action]');
    if (!btn) return;
    const act = btn.dataset.hfRoleAction;
    if (act === 'close-role-picker') {
      playSfx('woodClick', 'pop');
      closeRolePicker();
    } else if (act === 'claim-partner') {
      handleClaimPartner();
    }
  }

  function onRoleOverlaySubmit(e) {
    const form = e.target.closest('[data-hf-role-form="host"]');
    if (!form) return;
    e.preventDefault();
    const pinEl = form.querySelector('input[name="hostPin"]');
    handleClaimHost(pinEl ? pinEl.value : '');
  }

  /* --------------------------------------------------------------------------
     Identity Card Actions (Copy Code, Reveal/Copy/Update Host PIN)
     -------------------------------------------------------------------------- */

  async function handleIdentityCardAction(action, targetEl = null) {
    const state = getState();
    const net = getNet();
    const roomCode = String(net?.roomCode || state?.roomCode || '').trim().toUpperCase();

    if (action === 'copy-room-code') {
      const ok = await copyTextToClipboard(roomCode);
      playSfx('pop');
      showToast(ok ? `Copied room code ${roomCode}!` : `Room code: ${roomCode}`, { icon: 'shieldKey', tone: 'butter' });
      return true;
    }
    if (action === 'toggle-pin-reveal') {
      idCardUi.pinRevealed = !idCardUi.pinRevealed;
      playSfx('woodClick', 'pop');
      if (activeModal?.kind === 'room_identity') renderActiveFeatureModal();
      renderHud();
      return true;
    }
    if (action === 'copy-host-pin') {
      const pin = typeof net?.getCachedHostPin === 'function' ? net.getCachedHostPin(roomCode) : (net?.hostPin || '');
      if (pin) {
        const ok = await copyTextToClipboard(pin);
        playSfx('pop');
        showToast(ok ? 'Copied 4-digit Host PIN!' : `Host PIN: ${pin}`, { icon: 'shieldKey', tone: 'butter' });
      }
      return true;
    }
    if (action === 'toggle-pin-edit') {
      idCardUi.editingPin = !idCardUi.editingPin;
      idCardUi.pinErrorMsg = '';
      idCardUi.pinStatusMsg = '';
      playSfx('woodClick', 'pop');
      if (activeModal?.kind === 'room_identity') renderActiveFeatureModal();
      renderHud();
      return true;
    }
    if (action === 'update-pin' && targetEl) {
      const pinVal = String(targetEl.querySelector('input[name="newPin"]')?.value || '').replace(/\D/g, '').slice(0, 4);
      const revokeOtherDevices = Boolean(targetEl.querySelector('input[name="revokeOtherDevices"]')?.checked);
      if (!/^\d{4}$/.test(pinVal)) {
        idCardUi.pinErrorMsg = 'Please enter exactly 4 digits.';
        if (activeModal?.kind === 'room_identity') renderActiveFeatureModal();
        renderHud();
        return true;
      }
      let res = null;
      if (net && typeof net.updateHostPin === 'function') {
        res = await net.updateHostPin(roomCode, { newPin: pinVal, revokeOtherDevices });
      } else if (typeof fetch === 'function') {
        try {
          const base = getApiBaseUrl(net);
          const hostToken = typeof net?.getHostToken === 'function' ? net.getHostToken(roomCode) : '';
          const deviceId = typeof net?.getDeviceId === 'function' ? net.getDeviceId() : 'dev_local';
          const r = await fetch(`${base}/api/room/${encodeURIComponent(roomCode)}/pin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hostToken, newPin: pinVal, revokeOtherDevices, deviceId }),
          });
          res = await r.json();
        } catch {
          res = { ok: false, error: 'network_error' };
        }
      }
      if (res && res.ok) {
        idCardUi.editingPin = false;
        idCardUi.pinRevealed = true;
        idCardUi.pinErrorMsg = '';
        idCardUi.pinStatusMsg = revokeOtherDevices ? 'PIN updated & other devices signed out!' : 'Host PIN updated!';
        playSfx('chime', 'pop');
        showToast('Host PIN updated!', { icon: 'shieldKey', tone: 'matcha' });
      } else {
        idCardUi.pinErrorMsg = 'Could not update Host PIN. Verify you are signed in as Host.';
      }
      if (activeModal?.kind === 'room_identity') renderActiveFeatureModal();
      renderHud();
      return true;
    }
    return false;
  }

  /* --------------------------------------------------------------------------
     Quick Prop Actions (Callable Directly from Diorama or Inside Modals)
     -------------------------------------------------------------------------- */

  function toggleLivingCinemaDimAction(forceVal = null) {
    const state = getState();
    const res = toggleLivingCinemaDim(state, forceVal);
    playSfx('woodClick', 'pop');
    sendHouseEvent('tv_sync', {
      action: 'dim',
      cinemaDim: res.cinemaDim,
      updatedAt: res.updatedAt,
    });
    persist({ sync: true });
    renderRoom();
    syncLivingTvStageOverlay();
    if (activeModal?.kind === 'living_tv') patchLivingTvModalDynamicDom();
    showToast(res.cinemaDim ? 'Cinema lights dimmed for movie night!' : 'Living room lights brightened!', {
      icon: res.cinemaDim ? 'moon' : 'sun',
      tone: res.cinemaDim ? 'lavender' : 'butter',
      duration: 1800,
    });
    return res;
  }

  function toggleFireplace() {
    const state = getState();
    const res = toggleLivingFireplace(state);
    playSfx('tvClick', 'woodClick');
    sendHouseEvent('tv_sync', {
      action: 'fireplace',
      fireplaceOn: res.fireplaceOn,
      updatedAt: state.house.living.updatedAt,
    });
    persist({ sync: true });
    renderRoom();
    if (activeModal?.kind === 'living_tv') patchLivingTvModalDynamicDom();
    showToast(res.fireplaceOn ? 'Fireplace lit warm and bright!' : 'Fireplace tucked down.', {
      icon: 'fireplace',
      tone: 'butter',
      duration: 1800,
    });
    return res;
  }

  function cycleBlanketColor() {
    const state = getState();
    const res = cycleLivingBlanketColor(state);
    const sw = BLANKET_SWATCHES[res.blanketColor] || BLANKET_SWATCHES.cream;
    playSfx('pop');
    sendHouseEvent('tv_sync', {
      action: 'blanket',
      blanketColor: res.blanketColor,
      updatedAt: state.house.living.updatedAt,
    });
    persist({ sync: true });
    renderRoom();
    if (activeModal?.kind === 'living_tv') patchLivingTvModalDynamicDom();
    showToast(`Sofa blanket swapped to ${sw.label}!`, { icon: 'blanket', duration: 1700 });
    return res;
  }

  function toggleBathCandlesAction() {
    const state = getState();
    const res = toggleBathCandles(state);
    playSfx('pop');
    sendHouseEvent('house_fx', {
      roomId: 'bath',
      action: 'candles',
      data: {
        candlesOn: res.candlesOn,
        updatedAt: state.house.bath.updatedAt,
      },
    });
    persist({ sync: true });
    renderRoom();
    if (activeModal?.kind === 'spa_tub') renderActiveFeatureModal();
    showToast(res.candlesOn ? 'Scented spa candles lit!' : 'Candles snuffed out.', {
      icon: 'fireplace',
      tone: 'butter',
      duration: 1700,
    });
    return res;
  }

  function handleEatCounterDish() {
    const state = getState();
    const res = eatCounterDish(state, { who: getMyRole() });
    if (!res.ok) {
      openCookingModal();
      return res;
    }
    playSfx('chime', 'pop');
    const recipe = findRecipe(res.recipeId);
    if (res.sharedMealBonus) {
      popWord('YUM!', { tone: 'rose' });
      showToast(`Shared Meal Harmony! +${res.bonusCoins}c, pet treated & Well-Fed +15% coins (30m)!`, {
        icon: 'stovePot',
        tone: 'rose',
        duration: 3400,
      });
    } else {
      popWord('YUM!', { tone: 'butter' });
      showToast(`Ate ${recipe.name}! Well-Fed +15% coins (30m) & pet treated!`, {
        icon: 'stovePot',
        tone: 'matcha',
        duration: 2800,
      });
    }
    sendHouseEvent('house_fx', {
      roomId: 'kitchen',
      action: 'eat',
      data: {
        counterDish: state.house.kitchen.counterDish,
        mealsShared: state.house.kitchen.mealsShared,
        buffUntil: state.house.kitchen.buffUntil,
        updatedAt: state.house.kitchen.updatedAt,
      },
    });
    persist({ sync: true });
    renderRoom();
    renderHud();
    if (activeModal?.kind === 'cooking') renderActiveFeatureModal();
    return res;
  }

  /* --------------------------------------------------------------------------
     Feature Overlay Click / Submit / Keyboard Handlers
     -------------------------------------------------------------------------- */

  function onFeatureOverlayKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      const mapRoom = e.target.closest('[data-hf-map-room]');
      if (mapRoom && mapRoom.tagName.toLowerCase() !== 'button') {
        e.preventDefault();
        const rId = mapRoom.dataset.hfMapRoom;
        if (rId) {
          playSfx('woodClick', 'pop');
          closeFeatureModal();
          switchRoom(rId);
        }
      }
    }
  }

  function loadLivingTvVideo(videoId, title = '', { playing = true } = {}) {
    tvTriedAltOrigin = false;
    const state = getState();
    const house = ensureHouseState(state);
    const now = Date.now();
    const cleanTitle = String(title || `YouTube (${videoId})`).trim().slice(0, 80);
    house.living.tv.videoId = videoId;
    house.living.tv.title = cleanTitle;
    house.living.tv.playing = Boolean(playing);
    house.living.tv.positionSec = 0;
    house.living.tv.updatedAt = now;
    house.living.tv.updatedBy = getMyRole();
    house.living.updatedAt = now;
    tvEmbedErrorCode = 0;
    playSfx('tvClick', 'pop');
    sendHouseEvent('tv_sync', {
      action: 'load',
      videoId,
      title: cleanTitle,
      playing: Boolean(playing),
      positionSec: 0,
      updatedAt: now,
    });
    persist({ sync: true });
    if (state.activeRoomId === 'living') {
      renderRoom();
      if (typeof ctx.sitOnSofa === 'function') {
        try { ctx.sitOnSofa('seat_living_sofa'); } catch { /* ignore */ }
      }
    }
    patchLivingTvModalDynamicDom();
    syncLivingTvStageOverlay();
  }

  function onFeatureOverlayClick(e) {
    // 1. Floorplan room jump
    const mapBtn = e.target.closest('[data-hf-map-room]');
    if (mapBtn) {
      const rId = mapBtn.dataset.hfMapRoom;
      if (rId) {
        playSfx('woodClick', 'pop');
        closeFeatureModal();
        switchRoom(rId);
      }
      return;
    }

    // 2. Identity Card buttons inside modal
    const idBtn = e.target.closest('[data-hf-id-action]');
    if (idBtn) {
      handleIdentityCardAction(idBtn.dataset.hfIdAction, idBtn);
      return;
    }

    // 3. Cross-app standard actions inside modals (e.g. open-role-picker, copy-invite)
    const appAct = e.target.closest('[data-action]');
    if (appAct && appAct.dataset.action === 'open-role-picker') {
      closeFeatureModal();
      openRolePicker(getNet()?.roomCode || getState()?.roomCode, { dismissable: true });
      return;
    }

    const btn = e.target.closest('[data-hf-action]');
    if (!btn) return;
    const act = btn.dataset.hfAction;
    const state = getState();
    const house = ensureHouseState(state);
    const now = Date.now();

    switch (act) {
      case 'close-modal':
        playSfx('woodClick', 'pop');
        closeFeatureModal();
        break;

      /* ----- Living Room TV ----- */
      case 'tv-toggle-dim':
        toggleLivingCinemaDimAction();
        break;
      case 'tv-toggle-fireplace':
        toggleFireplace();
        break;
      case 'tv-cycle-blanket':
        cycleBlanketColor();
        break;
      case 'tv-preset': {
        const vid = btn.dataset.videoId;
        const title = btn.dataset.title || '';
        if (vid && YOUTUBE_ID_RE.test(vid)) {
          loadLivingTvVideo(vid, title, { playing: true });
        }
        break;
      }
      case 'tv-search-cat': {
        const cat = btn.dataset.category || 'lofi';
        runYouTubeSearch({ category: cat, q: '' });
        break;
      }
      case 'tv-queue-video': {
        const vid = String(btn.dataset.videoId || '').trim();
        const title = String(btn.dataset.title || `YouTube (${vid})`).trim().slice(0, 80);
        if (!YOUTUBE_ID_RE.test(vid)) break;
        const tv = house.living.tv;
        if (!Array.isArray(tv.queue)) tv.queue = [];
        if (tv.queue.length >= MAX_TV_QUEUE) {
          showToast(`Up-Next Queue is full (${MAX_TV_QUEUE} max).`, { icon: 'tvScreen', tone: 'butter' });
          break;
        }
        tv.queue.push({ id: `q_${now}_${Math.floor(Math.random() * 999)}`, videoId: vid, title, addedBy: getMyRole(), addedAt: now });
        tv.updatedAt = now;
        playSfx('pop');
        sendHouseEvent('tv_sync', { action: 'queue_add', videoId: tv.videoId, title: tv.title, playing: tv.playing, positionSec: getEffectiveTvPosition(tv, now), queue: tv.queue, updatedAt: now });
        persist({ sync: true });
        patchLivingTvModalDynamicDom();
        showToast('Added to Up-Next Queue!', { icon: 'tvScreen', tone: 'matcha', duration: 1500 });
        break;
      }
      case 'tv-toggle-play': {
        const tv = house.living.tv;
        if (!tv.videoId) break;
        const curPos = tvLastKnownPosAt > 0
          ? tvLastKnownPosSec + (tv.playing ? Math.max(0, (now - tvLastKnownPosAt) / 1000) : 0)
          : getEffectiveTvPosition(tv, now);
        tv.playing = !tv.playing;
        tv.positionSec = Math.max(0, Math.round(curPos * 10) / 10);
        tv.updatedAt = now;
        tv.updatedBy = getMyRole();
        playSfx('tvClick', 'pop');
        sendHouseEvent('tv_sync', {
          action: tv.playing ? 'play' : 'pause',
          videoId: tv.videoId,
          title: tv.title,
          playing: tv.playing,
          positionSec: tv.positionSec,
          updatedAt: now,
        });
        persist({ sync: true });
        renderRoom();
        syncLivingTvStageOverlay();
        patchLivingTvModalDynamicDom();
        break;
      }
      case 'tv-seek': {
        const tv = house.living.tv;
        if (!tv.videoId) break;
        const delta = Number(btn.dataset.delta || 0);
        const curPos = tvLastKnownPosAt > 0
          ? tvLastKnownPosSec + (tv.playing ? Math.max(0, (now - tvLastKnownPosAt) / 1000) : 0)
          : getEffectiveTvPosition(tv, now);
        const nextPos = Math.max(0, Math.round((curPos + delta) * 10) / 10);
        tv.positionSec = nextPos;
        tv.updatedAt = now;
        tv.updatedBy = getMyRole();
        tvLastKnownPosSec = nextPos;
        tvLastKnownPosAt = now;
        sendYoutubeCommand('seekTo', [Math.floor(nextPos), true]);
        playSfx('tvClick', 'pop');
        sendHouseEvent('tv_sync', {
          action: 'seek',
          videoId: tv.videoId,
          title: tv.title,
          playing: tv.playing,
          positionSec: nextPos,
          updatedAt: now,
        });
        persist({ sync: true });
        break;
      }
      case 'tv-resync': {
        const tv = house.living.tv;
        if (!tv.videoId) break;
        const curPos = tvLastKnownPosAt > 0
          ? tvLastKnownPosSec + (tv.playing ? Math.max(0, (now - tvLastKnownPosAt) / 1000) : 0)
          : getEffectiveTvPosition(tv, now);
        tv.positionSec = Math.max(0, Math.round(curPos * 10) / 10);
        tv.updatedAt = now;
        tv.updatedBy = getMyRole();
        playSfx('tvClick', 'pop');
        sendHouseEvent('tv_sync', {
          action: 'seek',
          videoId: tv.videoId,
          title: tv.title,
          playing: tv.playing,
          positionSec: tv.positionSec,
          updatedAt: now,
        });
        showToast('Synced playback timestamp with your partner!', { icon: 'tvScreen', tone: 'sky', duration: 1800 });
        break;
      }
      case 'tv-embed-help':
        tvEmbedErrorCode = tvEmbedErrorCode ? 0 : 150;
        updateTvFallbackNoticeDom();
        break;
      case 'tv-off': {
        const tv = house.living.tv;
        tv.videoId = '';
        tv.title = '';
        tv.playing = false;
        tv.positionSec = 0;
        tv.updatedAt = now;
        tv.updatedBy = getMyRole();
        playSfx('tvClick', 'woodClick');
        sendHouseEvent('tv_sync', {
          action: 'pause',
          videoId: '',
          title: '',
          playing: false,
          positionSec: 0,
          updatedAt: now,
        });
        persist({ sync: true });
        renderRoom();
        syncLivingTvStageOverlay();
        patchLivingTvModalDynamicDom();
        break;
      }
      case 'tv-react': {
        const reactionId = btn.dataset.reactionId || 'heart';
        const xPct = Math.round(14 + Math.random() * 72);
        playSfx('pop');
        spawnFloatingTvReaction(reactionId, xPct);
        sendHouseEvent('tv_react', { reactionId, xPct });
        break;
      }
      case 'tv-queue-from-input': {
        const input = featureOverlayEl?.querySelector('#hf-tv-url-input');
        const errEl = featureOverlayEl?.querySelector('#hf-tv-url-error');
        const vid = parseYouTubeVideoId(input?.value || '');
        if (!vid) {
          if (errEl) errEl.textContent = 'Paste a valid YouTube link or 11-character video ID first.';
          break;
        }
        if (errEl) errEl.textContent = '';
        const tv = house.living.tv;
        if (!Array.isArray(tv.queue)) tv.queue = [];
        if (tv.queue.length >= MAX_TV_QUEUE) {
          showToast(`Up-Next Queue is full (${MAX_TV_QUEUE} max).`, { icon: 'tvScreen', tone: 'butter' });
          break;
        }
        const presetMatch = getTvPresets().find((p) => p.videoId === vid);
        tv.queue.push({
          id: `q_${now}_${Math.random().toString(36).slice(2, 6)}`,
          videoId: vid,
          title: presetMatch ? presetMatch.title : `YouTube (${vid})`,
          addedBy: getMyRole(),
          addedAt: now,
        });
        tv.updatedAt = now;
        if (input) input.value = '';
        playSfx('pop');
        sendHouseEvent('tv_sync', {
          action: 'queue_add',
          videoId: tv.videoId,
          title: tv.title,
          playing: tv.playing,
          positionSec: getEffectiveTvPosition(tv, now),
          queue: tv.queue,
          updatedAt: now,
        });
        persist({ sync: true });
        patchLivingTvModalDynamicDom();
        showToast('Added to Shared Up-Next Queue!', { icon: 'tvScreen', tone: 'matcha', duration: 1700 });
        break;
      }
      case 'tv-queue-play': {
        const qId = btn.dataset.queueId;
        const tv = house.living.tv;
        const item = (tv.queue || []).find((q) => q.id === qId);
        if (!item) break;
        tv.queue = (tv.queue || []).filter((q) => q.id !== qId);
        loadLivingTvVideo(item.videoId, item.title, { playing: true });
        sendHouseEvent('tv_sync', {
          action: 'queue_remove',
          videoId: tv.videoId,
          title: tv.title,
          playing: true,
          positionSec: 0,
          queue: tv.queue,
          updatedAt: Date.now(),
        });
        break;
      }
      case 'tv-queue-remove': {
        const qId = btn.dataset.queueId;
        const tv = house.living.tv;
        tv.queue = (tv.queue || []).filter((q) => q.id !== qId);
        tv.updatedAt = now;
        playSfx('woodClick', 'pop');
        sendHouseEvent('tv_sync', {
          action: 'queue_remove',
          videoId: tv.videoId,
          title: tv.title,
          playing: tv.playing,
          positionSec: getEffectiveTvPosition(tv, now),
          queue: tv.queue,
          updatedAt: now,
        });
        persist({ sync: true });
        patchLivingTvModalDynamicDom();
        break;
      }

      /* ----- Office Dual-Desk Designer ----- */
      case 'desk-switch-owner': {
        if (!activeModal) break;
        activeModal.ownerRole = btn.dataset.owner === 'her' ? 'her' : 'you';
        playSfx('woodClick', 'pop');
        renderActiveFeatureModal();
        break;
      }
      case 'desk-select-slot': {
        if (!activeModal) break;
        const slot = btn.dataset.slot;
        if (OFFICE_DESK_SLOTS.includes(slot)) {
          activeModal.slot = slot;
          playSfx('woodClick', 'pop');
          renderActiveFeatureModal();
        }
        break;
      }
      case 'desk-equip-item': {
        const slot = btn.dataset.slot;
        const itemId = btn.dataset.itemId;
        const myRole = getMyRole();
        const res = equipOrBuyDeskItem(state, { ownerRole: myRole, slot, itemId, now });
        if (!res.ok) {
          if (res.reason === 'insufficient_coins') {
            showToast(`Need ${res.missing} more Honey Coins for that desk item!`, { icon: 'coin', tone: 'butter' });
          }
          break;
        }
        playSfx(res.purchased ? 'chime' : 'pop');
        sendHouseEvent('desk_sync', {
          ownerRole: myRole,
          desk: res.desk,
          ownedDeskItems: state.house.office.ownedDeskItems,
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(res.purchased ? `Unlocked & placed ${res.item.name}!` : `Equipped ${res.item.name}!`, {
          icon: 'deskStudio',
          tone: 'matcha',
          duration: 1800,
        });
        break;
      }
      case 'open-focus-from-desk':
        playSfx('woodClick', 'pop');
        openFocusTimerModal();
        break;

      /* ----- Office Co-Op Focus Timer ----- */
      case 'focus-preset': {
        const mode = btn.dataset.mode === 'break' ? 'break' : 'focus';
        const secs = Number(btn.dataset.secs || 1500);
        const res = resetFocusTimer(state, { mode, durationSec: secs, now });
        playSfx('woodClick', 'pop');
        sendHouseEvent('focus_sync', { action: 'reset', ...res.focusTimer });
        persist({ sync: true });
        renderActiveFeatureModal();
        break;
      }
      case 'focus-start': {
        const ft = house.office.focusTimer;
        const res = startFocusTimer(state, {
          mode: ft.mode || 'focus',
          durationSec: ft.durationSec || 1500,
          startedBy: getMyRole(),
          now,
        });
        playSfx('focusBell', 'chime');
        const coop = getCoop();
        if (state.activeRoomId === 'office' && typeof coop?.sitOnSeat === 'function') {
          try { coop.sitOnSeat('seat_office_desks', { silent: true }); } catch { /* ignore */ }
        }
        sendHouseEvent('focus_sync', { action: 'start', ...res.focusTimer });
        persist({ sync: true });
        if (state.activeRoomId === 'office') renderRoom();
        renderActiveFeatureModal();
        syncFocusTickLoop();
        break;
      }
      case 'focus-pause': {
        const res = pauseFocusTimer(state, { now });
        playSfx('woodClick', 'pop');
        sendHouseEvent('focus_sync', { action: 'pause', ...res.focusTimer });
        persist({ sync: true });
        if (state.activeRoomId === 'office') renderRoom();
        renderActiveFeatureModal();
        syncFocusTickLoop();
        break;
      }
      case 'focus-reset': {
        const ft = house.office.focusTimer;
        const res = resetFocusTimer(state, { mode: ft.mode || 'focus', durationSec: 1500, now });
        playSfx('woodClick', 'pop');
        sendHouseEvent('focus_sync', { action: 'reset', ...res.focusTimer });
        persist({ sync: true });
        if (state.activeRoomId === 'office') renderRoom();
        renderActiveFeatureModal();
        syncFocusTickLoop();
        break;
      }

      /* ----- Garden Flower Nursery & Living Bouquets ----- */
      case 'garden-select-plot': {
        if (!activeModal) break;
        activeModal.plotId = btn.dataset.plotId || 'plot_0';
        activeModal.justHarvested = null;
        playSfx('woodClick', 'pop');
        renderActiveFeatureModal();
        break;
      }
      case 'garden-buy-seed': {
        const flowerId = btn.dataset.flowerId;
        const res = buyGardenSeed(state, flowerId, 1);
        if (!res.ok) {
          showToast(`Need ${res.missing || 15} more Honey Coins for that seed packet!`, { icon: 'coin', tone: 'butter' });
          break;
        }
        playSfx('pop');
        persist({ sync: true });
        renderHud();
        renderActiveFeatureModal();
        showToast(`Bought ${res.flower.name} seed packet!`, { icon: 'seedPacket', tone: 'matcha', duration: 1700 });
        break;
      }
      case 'garden-plant': {
        const plotId = btn.dataset.plotId;
        const flowerId = btn.dataset.flowerId;
        const res = plantGardenSeed(state, plotId, flowerId, { autoBuy: true, who: getMyRole(), now });
        if (!res.ok) {
          if (res.reason === 'insufficient_coins') {
            showToast(`Need ${res.missing} more Honey Coins to buy that seed!`, { icon: 'coin', tone: 'butter' });
          }
          break;
        }
        playSfx('waterSplash', 'pop');
        if (activeModal) activeModal.justHarvested = null;
        sendHouseEvent('garden_sync', {
          action: 'plant',
          plotId,
          plot: res.plot,
          flowerId: res.flower.id,
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(`Planted ${res.flower.name}!`, { icon: 'seedPacket', tone: 'matcha', duration: 1800 });
        break;
      }
      case 'garden-water': {
        const plotId = btn.dataset.plotId;
        const res = waterGardenPlot(state, plotId, { who: getMyRole(), now });
        if (!res.ok) break;
        playSfx('waterSplash', 'pop');
        sendHouseEvent('garden_sync', {
          action: 'water',
          plotId,
          plot: res.plot,
          coopWaterBonus: res.coopWaterBonus,
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        if (res.coopWaterBonus) {
          popWord('CO-OP!', { tone: 'sky' });
          showToast(`Co-Op Water Bonus! +${res.growthGain}% growth, +${res.bonusCoins}c & +${res.xpGained} XP!`, {
            icon: 'wateringCan',
            tone: 'sky',
            duration: 3200,
          });
        } else {
          showToast(res.readyToHarvest ? 'Full Bloom! Ready to harvest!' : `Watered! Growth +${res.growthGain}%`, {
            icon: 'wateringCan',
            tone: 'matcha',
            duration: 2000,
          });
        }
        break;
      }
      case 'garden-fertilize': {
        const plotId = btn.dataset.plotId;
        const res = fertilizeGardenPlot(state, plotId, { cost: 12, now });
        if (!res.ok) {
          if (res.reason === 'insufficient_coins') {
            showToast(`Need ${res.missing} more Honey Coins to fertilize!`, { icon: 'coin', tone: 'butter' });
          }
          break;
        }
        playSfx('chime', 'pop');
        sendHouseEvent('garden_sync', {
          action: 'fertilize',
          plotId,
          plot: res.plot,
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(res.readyToHarvest ? 'Instant Full Bloom! Ready to harvest!' : 'Fertilized! +30% instant growth!', {
          icon: 'sparkle',
          tone: 'butter',
          duration: 2000,
        });
        break;
      }
      case 'garden-harvest': {
        const plotId = btn.dataset.plotId;
        const res = harvestGardenPlot(state, plotId, { now });
        if (!res.ok) break;
        playSfx('chime', 'pop');
        popWord('BLOOM!', { tone: 'matcha' });
        if (activeModal) {
          activeModal.justHarvested = {
            flowerId: res.flower.id,
            flowerName: res.flower.name,
            coins: res.coins,
            materialKey: res.materialKey,
          };
        }
        sendHouseEvent('garden_sync', {
          action: 'harvest',
          plotId,
          plot: res.plot,
          flowerId: res.flower.id,
          pressedFlowers: state.house.garden.pressedFlowers,
          harvestedCount: state.house.garden.harvestedCount,
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(`Harvested ${res.flower.name}! +${res.coins}c & +1 ${res.materialKey}!`, {
          icon: 'flowerBloom',
          tone: 'matcha',
          duration: 3000,
        });
        break;
      }
      case 'garden-place-bouquet': {
        const roomId = btn.dataset.roomId;
        const flowerId = btn.dataset.flowerId;
        const res = placeRoomBouquet(state, roomId, flowerId);
        if (!res.ok) break;
        playSfx('chime', 'pop');
        if (activeModal && activeModal.justHarvested) {
          activeModal.justHarvested = null;
        }
        sendHouseEvent('garden_sync', {
          action: 'bouquet',
          bouquetRoomId: roomId,
          flowerId,
        });
        persist({ sync: true });
        renderRoom();
        renderActiveFeatureModal();
        showToast(`Placed ${res.flower.name} bouquet in ${getRoomMeta(roomId).name}!`, {
          icon: 'flowerBloom',
          tone: 'rose',
          duration: 2400,
        });
        break;
      }
      case 'open-bouquet-picker':
        playSfx('woodClick', 'pop');
        openBouquetPickerModal(btn.dataset.roomId || state.activeRoomId || 'living');
        break;
      case 'bouquet-select-room':
        if (activeModal) {
          activeModal.roomId = btn.dataset.roomId || 'living';
          playSfx('woodClick', 'pop');
          renderActiveFeatureModal();
        }
        break;

      /* ----- Kitchen Stove & Couple's Fridge ----- */
      case 'kitchen-cook': {
        const recipeId = btn.dataset.recipeId;
        const res = cookKitchenRecipe(state, recipeId, { who: getMyRole(), now });
        if (!res.ok) {
          if (res.reason === 'insufficient_coins') {
            showToast(`Need ${res.missing} more Honey Coins to cook that dish!`, { icon: 'coin', tone: 'butter' });
          }
          break;
        }
        playSfx('chime', 'pop');
        popWord('COOKED!', { tone: 'butter' });
        sendHouseEvent('house_fx', {
          roomId: 'kitchen',
          action: 'cook',
          data: {
            counterDish: state.house.kitchen.counterDish,
            cookedRecipes: state.house.kitchen.cookedRecipes,
            updatedAt: state.house.kitchen.updatedAt,
          },
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(`Cooked ${res.recipe.name} (4 servings) onto the island!`, {
          icon: 'stovePot',
          tone: 'butter',
          duration: 2400,
        });
        break;
      }
      case 'kitchen-eat-dish':
        handleEatCounterDish();
        break;
      case 'open-fridge-from-cooking':
        playSfx('woodClick', 'pop');
        openFridgeModal();
        break;
      case 'open-cooking-from-fridge':
        playSfx('woodClick', 'pop');
        openCookingModal();
        break;
      case 'fridge-pick-color': {
        const color = btn.dataset.color;
        if (activeModal && HOUSE_NOTE_COLORS.includes(color)) {
          activeModal.noteColor = color;
          playSfx('woodClick', 'pop');
          renderActiveFeatureModal();
        }
        break;
      }
      case 'fridge-toggle': {
        const noteId = btn.dataset.noteId;
        const res = toggleFridgeNote(state, noteId, { now });
        if (!res.ok) break;
        playSfx('pop');
        sendHouseEvent('house_fx', {
          roomId: 'kitchen',
          action: 'note_toggle',
          data: {
            fridgeNotes: state.house.kitchen.fridgeNotes,
            updatedAt: state.house.kitchen.updatedAt,
          },
        });
        persist({ sync: true });
        renderRoom();
        renderActiveFeatureModal();
        break;
      }
      case 'fridge-delete': {
        const noteId = btn.dataset.noteId;
        const res = deleteFridgeNote(state, noteId, { now });
        if (!res.ok) break;
        playSfx('woodClick', 'pop');
        sendHouseEvent('house_fx', {
          roomId: 'kitchen',
          action: 'note_del',
          data: {
            fridgeNotes: state.house.kitchen.fridgeNotes,
            updatedAt: state.house.kitchen.updatedAt,
          },
        });
        persist({ sync: true });
        renderRoom();
        renderActiveFeatureModal();
        break;
      }

      /* ----- Spa Bath Soak & Bath Bombs ----- */
      case 'spa-select-bomb': {
        const bombId = btn.dataset.bombId;
        const res = buyOrSelectBathBomb(state, bombId, { now });
        if (!res.ok) {
          if (res.reason === 'insufficient_coins') {
            showToast(`Need ${res.missing} more Honey Coins for that bath bomb!`, { icon: 'coin', tone: 'butter' });
          }
          break;
        }
        playSfx('bubbleFizz', 'chime');
        sendHouseEvent('house_fx', {
          roomId: 'bath',
          action: 'bath_bomb',
          data: {
            activeBombId: state.house.bath.activeBombId,
            ownedBombs: state.house.bath.ownedBombs,
            updatedAt: state.house.bath.updatedAt,
          },
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(res.purchased ? `Unlocked & fizzed ${res.bomb.name}!` : `Dropped ${res.bomb.name} into the tub!`, {
          icon: 'bathBomb',
          tone: 'lavender',
          duration: 2100,
        });
        break;
      }
      case 'spa-toggle-candles':
        toggleBathCandlesAction();
        break;
      case 'spa-pick-duck': {
        const color = btn.dataset.color;
        const res = cycleBathRubberDuck(state, color, { now });
        playSfx('pop');
        sendHouseEvent('house_fx', {
          roomId: 'bath',
          action: 'duck',
          data: {
            rubberDuckColor: res.rubberDuckColor,
            updatedAt: state.house.bath.updatedAt,
          },
        });
        persist({ sync: true });
        renderRoom();
        renderActiveFeatureModal();
        break;
      }
      case 'spa-soak-together': {
        const res = soakInSpaTub(state, { now });
        playSfx('bubbleFizz', 'chime');
        popWord('SPA!', { tone: 'lavender' });
        const coop = getCoop();
        if (state.activeRoomId === 'bath' && typeof coop?.sitOnSeat === 'function') {
          try { coop.sitOnSeat('seat_bath_tub', { silent: true }); } catch { /* ignore */ }
        }
        sendHouseEvent('house_fx', {
          roomId: 'bath',
          action: 'soak',
          data: {
            spaBuffUntil: state.house.bath.spaBuffUntil,
            soakCount: state.house.bath.soakCount,
            updatedAt: state.house.bath.updatedAt,
          },
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(`Soaking together! Spa Glow +20% Couple Rank XP (30m) & +${res.xpGained} XP!`, {
          icon: 'bathTub',
          tone: 'lavender',
          duration: 3000,
        });
        break;
      }

      default:
        break;
    }
  }

  function onFeatureOverlaySubmit(e) {
    // 1. Identity Card PIN update form
    const idForm = e.target.closest('[data-hf-id-form="update-pin"]');
    if (idForm) {
      e.preventDefault();
      handleIdentityCardAction('update-pin', idForm);
      return;
    }

    const form = e.target.closest('[data-hf-form]');
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.hfForm;
    const state = getState();
    const now = Date.now();

    if (kind === 'tv-search') {
      const qInput = form.querySelector('input[name="query"]');
      runYouTubeSearch({ q: qInput?.value || '' });
    } else if (kind === 'tv-load') {
      const input = form.querySelector('input[name="url"]');
      const errEl = featureOverlayEl?.querySelector('#hf-tv-url-error');
      const vid = parseYouTubeVideoId(input?.value || '');
      if (!vid) {
        if (errEl) errEl.textContent = 'Could not read a YouTube video ID from that link. Try a full youtube.com or youtu.be URL!';
        return;
      }
      if (errEl) errEl.textContent = '';
      const preset = getTvPresets().find((p) => p.videoId === vid);
      if (input) input.value = '';
      loadLivingTvVideo(vid, preset ? preset.title : `YouTube (${vid})`, { playing: true });
    } else if (kind === 'tv-chat') {
      const input = form.querySelector('input[name="chat"]');
      const text = String(input?.value || '').trim().slice(0, 96);
      if (!text) return;
      if (input) input.value = '';
      const myRole = getMyRole();
      tvRecentChats.push({ who: myRole, name: getPartnerDisplayName(state, myRole), text, ts: now });
      if (tvRecentChats.length > 10) tvRecentChats = tvRecentChats.slice(-10);
      sendChatMessage(text);
      patchLivingTvModalDynamicDom();
    } else if (kind === 'fridge-add') {
      const input = form.querySelector('input[name="text"]');
      const text = String(input?.value || '').trim();
      if (!text) return;
      const color = activeModal?.noteColor || 'butter';
      const res = addFridgeNote(state, { text, author: getMyRole(), color, now });
      if (!res.ok) return;
      if (input) input.value = '';
      playSfx('pop');
      sendHouseEvent('house_fx', {
        roomId: 'kitchen',
        action: 'note_add',
        data: {
          fridgeNotes: state.house.kitchen.fridgeNotes,
          updatedAt: state.house.kitchen.updatedAt,
        },
      });
      persist({ sync: true });
      renderRoom();
      renderActiveFeatureModal();
    }
  }

  /* --------------------------------------------------------------------------
     Remote WS Event Receiver (tv_sync, tv_react, focus_sync, desk_sync,
     garden_sync, house_fx, auth_required)
     -------------------------------------------------------------------------- */

  function handleRemoteEvent(type, payload = {}) {
    if (destroyed) return false;
    const state = getState();
    const house = ensureHouseState(state);
    const now = Date.now();
    const data = payload && typeof payload === 'object' ? payload : {};

    switch (type) {
      case 'auth_required': {
        const code = String(data.roomCode || getNet()?.roomCode || state.roomCode || '').trim().toUpperCase();
        const isLegacy = Boolean(data.isLegacyUnclaimed || data.error === 'legacy_claim_required');
        openRolePicker(code, {
          dismissable: false,
          forcePinEntry: !isLegacy,
          reason: isLegacy ? 'Existing home! Pick whether you are Host or Partner.' : '',
          errorMessage: isLegacy
            ? ''
            : (data.error === 'invalid_host_pin'
              ? 'Host PIN did not match. Enter the 4-digit Host PIN to sign in as Host.'
              : 'Host is already claimed on this home. Enter the 4-digit Host PIN, or tap Join as Partner.'),
        });
        return true;
      }

      case 'tv_sync': {
        const act = String(data.action || '').toLowerCase();
        const ts = Number(data.updatedAt || now);
        if (act === 'fireplace' && typeof data.fireplaceOn === 'boolean') {
          house.living.fireplaceOn = data.fireplaceOn;
          house.living.updatedAt = Math.max(Number(house.living.updatedAt || 0), ts);
        } else if (act === 'dim' && typeof data.cinemaDim === 'boolean') {
          house.living.cinemaDim = data.cinemaDim;
          house.living.updatedAt = Math.max(Number(house.living.updatedAt || 0), ts);
        } else if (act === 'blanket' && HOUSE_BLANKET_COLORS.includes(data.blanketColor)) {
          house.living.blanketColor = data.blanketColor;
          house.living.updatedAt = Math.max(Number(house.living.updatedAt || 0), ts);
        } else {
          const tv = house.living.tv;
          if (typeof data.videoId === 'string') tv.videoId = YOUTUBE_ID_RE.test(data.videoId) ? data.videoId : '';
          if (typeof data.title === 'string') tv.title = data.title.slice(0, 80);
          if (typeof data.playing === 'boolean') tv.playing = Boolean(tv.videoId && data.playing);
          if (typeof data.positionSec === 'number' && Number.isFinite(data.positionSec) && data.positionSec >= 0) {
            tv.positionSec = data.positionSec;
          }
          if (Array.isArray(data.queue)) {
            tv.queue = data.queue.slice(0, MAX_TV_QUEUE);
          }
          tv.updatedAt = ts;
          tv.updatedBy = data.role === 'her' ? 'her' : 'you';
        }
        persist({ sync: false });
        if (state.activeRoomId === 'living') {
          renderRoom();
          syncLivingTvStageOverlay();
        }
        if (activeModal?.kind === 'living_tv') patchLivingTvModalDynamicDom();
        if (activeModal?.kind === 'house_map') renderActiveFeatureModal();
        return true;
      }

      case 'tv_react': {
        const rxId = String(data.reactionId || 'heart');
        const xPct = Number(data.xPct || 50);
        if (activeModal?.kind === 'living_tv') {
          spawnFloatingTvReaction(rxId, xPct);
          playSfx('pop');
        }
        return true;
      }

      case 'focus_sync': {
        const act = String(data.action || '').toLowerCase();
        const ft = house.office.focusTimer;
        if (act === 'complete') {
          checkAndCompleteFocus(now, data.endsAt || ft.endsAt || now);
          return true;
        }
        if (typeof data.mode === 'string') ft.mode = data.mode === 'break' ? 'break' : 'focus';
        if (typeof data.durationSec === 'number' && Number.isFinite(data.durationSec)) {
          ft.durationSec = Math.max(60, Math.min(7200, Math.floor(data.durationSec)));
        }
        ft.active = act === 'start';
        ft.endsAt = act === 'start' ? Number(data.endsAt || (now + ft.durationSec * 1000)) : 0;
        if (data.startedBy === 'you' || data.startedBy === 'her') ft.startedBy = data.startedBy;
        if (typeof data.completedCount === 'number') {
          ft.completedCount = Math.max(Number(ft.completedCount || 0), Math.floor(data.completedCount));
        }
        ft.updatedAt = Math.max(Number(ft.updatedAt || 0), Number(data.updatedAt || now));
        persist({ sync: false });
        if (state.activeRoomId === 'office') renderRoom();
        if (activeModal?.kind === 'focus_timer' || activeModal?.kind === 'house_map') {
          renderActiveFeatureModal();
        }
        syncFocusTickLoop();
        return true;
      }

      case 'desk_sync': {
        const owner = data.ownerRole === 'her' ? 'her' : (data.ownerRole === 'you' ? 'you' : null);
        if (owner && data.desk && typeof data.desk === 'object') {
          house.office.desks[owner] = { ...house.office.desks[owner], ...data.desk };
        }
        if (Array.isArray(data.ownedDeskItems)) {
          house.office.ownedDeskItems = [...new Set([...(house.office.ownedDeskItems || []), ...data.ownedDeskItems])];
        }
        persist({ sync: false });
        if (state.activeRoomId === 'office') renderRoom();
        if (activeModal?.kind === 'desk_designer') renderActiveFeatureModal();
        return true;
      }

      case 'garden_sync': {
        if (data.plotId && data.plot && typeof data.plot === 'object') {
          const idx = house.garden.plots.findIndex((p) => p.id === data.plotId);
          if (idx >= 0) {
            house.garden.plots[idx] = { ...house.garden.plots[idx], ...data.plot };
            house.garden.plots[idx].stage = computeGardenStage(house.garden.plots[idx].growthPts);
          }
        }
        if (data.bouquetRoomId && ALL_HOUSE_ROOM_IDS.includes(data.bouquetRoomId)) {
          if (data.flowerId) house.garden.bouquets[data.bouquetRoomId] = data.flowerId;
          else delete house.garden.bouquets[data.bouquetRoomId];
        }
        if (Array.isArray(data.pressedFlowers)) {
          house.garden.pressedFlowers = [...new Set([...(house.garden.pressedFlowers || []), ...data.pressedFlowers])];
        }
        if (typeof data.harvestedCount === 'number') {
          house.garden.harvestedCount = Math.max(Number(house.garden.harvestedCount || 0), Math.floor(data.harvestedCount));
        }
        persist({ sync: false });
        if (state.activeRoomId === 'garden' || (data.bouquetRoomId && data.bouquetRoomId === state.activeRoomId)) {
          renderRoom();
        }
        if (activeModal?.kind === 'garden_plot' || activeModal?.kind === 'bouquet_picker' || activeModal?.kind === 'house_map') {
          renderActiveFeatureModal();
        }
        return true;
      }

      case 'house_fx': {
        const roomId = data.roomId;
        const fxData = data.data && typeof data.data === 'object' ? data.data : {};
        if (roomId === 'kitchen') {
          if (Object.prototype.hasOwnProperty.call(fxData, 'counterDish')) {
            house.kitchen.counterDish = fxData.counterDish;
          }
          if (Array.isArray(fxData.fridgeNotes)) {
            house.kitchen.fridgeNotes = fxData.fridgeNotes.slice(0, 12);
          }
          if (Array.isArray(fxData.cookedRecipes)) {
            house.kitchen.cookedRecipes = [...new Set([...(house.kitchen.cookedRecipes || []), ...fxData.cookedRecipes])];
          }
          if (typeof fxData.mealsShared === 'number') {
            house.kitchen.mealsShared = Math.max(Number(house.kitchen.mealsShared || 0), fxData.mealsShared);
          }
          if (typeof fxData.buffUntil === 'number') {
            house.kitchen.buffUntil = Math.max(Number(house.kitchen.buffUntil || 0), fxData.buffUntil);
          }
          house.kitchen.updatedAt = Math.max(Number(house.kitchen.updatedAt || 0), Number(fxData.updatedAt || now));
          persist({ sync: false });
          if (state.activeRoomId === 'kitchen') renderRoom();
          if (activeModal?.kind === 'cooking' || activeModal?.kind === 'fridge' || activeModal?.kind === 'house_map') {
            renderActiveFeatureModal();
          }
          return true;
        }
        if (roomId === 'bath') {
          if (typeof fxData.activeBombId === 'string') house.bath.activeBombId = fxData.activeBombId;
          if (Array.isArray(fxData.ownedBombs)) {
            house.bath.ownedBombs = [...new Set([...(house.bath.ownedBombs || []), ...fxData.ownedBombs])];
          }
          if (typeof fxData.candlesOn === 'boolean') house.bath.candlesOn = fxData.candlesOn;
          if (typeof fxData.rubberDuckColor === 'string') house.bath.rubberDuckColor = fxData.rubberDuckColor;
          if (typeof fxData.spaBuffUntil === 'number') {
            house.bath.spaBuffUntil = Math.max(Number(house.bath.spaBuffUntil || 0), fxData.spaBuffUntil);
          }
          if (typeof fxData.soakCount === 'number') {
            house.bath.soakCount = Math.max(Number(house.bath.soakCount || 0), fxData.soakCount);
          }
          house.bath.updatedAt = Math.max(Number(house.bath.updatedAt || 0), Number(fxData.updatedAt || now));
          persist({ sync: false });
          if (state.activeRoomId === 'bath') renderRoom();
          if (activeModal?.kind === 'spa_tub' || activeModal?.kind === 'house_map') {
            renderActiveFeatureModal();
          }
          return true;
        }
        return false;
      }

      default:
        return false;
    }
  }

  /* --------------------------------------------------------------------------
     Public Modal Openers & Unified Action Dispatcher
     -------------------------------------------------------------------------- */

  function openLivingTvModal() {
    playSfx('tvClick', 'pop');
    openFeatureModal('living_tv');
    if (livingTvStageEl) livingTvStageEl.hidden = true;
    if (!ytSearchFetchedOnce) {
      runYouTubeSearch({ category: ytSearchCategory });
    } else {
      renderYouTubeBrowserResults();
    }
  }

  function openDeskDesignerModal(ownerRole) {
    const resolvedOwner = ownerRole === 'her' || ownerRole === 'you' ? ownerRole : getMyRole();
    playSfx('woodClick', 'pop');
    openFeatureModal('desk_designer', { ownerRole: resolvedOwner, slot: 'desk' });
  }

  function openFocusTimerModal() {
    playSfx('woodClick', 'pop');
    openFeatureModal('focus_timer');
  }

  function openGardenPlotModal(plotId = 'plot_0') {
    playSfx('woodClick', 'pop');
    openFeatureModal('garden_plot', { plotId: plotId || 'plot_0', justHarvested: null });
  }

  function openBouquetPickerModal(roomId) {
    playSfx('woodClick', 'pop');
    openFeatureModal('bouquet_picker', { roomId: roomId || getState()?.activeRoomId || 'living' });
  }

  function openCookingModal() {
    playSfx('woodClick', 'pop');
    openFeatureModal('cooking');
  }

  function openFridgeModal() {
    playSfx('woodClick', 'pop');
    openFeatureModal('fridge', { noteColor: 'butter' });
  }

  function openSpaTubModal() {
    playSfx('bubbleFizz', 'pop');
    openFeatureModal('spa_tub');
  }

  function openHouseMapModal() {
    playSfx('woodClick', 'pop');
    openFeatureModal('house_map');
  }

  function openRoomIdentityModal() {
    idCardUi.pinErrorMsg = '';
    idCardUi.pinStatusMsg = '';
    playSfx('woodClick', 'pop');
    openFeatureModal('room_identity');
  }

  function handleAction(action, dataset = {}, targetEl = null) {
    switch (action) {
      case 'open-living-tv':
        openLivingTvModal();
        return true;
      case 'toggle-fireplace':
        toggleFireplace();
        return true;
      case 'toggle-cinema-dim':
        toggleLivingCinemaDimAction();
        return true;
      case 'cycle-blanket-color':
        cycleBlanketColor();
        return true;
      case 'open-desk-designer':
        openDeskDesignerModal(dataset?.deskOwner || targetEl?.dataset?.deskOwner);
        return true;
      case 'open-focus-timer':
        openFocusTimerModal();
        return true;
      case 'tap-garden-plot':
        openGardenPlotModal(dataset?.plotId || targetEl?.dataset?.plotId || 'plot_0');
        return true;
      case 'tap-room-bouquet':
        openBouquetPickerModal(dataset?.roomId || targetEl?.dataset?.roomId || getState()?.activeRoomId);
        return true;
      case 'open-cooking':
        openCookingModal();
        return true;
      case 'eat-dish':
        handleEatCounterDish();
        return true;
      case 'open-fridge':
        openFridgeModal();
        return true;
      case 'open-spa-tub':
        openSpaTubModal();
        return true;
      case 'toggle-candles':
        toggleBathCandlesAction();
        return true;
      case 'open-house-map':
        openHouseMapModal();
        return true;
      case 'open-role-picker':
        openRolePicker(getNet()?.roomCode || getState()?.roomCode, { dismissable: true });
        return true;
      case 'open-room-identity':
        openRoomIdentityModal();
        return true;
      case 'copy-room-code':
      case 'toggle-pin-reveal':
      case 'copy-host-pin':
      case 'toggle-pin-edit':
        handleIdentityCardAction(action, targetEl);
        return true;
      default:
        return false;
    }
  }

  function tick(now = Date.now()) {
    if (destroyed) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const state = getState();
    const ft = state?.house?.office?.focusTimer;
    if (!ft || !ft.active || !(Number(ft.endsAt) > 0)) {
      syncFocusTickLoop();
      return;
    }
    if (now >= Number(ft.endsAt)) {
      checkAndCompleteFocus(now);
      return;
    }
    if (activeModal?.kind === 'focus_timer') {
      updateFocusDomInPlace(now);
    } else if (activeModal?.kind === 'house_map') {
      renderActiveFeatureModal();
    } else if (state.activeRoomId === 'office') {
      // Lightweight Office wall clock refresh via renderRoom only every 5s if desired, or skip to stay ultra-cool
    }
  }

  function refreshIfOpen() {
    if (destroyed) return;
    if (activeModal) {
      // Avoid stealing focus if user is currently typing inside an input in the modal
      const activeTag = typeof document !== 'undefined' ? document.activeElement?.tagName?.toLowerCase() : '';
      const typingInside =
        featureOverlayEl &&
        document.activeElement &&
        featureOverlayEl.contains(document.activeElement) &&
        (activeTag === 'input' || activeTag === 'textarea');
      if (activeModal.kind === 'living_tv') {
        patchLivingTvModalDynamicDom();
      } else if (!typingInside) {
        renderActiveFeatureModal();
      }
    }
    syncFocusTickLoop();
  }

  function closeAnyOpenModal() {
    if (activeModal) closeFeatureModal();
    if (rolePickerState && rolePickerState.dismissable !== false) closeRolePicker();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    clearAllTimers();
    detachYoutubeMessageListener();
    setTvAudioDuck(false);
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onGlobalKeydown);
    }
    if (livingTvStageEl) {
      livingTvStageEl.remove();
      livingTvStageEl = null;
    }
    if (cinemaDimVeilEl) {
      cinemaDimVeilEl.remove();
      cinemaDimVeilEl = null;
    }
    if (featureOverlayEl) {
      featureOverlayEl.removeEventListener('click', onFeatureOverlayClick);
      featureOverlayEl.removeEventListener('submit', onFeatureOverlaySubmit);
      featureOverlayEl.removeEventListener('keydown', onFeatureOverlayKeydown);
      featureOverlayEl.removeEventListener('pointerdown', onFeaturePointerDown);
      featureOverlayEl.removeEventListener('pointerup', onFeaturePointerUp);
      featureOverlayEl.replaceChildren();
      if (featureOverlayOwned) {
        featureOverlayEl.remove();
      } else {
        featureOverlayEl.hidden = true;
      }
      featureOverlayEl = null;
    }
    if (roleOverlayEl) {
      roleOverlayEl.removeEventListener('click', onRoleOverlayClick);
      roleOverlayEl.removeEventListener('submit', onRoleOverlaySubmit);
      roleOverlayEl.removeEventListener('pointerdown', onRolePointerDown);
      roleOverlayEl.removeEventListener('pointerup', onRolePointerUp);
      roleOverlayEl.replaceChildren();
      if (roleOverlayOwned) {
        roleOverlayEl.remove();
      } else {
        roleOverlayEl.hidden = true;
      }
      roleOverlayEl = null;
    }
    activeModal = null;
    rolePickerState = null;
    previousFocusEl = null;
    completedFocusTokens.clear();
  }

  return {
    // Identity & Role Picker
    openRolePicker,
    closeRolePicker,
    openRoomIdentityModal,
    renderRoomIdentityCard: (stOverride, netOverride, opts) =>
      renderRoomIdentityCard(stOverride || getState(), netOverride || getNet(), { ...idCardUi, ...(opts || {}) }),
    renderRolePillHtml: (stOverride, netOverride) =>
      renderRolePillHtml(stOverride || getState(), netOverride || getNet()),
    handleIdentityCardAction,

    // 7-Room House Feature Modals & Quick Props
    openLivingTvModal,
    syncLivingTvStageOverlay,
    syncCinemaDimVeil,
    toggleLivingCinemaDim: toggleLivingCinemaDimAction,
    toggleFireplace,
    cycleBlanketColor,
    openDeskDesignerModal,
    openFocusTimerModal,
    openGardenPlotModal,
    openBouquetPickerModal,
    openCookingModal,
    eatCounterDish: handleEatCounterDish,
    openFridgeModal,
    openSpaTubModal,
    toggleBathCandles: toggleBathCandlesAction,
    openHouseMapModal,

    // Unified Action & Lifecycle API
    handleAction,
    handleRemoteEvent,
    tick,
    refreshIfOpen,
    closeAnyOpenModal,
    isModalOpen,
    getActiveModalKind,
    destroy,
  };
}
