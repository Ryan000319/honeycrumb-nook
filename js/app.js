// Second Home v17.5 (5.5.0): Master App Integrator
// Full-bleed storybook world, 7 unlocked house rooms + 10 travel destinations, 22 mini-games,
// 10 Jukebox vinyls, bulletproof Host/Partner identity, 10 watercolor pets, Couple Cozy Rank,
// live co-op & noise-cancelled voice.
// Strictly emoji-free and dash-clean (zero em-dashes or en-dashes).

import {
  ECONOMY_CONFIG,
  SKIN_TONES,
  HAIR_COLORS,
  CLOSET_CATALOG,
  ROOMS_CATALOG,
  ROOM_SPOTS,
  WALLPAPERS,
  FLOORINGS,
  SKY_VIEWS,
  PETS_CATALOG,
  PET_ACCESSORIES,
  JUKEBOX_TRACKS,
  CLAW_PLUSHIES,
  EMOTES,
  COOP_ACTIONS,
  MINIGAMES_CATALOG,
  MINIGAME_HOWTO_CARDS,
  COUNTER_TREATS,
  NOTE_PRESETS,
  getRoomConfig,
  getSpotConfig,
  getSpotTierConfig,
  TRAVEL_DESTINATIONS,
  TRAVEL_BUCKET_LIST,
  FURNITURE_GAME_LINKS,
  getDestinationConfig,
  isDestinationId,
  getDestinationExclusives,
  WEATHER_MODES,
  BAKERY_DRINK_MENU,
  KITCHEN_PANTRY_ITEMS,
  COOP_LIVE_GAME_IDS,
} from './catalog.js';
import { renderDestinationPostcardVisual } from './art-travel.js';
import { createRoomVoiceController } from './voice.js';
import { createPhotoBoothController } from './photobooth.js';
import { createDeckUltraFxEngine } from './deck-fx.js';
import { createSteamDeckController } from './steamdeck.js';
import { renderIcon } from './icons.js';
import { RoomNet, generateRoomCode, buildPartnerInviteUrl, fetchRoomState } from './net.js';
import { createCoopController } from './coop.js';
import {
  createHouseFeaturesController,
  renderRolePillHtml,
  renderRoomIdentityCard,
} from './house-features.js';
import {
  renderPetThumbnail,
  renderPetAccessoryThumbnail,
  renderPetStageInRoom,
  createPetController,
} from './art-pets.js';
import * as artRoom from './art-room.js';
import { resolveEffectiveRoomWeather } from './art-room-scenes.js';
import {
  renderChibiAvatar,
  renderAvatarFaceInner,
  renderDuoStageInRoom,
  renderClosetThumbnail,
  renderPolaroidSVG,
} from './art-avatars.js';
import { sound } from './audio.js';
import { renderHowToOverlayHtml } from './minigames-juice.js';
import {
  WHEEL_PRESETS,
  ensureCoupleQolState,
  ensureCoupleQolStyles,
  getTodayKey,
  getDailySpotlightGameId,
  gradeMinigameStars,
  recordWeeklyStamp,
  getWeeklyStampStatus,
  claimWeeklyStampChest,
  recordCoopDuetQuestProgress,
  getWellFedBuffInfo,
  getHouseBuffSummary,
  submitQuestionAnswer,
  setCoupleMood,
  recordMinigameCompletion,
  claimDailyQuestParcel,
  claimStarMilestone,
  computeWheelSpinAngle,
  renderQuestionJarSection,
  renderMoodAndNudgeSection,
  renderCalendarSection,
  renderSpinnerWheelSection,
  renderArcadeMetaStrip,
  renderSettingsPopoverHtml,
  renderGuidebookOverlayHtml,
  renderDeckControlsModalHtml,
  wireDeckControlsDiagramInteractivity,
  createCoupleQolController,
} from './couple-qol.js';
import {
  renderGlassDreamJarSvg,
  renderRoomPennantsHtml,
  renderExpressionFanHtml,
  renderProximityDuetCloudHtml,
  renderWelcomeOverlayHtml,
  renderTourOverlayHtml,
} from './v3-ui.js';
import {
  CLOUD_API_ORIGIN,
  IOS_PILL_DISMISS_KEY,
  powerGovernor,
  isNativeIosApp,
  isSteamDeckMode,
  isIosDevice,
  isStandalonePwa,
  isIosPillDismissed,
  getInstallBrowserKind,
  canTriggerNativeInstallPrompt,
  triggerNativeInstallPrompt,
  shareAppLink,
  initIosBridge,
  syncNativeSnapshot,
  setNativeLiveActivity,
  requestNativeNotifications,
  syncNativeAnniversaries,
  fetchIosReleaseInfo,
  renderIosDownloadModalHtml,
  renderIosInstallPillHtml,
  renderHomeScreenCoachHtml,
} from './ios-bridge.js';
import {
  ensureRewardsState,
  ensureRewardsStyles,
  unlockJukeboxTrack,
  selectJukeboxTrack,
  renderJukeboxSection,
  rollCapsuleVoucher,
  createCustomVoucher,
  redeemVoucherTogether,
  renderVoucherBoardSection,
  wrapCounterGift,
  wrapMysteryCareBox,
  advanceCounterGiftTap,
  renderGiftShopSection,
} from './rewards.js';
import {
  ALL_HOUSE_ROOM_IDS,
  LIGHTING_CYCLE,
  FORMAT_MODES,
  MATERIAL_META,
  resolveAutoLighting,
  loadState,
  saveState,
  flushRoomBackup,
  loadRoomStateForCode,
  createFreshRoomState,
  clearSavedState,
  createDefaultState,
  extractSyncSnapshot,
  applySyncSnapshot,
  exportSavePayload,
  importSavePayload,
  ensureHouseState,
  ensureRoomFxState,
  ensureLivingHomeState,
  getActiveHouseBuffs,
  getMinigameRecord,
  updateMinigameRecord,
  applyCoupleRankCoinBonus,
  getPartnerDisplayName,
  getActiveRoom,
  getActiveRoomSpots,
  isRoomUnlocked,
  getEffectiveRoomStyle,
  getEffectiveSpotTier,
  getEffectiveLook,
  getEffectivePetState,
  getClosetFieldForCategory,
  isClosetOwned,
  getDreamJarStatus,
  getUpgradeCostBreakdown,
  pinSpotToDreamJar,
  pinRoomToDreamJar,
  unlockRoomNow,
  applySpotUpgrade,
  appendChatMessage,
  getActiveDestination,
  startTravelTrip,
  extendTravelTrip,
  returnHomeFromTravel,
  canBuyItemHere,
  countOwnedDestinationSouvenirs,
  getTravelBucketProgress,
  claimTravelBucketReward,
  getCitySetStatus,
  claimCitySetReward,
  getCoupleRankInfo,
  computeHouseCozyLevel,
  addCoupleXp,
  claimCoupleRankReward,
} from './state.js';

const AVATAR_QUIPS = {
  you: [
    'Did you steal my hoodie again?',
    'Put the kettle on, stay awhile.',
    'Your side of the couch is warm.',
    'Best part of my whole day.',
  ],
  her: [
    'Save me the crispy corner piece!',
    'Look at Miso supervising us.',
    'Your side of the couch is warm.',
    'Put the kettle on, stay awhile.',
  ],
};

const CLOSET_CATEGORIES = [
  { id: 'hairs',   label: 'Hair' },
  { id: 'faces',   label: 'Faces' },
  { id: 'outfits', label: 'Outfits' },
  { id: 'hats',    label: 'Hats' },
  { id: 'props',   label: 'Props' },
];

const DEMO_SCENARIO_LABELS = [
  'Jar + Matcha',
  'Frog Berets',
  'Spot Upgrade',
  'Dream Polaroid',
];

const MINIGAME_ORDER = [
  'durian',
  'blockBake',
  'bobaPop',
  'tiles',
  'pantry',
  'bentoPack',
  'kayaToast',
  'matchaPour',
  'teaMerge',
  'plushieClaw',
  'pancake',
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

const MINIGAME_DETAILS = {
  durian: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }, { icon: 'oak', label: 'Oak' }],
    btnTone: 'butter',
    defaultStatus: 'Tap to drop & merge fruits toward King Durian!',
    defaultHint: 'Tap Next to swap. Drag up to cancel.',
    defaultHeadline: 'Tropical Fruit Basket Ready!',
    defaultSummary: 'Merged juicy tropical fruits with care!',
  },
  tiles: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'yarn', label: 'Yarn' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'terracotta',
    defaultStatus: 'Tap 3 matching cafe tiles into your wooden tray!',
    defaultHint: 'Undo rescues mistakes. Golden halo shows trios.',
    defaultHeadline: 'Bakery Tray Tidied!',
    defaultSummary: 'Matched crispy wooden cafe tiles together!',
  },
  pantry: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'matcha',
    defaultStatus: 'Group 3 matching jars on a shelf to wrap gifts!',
    defaultHint: 'Double-tap a jar to jump it to a match.',
    defaultHeadline: 'Pantry Gift Boxes Wrapped!',
    defaultSummary: 'Every pantry shelf sparkling with ribbons!',
  },
  teaMerge: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'blueberry',
    defaultStatus: 'Swipe or use arrow keys to merge cafe treats!',
    defaultHint: 'Follow golden arrows to serve cravings!',
    defaultHeadline: 'Tea-Table Spread Served!',
    defaultSummary: 'Warm treats merged and served with smiles!',
  },
  plushieClaw: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'yarn', label: 'Yarn' }, { icon: 'claw', label: 'Plushies' }],
    btnTone: 'lavender',
    defaultStatus: 'Tap any plushie or slide the crane, then Drop!',
    defaultHint: 'Green reticle means a clean grab!',
    defaultHeadline: 'Plushie Prize Scooped!',
    defaultSummary: 'New cozy plushie ready for your shelf!',
  },
  pancake: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'rose',
    defaultStatus: 'Tap the griddle when pancake hits golden band!',
    defaultHint: 'Soft bounce & partner spatula saves.',
    defaultHeadline: 'Sunlit Tower Complete!',
    defaultSummary: 'Fluffy warm pancakes stacked together!',
  },
  blockBake: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'butter',
    defaultStatus: 'Drag pastry shapes onto the 7x7 tray!',
    defaultHint: 'Fill full rows or columns for butter crumbs.',
    defaultHeadline: 'Golden Honeycomb Tray Baked!',
    defaultSummary: 'Warm biscuit rows baked to perfection!',
  },
  bobaPop: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'lavender',
    defaultStatus: 'Aim a dotted bank-shot and pop 3+ pearls!',
    defaultHint: 'Tap Next bubble to swap pearls.',
    defaultHeadline: 'Sweet Boba Splash!',
    defaultSummary: 'Cascaded chewy pearls in frosted milk tea!',
  },
  bentoPack: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'matcha',
    defaultStatus: 'Drag bento bites in. Tap a piece to rotate!',
    defaultHint: 'Cozy pairings sparkle together.',
    defaultHeadline: 'Ribbon-Tied Bento Ready!',
    defaultSummary: 'Every corner tucked snugly with love!',
  },
  kayaToast: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }, { icon: 'oak', label: 'Oak' }],
    btnTone: 'terracotta',
    defaultStatus: 'Tap golden toast to flip, swipe to butter & kaya!',
    defaultHint: 'Wait for the warm honey ring for peak crisp.',
    defaultHeadline: 'Hawker Shift Complete!',
    defaultSummary: 'Golden kaya toast buttered hot and fresh!',
  },
  matchaPour: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'matcha',
    defaultStatus: 'Hold to pour into band, then trace foam art!',
    defaultHint: 'Release inside the sage-gold froth ring.',
    defaultHeadline: 'Silky Latte Set Served!',
    defaultSummary: 'Fresh foam art stamped on every mug!',
  },
  lanternFish: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'yarn', label: 'Yarn' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'blueberry',
    defaultStatus: 'Tap pond to cast. Tap again on golden ripple!',
    defaultHint: 'Calm fishing with 12 pond treasures.',
    defaultHeadline: 'Lantern Pond Basket Full!',
    defaultSummary: 'Reeled in glowing evening pond treasures!',
  },
  candySwap: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'rose',
    defaultStatus: 'Swap neighbor treats to match 3 or more!',
    defaultHint: 'Chain cascades multiply your pastry score.',
    defaultHeadline: 'Sugarplum Box Packed!',
    defaultSummary: 'Sweet cascading rows cleared with flair!',
  },
  paperGlide: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }],
    btnTone: 'blueberry',
    defaultStatus: 'Tap or press Space to gently lift your plane!',
    defaultHint: 'Drift smoothly through the pastel breeze gates.',
    defaultHeadline: 'Paper Plane Flight Logged!',
    defaultSummary: 'Glided past sunny clouds and breeze hoops!',
  },
  acornSling: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'terracotta',
    defaultStatus: 'Pull back the acorn sling and release to launch!',
    defaultHint: 'Topple picnic stacks for bonus sparkles.',
    defaultHeadline: 'Picnic Bullseye!',
    defaultSummary: 'Tumbled every cozy crate cleanly!',
  },
  citrusSlice: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'butter',
    defaultStatus: 'Swipe across tossed yuzu and berries in mid-air!',
    defaultHint: 'Dodge the spiky chestnuts for combo chains.',
    defaultHeadline: 'Fresh Citrus Bowl Ready!',
    defaultSummary: 'Sliced a sparkling citrus medley!',
  },
  cloudHop: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'blueberry',
    defaultStatus: 'Steer left and right to bounce up fluffy clouds!',
    defaultHint: 'Gold cushions launch you even higher.',
    defaultHeadline: 'Sky-High Bounce!',
    defaultSummary: 'Climbed high above the sunlit cottage roof!',
  },
  mouseBoop: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'matcha',
    defaultStatus: 'Tap peeking pantry mice gently before they duck!',
    defaultHint: 'Golden cookie mice pay extra points.',
    defaultHeadline: 'Pantry Guard Shift Done!',
    defaultSummary: 'Booped every cheeky biscuit nibbler!',
  },
  memoryPair: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'rose',
    defaultStatus: 'Flip two postcards at a time to find cozy pairs!',
    defaultHint: 'Quick matches build a combo streak.',
    defaultHeadline: 'Postcard Album Matched!',
    defaultSummary: 'Paired every sweet keepsake memory!',
  },
  creekHop: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }],
    btnTone: 'matcha',
    defaultStatus: 'Tap forward or use arrows to cross creek stones!',
    defaultHint: 'Time hops between drifting leaf boats.',
    defaultHeadline: 'Creek Crossed!',
    defaultSummary: 'Reached the sunny meadow bank dry-shod!',
  },
  pegDrop: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'butter',
    defaultStatus: 'Tap along the top rim to drop golden honey marbles!',
    defaultHint: 'Aim for warm high-score honey cups below.',
    defaultHeadline: 'Honeybee Drop Complete!',
    defaultSummary: 'Chimed down every peg into golden cups!',
  },
  teacupChime: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'rose',
    defaultStatus: 'Tap glowing teacups right as the chime ring meets!',
    defaultHint: 'Stay on the cozy kettle beat for streaks.',
    defaultHeadline: 'Teacup Melody Encore!',
    defaultSummary: 'Played a sweet porcelain duet together!',
  },
  cozyChess: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }],
    btnTone: 'matcha',
    defaultStatus: 'White Turn: drag or tap a piece to move!',
    defaultHint: 'Team up vs Master Miso Cat or toggle Duo 1v1.',
    defaultHeadline: 'Cozy Chess Complete!',
    defaultSummary: 'What a sweet match in the park!',
  },
  cozyWordle: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'yarn', label: 'Yarn' }],
    btnTone: 'matcha',
    defaultStatus: 'Guess the cozy 5-letter word in 6 tries!',
    defaultHint: 'Green = exact spot, Gold = wrong spot. Tap Make Word for 2!',
    defaultHeadline: 'Cozy Wordle Solved!',
    defaultSummary: 'Cracked the secret 5-letter word together!',
  },
  wordLinks: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'lavender',
    defaultStatus: 'Pick 4 words that share a hidden link!',
    defaultHint: 'Yellow is easiest, Purple is trickiest. 4 hearts!',
    defaultHeadline: 'Word Links Solved!',
    defaultSummary: 'Untangled all four clever categories!',
  },
  honeyHive: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'oak', label: 'Oak' }],
    btnTone: 'butter',
    defaultStatus: 'Spell 4+ letter words with the gold center tile!',
    defaultHint: 'Use all 7 letters for a +7 pangram bonus.',
    defaultHeadline: 'Honey Hive Harvested!',
    defaultSummary: 'Filled the jar with clever sweet words!',
  },
  codeBrew: {
    rewards: [{ icon: 'coin', label: 'Coins' }, { icon: 'berries', label: 'Berries' }],
    btnTone: 'blueberry',
    defaultStatus: 'Deduce the secret 4-token cafe code!',
    defaultHint: 'Green pin = exact spot, Gold = right token, wrong spot.',
    defaultHeadline: 'Code Brew Cracked!',
    defaultSummary: 'Outsmarted the secret cafe recipe!',
  },
};

let activePlayFilter = 'all';

const COOP_LIVE_GAME_SET = new Set(
  Array.isArray(COOP_LIVE_GAME_IDS) && COOP_LIVE_GAME_IDS.length > 0
    ? COOP_LIVE_GAME_IDS
    : MINIGAME_ORDER
);

const ARCADE_COOP_CURSOR_GAMES = new Set([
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
]);

const MINIGAME_CHUNK_BY_ID = {
  durian:      { key: 'core',    exportName: 'startDurianGame' },
  tiles:       { key: 'core',    exportName: 'startTileMatchGame' },
  pantry:      { key: 'core',    exportName: 'startPantrySortGame' },
  pancake:     { key: 'core',    exportName: 'startPancakeGame' },
  teaMerge:    { key: 'extra',   exportName: 'startTeaMergeGame' },
  plushieClaw: { key: 'extra',   exportName: 'startPlushieClawGame' },
  blockBake:   { key: 'new',     exportName: 'startBlockBakeGame' },
  bobaPop:     { key: 'new',     exportName: 'startBobaPopGame' },
  bentoPack:   { key: 'new',     exportName: 'startBentoPackGame' },
  kayaToast:   { key: 'new',     exportName: 'startKayaToastGame' },
  matchaPour:  { key: 'new',     exportName: 'startMatchaPourGame' },
  lanternFish: { key: 'new',     exportName: 'startLanternFishGame' },
  candySwap:   { key: 'arcade',  exportName: 'startCandySwapGame' },
  paperGlide:  { key: 'arcade',  exportName: 'startPaperGlideGame' },
  acornSling:  { key: 'arcade',  exportName: 'startAcornSlingGame' },
  citrusSlice: { key: 'arcade',  exportName: 'startCitrusSliceGame' },
  cloudHop:    { key: 'arcade',  exportName: 'startCloudHopGame' },
  mouseBoop:   { key: 'arcadeB', exportName: 'startMouseBoopGame' },
  memoryPair:  { key: 'arcadeB', exportName: 'startMemoryPairGame' },
  creekHop:    { key: 'arcadeB', exportName: 'startCreekHopGame' },
  pegDrop:     { key: 'arcadeB', exportName: 'startPegDropGame' },
  teacupChime: { key: 'arcadeB', exportName: 'startTeacupChimeGame' },
  cozyChess:   { key: 'chess',   exportName: 'startCozyChessGame' },
  cozyWordle:  { key: 'brain',   exportName: 'startCozyWordleGame' },
  wordLinks:   { key: 'brain',   exportName: 'startWordLinksGame' },
  honeyHive:   { key: 'brain',   exportName: 'startHoneyHiveGame' },
  codeBrew:    { key: 'brain',   exportName: 'startCodeBrewGame' },
};

const minigameModuleCache = new Map();
const minigameModulePending = new Map();
let minigameLaunchToken = 0;
let minigameLoadingGameId = null;

async function loadMinigameModule(key) {
  if (minigameModuleCache.has(key)) {
    return minigameModuleCache.get(key);
  }
  if (minigameModulePending.has(key)) {
    return minigameModulePending.get(key);
  }
  const loader = (() => {
    switch (key) {
      case 'core':    return import('./minigames.js');
      case 'extra':   return import('./minigames-extra.js');
      case 'new':     return import('./minigames-new.js');
      case 'arcade':  return import('./minigames-arcade.js');
      case 'arcadeB': return import('./minigames-arcade-b.js');
      case 'chess':   return import('./minigames-chess.js');
      case 'brain':   return import('./minigames-brain.js');
      default:        return Promise.reject(new Error(`Unknown minigame module: ${key}`));
    }
  })();
  minigameModulePending.set(key, loader);
  try {
    const mod = await loader;
    minigameModuleCache.set(key, mod);
    return mod;
  } finally {
    minigameModulePending.delete(key);
  }
}

const FORMAT_PREVIEW_SIZES = {
  desktop: { w: 1240, h: 760 },
  ipad:    { w: 1024, h: 768 },
  iphone:  { w: 393,  h: 852 },
};

/* ==========================================================================
   App Runtime State & Controllers
   ========================================================================== */

let state = loadState();
ensureHouseState(state);
ensureRewardsState(state);
ensureRewardsStyles();
ensureCoupleQolState(state);
ensureCoupleQolStyles();
ensureRoomFxState(state);
ensureLivingHomeState(state);

let activeGameHandle = null;
let activeGameNetUnsub = null;
let autoClockTimer = null;
let bathVanityMode = 'vanity_mask';
let lastPetBowlRewardAt = 0;
let latestRoomPresence = { sameRoom: true, partnerRoomId: '' };
let toastTimer = null;
let upgradeSparkleTimer = null;
let syncDebounceTimer = null;
let saveDebounceTimer = null;
let saveFlushBound = false;
let waitingInviteTimer = null;
let lastSfxSliderChimeAt = 0;
let lastPlayedGameId = '';
let lastRenderedRoomSig = '';
const avatarReactionTimers = { you: null, her: null };
const bumpTimers = new WeakMap();
const bumpRafs = new WeakMap();
const reactionRafs = { you: 0, her: 0 };
let cameraFlashTimer = null;
let cameraFlashRaf = 0;
let resizeRafId = 0;
let vvRafId = 0;
let lastKbHeight = -1;
const activeCoinFlights = [];
let coinFlightRafId = 0;
let quipIndex = 0;
let mobileRoomMenuOpen = false;
let mobileInProximity = false;
let duetArcOpen = false;
let studioExtrasOpen = false;
let activeQolModal = null; // null | 'questionJar' | 'calendar' | 'spinner'
let gameHowToOpen = false;
let pendingGameLaunch = null; // { id, coopMeta }
let lastNudgeAt = 0;
let lastDoublePetPopAt = 0;
let wheelSpinning = false;
let wheelTickTimer = null;
let wheelSpinTimer = null;
let iosPillDismissed = isIosPillDismissed();
let liveActivityActive = false;
let homeScreenCoachOpen = false;
let iosDialogBound = false;
let lastPushTokenPayload = null;

function clearWheelTimers() {
  if (wheelTickTimer) {
    clearInterval(wheelTickTimer);
    wheelTickTimer = null;
  }
  if (wheelSpinTimer) {
    clearTimeout(wheelSpinTimer);
    wheelSpinTimer = null;
  }
  wheelSpinning = false;
}

function clearWaitingInviteTimer() {
  if (waitingInviteTimer) {
    clearTimeout(waitingInviteTimer);
    waitingInviteTimer = null;
  }
}

function stopDemandDrivenTickTimer() {
  if (travelTickTimer) {
    clearInterval(travelTickTimer);
    travelTickTimer = null;
  }
}

function runDemandDrivenTick() {
  const now = Date.now();
  const dest = getActiveDestination(state);
  if (!dest && state.travel?.activeDestId) {
    const prevId = state.travel.activeDestId;
    const prevDest = getDestinationConfig(prevId);
    returnHomeFromTravel(state);
    coopCtrl?.setRoom?.(state.activeRoomId);
    persist({ sync: true });
    renderAll();
    showToast(`Your trip to ${prevDest?.shortLabel || 'away'} ended! Welcome back home.`, { icon: 'roomBakery', tone: 'oat', duration: 3000 });
  } else if (dest) {
    const formatted = formatTripCountdown(state.travel?.expiresAt);
    document.querySelectorAll('[data-travel-timer]').forEach((el) => {
      if (el.id === 'trip-bar-timer' || el.classList.contains('trip-bar__timer') || el.classList.contains('travel-live-chip')) {
        el.textContent = formatted;
      }
    });
  }

  const focusActive = Boolean(state.house?.office?.focusTimer?.active);
  if (focusActive) {
    houseFeatures?.tick?.(now);
  }

  const stillNeedTick =
    Boolean(getActiveDestination(state)) ||
    Boolean(state.travel?.activeDestId) ||
    Boolean(state.house?.office?.focusTimer?.active);
  if (!stillNeedTick) {
    stopDemandDrivenTickTimer();
  }
}

function syncDemandDrivenTickTimer() {
  if (typeof document !== 'undefined' && document.hidden) {
    stopDemandDrivenTickTimer();
    return;
  }
  const needsTick =
    Boolean(getActiveDestination(state)) ||
    Boolean(state.travel?.activeDestId) ||
    Boolean(state.house?.office?.focusTimer?.active);
  if (!needsTick) {
    stopDemandDrivenTickTimer();
    return;
  }
  if (!travelTickTimer) {
    travelTickTimer = setInterval(runDemandDrivenTick, 1000);
  }
}

function stopAutoClockTimer() {
  if (autoClockTimer) {
    clearInterval(autoClockTimer);
    autoClockTimer = null;
  }
}

function countUnreadArrivedMail(s = state) {
  const mail = Array.isArray(s?.livingHome?.mail) ? s.livingHome.mail : [];
  const now = Date.now();
  let count = 0;
  for (const item of mail) {
    if (!item || item.openedAt) continue;
    const deliverAt = Number(item.deliverAt || 0);
    if (!deliverAt || deliverAt <= now) {
      count += 1;
    }
  }
  return count;
}

function syncRoomAmbience() {
  try {
    const activeDest = getActiveDestination(state);
    const roomId = activeDest ? 'garden' : (state.activeRoomId || 'bakery');
    const rs = getEffectiveRoomStyle(state, state.activeRoomId || 'bakery');
    const activeWeather = resolveEffectiveRoomWeather(state);
    const baseFx = ensureRoomFxState(state, state.activeRoomId || 'bakery');
    sound.setRoomAmbience?.({
      roomId,
      lighting: state.lighting || 'day',
      weather: activeWeather,
      skyId: rs?.skyId || 'sky_morning',
      roomFx: {
        ...baseFx,
        fireplaceOn: state.house?.living?.fireplaceOn !== false,
      },
    });
  } catch {
    // Ignore ambience errors before audio unlock
  }
}

function syncAutoClockLighting({ skipRender = false } = {}) {
  const now = new Date();
  const prevHour = state.ui.localHour;
  const nextHour = now.getHours();
  state.ui.localHour = nextHour;
  let changed = prevHour !== undefined && Math.floor(Number(prevHour) / 2) !== Math.floor(nextHour / 2);

  if (state.autoLighting === true) {
    const autoMode = resolveAutoLighting(now);
    if (autoMode && autoMode !== state.lighting) {
      state.lighting = autoMode;
      changed = true;
    }
  }

  if (changed && !skipRender) {
    updateScreenAttributes();
    renderTopAwning();
    renderRoom();
    syncRoomAmbience();
    if (state.ui.settingsOpen) renderSettingsPopover();
  }
  return changed;
}

function startAutoClockTimer() {
  if (typeof document !== 'undefined' && document.hidden) {
    stopAutoClockTimer();
    return;
  }
  if (!autoClockTimer) {
    autoClockTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) {
        stopAutoClockTimer();
        return;
      }
      syncAutoClockLighting({ skipRender: false });
    }, 60000);
  }
}

function clearAllAppTimers() {
  clearWheelTimers();
  clearWaitingInviteTimer();
  stopDemandDrivenTickTimer();
  stopAutoClockTimer();
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (upgradeSparkleTimer) {
    clearTimeout(upgradeSparkleTimer);
    upgradeSparkleTimer = null;
  }
  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
  }
  if (saveDebounceTimer) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
  }
  if (cameraFlashTimer) {
    clearTimeout(cameraFlashTimer);
    cameraFlashTimer = null;
  }
  if (cameraFlashRaf) {
    cancelAnimationFrame(cameraFlashRaf);
    cameraFlashRaf = 0;
  }
  if (flightTransitionTimer) {
    clearTimeout(flightTransitionTimer);
    flightTransitionTimer = null;
  }
  if (avatarReactionTimers.you) {
    clearTimeout(avatarReactionTimers.you);
    avatarReactionTimers.you = null;
  }
  if (avatarReactionTimers.her) {
    clearTimeout(avatarReactionTimers.her);
    avatarReactionTimers.her = null;
  }
  if (reactionRafs.you) {
    cancelAnimationFrame(reactionRafs.you);
    reactionRafs.you = 0;
  }
  if (reactionRafs.her) {
    cancelAnimationFrame(reactionRafs.her);
    reactionRafs.her = 0;
  }
  if (coinFlightRafId) {
    cancelAnimationFrame(coinFlightRafId);
    coinFlightRafId = 0;
  }
  while (activeCoinFlights.length > 0) {
    const f = activeCoinFlights.pop();
    f?.token?.remove?.();
  }
  if (dom.flightTransitionOverlay) {
    dom.flightTransitionOverlay.classList.remove('is-flying');
    dom.flightTransitionOverlay.hidden = true;
    dom.flightTransitionOverlay.innerHTML = '';
  }
  if (dom.cameraFlash) {
    dom.cameraFlash.classList.remove('is-flashing');
  }
  if (dom.toastRibbon) {
    dom.toastRibbon.classList.remove('is-visible');
  }
  houseFeatures?.closeAnyOpenModal?.();
}

function flushPendingSave() {
  if (saveDebounceTimer) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
    syncMirroredStateFields();
    saveState(state);
  }
  flushRoomBackup(state);
}

function bindSaveFlushLifecycle() {
  if (saveFlushBound || typeof window === 'undefined') return;
  saveFlushBound = true;
  window.addEventListener('pagehide', flushPendingSave);
  window.addEventListener('beforeunload', flushPendingSave);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        flushPendingSave();
        stopDemandDrivenTickTimer();
        stopAutoClockTimer();
      } else {
        syncDemandDrivenTickTimer();
        if (travelTickTimer) runDemandDrivenTick();
        syncAutoClockLighting({ skipRender: false });
        startAutoClockTimer();
        syncRoomAmbience();
      }
    });
  }
}
const welcomeDraft = {
  step: 1,
  subTab: 'hairs',
  playerName: '',
  partnerName: '',
  roomCode: '',
  invitedRoom: '',
  look: null,
};

let net = null;
let coopCtrl = null;
let petCtrl = null;
let voiceCtrl = null;
let houseFeatures = null;
let photoBoothCtrl = null;
let coupleQoL = null;
let deckFxCtrl = null;
let steamDeckCtrl = null;
let travelTickTimer = null;
let flightTransitionTimer = null;
let earlyReturnArmUntil = 0;
const MAX_ACTIVE_PETS = 5;
let latestVoiceState = { status: 'idle', joined: false, muted: false, partnerInVoice: false, partnerMuted: false, localSpeaking: false, partnerSpeaking: false };
let latestHoldingHands = false;

/* ==========================================================================
   DOM References
   ========================================================================== */

const dom = {
  appShell: document.getElementById('app-shell'),
  studioHeader: document.getElementById('studio-header'),
  viewportHost: document.getElementById('viewport-host'),
  gameFrame: document.getElementById('game-frame'),
  gameScreen: document.getElementById('game-screen'),
  notebookColumn: document.getElementById('notebook-column'),
  topAwning: document.getElementById('top-awning'),
  roomSwitcher: document.getElementById('room-switcher'),
  mobileStudioBtn: document.getElementById('mobile-studio-btn'),
  guidebookBtn: document.getElementById('guidebook-btn'),
  settingsBtn: document.getElementById('settings-btn'),
  settingsPopover: document.getElementById('settings-popover'),
  mutePlaque: document.getElementById('mute-plaque'),
  toastRibbon: document.getElementById('toast-ribbon'),
  coopInviteBanner: document.getElementById('coop-invite-banner'),
  jarPopover: document.getElementById('jar-popover'),
  roomUnlockPopover: document.getElementById('room-unlock-popover'),
  dioramaCamera: document.getElementById('diorama-camera'),
  dioramaStage: document.getElementById('diorama-stage'),
  floatingFx: document.getElementById('floating-fx-layer'),
  dioramaViewport: document.getElementById('diorama-viewport'),
  mobileRoomMenu: document.getElementById('mobile-room-menu'),
  expressionDock: document.getElementById('expression-dock'),
  expressionStampBtn: document.getElementById('expression-stamp-btn'),
  expressionFan: document.getElementById('expression-fan'),
  proximityDuetCloud: document.getElementById('proximity-duet-cloud'),
  floatingChatForm: document.getElementById('floating-chat-form'),
  playOverlay: document.getElementById('play-overlay'),
  drawerSheet: document.getElementById('drawer-sheet'),
  bottomDock: document.getElementById('bottom-dock'),
  qolModalOverlay: document.getElementById('qol-modal-overlay'),
  welcomeOverlay: document.getElementById('welcome-overlay'),
  tourOverlay: document.getElementById('tour-overlay'),
  guidebookOverlay: document.getElementById('guidebook-overlay'),
  celebrationOverlay: document.getElementById('celebration-overlay'),
  iosInstallPill: document.getElementById('ios-install-pill'),
  travelTripBar: document.getElementById('travel-trip-bar'),
  voiceDockControls: document.getElementById('voice-dock-controls'),
  iosDownloadDialog: document.getElementById('ios-download-dialog'),
  iosHomeScreenCoach: document.getElementById('ios-homescreen-coach'),
  fxOverlay: document.getElementById('fx-overlay'),
  flightTransitionOverlay: document.getElementById('flight-transition-overlay'),
  cameraFlash: document.getElementById('camera-flash'),
};

/* ==========================================================================
   Utilities & Persistence
   ========================================================================== */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveGameId(rawId) {
  return MINIGAME_ORDER.includes(rawId) ? rawId : 'durian';
}

function getGameCatalogItem(gameId) {
  const id = resolveGameId(gameId);
  return MINIGAMES_CATALOG.find((g) => g.id === id) || MINIGAMES_CATALOG[0];
}

function getLastPlayedGameId() {
  if (lastPlayedGameId && MINIGAME_ORDER.includes(lastPlayedGameId)) return lastPlayedGameId;
  if (state.ui?.lastPlayedGameId && MINIGAME_ORDER.includes(state.ui.lastPlayedGameId)) {
    return state.ui.lastPlayedGameId;
  }
  const recs = state.minigames?.records || {};
  let bestId = '';
  let bestTs = 0;
  for (const gid of MINIGAME_ORDER) {
    const ts = Number(recs[gid]?.lastPlayedAt || 0);
    if (ts > bestTs) {
      bestTs = ts;
      bestId = gid;
    }
  }
  return bestId || getDailySpotlightGameId(getTodayKey());
}

function getPartnerBestLabel(gameId, partnerName) {
  const rec = getMinigameRecord(state, gameId);
  const myRole = state.activePov === 'her' ? 'her' : 'you';
  const myVal = myRole === 'her' ? Number(rec.herBest || 0) : Number(rec.youBest || 0);
  const otherVal = myRole === 'her' ? Number(rec.youBest || 0) : Number(rec.herBest || 0);
  const myLbl = myRole === 'her' ? rec.herLabel : rec.youLabel;
  const otherLbl = myRole === 'her' ? rec.youLabel : rec.herLabel;
  const myDisp = myVal > 0 ? (myLbl && (gameId === 'durian' || gameId === 'teaMerge') ? `${myVal} (${myLbl})` : String(myVal)) : '--';
  const otherDisp = otherVal > 0 ? (otherLbl && (gameId === 'durian' || gameId === 'teaMerge') ? `${otherVal} (${otherLbl})` : String(otherVal)) : '--';
  const otherName = String(partnerName || getPartnerDisplayName(state, myRole === 'her' ? 'you' : 'her')).slice(0, 10);
  return `You ${myDisp} | ${otherName} ${otherDisp}`;
}

function maybeCelebrateRankUp(res) {
  if (!res?.leveledUp) return;
  const lv = Number(res.newLevel || getCoupleRankInfo(state).level);
  sound.celebrate();
  spawnPetalConfetti(22);
  spawnComicPopWord(`LV.${lv}!`, { tone: 'butter' });
  showToast(`Couple Cozy Rank Up! Reached Lv.${lv}! Claim your bonus in Play.`, {
    icon: 'rankCrown',
    tone: 'butter',
    duration: 3400,
  });
}

function renderHeaderRolePill(compact = false) {
  if (compact) {
    const myRole = (net?.role || state?.activePov) === 'her' ? 'her' : 'you';
    const isHost = myRole === 'you';
    const needsVerify = Boolean(isHost && net?.authRequired);
    if (needsVerify) {
      return `
        <button
          type="button"
          class="hf-role-pill sh-role-pill sh-role-pill--compact hf-role-pill--host sh-role-pill--host"
          data-action="open-role-picker"
          aria-label="Pick your role in this room"
          title="Pick Role"
        >
          ${renderIcon('shieldKey', 13)}
          <span>ROLE</span>
        </button>
      `;
    }
    const roleLabel = isHost ? 'HOST' : 'PTNR';
    const fullLabel = isHost ? 'Host' : 'Partner';
    const displayName = getPartnerDisplayName(state, myRole) || fullLabel;
    return `
      <button
        type="button"
        class="hf-role-pill sh-role-pill sh-role-pill--compact ${isHost ? 'hf-role-pill--host sh-role-pill--host' : 'hf-role-pill--partner sh-role-pill--partner'}"
        data-action="open-room-identity"
        aria-label="Room identity: ${fullLabel} ${escapeHtml(displayName)}. Open identity settings."
        title="${fullLabel}: ${escapeHtml(displayName)}"
      >
        ${renderIcon(isHost ? 'crownKey' : 'heartKey', 13)}
        <span>${roleLabel}</span>
      </button>
    `;
  }
  const raw = houseFeatures ? houseFeatures.renderRolePillHtml(state, net) : renderRolePillHtml(state, net);
  return raw.replace('class="hf-role-pill', 'class="hf-role-pill sh-role-pill');
}

function renderIdentityCardHtml() {
  return houseFeatures ? houseFeatures.renderRoomIdentityCard(state, net) : renderRoomIdentityCard(state, net);
}

function toKebabCase(str) {
  return String(str || '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function applyRoomFxToSvg(svg, roomId) {
  if (!svg || typeof svg.setAttribute !== 'function') return;
  const resolvedRoomId = roomId || state.activeRoomId || 'bakery';
  const fx = ensureRoomFxState(state, resolvedRoomId);
  for (const [k, rawVal] of Object.entries(fx)) {
    const boolVal = Boolean(rawVal);
    svg.setAttribute(`data-fx-${toKebabCase(k)}`, String(boolVal));
    if (typeof svg.querySelectorAll === 'function') {
      svg.querySelectorAll(`[data-fx-target="${k}"]`).forEach((el) => {
        el.classList.toggle('is-fx-open', boolVal);
        el.setAttribute('data-fx-state', boolVal ? 'open' : 'closed');
      });
      svg.querySelectorAll(`[data-action="toggle-room-fx"][data-fx-key="${k}"]`).forEach((btn) => {
        btn.setAttribute('aria-pressed', String(boolVal));
      });
    }
  }
  if (resolvedRoomId === 'living') {
    svg.setAttribute('data-fx-fireplace-on', String(Boolean(state.house?.living?.fireplaceOn)));
  }
  if (resolvedRoomId === 'bath') {
    svg.setAttribute('data-fx-candles-on', String(Boolean(state.house?.bath?.candlesOn)));
  }
}

function getRoomRenderSignature(renderState) {
  const s = renderState || state;
  const dest = getActiveDestination(s);
  const rs = s?.roomStyle || getEffectiveRoomStyle(s);
  const roomId = s?.activeRoomId || 'bakery';
  const preview = s?.ui?.preview;
  const spotTiers = (getActiveRoomSpots(s) || []).map((sp) => {
    const entry = s?.spots?.[sp.id];
    const hasPrepared = entry && Object.prototype.hasOwnProperty.call(entry, 'isPreview');
    const effTier = hasPrepared
      ? Number(entry.activeTier ?? entry.tier ?? 0)
      : getEffectiveSpotTier(s, sp.id);
    const isPrev = hasPrepared
      ? Boolean(entry.isPreview)
      : Boolean(preview?.type === 'decor' && preview.spotId === sp.id);
    return `${sp.id}:${effTier}:${isPrev ? 1 : 0}`;
  }).join(',');
  const av = s?.avatars || {};
  const lookSig = (l) => (l ? `${l.style || ''}|${l.skin || ''}|${l.hairColor || ''}|${l.hair || ''}|${l.face || ''}|${l.outfit || ''}|${l.hat || ''}|${l.prop || ''}` : '');
  const pets = s?.pets || {};
  const activePets = Array.isArray(pets.activeIds) && pets.activeIds.length
    ? [...pets.activeIds].sort()
    : [pets.activeId || 'pet_cat'];
  const petAccSig = activePets.map((id) => `${id}:${pets.accessories?.[id] || ''}:${pets.names?.[id] || ''}`).join(',');
  const plushSig = roomId === 'loft' && Array.isArray(s?.ownedPlushies)
    ? [...s.ownedPlushies].sort().join(',')
    : '';
  const cg = s?.counterGift || {};
  const house = s?.house || {};
  let houseSig = '';
  if (!dest) {
    const bouquet = house.garden?.bouquets?.[roomId] || '';
    const stableKeys = (o) => JSON.stringify(Object.keys(o || {}).sort().map((k) => [k, o[k]]));
    if (roomId === 'living') {
      houseSig = `liv:${Boolean(house.living?.fireplaceOn)}:${house.living?.blanketColor || ''}:${bouquet}`;
    } else if (roomId === 'office') {
      const dy = house.office?.desks?.you || {};
      const dh = house.office?.desks?.her || {};
      const ft = house.office?.focusTimer || {};
      houseSig = `off:${stableKeys(dy)}:${stableKeys(dh)}:${Boolean(ft.active)}:${ft.mode || 'focus'}:${bouquet}`;
    } else if (roomId === 'garden') {
      const plots = Array.isArray(house.garden?.plots)
        ? house.garden.plots.map((p) => `${p.id}:${p.seedId || ''}:${p.stage || 0}`).join('|')
        : '';
      houseSig = `gar:${plots}:${bouquet}`;
    } else if (roomId === 'kitchen') {
      const dish = house.kitchen?.counterDish;
      const dishSig = dish ? `${dish.id || ''}:${dish.recipeId || ''}:${dish.servingsLeft || 0}` : '';
      const notesLen = Array.isArray(house.kitchen?.fridgeNotes) ? house.kitchen.fridgeNotes.length : 0;
      const notesSig = Array.isArray(house.kitchen?.fridgeNotes)
        ? house.kitchen.fridgeNotes.map((n) => `${n.id}:${n.color}:${n.done ? 1 : 0}`).join(',')
        : '';
      houseSig = `kit:${dishSig}:${notesLen}:${notesSig}:${bouquet}`;
    } else if (roomId === 'bath') {
      const b = house.bath || {};
      houseSig = `bat:${b.activeBombId || ''}:${Boolean(b.candlesOn)}:${b.rubberDuckColor || ''}:${bouquet}`;
    } else {
      houseSig = `rm:${bouquet}`;
    }
  }
  const activeWeather = resolveEffectiveRoomWeather(s);
  const rawHour = Number.isFinite(Number(s?.ui?.localHour)) ? Number(s.ui.localHour) : (new Date()).getHours();
  const hourBucket = Math.floor((((rawHour % 24) + 24) % 24) / 2);
  const lh = s?.livingHome || {};
  const nowTs = Date.now();
  const unreadMailCount = countUnreadArrivedMail(s);
  const loftBedMadeDate = lh.loft?.bedMadeDate || '';
  const loftSleepSig = `${Boolean(lh.loft?.sleeping?.you)}:${Boolean(lh.loft?.sleeping?.her)}`;
  const loftWakeupSig = `${Boolean(String(lh.loft?.wakeupNotes?.you || '').trim())}:${Boolean(String(lh.loft?.wakeupNotes?.her || '').trim())}`;
  const rawCanvas = typeof lh.office?.canvasPixels === 'string' ? lh.office.canvasPixels : '';
  let canvasHash = 0;
  if (roomId === 'office' && rawCanvas) {
    for (let ci = 0; ci < rawCanvas.length; ci += 1) {
      canvasHash = ((canvasHash << 5) - canvasHash + rawCanvas.charCodeAt(ci)) | 0;
    }
  }
  const canvasSig = roomId === 'office' ? `${rawCanvas.length}:${canvasHash}` : '';
  const plates = lh.kitchen?.tablePlates || {};
  const platesSig = roomId === 'kitchen'
    ? `${plates.dishId || ''}:${Math.max(0, Number(plates.servingsLeft || 0))}`
    : '';
  const bowlFoodTier = Math.round(Math.max(0, Math.min(100, Number(lh.pets?.bowlFood ?? 100))) / 25);
  const bowlWaterTier = Math.round(Math.max(0, Math.min(100, Number(lh.pets?.bowlWater ?? 100))) / 25);
  const bowlSig = roomId === 'bakery' ? `${bowlFoodTier}:${bowlWaterTier}` : '';
  const pinnedSig = Array.isArray(lh.polaroids?.pinnedIds) ? lh.polaroids.pinnedIds.join(',') : '';
  const activeDrinkKind = (who) => {
    const d = lh.bakery?.carriedDrink?.[who];
    if (!d || !d.kind) return '';
    return Number(d.expiresAt || 0) > nowTs ? String(d.kind) : '';
  };
  const carriedDrinkSig = `${activeDrinkKind('you')}:${activeDrinkKind('her')}`;

  return JSON.stringify([
    roomId,
    s?.lighting,
    activeWeather,
    hourBucket,
    dest?.id || '',
    Boolean(dest),
    rs?.wallId,
    rs?.floorId,
    rs?.skyId,
    spotTiers,
    s?.ui?.activeDrawer === 'decor',
    s?.ui?.decorSubTab || 'spots',
    s?.ui?.decorFilter || 'all',
    s?.ui?.justUpgradedSpot || '',
    lookSig(av.you),
    s?.playerName || s?.youName || '',
    lookSig(av.her),
    s?.partnerName || '',
    petAccSig,
    plushSig,
    Boolean(cg.wrapped),
    Boolean(cg.opened),
    cg.itemId || '',
    cg.kind || '',
    cg.ribbonTone || '',
    Number(cg.tapStage || 0),
    s?.partnerTrace?.treatId || '',
    Boolean(s?.partnerTrace?.unread),
    s?.jukebox?.activeTrackId || s?.activeTrackId || '',
    Boolean(s?.questionJar?.answers?.you),
    Boolean(s?.questionJar?.answers?.her),
    s?.calendar?.startDate || '',
    s?.calendar?.anniversaryDate || '',
    houseSig,
    unreadMailCount,
    loftBedMadeDate,
    loftSleepSig,
    loftWakeupSig,
    canvasSig,
    platesSig,
    bowlSig,
    pinnedSig,
    carriedDrinkSig,
  ]);
}

function computeRoomVisualKey(s) {
  return getRoomRenderSignature(s);
}

function switchRoom(roomId, { skipEarlyReturnGuard = false, silent = false } = {}) {
  if (!roomId || !ALL_HOUSE_ROOM_IDS.includes(roomId)) return false;
  if (!isRoomUnlocked(state, roomId)) return false;
  mobileRoomMenuOpen = false;
  renderMobileRoomMenu();
  const activeDest = getActiveDestination(state);
  const wasTraveling = Boolean(activeDest);
  if (!wasTraveling && state.activeRoomId === roomId) return true;
  const remainingMs = wasTraveling ? Math.max(0, Number(state.travel?.expiresAt || 0) - Date.now()) : 0;
  if (wasTraveling && !skipEarlyReturnGuard && remainingMs > 60000 && Date.now() > earlyReturnArmUntil) {
    earlyReturnArmUntil = Date.now() + 5000;
    sound.woodClick();
    showToast(`Tap again to leave ${activeDest.shortLabel} early (${formatTripCountdown(state.travel?.expiresAt)} left)`, { icon: 'plane', tone: 'butter', duration: 2800 });
    return false;
  }
  earlyReturnArmUntil = 0;
  sound.paper();
  clearWheelTimers();
  if (wasTraveling) returnHomeFromTravel(state);
  state.activeRoomId = roomId;
  state.activeSceneSpotId = getRoomConfig(roomId).defaultSceneSpotId;
  state.ui.decorFilter = 'all';
  state.ui.preview = null;
  state.ui.roomUnlockModal = null;
  coopCtrl?.setRoom?.(roomId);
  coopCtrl?.invalidateProjection?.();
  persist({ sync: true, immediate: true });
  syncDemandDrivenTickTimer();
  syncRoomAmbience();
  voiceCtrl?.setSpatialContext?.(latestRoomPresence);
  renderAll();
  return true;
}

function syncMirroredStateFields() {
  state.partnerBotEnabled = Boolean(state.botEnabled);
  if (!state.pets || typeof state.pets !== 'object') {
    state.pets = {
      activeId: state.activePetId || 'pet_cat',
      owned: [...(state.ownedPets || ['pet_cat'])],
      names: { ...(state.petNames || {}) },
      accessories: { ...(state.petAccessories || {}) },
    };
  } else {
    state.activePetId = state.pets.activeId;
    state.ownedPets = [...state.pets.owned];
    state.petNames = { ...state.pets.names };
    state.petAccessories = { ...state.pets.accessories };
  }
  ensureHouseState(state);
  ensureLivingHomeState(state);
  ensureRewardsState(state);
  state.activeTrackId = state.jukebox.activeTrackId;
  state.ownedTracks = [...state.jukebox.unlockedTracks];
}

let lastSyncedCinemaPlaying = null;

function syncCinemaPowerState() {
  const isCinemaPlaying = Boolean(
    state.house?.living?.tv?.playing &&
    state.activeRoomId === 'living' &&
    !getActiveDestination(state)
  );
  if (lastSyncedCinemaPlaying !== isCinemaPlaying) {
    lastSyncedCinemaPlaying = isCinemaPlaying;
    powerGovernor?.setCinemaPlaying?.(isCinemaPlaying);
  }
}

function persist({ sync = false, immediate = false } = {}) {
  syncMirroredStateFields();
  syncCinemaPowerState();
  if (immediate) {
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
    }
    saveState(state);
  } else {
    if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
    saveDebounceTimer = setTimeout(() => {
      saveDebounceTimer = null;
      syncMirroredStateFields();
      saveState(state);
    }, 220);
  }
  if (sync) {
    broadcastStateSync();
  }
  syncNativeSnapshot(state, { jar: getDreamJarStatus(state) });
}

function broadcastStateSync() {
  if (!net) return;
  if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => {
    syncDebounceTimer = null;
    try {
      net.sendStateSync(extractSyncSnapshot(state));
    } catch {
      // Ignore transient network errors
    }
  }, 60);
}

function showToast(message, { icon = 'sparkle', tone = 'default', duration = 2600 } = {}) {
  if (toastTimer) clearTimeout(toastTimer);
  const toneClass = tone !== 'default' ? ` toast-ribbon__card--${tone}` : '';
  dom.toastRibbon.innerHTML = `
    <div class="toast-ribbon__card${toneClass}">
      <span class="icon-wrap">${renderIcon(icon, 16)}</span>
      <span>${escapeHtml(message)}</span>
    </div>
  `;
  dom.toastRibbon.classList.add('is-visible');
  toastTimer = setTimeout(() => {
    dom.toastRibbon.classList.remove('is-visible');
  }, duration);
}

function bumpElement(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  const prevTimer = bumpTimers.get(el);
  if (prevTimer) clearTimeout(prevTimer);
  const prevRaf = bumpRafs.get(el);
  if (prevRaf) cancelAnimationFrame(prevRaf);
  el.classList.remove('is-bump');
  const nextRaf = requestAnimationFrame(() => {
    bumpRafs.delete(el);
    if (!el.isConnected) return;
    el.classList.add('is-bump');
  });
  bumpRafs.set(el, nextRaf);
  const nextTimer = setTimeout(() => {
    el.classList.remove('is-bump');
    bumpTimers.delete(el);
  }, 420);
  bumpTimers.set(el, nextTimer);
}

function triggerCameraFlash() {
  if (cameraFlashTimer) clearTimeout(cameraFlashTimer);
  if (cameraFlashRaf) cancelAnimationFrame(cameraFlashRaf);
  dom.cameraFlash.classList.remove('is-flashing');
  cameraFlashRaf = requestAnimationFrame(() => {
    cameraFlashRaf = 0;
    dom.cameraFlash.classList.add('is-flashing');
  });
  cameraFlashTimer = setTimeout(() => {
    dom.cameraFlash.classList.remove('is-flashing');
    cameraFlashTimer = null;
  }, 480);
}

function triggerSelfiePolaroid(roomId, title = 'Couple Selfie!', { openModal = false } = {}) {
  triggerCameraFlash();
  sound.chime(6);
  const photoNum = (state.scrapbook?.length || 0) + 1;
  const resolvedRoom = roomId || state.activeRoomId || 'bakery';
  const dest = isDestinationId(resolvedRoom) ? getDestinationConfig(resolvedRoom) : null;
  const defaultSpot = dest
    ? dest.id
    : (getRoomConfig(resolvedRoom)?.defaultSceneSpotId || 'spot_lounge');
  const polaroid = {
    id: `pol_selfie_${Date.now()}`,
    roomId: resolvedRoom,
    spotId: defaultSpot,
    tier: dest ? 0 : getEffectiveSpotTier(state, defaultSpot),
    title,
    caption: dest ? `Sweet memory in ${dest.name}` : 'Smiling together in our Second Home',
    dateLabel: `Memory #${photoNum}`,
    lighting: state.lighting,
  };
  if (Array.isArray(state.scrapbook)) {
    state.scrapbook.unshift(polaroid);
    if (state.scrapbook.length > 36) state.scrapbook = state.scrapbook.slice(0, 36);
  }
  if (dest && state.travel) {
    state.travel.photoCount = Number(state.travel.photoCount || 0) + 1;
    state.travel.updatedAt = Date.now();
  }
  if (openModal) {
    state.ui.polaroidModal = { polaroid, isNewMilestone: true };
  }
  persist({ sync: true });
  if (openModal) {
    renderCelebrationOverlay();
    syncScenePauseState();
  } else {
    showToast('Saved a Couple Selfie to your Scrapbook!', { icon: 'selfie', tone: 'rose', duration: 2600 });
  }
  return polaroid;
}

function playFlightBoardingTransition(dest) {
  const el = dom.flightTransitionOverlay;
  if (!el || !dest) return;
  const reduced =
    (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) ||
    document.documentElement.classList.contains('is-reduced-motion') ||
    document.documentElement.dataset.powerMode === 'cool';
  if (reduced) return;
  if (flightTransitionTimer) {
    clearTimeout(flightTransitionTimer);
    flightTransitionTimer = null;
  }
  el.innerHTML = `
    <div class="flight-transition__card" style="--dest-tint:${escapeHtml(dest.themeColor || '#CFE9FF')}">
      <div class="flight-transition__plane">${renderIcon('plane', 34)}</div>
      <div class="flight-transition__route">
        <span>HOME</span>
        <span class="flight-transition__dots"></span>
        <span>${escapeHtml(dest.airportCode || 'SKY')}</span>
      </div>
      <div class="flight-transition__meta">
        <span>${escapeHtml(dest.flightNo || 'SH-204')}</span>
        <span>Gate ${escapeHtml(dest.gate || 'A1')}</span>
        <span>Seats 1A &amp; 1B</span>
      </div>
      <div class="flight-transition__stamp">BOARDING ${escapeHtml((dest.shortLabel || dest.name).toUpperCase())}</div>
    </div>
  `;
  el.hidden = false;
  el.classList.remove('is-flying');
  void el.offsetWidth;
  el.classList.add('is-flying');
  flightTransitionTimer = setTimeout(() => {
    el.classList.remove('is-flying');
    el.hidden = true;
    el.innerHTML = '';
    flightTransitionTimer = null;
  }, 1350);
}

function renderBarcodeSvg(code = 'SH204') {
  const seed = String(code || 'SH').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const bars = [];
  let x = 2;
  for (let i = 0; i < 18; i += 1) {
    const w = ((seed + i * 7) % 3) + 1;
    if (i % 2 === 0 || w === 3) {
      bars.push(`<rect x="${x}" y="2" width="${w}" height="18" rx="0.4" fill="#3B2820"/>`);
    }
    x += w + 1.8;
    if (x > 64) break;
  }
  return `<svg class="boarding-barcode" viewBox="0 0 68 22" width="68" height="22" aria-hidden="true">${bars.join('')}</svg>`;
}

function destroyActiveGame() {
  minigameLaunchToken += 1;
  minigameLoadingGameId = null;
  if (activeGameNetUnsub) {
    try {
      activeGameNetUnsub();
    } catch {
      // Ignore unsub errors
    }
    activeGameNetUnsub = null;
  }
  if (activeGameHandle) {
    try {
      activeGameHandle.destroy?.();
    } catch {
      // Ignore cleanup errors
    }
    activeGameHandle = null;
  }
  state.ui.activeGameCoop = null;
  syncScenePauseState();
  renderIosInstallPill();
}

function isPlayingMinigameNow() {
  return state.ui.activeDrawer === 'play' && state.ui.playPhase === 'playing' && (Boolean(activeGameHandle) || Boolean(minigameLoadingGameId));
}

/* ==========================================================================
   Tri-Format Responsive Shell & iOS VisualViewport Keyboard Lift
   ========================================================================== */

function computeResolvedView(formatPref) {
  if (formatPref === 'desktop' || formatPref === 'steamdeck') return 'desktop';
  if (formatPref === 'ipad') return 'ipad-landscape';
  if (formatPref === 'iphone') return 'iphone';
  const w = (typeof window !== 'undefined' && window.innerWidth) || 1280;
  const h = (typeof window !== 'undefined' && window.innerHeight) || 720;
  const isPortrait = h > w;
  if (Math.min(w, h) <= 500) return isPortrait ? 'iphone' : 'iphone-landscape';
  if (w >= 768 && isPortrait) return 'ipad-portrait';
  if (w >= 1180 && !isPortrait) return 'desktop';
  return 'ipad-landscape';
}

function isPhoneView(view) {
  return view === 'iphone' || view === 'iphone-landscape';
}

function isSplitStageView(view) {
  return view === 'desktop' || view === 'ipad-landscape';
}

function updatePreviewScale(formatPref) {
  const root = document.documentElement;
  const w = window.innerWidth;
  if (dom.viewportHost) {
    dom.viewportHost.scrollTop = 0;
    dom.viewportHost.scrollLeft = 0;
  }
  if (formatPref === 'auto' || (formatPref === 'iphone' && w <= 767)) {
    root.style.setProperty('--preview-scale', '1');
    return;
  }
  const target = FORMAT_PREVIEW_SIZES[formatPref];
  if (!target || !dom.viewportHost) {
    root.style.setProperty('--preview-scale', '1');
    return;
  }
  const rect = dom.viewportHost.getBoundingClientRect();
  const availW = Math.max(240, rect.width - 20);
  const availH = Math.max(240, rect.height - 76);
  const scale = Math.min(1, availW / target.w, availH / target.h);
  root.style.setProperty('--preview-scale', scale.toFixed(4));
}

function applyResponsiveFormat({ fromUserSwitch = false } = {}) {
  const pref = FORMAT_MODES.includes(state.formatPref) ? state.formatPref : 'auto';
  const view = computeResolvedView(pref);
  const root = document.documentElement;
  const prevView = root.dataset.view;
  const viewChanged = prevView !== view;

  if (viewChanged && dom.notebookColumn) {
    dom.notebookColumn.classList.add('is-view-switching');
  }

  root.dataset.format = pref;
  root.dataset.view = view;
  root.dataset.platform = (isSteamDeckMode() || pref === 'steamdeck')
    ? 'steamdeck'
    : (isNativeIosApp() ? 'ios' : 'web');
  root.dataset.drawerOpen = String(Boolean(state.ui.activeDrawer && !state.ui.sketchbookCollapsed));

  // Start with the sketchbook collapsed on Desktop and iPad Landscape so the sunlit room is unobstructed.
  if (isSplitStageView(view) && !state.ui.activeDrawer && !state.ui.sketchbookCollapsed) {
    state.ui.sketchbookCollapsed = true;
    root.dataset.drawerOpen = 'false';
  }

  if (fromUserSwitch || viewChanged) {
    if (!isPhoneView(view)) {
      mobileRoomMenuOpen = false;
    }
    renderStudioHeader();
    renderTopAwning();
    renderMobileRoomMenu();
    renderBottomDock();
    renderIosInstallPill();
    if (!isPlayingMinigameNow()) {
      renderDrawerSheet();
      renderPlayOverlay();
    }
    coopCtrl?.syncRoomDom?.();
  } else if (dom.notebookColumn) {
    const collapsed = isSplitStageView(view) && Boolean(state.ui.sketchbookCollapsed || !state.ui.activeDrawer);
    dom.notebookColumn.classList.toggle('is-collapsed', collapsed);
    dom.gameScreen?.classList.toggle('is-sketchbook-collapsed', collapsed);
  }

  if (viewChanged && dom.notebookColumn) {
    void dom.notebookColumn.offsetWidth;
  }

  // Never unmount an active mini-game canvas when switching formats!
  updatePreviewScale(pref);
  coopCtrl?.invalidateProjection?.();
  window.dispatchEvent(new CustomEvent('secondhome:layout-change'));
  requestAnimationFrame(() => {
    if (viewChanged && dom.notebookColumn) {
      dom.notebookColumn.classList.remove('is-view-switching');
    }
    updatePreviewScale(pref);
    coopCtrl?.invalidateProjection?.();
    window.dispatchEvent(new CustomEvent('secondhome:layout-change'));
  });
}

function setupViewportListeners() {
  bindSaveFlushLifecycle();
  window.addEventListener('resize', () => {
    applyResponsiveFormat({ fromUserSwitch: false });
    if (resizeRafId) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = 0;
      applyResponsiveFormat({ fromUserSwitch: false });
      coopCtrl?.invalidateProjection?.();
    });
  }, { passive: true });

  if (window.visualViewport) {
    const syncKeyboardLift = () => {
      if (vvRafId) return;
      vvRafId = requestAnimationFrame(() => {
        vvRafId = 0;
        const vv = window.visualViewport;
        if (!vv) return;
        const kbHeight = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
        if (kbHeight !== lastKbHeight) {
          lastKbHeight = kbHeight;
          document.documentElement.style.setProperty('--kb-offset', `${kbHeight}px`);
          document.documentElement.dataset.kbOpen = kbHeight > 80 ? 'true' : 'false';
          coopCtrl?.invalidateProjection?.();
        }
      });
    };
    window.visualViewport.addEventListener('resize', syncKeyboardLift, { passive: true });
    window.visualViewport.addEventListener('scroll', syncKeyboardLift, { passive: true });
  }
}

/* ==========================================================================
   Render State Adapter (Room, Swatches, Avatars, Pets & Previews)
   ========================================================================== */

function buildRenderState() {
  const effectiveSpots = {};
  for (const spot of ROOM_SPOTS) {
    const base = state.spots[spot.id] || { unlockedTier: 0, activeTier: 0, tier: 0 };
    const effectiveTier = getEffectiveSpotTier(state, spot.id);
    effectiveSpots[spot.id] = {
      ...base,
      activeTier: effectiveTier,
      tier: effectiveTier,
      isPreview: state.ui.preview?.type === 'decor' && state.ui.preview.spotId === spot.id,
    };
  }

  const roomStyle = getEffectiveRoomStyle(state, state.activeRoomId);
  const effectivePet = getEffectivePetState(state);
  const liveActors = coopCtrl?.getActors?.();
  const liveAvatarPos = liveActors
    ? {
        you: {
          x: liveActors.you.x,
          y: liveActors.you.y,
          facing: liveActors.you.facing < 0 ? 'left' : 'right',
          moving: Boolean(liveActors.you.moving),
          pose: liveActors.you.pose || 'idle',
          activityPose: liveActors.you.activityPose || null,
          seatId: liveActors.you.seatId || null,
          seatSlot: Number.isInteger(liveActors.you.seatSlot) ? liveActors.you.seatSlot : null,
          seatDepthY: Number.isFinite(liveActors.you.seatDepthY) ? liveActors.you.seatDepthY : null,
          seatScale: Number.isFinite(liveActors.you.seatScale) ? liveActors.you.seatScale : null,
        },
        her: {
          x: liveActors.her.x,
          y: liveActors.her.y,
          facing: liveActors.her.facing < 0 ? 'left' : 'right',
          moving: Boolean(liveActors.her.moving),
          pose: liveActors.her.pose || 'idle',
          activityPose: liveActors.her.activityPose || null,
          seatId: liveActors.her.seatId || null,
          seatSlot: Number.isInteger(liveActors.her.seatSlot) ? liveActors.her.seatSlot : null,
          seatDepthY: Number.isFinite(liveActors.her.seatDepthY) ? liveActors.her.seatDepthY : null,
          seatScale: Number.isFinite(liveActors.her.seatScale) ? liveActors.her.seatScale : null,
        },
      }
    : undefined;

  return {
    ...state,
    activeRoomId: state.activeRoomId,
    roomId: state.activeRoomId,
    activeDuoSpot: state.activeSceneSpotId,
    avatarPos: liveAvatarPos || state.avatarPos,
    coopPositions: liveAvatarPos || state.coopPositions,
    roomStyle,
    roomStyles: {
      ...state.roomStyles,
      [state.activeRoomId]: roomStyle,
    },
    roomBackgrounds: {
      [state.activeRoomId]: {
        wall: roomStyle.wallId,
        wallpaper: roomStyle.wallId,
        wallId: roomStyle.wallId,
        floor: roomStyle.floorId,
        flooring: roomStyle.floorId,
        floorId: roomStyle.floorId,
        sky: roomStyle.skyId,
        skyView: roomStyle.skyId,
        skyId: roomStyle.skyId,
      },
    },
    wallId: roomStyle.wallId,
    wallpaperId: roomStyle.wallId,
    wallpaper: roomStyle.wallId,
    floorId: roomStyle.floorId,
    flooringId: roomStyle.floorId,
    flooring: roomStyle.floorId,
    skyId: roomStyle.skyId,
    skyViewId: roomStyle.skyId,
    skyView: roomStyle.skyId,
    spots: effectiveSpots,
    avatars: {
      you: getEffectiveLook(state, 'you'),
      her: getEffectiveLook(state, 'her'),
    },
    pets: {
      ...state.pets,
      activeId: effectivePet.petId,
      accessories: {
        ...state.pets.accessories,
        [effectivePet.petId]: effectivePet.accessoryId,
      },
    },
    expressions: {
      you: state.ui.avatarReactions.you.expression || 'idle',
      her: state.ui.avatarReactions.her.expression || 'idle',
    },
    speech: {
      you: state.ui.avatarReactions.you.speechText || '',
      her: state.ui.avatarReactions.her.speechText || '',
    },
    ui: {
      ...state.ui,
      activeDrawer: state.ui.activeDrawer,
      duoSpotId: state.activeSceneSpotId,
      highlightSpotId: state.ui.preview?.type === 'decor' ? state.ui.preview.spotId : null,
      selectedSpotId: state.ui.selectedSpotId || (state.ui.decorFilter !== 'all' ? state.ui.decorFilter : null),
    },
  };
}

function updateScreenAttributes() {
  dom.gameScreen.dataset.lighting = state.lighting;
  document.documentElement.dataset.drawerOpen = String(Boolean(state.ui.activeDrawer && !state.ui.sketchbookCollapsed));

  let camera = 'room';
  if (state.ui.activeDrawer === 'decor') {
    const focusSpotId =
      state.ui.preview?.type === 'decor'
        ? state.ui.preview.spotId
        : state.ui.decorFilter !== 'all'
          ? state.ui.decorFilter
          : null;
    if (focusSpotId) {
      const spot = getSpotConfig(focusSpotId);
      camera = spot.cameraFocus === 'lower' ? 'decor-lower' : 'decor-upper';
    } else {
      camera = 'decor';
    }
  } else if (state.ui.activeDrawer === 'closet') {
    const sceneSpot = getSpotConfig(state.activeSceneSpotId);
    camera = sceneSpot.cameraFocus === 'lower' ? 'closet-lower' : 'closet';
  } else if (state.ui.activeDrawer === 'rewards' || state.ui.activeDrawer === 'pets' || state.ui.activeDrawer === 'coop') {
    camera = 'notes';
  }
  dom.gameScreen.dataset.camera = camera;
}

/* ==========================================================================
   Render: Top Cozy Studio Bar (#studio-header)
   ========================================================================== */

function renderStudioHeader() {
  const isDevMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1';
  document.documentElement.dataset.devBar = String(isDevMode);
  if (!dom.studioHeader) return;
  if (!isDevMode) {
    dom.studioHeader.hidden = true;
    dom.studioHeader.classList.remove('is-mobile-open');
    return;
  }
  dom.studioHeader.hidden = false;
  const stepNum = (state.demoScenarioIndex % 4) + 1;
  const stepHint = DEMO_SCENARIO_LABELS[state.demoScenarioIndex % 4];
  const partnerName = state.partnerName || 'Maya';
  const partnerOnline = Boolean(state.ui.netStatus.partnerOnline);
  const botActive = Boolean(state.botEnabled) && !partnerOnline;

  dom.studioHeader.classList.toggle('is-mobile-open', Boolean(state.ui.mobileStudioOpen));
  if (dom.mobileStudioBtn) {
    dom.mobileStudioBtn.setAttribute('aria-expanded', String(Boolean(state.ui.mobileStudioOpen)));
    dom.mobileStudioBtn.innerHTML = renderIcon('users', 18);
  }

  const presenceDotClass = partnerOnline ? 'is-online' : botActive ? 'is-bot' : '';
  const presenceLabel = partnerOnline ? 'Partner Live' : botActive ? 'Bot Cozy' : 'Solo';

  const roomCodeWidget = state.ui.roomCodeEditing
    ? `
      <form id="room-code-form" class="room-code-form">
        <input
          id="room-code-input"
          class="room-code-input"
          type="text"
          maxlength="8"
          value="${escapeHtml(state.roomCode)}"
          placeholder="CODE"
          aria-label="Enter 6-character partner room code"
        >
        <button type="submit" class="studio-pill-btn studio-pill-btn--matcha">Join</button>
        <button type="button" class="studio-pill-btn" data-action="cancel-room-code">Cancel</button>
      </form>
    `
    : `
      <button
        type="button"
        class="room-code-pill tabular"
        data-action="edit-room-code"
        title="Click to enter or change a partner 6-character room code (${presenceLabel})"
      >
        <span class="presence-dot ${presenceDotClass}" aria-hidden="true"></span>
        <span>Room: ${escapeHtml(state.roomCode)}</span>
      </button>
    `;

  const formatButtons = [
    { id: 'auto',    label: 'Auto',   icon: 'sparkle' },
    { id: 'desktop', label: 'Mac/PC', icon: 'desktop' },
    { id: 'ipad',    label: 'iPad',   icon: 'tablet' },
    { id: 'iphone',  label: 'iPhone', icon: 'phone' },
  ];

  dom.studioHeader.innerHTML = `
    <span class="studio-brand">
      <span class="icon-wrap">${renderIcon('keybowl', 16)}</span>
      <span>Second Home</span>
    </span>
    ${renderHeaderRolePill(false)}
    ${roomCodeWidget}
    <button
      type="button"
      class="studio-pill-btn studio-pill-btn--rose"
      data-action="invite-partner"
      title="Copy or share partner invite link"
    >
      <span class="icon-wrap">${renderIcon('link', 13)}</span>
      <span>Invite</span>
    </button>
    <button
      type="button"
      class="studio-pill-btn studio-pill-btn--matcha studio-split-btn"
      data-action="open-split-tab"
      title="Open a second window in 1 click to test live 2-player co-op"
    >
      <span class="icon-wrap">${renderIcon('users', 13)}</span>
      <span>2nd Window</span>
    </button>
    <button
      type="button"
      class="studio-pill-btn ${studioExtrasOpen ? 'studio-pill-btn--butter' : ''}"
      data-action="toggle-studio-extras"
      aria-expanded="${Boolean(studioExtrasOpen)}"
      title="Device Format and Playtest Controls"
    >
      <span class="icon-wrap">${renderIcon('sparkle', 13)}</span>
      <span>Studio</span>
    </button>
    ${!isNativeIosApp() && !isStandalonePwa() ? `
      <button
        type="button"
        class="studio-pill-btn studio-pill-btn--sky studio-ios-btn"
        data-action="open-homescreen-coach"
        title="Add Second Home to your iPhone or iPad Home Screen"
      >
        <span class="icon-wrap">${renderIcon('shareIos', 13)}</span>
        <span>Home Screen</span>
      </button>
    ` : ''}
    ${studioExtrasOpen ? `
      <div class="studio-extra-popover" role="group" aria-label="Format and Playtest Controls">
        <div class="segmented-switch format-switcher-group" role="group" aria-label="Viewport Format Switcher">
          ${formatButtons.map((f) => `
            <button
              type="button"
              class="segmented-switch__opt ${state.formatPref === f.id ? 'is-active' : ''}"
              data-action="set-format"
              data-format-opt="${f.id}"
              aria-pressed="${state.formatPref === f.id}"
            >
              ${renderIcon(f.icon, 12)}
              <span>${f.label}</span>
            </button>
          `).join('')}
        </div>
        <button
          type="button"
          class="studio-pill-btn ${state.botEnabled ? 'is-active' : ''}"
          data-action="toggle-bot"
          aria-pressed="${Boolean(state.botEnabled)}"
        >Bot: ${state.botEnabled ? 'On' : 'Off'}</button>
        <button
          type="button"
          class="studio-pill-btn studio-pill-btn--terracotta"
          data-action="simulate-visit"
          title="Next partner visit scenario: ${escapeHtml(stepHint)}"
        >
          ${renderIcon('heart', 12)}
          <span>Simulate ${stepNum}/4</span>
        </button>
        <div class="segmented-switch" role="group" aria-label="Switch Partner POV">
          <button
            type="button"
            class="segmented-switch__opt ${state.activePov === 'you' ? 'is-active' : ''}"
            data-action="set-pov"
            data-pov="you"
          >${escapeHtml(getPartnerDisplayName(state, 'you'))}</button>
          <button
            type="button"
            class="segmented-switch__opt ${state.activePov === 'her' ? 'is-active' : ''}"
            data-action="set-pov"
            data-pov="her"
          >${escapeHtml(partnerName)}</button>
        </div>
        <button type="button" class="studio-pill-btn studio-pill-btn--sky" data-action="open-role-picker">
          ${renderIcon('switchRole', 12)}
          <span>Swap Seats</span>
        </button>
        <button type="button" class="studio-pill-btn studio-pill-btn--butter tabular" data-action="add-demo-coins">
          ${renderIcon('coin', 13)}
          <span>+100</span>
        </button>
        <button type="button" class="studio-pill-btn" data-action="reset-demo">Reset</button>
      </div>
    ` : ''}
  `;
}

/* ==========================================================================
   Render: Top Awning, Room Switcher, Mute Plaque & Live Co-Op Invite Banner
   ========================================================================== */

function renderAwningScallops() {
  const count = 14;
  const w = 490;
  const step = w / count;
  let fills = '';
  let outline = 'M 0 0';
  for (let i = 0; i < count; i += 1) {
    const x0 = i * step;
    const xm = x0 + step / 2;
    const x1 = x0 + step;
    const color = i % 2 === 0
      ? (state.lighting === 'dusk' ? '#F0DFCA' : state.lighting === 'golden' ? '#FFF1D8' : '#FFF7E8')
      : (state.lighting === 'dusk' ? '#B47986' : state.lighting === 'golden' ? '#E68E70' : '#EE9E91');
    fills += `<path d="M ${x0.toFixed(1)} 0 L ${x1.toFixed(1)} 0 L ${x1.toFixed(1)} 3 Q ${xm.toFixed(1)} 13 ${x0.toFixed(1)} 3 Z" fill="${color}"/>`;
    outline += ` M ${x0.toFixed(1)} 3 Q ${xm.toFixed(1)} 13 ${x1.toFixed(1)} 3`;
  }
  return `
    <svg class="awning-scallops" viewBox="0 0 ${w} 14" preserveAspectRatio="none" aria-hidden="true">
      ${fills}
      <path d="${outline}" fill="none" stroke="#3B2820" stroke-width="2.4" stroke-linecap="round"/>
    </svg>
  `;
}

function renderSkyWeatherPillIcon(weather, lighting) {
  if (weather === 'rain') {
    return `<svg class="cozy-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.5 14.5 H17.2 A3.6 3.6 0 0 0 17.5 7.4 A5 5 0 0 0 8 6.4 A3.8 3.8 0 0 0 7.5 14.5 Z" fill="#D5ECFB" stroke="#3B2820" stroke-width="2" stroke-linejoin="round"/><path d="M8.8 17.2 L7.8 20.2 M12.8 17.2 L11.8 20.2 M16.6 17.2 L15.6 20.2" stroke="#4D9AD0" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  if (weather === 'snow') {
    return `<svg class="cozy-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.6 V20.4 M4.8 7.8 L19.2 16.2 M19.2 7.8 L4.8 16.2" stroke="#5A9DD0" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.3" fill="#FFFDF7" stroke="#3B2820" stroke-width="1.8"/></svg>`;
  }
  if (weather === 'autumn') {
    return `<svg class="cozy-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.8 C16.8 6.6 18.8 11.4 17.4 15.8 C15.2 17.4 13.4 17.8 12 17.8 C10.6 17.8 8.8 17.4 6.6 15.8 C5.2 11.4 7.2 6.6 12 3.8 Z" fill="#F09458" stroke="#3B2820" stroke-width="2" stroke-linejoin="round"/><path d="M12 8.4 V20.2" stroke="#3B2820" stroke-width="1.9" stroke-linecap="round"/></svg>`;
  }
  if (weather === 'breeze') {
    return `<svg class="cozy-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.2 9.4 H15.2 C17 9.4 18.2 8.2 18.2 6.8 C18.2 5.4 17 4.4 15.6 4.4 C14.5 4.4 13.7 5 13.4 5.8" stroke="#4D9A7E" stroke-width="2" stroke-linecap="round"/><path d="M3.8 13.6 H17.4 C19.2 13.6 20.4 14.8 20.4 16.2 C20.4 17.6 19.2 18.6 17.8 18.6 C16.7 18.6 15.9 18 15.6 17.2" stroke="#3B2820" stroke-width="2" stroke-linecap="round"/><path d="M5.4 17.4 H11.8" stroke="#76B69C" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  if (lighting === 'golden') return renderIcon('sunset', 15);
  if (lighting === 'dusk' || lighting === 'night') return renderIcon('moon', 15);
  return renderIcon('sun', 15);
}

function renderTopAwning() {
  const jar = getDreamJarStatus(state);
  const activeRoom = getActiveRoom(state);
  const activeDest = getActiveDestination(state);
  const roomBtnIcon = activeDest ? activeDest.icon : activeRoom.icon;
  const roomBtnLabel = activeDest ? activeDest.shortLabel : activeRoom.shortLabel;
  const partnerOnline = Boolean(state.ui?.netStatus?.partnerOnline);
  const jarTitle = jar.isAllMaxed ? 'Home Complete!' : jar.tierCfg.name;
  const jarCount = jar.isAllMaxed ? 'Full' : jar.isReadyToBuild ? 'Ready!' : `${jar.totalCoins}/${jar.coinCost}`;
  const isPhone = isPhoneView(document.documentElement.dataset.view);
  const roomAction = isPhone ? 'toggle-mobile-room-menu' : 'open-house-map';
  const activeWeather = resolveEffectiveRoomWeather(state);
  const lighting = state.lighting || 'day';
  const weatherLabelMap = {
    rain: 'Rain',
    snow: 'Snow',
    autumn: 'Autumn',
    breeze: 'Breeze',
  };
  const lightingLabelMap = {
    day: 'Day',
    golden: 'Golden',
    dusk: 'Dusk',
    night: 'Night',
  };
  const skyPillLabel = weatherLabelMap[activeWeather] || lightingLabelMap[lighting] || 'Day';
  const weatherCls = activeWeather !== 'clear' ? ` is-${activeWeather}` : '';

  dom.topAwning.innerHTML = `
    <div class="awning-canopy awning-canopy--simple">
      <button
        type="button"
        class="mobile-room-trigger sh-room-pill ${activeDest ? 'is-traveling' : ''}"
        data-action="${roomAction}"
        ${isPhone ? `aria-expanded="${Boolean(mobileRoomMenuOpen)}" aria-controls="mobile-room-menu"` : ''}
        title="Open House Map &amp; Switch Rooms"
      >
        ${renderIcon(roomBtnIcon, 15)}
        <span>${escapeHtml(roomBtnLabel)}</span>
        <span class="sh-presence-dot ${partnerOnline ? 'is-online' : 'is-solo'}" title="${partnerOnline ? 'Partner online' : 'Solo cozy mode'}" aria-hidden="true"></span>
        ${renderIcon('chevronDown', 13)}
      </button>

      <div class="top-hud-right">
        <button
          id="sky-weather-pill"
          type="button"
          class="sky-weather-pill${weatherCls}"
          data-action="open-sky-weather"
          data-auto="${Boolean(state.autoLighting)}"
          aria-label="Sky and weather"
          title="Sky &amp; Weather: ${escapeHtml(skyPillLabel)}"
        >
          <span class="sky-weather-pill__icon">${renderSkyWeatherPillIcon(activeWeather, lighting)}</span>
          <span class="sky-weather-pill__label">${escapeHtml(skyPillLabel)}</span>
        </button>

        <div id="coin-pill" class="coin-pill tabular" aria-label="Honey Coins: ${state.coins}">
          <span class="icon-wrap">${renderIcon('coin', 15)}</span>
          <span id="coin-count">${state.coins}</span>
        </div>

        <button
          id="dream-jar-ribbon"
          type="button"
          class="dream-jar-medallion ${jar.isReadyToBuild ? 'is-ready' : ''}"
          data-action="toggle-jar-popover"
          aria-expanded="${Boolean(state.ui.jarPopoverOpen)}"
          aria-controls="jar-popover"
          title="${escapeHtml(jarTitle)} (${escapeHtml(jarCount)})"
          aria-label="Dream Jar: ${escapeHtml(jarTitle)} (${escapeHtml(jarCount)})"
        >
          ${renderGlassDreamJarSvg(jar)}
        </button>

        <button
          id="settings-btn"
          type="button"
          class="pebble-tool-btn"
          data-action="toggle-settings"
          aria-expanded="${Boolean(state.ui.settingsOpen)}"
          aria-controls="settings-popover"
          aria-label="Open Settings"
          title="Settings"
        >
          ${renderIcon('settings', 17)}
        </button>
      </div>
    </div>
  `;
}

function renderMobileRoomMenu() {
  if (!dom.mobileRoomMenu) return;
  const isPhone = isPhoneView(document.documentElement.dataset.view);
  if (!isPhone || !mobileRoomMenuOpen) {
    dom.mobileRoomMenu.hidden = true;
    dom.mobileRoomMenu.innerHTML = '';
    return;
  }
  dom.mobileRoomMenu.hidden = false;
  const activeDest = getActiveDestination(state);
  const houseMapOption = `
    <button
      type="button"
      class="mobile-room-option mobile-room-option--map"
      data-action="open-house-map"
    >
      <span class="mobile-room-option__left">
        ${renderIcon('houseMap', 16)}
        <span>2-Story House Map</span>
      </span>
      ${renderIcon('chevronRight', 14)}
    </button>
  `;
  dom.mobileRoomMenu.innerHTML = houseMapOption + ROOMS_CATALOG.map((room) => {
    const unlocked = isRoomUnlocked(state, room.id);
    const active = !activeDest && state.activeRoomId === room.id;
    return `
      <button
        type="button"
        class="mobile-room-option ${active ? 'is-active' : ''} ${unlocked ? '' : 'is-locked'}"
        data-action="tap-room-tab"
        data-room-id="${room.id}"
      >
        <span class="mobile-room-option__left">
          ${renderIcon(unlocked ? room.icon : 'lock', 16)}
          <span>${escapeHtml(room.name)}</span>
        </span>
        ${unlocked
          ? (active ? renderIcon('check', 15) : '')
          : `<span class="room-tab__cost tabular">${room.unlockCoins}</span>`}
      </button>
    `;
  }).join('');
}

function formatTripCountdown(expiresAt) {
  const leftSec = Math.max(0, Math.floor((Number(expiresAt || 0) - Date.now()) / 1000));
  const mm = String(Math.floor(leftSec / 60)).padStart(2, '0');
  const ss = String(leftSec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function renderVoiceDockButton() {
  if (!dom.voiceDockControls) return;
  const vs = latestVoiceState || {};
  const speaking = Boolean(vs.localSpeaking || vs.partnerSpeaking);
  let voiceTone = '';
  if (vs.joined) {
    if (vs.muted) {
      voiceTone = 'is-muted';
    } else if (vs.status === 'connected') {
      voiceTone = 'is-live';
    } else {
      voiceTone = 'is-waiting';
    }
  }

  if (!vs.joined && !vs.partnerInVoice) {
    dom.voiceDockControls.innerHTML = `
      <button
        type="button"
        class="voice-dock-btn voice-dock-btn--pill"
        data-action="toggle-voice-join"
        aria-pressed="false"
        aria-label="Join Room Voice"
        title="Talk Together"
      >
        ${renderIcon('micOff', 15)}
        <span class="voice-dock-label">Talk</span>
      </button>
    `;
    return;
  }

  if (!vs.joined && vs.partnerInVoice) {
    dom.voiceDockControls.innerHTML = `
      <button
        type="button"
        class="voice-dock-btn voice-dock-btn--pill is-partner-calling"
        data-action="toggle-voice-join"
        aria-pressed="false"
        aria-label="Partner is in Room Voice. Tap to join."
        title="Tap to talk in Room ${escapeHtml(state.roomCode)}"
      >
        ${renderIcon('micOn', 16)}
        <span class="voice-dock-label">Join</span>
      </button>
    `;
    return;
  }

  const label = vs.muted ? 'Muted' : vs.status === 'connected' ? 'On Air' : 'Ringing...';
  dom.voiceDockControls.innerHTML = `
    <button
      type="button"
      class="voice-dock-btn voice-dock-btn--pill ${voiceTone}${speaking ? ' is-speaking' : ''}"
      data-action="toggle-voice-mute"
      aria-pressed="true"
      aria-label="${vs.muted ? 'Unmute microphone' : 'Mute microphone'}"
      title="Room ${escapeHtml(state.roomCode)} Voice"
    >
      ${renderIcon(vs.muted ? 'micOff' : 'micOn', 16)}
      ${speaking ? `<span class="voice-eq"><i></i><i></i><i></i></span>` : `<span class="voice-dock-label">${label}</span>`}
    </button>
    <button
      type="button"
      class="voice-dock-leave"
      data-action="leave-voice"
      aria-label="Leave Room Voice"
      title="Leave voice"
    >
      ${renderIcon('phoneLeave', 14)}
    </button>
  `;
}

function renderTravelTripBar() {
  if (!dom.travelTripBar) return;
  const dest = getActiveDestination(state);
  const blocked = Boolean(
    state.ui.activeDrawer ||
    isPlayingMinigameNow() ||
    Boolean(houseFeatures?.isModalOpen?.()) ||
    !state.onboarding?.completed ||
    Boolean(welcomeDraft.editing) ||
    Boolean(state.ui.tourStep)
  );
  document.documentElement.dataset.traveling = (dest && !blocked) ? 'true' : 'false';
  if (!dest || blocked) {
    dom.travelTripBar.hidden = true;
    dom.travelTripBar.innerHTML = '';
    return;
  }
  dom.travelTripBar.hidden = false;
  dom.travelTripBar.innerHTML = `
    <span class="trip-bar__badge">${renderIcon(dest.icon, 14)} <strong>${escapeHtml(dest.shortLabel)}</strong></span>
    <span class="trip-bar__timer tabular" id="trip-bar-timer" data-travel-timer>${formatTripCountdown(state.travel?.expiresAt)}</span>
    <button type="button" class="trip-bar__btn trip-bar__btn--butter" data-action="open-travel-boutique">
      ${renderIcon('boutique', 13)} <span>Shop</span>
    </button>
    <button type="button" class="trip-bar__btn" data-action="return-home-travel">
      <span>Home</span>
    </button>
  `;
}

function isItemOwnedInState(item) {
  if (!item) return false;
  if (item.kind === 'closet') return state.ownedCloset.includes(item.id);
  if (item.kind === 'petAcc') return state.ownedPetAccessories.includes(item.id);
  if (item.kind === 'wall') return state.ownedWalls.includes(item.id);
  if (item.kind === 'floor') return state.ownedFloors.includes(item.id);
  if (item.kind === 'sky') return state.ownedSkies.includes(item.id);
  return false;
}

function renderTravelDrawer() {
  const tab = ['trips', 'boutique', 'passport'].includes(state.ui.travelTab) ? state.ui.travelTab : 'trips';
  const activeDest = getActiveDestination(state);
  const stamps = Array.isArray(state.travel?.stamps) ? state.travel.stamps : [];
  const visits = state.travel?.visits && typeof state.travel.visits === 'object' ? state.travel.visits : {};
  const claimedBucket = Array.isArray(state.travel?.claimedBucket) ? state.travel.claimedBucket : [];
  const totalSouvenirs = countOwnedDestinationSouvenirs(state);

  let bodyHtml = '';
  if (tab === 'trips') {
    bodyHtml = `
      <div class="travel-grid">
        ${TRAVEL_DESTINATIONS.map((d) => {
          const isHere = activeDest?.id === d.id;
          const exclusives = getDestinationExclusives(d.id);
          const ownedCount = exclusives.filter((it) => isItemOwnedInState(it)).length;
          const stamped = stamps.includes(d.id);
          const stayMins = Math.round((d.durationMs || 20 * 60 * 1000) / 60000);
          const extMins = Math.round((d.extendDurationMs || 15 * 60 * 1000) / 60000);
          const ticketTint = d.themeColor || '#CFE9FF';
          return `
            <article class="travel-card boarding-card ${isHere ? 'is-active' : ''}" style="--dest-tint:${escapeHtml(ticketTint)}">
              <div class="airmail-frame">
                <div class="travel-card__art">
                  ${renderDestinationPostcardVisual(d)}
                  ${stamped ? `<span class="travel-stamp-chip">${renderIcon('check', 11)} Stamped</span>` : ''}
                  ${isHere ? `<span class="travel-live-chip tabular" data-travel-timer>${formatTripCountdown(state.travel?.expiresAt)}</span>` : ''}
                </div>
              </div>
              <div class="boarding-pass">
                <div class="boarding-pass__main">
                  <div class="boarding-pass__route">
                    <span class="airport-code">HOME</span>
                    <span class="flight-arc">${renderIcon('plane', 13)}</span>
                    <span class="airport-code">${escapeHtml(d.airportCode || 'SKY')}</span>
                    <span class="boarding-pass__class">COZY AIR</span>
                  </div>
                  <div class="travel-card__title">${renderIcon(d.icon, 16)} <strong>${escapeHtml(d.name)}</strong></div>
                  <p class="travel-card__desc">${escapeHtml(d.desc)}</p>
                  <div class="boarding-pass__meta tabular">
                    <span><small>FLIGHT</small><strong>${escapeHtml(d.flightNo || 'SH-204')}</strong></span>
                    <span><small>GATE</small><strong>${escapeHtml(d.gate || 'A1')}</strong></span>
                    <span><small>SEATS</small><strong>1A &amp; 1B</strong></span>
                    <span><small>FINDS</small><strong>${ownedCount}/${exclusives.length}</strong></span>
                  </div>
                </div>
                <div class="boarding-pass__perf" aria-hidden="true"></div>
                <div class="boarding-pass__stub">
                  <span class="boarding-pass__stay">${stayMins} min</span>
                  ${renderBarcodeSvg(d.flightNo || d.airportCode || d.id)}
                  ${isHere ? `
                    <div class="boarding-stub__btns">
                      <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="extend-travel-trip" data-dest-id="${d.id}">
                        ${renderIcon('coin', 12)} <span>+${extMins}m (${d.extendCoins})</span>
                      </button>
                      <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="return-home-travel">
                        <span>Fly Home</span>
                      </button>
                    </div>
                  ` : `
                    <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--terracotta boarding-tear-btn" data-action="buy-travel-ticket" data-dest-id="${d.id}">
                      ${renderIcon('plane', 13)} <span>Tear &amp; Board (${d.ticketCoins})</span>
                    </button>
                  `}
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  } else if (tab === 'boutique') {
    if (!activeDest) {
      bodyHtml = `
        <div class="travel-empty-boutique">
          ${renderIcon('boutique', 32)}
          <h3>Limited Destination Boutiques</h3>
          <p>Grab a boarding pass to any of our 10 destinations to shop exclusive clothes, hats, props, pet gear, and decor you keep forever!</p>
          <button type="button" class="cozy-btn cozy-btn--terracotta" data-action="set-travel-tab" data-tab="trips">
            ${renderIcon('plane', 15)} <span>Pick a Destination</span>
          </button>
        </div>
      `;
    } else {
      const items = getDestinationExclusives(activeDest.id);
      const previewWho = state.activePov || 'you';
      bodyHtml = `
        <div class="travel-boutique-head">
          <span>${renderIcon(activeDest.icon, 16)} <strong>${escapeHtml(activeDest.name)} Limited Shop</strong></span>
          <span class="trip-bar__timer tabular" data-travel-timer>${formatTripCountdown(state.travel?.expiresAt)}</span>
        </div>
        <div class="travel-boutique-grid">
          ${items.map((it) => {
            const owned = isItemOwnedInState(it);
            const canAfford = (state.coins || 0) >= Number(it.coins || 0);
            const thumb = it.kind === 'closet'
              ? renderClosetThumbnail(it.category, it.id, getEffectiveLook(state, previewWho))
              : it.kind === 'petAcc'
                ? renderPetAccessoryThumbnail(it.id)
                : artRoom.renderBackgroundSwatchSVG(it.kind, it.id, state.lighting);
            return `
              <div class="boutique-item ${owned ? 'is-owned' : ''}">
                <div class="boutique-item__thumb">${thumb}</div>
                <div class="boutique-item__name">${escapeHtml(it.name)}</div>
                <span class="boutique-item__tag">Limited</span>
                ${owned ? `
                  <span class="boutique-owned-badge">${renderIcon('check', 13)} Owned</span>
                ` : `
                  <button type="button" class="cozy-btn cozy-btn--sm ${canAfford ? 'cozy-btn--butter' : 'cozy-btn--oat'}" data-action="buy-boutique-item" data-item-kind="${it.kind}" data-item-cat="${it.category}" data-item-id="${it.id}">
                    ${renderIcon('coin', 12)} <span>${it.coins}</span>
                  </button>
                `}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
  } else {
    bodyHtml = `
      <div class="passport-wrap">
        <div class="passport-summary">
          <div>
            <strong>Couple Passport</strong>
            <span>${stamps.length}/${TRAVEL_DESTINATIONS.length} Stamps | ${state.travel?.tripCount || 0} Trips | ${totalSouvenirs} Souvenirs</span>
          </div>
          ${activeDest ? `
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-action="snap-travel-polaroid">
              ${renderIcon('selfie', 14)} <span>Snap Polaroid</span>
            </button>
          ` : ''}
        </div>
        <div class="passport-stamps">
          ${TRAVEL_DESTINATIONS.map((d, idx) => {
            const has = stamps.includes(d.id);
            const visitCount = Number(visits[d.id] || (has ? 1 : 0));
            const tilt = idx % 2 === 0 ? '-1.8deg' : '1.8deg';
            const crest = getCitySetStatus(state, d.id);
            return `
              <div class="passport-stamp ${has ? 'is-stamped' : ''}" style="--stamp-tilt:${tilt}; --dest-tint:${escapeHtml(d.themeColor || '#FFE6B0')}">
                ${renderIcon(d.icon, 24)}
                <strong>${escapeHtml(d.stampLabel)}</strong>
                <span>${has ? `Visited ${visitCount}x` : 'Unvisited'}</span>
                <div class="passport-stamp__crest tabular">
                  ${crest.claimed
                    ? `<span class="crest-done-pill">${renderIcon('check', 10)} Crest</span>`
                    : crest.complete
                      ? `<button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="claim-city-set" data-dest-id="${d.id}">${renderIcon('rankCrown', 11)} +${crest.rewardCoins}</button>`
                      : `<span class="crest-prog">${crest.owned}/${crest.needed} set</span>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="section-label" style="margin-top:12px;">
          <span>Couple Travel Bucket List</span>
          <span>${claimedBucket.length}/${TRAVEL_BUCKET_LIST.length} Claimed</span>
        </div>
        <div class="travel-bucket-list">
          ${TRAVEL_BUCKET_LIST.map((b) => {
            const progress = getTravelBucketProgress(state, b);
            const pct = Math.min(100, Math.round((progress / Math.max(1, b.target)) * 100));
            const claimed = claimedBucket.includes(b.id);
            const ready = !claimed && progress >= b.target;
            return `
              <div class="bucket-card ${claimed ? 'is-claimed' : ''} ${ready ? 'is-ready' : ''}">
                <div class="bucket-card__info">
                  <strong>${escapeHtml(b.label)}</strong>
                  <span>${escapeHtml(b.desc)}</span>
                  <div class="bucket-meter">
                    <span class="bucket-meter__fill" style="width:100%; transform-origin:left center; transform:scaleX(${(pct / 100).toFixed(4)});"></span>
                  </div>
                </div>
                <div class="bucket-card__action">
                  <span class="bucket-card__prog tabular">${Math.min(progress, b.target)}/${b.target}</span>
                  ${claimed ? `
                    <span class="boutique-owned-badge">${renderIcon('check', 12)} Done</span>
                  ` : ready ? `
                    <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="claim-travel-bucket" data-bucket-id="${b.id}">
                      ${renderIcon('coin', 12)} <span>+${b.coins}</span>
                    </button>
                  ` : `
                    <span class="bucket-reward-tag">${renderIcon('coin', 11)} ${b.coins}</span>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  return `
    <span class="washi-tape washi-tape--butter" aria-hidden="true"></span>
    <div class="drawer-header">
      <h2 class="drawer-title">
        <span class="icon-wrap">${renderIcon('plane', 18)}</span>
        <span>Travel</span>
      </h2>
      ${activeDest ? `
        <span class="trip-bar__timer tabular" data-travel-timer>${formatTripCountdown(state.travel?.expiresAt)}</span>
      ` : `
        <span class="pantry-strip tabular">${stamps.length}/${TRAVEL_DESTINATIONS.length} Stamps</span>
      `}
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat drawer-close-btn" data-action="close-drawer" aria-label="Close Travel">
        ${renderIcon('close', 15)}
      </button>
    </div>
    <div class="drawer-subbar folder-tab-bar" role="tablist" aria-label="Travel sections">
      <button type="button" role="tab" aria-selected="${tab === 'trips'}" class="filter-pill folder-tab ${tab === 'trips' ? 'is-active' : ''}" data-action="set-travel-tab" data-tab="trips">Getaways</button>
      <button type="button" role="tab" aria-selected="${tab === 'boutique'}" class="filter-pill folder-tab ${tab === 'boutique' ? 'is-active' : ''}" data-action="set-travel-tab" data-tab="boutique">Limited Shop</button>
      <button type="button" role="tab" aria-selected="${tab === 'passport'}" class="filter-pill folder-tab ${tab === 'passport' ? 'is-active' : ''}" data-action="set-travel-tab" data-tab="passport">Passport</button>
    </div>
    <div class="drawer-scroll">${bodyHtml}</div>
  `;
}

function renderRoomSwitcher() {
  if (!dom.roomSwitcher) return;
  const activeDest = getActiveDestination(state);
  const mapBtn = `
    <button
      type="button"
      class="room-tab room-map-btn"
      data-action="open-house-map"
      aria-label="Open 2-Story House Map"
      title="2-Story House Map"
    >
      ${renderIcon('houseMap', 14)}
      <span>Map</span>
    </button>
  `;
  dom.roomSwitcher.innerHTML = mapBtn + ROOMS_CATALOG.map((room) => {
    const unlocked = isRoomUnlocked(state, room.id);
    const active = !activeDest && state.activeRoomId === room.id;
    return `
      <button
        type="button"
        class="room-tab ${active ? 'is-active' : ''} ${unlocked ? '' : 'is-locked'}"
        data-action="tap-room-tab"
        data-room-id="${room.id}"
        aria-pressed="${active}"
        title="${escapeHtml(room.name)}"
      >
        ${renderIcon(unlocked ? room.icon : 'lock', 14)}
        <span>${escapeHtml(room.shortLabel)}</span>
        ${unlocked ? '' : `<span class="room-tab__cost tabular">${room.unlockCoins}</span>`}
      </button>
    `;
  }).join('');
}

function renderMutePlaque() {
  if (!dom.mutePlaque && !dom.settingsBtn && !dom.guidebookBtn) return;
  const muted = sound.isMuted();
  if (dom.mutePlaque) {
    dom.mutePlaque.setAttribute('aria-pressed', String(muted));
    dom.mutePlaque.setAttribute('aria-label', muted ? 'Unmute cozy sound' : 'Mute cozy sound');
    dom.mutePlaque.innerHTML = renderIcon(muted ? 'soundOff' : 'soundOn', 16);
  }
  if (dom.guidebookBtn) {
    dom.guidebookBtn.innerHTML = renderIcon('guidebook', 17);
  }
  if (dom.settingsBtn) {
    dom.settingsBtn.setAttribute('aria-expanded', String(Boolean(state.ui.settingsOpen)));
    dom.settingsBtn.innerHTML = renderIcon('settings', 16);
  }
  const mobSettingsBtn = document.getElementById('mobile-settings-btn');
  if (mobSettingsBtn) {
    mobSettingsBtn.setAttribute('aria-expanded', String(Boolean(state.ui.settingsOpen)));
  }
}

function renderSettingsPopover() {
  if (!dom.settingsPopover) return;
  if (!state.ui.settingsOpen) {
    dom.settingsPopover.hidden = true;
    dom.settingsPopover.innerHTML = '';
    return;
  }
  dom.settingsPopover.hidden = false;
  const ambRaw = typeof sound.getAmbienceVolume === 'function'
    ? sound.getAmbienceVolume()
    : (state.settings?.ambienceVolume ?? 0.36);
  const isDeckNative = Boolean(typeof window !== 'undefined' && window.SecondHomeDeckNative?.isNative);
  const hasGamepad = Boolean(
    typeof navigator !== 'undefined' &&
    typeof navigator.getGamepads === 'function' &&
    Array.from(navigator.getGamepads() || []).some(Boolean)
  );
  dom.settingsPopover.innerHTML = renderSettingsPopoverHtml(state, {
    isMuted: sound.isMuted(),
    ambienceVolume: Math.round(Math.max(0, Math.min(1, Number(ambRaw))) * 100),
    isNativeIos: isNativeIosApp(),
    isSteamDeck: isSteamDeckMode() || state.formatPref === 'steamdeck',
    isDeckNative,
    hasGamepad,
    isMobileTier: document.documentElement?.dataset?.thermalTier === 'mobile',
    deckBridgeConnected: Boolean(steamDeckCtrl?.bridgeConnected),
    deckTelemetry: steamDeckCtrl?.telemetry || null,
    isStandalonePwa: isStandalonePwa(),
    powerLabel: powerGovernor.getStatusLabel(),
    liveActivityActive,
    roomCode: state.roomCode,
    identityCardHtml: renderIdentityCardHtml(),
  });
}

function getCurrentRoomShareUrl() {
  const code = state.roomCode ? `?room=${encodeURIComponent(state.roomCode)}` : '';
  return `${CLOUD_API_ORIGIN}/${code}`;
}

function closeHomeScreenCoach() {
  homeScreenCoachOpen = false;
  if (dom.iosHomeScreenCoach) {
    dom.iosHomeScreenCoach.hidden = true;
    dom.iosHomeScreenCoach.innerHTML = '';
  }
  syncScenePauseState();
  renderIosInstallPill();
}

async function openHomeScreenCoach() {
  if (isNativeIosApp() || isStandalonePwa()) {
    showToast('Second Home is already on your Home Screen!', { icon: 'check', tone: 'matcha', duration: 2200 });
    return;
  }
  if (canTriggerNativeInstallPrompt()) {
    const res = await triggerNativeInstallPrompt();
    if (res.outcome === 'accepted') {
      showToast('Added Second Home to your Home Screen!', { icon: 'heart', tone: 'matcha', duration: 2600 });
    }
    return;
  }
  if (dom.iosDownloadDialog && dom.iosDownloadDialog.open && typeof dom.iosDownloadDialog.close === 'function') {
    dom.iosDownloadDialog.close();
  }
  state.ui.settingsOpen = false;
  renderSettingsPopover();
  if (!dom.iosHomeScreenCoach) return;
  dom.iosHomeScreenCoach.innerHTML = renderHomeScreenCoachHtml({
    kind: getInstallBrowserKind(),
    url: getCurrentRoomShareUrl(),
  });
  dom.iosHomeScreenCoach.hidden = false;
  homeScreenCoachOpen = true;
  syncScenePauseState();
  renderIosInstallPill();
}

function closeTransientOverlays({ except = null, render = true } = {}) {
  if (except !== 'settings') state.ui.settingsOpen = false;
  if (except !== 'jar') state.ui.jarPopoverOpen = false;
  if (except !== 'roomUnlock') state.ui.roomUnlockModal = null;
  if (except !== 'mobileRoom') mobileRoomMenuOpen = false;
  if (except !== 'expressionFan') state.ui.expressionFanOpen = false;
  if (except !== 'studioExtras') studioExtrasOpen = false;
  if (except !== 'mobileStudio') state.ui.mobileStudioOpen = false;
  if (except !== 'houseFeatures') houseFeatures?.closeAnyOpenModal?.();
  if (except !== 'qol' && activeQolModal) {
    clearWheelTimers();
    activeQolModal = null;
  }
  if (except !== 'guidebook') state.ui.guidebookOpen = false;
  if (except !== 'polaroid') state.ui.polaroidModal = null;
  if (except !== 'coach' && homeScreenCoachOpen) {
    homeScreenCoachOpen = false;
    if (dom.iosHomeScreenCoach) {
      dom.iosHomeScreenCoach.hidden = true;
      dom.iosHomeScreenCoach.innerHTML = '';
    }
  }
  if (except !== 'iosDialog' && dom.iosDownloadDialog && dom.iosDownloadDialog.open && typeof dom.iosDownloadDialog.close === 'function') {
    dom.iosDownloadDialog.close();
  }
  if (render) {
    renderStudioHeader();
    renderTopAwning();
    renderMutePlaque();
    renderSettingsPopover();
    renderJarPopover();
    renderRoomUnlockPopover();
    renderMobileRoomMenu();
    renderExpressionDock();
    renderQolModal();
    renderGuidebookOverlay();
    renderCelebrationOverlay();
    renderTourOverlay();
    renderTravelTripBar();
    renderIosInstallPill();
    syncScenePauseState();
  }
}

function syncScenePauseState() {
  const iosOpen = Boolean(dom.iosDownloadDialog && dom.iosDownloadDialog.open);
  const occluded = Boolean(
    isPlayingMinigameNow() ||
    !state.onboarding?.completed ||
    Boolean(welcomeDraft.editing) ||
    state.ui.guidebookOpen ||
    Boolean(activeQolModal) ||
    Boolean(state.ui.polaroidModal) ||
    Boolean(houseFeatures?.isModalOpen?.()) ||
    iosOpen ||
    homeScreenCoachOpen
  );
  powerGovernor.setSceneOccluded(occluded);
  syncCinemaPowerState();
}

function renderIosInstallPill() {
  if (!dom.iosInstallPill) return;
  const view = document.documentElement.dataset.view;
  const blocked = Boolean(
    isNativeIosApp() ||
    isStandalonePwa() ||
    iosPillDismissed ||
    homeScreenCoachOpen ||
    view !== 'iphone' ||
    !state.onboarding?.completed ||
    Boolean(welcomeDraft.editing) ||
    state.ui.activeDrawer ||
    state.ui.settingsOpen ||
    state.ui.jarPopoverOpen ||
    state.ui.guidebookOpen ||
    state.ui.roomUnlockModal ||
    state.ui.expressionFanOpen ||
    state.ui.mobileStudioOpen ||
    Boolean(state.ui.pendingInvite) ||
    Boolean(state.ui.waitingInvite) ||
    mobileRoomMenuOpen ||
    Boolean(activeQolModal) ||
    Boolean(state.ui.polaroidModal) ||
    Boolean(houseFeatures?.isModalOpen?.()) ||
    isPlayingMinigameNow() ||
    Boolean(state.ui.tourStep) ||
    Boolean(getActiveDestination(state))
  );
  if (blocked) {
    dom.iosInstallPill.hidden = true;
    dom.iosInstallPill.innerHTML = '';
    return;
  }
  dom.iosInstallPill.hidden = false;
  dom.iosInstallPill.innerHTML = renderIosInstallPillHtml();
}

function ensureIosDialogBindings() {
  const dialog = dom.iosDownloadDialog;
  if (!dialog || iosDialogBound) return;
  iosDialogBound = true;

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    syncScenePauseState();
    renderIosInstallPill();
  });

  // Safari fallback for <dialog closedby="any"> light-dismiss
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

async function openIosDownloadDialog() {
  const dialog = dom.iosDownloadDialog;
  if (!dialog) return;
  ensureIosDialogBindings();
  state.ui.settingsOpen = false;
  renderSettingsPopover();
  dialog.innerHTML = renderIosDownloadModalHtml(null, { isIos: isIosDevice() });
  if (!dialog.open && typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  syncScenePauseState();
  renderIosInstallPill();

  const info = await fetchIosReleaseInfo();
  if (dialog.open) {
    dialog.innerHTML = renderIosDownloadModalHtml(info, { isIos: isIosDevice() });
  }
}

function closeIosDownloadDialog() {
  const dialog = dom.iosDownloadDialog;
  if (!dialog) return;
  if (dialog.open && typeof dialog.close === 'function') {
    dialog.close();
  } else {
    dialog.removeAttribute('open');
  }
  syncScenePauseState();
  renderIosInstallPill();
}

function renderExpressionDock() {
  if (!dom.expressionStampBtn) return;
  const near = Boolean(mobileInProximity || coopCtrl?.isInProximity?.());
  const fanOpen = Boolean(state.ui.expressionFanOpen);
  dom.expressionStampBtn.classList.toggle('is-near', near && !fanOpen);
  dom.expressionStampBtn.setAttribute('aria-expanded', String(fanOpen));
  dom.expressionStampBtn.innerHTML = `
    ${renderIcon(fanOpen ? 'close' : 'faceSticker', 22)}
    ${near && !fanOpen ? '<span class="expression-stamp-btn__pip" aria-hidden="true"></span>' : ''}
  `;

  if (dom.expressionFan) {
    const holding = Boolean(latestHoldingHands || coopCtrl?.isHoldingHands?.());
    dom.expressionFan.hidden = !fanOpen;
    if (fanOpen) {
      dom.expressionFan.innerHTML = renderExpressionFanHtml(
        state,
        getEffectiveLook(state, state.activePov),
        state.ui.expressionFanTab || 'emotes',
        { holdingHands: holding }
      );
    } else {
      dom.expressionFan.innerHTML = '';
    }
  }

  if (dom.proximityDuetCloud) {
    const holding = Boolean(latestHoldingHands || coopCtrl?.isHoldingHands?.());
    dom.proximityDuetCloud.hidden = !near || fanOpen;
    if (near && !fanOpen) {
      dom.proximityDuetCloud.innerHTML = renderProximityDuetCloudHtml(duetArcOpen, { holdingHands: holding });
    } else {
      dom.proximityDuetCloud.innerHTML = '';
    }
  }

  renderVoiceDockButton();

  const sendBtn = dom.floatingChatForm?.querySelector('.floating-chat-send');
  if (sendBtn) {
    sendBtn.innerHTML = renderIcon('send', 15);
  }
  const floatChatInp = dom.floatingChatForm?.querySelector('#chat-input');
  if (floatChatInp) {
    const pName = getPartnerDisplayName(state, state.activePov === 'her' ? 'you' : 'her');
    floatChatInp.placeholder = `Leave a line for ${pName}...`;
  }
}

function renderWelcomeOverlay() {
  if (!dom.welcomeOverlay) return;
  if (state.onboarding?.completed && !welcomeDraft.editing) {
    dom.welcomeOverlay.hidden = true;
    dom.welcomeOverlay.innerHTML = '';
    return;
  }
  if (!welcomeDraft.look) {
    welcomeDraft.look = { ...state.avatars[state.activePov || 'you'] };
  }
  if (typeof window !== 'undefined' && !welcomeDraft.editing) {
    const urlParams = new URLSearchParams(window.location.search);
    const urlRoom = urlParams.get('room');
    welcomeDraft.invitedRoom = urlRoom ? urlRoom.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) : '';
  } else if (welcomeDraft.editing) {
    welcomeDraft.invitedRoom = '';
  }
  dom.welcomeOverlay.hidden = false;
  dom.welcomeOverlay.innerHTML = renderWelcomeOverlayHtml(state, welcomeDraft);
}

function renderTourOverlay() {
  if (!dom.tourOverlay) return;
  const step = Number(state.ui.tourStep || 0);
  const view = document.documentElement.dataset.view;
  const isBlocked =
    !step ||
    !state.onboarding?.completed ||
    Boolean(welcomeDraft.editing) ||
    Boolean(state.ui.guidebookOpen) ||
    Boolean(state.ui.settingsOpen) ||
    Boolean(state.ui.jarPopoverOpen) ||
    Boolean(state.ui.roomUnlockModal) ||
    Boolean(state.ui.expressionFanOpen) ||
    mobileRoomMenuOpen ||
    Boolean(activeQolModal) ||
    Boolean(state.ui.polaroidModal) ||
    Boolean(houseFeatures?.isModalOpen?.()) ||
    isPlayingMinigameNow() ||
    (!isSplitStageView(view) && Boolean(state.ui.activeDrawer));
  if (isBlocked) {
    dom.tourOverlay.hidden = true;
    dom.tourOverlay.innerHTML = '';
    return;
  }
  dom.tourOverlay.hidden = false;
  dom.tourOverlay.innerHTML = renderTourOverlayHtml(step, { rewardClaimed: Boolean(state.onboarding?.tourRewardClaimed) });
}

function renderGuidebookOverlay() {
  if (!dom.guidebookOverlay) return;
  if (!state.ui.guidebookOpen) {
    dom.guidebookOverlay.hidden = true;
    dom.guidebookOverlay.innerHTML = '';
    return;
  }
  dom.guidebookOverlay.hidden = false;
  dom.guidebookOverlay.innerHTML = `
    <div class="guidebook-card">
      ${renderGuidebookOverlayHtml(state, state.ui.guidebookTab || 'walk')}
    </div>
  `;
}

function renderQolModal() {
  if (!dom.qolModalOverlay) return;
  if (!activeQolModal) {
    dom.qolModalOverlay.hidden = true;
    dom.qolModalOverlay.innerHTML = '';
    return;
  }
  dom.qolModalOverlay.hidden = false;
  if (activeQolModal === 'deckControls') {
    dom.qolModalOverlay.innerHTML = `
      <div class="qol-modal-card" style="width:min(640px, 100%);">
        ${renderDeckControlsModalHtml()}
      </div>
    `;
    delete dom.qolModalOverlay.dataset.deckDiagramWired;
    wireDeckControlsDiagramInteractivity(dom.qolModalOverlay);
    return;
  }
  let inner = '';
  if (activeQolModal === 'questionJar') {
    inner = renderQuestionJarSection(state, getPartnerDisplayName);
  } else if (activeQolModal === 'calendar') {
    inner = renderCalendarSection(state);
  } else if (activeQolModal === 'spinner') {
    inner = renderSpinnerWheelSection(state);
  }
  dom.qolModalOverlay.innerHTML = `
    <div class="qol-modal-card">
      <div style="display:flex; justify-content:flex-end;">
        <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="close-qol-modal" aria-label="Close modal">
          ${renderIcon('close', 14)}
          <span>Close</span>
        </button>
      </div>
      ${inner}
    </div>
  `;
}

function renderCoopInviteBanner() {
  const pending = state.ui.pendingInvite;
  const waiting = state.ui.waitingInvite;

  if (!pending && !waiting) {
    dom.coopInviteBanner.hidden = true;
    return;
  }

  dom.coopInviteBanner.hidden = false;

  if (pending) {
    dom.coopInviteBanner.innerHTML = `
      <div class="coop-invite-banner__info">
        <span class="icon-wrap">${renderIcon(getGameCatalogItem(pending.gameId).icon, 24)}</span>
        <div>
          <div class="coop-invite-banner__text">${escapeHtml(pending.fromName)} invites you to Co-Op ${escapeHtml(pending.gameName)}!</div>
          <div class="coop-invite-banner__sub">Live Partner Ghost Cursors &amp; 2x Harmony Bonus</div>
        </div>
      </div>
      <div class="coop-invite-banner__actions">
        <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-action="accept-coop-invite">
          ${renderIcon('heart', 14)}
          <span>Join Together!</span>
        </button>
        <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat" data-action="decline-coop-invite">
          <span>Later</span>
        </button>
      </div>
    `;
    return;
  }

  dom.coopInviteBanner.innerHTML = `
    <div class="coop-invite-banner__info">
      <span class="icon-wrap">${renderIcon(getGameCatalogItem(waiting.gameId).icon, 22)}</span>
      <div>
        <div class="coop-invite-banner__text">Invited ${escapeHtml(state.partnerName || 'Maya')} to Co-Op ${escapeHtml(waiting.gameName)}...</div>
        <div class="coop-invite-banner__sub">Waiting for partner to tap Join Together!</div>
      </div>
    </div>
    <div class="coop-invite-banner__actions">
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat" data-action="cancel-coop-invite">
        <span>Cancel</span>
      </button>
    </div>
  `;
}

/* ==========================================================================
   Render: Living Diorama, Walkable Co-Op Avatars & Autonomous Pet Stage
   ========================================================================== */

function buildWalkableAvatarStageMarkup(renderState) {
  const rawDuo = renderDuoStageInRoom(renderState);
  if (rawDuo && rawDuo.includes('data-avatar-actor="you"')) {
    return rawDuo;
  }

  // Wrap chibi avatars in coop.js's 60fps actor transform nodes so walking, facing flips,
  // overhead speech bubbles, and proximity duets always run at 60fps!
  const actors = coopCtrl?.getActors?.() || {
    you: { x: 164, y: 346, facing: 1, moving: false, pose: 'idle', expression: 'idle', activityPose: null, seatId: null, seatSlot: null, seatDepthY: null, seatScale: null },
    her: { x: 244, y: 346, facing: -1, moving: false, pose: 'idle', expression: 'idle', activityPose: null, seatId: null, seatSlot: null, seatDepthY: null, seatScale: null },
  };

  const youDepthY = Number.isFinite(actors.you.seatDepthY) ? actors.you.seatDepthY : actors.you.y;
  const herDepthY = Number.isFinite(actors.her.seatDepthY) ? actors.her.seatDepthY : actors.her.y;
  const order = youDepthY <= herDepthY ? ['you', 'her'] : ['her', 'you'];
  const groups = order.map((who) => {
    const actor = actors[who];
    const look = renderState.avatars[who];
    const reaction = state.ui.avatarReactions[who] || {};
    const expr = reaction.expression && reaction.expression !== 'idle'
      ? reaction.expression
      : (actor.expression || 'idle');
    const animCls = reaction.anim ? ` ${reaction.anim}` : '';
    const isSeated = Boolean(actor.seatId) || actor.pose === 'seated' || actor.pose === 'sit';
    const walkCls = actor.moving && !isSeated ? ' is-walking' : '';
    const seatedCls = isSeated ? ' is-seated' : '';
    const facingDir = actor.facing < 0 ? -1 : 1;
    const depthY = Number.isFinite(actor.seatDepthY) ? Math.round(actor.seatDepthY) : Math.round(actor.y);
    const scaleVal = Number.isFinite(actor.seatScale) ? Number(actor.seatScale).toFixed(3) : '0.600';
    const chibi = renderChibiAvatar(look, {
      who,
      expression: expr,
      seated: isSeated,
      activityPose: actor.activityPose || null,
      flipX: false,
      standalone: false,
      speechText: reaction.speechText || '',
    });

    return `
      <g class="coop-actor duo-avatar-hit duo-avatar-${who}${walkCls}${seatedCls}${animCls}"
         id="coop-actor-${who}"
         data-avatar-actor="${who}"
         data-action="tap-avatar"
         data-who="${who}"
         data-depth-y="${depthY}"
         data-facing="${facingDir < 0 ? 'left' : 'right'}"
         data-pose="${escapeHtml(actor.pose || 'idle')}"
         transform="translate(${actor.x.toFixed(1)}, ${actor.y.toFixed(1)})"
         style="cursor:pointer"
         role="button"
         tabindex="0"
         aria-label="${who === 'her' ? 'Tap partner avatar' : 'Tap your avatar'}">
        <g class="coop-actor-motion">
          <g class="chibi-walk-rig">
            <g class="coop-actor-pose-rig" transform="scale(${scaleVal})">
              <g class="coop-actor-flip-box" data-avatar-flip transform="scale(${facingDir}, 1)">
                <g transform="translate(-60, -138)">
                  ${chibi}
                  <rect x="12" y="8" width="96" height="136" rx="28" fill="transparent" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    `;
  });

  return `<g class="duo-stage coop-walk-stage" data-room="${escapeHtml(state.activeRoomId)}">${groups.join('')}</g>`;
}

function syncDioramaViewportPalette(renderState) {
  if (!dom.dioramaViewport) return;
  const activeDest = getActiveDestination(renderState);
  if (activeDest) {
    const mode = renderState.lighting === 'night' ? 'dusk' : (renderState.lighting || 'day');
    const destPal = {
      dest_paris: {
        day: ['#72C8FF', '#FFF5E0', '#F7E5D0', '#DEC0A2'],
        golden: ['#F6A89E', '#FFF2D0', '#F2D6BE', '#D6B094'],
        dusk: ['#434B82', '#F2B5C6', '#DAC4B8', '#BE9E92'],
      },
      dest_beach: {
        day: ['#54C7FF', '#C6F3F6', '#FFF0C4', '#ECC780'],
        golden: ['#FF9D7A', '#FFF5C4', '#F8DFAA', '#DEBA78'],
        dusk: ['#5163A8', '#FFD2A6', '#DFC8A6', '#C2A67C'],
      },
      dest_kyoto: {
        day: ['#88CEF8', '#FFF6EA', '#EEE3D4', '#CEBCAC'],
        golden: ['#F5A69E', '#FFF4DE', '#E6D6C4', '#C6B09E'],
        dusk: ['#474E86', '#F6BED0', '#D4C2BC', '#B6A09A'],
      },
      dest_alps: {
        day: ['#6CB9F0', '#F2FAFF', '#D9A87E', '#A8744E'],
        golden: ['#F5A69E', '#E8F2FC', '#D29E76', '#A06A46'],
        dusk: ['#3E4D88', '#DAE8FA', '#B88D6E', '#8E6246'],
      },
      dest_santorini: {
        day: ['#58B0F8', '#E2F3FF', '#F2F7FC', '#C8DCF0'],
        golden: ['#FF9E8A', '#FFF2D6', '#F0ECF5', '#C2D4EB'],
        dusk: ['#344C8C', '#D89DB8', '#DCE6F2', '#A8BED8'],
      },
      dest_aurora: {
        day: ['#34548C', '#CCF0E8', '#DAE8F4', '#ACC4DC'],
        golden: ['#2A3E78', '#C6DCE8', '#D0E0EE', '#A0BAD2'],
        dusk: ['#162244', '#58CCA8', '#C4D8EA', '#94B0C8'],
      },
      dest_venice: {
        day: ['#8AC8EC', '#F6DEC8', '#D89674', '#B47458'],
        golden: ['#F0A88E', '#F8D4B2', '#C88668', '#A2644B'],
        dusk: ['#344B76', '#7E82A8', '#9F6D5B', '#785043'],
      },
      dest_seoul: {
        day: ['#7090C8', '#DEC8E6', '#7A7E8C', '#585D6E'],
        golden: ['#4C5890', '#D09FA8', '#6B6E7D', '#4C4F5C'],
        dusk: ['#24305C', '#9E7CA6', '#565A68', '#3B3F4C'],
      },
      dest_tuscany: {
        day: ['#72C2F0', '#F8E8B4', '#DF956B', '#B8724F'],
        golden: ['#EB9E78', '#FAD298', '#CE845C', '#A66442'],
        dusk: ['#3B4C7A', '#C8A692', '#A66E54', '#7C503C'],
      },
      dest_maldives: {
        day: ['#58C8F0', '#BFF6F0', '#DEC09A', '#BA9870'],
        golden: ['#F2A48E', '#FBE0B4', '#CCA884', '#A68462'],
        dusk: ['#2A4878', '#5EA8B2', '#9C8A76', '#766658'],
      },
    }[activeDest.id]?.[mode];
    if (destPal) {
      dom.dioramaViewport.style.setProperty('--vp-wall', destPal[0]);
      dom.dioramaViewport.style.setProperty('--vp-wall-low', destPal[1]);
      dom.dioramaViewport.style.setProperty('--vp-floor', destPal[2]);
      dom.dioramaViewport.style.setProperty('--vp-floor-low', destPal[3]);
      return;
    }
  }
  const style = renderState.roomStyle || {};
  const wallObj = WALLPAPERS.find((w) => w.id === style.wallId) || WALLPAPERS[0];
  const floorObj = FLOORINGS.find((f) => f.id === style.floorId) || FLOORINGS[0];
  const skyObj = SKY_VIEWS.find((s) => s.id === style.skyId) || SKY_VIEWS[0];
  const isGarden = renderState.activeRoomId === 'garden';
  const topWall = isGarden
    ? (renderState.lighting === 'night' ? '#222B4A' : renderState.lighting === 'dusk' ? '#364166' : renderState.lighting === 'golden' ? '#F3B88D' : (skyObj?.primary || '#CDE8F8'))
    : (wallObj?.primary || '#FFF9F0');
  const lowWall = isGarden
    ? (renderState.lighting === 'night' ? '#383B60' : renderState.lighting === 'dusk' ? '#584B78' : (skyObj?.secondary || '#EBF6FC'))
    : (wallObj?.secondary || '#FDF0DA');
  const topFloor = floorObj?.primary || '#D9A16C';
  const lowFloor = floorObj?.secondary || '#E2AE7B';

  dom.dioramaViewport.style.setProperty('--vp-wall', topWall);
  dom.dioramaViewport.style.setProperty('--vp-wall-low', lowWall);
  dom.dioramaViewport.style.setProperty('--vp-floor', topFloor);
  dom.dioramaViewport.style.setProperty('--vp-floor-low', lowFloor);
}

function renderRoom({ force = false } = {}) {
  const renderState = buildRenderState();
  const sig = getRoomRenderSignature(renderState);
  const roomId = renderState.activeRoomId || 'bakery';
  const existingSvg = dom.dioramaStage?.querySelector?.('.room-diorama-svg');

  syncDioramaViewportPalette(renderState);
  syncCinemaPowerState();

  if (!force && existingSvg && sig === lastRenderedRoomSig) {
    applyRoomFxToSvg(existingSvg, roomId);
    houseFeatures?.syncLivingTvStageOverlay?.();
    return;
  }

  const avatarStageMarkup = buildWalkableAvatarStageMarkup(renderState);
  const petStageMarkup = renderPetStageInRoom(renderState);

  let roomSvg = artRoom.renderRoomDiorama(renderState, avatarStageMarkup, petStageMarkup);

  // Defensive check: only inject petStageMarkup if neither room-pet-actor- nor room-pet-stage is present
  if (
    petStageMarkup &&
    typeof roomSvg === 'string' &&
    !roomSvg.includes('id="room-pet-actor-') &&
    !roomSvg.includes('id="room-pet-stage"')
  ) {
    const idx = roomSvg.lastIndexOf('</svg>');
    if (idx !== -1) {
      roomSvg = `${roomSvg.slice(0, idx)}${petStageMarkup}${roomSvg.slice(idx)}`;
    }
  }

  dom.dioramaStage.innerHTML = roomSvg;
  lastRenderedRoomSig = sig;

  const nextSvg = dom.dioramaStage?.querySelector?.('.room-diorama-svg');
  if (nextSvg) {
    applyRoomFxToSvg(nextSvg, roomId);
  }

  // Keep 60fps walk controller, pet controller, and live Living Room TV overlay cleanly bound after SVG swap
  coopCtrl?.syncRoomDom?.();
  petCtrl?.syncAfterRoomRender?.();
  houseFeatures?.syncLivingTvStageOverlay?.();
}

/* ==========================================================================
   Render: Dream Jar Popover & Locked Room Unlock Popover
   ========================================================================== */

function renderJarPopover() {
  if (!state.ui.jarPopoverOpen) {
    dom.jarPopover.hidden = true;
    dom.jarPopover.innerHTML = '';
    return;
  }
  dom.jarPopover.hidden = false;

  const jar = getDreamJarStatus(state);
  const partnerName = state.partnerName || 'Maya';

  if (jar.isAllMaxed) {
    dom.jarPopover.innerHTML = `
      <span class="washi-tape washi-tape--matcha" aria-hidden="true"></span>
      <div class="jar-popover__head">
        <div class="jar-popover__thumb">${renderIcon('jarStar', 34)}</div>
        <div class="jar-popover__meta">
          <div class="jar-popover__eyebrow">Dream Jar Complete</div>
          <h2 class="jar-popover__title">Every Room &amp; Corner Is Cozy!</h2>
          <div class="jar-popover__sub">You and ${escapeHtml(partnerName)} upgraded every nook together.</div>
        </div>
        <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat jar-popover__close" data-action="close-jar-popover" aria-label="Close">
          ${renderIcon('close', 15)}
        </button>
      </div>
    `;
    return;
  }

  const matsHtml = jar.materials.length > 0
    ? `<div class="jar-mats">
        ${jar.materials.map((m) => {
          const totalAvailable = m.inJar + m.inPantry;
          const met = m.satisfiedWithPantry;
          return `
            <span class="cost-pill ${met ? 'is-met' : 'is-short'}">
              ${renderIcon(m.icon, 14)}
              <span>${Math.min(m.needed, totalAvailable)}/${m.needed} ${escapeHtml(m.label)}</span>
              ${met ? renderIcon('check', 12) : ''}
            </span>
          `;
        }).join('')}
      </div>`
    : '';

  const shortMat = jar.materials.find((m) => !m.satisfiedWithPantry);
  const canTossCoins = jar.coinsRemaining > 0 && state.coins > 0;
  const canTossAnyMat = jar.materials.some((m) => !m.satisfiedInJar && m.inPantry > 0);
  const tossStep = ECONOMY_CONFIG.dreamJarChipStep || 25;
  const tossAmount = Math.min(tossStep, jar.coinsRemaining, state.coins);

  let primaryBtnHtml = '';
  if (jar.isReadyToBuild) {
    primaryBtnHtml = `
      <button type="button" class="cozy-btn cozy-btn--matcha cozy-btn--primary" data-action="claim-dream-jar">
        ${renderIcon('sparkle', 16)}
        <span>${jar.kind === 'room' ? 'Unlock Room &amp; Snap Photo!' : 'Build Together &amp; Snap Photo!'}</span>
      </button>
    `;
  } else if (canTossCoins || canTossAnyMat) {
    const label = canTossCoins && canTossAnyMat
      ? `Toss +${tossAmount} Coins &amp; Materials In`
      : canTossCoins
        ? `Toss +${tossAmount} Coins In`
        : 'Toss Materials In';
    primaryBtnHtml = `
      <button type="button" class="cozy-btn cozy-btn--terracotta cozy-btn--primary" data-action="toss-dream-jar">
        ${renderIcon('jar', 16)}
        <span>${label}</span>
      </button>
    `;
  } else if (shortMat) {
    primaryBtnHtml = `
      <button type="button" class="cozy-btn cozy-btn--butter cozy-btn--primary" data-action="launch-game" data-game-id="${shortMat.gameId}">
        ${renderIcon(shortMat.icon, 16)}
        <span>${escapeHtml(shortMat.gameName)} for ${escapeHtml(shortMat.label)}</span>
      </button>
    `;
  } else {
    primaryBtnHtml = `
      <button type="button" class="cozy-btn cozy-btn--butter cozy-btn--primary" data-action="open-drawer" data-drawer="play">
        ${renderIcon('play', 16)}
        <span>Play Mini-Games for Coins</span>
      </button>
    `;
  }

  const thumbHtml = jar.kind === 'room'
    ? renderIcon(jar.room.icon, 32)
    : artRoom.renderSpotThumbnail(jar.spot.id, jar.targetTier);

  const eyebrow = jar.kind === 'room'
    ? 'Shared Room Dream Jar'
    : `Shared Dream Jar · Tier ${jar.targetTier}`;

  dom.jarPopover.innerHTML = `
    <span class="washi-tape" aria-hidden="true"></span>
    <div class="jar-popover__head">
      <div class="jar-popover__thumb">${thumbHtml}</div>
      <div class="jar-popover__meta">
        <div class="jar-popover__eyebrow">${escapeHtml(eyebrow)}</div>
        <h2 class="jar-popover__title">${escapeHtml(jar.tierCfg.name)}</h2>
        <div class="jar-popover__sub">${escapeHtml(jar.kind === 'room' ? jar.room.desc : jar.spot.name)}</div>
      </div>
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat jar-popover__close" data-action="close-jar-popover" aria-label="Close Dream Jar">
        ${renderIcon('close', 15)}
      </button>
    </div>

    <div class="dual-bar" style="height: 11px;">
      <span class="dual-bar__seg dual-bar__seg--you" style="width:${jar.youPercent.toFixed(1)}%"></span>
      <span class="dual-bar__seg dual-bar__seg--her" style="width:${jar.herPercent.toFixed(1)}%"></span>
    </div>

    <div class="jar-split-row tabular">
      <span class="jar-legend"><span class="jar-dot jar-dot--you"></span> You: ${jar.youCoins}</span>
      <span class="jar-legend"><span class="jar-dot jar-dot--her"></span> ${escapeHtml(partnerName)}: ${jar.herCoins}</span>
      <span>${jar.coinsRemaining === 0 ? 'Coins Full!' : `${jar.coinsRemaining} to go`}</span>
    </div>

    ${matsHtml}

    <div class="jar-actions">
      ${primaryBtnHtml}
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat" data-action="change-jar-goal">
        ${renderIcon('pin', 14)}
        <span>Change</span>
      </button>
    </div>
  `;
}

function renderRoomUnlockPopover() {
  const roomId = state.ui.roomUnlockModal;
  if (!roomId || isRoomUnlocked(state, roomId)) {
    dom.roomUnlockPopover.hidden = true;
    dom.roomUnlockPopover.innerHTML = '';
    return;
  }

  dom.roomUnlockPopover.hidden = false;
  const room = getRoomConfig(roomId);
  const isPinned = state.dreamJar.kind === 'room' && state.dreamJar.roomId === room.id;
  const jarCoins = isPinned ? (state.dreamJar.youCoins || 0) + (state.dreamJar.herCoins || 0) : 0;
  const remaining = Math.max(0, room.unlockCoins - jarCoins);
  const canAfford = state.coins >= remaining;

  dom.roomUnlockPopover.innerHTML = `
    <span class="washi-tape washi-tape--matcha" aria-hidden="true"></span>
    <div class="jar-popover__head">
      <div class="jar-popover__thumb">${renderIcon(room.icon, 32)}</div>
      <div class="jar-popover__meta">
        <div class="jar-popover__eyebrow">Expand Your Cottage</div>
        <h2 class="jar-popover__title">${escapeHtml(room.name)}</h2>
        <div class="jar-popover__sub">${escapeHtml(room.desc)}</div>
      </div>
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat jar-popover__close" data-action="close-room-unlock" aria-label="Close">
        ${renderIcon('close', 15)}
      </button>
    </div>

    <div class="cost-pills" style="margin-bottom: 10px;">
      <span class="cost-pill ${canAfford ? 'is-met' : 'is-short'}">
        ${renderIcon('coin', 14)}
        <span>${jarCoins > 0 ? `${remaining} Coins (${jarCoins} in Jar)` : `${room.unlockCoins} Honey Coins`}</span>
      </span>
      <span class="cost-pill is-met">
        ${renderIcon('decor', 14)}
        <span>${room.spots.length} Upgradeable Spots Included</span>
      </span>
    </div>

    <div class="jar-actions">
      ${canAfford ? `
        <button type="button" class="cozy-btn cozy-btn--matcha cozy-btn--primary" data-action="confirm-unlock-room" data-room-id="${room.id}">
          ${renderIcon('sparkle', 16)}
          <span>Unlock Room Now (${remaining})</span>
        </button>
      ` : `
        <button type="button" class="cozy-btn cozy-btn--terracotta cozy-btn--primary" data-action="pin-room-dream-jar" data-room-id="${room.id}">
          ${renderIcon('pin', 16)}
          <span>${isPinned ? 'Pinned to Dream Jar!' : 'Pin Room to Dream Jar'}</span>
        </button>
      `}
      ${canAfford && !isPinned ? `
        <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat" data-action="pin-room-dream-jar" data-room-id="${room.id}">
          ${renderIcon('pin', 14)}
          <span>Pin to Jar</span>
        </button>
      ` : ''}
    </div>
  `;
}

/* ==========================================================================
   Render: Pantry Strip & Background Swatch Fallback Helper
   ========================================================================== */

function renderPantryStripHtml() {
  return `
    <div class="pantry-strip tabular" aria-label="Craft Pantry Materials">
      <span class="pantry-chip" title="Fresh Berries">${renderIcon('berries', 14)}<span>${state.materials.berries}</span></span>
      <span class="pantry-chip" title="Cozy Yarn">${renderIcon('yarn', 14)}<span>${state.materials.yarn}</span></span>
      <span class="pantry-chip" title="Honey Oak">${renderIcon('oak', 14)}<span>${state.materials.oak}</span></span>
    </div>
  `;
}

function renderSafeBgSwatchSVG(category, item) {
  if (typeof artRoom.renderBackgroundSwatchSVG === 'function') {
    try {
      const svg = artRoom.renderBackgroundSwatchSVG(category, item.id, state.lighting);
      if (typeof svg === 'string' && svg.includes('<svg')) {
        return svg;
      }
    } catch {
      // Fallback below
    }
  }
  const p = item.primary || '#FFF9F0';
  const s = item.secondary || '#EAD6B7';
  const t = item.trim || '#C89B6E';
  return `
    <svg viewBox="0 0 120 75" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="120" height="75" fill="${p}"/>
      <rect y="48" width="120" height="27" fill="${s}" opacity="0.82"/>
      <line x1="0" y1="48" x2="120" y2="48" stroke="${t}" stroke-width="3"/>
      <circle cx="24" cy="24" r="9" fill="${s}" opacity="0.55"/>
      <circle cx="96" cy="22" r="6" fill="${t}" opacity="0.45"/>
    </svg>
  `;
}

/* ==========================================================================
   Render: Notebook Panels (Decor / Closet / Pets / Rewards / Co-Op)
   ========================================================================== */

function renderDecorDrawer() {
  const activeRoom = getActiveRoom(state);
  const subTab = state.ui.decorSubTab || 'spots';
  const roomStyle = getEffectiveRoomStyle(state, activeRoom.id);

  const subTabs = [
    { id: 'spots',  label: `Spots (${activeRoom.spots.length})`, icon: 'decor' },
    { id: 'walls',  label: `Walls (${WALLPAPERS.length})`,       icon: 'wallpaper' },
    { id: 'floors', label: `Floors (${FLOORINGS.length})`,       icon: 'floor' },
    { id: 'skies',  label: `Sky (${SKY_VIEWS.length})`,          icon: 'windowView' },
  ];

  let bodyHtml = '';
  let filterBarHtml = '';

  if (subTab === 'spots') {
    const roomSpots = getActiveRoomSpots(state);
    const validFilter = state.ui.decorFilter === 'all' || roomSpots.some((s) => s.id === state.ui.decorFilter);
    const activeFilter = validFilter ? state.ui.decorFilter : 'all';

    const filters = [
      { id: 'all', label: 'All' },
      ...roomSpots.map((s) => ({ id: s.id, label: s.shortLabel })),
    ];

    filterBarHtml = `
      <div class="drawer-subbar folder-tab-bar" role="tablist" aria-label="Filter room spots">
        ${filters.map((f) => `
          <button
            type="button"
            class="filter-pill folder-tab ${activeFilter === f.id ? 'is-active' : ''}"
            data-action="set-decor-filter"
            data-filter="${f.id}"
            role="tab"
            aria-selected="${activeFilter === f.id}"
          >${escapeHtml(f.label)}</button>
        `).join('')}
      </div>
    `;

    const visibleSpots = activeFilter === 'all'
      ? roomSpots
      : roomSpots.filter((s) => s.id === activeFilter);

    bodyHtml = `<div class="decor-list">${visibleSpots.map((spot) => {
      const spotState = state.spots[spot.id] || { unlockedTier: 0, activeTier: 0 };
      const nextTier = spotState.unlockedTier + 1;
      const hasNext = nextTier < spot.tiers.length;
      const isPreviewing = state.ui.preview?.type === 'decor' && state.ui.preview.spotId === spot.id;

      const unlockedPills = [];
      for (let t = 0; t <= spotState.unlockedTier; t += 1) {
        const equipped = spotState.activeTier === t && !isPreviewing;
        unlockedPills.push(`
          <button
            type="button"
            class="tier-chip ${equipped ? 'is-equipped' : ''}"
            data-action="equip-spot-tier"
            data-spot-id="${spot.id}"
            data-tier="${t}"
            title="${escapeHtml(spot.tiers[t].name)}"
          >
            ${equipped ? renderIcon('check', 11) : ''}
            <span>T${t}</span>
          </button>
        `);
      }

      let upgradeSection = '';
      if (!hasNext) {
        upgradeSection = `
          <div class="spot-max-badge">
            ${renderIcon('sparkle', 16)}
            <span>Max Cozy Reached: ${escapeHtml(spot.tiers[spotState.activeTier].name)}</span>
          </div>
        `;
      } else {
        const breakdown = getUpgradeCostBreakdown(state, spot.id, nextTier);
        const nextCfg = breakdown.tierCfg;
        const isPinned = breakdown.isPinned;
        const coinMet = breakdown.coinsMissing === 0;
        const coinLabel = breakdown.jarCoins > 0
          ? `${breakdown.coinsNeededFromWallet} (${breakdown.jarCoins} in Jar)`
          : `${nextCfg.cost.coins}`;

        const costPills = [
          `<span class="cost-pill ${coinMet ? 'is-met' : 'is-short'}">${renderIcon('coin', 13)}<span>${coinLabel}</span></span>`,
          ...breakdown.matChecks.map((m) => `
            <span class="cost-pill ${m.met ? 'is-met' : 'is-short'}">
              ${renderIcon(m.icon, 13)}
              <span>${Math.min(m.stillNeeded, m.owned)}/${m.stillNeeded} ${escapeHtml(m.label)}</span>
            </span>
          `),
        ].join('');

        let actionBtns = '';
        if (!isPreviewing) {
          actionBtns = `
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--butter" data-action="preview-spot" data-spot-id="${spot.id}" data-tier="${nextTier}">
              ${renderIcon('sparkle', 14)}
              <span>Preview Live</span>
            </button>
          `;
        } else if (breakdown.canAfford) {
          actionBtns = `
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--matcha" data-action="upgrade-spot" data-spot-id="${spot.id}" data-tier="${nextTier}">
              ${renderIcon('check', 14)}
              <span>Upgrade Together</span>
            </button>
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat" data-action="clear-preview">Cancel</button>
          `;
        } else {
          actionBtns = `
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--terracotta" data-action="launch-game" data-game-id="${breakdown.shortcut.gameId}">
              ${renderIcon(breakdown.shortcut.icon, 14)}
              <span>${escapeHtml(breakdown.shortcut.label)}</span>
            </button>
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat" data-action="clear-preview">Done</button>
          `;
        }

        upgradeSection = `
          <div class="spot-upgrade-box">
            <div class="spot-thumb">${artRoom.renderSpotThumbnail(spot.id, nextTier)}</div>
            <div class="spot-upgrade-info">
              <div class="spot-upgrade-head">
                <div class="spot-upgrade-name">T${nextTier}: ${escapeHtml(nextCfg.name)}</div>
                <button
                  type="button"
                  class="pin-toggle ${isPinned ? 'is-pinned' : ''}"
                  data-action="pin-dream-jar"
                  data-spot-id="${spot.id}"
                  data-tier="${nextTier}"
                  aria-pressed="${isPinned}"
                >
                  ${renderIcon('pin', 12)}
                  <span>${isPinned ? 'Pinned' : 'Pin'}</span>
                </button>
              </div>
              <p class="spot-upgrade-desc">${escapeHtml(nextCfg.desc)}</p>
              <div class="cost-pills">${costPills}</div>
              <div class="spot-upgrade-actions">${actionBtns}</div>
            </div>
          </div>
        `;
      }

      return `
        <article class="spot-card ${isPreviewing ? 'is-previewing' : ''}" data-spot-card="${spot.id}">
          <div class="spot-card__top">
            <span class="spot-card__heading">${escapeHtml(spot.name)}</span>
            <div class="spot-tier-pills">${unlockedPills.join('')}</div>
          </div>
          ${upgradeSection}
        </article>
      `;
    }).join('')}</div>`;
  } else {
    const configByTab = {
      walls:  { list: WALLPAPERS, owned: state.ownedWalls,  equippedId: roomStyle.wallId,  previewType: 'wall',  swatchCat: 'wall',  label: 'Wallpaper' },
      floors: { list: FLOORINGS,  owned: state.ownedFloors, equippedId: roomStyle.floorId, previewType: 'floor', swatchCat: 'floor', label: 'Flooring' },
      skies:  { list: SKY_VIEWS,  owned: state.ownedSkies,  equippedId: roomStyle.skyId,   previewType: 'sky',   swatchCat: 'sky',   label: 'Sky View' },
    }[subTab];

    const prev = state.ui.preview?.type === configByTab.previewType ? state.ui.preview : null;
    const baseStyle = state.roomStyles[activeRoom.id] || {};
    const baseEquippedId = subTab === 'walls' ? baseStyle.wallId : subTab === 'floors' ? baseStyle.floorId : baseStyle.skyId;

    if (prev) {
      const prevItem = configByTab.list.find((i) => i.id === prev.itemId);
      if (prevItem && !configByTab.owned.includes(prevItem.id)) {
        const access = canBuyItemHere(state, prevItem);
        const canBuy = state.coins >= prevItem.coins;
        filterBarHtml = `
          <div class="closet-tryon-bar">
            <span class="closet-tryon-bar__text">Trying: ${escapeHtml(prevItem.name)}</span>
            <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
            ${!access.allowed ? `
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--blueberry" data-action="open-travel">
                ${renderIcon('plane', 14)}
                <span>Fly to ${escapeHtml(access.destination?.shortLabel || 'Destination')}</span>
              </button>
            ` : canBuy ? `
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--matcha" data-action="buy-bg-swatch" data-bg-kind="${configByTab.previewType}" data-item-id="${prevItem.id}">
                ${renderIcon('coin', 14)}
                <span>Buy &amp; Apply (${prevItem.coins})</span>
              </button>
            ` : `
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--terracotta" data-action="launch-game" data-game-id="durian">
                ${renderIcon('play', 14)}
                <span>Play for Coins</span>
              </button>
            `}
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="clear-preview" aria-label="Cancel preview">Cancel</button>
            </div>
          </div>
        `;
      }
    }

    bodyHtml = `
      <div class="swatch-card-grid">
        ${configByTab.list.map((item) => {
          const owned = configByTab.owned.includes(item.id);
          const equipped = baseEquippedId === item.id && !prev;
          const trying = prev && prev.itemId === item.id;
          let badgeHtml = '';
          if (equipped) {
            badgeHtml = `<span class="closet-card__tag closet-card__tag--wearing">${renderIcon('check', 10)}<span>Active</span></span>`;
          } else if (trying) {
            badgeHtml = `<span class="closet-card__tag">${renderIcon('coin', 10)}<span>Tap to Buy ${item.coins}</span></span>`;
          } else if (owned) {
            badgeHtml = `<span class="closet-card__tag closet-card__tag--shared"><span>Owned</span></span>`;
          } else if (item.destinationId && getActiveDestination(state)?.id !== item.destinationId) {
            const dest = getDestinationConfig(item.destinationId);
            badgeHtml = `<span class="closet-card__tag closet-card__tag--dest">${renderIcon('plane', 10)}<span>${escapeHtml(dest?.shortLabel || 'Trip')} Only</span></span>`;
          } else {
            badgeHtml = `<span class="closet-card__tag">${renderIcon('coin', 10)}<span>${item.coins}</span></span>`;
          }

          return `
            <button
              type="button"
              class="bg-swatch-card ${equipped ? 'is-equipped' : ''} ${trying ? 'is-trying' : ''}"
              data-action="tap-bg-swatch"
              data-bg-kind="${configByTab.previewType}"
              data-item-id="${item.id}"
            >
              <span class="bg-swatch-card__art">${renderSafeBgSwatchSVG(configByTab.swatchCat, item)}</span>
              <span class="bg-swatch-card__name">${escapeHtml(item.name)}</span>
              <span class="bg-swatch-card__desc">${escapeHtml(item.desc)}</span>
              <span class="bg-swatch-card__foot">${badgeHtml}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  return `
    <span class="washi-tape washi-tape--matcha" aria-hidden="true"></span>
    <div class="drawer-header">
      <h2 class="drawer-title">
        <span class="icon-wrap">${renderIcon('decor', 18)}</span>
        <span>${escapeHtml(activeRoom.shortLabel)} Decor</span>
      </h2>
      ${renderPantryStripHtml()}
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat drawer-close-btn" data-action="close-drawer" aria-label="Close Decor">
        ${renderIcon('close', 15)}
      </button>
    </div>
    <div class="drawer-subbar folder-tab-bar" role="tablist" aria-label="Decor sections">
      ${subTabs.map((t) => `
        <button
          type="button"
          class="filter-pill folder-tab ${subTab === t.id ? 'is-active' : ''}"
          data-action="set-decor-subtab"
          data-subtab="${t.id}"
          role="tab"
          aria-selected="${subTab === t.id}"
        >
          ${renderIcon(t.icon, 13)}
          <span>${escapeHtml(t.label)}</span>
        </button>
      `).join('')}
    </div>
    ${filterBarHtml}
    <div class="drawer-scroll">${bodyHtml}</div>
  `;
}

function renderClosetDrawer() {
  const who = state.ui.closetWho;
  const partnerName = getPartnerDisplayName(state, 'her');
  const myName = getPartnerDisplayName(state, 'you');
  const category = state.ui.closetCategory;
  const activeLook = getEffectiveLook(state, who);
  const baseLook = state.avatars[who];
  const field = getClosetFieldForCategory(category);
  let items = CLOSET_CATALOG[category] || [];
  if (category === 'hairs') {
    const hairFilter = state.ui.hairStyleFilter || 'all';
    if (hairFilter !== 'all') {
      items = items.filter((h) => h.styleTag === hairFilter);
    }
  }
  const prev = state.ui.preview?.type === 'closet' && state.ui.preview.who === who ? state.ui.preview : null;

  let tryOnBarHtml = '';
  if (prev) {
    const prevItem = (CLOSET_CATALOG[prev.category] || []).find((i) => i.id === prev.itemId);
    if (prevItem && !isClosetOwned(state, prevItem.id)) {
      const access = canBuyItemHere(state, prevItem);
      const canBuy = state.coins >= prevItem.coins;
      tryOnBarHtml = `
        <div class="closet-tryon-bar">
          <span class="closet-tryon-bar__text">Trying: ${escapeHtml(prevItem.name)}</span>
          <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
          ${!access.allowed ? `
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--blueberry" data-action="open-travel">
              ${renderIcon('plane', 14)}
              <span>Fly to ${escapeHtml(access.destination?.shortLabel || 'Destination')}</span>
            </button>
          ` : canBuy ? `
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--blueberry" data-action="buy-closet-item" data-category="${prev.category}" data-item-id="${prevItem.id}">
              ${renderIcon('coin', 14)}
              <span>Buy &amp; Share (${prevItem.coins})</span>
            </button>
          ` : `
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--terracotta" data-action="launch-game" data-game-id="durian">
              ${renderIcon('play', 14)}
              <span>Play for Coins</span>
            </button>
          `}
            <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="clear-preview" aria-label="Cancel preview">Cancel</button>
          </div>
        </div>
      `;
    }
  }

  const cardsHtml = items.map((item) => {
    const owned = isClosetOwned(state, item.id);
    const equipped = baseLook[field] === item.id && !prev;
    const trying = prev && prev.category === category && prev.itemId === item.id;

    let tagHtml = '';
    if (equipped) {
      tagHtml = `<span class="closet-card__tag closet-card__tag--wearing">${renderIcon('check', 10)}<span>Wearing</span></span>`;
    } else if (trying) {
      tagHtml = `<span class="closet-card__tag">${renderIcon('coin', 10)}<span>Keep ${item.coins}</span></span>`;
    } else if (owned) {
      tagHtml = `<span class="closet-card__tag closet-card__tag--shared"><span>Shared</span></span>`;
    } else if (item.destinationId && getActiveDestination(state)?.id !== item.destinationId) {
      const dest = getDestinationConfig(item.destinationId);
      tagHtml = `<span class="closet-card__tag closet-card__tag--dest">${renderIcon('plane', 10)}<span>${escapeHtml(dest?.shortLabel || 'Trip')} Only</span></span>`;
    } else {
      tagHtml = `<span class="closet-card__tag">${renderIcon('coin', 10)}<span>${item.coins}</span></span>`;
    }

    return `
      <button
        type="button"
        class="closet-card ${equipped ? 'is-equipped' : ''} ${trying ? 'is-trying' : ''}"
        data-action="tap-closet-item"
        data-category="${category}"
        data-item-id="${item.id}"
      >
        <span class="closet-card__art">${renderClosetThumbnail(category, item.id, activeLook)}</span>
        <span class="closet-card__name">${escapeHtml(item.name)}</span>
        ${tagHtml}
      </button>
    `;
  }).join('');

  const styleDefs = [
    { id: 'masculine', label: 'Boy',      icon: 'styleBoy' },
    { id: 'feminine',  label: 'Girl',     icon: 'styleGirl' },
    { id: 'cozy',      label: 'Cozy Mix', icon: 'styleCozy' },
  ];
  const hairFilterHtml = category === 'hairs' ? `
    <div class="closet-style-row" role="group" aria-label="Filter hairstyles by style">
      ${[
        { id: 'all', label: 'All' },
        { id: 'masculine', label: 'Boy' },
        { id: 'feminine', label: 'Girl' },
        { id: 'cozy', label: 'Cozy' },
      ].map((hf) => `
        <button type="button" class="style-chip ${(state.ui.hairStyleFilter || 'all') === hf.id ? 'is-active' : ''}" data-action="set-hair-filter" data-hair-filter="${hf.id}">${hf.label}</button>
      `).join('')}
    </div>
  ` : '';

  return `
    <span class="washi-tape washi-tape--blueberry" aria-hidden="true"></span>
    <div class="drawer-header">
      <div class="closet-who-row">
        <div class="partner-toggle" role="group" aria-label="Dress up partner">
          <button type="button" class="partner-toggle__btn ${who === 'you' ? 'is-active' : ''}" data-action="set-closet-who" data-who="you" aria-pressed="${who === 'you'}">${escapeHtml(myName)}</button>
          <button type="button" class="partner-toggle__btn ${who === 'her' ? 'is-active' : ''}" data-action="set-closet-who" data-who="her" aria-pressed="${who === 'her'}">${escapeHtml(partnerName)}</button>
        </div>
        <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-action="match-looks" title="Copy outfit, hat &amp; prop to match">
          ${renderIcon('twins', 14)}
          <span>Match!</span>
        </button>
      </div>
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat drawer-close-btn" data-action="close-drawer" aria-label="Close Closet">
        ${renderIcon('close', 15)}
      </button>
    </div>

    <div class="drawer-subbar folder-tab-bar" role="tablist" aria-label="Closet categories">
      ${CLOSET_CATEGORIES.map((cat) => `
        <button type="button" class="filter-pill filter-pill--closet folder-tab ${category === cat.id ? 'is-active' : ''}" data-action="set-closet-category" data-category="${cat.id}" role="tab" aria-selected="${category === cat.id}">${escapeHtml(cat.label)}</button>
      `).join('')}
    </div>

    ${tryOnBarHtml}

    <div class="drawer-scroll">
      ${(category === 'hairs' || category === 'faces') ? `
        <div class="closet-style-row" role="group" aria-label="Character silhouette style">
          <span class="swatch-label">Style</span>
          ${styleDefs.map((s) => `
            <button type="button" class="style-chip ${(baseLook.style || (who === 'her' ? 'feminine' : 'masculine')) === s.id ? 'is-active' : ''}" data-action="set-avatar-style" data-style-id="${s.id}">
              ${renderIcon(s.icon, 13)}
              <span>${s.label}</span>
            </button>
          `).join('')}
        </div>
        ${hairFilterHtml}
        <div class="swatch-strip">
          <div class="swatch-group" role="group" aria-label="Skin tone">
            <span class="swatch-label">Skin</span>
            ${SKIN_TONES.map((tone) => `
              <button type="button" class="swatch-dot ${baseLook.skin === tone.id ? 'is-active' : ''}" style="background:${tone.fill};" data-action="set-avatar-skin" data-skin="${tone.id}" aria-label="${escapeHtml(tone.label)}" title="${escapeHtml(tone.label)}"></button>
            `).join('')}
          </div>
          <div class="swatch-group" role="group" aria-label="Hair color">
            <span class="swatch-label">Hair</span>
            ${HAIR_COLORS.map((hc) => `
              <button type="button" class="swatch-dot ${baseLook.hairColor === hc.id ? 'is-active' : ''}" style="background:${hc.fill};" data-action="set-avatar-haircolor" data-hair-color="${hc.id}" aria-label="${escapeHtml(hc.label)}" title="${escapeHtml(hc.label)}"></button>
            `).join('')}
          </div>
        </div>
      ` : ''}
      <div class="closet-grid sticker-cutout">${cardsHtml}</div>
    </div>
  `;
}

function renderPetsDrawer() {
  const effectivePet = getEffectivePetState(state);
  const ownedPets = state.pets.owned || ['pet_cat'];
  const activePetId = state.pets.activeId || 'pet_cat';
  const activeIds = Array.isArray(state.pets.activeIds) && state.pets.activeIds.length > 0
    ? state.pets.activeIds
    : [activePetId];
  const activeAccId = state.pets.accessories?.[activePetId] || 'pacc_none';

  const petCardsHtml = PETS_CATALOG.map((pet) => {
    const owned = ownedPets.includes(pet.id);
    const inRoom = activeIds.includes(pet.id);
    const isFocused = activePetId === pet.id;
    const isPreviewing = state.ui.preview?.type === 'pet' && state.ui.preview.petId === pet.id;
    const displayName = state.pets.names?.[pet.id] || pet.defaultName;
    const accForPet = state.pets.accessories?.[pet.id] || 'pacc_none';

    let btnHtml = '';
    if (inRoom) {
      btnHtml = activeIds.length > 1
        ? `<button type="button" class="cozy-btn cozy-btn--xs cozy-btn--matcha" data-action="toggle-pet-in-room" data-pet-id="${pet.id}" title="Tap to let ${escapeHtml(displayName)} rest">${renderIcon('check', 10)}<span>In Room</span></button>`
        : `<span class="closet-card__tag closet-card__tag--wearing">${renderIcon('check', 10)}<span>In Room</span></span>`;
    } else if (owned) {
      btnHtml = `<button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="toggle-pet-in-room" data-pet-id="${pet.id}">Bring Out</button>`;
    } else if (isPreviewing && state.coins >= pet.coins) {
      btnHtml = `<button type="button" class="cozy-btn cozy-btn--xs cozy-btn--terracotta" data-action="adopt-pet" data-pet-id="${pet.id}">${renderIcon('coin', 12)}<span>Adopt (${pet.coins})</span></button>`;
    } else {
      btnHtml = `<button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="tap-pet-card" data-pet-id="${pet.id}">${renderIcon('coin', 12)}<span>${isPreviewing ? `Need ${pet.coins}` : `Meet (${pet.coins})`}</span></button>`;
    }

    return `
      <article class="pet-card ${inRoom ? 'is-active' : ''} ${isFocused ? 'is-focused' : ''}">
        <button type="button" class="pet-card__head" ${owned ? `data-action="focus-pet" data-pet-id="${pet.id}" title="Focus ${escapeHtml(displayName)} for care &amp; accessories"` : 'disabled'}>
          <span class="pet-card__art">${renderPetThumbnail(pet.id, accForPet)}</span>
          <div style="min-width:0; flex:1;">
            <div class="pet-card__name">${escapeHtml(displayName)}</div>
            <div class="pet-card__species">${escapeHtml(pet.species)}</div>
          </div>
        </button>
        <p class="pet-card__desc">${escapeHtml(pet.desc)}</p>
        <div style="margin-top:auto; display:flex; gap:4px; align-items:center;">${btnHtml}</div>
      </article>
    `;
  }).join('');

  const accCardsHtml = PET_ACCESSORIES.map((acc) => {
    const owned = state.ownedPetAccessories.includes(acc.id);
    const equipped = activeAccId === acc.id && state.ui.preview?.type !== 'petAcc';
    const trying = state.ui.preview?.type === 'petAcc' && state.ui.preview.itemId === acc.id;

    let tagHtml = '';
    if (equipped) {
      tagHtml = `<span class="closet-card__tag closet-card__tag--wearing">${renderIcon('check', 10)}<span>Wearing</span></span>`;
    } else if (owned) {
      tagHtml = `<span class="closet-card__tag closet-card__tag--shared"><span>Owned</span></span>`;
    } else if (acc.destinationId && getActiveDestination(state)?.id !== acc.destinationId) {
      const dest = getDestinationConfig(acc.destinationId);
      tagHtml = `<span class="closet-card__tag closet-card__tag--dest">${renderIcon('plane', 10)}<span>${escapeHtml(dest?.shortLabel || 'Trip')} Only</span></span>`;
    } else if (trying) {
      tagHtml = `<span class="closet-card__tag">${renderIcon('coin', 10)}<span>Buy ${acc.coins}</span></span>`;
    } else {
      tagHtml = `<span class="closet-card__tag">${renderIcon('coin', 10)}<span>${acc.coins}</span></span>`;
    }

    return `
      <button
        type="button"
        class="closet-card ${equipped ? 'is-equipped' : ''} ${trying ? 'is-trying' : ''}"
        data-action="tap-pet-accessory"
        data-acc-id="${acc.id}"
      >
        <span class="closet-card__art">${renderPetAccessoryThumbnail(acc.id)}</span>
        <span class="closet-card__name">${escapeHtml(acc.name)}</span>
        ${tagHtml}
      </button>
    `;
  }).join('');

  return `
    <span class="washi-tape washi-tape--rose" aria-hidden="true"></span>
    <div class="drawer-header">
      <h2 class="drawer-title">
        <span class="icon-wrap">${renderIcon('paw', 18)}</span>
        <span>Our Pets</span>
      </h2>
      <span class="pantry-strip tabular">${activeIds.length}/${MAX_ACTIVE_PETS} Out | ${ownedPets.length}/${PETS_CATALOG.length} Adopted</span>
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat drawer-close-btn" data-action="close-drawer" aria-label="Close Pets">
        ${renderIcon('close', 15)}
      </button>
    </div>

    <div class="drawer-scroll">
      <div class="pet-hero-card">
        <div class="pet-hero-top">
          <div class="pet-hero-thumb">${renderPetThumbnail(effectivePet.petId, effectivePet.accessoryId)}</div>
          <div class="pet-hero-meta">
            <form id="pet-rename-form" class="pet-rename-form">
              <input
                id="pet-name-input"
                class="pet-rename-input"
                type="text"
                maxlength="18"
                value="${escapeHtml(effectivePet.name)}"
                aria-label="Pet name"
                ${!ownedPets.includes(effectivePet.petId) ? 'disabled' : ''}
              >
              <button type="submit" class="cozy-btn cozy-btn--xs cozy-btn--oat" ${!ownedPets.includes(effectivePet.petId) ? 'disabled' : ''}>Rename</button>
            </form>
            <div class="pet-meters">
              <div class="pet-meter">
                <span>Belly ${state.petCare.hunger}%</span>
                <span class="pet-meter__track"><span class="pet-meter__fill pet-meter__fill--hunger" style="transform:scaleX(${(Math.max(0, Math.min(100, Number(state.petCare.hunger || 0))) / 100).toFixed(4)})"></span></span>
              </div>
              <div class="pet-meter">
                <span>Cuddles ${state.petCare.affection}%</span>
                <span class="pet-meter__track"><span class="pet-meter__fill pet-meter__fill--love" style="transform:scaleX(${(Math.max(0, Math.min(100, Number(state.petCare.affection || 0))) / 100).toFixed(4)})"></span></span>
              </div>
            </div>
          </div>
        </div>
        <div class="pet-care-actions">
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="pet-feed">
            ${renderIcon('petBowl', 13)}
            <span>Feed</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--rose" data-action="pet-cuddle">
            ${renderIcon('heart', 13)}
            <span>Pet</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--matcha" data-action="pet-brush">
            ${renderIcon('brush', 13)}
            <span>Brush</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--lavender" data-action="pet-double" title="Co-Op Double Petting Bonus (+10 Coins)">
            ${renderIcon('sparkle', 13)}
            <span>2x Pet</span>
          </button>
        </div>
      </div>

      <div class="section-label">
        <span>Who's Wandering the House</span>
        ${ownedPets.length > 1 && activeIds.length < Math.min(ownedPets.length, MAX_ACTIVE_PETS)
          ? `<button type="button" class="cozy-btn cozy-btn--xs cozy-btn--matcha" data-action="bring-all-pets">Bring Up To ${MAX_ACTIVE_PETS}</button>`
          : `<span>Up to ${MAX_ACTIVE_PETS} out at once</span>`}
      </div>
      <div class="pet-grid">${petCardsHtml}</div>

      <div class="section-label">
        <span>Little Hats &amp; Collars</span>
      </div>
      <div class="closet-grid">${accCardsHtml}</div>
    </div>
  `;
}

function renderUsDrawer() {
  ensureRewardsState(state);
  ensureLivingHomeState(state);
  const subtab = ['today', 'gifts', 'memories'].includes(state.ui.usSubtab) ? state.ui.usSubtab : 'today';
  const partnerOnline = Boolean(state.ui.netStatus.partnerOnline);
  const partnerName = getPartnerDisplayName(state, state.activePov === 'her' ? 'you' : 'her');
  const inviteUrl = buildPartnerInviteUrl(state.roomCode, state.activePov);
  const cozy = computeHouseCozyLevel(state);
  const trace = state.partnerTrace || {};
  const unreadMailCount = countUnreadArrivedMail(state);
  const unreadGiftOrNote = Boolean(
    trace.unread ||
    (state.counterGift && !state.counterGift.opened && (state.counterGift.tapStage || 0) < 2)
  );
  const giftsBadgeCount = unreadMailCount + (unreadGiftOrNote ? 1 : 0);

  const subtabs = [
    { id: 'today',    label: 'Today',          icon: 'heart',  badge: 0 },
    { id: 'gifts',    label: 'Notes & Gifts',  icon: 'gift',   badge: giftsBadgeCount },
    { id: 'memories', label: 'Memories',       icon: 'camera', badge: 0 },
  ];

  let bodyHtml = '';

  if (subtab === 'today') {
    const chatItemsHtml = state.chatLog.map((m) => `
      <div class="chat-msg chat-msg--${escapeHtml(m.kind === 'system' ? 'system' : m.from)}">
        <div class="chat-msg__head">
          <span>${escapeHtml(m.name)}</span>
          <span>${escapeHtml(m.timeLabel || '')}</span>
        </div>
        <div class="chat-msg__body">${escapeHtml(m.text)}</div>
      </div>
    `).join('');

    bodyHtml = `
      <div class="qol-stack">
        <div class="house-cozy-level" aria-label="Shared House Cozy Level ${cozy.level}: ${escapeHtml(cozy.title)}">
          <div class="house-cozy-level__head">
            <span class="house-cozy-level__badge tabular">${renderIcon('rankCrown', 12)} House Lv.${cozy.level}</span>
            <span class="house-cozy-level__title">${escapeHtml(cozy.title)}</span>
            <span class="house-cozy-level__xp tabular">${cozy.xp}/${cozy.nextXp} XP</span>
          </div>
          <div class="house-cozy-level__track">
            <span class="house-cozy-level__fill" style="transform:scaleX(${(Math.max(0, Math.min(100, cozy.pct)) / 100).toFixed(4)});"></span>
          </div>
        </div>

        ${renderMoodAndNudgeSection(state, getPartnerDisplayName)}

        <div class="coop-quick-grid">
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--blueberry" data-action="open-calendar">
            ${renderIcon('calendar', 14)}
            <span>Together Days</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="open-question-jar">
            ${renderIcon('questionJar', 14)}
            <span>Daily Q</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--matcha" data-action="open-spinner">
            ${renderIcon('spinnerWheel', 14)}
            <span>Spinner</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="open-sky-weather">
            ${renderIcon('sun', 14)}
            <span>Sky</span>
          </button>
        </div>

        <div class="sh-door-keyplate coop-pairing-stub">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div>
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                ${renderIcon('keybowl', 15)}
                <span style="font-family:var(--font-display); font-weight:700; font-size:14px;">Our Door Key: ${escapeHtml(state.roomCode)}</span>
                ${net?.rttMs > 0 ? `<span class="rtt-chip tabular" title="Live connection latency">${Math.round(net.rttMs)} ms</span>` : ''}
              </div>
              <div style="font-size:11px; color:var(--ink-soft);">Everything in your home stays synced for both of you</div>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--rose" data-action="invite-partner">
                ${renderIcon('copy', 12)}
                <span>Invite</span>
              </button>
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--matcha" data-action="open-split-tab">
                ${renderIcon('users', 12)}
                <span>2nd Window</span>
              </button>
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="open-room-identity">
                ${renderIcon('shieldKey', 12)}
                <span>Key &amp; PIN</span>
              </button>
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="create-new-room">
                ${renderIcon('sparkle', 12)}
                <span>New Room</span>
              </button>
            </div>
          </div>
          <form id="coop-join-room-form" style="display:flex; gap:6px; margin-top:6px;">
            <input id="coop-join-room-input" class="pet-rename-input" type="text" maxlength="8" placeholder="Enter door key..." autocomplete="off" style="flex:1; text-transform:uppercase;">
            <button type="submit" class="cozy-btn cozy-btn--xs cozy-btn--butter">Unlock</button>
          </form>
          <div style="font-size:10px; color:var(--ink-muted); word-break:break-all; margin-top:4px;">${escapeHtml(inviteUrl)}</div>
        </div>

        <div class="qol-section">
          <div class="qol-section__head">
            <h3 class="qol-section__title">${renderIcon('chat', 15)} Fridge &amp; Room Chat</h3>
          </div>
          <div id="coop-chat-log" class="chat-log">${chatItemsHtml}</div>
          <form id="drawer-chat-form" class="drawer-chat-form">
            <input id="drawer-chat-input" class="pet-rename-input" type="text" maxlength="96" placeholder="Leave a line for ${escapeHtml(partnerName)}..." autocomplete="off" value="${escapeHtml(state.ui.draftChat || '')}">
            <button type="submit" class="cozy-btn cozy-btn--xs cozy-btn--matcha">Send</button>
          </form>
        </div>
      </div>
    `;
  } else if (subtab === 'gifts') {
    const traceTreat = COUNTER_TREATS.find((t) => t.id === trace.treatId) || COUNTER_TREATS[0];
    const fromName = getPartnerDisplayName(state, trace.from);
    const toName = state.activePov === 'you' ? (state.partnerName || 'Maya') : 'You';
    const totalMail = Array.isArray(state.livingHome?.mail) ? state.livingHome.mail.length : 0;

    const mailSlotBanner = `
      <div class="qol-section" style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <div style="min-width:0; flex:1;">
          <div class="qol-section__title" style="display:flex; align-items:center; gap:6px;">
            ${renderIcon('notes', 15)}
            <span>Dutch Door Mail Slot</span>
            ${unreadMailCount > 0 ? `<span class="us-unread-badge tabular">${unreadMailCount} New</span>` : ''}
          </div>
          <div style="font-size:11.5px; color:var(--ink-soft); margin-top:2px;">
            ${unreadMailCount > 0
              ? `${unreadMailCount} wax-sealed letter${unreadMailCount === 1 ? '' : 's'} waiting at the door!`
              : `${totalMail} keepsake letter${totalMail === 1 ? '' : 's'} delivered to your nook.`}
          </div>
        </div>
        <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--butter" data-action="open-mail-slot">
          ${renderIcon('send', 13)}
          <span>${unreadMailCount > 0 ? 'Read Mail' : 'Write Letter'}</span>
        </button>
      </div>
    `;

    const stickyNoteSection = `
      <div class="sticky-note-card">
        <span class="washi-tape washi-tape--rose" aria-hidden="true"></span>
        <div class="sticky-note-card__head">
          <div class="sticky-note-card__treat">${renderIcon(traceTreat.icon, 20)}</div>
          <div>
            <div class="sticky-note-card__from">From ${escapeHtml(fromName)} | ${escapeHtml(traceTreat.name)}</div>
            <div class="sticky-note-card__time">${escapeHtml(trace.timestamp || 'On the counter')}</div>
          </div>
        </div>
        <p class="sticky-note-card__body">&ldquo;${escapeHtml(trace.note)}&rdquo;</p>
        ${trace.unread ? `
          <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-action="sip-and-smile">
            ${renderIcon('heart', 14)}
            <span>Sip &amp; Smile (+10 Coins)</span>
          </button>
        ` : `
          <span class="sticky-note-card__enjoyed">
            ${renderIcon('check', 12)}
            <span>Sipped &amp; treasured</span>
          </span>
        `}
      </div>

      <div class="compose-box" style="margin-bottom:10px;">
        <h3 class="compose-box__title">Leave Something Warm on the Counter for ${escapeHtml(toName)}</h3>
        <div class="treat-picker" role="radiogroup" aria-label="Choose a treat">
          ${COUNTER_TREATS.map((t) => `
            <button
              type="button"
              class="treat-chip ${state.ui.selectedTreatId === t.id ? 'is-active' : ''}"
              data-action="select-treat"
              data-treat-id="${t.id}"
              aria-checked="${state.ui.selectedTreatId === t.id}"
              role="radio"
            >
              ${renderIcon(t.icon, 18)}
              <span>${escapeHtml(t.name.split(' ').slice(-1)[0])}</span>
            </button>
          `).join('')}
        </div>
        <div class="preset-chips">
          ${NOTE_PRESETS.map((preset) => `
            <button type="button" class="preset-chip" data-action="apply-note-preset" data-preset="${escapeHtml(preset)}">${escapeHtml(preset)}</button>
          `).join('')}
        </div>
        <form id="note-compose-form" class="compose-form">
          <input
            id="note-input"
            class="compose-input"
            type="text"
            maxlength="48"
            placeholder="Write a sweet sticky note..."
            value="${escapeHtml(state.ui.draftNote)}"
            aria-label="Counter sticky note message"
          >
          <button type="submit" class="cozy-btn cozy-btn--sm cozy-btn--butter">
            ${renderIcon('notes', 14)}
            <span>Tape</span>
          </button>
        </form>
      </div>
    `;

    bodyHtml = `
      <div class="qol-stack">
        ${mailSlotBanner}
        ${stickyNoteSection}
        ${renderVoucherBoardSection(state, renderIcon)}
        ${renderGiftShopSection(state, renderIcon)}
      </div>
    `;
  } else {
    const pinnedCount = Array.isArray(state.livingHome?.polaroids?.pinnedIds)
      ? state.livingHome.polaroids.pinnedIds.length
      : 0;
    const stampsCount = Array.isArray(state.travel?.stamps) ? state.travel.stamps.length : 0;
    const cachedExtra = minigameModuleCache.get('extra');
    const plushieRenderer = typeof cachedExtra?.renderPlushieShelfItemSVG === 'function'
      ? cachedExtra.renderPlushieShelfItemSVG
      : null;

    const wallPolaroidsCard = `
      <div class="qol-section" style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <div style="min-width:0; flex:1;">
          <div class="qol-section__title" style="display:flex; align-items:center; gap:6px;">
            ${renderIcon('camera', 15)}
            <span>Living Wall Polaroids</span>
          </div>
          <div style="font-size:11.5px; color:var(--ink-soft); margin-top:2px;">
            ${pinnedCount}/3 pinned on Bakery, Living, and Office walls.
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--butter" data-action="open-photo-booth">
            ${renderIcon('photoBooth', 13)}
            <span>Studio Photo Booth</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-action="open-wall-polaroids">
            ${renderIcon('pin', 13)}
            <span>Wall Gallery</span>
          </button>
        </div>
      </div>
    `;

    const travelPassportCard = `
      <div class="qol-section" style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <div style="min-width:0; flex:1;">
          <div class="qol-section__title" style="display:flex; align-items:center; gap:6px;">
            ${renderIcon('passport', 15)}
            <span>Travel Passport</span>
          </div>
          <div style="font-size:11.5px; color:var(--ink-soft); margin-top:2px;">
            ${stampsCount}/${TRAVEL_DESTINATIONS.length} stamps | ${countOwnedDestinationSouvenirs(state)} souvenirs
          </div>
        </div>
        <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--sky" data-action="open-travel-passport">
          ${renderIcon('plane', 13)}
          <span>Passport</span>
        </button>
      </div>
    `;

    const plushieShelfHtml = `
      <div class="section-label" style="margin-top:4px;">
        <span>Claw Machine Plushie Shelf</span>
        <span class="tabular">${state.ownedPlushies.length}/${CLAW_PLUSHIES.length} Collected</span>
      </div>
      <div class="plushie-shelf-row">
        ${CLAW_PLUSHIES.map((plush) => {
          const owned = state.ownedPlushies.includes(plush.id);
          return `
            <span class="plushie-pill ${owned ? '' : 'is-locked'}" title="${escapeHtml(plush.name)}">
              ${owned && plushieRenderer
                ? `<span class="icon-wrap" style="width:20px;height:20px;">${plushieRenderer(plush.id, { size: 20 })}</span>`
                : `<span class="plushie-dot" style="background:${plush.primary};"></span>`}
              <span>${escapeHtml(plush.name)}</span>
            </span>
          `;
        }).join('')}
      </div>
    `;

    const polaroidGridHtml = `
      <div class="section-label" style="margin-top:4px;">
        <span>Scrapbook Memories</span>
        <span class="tabular">${state.scrapbook.length} Saved</span>
      </div>
      <div class="scrapbook-grid">
        ${state.scrapbook.map((pol) => `
          <button type="button" class="polaroid-card" data-action="open-polaroid" data-polaroid-id="${escapeHtml(pol.id)}">
            <span class="washi-tape" aria-hidden="true"></span>
            <span class="polaroid-card__frame">${renderPolaroidSVG(pol, state.avatars.you, state.avatars.her)}</span>
            <span class="polaroid-card__caption">${escapeHtml(pol.caption || pol.title)}</span>
            <span class="polaroid-card__date">${escapeHtml(pol.dateLabel || '')}</span>
          </button>
        `).join('')}
      </div>
    `;

    bodyHtml = `
      <div class="qol-stack">
        ${wallPolaroidsCard}
        ${travelPassportCard}
        ${renderJukeboxSection(state, renderIcon)}
        ${plushieShelfHtml}
        ${polaroidGridHtml}
      </div>
    `;
  }

  return `
    <span class="washi-tape washi-tape--rose" aria-hidden="true"></span>
    <div class="drawer-header">
      <h2 class="drawer-title">
        <span class="icon-wrap">${renderIcon('heart', 18)}</span>
        <span>Us</span>
      </h2>
      <span class="pantry-strip">
        <span class="presence-dot ${partnerOnline ? 'is-online' : state.botEnabled ? 'is-bot' : ''}"></span>
        <span>${partnerOnline ? `With ${escapeHtml(partnerName)}` : state.botEnabled ? 'Daydream Mode' : 'Just You Right Now'}</span>
      </span>
      <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat drawer-close-btn" data-action="close-drawer" aria-label="Close Us">
        ${renderIcon('close', 15)}
      </button>
    </div>

    <div class="us-subtabs folder-tab-bar" role="tablist" aria-label="Us sections">
      ${subtabs.map((t) => `
        <button
          type="button"
          class="us-subtab-pill folder-tab ${subtab === t.id ? 'is-active' : ''}"
          data-action="us-subtab"
          data-subtab="${t.id}"
          role="tab"
          aria-selected="${subtab === t.id}"
        >
          ${renderIcon(t.icon, 13)}
          <span>${escapeHtml(t.label)}</span>
          ${t.badge > 0 ? `<span class="us-unread-badge tabular">${t.badge}</span>` : ''}
        </button>
      `).join('')}
    </div>

    <div class="drawer-scroll">${bodyHtml}</div>
  `;
}

function renderCoopDrawer() {
  return renderUsDrawer();
}

function renderRewardsDrawer() {
  return renderUsDrawer();
}

function renderDrawerSheet() {
  const drawer = state.ui.activeDrawer;
  if (!drawer || drawer === 'play' || state.ui.sketchbookCollapsed) {
    dom.drawerSheet.hidden = true;
    dom.drawerSheet.innerHTML = '';
    return;
  }

  dom.drawerSheet.hidden = false;
  if (drawer === 'decor') {
    dom.drawerSheet.innerHTML = renderDecorDrawer();
  } else if (drawer === 'closet') {
    dom.drawerSheet.innerHTML = renderClosetDrawer();
  } else if (drawer === 'pets') {
    dom.drawerSheet.innerHTML = renderPetsDrawer();
  } else if (drawer === 'travel') {
    dom.drawerSheet.innerHTML = renderTravelDrawer();
  } else if (drawer === 'coop' || drawer === 'rewards' || drawer === 'us') {
    dom.drawerSheet.innerHTML = renderUsDrawer();
    const log = document.getElementById('coop-chat-log');
    if (log) log.scrollTop = log.scrollHeight;
  }
}

/* ==========================================================================
   Render: Cafe Specials Clipboard (22 Mini-Games + Live Co-Op Invites)
   ========================================================================== */

function renderPlayOverlay() {
  if (state.ui.activeDrawer !== 'play' || state.ui.sketchbookCollapsed) {
    dom.playOverlay.hidden = true;
    if (!isPlayingMinigameNow()) {
      dom.playOverlay.innerHTML = '';
    }
    return;
  }
  dom.playOverlay.hidden = false;

  const partnerName = getPartnerDisplayName(state, state.activePov === 'her' ? 'you' : 'her');
  const phase = state.ui.playPhase;

  if (phase === 'menu') {
    const spotlightId = getDailySpotlightGameId(getTodayKey());
    const favSet = new Set(Array.isArray(state.favoriteGames) ? state.favoriteGames : []);
    const rank = getCoupleRankInfo(state);
    const cozy = computeHouseCozyLevel(state);
    const nextRankLv = rank.claimableLevels[0] || 0;
    const weekly = getWeeklyStampStatus(state);
    const replayId = getLastPlayedGameId();
    const replayCat = getGameCatalogItem(replayId);

    const filterDefs = [
      { id: 'all',         label: 'All' },
      { id: 'coop',        label: 'Co-Op' },
      { id: 'favorites',   label: 'Favs' },
      { id: 'needs_stars', label: '3-Star' },
      { id: 'puzzles',     label: 'Puzzles' },
      { id: 'arcade',      label: 'Arcade' },
      { id: 'kitchen',     label: 'Kitchen' },
      { id: 'board',       label: 'Board' },
      { id: 'cozy',        label: 'Cozy' },
    ];
    const filteredIds = MINIGAME_ORDER.filter((gid) => {
      if (activePlayFilter === 'all') return true;
      if (activePlayFilter === 'coop') {
        const cat = getGameCatalogItem(gid);
        return COOP_LIVE_GAME_SET.has(gid) || Boolean(cat?.coopLive || cat?.coop);
      }
      if (activePlayFilter === 'favorites') return favSet.has(gid);
      if (activePlayFilter === 'needs_stars' || activePlayFilter === '3star') {
        return Number(state.arcadeMeta?.stars?.[gid] || 0) < 3;
      }
      const cat = getGameCatalogItem(gid);
      const rawCat = String(cat.category || 'cozy').toLowerCase();
      if (activePlayFilter === 'puzzles' || activePlayFilter === 'puzzle') {
        return rawCat === 'puzzles' || rawCat === 'puzzle';
      }
      return rawCat === activePlayFilter;
    }).sort((a, b) => Number(favSet.has(b)) - Number(favSet.has(a)));

    const cardsHtml = filteredIds.length > 0
      ? filteredIds.map((gameId) => {
          const cat = getGameCatalogItem(gameId);
          const det = MINIGAME_DETAILS[gameId] || MINIGAME_DETAILS.durian;
          const isSpotlight = gameId === spotlightId;
          const isFav = favSet.has(gameId);
          const earnedStars = Math.min(3, Math.max(0, Number(state.arcadeMeta?.stars?.[gameId] || 0)));
          const starsHtml = [0, 1, 2].map((i) => renderIcon(i < earnedStars ? 'star' : 'starEmpty', 12)).join('');

          return `
            <article class="special-card special-card--${gameId}${isFav ? ' is-fav' : ''}">
              ${isSpotlight ? `<span class="special-card__badge">2x Today!</span>` : ''}
              <div class="special-card__head">
                <div class="sticker-cutout">${renderIcon(cat.icon, 26)}</div>
                <h3 class="special-card__name">${escapeHtml(cat.name)}</h3>
                <button
                  type="button"
                  class="fav-pin-btn${isFav ? ' is-pinned' : ''}"
                  data-action="toggle-fav-game"
                  data-game-id="${gameId}"
                  aria-pressed="${isFav}"
                  aria-label="${isFav ? 'Unpin favorite' : 'Pin favorite'}"
                  title="${isFav ? 'Remove from favorites' : 'Pin to top'}"
                >${renderIcon('pinHeart', 13)}</button>
              </div>
              <p class="special-card__desc">${escapeHtml(cat.desc)}</p>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; flex-wrap:wrap;">
                <span class="special-card__stars" aria-label="${earnedStars} of 3 stars">${starsHtml}</span>
                <span class="special-card__best tabular">${escapeHtml(getPartnerBestLabel(gameId, partnerName))}</span>
              </div>
              <div class="special-card__actions">
                <button
                  type="button"
                  class="cozy-btn cozy-btn--xs cozy-btn--${det.btnTone} special-card__btn"
                  data-action="launch-game"
                  data-game-id="${gameId}"
                >
                  ${renderIcon('play', 12)}
                  <span>Play</span>
                </button>
                <button
                  type="button"
                  class="cozy-btn cozy-btn--xs cozy-btn--rose special-card__btn"
                  data-action="invite-coop-game"
                  data-game-id="${gameId}"
                  title="Invite ${escapeHtml(partnerName)} to live 2-player co-op!"
                >
                  ${renderIcon('users', 12)}
                  <span>Co-Op!</span>
                </button>
              </div>
            </article>
          `;
        }).join('')
      : `
        <div class="play-empty-state" style="grid-column:1 / -1; text-align:center; padding:18px 12px; border:2px dashed #3B2820; border-radius:16px; background:#FFF9EE;">
          <p style="margin:0 0 8px; font-weight:800; color:#3B2820;">${activePlayFilter === 'favorites' ? 'Tap the heart pin on any game to save Favorites!' : `All ${MINIGAME_ORDER.length} games already have 3 Stars! Cozy champions!`}</p>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="set-play-filter" data-filter="all">Show All ${MINIGAME_ORDER.length}</button>
        </div>
      `;

    const filterHtml = filterDefs.map((f) => `
      <button
        type="button"
        class="play-filter-pill folder-tab${activePlayFilter === f.id ? ' is-active' : ''}"
        data-action="set-play-filter"
        data-filter="${f.id}"
        aria-pressed="${activePlayFilter === f.id}"
      >${escapeHtml(f.label)}</button>
    `).join('');

    const weeklyPipsHtml = Array.from({ length: weekly.target }, (_, idx) => {
      const filled = idx < weekly.count;
      return `<span class="weekly-stamp-pip ${filled ? 'is-filled' : ''}" aria-hidden="true">${filled ? renderIcon('check', 10) : idx + 1}</span>`;
    }).join('');

    const quickStripHtml = `
      <div class="play-quick-strip" aria-label="Quick Play and Weekly Stamps">
        <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-action="replay-last-game" title="Replay ${escapeHtml(replayCat.name)}">
          ${renderIcon(replayCat.icon, 14)}
          <span>Replay: ${escapeHtml(replayCat.name.split(' ')[0])}</span>
        </button>
        <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--lavender" data-action="surprise-me-game" title="Pick a surprise mini-game">
          ${renderIcon('dice', 14)}
          <span>Surprise Me!</span>
        </button>
        <div class="weekly-stamp-card" aria-label="Weekly Couple Stamp Card: ${Math.min(weekly.count, weekly.target)} of ${weekly.target} days">
          <div class="weekly-stamp-card__pips">${weeklyPipsHtml}</div>
          ${weekly.canClaim ? `
            <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--rose" data-action="claim-weekly-stamp-chest">
              ${renderIcon('trophy', 12)}
              <span>Claim Chest!</span>
            </button>
          ` : `
            <span class="weekly-stamp-card__label tabular">${weekly.claimedChest ? 'Chest Claimed' : `Week ${Math.min(weekly.count, weekly.target)}/${weekly.target}`}</span>
          `}
        </div>
      </div>
    `;

    const rankBannerHtml = `
      <div class="play-rank-banner couple-rank-banner" aria-label="Couple Cozy Rank and House Level">
        <span class="play-rank-banner__badge couple-rank-badge tabular">${renderIcon('rankCrown', 14)} Lv.${rank.level}</span>
        <div class="play-rank-banner__mid couple-rank-mid">
          <div class="play-rank-banner__title couple-rank-title">
            <strong>${escapeHtml(rank.title)}</strong>
            <span class="tabular">${rank.progressXp}/${rank.spanXp} XP</span>
          </div>
          <div class="play-rank-banner__bar couple-rank-bar"><span class="play-rank-banner__fill" style="transform:scaleX(${(Math.max(0, Math.min(100, rank.pct)) / 100).toFixed(4)});"></span></div>
          <div class="play-rank-banner__title" style="margin-top:2px; font-size:10.5px; color:#6B4D3E;">
            <span>House Lv.${cozy.level} (${escapeHtml(cozy.title)})</span>
            <span class="tabular">${cozy.xp}/${cozy.nextXp}</span>
          </div>
          <div class="play-rank-banner__bar"><span class="play-rank-banner__fill" style="transform:scaleX(${(Math.max(0, Math.min(100, cozy.pct)) / 100).toFixed(4)});"></span></div>
        </div>
        ${nextRankLv ? `
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter tabular" data-action="claim-rank-reward" data-rank-level="${nextRankLv}">
            ${renderIcon('gift', 12)} +${30 + nextRankLv * 10}
          </button>
        ` : `<span class="couple-rank-bonus tabular">+${rank.coinBonusPct}%</span>`}
      </div>
    `;

    dom.playOverlay.innerHTML = `
      <div class="clipboard-board" style="height:100%;">
        <div class="clipboard-head">
          <h2 class="clipboard-title">House Game Shelf (${MINIGAME_ORDER.length})</h2>
          <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--lavender" data-action="surprise-me-game" title="Pick a surprise mini-game">
            ${renderIcon('dice', 14)}
            <span>Surprise</span>
          </button>
          <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat drawer-close-btn" data-action="close-drawer" aria-label="Close Play">
            ${renderIcon('close', 15)}
          </button>
        </div>
        <div class="clipboard-paper">
          ${rankBannerHtml}
          ${quickStripHtml}
          ${renderArcadeMetaStrip(state)}
          <div class="play-filter-strip play-filter-bar folder-tab-bar" role="group" aria-label="Filter mini-games">${filterHtml}</div>
          <div class="specials-grid">${cardsHtml}</div>
        </div>
      </div>
    `;
    return;
  }

  if (phase === 'playing') {
    const activeId = resolveGameId(state.ui.activeGameId);
    const cat = getGameCatalogItem(activeId);
    const det = MINIGAME_DETAILS[activeId];
    const coopLive = Boolean(state.ui.activeGameCoop?.enabled);

    if (minigameLoadingGameId === activeId) {
      dom.playOverlay.innerHTML = `
        <div class="clipboard-board" style="height:100%;">
          <div class="clipboard-paper" style="padding: 10px; overflow: hidden; height:100%; display:flex; flex-direction:column;">
            <div class="minigame-stage">
              <div class="minigame-hud">
                <div class="minigame-hud__info">
                  <span class="minigame-hud__title">
                    <span>${escapeHtml(cat.name)}</span>
                    ${coopLive ? `<span class="coop-live-badge">${renderIcon('heart', 11)}<span>Co-Op 2x</span></span>` : ''}
                  </span>
                  <span class="minigame-hud__status">Clearing off the table...</span>
                </div>
                <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="back-to-menu">
                  <span>Menu</span>
                </button>
              </div>
              <div class="minigame-canvas-wrap" style="display:flex; align-items:center; justify-content:center;">
                <div class="mg-loading-card" role="status" aria-live="polite">
                  <span class="mg-loading-spinner" aria-hidden="true"></span>
                  <h3 class="mg-loading-card__title">Setting up ${escapeHtml(cat.name)}...</h3>
                  <p class="mg-loading-card__sub">Setting out the pieces!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const howToData = MINIGAME_HOWTO_CARDS?.[activeId];
    const howToHtml = gameHowToOpen && howToData
      ? renderHowToOverlayHtml(activeId, howToData)
      : '';

    dom.playOverlay.innerHTML = `
      <div class="clipboard-board" style="height:100%;">
        <div class="clipboard-paper" style="padding: 10px; overflow: hidden; height:100%; display:flex; flex-direction:column;">
          <div class="minigame-stage">
            <div class="minigame-hud">
              <div class="minigame-hud__info">
                <span class="minigame-hud__title">
                  <span>${escapeHtml(cat.name)}</span>
                  ${coopLive ? `<span class="coop-live-badge">${renderIcon('heart', 11)}<span>Co-Op 2x</span></span>` : ''}
                </span>
                <span id="minigame-status" class="minigame-hud__status tabular">
                  ${escapeHtml(det.defaultStatus)}
                </span>
              </div>
              <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
                <button type="button" class="pebble-tool-btn" style="width:32px;height:32px;" data-action="toggle-game-howto" title="How to Play" aria-label="How to Play">
                  ${renderIcon('guidebook', 15)}
                </button>
                <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="back-to-menu">
                  <span>Menu</span>
                </button>
              </div>
            </div>
            <div class="minigame-canvas-wrap">
              <canvas id="minigame-canvas" class="minigame-canvas"></canvas>
              ${howToHtml}
            </div>
            <div class="minigame-footer">
              <span id="minigame-hint" class="minigame-hud__status">
                ${escapeHtml(det.defaultHint)}
              </span>
              <button
                id="finish-early-btn"
                type="button"
                class="cozy-btn cozy-btn--xs cozy-btn--butter"
                data-action="finish-game-early"
                hidden
              >
                ${renderIcon('gift', 14)}
                <span>Pack Basket</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (phase === 'reward' && state.ui.pendingReward) {
    const r = state.ui.pendingReward;
    const cat = getGameCatalogItem(r.gameId);
    const rank = getCoupleRankInfo(state);
    const nextRankLv = rank.claimableLevels[0] || 0;
    const b = r.breakdown || {
      baseCoins: r.coins,
      feverComboCoins: 0,
      coopBonusCoins: 0,
      wellFedBonusCoins: 0,
      spotlightBonusCoins: 0,
      rankBonusPct: 0,
      rankBonusCoins: 0,
      restedBonusCoins: 0,
      totalCoins: r.coins,
    };

    const earnedStars = Math.max(0, Math.min(3, Number(r.earnedStars || 0)));
    const starsRevealHtml = [0, 1, 2].map((i) => {
      const lit = i < earnedStars;
      return `
        <span class="receipt-star-stamp ${lit ? 'is-earned' : ''}" style="--star-delay:${i * 110}ms;">
          ${renderIcon(lit ? 'star' : 'starEmpty', 24)}
        </span>
      `;
    }).join('');

    const stampBadges = [];
    if (r.isNewPersonalBest) {
      stampBadges.push('<span class="receipt-stamp-badge receipt-stamp-badge--best">NEW BEST!</span>');
    }
    if (r.beatPartner) {
      stampBadges.push(`<span class="receipt-stamp-badge receipt-stamp-badge--partner">BEAT ${escapeHtml(partnerName.toUpperCase())}!</span>`);
    }
    if (r.newStars > 0) {
      stampBadges.push(`<span class="receipt-stamp-badge receipt-stamp-badge--star">NEW STAR!</span>`);
    }

    const breakdownRows = [
      { label: 'Base Reward', val: `+${b.baseCoins}`, show: true },
      { label: 'Fever & Combo', val: `+${b.feverComboCoins}`, show: b.feverComboCoins > 0 },
      { label: 'Co-Op Harmony', val: `+${b.coopBonusCoins}`, show: b.coopBonusCoins > 0 },
      { label: 'Well-Fed Buff (+15%)', val: `+${b.wellFedBonusCoins}`, show: b.wellFedBonusCoins > 0 },
      { label: '2x Daily Spotlight', val: `+${b.spotlightBonusCoins}`, show: b.spotlightBonusCoins > 0 },
      { label: `Cozy Rank (+${b.rankBonusPct}%)`, val: `+${b.rankBonusCoins}`, show: b.rankBonusCoins > 0 },
      { label: 'Rested Morning (+50%)', val: `+${b.restedBonusCoins}`, show: b.restedBonusCoins > 0 },
    ]
      .filter((row) => row.show)
      .map((row) => `
        <div class="receipt-row">
          <span>${escapeHtml(row.label)}</span>
          <strong class="tabular">${escapeHtml(row.val)}</strong>
        </div>
      `).join('');

    const matPills = ['berries', 'yarn', 'oak']
      .filter((k) => (r.materials?.[k] || 0) > 0)
      .map((k) => `
        <span class="gift-reward-pill gift-reward-pill--mat tabular">
          ${renderIcon(MATERIAL_META[k].icon, 16)}
          <span>+${r.materials[k]} ${escapeHtml(MATERIAL_META[k].label)}</span>
        </span>
      `).join('');

    const crownPill = r.newlyUnlockedDurianCrown
      ? `<span class="gift-reward-pill gift-reward-pill--crown">${renderIcon('durian', 16)}<span>King Durian Crown Unlocked!</span></span>`
      : '';

    const plushiePill = r.newPlushies?.length > 0
      ? `<span class="gift-reward-pill gift-reward-pill--crown">${renderIcon('claw', 16)}<span>+${r.newPlushies.length} New Shelf Plushie!</span></span>`
      : '';

    dom.playOverlay.innerHTML = `
      <div class="clipboard-board" style="height:100%;">
        <div class="clipboard-head">
          <h2 class="clipboard-title">${renderIcon(cat.icon, 18)} <span>Keepsake Receipt</span></h2>
          <div style="display:flex; align-items:center; gap:5px;">
            <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--oat" data-action="back-to-menu">
              <span>Menu</span>
            </button>
            <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat drawer-close-btn" data-action="close-drawer" aria-label="Close Receipt">
              ${renderIcon('close', 15)}
            </button>
          </div>
        </div>
        <div class="clipboard-paper">
          <div class="gift-basket-card gift-basket-card--receipt">
            <div class="receipt-stars" aria-label="${earnedStars} of 3 stars earned">${starsRevealHtml}</div>
            ${stampBadges.length > 0 ? `<div class="receipt-stamps">${stampBadges.join('')}</div>` : ''}
            <h2 class="gift-basket-card__title">${escapeHtml(r.headline)}</h2>
            <p class="gift-basket-card__sub">${escapeHtml(r.summary)} (Score: ${r.score})</p>

            <div class="receipt-breakdown" aria-label="Honey Coins Breakdown">
              ${breakdownRows}
              <div class="receipt-row receipt-row--total">
                <span>Total Honey Coins</span>
                <strong class="tabular">${renderIcon('coin', 15)} +${b.totalCoins}</strong>
              </div>
            </div>

            ${(matPills || crownPill || plushiePill) ? `
              <div class="gift-rewards">
                ${matPills}
                ${crownPill}
                ${plushiePill}
              </div>
            ` : ''}

            <div class="couple-rank-banner receipt-xp-banner" aria-label="Couple Cozy Rank XP Gained">
              <span class="couple-rank-badge tabular">${renderIcon('rankCrown', 13)} Lv.${rank.level}</span>
              <div class="couple-rank-mid">
                <div class="couple-rank-title">
                  <strong>+${Number(r.xpGained || 0)} XP</strong>
                  <span class="tabular">${rank.progressXp}/${rank.spanXp} XP</span>
                </div>
                <div class="couple-rank-bar"><span style="width:100%; transform-origin:left center; transform:scaleX(${(rank.pct / 100).toFixed(4)});"></span></div>
              </div>
              ${nextRankLv ? `
                <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter tabular" data-action="claim-rank-reward" data-rank-level="${nextRankLv}">
                  ${renderIcon('gift', 12)} Claim Lv.${nextRankLv}
                </button>
              ` : `<span class="couple-rank-bonus tabular">+${rank.coinBonusPct}%</span>`}
            </div>

            <div class="gift-basket-card__actions">
              <button id="collect-basket-btn" type="button" class="cozy-btn cozy-btn--terracotta" data-action="collect-gift-basket">
                ${renderIcon('sparkle', 16)}
                <span>Pocket Winnings</span>
              </button>
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--oat" data-action="launch-game" data-game-id="${r.gameId}">
                <span>Play Again</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

/* ==========================================================================
   Render: Persistent 6-Tab Wooden Bottom Dock / Binder Tabs
   ========================================================================== */

function renderBottomDock() {
  const active = state.ui.activeDrawer;
  const view = document.documentElement.dataset.view;
  const isSplit = isSplitStageView(view);
  const unreadReward = Boolean(
    state.partnerTrace.unread ||
    countUnreadArrivedMail(state) > 0 ||
    (state.counterGift && !state.counterGift.opened && (state.counterGift.tapStage || 0) < 2)
  );
  const hasInvite = Boolean(state.ui.pendingInvite);

  if (dom.notebookColumn) {
    const collapsed = isSplit && Boolean(state.ui.sketchbookCollapsed || !active);
    dom.notebookColumn.classList.toggle('is-collapsed', collapsed);
    dom.gameScreen?.classList.toggle('is-sketchbook-collapsed', collapsed);
  }

  // Unified clean 6-tab bottom dock on BOTH desktop and mobile: Play, Decor, Closet, Pets, Travel, Us
  const keys = [
    { id: 'play',   label: 'Play',   icon: 'play',   tone: 'terracotta', badge: hasInvite },
    { id: 'decor',  label: 'Decor',  icon: 'decor',  tone: 'matcha' },
    { id: 'closet', label: 'Closet', icon: 'closet', tone: 'blueberry' },
    { id: 'pets',   label: 'Pets',   icon: 'paw',    tone: 'rose' },
    { id: 'travel', label: 'Travel', icon: 'plane',  tone: 'sky', badge: Boolean(getActiveDestination(state)) },
    { id: 'coop',   label: 'Us',     icon: 'heart',  tone: 'rose', badge: unreadReward },
  ];

  dom.bottomDock.innerHTML = keys.map((k) => `
    <button
      type="button"
      class="dock-key dock-key--${k.id} ${active === k.id && !state.ui.sketchbookCollapsed ? 'is-active' : ''}"
      data-action="toggle-drawer"
      data-drawer="${k.id}"
      aria-pressed="${active === k.id && !state.ui.sketchbookCollapsed}"
      title="${k.label}"
    >
      ${k.badge ? '<span class="wax-pip" aria-label="New notification"></span>' : ''}
      <span class="icon-wrap">${renderIcon(k.icon, isSplit ? 18 : 19)}</span>
      <span class="dock-key__label">${k.label}</span>
    </button>
  `).join('');
}

/* ==========================================================================
   Render: Polaroid Celebration Modal & Full / Targeted Render Passes
   ========================================================================== */

function renderCelebrationOverlay() {
  const modal = state.ui.polaroidModal;
  if (!modal || !modal.polaroid) {
    dom.celebrationOverlay.hidden = true;
    dom.celebrationOverlay.innerHTML = '';
    return;
  }
  dom.celebrationOverlay.hidden = false;
  const pol = modal.polaroid;

  dom.celebrationOverlay.innerHTML = `
    <div class="polaroid-modal">
      <span class="washi-tape washi-tape--rose" aria-hidden="true"></span>
      <div class="polaroid-modal__eyebrow">
        ${renderIcon(modal.isNewMilestone ? 'camera' : 'heart', 14)}
        <span>${modal.isNewMilestone ? 'Keepsake Polaroid Snapped!' : 'Scrapbook Memory'}</span>
      </div>
      <div class="polaroid-modal__photo">
        ${renderPolaroidSVG(pol, state.avatars.you, state.avatars.her)}
      </div>
      <h2 class="polaroid-modal__caption">${escapeHtml(pol.caption || pol.title)}</h2>
      <p class="polaroid-modal__date">${escapeHtml(pol.title)} | ${escapeHtml(pol.dateLabel || 'Saved to Scrapbook')}</p>
      <button type="button" class="cozy-btn cozy-btn--terracotta polaroid-modal__btn" data-action="close-polaroid">
        ${renderIcon('heart', 16)}
        <span>${modal.isNewMilestone ? 'Keep in Scrapbook' : 'Close Photo'}</span>
      </button>
    </div>
  `;
}

function renderDrawerUpdate() {
  updateScreenAttributes();
  renderDrawerSheet();
  renderBottomDock();
}

function renderPreviewUpdate() {
  updateScreenAttributes();
  renderRoom();
  renderDrawerSheet();
}

function renderHudCoins() {
  renderTopAwning();
  if (state.ui.jarPopoverOpen) renderJarPopover();
  if (state.ui.roomUnlockModal) renderRoomUnlockPopover();
}

function renderAll({ skipRoom = false, skipPlay = false, skipSocial = false } = {}) {
  updateScreenAttributes();
  document.documentElement.classList.toggle('is-reduced-motion', Boolean(state.settings?.reducedMotion));
  renderStudioHeader();
  renderTopAwning();
  renderMobileRoomMenu();
  renderRoomSwitcher();
  renderMutePlaque();
  renderSettingsPopover();
  renderCoopInviteBanner();
  if (!skipRoom) renderRoom();
  if (!skipSocial) {
    renderExpressionDock();
  }
  renderJarPopover();
  renderRoomUnlockPopover();
  renderDrawerSheet();
  if (!skipPlay && !isPlayingMinigameNow()) {
    renderPlayOverlay();
  }
  renderBottomDock();
  renderQolModal();
  renderWelcomeOverlay();
  renderTourOverlay();
  renderGuidebookOverlay();
  renderCelebrationOverlay();
  renderTravelTripBar();
  renderIosInstallPill();
  syncScenePauseState();
}

/* ==========================================================================
   Tactile Animations: Floating Hearts, Confetti & Bezier Coin Flight
   ========================================================================== */

function spawnAvatarHearts(who) {
  const avatarNode = dom.dioramaStage.querySelector(`[data-avatar-actor="${who}"], [data-action="tap-avatar"][data-who="${who}"]`);
  const cameraRect = dom.dioramaCamera.getBoundingClientRect();
  const scaleX = cameraRect.width / (dom.dioramaCamera.offsetWidth || cameraRect.width || 1);
  const scaleY = cameraRect.height / (dom.dioramaCamera.offsetHeight || cameraRect.height || 1);
  let x = (dom.dioramaCamera.offsetWidth || cameraRect.width) * (who === 'you' ? 0.42 : 0.58);
  let y = (dom.dioramaCamera.offsetHeight || cameraRect.height) * 0.52;

  if (avatarNode) {
    const r = avatarNode.getBoundingClientRect();
    x = (r.left - cameraRect.left + r.width / 2) / (scaleX || 1);
    y = (r.top - cameraRect.top + 8) / (scaleY || 1);
  }

  while (dom.floatingFx.children.length > 15) {
    dom.floatingFx.firstChild.remove();
  }
  for (let i = 0; i < 3; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'float-heart';
    const drift = (i - 1) * 18 + (Math.random() * 10 - 5);
    heart.style.left = `${x + (i - 1) * 12}px`;
    heart.style.top = `${y}px`;
    heart.style.setProperty('--drift', `${drift.toFixed(1)}px`);
    heart.style.animationDelay = `${i * 95}ms`;
    heart.innerHTML = renderIcon(i === 1 ? 'sparkle' : 'heart', i === 1 ? 15 : 17);
    dom.floatingFx.appendChild(heart);
    setTimeout(() => heart.remove(), 1250);
  }
}

function triggerAvatarReaction(who, { expression = 'happy', speechText = '', anim = 'is-hopping', hearts = true, duration = 2000 } = {}) {
  if (avatarReactionTimers[who]) clearTimeout(avatarReactionTimers[who]);

  const useHtmlBubble = Boolean(coopCtrl?.showSpeechBubble);
  state.ui.avatarReactions[who] = {
    expression,
    speechText: useHtmlBubble ? '' : speechText,
    anim: '',
  };

  if (speechText && useHtmlBubble) {
    coopCtrl.showSpeechBubble(who, speechText, duration);
  }

  // Animate existing SVG actor node in place (zero SVG wipe / double trigger!)
  const actorEl = dom.dioramaStage.querySelector(`[data-avatar-actor="${who}"]`);
  if (actorEl) {
    if (anim) {
      if (reactionRafs[who]) cancelAnimationFrame(reactionRafs[who]);
      actorEl.classList.remove('is-hopping', 'is-twirling');
      reactionRafs[who] = requestAnimationFrame(() => {
        reactionRafs[who] = 0;
        if (actorEl.isConnected) actorEl.classList.add(anim);
      });
    }
    const faceEl = actorEl.querySelector('.chibi-face');
    if (faceEl && typeof renderAvatarFaceInner === 'function') {
      try {
        faceEl.innerHTML = renderAvatarFaceInner(getEffectiveLook(state, who), expression);
      } catch {
        // Ignore face swap errors
      }
    }
  } else {
    renderRoom();
  }

  if (hearts) spawnAvatarHearts(who);

  const animDuration = Math.min(duration, anim === 'is-twirling' ? 680 : 620);
  avatarReactionTimers[who] = setTimeout(() => {
    avatarReactionTimers[who] = null;
    state.ui.avatarReactions[who] = { expression: 'idle', speechText: '', anim: '' };
    const el = dom.dioramaStage.querySelector(`[data-avatar-actor="${who}"]`);
    if (el) {
      el.classList.remove('is-hopping', 'is-twirling');
      const faceEl = el.querySelector('.chibi-face');
      if (faceEl && typeof renderAvatarFaceInner === 'function') {
        try {
          faceEl.innerHTML = renderAvatarFaceInner(getEffectiveLook(state, who), 'normal');
        } catch {
          // Ignore face reset errors
        }
      }
    }
  }, animDuration);
}

function spawnPetalConfetti(count = 26) {
  const screenRect = dom.gameScreen.getBoundingClientRect();
  const colors = ['#E88765', '#F7B7C4', '#F6CE65', '#A8CC92', '#FFF9EE', '#C3B0DF'];
  const maxAllowed = 36;
  const safeCount = Math.min(count, maxAllowed);
  while (dom.fxOverlay.children.length + safeCount > maxAllowed && dom.fxOverlay.firstChild) {
    dom.fxOverlay.firstChild.remove();
  }

  for (let i = 0; i < safeCount; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'petal-piece';
    const startX = Math.random() * screenRect.width;
    const tx = (Math.random() - 0.5) * 140;
    const ty = screenRect.height + 40;
    const rot = (Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 260);
    const dur = 1.45 + Math.random() * 0.95;
    const color = colors[i % colors.length];
    const size = 10 + Math.round(Math.random() * 6);

    piece.style.left = `${startX.toFixed(1)}px`;
    piece.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    piece.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    piece.style.setProperty('--rot', `${rot.toFixed(1)}deg`);
    piece.style.setProperty('--fall-dur', `${dur.toFixed(2)}s`);
    piece.style.animationDelay = `${(Math.random() * 0.36).toFixed(2)}s`;
    piece.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1 C12 3 14 7 12 12 C9 15 4 14 3 9 C2 5 5 2 8 1 Z" fill="${color}" stroke="#3B2820" stroke-width="1.4"/></svg>`;

    dom.fxOverlay.appendChild(piece);
    setTimeout(() => piece.remove(), (dur + 0.5) * 1000);
  }
}

function getElScreenPoint(el) {
  if (!el || !dom.gameScreen || typeof el.getBoundingClientRect !== 'function') return {};
  const screenRect = dom.gameScreen.getBoundingClientRect();
  const screenW = dom.gameScreen.offsetWidth || screenRect.width || 1;
  const screenH = dom.gameScreen.offsetHeight || screenRect.height || 1;
  const scaleX = screenRect.width / screenW || 1;
  const scaleY = screenRect.height / screenH || 1;
  const r = el.getBoundingClientRect();
  return {
    x: (r.left - screenRect.left + r.width / 2) / scaleX,
    y: (r.top - screenRect.top + r.height * 0.25) / scaleY,
  };
}

function spawnComicPopWord(word = 'YAY!', { x, y, tone = 'butter' } = {}) {
  if (!dom.fxOverlay || !dom.gameScreen) return;
  const screenRect = dom.gameScreen.getBoundingClientRect();
  const screenW = dom.gameScreen.offsetWidth || screenRect.width || 390;
  const screenH = dom.gameScreen.offsetHeight || screenRect.height || 700;

  const maxAllowed = 36;
  while (dom.fxOverlay.children.length >= maxAllowed && dom.fxOverlay.firstChild) {
    dom.fxOverlay.firstChild.remove();
  }

  const view = document.documentElement.dataset.view;
  const splitOpen = isSplitStageView(view) && !state.ui.sketchbookCollapsed && Boolean(state.ui.activeDrawer);
  const defaultX = splitOpen ? screenW * 0.34 : screenW * 0.5;
  const defaultY = screenH * 0.38;

  const px = Math.max(64, Math.min(screenW - 64, Number.isFinite(x) ? x : defaultX));
  const py = Math.max(72, Math.min(screenH - 72, Number.isFinite(y) ? y : defaultY));
  const safeTone = ['butter', 'rose', 'matcha', 'lavender', 'terracotta'].includes(tone) ? tone : 'butter';

  const pop = document.createElement('span');
  pop.className = `hc-pop-word hc-pop-word--${safeTone}`;
  pop.style.left = `${px.toFixed(1)}px`;
  pop.style.top = `${py.toFixed(1)}px`;
  pop.textContent = String(word || 'YAY!');
  dom.fxOverlay.appendChild(pop);
  setTimeout(() => {
    if (pop.isConnected) pop.remove();
  }, 680);
}

function stepCoinFlights(now) {
  coinFlightRafId = 0;
  for (let i = activeCoinFlights.length - 1; i >= 0; i -= 1) {
    const f = activeCoinFlights[i];
    if (!f.token.isConnected) {
      activeCoinFlights.splice(i, 1);
      continue;
    }
    if (now < f.startTime) {
      f.token.style.opacity = '0';
      continue;
    }
    const rawT = Math.min(1, (now - f.startTime) / f.duration);
    const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
    const omt = 1 - t;
    const cx = omt * omt * f.x0 + 2 * omt * t * f.x1 + t * t * f.x2;
    const cy = omt * omt * f.y0 + 2 * omt * t * f.y1 + t * t * f.y2;
    const scale = 0.8 + Math.sin(t * Math.PI) * 0.42;
    const rot = f.rotDir * t * 180;

    f.token.style.opacity = rawT > 0.9 ? String((1 - rawT) * 10) : '1';
    f.token.style.transform = `translate3d(${(cx - 11).toFixed(1)}px, ${(cy - 11).toFixed(1)}px, 0) scale(${scale.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`;

    if (rawT >= 1) {
      f.token.remove();
      activeCoinFlights.splice(i, 1);
      sound.chime(f.idx);
      bumpElement(f.toSelector);
      f.onEachLand?.(f.idx);
      f.batch.landed += 1;
      if (f.batch.landed === f.batch.total) {
        f.batch.onAllDone?.();
      }
    }
  }
  if (activeCoinFlights.length > 0) {
    coinFlightRafId = requestAnimationFrame(stepCoinFlights);
  }
}

function launchBezierTokens({ fromEl, toSelector, iconName = 'coin', count = 6, onEachLand, onAllDone }) {
  const screenRect = dom.gameScreen.getBoundingClientRect();
  const targetEl = document.querySelector(toSelector);
  if (!targetEl) {
    onAllDone?.();
    return;
  }

  const scaleX = screenRect.width / (dom.gameScreen.offsetWidth || screenRect.width || 1);
  const scaleY = screenRect.height / (dom.gameScreen.offsetHeight || screenRect.height || 1);

  const fromRect = fromEl
    ? fromEl.getBoundingClientRect()
    : { left: screenRect.left + screenRect.width / 2, top: screenRect.top + screenRect.height * 0.55, width: 0, height: 0 };
  const toRect = targetEl.getBoundingClientRect();

  const x0 = (fromRect.left - screenRect.left + fromRect.width / 2) / (scaleX || 1);
  const y0 = (fromRect.top - screenRect.top + fromRect.height / 2) / (scaleY || 1);
  const x2 = (toRect.left - screenRect.left + toRect.width / 2) / (scaleX || 1);
  const y2 = (toRect.top - screenRect.top + toRect.height / 2) / (scaleY || 1);

  // Cap concurrent flying tokens to keep frame pacing silky
  while (activeCoinFlights.length > 18) {
    const oldest = activeCoinFlights.shift();
    oldest.token.remove();
  }

  const batch = { landed: 0, total: count, onAllDone };
  const baseNow = performance.now();

  for (let i = 0; i < count; i += 1) {
    const token = document.createElement('span');
    token.className = 'flying-token';
    token.innerHTML = renderIcon(iconName, iconName === 'coin' ? 21 : 18);
    token.style.opacity = '0';
    dom.fxOverlay.appendChild(token);

    const spread = (i - (count - 1) / 2) * 34;
    const x1 = (x0 + x2) / 2 + spread + (Math.random() * 24 - 12);
    const y1 = Math.min(y0, y2) - 55 - Math.random() * 45;
    activeCoinFlights.push({
      token,
      toSelector,
      idx: i,
      x0, y0, x1, y1, x2, y2,
      rotDir: i % 2 === 0 ? 1 : -1,
      startTime: baseNow + i * 70,
      duration: 540 + Math.random() * 140,
      onEachLand,
      batch,
    });
  }
  if (!coinFlightRafId && activeCoinFlights.length > 0) {
    coinFlightRafId = requestAnimationFrame(stepCoinFlights);
  }
}

/* ==========================================================================
   22 Mini-Games Launch, Live Co-Op Bridge & Atomic Gift Basket Pipeline
   ========================================================================== */

function normalizeMinigameReward(gameId, raw, { newlyUnlockedDurianCrown = false, newPlushies = [], coopHarmony = false } = {}) {
  const id = resolveGameId(gameId);
  const det = MINIGAME_DETAILS[id] || MINIGAME_DETAILS.durian;
  const r = raw && typeof raw === 'object' ? raw : {};

  const nestedMats = r.materials && typeof r.materials === 'object' ? r.materials : {};
  const materials = {
    berries: Math.max(0, Math.round(Number(nestedMats.berries ?? r.berries ?? 0))),
    yarn:    Math.max(0, Math.round(Number(nestedMats.yarn    ?? r.yarn    ?? 0))),
    oak:     Math.max(0, Math.round(Number(nestedMats.oak     ?? r.oak     ?? 0))),
  };

  const rawPrimaryScore = r.score ?? r.bestCount ?? r.stack ?? r.tilesCleared ?? r.cleared ?? r.boxesWrapped ?? r.shelvesCleared ?? r.catches ?? r.count ?? 0;
  const score = Math.max(0, Math.round(Number(rawPrimaryScore) || 0));
  const hadFever = Boolean(r.hadFever);
  const bestCombo = Math.max(0, Math.round(Number(r.bestCombo || 0)));
  const label = String(r.highestFruit || r.bestFruit || r.highestTreat || '').trim().slice(0, 24);
  const gradedStars = gradeMinigameStars(id, score);

  // Unified 22-game per-partner record update (zero fallback mutating pancakeYourBest!)
  const recRes = updateMinigameRecord(state, id, {
    who: state.activePov,
    score,
    label,
    stars: gradedStars,
    bestCombo,
  });
  lastPlayedGameId = id;
  state.ui.lastPlayedGameId = id;

  // Exact v17.5 Receipt Breakdown Formula (zero double-dip):
  // 1. Pure solo subtotal = baseCoins + feverComboCoins
  const feverComboCoins = Math.max(0, Math.round(Number(r.feverBonusCoins ?? r.feverCoins ?? 0)));
  let baseCoins;
  if (r.baseCoins !== undefined && Number.isFinite(Number(r.baseCoins))) {
    baseCoins = Math.max(0, Math.round(Number(r.baseCoins)));
  } else {
    const rawSolo = Math.max(12, Math.round(Number(r.coins ?? r.honeyCoins ?? 26)));
    baseCoins = Math.max(0, rawSolo - feverComboCoins);
  }
  const soloCoins = Math.max(12, baseCoins + feverComboCoins);

  // 2. Co-Op harmony bonus
  const harmonyBonus = Math.max(0, Math.round(Number(r.harmonyBonus || 0)));
  const coopBonusCoins = coopHarmony ? Math.round(soloCoins * 0.4) + harmonyBonus : 0;

  // 3. Well-Fed Kitchen Buff (+15% on solo + co-op)
  const houseBuffs = getActiveHouseBuffs(state);
  const wellFedActive = Boolean(houseBuffs?.wellFedActive || getWellFedBuffInfo(state)?.active);
  const wellFedBonusCoins = wellFedActive ? Math.round((soloCoins + coopBonusCoins) * 0.15) : 0;

  // 4. 2x Daily Spotlight bonus
  const isSpotlight = id === getDailySpotlightGameId(getTodayKey());
  const spotlightBonusCoins = isSpotlight ? (soloCoins + coopBonusCoins) : 0;

  // 5. Couple Cozy Rank bonus on preRankTotal
  const preRankTotal = soloCoins + coopBonusCoins + wellFedBonusCoins + spotlightBonusCoins;
  const rankRes = applyCoupleRankCoinBonus(state, preRankTotal);

  // 6. Arcade quests, stars, weekly stamp, and Rested Morning (+50% on preRankTotal)
  const metaRes = recordMinigameCompletion(state, id, {
    score,
    stars: gradedStars,
    hadFever,
    isCoop: coopHarmony,
    beatBest: Boolean(recRes?.isNewPersonalBest),
    pondItem: r.pondItem,
    pondItems: r.pondItems,
    latteStamp: r.latteStamp,
    latteStamps: r.latteStamps,
    tilesCleared: r.tilesCleared ?? r.cleared,
    boxesWrapped: r.boxesWrapped ?? r.shelvesCleared,
    plushiesWon: r.plushiesWon,
    stack: r.stack,
    coinSubtotal: preRankTotal,
    creditRestedCoins: false,
  });
  recordWeeklyStamp(state);

  const restedBonusCoins = metaRes?.restedBonusUsed
    ? Math.max(0, Math.round(Number(metaRes.restedBonusCoins || Math.round(preRankTotal * 0.5))))
    : 0;
  const totalCoins = rankRes.totalCoins + restedBonusCoins;

  const earnedStars = Math.max(0, Math.min(3, Number(metaRes?.earnedStars ?? gradedStars ?? 0)));
  const newStars = Math.max(Number(metaRes?.newStars || 0), Number(recRes?.newStars || 0));

  // 7. Couple Rank XP
  const xpAmount = 18 + earnedStars * 6 + (coopHarmony ? 8 : 0) + (hadFever ? 4 : 0);
  const xpRes = addCoupleXp(state, xpAmount);

  const otherRole = state.activePov === 'her' ? 'you' : 'her';
  const partnerName = getPartnerDisplayName(state, otherRole);
  const beatPartner = Boolean(r.beatPartner || recRes?.beatPartner);
  const isNewPersonalBest = Boolean(recRes?.isNewPersonalBest);

  const baseHeadline = r.title || r.headline || det.defaultHeadline;
  const headline = isSpotlight ? `2x Spotlight! ${baseHeadline}` : baseHeadline;
  const summary = r.summary || (beatPartner
    ? `New record! You topped ${partnerName}'s best!`
    : det.defaultSummary);

  return {
    gameId: id,
    coins: totalCoins,
    materials,
    score,
    earnedStars,
    newStars,
    isNewPersonalBest,
    beatPartner,
    hadFever,
    headline,
    summary,
    newlyUnlockedDurianCrown,
    newPlushies,
    coopHarmony,
    xpGained: xpRes?.gained || xpAmount,
    leveledUp: Boolean(xpRes?.leveledUp),
    newLevel: xpRes?.newLevel || null,
    metaRes,
    xpRes,
    breakdown: {
      baseCoins,
      feverComboCoins,
      coopBonusCoins,
      wellFedBonusCoins,
      spotlightBonusCoins,
      rankBonusPct: rankRes.rankBonusPct,
      rankBonusCoins: rankRes.rankBonusCoins,
      restedBonusCoins,
      totalCoins,
    },
  };
}

function bankPendingRewardIfAny({ silent = false } = {}) {
  const pending = state.ui.pendingReward;
  if (!pending) return false;
  state.ui.pendingReward = null;
  const coinsAdd = Math.max(0, Math.round(Number(pending.coins || 0)));
  state.coins += coinsAdd;
  state.materials.berries += pending.materials?.berries || 0;
  state.materials.yarn += pending.materials?.yarn || 0;
  state.materials.oak += pending.materials?.oak || 0;
  persist({ sync: true, immediate: true });
  renderHudCoins();
  bumpElement('#coin-pill');
  if (!silent && coinsAdd > 0) {
    showToast(`Tucked +${coinsAdd} coins into the jar dish!`, { icon: 'coin', tone: 'butter', duration: 2200 });
  }
  return true;
}

async function startMinigameEngine(id, coopMeta) {
  const spec = MINIGAME_CHUNK_BY_ID[id];
  if (!spec) {
    showToast('Warming up the counter, try again!', { icon: getGameCatalogItem(id).icon });
    state.ui.playPhase = 'menu';
    renderPlayOverlay();
    syncScenePauseState();
    return;
  }

  const token = ++minigameLaunchToken;
  let mod = minigameModuleCache.get(spec.key) || null;
  if (!mod) {
    minigameLoadingGameId = id;
    renderPlayOverlay();
    syncScenePauseState();
    try {
      mod = await loadMinigameModule(spec.key);
    } catch (err) {
      console.error('Mini-game chunk load error:', err);
      if (token !== minigameLaunchToken) return;
      minigameLoadingGameId = null;
      showToast('Could not load that mini-game right now. Try again!', { icon: getGameCatalogItem(id).icon, tone: 'butter' });
      state.ui.playPhase = 'menu';
      renderPlayOverlay();
      syncScenePauseState();
      return;
    }
    if (
      token !== minigameLaunchToken ||
      state.ui.activeDrawer !== 'play' ||
      state.ui.playPhase !== 'playing' ||
      state.ui.activeGameId !== id
    ) {
      minigameLoadingGameId = null;
      return;
    }
    minigameLoadingGameId = null;
    renderPlayOverlay();
  }

  const canvas = document.getElementById('minigame-canvas');
  if (!canvas) return;

  const otherRole = state.activePov === 'her' ? 'you' : 'her';
  const myName = getPartnerDisplayName(state, state.activePov);
  const partnerName = getPartnerDisplayName(state, otherRole);
  const effectivePet = getEffectivePetState(state);
  const rec = getMinigameRecord(state, id);
  const herBestVal = otherRole === 'you' ? Number(rec.youBest || 0) : Number(rec.herBest || 0);
  const durianRec = getMinigameRecord(state, 'durian');
  const herBestFruitVal = (otherRole === 'you' ? durianRec.youLabel : durianRec.herLabel) || state.minigames.durianHerBest || 'Coconut';

  let coopOption = null;
  if (coopMeta?.enabled && net) {
    const sessionId = coopMeta.sessionId || `gs_${coopMeta.seed || Date.now()}`;
    const isArcadeCursorGame = ARCADE_COOP_CURSOR_GAMES.has(id);
    coopOption = {
      enabled: true,
      role: coopMeta.role === 'guest' ? 'guest' : 'host',
      myWho: state.activePov,
      myName,
      partnerName,
      accentColor: state.activePov === 'her' ? '#E4728D' : '#F2A93B',
      seed: coopMeta.seed || Date.now(),
      send(pkt) {
        if (!pkt || !net) return;
        net.sendGameSync({ ...pkt, gameId: id, sessionId });
      },
      sendPacket(pkt) {
        if (!pkt || !net) return;
        net.sendGameSync({ ...pkt, gameId: id, sessionId });
      },
      sendCursor({ x, y, ts } = {}) {
        if (!net) return;
        net.sendGameSync({
          type: 'arcade_cursor',
          nx: x,
          ny: y,
          x,
          y,
          name: myName,
          ts: ts || Date.now(),
          gameId: id,
          sessionId,
        });
      },
      sendAssist({ kind = 'score', ts = Date.now(), pts = 1 } = {}) {
        if (!net) return;
        net.sendGameSync({
          type: 'arcade_assist',
          kind,
          ts,
          pts,
          payload: { ts, pts },
          gameId: id,
          sessionId,
        });
      },
      onPartnerCursor() {
        // Rendered inside createArcadeRunner canvas overlay
      },
      onCoopAssist(info) {
        if (isArcadeCursorGame && info?.bonus) {
          sound.chime?.(5);
        }
      },
      onEvent(handler) {
        if (typeof handler !== 'function' || !net) return () => {};
        const prevUnsub = activeGameNetUnsub;
        const unsub = net.on('game_sync', (msg) => {
          const inner = msg?.payload && typeof msg.payload === 'object' ? msg.payload : msg;
          if (!inner) return;
          if (inner.gameId && inner.gameId !== id) return;
          if (inner.sessionId && inner.sessionId !== sessionId) return;
          handler(inner);
        });
        activeGameNetUnsub = prevUnsub
          ? () => {
              try { prevUnsub(); } catch { /* ignore */ }
              try { unsub(); } catch { /* ignore */ }
            }
          : unsub;
        return unsub;
      },
    };
  }

  const handleProgress = (info) => {
    if (!info || typeof info !== 'object') return;
    const statusEl = document.getElementById('minigame-status');
    const hintEl = document.getElementById('minigame-hint');
    const finishBtn = document.getElementById('finish-early-btn');
    if (statusEl) {
      if (typeof info.statusText === 'string') {
        statusEl.textContent = info.statusText;
      } else if (typeof info.text === 'string') {
        statusEl.textContent = info.text;
      } else if (id === 'pancake' && info.count !== undefined) {
        statusEl.textContent = `Stack: ${info.count}/${info.total || 8} | Fluffy: ${info.fluffyCount || 0}`;
      } else if (id === 'durian' && info.score !== undefined) {
        statusEl.textContent = info.highestFruit
          ? `Score: ${info.score} | Top: ${info.highestFruit}`
          : `Score: ${info.score}`;
      } else if (id === 'tiles' && info.cleared !== undefined) {
        statusEl.textContent = `Cleared: ${info.cleared}/${info.total || 36} tiles`;
      } else if (id === 'pantry' && (info.boxesWrapped !== undefined || info.shelvesCleared !== undefined)) {
        const boxes = info.boxesWrapped ?? info.shelvesCleared;
        statusEl.textContent = `Gift Boxes: ${boxes}/${info.total || 6}`;
      } else if (info.score !== undefined) {
        statusEl.textContent = `Score: ${info.score}`;
      }
    }
    if (hintEl && (typeof info.hintText === 'string' || typeof info.hint === 'string')) {
      hintEl.textContent = info.hintText || info.hint;
    }
    if (finishBtn) {
      finishBtn.hidden = !info.canCollectEarly;
    }
  };

  const callbacks = {
    sound,
    onSound(name, extra) {
      sound.play?.(name, extra);
    },
    herBest: herBestVal,
    herBestFruit: herBestFruitVal,
    partnerName,
    petName: effectivePet.name,
    ownedPlushies: state.ownedPlushies,
    pondLog: state.arcadeMeta?.pondLog || [],
    latteStamps: state.arcadeMeta?.latteStamps || [],
    coop: coopOption,
    onProgress: handleProgress,
    onStatus: handleProgress,
    onComplete(rawReward) {
      const wasCoop = Boolean(
        state.ui.activeGameCoop?.enabled &&
        rawReward?.coopPartnerActive !== false &&
        rawReward?.coopActive !== false,
      );
      destroyActiveGame();
      sound.celebrate();

      let newlyUnlockedDurianCrown = false;
      if (rawReward?.unlockedDurianCrown && !state.ownedCloset.includes('hat_durian_crown')) {
        state.ownedCloset.push('hat_durian_crown');
        newlyUnlockedDurianCrown = true;
      }

      const newPlushies = [];
      const wonList = [
        ...(Array.isArray(rawReward?.newPlushieIds) ? rawReward.newPlushieIds : []),
        ...(Array.isArray(rawReward?.plushiesWon) ? rawReward.plushiesWon : []),
        ...(rawReward?.plushieWonId ? [rawReward.plushieWonId] : []),
      ];
      for (const pid of wonList) {
        if (CLAW_PLUSHIES.some((p) => p.id === pid) && !state.ownedPlushies.includes(pid)) {
          state.ownedPlushies.push(pid);
          newPlushies.push(pid);
        }
      }

      const normalized = normalizeMinigameReward(id, rawReward, {
        newlyUnlockedDurianCrown,
        newPlushies,
        coopHarmony: wasCoop,
      });

      state.ui.pendingReward = normalized;
      state.ui.playPhase = 'reward';
      persist({ sync: true });
      renderPlayOverlay();

      const starSuffix = normalized.newStars > 0
        ? ` (+${normalized.newStars} new star${normalized.newStars === 1 ? '' : 's'}!)`
        : '';

      if (normalized.leveledUp) {
        maybeCelebrateRankUp(normalized.xpRes);
      } else if (newlyUnlockedDurianCrown) {
        spawnPetalConfetti(22);
        showToast(`King Durian merged! Unlocked King Durian Crown in Closet!${starSuffix}`, {
          icon: 'durian',
          tone: 'butter',
          duration: 3600,
        });
      } else if (newPlushies.length > 0) {
        spawnPetalConfetti(18);
        showToast(`New plushie placed onto your Loft Shelf!${starSuffix}`, {
          icon: 'claw',
          tone: 'lavender',
          duration: 3000,
        });
      } else if (normalized.newStars > 0) {
        showToast(`Earned +${normalized.newStars} new star${normalized.newStars === 1 ? '' : 's'}!`, {
          icon: 'star',
          tone: 'butter',
          duration: 2400,
        });
      }
    },
  };

  const starterFn = mod?.[spec.exportName];
  if (typeof starterFn !== 'function') {
    showToast('Warming up the counter, try again!', { icon: getGameCatalogItem(id).icon });
    state.ui.playPhase = 'menu';
    renderPlayOverlay();
    syncScenePauseState();
    return;
  }

  try {
    activeGameHandle = starterFn(canvas, callbacks, coopOption || {});
    syncScenePauseState();
    renderIosInstallPill();
  } catch (err) {
    console.error('Mini-game launch error:', err);
    showToast('Warming up the counter, try again!', { icon: getGameCatalogItem(id).icon });
    state.ui.playPhase = 'menu';
    renderPlayOverlay();
    syncScenePauseState();
  }
}

function launchMinigame(gameId, coopMeta = null) {
  const id = resolveGameId(gameId);
  clearWaitingInviteTimer();
  bankPendingRewardIfAny();
  destroyActiveGame();

  lastPlayedGameId = id;
  state.ui.lastPlayedGameId = id;
  state.ui.jarPopoverOpen = false;
  state.ui.roomUnlockModal = null;
  state.ui.pendingInvite = null;
  state.ui.waitingInvite = null;
  state.ui.preview = null;
  state.ui.sketchbookCollapsed = false;
  state.ui.activeDrawer = 'play';
  state.ui.playPhase = 'playing';
  state.ui.activeGameId = id;
  state.ui.activeGameCoop = coopMeta?.enabled ? { ...coopMeta } : null;
  state.ui.pendingReward = null;

  const hasSeen = Boolean(state.onboarding?.seenGameGuides?.[id]);
  if (!hasSeen && MINIGAME_HOWTO_CARDS?.[id]) {
    gameHowToOpen = true;
    pendingGameLaunch = { id, coopMeta };
    const preSpec = MINIGAME_CHUNK_BY_ID[id];
    if (preSpec) {
      loadMinigameModule(preSpec.key).catch(() => {});
    }
    renderAll({ skipPlay: true });
    renderPlayOverlay();
    return;
  }

  gameHowToOpen = false;
  pendingGameLaunch = null;
  renderAll({ skipPlay: true });
  renderPlayOverlay();
  startMinigameEngine(id, coopMeta);
  syncScenePauseState();
  renderIosInstallPill();
}

function collectGiftBasket(sourceBtn) {
  const reward = state.ui.pendingReward;
  if (!reward) return;

  state.ui.pendingReward = null;
  if (sourceBtn) sourceBtn.disabled = true;
  document.querySelectorAll('.gift-basket-card__actions button').forEach((b) => {
    b.disabled = true;
  });

  // Atomic credit & immediate persistence BEFORE visual Bezier flight starts!
  const startCoins = Number(state.coins || 0);
  const addCoins = Math.max(0, Math.round(Number(reward.coins || 0)));
  state.coins = startCoins + addCoins;
  const finalCoins = state.coins;
  state.materials.berries += reward.materials?.berries || 0;
  state.materials.yarn += reward.materials?.yarn || 0;
  state.materials.oak += reward.materials?.oak || 0;
  persist({ sync: true, immediate: true });

  const coinSteps = Math.min(7, Math.max(4, Math.round(addCoins / 8)));
  const coinChunk = Math.floor(addCoins / coinSteps);
  const coinRemainder = addCoins - coinChunk * coinSteps;
  let visualCoins = startCoins;

  const initialCountEl = document.getElementById('coin-count');
  if (initialCountEl) initialCountEl.textContent = String(startCoins);

  spawnComicPopWord('NICE!', { ...getElScreenPoint(sourceBtn), tone: 'butter' });

  launchBezierTokens({
    fromEl: sourceBtn,
    toSelector: '#coin-pill',
    iconName: 'coin',
    count: coinSteps,
    onEachLand(idx) {
      visualCoins += coinChunk + (idx === coinSteps - 1 ? coinRemainder : 0);
      const countEl = document.getElementById('coin-count');
      if (countEl) countEl.textContent = String(Math.min(finalCoins, visualCoins));
    },
    onAllDone() {
      const countEl = document.getElementById('coin-count');
      if (countEl) countEl.textContent = String(state.coins);
      if (state.ui.playPhase === 'reward') {
        state.ui.playPhase = 'menu';
        state.ui.activeGameId = null;
        renderHudCoins();
        renderPlayOverlay();
        renderBottomDock();
        syncScenePauseState();
      } else {
        renderHudCoins();
      }
      showToast(`Tucked +${addCoins} coins into the jar dish!`, { icon: 'gift', tone: 'butter' });
    },
  });

  launchBezierTokens({
    fromEl: sourceBtn,
    toSelector: '#dream-jar-ribbon',
    iconName: 'sparkle',
    count: 3,
  });
}

/* ==========================================================================
   Dream Jar & Milestone Polaroid Celebrations
   ========================================================================== */

function flashSpotUpgradeSparkles(spotId) {
  if (upgradeSparkleTimer) clearTimeout(upgradeSparkleTimer);
  state.ui.justUpgradedSpot = spotId;
  upgradeSparkleTimer = setTimeout(() => {
    upgradeSparkleTimer = null;
    state.ui.justUpgradedSpot = null;
    dom.dioramaStage.querySelectorAll('.just-upgraded').forEach((el) => el.classList.remove('just-upgraded'));
    dom.dioramaStage.querySelectorAll('.hcr-upgrade-burst').forEach((el) => el.remove());
  }, 2200);
}

function celebrateMilestoneUpgrade(result, { toastText = '', popWord = 'COZY!', popTone = 'matcha' } = {}) {
  if (!result) return;
  const { spot, tierCfg, polaroid } = result;
  destroyActiveGame();
  persist({ sync: true });
  state.ui.jarPopoverOpen = false;
  state.ui.roomUnlockModal = null;
  state.ui.playPhase = 'menu';
  state.ui.activeGameId = null;
  state.ui.preview = null;
  if (!isSplitStageView(document.documentElement.dataset.view)) {
    state.ui.activeDrawer = null;
  }
  coopCtrl?.setRoom?.(state.activeRoomId);
  coopCtrl?.invalidateProjection?.();
  flashSpotUpgradeSparkles(spot.id);

  renderAll();
  triggerCameraFlash();
  sound.shutter();
  setTimeout(() => sound.celebrate(), 140);
  spawnPetalConfetti(28);
  spawnComicPopWord(popWord, { tone: popTone });

  triggerAvatarReaction('you', { expression: 'happy', speechText: 'We built it!', anim: 'is-hopping', duration: 2400 });
  triggerAvatarReaction('her', { expression: 'blush', speechText: 'So dreamy!', anim: 'is-hopping', duration: 2400 });

  setTimeout(() => {
    state.ui.polaroidModal = { polaroid, isNewMilestone: true };
    renderCelebrationOverlay();
  }, 420);

  showToast(toastText || `Built ${tierCfg.name} together!`, { icon: 'sparkle', tone: 'matcha', duration: 3000 });
}

function handleTossDreamJar(triggerEl) {
  const jar = getDreamJarStatus(state);
  if (jar.isAllMaxed) return;

  if (jar.isReadyToBuild) {
    handleClaimDreamJar();
    return;
  }

  let didAnything = false;
  const who = state.activePov;
  const step = ECONOMY_CONFIG.dreamJarChipStep || 25;

  if (jar.coinsRemaining > 0 && state.coins > 0) {
    const amount = Math.min(step, jar.coinsRemaining, state.coins);
    state.coins -= amount;
    if (who === 'her') state.dreamJar.herCoins += amount;
    else state.dreamJar.youCoins += amount;
    didAnything = true;
  }

  for (const m of jar.materials) {
    if (!m.satisfiedInJar && m.inPantry > 0) {
      const move = Math.min(m.remainingNeeded, m.inPantry);
      state.materials[m.key] -= move;
      state.dreamJar.materialsAdded[m.key] = (state.dreamJar.materialsAdded[m.key] || 0) + move;
      didAnything = true;
    }
  }

  if (!didAnything) return;

  persist({ sync: true });
  sound.chime(2);
  bumpElement('#dream-jar-ribbon');
  launchBezierTokens({
    fromEl: triggerEl,
    toSelector: '#dream-jar-ribbon',
    iconName: 'coin',
    count: 3,
  });

  const updated = getDreamJarStatus(state);
  if (updated.isReadyToBuild) {
    renderAll();
    setTimeout(() => handleClaimDreamJar(), 380);
  } else {
    renderAll();
    showToast('Tossed into our Dream Jar!', { icon: 'jar', tone: 'butter' });
  }
}

function handleClaimDreamJar() {
  const jar = getDreamJarStatus(state);
  if (jar.isAllMaxed || !jar.isReadyToBuild) return;

  if (jar.kind === 'room') {
    const res = unlockRoomNow(state, jar.room.id, { free: true });
    if (res) {
      coopCtrl?.setRoom?.(jar.room.id);
      celebrateMilestoneUpgrade(res, {
        toastText: `Unlocked ${jar.room.name} together!`,
        popWord: 'DONE!',
        popTone: 'butter',
      });
    }
    return;
  }

  for (const m of jar.materials) {
    if (!m.satisfiedInJar) {
      const pull = Math.min(m.remainingNeeded, state.materials[m.key]);
      state.materials[m.key] -= pull;
      state.dreamJar.materialsAdded[m.key] = (state.dreamJar.materialsAdded[m.key] || 0) + pull;
    }
  }

  const result = applySpotUpgrade(state, jar.spot.id, jar.targetTier, {
    free: true,
    captionPrefix: `${jar.tierCfg.sceneTitle} together`,
  });
  celebrateMilestoneUpgrade(result, { popWord: 'DONE!', popTone: 'butter' });
}

/* ==========================================================================
   4 Heartwarming Partner Visit Demo Scenarios
   ========================================================================== */

function runSimulateHerVisit(btnEl) {
  const partnerName = state.partnerName || 'Maya';
  const scenario = state.demoScenarioIndex % 4;
  state.demoScenarioIndex = (state.demoScenarioIndex + 1) % 4;

  if (state.ui.activeDrawer === 'play') {
    destroyActiveGame();
    state.ui.playPhase = 'menu';
    state.ui.activeGameId = null;
    if (!isSplitStageView(document.documentElement.dataset.view)) {
      state.ui.activeDrawer = null;
    }
  }
  state.ui.mobileStudioOpen = false;
  state.ui.jarPopoverOpen = false;

  if (scenario === 0) {
    const jar = getDreamJarStatus(state);
    if (!jar.isAllMaxed) {
      const addCoins = Math.min(30, Math.max(0, jar.coinsRemaining));
      state.dreamJar.herCoins += addCoins;
      const neededMat = jar.materials.find((m) => !m.satisfiedInJar);
      if (neededMat) {
        state.dreamJar.materialsAdded[neededMat.key] = (state.dreamJar.materialsAdded[neededMat.key] || 0) + 1;
      } else {
        state.materials.yarn += 1;
      }
    } else {
      state.coins += 30;
    }

    state.partnerTrace = {
      from: 'her',
      treatId: 'warm_matcha',
      note: 'Chipped into our Dream Jar! Made you matcha',
      timestamp: 'Just now',
      unread: true,
    };

    persist({ sync: true });
    renderAll();
    sound.bell();
    launchBezierTokens({ fromEl: btnEl, toSelector: '#dream-jar-ribbon', iconName: 'heart', count: 4 });
    triggerAvatarReaction('her', { expression: 'blush', speechText: 'Left you warm matcha!', anim: 'is-hopping', duration: 2400 });
    showToast(`${partnerName} added +30 to Dream Jar & left Warm Matcha!`, { icon: 'matcha', tone: 'rose', duration: 3200 });
    return;
  }

  if (scenario === 1) {
    if (!state.ownedCloset.includes('hat_frog_beret')) state.ownedCloset.push('hat_frog_beret');
    state.avatars.you.hat = 'hat_frog_beret';
    state.avatars.her.hat = 'hat_frog_beret';
    state.ui.preview = null;

    persist({ sync: true });
    renderAll();
    sound.celebrate();
    triggerAvatarReaction('you', { expression: 'happy', speechText: 'Matching frog hats!', anim: 'is-twirling', duration: 2400 });
    triggerAvatarReaction('her', { expression: 'happy', speechText: 'Ribbit twins!', anim: 'is-twirling', duration: 2400 });
    showToast(`${partnerName} gifted matching Happy Frog Berets!`, { icon: 'twins', tone: 'matcha', duration: 3200 });
    return;
  }

  if (scenario === 2) {
    const activeSpots = getActiveRoomSpots(state);
    const pinnedId = state.dreamJar.spotId;
    let targetSpot = activeSpots.find((s) => s.id !== pinnedId && state.spots[s.id].unlockedTier === 0)
      || activeSpots.find((s) => s.id !== pinnedId && state.spots[s.id].unlockedTier < 3)
      || activeSpots.find((s) => state.spots[s.id].unlockedTier < 3);

    if (targetSpot) {
      const nextTier = state.spots[targetSpot.id].unlockedTier + 1;
      const result = applySpotUpgrade(state, targetSpot.id, nextTier, {
        free: true,
        captionPrefix: `${partnerName}'s surprise: ${getSpotTierConfig(targetSpot.id, nextTier).sceneTitle}`,
      });
      persist({ sync: true });
      flashSpotUpgradeSparkles(targetSpot.id);
      renderAll();
      sound.bell();
      setTimeout(() => sound.chime(4), 160);
      spawnPetalConfetti(14);
      spawnComicPopWord('COZY!', { tone: 'matcha' });
      triggerAvatarReaction('her', { expression: 'happy', speechText: 'Surprise upgrade!', anim: 'is-hopping', duration: 2400 });
      triggerAvatarReaction('you', { expression: 'blush', speechText: 'I love it here!', anim: 'is-hopping', duration: 2400 });
      showToast(`${partnerName} upgraded ${result.tierCfg.name}!`, { icon: 'decor', tone: 'matcha', duration: 3200 });
    } else {
      state.coins += 50;
      persist({ sync: true });
      renderAll();
      sound.chime(3);
      showToast(`${partnerName} tidied our cozy nook (+50 Coins)!`, { icon: 'sparkle', tone: 'rose' });
    }
    return;
  }

  const jar = getDreamJarStatus(state);
  if (!jar.isAllMaxed) {
    state.dreamJar.herCoins += jar.coinsRemaining;
    for (const m of jar.materials) {
      state.dreamJar.materialsAdded[m.key] = m.needed;
    }
    if (jar.kind === 'room') {
      const res = unlockRoomNow(state, jar.room.id, { free: true });
      if (res) {
        coopCtrl?.setRoom?.(jar.room.id);
        celebrateMilestoneUpgrade(res, {
          toastText: `${partnerName} finished the Dream Jar & unlocked ${jar.room.name}!`,
          popWord: 'DONE!',
          popTone: 'butter',
        });
      }
    } else {
      const result = applySpotUpgrade(state, jar.spot.id, jar.targetTier, {
        free: true,
        captionPrefix: `Finished our ${jar.tierCfg.name}!`,
      });
      celebrateMilestoneUpgrade(result, {
        toastText: `${partnerName} finished the Dream Jar! Keepsake Polaroid snapped!`,
        popWord: 'DONE!',
        popTone: 'butter',
      });
    }
  } else {
    const pol = {
      id: `pol_golden_${Date.now()}`,
      roomId: state.activeRoomId,
      spotId: state.activeSceneSpotId,
      tier: state.spots[state.activeSceneSpotId]?.activeTier || 0,
      title: 'Cozy Home Together',
      caption: 'Every corner glowing with warmth',
      dateLabel: `Memory #${state.scrapbook.length + 1}`,
      lighting: state.lighting,
    };
    state.scrapbook.unshift(pol);
    persist({ sync: true });
    triggerCameraFlash();
    sound.shutter();
    setTimeout(() => sound.celebrate(), 120);
    spawnPetalConfetti(26);
    state.ui.polaroidModal = { polaroid: pol, isNewMilestone: true };
    renderAll();
  }
}

/* ==========================================================================
   Drawer Navigation & Action Dispatcher
   ========================================================================== */

function mapRewardsTabToUsSubtab(tab) {
  const t = String(tab || '').toLowerCase();
  if (t === 'jukebox' || t === 'scrapbook' || t === 'memories' || t === 'polaroids') return 'memories';
  if (t === 'today') return 'today';
  return 'gifts';
}

function setDrawerTab(tabId) {
  openDrawer(tabId);
}

function openDrawer(drawerId) {
  let targetDrawer = drawerId;
  if (targetDrawer === 'rewards' || targetDrawer === 'us') {
    if (targetDrawer === 'rewards') {
      state.ui.usSubtab = mapRewardsTabToUsSubtab(state.ui.rewardsTab);
    }
    targetDrawer = 'coop';
  }
  if (state.ui.activeDrawer === 'play' && targetDrawer !== 'play') {
    destroyActiveGame();
    state.ui.playPhase = 'menu';
    state.ui.activeGameId = null;
    gameHowToOpen = false;
    pendingGameLaunch = null;
  }
  closeTransientOverlays({ render: false });
  duetArcOpen = false;
  state.ui.preview = null;
  state.ui.sketchbookCollapsed = false;
  state.ui.activeDrawer = targetDrawer;
  if (targetDrawer === 'closet') {
    state.ui.closetWho = state.activePov;
  }
  renderAll();
}

function closeDrawer() {
  bankPendingRewardIfAny();
  if (state.ui.activeDrawer === 'play') {
    destroyActiveGame();
    state.ui.playPhase = 'menu';
    state.ui.activeGameId = null;
    gameHowToOpen = false;
    pendingGameLaunch = null;
  }
  const split = isSplitStageView(document.documentElement.dataset.view);
  if (split) {
    state.ui.activeDrawer = null;
    state.ui.sketchbookCollapsed = true;
  } else {
    state.ui.activeDrawer = null;
  }
  state.ui.preview = null;
  renderAll();
}

async function handleAction(action, target) {
  switch (action) {
    /* --- Top Studio Bar: Pairing, Format, Bot & Demo --- */
    case 'toggle-mobile-studio': {
      sound.woodClick();
      mobileRoomMenuOpen = false;
      state.ui.mobileStudioOpen = !state.ui.mobileStudioOpen;
      renderStudioHeader();
      renderMobileRoomMenu();
      break;
    }

    case 'toggle-mobile-room-menu': {
      sound.woodClick();
      const nextOpen = !mobileRoomMenuOpen;
      closeTransientOverlays({ except: 'mobileRoom', render: false });
      mobileRoomMenuOpen = nextOpen;
      renderTopAwning();
      renderStudioHeader();
      renderSettingsPopover();
      renderJarPopover();
      renderRoomUnlockPopover();
      renderMobileRoomMenu();
      renderExpressionDock();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'edit-room-code': {
      sound.woodClick();
      state.ui.roomCodeEditing = true;
      renderStudioHeader();
      const inp = document.getElementById('room-code-input');
      if (inp) {
        inp.focus();
        inp.select();
      }
      break;
    }

    case 'cancel-room-code': {
      sound.woodClick();
      state.ui.roomCodeEditing = false;
      renderStudioHeader();
      break;
    }

    case 'copy-invite':
    case 'invite-partner': {
      sound.bell();
      if (net) {
        const res = await net.invitePartner();
        if (res?.ok) {
          showToast(
            res.method === 'share'
              ? 'Partner invite sheet opened!'
              : `Copied partner invite link for Room ${state.roomCode}!`,
            { icon: 'link', tone: 'rose', duration: 2800 },
          );
        } else {
          showToast(`Share Room Code ${state.roomCode} with your partner!`, { icon: 'link', duration: 2800 });
        }
      }
      break;
    }

    case 'open-split-tab': {
      sound.pop();
      if (net) {
        const opened = net.openSplitPartnerTab();
        if (opened) {
          showToast('Opened Partner Tab! Walk, chat & play Co-Op live!', { icon: 'users', tone: 'matcha', duration: 3000 });
        } else {
          showToast('Allow popups or copy the Invite link into a second tab!', { icon: 'users', tone: 'butter', duration: 3000 });
        }
      }
      break;
    }

    case 'toggle-bot': {
      sound.woodClick();
      state.botEnabled = !state.botEnabled;
      state.partnerBotEnabled = state.botEnabled;
      coopCtrl?.setPartnerBotEnabled?.(state.botEnabled);
      persist();
      renderStudioHeader();
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
      showToast(state.botEnabled ? 'Partner Companion Bot On!' : 'Partner Companion Bot Off', { icon: 'heart', duration: 1800 });
      break;
    }

    case 'set-format': {
      const next = target.dataset.formatOpt;
      if (!FORMAT_MODES.includes(next)) break;
      sound.woodClick();
      state.formatPref = next;
      persist();
      applyResponsiveFormat({ fromUserSwitch: true });
      break;
    }

    case 'simulate-visit': {
      runSimulateHerVisit(target);
      break;
    }

    case 'set-pov': {
      if (net && net.transportMode === 'cloud' && !net.isSplitTab) {
        sound.woodClick();
        houseFeatures?.openRolePicker?.(state.roomCode, { dismissable: true });
        break;
      }
      const pov = target.dataset.pov === 'her' ? 'her' : 'you';
      if (state.activePov === pov) break;
      sound.woodClick();
      state.activePov = pov;
      state.ui.closetWho = pov;
      persist();
      renderStudioHeader();
      renderTopAwning();
      renderRoom();
      if (state.ui.activeDrawer && state.ui.activeDrawer !== 'play') renderDrawerSheet();
      if (state.ui.activeDrawer === 'play' && !isPlayingMinigameNow()) renderPlayOverlay();
      if (state.ui.settingsOpen) renderSettingsPopover();
      houseFeatures?.refreshIfOpen?.();
      showToast(`Viewing as ${getPartnerDisplayName(state, pov)}`, {
        icon: 'heart',
        tone: pov === 'her' ? 'rose' : 'default',
        duration: 1800,
      });
      break;
    }

    case 'add-demo-coins': {
      state.coins += 100;
      persist({ sync: true });
      renderHudCoins();
      if (state.ui.activeDrawer && state.ui.activeDrawer !== 'play') renderDrawerSheet();
      sound.chime(4);
      bumpElement('#coin-pill');
      showToast('+100 Honey Coins added!', { icon: 'coin', tone: 'butter', duration: 1700 });
      break;
    }

    case 'reset-demo': {
      destroyActiveGame();
      clearAllAppTimers();
      clearSavedState();
      const urlRoomParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('room') : null;
      const keepCode = urlRoomParam
        ? urlRoomParam.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
        : (state.roomCode || generateRoomCode());
      state = createDefaultState();
      state.roomCode = keepCode;
      welcomeDraft.invitedRoom = urlRoomParam ? keepCode : '';
      mobileRoomMenuOpen = false;
      ensureHouseState(state);
      ensureLivingHomeState(state);
      ensureRewardsState(state);
      ensureCoupleQolState(state);
      sound.setJukeboxTrack?.('track_none');
      coopCtrl?.reset?.();
      petCtrl?.reset?.();
      startAutoClockTimer();
      syncRoomAmbience();
      sound.paper();
      applyResponsiveFormat({ fromUserSwitch: false });
      renderAll();
      showToast('Fresh Day 1 at Honeycrumb Nook!', { icon: 'sparkle', duration: 2000 });
      break;
    }

    /* --- Connected Room Switcher (All 7 House Rooms) --- */
    case 'tap-room-tab': {
      const roomId = target.dataset.roomId;
      if (!roomId) break;
      if (isRoomUnlocked(state, roomId)) {
        switchRoom(roomId);
      } else {
        mobileRoomMenuOpen = false;
        renderMobileRoomMenu();
        sound.woodClick();
        state.ui.jarPopoverOpen = false;
        state.ui.roomUnlockModal = state.ui.roomUnlockModal === roomId ? null : roomId;
        renderJarPopover();
        renderRoomUnlockPopover();
      }
      break;
    }

    case 'close-room-unlock': {
      sound.woodClick();
      state.ui.roomUnlockModal = null;
      renderRoomUnlockPopover();
      break;
    }

    case 'confirm-unlock-room': {
      const roomId = target.dataset.roomId;
      const result = unlockRoomNow(state, roomId);
      if (!result) {
        sound.woodClick();
        showToast('Not enough Honey Coins yet, pin it to Dream Jar!', { icon: 'jar', tone: 'butter' });
        break;
      }
      coopCtrl?.setRoom?.(roomId);
      celebrateMilestoneUpgrade(result, { toastText: `Welcome to ${result.room.name}!` });
      break;
    }

    case 'pin-room-dream-jar': {
      const roomId = target.dataset.roomId;
      if (!roomId) break;
      sound.bell();
      pinRoomToDreamJar(state, roomId);
      state.ui.roomUnlockModal = null;
      persist({ sync: true });
      renderHudCoins();
      renderDrawerUpdate();
      bumpElement('#dream-jar-ribbon');
      showToast(`Pinned ${getRoomConfig(roomId).name} to Dream Jar!`, { icon: 'pin', tone: 'rose' });
      break;
    }

    /* --- Top Awning, Lighting & Sound --- */
    case 'cycle-lighting': {
      sound.woodClick();
      const idx = LIGHTING_CYCLE.indexOf(state.lighting);
      state.autoLighting = false;
      state.lighting = LIGHTING_CYCLE[(idx + 1) % LIGHTING_CYCLE.length];
      persist({ sync: true });
      updateScreenAttributes();
      renderTopAwning();
      renderRoom();
      syncRoomAmbience();
      if (state.ui.settingsOpen) renderSettingsPopover();
      const names = {
        day: 'Morning Sunlight',
        golden: 'Golden Hour',
        dusk: 'Cozy Lantern Dusk',
        night: 'Starry Midnight',
      };
      showToast(names[state.lighting] || 'Morning Sunlight', {
        icon: state.lighting === 'day' ? 'sun' : state.lighting === 'golden' ? 'sunset' : 'moon',
        duration: 1600,
      });
      break;
    }

    case 'toggle-room-dim': {
      sound.woodClick();
      state.roomDim = !state.roomDim;
      persist({ sync: true });
      houseFeatures?.syncCinemaDimVeil?.();
      if (state.ui.settingsOpen) renderSettingsPopover();
      showToast(state.roomDim ? 'Room lights softly dimmed!' : 'Room lights back to bright!', {
        icon: state.roomDim ? 'moon' : 'sun',
        tone: state.roomDim ? 'lavender' : 'butter',
        duration: 1600,
      });
      break;
    }

    case 'toggle-mute': {
      sound.unlock?.();
      const muted = sound.toggleMute();
      if (!muted) {
        sound.setJukeboxTrack?.(state.jukebox?.activeTrackId || 'track_lullaby');
        syncRoomAmbience();
        sound.chime(4);
      }
      renderMutePlaque();
      if (state.ui.settingsOpen) renderSettingsPopover();
      break;
    }

    case 'test-sound': {
      if (sound.isMuted()) {
        sound.setMuted(false);
      }
      sound.unlock?.();
      if (state.jukebox?.activeTrackId && state.jukebox.activeTrackId !== 'track_none') {
        sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
      }
      sound.testChime?.();
      renderMutePlaque();
      if (state.ui.settingsOpen) renderSettingsPopover();
      showToast("Kettle's whistling - sound works!", { icon: 'soundOn', tone: 'matcha', duration: 2000 });
      break;
    }

    case 'toggle-jukebox':
    case 'toggle-jukebox-quick': {
      sound.unlock?.();
      const curr = state.jukebox?.activeTrackId || 'track_none';
      const unlocked = Array.isArray(state.jukebox?.unlockedTracks) ? state.jukebox.unlockedTracks : [];
      const targetTrackId = curr !== 'track_none'
        ? 'track_none'
        : (unlocked.includes('track_lullaby') ? 'track_lullaby' : (unlocked.find((id) => id !== 'track_none') || 'track_lullaby'));
      const res = selectJukeboxTrack(state, targetTrackId);
      if (res?.ok) {
        if (res.track.id !== 'track_none' && sound.isMuted()) {
          sound.setMuted(false);
        }
        sound.setJukeboxTrack?.(res.track.id);
        sound.pop();
        persist({ sync: true });
        renderMutePlaque();
        renderRoom();
        if (state.ui.settingsOpen) renderSettingsPopover();
        showToast(
          res.track.id === 'track_none' ? 'Jukebox resting quietly.' : `Now spinning: ${res.track.title}`,
          { icon: 'musicNote', tone: 'lavender', duration: 2000 },
        );
      }
      break;
    }

    case 'toggle-jar-popover': {
      sound.paper();
      const nextOpen = !state.ui.jarPopoverOpen;
      closeTransientOverlays({ except: 'jar', render: false });
      state.ui.jarPopoverOpen = nextOpen;
      renderTopAwning();
      renderMutePlaque();
      renderSettingsPopover();
      renderJarPopover();
      renderRoomUnlockPopover();
      renderMobileRoomMenu();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'close-jar-popover': {
      sound.woodClick();
      state.ui.jarPopoverOpen = false;
      renderTopAwning();
      renderJarPopover();
      renderTourOverlay();
      break;
    }

    case 'toss-dream-jar': {
      handleTossDreamJar(target);
      break;
    }

    case 'claim-dream-jar': {
      handleClaimDreamJar();
      break;
    }

    case 'change-jar-goal': {
      sound.paper();
      state.ui.jarPopoverOpen = false;
      openDrawer('decor');
      showToast('Tap Pin on any upgrade to set Dream Jar!', { icon: 'pin', duration: 2400 });
      break;
    }

    /* --- Navigation & Drawers --- */
    case 'toggle-drawer': {
      const drawer = target.dataset.drawer;
      sound.woodClick();
      if (state.ui.activeDrawer === drawer && !state.ui.sketchbookCollapsed) {
        closeDrawer();
      } else {
        openDrawer(drawer);
      }
      break;
    }

    case 'open-drawer': {
      sound.woodClick();
      openDrawer(target.dataset.drawer);
      break;
    }

    case 'close-drawer': {
      sound.woodClick();
      closeDrawer();
      break;
    }

    /* --- Living Diorama: Avatars, Spots, Pets, Counter Note --- */
    case 'tap-avatar': {
      const who = target.dataset.who === 'her' ? 'her' : 'you';
      // Let coop.js drive playful animated self-stroll & walk-to-partner cleanly without SVG wipes!
      if (coopCtrl?.didConsumeStageClick?.()) break;
      if (coopCtrl?.handleTapAvatar) {
        coopCtrl.handleTapAvatar(who);
        break;
      }
      sound.pop();
      const list = AVATAR_QUIPS[who];
      const text = list[quipIndex % list.length];
      quipIndex += 1;
      triggerAvatarReaction(who, {
        expression: quipIndex % 2 === 0 ? 'blush' : 'happy',
        speechText: text,
        anim: 'is-hopping',
        hearts: true,
        duration: 2100,
      });
      break;
    }

    case 'create-new-room': {
      sound.celebrate();
      closeTransientOverlays({ render: false });
      destroyActiveGame();
      clearAllAppTimers();
      const newCode = generateRoomCode();
      saveState(state);
      const fresh = createFreshRoomState(state, newCode);
      Object.assign(state, fresh);
      state.activePov = 'you';
      state.ui.closetWho = 'you';
      ensureHouseState(state);
      ensureLivingHomeState(state);
      ensureRewardsState(state);
      ensureCoupleQolState(state);
      startAutoClockTimer();
      syncRoomAmbience();
      state.ui.settingsOpen = false;
      state.ui.roomCodeEditing = false;
      if (net) {
        voiceCtrl?.onRoomChanged?.();
        net.switchRoomCode(newCode, { role: 'you', source: 'user_claim' });
      }
      sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
      persist({ sync: true, immediate: true });
      coopCtrl?.reset?.();
      petCtrl?.reset?.();
      renderAll();
      if (net && typeof net.claimRoomRole === 'function') {
        const claimRes = await net.claimRoomRole(newCode, {
          action: 'create',
          requestedRole: 'you',
          displayName: state.playerName,
          apply: true,
          connect: true,
        });
        renderStudioHeader();
        if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
        if (state.ui.settingsOpen) renderSettingsPopover();
        const pinHint = claimRes?.hostPin ? ` Host PIN: ${claimRes.hostPin}` : '';
        showToast(`Created Home Room ${newCode}!${pinHint}`, { icon: 'crownKey', tone: 'matcha', duration: 3600 });
      } else {
        showToast(`Created persistent Room ${newCode}!`, { icon: 'sparkle', tone: 'matcha', duration: 3000 });
      }
      break;
    }

    case 'sit-seat': {
      if (state.ui.activeDrawer === 'decor') break;
      const seatId = target.dataset.seatId;
      if (seatId) {
        coopCtrl?.sitOnSeat?.(seatId);
      }
      break;
    }

    case 'stand-up': {
      coopCtrl?.standUp?.();
      break;
    }

    case 'sit-together-quick': {
      coopCtrl?.sitTogetherNearest?.();
      break;
    }

    case 'room-prop': {
      if (state.ui.activeDrawer === 'decor') break;
      const propId = target.dataset.propId;
      if ((propId === 'bakery_counter' || propId === 'bakery_kettle') && state.activeRoomId === 'bakery' && coopCtrl?.showPropChoicePill) {
        sound.woodClick();
        coopCtrl.showPropChoicePill(89, 274, [
          { label: 'Espresso Bar', icon: 'matcha', onSelect: () => handleAction('open-bakery-bar', target) },
          {
            label: 'Play Matcha Pour',
            icon: 'play',
            onSelect: () => {
              if (coopCtrl?.walkToFurnitureAndPlay) {
                coopCtrl.walkToFurnitureAndPlay('bakery_kettle', 'matchaPour', (gid) => launchMinigame(gid));
              } else {
                launchMinigame('matchaPour');
              }
            },
          },
        ]);
        break;
      }
      if ((propId === 'bath_towel_ladder' || propId === 'bath_boba') && state.activeRoomId === 'bath' && coopCtrl?.showPropChoicePill) {
        sound.woodClick();
        coopCtrl.showPropChoicePill(47, 320, [
          { label: 'Vanity Routine', icon: 'sparkle', onSelect: () => handleAction('start-bath-vanity', target) },
          {
            label: 'Play Boba Pop',
            icon: 'play',
            onSelect: () => {
              if (coopCtrl?.walkToFurnitureAndPlay) {
                coopCtrl.walkToFurnitureAndPlay('bath_boba', 'bobaPop', (gid) => launchMinigame(gid));
              } else {
                launchMinigame('bobaPop');
              }
            },
          },
        ]);
        break;
      }
      if (propId) {
        coopCtrl?.triggerRoomProp?.(propId);
      }
      break;
    }

    case 'tap-jukebox': {
      if (state.ui.activeDrawer === 'decor') break;
      const currentTrack = state.jukebox?.activeTrackId || 'track_none';
      if (currentTrack === 'track_none') {
        const firstFree = JUKEBOX_TRACKS.find((t) => t.id !== 'track_none' && (t.coins === 0 || state.jukebox?.unlockedTracks?.includes(t.id)));
        if (firstFree) {
          selectJukeboxTrack(state, firstFree.id);
          sound.setJukeboxTrack?.(firstFree.id);
          sound.chime(5);
          persist({ sync: true });
          renderRoom();
          showToast(`Now spinning: ${firstFree.title}! Tap again for Jukebox.`, { icon: 'musicNote', tone: 'lavender', duration: 2400 });
          break;
        }
      }
      sound.pop();
      state.ui.rewardsTab = 'jukebox';
      state.ui.usSubtab = 'memories';
      openDrawer('coop');
      break;
    }

    case 'tap-pet': {
      const tappedId = target.dataset.petId || target.closest?.('[data-pet-id]')?.dataset?.petId || state.pets.activeId;
      if (tappedId && state.pets.owned.includes(tappedId)) {
        state.pets.activeId = tappedId;
      }
      petCtrl?.petCompanion?.(state.activePov, { speciesId: tappedId, petId: tappedId });
      state.petCare.affection = Math.min(100, state.petCare.affection + 5);
      persist();
      if (state.ui.activeDrawer === 'pets') renderDrawerSheet();
      break;
    }

    case 'tap-spot': {
      // Floor clicks handled as animated walking by coop.js must NOT trigger tap-spot / renderRoom()
      if (coopCtrl?.didConsumeStageClick?.()) break;
      const spotId = target.dataset.spotId;
      if (!spotId || !state.spots[spotId]) break;
      sound.woodClick();
      if (state.ui.activeDrawer === 'decor') {
        state.ui.decorSubTab = 'spots';
        state.ui.decorFilter = spotId;
        state.ui.selectedSpotId = spotId;
        renderDrawerUpdate();
      } else {
        state.activeSceneSpotId = spotId;
        persist();
        const cfg = getSpotTierConfig(spotId, state.spots[spotId].activeTier);
        showToast(cfg.sceneTitle, { icon: 'heart', duration: 1900 });
      }
      break;
    }

    case 'select-spot': {
      const spotId = target.dataset.spotId;
      if (!spotId || !state.spots[spotId]) break;
      sound.pop();
      state.ui.decorSubTab = 'spots';
      state.ui.decorFilter = spotId;
      state.ui.selectedSpotId = spotId;
      const unlocked = state.spots[spotId].unlockedTier;
      const spot = getSpotConfig(spotId);
      state.ui.preview = unlocked + 1 < spot.tiers.length
        ? { type: 'decor', spotId, tier: unlocked + 1 }
        : null;
      renderPreviewUpdate();
      break;
    }

    case 'open-note': {
      sound.paper();
      state.ui.rewardsTab = 'gifts';
      state.ui.usSubtab = 'gifts';
      openDrawer('coop');
      break;
    }

    case 'open-scrapbook': {
      sound.paper();
      state.ui.rewardsTab = 'scrapbook';
      state.ui.usSubtab = 'memories';
      openDrawer('coop');
      break;
    }

    case 'open-rewards': {
      sound.paper();
      const targetTab = target?.dataset?.tab || target?.dataset?.subtab || state.ui.rewardsTab || 'gifts';
      state.ui.rewardsTab = targetTab;
      state.ui.usSubtab = mapRewardsTabToUsSubtab(targetTab);
      openDrawer('coop');
      break;
    }

    case 'us-subtab': {
      sound.paper();
      const nextSub = target?.dataset?.subtab || target?.dataset?.tab || 'today';
      state.ui.usSubtab = ['today', 'gifts', 'memories'].includes(nextSub) ? nextSub : 'today';
      if (state.ui.activeDrawer !== 'coop') {
        openDrawer('coop');
      } else {
        renderDrawerSheet();
      }
      break;
    }

    case 'open-travel-passport': {
      sound.paper();
      state.ui.travelTab = 'passport';
      openDrawer('travel');
      break;
    }

    case 'open-play': {
      sound.paper();
      openDrawer('play');
      break;
    }

    case 'open-closet': {
      sound.paper();
      openDrawer('closet');
      break;
    }

    /* --- v26 Living-Home Rituals & Room Interactions --- */
    case 'open-sky-weather': {
      sound.paper();
      closeTransientOverlays({ except: 'houseFeatures', render: true });
      if (typeof houseFeatures?.openSkyWeatherModal === 'function') {
        houseFeatures.openSkyWeatherModal();
      } else {
        houseFeatures?.handleAction?.('open-sky-weather', target?.dataset || {}, target);
      }
      break;
    }

    case 'open-loft-sleep': {
      if (state.ui.activeDrawer === 'decor') break;
      sound.paper();
      const loftMode = target?.dataset?.loftMode || 'bed';
      if (typeof houseFeatures?.openLoftSleepModal === 'function') {
        houseFeatures.openLoftSleepModal(loftMode);
      } else {
        houseFeatures?.handleAction?.('open-loft-sleep', { ...(target?.dataset || {}), loftMode }, target);
      }
      break;
    }

    case 'open-mail-slot': {
      if (state.ui.activeDrawer === 'decor') break;
      sound.playDoorBell?.() || sound.paper();
      if (typeof houseFeatures?.openMailSlotModal === 'function') {
        houseFeatures.openMailSlotModal();
      } else {
        houseFeatures?.handleAction?.('open-mail-slot', target?.dataset || {}, target);
      }
      break;
    }

    case 'open-bakery-bar': {
      if (state.ui.activeDrawer === 'decor') break;
      sound.paper();
      if (typeof houseFeatures?.openBakeryBarModal === 'function') {
        houseFeatures.openBakeryBarModal();
      } else {
        houseFeatures?.handleAction?.('open-bakery-bar', target?.dataset || {}, target);
      }
      break;
    }

    case 'open-shared-easel': {
      if (state.ui.activeDrawer === 'decor') break;
      sound.paper();
      if (typeof houseFeatures?.openSharedEaselModal === 'function') {
        houseFeatures.openSharedEaselModal();
      } else {
        houseFeatures?.handleAction?.('open-shared-easel', target?.dataset || {}, target);
      }
      break;
    }

    case 'open-wall-polaroids': {
      if (state.ui.activeDrawer === 'decor') break;
      sound.paper();
      if (typeof houseFeatures?.openWallPolaroidsModal === 'function') {
        houseFeatures.openWallPolaroidsModal();
      } else {
        houseFeatures?.handleAction?.('open-wall-polaroids', target?.dataset || {}, target);
      }
      break;
    }

    case 'open-photo-booth': {
      if (state.ui.activeDrawer === 'decor') break;
      houseFeatures?.closeAnyOpenModal?.();
      if (state.ui.settingsOpen) {
        state.ui.settingsOpen = false;
        renderSettingsPopover();
      }
      sound.playFabricRustle?.();
      photoBoothCtrl?.open?.();
      break;
    }

    case 'set-deck-ultra': {
      const next = target.dataset.deckUltra || 'auto';
      sound.woodClick();
      state.settings.deckUltra = ['auto', 'on', 'off'].includes(next) ? next : 'auto';
      powerGovernor.setDeckUltraPref(state.settings.deckUltra);
      deckFxCtrl?.syncState?.();
      persist();
      renderSettingsPopover();
      showToast(`Deck Ultra FX: ${state.settings.deckUltra === 'off' ? 'Off' : powerGovernor.getStatusLabel()}`, { icon: 'deckSparkle', tone: 'butter', duration: 2000 });
      break;
    }

    case 'open-deck-controls': {
      sound.paper();
      if (coupleQoL?.openDeckControlsModal) {
        coupleQoL.openDeckControlsModal();
      } else {
        closeTransientOverlays({ except: 'qol', render: false });
        activeQolModal = 'deckControls';
        renderQolModal();
        renderTourOverlay();
        renderIosInstallPill();
        syncScenePauseState();
      }
      break;
    }

    case 'deck-open-pictures': {
      sound.woodClick();
      if (steamDeckCtrl?.openPicturesFolder) {
        await steamDeckCtrl.openPicturesFolder();
      } else if (typeof window !== 'undefined' && window.SecondHomeDeckNative?.openPicturesFolder) {
        await window.SecondHomeDeckNative.openPicturesFolder();
      }
      break;
    }

    case 'deck-toggle-fullscreen': {
      sound.woodClick();
      if (steamDeckCtrl?.toggleFullscreen) {
        await steamDeckCtrl.toggleFullscreen();
      } else if (typeof window !== 'undefined' && window.SecondHomeDeckNative?.toggleFullscreen) {
        await window.SecondHomeDeckNative.toggleFullscreen();
      }
      break;
    }

    case 'deck-quit-app': {
      steamDeckCtrl?.quitToSteam?.();
      break;
    }

    case 'refill-pet-bowl': {
      if (state.ui.activeDrawer === 'decor') break;
      const lh = ensureLivingHomeState(state);
      const now = Date.now();
      const neededRefill = (lh.pets.bowlFood < 100 || lh.pets.bowlWater < 100);
      const canReward = neededRefill || (now - lastPetBowlRewardAt >= 60000);
      lh.pets.bowlFood = 100;
      lh.pets.bowlWater = 100;
      lh.pets.bowlUpdatedAt = now;
      state.petCare.hunger = Math.min(100, Number(state.petCare.hunger || 80) + 18);
      if (canReward) {
        lastPetBowlRewardAt = now;
        state.coins = Math.max(0, Number(state.coins || 0)) + 5;
        lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
        bumpElement('#coin-pill');
        spawnComicPopWord('+5c!', { tone: 'butter' });
      }
      if (typeof sound.petChirp === 'function') sound.petChirp();
      else if (typeof sound.chime === 'function') sound.chime(5);
      else sound.pop?.();
      coopCtrl?.spawnFxAt?.(356, 314, 'sparkles');
      petCtrl?.feedCompanion?.(state.activePov);
      persist({ sync: true });
      net?.sendLivingHomeSync?.({ kind: 'pet_bowl', pets: { ...lh.pets }, rituals: { ...lh.rituals } });
      renderHudCoins();
      renderRoom();
      if (state.ui.activeDrawer === 'pets' || state.ui.activeDrawer === 'coop') renderDrawerSheet();
      showToast(
        canReward
          ? 'Refilled ceramic kibble and water bowls! +5 Honey Coins'
          : 'Bowls are fresh and brimming! Your pet chirped happily.',
        { icon: 'petBowl', tone: 'matcha', duration: 2200 }
      );
      break;
    }

    case 'eat-plated-meal': {
      if (state.ui.activeDrawer === 'decor') break;
      const lh = ensureLivingHomeState(state);
      const plates = lh.kitchen.tablePlates;
      if (!plates || Number(plates.servingsLeft || 0) <= 0) {
        sound.woodClick();
        showToast('Plates are clean! Cook a warm meal at the stove.', { icon: 'stovePot', tone: 'oat', duration: 2100 });
        break;
      }
      const dishLabel = plates.label || 'Home-Cooked Meal';
      plates.servingsLeft = Math.max(0, Number(plates.servingsLeft || 0) - 1);
      const now = Date.now();
      ensureHouseState(state);
      state.house.kitchen.buffUntil = Math.max(Number(state.house.kitchen.buffUntil || 0), now + 30 * 60 * 1000);
      state.house.kitchen.updatedAt = now;
      lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
      if (typeof sound.playCrunch === 'function') sound.playCrunch();
      else sound.pop?.();
      coopCtrl?.spawnFxAt?.(240, 344, 'hearts');
      coopCtrl?.triggerCoopAction?.('kitchen_taste', { silent: true });
      persist({ sync: true });
      net?.sendLivingHomeSync?.({ kind: 'table_plates', kitchen: { tablePlates: { ...plates } }, rituals: { ...lh.rituals } });
      renderRoom();
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
      showToast(`Shared ${dishLabel}! Well-Fed +15% Coins buff active!`, { icon: 'heart', tone: 'butter', duration: 2500 });
      break;
    }

    case 'start-bath-vanity': {
      if (state.ui.activeDrawer === 'decor') break;
      bathVanityMode = bathVanityMode === 'vanity_brush' ? 'vanity_mask' : 'vanity_brush';
      coopCtrl?.sitOnSeat?.('seat_bath_vanity', { silent: true, immediateBotJoin: true });
      coopCtrl?.triggerCoopAction?.(bathVanityMode, { bothActors: true });
      break;
    }

    case 'garden-pizza-bake': {
      if (state.ui.activeDrawer === 'decor') break;
      const lh = ensureLivingHomeState(state);
      lh.rituals.ritualsDoneTotal = Number(lh.rituals.ritualsDoneTotal || 0) + 1;
      if (typeof sound.playCrunch === 'function') sound.playCrunch();
      else if (typeof sound.sizzle === 'function') sound.sizzle();
      else sound.pop?.();
      coopCtrl?.spawnFxAt?.(468, 304, 'hearts');
      coopCtrl?.spawnFxAt?.(468, 294, 'sparkles');
      coopCtrl?.showSpeechBubble?.(state.activePov, 'Fresh wood-fired pizza for two!', 2600);
      persist({ sync: true });
      net?.sendLivingHomeSync?.({ kind: 'ritual', rituals: { ...lh.rituals } });
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
      showToast('Crispy artisan pizza right out of the brick oven!', { icon: 'heart', tone: 'butter', duration: 2400 });
      break;
    }

    case 'living-pass-popcorn': {
      if (state.ui.activeDrawer === 'decor') break;
      coopCtrl?.triggerCoopAction?.('popcorn_toss', { bothActors: true });
      break;
    }

    case 'living-blanket-wrap': {
      if (state.ui.activeDrawer === 'decor') break;
      coopCtrl?.triggerCoopAction?.('sofa_blanket', { bothActors: true });
      break;
    }

    case 'office-shoulder-pat': {
      if (state.ui.activeDrawer === 'decor') break;
      coopCtrl?.triggerCoopAction?.('office_shoulder_pat', { bothActors: true });
      break;
    }

    case 'kitchen-taste-test': {
      if (state.ui.activeDrawer === 'decor') break;
      coopCtrl?.triggerCoopAction?.('kitchen_taste', { bothActors: true });
      break;
    }

    /* --- 7-Room House Features & Bulletproof Identity Modals --- */
    case 'open-living-tv':
    case 'toggle-fireplace':
    case 'toggle-cinema-dim':
    case 'cycle-blanket-color':
    case 'open-fridge':
    case 'open-cooking':
    case 'eat-dish':
    case 'open-desk-designer':
    case 'open-focus-timer':
    case 'open-spa-tub':
    case 'toggle-candles':
    case 'tap-garden-plot':
    case 'tap-room-bouquet':
    case 'open-house-map':
    case 'open-role-picker':
    case 'open-room-identity': {
      if (action === 'open-house-map' && mobileRoomMenuOpen) {
        mobileRoomMenuOpen = false;
        renderMobileRoomMenu();
      }
      if (state.ui.decorSubTab && state.ui.activeDrawer === 'decor' && action !== 'open-house-map' && action !== 'open-role-picker' && action !== 'open-room-identity') {
        break;
      }
      houseFeatures?.handleAction?.(action, target?.dataset || {}, target);
      if (action === 'toggle-cinema-dim') {
        state.roomDim = Boolean(state.house?.living?.cinemaDim);
        persist({ sync: true });
      } else if (action === 'toggle-fireplace') {
        syncRoomAmbience();
      }
      syncDemandDrivenTickTimer();
      break;
    }

    case 'toggle-room-fx': {
      if (state.ui.activeDrawer === 'decor') break;
      const fxKey = target.dataset.fxKey;
      const roomId = target.dataset.fxRoom || target.dataset.roomId || state.activeRoomId || 'bakery';
      const roomFx = ensureRoomFxState(state, roomId);
      if (!fxKey || !Object.prototype.hasOwnProperty.call(roomFx, fxKey)) break;
      const nextVal = !Boolean(roomFx[fxKey]);
      roomFx[fxKey] = nextVal;
      const svg = dom.dioramaStage?.querySelector?.('.room-diorama-svg');
      if (svg) applyRoomFxToSvg(svg, roomId);

      const fxBurst = target.dataset.fxBurst || 'sparkles';
      const fxSound = target.dataset.fxSound || 'pop';
      const toastOn = target.dataset.fxToastOn || '';
      const toastOff = target.dataset.fxToastOff || '';

      const allowedSounds = new Set([
        'pop', 'woodClick', 'paper', 'bell', 'chime',
        'sizzle', 'waterSplash', 'bubbleFizz', 'focusBell',
      ]);
      const sfxName = allowedSounds.has(fxSound) ? fxSound : 'pop';
      if (typeof sound?.[sfxName] === 'function') {
        sound[sfxName]();
      } else if (typeof sound?.playPop === 'function') {
        sound.playPop();
      } else if (typeof sound?.pop === 'function') {
        sound.pop();
      } else if (typeof sound?.playClick === 'function') {
        sound.playClick();
      } else if (typeof sound?.woodClick === 'function') {
        sound.woodClick();
      }

      const readAttrNum = (attrName) => {
        const raw = target.getAttribute?.(attrName);
        if (raw === null || raw === undefined || raw === '') return NaN;
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? parsed : NaN;
      };
      const ax = readAttrNum('x');
      const ay = readAttrNum('y');
      const aw = readAttrNum('width');
      const ah = readAttrNum('height');
      const acx = readAttrNum('cx');
      const acy = readAttrNum('cy');
      let rx = 200;
      let ry = 220;
      if (Number.isFinite(ax) && Number.isFinite(ay) && Number.isFinite(aw) && Number.isFinite(ah)) {
        rx = ax + aw * 0.5;
        ry = ay + ah * 0.5;
      } else if (Number.isFinite(acx) && Number.isFinite(acy)) {
        rx = acx;
        ry = acy;
      }
      coopCtrl?.spawnFxAt?.(rx, ry, fxBurst);

      const toastMsg = nextVal ? toastOn : toastOff;
      if (toastMsg) {
        showToast(toastMsg, { icon: 'sparkle', tone: 'butter', duration: 2200 });
      }
      powerGovernor?.touchActivity?.();
      persist({ sync: true });
      syncRoomAmbience();
      net?.sendRoomInteract?.({ propId: `fx:${roomId}:${fxKey}`, value: nextVal, roomId });
      break;
    }

    /* --- Live Co-Op Emotes & Couple Duets --- */
    case 'trigger-emote': {
      const emoteId = target.dataset.emoteId;
      if (!emoteId) break;
      coopCtrl?.triggerEmote?.(emoteId, state.activePov);
      break;
    }

    case 'trigger-duet':
    case 'coop-action': {
      const duetId = target.dataset.duetId || target.dataset.coopAction || target.dataset.actionId || 'hug';
      if (duetId === 'hold_hands') {
        if (coopCtrl?.isHoldingHands?.() || coopCtrl?.isInProximity?.()) {
          coopCtrl?.toggleHoldHands?.();
        } else if (coopCtrl?.comeHereAndHug) {
          coopCtrl.comeHereAndHug('hold_hands');
        } else {
          coopCtrl?.toggleHoldHands?.();
        }
      } else if (coopCtrl?.isInProximity?.()) {
        coopCtrl.triggerCoopAction(duetId, {});
      } else if (coopCtrl?.comeHereAndHug) {
        coopCtrl.comeHereAndHug(duetId);
      } else {
        coopCtrl?.triggerCoopAction?.(duetId, {});
      }
      state.ui.expressionFanOpen = false;
      duetArcOpen = false;
      renderExpressionDock();
      break;
    }

    /* --- Decor Panel (Spots + Walls/Floors/Skies) --- */
    case 'set-decor-subtab': {
      sound.woodClick();
      const hadPreview = Boolean(state.ui.preview);
      state.ui.decorSubTab = target.dataset.subtab || 'spots';
      state.ui.preview = null;
      if (hadPreview) renderPreviewUpdate();
      else renderDrawerUpdate();
      break;
    }

    case 'set-decor-filter': {
      sound.woodClick();
      const hadPreview = Boolean(state.ui.preview);
      state.ui.decorFilter = target.dataset.filter || 'all';
      state.ui.preview = null;
      if (hadPreview) renderPreviewUpdate();
      else renderDrawerUpdate();
      break;
    }

    case 'equip-spot-tier': {
      const spotId = target.dataset.spotId;
      const tier = Number(target.dataset.tier);
      if (!state.spots[spotId] || tier > state.spots[spotId].unlockedTier) break;
      sound.pop();
      state.spots[spotId].activeTier = tier;
      state.spots[spotId].tier = tier;
      state.activeSceneSpotId = spotId;
      state.ui.preview = null;
      persist({ sync: true });
      renderPreviewUpdate();
      break;
    }

    case 'preview-spot': {
      const spotId = target.dataset.spotId;
      const tier = Number(target.dataset.tier);
      sound.pop();
      state.ui.preview = { type: 'decor', spotId, tier };
      state.ui.selectedSpotId = spotId;
      renderPreviewUpdate();
      break;
    }

    case 'clear-preview': {
      sound.woodClick();
      state.ui.preview = null;
      renderPreviewUpdate();
      break;
    }

    case 'pin-dream-jar': {
      const spotId = target.dataset.spotId;
      const tier = Number(target.dataset.tier);
      sound.bell();
      pinSpotToDreamJar(state, spotId, tier);
      persist({ sync: true });
      renderHudCoins();
      renderDrawerUpdate();
      bumpElement('#dream-jar-ribbon');
      const cfg = getSpotTierConfig(spotId, tier);
      showToast(`Pinned "${cfg.name}" to Dream Jar!`, { icon: 'pin', tone: 'rose' });
      break;
    }

    case 'upgrade-spot': {
      const spotId = target.dataset.spotId;
      const tier = Number(target.dataset.tier);
      const result = applySpotUpgrade(state, spotId, tier);
      if (!result) break;
      celebrateMilestoneUpgrade(result);
      break;
    }

    case 'tap-bg-swatch': {
      const kind = target.dataset.bgKind;
      const itemId = target.dataset.itemId;
      const meta = {
        wall:  { list: WALLPAPERS, ownedKey: 'ownedWalls',  styleField: 'wallId' },
        floor: { list: FLOORINGS,  ownedKey: 'ownedFloors', styleField: 'floorId' },
        sky:   { list: SKY_VIEWS,  ownedKey: 'ownedSkies',  styleField: 'skyId' },
      }[kind];
      if (!meta) break;
      const item = meta.list.find((i) => i.id === itemId);
      if (!item) break;

      if (state[meta.ownedKey].includes(itemId)) {
        sound.pop();
        state.roomStyles[state.activeRoomId][meta.styleField] = itemId;
        state.ui.preview = null;
        persist({ sync: true });
        renderPreviewUpdate();
        showToast(`Applied ${item.name}!`, { icon: 'decor', tone: 'matcha', duration: 1700 });
        break;
      }

      const alreadyTrying = state.ui.preview?.type === kind && state.ui.preview.itemId === itemId;
      if (!alreadyTrying) {
        sound.pop();
        state.ui.preview = { type: kind, roomId: state.activeRoomId, itemId };
        renderPreviewUpdate();
      } else if (state.coins >= item.coins) {
        await handleAction('buy-bg-swatch', target);
      } else {
        sound.woodClick();
        showToast('Play a cozy mini-game for more Honey Coins!', { icon: 'play', tone: 'butter' });
      }
      break;
    }

    case 'buy-bg-swatch': {
      const kind = target.dataset.bgKind;
      const itemId = target.dataset.itemId;
      const meta = {
        wall:  { list: WALLPAPERS, ownedKey: 'ownedWalls',  styleField: 'wallId' },
        floor: { list: FLOORINGS,  ownedKey: 'ownedFloors', styleField: 'floorId' },
        sky:   { list: SKY_VIEWS,  ownedKey: 'ownedSkies',  styleField: 'skyId' },
      }[kind];
      if (!meta) break;
      const item = meta.list.find((i) => i.id === itemId);
      if (!item) break;
      const access = canBuyItemHere(state, item);
      if (!access.allowed) {
        sound.woodClick();
        showToast(`Limited souvenir! Fly to ${access.destination?.shortLabel || 'its destination'} to buy.`, { icon: 'plane', tone: 'sky', duration: 2600 });
        state.ui.travelTab = 'trips';
        openDrawer('travel');
        break;
      }
      if (state.coins < item.coins) break;

      state.coins -= item.coins;
      if (!state[meta.ownedKey].includes(itemId)) state[meta.ownedKey].push(itemId);
      const travelingNow = Boolean(getActiveDestination(state));
      if (!travelingNow || !item.destinationId) {
        state.roomStyles[state.activeRoomId][meta.styleField] = itemId;
      }
      state.ui.preview = null;
      persist({ sync: true });
      sound.chime(4);
      bumpElement('#coin-pill');
      renderHudCoins();
      renderPreviewUpdate();
      showToast(
        travelingNow && item.destinationId
          ? `Unlocked ${item.name}! Apply it in Decor when home.`
          : `Unlocked & applied ${item.name}!`,
        { icon: 'sparkle', tone: 'matcha' }
      );
      break;
    }

    /* --- Closet Panel --- */
    case 'set-closet-who': {
      sound.woodClick();
      const hadPreview = Boolean(state.ui.preview);
      state.ui.closetWho = target.dataset.who === 'her' ? 'her' : 'you';
      state.ui.preview = null;
      if (hadPreview) renderPreviewUpdate();
      else renderDrawerUpdate();
      break;
    }

    case 'set-closet-category': {
      sound.woodClick();
      const hadPreview = Boolean(state.ui.preview);
      state.ui.closetCategory = target.dataset.category || 'hats';
      state.ui.preview = null;
      if (hadPreview) renderPreviewUpdate();
      else renderDrawerUpdate();
      break;
    }

    case 'set-avatar-skin': {
      sound.pop();
      state.avatars[state.ui.closetWho].skin = target.dataset.skin;
      persist({ sync: true });
      renderRoom();
      renderDrawerSheet();
      break;
    }

    case 'set-avatar-haircolor': {
      sound.pop();
      state.avatars[state.ui.closetWho].hairColor = target.dataset.hairColor;
      persist({ sync: true });
      renderRoom();
      renderDrawerSheet();
      break;
    }

    case 'tap-closet-item': {
      const category = target.dataset.category;
      const itemId = target.dataset.itemId;
      const who = state.ui.closetWho;
      const field = getClosetFieldForCategory(category);
      const item = (CLOSET_CATALOG[category] || []).find((i) => i.id === itemId);
      if (!item) break;

      if (isClosetOwned(state, itemId)) {
        sound.pop();
        state.avatars[who][field] = itemId;
        state.ui.preview = null;
        persist({ sync: true });
        renderPreviewUpdate();
        triggerAvatarReaction(who, { expression: 'happy', speechText: '', anim: 'is-hopping', hearts: false, duration: 750 });
        break;
      }

      const isAlreadyTrying =
        state.ui.preview?.type === 'closet' &&
        state.ui.preview.who === who &&
        state.ui.preview.category === category &&
        state.ui.preview.itemId === itemId;

      if (!isAlreadyTrying) {
        sound.pop();
        state.ui.preview = { type: 'closet', who, category, itemId };
        renderPreviewUpdate();
      } else if (state.coins >= item.coins) {
        await handleAction('buy-closet-item', target);
      } else {
        sound.woodClick();
        showToast('Bake a quick treat for Honey Coins!', { icon: 'play', tone: 'butter' });
      }
      break;
    }

    case 'buy-closet-item': {
      const category = target.dataset.category;
      const itemId = target.dataset.itemId;
      const who = state.ui.closetWho;
      const field = getClosetFieldForCategory(category);
      const item = (CLOSET_CATALOG[category] || []).find((i) => i.id === itemId);
      if (!item) break;
      const access = canBuyItemHere(state, item);
      if (!access.allowed) {
        sound.woodClick();
        showToast(`Limited souvenir! Fly to ${access.destination?.shortLabel || 'its destination'} to buy.`, { icon: 'plane', tone: 'sky', duration: 2600 });
        state.ui.travelTab = 'trips';
        openDrawer('travel');
        break;
      }
      if (state.coins < item.coins) break;

      state.coins -= item.coins;
      if (!state.ownedCloset.includes(itemId)) state.ownedCloset.push(itemId);
      state.avatars[who][field] = itemId;
      state.ui.preview = null;
      persist({ sync: true });
      sound.chime(3);
      setTimeout(() => sound.chime(5), 90);
      renderHudCoins();
      renderPreviewUpdate();
      bumpElement('#coin-pill');
      triggerAvatarReaction(who, { expression: 'happy', speechText: 'Shared forever!', anim: 'is-hopping', hearts: true, duration: 1900 });
      showToast(`Unlocked ${item.name} for both of you!`, { icon: 'closet', tone: 'matcha' });
      break;
    }

    case 'match-looks': {
      const fromWho = state.ui.closetWho;
      const toWho = fromWho === 'you' ? 'her' : 'you';
      const sourceLook = getEffectiveLook(state, fromWho);

      for (const f of ['outfit', 'hat', 'prop']) {
        if (isClosetOwned(state, sourceLook[f])) {
          state.avatars[toWho][f] = sourceLook[f];
          state.avatars[fromWho][f] = sourceLook[f];
        }
      }
      state.ui.preview = null;
      persist({ sync: true });
      sound.celebrate();
      renderPreviewUpdate();
      triggerAvatarReaction('you', { expression: 'happy', speechText: 'Twins!', anim: 'is-twirling', hearts: true, duration: 2200 });
      triggerAvatarReaction('her', { expression: 'blush', speechText: 'Twins!', anim: 'is-twirling', hearts: true, duration: 2200 });
      showToast('Twins! Matching outfits equipped!', { icon: 'twins', tone: 'rose' });
      break;
    }

    /* --- Pets Panel --- */
    case 'pet-feed': {
      const speciesId = target.dataset.petId || state.pets.activeId;
      petCtrl?.feedCompanion?.(state.activePov, { speciesId, petId: speciesId });
      state.petCare.hunger = Math.min(100, state.petCare.hunger + 16);
      state.petCare.affection = Math.min(100, state.petCare.affection + 6);
      state.petCare.lastFedAt = Date.now();
      maybeCelebrateRankUp(addCoupleXp(state, 10));
      persist({ sync: true });
      renderDrawerSheet();
      break;
    }

    case 'pet-cuddle': {
      const speciesId = target.dataset.petId || state.pets.activeId;
      petCtrl?.petCompanion?.(state.activePov, { speciesId, petId: speciesId });
      state.petCare.affection = Math.min(100, state.petCare.affection + 10);
      state.petCare.lastPetAt = Date.now();
      maybeCelebrateRankUp(addCoupleXp(state, 10));
      persist({ sync: true });
      renderDrawerSheet();
      break;
    }

    case 'pet-brush': {
      const speciesId = target.dataset.petId || state.pets.activeId;
      petCtrl?.brushCompanion?.(state.activePov, { speciesId, petId: speciesId });
      state.petCare.affection = Math.min(100, state.petCare.affection + 12);
      maybeCelebrateRankUp(addCoupleXp(state, 10));
      persist({ sync: true });
      renderDrawerSheet();
      break;
    }

    case 'pet-double': {
      petCtrl?.triggerDoublePetCelebration?.();
      if (Date.now() - lastDoublePetPopAt > 1200) {
        lastDoublePetPopAt = Date.now();
        spawnComicPopWord('YAY!', { tone: 'butter' });
      }
      state.petCare.affection = 100;
      persist({ sync: true });
      renderDrawerSheet();
      break;
    }

    case 'focus-pet': {
      const petId = target.dataset.petId;
      if (!petId || !state.pets.owned.includes(petId)) break;
      sound.woodClick();
      state.pets.activeId = petId;
      persist({ sync: true });
      renderDrawerSheet();
      break;
    }

    case 'toggle-pet-in-room': {
      const petId = target.dataset.petId;
      if (!petId || !state.pets.owned.includes(petId)) break;
      if (!Array.isArray(state.pets.activeIds)) {
        state.pets.activeIds = [state.pets.activeId || 'pet_cat'];
      }
      const idx = state.pets.activeIds.indexOf(petId);
      const petMeta = PETS_CATALOG.find((p) => p.id === petId);
      const dispName = state.pets.names?.[petId] || petMeta?.defaultName || 'Pet';
      if (idx >= 0) {
        if (state.pets.activeIds.length > 1) {
          state.pets.activeIds.splice(idx, 1);
          if (state.pets.activeId === petId) {
            state.pets.activeId = state.pets.activeIds[0];
          }
          sound.woodClick();
          showToast(`${dispName} went to take a cozy nap.`, { icon: 'moon', tone: 'lavender' });
        }
      } else {
        if (state.pets.activeIds.length >= MAX_ACTIVE_PETS) {
          sound.woodClick();
          showToast(`Up to ${MAX_ACTIVE_PETS} pets can roam together! Rest one first.`, { icon: 'paw', tone: 'butter' });
          break;
        }
        state.pets.activeIds.push(petId);
        state.pets.activeId = petId;
        sound.pop();
        if (petMeta?.soundCue && typeof sound[petMeta.soundCue] === 'function') {
          sound[petMeta.soundCue]();
        }
        showToast(`${dispName} trotted into the room!`, { icon: 'paw', tone: 'rose' });
      }
      state.ui.preview = null;
      persist({ sync: true });
      renderPreviewUpdate();
      break;
    }

    case 'bring-all-pets': {
      state.pets.activeIds = state.pets.owned.slice(0, MAX_ACTIVE_PETS);
      if (!state.pets.activeIds.includes(state.pets.activeId)) {
        state.pets.activeId = state.pets.activeIds[0] || 'pet_cat';
      }
      sound.celebrate();
      persist({ sync: true });
      renderPreviewUpdate();
      showToast(`Brought ${state.pets.activeIds.length} pets out to play!`, { icon: 'paw', tone: 'matcha' });
      break;
    }

    case 'tap-pet-card': {
      const petId = target.dataset.petId;
      const pet = PETS_CATALOG.find((p) => p.id === petId);
      if (!pet) break;
      sound.pop();
      state.ui.preview = { type: 'pet', petId };
      renderPreviewUpdate();
      if (state.coins < pet.coins) {
        showToast(`${pet.defaultName} needs ${pet.coins} Coins to adopt!`, { icon: 'paw', tone: 'butter' });
      }
      break;
    }

    case 'adopt-pet': {
      const petId = target.dataset.petId;
      const pet = PETS_CATALOG.find((p) => p.id === petId);
      if (!pet || state.coins < pet.coins) break;
      state.coins -= pet.coins;
      if (!state.pets.owned.includes(petId)) state.pets.owned.push(petId);
      if (!Array.isArray(state.pets.activeIds)) state.pets.activeIds = [state.pets.activeId || 'pet_cat'];
      let joinedRoom = false;
      if (!state.pets.activeIds.includes(petId) && state.pets.activeIds.length < MAX_ACTIVE_PETS) {
        state.pets.activeIds.push(petId);
        joinedRoom = true;
      }
      if (joinedRoom || state.pets.activeIds.includes(petId)) state.pets.activeId = petId;
      state.ui.preview = null;
      persist({ sync: true });
      sound.celebrate();
      spawnPetalConfetti(18);
      spawnComicPopWord('YAY!', { tone: 'matcha' });
      bumpElement('#coin-pill');
      renderHudCoins();
      renderPreviewUpdate();
      showToast(
        joinedRoom
          ? `Adopted ${pet.defaultName}! Now playing with ${state.pets.activeIds.length}/${MAX_ACTIVE_PETS} pets.`
          : `Adopted ${pet.defaultName}! Swap a resting pet to bring them out.`,
        { icon: 'paw', tone: 'matcha', duration: 3000 }
      );
      break;
    }

    case 'tap-pet-accessory': {
      const accId = target.dataset.accId;
      const acc = PET_ACCESSORIES.find((a) => a.id === accId);
      if (!acc) break;
      const petId = state.pets.activeId || 'pet_cat';

      if (state.ownedPetAccessories.includes(accId)) {
        sound.pop();
        state.pets.accessories[petId] = accId;
        state.ui.preview = null;
        persist({ sync: true });
        renderPreviewUpdate();
        break;
      }

      const alreadyTrying = state.ui.preview?.type === 'petAcc' && state.ui.preview.itemId === accId;
      if (!alreadyTrying) {
        sound.pop();
        state.ui.preview = { type: 'petAcc', itemId: accId };
        renderPreviewUpdate();
      } else {
        const access = canBuyItemHere(state, acc);
        if (!access.allowed) {
          sound.woodClick();
          showToast(`Limited souvenir! Fly to ${access.destination?.shortLabel || 'its destination'} to buy.`, { icon: 'plane', tone: 'sky', duration: 2600 });
          state.ui.travelTab = 'trips';
          openDrawer('travel');
        } else if (state.coins >= acc.coins) {
          state.coins -= acc.coins;
          state.ownedPetAccessories.push(accId);
          state.pets.accessories[petId] = accId;
          state.ui.preview = null;
          persist({ sync: true });
          sound.chime(4);
          bumpElement('#coin-pill');
          renderHudCoins();
          renderPreviewUpdate();
          showToast(`Equipped ${acc.name}!`, { icon: 'paw', tone: 'matcha' });
        } else {
          sound.woodClick();
          showToast(`Need ${acc.coins} Honey Coins for ${acc.name}!`, { icon: 'coin', tone: 'butter' });
        }
      }
      break;
    }

    /* --- Rewards Panel Alias -> Unified Us Drawer --- */
    case 'set-rewards-tab': {
      sound.paper();
      const tab = target.dataset.tab || 'coupons';
      state.ui.rewardsTab = tab;
      state.ui.usSubtab = mapRewardsTabToUsSubtab(tab);
      state.ui.activeDrawer = 'coop';
      renderDrawerSheet();
      break;
    }

    case 'roll-capsule-voucher': {
      const res = rollCapsuleVoucher(state);
      if (!res?.ok) {
        sound.woodClick();
        const msg = res?.reason === 'insufficient_coins'
          ? `Need ${res.cost || ECONOMY_CONFIG.gachaCrankCoins} Coins to crank!`
          : 'Could not crank a coupon right now.';
        showToast(msg, { icon: 'gacha', tone: 'butter' });
        break;
      }
      sound.gachaCrank?.();
      setTimeout(() => sound.celebrate(), 340);
      spawnPetalConfetti(16);
      persist({ sync: true });
      bumpElement('#coin-pill');
      renderAll();
      showToast(`Popped Love Coupon: ${res.voucher.title}!`, { icon: 'coupon', tone: 'rose', duration: 3000 });
      break;
    }

    case 'select-voucher-tone': {
      sound.woodClick();
      state.ui.voucherToneDraft = target.dataset.tone || 'rose';
      renderDrawerSheet();
      break;
    }

    case 'redeem-voucher': {
      const vid = target.dataset.voucherId;
      const res = redeemVoucherTogether(state, vid);
      if (!res?.ok) break;
      sound.celebrate();
      spawnPetalConfetti(22);
      persist({ sync: true });
      renderAll();
      showToast(`Redeemed "${res.voucher.title}" together!`, { icon: 'heart', tone: 'rose', duration: 3000 });
      break;
    }

    case 'jukebox-unlock': {
      const tid = target.dataset.trackId;
      const res = unlockJukeboxTrack(state, tid);
      if (!res?.ok) {
        sound.woodClick();
        showToast(
          res?.reason === 'insufficient_coins'
            ? `Need ${res.cost} Honey Coins for this vinyl!`
            : 'Could not unlock that track right now.',
          { icon: 'jukebox', tone: 'butter' },
        );
        break;
      }
      sound.unlock?.();
      if (sound.isMuted()) sound.setMuted(false);
      sound.setJukeboxTrack?.(res.track.id);
      sound.chime(5);
      persist({ sync: true });
      bumpElement('#coin-pill');
      renderAll();
      showToast(`Now spinning: ${res.track.title}`, { icon: 'musicNote', tone: 'lavender' });
      break;
    }

    case 'jukebox-play':
    case 'jukebox-quiet': {
      const tid = action === 'jukebox-quiet' ? 'track_none' : target.dataset.trackId;
      const res = selectJukeboxTrack(state, tid);
      if (!res?.ok) break;
      if (res.track.id !== 'track_none') {
        sound.unlock?.();
        if (sound.isMuted()) sound.setMuted(false);
      }
      sound.setJukeboxTrack?.(res.track.id);
      sound.pop();
      persist({ sync: true });
      renderAll();
      showToast(
        res.track.id === 'track_none' ? 'Jukebox resting quietly.' : `Now spinning: ${res.track.title}`,
        { icon: 'jukebox', tone: 'lavender', duration: 2000 },
      );
      break;
    }

    case 'set-gift-category': {
      sound.woodClick();
      state.ui.giftCategory = target.dataset.category || 'hats';
      state.ui.giftSelectedId = null;
      renderDrawerSheet();
      break;
    }

    case 'select-gift-item': {
      sound.pop();
      state.ui.giftSelectedKind = target.dataset.giftKind;
      state.ui.giftSelectedCategory = target.dataset.giftCategory;
      state.ui.giftSelectedId = target.dataset.giftItemId;
      renderDrawerSheet();
      break;
    }

    case 'select-gift-ribbon': {
      sound.woodClick();
      state.ui.giftRibbonTone = target.dataset.ribbonTone || 'rose';
      renderDrawerSheet();
      break;
    }

    case 'apply-gift-tag-preset': {
      sound.paper();
      state.ui.giftTagDraft = (target.dataset.preset || '').slice(0, 60);
      const inp = document.getElementById('counter-gift-tag');
      if (inp) inp.value = state.ui.giftTagDraft;
      break;
    }

    case 'wrap-counter-gift': {
      const tagEl = document.getElementById('counter-gift-tag');
      const tagNote = (tagEl ? tagEl.value : state.ui.giftTagDraft || '').trim();
      const res = wrapCounterGift(state, {
        kind: target.dataset.giftKind || state.ui.giftSelectedKind,
        category: target.dataset.giftCategory || state.ui.giftSelectedCategory,
        itemId: target.dataset.giftItemId || state.ui.giftSelectedId,
        ribbonTone: state.ui.giftRibbonTone || 'rose',
        tagNote,
      });
      if (!res?.ok) {
        sound.woodClick();
        const msg = res?.reason === 'counter_busy'
          ? 'Unbox the wrapped gift on the counter first!'
          : res?.reason === 'insufficient_coins'
            ? `Need ${res.cost} Honey Coins to wrap this gift!`
            : 'Could not wrap counter gift yet!';
        showToast(msg, { icon: 'giftWrap', tone: 'butter' });
        break;
      }
      state.ui.giftTagDraft = '';
      sound.paper();
      setTimeout(() => sound.bell(), 120);
      persist({ sync: true });
      bumpElement('#coin-pill');
      renderAll();
      showToast('Wrapped a counter surprise box!', { icon: 'giftWrap', tone: 'rose' });
      break;
    }

    case 'wrap-mystery-box': {
      const tagEl = document.getElementById('mystery-gift-tag');
      const tagNote = (tagEl ? tagEl.value : state.ui.mysteryTagDraft || '').trim();
      const res = wrapMysteryCareBox(state, tagNote, { ribbonTone: state.ui.giftRibbonTone || 'rose' });
      if (!res?.ok) {
        sound.woodClick();
        const msg = res?.reason === 'counter_busy'
          ? 'Unbox the wrapped gift on the counter first!'
          : `Need ${res?.cost || ECONOMY_CONFIG.mysteryBoxCoins} Coins for Mystery Care Box!`;
        showToast(msg, { icon: 'gift', tone: 'butter' });
        break;
      }
      state.ui.mysteryTagDraft = '';
      sound.bell();
      persist({ sync: true });
      bumpElement('#coin-pill');
      renderAll();
      showToast('Placed a Mystery Care Box on the counter!', { icon: 'gift', tone: 'rose' });
      break;
    }

    case 'tap-counter-gift': {
      const res = advanceCounterGiftTap(state);
      if (!res?.ok) break;
      if (res.stage === 1) {
        sound.paper();
        const from = res.fromName || getPartnerDisplayName(state, res.gift?.from);
        const tag = res.tagNote || res.gift?.tagNote;
        showToast(
          tag ? `Tag from ${from}: "${tag}" Tap again to open!` : 'Ribbon loosened! Tap once more to unbox!',
          { icon: 'giftWrap', tone: 'butter', duration: 3200 },
        );
      } else if (res.stage === 2) {
        sound.celebrate();
        spawnPetalConfetti(24);
        if (res.coinsAwarded > 0) bumpElement('#coin-pill');
        showToast(
          res.rewardSummary || `Unboxed ${res.rewardTitle || 'your surprise'}!`,
          { icon: 'gift', tone: 'rose', duration: 3400 },
        );
      }
      persist({ sync: true });
      renderAll();
      break;
    }

    case 'sip-and-smile': {
      if (!state.partnerTrace.unread) break;
      state.partnerTrace.unread = false;
      state.coins += 10;
      persist({ sync: true });
      sound.bell();
      renderAll();
      launchBezierTokens({ fromEl: target, toSelector: '#coin-pill', iconName: 'coin', count: 3 });
      triggerAvatarReaction(state.activePov, { expression: 'blush', speechText: 'Mmm, so sweet!', anim: 'is-hopping', hearts: true, duration: 2100 });
      showToast('Sipped with a smile! +10 Honey Coins', { icon: 'heart', tone: 'rose' });
      break;
    }

    case 'select-treat': {
      sound.pop();
      state.ui.selectedTreatId = target.dataset.treatId || 'warm_matcha';
      renderDrawerSheet();
      break;
    }

    case 'apply-note-preset': {
      sound.paper();
      state.ui.draftNote = (target.dataset.preset || '').slice(0, 48);
      const input = document.getElementById('note-input');
      if (input) {
        input.value = state.ui.draftNote;
        input.focus();
      }
      break;
    }

    case 'open-polaroid': {
      const id = target.dataset.polaroidId;
      const pol = state.scrapbook.find((p) => p.id === id);
      if (!pol) break;
      sound.paper();
      state.ui.polaroidModal = { polaroid: pol, isNewMilestone: false };
      renderCelebrationOverlay();
      break;
    }

    case 'close-polaroid': {
      sound.woodClick();
      state.ui.polaroidModal = null;
      renderCelebrationOverlay();
      break;
    }

    /* --- 22 Mini-Games & Live Co-Op Invites --- */
    case 'launch-game': {
      const gameId = resolveGameId(target.dataset.gameId);
      sound.woodClick();
      launchMinigame(gameId, null);
      break;
    }

    case 'replay-last-game': {
      const gameId = getLastPlayedGameId();
      sound.woodClick();
      launchMinigame(gameId, null);
      break;
    }

    case 'surprise-me-game': {
      const prevId = getLastPlayedGameId();
      const needStars = MINIGAME_ORDER.filter((gid) => gid !== prevId && Number(state.arcadeMeta?.stars?.[gid] || 0) < 3);
      const pool = needStars.length > 0 ? needStars : MINIGAME_ORDER.filter((gid) => gid !== prevId);
      const pickId = pool[Math.floor(Math.random() * pool.length)] || MINIGAME_ORDER[0];
      sound.dice?.() || sound.pop();
      showToast(`Surprise pick: ${getGameCatalogItem(pickId).name}!`, { icon: getGameCatalogItem(pickId).icon, tone: 'lavender', duration: 2000 });
      launchMinigame(pickId, null);
      break;
    }

    case 'claim-weekly-stamp-chest': {
      const res = claimWeeklyStampChest(state);
      if (!res?.ok) {
        sound.woodClick();
        showToast('Play on 5 different days this week to open the Weekly Chest!', { icon: 'trophy', tone: 'butter', duration: 2400 });
        break;
      }
      sound.celebrate();
      spawnPetalConfetti(24);
      spawnComicPopWord('CHEST!', { tone: 'rose' });
      bumpElement('#coin-pill');
      persist({ sync: true });
      renderHudCoins();
      renderPlayOverlay();
      if (res.leveledUp) {
        maybeCelebrateRankUp(res);
      } else {
        showToast(`Weekly Cozy Chest opened! +${res.coins} Coins & materials!`, { icon: 'trophy', tone: 'rose', duration: 3200 });
      }
      break;
    }

    case 'invite-coop-game': {
      const gameId = resolveGameId(target.dataset.gameId);
      const cat = getGameCatalogItem(gameId);
      const seed = (Date.now() & 0x7fffffff) || 1337;
      const inviteId = `inv_${Date.now().toString(36)}`;
      sound.bell();

      if (net) {
        net.sendGameInvite({
          action: 'invite',
          inviteId,
          gameId,
          gameName: cat.name,
          fromRole: state.activePov,
          fromName: getPartnerDisplayName(state, state.activePov),
          seed,
        });
      }

      if (state.ui.netStatus.partnerOnline) {
        clearWaitingInviteTimer();
        state.ui.waitingInvite = { inviteId, gameId, gameName: cat.name, seed };
        renderCoopInviteBanner();
        showToast(`Sent live Co-Op invite for ${cat.name}!`, { icon: 'users', tone: 'rose' });
        waitingInviteTimer = setTimeout(() => {
          waitingInviteTimer = null;
          if (state.ui.waitingInvite && state.ui.waitingInvite.inviteId === inviteId) {
            const w = state.ui.waitingInvite;
            state.ui.waitingInvite = null;
            renderCoopInviteBanner();
            showToast('Partner is busy right now! Launching Co-Op mode anyway.', { icon: 'users', tone: 'butter', duration: 2800 });
            launchMinigame(w.gameId, { enabled: true, role: 'host', seed: w.seed, sessionId: w.inviteId });
          }
        }, 25000);
      } else {
        showToast('Starting Co-Op mode! Tap 2nd Window at top to join live.', { icon: 'users', tone: 'butter', duration: 2800 });
        launchMinigame(gameId, { enabled: true, role: 'host', seed, sessionId: inviteId });
      }
      break;
    }

    case 'accept-coop-invite': {
      const inv = state.ui.pendingInvite;
      if (!inv) break;
      sound.celebrate();
      if (net) {
        net.sendGameInvite({
          action: 'accept',
          inviteId: inv.inviteId,
          gameId: inv.gameId,
          seed: inv.seed,
        });
      }
      launchMinigame(inv.gameId, {
        enabled: true,
        role: 'guest',
        seed: inv.seed,
        sessionId: inv.inviteId,
      });
      break;
    }

    case 'decline-coop-invite': {
      const inv = state.ui.pendingInvite;
      if (inv && net) {
        net.sendGameInvite({ action: 'decline', inviteId: inv.inviteId, gameId: inv.gameId });
      }
      sound.woodClick();
      state.ui.pendingInvite = null;
      renderCoopInviteBanner();
      renderBottomDock();
      break;
    }

    case 'cancel-coop-invite': {
      clearWaitingInviteTimer();
      const wait = state.ui.waitingInvite;
      if (wait && net) {
        net.sendGameInvite({ action: 'cancel', inviteId: wait.inviteId, gameId: wait.gameId });
      }
      sound.woodClick();
      state.ui.waitingInvite = null;
      renderCoopInviteBanner();
      break;
    }

    case 'back-to-menu': {
      sound.woodClick();
      bankPendingRewardIfAny();
      destroyActiveGame();
      gameHowToOpen = false;
      pendingGameLaunch = null;
      state.ui.playPhase = 'menu';
      state.ui.activeGameId = null;
      renderPlayOverlay();
      renderTourOverlay();
      syncScenePauseState();
      break;
    }

    case 'finish-game-early': {
      sound.bell();
      if (activeGameHandle && typeof activeGameHandle.finishEarly === 'function') {
        activeGameHandle.finishEarly();
      }
      break;
    }

    case 'collect-gift-basket': {
      collectGiftBasket(target);
      break;
    }

    /* --- Second Home v3: Studio Extras, Settings, Guidebook, Move-In & Tour --- */
    case 'toggle-studio-extras': {
      sound.woodClick();
      studioExtrasOpen = !studioExtrasOpen;
      renderStudioHeader();
      break;
    }

    case 'toggle-settings': {
      sound.woodClick();
      const nextOpen = !state.ui.settingsOpen;
      closeTransientOverlays({ except: 'settings', render: false });
      state.ui.settingsOpen = nextOpen;
      renderTopAwning();
      renderMutePlaque();
      renderSettingsPopover();
      renderJarPopover();
      renderRoomUnlockPopover();
      renderMobileRoomMenu();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'close-settings-popover': {
      sound.woodClick();
      state.ui.settingsOpen = false;
      renderMutePlaque();
      renderSettingsPopover();
      renderTourOverlay();
      renderIosInstallPill();
      break;
    }

    case 'open-ios-download': {
      sound.paper();
      openHomeScreenCoach();
      break;
    }

    case 'close-ios-download': {
      sound.woodClick();
      closeIosDownloadDialog();
      break;
    }

    case 'toggle-voice-join': {
      if (voiceCtrl) {
        voiceCtrl.join();
      }
      break;
    }

    case 'toggle-voice-mute': {
      if (voiceCtrl) {
        const muted = voiceCtrl.toggleMute();
        showToast(muted ? 'Microphone muted.' : 'Microphone live!', { icon: muted ? 'micOff' : 'micOn', tone: muted ? 'oat' : 'matcha', duration: 1500 });
      }
      break;
    }

    case 'leave-voice': {
      voiceCtrl?.leave?.();
      break;
    }

    case 'toggle-voice-nc': {
      const nextNc = voiceCtrl?.toggleNoiseCancel?.();
      if (typeof nextNc === 'boolean') {
        state.settings.voiceNoiseCancel = nextNc;
        persist();
        renderVoiceDockButton();
        showToast(nextNc ? 'Noise cancellation enabled.' : 'Noise cancellation paused.', {
          icon: 'noiseCancel',
          tone: nextNc ? 'matcha' : 'oat',
          duration: 1700,
        });
      }
      break;
    }

    case 'set-play-filter': {
      sound.woodClick();
      activePlayFilter = target.dataset.filter || 'all';
      renderPlayOverlay();
      break;
    }

    case 'toggle-fav-game': {
      const gid = target.dataset.gameId;
      if (!gid || !MINIGAME_ORDER.includes(gid)) break;
      const cur = Array.isArray(state.favoriteGames) ? state.favoriteGames : [];
      if (cur.includes(gid)) {
        sound.woodClick();
        state.favoriteGames = cur.filter((id) => id !== gid);
      } else {
        if (cur.length >= 12) {
          sound.woodClick();
          showToast('Favorites full (12 max)! Unpin a game first to pin another.', { icon: 'pinHeart', tone: 'butter', duration: 2400 });
          break;
        }
        sound.pop();
        state.favoriteGames = [gid, ...cur];
      }
      persist({ sync: true });
      renderPlayOverlay();
      break;
    }

    case 'claim-rank-reward': {
      const lv = Number(target.dataset.rankLevel || getCoupleRankInfo(state).claimableLevels[0]);
      const res = claimCoupleRankReward(state, lv);
      if (!res?.ok) {
        sound.woodClick();
        break;
      }
      sound.celebrate();
      spawnPetalConfetti(18);
      spawnComicPopWord(`LV.${res.level}!`, { tone: 'butter' });
      bumpElement('#coin-pill');
      persist({ sync: true });
      renderHudCoins();
      if (state.ui.activeDrawer === 'play' && !isPlayingMinigameNow()) renderPlayOverlay();
      else if (state.ui.activeDrawer) renderDrawerSheet();
      showToast(`Rank Lv.${res.level} bonus! +${res.coins} Honey Coins${res.gotMaterials ? ' & materials' : ''}.`, {
        icon: 'rankCrown',
        tone: 'butter',
        duration: 3000,
      });
      break;
    }

    case 'claim-city-set': {
      const res = claimCitySetReward(state, target.dataset.destId);
      if (!res?.ok) {
        sound.woodClick();
        break;
      }
      sound.celebrate();
      spawnPetalConfetti(18);
      spawnComicPopWord('CREST!', { tone: 'butter' });
      bumpElement('#coin-pill');
      persist({ sync: true });
      renderHudCoins();
      renderDrawerSheet();
      if (res.leveledUp) {
        maybeCelebrateRankUp(res);
      } else {
        showToast(`${res.destination.shortLabel} crest claimed! +${res.coins} Coins & +40 XP.`, {
          icon: 'rankCrown',
          tone: 'matcha',
          duration: 3000,
        });
      }
      break;
    }

    case 'toggle-hold-hands': {
      coopCtrl?.toggleHoldHands?.();
      break;
    }

    case 'furniture-game': {
      if (state.ui.activeDrawer === 'decor') break;
      const propId = target.dataset.propId;
      const gameId = target.dataset.gameId;
      if ((propId === 'bakery_counter' || propId === 'bakery_kettle') && state.activeRoomId === 'bakery' && coopCtrl?.showPropChoicePill) {
        sound.woodClick();
        coopCtrl.showPropChoicePill(89, 274, [
          {
            label: 'Espresso Bar',
            icon: 'matcha',
            onSelect: () => handleAction('open-bakery-bar', target),
          },
          {
            label: 'Play Matcha Pour',
            icon: 'play',
            onSelect: () => {
              const targetGame = gameId || 'matchaPour';
              if (coopCtrl?.walkToFurnitureAndPlay) {
                coopCtrl.walkToFurnitureAndPlay(propId, targetGame, (gid) => launchMinigame(gid));
              } else {
                launchMinigame(targetGame);
              }
            },
          },
        ]);
        break;
      }
      if ((propId === 'bath_towel_ladder' || propId === 'bath_boba') && state.activeRoomId === 'bath' && coopCtrl?.showPropChoicePill) {
        sound.woodClick();
        coopCtrl.showPropChoicePill(47, 320, [
          {
            label: 'Vanity Routine',
            icon: 'sparkle',
            onSelect: () => handleAction('start-bath-vanity', target),
          },
          {
            label: 'Play Boba Pop',
            icon: 'play',
            onSelect: () => {
              const targetGame = gameId || 'bobaPop';
              if (coopCtrl?.walkToFurnitureAndPlay) {
                coopCtrl.walkToFurnitureAndPlay(propId, targetGame, (gid) => launchMinigame(gid));
              } else {
                launchMinigame(targetGame);
              }
            },
          },
        ]);
        break;
      }
      if (!gameId) break;
      if (coopCtrl?.walkToFurnitureAndPlay) {
        coopCtrl.walkToFurnitureAndPlay(propId, gameId, (gid) => {
          launchMinigame(gid);
        });
      } else {
        launchMinigame(gameId);
      }
      break;
    }

    case 'open-travel':
    case 'open-travel-drawer': {
      sound.paper();
      mobileRoomMenuOpen = false;
      state.ui.travelTab = 'trips';
      openDrawer('travel');
      break;
    }

    case 'open-travel-boutique': {
      sound.paper();
      state.ui.travelTab = 'boutique';
      openDrawer('travel');
      break;
    }

    case 'close-travel': {
      sound.woodClick();
      closeDrawer();
      break;
    }

    case 'set-travel-tab': {
      sound.woodClick();
      state.ui.travelTab = target.dataset.tab || 'trips';
      renderDrawerSheet();
      break;
    }

    case 'buy-travel-ticket': {
      const destId = target.dataset.destId;
      const res = startTravelTrip(state, destId, state.activePov);
      if (!res.ok) {
        sound.woodClick();
        showToast(res.reason === 'coins' ? `Need ${res.missing} more Honey Coins for this ticket!` : 'Trip unavailable.', { icon: 'coin', tone: 'butter' });
        break;
      }
      earlyReturnArmUntil = 0;
      sound.celebrate();
      const xpRes = addCoupleXp(state, 25);
      state.ui.travelModalOpen = false;
      state.ui.activeDrawer = null;
      coopCtrl?.setRoom?.(destId);
      coopCtrl?.invalidateProjection?.();
      persist({ sync: true, immediate: true });
      syncDemandDrivenTickTimer();
      syncRoomAmbience();
      renderAll();
      playFlightBoardingTransition(res.destination);
      spawnPetalConfetti(18);
      if (xpRes?.leveledUp) maybeCelebrateRankUp(xpRes);
      showToast(`Touchdown in ${res.destination.shortLabel}!`, { icon: res.destination.icon, tone: 'matcha', duration: 3000 });
      break;
    }

    case 'extend-travel-trip': {
      const res = extendTravelTrip(state, target.dataset.destId);
      if (!res.ok) {
        sound.woodClick();
        showToast(`Need ${res.missing || 45} more Honey Coins to extend!`, { icon: 'coin', tone: 'butter' });
        break;
      }
      sound.chime(5);
      persist({ sync: true });
      syncDemandDrivenTickTimer();
      renderAll();
      showToast(`Added +15 min in ${res.destination.shortLabel}!`, { icon: 'sparkle', tone: 'matcha' });
      break;
    }

    case 'return-home-travel': {
      const activeDest = getActiveDestination(state);
      const remainingMs = activeDest ? Math.max(0, Number(state.travel?.expiresAt || 0) - Date.now()) : 0;
      if (activeDest && remainingMs > 60000 && Date.now() > earlyReturnArmUntil) {
        earlyReturnArmUntil = Date.now() + 5000;
        sound.woodClick();
        showToast(`Tap again to fly home early (${formatTripCountdown(state.travel?.expiresAt)} left)`, { icon: 'plane', tone: 'butter', duration: 2800 });
        break;
      }
      earlyReturnArmUntil = 0;
      const prev = returnHomeFromTravel(state);
      sound.paper();
      state.ui.travelModalOpen = false;
      state.ui.activeDrawer = null;
      coopCtrl?.setRoom?.(state.activeRoomId);
      coopCtrl?.invalidateProjection?.();
      persist({ sync: true, immediate: true });
      syncDemandDrivenTickTimer();
      syncRoomAmbience();
      renderAll();
      showToast(prev ? `Flew home from ${prev.shortLabel}!` : 'Back home!', { icon: 'roomBakery', tone: 'oat', duration: 2100 });
      break;
    }

    case 'buy-boutique-item': {
      const kind = target.dataset.itemKind;
      const category = target.dataset.itemCat;
      const itemId = target.dataset.itemId;
      let item = null;
      if (kind === 'closet') item = (CLOSET_CATALOG[category] || []).find((i) => i.id === itemId);
      else if (kind === 'petAcc') item = PET_ACCESSORIES.find((i) => i.id === itemId);
      else if (kind === 'wall') item = WALLPAPERS.find((i) => i.id === itemId);
      else if (kind === 'floor') item = FLOORINGS.find((i) => i.id === itemId);
      else if (kind === 'sky') item = SKY_VIEWS.find((i) => i.id === itemId);
      if (!item) break;
      const access = canBuyItemHere(state, item);
      if (!access.allowed) {
        showToast(`Visit ${access.destination?.shortLabel || 'this destination'} to buy!`, { icon: 'plane', tone: 'sky' });
        break;
      }
      if (state.coins < item.coins) {
        showToast(`Need ${item.coins} Honey Coins for ${item.name}!`, { icon: 'coin', tone: 'butter' });
        break;
      }
      state.coins -= item.coins;
      let homeDecorNote = '';
      if (kind === 'closet') {
        if (!state.ownedCloset.includes(itemId)) state.ownedCloset.push(itemId);
        state.avatars[state.activePov][getClosetFieldForCategory(category)] = itemId;
      } else if (kind === 'petAcc') {
        if (!state.ownedPetAccessories.includes(itemId)) state.ownedPetAccessories.push(itemId);
        state.pets.accessories[state.pets.activeId || 'pet_cat'] = itemId;
      } else if (kind === 'wall') {
        if (!state.ownedWalls.includes(itemId)) state.ownedWalls.push(itemId);
        homeDecorNote = ' Apply it in Decor when home!';
      } else if (kind === 'floor') {
        if (!state.ownedFloors.includes(itemId)) state.ownedFloors.push(itemId);
        homeDecorNote = ' Apply it in Decor when home!';
      } else if (kind === 'sky') {
        if (!state.ownedSkies.includes(itemId)) state.ownedSkies.push(itemId);
        homeDecorNote = ' Apply it in Decor when home!';
      }
      sound.chime(4);
      persist({ sync: true });
      bumpElement('#coin-pill');
      renderAll();
      showToast(`Limited souvenir bought: ${item.name}!${homeDecorNote}`, { icon: 'boutique', tone: 'matcha', duration: 2800 });
      break;
    }

    case 'claim-travel-bucket': {
      const res = claimTravelBucketReward(state, target.dataset.bucketId);
      if (!res.ok) {
        sound.woodClick();
        break;
      }
      sound.celebrate();
      spawnPetalConfetti(16);
      spawnComicPopWord('YAY!', { tone: 'butter' });
      bumpElement('#coin-pill');
      persist({ sync: true });
      renderAll();
      showToast(`Bucket List complete! +${res.coins} Honey Coins.`, { icon: 'trophy', tone: 'matcha', duration: 2800 });
      break;
    }

    case 'snap-polaroid': {
      const dest = getActiveDestination(state);
      if (dest) {
        triggerSelfiePolaroid(dest.id, `${dest.name} Postcard`, { openModal: false });
      } else {
        const rm = getActiveRoom(state);
        triggerSelfiePolaroid(rm.id, `${rm.name} Snapshot`, { openModal: false });
      }
      break;
    }

    case 'snap-travel-polaroid': {
      const dest = getActiveDestination(state);
      if (!dest) break;
      triggerSelfiePolaroid(dest.id, `${dest.name} Postcard`, { openModal: true });
      break;
    }

    case 'dismiss-ios-pill': {
      sound.woodClick();
      iosPillDismissed = true;
      try {
        window.localStorage.setItem(IOS_PILL_DISMISS_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      renderIosInstallPill();
      break;
    }

    case 'copy-ios-page-link': {
      sound.bell();
      const iosUrl = `${CLOUD_API_ORIGIN}/ios`;
      try {
        await navigator.clipboard.writeText(iosUrl);
        showToast('Copied iOS download link!', { icon: 'link', tone: 'sky', duration: 2400 });
      } catch {
        showToast(`Share ${iosUrl}`, { icon: 'link', tone: 'sky', duration: 3000 });
      }
      break;
    }

    case 'open-homescreen-coach': {
      sound.pop();
      openHomeScreenCoach();
      break;
    }

    case 'close-homescreen-coach': {
      sound.woodClick();
      closeHomeScreenCoach();
      break;
    }

    case 'copy-app-link': {
      sound.bell();
      const url = getCurrentRoomShareUrl();
      try {
        await navigator.clipboard.writeText(url);
        showToast('Link copied! Open Safari and paste it in the address bar.', { icon: 'link', tone: 'matcha', duration: 2800 });
      } catch {
        showToast(`Open ${url}`, { icon: 'link', tone: 'sky', duration: 3200 });
      }
      break;
    }

    case 'share-app-link': {
      sound.bell();
      const res = await shareAppLink({
        url: getCurrentRoomShareUrl(),
        title: 'Second Home',
        text: 'Join our cozy Second Home!',
      });
      if (res.method === 'clipboard') {
        showToast('Link copied! Open Safari and paste it in the address bar.', { icon: 'link', tone: 'matcha', duration: 2800 });
      } else if (!res.ok && !res.canceled) {
        showToast(`Share ${getCurrentRoomShareUrl()}`, { icon: 'link', tone: 'sky', duration: 3200 });
      }
      break;
    }

    case 'set-power-mode': {
      const mode = target.dataset.powerMode || 'auto';
      sound.woodClick();
      state.settings.powerMode = ['auto', 'balanced', 'saver'].includes(mode) ? mode : 'auto';
      powerGovernor.setUserMode(state.settings.powerMode);
      persist();
      renderSettingsPopover();
      showToast(`Power mode: ${powerGovernor.getStatusLabel()}`, { icon: 'batteryLeaf', tone: 'matcha', duration: 2000 });
      break;
    }

    case 'toggle-live-activity': {
      sound.pop();
      liveActivityActive = !liveActivityActive;
      setNativeLiveActivity(liveActivityActive, state, { jar: getDreamJarStatus(state) });
      renderSettingsPopover();
      showToast(
        liveActivityActive ? 'Dynamic Island Live Activity started!' : 'Dynamic Island Live Activity ended.',
        { icon: 'dynamicIsland', tone: 'sky', duration: 2200 }
      );
      break;
    }

    case 'enable-ios-notifications': {
      sound.bell();
      requestNativeNotifications();
      syncNativeAnniversaries(state);
      showToast('Notification permission requested!', { icon: 'bellNotify', tone: 'butter', duration: 2400 });
      break;
    }

    case 'open-guidebook': {
      sound.paper();
      closeTransientOverlays({ except: 'guidebook', render: false });
      state.ui.guidebookOpen = true;
      renderMutePlaque();
      renderSettingsPopover();
      renderGuidebookOverlay();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'close-guidebook': {
      sound.woodClick();
      state.ui.guidebookOpen = false;
      renderGuidebookOverlay();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'set-guidebook-tab': {
      sound.woodClick();
      state.ui.guidebookTab = target.dataset.guideTab || 'walk';
      renderGuidebookOverlay();
      break;
    }

    case 'open-move-in-profile': {
      sound.paper();
      closeTransientOverlays({ render: false });
      welcomeDraft.editing = true;
      welcomeDraft.step = 1;
      welcomeDraft.playerName = state.playerName || '';
      welcomeDraft.partnerName = state.partnerName || '';
      welcomeDraft.roomCode = '';
      welcomeDraft.invitedRoom = '';
      welcomeDraft.look = { ...state.avatars[state.activePov || 'you'] };
      renderAll();
      break;
    }

    case 'replay-room-tour': {
      sound.bell();
      state.ui.settingsOpen = false;
      state.ui.guidebookOpen = false;
      state.onboarding.tourCompleted = false;
      state.ui.tourStep = 1;
      renderAll();
      break;
    }

    case 'export-save-json': {
      sound.paper();
      try {
        const json = exportSavePayload(state);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `second-home-backup-${getTodayKey()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Backup JSON downloaded!', { icon: 'exportSave', tone: 'matcha' });
      } catch {
        showToast('Could not export save right now.', { icon: 'close', tone: 'rose' });
      }
      break;
    }

    case 'import-save-json': {
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.accept = 'application/json,.json';
      picker.addEventListener('change', async () => {
        const file = picker.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const imported = importSavePayload(text);
          if (!imported) throw new Error('Invalid');
          destroyActiveGame();
          clearAllAppTimers();
          state = imported;
          ensureHouseState(state);
          ensureLivingHomeState(state);
          ensureRewardsState(state);
          ensureCoupleQolState(state);
          sound.setSfxVolume?.(state.settings?.sfxVolume ?? 0.85);
          sound.setMusicVolume?.(state.settings?.musicVolume ?? 0.7);
          if (Number.isFinite(Number(state.settings?.ambienceVolume))) {
            sound.setAmbienceVolume?.(Number(state.settings.ambienceVolume));
          }
          sound.setJukeboxTrack?.(state.jukebox?.activeTrackId || 'track_none');
          startAutoClockTimer();
          syncRoomAmbience();
          powerGovernor.setUserMode(state.settings?.powerMode || 'auto');
          powerGovernor.setReducedMotion(Boolean(state.settings?.reducedMotion));
          powerGovernor.setHapticsEnabled(state.settings?.hapticsEnabled !== false);
          voiceCtrl?.setNoiseCancel?.(state.settings?.voiceNoiseCancel !== false);
          if (net && state.roomCode && state.roomCode !== net.roomCode) {
            voiceCtrl?.onRoomChanged?.();
            net.switchRoomCode(state.roomCode, { role: state.activePov || 'you', source: 'user_claim' });
          }
          coopCtrl?.reset?.();
          coopCtrl?.setRoom?.(getActiveDestination(state)?.id || state.activeRoomId || 'bakery');
          petCtrl?.reset?.();
          houseFeatures?.refreshIfOpen?.();
          persist({ sync: true, immediate: true });
          syncDemandDrivenTickTimer();
          sound.celebrate();
          renderAll();
          showToast('Welcome back! Save restored.', { icon: 'importSave', tone: 'matcha' });
        } catch {
          showToast('That file did not look like a Second Home backup.', { icon: 'close', tone: 'rose' });
        }
      });
      picker.click();
      break;
    }

    case 'reset-local-save': {
      if (!window.confirm('Reset your local Second Home save back to Day 1?')) break;
      closeTransientOverlays({ render: false });
      destroyActiveGame();
      clearAllAppTimers();
      clearSavedState();
      const urlRoomParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('room') : null;
      state = createDefaultState();
      if (urlRoomParam) {
        state.roomCode = urlRoomParam.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
        welcomeDraft.invitedRoom = state.roomCode;
      } else {
        welcomeDraft.invitedRoom = '';
      }
      ensureHouseState(state);
      ensureLivingHomeState(state);
      ensureRewardsState(state);
      ensureCoupleQolState(state);
      welcomeDraft.step = 1;
      welcomeDraft.editing = false;
      welcomeDraft.look = null;
      coopCtrl?.reset?.();
      petCtrl?.reset?.();
      startAutoClockTimer();
      syncRoomAmbience();
      sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
      sound.bell();
      renderAll();
      showToast('Fresh start ready!', { icon: 'keybowl', tone: 'butter' });
      break;
    }

    case 'welcome-cancel-edit': {
      sound.woodClick();
      welcomeDraft.editing = false;
      renderWelcomeOverlay();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    /* --- 3-Step Move-In Creator Actions --- */
    case 'welcome-next-step': {
      sound.woodClick();
      const nameInp = document.getElementById('onboard-player-name');
      const partnerInp = document.getElementById('onboard-partner-name');
      const codeInp = document.getElementById('onboard-room-code');
      if (nameInp) welcomeDraft.playerName = nameInp.value.trim().slice(0, 18);
      if (partnerInp) welcomeDraft.partnerName = partnerInp.value.trim().slice(0, 18);
      if (codeInp) welcomeDraft.roomCode = codeInp.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      welcomeDraft.step = Math.min(3, (welcomeDraft.step || 1) + 1);
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-prev-step': {
      sound.woodClick();
      welcomeDraft.step = Math.max(1, (welcomeDraft.step || 1) - 1);
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-subtab': {
      sound.woodClick();
      welcomeDraft.subTab = target.dataset.subtab === 'faces' ? 'faces' : 'hairs';
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-style': {
      const styleId = target.dataset.styleId;
      if (!['masculine', 'feminine', 'cozy'].includes(styleId)) break;
      sound.pop();
      if (!welcomeDraft.look) welcomeDraft.look = { ...state.avatars[state.activePov || 'you'] };
      welcomeDraft.look.style = styleId;
      if (styleId === 'masculine') {
        welcomeDraft.look.hair = 'hair_curtain_flow';
        welcomeDraft.look.face = 'face_cozy_smile';
        welcomeDraft.look.outfit = 'out_cream_knit';
        welcomeDraft.look.hat = 'hat_none';
      } else if (styleId === 'feminine') {
        welcomeDraft.look.hair = 'hair_wavy_bob';
        welcomeDraft.look.face = 'face_sparkle_eyes';
        welcomeDraft.look.outfit = 'out_baker_apron';
        welcomeDraft.look.hat = 'hat_strawberry_clip';
      } else {
        welcomeDraft.look.hair = 'hair_fluffy_crop';
        welcomeDraft.look.face = 'face_cheeky_cat';
        welcomeDraft.look.outfit = 'out_forest_flannel';
        welcomeDraft.look.hat = 'hat_none';
      }
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-skin': {
      sound.pop();
      welcomeDraft.look.skin = target.dataset.skin;
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-haircolor': {
      sound.pop();
      welcomeDraft.look.hairColor = target.dataset.hairColor;
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-hair': {
      sound.pop();
      welcomeDraft.look.hair = target.dataset.itemId;
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-face': {
      sound.boing?.() || sound.pop();
      welcomeDraft.look.face = target.dataset.itemId;
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-outfit': {
      sound.pop();
      welcomeDraft.look.outfit = target.dataset.itemId;
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-hat': {
      sound.pop();
      welcomeDraft.look.hat = target.dataset.itemId;
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-pick-prop': {
      sound.pop();
      welcomeDraft.look.prop = target.dataset.itemId;
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-shuffle-look': {
      sound.dice?.() || sound.bell();
      const styles = ['masculine', 'feminine', 'cozy'];
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      const nextStyle = welcomeDraft.look?.style || pick(styles);
      const freeHairs = CLOSET_CATALOG.hairs.filter((h) => h.coins === 0 && h.styleTag === nextStyle);
      const freeFaces = CLOSET_CATALOG.faces.filter((f) => f.coins === 0);
      welcomeDraft.look = {
        ...welcomeDraft.look,
        style: nextStyle,
        skin: pick(SKIN_TONES).id,
        hairColor: pick(HAIR_COLORS).id,
        hair: pick(freeHairs.length ? freeHairs : CLOSET_CATALOG.hairs.filter((h) => h.coins === 0)).id,
        face: pick(freeFaces).id,
      };
      renderWelcomeOverlay();
      break;
    }

    case 'welcome-finish': {
      const who = state.activePov || 'you';
      const wasFirstMoveIn = !state.onboarding.completed;
      state.playerName = welcomeDraft.playerName || state.playerName || 'Alex';
      state.youName = state.playerName;
      if (welcomeDraft.partnerName) state.partnerName = welcomeDraft.partnerName;
      state.roleNames = {
        ...(state.roleNames || {}),
        you: state.playerName,
        her: state.partnerName || 'Maya',
      };
      if (welcomeDraft.look) {
        state.avatars[who] = { ...state.avatars[who], ...welcomeDraft.look };
        // Keep solo partner looking distinct only on initial move-in while offline
        if (wasFirstMoveIn && !state.ui.netStatus.partnerOnline && who === 'you') {
          if (welcomeDraft.look.style === 'masculine') {
            state.avatars.her.style = 'feminine';
          } else if (welcomeDraft.look.style === 'feminine') {
            state.avatars.her.style = 'masculine';
            state.avatars.her.hair = 'hair_curtain_flow';
            state.avatars.her.hat = 'hat_none';
          }
        }
      }
      const joiningCode = (welcomeDraft.roomCode && welcomeDraft.roomCode.length >= 4) ? welcomeDraft.roomCode : '';
      state.onboarding.completed = true;
      welcomeDraft.editing = false;
      if (wasFirstMoveIn && !state.onboarding.tourCompleted) {
        state.ui.tourStep = 1;
      }
      persist({ sync: !joiningCode, immediate: true });
      sound.celebrate();
      spawnPetalConfetti(18);
      renderAll();

      if (joiningCode && net) {
        if (!net.isSplitTab && !net.hasTrustedHostToken(joiningCode)) {
          houseFeatures?.openRolePicker?.(joiningCode, { isInvite: false, dismissable: true });
        } else {
          const claimRes = await net.claimRoomRole(joiningCode, {
            action: 'claim',
            requestedRole: 'you',
            displayName: state.playerName,
            apply: true,
            connect: true,
          });
          if (claimRes?.ok) {
            await handleRoleClaimedResult({ ...claimRes, code: joiningCode, role: 'you' });
          } else {
            houseFeatures?.openRolePicker?.(joiningCode, { isInvite: false, forcePinEntry: true, dismissable: true });
          }
        }
      } else if (wasFirstMoveIn && net) {
        if (net.hadUrlRoom && !net.isSplitTab && !net.hasTrustedHostToken(state.roomCode)) {
          houseFeatures?.openRolePicker?.(state.roomCode, {
            isInvite: Boolean(net.isPartnerInvite),
            highlightRole: net.isPartnerInvite ? 'her' : null,
            dismissable: true,
          });
        } else if (!net.isSplitTab) {
          const claimRes = await net.claimRoomRole(state.roomCode, {
            action: 'create',
            requestedRole: 'you',
            displayName: state.playerName,
            apply: true,
            connect: true,
          });
          renderStudioHeader();
          if (claimRes?.ok && claimRes.hostPin) {
            showToast(`Welcome home, ${state.playerName}! Your Host PIN is ${claimRes.hostPin}.`, { icon: 'crownKey', tone: 'matcha', duration: 3600 });
            break;
          }
        }
      }
      showToast(`Welcome home, ${state.playerName}!`, { icon: 'keybowl', tone: 'matcha', duration: 2800 });
      break;
    }

    /* --- 4-Step Miso Room Tour --- */
    case 'tour-next': {
      sound.pop();
      state.ui.tourStep = Math.min(4, (state.ui.tourStep || 1) + 1);
      renderTourOverlay();
      break;
    }

    case 'tour-skip': {
      sound.woodClick();
      state.ui.tourStep = 0;
      state.onboarding.tourCompleted = true;
      persist();
      renderTourOverlay();
      renderIosInstallPill();
      break;
    }

    case 'tour-finish': {
      sound.celebrate();
      state.ui.tourStep = 0;
      state.onboarding.tourCompleted = true;
      const firstReward = !state.onboarding.tourRewardClaimed;
      if (firstReward) {
        state.onboarding.tourRewardClaimed = true;
        state.coins += 25;
      }
      persist({ sync: true });
      renderHudCoins();
      renderTourOverlay();
      renderIosInstallPill();
      if (firstReward) bumpElement('#coin-pill');
      spawnPetalConfetti(14);
      showToast(firstReward ? '+25 Welcome Coins! Have fun together!' : 'Tour complete! Have fun together!', { icon: 'coin', tone: 'butter' });
      break;
    }

    /* --- Expression Stamp Fan, Funny Faces & Duet Cloud --- */
    case 'toggle-expression-fan': {
      sound.pop();
      const nextOpen = !state.ui.expressionFanOpen;
      if (nextOpen) closeTransientOverlays({ except: 'expressionFan', render: false });
      state.ui.expressionFanOpen = nextOpen;
      renderExpressionDock();
      renderTourOverlay();
      renderIosInstallPill();
      break;
    }

    case 'close-expression-fan': {
      sound.woodClick();
      state.ui.expressionFanOpen = false;
      renderExpressionDock();
      renderTourOverlay();
      renderIosInstallPill();
      break;
    }

    case 'set-expression-fan-tab': {
      sound.woodClick();
      state.ui.expressionFanTab = target.dataset.fanTab || 'emotes';
      renderExpressionDock();
      break;
    }

    case 'toggle-duet-arc': {
      sound.pop();
      duetArcOpen = !duetArcOpen;
      renderExpressionDock();
      break;
    }

    case 'trigger-funny-face': {
      const faceId = target.dataset.faceId;
      if (!faceId) break;
      if (faceId === 'face_dramatic_shock') sound.gasp?.();
      else sound.boing?.() || sound.pop();
      state.ui.expressionFanOpen = false;
      renderExpressionDock();
      if (coopCtrl?.triggerFunnyFace) {
        coopCtrl.triggerFunnyFace(faceId, { broadcast: true });
      } else {
        triggerAvatarReaction(state.activePov, { expression: faceId, anim: 'is-hopping', hearts: false, duration: 3800 });
      }
      const faceItem = (CLOSET_CATALOG.faces || []).find((f) => f.id === faceId);
      if (faceItem) {
        showToast(`${faceItem.name}!`, { icon: 'faceSticker', tone: 'butter', duration: 2000 });
      }
      break;
    }

    /* --- Closet Style & Hair Filter --- */
    case 'set-avatar-style': {
      const styleId = target.dataset.styleId;
      if (!['masculine', 'feminine', 'cozy'].includes(styleId)) break;
      sound.pop();
      const who = state.ui.closetWho;
      state.avatars[who].style = styleId;
      persist({ sync: true });
      renderRoom();
      renderDrawerSheet();
      break;
    }

    case 'set-hair-filter': {
      sound.woodClick();
      state.ui.hairStyleFilter = target.dataset.hairFilter || 'all';
      renderDrawerSheet();
      break;
    }

    /* --- Mini-Game How-To Overlay (Pauses & Resumes Active Game) --- */
    case 'dismiss-game-howto': {
      sound.pop();
      const launch = pendingGameLaunch || { id: state.ui.activeGameId, coopMeta: state.ui.activeGameCoop };
      if (launch?.id) {
        state.onboarding.seenGameGuides = state.onboarding.seenGameGuides || {};
        state.onboarding.seenGameGuides[launch.id] = true;
        persist();
      }
      gameHowToOpen = false;
      pendingGameLaunch = null;
      if (activeGameHandle) {
        const existing = document.querySelector('.minigame-canvas-wrap .mg-howto-backdrop, .minigame-canvas-wrap .minigame-howto-overlay');
        if (existing) existing.remove();
        activeGameHandle.resume?.();
      } else {
        renderPlayOverlay();
        if (launch?.id) {
          startMinigameEngine(launch.id, launch.coopMeta);
        }
      }
      break;
    }

    case 'toggle-game-howto': {
      sound.paper();
      gameHowToOpen = !gameHowToOpen;
      const overlayWrap = document.querySelector('.minigame-canvas-wrap');
      if (overlayWrap) {
        const existing = overlayWrap.querySelector('.mg-howto-backdrop, .minigame-howto-overlay');
        if (existing) existing.remove();
        if (gameHowToOpen && MINIGAME_HOWTO_CARDS?.[state.ui.activeGameId]) {
          activeGameHandle?.pause?.();
          overlayWrap.insertAdjacentHTML(
            'beforeend',
            renderHowToOverlayHtml(state.ui.activeGameId, MINIGAME_HOWTO_CARDS[state.ui.activeGameId])
          );
        } else {
          activeGameHandle?.resume?.();
        }
      }
      break;
    }

    /* --- Couple QoL Modals & Interactive Actions --- */
    case 'open-question-jar': {
      sound.paper();
      closeTransientOverlays({ except: 'qol', render: false });
      activeQolModal = 'questionJar';
      renderQolModal();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'open-calendar': {
      sound.paper();
      closeTransientOverlays({ except: 'qol', render: false });
      activeQolModal = 'calendar';
      renderQolModal();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'open-spinner': {
      sound.paper();
      closeTransientOverlays({ except: 'qol', render: false });
      activeQolModal = 'spinner';
      renderQolModal();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'close-deck-controls':
    case 'close-qol-modal': {
      sound.woodClick();
      clearWheelTimers();
      activeQolModal = null;
      renderQolModal();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
      break;
    }

    case 'claim-star-milestone': {
      const stars = Number(target.dataset.stars);
      const res = claimStarMilestone(state, stars);
      if (res?.ok) {
        sound.celebrate();
        spawnPetalConfetti(18);
        persist({ sync: true });
        renderHudCoins();
        if (state.ui.activeDrawer === 'play' && !isPlayingMinigameNow()) renderPlayOverlay();
        bumpElement('#coin-pill');
        if (res.leveledUp) {
          maybeCelebrateRankUp(res);
        } else {
          showToast(`Milestone ${stars} Stars! +${res.coins} Honey Coins!`, { icon: 'star', tone: 'butter', duration: 3000 });
        }
      }
      break;
    }

    case 'claim-daily-quest-parcel': {
      const res = claimDailyQuestParcel(state);
      if (res?.ok) {
        sound.celebrate();
        spawnPetalConfetti(18);
        persist({ sync: true });
        renderHudCoins();
        if (state.ui.activeDrawer === 'play' && !isPlayingMinigameNow()) renderPlayOverlay();
        bumpElement('#coin-pill');
        if (res.leveledUp) {
          maybeCelebrateRankUp(res);
        } else {
          showToast(`Cozy Parcel opened! +${res.coins || 55} Coins & materials!`, { icon: 'gift', tone: 'matcha', duration: 3000 });
        }
      }
      break;
    }

    case 'set-couple-mood': {
      const moodId = target.dataset.moodId;
      if (!moodId) break;
      const unsavedNoteEl = document.querySelector('[data-form-action="save-mood-note"] input');
      const keepNote = unsavedNoteEl ? unsavedNoteEl.value : undefined;
      sound.pop();
      setCoupleMood(state, moodId, keepNote);
      persist({ sync: true });
      net?.sendMoodUpdate?.({ mood: state.moods[state.activePov] });
      renderDrawerSheet();
      break;
    }

    case 'send-nudge':
    case 'send-love-nudge': {
      const now = Date.now();
      if (now - lastNudgeAt < 10000) {
        showToast('Sent one moments ago! Savour the warm glow.', { icon: 'heart', tone: 'rose', duration: 2000 });
        break;
      }
      lastNudgeAt = now;
      sound.nudgeChime?.() || sound.bell();
      const myName = getPartnerDisplayName(state, state.activePov);
      const otherName = getPartnerDisplayName(state, state.activePov === 'her' ? 'you' : 'her');
      net?.sendNudge?.({ fromName: myName });
      coopCtrl?.triggerNudgeWave?.(myName);
      syncNativeSnapshot(state, {
        jar: getDreamJarStatus(state),
        nudgeText: `Tapped ${otherName}'s shoulder!`,
        force: true,
      });
      spawnPetalConfetti(10);
      showToast(`Tapped ${otherName}'s shoulder!`, { icon: 'nudge', tone: 'rose', duration: 2400 });
      break;
    }

    case 'set-wheel-preset': {
      if (wheelSpinning) break;
      const pid = target.dataset.presetId;
      const preset = WHEEL_PRESETS?.[pid];
      if (!preset) break;
      sound.woodClick();
      state.spinnerWheel.preset = pid;
      state.spinnerWheel.slices = [...preset.slices];
      state.spinnerWheel.lastWinner = '';
      persist({ sync: true });
      renderQolModal();
      break;
    }

    case 'remove-wheel-slice': {
      if (wheelSpinning) break;
      const idx = Number(target.dataset.sliceIndex);
      if (!Number.isInteger(idx) || state.spinnerWheel.slices.length <= 2) break;
      sound.woodClick();
      state.spinnerWheel.slices.splice(idx, 1);
      persist({ sync: true });
      renderQolModal();
      break;
    }

    case 'spin-wheel': {
      if (wheelSpinning) break;
      const slices = state.spinnerWheel.slices;
      if (!slices || slices.length < 2) break;
      wheelSpinning = true;
      const winnerIdx = Math.floor(Math.random() * slices.length);
      const nextRot = computeWheelSpinAngle(slices.length, winnerIdx, state.spinnerWheel.rotation || 0);
      state.spinnerWheel.rotation = nextRot;
      const svg = document.querySelector('.qol-wheel-svg');
      if (svg) svg.style.transform = `rotate(${nextRot.toFixed(1)}deg)`;
      let ticks = 0;
      clearWheelTimers();
      wheelSpinning = true;
      wheelTickTimer = setInterval(() => {
        ticks += 1;
        sound.wheelTick?.();
        if (ticks >= 14) {
          clearInterval(wheelTickTimer);
          wheelTickTimer = null;
        }
      }, 170);
      net?.sendSpinnerSpin?.({ winnerIdx, rotation: nextRot, slices });
      wheelSpinTimer = setTimeout(() => {
        wheelSpinTimer = null;
        wheelSpinning = false;
        state.spinnerWheel.lastWinner = slices[winnerIdx];
        sound.celebrate();
        spawnPetalConfetti(14);
        persist({ sync: true });
        renderQolModal();
        showToast(`Winner: ${slices[winnerIdx]}!`, { icon: 'spinnerWheel', tone: 'butter', duration: 3000 });
      }, 3450);
      break;
    }

    case 'pin-wheel-winner': {
      const w = state.spinnerWheel?.lastWinner;
      if (!w) break;
      state.partnerTrace = {
        from: state.activePov,
        treatId: state.ui.selectedTreatId || 'warm_matcha',
        note: `Spinner picked: ${w}!`,
        timestamp: 'Just now',
        unread: true,
      };
      sound.paper();
      persist({ sync: true });
      showToast(`Pinned "${w}" to the counter note!`, { icon: 'pin', tone: 'matcha' });
      break;
    }

    default:
      break;
  }
}

/* ==========================================================================
   Co-Op Chat Submission Helper & Role Claim Integration
   ========================================================================== */

function submitLiveChat(rawText) {
  const clean = String(rawText || '').trim().slice(0, 96);
  if (!clean) return;
  state.ui.draftChat = '';

  const stageInp = document.getElementById('chat-input');
  const drawerInp = document.getElementById('drawer-chat-input');
  if (stageInp) stageInp.value = '';
  if (drawerInp) drawerInp.value = '';

  if (coopCtrl?.sendChat) {
    coopCtrl.sendChat(clean);
  } else {
    appendChatMessage(state, { from: state.activePov, text: clean, kind: 'chat' });
    net?.sendChat?.(clean);
    sound.chatPip?.(state.activePov);
  }

  if (state.ui.activeDrawer === 'coop') {
    renderDrawerSheet();
  }
}

async function handleRoleClaimedResult(res) {
  if (!res || !net) return;
  const targetCode = String(res.code || net.roomCode || state.roomCode || '').trim().toUpperCase();
  const role = res.role === 'her' ? 'her' : 'you';
  const roomChanged = Boolean(targetCode && targetCode !== state.roomCode);

  if (roomChanged) {
    saveState(state);
    const cached = loadRoomStateForCode(targetCode);
    if (cached) {
      const keepUi = state.ui;
      Object.assign(state, cached);
      state.ui = keepUi;
    }
    state.roomCode = targetCode;
    ensureHouseState(state);
    ensureLivingHomeState(state);
    ensureRewardsState(state);
    ensureCoupleQolState(state);
    voiceCtrl?.onRoomChanged?.();
  }

  state.activePov = role;
  state.ui.closetWho = role;
  state.ui.settingsOpen = false;
  state.ui.roomCodeEditing = false;

  if (res.hostName || res.partnerName) {
    state.roleNames = {
      ...(state.roleNames || {}),
      ...(res.hostName ? { you: res.hostName } : {}),
      ...(res.partnerName ? { her: res.partnerName } : {}),
    };
  }

  if (net.roomCode !== targetCode) {
    net.switchRoomCode(targetCode, { role, source: 'user_claim' });
  } else if (net.role !== role || net.authRequired || !net.wsConnected) {
    net.setDesiredRole?.(role, {
      source: 'user_claim',
      reconnect: true,
      hostPin: role === 'you' ? (res.hostPin || '') : '',
    });
  } else if (net._disconnected) {
    net.connect();
  }

  if (roomChanged) {
    coopCtrl?.reset?.();
    petCtrl?.reset?.();
  }
  sound.setJukeboxTrack?.(state.jukebox?.activeTrackId || 'track_none');
  saveState(state);
  syncDemandDrivenTickTimer();
  renderAll({ skipPlay: isPlayingMinigameNow() });

  const roleLabel = role === 'you' ? 'Host' : 'Partner';
  if (role === 'you' && (res.created || res.migratedLegacy) && res.hostPin) {
    showToast(
      `Signed in as Host in Room ${targetCode}! Your Host PIN is ${res.hostPin} (tap HOST badge anytime to view or change it).`,
      { icon: 'crownKey', tone: 'butter', duration: 6500 },
    );
  } else {
    showToast(`Signed in as ${roleLabel} in Room ${targetCode}!`, {
      icon: role === 'you' ? 'crownKey' : 'heartKey',
      tone: role === 'you' ? 'butter' : 'rose',
      duration: 2800,
    });
  }

  if (roomChanged) {
    const data = await fetchRoomState(targetCode);
    if (data?.exists && data.roomState && state.roomCode === targetCode) {
      const prevKey = computeRoomVisualKey(state);
      applySyncSnapshot(state, data.roomState);
      state.activePov = role;
      state.ui.closetWho = role;
      ensureHouseState(state);
      ensureLivingHomeState(state);
      ensureRewardsState(state);
      ensureCoupleQolState(state);
      sound.setJukeboxTrack?.(state.jukebox?.activeTrackId || 'track_none');
      syncRoomAmbience();
      saveState(state);
      const nextKey = computeRoomVisualKey(state);
      syncDemandDrivenTickTimer();
      renderAll({ skipPlay: isPlayingMinigameNow(), skipRoom: prevKey === nextKey });
      houseFeatures?.refreshIfOpen?.();
    }
  }
}

/* ==========================================================================
   Global Event Listeners
   ========================================================================== */

document.addEventListener('click', (e) => {
  // Delegate embedded Room Identity Card actions (Settings Popover & Together Drawer)
  const hfIdBtn = e.target.closest('[data-hf-id-action]');
  if (hfIdBtn) {
    if (!e.target.closest('#house-feature-overlay')) {
      houseFeatures?.handleIdentityCardAction?.(hfIdBtn.dataset.hfIdAction, hfIdBtn);
    }
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (
      action === 'submit-custom-voucher' ||
      action === 'create-custom-voucher' ||
      action === 'set-sfx-volume' ||
      action === 'set-music-volume' ||
      action === 'ambience-volume' ||
      action === 'toggle-reduced-motion' ||
      action === 'toggle-haptics' ||
      action === 'toggle-deck-hints' ||
      action === 'toggle-voice-noise-cancel' ||
      action === 'set-calendar-start-date'
    ) {
      return;
    }
    // Avoid double-firing open-role-picker when house-features already handled it inside its own overlay
    if (action === 'open-role-picker' && e.target.closest('#house-feature-overlay')) {
      return;
    }
    handleAction(action, actionEl);
    return;
  }

  if (studioExtrasOpen && !e.target.closest('#studio-header')) {
    studioExtrasOpen = false;
    renderStudioHeader();
  }

  if (state.ui.settingsOpen && !e.target.closest('#settings-popover') && !e.target.closest('#settings-btn') && !e.target.closest('#mobile-settings-btn') && !e.target.closest('[data-action="toggle-settings"]')) {
    state.ui.settingsOpen = false;
    renderMutePlaque();
    renderSettingsPopover();
    renderTourOverlay();
  }

  if (state.ui.expressionFanOpen && !e.target.closest('#expression-dock')) {
    state.ui.expressionFanOpen = false;
    renderExpressionDock();
  }

  if (state.ui.jarPopoverOpen && !e.target.closest('#jar-popover') && !e.target.closest('#dream-jar-ribbon')) {
    state.ui.jarPopoverOpen = false;
    renderTopAwning();
    renderJarPopover();
    renderTourOverlay();
  }

  if (state.ui.roomUnlockModal && !e.target.closest('#room-unlock-popover') && !e.target.closest('.room-pennants') && !e.target.closest('#mobile-room-menu')) {
    state.ui.roomUnlockModal = null;
    renderRoomUnlockPopover();
  }

  if (activeQolModal && e.target === dom.qolModalOverlay) {
    clearWheelTimers();
    activeQolModal = null;
    renderQolModal();
    renderTourOverlay();
    renderIosInstallPill();
    syncScenePauseState();
  }

  if (state.ui.guidebookOpen && e.target === dom.guidebookOverlay) {
    state.ui.guidebookOpen = false;
    renderGuidebookOverlay();
    renderTourOverlay();
    renderIosInstallPill();
    syncScenePauseState();
  }

  if (homeScreenCoachOpen && e.target === dom.iosHomeScreenCoach) {
    closeHomeScreenCoach();
  }

  if (state.ui.polaroidModal && e.target === dom.celebrationOverlay) {
    state.ui.polaroidModal = null;
    renderCelebrationOverlay();
    renderTourOverlay();
    renderTravelTripBar();
    renderIosInstallPill();
    syncScenePauseState();
  }

  if (state.ui.mobileStudioOpen && !e.target.closest('#studio-header') && !e.target.closest('#mobile-studio-btn') && !e.target.closest('.mobile-menu-trigger')) {
    state.ui.mobileStudioOpen = false;
    renderStudioHeader();
    renderIosInstallPill();
  }

  if (mobileRoomMenuOpen && !e.target.closest('#mobile-room-menu') && !e.target.closest('.mobile-room-trigger')) {
    mobileRoomMenuOpen = false;
    renderTopAwning();
    renderMobileRoomMenu();
    renderTourOverlay();
    renderIosInstallPill();
  }
});

function handleAmbienceVolumeChange(rawVal) {
  const pct = Math.max(0, Math.min(100, Number(rawVal)));
  if (!Number.isFinite(pct)) return;
  const v = pct / 100;
  state.settings.ambienceVolume = v;
  sound.setAmbienceVolume?.(v);
  if (v > 0 && sound.isMuted()) {
    sound.setMuted(false);
    renderMutePlaque();
    const muteBtn = document.querySelector('#settings-popover [data-action="toggle-mute"]');
    if (muteBtn) {
      muteBtn.setAttribute('aria-pressed', 'false');
      muteBtn.classList.remove('is-on');
      muteBtn.innerHTML = `${renderIcon('soundOn', 16)}<span>Mute All</span>`;
    }
  }
  if (v > 0) {
    sound.unlock?.();
    syncRoomAmbience();
  }
  const pctEl = document.querySelector('[data-role="ambience-vol-pct"]');
  if (pctEl) pctEl.textContent = `${Math.round(pct)}%`;
  persist();
}

document.addEventListener('input', (e) => {
  const id = e.target.id;
  const act = e.target.dataset?.action;
  const inp = e.target.dataset?.input;
  if (act === 'ambience-volume' || inp === 'ambience-volume') {
    handleAmbienceVolumeChange(e.target.value);
    return;
  }
  if (act === 'set-sfx-volume') {
    const v = Math.max(0, Math.min(1, Number(e.target.value) / 100));
    state.settings.sfxVolume = v;
    state.settings.sfxVol = v;
    sound.setSfxVolume?.(v);
    if (v > 0 && sound.isMuted()) {
      sound.setMuted(false);
      renderMutePlaque();
      const muteBtn = document.querySelector('#settings-popover [data-action="toggle-mute"]');
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', 'false');
        muteBtn.innerHTML = `${renderIcon('soundOn', 15)}<span>Sound On</span>`;
      }
    }
    const pctEl = document.querySelector('[data-role="sfx-vol-pct"]');
    if (pctEl) pctEl.textContent = `${Math.round(v * 100)}%`;
    const now = Date.now();
    if (v > 0 && now - lastSfxSliderChimeAt >= 180) {
      lastSfxSliderChimeAt = now;
      sound.unlock?.();
      sound.chime(4);
    }
    persist();
    return;
  }
  if (act === 'set-music-volume') {
    const v = Math.max(0, Math.min(1, Number(e.target.value) / 100));
    state.settings.musicVolume = v;
    state.settings.musicVol = v;
    sound.setMusicVolume?.(v);
    if (v > 0 && sound.isMuted()) {
      sound.setMuted(false);
      renderMutePlaque();
      const muteBtn = document.querySelector('#settings-popover [data-action="toggle-mute"]');
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', 'false');
        muteBtn.innerHTML = `${renderIcon('soundOn', 15)}<span>Sound On</span>`;
      }
    }
    if (v > 0 && state.jukebox?.activeTrackId && state.jukebox.activeTrackId !== 'track_none') {
      sound.unlock?.();
      sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
    }
    const pctEl = document.querySelector('[data-role="music-vol-pct"]');
    if (pctEl) pctEl.textContent = `${Math.round(v * 100)}%`;
    persist();
    return;
  }
  if (id === 'note-input') {
    state.ui.draftNote = e.target.value.slice(0, 48);
  } else if (id === 'chat-input' || id === 'drawer-chat-input') {
    state.ui.draftChat = e.target.value.slice(0, 96);
    dom.floatingChatForm?.classList.toggle('has-text', Boolean(state.ui.draftChat.trim()));
    coopCtrl?.notifyLocalTyping?.(Boolean(state.ui.draftChat.trim()));
  } else if (id === 'custom-voucher-title') {
    state.ui.voucherTitleDraft = e.target.value.slice(0, 44);
  } else if (id === 'custom-voucher-detail') {
    state.ui.voucherDetailDraft = e.target.value.slice(0, 96);
  } else if (id === 'counter-gift-tag') {
    state.ui.giftTagDraft = e.target.value.slice(0, 60);
  } else if (id === 'mystery-gift-tag') {
    state.ui.mysteryTagDraft = e.target.value.slice(0, 60);
  } else if (id === 'onboard-player-name') {
    welcomeDraft.playerName = e.target.value.slice(0, 18);
  } else if (id === 'onboard-partner-name') {
    welcomeDraft.partnerName = e.target.value.slice(0, 18);
  } else if (id === 'onboard-room-code') {
    welcomeDraft.roomCode = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  }
});

document.addEventListener('change', (e) => {
  const act = e.target.dataset?.action;
  const inp = e.target.dataset?.input;
  if (act === 'ambience-volume' || inp === 'ambience-volume') {
    handleAmbienceVolumeChange(e.target.value);
    return;
  }
  if (act === 'toggle-reduced-motion') {
    state.settings.reducedMotion = Boolean(e.target.checked);
    document.documentElement.classList.toggle('is-reduced-motion', state.settings.reducedMotion);
    powerGovernor.setReducedMotion(state.settings.reducedMotion);
    persist();
  } else if (act === 'toggle-haptics') {
    state.settings.hapticsEnabled = Boolean(e.target.checked);
    powerGovernor.setHapticsEnabled(state.settings.hapticsEnabled);
    persist();
  } else if (act === 'toggle-deck-hints') {
    state.settings.deckHints = Boolean(e.target.checked);
    steamDeckCtrl?.syncHintBar?.();
    persist();
  } else if (act === 'toggle-voice-noise-cancel') {
    const enabled = Boolean(e.target.checked);
    state.settings.voiceNoiseCancel = enabled;
    voiceCtrl?.setNoiseCancel?.(enabled);
    persist();
    renderVoiceDockButton();
  } else if (act === 'set-calendar-start-date') {
    state.calendar.startDate = e.target.value;
    state.calendar.anniversaryDate = e.target.value;
    persist({ sync: true });
    syncNativeAnniversaries(state);
    renderQolModal();
    renderRoom();
  }
});

document.addEventListener('submit', async (e) => {
  // Delegate embedded Room Identity Card PIN update form (Settings Popover & Together Drawer)
  const idPinForm = e.target.closest?.('[data-hf-id-form="update-pin"]');
  if (idPinForm) {
    if (!e.target.closest('#house-feature-overlay')) {
      e.preventDefault();
      houseFeatures?.handleIdentityCardAction?.('update-pin', idPinForm);
    }
    return;
  }

  const formId = e.target.id;
  const formAct = e.target.dataset?.formAction || e.target.dataset?.action;

  if (formId === 'welcome-step1-form') {
    e.preventDefault();
    handleAction('welcome-next-step', e.target);
    return;
  }

  if (formId === 'mystery-gift-form') {
    e.preventDefault();
    handleAction('wrap-mystery-box', e.target);
    return;
  }

  if (formId === 'counter-gift-form') {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]') || e.target;
    handleAction('wrap-counter-gift', submitBtn);
    return;
  }

  if (formId === 'settings-rename-form') {
    e.preventDefault();
    const clean = (val, fallback) =>
      String(val || '')
        .replace(/[\u2013\u2014]/g, '-')
        .trim()
        .slice(0, 18) || fallback;
    const youName = clean(e.target.querySelector('[name="youName"]')?.value, state.playerName || state.youName || 'You');
    const herName = clean(e.target.querySelector('[name="herName"]')?.value, state.partnerName || 'Maya');
    state.playerName = youName;
    state.youName = youName;
    state.partnerName = herName;
    state.roleNames = { ...(state.roleNames || {}), you: youName, her: herName };
    if (state.avatars?.you) state.avatars.you.name = youName;
    if (state.avatars?.her) state.avatars.her.name = herName;
    sound.pop();
    persist({ sync: true });
    renderStudioHeader();
    renderTopAwning();
    renderRoom();
    if (state.ui.settingsOpen) renderSettingsPopover();
    if (state.ui.activeDrawer && state.ui.activeDrawer !== 'play') renderDrawerSheet();
    if (state.ui.activeDrawer === 'play' && !isPlayingMinigameNow()) renderPlayOverlay();
    houseFeatures?.refreshIfOpen?.();
    showToast('Avatar names saved!', { icon: 'heart', tone: 'matcha', duration: 2000 });
    return;
  }

  if (formAct === 'submit-question-jar' || formAct === 'submit-question-answer') {
    e.preventDefault();
    const inp = e.target.querySelector('input, textarea');
    const res = submitQuestionAnswer(state, inp ? inp.value : '');
    if (!res?.ok) {
      sound.woodClick();
      showToast('Write a short answer first!', { icon: 'questionJar', tone: 'butter', duration: 2000 });
      return;
    }
    if (res?.revealed) {
      sound.celebrate();
      spawnPetalConfetti(14);
      bumpElement('#coin-pill');
      if (res.leveledUp) {
        maybeCelebrateRankUp(res);
      } else {
        showToast(`Both answered! +${res.bonusCoins || 20} Honey Coins & Scrapbook note!`, { icon: 'questionJar', tone: 'matcha', duration: 3200 });
      }
    } else {
      sound.pop();
      showToast('Sealed in the Question Jar!', { icon: 'questionJar', tone: 'butter' });
    }
    persist({ sync: true });
    renderHudCoins();
    renderQolModal();
    renderRoom();
    return;
  }

  if (formAct === 'submit-mood-note' || formAct === 'save-mood-note') {
    e.preventDefault();
    const inp = e.target.querySelector('input');
    setCoupleMood(state, state.moods[state.activePov]?.id || 'cozy', inp ? inp.value : '');
    persist({ sync: true });
    net?.sendMoodUpdate?.({ mood: state.moods[state.activePov] });
    sound.pop();
    showToast('Status updated!', { icon: 'heart', tone: 'rose', duration: 1800 });
    renderDrawerSheet();
    return;
  }

  if (formAct === 'add-calendar-milestone') {
    e.preventDefault();
    const title = e.target.querySelector('[name="title"]')?.value?.trim().slice(0, 44);
    const date = e.target.querySelector('[name="date"]')?.value || '';
    if (!title || !date) {
      sound.woodClick();
      showToast('Add both a title and date!', { icon: 'calendar', tone: 'butter', duration: 2000 });
      return;
    }
    state.calendar.milestones.push({ id: `ms_${Date.now()}`, title, date, recurring: false });
    sound.bell();
    persist({ sync: true });
    syncNativeAnniversaries(state);
    renderQolModal();
    return;
  }

  if (formAct === 'add-wheel-slice') {
    e.preventDefault();
    if (wheelSpinning) return;
    const label = e.target.querySelector('[name="sliceLabel"]')?.value?.trim().slice(0, 24);
    if (!label) {
      sound.woodClick();
      showToast('Type a slice idea first!', { icon: 'spinnerWheel', tone: 'butter', duration: 2000 });
      return;
    }
    if (state.spinnerWheel.slices.length >= 12) {
      sound.woodClick();
      showToast('Wheel fits up to 12 ideas!', { icon: 'spinnerWheel', tone: 'butter', duration: 2200 });
      return;
    }
    state.spinnerWheel.slices.push(label);
    sound.pop();
    persist({ sync: true });
    renderQolModal();
    return;
  }

  if (formId === 'room-code-form' || formId === 'settings-join-room-form' || formId === 'coop-join-room-form') {
    e.preventDefault();
    const inp = formId === 'room-code-form'
      ? document.getElementById('room-code-input')
      : formId === 'settings-join-room-form'
        ? document.getElementById('settings-join-room-input')
        : document.getElementById('coop-join-room-input');
    const nextCode = String(inp?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (nextCode.length < 4) {
      sound.woodClick();
      showToast('Room code needs 4 to 8 letters or numbers!', { icon: 'link', tone: 'butter', duration: 2200 });
      return;
    }
    state.ui.roomCodeEditing = false;
    state.ui.settingsOpen = false;
    renderStudioHeader();
    renderSettingsPopover();

    if (net) {
      if (!net.isSplitTab && !net.hasTrustedHostToken(nextCode)) {
        houseFeatures?.openRolePicker?.(nextCode, { isInvite: false, dismissable: true });
        return;
      }
      const claimRes = await net.claimRoomRole(nextCode, {
        action: 'claim',
        requestedRole: 'you',
        displayName: state.playerName,
        apply: true,
        connect: true,
      });
      if (claimRes?.ok) {
        await handleRoleClaimedResult({ ...claimRes, code: nextCode, role: 'you' });
      } else {
        houseFeatures?.openRolePicker?.(nextCode, { isInvite: false, forcePinEntry: true, dismissable: true });
      }
    }
    return;
  }

  if (formId === 'floating-chat-form' || formId === 'stage-chat-form' || formId === 'drawer-chat-form') {
    e.preventDefault();
    const inp = e.target.querySelector('input');
    submitLiveChat(inp ? inp.value : state.ui.draftChat);
    dom.floatingChatForm?.classList.remove('has-text');
    return;
  }

  if (formId === 'pet-rename-form') {
    e.preventDefault();
    const inp = document.getElementById('pet-name-input');
    const rawName = String(inp?.value || '').trim().slice(0, 16);
    if (!rawName) {
      sound.woodClick();
      showToast('Type a cute pet name first!', { icon: 'paw', tone: 'butter', duration: 2000 });
      return;
    }
    if (state.pets.owned.includes(state.pets.activeId)) {
      const sanitized = petCtrl?.renameCompanion?.(rawName, state.activePov) || rawName;
      state.pets.names[state.pets.activeId] = typeof sanitized === 'string' ? sanitized : rawName;
      persist({ sync: true });
      renderDrawerSheet();
    }
    return;
  }

  if (formId === 'custom-voucher-form') {
    e.preventDefault();
    const titleInp = document.getElementById('custom-voucher-title');
    const detailInp = document.getElementById('custom-voucher-detail');
    const res = createCustomVoucher(state, {
      title: titleInp ? titleInp.value : state.ui.voucherTitleDraft,
      detail: detailInp ? detailInp.value : state.ui.voucherDetailDraft,
      tone: state.ui.voucherToneDraft || 'rose',
    });
    if (!res?.ok) {
      sound.woodClick();
      const msg = res?.reason === 'empty_title'
        ? 'Write a sweet coupon title first!'
        : `Need ${res?.cost || ECONOMY_CONFIG.customVoucherCoins} Coins to pin a coupon!`;
      showToast(msg, { icon: 'coupon', tone: 'butter' });
      return;
    }
    state.ui.voucherTitleDraft = '';
    state.ui.voucherDetailDraft = '';
    sound.celebrate();
    spawnPetalConfetti(14);
    persist({ sync: true });
    bumpElement('#coin-pill');
    renderHudCoins();
    renderDrawerSheet();
    showToast(`Pinned "${res.voucher.title}" to your Magnet Board!`, { icon: 'coupon', tone: 'rose' });
    return;
  }

  if (formId === 'note-compose-form') {
    e.preventDefault();
    const input = document.getElementById('note-input');
    const noteText = (input ? input.value : state.ui.draftNote).trim().slice(0, 48);
    const finalNote = noteText || NOTE_PRESETS[0];

    state.partnerTrace = {
      from: state.activePov,
      treatId: state.ui.selectedTreatId || 'warm_matcha',
      note: finalNote,
      timestamp: 'Just now',
      unread: true,
    };
    state.ui.draftNote = '';
    persist({ sync: true });
    sound.paper();
    renderRoom();
    renderDrawerSheet();
    renderBottomDock();
    const toName = state.activePov === 'you' ? (state.partnerName || 'Maya') : 'You';
    showToast(`Taped treat & note for ${toName}!`, { icon: 'notes', tone: 'butter' });
  }
});

window.addEventListener('keydown', (e) => {
  const tag = (e.target?.tagName || '').toLowerCase();
  const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
  if (!isTyping && (e.key === 'Enter' || e.key === ' ')) {
    const roleBtn = e.target?.closest?.('[data-action][role="button"]');
    if (roleBtn) {
      e.preventDefault();
      handleAction(roleBtn.dataset.action, roleBtn);
      return;
    }
  }
  const anyModalBlockingHotkeys = Boolean(
    !state.onboarding?.completed ||
    welcomeDraft.editing ||
    isPlayingMinigameNow() ||
    houseFeatures?.isModalOpen?.() ||
    activeQolModal ||
    state.ui.guidebookOpen ||
    state.ui.polaroidModal ||
    homeScreenCoachOpen ||
    state.ui.settingsOpen ||
    (dom.iosDownloadDialog && dom.iosDownloadDialog.open)
  );
  if (!isTyping && (e.key === 'e' || e.key === 'E') && !anyModalBlockingHotkeys) {
    state.ui.expressionFanOpen = !state.ui.expressionFanOpen;
    renderExpressionDock();
    return;
  }
  if (e.key !== 'Escape') return;
  if (photoBoothCtrl?.isOpen?.()) {
    photoBoothCtrl.close();
    e.stopImmediatePropagation();
    return;
  }
  if (houseFeatures?.isModalOpen?.()) {
    houseFeatures.closeAnyOpenModal();
    e.stopImmediatePropagation();
    return;
  }
  if (gameHowToOpen) {
    handleAction('dismiss-game-howto', document.body);
    return;
  }
  if (isPlayingMinigameNow()) {
    handleAction('toggle-game-howto', document.body);
    return;
  }
  if (homeScreenCoachOpen) {
    closeHomeScreenCoach();
  } else if (welcomeDraft.editing) {
    welcomeDraft.editing = false;
    renderWelcomeOverlay();
    renderTourOverlay();
    renderIosInstallPill();
    syncScenePauseState();
  } else if (mobileRoomMenuOpen) {
    mobileRoomMenuOpen = false;
    renderTopAwning();
    renderMobileRoomMenu();
    renderTourOverlay();
    renderIosInstallPill();
  } else if (state.ui.expressionFanOpen) {
    state.ui.expressionFanOpen = false;
    renderExpressionDock();
    renderTourOverlay();
    renderIosInstallPill();
  } else if (activeQolModal) {
    clearWheelTimers();
    activeQolModal = null;
    renderQolModal();
    renderTourOverlay();
    renderIosInstallPill();
    syncScenePauseState();
  } else if (state.ui.guidebookOpen) {
    state.ui.guidebookOpen = false;
    renderGuidebookOverlay();
    renderTourOverlay();
    renderIosInstallPill();
    syncScenePauseState();
  } else if (state.ui.settingsOpen) {
    state.ui.settingsOpen = false;
    renderMutePlaque();
    renderSettingsPopover();
    renderTourOverlay();
    renderIosInstallPill();
  } else if (studioExtrasOpen) {
    studioExtrasOpen = false;
    renderStudioHeader();
  } else if (state.ui.polaroidModal) {
    state.ui.polaroidModal = null;
    renderCelebrationOverlay();
    renderTourOverlay();
    renderTravelTripBar();
    renderIosInstallPill();
    syncScenePauseState();
  } else if (state.ui.roomUnlockModal) {
    state.ui.roomUnlockModal = null;
    renderRoomUnlockPopover();
    renderTourOverlay();
    renderIosInstallPill();
  } else if (state.ui.jarPopoverOpen) {
    state.ui.jarPopoverOpen = false;
    renderTopAwning();
    renderJarPopover();
    renderTourOverlay();
    renderIosInstallPill();
  } else if (state.ui.mobileStudioOpen) {
    state.ui.mobileStudioOpen = false;
    renderStudioHeader();
    renderIosInstallPill();
  } else if (state.ui.tourStep > 0) {
    state.ui.tourStep = 0;
    state.onboarding.tourCompleted = true;
    persist();
    renderTourOverlay();
    renderIosInstallPill();
  } else if (state.ui.activeDrawer && !state.ui.sketchbookCollapsed) {
    closeDrawer();
  }
});

/* ==========================================================================
   Boot: RoomNet + House Features + Live Co-Op + Autonomous Pet Controllers
   ========================================================================== */

function resolveLiveServerOptions() {
  // Static hosts (GitHub Pages, native iOS shell) use the shared Cloudflare room server
  const CLOUD_ORIGIN = 'honeycrumb-nook.honeycrumb.workers.dev';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  if (isNativeIosApp() || window.location?.protocol === 'secondhome-app:' || host.endsWith('github.io')) {
    return { wsBase: `wss://${CLOUD_ORIGIN}`, healthPath: `https://${CLOUD_ORIGIN}/api/health` };
  }
  return {};
}

function mergeIncomingLivingHome(targetState, incoming) {
  if (!targetState || !incoming || typeof incoming !== 'object') return false;
  const cur = ensureLivingHomeState(targetState);
  const src = incoming.livingHome && typeof incoming.livingHome === 'object' ? incoming.livingHome : incoming;
  let touched = false;

  if (incoming.lighting && LIGHTING_CYCLE.includes(incoming.lighting)) {
    targetState.lighting = incoming.lighting;
    touched = true;
  }
  if (typeof incoming.autoLighting === 'boolean') {
    targetState.autoLighting = incoming.autoLighting;
    touched = true;
  }

  if (src.weather && typeof src.weather === 'object') {
    cur.weather = {
      ...cur.weather,
      ...src.weather,
      cities: { ...(cur.weather?.cities || {}), ...(src.weather.cities || {}) },
      cache: { ...(cur.weather?.cache || {}), ...(src.weather.cache || {}) },
    };
    touched = true;
  }
  if (Array.isArray(src.mail)) {
    const byId = new Map();
    for (const m of cur.mail) {
      if (m && m.id) byId.set(m.id, m);
    }
    for (const m of src.mail) {
      if (m && m.id) {
        const prev = byId.get(m.id);
        byId.set(m.id, prev ? { ...prev, ...m, openedAt: Math.max(Number(prev.openedAt || 0), Number(m.openedAt || 0)) } : m);
      }
    }
    cur.mail = Array.from(byId.values()).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)).slice(0, 32);
    touched = true;
  }
  if (src.loft && typeof src.loft === 'object') {
    cur.loft = {
      ...cur.loft,
      ...src.loft,
      sleeping: { ...(cur.loft?.sleeping || {}), ...(src.loft.sleeping || {}) },
      tuckedBy: { ...(cur.loft?.tuckedBy || {}), ...(src.loft.tuckedBy || {}) },
      wakeupNotes: { ...(cur.loft?.wakeupNotes || {}), ...(src.loft.wakeupNotes || {}) },
      wishes: Array.isArray(src.loft.wishes) ? src.loft.wishes.slice(0, 12) : cur.loft.wishes,
    };
    touched = true;
  }
  if (src.kitchen && typeof src.kitchen === 'object') {
    cur.kitchen = {
      ...cur.kitchen,
      ...src.kitchen,
      pantry: { ...(cur.kitchen?.pantry || {}), ...(src.kitchen.pantry || {}) },
      tablePlates: src.kitchen.tablePlates && typeof src.kitchen.tablePlates === 'object'
        ? { ...(cur.kitchen?.tablePlates || {}), ...src.kitchen.tablePlates }
        : cur.kitchen.tablePlates,
    };
    touched = true;
  }
  if (src.bakery && typeof src.bakery === 'object') {
    cur.bakery = {
      ...cur.bakery,
      ...src.bakery,
      carriedDrink: { ...(cur.bakery?.carriedDrink || {}), ...(src.bakery.carriedDrink || {}) },
    };
    touched = true;
  }
  if (src.pets && typeof src.pets === 'object') {
    cur.pets = { ...cur.pets, ...src.pets };
    touched = true;
  }
  if (src.office && typeof src.office === 'object') {
    cur.office = { ...cur.office, ...src.office };
    touched = true;
  }
  if (src.polaroids && typeof src.polaroids === 'object') {
    cur.polaroids = {
      ...cur.polaroids,
      ...src.polaroids,
      pinnedIds: Array.isArray(src.polaroids.pinnedIds) ? src.polaroids.pinnedIds.slice(0, 3) : cur.polaroids.pinnedIds,
    };
    touched = true;
  }
  if (src.rituals && typeof src.rituals === 'object') {
    cur.rituals = {
      ...cur.rituals,
      ...src.rituals,
      ritualsDoneTotal: Math.max(Number(cur.rituals?.ritualsDoneTotal || 0), Number(src.rituals.ritualsDoneTotal || 0)),
    };
    touched = true;
  }
  ensureLivingHomeState(targetState);
  return touched;
}

function bootControllers() {
  net = new RoomNet({
    roomCode: state.roomCode,
    savedRole: state.activePov,
    autoConnect: false,
    getRoomStateSummary: () => extractSyncSnapshot(state),
    ...resolveLiveServerOptions(),
  });

  state.roomCode = net.roomCode;
  if (net.hasExplicitRoleChoice) {
    state.activePov = net.role;
    state.ui.closetWho = net.role;
  }

  // Strict never-flip rule: ONLY update state.activePov on explicit user claim, auth_ok, split_tab, or init!
  net.on('role_assigned', (evt) => {
    const allowedSource =
      evt?.source === 'user_claim' ||
      evt?.source === 'auth_ok' ||
      evt?.source === 'split_tab' ||
      evt?.source === 'init';
    if (!allowedSource) return;
    if (evt?.role === 'you' || evt?.role === 'her') {
      state.activePov = evt.role;
      state.ui.closetWho = evt.role;
      renderStudioHeader();
      renderTopAwning();
      if (state.ui.settingsOpen) renderSettingsPopover();
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
    }
  });

  net.on('auth_required', (evt) => {
    houseFeatures?.handleRemoteEvent?.('auth_required', evt || {});
  });

  net.on('auth_ok', () => {
    renderStudioHeader();
    renderTopAwning();
    if (state.ui.settingsOpen) renderSettingsPopover();
    if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
    houseFeatures?.refreshIfOpen?.();
  });

  net.on('identity_updated', () => {
    renderStudioHeader();
    renderTopAwning();
    if (state.ui.settingsOpen) renderSettingsPopover();
    if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
    houseFeatures?.refreshIfOpen?.();
  });

  net.on('session_taken_over', () => {
    showToast('Signed in from another tab or device.', { icon: 'shieldKey', tone: 'butter', duration: 3400 });
  });

  net.on('status', (st) => {
    const prevOnline = state.ui.netStatus.partnerOnline;
    const prevRoom = state.ui.netStatus.roomCode;
    state.ui.netStatus = {
      mode: st.transportMode || 'local-tabs',
      partnerOnline: Boolean(st.partnerOnline),
      peerCount: st.partnerOnline ? 2 : 1,
      roomCode: st.roomCode || state.roomCode,
    };
    coopCtrl?.setPeerConnected?.(Boolean(st.partnerOnline));
    if (prevOnline && !st.partnerOnline && state.ui.waitingInvite) {
      clearWaitingInviteTimer();
      state.ui.waitingInvite = null;
      renderCoopInviteBanner();
    }
    renderStudioHeader();
    renderTopAwning();
    if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
    if (state.ui.settingsOpen) renderSettingsPopover();
    houseFeatures?.refreshIfOpen?.();
    syncNativeSnapshot(state, { jar: getDreamJarStatus(state) });
    if (lastPushTokenPayload && st.roomCode && st.roomCode !== prevRoom) {
      net.registerIosDevice?.(lastPushTokenPayload);
    }

    if (!prevOnline && st.partnerOnline) {
      sound.bell();
      const otherName = getPartnerDisplayName(state, state.activePov === 'her' ? 'you' : 'her');
      showToast(`${otherName} stepped into the nook!`, { icon: 'heart', tone: 'rose', duration: 2800 });
      appendChatMessage(state, { from: 'system', name: 'Nook', kind: 'system', text: `${otherName} joined Room ${state.roomCode}!` });
      if (state.activePov === 'you') {
        broadcastStateSync();
      }
    }
  });

  net.on('snapshot', (snap) => {
    if (!snap) return;
    if (snap.roomState && typeof snap.roomState === 'object' && Object.keys(snap.roomState).length > 0) {
      const localRoomId = state.activeRoomId;
      const prevKey = computeRoomVisualKey(state);
      applySyncSnapshot(state, snap.roomState);
      if (localRoomId && ALL_HOUSE_ROOM_IDS.includes(localRoomId)) {
        state.activeRoomId = localRoomId;
      }
      if (Array.isArray(snap.recentChat) && snap.recentChat.length > 0) {
        const seenIds = new Set(state.chatLog.map((c) => c.id));
        for (const msg of snap.recentChat) {
          if (msg?.id && !seenIds.has(msg.id) && msg.text) {
            seenIds.add(msg.id);
            appendChatMessage(state, {
              id: msg.id,
              from: msg.who || msg.from || 'her',
              name: msg.name || getPartnerDisplayName(state, msg.who || 'her'),
              kind: 'chat',
              text: msg.text,
            });
          }
        }
      }
      ensureHouseState(state);
      ensureLivingHomeState(state);
      ensureRewardsState(state);
      ensureCoupleQolState(state);
      sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
      syncRoomAmbience();
      saveState(state);
      const nextKey = computeRoomVisualKey(state);
      syncDemandDrivenTickTimer();
      renderAll({ skipPlay: isPlayingMinigameNow(), skipRoom: prevKey === nextKey });
      houseFeatures?.refreshIfOpen?.();
    } else if (snap.roomState === null && snap.source !== 'local-tabs') {
      // First time this room code connects to Cloudflare Durable Object: seed SQLite right away!
      broadcastStateSync();
    }
  });

  net.on('hello', (msg) => {
    if (msg?.roomStateSummary && state.activePov === 'her') {
      const localRoomId = state.activeRoomId;
      const prevKey = computeRoomVisualKey(state);
      applySyncSnapshot(state, msg.roomStateSummary);
      if (localRoomId && ALL_HOUSE_ROOM_IDS.includes(localRoomId)) {
        state.activeRoomId = localRoomId;
      }
      ensureHouseState(state);
      ensureLivingHomeState(state);
      ensureRewardsState(state);
      ensureCoupleQolState(state);
      sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
      syncRoomAmbience();
      saveState(state);
      const nextKey = computeRoomVisualKey(state);
      syncDemandDrivenTickTimer();
      renderAll({ skipPlay: isPlayingMinigameNow(), skipRoom: prevKey === nextKey });
      houseFeatures?.refreshIfOpen?.();
    } else if (state.activePov === 'you') {
      broadcastStateSync();
    }
  });

  net.on('state_sync', (msg) => {
    const patch = msg?.patch || msg?.state;
    if (!patch) return;
    // Strictly preserve local state.activeRoomId so partners never yank each other between rooms!
    const localRoomId = state.activeRoomId;
    const prevKey = computeRoomVisualKey(state);
    applySyncSnapshot(state, patch);
    if (localRoomId && ALL_HOUSE_ROOM_IDS.includes(localRoomId)) {
      state.activeRoomId = localRoomId;
    }
    ensureHouseState(state);
    ensureLivingHomeState(state);
    ensureRewardsState(state);
    ensureCoupleQolState(state);
    sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
    syncRoomAmbience();
    saveState(state);
    const nextKey = computeRoomVisualKey(state);
    syncDemandDrivenTickTimer();
    renderAll({ skipPlay: isPlayingMinigameNow(), skipRoom: prevKey === nextKey });
    houseFeatures?.refreshIfOpen?.();
  });

  net.on('living_home_sync', (msg) => {
    const payload = msg?.payload && typeof msg.payload === 'object' ? msg.payload : msg;
    if (!payload || typeof payload !== 'object') return;
    const localRoomId = state.activeRoomId;
    const prevKey = computeRoomVisualKey(state);
    const merged = mergeIncomingLivingHome(state, payload);
    if (localRoomId && ALL_HOUSE_ROOM_IDS.includes(localRoomId)) {
      state.activeRoomId = localRoomId;
    }
    houseFeatures?.handleRemoteEvent?.('living_home_sync', payload);
    if (!merged) return;
    saveState(state);
    updateScreenAttributes();
    renderTopAwning();
    renderBottomDock();
    syncRoomAmbience();
    const nextKey = computeRoomVisualKey(state);
    if (prevKey !== nextKey) {
      renderRoom();
    }
    if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
    if (state.ui.settingsOpen) renderSettingsPopover();
    houseFeatures?.refreshIfOpen?.();
  });

  net.on('photobooth_sync', (msg) => {
    photoBoothCtrl?.handleWsEvent?.(msg);
  });

  // Wire all 6 House Real-Time WS Events directly to houseFeatures.handleRemoteEvent()
  for (const houseEvt of ['tv_sync', 'tv_react', 'focus_sync', 'desk_sync', 'garden_sync', 'house_fx']) {
    net.on(houseEvt, (msg) => {
      const payload = msg?.payload && typeof msg.payload === 'object' ? msg.payload : msg;
      houseFeatures?.handleRemoteEvent?.(houseEvt, payload || {});
      if (houseEvt === 'tv_sync') {
        syncCinemaPowerState();
        syncRoomAmbience();
      }
      syncDemandDrivenTickTimer();
    });
  }

  // Zero-rebuild remote room FX toggles (`fx:<roomId>:<fxKey>`)
  net.on('room_interact', (msg) => {
    const data = msg?.payload && typeof msg.payload === 'object' ? msg.payload : msg;
    const propId = typeof data?.propId === 'string' ? data.propId : '';
    if (!propId.startsWith('fx:')) return;
    const parts = propId.split(':');
    if (parts.length < 3) return;
    const remoteRoomId = parts[1];
    const fxKey = parts[2];
    if (!ALL_HOUSE_ROOM_IDS.includes(remoteRoomId)) return;
    const roomFx = ensureRoomFxState(state, remoteRoomId);
    if (!Object.prototype.hasOwnProperty.call(roomFx, fxKey)) return;
    roomFx[fxKey] = Boolean(data.value);
    saveState(state);
    if (state.activeRoomId === remoteRoomId) {
      const svg = dom.dioramaStage?.querySelector?.('.room-diorama-svg');
      if (svg) applyRoomFxToSvg(svg, remoteRoomId);
      syncRoomAmbience();
    }
  });

  net.on('game_invite', (msg) => {
    const data = msg?.payload && typeof msg.payload === 'object' ? msg.payload : msg;
    if (!data) return;

    if (data.action === 'invite') {
      state.ui.pendingInvite = {
        inviteId: data.inviteId || `inv_${Date.now()}`,
        gameId: resolveGameId(data.gameId),
        gameName: data.gameName || getGameCatalogItem(data.gameId).name,
        fromRole: data.fromRole || msg.role || 'her',
        fromName: data.fromName || getPartnerDisplayName(state, data.fromRole || msg.role || 'her'),
        seed: data.seed || Date.now(),
      };
      sound.bell();
      renderCoopInviteBanner();
      renderBottomDock();
      return;
    }

    if (data.action === 'accept' && state.ui.waitingInvite) {
      const wait = state.ui.waitingInvite;
      if (data.inviteId && wait.inviteId && data.inviteId !== wait.inviteId) return;
      clearWaitingInviteTimer();
      state.ui.waitingInvite = null;
      sound.celebrate();
      launchMinigame(wait.gameId, {
        enabled: true,
        role: 'host',
        seed: wait.seed,
        sessionId: wait.inviteId,
      });
      return;
    }

    if (data.action === 'decline' && state.ui.waitingInvite) {
      const wait = state.ui.waitingInvite;
      if (data.inviteId && wait.inviteId && data.inviteId !== wait.inviteId) return;
      clearWaitingInviteTimer();
      state.ui.waitingInvite = null;
      renderCoopInviteBanner();
      showToast(`${getPartnerDisplayName(state, state.activePov === 'her' ? 'you' : 'her')} will join a little later!`, { icon: 'heart', duration: 2200 });
      return;
    }

    if (data.action === 'cancel' && state.ui.pendingInvite) {
      const pend = state.ui.pendingInvite;
      if (data.inviteId && pend.inviteId && data.inviteId !== pend.inviteId) return;
      state.ui.pendingInvite = null;
      renderCoopInviteBanner();
      renderBottomDock();
    }
  });

  coopCtrl = createCoopController({
    getState: () => state,
    net,
    sound,
    renderIcon,
    onAwardCoins(amount, meta) {
      const add = Math.max(1, Math.round(Number(amount) || 5));
      state.coins += add;
      persist({ sync: true });
      renderHudCoins();
      bumpElement('#coin-pill');
      if (!meta) {
        spawnComicPopWord('CUDDLE!', { tone: 'rose' });
      }
    },
    onDuetBonus(info) {
      const base = Math.max(1, Math.round(Number(info?.baseCoins) || 5));
      const rankRes = applyCoupleRankCoinBonus(state, base);
      state.coins += rankRes.totalCoins;
      recordCoopDuetQuestProgress(state, info?.actionId || '');
      const xpRes = addCoupleXp(state, info?.isNewDailyVariety ? 14 : 8);
      persist({ sync: true });
      renderHudCoins();
      bumpElement('#coin-pill');
      if (state.ui.activeDrawer === 'play' && !isPlayingMinigameNow()) {
        renderPlayOverlay();
      }
      if (xpRes?.leveledUp) {
        maybeCelebrateRankUp(xpRes);
      }
      return { totalCoins: rankRes.totalCoins, rankBonusCoins: rankRes.rankBonusCoins };
    },
    onJoinPartnerRoom(partnerRoomId, meta) {
      if (!partnerRoomId) return;
      if (isDestinationId(partnerRoomId)) {
        const dest = getDestinationConfig(partnerRoomId);
        if (!dest) return;
        if (state.travel?.activeDestId !== partnerRoomId) {
          state.travel = state.travel || {};
          state.travel.activeDestId = partnerRoomId;
          if (!(Number(state.travel.expiresAt) > Date.now())) {
            state.travel.expiresAt = Date.now() + (dest.durationMs || 20 * 60 * 1000);
          }
          state.travel.updatedAt = Date.now();
        }
        coopCtrl?.setRoom?.(partnerRoomId);
        coopCtrl?.invalidateProjection?.();
        persist({ sync: false, immediate: true });
        syncDemandDrivenTickTimer();
        renderAll();
        showToast(`Joined ${meta?.partnerName || 'Partner'} in ${dest.shortLabel}!`, { icon: dest.icon, tone: 'sky', duration: 2200 });
        return;
      }
      if (ALL_HOUSE_ROOM_IDS.includes(partnerRoomId)) {
        switchRoom(partnerRoomId, { skipEarlyReturnGuard: true });
      }
    },
    onProximityChange(near) {
      const next = Boolean(near);
      if (next !== mobileInProximity) {
        mobileInProximity = next;
        if (!next) duetArcOpen = false;
        renderExpressionDock();
      }
    },
    onChatReceived(entry) {
      appendChatMessage(state, {
        from: entry?.who || entry?.from || 'her',
        name: entry?.name || getPartnerDisplayName(state, entry?.who || entry?.from || 'her'),
        kind: entry?.kind || 'chat',
        text: entry?.text || '',
      });
      if (state.ui.activeDrawer === 'coop') {
        renderDrawerSheet();
      }
    },
    onToast(msg, opts) {
      showToast(msg, opts || { icon: 'heart', tone: 'rose' });
    },
    onRequestRoomRender() {
      renderRoom();
    },
    onHoldHandsChange(active) {
      latestHoldingHands = Boolean(active);
      renderExpressionDock();
    },
    onCoupleSelfie(info) {
      triggerSelfiePolaroid(info?.roomId || state.travel?.activeDestId || state.activeRoomId, 'Couple Selfie!');
    },
    onRoomPresenceChange({ sameRoom, partnerRoomId } = {}) {
      latestRoomPresence = {
        sameRoom: sameRoom !== false,
        partnerRoomId: partnerRoomId || '',
      };
      voiceCtrl?.setSpatialContext?.({
        sameRoom: latestRoomPresence.sameRoom,
        partnerRoomId: latestRoomPresence.partnerRoomId,
      });
    },
  });

  voiceCtrl = createRoomVoiceController({
    getState: () => state,
    net,
    sound,
    onStateChange(vs) {
      latestVoiceState = vs;
      if (vs?.joined) {
        voiceCtrl?.setSpatialContext?.({
          sameRoom: latestRoomPresence.sameRoom,
          partnerRoomId: latestRoomPresence.partnerRoomId,
        });
      }
      renderVoiceDockButton();
    },
    onSpeakingChange(who, active) {
      coopCtrl?.setVoiceSpeaking?.(who, active);
    },
    onToast(msg, opts) {
      showToast(msg, opts || { icon: 'micOn', tone: 'matcha' });
    },
  });

  petCtrl = createPetController({
    getState: () => state,
    net,
    sound,
    onToast(msg) {
      showToast(msg, { icon: 'paw', tone: 'rose', duration: 2400 });
    },
    onAwardCoins(amount) {
      const add = Math.max(1, Math.round(Number(amount) || ECONOMY_CONFIG.doublePetBonusCoins));
      state.coins += add;
      persist({ sync: true });
      renderHudCoins();
      bumpElement('#coin-pill');
      spawnPetalConfetti(16);
      lastDoublePetPopAt = Date.now();
      spawnComicPopWord('YAY!', { tone: 'butter' });
    },
    onPetStateChange() {
      // Autonomous pet movement updates SVG transform directly in place without thrashing DOM
    },
  });

  houseFeatures = createHouseFeaturesController({
    getState: () => state,
    getNet: () => net,
    getCoop: () => coopCtrl,
    getPetCtrl: () => petCtrl,
    getSound: () => sound,
    net,
    audio: sound,
    hostEl: dom.gameScreen || document.body,
    persist,
    renderAll: (opts) => renderAll(opts),
    renderRoom: () => renderRoom(),
    renderHud: () => {
      renderStudioHeader();
      renderTopAwning();
      renderBottomDock();
      if (state.ui.jarPopoverOpen) renderJarPopover();
      if (state.ui.settingsOpen) renderSettingsPopover();
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
      if (state.ui.activeDrawer === 'play' && !isPlayingMinigameNow()) renderPlayOverlay();
    },
    switchRoom: (roomId) => switchRoom(roomId),
    showToast,
    popWord: (word, opts) => spawnComicPopWord(word, opts || {}),
    sendChatMessage: (text) => submitLiveChat(text),
    onRoleClaimed: (res) => handleRoleClaimedResult(res),
    onLivingHomeChange() {
      ensureLivingHomeState(state);
      persist({ sync: true });
      updateScreenAttributes();
      renderTopAwning();
      renderRoom();
      syncRoomAmbience();
      renderBottomDock();
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
      if (state.ui.settingsOpen) renderSettingsPopover();
    },
    onLightingChange(nextLighting) {
      if (nextLighting && LIGHTING_CYCLE.includes(nextLighting)) {
        state.lighting = nextLighting;
      }
      persist({ sync: true });
      updateScreenAttributes();
      renderTopAwning();
      renderRoom();
      syncRoomAmbience();
      if (state.ui.settingsOpen) renderSettingsPopover();
    },
    onCarryDrink() {
      ensureLivingHomeState(state);
      persist({ sync: true });
      renderHudCoins();
      renderRoom({ force: true });
      coopCtrl?.syncRoomDom?.();
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
    },
    onSnapPolaroid(opts = {}) {
      return triggerSelfiePolaroid(
        opts?.roomId || state.travel?.activeDestId || state.activeRoomId,
        opts?.title || 'Living Home Memory',
        { openModal: Boolean(opts?.openModal) }
      );
    },
    getTvScreenRect: () => coopCtrl?.getLivingTvScreenRect?.() || null,
    sitOnSofa: (seatId) => coopCtrl?.sitOnSeat?.(seatId || 'seat_living_sofa', { silent: true, forceSit: true }),
    triggerSofaCuddle: (kind) => coopCtrl?.triggerSofaCuddlePose?.(kind),
    externalFocusTick: true,
    onFocusStateChange: () => syncDemandDrivenTickTimer(),
    onModalStateChange: () => {
      syncScenePauseState();
      renderIosInstallPill();
      renderTourOverlay();
      renderTravelTripBar();
      houseFeatures?.syncLivingTvStageOverlay?.();
      syncDemandDrivenTickTimer();
    },
  });

  net.on('mood_update', (msg) => {
    const data = msg?.payload || msg;
    const who = data?.role === 'you' || data?.role === 'her' ? data.role : (state.activePov === 'you' ? 'her' : 'you');
    if (data?.mood) {
      state.moods[who] = data.mood;
      if (state.ui.activeDrawer === 'coop') renderDrawerSheet();
    }
  });

  net.on('spinner_spin', (msg) => {
    const data = msg?.payload || msg;
    if (Array.isArray(data?.slices) && data.slices.length >= 2) {
      state.spinnerWheel.slices = data.slices;
    }
    if (Number.isFinite(data?.rotation)) {
      state.spinnerWheel.rotation = data.rotation;
      if (activeQolModal === 'spinner') renderQolModal();
    }
  });

  // Zero-accident room boot: if opened via /?room=CODE or saved PWA without a trusted Host token,
  // verify room identity first and prompt the Comic Role Picker instead of silently auto-claiming!
  if (net.isSplitTab) {
    net.connect();
  } else if (net.hadUrlRoom && !net.hasTrustedHostToken(net.roomCode)) {
    net.authRequired = true;
    renderStudioHeader();
    renderTopAwning();
    if (state.onboarding?.completed) {
      setTimeout(() => {
        houseFeatures?.openRolePicker?.(net.roomCode, {
          isInvite: Boolean(net.isPartnerInvite),
          highlightRole: net.isPartnerInvite ? 'her' : null,
          dismissable: Boolean(net.hasStoredRoleHint?.(net.roomCode)),
        });
      }, 0);
    }
  } else if (!net.hasTrustedHostToken(net.roomCode) && net.role === 'you') {
    const bootCode = net.roomCode;
    net.fetchRoomIdentity(bootCode).then((identity) => {
      if (net.roomCode !== bootCode) return;
      if (identity && identity.ok && identity.exists && (identity.isLegacyUnclaimed || identity.hasHostPin)) {
        net.authRequired = true;
        renderStudioHeader();
        renderTopAwning();
        if (state.onboarding?.completed) {
          houseFeatures?.openRolePicker?.(bootCode, {
            identity,
            dismissable: false,
            forcePinEntry: !identity.isLegacyUnclaimed,
            reason: identity.isLegacyUnclaimed
              ? 'Existing home! Pick whether you are Host or Partner.'
              : 'Choose Host (with PIN) or Partner to enter this home.',
          });
        }
      } else {
        net.connect();
      }
    }).catch(() => {
      if (net.roomCode === bootCode) net.connect();
    });
  } else {
    net.connect();
  }

  syncDemandDrivenTickTimer();

  photoBoothCtrl = createPhotoBoothController({
    getState: () => state,
    getNet: () => net,
    getCoop: () => coopCtrl,
    showToast,
    getDeckBridge: () => steamDeckCtrl,
    onStripUpdated() {
      persist();
      if (state.activeRoomId === 'office' || state.activeRoomId === 'bakery') {
        renderRoom({ force: true });
      }
    },
    onPinToScrapbook(entry) {
      if (!entry || !entry.id) return;
      if (!Array.isArray(state.scrapbook)) state.scrapbook = [];
      const polaroid = {
        id: `pb_pol_${entry.id}`,
        title: entry.caption || 'Studio Photo Booth Strip',
        caption: `${entry.roomLabel || 'Home Office'} 4-Shot Strip`,
        roomId: state.activeRoomId || 'office',
        dateLabel: entry.dateLabel || '',
        createdAt: Date.now(),
        dataUrl: entry.thumb || '',
        kind: 'photobooth',
      };
      state.scrapbook = [polaroid, ...state.scrapbook.filter((s) => s.id !== polaroid.id)].slice(0, 36);
      const lh = ensureLivingHomeState(state);
      const prevPins = Array.isArray(lh.polaroids?.pinnedIds) ? lh.polaroids.pinnedIds : [];
      lh.polaroids = {
        pinnedIds: [polaroid.id, ...prevPins.filter((x) => x !== polaroid.id)].slice(0, 3),
      };
      persist({ sync: true });
      renderRoom({ force: true });
    },
  });
  photoBoothCtrl.refreshStrips();

  deckFxCtrl = createDeckUltraFxEngine({
    viewportEl: dom.dioramaViewport,
    cameraEl: dom.dioramaCamera,
    getState: () => state,
    getCoop: () => coopCtrl,
    powerGovernor,
  });

  coupleQoL = createCoupleQolController({
    isDeckControlsOpen: () => activeQolModal === 'deckControls',
    onOpenDeckControls: () => {
      closeTransientOverlays({ except: 'qol', render: false });
      activeQolModal = 'deckControls';
      renderTopAwning();
      renderMutePlaque();
      renderSettingsPopover();
      renderQolModal();
      renderTourOverlay();
      renderIosInstallPill();
      syncScenePauseState();
    },
    onCloseDeckControls: () => {
      if (activeQolModal === 'deckControls') {
        activeQolModal = null;
        renderQolModal();
        renderTourOverlay();
        renderIosInstallPill();
        syncScenePauseState();
      }
    },
  });

  steamDeckCtrl = createSteamDeckController({
    getState: () => (
      state?.ui?.activeDrawer === 'coop'
        ? { ...state, ui: { ...state.ui, activeDrawer: 'us' } }
        : state
    ),
    getCoop: () => coopCtrl,
    getPhotoBooth: () => photoBoothCtrl,
    getDeckFx: () => deckFxCtrl,
    powerGovernor,
    showToast,
    onAction: (action) => handleAction(action, document.body),
    onSwitchRoom: (roomId) => switchRoom(roomId),
    onCycleLighting: () => handleAction('cycle-lighting', document.body),
    onToggleVoice: () => {
      if (latestVoiceState?.joined) handleAction('toggle-voice-mute', document.body);
      else handleAction('toggle-voice-join', document.body);
    },
    onOpenMap: () => handleAction('open-house-map', document.body),
    onOpenTab: (tabId) => { setDrawerTab(tabId); },
    onOpenControllerGuide: () => { coupleQoL?.openDeckControlsModal?.(); },
    onOpenSettings: () => {
      state.ui.settingsOpen = !state.ui.settingsOpen;
      renderMutePlaque();
      renderSettingsPopover();
    },
    onCloseTopmost: () => {
      if (photoBoothCtrl?.isOpen?.()) photoBoothCtrl.close();
      else if (houseFeatures?.isModalOpen?.()) houseFeatures.closeAnyOpenModal();
      else if (activeQolModal) {
        clearWheelTimers();
        activeQolModal = null;
        renderQolModal();
      } else if (state.ui.settingsOpen) {
        state.ui.settingsOpen = false;
        renderMutePlaque();
        renderSettingsPopover();
      } else if (state.ui.activeDrawer) {
        state.ui.activeDrawer = null;
        state.ui.sketchbookCollapsed = true;
        applyResponsiveFormat();
        renderDrawerSheet();
        renderPlayOverlay();
      }
      syncScenePauseState();
    },
  });

  initIosBridge({
    onDeepLink(payload) {
      if (!payload || typeof payload !== 'object') return;
      if (payload.roomCode && typeof payload.roomCode === 'string') {
        const cleanCode = payload.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
        if (cleanCode.length >= 4 && cleanCode !== state.roomCode) {
          if (!net.isSplitTab && !net.hasTrustedHostToken(cleanCode)) {
            houseFeatures?.openRolePicker?.(cleanCode, { isInvite: true, dismissable: true });
          } else {
            voiceCtrl?.onRoomChanged?.();
            const switched = net.switchRoomCode(cleanCode, { role: 'you', source: 'user_claim' });
            state.roomCode = switched;
            persist({ sync: true });
            renderAll();
            showToast(`Joined Room ${switched}!`, { icon: 'users', tone: 'matcha', duration: 2400 });
          }
        }
      }
      if (payload.roomId && typeof payload.roomId === 'string') {
        if (ALL_HOUSE_ROOM_IDS.includes(payload.roomId) && isRoomUnlocked(state, payload.roomId)) {
          switchRoom(payload.roomId, { skipEarlyReturnGuard: true });
        } else if (isDestinationId(payload.roomId)) {
          const dest = getDestinationConfig(payload.roomId);
          if (dest && getActiveDestination(state)?.id === dest.id) {
            coopCtrl?.setRoom?.(dest.id);
            renderAll();
          } else if (dest) {
            state.ui.travelTab = 'trips';
            openDrawer('travel');
          }
        }
      }
      if (payload.action === 'nudge') {
        handleAction('send-love-nudge', document.body);
      } else if (payload.action === 'play') {
        state.ui.activeDrawer = 'play';
        state.ui.sketchbookCollapsed = false;
        renderAll();
      } else if (payload.action === 'cuddle') {
        coopCtrl?.comeHereAndHug?.();
      }
    },
    onPushToken(payload) {
      if (!payload || typeof payload !== 'object') return;
      lastPushTokenPayload = { ...(lastPushTokenPayload || {}), ...payload };
      net?.registerIosDevice?.(lastPushTokenPayload);
    },
    onNotificationAction(payload) {
      if (payload?.actionId === 'SEND_HEART_BACK') {
        handleAction('send-love-nudge', document.body);
      }
    },
    onLifecycle(payload) {
      const isBg = payload?.phase === 'background';
      coopCtrl?.setPaused?.(isBg);
      if (isBg) {
        stopDemandDrivenTickTimer();
        stopAutoClockTimer();
      } else {
        syncDemandDrivenTickTimer();
        syncAutoClockLighting({ skipRender: false });
        startAutoClockTimer();
        syncRoomAmbience();
      }
      syncScenePauseState();
    },
    onPowerChange() {
      if (state.ui.settingsOpen) renderSettingsPopover();
    },
    onLiveActivityState(payload) {
      liveActivityActive = Boolean(payload?.active);
      if (state.ui.settingsOpen) renderSettingsPopover();
    },
  });

  syncNativeSnapshot(state, { jar: getDreamJarStatus(state), force: true });
  syncNativeAnniversaries(state);
}

sound.setSfxVolume?.(state.settings?.sfxVolume ?? 0.85);
sound.setMusicVolume?.(state.settings?.musicVolume ?? 0.7);
if (Number.isFinite(Number(state.settings?.ambienceVolume))) {
  sound.setAmbienceVolume?.(Number(state.settings.ambienceVolume));
}
ensureHouseState(state);
ensureLivingHomeState(state);
ensureRewardsState(state);
ensureCoupleQolState(state);
sound.setJukeboxTrack?.(state.jukebox.activeTrackId);
powerGovernor.setUserMode(state.settings?.powerMode || 'auto');
powerGovernor.setDeckUltraPref(state.settings?.deckUltra || 'auto');
powerGovernor.setReducedMotion(Boolean(state.settings?.reducedMotion));
powerGovernor.setHapticsEnabled(state.settings?.hapticsEnabled !== false);

syncAutoClockLighting({ skipRender: true });
setupViewportListeners();
bootControllers();
startAutoClockTimer();
syncRoomAmbience();
applyResponsiveFormat({ fromUserSwitch: false });
renderAll();

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}
