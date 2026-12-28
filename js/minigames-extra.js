// Honeycrumb Nook: New Co-Op Mini-Games (Tea-Table 4x4 Cozy Merge & Honest Plushie Claw)
// 60fps high-DPI (340x400 logical, dpr <= 2, touch-action: none) hand-inked gouache mini-games.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis anywhere.

import { CLAW_PLUSHIES } from './catalog.js';
import {
  createJuiceState,
  triggerHitstop,
  consumeHitstop,
  playCozyHaptic,
  createFeverState,
  addFeverCharge,
  updateFeverState,
  getFeverMultiplier,
  drawFeverRim,
  createParticlePool,
  spawnPopup,
  drawFloatingPopups,
} from './minigames-juice.js';

const LOGICAL_W = 340;
const LOGICAL_H = 400;
const INK = '#4A352A';
const GRAIN = '#6E5041';
const CREAM = '#FFFDF7';
const FONT_STACK =
  "'Fredoka', 'Nunito', 'Quicksand', 'Trebuchet MS', 'Hiragino Maru Gothic ProN', system-ui, sans-serif";

// ============================================================================
// Exported Catalogs: 8-Tier Tea-Table Cafe Treats & 6 Claw Machine Plushies
// ============================================================================

export const TEA_MERGE_TIERS = [
  {
    tier: 1,
    id: 'tea_1',
    name: 'Sugar Cube',
    short: 'Sugar',
    score: 4,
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
    score: 10,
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
    score: 22,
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
    score: 45,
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
    score: 90,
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
    score: 175,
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
    score: 320,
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
    score: 600,
    tileBg: '#FEF5D6',
    tileBorder: '#E4B23E',
    accent: '#ECBA44',
    blush: '#F2919D',
  },
];

const PLUSHIE_META_BY_ID = {
  plush_toast_bunny: {
    r: 22,
    tagline: 'Warm bakery crust with a butter bow.',
    shelfBg: '#FFF4DF',
  },
  plush_matcha_frog: {
    r: 22,
    tagline: 'Chubby mochi frog who loves quiet tea.',
    shelfBg: '#EEF7E6',
  },
  plush_sleepy_duck: {
    r: 22,
    tagline: 'Starry nightcap waddler ready for naps.',
    shelfBg: '#FFF9DC',
  },
  plush_croissant_cat: {
    r: 23,
    tagline: 'Flaky golden loaf curled up on the sill.',
    shelfBg: '#FDF1DF',
  },
  plush_boba_bear: {
    r: 23,
    tagline: 'Milk-tea bear hugging a taro boba cup.',
    shelfBg: '#F4EEF9',
  },
  plush_durian_cub: {
    r: 24,
    tagline: 'Creamy golden cub in a King Durian hood.',
    shelfBg: '#FAF6DF',
  },
};

export const PLUSHIE_CATALOG = CLAW_PLUSHIES.map((base) => {
  const extra = PLUSHIE_META_BY_ID[base.id] || {
    r: 22,
    tagline: 'Cozy hand-stitched cottage plushie.',
    shelfBg: '#FFF6E8',
  };
  return {
    ...base,
    ...extra,
  };
});

// ============================================================================
// Hand-Inked SVG Sprite Builders (Zero Emojis, Warm #4A352A Outlines)
// ============================================================================

function makePlushieInnerSvg(plushieId) {
  switch (plushieId) {
    case 'plush_toast_bunny':
      return `
        <ellipse cx="32" cy="56" rx="18" ry="4.2" fill="${INK}" fill-opacity="0.14"/>
        <!-- Floppy toasted bunny ears -->
        <path d="M18 22 C13 11 17 5 22 7 C26 9 27 16 26 22 Z" fill="#F5CE93" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M19.5 19 C17.5 13 19 9.5 21.5 10.5 C23.5 11.5 23.8 15.5 23.2 19.2 Z" fill="#F7A8B2"/>
        <path d="M46 22 C51 11 47 5 42 7 C38 9 37 16 38 22 Z" fill="#F5CE93" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M44.5 19 C46.5 13 45 9.5 42.5 10.5 C40.5 11.5 40.2 15.5 40.8 19.2 Z" fill="#F7A8B2"/>
        <!-- Toast loaf outer golden crust -->
        <path d="M12 29 C11 20 18 16 32 16 C46 16 53 20 52 29 L51 47 C51 52 46 54 32 54 C18 54 13 52 13 47 Z" fill="#D59553" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Soft cream bread crumb center -->
        <path d="M16 31 C15.5 24 20.5 20.5 32 20.5 C43.5 20.5 48.5 24 48 31 L47 46 C47 49.5 43 51 32 51 C21 51 17 49.5 17 46 Z" fill="#FFF3D9" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Plush stitch accents -->
        <path d="M18 44 L18 47 M46 44 L46 47" stroke="#C58749" stroke-width="1.4" stroke-linecap="round"/>
        <!-- Tiny melting butter pat on crown -->
        <rect x="27" y="16" width="10" height="7" rx="2.2" transform="rotate(-8 32 19)" fill="#FFE27A" stroke="${INK}" stroke-width="1.8"/>
        <path d="M29 18 L34 17.5" stroke="#FFFCE0" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Sweet plush bunny face -->
        <circle cx="24.5" cy="35.5" r="2.5" fill="${INK}"/>
        <circle cx="23.8" cy="34.6" r="0.85" fill="${CREAM}"/>
        <circle cx="39.5" cy="35.5" r="2.5" fill="${INK}"/>
        <circle cx="38.8" cy="34.6" r="0.85" fill="${CREAM}"/>
        <ellipse cx="20.2" cy="39.5" rx="3.4" ry="2.1" fill="#F7A8B2" opacity="0.85"/>
        <ellipse cx="43.8" cy="39.5" rx="3.4" ry="2.1" fill="#F7A8B2" opacity="0.85"/>
        <path d="M30.3 38 L32 39.6 L33.7 38" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M29.5 41.2 Q32 43.2 34.5 41.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Little stubby toast paws -->
        <ellipse cx="22" cy="52" rx="4.5" ry="3.2" fill="#F5CE93" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="42" cy="52" rx="4.5" ry="3.2" fill="#F5CE93" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_matcha_frog':
      return `
        <ellipse cx="32" cy="56" rx="19" ry="4.2" fill="${INK}" fill-opacity="0.14"/>
        <!-- Tiny sprout on crown -->
        <path d="M32 16 C32 11 33.5 8 36 7" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <path d="M32 12 C27 8 23 11 26 14 C28 15.5 31 14 32 12 Z" fill="#B5DF8E" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M34 10 C38 6 42 9 39 12.5 C37 14 34.5 12.5 34 10 Z" fill="#97C97E" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <!-- Big frog eye bumps -->
        <circle cx="21" cy="22" r="8.2" fill="#97C97E" stroke="${INK}" stroke-width="2.4"/>
        <circle cx="43" cy="22" r="8.2" fill="#97C97E" stroke="${INK}" stroke-width="2.4"/>
        <!-- Plump matcha mochi body -->
        <path d="M11 36 C11 24 20 19 32 19 C44 19 53 24 53 36 C53 48 45 54 32 54 C19 54 11 48 11 36 Z" fill="#97C97E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Soft cream mochi belly -->
        <ellipse cx="32" cy="44" rx="14" ry="8.2" fill="#F6F7E2" stroke="${INK}" stroke-width="1.8"/>
        <!-- Matcha dust highlight -->
        <path d="M27 23 Q32 21 37 23" fill="none" stroke="#CDE8B8" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Glossy frog eyes -->
        <circle cx="21" cy="22" r="4.6" fill="${CREAM}" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="21.5" cy="22.3" r="2.4" fill="${INK}"/>
        <circle cx="20.6" cy="21.2" r="0.9" fill="${CREAM}"/>
        <circle cx="43" cy="22" r="4.6" fill="${CREAM}" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="42.5" cy="22.3" r="2.4" fill="${INK}"/>
        <circle cx="41.6" cy="21.2" r="0.9" fill="${CREAM}"/>
        <!-- Rosy cheeks & wide happy froggy smile -->
        <ellipse cx="18.5" cy="34" rx="3.8" ry="2.2" fill="#F29CA3" opacity="0.88"/>
        <ellipse cx="45.5" cy="34" rx="3.8" ry="2.2" fill="#F29CA3" opacity="0.88"/>
        <path d="M25.5 33.2 Q32 37.8 38.5 33.2" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
        <!-- Little webbed feet -->
        <ellipse cx="19" cy="52" rx="5.2" ry="3.2" fill="#82B66A" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="45" cy="52" rx="5.2" ry="3.2" fill="#82B66A" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_sleepy_duck':
      return `
        <ellipse cx="32" cy="56" rx="18" ry="4.2" fill="${INK}" fill-opacity="0.14"/>
        <!-- Round buttercup duckling body -->
        <path d="M13 38 C13 24 21 17 32 17 C43 17 51 24 51 38 C51 49 44 54 32 54 C20 54 13 49 13 38 Z" fill="#FFE47A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Fluffy little wings -->
        <path d="M14 35 C8 36 8 44 15 45 Z" fill="#F7D35B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M50 35 C56 36 56 44 49 45 Z" fill="#F7D35B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Sky-blue starry sleepy nightcap -->
        <path d="M17 24 C19 12 31 7 42 12 C47 14 51 19 52 24 C45 21 24 21 17 24 Z" fill="#A8C7F0" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M42 12 C49 12 55 17 54 24 C50 22 46 21 44 19" fill="#A8C7F0" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="54" cy="25" r="3.6" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>
        <path d="M16 24 Q32 20 48 24" fill="none" stroke="${CREAM}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M16 24 Q32 20 48 24" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="30" cy="15.5" r="1.5" fill="#FFF7B8"/>
        <circle cx="39" cy="16.5" r="1.3" fill="#FFF7B8"/>
        <!-- Peaceful sleepy eyes -->
        <path d="M21 34.5 Q24.5 31.5 28 34.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 34.5 Q39.5 31.5 43 34.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Peach bill & rosy cheeks -->
        <ellipse cx="32" cy="38.8" rx="5.2" ry="3.2" fill="#F49B54" stroke="${INK}" stroke-width="2"/>
        <path d="M28.5 38.8 Q32 40.5 35.5 38.8" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse cx="19.5" cy="38" rx="3.4" ry="2" fill="#F39CA4" opacity="0.82"/>
        <ellipse cx="44.5" cy="38" rx="3.4" ry="2" fill="#F39CA4" opacity="0.82"/>
        <!-- Tiny duck feet -->
        <ellipse cx="23" cy="53" rx="4.8" ry="2.8" fill="#F49B54" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="41" cy="53" rx="4.8" ry="2.8" fill="#F49B54" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_croissant_cat':
      return `
        <ellipse cx="32" cy="56" rx="19" ry="4.2" fill="${INK}" fill-opacity="0.14"/>
        <!-- Pointed croissant cat ears -->
        <path d="M17 26 L15 12 L27 19 Z" fill="#EDA756" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M18.2 22 L17.6 15.5 L23.5 19 Z" fill="#F7B3BA"/>
        <path d="M47 26 L49 12 L37 19 Z" fill="#EDA756" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M45.8 22 L46.4 15.5 L40.5 19 Z" fill="#F7B3BA"/>
        <!-- Curled flaky croissant cat body -->
        <path d="M10 38 C10 23 20 17 32 17 C44 17 54 23 54 38 C54 49 46 54 32 54 C18 54 10 49 10 38 Z" fill="#EDA756" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Layered pastry ridges -->
        <path d="M21 20 C17 28 17 44 21 52" fill="none" stroke="#C97C32" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M43 20 C47 28 47 44 43 52" fill="none" stroke="#C97C32" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M24 23 Q32 20 40 23" fill="none" stroke="#FCE0B0" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>
        <!-- Creamy pastry forehead stripes -->
        <path d="M29 18.5 L29 24 M32 17.8 L32 24.5 M35 18.5 L35 24" stroke="#B76E2A" stroke-width="1.9" stroke-linecap="round"/>
        <!-- Cute kitty face & whiskers -->
        <circle cx="24.5" cy="35" r="2.5" fill="${INK}"/>
        <circle cx="23.8" cy="34.1" r="0.85" fill="${CREAM}"/>
        <circle cx="39.5" cy="35" r="2.5" fill="${INK}"/>
        <circle cx="38.8" cy="34.1" r="0.85" fill="${CREAM}"/>
        <ellipse cx="19.5" cy="39" rx="3.3" ry="1.9" fill="#F298A0" opacity="0.85"/>
        <ellipse cx="44.5" cy="39" rx="3.3" ry="1.9" fill="#F298A0" opacity="0.85"/>
        <path d="M30.2 38.2 Q32 40.5 33.8 38.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M28.2 40.8 Q30.2 42.8 32 40.5 Q33.8 42.8 35.8 40.8" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M12.5 35.5 L17 36.2 M12.5 39.2 L17 38.8 M51.5 35.5 L47 36.2 M51.5 39.2 L47 38.8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Curled croissant tail tip -->
        <path d="M47 49 C54 49 56 42 52 38" fill="none" stroke="#EDA756" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M47 49 C54 49 56 42 52 38" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
      `;

    case 'plush_boba_bear':
      return `
        <ellipse cx="32" cy="56" rx="18.5" ry="4.2" fill="${INK}" fill-opacity="0.14"/>
        <!-- Round milk-tea teddy ears -->
        <circle cx="17.5" cy="18.5" r="7" fill="#D7A376" stroke="${INK}" stroke-width="2.3"/>
        <circle cx="17.5" cy="18.5" r="3.4" fill="#F6DFC4"/>
        <circle cx="46.5" cy="18.5" r="7" fill="#D7A376" stroke="${INK}" stroke-width="2.3"/>
        <circle cx="46.5" cy="18.5" r="3.4" fill="#F6DFC4"/>
        <!-- Plump bear body -->
        <path d="M13 36 C13 22 21 16 32 16 C43 16 51 22 51 36 C51 48 44 54 32 54 C20 54 13 48 13 36 Z" fill="#D7A376" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Soft cream muzzle -->
        <ellipse cx="32" cy="34.5" rx="7.2" ry="5.5" fill="#FFF3E0" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="32" cy="32.5" rx="2.4" ry="1.7" fill="${INK}"/>
        <path d="M29.6 35.8 Q32 37.8 34.4 35.8" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Bear eyes & blush -->
        <circle cx="22.8" cy="29.5" r="2.4" fill="${INK}"/>
        <circle cx="22.1" cy="28.6" r="0.8" fill="${CREAM}"/>
        <circle cx="41.2" cy="29.5" r="2.4" fill="${INK}"/>
        <circle cx="40.5" cy="28.6" r="0.8" fill="${CREAM}"/>
        <ellipse cx="18.8" cy="33.5" rx="3.2" ry="1.9" fill="#F29CA3" opacity="0.85"/>
        <ellipse cx="45.2" cy="33.5" rx="3.2" ry="1.9" fill="#F29CA3" opacity="0.85"/>
        <!-- Tiny hugged Taro Boba cup -->
        <path d="M25.5 39 L38.5 39 L36.8 53 L27.2 53 Z" fill="#CDB4E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="24" y="37" width="16" height="3.2" rx="1.5" fill="#FFF8EE" stroke="${INK}" stroke-width="1.8"/>
        <path d="M32 37 L34.5 31" stroke="#B392D4" stroke-width="3" stroke-linecap="round"/>
        <path d="M32 37 L34.5 31" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <!-- Tapioca pearls inside cup -->
        <circle cx="29.4" cy="49.5" r="1.6" fill="${INK}"/>
        <circle cx="32.5" cy="50.2" r="1.6" fill="${INK}"/>
        <circle cx="35.1" cy="49.2" r="1.6" fill="${INK}"/>
        <circle cx="31.2" cy="46.6" r="1.5" fill="${INK}"/>
        <circle cx="34.2" cy="46.2" r="1.5" fill="${INK}"/>
        <!-- Little paws hugging cup -->
        <ellipse cx="23.5" cy="44.5" rx="4.2" ry="3.2" fill="#C99264" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="40.5" cy="44.5" rx="4.2" ry="3.2" fill="#C99264" stroke="${INK}" stroke-width="2"/>
      `;

    case 'plush_durian_cub':
    default:
      return `
        <ellipse cx="32" cy="56" rx="19" ry="4.2" fill="${INK}" fill-opacity="0.14"/>
        <!-- Spiky Musang King Durian plush hoodie shell -->
        <path d="M32 8 L37 13 L44 10 L46 17 L53 18 L51 25 L56 30 L52 36 L55 43 L49 47 L48 53 L39 53 L32 55 L25 53 L16 53 L15 47 L9 43 L12 36 L8 30 L13 25 L11 18 L18 17 L20 10 L27 13 Z" fill="#A9BA4B" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
        <!-- Tiny golden crown on top of hood -->
        <path d="M25 14 L26.5 7 L30 11 L32 6 L34 11 L37.5 7 L39 14 Z" fill="#FFD854" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <!-- Warm creamy golden cub face peeking out -->
        <circle cx="32" cy="34.5" r="14.2" fill="#FCE49C" stroke="${INK}" stroke-width="2.2"/>
        <!-- Little cub ears inside hood -->
        <circle cx="22" cy="23.5" r="4" fill="#F5CF74" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="42" cy="23.5" r="4" fill="#F5CF74" stroke="${INK}" stroke-width="1.8"/>
        <!-- Cub face -->
        <circle cx="26.5" cy="33.5" r="2.3" fill="${INK}"/>
        <circle cx="25.8" cy="32.6" r="0.8" fill="${CREAM}"/>
        <circle cx="37.5" cy="33.5" r="2.3" fill="${INK}"/>
        <circle cx="36.8" cy="32.6" r="0.8" fill="${CREAM}"/>
        <ellipse cx="22.5" cy="37.5" rx="3.1" ry="1.8" fill="#F39CA4" opacity="0.85"/>
        <ellipse cx="41.5" cy="37.5" rx="3.1" ry="1.8" fill="#F39CA4" opacity="0.85"/>
        <ellipse cx="32" cy="36.2" rx="2.1" ry="1.5" fill="${INK}"/>
        <path d="M29.4 39.2 Q32 41.4 34.6 39.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Cozy olive hood drawstring bow -->
        <circle cx="32" cy="49.5" r="2.5" fill="#FFE27A" stroke="${INK}" stroke-width="1.7"/>
        <path d="M29.5 49.5 L25 52.5 M34.5 49.5 L39 52.5" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      `;
  }
}

export function renderPlushieShelfItemSVG(plushieId, options = {}) {
  const item = PLUSHIE_CATALOG.find((p) => p.id === plushieId) || PLUSHIE_CATALOG[0];
  const size = Number.isFinite(Number(options.size)) ? Number(options.size) : 64;
  const width = Number.isFinite(Number(options.width)) ? Number(options.width) : size;
  const height = Number.isFinite(Number(options.height)) ? Number(options.height) : size;
  const extraClass = typeof options.className === 'string' && options.className.trim()
    ? ` ${options.className.trim()}`
    : '';
  const inner = makePlushieInnerSvg(item.id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${width}" height="${height}" class="plushie-shelf-svg${extraClass}" role="img" aria-label="${item.name}">${inner}</svg>`;
}

function makeTeaTierSvg(tier) {
  switch (tier) {
    case 1: // Sugar Cube
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="54" rx="18" ry="4" fill="${INK}" fill-opacity="0.13"/>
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

    case 2: // Honey Spoon
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="54" rx="18" ry="4" fill="${INK}" fill-opacity="0.13"/>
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

    case 3: // Butter Pat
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

    case 4: // Warm Teacup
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

    case 5: // Matcha Latte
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

    case 6: // Berry Scone
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="54" rx="21" ry="4.5" fill="${INK}" fill-opacity="0.14"/>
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

    case 7: // Strawberry Tart
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="55" rx="22" ry="4.5" fill="${INK}" fill-opacity="0.14"/>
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

    case 8: // Royal Tea Tier
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <ellipse cx="32" cy="57" rx="21" ry="4" fill="${INK}" fill-opacity="0.16"/>
        <path d="M32 12 L32 54" stroke="#E5B23E" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M32 12 L32 54" stroke="${INK}" stroke-width="1.8"/>
        <path d="M23 55 L41 55 L38 50 L26 50 Z" fill="#F4CA5E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <!-- Bottom tier treats & porcelain plate -->
        <ellipse cx="21" cy="41" rx="6.5" ry="4.5" fill="#F7B3C0" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="43" cy="41" rx="6.5" ry="4.5" fill="#B5DF94" stroke="${INK}" stroke-width="1.9"/>
        <rect x="27" y="36" width="10" height="9" rx="3" fill="#FFF4D0" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="32" cy="46" rx="22" ry="5" fill="#FFFDF7" stroke="${INK}" stroke-width="2.3"/>
        <path d="M12 46 Q32 50 52 46" fill="none" stroke="#EAB844" stroke-width="1.8"/>
        <!-- Top tier macarons & plate -->
        <ellipse cx="25" cy="25" rx="5.5" ry="4" fill="#FFE280" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="39" cy="25" rx="5.5" ry="4" fill="#F495A6" stroke="${INK}" stroke-width="1.9"/>
        <circle cx="32" cy="22" r="5" fill="#E85E74" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="32" cy="29" rx="16.5" ry="4.2" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <!-- Golden crown ring finial -->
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

function buildExtraSpriteDefinitions() {
  const defs = {
    partner_face: { w: 52, h: 52, svg: makePartnerFaceSvg() },
    pet_face: { w: 52, h: 52, svg: makePetCatFaceSvg() },
  };
  for (const t of TEA_MERGE_TIERS) {
    defs[t.id] = { w: 64, h: 64, svg: makeTeaTierSvg(t.tier) };
  }
  for (const p of PLUSHIE_CATALOG) {
    defs[p.id] = { w: 64, h: 64, svg: renderPlushieShelfItemSVG(p.id, { size: 64 }) };
  }
  return defs;
}

const EXTRA_SPRITE_CACHE = new Map();
let extraSpritesInitialized = false;

function initExtraSprites() {
  if (extraSpritesInitialized) return;
  extraSpritesInitialized = true;
  if (typeof Image === 'undefined' || typeof document === 'undefined') return;

  const defs = buildExtraSpriteDefinitions();
  const scale = 3;

  for (const [key, def] of Object.entries(defs)) {
    const entry = { w: def.w, h: def.h, canvas: null, img: null, ready: false };
    EXTRA_SPRITE_CACHE.set(key, entry);

    try {
      const img = new Image();
      img.decoding = 'async';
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
          }
          entry.img = img;
          entry.ready = true;
        } catch {
          entry.img = img;
          entry.ready = true;
        }
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(def.svg)}`;
    } catch {
      // Vector fallback handles rendering until decoded
    }
  }
}

function getExtraSprite(key) {
  initExtraSprites();
  const entry = EXTRA_SPRITE_CACHE.get(key);
  if (!entry || !entry.ready) return null;
  return entry.canvas || entry.img;
}

// ============================================================================
// Shared Math, PRNG, Canvas, Audio & Co-Op Helpers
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

function setupHighDpiCanvas(canvas) {
  const dpr =
    typeof window !== 'undefined' && typeof window.__shPower?.getCanvasDpr === 'function'
      ? window.__shPower.getCanvasDpr()
      : Math.min(
          typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1,
          2
        );
  const targetW = Math.round(LOGICAL_W * dpr);
  const targetH = Math.round(LOGICAL_H * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;
  if (canvas.style) {
    canvas.style.touchAction = 'none';
    canvas.style.userSelect = 'none';
    canvas.style.webkitUserSelect = 'none';
  }
  return dpr;
}

function getLogicalPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: LOGICAL_W, height: LOGICAL_H };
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

function drawSparkle(ctx, x, y, size, fill = '#FFE37A') {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const inner = size * 0.28;
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(inner, -inner, size, 0);
  ctx.quadraticCurveTo(inner, inner, 0, size);
  ctx.quadraticCurveTo(-inner, inner, -size, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -size);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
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

function drawFloatingBadge(ctx, badge) {
  const progress = clamp(badge.age / badge.life, 0, 1);
  const alpha = progress < 0.14 ? progress / 0.14 : progress > 0.74 ? (1 - progress) / 0.26 : 1;
  const scale = progress < 0.2 ? lerp(0.7, 1.06, easeOutBack(progress / 0.2)) : 1;
  const yOff = -progress * 30;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(clamp(badge.x, 56, LOGICAL_W - 56), badge.y + yOff);
  ctx.scale(scale, scale);
  ctx.font = `700 ${badge.fontSize || 12}px ${FONT_STACK}`;
  const tw = ctx.measureText(badge.text).width;
  const bw = Math.min(LOGICAL_W - 20, tw + 18);
  const bh = 23;

  traceRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 11.5);
  ctx.fillStyle = badge.bg || '#FFF8E3';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = badge.color || INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.text, 0, 0.5);
  ctx.restore();
}

function drawCoopBanner(ctx, banner, yPos = 96) {
  if (!banner) return;
  const u = clamp(banner.age / banner.life, 0, 1);
  const alpha = u < 0.12 ? u / 0.12 : u > 0.8 ? (1 - u) / 0.2 : 1;
  const pop = u < 0.18 ? easeOutBack(u / 0.18) : 1;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(LOGICAL_W / 2, yPos);
  ctx.scale(pop, pop);

  ctx.font = `700 11.8px ${FONT_STACK}`;
  const tw = ctx.measureText(banner.text).width;
  const bw = Math.min(LOGICAL_W - 20, tw + 46);
  const bh = 30;

  traceRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 15);
  ctx.fillStyle = banner.bg || '#FFF8DF';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const face = getExtraSprite('partner_face');
  if (face) {
    ctx.drawImage(face, -bw / 2 + 2, -14, 28, 28);
  } else {
    ctx.beginPath();
    ctx.arc(-bw / 2 + 16, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#FAD2B4';
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = banner.color || INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(banner.text, -bw / 2 + 34, 0.5);
  ctx.restore();
}

function createAudioHelper(options) {
  const s = options.sound || null;
  const playSfx = typeof options.playSfx === 'function' ? options.playSfx : null;
  return {
    play(name, arg) {
      try {
        if (s && typeof s[name] === 'function') {
          s[name](arg);
        } else if (playSfx) {
          playSfx(name, arg);
        }
      } catch {
        // Never fail on audio
      }
    },
  };
}

function createCoopBridge(gameId, options, onPacket) {
  const raw = options.coop && typeof options.coop === 'object' ? options.coop : null;
  const enabled = Boolean(raw && raw.enabled);
  const myWho = raw?.myWho || (raw?.role === 'guest' || raw?.role === 'spotter' ? 'her' : 'you');
  const partnerName = raw?.partnerName || options.partnerName || 'Maya';
  const role = raw?.role || 'host';
  const seenPacketIds = new Set();
  let pktSeq = 0;

  function send(type, payload = {}) {
    if (!enabled || typeof raw?.send !== 'function') return;
    pktSeq += 1;
    const pkt = {
      id: `${gameId}_${myWho}_${pktSeq}_${Date.now()}`,
      game: gameId,
      type,
      from: myWho,
      ...payload,
    };
    try {
      raw.send(pkt);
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
      }
    },
  };
}

// ============================================================================
// MINI-GAME 1: TEA-TABLE 4x4 COZY MERGE (startTeaMergeGame)
// ============================================================================

export function startTeaMergeGame(canvas, options = {}) {
  initExtraSprites();

  const ctx = canvas.getContext('2d');
  let dpr = setupHighDpiCanvas(canvas);
  const audio = createAudioHelper(options);
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;
  const petName = options.petName || 'Miso';

  const rng = createSeededRng(options.coop?.seed);

  // Board geometry on 340x400 logical canvas
  const GRID_N = 4;
  const CELL_SIZE = 50;
  const CELL_GAP = 5;
  const GRID_W = GRID_N * CELL_SIZE + (GRID_N - 1) * CELL_GAP; // 215
  const GRID_X = Math.round((LOGICAL_W - GRID_W) / 2); // 62
  const GRID_Y = 88;
  const CLOTH_RECT = { x: GRID_X - 10, y: GRID_Y - 10, w: GRID_W + 20, h: GRID_W + 20 }; // 52..287, 78..313

  const CRAVING_RECTS = [
    { x: 10, y: 8, w: 156, h: 62 },
    { x: 174, y: 8, w: 156, h: 62 },
  ];

  // Bottom dock controls (y: 324..392) - roomier Whisk & Steam hit targets!
  const WHISK_BTN = { x: 8, y: 326, w: 108, h: 62 };
  const STEAM_BTN = { x: 224, y: 326, w: 108, h: 62 };
  const UNDO_BTN = { x: 296, y: 266, w: 38, h: 38 };

  const teaJuice = createJuiceState();
  const teaFever = createFeverState();
  const teaParticles = createParticlePool();
  const teaPopups = [];
  const DPAD_CX = 170;
  const DPAD_CY = 357;
  const DPAD_BTNS = {
    up:    { x: DPAD_CX - 18, y: DPAD_CY - 34, w: 36, h: 24, dir: 'up' },
    down:  { x: DPAD_CX - 18, y: DPAD_CY + 10, w: 36, h: 24, dir: 'down' },
    left:  { x: DPAD_CX - 46, y: DPAD_CY - 12, w: 28, h: 24, dir: 'left' },
    right: { x: DPAD_CX + 18, y: DPAD_CY - 12, w: 28, h: 24, dir: 'right' },
  };

  const TARGET_CRAVINGS = 6;

  let destroyed = false;
  let completed = false;
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let phase = 'play'; // 'play' | 'finale' | 'done'
  let finaleTimer = 0;

  let nextTileUid = 1;
  let score = 0;
  let moves = 0;
  let highestTier = 1;
  let cravingsServed = 0;
  let cravingStreak = 0;
  let lastCravingTime = -99;
  let undoCharges = 2;
  let undoSnapshot = null;
  let steamCharges = 2;
  let steamMode = false;
  let harmonyCount = 0;
  let lastActor = null;
  let pendingAutoCheckTimer = 0;

  // 4x4 grid of null or { uid, tier, animX, animY, scale, pulse, mergedPop, steamFx }
  let grid = Array.from({ length: GRID_N }, () => Array(GRID_N).fill(null));

  // Two cozy cravings: Partner & Pet
  const cravings = [
    { who: 'partner', label: options.coop?.partnerName || options.partnerName || 'Maya', tier: 3, rewardCoins: 6, mat: 'berries', pop: 1, flash: 0 },
    { who: 'pet', label: petName, tier: 4, rewardCoins: 8, mat: 'yarn', pop: 1, flash: 0 },
  ];

  const COOP_HINT_BTN = { x: 298, y: 270, w: 34, h: 32 };
  let hintSendMode = false;
  // Visual FX queues
  const flights = [];
  const particles = [];
  const badges = [];
  const steamClouds = [];
  let banner = null;

  // Drag / Swipe / Tap interaction state
  let pointerState = null; // { pointerId, startX, startY, curX, curY, cell, tileUid, tileTier, isDraggingTile, moved }
  let hoveredDpad = null;

  // Co-Op live state (partner ghost cursor & directional hint arrow)
  let partnerCursor = { x: LOGICAL_W / 2, y: 200, tx: LOGICAL_W / 2, ty: 200, active: false, fade: 0 };
  let partnerHint = null; // { dir, age, life }
  let lastCursorSendAt = 0;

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

  function serializeGrid() {
    return grid.map((row) => row.map((cell) => (cell ? cell.tier : 0)));
  }

  function applySerializedGrid(matrix) {
    if (!Array.isArray(matrix) || matrix.length !== GRID_N) return;
    for (let r = 0; r < GRID_N; r++) {
      if (!Array.isArray(matrix[r])) continue;
      for (let c = 0; c < GRID_N; c++) {
        const t = Number(matrix[r][c]) || 0;
        if (t >= 1 && t <= 8) {
          const prev = grid[r][c];
          const pos = cellCenter(r, c);
          if (prev && prev.tier === t) {
            prev.animX = pos.x;
            prev.animY = pos.y;
          } else {
            grid[r][c] = {
              uid: nextTileUid++,
              tier: t,
              animX: pos.x,
              animY: pos.y,
              scale: 1.14,
              mergedPop: 0.25,
              steamFx: 0,
            };
          }
          if (t > highestTier) highestTier = t;
        } else {
          grid[r][c] = null;
        }
      }
    }
  }

  function spawnParticles(x, y, count = 8, types = ['sparkle', 'heart']) {
    const palette = ['#FFE27A', '#F394A4', '#A2D488', '#FFF6D0'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 34 + Math.random() * 76;
      particles.push({
        type: types[i % types.length],
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        size: 4.5 + Math.random() * 4.2,
        color: palette[i % palette.length],
        age: 0,
        life: 0.55 + Math.random() * 0.3,
      });
    }
  }

  function spawnSteamPlume(x, y) {
    for (let i = 0; i < 8; i++) {
      steamClouds.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 22,
        vy: -24 - Math.random() * 34,
        r: 7 + Math.random() * 7,
        age: 0,
        life: 0.62 + Math.random() * 0.24,
      });
    }
  }

  function addBadge(x, y, text, bg = '#FFF8E2', color = INK) {
    badges.push({ x, y, text, bg, color, age: 0, life: 1.05 });
  }

  function showBanner(text, bg = '#FFF7DE', color = INK) {
    banner = { text, bg, color, age: 0, life: 2.0 };
  }

  function pickNextCravingTier(otherTier) {
    // Keep cravings friendly and achievable relative to board progress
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
      scale: 0.2,
      mergedPop: 0,
      steamFx: 0,
    };
    grid[pick.r][pick.c] = tile;
    if (tier > highestTier) highestTier = tier;
    return { r: pick.r, c: pick.c, tile };
  }

  function emitProgress() {
    if (destroyed || !onProgress) return;
    const best = getTierDef(highestTier);
    try {
      onProgress({
        score,
        moves,
        highestTier,
        highestTreat: best.name,
        cravingsServed,
        total: TARGET_CRAVINGS,
        canCollectEarly: moves >= 4 || cravingsServed >= 1,
        statusText: `Served: ${cravingsServed}/${TARGET_CRAVINGS} | Top: ${best.short} | Score: ${score}`,
        hintText: steamMode
          ? 'Tap any treat to Steam +1 tier!'
          : 'Swipe, use D-pad, or drag matching treats together!',
      });
    } catch {
      // Ignore host callback error
    }
  }

  function creditHarmony(actorWho) {
    if (!coop.enabled) return;
    if (lastActor && lastActor !== actorWho) {
      harmonyCount += 1;
      addBadge(LOGICAL_W / 2, GRID_Y + 8, `Harmony +3 Coins!`, '#EBF9E5', '#2F6836');
    }
    lastActor = actorWho;
  }

  function launchCravingFulfillment(slotIdx, r, c, fromRemote = false) {
    const tile = grid[r]?.[c];
    const crav = cravings[slotIdx];
    if (!tile || !crav || tile.tier !== crav.tier) return false;

    const fromPos = cellCenter(r, c);
    const box = CRAVING_RECTS[slotIdx];
    const toPos = { x: box.x + box.w - 30, y: box.y + box.h / 2 };
    const servedTier = tile.tier;
    const tierDef = getTierDef(servedTier);

    grid[r][c] = null;
    undoSnapshot = null;
    cravingsServed += 1;
    cravingStreak = elapsed - lastCravingTime <= 12.0 ? Math.min(3, cravingStreak + 1) : 1;
    lastCravingTime = elapsed;
    triggerHitstop(teaJuice, 30);
    const feverHit = addFeverCharge(teaFever, cravingStreak >= 2 ? 42 : 30);
    playCozyHaptic(feverHit ? 'fever' : 'merge');
    const rawBonusPts = tierDef.score * 2 + 25 + (cravingStreak >= 2 ? cravingStreak * 15 : 0);
    const bonusPts = Math.round(rawBonusPts * getFeverMultiplier(teaFever));
    score += bonusPts;
    teaParticles.spawnBurst(fromPos.x, fromPos.y, cravingStreak >= 2 ? 16 : 11, ['#FFE37A', '#F49EA8', '#8BC074', '#FFF6DC']);
    if (feverHit) {
      spawnPopup(teaPopups, LOGICAL_W / 2, 118, 'OVEN GLOW x1.5!', '#8C4D10', { bg: '#FFE58A', fontSize: 12.5, life: 1.25 });
    } else if (cravingStreak >= 2) {
      spawnPopup(teaPopups, fromPos.x, fromPos.y - 26, `Craving x${cravingStreak}!`, '#8C2F48', { bg: '#FFEAF0', fontSize: 11, life: 1.0 });
    }

    // Earn a fresh Steam +1 charge every 2 cravings served
    if (cravingsServed % 2 === 0 && steamCharges < 3) {
      steamCharges += 1;
      addBadge(STEAM_BTN.x + STEAM_BTN.w / 2, STEAM_BTN.y - 6, '+1 Steam Charge!', '#E9F7E4', '#2D6434');
    }

    flights.push({
      tier: servedTier,
      slotIdx,
      sx: fromPos.x,
      sy: fromPos.y,
      cx: lerp(fromPos.x, toPos.x, 0.5) + (slotIdx === 0 ? -36 : 36),
      cy: Math.min(fromPos.y, toPos.y) - 42,
      tx: toPos.x,
      ty: toPos.y,
      age: 0,
      dur: 0.46,
    });

    crav.flash = 0.6;
    const otherTier = cravings[slotIdx === 0 ? 1 : 0].tier;
    crav.tier = pickNextCravingTier(otherTier);
    crav.pop = 0.25;
    crav.rewardCoins = 4 + crav.tier * 2;

    audio.play('chime', Math.min(7, servedTier));
    audio.play('bell');
    spawnParticles(fromPos.x, fromPos.y, 10, ['heart', 'sparkle']);
    addBadge(fromPos.x, fromPos.y - 10, `Served ${tierDef.short}! +${bonusPts}`, '#FFEAF0', '#8C2F48');

    if (!fromRemote && coop.enabled) {
      creditHarmony(coop.myWho);
      coop.send('tea_craving_serve', {
        slotIdx,
        r,
        c,
        board: serializeGrid(),
        cravings: cravings.map((x) => ({ tier: x.tier, rewardCoins: x.rewardCoins })),
        cravingsServed,
        score,
        highestTier,
      });
    }

    // Keep at least 2 tiles on the board so play always feels lively
    let remaining = 0;
    for (let rr = 0; rr < GRID_N; rr++) {
      for (let cc = 0; cc < GRID_N; cc++) {
        if (grid[rr][cc]) remaining += 1;
      }
    }
    if (remaining < 2) {
      spawnRandomTile(1);
    }

    emitProgress();

    if (cravingsServed >= TARGET_CRAVINGS && phase === 'play') {
      beginTeaFinale('Cozy Tea Table Served!');
    }
    return true;
  }

  function checkAutoCravings() {
    if (phase !== 'play') return false;
    let servedAny = false;
    for (let slotIdx = 0; slotIdx < cravings.length; slotIdx++) {
      if (phase !== 'play') break;
      const targetTier = cravings[slotIdx].tier;
      for (let r = 0; r < GRID_N; r++) {
        let matchedSlot = false;
        for (let c = 0; c < GRID_N; c++) {
          if (grid[r][c] && grid[r][c].tier === targetTier) {
            if (launchCravingFulfillment(slotIdx, r, c, false)) {
              servedAny = true;
              matchedSlot = true;
            }
            break;
          }
        }
        if (matchedSlot) break;
      }
    }
    return servedAny;
  }

  function hasAnySlideMove() {
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const cur = grid[r][c];
        if (!cur) return true;
        if (r + 1 < GRID_N && grid[r + 1][c] && grid[r + 1][c].tier === cur.tier && cur.tier < 8) return true;
        if (c + 1 < GRID_N && grid[r][c + 1] && grid[r][c + 1].tier === cur.tier && cur.tier < 8) return true;
      }
    }
    return false;
  }

  function triggerWhiskSmalls(isAuto = false, fromRemote = false) {
    if (phase !== 'play') return false;

    const candidates = [];
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        if (grid[r][c]) {
          candidates.push({ r, c, tier: grid[r][c].tier });
        }
      }
    }
    if (candidates.length === 0) return false;

    // Prefer T1-T2 small tiles; if none exist and board is packed, whisk lowest tiles so player is never stuck
    let smalls = candidates.filter((x) => x.tier <= 2);
    if (smalls.length === 0) {
      if (!isAuto && candidates.length < GRID_N * GRID_N) {
        showBanner('No Sugar or Honey crumbs left to whisk!', '#FFF6E4', INK);
        audio.play('woodClick');
        return false;
      }
      smalls = candidates;
    }
    smalls.sort((a, b) => a.tier - b.tier);
    const toRemove = smalls.slice(0, Math.min(2, smalls.length));

    for (const item of toRemove) {
      const pos = cellCenter(item.r, item.c);
      grid[item.r][item.c] = null;
      spawnParticles(pos.x, pos.y, 7, ['sparkle']);
      score += 6;
    }

    steamMode = false;
    audio.play('paper');
    audio.play('pop');
    addBadge(
      LOGICAL_W / 2,
      GRID_Y + GRID_W / 2,
      isAuto ? 'Auto-Whisked Crumbs!' : `Whisked ${toRemove.length} Smalls!`,
      '#FFF5D8',
      '#7B4A1D'
    );

    // Ensure board never becomes empty
    let countAfter = 0;
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        if (grid[r][c]) countAfter += 1;
      }
    }
    if (countAfter === 0) {
      spawnRandomTile(1);
      spawnRandomTile(1);
    }

    if (!fromRemote && coop.enabled) {
      coop.send('tea_whisk', {
        board: serializeGrid(),
        score,
        isAuto,
      });
    }
    emitProgress();
    return true;
  }

  function applySteamUpgrade(r, c, fromRemote = false, actorLabel = null) {
    if (phase !== 'play') return false;
    const tile = grid[r]?.[c];
    if (!tile || tile.tier >= 8) return false;

    if (!fromRemote) {
      if (steamCharges <= 0) return false;
      steamCharges -= 1;
    }

    tile.tier += 1;
    tile.scale = 1.24;
    tile.mergedPop = 0.35;
    tile.steamFx = 0.85;
    const def = getTierDef(tile.tier);
    score += def.score;
    if (tile.tier > highestTier) highestTier = tile.tier;

    const pos = cellCenter(r, c);
    spawnSteamPlume(pos.x, pos.y);
    spawnParticles(pos.x, pos.y, 10, ['sparkle', 'heart']);
    audio.play('syrup');
    audio.play('chime', Math.min(7, tile.tier));

    if (fromRemote) {
      showBanner(`${actorLabel || coop.partnerName} steamed ${def.short} +1!`, '#EBF9E5', '#2F6836');
      creditHarmony('partner');
    } else {
      addBadge(pos.x, pos.y - 14, `Steamed ${def.short}!`, '#EBF9E5', '#2F6836');
      if (coop.enabled) {
        creditHarmony(coop.myWho);
        coop.send('tea_steam', {
          r,
          c,
          board: serializeGrid(),
          score,
          highestTier,
          actorName: coop.myWho === 'her' ? coop.partnerName : 'Partner',
        });
      }
    }

    steamMode = false;
    emitProgress();

    if (tile.tier >= 8) {
      beginTeaFinale('Royal Tea Tier Crafted!');
      return true;
    }

    pendingAutoCheckTimer = 0.24;
    return true;
  }

  function performDirectDragMerge(fromR, fromC, toR, toC, fromRemote = false) {
    if (phase !== 'play') return false;
    if (fromR === toR && fromC === toC) return false;
    const src = grid[fromR]?.[fromC];
    const dst = grid[toR]?.[toC];
    if (!src || !dst || src.tier !== dst.tier || src.tier >= 8) return false;

    const newTier = dst.tier + 1;
    const fromPos = cellCenter(fromR, fromC);
    const toPos = cellCenter(toR, toC);
    const def = getTierDef(newTier);

    grid[fromR][fromC] = null;
    grid[toR][toC] = {
      uid: nextTileUid++,
      tier: newTier,
      animX: lerp(fromPos.x, toPos.x, 0.72),
      animY: lerp(fromPos.y, toPos.y, 0.72),
      scale: 1.24,
      mergedPop: 0.34,
      steamFx: 0,
    };

    moves += 1;
    score += def.score;
    if (newTier > highestTier) highestTier = newTier;

    spawnParticles(toPos.x, toPos.y, 9, ['sparkle', 'heart']);
    addBadge(toPos.x, toPos.y - 12, `${def.short}! +${def.score}`, '#FFF8DF', INK);
    audio.play('chime', Math.min(7, newTier - 1));
    audio.play('pop');

    if (!fromRemote) {
      spawnRandomTile();
      if (coop.enabled) {
        creditHarmony(coop.myWho);
        coop.send('tea_drag_merge', {
          fromR,
          fromC,
          toR,
          toC,
          board: serializeGrid(),
          score,
          highestTier,
          moves,
        });
      }
    }

    emitProgress();
    if (newTier >= 8) {
      beginTeaFinale('Royal Tea Tier Crafted!');
      return true;
    }

    pendingAutoCheckTimer = 0.22;
    if (!hasAnySlideMove()) {
      triggerWhiskSmalls(true, fromRemote);
    }
    return true;
  }

  function performBoardSlide(dir, fromRemote = false) {
    if (phase !== 'play') return false;
    steamMode = false;

    const mergedMask = Array.from({ length: GRID_N }, () => Array(GRID_N).fill(false));
    let moved = false;
    let mergeCount = 0;
    let bestMergedTier = 0;

    const dr = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    const dc = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    if (dr === 0 && dc === 0) return false;

    const preSlideSnap = {
      board: serializeGrid(),
      score,
      highestTier,
      moves,
    };

    const rows = dr === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];
    const cols = dc === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];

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
          } else if (target.tier === tile.tier && tile.tier < 8 && !mergedMask[tr][tc]) {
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
          const target = grid[nr][nc];
          grid[r][c] = null;

          if (target) {
            const newTier = target.tier + 1;
            const destPos = cellCenter(nr, nc);
            grid[nr][nc] = {
              uid: nextTileUid++,
              tier: newTier,
              animX: lerp(originPos.x, destPos.x, 0.65),
              animY: lerp(originPos.y, destPos.y, 0.65),
              scale: 1.24,
              mergedPop: 0.34,
              steamFx: 0,
            };
            mergedMask[nr][nc] = true;
            mergeCount += 1;
            if (newTier > bestMergedTier) bestMergedTier = newTier;
            if (newTier > highestTier) highestTier = newTier;

            const def = getTierDef(newTier);
            score += def.score;
            spawnParticles(destPos.x, destPos.y, 7 + newTier, ['sparkle', 'heart']);
            addBadge(destPos.x, destPos.y - 10, `${def.short} +${def.score}`, '#FFF8DF', INK);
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

    if (!coop.enabled && !fromRemote) {
      undoSnapshot = preSlideSnap;
    }
    moves += 1;
    if (mergeCount > 0) {
      audio.play('chime', Math.min(7, bestMergedTier - 1));
      if (mergeCount >= 2) {
        score += mergeCount * 12;
        addBadge(LOGICAL_W / 2, GRID_Y - 2, `Combo x${mergeCount}!`, '#FFEAF0', '#8C2F48');
      }
    } else {
      audio.play('woodClick');
    }

    if (!fromRemote) {
      spawnRandomTile();
      if (coop.enabled) {
        creditHarmony(coop.myWho);
        coop.send('tea_move', {
          dir,
          board: serializeGrid(),
          score,
          highestTier,
          moves,
        });
      }
    }

    emitProgress();

    if (highestTier >= 8) {
      beginTeaFinale('Royal Tea Tier Crafted!');
      return true;
    }

    pendingAutoCheckTimer = 0.22;
    if (!hasAnySlideMove()) {
      triggerWhiskSmalls(true, fromRemote);
    }
    return true;
  }

  let finaleTitle = 'Cozy Tea Table Served!';

  function beginTeaFinale(titleText) {
    if (phase !== 'play') return;
    finaleTitle = titleText;
    phase = 'finale';
    finaleTimer = 0;
    audio.play('celebrate');
    spawnParticles(LOGICAL_W / 2, GRID_Y + GRID_W / 2, 22, ['heart', 'sparkle']);
    showBanner(titleText, '#FFF6D4', '#7C4818');
  }

  function finishAndReport() {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';
    const bestDef = getTierDef(highestTier);
    const harmonyBonus = coop.enabled ? Math.min(18, harmonyCount * 3 + 4) : 0;
    const coins = Math.min(68, 22 + cravingsServed * 5 + Math.floor(score / 42) + harmonyBonus);

    try {
      onComplete?.({
        gameId: 'teaMerge',
        title: finaleTitle,
        summary: `Top Treat: ${bestDef.name} | Cravings: ${cravingsServed} | Score ${score}`,
        coins,
        berries: cravingsServed >= 3 ? 2 : 1,
        yarn: highestTier >= 5 ? 2 : 1,
        oak: highestTier >= 6 ? 2 : 1,
        score,
        highestTier,
        highestTreat: bestDef.name,
        cravingsServed,
        harmonyBonus,
        hadFever: teaFever.triggeredCount > 0,
      });
    } catch {
      // Ignore host callback error
    }
  }

  // Co-Op event receiver
  const coop = createCoopBridge('teaMerge', options, (pkt) => {
    if (destroyed || phase === 'done') return;
    switch (pkt.type) {
      case 'tea_cursor':
        partnerCursor.tx = clamp(Number(pkt.x) || LOGICAL_W / 2, 12, LOGICAL_W - 12);
        partnerCursor.ty = clamp(Number(pkt.y) || 200, 12, LOGICAL_H - 12);
        partnerCursor.active = Boolean(pkt.active);
        partnerCursor.fade = 1;
        break;
      case 'tea_hint':
        if (['up', 'down', 'left', 'right'].includes(pkt.dir)) {
          partnerHint = { dir: pkt.dir, age: 0, life: 2.2 };
          audio.play('pop');
          showBanner(`${coop.partnerName} hints: Slide ${pkt.dir.toUpperCase()}!`, '#EBF7FF', '#28567A');
        }
        break;
      case 'tea_move':
        if (Array.isArray(pkt.board)) {
          applySerializedGrid(pkt.board);
          if (Number.isFinite(pkt.score)) score = Math.max(score, pkt.score);
          if (Number.isFinite(pkt.moves)) moves = Math.max(moves, pkt.moves);
          creditHarmony('partner');
          audio.play('pop');
          emitProgress();
        } else if (pkt.dir) {
          performBoardSlide(pkt.dir, true);
        }
        break;
      case 'tea_drag_merge':
        if (Array.isArray(pkt.board)) {
          applySerializedGrid(pkt.board);
          if (Number.isFinite(pkt.score)) score = Math.max(score, pkt.score);
          if (Number.isFinite(pkt.moves)) moves = Math.max(moves, pkt.moves);
          creditHarmony('partner');
          audio.play('chime', 4);
          emitProgress();
        } else {
          performDirectDragMerge(pkt.fromR, pkt.fromC, pkt.toR, pkt.toC, true);
        }
        break;
      case 'tea_steam':
        if (Number.isInteger(pkt.r) && Number.isInteger(pkt.c)) {
          if (!applySteamUpgrade(pkt.r, pkt.c, true, pkt.actorName || coop.partnerName) && Array.isArray(pkt.board)) {
            applySerializedGrid(pkt.board);
          }
        } else if (Array.isArray(pkt.board)) {
          applySerializedGrid(pkt.board);
        }
        break;
      case 'tea_whisk':
        if (Array.isArray(pkt.board)) {
          applySerializedGrid(pkt.board);
          audio.play('paper');
          showBanner(`${coop.partnerName} whisked small crumbs!`, '#FFF7DE', INK);
          emitProgress();
        }
        break;
      case 'tea_craving_serve':
        if (Array.isArray(pkt.board)) {
          applySerializedGrid(pkt.board);
          if (Array.isArray(pkt.cravings)) {
            pkt.cravings.forEach((cData, i) => {
              if (cravings[i] && Number.isFinite(cData?.tier)) {
                cravings[i].tier = clamp(cData.tier, 2, 7);
                cravings[i].rewardCoins = cData.rewardCoins || cravings[i].rewardCoins;
                cravings[i].flash = 0.5;
              }
            });
          }
          if (Number.isFinite(pkt.cravingsServed)) cravingsServed = Math.max(cravingsServed, pkt.cravingsServed);
          if (Number.isFinite(pkt.score)) score = Math.max(score, pkt.score);
          audio.play('bell');
          creditHarmony('partner');
          emitProgress();
        }
        break;
      default:
        break;
    }
  });

  // Seed initial cozy board: 4 starter tiles so players can immediately merge or swipe!
  spawnRandomTile(1);
  spawnRandomTile(1);
  spawnRandomTile(2);
  spawnRandomTile(2);

  // ---- Input Handling ----

  function handlePointerDown(ev) {
    if (destroyed || phase !== 'play') return;
    ev.preventDefault();
    const pt = getLogicalPoint(canvas, ev);

    if (coop.enabled) {
      coop.send('tea_cursor', { x: pt.x, y: pt.y, active: true });
    }

    // 1. Whisk Smalls button
    if (pointInRect(pt.x, pt.y, WHISK_BTN)) {
      undoSnapshot = null;
      triggerWhiskSmalls(false, false);
      return;
    }

    // 1b. 1-step Slide Undo (right rail in solo mode)
    if (!coop.enabled && pointInRect(pt.x, pt.y, UNDO_BTN)) {
      if (undoCharges > 0 && undoSnapshot) {
        undoCharges -= 1;
        applySerializedGrid(undoSnapshot.board);
        score = undoSnapshot.score;
        highestTier = undoSnapshot.highestTier;
        moves = undoSnapshot.moves;
        undoSnapshot = null;
        audio.play('paper');
        playCozyHaptic('soft');
        spawnPopup(teaPopups, LOGICAL_W / 2, 260, 'Slide Undone!', '#6E4B39', { bg: '#FFF8E3', fontSize: 11, life: 0.8 });
        emitProgress();
      } else {
        audio.play('woodClick');
      }
      return;
    }

    // 2. Steam +1 button
    if (pointInRect(pt.x, pt.y, STEAM_BTN)) {
      if (steamCharges <= 0) {
        audio.play('woodClick');
        showBanner('Serve 2 cravings for a fresh Steam +1!', '#FFF4E0', INK);
        return;
      }
      if (steamMode) {
        // Second tap on Steam button auto-steams the best tile < 8!
        let best = null;
        for (let r = 0; r < GRID_N; r++) {
          for (let c = 0; c < GRID_N; c++) {
            const t = grid[r][c];
            if (t && t.tier < 8) {
              if (!best || t.tier > best.tier) best = { r, c, tier: t.tier };
            }
          }
        }
        if (best) applySteamUpgrade(best.r, best.c, false);
        else steamMode = false;
      } else {
        steamMode = true;
        audio.play('pop');
        showBanner('Tap any treat to Steam +1 tier!', '#EBF9E5', '#2F6836');
        emitProgress();
      }
      return;
    }

    // 2b. Co-Op touch Hint Arrow toggle on right rail
    if (coop.enabled && pointInRect(pt.x, pt.y, COOP_HINT_BTN)) {
      hintSendMode = !hintSendMode;
      audio.play('pop');
      showBanner(
        hintSendMode ? 'Tap any D-pad arrow to send a Hint!' : 'Hint mode off',
        '#EBF7FF',
        '#28567A'
      );
      return;
    }

    // 3. On-canvas 4-way Oak D-Pad
    for (const btn of Object.values(DPAD_BTNS)) {
      if (pointInRect(pt.x, pt.y, btn)) {
        hoveredDpad = btn.dir;
        if ((ev.shiftKey || hintSendMode) && coop.enabled) {
          hintSendMode = false;
          coop.send('tea_hint', { dir: btn.dir });
          addBadge(DPAD_CX, DPAD_CY - 22, `Sent ${btn.dir.toUpperCase()} hint!`, '#EBF7FF', '#28567A');
          audio.play('pop');
        } else {
          performBoardSlide(btn.dir, false);
        }
        return;
      }
    }

    // 4. Tapping a craving bubble automatically serves any matching tile on board!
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
        addBadge(CRAVING_RECTS[i].x + 78, CRAVING_RECTS[i].y + 58, `Merge to ${getTierDef(targetTier).short}!`, '#FFF8DF', INK);
        return;
      }
    }

    // 5. Board cell interaction (Steam target, tap-to-serve craving, direct drag-to-merge, or swipe)
    const cell = pointToCell(pt.x, pt.y);
    if (steamMode && cell && grid[cell.r][cell.c]) {
      applySteamUpgrade(cell.r, cell.c, false);
      return;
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
      isDraggingTile: false,
      moved: false,
    };

    try {
      canvas.setPointerCapture?.(ev.pointerId);
    } catch {
      // Ignore capture errors
    }
  }

  function handlePointerMove(ev) {
    if (destroyed) return;
    const pt = getLogicalPoint(canvas, ev);

    if (coop.enabled && nowMs() - lastCursorSendAt > 65) {
      lastCursorSendAt = nowMs();
      coop.send('tea_cursor', { x: pt.x, y: pt.y, active: true });
    }

    if (!pointerState || pointerState.pointerId !== ev.pointerId) return;
    pointerState.curX = pt.x;
    pointerState.curY = pt.y;
    const dist = Math.hypot(pt.x - pointerState.startX, pt.y - pointerState.startY);
    if (dist > 10) {
      pointerState.moved = true;
      if (pointerState.tileTier > 0) {
        pointerState.isDraggingTile = true;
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

    // Check direct drag-onto-matching-tile first!
    if (ps.isDraggingTile && ps.cell && ps.tileTier > 0) {
      let bestMatch = null;
      let bestDist = CELL_SIZE * 0.85;
      for (let r = 0; r < GRID_N; r++) {
        for (let c = 0; c < GRID_N; c++) {
          if (r === ps.cell.r && c === ps.cell.c) continue;
          const cand = grid[r][c];
          if (!cand || cand.tier !== ps.tileTier || cand.tier >= 8) continue;
          const pos = cellCenter(r, c);
          const d = Math.hypot(pt.x - pos.x, pt.y - pos.y);
          if (d < bestDist) {
            bestDist = d;
            bestMatch = { r, c };
          }
        }
      }
      if (bestMatch) {
        performDirectDragMerge(ps.cell.r, ps.cell.c, bestMatch.r, bestMatch.c, false);
        return;
      }
    }

    // If dragged >= 22px, execute 2048 slide (or send Co-Op directional hint)
    if (dist >= 22) {
      const dir = Math.abs(dx) >= Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left')
        : (dy > 0 ? 'down' : 'up');
      if (hintSendMode && coop.enabled) {
        hintSendMode = false;
        coop.send('tea_hint', { dir });
        addBadge(LOGICAL_W / 2, GRID_Y + 12, `Sent ${dir.toUpperCase()} hint!`, '#EBF7FF', '#28567A');
        audio.play('pop');
      } else {
        performBoardSlide(dir, false);
      }
      return;
    }

    // Short tap on a tile: serve matching craving if ready!
    if (ps.cell && grid[ps.cell.r][ps.cell.c]) {
      const tapped = grid[ps.cell.r][ps.cell.c];
      for (let i = 0; i < cravings.length; i++) {
        if (cravings[i].tier === tapped.tier) {
          launchCravingFulfillment(i, ps.cell.r, ps.cell.c, false);
          return;
        }
      }
      audio.play('woodClick');
    }
  }

  function handleKeyDown(ev) {
    const tag = ev.target?.tagName?.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || ev.target?.isContentEditable) return;
    if (destroyed || phase !== 'play') return;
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
      addBadge(DPAD_CX, DPAD_CY - 22, `Sent ${dir.toUpperCase()} hint!`, '#EBF7FF', '#28567A');
      audio.play('pop');
    } else {
      performBoardSlide(dir, false);
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('pointercancel', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('keydown', handleKeyDown, { signal: abortCtrl.signal });
  }

  // ---- Update Loop ----

  function update(dt) {
    elapsed += dt;
    updateFeverState(teaFever, dt);
    teaParticles.update(dt);
    if (consumeHitstop(teaJuice, dt)) {
      return;
    }

    if (pendingAutoCheckTimer > 0) {
      pendingAutoCheckTimer -= dt;
      if (pendingAutoCheckTimer <= 0) {
        checkAutoCravings();
      }
    }

    // Smooth tile interpolation & pop animations
    const followRate = Math.min(1, dt * 18);
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const tile = grid[r][c];
        if (!tile) continue;
        const pos = cellCenter(r, c);
        tile.animX = lerp(tile.animX, pos.x, followRate);
        tile.animY = lerp(tile.animY, pos.y, followRate);
        tile.scale = lerp(tile.scale, 1, Math.min(1, dt * 14));
        if (tile.mergedPop > 0) tile.mergedPop = Math.max(0, tile.mergedPop - dt);
        if (tile.steamFx > 0) tile.steamFx = Math.max(0, tile.steamFx - dt);
      }
    }

    for (const cr of cravings) {
      cr.pop = lerp(cr.pop, 1, Math.min(1, dt * 10));
      if (cr.flash > 0) cr.flash = Math.max(0, cr.flash - dt);
    }

    // Curved Bezier craving flights
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      f.age += dt;
      if (f.age >= f.dur) {
        spawnParticles(f.tx, f.ty, 12, ['heart', 'sparkle']);
        flights.splice(i, 1);
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      if (p.age >= p.life) particles.splice(i, 1);
    }

    // Steam clouds
    for (let i = steamClouds.length - 1; i >= 0; i--) {
      const sc = steamClouds[i];
      sc.age += dt;
      sc.x += sc.vx * dt;
      sc.y += sc.vy * dt;
      sc.r += 10 * dt;
      if (sc.age >= sc.life) steamClouds.splice(i, 1);
    }

    // Floating badges
    for (let i = badges.length - 1; i >= 0; i--) {
      badges[i].age += dt;
      if (badges[i].age >= badges[i].life) badges.splice(i, 1);
    }

    if (banner) {
      banner.age += dt;
      if (banner.age >= banner.life) banner = null;
    }

    // Co-Op ghost cursor & directional hint decay
    if (partnerCursor.active) {
      partnerCursor.x = lerp(partnerCursor.x, partnerCursor.tx, Math.min(1, dt * 14));
      partnerCursor.y = lerp(partnerCursor.y, partnerCursor.ty, Math.min(1, dt * 14));
      partnerCursor.fade = Math.max(0, partnerCursor.fade - dt * 0.14);
      if (partnerCursor.fade <= 0.01) partnerCursor.active = false;
    }
    if (partnerHint) {
      partnerHint.age += dt;
      if (partnerHint.age >= partnerHint.life) partnerHint = null;
    }

    if (phase === 'finale') {
      finaleTimer += dt;
      if (finaleTimer >= 1.25) {
        finishAndReport();
      }
    }
  }

  // ---- Render Helpers ----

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

  function drawTabletopBackdrop() {
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    grad.addColorStop(0, '#F5DEC0');
    grad.addColorStop(0.55, '#E9C598');
    grad.addColorStop(1, '#DFB382');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle oak table planks
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 80, 65, 0.14)';
    ctx.lineWidth = 1.5;
    for (let y = 36; y < LOGICAL_H; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_W, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCravingBubbles() {
    for (let i = 0; i < cravings.length; i++) {
      const cr = cravings[i];
      const box = CRAVING_RECTS[i];
      const def = getTierDef(cr.tier);

      // Check if board currently holds a matching tile
      let hasReadyTile = false;
      for (let r = 0; r < GRID_N; r++) {
        for (let c = 0; c < GRID_N; c++) {
          if (grid[r][c] && grid[r][c].tier === cr.tier) hasReadyTile = true;
        }
      }

      ctx.save();
      // Drop shadow
      traceRoundedRect(ctx, box.x + 2, box.y + 3, box.w, box.h, 15);
      ctx.fillStyle = 'rgba(74, 53, 42, 0.16)';
      ctx.fill();

      // Bubble card
      traceRoundedRect(ctx, box.x, box.y, box.w, box.h, 15);
      ctx.fillStyle = hasReadyTile ? '#FFFBE0' : '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = hasReadyTile ? 2.6 : 2.2;
      ctx.strokeStyle = hasReadyTile ? '#D9932B' : INK;
      ctx.stroke();

      // Portrait badge on left
      const faceKey = cr.who === 'partner' ? 'partner_face' : 'pet_face';
      const faceSpr = getExtraSprite(faceKey);
      if (faceSpr) {
        ctx.drawImage(faceSpr, box.x + 6, box.y + 7, 38, 38);
      } else {
        ctx.beginPath();
        ctx.arc(box.x + 25, box.y + 26, 16, 0, Math.PI * 2);
        ctx.fillStyle = '#FAD2B4';
        ctx.fill();
        ctx.stroke();
      }

      // Label under portrait
      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = GRAIN;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cr.label.slice(0, 8), box.x + 25, box.y + 53);

      // Craved treat title & reward tag
      ctx.textAlign = 'left';
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.fillText(def.short, box.x + 48, box.y + 21);

      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = hasReadyTile ? '#2E7037' : '#94623C';
      ctx.fillText(hasReadyTile ? 'Tap to Serve!' : `T${cr.tier} +${cr.rewardCoins}c`, box.x + 48, box.y + 37);

      // Mini saucer circle + craved treat sprite on right
      const iconCx = box.x + box.w - 27;
      const iconCy = box.y + 31;
      ctx.save();
      ctx.translate(iconCx, iconCy);
      const bob = hasReadyTile ? 1 + Math.sin(elapsed * 7) * 0.08 : cr.pop;
      ctx.scale(bob, bob);
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fillStyle = def.tileBg;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = def.tileBorder;
      ctx.stroke();
      drawTeaTreatIcon(cr.tier, 0, 0, 36);
      ctx.restore();

      ctx.restore();
    }
  }

  function drawScallopedTablecloth() {
    const r = CLOTH_RECT;
    ctx.save();

    // Soft cast shadow on oak table
    traceRoundedRect(ctx, r.x + 3, r.y + 5, r.w, r.h, 18);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.18)';
    ctx.fill();

    // Scalloped cream lace rim along all 4 sides
    ctx.fillStyle = '#FFFDF7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    const scallopR = 8;
    const step = 15;
    for (let sx = r.x + 14; sx <= r.x + r.w - 14; sx += step) {
      ctx.beginPath();
      ctx.arc(sx, r.y + 1, scallopR, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, r.y + r.h - 1, scallopR, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    }
    for (let sy = r.y + 14; sy <= r.y + r.h - 14; sy += step) {
      ctx.beginPath();
      ctx.arc(r.x + 1, sy, scallopR, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r.x + r.w - 1, sy, scallopR, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();
      ctx.stroke();
    }

    // Main linen tablecloth face
    traceRoundedRect(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fillStyle = '#FFFBF1';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Soft pastel gingham woven stripes clipped inside cloth
    ctx.save();
    traceRoundedRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 14);
    ctx.clip();
    ctx.fillStyle = 'rgba(242, 180, 168, 0.14)';
    for (let gx = r.x; gx < r.x + r.w; gx += 26) {
      ctx.fillRect(gx, r.y, 12, r.h);
    }
    for (let gy = r.y; gy < r.y + r.h; gy += 26) {
      ctx.fillRect(r.x, gy, r.w, 12);
    }
    ctx.restore();

    // 4x4 recessed linen coaster slots
    for (let row = 0; row < GRID_N; row++) {
      for (let col = 0; col < GRID_N; col++) {
        const cx = GRID_X + col * (CELL_SIZE + CELL_GAP);
        const cy = GRID_Y + row * (CELL_SIZE + CELL_GAP);
        traceRoundedRect(ctx, cx, cy, CELL_SIZE, CELL_SIZE, 11);
        ctx.fillStyle = 'rgba(229, 207, 179, 0.45)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(138, 99, 72, 0.34)';
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawSideRails() {
    // Left rail: Compact 8-tier Cafe Treat Ladder
    ctx.save();
    traceRoundedRect(ctx, 6, 84, 38, 224, 14);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    for (let i = 0; i < TEA_MERGE_TIERS.length; i++) {
      const t = TEA_MERGE_TIERS[i];
      const cy = 102 + i * 26.5;
      const unlocked = t.tier <= highestTier;
      ctx.save();
      ctx.globalAlpha = unlocked ? 1 : 0.36;
      if (t.tier === highestTier) {
        ctx.beginPath();
        ctx.arc(25, cy, 12.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE791';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#C98A28';
        ctx.stroke();
      }
      drawTeaTreatIcon(t.tier, 25, cy, 22);
      ctx.restore();
    }

    // Right rail: Served counter, Score & Co-Op Harmony pill
    traceRoundedRect(ctx, 296, 84, 38, 224, 14);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Served meter
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = GRAIN;
    ctx.fillText('ORDER', 315, 102);
    ctx.font = `700 13px ${FONT_STACK}`;
    ctx.fillStyle = '#C94F64';
    ctx.fillText(`${cravingsServed}/${TARGET_CRAVINGS}`, 315, 118);

    // 6 mini heart pips
    for (let i = 0; i < TARGET_CRAVINGS; i++) {
      const py = 136 + i * 16;
      drawHeart(ctx, 315, py, 4.4, i < cravingsServed ? '#EA7488' : '#EEDCC6');
    }

    // Score
    ctx.font = `700 8.5px ${FONT_STACK}`;
    ctx.fillStyle = GRAIN;
    ctx.fillText('SCORE', 315, 242);
    ctx.font = `700 11.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText(String(score), 315, 256);

    // Co-Op Hint button & Harmony readout
    if (coop.enabled) {
      traceRoundedRect(ctx, COOP_HINT_BTN.x, COOP_HINT_BTN.y, COOP_HINT_BTN.w, COOP_HINT_BTN.h, 9);
      ctx.fillStyle = hintSendMode ? '#CBEBFF' : '#E8F7E2';
      ctx.fill();
      ctx.lineWidth = hintSendMode ? 2 : 1.5;
      ctx.strokeStyle = hintSendMode ? '#3B89B8' : '#6FA862';
      ctx.stroke();
      ctx.font = `700 8px ${FONT_STACK}`;
      ctx.fillStyle = hintSendMode ? '#1F5678' : '#2E6835';
      ctx.fillText(hintSendMode ? 'AIM' : 'HINT', 315, 281);
      ctx.font = `700 9px ${FONT_STACK}`;
      ctx.fillText(`+${harmonyCount * 3}c`, 315, 293);
    } else {
      const canUndo = undoCharges > 0 && Boolean(undoSnapshot);
      ctx.save();
      ctx.globalAlpha = canUndo ? 1 : 0.45;
      traceRoundedRect(ctx, UNDO_BTN.x, UNDO_BTN.y, UNDO_BTN.w, UNDO_BTN.h, 10);
      ctx.fillStyle = canUndo ? '#FFE9B5' : '#F4E8D4';
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.font = `800 8.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.fillText('UNDO', UNDO_BTN.x + UNDO_BTN.w / 2, UNDO_BTN.y + 13);
      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#8F5014';
      ctx.fillText(`x${undoCharges}`, UNDO_BTN.x + UNDO_BTN.w / 2, UNDO_BTN.y + 27);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawTiles() {
    const draggedUid = pointerState && pointerState.isDraggingTile ? pointerState.tileUid : null;
    const draggedTier = pointerState && pointerState.isDraggingTile ? pointerState.tileTier : 0;

    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const tile = grid[r][c];
        if (!tile) continue;
        if (tile.uid === draggedUid) continue; // Draw floating dragged tile on top

        const def = getTierDef(tile.tier);
        const matchesDrag = draggedTier > 0 && tile.tier === draggedTier && tile.tier < 8;
        const matchesCraving = cravings.some((cr) => cr.tier === tile.tier);

        ctx.save();
        ctx.translate(tile.animX, tile.animY);
        const popScale = tile.scale * (matchesDrag ? 1 + Math.sin(elapsed * 9) * 0.05 : 1);
        ctx.scale(popScale, popScale);

        // Soft tile shadow
        traceRoundedRect(ctx, -CELL_SIZE / 2 + 1.5, -CELL_SIZE / 2 + 2.5, CELL_SIZE - 2, CELL_SIZE - 2, 11);
        ctx.fillStyle = 'rgba(74, 53, 42, 0.16)';
        ctx.fill();

        // Tile body
        traceRoundedRect(ctx, -CELL_SIZE / 2 + 1, -CELL_SIZE / 2 + 1, CELL_SIZE - 2, CELL_SIZE - 2, 11);
        ctx.fillStyle = def.tileBg;
        ctx.fill();
        ctx.lineWidth = matchesDrag || steamMode ? 2.6 : 2.1;
        ctx.strokeStyle = matchesDrag
          ? '#4CA864'
          : steamMode && tile.tier < 8
            ? '#64A95B'
            : matchesCraving
              ? '#D9932B'
              : INK;
        ctx.stroke();

        // Pulsing golden ring + tiny dotted upward arrow when matching a craving bubble!
        if (matchesDrag || matchesCraving) {
          const p = 0.5 + 0.5 * Math.sin(elapsed * 8.5);
          traceRoundedRect(ctx, -CELL_SIZE / 2 - 2.5, -CELL_SIZE / 2 - 2.5, CELL_SIZE + 5, CELL_SIZE + 5, 13);
          ctx.lineWidth = matchesCraving ? 2.4 + p * 0.8 : 2;
          ctx.strokeStyle = matchesDrag
            ? 'rgba(104, 198, 124, 0.78)'
            : `rgba(242, 180, 48, ${0.58 + p * 0.42})`;
          ctx.stroke();

          if (matchesCraving && !matchesDrag) {
            const ay = -CELL_SIZE / 2 - 6 - p * 3.5;
            ctx.save();
            ctx.setLineDash([2, 2]);
            ctx.beginPath();
            ctx.moveTo(0, -CELL_SIZE / 2 - 1);
            ctx.lineTo(0, ay - 4);
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = '#D98E1E';
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(-4.5, ay - 1);
            ctx.lineTo(0, ay - 6.5);
            ctx.lineTo(4.5, ay - 1);
            ctx.closePath();
            ctx.fillStyle = '#FFE072';
            ctx.fill();
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = INK;
            ctx.stroke();
            ctx.restore();
          }
        }

        // Treat sprite
        drawTeaTreatIcon(tile.tier, 0, -2, 38);

        // Tier number pill in bottom-right corner
        traceRoundedRect(ctx, 7, 10, 16, 13, 6);
        ctx.fillStyle = def.accent;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.font = `700 8.5px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(tile.tier), 15, 17);

        ctx.restore();
      }
    }

    // Draw floating dragged tile on top
    if (pointerState && pointerState.isDraggingTile && pointerState.tileTier > 0) {
      const def = getTierDef(pointerState.tileTier);
      ctx.save();
      ctx.translate(pointerState.curX, pointerState.curY - 8);
      ctx.rotate(clamp((pointerState.curX - pointerState.startX) * 0.004, -0.18, 0.18));
      ctx.scale(1.12, 1.12);

      traceRoundedRect(ctx, -CELL_SIZE / 2 + 3, -CELL_SIZE / 2 + 6, CELL_SIZE - 2, CELL_SIZE - 2, 11);
      ctx.fillStyle = 'rgba(74, 53, 42, 0.24)';
      ctx.fill();

      traceRoundedRect(ctx, -CELL_SIZE / 2 + 1, -CELL_SIZE / 2 + 1, CELL_SIZE - 2, CELL_SIZE - 2, 11);
      ctx.fillStyle = def.tileBg;
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      drawTeaTreatIcon(pointerState.tileTier, 0, -2, 38);
      ctx.restore();
    }
  }

  function drawPartnerHintArrow() {
    if (!partnerHint) return;
    const u = partnerHint.age / partnerHint.life;
    const alpha = u > 0.75 ? (1 - u) / 0.25 : 1;
    const pulse = Math.sin(elapsed * 10) * 5;
    const cx = LOGICAL_W / 2;
    const cy = GRID_Y + GRID_W / 2;

    ctx.save();
    ctx.globalAlpha = clamp(alpha * 0.9, 0, 1);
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
    ctx.fillStyle = 'rgba(136, 218, 152, 0.85)';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }

  function drawBottomControls() {
    // 1. Whisk Smalls (Free zero-fail booster)
    ctx.save();
    traceRoundedRect(ctx, WHISK_BTN.x + 2, WHISK_BTN.y + 3, WHISK_BTN.w, WHISK_BTN.h, 14);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.18)';
    ctx.fill();
    traceRoundedRect(ctx, WHISK_BTN.x, WHISK_BTN.y, WHISK_BTN.w, WHISK_BTN.h, 14);
    ctx.fillStyle = '#FFF5DC';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Drawn whisk icon
    ctx.save();
    ctx.translate(WHISK_BTN.x + 22, WHISK_BTN.y + 28);
    ctx.rotate(-0.45);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.lineTo(0, -1);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -8, 6.5, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE28A';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(0, 1);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Whisk', WHISK_BTN.x + 38, WHISK_BTN.y + 20);
    ctx.fillText('Smalls', WHISK_BTN.x + 38, WHISK_BTN.y + 34);
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = '#2F6E38';
    ctx.fillText('FREE', WHISK_BTN.x + 38, WHISK_BTN.y + 47);
    ctx.restore();

    // 2. Oak 4-Way D-Pad
    ctx.save();
    ctx.beginPath();
    ctx.arc(DPAD_CX, DPAD_CY, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#D79D66';
    ctx.fill();
    ctx.lineWidth = 2.3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    for (const btn of Object.values(DPAD_BTNS)) {
      const isHinted = partnerHint && partnerHint.dir === btn.dir;
      const isPressed = hoveredDpad === btn.dir;
      traceRoundedRect(ctx, btn.x, btn.y + (isPressed ? 1.5 : 0), btn.w, btn.h, 8);
      ctx.fillStyle = isHinted ? '#B9EBAA' : isPressed ? '#F4CFA0' : '#FFF4DC';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Directional triangle glyph
      const bx = btn.x + btn.w / 2;
      const by = btn.y + btn.h / 2 + (isPressed ? 1.5 : 0);
      ctx.save();
      ctx.translate(bx, by);
      const rot = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[btn.dir];
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.restore();
    }

    // Center brass button cap
    ctx.beginPath();
    ctx.arc(DPAD_CX, DPAD_CY, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#F7CA63';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    // 3. Steam +1 Kettle Booster
    ctx.save();
    ctx.globalAlpha = steamCharges > 0 ? 1 : 0.56;
    traceRoundedRect(ctx, STEAM_BTN.x + 2, STEAM_BTN.y + 3, STEAM_BTN.w, STEAM_BTN.h, 14);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.18)';
    ctx.fill();
    traceRoundedRect(ctx, STEAM_BTN.x, STEAM_BTN.y, STEAM_BTN.w, STEAM_BTN.h, 14);
    ctx.fillStyle = steamMode ? '#CBEFB8' : '#EBF7E4';
    ctx.fill();
    ctx.lineWidth = steamMode ? 2.6 : 2.2;
    ctx.strokeStyle = steamMode ? '#397B40' : INK;
    ctx.stroke();

    // Mini kettle vector
    ctx.save();
    ctx.translate(STEAM_BTN.x + 23, STEAM_BTN.y + 31);
    ctx.beginPath();
    ctx.arc(0, 2, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#97C97E';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -7, 7, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(14, -5);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Steam', STEAM_BTN.x + 41, STEAM_BTN.y + 20);
    ctx.fillText('+1 Tier', STEAM_BTN.x + 41, STEAM_BTN.y + 34);
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillStyle = '#2E6A36';
    ctx.fillText(steamMode ? 'TAP TILE' : `x${steamCharges} Left`, STEAM_BTN.x + 41, STEAM_BTN.y + 47);
    ctx.restore();
  }

  function drawFlightsAndFx() {
    for (const f of flights) {
      const t = easeOutCubic(clamp(f.age / f.dur, 0, 1));
      const inv = 1 - t;
      const x = inv * inv * f.sx + 2 * inv * t * f.cx + t * t * f.tx;
      const y = inv * inv * f.sy + 2 * inv * t * f.cy + t * t * f.ty;
      const sc = lerp(1.15, 0.72, t);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      drawTeaTreatIcon(f.tier, 0, 0, 44);
      ctx.restore();
    }

    for (const sc of steamClouds) {
      const alpha = clamp(1 - sc.age / sc.life, 0, 1) * 0.72;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#C7DFC0';
      ctx.stroke();
      ctx.restore();
    }

    for (const p of particles) {
      const alpha = clamp(1 - p.age / p.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.type === 'heart') {
        drawHeart(ctx, p.x, p.y, p.size, p.color);
      } else {
        drawSparkle(ctx, p.x, p.y, p.size, p.color);
      }
      ctx.restore();
    }

    for (const b of badges) {
      drawFloatingBadge(ctx, b);
    }

    // Live Co-Op Partner Ghost Cursor
    if (coop.enabled && partnerCursor.active) {
      ctx.save();
      ctx.globalAlpha = clamp(partnerCursor.fade * 0.85, 0, 0.85);
      ctx.translate(partnerCursor.x, partnerCursor.y);
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244, 162, 178, 0.45)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawHeart(ctx, 0, 0, 4.5, '#F2889A');

      ctx.font = `700 9.5px ${FONT_STACK}`;
      const label = coop.partnerName.slice(0, 10);
      const tw = ctx.measureText(label).width;
      traceRoundedRect(ctx, 10, 6, tw + 10, 16, 8);
      ctx.fillStyle = '#FFF7E8';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 15, 14.5);
      ctx.restore();
    }

    drawCoopBanner(ctx, banner, 84);
  }

  function render() {
    dpr = setupHighDpiCanvas(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawTabletopBackdrop();
    drawCravingBubbles();
    drawSideRails();
    drawScallopedTablecloth();
    drawTiles();
    drawPartnerHintArrow();
    drawBottomControls();
    drawFlightsAndFx();
    teaParticles.draw(ctx);
    drawFloatingPopups(ctx, teaPopups, 1 / 60);
    drawFeverRim(ctx, teaFever, LOGICAL_W, LOGICAL_H);
  }

  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTime && power && !power.shouldRenderFrame(ts, lastTime)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTime) lastTime = ts;
    const dt = Math.min((ts - lastTime) / 1000, 0.055);
    lastTime = ts;

    update(dt);
    if (destroyed || completed) { rafId = 0; return; }
    render();
    rafId = requestAnimationFrame(loop);
  }

  coop.connect();
  emitProgress();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      abortCtrl.abort();
      coop.destroy();
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    finishEarly() {
      if (destroyed || completed) return;
      finishAndReport();
    },
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}

// ============================================================================
// MINI-GAME 2: HONEST PLUSHIE CLAW MACHINE (startPlushieClawGame)
// ============================================================================

export function startPlushieClawGame(canvas, options = {}) {
  initExtraSprites();

  const ctx = canvas.getContext('2d');
  let dpr = setupHighDpiCanvas(canvas);
  const audio = createAudioHelper(options);
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;
  const rng = createSeededRng(options.coop?.seed);

  const ownedSet = new Set(Array.isArray(options.ownedPlushies) ? options.ownedPlushies : []);
  const clawJuice = createJuiceState();
  const clawFever = createFeverState();
  const clawParticles = createParticlePool();
  const clawPopups = [];
  let glideTargetX = null;

  // Arcade cabinet geometry (340x400 logical)
  const GLASS = { x: 18, y: 48, w: 304, h: 264 }; // bottom y = 312
  const RAIL_Y = 62;
  const CHUTE_LEFT = 22;
  const DIVIDER_X = 92;
  const DIVIDER_TOP = 204;
  const PIT_LEFT = 96;
  const PIT_RIGHT = 318;
  const FLOOR_Y = 308;
  const CHUTE_DROP_X = 56;
  const TROLLEY_MIN_X = 56;
  const TROLLEY_MAX_X = 296;
  const CLAW_REST_LEN = 30;
  const SWEET_SPOT_RATIO = 0.36;

  // Console button rects (y: 320..390)
  const BTN_LEFT = { x: 14, y: 332, w: 48, h: 50 };
  const BTN_RIGHT = { x: 68, y: 332, w: 48, h: 50 };
  const BTN_DROP = { x: 124, y: 326, w: 108, h: 58 };
  const BTN_NUDGE = { x: 240, y: 332, w: 86, h: 50 };

  // Co-Op Spotter console rects
  const BTN_SPOT_NUDGE = { x: 18, y: 330, w: 138, h: 52 };
  const BTN_SPOT_MAGNET = { x: 184, y: 330, w: 138, h: 52 };
  const ROLE_SWAP_PILL = { x: 242, y: 12, w: 84, h: 24 };

  const MAX_TOKENS = 5;

  let destroyed = false;
  let completed = false;
  let rafId = 0;
  let lastTime = 0;
  let accumulator = 0;
  let elapsed = 0;

  let phase = 'aim'; // 'aim' | 'drop' | 'close' | 'lift' | 'carry' | 'release' | 'done'
  let tokensLeft = MAX_TOKENS;
  let grabsTaken = 0;
  let missStreak = 0; // After 2 misses, Grab #3 triggers 100% Golden Magnet!
  let nudgeCharges = 2;
  let magnetPulseCharges = 3;
  let sweetSpotHits = 0;
  let coopRescues = 0;
  let score = 0;

  const plushiesWon = [];
  const newPlushieIds = [];
  let machineShake = 0;
  let chuteCelebrateTimer = 0;
  let magnetPulseFxTimer = 0;
  let phaseTimer = 0;

  // Claw gantry & pendulum state
  let trolleyX = 200;
  let trolleyVx = 0;
  let cableLen = CLAW_REST_LEN;
  let clawAngle = 0;
  let clawOmega = 0;
  let prongOpen = 1; // 1 = open, 0.12 = snugly closed
  let grabState = null; // { body, quality: 'magnet'|'solid'|'wobble', wobbleTime, slipAt, rescued }

  // Active inputs
  let moveDir = 0; // -1 | 0 | 1
  let draggingAim = false;
  let dragPointerId = null;

  // Co-Op state (Scooper + Spotter)
  let myRole = 'scooper'; // 'scooper' | 'spotter'
  let targetRing = null; // { x, y, age, life }
  let lastAimSyncAt = 0;

  // Visual FX
  const particles = [];
  const badges = [];
  const chuteDrops = [];
  let banner = null;

  const abortCtrl = new AbortController();

  // ---- Build 12 Bouncy Physics Plushies (Prioritizing Unowned on Top!) ----

  let bodies = [];
  let nextBodyId = 1;

  function buildInitialPlushies() {
    bodies = [];
    const unowned = PLUSHIE_CATALOG.filter((p) => !ownedSet.has(p.id));
    const owned = PLUSHIE_CATALOG.filter((p) => ownedSet.has(p.id));

    // Create 12 plushies covering all 6 designs cleanly
    const bottomLayerDefs = [];
    const topLayerDefs = [];

    // Ensure every design appears twice, prioritizing unowned in the upper scoopable layer
    const ordered = [...owned, ...unowned];
    for (const def of ordered) {
      bottomLayerDefs.push(def);
    }
    const topOrder = [...unowned, ...owned];
    for (const def of topOrder) {
      topLayerDefs.push(def);
    }

    const spawnList = [...bottomLayerDefs.slice(0, 6), ...topLayerDefs.slice(0, 6)];
    spawnList.forEach((def, idx) => {
      const isTop = idx >= 6;
      const isNewUnowned = !ownedSet.has(def.id);
      const col = idx % 6;
      const spacing = (PIT_RIGHT - PIT_LEFT - 44) / 5;
      const x = PIT_LEFT + 24 + col * spacing + (rng() - 0.5) * 14;
      const y = isTop
        ? (isNewUnowned ? FLOOR_Y - 104 : FLOOR_Y - 76) - (idx % 2) * 14 + (rng() - 0.5) * 8
        : FLOOR_Y - 26 - (idx % 2) * 14;

      bodies.push({
        id: nextBodyId++,
        plushieId: def.id,
        name: def.name,
        rarity: def.rarity,
        primary: def.primary,
        accent: def.accent,
        r: def.r,
        isNew: !ownedSet.has(def.id),
        x: clamp(x, PIT_LEFT + def.r + 2, PIT_RIGHT - def.r - 2),
        y,
        vx: (rng() - 0.5) * 18,
        vy: 0,
        angle: (rng() - 0.5) * 0.28,
        omega: 0,
        scaleX: 1,
        scaleY: 1,
        grabbed: false,
      });
    });
  }

  function isGoldenMagnetActive() {
    return missStreak >= 2;
  }

  function getClawTipPos() {
    const pivotX = trolleyX;
    const pivotY = RAIL_Y + 8;
    const tipX = pivotX + Math.sin(clawAngle) * (cableLen + 20);
    const tipY = pivotY + Math.cos(clawAngle) * (cableLen + 20);
    return { pivotX, pivotY, tipX, tipY };
  }

  function findAimTargetUnderX(aimX) {
    let best = null;
    let bestScore = Infinity;
    for (const b of bodies) {
      if (b.grabbed) continue;
      const dx = Math.abs(aimX - b.x);
      if (dx <= b.r * 1.18) {
        // Favor topmost plushie directly under the spotlight
        const metric = b.y + dx * 1.1;
        if (metric < bestScore) {
          bestScore = metric;
          best = { body: b, dx, isSweetSpot: dx <= SWEET_SPOT_RATIO * b.r };
        }
      }
    }
    return best;
  }

  function spawnParticles(x, y, count = 10, types = ['sparkle', 'heart']) {
    const colors = ['#FFE27A', '#F394A4', '#98D482', '#A8C7F0', '#FFF7D0'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 40 + Math.random() * 90;
      particles.push({
        type: types[i % types.length],
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 5 + Math.random() * 4.5,
        color: colors[i % colors.length],
        age: 0,
        life: 0.6 + Math.random() * 0.35,
      });
    }
  }

  function addBadge(x, y, text, bg = '#FFF8E2', color = INK) {
    badges.push({ x, y, text, bg, color, age: 0, life: 1.25 });
  }

  function showBanner(text, bg = '#FFF7DE', color = INK) {
    banner = { text, bg, color, age: 0, life: 2.1 };
  }

  function emitProgress() {
    if (destroyed || !onProgress) return;
    const magnetTxt = isGoldenMagnetActive() ? '100% MAGNET!' : `Magnet ${missStreak}/2`;
    try {
      onProgress({
        score,
        tokensLeft,
        plushiesWon: plushiesWon.length,
        canCollectEarly: plushiesWon.length >= 1 || grabsTaken >= 2,
        statusText: `Tokens: ${tokensLeft} | Plushies: ${plushiesWon.length} | ${magnetTxt}`,
        hintText: coop.enabled && myRole === 'spotter'
          ? 'Spotter: Tap pit for Target Ring, Nudge, or Magnet Pulse!'
          : isGoldenMagnetActive()
            ? 'Golden Magnet ready! Drop anywhere near a plushie!'
            : 'Center the mint-gold spotlight for a 100% snug hold!',
      });
    } catch {
      // Ignore host callback error
    }
  }

  function triggerNudgePile(fromRemote = false) {
    if (phase === 'done') return false;
    if (!fromRemote) {
      if (nudgeCharges <= 0) {
        audio.play('woodClick');
        showBanner('No nudges left this round!', '#FFF3DF', INK);
        return false;
      }
      nudgeCharges -= 1;
    }

    machineShake = 0.45;
    audio.play('paper');
    audio.play('pop');

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (b.grabbed) continue;
      const dir = i % 2 === 0 ? 1 : -1;
      b.vx += dir * (70 + Math.random() * 65);
      b.vy -= 125 + Math.random() * 75;
      b.omega += dir * (3 + Math.random() * 3.5);
      b.scaleX = 1.15;
      b.scaleY = 0.86;
    }

    if (fromRemote) {
      showBanner(`${coop.partnerName} nudged the plushie pile!`, '#FFF7DE', INK);
    } else {
      addBadge(205, 195, 'Pile Nudged!', '#FFF5D8', '#7B4A1D');
      if (coop.enabled) {
        coop.send('claw_nudge', {});
      }
    }
    return true;
  }

  function triggerMagnetPulse(fromRemote = false) {
    if (phase === 'done') return false;
    if (!fromRemote && magnetPulseCharges <= 0) {
      audio.play('woodClick');
      showBanner('Magnet Pulse recharged next round!', '#FFF4E0', INK);
      return false;
    }
    if (!fromRemote) magnetPulseCharges -= 1;

    magnetPulseFxTimer = 0.75;
    audio.play('syrup');
    audio.play('chime', 6);

    if (grabState && grabState.body) {
      if (grabState.quality === 'wobble' && !grabState.rescued) {
        grabState.rescued = true;
        grabState.quality = 'magnet';
        coopRescues += 1;
        score += 80;
        const { tipX, tipY } = getClawTipPos();
        spawnParticles(tipX, tipY + 12, 16, ['sparkle', 'heart']);
        showBanner(`${fromRemote ? coop.partnerName : 'Partner'} rescued with Magnet Pulse!`, '#E7F9E5', '#276632');
      } else {
        grabState.quality = 'magnet';
        showBanner('Magnet Pulse boosted claw lock!', '#FFF7D4', '#7C4B18');
      }
    } else {
      // Outside a lift, magnet pulse nudges topmost plushies gently toward the Target Ring or spotlight
      const focusX = targetRing ? targetRing.x : trolleyX;
      for (const b of bodies) {
        if (b.grabbed) continue;
        const dx = focusX - b.x;
        if (Math.abs(dx) < 90) {
          b.vx += clamp(dx * 1.4, -70, 70);
          b.vy -= 55;
        }
      }
      showBanner(`${fromRemote ? coop.partnerName : 'Partner'} pulsed Golden Magnet!`, '#FFF7D4', '#7C4B18');
    }

    if (!fromRemote && coop.enabled) {
      coop.send('claw_magnet_pulse', {});
    }
    emitProgress();
    return true;
  }

  function placeTargetRing(x, y, fromRemote = false) {
    const rx = clamp(x, PIT_LEFT + 14, PIT_RIGHT - 14);
    const ry = clamp(y, 130, FLOOR_Y - 12);
    targetRing = { x: rx, y: ry, age: 0, life: 6.0 };
    audio.play('pop');
    spawnParticles(rx, ry, 6, ['sparkle']);
    if (!fromRemote && coop.enabled) {
      coop.send('claw_target_ring', { x: rx, y: ry });
    }
  }

  function startClawDrop(fromRemote = false) {
    if (phase !== 'aim' || tokensLeft <= 0) return false;
    phase = 'drop';
    phaseTimer = 0;
    prongOpen = 1;
    grabState = null;
    audio.play('woodClick');

    if (!fromRemote && coop.enabled) {
      coop.send('claw_drop', { x: trolleyX });
    }
    emitProgress();
    return true;
  }

  function evaluateClawGrab() {
    const { tipX, tipY } = getClawTipPos();
    const magnetOn = isGoldenMagnetActive();

    // Find closest plushie to claw tips
    let best = null;
    let bestDist = Infinity;
    for (const b of bodies) {
      if (b.grabbed) continue;
      const dist = Math.hypot(tipX - b.x, tipY + 6 - b.y);
      const reach = magnetOn ? b.r * 2.25 : b.r * 1.18;
      if (dist <= reach && dist < bestDist) {
        bestDist = dist;
        best = b;
      }
    }

    // Case A: Empty Air-Swing -> 100% Free Token Refund!
    if (!best) {
      audio.play('paper');
      addBadge(tipX, Math.max(120, tipY - 18), 'Air Swing! Free Refund', '#EEF7FF', '#28567A');
      grabState = { body: null, quality: 'air', wobbleTime: 0, slipAt: 0, rescued: false };
      return;
    }

    // Real grab attempt consumes 1 token
    tokensLeft = Math.max(0, tokensLeft - 1);
    grabsTaken += 1;

    const dx = Math.abs(tipX - best.x);

    // Case B: Golden Magnet Guarantee (Grab #3 after 2 misses)
    if (magnetOn) {
      best.grabbed = true;
      missStreak = 0;
      addFeverCharge(clawFever, 40);
      playCozyHaptic('fever');
      clawParticles.spawnBurst(best.x, best.y, 12, ['#FFE37A', '#78B56A', '#FFF6DC']);
      grabState = { body: best, quality: 'magnet', wobbleTime: 0, slipAt: 99, rescued: true };
      audio.play('syrup');
      audio.play('chime', 7);
      spawnParticles(best.x, best.y, 16, ['sparkle', 'heart']);
      addBadge(best.x, best.y - 24, '100% MAGNET LOCK!', '#FFF5C2', '#824B12');
      return;
    }

    // Case C: Honest Centered Sweet-Spot Hold (<= 0.36 * r -> 100% snug hold!)
    if (dx <= SWEET_SPOT_RATIO * best.r) {
      best.grabbed = true;
      missStreak = 0;
      sweetSpotHits += 1;
      score += 60;
      addFeverCharge(clawFever, 34);
      triggerHitstop(clawJuice, 30);
      playCozyHaptic('merge');
      clawParticles.spawnBurst(best.x, best.y, 10, ['#FFE37A', '#78B56A', '#F7A8B2']);
      grabState = { body: best, quality: 'solid', wobbleTime: 0, slipAt: 99, rescued: false };
      audio.play('chime', 5);
      spawnParticles(best.x, best.y, 12, ['sparkle', 'heart']);
      addBadge(best.x, best.y - 24, 'Sweet Spot Hold!', '#E7F9E5', '#276632');
      return;
    }

    // Case D: Off-Center Wobble Grab (0.36*r .. 0.92*r)
    if (dx <= 0.92 * best.r) {
      best.grabbed = true;
      const offsetNorm = (dx - SWEET_SPOT_RATIO * best.r) / (0.56 * best.r); // 0..1
      // Mild off-center (<= 0.62*r) often hangs on; steeper off-center slips unless Spotter pulses Magnet!
      const willSlip = offsetNorm > 0.45;
      grabState = {
        body: best,
        quality: 'wobble',
        wobbleTime: 0,
        slipAt: willSlip ? 0.72 : 99,
        rescued: false,
      };
      audio.play('pop');
      addBadge(
        best.x,
        best.y - 24,
        willSlip && coop.enabled ? 'Wobble! Pulse Magnet!' : 'Wobble Grab!',
        '#FFF3D8',
        '#8A511D'
      );
      return;
    }

    // Case E: Glancing edge graze (rolls the plushie gently and advances magnet meter)
    const pushDir = best.x >= tipX ? 1 : -1;
    best.vx += pushDir * 85;
    best.vy -= 70;
    best.omega += pushDir * 4;
    missStreak += 1;
    audio.play('woodClick');
    if (isGoldenMagnetActive()) {
      addBadge(best.x, best.y - 24, 'Next Grab: 100% MAGNET!', '#FFF5C2', '#824B12');
    } else {
      addBadge(best.x, best.y - 24, `Nudged! Magnet ${missStreak}/2`, '#FFF4E0', INK);
    }
    grabState = { body: null, quality: 'graze', wobbleTime: 0, slipAt: 0, rescued: false };
  }

  function finishAndReport() {
    if (destroyed || completed) return;
    completed = true;
    phase = 'done';

    const uniqueWon = [...new Set(plushiesWon)];
    const uniqueNew = [...new Set(newPlushieIds)];
    const primaryId = uniqueNew[0] || uniqueWon[0] || null;
    const primaryDef = primaryId ? PLUSHIE_CATALOG.find((p) => p.id === primaryId) : null;

    const coopBonus = coop.enabled ? Math.min(16, 4 + coopRescues * 6) : 0;
    const coins = Math.min(72, 22 + plushiesWon.length * 12 + uniqueNew.length * 6 + coopBonus);
    const title = primaryDef
      ? `Scooped ${primaryDef.name}!`
      : 'Plushie Claw Session Complete!';
    const summary = plushiesWon.length > 0
      ? `Won ${plushiesWon.length} Plushie${plushiesWon.length === 1 ? '' : 's'} (${uniqueNew.length} New!) | Score ${score}`
      : `Practiced claw aims! Score ${score}`;

    try {
      onComplete?.({
        gameId: 'plushieClaw',
        title,
        summary,
        coins,
        berries: uniqueNew.length > 0 ? 1 : 0,
        yarn: Math.max(1, plushiesWon.length),
        oak: plushiesWon.length >= 2 ? 1 : 0,
        score,
        plushieWonId: primaryId,
        plushiesWon: [...plushiesWon],
        newPlushieIds: uniqueNew,
        hadFever: clawFever.triggeredCount > 0,
      });
    } catch {
      // Ignore host callback error
    }
  }

  // Co-Op Bridge
  const coop = createCoopBridge('plushieClaw', options, (pkt) => {
    if (destroyed || phase === 'done') return;
    switch (pkt.type) {
      case 'claw_aim':
        if (myRole === 'spotter' && Number.isFinite(pkt.x)) {
          trolleyX = clamp(pkt.x, PIT_LEFT + 8, TROLLEY_MAX_X);
        }
        break;
      case 'claw_drop':
        if (Number.isFinite(pkt.x)) {
          trolleyX = clamp(pkt.x, PIT_LEFT + 8, TROLLEY_MAX_X);
        }
        startClawDrop(true);
        break;
      case 'claw_target_ring':
        if (Number.isFinite(pkt.x) && Number.isFinite(pkt.y)) {
          placeTargetRing(pkt.x, pkt.y, true);
        }
        break;
      case 'claw_nudge':
        triggerNudgePile(true);
        break;
      case 'claw_magnet_pulse':
        triggerMagnetPulse(true);
        break;
      case 'claw_swap_role':
        myRole = myRole === 'scooper' ? 'spotter' : 'scooper';
        showBanner(`Swapped to ${myRole === 'scooper' ? 'Scooper' : 'Spotter'}!`, '#EEF7FF', '#28567A');
        emitProgress();
        break;
      default:
        break;
    }
  });

  if (coop.enabled && (coop.role === 'spotter' || coop.role === 'guest')) {
    myRole = 'spotter';
  } else {
    myRole = 'scooper';
  }

  buildInitialPlushies();

  // ---- Input Handling ----

  function handlePointerDown(ev) {
    if (destroyed || phase === 'done') return;
    ev.preventDefault();
    const pt = getLogicalPoint(canvas, ev);

    // Optional Co-Op Role Swap Pill in marquee header
    if (coop.enabled && pointInRect(pt.x, pt.y, ROLE_SWAP_PILL)) {
      myRole = myRole === 'scooper' ? 'spotter' : 'scooper';
      audio.play('pop');
      showBanner(`You are now ${myRole === 'scooper' ? 'Scooper' : 'Spotter'}!`, '#EEF7FF', '#28567A');
      coop.send('claw_swap_role', {});
      emitProgress();
      return;
    }

    if (coop.enabled && myRole === 'spotter') {
      if (pointInRect(pt.x, pt.y, BTN_SPOT_NUDGE)) {
        triggerNudgePile(false);
        return;
      }
      if (pointInRect(pt.x, pt.y, BTN_SPOT_MAGNET)) {
        triggerMagnetPulse(false);
        return;
      }
      if (pointInRect(pt.x, pt.y, GLASS)) {
        placeTargetRing(pt.x, pt.y, false);
        return;
      }
      return;
    }

    // Scooper (and Solo) Controls
    if (pointInRect(pt.x, pt.y, BTN_LEFT)) {
      moveDir = -1;
      audio.play('woodClick');
      return;
    }
    if (pointInRect(pt.x, pt.y, BTN_RIGHT)) {
      moveDir = 1;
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

    // Tap directly on any plushie inside glass case to smoothly glide crane overhead!
    if (pointInRect(pt.x, pt.y, GLASS) && phase === 'aim') {
      let hitPlushie = null;
      let bestDist = Infinity;
      for (const b of bodies) {
        if (b.grabbed) continue;
        const d = Math.hypot(pt.x - b.x, pt.y - b.y);
        if (d <= b.r + 8 && d < bestDist) {
          bestDist = d;
          hitPlushie = b;
        }
      }
      if (hitPlushie) {
        glideTargetX = clamp(hitPlushie.x, PIT_LEFT + 8, TROLLEY_MAX_X);
        draggingAim = false;
        audio.play('woodClick');
        playCozyHaptic('soft');
        spawnPopup(clawPopups, hitPlushie.x, Math.max(GLASS.y + 38, hitPlushie.y - hitPlushie.r - 16), 'Gliding!', '#2C5C34', { bg: '#E6F5E0', fontSize: 10, life: 0.7 });
        return;
      }
      glideTargetX = null;
      draggingAim = true;
      dragPointerId = ev.pointerId;
      const targetX = clamp(pt.x, PIT_LEFT + 8, TROLLEY_MAX_X);
      trolleyVx = (targetX - trolleyX) * 6;
      trolleyX = targetX;
      if (coop.enabled) {
        coop.send('claw_aim', { x: trolleyX });
      }
      try {
        canvas.setPointerCapture?.(ev.pointerId);
      } catch {
        // Ignore
      }
    }
  }

  function handlePointerMove(ev) {
    if (destroyed || !draggingAim || ev.pointerId !== dragPointerId) return;
    if (phase !== 'aim') return;
    const pt = getLogicalPoint(canvas, ev);
    const nextX = clamp(pt.x, PIT_LEFT + 8, TROLLEY_MAX_X);
    trolleyVx = clamp((nextX - trolleyX) * 28, -260, 260);
    trolleyX = nextX;
    if (coop.enabled && nowMs() - lastAimSyncAt > 65) {
      lastAimSyncAt = nowMs();
      coop.send('claw_aim', { x: trolleyX });
    }
  }

  function handlePointerUp(ev) {
    moveDir = 0;
    if (draggingAim && ev.pointerId === dragPointerId) {
      draggingAim = false;
      dragPointerId = null;
    }
  }

  function handleKeyDown(ev) {
    const tag = ev.target?.tagName?.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || ev.target?.isContentEditable) return;
    if (destroyed || phase === 'done') return;
    if (coop.enabled && myRole === 'spotter') {
      if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        triggerMagnetPulse(false);
      } else if (ev.key === 'n' || ev.key === 'N') {
        triggerNudgePile(false);
      }
      return;
    }
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
      ev.preventDefault();
      moveDir = -1;
    } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
      ev.preventDefault();
      moveDir = 1;
    } else if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') {
      ev.preventDefault();
      startClawDrop(false);
    } else if (ev.key === 'n' || ev.key === 'N') {
      triggerNudgePile(false);
    }
  }

  function handleKeyUp(ev) {
    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(ev.key)) {
      moveDir = 0;
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown, { signal: abortCtrl.signal });
  canvas.addEventListener('pointermove', handlePointerMove, { signal: abortCtrl.signal });
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('pointercancel', handlePointerUp, { signal: abortCtrl.signal });
    window.addEventListener('keydown', handleKeyDown, { signal: abortCtrl.signal });
    window.addEventListener('keyup', handleKeyUp, { signal: abortCtrl.signal });
    window.addEventListener('blur', () => { moveDir = 0; draggingAim = false; dragPointerId = null; }, { signal: abortCtrl.signal });
  }

  // ---- Physics & Claw State Machine ----

  function stepPlushiePhysics(dt) {
    const substeps = 4;
    const sdt = dt / substeps;
    const gravity = 580;

    for (let s = 0; s < substeps; s++) {
      for (const b of bodies) {
        if (b.grabbed) continue;
        b.vy += gravity * sdt;
        b.x += b.vx * sdt;
        b.y += b.vy * sdt;
        b.angle += b.omega * sdt;

        b.vx *= Math.pow(0.985, sdt * 60);
        b.vy *= Math.pow(0.992, sdt * 60);
        b.omega *= Math.pow(0.92, sdt * 60);

        // Floor bounce
        if (b.y + b.r > FLOOR_Y) {
          b.y = FLOOR_Y - b.r;
          if (Math.abs(b.vy) > 45) {
            b.vy = -b.vy * 0.34;
            b.scaleX = 1.12;
            b.scaleY = 0.88;
          } else {
            b.vy = 0;
          }
          b.vx *= 0.86;
          b.omega *= 0.82;
        }

        // Right wall & chute divider wall
        if (b.x + b.r > PIT_RIGHT) {
          b.x = PIT_RIGHT - b.r;
          b.vx = -Math.abs(b.vx) * 0.35;
        }
        if (b.x - b.r < PIT_LEFT) {
          b.x = PIT_LEFT + b.r;
          b.vx = Math.abs(b.vx) * 0.35;
        }
        if (b.y - b.r < GLASS.y + 8) {
          b.y = GLASS.y + 8 + b.r;
          b.vy = Math.abs(b.vy) * 0.2;
        }
      }

      // Pairwise plushie circle collisions
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (a.grabbed) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          if (b.grabbed) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minD = (a.r + b.r) * 0.94;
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
              const imp = -vn * 0.56;
              a.vx -= nx * imp;
              a.vy -= ny * imp;
              b.vx += nx * imp;
              b.vy += ny * imp;
              a.omega -= nx * 0.25;
              b.omega += nx * 0.25;
            }
          }
        }
      }
    }

    // Spring squash/stretch back to 1
    for (const b of bodies) {
      b.scaleX = lerp(b.scaleX, 1, Math.min(1, dt * 12));
      b.scaleY = lerp(b.scaleY, 1, Math.min(1, dt * 12));
    }
  }

  function updateClawState(dt) {
    const prevTrolleyX = trolleyX;

    if (phase === 'aim') {
      prongOpen = lerp(prongOpen, 1, Math.min(1, dt * 10));
      cableLen = lerp(cableLen, CLAW_REST_LEN, Math.min(1, dt * 8));

      if (moveDir !== 0 || draggingAim) {
        glideTargetX = null;
      } else if (glideTargetX !== null) {
        const diff = glideTargetX - trolleyX;
        if (Math.abs(diff) <= 1.2) {
          trolleyX = glideTargetX;
          glideTargetX = null;
        } else {
          trolleyX = lerp(trolleyX, glideTargetX, Math.min(1, dt * 8.5));
        }
        if (coop.enabled && nowMs() - lastAimSyncAt > 65) {
          lastAimSyncAt = nowMs();
          coop.send('claw_aim', { x: trolleyX });
        }
      }
      if (moveDir !== 0 && !draggingAim) {
        const speed = 136;
        trolleyX = clamp(trolleyX + moveDir * speed * dt, PIT_LEFT + 8, TROLLEY_MAX_X);
        // Gentle magnetic assist if Co-Op Spotter placed a Target Ring nearby
        if (targetRing && Math.abs(trolleyX - targetRing.x) < 9) {
          trolleyX = lerp(trolleyX, targetRing.x, Math.min(1, dt * 6));
        }
        if (coop.enabled && nowMs() - lastAimSyncAt > 65) {
          lastAimSyncAt = nowMs();
          coop.send('claw_aim', { x: trolleyX });
        }
      }

      const accelX = ((trolleyX - prevTrolleyX) / Math.max(dt, 0.001) - trolleyVx) * 0.06;
      trolleyVx = (trolleyX - prevTrolleyX) / Math.max(dt, 0.001);
      clawOmega += (-accelX * 0.015 - Math.sin(clawAngle) * 14 - clawOmega * 3.8) * dt;
      clawAngle = clamp(clawAngle + clawOmega * dt, -0.32, 0.32);
    } else if (phase === 'drop') {
      clawAngle = lerp(clawAngle, 0, Math.min(1, dt * 8));
      clawOmega *= 0.85;
      cableLen += 195 * dt;

      const { tipX, tipY } = getClawTipPos();
      let hitTarget = false;
      for (const b of bodies) {
        if (b.grabbed) continue;
        if (Math.hypot(tipX - b.x, tipY + 12 - b.y) <= b.r + 10) {
          hitTarget = true;
          break;
        }
      }

      if (hitTarget || tipY >= FLOOR_Y - 18) {
        phase = 'close';
        phaseTimer = 0;
        evaluateClawGrab();
        emitProgress();
      }
    } else if (phase === 'close') {
      phaseTimer += dt;
      prongOpen = lerp(prongOpen, grabState?.body ? 0.22 : 0.08, Math.min(1, dt * 14));
      if (grabState?.body) {
        const { tipX, tipY } = getClawTipPos();
        grabState.body.x = lerp(grabState.body.x, tipX, Math.min(1, dt * 16));
        grabState.body.y = lerp(grabState.body.y, tipY + 16, Math.min(1, dt * 16));
      }
      if (phaseTimer >= 0.34) {
        phase = 'lift';
        phaseTimer = 0;
      }
    } else if (phase === 'lift') {
      const liftSpeed = grabState?.body ? 132 : 210;
      cableLen = Math.max(CLAW_REST_LEN, cableLen - liftSpeed * dt);

      if (grabState?.body) {
        const { tipX, tipY } = getClawTipPos();
        const b = grabState.body;
        grabState.wobbleTime += dt;

        if (grabState.quality === 'wobble' && !grabState.rescued) {
          const wob = Math.sin(elapsed * 22) * 0.22;
          b.angle = wob;
          b.x = tipX + Math.sin(elapsed * 22) * 3.5;
          b.y = tipY + 18;

          if (grabState.wobbleTime >= grabState.slipAt) {
            // Slips off-center back into the plushie pile
            b.grabbed = false;
            b.vx = (rng() - 0.5) * 40;
            b.vy = 20;
            b.omega = (rng() - 0.5) * 5;
            grabState.body = null;
            missStreak += 1;
            audio.play('paper');
            if (isGoldenMagnetActive()) {
              addBadge(b.x, b.y - 20, 'Slipped! Next: 100% MAGNET!', '#FFF5C2', '#824B12');
            } else {
              addBadge(b.x, b.y - 20, `Wobbled out! Magnet ${missStreak}/2`, '#FFF4E0', INK);
            }
            emitProgress();
          }
        } else {
          b.x = tipX;
          b.y = tipY + 15;
          b.angle = lerp(b.angle, clawAngle * 0.6, Math.min(1, dt * 10));
        }
      }

      if (cableLen <= CLAW_REST_LEN + 0.5) {
        cableLen = CLAW_REST_LEN;
        if (grabState?.body) {
          phase = 'carry';
          phaseTimer = 0;
        } else {
          // Empty return
          if (tokensLeft <= 0) {
            finishAndReport();
          } else {
            phase = 'aim';
          }
        }
      }
    } else if (phase === 'carry') {
      trolleyX = Math.max(CHUTE_DROP_X, trolleyX - 148 * dt);
      clawAngle = lerp(clawAngle, 0.12, Math.min(1, dt * 6));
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

      if (grabState?.body && phaseTimer >= 0.16) {
        const won = grabState.body;
        grabState.body = null;
        bodies = bodies.filter((item) => item.id !== won.id);

        const isNewDiscovery = !ownedSet.has(won.plushieId);
        ownedSet.add(won.plushieId);
        plushiesWon.push(won.plushieId);
        if (isNewDiscovery) {
          newPlushieIds.push(won.plushieId);
        }
        // Clear NEW tag on any remaining identical plushies in the pit
        for (const rem of bodies) {
          if (rem.plushieId === won.plushieId) rem.isNew = false;
        }

        score += isNewDiscovery ? 250 : 150;
        chuteCelebrateTimer = 1.1;

        chuteDrops.push({
          plushieId: won.plushieId,
          x: CHUTE_DROP_X,
          y: won.y,
          vy: 40,
          r: won.r,
          age: 0,
        });

        audio.play('celebrate');
        spawnParticles(CHUTE_DROP_X, 240, 18, ['heart', 'sparkle']);
        addBadge(
          CHUTE_DROP_X + 54,
          172,
          isNewDiscovery ? `NEW! ${won.name}` : `Got ${won.name}!`,
          isNewDiscovery ? '#FFF5C2' : '#EBF9E5',
          isNewDiscovery ? '#824B12' : '#276632'
        );
        emitProgress();
      }

      if (phaseTimer >= 0.85) {
        if (tokensLeft <= 0 || bodies.length === 0) {
          finishAndReport();
        } else {
          // Move gantry back gently over the plushie pit for next turn
          trolleyX = 180;
          phase = 'aim';
        }
      }
    }
  }

  function update(dt) {
    elapsed += dt;
    updateFeverState(clawFever, dt);
    clawParticles.update(dt);
    if (consumeHitstop(clawJuice, dt)) {
      return;
    }
    if (machineShake > 0) machineShake = Math.max(0, machineShake - dt);
    if (chuteCelebrateTimer > 0) chuteCelebrateTimer = Math.max(0, chuteCelebrateTimer - dt);
    if (magnetPulseFxTimer > 0) magnetPulseFxTimer = Math.max(0, magnetPulseFxTimer - dt);

    if (targetRing) {
      targetRing.age += dt;
      if (targetRing.age >= targetRing.life) targetRing = null;
    }

    // Fixed-step plushie pit physics
    accumulator = Math.min(accumulator + dt, 0.08);
    const fixedDt = 1 / 60;
    while (accumulator >= fixedDt) {
      stepPlushiePhysics(fixedDt);
      accumulator -= fixedDt;
    }

    updateClawState(dt);

    // Chute drop animation
    for (let i = chuteDrops.length - 1; i >= 0; i--) {
      const d = chuteDrops[i];
      d.age += dt;
      d.vy += 640 * dt;
      d.y += d.vy * dt;
      if (d.y > FLOOR_Y + 20 || d.age > 1.2) {
        chuteDrops.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 150 * dt;
      if (p.age >= p.life) particles.splice(i, 1);
    }

    for (let i = badges.length - 1; i >= 0; i--) {
      badges[i].age += dt;
      if (badges[i].age >= badges[i].life) badges.splice(i, 1);
    }

    if (banner) {
      banner.age += dt;
      if (banner.age >= banner.life) banner = null;
    }
  }

  // ---- Render Helpers ----

  function drawPlushieEntity(b) {
    const spr = getExtraSprite(b.plushieId);
    const sz = b.r * 2.38;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.scale(b.scaleX, b.scaleY);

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

    // Crisp "NEW" ribbon pill floating gently above unowned plushies
    if (b.isNew && !b.grabbed) {
      const ny = b.y - b.r - 8 + Math.sin(elapsed * 4.5 + b.id) * 1.6;
      ctx.save();
      ctx.translate(b.x, ny);
      // Tiny ribbon notch tails
      ctx.beginPath();
      ctx.moveTo(-20, -4);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-20, 4);
      ctx.lineTo(-12, 5);
      ctx.lineTo(-12, -5);
      ctx.closePath();
      ctx.moveTo(20, -4);
      ctx.lineTo(14, 0);
      ctx.lineTo(20, 4);
      ctx.lineTo(12, 5);
      ctx.lineTo(12, -5);
      ctx.closePath();
      ctx.fillStyle = '#F298A6';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      traceRoundedRect(ctx, -16, -7, 32, 14, 7);
      ctx.fillStyle = '#FFE57F';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.font = `800 8.5px ${FONT_STACK}`;
      ctx.fillStyle = '#8C2F48';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('NEW', 0, 0.5);
      ctx.restore();
    }
  }

  function drawCabinetShell() {
    // Outer warm pastel arcade wood frame
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bgGrad.addColorStop(0, '#F8E3C8');
    bgGrad.addColorStop(1, '#E5BC90');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Rounded wooden cabinet casing
    traceRoundedRect(ctx, 8, 6, LOGICAL_W - 16, LOGICAL_H - 12, 20);
    ctx.fillStyle = '#E6B37E';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Top pastel scalloped awning header
    traceRoundedRect(ctx, 14, 10, LOGICAL_W - 28, 34, 14);
    ctx.fillStyle = '#FFF6E2';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Tokens indicator on left of header
    ctx.save();
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('TOKENS', 24, 21);
    for (let i = 0; i < MAX_TOKENS; i++) {
      const tx = 28 + i * 13.5;
      ctx.beginPath();
      ctx.arc(tx, 34, 5, 0, Math.PI * 2);
      ctx.fillStyle = i < tokensLeft ? '#F7C94C' : '#EAD9C0';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Center Magnet Guarantee Pips
    const magnetReady = isGoldenMagnetActive();
    traceRoundedRect(ctx, 108, 14, 126, 26, 12);
    ctx.fillStyle = magnetReady ? '#FFE87A' : '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = magnetReady ? '#B87414' : INK;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = magnetReady ? '#7C420E' : INK;
    ctx.fillText(
      magnetReady ? '100% MAGNET!' : `MAGNET ${missStreak}/2`,
      171,
      27.5
    );

    // Right side: Co-Op Role Swap Pill or Won Counter
    if (coop.enabled) {
      traceRoundedRect(ctx, ROLE_SWAP_PILL.x, ROLE_SWAP_PILL.y, ROLE_SWAP_PILL.w, ROLE_SWAP_PILL.h, 12);
      ctx.fillStyle = myRole === 'scooper' ? '#FCE7EC' : '#E6F5FF';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = INK;
      ctx.fillText(myRole === 'scooper' ? 'SCOOPER' : 'SPOTTER', ROLE_SWAP_PILL.x + 42, ROLE_SWAP_PILL.y + 12.5);
    } else {
      ctx.textAlign = 'right';
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#8C3A4E';
      ctx.fillText(`WON: ${plushiesWon.length}`, 314, 27.5);
    }
    ctx.restore();
  }

  function drawInteriorDisplay() {
    ctx.save();
    traceRoundedRect(ctx, GLASS.x, GLASS.y, GLASS.w, GLASS.h, 14);
    ctx.clip();

    // Soft pastel cream-sky backdrop inside machine
    const innerGrad = ctx.createLinearGradient(0, GLASS.y, 0, GLASS.y + GLASS.h);
    innerGrad.addColorStop(0, '#FFF8EE');
    innerGrad.addColorStop(0.6, '#FBF0DF');
    innerGrad.addColorStop(1, '#F2DFC6');
    ctx.fillStyle = innerGrad;
    ctx.fillRect(GLASS.x, GLASS.y, GLASS.w, GLASS.h);

    // Subtle pastel striped wallpaper inside cabinet
    ctx.fillStyle = 'rgba(240, 198, 178, 0.17)';
    for (let x = GLASS.x; x < GLASS.x + GLASS.w; x += 28) {
      ctx.fillRect(x, GLASS.y, 14, GLASS.h);
    }

    // Plushie pit padded floor
    ctx.fillStyle = '#EBD3B4';
    ctx.fillRect(PIT_LEFT - 4, FLOOR_Y - 4, PIT_RIGHT - PIT_LEFT + 12, 16);

    // Left Velvet Prize Chute
    ctx.fillStyle = chuteCelebrateTimer > 0 ? '#F297AA' : '#B9647A';
    ctx.fillRect(CHUTE_LEFT - 4, DIVIDER_TOP + 6, DIVIDER_X - CHUTE_LEFT + 4, GLASS.y + GLASS.h - DIVIDER_TOP);

    // Scalloped velvet curtain top rim inside chute
    ctx.fillStyle = '#9D4D63';
    ctx.fillRect(CHUTE_LEFT - 4, DIVIDER_TOP + 6, DIVIDER_X - CHUTE_LEFT + 4, 14);

    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillStyle = '#FFF6EA';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PRIZE', CHUTE_DROP_X, 250);
    ctx.fillText('CHUTE', CHUTE_DROP_X, 263);

    // Falling won plushies dropping down the velvet chute
    for (const d of chuteDrops) {
      const spr = getExtraSprite(d.plushieId);
      const sz = d.r * 2.3;
      if (spr) ctx.drawImage(spr, d.x - sz / 2, d.y - sz / 2, sz, sz);
    }

    // Honest Sweet-Spot Aiming Spotlight Cone (visible in aim phase!)
    if (phase === 'aim') {
      const aimTarget = findAimTargetUnderX(trolleyX);
      const magnetOn = isGoldenMagnetActive();
      const isSweet = Boolean(aimTarget && aimTarget.isSweetSpot);

      const isWobbleZone = Boolean(aimTarget && !isSweet && !magnetOn && aimTarget.dx <= aimTarget.body.r * 0.85);
      const reticleColor = isSweet || magnetOn
        ? '#78B56A'   // Sage Green = clean sweet-spot lock
        : isWobbleZone
          ? '#F2BA4E' // Warm Honey = wobble suspense
          : '#FFF7E4'; // Soft Cream = graze/nudge
      const beamColor = isSweet || magnetOn
        ? 'rgba(120, 181, 106, 0.32)'
        : isWobbleZone
          ? 'rgba(242, 186, 78, 0.30)'
          : 'rgba(255, 247, 228, 0.26)';

      const { tipX, tipY } = getClawTipPos();
      ctx.beginPath();
      ctx.moveTo(tipX - 8, tipY + 6);
      ctx.lineTo(tipX + 8, tipY + 6);
      ctx.lineTo(trolleyX + 32, FLOOR_Y);
      ctx.lineTo(trolleyX - 32, FLOOR_Y);
      ctx.closePath();
      ctx.fillStyle = beamColor;
      ctx.fill();

      // Live confidence-colored vertical drop reticle
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(trolleyX, tipY + 10);
      ctx.lineTo(trolleyX, aimTarget ? aimTarget.body.y : FLOOR_Y);
      ctx.lineWidth = isSweet || magnetOn ? 2.8 : isWobbleZone ? 2.4 : 1.9;
      ctx.strokeStyle = reticleColor;
      ctx.stroke();
      ctx.restore();

      // Sweet-spot highlight reticle + crisp mint-gold aiming badge around aligned plushie
      if (aimTarget && (isSweet || magnetOn)) {
        const b = aimTarget.body;
        const pulseR = b.r + 5 + Math.sin(elapsed * 8) * 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, pulseR, 0, Math.PI * 2);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = magnetOn ? '#E39F18' : '#45B05A';
        ctx.stroke();

        const tagText = magnetOn ? '100% MAGNET' : 'SWEET SPOT';
        const tagY = clamp(b.y - b.r - 22, GLASS.y + 44, FLOOR_Y - 40);
        const tagX = clamp(b.x, PIT_LEFT + 34, PIT_RIGHT - 34);
        traceRoundedRect(ctx, tagX - 36, tagY - 9, 72, 18, 9);
        ctx.fillStyle = magnetOn ? '#FFE678' : '#DDF8DA';
        ctx.fill();
        ctx.lineWidth = 1.7;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.font = `700 8.5px ${FONT_STACK}`;
        ctx.fillStyle = magnetOn ? '#7C420E' : '#235E2D';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagText, tagX, tagY + 0.5);
      }
    }

    // All plushies in pit (draw non-grabbed first, grabbed on top)
    for (const b of bodies) {
      if (!b.grabbed) drawPlushieEntity(b);
    }

    // Clear acrylic & brass prize chute divider wall
    traceRoundedRect(ctx, DIVIDER_X - 4, DIVIDER_TOP, 8, GLASS.y + GLASS.h - DIVIDER_TOP + 2, 4);
    ctx.fillStyle = '#F8E3C6';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(DIVIDER_X, DIVIDER_TOP, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#F5C451';
    ctx.fill();
    ctx.stroke();

    // Overhead brass gantry rail
    ctx.fillStyle = '#D9A14A';
    ctx.fillRect(GLASS.x, RAIL_Y - 5, GLASS.w, 10);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(GLASS.x, RAIL_Y - 5);
    ctx.lineTo(GLASS.x + GLASS.w, RAIL_Y - 5);
    ctx.moveTo(GLASS.x, RAIL_Y + 5);
    ctx.lineTo(GLASS.x + GLASS.w, RAIL_Y + 5);
    ctx.stroke();

    // Rolling brass carriage trolley
    traceRoundedRect(ctx, trolleyX - 18, RAIL_Y - 9, 36, 18, 6);
    ctx.fillStyle = isGoldenMagnetActive() ? '#FFE066' : '#F2BE58';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(trolleyX - 10, RAIL_Y, 3, 0, Math.PI * 2);
    ctx.arc(trolleyX + 10, RAIL_Y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF7DF';
    ctx.fill();
    ctx.stroke();

    // Cable & Pendulum Brass 3-Prong Claw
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

    // Grabbed plushie (drawn snugly inside prongs!)
    if (grabState?.body) {
      drawPlushieEntity(grabState.body);
    }

    // Claw head + articulated brass prongs
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(clawAngle);

    // Golden Magnet Aura when active or pulsed
    if (isGoldenMagnetActive() || magnetPulseFxTimer > 0 || grabState?.quality === 'magnet') {
      ctx.beginPath();
      ctx.arc(0, 12, 22 + Math.sin(elapsed * 12) * 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 224, 96, 0.28)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#E5A21B';
      ctx.stroke();
    }

    const spread = lerp(0.28, 0.88, prongOpen);
    // Left prong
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

    // Right prong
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

    // Center hub cap
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = isGoldenMagnetActive() ? '#FFE56D' : '#F0B64B';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF9E4';
    ctx.fill();
    ctx.restore();

    // Co-Op Spotter Target Ring overlay inside pit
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

    // Subtle glass sheen stripes
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(GLASS.x + 22, GLASS.y + 96);
    ctx.lineTo(GLASS.x + 76, GLASS.y + 38);
    ctx.moveTo(GLASS.x + 236, GLASS.y + 165);
    ctx.lineTo(GLASS.x + 298, GLASS.y + 100);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Glass frame border stroke
    traceRoundedRect(ctx, GLASS.x, GLASS.y, GLASS.w, GLASS.h, 14);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  function drawConsoleButtons() {
    if (coop.enabled && myRole === 'spotter') {
      // Spotter Co-Op Console: Nudge Pile + Magnet Pulse
      const drawSpotBtn = (rect, title, sub, bg, accentBorder) => {
        ctx.save();
        traceRoundedRect(ctx, rect.x + 2, rect.y + 3, rect.w, rect.h, 14);
        ctx.fillStyle = 'rgba(74, 53, 42, 0.18)';
        ctx.fill();
        traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = 2.3;
        ctx.strokeStyle = accentBorder || INK;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 12.5px ${FONT_STACK}`;
        ctx.fillStyle = INK;
        ctx.fillText(title, rect.x + rect.w / 2, rect.y + 20);
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = GRAIN;
        ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 37);
        ctx.restore();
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

    // Scooper & Solo Console: Left, Right, Big DROP Dome, Nudge Pile
    const drawSteer = (rect, dir) => {
      const pressed = moveDir === dir;
      ctx.save();
      traceRoundedRect(ctx, rect.x + 1.5, rect.y + 3, rect.w, rect.h, 13);
      ctx.fillStyle = 'rgba(74, 53, 42, 0.18)';
      ctx.fill();
      traceRoundedRect(ctx, rect.x, rect.y + (pressed ? 1.5 : 0), rect.w, rect.h, 13);
      ctx.fillStyle = pressed ? '#F2CE9A' : '#FFF4DC';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2 + (pressed ? 1.5 : 0);
      ctx.beginPath();
      ctx.moveTo(cx + dir * 8, cy);
      ctx.lineTo(cx - dir * 6, cy - 8);
      ctx.lineTo(cx - dir * 6, cy + 8);
      ctx.closePath();
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.restore();
    };

    drawSteer(BTN_LEFT, -1);
    drawSteer(BTN_RIGHT, 1);

    // Center DROP CLAW dome button
    const aimTarget = phase === 'aim' ? findAimTargetUnderX(trolleyX) : null;
    const isSweet = Boolean(aimTarget && aimTarget.isSweetSpot);
    const magnetOn = isGoldenMagnetActive();
    const canDrop = phase === 'aim' && tokensLeft > 0;

    ctx.save();
    ctx.globalAlpha = canDrop ? 1 : 0.62;
    traceRoundedRect(ctx, BTN_DROP.x + 2, BTN_DROP.y + 4, BTN_DROP.w, BTN_DROP.h, 17);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.22)';
    ctx.fill();

    traceRoundedRect(ctx, BTN_DROP.x, BTN_DROP.y, BTN_DROP.w, BTN_DROP.h, 17);
    ctx.fillStyle = magnetOn ? '#FFD954' : isSweet ? '#94D484' : '#EC7A8C';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Gloss highlight
    traceRoundedRect(ctx, BTN_DROP.x + 12, BTN_DROP.y + 6, BTN_DROP.w - 24, 8, 4);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.45)';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 14px ${FONT_STACK}`;
    ctx.fillStyle = magnetOn || isSweet ? INK : CREAM;
    ctx.fillText(
      magnetOn ? 'MAGNET!' : isSweet ? 'SWEET DROP!' : 'DROP CLAW',
      BTN_DROP.x + BTN_DROP.w / 2,
      BTN_DROP.y + 26
    );
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillStyle = magnetOn || isSweet ? GRAIN : '#FFF1F3';
    ctx.fillText(
      phase === 'aim' ? (isSweet ? '100% Hold Ready' : 'Slide or Tap') : 'Claw Working...',
      BTN_DROP.x + BTN_DROP.w / 2,
      BTN_DROP.y + 43
    );
    ctx.restore();

    // Right Nudge Pile button
    ctx.save();
    ctx.globalAlpha = nudgeCharges > 0 ? 1 : 0.55;
    traceRoundedRect(ctx, BTN_NUDGE.x + 2, BTN_NUDGE.y + 3, BTN_NUDGE.w, BTN_NUDGE.h, 13);
    ctx.fillStyle = 'rgba(74, 53, 42, 0.18)';
    ctx.fill();
    traceRoundedRect(ctx, BTN_NUDGE.x, BTN_NUDGE.y, BTN_NUDGE.w, BTN_NUDGE.h, 13);
    ctx.fillStyle = '#FFF5DC';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 11.5px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.fillText('Nudge Pile', BTN_NUDGE.x + BTN_NUDGE.w / 2, BTN_NUDGE.y + 19);
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillStyle = GRAIN;
    ctx.fillText(`x${nudgeCharges} Free`, BTN_NUDGE.x + BTN_NUDGE.w / 2, BTN_NUDGE.y + 35);
    ctx.restore();
  }

  function drawOverlayFx() {
    for (const p of particles) {
      const alpha = clamp(1 - p.age / p.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.type === 'heart') {
        drawHeart(ctx, p.x, p.y, p.size, p.color);
      } else {
        drawSparkle(ctx, p.x, p.y, p.size, p.color);
      }
      ctx.restore();
    }

    for (const b of badges) {
      drawFloatingBadge(ctx, b);
    }

    drawCoopBanner(ctx, banner, 84);
  }

  function render() {
    dpr = setupHighDpiCanvas(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const wobbleTension = phase === 'lift' && grabState && grabState.quality === 'wobble' && !grabState.rescued;
    const microX = wobbleTension ? Math.sin(elapsed * 64) * 1.9 : 0;
    const microY = wobbleTension ? Math.cos(elapsed * 52) * 1.1 : 0;
    const shakeX = (machineShake > 0 ? Math.sin(elapsed * 55) * machineShake * 8 : 0) + microX;
    const shakeY = (machineShake > 0 ? Math.cos(elapsed * 48) * machineShake * 4 : 0) + microY;

    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawCabinetShell();
    drawInteriorDisplay();
    drawConsoleButtons();
    ctx.restore();

    drawOverlayFx();
    clawParticles.draw(ctx);
    drawFloatingPopups(ctx, clawPopups, 1 / 60);
    drawFeverRim(ctx, clawFever, LOGICAL_W, LOGICAL_H);
  }

  function loop(ts) {
    if (destroyed) return;
    const power = typeof window !== 'undefined' ? window.__shPower : null;
    if ((typeof document !== 'undefined' && document.hidden) || power?.getProfile?.().mode === 'paused') {
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (lastTime && power && !power.shouldRenderFrame(ts, lastTime)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTime) lastTime = ts;
    const dt = Math.min((ts - lastTime) / 1000, 0.055);
    lastTime = ts;

    update(dt);
    if (destroyed || completed) { rafId = 0; return; }
    render();
    rafId = requestAnimationFrame(loop);
  }

  coop.connect();
  emitProgress();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      abortCtrl.abort();
      coop.destroy();
      try {
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Ignore teardown errors
      }
    },
    finishEarly() {
      if (destroyed || completed) return;
      finishAndReport();
    },
    receiveCoopEvent(pkt) {
      coop.receive(pkt);
    },
  };
}
