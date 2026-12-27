// Honeycrumb Nook: Master Content, Co-Op Economy & Human Copy Catalog
// Strict Rules: ZERO raw system Unicode emojis, ZERO em-dashes, ZERO en-dashes, ZERO AI buzzwords.

export const ECONOMY_CONFIG = {
  starterCoins: 110,
  starterMaterials: { berries: 2, yarn: 2, oak: 2 },
  dreamJarChipStep: 25,
  gachaCrankCoins: 35,
  customVoucherCoins: 50,
  giftWrapAddonCoins: 10,
  mysteryBoxCoins: 40,
  coopActionBonusCoins: 5,
  doublePetBonusCoins: 10,
};

export const SKIN_TONES = [
  { id: 'peach', label: 'Porcelain Peach', fill: '#FFE8D6', shade: '#F3CDB3' },
  { id: 'warm',  label: 'Warm Apricot',    fill: '#FAD2B4', shade: '#E5B490' },
  { id: 'olive', label: 'Sunlit Olive',    fill: '#EAC29E', shade: '#CFA27B' },
  { id: 'honey', label: 'Golden Honey',    fill: '#DDA378', shade: '#C2855A' },
  { id: 'cocoa', label: 'Rich Cocoa',      fill: '#9E6847', shade: '#7E4F32' },
];

export const HAIR_COLORS = [
  { id: 'espresso',   label: 'Espresso',    fill: '#5C4033', hi: '#7E5B4B' },
  { id: 'chestnut',   label: 'Chestnut',    fill: '#A96846', hi: '#C98763' },
  { id: 'midnight',   label: 'Berry Ink',   fill: '#342A38', hi: '#55475C' },
  { id: 'strawberry', label: 'Auburn',      fill: '#C86D5E', hi: '#E28E7F' },
  { id: 'oat',        label: 'Honey Oat',   fill: '#D8B27C', hi: '#EED0A1' },
  { id: 'rose_milk',  label: 'Rose Milk',   fill: '#D98C9A', hi: '#F0B3BE' },
];

export const CLOSET_CATALOG = {
  hairs: [
    { id: 'hair_fluffy_crop',  name: 'Fluffy Crop',     coins: 0 },
    { id: 'hair_wavy_bob',     name: 'Wavy Bob',        coins: 0 },
    { id: 'hair_cinnamon_bun', name: 'Cinnamon Bun',    coins: 0 },
    { id: 'hair_twin_puffs',   name: 'Cozy Twin Puffs', coins: 0 },
  ],
  outfits: [
    { id: 'out_cream_knit',       name: 'Cream Knit Sweater', coins: 0,  color: '#FFF3DF', accent: '#D9A16C' },
    { id: 'out_baker_apron',      name: 'Sage Baker Apron',   coins: 25, color: '#98C379', accent: '#FFF8EE' },
    { id: 'out_gingham_overalls', name: 'Berry Overalls',     coins: 35, color: '#E899A2', accent: '#FFF6E8' },
    { id: 'out_matcha_cardigan',  name: 'Caramel Cardigan',   coins: 40, color: '#E08E6D', accent: '#8C582E' },
    { id: 'out_cloud_pajamas',    name: 'Moon Loungewear',    coins: 45, color: '#B9CCF0', accent: '#FFE680' },
    { id: 'out_raincoat_duck',    name: 'Duckling Raincoat',  coins: 50, color: '#FFE066', accent: '#F59E4C' },
    { id: 'out_sakura_kimono',    name: 'Sakura Kimono',      coins: 55, color: '#FAD4DC', accent: '#98C379' },
    { id: 'out_starry_hoodie',    name: 'Starlight Hoodie',   coins: 55, color: '#5B6799', accent: '#FFE588' },
  ],
  hats: [
    { id: 'hat_none',            name: 'No Hat',                coins: 0 },
    { id: 'hat_strawberry_clip', name: 'Berry Hairclip',        coins: 0 },
    { id: 'hat_cozy_beanie',     name: 'Pom-Pom Beanie',        coins: 20 },
    { id: 'hat_baker_toque',     name: 'Puff Baker Hat',        coins: 25 },
    { id: 'hat_durian_crown',    name: 'King Durian Crown',     coins: 30 },
    { id: 'hat_frog_beret',      name: 'Happy Frog Beret',      coins: 35 },
    { id: 'hat_cat_ears',        name: 'Plush Neko Ears',       coins: 35 },
    { id: 'hat_chef_beret_rose', name: 'Rose Patisserie Beret', coins: 40 },
    { id: 'hat_sleepy_nightcap', name: 'Starry Sleepy Cap',     coins: 40 },
    { id: 'hat_flower_crown',    name: 'Daisy Crown',           coins: 45 },
  ],
  props: [
    { id: 'prop_none',        name: 'Free Hands',           coins: 0 },
    { id: 'prop_warm_matcha', name: 'Warm Matcha',          coins: 0 },
    { id: 'prop_croissant',   name: 'Butter Croissant',     coins: 20 },
    { id: 'prop_boba_cup',    name: 'Brown Sugar Boba',     coins: 25 },
    { id: 'prop_berry_whisk', name: 'Frosted Whisk',        coins: 30 },
    { id: 'prop_love_letter', name: 'Wax-Seal Love Letter', coins: 30 },
    { id: 'prop_plush_bee',   name: 'Honeybee Plush',       coins: 40 },
  ],
};

export const ROOMS_CATALOG = [
  {
    id: 'bakery',
    shortLabel: 'Bakery',
    name: 'Bakery Nook',
    icon: 'roomBakery',
    unlockCoins: 0,
    desc: 'Warm cottage living room scented with brown butter, toasted oak, and fresh tea.',
    defaultWallId: 'wall_honey_plaster',
    defaultFloorId: 'floor_warm_oak',
    defaultSkyId: 'sky_meadow',
    defaultSceneSpotId: 'spot_lounge',
    walkBounds: { minX: 46, maxX: 356, minY: 258, maxY: 404 },
    spots: [
      {
        id: 'spot_window',
        roomId: 'bakery',
        shortLabel: 'Window',
        name: 'Bay Window Nook',
        anchor: { x: 214, y: 184 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'win_0', name: 'Pine Window Bench',     cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Morning Sunbeam Gaze',     desc: 'Simple pine bench bathed in warm cottage sunlight.' },
          { tier: 1, id: 'win_1', name: 'Sunlit Window Daybed',  cost: { coins: 60,  berries: 0, yarn: 2, oak: 0 }, sceneTitle: 'Shoulder-Lean Catnap',     desc: 'Deep cream cushion piled with gingham pillows and a knit throw.' },
          { tier: 2, id: 'win_2', name: 'Flower-Box Pastry Sill',cost: { coins: 110, berries: 2, yarn: 0, oak: 3 }, sceneTitle: 'Windowsill Pie & Bluebird', desc: 'Blooming strawberry flower box with scalloped cafe awning.' },
          { tier: 3, id: 'win_3', name: 'Stargazer Glass Alcove',cost: { coins: 175, berries: 0, yarn: 3, oak: 4 }, sceneTitle: 'Lantern Quilt Stargaze',   desc: 'Curved conservatory glass wrapped in ivy and brass lanterns.' },
        ],
      },
      {
        id: 'spot_counter',
        roomId: 'bakery',
        shortLabel: 'Counter',
        name: 'Cafe & Tea Counter',
        anchor: { x: 92, y: 256 },
        cameraFocus: 'lower',
        tiers: [
          { tier: 0, id: 'cnt_0', name: 'Gingham Tea Cart',            cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Warm Mug Clink',          desc: 'Upcycled wooden crate counter with whistling kettle and lace trim.' },
          { tier: 1, id: 'cnt_1', name: 'Honey-Oak Pastry Case',       cost: { coins: 65,  berries: 1, yarn: 0, oak: 2 }, sceneTitle: 'Macaron Taste-Test',      desc: 'Rounded oak bakery counter with glass pastry dome and chalkboard.' },
          { tier: 2, id: 'cnt_2', name: 'Copper Matcha & Espresso Bar',cost: { coins: 120, berries: 3, yarn: 0, oak: 3 }, sceneTitle: 'Heart Latte Art Reveal',  desc: 'Gleaming miniature copper espresso brewer and bamboo whisk tray.' },
          { tier: 3, id: 'cnt_3', name: 'Grand Patisserie Bar',        cost: { coins: 185, berries: 5, yarn: 0, oak: 3 }, sceneTitle: 'Shortcake Toast Together', desc: 'Cream marble counter with tiered shortcake stand and fresh peonies.' },
        ],
      },
      {
        id: 'spot_hearth',
        roomId: 'bakery',
        shortLabel: 'Hearth',
        name: 'Baking Hearth',
        anchor: { x: 334, y: 214 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'hrt_0', name: 'Cast-Iron Skillet Stove',  cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Skillet Pancake Toss',   desc: 'Compact cream two-burner stove with a seasoned pancake skillet.' },
          { tier: 1, id: 'hrt_1', name: 'Cottage Brick Bread Oven', cost: { coins: 70,  berries: 2, yarn: 0, oak: 2 }, sceneTitle: 'Fresh Loaf Aroma',       desc: 'Rounded whitewashed brick oven glowing with amber warmth.' },
          { tier: 2, id: 'hrt_2', name: 'Mint Country Baker Range', cost: { coins: 125, berries: 3, yarn: 2, oak: 0 }, sceneTitle: 'Sous-Chef Batter Whisk', desc: 'Pastel sage-mint vintage range with copper pots and simmering jam.' },
          { tier: 3, id: 'hrt_3', name: 'Honey-Tile Jam Hearth',    cost: { coins: 180, berries: 4, yarn: 0, oak: 4 }, sceneTitle: 'Cozy Baking Dance',      desc: 'Hand-painted honeybee tile arch with ribbon-tied berry jam pantry.' },
        ],
      },
      {
        id: 'spot_lounge',
        roomId: 'bakery',
        shortLabel: 'Lounge',
        name: 'Living Rug & Lounge',
        anchor: { x: 242, y: 344 },
        cameraFocus: 'lower',
        tiers: [
          { tier: 0, id: 'lng_0', name: 'Braided Rug & Poufs',         cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Cross-Legged Tea Chat', desc: 'Woven oval rag rug with plump floor cushions for two.' },
          { tier: 1, id: 'lng_1', name: 'Cloud-Plush Loveseat',        cost: { coins: 75,  berries: 0, yarn: 3, oak: 0 }, sceneTitle: 'Quilt Couch Snuggle',   desc: 'Overstuffed boucle loveseat draped with a patchwork heart quilt.' },
          { tier: 2, id: 'lng_2', name: 'Velvet Vinyl Reading Nest',   cost: { coins: 130, berries: 0, yarn: 4, oak: 2 }, sceneTitle: 'Slow Vinyl Sway',       desc: 'Scalloped berry rug, cozy settee, and spinning wooden record player.' },
          { tier: 3, id: 'lng_3', name: 'Starlight Pillow-Fort Canopy',cost: { coins: 190, berries: 2, yarn: 5, oak: 0 }, sceneTitle: 'Pillow-Fort Giggles',   desc: 'Linen canopy tent strung with warm bulbs and croissant cushions.' },
        ],
      },
      {
        id: 'spot_wall',
        roomId: 'bakery',
        shortLabel: 'Wall',
        name: 'Memory Wall & Eaves',
        anchor: { x: 82, y: 112 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'wal_0', name: 'Twine Photo Line',          cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Admiring Our Photos',      desc: 'Jute string with wooden clothespins holding your Polaroid memories.' },
          { tier: 1, id: 'wal_1', name: 'Fairy-Light Zakka Shelf',   cost: { coins: 55,  berries: 0, yarn: 1, oak: 2 }, sceneTitle: 'Hanging a New Memory',     desc: 'Honey-oak shelf with trailing pothos vine, tea jars, and warm bulbs.' },
          { tier: 2, id: 'wal_2', name: 'Heart Cuckoo & Botanicals', cost: { coins: 115, berries: 0, yarn: 2, oak: 3 }, sceneTitle: 'Cuckoo Heart Surprise',    desc: 'Carved wooden heart cuckoo clock and pressed wildflower frames.' },
          { tier: 3, id: 'wal_3', name: 'Sunburst Stained-Glass Wall',cost: { coins: 170, berries: 0, yarn: 4, oak: 4 }, sceneTitle: 'Golden Hour Keepsake Pose',desc: 'Honey-rose stained glass roundel casting warm rays over your album.' },
        ],
      },
    ],
  },
  {
    id: 'garden',
    shortLabel: 'Garden',
    name: 'Sunlit Garden Patio',
    icon: 'roomGarden',
    unlockCoins: 280,
    desc: 'Open-air stone terrace with climbing berry vines, sleepy pond ripples, and evening fireflies.',
    defaultWallId: 'wall_sage_botanical',
    defaultFloorId: 'floor_mossy_cobble',
    defaultSkyId: 'sky_sakura',
    defaultSceneSpotId: 'patio_swing',
    walkBounds: { minX: 46, maxX: 356, minY: 254, maxY: 404 },
    spots: [
      {
        id: 'patio_pergola',
        roomId: 'garden',
        shortLabel: 'Pergola',
        name: 'Berry & Lantern Pergola',
        anchor: { x: 204, y: 68 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'prg_0', name: 'Cedar Sun Trellis',            cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Dappled Shade Sip',         desc: 'Sun-warmed cedar rafters casting gentle afternoon stripes.' },
          { tier: 1, id: 'prg_1', name: 'Berry Vine & Edison Arbor',    cost: { coins: 90,  berries: 2, yarn: 0, oak: 2 }, sceneTitle: 'Petal Breeze Chat',         desc: 'Trailing strawberry vines strung with warm glass bulbs.' },
          { tier: 2, id: 'prg_2', name: 'Wisteria & Windchime Pergola', cost: { coins: 155, berries: 3, yarn: 2, oak: 3 }, sceneTitle: 'Twilight Tea Under Vines',  desc: 'Lavender blossom clusters and sea-glass chimes swaying overhead.' },
          { tier: 3, id: 'prg_3', name: 'Honey-Lantern Glass Arbor',    cost: { coins: 210, berries: 4, yarn: 3, oak: 4 }, sceneTitle: 'Firefly Garden Waltz',      desc: 'Conservatory glass canopy hung with brass honeybee lanterns.' },
        ],
      },
      {
        id: 'patio_swing',
        roomId: 'garden',
        shortLabel: 'Swing',
        name: 'Porch Bench Swing',
        anchor: { x: 114, y: 214 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'swg_0', name: 'Pine A-Frame Swing',      cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Slow Afternoon Sway',  desc: 'Sturdy pine two-seater hung from braided hemp rope.' },
          { tier: 1, id: 'swg_1', name: 'Gingham Cushion Swing',   cost: { coins: 95,  berries: 0, yarn: 3, oak: 2 }, sceneTitle: 'Feet-Up Garden Drift', desc: 'Plush bolsters and a warm knit throw over whitewashed oak.' },
          { tier: 2, id: 'swg_2', name: 'Rattan Lantern Loveseat', cost: { coins: 160, berries: 2, yarn: 3, oak: 3 }, sceneTitle: 'Lantern Glow Whisper', desc: 'Woven rattan basket swing beside an amber coach lantern.' },
          { tier: 3, id: 'swg_3', name: 'Rose-Canopy Daybed Swing',cost: { coins: 215, berries: 3, yarn: 4, oak: 3 }, sceneTitle: 'Rose-Scallop Cuddle',  desc: 'Striped awning wrapped in climbing blush roses and firefly jars.' },
        ],
      },
      {
        id: 'patio_pond',
        roomId: 'garden',
        shortLabel: 'Pond',
        name: 'Lily & Duckling Pond',
        anchor: { x: 318, y: 282 },
        cameraFocus: 'lower',
        tiers: [
          { tier: 0, id: 'pnd_0', name: 'Half-Barrel Water Basin',  cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Ripple Watching',       desc: 'Coopered oak tub with floating lily pads and river pebbles.' },
          { tier: 1, id: 'pnd_1', name: 'Mossy Stone Lily Pond',    cost: { coins: 100, berries: 2, yarn: 0, oak: 3 }, sceneTitle: 'Counting Calico Koi',   desc: 'Rounded river stones around blooming pink water lilies.' },
          { tier: 2, id: 'pnd_2', name: 'Bamboo Spout & Duck Pond', cost: { coins: 165, berries: 2, yarn: 1, oak: 4 }, sceneTitle: 'Waddling Visitors',     desc: 'Trickling bamboo water spout visited by two tiny ducks.' },
          { tier: 3, id: 'pnd_3', name: 'Footbridge & Stone Lantern',cost: { coins: 220, berries: 3, yarn: 2, oak: 5 }, sceneTitle: 'Make a Pebble Wish',   desc: 'Arched garden footbridge and glowing stone Yukimi lantern.' },
        ],
      },
      {
        id: 'patio_picnic',
        roomId: 'garden',
        shortLabel: 'Picnic',
        name: 'Garden Picnic Spot',
        anchor: { x: 158, y: 368 },
        cameraFocus: 'lower',
        tiers: [
          { tier: 0, id: 'pic_0', name: 'Gingham Picnic Cloth',    cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Clover Patch Snack',     desc: 'Checkered cloth spread flat with a wicker bread basket.' },
          { tier: 1, id: 'pic_1', name: 'Low Oak Tea Table',       cost: { coins: 85,  berries: 2, yarn: 2, oak: 1 }, sceneTitle: 'Sharing Fresh Berries',  desc: 'Folding honey-oak table set with fruit tarts and floor poufs.' },
          { tier: 2, id: 'pic_2', name: 'Parasol Mosaic Bistro',   cost: { coins: 150, berries: 4, yarn: 2, oak: 2 }, sceneTitle: 'Breezy Bistro Afternoon',desc: 'Mosaic cafe table shaded by a scalloped cream parasol.' },
          { tier: 3, id: 'pic_3', name: 'High-Tea Harvest Table',  cost: { coins: 205, berries: 5, yarn: 3, oak: 3 }, sceneTitle: 'Sunlit Tea Party',       desc: 'Lace-draped garden table with tiered shortcake and tea lights.' },
        ],
      },
    ],
  },
  {
    id: 'loft',
    shortLabel: 'Loft',
    name: 'Starlight Attic Loft',
    icon: 'roomLoft',
    unlockCoins: 420,
    desc: 'Cozy upstairs A-frame hideaway with slanted beams, skylight stars, vinyl records, and plushies.',
    defaultWallId: 'wall_starry_midnight',
    defaultFloorId: 'floor_white_birch',
    defaultSkyId: 'sky_rainy',
    defaultSceneSpotId: 'loft_bed',
    walkBounds: { minX: 48, maxX: 352, minY: 260, maxY: 402 },
    spots: [
      {
        id: 'loft_skylight',
        roomId: 'loft',
        shortLabel: 'Skylight',
        name: 'Slanted Roof Skylight',
        anchor: { x: 200, y: 112 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'sky_0', name: 'Pine Attic Casement',    cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Cloud Spotting Together', desc: 'Tilted pine roof window propped open to crisp night air.' },
          { tier: 1, id: 'sky_1', name: 'Hanging Prism Skylight', cost: { coins: 105, berries: 0, yarn: 2, oak: 3 }, sceneTitle: 'Raindrop Listening',      desc: 'Linen roll shade and glass crystal air-plant prisms.' },
          { tier: 2, id: 'sky_2', name: 'Brass Telescope Perch',  cost: { coins: 170, berries: 1, yarn: 2, oak: 4 }, sceneTitle: 'Tracing Constellations',  desc: 'Gleaming brass telescope aimed through the roof glass.' },
          { tier: 3, id: 'sky_3', name: 'Astral Conservatory',    cost: { coins: 230, berries: 2, yarn: 4, oak: 5 }, sceneTitle: 'Midnight Meteor Wish',    desc: 'Stained-glass spandrels, star garlands, and plush sill bench.' },
        ],
      },
      {
        id: 'loft_shelf',
        roomId: 'loft',
        shortLabel: 'Plush Shelf',
        name: 'Plushie & Book Cubbies',
        anchor: { x: 70, y: 192 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'shf_0', name: 'Stacked Apple Crates',      cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Reading Side by Side',  desc: 'Wooden cubbies displaying your clawed plushies and books.' },
          { tier: 1, id: 'shf_1', name: 'Stepped Gable Bookcase',    cost: { coins: 100, berries: 1, yarn: 2, oak: 3 }, sceneTitle: 'Plushie Lineup Check',  desc: 'Six gingham-backed oak cubbies built into the roof slope.' },
          { tier: 2, id: 'shf_2', name: 'Lit Curio Plush Hutch',     cost: { coins: 165, berries: 2, yarn: 3, oak: 4 }, sceneTitle: 'Warm Shelf Glow',       desc: 'Eight-cubby walnut display with cozy top puck lights.' },
          { tier: 3, id: 'shf_3', name: 'Starlight Plushie Gallery', cost: { coins: 220, berries: 3, yarn: 4, oak: 5 }, sceneTitle: 'Collector Pride Pose',  desc: 'Velvet-lined trophy bookcase with brass rolling ladder.' },
        ],
      },
      {
        id: 'loft_vinyl',
        roomId: 'loft',
        shortLabel: 'Projector',
        name: 'Vinyl & Star Projector',
        anchor: { x: 334, y: 214 },
        cameraFocus: 'upper',
        tiers: [
          { tier: 0, id: 'vin_0', name: 'Suitcase Turntable Crate', cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Sharing One Song',       desc: 'Portable record player spinning on an apple crate.' },
          { tier: 1, id: 'vin_1', name: 'Walnut Hi-Fi & Star Lamp', cost: { coins: 110, berries: 1, yarn: 2, oak: 3 }, sceneTitle: 'Picking Tonight Record', desc: 'Warm stereo console with brass star-projection lamp.' },
          { tier: 2, id: 'vin_2', name: 'Planetarium Orb Booth',    cost: { coins: 175, berries: 2, yarn: 4, oak: 3 }, sceneTitle: 'Ceiling Stargaze',       desc: 'Tube amp and crystal projector casting rafters full of stars.' },
          { tier: 3, id: 'vin_3', name: ' Brass Horn Observatory',  cost: { coins: 225, berries: 2, yarn: 5, oak: 4 }, sceneTitle: 'Slow Sock-Foot Dance',   desc: 'Morning-glory gramophone and drifting golden nebula beams.' },
        ],
      },
      {
        id: 'loft_bed',
        roomId: 'loft',
        shortLabel: 'Cloud Bed',
        name: 'Eaves Cloud Floor-Bed',
        anchor: { x: 244, y: 352 },
        cameraFocus: 'lower',
        tiers: [
          { tier: 0, id: 'bed_0', name: 'Tatami Futon Nest',      cost: { coins: 0,   berries: 0, yarn: 0, oak: 0 }, sceneTitle: 'Late-Night Whisper',      desc: 'Woven straw mat with puffy cotton futon and twin bolsters.' },
          { tier: 1, id: 'bed_1', name: 'Marshmallow Cloud Bed',  cost: { coins: 115, berries: 0, yarn: 4, oak: 2 }, sceneTitle: 'Sleepy Forehead Rest',    desc: 'Scalloped boucle cloud frame piled with heart pillows.' },
          { tier: 2, id: 'bed_2', name: 'Reading Lamp Daybed',    cost: { coins: 180, berries: 2, yarn: 5, oak: 2 }, sceneTitle: 'One More Chapter',        desc: 'Curved oak headboard, moon pillow, and brass reading lamp.' },
          { tier: 3, id: 'bed_3', name: 'Starlight Canopy Cloud', cost: { coins: 240, berries: 3, yarn: 6, oak: 3 }, sceneTitle: 'Tucked Under Starlight',  desc: 'Sheer voile canopy hung with glowing moon-and-star bulbs.' },
        ],
      },
    ],
  },
];

export const ROOM_SPOTS = ROOMS_CATALOG.flatMap((room) => room.spots);

export const WALLPAPERS = [
  { id: 'wall_honey_plaster',    name: 'Honey Cottage Plaster', coins: 0,  primary: '#FFF9F0', secondary: '#C8D7BE', trim: '#D59E69', pattern: 'wainscot',  desc: 'Warm bakery plaster with sage tongue-and-groove paneling.' },
  { id: 'wall_butter_gingham',   name: 'Buttercream Gingham',   coins: 0,  primary: '#FFFDF5', secondary: '#FFE999', trim: '#DFAA74', pattern: 'gingham',   desc: 'Soft woven picnic checks that brighten cloudy mornings.' },
  { id: 'wall_sage_botanical',   name: 'Pressed Sage Botanical',coins: 35, primary: '#F4F8EE', secondary: '#BFD4B0', trim: '#B8895A', pattern: 'botanical', desc: 'Hand-stamped olive sprigs and chamomile buds on cream.' },
  { id: 'wall_strawberry_cream', name: 'Strawberry Cream',      coins: 40, primary: '#FFF7F8', secondary: '#F2919E', trim: '#D99E82', pattern: 'berry',     desc: 'Wild strawberries and cream ticking stripes on blush.' },
  { id: 'wall_cottage_brick',    name: 'Limewashed Brick',      coins: 45, primary: '#FBF1E6', secondary: '#E6B89C', trim: '#A9714B', pattern: 'brick',     desc: 'Sun-warmed clay bricks softened with chalky mortar.' },
  { id: 'wall_matcha_stripe',    name: 'Kyoto Matcha Stripe',   coins: 50, primary: '#F7FAF0', secondary: '#CBE0B4', trim: '#B58858', pattern: 'stripe',    desc: 'Calm vertical matcha and oat patisserie ribbons.' },
  { id: 'wall_peach_shoji',      name: 'Apricot Shoji Lattice', coins: 55, primary: '#FFF6EE', secondary: '#F5C29F', trim: '#C88355', pattern: 'shoji',     desc: 'Cedar lattice frames backed with warm mulberry paper.' },
  { id: 'wall_starry_midnight',  name: 'Midnight Constellations',coins: 65,primary: '#2D3354', secondary: '#FFE79B', trim: '#6D5448', pattern: 'starry',    desc: 'Deep twilight indigo brushed with tiny gold-leaf stars.' },
];

export const FLOORINGS = [
  { id: 'floor_warm_oak',         name: 'Honey-Oak Planks',       coins: 0,  primary: '#D9A16C', secondary: '#CE925C', pattern: 'oak',        desc: 'Wide timber floorboards polished smooth by bare feet.' },
  { id: 'floor_terracotta_check', name: 'Terracotta Cafe Check',  coins: 0,  primary: '#DF8A65', secondary: '#FFF3DE', pattern: 'terracotta', desc: 'Baked clay and buttermilk squares holding afternoon sun.' },
  { id: 'floor_white_birch',      name: 'Nordic Cream Birch',     coins: 35, primary: '#FAF2E6', secondary: '#EADCC8', pattern: 'birch',      desc: 'Airy pale birch planks that bounce soft daylight around.' },
  { id: 'floor_mossy_cobble',     name: 'Mossy River Cobble',     coins: 45, primary: '#DFD8CA', secondary: '#88AF6E', pattern: 'cobble',     desc: 'Rounded patio stones cushioned with velvet green moss.' },
  { id: 'floor_clover_lawn',      name: 'Sunlit Clover Lawn',     coins: 50, primary: '#9EC87E', secondary: '#7CA95D', pattern: 'clover',     desc: 'Springy meadow turf dotted with three-leaf clovers.' },
  { id: 'floor_starlit_slate',    name: 'Starlit Evening Slate',  coins: 60, primary: '#535C7A', secondary: '#343A50', pattern: 'slate',      desc: 'Smooth blue-slate flagstones flecked with golden glints.' },
];

export const SKY_VIEWS = [
  { id: 'sky_meadow', name: 'Rolling Clover Meadow', coins: 0,  primary: '#BCE2F8', secondary: '#9EC486', desc: 'Puffy clouds drifting over sunlit hills and wildflowers.' },
  { id: 'sky_sakura', name: 'Sakura Blossom Park',   coins: 45, primary: '#F8E3EE', secondary: '#FFB7C5', desc: 'Pink cherry blossoms drifting gently past the glass.' },
  { id: 'sky_harbor', name: 'Lighthouse Harbor Sea', coins: 55, primary: '#A6D7F8', secondary: '#72B5DC', desc: 'Sparkling waves, bobbing sailboat, and coastal lighthouse.' },
  { id: 'sky_rainy',  name: 'Rainy Lantern Town',    coins: 65, primary: '#9AB0C2', secondary: '#FFE285', desc: 'Silver raindrops on glass over glowing amber rooftops.' },
];

export const PETS_CATALOG = [
  { id: 'pet_cat',   defaultName: 'Miso',    species: 'Calico Cat',      coins: 0,   soundCue: 'purr',  desc: 'Sunbeam loaf supervisor who claims warm cushions.' },
  { id: 'pet_duck',  defaultName: 'Pudding', species: 'Chubby Duckling', coins: 130, soundCue: 'quack', desc: 'Round buttercup waddler with big plans and tiny feet.' },
  { id: 'pet_corgi', defaultName: 'Brioche', species: 'Corgi Pup',       coins: 140, soundCue: 'bark',  desc: 'Wiggle-butt optimist famous for full floorboard sploots.' },
  { id: 'pet_bunny', defaultName: 'Mochi',   species: 'Lop Bunny',       coins: 150, soundCue: 'boop',  desc: 'Velvet-eared marshmallow who does sudden happy hops.' },
  { id: 'pet_capy',  defaultName: 'Yuzu',    species: 'Capybara',        coins: 180, soundCue: 'purr',  desc: 'Unbothered zen roommate who balances fruit on its snout.' },
];

export const PET_ACCESSORIES = [
  { id: 'pacc_none',        name: 'Just Fluff',     coins: 0,  slot: 'none', desc: 'Pure brushed coat ready for chin scratches.' },
  { id: 'pacc_bell_collar', name: 'Brass Bell',     coins: 15, slot: 'neck', desc: 'Red ribbon collar with a cheerful golden bell.' },
  { id: 'pacc_gingham_bow', name: 'Gingham Bow',    coins: 20, slot: 'neck', desc: 'Checkered picnic ribbon tied in a neat bow.' },
  { id: 'pacc_straw_hat',   name: 'Straw Sunhat',   coins: 25, slot: 'head', desc: 'Tiny woven garden boater with a berry band.' },
  { id: 'pacc_frog_hood',   name: 'Frog Knit Hood', coins: 30, slot: 'head', desc: 'Hand-knit frog bonnet to match your frog berets.' },
  { id: 'pacc_yuzu_fruit',  name: 'Balanced Yuzu',  coins: 35, slot: 'head', desc: 'A golden citrus fruit resting calmly on top.' },
];

export const JUKEBOX_TRACKS = [
  { id: 'track_none',    title: 'Quiet Cottage',      coins: 0,  icon: 'soundOff',  desc: 'Peaceful cottage quiet with tactile cozy sounds.' },
  { id: 'track_rain',    title: 'Rain on Skylight',   coins: 45, icon: 'windowView',desc: 'Gentle raindrop patter with distant warm chords.' },
  { id: 'track_hearth',  title: 'Crackling Hearth',   coins: 50, icon: 'roomBakery',desc: 'Soft glowing fireplace warmth and timber snaps.' },
  { id: 'track_lullaby', title: 'Honey Music Box',    coins: 60, icon: 'musicNote', desc: 'Slow rotating brass-pin music box lullaby.' },
  { id: 'track_cafe',    title: 'Sunday Lo-Fi Chimes',coins: 95, icon: 'jukebox',   desc: 'Mellow electric-piano chords and wind chimes.' },
];

export const LOVE_COUPONS = [
  { id: 'vch_takeout',        title: 'Guilt-Free Takeout Night', detail: 'Zero dishes tonight. Your favorite spot is on me!',         tone: 'terracotta', icon: 'gift' },
  { id: 'vch_shoulder_rub',   title: '15-Min Shoulder Rub',      detail: 'Cozy lamp light, warm hands, and no clock watching.',       tone: 'rose',       icon: 'heart' },
  { id: 'vch_movie_pick',     title: 'You Pick Tonight Movie',   detail: 'Full remote control, zero vetoes, and fresh popcorn.',      tone: 'blueberry',  icon: 'sparkle' },
  { id: 'vch_boba_run',       title: 'Boba Run on Me',           detail: 'Your exact sweetness and toppings delivered to you.',       tone: 'matcha',     icon: 'matcha' },
  { id: 'vch_breakfast_bed',  title: 'Breakfast in Bed',         detail: 'Warm pancakes, fresh fruit, and a slow morning.',           tone: 'butter',     icon: 'pancake' },
  { id: 'vch_chore_pass',     title: 'One Chore Skip Pass',      detail: 'Hand over your least favorite chore today, guilt-free.',    tone: 'matcha',     icon: 'check' },
  { id: 'vch_sweet_treat',    title: 'Late-Night Dessert Run',   detail: 'Cake or ice cream whenever a craving strikes.',             tone: 'rose',       icon: 'cake' },
  { id: 'vch_golden_stroll',  title: 'Phone-Free Evening Walk',  detail: 'Phones stay in pockets while we wander together.',          tone: 'butter',     icon: 'sunset' },
];

export const CLAW_PLUSHIES = [
  { id: 'plush_toast_bunny',   name: 'Toast Bunny',   rarity: 'common',   primary: '#F5CE93', accent: '#F7A8B2' },
  { id: 'plush_matcha_frog',   name: 'Matcha Frog',   rarity: 'common',   primary: '#97C97E', accent: '#F29CA3' },
  { id: 'plush_sleepy_duck',   name: 'Sleepy Duck',   rarity: 'uncommon', primary: '#FFE47A', accent: '#A8C7F0' },
  { id: 'plush_croissant_cat', name: 'Croissant Cat', rarity: 'uncommon', primary: '#EDA756', accent: '#FCE0B0' },
  { id: 'plush_boba_bear',     name: 'Boba Bear',     rarity: 'rare',     primary: '#D7A376', accent: '#B392D4' },
  { id: 'plush_durian_cub',    name: 'Durian Cub',    rarity: 'rare',     primary: '#FCE49C', accent: '#A9BA4B' },
];

export const EMOTES = [
  { id: 'heart_bloom', key: '1', label: 'Love',   icon: 'heart',      verb: 'sent warm hearts!' },
  { id: 'wave',        key: '2', label: 'Wave',   icon: 'emoteSmile', verb: 'waved from across the room!' },
  { id: 'sparkle_yay', key: '3', label: 'Yay!',   icon: 'sparkle',    verb: 'cheered happily!' },
  { id: 'shy_blush',   key: '4', label: 'Blush',  icon: 'heart',      verb: 'turned all rosy-cheeked!' },
  { id: 'cozy_giggle', key: '5', label: 'Giggle', icon: 'musicNote',  verb: 'let out a happy little laugh!' },
  { id: 'sleepy_moon', key: '6', label: 'Sleepy', icon: 'moon',       verb: 'is ready for a shoulder nap.' },
  { id: 'curious',     key: '7', label: 'Hmm?',   icon: 'chat',       verb: 'tilted their head curiously!' },
  { id: 'blow_kiss',   key: '8', label: 'Kiss',   icon: 'heart',      verb: 'blew a floating kiss across the room!' },
];

export const COOP_ACTIONS = [
  { id: 'hug',         label: 'Hug',         icon: 'hug',      poseId: 'hug',      bonusCoins: 5, toast: 'Tiny hug delivered. Extra warm!' },
  { id: 'boop',        label: 'Nose Boop',   icon: 'boop',     poseId: 'boop',     bonusCoins: 5, toast: 'Boop! Nose officially poked.' },
  { id: 'high_five',   label: 'High-Five',   icon: 'highFive', poseId: 'highfive', bonusCoins: 5, toast: 'Crisp high-five! Teamwork makes the jam work.' },
  { id: 'happy_dance', label: 'Happy Dance', icon: 'dance',    poseId: 'dance',    bonusCoins: 5, toast: 'Spinning across the floorboards in wool socks!' },
  { id: 'share_tea',   label: 'Share Tea',   icon: 'matcha',   poseId: 'tea',      bonusCoins: 5, toast: 'Ceramic mugs clinked without spilling a drop!' },
];

export const MINIGAMES_CATALOG = [
  { id: 'durian',      name: 'Tropical Durian Drop', icon: 'durian',   tag: 'Her Favorite!', cta: 'Drop Fruits',   tone: 'terracotta', desc: 'Drop and merge 10 tropical fruits up to King Durian!' },
  { id: 'tiles',       name: 'Bakery 3-Tile Tray',   icon: 'tiles',    tag: 'Co-Op 2x',      cta: 'Match Tiles',   tone: 'rose',       desc: 'Tap 3 matching wooden cafe tiles at your own pace.' },
  { id: 'pantry',      name: 'Pantry Shelf Sort',    icon: 'shelf',    tag: 'Co-Op 2x',      cta: 'Tidy Shelves',  tone: 'matcha',     desc: 'Line up 3 matching jars to ribbon-wrap gift boxes.' },
  { id: 'teaMerge',    name: 'Tea-Table 4x4 Merge',  icon: 'teaMerge', tag: 'New!',          cta: 'Brew & Merge',  tone: 'blueberry',  desc: 'Merge cafe treats on a 4x4 cloth to serve cravings.' },
  { id: 'plushieClaw', name: 'Honest Plushie Claw',  icon: 'claw',     tag: 'Win Plushies!', cta: 'Scoop Plushie', tone: 'butter',     desc: 'Fair brass claw that unlocks plushies for your shelf!' },
  { id: 'pancake',     name: 'Sunlit Pancake Stack', icon: 'pancake',  tag: 'Quick 20s',     cta: 'Stack Warm',    tone: 'oat',        desc: 'One-tap fluffy pancakes with partner spatula saves.' },
];

export const COUNTER_TREATS = [
  { id: 'warm_matcha',      name: 'Warm Oat Matcha',  icon: 'matcha' },
  { id: 'honey_pancakes',   name: 'Honey Pancakes',   icon: 'pancake' },
  { id: 'shortcake_slice',  name: 'Berry Shortcake',  icon: 'cake' },
  { id: 'butter_croissant', name: 'Flaky Croissant',  icon: 'croissant' },
];

export const NOTE_PRESETS = [
  'Saved you a warm matcha!',
  'Pull up a stool, I saved the sunny spot.',
  'No thoughts, just soft socks and happy to see you.',
  'Grab a mug and hop in. The pets miss you!',
];

export const HUMAN_GREETINGS = [
  'Oh hey! You brought the good weather.',
  'Pull up a stool. I saved you the sunny spot.',
  'I swept the rug twice and immediately dropped a crumb.',
  'There you are! Miso was starting to gossip.',
  'No thoughts, just soft socks and happy to see you.',
];

export function getRoomConfig(roomId) {
  return ROOMS_CATALOG.find((r) => r.id === roomId) || ROOMS_CATALOG[0];
}

export function getSpotConfig(spotId) {
  return ROOM_SPOTS.find((s) => s.id === spotId) || ROOM_SPOTS[0];
}

export function getSpotTierConfig(spotId, tier) {
  const spot = getSpotConfig(spotId);
  return spot.tiers[tier] || spot.tiers[0];
}
