// Second Home v3: Shared State, Persistence, Tri-Room Progression & Co-Op Sync
// Safe localStorage persistence under key `second_home_v3` (with automatic v1/v2 migration).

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

export const LIGHTING_CYCLE = ['day', 'golden', 'dusk'];
export const FORMAT_MODES = ['auto', 'desktop', 'ipad', 'iphone'];

export const MATERIAL_META = {
  berries: { key: 'berries', label: 'Berries', icon: 'berries', gameId: 'durian', gameName: 'Play Durian Drop' },
  yarn:    { key: 'yarn',    label: 'Yarn',    icon: 'yarn',    gameId: 'tiles',  gameName: 'Play 3-Tile Tray' },
  oak:     { key: 'oak',     label: 'Oak',     icon: 'oak',     gameId: 'pantry', gameName: 'Play Pantry Sort' },
};

const ALL_FREE_CLOSET_IDS = [
  ...CLOSET_CATALOG.faces.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.hairs.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.outfits.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.hats.filter((i) => i.coins === 0).map((i) => i.id),
  ...CLOSET_CATALOG.props.filter((i) => i.coins === 0).map((i) => i.id),
  'out_baker_apron',
];

const ALL_FREE_WALL_IDS = WALLPAPERS.filter((w) => w.coins === 0).map((w) => w.id);
const ALL_FREE_FLOOR_IDS = FLOORINGS.filter((f) => f.coins === 0).map((f) => f.id);
const ALL_FREE_SKY_IDS = SKY_VIEWS.filter((s) => s.coins === 0).map((s) => s.id);
const ALL_FREE_PET_IDS = PETS_CATALOG.filter((p) => p.coins === 0).map((p) => p.id);
const ALL_FREE_PET_ACC_IDS = PET_ACCESSORIES.filter((a) => a.coins === 0).map((a) => a.id);
const ALL_FREE_TRACK_IDS = JUKEBOX_TRACKS.filter((t) => t.coins === 0).map((t) => t.id);

function createFallbackRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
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
  };
}

export function createDefaultState() {
  const spots = {};
  for (const spot of ROOM_SPOTS) {
    spots[spot.id] = { unlockedTier: 0, activeTier: 0, tier: 0 };
  }

  const roomStyles = {};
  for (const room of ROOMS_CATALOG) {
    roomStyles[room.id] = {
      wallId: room.defaultWallId,
      floorId: room.defaultFloorId,
      skyId: room.defaultSkyId,
    };
  }

  const petNames = {};
  const petAccessories = {};
  for (const pet of PETS_CATALOG) {
    petNames[pet.id] = pet.defaultName;
    petAccessories[pet.id] = 'pacc_none';
  }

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
    settings: {
      sfxVolume: 0.85,
      musicVolume: 0.7,
      sfxVol: 0.85,
      musicVol: 0.7,
      reducedMotion: false,
      powerMode: 'auto',
      hapticsEnabled: true,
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
    unlockedRooms: ['bakery'],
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
        counts: { played: 0, feverOrCombo: 0, coopOrHeart: 0 },
        claimedParcel: false,
      },
      claimedMilestones: [],
      harmonyPoints: 0,
      cozyDays: 1,
      lastVisitDay: '',
      restedBonusGames: 0,
      pondLog: [],
      latteStamps: [],
      claimedStarMilestones: [],
      crumbStamps: 0,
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
    minigames: {
      durianHerBest: 'Coconut',
      durianYourBest: 'Mangosteen',
      durianHerScore: 680,
      durianYourScore: 0,
      tilesHerBest: 36,
      tilesYourBest: 0,
      pantryHerBest: 6,
      pantryYourBest: 0,
      teaMergeHerBest: 'Berry Scone',
      teaMergeYourBest: 'Warm Teacup',
      teaMergeHerScore: 480,
      teaMergeYourScore: 0,
      plushieClawHerBest: 2,
      plushieClawYourBest: 0,
      pancakeHerBest: 7,
      pancakeYourBest: 0,
    },
    demoScenarioIndex: 0,
    ui: createInitialUI(),
  };
}

function sanitizeLoadedState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const validRoomIds = new Set(ROOMS_CATALOG.map((r) => r.id));
  const validWallIds = new Set(WALLPAPERS.map((w) => w.id));
  const validFloorIds = new Set(FLOORINGS.map((f) => f.id));
  const validSkyIds = new Set(SKY_VIEWS.map((s) => s.id));
  const validPetIds = new Set(PETS_CATALOG.map((p) => p.id));
  const validPetAccIds = new Set(PET_ACCESSORIES.map((a) => a.id));
  const validTrackIds = new Set(JUKEBOX_TRACKS.map((t) => t.id));
  const validPlushIds = new Set(CLAW_PLUSHIES.map((p) => p.id));

  const cleanPlayerName = typeof raw.playerName === 'string' && raw.playerName.trim()
    ? raw.playerName.trim().slice(0, 18)
    : '';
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

  // Unlocked rooms and active room
  const unlockedRooms = Array.isArray(raw.unlockedRooms)
    ? [...new Set(['bakery', ...raw.unlockedRooms.filter((id) => validRoomIds.has(id))])]
    : ['bakery'];
  merged.unlockedRooms = unlockedRooms;
  merged.activeRoomId = validRoomIds.has(raw.activeRoomId) && unlockedRooms.includes(raw.activeRoomId)
    ? raw.activeRoomId
    : 'bakery';

  // Room styles
  merged.roomStyles = { ...base.roomStyles };
  if (raw.roomStyles && typeof raw.roomStyles === 'object') {
    for (const room of ROOMS_CATALOG) {
      const savedStyle = raw.roomStyles[room.id];
      if (savedStyle && typeof savedStyle === 'object') {
        merged.roomStyles[room.id] = {
          wallId: validWallIds.has(savedStyle.wallId) ? savedStyle.wallId : room.defaultWallId,
          floorId: validFloorIds.has(savedStyle.floorId) ? savedStyle.floorId : room.defaultFloorId,
          skyId: validSkyIds.has(savedStyle.skyId) ? savedStyle.skyId : room.defaultSkyId,
        };
      }
    }
  }

  merged.ownedWalls = Array.isArray(raw.ownedWalls)
    ? [...new Set([...ALL_FREE_WALL_IDS, ...raw.ownedWalls.filter((id) => validWallIds.has(id))])]
    : base.ownedWalls;
  merged.ownedFloors = Array.isArray(raw.ownedFloors)
    ? [...new Set([...ALL_FREE_FLOOR_IDS, ...raw.ownedFloors.filter((id) => validFloorIds.has(id))])]
    : base.ownedFloors;
  merged.ownedSkies = Array.isArray(raw.ownedSkies)
    ? [...new Set([...ALL_FREE_SKY_IDS, ...raw.ownedSkies.filter((id) => validSkyIds.has(id))])]
    : base.ownedSkies;

  // Spots across all 3 rooms
  merged.spots = {};
  for (const spot of ROOM_SPOTS) {
    const saved = raw.spots?.[spot.id];
    const maxTier = spot.tiers.length - 1;
    const unlockedTier = Number.isInteger(saved?.unlockedTier)
      ? Math.max(0, Math.min(maxTier, saved.unlockedTier))
      : 0;
    const activeTier = Number.isInteger(saved?.activeTier)
      ? Math.max(0, Math.min(unlockedTier, saved.activeTier))
      : unlockedTier;
    merged.spots[spot.id] = { unlockedTier, activeTier, tier: activeTier };
  }

  const activeRoomCfg = getRoomConfig(merged.activeRoomId);
  merged.activeSceneSpotId = ROOM_SPOTS.some((s) => s.id === raw.activeSceneSpotId && s.roomId === merged.activeRoomId)
    ? raw.activeSceneSpotId
    : activeRoomCfg.defaultSceneSpotId;

  // Dream Jar (spot or room)
  if (raw.dreamJar && typeof raw.dreamJar === 'object') {
    const isRoomKind = raw.dreamJar.kind === 'room' && validRoomIds.has(raw.dreamJar.roomId);
    if (isRoomKind && !merged.unlockedRooms.includes(raw.dreamJar.roomId)) {
      merged.dreamJar = {
        kind: 'room',
        roomId: raw.dreamJar.roomId,
        spotId: 'spot_window',
        targetTier: 1,
        youCoins: Number.isFinite(raw.dreamJar.youCoins) ? Math.max(0, Math.floor(raw.dreamJar.youCoins)) : 0,
        herCoins: Number.isFinite(raw.dreamJar.herCoins) ? Math.max(0, Math.floor(raw.dreamJar.herCoins)) : 0,
        materialsAdded: { berries: 0, yarn: 0, oak: 0 },
      };
    } else if (ROOM_SPOTS.some((s) => s.id === raw.dreamJar.spotId)) {
      const sp = getSpotConfig(raw.dreamJar.spotId);
      const unlocked = merged.spots[sp.id].unlockedTier;
      const targetTier = Math.max(
        1,
        Math.min(sp.tiers.length - 1, Number.isInteger(raw.dreamJar.targetTier) ? raw.dreamJar.targetTier : unlocked + 1),
      );
      merged.dreamJar = {
        kind: 'spot',
        roomId: null,
        spotId: sp.id,
        targetTier,
        youCoins: Number.isFinite(raw.dreamJar.youCoins) ? Math.max(0, Math.floor(raw.dreamJar.youCoins)) : 0,
        herCoins: Number.isFinite(raw.dreamJar.herCoins) ? Math.max(0, Math.floor(raw.dreamJar.herCoins)) : 0,
        materialsAdded: {
          berries: Number.isFinite(raw.dreamJar.materialsAdded?.berries) ? Math.max(0, Math.floor(raw.dreamJar.materialsAdded.berries)) : 0,
          yarn:    Number.isFinite(raw.dreamJar.materialsAdded?.yarn)    ? Math.max(0, Math.floor(raw.dreamJar.materialsAdded.yarn))    : 0,
          oak:     Number.isFinite(raw.dreamJar.materialsAdded?.oak)     ? Math.max(0, Math.floor(raw.dreamJar.materialsAdded.oak))     : 0,
        },
      };
    }
  }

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
    merged.ownedCloset = [...new Set([...ALL_FREE_CLOSET_IDS, ...raw.ownedCloset.filter((x) => typeof x === 'string')])];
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
    merged.questionJar = {
      dateKey: dk,
      dayKey: dk,
      promptId: typeof raw.questionJar.promptId === 'string' ? raw.questionJar.promptId : '',
      answers: {
        you: typeof raw.questionJar.answers?.you === 'string' ? raw.questionJar.answers.you.slice(0, 240) : '',
        her: typeof raw.questionJar.answers?.her === 'string' ? raw.questionJar.answers.her.slice(0, 240) : '',
      },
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

  // Arcade Meta
  if (raw.arcadeMeta && typeof raw.arcadeMeta === 'object') {
    const am = raw.arcadeMeta;
    const cleanStars = {};
    if (am.stars && typeof am.stars === 'object') {
      for (const [k, v] of Object.entries(am.stars)) {
        if (Number.isFinite(v) && v >= 0) cleanStars[k] = Math.min(3, Math.floor(v));
      }
    }
    const cleanBest = {};
    if (am.bestScores && typeof am.bestScores === 'object') {
      for (const [k, v] of Object.entries(am.bestScores)) {
        if (Number.isFinite(v) && v >= 0) cleanBest[k] = Math.floor(v);
      }
    }
    const dq = am.dailyQuests && typeof am.dailyQuests === 'object' ? am.dailyQuests : {};
    const dqDate = typeof dq.dateKey === 'string' ? dq.dateKey : (typeof dq.dayKey === 'string' ? dq.dayKey : '');
    const claimedArr = Array.isArray(am.claimedMilestones)
      ? am.claimedMilestones
      : (Array.isArray(am.claimedStarMilestones) ? am.claimedStarMilestones : []);
    merged.arcadeMeta = {
      stars: cleanStars,
      bestScores: cleanBest,
      totalStars: Object.values(cleanStars).reduce((a, b) => a + b, 0),
      dailyQuests: {
        dateKey: dqDate,
        dayKey: dqDate,
        quests: Array.isArray(dq.quests) ? dq.quests : [],
        counts: {
          played: Number.isFinite(dq.counts?.played) ? Math.max(0, Math.floor(dq.counts.played)) : 0,
          feverOrCombo: Number.isFinite(dq.counts?.feverOrCombo) ? Math.max(0, Math.floor(dq.counts.feverOrCombo)) : 0,
          coopOrHeart: Number.isFinite(dq.counts?.coopOrHeart) ? Math.max(0, Math.floor(dq.counts.coopOrHeart)) : 0,
          ...(dq.counts && typeof dq.counts === 'object' ? dq.counts : {}),
        },
        claimedParcel: Boolean(dq.claimedParcel),
      },
      claimedMilestones: [...new Set(claimedArr.filter((x) => Number.isFinite(x) || typeof x === 'string'))],
      claimedStarMilestones: [...new Set(claimedArr.filter((x) => Number.isFinite(x) || typeof x === 'string'))],
      harmonyPoints: Number.isFinite(am.harmonyPoints) && am.harmonyPoints >= 0 ? Math.floor(am.harmonyPoints) : 0,
      cozyDays: Number.isFinite(am.cozyDays) && am.cozyDays >= 1 ? Math.floor(am.cozyDays) : 1,
      lastVisitDay: typeof am.lastVisitDay === 'string' ? am.lastVisitDay : '',
      restedBonusGames: Number.isFinite(am.restedBonusGames) && am.restedBonusGames >= 0 ? Math.floor(am.restedBonusGames) : 0,
      pondLog: Array.isArray(am.pondLog) ? [...new Set(am.pondLog.filter((x) => typeof x === 'string'))] : [],
      latteStamps: Array.isArray(am.latteStamps) ? [...new Set(am.latteStamps.filter((x) => typeof x === 'string'))] : [],
      crumbStamps: Number.isFinite(am.crumbStamps) && am.crumbStamps >= 0 ? Math.floor(am.crumbStamps) : 0,
    };
  }

  // Pets & Accessories (syncs both state.pets and flat aliases, including multi-pet activeIds)
  const rawOwnedPets = Array.isArray(raw.pets?.owned) ? raw.pets.owned : raw.ownedPets;
  merged.ownedPets = Array.isArray(rawOwnedPets)
    ? [...new Set([...ALL_FREE_PET_IDS, ...rawOwnedPets.filter((id) => validPetIds.has(id))])]
    : base.ownedPets;
  const rawActiveIds = Array.isArray(raw.pets?.activeIds) ? raw.pets.activeIds : null;
  let activeIds = rawActiveIds
    ? [...new Set(rawActiveIds.filter((id) => validPetIds.has(id) && merged.ownedPets.includes(id)))].slice(0, 5)
    : [];
  const rawActivePet = raw.pets?.activeId || raw.activePetId;
  if (activeIds.length === 0) {
    const fallbackId = validPetIds.has(rawActivePet) && merged.ownedPets.includes(rawActivePet)
      ? rawActivePet
      : (merged.ownedPets[0] || 'pet_cat');
    activeIds = [fallbackId];
  }
  merged.activePetId = validPetIds.has(rawActivePet) && merged.ownedPets.includes(rawActivePet)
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
    ? [...new Set([...ALL_FREE_PET_ACC_IDS, ...raw.ownedPetAccessories.filter((id) => validPetAccIds.has(id))])]
    : base.ownedPetAccessories;
  const rawAccs = raw.pets?.accessories || raw.petAccessories;
  if (rawAccs && typeof rawAccs === 'object') {
    for (const pet of PETS_CATALOG) {
      const acc = rawAccs[pet.id];
      if (validPetAccIds.has(acc) && merged.ownedPetAccessories.includes(acc)) {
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
    ? [...new Set([...ALL_FREE_TRACK_IDS, ...rawTracks.filter((id) => validTrackIds.has(id))])]
    : base.ownedTracks;
  const explicitQuiet = Boolean(raw.jukebox?.explicitQuiet);
  const rawActiveTrack = raw.jukebox?.activeTrackId || raw.activeTrackId;
  const wantsStarter = !rawActiveTrack || (rawActiveTrack === 'track_none' && !explicitQuiet);
  merged.activeTrackId = wantsStarter
    ? 'track_lullaby'
    : (validTrackIds.has(rawActiveTrack) && merged.ownedTracks.includes(rawActiveTrack)
      ? rawActiveTrack
      : 'track_lullaby');
  merged.jukebox = {
    activeTrackId: merged.activeTrackId,
    unlockedTracks: [...merged.ownedTracks],
    playedBy: raw.jukebox?.playedBy === 'you' ? 'you' : 'her',
    explicitQuiet: merged.activeTrackId === 'track_none' ? explicitQuiet : false,
  };

  if (Array.isArray(raw.vouchers)) {
    merged.vouchers = raw.vouchers.slice(0, 40);
  }
  if (Array.isArray(raw.ownedPlushies)) {
    merged.ownedPlushies = [...new Set(raw.ownedPlushies.filter((id) => validPlushIds.has(id)))];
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

  // Minigames records
  if (raw.minigames && typeof raw.minigames === 'object') {
    const m = raw.minigames;
    merged.minigames = {
      ...base.minigames,
      durianHerBest: typeof m.durianHerBest === 'string' && m.durianHerBest.trim() ? m.durianHerBest.trim().slice(0, 24) : base.minigames.durianHerBest,
      durianYourBest: typeof m.durianYourBest === 'string' && m.durianYourBest.trim() ? m.durianYourBest.trim().slice(0, 24) : base.minigames.durianYourBest,
      durianHerScore: Number.isFinite(m.durianHerScore) && m.durianHerScore >= 0 ? Math.floor(m.durianHerScore) : base.minigames.durianHerScore,
      durianYourScore: Number.isFinite(m.durianYourScore) && m.durianYourScore >= 0 ? Math.floor(m.durianYourScore) : base.minigames.durianYourScore,
      tilesHerBest: Number.isFinite(m.tilesHerBest) && m.tilesHerBest >= 0 ? Math.floor(m.tilesHerBest) : base.minigames.tilesHerBest,
      tilesYourBest: Number.isFinite(m.tilesYourBest) && m.tilesYourBest >= 0 ? Math.floor(m.tilesYourBest) : base.minigames.tilesYourBest,
      pantryHerBest: Number.isFinite(m.pantryHerBest) && m.pantryHerBest >= 0 ? Math.floor(m.pantryHerBest) : base.minigames.pantryHerBest,
      pantryYourBest: Number.isFinite(m.pantryYourBest) && m.pantryYourBest >= 0 ? Math.floor(m.pantryYourBest) : base.minigames.pantryYourBest,
      teaMergeHerBest: typeof m.teaMergeHerBest === 'string' && m.teaMergeHerBest.trim() ? m.teaMergeHerBest.trim().slice(0, 24) : base.minigames.teaMergeHerBest,
      teaMergeYourBest: typeof m.teaMergeYourBest === 'string' && m.teaMergeYourBest.trim() ? m.teaMergeYourBest.trim().slice(0, 24) : base.minigames.teaMergeYourBest,
      teaMergeHerScore: Number.isFinite(m.teaMergeHerScore) && m.teaMergeHerScore >= 0 ? Math.floor(m.teaMergeHerScore) : base.minigames.teaMergeHerScore,
      teaMergeYourScore: Number.isFinite(m.teaMergeYourScore) && m.teaMergeYourScore >= 0 ? Math.floor(m.teaMergeYourScore) : base.minigames.teaMergeYourScore,
      plushieClawHerBest: Number.isFinite(m.plushieClawHerBest) && m.plushieClawHerBest >= 0 ? Math.floor(m.plushieClawHerBest) : base.minigames.plushieClawHerBest,
      plushieClawYourBest: Number.isFinite(m.plushieClawYourBest) && m.plushieClawYourBest >= 0 ? Math.floor(m.plushieClawYourBest) : base.minigames.plushieClawYourBest,
      pancakeHerBest: Number.isFinite(m.pancakeHerBest) && m.pancakeHerBest >= 0 ? Math.floor(m.pancakeHerBest) : base.minigames.pancakeHerBest,
      pancakeYourBest: Number.isFinite(m.pancakeYourBest) && m.pancakeYourBest >= 0 ? Math.floor(m.pancakeYourBest) : base.minigames.pancakeYourBest,
    };
  }

  merged.ui = createInitialUI();
  merged.ui.closetWho = merged.activePov;

  // Sanitize couple travel state & auto-clear expired trips
  const validDestIds = new Set(TRAVEL_DESTINATIONS.map((d) => d.id));
  const validBucketIds = new Set((TRAVEL_BUCKET_LIST || []).map((b) => b.id));
  const rawTravel = raw.travel && typeof raw.travel === 'object' ? raw.travel : {};
  const expiresAt = Number.isFinite(rawTravel.expiresAt) ? Math.max(0, Math.floor(rawTravel.expiresAt)) : 0;
  const isExpired = expiresAt > 0 && expiresAt <= Date.now();
  const activeDestId = !isExpired && validDestIds.has(rawTravel.activeDestId) ? rawTravel.activeDestId : null;
  const rawVisits = rawTravel.visits && typeof rawTravel.visits === 'object' ? rawTravel.visits : {};
  const visits = {};
  for (const [k, v] of Object.entries(rawVisits)) {
    if (validDestIds.has(k) && Number.isFinite(v) && v > 0) visits[k] = Math.floor(v);
  }
  merged.travel = {
    activeDestId,
    expiresAt: activeDestId ? expiresAt : 0,
    startedAt: activeDestId && Number.isFinite(rawTravel.startedAt) ? Math.max(0, Math.floor(rawTravel.startedAt)) : 0,
    startedBy: rawTravel.startedBy === 'her' ? 'her' : 'you',
    stamps: Array.isArray(rawTravel.stamps)
      ? [...new Set(rawTravel.stamps.filter((id) => validDestIds.has(id)))]
      : [],
    tripCount: Number.isFinite(rawTravel.tripCount) && rawTravel.tripCount >= 0 ? Math.floor(rawTravel.tripCount) : 0,
    visits,
    claimedBucket: Array.isArray(rawTravel.claimedBucket)
      ? [...new Set(rawTravel.claimedBucket.filter((id) => validBucketIds.has(id)))]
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

export function saveState(state) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const { ui: _ignoredUi, ...persistable } = state;
      const encoded = JSON.stringify(persistable);
      window.localStorage.setItem(STORAGE_KEY, encoded);
      const code = typeof state.roomCode === 'string' ? state.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
      if (code.length >= 4) {
        window.localStorage.setItem(`second_home_room_${code}`, encoded);
      }
    }
  } catch {
    // Ignore quota or sandboxed iframe storage errors
  }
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
      fresh.avatars = JSON.parse(JSON.stringify(prevState.avatars));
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
   Co-Op Durable State Sync Extraction & Merging
   ========================================================================== */

export function extractSyncSnapshot(state) {
  return {
    lighting: state.lighting,
    coins: state.coins,
    materials: { ...state.materials },
    activeRoomId: state.activeRoomId,
    unlockedRooms: [...state.unlockedRooms],
    travel: state.travel ? JSON.parse(JSON.stringify(state.travel)) : {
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
    coupleRank: state.coupleRank ? JSON.parse(JSON.stringify(state.coupleRank)) : { xp: 0, claimedLevels: [] },
    favoriteGames: Array.isArray(state.favoriteGames) ? [...state.favoriteGames] : [],
    roomStyles: JSON.parse(JSON.stringify(state.roomStyles)),
    ownedWalls: [...state.ownedWalls],
    ownedFloors: [...state.ownedFloors],
    ownedSkies: [...state.ownedSkies],
    spots: JSON.parse(JSON.stringify(state.spots)),
    activeSceneSpotId: state.activeSceneSpotId,
    dreamJar: JSON.parse(JSON.stringify(state.dreamJar)),
    avatars: JSON.parse(JSON.stringify(state.avatars)),
    ownedCloset: [...state.ownedCloset],
    roleNames: {
      you: state.playerName || '',
      her: state.partnerName || '',
    },
    moods: JSON.parse(JSON.stringify(state.moods || { you: { id: 'cozy', note: '', updatedAt: 0 }, her: { id: 'cozy', note: '', updatedAt: 0 } })),
    questionJar: JSON.parse(JSON.stringify(state.questionJar || {})),
    calendar: JSON.parse(JSON.stringify(state.calendar || {})),
    spinnerWheel: JSON.parse(JSON.stringify(state.spinnerWheel || {})),
    spinner: JSON.parse(JSON.stringify(state.spinner || {})),
    arcadeMeta: JSON.parse(JSON.stringify(state.arcadeMeta || {})),
    cozyDays: state.cozyDays || 1,
    pets: JSON.parse(JSON.stringify(state.pets)),
    activePetId: state.pets?.activeId || state.activePetId,
    ownedPets: [...(state.pets?.owned || state.ownedPets)],
    petNames: { ...(state.pets?.names || state.petNames) },
    petAccessories: { ...(state.pets?.accessories || state.petAccessories) },
    ownedPetAccessories: [...state.ownedPetAccessories],
    petCare: { ...state.petCare },
    jukebox: JSON.parse(JSON.stringify(state.jukebox)),
    ownedTracks: [...(state.jukebox?.unlockedTracks || state.ownedTracks)],
    activeTrackId: state.jukebox?.activeTrackId || state.activeTrackId,
    vouchers: JSON.parse(JSON.stringify(state.vouchers)),
    ownedPlushies: [...state.ownedPlushies],
    counterGift: state.counterGift ? JSON.parse(JSON.stringify(state.counterGift)) : null,
    partnerTrace: { ...state.partnerTrace },
    scrapbook: JSON.parse(JSON.stringify(state.scrapbook)),
  };
}

function mergeArcadeMeta(localMeta, incomingMeta) {
  const local = localMeta || {};
  const incoming = incomingMeta || {};
  const stars = { ...(local.stars || {}) };
  if (incoming.stars && typeof incoming.stars === 'object') {
    for (const [k, v] of Object.entries(incoming.stars)) {
      if (Number.isFinite(v)) {
        stars[k] = Math.max(stars[k] || 0, Math.min(3, Math.floor(v)));
      }
    }
  }
  const bestScores = { ...(local.bestScores || {}) };
  if (incoming.bestScores && typeof incoming.bestScores === 'object') {
    for (const [k, v] of Object.entries(incoming.bestScores)) {
      if (Number.isFinite(v)) {
        bestScores[k] = Math.max(bestScores[k] || 0, Math.floor(v));
      }
    }
  }
  const pondLog = [...new Set([...(Array.isArray(local.pondLog) ? local.pondLog : []), ...(Array.isArray(incoming.pondLog) ? incoming.pondLog : [])])];
  const latteStamps = [...new Set([...(Array.isArray(local.latteStamps) ? local.latteStamps : []), ...(Array.isArray(incoming.latteStamps) ? incoming.latteStamps : [])])];
  const claimedStarMilestones = [...new Set([
    ...(Array.isArray(local.claimedStarMilestones) ? local.claimedStarMilestones : []),
    ...(Array.isArray(incoming.claimedStarMilestones) ? incoming.claimedStarMilestones : []),
  ])];

  return {
    ...local,
    stars,
    bestScores,
    harmonyPoints: Math.max(local.harmonyPoints || 0, incoming.harmonyPoints || 0),
    pondLog,
    latteStamps,
    claimedStarMilestones,
    crumbStamps: Math.max(local.crumbStamps || 0, incoming.crumbStamps || 0),
    dailyQuests: local.dailyQuests || incoming.dailyQuests,
    cozyDays: Math.max(local.cozyDays || 1, incoming.cozyDays || 1),
    lastVisitDay: local.lastVisitDay || incoming.lastVisitDay || '',
    restedBonusGames: local.restedBonusGames ?? 0,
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
  const keepUi = state.ui;
  const keepChat = state.chatLog;
  const keepDemoIdx = state.demoScenarioIndex;
  const mergedArcadeMeta = incoming.arcadeMeta
    ? mergeArcadeMeta(state.arcadeMeta, incoming.arcadeMeta)
    : state.arcadeMeta;

  const merged = sanitizeLoadedState({
    ...state,
    ...incoming,
    travel: incoming.travel && typeof incoming.travel === 'object'
      ? (() => {
          const prevT = state.travel || {};
          const nextT = incoming.travel;
          const prevUpd = Number(prevT.updatedAt || 0);
          const nextUpd = Number(nextT.updatedAt || 0);
          const useIncomingTrip = nextUpd > prevUpd || (nextUpd === prevUpd && Number(nextT.expiresAt || 0) >= Number(prevT.expiresAt || 0));
          const mergedVisits = { ...(prevT.visits && typeof prevT.visits === 'object' ? prevT.visits : {}) };
          if (nextT.visits && typeof nextT.visits === 'object') {
            for (const [k, v] of Object.entries(nextT.visits)) {
              if (Number.isFinite(v)) mergedVisits[k] = Math.max(Number(mergedVisits[k] || 0), Math.floor(v));
            }
          }
          return {
            ...(useIncomingTrip ? prevT : nextT),
            ...(useIncomingTrip ? nextT : prevT),
            stamps: [...new Set([
              ...(Array.isArray(prevT.stamps) ? prevT.stamps : []),
              ...(Array.isArray(nextT.stamps) ? nextT.stamps : []),
            ])],
            claimedBucket: [...new Set([
              ...(Array.isArray(prevT.claimedBucket) ? prevT.claimedBucket : []),
              ...(Array.isArray(nextT.claimedBucket) ? nextT.claimedBucket : []),
            ])],
            claimedCitySets: [...new Set([
              ...(Array.isArray(prevT.claimedCitySets) ? prevT.claimedCitySets : []),
              ...(Array.isArray(nextT.claimedCitySets) ? nextT.claimedCitySets : []),
            ])],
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
      ? [...new Set(incoming.favoriteGames.filter((id) => typeof id === 'string' && id.trim().length > 0))].slice(0, 12)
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
  return state.unlockedRooms.includes(roomId);
}

export function getEffectiveRoomStyle(state, roomId = state.activeRoomId) {
  const room = getRoomConfig(roomId);
  const base = state.roomStyles?.[room.id] || {
    wallId: room.defaultWallId,
    floorId: room.defaultFloorId,
    skyId: room.defaultSkyId,
  };
  const prev = state.ui?.preview;
  if (!prev) return base;
  if (prev.type === 'wall' && (!prev.roomId || prev.roomId === room.id)) {
    return { ...base, wallId: prev.itemId };
  }
  if (prev.type === 'floor' && (!prev.roomId || prev.roomId === room.id)) {
    return { ...base, floorId: prev.itemId };
  }
  if (prev.type === 'sky' && (!prev.roomId || prev.roomId === room.id)) {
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
  const isAlreadyUnlocked = unlocked >= jar.targetTier;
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

  if (nextGoal.kind === 'room') {
    const room = getRoomConfig(nextGoal.roomId);
    const coinCost = room.unlockCoins || 280;
    const youCoins = Math.min(coinCost, jar.youCoins || 0);
    const herCoins = Math.min(Math.max(0, coinCost - youCoins), jar.herCoins || 0);
    const totalCoins = Math.min(coinCost, youCoins + herCoins);
    const coinsRemaining = Math.max(0, coinCost - totalCoins);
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
      youPercent: coinCost > 0 ? Math.min(100, (youCoins / coinCost) * 100) : 0,
      herPercent: coinCost > 0 ? Math.min(100, (herCoins / coinCost) * 100) : 0,
      materials: [],
      allMaterialsInJar: true,
      allMaterialsAvailable: true,
      isReadyToBuild: coinsRemaining === 0,
    };
  }

  const activeSpot = getSpotConfig(nextGoal.spotId);
  const tierCfg = getSpotTierConfig(activeSpot.id, nextGoal.targetTier);
  const coinCost = tierCfg.cost.coins;
  const youCoins = Math.min(coinCost, jar.youCoins || 0);
  const herCoins = Math.min(Math.max(0, coinCost - youCoins), jar.herCoins || 0);
  const totalCoins = Math.min(coinCost, youCoins + herCoins);
  const coinsRemaining = Math.max(0, coinCost - totalCoins);

  const youPercent = coinCost > 0 ? Math.min(100, (youCoins / coinCost) * 100) : 0;
  const herPercent = coinCost > 0 ? Math.min(100 - youPercent, (herCoins / coinCost) * 100) : 0;

  const materials = [];
  for (const key of ['berries', 'yarn', 'oak']) {
    const needed = tierCfg.cost[key] || 0;
    if (needed > 0) {
      const inJar = Math.min(needed, jar.materialsAdded?.[key] || 0);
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
    youCoins: carriedYou,
    herCoins: carriedHer,
    materialsAdded: { berries: 0, yarn: 0, oak: 0 },
  };
}

export function pinRoomToDreamJar(state, roomId) {
  const room = getRoomConfig(roomId);
  const { carriedYou, carriedHer } = carryOverJarPool(state, room.unlockCoins || 280);
  state.dreamJar = {
    kind: 'room',
    roomId: room.id,
    spotId: room.spots[0]?.id || 'spot_window',
    targetTier: 1,
    youCoins: carriedYou,
    herCoins: carriedHer,
    materialsAdded: { berries: 0, yarn: 0, oak: 0 },
  };
}

export function unlockRoomNow(state, roomId, { free = false } = {}) {
  const room = getRoomConfig(roomId);
  if (!room || state.unlockedRooms.includes(room.id)) return null;

  const isPinned = state.dreamJar.kind === 'room' && state.dreamJar.roomId === room.id;
  const jarCoins = isPinned ? (state.dreamJar.youCoins || 0) + (state.dreamJar.herCoins || 0) : 0;
  const neededFromWallet = Math.max(0, (room.unlockCoins || 0) - jarCoins);

  if (!free) {
    if (state.coins < neededFromWallet) return null;
    state.coins -= neededFromWallet;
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
      state.dreamJar = {
        ...nextGoal,
        youCoins: 0,
        herCoins: 0,
        materialsAdded: { berries: 0, yarn: 0, oak: 0 },
      };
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

  return {
    room,
    spot: getSpotConfig(room.defaultSceneSpotId),
    tierCfg: { name: room.name, sceneTitle: `First Day in ${room.name}` },
    polaroid,
  };
}

export function applySpotUpgrade(state, spotId, targetTier, { free = false, captionPrefix = '' } = {}) {
  const spot = getSpotConfig(spotId);
  const breakdown = getUpgradeCostBreakdown(state, spotId, targetTier);

  if (!free) {
    if (!breakdown.canAfford) return null;
    state.coins = Math.max(0, state.coins - breakdown.coinsNeededFromWallet);
    for (const m of breakdown.matChecks) {
      state.materials[m.key] = Math.max(0, state.materials[m.key] - m.stillNeeded);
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
      state.dreamJar = {
        ...nextGoal,
        youCoins: 0,
        herCoins: 0,
        materialsAdded: { berries: 0, yarn: 0, oak: 0 },
      };
    } else {
      state.dreamJar = {
        kind: 'spot',
        roomId: null,
        spotId,
        targetTier,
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

  return { spot, tierCfg, polaroid };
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
    state.travel = { activeDestId: null, expiresAt: 0, startedAt: 0, startedBy: 'you', stamps: [], tripCount: 0, visits: {}, claimedBucket: [], photoCount: 0, updatedAt: Date.now() };
  }
  state.travel.activeDestId = null;
  state.travel.expiresAt = 0;
  state.travel.startedAt = 0;
  state.travel.updatedAt = Date.now();
  return prev;
}

export function countOwnedDestinationSouvenirs(state) {
  let count = 0;
  for (const d of TRAVEL_DESTINATIONS) {
    for (const it of getDestinationExclusives(d.id)) {
      if (it.kind === 'closet' && state?.ownedCloset?.includes(it.id)) count += 1;
      else if (it.kind === 'petAcc' && state?.ownedPetAccessories?.includes(it.id)) count += 1;
      else if (it.kind === 'wall' && state?.ownedWalls?.includes(it.id)) count += 1;
      else if (it.kind === 'floor' && state?.ownedFloors?.includes(it.id)) count += 1;
      else if (it.kind === 'sky' && state?.ownedSkies?.includes(it.id)) count += 1;
    }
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

export function getCitySetStatus(state, destId) {
  const items = getDestinationExclusives(destId);
  let owned = 0;
  for (const it of items) {
    if (it.kind === 'closet' && state?.ownedCloset?.includes(it.id)) owned += 1;
    else if (it.kind === 'petAcc' && state?.ownedPetAccessories?.includes(it.id)) owned += 1;
    else if (it.kind === 'wall' && state?.ownedWalls?.includes(it.id)) owned += 1;
    else if (it.kind === 'floor' && state?.ownedFloors?.includes(it.id)) owned += 1;
    else if (it.kind === 'sky' && state?.ownedSkies?.includes(it.id)) owned += 1;
  }
  const claimed = Array.isArray(state?.travel?.claimedCitySets) && state.travel.claimedCitySets.includes(destId);
  const complete = items.length > 0 && owned >= Math.min(3, items.length);
  return { owned, total: items.length, needed: Math.min(3, items.length), complete, claimed, rewardCoins: 50 };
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
  state.coins = Math.max(0, Number(state.coins || 0) + status.rewardCoins);
  addCoupleXp(state, 40);
  return { ok: true, destination: dest, coins: status.rewardCoins };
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

export function addCoupleXp(state, amount) {
  if (!state) return null;
  if (!state.coupleRank || typeof state.coupleRank !== 'object') {
    state.coupleRank = { xp: 0, claimedLevels: [] };
  }
  const prevInfo = getCoupleRankInfo(state);
  const gain = Math.max(0, Math.round(Number(amount) || 0));
  state.coupleRank.xp = Math.max(0, Number(state.coupleRank.xp || 0) + gain);
  const nextInfo = getCoupleRankInfo(state);
  return { gained: gain, leveledUp: nextInfo.level > prevInfo.level, rank: nextInfo };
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
  const rewardCoins = Number(bucket.coins || 25);
  state.coins = Math.max(0, Number(state.coins || 0) + rewardCoins);
  return { ok: true, bucket, coins: rewardCoins };
}

export function canBuyItemHere(state, item) {
  if (!item || !item.destinationId) return { allowed: true };
  const active = getActiveDestination(state);
  if (active && active.id === item.destinationId) return { allowed: true, destination: active };
  return { allowed: false, destination: getDestinationConfig(item.destinationId) };
}
