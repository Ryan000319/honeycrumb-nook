// Second Home: Extra Co-Op Mini-Games (Tea-Table 4x4 Cozy Merge & Honest Plushie Claw)
// 60fps high-DPI (340x400 logical, dpr <= 2, touch-action: none) hand-inked comic mini-games.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.

import { CLAW_PLUSHIES } from './catalog.js';
import {
  createJuiceState,
  triggerHitstop,
  consumeHitstop,
  triggerShake,
  updateJuiceState,
  getShakeOffset,
  playCozyHaptic,
  createFeverState,
  addFeverCharge,
  updateFeverState,
  getFeverMultiplier,
  drawFeverRim,
  createParticlePool,
  spawnPopup,
  drawFloatingPopups,
  syncCanvasDpr,
  createCachedBackdrop,
} from './minigames-juice.js';

const LOGICAL_W = 340;
const LOGICAL_H = 400;
const INK = '#3B2820';
const GRAIN = '#6E5041';
const CREAM = '#FFFDF7';
const FONT_STACK =
  "'Fredoka', 'Nunito', 'Quicksand', 'Trebuchet MS', 'Hiragino Maru Gothic ProN', system-ui, sans-serif";

const TEA_STAR_THRESHOLDS = [320, 720, 1250];
const CLAW_STAR_THRESHOLDS = [180, 460, 820];

// ============================================================================
// Exported Catalogs: 8-Tier Tea-Table Cafe Treats & 12 Claw Machine Plushies
// ============================================================================

export const TEA_MERGE_TIERS = [
  {
    tier: 1,
    id: 'tea_1',
    name: 'Sugar Cube',
    short: 'Sugar',
    score: 6,
    tileBg: '#FFFDF7',
    tileBorder: '#E9D6BE',
    accent: '#F5DFC4',
    blush: '#F49EA8',
  },
  {
    tier: 2,
    id: 'tea_2',
    name: 'Honey Spoon',
    short: 'Honey',
    score: 14,
    tileBg: '#FFF6D8',
    tileBorder: '#E9C46A',
    accent: '#F2B441',
    blush: '#F29A96',
  },
  {
    tier: 3,
    id: 'tea_3',
    name: 'Butter Pat',
    short: 'Butter',
    score: 28,
    tileBg: '#FFF9CF',
    tileBorder: '#E8C85C',
    accent: '#F6CE58',
    blush: '#F49BA4',
  },
  {
    tier: 4,
    id: 'tea_4',
    name: 'Warm Teacup',
    short: 'Teacup',
    score: 56,
    tileBg: '#FDEEF1',
    tileBorder: '#E5A2AE',
    accent: '#EC8F9F',
    blush: '#F28B9A',
  },
  {
    tier: 5,
    id: 'tea_5',
    name: 'Matcha Latte',
    short: 'Matcha',
    score: 110,
    tileBg: '#EFF8E7',
    tileBorder: '#9EC586',
    accent: '#8BC074',
    blush: '#F39CA4',
  },
  {
    tier: 6,
    id: 'tea_6',
    name: 'Berry Scone',
    short: 'Scone',
    score: 210,
    tileBg: '#FCEFE9',
    tileBorder: '#E29E8B',
    accent: '#E37E77',
    blush: '#F28D97',
  },
  {
    tier: 7,
    id: 'tea_7',
    name: 'Strawberry Tart',
    short: 'Tart',
    score: 380,
    tileBg: '#FDE9EF',
    tileBorder: '#E28498',
    accent: '#E75F76',
    blush: '#F48C9B',
  },
  {
    tier: 8,
    id: 'tea_8',
    name: 'Royal Tea Tier',
    short: 'Royal Tier',
    score: 680,
    tileBg: '#FEF5D6',
    tileBorder: '#E4B23E',
    accent: '#ECBA44',
    blush: '#F2919D',
  },
];

const RARITY_WIN_POINTS = {
  common: 155,
  uncommon: 185,
  rare: 220,
  legendary: 260,
};

const PLUSHIE_META_BY_ID = {
  plush_toast_bunny: {
    id: 'plush_toast_bunny',
    name: 'Toast Bunny',
    rarity: 'common',
    primary: '#F5CE93',
    accent: '#F7A8B2',
    points: 155,
    r: 21,
    tagline: 'Warm bakery crust with a butter pat crown.',
    shelfBg: '#FFF4DF',
  },
  plush_matcha_frog: {
    id: 'plush_matcha_frog',
    name: 'Matcha Frog',
    rarity: 'common',
    primary: '#97C97E',
    accent: '#F29CA3',
    points: 155,
    r: 21,
    tagline: 'Chubby mochi frog who loves quiet tea.',
    shelfBg: '#EEF7E6',
  },
  plush_sleepy_duck: {
    id: 'plush_sleepy_duck',
    name: 'Sleepy Duck',
    rarity: 'uncommon',
    primary: '#FFE47A',
    accent: '#A8C7F0',
    points: 180,
    r: 21,
    tagline: 'Starry nightcap waddler ready for naps.',
    shelfBg: '#FFF9DC',
  },
  plush_croissant_cat: {
    id: 'plush_croissant_cat',
    name: 'Croissant Cat',
    rarity: 'uncommon',
    primary: '#EDA756',
    accent: '#FCE0B0',
    points: 185,
    r: 22,
    tagline: 'Flaky golden loaf curled up on the sill.',
    shelfBg: '#FDF1DF',
  },
  plush_boba_bear: {
    id: 'plush_boba_bear',
    name: 'Boba Bear',
    rarity: 'rare',
    primary: '#D7A376',
    accent: '#B392D4',
    points: 215,
    r: 22,
    tagline: 'Milk-tea bear hugging a taro boba cup.',
    shelfBg: '#F4EEF9',
  },
  plush_durian_cub: {
    id: 'plush_durian_cub',
    name: 'Durian Cub',
    rarity: 'rare',
    primary: '#FCE49C',
    accent: '#A9BA4B',
    points: 220,
    r: 22,
    tagline: 'Creamy golden cub in a King Durian hood.',
    shelfBg: '#FAF6DF',
  },
  plush_strawberry_cow: {
    id: 'plush_strawberry_cow',
    name: 'Strawberry Cow',
    rarity: 'common',
    primary: '#FCE3EA',
    accent: '#F07D9A',
    points: 165,
    r: 21,
    tagline: 'Berry-milk calf with a golden gingham bell.',
    shelfBg: '#FDECF1',
  },
  plush_honey_bee: {
    id: 'plush_honey_bee',
    name: 'Honey Bee',
    rarity: 'uncommon',
    primary: '#FFD760',
    accent: '#FFF7DF',
    points: 190,
    r: 21,
    tagline: 'Plump striped bumble with fluttery cream wings.',
    shelfBg: '#FFF8DA',
  },
  plush_sakura_fox: {
    id: 'plush_sakura_fox',
    name: 'Sakura Fox',
    rarity: 'uncommon',
    primary: '#F69EB0',
    accent: '#FFF6EC',
    points: 195,
    r: 22,
    tagline: 'Rosy kitsune pup with a cherry blossom ear tuck.',
    shelfBg: '#FDECF0',
  },
  plush_gelato_seal: {
    id: 'plush_gelato_seal',
    name: 'Gelato Seal',
    rarity: 'rare',
    primary: '#E5F2F8',
    accent: '#9AD8C4',
    points: 225,
    r: 22,
    tagline: 'Snowy harbor seal balancing a pistachio scoop.',
    shelfBg: '#EAF7F6',
  },
  plush_starlight_owl: {
    id: 'plush_starlight_owl',
    name: 'Starlight Owl',
    rarity: 'legendary',
    primary: '#B7AAE8',
    accent: '#FFE37A',
    points: 255,
    r: 23,
    tagline: 'Velvet night owl stitched with moonlit gold.',
    shelfBg: '#F0ECFB',
  },
  plush_golden_capy: {
    id: 'plush_golden_capy',
    name: 'Golden Capy',
    rarity: 'legendary',
    primary: '#EEA84E',
    accent: '#FFE77A',
    points: 260,
    r: 23,
    tagline: 'Serene onsen capybara crowned with a golden yuzu.',
    shelfBg: '#FFF5D8',
  },
};

function buildMergedPlushieCatalog() {
  const seen = new Set();
  const list = [];
  const rawList = Array.isArray(CLAW_PLUSHIES) ? CLAW_PLUSHIES : [];
  for (const base of rawList) {
    if (!base || !base.id || seen.has(base.id)) continue;
    seen.add(base.id);
    const meta = PLUSHIE_META_BY_ID[base.id] || {
      r: 22,
      points: 180,
      tagline: 'Cozy hand-stitched cottage plushie.',
      shelfBg: '#FFF6E8',
    };
    const rawPts = Number(base.points);
    const rarity = base.rarity || meta.rarity || 'common';
    const winPoints =
      Number.isFinite(rawPts) && rawPts >= 150 && rawPts <= 260
        ? rawPts
        : meta.points || RARITY_WIN_POINTS[rarity] || 175;
    list.push({
      ...meta,
      ...base,
      rarity,
      r: meta.r || 22,
      winPoints,
      tagline: base.desc || meta.tagline,
      shelfBg: meta.shelfBg,
    });
  }
  for (const fallback of Object.values(PLUSHIE_META_BY_ID)) {
    if (!seen.has(fallback.id)) {
      seen.add(fallback.id);
      list.push({
        ...fallback,
        winPoints: fallback.points,
      });
    }
  }
  return list;
}

export const PLUSHIE_CATALOG = buildMergedPlushieCatalog();

// ============================================================================
// Hand-Inked SVG Sprite Builders (Zero Emojis, Warm #3B2820 Comic Outlines)
// ============================================================================

function makePlushieInnerSvg(plushieId) {
  switch (plushieId) {
    case 'plush_toast_bunny':
      return `
        <ellipse cx="32" cy="56" rx="18" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <path d="M18 22 C13 11 17 5 22 7 C26 9 27 16 26 22 Z" fill="#F5CE93" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M19.5 19 C17.5 13 19 9.5 21.5 10.5 C23.5 11.5 23.8 15.5 23.2 19.2 Z" fill="#F7A8B2"/>
        <path d="M46 22 C51 11 47 5 42 7 C38 9 37 16 38 22 Z" fill="#F5CE93" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M44.5 19 C46.5 13 45 9.5 42.5 10.5 C40.5 11.5 40.2 15.5 40.8 19.2 Z" fill="#F7A8B2"/>
        <path d="M12 29 C11 20 18 16 32 16 C46 16 53 20 52 29 L51 47 C51 52 46 54 32 54 C18 54 13 52 13 47 Z" fill="#D59553" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M16 31 C15.5 24 20.5 20.5 32 20.5 C43.5 20.5 48.5 24 48 31 L47 46 C47 49.5 43 51 32 51 C21 51 17 49.5 17 46 Z" fill="#FFF3D9" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M18 44 L18 47 M46 44 L46 47" stroke="#C58749" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="27" y="16" width="10" height="7" rx="2.2" transform="rotate(-8 32 19)" fill="#FFE27A" stroke="${INK}" stroke-width="1.8"/>
        <path d="M29 18 L34 17.5" stroke="#FFFCE0" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="24.5" cy="35.5" r="2.5" fill="${INK}"/>
        <circle cx="23.8" cy="34.6" r="0.85" fill="${CREAM}"/>
        <circle cx="39.5" cy="35.5" r="2.5" fill="${INK}"/>
        <circle cx="38.8" cy="34.6" r="0.85" fill="${CREAM}"/>
        <ellipse cx="20.2" cy="39.5" rx="3.4" ry="2.1" fill="#F7A8B2" opacity="0.85"/>
        <ellipse cx="43.8" cy="39.5" rx="3.4" ry="2.1" fill="#F7A8B2" opacity="0.85"/>
        <path d="M30.3 38 L32 39.6 L33.7 38" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M29.5 41.2 Q32 43.2 34.5 41.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="22" cy="52" rx="4.5" ry="3.2" fill="#F5CE93" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="42" cy="52" rx="4.5" ry="3.2" fill="#F5CE93" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_matcha_frog':
      return `
        <ellipse cx="32" cy="56" rx="19" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <path d="M32 16 C32 11 33.5 8 36 7" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <path d="M32 12 C27 8 23 11 26 14 C28 15.5 31 14 32 12 Z" fill="#B5DF8E" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M34 10 C38 6 42 9 39 12.5 C37 14 34.5 12.5 34 10 Z" fill="#97C97E" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <circle cx="21" cy="22" r="8.2" fill="#97C97E" stroke="${INK}" stroke-width="2.4"/>
        <circle cx="43" cy="22" r="8.2" fill="#97C97E" stroke="${INK}" stroke-width="2.4"/>
        <path d="M11 36 C11 24 20 19 32 19 C44 19 53 24 53 36 C53 48 45 54 32 54 C19 54 11 48 11 36 Z" fill="#97C97E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="32" cy="44" rx="14" ry="8.2" fill="#F6F7E2" stroke="${INK}" stroke-width="1.8"/>
        <path d="M27 23 Q32 21 37 23" fill="none" stroke="#CDE8B8" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="21" cy="22" r="4.6" fill="${CREAM}" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="21.5" cy="22.3" r="2.4" fill="${INK}"/>
        <circle cx="20.6" cy="21.2" r="0.9" fill="${CREAM}"/>
        <circle cx="43" cy="22" r="4.6" fill="${CREAM}" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="42.5" cy="22.3" r="2.4" fill="${INK}"/>
        <circle cx="41.6" cy="21.2" r="0.9" fill="${CREAM}"/>
        <ellipse cx="18.5" cy="34" rx="3.8" ry="2.2" fill="#F29CA3" opacity="0.88"/>
        <ellipse cx="45.5" cy="34" rx="3.8" ry="2.2" fill="#F29CA3" opacity="0.88"/>
        <path d="M25.5 33.2 Q32 37.8 38.5 33.2" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <ellipse cx="19" cy="52" rx="5.2" ry="3.2" fill="#82B66A" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="45" cy="52" rx="5.2" ry="3.2" fill="#82B66A" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_sleepy_duck':
      return `
        <ellipse cx="32" cy="56" rx="18" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <path d="M13 38 C13 24 21 17 32 17 C43 17 51 24 51 38 C51 49 44 54 32 54 C20 54 13 49 13 38 Z" fill="#FFE47A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M14 35 C8 36 8 44 15 45 Z" fill="#F7D35B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M50 35 C56 36 56 44 49 45 Z" fill="#F7D35B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M17 24 C19 12 31 7 42 12 C47 14 51 19 52 24 C45 21 24 21 17 24 Z" fill="#A8C7F0" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M42 12 C49 12 55 17 54 24 C50 22 46 21 44 19" fill="#A8C7F0" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="54" cy="25" r="3.6" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>
        <path d="M16 24 Q32 20 48 24" fill="none" stroke="${CREAM}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M16 24 Q32 20 48 24" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="30" cy="15.5" r="1.5" fill="#FFF7B8"/>
        <circle cx="39" cy="16.5" r="1.3" fill="#FFF7B8"/>
        <path d="M21 34.5 Q24.5 31.5 28 34.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 34.5 Q39.5 31.5 43 34.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="32" cy="38.8" rx="5.2" ry="3.2" fill="#F49B54" stroke="${INK}" stroke-width="2"/>
        <path d="M28.5 38.8 Q32 40.5 35.5 38.8" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse cx="19.5" cy="38" rx="3.4" ry="2" fill="#F39CA4" opacity="0.82"/>
        <ellipse cx="44.5" cy="38" rx="3.4" ry="2" fill="#F39CA4" opacity="0.82"/>
        <ellipse cx="23" cy="53" rx="4.8" ry="2.8" fill="#F49B54" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="41" cy="53" rx="4.8" ry="2.8" fill="#F49B54" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_croissant_cat':
      return `
        <ellipse cx="32" cy="56" rx="19" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <path d="M17 26 L15 12 L27 19 Z" fill="#EDA756" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M18.2 22 L17.6 15.5 L23.5 19 Z" fill="#F7B3BA"/>
        <path d="M47 26 L49 12 L37 19 Z" fill="#EDA756" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M45.8 22 L46.4 15.5 L40.5 19 Z" fill="#F7B3BA"/>
        <path d="M10 38 C10 23 20 17 32 17 C44 17 54 23 54 38 C54 49 46 54 32 54 C18 54 10 49 10 38 Z" fill="#EDA756" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M21 20 C17 28 17 44 21 52" fill="none" stroke="#C97C32" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M43 20 C47 28 47 44 43 52" fill="none" stroke="#C97C32" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M24 23 Q32 20 40 23" fill="none" stroke="#FCE0B0" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>
        <path d="M29 18.5 L29 24 M32 17.8 L32 24.5 M35 18.5 L35 24" stroke="#B76E2A" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="24.5" cy="35" r="2.5" fill="${INK}"/>
        <circle cx="23.8" cy="34.1" r="0.85" fill="${CREAM}"/>
        <circle cx="39.5" cy="35" r="2.5" fill="${INK}"/>
        <circle cx="38.8" cy="34.1" r="0.85" fill="${CREAM}"/>
        <ellipse cx="19.5" cy="39" rx="3.3" ry="1.9" fill="#F298A0" opacity="0.85"/>
        <ellipse cx="44.5" cy="39" rx="3.3" ry="1.9" fill="#F298A0" opacity="0.85"/>
        <path d="M30.2 38.2 Q32 40.5 33.8 38.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M28.2 40.8 Q30.2 42.8 32 40.5 Q33.8 42.8 35.8 40.8" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M12.5 35.5 L17 36.2 M12.5 39.2 L17 38.8 M51.5 35.5 L47 36.2 M51.5 39.2 L47 38.8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M47 49 C54 49 56 42 52 38" fill="none" stroke="#EDA756" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M47 49 C54 49 56 42 52 38" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
      `;

    case 'plush_boba_bear':
      return `
        <ellipse cx="32" cy="56" rx="18.5" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <circle cx="17.5" cy="18.5" r="7" fill="#D7A376" stroke="${INK}" stroke-width="2.3"/>
        <circle cx="17.5" cy="18.5" r="3.4" fill="#F6DFC4"/>
        <circle cx="46.5" cy="18.5" r="7" fill="#D7A376" stroke="${INK}" stroke-width="2.3"/>
        <circle cx="46.5" cy="18.5" r="3.4" fill="#F6DFC4"/>
        <path d="M13 36 C13 22 21 16 32 16 C43 16 51 22 51 36 C51 48 44 54 32 54 C20 54 13 48 13 36 Z" fill="#D7A376" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="32" cy="34.5" rx="7.2" ry="5.5" fill="#FFF3E0" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="32" cy="32.5" rx="2.4" ry="1.7" fill="${INK}"/>
        <path d="M29.6 35.8 Q32 37.8 34.4 35.8" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="22.8" cy="29.5" r="2.4" fill="${INK}"/>
        <circle cx="22.1" cy="28.6" r="0.8" fill="${CREAM}"/>
        <circle cx="41.2" cy="29.5" r="2.4" fill="${INK}"/>
        <circle cx="40.5" cy="28.6" r="0.8" fill="${CREAM}"/>
        <ellipse cx="18.8" cy="33.5" rx="3.2" ry="1.9" fill="#F29CA3" opacity="0.85"/>
        <ellipse cx="45.2" cy="33.5" rx="3.2" ry="1.9" fill="#F29CA3" opacity="0.85"/>
        <path d="M25.5 39 L38.5 39 L36.8 53 L27.2 53 Z" fill="#CDB4E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="24" y="37" width="16" height="3.2" rx="1.5" fill="#FFF8EE" stroke="${INK}" stroke-width="1.8"/>
        <path d="M32 37 L34.5 31" stroke="#B392D4" stroke-width="3" stroke-linecap="round"/>
        <path d="M32 37 L34.5 31" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="29.4" cy="49.5" r="1.6" fill="${INK}"/>
        <circle cx="32.5" cy="50.2" r="1.6" fill="${INK}"/>
        <circle cx="35.1" cy="49.2" r="1.6" fill="${INK}"/>
        <circle cx="31.2" cy="46.6" r="1.5" fill="${INK}"/>
        <circle cx="34.2" cy="46.2" r="1.5" fill="${INK}"/>
        <ellipse cx="23.5" cy="44.5" rx="4.2" ry="3.2" fill="#C99264" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="40.5" cy="44.5" rx="4.2" ry="3.2" fill="#C99264" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_durian_cub':
      return `
        <ellipse cx="32" cy="56" rx="19" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <path d="M32 8 L37 13 L44 10 L46 17 L53 18 L51 25 L56 30 L52 36 L55 43 L49 47 L48 53 L39 53 L32 55 L25 53 L16 53 L15 47 L9 43 L12 36 L8 30 L13 25 L11 18 L18 17 L20 10 L27 13 Z" fill="#A9BA4B" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M25 14 L26.5 7 L30 11 L32 6 L34 11 L37.5 7 L39 14 Z" fill="#FFD854" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="32" cy="34.5" r="14.2" fill="#FCE49C" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="22" cy="23.5" r="4" fill="#F5CF74" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="42" cy="23.5" r="4" fill="#F5CF74" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="26.5" cy="33.5" r="2.3" fill="${INK}"/>
        <circle cx="25.8" cy="32.6" r="0.8" fill="${CREAM}"/>
        <circle cx="37.5" cy="33.5" r="2.3" fill="${INK}"/>
        <circle cx="36.8" cy="32.6" r="0.8" fill="${CREAM}"/>
        <ellipse cx="22.5" cy="37.5" rx="3.1" ry="1.8" fill="#F39CA4" opacity="0.85"/>
        <ellipse cx="41.5" cy="37.5" rx="3.1" ry="1.8" fill="#F39CA4" opacity="0.85"/>
        <ellipse cx="32" cy="36.2" rx="2.1" ry="1.5" fill="${INK}"/>
        <path d="M29.4 39.2 Q32 41.4 34.6 39.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="32" cy="49.5" r="2.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.7"/>
        <path d="M29.5 49.5 L25 52.5 M34.5 49.5 L39 52.5" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      `;

    case 'plush_strawberry_cow':
      return `
        <ellipse cx="32" cy="56" rx="18.5" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <!-- Floppy strawberry-milk cow ears & golden stubby horns -->
        <path d="M16 23 C8 20 6 27 12 31 C15 33 18 29 18 25 Z" fill="#F9C6D4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M14.5 25 C10.5 24 10 27.5 13 29 Z" fill="#F07D9A"/>
        <path d="M48 23 C56 20 58 27 52 31 C49 33 46 29 46 25 Z" fill="#F9C6D4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M49.5 25 C53.5 24 54 27.5 51 29 Z" fill="#F07D9A"/>
        <path d="M21 18 C19 11 23 9 25 15 Z" fill="#FFE082" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M43 18 C45 11 41 9 39 15 Z" fill="#FFE082" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <!-- Plump berry-cream calf body -->
        <path d="M13 36 C13 22 20 15 32 15 C44 15 51 22 51 36 C51 48 44 54 32 54 C20 54 13 48 13 36 Z" fill="#FFF6F8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Strawberry pink cow patches -->
        <path d="M14.5 31 C19 29 22 34 19 39 C16.5 43 13.5 40 14.5 31 Z" fill="#F69EB5"/>
        <path d="M43 18 C48 21 49.5 28 45 30 C40.5 31.5 39 23 43 18 Z" fill="#F69EB5"/>
        <!-- Cute strawberry leaf crown tuft -->
        <path d="M32 16 C28 11 24 13 27 16.5 C29 18 31 17 32 16 Z" fill="#8BC074" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M32 16 C36 11 40 13 37 16.5 C35 18 33 17 32 16 Z" fill="#9ED382" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <circle cx="32" cy="14" r="3.2" fill="#EE5D7A" stroke="${INK}" stroke-width="1.7"/>
        <!-- Wide rosy cow muzzle -->
        <ellipse cx="32" cy="39.5" rx="12.5" ry="7.8" fill="#F9C6D4" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="27.2" cy="38.2" rx="1.7" ry="1.2" fill="#C95876"/>
        <ellipse cx="36.8" cy="38.2" rx="1.7" ry="1.2" fill="#C95876"/>
        <path d="M28.8 42 Q32 44.5 35.2 42" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Glossy calf eyes -->
        <circle cx="23.2" cy="29.2" r="2.4" fill="${INK}"/>
        <circle cx="22.5" cy="28.3" r="0.85" fill="${CREAM}"/>
        <circle cx="40.8" cy="29.2" r="2.4" fill="${INK}"/>
        <circle cx="40.1" cy="28.3" r="0.85" fill="${CREAM}"/>
        <!-- Gingham collar & golden cowbell -->
        <path d="M21 47.5 Q32 51 43 47.5" fill="none" stroke="#EE6B88" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="32" cy="50.2" r="3.5" fill="#FFD95E" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="32" cy="51.2" r="1" fill="${INK}"/>
        <!-- Little cloven hooves -->
        <ellipse cx="21.5" cy="53" rx="4.6" ry="2.8" fill="#F4A2B8" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="42.5" cy="53" rx="4.6" ry="2.8" fill="#F4A2B8" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_honey_bee':
      return `
        <ellipse cx="32" cy="56" rx="18" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <!-- Fluttery cream-sky plush wings -->
        <ellipse cx="14" cy="30" rx="8.5" ry="6.2" transform="rotate(-22 14 30)" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="50" cy="30" rx="8.5" ry="6.2" transform="rotate(22 50 30)" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M10 29 Q14 27 17 30 M47 30 Q50 27 54 29" fill="none" stroke="#B7D9F2" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Bobble antennae -->
        <path d="M26 16 C24 10 20 9 19 11" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="18.5" cy="11.5" r="2.8" fill="#FFE066" stroke="${INK}" stroke-width="1.8"/>
        <path d="M38 16 C40 10 44 9 45 11" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="45.5" cy="11.5" r="2.8" fill="#FFE066" stroke="${INK}" stroke-width="1.8"/>
        <!-- Chubby golden bumble body -->
        <path d="M14 35 C14 21 21 15 32 15 C43 15 50 21 50 35 C50 48 43 54 32 54 C21 54 14 48 14 35 Z" fill="#FFD95E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Cozy espresso plush stripes clipped cleanly -->
        <path d="M14.8 40.5 Q32 44.5 49.2 40.5 L48.2 45.8 Q32 49.8 15.8 45.8 Z" fill="#5A3D30" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M17.5 49.5 Q32 52.8 46.5 49.5" fill="none" stroke="#5A3D30" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Fluffy cream collar ruff -->
        <path d="M21 21 Q26 24 32 21 Q38 24 43 21" fill="none" stroke="#FFF9E6" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Tiny daisy crown accent -->
        <circle cx="32" cy="15.5" r="4.2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="32" cy="15.5" r="1.8" fill="#F5A623"/>
        <!-- Sweet smiling bee face -->
        <circle cx="24" cy="31" r="2.5" fill="${INK}"/>
        <circle cx="23.2" cy="30.1" r="0.9" fill="${CREAM}"/>
        <circle cx="40" cy="31" r="2.5" fill="${INK}"/>
        <circle cx="39.2" cy="30.1" r="0.9" fill="${CREAM}"/>
        <ellipse cx="19.5" cy="34.8" rx="3.4" ry="2" fill="#F4949E" opacity="0.88"/>
        <ellipse cx="44.5" cy="34.8" rx="3.4" ry="2" fill="#F4949E" opacity="0.88"/>
        <path d="M28.8 34 Q32 37.2 35.2 34" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <!-- Little plush paws -->
        <ellipse cx="23" cy="53" rx="4.2" ry="2.6" fill="#F4B942" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="41" cy="53" rx="4.2" ry="2.6" fill="#F4B942" stroke="${INK}" stroke-width="1.9"/>
      `;

    case 'plush_sakura_fox':
      return `
        <ellipse cx="32" cy="56" rx="19.5" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <!-- Fluffy white-tipped kitsune tail curled on right -->
        <path d="M44 49 C56 49 59 37 52 32 C48 29 45 34 45 40 Z" fill="#F596AA" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M53.5 33.5 C57 36.5 56.5 41.5 52 42 C49.5 40 50 35.5 53.5 33.5 Z" fill="#FFF8F0" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Big pointed sakura fox ears -->
        <path d="M16 25 L12 8 L27 17 Z" fill="#F596AA" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M17.2 21.5 L14.8 12.2 L23.5 17.5 Z" fill="#FFF5EC"/>
        <path d="M48 25 L52 8 L37 17 Z" fill="#F596AA" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M46.8 21.5 L49.2 12.2 L40.5 17.5 Z" fill="#FFF5EC"/>
        <!-- Kitsune body & cheek fluff -->
        <path d="M11 36 C11 22 20 16 32 16 C44 16 51 22 51 36 C51 48 43 54 31 54 C19 54 11 48 11 36 Z" fill="#F596AA" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Cream bib & kitsune mask contours -->
        <path d="M14 35 C18 30 25 32 31.5 37 C38 32 45 30 48.5 35 C47 47 40 53 31.5 53 C23 53 15.5 47 14 35 Z" fill="#FFF8F0" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- 5-petal cherry blossom tucked by left ear -->
        <circle cx="22" cy="18.5" r="5" fill="#FFD6E2" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="22" cy="18.5" r="1.8" fill="#FFE066"/>
        <!-- Happy curved fox eyes & nose -->
        <path d="M20.5 30.5 Q23.8 27.2 27 30.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 30.5 Q39.2 27.2 42.5 30.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="18.5" cy="34.5" rx="3.1" ry="1.8" fill="#F27D98" opacity="0.82"/>
        <ellipse cx="44.5" cy="34.5" rx="3.1" ry="1.8" fill="#F27D98" opacity="0.82"/>
        <ellipse cx="31.5" cy="35.5" rx="2.1" ry="1.5" fill="${INK}"/>
        <path d="M28.5 38.5 Q31.5 41 34.5 38.5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Dainty paws -->
        <ellipse cx="22.5" cy="52.5" rx="4.4" ry="2.8" fill="#E87A92" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="40.5" cy="52.5" rx="4.4" ry="2.8" fill="#E87A92" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_gelato_seal':
      return `
        <ellipse cx="32" cy="56" rx="19.5" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <!-- Round snowy harbor seal body & side flippers -->
        <path d="M12 39 C7 41 7 48 14 48 Z" fill="#D4E8F2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M52 39 C57 41 57 48 50 48 Z" fill="#D4E8F2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M12 38 C12 24 20 18 32 18 C44 18 52 24 52 38 C52 49 44 54 32 54 C20 54 12 49 12 38 Z" fill="#EAF5FA" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Soft pearl belly highlight -->
        <ellipse cx="32" cy="45" rx="13" ry="7.2" fill="#FFFDF9"/>
        <!-- Pastel pistachio gelato scoop & mini waffle cone crown -->
        <circle cx="32" cy="17.5" r="6.2" fill="#9EDAC4" stroke="${INK}" stroke-width="2"/>
        <path d="M26.5 19 Q32 22 37.5 19" fill="none" stroke="#F7A8B8" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M29 12 L36 6 L37.5 14 Z" fill="#E6A95C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Plump seal whisker pads, glossy eyes & blush -->
        <circle cx="23.5" cy="31.5" r="2.6" fill="${INK}"/>
        <circle cx="22.7" cy="30.5" r="0.9" fill="${CREAM}"/>
        <circle cx="40.5" cy="31.5" r="2.6" fill="${INK}"/>
        <circle cx="39.7" cy="30.5" r="0.9" fill="${CREAM}"/>
        <ellipse cx="18.8" cy="35.8" rx="3.4" ry="2" fill="#F49EA8" opacity="0.86"/>
        <ellipse cx="45.2" cy="35.8" rx="3.4" ry="2" fill="#F49EA8" opacity="0.86"/>
        <ellipse cx="29.5" cy="36.2" rx="3.6" ry="2.8" fill="#FFFDF9" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="34.5" cy="36.2" rx="3.6" ry="2.8" fill="#FFFDF9" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="32" cy="34.2" rx="2.2" ry="1.6" fill="${INK}"/>
        <circle cx="15" cy="35" r="0.9" fill="#88A4B5"/>
        <circle cx="13.5" cy="37.2" r="0.9" fill="#88A4B5"/>
        <circle cx="49" cy="35" r="0.9" fill="#88A4B5"/>
        <circle cx="50.5" cy="37.2" r="0.9" fill="#88A4B5"/>
      `;

    case 'plush_starlight_owl':
      return `
        <ellipse cx="32" cy="56" rx="19" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <!-- Shimmering golden star halo sparkle -->
        <path d="M32 5 L33.4 8.6 L37 10 L33.4 11.4 L32 15 L30.6 11.4 L27 10 L30.6 8.6 Z" fill="#FFE37A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Velvet twilight owl body & tufted ears -->
        <path d="M16 20 L13 11 L23 16 Z" fill="#9D8EE0" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M48 20 L51 11 L41 16 Z" fill="#9D8EE0" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M12 36 C12 21 20 15 32 15 C44 15 52 21 52 36 C52 48 44 54 32 54 C20 54 12 48 12 36 Z" fill="#B5A6EA" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!--Tucked plush wings -->
        <path d="M13 31 C8 34 9 46 16 48 C16 41 15 35 13 31 Z" fill="#9585D8" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M51 31 C56 34 55 46 48 48 C48 41 49 35 51 31 Z" fill="#9585D8" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Cream heart-disc owl face & starry belly apron -->
        <ellipse cx="24" cy="29" rx="7.6" ry="7.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="40" cy="29" rx="7.6" ry="7.2" fill="#FFF9EE" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="32" cy="44.5" rx="12.5" ry="7.8" fill="#FFF8EC" stroke="${INK}" stroke-width="1.8"/>
        <!-- Embroidered golden crescent moon on belly -->
        <path d="M33.5 41 C30.5 41.2 29 44.5 31.5 47 C32.8 48.2 34.8 48 35.8 47 C33.5 47 32.5 44.2 33.5 41 Z" fill="#FFD95E" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
        <!-- Big starry owl eyes & golden beak -->
        <circle cx="24" cy="29" r="3.6" fill="${INK}"/>
        <circle cx="23" cy="27.8" r="1.2" fill="#FFE885"/>
        <circle cx="25.2" cy="30.2" r="0.65" fill="${CREAM}"/>
        <circle cx="40" cy="29" r="3.6" fill="${INK}"/>
        <circle cx="39" cy="27.8" r="1.2" fill="#FFE885"/>
        <circle cx="41.2" cy="30.2" r="0.65" fill="${CREAM}"/>
        <path d="M29.8 31.5 L34.2 31.5 L32 35.5 Z" fill="#F6B944" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <ellipse cx="18.2" cy="34.2" rx="2.7" ry="1.6" fill="#F49EA8" opacity="0.82"/>
        <ellipse cx="45.8" cy="34.2" rx="2.7" ry="1.6" fill="#F49EA8" opacity="0.82"/>
        <!-- Golden talons -->
        <ellipse cx="24" cy="53" rx="4.2" ry="2.5" fill="#F6C458" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="40" cy="53" rx="4.2" ry="2.5" fill="#F6C458" stroke="${INK}" stroke-width="1.9"/>
      `;

    case 'plush_golden_capy':
    default:
      return `
        <ellipse cx="32" cy="56" rx="19.5" ry="4.2" fill="${INK}" fill-opacity="0.16"/>
        <!-- Rounded caramel capybara ears -->
        <circle cx="18" cy="21" r="5" fill="#D98B38" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="46" cy="21" r="5" fill="#D98B38" stroke="${INK}" stroke-width="2.2"/>
        <!-- Plump golden-caramel capybara loaf body -->
        <path d="M11 38 C11 23 19 17 32 17 C45 17 53 23 53 38 C53 49 45 54 32 54 C19 54 11 49 11 38 Z" fill="#EEA84E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Warm honey belly & broad capy snout -->
        <ellipse cx="32" cy="46.5" rx="13" ry="6.2" fill="#FCE2A6"/>
        <rect x="23" y="29" width="18" height="13" rx="6.5" fill="#D98B38" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="28.5" cy="33.2" rx="1.5" ry="1.1" fill="${INK}"/>
        <ellipse cx="35.5" cy="33.2" rx="1.5" ry="1.1" fill="${INK}"/>
        <path d="M32 35 L32 38.2 M29 38.5 Q32 40.5 35 38.5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Serene happy onsen eyes & rosy blush -->
        <path d="M16.8 30.2 Q19.8 27.6 22.6 30.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M41.4 30.2 Q44.2 27.6 47.2 30.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="17.2" cy="34.5" rx="3.1" ry="1.8" fill="#F28D99" opacity="0.86"/>
        <ellipse cx="46.8" cy="34.5" rx="3.1" ry="1.8" fill="#F28D99" opacity="0.86"/>
        <!-- Golden Onsen Yuzu citrus balanced on crown -->
        <ellipse cx="32" cy="13.5" rx="6.5" ry="5.2" fill="#FFE054" stroke="${INK}" stroke-width="2"/>
        <path d="M32 8.5 C35 6 38.5 7.5 36.5 10.2 C35 11.5 33 10.2 32 8.5 Z" fill="#8BC074" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Sparkling legendary stars & festival ribbon collar -->
        <path d="M20 44.5 Q32 48 44 44.5" fill="none" stroke="#E25B6E" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="32" cy="46.5" r="2.8" fill="#FFE37A" stroke="${INK}" stroke-width="1.6"/>
        <path d="M51 14 L52.2 11 L53.4 14 L56.4 15.2 L53.4 16.4 L52.2 19.4 L51 16.4 L48 15.2 Z" fill="#FFE57F" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
        <ellipse cx="21" cy="53" rx="4.6" ry="2.7" fill="#D98B38" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="43" cy="53" rx="4.6" ry="2.7" fill="#D98B38" stroke="${INK}" stroke-width="2"/>
      `;
  }
}

function makeMysteryCapsuleSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <ellipse cx="32" cy="55" rx="17" ry="4" fill="${INK}" fill-opacity="0.16"/>
    <!-- Translucent mint-cream bottom dome with golden star inside -->
    <path d="M12 32 A20 20 0 0 0 52 32 Z" fill="#E8F8F0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="32,35 34.6,40.4 40.5,41.2 36.2,45.2 37.3,51 32,48.1 26.7,51 27.8,45.2 23.5,41.2 29.4,40.4" fill="#FFD954" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Glossy strawberry-rose top dome -->
    <path d="M12 32 A20 20 0 0 1 52 32 Z" fill="#F27996" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M18 23 Q24 15 34 16" fill="none" stroke="#FFFDF7" stroke-width="3" stroke-linecap="round" opacity="0.82"/>
    <!-- Brass gacha equator band & clasp -->
    <rect x="11" y="29.5" width="42" height="5" rx="2.5" fill="#F7C95C" stroke="${INK}" stroke-width="2"/>
    <circle cx="32" cy="32" r="4.8" fill="#FFF8E2" stroke="${INK}" stroke-width="2"/>
    <circle cx="32" cy="32" r="1.8" fill="#F2B441"/>
  </svg>`;
}

export function renderPlushieShelfItemSVG(plushieId, options = {}) {
  const item =
    PLUSHIE_CATALOG.find((p) => p.id === plushieId) ||
    PLUSHIE_META_BY_ID[plushieId] ||
    PLUSHIE_CATALOG[0];
  const size = Number.isFinite(Number(options.size)) ? Number(options.size) : 64;
  const width = Number.isFinite(Number(options.width)) ? Number(options.width) : size;
  const height = Number.isFinite(Number(options.height)) ? Number(options.height) : size;
  const extraClass =
    typeof options.className === 'string' && options.className.trim()
      ? ` ${options.className.trim()}`
      : '';
  const inner = makePlushieInnerSvg(item.id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${width}" height="${height}" class="plushie-shelf-svg${extraClass}" role="img" aria-label="${item.name}">${inner}</svg>`;
}

function makeTeaTierSvg(tier) {
  switch (tier) {
    case 1:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="54" rx="18" ry="4" fill="${INK}" fill-opacity="0.14"/>
        <path d="M16 24 L32 15 L48 24 L48 44 L32 52 L16 44 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M16 24 L32 32 L48 24" fill="none" stroke="#E4D2BA" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M32 32 L32 52" stroke="#E4D2BA" stroke-width="2"/>
        <path d="M16 24 L32 15 L48 24 L32 32 Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="24" cy="23" r="1.4" fill="#F2D2A2"/>
        <circle cx="38" cy="21" r="1.2" fill="#F2D2A2"/>
        <circle cx="31" cy="26" r="1.3" fill="#F2D2A2"/>
        <circle cx="25.5" cy="39" r="2.2" fill="${INK}"/>
        <circle cx="24.9" cy="38.2" r="0.7" fill="${CREAM}"/>
        <circle cx="38.5" cy="39" r="2.2" fill="${INK}"/>
        <circle cx="37.9" cy="38.2" r="0.7" fill="${CREAM}"/>
        <path d="M29.5 42.2 Q32 44.5 34.5 42.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="21.5" cy="41.5" rx="2.6" ry="1.5" fill="#F49EA8" opacity="0.85"/>
        <ellipse cx="42.5" cy="41.5" rx="2.6" ry="1.5" fill="#F49EA8" opacity="0.85"/>
        <path d="M48 15 L49.5 11.5 L51 15 L54.5 16.5 L51 18 L49.5 21.5 L48 18 L44.5 16.5 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      </svg>`;

    case 2:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="54" rx="18" ry="4" fill="${INK}" fill-opacity="0.14"/>
        <path d="M35 28 L52 13" stroke="#D79B62" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M35 28 L52 13" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="27" cy="37" rx="16.5" ry="12.5" transform="rotate(-14 27 37)" fill="#E2A86C" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="26.5" cy="36.5" rx="13" ry="9.5" transform="rotate(-14 26.5 36.5)" fill="#F3B43F" stroke="${INK}" stroke-width="2"/>
        <path d="M18 33 Q24 28 32 30" fill="none" stroke="#FFE9A3" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M22 47 C22 53 26 56 26 52 C26 49 24.5 47 22 47 Z" fill="#F3B43F" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="22.5" cy="36.5" r="2.1" fill="${INK}"/>
        <circle cx="31.5" cy="34.5" r="2.1" fill="${INK}"/>
        <path d="M25.5 38.5 Q27.8 40.5 30 38" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="18.8" cy="39.2" rx="2.3" ry="1.3" fill="#F29498" opacity="0.85"/>
        <ellipse cx="34.5" cy="36.8" rx="2.3" ry="1.3" fill="#F29498" opacity="0.85"/>
      </svg>`;

    case 3:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="53" rx="22" ry="6.2" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="32" cy="52" rx="17" ry="4" fill="#F7E8D0" stroke="#E2B2A8" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M12 41 C10 47 21 50 32 50 C43 50 54 47 52 41 C49 36 46 35 44 33 L20 33 C18 35 15 36 12 41 Z" fill="#F3C34D" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="16" y="18" width="32" height="24" rx="7" fill="#FFE680" stroke="${INK}" stroke-width="2.5"/>
        <path d="M22 23 L38 23" stroke="#FFFCE0" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="25.5" cy="30.5" r="2.3" fill="${INK}"/>
        <circle cx="24.9" cy="29.7" r="0.8" fill="${CREAM}"/>
        <circle cx="38.5" cy="30.5" r="2.3" fill="${INK}"/>
        <circle cx="37.9" cy="29.7" r="0.8" fill="${CREAM}"/>
        <path d="M29.5 33.8 Q32 36.2 34.5 33.8" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="21" cy="33.2" rx="2.6" ry="1.5" fill="#F49BA4" opacity="0.88"/>
        <ellipse cx="43" cy="33.2" rx="2.6" ry="1.5" fill="#F49BA4" opacity="0.88"/>
        <path d="M33 17 C33 12 38 10 41 13 C39 16 35 17 33 17 Z" fill="#92C274" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>`;

    case 4:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <path d="M24 17 Q22 12 25 8 M33 15 Q31 10 34 6 M41 17 Q39 13 42 9" fill="none" stroke="#E4B8A8" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="30" cy="51" rx="21" ry="5.5" fill="#FFF7EC" stroke="${INK}" stroke-width="2.4"/>
        <path d="M44 28 C54 27 55 41 44 41" fill="none" stroke="#F4A8B4" stroke-width="6" stroke-linecap="round"/>
        <path d="M44 28 C54 27 55 41 44 41" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M13 24 L46 24 L43 44 C42 49 36 51 29.5 51 C23 51 17 49 16 44 Z" fill="#F4A8B4" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="29.5" cy="24" rx="16.5" ry="5" fill="#E89E5C" stroke="${INK}" stroke-width="2.2"/>
        <path d="M36 25 L41 37" stroke="${INK}" stroke-width="1.5"/>
        <rect x="38" y="34" width="7" height="7" rx="1.6" fill="#FFF9E6" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="24" cy="36.5" r="2.2" fill="${INK}"/>
        <circle cx="34.5" cy="36.5" r="2.2" fill="${INK}"/>
        <path d="M27 39.5 Q29.3 41.8 31.6 39.5" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="19.8" cy="39" rx="2.5" ry="1.4" fill="#E86E80" opacity="0.72"/>
        <ellipse cx="38.5" cy="39" rx="2.5" ry="1.4" fill="#E86E80" opacity="0.72"/>
      </svg>`;

    case 5:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <path d="M25 14 Q23 9 26 6 M36 13 Q34 8 37 5" fill="none" stroke="#B6D4A2" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="30" cy="53" rx="19" ry="4.8" fill="#E5F1DA" stroke="${INK}" stroke-width="2.3"/>
        <path d="M44 27 C54 26 54 43 44 43" fill="none" stroke="#FFF8EC" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M44 27 C54 26 54 43 44 43" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        <rect x="14" y="20" width="31" height="31" rx="8" fill="#8BC074" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="29.5" cy="21" rx="15.5" ry="5.5" fill="#FBF8EE" stroke="${INK}" stroke-width="2.2"/>
        <path d="M29.5 23.2 C26.8 21.2 25.5 18.8 27.6 18.4 C28.6 18.2 29.2 19 29.5 19.6 C29.8 19 30.4 18.2 31.4 18.4 C33.5 18.8 32.2 21.2 29.5 23.2 Z" fill="#8BC074" stroke="${INK}" stroke-width="1.2"/>
        <path d="M19 35.5 Q22 32.5 25 35.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M34 35.5 Q37 32.5 40 35.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M27.2 39.2 Q29.5 41.8 31.8 39.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="19" cy="39" rx="2.8" ry="1.6" fill="#F49EA8" opacity="0.9"/>
        <ellipse cx="40" cy="39" rx="2.8" ry="1.6" fill="#F49EA8" opacity="0.9"/>
      </svg>`;

    case 6:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="54" rx="21" ry="4.5" fill="${INK}" fill-opacity="0.15"/>
        <path d="M11 46 C11 35 16 26 32 26 C48 26 53 35 53 46 C53 51 47 53 32 53 C17 53 11 51 11 46 Z" fill="#E3A562" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M13 38 Q22 41 32 38 Q42 41 51 38" fill="none" stroke="#B6763A" stroke-width="2" stroke-linecap="round"/>
        <path d="M18 28 C18 20 26 17 32 17 C38 17 46 20 46 28 C41 32 23 32 18 28 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M21 29 C24 35 28 33 32 30 C36 34 41 33 43 28 Z" fill="#E45C72" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="32" cy="17" r="6" fill="#E75D73" stroke="${INK}" stroke-width="2.1"/>
        <path d="M32 11 C29 8 26 10 28 12.5 M32 11 C35 8 38 10 36 12.5" fill="#8DC072" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="24.5" cy="43.5" r="2.2" fill="${INK}"/>
        <circle cx="39.5" cy="43.5" r="2.2" fill="${INK}"/>
        <path d="M29.5 46 Q32 48.2 34.5 46" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="20" cy="46" rx="2.7" ry="1.5" fill="#F2949C" opacity="0.88"/>
        <ellipse cx="44" cy="46" rx="2.7" ry="1.5" fill="#F2949C" opacity="0.88"/>
      </svg>`;

    case 7:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="55" rx="22" ry="4.5" fill="${INK}" fill-opacity="0.15"/>
        <path d="M11 32 L53 32 L48 50 C47 53 41 54 32 54 C23 54 17 53 16 50 Z" fill="#E8AB62" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M18 33 L20 51 M26 33 L27 52 M38 33 L37 52 M46 33 L44 51" stroke="#C58640" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="32" cy="31" rx="21.5" ry="6.5" fill="#FFF7D4" stroke="${INK}" stroke-width="2.3"/>
        <path d="M22 29 C19 22 23 15 28 16 C31 17 31 25 27 29 Z" fill="#E85A72" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M42 29 C45 22 41 15 36 16 C33 17 33 25 37 29 Z" fill="#E85A72" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M32 29 C26 24 27 12 32 11 C37 12 38 24 32 29 Z" fill="#F26B82" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M32 10 C29 7 25 9 28 12 M32 10 C35 7 39 9 36 12" fill="#8BC074" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="24" cy="43" r="2.2" fill="${INK}"/>
        <circle cx="40" cy="43" r="2.2" fill="${INK}"/>
        <path d="M29.2 46 Q32 48.5 34.8 46" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse cx="19.5" cy="45.5" rx="2.6" ry="1.5" fill="#F49AA4" opacity="0.88"/>
        <ellipse cx="44.5" cy="45.5" rx="2.6" ry="1.5" fill="#F49AA4" opacity="0.88"/>
      </svg>`;

    case 8:
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="57" rx="21" ry="4" fill="${INK}" fill-opacity="0.16"/>
        <path d="M32 12 L32 54" stroke="#E5B23E" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M32 12 L32 54" stroke="${INK}" stroke-width="1.8"/>
        <path d="M23 55 L41 55 L38 50 L26 50 Z" fill="#F4CA5E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="21" cy="41" rx="6.5" ry="4.5" fill="#F7B3C0" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="43" cy="41" rx="6.5" ry="4.5" fill="#B5DF94" stroke="${INK}" stroke-width="1.9"/>
        <rect x="27" y="36" width="10" height="9" rx="3" fill="#FFF4D0" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="32" cy="46" rx="22" ry="5" fill="#FFFDF7" stroke="${INK}" stroke-width="2.3"/>
        <path d="M12 46 Q32 50 52 46" fill="none" stroke="#EAB844" stroke-width="1.8"/>
        <ellipse cx="25" cy="25" rx="5.5" ry="4" fill="#FFE280" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="39" cy="25" rx="5.5" ry="4" fill="#F495A6" stroke="${INK}" stroke-width="1.9"/>
        <circle cx="32" cy="22" r="5" fill="#E85E74" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="32" cy="29" rx="16.5" ry="4.2" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M26 14 L27.5 8 L30.5 11 L32 6.5 L33.5 11 L36.5 8 L38 14 Z" fill="#FFD954" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M10 17 L11.5 13 L13 17 L17 18.5 L13 20 L11.5 24 L10 20 L6 18.5 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M51 15 L52.2 12 L53.4 15 L56.4 16.2 L53.4 17.4 L52.2 20.4 L51 17.4 L48 16.2 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      </svg>`;
  }
}

function makePartnerFaceSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
    <circle cx="26" cy="26" r="23" fill="#FFF7E4" stroke="${INK}" stroke-width="2.4"/>
    <path d="M11 26 C11 13 41 13 41 26 C41 37 38 42 35 44 L17 44 C14 42 11 37 11 26 Z" fill="#A96846" stroke="${INK}" stroke-width="2.1"/>
    <circle cx="26" cy="28" r="12.5" fill="#FAD2B4" stroke="${INK}" stroke-width="2.1"/>
    <path d="M13.5 25 C15 15 37 15 38.5 25 C34 21 30 20 26 22.5 C22 20 18 21 13.5 25 Z" fill="#A96846" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
    <circle cx="35" cy="18" r="3.4" fill="#E87280" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="21.5" cy="29" r="1.9" fill="${INK}"/>
    <circle cx="30.5" cy="29" r="1.9" fill="${INK}"/>
    <path d="M24 33 Q26 35.2 28 33" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="18" cy="32" rx="2.6" ry="1.5" fill="#F29CA3" opacity="0.85"/>
    <ellipse cx="34" cy="32" rx="2.6" ry="1.5" fill="#F29CA3" opacity="0.85"/>
  </svg>`;
}

function makePetCatFaceSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
    <circle cx="26" cy="26" r="23" fill="#FFF7E4" stroke="${INK}" stroke-width="2.4"/>
    <path d="M15 24 L13 11 L23 17 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
    <path d="M37 24 L39 11 L29 17 Z" fill="#E6A15C" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
    <ellipse cx="26" cy="29" rx="14" ry="12" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
    <path d="M27 17.5 C34 17.5 39.5 21 39.5 27 C34 26 30 23 27 17.5 Z" fill="#E6A15C"/>
    <path d="M12.5 28 C12.5 23 16 20 20 21 C17 24 16 27 12.5 28 Z" fill="#5D473B"/>
    <circle cx="21" cy="29.5" r="2" fill="${INK}"/>
    <circle cx="31" cy="29.5" r="2" fill="${INK}"/>
    <path d="M24.2 32.8 Q26 34.8 27.8 32.8" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="17.5" cy="32.2" rx="2.6" ry="1.5" fill="#F29CA3" opacity="0.85"/>
    <ellipse cx="34.5" cy="32.2" rx="2.6" ry="1.5" fill="#F29CA3" opacity="0.85"/>
  </svg>`;
}

// ============================================================================
// Lazy Per-Game Sprite Cache (DPR <= 2x, onerror Guard & Image Eviction)
// ============================================================================

const EXTRA_SPRITE_CACHE = new Map();

function getSpriteDefByKey(key) {
  if (key === 'partner_face') return { w: 52, h: 52, svg: makePartnerFaceSvg() };
  if (key === 'pet_face') return { w: 52, h: 52, svg: makePetCatFaceSvg() };
  if (key === 'mystery_capsule') return { w: 64, h: 64, svg: makeMysteryCapsuleSvg() };
  if (key && key.startsWith('tea_')) {
    const found = TEA_MERGE_TIERS.find((t) => t.id === key);
    if (found) return { w: 64, h: 64, svg: makeTeaTierSvg(found.tier) };
  }
  if (key && key.startsWith('plush_')) {
    return { w: 64, h: 64, svg: renderPlushieShelfItemSVG(key, { size: 64 }) };
  }
  return null;
}

function getTargetSpriteScale() {
  const rawDpr =
    (typeof window !== 'undefined' && typeof window.__shPower?.getCanvasDpr === 'function'
      ? window.__shPower.getCanvasDpr()
      : typeof window !== 'undefined' && window.devicePixelRatio
        ? window.devicePixelRatio
        : 1) || 1;
  return clamp(Math.ceil(rawDpr), 1, 2);
}

function loadExtraSpriteKey(key, scale) {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return;
  const existing = EXTRA_SPRITE_CACHE.get(key);
  if (existing && (existing.loading || (existing.ready && existing.scale >= scale))) return;

  const def = getSpriteDefByKey(key);
  if (!def) return;

  const entry = existing || {
    w: def.w,
    h: def.h,
    scale: 0,
    canvas: null,
    img: null,
    ready: false,
    loading: false,
    failed: false,
  };
  entry.loading = true;
  entry.failed = false;
  EXTRA_SPRITE_CACHE.set(key, entry);

  try {
    const img = new Image();
    img.decoding = 'async';
    entry.img = img;
    img.onload = () => {
      try {
        const off = document.createElement('canvas');
        off.width = Math.round(def.w * scale);
        off.height = Math.round(def.h * scale);
        const octx = off.getContext('2d');
        if (octx) {
          octx.imageSmoothingEnabled = true;
          octx.imageSmoothingQuality = 'high';
          octx.drawImage(img, 0, 0, off.width, off.height);
          entry.canvas = off;
          entry.scale = scale;
          entry.ready = true;
        }
      } catch {
        entry.failed = true;
      } finally {
        entry.loading = false;
        entry.img = null;
      }
    };
    img.onerror = () => {
      entry.failed = true;
      entry.loading = false;
      entry.img = null;
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(def.svg)}`;
  } catch {
    entry.failed = true;
    entry.loading = false;
    entry.img = null;
  }
}

function ensureExtraSprites(group) {
  const scale = getTargetSpriteScale();
  if (group === 'tea') {
    loadExtraSpriteKey('partner_face', scale);
    loadExtraSpriteKey('pet_face', scale);
    for (const t of TEA_MERGE_TIERS) {
      loadExtraSpriteKey(t.id, scale);
    }
  } else if (group === 'claw') {
    loadExtraSpriteKey('partner_face', scale);
    loadExtraSpriteKey('mystery_capsule', scale);
    for (const p of PLUSHIE_CATALOG) {
      loadExtraSpriteKey(p.id, scale);
    }
  }
}

function getExtraSprite(key) {
  const entry = EXTRA_SPRITE_CACHE.get(key);
  if (!entry) {
    loadExtraSpriteKey(key, getTargetSpriteScale());
    return null;
  }
  return entry.ready && entry.canvas ? entry.canvas : null;
}

// ============================================================================
// Shared Math, PRNG, Star Grading, Audio & Co-Op Helpers
// ============================================================================

function nowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t) {
  const c = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function gradeStars(numericScore, thresholds) {
  const s = Number(numericScore) || 0;
  if (s < thresholds[0]) return 0;
  if (s >= thresholds[2]) return 3;
  if (s >= thresholds[1]) return 2;
  return 1;
}

function stepJuiceWithHitstop(juice, dt) {
  const preHit = Number(juice?.hitstop) || 0;
  updateJuiceState(juice, dt);
  if (preHit <= 0) return false;
  if ((Number(juice?.hitstop) || 0) === preHit) {
    return consumeHitstop(juice, dt);
  }
  return true;
}

function createSeededRng(seedInput) {
  let seed = 0x9e3779b9;
  if (typeof seedInput === 'number' && Number.isFinite(seedInput)) {
    seed = Math.floor(seedInput) >>> 0;
  } else if (typeof seedInput === 'string' && seedInput.length > 0) {
    let h = 2166136261;
    for (let i = 0; i < seedInput.length; i++) {
      h ^= seedInput.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    seed = h >>> 0;
  } else {
    seed = (Math.floor(Math.random() * 0xffffffff) ^ Date.now()) >>> 0;
  }
  if (seed === 0) seed = 0x6d2b79f5;

  return function nextRand() {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getLogicalPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect
    ? canvas.getBoundingClientRect()
    : { left: 0, top: 0, width: LOGICAL_W, height: LOGICAL_H };
  const sx = rect.width > 0 ? LOGICAL_W / rect.width : 1;
  const sy = rect.height > 0 ? LOGICAL_H / rect.height : 1;
  return {
    x: (event.clientX - rect.left) * sx,
    y: (event.clientY - rect.top) * sy,
  };
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawComicCard(ctx, x, y, w, h, r, fill, border = INK, lineW = 2.2, shadowOffX = 2, shadowOffY = 3) {
  if (shadowOffX || shadowOffY) {
    traceRoundedRect(ctx, x + shadowOffX, y + shadowOffY, w, h, r);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  traceRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineW;
  ctx.strokeStyle = border;
  ctx.stroke();
}

function drawHeart(ctx, x, y, size, fill = '#F08898') {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.bezierCurveTo(-s * 1.15, s * 0.05, -s * 1.0, -s * 0.85, 0, -s * 0.3);
  ctx.bezierCurveTo(s * 1.0, -s * 0.85, s * 1.15, s * 0.05, 0, s * 0.72);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function drawCoopBanner(ctx, banner, yPos = 92) {
  if (!banner) return;
  const u = clamp(banner.age / banner.life, 0, 1);
  const alpha = u < 0.12 ? u / 0.12 : u > 0.8 ? (1 - u) / 0.2 : 1;
  const pop = u < 0.18 ? easeOutBack(u / 0.18) : 1;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(LOGICAL_W / 2, yPos);
  ctx.scale(pop, pop);

  ctx.font = `700 11.5px ${FONT_STACK}`;
  const tw = ctx.measureText(banner.text).width;
  const bw = Math.min(LOGICAL_W - 18, tw + 46);
  const bh = 28;

  traceRoundedRect(ctx, -bw / 2 + 2, -bh / 2 + 2.5, bw, bh, 14);
  ctx.fillStyle = INK;
  ctx.fill();

  traceRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 14);
  ctx.fillStyle = banner.bg || '#FFF8DF';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const face = getExtraSprite('partner_face');
  if (face) {
    ctx.drawImage(face, -bw / 2 + 3, -12.5, 25, 25);
  } else {
    ctx.beginPath();
    ctx.arc(-bw / 2 + 15, 0, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FAD2B4';
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = banner.color || INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(banner.text, -bw / 2 + 33, 0.5);
  ctx.restore();
}

function createAudioHelper(options = {}) {
  const s = options.sound || null;
  const onSound = typeof options.onSound === 'function' ? options.onSound : null;
  const playSfx = typeof options.playSfx === 'function' ? options.playSfx : null;
  return {
    play(name, ...args) {
      try {
        if (s && typeof s[name] === 'function') {
          s[name](...args);
        } else if (s && typeof s.play === 'function') {
          s.play(name, ...args);
        } else if (onSound) {
          onSound(name, ...args);
        } else if (playSfx) {
          playSfx(name, ...args);
        }
      } catch {
        // Never fail on audio
      }
    },
  };
}

function resolveCoopOption(callbacks = {}, coopOption = null) {
  if (coopOption && typeof coopOption === 'object' && coopOption.enabled) return coopOption;
  if (callbacks && typeof callbacks.coop === 'object' && callbacks.coop?.enabled) return callbacks.coop;
  return null;
}

function createCoopBridge(gameId, callbacks, coopOption, onPacket) {
  const raw = resolveCoopOption(callbacks, coopOption);
  const enabled = Boolean(raw && raw.enabled);
  const myWho = raw?.myWho || (raw?.role === 'guest' || raw?.role === 'spotter' ? 'her' : 'you');
  const partnerName = raw?.partnerName || callbacks?.partnerName || 'Partner';
  const role = raw?.role || 'host';
  const seenPacketIds = new Set();
  let pktSeq = 0;

  function send(type, payload = {}) {
    if (!enabled) return;
    const sendFn = typeof raw?.send === 'function' ? raw.send : typeof raw?.sendPacket === 'function' ? raw.sendPacket : null;
    if (!sendFn) return;
    pktSeq += 1;
    const pkt = {
      id: `${gameId}_${myWho}_${pktSeq}_${Date.now()}`,
      game: gameId,
      type,
      from: myWho,
      ...payload,
    };
    try {
      sendFn.call(raw, pkt);
    } catch {
      // Ignore transport errors
    }
  }

  function receive(pkt) {
    if (!pkt || typeof pkt !== 'object') return;
    if (pkt.game && pkt.game !== gameId) return;
    if (pkt.from && pkt.from === myWho) return;
    if (pkt.id) {
      if (seenPacketIds.has(pkt.id)) return;
      seenPacketIds.add(pkt.id);
      if (seenPacketIds.size > 160) {
        const first = seenPacketIds.values().next().value;
        seenPacketIds.delete(first);
      }
    }
    try {
      onPacket(pkt);
    } catch {
      // Ignore malformed packet
    }
  }

  let unsubscribe = null;
  let connected = false;

  function connect() {
    if (connected) return;
    connected = true;
    if (enabled && typeof raw?.onEvent === 'function') {
      try {
        const maybeUnsub = raw.onEvent(receive);
        if (typeof maybeUnsub === 'function') {
          unsubscribe = maybeUnsub;
        }
      } catch {
        // Caller may use handle.receiveCoopEvent instead
      }
    }
  }

  return {
    enabled,
    role,
    myWho,
    partnerName,
    seed: raw?.seed,
    send,
    receive,
    connect,
    destroy() {
      if (typeof unsubscribe === 'function') {
        try {
          unsubscribe();
        } catch {
          // Ignore teardown errors
        }
        unsubscribe = null;
      }
    },
  };
}

function isKeyboardTargetInput(ev) {
  const el = ev?.target;
  if (!el) return false;
  const tag = el.tagName ? el.tagName.toUpperCase() : '';
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    tag === 'BUTTON' ||
    Boolean(el.isContentEditable)
  );
}

// ============================================================================
// MINI-GAME 1: TEA-TABLE 4x4 COZY MERGE (startTeaMergeGame)
// ============================================================================

export function startTeaMergeGame(canvas, callbacks = {}, coopOption = null) {
  ensureExtraSprites('tea');

  const ctx = canvas.getContext('2d');
  const dprCache = { dpr: 0, w: 0, h: 0 };
  syncCanvasDpr(canvas, ctx, LOGICAL_W, LOGICAL_H, dprCache);

  const audio = createAudioHelper(callbacks);
  const onProgress = typeof callbacks.onProgress === 'function' ? callbacks.onProgress : null;
  const onStatus = typeof callbacks.onStatus === 'function' ? callbacks.onStatus : null;
  const onComplete = typeof callbacks.onComplete === 'function' ? callbacks.onComplete : null;
  const petName = callbacks.petName || 'Miso';
  const resolvedCoop = resolveCoopOption(callbacks, coopOption);
  const rng = createSeededRng(resolvedCoop?.seed);

  // Geometry on 340x400 logical canvas (zero overlap across rails, cloth & dock)
  const GRID_N = 4;
  const CELL_SIZE = 49;
  const CELL_GAP = 5;
  const GRID_W = GRID_N * CELL_SIZE + (GRID_N - 1) * CELL_GAP; // 211
  const GRID_X = 63; // 63..274
  const GRID_Y = 95; // 95..306
  const CLOTH_RECT = { x: GRID_X - 9, y: GRID_Y - 9, w: GRID_W + 18, h: GRID_W + 18 }; // 54..283, 86..315
  const LEFT_RAIL = { x: 6, y: 86, w: 40, h: 229 };
  const RIGHT_RAIL = { x: 289, y: 86, w: 45, h: 229 };

  const CRAVING_RECTS = [
    { x: 8, y: 6, w: 158, h: 56 },
    { x: 174, y: 6, w: 158, h: 56 },
  ];

  // Mid-strip pills (y: 65..82) keeping center clear for Fever GLOW pill
  const AUTO_SERVE_BTN = { x: 232, y: 65, w: 100, h: 17 };
  const AUTO_SERVE_HIT = { x: 228, y: 62, w: 108, h: 23 };
  const ENDLESS_FINISH_BTN = { x: 8, y: 65, w: 94, h: 17 };
  const ENDLESS_FINISH_HIT = { x: 6, y: 62, w: 98, h: 23 };

  // Right rail utility button (UNDO_BTN.x = 292 per spec, padded cleanly inside RIGHT_RAIL)
  const UNDO_BTN = { x: 292, y: 271, w: 39, h: 38 };
  const COOP_HINT_BTN = { x: 292, y: 271, w: 39, h: 38 };

  // Bottom dock controls (y: 326..390): Whisk + Pastry Tongs + Oak D-Pad + Steam +1
  const WHISK_BTN = { x: 8, y: 328, w: 72, h: 60 };
  const TONGS_BTN = { x: 84, y: 328, w: 74, h: 60 };
  const DPAD_CX = 199;
  const DPAD_CY = 358;
  const DPAD_BTNS = {
    up: { x: DPAD_CX - 14, y: DPAD_CY - 33, w: 28, h: 21, dir: 'up' },
    down: { x: DPAD_CX - 14, y: DPAD_CY + 12, w: 28, h: 21, dir: 'down' },
    left: { x: DPAD_CX - 35, y: DPAD_CY - 11, w: 23, h: 22, dir: 'left' },
    right: { x: DPAD_CX + 12, y: DPAD_CY - 11, w: 23, h: 22, dir: 'right' },
  };
  const STEAM_BTN = { x: 242, y: 328, w: 90, h: 60 };

  // Royal Rush choice modal buttons
  const ROYAL_KEEP_BTN = { x: 34, y: 222, w: 132, h: 42 };
  const ROYAL_FINISH_BTN = { x: 174, y: 222, w: 132, h: 42 };

  const TARGET_CRAVINGS = 6;
  const SWIPE_THRESHOLD = 18;
  const INSTANT_SWIPE_DIST = 34;
  const WHISK_COOLDOWN_MOVES = 3;

  const teaJuice = createJuiceState();
  const teaFever = createFeverState();
  const teaParticles = createParticlePool(180);
  const teaPopups = [];

  let tableBackdrop = null;
  let destroyed = false;
  let completed = false;
  let manualPaused = false;
  let contentSkipped = false;
  let rafId = 0;
  let lastStepMs = 0;
  let lastRenderMs = 0;
  let elapsed = 0;
  let inHitstopFrame = false;

  let phase = 'play'; // 'play' | 'royal_choice' | 'finale' | 'done'
  let endlessMode = false;
  let royalPromptShown = false;
  let royalPromptReason = '6 Cozy Cravings Served!';
  let finaleTitle = 'Cozy Tea Table Served!';
  let finaleTimer = 0;

  let nextTileUid = 1;
  let boardSeq = 0;
  let score = 0;
  let feverBonusScore = 0;
  let promisedCoinsEarned = 0;
  let moves = 0;
  let highestTier = 1;
  let cravingsServed = 0;
  let cravingStreak = 0;
  let lastCravingTime = -99;
  let mergeChain = 0;
  let bestCombo = 0;
  let craftedT6BonusGiven = false;

  let undoCharges = 2;
  let undoSnapshot = null;
  let whiskCooldown = 0;
  let tongsCharges = 2;
  let tongsMode = false;
  let tongsFirstCell = null;
  let steamCharges = 2;
  let steamMode = false;
  let autoServe = false;
  let pendingAutoServeTimer = 0;

  let harmonyCount = 0;
  let lastActor = null;
  let hintSendMode = false;

  // 4x4 grid of null or { uid, tier, animX, animY, scale, mergedPop, steamFx }
  let grid = Array.from({ length: GRID_N }, () => Array(GRID_N).fill(null));

  const cravings = [
    {
      who: 'partner',
      label: resolvedCoop?.partnerName || callbacks.partnerName || 'Maya',
      tier: 3,
      rewardCoins: 9,
      mat: 'berries',
      pop: 1,
      flash: 0,
    },
    {
      who: 'pet',
      label: petName,
      tier: 4,
      rewardCoins: 11,
      mat: 'yarn',
      pop: 1,
      flash: 0,
    },
  ];

  // Bounded FX queues
  const flights = [];
  const slideGhosts = [];
  let banner = null;

  // Pointer & Co-Op live state
  let pointerState = null;
  let hoveredDpad = null;
  let partnerCursor = { x: LOGICAL_W / 2, y: 200, tx: LOGICAL_W / 2, ty: 200, active: false, ttl: 0 };
  let partnerHint = null;
  let lastCursorSendAt = 0;
  let lastSentCursorX = -999;
  let lastSentCursorY = -999;

  const abortCtrl = new AbortController();

  function cellCenter(r, c) {
    return {
      x: GRID_X + c * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2,
      y: GRID_Y + r * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2,
    };
  }

  function pointToCell(px, py) {
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const x = GRID_X + c * (CELL_SIZE + CELL_GAP);
        const y = GRID_Y + r * (CELL_SIZE + CELL_GAP);
        if (px >= x - 2 && px <= x + CELL_SIZE + 2 && py >= y - 2 && py <= y + CELL_SIZE + 2) {
          return { r, c };
        }
      }
    }
    return null;
  }

  function getTierDef(tier) {
    return TEA_MERGE_TIERS[clamp(tier - 1, 0, TEA_MERGE_TIERS.length - 1)];
  }

  function addScoredPoints(rawPts) {
    const mult = getFeverMultiplier(teaFever);
    const totalPts = Math.round(rawPts * mult);
    score += totalPts;
    if (mult > 1) {
      feverBonusScore += Math.max(0, totalPts - Math.round(rawPts));
    }
    return totalPts;
  }

  function serializeGrid() {
    return grid.map((row) => row.map((cell) => (cell ? cell.tier : 0)));
  }

  function captureUndoSnapshot() {
    if (coop.enabled) return null;
    return {
      board: serializeGrid(),
      score,
      feverBonusScore,
      promisedCoinsEarned,
      highestTier,
      moves,
      cravings: cravings.map((c) => ({ ...c })),
      cravingsServed,
      cravingStreak,
      lastCravingTime,
      mergeChain,
      steamCharges,
      tongsCharges,
      whiskCooldown,
      craftedT6BonusGiven,
      boardSeq,
    };
  }

  function restoreUndoSnapshot(snap) {
    if (!snap) return;
    applySerializedGrid(snap.board, null, null, true);
    score = snap.score;
    feverBonusScore = snap.feverBonusScore;
    promisedCoinsEarned = snap.promisedCoinsEarned;
    highestTier = snap.highestTier;
    moves = snap.moves;
    for (let i = 0; i < cravings.length; i++) {
      if (snap.cravings[i]) {
        Object.assign(cravings[i], snap.cravings[i]);
      }
    }
    cravingsServed = snap.cravingsServed;
    cravingStreak = snap.cravingStreak;
    lastCravingTime = snap.lastCravingTime;
    mergeChain = snap.mergeChain;
    steamCharges = snap.steamCharges;
    tongsCharges = snap.tongsCharges;
    whiskCooldown = snap.whiskCooldown;
    craftedT6BonusGiven = snap.craftedT6BonusGiven;
    boardSeq = snap.boardSeq;
    pendingAutoServeTimer = 0;
    steamMode = false;
    tongsMode = false;
    tongsFirstCell = null;
    flights.length = 0;
    slideGhosts.length = 0;
  }

  function applySerializedGrid(matrix, incomingSeq = null, slideDir = null, forceApply = false) {
    if (!Array.isArray(matrix) || matrix.length !== GRID_N) return false;
    if (!forceApply && Number.isFinite(incomingSeq)) {
      if (incomingSeq < boardSeq) return false;
      boardSeq = Math.max(boardSeq, incomingSeq);
    }

    const slideOffset =
      slideDir === 'left'
        ? { x: 18, y: 0 }
        : slideDir === 'right'
          ? { x: -18, y: 0 }
          : slideDir === 'up'
            ? { x: 0, y: 18 }
            : slideDir === 'down'
              ? { x: 0, y: -18 }
              : { x: 0, y: 0 };

    for (let r = 0; r < GRID_N; r++) {
      if (!Array.isArray(matrix[r])) continue;
      for (let c = 0; c < GRID_N; c++) {
        const t = Number(matrix[r][c]) || 0;
        if (t >= 1 && t <= 8) {
          const prev = grid[r][c];
          const pos = cellCenter(r, c);
          if (prev && prev.tier === t) {
            if (!forceApply && (slideOffset.x || slideOffset.y)) {
              prev.animX = pos.x + slideOffset.x;
              prev.animY = pos.y + slideOffset.y;
            }
          } else {
            grid[r][c] = {
              uid: nextTileUid++,
              tier: t,
              animX: pos.x + slideOffset.x,
              animY: pos.y + slideOffset.y,
              scale: forceApply ? 1 : 1.18,
              mergedPop: forceApply ? 0 : 0.24,
              steamFx: 0,
            };
          }
          if (t > highestTier) highestTier = t;
        } else {
          grid[r][c] = null;
        }
      }
    }
    return true;
  }

  function pushSlideGhost(tier, sx, sy, tx, ty) {
    if (slideGhosts.length >= 16) slideGhosts.shift();
    slideGhosts.push({ tier, sx, sy, tx, ty, age: 0, dur: 0.13 });
  }

  function spawnSteamPuffs(x, y) {
    for (let i = 0; i < 7; i++) {
      teaParticles.spawn(x + (i - 3) * 4, y + 2, {
        vx: (i - 3) * 7,
        vy: -34 - (i % 3) * 12,
        gravity: -18,
        drag: 0.94,
        size: 5.5 + (i % 3) * 1.6,
        color: CREAM,
        shape: 'dot',
        life: 0.55 + (i % 3) * 0.1,
        outline: true,
      });
    }
  }

  function showBanner(text, bg = '#FFF7DE', color = INK) {
    banner = { text, bg, color, age: 0, life: 1.95 };
  }

  function emitCursorThrottled(x, y, active, force = false) {
    if (!coop.enabled) return;
    const now = nowMs();
    const movedDist = Math.hypot(x - lastSentCursorX, y - lastSentCursorY);
    if (!force && (now - lastCursorSendAt < 60 || movedDist < 2.5)) return;
    lastCursorSendAt = now;
    lastSentCursorX = x;
    lastSentCursorY = y;
    coop.send('tea_cursor', { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, active });
  }

  function pickNextCravingTier(otherTier) {
    const minT = cravingsServed < 2 ? 3 : 4;
    const maxT = clamp(Math.max(highestTier + 1, 4), 4, 7);
    const pool = [];
    for (let t = minT; t <= maxT; t++) {
      if (t !== otherTier) pool.push(t);
    }
    if (pool.length === 0) return clamp(otherTier === 4 ? 5 : 4, 3, 7);
    return pool[Math.floor(rng() * pool.length)];
  }

  function spawnRandomTile(forceTier = null) {
    const empties = [];
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        if (!grid[r][c]) empties.push({ r, c });
      }
    }
    if (empties.length === 0) return null;
    const pick = empties[Math.floor(rng() * empties.length)];
    const tier = forceTier || (rng() < 0.78 ? 1 : 2);
    const pos = cellCenter(pick.r, pick.c);
    const tile = {
      uid: nextTileUid++,
      tier,
      animX: pos.x,
      animY: pos.y,
      scale: 0.22,
      mergedPop: 0,
      steamFx: 0,
    };
    grid[pick.r][pick.c] = tile;
    if (tier > highestTier) highestTier = tier;
    return { r: pick.r, c: pick.c, tile };
  }

  function emitProgress() {
    if (destroyed) return;
    const best = getTierDef(highestTier);
    const payload = {
      score,
      moves,
      highestTier,
      highestTreat: best.name,
      cravingsServed,
      total: TARGET_CRAVINGS,
      canCollectEarly: endlessMode || moves >= 4 || cravingsServed >= 1,
      statusText: endlessMode
        ? `Royal Rush! Served: ${cravingsServed} | Top: ${best.short} | ${score} pts`
        : `Served: ${cravingsServed}/${TARGET_CRAVINGS} | Top: ${best.short} | ${score} pts`,
      hintText: steamMode
        ? 'Steam Mode: Tap any treat (< T8) to upgrade +1 tier!'
        : tongsMode
          ? tongsFirstCell
            ? 'Pastry Tongs: Tap a 2nd cell to Swap or Direct Merge!'
            : 'Pastry Tongs: Drag or tap 2 treats to Swap or Merge!'
          : 'Swipe to slide treats! Tap glowing Craving Cards to serve.',
    };
    try {
      if (onProgress) onProgress(payload);
      else if (onStatus) onStatus(payload);
    } catch {
      // Ignore callback error
    }
  }

  function creditHarmony(actorWho) {
    if (!coop.enabled) return;
    if (lastActor && lastActor !== actorWho) {
      harmonyCount += 1;
      spawnPopup(teaPopups, LOGICAL_W / 2, GRID_Y + 12, 'Harmony +3c!', '#2F6836', {
        bg: '#EBF9E5',
        fontSize: 10.5,
        life: 0.9,
      });
    }
    lastActor = actorWho;
  }

  function checkMilestoneRefills(newTier) {
    if (newTier >= 6 && !craftedT6BonusGiven) {
      craftedT6BonusGiven = true;
      if (tongsCharges < 3) {
        tongsCharges += 1;
        spawnPopup(teaPopups, TONGS_BTN.x + TONGS_BTN.w / 2, TONGS_BTN.y - 10, '+1 Tongs!', '#7A4419', {
          bg: '#FFE7AD',
          fontSize: 10.5,
          life: 1.05,
        });
      }
    }
  }

  function checkGoalReached() {
    if (phase !== 'play') return false;
    if (!endlessMode && !royalPromptShown && (cravingsServed >= TARGET_CRAVINGS || highestTier >= 8)) {
      royalPromptShown = true;
      royalPromptReason =
        highestTier >= 8 ? 'Royal Tea Tier Crafted!' : '6 Cozy Cravings Served!';
      phase = 'royal_choice';
      steamMode = false;
      tongsMode = false;
      tongsFirstCell = null;
      pendingAutoServeTimer = 0;
      audio.play('celebrate');
      playCozyHaptic('celebrate');
      teaParticles.spawnBurst(LOGICAL_W / 2, GRID_Y + GRID_W / 2, 22, [
        '#FFE37A',
        '#F49EA8',
        '#8BC074',
        CREAM,
      ]);
      emitProgress();
      return true;
    }
    return false;
  }

  function chooseRoyalRushOption(keepPlaying, fromRemote = false) {
    if (phase !== 'royal_choice' && !fromRemote) return;
    if (keepPlaying) {
      endlessMode = true;
      royalPromptShown = true;
      phase = 'play';
      tongsCharges = Math.min(3, tongsCharges + 1);
      steamCharges = Math.min(3, steamCharges + 1);
      whiskCooldown = 0;
      audio.play('feverStart');
      playCozyHaptic('pop');
      showBanner('Endless Royal Rush! +1 Tongs & +1 Steam!', '#FFF6D4', '#7C4818');
      if (!fromRemote && coop.enabled) {
        coop.send('tea_endless', { action: 'continue', seq: ++boardSeq });
      }
      emitProgress();
    } else {
      if (!fromRemote && coop.enabled) {
        coop.send('tea_endless', { action: 'finish', seq: ++boardSeq });
      }
      phase = 'play';
      beginTeaFinale(royalPromptReason);
    }
  }

  function launchCravingFulfillment(slotIdx, r, c, fromRemote = false) {
    const tile = grid[r]?.[c];
    const crav = cravings[slotIdx];
    if (!tile || !crav || tile.tier !== crav.tier) return false;

    if (!fromRemote) {
      undoSnapshot = captureUndoSnapshot();
    }

    const fromPos = cellCenter(r, c);
    const box = CRAVING_RECTS[slotIdx];
    const toPos = { x: box.x + box.w - 28, y: box.y + box.h / 2 };
    const servedTier = tile.tier;
    const paidCoins = crav.rewardCoins;
    const tierDef = getTierDef(servedTier);

    grid[r][c] = null;
    cravingsServed += 1;
    promisedCoinsEarned += paidCoins;
    cravingStreak = elapsed - lastCravingTime <= 14.0 ? Math.min(4, cravingStreak + 1) : 1;
    lastCravingTime = elapsed;
    if (cravingStreak > bestCombo) bestCombo = cravingStreak;

    triggerHitstop(teaJuice, 30);
    const feverHit = addFeverCharge(teaFever, cravingStreak >= 2 ? 40 : 28);
    triggerShake(teaJuice, feverHit ? 4.2 : 2.8, 0.16);
    playCozyHaptic(feverHit ? 'fever' : 'merge');

    const rawBonusPts = tierDef.score * 1.65 + 32 + (cravingStreak >= 2 ? cravingStreak * 18 : 0);
    const bonusPts = addScoredPoints(rawBonusPts);

    teaParticles.spawnBurst(
      fromPos.x,
      fromPos.y,
      cravingStreak >= 2 ? 16 : 11,
      ['#FFE37A', '#F49EA8', '#8BC074', '#FFF6DC'],
      { shape: 'heart' }
    );

    if (feverHit) {
      audio.play('feverStart');
      spawnPopup(teaPopups, LOGICAL_W / 2, 118, 'OVEN GLOW!', '#8C4D10', {
        bg: '#FFE58A',
        fontSize: 12.5,
        life: 1.2,
      });
    } else {
      audio.play('perfectHit');
    }
    audio.play('bell');

    spawnPopup(
      teaPopups,
      fromPos.x,
      fromPos.y - 12,
      `Served! +${bonusPts} (+${paidCoins}c)`,
      '#8C2F48',
      { bg: '#FFEAF0', fontSize: 10.8, life: 1.05 }
    );

    if (cravingsServed % 2 === 0 && steamCharges < 3) {
      steamCharges += 1;
      spawnPopup(teaPopups, STEAM_BTN.x + STEAM_BTN.w / 2, STEAM_BTN.y - 10, '+1 Steam!', '#2D6434', {
        bg: '#E9F7E4',
        fontSize: 10.5,
        life: 1.0,
      });
    }
    if (cravingsServed === 4 && tongsCharges < 3) {
      tongsCharges += 1;
      spawnPopup(teaPopups, TONGS_BTN.x + TONGS_BTN.w / 2, TONGS_BTN.y - 10, '+1 Tongs!', '#7A4419', {
        bg: '#FFE7AD',
        fontSize: 10.5,
        life: 1.0,
      });
    }

    if (flights.length >= 10) flights.shift();
    flights.push({
      tier: servedTier,
      slotIdx,
      sx: fromPos.x,
      sy: fromPos.y,
      cx: lerp(fromPos.x, toPos.x, 0.5) + (slotIdx === 0 ? -34 : 34),
      cy: Math.min(fromPos.y, toPos.y) - 38,
      tx: toPos.x,
      ty: toPos.y,
      age: 0,
      dur: 0.44,
    });

    crav.flash = 0.65;
    const otherTier = cravings[slotIdx === 0 ? 1 : 0].tier;
    crav.tier = pickNextCravingTier(otherTier);
    crav.pop = 0.3;
    crav.rewardCoins = 3 + crav.tier * 2;

    let remaining = 0;
    for (let rr = 0; rr < GRID_N; rr++) {
      for (let cc = 0; cc < GRID_N; cc++) {
        if (grid[rr][cc]) remaining += 1;
      }
    }
    if (!fromRemote && remaining < 2) {
      spawnRandomTile(1);
    }

    boardSeq += 1;
    if (!fromRemote && coop.enabled) {
      creditHarmony(coop.myWho);
      coop.send('tea_craving_serve', {
        seq: boardSeq,
        slotIdx,
        r,
        c,
        paidCoins,
        board: serializeGrid(),
        cravings: cravings.map((x) => ({ tier: x.tier, rewardCoins: x.rewardCoins })),
        cravingsServed,
        promisedCoinsEarned,
        score,
        highestTier,
      });
    }

    emitProgress();
    checkGoalReached();
    return true;
  }

  function checkAutoCravings() {
    if (phase !== 'play' || !autoServe) return false;
    let servedAny = false;
    for (let slotIdx = 0; slotIdx < cravings.length; slotIdx++) {
      if (phase !== 'play') break;
      const targetTier = cravings[slotIdx].tier;
      for (let r = 0; r < GRID_N; r++) {
        let matched = false;
        for (let c = 0; c < GRID_N; c++) {
          if (grid[r][c] && grid[r][c].tier === targetTier) {
            if (launchCravingFulfillment(slotIdx, r, c, false)) {
              servedAny = true;
              matched = true;
            }
            break;
          }
        }
        if (matched) break;
      }
    }
    return servedAny;
  }

  function scheduleAutoServeIfEnabled(fromRemote) {
    if (!fromRemote && autoServe && phase === 'play') {
      pendingAutoServeTimer = 0.24;
    }
  }

  function hasAnySlideMove() {
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const cur = grid[r][c];
        if (!cur) return true;
        const canPairT8 = endlessMode && cur.tier === 8;
        if (
          r + 1 < GRID_N &&
          grid[r + 1][c] &&
          grid[r + 1][c].tier === cur.tier &&
          (cur.tier < 8 || canPairT8)
        ) {
          return true;
        }
        if (
          c + 1 < GRID_N &&
          grid[r][c + 1] &&
          grid[r][c + 1].tier === cur.tier &&
          (cur.tier < 8 || canPairT8)
        ) {
          return true;
        }
      }
    }
    return false;
  }

  function triggerWhiskSmalls(isAuto = false, fromRemote = false) {
    if (phase !== 'play') return false;
    if (!isAuto && !fromRemote && whiskCooldown > 0) {
      audio.play('woodClick');
      showBanner(
        `Whisk cools down in ${whiskCooldown} move${whiskCooldown === 1 ? '' : 's'}!`,
        '#FFF6E4',
        INK
      );
      return false;
    }

    const candidates = [];
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        if (grid[r][c]) {
          candidates.push({ r, c, tier: grid[r][c].tier });
        }
      }
    }
    if (candidates.length === 0) return false;

    let smalls = candidates.filter((x) => x.tier <= 2);
    if (smalls.length === 0) {
      if (!isAuto && candidates.length < GRID_N * GRID_N) {
        showBanner('No Sugar or Honey crumbs left to whisk!', '#FFF6E4', INK);
        audio.play('woodClick');
        return false;
      }
      smalls = candidates.filter((x) => x.tier < 8);
      if (smalls.length === 0) smalls = candidates;
    }

    if (!isAuto && !fromRemote) {
      undoSnapshot = captureUndoSnapshot();
    }

    smalls.sort((a, b) => a.tier - b.tier);
    const toRemove = smalls.slice(0, Math.min(2, smalls.length));

    for (const item of toRemove) {
      const pos = cellCenter(item.r, item.c);
      grid[item.r][item.c] = null;
      teaParticles.spawnBurst(pos.x, pos.y, 7, ['#FFF6DC', '#FFE37A', '#F5DFC4'], { shape: 'crumb' });
      addScoredPoints(8);
    }

    if (!isAuto) {
      whiskCooldown = WHISK_COOLDOWN_MOVES;
      addFeverCharge(teaFever, 8);
    }
    steamMode = false;
    tongsMode = false;
    tongsFirstCell = null;

    audio.play('paper');
    audio.play('pop');
    playCozyHaptic('soft');
    spawnPopup(
      teaPopups,
      LOGICAL_W / 2,
      GRID_Y + GRID_W / 2,
      isAuto ? 'Auto-Whisked Crumbs!' : `Whisked ${toRemove.length} Smalls!`,
      '#7B4A1D',
      { bg: '#FFF5D8', fontSize: 11, life: 0.95 }
    );

    let countAfter = 0;
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        if (grid[r][c]) countAfter += 1;
      }
    }
    if (!fromRemote && countAfter === 0) {
      spawnRandomTile(1);
      spawnRandomTile(1);
    }

    boardSeq += 1;
    if (!fromRemote && coop.enabled) {
      coop.send('tea_whisk', {
        seq: boardSeq,
        board: serializeGrid(),
        score,
        isAuto,
      });
    }
    emitProgress();
    return true;
  }

  function applySteamUpgrade(r, c, fromRemote = false) {
    if (phase !== 'play') return false;
    const tile = grid[r]?.[c];
    if (!tile || tile.tier >= 8) return false;

    if (!fromRemote) {
      if (steamCharges <= 0) return false;
      undoSnapshot = captureUndoSnapshot();
      steamCharges -= 1;
    }

    tile.tier += 1;
    tile.scale = 1.26;
    tile.mergedPop = 0.35;
    tile.steamFx = 0.85;
    const def = getTierDef(tile.tier);
    if (tile.tier > highestTier) highestTier = tile.tier;
    checkMilestoneRefills(tile.tier);

    triggerHitstop(teaJuice, 24);
    const feverHit = addFeverCharge(teaFever, 18);
    triggerShake(teaJuice, feverHit ? 4.0 : 2.4, 0.14);
    playCozyHaptic(feverHit ? 'fever' : 'merge');
    const pts = addScoredPoints(def.score);

    const pos = cellCenter(r, c);
    spawnSteamPuffs(pos.x, pos.y);
    teaParticles.spawnBurst(pos.x, pos.y, 10, ['#CBEFB8', '#FFE37A', def.accent]);
    audio.play('sizzle');
    if (feverHit) {
      audio.play('feverStart');
    } else if (tile.tier >= 7) {
      audio.play('perfectHit');
    } else {
      audio.play('comboStep', Math.min(8, tile.tier));
    }

    boardSeq += 1;
    if (fromRemote) {
      showBanner(`${coop.partnerName} steamed ${def.short} +1!`, '#EBF9E5', '#2F6836');
      creditHarmony('partner');
    } else {
      spawnPopup(teaPopups, pos.x, pos.y - 14, `Steamed ${def.short}! +${pts}`, '#2F6836', {
        bg: '#EBF9E5',
        fontSize: 10.8,
        life: 0.95,
      });
      if (coop.enabled) {
        creditHarmony(coop.myWho);
        coop.send('tea_steam', {
          seq: boardSeq,
          r,
          c,
          board: serializeGrid(),
          score,
          highestTier,
        });
      }
    }

    steamMode = false;
    emitProgress();

    if (checkGoalReached()) return true;
    scheduleAutoServeIfEnabled(fromRemote);
    return true;
  }

  function applyTongsAction(r1, c1, r2, c2, fromRemote = false) {
    if (phase !== 'play') return false;
    if (r1 === r2 && c1 === c2) return false;
    const src = grid[r1]?.[c1];
    if (!src) return false;
    const dst = grid[r2]?.[c2] || null;

    if (!fromRemote) {
      if (tongsCharges <= 0) return false;
      undoSnapshot = captureUndoSnapshot();
      tongsCharges -= 1;
    }

    const pos1 = cellCenter(r1, c1);
    const pos2 = cellCenter(r2, c2);

    if (dst && dst.tier === src.tier && src.tier < 8) {
      // Surgical Direct Tongs Merge!
      const newTier = dst.tier + 1;
      const def = getTierDef(newTier);
      pushSlideGhost(src.tier, pos1.x, pos1.y, pos2.x, pos2.y);
      grid[r1][c1] = null;
      grid[r2][c2] = {
        uid: nextTileUid++,
        tier: newTier,
        animX: pos2.x,
        animY: pos2.y,
        scale: 1.28,
        mergedPop: 0.36,
        steamFx: 0,
      };
      if (newTier > highestTier) highestTier = newTier;
      checkMilestoneRefills(newTier);

      mergeChain += 1;
      if (mergeChain > bestCombo) bestCombo = mergeChain;
      triggerHitstop(teaJuice, 26);
      const feverHit = addFeverCharge(teaFever, 18);
      triggerShake(teaJuice, feverHit ? 4.2 : 2.8, 0.15);
      playCozyHaptic(feverHit ? 'fever' : 'merge');
      const pts = addScoredPoints(def.score + 12);

      teaParticles.spawnBurst(pos2.x, pos2.y, 11, [def.accent, '#FFE37A', '#F49EA8'], {
        shape: 'crumb',
      });
      if (feverHit) audio.play('feverStart');
      else if (newTier >= 7) audio.play('perfectHit');
      else audio.play('comboStep', Math.min(8, Math.max(2, mergeChain)));

      spawnPopup(teaPopups, pos2.x, pos2.y - 14, `Tongs ${def.short}! +${pts}`, '#7A4419', {
        bg: '#FFF4D2',
        fontSize: 10.8,
        life: 0.95,
      });
    } else if (dst && dst.tier === 8 && src.tier === 8) {
      // Royal Banquet Twin T8 Clear!
      pushSlideGhost(8, pos1.x, pos1.y, pos2.x, pos2.y);
      grid[r1][c1] = null;
      grid[r2][c2] = null;
      promisedCoinsEarned += 20;
      triggerHitstop(teaJuice, 38);
      const feverHit = addFeverCharge(teaFever, 45);
      triggerShake(teaJuice, 5.0, 0.2);
      playCozyHaptic('celebrate');
      const pts = addScoredPoints(750);
      teaParticles.spawnBurst(pos2.x, pos2.y, 20, ['#FFE37A', '#F49EA8', '#8BC074', CREAM]);
      audio.play(feverHit ? 'feverStart' : 'celebrate');
      spawnPopup(teaPopups, pos2.x, pos2.y - 16, `Royal Banquet! +${pts}`, '#7C420E', {
        bg: '#FFE580',
        fontSize: 12,
        life: 1.2,
      });
      if (!fromRemote) spawnRandomTile(2);
    } else {
      // Clean Tongs Swap / Reposition
      grid[r2][c2] = src;
      grid[r1][c1] = dst;
      src.animX = pos1.x;
      src.animY = pos1.y;
      src.scale = 1.15;
      if (dst) {
        dst.animX = pos2.x;
        dst.animY = pos2.y;
        dst.scale = 1.15;
      }
      addScoredPoints(12);
      playCozyHaptic('tap');
      audio.play('pop');
      teaParticles.spawnBurst(pos2.x, pos2.y, 7, ['#FFE37A', '#FFF6DC'], { shape: 'star' });
      spawnPopup(teaPopups, pos2.x, pos2.y - 12, dst ? 'Tongs Swap!' : 'Tongs Move!', '#7A4419', {
        bg: '#FFF4D2',
        fontSize: 10.5,
        life: 0.85,
      });
    }

    moves += 1;
    if (whiskCooldown > 0) whiskCooldown = Math.max(0, whiskCooldown - 1);
    tongsMode = false;
    tongsFirstCell = null;
    boardSeq += 1;

    if (fromRemote) {
      showBanner(`${coop.partnerName} used Pastry Tongs!`, '#FFF4D2', '#7A4419');
      creditHarmony('partner');
    } else if (coop.enabled) {
      creditHarmony(coop.myWho);
      coop.send('tea_tongs', {
        seq: boardSeq,
        r1,
        c1,
        r2,
        c2,
        board: serializeGrid(),
        score,
        highestTier,
        moves,
      });
    }

    emitProgress();
    if (checkGoalReached()) return true;
    scheduleAutoServeIfEnabled(fromRemote);
    return true;
  }

  function performBoardSlide(dir, fromRemote = false) {
    if (phase !== 'play') return false;
    // Host-authoritative swipe serialization prevents concurrent co-op split-brain
    if (!fromRemote && coop.enabled && !coop.isHost) {
      coop.send('tea_swipe_req', { dir });
      return true;
    }
    steamMode = false;
    tongsMode = false;
    tongsFirstCell = null;

    const dr = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    const dc = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    if (dr === 0 && dc === 0) return false;

    const preSlideSnap = !fromRemote ? captureUndoSnapshot() : null;
    const mergedMask = Array.from({ length: GRID_N }, () => Array(GRID_N).fill(false));
    let moved = false;
    let mergeCount = 0;
    let bestMergedTier = 0;
    let lastMergePos = { x: LOGICAL_W / 2, y: GRID_Y + GRID_W / 2 };

    const rows = dr === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];
    const cols = dc === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];

    // Pre-Trigger Fever charge estimate? No: let's execute board merges, charge Fever, then score with active multiplier!
    const mergedEvents = [];

    for (const r of rows) {
      for (const c of cols) {
        const tile = grid[r][c];
        if (!tile) continue;

        let nr = r;
        let nc = c;
        while (true) {
          const tr = nr + dr;
          const tc = nc + dc;
          if (tr < 0 || tr >= GRID_N || tc < 0 || tc >= GRID_N) break;
          const target = grid[tr][tc];
          if (!target) {
            nr = tr;
            nc = tc;
          } else if (
            target.tier === tile.tier &&
            !mergedMask[tr][tc] &&
            (tile.tier < 8 || (endlessMode && tile.tier === 8))
          ) {
            nr = tr;
            nc = tc;
            break;
          } else {
            break;
          }
        }

        if (nr !== r || nc !== c) {
          moved = true;
          const originPos = cellCenter(r, c);
          const destPos = cellCenter(nr, nc);
          const target = grid[nr][nc];
          grid[r][c] = null;

          if (target) {
            pushSlideGhost(tile.tier, originPos.x, originPos.y, destPos.x, destPos.y);
            mergedMask[nr][nc] = true;
            mergeCount += 1;

            if (target.tier === 8) {
              // Endless Royal Banquet Twin T8 Clear!
              grid[nr][nc] = null;
              bestMergedTier = 9;
              promisedCoinsEarned += 20;
              mergedEvents.push({ tier: 9, pos: destPos });
            } else {
              const newTier = target.tier + 1;
              grid[nr][nc] = {
                uid: nextTileUid++,
                tier: newTier,
                animX: lerp(originPos.x, destPos.x, 0.55),
                animY: lerp(originPos.y, destPos.y, 0.55),
                scale: 1.28,
                mergedPop: 0.34,
                steamFx: 0,
              };
              if (newTier > bestMergedTier) bestMergedTier = newTier;
              if (newTier > highestTier) highestTier = newTier;
              checkMilestoneRefills(newTier);
              mergedEvents.push({ tier: newTier, pos: destPos });
            }
            lastMergePos = destPos;
          } else {
            tile.animX = originPos.x;
            tile.animY = originPos.y;
            grid[nr][nc] = tile;
          }
        }
      }
    }

    if (!moved) {
      audio.play('woodClick');
      if (!hasAnySlideMove()) {
        triggerWhiskSmalls(true, fromRemote);
      }
      return false;
    }

    if (!coop.enabled && !fromRemote && preSlideSnap) {
      undoSnapshot = preSlideSnap;
    }

    moves += 1;
    if (whiskCooldown > 0) whiskCooldown = Math.max(0, whiskCooldown - 1);

    if (mergeCount > 0) {
      mergeChain += 1;
      bestCombo = Math.max(bestCombo, mergeChain, mergeCount);

      const chargeAmt =
        mergeCount * 13 + (mergeCount >= 2 ? 12 : 0) + (bestMergedTier >= 5 ? 8 : 0);
      const feverHit = addFeverCharge(teaFever, chargeAmt);

      for (const ev of mergedEvents) {
        if (ev.tier === 9) {
          const pts = addScoredPoints(750);
          teaParticles.spawnBurst(ev.pos.x, ev.pos.y, 20, ['#FFE37A', '#F49EA8', '#8BC074', CREAM]);
          spawnPopup(teaPopups, ev.pos.x, ev.pos.y - 14, `Royal Banquet! +${pts}`, '#7C420E', {
            bg: '#FFE580',
            fontSize: 12,
            life: 1.2,
          });
        } else {
          const def = getTierDef(ev.tier);
          const pts = addScoredPoints(def.score);
          teaParticles.spawnBurst(
            ev.pos.x,
            ev.pos.y,
            7 + ev.tier,
            [def.accent, '#FFE37A', '#F49EA8', CREAM],
            { shape: 'crumb' }
          );
          spawnPopup(teaPopups, ev.pos.x, ev.pos.y - 10, `${def.short} +${pts}`, INK, {
            bg: '#FFF8DF',
            fontSize: 10.5,
            life: 0.88,
          });
        }
      }

      if (mergeCount >= 2) {
        const comboPts = addScoredPoints(mergeCount * 22);
        spawnPopup(teaPopups, LOGICAL_W / 2, GRID_Y + 4, `Multi x${mergeCount}! +${comboPts}`, '#8C2F48', {
          bg: '#FFEAF0',
          fontSize: 11.2,
          life: 0.95,
        });
      } else if (mergeChain >= 2) {
        const chainPts = addScoredPoints((mergeChain - 1) * 10);
        spawnPopup(teaPopups, lastMergePos.x, lastMergePos.y - 28, `Chain x${mergeChain}! +${chainPts}`, '#2E6A36', {
          bg: '#EBF9E5',
          fontSize: 10.5,
          life: 0.85,
        });
      }

      triggerHitstop(teaJuice, bestMergedTier >= 6 || mergeCount >= 2 ? 32 : 20);
      if (feverHit || mergeCount >= 2 || bestMergedTier >= 5) {
        triggerShake(teaJuice, feverHit ? 4.4 : 2.6, 0.15);
      }
      playCozyHaptic(feverHit ? 'fever' : mergeCount >= 2 ? 'pop' : 'merge');

      if (feverHit) {
        audio.play('feverStart');
        spawnPopup(teaPopups, LOGICAL_W / 2, 118, 'OVEN GLOW!', '#8C4D10', {
          bg: '#FFE58A',
          fontSize: 12.5,
          life: 1.2,
        });
      } else if (bestMergedTier >= 7) {
        audio.play('perfectHit');
      } else if (mergeChain >= 2 || mergeCount >= 2) {
        audio.play('comboStep', Math.min(8, Math.max(mergeChain, mergeCount)));
      } else {
        audio.play('chime', Math.min(7, bestMergedTier - 1));
      }
    } else {
      mergeChain = 0;
      audio.play('woodClick');
    }

    boardSeq += 1;
    if (!fromRemote) {
      spawnRandomTile();
      if (coop.enabled) {
        creditHarmony(coop.myWho);
        coop.send('tea_move', {
          seq: boardSeq,
          dir,
          board: serializeGrid(),
          score,
          highestTier,
          moves,
        });
      }
    }

    emitProgress();
    if (checkGoalReached()) return true;

    scheduleAutoServeIfEnabled(fromRemote);
    if (!hasAnySlideMove()) {
      if (tongsCharges <= 0 && steamCharges <= 0 && !triggerWhiskSmalls(true, fromRemote)) {
        beginTeaFinale('Royal Tea Banquet Complete!');
      }
    }
    return true;
  }

  function beginTeaFinale(titleText) {
    if (phase === 'finale' || phase === 'done') return;
    finaleTitle = titleText || 'Cozy Tea Table Served!';
    phase = 'finale';
    finaleTimer = 0;
    pendingAutoServeTimer = 0;
    audio.play('celebrate');
    playCozyHaptic('win');
    teaParticles.spawnBurst(LOGICAL_W / 2, GRID_Y + GRID_W / 2, 24, [
      '#FFE37A',
      '#F49EA8',
      '#8BC074',
      CREAM,
    ]);
    showBanner(finaleTitle, '#FFF6D4', '#7C4818');
  }

  function finishAndReport() {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';
    stopLoop();

    const bestDef = getTierDef(highestTier);
    const stars = gradeStars(score, TEA_STAR_THRESHOLDS);
    const feverCount = Number(teaFever.feverCount ?? teaFever.triggeredCount ?? 0);
    const hadFever = Boolean(teaFever.hadFever || feverCount > 0);

    const pureBaseScore = Math.max(0, score - feverBonusScore);
    const baseCoins = clamp(
      Math.round(12 + promisedCoinsEarned + Math.floor(pureBaseScore / 85)),
      12,
      86
    );
    const feverBonusCoins =
      hadFever || feverBonusScore > 0
        ? clamp(Math.round(feverBonusScore / 55) + feverCount * 4, 2, 22)
        : 0;
    const coins = baseCoins + feverBonusCoins;
    const harmonyBonus = coop.enabled ? Math.min(18, harmonyCount * 3 + 4) : 0;

    const materials = {
      berries: cravingsServed >= 4 ? 3 : cravingsServed >= 2 ? 2 : 1,
      yarn: highestTier >= 6 ? 2 : 1,
      oak: highestTier >= 7 ? 2 : highestTier >= 5 ? 1 : 0,
    };
    const summary = `Top Treat: ${bestDef.name} | Cravings: ${cravingsServed} | Score ${score}`;

    try {
      onComplete?.({
        gameId: 'teaMerge',
        title: finaleTitle,
        headline: finaleTitle,
        summary,
        score,
        stars,
        coins,
        baseCoins,
        feverBonusCoins,
        harmonyBonus,
        materials,
        berries: materials.berries,
        yarn: materials.yarn,
        oak: materials.oak,
        bestCombo: Math.max(1, bestCombo),
        hadFever,
        feverCount,
        highestTier,
        highestTreat: bestDef.name,
        cravingsServed,
      });
    } catch {
      // Ignore host callback error
    }
  }

  // Co-Op event receiver
  const coop = createCoopBridge('teaMerge', callbacks, coopOption, (pkt) => {
    if (destroyed || phase === 'done') return;
    switch (pkt.type) {
      case 'tea_cursor':
        partnerCursor.tx = clamp(Number(pkt.x) || LOGICAL_W / 2, 12, LOGICAL_W - 12);
        partnerCursor.ty = clamp(Number(pkt.y) || 200, 12, LOGICAL_H - 12);
        partnerCursor.active = pkt.active !== false;
        partnerCursor.ttl = partnerCursor.active ? 4.0 : 0;
        break;

      case 'tea_hint':
        if (['up', 'down', 'left', 'right'].includes(pkt.dir)) {
          partnerHint = { dir: pkt.dir, age: 0, life: 2.2 };
          audio.play('pop');
          showBanner(`${coop.partnerName} hints: Slide ${pkt.dir.toUpperCase()}!`, '#EBF7FF', '#28567A');
        }
        break;

      case 'tea_swipe_req':
        if (coop.isHost && pkt.dir) {
          performBoardSlide(pkt.dir, false);
        }
        break;

      case 'tea_move':
        if (Array.isArray(pkt.board)) {
          if (applySerializedGrid(pkt.board, pkt.seq, pkt.dir)) {
            if (Number.isFinite(pkt.score)) score = pkt.score;
            if (Number.isFinite(pkt.moves)) moves = Math.max(moves, pkt.moves);
            if (Number.isFinite(pkt.highestTier)) highestTier = Math.max(highestTier, pkt.highestTier);
            creditHarmony('partner');
            audio.play('pop');
            emitProgress();
            checkGoalReached();
          }
        } else if (pkt.dir) {
          performBoardSlide(pkt.dir, true);
        }
        break;

      case 'tea_tongs':
      case 'tea_drag_merge':
        if (Array.isArray(pkt.board)) {
          if (applySerializedGrid(pkt.board, pkt.seq)) {
            if (Number.isFinite(pkt.score)) score = pkt.score;
            if (Number.isFinite(pkt.moves)) moves = Math.max(moves, pkt.moves);
            if (Number.isFinite(pkt.highestTier)) highestTier = Math.max(highestTier, pkt.highestTier);
            creditHarmony('partner');
            audio.play('comboStep', 3);
            showBanner(`${coop.partnerName} used Pastry Tongs!`, '#FFF4D2', '#7A4419');
            emitProgress();
            checkGoalReached();
          }
        }
        break;

      case 'tea_steam':
        if (Array.isArray(pkt.board)) {
          if (applySerializedGrid(pkt.board, pkt.seq)) {
            if (Number.isFinite(pkt.score)) score = pkt.score;
            if (Number.isFinite(pkt.highestTier)) highestTier = Math.max(highestTier, pkt.highestTier);
            if (Number.isInteger(pkt.r) && Number.isInteger(pkt.c)) {
              const pos = cellCenter(pkt.r, pkt.c);
              spawnSteamPuffs(pos.x, pos.y);
            }
            audio.play('sizzle');
            creditHarmony('partner');
            showBanner(`${coop.partnerName} steamed a treat +1!`, '#EBF9E5', '#2F6836');
            emitProgress();
            checkGoalReached();
          }
        }
        break;

      case 'tea_whisk':
        if (Array.isArray(pkt.board)) {
          if (applySerializedGrid(pkt.board, pkt.seq)) {
            if (Number.isFinite(pkt.score)) score = pkt.score;
            audio.play('paper');
            showBanner(`${coop.partnerName} whisked small crumbs!`, '#FFF7DE', INK);
            emitProgress();
          }
        }
        break;

      case 'tea_craving_serve':
        if (Array.isArray(pkt.board)) {
          if (applySerializedGrid(pkt.board, pkt.seq)) {
            if (Array.isArray(pkt.cravings)) {
              pkt.cravings.forEach((cData, i) => {
                if (cravings[i] && Number.isFinite(cData?.tier)) {
                  cravings[i].tier = clamp(cData.tier, 2, 7);
                  cravings[i].rewardCoins = cData.rewardCoins || cravings[i].rewardCoins;
                  cravings[i].flash = 0.55;
                }
              });
            }
            if (Number.isFinite(pkt.cravingsServed)) {
              cravingsServed = Math.max(cravingsServed, pkt.cravingsServed);
            }
            if (Number.isFinite(pkt.promisedCoinsEarned)) {
              promisedCoinsEarned = Math.max(promisedCoinsEarned, pkt.promisedCoinsEarned);
            }
            if (Number.isFinite(pkt.score)) score = pkt.score;
            if (Number.isFinite(pkt.highestTier)) highestTier = Math.max(highestTier, pkt.highestTier);
            audio.play('bell');
            creditHarmony('partner');
            showBanner(`${coop.partnerName} served a craving!`, '#FFEAF0', '#8C2F48');
            emitProgress();
            checkGoalReached();
          }
        }
        break;

      case 'tea_endless':
        if (Number.isFinite(pkt.seq)) boardSeq = Math.max(boardSeq, pkt.seq);
        if (pkt.action === 'continue') {
          chooseRoyalRushOption(true, true);
        } else if (pkt.action === 'finish') {
          chooseRoyalRushOption(false, true);
        }
        break;

      default:
        break;
    }
  });

  // Seed initial cozy board: 4 starter tiles
  spawnRandomTile(1);
  spawnRandomTile(1);
  spawnRandomTile(2);
  spawnRandomTile(2);

  // ---- Input Handling ----

  function handlePointerDown(ev) {
    if (destroyed || manualPaused || phase === 'done' || phase === 'finale') return;
    ev.preventDefault();
    const pt = getLogicalPoint(canvas, ev);

    emitCursorThrottled(pt.x, pt.y, true, true);

    if (phase === 'royal_choice') {
      if (pointInRect(pt.x, pt.y, ROYAL_KEEP_BTN)) {
        chooseRoyalRushOption(true, false);
      } else if (pointInRect(pt.x, pt.y, ROYAL_FINISH_BTN)) {
        chooseRoyalRushOption(false, false);
      }
      return;
    }

    // Auto-Serve toggle pill
    if (pointInRect(pt.x, pt.y, AUTO_SERVE_HIT)) {
      autoServe = !autoServe;
      audio.play('pop');
      playCozyHaptic('tap');
      showBanner(
        autoServe ? 'Auto-Serve ON: Matching treats serve automatically!' : 'Auto-Serve OFF: Tap glowing cards to serve!',
        autoServe ? '#EBF9E5' : '#FFF7DE',
        autoServe ? '#2F6836' : INK
      );
      if (autoServe) checkAutoCravings();
      return;
    }

    // Endless Royal Rush Finish & Collect button
    if (endlessMode && pointInRect(pt.x, pt.y, ENDLESS_FINISH_HIT)) {
      if (coop.enabled) {
        coop.send('tea_endless', { action: 'finish', seq: ++boardSeq });
      }
      beginTeaFinale('Royal Tea Rush Complete!');
      return;
    }

    // 1. Whisk Smalls button (3-move cooldown)
    if (pointInRect(pt.x, pt.y, WHISK_BTN)) {
      triggerWhiskSmalls(false, false);
      return;
    }

    // 2. Pastry Tongs button (2-charge selective Swap / Merge)
    if (pointInRect(pt.x, pt.y, TONGS_BTN)) {
      if (tongsMode) {
        tongsMode = false;
        tongsFirstCell = null;
        audio.play('woodClick');
        emitProgress();
        return;
      }
      if (tongsCharges <= 0) {
        audio.play('woodClick');
        showBanner('Craft Berry Scone (T6) or serve 4 orders for +1 Tongs!', '#FFF4E0', INK);
        return;
      }
      tongsMode = true;
      tongsFirstCell = null;
      steamMode = false;
      hintSendMode = false;
      audio.play('pop');
      playCozyHaptic('tap');
      showBanner('Pastry Tongs: Drag or tap 2 cells to Swap or Merge!', '#FFF4D2', '#7A4419');
      emitProgress();
      return;
    }

    // 3. Solo Full Undo button (UNDO_BTN.x = 292)
    if (!coop.enabled && pointInRect(pt.x, pt.y, UNDO_BTN)) {
      if (undoCharges > 0 && undoSnapshot) {
        undoCharges -= 1;
        restoreUndoSnapshot(undoSnapshot);
        undoSnapshot = null;
        audio.play('paper');
        playCozyHaptic('soft');
        spawnPopup(teaPopups, LOGICAL_W / 2, 258, 'Move Undone!', '#6E4B39', {
          bg: '#FFF8E3',
          fontSize: 11,
          life: 0.85,
        });
        emitProgress();
      } else {
        audio.play('woodClick');
      }
      return;
    }

    // 3b. Co-Op Hint Arrow toggle
    if (coop.enabled && pointInRect(pt.x, pt.y, COOP_HINT_BTN)) {
      hintSendMode = !hintSendMode;
      tongsMode = false;
      tongsFirstCell = null;
      steamMode = false;
      audio.play('pop');
      showBanner(
        hintSendMode ? 'Tap any D-pad arrow or swipe to send a Hint!' : 'Hint mode off',
        '#EBF7FF',
        '#28567A'
      );
      return;
    }

    // 4. Steam +1 button
    if (pointInRect(pt.x, pt.y, STEAM_BTN)) {
      if (steamMode) {
        steamMode = false;
        audio.play('woodClick');
        emitProgress();
        return;
      }
      if (steamCharges <= 0) {
        audio.play('woodClick');
        showBanner('Serve 2 cravings for a fresh Steam +1!', '#FFF4E0', INK);
        return;
      }
      steamMode = true;
      tongsMode = false;
      tongsFirstCell = null;
      hintSendMode = false;
      audio.play('pop');
      playCozyHaptic('tap');
      showBanner('Tap any treat (< T8) to Steam +1 tier!', '#EBF9E5', '#2F6836');
      emitProgress();
      return;
    }

    // 5. On-canvas 4-way Oak D-Pad
    for (const btn of Object.values(DPAD_BTNS)) {
      if (pointInRect(pt.x, pt.y, btn)) {
        hoveredDpad = btn.dir;
        if ((ev.shiftKey || hintSendMode) && coop.enabled) {
          hintSendMode = false;
          coop.send('tea_hint', { dir: btn.dir });
          spawnPopup(teaPopups, DPAD_CX, DPAD_CY - 28, `Sent ${btn.dir.toUpperCase()} hint!`, '#28567A', {
            bg: '#EBF7FF',
            fontSize: 10.5,
            life: 0.9,
          });
          audio.play('pop');
        } else {
          performBoardSlide(btn.dir, false);
        }
        return;
      }
    }

    // 6. Explicit Tap-to-Serve on glowing Craving Cards!
    for (let i = 0; i < CRAVING_RECTS.length; i++) {
      if (pointInRect(pt.x, pt.y, CRAVING_RECTS[i])) {
        const targetTier = cravings[i].tier;
        for (let r = 0; r < GRID_N; r++) {
          for (let c = 0; c < GRID_N; c++) {
            if (grid[r][c] && grid[r][c].tier === targetTier) {
              launchCravingFulfillment(i, r, c, false);
              return;
            }
          }
        }
        audio.play('woodClick');
        spawnPopup(
          teaPopups,
          CRAVING_RECTS[i].x + 79,
          CRAVING_RECTS[i].y + 54,
          `Need ${getTierDef(targetTier).short} (T${targetTier})!`,
          INK,
          { bg: '#FFF8DF', fontSize: 10, life: 0.85 }
        );
        return;
      }
    }

    // 7. Board cell interaction
    const cell = pointToCell(pt.x, pt.y);
    if (steamMode && cell && grid[cell.r][cell.c]) {
      if (grid[cell.r][cell.c].tier >= 8) {
        audio.play('woodClick');
        showBanner('Royal Tea Tier is already max tier!', '#FFF6E4', INK);
      } else {
        applySteamUpgrade(cell.r, cell.c, false);
      }
      return;
    }

    if (tongsMode && cell) {
      if (tongsFirstCell) {
        if (tongsFirstCell.r === cell.r && tongsFirstCell.c === cell.c) {
          tongsFirstCell = null;
          audio.play('woodClick');
          emitProgress();
        } else {
          applyTongsAction(tongsFirstCell.r, tongsFirstCell.c, cell.r, cell.c, false);
        }
        return;
      }
      if (!grid[cell.r][cell.c]) {
        audio.play('woodClick');
        return;
      }
      tongsFirstCell = cell;
      audio.play('pop');
      playCozyHaptic('soft');
      emitProgress();
    }

    const tile = cell ? grid[cell.r][cell.c] : null;
    pointerState = {
      pointerId: ev.pointerId,
      startX: pt.x,
      startY: pt.y,
      curX: pt.x,
      curY: pt.y,
      cell,
      tileUid: tile ? tile.uid : null,
      tileTier: tile ? tile.tier : 0,
      isTongsDrag: Boolean(tongsMode && cell && tile),
      swiped: false,
    };

    try {
      canvas.setPointerCapture?.(ev.pointerId);
    } catch {
      // Ignore capture errors
    }
  }

  function handlePointerMove(ev) {
    if (destroyed || manualPaused) return;
    const pt = getLogicalPoint(canvas, ev);
    emitCursorThrottled(pt.x, pt.y, true, false);

    if (!pointerState || pointerState.pointerId !== ev.pointerId) return;
    pointerState.curX = pt.x;
    pointerState.curY = pt.y;

    if (!pointerState.isTongsDrag && !pointerState.swiped && phase === 'play') {
      const dx = pt.x - pointerState.startX;
      const dy = pt.y - pointerState.startY;
      const dist = Math.hypot(dx, dy);
      if (dist >= INSTANT_SWIPE_DIST) {
        pointerState.swiped = true;
        const dir =
          Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        if (hintSendMode && coop.enabled) {
          hintSendMode = false;
          coop.send('tea_hint', { dir });
          spawnPopup(teaPopups, LOGICAL_W / 2, GRID_Y + 12, `Sent ${dir.toUpperCase()} hint!`, '#28567A', {
            bg: '#EBF7FF',
            fontSize: 10.5,
            life: 0.9,
          });
          audio.play('pop');
        } else {
          performBoardSlide(dir, false);
        }
      }
    }
  }

  function handlePointerUp(ev) {
    hoveredDpad = null;
    if (destroyed || !pointerState || pointerState.pointerId !== ev.pointerId) return;
    const ps = pointerState;
    pointerState = null;

    const pt = getLogicalPoint(canvas, ev);
    const dx = pt.x - ps.startX;
    const dy = pt.y - ps.startY;
    const dist = Math.hypot(dx, dy);

    // Pastry Tongs drag-release onto another cell
    if (ps.isTongsDrag && tongsMode && ps.cell) {
      const dropCell = pointToCell(pt.x, pt.y);
      if (dropCell && (dropCell.r !== ps.cell.r || dropCell.c !== ps.cell.c)) {
        applyTongsAction(ps.cell.r, ps.cell.c, dropCell.r, dropCell.c, false);
      }
      return;
    }

    if (ps.swiped) return;

    // Strict 2048 directional swipe (>= 18px threshold)
    if (dist >= SWIPE_THRESHOLD && phase === 'play') {
      const dir =
        Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      if (hintSendMode && coop.enabled) {
        hintSendMode = false;
        coop.send('tea_hint', { dir });
        spawnPopup(teaPopups, LOGICAL_W / 2, GRID_Y + 12, `Sent ${dir.toUpperCase()} hint!`, '#28567A', {
          bg: '#EBF7FF',
          fontSize: 10.5,
          life: 0.9,
        });
        audio.play('pop');
      } else {
        performBoardSlide(dir, false);
      }
      return;
    }

    // Gentle tap on a board tile: remind player to tap the glowing Craving Card (never snatches!)
    if (!tongsMode && !steamMode && ps.cell && grid[ps.cell.r]?.[ps.cell.c]) {
      const tapped = grid[ps.cell.r][ps.cell.c];
      tapped.scale = 1.12;
      for (let i = 0; i < cravings.length; i++) {
        if (cravings[i].tier === tapped.tier) {
          cravings[i].pop = 1.16;
          cravings[i].flash = 0.4;
          audio.play('pop');
          spawnPopup(
            teaPopups,
            CRAVING_RECTS[i].x + 79,
            CRAVING_RECTS[i].y + 54,
            'Tap this card to serve!',
            '#2E6E36',
            { bg: '#EBF9E5', fontSize: 10, life: 0.85 }
          );
          return;
        }
      }
      audio.play('woodClick');
    }
  }

  function handleKeyDown(ev) {
    if (isKeyboardTargetInput(ev)) return;
    if (destroyed || manualPaused || phase === 'done' || phase === 'finale') return;
    if (phase === 'royal_choice') {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        chooseRoyalRushOption(true, false);
      }
      return;
    }
    const keyMap = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      w: 'up',
      W: 'up',
      s: 'down',
      S: 'down',
      a: 'left',
      A: 'left',
      d: 'right',
      D: 'right',
    };
    const dir = keyMap[ev.key];
    if (!dir) return;
    ev.preventDefault();
    if (ev.shiftKey && coop.enabled) {
      coop.send('tea_hint', { dir });
      spawnPopup(teaPopups, DPAD_CX, DPAD_CY - 28, `Sent ${dir.toUpperCase()} hint!`, '#28567A', {
        bg: '#EBF7FF',
        fontSize: 10.5,
        life: 0.9,
      });
      audio.play('pop');
    } else {
      performBoardSlide(dir, false);
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  canvas.addEventListener(
    'contentvisibilityautostatechange',
    (ev) => {
      contentSkipped = Boolean(ev.skipped);
      if (isLoopSuppressed()) stopLoop();
      else ensureLoop();
    },
    { signal: abortCtrl.signal }
  );
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('pointercancel', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('keydown', handleKeyDown, { signal: abortCtrl.signal });
  }

  // ---- Update Loop ----

  function update(dt) {
    elapsed += dt;
    teaParticles.update(dt);

    if (banner) {
      banner.age += dt;
      if (banner.age >= banner.life) banner = null;
    }

    if (partnerCursor.active) {
      const k = 1 - Math.exp(-15 * dt);
      partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, k);
      partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, k);
      partnerCursor.ttl -= dt;
      if (partnerCursor.ttl <= 0) partnerCursor.active = false;
    }
    if (partnerHint) {
      partnerHint.age += dt;
      if (partnerHint.age >= partnerHint.life) partnerHint = null;
    }

    inHitstopFrame = stepJuiceWithHitstop(teaJuice, dt);
    if (inHitstopFrame) {
      return;
    }

    updateFeverState(teaFever, dt);

    if (pendingAutoServeTimer > 0) {
      pendingAutoServeTimer -= dt;
      if (pendingAutoServeTimer <= 0) {
        checkAutoCravings();
      }
    }

    const followRate = 1 - Math.exp(-24 * dt);
    const scaleRate = 1 - Math.exp(-16 * dt);
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const tile = grid[r][c];
        if (!tile) continue;
        const pos = cellCenter(r, c);
        tile.animX = lerp(tile.animX, pos.x, followRate);
        tile.animY = lerp(tile.animY, pos.y, followRate);
        tile.scale = lerp(tile.scale, 1, scaleRate);
        if (tile.mergedPop > 0) tile.mergedPop = Math.max(0, tile.mergedPop - dt);
        if (tile.steamFx > 0) tile.steamFx = Math.max(0, tile.steamFx - dt);
      }
    }

    for (let i = slideGhosts.length - 1; i >= 0; i--) {
      slideGhosts[i].age += dt;
      if (slideGhosts[i].age >= slideGhosts[i].dur) {
        slideGhosts.splice(i, 1);
      }
    }

    for (const cr of cravings) {
      cr.pop = lerp(cr.pop, 1, Math.min(1, dt * 10));
      if (cr.flash > 0) cr.flash = Math.max(0, cr.flash - dt);
    }

    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      f.age += dt;
      if (f.age >= f.dur) {
        teaParticles.spawnBurst(f.tx, f.ty, 10, ['#FFE37A', '#F49EA8', CREAM], { shape: 'heart' });
        flights.splice(i, 1);
      }
    }

    if (phase === 'finale') {
      finaleTimer += dt;
      if (finaleTimer >= 1.15) {
        finishAndReport();
      }
    }
  }

  // ---- Offscreen Static Backdrop & Render Helpers ----

  function drawStaticTeaBackdrop(bctx) {
    const grad = bctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    grad.addColorStop(0, '#F6E1C4');
    grad.addColorStop(0.55, '#EAC79B');
    grad.addColorStop(1, '#E0B584');
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle oak table planks
    bctx.strokeStyle = 'rgba(110, 80, 65, 0.14)';
    bctx.lineWidth = 1.5;
    for (let y = 38; y < LOGICAL_H; y += 54) {
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.lineTo(LOGICAL_W, y);
      bctx.stroke();
    }

    // Left & Right side rail cards
    drawComicCard(bctx, LEFT_RAIL.x, LEFT_RAIL.y, LEFT_RAIL.w, LEFT_RAIL.h, 13, '#FFFDF6', INK, 2, 1.5, 2.5);
    drawComicCard(bctx, RIGHT_RAIL.x, RIGHT_RAIL.y, RIGHT_RAIL.w, RIGHT_RAIL.h, 13, '#FFFDF6', INK, 2, 1.5, 2.5);

    // Scalloped cream lace tablecloth
    const r = CLOTH_RECT;
    traceRoundedRect(bctx, r.x + 2.5, r.y + 3.5, r.w, r.h, 16);
    bctx.fillStyle = INK;
    bctx.fill();

    bctx.fillStyle = '#FFFDF7';
    bctx.strokeStyle = INK;
    bctx.lineWidth = 2;
    const scallopR = 6.2;
    const step = 14.5;
    for (let sx = r.x + 14; sx <= r.x + r.w - 14; sx += step) {
      bctx.beginPath();
      bctx.arc(sx, r.y + 0.5, scallopR, Math.PI, 0);
      bctx.fill();
      bctx.stroke();
      bctx.beginPath();
      bctx.arc(sx, r.y + r.h - 0.5, scallopR, 0, Math.PI);
      bctx.fill();
      bctx.stroke();
    }
    for (let sy = r.y + 14; sy <= r.y + r.h - 14; sy += step) {
      bctx.beginPath();
      bctx.arc(r.x + 0.5, sy, scallopR, Math.PI * 0.5, Math.PI * 1.5);
      bctx.fill();
      bctx.stroke();
      bctx.beginPath();
      bctx.arc(r.x + r.w - 0.5, sy, scallopR, -Math.PI * 0.5, Math.PI * 0.5);
      bctx.fill();
      bctx.stroke();
    }

    traceRoundedRect(bctx, r.x, r.y, r.w, r.h, 15);
    bctx.fillStyle = '#FFFBF1';
    bctx.fill();
    bctx.lineWidth = 2.3;
    bctx.strokeStyle = INK;
    bctx.stroke();

    // Soft pastel gingham stripes clipped inside cloth
    bctx.save();
    traceRoundedRect(bctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 13);
    bctx.clip();
    bctx.fillStyle = 'rgba(242, 176, 166, 0.15)';
    for (let gx = r.x; gx < r.x + r.w; gx += 24) {
      bctx.fillRect(gx, r.y, 11, r.h);
    }
    for (let gy = r.y; gy < r.y + r.h; gy += 24) {
      bctx.fillRect(r.x, gy, r.w, 11);
    }
    bctx.restore();

    // 4x4 recessed linen coaster slots
    for (let row = 0; row < GRID_N; row++) {
      for (let col = 0; col < GRID_N; col++) {
        const cx = GRID_X + col * (CELL_SIZE + CELL_GAP);
        const cy = GRID_Y + row * (CELL_SIZE + CELL_GAP);
        traceRoundedRect(bctx, cx, cy, CELL_SIZE, CELL_SIZE, 11);
        bctx.fillStyle = 'rgba(226, 204, 175, 0.48)';
        bctx.fill();
        bctx.lineWidth = 1.5;
        bctx.strokeStyle = 'rgba(122, 86, 62, 0.36)';
        bctx.stroke();
      }
    }
  }

  function drawTeaTreatIcon(tier, cx, cy, size) {
    const def = getTierDef(tier);
    const spr = getExtraSprite(def.id);
    if (spr) {
      ctx.drawImage(spr, cx - size / 2, cy - size / 2, size, size);
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = def.accent;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCravingBubblesAndStrip(boardTierMask) {
    for (let i = 0; i < cravings.length; i++) {
      const cr = cravings[i];
      const box = CRAVING_RECTS[i];
      const def = getTierDef(cr.tier);
      const hasReadyTile = Boolean(boardTierMask & (1 << cr.tier));

      ctx.save();
      drawComicCard(
        ctx,
        box.x,
        box.y,
        box.w,
        box.h,
        14,
        hasReadyTile ? '#FFF7C8' : CREAM,
        hasReadyTile ? '#C97B12' : INK,
        hasReadyTile ? 2.5 : 2.2,
        2,
        2.5
      );

      // Expressive portrait badge
      const faceKey = cr.who === 'partner' ? 'partner_face' : 'pet_face';
      const faceSpr = getExtraSprite(faceKey);
      const faceBob = hasReadyTile ? Math.sin(elapsed * 8 + i) * 1.6 : 0;
      if (faceSpr) {
        ctx.drawImage(faceSpr, box.x + 5, box.y + 5 + faceBob, 35, 35);
      } else {
        ctx.beginPath();
        ctx.arc(box.x + 22, box.y + 22 + faceBob, 15, 0, Math.PI * 2);
        ctx.fillStyle = '#FAD2B4';
        ctx.fill();
        ctx.stroke();
      }
      if (hasReadyTile || cr.flash > 0) {
        drawHeart(ctx, box.x + 38, box.y + 10, 3.8, '#EE6E84');
      }

      ctx.font = `700 8.8px ${FONT_STACK}`;
      ctx.fillStyle = GRAIN;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cr.label.slice(0, 8), box.x + 22.5, box.y + 47.5);

      ctx.textAlign = 'left';
      ctx.font = `700 10.2px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.fillText(def.short, box.x + 45, box.y + 17);

      if (hasReadyTile) {
        traceRoundedRect(ctx, box.x + 43, box.y + 26, 66, 17, 8.5);
        ctx.fillStyle = '#62B66A';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.font = `800 8.2px ${FONT_STACK}`;
        ctx.fillStyle = CREAM;
        ctx.textAlign = 'center';
        ctx.fillText(`SERVE +${cr.rewardCoins}c`, box.x + 76, box.y + 34.8);
      } else {
        ctx.font = `700 9.2px ${FONT_STACK}`;
        ctx.fillStyle = '#8F5A32';
        ctx.fillText(`T${cr.tier}  +${cr.rewardCoins}c`, box.x + 45, box.y + 35);
      }

      const iconCx = box.x + box.w - 24;
      const iconCy = box.y + 28;
      ctx.save();
      ctx.translate(iconCx, iconCy);
      const bob = hasReadyTile ? 1 + Math.sin(elapsed * 7.5) * 0.08 : cr.pop;
      ctx.scale(bob, bob);
      ctx.beginPath();
      ctx.arc(0, 0, 19.5, 0, Math.PI * 2);
      ctx.fillStyle = def.tileBg;
      ctx.fill();
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = def.tileBorder;
      ctx.stroke();
      drawTeaTreatIcon(cr.tier, 0, 0, 33);
      ctx.restore();

      ctx.restore();
    }

    // Mid-strip: Left Endless Finish pill or Chain badge, Right Auto-Serve toggle pill
    if (endlessMode) {
      drawComicCard(
        ctx,
        ENDLESS_FINISH_BTN.x,
        ENDLESS_FINISH_BTN.y,
        ENDLESS_FINISH_BTN.w,
        ENDLESS_FINISH_BTN.h,
        8.5,
        '#FFE484',
        INK,
        1.8,
        1.5,
        1.5
      );
      ctx.font = `800 8.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FINISH RUSH', ENDLESS_FINISH_BTN.x + ENDLESS_FINISH_BTN.w / 2, ENDLESS_FINISH_BTN.y + 9);
    } else if (mergeChain >= 2) {
      drawComicCard(ctx, 8, 65, 82, 17, 8.5, '#FFEAF0', INK, 1.8, 1.5, 1.5);
      ctx.font = `800 8.5px ${FONT_STACK}`;
      ctx.fillStyle = '#8C2F48';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`CHAIN x${mergeChain}!`, 49, 74);
    }

    drawComicCard(
      ctx,
      AUTO_SERVE_BTN.x,
      AUTO_SERVE_BTN.y,
      AUTO_SERVE_BTN.w,
      AUTO_SERVE_BTN.h,
      8.5,
      autoServe ? '#CBEFB8' : '#FFF7E4',
      INK,
      1.8,
      1.5,
      1.5
    );
    ctx.font = `800 8.4px ${FONT_STACK}`;
    ctx.fillStyle = autoServe ? '#235B2B' : GRAIN;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      autoServe ? 'Auto-Serve: ON' : 'Auto-Serve: OFF',
      AUTO_SERVE_BTN.x + AUTO_SERVE_BTN.w / 2,
      AUTO_SERVE_BTN.y + 9
    );
  }

  function drawSideRailsDynamic() {
    // Left rail: 8-tier treat ladder
    for (let i = 0; i < TEA_MERGE_TIERS.length; i++) {
      const t = TEA_MERGE_TIERS[i];
      const cy = LEFT_RAIL.y + 18 + i * 27.2;
      const unlocked = t.tier <= highestTier;
      ctx.save();
      ctx.globalAlpha = unlocked ? 1 : 0.34;
      if (t.tier === highestTier) {
        ctx.beginPath();
        ctx.arc(LEFT_RAIL.x + LEFT_RAIL.w / 2, cy, 12.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE68A';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      drawTeaTreatIcon(t.tier, LEFT_RAIL.x + LEFT_RAIL.w / 2, cy, 22);
      ctx.restore();
    }

    // Right rail: Order counter, 6 heart pips, Score, and Undo / Co-Op Hint button
    const rcx = RIGHT_RAIL.x + RIGHT_RAIL.w / 2;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = `800 8.5px ${FONT_STACK}`;
    ctx.fillStyle = GRAIN;
    ctx.fillText(endlessMode ? 'RUSH' : 'ORDER', rcx, 99);
    ctx.font = `800 12.5px ${FONT_STACK}`;
    ctx.fillStyle = '#C94F64';
    ctx.fillText(endlessMode ? `${cravingsServed}` : `${cravingsServed}/${TARGET_CRAVINGS}`, rcx, 114);

    for (let i = 0; i < TARGET_CRAVINGS; i++) {
      const py = 131 + i * 15.2;
      drawHeart(ctx, rcx, py, 4.2, i < cravingsServed ? '#EA7488' : '#EEDCC6');
    }

    ctx.font = `800 8px ${FONT_STACK}`;
    ctx.fillStyle = GRAIN;
    ctx.fillText('SCORE', rcx, 236);
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText(String(score), rcx, 251);

    if (coop.enabled) {
      drawComicCard(
        ctx,
        COOP_HINT_BTN.x,
        COOP_HINT_BTN.y,
        COOP_HINT_BTN.w,
        COOP_HINT_BTN.h,
        9,
        hintSendMode ? '#CBEBFF' : '#E8F7E2',
        INK,
        1.8,
        1,
        1.5
      );
      ctx.font = `800 8px ${FONT_STACK}`;
      ctx.fillStyle = hintSendMode ? '#1F5678' : '#2E6835';
      ctx.fillText(hintSendMode ? 'AIM' : 'HINT', rcx, COOP_HINT_BTN.y + 13);
      ctx.font = `700 8.8px ${FONT_STACK}`;
      ctx.fillText(`+${harmonyCount * 3}c`, rcx, COOP_HINT_BTN.y + 26);
    } else {
      const canUndo = undoCharges > 0 && Boolean(undoSnapshot);
      ctx.save();
      ctx.globalAlpha = canUndo ? 1 : 0.48;
      drawComicCard(
        ctx,
        UNDO_BTN.x,
        UNDO_BTN.y,
        UNDO_BTN.w,
        UNDO_BTN.h,
        9,
        canUndo ? '#FFE8AC' : '#F4E8D4',
        INK,
        1.8,
        canUndo ? 1.2 : 0,
        canUndo ? 1.8 : 0
      );
      ctx.font = `800 8.2px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.fillText('UNDO', UNDO_BTN.x + UNDO_BTN.w / 2, UNDO_BTN.y + 13);
      ctx.font = `700 9.2px ${FONT_STACK}`;
      ctx.fillStyle = '#8F5014';
      ctx.fillText(`x${undoCharges}`, UNDO_BTN.x + UNDO_BTN.w / 2, UNDO_BTN.y + 26);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawTiles(cravingMask) {
    // Draw fast sliding merge ghosts underneath
    for (const g of slideGhosts) {
      const u = clamp(g.age / g.dur, 0, 1);
      const gx = lerp(g.sx, g.tx, easeOutCubic(u));
      const gy = lerp(g.sy, g.ty, easeOutCubic(u));
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.72;
      drawTeaTreatIcon(g.tier, gx, gy, 38);
      ctx.restore();
    }

    const draggedTongsUid =
      pointerState && pointerState.isTongsDrag && tongsMode ? pointerState.tileUid : null;

    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const tile = grid[r][c];
        if (!tile || tile.uid === draggedTongsUid) continue;

        const def = getTierDef(tile.tier);
        const isTongsSelected =
          tongsMode && tongsFirstCell && tongsFirstCell.r === r && tongsFirstCell.c === c;
        const matchesCraving = Boolean(cravingMask & (1 << tile.tier));

        ctx.save();
        ctx.translate(tile.animX, tile.animY);
        const squash =
          tile.mergedPop > 0
            ? Math.sin((tile.mergedPop / 0.35) * Math.PI) * 0.11
            : 0;
        const sx = tile.scale * (1 + squash) * (isTongsSelected ? 1.07 : 1);
        const sy = tile.scale * (1 - squash * 0.7) * (isTongsSelected ? 1.07 : 1);
        ctx.scale(sx, sy);

        // Crisp offset shadow
        traceRoundedRect(ctx, -CELL_SIZE / 2 + 2, -CELL_SIZE / 2 + 2.5, CELL_SIZE - 2, CELL_SIZE - 2, 11);
        ctx.fillStyle = INK;
        ctx.fill();

        // Tile body
        traceRoundedRect(ctx, -CELL_SIZE / 2 + 1, -CELL_SIZE / 2 + 1, CELL_SIZE - 2, CELL_SIZE - 2, 11);
        ctx.fillStyle = isTongsSelected ? '#FFF4C2' : def.tileBg;
        ctx.fill();
        ctx.lineWidth = isTongsSelected || steamMode || tongsMode ? 2.5 : 2.1;
        ctx.strokeStyle = isTongsSelected
          ? '#D17A16'
          : steamMode && tile.tier < 8
            ? '#4E9A47'
            : matchesCraving
              ? '#C97B12'
              : INK;
        ctx.stroke();

        if (matchesCraving || isTongsSelected) {
          const p = 0.5 + 0.5 * Math.sin(elapsed * 8.5);
          traceRoundedRect(ctx, -CELL_SIZE / 2 - 2, -CELL_SIZE / 2 - 2, CELL_SIZE + 4, CELL_SIZE + 4, 13);
          ctx.lineWidth = 2.1;
          ctx.strokeStyle = isTongsSelected
            ? '#E08819'
            : `rgba(236, 168, 36, ${0.55 + p * 0.42})`;
          ctx.stroke();
        }

        drawTeaTreatIcon(tile.tier, 0, -2, 37);

        traceRoundedRect(ctx, 7, 9.5, 15.5, 12.5, 5.5);
        ctx.fillStyle = def.accent;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.font = `800 8.2px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(tile.tier), 14.8, 16.2);

        ctx.restore();
      }
    }

    // Floating tile while dragging with Pastry Tongs
    if (draggedTongsUid && pointerState && pointerState.tileTier > 0) {
      const def = getTierDef(pointerState.tileTier);
      ctx.save();
      ctx.translate(pointerState.curX, pointerState.curY - 8);
      ctx.scale(1.12, 1.12);
      drawComicCard(ctx, -CELL_SIZE / 2 + 1, -CELL_SIZE / 2 + 1, CELL_SIZE - 2, CELL_SIZE - 2, 11, def.tileBg, '#D17A16', 2.5, 2.5, 4);
      drawTeaTreatIcon(pointerState.tileTier, 0, -2, 37);
      ctx.restore();
    }
  }

  function drawPartnerHintArrow() {
    if (!partnerHint) return;
    const u = partnerHint.age / partnerHint.life;
    const alpha = u > 0.75 ? (1 - u) / 0.25 : 1;
    const pulse = Math.sin(elapsed * 10) * 5;
    const cx = GRID_X + GRID_W / 2;
    const cy = GRID_Y + GRID_W / 2;

    ctx.save();
    ctx.globalAlpha = clamp(alpha * 0.92, 0, 1);
    ctx.translate(cx, cy);
    const angleMap = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
    ctx.rotate(angleMap[partnerHint.dir] || 0);
    ctx.translate(pulse, 0);

    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(8, -12);
    ctx.lineTo(8, -24);
    ctx.lineTo(36, 0);
    ctx.lineTo(8, 24);
    ctx.lineTo(8, 12);
    ctx.lineTo(-26, 12);
    ctx.closePath();
    ctx.fillStyle = '#92DF9E';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }

  function drawBottomControls() {
    // 1. Whisk Smalls (3-move cooldown)
    const whiskReady = whiskCooldown === 0;
    ctx.save();
    ctx.globalAlpha = whiskReady ? 1 : 0.68;
    drawComicCard(
      ctx,
      WHISK_BTN.x,
      WHISK_BTN.y,
      WHISK_BTN.w,
      WHISK_BTN.h,
      13,
      whiskReady ? '#FFF5DC' : '#EFE3CD',
      INK,
      2.2,
      2,
      3
    );

    ctx.save();
    ctx.translate(WHISK_BTN.x + 17, WHISK_BTN.y + 28);
    ctx.rotate(-0.38);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -1);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -7, 5.5, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE28A';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Whisk', WHISK_BTN.x + 30, WHISK_BTN.y + 21);
    ctx.font = `700 8.5px ${FONT_STACK}`;
    ctx.fillStyle = whiskReady ? '#2E6E36' : '#8A6345';
    ctx.fillText(whiskReady ? 'READY' : `Wait ${whiskCooldown}m`, WHISK_BTN.x + 30, WHISK_BTN.y + 39);
    ctx.restore();

    // 2. Pastry Tongs (2-charge Swap/Merge rescue)
    ctx.save();
    ctx.globalAlpha = tongsCharges > 0 ? 1 : 0.58;
    drawComicCard(
      ctx,
      TONGS_BTN.x,
      TONGS_BTN.y,
      TONGS_BTN.w,
      TONGS_BTN.h,
      13,
      tongsMode ? '#FFE294' : '#FFF1D6',
      tongsMode ? '#B86610' : INK,
      tongsMode ? 2.6 : 2.2,
      2,
      3
    );

    // Hand-inked brass pastry tongs icon
    ctx.save();
    ctx.translate(TONGS_BTN.x + 17, TONGS_BTN.y + 30);
    ctx.rotate(0.32);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 9);
    ctx.lineTo(-1, -8);
    ctx.lineTo(1, -8);
    ctx.lineTo(4, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-4.5, 10, 2.5, 0, Math.PI * 2);
    ctx.arc(4.5, 10, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#F7C65B';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Tongs', TONGS_BTN.x + 30, TONGS_BTN.y + 21);
    ctx.font = `700 8.5px ${FONT_STACK}`;
    ctx.fillStyle = tongsMode ? '#964E0A' : '#7A4419';
    ctx.fillText(
      tongsMode ? (tongsFirstCell ? 'PICK 2' : 'PICK 1') : `x${tongsCharges} Swap`,
      TONGS_BTN.x + 30,
      TONGS_BTN.y + 39
    );
    ctx.restore();

    // 3. Compact Oak 4-Way D-Pad
    ctx.save();
    ctx.beginPath();
    ctx.arc(DPAD_CX + 1.5, DPAD_CY + 2.5, 33, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(DPAD_CX, DPAD_CY, 33, 0, Math.PI * 2);
    ctx.fillStyle = '#D79D66';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    for (const btn of Object.values(DPAD_BTNS)) {
      const isHinted = partnerHint && partnerHint.dir === btn.dir;
      const isPressed = hoveredDpad === btn.dir;
      traceRoundedRect(ctx, btn.x, btn.y + (isPressed ? 1.5 : 0), btn.w, btn.h, 7);
      ctx.fillStyle = isHinted ? '#B9EBAA' : isPressed ? '#F4CFA0' : '#FFF4DC';
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = INK;
      ctx.stroke();

      const bx = btn.x + btn.w / 2;
      const by = btn.y + btn.h / 2 + (isPressed ? 1.5 : 0);
      ctx.save();
      ctx.translate(bx, by);
      const rot = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[btn.dir];
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(4.2, 0);
      ctx.lineTo(-3.5, -4.2);
      ctx.lineTo(-3.5, 4.2);
      ctx.closePath();
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(DPAD_CX, DPAD_CY, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = '#F7CA63';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    // 4. Steam +1 Kettle Booster
    ctx.save();
    ctx.globalAlpha = steamCharges > 0 ? 1 : 0.58;
    drawComicCard(
      ctx,
      STEAM_BTN.x,
      STEAM_BTN.y,
      STEAM_BTN.w,
      STEAM_BTN.h,
      13,
      steamMode ? '#CBEFB8' : '#EBF7E4',
      steamMode ? '#33753A' : INK,
      steamMode ? 2.6 : 2.2,
      2,
      3
    );

    ctx.save();
    ctx.translate(STEAM_BTN.x + 19, STEAM_BTN.y + 31);
    ctx.beginPath();
    ctx.arc(0, 2, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = '#97C97E';
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -6, 6, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(12, -4);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Steam +1', STEAM_BTN.x + 34, STEAM_BTN.y + 21);
    ctx.font = `700 8.6px ${FONT_STACK}`;
    ctx.fillStyle = '#2E6A36';
    ctx.fillText(steamMode ? 'TAP TILE' : `x${steamCharges} Left`, STEAM_BTN.x + 34, STEAM_BTN.y + 39);
    ctx.restore();
  }

  function drawFlightsAndCoopOverlay() {
    for (const f of flights) {
      const t = easeOutCubic(clamp(f.age / f.dur, 0, 1));
      const inv = 1 - t;
      const x = inv * inv * f.sx + 2 * inv * t * f.cx + t * t * f.tx;
      const y = inv * inv * f.sy + 2 * inv * t * f.cy + t * t * f.ty;
      const sc = lerp(1.15, 0.72, t);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      drawTeaTreatIcon(f.tier, 0, 0, 42);
      ctx.restore();
    }

    if (coop.enabled && partnerCursor.active) {
      const fade = clamp(partnerCursor.ttl / 1.0, 0, 1);
      ctx.save();
      ctx.globalAlpha = fade * 0.88;
      ctx.translate(partnerCursor.x, partnerCursor.y);
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244, 162, 178, 0.45)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawHeart(ctx, 0, 0, 4.2, '#F2889A');

      ctx.font = `700 9px ${FONT_STACK}`;
      const label = coop.partnerName.slice(0, 10);
      const tw = ctx.measureText(label).width;
      drawComicCard(ctx, 10, 6, tw + 10, 15, 7.5, '#FFF7E8', INK, 1.5, 1, 1.5);
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 15, 14);
      ctx.restore();
    }

    drawCoopBanner(ctx, banner, 90);
  }

  function drawRoyalRushModal() {
    if (phase !== 'royal_choice') return;
    ctx.save();
    ctx.fillStyle = 'rgba(59, 40, 32, 0.36)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    drawComicCard(ctx, 22, 122, 296, 156, 18, '#FFFDF5', INK, 2.5, 3, 4);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 15.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText(royalPromptReason, LOGICAL_W / 2, 150);

    ctx.font = `700 10.8px ${FONT_STACK}`;
    ctx.fillStyle = GRAIN;
    ctx.fillText(`Score: ${score} pts  |  Order Coins: +${promisedCoinsEarned}c`, LOGICAL_W / 2, 174);
    ctx.fillText('Continue in Endless Royal Rush (+1 Tongs & Steam)?', LOGICAL_W / 2, 195);

    drawComicCard(
      ctx,
      ROYAL_KEEP_BTN.x,
      ROYAL_KEEP_BTN.y,
      ROYAL_KEEP_BTN.w,
      ROYAL_KEEP_BTN.h,
      12,
      '#9BE09E',
      INK,
      2.2,
      2,
      3
    );
    ctx.font = `800 11.2px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Keep Baking!', ROYAL_KEEP_BTN.x + ROYAL_KEEP_BTN.w / 2, ROYAL_KEEP_BTN.y + 15);
    ctx.font = `700 8.8px ${FONT_STACK}`;
    ctx.fillStyle = '#1E5525';
    ctx.fillText('Royal Rush Mode', ROYAL_KEEP_BTN.x + ROYAL_KEEP_BTN.w / 2, ROYAL_KEEP_BTN.y + 30);

    drawComicCard(
      ctx,
      ROYAL_FINISH_BTN.x,
      ROYAL_FINISH_BTN.y,
      ROYAL_FINISH_BTN.w,
      ROYAL_FINISH_BTN.h,
      12,
      '#FFE485',
      INK,
      2.2,
      2,
      3
    );
    ctx.font = `800 11.2px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Serve & Collect', ROYAL_FINISH_BTN.x + ROYAL_FINISH_BTN.w / 2, ROYAL_FINISH_BTN.y + 15);
    ctx.font = `700 8.8px ${FONT_STACK}`;
    ctx.fillStyle = '#78450F';
    ctx.fillText('Claim Gift Basket', ROYAL_FINISH_BTN.x + ROYAL_FINISH_BTN.w / 2, ROYAL_FINISH_BTN.y + 30);

    ctx.restore();
  }

  function render(renderDt) {
    const { dpr } = syncCanvasDpr(canvas, ctx, LOGICAL_W, LOGICAL_H, dprCache);
    if (!tableBackdrop) {
      tableBackdrop = createCachedBackdrop(LOGICAL_W, LOGICAL_H, dpr, drawStaticTeaBackdrop);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Compute board tier bitmask & craving bitmask ONCE per frame
    let boardTierMask = 0;
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        if (grid[r][c]) boardTierMask |= 1 << grid[r][c].tier;
      }
    }
    let cravingMask = 0;
    for (let i = 0; i < cravings.length; i++) {
      cravingMask |= 1 << cravings[i].tier;
    }

    const shake = getShakeOffset(teaJuice);
    ctx.save();
    if (shake.x || shake.y) ctx.translate(shake.x, shake.y);

    tableBackdrop.draw(ctx, dpr);
    drawCravingBubblesAndStrip(boardTierMask);
    drawSideRailsDynamic();
    drawTiles(cravingMask);
    drawPartnerHintArrow();
    drawBottomControls();
    drawFlightsAndCoopOverlay();

    ctx.restore();

    teaParticles.draw(ctx);
    drawFloatingPopups(ctx, teaPopups, inHitstopFrame ? 0 : renderDt, LOGICAL_W);
    drawFeverRim(ctx, teaFever, LOGICAL_W, LOGICAL_H, { pillY: 65 });
    drawRoyalRushModal();
  }

  // ---- True rAF Stop / Resume Lifecycle ----

  function isLoopSuppressed() {
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    return (
      destroyed ||
      completed ||
      manualPaused ||
      contentSkipped ||
      (typeof document !== 'undefined' && document.hidden) ||
      power?.getProfile?.()?.mode === 'paused'
    );
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastStepMs = 0;
    lastRenderMs = 0;
    pointerState = null;
    hoveredDpad = null;
  }

  function ensureLoop() {
    if (isLoopSuppressed() || rafId) return;
    lastStepMs = 0;
    lastRenderMs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function loop(ts) {
    if (isLoopSuppressed()) {
      rafId = 0;
      lastStepMs = 0;
      lastRenderMs = 0;
      return;
    }
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if (
      lastRenderMs &&
      power &&
      typeof power.shouldRenderFrame === 'function' &&
      !power.shouldRenderFrame(ts, lastRenderMs)
    ) {
      rafId = requestAnimationFrame(loop);
      return;
    }

    const dt = lastStepMs ? clamp((ts - lastStepMs) / 1000, 0.001, 0.055) : 1 / 60;
    lastStepMs = ts;
    lastRenderMs = ts;

    update(dt);
    if (destroyed || completed) {
      rafId = 0;
      return;
    }
    render(dt);
    rafId = requestAnimationFrame(loop);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener(
      'visibilitychange',
      () => {
        if (isLoopSuppressed()) stopLoop();
        else ensureLoop();
      },
      { signal: abortCtrl.signal }
    );
  }
  const unsubPower =
    typeof window !== 'undefined' && typeof window.__shPower?.subscribe === 'function'
      ? window.__shPower.subscribe(() => {
          if (isLoopSuppressed()) stopLoop();
          else ensureLoop();
        })
      : null;

  coop.connect();
  emitProgress();
  ensureLoop();

  function finishEarly() {
    if (destroyed || completed) return;
    finishAndReport();
  }

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      if (typeof unsubPower === 'function') {
        try {
          unsubPower();
        } catch {
          // Ignore
        }
      }
      abortCtrl.abort();
      coop.destroy();
      tableBackdrop?.destroy?.();
      tableBackdrop = null;
      teaParticles.clear();
      teaPopups.length = 0;
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    pause() {
      if (destroyed || completed || manualPaused) return;
      manualPaused = true;
      stopLoop();
    },
    resume() {
      if (destroyed || completed || !manualPaused) return;
      manualPaused = false;
      ensureLoop();
    },
    finishEarly,
    finishNow: finishEarly,
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}

// ============================================================================
// MINI-GAME 2: HONEST PLUSHIE CLAW MACHINE (startPlushieClawGame)
// ============================================================================

export function startPlushieClawGame(canvas, callbacks = {}, coopOption = null) {
  ensureExtraSprites('claw');

  const ctx = canvas.getContext('2d');
  const dprCache = { dpr: 0, w: 0, h: 0 };
  syncCanvasDpr(canvas, ctx, LOGICAL_W, LOGICAL_H, dprCache);

  const audio = createAudioHelper(callbacks);
  const onProgress = typeof callbacks.onProgress === 'function' ? callbacks.onProgress : null;
  const onStatus = typeof callbacks.onStatus === 'function' ? callbacks.onStatus : null;
  const onComplete = typeof callbacks.onComplete === 'function' ? callbacks.onComplete : null;
  const resolvedCoop = resolveCoopOption(callbacks, coopOption);
  const rng = createSeededRng(resolvedCoop?.seed);

  const validPlushIdSet = new Set(PLUSHIE_CATALOG.map((p) => p.id));
  const ownedSet = new Set(
    (Array.isArray(callbacks.ownedPlushies) ? callbacks.ownedPlushies : []).filter((id) =>
      validPlushIdSet.has(id)
    )
  );

  const clawJuice = createJuiceState();
  const clawFever = createFeverState();
  const clawParticles = createParticlePool(180);
  const clawPopups = [];

  // Arcade cabinet geometry (340x400 logical)
  const GLASS = { x: 18, y: 50, w: 304, h: 264 }; // 50..314
  const RAIL_Y = 72;
  const CHUTE_LEFT = 22;
  const DIVIDER_X = 92;
  const DIVIDER_TOP = 206;
  const PIT_LEFT = 96;
  const PIT_RIGHT = 318;
  const FLOOR_Y = 310;
  const CHUTE_DROP_X = 56;
  const TROLLEY_MIN_X = PIT_LEFT + 12; // 108
  const TROLLEY_MAX_X = PIT_RIGHT - 14; // 304
  const TROLLEY_HOME_X = 180;
  const CLAW_REST_LEN = 26;
  const STOP_GRAB_OFFSET_Y = 8; // Unified tipY + 8 for both drop-stop and grab check!
  const SWEET_SPOT_RATIO = 0.36;

  // Console button rects (y: 324..390)
  const BTN_LEFT = { x: 14, y: 332, w: 48, h: 50 };
  const BTN_RIGHT = { x: 68, y: 332, w: 48, h: 50 };
  const BTN_DROP = { x: 124, y: 326, w: 108, h: 58 };
  const BTN_NUDGE = { x: 240, y: 332, w: 86, h: 50 };

  // Co-Op Spotter console rects
  const BTN_SPOT_NUDGE = { x: 18, y: 330, w: 138, h: 52 };
  const BTN_SPOT_MAGNET = { x: 184, y: 330, w: 138, h: 52 };
  const ROLE_SWAP_PILL = { x: 238, y: 17, w: 82, h: 23 };

  const BASE_TOKENS = 5;

  let cabinetBackdrop = null;
  let glassForeground = null;
  let destroyed = false;
  let completed = false;
  let manualPaused = false;
  let contentSkipped = false;
  let rafId = 0;
  let lastStepMs = 0;
  let lastRenderMs = 0;
  let accumulator = 0;
  let elapsed = 0;
  let inHitstopFrame = false;

  // 'aim' | 'drop' | 'close' | 'lift' | 'carry' | 'release' | 'return' | 'finishing' | 'done'
  let phase = 'aim';
  let maxTokensThisRound = BASE_TOKENS;
  let tokensLeft = BASE_TOKENS;
  let grabsTaken = 0;
  let missStreak = 0;
  let nudgeCharges = 2;
  let magnetPulseCharges = 3; // Co-Op Spotter charges
  let stabilizeCharges = 1; // Solo 1-charge Stabilize Pulse during lift wobble!
  let sweetSpotHits = 0;
  let winStreak = 0;
  let bestCombo = 0;
  let coopRescues = 0;
  let capsulesWon = 0;
  let bonusTokenGranted = false;
  let score = 0;
  let feverBonusScore = 0;

  const plushiesWon = [];
  const newPlushieIds = [];
  let chuteCelebrateTimer = 0;
  let magnetPulseFxTimer = 0;
  let phaseTimer = 0;
  let finishTimer = 0;

  // Claw gantry, damped spring stretch & pendulum state
  let trolleyX = TROLLEY_HOME_X;
  let trolleyVx = 0;
  let glideNudgeTargetX = null;
  let cableLen = CLAW_REST_LEN;
  let cableStretch = 0;
  let cableStretchVel = 0;
  let clawAngle = 0;
  let clawOmega = 0;
  let prongOpen = 1;
  let grabState = null;

  // Active directional inputs (separate keyLeft/keyRight fixes opposite-key keyup freeze!)
  let keyLeft = false;
  let keyRight = false;
  let btnDir = 0;
  let moveDir = 0;
  let draggingAim = false;
  let dragPointerId = null;
  let dragStartPt = null;
  let dragAimTargetX = TROLLEY_HOME_X;

  // Co-Op state (Scooper + Spotter)
  let myRole = 'scooper';
  let targetRing = null;
  let lastAimSyncAt = 0;
  let lastSentAimX = -999;

  const chuteDrops = [];
  let banner = null;

  const abortCtrl = new AbortController();

  function syncMoveDir() {
    moveDir = btnDir !== 0 ? btnDir : (keyRight ? 1 : 0) - (keyLeft ? 1 : 0);
  }

  function addScoredPoints(rawPts) {
    const mult = getFeverMultiplier(clawFever);
    const totalPts = Math.round(rawPts * mult);
    score += totalPts;
    if (mult > 1) {
      feverBonusScore += Math.max(0, totalPts - Math.round(rawPts));
    }
    return totalPts;
  }

  // ---- Staggered 2x4 Plushie + 1 Mystery Capsule Pit Spawn (Zero Frame-1 Overlap) ----

  let bodies = [];
  let nextBodyId = 1;

  function deterministicShuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildInitialPlushies() {
    bodies = [];
    nextBodyId = 1;

    const allOwnedAlready = ownedSet.size >= PLUSHIE_CATALOG.length;
    const shuffled = deterministicShuffle(PLUSHIE_CATALOG);
    const unowned = shuffled.filter((p) => !ownedSet.has(p.id));
    const owned = shuffled.filter((p) => ownedSet.has(p.id));

    // Select 4 top-row plushies (prioritizing unowned!) and 4 bottom-row plushies
    const topDefs = [];
    const bottomDefs = [];
    for (const p of unowned) {
      if (topDefs.length < 4) topDefs.push(p);
      else if (bottomDefs.length < 4) bottomDefs.push(p);
    }
    for (const p of owned) {
      if (topDefs.length < 4) topDefs.push(p);
      else if (bottomDefs.length < 4) bottomDefs.push(p);
    }
    while (topDefs.length < 4 && shuffled.length > 0) {
      topDefs.push(shuffled[topDefs.length % shuffled.length]);
    }
    while (bottomDefs.length < 4 && shuffled.length > 0) {
      bottomDefs.push(shuffled[(bottomDefs.length + 2) % shuffled.length]);
    }

    // Bottom row (4 items across 222px pit: x = 121, 178, 235, 292 -> 57px spacing > 46px)
    const bottomXs = [121, 178, 235, 292];
    for (let col = 0; col < 4; col++) {
      const def = bottomDefs[col];
      const isShiny = allOwnedAlready && col === 1;
      bodies.push({
        id: nextBodyId++,
        kind: 'plushie',
        plushieId: def.id,
        name: def.name,
        rarity: def.rarity,
        winPoints: def.winPoints + (isShiny ? 65 : 0),
        primary: def.primary,
        accent: def.accent,
        r: def.r,
        isNew: !ownedSet.has(def.id),
        isShiny,
        x: clamp(bottomXs[col] + (rng() - 0.5) * 4, PIT_LEFT + def.r + 3, PIT_RIGHT - def.r - 3),
        y: FLOOR_Y - def.r - 2,
        vx: (rng() - 0.5) * 6,
        vy: 0,
        angle: (rng() - 0.5) * 0.2,
        omega: 0,
        scaleX: 1,
        scaleY: 1,
        grabbed: false,
      });
    }

    // Top staggered row (4 items: unowned right on top! x = 128, 182, 236, 290, y ~ 238..244)
    const topXs = [128, 182, 236, 290];
    for (let col = 0; col < 4; col++) {
      const def = topDefs[col];
      const isShiny = allOwnedAlready && col === 2;
      bodies.push({
        id: nextBodyId++,
        kind: 'plushie',
        plushieId: def.id,
        name: def.name,
        rarity: def.rarity,
        winPoints: def.winPoints + (isShiny ? 65 : 0),
        primary: def.primary,
        accent: def.accent,
        r: def.r,
        isNew: !ownedSet.has(def.id),
        isShiny,
        x: clamp(topXs[col] + (rng() - 0.5) * 4, PIT_LEFT + def.r + 3, PIT_RIGHT - def.r - 3),
        y: FLOOR_Y - 66 - (col % 2) * 6,
        vx: (rng() - 0.5) * 6,
        vy: 0,
        angle: (rng() - 0.5) * 0.22,
        omega: 0,
        scaleX: 1,
        scaleY: 1,
        grabbed: false,
      });
    }

    // 1 Mystery Gacha Capsule nestled cleanly in an upper saddle (y = 194, r = 18 -> zero overlap!)
    const capSaddleX = 155 + Math.floor(rng() * 2) * 54;
    bodies.push({
      id: nextBodyId++,
      kind: 'capsule',
      plushieId: 'mystery_capsule',
      name: 'Mystery Capsule',
      rarity: 'rare',
      winPoints: 165,
      primary: '#F27996',
      accent: '#FFE37A',
      r: 18,
      isNew: false,
      isShiny: false,
      x: capSaddleX,
      y: FLOOR_Y - 116,
      vx: (rng() - 0.5) * 4,
      vy: 0,
      angle: (rng() - 0.5) * 0.16,
      omega: 0,
      scaleX: 1,
      scaleY: 1,
      grabbed: false,
    });
  }

  function serializeBodies() {
    return bodies.map((b) => ({
      id: b.id,
      kind: b.kind,
      plushieId: b.plushieId,
      name: b.name,
      rarity: b.rarity,
      winPoints: b.winPoints,
      primary: b.primary,
      accent: b.accent,
      r: b.r,
      isNew: b.isNew,
      isShiny: b.isShiny,
      x: Math.round(b.x * 10) / 10,
      y: Math.round(b.y * 10) / 10,
      vx: Math.round(b.vx * 10) / 10,
      vy: Math.round(b.vy * 10) / 10,
      angle: Math.round(b.angle * 100) / 100,
      grabbed: Boolean(b.grabbed),
    }));
  }

  function applySerializedBodies(list) {
    if (!Array.isArray(list)) return;
    const byId = new Map(bodies.map((b) => [b.id, b]));
    const next = [];
    for (const item of list) {
      const existing = byId.get(item.id);
      if (existing) {
        existing.x = Number(item.x) || existing.x;
        existing.y = Number(item.y) || existing.y;
        existing.vx = Number(item.vx) || 0;
        existing.vy = Number(item.vy) || 0;
        existing.angle = Number(item.angle) || 0;
        existing.grabbed = Boolean(item.grabbed);
        existing.isNew = !ownedSet.has(existing.plushieId) && existing.kind === 'plushie';
        next.push(existing);
      } else {
        next.push({
          ...item,
          omega: 0,
          scaleX: 1,
          scaleY: 1,
        });
      }
    }
    bodies = next;
  }

  function isGoldenMagnetActive() {
    return missStreak >= 2;
  }

  function getClawTipPos() {
    const pivotX = trolleyX;
    const pivotY = RAIL_Y + 8;
    const effLen = cableLen + cableStretch + 18;
    const tipX = pivotX + Math.sin(clawAngle) * effLen;
    const tipY = pivotY + Math.cos(clawAngle) * effLen;
    return { pivotX, pivotY, tipX, tipY };
  }

  function findAimTargetUnderX(aimX) {
    let best = null;
    let bestMetric = Infinity;
    for (const b of bodies) {
      if (b.grabbed) continue;
      const dx = Math.abs(aimX - b.x);
      if (dx <= b.r * 1.16) {
        const metric = b.y + dx * 1.15;
        if (metric < bestMetric) {
          bestMetric = metric;
          best = { body: b, dx, isSweetSpot: dx <= SWEET_SPOT_RATIO * b.r };
        }
      }
    }
    return best;
  }

  function showBanner(text, bg = '#FFF7DE', color = INK) {
    banner = { text, bg, color, age: 0, life: 2.0 };
  }

  function emitAimThrottled(force = false) {
    if (!coop.enabled || myRole !== 'scooper') return;
    const now = nowMs();
    if (!force && (now - lastAimSyncAt < 60 || Math.abs(trolleyX - lastSentAimX) < 2.5)) return;
    lastAimSyncAt = now;
    lastSentAimX = trolleyX;
    coop.send('claw_aim', { x: Math.round(trolleyX * 10) / 10 });
  }

  function emitProgress() {
    if (destroyed) return;
    const magnetTxt = isGoldenMagnetActive() ? '100% MAGNET!' : `Magnet ${missStreak}/2`;
    const payload = {
      score,
      tokensLeft,
      plushiesWon: plushiesWon.length,
      canCollectEarly: plushiesWon.length >= 1 || capsulesWon >= 1 || grabsTaken >= 2,
      statusText: `Tokens: ${tokensLeft} | Won: ${plushiesWon.length} | ${score} pts`,
      hintText:
        coop.enabled && myRole === 'spotter'
          ? 'Spotter: Tap pit for Target Ring, Nudge, or Magnet Rescue!'
          : phase === 'lift' && grabState?.quality === 'wobble' && !grabState.rescued && !coop.enabled && stabilizeCharges > 0
            ? 'WOBBLE! Tap STABILIZE right now to tighten grip!'
            : isGoldenMagnetActive()
              ? `${magnetTxt} Drop anywhere near a plushie!`
              : 'Steer crane & center the mint spotlight for Sweet Spot!',
    };
    try {
      if (onProgress) onProgress(payload);
      else if (onStatus) onStatus(payload);
    } catch {
      // Ignore host callback error
    }
  }

  function scheduleFinishAfterDelay() {
    if (phase === 'finishing' || phase === 'done') return;
    phase = 'finishing';
    finishTimer = 0.75;
    emitProgress();
  }

  function triggerNudgePile(fromRemote = false, remoteBodies = null) {
    if (phase === 'done' || phase === 'finishing') return false;
    if (!fromRemote) {
      if (nudgeCharges <= 0) {
        audio.play('woodClick');
        showBanner('No nudges left this round!', '#FFF3DF', INK);
        return false;
      }
      nudgeCharges -= 1;
    }

    triggerShake(clawJuice, 5.5, 0.24);
    playCozyHaptic('nudge');
    audio.play('paper');
    audio.play('pop');

    if (fromRemote && Array.isArray(remoteBodies)) {
      applySerializedBodies(remoteBodies);
    } else {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (b.grabbed) continue;
        const dir = i % 2 === 0 ? 1 : -1;
        b.vx += dir * (66 + rng() * 58);
        b.vy -= 118 + rng() * 68;
        b.omega += dir * (2.8 + rng() * 3.2);
        b.scaleX = 1.14;
        b.scaleY = 0.87;
      }
    }

    if (fromRemote) {
      showBanner(`${coop.partnerName} nudged the plushie pile!`, '#FFF7DE', INK);
    } else {
      spawnPopup(clawPopups, 206, 188, 'Pile Nudged!', '#7B4A1D', {
        bg: '#FFF5D8',
        fontSize: 11,
        life: 0.95,
      });
      if (coop.enabled) {
        coop.send('claw_nudge', { bodies: serializeBodies() });
      }
    }
    return true;
  }

  function triggerStabilizeOrMagnetPulse(fromRemote = false) {
    if (phase === 'done' || phase === 'finishing') return false;
    const isSoloStabilize = !coop.enabled && !fromRemote;

    if (!fromRemote) {
      if (isSoloStabilize) {
        if (stabilizeCharges <= 0) {
          audio.play('woodClick');
          return false;
        }
        stabilizeCharges -= 1;
      } else {
        if (magnetPulseCharges <= 0) {
          audio.play('woodClick');
          showBanner('Magnet Pulse recharges next round!', '#FFF4E0', INK);
          return false;
        }
        magnetPulseCharges -= 1;
      }
    }

    magnetPulseFxTimer = 0.8;
    playCozyHaptic('merge');

    if (grabState && grabState.body) {
      if (grabState.quality === 'wobble' && !grabState.rescued) {
        grabState.rescued = true;
        grabState.quality = 'magnet';
        grabState.slipAtProgress = 99;
        if (coop.enabled) coopRescues += 1;

        const feverHit = addFeverCharge(clawFever, 28);
        const pts = addScoredPoints(75);
        triggerHitstop(clawJuice, 26);
        const { tipX, tipY } = getClawTipPos();
        clawParticles.spawnBurst(tipX, tipY + 12, 16, ['#FFE37A', '#78B56A', '#F49EA8', CREAM]);
        audio.play(feverHit ? 'feverStart' : 'perfectHit');

        if (isSoloStabilize) {
          spawnPopup(clawPopups, tipX, Math.max(92, tipY - 12), `GRIP SAVED! +${pts}`, '#276632', {
            bg: '#E7F9E5',
            fontSize: 11.5,
            life: 1.1,
          });
        } else {
          showBanner(
            `${fromRemote ? coop.partnerName : 'Spotter'} rescued grip! +${pts}`,
            '#E7F9E5',
            '#276632'
          );
        }
      } else {
        grabState.quality = 'magnet';
        grabState.slipAtProgress = 99;
        audio.play('comboStep', 5);
        showBanner('Magnet Pulse locked the claw!', '#FFF7D4', '#7C4B18');
      }
    } else {
      audio.play('comboStep', 4);
      const focusX = targetRing ? targetRing.x : trolleyX;
      for (const b of bodies) {
        if (b.grabbed) continue;
        const dx = focusX - b.x;
        if (Math.abs(dx) < 92) {
          b.vx += clamp(dx * 1.35, -68, 68);
          b.vy -= 52;
        }
      }
      showBanner(
        `${fromRemote ? coop.partnerName : 'Spotter'} pulsed Golden Magnet!`,
        '#FFF7D4',
        '#7C4B18'
      );
    }

    if (!fromRemote && coop.enabled) {
      coop.send('claw_magnet_pulse', { score });
    }
    emitProgress();
    return true;
  }

  function placeTargetRing(x, y, fromRemote = false) {
    const rx = clamp(x, PIT_LEFT + 14, PIT_RIGHT - 14);
    const ry = clamp(y, 128, FLOOR_Y - 14);
    targetRing = { x: rx, y: ry, age: 0, life: 6.0 };
    audio.play('pop');
    clawParticles.spawn(rx, ry, { shape: 'ring', color: '#53B7E8', size: 7, life: 0.45, gravity: 0, speed: 0 });
    if (!fromRemote && coop.enabled) {
      coop.send('claw_target_ring', { x: rx, y: ry });
    }
  }

  function startClawDrop(fromRemote = false) {
    if (phase !== 'aim' || tokensLeft <= 0) return false;
    glideNudgeTargetX = null;
    draggingAim = false;
    phase = 'drop';
    phaseTimer = 0;
    prongOpen = 1;
    grabState = null;
    audio.play('woodClick');
    playCozyHaptic('tap');

    if (!fromRemote && coop.enabled) {
      coop.send('claw_drop', { x: Math.round(trolleyX * 10) / 10 });
    }
    emitProgress();
    return true;
  }

  function nudgeAdjacentOnClose(tipX, tipY, grabbedId) {
    for (const b of bodies) {
      if (b.id === grabbedId || b.grabbed) continue;
      const dist = Math.hypot(b.x - tipX, b.y - (tipY + STOP_GRAB_OFFSET_Y));
      if (dist < b.r + 24) {
        const pushDir = b.x >= tipX ? 1 : -1;
        b.vx += pushDir * 34;
        b.omega += pushDir * 1.4;
      }
    }
  }

  function evaluateClawGrab() {
    const { tipX, tipY } = getClawTipPos();
    const grabY = tipY + STOP_GRAB_OFFSET_Y;
    const magnetOn = isGoldenMagnetActive();

    let best = null;
    let bestDist = Infinity;
    for (const b of bodies) {
      if (b.grabbed) continue;
      const dist = Math.hypot(tipX - b.x, grabY - b.y);
      const reach = magnetOn ? b.r * 2.2 : b.r + 9;
      if (dist <= reach && dist < bestDist) {
        bestDist = dist;
        best = b;
      }
    }

    // Case A: Empty Air-Swing -> 100% Free Token Refund!
    if (!best) {
      audio.play('paper');
      spawnPopup(clawPopups, tipX, Math.max(115, tipY - 14), 'Air Swing! Free Refund', '#28567A', {
        bg: '#EEF7FF',
        fontSize: 10.5,
        life: 1.0,
      });
      grabState = {
        body: null,
        quality: 'air',
        startCableLen: cableLen,
        slipAtProgress: 99,
        rescued: false,
      };
      return;
    }

    tokensLeft = Math.max(0, tokensLeft - 1);
    grabsTaken += 1;
    const dx = Math.abs(tipX - best.x);

    // Case B: Golden Magnet Guarantee (after 2 misses)
    if (magnetOn) {
      best.grabbed = true;
      missStreak = 0;
      nudgeAdjacentOnClose(tipX, tipY, best.id);
      const feverHit = addFeverCharge(clawFever, 40);
      playCozyHaptic('fever');
      clawParticles.spawnBurst(best.x, best.y, 14, ['#FFE37A', '#78B56A', CREAM]);
      grabState = {
        body: best,
        quality: 'magnet',
        startCableLen: Math.max(CLAW_REST_LEN + 30, cableLen),
        slipAtProgress: 99,
        rescued: true,
      };
      audio.play(feverHit ? 'feverStart' : 'perfectHit');
      spawnPopup(clawPopups, best.x, best.y - 22, '100% MAGNET LOCK!', '#824B12', {
        bg: '#FFF5C2',
        fontSize: 11,
        life: 1.05,
      });
      return;
    }

    // Case C: Centered Sweet-Spot Hold (<= 0.36 * r -> 100% snug hold + bonus points!)
    if (dx <= SWEET_SPOT_RATIO * best.r) {
      best.grabbed = true;
      missStreak = 0;
      sweetSpotHits += 1;
      nudgeAdjacentOnClose(tipX, tipY, best.id);
      const feverHit = addFeverCharge(clawFever, 36);
      const pts = addScoredPoints(55);
      triggerHitstop(clawJuice, 28);
      playCozyHaptic(feverHit ? 'fever' : 'merge');
      clawParticles.spawnBurst(best.x, best.y, 12, ['#FFE37A', '#78B56A', '#F7A8B2']);
      grabState = {
        body: best,
        quality: 'solid',
        startCableLen: Math.max(CLAW_REST_LEN + 30, cableLen),
        slipAtProgress: 99,
        rescued: false,
      };
      audio.play(feverHit ? 'feverStart' : 'perfectHit');
      spawnPopup(clawPopups, best.x, best.y - 22, `Sweet Spot! +${pts}`, '#276632', {
        bg: '#E7F9E5',
        fontSize: 11,
        life: 1.05,
      });
      return;
    }

    // Case D: Off-Center Wobble Grab (height-scaled suspense!)
    if (dx <= 0.94 * best.r) {
      best.grabbed = true;
      nudgeAdjacentOnClose(tipX, tipY, best.id);
      const offsetNorm = clamp((dx - SWEET_SPOT_RATIO * best.r) / (0.58 * best.r), 0, 1);
      const willSlip = offsetNorm > 0.36 && rng() < 0.42 + offsetNorm * 0.5;
      const slipAtProgress = willSlip ? clamp(0.42 + rng() * 0.32, 0.42, 0.76) : 99;
      grabState = {
        body: best,
        quality: 'wobble',
        startCableLen: Math.max(CLAW_REST_LEN + 30, cableLen),
        slipAtProgress,
        rescued: false,
      };
      audio.play('pop');
      const hintCue = coop.enabled
        ? 'Wobble! Pulse Magnet!'
        : stabilizeCharges > 0
          ? 'Wobble! Tap Stabilize!'
          : 'Wobble Grab!';
      spawnPopup(clawPopups, best.x, best.y - 22, hintCue, '#8A511D', {
        bg: '#FFF3D8',
        fontSize: 10.5,
        life: 1.05,
      });
      return;
    }

    // Case E: Glancing edge graze
    const pushDir = best.x >= tipX ? 1 : -1;
    best.vx += pushDir * 82;
    best.vy -= 66;
    best.omega += pushDir * 3.8;
    missStreak += 1;
    winStreak = 0;
    audio.play('missBuzz');
    spawnPopup(
      clawPopups,
      best.x,
      best.y - 22,
      isGoldenMagnetActive() ? 'Next: 100% MAGNET!' : `Graze! Magnet ${missStreak}/2`,
      isGoldenMagnetActive() ? '#824B12' : INK,
      { bg: isGoldenMagnetActive() ? '#FFF5C2' : '#FFF4E0', fontSize: 10.5, life: 1.0 }
    );
    grabState = {
      body: null,
      quality: 'graze',
      startCableLen: cableLen,
      slipAtProgress: 99,
      rescued: false,
    };
  }

  function processChuteWin(won, fromRemote = false, remotePayload = null) {
    bodies = bodies.filter((item) => item.id !== won.id);
    winStreak += 1;
    if (winStreak > bestCombo) bestCombo = winStreak;
    chuteCelebrateTimer = 1.1;

    if (chuteDrops.length >= 8) chuteDrops.shift();
    chuteDrops.push({
      plushieId: won.plushieId,
      x: CHUTE_DROP_X,
      y: won.y,
      vy: 42,
      r: won.r,
      age: 0,
    });

    if (won.kind === 'capsule') {
      capsulesWon += 1;
      const feverHit = addFeverCharge(clawFever, 40);
      if (feverHit && !coop.enabled && stabilizeCharges < 2) {
        stabilizeCharges += 1;
      }
      if (!bonusTokenGranted) {
        bonusTokenGranted = true;
        tokensLeft += 1;
        maxTokensThisRound = Math.max(maxTokensThisRound, tokensLeft);
      }
      const pts = fromRemote && Number.isFinite(remotePayload?.score)
        ? Math.max(0, remotePayload.score - score)
        : addScoredPoints(165);
      if (fromRemote && Number.isFinite(remotePayload?.score)) {
        score = remotePayload.score;
        if (Number.isFinite(remotePayload.tokensLeft)) tokensLeft = remotePayload.tokensLeft;
      }

      triggerHitstop(clawJuice, 30);
      triggerShake(clawJuice, 4.0, 0.18);
      playCozyHaptic('celebrate');
      audio.play(feverHit ? 'feverStart' : 'celebrate');
      clawParticles.spawnBurst(CHUTE_DROP_X, 232, 20, ['#FFE37A', '#F27996', '#9EDAC4', CREAM]);
      spawnPopup(
        clawPopups,
        CHUTE_DROP_X + 66,
        166,
        `CAPSULE! +${pts} & +1 Token!`,
        '#7C3B10',
        { bg: '#FFE588', fontSize: 11, life: 1.25 }
      );
    } else {
      const isNewDiscovery = !ownedSet.has(won.plushieId);
      ownedSet.add(won.plushieId);
      plushiesWon.push(won.plushieId);
      if (isNewDiscovery) {
        newPlushieIds.push(won.plushieId);
      }
      for (const rem of bodies) {
        if (rem.plushieId === won.plushieId) rem.isNew = false;
      }

      const feverHit = addFeverCharge(clawFever, isNewDiscovery ? 36 : 26);
      if (feverHit && !coop.enabled && stabilizeCharges < 2) {
        stabilizeCharges += 1;
      }
      const rawWinPts = (won.winPoints || 175) + (isNewDiscovery ? 35 : 0) + (winStreak >= 2 ? (winStreak - 1) * 20 : 0);
      const pts = fromRemote && Number.isFinite(remotePayload?.score)
        ? Math.max(0, remotePayload.score - score)
        : addScoredPoints(rawWinPts);
      if (fromRemote && Number.isFinite(remotePayload?.score)) {
        score = remotePayload.score;
      }

      triggerHitstop(clawJuice, 32);
      triggerShake(clawJuice, 3.8, 0.18);
      playCozyHaptic('win');
      audio.play(feverHit ? 'feverStart' : 'celebrate');
      if (winStreak >= 2) audio.play('comboStep', Math.min(8, winStreak + 2));

      clawParticles.spawnBurst(CHUTE_DROP_X, 236, 20, [
        won.primary || '#FFE37A',
        won.accent || '#F49EA8',
        '#FFE37A',
        CREAM,
      ]);
      spawnPopup(
        clawPopups,
        CHUTE_DROP_X + 64,
        168,
        isNewDiscovery ? `NEW! ${won.name} +${pts}` : `${won.name}! +${pts}`,
        isNewDiscovery ? '#824B12' : '#276632',
        { bg: isNewDiscovery ? '#FFF5C2' : '#EBF9E5', fontSize: 11, life: 1.25 }
      );
    }

    if (!fromRemote && coop.enabled) {
      coop.send('claw_win', {
        bodyId: won.id,
        plushieId: won.plushieId,
        isCapsule: won.kind === 'capsule',
        score,
        tokensLeft,
        capsulesWon,
      });
    }
    emitProgress();
  }

  function finishAndReport() {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';
    stopLoop();

    const uniqueWon = [...new Set(plushiesWon)];
    const uniqueNew = [...new Set(newPlushieIds)];
    const primaryId = uniqueNew[0] || uniqueWon[0] || null;
    const primaryDef = primaryId ? PLUSHIE_CATALOG.find((p) => p.id === primaryId) : null;

    // 0 plushies and 0 capsules won ALWAYS yields 0 stars; numeric score graded on [180, 460, 820]
    const totalPrizes = plushiesWon.length + capsulesWon;
    const stars = totalPrizes === 0 ? 0 : gradeStars(score, CLAW_STAR_THRESHOLDS);
    const feverCount = Number(clawFever.feverCount ?? clawFever.triggeredCount ?? 0);
    const hadFever = Boolean(clawFever.hadFever || feverCount > 0);

    // Pure solo coin payout (NEVER pre-multiplies 1.4x and NEVER bakes harmonyBonus into coins!)
    const baseCoins = clamp(
      14 + plushiesWon.length * 11 + uniqueNew.length * 6 + capsulesWon * 8,
      14,
      78
    );
    const feverBonusCoins =
      hadFever || feverBonusScore > 0
        ? clamp(Math.round(feverBonusScore / 45) + feverCount * 4, 2, 20)
        : 0;
    const coins = baseCoins + feverBonusCoins;
    const harmonyBonus = coop.enabled
      ? Math.min(18, 4 + coopRescues * 6 + plushiesWon.length * 2)
      : 0;

    const materials = {
      berries: uniqueNew.length > 0 ? 2 : capsulesWon > 0 ? 1 : 0,
      yarn: Math.max(1, plushiesWon.length + capsulesWon),
      oak: plushiesWon.length >= 2 ? 1 : 0,
    };

    const title = primaryDef
      ? `Scooped ${primaryDef.name}!`
      : capsulesWon > 0
        ? 'Scooped a Mystery Capsule!'
        : 'Plushie Claw Session Complete!';
    const summary =
      plushiesWon.length > 0
        ? `Won ${plushiesWon.length} Plushie${plushiesWon.length === 1 ? '' : 's'} (${uniqueNew.length} New!)${capsulesWon > 0 ? ' + Capsule' : ''} | Score ${score}`
        : capsulesWon > 0
          ? `Opened Mystery Capsule! | Score ${score}`
          : `Practiced claw aims! | Score ${score}`;

    try {
      onComplete?.({
        gameId: 'plushieClaw',
        title,
        headline: title,
        summary,
        score,
        stars,
        coins,
        baseCoins,
        feverBonusCoins,
        harmonyBonus,
        materials,
        berries: materials.berries,
        yarn: materials.yarn,
        oak: materials.oak,
        bestCombo: Math.max(1, bestCombo),
        hadFever,
        feverCount,
        plushieWonId: primaryId,
        plushiesWon: [...plushiesWon],
        newPlushieIds: uniqueNew,
      });
    } catch {
      // Ignore host callback error
    }
  }

  // Co-Op Bridge (Scooper-authoritative drop/grab/slip/win + explicit role swap)
  const coop = createCoopBridge('plushieClaw', callbacks, coopOption, (pkt) => {
    if (destroyed || phase === 'done') return;
    switch (pkt.type) {
      case 'claw_sync_req':
        if (myRole === 'scooper') {
          coop.send('claw_sync_pit', { bodies: serializeBodies() });
        }
        break;

      case 'claw_sync_pit':
        if (myRole === 'spotter' && Array.isArray(pkt.bodies)) {
          applySerializedBodies(pkt.bodies);
        }
        break;

      case 'claw_aim':
        if (myRole === 'spotter' && Number.isFinite(pkt.x) && phase === 'aim') {
          trolleyX = clamp(pkt.x, TROLLEY_MIN_X, TROLLEY_MAX_X);
        }
        break;

      case 'claw_drop':
        if (Number.isFinite(pkt.x)) {
          trolleyX = clamp(pkt.x, TROLLEY_MIN_X, TROLLEY_MAX_X);
        }
        startClawDrop(true);
        break;

      case 'claw_grab_result':
        if (myRole === 'spotter') {
          if (Array.isArray(pkt.bodies)) applySerializedBodies(pkt.bodies);
          if (Number.isFinite(pkt.tokensLeft)) tokensLeft = pkt.tokensLeft;
          if (Number.isFinite(pkt.grabsTaken)) grabsTaken = pkt.grabsTaken;
          if (Number.isFinite(pkt.missStreak)) missStreak = pkt.missStreak;
          if (Number.isFinite(pkt.score)) score = pkt.score;
          const grabbedBody =
            pkt.grabbedId !== null ? bodies.find((b) => b.id === pkt.grabbedId) || null : null;
          for (const b of bodies) b.grabbed = Boolean(grabbedBody && b.id === grabbedBody.id);
          grabState = {
            body: grabbedBody,
            quality: pkt.quality || 'air',
            startCableLen: Number(pkt.startCableLen) || Math.max(CLAW_REST_LEN + 30, cableLen),
            slipAtProgress: Number.isFinite(pkt.slipAtProgress) ? pkt.slipAtProgress : 99,
            rescued: pkt.quality === 'magnet',
          };
          if (phase === 'drop') {
            phase = 'close';
            phaseTimer = 0;
          }
          emitProgress();
        }
        break;

      case 'claw_slip':
        if (myRole === 'spotter') {
          const slipped = bodies.find((b) => b.id === pkt.bodyId) || grabState?.body;
          if (slipped) {
            slipped.grabbed = false;
            slipped.vx = Number(pkt.vx) || 0;
            slipped.vy = Number(pkt.vy) || 20;
            slipped.omega = Number(pkt.omega) || 0;
          }
          if (grabState) grabState.body = null;
          if (Number.isFinite(pkt.missStreak)) missStreak = pkt.missStreak;
          winStreak = 0;
          audio.play('missBuzz');
          emitProgress();
        }
        break;

      case 'claw_win':
        if (myRole === 'spotter') {
          const won =
            bodies.find((b) => b.id === pkt.bodyId) ||
            grabState?.body ||
            { id: pkt.bodyId, kind: pkt.isCapsule ? 'capsule' : 'plushie', plushieId: pkt.plushieId, name: 'Prize', r: 21, y: 120 };
          if (grabState) grabState.body = null;
          processChuteWin(won, true, pkt);
        }
        break;

      case 'claw_target_ring':
        if (Number.isFinite(pkt.x) && Number.isFinite(pkt.y)) {
          placeTargetRing(pkt.x, pkt.y, true);
        }
        break;

      case 'claw_nudge':
        triggerNudgePile(true, pkt.bodies);
        break;

      case 'claw_magnet_pulse':
        triggerStabilizeOrMagnetPulse(true);
        break;

      case 'claw_swap_role': {
        const nextRole =
          pkt.partnerNewRole === 'scooper' || pkt.partnerNewRole === 'spotter'
            ? pkt.partnerNewRole
            : pkt.senderNewRole === 'scooper'
              ? 'spotter'
              : 'scooper';
        myRole = nextRole;
        showBanner(
          `Swapped to ${myRole === 'scooper' ? 'Scooper' : 'Spotter'}!`,
          '#EEF7FF',
          '#28567A'
        );
        emitProgress();
        break;
      }

      default:
        break;
    }
  });

  if (coop.enabled && (coop.role === 'spotter' || coop.role === 'guest')) {
    myRole = 'spotter';
    coop.send('claw_sync_req', {});
  } else {
    myRole = 'scooper';
  }

  buildInitialPlushies();

  // ---- Input Handling ----

  function handlePointerDown(ev) {
    if (destroyed || manualPaused || phase === 'done' || phase === 'finishing') return;
    ev.preventDefault();
    const pt = getLogicalPoint(canvas, ev);

    // Explicit Co-Op Role Swap Pill in marquee header
    if (coop.enabled && pointInRect(pt.x, pt.y, ROLE_SWAP_PILL) && phase === 'aim') {
      const nextMyRole = myRole === 'scooper' ? 'spotter' : 'scooper';
      const partnerNewRole = nextMyRole === 'scooper' ? 'spotter' : 'scooper';
      myRole = nextMyRole;
      audio.play('pop');
      showBanner(`You are now ${myRole === 'scooper' ? 'Scooper' : 'Spotter'}!`, '#EEF7FF', '#28567A');
      coop.send('claw_swap_role', { senderNewRole: nextMyRole, partnerNewRole });
      emitProgress();
      return;
    }

    if (coop.enabled && myRole === 'spotter') {
      if (pointInRect(pt.x, pt.y, BTN_SPOT_NUDGE)) {
        triggerNudgePile(false);
        return;
      }
      if (pointInRect(pt.x, pt.y, BTN_SPOT_MAGNET)) {
        triggerStabilizeOrMagnetPulse(false);
        return;
      }
      if (pointInRect(pt.x, pt.y, GLASS)) {
        placeTargetRing(pt.x, pt.y, false);
        return;
      }
      return;
    }

    // Solo 1-charge Stabilize Pulse during lift wobble!
    const canSoloStabilize =
      !coop.enabled &&
      phase === 'lift' &&
      grabState?.body &&
      grabState.quality === 'wobble' &&
      !grabState.rescued &&
      stabilizeCharges > 0;

    if (canSoloStabilize && (pointInRect(pt.x, pt.y, BTN_DROP) || pointInRect(pt.x, pt.y, GLASS))) {
      triggerStabilizeOrMagnetPulse(false);
      return;
    }

    // Scooper & Solo Console
    if (pointInRect(pt.x, pt.y, BTN_LEFT)) {
      btnDir = -1;
      syncMoveDir();
      glideNudgeTargetX = null;
      audio.play('woodClick');
      return;
    }
    if (pointInRect(pt.x, pt.y, BTN_RIGHT)) {
      btnDir = 1;
      syncMoveDir();
      glideNudgeTargetX = null;
      audio.play('woodClick');
      return;
    }
    if (pointInRect(pt.x, pt.y, BTN_DROP)) {
      startClawDrop(false);
      return;
    }
    if (pointInRect(pt.x, pt.y, BTN_NUDGE)) {
      triggerNudgePile(false);
      return;
    }

    // Skill-based glass steering & tap glide-nudge (zero instant teleport or auto-center cheat!)
    if (pointInRect(pt.x, pt.y, GLASS) && phase === 'aim') {
      draggingAim = true;
      dragPointerId = ev.pointerId;
      dragStartPt = { x: pt.x, y: pt.y, time: nowMs() };
      dragAimTargetX = clamp(pt.x, TROLLEY_MIN_X, TROLLEY_MAX_X);
      glideNudgeTargetX = null;
      try {
        canvas.setPointerCapture?.(ev.pointerId);
      } catch {
        // Ignore
      }
    }
  }

  function handlePointerMove(ev) {
    if (destroyed || manualPaused || !draggingAim || ev.pointerId !== dragPointerId) return;
    if (phase !== 'aim') return;
    const pt = getLogicalPoint(canvas, ev);
    dragAimTargetX = clamp(pt.x, TROLLEY_MIN_X, TROLLEY_MAX_X);
  }

  function handlePointerUp(ev) {
    if (btnDir !== 0) {
      btnDir = 0;
      syncMoveDir();
    }
    if (draggingAim && ev.pointerId === dragPointerId) {
      const pt = getLogicalPoint(canvas, ev);
      const wasQuickTap =
        dragStartPt &&
        nowMs() - dragStartPt.time < 220 &&
        Math.hypot(pt.x - dragStartPt.x, pt.y - dragStartPt.y) < 12;
      draggingAim = false;
      dragPointerId = null;

      if (wasQuickTap && phase === 'aim') {
        // Responsive skill-based 42px glide nudge toward tapped X (never auto-centers plushie!)
        const desired = clamp(pt.x, TROLLEY_MIN_X, TROLLEY_MAX_X);
        const delta = clamp(desired - trolleyX, -44, 44);
        if (Math.abs(delta) > 2) {
          glideNudgeTargetX = clamp(trolleyX + delta, TROLLEY_MIN_X, TROLLEY_MAX_X);
          audio.play('woodClick');
          playCozyHaptic('soft');
        }
      }
      dragStartPt = null;
    }
  }

  function handleKeyDown(ev) {
    if (isKeyboardTargetInput(ev)) return;
    if (destroyed || manualPaused || phase === 'done' || phase === 'finishing') return;
    if (coop.enabled && myRole === 'spotter') {
      if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        triggerStabilizeOrMagnetPulse(false);
      } else if (ev.key === 'n' || ev.key === 'N') {
        triggerNudgePile(false);
      }
      return;
    }
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
      ev.preventDefault();
      keyLeft = true;
      glideNudgeTargetX = null;
      syncMoveDir();
    } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
      ev.preventDefault();
      keyRight = true;
      glideNudgeTargetX = null;
      syncMoveDir();
    } else if (
      ev.key === ' ' ||
      ev.key === 'Enter' ||
      ev.key === 'ArrowDown' ||
      ev.key === 's' ||
      ev.key === 'S'
    ) {
      ev.preventDefault();
      if (
        !coop.enabled &&
        phase === 'lift' &&
        grabState?.body &&
        grabState.quality === 'wobble' &&
        !grabState.rescued &&
        stabilizeCharges > 0
      ) {
        triggerStabilizeOrMagnetPulse(false);
      } else {
        startClawDrop(false);
      }
    } else if (ev.key === 'n' || ev.key === 'N') {
      triggerNudgePile(false);
    }
  }

  function handleKeyUp(ev) {
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
      keyLeft = false;
      syncMoveDir();
    } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
      keyRight = false;
      syncMoveDir();
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  canvas.addEventListener(
    'contentvisibilityautostatechange',
    (ev) => {
      contentSkipped = Boolean(ev.skipped);
      if (isLoopSuppressed()) stopLoop();
      else ensureLoop();
    },
    { signal: abortCtrl.signal }
  );
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('pointercancel', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('keydown', handleKeyDown, { signal: abortCtrl.signal });
    window.addEventListener('keyup', handleKeyUp, { signal: abortCtrl.signal });
    window.addEventListener(
      'blur',
      () => {
        keyLeft = false;
        keyRight = false;
        btnDir = 0;
        syncMoveDir();
        draggingAim = false;
        dragPointerId = null;
      },
      { signal: abortCtrl.signal }
    );
  }

  // ---- Physics & Claw State Machine ----

  function stepPlushiePhysics(dt) {
    const substeps = 4;
    const sdt = dt / substeps;
    const gravity = 560;

    for (let s = 0; s < substeps; s++) {
      for (const b of bodies) {
        if (b.grabbed) continue;
        b.vy += gravity * sdt;
        b.x += b.vx * sdt;
        b.y += b.vy * sdt;
        b.angle += b.omega * sdt;

        b.vx *= Math.pow(0.982, sdt * 60);
        b.vy *= Math.pow(0.99, sdt * 60);
        b.omega *= Math.pow(0.91, sdt * 60);

        if (b.y + b.r > FLOOR_Y) {
          b.y = FLOOR_Y - b.r;
          if (Math.abs(b.vy) > 48) {
            b.vy = -b.vy * 0.3;
            b.scaleX = 1.1;
            b.scaleY = 0.9;
          } else {
            b.vy = 0;
          }
          b.vx *= 0.84;
          b.omega *= 0.8;
        }

        if (b.x + b.r > PIT_RIGHT) {
          b.x = PIT_RIGHT - b.r;
          b.vx = -Math.abs(b.vx) * 0.32;
        }
        if (b.x - b.r < PIT_LEFT) {
          b.x = PIT_LEFT + b.r;
          b.vx = Math.abs(b.vx) * 0.32;
        }
        if (b.y - b.r < GLASS.y + 18) {
          b.y = GLASS.y + 18 + b.r;
          b.vy = Math.abs(b.vy) * 0.2;
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (a.grabbed) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          if (b.grabbed) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minD = (a.r + b.r) * 0.95;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < minD) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minD - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const imp = -vn * 0.5;
              a.vx -= nx * imp;
              a.vy -= ny * imp;
              b.vx += nx * imp;
              b.vy += ny * imp;
              a.omega -= nx * 0.2;
              b.omega += nx * 0.2;
            }
          }
        }
      }
    }

    for (const b of bodies) {
      b.scaleX = lerp(b.scaleX, 1, Math.min(1, dt * 12));
      b.scaleY = lerp(b.scaleY, 1, Math.min(1, dt * 12));
    }
  }

  function updateClawState(dt) {
    const prevTrolleyX = trolleyX;

    // Damped spring cable stretch ("heavy plushie tug")
    cableStretchVel += (-cableStretch * 110 - cableStretchVel * 14) * dt;
    cableStretch = clamp(cableStretch + cableStretchVel * dt, -2, 7);

    if (phase === 'aim') {
      prongOpen = lerp(prongOpen, 1, Math.min(1, dt * 10));
      cableLen = lerp(cableLen, CLAW_REST_LEN, Math.min(1, dt * 8));

      if (myRole === 'scooper' || !coop.enabled) {
        if (moveDir !== 0) {
          glideNudgeTargetX = null;
          const speed = 138;
          trolleyX = clamp(trolleyX + moveDir * speed * dt, TROLLEY_MIN_X, TROLLEY_MAX_X);
          if (targetRing && Math.abs(trolleyX - targetRing.x) < 9) {
            trolleyX = lerp(trolleyX, targetRing.x, Math.min(1, dt * 5.5));
          }
          emitAimThrottled(false);
        } else if (draggingAim) {
          const diff = dragAimTargetX - trolleyX;
          const maxStep = 154 * dt;
          trolleyX = clamp(trolleyX + clamp(diff, -maxStep, maxStep), TROLLEY_MIN_X, TROLLEY_MAX_X);
          emitAimThrottled(false);
        } else if (glideNudgeTargetX !== null) {
          const diff = glideNudgeTargetX - trolleyX;
          if (Math.abs(diff) <= 1.0) {
            trolleyX = glideNudgeTargetX;
            glideNudgeTargetX = null;
          } else {
            trolleyX = lerp(trolleyX, glideNudgeTargetX, Math.min(1, dt * 9.5));
          }
          emitAimThrottled(false);
        }
      }

      const instVx = (trolleyX - prevTrolleyX) / Math.max(dt, 0.001);
      const accelX = (instVx - trolleyVx) * 0.065;
      trolleyVx = instVx;
      clawOmega += (-accelX * 0.016 - Math.sin(clawAngle) * 14.5 - clawOmega * 3.8) * dt;
      clawAngle = clamp(clawAngle + clawOmega * dt, -0.32, 0.32);
    } else if (phase === 'drop') {
      clawAngle = lerp(clawAngle, 0, Math.min(1, dt * 8.5));
      clawOmega *= 0.85;
      cableLen += 192 * dt;

      const { tipX, tipY } = getClawTipPos();
      const grabY = tipY + STOP_GRAB_OFFSET_Y;
      let hitTarget = false;
      for (const b of bodies) {
        if (b.grabbed) continue;
        if (Math.hypot(tipX - b.x, grabY - b.y) <= b.r + 6) {
          hitTarget = true;
          break;
        }
      }

      if (hitTarget || tipY >= FLOOR_Y - 18) {
        if (!coop.enabled || myRole === 'scooper') {
          phase = 'close';
          phaseTimer = 0;
          evaluateClawGrab();
          if (coop.enabled) {
            coop.send('claw_grab_result', {
              tokensLeft,
              grabsTaken,
              missStreak,
              score,
              grabbedId: grabState?.body?.id ?? null,
              quality: grabState?.quality || 'air',
              slipAtProgress: grabState?.slipAtProgress ?? 99,
              startCableLen: grabState?.startCableLen ?? cableLen,
              bodies: serializeBodies(),
            });
          }
          emitProgress();
        } else {
          // Spotter waits briefly at stop depth if packet is still in flight
          cableLen = Math.min(cableLen, FLOOR_Y - RAIL_Y - 36);
        }
      }
    } else if (phase === 'close') {
      phaseTimer += dt;
      prongOpen = lerp(prongOpen, grabState?.body ? 0.22 : 0.08, Math.min(1, dt * 14));
      if (grabState?.body) {
        const { tipX, tipY } = getClawTipPos();
        grabState.body.x = lerp(grabState.body.x, tipX, Math.min(1, dt * 16));
        grabState.body.y = lerp(grabState.body.y, tipY + 15, Math.min(1, dt * 16));
      }
      if (phaseTimer >= 0.32) {
        phase = 'lift';
        phaseTimer = 0;
        if (grabState?.body) {
          cableStretchVel = 42;
        }
        emitProgress();
      }
    } else if (phase === 'lift') {
      const liftSpeed = grabState?.body ? 124 : 208;
      cableLen = Math.max(CLAW_REST_LEN, cableLen - liftSpeed * dt);

      if (grabState?.body) {
        const { tipX, tipY } = getClawTipPos();
        const b = grabState.body;
        const totalLift = Math.max(24, (grabState.startCableLen || cableLen + 30) - CLAW_REST_LEN);
        const liftProgress = clamp(1 - (cableLen - CLAW_REST_LEN) / totalLift, 0, 1);

        if (grabState.quality === 'wobble' && !grabState.rescued) {
          const intensity = 0.45 + liftProgress * 0.85;
          const wob = Math.sin(elapsed * 24) * 0.25 * intensity;
          b.angle = wob;
          b.x = tipX + Math.sin(elapsed * 24) * 4.2 * intensity;
          b.y = tipY + 17;

          if ((!coop.enabled || myRole === 'scooper') && liftProgress >= grabState.slipAtProgress) {
            b.grabbed = false;
            b.vx = (rng() - 0.5) * 44;
            b.vy = 24;
            b.omega = (rng() - 0.5) * 5;
            grabState.body = null;
            missStreak += 1;
            winStreak = 0;
            audio.play('missBuzz');
            triggerShake(clawJuice, 2.6, 0.14);
            spawnPopup(
              clawPopups,
              b.x,
              b.y - 18,
              isGoldenMagnetActive() ? 'Slipped! Next: 100% MAGNET!' : `Slipped! Magnet ${missStreak}/2`,
              isGoldenMagnetActive() ? '#824B12' : INK,
              { bg: isGoldenMagnetActive() ? '#FFF5C2' : '#FFF4E0', fontSize: 10.5, life: 1.05 }
            );
            if (coop.enabled) {
              coop.send('claw_slip', {
                bodyId: b.id,
                vx: b.vx,
                vy: b.vy,
                omega: b.omega,
                missStreak,
              });
            }
            emitProgress();
          }
        } else {
          b.x = tipX;
          b.y = tipY + 15;
          b.angle = lerp(b.angle, clawAngle * 0.55, Math.min(1, dt * 10));
        }
      }

      if (cableLen <= CLAW_REST_LEN + 0.5) {
        cableLen = CLAW_REST_LEN;
        if (grabState?.body) {
          phase = 'carry';
          phaseTimer = 0;
        } else if (tokensLeft <= 0) {
          scheduleFinishAfterDelay();
        } else {
          phase = 'aim';
          emitProgress();
        }
      }
    } else if (phase === 'carry') {
      trolleyX = Math.max(CHUTE_DROP_X, trolleyX - 152 * dt);
      clawAngle = lerp(clawAngle, 0.11, Math.min(1, dt * 6));
      if (grabState?.body) {
        const { tipX, tipY } = getClawTipPos();
        grabState.body.x = tipX;
        grabState.body.y = tipY + 15;
        grabState.body.angle = clawAngle * 0.5;
      }
      if (trolleyX <= CHUTE_DROP_X + 0.5) {
        trolleyX = CHUTE_DROP_X;
        phase = 'release';
        phaseTimer = 0;
        audio.play('pop');
      }
    } else if (phase === 'release') {
      phaseTimer += dt;
      prongOpen = lerp(prongOpen, 1, Math.min(1, dt * 14));
      clawAngle = lerp(clawAngle, 0, Math.min(1, dt * 8));

      if (grabState?.body && phaseTimer >= 0.15 && (!coop.enabled || myRole === 'scooper')) {
        const won = grabState.body;
        grabState.body = null;
        processChuteWin(won, false, null);
      }

      if (phaseTimer >= 0.52) {
        if (tokensLeft <= 0 || bodies.length === 0) {
          scheduleFinishAfterDelay();
        } else {
          phase = 'return';
          phaseTimer = 0;
        }
      }
    } else if (phase === 'return') {
      // Smooth gantry return glide to center x = 180 (zero instant teleport!)
      const diff = TROLLEY_HOME_X - trolleyX;
      if (Math.abs(diff) <= 1.2) {
        trolleyX = TROLLEY_HOME_X;
        trolleyVx = 0;
        clawAngle = 0;
        clawOmega = 0;
        phase = 'aim';
        emitAimThrottled(true);
        emitProgress();
      } else {
        const step = clamp(diff * 6.5, -215, 215) * dt;
        trolleyX += step;
        clawAngle = lerp(clawAngle, -0.07 * Math.sign(diff), Math.min(1, dt * 7));
      }
    } else if (phase === 'finishing') {
      finishTimer -= dt;
      prongOpen = lerp(prongOpen, 1, Math.min(1, dt * 10));
      clawAngle = lerp(clawAngle, 0, Math.min(1, dt * 8));
      if (finishTimer <= 0) {
        finishAndReport();
      }
    }
  }

  function update(dt) {
    elapsed += dt;
    clawParticles.update(dt);

    if (banner) {
      banner.age += dt;
      if (banner.age >= banner.life) banner = null;
    }

    inHitstopFrame = stepJuiceWithHitstop(clawJuice, dt);
    if (inHitstopFrame) {
      return;
    }

    updateFeverState(clawFever, dt);
    if (chuteCelebrateTimer > 0) chuteCelebrateTimer = Math.max(0, chuteCelebrateTimer - dt);
    if (magnetPulseFxTimer > 0) magnetPulseFxTimer = Math.max(0, magnetPulseFxTimer - dt);

    if (targetRing) {
      targetRing.age += dt;
      if (targetRing.age >= targetRing.life) targetRing = null;
    }

    accumulator = Math.min(accumulator + dt, 0.08);
    const fixedDt = 1 / 60;
    while (accumulator >= fixedDt) {
      stepPlushiePhysics(fixedDt);
      accumulator -= fixedDt;
    }

    updateClawState(dt);

    for (let i = chuteDrops.length - 1; i >= 0; i--) {
      const d = chuteDrops[i];
      d.age += dt;
      d.vy += 620 * dt;
      d.y += d.vy * dt;
      if (d.y > FLOOR_Y + 24 || d.age > 1.2) {
        chuteDrops.splice(i, 1);
      }
    }
  }

  // ---- Offscreen Static Cabinet/Glass Backdrops & Render Helpers ----

  function drawStaticCabinetBackdrop(bctx) {
    const bgGrad = bctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bgGrad.addColorStop(0, '#F8E3C8');
    bgGrad.addColorStop(1, '#E5BC90');
    bctx.fillStyle = bgGrad;
    bctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Rounded wooden cabinet casing with crisp comic outline
    drawComicCard(bctx, 8, 6, LOGICAL_W - 16, LOGICAL_H - 12, 20, '#E6B37E', INK, 2.5, 0, 2);

    // Top pastel scalloped awning header shell
    drawComicCard(bctx, 14, 10, LOGICAL_W - 28, 36, 13, '#FFF6E2', INK, 2.2, 1.5, 2);

    // Interior display backdrop clipped to GLASS
    bctx.save();
    traceRoundedRect(bctx, GLASS.x, GLASS.y, GLASS.w, GLASS.h, 14);
    bctx.clip();

    const innerGrad = bctx.createLinearGradient(0, GLASS.y, 0, GLASS.y + GLASS.h);
    innerGrad.addColorStop(0, '#FFF9F0');
    innerGrad.addColorStop(0.62, '#FBF0DF');
    innerGrad.addColorStop(1, '#F2DFC6');
    bctx.fillStyle = innerGrad;
    bctx.fillRect(GLASS.x, GLASS.y, GLASS.w, GLASS.h);

    // Pastel striped wallpaper inside cabinet
    bctx.fillStyle = 'rgba(240, 196, 176, 0.18)';
    for (let x = GLASS.x; x < GLASS.x + GLASS.w; x += 28) {
      bctx.fillRect(x, GLASS.y, 14, GLASS.h);
    }

    // Plushie pit padded floor
    bctx.fillStyle = '#EBD3B4';
    bctx.fillRect(PIT_LEFT - 4, FLOOR_Y - 4, PIT_RIGHT - PIT_LEFT + 12, 18);
    bctx.strokeStyle = INK;
    bctx.lineWidth = 1.6;
    bctx.beginPath();
    bctx.moveTo(PIT_LEFT - 2, FLOOR_Y - 3);
    bctx.lineTo(PIT_RIGHT + 4, FLOOR_Y - 3);
    bctx.stroke();

    // Left Velvet Prize Chute base
    bctx.fillStyle = '#B9647A';
    bctx.fillRect(CHUTE_LEFT - 4, DIVIDER_TOP + 6, DIVIDER_X - CHUTE_LEFT + 4, GLASS.y + GLASS.h - DIVIDER_TOP);
    bctx.fillStyle = '#9D4D63';
    bctx.fillRect(CHUTE_LEFT - 4, DIVIDER_TOP + 6, DIVIDER_X - CHUTE_LEFT + 4, 14);

    bctx.font = `800 9.2px ${FONT_STACK}`;
    bctx.fillStyle = '#FFF6EA';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText('PRIZE', CHUTE_DROP_X, 252);
    bctx.fillText('CHUTE', CHUTE_DROP_X, 265);

    // Clear acrylic & brass prize chute divider wall
    traceRoundedRect(bctx, DIVIDER_X - 4, DIVIDER_TOP, 8, GLASS.y + GLASS.h - DIVIDER_TOP + 2, 4);
    bctx.fillStyle = '#F8E3C6';
    bctx.fill();
    bctx.lineWidth = 2.2;
    bctx.strokeStyle = INK;
    bctx.stroke();
    bctx.beginPath();
    bctx.arc(DIVIDER_X, DIVIDER_TOP, 5.5, 0, Math.PI * 2);
    bctx.fillStyle = '#F5C451';
    bctx.fill();
    bctx.stroke();

    // Overhead brass gantry rail
    bctx.fillStyle = '#D9A14A';
    bctx.fillRect(GLASS.x, RAIL_Y - 4.5, GLASS.w, 9);
    bctx.strokeStyle = INK;
    bctx.lineWidth = 2;
    bctx.beginPath();
    bctx.moveTo(GLASS.x, RAIL_Y - 4.5);
    bctx.lineTo(GLASS.x + GLASS.w, RAIL_Y - 4.5);
    bctx.moveTo(GLASS.x, RAIL_Y + 4.5);
    bctx.lineTo(GLASS.x + GLASS.w, RAIL_Y + 4.5);
    bctx.stroke();

    bctx.restore();
  }

  function drawStaticGlassForeground(gctx) {
    gctx.save();
    traceRoundedRect(gctx, GLASS.x, GLASS.y, GLASS.w, GLASS.h, 14);
    gctx.clip();
    gctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
    gctx.lineWidth = 7;
    gctx.beginPath();
    gctx.moveTo(GLASS.x + 22, GLASS.y + 102);
    gctx.lineTo(GLASS.x + 78, GLASS.y + 42);
    gctx.moveTo(GLASS.x + 236, GLASS.y + 168);
    gctx.lineTo(GLASS.x + 298, GLASS.y + 104);
    gctx.stroke();
    gctx.restore();

    traceRoundedRect(gctx, GLASS.x, GLASS.y, GLASS.w, GLASS.h, 14);
    gctx.lineWidth = 2.5;
    gctx.strokeStyle = INK;
    gctx.stroke();
  }

  function drawHeaderAndOwnedPips() {
    ctx.save();

    // Animated warm marquee chase bulbs along top header trim!
    const chaseRate = clawFever.active || chuteCelebrateTimer > 0 ? 10 : 3.6;
    const chasePhase = Math.floor(elapsed * chaseRate);
    const bulbCount = 13;
    for (let i = 0; i < bulbCount; i++) {
      const bx = 24 + i * ((LOGICAL_W - 48) / (bulbCount - 1));
      const by = 13.5;
      const lit = (i + chasePhase) % 2 === 0;
      ctx.beginPath();
      ctx.arc(bx, by, lit ? 2.5 : 2.1, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#FFE268' : '#FFF9EB';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Left: Tokens pips
    ctx.font = `800 8.8px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('TOKENS', 22, 23);
    for (let i = 0; i < maxTokensThisRound; i++) {
      const tx = 26 + i * 11.8;
      ctx.beginPath();
      ctx.arc(tx, 35.5, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = i < tokensLeft ? '#F7C94C' : '#EAD9C0';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Center: Magnet Guarantee & Score pill
    const magnetReady = isGoldenMagnetActive();
    drawComicCard(
      ctx,
      102,
      18,
      130,
      23,
      11,
      magnetReady ? '#FFE87A' : CREAM,
      magnetReady ? '#B87414' : INK,
      1.8,
      1,
      1.5
    );
    ctx.textAlign = 'center';
    ctx.font = `800 9.4px ${FONT_STACK}`;
    ctx.fillStyle = magnetReady ? '#7C420E' : INK;
    ctx.fillText(
      magnetReady ? `100% MAGNET! (${score})` : `${score} PTS | MAG ${missStreak}/2`,
      167,
      30
    );

    // Right: Co-Op Role Swap Pill or Score/Won badge
    if (coop.enabled) {
      drawComicCard(
        ctx,
        ROLE_SWAP_PILL.x,
        ROLE_SWAP_PILL.y,
        ROLE_SWAP_PILL.w,
        ROLE_SWAP_PILL.h,
        11,
        myRole === 'scooper' ? '#FCE7EC' : '#E6F5FF',
        INK,
        1.8,
        1,
        1.5
      );
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.fillText(
        myRole === 'scooper' ? 'SCOOPER' : 'SPOTTER',
        ROLE_SWAP_PILL.x + ROLE_SWAP_PILL.w / 2,
        ROLE_SWAP_PILL.y + 12
      );
    } else {
      ctx.textAlign = 'right';
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#8C3A4E';
      ctx.fillText(`WON: ${plushiesWon.length}`, 318, 30);
    }

    // Inside top glass valence (y = 53..65, above RAIL_Y = 72): X/12 Owned Collection Progress Pips!
    const ownedCount = Math.min(PLUSHIE_CATALOG.length, ownedSet.size);
    traceRoundedRect(ctx, 24, 52.5, 292, 13, 6.5);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.9)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `800 7.8px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText(`${ownedCount}/${PLUSHIE_CATALOG.length} OWNED`, 30, 59.3);

    for (let i = 0; i < PLUSHIE_CATALOG.length; i++) {
      const p = PLUSHIE_CATALOG[i];
      const isOwned = ownedSet.has(p.id);
      const px = 104 + i * 17.5;
      const py = 59;
      ctx.beginPath();
      ctx.arc(px, py, isOwned ? 4.2 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isOwned ? p.primary || '#FFE37A' : 'rgba(59, 40, 32, 0.14)';
      ctx.fill();
      ctx.lineWidth = isOwned ? 1.4 : 1.0;
      ctx.strokeStyle = isOwned ? INK : 'rgba(59, 40, 32, 0.36)';
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPlushieEntity(b) {
    const spr = getExtraSprite(b.plushieId);
    const sz = b.kind === 'capsule' ? b.r * 2.25 : b.r * 2.4;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.scale(b.scaleX, b.scaleY);

    if (b.isShiny) {
      ctx.beginPath();
      ctx.arc(0, 0, b.r + 3.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 226, 102, 0.34)';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#D99416';
      ctx.stroke();
    }

    if (spr) {
      ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.primary;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.restore();

    // Crisp floating ribbon pill above unowned plushies or Mystery Capsule
    if (!b.grabbed && (b.isNew || b.kind === 'capsule' || b.isShiny)) {
      const label = b.kind === 'capsule' ? 'BONUS' : b.isShiny ? 'GOLD' : 'NEW';
      const fill = b.kind === 'capsule' ? '#FDE4EC' : '#FFE57F';
      const textCol = b.kind === 'capsule' ? '#982B4B' : '#8C2F48';
      const ny = b.y - b.r - 7 + Math.sin(elapsed * 4.5 + b.id) * 1.5;
      ctx.save();
      ctx.translate(b.x, ny);
      drawComicCard(ctx, -17, -6.5, 34, 13, 6.5, fill, INK, 1.5, 1, 1.4);
      ctx.font = `800 7.6px ${FONT_STACK}`;
      ctx.fillStyle = textCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0.4);
      ctx.restore();
    }
  }

  function drawDynamicInterior() {
    ctx.save();
    traceRoundedRect(ctx, GLASS.x, GLASS.y, GLASS.w, GLASS.h, 14);
    ctx.clip();

    // Chute celebration glow when prize drops
    if (chuteCelebrateTimer > 0) {
      ctx.fillStyle = '#F297AA';
      ctx.fillRect(CHUTE_LEFT - 4, DIVIDER_TOP + 20, DIVIDER_X - CHUTE_LEFT + 4, GLASS.y + GLASS.h - DIVIDER_TOP);
      ctx.font = `800 9.2px ${FONT_STACK}`;
      ctx.fillStyle = CREAM;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('YAY!', CHUTE_DROP_X, 258);
    }

    for (const d of chuteDrops) {
      const spr = getExtraSprite(d.plushieId);
      const sz = d.r * 2.3;
      if (spr) ctx.drawImage(spr, d.x - sz / 2, d.y - sz / 2, sz, sz);
    }

    // Sweet-spot spotlight cone during aim phase
    if (phase === 'aim') {
      const aimTarget = findAimTargetUnderX(trolleyX);
      const magnetOn = isGoldenMagnetActive();
      const isSweet = Boolean(aimTarget && aimTarget.isSweetSpot);
      const isWobbleZone = Boolean(
        aimTarget && !isSweet && !magnetOn && aimTarget.dx <= aimTarget.body.r * 0.9
      );

      const reticleColor = isSweet || magnetOn ? '#6BB05D' : isWobbleZone ? '#EBAB38' : '#FFF7E4';
      const beamColor =
        isSweet || magnetOn
          ? 'rgba(120, 181, 106, 0.30)'
          : isWobbleZone
            ? 'rgba(242, 186, 78, 0.28)'
            : 'rgba(255, 247, 228, 0.24)';

      const { tipX, tipY } = getClawTipPos();
      ctx.beginPath();
      ctx.moveTo(tipX - 8, tipY + 6);
      ctx.lineTo(tipX + 8, tipY + 6);
      ctx.lineTo(trolleyX + 30, FLOOR_Y);
      ctx.lineTo(trolleyX - 30, FLOOR_Y);
      ctx.closePath();
      ctx.fillStyle = beamColor;
      ctx.fill();

      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(trolleyX, tipY + 10);
      ctx.lineTo(trolleyX, aimTarget ? aimTarget.body.y : FLOOR_Y);
      ctx.lineWidth = isSweet || magnetOn ? 2.6 : 2.1;
      ctx.strokeStyle = reticleColor;
      ctx.stroke();
      ctx.restore();

      if (aimTarget && (isSweet || magnetOn)) {
        const b = aimTarget.body;
        const pulseR = b.r + 4.5 + Math.sin(elapsed * 8) * 1.8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, pulseR, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = magnetOn ? '#E39F18' : '#45B05A';
        ctx.stroke();

        const tagText = magnetOn ? '100% MAGNET' : 'SWEET SPOT';
        const tagY = clamp(b.y - b.r - 21, GLASS.y + 40, FLOOR_Y - 40);
        const tagX = clamp(b.x, PIT_LEFT + 38, PIT_RIGHT - 38);
        drawComicCard(
          ctx,
          tagX - 36,
          tagY - 8.5,
          72,
          17,
          8.5,
          magnetOn ? '#FFE678' : '#DDF8DA',
          INK,
          1.6,
          1,
          1.5
        );
        ctx.font = `800 8.2px ${FONT_STACK}`;
        ctx.fillStyle = magnetOn ? '#7C420E' : '#235E2D';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagText, tagX, tagY + 0.4);
      }
    }

    // Non-grabbed pit entities
    for (const b of bodies) {
      if (!b.grabbed) drawPlushieEntity(b);
    }

    // Rolling brass carriage trolley
    drawComicCard(
      ctx,
      trolleyX - 17,
      RAIL_Y - 8.5,
      34,
      17,
      6,
      isGoldenMagnetActive() ? '#FFE066' : '#F2BE58',
      INK,
      2.1,
      1,
      1.5
    );
    ctx.beginPath();
    ctx.arc(trolleyX - 9.5, RAIL_Y, 2.8, 0, Math.PI * 2);
    ctx.arc(trolleyX + 9.5, RAIL_Y, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF7DF';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Cable & 3-Prong Articulated Brass Claw (with 3rd back prong BEHIND gripped plushie!)
    const { pivotX, pivotY, tipX, tipY } = getClawTipPos();
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(tipX, tipY);
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#F5CF74';
    ctx.stroke();

    const spread = lerp(0.26, 0.86, prongOpen);

    // 1) 3rd Back Prong drawn BEHIND the gripped plushie for authentic 3D depth occlusion!
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(clawAngle);
    const backSway = (prongOpen - 0.5) * 3;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(backSway, 15, 0, 27 - prongOpen * 4);
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#C98E32';
    ctx.stroke();
    ctx.restore();

    // 2) Gripped plushie / Mystery Capsule nestled snugly inside the 3 prongs!
    if (grabState?.body) {
      drawPlushieEntity(grabState.body);
    }

    // 3) Front Left & Front Right Prongs + Brass Hub Cap on top
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(clawAngle);

    if (isGoldenMagnetActive() || magnetPulseFxTimer > 0 || grabState?.quality === 'magnet') {
      ctx.beginPath();
      ctx.arc(0, 12, 22 + Math.sin(elapsed * 12) * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 224, 96, 0.25)';
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = '#E5A21B';
      ctx.stroke();
    }

    // Comic wobble suspense ticks when lifting off-center!
    if (phase === 'lift' && grabState?.body && grabState.quality === 'wobble' && !grabState.rescued) {
      const tickOff = Math.sin(elapsed * 28) * 2;
      ctx.strokeStyle = '#D9534F';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22 - tickOff, -4);
      ctx.lineTo(-27 - tickOff, -8);
      ctx.moveTo(22 + tickOff, -4);
      ctx.lineTo(27 + tickOff, -8);
      ctx.stroke();
    }

    // Front-left prong
    ctx.save();
    ctx.rotate(spread);
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(-14, 15);
    ctx.lineTo(-5, 29);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#F7CA5E';
    ctx.stroke();
    ctx.restore();

    // Front-right prong
    ctx.save();
    ctx.rotate(-spread);
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(14, 15);
    ctx.lineTo(5, 29);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#F7CA5E';
    ctx.stroke();
    ctx.restore();

    // Center brass hub cap
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
    ctx.fillStyle = isGoldenMagnetActive() ? '#FFE56D' : '#F0B64B';
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF9E4';
    ctx.fill();
    ctx.restore();

    // Co-Op Spotter Target Ring overlay
    if (targetRing) {
      const alpha = targetRing.age > targetRing.life - 1 ? targetRing.life - targetRing.age : 1;
      const pulse = 18 + Math.sin(elapsed * 8) * 2.5;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.beginPath();
      ctx.arc(targetRing.x, targetRing.y, pulse, 0, Math.PI * 2);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#53B7E8';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(targetRing.x - 10, targetRing.y);
      ctx.lineTo(targetRing.x + 10, targetRing.y);
      ctx.moveTo(targetRing.x, targetRing.y - 10);
      ctx.lineTo(targetRing.x, targetRing.y + 10);
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawConsoleButtons() {
    if (coop.enabled && myRole === 'spotter') {
      const drawSpotBtn = (rect, title, sub, bg, borderCol) => {
        drawComicCard(ctx, rect.x, rect.y, rect.w, rect.h, 14, bg, borderCol || INK, 2.3, 2, 3);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.fillText(title, rect.x + rect.w / 2, rect.y + 20);
        ctx.font = `700 9.8px ${FONT_STACK}`;
        ctx.fillStyle = GRAIN;
        ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 37);
      };

      drawSpotBtn(BTN_SPOT_NUDGE, 'Nudge Pile', `x${nudgeCharges} left`, '#FFF4D8', INK);
      const pulseHot = grabState?.quality === 'wobble' && !grabState.rescued;
      drawSpotBtn(
        BTN_SPOT_MAGNET,
        pulseHot ? 'RESCUE PULSE!' : 'Magnet Pulse',
        `x${magnetPulseCharges} left`,
        pulseHot ? '#FFE37A' : '#E7F8E4',
        pulseHot ? '#B66F12' : INK
      );
      return;
    }

    const drawSteer = (rect, dir) => {
      const pressed = moveDir === dir;
      drawComicCard(
        ctx,
        rect.x,
        rect.y + (pressed ? 1.5 : 0),
        rect.w,
        rect.h,
        13,
        pressed ? '#F2CE9A' : '#FFF4DC',
        INK,
        2.2,
        pressed ? 1 : 2,
        pressed ? 1.5 : 3
      );
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2 + (pressed ? 1.5 : 0);
      ctx.beginPath();
      ctx.moveTo(cx + dir * 8, cy);
      ctx.lineTo(cx - dir * 6, cy - 8);
      ctx.lineTo(cx - dir * 6, cy + 8);
      ctx.closePath();
      ctx.fillStyle = INK;
      ctx.fill();
    };

    drawSteer(BTN_LEFT, -1);
    drawSteer(BTN_RIGHT, 1);

    // Center DROP CLAW / Solo STABILIZE! Dome Button
    const canSoloStabilize =
      !coop.enabled &&
      phase === 'lift' &&
      grabState?.body &&
      grabState.quality === 'wobble' &&
      !grabState.rescued &&
      stabilizeCharges > 0;
    const aimTarget = phase === 'aim' ? findAimTargetUnderX(trolleyX) : null;
    const isSweet = Boolean(aimTarget && aimTarget.isSweetSpot);
    const magnetOn = isGoldenMagnetActive();
    const canAct = canSoloStabilize || (phase === 'aim' && tokensLeft > 0);

    ctx.save();
    ctx.globalAlpha = canAct ? 1 : 0.64;
    const domeFill = canSoloStabilize
      ? '#FFE05C'
      : magnetOn
        ? '#FFD954'
        : isSweet
          ? '#94D484'
          : '#EC7A8C';
    drawComicCard(ctx, BTN_DROP.x, BTN_DROP.y, BTN_DROP.w, BTN_DROP.h, 16, domeFill, INK, 2.5, 2, 3.5);

    traceRoundedRect(ctx, BTN_DROP.x + 12, BTN_DROP.y + 6, BTN_DROP.w - 24, 7.5, 4);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.45)';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const darkText = canSoloStabilize || magnetOn || isSweet;
    ctx.font = `800 13.2px ${FONT_STACK}`;
    ctx.fillStyle = darkText ? INK : CREAM;
    ctx.fillText(
      canSoloStabilize
        ? 'STABILIZE!'
        : magnetOn
          ? 'MAGNET!'
          : isSweet
            ? 'SWEET DROP!'
            : 'DROP CLAW',
      BTN_DROP.x + BTN_DROP.w / 2,
      BTN_DROP.y + 25
    );
    ctx.font = `700 9.2px ${FONT_STACK}`;
    ctx.fillStyle = darkText ? GRAIN : '#FFF1F3';
    ctx.fillText(
      canSoloStabilize
        ? `Tap Now! (x${stabilizeCharges})`
        : phase === 'aim'
          ? isSweet
            ? '100% Hold Ready'
            : !coop.enabled && stabilizeCharges > 0
              ? `1 Grip Save Ready`
              : 'Steer & Drop'
          : 'Claw Working...',
      BTN_DROP.x + BTN_DROP.w / 2,
      BTN_DROP.y + 42
    );
    ctx.restore();

    // Right Nudge Pile button
    ctx.save();
    ctx.globalAlpha = nudgeCharges > 0 ? 1 : 0.56;
    drawComicCard(ctx, BTN_NUDGE.x, BTN_NUDGE.y, BTN_NUDGE.w, BTN_NUDGE.h, 13, '#FFF5DC', INK, 2.2, 2, 3);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Nudge Pile', BTN_NUDGE.x + BTN_NUDGE.w / 2, BTN_NUDGE.y + 19);
    ctx.font = `700 9.2px ${FONT_STACK}`;
    ctx.fillStyle = GRAIN;
    ctx.fillText(`x${nudgeCharges} Free`, BTN_NUDGE.x + BTN_NUDGE.w / 2, BTN_NUDGE.y + 35);
    ctx.restore();
  }

  function render(renderDt) {
    const { dpr } = syncCanvasDpr(canvas, ctx, LOGICAL_W, LOGICAL_H, dprCache);
    if (!cabinetBackdrop || !glassForeground) {
      cabinetBackdrop = createCachedBackdrop(LOGICAL_W, LOGICAL_H, dpr, drawStaticCabinetBackdrop);
      glassForeground = createCachedBackdrop(LOGICAL_W, LOGICAL_H, dpr, drawStaticGlassForeground);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const wobbleTension =
      phase === 'lift' && grabState?.body && grabState.quality === 'wobble' && !grabState.rescued;
    const microX = wobbleTension ? Math.sin(elapsed * 58) * 1.4 : 0;
    const microY = wobbleTension ? Math.cos(elapsed * 46) * 0.9 : 0;
    const shake = getShakeOffset(clawJuice);

    ctx.save();
    if (shake.x || shake.y || microX || microY) {
      ctx.translate(shake.x + microX, shake.y + microY);
    }

    cabinetBackdrop.draw(ctx, dpr);
    drawHeaderAndOwnedPips();
    drawDynamicInterior();
    glassForeground.draw(ctx, dpr);
    drawConsoleButtons();
    drawCoopBanner(ctx, banner, 90);

    ctx.restore();

    clawParticles.draw(ctx);
    drawFloatingPopups(ctx, clawPopups, inHitstopFrame ? 0 : renderDt, LOGICAL_W);
    drawFeverRim(ctx, clawFever, LOGICAL_W, LOGICAL_H, { pillY: 79 });
  }

  // ---- True rAF Stop / Resume Lifecycle ----

  function isLoopSuppressed() {
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    return (
      destroyed ||
      completed ||
      manualPaused ||
      contentSkipped ||
      (typeof document !== 'undefined' && document.hidden) ||
      power?.getProfile?.()?.mode === 'paused'
    );
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastStepMs = 0;
    lastRenderMs = 0;
    keyLeft = false;
    keyRight = false;
    btnDir = 0;
    syncMoveDir();
    draggingAim = false;
    dragPointerId = null;
  }

  function ensureLoop() {
    if (isLoopSuppressed() || rafId) return;
    lastStepMs = 0;
    lastRenderMs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function loop(ts) {
    if (isLoopSuppressed()) {
      rafId = 0;
      lastStepMs = 0;
      lastRenderMs = 0;
      return;
    }
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if (
      lastRenderMs &&
      power &&
      typeof power.shouldRenderFrame === 'function' &&
      !power.shouldRenderFrame(ts, lastRenderMs)
    ) {
      rafId = requestAnimationFrame(loop);
      return;
    }

    const dt = lastStepMs ? clamp((ts - lastStepMs) / 1000, 0.001, 0.055) : 1 / 60;
    lastStepMs = ts;
    lastRenderMs = ts;

    update(dt);
    if (destroyed || completed) {
      rafId = 0;
      return;
    }
    render(dt);
    rafId = requestAnimationFrame(loop);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener(
      'visibilitychange',
      () => {
        if (isLoopSuppressed()) stopLoop();
        else ensureLoop();
      },
      { signal: abortCtrl.signal }
    );
  }
  const unsubPower =
    typeof window !== 'undefined' && typeof window.__shPower?.subscribe === 'function'
      ? window.__shPower.subscribe(() => {
          if (isLoopSuppressed()) stopLoop();
          else ensureLoop();
        })
      : null;

  coop.connect();
  if (coop.enabled && myRole === 'scooper') {
    coop.send('claw_sync_pit', { bodies: serializeBodies() });
  }
  emitProgress();
  ensureLoop();

  function finishEarly() {
    if (destroyed || completed) return;
    finishAndReport();
  }

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      if (typeof unsubPower === 'function') {
        try {
          unsubPower();
        } catch {
          // Ignore
        }
      }
      abortCtrl.abort();
      coop.destroy();
      cabinetBackdrop?.destroy?.();
      glassForeground?.destroy?.();
      cabinetBackdrop = null;
      glassForeground = null;
      clawParticles.clear();
      clawPopups.length = 0;
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    pause() {
      if (destroyed || completed || manualPaused) return;
      manualPaused = true;
      stopLoop();
    },
    resume() {
      if (destroyed || completed || !manualPaused) return;
      manualPaused = false;
      ensureLoop();
    },
    finishEarly,
    finishNow: finishEarly,
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}
