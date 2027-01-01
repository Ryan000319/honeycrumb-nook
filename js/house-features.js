// Second Home v17.5: Full 7-Room House Interactive Features & Bulletproof Identity UI
// Modals & Overlays: Comic Role Picker, Room Identity Card, Synced YouTube Watch-Together Cinema,
// Dual-Desk Studio Designer, Co-Op Pomodoro Focus Timer, Garden Flower Nursery & Bouquets,
// Kitchen Stove & Couple's Fridge, Hinoki Spa Bath Bombs, and 2-Story Cutaway House Floorplan Map.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis, ZERO blur filters,
// ZERO shadow filters, 100% GPU-composited animations (transform/opacity only), #3B2820 comic style.

import * as Catalog from './catalog.js';
import {
  WEATHER_MODES,
  BAKERY_DRINK_MENU,
  KITCHEN_PANTRY_ITEMS,
} from './catalog.js';
import { ICONS, renderIcon as rawRenderIcon } from './icons.js';
import { renderChibiAvatar } from './art-avatars.js';
import { renderFlowerSvg, renderLivingBouquetSvg } from './art-house-rooms.js';
import { SHARED_EASEL_PALETTE } from './art-room-rich.js';
import { getLivingTvScreenRectFromLayout } from './room-layout.js';
import { sound as defaultSound } from './audio.js';
import {
  ALL_HOUSE_ROOM_IDS,
  LIGHTING_CYCLE,
  resolveAutoLighting,
  HOUSE_BLANKET_COLORS,
  HOUSE_NOTE_COLORS,
  HOUSE_DUCK_COLORS,
  OFFICE_DESK_SLOTS,
  ensureHouseState,
  ensureLivingHomeState,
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
  getActiveDestination,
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
  { id: 'ch_lofi',      videoId: 'lTRiuFIWV54', title: 'Lo-Fi Beats Radio',       tag: 'Chill',   color: '#FDE8ED' },
  { id: 'ch_fireplace', videoId: 'L_LUpnjgPso', title: 'Crackling Cabin Hearth',  tag: 'Warm',    color: '#FDE9E0' },
  { id: 'ch_jazz',      videoId: 'Dx5qFachd3A', title: 'Rainy Coffeehouse Jazz',  tag: 'Jazz',    color: '#E8F0FA' },
  { id: 'ch_cooking',   videoId: '4xDzrJKXOOY', title: 'Cozy Synth & Cafe Vibes', tag: 'Cafe',    color: '#FEF5D8' },
  { id: 'ch_catcafe',   videoId: 'tpiyEe_CqB4', title: 'Sleepy Cat Cafe',         tag: 'Cute',    color: '#EAF4E2' },
  { id: 'ch_walks',     videoId: 'eZe4Q_58UTU', title: 'Rainy Tokyo Walk',        tag: 'Travel',  color: '#F2ECFA' },
];

const CURATED_COZY_PICKS = [
  { videoId: 'lTRiuFIWV54', title: 'Lo-Fi Study Beats Mix',        channel: 'Lofi Girl',      duration: '1:01:14', color: '#E8E0F8' },
  { videoId: 'tpiyEe_CqB4', title: 'Sleepy Cat Cafe Kittens',      channel: 'Cute Pet Club',  duration: '15:20',   color: '#FDE8ED' },
  { videoId: 'L_LUpnjgPso', title: 'Crackling Cabin Hearth Fire',  channel: 'Cozy Hearth',    duration: '10:00:00', color: '#FDE9E0' },
  { videoId: 'Dx5qFachd3A', title: 'Rainy Coffeehouse Jazz',       channel: 'Cafe Music BGM', duration: 'LIVE',    color: '#E8F0FA' },
  { videoId: '4xDzrJKXOOY', title: 'Cozy Synth & Cafe Vibes',      channel: 'Lofi Girl',      duration: 'LIVE',    color: '#FEF5D8' },
  { videoId: 'eZe4Q_58UTU', title: 'Rainy Tokyo Golden Walk',      channel: 'Rambalac',       duration: '42:18',   color: '#EAF4E2' },
];

const TV_IDLE_QUICKSTARTS = [
  { videoId: 'lTRiuFIWV54', label: 'Lo-Fi Beats',  title: 'Lo-Fi Study Beats Mix',       color: '#E8E0F8' },
  { videoId: 'tpiyEe_CqB4', label: 'Cat Cafe',     title: 'Sleepy Cat Cafe Kittens',     color: '#FDE8ED' },
  { videoId: 'L_LUpnjgPso', label: 'Cabin Hearth', title: 'Crackling Cabin Hearth Fire', color: '#FDE9E0' },
];

const WALL_BAR_HIDE_MS = 3200;

function buildCozyThumbDataUri(title = 'Cozy Channel', bgHex = '#FDE8ED') {
  const safeBg = /^#[0-9A-Fa-f]{6}$/.test(String(bgHex || '')) ? bgHex : '#FDE8ED';
  const safeTitle = String(title || 'Cozy Channel')
    .replace(/[<>&"']/g, '')
    .replace(/[\u2013\u2014]/g, '-')
    .trim()
    .slice(0, 22);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">` +
    `<rect width="320" height="180" fill="${safeBg}"/>` +
    `<rect x="10" y="10" width="300" height="160" rx="14" fill="#FFFDF7" fill-opacity="0.58" stroke="#3B2820" stroke-width="3"/>` +
    `<circle cx="160" cy="78" r="28" fill="#FFF9EE" stroke="#3B2820" stroke-width="3"/>` +
    `<polygon points="152,65 152,91 174,78" fill="#E88765" stroke="#3B2820" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<text x="160" y="138" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-size="16" font-weight="700" fill="#3B2820">${safeTitle}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function resolveYtThumbUrl(videoId, rawThumb = '') {
  const vid = String(videoId || '').trim();
  const cleanRaw = String(rawThumb || '').trim();
  if (!vid) return buildCozyThumbDataUri();
  // Lofi Girl live stream mqdefault.jpg frequently returns 404; start at hqdefault.jpg
  if (vid === 'jfKfPfyJRdk' || cleanRaw.endsWith('/jfKfPfyJRdk/mqdefault.jpg')) {
    return `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg`;
  }
  if (cleanRaw) return cleanRaw;
  return `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/mqdefault.jpg`;
}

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

const LIGHTING_META = {
  day:    { id: 'day',    label: 'Day',    icon: 'sun',    bg: '#FEF5D8' },
  golden: { id: 'golden', label: 'Golden', icon: 'sunset', bg: '#FDE7CE' },
  dusk:   { id: 'dusk',   label: 'Dusk',   icon: 'sparkle', bg: '#EDE4FA' },
  night:  { id: 'night',  label: 'Night',  icon: 'moon',   bg: '#DDE6F8' },
};

const WEATHER_ICON_MAP = {
  clear:  'sun',
  rain:   'wateringCan',
  autumn: 'flowerBloom',
  snow:   'sparkle',
  breeze: 'windowView',
};

const MAIL_SEAL_SWATCHES = [
  { id: 'rose',     label: 'Blush',    hex: '#E85A72', bg: '#FDE8ED' },
  { id: 'gold',     label: 'Butter',   hex: '#E8B23C', bg: '#FEF5D8' },
  { id: 'sage',     label: 'Sage',     hex: '#66AE78', bg: '#EAF4E2' },
  { id: 'lavender', label: 'Lavender', hex: '#9B7AE0', bg: '#F2ECFA' },
];

const MAIL_SEAL_LOOKUP = {
  rose:     { label: 'Blush',    hex: '#E85A72', bg: '#FDE8ED' },
  blush:    { label: 'Blush',    hex: '#E85A72', bg: '#FDE8ED' },
  gold:     { label: 'Butter',   hex: '#E8B23C', bg: '#FEF5D8' },
  butter:   { label: 'Butter',   hex: '#E8B23C', bg: '#FEF5D8' },
  sage:     { label: 'Sage',     hex: '#66AE78', bg: '#EAF4E2' },
  lavender: { label: 'Lavender', hex: '#9B7AE0', bg: '#F2ECFA' },
  berry:    { label: 'Berry',    hex: '#C84E68', bg: '#FADAE2' },
};

const MAIL_TIMING_OPTIONS = [
  { id: 'now',          label: 'Now' },
  { id: 'next_visit',   label: 'Next Visit' },
  { id: 'tomorrow_8am', label: 'Tomorrow 8 AM' },
];

const MAIL_GIFT_OPTIONS = [0, 10, 25];

const EASEL_PALETTE_LABELS = [
  'Cream Paper',
  'Espresso Ink',
  'Blush Rose',
  'Honey Apricot',
  'Buttercup Sun',
  'Meadow Sage',
  'Ghibli Sky',
  'Twilight Lavender',
];

const POLAROID_FRAME_SLOTS = [
  { idx: 0, place: 'Bakery Twine' },
  { idx: 1, place: 'Living Wall' },
  { idx: 2, place: 'Office Desk' },
];

const POLAROID_CARD_THEMES = {
  bakery:  { sky: '#FCE0B6', hill: '#E89B5C', accent: '#E85A72' },
  living:  { sky: '#FAD2BE', hill: '#C96E58', accent: '#FFE07A' },
  kitchen: { sky: '#FFF2B8', hill: '#8BC284', accent: '#E86E7F' },
  office:  { sky: '#CFE8FA', hill: '#7BB68A', accent: '#FFB464' },
  garden:  { sky: '#BDE8FA', hill: '#6EBD72', accent: '#FF9EC2' },
  loft:    { sky: '#38427C', hill: '#6E60A8', accent: '#FFE68A' },
  bath:    { sky: '#FFDCE8', hill: '#A4D4BA', accent: '#FFFDF7' },
};

const FALLBACK_WEATHER_MODES = [
  { id: 'clear', label: 'Clear' },
  { id: 'rain', label: 'Rain' },
  { id: 'autumn', label: 'Autumn' },
  { id: 'snow', label: 'Snow' },
  { id: 'breeze', label: 'Breeze' },
];

const FALLBACK_BAKERY_DRINKS = [
  { id: 'honey_latte',  label: 'Honey Latte',  color: '#E8B872', accent: '#FFF3CC', pastry: 'croissant', coins: 0 },
  { id: 'matcha_cloud', label: 'Matcha Cloud', color: '#9AC885', accent: '#F2FAEC', pastry: 'mochi',     coins: 0 },
  { id: 'rose_cocoa',   label: 'Rose Cocoa',   color: '#D9899A', accent: '#FCE8EE', pastry: 'macaron',   coins: 0 },
  { id: 'peach_tea',    label: 'Peach Tea',    color: '#F3B082', accent: '#FFF1E3', pastry: 'tart',      coins: 0 },
];

const FALLBACK_PANTRY_ITEMS = [
  { id: 'berries', label: 'Berries', source: 'Garden',     color: '#E06C88' },
  { id: 'honey',   label: 'Honey',   source: 'Apiary',     color: '#F2B84B' },
  { id: 'matcha',  label: 'Matcha',  source: 'Tea Tin',    color: '#7BB661' },
  { id: 'flour',   label: 'Flour',   source: 'Bakery',     color: '#F3E6CE' },
  { id: 'herbs',   label: 'Herbs',   source: 'Window Box', color: '#6DA47D' },
  { id: 'cream',   label: 'Cream',   source: 'Icebox',     color: '#FFF8EC' },
];

const MAX_LOFT_WISHES = 12;
const BAKERY_CARRY_DURATION_MS = 10 * 60 * 1000;
const WEATHER_FETCH_TIMEOUT_MS = 6000;
const VALID_WEATHER_SET = new Set(['clear', 'rain', 'autumn', 'snow', 'breeze']);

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

function localTodayStr(ms = Date.now()) {
  const d = new Date(Number.isFinite(Number(ms)) ? Number(ms) : Date.now());
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function cleanShortText(raw, maxLen = 80) {
  return String(raw ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function getWeatherModesList() {
  return Array.isArray(WEATHER_MODES) && WEATHER_MODES.length > 0
    ? WEATHER_MODES
    : FALLBACK_WEATHER_MODES;
}

function getBakeryDrinkList() {
  return Array.isArray(BAKERY_DRINK_MENU) && BAKERY_DRINK_MENU.length > 0
    ? BAKERY_DRINK_MENU
    : FALLBACK_BAKERY_DRINKS;
}

function getKitchenPantryList() {
  return Array.isArray(KITCHEN_PANTRY_ITEMS) && KITCHEN_PANTRY_ITEMS.length > 0
    ? KITCHEN_PANTRY_ITEMS
    : FALLBACK_PANTRY_ITEMS;
}

function getEaselPalette() {
  return Array.isArray(SHARED_EASEL_PALETTE) && SHARED_EASEL_PALETTE.length > 0
    ? SHARED_EASEL_PALETTE
    : ['#FFFDF5', '#3B2820', '#F27D92', '#FFB464', '#FFE272', '#7BC67E', '#7CC4F2', '#B89AF4'];
}

function normalizeEaselPixels(raw) {
  const paletteLen = getEaselPalette().length;
  const src = typeof raw === 'string' ? raw : '';
  const out = new Array(256);
  for (let i = 0; i < 256; i += 1) {
    const ch = i < src.length ? src[i] : '0';
    const parsed = ch === '.' ? 0 : parseInt(ch, 16);
    const idx = Number.isFinite(parsed) && parsed >= 0 ? parsed % paletteLen : 0;
    out[i] = idx.toString(16);
  }
  return out.join('');
}

function formatLetterTime(ts) {
  const n = Number(ts || 0);
  if (!Number.isFinite(n) || n <= 0) return 'Just now';
  try {
    const d = new Date(n);
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] || 'Day';
    return `${mon} ${d.getDate()}`;
  } catch {
    return 'Today';
  }
}

function computeMailDeliverAt(timing, now = Date.now()) {
  if (timing === 'next_visit') {
    return now + 15 * 60 * 1000;
  }
  if (timing === 'tomorrow_8am') {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    d.setHours(8, 0, 0, 0);
    return d.getTime();
  }
  return 0;
}

function capitalizeWord(str) {
  const s = String(str || '').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function renderDrinkMugSvg(drink) {
  const color = drink?.color || '#E8B872';
  const accent = drink?.accent || '#FFF3CC';
  return `
    <svg width="52" height="46" viewBox="0 0 56 50" aria-hidden="true">
      <g class="hf-steam-float">
        <path d="M18 13 Q16 8 19 4 M27 11 Q25 6 28 2" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
      </g>
      <rect x="10" y="18" width="24" height="22" rx="6" fill="${color}" stroke="${INK}" stroke-width="2.1"/>
      <path d="M34 22 C40 22 40 34 34 34" fill="none" stroke="${INK}" stroke-width="2.1"/>
      <ellipse cx="22" cy="19" rx="10" ry="3.2" fill="${accent}" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="44" cy="36" rx="9" ry="5" fill="#F4C47C" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="44" cy="34" r="2.2" fill="#E87A88"/>
    </svg>
  `;
}

function renderMiniPolaroidThumbSvg(entry) {
  const roomId = entry?.roomId || 'bakery';
  const lighting = entry?.lighting || 'day';
  const theme = POLAROID_CARD_THEMES[roomId] || POLAROID_CARD_THEMES.bakery;
  const isDark = lighting === 'night' || lighting === 'dusk' || roomId === 'loft';
  const sky = isDark && roomId !== 'loft' ? '#3E4A84' : theme.sky;
  const sun = isDark ? '#FFE892' : theme.accent;
  return `
    <svg width="58" height="62" viewBox="0 0 58 62" aria-hidden="true">
      <rect x="2" y="2" width="54" height="58" rx="6" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
      <rect x="7" y="7" width="44" height="36" rx="3" fill="${sky}" stroke="${INK}" stroke-width="1.6"/>
      <path d="M7 33 Q22 22 36 31 L51 25 L51 43 L7 43 Z" fill="${theme.hill}"/>
      <circle cx="38" cy="17" r="5" fill="${sun}"/>
      <circle cx="19" cy="34" r="4" fill="#FFE6D4" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="29" cy="34" r="4" fill="#FFE6D4" stroke="${INK}" stroke-width="1.2"/>
      <line x1="16" y1="51" x2="42" y2="51" stroke="#C8B49A" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;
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
  const pbPendingCount = Math.max(0, Number(state?.livingHome?.photobooth?.pendingCount || 0));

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
          <rect x="${rm.x + 14}" y="${rm.y + 42}" width="50" height="32" rx="5" fill="#DDA974" stroke="${INK}" stroke-width="1.8"/>
          <rect x="${rm.x + 26}" y="${rm.y + 28}" width="24" height="16" rx="3" fill="#B8DCF2" stroke="${INK}" stroke-width="1.5"/>
          <rect x="${rm.x + 96}" y="${rm.y + 42}" width="46" height="32" rx="5" fill="#FFF6E5" stroke="${INK}" stroke-width="1.8"/>
          <rect x="${rm.x + 107}" y="${rm.y + 30}" width="24" height="14" rx="3" fill="#F6DCE4" stroke="${INK}" stroke-width="1.5"/>
          <!-- Mini wooden Studio Photo Booth cabinet in Home Office -->
          <rect x="${rm.x + 150}" y="${rm.y + 30}" width="24" height="44" rx="4" fill="#B87A4B" stroke="${INK}" stroke-width="1.7"/>
          <rect x="${rm.x + 153}" y="${rm.y + 35}" width="18" height="13" rx="2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.3"/>
          <circle cx="${rm.x + 162}" cy="${rm.y + 41.5}" r="3.2" fill="#7FA8B8" stroke="${INK}" stroke-width="1.2"/>
          <rect x="${rm.x + 154}" y="${rm.y + 51}" width="16" height="19" rx="2" fill="#E87A88" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="${rm.x + 80}" cy="${rm.y + 36}" r="11" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8"/>
          <path d="M${rm.x + 80} ${rm.y + 36} L${rm.x + 80} ${rm.y + 29.5} M${rm.x + 80} ${rm.y + 36} L${rm.x + 84.5} ${rm.y + 38.8}" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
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
          <text${rm.id === 'office' && focusLive ? ' id="hf-map-focus-countdown" data-hf-map-countdown="office"' : ''} x="${rm.x + rm.w - 38}" y="${rm.y + rm.h - 12.2}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="8" font-weight="700" fill="${INK}">${esc(act.label)}</text>
        ` : ''}
        ${rm.id === 'office' ? `
          <g class="hf-map-pb-badge" data-action="open-photo-booth" data-pb-room="office" role="button" tabindex="0" aria-label="Open Studio Photo Booth in Couple Studio" style="cursor:pointer;">
            <rect x="${rm.x + rm.w - 86}" y="${rm.y + (act ? rm.h - 44 : rm.h - 24)}" width="78" height="17" rx="8.5" fill="#FDE8ED" stroke="${INK}" stroke-width="1.6"/>
            <circle cx="${rm.x + rm.w - 75}" cy="${rm.y + (act ? rm.h - 35.5 : rm.h - 15.5)}" r="4.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.3"/>
            <circle cx="${rm.x + rm.w - 75}" cy="${rm.y + (act ? rm.h - 35.5 : rm.h - 15.5)}" r="1.7" fill="#E87A88"/>
            <text x="${rm.x + rm.w - 41}" y="${rm.y + (act ? rm.h - 32.3 : rm.h - 12.3)}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="7.6" font-weight="700" fill="${INK}">PHOTO BOOTH</text>
            ${pbPendingCount > 0 ? `<circle cx="${rm.x + rm.w - 10}" cy="${rm.y + (act ? rm.h - 42 : rm.h - 22)}" r="4" fill="#E85A72" stroke="${INK}" stroke-width="1.2"/>` : ''}
          </g>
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
        box-shadow: 4px 5px 0 #3B2820, inset 0 0 0 3px #FFFDF8, inset 0 0 0 4.5px rgba(74, 53, 42, 0.14);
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
        border-radius: 10px;
        border: 2px solid #3B2820;
        background: #FFF9EE;
        color: #3B2820;
        font-family: var(--font-display, 'Fredoka', 'Nunito', sans-serif);
        font-size: 12.5px;
        font-weight: 700;
        box-shadow: 0 3px 0 #3B2820, inset 0 1.5px 0 rgba(255, 255, 255, 0.55);
        cursor: pointer;
        transition: transform 0.1s ease;
        white-space: nowrap;
      }
      .hf-btn:active:not(:disabled) {
        transform: translate3d(0, 2px, 0);
        box-shadow: 0 1px 0 #3B2820, inset 0 1px 0 rgba(255, 255, 255, 0.4);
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

      /* Cinema Floating Reactions Layer (shared across Wall, Theater & Modal Portal) */
      .hf-tv-react-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 4;
      }
      .hf-tv-react-float {
        position: absolute;
        bottom: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        box-shadow: 2px 3px 0 #3B2820;
        will-change: transform, opacity;
        animation: hf-tv-react-float 1.55s ease-out forwards;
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

      /* v26 Living-Home Cozy Ritual Modals */
      .hf-ritual-section {
        display: flex;
        flex-direction: column;
        gap: 9px;
        padding: 11px 12px;
        border-radius: 16px;
        border: 2px solid #3B2820;
        background: #FFF9EE;
        box-shadow: 2px 3px 0 #3B2820;
        contain: layout style;
      }
      .hf-ritual-section--sky { background: #F1F7FD; }
      .hf-ritual-section--lavender { background: #F6F1FC; }
      .hf-ritual-section--rose { background: #FFF2F5; }
      .hf-ritual-section--matcha { background: #F2F9EC; }
      .hf-ritual-section--cream { background: #FFFDF5; }

      .hf-pill-row {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        align-items: center;
      }
      .hf-city-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .hf-wish-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-height: 156px;
        overflow-y: auto;
        overscroll-behavior: contain;
      }
      .hf-wish-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 12px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        font-size: 12.5px;
        font-weight: 700;
      }
      .hf-letter-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 210px;
        overflow-y: auto;
        overscroll-behavior: contain;
      }
      .hf-letter-card {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 11px 12px;
        border-radius: 16px;
        border: 2px solid #3B2820;
        background: #FFFDF3;
        box-shadow: 2px 3px 0 #3B2820;
        contain: layout style;
      }
      .hf-letter-card.is-unread {
        background: #FEF6E0;
      }
      .hf-letter-body {
        font-size: 13px;
        font-weight: 700;
        line-height: 1.42;
        color: #4A3227;
        word-break: break-word;
      }
      .hf-wax-seal {
        display: inline-block;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid #3B2820;
        flex-shrink: 0;
        box-shadow: 1px 1.5px 0 #3B2820;
      }
      .hf-textarea {
        width: 100%;
        min-width: 0;
        min-height: 62px;
        padding: 8px 11px;
        border-radius: 12px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        color: #3B2820;
        font-family: var(--font-body, 'Nunito', sans-serif);
        font-size: 14px;
        font-weight: 700;
        resize: vertical;
      }
      .hf-textarea:focus {
        outline: 2.5px solid #E88765;
        outline-offset: 1px;
      }
      .hf-drink-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
      }
      .hf-drink-card {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
        padding: 11px;
        border-radius: 16px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        box-shadow: 2px 3px 0 #3B2820;
        contain: layout style;
      }
      .hf-drink-card.is-active {
        background: #FEF5D8;
        box-shadow: 2px 3px 0 #3B2820, 0 0 0 2.5px #E88765;
      }
      .hf-pantry-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .hf-pantry-card {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 9px 10px;
        border-radius: 14px;
        border: 2px solid #3B2820;
        background: #FFFDF7;
        box-shadow: 2px 2.5px 0 #3B2820;
        contain: layout style;
      }

      /* Shared 16x16 Gouache Studio Easel */
      .easel-grid {
        display: grid;
        grid-template-columns: repeat(16, 1fr);
        width: min(304px, 100%);
        aspect-ratio: 1 / 1;
        margin: 0 auto;
        border: 2.5px solid #3B2820;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 3px 4px 0 #3B2820;
        background: #FFFDF5;
        touch-action: none;
        user-select: none;
      }
      .easel-cell {
        appearance: none;
        border: 0.5px solid rgba(59, 40, 32, 0.11);
        padding: 0;
        margin: 0;
        cursor: crosshair;
        display: block;
        width: 100%;
        height: 100%;
      }
      .easel-palette {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
      }
      .easel-swatch {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid #3B2820;
        box-shadow: 2px 2px 0 #3B2820;
        cursor: pointer;
        transition: transform 0.1s ease;
      }
      .easel-swatch.is-selected {
        transform: scale(1.14);
        box-shadow: 2px 2px 0 #3B2820, 0 0 0 3px #E88765;
      }

      /* Living Wall Polaroids Picker */
      .hf-polaroid-slots {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .hf-polaroid-slot {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: 5px;
        padding: 8px;
        border-radius: 14px;
        border: 2px dashed #8C6E58;
        background: #FFF9EE;
        text-align: center;
        min-height: 92px;
      }
      .hf-polaroid-slot.is-filled {
        border-style: solid;
        border-color: #3B2820;
        background: #FFFDF7;
        box-shadow: 2px 2.5px 0 #3B2820;
      }
      .hf-polaroid-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
        gap: 9px;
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
        .hf-city-grid {
          grid-template-columns: 1fr;
        }
        .hf-pantry-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .hf-polaroid-slots {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
        }
      }
      @media (max-height: 440px) {
        .hf-overlay,
        #role-picker-overlay,
        #house-feature-overlay {
          padding: 8px 10px;
        }
        .hf-modal-card {
          padding: 10px 12px;
          gap: 8px;
          border-radius: 18px;
        }
        .easel-grid {
          width: min(204px, 100%);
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
          <span>${isHost ? `${esc(displayName)}'s Key (Homeowner)` : `${esc(displayName)}'s Key`}</span>
        </span>
        <span style="display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:800;">
          <span class="hf-status-dot ${net?.partnerOnline ? 'is-online' : ''}" aria-hidden="true"></span>
          <span>${net?.partnerOnline ? 'Partner online' : 'Partner offline'}</span>
        </span>
      </div>

      <div class="hf-id-row">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:12px; font-weight:800; color:#6E4F40;">Our Door Key</span>
          <span class="hf-id-code">${esc(roomCode)}</span>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="hf-btn hf-btn--sm" data-hf-id-action="copy-room-code">Copy Key</button>
          <button type="button" class="hf-btn hf-btn--sm hf-btn--rose" data-action="copy-invite">Invite Link</button>
        </div>
      </div>

      ${hostPinSection}

      <div class="hf-id-row" style="justify-content:flex-start;">
        <button type="button" class="hf-btn hf-btn--sm hf-btn--sky" data-action="open-role-picker">
          ${icon('switchRole', 14)}
          <span>Swap Seats</span>
        </button>
      </div>
    </div>
  `;
}

/* ============================================================================
   5b. Standalone v26 Living-Home Cozy Ritual Modal Builders
   ============================================================================ */

export function renderSkyWeatherModalHtml(state, ui = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const lh = ensureLivingHomeState(safeState);
  const wx = lh.weather;
  const myRole = ui.myRole === 'her' ? 'her' : (safeState.activePov === 'her' ? 'her' : 'you');
  const partnerRole = myRole === 'her' ? 'you' : 'her';
  const myName = getPartnerDisplayName(safeState, myRole) || (myRole === 'you' ? 'Host' : 'Partner');
  const partnerName = getPartnerDisplayName(safeState, partnerRole) || (partnerRole === 'you' ? 'Host' : 'Partner');
  const autoLighting = Boolean(safeState.autoLighting);
  const activeLighting = LIGHTING_CYCLE.includes(safeState.lighting) ? safeState.lighting : 'day';
  const weatherMode = wx.mode === 'manual' ? 'manual' : 'auto';
  const manualWeather = VALID_WEATHER_SET.has(wx.manual) ? wx.manual : 'clear';
  const weatherModes = getWeatherModesList();
  const youCache = wx.cache?.you || null;
  const herCache = wx.cache?.her || null;
  const loading = Boolean(ui.weatherLoading);
  const statusMsg = cleanShortText(ui.weatherStatus || '', 110);

  let splitNoteHtml = '';
  if (youCache && herCache && youCache.city && herCache.city) {
    const splitText = `${youCache.label} in ${youCache.city}, ${herCache.label} in ${herCache.city}`;
    splitNoteHtml = `
      <div class="hf-banner hf-banner--sky" data-hf-weather-split="1">
        <span style="display:inline-flex; align-items:center; gap:6px;">
          ${icon('windowView', 16)}
          <span>${esc(splitText)}</span>
        </span>
        <span class="hf-pill hf-pill--butter">${Number(youCache.tempC ?? 21)}C / ${Number(herCache.tempC ?? 21)}C</span>
      </div>
    `;
  } else if (youCache && youCache.city) {
    splitNoteHtml = `
      <div class="hf-banner hf-banner--sky" data-hf-weather-split="1">
        <span>${esc(youCache.label)} in ${esc(youCache.city)} (${Number(youCache.tempC ?? 21)}C)</span>
      </div>
    `;
  } else if (herCache && herCache.city) {
    splitNoteHtml = `
      <div class="hf-banner hf-banner--sky" data-hf-weather-split="1">
        <span>${esc(herCache.label)} in ${esc(herCache.city)} (${Number(herCache.tempC ?? 21)}C)</span>
      </div>
    `;
  }

  return `
    <div class="hf-modal-card hf-modal-card--wide">
      <div class="hf-head hf-head--sky">
        <div class="hf-head-title-wrap">
          ${icon(LIGHTING_META[activeLighting]?.icon || 'sun', 22)}
          <div>
            <h2 id="hf-modal-heading" class="hf-title">Sky &amp; Weather Window</h2>
            <p class="hf-sub">Set your room daylight, sync with your clock, or share skies across cities.</p>
          </div>
        </div>
        <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Sky and Weather">${icon('close', 16)}</button>
      </div>

      ${splitNoteHtml}

      <!-- Time of Day / Lighting Section -->
      <div class="hf-ritual-section">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div>
            <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px;">Room Lighting</strong>
            <div style="font-size:11.5px; font-weight:700; color:#6E4F40;">
              ${autoLighting ? `Following local clock (${esc(LIGHTING_META[activeLighting]?.label || 'Day')})` : 'Manual mood selected'}
            </div>
          </div>
          <button
            type="button"
            class="hf-btn hf-btn--sm ${autoLighting ? 'hf-btn--matcha' : ''}"
            data-hf-action="sky-toggle-auto-light"
            aria-pressed="${autoLighting}"
          >
            ${icon('focusClock', 14)}
            <span>Auto Local Time: ${autoLighting ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div class="hf-pill-row" role="group" aria-label="Room lighting modes">
          ${LIGHTING_CYCLE.map((modeId) => {
            const meta = LIGHTING_META[modeId] || { id: modeId, label: capitalizeWord(modeId), icon: 'sun', bg: '#FFF9EE' };
            const active = activeLighting === modeId;
            return `
              <button
                type="button"
                class="hf-btn hf-btn--sm ${active ? 'hf-btn--butter' : ''}"
                data-hf-action="sky-set-lighting"
                data-lighting="${esc(modeId)}"
                aria-pressed="${active}"
              >
                ${icon(meta.icon, 14)}
                <span>${esc(meta.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Weather Section -->
      <div class="hf-ritual-section hf-ritual-section--sky">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px;">Window Weather</strong>
          <div class="hf-pill-row" role="group" aria-label="Weather source">
            <button
              type="button"
              class="hf-btn hf-btn--sm ${weatherMode === 'auto' ? 'hf-btn--sky' : ''}"
              data-hf-action="sky-weather-mode"
              data-mode="auto"
              aria-pressed="${weatherMode === 'auto'}"
            >Auto City</button>
            <button
              type="button"
              class="hf-btn hf-btn--sm ${weatherMode === 'manual' ? 'hf-btn--butter' : ''}"
              data-hf-action="sky-weather-mode"
              data-mode="manual"
              aria-pressed="${weatherMode === 'manual'}"
            >Manual</button>
          </div>
        </div>

        <div class="hf-pill-row" role="group" aria-label="Manual weather moods">
          ${weatherModes.map((wm) => {
            const active = weatherMode === 'manual' && manualWeather === wm.id;
            const wmIcon = WEATHER_ICON_MAP[wm.id] || 'sparkle';
            return `
              <button
                type="button"
                class="hf-btn hf-btn--sm ${active ? 'hf-btn--primary' : ''}"
                data-hf-action="sky-set-weather"
                data-weather="${esc(wm.id)}"
                aria-pressed="${active}"
              >
                ${icon(wmIcon, 14)}
                <span>${esc(wm.label)}</span>
              </button>
            `;
          }).join('')}
        </div>

        <form data-hf-form="sky-weather-cities" style="display:flex; flex-direction:column; gap:8px; margin-top:2px;">
          <div class="hf-city-grid">
            <div>
              <label class="hf-label" for="hf-sky-your-city">Your City (${esc(myName)})</label>
              <input
                id="hf-sky-your-city"
                name="yourCity"
                class="hf-input"
                type="text"
                maxlength="48"
                placeholder="e.g. Toronto"
                value="${esc(wx.cities?.[myRole] || '')}"
                autocomplete="off"
              >
            </div>
            <div>
              <label class="hf-label" for="hf-sky-partner-city">Partner City (${esc(partnerName)})</label>
              <input
                id="hf-sky-partner-city"
                name="partnerCity"
                class="hf-input"
                type="text"
                maxlength="48"
                placeholder="e.g. Vancouver"
                value="${esc(wx.cities?.[partnerRole] || '')}"
                autocomplete="off"
              >
            </div>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <span style="font-size:11.5px; font-weight:700; color:#5C4134;">
              ${statusMsg ? esc(statusMsg) : 'Optional cities sync your real skies together.'}
            </span>
            <button type="submit" class="hf-btn hf-btn--primary" ${loading ? 'disabled' : ''}>
              ${icon('windowView', 15)}
              <span>${loading ? 'Checking...' : 'Check Weather'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function renderLoftSleepModalHtml(state, ui = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const lh = ensureLivingHomeState(safeState);
  const loft = lh.loft;
  const now = Number.isFinite(Number(ui.now)) ? Number(ui.now) : Date.now();
  const today = localTodayStr(now);
  const myWho = ui.myRole === 'her' ? 'her' : (safeState.activePov === 'her' ? 'her' : 'you');
  const partnerWho = myWho === 'her' ? 'you' : 'her';
  const partnerName = getPartnerDisplayName(safeState, partnerWho) || (partnerWho === 'you' ? 'Host' : 'Partner');
  const mode = ui.mode === 'wish' ? 'wish' : 'bed';

  const mySleeping = Boolean(loft.sleeping?.[myWho]);
  const partnerSleeping = Boolean(loft.sleeping?.[partnerWho]);
  const bedMadeToday = loft.bedMadeDate === today;
  const incomingNote = cleanShortText(loft.wakeupNotes?.[myWho] || '', 120);
  const outgoingNote = cleanShortText(loft.wakeupNotes?.[partnerWho] || '', 80);
  const wishes = Array.isArray(loft.wishes) ? loft.wishes.slice(0, MAX_LOFT_WISHES) : [];

  return `
    <div class="hf-modal-card hf-modal-card--wide">
      <div class="hf-head hf-head--lavender">
        <div class="hf-head-title-wrap">
          ${icon('moon', 22)}
          <div>
            <h2 id="hf-modal-heading" class="hf-title">Up in the Loft</h2>
            <p class="hf-sub">Tuck in under the skylight, smooth the cloud quilt, or wish on a shooting star.</p>
          </div>
        </div>
        <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Loft Rituals">${icon('close', 16)}</button>
      </div>

      ${incomingNote ? `
        <div class="hf-banner hf-banner--rose">
          <span style="display:inline-flex; align-items:center; gap:6px;">
            ${icon('notes', 15)}
            <span>Morning Note from ${esc(partnerName)}: &quot;${esc(incomingNote)}&quot;</span>
          </span>
        </div>
      ` : ''}

      ${partnerSleeping ? `
        <div class="hf-banner hf-banner--lavender">
          <span>${esc(partnerName)} is tucked in and sleeping softly on the cloud bed.</span>
          <span class="hf-pill hf-pill--rose">${icon('heart', 12)}<span>Asleep</span></span>
        </div>
      ` : ''}

      <!-- Bedtime & Morning Ritual Buttons -->
      <div class="hf-ritual-section hf-ritual-section--lavender">
        <div class="hf-pill-row">
          <button
            type="button"
            class="hf-btn ${mySleeping ? 'hf-btn--lavender' : 'hf-btn--primary'}"
            data-hf-action="loft-toggle-sleep"
            aria-pressed="${mySleeping}"
          >
            ${icon(mySleeping ? 'sun' : 'moon', 15)}
            <span>${mySleeping ? 'Wake Up Gently' : 'Crawl Under the Covers'}</span>
          </button>

          <button
            type="button"
            class="hf-btn hf-btn--rose"
            data-hf-action="loft-tuck-in"
          >
            ${icon('cheekKiss', 15)}
            <span>Tuck In &amp; Kiss Forehead</span>
          </button>

          <button
            type="button"
            class="hf-btn ${bedMadeToday ? 'hf-btn--matcha' : 'hf-btn--butter'}"
            data-hf-action="loft-make-bed"
            ${bedMadeToday ? 'disabled' : ''}
          >
            ${icon(bedMadeToday ? 'check' : 'pillow', 15)}
            <span>${bedMadeToday ? 'Bed Made Today' : 'Smooth the Quilt (+5c)'}</span>
          </button>
        </div>
      </div>

      <!-- Morning Wake-Up Note -->
      <form class="hf-ritual-section" data-hf-form="loft-wakeup-note">
        <label class="hf-label" for="hf-loft-wakeup-input">Morning Wake-Up Note for ${esc(partnerName)} (max 80 chars)</label>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <input
            id="hf-loft-wakeup-input"
            name="note"
            class="hf-input"
            style="flex:1; min-width:180px;"
            type="text"
            maxlength="80"
            placeholder="Coffee is warm downstairs, sleepyhead!"
            value="${esc(outgoingNote)}"
            autocomplete="off"
          >
          <button type="submit" class="hf-btn hf-btn--butter">
            ${icon('notes', 14)}
            <span>Leave on Nightstand</span>
          </button>
        </div>
      </form>

      <!-- Skylight Shooting-Star Wish Jar -->
      <div class="hf-ritual-section hf-ritual-section--sky" style="${mode === 'wish' ? 'box-shadow:2px 3px 0 #3B2820, 0 0 0 2.5px #9B7AE0;' : ''}">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px; display:inline-flex; align-items:center; gap:6px;">
            ${icon('jarStar', 16)}
            <span>Skylight Shooting-Star Wish Jar (${wishes.length}/${MAX_LOFT_WISHES})</span>
          </strong>
        </div>

        <form data-hf-form="loft-wish-add" style="display:flex; gap:7px; flex-wrap:wrap;">
          <input
            id="hf-loft-wish-input"
            name="wish"
            class="hf-input"
            style="flex:1; min-width:180px;"
            type="text"
            maxlength="100"
            placeholder="Make a quiet skylight wish together..."
            autocomplete="off"
            ${mode === 'wish' ? 'autofocus' : ''}
            required
          >
          <button type="submit" class="hf-btn hf-btn--lavender">
            ${icon('sparkle', 14)}
            <span>Drop Wish</span>
          </button>
        </form>

        ${wishes.length > 0 ? `
          <div class="hf-wish-list">
            ${wishes.map((w) => {
              const wText = typeof w === 'string' ? w : String(w?.text || '');
              const wBy = typeof w === 'object' && w?.by ? getPartnerDisplayName(safeState, w.by) : 'Us';
              if (!wText) return '';
              return `
                <div class="hf-wish-row">
                  <span style="display:inline-flex; align-items:center; gap:6px; min-width:0;">
                    ${icon('star', 13)}
                    <span style="word-break:break-word;">${esc(wText)}</span>
                  </span>
                  <span class="hf-pill hf-pill--lavender">${esc(wBy)}</span>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div style="font-size:12px; font-weight:700; color:#6E4F40;">No wishes in the skylight jar yet. Add your first shooting-star wish above!</div>
        `}
      </div>
    </div>
  `;
}

export function renderMailSlotModalHtml(state, ui = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const lh = ensureLivingHomeState(safeState);
  const now = Number.isFinite(Number(ui.now)) ? Number(ui.now) : Date.now();
  const mailList = Array.isArray(lh.mail) ? lh.mail : [];
  const arrived = mailList
    .filter((m) => m && (!m.deliverAt || Number(m.deliverAt) <= now))
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  const pendingCount = mailList.filter((m) => m && Number(m.deliverAt || 0) > now).length;
  const unreadCount = arrived.filter((m) => !m.openedAt).length;

  const selectedSeal = MAIL_SEAL_SWATCHES.some((s) => s.id === ui.sealColor) ? ui.sealColor : 'rose';
  const selectedTiming = MAIL_TIMING_OPTIONS.some((t) => t.id === ui.timing) ? ui.timing : 'now';
  const selectedGift = MAIL_GIFT_OPTIONS.includes(Number(ui.giftCoins)) ? Number(ui.giftCoins) : 0;
  const draftTitle = String(ui.draftTitle || '');
  const draftBody = String(ui.draftBody || '');

  return `
    <div class="hf-modal-card hf-modal-card--wide">
      <div class="hf-head hf-head--rose">
        <div class="hf-head-title-wrap">
          ${icon('send', 22)}
          <div>
            <h2 id="hf-modal-heading" class="hf-title">Letters by the Door</h2>
            <p class="hf-sub">Warm wax-sealed letters tucked right through the Bakery Dutch door.</p>
          </div>
        </div>
        <div class="hf-head-actions">
          <span class="hf-pill hf-pill--butter">${icon('coin', 14)}<span>${Number(safeState.coins || 0)}</span></span>
          <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Mail Slot">${icon('close', 16)}</button>
        </div>
      </div>

      ${pendingCount > 0 ? `
        <div class="hf-banner hf-banner--sky">
          <span>${pendingCount} sealed ${pendingCount === 1 ? 'letter is' : 'letters are'} scheduled and on the way!</span>
        </div>
      ` : ''}

      <!-- Arrived Letters -->
      <div class="hf-ritual-section hf-ritual-section--cream">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px;">In the Basket (${arrived.length})</strong>
          ${unreadCount > 0 ? `<span class="hf-pill hf-pill--rose">${unreadCount} New</span>` : '<span class="hf-pill hf-pill--matcha">All Read</span>'}
        </div>

        ${arrived.length > 0 ? `
          <div class="hf-letter-list">
            ${arrived.slice(0, 12).map((m) => {
              const seal = MAIL_SEAL_LOOKUP[m.sealColor] || MAIL_SEAL_LOOKUP.rose;
              const senderName = getPartnerDisplayName(safeState, m.from || 'you');
              const isOpened = Boolean(m.openedAt);
              const gift = Math.max(0, Number(m.giftCoins || 0));
              return `
                <div class="hf-letter-card ${isOpened ? '' : 'is-unread'}">
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <div style="display:flex; align-items:center; gap:7px; min-width:0;">
                      <span class="hf-wax-seal" style="background:${seal.hex};" aria-hidden="true"></span>
                      <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px;">${esc(m.title || 'Cozy Letter')}</strong>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                      ${gift > 0 ? `<span class="hf-pill hf-pill--butter">${icon('coin', 12)}<span>${isOpened ? `${gift}c claimed` : `+${gift}c gift`}</span></span>` : ''}
                      <span style="font-size:11px; font-weight:800; color:#6E4F40;">From ${esc(senderName)} &middot; ${esc(formatLetterTime(m.createdAt))}</span>
                    </div>
                  </div>
                  ${isOpened ? `
                    <div class="hf-letter-body">${esc(m.body)}</div>
                  ` : `
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                      <span style="font-size:12px; font-weight:700; color:#6E4F40;">Sealed with ${esc(seal.label.toLowerCase())} wax. Tap to read!</span>
                      <button type="button" class="hf-btn hf-btn--sm hf-btn--primary" data-hf-action="mail-open" data-mail-id="${esc(m.id)}">
                        ${icon('heart', 13)}
                        <span>${gift > 0 ? `Open Letter (+${gift}c)` : 'Open Letter'}</span>
                      </button>
                    </div>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div style="font-size:12px; font-weight:700; color:#6E4F40;">Your brass mail slot is waiting for its first letter. Write one below!</div>
        `}
      </div>

      <!-- Compose Stationery Form -->
      <form class="hf-ritual-section hf-ritual-section--rose" data-hf-form="mail-compose">
        <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px;">Slip a New Letter Through the Door</strong>
        <div>
          <label class="hf-label" for="hf-mail-title">Letter Title (optional)</label>
          <input
            id="hf-mail-title"
            name="title"
            class="hf-input"
            type="text"
            maxlength="48"
            placeholder="Thinking of you..."
            value="${esc(draftTitle)}"
            autocomplete="off"
          >
        </div>
        <div>
          <label class="hf-label" for="hf-mail-body">Message (max 140 chars)</label>
          <textarea
            id="hf-mail-body"
            name="body"
            class="hf-textarea"
            maxlength="140"
            placeholder="Saved you the warmest croissant and a hug!"
            required
          >${esc(draftBody)}</textarea>
        </div>

        <div class="hf-pill-row">
          <span style="font-size:11.5px; font-weight:800; color:#5C4134;">Wax Seal:</span>
          ${MAIL_SEAL_SWATCHES.map((sw) => {
            const active = selectedSeal === sw.id;
            return `
              <button
                type="button"
                class="hf-btn hf-btn--sm"
                style="background:${sw.bg}; ${active ? 'box-shadow:2px 2px 0 #3B2820, 0 0 0 2.5px #E88765;' : ''}"
                data-hf-action="mail-pick-seal"
                data-seal="${sw.id}"
                aria-pressed="${active}"
              >
                <span class="hf-wax-seal" style="width:12px; height:12px; background:${sw.hex};" aria-hidden="true"></span>
                <span>${esc(sw.label)}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="hf-pill-row">
          <span style="font-size:11.5px; font-weight:800; color:#5C4134;">Deliver:</span>
          ${MAIL_TIMING_OPTIONS.map((opt) => {
            const active = selectedTiming === opt.id;
            return `
              <button
                type="button"
                class="hf-btn hf-btn--sm ${active ? 'hf-btn--sky' : ''}"
                data-hf-action="mail-pick-timing"
                data-timing="${opt.id}"
                aria-pressed="${active}"
              >${esc(opt.label)}</button>
            `;
          }).join('')}
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div class="hf-pill-row">
            <span style="font-size:11.5px; font-weight:800; color:#5C4134;">Coin Gift:</span>
            ${MAIL_GIFT_OPTIONS.map((amt) => {
              const active = selectedGift === amt;
              return `
                <button
                  type="button"
                  class="hf-btn hf-btn--sm ${active ? 'hf-btn--butter' : ''}"
                  data-hf-action="mail-pick-gift"
                  data-gift="${amt}"
                  aria-pressed="${active}"
                >${amt === 0 ? 'None' : `${amt}c`}</button>
              `;
            }).join('')}
          </div>
          <button type="submit" class="hf-btn hf-btn--primary">
            ${icon('send', 15)}
            <span>Seal &amp; Send</span>
          </button>
        </div>
      </form>
    </div>
  `;
}

export function renderBakeryBarModalHtml(state, ui = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const lh = ensureLivingHomeState(safeState);
  const now = Number.isFinite(Number(ui.now)) ? Number(ui.now) : Date.now();
  const today = localTodayStr(now);
  const drinks = getBakeryDrinkList();
  const toastClaimed = lh.bakery.morningToastDate === today;
  const activeYou = lh.bakery.carriedDrink?.you;
  const activeKind = activeYou && Number(activeYou.expiresAt || 0) > now ? activeYou.kind : '';
  const activeLabel = activeYou && Number(activeYou.expiresAt || 0) > now ? activeYou.label : '';

  return `
    <div class="hf-modal-card hf-modal-card--wide">
      <div class="hf-head hf-head--peach">
        <div class="hf-head-title-wrap">
          ${icon('matcha', 22)}
          <div>
            <h2 id="hf-modal-heading" class="hf-title">Bakery Espresso &amp; Pastry Bar</h2>
            <p class="hf-sub">On the house - pour two warm mugs to carry around together.</p>
          </div>
        </div>
        <div class="hf-head-actions">
          <span class="hf-pill ${toastClaimed ? 'hf-pill--matcha' : 'hf-pill--butter'}">
            ${icon(toastClaimed ? 'check' : 'coin', 13)}
            <span>${toastClaimed ? 'First Sip Claimed' : 'First Sip +5c'}</span>
          </span>
          <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Bakery Bar">${icon('close', 16)}</button>
        </div>
      </div>

      ${activeLabel ? `
        <div class="hf-banner hf-banner--matcha">
          <span>Both avatars are carrying steaming mugs of ${esc(activeLabel)}!</span>
          <span class="hf-pill hf-pill--butter">${formatRemainingMins(Number(activeYou.expiresAt) - now)}</span>
        </div>
      ` : ''}

      <div class="hf-drink-grid">
        ${drinks.map((dr) => {
          const isActive = activeKind === dr.id;
          const pastryLabel = capitalizeWord(dr.pastry || 'pastry');
          return `
            <div class="hf-drink-card ${isActive ? 'is-active' : ''}">
              <div style="display:flex; align-items:center; gap:9px;">
                ${renderDrinkMugSvg(dr)}
                <div style="min-width:0;">
                  <div style="font-family:var(--font-display,sans-serif); font-size:13.5px; font-weight:700; line-height:1.2;">${esc(dr.label)}</div>
                  <div style="font-size:11.5px; font-weight:700; color:#6E4F40;">Paired with warm ${esc(pastryLabel)}</div>
                </div>
              </div>
              <button
                type="button"
                class="hf-btn hf-btn--sm ${isActive ? 'hf-btn--matcha' : 'hf-btn--butter'}"
                data-hf-action="bakery-pour-drink"
                data-drink-id="${esc(dr.id)}"
              >
                ${icon('matcha', 14)}
                <span>${isActive ? 'Pour Fresh Refill (Free)' : 'Pour Two Mugs (Free)'}</span>
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderKitchenFridgeModalHtml(state, ui = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const house = ensureHouseState(safeState);
  const lh = ensureLivingHomeState(safeState);
  const now = Number.isFinite(Number(ui.now)) ? Number(ui.now) : Date.now();
  const today = localTodayStr(now);
  const notes = house.kitchen.fridgeNotes || [];
  const selectedColor = HOUSE_NOTE_COLORS.includes(ui.noteColor) ? ui.noteColor : 'butter';
  const activeTab = ui.tab === 'pantry' ? 'pantry' : 'notes';
  const pantryItems = getKitchenPantryList();
  const pantry = lh.kitchen.pantry || {};
  const totalPantry = pantryItems.reduce((sum, item) => sum + Math.max(0, Number(pantry[item.id] || 0)), 0);
  const marketDoneToday = lh.kitchen.marketRestockDate === today;

  return `
    <div class="hf-modal-card hf-modal-card--wide">
      <div class="hf-head hf-head--sky">
        <div class="hf-head-title-wrap">
          ${icon('fridgeNote', 22)}
          <div>
            <h2 id="hf-modal-heading" class="hf-title">Couple's Fridge &amp; Pantry</h2>
            <p class="hf-sub">Pin sweet magnet notes or unpack your daily Morning Market Basket.</p>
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

      <div class="hf-tabs" role="tablist" aria-label="Fridge sections">
        <button
          type="button"
          role="tab"
          aria-selected="${activeTab === 'notes'}"
          class="hf-tab ${activeTab === 'notes' ? 'is-active' : ''}"
          data-hf-action="fridge-switch-tab"
          data-tab="notes"
        >Sticky Notes (${notes.length}/12)</button>
        <button
          type="button"
          role="tab"
          aria-selected="${activeTab === 'pantry'}"
          class="hf-tab ${activeTab === 'pantry' ? 'is-active' : ''}"
          data-hf-action="fridge-switch-tab"
          data-tab="pantry"
        >Pantry (${totalPantry})</button>
      </div>

      ${activeTab === 'pantry' ? `
        <div class="hf-ritual-section hf-ritual-section--matcha">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div>
              <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px;">Morning Market Basket</strong>
              <div style="font-size:11.5px; font-weight:700; color:#5C4134;">Restock +2 of every fresh kitchen staple once per day.</div>
            </div>
            <button
              type="button"
              class="hf-btn hf-btn--sm ${marketDoneToday ? 'hf-btn--matcha' : 'hf-btn--butter'}"
              data-hf-action="pantry-restock"
              ${marketDoneToday ? 'disabled' : ''}
            >
              ${icon(marketDoneToday ? 'check' : 'berries', 14)}
              <span>${marketDoneToday ? 'Market Basket Unpacked Today' : 'Morning Market Basket (+2 each)'}</span>
            </button>
          </div>
        </div>

        <div class="hf-pantry-grid">
          ${pantryItems.map((item) => {
            const count = Math.max(0, Number(pantry[item.id] ?? 0));
            return `
              <div class="hf-pantry-card">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                  <span class="hf-swatch" style="background:${esc(item.color || '#FFF8EC')};" aria-hidden="true"></span>
                  <span class="hf-pill hf-pill--butter">x${count}</span>
                </div>
                <div style="font-family:var(--font-display,sans-serif); font-size:13px; font-weight:700;">${esc(item.label)}</div>
                <div style="font-size:11px; font-weight:700; color:#6E4F40;">From ${esc(item.source || 'Market')}</div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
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
              const authorName = getPartnerDisplayName(safeState, n.author || 'you');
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
      `}
    </div>
  `;
}

export function renderSharedEaselModalHtml(state, ui = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const lh = ensureLivingHomeState(safeState);
  const palette = getEaselPalette();
  const pixels = normalizeEaselPixels(
    typeof ui.draftPixels === 'string' && ui.draftPixels.length > 0
      ? ui.draftPixels
      : lh.office.canvasPixels,
  );
  const selRaw = Number.isFinite(Number(ui.selectedColor)) ? Math.floor(Number(ui.selectedColor)) : 2;
  const selectedColor = Math.max(0, Math.min(palette.length - 1, selRaw));

  const cellsHtml = [];
  for (let i = 0; i < 256; i += 1) {
    const cIdx = parseInt(pixels[i], 16) % palette.length;
    const row = Math.floor(i / 16) + 1;
    const col = (i % 16) + 1;
    cellsHtml.push(
      `<button type="button" class="easel-cell" data-easel-idx="${i}" data-color-idx="${cIdx}" style="background:${palette[cIdx]};" aria-label="Row ${row} column ${col}"></button>`,
    );
  }

  return `
    <div class="hf-modal-card">
      <div class="hf-head hf-head--matcha">
        <div class="hf-head-title-wrap">
          ${icon('brush', 22)}
          <div>
            <h2 id="hf-modal-heading" class="hf-title">Shared 16x16 Gouache Easel</h2>
            <p class="hf-sub">Tap or drag to paint together. Saved art hangs right on your Studio easel!</p>
          </div>
        </div>
        <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Shared Easel">${icon('close', 16)}</button>
      </div>

      <div class="easel-grid" data-easel-grid="1" role="grid" aria-label="16 by 16 shared gouache canvas">
        ${cellsHtml.join('')}
      </div>

      <div class="easel-palette" role="radiogroup" aria-label="Gouache palette colors">
        ${palette.map((hex, idx) => {
          const active = idx === selectedColor;
          const label = EASEL_PALETTE_LABELS[idx] || `Color ${idx + 1}`;
          return `
            <button
              type="button"
              class="easel-swatch ${active ? 'is-selected' : ''}"
              style="background:${esc(hex)};"
              data-hf-action="easel-pick-color"
              data-color-idx="${idx}"
              aria-label="${esc(label)}"
              aria-pressed="${active}"
              title="${esc(label)}"
            ></button>
          `;
        }).join('')}
      </div>

      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
        <button type="button" class="hf-btn hf-btn--sm" data-hf-action="easel-clear">
          ${icon('undo', 14)}
          <span>Clear Canvas</span>
        </button>
        <button type="button" class="hf-btn hf-btn--primary" data-hf-action="easel-save">
          ${icon('check', 15)}
          <span>Save &amp; Sync</span>
        </button>
      </div>
    </div>
  `;
}

export function renderWallPolaroidsModalHtml(state, ui = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const lh = ensureLivingHomeState(safeState);
  const pinnedIds = Array.isArray(lh.polaroids?.pinnedIds) ? lh.polaroids.pinnedIds.slice(0, 3) : [];
  const scrapbook = Array.isArray(safeState.scrapbook) ? safeState.scrapbook.slice().reverse() : [];
  const byId = new Map();
  for (const item of scrapbook) {
    if (item && item.id) byId.set(String(item.id), item);
  }
  const canSnap = Boolean(ui.canSnap);

  return `
    <div class="hf-modal-card hf-modal-card--wide">
      <div class="hf-head hf-head--rose">
        <div class="hf-head-title-wrap">
          ${icon('camera', 22)}
          <div>
            <h2 id="hf-modal-heading" class="hf-title">Living Wall Polaroids</h2>
            <p class="hf-sub">Pin up to 3 favorites onto the Bakery twine, Living wall frame, and Office desk.</p>
          </div>
        </div>
        <div class="hf-head-actions">
          <button type="button" class="hf-btn hf-btn--sm hf-btn--rose" data-action="open-photo-booth">
            ${icon('photoBooth', 14)}
            <span>Studio Photo Booth</span>
          </button>
          <button type="button" class="hf-btn hf-btn--sm hf-btn--butter" data-hf-action="polaroid-snap">
            ${icon('camera', 14)}
            <span>Snap This Room</span>
          </button>
          <button type="button" class="hf-btn hf-btn--icon" data-hf-action="close-modal" aria-label="Close Wall Polaroids">${icon('close', 16)}</button>
        </div>
      </div>

      <!-- 3 Pinned Frame Slots -->
      <div class="hf-polaroid-slots">
        ${POLAROID_FRAME_SLOTS.map((slot) => {
          const pid = pinnedIds[slot.idx] || '';
          const entry = pid ? byId.get(pid) : null;
          return `
            <div class="hf-polaroid-slot ${entry ? 'is-filled' : ''}">
              <span style="font-family:var(--font-display,sans-serif); font-size:11px; font-weight:700; color:#5C4134;">${esc(slot.place)}</span>
              ${entry ? `
                ${renderMiniPolaroidThumbSvg(entry)}
                <div style="font-size:11px; font-weight:700; line-height:1.2;">${esc(entry.title || 'Cozy Memory')}</div>
                <button type="button" class="hf-btn hf-btn--sm" data-hf-action="polaroid-toggle-pin" data-polaroid-id="${esc(entry.id)}">Unpin</button>
              ` : `
                <div style="font-size:11.5px; font-weight:700; color:#8C6E58; margin:auto 0;">Empty Frame</div>
              `}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Scrapbook Gallery -->
      ${scrapbook.length > 0 ? `
        <div class="hf-polaroid-grid">
          ${scrapbook.slice(0, 18).map((entry) => {
            const id = String(entry.id || '');
            const isPinned = pinnedIds.includes(id);
            const roomMeta = getRoomMeta(entry.roomId || 'bakery');
            return `
              <div class="hf-item-card ${isPinned ? 'is-equipped' : ''}">
                <div style="display:flex; align-items:center; gap:8px;">
                  ${renderMiniPolaroidThumbSvg(entry)}
                  <div style="min-width:0;">
                    <div style="font-family:var(--font-display,sans-serif); font-size:12.5px; font-weight:700; line-height:1.2;">${esc(entry.title || 'Cozy Memory')}</div>
                    <div style="font-size:11px; font-weight:700; color:#6E4F40;">${esc(roomMeta.shortLabel)}${entry.dateLabel ? ` &middot; ${esc(entry.dateLabel)}` : ''}</div>
                  </div>
                </div>
                ${entry.caption ? `<div style="font-size:11px; font-weight:600; color:#5C4134;">${esc(entry.caption)}</div>` : ''}
                <button
                  type="button"
                  class="hf-btn hf-btn--sm ${isPinned ? 'hf-btn--matcha' : 'hf-btn--rose'}"
                  data-hf-action="polaroid-toggle-pin"
                  data-polaroid-id="${esc(id)}"
                  aria-pressed="${isPinned}"
                >
                  ${icon(isPinned ? 'check' : 'pin', 13)}
                  <span>${isPinned ? 'Pinned to Wall' : 'Pin to Frame'}</span>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="hf-banner" style="justify-content:center;">
          <span>No scrapbook snapshots yet. Tap Snap This Room above to capture your first Polaroid!</span>
        </div>
      `}
    </div>
  `;
}

let activeHouseFeaturesController = null;

export function openSkyWeatherModal(...args) {
  return activeHouseFeaturesController?.openSkyWeatherModal?.(...args);
}

export function openLoftSleepModal(...args) {
  return activeHouseFeaturesController?.openLoftSleepModal?.(...args);
}

export function openMailSlotModal(...args) {
  return activeHouseFeaturesController?.openMailSlotModal?.(...args);
}

export function openBakeryBarModal(...args) {
  return activeHouseFeaturesController?.openBakeryBarModal?.(...args);
}

export function openKitchenFridge(...args) {
  return activeHouseFeaturesController?.openKitchenFridge?.(...args);
}

export function openSharedEaselModal(...args) {
  return activeHouseFeaturesController?.openSharedEaselModal?.(...args);
}

export function openWallPolaroidsModal(...args) {
  return activeHouseFeaturesController?.openWallPolaroidsModal?.(...args);
}

/* ============================================================================
   6. Main Controller Factory: createHouseFeaturesController(ctx)
   ============================================================================ */

export function createHouseFeaturesController(ctx = {}) {
  ensureHouseFeaturesStyles();

  const getState = typeof ctx.getState === 'function' ? ctx.getState : () => ({});
  const getNet = typeof ctx.getNet === 'function' ? ctx.getNet : () => (ctx.net || null);
  const getCoop = typeof ctx.getCoop === 'function' ? ctx.getCoop : () => null;
  const getPetCtrl = typeof ctx.getPetCtrl === 'function' ? ctx.getPetCtrl : () => null;
  const getSound = typeof ctx.getSound === 'function' ? ctx.getSound : () => (ctx.audio || defaultSound);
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
  const onLivingHomeChange = typeof ctx.onLivingHomeChange === 'function' ? ctx.onLivingHomeChange : () => {};
  const onLightingChange = typeof ctx.onLightingChange === 'function' ? ctx.onLightingChange : () => {};
  const onCarryDrink = typeof ctx.onCarryDrink === 'function' ? ctx.onCarryDrink : () => {};
  const onSnapPolaroid = typeof ctx.onSnapPolaroid === 'function' ? ctx.onSnapPolaroid : null;
  const externalFocusTick = Boolean(ctx.externalFocusTick);
  const onFocusStateChange = typeof ctx.onFocusStateChange === 'function' ? ctx.onFocusStateChange : null;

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
  let easelPainting = false;
  let lastEaselStrokeSfxAt = 0;

  // Identity card UI state (pin reveal / inline edit)
  const idCardUi = {
    pinRevealed: false,
    editingPin: false,
    pinStatusMsg: '',
    pinErrorMsg: '',
  };

  // Single Persistent Living TV Player Portal state (zero-reload across wall/theater/modal)
  const tvPortalState = {
    videoId: '',
    origin: '', // 'https://www.youtube.com' | 'https://www.youtube-nocookie.com' | ''
    lastSentPlayState: null, // null | true | false
    idleRendered: false,
    muted: false,
    theater: false,
    mode: 'hidden', // 'hidden' | 'wall' | 'theater' | 'modal'
    pausedByUnrelatedOverlay: false,
  };
  let tvPortalEl = null;
  let cinemaDimVeilEl = null;
  let tvSlotResizeObserver = null;
  let tvHostResizeObserver = null;
  let tvHostObservedNodes = new Set();
  let tvSlotScrollEl = null;
  let tvPortalGeomRaf = 0;
  let tvCameraTransitionEl = null;
  let tvCameraTransitionRaf = 0;
  let tvCameraTransitionActive = false;
  let tvCameraTransitionDeadline = 0;
  const TV_CAMERA_TRANSITION_MAX_MS = 650;
  let tvModeTransitionTimer = null;
  let tvWallBarHideTimer = null;
  let tvWallBarHovering = false;
  let tvOcclusionObserver = null;
  let tvUseStandardOrigin = true;
  let tvTriedAltOrigin = false;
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

  function playSfx(methodName, ...fallbacks) {
    const snd = getSound();
    if (!snd) return;
    const candidates = [methodName, ...(fallbacks.length > 0 ? fallbacks : ['pop'])];
    for (const name of candidates) {
      if (name && typeof snd[name] === 'function') {
        try { snd[name](); } catch { /* ignore */ }
        return;
      }
    }
  }

  function broadcastLivingHome(kind, extra = {}) {
    const state = getState();
    const lh = ensureLivingHomeState(state);
    const net = getNet();
    const payload = {
      kind,
      livingHome: lh,
      ...extra,
      updatedAt: Date.now(),
    };
    if (net && typeof net.sendLivingHomeSync === 'function') {
      try { net.sendLivingHomeSync(payload); } catch { /* ignore */ }
      return;
    }
    sendHouseEvent('living_home_sync', payload);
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
    featureOverlayEl.addEventListener('pointermove', onFeaturePointerMove);
    featureOverlayEl.addEventListener('pointerup', onFeaturePointerUp);
    featureOverlayEl.addEventListener('pointercancel', onFeaturePointerCancel);
    featureOverlayEl.addEventListener('error', onThumbImageError, true);
    featureOverlayEl.addEventListener('load', onThumbImageLoad, true);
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

  function onLayoutChange() {
    syncPortalGeometryNow();
    schedulePortalGeometrySync();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onGlobalKeydown);
    window.addEventListener('resize', schedulePortalGeometrySync, { passive: true });
    window.addEventListener('secondhome:layout-change', onLayoutChange);
  }

  function paintEaselCellEl(cell) {
    if (!cell || !activeModal || activeModal.kind !== 'shared_easel') return;
    const idx = Number(cell.dataset.easelIdx);
    if (!Number.isInteger(idx) || idx < 0 || idx >= 256) return;
    const palette = getEaselPalette();
    const colorIdx = Math.max(0, Math.min(palette.length - 1, Number(activeModal.selectedColor ?? 2)));
    const cur = normalizeEaselPixels(activeModal.draftPixels || ensureLivingHomeState(getState()).office.canvasPixels);
    const hexDigit = colorIdx.toString(16);
    if (cur[idx] === hexDigit) return;
    activeModal.draftPixels = cur.slice(0, idx) + hexDigit + cur.slice(idx + 1);
    cell.dataset.colorIdx = String(colorIdx);
    cell.style.background = palette[colorIdx];
    const now = Date.now();
    if (now - lastEaselStrokeSfxAt >= 120) {
      lastEaselStrokeSfxAt = now;
      playSfx('playBrushStroke', 'pop');
    }
  }

  function onFeaturePointerDown(e) {
    const easelCell = activeModal?.kind === 'shared_easel' ? e.target.closest?.('.easel-cell') : null;
    if (easelCell) {
      pointerDownOutsideFeature = false;
      easelPainting = true;
      paintEaselCellEl(easelCell);
      return;
    }
    pointerDownOutsideFeature = Boolean(featureOverlayEl && e.target === featureOverlayEl);
  }
  function onFeaturePointerMove(e) {
    if (!easelPainting || activeModal?.kind !== 'shared_easel') return;
    if (typeof document === 'undefined' || typeof document.elementFromPoint !== 'function') return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const cell = hit?.closest?.('.easel-cell');
    if (cell) paintEaselCellEl(cell);
  }
  function onFeaturePointerUp(e) {
    easelPainting = false;
    if (pointerDownOutsideFeature && featureOverlayEl && e.target === featureOverlayEl) {
      closeFeatureModal();
    }
    pointerDownOutsideFeature = false;
  }
  function onFeaturePointerCancel() {
    easelPainting = false;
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
    easelPainting = false;
    const prevKind = activeModal.kind;
    activeModal = null;
    tvEmbedErrorCode = 0;
    detachModalSlotObserver();
    if (featureOverlayEl) {
      featureOverlayEl.hidden = true;
      featureOverlayEl.replaceChildren();
    }
    if (prevKind === 'living_tv') {
      // Smoothly transition persistent portal back from modal -> wall (ZERO reload, ZERO blank TV!)
      tvPortalState.theater = false;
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
    syncLivingTvStageOverlay();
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
     Thumbnail Fallback Helper (mqdefault -> hqdefault -> pastel SVG data URI)
     -------------------------------------------------------------------------- */

  function advanceThumbFallback(img) {
    if (!img || img.tagName !== 'IMG' || !img.classList.contains('js-yt-thumb')) return;
    const stage = img.dataset.thumbStage || '0';
    const vid = String(img.dataset.videoId || '').trim();
    const title = img.dataset.thumbTitle || img.alt || 'Cozy Video';
    const color = img.dataset.thumbColor || '#FDE8ED';
    if (stage === '0' && vid && img.src.includes('/mqdefault.jpg')) {
      img.dataset.thumbStage = '1';
      img.src = `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg`;
      return;
    }
    if (stage !== '2') {
      img.dataset.thumbStage = '2';
      img.src = buildCozyThumbDataUri(title, color);
    }
  }

  function onThumbImageError(e) {
    advanceThumbFallback(e.target);
  }

  function onThumbImageLoad(e) {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.classList.contains('js-yt-thumb')) return;
    // YouTube returns a 120x90 grey placeholder image (HTTP 200) for missing thumbnails
    if (img.dataset.thumbStage !== '2' && img.naturalWidth === 120 && img.naturalHeight === 90) {
      advanceThumbFallback(img);
    }
  }

  /* --------------------------------------------------------------------------
     Single Persistent Zero-Reload TV Player Portal & YouTube Bridge
     -------------------------------------------------------------------------- */

  function getCurrentYoutubeOrigin() {
    return tvUseStandardOrigin ? 'https://www.youtube.com' : 'https://www.youtube-nocookie.com';
  }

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
    return tvPortalEl ? tvPortalEl.querySelector('#sh-tv-iframe') : null;
  }

  function sendYoutubeCommand(func, args = []) {
    const iframe = getTvIframe();
    if (!iframe || !iframe.contentWindow) return;
    const host = tvPortalState.origin || getCurrentYoutubeOrigin();
    try {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        host,
      );
    } catch {
      // ignore cross-origin sandbox failures
    }
  }

  function syncIframePlayState(shouldPlay) {
    const desired = Boolean(shouldPlay);
    if (!tvPortalState.videoId || !getTvIframe()) return;
    if (tvPortalState.lastSentPlayState === desired) return;
    tvPortalState.lastSentPlayState = desired;
    sendYoutubeCommand(desired ? 'playVideo' : 'pauseVideo');
    setTvAudioDuck(desired);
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
    if (!tvPortalEl || !tvPortalState.videoId) return;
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
          tvPortalState.lastSentPlayState = true;
          setTvAudioDuck(true);
        } else if (data.info.playerState === 2 || data.info.playerState === 0) {
          tvPortalState.lastSentPlayState = false;
          setTvAudioDuck(false);
        }
      }
    } else if (data.event === 'onError') {
      const code = Number(data.info || 150);
      if ([2, 5, 100, 101, 150, 152, 153].includes(code)) {
        const failedVid = tvPortalState.videoId;
        if (!tvTriedAltOrigin) {
          // Automatic retry on alternate YouTube embed origin before showing error notice
          tvTriedAltOrigin = true;
          tvUseStandardOrigin = !tvUseStandardOrigin;
          tvPortalState.origin = '';
          tvPortalState.lastSentPlayState = null;
          syncTvPortalMedia(ensureHouseState(getState()).living.tv, Date.now());
          return;
        }
        const presetMatch = getTvPresets().find((p) => p.videoId === failedVid);
        if (presetMatch?.fallbackVideoId && presetMatch.fallbackVideoId !== failedVid) {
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
          <span>Embed blocked by video owner (code ${esc(tvEmbedErrorCode)}). Pick a Cozy Channel or open on YouTube.</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="hf-btn hf-btn--sm hf-btn--butter" data-hf-action="tv-preset" data-video-id="lTRiuFIWV54" data-title="Lo-Fi Study Beats Mix">Try Lo-Fi</button>
            <a class="hf-btn hf-btn--sm" href="https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">YouTube</a>
          </div>
        </div>
      `;
    } else {
      notice.hidden = true;
      notice.replaceChildren();
    }
  }

  function spawnFloatingTvReaction(reactionId, xPct = 50) {
    const layer = tvPortalEl?.querySelector('#sh-tv-react-layer');
    if (!layer || !tvPortalEl || tvPortalEl.hidden || tvPortalEl.classList.contains('is-occluded')) return;
    if (activeReactionCount >= MAX_ACTIVE_REACTIONS) return;
    const list = getTvReactions();
    const rx = list.find((r) => r.id === reactionId) || list[0];
    const clampedX = Math.max(8, Math.min(92, Number(xPct) || 50));
    const el = document.createElement('span');
    el.className = 'hf-tv-react-float';
    el.style.left = `${clampedX}%`;
    el.style.background = rx.bg || rx.color || '#FFFDF7';
    el.innerHTML = icon(rx.icon || 'heart', 19);
    layer.appendChild(el);
    activeReactionCount += 1;
    addTimer(() => {
      el.remove();
      activeReactionCount = Math.max(0, activeReactionCount - 1);
    }, 1620);
  }

  let ytSearchResults = [];
  let ytSearchCategory = 'cozy';
  let ytSearchQuery = '';
  let ytSearchLoading = false;
  let ytSearchError = '';
  let ytSearchFetchedOnce = false;

  const YT_CATEGORIES = [
    { id: 'cozy',    label: 'Cozy Picks' },
    { id: 'lofi',    label: 'Lo-Fi' },
    { id: 'anime',   label: 'Anime' },
    { id: 'pets',    label: 'Pets' },
    { id: 'cooking', label: 'Cooking' },
    { id: 'music',   label: 'Music' },
    { id: 'travel',  label: 'Travel' },
    { id: 'comedy',  label: 'Comedy' },
  ];

  function buildCozyPicksResults() {
    return CURATED_COZY_PICKS.map((p) => ({
      videoId: p.videoId,
      title: p.title,
      channel: p.channel,
      duration: p.duration,
      color: p.color,
      thumbnail: resolveYtThumbUrl(p.videoId, `https://i.ytimg.com/vi/${encodeURIComponent(p.videoId)}/hqdefault.jpg`),
    }));
  }

  function updateCategoryChipsActiveDom() {
    if (!featureOverlayEl) return;
    for (const chip of featureOverlayEl.querySelectorAll('[data-hf-action="tv-search-cat"]')) {
      const active = !ytSearchQuery && chip.dataset.category === ytSearchCategory;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    }
  }

  async function runYouTubeSearch({ q = '', category = '', silentIfPopulated = false } = {}) {
    const cleanQ = String(q || '').trim().slice(0, 80);
    const cleanCat = String(category || ytSearchCategory || 'cozy').trim().toLowerCase();
    ytSearchQuery = cleanQ;
    if (!cleanQ) ytSearchCategory = cleanCat;
    ytSearchError = '';
    ytSearchFetchedOnce = true;
    updateCategoryChipsActiveDom();

    if (!silentIfPopulated || ytSearchResults.length === 0) {
      ytSearchLoading = true;
      renderYouTubeBrowserResults();
    }

    try {
      const url = cleanQ
        ? `/api/youtube/search?q=${encodeURIComponent(cleanQ)}`
        : `/api/youtube/trending?category=${encodeURIComponent(cleanCat)}`;
      const net = getNet();
      const base = getApiBaseUrl(net);
      const resp = await fetch(`${base}${url}`, { headers: { Accept: 'application/json' } });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      const list = Array.isArray(json?.results)
        ? json.results
        : (Array.isArray(json?.videos) ? json.videos : (Array.isArray(json?.items) ? json.items : []));
      const mapped = list
        .map((v, idx) => {
          if (!v || typeof v !== 'object') return null;
          const videoId = String(v.videoId || v.id || '').trim();
          if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return null;
          const fallbackBg = CURATED_COZY_PICKS[idx % CURATED_COZY_PICKS.length]?.color || '#FDE8ED';
          return {
            videoId,
            title: String(v.title || 'YouTube Video').trim(),
            channel: String(v.channel || v.author || 'YouTube').trim(),
            duration: String(v.duration || v.dur || '').trim(),
            color: fallbackBg,
            thumbnail: resolveYtThumbUrl(videoId, v.thumbnail || v.thumb || ''),
          };
        })
        .filter(Boolean);
      ytSearchResults = mapped.length > 0 ? mapped : buildCozyPicksResults();
    } catch {
      // Graceful fallback to built-in curated Cozy Picks when offline
      ytSearchResults = buildCozyPicksResults();
      ytSearchError = '';
    } finally {
      ytSearchLoading = false;
      renderYouTubeBrowserResults();
    }
  }

  function renderYouTubeBrowserResults() {
    const wrap = featureOverlayEl?.querySelector('#hf-yt-results');
    if (!wrap) return;
    if (ytSearchLoading) {
      wrap.innerHTML = `<div class="hf-yt-empty">Finding cozy videos...</div>`;
      return;
    }
    const errHtml = ytSearchError ? `<div class="hf-yt-note">${esc(ytSearchError)}</div>` : '';
    const items = ytSearchResults.length > 0 ? ytSearchResults : buildCozyPicksResults();
    wrap.innerHTML = `${errHtml}<div class="hf-yt-grid">${items.slice(0, 12).map((v) => {
      const vid = esc(v.videoId);
      const title = esc(String(v.title || 'YouTube Video').slice(0, 64));
      const channel = esc(String(v.channel || v.author || 'YouTube').slice(0, 32));
      const thumb = resolveYtThumbUrl(v.videoId, v.thumbnail || v.thumb || '');
      const stage = thumb.includes('/hqdefault.jpg') ? '1' : '0';
      const color = esc(v.color || '#FDE8ED');
      return `
        <div class="hf-yt-card">
          <div class="hf-yt-thumb-wrap" data-hf-action="tv-preset" data-video-id="${vid}" data-title="${title}" role="button" tabindex="0">
            <img
              class="hf-yt-thumb js-yt-thumb"
              src="${esc(thumb)}"
              alt="${title}"
              loading="lazy"
              data-video-id="${vid}"
              data-thumb-stage="${stage}"
              data-thumb-title="${title}"
              data-thumb-color="${color}"
            >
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
    const host = getHostContainer();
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
    const isLivingDim = state?.activeRoomId === 'living' && !getActiveDestination(state) && Boolean(houseLiving.cinemaDim);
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

  function getHostLocalScale(host) {
    if (!host) return null;
    const rect = host.getBoundingClientRect?.();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    const offsetW = host.offsetWidth || rect.width;
    const offsetH = host.offsetHeight || rect.height;
    return {
      rect,
      width: offsetW,
      height: offsetH,
      scaleX: offsetW > 0 ? rect.width / offsetW : 1,
      scaleY: offsetH > 0 ? rect.height / offsetH : 1,
    };
  }

  function getWallTvRect(hostInfo) {
    if (!hostInfo) return null;
    // PRIMARY: Direct SVG getScreenCTM() projection ALWAYS locks to the exact painted TV bezel
    // across desktop, tablet, and mobile portrait regardless of coop-overlay-layer transforms.
    if (typeof document !== 'undefined') {
      const svg = document.querySelector('#diorama-stage > svg');
      const ctm = svg && typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null;
      if (ctm && typeof DOMPoint === 'function') {
        const r = getLivingTvScreenRectFromLayout();
        const tl = new DOMPoint(r.x, r.y).matrixTransform(ctm);
        const br = new DOMPoint(r.x + r.w, r.y + r.h).matrixTransform(ctm);
        const width = Math.max(0, (br.x - tl.x) / hostInfo.scaleX);
        const height = Math.max(0, (br.y - tl.y) / hostInfo.scaleY);
        if (width >= 48 && height >= 28) {
          return {
            left: (tl.x - hostInfo.rect.left) / hostInfo.scaleX,
            top: (tl.y - hostInfo.rect.top) / hostInfo.scaleY,
            width,
            height,
          };
        }
      }
    }

    const raw = typeof ctx.getTvScreenRect === 'function' ? ctx.getTvScreenRect() : null;
    if (raw && raw.width >= 48 && raw.height >= 28) {
      return raw;
    }
    return null;
  }

  function getTheaterTvRect(hostInfo) {
    if (!hostInfo) return null;
    const hostW = hostInfo.width;
    const hostH = hostInfo.height;
    const isNarrow = hostW < 540;
    const targetW = isNarrow ? hostW * 0.92 : Math.min(hostW * 0.82, 920);
    // Keep rear-facing cuddling sofa cleanly visible below the theater frame
    const maxH = Math.max(165, Math.min(hostH * 0.54, hostH - (isNarrow ? 250 : 210)));
    const width = Math.max(220, Math.min(targetW, maxH * (16 / 9)));
    const height = width * (9 / 16);
    const left = Math.max(8, (hostW - width) * 0.5);
    const top = Math.max(58, Math.min(74, hostH * 0.088));
    return { left, top, width, height };
  }

  function getModalSlotRect(hostInfo) {
    if (!hostInfo || !featureOverlayEl) return null;
    const slot = featureOverlayEl.querySelector('#hf-tv-stage-slot');
    if (!slot) return null;
    const sr = slot.getBoundingClientRect?.();
    if (!sr || sr.width < 40 || sr.height < 24) return null;
    return {
      left: (sr.left - hostInfo.rect.left) / hostInfo.scaleX,
      top: (sr.top - hostInfo.rect.top) / hostInfo.scaleY,
      width: sr.width / hostInfo.scaleX,
      height: sr.height / hostInfo.scaleY,
    };
  }

  function applyPortalRect(el, rect) {
    if (!el || !rect) return;
    el.style.left = `${rect.left.toFixed(1)}px`;
    el.style.top = `${rect.top.toFixed(1)}px`;
    el.style.width = `${rect.width.toFixed(1)}px`;
    el.style.height = `${rect.height.toFixed(1)}px`;
  }

  function setPortalMode(nextMode) {
    if (!tvPortalEl) return;
    const prevMode = tvPortalState.mode;
    if (prevMode !== nextMode) {
      const animate = prevMode !== 'hidden' && nextMode !== 'hidden';
      tvPortalState.mode = nextMode;
      tvPortalEl.dataset.mode = nextMode;
      if (animate) {
        tvPortalEl.classList.add('is-mode-transitioning');
        if (tvModeTransitionTimer) clearTimeout(tvModeTransitionTimer);
        tvModeTransitionTimer = addTimer(() => {
          tvModeTransitionTimer = null;
          tvPortalEl?.classList.remove('is-mode-transitioning');
        }, 300);
      } else {
        tvPortalEl.classList.remove('is-mode-transitioning');
      }
    }
  }

  function detachModalSlotObserver() {
    if (tvSlotResizeObserver) {
      try { tvSlotResizeObserver.disconnect(); } catch { /* ignore */ }
      tvSlotResizeObserver = null;
    }
    if (tvSlotScrollEl) {
      tvSlotScrollEl.removeEventListener('scroll', schedulePortalGeometrySync);
      tvSlotScrollEl = null;
    }
  }

  function attachModalSlotObserver() {
    detachModalSlotObserver();
    if (!featureOverlayEl) return;
    const slot = featureOverlayEl.querySelector('#hf-tv-stage-slot');
    const card = featureOverlayEl.querySelector('.hf-modal-card--cinema');
    if (typeof ResizeObserver === 'function' && slot) {
      tvSlotResizeObserver = new ResizeObserver(() => {
        schedulePortalGeometrySync();
      });
      tvSlotResizeObserver.observe(slot);
      if (card) tvSlotResizeObserver.observe(card);
    }
    if (card) {
      tvSlotScrollEl = card;
      card.addEventListener('scroll', schedulePortalGeometrySync, { passive: true });
    }
  }

  function schedulePortalGeometrySync() {
    if (destroyed || !tvPortalEl || tvPortalEl.hidden) return;
    if (typeof requestAnimationFrame !== 'function') {
      syncPortalGeometryNow();
      return;
    }
    if (tvPortalGeomRaf) return;
    tvPortalGeomRaf = requestAnimationFrame(() => {
      tvPortalGeomRaf = 0;
      syncPortalGeometryNow();
    });
  }

  function stopCameraTransitionSync() {
    tvCameraTransitionActive = false;
    tvCameraTransitionDeadline = 0;
    if (tvCameraTransitionRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(tvCameraTransitionRaf);
      tvCameraTransitionRaf = 0;
    }
  }

  function stepCameraTransitionSync() {
    tvCameraTransitionRaf = 0;
    if (destroyed || !tvCameraTransitionActive || !tvPortalEl || tvPortalEl.hidden || tvPortalEl.classList.contains('is-occluded')) {
      stopCameraTransitionSync();
      return;
    }
    syncPortalGeometryNow();
    const now = typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now();
    if (now >= tvCameraTransitionDeadline) {
      stopCameraTransitionSync();
      return;
    }
    if (typeof requestAnimationFrame === 'function') {
      tvCameraTransitionRaf = requestAnimationFrame(stepCameraTransitionSync);
    } else {
      stopCameraTransitionSync();
    }
  }

  function startCameraTransitionSync(durationMs = TV_CAMERA_TRANSITION_MAX_MS) {
    if (destroyed || !tvPortalEl || tvPortalEl.hidden || tvPortalEl.classList.contains('is-occluded')) return;
    if (tvPortalState.mode !== 'wall') return;
    const now = typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now();
    tvCameraTransitionActive = true;
    tvCameraTransitionDeadline = Math.max(tvCameraTransitionDeadline, now + durationMs);
    syncPortalGeometryNow();
    if (!tvCameraTransitionRaf && typeof requestAnimationFrame === 'function') {
      tvCameraTransitionRaf = requestAnimationFrame(stepCameraTransitionSync);
    }
  }

  function onCameraTransitionRun(e) {
    if (e && e.target !== tvCameraTransitionEl) return;
    if (e && e.propertyName && e.propertyName !== 'transform') return;
    syncLivingTvStageOverlay();
    startCameraTransitionSync(TV_CAMERA_TRANSITION_MAX_MS);
  }

  function onCameraTransitionEnd(e) {
    if (e && e.target !== tvCameraTransitionEl) return;
    if (e && e.propertyName && e.propertyName !== 'transform') return;
    stopCameraTransitionSync();
    syncPortalGeometryNow();
  }

  function syncLivingCameraTransitionListeners(inLivingRoom) {
    if (typeof document === 'undefined') return;
    if (!inLivingRoom || destroyed) {
      stopCameraTransitionSync();
      if (tvCameraTransitionEl) {
        tvCameraTransitionEl.removeEventListener('transitionrun', onCameraTransitionRun);
        tvCameraTransitionEl.removeEventListener('transitionend', onCameraTransitionEnd);
        tvCameraTransitionEl.removeEventListener('transitioncancel', onCameraTransitionEnd);
        tvCameraTransitionEl = null;
      }
      return;
    }
    const camEl = document.getElementById('diorama-camera');
    if (camEl === tvCameraTransitionEl) return;
    if (tvCameraTransitionEl) {
      tvCameraTransitionEl.removeEventListener('transitionrun', onCameraTransitionRun);
      tvCameraTransitionEl.removeEventListener('transitionend', onCameraTransitionEnd);
      tvCameraTransitionEl.removeEventListener('transitioncancel', onCameraTransitionEnd);
      tvCameraTransitionEl = null;
    }
    if (camEl) {
      tvCameraTransitionEl = camEl;
      camEl.addEventListener('transitionrun', onCameraTransitionRun);
      camEl.addEventListener('transitionend', onCameraTransitionEnd);
      camEl.addEventListener('transitioncancel', onCameraTransitionEnd);
    }
  }

  function syncPortalGeometryNow() {
    if (destroyed || !tvPortalEl || tvPortalEl.hidden) return;
    const hostInfo = getHostLocalScale(getHostContainer());
    if (!hostInfo) return;
    let rect = null;
    if (tvPortalState.mode === 'modal') {
      rect = getModalSlotRect(hostInfo);
    } else if (tvPortalState.mode === 'theater') {
      rect = getTheaterTvRect(hostInfo);
    } else if (tvPortalState.mode === 'wall') {
      rect = getWallTvRect(hostInfo);
    }
    if (rect) applyPortalRect(tvPortalEl, rect);
  }

  function clearWallBarHideTimer() {
    if (tvWallBarHideTimer) {
      clearTimeout(tvWallBarHideTimer);
      managedTimers.delete(tvWallBarHideTimer);
      tvWallBarHideTimer = null;
    }
  }

  function scheduleWallBarAutoHide() {
    clearWallBarHideTimer();
    if (!tvPortalEl) return;
    const tv = ensureHouseState(getState()).living.tv;
    if (!tv.videoId || tvWallBarHovering || tvPortalState.mode === 'modal') return;
    tvWallBarHideTimer = addTimer(() => {
      tvWallBarHideTimer = null;
      if (tvPortalEl && !tvWallBarHovering && tvPortalState.mode !== 'modal') {
        const curTv = ensureHouseState(getState()).living.tv;
        if (curTv.videoId) {
          tvPortalEl.classList.remove('is-controls-visible');
        }
      }
    }, WALL_BAR_HIDE_MS);
  }

  function revealWallBar() {
    if (!tvPortalEl || tvPortalState.mode === 'modal') return;
    syncWallBarDom();
    tvPortalEl.classList.add('is-controls-visible');
    scheduleWallBarAutoHide();
  }

  function getSofaCuddleUiState() {
    const coop = getCoop();
    const actors = typeof coop?.getActors === 'function' ? coop.getActors() : coop?.actors;
    const myActor = actors?.[getMyRole()];
    const seated = myActor?.seatId === 'seat_living_sofa';
    if (!seated) {
      return { seated: false, label: 'Sit', nextKind: 'sit', active: false, title: 'Sit together on the sofa' };
    }
    const pose = String(myActor?.activityPose || 'watch_tv');
    if (pose === 'watch_tv_arm') {
      return { seated: true, label: 'Arm', nextKind: 'lean', active: true, title: 'Arm around partner - tap for Lean' };
    }
    if (pose === 'watch_tv_lean') {
      return { seated: true, label: 'Lean', nextKind: 'kiss', active: true, title: 'Leaning cozy - tap for Kiss' };
    }
    if (pose === 'watch_tv_kiss') {
      return { seated: true, label: 'Kiss', nextKind: 'arm', active: true, title: 'Sweet kiss - tap for Arm' };
    }
    return { seated: true, label: 'Cuddle', nextKind: 'arm', active: false, title: 'Tap to cuddle: Arm / Lean / Kiss' };
  }

  function syncWallBarDom() {
    if (!tvPortalEl) return;
    const state = getState();
    const tv = ensureHouseState(state).living.tv;
    const toggleBtn = tvPortalEl.querySelector('[data-tv-portal="toggle"]');
    if (toggleBtn) {
      toggleBtn.textContent = tv.videoId && tv.playing ? 'Pause' : 'Play';
      toggleBtn.classList.toggle('is-active', Boolean(tv.videoId && tv.playing));
    }
    const muteBtn = tvPortalEl.querySelector('[data-tv-portal="mute"]');
    if (muteBtn) {
      muteBtn.textContent = tvPortalState.muted ? 'Unmute' : 'Mute';
      muteBtn.classList.toggle('is-active', tvPortalState.muted);
    }
    const cuddleBtn = tvPortalEl.querySelector('[data-tv-portal="cuddle"]');
    if (cuddleBtn) {
      const cs = getSofaCuddleUiState();
      cuddleBtn.textContent = cs.label;
      cuddleBtn.title = cs.title;
      cuddleBtn.classList.toggle('is-active', cs.active);
    }
    const theaterBtn = tvPortalEl.querySelector('[data-tv-portal="theater"]');
    if (theaterBtn) {
      theaterBtn.textContent = tvPortalState.theater ? 'Wall' : 'Theater';
      theaterBtn.setAttribute('aria-pressed', String(tvPortalState.theater));
    }
  }

  function renderSmartTvIdleHtml() {
    return `
      <div class="sh-tv-idle">
        <div class="sh-tv-idle__head">
          <span class="sh-tv-idle__dot" aria-hidden="true"></span>
          <span class="sh-tv-idle__label">Second Home Cinema</span>
        </div>
        <div class="sh-tv-idle__cards" role="group" aria-label="Quick start channels">
          ${TV_IDLE_QUICKSTARTS.map((item) => {
            const thumb = resolveYtThumbUrl(item.videoId, `https://i.ytimg.com/vi/${encodeURIComponent(item.videoId)}/hqdefault.jpg`);
            return `
              <button
                type="button"
                class="sh-tv-idle-card"
                data-tv-quickstart="${esc(item.videoId)}"
                data-title="${esc(item.title)}"
              >
                <img
                  class="sh-tv-idle-card__img js-yt-thumb"
                  src="${esc(thumb)}"
                  alt="${esc(item.label)}"
                  loading="lazy"
                  data-video-id="${esc(item.videoId)}"
                  data-thumb-stage="1"
                  data-thumb-title="${esc(item.label)}"
                  data-thumb-color="${esc(item.color)}"
                >
                <span class="sh-tv-idle-card__scrim" aria-hidden="true"></span>
                <span class="sh-tv-idle-card__badge">${icon('play', 11)}</span>
                <span class="sh-tv-idle-card__label">${esc(item.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function unmountTvIframeAndReset() {
    clearWallBarHideTimer();
    detachModalSlotObserver();
    if (tvPortalEl) {
      const media = tvPortalEl.querySelector('#sh-tv-media');
      if (media) media.replaceChildren();
      tvPortalEl.hidden = true;
      tvPortalEl.classList.remove('is-occluded', 'is-controls-visible', 'is-mode-transitioning');
      tvPortalEl.dataset.mode = 'hidden';
    }
    tvPortalState.videoId = '';
    tvPortalState.origin = '';
    tvPortalState.lastSentPlayState = null;
    tvPortalState.idleRendered = false;
    tvPortalState.theater = false;
    tvPortalState.mode = 'hidden';
    tvPortalState.pausedByUnrelatedOverlay = false;
    tvEmbedErrorCode = 0;
    stopCameraTransitionSync();
    detachYoutubeMessageListener();
    setTvAudioDuck(false);
  }

  function ensureTvPortalEl() {
    if (typeof document === 'undefined') return null;
    if (tvPortalEl && tvPortalEl.isConnected) return tvPortalEl;
    const host = getHostContainer();
    if (!host) return null;
    let el = document.getElementById('living-tv-player-portal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'living-tv-player-portal';
      el.className = 'living-tv-player-portal';
      el.dataset.mode = 'hidden';
      el.hidden = true;
      el.innerHTML = `
        <div id="sh-tv-media" class="sh-tv-media"></div>
        <div id="sh-tv-react-layer" class="hf-tv-react-layer" aria-hidden="true"></div>
        <button type="button" class="sh-tv-theater-btn" data-tv-portal="theater" aria-pressed="false" title="Toggle Theater View">Theater</button>
        <div class="sh-tv-wall-bar" role="toolbar" aria-label="Living Room TV Controls">
          <button type="button" class="sh-tv-pill sh-tv-pill--primary" data-tv-portal="toggle">Play</button>
          <button type="button" class="sh-tv-pill" data-tv-portal="mute">Mute</button>
          <button type="button" class="sh-tv-pill sh-tv-pill--cuddle" data-tv-portal="cuddle">Sit</button>
          <button type="button" class="sh-tv-pill sh-tv-pill--heart" data-tv-portal="react">Heart</button>
          <button type="button" class="sh-tv-pill sh-tv-pill--cinema" data-tv-portal="cinema">Cinema</button>
        </div>
        <button type="button" class="sh-tv-bar-peek" data-tv-portal="peek" aria-label="Show TV controls"></button>
      `;

      el.addEventListener('error', onThumbImageError, true);
      el.addEventListener('load', onThumbImageLoad, true);
      el.addEventListener('pointerenter', () => revealWallBar());
      el.addEventListener('pointermove', () => revealWallBar(), { passive: true });
      el.addEventListener('pointerdown', () => revealWallBar(), { passive: true });
      el.addEventListener('focusin', () => revealWallBar());
      el.addEventListener('pointerleave', () => {
        tvWallBarHovering = false;
        scheduleWallBarAutoHide();
      });

      const barEl = el.querySelector('.sh-tv-wall-bar');
      if (barEl) {
        barEl.addEventListener('pointerenter', () => {
          tvWallBarHovering = true;
          clearWallBarHideTimer();
        });
        barEl.addEventListener('pointerleave', () => {
          tvWallBarHovering = false;
          scheduleWallBarAutoHide();
        });
      }

      el.addEventListener('click', (ev) => {
        const quickBtn = ev.target.closest('[data-tv-quickstart]');
        if (quickBtn) {
          ev.stopPropagation();
          const vid = quickBtn.dataset.tvQuickstart;
          const title = quickBtn.dataset.title || '';
          if (vid && YOUTUBE_ID_RE.test(vid)) {
            loadLivingTvVideo(vid, title, { playing: true });
          }
          return;
        }

        const actBtn = ev.target.closest('[data-tv-portal]');
        if (!actBtn) return;
        ev.stopPropagation();
        const act = actBtn.dataset.tvPortal;
        const st = getState();
        const tv = ensureHouseState(st).living.tv;
        const now = Date.now();

        if (act === 'peek') {
          revealWallBar();
        } else if (act === 'cinema') {
          openLivingTvModal();
        } else if (act === 'theater') {
          tvPortalState.theater = !tvPortalState.theater;
          syncLivingTvStageOverlay();
          revealWallBar();
        } else if (act === 'toggle') {
          if (!tv.videoId) {
            openLivingTvModal();
            return;
          }
          toggleTvPlayPause(now);
          revealWallBar();
        } else if (act === 'mute') {
          tvPortalState.muted = !tvPortalState.muted;
          sendYoutubeCommand(tvPortalState.muted ? 'mute' : 'unMute');
          syncWallBarDom();
          revealWallBar();
        } else if (act === 'cuddle') {
          const cs = getSofaCuddleUiState();
          if (!cs.seated) {
            ctx.sitOnSofa?.('seat_living_sofa');
          } else {
            ctx.triggerSofaCuddle?.(cs.nextKind);
          }
          syncWallBarDom();
          addTimer(() => syncWallBarDom(), 120);
          revealWallBar();
        } else if (act === 'react') {
          const xPct = Math.round(14 + Math.random() * 72);
          playSfx('pop');
          spawnFloatingTvReaction('heart', xPct);
          sendHouseEvent('tv_react', { reactionId: 'heart', xPct });
          revealWallBar();
        }
      });

      host.appendChild(el);
    }
    tvPortalEl = el;
    return el;
  }

  function isUnrelatedOverlayBlockingTv(state) {
    if (rolePickerState) return true;
    if (activeModal && activeModal.kind !== 'living_tv') return true;
    if (typeof document === 'undefined') return false;
    if (document.body.classList.contains('game-active')) return true;
    const drawer = state?.ui?.activeDrawer;
    const drawerOpen = Boolean(drawer && !state?.ui?.sketchbookCollapsed);
    if (drawerOpen) {
      const view = document.documentElement.dataset.view || 'desktop';
      if (drawer === 'closet' || drawer === 'decor' || drawer === 'play') return true;
      if (view === 'iphone' || view === 'iphone-landscape' || view === 'ipad-portrait') return true;
    }
    const blockingIds = [
      'qol-modal-overlay',
      'welcome-overlay',
      'guidebook-overlay',
      'celebration-overlay',
      'ios-homescreen-coach',
    ];
    for (const id of blockingIds) {
      const node = document.getElementById(id);
      if (node && !node.hidden) return true;
    }
    const iosDlg = document.getElementById('ios-download-dialog');
    if (iosDlg && iosDlg.open) return true;
    return false;
  }

  function syncLivingHostResizeObserver(inLivingRoom) {
    if (typeof ResizeObserver !== 'function' || typeof document === 'undefined') return;
    if (!inLivingRoom || destroyed) {
      if (tvHostResizeObserver) {
        try { tvHostResizeObserver.disconnect(); } catch { /* ignore */ }
        tvHostResizeObserver = null;
      }
      tvHostObservedNodes.clear();
      return;
    }
    const targets = [];
    const host = getHostContainer();
    if (host) targets.push(host);
    const stage = document.getElementById('diorama-stage');
    if (stage) targets.push(stage);
    const svg = stage?.querySelector('.room-diorama-svg') || document.querySelector('.room-diorama-svg');
    if (svg) targets.push(svg);
    let same = tvHostResizeObserver && targets.length === tvHostObservedNodes.size;
    if (same) {
      for (const el of targets) {
        if (!tvHostObservedNodes.has(el)) {
          same = false;
          break;
        }
      }
    }
    if (same) return;
    if (tvHostResizeObserver) {
      try { tvHostResizeObserver.disconnect(); } catch { /* ignore */ }
    }
    tvHostObservedNodes = new Set(targets);
    tvHostResizeObserver = new ResizeObserver(() => {
      syncPortalGeometryNow();
      schedulePortalGeometrySync();
    });
    for (const el of targets) {
      tvHostResizeObserver.observe(el);
    }
  }

  function syncLivingOcclusionObserver(inLivingRoom) {
    syncLivingHostResizeObserver(inLivingRoom);
    syncLivingCameraTransitionListeners(inLivingRoom);
    if (typeof MutationObserver !== 'function' || typeof document === 'undefined') return;
    if (!inLivingRoom || destroyed) {
      if (tvOcclusionObserver) {
        try { tvOcclusionObserver.disconnect(); } catch { /* ignore */ }
        tvOcclusionObserver = null;
      }
      return;
    }
    if (tvOcclusionObserver) return;
    let rafPending = false;
    tvOcclusionObserver = new MutationObserver((mutations) => {
      if (destroyed) return;
      const cameraMutated = Array.isArray(mutations) && mutations.some((m) => m.attributeName === 'data-camera');
      if (cameraMutated) {
        syncPortalGeometryNow();
      }
      if (rafPending) return;
      rafPending = true;
      const run = () => {
        rafPending = false;
        if (!destroyed) syncLivingTvStageOverlay();
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
      else setTimeout(run, 16);
    });
    tvOcclusionObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    tvOcclusionObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-drawer-open', 'data-view'],
    });
    const gameScreen = document.getElementById('game-screen');
    if (gameScreen) {
      tvOcclusionObserver.observe(gameScreen, { attributes: true, attributeFilter: ['data-camera'] });
    }
    const watchIds = [
      'drawer-sheet',
      'play-overlay',
      'qol-modal-overlay',
      'welcome-overlay',
      'guidebook-overlay',
      'celebration-overlay',
      'ios-homescreen-coach',
      'ios-download-dialog',
    ];
    for (const id of watchIds) {
      const node = document.getElementById(id);
      if (node) {
        tvOcclusionObserver.observe(node, { attributes: true, attributeFilter: ['hidden', 'open'] });
      }
    }
  }

  function syncTvPortalMedia(tv, now = Date.now()) {
    if (!tvPortalEl) return;
    const media = tvPortalEl.querySelector('#sh-tv-media');
    if (!media) return;
    const vid = tv?.videoId || '';

    if (!vid) {
      const hadVideo = Boolean(tvPortalState.videoId);
      tvPortalState.videoId = '';
      tvPortalState.origin = '';
      tvPortalState.lastSentPlayState = null;
      tvPortalState.pausedByUnrelatedOverlay = false;
      tvEmbedErrorCode = 0;
      if (hadVideo) {
        detachYoutubeMessageListener();
        setTvAudioDuck(false);
      }
      if (!tvPortalState.idleRendered || hadVideo || !media.querySelector('.sh-tv-idle')) {
        tvPortalState.idleRendered = true;
        media.innerHTML = renderSmartTvIdleHtml();
      }
      updateTvFallbackNoticeDom();
      return;
    }

    const desiredOrigin = getCurrentYoutubeOrigin();
    const targetSec = Math.max(0, Math.floor(getEffectiveTvPosition(tv, now)));

    // ONLY rebuild #sh-tv-media when videoId or embed origin actually changed!
    if (tvPortalState.videoId !== vid || tvPortalState.origin !== desiredOrigin || !getTvIframe()) {
      tvPortalState.videoId = vid;
      tvPortalState.origin = desiredOrigin;
      tvPortalState.idleRendered = false;
      tvPortalState.lastSentPlayState = Boolean(tv.playing);
      tvEmbedErrorCode = 0;
      tvLastKnownPosSec = targetSec;
      tvLastKnownPosAt = now;
      attachYoutubeMessageListener();
      const src = buildYoutubeEmbedUrl(vid, {
        autoplay: tv.playing ? 1 : 0,
        startSec: targetSec,
        standard: tvUseStandardOrigin,
      });
      media.innerHTML = `
        <iframe
          id="sh-tv-iframe"
          title="${esc(tv.title || 'Living Room Watch-Together Video')}"
          src="${src}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
          referrerpolicy="strict-origin-when-cross-origin"
        ></iframe>
      `;
      const iframe = media.querySelector('#sh-tv-iframe');
      if (iframe) {
        iframe.addEventListener('load', () => {
          try {
            iframe.contentWindow?.postMessage(
              JSON.stringify({ event: 'listening', id: 1 }),
              desiredOrigin,
            );
            if (tvPortalState.muted) {
              sendYoutubeCommand('mute');
            }
          } catch {
            // ignore
          }
        });
      }
      setTvAudioDuck(Boolean(tv.playing));
      updateTvFallbackNoticeDom();
      return;
    }

    // Same videoId & origin already mounted: drift-compensated seek (>1.8s) + de-duped play/pause
    const localEst = tvLastKnownPosAt > 0
      ? tvLastKnownPosSec + (tv.playing ? Math.max(0, (now - tvLastKnownPosAt) / 1000) : 0)
      : targetSec;
    if (Math.abs(localEst - targetSec) > TV_DRIFT_SEEK_SEC) {
      sendYoutubeCommand('seekTo', [targetSec, true]);
      tvLastKnownPosSec = targetSec;
      tvLastKnownPosAt = now;
    }
    syncIframePlayState(Boolean(tv.playing));
  }

  function syncLivingTvStageOverlay() {
    syncCinemaDimVeil();
    const state = getState();
    const inLivingRoom = !destroyed && state?.activeRoomId === 'living' && !getActiveDestination(state);
    syncLivingOcclusionObserver(inLivingRoom);

    // Room exit: cleanly unmount iframe and reset portal state
    if (!inLivingRoom) {
      unmountTvIframeAndReset();
      return;
    }

    const houseLiving = ensureHouseState(state).living;
    const tv = houseLiving.tv;

    // Unrelated non-TV modal/drawer/minigame while still in Living Room: pause & hide via visibility (ZERO unmount!)
    if (isUnrelatedOverlayBlockingTv(state)) {
      if (tvPortalEl) {
        tvPortalEl.classList.add('is-occluded');
        if (tvPortalState.videoId && tvPortalState.lastSentPlayState !== false) {
          tvPortalState.pausedByUnrelatedOverlay = true;
          syncIframePlayState(false);
        }
      }
      return;
    }

    const el = ensureTvPortalEl();
    if (!el) return;
    const hostInfo = getHostLocalScale(getHostContainer());
    if (!hostInfo) return;

    const isCinemaModalOpen = activeModal?.kind === 'living_tv';
    const targetMode = isCinemaModalOpen
      ? 'modal'
      : (tvPortalState.theater ? 'theater' : 'wall');

    let rect = null;
    if (targetMode === 'modal') {
      rect = getModalSlotRect(hostInfo);
    } else if (targetMode === 'theater') {
      rect = getTheaterTvRect(hostInfo);
    } else {
      rect = getWallTvRect(hostInfo);
    }

    if (!rect || rect.width < 40 || rect.height < 24) {
      if (targetMode !== 'modal') {
        el.classList.add('is-occluded');
      }
      return;
    }

    el.hidden = false;
    el.classList.remove('is-occluded');
    setPortalMode(targetMode);
    applyPortalRect(el, rect);

    // Mount or sync media without reloading existing iframe
    syncTvPortalMedia(tv);

    // Resume playback cleanly if previously paused by an unrelated overlay
    if (tvPortalState.pausedByUnrelatedOverlay) {
      tvPortalState.pausedByUnrelatedOverlay = false;
      if (tv.videoId && tv.playing) {
        syncIframePlayState(true);
      }
    }

    syncWallBarDom();
    if (targetMode === 'modal') {
      clearWallBarHideTimer();
      el.classList.remove('is-controls-visible');
    } else if (!tv.videoId) {
      clearWallBarHideTimer();
      el.classList.add('is-controls-visible');
    } else if (el.classList.contains('is-controls-visible')) {
      scheduleWallBarAutoHide();
    }
  }

  function toggleTvPlayPause(now = Date.now()) {
    const state = getState();
    const tv = ensureHouseState(state).living.tv;
    if (!tv.videoId) return;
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
    // Decoupled from renderRoom(): patch portal + modal DOM in place!
    syncTvPortalMedia(tv, now);
    syncWallBarDom();
    patchLivingTvModalDynamicDom();
  }

  function setTvPortalMode(mode) {
    if (mode === 'modal') {
      openLivingTvModal();
      return;
    }
    if (activeModal?.kind === 'living_tv') {
      closeFeatureModal();
    }
    tvPortalState.theater = mode === 'theater';
    syncLivingTvStageOverlay();
    if (tvPortalState.theater) revealWallBar();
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
    if (onFocusStateChange) {
      onFocusStateChange();
    }
    if (externalFocusTick) {
      if (focusTickInterval) {
        clearInterval(focusTickInterval);
        focusTickInterval = null;
      }
      return;
    }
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

  function updateHouseMapDomInPlace(now = Date.now()) {
    if (!featureOverlayEl || !activeModal || activeModal.kind !== 'house_map') return;
    const state = getState();
    const ft = ensureHouseState(state).office.focusTimer;
    const focusLive = Boolean(ft?.active && Number(ft.endsAt) > now);
    const countdownEl = featureOverlayEl.querySelector('#hf-map-focus-countdown, [data-hf-map-countdown="office"]');
    if (focusLive && countdownEl) {
      const nextText = `FOCUS ${formatClock((ft.endsAt - now) / 1000)}`;
      if (countdownEl.textContent !== nextText) {
        countdownEl.textContent = nextText;
      }
    } else if (focusLive !== Boolean(countdownEl)) {
      renderActiveFeatureModal();
    }
  }

  /* --------------------------------------------------------------------------
     Feature Modal Renderers
     -------------------------------------------------------------------------- */

  function getDeduplicatedTvChatLines(state) {
    const raw = Array.isArray(state?.chatLog) && state.chatLog.length > 0
      ? state.chatLog.slice(-16)
      : tvRecentChats.slice(-16);
    const out = [];
    let prevKey = '';
    for (const m of raw) {
      if (!m || typeof m !== 'object') continue;
      const text = String(m.text || '').trim();
      if (!text) continue;
      const who = m.from || m.who || 'you';
      const name = String(m.name || getPartnerDisplayName(state, who) || 'Partner').trim();
      const key = `${name.toLowerCase()}::${text.toLowerCase()}`;
      if (key === prevKey) continue;
      prevKey = key;
      out.push({ who, name, text });
    }
    return out.slice(-10);
  }

  function renderTvChatLinesHtml(state) {
    const lines = getDeduplicatedTvChatLines(state);
    if (!lines.length) {
      return '<div class="hf-cinema-chat-empty">Whisper a cozy comment while you watch...</div>';
    }
    return lines
      .map((m) => `<div class="hf-cinema-chat-line"><strong>${esc(m.name)}:</strong> <span>${esc(m.text)}</span></div>`)
      .join('');
  }

  function renderTvTransportHtml(tv) {
    if (!tv?.videoId) {
      return '<span class="hf-cinema-hint">Pick a video to start</span>';
    }
    return `
      <button type="button" class="hf-btn hf-btn--sm ${tv.playing ? 'hf-btn--butter' : 'hf-btn--primary'}" data-hf-action="tv-toggle-play">
        <span>${tv.playing ? 'Pause' : 'Play'}</span>
      </button>
      <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-seek" data-delta="-15">-15s</button>
      <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-seek" data-delta="15">+15s</button>
      <button type="button" class="hf-btn hf-btn--sm hf-btn--sky" data-hf-action="tv-resync">Sync</button>
      <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-off">Off</button>
    `;
  }

  function renderLivingTvModalHtml() {
    const state = getState();
    const house = ensureHouseState(state);
    const tv = house.living.tv;
    const reactions = getTvReactions();
    const blanket = BLANKET_SWATCHES[house.living.blanketColor] || BLANKET_SWATCHES.cream;
    const queue = Array.isArray(tv.queue) ? tv.queue : [];
    const tvTab = activeModal?.tvTab === 'social' ? 'social' : 'browse';
    if (activeModal) activeModal.tvTab = tvTab;
    const isPlaying = Boolean(tv.videoId && tv.playing);

    return `
      <div class="hf-modal-card hf-modal-card--cinema">
        <!-- Slim 44px Theater Header -->
        <div class="hf-cinema-head">
          <div class="hf-cinema-head__now">
            <span id="hf-cinema-live-dot" class="hf-cinema-live-dot ${isPlaying ? 'is-live' : ''}" aria-hidden="true"></span>
            <h2 id="hf-modal-heading" class="hf-cinema-title">${tv.videoId ? esc(tv.title || 'Watching Together') : '<span class="hf-cinema-title-full">Living Room Cinema</span><span class="hf-cinema-title-short">Cinema</span>'}</h2>
          </div>
          <div class="hf-cinema-head__actions">
            <button type="button" class="hf-btn hf-btn--sm ${house.living.cinemaDim ? 'hf-btn--lavender' : ''}" data-hf-action="tv-toggle-dim" aria-pressed="${Boolean(house.living.cinemaDim)}">
              ${icon('moon', 13)}
              <span>${house.living.cinemaDim ? 'Lights' : 'Dim'}</span>
            </button>
            <button type="button" class="hf-btn hf-btn--sm ${house.living.fireplaceOn ? 'hf-btn--butter' : ''}" data-hf-action="tv-toggle-fireplace" aria-pressed="${Boolean(house.living.fireplaceOn)}">
              ${icon('fireplace', 13)}
              <span>Hearth</span>
            </button>
            <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-cycle-blanket" title="Cycle sofa blanket color">
              <span class="hf-cinema-swatch" style="background:${esc(blanket.hex)};" aria-hidden="true"></span>
              <span>${esc(blanket.label)}</span>
            </button>
            <button type="button" class="hf-btn hf-btn--icon hf-cinema-close" data-hf-action="close-modal" aria-label="Close Cinema">${icon('close', 15)}</button>
          </div>
        </div>

        <!-- Sleek 2-Column Theater Body (1.45fr Left Stage / 0.95fr Right Panel) -->
        <div class="hf-cinema-body">
          <!-- Left Column: Reserved 16:9 Stage Slot + Single Transport/Reaction Bar -->
          <div class="hf-cinema-main">
            <div id="hf-tv-stage-slot" class="hf-tv-stage" aria-label="Cinema Video Stage"></div>
            <div id="hf-tv-embed-notice" hidden></div>
            <div class="hf-cinema-bar">
              <div id="hf-cinema-transport" class="hf-cinema-transport">
                ${renderTvTransportHtml(tv)}
              </div>
              <div class="hf-cinema-reacts" role="group" aria-label="Couple reactions">
                ${reactions.slice(0, 5).map((rx) => `
                  <button
                    type="button"
                    class="hf-cinema-react-btn"
                    style="background:${esc(rx.bg || rx.color || '#FFFDF7')};"
                    data-hf-action="tv-react"
                    data-reaction-id="${esc(rx.id)}"
                    title="${esc(rx.label)}"
                    aria-label="Send ${esc(rx.label)} reaction"
                  >${icon(rx.icon || 'heart', 16)}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Right Column / Mobile Bottom Sheet: 2-Tab Browser + Social Panel -->
          <div class="hf-cinema-side">
            <div class="hf-cinema-tabs" role="tablist" aria-label="Cinema panel tabs">
              <button
                type="button"
                role="tab"
                aria-selected="${tvTab === 'browse'}"
                class="hf-cinema-tab ${tvTab === 'browse' ? 'is-active' : ''}"
                data-hf-action="tv-switch-tab"
                data-tab="browse"
              >Search &amp; Channels</button>
              <button
                type="button"
                role="tab"
                aria-selected="${tvTab === 'social'}"
                class="hf-cinema-tab ${tvTab === 'social' ? 'is-active' : ''}"
                data-hf-action="tv-switch-tab"
                data-tab="social"
              ><span id="hf-cinema-social-tab-label">Queue (${queue.length}) &amp; Chat</span></button>
            </div>

            <!-- Tab 1: Unified Smart Search + Category Chips + 2-Column Visual Grid -->
            <div class="hf-cinema-pane hf-cinema-pane--browse" data-pane="browse" ${tvTab === 'browse' ? '' : 'hidden'}>
              <form data-hf-form="tv-search" class="hf-cinema-search-form">
                <label class="sr-only" for="hf-yt-search-input">Search YouTube or paste link</label>
                <input
                  id="hf-yt-search-input"
                  name="query"
                  class="hf-input hf-cinema-search-input"
                  type="search"
                  value="${esc(ytSearchQuery)}"
                  placeholder="Search YouTube or paste link..."
                  autocomplete="off"
                >
                <button type="submit" class="hf-btn hf-btn--sm hf-btn--primary">Go</button>
              </form>
              <div class="hf-cinema-chips" role="group" aria-label="YouTube channels">
                ${YT_CATEGORIES.map((cat) => {
                  const active = !ytSearchQuery && ytSearchCategory === cat.id;
                  return `
                    <button
                      type="button"
                      class="hf-cinema-chip ${active ? 'is-active' : ''}"
                      data-hf-action="tv-search-cat"
                      data-category="${esc(cat.id)}"
                      aria-pressed="${active}"
                    >${esc(cat.label)}</button>
                  `;
                }).join('')}
              </div>
              <div id="hf-yt-results" class="hf-yt-results"></div>
            </div>

            <!-- Tab 2: Up-Next Queue (42%) + Live Couple Chat (58%) -->
            <div class="hf-cinema-pane hf-cinema-pane--social" data-pane="social" ${tvTab === 'social' ? '' : 'hidden'}>
              <div class="hf-cinema-queue">
                <div class="hf-cinema-section-label">Up Next (<span id="hf-tv-queue-count">${queue.length}</span>/${MAX_TV_QUEUE})</div>
                <div id="hf-tv-queue-list" class="hf-cinema-queue-list">
                  ${renderTvQueueItemsHtml(queue)}
                </div>
              </div>
              <div class="hf-cinema-chat">
                <div class="hf-cinema-section-label">Live Couple Chat</div>
                <div id="hf-tv-chat-lines" class="hf-cinema-chat-lines">
                  ${renderTvChatLinesHtml(state)}
                </div>
                <form data-hf-form="tv-chat" class="hf-cinema-chat-form">
                  <label class="sr-only" for="hf-tv-chat-input">Cinema couple chat</label>
                  <input id="hf-tv-chat-input" name="chat" class="hf-input hf-cinema-chat-input" maxlength="96" placeholder="Chat with your partner..." autocomplete="off">
                  <button type="submit" class="hf-btn hf-btn--sm hf-btn--rose">Send</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTvQueueItemsHtml(queue) {
    if (!Array.isArray(queue) || queue.length === 0) {
      return '<div class="hf-cinema-queue-empty">Queue is empty. Tap + Queue on any video to line up next!</div>';
    }
    return queue.map((item, idx) => {
      const vid = esc(item.videoId || '');
      const title = esc(item.title || item.videoId || 'Queued Video');
      const thumb = resolveYtThumbUrl(item.videoId, '');
      const stage = thumb.includes('/hqdefault.jpg') ? '1' : '0';
      const color = CURATED_COZY_PICKS[idx % CURATED_COZY_PICKS.length]?.color || '#FEF5D8';
      return `
        <div class="hf-cinema-queue-item">
          <img
            class="hf-cinema-queue-thumb js-yt-thumb"
            src="${esc(thumb)}"
            alt=""
            loading="lazy"
            data-video-id="${vid}"
            data-thumb-stage="${stage}"
            data-thumb-title="${title}"
            data-thumb-color="${esc(color)}"
          >
          <span class="hf-cinema-queue-title">${title}</span>
          <div class="hf-cinema-queue-actions">
            <button type="button" class="hf-btn hf-btn--sm hf-btn--matcha" data-hf-action="tv-queue-play" data-queue-id="${esc(item.id)}">Play</button>
            <button type="button" class="hf-btn hf-btn--sm" data-hf-action="tv-queue-remove" data-queue-id="${esc(item.id)}" aria-label="Remove from queue">X</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function switchCinemaTabInPlace(tab) {
    if (!activeModal || activeModal.kind !== 'living_tv' || !featureOverlayEl) return;
    const nextTab = tab === 'social' ? 'social' : 'browse';
    activeModal.tvTab = nextTab;
    for (const btn of featureOverlayEl.querySelectorAll('[data-hf-action="tv-switch-tab"]')) {
      const active = btn.dataset.tab === nextTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }
    const browsePane = featureOverlayEl.querySelector('.hf-cinema-pane[data-pane="browse"]');
    const socialPane = featureOverlayEl.querySelector('.hf-cinema-pane[data-pane="social"]');
    if (browsePane) browsePane.hidden = nextTab !== 'browse';
    if (socialPane) socialPane.hidden = nextTab !== 'social';
    if (nextTab === 'social') {
      const chatEl = featureOverlayEl.querySelector('#hf-tv-chat-lines');
      if (chatEl) chatEl.scrollTop = chatEl.scrollHeight;
    }
    schedulePortalGeometrySync();
  }

  function patchLivingTvModalDynamicDom() {
    if (!featureOverlayEl || !activeModal || activeModal.kind !== 'living_tv') return;
    const state = getState();
    const house = ensureHouseState(state);
    const tv = house.living.tv;
    const queue = Array.isArray(tv.queue) ? tv.queue : [];

    syncTvPortalMedia(tv);
    syncWallBarDom();

    const titleEl = featureOverlayEl.querySelector('#hf-modal-heading');
    if (titleEl) {
      titleEl.textContent = tv.videoId ? (tv.title || 'Watching Together') : 'Living Room Cinema';
    }
    const dotEl = featureOverlayEl.querySelector('#hf-cinema-live-dot');
    if (dotEl) {
      dotEl.classList.toggle('is-live', Boolean(tv.videoId && tv.playing));
    }

    const transportEl = featureOverlayEl.querySelector('#hf-cinema-transport');
    if (transportEl) {
      transportEl.innerHTML = renderTvTransportHtml(tv);
    }

    const qEl = featureOverlayEl.querySelector('#hf-tv-queue-list');
    if (qEl) qEl.innerHTML = renderTvQueueItemsHtml(queue);

    const qCountEl = featureOverlayEl.querySelector('#hf-tv-queue-count');
    if (qCountEl) qCountEl.textContent = String(queue.length);

    const socialTabLabel = featureOverlayEl.querySelector('#hf-cinema-social-tab-label');
    if (socialTabLabel) socialTabLabel.textContent = `Queue (${queue.length}) & Chat`;

    const dimBtn = featureOverlayEl.querySelector('[data-hf-action="tv-toggle-dim"]');
    if (dimBtn) {
      const isDim = Boolean(house.living.cinemaDim);
      dimBtn.setAttribute('aria-pressed', String(isDim));
      dimBtn.className = `hf-btn hf-btn--sm ${isDim ? 'hf-btn--lavender' : ''}`;
      dimBtn.innerHTML = `${icon('moon', 13)}<span>${isDim ? 'Lights' : 'Dim'}</span>`;
    }
    const fireBtn = featureOverlayEl.querySelector('[data-hf-action="tv-toggle-fireplace"]');
    if (fireBtn) {
      const fireOn = Boolean(house.living.fireplaceOn);
      fireBtn.setAttribute('aria-pressed', String(fireOn));
      fireBtn.className = `hf-btn hf-btn--sm ${fireOn ? 'hf-btn--butter' : ''}`;
      fireBtn.innerHTML = `${icon('fireplace', 13)}<span>Hearth</span>`;
    }
    const blankBtn = featureOverlayEl.querySelector('[data-hf-action="tv-cycle-blanket"]');
    if (blankBtn) {
      const b = BLANKET_SWATCHES[house.living.blanketColor] || BLANKET_SWATCHES.cream;
      blankBtn.innerHTML = `<span class="hf-cinema-swatch" style="background:${esc(b.hex)};" aria-hidden="true"></span><span>${esc(b.label)}</span>`;
    }
    const chatEl = featureOverlayEl.querySelector('#hf-tv-chat-lines');
    if (chatEl) {
      chatEl.innerHTML = renderTvChatLinesHtml(state);
      chatEl.scrollTop = chatEl.scrollHeight;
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
    const lh = ensureLivingHomeState(state);
    const now = Date.now();
    const buffs = getActiveHouseBuffs(state, now);
    const dish = house.kitchen.counterDish;
    const dishRecipe = dish ? findRecipe(dish.recipeId) : null;
    const tablePlates = lh.kitchen.tablePlates;
    const justCooked = activeModal?.justCooked || null;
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
              <p class="hf-sub">Cook 4-serving dishes &amp; set 2 steaming plates on the breakfast table!</p>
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

        ${justCooked ? `
          <div class="hf-banner ${justCooked.boosted ? 'hf-banner--matcha' : 'hf-banner--rose'}">
            <span style="display:inline-flex; align-items:center; gap:6px;">
              ${icon('heart', 16)}
              <span>${justCooked.boosted ? `Made With Extra Love! 2 steaming plates of ${esc(justCooked.label)} are on the table.` : `Fresh off the stove! Tap heart to finish ${esc(justCooked.label)} with Extra Love!`}</span>
            </span>
            ${justCooked.boosted ? `
              <span class="hf-pill hf-pill--rose">${icon('heart', 12)}<span>Extra Love!</span></span>
            ` : `
              <button type="button" class="hf-btn hf-btn--sm hf-btn--rose" data-hf-action="kitchen-extra-love">
                ${icon('heart', 14)}
                <span>Made With Extra Love!</span>
              </button>
            `}
          </div>
        ` : ''}

        ${tablePlates && Number(tablePlates.servingsLeft || 0) > 0 && !justCooked ? `
          <div class="hf-banner hf-banner--butter">
            <span>Breakfast Table: ${esc(tablePlates.label || 'Warm Meal')} (${Number(tablePlates.servingsLeft)} steaming ${Number(tablePlates.servingsLeft) === 1 ? 'plate' : 'plates'} ready!)</span>
          </div>
        ` : ''}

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
    return renderKitchenFridgeModalHtml(getState(), {
      noteColor: activeModal?.noteColor || 'butter',
      tab: activeModal?.tab || 'notes',
      now: Date.now(),
    });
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

    // For Living TV, preserve modal DOM & persistent portal when merely refreshing state!
    if (activeModal.kind === 'living_tv' && !initialOpen && overlay.querySelector('#hf-tv-stage-slot')) {
      patchLivingTvModalDynamicDom();
      schedulePortalGeometrySync();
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
      case 'sky_weather':
        html = renderSkyWeatherModalHtml(getState(), {
          myRole: getMyRole(),
          weatherLoading: Boolean(activeModal.weatherLoading),
          weatherStatus: activeModal.weatherStatus || '',
        });
        break;
      case 'loft_sleep':
        html = renderLoftSleepModalHtml(getState(), {
          myRole: getMyRole(),
          mode: activeModal.mode || 'bed',
          now: Date.now(),
        });
        break;
      case 'mail_slot':
        html = renderMailSlotModalHtml(getState(), {
          sealColor: activeModal.sealColor || 'rose',
          timing: activeModal.timing || 'now',
          giftCoins: activeModal.giftCoins || 0,
          draftTitle: activeModal.draftTitle || '',
          draftBody: activeModal.draftBody || '',
          now: Date.now(),
        });
        break;
      case 'bakery_bar':
        html = renderBakeryBarModalHtml(getState(), { now: Date.now() });
        break;
      case 'shared_easel':
        html = renderSharedEaselModalHtml(getState(), {
          draftPixels: activeModal.draftPixels,
          selectedColor: activeModal.selectedColor ?? 2,
        });
        break;
      case 'wall_polaroids':
        html = renderWallPolaroidsModalHtml(getState(), {
          canSnap: Boolean(onSnapPolaroid),
        });
        break;
      default:
        return;
    }

    overlay.hidden = false;
    overlay.innerHTML = html;

    if (activeModal.kind === 'living_tv') {
      renderYouTubeBrowserResults();
      attachModalSlotObserver();
      syncLivingTvStageOverlay();
      schedulePortalGeometrySync();
    } else {
      detachModalSlotObserver();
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
      detachModalSlotObserver();
    }
    activeModal = { kind, ...extra };
    renderActiveFeatureModal({ initialOpen: true });
    onModalStateChange(true, kind);
    syncLivingTvStageOverlay();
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
    syncLivingTvStageOverlay();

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
    // Decoupled from renderRoom(): toggle dim veil & patch modal/lamp in place!
    syncCinemaDimVeil();
    if (typeof document !== 'undefined') {
      const lampShade = document.querySelector('.living-lamp-prop path');
      if (lampShade) lampShade.setAttribute('fill', res.cinemaDim ? '#FFE08A' : '#FFF6DE');
    }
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
      const pbBadge = e.target.closest('[data-action="open-photo-booth"]');
      if (pbBadge && pbBadge.tagName.toLowerCase() !== 'button') {
        e.preventDefault();
        pbBadge.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        return;
      }
      const mapRoom = e.target.closest('[data-hf-map-room]');
      if (mapRoom && mapRoom.tagName.toLowerCase() !== 'button') {
        e.preventDefault();
        const rId = mapRoom.dataset.hfMapRoom;
        if (rId) {
          playSfx('woodClick', 'pop');
          closeFeatureModal();
          switchRoom(rId);
        }
        return;
      }
      const presetCard = e.target.closest('[data-hf-action="tv-preset"]');
      if (presetCard && presetCard.tagName.toLowerCase() !== 'button') {
        e.preventDefault();
        const vid = presetCard.dataset.videoId;
        const title = presetCard.dataset.title || '';
        if (vid && YOUTUBE_ID_RE.test(vid)) {
          loadLivingTvVideo(vid, title, { playing: true });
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
    // Decoupled from renderRoom(): sit avatars directly and update portal/modal in place!
    if (state.activeRoomId === 'living' && typeof ctx.sitOnSofa === 'function') {
      try { ctx.sitOnSofa('seat_living_sofa'); } catch { /* ignore */ }
    }
    syncLivingTvStageOverlay();
    if (activeModal?.kind === 'living_tv') {
      patchLivingTvModalDynamicDom();
    } else if (tvPortalState.mode === 'wall' || tvPortalState.mode === 'theater') {
      revealWallBar();
    }
  }

  function onFeatureOverlayClick(e) {
    // 0. Studio Photo Booth shortcut badge inside House Floorplan Map (Home Office / Studio)
    const pbShortcut = e.target.closest('[data-action="open-photo-booth"]');
    if (pbShortcut) {
      closeFeatureModal();
      if (pbShortcut.dataset?.pbRoom && (getState()?.activeRoomId || 'bakery') !== pbShortcut.dataset.pbRoom) {
        switchRoom(pbShortcut.dataset.pbRoom);
      }
      return;
    }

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

    // 3b. Keyboard click on 16x16 Shared Easel cell (pointer clicks already paint on pointerdown)
    if (e.detail === 0 && activeModal?.kind === 'shared_easel') {
      const kCell = e.target.closest('.easel-cell');
      if (kCell) {
        paintEaselCellEl(kCell);
        return;
      }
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
      case 'tv-switch-tab':
        playSfx('woodClick', 'pop');
        switchCinemaTabInPlace(btn.dataset.tab || 'browse');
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
        const cat = btn.dataset.category || 'cozy';
        const qInput = featureOverlayEl?.querySelector('#hf-yt-search-input');
        if (qInput) qInput.value = '';
        playSfx('woodClick', 'pop');
        if (cat === 'cozy' && ytSearchResults.length === 0) {
          ytSearchResults = buildCozyPicksResults();
        }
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
        toggleTvPlayPause(now);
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
        // Explicit tv-off: cleanly unmount iframe & reset portal media state (no renderRoom!)
        tvPortalState.videoId = '';
        tvPortalState.origin = '';
        tvPortalState.lastSentPlayState = null;
        tvPortalState.idleRendered = false;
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
        const lh = ensureLivingHomeState(state);
        lh.kitchen.tablePlates = {
          dishId: res.recipe.id,
          label: res.recipe.name,
          servingsLeft: 2,
          platedAt: now,
        };
        if (activeModal && activeModal.kind === 'cooking') {
          activeModal.justCooked = {
            dishId: res.recipe.id,
            label: res.recipe.name,
            boosted: false,
          };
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
        onLivingHomeChange();
        broadcastLivingHome('kitchen_cook', { tablePlates: lh.kitchen.tablePlates });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(`Cooked ${res.recipe.name}! 2 steaming plates set on the breakfast table.`, {
          icon: 'stovePot',
          tone: 'butter',
          duration: 2600,
        });
        break;
      }
      case 'kitchen-extra-love': {
        const lh = ensureLivingHomeState(state);
        if (activeModal?.justCooked && !activeModal.justCooked.boosted) {
          activeModal.justCooked.boosted = true;
          lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
          playSfx('chime', 'pop');
          popWord('EXTRA LOVE!', { tone: 'rose' });
          const coop = getCoop();
          try { coop?.spawnFxAt?.(256, 352, 'hearts'); } catch { /* ignore */ }
          onLivingHomeChange();
          broadcastLivingHome('kitchen_extra_love');
          persist({ sync: true });
          renderHud();
          renderActiveFeatureModal();
          showToast('Made With Extra Love! Two steaming plates are waiting on the breakfast table.', {
            icon: 'heart',
            tone: 'rose',
            duration: 2400,
          });
        }
        break;
      }
      case 'kitchen-eat-dish':
        handleEatCounterDish();
        break;
      case 'open-fridge-from-cooking':
        playSfx('woodClick', 'pop');
        openFridgeModal('notes');
        break;
      case 'open-cooking-from-fridge':
        playSfx('woodClick', 'pop');
        openCookingModal();
        break;
      case 'fridge-switch-tab': {
        const nextTab = btn.dataset.tab === 'pantry' ? 'pantry' : 'notes';
        if (activeModal && activeModal.kind === 'fridge') {
          activeModal.tab = nextTab;
          playSfx('woodClick', 'pop');
          renderActiveFeatureModal();
        }
        break;
      }
      case 'pantry-restock': {
        const lh = ensureLivingHomeState(state);
        const today = localTodayStr(now);
        if (lh.kitchen.marketRestockDate === today) {
          showToast('Morning Market Basket already unpacked today!', { icon: 'berries', tone: 'matcha' });
          break;
        }
        for (const item of getKitchenPantryList()) {
          const cur = Math.max(0, Number(lh.kitchen.pantry[item.id] || 0));
          lh.kitchen.pantry[item.id] = Math.min(99, cur + 2);
        }
        lh.kitchen.marketRestockDate = today;
        lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
        playSfx('playDoorBell', 'chime', 'pop');
        popWord('FRESH!', { tone: 'matcha' });
        onLivingHomeChange();
        broadcastLivingHome('pantry_restock');
        persist({ sync: true });
        renderHud();
        renderActiveFeatureModal();
        showToast('Unpacked the Morning Market Basket! +2 to every pantry staple.', {
          icon: 'berries',
          tone: 'matcha',
          duration: 2400,
        });
        break;
      }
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

      /* ----- v26 Sky & Weather Window ----- */
      case 'sky-toggle-auto-light': {
        state.autoLighting = !Boolean(state.autoLighting);
        if (state.autoLighting) {
          state.lighting = resolveAutoLighting(new Date(now));
        }
        playSfx('woodClick', 'pop');
        onLightingChange(state.lighting);
        onLivingHomeChange();
        broadcastLivingHome('sky_lighting', {
          lighting: state.lighting,
          autoLighting: state.autoLighting,
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(
          state.autoLighting
            ? `Auto Local Time ON (${LIGHTING_META[state.lighting]?.label || 'Day'})`
            : 'Auto Local Time OFF',
          { icon: LIGHTING_META[state.lighting]?.icon || 'sun', tone: 'sky', duration: 1800 },
        );
        break;
      }
      case 'sky-set-lighting': {
        const nextMode = String(btn.dataset.lighting || '').trim();
        if (!LIGHTING_CYCLE.includes(nextMode)) break;
        state.autoLighting = false;
        state.lighting = nextMode;
        playSfx('woodClick', 'pop');
        onLightingChange(nextMode);
        onLivingHomeChange();
        broadcastLivingHome('sky_lighting', {
          lighting: state.lighting,
          autoLighting: false,
        });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        break;
      }
      case 'sky-weather-mode': {
        const lh = ensureLivingHomeState(state);
        const nextMode = btn.dataset.mode === 'manual' ? 'manual' : 'auto';
        lh.weather.mode = nextMode;
        lh.weather.enabled = true;
        playSfx('woodClick', 'pop');
        onLivingHomeChange();
        broadcastLivingHome('weather_mode');
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        break;
      }
      case 'sky-set-weather': {
        const lh = ensureLivingHomeState(state);
        const wxId = String(btn.dataset.weather || '').trim();
        if (!VALID_WEATHER_SET.has(wxId)) break;
        lh.weather.enabled = true;
        lh.weather.mode = 'manual';
        lh.weather.manual = wxId;
        playSfx('pop');
        onLivingHomeChange();
        broadcastLivingHome('weather_manual');
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        break;
      }

      /* ----- v26 Loft Sleep, Tuck-In, Bed Make & Wish Jar ----- */
      case 'loft-toggle-sleep': {
        const lh = ensureLivingHomeState(state);
        const myWho = getMyRole();
        const partnerWho = myWho === 'her' ? 'you' : 'her';
        const nextSleep = !Boolean(lh.loft.sleeping[myWho]);
        lh.loft.sleeping[myWho] = nextSleep;
        if (nextSleep) {
          state.roomDim = true;
          const coop = getCoop();
          if (state.activeRoomId === 'loft') {
            try { coop?.sitOnSeat?.('seat_loft_bed', { silent: true }); } catch { /* ignore */ }
          }
          try { coop?.triggerCoupleActivityPose?.('sleep_tucked', { who: myWho, persistent: true }); } catch { /* ignore */ }
        } else {
          if (!lh.loft.sleeping[partnerWho]) {
            state.roomDim = false;
          }
          const coop = getCoop();
          try { coop?.standUp?.(); } catch { /* ignore */ }
        }
        playSfx('playFabricRustle', 'paper', 'pop');
        syncCinemaDimVeil();
        onLivingHomeChange();
        broadcastLivingHome('loft_sleep');
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(nextSleep ? 'Tucked into the cloud bed! Sweet dreams.' : 'Good morning! Stretched out of bed.', {
          icon: nextSleep ? 'moon' : 'sun',
          tone: 'lavender',
          duration: 2100,
        });
        break;
      }
      case 'loft-tuck-in': {
        const lh = ensureLivingHomeState(state);
        const myWho = getMyRole();
        const partnerWho = myWho === 'her' ? 'you' : 'her';
        const partnerName = getPartnerDisplayName(state, partnerWho) || 'Partner';
        lh.loft.tuckedBy[partnerWho] = myWho;
        lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
        playSfx('chime', 'bell', 'pop');
        popWord('TUCKED!', { tone: 'rose' });
        const coop = getCoop();
        try { coop?.spawnFxAt?.(230, 352, 'hearts'); } catch { /* ignore */ }
        onLivingHomeChange();
        broadcastLivingHome('loft_tuck');
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(
          lh.loft.sleeping[partnerWho]
            ? `Tucked ${partnerName} in and kissed their forehead!`
            : `Sent a gentle forehead kiss & tuck-in to ${partnerName}!`,
          { icon: 'cheekKiss', tone: 'rose', duration: 2400 },
        );
        break;
      }
      case 'loft-make-bed': {
        const lh = ensureLivingHomeState(state);
        const today = localTodayStr(now);
        if (lh.loft.bedMadeDate === today) {
          showToast('Cloud quilt is already neatly made today!', { icon: 'check', tone: 'matcha' });
          break;
        }
        lh.loft.bedMadeDate = today;
        state.coins = Math.max(0, Number(state.coins || 0) + 5);
        lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
        playSfx('playFabricRustle', 'paper', 'pop');
        popWord('+5c', { tone: 'butter' });
        onLivingHomeChange();
        broadcastLivingHome('loft_bed_made');
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast('Smoothed the rumpled cloud quilt! +5 Honey Coins', {
          icon: 'pillow',
          tone: 'butter',
          duration: 2300,
        });
        break;
      }

      /* ----- v26 Brass Door Mail Slot ----- */
      case 'mail-open': {
        const mailId = String(btn.dataset.mailId || '');
        const lh = ensureLivingHomeState(state);
        const letter = lh.mail.find((m) => m && m.id === mailId);
        if (!letter) break;
        const wasOpened = Boolean(letter.openedAt);
        if (!wasOpened) {
          letter.openedAt = now;
          const gift = Math.max(0, Number(letter.giftCoins || 0));
          if (gift > 0) {
            state.coins = Math.max(0, Number(state.coins || 0) + gift);
            popWord(`+${gift}c!`, { tone: 'butter' });
          }
          playSfx('paper', 'chime', 'pop');
          onLivingHomeChange();
          broadcastLivingHome('mail_open', { mailId });
          persist({ sync: true });
          renderRoom();
          renderHud();
          renderActiveFeatureModal();
          showToast(
            gift > 0 ? `Opened letter & received +${gift} Honey Coins!` : 'Broke the wax seal and opened your letter!',
            { icon: 'heart', tone: 'rose', duration: 2400 },
          );
        }
        break;
      }
      case 'mail-pick-seal': {
        if (!activeModal || activeModal.kind !== 'mail_slot') break;
        syncMailDraftFromDom();
        const nextSeal = String(btn.dataset.seal || 'rose');
        if (MAIL_SEAL_SWATCHES.some((s) => s.id === nextSeal)) {
          activeModal.sealColor = nextSeal;
          playSfx('woodClick', 'pop');
          renderActiveFeatureModal();
        }
        break;
      }
      case 'mail-pick-timing': {
        if (!activeModal || activeModal.kind !== 'mail_slot') break;
        syncMailDraftFromDom();
        const nextTiming = String(btn.dataset.timing || 'now');
        if (MAIL_TIMING_OPTIONS.some((t) => t.id === nextTiming)) {
          activeModal.timing = nextTiming;
          playSfx('woodClick', 'pop');
          renderActiveFeatureModal();
        }
        break;
      }
      case 'mail-pick-gift': {
        if (!activeModal || activeModal.kind !== 'mail_slot') break;
        syncMailDraftFromDom();
        const amt = Number(btn.dataset.gift || 0);
        if (MAIL_GIFT_OPTIONS.includes(amt)) {
          activeModal.giftCoins = amt;
          playSfx('woodClick', 'pop');
          renderActiveFeatureModal();
        }
        break;
      }

      /* ----- v26 Bakery Espresso & Pastry Bar ----- */
      case 'bakery-pour-drink': {
        const drinkId = String(btn.dataset.drinkId || '');
        const menu = getBakeryDrinkList();
        const drink = menu.find((d) => d.id === drinkId) || menu[0];
        if (!drink) break;
        const lh = ensureLivingHomeState(state);
        const expiresAt = now + BAKERY_CARRY_DURATION_MS;
        const carried = { kind: drink.id, label: drink.label, expiresAt };
        lh.bakery.carriedDrink.you = { ...carried };
        lh.bakery.carriedDrink.her = { ...carried };

        const today = localTodayStr(now);
        const firstSipToday = lh.bakery.morningToastDate !== today;
        if (firstSipToday) {
          lh.bakery.morningToastDate = today;
          state.coins = Math.max(0, Number(state.coins || 0) + 5);
          lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
          popWord('+5c SIP!', { tone: 'butter' });
        } else {
          popWord('POURED!', { tone: 'matcha' });
        }

        playSfx('playDoorBell', 'bell', 'pop');
        addTimer(() => playSfx('playTeaPour', 'pourTick', 'playPop', 'pop'), 110);
        try {
          onCarryDrink({
            kind: drink.id,
            label: drink.label,
            pastry: drink.pastry,
            expiresAt,
            by: getMyRole(),
          });
        } catch { /* ignore */ }
        onLivingHomeChange();
        broadcastLivingHome('bakery_bar', { drinkId: drink.id });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        showToast(
          firstSipToday
            ? `Poured two steaming mugs of ${drink.label}! +5c First Sip Together.`
            : `Poured two fresh steaming mugs of ${drink.label}!`,
          { icon: 'matcha', tone: 'matcha', duration: 2400 },
        );
        break;
      }

      /* ----- v26 Shared 16x16 Gouache Studio Easel ----- */
      case 'easel-pick-color': {
        if (!activeModal || activeModal.kind !== 'shared_easel') break;
        const palette = getEaselPalette();
        const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(Number(btn.dataset.colorIdx || 0))));
        activeModal.selectedColor = idx;
        playSfx('woodClick', 'pop');
        renderActiveFeatureModal();
        break;
      }
      case 'easel-clear': {
        if (!activeModal || activeModal.kind !== 'shared_easel') break;
        activeModal.draftPixels = '0'.repeat(256);
        playSfx('woodClick', 'pop');
        renderActiveFeatureModal();
        break;
      }
      case 'easel-save': {
        if (!activeModal || activeModal.kind !== 'shared_easel') break;
        const lh = ensureLivingHomeState(state);
        const normalized = normalizeEaselPixels(activeModal.draftPixels || lh.office.canvasPixels);
        const isBlank = /^0+$/.test(normalized);
        lh.office.canvasPixels = isBlank ? '' : normalized;
        lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
        playSfx('playBrushStroke', 'chime', 'pop');
        popWord('ART SAVED!', { tone: 'matcha' });
        onLivingHomeChange();
        broadcastLivingHome('shared_easel', { canvasPixels: lh.office.canvasPixels });
        persist({ sync: true });
        renderRoom();
        renderHud();
        showToast('Saved your 16x16 gouache painting onto the Studio easel!', {
          icon: 'brush',
          tone: 'matcha',
          duration: 2400,
        });
        break;
      }

      /* ----- v26 Living Wall Polaroids Picker ----- */
      case 'polaroid-snap': {
        playSfx('shutter', 'pop');
        if (typeof onSnapPolaroid === 'function') {
          try {
            const res = onSnapPolaroid();
            if (res && typeof res.then === 'function') {
              res.then(() => {
                if (!destroyed && activeModal?.kind === 'wall_polaroids') {
                  renderActiveFeatureModal();
                }
              }).catch(() => {});
            }
          } catch { /* ignore */ }
        } else {
          const snapId = `pol_${now}_${Math.random().toString(36).slice(2, 6)}`;
          const activeRoom = state.activeRoomId || 'bakery';
          const rm = getRoomMeta(activeRoom);
          if (!Array.isArray(state.scrapbook)) state.scrapbook = [];
          state.scrapbook.push({
            id: snapId,
            roomId: activeRoom,
            title: `${rm.shortLabel} Moment`,
            caption: `Cozy snapshot in ${rm.name}`,
            dateLabel: formatLetterTime(now),
            lighting: state.lighting || 'day',
          });
          if (state.scrapbook.length > 36) state.scrapbook = state.scrapbook.slice(-36);
          persist({ sync: true });
        }
        renderActiveFeatureModal();
        break;
      }
      case 'polaroid-toggle-pin': {
        const pid = String(btn.dataset.polaroidId || '').trim();
        if (!pid) break;
        const lh = ensureLivingHomeState(state);
        const cur = Array.isArray(lh.polaroids.pinnedIds) ? lh.polaroids.pinnedIds.slice() : [];
        const existingIdx = cur.indexOf(pid);
        if (existingIdx >= 0) {
          cur.splice(existingIdx, 1);
          playSfx('woodClick', 'pop');
          showToast('Removed Polaroid from wall frame.', { icon: 'camera', tone: 'butter', duration: 1700 });
        } else if (cur.length >= 3) {
          playSfx('woodClick', 'pop');
          showToast('All 3 wall frames are filled! Unpin one above to swap.', { icon: 'pin', tone: 'butter', duration: 2200 });
          break;
        } else {
          cur.push(pid);
          playSfx('pop', 'chime');
          showToast('Pinned Polaroid onto your living home walls!', { icon: 'pin', tone: 'rose', duration: 2000 });
        }
        lh.polaroids.pinnedIds = cur.slice(0, 3);
        onLivingHomeChange();
        broadcastLivingHome('wall_polaroids', { pinnedIds: lh.polaroids.pinnedIds });
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        break;
      }

      default:
        break;
    }
  }

  function syncMailDraftFromDom() {
    if (!featureOverlayEl || !activeModal || activeModal.kind !== 'mail_slot') return;
    const titleEl = featureOverlayEl.querySelector('#hf-mail-title');
    const bodyEl = featureOverlayEl.querySelector('#hf-mail-body');
    if (titleEl) activeModal.draftTitle = String(titleEl.value || '');
    if (bodyEl) activeModal.draftBody = String(bodyEl.value || '');
  }

  async function fetchCityWeatherSafe(city) {
    const cleanCity = cleanShortText(city, 48);
    if (!cleanCity || typeof fetch !== 'function') return null;
    const base = getApiBaseUrl(getNet());
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), WEATHER_FETCH_TIMEOUT_MS) : null;
    try {
      const resp = await fetch(`${base}/api/weather?city=${encodeURIComponent(cleanCity)}`, {
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined,
      });
      if (!resp.ok) return null;
      const json = await resp.json();
      if (!json || typeof json !== 'object') return null;
      const condition = VALID_WEATHER_SET.has(json.condition) ? json.condition : 'clear';
      const tempRaw = Number(json.tempC);
      return {
        condition,
        label: cleanShortText(json.label || capitalizeWord(condition), 48) || 'Clear Skies',
        tempC: Number.isFinite(tempRaw) ? Math.max(-60, Math.min(60, Math.round(tempRaw))) : 21,
        city: cleanShortText(json.city || cleanCity, 48) || cleanCity,
        fetchedAt: Date.now(),
        fallback: Boolean(json.fallback),
      };
    } catch {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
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
      const rawQuery = String(qInput?.value || '').trim();
      const pastedVid = parseYouTubeVideoId(rawQuery);
      if (pastedVid) {
        const preset = getTvPresets().find((p) => p.videoId === pastedVid) || CURATED_COZY_PICKS.find((p) => p.videoId === pastedVid);
        if (qInput) qInput.value = '';
        loadLivingTvVideo(pastedVid, preset ? preset.title : `YouTube (${pastedVid})`, { playing: true });
        showToast('Loaded your YouTube link for both of you!', { icon: 'tvScreen', tone: 'matcha', duration: 1700 });
        return;
      }
      runYouTubeSearch({ q: rawQuery });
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
      const prevLen = Array.isArray(state.chatLog) ? state.chatLog.length : 0;
      sendChatMessage(text);
      const nextLen = Array.isArray(state.chatLog) ? state.chatLog.length : 0;
      if (nextLen <= prevLen) {
        tvRecentChats.push({ who: myRole, name: getPartnerDisplayName(state, myRole), text, ts: now });
        if (tvRecentChats.length > 12) tvRecentChats = tvRecentChats.slice(-12);
      }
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
    } else if (kind === 'sky-weather-cities') {
      const lh = ensureLivingHomeState(state);
      const myRole = getMyRole();
      const partnerRole = myRole === 'her' ? 'you' : 'her';
      const yourCity = cleanShortText(form.querySelector('input[name="yourCity"]')?.value || '', 48);
      const partnerCity = cleanShortText(form.querySelector('input[name="partnerCity"]')?.value || '', 48);
      lh.weather.cities[myRole] = yourCity;
      lh.weather.cities[partnerRole] = partnerCity;
      if (!yourCity) lh.weather.cache[myRole] = null;
      if (!partnerCity) lh.weather.cache[partnerRole] = null;
      lh.weather.enabled = true;
      lh.weather.mode = 'auto';

      if (!yourCity && !partnerCity) {
        if (activeModal?.kind === 'sky_weather') {
          activeModal.weatherStatus = 'Cleared city skies. Pick a manual mood or type a city!';
        }
        onLivingHomeChange();
        broadcastLivingHome('weather_cities');
        persist({ sync: true });
        renderRoom();
        renderHud();
        renderActiveFeatureModal();
        return;
      }

      if (activeModal?.kind === 'sky_weather') {
        activeModal.weatherLoading = true;
        activeModal.weatherStatus = 'Checking skies...';
        renderActiveFeatureModal();
      }

      Promise.all([
        yourCity ? fetchCityWeatherSafe(yourCity) : Promise.resolve(null),
        partnerCity ? fetchCityWeatherSafe(partnerCity) : Promise.resolve(null),
      ]).then(([mine, theirs]) => {
        if (destroyed) return;
        const latestState = getState();
        const latestLh = ensureLivingHomeState(latestState);
        let offlineUsed = false;

        if (yourCity) {
          if (mine) {
            latestLh.weather.cache[myRole] = {
              condition: mine.condition,
              label: mine.label,
              tempC: mine.tempC,
              city: mine.city,
              fetchedAt: mine.fetchedAt,
            };
          } else {
            offlineUsed = true;
            if (!latestLh.weather.cache[myRole]) {
              latestLh.weather.cache[myRole] = {
                condition: latestLh.weather.manual || 'clear',
                label: 'Clear Skies',
                tempC: 21,
                city: yourCity,
                fetchedAt: Date.now(),
              };
            }
          }
        }
        if (partnerCity) {
          if (theirs) {
            latestLh.weather.cache[partnerRole] = {
              condition: theirs.condition,
              label: theirs.label,
              tempC: theirs.tempC,
              city: theirs.city,
              fetchedAt: theirs.fetchedAt,
            };
          } else {
            offlineUsed = true;
            if (!latestLh.weather.cache[partnerRole]) {
              latestLh.weather.cache[partnerRole] = {
                condition: latestLh.weather.manual || 'clear',
                label: 'Clear Skies',
                tempC: 21,
                city: partnerCity,
                fetchedAt: Date.now(),
              };
            }
          }
        }

        if (activeModal?.kind === 'sky_weather') {
          activeModal.weatherLoading = false;
          activeModal.weatherStatus = offlineUsed
            ? 'Offline fallback active - you can also pick Manual weather anytime.'
            : 'Updated live skies for your cities!';
        }
        playSfx('chime', 'pop');
        onLivingHomeChange();
        broadcastLivingHome('weather_cities');
        persist({ sync: true });
        renderRoom();
        renderHud();
        if (activeModal?.kind === 'sky_weather') renderActiveFeatureModal();
      });
    } else if (kind === 'loft-wakeup-note') {
      const lh = ensureLivingHomeState(state);
      const myWho = getMyRole();
      const partnerWho = myWho === 'her' ? 'you' : 'her';
      const noteText = cleanShortText(form.querySelector('input[name="note"]')?.value || '', 80);
      lh.loft.wakeupNotes[partnerWho] = noteText;
      playSfx('paper', 'pop');
      onLivingHomeChange();
      broadcastLivingHome('loft_wakeup_note');
      persist({ sync: true });
      renderRoom();
      renderActiveFeatureModal();
      showToast(
        noteText ? 'Folded your morning wake-up note onto the nightstand!' : 'Cleared the nightstand note.',
        { icon: 'notes', tone: 'butter', duration: 2100 },
      );
    } else if (kind === 'loft-wish-add') {
      const input = form.querySelector('input[name="wish"]');
      const text = cleanShortText(input?.value || '', 100);
      if (!text) return;
      const lh = ensureLivingHomeState(state);
      const myWho = getMyRole();
      lh.loft.wishes.unshift({
        id: `wish_${now}_${Math.random().toString(36).slice(2, 6)}`,
        text,
        by: myWho,
        createdAt: now,
      });
      lh.loft.wishes = lh.loft.wishes.slice(0, MAX_LOFT_WISHES);
      lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
      if (input) input.value = '';
      playSfx('chime', 'pop');
      popWord('WISH!', { tone: 'lavender' });
      onLivingHomeChange();
      broadcastLivingHome('loft_wish');
      persist({ sync: true });
      renderHud();
      renderActiveFeatureModal();
      showToast('Dropped your shooting-star wish into the skylight jar!', {
        icon: 'jarStar',
        tone: 'lavender',
        duration: 2200,
      });
    } else if (kind === 'mail-compose') {
      const titleInput = form.querySelector('input[name="title"]');
      const bodyInput = form.querySelector('textarea[name="body"]');
      const title = cleanShortText(titleInput?.value || '', 48) || 'Cozy Letter';
      const body = cleanShortText(bodyInput?.value || '', 140);
      if (!body) return;
      const sealColor = MAIL_SEAL_SWATCHES.some((s) => s.id === activeModal?.sealColor) ? activeModal.sealColor : 'rose';
      const timing = MAIL_TIMING_OPTIONS.some((t) => t.id === activeModal?.timing) ? activeModal.timing : 'now';
      const giftCoins = MAIL_GIFT_OPTIONS.includes(Number(activeModal?.giftCoins)) ? Number(activeModal.giftCoins) : 0;

      if (giftCoins > 0 && Number(state.coins || 0) < giftCoins) {
        showToast(`Need ${giftCoins - Number(state.coins || 0)} more Honey Coins to tuck that gift inside!`, {
          icon: 'coin',
          tone: 'butter',
        });
        return;
      }
      if (giftCoins > 0) {
        state.coins = Math.max(0, Number(state.coins || 0) - giftCoins);
      }

      const lh = ensureLivingHomeState(state);
      const myWho = getMyRole();
      const partnerWho = myWho === 'her' ? 'you' : 'her';
      const deliverAt = computeMailDeliverAt(timing, now);
      lh.mail.unshift({
        id: `mail_${now}_${Math.random().toString(36).slice(2, 6)}`,
        from: myWho,
        to: partnerWho,
        title,
        body,
        sealColor,
        giftCoins,
        deliverAt,
        createdAt: now,
        openedAt: 0,
      });
      lh.mail = lh.mail.slice(0, 30);
      lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;

      if (activeModal && activeModal.kind === 'mail_slot') {
        activeModal.draftTitle = '';
        activeModal.draftBody = '';
        activeModal.giftCoins = 0;
        activeModal.timing = 'now';
      }
      playSfx('paper', 'playDoorBell', 'chime', 'pop');
      popWord('MAILED!', { tone: 'rose' });
      onLivingHomeChange();
      broadcastLivingHome('mail_send');
      persist({ sync: true });
      renderRoom();
      renderHud();
      renderActiveFeatureModal();
      showToast(
        deliverAt > now ? 'Wax-sealed letter scheduled for delivery!' : 'Slipped your wax-sealed letter through the mail slot!',
        { icon: 'send', tone: 'rose', duration: 2400 },
      );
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
        let needsSvgRender = false;
        if (act === 'fireplace' && typeof data.fireplaceOn === 'boolean') {
          house.living.fireplaceOn = data.fireplaceOn;
          house.living.updatedAt = Math.max(Number(house.living.updatedAt || 0), ts);
          needsSvgRender = true;
        } else if (act === 'dim' && typeof data.cinemaDim === 'boolean') {
          house.living.cinemaDim = data.cinemaDim;
          house.living.updatedAt = Math.max(Number(house.living.updatedAt || 0), ts);
        } else if (act === 'blanket' && HOUSE_BLANKET_COLORS.includes(data.blanketColor)) {
          house.living.blanketColor = data.blanketColor;
          house.living.updatedAt = Math.max(Number(house.living.updatedAt || 0), ts);
          needsSvgRender = true;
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
          if (needsSvgRender) {
            renderRoom();
          } else {
            syncLivingTvStageOverlay();
          }
        }
        if (activeModal?.kind === 'living_tv') patchLivingTvModalDynamicDom();
        if (activeModal?.kind === 'house_map') renderActiveFeatureModal();
        return true;
      }

      case 'tv_react': {
        const rxId = String(data.reactionId || 'heart');
        const xPct = Number(data.xPct || 50);
        const inLiving = state.activeRoomId === 'living' && !getActiveDestination(state);
        if (activeModal?.kind === 'living_tv' || (inLiving && tvPortalEl && !tvPortalEl.hidden && !tvPortalEl.classList.contains('is-occluded'))) {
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

      case 'living_home_sync': {
        const incLh = data.livingHome && typeof data.livingHome === 'object' ? data.livingHome : null;
        if (incLh) {
          const cur = ensureLivingHomeState(state);
          if (incLh.weather && typeof incLh.weather === 'object') {
            cur.weather = {
              ...cur.weather,
              ...incLh.weather,
              cities: { ...cur.weather.cities, ...(incLh.weather.cities || {}) },
              cache: { ...cur.weather.cache, ...(incLh.weather.cache || {}) },
            };
          }
          if (Array.isArray(incLh.mail)) {
            const byId = new Map(cur.mail.map((m) => [m.id, { ...m }]));
            for (const m of incLh.mail) {
              if (!m || !m.id) continue;
              const prev = byId.get(m.id);
              byId.set(m.id, prev ? { ...prev, ...m, openedAt: Math.max(prev.openedAt || 0, m.openedAt || 0) } : { ...m });
            }
            cur.mail = [...byId.values()].sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)).slice(0, 30);
          }
          if (incLh.loft && typeof incLh.loft === 'object') {
            cur.loft = {
              ...cur.loft,
              ...incLh.loft,
              sleeping: { ...cur.loft.sleeping, ...(incLh.loft.sleeping || {}) },
              tuckedBy: { ...cur.loft.tuckedBy, ...(incLh.loft.tuckedBy || {}) },
              wakeupNotes: { ...cur.loft.wakeupNotes, ...(incLh.loft.wakeupNotes || {}) },
              wishes: Array.isArray(incLh.loft.wishes) ? incLh.loft.wishes.slice(0, MAX_LOFT_WISHES) : cur.loft.wishes,
            };
          }
          if (incLh.kitchen && typeof incLh.kitchen === 'object') {
            cur.kitchen = {
              ...cur.kitchen,
              ...incLh.kitchen,
              pantry: { ...cur.kitchen.pantry, ...(incLh.kitchen.pantry || {}) },
              tablePlates: incLh.kitchen.tablePlates ? { ...cur.kitchen.tablePlates } : cur.kitchen.tablePlates,
            };
          }
          if (incLh.bakery && typeof incLh.bakery === 'object') {
            cur.bakery = {
              ...cur.bakery,
              ...incLh.bakery,
              carriedDrink: { ...cur.bakery.carriedDrink, ...(incLh.bakery.carriedDrink || {}) },
            };
          }
          if (incLh.pets && typeof incLh.pets === 'object') {
            cur.pets = { ...cur.pets, ...incLh.pets };
          }
          if (incLh.office && typeof incLh.office === 'object') {
            cur.office = { ...cur.office, ...incLh.office };
          }
          if (incLh.polaroids && typeof incLh.polaroids === 'object' && Array.isArray(incLh.polaroids.pinnedIds)) {
            cur.polaroids = { pinnedIds: incLh.polaroids.pinnedIds.slice(0, 3) };
          }
          if (incLh.rituals && typeof incLh.rituals === 'object') {
            cur.rituals = {
              ...cur.rituals,
              ...incLh.rituals,
              ritualsDoneTotal: Math.max(Number(cur.rituals.ritualsDoneTotal || 0), Number(incLh.rituals.ritualsDoneTotal || 0)),
            };
          }
          ensureLivingHomeState(state);
        }
        if (typeof data.lighting === 'string' && LIGHTING_CYCLE.includes(data.lighting)) {
          state.lighting = data.lighting;
          if (typeof data.autoLighting === 'boolean') state.autoLighting = data.autoLighting;
          onLightingChange(state.lighting);
        }
        onLivingHomeChange();
        persist({ sync: false });
        renderRoom();
        renderHud();
        refreshIfOpen();
        return true;
      }

      default:
        return false;
    }
  }

  /* --------------------------------------------------------------------------
     Public Modal Openers & Unified Action Dispatcher
     -------------------------------------------------------------------------- */

  function openLivingTvModal(opts = {}) {
    playSfx('tvClick', 'pop');
    const initialTab = opts?.tab === 'social' ? 'social' : 'browse';
    if (!ytSearchResults.length) {
      ytSearchCategory = 'cozy';
      ytSearchResults = buildCozyPicksResults();
    }
    openFeatureModal('living_tv', { tvTab: initialTab });
    if (!ytSearchFetchedOnce) {
      runYouTubeSearch({ category: ytSearchCategory || 'cozy', silentIfPopulated: true });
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
    openFeatureModal('cooking', { justCooked: null });
  }

  function openFridgeModal(tab = 'notes') {
    playSfx('woodClick', 'pop');
    openFeatureModal('fridge', {
      noteColor: 'butter',
      tab: tab === 'pantry' ? 'pantry' : 'notes',
    });
  }

  function openKitchenFridge(tab = 'notes') {
    return openFridgeModal(tab);
  }

  function openSkyWeatherModal() {
    playSfx('woodClick', 'pop');
    openFeatureModal('sky_weather', { weatherLoading: false, weatherStatus: '' });
  }

  function openLoftSleepModal(mode = 'bed') {
    playSfx('playFabricRustle', 'woodClick', 'pop');
    openFeatureModal('loft_sleep', { mode: mode === 'wish' ? 'wish' : 'bed' });
  }

  function openMailSlotModal() {
    playSfx('paper', 'woodClick', 'pop');
    openFeatureModal('mail_slot', {
      sealColor: 'rose',
      timing: 'now',
      giftCoins: 0,
      draftTitle: '',
      draftBody: '',
    });
  }

  function openBakeryBarModal() {
    playSfx('playDoorBell', 'woodClick', 'pop');
    openFeatureModal('bakery_bar');
  }

  function openSharedEaselModal() {
    const lh = ensureLivingHomeState(getState());
    playSfx('woodClick', 'pop');
    openFeatureModal('shared_easel', {
      draftPixels: normalizeEaselPixels(lh.office.canvasPixels),
      selectedColor: 2,
    });
  }

  function openWallPolaroidsModal() {
    playSfx('woodClick', 'pop');
    openFeatureModal('wall_polaroids');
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
      case 'toggle-tv-theater':
        setTvPortalMode(tvPortalState.theater ? 'wall' : 'theater');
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
        openFridgeModal(dataset?.tab || targetEl?.dataset?.tab || 'notes');
        return true;
      case 'open-sky-weather':
        openSkyWeatherModal();
        return true;
      case 'open-loft-sleep':
        openLoftSleepModal(dataset?.loftMode || targetEl?.dataset?.loftMode || 'bed');
        return true;
      case 'open-mail-slot':
        openMailSlotModal();
        return true;
      case 'open-bakery-bar':
        openBakeryBarModal();
        return true;
      case 'open-shared-easel':
        openSharedEaselModal();
        return true;
      case 'open-wall-polaroids':
        openWallPolaroidsModal();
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
      updateHouseMapDomInPlace(now);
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
        syncLivingTvStageOverlay();
      } else if (!typingInside) {
        renderActiveFeatureModal();
      }
    } else if (getState()?.activeRoomId === 'living') {
      syncLivingTvStageOverlay();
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
    clearWallBarHideTimer();
    detachModalSlotObserver();
    syncLivingOcclusionObserver(false);
    if (tvPortalGeomRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(tvPortalGeomRaf);
      tvPortalGeomRaf = 0;
    }
    detachYoutubeMessageListener();
    setTvAudioDuck(false);
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onGlobalKeydown);
      window.removeEventListener('resize', schedulePortalGeometrySync);
      window.removeEventListener('secondhome:layout-change', onLayoutChange);
    }
    if (tvPortalEl) {
      tvPortalEl.remove();
      tvPortalEl = null;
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
      featureOverlayEl.removeEventListener('pointermove', onFeaturePointerMove);
      featureOverlayEl.removeEventListener('pointerup', onFeaturePointerUp);
      featureOverlayEl.removeEventListener('pointercancel', onFeaturePointerCancel);
      featureOverlayEl.removeEventListener('error', onThumbImageError, true);
      featureOverlayEl.removeEventListener('load', onThumbImageLoad, true);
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
    easelPainting = false;
    completedFocusTokens.clear();
    if (activeHouseFeaturesController === api) {
      activeHouseFeaturesController = null;
    }
  }

  const api = {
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
    setTvPortalMode,
    toggleTvTheater: () => setTvPortalMode(tvPortalState.theater ? 'wall' : 'theater'),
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
    openKitchenFridge,
    openSpaTubModal,
    toggleBathCandles: toggleBathCandlesAction,
    openHouseMapModal,

    // v26 Living-Home Cozy Ritual Modals
    openSkyWeatherModal,
    openLoftSleepModal,
    openMailSlotModal,
    openBakeryBarModal,
    openSharedEaselModal,
    openWallPolaroidsModal,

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

  activeHouseFeaturesController = api;
  return api;
}
