// Second Home: Master Content, Co-Op Economy & Human Copy Catalog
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
  faces: [
    { id: 'face_cozy_smile',     name: 'Classic Cozy Smile',  coins: 0,  funny: false },
    { id: 'face_sparkle_eyes',   name: 'Soft Sparkle Eyes',   coins: 0,  funny: false },
    { id: 'face_cool_smirk',     name: 'Cool Calm Smirk',     coins: 0,  funny: false },
    { id: 'face_cheeky_cat',     name: 'Cheeky Cat',          coins: 0,  funny: true },
    { id: 'face_derpy_blep',     name: 'Derpy Blep',          coins: 0,  funny: true },
    { id: 'face_grumpy_pout',    name: 'Grumpy Pout',         coins: 0,  funny: true },
    { id: 'face_sleepy_drool',   name: 'Sleepy Drool',        coins: 0,  funny: true },
    { id: 'face_smug_gremlin',   name: 'Smug Gremlin Grin',   coins: 0,  funny: true },
    { id: 'face_starstruck',     name: 'Starstruck Fan',      coins: 15, funny: false },
    { id: 'face_dramatic_shock', name: 'Dramatic Shock',      coins: 15, funny: true },
    { id: 'face_shy_swirl',      name: 'Shy Blushing Swirl',  coins: 20, funny: true },
    { id: 'face_cool_shades',    name: 'Cool Shades Wink',    coins: 25, funny: true },
    { id: 'face_kissy_blush',    name: 'Kissy Blush',         coins: 20, funny: false },
    { id: 'face_heart_eyes',     name: 'Heart Eyes',          coins: 25, funny: false },
    { id: 'face_tiny_uwu',       name: 'Tiny Uwu',            coins: 20, funny: true },
    { id: 'face_sun_grin',       name: 'Sunny Resort Grin',   coins: 35, funny: false, destinationId: 'dest_beach' },
  ],
  hairs: [
    // Masculine (6 + 3 new)
    { id: 'hair_curtain_flow',   name: 'Messy Curtain Flow',  coins: 0,  styleTag: 'masculine' },
    { id: 'hair_textured_quiff', name: 'Textured Quiff',      coins: 0,  styleTag: 'masculine' },
    { id: 'hair_clean_fade',     name: 'Clean Fade Crop',     coins: 0,  styleTag: 'masculine' },
    { id: 'hair_side_part_soft', name: 'Side-Part Soft Boy',  coins: 0,  styleTag: 'masculine' },
    { id: 'hair_spiky_tuft',     name: 'Spiky Cozy Tuft',     coins: 20, styleTag: 'masculine' },
    { id: 'hair_wolf_cut',       name: 'Tousled Wolf Cut',    coins: 30, styleTag: 'masculine' },
    { id: 'hair_boy_curls',      name: 'Soft Cloud Curls',    coins: 30, styleTag: 'masculine' },
    { id: 'hair_beach_messy',    name: 'Sea Breeze Tousle',   coins: 40, styleTag: 'masculine', destinationId: 'dest_beach' },
    { id: 'hair_winter_fluff',   name: 'Snowy Fluffy Mop',    coins: 50, styleTag: 'masculine', destinationId: 'dest_alps' },
    // Feminine (6 + 2 new)
    { id: 'hair_wavy_bob',       name: 'Wavy Bob',            coins: 0,  styleTag: 'feminine' },
    { id: 'hair_cinnamon_bun',   name: 'Cinnamon Top Bun',    coins: 0,  styleTag: 'feminine' },
    { id: 'hair_long_waves',     name: 'Long Soft Waves',     coins: 0,  styleTag: 'feminine' },
    { id: 'hair_twin_puffs',     name: 'Cozy Twin Puffs',     coins: 0,  styleTag: 'feminine' },
    { id: 'hair_side_braid',     name: 'Honey Side Braid',    coins: 25, styleTag: 'feminine' },
    { id: 'hair_high_ponytail',  name: 'Bouncy High Ponytail',coins: 30, styleTag: 'feminine' },
    { id: 'hair_french_wave',    name: 'Parisian Soft Wave',  coins: 45, styleTag: 'feminine', destinationId: 'dest_paris' },
    { id: 'hair_ribbon_halfup',  name: 'Sakura Ribbon Half-Up',coins: 50, styleTag: 'feminine', destinationId: 'dest_kyoto' },
    { id: 'hair_mediterranean_waves', name: 'Aegean Breeze Waves', coins: 55, styleTag: 'feminine', destinationId: 'dest_santorini' },
    // Cozy / Unisex (4 + 2 new)
    { id: 'hair_fluffy_crop',    name: 'Fluffy Sprout Crop',  coins: 0,  styleTag: 'cozy' },
    { id: 'hair_curly_cloud',    name: 'Curly Cloud Halo',    coins: 0,  styleTag: 'cozy' },
    { id: 'hair_half_up_knot',   name: 'Barista Top Knot',    coins: 20, styleTag: 'cozy' },
    { id: 'hair_cozy_shag',      name: 'Indie Shag Cut',      coins: 25, styleTag: 'cozy' },
    { id: 'hair_space_buns',     name: 'Twin Mochi Buns',     coins: 35, styleTag: 'cozy' },
    { id: 'hair_nordic_braid',   name: 'Nordic Snow Braid',   coins: 55, styleTag: 'cozy', destinationId: 'dest_aurora' },
  ],
  outfits: [
    { id: 'out_cream_knit',       name: 'Cream Knit Sweater', coins: 0,  color: '#FFF3DF', accent: '#D9A16C' },
    { id: 'out_cottage_denim',    name: 'Denim Work Jacket',  coins: 0,  color: '#6F8FAF', accent: '#E8C48B' },
    { id: 'out_forest_flannel',   name: 'Pine Plaid Flannel', coins: 0,  color: '#6E8F6B', accent: '#F6E7D1' },
    { id: 'out_baker_apron',      name: 'Sage Baker Apron',   coins: 25, color: '#98C379', accent: '#FFF8EE' },
    { id: 'out_barista_vest',     name: 'Espresso Cafe Vest', coins: 30, color: '#6F4E3E', accent: '#FFF3DF' },
    { id: 'out_gingham_overalls', name: 'Berry Overalls',     coins: 35, color: '#E899A2', accent: '#FFF6E8' },
    { id: 'out_matcha_cardigan',  name: 'Caramel Cardigan',   coins: 40, color: '#E08E6D', accent: '#8C582E' },
    { id: 'out_cloud_pajamas',    name: 'Moon Loungewear',    coins: 45, color: '#B9CCF0', accent: '#FFE680' },
    { id: 'out_raincoat_duck',    name: 'Duckling Raincoat',  coins: 50, color: '#FFE066', accent: '#F59E4C' },
    { id: 'out_sakura_kimono',    name: 'Sakura Kimono',      coins: 55, color: '#FAD4DC', accent: '#98C379' },
    { id: 'out_starry_hoodie',    name: 'Starlight Hoodie',   coins: 55, color: '#5B6799', accent: '#FFE588' },
    { id: 'out_mint_polo',        name: 'Mint Weekend Polo',  coins: 40, color: '#9ED8C1', accent: '#FFF8EE' },
    { id: 'out_peach_sundress',   name: 'Peach Picnic Dress', coins: 45, color: '#FFC3A6', accent: '#FFF6E8' },
    { id: 'out_teddy_fleece',     name: 'Teddy Sherpa Fleece',coins: 50, color: '#D4A97E', accent: '#FFF2DC' },
    { id: 'out_picnic_sweater',   name: 'Strawberry Knit',    coins: 45, color: '#F5B8C4', accent: '#89BE76' },
    { id: 'out_paris_trench',     name: 'Paris Trench Coat',  coins: 85, color: '#E8CAA0', accent: '#B85B68', destinationId: 'dest_paris' },
    { id: 'out_paris_stripe',     name: 'Breton Cafe Tee',    coins: 70, color: '#FFFDF7', accent: '#5D7CA6', destinationId: 'dest_paris' },
    { id: 'out_beach_aloha',      name: 'Coral Aloha Shirt',  coins: 75, color: '#7ED6DF', accent: '#FF9E9E', destinationId: 'dest_beach' },
    { id: 'out_beach_sundress',   name: 'Lagoon Sundress',    coins: 85, color: '#9AE0F5', accent: '#FFE27A', destinationId: 'dest_beach' },
    { id: 'out_kyoto_yukata',     name: 'Kyoto Blossom Yukata',coins: 95, color: '#FAD0DC', accent: '#E86F7A', destinationId: 'dest_kyoto' },
    { id: 'out_kyoto_haori',      name: 'Indigo Matcha Haori',coins: 90, color: '#556898', accent: '#9AD48E', destinationId: 'dest_kyoto' },
    { id: 'out_alps_parka',       name: 'Snowdrop Fur Parka', coins: 105,color: '#C7E0FA', accent: '#FFFFFF', destinationId: 'dest_alps' },
    { id: 'out_alps_fairisle',    name: 'Alpine Knit Sweater',coins: 95, color: '#E88383', accent: '#FFF9EE', destinationId: 'dest_alps' },
    { id: 'out_santorini_linen',  name: 'Aegean Linen Set',   coins: 95, color: '#F6FAFF', accent: '#3B78C8', destinationId: 'dest_santorini' },
    { id: 'out_nordic_star_knit', name: 'Aurora Star Knit',   coins: 110,color: '#3F5D78', accent: '#8CE8D0', destinationId: 'dest_aurora' },
  ],
  hats: [
    { id: 'hat_none',            name: 'No Hat',                coins: 0 },
    { id: 'hat_strawberry_clip', name: 'Berry Hairclip',        coins: 0 },
    { id: 'hat_corduroy_cap',    name: 'Cafe Corduroy Cap',     coins: 0 },
    { id: 'hat_cozy_beanie',     name: 'Pom-Pom Beanie',        coins: 20 },
    { id: 'hat_baker_toque',     name: 'Puff Baker Hat',        coins: 25 },
    { id: 'hat_durian_crown',    name: 'King Durian Crown',     coins: 30 },
    { id: 'hat_frog_beret',      name: 'Happy Frog Beret',      coins: 35 },
    { id: 'hat_cat_ears',        name: 'Plush Neko Ears',       coins: 35 },
    { id: 'hat_chef_beret_rose', name: 'Rose Patisserie Beret', coins: 40 },
    { id: 'hat_sleepy_nightcap', name: 'Starry Sleepy Cap',     coins: 40 },
    { id: 'hat_flower_crown',    name: 'Daisy Crown',           coins: 45 },
    { id: 'hat_straw_boater',    name: 'Straw Boater',          coins: 35 },
    { id: 'hat_bunny_hood',      name: 'Lop Bunny Hood',        coins: 45 },
    { id: 'hat_bucket_sage',     name: 'Sage Bucket Hat',       coins: 30 },
    { id: 'hat_heart_headband',  name: 'Twin Heart Band',       coins: 35 },
    { id: 'hat_sailor_cap',      name: 'Pastel Sailor Cap',     coins: 40 },
    { id: 'hat_toast_clip',      name: 'Butter Toast Clip',     coins: 30 },
    { id: 'hat_paris_beret',     name: 'Velvet Paris Beret',    coins: 65, destinationId: 'dest_paris' },
    { id: 'hat_beach_sunhat',    name: 'Ribbon Sunhat',         coins: 65, destinationId: 'dest_beach' },
    { id: 'hat_kyoto_kitsune',   name: 'Festival Fox Mask',     coins: 75, destinationId: 'dest_kyoto' },
    { id: 'hat_alps_earmuffs',   name: 'Fluffy Snow Earmuffs',  coins: 80, destinationId: 'dest_alps' },
    { id: 'hat_laurel_wreath',   name: 'Golden Laurel Crown',   coins: 80, destinationId: 'dest_santorini' },
    { id: 'hat_aurora_fur_hood', name: 'Nordic Fur-Trim Hood',  coins: 90, destinationId: 'dest_aurora' },
  ],
  props: [
    { id: 'prop_none',           name: 'Free Hands',            coins: 0 },
    { id: 'prop_warm_matcha',    name: 'Warm Matcha',           coins: 0 },
    { id: 'prop_croissant',      name: 'Butter Croissant',      coins: 20 },
    { id: 'prop_boba_cup',       name: 'Brown Sugar Boba',      coins: 25 },
    { id: 'prop_berry_whisk',    name: 'Frosted Whisk',         coins: 30 },
    { id: 'prop_love_letter',    name: 'Wax-Seal Love Letter',  coins: 30 },
    { id: 'prop_plush_bee',      name: 'Honeybee Plush',        coins: 40 },
    { id: 'prop_bouquet',        name: 'Tiny Tulip Bouquet',    coins: 35 },
    { id: 'prop_polaroid_cam',   name: 'Pastel Instant Cam',    coins: 45 },
    { id: 'prop_strawberry_milk',name: 'Strawberry Milk',       coins: 30 },
    { id: 'prop_donut_box',      name: 'Sprinkle Donut',        coins: 35 },
    { id: 'prop_sparkler',       name: 'Golden Sparkler',       coins: 40 },
    { id: 'prop_plush_bear',     name: 'Caramel Teddy',         coins: 45 },
    { id: 'prop_paris_baguette', name: 'Warm Baguette Bag',     coins: 60, destinationId: 'dest_paris' },
    { id: 'prop_beach_coconut',  name: 'Sunny Coconut Drink',   coins: 60, destinationId: 'dest_beach' },
    { id: 'prop_kyoto_dango',    name: 'Sakura Dango Stick',    coins: 70, destinationId: 'dest_kyoto' },
    { id: 'prop_alps_cocoa',     name: 'Marshmallow Cocoa',     coins: 75, destinationId: 'dest_alps' },
    { id: 'prop_lemon_gelato',   name: 'Aegean Lemon Gelato',   coins: 75, destinationId: 'dest_santorini' },
    { id: 'prop_star_lantern',   name: 'Aurora Glass Lantern',  coins: 85, destinationId: 'dest_aurora' },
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
    walkBounds: { minX: 46, maxX: 356, minY: 258, maxY: 426 },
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
    walkBounds: { minX: 46, maxX: 356, minY: 254, maxY: 426 },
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
    walkBounds: { minX: 48, maxX: 352, minY: 260, maxY: 426 },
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
          { tier: 2, id: 'vin_2', name: 'Brass Horn Gramophone',  cost: { coins: 175, berries: 2, yarn: 4, oak: 3 }, sceneTitle: 'Ceiling Stargaze',       desc: 'Morning-glory gramophone and crystal orb casting rafters full of stars.' },
          { tier: 3, id: 'vin_3', name: 'Observatory Jukebox',    cost: { coins: 225, berries: 2, yarn: 5, oak: 4 }, sceneTitle: 'Slow Sock-Foot Dance',   desc: 'Glowing arched vintage jukebox filling the loft with golden nebula tunes.' },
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
  { id: 'wall_honey_plaster',     name: 'Honey Cottage Plaster', coins: 0,  primary: '#FFF9F0', secondary: '#C8D7BE', trim: '#D59E69', pattern: 'wainscot',  desc: 'Warm bakery plaster with sage tongue-and-groove paneling.' },
  { id: 'wall_butter_gingham',    name: 'Buttercream Gingham',   coins: 0,  primary: '#FFFDF5', secondary: '#FFE999', trim: '#DFAA74', pattern: 'gingham',   desc: 'Soft woven picnic checks that brighten cloudy mornings.' },
  { id: 'wall_sage_botanical',    name: 'Pressed Sage Botanical',coins: 35, primary: '#F4F8EE', secondary: '#BFD4B0', trim: '#B8895A', pattern: 'botanical', desc: 'Hand-stamped olive sprigs and chamomile buds on cream.' },
  { id: 'wall_strawberry_cream',  name: 'Strawberry Cream',      coins: 40, primary: '#FFF7F8', secondary: '#F2919E', trim: '#D99E82', pattern: 'berry',     desc: 'Wild strawberries and cream ticking stripes on blush.' },
  { id: 'wall_cottage_brick',     name: 'Limewashed Brick',      coins: 45, primary: '#FBF1E6', secondary: '#E6B89C', trim: '#A9714B', pattern: 'brick',     desc: 'Sun-warmed clay bricks softened with chalky mortar.' },
  { id: 'wall_matcha_stripe',     name: 'Kyoto Matcha Stripe',   coins: 50, primary: '#F7FAF0', secondary: '#CBE0B4', trim: '#B58858', pattern: 'stripe',    desc: 'Calm vertical matcha and oat patisserie ribbons.' },
  { id: 'wall_peach_shoji',       name: 'Apricot Shoji Lattice', coins: 55, primary: '#FFF6EE', secondary: '#F5C29F', trim: '#C88355', pattern: 'shoji',     desc: 'Cedar lattice frames backed with warm mulberry paper.' },
  { id: 'wall_starry_midnight',   name: 'Midnight Constellations',coins: 65,primary: '#2D3354', secondary: '#FFE79B', trim: '#6D5448', pattern: 'starry',    desc: 'Deep twilight indigo brushed with tiny gold-leaf stars.' },
  { id: 'wall_lavender_toile',    name: 'Lavender Toile',        coins: 60, primary: '#F6F1FC', secondary: '#C9B3E8', trim: '#9B82BA', pattern: 'botanical', desc: 'Dreamy lilac blossom motifs on soft whipped cream.' },
  { id: 'wall_sunflower_tile',    name: 'Sunflower Tile',        coins: 55, primary: '#FFFBE8', secondary: '#F7D265', trim: '#C8924C', pattern: 'gingham',   desc: 'Sunny butter-gold cottage tiles radiating warm cheer.' },
  { id: 'wall_paris_bistro',      name: 'Parisian Bistro Wall',  coins: 65, primary: '#FDF4F6', secondary: '#F0B6C2', trim: '#C78A93', pattern: 'wainscot',  desc: 'Classic Haussmann blush paneling brought home from Paris.', destinationId: 'dest_paris' },
  { id: 'wall_coastal_beadboard', name: 'Coral Cove Beadboard',  coins: 65, primary: '#EEFAFC', secondary: '#9BDCE3', trim: '#C8A57B', pattern: 'stripe',    desc: 'Breezy sea-glass beadboard straight from Coral Cove.', destinationId: 'dest_beach' },
  { id: 'wall_kyoto_shoji',       name: 'Sakura Shoji Screen',   coins: 75, primary: '#FFF6F8', secondary: '#F6B8CA', trim: '#BA7860', pattern: 'shoji',     desc: 'Blossom-tinted cedar shoji screens from Kyoto.', destinationId: 'dest_kyoto' },
  { id: 'wall_chalet_timber',     name: 'Alpine Chalet Timber',  coins: 80, primary: '#F5E7D6', secondary: '#C9966E', trim: '#8F5B3A', pattern: 'brick',     desc: 'Cozy honey-cedar cabin logs from Snowdrop Alps.', destinationId: 'dest_alps' },
  { id: 'wall_santorini_lime',    name: 'Santorini Limewash',    coins: 85, primary: '#FAFBFD', secondary: '#9EC5F2', trim: '#3B78C8', pattern: 'wainscot',  desc: 'Sun-bright whitewashed plaster and cobalt trim from Santorini.', destinationId: 'dest_santorini' },
  { id: 'wall_nordic_spruce',     name: 'Aurora Spruce Panel',   coins: 95, primary: '#3A4B6C', secondary: '#76D4BE', trim: '#293550', pattern: 'starry',    desc: 'Twilight cabin wall glowing with northern mint stars.', destinationId: 'dest_aurora' },
];

export const FLOORINGS = [
  { id: 'floor_warm_oak',         name: 'Honey-Oak Planks',       coins: 0,  primary: '#D9A16C', secondary: '#CE925C', pattern: 'oak',        desc: 'Wide timber floorboards polished smooth by bare feet.' },
  { id: 'floor_terracotta_check', name: 'Terracotta Cafe Check',  coins: 0,  primary: '#DF8A65', secondary: '#FFF3DE', pattern: 'terracotta', desc: 'Baked clay and buttermilk squares holding afternoon sun.' },
  { id: 'floor_white_birch',      name: 'Nordic Cream Birch',     coins: 35, primary: '#FAF2E6', secondary: '#EADCC8', pattern: 'birch',      desc: 'Airy pale birch planks that bounce soft daylight around.' },
  { id: 'floor_mossy_cobble',     name: 'Mossy River Cobble',     coins: 45, primary: '#DFD8CA', secondary: '#88AF6E', pattern: 'cobble',     desc: 'Rounded patio stones cushioned with velvet green moss.' },
  { id: 'floor_clover_lawn',      name: 'Sunlit Clover Lawn',     coins: 50, primary: '#9EC87E', secondary: '#7CA95D', pattern: 'clover',     desc: 'Springy meadow turf dotted with three-leaf clovers.' },
  { id: 'floor_starlit_slate',    name: 'Starlit Evening Slate',  coins: 60, primary: '#535C7A', secondary: '#343A50', pattern: 'slate',      desc: 'Smooth blue-slate flagstones flecked with golden glints.' },
  { id: 'floor_rose_terrazzo',    name: 'Rose Cream Terrazzo',    coins: 65, primary: '#FAE7EC', secondary: '#E89EB0', pattern: 'slate',      desc: 'Cream terrazzo stone speckled with rose and honey chips.' },
  { id: 'floor_paris_parquet',    name: 'Paris Herringbone',      coins: 70, primary: '#D89E68', secondary: '#C48450', pattern: 'oak',        desc: 'Golden French parquet boards from a Parisian terrace.', destinationId: 'dest_paris' },
  { id: 'floor_beach_deck',       name: 'Sunbleached Boardwalk',  coins: 70, primary: '#F3DFBE', secondary: '#D9BC8E', pattern: 'birch',      desc: 'Warm sandy driftwood planks from Coral Cove Beach.', destinationId: 'dest_beach' },
  { id: 'floor_tatami_weave',     name: 'Kyoto Woven Tatami',     coins: 80, primary: '#D8DFAA', secondary: '#B6C282', pattern: 'terracotta', desc: 'Soft green rush mats framed in warm espresso trim.', destinationId: 'dest_kyoto' },
  { id: 'floor_chalet_pine',      name: 'Snowdrop Hearth Pine',   coins: 85, primary: '#B97E56', secondary: '#96613E', pattern: 'oak',        desc: 'Rich fireside pine floorboards from the Alps chalet.', destinationId: 'dest_alps' },
  { id: 'floor_aegean_mosaic',    name: 'Aegean Tile Mosaic',     coins: 90, primary: '#F2F7FC', secondary: '#4C88D4', pattern: 'slate',      desc: 'Crisp sunlit white and cobalt tilework from Santorini.', destinationId: 'dest_santorini' },
  { id: 'floor_frost_cedar',      name: 'Aurora Frost Cedar',     coins: 95, primary: '#A8B8C8', secondary: '#7C93AA', pattern: 'birch',      desc: 'Cool silvered cedar planks from the northern fjord dome.', destinationId: 'dest_aurora' },
];

export const SKY_VIEWS = [
  { id: 'sky_meadow',         name: 'Rolling Clover Meadow', coins: 0,  primary: '#BCE2F8', secondary: '#9EC486', desc: 'Puffy clouds drifting over sunlit hills and wildflowers.' },
  { id: 'sky_sakura',         name: 'Sakura Blossom Park',   coins: 45, primary: '#F8E3EE', secondary: '#FFB7C5', desc: 'Pink cherry blossoms drifting gently past the glass.' },
  { id: 'sky_harbor',         name: 'Lighthouse Harbor Sea', coins: 55, primary: '#A6D7F8', secondary: '#72B5DC', desc: 'Sparkling waves, bobbing sailboat, and coastal lighthouse.' },
  { id: 'sky_rainy',          name: 'Rainy Lantern Town',    coins: 65, primary: '#9AB0C2', secondary: '#FFE285', desc: 'Silver raindrops on glass over glowing amber rooftops.' },
  { id: 'sky_aurora_glow',    name: 'Pastel Aurora Sky',     coins: 95, primary: '#7F9CE0', secondary: '#9BF0D2', desc: 'Gentle mint and lavender ribbons glowing above twilight clouds.' },
  { id: 'sky_paris_twilight', name: 'Parisian Rose Dusk',    coins: 75, primary: '#F6C2D0', secondary: '#FFE2A8', desc: 'Soft rose sky framing the twinkling Eiffel silhouette.', destinationId: 'dest_paris' },
  { id: 'sky_coral_cove',     name: 'Coral Cove Horizon',    coins: 75, primary: '#8CE2ED', secondary: '#FFE79A', desc: 'Sunny pastel lagoon waves and gentle sea clouds.', destinationId: 'dest_beach' },
  { id: 'sky_kyoto_lanterns', name: 'Kyoto Lantern Evening', coins: 85, primary: '#F5C4D4', secondary: '#FFD684', desc: 'Glowing evening lanterns drifting under pink sakura boughs.', destinationId: 'dest_kyoto' },
  { id: 'sky_alpine_peaks',   name: 'Snowdrop Peak Vista',   coins: 90, primary: '#BDDDF8', secondary: '#FFFFFF', desc: 'Crisp blue skies over sparkling snow-capped alpine peaks.', destinationId: 'dest_alps' },
  { id: 'sky_aegean_sunset',  name: 'Aegean Dome Sunset',    coins: 95, primary: '#FFAFA0', secondary: '#5C98E0', desc: 'Warm peach sunset spilling over cobalt domes and sea.', destinationId: 'dest_santorini' },
  { id: 'sky_aurora_fjord',   name: 'Fjord Aurora Ribbons',  coins: 110,primary: '#2F467A', secondary: '#80F2CA', desc: 'Dancing emerald and lavender lights above snowy pines.', destinationId: 'dest_aurora' },
];

export const PETS_CATALOG = [
  { id: 'pet_cat',      defaultName: 'Miso',    species: 'Calico Cat',      coins: 0,   soundCue: 'purr',  desc: 'Sunbeam loaf supervisor who claims warm cushions.' },
  { id: 'pet_duck',     defaultName: 'Pudding', species: 'Chubby Duckling', coins: 130, soundCue: 'quack', desc: 'Round buttercup waddler with big plans and tiny feet.' },
  { id: 'pet_corgi',    defaultName: 'Brioche', species: 'Corgi Pup',       coins: 140, soundCue: 'bark',  desc: 'Wiggle-butt optimist famous for full floorboard sploots.' },
  { id: 'pet_bunny',    defaultName: 'Mochi',   species: 'Lop Bunny',       coins: 150, soundCue: 'boop',  desc: 'Velvet-eared marshmallow who does sudden happy hops.' },
  { id: 'pet_capy',     defaultName: 'Yuzu',    species: 'Capybara',        coins: 180, soundCue: 'purr',  desc: 'Unbothered zen roommate who balances fruit on its snout.' },
  { id: 'pet_shiba',    defaultName: 'Kibo',    species: 'Shiba Pup',       coins: 180, soundCue: 'bark',  desc: 'Smiling toasted loaf with a curly cinnamon-roll tail.' },
  { id: 'pet_redpanda', defaultName: 'Maple',   species: 'Red Panda',       coins: 220, soundCue: 'purr',  desc: 'Fluffy striped tail acrobat who loves warm apple slices.' },
  { id: 'pet_otter',    defaultName: 'Pebble',  species: 'Sea Otter',       coins: 260, soundCue: 'boop',  desc: 'Hand-holding river buddy who guards a lucky pastel shell.' },
];

export const PET_ACCESSORIES = [
  { id: 'pacc_none',           name: 'Just Fluff',      coins: 0,  slot: 'none', desc: 'Pure brushed coat ready for chin scratches.' },
  { id: 'pacc_bell_collar',    name: 'Brass Bell',      coins: 15, slot: 'neck', desc: 'Red ribbon collar with a cheerful golden bell.' },
  { id: 'pacc_gingham_bow',    name: 'Gingham Bow',     coins: 20, slot: 'neck', desc: 'Checkered picnic ribbon tied in a neat bow.' },
  { id: 'pacc_straw_hat',      name: 'Straw Sunhat',    coins: 25, slot: 'head', desc: 'Tiny woven garden boater with a berry band.' },
  { id: 'pacc_frog_hood',      name: 'Frog Knit Hood',  coins: 30, slot: 'head', desc: 'Hand-knit frog bonnet to match your frog berets.' },
  { id: 'pacc_yuzu_fruit',     name: 'Balanced Yuzu',   coins: 35, slot: 'head', desc: 'A golden citrus fruit resting calmly on top.' },
  { id: 'pacc_sailor_kerchief',name: 'Sailor Kerchief', coins: 40, slot: 'neck', desc: 'Crisp sky-blue sailor scarf tied for cozy adventures.' },
  { id: 'pacc_tiny_crown',     name: 'Tiny Gold Crown', coins: 55, slot: 'head', desc: 'Mini jeweled crown for the ruler of the living rug.' },
  { id: 'pacc_paris_beret',    name: 'Mini Paris Beret',coins: 55, slot: 'head', desc: 'Rose velvet beret picked up in Paris Terrace.', destinationId: 'dest_paris' },
  { id: 'pacc_beach_lei',      name: 'Hibiscus Lei',    coins: 55, slot: 'neck', desc: 'Sunny flower garland from Coral Cove Beach.', destinationId: 'dest_beach' },
  { id: 'pacc_kyoto_bell',     name: 'Shrine Silk Bell',coins: 65, slot: 'neck', desc: 'Vermilion silk cord and charm bell from Kyoto.', destinationId: 'dest_kyoto' },
  { id: 'pacc_alps_muffler',   name: 'Alpine Muffler',  coins: 70, slot: 'neck', desc: 'Plush striped winter scarf from Snowdrop Alps.', destinationId: 'dest_alps' },
  { id: 'pacc_sailor_mini',    name: 'Aegean Sailor Cap',coins: 75, slot: 'head', desc: 'Tiny cobalt-and-white cap from Santorini Sunset.', destinationId: 'dest_santorini' },
  { id: 'pacc_reindeer_antlers',name:'Knit Antler Band', coins: 80, slot: 'head', desc: 'Fuzzy reindeer antler headband from Aurora Fjords.', destinationId: 'dest_aurora' },
];

export const JUKEBOX_TRACKS = [
  { id: 'track_none',    title: 'Quiet Cottage',      coins: 0,  icon: 'soundOff',  desc: 'Peaceful cottage quiet with tactile cozy sounds.' },
  { id: 'track_rain',    title: 'Rain on Skylight',   coins: 45, icon: 'windowView',desc: 'Gentle raindrop patter with distant warm chords.' },
  { id: 'track_hearth',  title: 'Crackling Hearth',   coins: 50, icon: 'roomBakery',desc: 'Soft glowing fireplace warmth and timber snaps.' },
  { id: 'track_lullaby', title: 'Honey Music Box',    coins: 0,  icon: 'musicNote', desc: 'Slow rotating brass-pin music box lullaby.' },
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
  { id: 'hug',           label: 'Hug',          icon: 'hug',       poseId: 'hug',      bonusCoins: 5, toast: 'Tiny hug delivered. Extra warm!' },
  { id: 'hold_hands',    label: 'Hold Hands',   icon: 'holdHands', poseId: 'idle',     bonusCoins: 0, toast: 'Holding hands! Tap anywhere to stroll together.' },
  { id: 'cheek_kiss',    label: 'Cheek Kiss',   icon: 'cheekKiss', poseId: 'kiss',     bonusCoins: 5, toast: 'Mwah! A sweet kiss right on the cheek.' },
  { id: 'forehead_boop', label: 'Forehead',     icon: 'sparkle',   poseId: 'boop',     bonusCoins: 5, toast: 'Gentle forehead rest. Extra cozy vibes.' },
  { id: 'cuddle_sit',    label: 'Cuddle',       icon: 'cuddle',    poseId: 'seated',   bonusCoins: 5, toast: 'Cuddled up together on the comfiest spot!' },
  { id: 'slow_dance',    label: 'Slow Sway',    icon: 'musicNote', poseId: 'sway',     bonusCoins: 5, toast: 'Slow dancing side by side in warm socks.' },
  { id: 'couple_selfie', label: 'Selfie',       icon: 'selfie',    poseId: 'celebrate',bonusCoins: 5, toast: 'Say cheese! Saved a Polaroid to our Scrapbook.' },
  { id: 'boop',          label: 'Nose Boop',    icon: 'boop',      poseId: 'boop',     bonusCoins: 5, toast: 'Boop! Nose officially poked.' },
  { id: 'high_five',     label: 'High-Five',    icon: 'highFive',  poseId: 'highfive', bonusCoins: 5, toast: 'Crisp high-five! Teamwork makes the jam work.' },
  { id: 'happy_dance',   label: 'Happy Dance',  icon: 'dance',     poseId: 'dance',    bonusCoins: 5, toast: 'Spinning across the floorboards in wool socks!' },
  { id: 'share_tea',     label: 'Share Tea',    icon: 'matcha',    poseId: 'tea',      bonusCoins: 5, toast: 'Ceramic mugs clinked without spilling a drop!' },
];

export const TRAVEL_DESTINATIONS = [
  {
    id: 'dest_paris',
    shortLabel: 'Paris',
    name: 'Paris Terrace',
    icon: 'eiffel',
    airportCode: 'CDG',
    flightNo: 'SH-104',
    gate: 'A2',
    postcardImg: './assets/travel/dest-paris.webp',
    ticketCoins: 90,
    extendCoins: 45,
    durationMs: 20 * 60 * 1000,
    extendDurationMs: 15 * 60 * 1000,
    stampLabel: 'Parisian Cafe',
    themeColor: '#F7C6D0',
    desc: 'Balcony bistro overlooking the twinkling Eiffel Tower with limited Parisian fashion.',
    gameProp: { id: 'paris_cart', gameId: 'blockBake', label: 'Boulangerie Cart' },
    walkBounds: { minX: 46, maxX: 356, minY: 256, maxY: 414 },
  },
  {
    id: 'dest_beach',
    shortLabel: 'Beach',
    name: 'Coral Cove Beach',
    icon: 'palmTree',
    airportCode: 'OGG',
    flightNo: 'SH-208',
    gate: 'B4',
    postcardImg: './assets/travel/dest-beach.webp',
    ticketCoins: 110,
    extendCoins: 55,
    durationMs: 20 * 60 * 1000,
    extendDurationMs: 15 * 60 * 1000,
    stampLabel: 'Coral Cove',
    themeColor: '#9CE3E6',
    desc: 'Turquoise lagoon waves, striped cabana shade, and limited sunny beachwear.',
    gameProp: { id: 'beach_tiki', gameId: 'bobaPop', label: 'Smoothie Boba Bar' },
    walkBounds: { minX: 46, maxX: 356, minY: 254, maxY: 414 },
  },
  {
    id: 'dest_kyoto',
    shortLabel: 'Kyoto',
    name: 'Kyoto Sakura Bridge',
    icon: 'torii',
    airportCode: 'KIX',
    flightNo: 'SH-312',
    gate: 'C1',
    postcardImg: './assets/travel/dest-kyoto.webp',
    ticketCoins: 140,
    extendCoins: 70,
    durationMs: 20 * 60 * 1000,
    extendDurationMs: 15 * 60 * 1000,
    stampLabel: 'Kyoto Blossoms',
    themeColor: '#FBC2D4',
    desc: 'Vermilion shrine bridge, drifting cherry petals, and limited yukata souvenirs.',
    gameProp: { id: 'kyoto_tea', gameId: 'matchaPour', label: 'Riverside Tea Stand' },
    walkBounds: { minX: 46, maxX: 356, minY: 256, maxY: 414 },
  },
  {
    id: 'dest_alps',
    shortLabel: 'Alps',
    name: 'Snowdrop Alps Chalet',
    icon: 'alpinePeak',
    airportCode: 'ZRH',
    flightNo: 'SH-419',
    gate: 'D3',
    postcardImg: './assets/travel/dest-alps.webp',
    ticketCoins: 170,
    extendCoins: 85,
    durationMs: 20 * 60 * 1000,
    extendDurationMs: 15 * 60 * 1000,
    stampLabel: 'Snowdrop Peak',
    themeColor: '#C5DDF8',
    desc: 'Fairy-lit timber chalet with snowy peaks, cocoa hearth, and cozy winter gear.',
    gameProp: { id: 'alps_cocoa', gameId: 'kayaToast', label: 'Chalet Griddle Bar' },
    walkBounds: { minX: 46, maxX: 356, minY: 256, maxY: 414 },
  },
  {
    id: 'dest_santorini',
    shortLabel: 'Santorini',
    name: 'Santorini Sunset',
    icon: 'sunset',
    airportCode: 'JTR',
    flightNo: 'SH-527',
    gate: 'E2',
    postcardImg: './assets/travel/dest-santorini.webp',
    ticketCoins: 190,
    extendCoins: 95,
    durationMs: 20 * 60 * 1000,
    extendDurationMs: 15 * 60 * 1000,
    stampLabel: 'Aegean Domes',
    themeColor: '#B8D8FA',
    desc: 'Whitewashed cliff domes, magenta bougainvillea, golden waves, and Greek linen gear.',
    gameProp: { id: 'santorini_gelato', gameId: 'teaMerge', label: 'Gelato & Lemon Cart' },
    walkBounds: { minX: 46, maxX: 356, minY: 256, maxY: 414 },
  },
  {
    id: 'dest_aurora',
    shortLabel: 'Aurora',
    name: 'Aurora Fjords',
    icon: 'sparkle',
    airportCode: 'KEF',
    flightNo: 'SH-633',
    gate: 'F1',
    postcardImg: './assets/travel/dest-aurora.webp',
    ticketCoins: 210,
    extendCoins: 105,
    durationMs: 20 * 60 * 1000,
    extendDurationMs: 15 * 60 * 1000,
    stampLabel: 'Northern Lights',
    themeColor: '#A9EAD8',
    desc: 'Shimmering northern lights over a glowing glass igloo dome and Nordic knitwear.',
    gameProp: { id: 'aurora_waffle', gameId: 'pancake', label: 'Campfire Waffle Stand' },
    walkBounds: { minX: 46, maxX: 356, minY: 256, maxY: 414 },
  },
];

export const TRAVEL_BUCKET_LIST = [
  { id: 'tb_first_flight', label: 'Take Your First Flight',    desc: 'Stamp 1 destination in your passport.',     coins: 25, kind: 'stamps',   target: 1 },
  { id: 'tb_photo_snap',   label: 'Snap a Trip Polaroid',      desc: 'Take a couple photo while traveling.',      coins: 25, kind: 'photos',   target: 1 },
  { id: 'tb_souvenir_1',   label: 'Bring Home a Souvenir',     desc: 'Own 1 limited destination exclusive item.', coins: 30, kind: 'souvenirs',target: 1 },
  { id: 'tb_visit_3',      label: 'Stamp 3 Dream Cities',      desc: 'Collect 3 different passport ink stamps.',  coins: 50, kind: 'stamps',   target: 3 },
  { id: 'tb_all_6',        label: 'World Tour Sweethearts',    desc: 'Collect all 6 destination stamps!',         coins: 100,kind: 'stamps',   target: 6 },
];

export const FURNITURE_GAME_LINKS = {
  bakery_stove:     { gameId: 'kayaToast',   walkX: 316, walkY: 282, label: 'Stove',               quip: 'Firing up the stove for kaya toast!' },
  bakery_kettle:    { gameId: 'matchaPour',  walkX: 112, walkY: 338, label: 'Tea Kettle',          quip: 'Warming the kettle for matcha latte art!' },
  bakery_pancake:   { gameId: 'pancake',     walkX: 182, walkY: 298, label: 'Pastry Counter',      quip: 'Stacking fluffy sunlit pancakes!' },
  garden_pond:      { gameId: 'lanternFish', walkX: 240, walkY: 292, label: 'Koi Pond',            quip: 'Casting a glowing bobber in the pond!' },
  garden_bento:     { gameId: 'bentoPack',   walkX: 146, walkY: 332, label: 'Picnic Basket',       quip: 'Packing a cute ribbon-tie bento!' },
  garden_fruit:     { gameId: 'durian',      walkX: 88,  walkY: 288, label: 'Fruit Crate',         quip: 'Let us merge fruits up to King Durian!' },
  loft_claw:        { gameId: 'plushieClaw', walkX: 116, walkY: 278, label: 'Plushie Shelf',       quip: 'Warming up the honest plushie claw!' },
  loft_boba:        { gameId: 'bobaPop',     walkX: 292, walkY: 282, label: 'Boba Snack Tray',     quip: 'Mixing chewy pearls for Boba Pop!' },
  paris_cart:       { gameId: 'blockBake',   walkX: 152, walkY: 290, label: 'Boulangerie',         quip: 'Baking honeycomb biscuits in Paris!' },
  beach_tiki:       { gameId: 'bobaPop',     walkX: 152, walkY: 290, label: 'Smoothie Bar',        quip: 'Popping tropical pearls at the cove!' },
  kyoto_tea:        { gameId: 'matchaPour',  walkX: 152, walkY: 290, label: 'Tea Stand',           quip: 'Whisking silky matcha by the bridge!' },
  alps_cocoa:       { gameId: 'kayaToast',   walkX: 304, walkY: 334, label: 'Chalet Griddle',      quip: 'Toasting warm chalet slices by the fire!' },
  santorini_gelato: { gameId: 'teaMerge',    walkX: 152, walkY: 290, label: 'Gelato Cart',         quip: 'Scooping citrus gelato by the sea!' },
  aurora_waffle:    { gameId: 'pancake',     walkX: 304, walkY: 334, label: 'Waffle Stand',        quip: 'Flipping warm waffles under the aurora!' },
};

export function getDestinationConfig(destId) {
  return TRAVEL_DESTINATIONS.find((d) => d.id === destId) || null;
}

export function isDestinationId(id) {
  return Boolean(TRAVEL_DESTINATIONS.some((d) => d.id === id));
}

export function getDestinationExclusives(destId) {
  const result = [];
  const pushAll = (list, kind, category) => {
    for (const item of list || []) {
      if (item && item.destinationId === destId) {
        result.push({ ...item, kind, category });
      }
    }
  };
  pushAll(CLOSET_CATALOG.outfits, 'closet', 'outfits');
  pushAll(CLOSET_CATALOG.hats, 'closet', 'hats');
  pushAll(CLOSET_CATALOG.props, 'closet', 'props');
  pushAll(CLOSET_CATALOG.hairs, 'closet', 'hairs');
  pushAll(CLOSET_CATALOG.faces, 'closet', 'faces');
  pushAll(PET_ACCESSORIES, 'petAcc', 'petAcc');
  pushAll(WALLPAPERS, 'wall', 'walls');
  pushAll(FLOORINGS, 'floor', 'floors');
  pushAll(SKY_VIEWS, 'sky', 'skies');
  return result;
}

export const MINIGAMES_CATALOG = [
  { id: 'durian',      name: 'Tropical Durian Drop',    icon: 'durian',      tag: 'Her Favorite!', cta: 'Drop Fruits',   tone: 'terracotta', desc: 'Drop and merge 10 tropical fruits up to King Durian!',            starThresholds: [180, 480, 900] },
  { id: 'tiles',       name: 'Bakery 3-Tile Tray',      icon: 'tiles',       tag: 'Co-Op 2x',      cta: 'Match Tiles',   tone: 'rose',       desc: 'Tap 3 matching wooden cafe tiles at your own pace.',               starThresholds: [12, 24, 36] },
  { id: 'pantry',      name: 'Pantry Shelf Sort',       icon: 'shelf',       tag: 'Co-Op 2x',      cta: 'Tidy Shelves',  tone: 'matcha',     desc: 'Line up 3 matching jars to ribbon-wrap gift boxes.',               starThresholds: [2, 4, 6] },
  { id: 'teaMerge',    name: 'Tea-Table 4x4 Merge',     icon: 'teaMerge',    tag: 'Cozy Classic',  cta: 'Brew & Merge',  tone: 'blueberry',  desc: 'Merge cafe treats on a 4x4 cloth to serve cravings.',              starThresholds: [220, 520, 950] },
  { id: 'plushieClaw', name: 'Honest Plushie Claw',     icon: 'claw',        tag: 'Win Plushies!', cta: 'Scoop Plushie', tone: 'butter',     desc: 'Fair brass claw that unlocks plushies for your shelf!',            starThresholds: [1, 2, 4] },
  { id: 'pancake',     name: 'Sunlit Pancake Stack',    icon: 'pancake',     tag: 'Quick 20s',     cta: 'Stack Warm',    tone: 'oat',        desc: 'One-tap fluffy pancakes with partner spatula saves.',              starThresholds: [4, 7, 11] },
  { id: 'blockBake',   name: 'Honeycomb Block Bake',    icon: 'blockBake',   tag: 'Addicting!',    cta: 'Bake Tray',     tone: 'butter',     desc: 'Drag warm biscuit shapes onto a 7x7 tray to bake rows.',           starThresholds: [120, 320, 620] },
  { id: 'bobaPop',     name: 'Boba Pearl Pop',          icon: 'bobaPop',     tag: 'Co-Op 2x',      cta: 'Pop Pearls',    tone: 'lavender',   desc: 'Bank-shot chewy pearls up the milk-tea cup to pop clusters.',      starThresholds: [150, 360, 680] },
  { id: 'bentoPack',   name: 'Ribbon-Tie Bento Pack',   icon: 'bentoPack',   tag: 'Cozy Fit',      cta: 'Pack Bento',    tone: 'matcha',     desc: 'Tuck onigiri, tamago, and mochi snugly into a wooden box.',        starThresholds: [1, 2, 3] },
  { id: 'kayaToast',   name: 'Kaya Toast Flip & Butter',icon: 'kayaToast',   tag: 'Hot Griddle!',  cta: 'Flip Toast',    tone: 'terracotta', desc: 'Flip golden toast at peak blush, then swipe butter and kaya.',     starThresholds: [120, 280, 520] },
  { id: 'matchaPour',  name: 'Matcha Pour & Swirl',     icon: 'matchaPour',  tag: 'Latte Art',     cta: 'Pour Cup',      tone: 'matcha',     desc: 'Hold to pour silky matcha, then trace cute foam latte art.',      starThresholds: [180, 340, 460] },
  { id: 'lanternFish', name: 'Lantern Pond Fishing',    icon: 'lanternFish', tag: 'Zen Catch',     cta: 'Cast Line',     tone: 'blueberry',  desc: 'Float a glowing lotus bobber and tap golden ripples to reel.',     starThresholds: [1, 3, 5] },
];

export const MINIGAME_HOWTO_CARDS = {
  durian: {
    title: 'Tropical Durian Drop',
    panels: [
      { verb: 'drag', label: 'Aim your fruit over the jar' },
      { verb: 'tap', label: 'Drop to bounce and settle' },
      { verb: 'merge', label: 'Match twins up to King Durian' },
    ],
    coopTip: 'Take turns or drop side by side to fill the jar faster.',
  },
  tiles: {
    title: 'Bakery 3-Tile Tray',
    panels: [
      { verb: 'tap', label: 'Pick unlocked cafe tiles' },
      { verb: 'match', label: 'Group 3 matching tiles in tray' },
      { verb: 'goal', label: 'Clear every layer before it fills' },
    ],
    coopTip: 'Clear triples together for double yarn rewards.',
  },
  pantry: {
    title: 'Pantry Shelf Sort',
    panels: [
      { verb: 'drag', label: 'Move jars between shelf slots' },
      { verb: 'match', label: 'Line up 3 of the same jar' },
      { verb: 'goal', label: 'Ribbon-wrap gift boxes for oak' },
    ],
    coopTip: 'Call out shelves to wrap twin boxes back to back.',
  },
  teaMerge: {
    title: 'Tea-Table 4x4 Merge',
    panels: [
      { verb: 'swipe', label: 'Slide all treats in one direction' },
      { verb: 'merge', label: 'Combine twins into higher pastries' },
      { verb: 'goal', label: 'Serve top treats for big points' },
    ],
    coopTip: 'Swap turns picking directions to chase high scores.',
  },
  plushieClaw: {
    title: 'Honest Plushie Claw',
    panels: [
      { verb: 'drag', label: 'Line up the brass claw gently' },
      { verb: 'tap', label: 'Drop to scoop a cozy plushie' },
      { verb: 'goal', label: 'Fill your loft shelf collection' },
    ],
    coopTip: 'Cheer right before the drop for extra cozy luck.',
  },
  pancake: {
    title: 'Sunlit Pancake Stack',
    panels: [
      { verb: 'tap', label: 'Drop fluffy batter right on center' },
      { verb: 'match', label: 'Chain centered hits for combos' },
      { verb: 'goal', label: 'Build a tall buttered tower' },
    ],
    coopTip: 'Partner spatula saves catch your wobble once a round.',
  },
  blockBake: {
    title: 'Honeycomb Block Bake',
    panels: [
      { verb: 'drag', label: 'Place biscuit shapes on 7x7 tray' },
      { verb: 'match', label: 'Complete full rows or columns' },
      { verb: 'goal', label: 'Chain bakes to stay golden' },
    ],
    coopTip: 'Save corner spots for awkward honeycomb pieces.',
  },
  bobaPop: {
    title: 'Boba Pearl Pop',
    panels: [
      { verb: 'drag', label: 'Aim your pearl shot off walls' },
      { verb: 'tap', label: 'Fire into matching pearl colors' },
      { verb: 'goal', label: 'Pop clusters of 3 or more' },
    ],
    coopTip: 'Bank shots knock down dangling rows for double bonus.',
  },
  bentoPack: {
    title: 'Ribbon-Tie Bento Pack',
    panels: [
      { verb: 'drag', label: 'Pick onigiri, tamago, or mochi' },
      { verb: 'rotate', label: 'Turn pieces to fit snugly' },
      { verb: 'goal', label: 'Pack the wooden box cleanly' },
    ],
    coopTip: 'Start with large rice triangles in the corners first.',
  },
  kayaToast: {
    title: 'Kaya Toast Flip & Butter',
    panels: [
      { verb: 'hold', label: 'Watch slices warm on griddle' },
      { verb: 'flip', label: 'Flip right at golden blush' },
      { verb: 'swipe', label: 'Spread butter and kaya smoothly' },
    ],
    coopTip: 'Listen for the soft sizzle cue before flipping.',
  },
  matchaPour: {
    title: 'Matcha Pour & Swirl',
    panels: [
      { verb: 'hold', label: 'Pour silky matcha to the line' },
      { verb: 'swipe', label: 'Trace cute foam latte art' },
      { verb: 'goal', label: 'Collect all 5 latte stamps' },
    ],
    coopTip: 'Steady slow swirls score higher than rushed scribbles.',
  },
  lanternFish: {
    title: 'Lantern Pond Fishing',
    panels: [
      { verb: 'tap', label: 'Cast your glowing lotus bobber' },
      { verb: 'ripple', label: 'Wait for golden water ripples' },
      { verb: 'tap', label: 'Reel in cozy pond catches' },
    ],
    coopTip: 'Golden twilight ripples hide the rarest koi and charms.',
  },
};

export const STAR_MILESTONES = [
  { stars: 6,  label: 'Warm Starter',        reward: { coins: 60 } },
  { stars: 12, label: 'Cafe Regulars',       reward: { coins: 90, trackId: 'track_rain' } },
  { stars: 18, label: 'Cozy Builders',       reward: { coins: 120, materials: { berries: 2, yarn: 2, oak: 2 } } },
  { stars: 24, label: 'Golden Bakers',       reward: { coins: 160, trackId: 'track_cafe' } },
  { stars: 30, label: 'Tea Masters',         reward: { coins: 220, materials: { berries: 3, yarn: 3, oak: 3 } } },
  { stars: 36, label: 'Second Home Legends', reward: { coins: 350, materials: { berries: 5, yarn: 5, oak: 5 } } },
];

export const DAILY_QUESTIONS = [
  { id: 'dq_01', text: 'What tiny moment made you smile today?', botReplies: ['Finding a warm sun patch on the rug.', 'Seeing a really fluffy dog walk by.', 'Hearing our kettle whistle right on time.'] },
  { id: 'dq_02', text: 'If we teleported anywhere for dinner tonight, where are we going?', botReplies: ['Tiny lantern ramen counter in the rain.', 'A bakery table by the harbor.', 'Anywhere with warm garlic bread and booths.'] },
  { id: 'dq_03', text: 'What snack should officially be banned from running out?', botReplies: ['Sea salt potato chips, no debate.', 'Cold strawberries and butter crackers.', 'Brown sugar boba pearls in the freezer.'] },
  { id: 'dq_04', text: 'Which blanket on the couch is secretly the best one?', botReplies: ['The heavy knit one that smells like laundry.', 'The oversized fleece with the fuzzy corners.', 'Whichever one you already tucked under your feet.'] },
  { id: 'dq_05', text: 'What song feels like a Sunday morning drive with windows down?', botReplies: ['Anything with warm guitar chords and claps.', 'Old soul classics turned up half a notch.', 'The playlist we made for beach trips.'] },
  { id: 'dq_06', text: 'Be honest: how dramatic are you when you are slightly hungry?', botReplies: ['Quietly staring at the fridge like it betrayed me.', 'Full sighing on the sofa every four minutes.', 'Totally calm until someone mentions noodles.'] },
  { id: 'dq_07', text: 'What is our dream rainy afternoon plan?', botReplies: ['Hot soup, big socks, and a movie marathon.', 'Baking something sweet and making a flour mess.', 'Listening to rain with zero alarms set.'] },
  { id: 'dq_08', text: 'What weird habit of yours actually makes you feel cozy?', botReplies: ['Making three drinks at once: water, tea, iced coffee.', 'Checking the weather app even when I am staying in.', 'Folding corners of blankets into exact triangles.'] },
  { id: 'dq_09', text: 'If we owned a tiny cafe, what would our signature drink be?', botReplies: ['Toasted oat matcha with honey foam.', 'Cinnamon cold brew in a chubby glass mug.', 'Iced strawberry milk with whipped cream on top.'] },
  { id: 'dq_10', text: 'What movie can you rewatch ten times and never skip?', botReplies: ['Any cozy animated film with food scenes.', 'A cheesy comfort rom-com with good sweaters.', 'That adventure movie we quote all the time.'] },
  { id: 'dq_11', text: 'What compliment always catches you off guard in the best way?', botReplies: ['Being told I have calm energy.', 'When someone notices a small detail I tried hard on.', 'Hearing that I make places feel warm.'] },
  { id: 'dq_12', text: 'Hot take: pancakes, waffles, or french toast?', botReplies: ['Thick crispy-edge waffles win every time.', 'Fluffy pancakes drowned in warm butter.', 'Cinnamon brioche french toast with berries.'] },
  { id: 'dq_13', text: 'What smell instantly reminds you of home?', botReplies: ['Fresh toast and morning coffee drifting in.', 'Clean cotton sheets dried in the sun.', 'Garlic hitting a warm pan at dinner time.'] },
  { id: 'dq_14', text: 'If our pet could send one text right now, what would it say?', botReplies: ['It has been four minutes since my last snack.', 'Move over, that sunbeam belongs to me.', 'Please cancel your plans and scratch my ears.'] },
  { id: 'dq_15', text: 'What tiny chore do you secretly not mind doing?', botReplies: ['Watering plants with a tiny kettle.', 'Putting on a podcast and wiping the counters.', 'Matching warm socks straight from the dryer.'] },
  { id: 'dq_16', text: 'Early bird croissant run or midnight ramen walk?', botReplies: ['Midnight ramen walk under streetlamps.', 'Early bird bakery run while the sidewalks are quiet.', 'Can we nap in the middle and do both?'] },
  { id: 'dq_17', text: 'What is one photo of us you still think about?', botReplies: ['The blurry laughing one we almost deleted.', 'That golden hour shot where the wind ruined my hair.', 'The sleepy coffee table candid.'] },
  { id: 'dq_18', text: 'What superpower would strictly be used for laziness?', botReplies: ['Summoning a warm blanket from the other room.', 'Teleporting snacks without leaving the couch.', 'Pausing time for one extra hour of sleep.'] },
  { id: 'dq_19', text: 'Which corner of our Second Home feels most like us?', botReplies: ['The sunlit bay window bench for sure.', 'The tea counter where snacks appear.', 'The attic loft under the skylight stars.'] },
  { id: 'dq_20', text: 'What is your go-to comfort order when energy is at 5 percent?', botReplies: ['Warm noodle soup and crispy dumplings.', 'Butter toast, soft eggs, and hot tea.', 'Big bowl of fried rice eaten straight on the sofa.'] },
  { id: 'dq_21', text: 'If we got two days off with zero obligations, what happens first?', botReplies: ['Turning off every alarm in the house.', 'A slow brunch where nobody checks the clock.', 'Packing snacks and wandering a bookshop.'] },
  { id: 'dq_22', text: 'What little thing does the other person do that is unexpectedly cute?', botReplies: ['Doing the happy wiggle when good food arrives.', 'Squinting thoughtfully at menu photos.', 'Wrapping up in a blanket like a sleepy burrito.'] },
  { id: 'dq_23', text: 'Ideal dessert to split with two spoons?', botReplies: ['Warm berry crumble with melting vanilla ice cream.', 'Fluffy jiggly cheesecake from a corner shop.', 'Crispy churros dipped in thick chocolate.'] },
  { id: 'dq_24', text: 'What hobby should we try together just to be bad at it?', botReplies: ['Making lumpy mugs at a pottery class.', 'Painting landscapes with way too much yellow.', 'Baking fancy croissants from scratch once.'] },
  { id: 'dq_25', text: 'Window seat daydreamer or aisle seat stretch-out?', botReplies: ['Window seat with headphones and cloud watching.', 'Aisle seat so I can grab snacks whenever.', 'Whichever seat puts us right next to each other.'] },
  { id: 'dq_26', text: 'What season makes you want to stay inside with a warm mug?', botReplies: ['Crisp autumn evenings with orange leaves.', 'Rainy spring days that smell like wet sidewalks.', 'Chilly winter nights with glowing lamps.'] },
  { id: 'dq_27', text: 'Quick: what color would describe your mood today?', botReplies: ['Soft butter yellow with warm edges.', 'Calm sage green, like tea leaves.', 'Cozy twilight blue with twinkling stars.'] },
  { id: 'dq_28', text: 'What grocery aisle do we always spend way too long in?', botReplies: ['The snack and biscuit aisle, easily.', 'Fancy sauces and jars we definitely need.', 'Frozen dumplings and ice cream pints.'] },
  { id: 'dq_29', text: 'What is a tiny win you are proud of from this week?', botReplies: ['Actually getting to bed at a decent hour.', 'Drinking water before opening my phone.', 'Finishing that one task I kept putting off.'] },
  { id: 'dq_30', text: 'Where should we put a tiny golden star on our calendar next?', botReplies: ['A sunset picnic with takeout boxes.', 'A no-phones bakery crawl this weekend.', 'Movie fort night right in the living room.'] },
];

export const COUPLE_MOODS = [
  { id: 'cozy',     label: 'Cozy',     icon: 'matcha',    color: '#A7C496' },
  { id: 'miss_you', label: 'Miss You', icon: 'heart',     color: '#EC9AA8' },
  { id: 'hungry',   label: 'Hungry',   icon: 'croissant', color: '#F0B67F' },
  { id: 'busy',     label: 'Busy',     icon: 'chat',      color: '#9CB8DA' },
  { id: 'sleepy',   label: 'Sleepy',   icon: 'moon',      color: '#B8AEDD' },
  { id: 'happy',    label: 'Happy',    icon: 'sparkle',   color: '#F5D46B' },
];

export const SPINNER_PRESETS = [
  { id: 'eat',     label: 'What to Eat',   slices: ['Ramen', 'Sushi', 'Korean BBQ', 'Hotpot', 'Cafe Pasta', 'Street Tacos'] },
  { id: 'date',    label: 'Date Night',    slices: ['Sunset Walk', 'Bakery Crawl', 'Arcade Night', 'Board Games', 'Picnic Blanket', 'Bookshop Trip'] },
  { id: 'movie',   label: 'Movie Night',   slices: ['Cozy Anime', 'Rom-Com', 'Mystery', 'Sci-Fi Classic', 'Throwback', 'Documentary'] },
  { id: 'weekend', label: 'Weekend Plan',  slices: ['Sleep In Late', 'Cook Brunch', 'Farmer Market', 'Thrift Hunt', 'Craft Together', 'Park Nap'] },
];

export const DAILY_QUEST_DEFS = [
  { id: 'played',       label: 'Play 1 cozy game',         target: 1, rewardCoins: 25 },
  { id: 'feverOrCombo', label: 'Hit 1 combo or golden streak', target: 1, rewardCoins: 30 },
  { id: 'coopOrHeart',  label: 'Share 1 heart or co-op move',  target: 1, rewardCoins: 25 },
];

export const POND_CATCHES = [
  { id: 'fish_minnow',     name: 'Dewdrop Minnow',    rarity: 'common',   color: '#A8D2EA', coins: 8 },
  { id: 'fish_goldie',     name: 'Butter Goldfish',   rarity: 'common',   color: '#F7C46C', coins: 10 },
  { id: 'fish_frog',       name: 'Lilypad Tadpole',   rarity: 'common',   color: '#9DC982', coins: 10 },
  { id: 'fish_shrimp',     name: 'Peach River Shrimp',rarity: 'common',   color: '#F3A89A', coins: 12 },
  { id: 'fish_calico',     name: 'Calico Koi',        rarity: 'uncommon', color: '#F5EFE6', coins: 18 },
  { id: 'fish_matcha',     name: 'Matcha Carp',       rarity: 'uncommon', color: '#83B374', coins: 18 },
  { id: 'fish_lantern',    name: 'Amber Lanternfish', rarity: 'uncommon', color: '#F6AA5C', coins: 20 },
  { id: 'fish_boot',       name: 'Tiny Mossy Boot',   rarity: 'uncommon', color: '#A38B72', coins: 15 },
  { id: 'fish_sakura_koi', name: 'Sakura Blossom Koi',rarity: 'rare',     color: '#F6B4C6', coins: 30 },
  { id: 'fish_moon_jelly', name: 'Moonbeam Jelly',    rarity: 'rare',     color: '#C7BCEF', coins: 32 },
  { id: 'fish_star_bottle',name: 'Star Message Jar',  rarity: 'rare',     color: '#F8DF83', coins: 35 },
  { id: 'fish_golden_koi', name: 'Crown Golden Koi',  rarity: 'legend',   color: '#FFD95E', coins: 50 },
];

export const LATTE_STAMPS = [
  { id: 'heart', name: 'Cozy Heart',   accent: '#E891A1' },
  { id: 'tulip', name: 'Cream Tulip',  accent: '#F1B27A' },
  { id: 'leaf',  name: 'Matcha Leaf',  accent: '#88BA72' },
  { id: 'star',  name: 'Honey Star',   accent: '#F2CE5B' },
  { id: 'cat',   name: 'Sleepy Cat',   accent: '#B79C88' },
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
