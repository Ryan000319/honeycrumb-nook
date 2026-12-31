// Honeycrumb Nook: Unified Room Layout, Collision, Props & Seats Single Source of Truth
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

export const AVATAR_FOOT_PAD = { x: 14, top: 6, bot: 10 };

export const ROOM_LAYOUTS = {
  living: {
    id: 'living',
    backdrop: {
      href: './assets/rooms/bg-living.webp',
      x: -320,
      y: -126,
      w: 1040,
      h: 585,
      floorFill: '#CFA06E',
    },
    tvScreenRect: { x: 84, y: 32, w: 232, h: 135 },
    walkBounds: { minX: 36, maxX: 364, minY: 306, maxY: 432 },
    wallColliders: [
      {
        id: 'living_console',
        type: 'rect',
        x1: 16,
        y1: 220,
        x2: 384,
        y2: 302,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'living_sofa_base',
        layer: 'base',
        spotId: 'living_sofa',
        sprite: './assets/furniture/living-sofa-base.webp',
        x: 112,
        y: 332,
        w: 176,
        h: 64,
        hitBoxes: [
          {
            id: 'living_popcorn',
            x: 112,
            y: 340,
            w: 32,
            h: 32,
            action: 'furniture-game',
            gameId: 'candySwap',
            propId: 'living_popcorn',
            label: 'Popcorn Bowl: Play Sugarplum Candy Swap',
          },
          {
            id: 'living_wordle',
            x: 256,
            y: 340,
            w: 32,
            h: 32,
            action: 'furniture-game',
            gameId: 'cozyWordle',
            propId: 'living_wordle',
            label: 'Wordle Magazine: Play Cozy Wordle',
          },
          {
            id: 'living_sofa_seat',
            x: 144,
            y: 336,
            w: 112,
            h: 38,
            action: 'sit-seat',
            seatId: 'seat_living_sofa',
            label: 'Cuddle Together on Cinema Sofa',
          },
        ],
      },
      {
        id: 'living_sofa_back',
        layer: 'depth',
        spotId: 'living_sofa',
        sprite: './assets/furniture/living-sofa-back.webp',
        x: 112,
        y: 348,
        w: 176,
        h: 64,
        depthY: 398,
        footprint: { type: 'rect', x1: 114, y1: 336, x2: 286, y2: 406 },
        hitBox: { x: 114, y: 348, w: 172, h: 58 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_living_sofa',
          label: 'Cuddle Together on Cinema Sofa',
        },
      },
      {
        id: 'living_hifi_jukebox',
        layer: 'depth',
        sprite: './assets/furniture/living-hifi-jukebox.webp',
        x: 12,
        y: 312,
        w: 66,
        h: 58,
        depthY: 368,
        footprint: { type: 'rect', x1: 14, y1: 336, x2: 76, y2: 368 },
        hitBox: { x: 12, y: 312, w: 66, h: 58 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Hi-Fi Turntable',
        },
      },
      {
        id: 'living_chess_table',
        layer: 'depth',
        sprite: './assets/furniture/living-chess-table.webp',
        x: 312,
        y: 334,
        w: 78,
        h: 70,
        depthY: 400,
        footprint: { type: 'rect', x1: 316, y1: 356, x2: 386, y2: 400 },
        hitBox: { x: 312, y: 334, w: 78, h: 70 },
        action: {
          type: 'furniture-game',
          gameId: 'cozyChess',
          propId: 'living_chess',
          label: 'Wooden Chess Table: Play Cozy Chess',
        },
      },
      {
        id: 'living_pet_pouf',
        layer: 'depth',
        sprite: './assets/furniture/living-pet-pouf.webp',
        x: 24,
        y: 384,
        w: 56,
        h: 36,
        depthY: 418,
        footprint: { type: 'rect', x1: 26, y1: 392, x2: 78, y2: 418 },
        hitBox: { x: 24, y: 384, w: 56, h: 36 },
        action: {
          type: 'furniture-game',
          gameId: 'cloudHop',
          propId: 'living_cushion',
          label: 'Plush Floor Pouf: Play Cloud Cushion Hop',
        },
      },
    ],
    seats: {
      seat_living_sofa: {
        id: 'seat_living_sofa',
        label: 'Cinema Sectional Sofa',
        roomId: 'living',
        depthY: 382,
        scale: 0.60,
        activityPose: 'watch_tv',
        approach: { x: 200, y: 424 },
        slots: [
          { x: 174, y: 388, facing: 1 },
          { x: 226, y: 388, facing: -1 },
        ],
      },
    },
  },

  bakery: {
    id: 'bakery',
    backdrop: {
      href: './assets/rooms/bg-bakery.webp',
      x: -280,
      y: -76,
      w: 960,
      h: 540,
      floorFill: '#D4A16A',
    },
    walkBounds: { minX: 38, maxX: 364, minY: 262, maxY: 426 },
    wallColliders: [
      {
        id: 'bakery_hearth',
        type: 'rect',
        x1: 264,
        y1: 230,
        x2: 390,
        y2: 264,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'bakery_counter',
        layer: 'depth',
        spotId: 'spot_counter',
        sprite: './assets/furniture/bakery-counter.webp',
        x: 14,
        y: 244,
        w: 150,
        h: 82,
        depthY: 322,
        footprint: { type: 'rect', x1: 18, y1: 278, x2: 162, y2: 322 },
        hitBox: { x: 14, y: 244, w: 150, h: 82 },
        action: {
          type: 'furniture-game',
          gameId: 'matchaPour',
          propId: 'bakery_kettle',
          label: 'Cafe Counter: Play Matcha Pour',
        },
      },
      {
        id: 'bakery_lounge',
        layer: 'depth',
        spotId: 'spot_lounge',
        sprite: './assets/furniture/bakery-lounge.webp',
        x: 196,
        y: 304,
        w: 124,
        h: 78,
        depthY: 374,
        footprint: { type: 'rect', x1: 200, y1: 324, x2: 316, y2: 374 },
        hitBox: { x: 196, y: 304, w: 124, h: 78 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_bakery_lounge',
          label: 'Sit Together on Cozy Cafe Lounge',
        },
      },
      {
        id: 'bakery_jukebox',
        layer: 'depth',
        sprite: './assets/furniture/bakery-jukebox.webp',
        x: 18,
        y: 328,
        w: 56,
        h: 90,
        depthY: 412,
        footprint: { type: 'rect', x1: 20, y1: 378, x2: 72, y2: 412 },
        hitBox: { x: 18, y: 328, w: 56, h: 90 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Vintage Bakery Jukebox',
        },
      },
      {
        id: 'bakery_chess_bistro',
        layer: 'depth',
        sprite: './assets/furniture/bakery-chess-bistro.webp',
        x: 326,
        y: 330,
        w: 62,
        h: 74,
        depthY: 398,
        footprint: { type: 'rect', x1: 332, y1: 366, x2: 384, y2: 398 },
        hitBox: { x: 326, y: 330, w: 62, h: 74 },
        action: {
          type: 'furniture-game',
          gameId: 'cozyChess',
          propId: 'bakery_chess_table',
          label: 'Bistro Chess Table: Play Cozy Chess',
        },
      },
    ],
    seats: {
      seat_bakery_lounge: {
        id: 'seat_bakery_lounge',
        label: 'Cozy Cafe Lounge',
        roomId: 'bakery',
        depthY: 376,
        scale: 0.59,
        approach: { x: 258, y: 398 },
        slots: [
          { x: 230, y: 344, facing: 1 },
          { x: 286, y: 344, facing: -1 },
        ],
      },
    },
  },

  kitchen: {
    id: 'kitchen',
    backdrop: {
      href: './assets/rooms/bg-kitchen.webp',
      x: -280,
      y: -88,
      w: 960,
      h: 540,
      floorFill: '#E5CCB0',
    },
    walkBounds: { minX: 38, maxX: 364, minY: 264, maxY: 426 },
    wallColliders: [
      {
        id: 'kitchen_back_counters',
        type: 'rect',
        x1: 0,
        y1: 230,
        x2: 400,
        y2: 264,
        pad: { x: 0, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'kitchen_island',
        layer: 'depth',
        spotId: 'kitchen_island',
        sprite: './assets/furniture/kitchen-island.webp',
        x: 68,
        y: 292,
        w: 150,
        h: 94,
        depthY: 378,
        footprint: { type: 'rect', x1: 72, y1: 324, x2: 214, y2: 378 },
        hitBox: { x: 68, y: 292, w: 150, h: 94 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_kitchen_island',
          label: 'Sit Together at Kitchen Island Stools',
        },
      },
      {
        id: 'kitchen_breakfast_table',
        layer: 'depth',
        sprite: './assets/furniture/kitchen-breakfast-table.webp',
        x: 262,
        y: 320,
        w: 118,
        h: 82,
        depthY: 394,
        footprint: { type: 'rect', x1: 266, y1: 350, x2: 376, y2: 394 },
        hitBox: { x: 262, y: 320, w: 118, h: 82 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_kitchen_table',
          label: 'Sit Together at Breakfast Table',
        },
      },
    ],
    seats: {
      seat_kitchen_island: {
        id: 'seat_kitchen_island',
        label: 'Kitchen Island Stools',
        roomId: 'kitchen',
        depthY: 380,
        scale: 0.58,
        approach: { x: 142, y: 402 },
        slots: [
          { x: 112, y: 346, facing: 1 },
          { x: 174, y: 346, facing: -1 },
        ],
      },
      seat_kitchen_table: {
        id: 'seat_kitchen_table',
        label: 'Breakfast Table',
        roomId: 'kitchen',
        depthY: 396,
        scale: 0.58,
        approach: { x: 320, y: 416 },
        slots: [
          { x: 288, y: 362, facing: 1 },
          { x: 352, y: 362, facing: -1 },
        ],
      },
    },
  },

  office: {
    id: 'office',
    backdrop: {
      href: './assets/rooms/bg-office.webp',
      x: -320,
      y: -126,
      w: 1040,
      h: 585,
      floorFill: '#E6CFAF',
    },
    walkBounds: { minX: 38, maxX: 364, minY: 278, maxY: 426 },
    wallColliders: [
      {
        id: 'office_desks_wall',
        type: 'rect',
        x1: 24,
        y1: 230,
        x2: 376,
        y2: 282,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'office_desks',
        layer: 'base',
        sprite: './assets/furniture/office-desks.webp',
        x: 28,
        y: 194,
        w: 344,
        h: 96,
        hitBox: { x: 28, y: 194, w: 344, h: 96 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_office_desks',
          label: 'Work Together at Couple Studio Desks',
        },
      },
      {
        id: 'office_bookcase',
        layer: 'depth',
        spotId: 'office_bookcase',
        sprite: './assets/furniture/office-bookcase.webp',
        x: 18,
        y: 302,
        w: 66,
        h: 98,
        depthY: 394,
        footprint: { type: 'rect', x1: 20, y1: 354, x2: 82, y2: 394 },
        hitBox: { x: 18, y: 302, w: 66, h: 98 },
        action: {
          type: 'furniture-game',
          gameId: 'tiles',
          propId: 'office_tiles',
          label: 'Studio Bookcase: Play Bakery 3-Tile Tray',
        },
      },
      {
        id: 'office_reading_nook',
        layer: 'depth',
        spotId: 'office_nook',
        sprite: './assets/furniture/office-reading-nook.webp',
        x: 236,
        y: 332,
        w: 146,
        h: 56,
        depthY: 384,
        footprint: { type: 'rect', x1: 240, y1: 348, x2: 378, y2: 384 },
        hitBox: { x: 236, y: 332, w: 146, h: 56 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_office_beanbag',
          label: 'Relax in Reading Beanbag Lounge',
        },
      },
    ],
    seats: {
      seat_office_beanbag: {
        id: 'seat_office_beanbag',
        label: 'Reading Beanbag Lounge',
        roomId: 'office',
        depthY: 386,
        scale: 0.58,
        approach: { x: 308, y: 408 },
        slots: [
          { x: 272, y: 356, facing: 1 },
          { x: 344, y: 356, facing: -1 },
        ],
      },
      seat_office_desks: {
        id: 'seat_office_desks',
        label: 'Couple Studio Desks',
        roomId: 'office',
        depthY: 272,
        scale: 0.56,
        activityPose: 'desk_type',
        roleSlot: { you: 0, her: 1 },
        approach: { x: 200, y: 298 },
        slots: [
          { x: 112, y: 256, facing: 1 },
          { x: 288, y: 256, facing: -1 },
        ],
      },
    },
  },

  garden: {
    id: 'garden',
    backdrop: {
      href: './assets/rooms/bg-garden.webp',
      x: -320,
      y: -124,
      w: 1040,
      h: 585,
      floorFill: '#DFC7A0',
    },
    walkBounds: { minX: 38, maxX: 364, minY: 266, maxY: 426 },
    wallColliders: [
      {
        id: 'garden_koi_pond',
        type: 'rect',
        x1: 248,
        y1: 244,
        x2: 392,
        y2: 314,
        pad: { x: 6, top: 0, bot: 8 },
      },
    ],
    props: [
      {
        id: 'garden_swing',
        layer: 'depth',
        spotId: 'patio_swing',
        sprite: './assets/furniture/garden-swing.webp',
        x: 42,
        y: 176,
        w: 126,
        h: 112,
        depthY: 282,
        footprint: { type: 'rect', x1: 46, y1: 246, x2: 164, y2: 282 },
        hitBox: { x: 42, y: 176, w: 126, h: 112 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_garden_swing',
          label: 'Sway Together on Garden Swing',
        },
      },
      {
        id: 'garden_gramophone',
        layer: 'depth',
        sprite: './assets/furniture/garden-gramophone.webp',
        x: 16,
        y: 312,
        w: 46,
        h: 86,
        depthY: 392,
        footprint: { type: 'rect', x1: 18, y1: 358, x2: 60, y2: 392 },
        hitBox: { x: 16, y: 312, w: 46, h: 86 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Garden Gramophone',
        },
      },
      {
        id: 'garden_picnic_table',
        layer: 'depth',
        spotId: 'patio_picnic',
        sprite: './assets/furniture/garden-picnic-table.webp',
        x: 74,
        y: 344,
        w: 164,
        h: 72,
        depthY: 410,
        footprint: { type: 'rect', x1: 78, y1: 364, x2: 234, y2: 410 },
        hitBox: { x: 74, y: 344, w: 164, h: 72 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_garden_picnic',
          label: 'Sit at Garden Tea Picnic',
        },
      },
      {
        id: 'garden_nursery_frame',
        layer: 'base',
        sprite: './assets/furniture/garden-nursery-frame.webp',
        x: 264,
        y: 348,
        w: 116,
        h: 62,
        footprint: { type: 'rect', x1: 264, y1: 352, x2: 380, y2: 410 },
        hitBox: { x: 264, y: 348, w: 116, h: 62 },
        action: {
          type: 'room-prop',
          propId: 'garden_nursery',
          label: 'Tend Flower Nursery Planter',
        },
      },
    ],
    seats: {
      seat_garden_swing: {
        id: 'seat_garden_swing',
        label: 'Garden Swing',
        roomId: 'garden',
        depthY: 284,
        scale: 0.56,
        approach: { x: 105, y: 304 },
        slots: [
          { x: 80, y: 248, facing: 1 },
          { x: 132, y: 248, facing: -1 },
        ],
      },
      seat_garden_picnic: {
        id: 'seat_garden_picnic',
        label: 'Garden Tea Picnic',
        roomId: 'garden',
        depthY: 412,
        scale: 0.58,
        approach: { x: 156, y: 332 },
        slots: [
          { x: 104, y: 380, facing: 1 },
          { x: 206, y: 380, facing: -1 },
        ],
      },
    },
  },

  loft: {
    id: 'loft',
    backdrop: {
      href: './assets/rooms/bg-loft.webp',
      x: -320,
      y: -132,
      w: 1040,
      h: 585,
      floorFill: '#D4B48E',
    },
    walkBounds: { minX: 38, maxX: 364, minY: 268, maxY: 426 },
    wallColliders: [
      {
        id: 'loft_vinyl_wall',
        type: 'rect',
        x1: 282,
        y1: 256,
        x2: 384,
        y2: 300,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'loft_vinyl_console',
        layer: 'base',
        spotId: 'loft_vinyl',
        sprite: './assets/furniture/loft-vinyl-console.webp',
        x: 286,
        y: 224,
        w: 92,
        h: 74,
        hitBox: { x: 286, y: 224, w: 92, h: 74 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Loft Vinyl Turntable',
        },
      },
      {
        id: 'loft_cloud_bed',
        layer: 'depth',
        spotId: 'loft_bed',
        sprite: './assets/furniture/loft-cloud-bed.webp',
        x: 128,
        y: 326,
        w: 204,
        h: 82,
        depthY: 402,
        footprint: { type: 'rect', x1: 132, y1: 348, x2: 328, y2: 402 },
        hitBox: { x: 128, y: 326, w: 204, h: 82 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_loft_bed',
          label: 'Cuddle on Cloud Bed',
        },
      },
    ],
    seats: {
      seat_loft_bed: {
        id: 'seat_loft_bed',
        label: 'Cloud Bed',
        roomId: 'loft',
        depthY: 404,
        scale: 0.59,
        activityPose: 'cuddle_lean',
        approach: { x: 230, y: 420 },
        slots: [
          { x: 196, y: 374, facing: 1 },
          { x: 264, y: 374, facing: -1 },
        ],
      },
      seat_loft_window: {
        id: 'seat_loft_window',
        label: 'Skylight Sill',
        roomId: 'loft',
        depthY: 194,
        scale: 0.54,
        approach: { x: 200, y: 278 },
        slots: [
          { x: 170, y: 190, facing: 1 },
          { x: 230, y: 190, facing: -1 },
        ],
      },
    },
  },

  bath: {
    id: 'bath',
    backdrop: {
      href: './assets/rooms/bg-bath.webp',
      x: -280,
      y: -88,
      w: 960,
      h: 540,
      floorFill: '#E6D8C2',
    },
    walkBounds: { minX: 38, maxX: 364, minY: 262, maxY: 426 },
    wallColliders: [
      {
        id: 'bath_vanity',
        type: 'rect',
        x1: 20,
        y1: 230,
        x2: 176,
        y2: 264,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'bath_tub_back',
        layer: 'base',
        spotId: 'bath_tub',
        sprite: './assets/furniture/bath-tub.webp',
        x: 162,
        y: 276,
        w: 176,
        h: 112,
        clipSplitY: 328,
        clipPart: 'top',
      },
      {
        id: 'bath_tub_front',
        layer: 'depth',
        spotId: 'bath_tub',
        sprite: './assets/furniture/bath-tub.webp',
        x: 162,
        y: 276,
        w: 176,
        h: 112,
        clipSplitY: 328,
        clipPart: 'bottom',
        depthY: 384,
        footprint: { type: 'rect', x1: 168, y1: 318, x2: 332, y2: 384 },
        hitBox: { x: 162, y: 276, w: 176, h: 112 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_bath_tub',
          label: 'Soak Together in Hinoki Tub',
        },
      },
      {
        id: 'bath_towel_ladder',
        layer: 'depth',
        sprite: './assets/furniture/bath-towel-ladder.webp',
        x: 20,
        y: 292,
        w: 54,
        h: 106,
        depthY: 392,
        footprint: { type: 'rect', x1: 24, y1: 356, x2: 72, y2: 392 },
        hitBox: { x: 20, y: 292, w: 54, h: 106 },
        action: {
          type: 'furniture-game',
          gameId: 'bobaPop',
          propId: 'bath_boba',
          label: 'Towel Ladder & Fizz Jar: Play Boba Pearl Pop',
        },
      },
    ],
    seats: {
      seat_bath_tub: {
        id: 'seat_bath_tub',
        label: 'Hinoki Soaking Tub',
        roomId: 'bath',
        depthY: 366,
        scale: 0.56,
        activityPose: 'bath_soak',
        approach: { x: 250, y: 408 },
        slots: [
          { x: 218, y: 344, facing: 1 },
          { x: 282, y: 344, facing: -1 },
        ],
      },
      seat_bath_bench: {
        id: 'seat_bath_bench',
        label: 'Cedar Dressing Bench',
        roomId: 'bath',
        depthY: 254,
        scale: 0.54,
        approach: { x: 256, y: 276 },
        slots: [
          { x: 226, y: 236, facing: 1 },
          { x: 286, y: 236, facing: -1 },
        ],
      },
    },
  },
};

function resolveSpotTier(stateOrTiers, spotId) {
  if (!spotId) return 0;
  if (stateOrTiers == null) return 1;
  const raw =
    stateOrTiers?.spots?.[spotId]?.activeTier ??
    stateOrTiers?.spots?.[spotId]?.tier ??
    stateOrTiers?.[spotId];
  return Number.isFinite(Number(raw)) ? Number(raw) : 0;
}

function isTierActive(entry, stateOrTiers) {
  if (!entry) return false;
  const hasMin = Number.isFinite(entry.minTier);
  const hasMax = Number.isFinite(entry.maxTier);
  if (!hasMin && !hasMax) return true;
  if (!entry.spotId) return true;
  const tier = resolveSpotTier(stateOrTiers, entry.spotId);
  if (hasMin && tier < entry.minTier) return false;
  if (hasMax && tier > entry.maxTier) return false;
  return true;
}

function inflateRect(rect, pad, meta = {}) {
  const px = Number.isFinite(pad?.x) ? pad.x : AVATAR_FOOT_PAD.x;
  const pTop = Number.isFinite(pad?.top) ? pad.top : AVATAR_FOOT_PAD.top;
  const pBot = Number.isFinite(pad?.bot) ? pad.bot : AVATAR_FOOT_PAD.bot;
  const out = {
    type: 'rect',
    x1: rect.x1 - px,
    y1: rect.y1 - pTop,
    x2: rect.x2 + px,
    y2: rect.y2 + pBot,
    id: meta.id || rect.id || 'obstacle',
  };
  if (meta.spotId != null) out.spotId = meta.spotId;
  if (Number.isFinite(meta.minTier)) out.minTier = meta.minTier;
  if (Number.isFinite(meta.maxTier)) out.maxTier = meta.maxTier;
  return out;
}

export function getRoomLayout(roomId) {
  return ROOM_LAYOUTS[roomId] || null;
}

export function getRoomWalkBounds(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  return layout?.walkBounds ? { ...layout.walkBounds } : null;
}

export function getRoomObstacles(roomId, stateOrTiers = null) {
  const layout = ROOM_LAYOUTS[roomId];
  if (!layout) return [];
  const obstacles = [];

  if (Array.isArray(layout.wallColliders)) {
    for (const col of layout.wallColliders) {
      if (!col || col.type !== 'rect') continue;
      if (!isTierActive(col, stateOrTiers)) continue;
      obstacles.push(
        inflateRect(col, col.pad || AVATAR_FOOT_PAD, {
          id: col.id,
          spotId: col.spotId,
          minTier: col.minTier,
          maxTier: col.maxTier,
        }),
      );
    }
  }

  if (Array.isArray(layout.props)) {
    for (const prop of layout.props) {
      if (!prop || !prop.footprint || prop.footprint.type !== 'rect') continue;
      const tierSource = {
        spotId: prop.footprint.spotId ?? prop.spotId,
        minTier: prop.footprint.minTier ?? prop.minTier,
        maxTier: prop.footprint.maxTier ?? prop.maxTier,
      };
      if (!isTierActive(tierSource, stateOrTiers)) continue;
      obstacles.push(
        inflateRect(prop.footprint, prop.pad || prop.footprint.pad || AVATAR_FOOT_PAD, {
          id: prop.id,
          spotId: tierSource.spotId,
          minTier: tierSource.minTier,
          maxTier: tierSource.maxTier,
        }),
      );
    }
  }

  return obstacles;
}

export function getRoomSeatsFromLayout(roomId, stateOrTiers = null) {
  const layout = ROOM_LAYOUTS[roomId];
  if (!layout || !layout.seats) return null;
  const out = {};
  for (const [seatId, seat] of Object.entries(layout.seats)) {
    if (!isTierActive(seat, stateOrTiers)) continue;
    const cloned = {
      ...seat,
      approach: seat.approach ? { ...seat.approach } : null,
      slots: Array.isArray(seat.slots) ? seat.slots.map((slot) => ({ ...slot })) : [],
    };
    if (seat.roleSlot) {
      cloned.roleSlot = { ...seat.roleSlot };
    }
    out[seatId] = cloned;
  }
  return out;
}

export function getLivingTvScreenRectFromLayout() {
  const rect = ROOM_LAYOUTS.living?.tvScreenRect || { x: 84, y: 32, w: 232, h: 135 };
  return { x: rect.x, y: rect.y, w: rect.w, h: rect.h };
}

export function getPreStagePropsForRoom(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  if (!layout || !Array.isArray(layout.props)) return [];
  return layout.props.filter((prop) => prop.layer === 'base');
}

export function getDepthPropsForRoom(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  if (!layout || !Array.isArray(layout.props)) return [];
  return layout.props.filter((prop) => prop.layer === 'depth');
}

export function validateRoomLayouts() {
  const issues = [];
  const expectedRooms = ['living', 'bakery', 'kitchen', 'office', 'garden', 'loft', 'bath'];

  for (const roomId of expectedRooms) {
    const layout = ROOM_LAYOUTS[roomId];
    if (!layout) {
      issues.push(`Missing layout for room: ${roomId}`);
      continue;
    }

    const bounds = layout.walkBounds;
    if (
      !bounds ||
      !Number.isFinite(bounds.minX) ||
      !Number.isFinite(bounds.maxX) ||
      !Number.isFinite(bounds.minY) ||
      !Number.isFinite(bounds.maxY) ||
      bounds.minX >= bounds.maxX ||
      bounds.minY >= bounds.maxY
    ) {
      issues.push(`${roomId}: invalid walkBounds`);
      continue;
    }

    const obstacles = getRoomObstacles(roomId);
    const propsById = new Map();
    for (const prop of layout.props || []) {
      propsById.set(prop.id, prop);
      if (prop.layer === 'depth' && !Number.isFinite(prop.depthY)) {
        issues.push(`${roomId}.${prop.id}: depth prop missing numeric depthY`);
      }
    }

    const seats = layout.seats || {};
    for (const [seatId, seat] of Object.entries(seats)) {
      const app = seat.approach;
      if (!app || !Number.isFinite(app.x) || !Number.isFinite(app.y)) {
        issues.push(`${roomId}.${seatId}: missing approach point`);
        continue;
      }
      if (app.x < bounds.minX || app.x > bounds.maxX || app.y < bounds.minY || app.y > bounds.maxY) {
        issues.push(`${roomId}.${seatId}: approach (${app.x}, ${app.y}) outside walkBounds`);
      }
      for (const obs of obstacles) {
        if (obs.type === 'rect') {
          if (app.x > obs.x1 - 2 && app.x < obs.x2 + 2 && app.y > obs.y1 - 2 && app.y < obs.y2 + 2) {
            issues.push(
              `${roomId}.${seatId}: approach (${app.x}, ${app.y}) overlaps padded obstacle ${obs.id} [${obs.x1},${obs.y1},${obs.x2},${obs.y2}]`,
            );
          }
        }
      }
      if (!Array.isArray(seat.slots) || seat.slots.length < 2) {
        issues.push(`${roomId}.${seatId}: must define at least 2 seat slots`);
      } else {
        const s0 = seat.slots[0];
        const s1 = seat.slots[1];
        if (Math.hypot(s1.x - s0.x, s1.y - s0.y) < 24) {
          issues.push(`${roomId}.${seatId}: seat slots are too close together`);
        }
      }
    }

    // Recessed seat depthY invariants
    if (roomId === 'living') {
      const sofaBase = propsById.get('living_sofa_base');
      const sofaBack = propsById.get('living_sofa_back');
      const sofaSeat = seats.seat_living_sofa;
      if (!sofaBase || sofaBase.layer !== 'base') {
        issues.push('living: living_sofa_base must be on base layer');
      }
      if (!sofaBack || !sofaSeat || !(sofaSeat.depthY < sofaBack.depthY)) {
        issues.push('living: seat_living_sofa.depthY must be strictly less than living_sofa_back.depthY');
      }
      const tv = getLivingTvScreenRectFromLayout();
      if (tv.x !== 84 || tv.y !== 32 || tv.w !== 232 || tv.h !== 135) {
        issues.push('living: tvScreenRect mismatch');
      }
    }

    if (roomId === 'bath') {
      const tubBack = propsById.get('bath_tub_back');
      const tubFront = propsById.get('bath_tub_front');
      const tubSeat = seats.seat_bath_tub;
      if (!tubBack || tubBack.layer !== 'base') {
        issues.push('bath: bath_tub_back must be on base layer');
      }
      if (!tubFront || !tubSeat || !(tubSeat.depthY < tubFront.depthY)) {
        issues.push('bath: seat_bath_tub.depthY must be strictly less than bath_tub_front.depthY');
      }
      if (!tubBack || !tubFront || tubBack.clipSplitY !== tubFront.clipSplitY) {
        issues.push('bath: bath_tub_back and bath_tub_front must share clipSplitY');
      }
    }
  }

  return { ok: issues.length === 0, issues };
}
