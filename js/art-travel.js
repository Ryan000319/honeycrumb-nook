// Second Home v13: Crystal-Clear Vibrant Pastel Cel-Art Travel Destinations & Postcards
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.
// Strict Z-Order: #room-furniture-stage MUST precede #room-depth-stage in every destination.

import { WORLD_BLEED, extractDepthActors, buildSortedDepthStage } from './art-room-scenes.js';

const INK = '#3B2820';
const SHADOW = 'rgba(59, 40, 32, 0.14)';

function normLight(lighting) {
  return lighting === 'golden' || lighting === 'dusk' ? lighting : 'day';
}

function renderGameBadge(cx, cy, accent = '#FFE27A') {
  return `<g class="travel-game-badge" transform="translate(${cx}, ${cy})" pointer-events="none">
    <circle cx="0" cy="0" r="10.5" fill="${accent}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M0 -5 C0.8 -1.8 1.8 -0.8 5 0 C1.8 0.8 0.8 1.8 0 5 C-0.8 1.8 -1.8 0.8 -5 0 C-1.8 -0.8 -0.8 -1.8 0 -5 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
  </g>`;
}

function renderCloud(cx, cy, sc = 1, fill = '#FFFFFF', stroke = '#8CCBE8') {
  return `<g transform="translate(${cx}, ${cy}) scale(${sc})" pointer-events="none">
    <path d="M-24 6 C-30 6 -34 1 -32 -4 C-30 -9 -24 -11 -19 -9 C-16 -17 -5 -19 2 -13 C7 -18 17 -16 19 -9 C26 -10 31 -5 30 1 C29 5 25 6 21 6 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
  </g>`;
}

function renderPhotoSpotRing(cx, cy, destLabel = 'Destination') {
  return `<g class="travel-photo-spot" transform="translate(${cx}, ${cy})" data-action="snap-travel-polaroid" role="button" tabindex="0" aria-label="Snap ${destLabel} Couple Polaroid" style="cursor:pointer">
    <ellipse cx="0" cy="0" rx="22" ry="9" fill="#FFF7E2" fill-opacity="0.88" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 3"/>
    <circle cx="0" cy="-1" r="6" fill="#F9B8C8" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="0" cy="-1" r="2.6" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
    <rect x="-1.5" y="-8.5" width="3" height="2" rx="0.8" fill="#FFE27A" stroke="${INK}" stroke-width="0.9"/>
  </g>`;
}

/* ============================================================================
   1. PARIS TERRACE (dest_paris)
   ============================================================================ */
function renderParisBody(lighting, uid, actors, petStageShell, leftoverMarkup, showInteractive) {
  const sky = lighting === 'dusk'
    ? ['#434B82', '#9D7BB8', '#F2B5C6']
    : lighting === 'golden'
      ? ['#F6A89E', '#FFD4A8', '#FFF2D0']
      : ['#72C8FF', '#CBEFFF', '#FFF5E0'];
  const roof = lighting === 'dusk' ? '#58628E' : '#7D95B8';
  const bldg = lighting === 'dusk' ? '#EEDAD8' : '#FFF4E8';
  const towerFill = lighting === 'dusk' ? '#E9B4C2' : lighting === 'golden' ? '#F6BEA8' : '#E7A8B8';

  return `
    <defs>
      <linearGradient id="${uid}-paris-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky[0]}"/>
        <stop offset="56%" stop-color="${sky[1]}"/>
        <stop offset="100%" stop-color="${sky[2]}"/>
      </linearGradient>
      <linearGradient id="${uid}-paris-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F7E5D0"/>
        <stop offset="55%" stop-color="#ECD0B6"/>
        <stop offset="100%" stop-color="#DEC0A2"/>
      </linearGradient>
    </defs>

    <!-- Full-bleed sky -->
    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="480" fill="url(#${uid}-paris-sky)"/>
    ${renderCloud(-80, 48, 1.25)}
    ${renderCloud(88, 62, 0.95)}
    ${renderCloud(312, 54, 1.1)}
    ${renderCloud(472, 46, 1.3)}

    <!-- Distant Parisian Haussmann silhouettes & twinkling Eiffel Tower -->
    <g pointer-events="none">
      <path d="M-220 236 L-220 148 L-100 132 L-20 148 L-20 236 Z" fill="${bldg}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-226 150 L-100 120 L-14 150 Z" fill="${roof}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M312 236 L312 146 L420 126 L560 146 L560 236 Z" fill="${bldg}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M306 148 L420 116 L566 148 Z" fill="${roof}" stroke="${INK}" stroke-width="1.8"/>
      <rect x="334" y="162" width="18" height="24" rx="4" fill="#BFE2FA" stroke="${INK}" stroke-width="1.4"/>
      <rect x="368" y="162" width="18" height="24" rx="4" fill="#FFE6A3" stroke="${INK}" stroke-width="1.4"/>
      <rect x="-80" y="164" width="18" height="24" rx="4" fill="#FFE6A3" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- Iconic pastel Eiffel Tower (lowered slightly so spire clears top cafe awning) -->
    <g class="paris-eiffel-prop" transform="translate(200, 158) scale(0.92)" ${showInteractive ? 'data-action="room-prop" data-prop-id="paris_eiffel" role="button" tabindex="0" aria-label="Paris Eiffel Balcony" style="cursor:pointer"' : ''}>
      <path d="M0 -106 L6 -56 L18 -14 L46 74 L24 74 C18 32 -18 32 -24 74 L-46 74 L-18 -14 L-6 -56 Z" fill="${towerFill}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <rect x="-24" y="-12" width="48" height="7" rx="2.5" fill="#FFF3E0" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-13" y="-56" width="26" height="6" rx="2" fill="#FFF3E0" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-24 22 L24 22 M-16 2 L16 2 M-9 -34 L9 -34" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="0" cy="-108" r="4.5" fill="#FFE67A" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="-12" cy="-32" r="2.2" fill="#FFF6B8"/>
      <circle cx="14" cy="-8" r="2.2" fill="#FFF6B8"/>
      <circle cx="-20" cy="40" r="2.4" fill="#FFF6B8"/>
      <circle cx="22" cy="40" r="2.4" fill="#FFF6B8"/>
    </g>

    <!-- Striped rose & cream cafe awning across top -->
    <g pointer-events="none">
      ${Array.from({ length: 16 }).map((_, i) => {
        const ax = -200 + i * 50;
        const fill = i % 2 === 0 ? '#FFF7EE' : '#F6A8B8';
        return `<path d="M${ax} -20 L${ax + 50} -20 L${ax + 50} 26 Q${ax + 25} 44 ${ax} 26 Z" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
      }).join('')}
    </g>

    <!-- Cobblestone balcony floor extending full bleed -->
    <rect x="${WORLD_BLEED.x}" y="236" width="${WORLD_BLEED.w}" height="320" fill="url(#${uid}-paris-floor)"/>
    <g stroke="#C69D78" stroke-width="1.5" opacity="0.48" pointer-events="none">
      ${[268, 304, 342, 384, 428].map((y, idx) => `<line x1="${WORLD_BLEED.x}" y1="${y}" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="${y}"/>${Array.from({ length: 18 }).map((__, j) => {
        const ox = -180 + j * 48 + (idx % 2) * 24;
        return `<line x1="${ox}" y1="${y}" x2="${ox}" y2="${y + 38}"/>`;
      }).join('')}`).join('')}
    </g>

    <!-- Wrought-iron balcony railing -->
    <g pointer-events="none">
      <rect x="${WORLD_BLEED.x}" y="198" width="${WORLD_BLEED.w}" height="7" fill="#4D4249" stroke="${INK}" stroke-width="1.6"/>
      <rect x="${WORLD_BLEED.x}" y="232" width="${WORLD_BLEED.w}" height="8" fill="#4D4249" stroke="${INK}" stroke-width="1.6"/>
      ${Array.from({ length: 34 }).map((_, i) => {
        const bx = -180 + i * 24;
        return `<line x1="${bx}" y1="205" x2="${bx}" y2="232" stroke="#4D4249" stroke-width="2.4"/>`;
      }).join('')}
    </g>

    <!-- Cafe festoon string lights -->
    <g pointer-events="none">
      <path d="M-40 42 Q120 76 200 50 Q280 76 440 42" fill="none" stroke="${INK}" stroke-width="1.6"/>
      ${[[40, 56], [104, 64], [164, 56], [236, 56], [296, 64], [360, 56]].map(([lx, ly]) => `
        <circle cx="${lx}" cy="${ly}" r="11" fill="#FFE88A" fill-opacity="0.34"/>
        <circle cx="${lx}" cy="${ly}" r="4.6" fill="#FFE78C" stroke="${INK}" stroke-width="1.4"/>
      `).join('')}
    </g>

    ${petStageShell}

    <!-- STRICT Z-ORDER: foreground furniture BEFORE #room-depth-stage -->
    <g id="room-furniture-stage" class="room-furniture-stage">
      <!-- Interactive Boulangerie Pastry Cart -> blockBake -->
      <g class="travel-booth paris-cart" transform="translate(88, 286)" ${showInteractive ? 'data-action="furniture-game" data-game-id="blockBake" data-prop-id="paris_cart" role="button" tabindex="0" aria-label="Paris Boulangerie Cart: Play Honeycomb Block Bake" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
        <rect x="-46" y="-12" width="92" height="44" rx="8" fill="#FFF7EB" stroke="${INK}" stroke-width="2.3"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#F29EB2" stroke="${INK}" stroke-width="2"/>
        <rect x="-36" y="8" width="22" height="16" rx="4" fill="#F7C78C" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="8" cy="14" r="9" fill="#E6A15D" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="28" cy="14" r="8" fill="#F8A9BB" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="-30" cy="36" r="9" fill="#8B634C" stroke="${INK}" stroke-width="2"/>
        <circle cx="30" cy="36" r="9" fill="#8B634C" stroke="${INK}" stroke-width="2"/>
        <path d="M-50 -40 L50 -40 L44 -20 L-44 -20 Z" fill="#F6A8B8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-42" y1="-20" x2="-42" y2="-12" stroke="${INK}" stroke-width="2.2"/>
        <line x1="42" y1="-20" x2="42" y2="-12" stroke="${INK}" stroke-width="2.2"/>
        ${renderGameBadge(40, -34, '#FFE27A')}
      </g>

      <!-- Twin Parisian Bistro Loveseat (sit-seat) -->
      <g class="paris-bistro-seat" transform="translate(278, 326)" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_paris_bistro" role="button" tabindex="0" aria-label="Sit on Paris Bistro Loveseat" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
        <rect x="-62" y="-22" width="124" height="36" rx="16" fill="#FCE9EE" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-56" y="4" width="112" height="20" rx="9" fill="#F4B2C2" stroke="${INK}" stroke-width="2"/>
        <rect x="-46" y="-12" width="28" height="20" rx="7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
        <rect x="18" y="-12" width="28" height="20" rx="7" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      </g>

      <!-- Interactive Wrought-Iron Streetlamp (warm dusk halo) -->
      <g class="paris-lamp-prop" transform="translate(198, 250)" pointer-events="none">
        <line x1="0" y1="0" x2="0" y2="-48" stroke="#4D4249" stroke-width="4" stroke-linecap="round"/>
        <circle cx="0" cy="-54" r="${lighting === 'dusk' ? '18' : '11'}" fill="#FFE88A" fill-opacity="${lighting === 'dusk' ? '0.45' : '0.2'}"/>
        <circle cx="0" cy="-54" r="6.5" fill="#FFF0A8" stroke="${INK}" stroke-width="1.6"/>
      </g>

      ${showInteractive ? renderPhotoSpotRing(198, 392, 'Paris') : ''}

      <!-- Lower foreground details (clear below walkBounds maxY=414) -->
      <g class="travel-lower-fg" transform="translate(0, 16)" pointer-events="none">
        <ellipse cx="200" cy="448" rx="120" ry="16" fill="#F2CED6" stroke="${INK}" stroke-width="2" stroke-dasharray="6 4"/>
        <rect x="30" y="424" width="58" height="28" rx="7" fill="#E3A878" stroke="${INK}" stroke-width="2"/>
        <circle cx="44" cy="420" r="9" fill="#F69CB2" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="60" cy="416" r="10" fill="#FFE280" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="76" cy="421" r="8" fill="#F9B8C8" stroke="${INK}" stroke-width="1.5"/>
        <rect x="312" y="424" width="58" height="28" rx="7" fill="#E3A878" stroke="${INK}" stroke-width="2"/>
        <circle cx="326" cy="420" r="9" fill="#9ED68E" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="342" cy="416" r="10" fill="#F69CB2" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="358" cy="421" r="8" fill="#FFF2A8" stroke="${INK}" stroke-width="1.5"/>
      </g>
    </g>

    ${buildSortedDepthStage(actors)}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- GPU floating rose petals -->
    <g pointer-events="none">
      <ellipse cx="92" cy="112" rx="4.5" ry="2.6" fill="#FFB2C6" stroke="${INK}" stroke-width="0.9" class="ghibli-petal-1"/>
      <ellipse cx="248" cy="96" rx="4.2" ry="2.4" fill="#FFD0DE" stroke="${INK}" stroke-width="0.9" class="ghibli-petal-2"/>
      <ellipse cx="328" cy="156" rx="4.5" ry="2.5" fill="#FFB2C6" stroke="${INK}" stroke-width="0.9" class="ghibli-petal-3"/>
    </g>
  `;
}

/* ============================================================================
   2. CORAL COVE BEACH (dest_beach)
   ============================================================================ */
function renderBeachBody(lighting, uid, actors, petStageShell, leftoverMarkup, showInteractive) {
  const sky = lighting === 'dusk'
    ? ['#5163A8', '#DE9BB8', '#FFD2A6']
    : lighting === 'golden'
      ? ['#FF9D7A', '#FFD19C', '#FFF5C4']
      : ['#54C7FF', '#BCEEFF', '#FFF9DB'];

  return `
    <defs>
      <linearGradient id="${uid}-beach-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky[0]}"/>
        <stop offset="58%" stop-color="${sky[1]}"/>
        <stop offset="100%" stop-color="${sky[2]}"/>
      </linearGradient>
      <linearGradient id="${uid}-beach-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3BBAD4"/>
        <stop offset="55%" stop-color="#76DAE8"/>
        <stop offset="100%" stop-color="#C6F3F6"/>
      </linearGradient>
      <linearGradient id="${uid}-beach-sand" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF0C4"/>
        <stop offset="60%" stop-color="#F8DC9F"/>
        <stop offset="100%" stop-color="#ECC780"/>
      </linearGradient>
    </defs>

    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="420" fill="url(#${uid}-beach-sky)"/>
    <circle cx="292" cy="78" r="30" fill="${lighting === 'dusk' ? '#FFE2A8' : '#FFE875'}" stroke="${INK}" stroke-width="2" pointer-events="none"/>
    ${renderCloud(-60, 58, 1.2)}
    ${renderCloud(112, 66, 1.0)}
    ${renderCloud(360, 44, 0.9)}
    ${renderCloud(488, 62, 1.3)}

    <!-- Turquoise lagoon ocean -->
    <rect x="${WORLD_BLEED.x}" y="148" width="${WORLD_BLEED.w}" height="106" fill="url(#${uid}-beach-sea)"/>
    <path d="M${WORLD_BLEED.x} 234 Q-120 222 0 236 Q120 250 240 236 Q360 222 480 236 Q600 250 820 234 L820 256 L${WORLD_BLEED.x} 256 Z" fill="#FFFFFF" opacity="0.86" pointer-events="none"/>
    <!-- Little pastel sailboat -->
    <g transform="translate(216, 174)" pointer-events="none">
      <path d="M-18 6 L18 6 L12 16 L-12 16 Z" fill="#F29E8E" stroke="${INK}" stroke-width="1.6"/>
      <path d="M0 -18 L14 4 L0 4 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-2 -12 L-13 4 L-2 4 Z" fill="#FFE688" stroke="${INK}" stroke-width="1.5"/>
    </g>

    <!-- Warm golden sand cove -->
    <path d="M${WORLD_BLEED.x} 238 Q120 224 240 242 Q360 256 ${WORLD_BLEED.x + WORLD_BLEED.w} 238 L${WORLD_BLEED.x + WORLD_BLEED.w} 580 L${WORLD_BLEED.x} 580 Z" fill="url(#${uid}-beach-sand)"/>

    <!-- Swaying palm trees on left & right wings (full espresso outlines + coconuts) -->
    <g pointer-events="none">
      <path d="M-32 288 Q-8 188 18 112" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
      <path d="M-32 288 Q-8 188 18 112" fill="none" stroke="#C48652" stroke-width="11" stroke-linecap="round"/>
      <circle cx="13" cy="119" r="5" fill="#8E5B3A" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="22" cy="121" r="4.8" fill="#8E5B3A" stroke="${INK}" stroke-width="1.3"/>
      <path d="M18 112 C-24 88 -58 106 -68 134 C-34 120 -6 118 18 112 Z" fill="#6FD172" stroke="${INK}" stroke-width="1.8"/>
      <path d="M18 112 C-12 68 -48 64 -72 84 C-36 86 -8 98 18 112 Z" fill="#8AE07E" stroke="${INK}" stroke-width="1.8"/>
      <path d="M18 112 C58 84 90 96 102 126 C68 114 42 114 18 112 Z" fill="#6FD172" stroke="${INK}" stroke-width="1.8"/>

      <path d="M430 288 Q408 184 382 108" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
      <path d="M430 288 Q408 184 382 108" fill="none" stroke="#C48652" stroke-width="11" stroke-linecap="round"/>
      <circle cx="378" cy="116" r="5" fill="#8E5B3A" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="387" cy="117" r="4.8" fill="#8E5B3A" stroke="${INK}" stroke-width="1.3"/>
      <path d="M382 108 C340 84 308 102 296 130 C330 118 358 114 382 108 Z" fill="#6FD172" stroke="${INK}" stroke-width="1.8"/>
      <path d="M382 108 C422 80 456 96 468 124 C434 114 406 112 382 108 Z" fill="#8AE07E" stroke="${INK}" stroke-width="1.8"/>
    </g>

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      <!-- Interactive Smoothie Boba Tiki Bar -> bobaPop -->
      <g class="travel-booth beach-tiki" transform="translate(88, 286)" ${showInteractive ? 'data-action="furniture-game" data-game-id="bobaPop" data-prop-id="beach_tiki" role="button" tabindex="0" aria-label="Beach Smoothie Bar: Play Boba Pearl Pop" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
        <rect x="-44" y="-8" width="88" height="44" rx="7" fill="#D59A62" stroke="${INK}" stroke-width="2.2"/>
        <path d="M-44 8 L44 8 M-44 22 L44 22" stroke="#B47A46" stroke-width="2"/>
        <line x1="-38" y1="-8" x2="-38" y2="-46" stroke="#A66D3E" stroke-width="5"/>
        <line x1="38" y1="-8" x2="38" y2="-46" stroke="#A66D3E" stroke-width="5"/>
        <path d="M-54 -44 Q0 -76 54 -44 L48 -28 L-48 -28 Z" fill="#F2CA6B" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
        <circle cx="-16" cy="-16" r="8" fill="#8DE2D8" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="8" cy="-16" r="8" fill="#FFB2B8" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="28" cy="-15" r="7" fill="#FFE680" stroke="${INK}" stroke-width="1.5"/>
        ${renderGameBadge(40, -34, '#9CE3E6')}
      </g>

      <!-- Twin Beach Cabana Loveseat -->
      <g class="beach-cabana-seat" transform="translate(278, 326)" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_beach_cabana" role="button" tabindex="0" aria-label="Sit on Beach Cabana Lounger" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
        <rect x="-64" y="-12" width="128" height="32" rx="12" fill="#FFFDF7" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-56" y="-8" width="22" height="24" rx="5" fill="#7AD4E6"/>
        <rect x="-12" y="-8" width="22" height="24" rx="5" fill="#FF9FA8"/>
        <rect x="32" y="-8" width="22" height="24" rx="5" fill="#7AD4E6"/>
        <rect x="-54" y="-22" width="32" height="16" rx="7" fill="#FFE688" stroke="${INK}" stroke-width="1.6"/>
        <rect x="22" y="-22" width="32" height="16" rx="7" fill="#FFE688" stroke="${INK}" stroke-width="1.6"/>
      </g>

      <!-- Interactive Sandcastle landmark with turret & flag -->
      <g class="beach-sandcastle-prop" transform="translate(200, 274)" ${showInteractive ? 'data-action="room-prop" data-prop-id="beach_sandcastle" role="button" tabindex="0" aria-label="Sandcastle" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="14" rx="28" ry="8" fill="${SHADOW}"/>
        <rect x="-22" y="-6" width="44" height="20" rx="4" fill="#F2CE88" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-12" y="-22" width="24" height="20" rx="3" fill="#F8DC9E" stroke="${INK}" stroke-width="1.8"/>
        <path d="M0 -34 L12 -22 L-12 -22 Z" fill="#FF9FA8" stroke="${INK}" stroke-width="1.6"/>
        <line x1="0" y1="-34" x2="0" y2="-44" stroke="${INK}" stroke-width="1.6"/>
        <path d="M0 -44 L10 -40 L0 -36 Z" fill="#7AD4E6" stroke="${INK}" stroke-width="1.1"/>
        <path d="M-4 14 L-4 2 C-4 -3 4 -3 4 2 L4 14 Z" fill="#B68B56"/>
      </g>

      ${showInteractive ? renderPhotoSpotRing(198, 392, 'Beach') : ''}

      <!-- Lower foreground striped beach towel, shells & starfish (clear below walkBounds maxY=414) -->
      <g class="travel-lower-fg" transform="translate(0, 14)" pointer-events="none">
        <rect x="118" y="424" width="164" height="36" rx="9" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
        <rect x="142" y="424" width="22" height="36" fill="#82DCE8"/>
        <rect x="190" y="424" width="22" height="36" fill="#FF9FA8"/>
        <rect x="238" y="424" width="22" height="36" fill="#82DCE8"/>
        <path d="M58 434 L63 444 L74 446 L65 452 L67 463 L58 457 L49 463 L51 452 L42 446 L53 444 Z" fill="#FF9F96" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="332" cy="444" r="11" fill="#FFE6EA" stroke="${INK}" stroke-width="1.8"/>
        <path d="M324 444 Q332 436 340 444" stroke="#E890A4" stroke-width="1.5" fill="none"/>
      </g>
    </g>

    ${buildSortedDepthStage(actors)}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

/* ============================================================================
   3. KYOTO SAKURA BRIDGE (dest_kyoto)
   ============================================================================ */
function renderKyotoBody(lighting, uid, actors, petStageShell, leftoverMarkup, showInteractive) {
  const sky = lighting === 'dusk'
    ? ['#474E86', '#9E7BB8', '#F6BED0']
    : lighting === 'golden'
      ? ['#F5A69E', '#FFD4B2', '#FFF4DE']
      : ['#88CEF8', '#FDE5EF', '#FFF6EA'];

  return `
    <defs>
      <linearGradient id="${uid}-kyoto-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky[0]}"/>
        <stop offset="56%" stop-color="${sky[1]}"/>
        <stop offset="100%" stop-color="${sky[2]}"/>
      </linearGradient>
      <linearGradient id="${uid}-kyoto-path" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#EEE3D4"/>
        <stop offset="60%" stop-color="#DECFC0"/>
        <stop offset="100%" stop-color="#CEBCAC"/>
      </linearGradient>
    </defs>

    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="460" fill="url(#${uid}-kyoto-sky)"/>
    <!-- Misty pastel mountains & distant wooden pagoda -->
    <path d="M${WORLD_BLEED.x} 200 Q-40 120 120 176 Q260 112 420 182 Q580 126 820 198 L820 248 L${WORLD_BLEED.x} 248 Z" fill="#C4C9EA" pointer-events="none"/>
    <g transform="translate(306, 134)" pointer-events="none">
      <rect x="-18" y="16" width="36" height="44" fill="#9A5C48" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-28 22 L0 8 L28 22 Z" fill="#5D647D" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-22 6 L0 -8 L22 6 Z" fill="#5D647D" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-16 -10 L0 -24 L16 -10 Z" fill="#5D647D" stroke="${INK}" stroke-width="1.6"/>
    </g>

    <!-- Vermilion arched torii bridge & pond strip -->
    <rect x="${WORLD_BLEED.x}" y="198" width="${WORLD_BLEED.w}" height="46" fill="#82CAE0" pointer-events="none"/>
    <g class="kyoto-shrine-prop" transform="translate(200, 186)" ${showInteractive ? 'data-action="room-prop" data-prop-id="kyoto_shrine" role="button" tabindex="0" aria-label="Kyoto Wishing Shrine Gate" style="cursor:pointer"' : ''}>
      <rect x="-48" y="-36" width="10" height="78" fill="#EB6C6C" stroke="${INK}" stroke-width="2"/>
      <rect x="38" y="-36" width="10" height="78" fill="#EB6C6C" stroke="${INK}" stroke-width="2"/>
      <rect x="-58" y="-28" width="116" height="9" rx="3" fill="#F28484" stroke="${INK}" stroke-width="1.9"/>
      <path d="M-66 -44 Q0 -32 66 -44 L62 -32 Q0 -22 -62 -32 Z" fill="#EB6C6C" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="0" cy="-20" r="8" fill="#FFE07A" stroke="${INK}" stroke-width="1.7"/>
    </g>

    <!-- Stone garden promenade extending full bleed -->
    <rect x="${WORLD_BLEED.x}" y="236" width="${WORLD_BLEED.w}" height="340" fill="url(#${uid}-kyoto-path)"/>
    <g pointer-events="none">
      ${[[-80, 276], [28, 304], [190, 270], [344, 308], [460, 282]].map(([sx, sy]) => `<ellipse cx="${sx}" cy="${sy}" rx="34" ry="12" fill="#FFF9F0" stroke="#B6A596" stroke-width="1.5"/>`).join('')}
    </g>

    <!-- Cascading sakura blossom boughs with wooden trunks & ribbed lanterns hung on cords -->
    <g pointer-events="none">
      <path d="M-36 226 Q-10 128 24 62 Q48 42 74 34" fill="none" stroke="#6E4A3A" stroke-width="11" stroke-linecap="round"/>
      <path d="M432 226 Q408 124 374 56 Q348 38 324 30" fill="none" stroke="#6E4A3A" stroke-width="11" stroke-linecap="round"/>
      <circle cx="-18" cy="48" r="74" fill="#FFB8CE" stroke="${INK}" stroke-width="2"/>
      <circle cx="48" cy="22" r="56" fill="#FFD2E0" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="412" cy="42" r="76" fill="#FFB8CE" stroke="${INK}" stroke-width="2"/>
      <circle cx="348" cy="18" r="54" fill="#FFD2E0" stroke="${INK}" stroke-width="1.8"/>
      <line x1="62" y1="38" x2="62" y2="62" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="62" cy="76" r="${lighting === 'dusk' ? '22' : '15'}" fill="#FFE894" fill-opacity="${lighting === 'dusk' ? '0.45' : '0.2'}"/>
      <ellipse cx="62" cy="76" rx="12" ry="14" fill="#FFE8A3" stroke="${INK}" stroke-width="1.7"/>
      <path d="M51 71 Q62 75 73 71 M51 81 Q62 85 73 81" fill="none" stroke="#D9A858" stroke-width="1.2"/>
      <line x1="338" y1="34" x2="338" y2="58" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="338" cy="72" r="${lighting === 'dusk' ? '22' : '15'}" fill="#FFE894" fill-opacity="${lighting === 'dusk' ? '0.45' : '0.2'}"/>
      <ellipse cx="338" cy="72" rx="12" ry="14" fill="#FFE8A3" stroke="${INK}" stroke-width="1.7"/>
      <path d="M327 67 Q338 71 349 67 M327 77 Q338 81 349 77" fill="none" stroke="#D9A858" stroke-width="1.2"/>
    </g>

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      <!-- Interactive Kyoto Tea Pavilion -> matchaPour -->
      <g class="travel-booth kyoto-tea" transform="translate(88, 286)" ${showInteractive ? 'data-action="furniture-game" data-game-id="matchaPour" data-prop-id="kyoto_tea" role="button" tabindex="0" aria-label="Kyoto Tea Stand: Play Matcha Pour" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#C98A58" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-8" width="92" height="12" rx="3" fill="#FFF3DC" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-14" cy="-16" r="9" fill="#9ED68E" stroke="${INK}" stroke-width="1.6"/>
        <rect x="6" y="-26" width="24" height="18" rx="4" fill="#F29EA8" stroke="${INK}" stroke-width="1.6"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#EB6C6C" stroke="${INK}" stroke-width="2"/>
        ${renderGameBadge(40, -34, '#C9E3B6')}
      </g>

      <!-- Twin Riverside Wooden Tea Bench -->
      <g class="kyoto-bench-seat" transform="translate(278, 326)" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_kyoto_teahouse" role="button" tabindex="0" aria-label="Sit on Kyoto Tea Bench" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
        <rect x="-62" y="-8" width="124" height="28" rx="8" fill="#D59A62" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-56" y="-6" width="44" height="18" rx="5" fill="#F27E8C" stroke="${INK}" stroke-width="1.6"/>
        <rect x="12" y="-6" width="44" height="18" rx="5" fill="#9CD48C" stroke="${INK}" stroke-width="1.6"/>
      </g>

      ${showInteractive ? renderPhotoSpotRing(198, 392, 'Kyoto') : ''}

      <!-- Lower foreground lantern pavers & stepping stones (clear below walkBounds maxY=414) -->
      <g class="travel-lower-fg" transform="translate(0, 14)" pointer-events="none">
        <ellipse cx="144" cy="446" rx="42" ry="14" fill="#FFF6E8" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="252" cy="450" rx="48" ry="15" fill="#FFF6E8" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="54" cy="440" r="14" fill="#FFD2E0" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="348" cy="442" r="16" fill="#B6C4C8" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="348" cy="442" r="6" fill="#FFE688"/>
      </g>
    </g>

    ${buildSortedDepthStage(actors)}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <g pointer-events="none">
      <ellipse cx="78" cy="126" rx="4.6" ry="2.6" fill="#FFC0D2" stroke="${INK}" stroke-width="0.9" class="ghibli-petal-1"/>
      <ellipse cx="220" cy="108" rx="4.2" ry="2.4" fill="#FFD6E2" stroke="${INK}" stroke-width="0.9" class="ghibli-petal-2"/>
      <ellipse cx="342" cy="144" rx="4.6" ry="2.6" fill="#FFC0D2" stroke="${INK}" stroke-width="0.9" class="ghibli-petal-3"/>
    </g>
  `;
}

/* ============================================================================
   4. SNOWDROP ALPS CHALET (dest_alps)
   ============================================================================ */
function renderAlpsBody(lighting, uid, actors, petStageShell, leftoverMarkup, showInteractive) {
  const sky = lighting === 'dusk'
    ? ['#3E4D88', '#7F94CC', '#DAE8FA']
    : lighting === 'golden'
      ? ['#F5A69E', '#F8D4BA', '#E8F2FC']
      : ['#6CB9F0', '#BCE2FA', '#F2FAFF'];

  return `
    <defs>
      <linearGradient id="${uid}-alps-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky[0]}"/>
        <stop offset="56%" stop-color="${sky[1]}"/>
        <stop offset="100%" stop-color="${sky[2]}"/>
      </linearGradient>
      <linearGradient id="${uid}-alps-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D9A87E"/>
        <stop offset="55%" stop-color="#C28D62"/>
        <stop offset="100%" stop-color="#A8744E"/>
      </linearGradient>
    </defs>

    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="440" fill="url(#${uid}-alps-sky)"/>
    <!-- Crisp snow-capped alpine peaks -->
    <g pointer-events="none">
      <path d="M-120 236 L20 96 L156 236 Z" fill="#9CC4EB" stroke="${INK}" stroke-width="1.9"/>
      <path d="M20 96 L64 142 L34 134 L18 148 L-2 136 L-24 144 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
      <path d="M108 236 L236 74 L376 236 Z" fill="#B2D4F2" stroke="${INK}" stroke-width="2"/>
      <path d="M236 74 L286 132 L252 122 L236 138 L216 124 L188 134 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>
      <path d="M292 236 L422 104 L548 236 Z" fill="#9CC4EB" stroke="${INK}" stroke-width="1.9"/>
      <path d="M422 104 L466 150 L438 142 L420 156 L402 142 L378 150 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
      <!-- Frosted pine silhouettes -->
      ${[[-22, 204], [48, 208], [358, 204], [420, 208]].map(([px, py]) => `
        <path d="M${px} ${py - 46} L${px + 22} ${py + 18} L${px - 22} ${py + 18} Z" fill="#5A9A78" stroke="${INK}" stroke-width="1.7"/>
        <path d="M${px} ${py - 46} L${px + 11} ${py - 18} L${px - 11} ${py - 18} Z" fill="#FFFFFF" opacity="0.88"/>
      `).join('')}
    </g>

    <!-- Warm chalet timber deck -->
    <rect x="${WORLD_BLEED.x}" y="236" width="${WORLD_BLEED.w}" height="340" fill="url(#${uid}-alps-floor)"/>
    <g stroke="#8E5D3C" stroke-width="1.5" opacity="0.45" pointer-events="none">
      ${[268, 304, 340, 376, 412, 448].map((y) => `<line x1="${WORLD_BLEED.x}" y1="${y}" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="${y}"/>`).join('')}
    </g>
    <!-- Balcony snow ledge, railing posts & fairy lights -->
    <g pointer-events="none">
      <rect x="${WORLD_BLEED.x}" y="218" width="${WORLD_BLEED.w}" height="18" rx="4" fill="#A8744E" stroke="${INK}" stroke-width="1.8"/>
      <path d="M${WORLD_BLEED.x} 218 Q-60 208 60 218 Q180 206 300 218 Q420 208 820 218 L820 226 Q420 232 200 225 Q0 230 ${WORLD_BLEED.x} 225 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
      ${[-160, -80, 0, 80, 160, 240, 320, 400, 480].map((px) => `<rect x="${px - 5}" y="196" width="10" height="24" rx="2" fill="#A8744E" stroke="${INK}" stroke-width="1.5"/>`).join('')}
    </g>
    <path d="M-40 32 Q100 66 200 42 Q300 66 440 32" fill="none" stroke="${INK}" stroke-width="1.6" pointer-events="none"/>
    ${[[36, 46], [108, 56], [174, 48], [226, 48], [292, 56], [364, 46]].map(([lx, ly]) => `<circle cx="${lx}" cy="${ly}" r="5" fill="#FFE78C" stroke="${INK}" stroke-width="1.3" pointer-events="none"/>`).join('')}

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      <!-- Interactive Chalet Cocoa & Griddle Bar -> kayaToast -->
      <g class="travel-booth alps-cocoa" transform="translate(306, 286)" ${showInteractive ? 'data-action="furniture-game" data-game-id="kayaToast" data-prop-id="alps_cocoa" role="button" tabindex="0" aria-label="Chalet Cocoa Bar: Play Kaya Toast Flip" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#A86E48" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-18" cy="-18" r="8" fill="#E87A88" stroke="${INK}" stroke-width="1.5"/>
        <rect x="6" y="-26" width="24" height="16" rx="4" fill="#D48E54" stroke="${INK}" stroke-width="1.6"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#E87A88" stroke="${INK}" stroke-width="2"/>
        ${renderGameBadge(-40, -34, '#FFE27A')}
      </g>

      <!-- Twin Hearth Bench -->
      <g class="alps-hearth-seat" transform="translate(124, 326)" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_alps_hearth" role="button" tabindex="0" aria-label="Sit on Alps Hearth Bench" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
        <rect x="-62" y="-18" width="124" height="36" rx="14" fill="#FFF8EE" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-54" y="-8" width="108" height="22" rx="9" fill="#E8919C" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- Interactive Snowman -->
      <g class="alps-snowman-prop" transform="translate(200, 272)" ${showInteractive ? 'data-action="room-prop" data-prop-id="alps_snowman" role="button" tabindex="0" aria-label="Cute Snowman" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="20" rx="22" ry="7" fill="${SHADOW}"/>
        <circle cx="0" cy="6" r="18" fill="#FFFFFF" stroke="${INK}" stroke-width="1.9"/>
        <circle cx="0" cy="-16" r="12.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.9"/>
        <rect x="-13" y="-6" width="26" height="6" rx="3" fill="#E87A88" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="-4" cy="-18" r="1.6" fill="${INK}"/>
        <circle cx="4" cy="-18" r="1.6" fill="${INK}"/>
        <path d="M0 -15 L9 -13 L0 -11 Z" fill="#F29456" stroke="${INK}" stroke-width="1.1"/>
      </g>

      ${showInteractive ? renderPhotoSpotRing(202, 392, 'Alps') : ''}

      <!-- Lower foreground fleece rug & firewood basket (clear below walkBounds maxY=414) -->
      <g class="travel-lower-fg" transform="translate(0, 16)" pointer-events="none">
        <ellipse cx="200" cy="448" rx="118" ry="18" fill="#FFF9F0" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>
        <rect x="34" y="424" width="52" height="30" rx="7" fill="#C48A5A" stroke="${INK}" stroke-width="2"/>
        <circle cx="48" cy="422" r="7" fill="#E3B27E" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="62" cy="418" r="8" fill="#D59A62" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="74" cy="423" r="6" fill="#E3B27E" stroke="${INK}" stroke-width="1.4"/>
      </g>
    </g>

    ${buildSortedDepthStage(actors)}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}

    <!-- Soft drifting snowflakes -->
    <g pointer-events="none" fill="#FFFFFF" opacity="0.88">
      <circle cx="72" cy="112" r="3.4" class="ghibli-petal-1"/>
      <circle cx="182" cy="84" r="2.8" class="ghibli-petal-2"/>
      <circle cx="296" cy="128" r="3.6" class="ghibli-petal-3"/>
      <circle cx="352" cy="96" r="2.6" class="ghibli-petal-1"/>
    </g>
  `;
}

/* ============================================================================
   5. SANTORINI SUNSET (dest_santorini)
   ============================================================================ */
function renderSantoriniBody(lighting, uid, actors, petStageShell, leftoverMarkup, showInteractive) {
  const sky = lighting === 'dusk'
    ? ['#384D92', '#8278B8', '#F2B4B2']
    : lighting === 'golden'
      ? ['#F6967E', '#FFC89E', '#FFF2C6']
      : ['#54B6FA', '#B8E4FF', '#FFF5DC'];

  return `
    <defs>
      <linearGradient id="${uid}-sant-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky[0]}"/>
        <stop offset="56%" stop-color="${sky[1]}"/>
        <stop offset="100%" stop-color="${sky[2]}"/>
      </linearGradient>
      <linearGradient id="${uid}-sant-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2D7DD2"/>
        <stop offset="100%" stop-color="#76C2F2"/>
      </linearGradient>
      <linearGradient id="${uid}-sant-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FAFBFD"/>
        <stop offset="65%" stop-color="#E6EEF8"/>
        <stop offset="100%" stop-color="#D4E2F2"/>
      </linearGradient>
    </defs>

    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="440" fill="url(#${uid}-sant-sky)"/>
    <circle cx="206" cy="96" r="28" fill="#FFE088" stroke="${INK}" stroke-width="2" pointer-events="none"/>
    ${renderCloud(-60, 52, 1.1)}
    ${renderCloud(342, 48, 1.05)}
    <rect x="${WORLD_BLEED.x}" y="138" width="${WORLD_BLEED.w}" height="106" fill="url(#${uid}-sant-sea)"/>
    <g transform="translate(202, 166)" pointer-events="none">
      <path d="M-16 6 L16 6 L11 14 L-11 14 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>
      <path d="M0 -18 L12 4 L0 4 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>
    </g>

    <!-- Whitewashed Cycladic cliff houses & vivid cobalt domes -->
    <g pointer-events="none">
      <rect x="-120" y="132" width="176" height="106" rx="8" fill="#FFFDF9" stroke="${INK}" stroke-width="2"/>
      <path d="M-18 132 A36 28 0 0 1 54 132 Z" fill="#3B78C8" stroke="${INK}" stroke-width="2"/>
      <rect x="330" y="124" width="196" height="114" rx="8" fill="#FFFDF9" stroke="${INK}" stroke-width="2"/>
      <path d="M336 124 A38 30 0 0 1 412 124 Z" fill="#3B78C8" stroke="${INK}" stroke-width="2"/>
      <rect x="360" y="156" width="22" height="30" rx="10" fill="${lighting === 'dusk' ? '#FFE694' : '#7CB4F0'}" stroke="${INK}" stroke-width="1.6"/>
      <rect x="2" y="158" width="22" height="30" rx="10" fill="${lighting === 'dusk' ? '#FFE694' : '#7CB4F0'}" stroke="${INK}" stroke-width="1.6"/>
    </g>

    <!-- Sunlit stone terrace floor extending full bleed -->
    <rect x="${WORLD_BLEED.x}" y="236" width="${WORLD_BLEED.w}" height="340" fill="url(#${uid}-sant-floor)"/>
    <g stroke="#B8CCE4" stroke-width="1.5" opacity="0.58" pointer-events="none">
      ${[272, 312, 352, 392, 432].map((y) => `<line x1="${WORLD_BLEED.x}" y1="${y}" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="${y}"/>`).join('')}
    </g>

    <!-- White terrace balustrade & magenta bougainvillea vine arch -->
    <rect x="${WORLD_BLEED.x}" y="218" width="${WORLD_BLEED.w}" height="18" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" pointer-events="none"/>
    <g pointer-events="none">
      <circle cx="18" cy="52" r="32" fill="#E65A98" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="52" cy="34" r="24" fill="#F278AE" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="382" cy="50" r="30" fill="#E65A98" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="348" cy="32" r="22" fill="#F278AE" stroke="${INK}" stroke-width="1.6"/>
    </g>

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      <!-- Interactive Gelato & Lemon Cart -> teaMerge -->
      <g class="travel-booth santorini-gelato" transform="translate(88, 286)" ${showInteractive ? 'data-action="furniture-game" data-game-id="teaMerge" data-prop-id="santorini_gelato" role="button" tabindex="0" aria-label="Santorini Gelato Cart: Play Tea-Table Merge" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
        <rect x="-46" y="-10" width="92" height="44" rx="8" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-10" width="92" height="12" rx="4" fill="#4C88D4" stroke="${INK}" stroke-width="2"/>
        <circle cx="-18" cy="14" r="10" fill="#FFE67A" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="14" cy="14" r="10" fill="#9EDCE8" stroke="${INK}" stroke-width="1.6"/>
        <path d="M-50 -40 L50 -40 L44 -22 L-44 -22 Z" fill="#4C88D4" stroke="${INK}" stroke-width="2"/>
        ${renderGameBadge(40, -34, '#FFE67A')}
      </g>

      <!-- Twin Cliffside Terrace Cushion Bench -->
      <g class="santorini-terrace-seat" transform="translate(278, 326)" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_santorini_terrace" role="button" tabindex="0" aria-label="Sit on Santorini Sunset Bench" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
        <rect x="-62" y="-18" width="124" height="36" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-54" y="-8" width="108" height="22" rx="9" fill="#82B6EE" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-44" y="-14" width="24" height="14" rx="6" fill="#F278AE" stroke="${INK}" stroke-width="1.5"/>
        <rect x="20" y="-14" width="24" height="14" rx="6" fill="#FFE27A" stroke="${INK}" stroke-width="1.5"/>
      </g>

      <!-- Interactive Wishing Cliff Bell -->
      <g class="santorini-bell-prop" transform="translate(200, 268)" ${showInteractive ? 'data-action="room-prop" data-prop-id="santorini_bell" role="button" tabindex="0" aria-label="Ring Wishing Cliff Bell" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="18" rx="24" ry="7" fill="${SHADOW}"/>
        <path d="M-20 16 L-20 -18 A20 20 0 0 1 20 -18 L20 16" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
        <path d="M-20 16 L-20 -18 A20 20 0 0 1 20 -18 L20 16" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <path d="M-9 -6 C-9 -18 9 -18 9 -6 L12 4 L-12 4 Z" fill="#F4C75C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="0" cy="6" r="3" fill="#D59A42" stroke="${INK}" stroke-width="1.2"/>
      </g>

      ${showInteractive ? renderPhotoSpotRing(200, 392, 'Santorini') : ''}

      <g class="travel-lower-fg" transform="translate(0, 14)" pointer-events="none">
        <ellipse cx="200" cy="446" rx="116" ry="15" fill="#DCEBFB" stroke="${INK}" stroke-width="2" stroke-dasharray="6 4"/>
        <rect x="34" y="424" width="44" height="28" rx="8" fill="#E6926E" stroke="${INK}" stroke-width="1.9"/>
        <circle cx="48" cy="418" r="9" fill="#F278AE" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="64" cy="420" r="8" fill="#E65A98" stroke="${INK}" stroke-width="1.5"/>
      </g>
    </g>

    ${buildSortedDepthStage(actors)}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

/* ============================================================================
   6. AURORA FJORDS (dest_aurora)
   ============================================================================ */
function renderAuroraBody(lighting, uid, actors, petStageShell, leftoverMarkup, showInteractive) {
  const sky = lighting === 'day'
    ? ['#34548C', '#629CC8', '#CCF0E8']
    : lighting === 'golden'
      ? ['#2A3E78', '#686EA8', '#C6DCE8']
      : ['#162244', '#264470', '#58CCA8'];

  return `
    <defs>
      <linearGradient id="${uid}-aur-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky[0]}"/>
        <stop offset="56%" stop-color="${sky[1]}"/>
        <stop offset="100%" stop-color="${sky[2]}"/>
      </linearGradient>
      <linearGradient id="${uid}-aur-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#DAE8F4"/>
        <stop offset="60%" stop-color="#C4D8EA"/>
        <stop offset="100%" stop-color="#ACC4DC"/>
      </linearGradient>
    </defs>

    <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="440" fill="url(#${uid}-aur-sky)"/>
    <!-- Glowing GPU Northern Lights ribbons -->
    <g pointer-events="none">
      <path d="M${WORLD_BLEED.x} 96 Q40 24 180 78 Q320 20 820 86 L820 132 Q320 76 180 124 Q40 72 ${WORLD_BLEED.x} 136 Z" fill="#72F2C8" fill-opacity="0.46"/>
      <path d="M${WORLD_BLEED.x} 122 Q80 68 240 108 Q380 56 820 112 L820 148 Q380 106 240 142 Q80 104 ${WORLD_BLEED.x} 154 Z" fill="#B89FF6" fill-opacity="0.38"/>
      <circle cx="88" cy="42" r="2.2" fill="#FFF9D6" class="hcr-star-a"/>
      <circle cx="244" cy="36" r="2.6" fill="#FFF9D6" class="hcr-star-b"/>
      <circle cx="332" cy="54" r="2" fill="#FFFFFF" class="hcr-star-c"/>
      <circle cx="152" cy="64" r="1.8" fill="#FFFFFF" class="hcr-star-a"/>
    </g>

    <!-- Snowy fjord peaks & glass stargazing igloo dome -->
    <g pointer-events="none">
      <path d="M${WORLD_BLEED.x} 226 L18 118 L142 226 L264 110 L386 226 L560 124 L820 226 Z" fill="#2A426E" stroke="${INK}" stroke-width="1.8"/>
      <rect x="${WORLD_BLEED.x}" y="196" width="${WORLD_BLEED.w}" height="42" fill="#325E7C"/>
      <!-- Cozy glowing glass igloo dome -->
      <path d="M-24 236 A64 56 0 0 1 104 236 Z" fill="#92D6F0" fill-opacity="0.72" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-12 234 A50 42 0 0 1 92 234 Z" fill="#FFE498" fill-opacity="0.76"/>
      <path d="M40 180 L40 236 M-8 202 L88 202" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- Crisp snow-covered timber deck -->
    <rect x="${WORLD_BLEED.x}" y="236" width="${WORLD_BLEED.w}" height="340" fill="url(#${uid}-aur-floor)"/>
    <g stroke="#92AEC6" stroke-width="1.5" opacity="0.5" pointer-events="none">
      ${[272, 312, 352, 392, 432].map((y) => `<line x1="${WORLD_BLEED.x}" y1="${y}" x2="${WORLD_BLEED.x + WORLD_BLEED.w}" y2="${y}"/>`).join('')}
    </g>

    ${petStageShell}

    <g id="room-furniture-stage" class="room-furniture-stage">
      <!-- Interactive Campfire Waffle Stand -> pancake -->
      <g class="travel-booth aurora-waffle" transform="translate(306, 286)" ${showInteractive ? 'data-action="furniture-game" data-game-id="pancake" data-prop-id="aurora_waffle" role="button" tabindex="0" aria-label="Aurora Waffle Stand: Play Sunlit Pancake Stack" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#6D5044" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#E8F4FC" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-12" cy="-18" r="9" fill="#F2BE68" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="14" cy="-18" r="8" fill="#8AE8CE" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#4E9E96" stroke="${INK}" stroke-width="2"/>
        ${renderGameBadge(-40, -34, '#8AE8CE')}
      </g>

      <!-- Twin Furry Stargazer Lounger -->
      <g class="aurora-igloo-seat" transform="translate(124, 326)" ${showInteractive ? 'data-action="sit-seat" data-seat-id="seat_aurora_igloo" role="button" tabindex="0" aria-label="Sit on Aurora Stargazer Lounger" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
        <rect x="-62" y="-18" width="124" height="36" rx="14" fill="#FFFDF9" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-54" y="-8" width="108" height="22" rx="9" fill="#7AD4BE" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- Interactive Brass Aurora Telescope -->
      <g class="aurora-scope-prop" transform="translate(200, 272)" ${showInteractive ? 'data-action="room-prop" data-prop-id="aurora_scope" role="button" tabindex="0" aria-label="Peek Through Aurora Telescope" style="cursor:pointer"' : ''}>
        <ellipse cx="0" cy="18" rx="20" ry="6" fill="${SHADOW}"/>
        <path d="M0 -6 L-12 18 M0 -6 L12 18 M0 -6 L0 19" stroke="#6E4E3E" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="-18" y="-18" width="38" height="11" rx="5" transform="rotate(-24 0 -12)" fill="#F2C864" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="16" cy="-19" r="5" fill="#9CE3E6" stroke="${INK}" stroke-width="1.4"/>
      </g>

      ${showInteractive ? renderPhotoSpotRing(200, 392, 'Aurora') : ''}

      <g class="travel-lower-fg" transform="translate(0, 14)" pointer-events="none">
        <ellipse cx="200" cy="446" rx="116" ry="15" fill="#F2F8FC" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>
        <circle cx="52" cy="440" r="14" fill="#FFE896" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="52" cy="440" r="24" fill="#FFE896" fill-opacity="0.22"/>
      </g>
    </g>

    ${buildSortedDepthStage(actors)}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

export function renderTravelDioramaBody({
  destId,
  state,
  lighting = 'day',
  uid = 'hct',
  avatarStageMarkup = '',
  petStageMarkup = '',
} = {}) {
  const mode = normLight(lighting || state?.lighting || 'day');
  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const showInteractive = state?.ui?.activeDrawer !== 'decor';

  if (destId === 'dest_paris') {
    return renderParisBody(mode, uid, actors, petStageShell, leftoverMarkup, showInteractive);
  }
  if (destId === 'dest_beach') {
    return renderBeachBody(mode, uid, actors, petStageShell, leftoverMarkup, showInteractive);
  }
  if (destId === 'dest_kyoto') {
    return renderKyotoBody(mode, uid, actors, petStageShell, leftoverMarkup, showInteractive);
  }
  if (destId === 'dest_alps') {
    return renderAlpsBody(mode, uid, actors, petStageShell, leftoverMarkup, showInteractive);
  }
  if (destId === 'dest_santorini') {
    return renderSantoriniBody(mode, uid, actors, petStageShell, leftoverMarkup, showInteractive);
  }
  if (destId === 'dest_aurora') {
    return renderAuroraBody(mode, uid, actors, petStageShell, leftoverMarkup, showInteractive);
  }
  return renderParisBody(mode, uid, actors, petStageShell, leftoverMarkup, showInteractive);
}

export function renderDestinationPostcardSvg(destId) {
  if (destId === 'dest_paris') {
    return `<svg viewBox="0 0 280 156" width="280" height="156" aria-hidden="true">
      <rect width="280" height="156" fill="#CBEBFF"/>
      <rect x="0" y="108" width="280" height="48" fill="#F0D2B8"/>
      <path d="M0 108 L0 74 L48 64 L68 74 L68 108 Z" fill="#FFF4E8" stroke="${INK}" stroke-width="2"/>
      <path d="M212 108 L212 72 L248 62 L280 72 L280 108 Z" fill="#FFF4E8" stroke="${INK}" stroke-width="2"/>
      <path d="M140 16 L146 56 L168 112 L150 112 C144 82 136 82 130 112 L112 112 L134 56 Z" fill="#EC9FB2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="122" y="64" width="36" height="6" rx="2" fill="#FFF6E8" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="140" cy="14" r="3.6" fill="#FFE67A" stroke="${INK}" stroke-width="1.4"/>
      <path d="M0 0 L280 0 L280 18 Q256 30 233 18 Q210 30 186 18 Q163 30 140 18 Q117 30 94 18 Q70 30 47 18 Q24 30 0 18 Z" fill="#F6A8B8" stroke="${INK}" stroke-width="2"/>
    </svg>`;
  }
  if (destId === 'dest_beach') {
    return `<svg viewBox="0 0 280 156" width="280" height="156" aria-hidden="true">
      <rect width="280" height="156" fill="#BCEEFF"/>
      <circle cx="218" cy="40" r="18" fill="#FFE875" stroke="${INK}" stroke-width="2"/>
      <rect x="0" y="74" width="280" height="40" fill="#46C2DC"/>
      <path d="M0 108 Q70 98 140 112 Q210 124 280 108 L280 156 L0 156 Z" fill="#F8DC9F"/>
      <path d="M44 134 Q36 86 60 44" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M44 134 Q36 86 60 44" stroke="#C48652" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M60 44 C24 32 10 48 14 60 C34 52 48 48 60 44 Z" fill="#78D476" stroke="${INK}" stroke-width="1.8"/>
      <path d="M60 44 C96 30 112 46 108 58 C88 52 72 48 60 44 Z" fill="#8AE07E" stroke="${INK}" stroke-width="1.8"/>
      <rect x="148" y="106" width="38" height="22" rx="4" fill="#F2CE88" stroke="${INK}" stroke-width="1.8"/>
      <path d="M167 84 L182 106 L152 106 Z" fill="#FF9FA8" stroke="${INK}" stroke-width="1.8"/>
    </svg>`;
  }
  if (destId === 'dest_kyoto') {
    return `<svg viewBox="0 0 280 156" width="280" height="156" aria-hidden="true">
      <rect width="280" height="156" fill="#FDE6EE"/>
      <path d="M0 98 Q80 54 162 88 Q222 50 280 92 L280 156 L0 156 Z" fill="#C4C9EA"/>
      <rect x="0" y="104" width="280" height="52" fill="#84CEDE"/>
      <rect x="98" y="58" width="11" height="58" fill="#EB6C6C" stroke="${INK}" stroke-width="2"/>
      <rect x="171" y="58" width="11" height="58" fill="#EB6C6C" stroke="${INK}" stroke-width="2"/>
      <path d="M80 46 Q140 60 200 46 L196 58 Q140 70 84 58 Z" fill="#EB6C6C" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="28" cy="30" r="34" fill="#FFB8CE" stroke="${INK}" stroke-width="2"/>
      <circle cx="252" cy="28" r="36" fill="#FFB8CE" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="64" cy="70" rx="10" ry="12" fill="#FFE8A3" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="218" cy="68" rx="10" ry="12" fill="#FFE8A3" stroke="${INK}" stroke-width="1.8"/>
    </svg>`;
  }
  if (destId === 'dest_santorini') {
    return `<svg viewBox="0 0 280 156" width="280" height="156" aria-hidden="true">
      <rect width="280" height="156" fill="#FFD4B4"/>
      <circle cx="140" cy="76" r="24" fill="#FFE288" stroke="${INK}" stroke-width="2"/>
      <rect x="0" y="88" width="280" height="68" fill="#3B88DE"/>
      <rect x="0" y="72" width="84" height="84" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <path d="M10 72 A30 24 0 0 1 70 72 Z" fill="#3B78C8" stroke="${INK}" stroke-width="2"/>
      <rect x="196" y="66" width="84" height="90" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <path d="M208 66 A30 24 0 0 1 268 66 Z" fill="#3B78C8" stroke="${INK}" stroke-width="2"/>
      <circle cx="88" cy="52" r="18" fill="#E65A98" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="192" cy="48" r="18" fill="#F278AE" stroke="${INK}" stroke-width="1.8"/>
    </svg>`;
  }
  if (destId === 'dest_aurora') {
    return `<svg viewBox="0 0 280 156" width="280" height="156" aria-hidden="true">
      <rect width="280" height="156" fill="#1E305C"/>
      <path d="M0 44 Q70 8 140 38 T280 28 L280 58 Q210 76 140 52 T0 66 Z" fill="#72F2C8" fill-opacity="0.62"/>
      <path d="M0 68 Q70 40 140 62 T280 48 L280 72 Q210 88 140 72 T0 82 Z" fill="#B89FF6" fill-opacity="0.52"/>
      <path d="M0 120 L54 68 L112 120 L166 64 L224 120 L280 74 L280 156 L0 156 Z" fill="#2A426E"/>
      <path d="M88 134 A36 32 0 0 1 160 134 Z" fill="#FFE498" stroke="${INK}" stroke-width="2.2"/>
      <rect x="0" y="132" width="280" height="24" fill="#DCEAF6"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 280 156" width="280" height="156" aria-hidden="true">
    <rect width="280" height="156" fill="#B8E0FA"/>
    <path d="M10 122 L84 36 L158 122 Z" fill="#9CC4EB" stroke="${INK}" stroke-width="2"/>
    <path d="M112 122 L192 26 L272 122 Z" fill="#B2D4F2" stroke="${INK}" stroke-width="2"/>
    <path d="M192 26 L228 68 L192 58 L156 68 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
    <path d="M84 36 L112 68 L84 58 L56 68 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
    <rect x="0" y="116" width="280" height="40" fill="#C48D62"/>
    <circle cx="48" cy="30" r="3.4" fill="#FFFFFF"/>
    <circle cx="144" cy="24" r="2.8" fill="#FFFFFF"/>
    <circle cx="240" cy="38" r="3.6" fill="#FFFFFF"/>
  </svg>`;
}

export function renderDestinationPostcardVisual(dest) {
  const destId = typeof dest === 'string' ? dest : dest?.id || 'dest_paris';
  const imgSrc = typeof dest === 'object' && dest?.postcardImg ? dest.postcardImg : `./assets/travel/${destId.replace('dest_', 'dest-')}.webp`;
  const alt = typeof dest === 'object' && dest?.name ? `${dest.name} postcard` : 'Travel destination postcard';
  return `<div class="postcard-media">
    ${renderDestinationPostcardSvg(destId)}
    <img src="${imgSrc}" alt="${alt}" loading="lazy" decoding="async" class="postcard-img" onerror="this.style.display='none'">
  </div>`;
}
