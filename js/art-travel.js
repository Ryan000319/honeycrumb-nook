// Second Home v16: Hand-Painted Studio Ghibli Gouache Travel Destinations & Postcards
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.
// Strict Z-Order: #room-furniture-stage MUST precede #room-depth-stage in every destination.

import { WORLD_BLEED, extractDepthActors, buildSortedDepthStage } from './art-room-scenes.js';

const INK = '#3B2820';
const SHADOW = 'rgba(59, 40, 32, 0.16)';

function normLight(lighting) {
  return lighting === 'golden' || lighting === 'dusk' ? lighting : 'day';
}

function renderGameBadge(cx, cy, accent = '#FCE08B') {
  return `<g class="travel-game-badge" transform="translate(${cx}, ${cy})" pointer-events="none">
    <circle cx="0" cy="0" r="10.5" fill="${accent}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M0 -5 C0.8 -1.8 1.8 -0.8 5 0 C1.8 0.8 0.8 1.8 0 5 C-0.8 1.8 -1.8 0.8 -5 0 C-1.8 -0.8 -0.8 -1.8 0 -5 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
  </g>`;
}

function renderPhotoSpotRing(cx, cy, destLabel = 'Destination') {
  return `<g class="travel-photo-spot" transform="translate(${cx}, ${cy})" data-action="snap-travel-polaroid" role="button" tabindex="0" aria-label="Snap ${destLabel} Couple Polaroid" style="cursor:pointer">
    <ellipse cx="0" cy="0" rx="22" ry="9" fill="#FFF7E2" fill-opacity="0.88" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 3"/>
    <circle cx="0" cy="-1" r="6" fill="#F9B8C8" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="0" cy="-1" r="2.6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
    <rect x="-1.5" y="-8.5" width="3" height="2" rx="0.8" fill="#FCE08B" stroke="${INK}" stroke-width="0.9"/>
  </g>`;
}

function renderPaintedBackdrop(slug, lighting, skyBleed, floorBleed, horizonY = 236, bgY = -44) {
  const washMarkup = lighting === 'golden'
    ? `<rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${WORLD_BLEED.botY - WORLD_BLEED.topY}" fill="#FFB86C" fill-opacity="0.14" pointer-events="none"/>
       <polygon points="-80,-60 120,-60 280,440 20,440" fill="#FFF3C8" fill-opacity="0.11" pointer-events="none"/>`
    : lighting === 'dusk'
      ? `<rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${WORLD_BLEED.botY - WORLD_BLEED.topY}" fill="#2A3566" fill-opacity="0.22" pointer-events="none"/>
         <circle cx="64" cy="96" r="46" fill="#FFE796" fill-opacity="0.18" pointer-events="none"/>
         <circle cx="336" cy="96" r="46" fill="#FFE796" fill-opacity="0.18" pointer-events="none"/>`
      : '';
  return `
    <!-- Bleed fills matching painted paper sky and walking floor -->
    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${horizonY - WORLD_BLEED.topY + 20}" fill="${skyBleed}"/>
    <rect x="${WORLD_BLEED.x}" y="${horizonY}" width="${WORLD_BLEED.w}" height="420" fill="${floorBleed}"/>
    <!-- Hand-painted Studio Ghibli gouache diorama backdrop -->
    <image href="./assets/travel/bg-${slug}.webp" x="-220" y="${bgY}" width="840" height="540" preserveAspectRatio="xMidYMid slice" pointer-events="none"/>
    ${washMarkup}
  `;
}

function renderBooth(cls, x, y, gameId, propId, label, bodySvg, badgeX = 40, badgeY = -34, badgeCol = '#FCE08B', showInteractive = true) {
  return `<g class="travel-booth ${cls}" transform="translate(${x}, ${y})" ${showInteractive ? `data-action="furniture-game" data-game-id="${gameId}" data-prop-id="${propId}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer"` : ''}>
    <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
    ${bodySvg}
    ${renderGameBadge(badgeX, badgeY, badgeCol)}
  </g>`;
}

function renderTwinSeat(cls, seatId, x, y, label, seatColor, cushionA, cushionB, frameColor = '#FFFDF7', showInteractive = true) {
  return `<g class="${cls}" transform="translate(${x}, ${y})" ${showInteractive ? `data-action="sit-seat" data-seat-id="${seatId}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer"` : ''}>
    <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
    <rect x="-62" y="-18" width="124" height="36" rx="14" fill="${frameColor}" stroke="${INK}" stroke-width="2.2"/>
    <rect x="-54" y="-8" width="108" height="22" rx="9" fill="${seatColor}" stroke="${INK}" stroke-width="1.8"/>
    <rect x="-44" y="-14" width="24" height="14" rx="6" fill="${cushionA}" stroke="${INK}" stroke-width="1.5"/>
    <rect x="20" y="-14" width="24" height="14" rx="6" fill="${cushionB}" stroke="${INK}" stroke-width="1.5"/>
  </g>`;
}

function renderLandmark(cls, propId, x, y, label, innerSvg, showInteractive = true) {
  return `<g class="${cls}" transform="translate(${x}, ${y})" ${showInteractive ? `data-action="room-prop" data-prop-id="${propId}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer"` : ''}>
    <ellipse cx="0" cy="18" rx="24" ry="7" fill="${SHADOW}"/>
    ${innerSvg}
  </g>`;
}

function renderFestoonLights(y = 44, col = '#FFE896') {
  return `<g pointer-events="none">
    <path d="M-20 ${y} Q110 ${y + 26} 200 ${y + 8} Q290 ${y + 26} 420 ${y}" fill="none" stroke="${INK}" stroke-width="1.5" opacity="0.72"/>
    ${[[44, y + 12], [116, y + 20], [186, y + 10], [254, y + 15], [326, y + 19], [380, y + 8]].map(([lx, ly]) => `
      <circle cx="${lx}" cy="${ly}" r="10" fill="${col}" fill-opacity="0.28"/>
      <circle cx="${lx}" cy="${ly}" r="3.8" fill="${col}" stroke="${INK}" stroke-width="1.2"/>
    `).join('')}
  </g>`;
}

const DEST_SCENES = {
  dest_paris: {
    slug: 'paris', short: 'Paris', sky: '#D8ECFA', floor: '#EFE0C9', bgY: -28,
    extraTop: (l) => l === 'dusk' ? renderFestoonLights(42, '#FFE78C') : '',
    furniture: (si) => `
      ${renderBooth('paris-cart', 88, 286, 'blockBake', 'paris_cart', 'Paris Boulangerie Cart: Play Honeycomb Block Bake', `
        <rect x="-46" y="-12" width="92" height="44" rx="8" fill="#FFF7EB" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#F29EB2" stroke="${INK}" stroke-width="2"/>
        <rect x="-36" y="8" width="22" height="16" rx="4" fill="#F7C78C" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="8" cy="14" r="9" fill="#E6A15D" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="28" cy="14" r="8" fill="#F8A9BB" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="-30" cy="36" r="9" fill="#8B634C" stroke="${INK}" stroke-width="2"/>
        <circle cx="30" cy="36" r="9" fill="#8B634C" stroke="${INK}" stroke-width="2"/>
        <path d="M-50 -40 L50 -40 L44 -20 L-44 -20 Z" fill="#F6A8B8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-42" y1="-20" x2="-42" y2="-12" stroke="${INK}" stroke-width="2.2"/>
        <line x1="42" y1="-20" x2="42" y2="-12" stroke="${INK}" stroke-width="2.2"/>
      `, 40, -34, '#FCE08B', si)}
      ${renderTwinSeat('paris-bistro-seat', 'seat_paris_bistro', 278, 326, 'Sit on Paris Bistro Loveseat', '#F4AAB8', '#FFF6EA', '#FCE08B', '#FFFDF7', si)}
      ${renderLandmark('paris-eiffel-prop', 'paris_eiffel', 200, 158, 'Twinkle Eiffel Tower Lights', `
        <circle cx="0" cy="-16" r="24" fill="#FFE796" fill-opacity="0.18"/>
        <circle cx="0" cy="-42" r="4" fill="#FCE08B" stroke="${INK}" stroke-width="1.4"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Paris') : ''}
    `,
  },

  dest_beach: {
    slug: 'beach', short: 'Beach', sky: '#C2E8F6', floor: '#F7E7C6', bgY: -36,
    furniture: (si) => `
      ${renderBooth('beach-tiki', 88, 286, 'bobaPop', 'beach_tiki', 'Beach Smoothie Bar: Play Boba Pearl Pop', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#D4A676" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFF3D8" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-18" cy="-16" r="8" fill="#82D6E6" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="6" cy="-16" r="8" fill="#F99EB2" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-54 -44 L54 -44 L44 -26 L-44 -26 Z" fill="#F2CA7E" stroke="${INK}" stroke-width="2"/>
        <line x1="-38" y1="-26" x2="-38" y2="-12" stroke="${INK}" stroke-width="2.2"/>
        <line x1="38" y1="-26" x2="38" y2="-12" stroke="${INK}" stroke-width="2.2"/>
      `, 40, -34, '#8CE2ED', si)}
      ${renderTwinSeat('beach-cabana-seat', 'seat_beach_cabana', 278, 326, 'Sit on Beach Cabana Lounger', '#8CD8E6', '#FFE8A0', '#F9B8C4', '#FFFDF7', si)}
      ${renderLandmark('beach-sandcastle-prop', 'beach_sandcastle', 200, 274, 'Splash Sandcastle Moat', `
        <rect x="-24" y="-8" width="48" height="24" rx="4" fill="#F2D094" stroke="${INK}" stroke-width="2"/>
        <rect x="-28" y="-22" width="16" height="38" rx="3" fill="#E8BE7E" stroke="${INK}" stroke-width="2"/>
        <rect x="12" y="-22" width="16" height="38" rx="3" fill="#E8BE7E" stroke="${INK}" stroke-width="2"/>
        <polygon points="-28,-22 -20,-34 -12,-22" fill="#F29EB0" stroke="${INK}" stroke-width="1.7"/>
        <polygon points="12,-22 20,-34 28,-22" fill="#8CD8E6" stroke="${INK}" stroke-width="1.7"/>
        <line x1="0" y1="-8" x2="0" y2="-28" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="0,-28 12,-24 0,-20" fill="#FCE08B" stroke="${INK}" stroke-width="1.3"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Coral Cove') : ''}
    `,
  },

  dest_kyoto: {
    slug: 'kyoto', short: 'Kyoto', sky: '#E8EFF2', floor: '#EDE4D2', bgY: -36,
    furniture: (si) => `
      ${renderBooth('kyoto-tea', 88, 286, 'matchaPour', 'kyoto_tea', 'Kyoto Tea Stand: Play Matcha Pour', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#9E6E4E" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFF3E0" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-22" y="-22" width="20" height="12" rx="4" fill="#8AC274" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="14" cy="-16" r="7" fill="#F9B8C8" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#D96B68" stroke="${INK}" stroke-width="2"/>
        <line x1="-38" y1="-26" x2="-38" y2="-12" stroke="${INK}" stroke-width="2.2"/>
        <line x1="38" y1="-26" x2="38" y2="-12" stroke="${INK}" stroke-width="2.2"/>
      `, 40, -34, '#FBC2D4', si)}
      ${renderTwinSeat('kyoto-bench-seat', 'seat_kyoto_teahouse', 278, 326, 'Sit on Kyoto Tea Bench', '#D85E5E', '#FFF8EC', '#9AD48E', '#8C5D40', si)}
      ${renderLandmark('kyoto-shrine-prop', 'kyoto_shrine', 200, 186, 'Ring Kyoto Wishing Shrine Bell', `
        <circle cx="0" cy="-14" r="22" fill="#FFE796" fill-opacity="0.22"/>
        <circle cx="0" cy="-12" r="5" fill="#FCE08B" stroke="${INK}" stroke-width="1.5"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Kyoto') : ''}
    `,
  },

  dest_alps: {
    slug: 'alps', short: 'Alps', sky: '#CEE4F4', floor: '#CFA87C', bgY: -36,
    furniture: (si) => `
      ${renderBooth('alps-cocoa', 306, 286, 'kayaToast', 'alps_cocoa', 'Chalet Cocoa Bar: Play Kaya Toast Flip', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#8E5F42" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFF7EE" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-22" y="-24" width="18" height="12" rx="3" fill="#E87A88" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="14" cy="-18" r="8" fill="#FCE08B" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#C65C64" stroke="${INK}" stroke-width="2"/>
        <line x1="-38" y1="-26" x2="-38" y2="-12" stroke="${INK}" stroke-width="2.2"/>
        <line x1="38" y1="-26" x2="38" y2="-12" stroke="${INK}" stroke-width="2.2"/>
      `, -40, -34, '#FCE08B', si)}
      ${renderTwinSeat('alps-hearth-seat', 'seat_alps_hearth', 124, 326, 'Sit on Alps Hearth Bench', '#D46E72', '#FFFDF7', '#FCE08B', '#8C5D40', si)}
      ${renderLandmark('alps-snowman-prop', 'alps_snowman', 200, 272, 'Pat Cute Snowman', `
        <circle cx="0" cy="4" r="18" fill="#FFFDF9" stroke="${INK}" stroke-width="2"/>
        <circle cx="0" cy="-18" r="13" fill="#FFFDF9" stroke="${INK}" stroke-width="2"/>
        <rect x="-12" y="-8" width="24" height="5" rx="2.5" fill="#E87A88" stroke="${INK}" stroke-width="1.3"/>
        <circle cx="-4" cy="-21" r="1.6" fill="${INK}"/>
        <circle cx="4" cy="-21" r="1.6" fill="${INK}"/>
        <polygon points="0,-18 9,-16 0,-14" fill="#F29E4C" stroke="${INK}" stroke-width="1.1"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Snowdrop Alps') : ''}
    `,
  },

  dest_santorini: {
    slug: 'santorini', short: 'Santorini', sky: '#D8EBF8', floor: '#F2F5FA', bgY: -36,
    furniture: (si) => `
      ${renderBooth('santorini-gelato', 88, 286, 'teaMerge', 'santorini_gelato', 'Santorini Gelato Cart: Play Tea-Table Merge', `
        <rect x="-46" y="-10" width="92" height="44" rx="8" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-10" width="92" height="12" rx="4" fill="#4C88D4" stroke="${INK}" stroke-width="2"/>
        <circle cx="-18" cy="14" r="10" fill="#FFE67A" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="14" cy="14" r="10" fill="#9EDCE8" stroke="${INK}" stroke-width="1.6"/>
        <path d="M-50 -40 L50 -40 L44 -22 L-44 -22 Z" fill="#4C88D4" stroke="${INK}" stroke-width="2"/>
      `, 40, -34, '#FFE67A', si)}
      ${renderTwinSeat('santorini-terrace-seat', 'seat_santorini_terrace', 278, 326, 'Sit on Santorini Sunset Bench', '#82B6EE', '#F278AE', '#FFE27A', '#FFFFFF', si)}
      ${renderLandmark('santorini-bell-prop', 'santorini_bell', 200, 268, 'Ring Wishing Cliff Bell', `
        <path d="M-20 16 L-20 -18 A20 20 0 0 1 20 -18 L20 16" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
        <path d="M-20 16 L-20 -18 A20 20 0 0 1 20 -18 L20 16" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <path d="M-9 -6 C-9 -18 9 -18 9 -6 L12 4 L-12 4 Z" fill="#F4C75C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="0" cy="6" r="3" fill="#D59A42" stroke="${INK}" stroke-width="1.2"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Santorini') : ''}
    `,
  },

  dest_aurora: {
    slug: 'aurora', short: 'Aurora', sky: '#2C3F68', floor: '#C8D6E2', bgY: -50,
    furniture: (si) => `
      ${renderBooth('aurora-waffle', 306, 286, 'pancake', 'aurora_waffle', 'Aurora Waffle Stand: Play Sunlit Pancake Stack', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#6D5044" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#E8F4FC" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-12" cy="-18" r="9" fill="#F2BE68" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="14" cy="-18" r="8" fill="#8AE8CE" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#4E9E96" stroke="${INK}" stroke-width="2"/>
      `, -40, -34, '#8AE8CE', si)}
      ${renderTwinSeat('aurora-igloo-seat', 'seat_aurora_igloo', 124, 326, 'Sit on Aurora Stargazer Lounger', '#7AD4BE', '#FFFDF7', '#B8D4F4', '#FFFDF9', si)}
      ${renderLandmark('aurora-scope-prop', 'aurora_scope', 200, 272, 'Peek Through Aurora Telescope', `
        <path d="M0 -6 L-12 18 M0 -6 L12 18 M0 -6 L0 19" stroke="#6E4E3E" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="-18" y="-18" width="38" height="11" rx="5" transform="rotate(-24 0 -12)" fill="#F2C864" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="16" cy="-19" r="5" fill="#9CE3E6" stroke="${INK}" stroke-width="1.4"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Aurora') : ''}
    `,
  },

  dest_venice: {
    slug: 'venice', short: 'Venice', sky: '#D6E8F0', floor: '#DFB396', bgY: -56,
    furniture: (si) => `
      ${renderBooth('venice-cart', 88, 286, 'candySwap', 'venice_cart', 'Venice Tiramisu Cart: Play Sugarplum Candy Swap', `
        <rect x="-46" y="-10" width="92" height="44" rx="8" fill="#F8E8D6" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-10" width="92" height="12" rx="4" fill="#5D9B98" stroke="${INK}" stroke-width="2"/>
        <circle cx="-18" cy="14" r="9" fill="#F29EB0" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="14" cy="14" r="9" fill="#D49A6E" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-50 -40 L50 -40 L44 -22 L-44 -22 Z" fill="#5D9B98" stroke="${INK}" stroke-width="2"/>
      `, 40, -34, '#F5C4D0', si)}
      ${renderTwinSeat('venice-pier-seat', 'seat_venice_pier', 278, 326, 'Sit on Velvet Pier Bench', '#5D9B98', '#F29EB0', '#FCE08B', '#FFF8EC', si)}
      ${renderLandmark('venice-bell-prop', 'venice_bell', 200, 270, 'Ring Brass Gondola Bell', `
        <rect x="-4" y="-26" width="8" height="44" rx="3" fill="#6E4E3E" stroke="${INK}" stroke-width="1.8"/>
        <path d="M-4 -20 L18 -20" stroke="#6E4E3E" stroke-width="4" stroke-linecap="round"/>
        <path d="M6 -18 C6 -6 22 -6 22 -18 Z" fill="#F2C864" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="14" cy="-6" r="2.8" fill="#D59A42" stroke="${INK}" stroke-width="1.2"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Venice') : ''}
    `,
  },

  dest_seoul: {
    slug: 'seoul', short: 'Seoul', sky: '#3C4678', floor: '#888B98', bgY: -46,
    extraTop: () => renderFestoonLights(38, '#FFD28C'),
    furniture: (si) => `
      ${renderBooth('seoul-stall', 88, 286, 'teacupChime', 'seoul_stall', 'Seoul Snack Stall: Play Teacup Chime Duet', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#A8744E" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFF3DC" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-16" cy="-16" r="7" fill="#F7C278" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="12" cy="-16" r="7" fill="#EC8686" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#E89E68" stroke="${INK}" stroke-width="2"/>
      `, 40, -34, '#FFE29C', si)}
      ${renderTwinSeat('seoul-pocha-seat', 'seat_seoul_pocha', 278, 326, 'Sit on Wood Pocha Bench', '#E8A878', '#F9B8C8', '#FCE08B', '#8C5D40', si)}
      ${renderLandmark('seoul-lantern-prop', 'seoul_lantern', 200, 270, 'Glow Moon-Rabbit Lantern', `
        <rect x="-2" y="-32" width="4" height="50" fill="#6E4E3E" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="0" cy="-18" r="14" fill="#FFE6A8" stroke="${INK}" stroke-width="1.9"/>
        <circle cx="0" cy="-18" r="24" fill="#FFE6A8" fill-opacity="0.22"/>
        <path d="M-6 -20 Q0 -26 6 -20" fill="none" stroke="#E06D75" stroke-width="1.6"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Seoul') : ''}
    `,
  },

  dest_tuscany: {
    slug: 'tuscany', short: 'Tuscany', sky: '#D6ECFA', floor: '#E4A880', bgY: -36,
    furniture: (si) => `
      ${renderBooth('tuscany-oven', 306, 286, 'citrusSlice', 'tuscany_oven', 'Tuscan Herb Table: Play Yuzu Citrus Slice', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#D4A276" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFF6E2" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-16" cy="-16" r="8" fill="#FCE068" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="14" cy="-16" r="8" fill="#9ED482" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#C87856" stroke="${INK}" stroke-width="2"/>
      `, -40, -34, '#FCE068', si)}
      ${renderTwinSeat('tuscany-vine-seat', 'seat_tuscany_vine', 124, 326, 'Sit on Olive-Wood Settee', '#C8D8A6', '#FCE08B', '#F59E7C', '#8C6244', si)}
      ${renderLandmark('tuscany-fountain-prop', 'tuscany_fountain', 200, 272, 'Splash Courtyard Fountain', `
        <ellipse cx="0" cy="4" rx="22" ry="10" fill="#8CCEE2" stroke="${INK}" stroke-width="2"/>
        <rect x="-7" y="-14" width="14" height="20" rx="4" fill="#E6B28C" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="0" cy="-14" rx="12" ry="5" fill="#9CE0F0" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="0" cy="-22" r="3" fill="#FFFDF7"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Tuscany') : ''}
    `,
  },

  dest_maldives: {
    slug: 'maldives', short: 'Maldives', sky: '#C0EEFA', floor: '#E8CCA8', bgY: -36,
    furniture: (si) => `
      ${renderBooth('maldives-bar', 88, 286, 'creekHop', 'maldives_bar', 'Floating Mango Bar: Play Stepping-Stone Creek', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#D8B68A" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFF7E8" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-18" cy="-16" r="8" fill="#FCE068" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="10" cy="-16" r="8" fill="#7CDCF0" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#6FD4D8" stroke="${INK}" stroke-width="2"/>
      `, 40, -34, '#7CDCF0', si)}
      ${renderTwinSeat('maldives-net-seat', 'seat_maldives_net', 278, 326, 'Sit on Overwater Net Daybed', '#FFFDF7', '#7CDCF0', '#F9B8C8', '#C8A276', si)}
      ${renderLandmark('maldives-chime-prop', 'maldives_chime', 200, 270, 'Chime Sea-Glass Bells', `
        <path d="M-16 -22 L16 -22" stroke="#8C6244" stroke-width="4" stroke-linecap="round"/>
        <line x1="-10" y1="-22" x2="-10" y2="2" stroke="${INK}" stroke-width="1.4"/>
        <line x1="0" y1="-22" x2="0" y2="8" stroke="${INK}" stroke-width="1.4"/>
        <line x1="10" y1="-22" x2="10" y2="0" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="-10" cy="4" r="5" fill="#7CDCF0" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="0" cy="10" r="5.5" fill="#F9B8C8" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="10" cy="2" r="5" fill="#9EE8D0" stroke="${INK}" stroke-width="1.4"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Maldives') : ''}
    `,
  },
};

export function renderTravelDioramaBody({
  destId,
  state,
  lighting = 'day',
  avatarStageMarkup = '',
  petStageMarkup = '',
} = {}) {
  const mode = normLight(lighting || state?.lighting || 'day');
  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const showInteractive = state?.ui?.activeDrawer !== 'decor';
  const cfg = DEST_SCENES[destId] || DEST_SCENES.dest_paris;

  return `
    ${renderPaintedBackdrop(cfg.slug, mode, cfg.sky, cfg.floor, 236, cfg.bgY)}
    ${cfg.extraTop ? cfg.extraTop(mode) : ''}
    ${petStageShell}
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${cfg.furniture(showInteractive)}
    </g>
    ${buildSortedDepthStage(actors)}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

export function renderDestinationPostcardSvg(destId) {
  const cfg = DEST_SCENES[destId] || DEST_SCENES.dest_paris;
  return `<svg class="postcard-fallback-svg" viewBox="0 0 280 156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${cfg.short} Postcard">
    <rect width="280" height="86" fill="${cfg.sky}"/>
    <rect y="84" width="280" height="72" fill="${cfg.floor}"/>
    <line x1="0" y1="84" x2="280" y2="84" stroke="${INK}" stroke-width="1.8"/>
    <text x="140" y="124" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-size="18" font-weight="700" fill="${INK}">${cfg.short}</text>
  </svg>`;
}

export function renderDestinationPostcardVisual(dest) {
  const destId = typeof dest === 'string' ? dest : dest?.id || 'dest_paris';
  const cfg = DEST_SCENES[destId] || DEST_SCENES.dest_paris;
  const imgSrc = typeof dest === 'object' && dest?.postcardImg
    ? dest.postcardImg
    : `./assets/travel/dest-${cfg.slug}.webp`;
  const alt = typeof dest === 'object' && dest?.name ? `${dest.name} postcard` : 'Travel destination postcard';
  return `<div class="postcard-media">
    ${renderDestinationPostcardSvg(destId)}
    <img class="postcard-img" src="${imgSrc}" alt="${alt}" loading="lazy" decoding="async" onerror="this.style.display='none';"/>
  </div>`;
}
