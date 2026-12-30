// Second Home v17: Hand-Painted Studio Ghibli Gouache Travel Destinations & Postcards
// Strict Rules: ZERO em-dashes, ZERO en-dashes, ZERO raw Unicode emojis.
// Strict Z-Order: #room-furniture-stage MUST precede #room-depth-stage in every destination.

import { WORLD_BLEED, extractDepthActors, buildSortedDepthStage } from './art-room-scenes.js';

const INK = '#3B2820';
const CREAM = '#FFFDF7';
const SHADOW = 'rgba(59, 40, 32, 0.16)';

let travelUidCounter = 0;
function nextTravelUid(prefix = 'trv') {
  travelUidCounter += 1;
  return `${prefix}${travelUidCounter}`;
}

function normLight(lighting) {
  return lighting === 'golden' || lighting === 'dusk' ? lighting : 'day';
}

// ============================================================================
// IDEMPOTENT GPU-COMPOSITED TRAVEL ATMOSPHERE & MOTION STYLESHEET
// 100% compositor-only (transform + opacity). Auto-paused under saver/cool/paused.
// ============================================================================

export function ensureTravelMotionStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('hc-travel-motion-style')) return;

  const style = document.createElement('style');
  style.id = 'hc-travel-motion-style';
  style.textContent = `
    @keyframes trv-petal-fall {
      0% { transform: translate3d(-12px, -18px, 0) rotate(-18deg); opacity: 0; }
      15% { opacity: 0.92; }
      52% { transform: translate3d(10px, 16px, 0) rotate(24deg); opacity: 0.86; }
      85% { opacity: 0.72; }
      100% { transform: translate3d(-4px, 46px, 0) rotate(54deg); opacity: 0; }
    }
    @keyframes trv-snow-drift {
      0% { transform: translate3d(-6px, -16px, 0) scale(0.85); opacity: 0; }
      18% { opacity: 0.92; }
      55% { transform: translate3d(8px, 18px, 0) scale(1); opacity: 0.86; }
      88% { opacity: 0.72; }
      100% { transform: translate3d(-5px, 48px, 0) scale(0.9); opacity: 0; }
    }
    @keyframes trv-aurora-ribbon {
      0%, 100% { transform: translate3d(-10px, 0px, 0) scaleX(0.97); opacity: 0.42; }
      50% { transform: translate3d(12px, -6px, 0) scaleX(1.04); opacity: 0.76; }
    }
    @keyframes trv-firefly-bob {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.82); opacity: 0.34; }
      45% { transform: translate3d(7px, -10px, 0) scale(1.16); opacity: 0.96; }
      75% { transform: translate3d(-5px, -14px, 0) scale(0.96); opacity: 0.68; }
    }
    @keyframes trv-lantern-glow {
      0%, 100% { transform: scale(0.94); opacity: 0.62; }
      50% { transform: scale(1.08); opacity: 0.96; }
    }
    @keyframes trv-mote-sparkle {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(0.72); opacity: 0.28; }
      50% { transform: translate3d(4px, -10px, 0) scale(1.15); opacity: 0.95; }
    }
    @keyframes trv-wave-glint {
      0%, 100% { transform: translate3d(-5px, 0px, 0) scaleX(0.88); opacity: 0.32; }
      50% { transform: translate3d(6px, 0px, 0) scaleX(1.12); opacity: 0.88; }
    }
    @keyframes trv-note-float {
      0% { transform: translate3d(0px, 6px, 0) rotate(-6deg) scale(0.82); opacity: 0; }
      22% { opacity: 0.94; }
      72% { transform: translate3d(6px, -14px, 0) rotate(7deg) scale(1.04); opacity: 0.84; }
      100% { transform: translate3d(-2px, -24px, 0) rotate(-4deg) scale(0.9); opacity: 0; }
    }
    @keyframes trv-star-twinkle {
      0%, 100% { transform: scale(0.78); opacity: 0.36; }
      50% { transform: scale(1.16); opacity: 1; }
    }
    @keyframes trv-unread-bob {
      0%, 100% { transform: translate3d(0px, 0px, 0) scale(1); }
      50% { transform: translate3d(0px, -4px, 0) scale(1.08); }
    }

    .room-diorama-svg .trv-petal-fall {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-petal-fall 9.6s ease-in-out infinite;
    }
    .room-diorama-svg .trv-snow-drift {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-snow-drift 8.8s ease-in-out infinite;
    }
    .room-diorama-svg .trv-aurora-ribbon {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-aurora-ribbon 9.5s ease-in-out infinite;
    }
    .room-diorama-svg .trv-firefly-bob {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-firefly-bob 5.4s ease-in-out infinite;
    }
    .room-diorama-svg .trv-lantern-glow {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-lantern-glow 3.4s ease-in-out infinite;
    }
    .room-diorama-svg .trv-mote-sparkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-mote-sparkle 4.8s ease-in-out infinite;
    }
    .room-diorama-svg .trv-wave-glint {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-wave-glint 4.2s ease-in-out infinite;
    }
    .room-diorama-svg .trv-note-float {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-note-float 5.2s ease-in-out infinite;
    }
    .room-diorama-svg .trv-star-twinkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-star-twinkle 3.4s ease-in-out infinite;
    }
    .room-diorama-svg .trv-unread-bob {
      transform-box: fill-box;
      transform-origin: center;
      animation: trv-unread-bob 1.9s ease-in-out infinite;
    }

    html[data-power-mode="saver"] .trv-atmo,
    html[data-power-mode="cool"] .trv-atmo,
    #game-screen[data-scene-paused="true"] .trv-atmo {
      animation-play-state: paused !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .room-diorama-svg .trv-atmo {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

ensureTravelMotionStyles();

// ============================================================================
// SHARED HAND-INKED TRAVEL MOTIFS & HELPERS
// ============================================================================

function renderSparkleStar(r = 4.6, fill = '#FFF5B8', stroke = INK, sw = 1.1) {
  const ir = r * 0.3;
  const d = [
    `M 0 ${(-r).toFixed(1)}`,
    `Q ${(ir * 0.4).toFixed(1)} ${(-ir * 0.4).toFixed(1)} ${r.toFixed(1)} 0`,
    `Q ${(ir * 0.4).toFixed(1)} ${(ir * 0.4).toFixed(1)} 0 ${r.toFixed(1)}`,
    `Q ${(-ir * 0.4).toFixed(1)} ${(ir * 0.4).toFixed(1)} ${(-r).toFixed(1)} 0`,
    `Q ${(-ir * 0.4).toFixed(1)} ${(-ir * 0.4).toFixed(1)} 0 ${(-r).toFixed(1)} Z`,
  ].join(' ');
  const st = stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : '';
  return `<path d="${d}" fill="${fill}"${st}/>`;
}

function renderGameBadge(cx, cy, accent = '#FCE08B') {
  return `<g class="travel-game-badge" transform="translate(${cx}, ${cy})" pointer-events="none">
    <circle cx="0" cy="0" r="10.5" fill="${accent}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M0 -5 C0.8 -1.8 1.8 -0.8 5 0 C1.8 0.8 0.8 1.8 0 5 C-0.8 1.8 -1.8 0.8 -5 0 C-1.8 -0.8 -0.8 -1.8 0 -5 Z" fill="${CREAM}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
  </g>`;
}

function renderPhotoSpotRing(cx, cy, destLabel = 'Destination') {
  return `<g transform="translate(${cx}, ${cy})">
    <g class="travel-photo-spot" data-action="snap-travel-polaroid" role="button" tabindex="0" aria-label="Snap ${destLabel} Couple Polaroid" style="cursor:pointer">
      <rect x="-26" y="-14" width="52" height="28" fill="transparent"/>
      <ellipse cx="0" cy="0" rx="22" ry="9" fill="#FFF7E2" fill-opacity="0.9" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 3"/>
      <circle cx="0" cy="-1" r="6" fill="#F9B8C8" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="0" cy="-1" r="2.6" fill="${CREAM}" stroke="${INK}" stroke-width="1.1"/>
      <rect x="-1.5" y="-8.5" width="3" height="2" rx="0.8" fill="#FCE08B" stroke="${INK}" stroke-width="0.9"/>
    </g>
  </g>`;
}

function renderBooth(cls, x, y, gameId, propId, label, bodySvg, badgeX = 40, badgeY = -34, badgeCol = '#FCE08B', showInteractive = true) {
  return `<g transform="translate(${x}, ${y})">
    <g class="travel-booth ${cls}" ${showInteractive ? `data-action="furniture-game" data-game-id="${gameId}" data-prop-id="${propId}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer"` : ''}>
      <ellipse cx="0" cy="40" rx="54" ry="12" fill="${SHADOW}"/>
      ${bodySvg}
      ${renderGameBadge(badgeX, badgeY, badgeCol)}
    </g>
  </g>`;
}

function renderTwinSeat(cls, seatId, x, y, label, seatColor, cushionA, cushionB, frameColor = CREAM, showInteractive = true) {
  return `<g transform="translate(${x}, ${y})">
    <g class="${cls}" ${showInteractive ? `data-action="sit-seat" data-seat-id="${seatId}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer"` : ''}>
      <ellipse cx="0" cy="24" rx="70" ry="16" fill="${SHADOW}"/>
      <rect x="-62" y="-18" width="124" height="36" rx="14" fill="${frameColor}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="-54" y="-8" width="108" height="22" rx="9" fill="${seatColor}" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-44" y="-14" width="24" height="14" rx="6" fill="${cushionA}" stroke="${INK}" stroke-width="1.5"/>
      <rect x="20" y="-14" width="24" height="14" rx="6" fill="${cushionB}" stroke="${INK}" stroke-width="1.5"/>
    </g>
  </g>`;
}

// Outer <g> positions the landmark; inner untransformed <g class="${cls}"> receives .is-prop-bounced cleanly (ZERO SVG/CSS transform conflict!)
function renderLandmark(cls, propId, x, y, label, innerSvg, showInteractive = true, hitBox = { x: -28, y: -46, w: 56, h: 68 }) {
  return `<g transform="translate(${x}, ${y})">
    <g class="travel-landmark ${cls}" ${showInteractive ? `data-action="room-prop" data-prop-id="${propId}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer"` : ''}>
      <rect x="${hitBox.x}" y="${hitBox.y}" width="${hitBox.w}" height="${hitBox.h}" fill="transparent"/>
      <ellipse cx="0" cy="18" rx="24" ry="7" fill="${SHADOW}"/>
      ${innerSvg}
    </g>
  </g>`;
}

function renderFestoonLights(y = 44, col = '#FFE896') {
  return `<g pointer-events="none">
    <path d="M-20 ${y} Q110 ${y + 26} 200 ${y + 8} Q290 ${y + 26} 420 ${y}" fill="none" stroke="${INK}" stroke-width="1.5" opacity="0.72"/>
    ${[[44, y + 12], [116, y + 20], [186, y + 10], [254, y + 15], [326, y + 19], [380, y + 8]].map(([lx, ly], idx) => `
      <g transform="translate(${lx}, ${ly})">
        <g class="trv-atmo trv-lantern-glow" style="animation-delay:${(idx * 0.45).toFixed(2)}s">
          <circle cx="0" cy="0" r="10.5" fill="${col}" fill-opacity="0.32"/>
        </g>
        <circle cx="0" cy="0" r="3.8" fill="${col}" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="-1" cy="-1" r="1.1" fill="${CREAM}" opacity="0.9"/>
      </g>
    `).join('')}
  </g>`;
}

// ============================================================================
// PORTABLE VINTAGE TRAVEL GRAMOPHONE & TRAVEL QUESTION POSTBOX
// Exact coordinates locked with js/coop.js obstacles!
// ============================================================================

function renderTravelGramophone(cfg, state, showInteractive) {
  // Right-seat cities: (42, 382); Left-seat cities: (358, 382)
  const gx = cfg.seatSide === 'left' ? 358 : 42;
  const gy = 382;
  const activeTrack = state?.activeTrackId || state?.jukebox?.activeTrackId || 'track_none';
  const isPlaying = Boolean(activeTrack && activeTrack !== 'track_none');
  const hornFlip = cfg.seatSide === 'left' ? -1 : 1;

  return `<g transform="translate(${gx}, ${gy})">
    <g class="room-jukebox-prop travel-gramophone ${isPlaying ? 'is-playing' : 'is-standby'}"
       ${showInteractive ? 'data-action="tap-jukebox" role="button" tabindex="0" aria-label="Portable Vintage Travel Gramophone: Open Jukebox" style="cursor:pointer"' : ''}>
      <rect x="-24" y="-44" width="48" height="54" fill="transparent"/>
      <!-- Soft contact shadow -->
      <ellipse cx="0" cy="6" rx="20" ry="6.2" fill="${SHADOW}"/>
      <!-- Vintage travel leather mini-suitcase deck -->
      <rect x="-17" y="-12" width="34" height="17" rx="4.5" fill="${cfg.gramoCase || '#C97B5A'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Cream stitched trim & brass luggage corner guards -->
      <rect x="-14" y="-9.5" width="28" height="12" rx="3" fill="${cfg.gramoFace || '#E8A582'}" stroke="${INK}" stroke-width="1.3"/>
      <path d="M-16 -7 L-11 -12 L-16 -12 Z M16 -7 L11 -12 L16 -12 Z M-16 0 L-11 5 L-16 5 Z M16 0 L11 5 L16 5 Z" fill="#F2C864" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <!-- Tiny front handle & brass latch -->
      <path d="M-5 5 L-5 8.2 Q0 10 5 8.2 L5 5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="-2.4" y="-11.4" width="4.8" height="3.2" rx="1" fill="#F8D878" stroke="${INK}" stroke-width="1.1"/>
      <!-- Vinyl turntable platter -->
      <ellipse cx="0" cy="-13.2" rx="13.5" ry="4.4" fill="#322B30" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="0" cy="-13.2" rx="8.6" ry="2.6" fill="none" stroke="#5A4F56" stroke-width="0.9" opacity="0.7"/>
      <ellipse cx="0" cy="-13.2" rx="4.5" ry="1.6" fill="${isPlaying ? '#FF94B2' : '#FCE08B'}"/>
      <!-- Curved gleaming brass acoustic horn -->
      <g transform="scale(${hornFlip}, 1)">
        <path d="M7 -13 C11 -21 9 -30 -1 -33 C-10 -36 -16 -28 -11 -21 C-6 -18 2 -20 6 -17.5" fill="#F5C758" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <ellipse cx="-10" cy="-27" rx="4.8" ry="8.2" transform="rotate(-18 -10 -27)" fill="#FFE68C" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="-10.6" cy="-27" rx="2.4" ry="4.4" transform="rotate(-18 -10.6 -27)" fill="#D99838" opacity="0.7"/>
      </g>
      <!-- Warm playing glow & floating notes inside isolated untransformed inner <g> -->
      ${
        isPlaying
          ? `<g transform="translate(0, -24)" pointer-events="none">
               <g class="trv-atmo trv-lantern-glow">
                 <circle cx="0" cy="0" r="16" fill="#FFE680" fill-opacity="0.24"/>
               </g>
             </g>
             <g transform="translate(${hornFlip * -8}, -42)" pointer-events="none">
               <g class="trv-atmo trv-note-float">
                 <path d="M0 8 L0 -2 L7 -4 L7 6" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                 <circle cx="-1.8" cy="8.4" r="2.1" fill="#FF92AE" stroke="${INK}" stroke-width="1.05"/>
                 <circle cx="5.2" cy="6.4" r="2.1" fill="#FFE46E" stroke="${INK}" stroke-width="1.05"/>
               </g>
             </g>
             <g transform="translate(${hornFlip * 8}, -38)" pointer-events="none">
               <g class="trv-atmo trv-note-float" style="animation-delay:1.8s">
                 <path d="M0 7 L0 -1 Q4.5 0 5.5 2.5" fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round"/>
                 <circle cx="-1.6" cy="7.4" r="1.9" fill="#8AE0B0" stroke="${INK}" stroke-width="1.05"/>
               </g>
             </g>`
          : ''
      }
    </g>
  </g>`;
}

function renderTravelPostbox(cfg, state, showInteractive) {
  // Mounted neatly on upper rail (y = 198, outside walkBounds!) opposite the booth awning
  const px = cfg.seatSide === 'left' ? 48 : 352;
  const py = 198;
  const pov = state?.activePov || 'you';
  const unanswered = !state?.questionJar?.answers?.[pov];

  return `<g transform="translate(${px}, ${py})">
    <g class="couple-prop travel-postbox-prop question-jar-prop${unanswered ? ' is-unread' : ''}"
       ${showInteractive ? 'data-action="open-question-jar" role="button" tabindex="0" aria-label="Travel Question Postbox: Open Daily Question Jar" style="cursor:pointer"' : ''}>
      <rect x="-22" y="-28" width="44" height="52" fill="transparent"/>
      <!-- Timber rail bracket post -->
      <rect x="-3.5" y="4" width="7" height="17" rx="2" fill="#9E6E4E" stroke="${INK}" stroke-width="1.7"/>
      <rect x="-9" y="18" width="18" height="4.5" rx="2" fill="#7F5438" stroke="${INK}" stroke-width="1.5"/>
      <!-- Vintage arched airmail postbox body -->
      <path d="M-13 6 L-13 -8 A13 12 0 0 1 13 -8 L13 6 Z" fill="${cfg.postboxFill || '#7DB4E8'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-10 -6 A10 9 0 0 1 10 -6" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
      <!-- Mail slot + peeking pastel airmail letter -->
      <rect x="-8.5" y="-5" width="17" height="3.2" rx="1.4" fill="${INK}"/>
      <g transform="translate(0, -5.5) rotate(-5)">
        <rect x="-6.5" y="-5.2" width="13" height="8" rx="1.4" fill="${CREAM}" stroke="${INK}" stroke-width="1.35"/>
        <path d="M-6.2 -4.8 L0 -0.6 L6.2 -4.8" fill="none" stroke="#E87A88" stroke-width="1.2" stroke-linejoin="round"/>
      </g>
      <!-- Tiny crimson brass mail flag on side -->
      <line x1="13" y1="0" x2="17" y2="-8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="14.5" y="-11" width="5.5" height="4" rx="1" fill="#EE7A88" stroke="${INK}" stroke-width="1.15"/>
      <!-- Tiny cream destination plate -->
      <rect x="-7" y="0.5" width="14" height="3.6" rx="1.4" fill="#FFF7E2" stroke="${INK}" stroke-width="1.1"/>
      ${
        unanswered
          ? `<g transform="translate(11, -18)" pointer-events="none">
               <g class="trv-atmo trv-unread-bob">
                 <circle cx="0" cy="0" r="7.2" fill="#FFE494" fill-opacity="0.48"/>
                 <circle cx="0" cy="0" r="4.2" fill="#FFE072" stroke="${INK}" stroke-width="1.5"/>
                 <circle cx="-1.1" cy="-1.2" r="1.1" fill="${CREAM}"/>
               </g>
             </g>`
          : ''
      }
    </g>
  </g>`;
}

// ============================================================================
// BACKDROP LOAD FALLBACK (COZY GRADIENT + SCENIC SILHOUETTE BEHIND WEBP)
// Prevents blank white flash on slow networks while WebP streams in
// ============================================================================

function renderFallbackSilhouette(slug, horizonY) {
  switch (slug) {
    case 'paris':
      return `<g opacity="0.72" pointer-events="none">
        <path d="M168 ${horizonY} Q192 ${horizonY - 62} 197 ${horizonY - 122} L203 ${horizonY - 122} Q208 ${horizonY - 62} 232 ${horizonY} L216 ${horizonY} Q200 ${horizonY - 30} 184 ${horizonY} Z" fill="#C9A89C"/>
        <rect x="-40" y="${horizonY - 46}" width="110" height="48" fill="#E3C8B8"/>
        <rect x="310" y="${horizonY - 54}" width="130" height="56" fill="#E3C8B8"/>
        <path d="M-40 ${horizonY - 46} L-24 ${horizonY - 62} L64 ${horizonY - 62} L70 ${horizonY - 46} Z" fill="#9FB0C8"/>
        <path d="M310 ${horizonY - 54} L326 ${horizonY - 70} L426 ${horizonY - 70} L440 ${horizonY - 54} Z" fill="#9FB0C8"/>
      </g>`;
    case 'beach':
      return `<g opacity="0.78" pointer-events="none">
        <circle cx="318" cy="${horizonY - 94}" r="26" fill="#FFF1B0" opacity="0.88"/>
        <rect x="${WORLD_BLEED.x}" y="${horizonY - 38}" width="${WORLD_BLEED.w}" height="42" fill="#7CD4E6"/>
        <path d="M-40 ${horizonY - 20} Q60 ${horizonY - 34} 160 ${horizonY - 18} T360 ${horizonY - 20} T500 ${horizonY - 18} L500 ${horizonY + 4} L-40 ${horizonY + 4} Z" fill="#A5E4EF" opacity="0.65"/>
        <path d="M46 ${horizonY - 4} Q54 ${horizonY - 56} 40 ${horizonY - 102}" fill="none" stroke="#B6855E" stroke-width="7" stroke-linecap="round"/>
        <path d="M40 ${horizonY - 102} Q10 ${horizonY - 110} -4 ${horizonY - 88} M40 ${horizonY - 102} Q68 ${horizonY - 114} 84 ${horizonY - 92} M40 ${horizonY - 102} Q30 ${horizonY - 126} 52 ${horizonY - 128}" fill="none" stroke="#76B87A" stroke-width="6" stroke-linecap="round"/>
      </g>`;
    case 'kyoto':
      return `<g opacity="0.76" pointer-events="none">
        <path d="M-60 ${horizonY} Q80 ${horizonY - 68} 210 ${horizonY - 34} Q320 ${horizonY - 76} 460 ${horizonY} Z" fill="#C9D7C2"/>
        <path d="M162 ${horizonY} L168 ${horizonY - 72} M238 ${horizonY} L232 ${horizonY - 72}" stroke="#DA726D" stroke-width="7" stroke-linecap="round"/>
        <path d="M150 ${horizonY - 74} Q200 ${horizonY - 84} 250 ${horizonY - 74}" fill="none" stroke="#DA726D" stroke-width="8" stroke-linecap="round"/>
        <line x1="158" y1="${horizonY - 58}" x2="242" y2="${horizonY - 58}" stroke="#DA726D" stroke-width="5"/>
        <circle cx="88" cy="${horizonY - 56}" r="36" fill="#FAD0DE" opacity="0.82"/>
        <circle cx="326" cy="${horizonY - 60}" r="38" fill="#FAD0DE" opacity="0.82"/>
      </g>`;
    case 'alps':
      return `<g opacity="0.82" pointer-events="none">
        <polygon points="-60,${horizonY} 70,${horizonY - 118} 195,${horizonY}" fill="#B4CEE2"/>
        <polygon points="105,${horizonY} 245,${horizonY - 134} 385,${horizonY}" fill="#A2C0DA"/>
        <polygon points="275,${horizonY} 385,${horizonY - 102} 490,${horizonY}" fill="#BCD4E6"/>
        <polygon points="44,${horizonY - 94} 70,${horizonY - 118} 96,${horizonY - 92} 80,${horizonY - 84} 64,${horizonY - 92}" fill="${CREAM}"/>
        <polygon points="214,${horizonY - 104} 245,${horizonY - 134} 276,${horizonY - 102} 258,${horizonY - 92} 236,${horizonY - 100}" fill="${CREAM}"/>
      </g>`;
    case 'santorini':
      return `<g opacity="0.8" pointer-events="none">
        <rect x="${WORLD_BLEED.x}" y="${horizonY - 40}" width="${WORLD_BLEED.w}" height="44" fill="#6AA8E2"/>
        <rect x="20" y="${horizonY - 68}" width="78" height="70" rx="4" fill="${CREAM}"/>
        <path d="M32 ${horizonY - 68} A26 24 0 0 1 84 ${horizonY - 68} Z" fill="#4C88D4"/>
        <rect x="294" y="${horizonY - 76}" width="92" height="78" rx="4" fill="${CREAM}"/>
        <path d="M312 ${horizonY - 76} A28 26 0 0 1 368 ${horizonY - 76} Z" fill="#4C88D4"/>
      </g>`;
    case 'aurora':
      return `<g opacity="0.86" pointer-events="none">
        <path d="M-40 ${horizonY - 92} Q90 ${horizonY - 148} 210 ${horizonY - 108} T440 ${horizonY - 122} L440 ${horizonY - 78} Q290 ${horizonY - 68} 190 ${horizonY - 84} T-40 ${horizonY - 64} Z" fill="#6EE8C8" opacity="0.34"/>
        <path d="M-30 ${horizonY - 118} Q130 ${horizonY - 166} 270 ${horizonY - 128} T450 ${horizonY - 138} L450 ${horizonY - 106} Q270 ${horizonY - 98} 130 ${horizonY - 126} T-30 ${horizonY - 92} Z" fill="#B596F2" opacity="0.28"/>
        <polygon points="-50,${horizonY} 40,${horizonY - 56} 130,${horizonY} 220,${horizonY - 68} 320,${horizonY} 410,${horizonY - 52} 480,${horizonY}" fill="#354C72"/>
      </g>`;
    case 'venice':
      return `<g opacity="0.78" pointer-events="none">
        <rect x="${WORLD_BLEED.x}" y="${horizonY - 34}" width="${WORLD_BLEED.w}" height="38" fill="#7ABAC0"/>
        <rect x="-10" y="${horizonY - 78}" width="92" height="52" fill="#F2C2A2"/>
        <rect x="314" y="${horizonY - 86}" width="106" height="60" fill="#E8B298"/>
        <path d="M128 ${horizonY - 26} Q200 ${horizonY - 66} 272 ${horizonY - 26} L272 ${horizonY - 12} Q200 ${horizonY - 40} 128 ${horizonY - 12} Z" fill="#E6D2BC"/>
        <path d="M174 ${horizonY - 58} A26 24 0 0 1 226 ${horizonY - 58} Z" fill="#C9D8D4"/>
      </g>`;
    case 'seoul':
      return `<g opacity="0.82" pointer-events="none">
        <path d="M-40 ${horizonY} Q110 ${horizonY - 62} 220 ${horizonY - 42} Q330 ${horizonY - 70} 460 ${horizonY} Z" fill="#4B5688"/>
        <rect x="197" y="${horizonY - 122}" width="6" height="72" fill="#9DA8D4"/>
        <ellipse cx="200" cy="${horizonY - 104}" rx="12" ry="6" fill="#FFE6A8"/>
        <path d="M14 ${horizonY - 48} Q64 ${horizonY - 64} 118 ${horizonY - 48} L108 ${horizonY - 34} L24 ${horizonY - 34} Z" fill="#5D648E"/>
        <path d="M286 ${horizonY - 52} Q340 ${horizonY - 68} 394 ${horizonY - 52} L384 ${horizonY - 36} L296 ${horizonY - 36} Z" fill="#5D648E"/>
      </g>`;
    case 'tuscany':
      return `<g opacity="0.8" pointer-events="none">
        <circle cx="94" cy="${horizonY - 96}" r="24" fill="#FFF0A8" opacity="0.86"/>
        <path d="M-60 ${horizonY} Q90 ${horizonY - 74} 230 ${horizonY - 26} Q340 ${horizonY - 66} 470 ${horizonY} Z" fill="#B6CE8A"/>
        <path d="M-40 ${horizonY} Q160 ${horizonY - 44} 460 ${horizonY} Z" fill="#9BB86E"/>
        <ellipse cx="78" cy="${horizonY - 54}" rx="7" ry="26" fill="#6E8E52"/>
        <ellipse cx="102" cy="${horizonY - 48}" rx="6" ry="22" fill="#6E8E52"/>
        <ellipse cx="322" cy="${horizonY - 52}" rx="7" ry="26" fill="#6E8E52"/>
      </g>`;
    case 'maldives':
    default:
      return `<g opacity="0.8" pointer-events="none">
        <circle cx="298" cy="${horizonY - 92}" r="24" fill="#FFF3B2" opacity="0.9"/>
        <rect x="${WORLD_BLEED.x}" y="${horizonY - 46}" width="${WORLD_BLEED.w}" height="50" fill="#68DCE8"/>
        <path d="M240 ${horizonY - 36} L274 ${horizonY - 62} L308 ${horizonY - 36} Z" fill="#E6C28A"/>
        <rect x="252" y="${horizonY - 36}" width="44" height="22" fill="#FFF4DE"/>
        <path d="M62 ${horizonY - 26} L94 ${horizonY - 50} L126 ${horizonY - 26} Z" fill="#E6C28A"/>
        <rect x="74" y="${horizonY - 26}" width="40" height="20" fill="#FFF4DE"/>
      </g>`;
  }
}

function renderPaintedBackdrop(cfg, lighting, uid, horizonY = 236) {
  const skyTop = lighting === 'dusk' ? cfg.duskSky : lighting === 'golden' ? cfg.goldenSky : cfg.sky;
  const skyMid = lighting === 'dusk' ? cfg.duskHorizon : lighting === 'golden' ? cfg.goldenHorizon : cfg.skyHorizon;
  const skyGradId = `${uid}-trv-sky-${cfg.slug}`;
  const flrGradId = `${uid}-trv-flr-${cfg.slug}`;

  return `
    <defs>
      <linearGradient id="${skyGradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="100%" stop-color="${skyMid}"/>
      </linearGradient>
      <linearGradient id="${flrGradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${cfg.floor}"/>
        <stop offset="100%" stop-color="${cfg.floorDeep}"/>
      </linearGradient>
    </defs>
    <!-- Cozy gradient + city silhouette fallback layer right behind WebP backdrop -->
    <g class="travel-backdrop-fallback" pointer-events="none">
      <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="${horizonY - WORLD_BLEED.topY + 24}" fill="url(#${skyGradId})"/>
      ${renderFallbackSilhouette(cfg.slug, horizonY)}
      <rect x="${WORLD_BLEED.x}" y="${horizonY}" width="${WORLD_BLEED.w}" height="420" fill="url(#${flrGradId})"/>
    </g>
    <!-- Hand-painted Studio Ghibli gouache diorama backdrop -->
    <image href="./assets/travel/bg-${cfg.slug}.webp" x="-220" y="${cfg.bgY}" width="840" height="540" preserveAspectRatio="xMidYMid slice" pointer-events="none"/>
  `;
}

// ============================================================================
// VIBRANT LIGHTING LAYER (ZERO MUDDY FULL-BLEED WASHES)
// ============================================================================

function renderTravelLightingLayer(cfg, lighting, uid) {
  const boothX = cfg.seatSide === 'left' ? 306 : 88;
  const sunShaftId = `${uid}-trv-sunshaft`;
  const sunBloomId = `${uid}-trv-sunbloom`;
  const lanternBloomId = `${uid}-trv-lantern`;
  const duskSkyBandId = `${uid}-trv-duskband`;

  if (lighting === 'golden') {
    return `
      <defs>
        <radialGradient id="${sunBloomId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFF5BE" stop-opacity="0.56"/>
          <stop offset="55%" stop-color="#FFD07A" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#FFB966" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${sunShaftId}" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="#FFF4BE" stop-opacity="0.28"/>
          <stop offset="65%" stop-color="#FFE198" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#FFE198" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="${lanternBloomId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFE898" stop-opacity="0.44"/>
          <stop offset="100%" stop-color="#FFC46B" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <g class="travel-lighting-golden" pointer-events="none">
        <circle cx="66" cy="48" r="118" fill="url(#${sunBloomId})"/>
        <polygon points="-40,-50 112,-50 258,420 62,420" fill="url(#${sunShaftId})"/>
        <polygon points="154,-50 238,-50 378,420 264,420" fill="url(#${sunShaftId})" opacity="0.65"/>
        <circle cx="${boothX}" cy="246" r="56" fill="url(#${lanternBloomId})"/>
      </g>
    `;
  }

  if (lighting === 'dusk') {
    const stars = [
      [42, 26, 3.8, 0],
      [118, 44, 3.1, 0.7],
      [196, 22, 4.2, 1.3],
      [272, 38, 3.2, 2.0],
      [348, 24, 3.9, 0.4],
      [378, 62, 2.8, 1.7],
    ];
    return `
      <defs>
        <linearGradient id="${duskSkyBandId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#273262" stop-opacity="0.44"/>
          <stop offset="68%" stop-color="#3A4278" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#3A4278" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="${lanternBloomId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFEBA0" stop-opacity="0.52"/>
          <stop offset="52%" stop-color="#FFCA70" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#FFAF58" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <g class="travel-lighting-dusk" pointer-events="none">
        <!-- Upper sky twilight veil only, keeping foreground terrace crisp & bright -->
        <rect x="${WORLD_BLEED.x}" y="${WORLD_BLEED.topY}" width="${WORLD_BLEED.w}" height="216" fill="url(#${duskSkyBandId})"/>
        <!-- Soft pastel crescent moon -->
        <g transform="translate(322, 42)" opacity="0.9">
          <circle cx="0" cy="0" r="14" fill="#FFF2B8" fill-opacity="0.26"/>
          <path d="M2 -9 A9 9 0 1 0 9 5 A7 7 0 1 1 2 -9 Z" fill="#FFF6C8" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
        </g>
        <!-- Twinkling dusk stars -->
        ${stars.map(([sx, sy, sr, sd]) => `
          <g transform="translate(${sx}, ${sy})">
            <g class="trv-atmo trv-star-twinkle" style="animation-delay:${sd}s">
              ${renderSparkleStar(sr, '#FFF6C4', null, 0)}
            </g>
          </g>
        `).join('')}
        <!-- Warm glowing lantern & terrace window blooms -->
        <g transform="translate(${boothX}, 252)">
          <g class="trv-atmo trv-lantern-glow">
            <circle cx="0" cy="0" r="62" fill="url(#${lanternBloomId})"/>
          </g>
        </g>
        <g transform="translate(200, 224)">
          <g class="trv-atmo trv-lantern-glow" style="animation-delay:1.1s">
            <circle cx="0" cy="0" r="46" fill="url(#${lanternBloomId})"/>
          </g>
        </g>
        <circle cx="64" cy="118" r="44" fill="url(#${lanternBloomId})" opacity="0.72"/>
        <circle cx="336" cy="118" r="44" fill="url(#${lanternBloomId})" opacity="0.72"/>
      </g>
    `;
  }

  // Crisp bright sunlit day ray accent
  return `
    <defs>
      <linearGradient id="${sunShaftId}" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stop-color="${CREAM}" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="${CREAM}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g class="travel-lighting-day" pointer-events="none">
      <polygon points="10,-50 130,-50 250,360 100,360" fill="url(#${sunShaftId})"/>
    </g>
  `;
}

// ============================================================================
// PER-DESTINATION GPU ATMOSPHERE LAYER (6-7 COMPOSITOR ELEMENTS PER CITY)
// ============================================================================

function renderDestinationAtmosphere(destId, mode) {
  switch (destId) {
    case 'dest_paris': {
      // 6 floating bistro notes & warm golden croissant sparkles
      const notes = [
        [56, 132, '#FF9CB2', 0],
        [152, 92, '#FCE08B', 1.4],
        [292, 118, '#F6A8C0', 2.8],
      ];
      const sparks = [
        [114, 168, 4.2, 0.5],
        [224, 128, 3.8, 1.9],
        [342, 162, 4.0, 3.1],
      ];
      return `<g class="travel-atmosphere travel-atmo-paris" pointer-events="none">
        ${notes.map(([x, y, col, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-note-float" style="animation-delay:${d}s">
              <path d="M0 7 L0 -2 L7 -4 L7 5" fill="none" stroke="${INK}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="-1.8" cy="7.4" r="2" fill="${col}" stroke="${INK}" stroke-width="1"/>
              <circle cx="5.2" cy="5.4" r="2" fill="#FFF3BE" stroke="${INK}" stroke-width="1"/>
            </g>
          </g>
        `).join('')}
        ${sparks.map(([x, y, r, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-mote-sparkle" style="animation-delay:${d}s">
              ${renderSparkleStar(r, '#FFF4BA', INK, 0.95)}
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_beach': {
      // 6 sparkling sun motes & turquoise sea-foam glints
      const glints = [
        [72, 194, 14, 0],
        [188, 182, 18, 1.2],
        [312, 196, 15, 2.3],
      ];
      const sparks = [
        [116, 118, 4.6, 0.4],
        [258, 102, 4.0, 1.7],
        [344, 144, 4.4, 2.9],
      ];
      return `<g class="travel-atmosphere travel-atmo-beach" pointer-events="none">
        ${glints.map(([x, y, w, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-wave-glint" style="animation-delay:${d}s">
              <ellipse cx="0" cy="0" rx="${w}" ry="2.4" fill="${CREAM}" opacity="0.88"/>
            </g>
          </g>
        `).join('')}
        ${sparks.map(([x, y, r, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-mote-sparkle" style="animation-delay:${d}s">
              ${renderSparkleStar(r, '#FFF8CC', '#4A8FA6', 0.9)}
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_kyoto': {
      // 7 falling pastel sakura petals drifting across the courtyard
      const petals = [
        [44, 72, '#FFC4D6', 0],
        [118, 48, '#FFD8E4', 1.4],
        [188, 86, '#FFB6CC', 2.8],
        [256, 56, '#FFD2E0', 4.1],
        [324, 78, '#FFC4D6', 5.4],
        [86, 146, '#FFE0EA', 6.8],
        [348, 142, '#FFB8CE', 8.0],
      ];
      return `<g class="travel-atmosphere travel-atmo-kyoto" pointer-events="none">
        ${petals.map(([x, y, col, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-petal-fall" style="animation-delay:${d}s">
              <path d="M0 -4.8 C3.8 -3.6 5.2 1.2 1.8 4.4 C0.8 3.2 -0.8 3.2 -1.8 4.4 C-5.2 1.2 -3.8 -3.6 0 -4.8 Z"
                fill="${col}" stroke="#C97A92" stroke-width="0.95" stroke-linejoin="round"/>
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_alps': {
      // 7 drifting crisp powder snowflakes
      const flakes = [
        [38, 62, 3.6, 0],
        [106, 36, 2.8, 1.3],
        [176, 74, 3.8, 2.5],
        [244, 46, 3.0, 3.8],
        [312, 68, 3.4, 5.1],
        [364, 42, 2.7, 6.2],
        [136, 138, 3.2, 7.3],
      ];
      return `<g class="travel-atmosphere travel-atmo-alps" pointer-events="none">
        ${flakes.map(([x, y, r, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-snow-drift" style="animation-delay:${d}s">
              <circle cx="0" cy="0" r="${r}" fill="${CREAM}" stroke="#B8D4E8" stroke-width="0.9"/>
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_santorini': {
      // 6 Aegean sunlit sparkles & breezy pink bougainvillea petals
      const sparks = [
        [68, 146, 4.4, 0],
        [192, 122, 4.6, 1.3],
        [324, 140, 4.2, 2.6],
        [258, 174, 3.8, 3.5],
      ];
      const petals = [
        [114, 78, 0.8],
        [346, 86, 4.4],
      ];
      return `<g class="travel-atmosphere travel-atmo-santorini" pointer-events="none">
        ${sparks.map(([x, y, r, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-mote-sparkle" style="animation-delay:${d}s">
              ${renderSparkleStar(r, '#FFF8CC', '#4C88D4', 0.9)}
            </g>
          </g>
        `).join('')}
        ${petals.map(([x, y, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-petal-fall" style="animation-delay:${d}s">
              <ellipse cx="0" cy="0" rx="4.2" ry="2.6" fill="#F278AE" stroke="#B84A7E" stroke-width="0.9"/>
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_aurora': {
      // 3 shimmering translucent aurora ribbons + 4 twinkling Arctic stars (7 elements)
      const stars = [
        [52, 46, 4.0, 0],
        [148, 30, 3.4, 1.0],
        [256, 36, 4.2, 1.9],
        [356, 52, 3.6, 2.7],
      ];
      return `<g class="travel-atmosphere travel-atmo-aurora" pointer-events="none">
        <g transform="translate(200, 74)">
          <g class="trv-atmo trv-aurora-ribbon">
            <path d="M-210 18 Q-95 -28 20 8 T215 -14 L215 16 Q95 36 -15 24 T-210 42 Z" fill="#68F2C8" fill-opacity="0.28"/>
          </g>
        </g>
        <g transform="translate(200, 56)">
          <g class="trv-atmo trv-aurora-ribbon" style="animation-delay:2.6s">
            <path d="M-205 6 Q-70 -26 65 4 T210 -8 L210 14 Q65 26 -70 4 T-205 26 Z" fill="#A98CF8" fill-opacity="0.24"/>
          </g>
        </g>
        <g transform="translate(200, 96)">
          <g class="trv-atmo trv-aurora-ribbon" style="animation-delay:5.1s">
            <path d="M-190 8 Q-40 -14 100 10 T205 -4 L205 14 Q95 22 -45 6 T-190 22 Z" fill="#7CE4F6" fill-opacity="0.22"/>
          </g>
        </g>
        ${stars.map(([x, y, r, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-star-twinkle" style="animation-delay:${d}s">
              ${renderSparkleStar(r, '#E8FCFF', null, 0)}
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_venice': {
      // 6 canal-water sparkles & warm Venetian lantern fireflies
      const glints = [
        [98, 206, 14, 0],
        [204, 198, 17, 1.4],
        [308, 208, 14, 2.7],
      ];
      const fireflies = [
        [72, 134, 0.4],
        [232, 118, 1.9],
        [342, 146, 3.2],
      ];
      return `<g class="travel-atmosphere travel-atmo-venice" pointer-events="none">
        ${glints.map(([x, y, w, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-wave-glint" style="animation-delay:${d}s">
              <ellipse cx="0" cy="0" rx="${w}" ry="2.2" fill="#FFF3C6" opacity="0.82"/>
            </g>
          </g>
        `).join('')}
        ${fireflies.map(([x, y, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-firefly-bob" style="animation-delay:${d}s">
              <circle cx="0" cy="0" r="6.5" fill="#FFE488" fill-opacity="0.32"/>
              <circle cx="0" cy="0" r="2.4" fill="#FFF5C4" stroke="#C98A3A" stroke-width="0.8"/>
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_seoul': {
      // 6 glowing alley fireflies & warm moon-lantern motes
      const fireflies = [
        [58, 128, '#FFE48C', 0],
        [136, 98, '#FFB8C8', 1.1],
        [224, 116, '#FFE69A', 2.2],
        [296, 94, '#FFD28C', 3.1],
        [356, 138, '#FFB8C8', 4.0],
        [176, 168, '#FFF0B2', 1.6],
      ];
      return `<g class="travel-atmosphere travel-atmo-seoul" pointer-events="none">
        ${fireflies.map(([x, y, col, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-firefly-bob" style="animation-delay:${d}s">
              <circle cx="0" cy="0" r="7.2" fill="${col}" fill-opacity="0.34"/>
              <circle cx="0" cy="0" r="2.5" fill="${CREAM}" stroke="${INK}" stroke-width="0.85"/>
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_tuscany': {
      // 6 golden olive-grove sunlit pollen motes & warm meadow sparkles
      const motes = [
        [54, 132, 3.8, 0],
        [124, 96, 4.4, 1.1],
        [198, 144, 3.4, 2.2],
        [274, 108, 4.2, 3.3],
        [346, 142, 3.6, 4.1],
        [236, 178, 3.2, 1.7],
      ];
      return `<g class="travel-atmosphere travel-atmo-tuscany" pointer-events="none">
        ${motes.map(([x, y, r, d], i) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo ${i % 2 === 0 ? 'trv-mote-sparkle' : 'trv-firefly-bob'}" style="animation-delay:${d}s">
              <circle cx="0" cy="0" r="${(r * 1.6).toFixed(1)}" fill="#FFE78C" fill-opacity="0.34"/>
              ${renderSparkleStar(r, '#FFF4BA', '#C48A34', 0.85)}
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    case 'dest_maldives': {
      // 6 shimmering turquoise reef-water sparkles & bright tropical sun motes
      const glints = [
        [76, 198, 16, 0],
        [196, 186, 20, 1.3],
        [324, 200, 16, 2.5],
      ];
      const sparks = [
        [124, 128, 4.6, 0.5],
        [248, 114, 4.2, 1.8],
        [346, 148, 4.4, 3.0],
      ];
      return `<g class="travel-atmosphere travel-atmo-maldives" pointer-events="none">
        ${glints.map(([x, y, w, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-wave-glint" style="animation-delay:${d}s">
              <ellipse cx="0" cy="0" rx="${w}" ry="2.5" fill="#E8FEFF" opacity="0.88"/>
            </g>
          </g>
        `).join('')}
        ${sparks.map(([x, y, r, d]) => `
          <g transform="translate(${x}, ${y})">
            <g class="trv-atmo trv-mote-sparkle" style="animation-delay:${d}s">
              ${renderSparkleStar(r, mode === 'dusk' ? '#B2F6FF' : '#FFF8CC', '#3A9CB0', 0.9)}
            </g>
          </g>
        `).join('')}
      </g>`;
    }

    default:
      return '';
  }
}

// ============================================================================
// ALL 10 DESTINATION CONFIGS (EXACT COORDS LOCKED WITH js/coop.js)
// ============================================================================

const DEST_SCENES = {
  dest_paris: {
    slug: 'paris', short: 'Paris', seatSide: 'right',
    sky: '#CDE5FA', skyHorizon: '#FFF3E4', goldenSky: '#F8BE8C', goldenHorizon: '#FFEBC4', duskSky: '#3A4678', duskHorizon: '#7A6A94',
    floor: '#EFE0C9', floorDeep: '#DDC6A8', bgY: -28,
    gramoCase: '#C86D7E', gramoFace: '#F2A8B8', postboxFill: '#7BA6D8',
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
      ${renderTwinSeat('paris-bistro-seat', 'seat_paris_bistro', 278, 326, 'Sit on Paris Bistro Loveseat', '#F4AAB8', '#FFF6EA', '#FCE08B', CREAM, si)}
      ${renderLandmark('paris-eiffel-prop', 'paris_eiffel', 200, 246, 'Twinkle Eiffel Tower Lantern', `
        <!-- Cream stone Parisian terrace plinth -->
        <rect x="-20" y="6" width="40" height="11" rx="4" fill="#FFF7EB" stroke="${INK}" stroke-width="2"/>
        <rect x="-15" y="1" width="30" height="6" rx="2.5" fill="#EAD5BE" stroke="${INK}" stroke-width="1.6"/>
        <!-- Hand-inked wrought-iron miniature Eiffel Tower spire -->
        <path d="M-15 1 Q-6 -14 -3 -40 L3 -40 Q6 -14 15 1 L8 1 Q0 -11 -8 1 Z" fill="#D4A268" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <!-- First & second observation decks + lattice criss-cross -->
        <rect x="-11" y="-12" width="22" height="4" rx="1.6" fill="#F4CC7C" stroke="${INK}" stroke-width="1.5"/>
        <rect x="-7" y="-26" width="14" height="3.6" rx="1.4" fill="#F4CC7C" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-6 -12 L4 -22 M6 -12 L-4 -22 M-3.5 -26 L2.5 -35 M3.5 -26 L-2.5 -35" stroke="${INK}" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>
        <!-- Spire needle & warm twinkling lantern peak -->
        <line x1="0" y1="-40" x2="0" y2="-49" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <g transform="translate(0, -49)" pointer-events="none">
          <g class="trv-atmo trv-star-twinkle">
            <circle cx="0" cy="0" r="10.5" fill="#FFE796" fill-opacity="0.38"/>
            ${renderSparkleStar(5.4, '#FFF2A8', INK, 1.15)}
          </g>
        </g>
        <g transform="translate(-14, -32)" pointer-events="none">
          <g class="trv-atmo trv-star-twinkle" style="animation-delay:1.2s">
            ${renderSparkleStar(3.0, '#FFF6C8', null, 0)}
          </g>
        </g>
        <g transform="translate(14, -22)" pointer-events="none">
          <g class="trv-atmo trv-star-twinkle" style="animation-delay:2.1s">
            ${renderSparkleStar(2.8, '#FFF6C8', null, 0)}
          </g>
        </g>
      `, si, { x: -28, y: -58, w: 56, h: 78 })}
      ${si ? renderPhotoSpotRing(200, 392, 'Paris') : ''}
    `,
  },

  dest_beach: {
    slug: 'beach', short: 'Beach', seatSide: 'right',
    sky: '#B8E5F8', skyHorizon: '#FFF5DC', goldenSky: '#F8BA84', goldenHorizon: '#FFE9B8', duskSky: '#364A7A', duskHorizon: '#7C7298',
    floor: '#F7E7C6', floorDeep: '#E8CE9E', bgY: -36,
    gramoCase: '#D88F62', gramoFace: '#F6C892', postboxFill: '#74CEE0',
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
      ${renderTwinSeat('beach-cabana-seat', 'seat_beach_cabana', 278, 326, 'Sit on Beach Cabana Lounger', '#8CD8E6', '#FFE8A0', '#F9B8C4', CREAM, si)}
      ${renderLandmark('beach-sandcastle-prop', 'beach_sandcastle', 200, 274, 'Splash Sandcastle Moat', `
        <rect x="-24" y="-8" width="48" height="24" rx="4" fill="#F2D094" stroke="${INK}" stroke-width="2"/>
        <rect x="-28" y="-22" width="16" height="38" rx="3" fill="#E8BE7E" stroke="${INK}" stroke-width="2"/>
        <rect x="12" y="-22" width="16" height="38" rx="3" fill="#E8BE7E" stroke="${INK}" stroke-width="2"/>
        <path d="M-7 16 L-7 4 A7 7 0 0 1 7 4 L7 16 Z" fill="#8C6244" stroke="${INK}" stroke-width="1.5"/>
        <polygon points="-28,-22 -20,-34 -12,-22" fill="#F29EB0" stroke="${INK}" stroke-width="1.7"/>
        <polygon points="12,-22 20,-34 28,-22" fill="#8CD8E6" stroke="${INK}" stroke-width="1.7"/>
        <line x1="0" y1="-8" x2="0" y2="-28" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="0,-28 12,-24 0,-20" fill="#FCE08B" stroke="${INK}" stroke-width="1.3"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Coral Cove') : ''}
    `,
  },

  dest_kyoto: {
    slug: 'kyoto', short: 'Kyoto', seatSide: 'right',
    sky: '#E6EEF2', skyHorizon: '#FDECF0', goldenSky: '#F6BE96', goldenHorizon: '#FFE8D2', duskSky: '#3E4674', duskHorizon: '#8A6B8E',
    floor: '#EDE4D2', floorDeep: '#DACBB0', bgY: -36,
    gramoCase: '#B4564E', gramoFace: '#E29086', postboxFill: '#E06E68',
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
      ${renderLandmark('kyoto-shrine-prop', 'kyoto_shrine', 200, 248, 'Ring Kyoto Wishing Shrine Bell', `
        <!-- Mossy stone shrine base blocks -->
        <rect x="-22" y="10" width="12" height="7" rx="2.2" fill="#C9C1B4" stroke="${INK}" stroke-width="1.6"/>
        <rect x="10" y="10" width="12" height="7" rx="2.2" fill="#C9C1B4" stroke="${INK}" stroke-width="1.6"/>
        <!-- Vermilion Torii wishing pillars -->
        <rect x="-18" y="-32" width="6.5" height="43" rx="2" fill="#DF5C56" stroke="${INK}" stroke-width="1.9"/>
        <rect x="11.5" y="-32" width="6.5" height="43" rx="2" fill="#DF5C56" stroke="${INK}" stroke-width="1.9"/>
        <!-- Lower nuki tie-beam & curved kasagi upper roof beam -->
        <rect x="-22" y="-24" width="44" height="5.2" rx="2" fill="#DF5C56" stroke="${INK}" stroke-width="1.8"/>
        <path d="M-27 -37 Q0 -31 27 -37 L24 -30 Q0 -26 -24 -30 Z" fill="#DF5C56" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M-27 -37 Q0 -31 27 -37 L26 -39.5 Q0 -34 -26 -39.5 Z" fill="#4A3A36" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <!-- Twisted ivory shimenawa rope & gleaming brass wishing suzu bell -->
        <path d="M-12 -19 Q0 -14 12 -19" fill="none" stroke="#FFF4DC" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M-12 -19 Q0 -14 12 -19" fill="none" stroke="${INK}" stroke-width="1.3" stroke-dasharray="3 2.5" stroke-linecap="round"/>
        <g transform="translate(0, -10)" pointer-events="none">
          <g class="trv-atmo trv-lantern-glow">
            <circle cx="0" cy="0" r="14" fill="#FFE796" fill-opacity="0.34"/>
          </g>
        </g>
        <circle cx="0" cy="-10" r="6.4" fill="#F8D264" stroke="${INK}" stroke-width="1.8"/>
        <path d="M-4.6 -9.6 L4.6 -9.6" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="-2" cy="-12" r="1.4" fill="${CREAM}" opacity="0.88"/>
        <!-- Crimson-and-cream braided wishing cord & mini ema plaque -->
        <path d="M0 -3.5 Q2 3 -1 9" fill="none" stroke="#E5686E" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M0 -3.5 Q2 3 -1 9" fill="none" stroke="${CREAM}" stroke-width="1.3" stroke-dasharray="2.5 2.5" stroke-linecap="round"/>
        <polygon points="15,-14 23,-14 25,-9 23,-4 15,-4" fill="#F6DBA8" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
        <circle cx="19.5" cy="-9" r="1.6" fill="#F29EB0"/>
      `, si, { x: -30, y: -48, w: 60, h: 72 })}
      ${si ? renderPhotoSpotRing(200, 392, 'Kyoto') : ''}
    `,
  },

  dest_alps: {
    slug: 'alps', short: 'Alps', seatSide: 'left',
    sky: '#C6E2F6', skyHorizon: '#F4F9FD', goldenSky: '#F2BC96', goldenHorizon: '#FFEED8', duskSky: '#304472', duskHorizon: '#687CA8',
    floor: '#CFA87C', floorDeep: '#B58C5E', bgY: -36,
    gramoCase: '#8E5F42', gramoFace: '#C89670', postboxFill: '#D46E72',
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
      ${renderTwinSeat('alps-hearth-seat', 'seat_alps_hearth', 124, 326, 'Sit on Alps Hearth Bench', '#D46E72', CREAM, '#FCE08B', '#8C5D40', si)}
      ${renderLandmark('alps-snowman-prop', 'alps_snowman', 200, 272, 'Pat Cute Snowman', `
        <circle cx="0" cy="4" r="18" fill="#FFFDF9" stroke="${INK}" stroke-width="2"/>
        <circle cx="0" cy="-18" r="13" fill="#FFFDF9" stroke="${INK}" stroke-width="2"/>
        <rect x="-12" y="-8" width="24" height="5" rx="2.5" fill="#E87A88" stroke="${INK}" stroke-width="1.3"/>
        <rect x="4" y="-5" width="4.5" height="9" rx="2" fill="#E87A88" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="-4" cy="-21" r="1.6" fill="${INK}"/>
        <circle cx="4" cy="-21" r="1.6" fill="${INK}"/>
        <polygon points="0,-18 9,-16 0,-14" fill="#F29E4C" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="2" r="1.8" fill="${INK}"/>
        <circle cx="0" cy="8" r="1.8" fill="${INK}"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Snowdrop Alps') : ''}
    `,
  },

  dest_santorini: {
    slug: 'santorini', short: 'Santorini', seatSide: 'right',
    sky: '#CBE6FA', skyHorizon: '#F4F9FF', goldenSky: '#F8BE92', goldenHorizon: '#FFECD2', duskSky: '#344880', duskHorizon: '#7B74A8',
    floor: '#F2F5FA', floorDeep: '#DDE4F0', bgY: -36,
    gramoCase: '#4C88D4', gramoFace: '#9AC6F4', postboxFill: '#4C88D4',
    extraTop: (l) => l === 'dusk' ? renderFestoonLights(42, '#FFE79A') : '',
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
    slug: 'aurora', short: 'Aurora', seatSide: 'left',
    sky: '#23345A', skyHorizon: '#425E8A', goldenSky: '#3A4672', goldenHorizon: '#7C6C96', duskSky: '#1C2848', duskHorizon: '#3A4E7A',
    floor: '#C8D6E2', floorDeep: '#A8BCCE', bgY: -50,
    gramoCase: '#4E9E96', gramoFace: '#94DDD2', postboxFill: '#74BEB6',
    furniture: (si) => `
      ${renderBooth('aurora-waffle', 306, 286, 'pancake', 'aurora_waffle', 'Aurora Waffle Stand: Play Sunlit Pancake Stack', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#6D5044" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#E8F4FC" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-12" cy="-18" r="9" fill="#F2BE68" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="14" cy="-18" r="8" fill="#8AE8CE" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#4E9E96" stroke="${INK}" stroke-width="2"/>
      `, -40, -34, '#8AE8CE', si)}
      ${renderTwinSeat('aurora-igloo-seat', 'seat_aurora_igloo', 124, 326, 'Sit on Aurora Stargazer Lounger', '#7AD4BE', CREAM, '#B8D4F4', '#FFFDF9', si)}
      ${renderLandmark('aurora-scope-prop', 'aurora_scope', 200, 272, 'Peek Through Aurora Telescope', `
        <path d="M0 -6 L-12 18 M0 -6 L12 18 M0 -6 L0 19" stroke="#6E4E3E" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="-18" y="-18" width="38" height="11" rx="5" transform="rotate(-24 0 -12)" fill="#F2C864" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="16" cy="-19" r="5" fill="#9CE3E6" stroke="${INK}" stroke-width="1.4"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Aurora') : ''}
    `,
  },

  dest_venice: {
    slug: 'venice', short: 'Venice', seatSide: 'right',
    sky: '#CEE4EE', skyHorizon: '#FBF0E2', goldenSky: '#F4B888', goldenHorizon: '#FFE6C2', duskSky: '#344270', duskHorizon: '#7B688E',
    floor: '#DFB396', floorDeep: '#C9987A', bgY: -56,
    gramoCase: '#5D9B98', gramoFace: '#99CBC6', postboxFill: '#E28A7A',
    extraTop: (l) => l === 'dusk' ? renderFestoonLights(42, '#FFE290') : '',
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
    slug: 'seoul', short: 'Seoul', seatSide: 'right',
    sky: '#364072', skyHorizon: '#686296', goldenSky: '#584E82', goldenHorizon: '#B87C8C', duskSky: '#283058', duskHorizon: '#524E82',
    floor: '#888B98', floorDeep: '#6E7282', bgY: -46,
    gramoCase: '#D87E5E', gramoFace: '#F6B88C', postboxFill: '#E68A7E',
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
        <g transform="translate(0, -18)" pointer-events="none">
          <g class="trv-atmo trv-lantern-glow">
            <circle cx="0" cy="0" r="24" fill="#FFE6A8" fill-opacity="0.28"/>
          </g>
        </g>
        <circle cx="0" cy="-18" r="14" fill="#FFE6A8" stroke="${INK}" stroke-width="1.9"/>
        <path d="M-6 -20 Q0 -26 6 -20" fill="none" stroke="#E06D75" stroke-width="1.6"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Seoul') : ''}
    `,
  },

  dest_tuscany: {
    slug: 'tuscany', short: 'Tuscany', seatSide: 'left',
    sky: '#CEE8FA', skyHorizon: '#FFF4DA', goldenSky: '#F6B87A', goldenHorizon: '#FFE8B6', duskSky: '#3A4672', duskHorizon: '#8A6C86',
    floor: '#E4A880', floorDeep: '#CE8E64', bgY: -36,
    gramoCase: '#B86E4A', gramoFace: '#E6A67C', postboxFill: '#92B874',
    extraTop: (l) => l === 'dusk' ? renderFestoonLights(42, '#FFE694') : '',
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
        <circle cx="0" cy="-22" r="3" fill="${CREAM}"/>
      `, si)}
      ${si ? renderPhotoSpotRing(200, 392, 'Tuscany') : ''}
    `,
  },

  dest_maldives: {
    slug: 'maldives', short: 'Maldives', seatSide: 'right',
    sky: '#B6ECFA', skyHorizon: '#E8FCFF', goldenSky: '#F8BC88', goldenHorizon: '#FFECD0', duskSky: '#324878', duskHorizon: '#7676A4',
    floor: '#E8CCA8', floorDeep: '#D4B286', bgY: -36,
    gramoCase: '#62B8BE', gramoFace: '#A2E2E4', postboxFill: '#6FD4D8',
    furniture: (si) => `
      ${renderBooth('maldives-bar', 88, 286, 'creekHop', 'maldives_bar', 'Floating Mango Bar: Play Stepping-Stone Creek', `
        <rect x="-46" y="-8" width="92" height="44" rx="7" fill="#D8B68A" stroke="${INK}" stroke-width="2.2"/>
        <rect x="-46" y="-12" width="92" height="12" rx="4" fill="#FFF7E8" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-18" cy="-16" r="8" fill="#FCE068" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="10" cy="-16" r="8" fill="#7CDCF0" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-52 -42 L52 -42 L44 -26 L-44 -26 Z" fill="#6FD4D8" stroke="${INK}" stroke-width="2"/>
      `, 40, -34, '#7CDCF0', si)}
      ${renderTwinSeat('maldives-net-seat', 'seat_maldives_net', 278, 326, 'Sit on Overwater Net Daybed', CREAM, '#7CDCF0', '#F9B8C8', '#C8A276', si)}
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
  uid = '',
  avatarStageMarkup = '',
  petStageMarkup = '',
} = {}) {
  ensureTravelMotionStyles();
  const mode = normLight(lighting || state?.lighting || 'day');
  const { actors, petStageShell, leftoverMarkup } = extractDepthActors(avatarStageMarkup, petStageMarkup);
  const showInteractive = state?.ui?.activeDrawer !== 'decor';
  const cfg = DEST_SCENES[destId] || DEST_SCENES.dest_paris;
  const safeUid = uid || nextTravelUid('trv');

  return `
    ${renderPaintedBackdrop(cfg, mode, safeUid, 236)}
    ${renderTravelLightingLayer(cfg, mode, safeUid)}
    ${renderDestinationAtmosphere(destId || 'dest_paris', mode)}
    ${cfg.extraTop ? cfg.extraTop(mode) : ''}
    ${petStageShell}
    <g id="room-furniture-stage" class="room-furniture-stage">
      ${renderTravelPostbox(cfg, state, showInteractive)}
    </g>
    ${buildSortedDepthStage([
      ...actors,
      {
        depthY: 314,
        markup: `<g class="depth-furniture-prop" data-depth-y="314">${cfg.furniture(showInteractive, state, mode)}</g>`,
      },
      {
        depthY: 386,
        markup: `<g class="depth-furniture-prop" data-depth-y="386">${renderTravelGramophone(cfg, state, showInteractive)}</g>`,
      },
    ])}
    ${leftoverMarkup ? `<g class="room-stage-fx">${leftoverMarkup}</g>` : ''}
  `;
}

// ============================================================================
// MINIMALIST HAND-INKED POSTCARD SVG FALLBACKS (PER DESTINATION)
// ============================================================================

function renderPostcardMotif(slug) {
  switch (slug) {
    case 'paris':
      return `
        <circle cx="62" cy="34" r="14" fill="#FFF3BA" stroke="${INK}" stroke-width="1.5"/>
        <path d="M118 96 Q134 58 137 22 L143 22 Q146 58 162 96 L151 96 Q140 76 129 96 Z" fill="#D8A674" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="124" y="66" width="32" height="4.5" rx="2" fill="#F4CC7C" stroke="${INK}" stroke-width="1.4"/>
        <rect x="130" y="46" width="20" height="4" rx="1.6" fill="#F4CC7C" stroke="${INK}" stroke-width="1.3"/>
        <line x1="140" y1="22" x2="140" y2="14" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="140" cy="13" r="3" fill="#FFE680" stroke="${INK}" stroke-width="1.1"/>
        <rect x="28" y="68" width="54" height="28" rx="3" fill="#FFF5E6" stroke="${INK}" stroke-width="1.6"/>
        <path d="M24 68 L86 68 L80 56 L30 56 Z" fill="#F4A4B6" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="198" y="72" width="52" height="24" rx="3" fill="#FFF5E6" stroke="${INK}" stroke-width="1.6"/>
        <path d="M194 72 L254 72 L248 60 L200 60 Z" fill="#9BB4D4" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      `;
    case 'beach':
      return `
        <circle cx="204" cy="34" r="15" fill="#FFE88A" stroke="${INK}" stroke-width="1.6"/>
        <rect x="0" y="68" width="280" height="28" fill="#7CD4E6"/>
        <path d="M0 84 Q42 78 84 84 T168 84 T280 84" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
        <path d="M58 96 Q64 62 50 32" fill="none" stroke="#B6855E" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M50 32 Q26 26 16 42 M50 32 Q76 24 86 42 M50 32 Q42 14 64 16" fill="none" stroke="#6FB874" stroke-width="4.5" stroke-linecap="round"/>
        <polygon points="158,76 172,48 182,76" fill="${CREAM}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M150 76 L190 76 L184 83 L156 83 Z" fill="#F29EB0" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      `;
    case 'kyoto':
      return `
        <path d="M0 96 Q70 52 148 74 Q216 44 280 96 Z" fill="#C6D8BA"/>
        <circle cx="52" cy="52" r="24" fill="#FFD0DF" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="228" cy="56" r="22" fill="#FFD0DF" stroke="${INK}" stroke-width="1.4"/>
        <rect x="114" y="42" width="7" height="54" rx="2" fill="#DF5C56" stroke="${INK}" stroke-width="1.7"/>
        <rect x="159" y="42" width="7" height="54" rx="2" fill="#DF5C56" stroke="${INK}" stroke-width="1.7"/>
        <rect x="108" y="54" width="64" height="6" rx="2" fill="#DF5C56" stroke="${INK}" stroke-width="1.6"/>
        <path d="M100 38 Q140 45 180 38 L177 45 Q140 50 103 45 Z" fill="#DF5C56" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      `;
    case 'alps':
      return `
        <polygon points="0,96 74,26 148,96" fill="#9EC0DC" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="94,96 176,18 258,96" fill="#B2D0E8" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="54,44 74,26 94,44 82,49 74,43 64,49" fill="${CREAM}"/>
        <polygon points="154,38 176,18 198,38 186,44 176,37 166,44" fill="${CREAM}"/>
        <polygon points="196,74 226,48 256,74" fill="#C65C64" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="204" y="74" width="44" height="22" fill="#A67452" stroke="${INK}" stroke-width="1.7"/>
        <rect x="220" y="79" width="12" height="10" rx="2" fill="#FFE68C" stroke="${INK}" stroke-width="1.3"/>
      `;
    case 'santorini':
      return `
        <circle cx="60" cy="34" r="14" fill="#FFE680" stroke="${INK}" stroke-width="1.5"/>
        <rect x="0" y="68" width="280" height="28" fill="#68A8E4"/>
        <rect x="86" y="48" width="48" height="48" rx="3" fill="${CREAM}" stroke="${INK}" stroke-width="1.7"/>
        <path d="M94 48 A16 15 0 0 1 126 48 Z" fill="#4C88D4" stroke="${INK}" stroke-width="1.7"/>
        <rect x="136" y="38" width="60" height="58" rx="3" fill="${CREAM}" stroke="${INK}" stroke-width="1.7"/>
        <path d="M146 38 A20 18 0 0 1 186 38 Z" fill="#4C88D4" stroke="${INK}" stroke-width="1.7"/>
        <rect x="158" y="58" width="14" height="16" rx="7" fill="#82B6EE" stroke="${INK}" stroke-width="1.4"/>
      `;
    case 'aurora':
      return `
        <path d="M0 44 Q72 10 148 38 T280 26 L280 48 Q200 62 136 52 T0 64 Z" fill="#68F2C8" fill-opacity="0.56"/>
        <path d="M0 28 Q94 2 184 26 T280 18 L280 34 Q180 44 92 22 T0 42 Z" fill="#B496F6" fill-opacity="0.46"/>
        <circle cx="48" cy="24" r="2.2" fill="#FFF8D2"/>
        <circle cx="122" cy="18" r="2.4" fill="#FFF8D2"/>
        <circle cx="222" cy="22" r="2.2" fill="#FFF8D2"/>
        <polygon points="0,96 34,62 68,96 102,68 136,96" fill="#3B547C" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M158 96 A34 30 0 0 1 226 96 Z" fill="#DFF5FC" stroke="${INK}" stroke-width="1.8"/>
        <path d="M174 96 A18 16 0 0 1 210 96 Z" fill="#FFE69A" stroke="${INK}" stroke-width="1.4"/>
      `;
    case 'venice':
      return `
        <rect x="0" y="72" width="280" height="24" fill="#7ABAC0"/>
        <rect x="18" y="42" width="54" height="54" rx="2" fill="#F2C2A2" stroke="${INK}" stroke-width="1.6"/>
        <rect x="208" y="38" width="54" height="58" rx="2" fill="#E8B298" stroke="${INK}" stroke-width="1.6"/>
        <path d="M88 86 Q140 48 192 86 L192 96 Q140 68 88 96 Z" fill="#FFF4E4" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M112 88 Q140 96 168 86 L164 93 Q140 99 116 93 Z" fill="#3B2820"/>
      `;
    case 'seoul':
      return `
        <circle cx="226" cy="30" r="11" fill="#FFF4B8" stroke="${INK}" stroke-width="1.4"/>
        <path d="M0 96 Q84 56 154 72 Q220 50 280 96 Z" fill="#4E5A8C"/>
        <rect x="137" y="20" width="6" height="56" fill="#C8D0EC" stroke="${INK}" stroke-width="1.4"/>
        <ellipse cx="140" cy="34" rx="12" ry="5.5" fill="#FFE6A8" stroke="${INK}" stroke-width="1.5"/>
        <path d="M22 72 Q58 58 96 72 L88 80 L30 80 Z" fill="#6872A0" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="34" y="80" width="50" height="16" fill="#E8A878" stroke="${INK}" stroke-width="1.5"/>
        <path d="M184 74 Q220 60 258 74 L250 82 L192 82 Z" fill="#6872A0" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="196" y="82" width="50" height="14" fill="#F2C28E" stroke="${INK}" stroke-width="1.5"/>
      `;
    case 'tuscany':
      return `
        <circle cx="62" cy="34" r="15" fill="#FFE882" stroke="${INK}" stroke-width="1.5"/>
        <path d="M0 96 Q82 54 174 78 Q232 54 280 96 Z" fill="#A8C478" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="82" cy="60" rx="6" ry="20" fill="#66884C" stroke="${INK}" stroke-width="1.4"/>
        <ellipse cx="98" cy="64" rx="5" ry="16" fill="#66884C" stroke="${INK}" stroke-width="1.4"/>
        <rect x="172" y="54" width="58" height="42" rx="3" fill="#F6D8B4" stroke="${INK}" stroke-width="1.7"/>
        <polygon points="166,56 201,38 236,56" fill="#C87856" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M192 96 L192 74 A9 9 0 0 1 210 74 L210 96 Z" fill="#8C6244" stroke="${INK}" stroke-width="1.4"/>
      `;
    case 'maldives':
    default:
      return `
        <circle cx="218" cy="32" r="14" fill="#FFF09A" stroke="${INK}" stroke-width="1.5"/>
        <rect x="0" y="66" width="280" height="30" fill="#68DCE8"/>
        <path d="M10 82 Q52 76 94 82 T178 82 T270 82" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
        <line x1="112" y1="74" x2="112" y2="94" stroke="#8C6244" stroke-width="3"/>
        <line x1="168" y1="74" x2="168" y2="94" stroke="#8C6244" stroke-width="3"/>
        <rect x="106" y="52" width="68" height="24" rx="3" fill="#FFF5E2" stroke="${INK}" stroke-width="1.7"/>
        <polygon points="98,54 140,30 182,54" fill="#E6BE7C" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="132" y="60" width="16" height="16" rx="2" fill="#7CDCF0" stroke="${INK}" stroke-width="1.4"/>
      `;
  }
}

export function renderDestinationPostcardSvg(destId) {
  const cfg = DEST_SCENES[destId] || DEST_SCENES.dest_paris;
  const gradId = `pc_${cfg.slug}_${nextTravelUid('g')}`;
  return `<svg class="postcard-fallback-svg" viewBox="0 0 280 156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${cfg.short} Postcard">
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${cfg.sky}"/>
        <stop offset="100%" stop-color="${cfg.skyHorizon}"/>
      </linearGradient>
    </defs>
    <rect width="280" height="98" fill="url(#${gradId})"/>
    ${renderPostcardMotif(cfg.slug)}
    <rect y="96" width="280" height="60" fill="${cfg.floor}"/>
    <line x1="0" y1="96" x2="280" y2="96" stroke="${INK}" stroke-width="2"/>
    <!-- Cozy postage stamp badge in top-right -->
    <g transform="translate(244, 12)">
      <rect x="0" y="0" width="24" height="28" rx="3" fill="${CREAM}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 1.8"/>
      <circle cx="12" cy="14" r="6" fill="#F6B2C2" stroke="${INK}" stroke-width="1.1"/>
    </g>
    <!-- Crisp comic caption ribbon -->
    <rect x="66" y="108" width="148" height="32" rx="12" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>
    <text x="140" y="130" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-size="18" font-weight="700" fill="${INK}">${cfg.short}</text>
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
