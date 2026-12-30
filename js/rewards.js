// Honeycrumb Nook: Procedural Jukebox UI, Love Coupon Capsule Machine,
// Magnet Voucher Board & Surprise Counter Gift-Wrapping Engine.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

import {
  ECONOMY_CONFIG,
  CLOSET_CATALOG,
  PET_ACCESSORIES,
  JUKEBOX_TRACKS,
  LOVE_COUPONS,
  CLAW_PLUSHIES,
  COUNTER_TREATS,
} from './catalog.js';
import { renderIcon as defaultRenderIcon } from './icons.js';
import {
  canBuyItemHere,
  addCoupleXp,
  getPartnerDisplayName,
} from './state.js';

const INK = '#3B2820';
const GRAIN = '#644638';
const VALID_TRACK_IDS = new Set(JUKEBOX_TRACKS.map((t) => t.id));

const FALLBACK_TRACK_COLORS = {
  track_none: '#E5D3B8',
  track_lullaby: '#F5CE6B',
  track_rain: '#9EBAE3',
  track_hearth: '#F29A63',
  track_cafe: '#A6CB8A',
  track_bossa: '#F4B678',
  track_matcha_lofi: '#8FC9A3',
  track_kyoto_koto: '#F7B2C8',
  track_starlight_waltz: '#B9ACE8',
  track_seaside_uke: '#84DCE8',
  track_paris_accordion: '#F49CB0',
};

export const VOUCHER_TONES = {
  terracotta: {
    id: 'terracotta',
    label: 'Terracotta',
    paper: '#FDE9E0',
    paperHi: '#FFF5F0',
    border: '#C96645',
    magnet: '#E47A56',
    capsuleTop: '#E47A56',
    capsuleBot: '#FFF5EB',
  },
  rose: {
    id: 'rose',
    label: 'Berry Rose',
    paper: '#FDE7EC',
    paperHi: '#FFF5F7',
    border: '#C9667B',
    magnet: '#E58195',
    capsuleTop: '#E58195',
    capsuleBot: '#FFF5F7',
  },
  matcha: {
    id: 'matcha',
    label: 'Matcha',
    paper: '#EAF4E2',
    paperHi: '#F5FAF0',
    border: '#6A9454',
    magnet: '#8CB872',
    capsuleTop: '#8CB872',
    capsuleBot: '#F6FBF2',
  },
  butter: {
    id: 'butter',
    label: 'Honey Butter',
    paper: '#FEF5DA',
    paperHi: '#FFFBF0',
    border: '#C49635',
    magnet: '#F2C96B',
    capsuleTop: '#F2C96B',
    capsuleBot: '#FFFDF5',
  },
  blueberry: {
    id: 'blueberry',
    label: 'Blueberry',
    paper: '#E8F0FA',
    paperHi: '#F5F9FE',
    border: '#5E7EB0',
    magnet: '#7E9FD0',
    capsuleTop: '#7E9FD0',
    capsuleBot: '#F5F9FE',
  },
};

export const GIFT_RIBBON_TONES = {
  rose:       { id: 'rose',       label: 'Berry Silk',  ribbon: '#E58195', shade: '#C35F74', box: '#FFF5E8', boxLid: '#FFEAD5' },
  terracotta: { id: 'terracotta', label: 'Cinnamon',    ribbon: '#E47A56', shade: '#B95838', box: '#FDF1DE', boxLid: '#F9E2C4' },
  matcha:     { id: 'matcha',     label: 'Sage Ribbon', ribbon: '#8CB872', shade: '#628A4C', box: '#F8FBF2', boxLid: '#EAF4E2' },
  butter:     { id: 'butter',     label: 'Honey Gold',  ribbon: '#F2C96B', shade: '#C49635', box: '#FFF9E8', boxLid: '#FCECB9' },
  blueberry:  { id: 'blueberry',  label: 'Sky Ribbon',  ribbon: '#7E9FD0', shade: '#5877A7', box: '#F3F7FD', boxLid: '#E2ECFA' },
};

export const GIFT_TAG_PRESETS = [
  'Saw this and thought of your smile!',
  'A tiny nook surprise for my favorite person.',
  'Open slowly, tied with extra warmth!',
];

export const GIFT_CATEGORY_TABS = [
  { id: 'hats',         label: 'Hats',     kind: 'closet',       icon: 'closet' },
  { id: 'outfits',      label: 'Outfits',  kind: 'closet',       icon: 'twins' },
  { id: 'props',        label: 'Props',    kind: 'closet',       icon: 'matcha' },
  { id: 'petAccessory', label: 'Pet Gear', kind: 'petAccessory', icon: 'paw' },
  { id: 'treat',        label: 'Treats',   kind: 'treat',        icon: 'cake' },
];

const VOUCHER_TONE_KEYS = Object.keys(VOUCHER_TONES);
const GIFT_RIBBON_KEYS = Object.keys(GIFT_RIBBON_TONES);

const TREAT_ASSET_SLUGS = {
  warm_matcha: 'treat-matcha',
  honey_pancakes: 'treat-pancakes',
  shortcake_slice: 'treat-shortcake',
  butter_croissant: 'treat-croissant',
};

const PLUSHIE_ASSET_SLUGS = {
  plush_toast_bunny: 'plush-toast-bunny',
  plush_matcha_frog: 'plush-matcha-frog',
  plush_sleepy_duck: 'plush-sleepy-duck',
  plush_croissant_cat: 'plush-croissant-cat',
  plush_boba_bear: 'plush-boba-bear',
  plush_durian_cub: 'plush-durian-cub',
};

let thumbFallbackListenerBound = false;

function bindThumbErrorFallbackOnce() {
  if (thumbFallbackListenerBound) return;
  try {
    if (typeof document === 'undefined') return;
    document.addEventListener(
      'error',
      (evt) => {
        const target = evt?.target;
        if (target && target.tagName === 'IMG' && target.classList?.contains('hc-painted-img')) {
          target.hidden = true;
        }
      },
      true,
    );
    thumbFallbackListenerBound = true;
  } catch {
    // Ignore in non-DOM runtimes
  }
}

function renderPaintedThumb({ src, fallbackIcon, size = 24, renderIconFn = defaultRenderIcon, alt = '' }) {
  const safeSize = Math.max(14, Number(size) || 24);
  const svgHtml = safeIcon(renderIconFn, fallbackIcon, Math.max(14, Math.round(safeSize * 0.86)));
  if (!src) return svgHtml;
  bindThumbErrorFallbackOnce();
  return `
    <span class="hc-painted-thumb" style="width:${safeSize}px;height:${safeSize}px;">
      <span class="hc-painted-fallback" aria-hidden="true">${svgHtml}</span>
      <img
        class="hc-painted-img"
        src="${escapeHtml(src)}"
        alt="${escapeHtml(alt)}"
        width="${safeSize}"
        height="${safeSize}"
        loading="lazy"
        decoding="async"
      >
    </span>
  `;
}

function getGiftAssetSrc(item) {
  if (!item) return '';
  if (item.kind === 'treat' || item.category === 'treat') {
    const slug = TREAT_ASSET_SLUGS[item.itemId || item.id];
    return slug ? `./assets/treats/${slug}.webp` : '';
  }
  if (item.kind === 'plushie' || item.category === 'plushie' || item.rewardType === 'plushie') {
    const slug = PLUSHIE_ASSET_SLUGS[item.itemId || item.id];
    return slug ? `./assets/plushies/${slug}.webp` : '';
  }
  return '';
}

/* ==========================================================================
   Safe Helpers & Defensive State Normalization
   ========================================================================== */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(raw, maxLen = 60) {
  return String(raw ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function getPartnerName(state, who) {
  return cleanText(getPartnerDisplayName(state, who), 18) || (who === 'her' ? 'Maya' : 'You');
}

function getOtherPov(who) {
  return who === 'her' ? 'you' : 'her';
}

function safeIcon(renderIconFn, name, size = 18, extraClass = '') {
  const fn = typeof renderIconFn === 'function' ? renderIconFn : defaultRenderIcon;
  try {
    return fn(name, size, extraClass);
  } catch {
    return defaultRenderIcon(name, size, extraClass);
  }
}

function pushVoucherWithPriorityCap(state, voucher, cap = 40) {
  state.vouchers.unshift(voucher);
  if (state.vouchers.length > cap) {
    const active = state.vouchers.filter((v) => !v.redeemed);
    const redeemed = state.vouchers.filter((v) => v.redeemed);
    state.vouchers = [...active, ...redeemed].slice(0, cap);
  }
}

export function ensureRewardsState(state) {
  if (!state || typeof state !== 'object') {
    throw new TypeError('ensureRewardsState requires a state object');
  }

  if (!Number.isFinite(state.coins)) state.coins = 0;
  if (state.activePov !== 'her' && state.activePov !== 'you') state.activePov = 'you';
  if (!state.materials || typeof state.materials !== 'object') {
    state.materials = { berries: 0, yarn: 0, oak: 0 };
  }
  if (!Array.isArray(state.ownedCloset)) state.ownedCloset = [];
  if (!state.arcadeMeta || typeof state.arcadeMeta !== 'object') {
    state.arcadeMeta = {};
  }
  if (!Number.isFinite(Number(state.arcadeMeta.capsuleCranks)) || Number(state.arcadeMeta.capsuleCranks) < 0) {
    state.arcadeMeta.capsuleCranks = 0;
  }

  // Normalize Jukebox state cleanly against state.js v3 (ownedTracks + activeTrackId)
  // while keeping state.jukebox mirrored for callers reading either shape.
  const unlockedSet = new Set(['track_none', 'track_lullaby']);
  if (Array.isArray(state.ownedTracks)) {
    for (const id of state.ownedTracks) {
      if (VALID_TRACK_IDS.has(id)) unlockedSet.add(id);
    }
  }
  const jbUnlockedSource = Array.isArray(state.jukebox?.unlockedTracks)
    ? state.jukebox.unlockedTracks
    : Array.isArray(state.jukebox?.unlocked)
      ? state.jukebox.unlocked
      : [];
  for (const id of jbUnlockedSource) {
    if (VALID_TRACK_IDS.has(id)) unlockedSet.add(id);
  }

  const explicitQuiet = Boolean(state.jukebox?.explicitQuiet);
  const rawActive =
    (typeof state.activeTrackId === 'string' && VALID_TRACK_IDS.has(state.activeTrackId) ? state.activeTrackId : null) ||
    (typeof state.jukebox?.activeTrackId === 'string' && VALID_TRACK_IDS.has(state.jukebox.activeTrackId) ? state.jukebox.activeTrackId : null) ||
    (typeof state.jukebox?.trackId === 'string' && VALID_TRACK_IDS.has(state.jukebox.trackId) ? state.jukebox.trackId : null) ||
    'track_lullaby';

  const resolvedActive = rawActive === 'track_none' && !explicitQuiet
    ? 'track_lullaby'
    : (unlockedSet.has(rawActive) ? rawActive : 'track_lullaby');
  const playedBy =
    state.trackPlayedBy === 'you' || state.trackPlayedBy === 'her'
      ? state.trackPlayedBy
      : state.jukebox?.playedBy === 'you' || state.jukebox?.playedBy === 'her'
        ? state.jukebox.playedBy
        : state.jukebox?.putOnBy === 'you'
          ? 'you'
          : 'her';

  state.ownedTracks = [...unlockedSet];
  state.activeTrackId = resolvedActive;
  state.trackPlayedBy = playedBy;
  state.jukebox = {
    activeTrackId: resolvedActive,
    unlockedTracks: [...unlockedSet],
    playedBy,
    explicitQuiet: resolvedActive === 'track_none' ? explicitQuiet : false,
  };

  // Normalize Voucher Board state
  if (!Array.isArray(state.vouchers)) {
    state.vouchers = Array.isArray(state.loveCoupons) ? [...state.loveCoupons] : [];
  }

  // Normalize Pet Accessories & Plushies ownership arrays
  if (!state.activePetId || typeof state.activePetId !== 'string') {
    state.activePetId = 'pet_cat';
  }
  if (!state.petAccessories || typeof state.petAccessories !== 'object') {
    state.petAccessories = { [state.activePetId]: 'pacc_none' };
  }
  if (!Array.isArray(state.ownedPetAccessories)) {
    const fromPets = Array.isArray(state.pets?.ownedAccessories)
      ? state.pets.ownedAccessories
      : [];
    state.ownedPetAccessories = [...new Set(['pacc_none', ...fromPets])];
  } else if (!state.ownedPetAccessories.includes('pacc_none')) {
    state.ownedPetAccessories.unshift('pacc_none');
  }

  if (!Array.isArray(state.ownedPlushies)) {
    const fromClaw = Array.isArray(state.clawPlushies)
      ? state.clawPlushies
      : Array.isArray(state.plushies)
        ? state.plushies
        : [];
    state.ownedPlushies = [...new Set(fromClaw)];
  }

  if (state.counterGift === undefined) {
    state.counterGift = null;
  }

  if (!state.ui || typeof state.ui !== 'object') {
    state.ui = {};
  }
  if (!state.ui.giftCategory) state.ui.giftCategory = 'hats';
  if (!state.ui.giftRibbonTone || !GIFT_RIBBON_TONES[state.ui.giftRibbonTone]) {
    state.ui.giftRibbonTone = 'rose';
  }
  if (!state.ui.voucherToneDraft || !VOUCHER_TONES[state.ui.voucherToneDraft]) {
    state.ui.voucherToneDraft = 'rose';
  }
  if (!Number.isFinite(state.ui.crankSpinCount)) {
    state.ui.crankSpinCount = 0;
  }

  return state;
}

/* ==========================================================================
   Zero-Specificity (:where) Gouache Fallback Stylesheet
   ========================================================================== */

let rewardsStylesInjected = false;

export function ensureRewardsStyles() {
  if (rewardsStylesInjected) return;
  try {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('honeycrumb-rewards-styles')) {
      rewardsStylesInjected = true;
      return;
    }

    const style = document.createElement('style');
    style.id = 'honeycrumb-rewards-styles';
    style.textContent = `
      :where(.hc-rewards-stack) {
        display: flex;
        flex-direction: column;
        gap: 11px;
        padding: 4px 2px 8px;
      }
      :where(.hc-card) {
        position: relative;
        border-radius: 20px;
        border: 2.5px solid var(--ink, #3B2820);
        background: var(--parchment, #FDF3E3);
        padding: 12px;
        box-shadow: var(--shadow-comic-lg, 4px 5px 0 #3B2820);
        contain: layout style;
      }
      :where(.hc-card--cream) {
        background: linear-gradient(180deg, var(--cream-hi, #FFFDF8) 0%, var(--cream, #FFF9F0) 100%);
      }
      :where(.hc-card--butter) {
        background: linear-gradient(180deg, #FFFBEF 0%, #FEF0C4 100%);
      }
      :where(.hc-card--rose) {
        background: linear-gradient(180deg, #FFF7F9 0%, #FCE3E9 100%);
      }
      :where(.hc-section-head) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }
      :where(.hc-section-title) {
        margin: 0;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 14px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.15;
      }
      :where(.hc-section-sub) {
        margin: 2px 0 0;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--ink-soft, #644638);
        line-height: 1.25;
      }
      :where(.hc-pill) {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 8px;
        border-radius: 999px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFFDF8);
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 10.5px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        white-space: nowrap;
      }
      :where(.hc-pill--wrap) {
        white-space: normal;
        max-width: 100%;
      }
      :where(.hc-pill--matcha) {
        background: var(--matcha-soft, #EAF4E2);
        color: var(--ink, #3B2820);
        border-color: var(--ink, #3B2820);
      }
      :where(.hc-pill--butter) {
        background: var(--butter-soft, #FEF5DA);
        color: var(--ink, #3B2820);
      }
      :where(.hc-pill--rose) {
        background: var(--rose-soft, #FDE7EC);
        color: var(--ink, #3B2820);
        border-color: var(--ink, #3B2820);
      }
      :where(.hc-pill--gold) {
        background: var(--butter, #F6CE65);
        color: var(--ink, #3B2820);
        border-color: var(--ink, #3B2820);
      }

      /* Cozy Jukebox Panel */
      :where(.hc-jukebox-hero) {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      :where(.hc-jukebox-art) {
        width: 82px;
        height: 82px;
        flex-shrink: 0;
      }
      :where(.hc-jukebox-art svg) {
        width: 100%;
        height: 100%;
        display: block;
      }
      :where(.hc-jukebox-meta) {
        flex: 1;
        min-width: 0;
      }
      :where(.hc-jukebox-track-list) {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      :where(.hc-track-row) {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 9px;
        border-radius: 14px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream, #FFF9F0);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.hc-track-row > .cozy-btn, .hc-track-row > .hc-pill) {
        flex-shrink: 0;
        white-space: nowrap;
      }
      :where(.hc-track-row.is-active) {
        background: linear-gradient(180deg, #FFFDF4 0%, #FEF1C8 100%);
        box-shadow: 0 0 0 2px var(--butter-deep, #C49635), var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.hc-track-row.is-locked) {
        background: var(--oat, #F5E7D0);
      }
      :where(.hc-track-badge) {
        width: 34px;
        height: 34px;
        border-radius: 11px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFFDF8);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      :where(.hc-track-info) {
        flex: 1;
        min-width: 0;
      }
      :where(.hc-track-title) {
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.15;
      }
      :where(.hc-track-desc) {
        font-size: 10.8px;
        font-weight: 600;
        color: var(--ink-soft, #644638);
        line-height: 1.2;
        margin-top: 1px;
      }
      :where(.hc-jukebox-spin) {
        transform-box: fill-box;
        transform-origin: center;
        animation: hc-vinyl-spin 5.5s linear infinite;
      }
      @keyframes hc-vinyl-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }

      /* Love Coupon Capsule Machine */
      :where(.hc-gacha-stage) {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      :where(.hc-gacha-globe-btn) {
        width: 114px;
        flex-shrink: 0;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
        transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      :where(.hc-gacha-globe-btn:hover) {
        transform: translateY(-2px) scale(1.02);
      }
      :where(.hc-gacha-globe-btn:active) {
        transform: scale(0.97);
      }
      :where(.hc-gacha-globe-btn svg) {
        width: 100%;
        height: auto;
        display: block;
      }
      @keyframes hc-crank-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      :where(.hc-gacha-crank-spin) {
        transform-origin: 0px 0px;
      }
      :where(.hc-gacha-crank-spin.is-spinning) {
        animation: hc-crank-spin 0.72s cubic-bezier(0.34, 1.48, 0.64, 1) 1;
      }
      :where(.hc-gacha-copy) {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      /* Magnet Voucher Board & Perforated Tickets */
      :where(.hc-voucher-board) {
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      :where(.hc-voucher-ticket) {
        position: relative;
        padding: 14px 13px 11px;
        border-radius: 18px;
        border: 2.5px solid var(--ink, #3B2820);
        box-shadow: var(--shadow-comic-lg, 4px 5px 0 #3B2820);
        overflow: hidden;
        contain: layout style;
      }
      :where(.hc-voucher-ticket.is-golden) {
        box-shadow: 0 0 0 2px var(--butter-deep, #C49635), var(--shadow-comic-lg, 4px 5px 0 #3B2820);
      }
      :where(.hc-voucher-magnet) {
        position: absolute;
        top: -1px;
        left: 50%;
        transform: translateX(-50%);
        width: 16px;
        height: 10px;
        border-radius: 0 0 999px 999px;
        border: 2px solid var(--ink, #3B2820);
        border-top: none;
        box-shadow: 1.5px 2px 0 #3B2820;
      }
      :where(.hc-voucher-top) {
        display: flex;
        align-items: flex-start;
        gap: 9px;
      }
      :where(.hc-voucher-icon) {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFFDF8);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      :where(.hc-voucher-title) {
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 13px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.15;
      }
      :where(.hc-voucher-detail) {
        margin: 2px 0 0;
        font-size: 11.2px;
        font-weight: 600;
        color: var(--ink-soft, #644638);
        line-height: 1.25;
      }
      :where(.hc-voucher-perf) {
        position: relative;
        margin: 9px 6px 8px;
        border-top: 2px dashed rgba(59, 40, 32, 0.34);
      }
      :where(.hc-voucher-perf::before),
      :where(.hc-voucher-perf::after) {
        content: '';
        position: absolute;
        top: -1px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--cream, #FFF9F0);
        border: 2px solid var(--ink, #3B2820);
        transform: translateY(-50%);
        pointer-events: none;
      }
      :where(.hc-voucher-perf::before) { left: -28px; }
      :where(.hc-voucher-perf::after) { right: -28px; }
      :where(.hc-voucher-foot) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
      }
      :where(.hc-voucher-meta) {
        font-size: 10.5px;
        font-weight: 700;
        color: var(--ink-soft, #644638);
      }
      :where(.hc-voucher-ticket.is-redeemed) {
        opacity: 0.92;
      }
      :where(.hc-rubber-stamp) {
        position: static;
        transform: rotate(-3deg);
        padding: 4px 8px;
        border-radius: 8px;
        border: 2.2px solid #B64352;
        outline: 1.5px dashed rgba(182, 67, 82, 0.65);
        outline-offset: -4px;
        background: rgba(255, 245, 246, 0.92);
        color: #A63343;
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        pointer-events: none;
        flex-shrink: 0;
        box-shadow: 2px 2px 0 #3B2820;
      }

      /* Custom Voucher Writer & Gift Wrapping Swatches */
      :where(.hc-field-stack) {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      :where(.hc-swatch-row) {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      :where(.hc-swatch-btn) {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid var(--ink, #3B2820);
        padding: 0;
        box-shadow: 1.5px 2px 0 #3B2820;
      }
      :where(.hc-swatch-btn.is-active) {
        transform: scale(1.12);
        box-shadow: 0 0 0 2px var(--cream-hi, #FFFDF8), 0 0 0 4px var(--ink, #3B2820);
      }

      /* Surprise Counter Gift Wrapping */
      :where(.hc-gift-stage-row) {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      :where(.hc-gift-parcel-btn) {
        width: 104px;
        flex-shrink: 0;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
      }
      :where(.hc-gift-parcel-btn svg) {
        width: 100%;
        height: auto;
        display: block;
      }
      :where(.hc-gift-tag-quote) {
        margin: 4px 0 6px;
        padding: 6px 9px;
        border-radius: 10px;
        border: 2px dashed var(--ink, #3B2820);
        background: #FFF9E6;
        font-family: var(--font-hand, cursive);
        font-size: 18px;
        font-weight: 700;
        line-height: 1.1;
        color: var(--ink, #3B2820);
      }
      :where(.hc-tap-steps) {
        display: flex;
        gap: 5px;
        margin-bottom: 6px;
      }
      :where(.hc-tap-pip) {
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 9.8px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream, #FFF9F0);
        color: var(--ink-soft, #644638);
      }
      :where(.hc-tap-pip.is-done) {
        background: var(--matcha-soft, #EAF4E2);
        border-color: var(--ink, #3B2820);
        color: var(--ink, #3B2820);
      }
      :where(.hc-tap-pip.is-next) {
        background: var(--butter-soft, #FEF5DA);
        border-color: var(--ink, #3B2820);
        color: var(--ink, #3B2820);
      }
      :where(.hc-gift-tabs) {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      :where(.hc-gift-grid) {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        padding: 2px 1px 4px;
        margin-bottom: 8px;
      }
      :where(.hc-gift-item) {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 9px;
        border-radius: 15px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream, #FFF9F0);
        text-align: left;
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.hc-gift-item.is-selected) {
        background: var(--butter-soft, #FEF5DA);
        box-shadow: 0 0 0 2px var(--terracotta, #E88765), var(--shadow-comic-sm, 2px 3px 0 #3B2820);
      }
      :where(.hc-painted-thumb) {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        border-radius: 10px;
        overflow: hidden;
        background: var(--cream-hi, #FFFDF8);
      }
      :where(.hc-painted-img) {
        position: relative;
        z-index: 1;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      :where(.hc-painted-img[hidden]) {
        display: none;
      }
      :where(.hc-painted-fallback) {
        position: absolute;
        inset: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
      }
      :where(.hc-plushie-shelf) {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
      }
      :where(.hc-plushie-chip) {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 8px 6px;
        border-radius: 14px;
        border: 2px solid var(--ink, #3B2820);
        background: var(--cream-hi, #FFFDF8);
        box-shadow: var(--shadow-comic-sm, 2px 3px 0 #3B2820);
        text-align: center;
      }
      :where(.hc-plushie-chip.is-locked) {
        opacity: 0.56;
      }
      :where(.hc-gift-item__name) {
        font-family: var(--font-display, system-ui, sans-serif);
        font-size: 11.2px;
        font-weight: 700;
        color: var(--ink, #3B2820);
        line-height: 1.15;
      }
      :where(.hc-gift-item__cost) {
        font-size: 10px;
        font-weight: 700;
        color: var(--ink-soft, #644638);
        margin-top: 1px;
      }
      :where(.hc-inline-row) {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      :where(.hc-btn-full) {
        width: 100%;
        justify-content: center;
      }
    `;
    document.head.appendChild(style);
    rewardsStylesInjected = true;
  } catch {
    // Skip gracefully in non-DOM environments
  }
}

/* ==========================================================================
   1. Cozy Jukebox State Helpers & Gouache Panel
   ========================================================================== */

export function getJukeboxSummary(state) {
  ensureRewardsState(state);
  const activeTrack = JUKEBOX_TRACKS.find((t) => t.id === state.activeTrackId) || JUKEBOX_TRACKS[0];
  const isPlaying = activeTrack.id !== 'track_none';
  const playedBy = state.trackPlayedBy || state.jukebox.playedBy || 'her';
  const playedByName = getPartnerName(state, playedBy);
  const unlockedSet = new Set(state.ownedTracks);
  return {
    activeTrack,
    activeTrackId: activeTrack.id,
    isPlaying,
    playedBy,
    playedByName,
    unlockedSet,
    unlockedCount: [...unlockedSet].filter((id) => id !== 'track_none').length,
    totalPaidTracks: JUKEBOX_TRACKS.filter((t) => t.id !== 'track_none').length,
  };
}

function syncJukeboxMirror(state, trackId, playedBy, explicitQuiet = false) {
  state.activeTrackId = trackId;
  state.trackPlayedBy = playedBy;
  state.jukebox = {
    activeTrackId: trackId,
    unlockedTracks: [...state.ownedTracks],
    playedBy,
    explicitQuiet: trackId === 'track_none' ? Boolean(explicitQuiet) : false,
  };
}

export function unlockJukeboxTrack(state, trackId) {
  ensureRewardsState(state);
  const track = JUKEBOX_TRACKS.find((t) => t.id === trackId);
  if (!track) {
    return { ok: false, reason: 'not_found' };
  }

  if (state.ownedTracks.includes(track.id) || track.coins <= 0) {
    if (!state.ownedTracks.includes(track.id)) {
      state.ownedTracks.push(track.id);
    }
    syncJukeboxMirror(state, track.id, state.activePov, track.id === 'track_none');
    return { ok: true, track, alreadyUnlocked: true, coinsSpent: 0, remainingCoins: state.coins };
  }

  if (state.coins < track.coins) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      track,
      cost: track.coins,
      missing: track.coins - state.coins,
    };
  }

  state.coins -= track.coins;
  state.ownedTracks.push(track.id);
  syncJukeboxMirror(state, track.id, state.activePov, track.id === 'track_none');

  return {
    ok: true,
    track,
    alreadyUnlocked: false,
    coinsSpent: track.coins,
    remainingCoins: state.coins,
  };
}

export function selectJukeboxTrack(state, trackId) {
  ensureRewardsState(state);
  const track = JUKEBOX_TRACKS.find((t) => t.id === trackId);
  if (!track) {
    return { ok: false, reason: 'not_found' };
  }

  const isUnlocked = track.id === 'track_none' || state.ownedTracks.includes(track.id);
  if (!isUnlocked) {
    return { ok: false, reason: 'locked', track, cost: track.coins };
  }

  syncJukeboxMirror(state, track.id, state.activePov, track.id === 'track_none');
  return {
    ok: true,
    track,
    isQuiet: track.id === 'track_none',
    playedBy: state.trackPlayedBy,
  };
}

export function renderJukeboxPlayerSVG({ isPlaying = false, trackId = 'track_none' } = {}) {
  const trackMeta = JUKEBOX_TRACKS.find((t) => t.id === trackId);
  const glowColor = trackMeta?.color || FALLBACK_TRACK_COLORS[trackId] || '#E5D3B8';

  return `
    <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="86" rx="33" ry="5.5" fill="${INK}" fill-opacity="0.16"/>
      <!-- Warm arched cottage jukebox cabinet -->
      <path d="M18 46 C18 22 31 12 48 12 C65 12 78 22 78 46 L78 78 C78 82 75 84 71 84 L25 84 C21 84 18 82 18 78 Z" fill="#D99F66" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Cream glowing neon arch trim -->
      <path d="M24 46 C24 27 34 18 48 18 C62 18 72 27 72 46 L72 52 L24 52 Z" fill="${glowColor}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Glass dome window & spinning brass music-box disc -->
      <path d="M29 47 C29 31 37 24 48 24 C59 24 67 31 67 47 Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2"/>
      <g class="${isPlaying ? 'hc-jukebox-spin' : ''}">
        <circle cx="48" cy="40" r="11.5" fill="#F2C96B" stroke="${INK}" stroke-width="2"/>
        <circle cx="48" cy="40" r="7.5" fill="none" stroke="${GRAIN}" stroke-width="1.3" stroke-dasharray="4 3"/>
        <circle cx="48" cy="40" r="3" fill="#E58195" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="48" cy="32.5" r="1.1" fill="${INK}"/>
        <circle cx="55.5" cy="40" r="1.1" fill="${INK}"/>
      </g>
      <!-- Speaker grill cloth -->
      <rect x="25" y="55" width="46" height="21" rx="7" fill="#FFF2DC" stroke="${INK}" stroke-width="2.2"/>
      <path d="M32 61 L64 61 M32 66 L64 66 M32 71 L64 71" stroke="#C5915B" stroke-width="2" stroke-linecap="round"/>
      <!-- Brass feet & little tuning knobs -->
      <circle cx="31" cy="79.5" r="2.6" fill="#E58195" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="48" cy="79.5" r="2.6" fill="#F2C96B" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="65" cy="79.5" r="2.6" fill="#8CB872" stroke="${INK}" stroke-width="1.6"/>
      <!-- Specular wood highlight -->
      <path d="M24 34 C26 24 33 17 42 15" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      ${isPlaying ? `
        <path d="M77 16 L77 25 C77 26.8 75.2 28 73.4 27.6 C71.9 27.2 71.4 25.6 72.3 24.4 C73.2 23.3 75 23.3 76 24 L76 16 L84 14 L84 22.5 C84 24.3 82.2 25.4 80.5 25 C79 24.6 78.6 23 79.5 21.8 C80.3 20.8 82.1 20.8 83 21.5 L83 14 Z" fill="#E58195" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="15" cy="21" r="2.2" fill="#F2C96B" stroke="${INK}" stroke-width="1.3"/>
      ` : ''}
    </svg>
  `;
}

export function renderJukeboxSection(state, renderIcon = defaultRenderIcon) {
  ensureRewardsState(state);
  ensureRewardsStyles();

  const summary = getJukeboxSummary(state);
  const { activeTrack, isPlaying, playedByName, unlockedSet, unlockedCount, totalPaidTracks } = summary;

  const statusLine = isPlaying
    ? `Put on by ${escapeHtml(playedByName)}`
    : 'Cottage is resting quietly';

  const rowsHtml = JUKEBOX_TRACKS.map((track) => {
    const isUnlocked = track.id === 'track_none' || unlockedSet.has(track.id);
    const isActive = track.id === activeTrack.id;
    const canAfford = state.coins >= track.coins;

    let actionHtml = '';
    if (track.id === 'track_none') {
      if (isActive) {
        actionHtml = `
          <span class="hc-pill hc-pill--matcha">
            ${safeIcon(renderIcon, 'check', 12)}
            <span>Quiet Now</span>
          </span>
        `;
      } else {
        actionHtml = `
          <button
            type="button"
            class="cozy-btn cozy-btn--sm cozy-btn--oat"
            data-action="jukebox-quiet"
            data-track-id="track_none"
          >
            ${safeIcon(renderIcon, 'soundOff', 14)}
            <span>Quiet</span>
          </button>
        `;
      }
    } else if (isUnlocked) {
      if (isActive) {
        actionHtml = `
          <button
            type="button"
            class="cozy-btn cozy-btn--sm cozy-btn--butter"
            data-action="jukebox-quiet"
            data-track-id="track_none"
            aria-label="Set jukebox to quiet"
          >
            ${safeIcon(renderIcon, 'soundOff', 14)}
            <span>Quiet</span>
          </button>
        `;
      } else {
        actionHtml = `
          <button
            type="button"
            class="cozy-btn cozy-btn--sm cozy-btn--matcha"
            data-action="jukebox-play"
            data-track-id="${escapeHtml(track.id)}"
          >
            ${safeIcon(renderIcon, 'soundOn', 14)}
            <span>Play</span>
          </button>
        `;
      }
    } else {
      actionHtml = `
        <button
          type="button"
          class="cozy-btn cozy-btn--sm ${canAfford ? 'cozy-btn--terracotta' : 'cozy-btn--oat'}"
          data-action="jukebox-unlock"
          data-track-id="${escapeHtml(track.id)}"
          data-cost="${track.coins}"
        >
          ${safeIcon(renderIcon, 'coin', 14)}
          <span class="tabular">Unlock (${track.coins})</span>
        </button>
      `;
    }

    return `
      <div class="hc-track-row ${isActive ? 'is-active' : ''} ${!isUnlocked ? 'is-locked' : ''}" data-track-row="${escapeHtml(track.id)}">
        <div class="hc-track-badge">
          ${safeIcon(renderIcon, track.icon, 20)}
        </div>
        <div class="hc-track-info">
          <div class="hc-track-title">
            ${escapeHtml(track.title)}
            ${isActive && isPlaying ? ' <span class="hc-pill hc-pill--butter" style="margin-left:4px;">Now Playing</span>' : ''}
          </div>
          <div class="hc-track-desc">${escapeHtml(track.desc)}</div>
        </div>
        ${actionHtml}
      </div>
    `;
  }).join('');

  return `
    <section class="hc-rewards-stack hc-jukebox-panel" aria-label="Cozy Nook Jukebox">
      <div class="hc-card hc-card--butter">
        <div class="hc-jukebox-hero">
          <div class="hc-jukebox-art">
            ${renderJukeboxPlayerSVG({ isPlaying, trackId: activeTrack.id })}
          </div>
          <div class="hc-jukebox-meta">
            <div class="hc-section-head" style="margin-bottom:4px;">
              <h3 class="hc-section-title">${escapeHtml(activeTrack.title)}</h3>
              <span class="hc-pill tabular">${unlockedCount}/${totalPaidTracks} Vinyls</span>
            </div>
            <p class="hc-section-sub" style="margin-bottom:7px;">
              ${statusLine} &middot; ${escapeHtml(activeTrack.desc)}
            </p>
            <div class="hc-inline-row">
              ${isPlaying ? `
                <button
                  type="button"
                  class="cozy-btn cozy-btn--sm cozy-btn--oat"
                  data-action="jukebox-quiet"
                  data-track-id="track_none"
                >
                  ${safeIcon(renderIcon, 'soundOff', 14)}
                  <span>Quiet</span>
                </button>
              ` : `
                <span class="hc-pill hc-pill--matcha hc-pill--wrap">
                  ${safeIcon(renderIcon, 'sparkle', 12)}
                  <span>Tap Play below to spin a cozy loop</span>
                </span>
              `}
            </div>
          </div>
        </div>
      </div>

      <div class="hc-jukebox-track-list">
        ${rowsHtml}
      </div>
    </section>
  `;
}

/* ==========================================================================
   2. Love Coupon Capsule Machine & Magnet Voucher Board
   ========================================================================== */

export function rollCapsuleVoucher(state) {
  ensureRewardsState(state);
  const cost = ECONOMY_CONFIG.gachaCrankCoins;

  if (state.coins < cost) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      cost,
      missing: cost - state.coins,
    };
  }

  state.coins -= cost;

  const crankCount = Math.max(0, Math.floor(Number(state.arcadeMeta?.capsuleCranks || 0))) + 1;
  state.arcadeMeta.capsuleCranks = crankCount;
  const isGoldenPity = crankCount % 5 === 0;

  // Prefer coupons not yet unredeemed on the couple's board for happy variety
  const activeTemplateIds = new Set(
    state.vouchers
      .filter((v) => !v.redeemed && v.templateId)
      .map((v) => v.templateId),
  );
  const seenTemplateIds = new Set(
    state.vouchers
      .filter((v) => v.templateId)
      .map((v) => v.templateId),
  );

  const neverSeenPool = LOVE_COUPONS.filter((c) => !seenTemplateIds.has(c.id));
  const notActivePool = LOVE_COUPONS.filter((c) => !activeTemplateIds.has(c.id));
  const pool = isGoldenPity && neverSeenPool.length > 0
    ? neverSeenPool
    : neverSeenPool.length > 0
      ? neverSeenPool
      : notActivePool.length > 0
        ? notActivePool
        : LOVE_COUPONS;

  const picked = pool[Math.floor(Math.random() * pool.length)];
  const isDuplicate = seenTemplateIds.has(picked.id);
  const baseToneMeta = VOUCHER_TONES[picked.tone] || VOUCHER_TONES.rose;
  const toneMeta = isGoldenPity ? VOUCHER_TONES.butter : baseToneMeta;
  const sender = state.activePov;

  // Duplicate roll rebate: +10 coins + 1 crafting material so no crank ever feels wasted
  let rebateCoins = 0;
  let rebateMaterial = null;
  if (isDuplicate) {
    rebateCoins = 10;
    state.coins += rebateCoins;
    const matKeys = ['berries', 'yarn', 'oak'];
    rebateMaterial = matKeys[crankCount % matKeys.length];
    state.materials[rebateMaterial] = (Number(state.materials[rebateMaterial]) || 0) + 1;
  }

  const voucher = {
    id: `vch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    templateId: picked.id,
    title: picked.title,
    detail: picked.detail,
    tone: toneMeta.id,
    icon: picked.icon || 'heart',
    from: sender,
    isCustom: false,
    goldenFoil: isGoldenPity,
    createdAt: Date.now(),
    redeemed: false,
    redeemedAt: null,
    redeemedBy: null,
    redeemedLabel: '',
    capsuleColor: isGoldenPity ? '#F2C96B' : toneMeta.capsuleTop,
  };

  pushVoucherWithPriorityCap(state, voucher, 40);
  state.ui.crankSpinCount = (state.ui.crankSpinCount || 0) + 1;
  state.ui.lastCrankAt = Date.now();
  state.ui.lastRolledVoucherId = voucher.id;
  state.ui.lastCapsuleColor = voucher.capsuleColor;

  const xpAmount = isGoldenPity ? 30 : 12;
  const xpRes = addCoupleXp(state, xpAmount);

  return {
    ok: true,
    voucher,
    cost,
    remainingCoins: state.coins,
    spinCount: state.ui.crankSpinCount,
    capsuleCranks: crankCount,
    isGoldenPity,
    isDuplicate,
    rebateCoins,
    rebateMaterial,
    xpGained: xpRes?.gained || xpAmount,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function createCustomVoucher(state, opts = {}) {
  ensureRewardsState(state);
  const cost = ECONOMY_CONFIG.customVoucherCoins;
  const title = cleanText(opts.title, 44);
  const detail = cleanText(opts.detail, 96) || 'A real-life sweet promise written just for us.';
  const toneKey = VOUCHER_TONES[opts.tone] ? opts.tone : (state.ui.voucherToneDraft || 'rose');
  const toneMeta = VOUCHER_TONES[toneKey] || VOUCHER_TONES.rose;
  const icon = typeof opts.icon === 'string' && opts.icon.trim() ? opts.icon.trim() : 'heart';
  const sender = opts.from === 'her' || opts.from === 'you' ? opts.from : state.activePov;

  if (!title) {
    return { ok: false, reason: 'empty_title', cost };
  }

  if (state.coins < cost) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      cost,
      missing: cost - state.coins,
    };
  }

  state.coins -= cost;

  const voucher = {
    id: `vch_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    templateId: null,
    title,
    detail,
    tone: toneMeta.id,
    icon,
    from: sender,
    isCustom: true,
    goldenFoil: false,
    createdAt: Date.now(),
    redeemed: false,
    redeemedAt: null,
    redeemedBy: null,
    redeemedLabel: '',
    capsuleColor: toneMeta.capsuleTop,
  };

  pushVoucherWithPriorityCap(state, voucher, 40);
  state.ui.voucherTitleDraft = '';
  state.ui.voucherDetailDraft = '';

  return {
    ok: true,
    voucher,
    cost,
    remainingCoins: state.coins,
  };
}

export function redeemVoucherTogether(state, voucherId) {
  ensureRewardsState(state);
  const voucher = state.vouchers.find((v) => v.id === voucherId);
  if (!voucher) {
    return { ok: false, reason: 'not_found' };
  }
  if (voucher.redeemed) {
    return { ok: false, reason: 'already_redeemed', voucher };
  }

  voucher.redeemed = true;
  voucher.redeemedAt = Date.now();
  voucher.redeemedBy = state.activePov;
  voucher.redeemedLabel = 'REDEEMED TOGETHER';

  const xpRes = addCoupleXp(state, 25);

  return {
    ok: true,
    voucher,
    stampText: 'REDEEMED TOGETHER',
    xpGained: xpRes?.gained || 25,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
  };
}

export function renderCapsuleMachineSVG({ lastCapsuleColor = '#E58195', isSpinning = false } = {}) {
  return `
    <svg viewBox="0 0 180 218" fill="none" aria-hidden="true">
      <ellipse cx="90" cy="206" rx="64" ry="8" fill="${INK}" fill-opacity="0.16"/>
      <!-- Pastel scalloped dispenser base -->
      <path d="M36 116 L144 116 L154 192 C155 198 150 203 144 203 L36 203 C30 203 25 198 26 192 Z" fill="#F4A5B5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M34 191 L146 191 L148 201 L32 201 Z" fill="#D97A8F" opacity="0.45"/>
      <!-- Cream front plate -->
      <rect x="46" y="124" width="88" height="68" rx="14" fill="#FFF9EE" stroke="${INK}" stroke-width="2.6"/>
      <!-- Capsule chute window -->
      <rect x="104" y="160" width="24" height="24" rx="7" fill="${INK}"/>
      <g>
        <circle cx="116" cy="174" r="8.5" fill="#FFF9EE" stroke="${INK}" stroke-width="2"/>
        <path d="M107.5 174 A8.5 8.5 0 0 1 124.5 174 Z" fill="${escapeHtml(lastCapsuleColor)}" stroke="${INK}" stroke-width="1.8"/>
      </g>
      <!-- Brass coin plate & slot -->
      <rect x="53" y="132" width="16" height="26" rx="5" fill="#F2C96B" stroke="${INK}" stroke-width="2"/>
      <line x1="61" y1="138" x2="61" y2="150" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>

      <!-- 360-degree rotary brass crank (static outer translate + inner CSS-animated spin group) -->
      <circle cx="90" cy="150" r="19" fill="#FCE2A0" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="90" cy="150" r="13.5" fill="#F2C96B" stroke="${GRAIN}" stroke-width="1.4" stroke-dasharray="6 3"/>
      <g transform="translate(90 150)">
        <g class="hc-gacha-crank-spin${isSpinning ? ' is-spinning' : ''}">
          <rect x="-15" y="-5.5" width="30" height="11" rx="5.5" fill="#FFF4DC" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="0" cy="0" r="4.5" fill="#E47A56" stroke="${INK}" stroke-width="2"/>
          <circle cx="11" cy="0" r="2" fill="${INK}"/>
        </g>
      </g>

      <!-- Pastel glass capsule globe -->
      <circle cx="90" cy="68" r="54" fill="#EDF6FA" stroke="${INK}" stroke-width="3.2"/>
      <!-- Stacked pastel capsules inside the globe -->
      <g>
        <circle cx="64" cy="88" r="13.5" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M50.5 88 A13.5 13.5 0 0 1 77.5 88 Z" fill="#E47A56" stroke="${INK}" stroke-width="2"/>

        <circle cx="92" cy="92" r="14" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M78 92 A14 14 0 0 1 106 92 Z" fill="#8CB872" stroke="${INK}" stroke-width="2"/>

        <circle cx="118" cy="86" r="13.5" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M104.5 86 A13.5 13.5 0 0 1 131.5 86 Z" fill="#7E9FD0" stroke="${INK}" stroke-width="2"/>

        <circle cx="76" cy="68" r="13.5" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M62.5 68 A13.5 13.5 0 0 1 89.5 68 Z" fill="#F2C96B" stroke="${INK}" stroke-width="2"/>

        <circle cx="105" cy="66" r="13.5" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M91.5 66 A13.5 13.5 0 0 1 118.5 66 Z" fill="#E58195" stroke="${INK}" stroke-width="2"/>

        <circle cx="90" cy="48" r="12.5" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <path d="M77.5 48 A12.5 12.5 0 0 1 102.5 48 Z" fill="#F4A5B5" stroke="${INK}" stroke-width="2"/>
      </g>
      <!-- Glass dome gouache shine -->
      <path d="M52 54 C54 34 68 23 86 21" stroke="#FFFDF7" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      <circle cx="51" cy="65" r="3" fill="#FFFDF7" opacity="0.85"/>
      <!-- Scalloped rose lid cap + brass finial -->
      <path d="M54 24 C63 14 117 14 126 24 L120 30 L60 30 Z" fill="#E58195" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="90" cy="13" r="6.5" fill="#F2C96B" stroke="${INK}" stroke-width="2.4"/>
      <!-- Neck collar between globe and base -->
      <rect x="44" y="109" width="92" height="12" rx="6" fill="#F2C96B" stroke="${INK}" stroke-width="2.8"/>
    </svg>
  `;
}

export function renderVoucherBoardSection(state, renderIcon = defaultRenderIcon) {
  ensureRewardsState(state);
  ensureRewardsStyles();

  const rollCost = ECONOMY_CONFIG.gachaCrankCoins;
  const customCost = ECONOMY_CONFIG.customVoucherCoins;
  const canRoll = state.coins >= rollCost;
  const canCreateCustom = state.coins >= customCost;
  const lastColor = state.ui.lastCapsuleColor || '#E58195';
  const isSpinning = Date.now() - (state.ui?.lastCrankAt || 0) < 900;
  const totalCranks = Math.max(0, Math.floor(Number(state.arcadeMeta?.capsuleCranks || 0)));
  const pityProgress = totalCranks % 5;
  const isNextGolden = pityProgress === 4;

  const collectedTemplateIds = new Set(
    state.vouchers.filter((v) => v.templateId).map((v) => v.templateId),
  );
  const activeCount = state.vouchers.filter((v) => !v.redeemed).length;

  // Sort active vouchers first, then redeemed memories
  const sortedVouchers = [...state.vouchers].sort((a, b) => {
    if (Boolean(a.redeemed) !== Boolean(b.redeemed)) return a.redeemed ? 1 : -1;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  const toneSwatchesHtml = VOUCHER_TONE_KEYS.map((key) => {
    const t = VOUCHER_TONES[key];
    const isActive = (state.ui.voucherToneDraft || 'rose') === key;
    return `
      <button
        type="button"
        class="hc-swatch-btn ${isActive ? 'is-active' : ''}"
        style="background:${t.magnet};"
        data-action="select-voucher-tone"
        data-tone="${key}"
        aria-label="Coupon color ${escapeHtml(t.label)}"
        aria-pressed="${isActive}"
      ></button>
    `;
  }).join('');

  const ticketsHtml = sortedVouchers.length > 0
    ? sortedVouchers.map((v) => {
        const tone = VOUCHER_TONES[v.tone] || VOUCHER_TONES.rose;
        const fromName = getPartnerName(state, v.from);
        return `
          <article
            class="hc-voucher-ticket ${v.redeemed ? 'is-redeemed' : ''} ${v.goldenFoil ? 'is-golden' : ''}"
            style="background-color: ${tone.paper};"
            data-voucher-card="${escapeHtml(v.id)}"
          >
            <span class="hc-voucher-magnet" style="background:${tone.magnet};" aria-hidden="true"></span>
            <div class="hc-voucher-top">
              <div class="hc-voucher-icon">
                ${safeIcon(renderIcon, v.icon || 'heart', 20)}
              </div>
              <div style="flex:1; min-width:0;">
                <div class="hc-voucher-title">
                  ${escapeHtml(v.title)}
                  ${v.goldenFoil ? ' <span class="hc-pill hc-pill--gold" style="margin-left:4px;">Golden Foil</span>' : ''}
                </div>
                <p class="hc-voucher-detail">${escapeHtml(v.detail)}</p>
              </div>
            </div>
            <div class="hc-voucher-perf" aria-hidden="true"></div>
            <div class="hc-voucher-foot">
              <span class="hc-voucher-meta">
                From ${escapeHtml(fromName)}${v.isCustom ? ' &middot; Custom' : ' &middot; Capsule'}
              </span>
              ${v.redeemed ? `
                <div class="hc-rubber-stamp" aria-label="Redeemed together">
                  REDEEMED TOGETHER
                </div>
              ` : `
                <button
                  type="button"
                  class="cozy-btn cozy-btn--sm cozy-btn--rose"
                  data-action="redeem-voucher"
                  data-voucher-id="${escapeHtml(v.id)}"
                >
                  ${safeIcon(renderIcon, 'heart', 14)}
                  <span>Redeem Together</span>
                </button>
              `}
            </div>
          </article>
        `;
      }).join('')
    : `
      <div class="hc-card hc-card--cream" style="text-align:center; padding:14px;">
        <p class="hc-section-title" style="margin-bottom:3px;">Your Magnet Board is Ready!</p>
        <p class="hc-section-sub">Turn the pastel capsule crank above or write a real-life coupon to pin one here.</p>
      </div>
    `;

  return `
    <section class="hc-rewards-stack hc-voucher-section" aria-label="Love Coupon Capsule Machine and Magnet Board">
      <div class="hc-card hc-card--rose">
        <div class="hc-gacha-stage">
          <button
            type="button"
            class="hc-gacha-globe-btn"
            data-action="roll-capsule-voucher"
            aria-label="Turn capsule crank for ${rollCost} Honey Coins"
          >
            ${renderCapsuleMachineSVG({ lastCapsuleColor: lastColor, isSpinning })}
          </button>
          <div class="hc-gacha-copy">
            <div class="hc-section-head" style="margin-bottom:0;">
              <h3 class="hc-section-title">Love Coupon Capsule</h3>
              <span class="hc-pill hc-pill--butter tabular">${collectedTemplateIds.size}/${LOVE_COUPONS.length}</span>
            </div>
            <p class="hc-section-sub">
              Spin the brass 360-degree crank to pop out a cozy real-life date or treat voucher!
            </p>
            <div class="hc-inline-row" style="flex-wrap:wrap;">
              <span class="hc-pill ${isNextGolden ? 'hc-pill--gold' : 'hc-pill--butter'} tabular">
                ${safeIcon(renderIcon, 'sparkle', 11)}
                <span>${isNextGolden ? 'Next Crank: Golden Foil!' : `Golden Pity ${pityProgress}/5`}</span>
              </span>
            </div>
            <button
              type="button"
              class="cozy-btn cozy-btn--sm ${canRoll ? 'cozy-btn--terracotta' : 'cozy-btn--oat'} hc-btn-full"
              data-action="roll-capsule-voucher"
            >
              ${safeIcon(renderIcon, 'coin', 15)}
              <span class="tabular">Turn Crank (${rollCost} Coins)</span>
            </button>
          </div>
        </div>
      </div>

      <div class="hc-card hc-card--cream">
        <div class="hc-section-head">
          <div>
            <h3 class="hc-section-title">Write a Real-Life Coupon</h3>
            <p class="hc-section-sub">Print your own promise onto the magnet board.</p>
          </div>
          <span class="hc-pill tabular">${customCost} Coins</span>
        </div>
        <form id="custom-voucher-form" class="hc-field-stack">
          <input
            id="custom-voucher-title"
            class="compose-input"
            type="text"
            maxlength="44"
            placeholder="Promise title (e.g. Homemade ramen night)"
            value="${escapeHtml(state.ui.voucherTitleDraft || '')}"
            aria-label="Custom love coupon title"
          >
          <input
            id="custom-voucher-detail"
            class="compose-input"
            type="text"
            maxlength="96"
            placeholder="Sweet detail or rules (optional)..."
            value="${escapeHtml(state.ui.voucherDetailDraft || '')}"
            aria-label="Custom love coupon details"
          >
          <div class="hc-inline-row" style="justify-content:space-between;">
            <div class="hc-swatch-row" role="group" aria-label="Choose coupon paper color">
              ${toneSwatchesHtml}
            </div>
            <button
              type="submit"
              class="cozy-btn cozy-btn--sm ${canCreateCustom ? 'cozy-btn--butter' : 'cozy-btn--oat'}"
            >
              ${safeIcon(renderIcon, 'coin', 14)}
              <span class="tabular">Print (${customCost})</span>
            </button>
          </div>
        </form>
      </div>

      <div>
        <div class="hc-section-head" style="padding:0 2px;">
          <h3 class="hc-section-title">Magnet Voucher Board</h3>
          <span class="hc-pill hc-pill--rose tabular">${activeCount} Ready</span>
        </div>
        <div class="hc-voucher-board">
          ${ticketsHtml}
        </div>
      </div>
    </section>
  `;
}

/* ==========================================================================
   3. Surprise Counter Gift Wrapping & 2-Tap Unboxing
   ========================================================================== */

function getWrappableCatalogForCategory(category, state = null, cachedSets = null) {
  let raw = [];
  if (category === 'hats') {
    raw = CLOSET_CATALOG.hats
      .filter((i) => i.id !== 'hat_none')
      .map((i) => ({ kind: 'closet', category: 'hats', id: i.id, name: i.name, baseCoins: i.coins, icon: 'closet', destinationId: i.destinationId || null }));
  } else if (category === 'outfits') {
    raw = CLOSET_CATALOG.outfits.map((i) => ({
      kind: 'closet',
      category: 'outfits',
      id: i.id,
      name: i.name,
      baseCoins: i.coins,
      icon: 'twins',
      swatch: i.color,
      destinationId: i.destinationId || null,
    }));
  } else if (category === 'props') {
    raw = CLOSET_CATALOG.props
      .filter((i) => i.id !== 'prop_none')
      .map((i) => ({ kind: 'closet', category: 'props', id: i.id, name: i.name, baseCoins: i.coins, icon: 'matcha', destinationId: i.destinationId || null }));
  } else if (category === 'petAccessory') {
    raw = PET_ACCESSORIES
      .filter((i) => i.id !== 'pacc_none')
      .map((i) => ({ kind: 'petAccessory', category: 'petAccessory', id: i.id, name: i.name, baseCoins: i.coins, icon: 'paw', destinationId: i.destinationId || null }));
  } else if (category === 'treat') {
    raw = COUNTER_TREATS.map((i) => ({
      kind: 'treat',
      category: 'treat',
      id: i.id,
      name: i.name,
      baseCoins: 0,
      icon: i.icon || 'cake',
      destinationId: null,
    }));
  }

  if (!state) return raw;

  const ownedClosetSet = cachedSets?.ownedClosetSet || new Set(state.ownedCloset || []);
  const ownedPetAccSet = cachedSets?.ownedPetAccSet || new Set(state.ownedPetAccessories || []);
  return raw.filter((item) => {
    if (!item.destinationId) return true;
    const isOwned = item.kind === 'closet'
      ? ownedClosetSet.has(item.id)
      : item.kind === 'petAccessory'
        ? ownedPetAccSet.has(item.id)
        : false;
    if (isOwned) return true;
    return canBuyItemHere(state, item).allowed;
  });
}

function resolveGiftItem(opts = {}) {
  const rawKind = opts.kind || '';
  const rawCat = opts.category || '';
  const itemId = opts.itemId || opts.id || '';

  if (rawKind === 'mystery' || rawCat === 'mystery') {
    return {
      kind: 'mystery',
      category: 'mystery',
      id: 'mystery_care_box',
      name: 'Mystery Care Box',
      baseCoins: ECONOMY_CONFIG.mysteryBoxCoins,
      icon: 'gift',
      destinationId: null,
    };
  }

  // Search explicit category first if provided
  const categoryOrder = rawCat
    ? [rawCat, 'hats', 'outfits', 'props', 'petAccessory', 'treat']
    : rawKind === 'petAccessory' || rawKind === 'pet_accessory'
      ? ['petAccessory']
      : rawKind === 'treat' || rawKind === 'counterTreat'
        ? ['treat']
        : ['hats', 'outfits', 'props', 'petAccessory', 'treat'];

  const visited = new Set();
  for (const cat of categoryOrder) {
    if (visited.has(cat)) continue;
    visited.add(cat);
    const items = getWrappableCatalogForCategory(cat);
    const found = items.find((item) => item.id === itemId);
    if (found) return found;
  }

  return null;
}

export function getGiftWrapQuote(state, opts = {}) {
  ensureRewardsState(state);
  const resolved = resolveGiftItem(opts);
  if (!resolved) {
    return { ok: false, reason: 'invalid_item' };
  }

  if (resolved.kind === 'mystery') {
    const totalCost = ECONOMY_CONFIG.mysteryBoxCoins;
    return {
      ok: true,
      item: resolved,
      alreadyOwned: false,
      itemCoins: totalCost,
      wrapFee: 0,
      totalCost,
      canAfford: state.coins >= totalCost,
    };
  }

  const wrapFee = ECONOMY_CONFIG.giftWrapAddonCoins;
  let alreadyOwned = false;
  if (resolved.kind === 'closet') {
    alreadyOwned = state.ownedCloset.includes(resolved.id);
  } else if (resolved.kind === 'petAccessory') {
    alreadyOwned = state.ownedPetAccessories.includes(resolved.id);
  } else if (resolved.kind === 'treat') {
    alreadyOwned = true;
  }

  // Enforce destination exclusivity for unowned souvenirs (owned souvenirs stay re-wrappable)
  if (!alreadyOwned && resolved.destinationId) {
    const access = canBuyItemHere(state, resolved);
    if (!access.allowed) {
      return {
        ok: false,
        reason: 'destination_locked',
        destination: access.destination || null,
        item: resolved,
        alreadyOwned: false,
        canAfford: false,
      };
    }
  }

  const itemCoins = alreadyOwned ? 0 : resolved.baseCoins;
  const totalCost = itemCoins + wrapFee;

  return {
    ok: true,
    item: resolved,
    alreadyOwned,
    itemCoins,
    wrapFee,
    totalCost,
    canAfford: state.coins >= totalCost,
  };
}

export function wrapCounterGift(state, opts = {}) {
  ensureRewardsState(state);

  if (opts.kind === 'mystery' || opts.category === 'mystery') {
    return wrapMysteryCareBox(state, opts.tagNote, opts);
  }

  if (state.counterGift && !state.counterGift.opened && !opts.replaceExisting) {
    return {
      ok: false,
      reason: 'counter_busy',
      existingGift: state.counterGift,
    };
  }

  const quote = getGiftWrapQuote(state, opts);
  if (!quote.ok) {
    return {
      ok: false,
      reason: quote.reason || 'invalid_item',
      destination: quote.destination || null,
      item: quote.item || null,
    };
  }

  if (state.coins < quote.totalCost) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      cost: quote.totalCost,
      missing: quote.totalCost - state.coins,
      item: quote.item,
    };
  }

  state.coins -= quote.totalCost;

  const sender = opts.from === 'her' || opts.from === 'you' ? opts.from : state.activePov;
  const recipient = opts.to === 'her' || opts.to === 'you' ? opts.to : getOtherPov(sender);
  const ribbonTone = GIFT_RIBBON_TONES[opts.ribbonTone]
    ? opts.ribbonTone
    : (state.ui.giftRibbonTone || 'rose');
  const tagNote = cleanText(opts.tagNote, 60) || `A wrapped ${quote.item.name} just for you!`;

  const gift = {
    id: `gift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    kind: quote.item.kind,
    category: quote.item.category,
    itemId: quote.item.id,
    itemName: quote.item.name,
    icon: quote.item.icon || 'gift',
    from: sender,
    to: recipient,
    tagNote,
    ribbonTone,
    cost: quote.totalCost,
    tapStage: 0,
    opened: false,
    createdAt: Date.now(),
    openedAt: null,
    openedBy: null,
    mysteryReward: null,
    revealedReward: null,
  };

  state.counterGift = gift;
  state.ui.giftTagDraft = '';

  return {
    ok: true,
    gift,
    cost: quote.totalCost,
    remainingCoins: state.coins,
  };
}

function pickMysterySurprise(state) {
  const ownedClosetSet = new Set(state.ownedCloset || []);
  const ownedPetAccSet = new Set(state.ownedPetAccessories || []);
  const ownedPlushSet = new Set(state.ownedPlushies || []);

  // 1. Unowned affordable closet items (strictly exclude travel-exclusive souvenirs)
  const closetPool = [];
  for (const cat of ['hats', 'outfits', 'props']) {
    for (const item of CLOSET_CATALOG[cat]) {
      if (item.id === 'hat_none' || item.id === 'prop_none' || item.destinationId) continue;
      if (!ownedClosetSet.has(item.id) && item.coins <= 45) {
        closetPool.push({
          rewardType: 'closet',
          category: cat,
          itemId: item.id,
          title: item.name,
          icon: cat === 'hats' ? 'closet' : cat === 'outfits' ? 'twins' : 'matcha',
        });
      }
    }
  }

  // 2. Unowned pet accessories (strictly exclude travel-exclusive souvenirs)
  const petAccPool = PET_ACCESSORIES
    .filter((a) => a.id !== 'pacc_none' && !a.destinationId && !ownedPetAccSet.has(a.id))
    .map((a) => ({
      rewardType: 'petAccessory',
      category: 'petAccessory',
      itemId: a.id,
      title: a.name,
      icon: 'paw',
    }));

  const wardrobeCombined = [...closetPool, ...petAccPool];
  if (wardrobeCombined.length > 0) {
    return wardrobeCombined[Math.floor(Math.random() * wardrobeCombined.length)];
  }

  // 3. Unowned claw plushies + warm crafting materials
  const plushPool = CLAW_PLUSHIES.filter((p) => !ownedPlushSet.has(p.id));
  if (plushPool.length > 0) {
    const plush = plushPool[Math.floor(Math.random() * plushPool.length)];
    return {
      rewardType: 'plushie',
      category: 'plushie',
      itemId: plush.id,
      title: `${plush.name} Plushie`,
      icon: 'claw',
    };
  }

  // 4. Deluxe Bakery Care Bundle fallback
  return {
    rewardType: 'careBundle',
    category: 'careBundle',
    itemId: 'care_bundle_deluxe',
    title: 'Deluxe Honey Care Bundle',
    icon: 'gift',
  };
}

export function wrapMysteryCareBox(state, tagNote = '', opts = {}) {
  ensureRewardsState(state);
  const cost = ECONOMY_CONFIG.mysteryBoxCoins;

  if (state.counterGift && !state.counterGift.opened && !opts.replaceExisting) {
    return {
      ok: false,
      reason: 'counter_busy',
      existingGift: state.counterGift,
    };
  }

  if (state.coins < cost) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      cost,
      missing: cost - state.coins,
    };
  }

  state.coins -= cost;

  const sender = opts.from === 'her' || opts.from === 'you' ? opts.from : state.activePov;
  const recipient = opts.to === 'her' || opts.to === 'you' ? opts.to : getOtherPov(sender);
  const ribbonTone = GIFT_RIBBON_TONES[opts.ribbonTone] ? opts.ribbonTone : 'butter';
  const cleanNote = cleanText(tagNote, 60) || 'A Mystery Care Box packed with cozy warmth!';
  const surprise = pickMysterySurprise(state);

  const gift = {
    id: `gift_mystery_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    kind: 'mystery',
    category: 'mystery',
    itemId: 'mystery_care_box',
    itemName: 'Mystery Care Box',
    icon: 'gift',
    from: sender,
    to: recipient,
    tagNote: cleanNote,
    ribbonTone,
    cost,
    tapStage: 0,
    opened: false,
    createdAt: Date.now(),
    openedAt: null,
    openedBy: null,
    mysteryReward: surprise,
    revealedReward: null,
  };

  state.counterGift = gift;
  state.ui.mysteryTagDraft = '';

  return {
    ok: true,
    gift,
    cost,
    remainingCoins: state.coins,
  };
}

function equipClosetItemOnAvatar(state, who, category, itemId) {
  if (!state.ownedCloset.includes(itemId)) {
    state.ownedCloset.push(itemId);
  }
  const fieldMap = { hats: 'hat', outfits: 'outfit', props: 'prop', hairs: 'hair' };
  const field = fieldMap[category];
  if (field && state.avatars && state.avatars[who]) {
    state.avatars[who][field] = itemId;
    return true;
  }
  return false;
}

function equipPetAccessoryOnActivePet(state, itemId) {
  if (!state.ownedPetAccessories.includes(itemId)) {
    state.ownedPetAccessories.push(itemId);
  }
  const activePetId = state.pets?.activeId || state.activePetId || 'pet_cat';
  if (!state.petAccessories || typeof state.petAccessories !== 'object') {
    state.petAccessories = {};
  }
  state.petAccessories[activePetId] = itemId;
  if (state.pets && typeof state.pets === 'object') {
    if (!state.pets.accessories || typeof state.pets.accessories !== 'object') {
      state.pets.accessories = {};
    }
    state.pets.accessories[activePetId] = itemId;
  }
  return true;
}

export function advanceCounterGiftTap(state) {
  ensureRewardsState(state);
  const gift = state.counterGift;

  if (!gift) {
    return { ok: false, reason: 'no_gift', stage: 0 };
  }

  if (gift.opened || gift.tapStage >= 2) {
    return { ok: false, reason: 'already_opened', stage: 2, gift };
  }

  // Tap 1: Loosen satin ribbon & reveal handwritten personal gift tag
  if (gift.tapStage === 0) {
    gift.tapStage = 1;
    gift.stage1At = Date.now();
    const fromName = getPartnerName(state, gift.from);
    return {
      ok: true,
      stage: 1,
      action: 'loosen_ribbon',
      gift,
      tagNote: gift.tagNote,
      from: gift.from,
      fromName,
      headline: `Ribbon loosened! Tag from ${fromName}:`,
      summary: `"${gift.tagNote}" Tap again to lift the lid!`,
      confetti: false,
    };
  }

  // Guard against rapid double-taps skipping reading the personal gift tag
  if (gift.stage1At && Date.now() - gift.stage1At < 350) {
    return { ok: false, reason: 'too_fast', stage: 1, gift };
  }

  // Tap 2: Burst ribbon confetti & equip / award the surprise!
  const now = Date.now();
  gift.tapStage = 2;
  gift.opened = true;
  gift.openedAt = now;
  gift.openedBy = state.activePov;

  const opener = state.activePov;
  const openerName = getPartnerName(state, opener);
  let rewardTitle = gift.itemName;
  let rewardSummary = '';
  let rewardIcon = gift.icon || 'gift';
  let equipped = false;
  let coinsAwarded = 0;
  let petAffectionBonus = 0;
  let petHungerBonus = 0;
  const materialsAwarded = { berries: 0, yarn: 0, oak: 0 };
  const xpAmount = gift.kind === 'mystery' ? 25 : 15;

  if (gift.kind === 'closet') {
    equipped = equipClosetItemOnAvatar(state, opener, gift.category, gift.itemId);
    rewardSummary = equipped
      ? `Unboxed & equipped ${gift.itemName} on ${openerName}! (+${xpAmount} XP)`
      : `Added ${gift.itemName} to your shared Closet! (+${xpAmount} XP)`;
  } else if (gift.kind === 'petAccessory') {
    equipped = equipPetAccessoryOnActivePet(state, gift.itemId);
    rewardSummary = `Unboxed & tucked ${gift.itemName} onto your nook pet! (+${xpAmount} XP)`;
  } else if (gift.kind === 'treat') {
    // Cashback stays strictly below 10c wrapFee (net -2c) + boosts pet affection & hunger + Couple XP
    coinsAwarded = 8;
    petAffectionBonus = 18;
    petHungerBonus = 15;
    state.coins += coinsAwarded;
    if (!state.petCare || typeof state.petCare !== 'object') {
      state.petCare = { hunger: 82, affection: 78, lastFedAt: 0, lastPetAt: 0, mood: 'happy' };
    }
    state.petCare.affection = Math.min(100, Math.max(0, Number(state.petCare.affection ?? 78) + petAffectionBonus));
    state.petCare.hunger = Math.min(100, Math.max(0, Number(state.petCare.hunger ?? 82) + petHungerBonus));
    state.petCare.lastFedAt = now;
    state.petCare.lastPetAt = now;
    state.petCare.mood = 'happy';
    rewardSummary = `Shared ${gift.itemName} together! +${coinsAwarded} Coins, +${petAffectionBonus} Pet Love, +${petHungerBonus} Hunger & +${xpAmount} XP.`;
  } else if (gift.kind === 'mystery') {
    const mystery = gift.mysteryReward || pickMysterySurprise(state);
    rewardTitle = mystery.title;
    rewardIcon = mystery.icon || 'sparkle';

    if (mystery.rewardType === 'closet') {
      equipped = equipClosetItemOnAvatar(state, opener, mystery.category, mystery.itemId);
      materialsAwarded.berries = 1;
      state.materials.berries += 1;
      rewardSummary = `Mystery surprise: ${mystery.title} equipped + 1 Berry & +${xpAmount} XP!`;
    } else if (mystery.rewardType === 'petAccessory') {
      equipped = equipPetAccessoryOnActivePet(state, mystery.itemId);
      materialsAwarded.yarn = 1;
      state.materials.yarn += 1;
      rewardSummary = `Mystery surprise: ${mystery.title} for your pet + 1 Yarn & +${xpAmount} XP!`;
    } else if (mystery.rewardType === 'plushie') {
      if (!state.ownedPlushies.includes(mystery.itemId)) {
        state.ownedPlushies.push(mystery.itemId);
      }
      materialsAwarded.berries = 1;
      materialsAwarded.yarn = 1;
      materialsAwarded.oak = 1;
      state.materials.berries += 1;
      state.materials.yarn += 1;
      state.materials.oak += 1;
      rewardSummary = `Mystery surprise: ${mystery.title} + 1 Berry, 1 Yarn, 1 Oak & +${xpAmount} XP!`;
    } else {
      coinsAwarded = 25;
      state.coins += coinsAwarded;
      materialsAwarded.berries = 2;
      materialsAwarded.yarn = 2;
      materialsAwarded.oak = 2;
      state.materials.berries += 2;
      state.materials.yarn += 2;
      state.materials.oak += 2;
      rewardSummary = `Deluxe Care Bundle! +${coinsAwarded} Coins, +2 of every material & +${xpAmount} XP!`;
    }
  }

  const xpRes = addCoupleXp(state, xpAmount);

  gift.revealedReward = {
    title: rewardTitle,
    summary: rewardSummary,
    icon: rewardIcon,
    equipped,
    coinsAwarded,
    materialsAwarded,
    petAffectionBonus,
    petHungerBonus,
    xpGained: xpRes?.gained || xpAmount,
  };

  return {
    ok: true,
    stage: 2,
    action: 'unbox',
    gift,
    rewardTitle,
    rewardSummary,
    rewardIcon,
    equipped,
    coinsAwarded,
    materialsAwarded,
    petAffectionBonus,
    petHungerBonus,
    xpGained: xpRes?.gained || xpAmount,
    leveledUp: Boolean(xpRes?.leveledUp),
    prevLevel: xpRes?.prevLevel,
    newLevel: xpRes?.newLevel,
    rank: xpRes?.rank || null,
    confetti: true,
  };
}

export function renderCounterGiftParcelSVG(gift, { compact = false } = {}) {
  const tone = GIFT_RIBBON_TONES[gift?.ribbonTone] || GIFT_RIBBON_TONES.rose;
  const stage = gift ? (gift.opened ? 2 : Number(gift.tapStage || 0)) : 0;
  const isMystery = gift?.kind === 'mystery';

  return `
    <svg viewBox="0 0 120 112" width="120" height="112" fill="none" aria-hidden="true">
      <ellipse cx="60" cy="100" rx="40" ry="6.5" fill="${INK}" fill-opacity="0.16"/>

      ${stage === 2 ? `
        <!-- Stage 2: Open box bursting with ribbon curls & golden stars -->
        <rect x="24" y="54" width="72" height="42" rx="8" fill="${tone.box}" stroke="${INK}" stroke-width="2.8"/>
        <rect x="52" y="54" width="16" height="42" fill="${tone.ribbon}" stroke="${INK}" stroke-width="2.2"/>
        <!-- Tilted popped lid -->
        <g transform="rotate(-18 28 46)">
          <rect x="18" y="34" width="78" height="16" rx="6" fill="${tone.boxLid}" stroke="${INK}" stroke-width="2.6"/>
          <rect x="49" y="34" width="16" height="16" fill="${tone.ribbon}" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- Bursting confetti ribbons & sparkle stars -->
        <path d="M48 48 C42 32 34 26 26 20" stroke="${tone.ribbon}" stroke-width="3" stroke-linecap="round"/>
        <path d="M62 46 C64 28 72 22 82 14" stroke="#F2C96B" stroke-width="3" stroke-linecap="round"/>
        <path d="M74 50 C84 36 92 34 102 28" stroke="#8CB872" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M60 12 C61.5 18 64.5 21 70 22.5 C64.5 24 61.5 27 60 33 C58.5 27 55.5 24 50 22.5 C55.5 21 58.5 18 60 12 Z" fill="#FFE169" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="96" cy="19" r="3.4" fill="#E58195" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="33" cy="17" r="3" fill="#7E9FD0" stroke="${INK}" stroke-width="1.5"/>
      ` : stage === 1 ? `
        <!-- Stage 1: Ribbon loosened, lid slightly lifted, kraft tag swinging forward -->
        <rect x="24" y="50" width="72" height="46" rx="8" fill="${tone.box}" stroke="${INK}" stroke-width="2.8"/>
        <rect x="52" y="50" width="16" height="46" fill="${tone.ribbon}" stroke="${INK}" stroke-width="2.2" opacity="0.72"/>
        <!-- Slightly tilted lid ready for Tap 2 -->
        <g transform="rotate(-4 60 44)">
          <rect x="19" y="38" width="82" height="16" rx="6" fill="${tone.boxLid}" stroke="${INK}" stroke-width="2.8"/>
          <rect x="52" y="38" width="16" height="16" fill="${tone.ribbon}" stroke="${INK}" stroke-width="2.2"/>
        </g>
        <!-- Untied draping satin tails -->
        <path d="M52 38 C42 28 32 30 24 40" stroke="${tone.ribbon}" stroke-width="4" stroke-linecap="round"/>
        <path d="M52 38 C42 28 32 30 24 40" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M68 38 C78 26 90 28 98 38" stroke="${tone.ribbon}" stroke-width="4" stroke-linecap="round"/>
        <path d="M68 38 C78 26 90 28 98 38" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <!-- Prominence kraft gift tag -->
        <g transform="rotate(9 86 64)">
          <path d="M72 52 L98 52 L106 61 L98 70 L72 70 Z" fill="#FFF3C8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="98" cy="61" r="2.2" fill="${INK}"/>
          <path d="M77 58 L91 58 M77 64 L88 64" stroke="${GRAIN}" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <path d="M60 15 C61 19 63 21 67 22 C63 23 61 25 60 29 C59 25 57 23 53 22 C57 21 59 19 60 15 Z" fill="#FFE169" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      ` : `
        <!-- Stage 0: Crisp tied bakery gift parcel with puffed bow -->
        <rect x="24" y="50" width="72" height="46" rx="8" fill="${tone.box}" stroke="${INK}" stroke-width="2.8"/>
        <rect x="19" y="40" width="82" height="16" rx="6" fill="${tone.boxLid}" stroke="${INK}" stroke-width="2.8"/>
        <rect x="52" y="40" width="16" height="56" fill="${tone.ribbon}" stroke="${INK}" stroke-width="2.4"/>
        <!-- Puffed double bow -->
        <path d="M60 40 C47 40 34 32 37 22 C40 14 51 17 60 33 C69 17 80 14 83 22 C86 32 73 40 60 40 Z" fill="${tone.ribbon}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="60" cy="36" r="5.5" fill="${tone.shade}" stroke="${INK}" stroke-width="2.2"/>
        <!-- Peeking gift tag -->
        <g transform="rotate(14 82 58)">
          <path d="M72 48 L92 48 L98 55 L92 62 L72 62 Z" fill="#FFF3C8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="91" cy="55" r="1.8" fill="${INK}"/>
        </g>
        ${isMystery ? `
          <circle cx="38" cy="72" r="9.5" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
          <path d="M35.5 69.5 C35.5 67.5 37 66.5 38.6 66.5 C40.4 66.5 41.5 67.6 41.5 69.1 C41.5 70.6 39.8 71.1 39.1 72.2 L39.1 73.4" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
          <circle cx="39.1" cy="76.5" r="1.2" fill="${INK}"/>
        ` : ''}
      `}

      ${!compact && stage < 2 ? `
        <path d="M27 46 L42 46" stroke="#FFFDF7" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
      ` : ''}
    </svg>
  `;
}

export function renderGiftShopSection(state, renderIcon = defaultRenderIcon) {
  ensureRewardsState(state);
  ensureRewardsStyles();

  const recipientName = getPartnerName(state, getOtherPov(state.activePov));
  const activeGift = state.counterGift;
  const hasUnopenedGift = Boolean(activeGift && !activeGift.opened);
  const mysteryCost = ECONOMY_CONFIG.mysteryBoxCoins;
  const wrapFee = ECONOMY_CONFIG.giftWrapAddonCoins;

  // Precompute ownership Sets once per render
  const ownedClosetSet = new Set(state.ownedCloset);
  const ownedPetAccSet = new Set(state.ownedPetAccessories);
  const ownedPlushSet = new Set(state.ownedPlushies);

  const isItemOwned = (item) => {
    if (!item) return false;
    if (item.kind === 'treat') return true;
    if (item.kind === 'closet') return ownedClosetSet.has(item.id);
    if (item.kind === 'petAccessory') return ownedPetAccSet.has(item.id);
    return false;
  };

  const activeCategory = GIFT_CATEGORY_TABS.some((t) => t.id === state.ui.giftCategory)
    ? state.ui.giftCategory
    : 'hats';
  const categoryItems = getWrappableCatalogForCategory(activeCategory, state, {
    ownedClosetSet,
    ownedPetAccSet,
  });
  const selectedId = state.ui.giftSelectedId || state.ui.giftSelectedItemId;
  const selectedItem =
    categoryItems.find((i) => i.id === selectedId) || categoryItems[0] || null;

  const selectedAlreadyOwned = isItemOwned(selectedItem);
  const selectedItemCoins = selectedItem ? (selectedAlreadyOwned ? 0 : selectedItem.baseCoins) : 0;
  const selectedTotalCost = selectedItem ? selectedItemCoins + wrapFee : wrapFee;
  const selectedCanAfford = Boolean(selectedItem && state.coins >= selectedTotalCost);

  // 1. Active Counter Gift Stage Card
  let counterStageHtml = '';
  if (activeGift) {
    const fromName = getPartnerName(state, activeGift.from);
    const stage = activeGift.opened ? 2 : Number(activeGift.tapStage || 0);
    const rev = activeGift.revealedReward;

    let stageCopyHtml = '';
    let stageBtnHtml = '';

    if (stage === 0) {
      stageCopyHtml = `
        <p class="hc-section-sub">
          Wrapped by <strong>${escapeHtml(fromName)}</strong> &middot; Resting on the bakery counter.
        </p>
      `;
      stageBtnHtml = `
        <button
          type="button"
          class="cozy-btn cozy-btn--sm cozy-btn--rose hc-btn-full"
          data-action="tap-counter-gift"
        >
          ${safeIcon(renderIcon, 'gift', 15)}
          <span>Tap 1: Loosen Ribbon &amp; Read Tag</span>
        </button>
      `;
    } else if (stage === 1) {
      stageCopyHtml = `
        <div class="hc-gift-tag-quote">&ldquo;${escapeHtml(activeGift.tagNote)}&rdquo;</div>
        <p class="hc-section-sub" style="margin-bottom:6px;">
          Tag from <strong>${escapeHtml(fromName)}</strong> &middot; Lid is ready to pop!
        </p>
      `;
      stageBtnHtml = `
        <button
          type="button"
          class="cozy-btn cozy-btn--sm cozy-btn--terracotta hc-btn-full"
          data-action="tap-counter-gift"
        >
          ${safeIcon(renderIcon, 'sparkle', 15)}
          <span>Tap 2: Burst Confetti &amp; Open!</span>
        </button>
      `;
    } else {
      stageCopyHtml = `
        <div class="hc-gift-tag-quote">&ldquo;${escapeHtml(activeGift.tagNote)}&rdquo;</div>
        <p class="hc-section-sub" style="margin-bottom:4px;">
          <strong>${escapeHtml(rev?.title || activeGift.itemName)}</strong>: ${escapeHtml(rev?.summary || 'Unboxed with warm joy!')}
        </p>
      `;
      stageBtnHtml = `
        <span class="hc-pill hc-pill--matcha hc-pill--wrap">
          ${safeIcon(renderIcon, 'check', 12)}
          <span>Unboxed! Wrap a new surprise below</span>
        </span>
      `;
    }

    counterStageHtml = `
      <div class="hc-card hc-card--butter" data-counter-gift-stage="${stage}">
        <div class="hc-section-head">
          <h3 class="hc-section-title">On the Nook Counter</h3>
          <span class="hc-pill hc-pill--rose">${stage === 2 ? 'Opened' : `Tap ${stage}/2`}</span>
        </div>
        <div class="hc-tap-steps" aria-hidden="true">
          <span class="hc-tap-pip ${stage >= 1 ? 'is-done' : 'is-next'}">1. Loosen Ribbon</span>
          <span class="hc-tap-pip ${stage >= 2 ? 'is-done' : stage === 1 ? 'is-next' : ''}">2. Unbox Surprise</span>
        </div>
        <div class="hc-gift-stage-row">
          <button
            type="button"
            class="hc-gift-parcel-btn"
            data-action="tap-counter-gift"
            aria-label="${stage === 0 ? 'Tap 1 to loosen ribbon' : stage === 1 ? 'Tap 2 to open surprise gift' : 'Opened gift parcel'}"
          >
            ${renderCounterGiftParcelSVG(activeGift)}
          </button>
          <div style="flex:1; min-width:0;">
            ${stageCopyHtml}
            ${stageBtnHtml}
          </div>
        </div>
      </div>
    `;
  }

  // 2. Mystery Care Box Card (40 Coins)
  const canWrapMystery = !hasUnopenedGift && state.coins >= mysteryCost;
  const mysteryBoxHtml = `
    <div class="hc-card hc-card--rose">
      <div class="hc-section-head">
        <div>
          <h3 class="hc-section-title">Mystery Care Box</h3>
          <p class="hc-section-sub">Packs a surprise wardrobe item, pet gear, or plushie bundle for ${escapeHtml(recipientName)}!</p>
        </div>
        <span class="hc-pill hc-pill--butter tabular">${mysteryCost} Coins</span>
      </div>
      <form id="mystery-gift-form" class="hc-field-stack">
        <input
          id="mystery-gift-tag"
          class="compose-input"
          type="text"
          maxlength="60"
          placeholder="Personal tag note for the Mystery Box..."
          value="${escapeHtml(state.ui.mysteryTagDraft || '')}"
          aria-label="Mystery Care Box gift tag note"
        >
        <button
          type="submit"
          class="cozy-btn cozy-btn--sm ${canWrapMystery ? 'cozy-btn--terracotta' : 'cozy-btn--oat'} hc-btn-full"
        >
          ${safeIcon(renderIcon, 'gift', 15)}
          <span class="tabular">
            ${hasUnopenedGift ? 'Open Current Counter Gift First' : `Wrap Mystery Care Box (${mysteryCost} Coins)`}
          </span>
        </button>
      </form>
    </div>
  `;

  // 3. Custom Gift Wrapping Bench (+10 Coins wrap add-on)
  const tabsHtml = GIFT_CATEGORY_TABS.map((tab) => `
    <button
      type="button"
      role="tab"
      aria-selected="${activeCategory === tab.id}"
      class="filter-pill ${activeCategory === tab.id ? 'is-active' : ''}"
      data-action="set-gift-category"
      data-category="${tab.id}"
    >
      ${safeIcon(renderIcon, tab.icon, 13)}
      <span>${escapeHtml(tab.label)}</span>
    </button>
  `).join('');

  const itemsGridHtml = categoryItems.map((item) => {
    const alreadyOwned = isItemOwned(item);
    const itemCoins = alreadyOwned ? 0 : item.baseCoins;
    const totalCost = itemCoins + wrapFee;
    const isSelected = selectedItem && selectedItem.id === item.id;
    const costLabel = alreadyOwned
      ? `${item.kind === 'treat' ? 'Treat' : 'Owned'} +${wrapFee} wrap`
      : `${itemCoins} + ${wrapFee} wrap = ${totalCost}`;

    const assetSrc = getGiftAssetSrc(item);
    const thumbHtml = assetSrc
      ? renderPaintedThumb({
          src: assetSrc,
          fallbackIcon: item.icon,
          size: 30,
          renderIconFn: renderIcon,
          alt: item.name,
        })
      : safeIcon(renderIcon, item.icon, 20);

    return `
      <button
        type="button"
        class="hc-gift-item ${isSelected ? 'is-selected' : ''}"
        data-action="select-gift-item"
        data-gift-kind="${escapeHtml(item.kind)}"
        data-gift-category="${escapeHtml(item.category)}"
        data-gift-item-id="${escapeHtml(item.id)}"
      >
        <span class="icon-wrap">
          ${thumbHtml}
        </span>
        <span style="min-width:0;">
          <span class="hc-gift-item__name" style="display:block;">${escapeHtml(item.name)}</span>
          <span class="hc-gift-item__cost tabular" style="display:block;">${escapeHtml(costLabel)}</span>
        </span>
      </button>
    `;
  }).join('');

  const ribbonSwatchesHtml = GIFT_RIBBON_KEYS.map((key) => {
    const r = GIFT_RIBBON_TONES[key];
    const isActive = (state.ui.giftRibbonTone || 'rose') === key;
    return `
      <button
        type="button"
        class="hc-swatch-btn ${isActive ? 'is-active' : ''}"
        style="background:${r.ribbon};"
        data-action="select-gift-ribbon"
        data-ribbon-tone="${key}"
        aria-label="Ribbon color ${escapeHtml(r.label)}"
        aria-pressed="${isActive}"
      ></button>
    `;
  }).join('');

  const presetsHtml = GIFT_TAG_PRESETS.map((preset) => `
    <button
      type="button"
      class="preset-chip"
      data-action="apply-gift-tag-preset"
      data-preset="${escapeHtml(preset)}"
    >${escapeHtml(preset)}</button>
  `).join('');

  const canWrapSelected = Boolean(!hasUnopenedGift && selectedItem && selectedCanAfford);

  const customWrapBenchHtml = `
    <div class="hc-card hc-card--cream">
      <div class="hc-section-head">
        <div>
          <h3 class="hc-section-title">Wrap a Counter Surprise for ${escapeHtml(recipientName)}</h3>
          <p class="hc-section-sub">Any Hat, Outfit, Prop, Pet Gear, or Counter Treat (+${wrapFee} wrap).</p>
        </div>
      </div>

      <div class="hc-gift-tabs" role="tablist" aria-label="Gift wrap item categories">
        ${tabsHtml}
      </div>

      <div class="hc-gift-grid">
        ${itemsGridHtml}
      </div>

      <form id="counter-gift-form" class="hc-field-stack">
        <div class="hc-inline-row" style="justify-content:space-between;">
          <span class="hc-section-sub" style="margin:0;">Ribbon Silk:</span>
          <div class="hc-swatch-row" role="group" aria-label="Choose ribbon silk color">
            ${ribbonSwatchesHtml}
          </div>
        </div>

        <div class="preset-chips" style="margin-bottom:0;">
          ${presetsHtml}
        </div>

        <input
          id="counter-gift-tag"
          class="compose-input"
          type="text"
          maxlength="60"
          placeholder="Write a personal gift tag note..."
          value="${escapeHtml(state.ui.giftTagDraft || '')}"
          aria-label="Counter gift personal tag note"
        >

        <button
          type="submit"
          class="cozy-btn cozy-btn--sm ${canWrapSelected ? 'cozy-btn--matcha' : 'cozy-btn--oat'} hc-btn-full"
          data-gift-kind="${escapeHtml(selectedItem?.kind || '')}"
          data-gift-category="${escapeHtml(selectedItem?.category || '')}"
          data-gift-item-id="${escapeHtml(selectedItem?.id || '')}"
        >
          ${safeIcon(renderIcon, 'gift', 15)}
          <span class="tabular">
            ${hasUnopenedGift
              ? 'Open Current Counter Gift First'
              : `Wrap ${escapeHtml(selectedItem?.name || 'Gift')} (${selectedTotalCost} Coins)`}
          </span>
        </button>
      </form>
    </div>
  `;

  const plushieShelfHtml = `
    <div class="hc-card hc-card--butter">
      <div class="hc-section-head">
        <div>
          <h3 class="hc-section-title">Plushie Collection</h3>
          <p class="hc-section-sub">Scoop them in the claw game or unbox them in Mystery Care Boxes.</p>
        </div>
        <span class="hc-pill hc-pill--butter tabular">${ownedPlushSet.size}/${CLAW_PLUSHIES.length}</span>
      </div>
      <div class="hc-plushie-shelf">
        ${CLAW_PLUSHIES.map((p) => {
          const owned = ownedPlushSet.has(p.id);
          const slug = PLUSHIE_ASSET_SLUGS[p.id];
          const src = slug ? `./assets/plushies/${slug}.webp` : '';
          return `
            <div class="hc-plushie-chip ${owned ? '' : 'is-locked'}">
              ${renderPaintedThumb({
                src,
                fallbackIcon: 'claw',
                size: 40,
                renderIconFn: renderIcon,
                alt: p.name,
              })}
              <span class="hc-gift-item__name">${escapeHtml(p.name)}</span>
              <span class="hc-gift-item__cost">${owned ? 'Collected' : escapeHtml(p.rarity)}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  return `
    <section class="hc-rewards-stack hc-gift-shop" aria-label="Surprise Counter Gift Wrapping">
      ${counterStageHtml}
      ${mysteryBoxHtml}
      ${customWrapBenchHtml}
      ${plushieShelfHtml}
    </section>
  `;
}
