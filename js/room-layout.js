// Honeycrumb Nook: Unified Room Layout, Collision, Props & Seats Single Source of Truth
// v24 Dynamic Modular Room Layout schema (5-Layer Room Engine):
//   Layer 0 sky behind `shell.windowCutouts`, Layer 1 empty shell + live wall/floor,
//   Layer 2 `wallSpots` (14 back-wall upgradeable spots), Layer 3 light,
//   Layer 4 `props` (11 foreground upgradeable spots + 10 fixed accent props) + actors.
// All coordinates live in the 400x440 room viewBox. Avatars stand ~68-74px tall.
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.

import { DECOR_SPOTS } from './catalog.js';

export const AVATAR_FOOT_PAD = { x: 14, top: 6, bot: 10 };

// Full-bleed world coverage for ultrawide 1920x1080 and tall 393x852 viewports.
export const ROOM_WORLD_BLEED = { x: -440, y: -300, w: 1280, h: 1140 };

// Coop pathfinding grid size (mirrors findWalkPath in js/coop.js).
const WALK_GRID_CELL = 8;

export const ROOM_LAYOUTS = {
  living: {
    id: 'living',
    backdrop: {
      x: -320,
      y: -126,
      w: 1040,
      h: 585,
      floorFill: '#CFA06E',
    },
    shell: {
      horizonY: 250,
      ceilingY: 24,
      defaultWallId: 'wall_cottage_brick',
      defaultFloorId: 'floor_warm_oak',
      defaultSkyId: 'sky_meadow',
      floorFill: '#CFA06E',
      isOutdoor: false,
      windowCutouts: [
        { id: 'left_win', type: 'rect', x: 16, y: 58, w: 56, h: 110, spotId: null, fxKey: 'windowOpen' },
      ],
    },
    // IMMUTABLE: TV portal iframe aligns to this rect via getScreenCTM().
    tvScreenRect: { x: 84, y: 32, w: 232, h: 135 },
    walkBounds: { minX: 36, maxX: 364, minY: 262, maxY: 432 },
    wideWalkBounds: { minX: -175, maxX: 575, minY: 262, maxY: 432 },
    wallSpots: [
      {
        id: 'living_tv',
        spotId: 'living_tv',
        layer: 'wall',
        renderMode: 'svg',
        x: 82,
        y: 28,
        w: 236,
        h: 222,
        aperture: { x: 84, y: 32, w: 232, h: 135 },
        apertureImmutable: true,
        fxKeys: ['drawerOpen'],
      },
      {
        id: 'living_fireplace',
        spotId: 'living_fireplace',
        layer: 'wall',
        renderMode: 'svg',
        x: 320,
        y: 144,
        w: 68,
        h: 106,
        fxKeys: [],
        stateKeys: ['house.living.fireplaceOn'],
      },
    ],
    interactiveFx: [
      { fxKey: 'windowOpen', defaultValue: false, spotId: null, cutoutId: 'left_win', label: 'Slide Open Sunny Window' },
      { fxKey: 'curtainsOpen', defaultValue: true, spotId: null, cutoutId: 'left_win', label: 'Part Linen Drapes' },
      { fxKey: 'drawerOpen', defaultValue: false, spotId: 'living_tv', label: 'Open Credenza Drawer' },
      { fxKey: 'lampOn', defaultValue: true, spotId: null, label: 'Toggle Cinema Wall Sconce' },
      { fxKey: 'ceilingOn', defaultValue: true, spotId: null, label: 'Toggle Cinema Ceiling Pendants' },
      { fxKey: 'floorLampOn', defaultValue: true, spotId: null, label: 'Toggle Arched Brass Reading Lamp' },
      { fxKey: 'vinylCrateFlip', defaultValue: false, spotId: null, label: 'Flip Through Vinyl LP Crate' },
    ],
    wallColliders: [
      {
        id: 'living_tv_credenza',
        type: 'rect',
        x1: 82,
        y1: 244,
        x2: 318,
        y2: 258,
        pad: { x: 4, top: 0, bot: 4 },
      },
      {
        id: 'living_fireplace_hearth',
        type: 'rect',
        x1: 318,
        y1: 244,
        x2: 392,
        y2: 260,
        pad: { x: 4, top: 0, bot: 4 },
      },
    ],
    props: [
      {
        id: 'living_sofa_base',
        layer: 'base',
        kind: 'spot',
        part: 'base',
        spotId: 'living_sofa',
        renderMode: 'svg',
        x: 114,
        y: 336,
        w: 172,
        h: 48,
        hitBoxes: [
          {
            id: 'living_popcorn',
            x: 114,
            y: 342,
            w: 30,
            h: 30,
            action: 'furniture-game',
            gameId: 'candySwap',
            propId: 'living_popcorn',
            label: 'Popcorn Bowl: Play Sugarplum Candy Swap',
          },
          {
            id: 'living_wordle',
            x: 256,
            y: 342,
            w: 30,
            h: 30,
            action: 'furniture-game',
            gameId: 'cozyWordle',
            propId: 'living_wordle',
            label: 'Wordle Magazine: Play Cozy Wordle',
          },
          {
            id: 'living_sofa_seat',
            x: 146,
            y: 338,
            w: 108,
            h: 36,
            action: 'sit-seat',
            seatId: 'seat_living_sofa',
            label: 'Cuddle Together on Cinema Sofa',
          },
        ],
      },
      {
        id: 'living_sofa_back',
        layer: 'depth',
        kind: 'spot',
        part: 'back',
        spotId: 'living_sofa',
        renderMode: 'svg',
        x: 114,
        y: 348,
        w: 172,
        h: 52,
        depthY: 398,
        footprint: { type: 'rect', x1: 116, y1: 338, x2: 284, y2: 398 },
        hitBox: { x: 146, y: 348, w: 108, h: 52 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_living_sofa',
          label: 'Cuddle Together on Cinema Sofa',
        },
      },
      {
        id: 'living_hifi_jukebox',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 16,
        y: 314,
        w: 62,
        h: 56,
        depthY: 370,
        footprint: { type: 'rect', x1: 18, y1: 344, x2: 76, y2: 370 },
        hitBox: { x: 16, y: 314, w: 62, h: 56 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Hi-Fi Turntable',
        },
      },
      {
        id: 'living_chess_table',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 314,
        y: 336,
        w: 72,
        h: 62,
        depthY: 398,
        footprint: { type: 'rect', x1: 318, y1: 368, x2: 382, y2: 398 },
        hitBox: { x: 314, y: 336, w: 72, h: 62 },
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
        kind: 'accent',
        renderMode: 'svg',
        x: 28,
        y: 384,
        w: 50,
        h: 30,
        depthY: 414,
        footprint: { type: 'rect', x1: 30, y1: 398, x2: 76, y2: 414 },
        hitBox: { x: 28, y: 384, w: 50, h: 30 },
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
      seat_living_armchair: {
        id: 'seat_living_armchair',
        label: 'Caramel Wingback Armchair',
        roomId: 'living',
        depthY: 368,
        scale: 0.62,
        activityPose: 'sit',
        approach: { x: -76, y: 392 },
        slots: [
          { x: -116, y: 356, facing: 1 },
        ],
      },
    },
  },

  bakery: {
    id: 'bakery',
    backdrop: {
      x: -280,
      y: -76,
      w: 960,
      h: 540,
      floorFill: '#D4A16A',
    },
    shell: {
      horizonY: 250,
      ceilingY: 24,
      defaultWallId: 'wall_honey_plaster',
      defaultFloorId: 'floor_warm_oak',
      defaultSkyId: 'sky_meadow',
      floorFill: '#D4A16A',
      isOutdoor: false,
      windowCutouts: [
        { id: 'bay', type: 'arch', x: 120, y: 52, w: 160, h: 130, r: 80, spotId: 'spot_window', fxKey: 'windowOpen' },
        {
          id: 'wall_roundel',
          type: 'circle',
          cx: 66,
          cy: 92,
          r: 28,
          spotId: 'spot_wall',
          minTier: { spotId: 'spot_wall', tier: 3 },
        },
      ],
    },
    walkBounds: { minX: 38, maxX: 364, minY: 262, maxY: 426 },
    wideWalkBounds: { minX: -175, maxX: 575, minY: 262, maxY: 426 },
    wallSpots: [
      {
        id: 'spot_window',
        spotId: 'spot_window',
        layer: 'wall',
        renderMode: 'svg',
        x: 120,
        y: 52,
        w: 160,
        h: 198,
        cutoutId: 'bay',
        fxKeys: ['windowOpen', 'curtainsOpen'],
      },
      {
        id: 'spot_wall',
        spotId: 'spot_wall',
        layer: 'wall',
        renderMode: 'svg',
        x: 20,
        y: 56,
        w: 92,
        h: 112,
        cutoutId: 'wall_roundel',
        fxKeys: ['lampOn'],
      },
      {
        id: 'spot_hearth',
        spotId: 'spot_hearth',
        layer: 'wall',
        renderMode: 'svg',
        x: 296,
        y: 116,
        w: 90,
        h: 134,
        fxKeys: ['ovenOpen'],
      },
    ],
    interactiveFx: [
      { fxKey: 'windowOpen', defaultValue: false, spotId: 'spot_window', cutoutId: 'bay', label: 'Swing Open Bay Window' },
      { fxKey: 'curtainsOpen', defaultValue: true, spotId: 'spot_window', label: 'Draw Cafe Curtains' },
      { fxKey: 'ovenOpen', defaultValue: false, spotId: 'spot_hearth', label: 'Peek Into Hearth Oven' },
      { fxKey: 'lampOn', defaultValue: true, spotId: 'spot_wall', label: 'Toggle Fairy Lights' },
      { fxKey: 'ceilingOn', defaultValue: true, spotId: null, label: 'Toggle Patisserie Brass Chandelier' },
      { fxKey: 'kettleSteam', defaultValue: true, spotId: null, label: 'Brew Copper Pour-Over Kettle' },
    ],
    wallColliders: [
      {
        id: 'bakery_window_bench',
        type: 'rect',
        x1: 120,
        y1: 244,
        x2: 280,
        y2: 256,
        pad: { x: 2, top: 0, bot: 4 },
      },
      {
        id: 'bakery_hearth',
        type: 'rect',
        x1: 294,
        y1: 244,
        x2: 390,
        y2: 260,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'bakery_counter',
        layer: 'depth',
        kind: 'spot',
        spotId: 'spot_counter',
        renderMode: 'svg',
        x: 18,
        y: 256,
        w: 142,
        h: 66,
        depthY: 322,
        footprint: { type: 'rect', x1: 20, y1: 290, x2: 158, y2: 322 },
        hitBox: { x: 18, y: 256, w: 142, h: 66 },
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
        kind: 'spot',
        spotId: 'spot_lounge',
        renderMode: 'svg',
        x: 196,
        y: 312,
        w: 124,
        h: 62,
        depthY: 374,
        footprint: { type: 'rect', x1: 200, y1: 334, x2: 316, y2: 374 },
        hitBox: { x: 196, y: 312, w: 124, h: 62 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_bakery_lounge',
          label: 'Sit Together on Cozy Cafe Lounge',
        },
      },
      {
        id: 'bakery_jukebox',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 20,
        y: 334,
        w: 54,
        h: 78,
        depthY: 412,
        footprint: { type: 'rect', x1: 22, y1: 386, x2: 72, y2: 412 },
        hitBox: { x: 20, y: 334, w: 54, h: 78 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Vintage Bakery Jukebox',
        },
      },
      {
        id: 'bakery_photo_booth',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 326,
        y: 276,
        w: 66,
        h: 126,
        depthY: 402,
        footprint: { type: 'rect', x1: 330, y1: 368, x2: 388, y2: 402 },
        hitBox: { x: 324, y: 276, w: 70, h: 128 },
        action: {
          type: 'open-photo-booth',
          label: 'Step Into Vintage Couple Photo Booth',
        },
      },
      {
        id: 'bakery_chess_bistro',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 426,
        y: 356,
        w: 62,
        h: 64,
        depthY: 420,
        footprint: { type: 'rect', x1: 430, y1: 392, x2: 484, y2: 420 },
        hitBox: { x: 426, y: 356, w: 62, h: 64 },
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
          { x: 230, y: 350, facing: 1 },
          { x: 286, y: 350, facing: -1 },
        ],
      },
      seat_bakery_window: {
        id: 'seat_bakery_window',
        label: 'Bay Window Daybed',
        roomId: 'bakery',
        depthY: 274,
        scale: 0.58,
        activityPose: 'sit',
        approach: { x: 200, y: 282 },
        slots: [
          { x: 176, y: 256, facing: 1 },
          { x: 224, y: 256, facing: -1 },
        ],
      },
    },
  },

  kitchen: {
    id: 'kitchen',
    backdrop: {
      x: -280,
      y: -88,
      w: 960,
      h: 540,
      floorFill: '#E5CCB0',
    },
    shell: {
      horizonY: 250,
      ceilingY: 24,
      defaultWallId: 'wall_butter_gingham',
      defaultFloorId: 'floor_terracotta_check',
      defaultSkyId: 'sky_meadow',
      floorFill: '#E5CCB0',
      isOutdoor: false,
      windowCutouts: [
        { id: 'herb_win', type: 'rect', x: 272, y: 62, w: 96, h: 104, spotId: null, fxKey: 'windowOpen' },
      ],
    },
    walkBounds: { minX: 38, maxX: 364, minY: 262, maxY: 426 },
    wideWalkBounds: { minX: -175, maxX: 575, minY: 262, maxY: 426 },
    wallSpots: [
      {
        id: 'kitchen_fridge',
        spotId: 'kitchen_fridge',
        layer: 'wall',
        renderMode: 'svg',
        x: 28,
        y: 150,
        w: 70,
        h: 102,
        fxKeys: ['fridgeOpen'],
      },
      {
        id: 'kitchen_range',
        spotId: 'kitchen_range',
        layer: 'wall',
        renderMode: 'svg',
        x: 130,
        y: 106,
        w: 118,
        h: 146,
        fxKeys: ['ovenOpen'],
      },
    ],
    interactiveFx: [
      { fxKey: 'windowOpen', defaultValue: false, spotId: null, cutoutId: 'herb_win', label: 'Swing Open Herb Casement' },
      { fxKey: 'fridgeOpen', defaultValue: false, spotId: 'kitchen_fridge', label: 'Open Pastel Fridge' },
      { fxKey: 'ovenOpen', defaultValue: false, spotId: 'kitchen_range', label: 'Peek Into Range Oven' },
      { fxKey: 'drawerOpen', defaultValue: false, spotId: 'kitchen_island', label: 'Slide Open Island Drawer' },
      { fxKey: 'ceilingOn', defaultValue: true, spotId: null, label: 'Toggle Kitchen Ceiling Pendants' },
      { fxKey: 'underCabOn', defaultValue: true, spotId: null, label: 'Toggle Island & Under-Cabinet Task Lights' },
      { fxKey: 'sinkTapOn', defaultValue: false, spotId: null, label: 'Turn On Farmhouse Sink Faucet' },
    ],
    wallColliders: [
      {
        id: 'kitchen_fridge_base',
        type: 'rect',
        x1: 26,
        y1: 244,
        x2: 100,
        y2: 260,
        pad: { x: 4, top: 0, bot: 4 },
      },
      {
        id: 'kitchen_range_base',
        type: 'rect',
        x1: 128,
        y1: 244,
        x2: 250,
        y2: 260,
        pad: { x: 4, top: 0, bot: 4 },
      },
    ],
    props: [
      {
        id: 'kitchen_island',
        layer: 'depth',
        kind: 'spot',
        spotId: 'kitchen_island',
        renderMode: 'svg',
        x: 68,
        y: 304,
        w: 148,
        h: 74,
        depthY: 378,
        fxKeys: ['drawerOpen'],
        footprint: { type: 'rect', x1: 72, y1: 336, x2: 212, y2: 378 },
        hitBox: { x: 68, y: 304, w: 148, h: 74 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_kitchen_island',
          label: 'Sit Together at Kitchen Island Stools',
        },
      },
      {
        id: 'kitchen_breakfast_table',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 258,
        y: 324,
        w: 116,
        h: 74,
        depthY: 398,
        footprint: { type: 'rect', x1: 262, y1: 358, x2: 370, y2: 398 },
        hitBox: { x: 258, y: 324, w: 116, h: 74 },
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
        approach: { x: 142, y: 404 },
        slots: [
          { x: 112, y: 352, facing: 1 },
          { x: 174, y: 352, facing: -1 },
        ],
      },
      seat_kitchen_table: {
        id: 'seat_kitchen_table',
        label: 'Breakfast Table',
        roomId: 'kitchen',
        depthY: 400,
        scale: 0.58,
        approach: { x: 316, y: 418 },
        slots: [
          { x: 288, y: 370, facing: 1 },
          { x: 348, y: 370, facing: -1 },
        ],
      },
    },
  },

  office: {
    id: 'office',
    backdrop: {
      x: -320,
      y: -126,
      w: 1040,
      h: 585,
      floorFill: '#E6CFAF',
    },
    shell: {
      horizonY: 250,
      ceilingY: 24,
      defaultWallId: 'wall_sage_botanical',
      defaultFloorId: 'floor_white_birch',
      defaultSkyId: 'sky_rainy',
      floorFill: '#E6CFAF',
      isOutdoor: false,
      windowCutouts: [
        { id: 'studio_win', type: 'arch', x: 146, y: 48, w: 108, h: 116, r: 54, spotId: 'office_window', fxKey: 'windowOpen' },
      ],
    },
    walkBounds: { minX: 38, maxX: 364, minY: 270, maxY: 426 },
    wideWalkBounds: { minX: -175, maxX: 575, minY: 270, maxY: 426 },
    wallSpots: [
      {
        id: 'office_window',
        spotId: 'office_window',
        layer: 'wall',
        renderMode: 'svg',
        x: 146,
        y: 48,
        w: 108,
        h: 116,
        cutoutId: 'studio_win',
        focusClock: { cx: 200, cy: 178 },
        fxKeys: ['windowOpen', 'curtainsOpen'],
      },
    ],
    interactiveFx: [
      { fxKey: 'windowOpen', defaultValue: false, spotId: 'office_window', cutoutId: 'studio_win', label: 'Swing Open Studio Casement' },
      { fxKey: 'curtainsOpen', defaultValue: true, spotId: 'office_window', label: 'Roll Roman Shade' },
      { fxKey: 'drawerOpen', defaultValue: false, spotId: null, propId: 'office_desks', label: 'Open Shared Supply Drawer' },
      { fxKey: 'lampOn', defaultValue: true, spotId: null, label: 'Toggle Brass Picture Sconces' },
      { fxKey: 'ceilingOn', defaultValue: true, spotId: null, label: 'Toggle Atelier Drum & Reading Lamps' },
      { fxKey: 'easelCanvasCycle', defaultValue: false, spotId: null, label: 'Flip Studio Easel Painting' },
    ],
    wallColliders: [
      {
        id: 'office_desks_wall',
        type: 'rect',
        x1: 44,
        y1: 244,
        x2: 356,
        y2: 260,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'office_desks',
        layer: 'base',
        kind: 'accent',
        renderMode: 'svg',
        x: 46,
        y: 188,
        w: 308,
        h: 68,
        fxKeys: ['drawerOpen'],
        hitBox: { x: 46, y: 188, w: 308, h: 68 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_office_desks',
          label: 'Work Together at Couple Studio Desks',
        },
      },
      {
        id: 'office_bookcase',
        layer: 'depth',
        kind: 'spot',
        spotId: 'office_bookcase',
        renderMode: 'svg',
        x: 16,
        y: 298,
        w: 68,
        h: 96,
        depthY: 394,
        footprint: { type: 'rect', x1: 18, y1: 362, x2: 82, y2: 394 },
        hitBox: { x: 16, y: 298, w: 68, h: 96 },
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
        kind: 'spot',
        spotId: 'office_nook',
        renderMode: 'svg',
        x: 238,
        y: 328,
        w: 142,
        h: 56,
        depthY: 384,
        footprint: { type: 'rect', x1: 242, y1: 350, x2: 376, y2: 384 },
        hitBox: { x: 238, y: 328, w: 142, h: 56 },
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
        approach: { x: 308, y: 410 },
        slots: [
          { x: 272, y: 360, facing: 1 },
          { x: 344, y: 360, facing: -1 },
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
        approach: { x: 200, y: 290 },
        slots: [
          { x: 112, y: 264, facing: 1 },
          { x: 288, y: 264, facing: -1 },
        ],
      },
    },
  },

  garden: {
    id: 'garden',
    backdrop: {
      x: -320,
      y: -124,
      w: 1040,
      h: 585,
      floorFill: '#DFC7A0',
    },
    shell: {
      horizonY: 252,
      ceilingY: 24,
      defaultWallId: 'wall_sage_botanical',
      defaultFloorId: 'floor_mossy_cobble',
      defaultSkyId: 'sky_sakura',
      floorFill: '#DFC7A0',
      isOutdoor: true,
      parapetTopY: 216,
      // Outdoor: full open sky above the parapet, no wall cutouts needed.
      windowCutouts: [],
    },
    walkBounds: { minX: 38, maxX: 364, minY: 264, maxY: 426 },
    wideWalkBounds: { minX: -175, maxX: 575, minY: 264, maxY: 426 },
    wallSpots: [
      {
        id: 'patio_pergola',
        spotId: 'patio_pergola',
        layer: 'wall',
        renderMode: 'svg',
        x: 12,
        y: 0,
        w: 376,
        h: 86,
        overhead: true,
        fxKeys: ['windowOpen', 'lanternOn'],
      },
      {
        id: 'patio_pond',
        spotId: 'patio_pond',
        layer: 'wall',
        renderMode: 'svg',
        x: 252,
        y: 246,
        w: 136,
        h: 66,
        onFloor: true,
        fxKeys: ['spoutOn'],
      },
    ],
    interactiveFx: [
      { fxKey: 'windowOpen', defaultValue: false, spotId: 'patio_pergola', label: 'Ring Pergola Windchimes' },
      { fxKey: 'lanternOn', defaultValue: true, spotId: 'patio_pergola', label: 'Toggle Festoon Lanterns' },
      { fxKey: 'spoutOn', defaultValue: true, spotId: 'patio_pond', label: 'Toggle Pond Water Spout' },
      { fxKey: 'basketOpen', defaultValue: false, spotId: 'patio_picnic', label: 'Open Picnic Hamper' },
      { fxKey: 'firepitOn', defaultValue: true, spotId: null, label: 'Toggle Carved Stone Terrace Firepit' },
    ],
    wallColliders: [
      {
        id: 'garden_koi_pond',
        type: 'rect',
        x1: 252,
        y1: 248,
        x2: 388,
        y2: 312,
        pad: { x: 6, top: 0, bot: 8 },
      },
    ],
    props: [
      {
        id: 'garden_swing',
        layer: 'depth',
        kind: 'spot',
        spotId: 'patio_swing',
        renderMode: 'svg',
        x: 42,
        y: 182,
        w: 124,
        h: 100,
        depthY: 282,
        footprint: { type: 'rect', x1: 46, y1: 256, x2: 162, y2: 282 },
        hitBox: { x: 42, y: 182, w: 124, h: 100 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_garden_swing',
          label: 'Sway Together on Garden Swing',
        },
      },
      {
        id: 'garden_gramophone',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 16,
        y: 314,
        w: 48,
        h: 76,
        depthY: 390,
        footprint: { type: 'rect', x1: 18, y1: 364, x2: 62, y2: 390 },
        hitBox: { x: 16, y: 314, w: 48, h: 76 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Garden Gramophone',
        },
      },
      {
        id: 'garden_picnic_table',
        layer: 'depth',
        kind: 'spot',
        spotId: 'patio_picnic',
        renderMode: 'svg',
        x: 74,
        y: 348,
        w: 160,
        h: 62,
        depthY: 410,
        fxKeys: ['basketOpen'],
        footprint: { type: 'rect', x1: 78, y1: 368, x2: 230, y2: 410 },
        hitBox: { x: 74, y: 348, w: 160, h: 62 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_garden_picnic',
          label: 'Sit at Garden Tea Picnic',
        },
      },
      {
        id: 'garden_nursery_frame',
        layer: 'base',
        kind: 'accent',
        renderMode: 'svg',
        x: 264,
        y: 348,
        w: 116,
        h: 60,
        footprint: { type: 'rect', x1: 266, y1: 352, x2: 378, y2: 406 },
        hitBox: { x: 264, y: 348, w: 116, h: 60 },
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
        approach: { x: 104, y: 304 },
        slots: [
          { x: 80, y: 252, facing: 1 },
          { x: 130, y: 252, facing: -1 },
        ],
      },
      seat_garden_picnic: {
        id: 'seat_garden_picnic',
        label: 'Garden Tea Picnic',
        roomId: 'garden',
        depthY: 412,
        scale: 0.58,
        approach: { x: 154, y: 338 },
        slots: [
          { x: 104, y: 384, facing: 1 },
          { x: 204, y: 384, facing: -1 },
        ],
      },
    },
  },

  loft: {
    id: 'loft',
    backdrop: {
      x: -320,
      y: -132,
      w: 1040,
      h: 585,
      floorFill: '#D4B48E',
    },
    shell: {
      horizonY: 250,
      ceilingY: 24,
      defaultWallId: 'wall_starry_midnight',
      defaultFloorId: 'floor_white_birch',
      defaultSkyId: 'sky_rainy',
      floorFill: '#D4B48E',
      isOutdoor: false,
      windowCutouts: [
        { id: 'skylight', type: 'rect', x: 126, y: 48, w: 148, h: 124, spotId: 'loft_skylight', fxKey: 'windowOpen' },
      ],
    },
    walkBounds: { minX: 38, maxX: 364, minY: 264, maxY: 426 },
    wideWalkBounds: { minX: -175, maxX: 575, minY: 264, maxY: 426 },
    wallSpots: [
      {
        id: 'loft_skylight',
        spotId: 'loft_skylight',
        layer: 'wall',
        renderMode: 'svg',
        x: 126,
        y: 48,
        w: 148,
        h: 202,
        cutoutId: 'skylight',
        fxKeys: ['windowOpen', 'curtainsOpen'],
      },
      {
        id: 'loft_shelf',
        spotId: 'loft_shelf',
        layer: 'wall',
        renderMode: 'svg',
        x: 12,
        y: 104,
        w: 100,
        h: 146,
        fxKeys: ['drawerOpen'],
      },
    ],
    interactiveFx: [
      { fxKey: 'windowOpen', defaultValue: false, spotId: 'loft_skylight', cutoutId: 'skylight', label: 'Tilt Open Skylight' },
      { fxKey: 'curtainsOpen', defaultValue: true, spotId: 'loft_skylight', label: 'Roll Star Blind' },
      { fxKey: 'drawerOpen', defaultValue: false, spotId: 'loft_shelf', label: 'Open Cubby Cabinet' },
      { fxKey: 'lampOn', defaultValue: true, spotId: 'loft_vinyl', label: 'Toggle Star Projector' },
      { fxKey: 'ceilingOn', defaultValue: true, spotId: null, label: 'Toggle Washi Moon Chandelier' },
      { fxKey: 'nightstandOn', defaultValue: true, spotId: null, label: 'Toggle Bedside Mushroom Lamp' },
      { fxKey: 'dreamCatcherSway', defaultValue: true, spotId: null, label: 'Sway Crystal Moon Suncatcher' },
    ],
    wallColliders: [
      {
        id: 'loft_shelf_base',
        type: 'rect',
        x1: 12,
        y1: 244,
        x2: 112,
        y2: 258,
        pad: { x: 4, top: 0, bot: 4 },
      },
      {
        id: 'loft_skylight_sill',
        type: 'rect',
        x1: 128,
        y1: 244,
        x2: 272,
        y2: 256,
        pad: { x: 2, top: 0, bot: 4 },
      },
      {
        id: 'loft_vinyl_wall',
        type: 'rect',
        x1: 288,
        y1: 244,
        x2: 378,
        y2: 262,
        pad: { x: 4, top: 0, bot: 6 },
      },
    ],
    props: [
      {
        id: 'loft_vinyl_console',
        layer: 'base',
        kind: 'spot',
        spotId: 'loft_vinyl',
        renderMode: 'svg',
        x: 290,
        y: 182,
        w: 86,
        h: 76,
        fxKeys: ['lampOn'],
        hitBox: { x: 290, y: 182, w: 86, h: 76 },
        action: {
          type: 'tap-jukebox',
          label: 'Toggle Loft Vinyl Turntable',
        },
      },
      {
        id: 'loft_cloud_bed',
        layer: 'depth',
        kind: 'spot',
        spotId: 'loft_bed',
        renderMode: 'svg',
        x: 132,
        y: 330,
        w: 196,
        h: 72,
        depthY: 402,
        footprint: { type: 'rect', x1: 136, y1: 352, x2: 324, y2: 402 },
        hitBox: { x: 132, y: 330, w: 196, h: 72 },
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
          { x: 196, y: 376, facing: 1 },
          { x: 264, y: 376, facing: -1 },
        ],
      },
      seat_loft_window: {
        id: 'seat_loft_window',
        label: 'Skylight Sill',
        roomId: 'loft',
        depthY: 250,
        scale: 0.54,
        approach: { x: 200, y: 278 },
        slots: [
          { x: 172, y: 246, facing: 1 },
          { x: 228, y: 246, facing: -1 },
        ],
      },
    },
  },

  bath: {
    id: 'bath',
    backdrop: {
      x: -280,
      y: -88,
      w: 960,
      h: 540,
      floorFill: '#E6D8C2',
    },
    shell: {
      horizonY: 250,
      ceilingY: 24,
      defaultWallId: 'wall_honey_plaster',
      defaultFloorId: 'floor_white_birch',
      defaultSkyId: 'sky_sakura',
      floorFill: '#E6D8C2',
      isOutdoor: false,
      windowCutouts: [
        { id: 'spa_win', type: 'arch', x: 204, y: 56, w: 140, h: 132, r: 70, spotId: 'bath_window', fxKey: 'windowOpen' },
      ],
    },
    walkBounds: { minX: 38, maxX: 364, minY: 264, maxY: 426 },
    wideWalkBounds: { minX: -175, maxX: 575, minY: 264, maxY: 426 },
    wallSpots: [
      {
        id: 'bath_vanity',
        spotId: 'bath_vanity',
        layer: 'wall',
        renderMode: 'svg',
        x: 24,
        y: 114,
        w: 138,
        h: 136,
        fxKeys: ['cabinetOpen', 'lampOn'],
      },
      {
        id: 'bath_window',
        spotId: 'bath_window',
        layer: 'wall',
        renderMode: 'svg',
        x: 204,
        y: 56,
        w: 140,
        h: 194,
        cutoutId: 'spa_win',
        candleLedge: { x: 348, y: 112, w: 44, h: 28 },
        fxKeys: ['windowOpen'],
        stateKeys: ['house.bath.candlesOn'],
      },
    ],
    interactiveFx: [
      { fxKey: 'windowOpen', defaultValue: false, spotId: 'bath_window', cutoutId: 'spa_win', label: 'Slide Open Shoji Window' },
      { fxKey: 'cabinetOpen', defaultValue: false, spotId: 'bath_vanity', label: 'Open Vanity Cabinet' },
      { fxKey: 'steamBoost', defaultValue: false, spotId: 'bath_tub', label: 'Turn On Tub Faucet' },
      { fxKey: 'lampOn', defaultValue: true, spotId: 'bath_vanity', label: 'Toggle Halo Mirrors' },
      { fxKey: 'ceilingOn', defaultValue: true, spotId: null, label: 'Toggle Hinoki Spa Lanterns' },
      { fxKey: 'diffuserOn', defaultValue: true, spotId: null, label: 'Toggle Ultrasonic Aroma Diffuser' },
    ],
    wallColliders: [
      {
        id: 'bath_vanity',
        type: 'rect',
        x1: 22,
        y1: 244,
        x2: 164,
        y2: 262,
        pad: { x: 4, top: 0, bot: 6 },
      },
      {
        id: 'bath_window_bench',
        type: 'rect',
        x1: 206,
        y1: 244,
        x2: 342,
        y2: 256,
        pad: { x: 2, top: 0, bot: 4 },
      },
    ],
    props: [
      {
        id: 'bath_tub_back',
        layer: 'base',
        kind: 'spot',
        part: 'back',
        spotId: 'bath_tub',
        renderMode: 'svg',
        x: 166,
        y: 292,
        w: 168,
        h: 92,
        clipSplitY: 328,
        clipPart: 'top',
      },
      {
        id: 'bath_tub_front',
        layer: 'depth',
        kind: 'spot',
        part: 'front',
        spotId: 'bath_tub',
        renderMode: 'svg',
        x: 166,
        y: 292,
        w: 168,
        h: 92,
        clipSplitY: 328,
        clipPart: 'bottom',
        depthY: 384,
        fxKeys: ['steamBoost'],
        footprint: { type: 'rect', x1: 170, y1: 322, x2: 330, y2: 384 },
        hitBox: { x: 166, y: 292, w: 168, h: 92 },
        action: {
          type: 'sit-seat',
          seatId: 'seat_bath_tub',
          label: 'Soak Together in Hinoki Tub',
        },
      },
      {
        id: 'bath_towel_ladder',
        layer: 'depth',
        kind: 'accent',
        renderMode: 'svg',
        x: 22,
        y: 298,
        w: 50,
        h: 82,
        depthY: 380,
        footprint: { type: 'rect', x1: 24, y1: 354, x2: 70, y2: 380 },
        hitBox: { x: 22, y: 298, w: 50, h: 82 },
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
          { x: 218, y: 348, facing: 1 },
          { x: 282, y: 348, facing: -1 },
        ],
      },
      seat_bath_bench: {
        id: 'seat_bath_bench',
        label: 'Cedar Dressing Bench',
        roomId: 'bath',
        depthY: 256,
        scale: 0.54,
        approach: { x: 274, y: 282 },
        slots: [
          { x: 246, y: 248, facing: 1 },
          { x: 302, y: 248, facing: -1 },
        ],
      },
      seat_bath_vanity: {
        id: 'seat_bath_vanity',
        label: 'Twin Vanity Routine',
        roomId: 'bath',
        depthY: 270,
        scale: 0.60,
        activityPose: 'vanity_brush',
        approach: { x: 93, y: 284 },
        slots: [
          { x: 68, y: 266, facing: 1 },
          { x: 118, y: 266, facing: -1 },
        ],
      },
    },
  },
};

/* ==========================================================================
   Tier Gating Helpers
   ========================================================================== */

function resolveSpotTier(stateOrTiers, spotId) {
  if (!spotId) return 0;
  if (stateOrTiers == null) return 1;
  const raw =
    stateOrTiers?.spots?.[spotId]?.activeTier ??
    stateOrTiers?.spots?.[spotId]?.tier ??
    stateOrTiers?.spotTiers?.[spotId] ??
    stateOrTiers?.[spotId];
  return Number.isFinite(Number(raw)) ? Number(raw) : 0;
}

// Normalizes both gate forms:
//   { spotId, minTier: 2, maxTier: 3 }           (numeric, used by colliders/props/seats)
//   { minTier: { spotId: 'spot_wall', tier: 3 } } (object, used by window cutouts)
function normalizeTierGate(entry) {
  if (!entry) return { spotId: null, min: NaN, max: NaN };
  let spotId = entry.spotId ?? null;
  let min = NaN;
  let max = NaN;
  if (entry.minTier && typeof entry.minTier === 'object') {
    spotId = entry.minTier.spotId ?? spotId;
    min = Number(entry.minTier.tier);
  } else if (Number.isFinite(entry.minTier)) {
    min = entry.minTier;
  }
  if (entry.maxTier && typeof entry.maxTier === 'object') {
    spotId = entry.maxTier.spotId ?? spotId;
    max = Number(entry.maxTier.tier);
  } else if (Number.isFinite(entry.maxTier)) {
    max = entry.maxTier;
  }
  return { spotId, min, max };
}

function isTierActive(entry, stateOrTiers) {
  if (!entry) return false;
  const gate = normalizeTierGate(entry);
  const hasMin = Number.isFinite(gate.min);
  const hasMax = Number.isFinite(gate.max);
  if (!hasMin && !hasMax) return true;
  if (!gate.spotId) return true;
  const tier = resolveSpotTier(stateOrTiers, gate.spotId);
  if (hasMin && tier < gate.min) return false;
  if (hasMax && tier > gate.max) return false;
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

function cloneShallowDeep(value) {
  if (Array.isArray(value)) return value.map((v) => cloneShallowDeep(v));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = cloneShallowDeep(v);
    return out;
  }
  return value;
}

/* ==========================================================================
   Public Accessors
   ========================================================================== */

export function getRoomLayout(roomId) {
  return ROOM_LAYOUTS[roomId] || null;
}

export function getRoomWalkBounds(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  return layout?.walkBounds ? { ...layout.walkBounds } : null;
}

export function getRoomWideWalkBounds(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  return layout?.wideWalkBounds ? { ...layout.wideWalkBounds } : getRoomWalkBounds(roomId);
}

export function getRoomShell(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  return layout?.shell ? cloneShallowDeep(layout.shell) : null;
}

export function isWindowCutoutActive(cutout, stateOrTiers = null) {
  return isTierActive(cutout, stateOrTiers);
}

export function getActiveWindowCutouts(roomId, stateOrTiers = null) {
  const shell = ROOM_LAYOUTS[roomId]?.shell;
  if (!shell || !Array.isArray(shell.windowCutouts)) return [];
  return shell.windowCutouts
    .filter((cut) => isTierActive(cut, stateOrTiers))
    .map((cut) => cloneShallowDeep(cut));
}

export function getWallSpotsForRoom(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  if (!layout || !Array.isArray(layout.wallSpots)) return [];
  return layout.wallSpots.map((spot) => cloneShallowDeep(spot));
}

export function getRoomInteractiveFx(roomId) {
  const layout = ROOM_LAYOUTS[roomId];
  if (!layout || !Array.isArray(layout.interactiveFx)) return [];
  return layout.interactiveFx.map((fx) => ({ ...fx }));
}

// Locates where an upgradeable spot is rendered: back-wall (Layer 2) or prop (Layer 4).
export function getSpotPlacement(spotId) {
  if (!spotId) return null;
  for (const [roomId, layout] of Object.entries(ROOM_LAYOUTS)) {
    const wall = (layout.wallSpots || []).find((s) => s.spotId === spotId);
    if (wall) return { roomId, kind: 'wall', wallSpot: cloneShallowDeep(wall), props: [] };
    const props = (layout.props || []).filter((p) => p.spotId === spotId);
    if (props.length > 0) {
      return { roomId, kind: 'prop', wallSpot: null, props: props.map((p) => cloneShallowDeep(p)) };
    }
  }
  return null;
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

/* ==========================================================================
   Validation (syntax-level schema + collision + depth + reachability)
   ========================================================================== */

const EXPECTED_ROOMS = ['living', 'bakery', 'kitchen', 'office', 'garden', 'loft', 'bath'];
const EXPECTED_TV_RECT = { x: 84, y: 32, w: 232, h: 135 };
const CUTOUT_TYPES = new Set(['rect', 'arch', 'circle']);

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function rectContains(outer, inner) {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.w <= outer.x + outer.w &&
    inner.y + inner.h <= outer.y + outer.h
  );
}

function cutoutBounds(cut) {
  if (cut.type === 'circle') {
    return { x: cut.cx - cut.r, y: cut.cy - cut.r, w: cut.r * 2, h: cut.r * 2 };
  }
  return { x: cut.x, y: cut.y, w: cut.w, h: cut.h };
}

function isFiniteRect(r) {
  return r && [r.x, r.y, r.w, r.h].every((v) => Number.isFinite(v)) && r.w > 0 && r.h > 0;
}

function pointInPaddedObstacle(x, y, obstacles, margin = 0) {
  for (const obs of obstacles) {
    if (obs.type !== 'rect') continue;
    if (x > obs.x1 - margin && x < obs.x2 + margin && y > obs.y1 - margin && y < obs.y2 + margin) {
      return obs;
    }
  }
  return null;
}

// Mirrors the coop.js 8px walk grid so reachability matches real pathfinding.
function computeReachable(bounds, obstacles, start) {
  const cell = WALK_GRID_CELL;
  const cols = Math.max(1, Math.floor((bounds.maxX - bounds.minX) / cell) + 1);
  const rows = Math.max(1, Math.floor((bounds.maxY - bounds.minY) / cell) + 1);
  const toWorldX = (c) => Math.min(bounds.maxX, bounds.minX + c * cell);
  const toWorldY = (r) => Math.min(bounds.maxY, bounds.minY + r * cell);
  const walkable = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      walkable[r * cols + c] = pointInPaddedObstacle(toWorldX(c), toWorldY(r), obstacles) ? 0 : 1;
    }
  }
  const nearestCell = (x, y) => {
    let best = -1;
    let bestD = Infinity;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (!walkable[r * cols + c]) continue;
        const d = Math.hypot(toWorldX(c) - x, toWorldY(r) - y);
        if (d < bestD) {
          bestD = d;
          best = r * cols + c;
        }
      }
    }
    return { idx: best, dist: bestD };
  };
  const seen = new Uint8Array(cols * rows);
  const origin = nearestCell(start.x, start.y);
  if (origin.idx >= 0) {
    const queue = [origin.idx];
    seen[origin.idx] = 1;
    while (queue.length > 0) {
      const cur = queue.pop();
      const c = cur % cols;
      const r = (cur - c) / cols;
      const nbrs = [
        [c + 1, r],
        [c - 1, r],
        [c, r + 1],
        [c, r - 1],
      ];
      for (const [nc, nr] of nbrs) {
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
        const ni = nr * cols + nc;
        if (seen[ni] || !walkable[ni]) continue;
        seen[ni] = 1;
        queue.push(ni);
      }
    }
  }
  return (x, y) => {
    const hit = nearestCell(x, y);
    return hit.idx >= 0 && seen[hit.idx] === 1 && hit.dist <= cell * 1.5;
  };
}

function buildUniformTierMap(tier) {
  const out = {};
  for (const spot of DECOR_SPOTS || []) {
    if (spot?.id) out[spot.id] = tier;
  }
  return out;
}

export function validateRoomLayouts() {
  const issues = [];
  const mappedSpots = new Map(); // spotId -> roomId

  for (const roomId of EXPECTED_ROOMS) {
    const layout = ROOM_LAYOUTS[roomId];
    if (!layout) {
      issues.push(`Missing layout for room: ${roomId}`);
      continue;
    }

    // ---- Shell schema ----
    const shell = layout.shell;
    if (!shell) {
      issues.push(`${roomId}: missing shell metadata`);
    } else {
      const expectedHorizon = roomId === 'garden' ? 252 : 250;
      if (shell.horizonY !== expectedHorizon) {
        issues.push(`${roomId}: shell.horizonY must be ${expectedHorizon}`);
      }
      if (shell.ceilingY !== 24) issues.push(`${roomId}: shell.ceilingY must be 24`);
      for (const key of ['defaultWallId', 'defaultFloorId', 'defaultSkyId']) {
        if (typeof shell[key] !== 'string' || !shell[key]) issues.push(`${roomId}: shell.${key} missing`);
      }
      if (shell.shellHref) issues.push(`${roomId}: stale shell.shellHref should not be present in v26`);
      if (layout.backdrop?.href) issues.push(`${roomId}: stale backdrop.href should not be present in v26`);
      if (!Array.isArray(shell.windowCutouts)) {
        issues.push(`${roomId}: shell.windowCutouts must be an array`);
      } else {
        if (roomId === 'garden') {
          if (shell.isOutdoor !== true) issues.push('garden: shell.isOutdoor must be true');
          if (shell.parapetTopY !== 216) issues.push('garden: shell.parapetTopY must be 216');
        } else if (shell.windowCutouts.length === 0) {
          issues.push(`${roomId}: indoor room needs at least one window cutout`);
        }
        const cutIds = new Set();
        for (const cut of shell.windowCutouts) {
          if (!cut?.id || cutIds.has(cut.id)) issues.push(`${roomId}: window cutout missing or duplicate id`);
          cutIds.add(cut?.id);
          if (!CUTOUT_TYPES.has(cut?.type)) {
            issues.push(`${roomId}.${cut?.id}: invalid cutout type ${cut?.type}`);
            continue;
          }
          const b = cutoutBounds(cut);
          if (!isFiniteRect(b)) {
            issues.push(`${roomId}.${cut.id}: cutout geometry invalid`);
            continue;
          }
          if (b.y < shell.ceilingY || b.y + b.h > shell.horizonY || b.x < 0 || b.x + b.w > 400) {
            issues.push(`${roomId}.${cut.id}: cutout must sit on the back wall between ceilingY and horizonY`);
          }
          if (cut.type === 'arch' && !(Number(cut.r) > 0 && cut.r * 2 <= cut.w + 0.001 && cut.r <= cut.h)) {
            issues.push(`${roomId}.${cut.id}: arch radius invalid`);
          }
          if (cut.spotId) {
            const owner = (layout.wallSpots || []).find((s) => s.spotId === cut.spotId);
            if (!owner) {
              issues.push(`${roomId}.${cut.id}: cutout spotId ${cut.spotId} not a wallSpot in this room`);
            } else if (!rectContains(owner, b)) {
              issues.push(`${roomId}.${cut.id}: cutout must fit inside wallSpot ${owner.spotId}`);
            }
          }
        }
      }
    }

    // ---- Walk bounds & wide walk bounds ----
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
    if (shell && bounds.minY <= shell.horizonY) {
      issues.push(`${roomId}: walkBounds.minY must sit below the floor horizon`);
    }
    const wideBounds = layout.wideWalkBounds;
    if (
      !wideBounds ||
      wideBounds.minX !== -175 ||
      wideBounds.maxX !== 575 ||
      wideBounds.minY !== bounds.minY ||
      wideBounds.maxY !== bounds.maxY
    ) {
      issues.push(`${roomId}: invalid wideWalkBounds`);
    }
    const effectiveSeatBounds = wideBounds || bounds;

    // ---- Wall spots (Layer 2) ----
    const wallSpots = Array.isArray(layout.wallSpots) ? layout.wallSpots : [];
    wallSpots.forEach((spot, i) => {
      if (!spot?.spotId) {
        issues.push(`${roomId}: wallSpot #${i} missing spotId`);
        return;
      }
      if (!isFiniteRect(spot)) issues.push(`${roomId}.${spot.spotId}: wallSpot rect invalid`);
      if (spot.renderMode !== 'svg') issues.push(`${roomId}.${spot.spotId}: wallSpot renderMode must be svg`);
      if (mappedSpots.has(spot.spotId)) {
        issues.push(`${roomId}.${spot.spotId}: spot mapped more than once (also in ${mappedSpots.get(spot.spotId)})`);
      }
      mappedSpots.set(spot.spotId, roomId);
      for (let j = i + 1; j < wallSpots.length; j += 1) {
        if (rectsOverlap(spot, wallSpots[j])) {
          issues.push(`${roomId}: wallSpots ${spot.spotId} and ${wallSpots[j].spotId} overlap`);
        }
      }
    });

    // ---- Props (Layer 4) ----
    const propsById = new Map();
    const propSpotIds = new Set();
    for (const prop of layout.props || []) {
      if (propsById.has(prop.id)) issues.push(`${roomId}.${prop.id}: duplicate prop id`);
      propsById.set(prop.id, prop);
      if (!isFiniteRect(prop)) issues.push(`${roomId}.${prop.id}: prop rect invalid`);
      if (prop.renderMode !== 'svg') issues.push(`${roomId}.${prop.id}: prop renderMode must be svg`);
      if (prop.sprite) issues.push(`${roomId}.${prop.id}: stale prop.sprite should not be present in v26`);
      if (prop.layer !== 'base' && prop.layer !== 'depth') issues.push(`${roomId}.${prop.id}: invalid layer`);
      if (prop.layer === 'depth' && !Number.isFinite(prop.depthY)) {
        issues.push(`${roomId}.${prop.id}: depth prop missing numeric depthY`);
      }
      if (prop.layer === 'depth' && !prop.footprint) {
        issues.push(`${roomId}.${prop.id}: depth prop missing footprint`);
      }
      if (prop.footprint) {
        const f = prop.footprint;
        if (!(f.x1 < f.x2 && f.y1 < f.y2)) issues.push(`${roomId}.${prop.id}: footprint invalid`);
        if (Number.isFinite(prop.depthY) && Math.abs(prop.depthY - f.y2) > 0.001) {
          issues.push(`${roomId}.${prop.id}: depthY must equal footprint y2 (${f.y2})`);
        }
      }
      if (prop.spotId) propSpotIds.add(prop.spotId);
      for (const spot of wallSpots) {
        if (prop.layer === 'base' && !spot.overhead && rectsOverlap(prop, spot)) {
          issues.push(`${roomId}.${prop.id}: base prop overlaps wallSpot ${spot.spotId}`);
        }
      }
    }
    for (const spotId of propSpotIds) {
      if (mappedSpots.has(spotId)) {
        issues.push(`${roomId}.${spotId}: spot mapped more than once (also in ${mappedSpots.get(spotId)})`);
      }
      mappedSpots.set(spotId, roomId);
    }

    // ---- Seats, approaches & reachability across Tiers 0..3 ----
    const seats = layout.seats || {};
    const seatEntries = Object.entries(seats);
    for (const [seatId, seat] of seatEntries) {
      const app = seat.approach;
      if (!app || !Number.isFinite(app.x) || !Number.isFinite(app.y)) {
        issues.push(`${roomId}.${seatId}: missing approach point`);
        continue;
      }
      if (
        app.x < effectiveSeatBounds.minX ||
        app.x > effectiveSeatBounds.maxX ||
        app.y < effectiveSeatBounds.minY ||
        app.y > effectiveSeatBounds.maxY
      ) {
        issues.push(`${roomId}.${seatId}: approach (${app.x}, ${app.y}) outside wideWalkBounds`);
      }
      if (!Array.isArray(seat.slots) || seat.slots.length < 1) {
        issues.push(`${roomId}.${seatId}: must define at least 1 seat slot`);
      } else {
        for (const slot of seat.slots) {
          if (!slot || !Number.isFinite(slot.x) || !Number.isFinite(slot.y)) {
            issues.push(`${roomId}.${seatId}: invalid seat slot coordinates`);
          }
        }
        if (seat.slots.length >= 2) {
          const s0 = seat.slots[0];
          const s1 = seat.slots[1];
          if (Math.hypot(s1.x - s0.x, s1.y - s0.y) < 24) {
            issues.push(`${roomId}.${seatId}: seat slots are too close together`);
          }
        }
      }
    }
    for (let i = 0; i < seatEntries.length; i += 1) {
      for (let j = i + 1; j < seatEntries.length; j += 1) {
        const a = seatEntries[i][1].approach;
        const b = seatEntries[j][1].approach;
        if (a && b && Math.hypot(a.x - b.x, a.y - b.y) < 24) {
          issues.push(`${roomId}: seat approaches ${seatEntries[i][0]} and ${seatEntries[j][0]} overlap`);
        }
      }
    }

    const tierStates = [null, 0, 1, 2, 3];
    for (const tier of tierStates) {
      const tierMap = tier == null ? null : buildUniformTierMap(tier);
      const tierLabel = tier == null ? 'default' : `T${tier}`;
      const obstacles = getRoomObstacles(roomId, tierMap);
      const approaches = seatEntries
        .map(([seatId, seat]) => ({ seatId, app: seat.approach }))
        .filter((e) => e.app && Number.isFinite(e.app.x) && Number.isFinite(e.app.y));
      for (const { seatId, app } of approaches) {
        const obs = pointInPaddedObstacle(app.x, app.y, obstacles, 2);
        if (obs) {
          issues.push(
            `${roomId}.${seatId} [${tierLabel}]: approach (${app.x}, ${app.y}) overlaps padded obstacle ${obs.id} [${obs.x1},${obs.y1},${obs.x2},${obs.y2}]`,
          );
        }
      }
      if (approaches.length > 0) {
        const reachableWide = computeReachable(effectiveSeatBounds, obstacles, approaches[0].app);
        for (const { seatId, app } of approaches.slice(1)) {
          if (!reachableWide(app.x, app.y)) {
            issues.push(`${roomId}.${seatId} [${tierLabel}]: approach unreachable from ${approaches[0].seatId}`);
          }
        }
        const coreApproaches = approaches.filter(
          ({ app }) => app.x >= bounds.minX && app.x <= bounds.maxX && app.y >= bounds.minY && app.y <= bounds.maxY,
        );
        if (coreApproaches.length > 1) {
          const reachableCore = computeReachable(bounds, obstacles, coreApproaches[0].app);
          for (const { seatId, app } of coreApproaches.slice(1)) {
            if (!reachableCore(app.x, app.y)) {
              issues.push(`${roomId}.${seatId} [${tierLabel}]: core approach unreachable within walkBounds`);
            }
          }
        }
      }
    }

    // ---- Recessed seat depthY invariants ----
    if (roomId === 'living') {
      const sofaBase = propsById.get('living_sofa_base');
      const sofaBack = propsById.get('living_sofa_back');
      const sofaSeat = seats.seat_living_sofa;
      if (!sofaBase || sofaBase.layer !== 'base') {
        issues.push('living: living_sofa_base must be on base layer');
      }
      if (!sofaBack || !sofaSeat || !(sofaBack.depthY > sofaSeat.depthY)) {
        issues.push('living: living_sofa_back.depthY must be strictly greater than seat_living_sofa.depthY');
      }
      const tv = getLivingTvScreenRectFromLayout();
      if (
        tv.x !== EXPECTED_TV_RECT.x ||
        tv.y !== EXPECTED_TV_RECT.y ||
        tv.w !== EXPECTED_TV_RECT.w ||
        tv.h !== EXPECTED_TV_RECT.h
      ) {
        issues.push('living: tvScreenRect mismatch (must be {84,32,232,135})');
      }
      const tvSpot = wallSpots.find((s) => s.spotId === 'living_tv');
      if (!tvSpot || !tvSpot.aperture) {
        issues.push('living: living_tv wallSpot with aperture missing');
      } else {
        const ap = tvSpot.aperture;
        if (ap.x !== tv.x || ap.y !== tv.y || ap.w !== tv.w || ap.h !== tv.h) {
          issues.push('living: living_tv aperture must equal tvScreenRect');
        }
        if (!rectContains(tvSpot, ap)) issues.push('living: living_tv wallSpot must enclose the screen aperture');
      }
    }

    if (roomId === 'bath') {
      const tubBack = propsById.get('bath_tub_back');
      const tubFront = propsById.get('bath_tub_front');
      const tubSeat = seats.seat_bath_tub;
      if (!tubBack || tubBack.layer !== 'base') {
        issues.push('bath: bath_tub_back must be on base layer');
      }
      if (!tubFront || !tubSeat || !(tubFront.depthY > tubSeat.depthY)) {
        issues.push('bath: bath_tub_front.depthY must be strictly greater than seat_bath_tub.depthY');
      }
      if (!tubBack || !tubFront || tubBack.clipSplitY !== tubFront.clipSplitY) {
        issues.push('bath: bath_tub_back and bath_tub_front must share clipSplitY');
      }
    }
  }

  // ---- All 25 DECOR_SPOTS mapped to the correct room ----
  const catalogSpots = Array.isArray(DECOR_SPOTS) ? DECOR_SPOTS : [];
  if (catalogSpots.length !== 25) {
    issues.push(`catalog: expected 25 DECOR_SPOTS, found ${catalogSpots.length}`);
  }
  for (const spot of catalogSpots) {
    const mappedRoom = mappedSpots.get(spot.id);
    if (!mappedRoom) {
      issues.push(`spot ${spot.id}: not mapped in any wallSpots or props`);
    } else if (spot.roomId && spot.roomId !== mappedRoom) {
      issues.push(`spot ${spot.id}: mapped in ${mappedRoom} but catalog roomId is ${spot.roomId}`);
    }
  }
  const catalogIds = new Set(catalogSpots.map((s) => s.id));
  for (const spotId of mappedSpots.keys()) {
    if (!catalogIds.has(spotId)) issues.push(`spot ${spotId}: mapped in layout but missing from DECOR_SPOTS`);
  }

  return { ok: issues.length === 0, issues };
}
