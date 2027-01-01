// Honeycrumb Nook v3: Daily Rituals, Mood & Nudge, Couple Calendar,
// Wooden Spinner Wheel, Arcade Meta Progress, Settings & Cottage Handbook.
// Strict rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

import * as Catalog from './catalog.js';
import { renderIcon as rawRenderIcon } from './icons.js';
import {
  ALL_HOUSE_ROOM_IDS,
  applyCoupleRankCoinBonus,
  addCoupleXp,
  getActiveHouseBuffs,
  getPartnerDisplayName as stateGetPartnerDisplayName,
} from './state.js';

export function getWellFedBuffInfo(state, now = Date.now()) {
  const buffs = getActiveHouseBuffs(state, now);
  const minsLeft = buffs.wellFedActive ? Math.max(1, Math.ceil(buffs.wellFedRemainingMs / 60000)) : 0;
  return {
    active: buffs.wellFedActive,
    coinBonusPct: buffs.wellFedCoinPct,
    remainingMs: buffs.wellFedRemainingMs,
    minutesLeft: minsLeft,
    label: buffs.wellFedActive ? `Well-Fed +${buffs.wellFedCoinPct}% Coins (${minsLeft}m)` : '',
  };
}

export function getHouseBuffSummary(state, now = Date.now()) {
  const buffs = getActiveHouseBuffs(state, now);
  const wellFedMins = buffs.wellFedActive ? Math.max(1, Math.ceil(buffs.wellFedRemainingMs / 60000)) : 0;
  const spaGlowMins = buffs.spaGlowActive ? Math.max(1, Math.ceil(buffs.spaGlowRemainingMs / 60000)) : 0;
  return {
    ...buffs,
    wellFedMinutesLeft: wellFedMins,
    spaGlowMinutesLeft: spaGlowMins,
    wellFedLabel: buffs.wellFedActive ? `Well-Fed: +${buffs.wellFedCoinPct}% Coins (${wellFedMins}m)` : '',
    spaGlowLabel: buffs.spaGlowActive ? `Spa Glow: +${buffs.spaGlowXpPct}% Rank XP (${spaGlowMins}m)` : '',
    houseRoomCount: ALL_HOUSE_ROOM_IDS.length,
  };
}

export const ALL_MINIGAME_IDS = [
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
  'cozyChess',
  'cozyWordle',
  'wordLinks',
  'honeyHive',
  'codeBrew',
];

const FALLBACK_GAME_NAMES = {
  durian: 'Tropical Durian Drop',
  tiles: 'Bakery 3-Tile Tray',
  pantry: 'Pantry Shelf Sort',
  teaMerge: 'Tea-Table 4x4 Merge',
  plushieClaw: 'Honest Plushie Claw',
  pancake: 'Sunlit Pancake Stack',
  blockBake: 'Honey Block Bake',
  bobaPop: 'Boba Pop Rush',
  bentoPack: 'Bento Box Pack',
  kayaToast: 'Kaya Toast Flip',
  matchaPour: 'Matcha Latte Pour',
  lanternFish: 'Lantern Pond Fish',
  candySwap: 'Sugarplum Candy Swap',
  paperGlide: 'Paper Plane Breeze',
  acornSling: 'Acorn Slingshot Picnic',
  citrusSlice: 'Yuzu Citrus Slice',
  cloudHop: 'Cloud Cushion Hop',
  mouseBoop: 'Pantry Mouse Boop',
  memoryPair: 'Postcard Memory Pair',
  creekHop: 'Stepping-Stone Creek',
  pegDrop: 'Honeybee Peg Drop',
  teacupChime: 'Teacup Chime Duet',
  cozyChess: 'Cozy Pastry Chess',
  cozyWordle: 'Cozy Wordle',
  wordLinks: 'Word Links',
  honeyHive: 'Honey Hive',
  codeBrew: 'Code Brew',
};

const FALLBACK_GAME_THRESHOLDS = {
  durian: [250, 650, 1250],
  tiles: [320, 620, 920],
  pantry: [350, 720, 1100],
  teaMerge: [320, 720, 1250],
  plushieClaw: [180, 460, 820],
  pancake: [360, 760, 1300],
  blockBake: [180, 420, 780],
  bobaPop: [220, 480, 860],
  bentoPack: [240, 520, 860],
  kayaToast: [220, 460, 780],
  matchaPour: [200, 380, 540],
  lanternFish: [140, 300, 480],
  candySwap: [280, 620, 1050],
  paperGlide: [160, 380, 680],
  acornSling: [320, 680, 1120],
  citrusSlice: [220, 480, 840],
  cloudHop: [260, 580, 980],
  mouseBoop: [240, 520, 860],
  memoryPair: [220, 480, 780],
  creekHop: [180, 420, 720],
  pegDrop: [240, 500, 820],
  teacupChime: [320, 720, 1200],
  cozyChess: [90, 180, 290],
  cozyWordle: [130, 200, 260],
  wordLinks: [110, 200, 280],
  honeyHive: [80, 180, 300],
  codeBrew: [120, 200, 270],
};

const FALLBACK_GAME_CATEGORIES = {
  durian: 'puzzle',
  tiles: 'puzzle',
  pantry: 'puzzle',
  teaMerge: 'puzzle',
  plushieClaw: 'cozy',
  pancake: 'kitchen',
  blockBake: 'puzzle',
  bobaPop: 'arcade',
  bentoPack: 'kitchen',
  kayaToast: 'kitchen',
  matchaPour: 'kitchen',
  lanternFish: 'cozy',
  candySwap: 'puzzle',
  paperGlide: 'arcade',
  acornSling: 'arcade',
  citrusSlice: 'arcade',
  cloudHop: 'arcade',
  mouseBoop: 'cozy',
  memoryPair: 'puzzle',
  creekHop: 'arcade',
  pegDrop: 'cozy',
  teacupChime: 'kitchen',
  cozyChess: 'board',
  cozyWordle: 'board',
  wordLinks: 'board',
  honeyHive: 'board',
  codeBrew: 'board',
};

const FALLBACK_DAILY_QUESTIONS = [
  { id: 'q01', prompt: 'What small moment made you smile most today?', tag: 'Daily Check-In' },
  { id: 'q02', prompt: 'Which comfort meal sounds perfect for tonight?', tag: 'Food Mood' },
  { id: 'q03', prompt: 'If we had a surprise free afternoon tomorrow, how would we spend it?', tag: 'Daydream' },
  { id: 'q04', prompt: 'What song feels like our cozy living room right now?', tag: 'Soundtrack' },
  { id: 'q05', prompt: 'What tiny thing did your partner do recently that you appreciated?', tag: 'Gratitude' },
  { id: 'q06', prompt: 'Pick our next bakery treat to bake or buy together.', tag: 'Sweet Pick' },
  { id: 'q07', prompt: 'Early bird slow coffee or late-night snack run?', tag: 'This or That' },
  { id: 'q08', prompt: 'What is one place you want us to visit next season?', tag: 'Mini Trip' },
  { id: 'q09', prompt: 'Which movie or show should we save for our next blanket night?', tag: 'Watchlist' },
  { id: 'q10', prompt: 'What chore would feel way better if we tackled it with music on?', tag: 'Teamwork' },
  { id: 'q11', prompt: 'Share one silly nickname or inside joke that always gets you.', tag: 'Us Two' },
  { id: 'q12', prompt: 'What is one little win from this week worth celebrating?', tag: 'Proud Moment' },
];

const FALLBACK_PARTNER_REPLIES = [
  'Reading your answer made me grin at my screen. Saving this one!',
  'Okay, I love that answer so much. Putting it on our weekend list.',
  'Me too, honestly. Can we make that happen sooner rather than later?',
  'Adding a warm gold star next to this thought in our scrapbook.',
  'You always pick the coziest answers. Best roommate ever.',
];

const FALLBACK_MOODS = [
  { id: 'cozy', label: 'Cozy', icon: 'moodCozy', tone: '#EAF4E2' },
  { id: 'happy', label: 'Happy', icon: 'moodHappy', tone: '#FEF5DA' },
  { id: 'miss', label: 'Miss You', icon: 'moodMiss', tone: '#FDE7EC' },
  { id: 'hungry', label: 'Hungry', icon: 'moodHungry', tone: '#FDE9E0' },
  { id: 'sleepy', label: 'Sleepy', icon: 'moodSleepy', tone: '#E8F0FA' },
  { id: 'busy', label: 'Busy', icon: 'moodBusy', tone: '#F2EBF9' },
];

const FALLBACK_STAR_MILESTONES = [
  { stars: 6,  label: 'Warm Starter',        reward: { coins: 60 } },
  { stars: 12, label: 'Cafe Regulars',       reward: { coins: 90, trackId: 'track_rain' } },
  { stars: 18, label: 'Cozy Builders',       reward: { coins: 120, materials: { berries: 2, yarn: 2, oak: 2 } } },
  { stars: 24, label: 'Golden Bakers',       reward: { coins: 160, trackId: 'track_cafe' } },
  { stars: 36, label: 'Starlight Masters',   reward: { coins: 240, trackId: 'track_starlight_waltz', materials: { berries: 3, yarn: 3, oak: 3 } } },
  { stars: 48, label: 'Arcade Sweethearts',  reward: { coins: 340, materials: { berries: 4, yarn: 4, oak: 4 } } },
  { stars: 60, label: 'Cozy Grandmasters',   reward: { coins: 420, materials: { berries: 5, yarn: 5, oak: 5 } } },
  { stars: 66, label: 'Second Home Legends', reward: { coins: 500, materials: { berries: 6, yarn: 6, oak: 6 } } },
  { stars: 69, label: 'Grand Pastry Masters', reward: { coins: 680, materials: { berries: 8, yarn: 8, oak: 8 } } },
  { stars: 75, label: 'Wordsmith Partners',  reward: { coins: 850, materials: { berries: 12, yarn: 12, oak: 12 } } },
  { stars: 81, label: 'Brilliant Soulmates', reward: { coins: 1000, materials: { berries: 15, yarn: 15, oak: 15 } } },
];

export const WHEEL_PRESETS = {
  food: {
    id: 'food',
    label: 'What to Eat?',
    slices: ['Ramen Night', 'Kaya Toast', 'Sushi Roll', 'Tacos', 'Pasta Bowl', 'Dim Sum'],
  },
  date: {
    id: 'date',
    label: 'Date Night',
    slices: ['Sunset Walk', 'Board Games', 'Bake Cookies', 'Bookshop', 'Picnic', 'Arcade'],
  },
  movie: {
    id: 'movie',
    label: 'Movie Pick',
    slices: ['Cozy Anime', 'Rom-Com', 'Mystery', 'Sci-Fi', 'Throwback', 'Documentary'],
  },
  sweet: {
    id: 'sweet',
    label: 'Sweet Craving',
    slices: ['Matcha Cake', 'Brown Sugar Boba', 'Warm Churros', 'Gelato Cup', 'Strawberry Tart', 'Honey Toast'],
  },
  rainy: {
    id: 'rainy',
    label: 'Rainy Day',
    slices: ['Blanket Fort', 'Bake Brownies', 'Puzzle Table', 'Hot Cocoa', 'Vinyl Sway', 'Cozy Co-Op'],
  },
  custom: {
    id: 'custom',
    label: 'Custom',
    slices: ['Your Pick', 'My Pick', 'Flip a Coin', 'Surprise Me'],
  },
};

if (Array.isArray(Catalog.SPINNER_PRESETS)) {
  for (const p of Catalog.SPINNER_PRESETS) {
    if (!p || !p.id || !Array.isArray(p.slices) || p.slices.length < 2) continue;
    const key = p.id === 'eat' ? 'food' : p.id;
    if (!WHEEL_PRESETS[key]) {
      WHEEL_PRESETS[key] = {
        id: key,
        label: p.label || key,
        slices: [...p.slices],
      };
    }
  }
}

const WHEEL_PASTELS = [
  '#FAD2CC',
  '#FDE7B0',
  '#CFE5BF',
  '#C7DCF2',
  '#E5D4F0',
  '#F7C6D5',
  '#F4D9B8',
  '#C6E4DA',
];

const GUIDEBOOK_TABS = [
  { id: 'walk', label: 'Move', icon: 'play' },
  { id: 'coins', label: 'Coins', icon: 'coin' },
  { id: 'coop', label: 'Co-Op', icon: 'users' },
  { id: 'closet', label: 'Closet', icon: 'gift' },
  { id: 'profile', label: 'Us', icon: 'heart' },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(raw, maxLen = 120) {
  return String(raw ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function safeIcon(name, size = 18, extraClass = '') {
  try {
    return rawRenderIcon(name, size, extraClass);
  } catch {
    return '';
  }
}

function getQuestionsList() {
  return Array.isArray(Catalog.DAILY_QUESTIONS) && Catalog.DAILY_QUESTIONS.length > 0
    ? Catalog.DAILY_QUESTIONS
    : FALLBACK_DAILY_QUESTIONS;
}

function getMoodsList() {
  return Array.isArray(Catalog.COUPLE_MOODS) && Catalog.COUPLE_MOODS.length > 0
    ? Catalog.COUPLE_MOODS
    : FALLBACK_MOODS;
}

function getStarMilestonesList() {
  return Array.isArray(Catalog.STAR_MILESTONES) && Catalog.STAR_MILESTONES.length > 0
    ? Catalog.STAR_MILESTONES
    : FALLBACK_STAR_MILESTONES;
}

function normalizeGameCategory(cat) {
  const c = String(cat || '').toLowerCase().trim();
  if (c === 'puzzle' || c === 'puzzles') return 'puzzle';
  if (c === 'arcade') return 'arcade';
  if (c === 'kitchen') return 'kitchen';
  if (c === 'cozy') return 'cozy';
  return '';
}

function getGameMeta(gameId) {
  const list = Array.isArray(Catalog.MINIGAMES_CATALOG) ? Catalog.MINIGAMES_CATALOG : [];
  const found = list.find((g) => g.id === gameId);
  if (found) {
    return {
      ...found,
      category: normalizeGameCategory(found.category || FALLBACK_GAME_CATEGORIES[gameId]),
      starThresholds: Array.isArray(found.starThresholds) && found.starThresholds.length === 3
        ? found.starThresholds
        : (FALLBACK_GAME_THRESHOLDS[gameId] || [200, 460, 820]),
    };
  }
  return {
    id: gameId,
    name: FALLBACK_GAME_NAMES[gameId] || 'Cozy Mini-Game',
    icon: gameId,
    category: FALLBACK_GAME_CATEGORIES[gameId] || 'cozy',
    starThresholds: FALLBACK_GAME_THRESHOLDS[gameId] || [200, 460, 820],
  };
}

function hashString(str) {
  let h = 2166136261;
  const s = String(str ?? '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function parseLocalDate(dateKey) {
  if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return null;
  }
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  dt.setHours(0, 0, 0, 0);
  return dt;
}

function diffDays(fromKey, toKey) {
  const a = parseLocalDate(fromKey);
  const b = parseLocalDate(toKey);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

function resolveRoleName(state, role, getPartnerDisplayName) {
  if (typeof getPartnerDisplayName === 'function') {
    try {
      const name = cleanText(getPartnerDisplayName(state, role), 24);
      if (name) return name;
    } catch {
      // Fallback below
    }
  }
  return cleanText(stateGetPartnerDisplayName(state, role), 24) || (role === 'her' ? 'Maya' : 'You');
}

function getDefaultPartnerName(state, getPartnerDisplayName) {
  const otherRole = state?.activePov === 'her' ? 'you' : 'her';
  return resolveRoleName(state, otherRole, getPartnerDisplayName);
}

/* ==========================================================================
   Anti-Rectangle Tactile Pebble / Paper / Ticket Stylesheet
   ========================================================================== */

let qolStylesInjected = false;

export function ensureCoupleQolStyles() {
  if (qolStylesInjected) return;
  try {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('honeycrumb-qol-styles')) {
      qolStylesInjected = true;
      return;
    }

    const style = document.createElement('style');
    style.id = 'honeycrumb-qol-styles';
    style.textContent = `
      :where(.qol-paper) {
        position: relative;
        background: var(--cream-hi, #FFF9EE);
        border: 2.5px solid var(--ink, #3B2820);
        border-radius: 20px;
        padding: 13px;
        box-shadow: var(--shadow-comic-lg, 4px 5px 0 #3B2820);
        display: flex;
        flex-direction: column;
        gap: 10px;
        contain: layout style;
      }
      :where(.qol-paper--rose) {
        background: var(--rose-soft, #FDE8ED);
      }
      :where(.qol-paper--butter) {
        background: var(--butter-soft, #FEF5D8);
      }
      :where(.qol-paper--matcha) {
        background: var(--matcha-soft, #EAF4E2);
      }
      :where(.qol-paper--sky) {
        background: var(--lavender-soft, #F2ECFA);
      }
      :where(.qol-head) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        padding: 7px 10px;
        border-radius: 13px;
        border: 2px solid var(--ink, #3B2820);
        background-color: var(--butter-soft, #FEF5D8);
        background-image: var(--halftone-dots, radial-gradient(rgba(59, 40, 32, 0.08) 1.2px, transparent 1.2px));
        background-size: 8px 8px;
      }
      :where(.qol-title-row) {
        display: inline-flex;
        align-items: center;
        gap: 7px;
      }
      :where(.qol-title) {
        margin: 0;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 14.5px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.2;
      }
      :where(.qol-sub) {
        margin: 0;
        font-size: 12px;
        font-weight: 700;
        color: var(--ink-soft, #644638);
        line-height: 1.35;
      }
      :where(.qol-ticket) {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        color: var(--ink, #3B2820);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 11px;
        font-weight: 700;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        white-space: nowrap;
      }
      :where(.qol-ticket--rose) {
        background: var(--rose, #F7B7C4);
        color: var(--ink, #3B2820);
      }
      :where(.qol-ticket--matcha) {
        background: var(--matcha, #A8CC92);
        color: var(--ink, #3B2820);
      }
      :where(.qol-ticket--butter) {
        background: var(--butter, #F6CE65);
        color: var(--ink, #3B2820);
      }
      :where(.qol-ticket--sky) {
        background: var(--lavender, #C3B0DF);
        color: var(--ink, #3B2820);
      }
      :where(.qol-prompt) {
        padding: 11px 13px;
        border-radius: 15px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 15px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.32;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.qol-input) {
        width: 100%;
        min-width: 0;
        min-height: 40px;
        padding: 8px 12px;
        border-radius: 13px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        color: var(--ink, #3B2820);
        font-size: 16px;
        font-weight: 700;
        box-shadow: inset 0 2px 0 rgba(59, 40, 32, 0.08);
      }
      :where(.qol-input:focus) {
        outline: 2.5px solid var(--terracotta, #E88765);
        outline-offset: 1px;
      }
      :where(.qol-pebble-btn) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 36px;
        padding: 7px 13px;
        border: 2px solid var(--ink, #3B2820);
        border-radius: 999px;
        background: var(--cream, #FBF0DC);
        color: var(--ink, #3B2820);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 700;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        transition: transform 0.12s ease, background-color 0.14s ease;
        cursor: pointer;
      }
      :where(.qol-pebble-btn:active) {
        transform: translate3d(1.5px, 2px, 0);
        box-shadow: 0.5px 1px 0 var(--ink, #3B2820);
      }
      :where(.qol-pebble-btn--primary) {
        background: var(--terracotta, #E88765);
        color: var(--ink, #3B2820);
      }
      :where(.qol-pebble-btn--rose) {
        background: var(--rose, #F7B7C4);
        color: var(--ink, #3B2820);
      }
      :where(.qol-pebble-btn--matcha) {
        background: var(--matcha, #A8CC92);
        color: var(--ink, #3B2820);
      }
      :where(.qol-pebble-btn--butter) {
        background: var(--butter, #F6CE65);
        color: var(--ink, #3B2820);
      }
      :where(.qol-pebble-btn--ghost) {
        background: var(--cream-hi, #FFF9EE);
        color: var(--ink, #3B2820);
      }
      :where(.qol-pebble-btn--danger) {
        background: var(--rose-soft, #FDE8ED);
        color: #8F2F45;
      }
      :where(.qol-reveal-grid) {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      @media (max-width: 460px) {
        :where(.qol-reveal-grid) {
          grid-template-columns: 1fr;
        }
      }
      :where(.qol-answer-slip) {
        padding: 10px 12px;
        border-radius: 14px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      :where(.qol-answer-slip.is-locked) {
        background-color: var(--cream, #FBF0DC);
        background-image: var(--halftone-dots, radial-gradient(rgba(59, 40, 32, 0.08) 1.2px, transparent 1.2px));
        background-size: 8px 8px;
      }
      :where(.qol-answer-label) {
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 11px;
        font-weight: 700;
        color: var(--ink-soft, #644638);
      }
      :where(.qol-answer-text) {
        font-size: 13px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.35;
      }
      :where(.qol-history-list) {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-top: 8px;
        border-top: 2px dashed rgba(59, 40, 32, 0.25);
      }
      :where(.qol-history-item) {
        padding: 8px 10px;
        border-radius: 12px;
        border: 1.8px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        font-size: 11.5px;
        line-height: 1.3;
        color: var(--ink-soft, #644638);
      }
      :where(.qol-mood-row) {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      :where(.qol-mood-pill) {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 11px;
        border: 2px solid var(--ink, #3B2820);
        border-radius: 999px;
        background: var(--cream-hi, #FFF9EE);
        color: var(--ink, #3B2820);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 12px;
        font-weight: 700;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        cursor: pointer;
        transition: transform 0.12s ease, background-color 0.14s ease;
      }
      :where(.qol-milestone-row) {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
      }
      :where(.qol-mood-pill:active) {
        transform: translate3d(1.5px, 2px, 0);
        box-shadow: 0.5px 1px 0 var(--ink, #3B2820);
      }
      :where(.qol-mood-pill.is-active) {
        background: var(--butter, #F6CE65);
        color: var(--ink, #3B2820);
      }
      :where(.qol-nudge-btn) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        width: 100%;
        min-height: 42px;
        padding: 9px 16px;
        border: 2px solid var(--ink, #3B2820);
        border-radius: 999px;
        background: var(--rose, #F7B7C4);
        color: var(--ink, #3B2820);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 13.5px;
        font-weight: 700;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        cursor: pointer;
        transition: transform 0.12s ease;
      }
      :where(.qol-nudge-btn:active) {
        transform: translate3d(1.5px, 2px, 0);
        box-shadow: 0.5px 1px 0 var(--ink, #3B2820);
      }
      :where(.qol-cal-hero) {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      :where(.qol-medallion) {
        width: 76px;
        height: 76px;
        border-radius: 50%;
        border: 2.5px solid var(--ink, #3B2820);
        background: var(--butter, #F6CE65);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.qol-medallion__num) {
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 23px;
        font-weight: 800;
        color: var(--ink, #3B2820);
        line-height: 1;
      }
      :where(.qol-medallion__lbl) {
        font-size: 10px;
        font-weight: 800;
        color: var(--ink-soft, #644638);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      :where(.qol-milestone-list) {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      :where(.qol-milestone-row) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 11px;
        border-radius: 14px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.qol-wheel-wrap) {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      :where(.qol-wheel-stage) {
        position: relative;
        width: 214px;
        height: 214px;
        border-radius: 50%;
        border: 2.5px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        box-shadow: var(--shadow-comic-lg, 4px 5px 0 #3B2820);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      :where(.qol-wheel-peg) {
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 3;
      }
      :where(.qol-wheel-svg) {
        width: 204px;
        height: 204px;
        transition: transform 3.2s cubic-bezier(0.18, 0.86, 0.24, 1);
      }
      :where(.qol-wheel-svg.is-spinning) {
        will-change: transform;
      }
      :where(.qol-chip-row) {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        justify-content: center;
      }
      :where(.qol-slice-chip) {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        font-size: 11.5px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.qol-slice-chip button) {
        border: none;
        background: transparent;
        padding: 0;
        display: inline-flex;
        align-items: center;
        cursor: pointer;
        color: var(--ink-soft, #644638);
      }
      :where(.qol-arcade-strip) {
        display: flex;
        flex-direction: column;
        gap: 9px;
        padding: 11px;
        border-radius: 18px;
        border: 2.5px solid var(--ink, #3B2820);
        background-color: var(--butter-soft, #FEF5D8);
        background-image: var(--halftone-dots, radial-gradient(rgba(59, 40, 32, 0.08) 1.2px, transparent 1.2px));
        background-size: 8px 8px;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        contain: layout style;
      }
      :where(.qol-quest-grid) {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      @media (max-width: 520px) {
        :where(.qol-quest-grid) {
          grid-template-columns: 1fr;
        }
      }
      :where(.qol-quest-pill) {
        padding: 7px 9px;
        border-radius: 13px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        display: flex;
        flex-direction: column;
        gap: 3px;
        box-shadow: 1.5px 2px 0 var(--ink, #3B2820);
      }
      :where(.qol-quest-pill.is-done) {
        background: var(--matcha-soft, #EAF4E2);
      }
      :where(.qol-weekly-card) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 14px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        contain: layout style;
      }
      :where(.qol-weekly-pips) {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      :where(.qol-weekly-pip) {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream, #FBF0DC);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        font-weight: 800;
        color: var(--ink-soft, #644638);
      }
      :where(.qol-weekly-pip.is-filled) {
        background: var(--butter, #F6CE65);
        color: var(--ink, #3B2820);
      }
      :where(.qol-star-track) {
        position: relative;
        height: 12px;
        border-radius: 999px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        overflow: hidden;
      }
      :where(.qol-star-fill) {
        width: 100%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--butter, #F6CE65) 0%, var(--terracotta, #E88765) 100%);
        transform-origin: left center;
        transition: transform 0.35s ease;
      }
      :where(.qol-rested-ribbon) {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 11px;
        border-radius: 14px;
        border: 2px solid var(--ink, #3B2820);
        background-color: var(--rose-soft, #FDE8ED);
        background-image: var(--halftone-dots, radial-gradient(rgba(59, 40, 32, 0.08) 1.2px, transparent 1.2px));
        background-size: 8px 8px;
        color: var(--ink, #3B2820);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 11.5px;
        font-weight: 700;
      }
      :where(.qol-settings-stack) {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
        width: 100%;
      }
      :where(.qol-slider-row) {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      :where(.qol-slider-row input[type="range"]) {
        width: 100%;
        accent-color: var(--terracotta, #E88765);
      }
      :where(.qol-guide-tabs) {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      :where(.qol-guide-card) {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 15px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.qol-guide-icon) {
        width: 36px;
        height: 36px;
        border-radius: 11px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--butter-soft, #FEF5D8);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      :where(.qol-inline-form) {
        display: flex;
        gap: 7px;
        align-items: center;
        flex-wrap: wrap;
      }
      :where(.qol-inline-form > .qol-input) {
        flex: 1 1 130px;
        min-width: 0;
      }
      :where(.qol-row-between) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      :where(.sh-switchplate) {
        display: flex;
        flex-direction: column;
        gap: 9px;
        padding: 11px;
        border-radius: 16px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream, #FBF0DC);
        box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.7), 2px 3px 0 var(--ink, #3B2820);
      }
      :where(.sh-rocker-row) {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      :where(.sh-rocker-btn) {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        min-height: 52px;
        padding: 6px 6px;
        border-radius: 10px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        color: var(--ink, #3B2820);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1.15;
        text-align: center;
        box-shadow: 0 3px 0 var(--ink, #3B2820), inset 0 1.5px 0 rgba(255, 255, 255, 0.65);
        cursor: pointer;
        transition: transform 0.1s ease, background-color 0.14s ease;
      }
      :where(.sh-rocker-btn.is-on) {
        background: var(--butter, #F6CE65);
      }
      :where(.sh-rocker-btn:active) {
        transform: translate3d(0, 2px, 0);
        box-shadow: 0 1px 0 var(--ink, #3B2820), inset 0 1px 0 rgba(255, 255, 255, 0.45);
      }
      :where(.sh-toggle-wrap) {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 6px 10px;
        border-radius: 12px;
        border: 1.8px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        cursor: pointer;
        user-select: none;
      }
      :where(.sh-toggle-label) {
        font-weight: 700;
        color: var(--ink, #3B2820);
      }
      :where(.sh-toggle-input) {
        position: absolute;
        opacity: 0;
        width: 1px;
        height: 1px;
        pointer-events: none;
      }
      :where(.sh-toggle-switch) {
        position: relative;
        width: 42px;
        height: 24px;
        flex-shrink: 0;
        border-radius: 999px;
        border: 2px solid var(--ink, #3B2820);
        background: #E7D6BE;
        box-shadow: inset 0 1.5px 0 rgba(59, 40, 32, 0.14);
        transition: background-color 0.16s ease;
      }
      :where(.sh-toggle-switch::after) {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 1.8px solid var(--ink, #3B2820);
        background: #FFFDF7;
        box-shadow: 0 1.5px 0 var(--ink, #3B2820);
        transform: translate3d(0, 0, 0);
        transition: transform 0.16s cubic-bezier(0.24, 1.18, 0.48, 1), background-color 0.16s ease;
      }
      :where(.sh-toggle-input:checked + .sh-toggle-switch) {
        background: var(--matcha, #A8CC92);
      }
      :where(.sh-toggle-input:checked + .sh-toggle-switch::after) {
        background: var(--butter, #F6CE65);
        transform: translate3d(18px, 0, 0);
      }
      :where(.sh-toggle-input:focus-visible + .sh-toggle-switch) {
        outline: 2.5px solid var(--terracotta, #E88765);
        outline-offset: 2px;
      }
      :where(.sh-keybox-drawer) {
        border-radius: 15px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--butter-soft, #FEF5D8);
        box-shadow: 2px 3px 0 var(--ink, #3B2820);
        overflow: hidden;
      }
      :where(.sh-keybox-summary) {
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 11px;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        cursor: pointer;
      }
      :where(.sh-keybox-summary::-webkit-details-marker) {
        display: none;
      }
      :where(.sh-keybox-body) {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 11px 11px;
        border-top: 2px dashed rgba(59, 40, 32, 0.24);
        background: var(--cream-hi, #FFF9EE);
      }
      :where(.sh-door-keyplate) {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 14px;
        border: 2px solid var(--ink, #3B2820);
        background: linear-gradient(180deg, #FCE7AD 0%, #F4CA6E 100%);
        color: var(--ink, #3B2820);
        box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.65), 2px 3px 0 var(--ink, #3B2820);
      }
      :where(.sh-deck-diagram-card) {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      :where(.sh-deck-svg-wrap) {
        border-radius: 16px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream, #FBF0DC);
        padding: 8px;
        box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.7);
      }
      :where(.sh-deck-svg) {
        display: block;
        width: 100%;
        height: auto;
      }
      :where(.sh-deck-svg [data-deck-svg-part]) {
        transition: transform 0.14s ease, opacity 0.14s ease;
        transform-box: fill-box;
        transform-origin: center;
      }
      :where(.sh-deck-svg [data-deck-svg-part].is-lit) {
        transform: scale(1.08);
      }
      :where(.sh-deck-svg [data-deck-svg-part].is-lit rect),
      :where(.sh-deck-svg [data-deck-svg-part].is-lit circle),
      :where(.sh-deck-svg [data-deck-svg-part].is-lit path) {
        stroke: #E85A3C;
      }
      :where(.sh-deck-controls-grid) {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }
      @media (max-width: 520px) {
        :where(.sh-deck-controls-grid) {
          grid-template-columns: 1fr;
        }
      }
      :where(.sh-deck-ctrl-row) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 9px;
        border-radius: 11px;
        border: 1.8px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFF9EE);
        font-size: 11.5px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        cursor: pointer;
        transition: background-color 0.12s ease, transform 0.1s ease;
      }
      :where(.sh-deck-ctrl-row:hover),
      :where(.sh-deck-ctrl-row:focus-visible),
      :where(.sh-deck-ctrl-row.is-lit) {
        background: var(--butter-soft, #FEF5D8);
        outline: none;
      }
      :where(.sh-deck-kbd) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 2px 7px;
        border-radius: 7px;
        border: 1.6px solid var(--ink, #3B2820);
        background: var(--butter, #F6CE65);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 10.5px;
        font-weight: 800;
        white-space: nowrap;
        box-shadow: 0 1.5px 0 var(--ink, #3B2820);
      }
      :where(.sh-deck-note) {
        padding: 8px 11px;
        border-radius: 13px;
        border: 1.8px dashed var(--ink-soft, #644638);
        background: var(--matcha-soft, #EAF4E2);
        font-size: 11.5px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.38;
      }
    `;
    document.head.appendChild(style);
    qolStylesInjected = true;
  } catch {
    // Ignore in non-DOM runtimes
  }
}

/* ==========================================================================
   Date, ISO Week & Rotating Quest Helpers
   ========================================================================== */

export function getTodayKey(date = new Date()) {
  const dt = date instanceof Date ? date : new Date(date);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(date = new Date()) {
  const base = typeof date === 'string'
    ? (parseLocalDate(date) || new Date())
    : (date instanceof Date ? new Date(date.getFullYear(), date.getMonth(), date.getDate()) : new Date(date));
  const dayNum = (base.getDay() + 6) % 7; // Mon=0 .. Sun=6
  base.setDate(base.getDate() - dayNum + 3); // Nearest Thursday defines ISO week-year
  const firstThursday = new Date(base.getFullYear(), 0, 4);
  const firstDayNum = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstDayNum + 3);
  const weekNo = 1 + Math.round((base.getTime() - firstThursday.getTime()) / (7 * 86400000));
  return `${base.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getDailySpotlightGameId(dateKey = getTodayKey()) {
  const idx = hashString(`hc_spotlight_${dateKey}`) % ALL_MINIGAME_IDS.length;
  return ALL_MINIGAME_IDS[idx];
}

const ROTATING_DAILY_QUEST_POOL = [
  { id: 'earn_stars',   title: 'Win 2 Cozy Stars',           target: 2, icon: 'star',    kind: 'general' },
  { id: 'play_rounds',  title: 'Finish 2 Mini-Games',        target: 2, icon: 'trophy',  kind: 'general' },
  { id: 'hit_fever',    title: 'Trigger 1 Glow Fever',       target: 1, icon: 'flame',   kind: 'general' },
  { id: 'coop_or_duet', title: 'Play Co-Op or Share a Duet', target: 1, icon: 'users',   kind: 'general' },
  { id: 'play_puzzle',  title: 'Play 1 Puzzle Game',         target: 1, icon: 'tiles',   kind: 'genre', category: 'puzzle' },
  { id: 'play_arcade',  title: 'Play 1 Arcade Game',         target: 1, icon: 'bobaPop', kind: 'genre', category: 'arcade' },
  { id: 'play_kitchen', title: 'Play 1 Kitchen Game',        target: 1, icon: 'pancake', kind: 'genre', category: 'kitchen' },
  { id: 'play_cozy',    title: 'Play 1 Cozy Game',           target: 1, icon: 'claw',    kind: 'genre', category: 'cozy' },
  { id: 'beat_best',    title: 'Set 1 New Personal Best',    target: 1, icon: 'sparkle', kind: 'general' },
];

function buildDailyQuestsForDate(dateKey) {
  const spotlightId = getDailySpotlightGameId(dateKey);
  const spotMeta = getGameMeta(spotlightId);

  const slot1 = {
    id: 'play_spotlight',
    title: `Play ${spotMeta.name}`,
    target: 1,
    icon: spotMeta.icon || 'flame',
    gameId: spotlightId,
  };

  const slot2Idx = hashString(`hc_dq2_${dateKey}`) % ROTATING_DAILY_QUEST_POOL.length;
  const slot2Tpl = ROTATING_DAILY_QUEST_POOL[slot2Idx];

  const remainingPool = ROTATING_DAILY_QUEST_POOL.filter((tpl) => {
    if (tpl.id === slot2Tpl.id) return false;
    // Keep daily quest cards varied by never pairing two genre quests on the same day
    if (slot2Tpl.kind === 'genre' && tpl.kind === 'genre') return false;
    return true;
  });
  const slot3Idx = hashString(`hc_dq3_${dateKey}`) % remainingPool.length;
  const slot3Tpl = remainingPool[slot3Idx] || ROTATING_DAILY_QUEST_POOL[0];

  const cloneQuest = (tpl) => ({
    id: tpl.id,
    title: tpl.title,
    target: tpl.target,
    icon: tpl.icon,
    ...(tpl.category ? { category: tpl.category } : {}),
  });

  return [slot1, cloneQuest(slot2Tpl), cloneQuest(slot3Tpl)];
}

function buildFreshQuestCounts(quests) {
  const counts = {};
  for (const q of quests || []) {
    if (q && q.id) counts[q.id] = 0;
  }
  return counts;
}

export function getDailyQuestion(state) {
  const questions = getQuestionsList();
  const key = state?.questionJar?.dateKey || getTodayKey();
  const idx = hashString(`hc_q_${key}`) % questions.length;
  const raw = questions[idx] || FALLBACK_DAILY_QUESTIONS[0];
  const promptText = cleanText(raw.prompt || raw.text || '', 220);
  return {
    id: raw.id || `q_${idx}`,
    prompt: promptText,
    text: promptText,
    tag: raw.tag || raw.category || 'Daily Check-In',
    botReplies: Array.isArray(raw.botReplies) ? raw.botReplies : null,
  };
}

/* ==========================================================================
   State Initialization & Rollover (Zero-Guilt Design)
   ========================================================================== */

export function ensureCoupleQolState(state) {
  if (!state || typeof state !== 'object') return state;
  const today = getTodayKey();
  const thisWeek = getWeekKey(today);

  // Cumulative Cozy Days (never resets to 0!) & Rested Morning Bonus
  if (!Number.isFinite(state.cozyDays) || state.cozyDays < 1) {
    state.cozyDays = 1;
  }
  if (!Number.isFinite(state.restedBonusGames) || state.restedBonusGames < 0) {
    state.restedBonusGames = 0;
  }

  if (!state.lastVisitDateKey) {
    state.lastVisitDateKey = today;
  } else if (state.lastVisitDateKey !== today) {
    const gap = diffDays(state.lastVisitDateKey, today);
    if (gap > 0) {
      state.cozyDays += 1;
    }
    if (gap >= 2) {
      // Zero-guilt welcome back boost: 3 games with +50% Honey Coins
      state.restedBonusGames = 3;
    }
    state.lastVisitDateKey = today;
  }

  // Daily Question Jar
  if (!state.questionJar || typeof state.questionJar !== 'object') {
    state.questionJar = {
      dateKey: today,
      dayKey: today,
      promptId: getDailyQuestion({ questionJar: { dateKey: today } }).id,
      answers: { you: '', her: '' },
      botRepliedRole: null,
      revealed: false,
      rewardClaimed: false,
      history: [],
    };
  }
  if (!state.questionJar.answers || typeof state.questionJar.answers !== 'object') {
    state.questionJar.answers = { you: '', her: '' };
  }
  if (!Array.isArray(state.questionJar.history)) {
    state.questionJar.history = [];
  }
  if (state.questionJar.botRepliedRole !== 'you' && state.questionJar.botRepliedRole !== 'her') {
    state.questionJar.botRepliedRole = null;
  }
  if (state.questionJar.dateKey !== today) {
    const prevPrompt = getDailyQuestion(state);
    const prevYou = cleanText(state.questionJar.answers.you, 240);
    const prevHer = cleanText(state.questionJar.answers.her, 240);
    if (prevYou && prevHer && state.questionJar.dateKey) {
      const existingIdx = state.questionJar.history.findIndex((h) => h.dateKey === state.questionJar.dateKey);
      const entry = {
        dateKey: state.questionJar.dateKey,
        prompt: prevPrompt.prompt,
        you: prevYou,
        her: prevHer,
      };
      if (existingIdx >= 0) {
        state.questionJar.history[existingIdx] = entry;
      } else {
        state.questionJar.history.unshift(entry);
      }
      state.questionJar.history = state.questionJar.history.slice(0, 60);
    }
    state.questionJar.dateKey = today;
    state.questionJar.dayKey = today;
    state.questionJar.promptId = getDailyQuestion(state).id;
    state.questionJar.answers = { you: '', her: '' };
    state.questionJar.botRepliedRole = null;
    state.questionJar.revealed = false;
    state.questionJar.rewardClaimed = false;
  } else {
    state.questionJar.dayKey = today;
  }

  // Moods
  if (!state.moods || typeof state.moods !== 'object') {
    state.moods = {};
  }
  if (!state.moods.you || typeof state.moods.you !== 'object') {
    state.moods.you = { id: 'cozy', note: '', updatedAt: 0 };
  }
  if (!state.moods.her || typeof state.moods.her !== 'object') {
    state.moods.her = { id: 'happy', note: 'Ready for tea!', updatedAt: 0 };
  }

  // Calendar
  if (!state.calendar || typeof state.calendar !== 'object') {
    state.calendar = {
      startDate: today,
      milestones: [
        { id: 'ms_anniv', title: 'Move-In Anniversary', date: today, recurring: true },
        { id: 'ms_picnic', title: 'Weekend Bakery Date', date: offsetDateKey(today, 6), recurring: false },
      ],
    };
  }
  if (!state.calendar.startDate) state.calendar.startDate = today;
  if (!Array.isArray(state.calendar.milestones)) state.calendar.milestones = [];

  // Wooden Date/Food Spinner Wheel
  if (!state.spinnerWheel || typeof state.spinnerWheel !== 'object') {
    state.spinnerWheel = {
      preset: 'food',
      slices: [...WHEEL_PRESETS.food.slices],
      rotation: 0,
      lastWinner: '',
    };
  }
  if (!Array.isArray(state.spinnerWheel.slices) || state.spinnerWheel.slices.length < 2) {
    state.spinnerWheel.slices = [...WHEEL_PRESETS.food.slices];
  }
  if (!Number.isFinite(state.spinnerWheel.rotation)) {
    state.spinnerWheel.rotation = 0;
  }

  // Settings
  if (!state.settings || typeof state.settings !== 'object') {
    state.settings = {
      sfxVolume: 0.85,
      musicVolume: 0.7,
      reducedMotion: false,
    };
  }
  if (!Number.isFinite(state.settings.sfxVolume)) state.settings.sfxVolume = 0.85;
  if (!Number.isFinite(state.settings.musicVolume)) state.settings.musicVolume = 0.7;
  if (typeof state.settings.reducedMotion !== 'boolean') state.settings.reducedMotion = false;

  // Arcade Meta (best scores, 0..3 stars, rotating daily quests, weekly stamps, daily duets, pond & latte logs)
  if (!state.arcadeMeta || typeof state.arcadeMeta !== 'object') {
    state.arcadeMeta = {};
  }
  const meta = state.arcadeMeta;
  if (!meta.bestScores || typeof meta.bestScores !== 'object') meta.bestScores = {};
  if (!meta.stars || typeof meta.stars !== 'object') meta.stars = {};

  // Canonicalize claimedStarMilestones and keep claimedMilestones mirrored
  const unifiedMilestones = [...new Set([
    ...(Array.isArray(meta.claimedStarMilestones) ? meta.claimedStarMilestones : []),
    ...(Array.isArray(meta.claimedMilestones) ? meta.claimedMilestones : []),
  ].map((x) => Number(x)).filter((x) => Number.isFinite(x) && x > 0))].sort((a, b) => a - b);
  meta.claimedStarMilestones = [...unifiedMilestones];
  meta.claimedMilestones = [...unifiedMilestones];

  if (!Number.isFinite(meta.harmonyPoints)) meta.harmonyPoints = 0;
  if (!Number.isFinite(meta.crumbStamps)) meta.crumbStamps = 0;
  if (!Number.isFinite(Number(meta.capsuleCranks)) || Number(meta.capsuleCranks) < 0) meta.capsuleCranks = 0;
  if (!Array.isArray(meta.pondLog)) meta.pondLog = [];
  if (!Array.isArray(meta.latteStamps)) meta.latteStamps = [];

  let totalStars = 0;
  for (const id of ALL_MINIGAME_IDS) {
    const val = Math.max(0, Math.min(3, Math.floor(Number(meta.stars[id] || 0))));
    meta.stars[id] = val;
    totalStars += val;
  }
  meta.totalStars = totalStars;
  meta.cozyDays = state.cozyDays;
  meta.lastVisitDay = today;
  meta.restedBonusGames = state.restedBonusGames;

  // Rotating Daily Quests
  if (!meta.dailyQuests || typeof meta.dailyQuests !== 'object' || meta.dailyQuests.dateKey !== today) {
    const todaysQuests = buildDailyQuestsForDate(today);
    meta.dailyQuests = {
      dateKey: today,
      dayKey: today,
      quests: todaysQuests,
      counts: buildFreshQuestCounts(todaysQuests),
      claimedParcel: false,
    };
  } else {
    meta.dailyQuests.dayKey = today;
    if (!Array.isArray(meta.dailyQuests.quests) || meta.dailyQuests.quests.length === 0) {
      meta.dailyQuests.quests = buildDailyQuestsForDate(today);
    }
    if (!meta.dailyQuests.counts || typeof meta.dailyQuests.counts !== 'object') {
      meta.dailyQuests.counts = buildFreshQuestCounts(meta.dailyQuests.quests);
    } else {
      for (const q of meta.dailyQuests.quests) {
        if (q?.id && !Number.isFinite(Number(meta.dailyQuests.counts[q.id]))) {
          meta.dailyQuests.counts[q.id] = 0;
        }
      }
    }
  }

  // Weekly Couple Stamp Card
  if (!meta.weeklyStamps || typeof meta.weeklyStamps !== 'object' || meta.weeklyStamps.weekKey !== thisWeek) {
    meta.weeklyStamps = {
      weekKey: thisWeek,
      days: [],
      claimedChest: false,
    };
  } else if (!Array.isArray(meta.weeklyStamps.days)) {
    meta.weeklyStamps.days = [];
  }

  // Daily Duets Variety Tracker
  if (!meta.dailyDuets || typeof meta.dailyDuets !== 'object' || meta.dailyDuets.dateKey !== today) {
    meta.dailyDuets = {
      dateKey: today,
      ids: [],
    };
  } else if (!Array.isArray(meta.dailyDuets.ids)) {
    meta.dailyDuets.ids = [];
  }

  if (!Array.isArray(state.scrapbook)) state.scrapbook = [];

  return state;
}

function offsetDateKey(dateKey, days) {
  const dt = parseLocalDate(dateKey) || new Date();
  dt.setDate(dt.getDate() + days);
  return getTodayKey(dt);
}

/* ==========================================================================
   Weekly Couple Stamp Card & Daily Duet Helpers
   ========================================================================== */

export function recordWeeklyStamp(state, dateKey = getTodayKey()) {
  ensureCoupleQolState(state);
  const targetDay = typeof dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : getTodayKey();
  const targetWeek = getWeekKey(targetDay);
  const ws = state.arcadeMeta.weeklyStamps;
  if (ws.weekKey !== targetWeek) {
    ws.weekKey = targetWeek;
    ws.days = [];
    ws.claimedChest = false;
  }
  let stamped = false;
  if (!ws.days.includes(targetDay)) {
    ws.days.push(targetDay);
    ws.days = [...new Set(ws.days)].sort().slice(-7);
    stamped = true;
  }
  return {
    stamped,
    weekKey: ws.weekKey,
    days: [...ws.days],
    count: ws.days.length,
    target: 5,
    claimedChest: Boolean(ws.claimedChest),
    canClaim: ws.days.length >= 5 && !ws.claimedChest,
  };
}

export function getWeeklyStampStatus(state) {
  ensureCoupleQolState(state);
  const ws = state.arcadeMeta.weeklyStamps;
  const count = Array.isArray(ws.days) ? ws.days.length : 0;
  return {
    weekKey: ws.weekKey,
    days: Array.isArray(ws.days) ? [...ws.days] : [],
    count,
    target: 5,
    maxDays: 7,
    claimedChest: Boolean(ws.claimedChest),
    canClaim: count >= 5 && !ws.claimedChest,
    baseCoins: 120,
    materials: { berries: 2, yarn: 2, oak: 2 },
    xp: 50,
  };
}

export function claimWeeklyStampChest(state) {
  ensureCoupleQolState(state);
  const ws = state.arcadeMeta.weeklyStamps;
  if (ws.claimedChest) {
    return { ok: false, reason: 'already_claimed' };
  }
  const count = Array.isArray(ws.days) ? ws.days.length : 0;
  if (count < 5) {
    return { ok: false, reason: 'not_ready', count, target: 5 };
  }
  ws.claimedChest = true;

  const coinBonus = applyCoupleRankCoinBonus(state, 120);
  state.coins = (Number(state.coins) || 0) + coinBonus.totalCoins;
  if (!state.materials || typeof state.materials !== 'object') {
    state.materials = { berries: 0, yarn: 0, oak: 0 };
  }
  state.materials.berries = (Number(state.materials.berries) || 0) + 2;
  state.materials.yarn = (Number(state.materials.yarn) || 0) + 2;
  state.materials.oak = (Number(state.materials.oak) || 0) + 2;

  const xpRes = addCoupleXp(state, 50);

  return {
    ok: true,
    coins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    materials: { berries: 2, yarn: 2, oak: 2 },
    xpGained: xpRes?.gained || 50,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
    weekKey: ws.weekKey,
  };
}

export function recordCoopDuetQuestProgress(state, actionId = '') {
  ensureCoupleQolState(state);
  const dq = state.arcadeMeta.dailyQuests;
  dq.counts.coop_or_duet = Number(dq.counts.coop_or_duet || 0) + 1;

  const dd = state.arcadeMeta.dailyDuets;
  const cleanId = cleanText(actionId, 32);
  let isNewToday = false;
  if (cleanId && !dd.ids.includes(cleanId)) {
    dd.ids.push(cleanId);
    if (dd.ids.length > 20) dd.ids = dd.ids.slice(-20);
    isNewToday = true;
  }
  const uniqueCount = dd.ids.length;
  const varietyBonusCoins = isNewToday
    ? (uniqueCount === 1 ? 5 : uniqueCount === 2 ? 8 : 12)
    : 5;

  const doneCount = dq.quests.filter((q) => Number(dq.counts[q.id] || 0) >= q.target).length;
  return {
    isNewToday,
    uniqueCount,
    varietyBonusCoins,
    unlockedQuestParcel: doneCount >= 2 && !dq.claimedParcel,
  };
}

/* ==========================================================================
   Daily Question Jar, Moods & Actions
   ========================================================================== */

export function submitQuestionAnswer(state, text, opts = {}) {
  ensureCoupleQolState(state);
  const cleaned = cleanText(text, 220);
  if (!cleaned) {
    return {
      ok: false,
      reason: 'empty',
      revealed: Boolean(state.questionJar.revealed),
      bonusCoins: 0,
      partnerReply: '',
    };
  }

  const me = state.activePov === 'her' ? 'her' : 'you';
  const other = me === 'her' ? 'you' : 'her';
  const replacedBotReply = state.questionJar.botRepliedRole === me;
  state.questionJar.answers[me] = cleaned;
  if (replacedBotReply) {
    state.questionJar.botRepliedRole = null;
  }

  let partnerReply = state.questionJar.answers[other] || '';
  const partnerOnline = Boolean(opts?.partnerOnline ?? state.ui?.netStatus?.partnerOnline);
  const botAllowed = !partnerOnline && state.partnerBotEnabled !== false && state.botEnabled !== false;
  if (!partnerReply && botAllowed) {
    const q = getDailyQuestion(state);
    const pool = Array.isArray(q.botReplies) && q.botReplies.length > 0
      ? q.botReplies
      : FALLBACK_PARTNER_REPLIES;
    const pickIdx = hashString(`${state.questionJar.dateKey}_${q.id}_${cleaned.length}`) % pool.length;
    partnerReply = cleanText(pool[pickIdx], 220);
    state.questionJar.answers[other] = partnerReply;
    state.questionJar.botRepliedRole = other;
  }

  const revealed = Boolean(state.questionJar.answers.you && state.questionJar.answers.her);
  let coinBonus = { baseCoins: 0, rankBonusPct: 0, rankBonusCoins: 0, totalCoins: 0 };
  let xpRes = null;

  if (revealed) {
    const promptObj = getDailyQuestion(state);
    if (!state.questionJar.revealed) {
      state.questionJar.revealed = true;
    }

    if (!state.questionJar.rewardClaimed) {
      coinBonus = applyCoupleRankCoinBonus(state, 20);
      state.coins = (Number(state.coins) || 0) + coinBonus.totalCoins;
      state.questionJar.rewardClaimed = true;
      xpRes = addCoupleXp(state, 25);
    }

    const existingIdx = state.questionJar.history.findIndex((h) => h.dateKey === state.questionJar.dateKey);
    const historyEntry = {
      dateKey: state.questionJar.dateKey,
      prompt: promptObj.prompt,
      you: state.questionJar.answers.you,
      her: state.questionJar.answers.her,
    };
    if (existingIdx >= 0) {
      state.questionJar.history[existingIdx] = historyEntry;
    } else {
      state.questionJar.history.unshift(historyEntry);
      state.questionJar.history = state.questionJar.history.slice(0, 60);
    }

    const keepsakeId = `pol_qjar_${state.questionJar.dateKey}`;
    if (!state.scrapbook.some((item) => item.id === keepsakeId)) {
      state.scrapbook.unshift({
        id: keepsakeId,
        roomId: state.activeRoomId || 'bakery',
        spotId: state.activeSceneSpotId || 'spot_window',
        tier: 0,
        title: 'Question Jar Note',
        caption: promptObj.prompt,
        dateLabel: `Day ${state.cozyDays || 1}`,
        lighting: state.lighting || 'day',
      });
      if (state.scrapbook.length > 36) {
        state.scrapbook = state.scrapbook.slice(0, 36);
      }
    }
  }

  return {
    ok: true,
    revealed,
    bonusCoins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    partnerReply,
    replacedBotReply,
    xpGained: xpRes?.gained || 0,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function setCoupleMood(state, moodId, note = undefined) {
  ensureCoupleQolState(state);
  const moods = getMoodsList();
  const me = state.activePov === 'her' ? 'her' : 'you';
  const validMood = moods.some((m) => m.id === moodId) ? moodId : (state.moods[me]?.id || 'cozy');
  const nextNote = note === undefined ? (state.moods[me]?.note || '') : cleanText(note, 40);
  state.moods[me] = {
    id: validMood,
    note: nextNote,
    updatedAt: Date.now(),
  };
  return state.moods[me];
}

/* ==========================================================================
   Arcade Meta, Strict Star Grading, Daily Quests & Star Milestones
   ========================================================================== */

export function gradeMinigameStars(gameId, score) {
  const numericScore = Math.max(0, Math.floor(Number(score) || 0));
  if (numericScore <= 0) return 0;
  const gameMeta = getGameMeta(gameId);
  const thresholds = Array.isArray(gameMeta.starThresholds) && gameMeta.starThresholds.length === 3
    ? gameMeta.starThresholds
    : (FALLBACK_GAME_THRESHOLDS[gameId] || [200, 460, 820]);
  if (numericScore >= thresholds[2]) return 3;
  if (numericScore >= thresholds[1]) return 2;
  if (numericScore >= thresholds[0]) return 1;
  return 0;
}

export function recordMinigameCompletion(
  state,
  gameId,
  {
    score = 0,
    stars = null,
    hadFever = false,
    isCoop = false,
    beatBest = null,
    isNewBest = null,
    pondItem = null,
    pondItems = null,
    latteStamp = null,
    latteStamps = null,
    tilesCleared = null,
    boxesWrapped = null,
    plushiesWon = null,
    stack = null,
    coinSubtotal = null,
    creditRestedCoins = false,
  } = {},
) {
  ensureCoupleQolState(state);
  const meta = state.arcadeMeta;
  const gameMeta = getGameMeta(gameId);

  const primaryScore = Number(score);
  const fallbackMetric =
    Number(tilesCleared) > 0 ? Number(tilesCleared)
      : Number(boxesWrapped) > 0 ? Number(boxesWrapped)
        : Number(stack) > 0 ? Number(stack)
          : Array.isArray(plushiesWon) ? plushiesWon.length
            : Number(plushiesWon) > 0 ? Number(plushiesWon)
              : 0;
  const resolvedRaw = Number.isFinite(primaryScore) && primaryScore > 0 ? primaryScore : fallbackMetric;
  const numericScore = Math.max(0, Math.floor(Number(resolvedRaw) || 0));

  // Best score (supports both unified per-partner records & arcadeMeta.bestScores)
  const me = state.activePov === 'her' ? 'her' : 'you';
  const partnerRec = state.minigames?.records?.[gameId];
  const prevPersonalBest = partnerRec
    ? Number(me === 'her' ? partnerRec.herBest || 0 : partnerRec.youBest || 0)
    : Number(meta.bestScores[gameId] || 0);
  const prevMetaBest = Number(meta.bestScores[gameId] || 0);
  const bestUpdated = typeof beatBest === 'boolean'
    ? beatBest
    : typeof isNewBest === 'boolean'
      ? isNewBest
      : numericScore > prevPersonalBest;
  if (numericScore > prevMetaBest) {
    meta.bestScores[gameId] = numericScore;
  }

  // Strict star grading: score === 0 or < starThresholds[0] ALWAYS returns 0 stars!
  const thresholds = Array.isArray(gameMeta.starThresholds) && gameMeta.starThresholds.length === 3
    ? gameMeta.starThresholds
    : (FALLBACK_GAME_THRESHOLDS[gameId] || [200, 460, 820]);
  let earnedStars = 0;
  if (numericScore <= 0 || numericScore < thresholds[0]) {
    earnedStars = 0;
  } else if (stars !== null && stars !== undefined && stars !== '' && Number.isFinite(Number(stars))) {
    earnedStars = Math.max(0, Math.min(3, Math.floor(Number(stars))));
  } else {
    earnedStars = gradeMinigameStars(gameId, numericScore);
  }

  const prevStars = Number(meta.stars[gameId] || 0);
  const newStars = Math.max(0, earnedStars - prevStars);
  if (earnedStars > prevStars) {
    meta.stars[gameId] = earnedStars;
  }
  meta.totalStars = ALL_MINIGAME_IDS.reduce((sum, id) => sum + Number(meta.stars[id] || 0), 0);

  // Rotating Daily Quests tracking
  const spotlightId = getDailySpotlightGameId(meta.dailyQuests.dateKey);
  const spotlightUsed = gameId === spotlightId;
  const counts = meta.dailyQuests.counts;
  counts.play_rounds = Number(counts.play_rounds || 0) + 1;
  counts.earn_stars = Number(counts.earn_stars || 0) + earnedStars;
  if (spotlightUsed) {
    counts.play_spotlight = Number(counts.play_spotlight || 0) + 1;
  }
  if (hadFever) {
    counts.hit_fever = Number(counts.hit_fever || 0) + 1;
  }
  if (isCoop) {
    counts.coop_or_duet = Number(counts.coop_or_duet || 0) + 1;
  }
  if (bestUpdated && numericScore > 0) {
    counts.beat_best = Number(counts.beat_best || 0) + 1;
  }
  const cat = normalizeGameCategory(gameMeta.category || FALLBACK_GAME_CATEGORIES[gameId]);
  if (cat === 'puzzle') counts.play_puzzle = Number(counts.play_puzzle || 0) + 1;
  else if (cat === 'arcade') counts.play_arcade = Number(counts.play_arcade || 0) + 1;
  else if (cat === 'kitchen') counts.play_kitchen = Number(counts.play_kitchen || 0) + 1;
  else if (cat === 'cozy') counts.play_cozy = Number(counts.play_cozy || 0) + 1;

  const doneCount = meta.dailyQuests.quests.filter((q) => Number(counts[q.id] || 0) >= q.target).length;
  const unlockedQuestParcel = doneCount >= 2 && !meta.dailyQuests.claimedParcel;

  // Weekly Couple Stamp Card (1 stamp per unique day played)
  const weeklyStamp = recordWeeklyStamp(state);

  // Cozy logs & Harmony points
  meta.crumbStamps = Number(meta.crumbStamps || 0) + 1;
  meta.harmonyPoints = Number(meta.harmonyPoints || 0) + (isCoop ? 15 : 8) + (hadFever ? 6 : 0);

  const itemsToLog = [];
  if (pondItem) itemsToLog.push(pondItem);
  if (Array.isArray(pondItems)) itemsToLog.push(...pondItems);
  for (const item of itemsToLog) {
    const key = typeof item === 'string' ? item.trim() : item?.id || item?.name;
    if (key && !meta.pondLog.includes(key)) {
      meta.pondLog.push(key);
    }
  }

  // Accept both latteStamps (array) and latteStamp (single string or object)
  const stampsToLog = [];
  if (latteStamp) stampsToLog.push(latteStamp);
  if (Array.isArray(latteStamps)) stampsToLog.push(...latteStamps);
  for (const stamp of stampsToLog) {
    const stampKey = typeof stamp === 'string' ? stamp.trim() : stamp?.id || stamp?.name;
    if (stampKey && !meta.latteStamps.includes(stampKey)) {
      meta.latteStamps.push(stampKey);
    }
  }

  // Rested Morning Bonus (+50% from actual subtotal; never silently double-adds into state.coins unless requested)
  let restedBonusUsed = false;
  let restedBonusCoins = 0;
  if (state.restedBonusGames > 0) {
    restedBonusUsed = true;
    state.restedBonusGames = Math.max(0, state.restedBonusGames - 1);
    meta.restedBonusGames = state.restedBonusGames;
    if (Number.isFinite(Number(coinSubtotal)) && Number(coinSubtotal) > 0) {
      restedBonusCoins = Math.round(Number(coinSubtotal) * 0.5);
    }
    if (creditRestedCoins && restedBonusCoins > 0) {
      state.coins = (Number(state.coins) || 0) + restedBonusCoins;
    }
  }

  return {
    newStars,
    earnedStars,
    bestUpdated,
    restedBonusUsed,
    restedBonusCoins,
    unlockedQuestParcel,
    spotlightUsed,
    weeklyStamp,
  };
}

export function claimDailyQuestParcel(state) {
  ensureCoupleQolState(state);
  const dq = state.arcadeMeta.dailyQuests;
  if (dq.claimedParcel) {
    return { ok: false, reason: 'already_claimed' };
  }
  const doneCount = dq.quests.filter((q) => Number(dq.counts[q.id] || 0) >= q.target).length;
  if (doneCount < 2) {
    return { ok: false, reason: 'not_ready', doneCount };
  }
  dq.claimedParcel = true;
  const coinBonus = applyCoupleRankCoinBonus(state, 55);
  state.coins = (Number(state.coins) || 0) + coinBonus.totalCoins;
  if (!state.materials || typeof state.materials !== 'object') {
    state.materials = { berries: 0, yarn: 0, oak: 0 };
  }
  state.materials.berries = (Number(state.materials.berries) || 0) + 1;
  state.materials.yarn = (Number(state.materials.yarn) || 0) + 1;
  state.materials.oak = (Number(state.materials.oak) || 0) + 1;

  const xpRes = addCoupleXp(state, 35);

  return {
    ok: true,
    coins: coinBonus.totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    materials: { berries: 1, yarn: 1, oak: 1 },
    xpGained: xpRes?.gained || 35,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function claimStarMilestone(state, stars) {
  ensureCoupleQolState(state);
  const targetStars = Number(stars);
  const milestones = getStarMilestonesList();
  const milestone = milestones.find((m) => Number(m.stars) === targetStars);
  if (!milestone) return { ok: false, reason: 'not_found' };

  const claimedSet = new Set([
    ...(Array.isArray(state.arcadeMeta.claimedStarMilestones) ? state.arcadeMeta.claimedStarMilestones : []),
    ...(Array.isArray(state.arcadeMeta.claimedMilestones) ? state.arcadeMeta.claimedMilestones : []),
  ]);
  if (claimedSet.has(targetStars)) {
    return { ok: false, reason: 'already_claimed' };
  }
  if (state.arcadeMeta.totalStars < targetStars) {
    return { ok: false, reason: 'locked' };
  }

  claimedSet.add(targetStars);
  const nextClaimed = [...claimedSet].sort((a, b) => a - b);
  state.arcadeMeta.claimedStarMilestones = [...nextClaimed];
  state.arcadeMeta.claimedMilestones = [...nextClaimed];

  const reward = milestone.reward && typeof milestone.reward === 'object' ? milestone.reward : milestone;
  const baseCoins = Number(reward.coins || 0);
  const coinBonus = applyCoupleRankCoinBonus(state, baseCoins);

  let duplicateTrackCashback = 0;
  let unlockedTrackId = null;
  if (reward.trackId) {
    if (!Array.isArray(state.ownedTracks)) state.ownedTracks = ['track_none', 'track_lullaby'];
    const alreadyOwned =
      state.ownedTracks.includes(reward.trackId) ||
      (Array.isArray(state.jukebox?.unlockedTracks) && state.jukebox.unlockedTracks.includes(reward.trackId));
    if (alreadyOwned) {
      duplicateTrackCashback = 45;
    } else {
      state.ownedTracks.push(reward.trackId);
      if (state.jukebox && Array.isArray(state.jukebox.unlockedTracks)) {
        if (!state.jukebox.unlockedTracks.includes(reward.trackId)) {
          state.jukebox.unlockedTracks.push(reward.trackId);
        }
      }
      unlockedTrackId = reward.trackId;
    }
  }

  const totalCoins = coinBonus.totalCoins + duplicateTrackCashback;
  state.coins = (Number(state.coins) || 0) + totalCoins;

  if (reward.materials && typeof reward.materials === 'object') {
    if (!state.materials || typeof state.materials !== 'object') {
      state.materials = { berries: 0, yarn: 0, oak: 0 };
    }
    state.materials.berries = (Number(state.materials.berries) || 0) + Number(reward.materials.berries || 0);
    state.materials.yarn = (Number(state.materials.yarn) || 0) + Number(reward.materials.yarn || 0);
    state.materials.oak = (Number(state.materials.oak) || 0) + Number(reward.materials.oak || 0);
  }

  const xpAmount = targetStars >= 36 ? 50 : 30;
  const xpRes = addCoupleXp(state, xpAmount);

  return {
    ok: true,
    milestone,
    coins: totalCoins,
    baseCoins: coinBonus.baseCoins,
    rankBonusPct: coinBonus.rankBonusPct,
    rankBonusCoins: coinBonus.rankBonusCoins,
    duplicateTrackCashback,
    materials: reward.materials || null,
    trackId: reward.trackId || null,
    unlockedTrackId,
    xpGained: xpRes?.gained || xpAmount,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

/* ==========================================================================
   Couple Calendar & Spinner Wheel Math
   ========================================================================== */

export function computeCalendarSummary(state) {
  ensureCoupleQolState(state);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDt = parseLocalDate(state.calendar.startDate) || today;
  const daysTogether = Math.max(1, Math.floor((today.getTime() - startDt.getTime()) / 86400000) + 1);

  const upcomingMilestones = (state.calendar.milestones || [])
    .map((m) => {
      const target = parseLocalDate(m.date);
      if (!target) return null;
      let nextDt = new Date(target.getTime());
      if (m.recurring) {
        nextDt.setFullYear(today.getFullYear());
        if (nextDt.getTime() < today.getTime()) {
          nextDt.setFullYear(today.getFullYear() + 1);
        }
      }
      const daysAway = Math.round((nextDt.getTime() - today.getTime()) / 86400000);
      const label = daysAway === 0
        ? 'Today!'
        : daysAway > 0
          ? `In ${daysAway} day${daysAway === 1 ? '' : 's'}`
          : `${Math.abs(daysAway)} day${Math.abs(daysAway) === 1 ? '' : 's'} ago`;
      return {
        id: m.id,
        title: cleanText(m.title, 44) || 'Special Day',
        date: getTodayKey(nextDt),
        recurring: Boolean(m.recurring),
        daysAway,
        label,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.daysAway - b.daysAway);

  return { daysTogether, upcomingMilestones };
}

export function computeWheelSpinAngle(sliceCount, winnerIndex, currentRot = 0) {
  const count = Math.max(2, Math.floor(Number(sliceCount) || 6));
  const idx = ((Math.floor(Number(winnerIndex) || 0) % count) + count) % count;
  const sliceDeg = 360 / count;
  // Wedge 0 starts at 12 o'clock (top) going clockwise, so center of idx is (idx + 0.5) * sliceDeg.
  // To place that center under the top pointer peg (0 deg), final angle mod 360 must equal 360 - center.
  const desiredMod = (360 - (idx + 0.5) * sliceDeg + 360) % 360;
  const base = Number.isFinite(Number(currentRot)) ? Number(currentRot) : 0;
  const curMod = ((base % 360) + 360) % 360;
  const deltaMod = (desiredMod - curMod + 360) % 360;
  const extraTurns = 5 * 360;
  return base + extraTurns + deltaMod;
}

/* ==========================================================================
   HTML Renderers
   ========================================================================== */

export function renderQuestionJarSection(state, getPartnerDisplayName) {
  ensureCoupleQolState(state);
  ensureCoupleQolStyles();

  const me = state.activePov === 'her' ? 'her' : 'you';
  const other = me === 'her' ? 'you' : 'her';
  const youName = resolveRoleName(state, 'you', getPartnerDisplayName);
  const herName = resolveRoleName(state, 'her', getPartnerDisplayName);
  const myName = me === 'her' ? herName : youName;
  const partnerName = other === 'her' ? herName : youName;

  const q = getDailyQuestion(state);
  const myAnswer = state.questionJar.answers[me] || '';
  const partnerAnswer = state.questionJar.answers[other] || '';
  const canReplaceBot = state.questionJar.botRepliedRole === me;
  const isRevealed = Boolean(state.questionJar.revealed && myAnswer && partnerAnswer);
  const recentHistory = (state.questionJar.history || []).slice(0, 3);

  const slipsHtml = `
    <div class="qol-reveal-grid">
      <div class="qol-answer-slip">
        <span class="qol-answer-label">${escapeHtml(myName)}${canReplaceBot ? ' (Placeholder)' : ''}</span>
        <span class="qol-answer-text">${myAnswer ? escapeHtml(myAnswer) : 'Waiting for your note...'}</span>
      </div>
      <div class="qol-answer-slip ${isRevealed ? '' : 'is-locked'}">
        <span class="qol-answer-label">${escapeHtml(partnerName)}</span>
        <span class="qol-answer-text">
          ${isRevealed
            ? escapeHtml(partnerAnswer)
            : `Answer first to peek at ${escapeHtml(partnerName)}'s!`}
        </span>
      </div>
    </div>
  `;

  const historyHtml = recentHistory.length > 0
    ? `
      <div class="qol-history-list">
        <span class="qol-answer-label">Last ${recentHistory.length} Shared Notes</span>
        ${recentHistory.map((h) => `
          <div class="qol-history-item">
            <strong>${escapeHtml(h.prompt)}</strong><br>
            ${escapeHtml(youName)}: ${escapeHtml(h.you)} / ${escapeHtml(herName)}: ${escapeHtml(h.her)}
          </div>
        `).join('')}
      </div>
    `
    : '';

  return `
    <section class="qol-paper qol-paper--butter" aria-label="Question on the Counter">
      <div class="qol-head">
        <span class="qol-title-row">
          ${safeIcon('questionJar', 22)}
          <h3 class="qol-title">Question on the Counter</h3>
        </span>
        <span class="qol-ticket qol-ticket--butter">${escapeHtml(q.tag || 'Today')}</span>
      </div>
      <div class="qol-prompt">${escapeHtml(q.prompt)}</div>
      ${slipsHtml}
      ${canReplaceBot ? `<p class="qol-sub">Placeholder note tucked in earlier - write yours to swap it out.</p>` : ''}
      <form class="qol-inline-form" data-form-action="submit-question-jar">
        <input
          class="qol-input"
          type="text"
          name="answer"
          maxlength="220"
          placeholder="${canReplaceBot ? 'Write your real answer...' : (myAnswer ? 'Update your answer...' : 'Write your answer...')}"
          value="${canReplaceBot ? '' : escapeHtml(myAnswer)}"
          aria-label="Your answer to today's question"
          style="font-size:16px;"
        >
        <button type="submit" class="qol-pebble-btn qol-pebble-btn--primary">
          ${safeIcon(isRevealed && !canReplaceBot ? 'check' : 'sparkle', 16)}
          <span>${canReplaceBot ? 'Swap Note' : (isRevealed ? 'Update' : 'Fold &amp; Drop In')}</span>
        </button>
      </form>
      ${historyHtml}
    </section>
  `;
}

export function renderMoodAndNudgeSection(state, getPartnerDisplayName) {
  ensureCoupleQolState(state);
  ensureCoupleQolStyles();

  const partnerName = getDefaultPartnerName(state, getPartnerDisplayName);
  const moods = getMoodsList();
  const me = state.activePov === 'her' ? 'her' : 'you';
  const other = me === 'her' ? 'you' : 'her';
  const myMood = state.moods[me] || { id: 'cozy', note: '' };
  const partnerMood = state.moods[other] || { id: 'happy', note: '' };
  const partnerMoodMeta = moods.find((m) => m.id === partnerMood.id) || moods[0];

  const pillsHtml = moods.map((m) => `
    <button
      type="button"
      class="qol-mood-pill ${myMood.id === m.id ? 'is-active' : ''}"
      data-action="set-couple-mood"
      data-mood-id="${escapeHtml(m.id)}"
      aria-pressed="${myMood.id === m.id}"
    >
      ${safeIcon(m.icon, 16)}
      <span>${escapeHtml(m.label)}</span>
    </button>
  `).join('');

  return `
    <section class="qol-paper qol-paper--rose" aria-label="How Are We Feeling">
      <div class="qol-head">
        <span class="qol-title-row">
          ${safeIcon('nudge', 22)}
          <h3 class="qol-title">How Are We Feeling?</h3>
        </span>
        <span class="qol-ticket qol-ticket--rose">
          ${safeIcon(partnerMoodMeta.icon, 14)}
          <span>${escapeHtml(partnerName)}: ${escapeHtml(partnerMoodMeta.label)}</span>
        </span>
      </div>
      ${partnerMood.note ? `<p class="qol-sub">${escapeHtml(partnerName)} says: "${escapeHtml(partnerMood.note)}"</p>` : ''}
      <div class="qol-mood-row" role="group" aria-label="Pick your current mood">
        ${pillsHtml}
      </div>
      <form class="qol-inline-form" data-form-action="save-mood-note">
        <input
          class="qol-input"
          type="text"
          name="moodNote"
          maxlength="40"
          placeholder="What are you up to?"
          value="${escapeHtml(myMood.note || '')}"
          aria-label="Short mood status note"
          style="font-size:16px;"
        >
        <button type="submit" class="qol-pebble-btn qol-pebble-btn--butter">
          ${safeIcon('check', 15)}
          <span>Save</span>
        </button>
      </form>
      <button type="button" class="qol-nudge-btn" data-action="send-love-nudge">
        ${safeIcon('heart', 17)}
        <span>Tap ${escapeHtml(partnerName)}'s Shoulder</span>
      </button>
    </section>
  `;
}

export function renderCalendarSection(state) {
  ensureCoupleQolState(state);
  ensureCoupleQolStyles();

  const { daysTogether, upcomingMilestones } = computeCalendarSummary(state);

  const listHtml = upcomingMilestones.length > 0
    ? upcomingMilestones.map((m) => `
      <div class="qol-milestone-row">
        <div>
          <strong style="font-size:12.5px;">${escapeHtml(m.title)}</strong>
          <div class="qol-sub" style="font-size:11px;">${escapeHtml(m.date)}${m.recurring ? ' (Every year)' : ''}</div>
        </div>
        <span class="qol-ticket ${m.daysAway === 0 ? 'qol-ticket--rose' : 'qol-ticket--sky'}">
          ${escapeHtml(m.label)}
        </span>
      </div>
    `).join('')
    : '<p class="qol-sub">No dates pinned yet. Add your next favorite day below!</p>';

  return `
    <section class="qol-paper qol-paper--sky" aria-label="Days Together Calendar">
      <div class="qol-head">
        <span class="qol-title-row">
          ${safeIcon('calendar', 22)}
          <h3 class="qol-title">Our Calendar</h3>
        </span>
        <span class="qol-ticket qol-ticket--butter">${escapeHtml(String(state.cozyDays || 1))} Cozy Days</span>
      </div>
      <div class="qol-cal-hero">
        <div class="qol-medallion">
          <span class="qol-medallion__num tabular">${daysTogether}</span>
          <span class="qol-medallion__lbl">Days</span>
        </div>
        <div style="flex:1; min-width:150px;">
          <p class="qol-sub" style="margin-bottom:5px;">Since when?</p>
          <input
            class="qol-input"
            type="date"
            data-action="set-calendar-start-date"
            value="${escapeHtml(state.calendar.startDate)}"
            aria-label="Relationship start date"
            style="font-size:16px;"
          >
        </div>
      </div>
      <div class="qol-milestone-list">
        ${listHtml}
      </div>
      <form class="qol-inline-form" data-form-action="add-calendar-milestone">
        <input
          class="qol-input"
          type="text"
          name="title"
          maxlength="44"
          placeholder="Pin an anniversary or next date..."
          aria-label="Milestone title"
          style="font-size:16px;"
        >
        <input
          class="qol-input"
          type="date"
          name="date"
          value="${escapeHtml(getTodayKey())}"
          aria-label="Milestone date"
          style="flex:1 1 165px; max-width:195px; font-size:16px;"
        >
        <button type="submit" class="qol-pebble-btn qol-pebble-btn--matcha">
          ${safeIcon('check', 15)}
          <span>Add</span>
        </button>
      </form>
    </section>
  `;
}

function renderWheelSvgMarkup(slices, rotationDeg) {
  const safeSlices = Array.isArray(slices) && slices.length >= 2 ? slices : WHEEL_PRESETS.food.slices;
  const cx = 100;
  const cy = 100;
  const r = 88;
  const n = safeSlices.length;
  const stepRad = (Math.PI * 2) / n;

  const wedges = safeSlices.map((label, i) => {
    const a0 = -Math.PI / 2 + i * stepRad;
    const a1 = -Math.PI / 2 + (i + 1) * stepRad;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const largeArc = stepRad > Math.PI ? 1 : 0;
    const fill = WHEEL_PASTELS[i % WHEEL_PASTELS.length];
    const mid = (a0 + a1) / 2;
    const tx = cx + 56 * Math.cos(mid);
    const ty = cy + 56 * Math.sin(mid);
    const rotDeg = (mid * 180) / Math.PI;
    const shortLbl = cleanText(label, 12);

    return `
      <path d="M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${fill}" stroke="#3B2820" stroke-width="1.6"/>
      <text
        x="${tx.toFixed(1)}"
        y="${ty.toFixed(1)}"
        fill="#3B2820"
        font-size="8.6"
        font-weight="800"
        text-anchor="middle"
        dominant-baseline="middle"
        transform="rotate(${rotDeg.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})"
      >${escapeHtml(shortLbl)}</text>
    `;
  }).join('');

  return `
    <svg
      class="qol-wheel-svg"
      viewBox="0 0 200 200"
      style="transform: rotate(${Number(rotationDeg || 0).toFixed(1)}deg);"
      aria-label="Wooden decision spinner wheel"
    >
      <circle cx="100" cy="100" r="96" fill="#C9935B" stroke="#3B2820" stroke-width="2.4"/>
      <circle cx="100" cy="100" r="90" fill="#E6BE8A" stroke="#3B2820" stroke-width="1.6"/>
      ${wedges}
      <circle cx="100" cy="100" r="14" fill="#A66F41" stroke="#3B2820" stroke-width="2"/>
      <circle cx="100" cy="100" r="8" fill="#F6CE65" stroke="#3B2820" stroke-width="1.6"/>
    </svg>
  `;
}

export function renderSpinnerWheelSection(state) {
  ensureCoupleQolState(state);
  ensureCoupleQolStyles();

  const wheel = state.spinnerWheel;
  const presetBtns = Object.values(WHEEL_PRESETS).map((p) => `
    <button
      type="button"
      class="qol-mood-pill ${wheel.preset === p.id ? 'is-active' : ''}"
      data-action="set-wheel-preset"
      data-preset-id="${escapeHtml(p.id)}"
    >${escapeHtml(p.label)}</button>
  `).join('');

  const chipsHtml = wheel.slices.map((s, idx) => `
    <span class="qol-slice-chip">
      <span>${escapeHtml(s)}</span>
      ${wheel.slices.length > 2 ? `
        <button
          type="button"
          data-action="remove-wheel-slice"
          data-slice-index="${idx}"
          aria-label="Remove ${escapeHtml(s)}"
        >${safeIcon('close', 11)}</button>
      ` : ''}
    </span>
  `).join('');

  return `
    <section class="qol-paper qol-paper--matcha" aria-label="Wooden Date and Food Spinner Wheel">
      <div class="qol-head">
        <span class="qol-title-row">
          ${safeIcon('spinnerWheel', 22)}
          <h3 class="qol-title">Date &amp; Food Spinner</h3>
        </span>
        ${wheel.lastWinner
          ? `<span class="qol-ticket qol-ticket--butter">${escapeHtml(wheel.lastWinner)}</span>`
          : '<span class="qol-ticket">Tap Spin!</span>'}
      </div>
      <div class="qol-mood-row" role="group" aria-label="Spinner wheel presets">
        ${presetBtns}
      </div>
      <div class="qol-wheel-wrap">
        <div class="qol-wheel-stage">
          <svg class="qol-wheel-peg" width="26" height="28" viewBox="0 0 26 28" aria-hidden="true">
            <path d="M13 26 L3 7 C2 4 4 2 7 2 L19 2 C22 2 24 4 23 7 Z" fill="#E88765" stroke="#3B2820" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="13" cy="9" r="3" fill="#FEF5D8" stroke="#3B2820" stroke-width="1.4"/>
          </svg>
          ${renderWheelSvgMarkup(wheel.slices, wheel.rotation)}
        </div>
        <div class="qol-inline-form" style="justify-content:center;">
          <button type="button" class="qol-pebble-btn qol-pebble-btn--primary" data-action="spin-wheel">
            ${safeIcon('dice', 17)}
            <span>Spin!</span>
          </button>
          ${wheel.lastWinner ? `
            <button type="button" class="qol-pebble-btn qol-pebble-btn--butter" data-action="pin-wheel-winner">
              ${safeIcon('pin', 15)}
              <span>Pin to Note</span>
            </button>
          ` : ''}
        </div>
      </div>
      <div class="qol-chip-row">${chipsHtml}</div>
      <form class="qol-inline-form" data-form-action="add-wheel-slice">
        <input
          class="qol-input"
          type="text"
          name="sliceLabel"
          maxlength="24"
          placeholder="Add a slice option..."
          aria-label="New spinner slice option"
          style="font-size:16px;"
        >
        <button type="submit" class="qol-pebble-btn qol-pebble-btn--ghost">
          <span>Add Slice</span>
        </button>
      </form>
    </section>
  `;
}

export function renderArcadeMetaStrip(state) {
  ensureCoupleQolState(state);
  ensureCoupleQolStyles();

  const meta = state.arcadeMeta;
  const dq = meta.dailyQuests;
  const spotlightId = getDailySpotlightGameId(dq.dateKey);
  const spotlightMeta = getGameMeta(spotlightId);
  const totalStars = Number(meta.totalStars || 0);
  const maxStars = ALL_MINIGAME_IDS.length * 3;
  const starScale = Math.max(0, Math.min(1, maxStars > 0 ? totalStars / maxStars : 0));

  const completedQuests = dq.quests.filter((q) => Number(dq.counts[q.id] || 0) >= q.target).length;
  const canClaimParcel = completedQuests >= 2 && !dq.claimedParcel;
  const weekly = getWeeklyStampStatus(state);
  const houseBuffs = getHouseBuffSummary(state);

  const questCards = dq.quests.map((q) => {
    const cur = Math.min(q.target, Number(dq.counts[q.id] || 0));
    const done = cur >= q.target;
    return `
      <div class="qol-quest-pill ${done ? 'is-done' : ''}">
        <span class="qol-title-row" style="gap:4px;">
          ${safeIcon(done ? 'check' : (q.icon || 'quest'), 14)}
          <strong style="font-size:11.5px;">${escapeHtml(q.title)}</strong>
        </span>
        <span class="qol-sub tabular" style="font-size:10.5px;">${cur}/${q.target}</span>
      </div>
    `;
  }).join('');

  const claimedStarSet = new Set([
    ...(Array.isArray(meta.claimedStarMilestones) ? meta.claimedStarMilestones : []),
    ...(Array.isArray(meta.claimedMilestones) ? meta.claimedMilestones : []),
  ]);
  const readyMilestones = getStarMilestonesList().filter((m) => !claimedStarSet.has(m.stars) && totalStars >= m.stars);

  const weeklyPipsHtml = Array.from({ length: weekly.target }, (_, idx) => {
    const filled = idx < weekly.count;
    return `<span class="qol-weekly-pip ${filled ? 'is-filled' : ''}" aria-hidden="true">${filled ? safeIcon('check', 11) : idx + 1}</span>`;
  }).join('');

  return `
    <div class="qol-arcade-strip" aria-label="Daily quests, weekly stamps, and star progress">
      ${state.restedBonusGames > 0 ? `
        <div class="qol-rested-ribbon">
          ${safeIcon('sparkle', 14)}
          <span>Rested Bonus: ${state.restedBonusGames} game${state.restedBonusGames === 1 ? '' : 's'} at +50% Coins!</span>
        </div>
      ` : ''}
      ${houseBuffs.wellFedActive || houseBuffs.spaGlowActive ? `
        <div class="qol-head qol-arcade-head" style="flex-wrap:wrap;">
          ${houseBuffs.wellFedActive ? `
            <span class="qol-ticket qol-ticket--matcha">
              ${safeIcon('cake', 13)}
              <span>${escapeHtml(houseBuffs.wellFedLabel)}</span>
            </span>
          ` : ''}
          ${houseBuffs.spaGlowActive ? `
            <span class="qol-ticket qol-ticket--rose">
              ${safeIcon('sparkle', 13)}
              <span>${escapeHtml(houseBuffs.spaGlowLabel)}</span>
            </span>
          ` : ''}
        </div>
      ` : ''}
      <div class="qol-head qol-arcade-head">
        <span class="qol-ticket qol-ticket--butter">
          ${safeIcon('flame', 13)}
          <span>2x: ${escapeHtml(spotlightMeta.name)}</span>
        </span>
        <span class="qol-ticket">
          ${safeIcon('star', 13)}
          <span class="tabular">${totalStars}/${maxStars}</span>
        </span>
      </div>
      <div class="qol-star-track" aria-label="${totalStars} of ${maxStars} stars earned">
        <div class="qol-star-fill" style="transform:scaleX(${starScale.toFixed(4)});"></div>
      </div>
      ${canClaimParcel || weekly.canClaim || readyMilestones.length > 0 ? `
        <div class="qol-arcade-claims">
          ${canClaimParcel ? `
            <button type="button" class="qol-pebble-btn qol-pebble-btn--matcha" data-action="claim-daily-quest-parcel">
              ${safeIcon('gift', 14)}
              <span>Untie Today's Parcel</span>
            </button>
          ` : ''}
          ${weekly.canClaim ? `
            <button type="button" class="qol-pebble-btn qol-pebble-btn--rose" data-action="claim-weekly-stamp-chest">
              ${safeIcon('trophy', 14)}
              <span>Open Weekend Tin</span>
            </button>
          ` : ''}
          ${readyMilestones.map((m) => `
            <button type="button" class="qol-pebble-btn qol-pebble-btn--butter tabular" style="min-height:28px; padding:3px 9px; font-size:11px;" data-action="claim-star-milestone" data-stars="${m.stars}">
              ${safeIcon('gift', 13)}<span>Claim ${m.stars}*</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
      <details class="qol-arcade-details">
        <summary class="qol-arcade-summary">
          <span class="qol-title-row" style="gap:5px;">
            ${safeIcon('quest', 13)}
            <span>Quests (${completedQuests}/3), Weekly (${Math.min(weekly.count, weekly.target)}/${weekly.target}) &amp; Stars</span>
          </span>
          ${safeIcon('chevronDown', 13)}
        </summary>
        <div class="qol-arcade-details-body">
          <div class="qol-weekly-card" aria-label="Weekly Couple Stamp Card">
            <div>
              <strong style="font-size:11.5px; display:block;">Weekly Stamp Card</strong>
              <span class="qol-sub" style="font-size:10.5px;">${weekly.claimedChest ? 'Weekly Cozy Chest claimed!' : `Play ${Math.max(0, weekly.target - weekly.count)} more day${weekly.target - weekly.count === 1 ? '' : 's'} for 120c + mats`}</span>
            </div>
            <div class="qol-weekly-pips">${weeklyPipsHtml}</div>
          </div>
          <div class="qol-milestone-row" aria-label="Star Milestones">
            ${getStarMilestonesList().map((m) => {
              const claimed = claimedStarSet.has(m.stars);
              const ready = !claimed && totalStars >= m.stars;
              if (claimed) {
                return `<span class="qol-ticket qol-ticket--matcha tabular" style="font-size:10px; padding:2px 7px;">${safeIcon('check', 11)}<span>${m.stars}*</span></span>`;
              }
              if (ready) {
                return `<button type="button" class="qol-pebble-btn qol-pebble-btn--butter tabular" style="min-height:24px; padding:2px 8px; font-size:10.5px;" data-action="claim-star-milestone" data-stars="${m.stars}">${safeIcon('gift', 12)}<span>Claim ${m.stars}*</span></button>`;
              }
              return `<span class="qol-ticket tabular" style="font-size:10px; padding:2px 7px; opacity:0.65;">${safeIcon('star', 10)}<span>${m.stars}*</span></span>`;
            }).join('')}
          </div>
          <div class="qol-quest-grid">${questCards}</div>
          ${dq.claimedParcel ? `
            <span class="qol-sub" style="text-align:center;">Today's Cozy Parcel opened. Sweet work!</span>
          ` : `
            <span class="qol-sub" style="text-align:center;">Finish ${Math.max(0, 2 - completedQuests)} more quest${2 - completedQuests === 1 ? '' : 's'} to open your Cozy Parcel.</span>
          `}
        </div>
      </details>
    </div>
  `;
}

export function renderSettingsPopoverHtml(state, opts = {}) {
  ensureCoupleQolState(state);
  ensureCoupleQolStyles();

  const sfxPct = Math.round(Math.max(0, Math.min(1, Number(state.settings.sfxVolume ?? 0.85))) * 100);
  const musicPct = Math.round(Math.max(0, Math.min(1, Number(state.settings.musicVolume ?? 0.7))) * 100);
  const ambiencePct = Math.round(Math.max(0, Math.min(100, Number(opts?.ambienceVolume ?? 36))));
  const reduced = Boolean(state.settings.reducedMotion);
  const isMuted = Boolean(opts?.isMuted);
  const lighting = state.lighting || 'day';
  const lightingIcon = lighting === 'day' ? 'sun' : lighting === 'golden' ? 'sunset' : lighting === 'night' ? 'moon' : 'sparkle';
  const lightingText = lighting === 'day' ? 'Daylight' : lighting === 'golden' ? 'Golden' : lighting === 'night' ? 'Midnight' : 'Dusk';
  const youDisplayName = stateGetPartnerDisplayName(state, 'you');
  const herDisplayName = stateGetPartnerDisplayName(state, 'her');
  const roomCode = cleanText(opts?.roomCode || state.roomCode || 'COZY', 12).toUpperCase();
  const isDeckNative = Boolean(
    opts?.isDeckNative ??
    (typeof window !== 'undefined' && window.SecondHomeDeckNative?.isNative)
  );
  const hasGamepad = Boolean(
    opts?.hasGamepad ??
    (typeof navigator !== 'undefined' &&
      typeof navigator.getGamepads === 'function' &&
      Array.from(navigator.getGamepads() || []).some(Boolean))
  );
  const showDeckSection = Boolean(opts?.isSteamDeck || isDeckNative || hasGamepad);
  const jukeboxPlaying = Boolean(state.jukebox?.activeTrackId && state.jukebox.activeTrackId !== 'track_none');

  const identityBlock = opts?.identityCardHtml
    ? opts.identityCardHtml
    : `
      <div class="sh-door-keyplate">
        <strong style="font-family:var(--font-display,sans-serif); font-size:13.5px;">Our Door Key: ${escapeHtml(roomCode)}</strong>
        <span style="font-size:11.5px; font-weight:700;">Everything in your home stays synced for both of you</span>
      </div>
    `;

  return `
    <div class="qol-paper qol-settings-stack" aria-label="Cottage Settings">
      <div class="qol-head">
        <span class="qol-title-row">
          ${safeIcon('settings', 19)}
          <h3 class="qol-title">Settings</h3>
        </span>
        <button type="button" class="qol-pebble-btn qol-pebble-btn--ghost" style="min-height:30px; padding:4px 8px;" data-action="close-settings-popover" aria-label="Close settings">
          ${safeIcon('close', 14)}
        </button>
      </div>

      <!-- 1. Cottage Wall Switchplate -->
      <div class="sh-switchplate" aria-label="Cottage Wall Switchplate">
        <div class="sh-rocker-row" role="group" aria-label="Wall Light and Sound Switches">
          <button type="button" class="sh-rocker-btn is-on" data-action="cycle-lighting">
            ${safeIcon(lightingIcon, 16)}
            <span>${escapeHtml(lightingText)}</span>
          </button>
          <button type="button" class="sh-rocker-btn ${state.roomDim ? 'is-on' : ''}" data-action="toggle-room-dim" aria-pressed="${Boolean(state.roomDim)}">
            ${safeIcon('moon', 16)}
            <span>${state.roomDim ? 'Lamps Low' : 'Lamp Dimmer'}</span>
          </button>
          <button type="button" class="sh-rocker-btn ${isMuted ? 'is-on' : ''}" data-action="toggle-mute" aria-pressed="${isMuted}">
            ${safeIcon(isMuted ? 'soundOff' : 'soundOn', 16)}
            <span>${isMuted ? 'Muted' : 'Mute All'}</span>
          </button>
        </div>

        <label class="qol-slider-row">
          <span class="qol-row-between qol-sub">
            <span class="qol-title-row" style="gap:5px;">${safeIcon('volume', 14)} Clicks &amp; Kettle</span>
            <strong class="tabular" data-role="sfx-vol-pct">${sfxPct}%</strong>
          </span>
          <input type="range" min="0" max="100" value="${sfxPct}" data-action="set-sfx-volume">
        </label>
        <label class="qol-slider-row">
          <span class="qol-row-between qol-sub">
            <span class="qol-title-row" style="gap:5px;">${safeIcon('musicNote', 14)} Jukebox Vinyl</span>
            <strong class="tabular" data-role="music-vol-pct">${musicPct}%</strong>
          </span>
          <input type="range" min="0" max="100" value="${musicPct}" data-action="set-music-volume">
        </label>
        <label class="qol-slider-row">
          <span class="qol-row-between qol-sub">
            <span class="qol-title-row" style="gap:5px;">${safeIcon('sparkle', 14)} Rain &amp; Fireplace</span>
            <strong class="tabular" data-role="ambience-vol-pct">${ambiencePct}%</strong>
          </span>
          <input type="range" min="0" max="100" value="${ambiencePct}" data-action="ambience-volume" data-input="ambience-volume">
        </label>

        <div class="qol-quick-row" style="display:flex; gap:6px; flex-wrap:wrap;" aria-label="Quick Audio Check">
          <button type="button" class="qol-pebble-btn qol-pebble-btn--matcha" style="flex:1; min-height:34px; padding:5px 10px; font-size:12px;" data-action="test-sound">
            ${safeIcon('soundOn', 14)}
            <span>Test Sound</span>
          </button>
          <button type="button" class="qol-pebble-btn ${jukeboxPlaying ? 'qol-pebble-btn--butter' : 'qol-pebble-btn--ghost'}" style="flex:1; min-height:34px; padding:5px 10px; font-size:12px;" data-action="toggle-jukebox-quick">
            ${safeIcon('musicNote', 14)}
            <span>Vinyl: ${jukeboxPlaying ? 'On' : 'Off'}</span>
          </button>
        </div>

        <div class="qol-quick-row" style="display:flex; gap:6px; flex-wrap:wrap;" aria-label="Cottage Shortcuts">
          <button type="button" class="qol-pebble-btn qol-pebble-btn--sky" style="flex:1; min-height:34px; padding:5px 10px; font-size:12px;" data-action="open-sky-weather">
            ${safeIcon('sun', 14)}
            <span>Sky &amp; Weather</span>
          </button>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--matcha" style="flex:1; min-height:34px; padding:5px 10px; font-size:12px;" data-action="open-guidebook">
            ${safeIcon('guidebook', 14)}
            <span>Guidebook</span>
          </button>
        </div>
      </div>

      <!-- 2. Custom Stitched Brass Slide Toggles -->
      <label class="qol-row-between sh-toggle-wrap">
        <span class="qol-sub sh-toggle-label">Reduced Motion</span>
        <input type="checkbox" class="sh-toggle-input" ${reduced ? 'checked' : ''} data-action="toggle-reduced-motion">
        <span class="sh-toggle-switch" aria-hidden="true"></span>
      </label>
      <label class="qol-row-between sh-toggle-wrap">
        <span class="qol-sub sh-toggle-label" style="display:inline-flex; align-items:center; gap:5px;">
          ${safeIcon('noiseCancel', 14)}
          <span>Quiet Background Mic Noise</span>
        </span>
        <input type="checkbox" class="sh-toggle-input" ${state.settings.voiceNoiseCancel !== false ? 'checked' : ''} data-action="toggle-voice-noise-cancel">
        <span class="sh-toggle-switch" aria-hidden="true"></span>
      </label>

      <!-- 3. Battery & Smoothness + Lighting & Dust Motes + Steam Deck Controls -->
      <div class="power-mode-box" aria-label="Battery and Smoothness Controls">
        <div class="qol-row-between">
          <span class="qol-sub" style="font-weight:800; display:inline-flex; align-items:center; gap:5px;">
            ${safeIcon('batteryLeaf', 14)}
            <span>Battery &amp; Smoothness</span>
          </span>
          <span class="power-mode-badge">${escapeHtml(opts?.powerLabel || 'Auto 60fps')}</span>
        </div>
        <div class="power-mode-row" role="group" aria-label="Frame Rate Mode">
          ${[
            { id: 'auto', label: 'Auto' },
            { id: 'balanced', label: '60fps' },
            { id: 'saver', label: 'Saver' },
          ].map((m) => `
            <button
              type="button"
              class="power-mode-pill ${(state.settings.powerMode || 'auto') === m.id ? 'is-active' : ''}"
              data-action="set-power-mode"
              data-power-mode="${m.id}"
              aria-pressed="${(state.settings.powerMode || 'auto') === m.id}"
            >${m.label}</button>
          `).join('')}
        </div>
      </div>

      ${!opts?.isNativeIos && !opts?.isMobileTier ? `
        <div class="power-mode-box deck-settings-box" aria-label="Lighting and Dust Motes">
          <div class="qol-row-between">
            <span class="qol-sub" style="font-weight:800; display:inline-flex; align-items:center; gap:5px;">
              ${safeIcon('deckSparkle', 14)}
              <span>Lighting &amp; Dust Motes</span>
            </span>
            ${opts?.deckTelemetry && Number.isFinite(opts.deckTelemetry.apuTempC) ? `
              <span class="power-mode-badge">${Math.round(opts.deckTelemetry.apuTempC)}C${Number.isFinite(opts.deckTelemetry.batteryPct) ? ` | ${Math.round(opts.deckTelemetry.batteryPct)}%` : ''}</span>
            ` : `
              <span class="power-mode-badge">${showDeckSection ? 'Steam Deck' : 'Desktop'}</span>
            `}
          </div>
          <div class="power-mode-row" role="group" aria-label="Atmosphere FX Mode">
            ${[
              { id: 'auto', label: 'Auto' },
              { id: 'on', label: 'Lush' },
              { id: 'off', label: 'Off' },
            ].map((m) => `
              <button
                type="button"
                class="power-mode-pill ${(state.settings.deckUltra || 'auto') === m.id ? 'is-active' : ''}"
                data-action="set-deck-ultra"
                data-deck-ultra="${m.id}"
                aria-pressed="${(state.settings.deckUltra || 'auto') === m.id}"
              >${m.label}</button>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${showDeckSection ? `
        <div class="power-mode-box deck-settings-box" aria-label="Steam Deck Controls and Native Tools" style="display:flex; flex-direction:column; gap:6px;">
          <div class="qol-row-between">
            <span class="qol-sub" style="font-weight:800; display:inline-flex; align-items:center; gap:5px;">
              ${safeIcon('play', 14)}
              <span>Steam Deck</span>
            </span>
            <span class="power-mode-badge">${isDeckNative ? 'Native App' : 'Gamepad'}</span>
          </div>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--butter" data-action="open-deck-controls">
            ${safeIcon('play', 15)}
            <span>Steam Deck Controls</span>
          </button>
          ${isDeckNative ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="qol-pebble-btn qol-pebble-btn--ghost" style="flex:1;" data-action="deck-open-pictures">
                ${safeIcon('camera', 14)}
                <span>Open Pictures Folder</span>
              </button>
              <button type="button" class="qol-pebble-btn qol-pebble-btn--ghost" style="flex:1;" data-action="deck-toggle-fullscreen">
                ${safeIcon('sparkle', 14)}
                <span>Toggle Fullscreen</span>
              </button>
            </div>
          ` : ''}
          <label class="qol-row-between sh-toggle-wrap">
            <span class="qol-sub sh-toggle-label">Controller Hints</span>
            <input type="checkbox" class="sh-toggle-input" ${state.settings.deckHints !== false ? 'checked' : ''} data-action="toggle-deck-hints">
            <span class="sh-toggle-switch" aria-hidden="true"></span>
          </label>
          ${isDeckNative || opts?.deckBridgeConnected ? `
            <button type="button" class="qol-pebble-btn qol-pebble-btn--danger" data-action="deck-quit-app">
              ${safeIcon('exitDoor', 15)}
              <span>Exit to Steam</span>
            </button>
          ` : ''}
        </div>
      ` : ''}

      ${opts?.isNativeIos ? `
        <div class="ios-native-settings" aria-label="iPhone Ecosystem Settings" style="display:flex; flex-direction:column; gap:6px;">
          <label class="qol-row-between sh-toggle-wrap">
            <span class="qol-sub sh-toggle-label">Gentle Tap Vibration</span>
            <input type="checkbox" class="sh-toggle-input" ${state.settings.hapticsEnabled !== false ? 'checked' : ''} data-action="toggle-haptics">
            <span class="sh-toggle-switch" aria-hidden="true"></span>
          </label>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--sky" data-action="toggle-live-activity">
            ${safeIcon('dynamicIsland', 15)}
            <span>${opts?.liveActivityActive ? 'Unpin Dynamic Island' : 'Pin to Dynamic Island'}</span>
          </button>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--butter" data-action="enable-ios-notifications">
            ${safeIcon('bellNotify', 15)}
            <span>Partner Notifications</span>
          </button>
        </div>
      ` : `
        ${!opts?.isStandalonePwa && !isDeckNative ? `
          <button type="button" class="qol-pebble-btn qol-pebble-btn--matcha" data-action="open-homescreen-coach">
            ${safeIcon('shareIos', 15)}
            <span>Add to Home Screen</span>
          </button>
        ` : ''}
      `}

      <!-- 4. Collapsible Brass-Latched House Key Drawer -->
      <details class="sh-keybox-drawer">
        <summary class="sh-keybox-summary">
          <span class="qol-title-row" style="gap:6px;">
            ${safeIcon('keybowl', 15)}
            <span>House Key &amp; Names</span>
          </span>
          <span class="qol-ticket qol-ticket--butter" style="font-size:10.5px; padding:2px 8px;">Key: ${escapeHtml(roomCode)}</span>
        </summary>
        <div class="sh-keybox-body">
          ${identityBlock}

          <form id="settings-rename-form" class="qol-rename-form" style="display:flex; flex-direction:column; gap:6px; padding:9px; border-radius:14px; border:2px dashed var(--ink-soft, #644638); background:var(--butter-soft, #FEF5D8);" aria-label="Our Names">
            <span class="qol-sub" style="font-weight:800; color:var(--ink, #3B2820);">Our Names</span>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <input type="text" name="youName" class="qol-input" maxlength="18" value="${escapeHtml(youDisplayName)}" placeholder="Your name" aria-label="Your avatar name" style="flex:1 1 120px; min-width:0; min-height:36px; padding:5px 9px; font-size:16px;">
              <input type="text" name="herName" class="qol-input" maxlength="18" value="${escapeHtml(herDisplayName)}" placeholder="Partner name" aria-label="Partner avatar name" style="flex:1 1 120px; min-width:0; min-height:36px; padding:5px 9px; font-size:16px;">
            </div>
            <button type="submit" class="qol-pebble-btn qol-pebble-btn--matcha" style="min-height:36px; padding:5px 10px; font-size:12px;">
              ${safeIcon('check', 13)}
              <span>Save Names</span>
            </button>
          </form>

          <button type="button" class="qol-pebble-btn qol-pebble-btn--butter" data-action="open-move-in-profile">
            ${safeIcon('users', 15)}
            <span>Redraw Our Avatars</span>
          </button>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--matcha" data-action="replay-room-tour">
            ${safeIcon('guidebook', 15)}
            <span>Replay 4-Step Tour</span>
          </button>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--ghost" data-action="export-save-json">
            ${safeIcon('exportSave', 15)}
            <span>Save Backup Keepsake File</span>
          </button>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--ghost" data-action="import-save-json">
            ${safeIcon('importSave', 15)}
            <span>Restore From Backup File</span>
          </button>
          <button type="button" class="qol-pebble-btn qol-pebble-btn--danger" data-action="reset-local-save">
            ${safeIcon('undo', 15)}
            <span>Pack Up &amp; Start Fresh</span>
          </button>
        </div>
      </details>
    </div>
  `;
}

export function renderGuidebookOverlayHtml(state, activeTab = 'walk') {
  ensureCoupleQolState(state);
  ensureCoupleQolStyles();

  const tab = GUIDEBOOK_TABS.some((t) => t.id === activeTab) ? activeTab : 'walk';

  const tipsByTab = {
    walk: [
      { icon: 'play', title: 'Tap or Use WASD', text: 'Tap anywhere on the cottage floor to stroll there, or hold WASD / arrow keys.' },
      { icon: 'roomBakery', title: 'Seven Cozy House Rooms', text: 'Explore all 7 unlocked rooms (Bakery, Living Room, Kitchen, Office, Garden, Loft, and Spa Bath) anytime via the House Map.' },
      { icon: 'calendar', title: 'Wall Calendar & Jar', text: 'Tap the Day Counter or Question Jar on the cottage wall anytime to check milestones and answer today\'s prompt.' },
    ],
    coins: [
      { icon: 'flame', title: 'Daily 2x Spotlight', text: 'One rotating mini-game pays double coins each day. Check the yellow pennant.' },
      { icon: 'quest', title: 'Cozy Parcel Quests', text: 'Finish any 2 of 3 daily quests for +55 Honey Coins and fresh materials, plus cook in Kitchen for +15% Well-Fed coins.' },
      { icon: 'star', title: '81-Star Milestones', text: 'Earn 1 to 3 stars in all 27 mini-games to unlock coins, materials, and vinyls.' },
    ],
    coop: [
      { icon: 'users', title: 'Host Key & Live Home', text: 'Share your 6-letter room code with your partner, and use your 4-digit Host PIN to sign in as Host on any device.' },
      { icon: 'nudge', title: 'How Are We Feeling?', text: 'Post a quick status line or tap your partner\'s shoulder with a warm chime anytime.' },
      { icon: 'questionJar', title: 'Sealed Until You Both Write', text: 'Both partners answer today\'s prompt before either note unlocks.' },
    ],
    closet: [
      { icon: 'gift', title: 'Counter Gift Wrap', text: 'Wrap hats, outfits, pet gear, or treats with a ribbon and personal note.' },
      { icon: 'coupon', title: 'Love Coupons', text: 'Spin the capsule crank or print custom real-life promises on the magnet board.' },
      { icon: 'paw', title: 'Nook Pets', text: 'Brush, feed, and dress your pets in straw hats, frog hoods, and yuzu fruit.' },
    ],
    profile: [
      { icon: 'heart', title: 'Names & Looks', text: 'Customize both avatars, skin tones, hair colors, and cozy partner names anytime.' },
      { icon: 'calendar', title: 'Days Together', text: 'Set your start date and pin recurring anniversaries or weekend bakery dates.' },
      { icon: 'exportSave', title: 'Safe Local Saves', text: 'Export or import your full cottage backup as a JSON file from Settings.' },
    ],
  };

  const tabsHtml = GUIDEBOOK_TABS.map((t) => `
    <button
      type="button"
      role="tab"
      aria-selected="${tab === t.id}"
      class="qol-mood-pill ${tab === t.id ? 'is-active' : ''}"
      data-action="set-guidebook-tab"
      data-guide-tab="${t.id}"
    >
      ${safeIcon(t.icon, 15)}
      <span>${escapeHtml(t.label)}</span>
    </button>
  `).join('');

  const cardsHtml = (tipsByTab[tab] || tipsByTab.walk).map((tip) => `
    <div class="qol-guide-card">
      <span class="qol-guide-icon">${safeIcon(tip.icon, 20)}</span>
      <div>
        <strong style="font-size:13px; display:block; margin-bottom:2px;">${escapeHtml(tip.title)}</strong>
        <p class="qol-sub">${escapeHtml(tip.text)}</p>
      </div>
    </div>
  `).join('');

  return `
    <div class="qol-paper" aria-label="Cottage Handbook">
      <div class="qol-head">
        <span class="qol-title-row">
          ${safeIcon('guidebook', 22)}
          <h3 class="qol-title">Cottage Handbook</h3>
        </span>
        <button type="button" class="qol-pebble-btn qol-pebble-btn--ghost" style="min-height:32px; padding:4px 10px;" data-action="close-guidebook">
          ${safeIcon('close', 14)}
          <span>Close</span>
        </button>
      </div>
      <div class="qol-guide-tabs" role="tablist">${tabsHtml}</div>
      <div style="display:flex; flex-direction:column; gap:8px;">${cardsHtml}</div>
      <div class="qol-inline-form" style="justify-content:center; padding-top:4px;">
        <button type="button" class="qol-pebble-btn qol-pebble-btn--butter" data-action="open-move-in-profile">
          ${safeIcon('users', 15)}
          <span>Edit Our Names &amp; Looks</span>
        </button>
        <button type="button" class="qol-pebble-btn qol-pebble-btn--matcha" data-action="replay-room-tour">
          ${safeIcon('play', 15)}
          <span>Replay Room Tour</span>
        </button>
      </div>
    </div>
  `;
}

/* ==========================================================================
   Interactive Steam Deck Controller Diagram Modal
   ========================================================================== */

const DECK_CONTROLS_LEGEND = [
  { key: 'L-Stick', desc: 'Move (mini-game arrows)', part: 'lstick' },
  { key: 'L3',      desc: 'Hold hands / Brisk walk', part: 'lstick' },
  { key: 'R-Stick', desc: 'Look / Scroll / Hand cursor', part: 'rstick' },
  { key: 'R3',      desc: 'Polaroid / Slow cursor', part: 'rstick' },
  { key: 'D-Pad',   desc: 'Menu nav / Grid games', part: 'dpad' },
  { key: 'A',       desc: 'Use / Shutter / Click cursor', part: 'abxy' },
  { key: 'B',       desc: 'Back / Stand up', part: 'abxy' },
  { key: 'X',       desc: 'Hug / Emotes / Shuffle poses', part: 'abxy' },
  { key: 'Y',       desc: 'House Map / Paper theme', part: 'abxy' },
  { key: 'LB/RB',   desc: 'Rooms / Tabs', part: 'shoulders' },
  { key: 'LT/RT',   desc: 'Lights & Filter / Talk & Drag', part: 'triggers' },
  { key: 'View',    desc: 'Studio Photo Booth', part: 'view' },
  { key: 'Menu',    desc: 'Settings', part: 'menu' },
  { key: 'L4',      desc: 'Hold hands', part: 'grips' },
  { key: 'L5',      desc: 'Play Shelf', part: 'grips' },
  { key: 'R4',      desc: 'Jukebox', part: 'grips' },
  { key: 'R5',      desc: 'Shoulder Tap', part: 'grips' },
];

function renderSteamDeckSilhouetteSvg() {
  return `
    <svg class="sh-deck-svg" viewBox="0 0 640 282" role="img" aria-label="Steam Deck Controller Layout Diagram">
      <!-- Backdrop card grid -->
      <rect x="4" y="4" width="632" height="274" rx="14" fill="#FFF9EE" stroke="#3B2820" stroke-width="2"/>

      <!-- Left & Right Callout Leader Lines -->
      <g stroke="#8A6856" stroke-width="1.5" stroke-dasharray="3 3" fill="none">
        <path d="M150 32 L198 32 L202 44"/>
        <path d="M150 62 L226 62 L232 76"/>
        <path d="M150 106 L194 106"/>
        <path d="M150 144 L224 134"/>
        <path d="M150 236 L204 236"/>
        <path d="M490 32 L442 32 L438 44"/>
        <path d="M490 62 L414 62 L408 76"/>
        <path d="M490 106 L450 106"/>
        <path d="M490 144 L416 134"/>
        <path d="M490 236 L436 236"/>
      </g>

      <!-- Left Callout Pills -->
      <g font-family="Fredoka, Nunito, sans-serif" font-weight="700" fill="#3B2820">
        <rect x="14" y="19" width="136" height="24" rx="7" fill="#FEF5D8" stroke="#3B2820" stroke-width="1.6"/>
        <text x="22" y="34.5" font-size="9.5">LT/LB: Lights / Rooms</text>

        <rect x="14" y="49" width="136" height="24" rx="7" fill="#E8F0FA" stroke="#3B2820" stroke-width="1.6"/>
        <text x="22" y="64.5" font-size="9.5">View: Photo Booth</text>

        <rect x="14" y="93" width="136" height="24" rx="7" fill="#FFFDF7" stroke="#3B2820" stroke-width="1.6"/>
        <text x="22" y="108.5" font-size="9.5">D-Pad: Menus &amp; Grids</text>

        <rect x="14" y="131" width="136" height="34" rx="7" fill="#FEF5D8" stroke="#3B2820" stroke-width="1.6"/>
        <text x="22" y="145" font-size="9.5">L-Stick: Move</text>
        <text x="22" y="158" font-size="8.5" fill="#644638">L3: Hold hands / Jog</text>

        <rect x="14" y="175" width="136" height="34" rx="7" fill="#EAF4E2" stroke="#3B2820" stroke-width="1.6"/>
        <text x="22" y="189" font-size="9.2">Trackpads &amp; Touch</text>
        <text x="22" y="202" font-size="8.2" fill="#644638">Auto-switch cursor</text>

        <rect x="14" y="221" width="136" height="34" rx="7" fill="#FDE8ED" stroke="#3B2820" stroke-width="1.6"/>
        <text x="22" y="235" font-size="9.2">L4: Hold hands</text>
        <text x="22" y="248" font-size="9.2">L5: Play Shelf</text>
      </g>

      <!-- Right Callout Pills -->
      <g font-family="Fredoka, Nunito, sans-serif" font-weight="700" fill="#3B2820">
        <rect x="490" y="19" width="136" height="24" rx="7" fill="#FEF5D8" stroke="#3B2820" stroke-width="1.6"/>
        <text x="498" y="34.5" font-size="9.5">RB/RT: Tabs / Talk</text>

        <rect x="490" y="49" width="136" height="24" rx="7" fill="#EAF4E2" stroke="#3B2820" stroke-width="1.6"/>
        <text x="498" y="64.5" font-size="9.5">Menu: Settings</text>

        <rect x="490" y="84" width="136" height="42" rx="7" fill="#FFFDF7" stroke="#3B2820" stroke-width="1.6"/>
        <text x="498" y="98.5" font-size="9">A: Use  |  B: Back</text>
        <text x="498" y="111.5" font-size="9">X: Hug  |  Y: Map</text>

        <rect x="490" y="133" width="136" height="34" rx="7" fill="#FDE8ED" stroke="#3B2820" stroke-width="1.6"/>
        <text x="498" y="147" font-size="9.5">R-Stick: Hand Cursor</text>
        <text x="498" y="160" font-size="8.5" fill="#644638">R3: Polaroid / Slow</text>

        <rect x="490" y="175" width="136" height="34" rx="7" fill="#F2ECFA" stroke="#3B2820" stroke-width="1.6"/>
        <text x="498" y="189" font-size="9.2">Shutter &amp; Drag</text>
        <text x="498" y="202" font-size="8.2" fill="#644638">A / RT in Photo Booth</text>

        <rect x="490" y="221" width="136" height="34" rx="7" fill="#F2ECFA" stroke="#3B2820" stroke-width="1.6"/>
        <text x="498" y="235" font-size="9.2">R4: Jukebox</text>
        <text x="498" y="248" font-size="9.2">R5: Shoulder Tap</text>
      </g>

      <!-- Top Triggers (LT / RT) -->
      <g data-deck-svg-part="triggers">
        <rect x="184" y="42" width="38" height="15" rx="6" fill="#F6CE65" stroke="#3B2820" stroke-width="2"/>
        <text x="203" y="52.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="8.5" font-weight="800" fill="#3B2820">LT</text>
        <rect x="418" y="42" width="38" height="15" rx="6" fill="#F6CE65" stroke="#3B2820" stroke-width="2"/>
        <text x="437" y="52.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="8.5" font-weight="800" fill="#3B2820">RT</text>
      </g>

      <!-- Top Bumpers (LB / RB) -->
      <g data-deck-svg-part="shoulders">
        <rect x="225" y="46" width="36" height="13" rx="5" fill="#FFFDF7" stroke="#3B2820" stroke-width="2"/>
        <text x="243" y="55.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="8" font-weight="800" fill="#3B2820">LB</text>
        <rect x="379" y="46" width="36" height="13" rx="5" fill="#FFFDF7" stroke="#3B2820" stroke-width="2"/>
        <text x="397" y="55.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="8" font-weight="800" fill="#3B2820">RB</text>
      </g>

      <!-- Steam Deck Handheld Silhouette -->
      <g>
        <!-- Ink offset shadow -->
        <rect x="174" y="61" width="296" height="156" rx="42" fill="#3B2820"/>
        <!-- Body shell -->
        <rect x="172" y="58" width="296" height="156" rx="42" fill="#52413B" stroke="#3B2820" stroke-width="2.6"/>
        <!-- Grip contours -->
        <path d="M214 60 C206 105 206 168 214 212" fill="none" stroke="#3B2820" stroke-width="1.6" opacity="0.45"/>
        <path d="M426 60 C434 105 434 168 426 212" fill="none" stroke="#3B2820" stroke-width="1.6" opacity="0.45"/>

        <!-- 16:10 Center Cottage Display -->
        <rect x="246" y="74" width="148" height="114" rx="8" fill="#3B2820"/>
        <rect x="250" y="78" width="140" height="106" rx="6" fill="#FCECC8" stroke="#3B2820" stroke-width="1.6"/>
        <rect x="250" y="156" width="140" height="28" rx="4" fill="#CBE5B8"/>
        <!-- Tiny cottage emblem inside screen -->
        <path d="M294 134 L320 112 L346 134 Z" fill="#E88765" stroke="#3B2820" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="301" y="134" width="38" height="24" rx="3" fill="#FFF9EE" stroke="#3B2820" stroke-width="1.8"/>
        <rect x="316" y="143" width="8" height="15" rx="2" fill="#D9A16C" stroke="#3B2820" stroke-width="1.4"/>
        <text x="320" y="96" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="9" font-weight="800" fill="#3B2820">SECOND HOME</text>
        <text x="320" y="174" text-anchor="middle" font-family="Nunito, sans-serif" font-size="8" font-weight="800" fill="#3B2820">1280 x 800  |  60 FPS</text>
      </g>

      <!-- View & Menu Pills -->
      <g data-deck-svg-part="view">
        <rect x="225" y="73" width="15" height="9" rx="4.5" fill="#B8DCF5" stroke="#3B2820" stroke-width="1.6"/>
      </g>
      <g data-deck-svg-part="menu">
        <rect x="400" y="73" width="15" height="9" rx="4.5" fill="#A8CC92" stroke="#3B2820" stroke-width="1.6"/>
      </g>

      <!-- D-Pad -->
      <g data-deck-svg-part="dpad">
        <path d="M194 94 H204 V102 H212 V112 H204 V120 H194 V112 H186 V102 H194 Z" fill="#FFF9EE" stroke="#3B2820" stroke-width="1.8" stroke-linejoin="round"/>
      </g>

      <!-- Left Thumbstick + L3 -->
      <g data-deck-svg-part="lstick">
        <circle cx="225" cy="126" r="13.5" fill="#F6CE65" stroke="#3B2820" stroke-width="2"/>
        <circle cx="225" cy="126" r="8" fill="#3B2820"/>
        <text x="225" y="128.8" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="7" font-weight="800" fill="#FFF9EE">L3</text>
      </g>

      <!-- Right Thumbstick + R3 -->
      <g data-deck-svg-part="rstick">
        <circle cx="415" cy="126" r="13.5" fill="#F7B7C4" stroke="#3B2820" stroke-width="2"/>
        <circle cx="415" cy="126" r="8" fill="#3B2820"/>
        <text x="415" y="128.8" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="7" font-weight="800" fill="#FFF9EE">R3</text>
      </g>

      <!-- ABXY Diamond -->
      <g data-deck-svg-part="abxy" font-family="Fredoka, sans-serif" font-size="7.5" font-weight="800" fill="#3B2820">
        <circle cx="442" cy="93" r="6.2" fill="#F6CE65" stroke="#3B2820" stroke-width="1.6"/>
        <text x="442" y="95.6" text-anchor="middle">Y</text>
        <circle cx="430" cy="105" r="6.2" fill="#B8DCF5" stroke="#3B2820" stroke-width="1.6"/>
        <text x="430" y="107.6" text-anchor="middle">X</text>
        <circle cx="454" cy="105" r="6.2" fill="#F49CB0" stroke="#3B2820" stroke-width="1.6"/>
        <text x="454" y="107.6" text-anchor="middle">B</text>
        <circle cx="442" cy="117" r="6.2" fill="#A8CC92" stroke="#3B2820" stroke-width="1.6"/>
        <text x="442" y="119.6" text-anchor="middle">A</text>
      </g>

      <!-- Dual Trackpads -->
      <rect x="198" y="152" width="32" height="32" rx="6" fill="#6D5850" stroke="#3B2820" stroke-width="1.8"/>
      <rect x="410" y="152" width="32" height="32" rx="6" fill="#6D5850" stroke="#3B2820" stroke-width="1.8"/>

      <!-- Rear Grip Paddles (L4 / L5 / R4 / R5) -->
      <g data-deck-svg-part="grips" font-family="Fredoka, sans-serif" font-size="8.5" font-weight="800" fill="#3B2820">
        <rect x="180" y="226" width="38" height="20" rx="6" fill="#FDE8ED" stroke="#3B2820" stroke-width="1.9"/>
        <text x="199" y="239" text-anchor="middle">L4</text>
        <rect x="223" y="226" width="38" height="20" rx="6" fill="#FEF5D8" stroke="#3B2820" stroke-width="1.9"/>
        <text x="242" y="239" text-anchor="middle">L5</text>
        <text x="320" y="239" text-anchor="middle" font-size="8.5" fill="#644638">REAR GRIP PADDLES</text>
        <rect x="379" y="226" width="38" height="20" rx="6" fill="#F2ECFA" stroke="#3B2820" stroke-width="1.9"/>
        <text x="398" y="239" text-anchor="middle">R4</text>
        <rect x="422" y="226" width="38" height="20" rx="6" fill="#FDE8ED" stroke="#3B2820" stroke-width="1.9"/>
        <text x="441" y="239" text-anchor="middle">R5</text>
      </g>
    </svg>
  `;
}

export function renderDeckControlsModalHtml() {
  ensureCoupleQolStyles();
  const rowsHtml = DECK_CONTROLS_LEGEND.map((item) => `
    <div class="sh-deck-ctrl-row" tabindex="0" data-deck-part="${escapeHtml(item.part)}">
      <kbd class="sh-deck-kbd">${escapeHtml(item.key)}</kbd>
      <span style="text-align:right;">${escapeHtml(item.desc)}</span>
    </div>
  `).join('');

  return `
    <section class="qol-paper sh-deck-diagram-card" aria-label="Steam Deck Controls Guide">
      <div class="qol-head">
        <span class="qol-title-row">
          ${safeIcon('play', 20)}
          <h3 class="qol-title">Steam Deck Controls</h3>
        </span>
        <button type="button" class="qol-pebble-btn qol-pebble-btn--ghost" style="min-height:30px; padding:4px 10px;" data-action="close-deck-controls" aria-label="Close Steam Deck Controls">
          ${safeIcon('close', 14)}
          <span>Close</span>
        </button>
      </div>
      <div class="sh-deck-svg-wrap">
        ${renderSteamDeckSilhouetteSvg()}
      </div>
      <div class="sh-deck-controls-grid" role="list" aria-label="Button mapping list">
        ${rowsHtml}
      </div>
      <div class="sh-deck-note">
        <strong>Trackpad &amp; Touch auto-switching:</strong> Brush either trackpad or tap the screen anytime to switch smoothly to touch/pointer input; nudge a stick or press A to bring controller focus right back. For L4/L5/R4/R5 back grips, load <code>steam-input-secondhome.vdf</code> in Steam Input.
      </div>
    </section>
  `;
}

export function wireDeckControlsDiagramInteractivity(rootEl) {
  if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return;
  if (rootEl.dataset?.deckDiagramWired === '1') return;
  if (rootEl.dataset) rootEl.dataset.deckDiagramWired = '1';

  const highlightPart = (part) => {
    rootEl.querySelectorAll('[data-deck-svg-part]').forEach((g) => {
      g.classList.toggle('is-lit', Boolean(part && g.getAttribute('data-deck-svg-part') === part));
    });
    rootEl.querySelectorAll('[data-deck-part]').forEach((row) => {
      row.classList.toggle('is-lit', Boolean(part && row.getAttribute('data-deck-part') === part));
    });
  };

  rootEl.addEventListener('pointerover', (e) => {
    const row = e.target.closest?.('[data-deck-part]');
    if (row) highlightPart(row.getAttribute('data-deck-part'));
  });
  rootEl.addEventListener('pointerleave', () => highlightPart(''));
  rootEl.addEventListener('focusin', (e) => {
    const row = e.target.closest?.('[data-deck-part]');
    if (row) highlightPart(row.getAttribute('data-deck-part'));
  });
  rootEl.addEventListener('focusout', () => highlightPart(''));
}

let standaloneDeckModalEl = null;
let activeCoupleQolCtx = null;

export function isDeckControlsModalOpen() {
  if (typeof activeCoupleQolCtx?.isDeckControlsOpen === 'function') {
    return Boolean(activeCoupleQolCtx.isDeckControlsOpen());
  }
  return Boolean(standaloneDeckModalEl && !standaloneDeckModalEl.hidden);
}

export function closeDeckControlsModal() {
  if (typeof activeCoupleQolCtx?.onCloseDeckControls === 'function') {
    activeCoupleQolCtx.onCloseDeckControls();
    return;
  }
  if (standaloneDeckModalEl) {
    standaloneDeckModalEl.hidden = true;
    standaloneDeckModalEl.innerHTML = '';
  }
}

export function openDeckControlsModal() {
  ensureCoupleQolStyles();
  if (typeof activeCoupleQolCtx?.onOpenDeckControls === 'function') {
    activeCoupleQolCtx.onOpenDeckControls();
    return;
  }
  if (typeof document === 'undefined' || !document.body) return;
  let overlay = document.getElementById('qol-modal-overlay') || standaloneDeckModalEl;
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'deck-controls-modal-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:96;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(59,40,32,0.45);';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest?.('[data-action="close-deck-controls"]')) {
        closeDeckControlsModal();
      }
    });
    document.body.appendChild(overlay);
  }
  standaloneDeckModalEl = overlay;
  overlay.hidden = false;
  overlay.innerHTML = `<div class="qol-modal-card" style="width:min(640px,100%);max-height:92vh;overflow-y:auto;">${renderDeckControlsModalHtml()}</div>`;
  delete overlay.dataset?.deckDiagramWired;
  wireDeckControlsDiagramInteractivity(overlay);
}

export function createCoupleQolController(ctx = {}) {
  activeCoupleQolCtx = ctx;
  return {
    openDeckControlsModal: () => openDeckControlsModal(),
    closeDeckControlsModal: () => closeDeckControlsModal(),
    isDeckControlsModalOpen: () => isDeckControlsModalOpen(),
    renderDeckControlsModalHtml,
  };
}
